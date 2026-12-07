/**
 * van-hanh-he-thong-lon — Chapter 2 — Capacity planning and cost / Chương 2 — Lập kế hoạch năng lực và chi phí
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-van-hanh-he-thong-lon/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T06:22. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Capacity planning and cost|||Chương 2 — Lập kế hoạch năng lực và chi phí",
  description: "Đủ máy cho ngày đông nhất, không đốt tiền ngày vắng nhất.",
  lessons: [
    {
      title: "2.1 — Forecasting load from real data: seasons, growth, peak-to-average|||2.1 — Dự báo tải từ dữ liệu thật: mùa vụ, tăng trưởng, tỉ lệ đỉnh/trung bình",
      slug: "vhl-2-1-du-bao",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc nhịp mùa vụ thực tế (đầu kỳ, mùa thi, Tết, ngày 11/11), tách tăng trưởng hữu cơ YoY và mùa vụ từ dữ liệu lịch sử kèm backtest, rút đường cong 24 giờ từ access log JSONL sau khi lọc bot và tách Read/Write, phóng to tỉ lệ đỉnh/trung bình (PAR) tới đỉnh 10 giây và 1 giây bằng SQL, và tự đo trên server node:http thật chuyện gì xảy ra khi dự báo thiếu hay thừa.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Capacity Planning &amp; Load Forecasting</span>
<h2>Forecasting load from real data: seasons, organic growth, peak-to-average and what happens when your forecast is wrong</h2>
<p class="lead">In Chapter 1 you promised users a concrete SLO and budgeted every minute of error. Chapter 2 answers the next operational question: <strong>how much traffic is actually coming next month, next semester, and during the first ten seconds of registration day?</strong> Guessing from gut feeling or sizing servers for the daily average guarantees either a melted database at peak or a painful cloud bill all year. In this lesson you will decompose real load into baseline, organic growth, seasonality and surprise events (semester opening, exam week, Tet holiday, and 11/11 sales), extract clean 24-hour curves and Read/Write splits from raw JSONL access logs, zoom from daily averages down to 1-second microbursts using SQL, and run a live open-loop load experiment on a real <code>node:http</code> server to see — and defend against — forecast errors.</p>

<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">Lab 1</a>, you audited LabFlow’s SLOs and dependencies. Before you measure a single server’s breaking point in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>, design autoscaling in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>, or calculate cost per user in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>, you need the input that drives all three: a <strong>defensible, data-backed load forecast</strong>.</p>

<h3>1. Reading your system’s rhythm: semester start, exam week, Tet, 11/11 — and separating growth from seasonality</h3>

<p>Imagine managing a bustling pho restaurant right outside a university gate. On a quiet Tuesday afternoon at 14:30, three bowls an hour come out of the kitchen. At 11:55 when classes end, forty hungry students rush in together. During the week of Lunar New Year (Tet), the street is silent; during the first week of a new semester, the sidewalk overflows. Meanwhile, the university enrolls more freshmen every year, so even a “quiet Tuesday” this year is busier than last year. If you buy beef broth for the <em>daily average</em>, you run out at 12:10 every day. If you mistake the first-week semester rush for permanent monthly growth and rent three extra storefronts, you go bankrupt in February. <strong>Operating a production web system obeys the exact same physics.</strong></p>

<p>Real traffic is never a flat line, and it is never just one number. Every request curve you will ever inspect in production is the product of four distinct forces stacked on top of one another:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Baseline (Steady demand)</span><span class="lz-v">Your normal “ordinary Wednesday” traffic level with no special holidays, launches, or incidents. It anchors every multiplier above it.</span></div>
<div class="lz-layer"><span class="lz-k">2. Organic growth (Trend)</span><span class="lz-v">Slow, compounding month-over-month (<strong>MoM</strong>) or year-over-year (<strong>YoY</strong>) expansion as more users sign up, new cohorts join, or new features increase requests per user. Compounding <code>(1 + g)^t</code> looks gentle for three months and then surprises everyone in month twelve.</span></div>
<div class="lz-layer"><span class="lz-k">3. Seasonality (Recurring cycles)</span><span class="lz-v">Predictable ups and downs tied to the clock and calendar: <strong>diurnal</strong> (day vs. night), <strong>weekly</strong> (weekday vs. weekend), and <strong>annual</strong> (semester start, exams, Tet, payday, 11/11). Seasonality repeats — it is <em>not</em> permanent growth.</span></div>
<div class="lz-layer"><span class="lz-k">4. Step events &amp; Noise</span><span class="lz-v">One-off shocks that historical averages cannot see coming: a sudden viral post, a marketing flash voucher nobody told SRE about, an unplanned extra class batch on LabFlow, or a competitor’s outage pushing users to your site.</span></div>
</div>

<pre><code class="language-text">Load(t) = Baseline × (1 + g)^t × Season_calendar(t) × Shape_hour_of_day(t) × Event_shock(t)</code></pre>

<p>Notice how differently the same Vietnamese calendar events hit different products. Never copy a seasonal table from another industry without checking which direction your own users move:</p>

<table>
<thead>
<tr><th>Calendar event</th><th>LabFlow (University portal)</th><th>E-commerce / Delivery / Ticketing</th><th>What operators get wrong</th></tr>
</thead>
<tbody>
<tr><td><strong>Semester opening</strong> (Jan, May, Sep)</td><td><strong>Extreme spike</strong> concentrated in the exact minute registration opens (08:00), heavy on <code>POST /api/bookings</code> writes and logins.</td><td>Moderate back-to-school lift spread over several days.</td><td>Sizing only for total daily users instead of the first 10–30 seconds when everyone clicks simultaneously.</td></tr>
<tr><td><strong>Exam &amp; capstone week</strong> (Apr, Dec)</td><td><strong>Sustained high plateau</strong> lasting days, plus late-night surges (21:00–02:00) right before submission deadlines.</td><td>Flat or slightly dipped among student demographics.</td><td>Scheduling database maintenance or backups at 23:00 assuming “night is quiet” when students are submitting projects.</td></tr>
<tr><td><strong>Lunar New Year (Tet)</strong> (Jan–Feb, shifting lunar date!)</td><td><strong>Deep trough</strong> (campuses closed, traffic can drop to a fraction of normal).</td><td><strong>Massive surge</strong> for train/flight booking, banking lucky money (<em>lì xì</em>), food delivery, and messaging at midnight Eve.</td><td>Comparing Gregorian February year-over-year without noticing Tet moved from January last year to February this year!</td></tr>
<tr><td><strong>Double-day sales (11/11, 12/12)</strong></td><td>Normal weekday (unless running a special promotion).</td><td><strong>Flash-sale wall</strong> at 00:00:00, 12:00:00, 20:00:00 — write-heavy checkout, coupon claims, and bot traffic.</td><td>Assuming autoscaling will wake up fast enough at 00:00:01 (you will see why it cannot in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>).</td></tr>
</tbody>
</table>

<h4>How to separate organic growth from seasonality without fooling yourself</h4>
<p>Suppose LabFlow’s traffic jumped +120% from August to September. Did your user base suddenly more than double? No — September is simply the start of the Fall semester! If you compare September to August (month-over-month raw change), seasonality blinds you. The clean operational rule when you have at least two years of history is <strong>Year-over-Year (YoY) comparison</strong>: compare September this year to September last year, March this year to March last year, and take the <strong>median</strong> across all twelve months so a single weird incident does not skew the trend. From median YoY growth you extract the monthly organic rate <code>g = YoY^(1/12) - 1</code>, divide out the trend (<em>detrending</em>) to reveal the true seasonal index of each month, and then <strong>backtest</strong> — predict the last 6 months using only earlier data and measure how wrong your model was.</p>

<p>Two standard error metrics belong on every capacity forecast report:</p>
<ul>
<li><strong>MAPE (Mean Absolute Percentage Error):</strong> average absolute miss in percent, <code>avg(|Predicted − Actual| / Actual)</code>. It tells you how wide your forecast errors are in general.</li>
<li><strong>Bias (Signed percentage error):</strong> average signed miss, <code>avg((Predicted − Actual) / Actual)</code>. A consistently <em>negative</em> bias means your model systematically under-predicts — far more dangerous in operations than random symmetric noise because it guarantees repeated peak outages.</li>
</ul>

<h4>Demo 1 — Separate YoY growth &amp; seasonality, backtest, and build 3 planning scenarios (Base / Planning / Storm)</h4>
<p>Run <code>chay/vhl-2-1-du-bao/01-mua-vu-tang-truong-va-backtest.mjs</code> on Node 22+ (zero external packages). Using 30 months of simulated LabFlow peak-hour RPS data (24 training months + 6 backtest months, with Tet simplified to a fixed Month 2 and an unannounced +42% extra-class spike in Month 5 of Year 3), the script estimates growth strictly from historical YoY ratios — never peeking at the hidden generating parameters — checks MAPE and Bias, and builds a 3-scenario band (<code>Base 1.00×</code> expected, <code>Planning 1.25×</code>, <code>Storm 1.60×</code>) for the next 6 months. Note carefully: <code>1.25×</code> and <code>1.60×</code> here are <strong>hand-picked safety-margin multipliers</strong>, <em>not</em> true statistical percentiles — if you want genuine statistical <code>P90 / P99</code> forecast intervals, you must compute quantiles from a real distribution of historical backtest residuals:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-1-du-bao/01-mua-vu-tang-truong-va-backtest.mjs</span>
<span class="tok-comment">// Estimate organic growth strictly via Year-over-Year (YoY) ratios from the first 24 months,</span>
<span class="tok-comment">// detrend to extract monthly seasonal indices, backtest on 6 holdout months, and output</span>
<span class="tok-comment">// Base / Planning (1.25x) / Storm (1.60x) scenarios using hand-picked safety margins.</span>

const GROWTH_MOM = Number(process.env.GROWTH_MOM ?? 0.04);      <span class="tok-comment">// +4%/month illustrative assumption</span>
const SURPRISE_MULT = Number(process.env.SURPRISE_MULT ?? 1.0); <span class="tok-comment">// 1.0 = scheduled; 1.8 = unannounced campaign</span>

<span class="tok-comment">// Step 1: YoY ratio per calendar month (Year 2 / Year 1) cancels seasonality cleanly</span>
const yoyRatios = [];
for (let m = 0; m &lt; 12; m++) {
  yoyRatios.push(history[m + 12].actualPeakRps / history[m].actualPeakRps);
}
const sortedYoy = [...yoyRatios].sort((a, b) =&gt; a - b);
const medianYoy = (sortedYoy[5] + sortedYoy[6]) / 2;
const estGrowthMom = Math.pow(medianYoy, 1 / 12) - 1;

<span class="tok-comment">// Step 2: Detrend 24 historical months to recover empirical seasonal indices</span>
const detrended = history.slice(0, 24).map((r) =&gt; r.actualPeakRps / Math.pow(1 + estGrowthMom, r.idx));
const rawMonthAvg = Array.from({ length: 12 }, (_, m) =&gt; (detrended[m] + detrended[m + 12]) / 2);
const estBaseM0 = rawMonthAvg.reduce((a, b) =&gt; a + b, 0) / 12;
const estSeason = rawMonthAvg.map((v) =&gt; v / estBaseM0);

<span class="tok-comment">// Step 3: Forecast months 30..35 with hand-picked safety margins (NOT statistical P90/P99 quantiles)</span>
const PLAN_MARGIN = 1.25;  <span class="tok-comment">// hand-picked planning safety margin</span>
const STORM_MARGIN = 1.60; <span class="tok-comment">// hand-picked storm / surprise-event margin</span>
const base = estBaseM0 * Math.pow(1 + estGrowthMom, i) * estSeason[i % 12] * surprise;
const plan = base * PLAN_MARGIN;
const storm = base * STORM_MARGIN;</code></pre>

<pre><code class="language-bash">node chay/vhl-2-1-du-bao/01-mua-vu-tang-truong-va-backtest.mjs</code></pre>

<p>Measured output on the authoring machine (macOS arm64, Node 26.8.1 — deterministic calculation on simulated sample data; your machine produces identical numbers):</p>

<div class="out">=== PHAN A: BACKTEST MO HINH TANG TRUONG YoY + MUA VU (6 THANG DAU NAM 3) ===
Tham so goc gia dinh: GROWTH_MOM=4.0%/thang | Uoc luong tu 24 thang lich su: 3.92%/thang (YoY=1.586x)

Thang               | Thuc te (RPS) | Du bao co so | Sai so (%) | Ghi chu
-------------------------------------------------------------------------------------------
T01 (Dau ky Xuan)   |          97.0 |         92.0 |     -5.2% | Binh thuong
T02 (Nghi Tet AL)   |          12.1 |         12.7 |     +4.9% | Binh thuong
T03 (Giua ky)       |          39.6 |         38.3 |     -3.4% | Binh thuong
T04 (Mua thi Xuan)  |          78.4 |         75.8 |     -3.3% | Binh thuong
T05 (Dau ky He)     |         125.2 |         86.5 |    -30.9% | LECH LON (bien co mo lop dot xuat!)
T06 (Giua ky He)    |          41.9 |         40.9 |     -2.4% | Binh thuong

Ket qua backtest: MAPE = 8.37% | Bias (do lech) = -6.73% (am = du bao thien thap)

=== PHAN B: DU BAO 3 KICH BAN (CO SO / KE HOACH 1.25x / BAO 1.60x) CHO 6 THANG CUOI NAM 3 ===
He so su kien dot xuat (SURPRISE_MULT): 1.00x (ap cho T09 Dau ky Thu)
Ghi chu: 1.25x va 1.60x la he so bien an toan chon tay (khong phai phan vi P90/P99 thong ke).

Thang               | Co so (1.00x) | Ke hoach (1.25x) | Bao (1.60x) | Goi y hanh dong
----------------------------------------------------------------------------------------------------------
T07 (Nghi he)       |          24.5 |             30.6 |        39.2 | Giu muc nen + theo doi
T08 (Chuan bi Thu)  |          53.5 |             66.9 |        85.6 | Giu muc nen + theo doi
T09 (Dau ky Thu)    |         141.8 |            177.2 |       226.8 | Chuan bi truoc T-7 + pre-scale + load test
T10 (Giua ky Thu)   |          53.1 |             66.4 |        85.0 | Giu muc nen + theo doi
T11 (Do an nhom)    |          71.0 |             88.8 |       113.6 | Ra soat headroom + kiem tra pool DB
T12 (Mua thi Thu)   |         106.2 |            132.7 |       169.9 | Ra soat headroom + kiem tra pool DB</div>

<p>Read two lessons straight out of that table:</p>
<ul>
<li>On the five normal months, the YoY + seasonality model landed within <strong>±2.4% to ±5.2%</strong> — accurate enough to plan servers calmly. Yet in Month 5 (<code>T05 Dau ky He</code>), an unannounced batch of new classes pushed actual load to <code>125.2 req/s</code> against a base forecast of <code>86.5 req/s</code> (<strong>-30.9% error</strong>). Keep in mind that <code>1.25×</code> and <code>1.60×</code> in Part B are <strong>hand-picked safety margins</strong>, not true statistical percentiles: here <code>86.5 × 1.60 = 138.4 req/s</code> only happened to sit above <code>125.2 req/s</code> by coincidence (a +70% shock would still exceed it). When you have a long series of backtest errors, replace hand-picked multipliers with true quantiles of your backtest residuals to earn the names <code>P90</code> and <code>P99</code>.</li>
<li>Look at <strong>Part B</strong>: Fall registration (<code>T09</code>) reaches <code>141.8 req/s</code> in the Base scenario, <code>177.2 req/s</code> in the Planning scenario (<code>1.25×</code>), and <code>226.8 req/s</code> in the Storm scenario (<code>1.60×</code>) — nearly <strong>6× higher</strong> than Summer break (<code>T07</code>) just two months earlier! That is why capacity planning must look at least two quarters ahead, never just “last week’s Grafana chart”.</li>
</ul>

<h4>What if your product is brand-new and does not have 2 years of history?</h4>
<p>The YoY method above requires at least <strong>24 months of history</strong> — which a newly launched product, a student capstone, or LabFlow’s very first year simply does not have. Instead of guessing from thin air, combine <strong>bottom-up business numbers</strong> with <strong>short-window curves measured from your own logs</strong>: start with the confirmed headcount of enrolled students or upcoming registrations from Academic Affairs, then multiply by the 24-hour shape and Peak-to-Average Ratio (PAR) measured from whatever weeks of access logs (or staging dry runs) you already have (Sections 2 and 3), keeping Read and Write separate. Because you lack multi-year backtest residuals to tighten your error bounds, deliberately adopt a <strong>wider upper/storm scenario</strong> (a more generous safety margin than a mature product’s <code>1.25×</code> / <code>1.60×</code>), arm active load shedding and cohort staggering up front (Sections 3 and 4), and recalibrate your multipliers immediately from real logs after the very first peak day.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — extrapolating a straight line or mistaking a seasonal peak for permanent growth.</strong> Beginners often take two recent months (say August → September) and draw a straight line upward, or take last year’s average and add a flat +10 req/s per quarter. Compounding organic growth is multiplicative (<code>(1 + g)^t</code>), while seasonal spikes revert as soon as the event ends. Even worse for Vietnam: Lunar New Year shifts by 2–4 weeks on the Gregorian calendar every year (note that Demo 1’s simplified sample dataset keeps Tet fixed in Month 2 and does not simulate this lunar shift). Comparing “February this year vs. February last year” mechanically can make a naive model hallucinate wild swings — for example (illustrative numbers), an apparent -60% crash or +200% boom. To handle it properly, align historical comparison windows around Lunar New Year’s Day (Day 1 of Tet, e.g., <em>Day 1 − 7 days</em> to <em>Day 1 + 7 days</em>) rather than Gregorian calendar months.</p></div>

<h3>2. Extracting a clean 24-hour traffic curve from real access logs</h3>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-3-awk-sort-uniq">Logs A–Z — 2.3 awk, cut, sort, uniq -c</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-4-jq">2.4 jq for JSON logs</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">10.2 Reading nginx access logs</a>: you already know how to parse individual nginx combined or JSON log lines and count requests per minute. In this section we focus on the <strong>capacity forecasting pipeline</strong>: sanitizing raw logs before they poison your forecast, building normal vs. peak-day hourly profiles, and splitting <strong>Read vs. Write</strong> traffic because writes cost your database orders of magnitude more than cached reads.</p></div>

<p>Think of counting real customers entering a shopping mall by reading the door sensor. If the security guard walks in and out every minute to check the lock (<code>/health</code>) and a group of pranksters waves their hands in front of the sensor 950 times at 03:00 AM (vulnerability scanners hitting <code>/wp-login.php</code> and <code>/.env</code>), raw sensor totals will convince you that 03:00 AM is rush hour and make you schedule ten cashiers for the graveyard shift. <strong>Raw access logs lie in the exact same way until you classify and filter them first.</strong></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Collect at the edge / LB</span><span class="lz-d">Pull structured JSONL logs from nginx or your load balancer in UTC (never local time without offset) so every request — including cache hits and 5xx — is captured.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Separate probes &amp; bots</span><span class="lz-d">Filter out internal <code>/health</code>, <code>/metrics</code>, and obvious scanner noise (<code>/wp-login.php</code>, <code>/.env</code>) from organic demand — track bot volume in a <em>separate</em> WAF/security series instead of deleting it blindly.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Group by route &amp; workload</span><span class="lz-d">Never sum all HTTP calls into one bucket. Split at least into <strong>Read</strong> (cacheable <code>GET</code>), <strong>Write</strong> (DB transaction <code>POST/PUT</code>), and <strong>Auth/Heavy</strong> (<code>bcrypt</code>/<code>scrypt</code>, exports, AI).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Compare day archetypes</span><span class="lz-d">Build separate 24-hour curves for a <em>typical weekday</em>, a <em>weekend</em>, and a <em>peak event day</em> (registration day / sale day) — then verify how the Read:Write ratio shifts at peak.</span></div>
</div>

<table>
<thead>
<tr><th>Traffic class in access log</th><th>LabFlow examples</th><th>Include in organic forecast?</th><th>Why it matters for capacity</th></tr>
</thead>
<tbody>
<tr><td><strong>Read (cacheable)</strong></td><td><code>GET /api/rooms</code>, static assets</td><td>Yes (Read curve)</td><td>Mostly absorbed by CDN / Redis cache; cheap per request unless cache misses stampede.</td></tr>
<tr><td><strong>Write (transactional)</strong></td><td><code>POST /api/bookings</code>, <code>POST /api/loans</code></td><td>Yes (<strong>separate Write curve</strong>)</td><td>Writes consume substantially more resources than a cache-hit read (row locks, WAL writes, and index updates on the PostgreSQL primary); you will measure the actual ratio in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>.</td></tr>
<tr><td><strong>Auth / CPU-heavy</strong></td><td><code>POST /api/auth/login</code>, PDF/AI routes</td><td>Yes (separate Auth/Heavy curve)</td><td>Password hashing (<code>scrypt</code>/<code>bcrypt</code>) burns CPU right <em>before</em> opening hour (07:30–07:59) as users log in early.</td></tr>
<tr><td><strong>Health &amp; Probes</strong></td><td><code>GET /health</code>, <code>/ready</code>, uptime pings</td><td><strong>Exclude</strong> from user demand</td><td>Constant floor (e.g., 60–3,600/hour) that artificially lowers Peak-to-Average ratios on small sites.</td></tr>
<tr><td><strong>Scanner / Malicious bots</strong></td><td><code>/wp-login.php</code>, <code>/.env</code>, credential stuffing</td><td><strong>Separate</strong> into Security/Edge curve</td><td>Can fake a 03:00 AM “peak” if mixed into organic logs, yet must still be budgeted at the edge/WAF layer.</td></tr>
</tbody>
</table>

<h4>Demo 2 — Stream a 2-day JSONL access log, filter bots, and uncover the Read→Write flip</h4>
<p>Run <code>chay/vhl-2-1-du-bao/02-rut-duong-cong-tu-log.mjs</code> on Node 22+. The script writes a realistic 16,909-line sample file <code>labflow-access-sample.jsonl</code> covering one normal weekday and one semester registration day (scaled 1:100 so it runs in under a second while keeping exact hourly ratios), injects 60 <code>/health</code> probes per hour plus 950 vulnerability-scanner hits at 03:00 AM, and streams the file back with <code>node:readline</code> to compute both 24-hour curves and the Write share:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-1-du-bao/02-rut-duong-cong-tu-log.mjs (core streaming aggregation)</span>
const isBotOrProbe = (rec) =&gt;
  rec.route === '/health' ||
  rec.route === '/wp-login.php' ||
  rec.route === '/.env' ||
  /masscan|HealthCheck/i.test(rec.ua);

const rl = readline.createInterface({
  input: fs.createReadStream(LOG_PATH, 'utf8'),
  crlfDelay: Infinity,
});

for await (const line of rl) {
  if (!line) continue;
  const rec = JSON.parse(line);
  if (!INCLUDE_BOTS &amp;&amp; isBotOrProbe(rec)) {
    if (rec.route === '/health') filteredHealth++;
    else filteredBot++;
    continue;
  }
  const hour = Number(rec.ts.slice(11, 13));
  const bucket = stats[rec.day][hour];
  bucket.total++;
  if (rec.route === '/api/bookings') bucket.write++;
  else if (rec.route === '/api/auth/login') bucket.auth++;
  else bucket.read++;
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-1-du-bao/02-rut-duong-cong-tu-log.mjs</code></pre>

<p>Measured output on the authoring machine (macOS arm64, Node 26.8.1 — deterministic seeded sample log):</p>

<div class="out">Da doc 16909 dong tu labflow-access-sample.jsonl (INCLUDE_BOTS=0)
Da tach rieng: 2880 healthcheck (/health) + 1900 request bot quet (/wp-login.php, /.env)

Gio  | Thuong (req) | %Write | Mo dang ky (req) | %Write | Bieu do ngay mo dang ky (moi # = 120 req)
--------------------------------------------------------------------------------------------------------
00h  |           18 |  11.1% |               25 |   4.0% | #
01h  |           12 |  16.7% |               16 |  12.5% | #
02h  |           10 |  20.0% |               14 |   7.1% | #
03h  |            9 |  11.1% |               12 |  16.7% | #
04h  |           11 |  27.3% |               15 |  20.0% | #
05h  |           22 |  18.2% |               35 |  17.1% | #
06h  |           65 |  12.3% |              120 |   9.2% | #
07h  |          190 |  13.2% |              580 |  12.8% | #####
08h  |          290 |   9.3% |             2400 |  48.3% | ####################
09h  |          320 |  12.5% |              920 |  29.7% | ########
10h  |          310 |  12.3% |              480 |  12.7% | ####
11h  |          240 |  14.6% |              310 |  13.2% | ###
12h  |          210 |   9.0% |              250 |   8.8% | ##
13h  |          280 |   9.3% |              330 |   7.6% | ###
14h  |          340 |  10.9% |              380 |  14.5% | ###
15h  |          330 |  13.6% |              350 |  11.1% | ###
16h  |          295 |  12.5% |              310 |  12.9% | ###
17h  |          220 |  11.8% |              240 |  14.6% | ##
18h  |          175 |   8.6% |              190 |  13.2% | ##
19h  |          230 |  12.6% |              240 |  11.7% | ##
20h  |          260 |  10.4% |              270 |  17.4% | ##
21h  |          210 |  17.1% |              215 |  10.2% | ##
22h  |          130 |  13.8% |              135 |  13.3% | #
23h  |           55 |  12.7% |               60 |  15.0% | #

=== TONG HOP DUONG CONG THEO GIO ===
Ngay thuong   : TB=176.3 req/gio | Dinh=340 req/gio luc 14h | PAR (gio/ngay) = 1.93x
Ngay dang ky  : TB=329.0 req/gio | Dinh=2400 req/gio luc 08h | PAR (gio/ngay) = 7.29x
Dinh gio dang ky (08h) gap 13.61x trung binh gio ngay thuong!
Ty le Write   : Gio 14h ngay thuong = 10.9% (37 POST) -&gt; Gio 08h ngay dang ky = 48.3% (1158 POST, tang 31.3x!)</div>

<p>Pause and stare at that final line — it catches out almost every junior engineer during their first peak event:</p>
<ul>
<li>Total traffic during <code>08h</code> on registration day jumped <strong>13.61×</strong> compared to a normal weekday’s hourly average (<code>2400</code> vs. <code>176.3</code>), or <strong>7.06×</strong> compared to a normal weekday’s peak hour (<code>340</code> at 14h).</li>
<li>Yet <strong>Write traffic (<code>POST /api/bookings</code>)</strong> did <em>not</em> just multiply by 7× — its share flipped from <code>10.9%</code> (<code>37 POST</code>) to <code>48.3%</code> (<code>1158 POST</code>), a <strong>31.3× jump in database writes</strong>! If you only forecasted total RPS and assumed “writes stay around 10%”, your PostgreSQL primary falls over while your Express CPU is still half idle.</li>
</ul>

<p>On a real Linux VPS (such as <code>cuongthai.com</code>), you can pull the exact same hourly curve from nginx JSON access logs in one terminal pipeline using <code>jq</code> + <code>sort</code> + <code>uniq -c</code> (reference snippet — not executed in this lesson because nginx is not installed on the authoring machine; the exact same aggregation ran in Demo 2 above):</p>

<pre><code class="language-bash"><span class="tok-comment"># Reference pipeline on a real VPS with nginx JSON logs (not run in this lesson)</span>
zcat -f /var/log/nginx/access.jsonl* &#92;
  | jq -r 'select(.route != "/health" and (.route | startswith("/api/"))) | [.ts[0:13], .method, .route] | @tsv' &#92;
  | sort | uniq -c | sort -k2,2</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to filter scanner bots and health checks before calculating your baseline and PAR.</strong> Re-run Demo 2 with <code>INCLUDE_BOTS=1</code> in the Practice section below and watch what happens: the 950 scanner hits at 03:00 AM turn <code>03h</code> into the “busiest hour of a normal day” (<code>1019 req/hour</code> instead of <code>340</code> at <code>14h</code>), while the 60 <code>/health</code> probes per hour inflate the daily average from <code>176.3</code> to <code>275.9</code> and artificially shrink the registration-day ratio from <code>13.61×</code> down to <code>8.92×</code>! Dirty logs give you a dangerously calm number.</p></div>

<h3>3. Peak-to-Average Ratio (PAR) and Peak-of-Peak: why hourly averages still lie</h3>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design — 1.1 Back-of-the-envelope estimates with real numbers</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability — 4.2 Average is a lie</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-9-2-trung-binh">Deploy VPS — 9.2 Averages lie too</a>: you already converted DAU into paper QPS estimates and saw how averaging latencies hides p99 tail pain. Here we expose the <strong>traffic-rate twin of that trap</strong>: averaging request counts over an hour or a day hides 10-second and 1-second microbursts — the <em>Peak-of-Peak</em> — that actually kill your connection pool.</p></div>

<p>Think of a highway toll plaza. Over a 24-hour day, 24,000 cars pass through — an average of 1,000 cars per hour, or 16 cars per minute. Sounds effortless for two toll booths! Now zoom in: 8,000 of those cars arrive between 07:00 and 08:00 (133 cars/min), and when a ferry docks nearby at 07:30:00, 120 cars hit the booths in <strong>ten seconds</strong> (720 cars/min equivalent). Even if your report only checked the 07:00–08:00 <em>hourly average</em>, two booths would still look almost fine — right until cars back up three kilometers down the highway in those ten seconds. <strong>Your Express event loop, nginx worker queue, and PostgreSQL connection pool do not live in “per-hour” time; they live in 1-to-10-second windows.</strong></p>

<p>Every time you shrink the aggregation bucket, the <strong>Peak-to-Average Ratio (PAR = Peak Rate ÷ Average Rate)</strong> climbs sharply:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Daily average (86,400 s bucket) — Business KPI only</div><div class="lz-nsub">Useful for monthly billing and marketing reports (<code>Total Requests ÷ 86,400</code>). Completely useless for sizing servers: it flattens midnight silence and 08:00 rush into one mild number.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hourly peak (3,600 s bucket) — Diurnal &amp; seasonal planning</div><div class="lz-nsub">Captures normal day/night rhythm (for example, Demo 2 measured <code>1.93×</code> on a normal weekday and <code>7.29×</code> on registration day; Demo 3 measured <code>9.3×</code> on a full event day). Good for monthly trend modeling (Demo 1) and pre-scaling schedules, but still hides opening-minute walls.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1-minute peak (60 s bucket) — Autoscaling &amp; alert horizon</div><div class="lz-nsub">Standard Prometheus / CloudWatch granularity. Reveals opening-minute surges, but still smooths out a 15-second flash-sale stampede by 4×.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">10-second peak (10 s bucket) — The “Peak-of-Peak” sizing window</div><div class="lz-nsub">The decisive window for server sizing, connection pools, and timeout budgets: long enough to overflow queues and trigger client retries if your nodes cannot absorb it.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">1-second microburst (1 s bucket) — Queue &amp; rate-limit buffer</div><div class="lz-nsub">Happens when countdown timers hit <code>00:00:00</code> or synchronized cron jobs fire together. Rarely economical to provision raw DB hardware for — instead absorb it with nginx <code>burst</code>, queues, or staggered openings (Chapter 3).</div></div></div>
</div>

<h4>Demo 3 — Zoom from 1-day to 1-second PAR on SQL (and see how staggered opening crushes the peak)</h4>
<p>Run <code>chay/vhl-2-1-du-bao/03-dinh-cua-dinh.mjs</code> on Node 22+ (uses built-in <code>node:sqlite</code>, available without flags from Node 22.13+; Node 22.5–22.12 add <code>--experimental-sqlite</code>). It loads a full 24-hour registration day (<code>33,450</code> events: steady diurnal background + 08:00–08:59 aftershock + <code>4,500</code> students clicking right when the gate opens at <code>08:00:00</code> inside <code>STAGGER_SEC=15</code> seconds) and runs SQL bucket queries across all 5 window sizes, separating overall PAR from <strong>Write PAR</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-1-du-bao/03-dinh-cua-dinh.mjs (SQL bucket zoom via node:sqlite)</span>
function measureWindow(label, bucketSec) {
  const rows = db.prepare(&#96;
    SELECT
      (epoch_sec / CAST(? AS INTEGER)) AS bucket,
      CAST(COUNT(*) AS REAL) / ? AS rps,
      CAST(SUM(is_write) AS REAL) / ? AS write_rps
    FROM access_events
    GROUP BY 1
  &#96;).all(bucketSec, bucketSec, bucketSec);

  const totalBuckets = Math.floor(86400 / bucketSec);
  const rpsArr = rows.map((r) =&gt; r.rps);
  while (rpsArr.length &lt; totalBuckets) rpsArr.push(0); <span class="tok-comment">// pad empty buckets for true 24h p95</span>
  rpsArr.sort((a, b) =&gt; a - b);
  return {
    label,
    maxRps: rpsArr[rpsArr.length - 1],
    p95Rps: percentile(rpsArr, 95),
    parAll: rpsArr[rpsArr.length - 1] / base.day_avg_rps,
    maxWrite: rows.reduce((m, r) =&gt; (r.write_rps &gt; m ? r.write_rps : m), 0),
  };
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-1-du-bao/03-dinh-cua-dinh.mjs</code></pre>

<p>Measured output on the authoring machine (macOS arm64, Node 26.8.1 — deterministic seeded dataset):</p>

<div class="out">=== PHONG TO DINH / TRUNG BINH (PAR) QUA 5 DO MIN CUA SO (SQLite SQL) ===
Tong su kien: 33450 request (Write=8408) trong 24h | Cua so dot mo cong STAGGER_SEC=15s

Do min cua so   | Dinh RPS | p95 RPS  | PAR tong  | Dinh Write | PAR Write
----------------------------------------------------------------------------
1_Ngay (86400s) |     0.39 |     0.39 |      1.0x |       0.10 |      1.0x
2_Gio (3600s)   |     3.61 |     0.36 |      9.3x |       1.66 |     17.1x
3_Phut (60s)    |    87.58 |     0.53 |    226.2x |      58.50 |    601.1x
4_10_giay (10s) |   366.50 |     0.80 |    946.7x |     255.90 |   2629.6x
5_1_giay (1s)   |   676.00 |     2.00 |   1746.1x |     453.00 |   4655.0x

Nhan xet: So voi dinh theo GIO (3.61 req/s), dinh 10 giay cao gap 101.5x va dinh 1 giay cao gap 187.2x!</div>

<p>Look closely at those five rows — they are the single most eye-opening calculation in capacity planning:</p>
<ul>
<li>The exact same <code>33,450</code> events look like a sleepy <strong><code>0.39 req/s</code></strong> daily average and a tiny <strong><code>3.61 req/s</code></strong> peak hour (<code>PAR = 9.3×</code>). An engineer looking at hourly Grafana graphs would confidently declare: “One small VPS handles 3.61 req/s in its sleep!”</li>
<li>Zoom down to the <strong>10-second Peak-of-Peak</strong> and reality hits: <strong><code>366.50 req/s</code></strong> (<strong>101.5× higher than the hourly peak</strong>, and <strong>946.7×</strong> the daily average). At 1 second, it hits <code>676.00 req/s</code>.</li>
<li>Even more lethal: <strong>Write PAR is ~2.7× steeper than overall PAR</strong> (<code>2629.6×</code> at 10s, <code>255.90 Write req/s</code>) because at <code>08:00:00</code> students are no longer browsing — 72% of clicks are <code>POST /api/bookings</code> hitting the database primary!</li>
<li><strong>An architectural insight right from this math:</strong> Try Practice 3 below with <code>STAGGER_SEC=300</code> (opening registration in cohorts spread over 5 minutes instead of one simultaneous 08:00:00 whistle). With the <em>exact same</em> 33,450 requests and the <em>exact same</em> hourly peak (<code>3.61 req/s</code>), the 10-second Peak-of-Peak plunges from <code>366.50</code> to <code>44.90 req/s</code> (<strong>8.2× lower!</strong>) and 10-second Write peak drops <strong>12.1×</strong>. Sometimes the cheapest way to handle a Peak-of-Peak is not buying 10× more servers — it is changing the product’s opening schedule or adding a virtual waiting room (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a>).</li>
</ul>

<p>In production PostgreSQL (where access summaries or audit tables live with <code>TIMESTAMPTZ</code>), you write the exact same 10-second Peak-of-Peak query using <code>floor(extract(epoch from ts) / 10)</code>, <code>FILTER (WHERE ...)</code>, and <code>percentile_cont(0.95)</code> (reference PostgreSQL query — not run separately in this lesson because the authoring host’s macOS shared-memory segments were at limit; equivalent SQL bucket math ran live in Demo 3 above):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Reference PostgreSQL 14+ query for 10-second Peak-of-Peak &amp; Write PAR (not run separately here)</span>
<span class="tok-keyword">WITH</span> buckets_10s <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span>
    floor(extract(epoch <span class="tok-keyword">FROM</span> ts) / 10)::bigint <span class="tok-keyword">AS</span> bucket_id,
    count(*)::numeric / 10.0 <span class="tok-keyword">AS</span> rps,
    count(*) <span class="tok-keyword">FILTER</span> (<span class="tok-keyword">WHERE</span> method = <span class="tok-string">'POST'</span> <span class="tok-keyword">AND</span> route = <span class="tok-string">'/api/bookings'</span>)::numeric / 10.0 <span class="tok-keyword">AS</span> write_rps
  <span class="tok-keyword">FROM</span> access_events
  <span class="tok-keyword">WHERE</span> ts &gt;= <span class="tok-string">'2026-09-02 00:00:00+00'</span> <span class="tok-keyword">AND</span> ts &lt; <span class="tok-string">'2026-09-03 00:00:00+00'</span>
  <span class="tok-keyword">GROUP BY</span> 1
)
<span class="tok-keyword">SELECT</span>
  round(max(rps), 2) <span class="tok-keyword">AS</span> peak_10s_rps,
  round(percentile_cont(0.95) <span class="tok-keyword">WITHIN GROUP</span> (<span class="tok-keyword">ORDER BY</span> rps)::numeric, 2) <span class="tok-keyword">AS</span> p95_10s_rps,
  round(max(write_rps), 2) <span class="tok-keyword">AS</span> peak_10s_write_rps
<span class="tok-keyword">FROM</span> buckets_10s;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — designing for p95 of 10-second buckets on an event day.</strong> Look back at Demo 3’s <code>p95 RPS</code> column on the 10-second row: it is only <strong><code>0.80 req/s</code></strong>, while the actual 10-second peak is <strong><code>366.50 req/s</code></strong>! Why? A 24-hour day has <code>8,640</code> ten-second windows, and p95 leaves out the top 5% (<code>432</code> windows = 72 minutes). Because the opening storm only spans a few 10-second windows out of <code>8,640</code>, it sits completely outside p95 and becomes <em>invisible</em>! Use p95/p99 of traffic for steady normal weeks, but for scheduled spike events you must size for the <strong>event-window peak</strong> (10-second max during the opening window).</p></div>

<h3>4. What if your forecast is wrong? Asymmetry, safety nets, and a live server experiment</h3>

<p>Every forecast will eventually be wrong. Marketing launches a surprise flash voucher, an influencer shares your link, or a major public event draws vastly more demand than historical models predicted — as happened when <strong>Ticketmaster’s Taylor Swift Eras Tour presale on 15/11/2022 was overloaded</strong> (we will dissect peak anatomy and this incident in detail in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Lesson 3.1</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Lesson 12.5</a>). Good capacity engineers do not chase magical 0%-error forecasts; they design for the <strong>asymmetry of forecast errors</strong>.</p>

<table>
<thead>
<tr><th>Direction of forecast miss</th><th>What breaks first</th><th>Cost profile</th><th>Operational defense</th></tr>
</thead>
<tbody>
<tr><td><strong>Under-forecast</strong> (actual peak &gt; provisioned capacity)</td><td>Queues grow unbounded → latency p99 hits client timeout → users hammer F5 (retry storm) → even normal traffic dies → error budget (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lesson 1.3</a>) evaporates in minutes.</td><td><strong>Catastrophic &amp; abrupt</strong> (cliff-edge collapse, lost trust, postmortem &amp; release freeze).</td><td>Plan to the <strong>Planning scenario</strong> (or a residual-backed P90 bound) + headroom (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>), keep <strong>fast load shedding (503)</strong> and feature kill switches (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>) always armed for storm-level surprises.</td></tr>
<tr><td><strong>Over-forecast</strong> (provisioned capacity &gt;&gt; actual peak)</td><td>Servers sit largely idle most of the month; finance questions your cloud bill; unused oversized databases waste money silently.</td><td><strong>Linear &amp; gradual</strong> (predictable extra dollars, zero user-facing outage — unless runaway autoscaling has no cap).</td><td>Scale up ahead of known events and scale back down afterward (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>); enforce budget caps &amp; unit-cost tracking (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>).</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Real-world grounding on <code>cuongthai.com</code>:</strong> Running on a single 6 GB RAM VPS (Cloudflare → nginx → Docker Compose) taught two sharp capacity-forecast lessons firsthand. First, building Docker images on the same VPS as production PostgreSQL caused unexpected resource spikes that ended in <code>Exited (137)</code> OOM kills and a 7.6 GB build-cache bloat — moving builds off-box to a 12-core / 31 GB home machine removed an unforecasted internal spike from production completely. Second, on the AI gateway, an error (<code>Upstream stream ended without a terminal response event</code>) was almost misdiagnosed as a broken model until checking revealed another benchmark job running concurrently on top of normal traffic — proving you must always separate <em>overlapping internal load</em> before blaming the system or forecasting capacity. And for cost protection when usage forecasts miss upward, <code>cuongthai.com</code> enforces default-OFF background AI jobs plus a two-tier daily money cap (soft cap cuts background jobs, hard cap cuts all).</div>

<h4>Adversarial angle: how attackers exploit your forecast and capacity mechanics</h4>
<ul>
<li><strong>Forecast poisoning &amp; EDoS (Economic Denial of Sustainability):</strong> If your forecasting or autoscaling pipeline blindly counts unauthenticated bot scrapes or 404 scans, an attacker can sustain synthetic load to trick autoscaling into spinning up expensive servers and running up your cloud bill. <em>Defense:</em> block/rate-limit bots at the edge (CDN/WAF — covered further in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-2-waf-ddos">Lesson 8.2</a> and the upcoming <a href="/courses/ddos-protection">DDoS Protection</a> course), set hard maximum instance caps (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>), and exclude edge-blocked traffic from organic capacity growth models.</li>
<li><strong>Coordinated opening-second bot waves:</strong> On ticket drops, flash sales (11/11), or course registration, automated scripts fire hundreds of requests inside the very first second, multiplying your 1-second microburst far beyond human typing speed. <em>Defense:</em> rate-limit per account/IP at the edge, add anti-bot challenges or a virtual waiting room (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a>), and always run load shedding so excess load fails fast instead of crashing the database.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">Forecast a band, not a point</span><span class="lz-d">Deliver three scenarios — <code>Base</code> (expected), <code>Planning</code> (provisioned baseline + event pre-scale), and <code>Storm</code> (tested surge ceiling) — using explicit safety margins or residual-backed <code>P50/P90/P99</code> quantiles, with written assumptions.</span></div>
<div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Reconcile actual vs. forecast</span><span class="lz-d">After every peak day, log <code>Actual ÷ Forecast</code> and update seasonal multipliers immediately while the real access log is fresh.</span></div>
<div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Arm automatic load shedding</span><span class="lz-d">When real traffic bursts past the Planning band into Storm territory, reject excess requests in &lt;2 ms with <code>503 + Retry-After</code> so accepted users still get fast 200s.</span></div>
<div class="lz-step"><span class="lz-k">Layer 4</span><span class="lz-t">Cap cost on the upside</span><span class="lz-d">Pair every scale-up plan with a post-event scale-down date and hard autoscaling/spending ceilings so an over-forecast never burns cash silently.</span></div>
</div>

<h4>Demo 4 — Live open-loop server test: under-forecast (raw vs. load-shed) vs. 3× over-forecast</h4>
<p>Run <code>chay/vhl-2-1-du-bao/04-du-bao-sai-server-that.mjs</code> on Node 22+ (starts a real <code>node:http</code> server on <code>127.0.0.1:19833</code> and shuts it down cleanly in <code>finally</code>). The generator uses an <strong>open-loop model</strong> (requests fire on a strict schedule regardless of whether previous requests have returned — matching real users who do not politely wait for your server to catch up). All three scenarios face the exact same traffic wave: steady baseline (<code>40 RPS</code>) → surprise peak (<code>200 RPS</code>, double a <code>100 RPS</code> forecast) → cooldown (<code>40 RPS</code>), with each worker slot taking ~<code>25 ms</code> (~<code>40 RPS/slot</code>) and a <code>220 ms</code> client timeout:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-1-du-bao/04-du-bao-sai-server-that.mjs (core server &amp; open-loop generator)</span>
const server = http.createServer((req, res) =&gt; {
  if (shedQueueLimit !== null &amp;&amp; active &gt;= maxConcurrency &amp;&amp; queue.length &gt;= shedQueueLimit) {
    res.writeHead(503, { 'content-type': 'application/json', 'retry-after': '1' });
    res.end('{"error":"OVERLOADED_SHED"}');
    return;
  }
  queue.push({ req, res });
  drain();
});

<span class="tok-comment">// Open-loop sender: schedules every request at start + i * (1000 / rps) without waiting for responses</span>
for (let i = 0; i &lt; count; i++) {
  const wait = start + i * intervalMs - performance.now();
  if (wait &gt; 1) await sleep(wait);
  promises.push(fetch(&#96;http://127.0.0.1:&#36;{PORT}/api/bookings&#96;, {
    signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
  }));
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-1-du-bao/04-du-bao-sai-server-that.mjs</code></pre>

<p>Measured output on the authoring machine (macOS arm64, Node 26.8.1, one live run — your machine’s millisecond numbers will vary slightly):</p>

<div class="out">=== THI NGHIEM DU BAO SAI TREN SERVER NODE:HTTP THAT (127.0.0.1:19833, MO HINH MO) ===
Tai gia dinh: Nen 40 RPS -&gt; Dinh thuc te 200 RPS (vuot 2.0x du bao 100 RPS) -&gt; Ha nhiet 40 RPS
Thoi gian xu ly moi request: ~25ms/khe | Client timeout: 220ms | SHED_QUEUE_LIMIT=4

Kich ban                                        | OK 200  | 503  | TimeO | SLI (%) | p99 Dinh | p99 Hoi | Util TB | Chi phi/thang*
------------------------------------------------------------------------------------------------------------------------------------
A. Thieu (3 khe ~120 RPS), KHONG luoi bao ve    | 109/368 |    0 |   259 |   29.6% |    220ms |   211ms |   79.3% | $ 24 (minh hoa)
B. Thieu (3 khe ~120 RPS), CO bo tai som 503    | 259/368 |  109 |     0 |   70.4% |     68ms |    28ms |   59.4% | $ 24 (minh hoa)
C. Thua 3x (10 khe ~400 RPS), an toan tuyet doi | 368/368 |    0 |     0 |  100.0% |     28ms |    29ms |   25.6% | $ 80 (minh hoa)
* Chi phi/thang la gia dinh minh hoa theo so khe (tuong duong so node/container co dinh suot thang).</div>

<p><strong>Operational decision &amp; trade-offs backed by numbers:</strong></p>
<ul>
<li><strong>Scenario A vs. B (same $24 hardware, 2× surprise spike):</strong> Without a safety net, Scenario A lets the queue balloon; <strong>259 out of 368</strong> requests time out, SLI collapses to <strong><code>29.6%</code></strong>, and even <em>after</em> traffic drops back to 40 RPS, queued backlog keeps cooldown p99 stuck at <strong><code>211 ms</code></strong>! Adding a 4-slot queue cap with fast <code>503</code> shedding (Scenario B) on the <em>exact same $24 server</em> rescues <strong>+150 successful requests</strong> (SLI jumps from <code>29.6%</code> to <strong><code>70.4%</code></strong>), eliminates timeouts (<strong><code>0</code></strong>), cuts peak p99 from <code>220 ms</code> to <strong><code>68 ms</code></strong>, and recovers instantly to <strong><code>28 ms</code></strong> as soon as the wave passes.</li>
<li><strong>Scenario B vs. C (cost vs. resilience):</strong> Permanently over-provisioning 3× (Scenario C, illustrative <code>$80/month</code>) achieves <code>100.0%</code> SLI and <code>28 ms</code> p99, but averages only <strong><code>25.6%</code></strong> slot utilization even inside a 3.6-second test where nearly 40% of the window was a huge peak — over a real 30-day month where registration peak lasts one hour, static over-provisioning leaves &gt;90% of hardware idle. The professional balance: <strong>size permanently for the normal Planning scenario + headroom, pre-scale temporarily for known calendar peaks (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>), and always keep Scenario B’s fast shedding armed (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>) for unannounced surprises.</strong></li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — publishing a single-number forecast (“Next semester will be 142 RPS”) without scenario bands or written assumptions.</strong> When a product manager hears one number, they assume you guaranteed it — and when an unannounced marketing campaign doubles traffic, the postmortem blames “bad forecasting” instead of missing communication and missing load shedding. Always hand stakeholders a three-scenario table (Base / Planning / Storm — or true P50 / P90 / P99 derived from backtest residuals), list your growth and marketing assumptions explicitly, and get sign-off on which band you are paying to provision versus which band relies on graceful degradation.</p></div>

<h3>How teams do this at work</h3>
<ul>
<li><strong>Quarterly capacity planning reviews (QBR):</strong> SRE and backend leads meet with Product and Marketing every quarter to align the <em>business calendar</em> (launches, 11/11 campaigns, new enterprise onboardings, school semester dates) with the <em>engineering forecast</em>. Technical logs alone can never predict a TV commercial or flash voucher.</li>
<li><strong>Separate Read, Write, and Background forecasts:</strong> Mature teams never deliver a single “total QPS” slide. They forecast per critical journey and per resource bottleneck: CDN egress, app CPU, PostgreSQL primary Write IOPS/connections, Redis memory, and queue depth.</li>
<li><strong>Post-event Forecast vs. Actual scorecard:</strong> Within 48 hours of every major event (registration day, 11/11), the team records predicted vs. actual hourly peak, 10-second Peak-of-Peak, and Write share, then feeds the variance straight back into next quarter’s model (see <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">Lesson 3.6</a>).</li>
<li><strong>Forecasts feed load tests directly:</strong> A forecast on a spreadsheet is just a hypothesis until you replay its Planning and Storm Read/Write mix against staging in a load test (covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a> and the upcoming <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> course; deeper time-series statistics will also be explored in <a href="/courses/statistics-data-science">Statistics &amp; Data Science</a>).</li>
</ul>

<h3>🧯 If it breaks during peak traffic</h3>
<p><strong>Scenario — 08:02 AM on LabFlow Fall registration day:</strong> You forecasted <code>180 req/s</code> (Planning scenario) for the opening hour, but an unannounced extra freshman cohort pushed the 10-second Peak-of-Peak past <code>350 req/s</code> with 50%+ <code>POST /api/bookings</code> writes. Express queues are filling up, p99 latency just crossed 2 seconds, and students are smashing F5. Order of actions:</p>
<ol>
<li><strong>Stop the bleeding with load shedding &amp; edge throttling (Minutes 0–2):</strong> Verify fast <code>503 + Retry-After</code> shedding is active on the app/nginx layer so accepted requests finish in &lt;100 ms instead of all requests timing out (Scenario B over Scenario A). Tighten per-IP / per-account rate limits at Cloudflare/nginx to blunt F5 retry storms and automated scripts.</li>
<li><strong>Shed non-core work to free DB &amp; CPU slots (Minutes 2–4):</strong> Flip kill switches on Tier 2/Tier 1 heavy features (AI assistant, analytics dashboards, CSV exports, background jobs) so 100% of PostgreSQL primary connections serve login and booking (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Lesson 3.5</a>).</li>
<li><strong>Inspect the real Read/Write mix &amp; bot share in live logs (Minutes 3–6):</strong> Tail nginx JSON logs to confirm whether the surge is real students on <code>POST /api/bookings</code> or a scraper/bot wave; if bots are present, enable stricter edge challenge rules immediately.</li>
<li><strong>Add emergency capacity or stagger cohorts (Minutes 5–15):</strong> If the bottleneck is stateless Express CPU, scale app replicas up; if the bottleneck is PostgreSQL primary writes (which cannot simply scale out in 2 minutes), coordinate with Academic Affairs to announce a 10-minute cohort stagger (e.g., K20 at 08:15, K21 at 08:25) — turning a 15-second wall into a manageable plateau.</li>
<li><strong>Capture raw 1-second logs &amp; update the forecast model (After recovery):</strong> Archive the opening-hour access logs before rotation, compute the true 10-second Peak-of-Peak and Write PAR, and add an explicit “pre-registration headcount sync with Academic Affairs” item to the T-7 checklist (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">Lesson 3.6</a>).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] “Our app gets 864,000 requests per day, which averages 10 req/s. Can we just size our server for 15 req/s to be safe?”</strong>
  <ul>
  <li><em>Concise model answer:</em> No. A daily average spreads midnight silence and daytime peaks flat. Even on a normal day, the hourly peak can already be roughly double the daily average (Demo 2 measured <code>1.93×</code>, and <code>7.29×</code> on registration day), and during a scheduled rush like registration opening or a flash sale, the 10-second Peak-of-Peak can be hundreds of times higher — Demo 3 measured <code>~950×</code> (<code>946.7×</code>) compared to the daily average and <code>101.5×</code> compared to the hourly peak. Sizing for 15 req/s guarantees queues and timeouts.</li>
  <li><em>Follow-up “why?”:</em> “Why isn’t the hourly peak enough either?” (Answer: Because servers, worker pools, and DB connections saturate inside 1–10 second bursts; as Demo 3 showed, a 3.61 req/s peak hour can still hide a 366.50 req/s 10-second Peak-of-Peak when users click together at 08:00:00.)</li>
  <li><em>Common mistake:</em> Multiplying the daily average by a random rule of thumb like “×2 for safety” without checking actual access logs, window granularity, or Read/Write mix.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 years] “You are handed 30 days of raw nginx access logs to forecast next quarter’s traffic. What cleaning steps do you do before plotting your curve?”</strong>
  <ul>
  <li><em>Concise model answer:</em> First, normalize all timestamps to UTC. Second, separate internal health checks (<code>/health</code>, <code>/metrics</code>) and obvious vulnerability scanners/bots (<code>/wp-login.php</code>, <code>/.env</code>, 404 floods) so they do not fake a 03:00 AM peak or flatten PAR — keeping bot counts in a separate edge/security series. Third, split remaining organic traffic by route archetype (cacheable Read, transactional Write, Auth/CPU-heavy) because Write share often triples during peaks. Fourth, distinguish weekday, weekend, and event-day profiles.</li>
  <li><em>Follow-up “why?”:</em> “Why not just delete bot requests completely?” (Answer: You remove them from <em>organic user growth</em> models, but bots still consume CDN/nginx/WAF bandwidth and CPU, so your edge layer must still budget for and block them.)</li>
  <li><em>Common mistake:</em> Running <code>wc -l</code> or summing all HTTP status codes together without filtering health probes or separating <code>GET</code> reads from <code>POST</code> writes.</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 years] “Traffic jumped 80% last month. How do you tell whether that is sustainable growth or seasonal noise — and what about Vietnam’s Tet holiday?”</strong>
  <ul>
  <li><em>Concise model answer:</em> Never measure growth by comparing two consecutive months across seasonal boundaries. With 2+ years of history, compute Year-over-Year (YoY) ratios for matching calendar periods and take the median across months to isolate organic compounding growth, then detrend to extract seasonal indices and backtest on holdout months using MAPE and Bias. For moving lunar holidays like Tet, align windows on the <em>lunar calendar offset</em> (e.g., Tet Eve −7 days to +7 days) rather than Gregorian month numbers, and verify with Product/Marketing whether any one-off campaign ran.</li>
  <li><em>Follow-up “why?”:</em> “Why track Bias alongside MAPE in a backtest?” (Answer: MAPE only shows error magnitude; a -10% systematic negative bias means you repeatedly under-provision and crash at peak, whereas +10% positive bias only costs modest extra headroom.)</li>
  <li><em>Common mistake:</em> Fitting a simple linear trend across the last 3 months and forgetting both compounding <code>(1 + g)^t</code> and lunar calendar shifts.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ years] “Suppose a marketing campaign unexpectedly delivers 2× your Planning forecast during an 11/11 sale. Walk through why the cost of forecasting wrong is asymmetric, and what engineering guarantees keep the platform alive.”</strong>
  <ul>
  <li><em>Concise model answer:</em> Over-forecasting wastes money linearly and can be corrected by scaling down; under-forecasting causes a non-linear cliff collapse where unbounded queues drive p99 past client timeouts, triggering F5 retry storms that kill even the requests your hardware <em>could</em> have served (as Demo 4 proved: 29.6% SLI raw vs. 70.4% SLI with fast 503 shedding on the same server). So you forecast a three-scenario band (Base / Planning / Storm — or residual-backed P50/P90/P99), provision/pre-scale for the Planning band plus headroom, and engineer three runtime shock absorbers for Storm-level surprises: bounded queues with fast <code>503 + Retry-After</code> load shedding, feature kill switches to shed Tier 2 load, and product-level smoothing (staggered openings or virtual waiting rooms) to crush 10-second Peak-of-Peak writes.</li>
  <li><em>Follow-up “why?”:</em> “Why not just provision statically for the Storm ceiling all year?” (Answer: Because rare storm bursts occur for a tiny fraction of the year; static storm-level sizing drops average utilization sharply and ruins unit economics — you solve rare peaks with pre-scaling, queues, and shedding instead of permanent idle metal.)</li>
  <li><em>Common mistake:</em> Treating capacity planning as a pure data-science exercise (“just train a better ML model”) instead of combining sensible forecasting with operational safety nets when reality inevitably beats the model.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Test faster compounding growth + an unannounced campaign (Demo 1):</strong> Run <code>GROWTH_MOM=0.07 SURPRISE_MULT=1.8 node chay/vhl-2-1-du-bao/01-mua-vu-tang-truong-va-backtest.mjs</code>. Watch the estimated YoY multiplier jump from <code>1.586x</code> to <code>2.231x</code> and see <code>T09 (Dau ky Thu)</code> explode from <code>Ke hoach (1.25x) = 177.2</code> to <code>Ke hoach = 792.4</code> / <code>Bao (1.60x) = 1014.3 req/s</code> — demonstrating why compounding growth multiplied by a seasonal shock demands quarterly re-forecasting.</li>
<li><strong>See dirty logs poison your 24-hour curve (Demo 2):</strong> Run <code>INCLUDE_BOTS=1 node chay/vhl-2-1-du-bao/02-rut-duong-cong-tu-log.mjs</code>. Compare the summary against the clean default run: watch the normal weekday’s “peak hour” shift falsely from <code>14h (340 req)</code> to <code>03h (1019 req)</code>, while the registration-to-normal ratio is distorted downward from <code>13.61x</code> to <code>8.92x</code>.</li>
<li><strong>Crush a 10-second Peak-of-Peak by staggering registration cohorts (Demo 3):</strong> Run <code>STAGGER_SEC=300 node chay/vhl-2-1-du-bao/03-dinh-cua-dinh.mjs</code> (spreading the 4,500 opening clicks over 5 minutes instead of 15 seconds). Confirm that total events (<code>33450</code>) and hourly peak (<code>3.61 req/s</code>) stay identical, yet the 10-second peak drops from <code>366.50</code> to <code>44.90 req/s</code> (an 8.2× drop) and 10-second Write peak drops from <code>255.90</code> to <code>21.20 req/s</code> (a 12.1× drop).</li>
<li><strong>Push the live server even harder past its forecast (Demo 4):</strong> Run <code>ACTUAL_PEAK_RPS=260 SHED_QUEUE_LIMIT=2 node chay/vhl-2-1-du-bao/04-du-bao-sai-server-that.mjs</code>. Compare Scenario A and Scenario B directly from your run’s output: observe Scenario A’s SLI collapse with cooldown starving while Scenario B keeps zero/near-zero timeouts and fast peak/cooldown p99, and divide Scenario B’s <code>OK 200</code> count by Scenario A’s (on the default 200 RPS run, Scenario B rescued <code>259 / 109 ≈ 2.4×</code> as many requests).</li>
</ol>
<p><strong>Done when:</strong> You have run all four variations locally, verified <code>T09 Bao (1.60x) = 1014.3</code> in Exercise 1, observed the fake <code>03h</code> peak (<code>1019 req</code>) in Exercise 2, confirmed the 10-second peak drop from <code>366.50</code> to <code>44.90 req/s</code> in Exercise 3, and in Exercise 4 compared Scenario B’s vs. Scenario A’s <code>OK 200</code> ratio directly from your own run’s output (confirming Scenario B rescues more than double as many requests as Scenario A with near-zero timeouts — mirroring the default run’s <code>~2.4×</code> ratio of <code>259</code> vs. <code>109</code>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Baseline (Steady demand)</span><span class="v">Normal day-to-day traffic volume without special holidays, launches, or incidents; the anchor for growth and seasonal multipliers.</span></div>
<div class="kv"><span class="k">Organic Growth (MoM / YoY)</span><span class="v">Compounding long-term demand expansion measured month-over-month or year-over-year after removing seasonal swings.</span></div>
<div class="kv"><span class="k">Seasonality (Diurnal / Weekly / Annual)</span><span class="v">Predictable recurring traffic cycles driven by human schedules (day/night, workweek, semester start, exams, Tet, 11/11).</span></div>
<div class="kv"><span class="k">Peak-to-Average Ratio (PAR)</span><span class="v">Peak request rate divided by average request rate over a chosen window; rises dramatically as the measurement bucket shrinks.</span></div>
<div class="kv"><span class="k">Peak-of-Peak (10s / 1s Microburst)</span><span class="v">Short, intense traffic surge hidden inside a mild-looking hourly average — the true stress test for queues and database connection pools.</span></div>
<div class="kv"><span class="k">Backtest (MAPE &amp; Bias)</span><span class="v">Evaluating a forecast model on past holdout months by measuring average error size (MAPE) and systematic under/over-prediction (Bias).</span></div>
<div class="kv"><span class="k">Forecast Band (Base / Planning / Storm)</span><span class="v">Expressing future load as three scenarios (using explicit safety margins or true P50/P90/P99 quantiles from backtest residuals) instead of a fragile single number.</span></div>
<div class="kv"><span class="k">Open-Loop Load Model</span><span class="v">A load test where requests arrive on a fixed external schedule regardless of server slowness — accurately exposing queue collapse under overload.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Real load combines four forces — baseline, compounding organic growth, recurring seasonality, and one-off shocks — so separate growth via Year-over-Year (YoY) comparison and backtest with MAPE and Bias when you have ≥24 months of history (or combine headcount drivers, log-measured PAR curves, and wider storm margins for brand-new products).</li>
<li>Clean raw access logs before forecasting: normalize to UTC, isolate <code>/health</code> probes and scanner bots (keeping bots in a separate security series), and split Read, Write, and Auth curves because Write share spikes steeply during peak events (31.3× jump in Demo 2).</li>
<li>Hourly averages hide lethal short-window surges: in Demo 3, the exact same day showed <code>0.39 req/s</code> daily average, <code>3.61 req/s</code> peak hour, and <code>366.50 req/s</code> at the 10-second Peak-of-Peak (101.5× above the hourly peak).</li>
<li>Forecast errors are asymmetric: under-forecasting without a safety net causes cliff-edge queue collapse (<code>29.6%</code> SLI in Demo 4 Scenario A), whereas arming fast <code>503</code> load shedding rescues the server’s usable capacity (<code>70.4%</code> SLI, <code>0</code> timeouts in Scenario B).</li>
<li>Deliver a three-scenario forecast band (<code>Base / Planning / Storm</code> — distinguishing hand-picked safety margins from true residual-based P50/P90/P99) with explicit business assumptions, reconcile actuals after every event, and combine Planning-band sizing + event pre-scaling + product-level staggering (e.g., K20 at 08:15, K21 at 08:25) to flatten 10-second peaks instead of statically over-provisioning all year.</li>
<li>Next in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>, you will take these forecasted Peak-of-Peak RPS numbers and measure how many nodes (plus headroom and N+1 redundancy) your backend actually needs before p99 breaks.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Table of Contents (Load &amp; Capacity chapters)</span><span class="lc-sub">Read the chapters on Handling Overload, Load Balancing, and Demand Forecasting for Google’s production capacity practices.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Implementing SLOs</span><span class="lc-sub">Connects user-journey SLIs and traffic profiles directly to capacity targets and error-budget protection.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Official guidance on planning for demand changes, scaling ahead of events, and mitigating overload gracefully.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Production engineering essays on handling extreme traffic spikes, load shedding, and keeping queues bounded under overload.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation</span><span class="lc-sub">Reference for time bucketing (<code>date_trunc</code>, <code>extract(epoch)</code>), ordered-set aggregates (<code>percentile_cont</code>), and <code>FILTER</code> clauses.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:http</code>, <code>node:sqlite</code>, <code>node:readline</code>, and <code>AbortSignal.timeout</code> used in this lesson’s live demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Lập kế hoạch năng lực &amp; Dự báo tải</span>
<h2>Dự báo tải từ dữ liệu thật: mùa vụ, tăng trưởng, tỉ lệ đỉnh/trung bình và chuyện gì xảy ra khi dự báo sai</h2>
<p class="lead">Ở Chương 1 bạn đã cam kết một mục tiêu độ tin cậy (SLO) cụ thể và tính từng phút ngân sách lỗi. Chương 2 trả lời câu hỏi vận hành tiếp theo: <strong>tháng sau, học kỳ sau và trong mười giây đầu tiên của ngày mở đăng ký sẽ có bao nhiêu lưu lượng đổ vào hệ thống?</strong> Đoán mò theo cảm giác hay thuê máy chủ theo mức trung bình cả ngày chỉ dẫn tới hai kết cục: sập cơ sở dữ liệu ngay giờ cao điểm hoặc đốt tiền hạ tầng cả năm. Trong bài này, bạn sẽ tách tải thật thành bốn thành phần (đường cơ sở, tăng trưởng hữu cơ, mùa vụ và sự kiện đột xuất qua các mốc đầu kỳ, mùa thi, Tết, ngày 11/11), tự rút đường cong 24 giờ sạch cùng tỉ lệ Đọc/Ghi từ log truy cập JSONL, phóng to tỉ lệ đỉnh/trung bình từ cấp ngày xuống tới đỉnh 10 giây và 1 giây bằng SQL, rồi chạy thí nghiệm tải mở trên server <code>node:http</code> thật để tận mắt thấy hậu quả — và lưới phòng thủ — khi dự báo sai.</p>

<p>Qua <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">Lab 1</a>, bạn đã kiểm toán SLO và bảng phụ thuộc của LabFlow. Trước khi đo điểm gãy của một máy chủ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>, thiết kế tự co giãn ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a> hay tính chi phí trên mỗi người dùng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>, bạn cần đúng đầu vào quyết định cả ba bài đó: một bản <strong>dự báo tải (load forecast) đứng vững trên dữ liệu thật</strong>.</p>

<h3>1. Đọc nhịp sống của hệ thống: đầu kỳ, mùa thi, Tết, ngày 11/11 — và tách Tăng trưởng khỏi Mùa vụ</h3>

<p>Hãy tưởng tượng bạn quản lý một quán phở ngay cổng trường đại học. Lúc 14:30 chiều thứ Ba vắng khách, bếp chỉ ra khoảng ba tô mỗi giờ. Tới 11:55 trưa vừa hết tiết, bốn mươi sinh viên ùa vào cùng lúc. Tuần nghỉ Tết Âm lịch cả con đường vắng tanh; còn tuần đầu học kỳ mới thì vỉa hè không còn chỗ đứng. Song song đó, năm nào trường cũng tuyển thêm sinh viên mới nên ngay cả một “chiều thứ Ba bình thường” năm nay vẫn đông hơn năm ngoái. Nếu bạn nấu nước dùng theo <em>trung bình cả ngày</em>, 12:10 trưa nào quán cũng hết phở. Ngược lại, nếu tưởng đợt đông tuần đầu học kỳ là tăng trưởng mãi mãi rồi vội thuê thêm ba mặt bằng, tới tháng Hai bạn phá sản. <strong>Vận hành một hệ thống web production tuân đúng quy luật vật lý y hệt vậy.</strong></p>

<p>Lưu lượng thật không bao giờ là một đường thẳng, và cũng không bao giờ gói gọn trong một con số. Mọi đường cong lưu lượng bạn sẽ thấy khi đi làm đều là tích của bốn lực chồng lên nhau:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Đường cơ sở (Baseline)</span><span class="lz-v">Mức lưu lượng của một “ngày thứ Tư bình thường” không lễ, không chiến dịch, không sự cố. Đây là cái neo để mọi hệ số phía trên nhân vào.</span></div>
<div class="lz-layer"><span class="lz-k">2. Tăng trưởng hữu cơ (Organic growth)</span><span class="lz-v">Đà mở rộng chậm nhưng cộng dồn theo tháng (<strong>MoM</strong> — month-over-month, so với tháng trước) hoặc theo năm (<strong>YoY</strong> — year-over-year, so với cùng kỳ năm trước) khi có thêm người dùng mới hoặc tính năng mới. Phép tăng kép <code>(1 + g)^t</code> trông rất hiền trong ba tháng đầu nhưng nhân lên bất ngờ ở tháng thứ mười hai.</span></div>
<div class="lz-layer"><span class="lz-k">3. Mùa vụ (Seasonality)</span><span class="lz-v">Các chu kỳ lên xuống lặp lại theo đồng hồ và lịch: <strong>nhịp ngày–đêm (diurnal)</strong>, <strong>nhịp tuần</strong> (ngày làm việc so với cuối tuần), và <strong>nhịp năm</strong> (đầu kỳ, mùa thi, Tết, ngày nhận lương, ngày đôi 11/11). Mùa vụ luôn lặp lại — nó <em>không phải</em> tăng trưởng vĩnh viễn.</span></div>
<div class="lz-layer"><span class="lz-k">4. Biến cố đột xuất &amp; Nhiễu (Step events &amp; Noise)</span><span class="lz-v">Những cú sốc đơn lẻ mà dữ liệu quá khứ không tự đoán ra: bài đăng bỗng lên xu hướng, đội marketing tung mã giảm giá không báo trước cho đội vận hành, nhà trường mở đột xuất thêm đợt lớp trên LabFlow, hoặc đối thủ sập khiến khách tràn sang bạn.</span></div>
</div>

<pre><code class="language-text">Load(t) = Baseline × (1 + g)^t × Season_calendar(t) × Shape_hour_of_day(t) × Event_shock(t)</code></pre>

<p>Chú ý cách cùng một sự kiện trên lịch Việt Nam tác động <em>ngược chiều hoàn toàn</em> lên từng loại sản phẩm. Tuyệt đối không bao giờ chép bảng mùa vụ của ngành khác về áp cho hệ thống mình:</p>

<table>
<thead>
<tr><th>Sự kiện trên lịch</th><th>LabFlow (Cổng trường đại học)</th><th>Thương mại điện tử / Giao đồ / Bán vé</th><th>Sai lầm người vận hành hay mắc</th></tr>
</thead>
<tbody>
<tr><td><strong>Đầu học kỳ</strong> (Tháng 1, 5, 9)</td><td><strong>Đỉnh nhọn cực đoan</strong> dồn đúng phút mở cổng đăng ký (08:00), nặng lệnh ghi <code>POST /api/bookings</code> và đăng nhập.</td><td>Tăng vừa phải theo mùa tựu trường, rải đều nhiều ngày.</td><td>Chỉ tính tổng số sinh viên trong ngày mà quên 10–30 giây đầu tiên khi cả trường bấm cùng lúc.</td></tr>
<tr><td><strong>Mùa thi &amp; nộp đồ án</strong> (Tháng 4, 12)</td><td><strong>Cao nguyên kéo dài</strong> nhiều ngày, cộng thêm sóng đêm khuya (21:00–02:00) sát giờ đóng hạn nộp.</td><td>Đi ngang hoặc giảm nhẹ ở nhóm khách sinh viên.</td><td>Đặt lịch bảo trì CSDL hay chạy sao lưu nặng lúc 23:00 vì tưởng “ban đêm vắng” đúng lúc sinh viên nộp đồ án.</td></tr>
<tr><td><strong>Tết Âm lịch</strong> (Tháng 1–2, lịch âm dịch chuyển!)</td><td><strong>Đáy sâu</strong> (trường nghỉ, lưu lượng có thể tụt xuống chỉ còn một phần nhỏ ngày thường).</td><td><strong>Bùng nổ dữ dội</strong> ở bán vé tàu xe, chuyển tiền lì xì giao thừa, giao đồ ăn và nhắn tin lúc 00:00 đêm 30.</td><td>So sánh tháng 2 dương lịch năm nay với tháng 2 năm ngoái mà quên năm ngoái Tết rơi vào tháng 1!</td></tr>
<tr><td><strong>Ngày sale đôi (11/11, 12/12)</strong></td><td>Ngày thường bình thường (trừ khi trường có sự kiện riêng).</td><td><strong>Bức tường flash sale</strong> đúng 00:00:00, 12:00:00, 20:00:00 — nặng lệnh ghi thanh toán, săn voucher và lưu lượng bot.</td><td>Tin rằng tự co giãn (autoscaling) sẽ kịp bật máy ở giây 00:00:01 (bạn sẽ chứng minh vì sao nó không kịp ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>).</td></tr>
</tbody>
</table>

<h4>Cách tách tăng trưởng hữu cơ khỏi mùa vụ mà không tự lừa mình</h4>
<p>Giả sử lưu lượng LabFlow nhảy vọt +120% từ tháng 8 sang tháng 9. Có phải số người dùng vừa tăng hơn gấp đôi trong một tháng không? Không — tháng 9 đơn giản là tháng mở học kỳ Thu! Nếu bạn so tháng 9 với tháng 8, mùa vụ sẽ làm mờ mắt bạn. Quy tắc sạch khi có ít nhất hai năm dữ liệu lịch sử là <strong>so sánh cùng kỳ năm trước (YoY)</strong>: lấy tháng 9 năm nay chia tháng 9 năm ngoái, tháng 3 năm nay chia tháng 3 năm ngoái, rồi lấy <strong>trung vị (median)</strong> của cả 12 tháng để một tháng bất thường trong quá khứ không làm lệch cả xu hướng. Từ trung vị YoY, bạn rút ra tốc độ tăng trưởng hữu cơ hằng tháng <code>g = YoY^(1/12) − 1</code>, chia khử đà tăng trưởng (<em>detrending</em>) để lộ rõ hệ số mùa vụ thật của từng tháng, rồi chạy <strong>kiểm định ngược (backtest)</strong> — dùng dữ liệu cũ dự báo 6 tháng đã qua để đo xem mô hình của mình lệch bao nhiêu.</p>

<p>Mọi báo cáo dự báo năng lực chuyên nghiệp đều ghi kèm hai chỉ số sai số:</p>
<ul>
<li><strong>MAPE (Mean Absolute Percentage Error — Sai số phần trăm tuyệt đối trung bình):</strong> trung bình độ lệch tuyệt đối <code>avg(|Dự_báo − Thực_tế| / Thực_tế)</code>. Cho biết mô hình thường trượt xa mức nào.</li>
<li><strong>Bias (Độ lệch có dấu):</strong> trung bình sai số giữ nguyên dấu <code>avg((Dự_báo − Thực_tế) / Thực_tế)</code>. Độ lệch <em>âm</em> liên tục nghĩa là mô hình hay dự báo thấp hơn thực tế — trong vận hành nó nguy hiểm hơn sai số ngẫu nhiên nhiều lần vì bảo đảm bạn sẽ sập lặp đi lặp lại mỗi mùa cao điểm.</li>
</ul>

<h4>Demo 1 — Tách tăng trưởng YoY &amp; mùa vụ, chạy backtest và lập dải 3 kịch bản (Cơ sở / Kế hoạch / Bão)</h4>
<p>Chạy <code>chay/vhl-2-1-du-bao/01-mua-vu-tang-truong-va-backtest.mjs</code> trên Node 22+ (không cần cài gói ngoài). Từ chuỗi 30 tháng dữ liệu mẫu mô phỏng lưu lượng giờ cao điểm (RPS — requests per second, số yêu cầu mỗi giây) của LabFlow (24 tháng huấn luyện + 6 tháng kiểm định ngược, trong đó Tết Âm lịch được đặt cố định ở T02 để tối giản và Tháng 5 Năm 3 cố tình có cú sốc thực tế +42% vì khoa mở thêm lớp đột xuất không báo trước), script tự ước lượng tăng trưởng hoàn toàn từ tỉ lệ YoY quá khứ — tuyệt đối không nhìn trộm tham số gốc — đo MAPE/Bias và xuất bảng dự báo 3 kịch bản (<code>Cơ sở 1,00×</code> kỳ vọng, <code>Kế hoạch 1,25×</code>, <code>Bão 1,60×</code>) cho 6 tháng tới. Lưu ý quan trọng: <code>1,25×</code> và <code>1,60×</code> trong mã là <strong>hệ số biên an toàn chọn tay</strong>, <em>không phải</em> phân vị thống kê <code>P90 / P99</code> thật — muốn gọi là P90/P99 thật thì phải tính phân vị từ phân phối phần dư (residual) của backtest lịch sử:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-1-du-bao/01-mua-vu-tang-truong-va-backtest.mjs</span>
<span class="tok-comment">// Uoc luong tang truong huu co thuan tu ti le cung ky (YoY) cua 24 thang dau,</span>
<span class="tok-comment">// khu tang truong de rut he so mua vu, backtest 6 thang va lap 3 kich ban</span>
<span class="tok-comment">// Co so / Ke hoach (1.25x) / Bao (1.60x) bang he so bien an toan chon tay.</span>

const GROWTH_MOM = Number(process.env.GROWTH_MOM ?? 0.04);      <span class="tok-comment">// +4%/thang (gia dinh mau)</span>
const SURPRISE_MULT = Number(process.env.SURPRISE_MULT ?? 1.0); <span class="tok-comment">// 1.0 = dung lich; 1.8 = chien dich dot xuat</span>

<span class="tok-comment">// Buoc 1: Ti le YoY theo tung thang (Nam 2 / Nam 1) triet tieu sach mua vu</span>
const yoyRatios = [];
for (let m = 0; m &lt; 12; m++) {
  yoyRatios.push(history[m + 12].actualPeakRps / history[m].actualPeakRps);
}
const sortedYoy = [...yoyRatios].sort((a, b) =&gt; a - b);
const medianYoy = (sortedYoy[5] + sortedYoy[6]) / 2;
const estGrowthMom = Math.pow(medianYoy, 1 / 12) - 1;

<span class="tok-comment">// Buoc 2: Khu tang truong khoi 24 thang lich su de lay he so mua vu thuc nghiem</span>
const detrended = history.slice(0, 24).map((r) =&gt; r.actualPeakRps / Math.pow(1 + estGrowthMom, r.idx));
const rawMonthAvg = Array.from({ length: 12 }, (_, m) =&gt; (detrended[m] + detrended[m + 12]) / 2);
const estBaseM0 = rawMonthAvg.reduce((a, b) =&gt; a + b, 0) / 12;
const estSeason = rawMonthAvg.map((v) =&gt; v / estBaseM0);

<span class="tok-comment">// Buoc 3: Du bao thang 30..35 bang he so bien an toan chon tay (KHONG phai phan vi P90/P99 thong ke)</span>
const PLAN_MARGIN = 1.25;  <span class="tok-comment">// he so bien an toan chon tay cho kich ban ke hoach</span>
const STORM_MARGIN = 1.60; <span class="tok-comment">// he so bien an toan chon tay cho kich ban ngay bao</span>
const base = estBaseM0 * Math.pow(1 + estGrowthMom, i) * estSeason[i % 12] * surprise;
const plan = base * PLAN_MARGIN;
const storm = base * STORM_MARGIN;</code></pre>

<pre><code class="language-bash">node chay/vhl-2-1-du-bao/01-mua-vu-tang-truong-va-backtest.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1 — phép tính tất định trên tập dữ liệu mẫu mô phỏng; máy bạn sẽ ra đúng y hệt các con số này):</p>

<div class="out">=== PHAN A: BACKTEST MO HINH TANG TRUONG YoY + MUA VU (6 THANG DAU NAM 3) ===
Tham so goc gia dinh: GROWTH_MOM=4.0%/thang | Uoc luong tu 24 thang lich su: 3.92%/thang (YoY=1.586x)

Thang               | Thuc te (RPS) | Du bao co so | Sai so (%) | Ghi chu
-------------------------------------------------------------------------------------------
T01 (Dau ky Xuan)   |          97.0 |         92.0 |     -5.2% | Binh thuong
T02 (Nghi Tet AL)   |          12.1 |         12.7 |     +4.9% | Binh thuong
T03 (Giua ky)       |          39.6 |         38.3 |     -3.4% | Binh thuong
T04 (Mua thi Xuan)  |          78.4 |         75.8 |     -3.3% | Binh thuong
T05 (Dau ky He)     |         125.2 |         86.5 |    -30.9% | LECH LON (bien co mo lop dot xuat!)
T06 (Giua ky He)    |          41.9 |         40.9 |     -2.4% | Binh thuong

Ket qua backtest: MAPE = 8.37% | Bias (do lech) = -6.73% (am = du bao thien thap)

=== PHAN B: DU BAO 3 KICH BAN (CO SO / KE HOACH 1.25x / BAO 1.60x) CHO 6 THANG CUOI NAM 3 ===
He so su kien dot xuat (SURPRISE_MULT): 1.00x (ap cho T09 Dau ky Thu)
Ghi chu: 1.25x va 1.60x la he so bien an toan chon tay (khong phai phan vi P90/P99 thong ke).

Thang               | Co so (1.00x) | Ke hoach (1.25x) | Bao (1.60x) | Goi y hanh dong
----------------------------------------------------------------------------------------------------------
T07 (Nghi he)       |          24.5 |             30.6 |        39.2 | Giu muc nen + theo doi
T08 (Chuan bi Thu)  |          53.5 |             66.9 |        85.6 | Giu muc nen + theo doi
T09 (Dau ky Thu)    |         141.8 |            177.2 |       226.8 | Chuan bi truoc T-7 + pre-scale + load test
T10 (Giua ky Thu)   |          53.1 |             66.4 |        85.0 | Giu muc nen + theo doi
T11 (Do an nhom)    |          71.0 |             88.8 |       113.6 | Ra soat headroom + kiem tra pool DB
T12 (Mua thi Thu)   |         106.2 |            132.7 |       169.9 | Ra soat headroom + kiem tra pool DB</div>

<p>Đọc thẳng hai bài học từ bảng số liệu đó:</p>
<ul>
<li>Ở năm tháng bình thường, mô hình YoY + mùa vụ đoán trúng trong biên độ <strong>±2,4% tới ±5,2%</strong> — đủ chuẩn để đặt máy chủ bình tĩnh. Nhưng sang Tháng 5 (<code>T05 Dau ky He</code>), đợt mở lớp đột xuất không báo trước đẩy thực tế lên <code>125,2 req/s</code> trong khi dự báo cơ sở chỉ báo <code>86,5 req/s</code> (<strong>lệch -30,9%</strong>). Cần hiểu đúng rằng <code>1,25×</code> và <code>1,60×</code> ở Phần B chỉ là <strong>hệ số biên an toàn chọn tay</strong> chứ không phải phân vị thống kê thật: ở đây mức <code>86,5 × 1,60 = 138,4 req/s</code> chỉ tình cờ cao hơn <code>125,2 req/s</code> (nếu cú sốc là +70% thì mức 1,60× vẫn thủng). Khi có chuỗi sai số backtest đủ dài, bạn thay hệ số chọn tay bằng phân vị thực nghiệm của phần dư backtest để thu được dải <code>P90 / P99</code> thật sự.</li>
<li>Nhìn sang <strong>Phần B</strong>: Đầu kỳ Thu (<code>T09</code>) đạt <code>141,8 req/s</code> ở kịch bản Cơ sở, <code>177,2 req/s</code> ở kịch bản Kế hoạch (<code>1,25×</code>) và <code>226,8 req/s</code> ở kịch bản Bão (<code>1,60×</code>) — cao gần <strong>6×</strong> so với tháng Nghỉ hè (<code>T07</code>) chỉ cách đó hai tháng! Vì thế lập kế hoạch năng lực luôn phải nhìn trước ít nhất hai quý, chứ không thể chỉ mở biểu đồ tuần trước ra đoán.</li>
</ul>

<h4>Còn nếu sản phẩm mới chạy, chưa có đủ 2 năm lịch sử thì dự báo thế nào?</h4>
<p>Phương pháp so sánh cùng kỳ YoY phía trên đòi hỏi tối thiểu <strong>24 tháng dữ liệu lịch sử</strong> — điều mà một sản phẩm mới ra mắt, đồ án sinh viên hay LabFlow năm đầu tiên chưa thể có. Thay vì đoán mò, bạn kết hợp <strong>số liệu nghiệp vụ từ dưới lên</strong> với <strong>đường cong ngắn hạn đo trực tiếp từ log</strong>: bắt đầu từ số sinh viên đã đăng ký hoặc danh sách lớp sắp mở xin từ Phòng Đào tạo, rồi nhân với đường cong 24 giờ và tỉ lệ đỉnh/trung bình (PAR) đo được từ vài tuần access log gần nhất (hoặc từ buổi chạy thử trên staging ở Mục 2 và Mục 3), nhớ tách riêng Đọc và Ghi. Vì chưa có chuỗi phần dư nhiều năm để thu hẹp sai số, hãy chủ động <strong>nới rộng kịch bản Bão</strong> (dùng biên an toàn rộng hơn mức <code>1,25×</code> / <code>1,60×</code> của hệ thống lâu năm, tương đương dải dự phòng cao hơn), bật sẵn lưới bỏ tải sớm cùng mở cổng chia đợt (Mục 3 và Mục 4), rồi hiệu chỉnh lại ngay từ log thật ngay sau ngày cao điểm đầu tiên.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — vẽ đường thẳng nội suy hoặc nhầm đỉnh mùa vụ thành tăng trưởng vĩnh viễn.</strong> Người mới rất hay lấy hai tháng liền kề (tháng 8 → tháng 9) rồi kẻ một đường thẳng đi lên, hoặc cộng đều +10 req/s mỗi quý. Tăng trưởng hữu cơ là phép nhân cộng dồn (<code>(1 + g)^t</code>), còn đỉnh mùa vụ sẽ rơi xuống ngay khi sự kiện kết thúc. Riêng ở Việt Nam còn một cái bẫy cực gắt: Tết Âm lịch dịch chuyển 2–4 tuần theo lịch dương mỗi năm (lưu ý dữ liệu mẫu tối giản ở Demo 1 đặt cố định Tết ở T02 hằng năm nên không mô phỏng việc Tết dịch chuyển). So máy móc “tháng 2 năm nay với tháng 2 năm ngoái” sẽ khiến mô hình tưởng lầm ra cú biến động giả — ví dụ minh hoạ như sụt -60% hoặc vọt +200%. Cách xử lý đúng là căn cửa sổ so sánh theo mốc mùng 1 Tết (chẳng hạn từ <em>mùng 1 − 7 ngày</em> tới <em>mùng 1 + 7 ngày</em>) thay vì so theo số tháng dương lịch.</p></div>

<h3>2. Rút đường cong theo giờ từ log truy cập thật (lọc nhiễu, tách Đọc/Ghi)</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-3-awk-sort-uniq">Log từ A đến Z — 2.3 awk, cut, sort, uniq -c</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-4-jq">2.4 jq cho log JSON</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">10.2 Đọc access log của nginx</a>: bạn đã biết cách đọc từng dòng log nginx dạng combined/JSON và đếm request mỗi phút. Ở mục này ta đi sâu vào <strong>đường ống rút đường cong phục vụ dự báo năng lực</strong>: làm sạch log trước khi nhiễu đầu độc mô hình, so sánh đường cong 24 giờ ngày thường với ngày cao điểm, và tách riêng tải <strong>Đọc (Read) với Ghi (Write)</strong> vì một lệnh ghi tốn tài nguyên CSDL gấp nhiều lần lệnh đọc qua cache.</p></div>

<p>Hãy liên tưởng tới việc đếm khách vào siêu thị bằng mắt thần gắn ở cửa ra vào. Nếu anh bảo vệ cứ mỗi phút lại đi ra đi vào một lần kiểm tra khoá (<code>/health</code>) và lúc 03:00 sáng có một nhóm người nghịch quơ tay trước mắt thần 950 lần (bot quét lỗ hổng gõ <code>/wp-login.php</code> và <code>/.env</code>), bảng đếm thô sẽ thuyết phục bạn rằng 03:00 sáng là giờ đông khách nhất và khiến bạn xếp mười thu ngân đi làm ca đêm. <strong>Log truy cập thô nói dối y hệt vậy nếu bạn không phân loại và lọc nhiễu trước khi vẽ đường cong.</strong></p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thu ở lớp biên / Load Balancer</span><span class="lz-d">Lấy access log có cấu trúc dạng JSONL từ nginx hoặc bộ cân bằng tải theo giờ chuẩn UTC (không dùng giờ địa phương thiếu múi giờ) để bắt đủ cả request trúng cache lẫn lỗi 5xx.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tách kiểm sức khoẻ &amp; bot</span><span class="lz-d">Loại <code>/health</code>, <code>/metrics</code> và bot quét lỗ hổng (<code>/wp-login.php</code>, <code>/.env</code>) khỏi đường cong tăng trưởng hữu cơ — nhưng <em>tách sang chuỗi bảo mật/WAF riêng</em> chứ không xoá mù quáng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chia nhóm hành trình &amp; tải</span><span class="lz-d">Không gộp tất cả HTTP vào một rổ. Tối thiểu tách thành <strong>Đọc (Read)</strong> dễ cache (<code>GET</code>), <strong>Ghi (Write)</strong> giao dịch CSDL (<code>POST/PUT</code>), và <strong>Đăng nhập / Nặng CPU</strong> (<code>scrypt</code>/<code>bcrypt</code>, xuất file, AI).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lập bộ đường cong mẫu 24 giờ</span><span class="lz-d">Vẽ riêng ba hồ sơ 24 giờ: <em>ngày thường</em>, <em>cuối tuần</em> và <em>ngày sự kiện cao điểm</em> (mở đăng ký / flash sale) — đồng thời đo xem tỉ lệ Đọc:Ghi đảo chiều mạnh cỡ nào vào giờ G.</span></div>
</div>

<table>
<thead>
<tr><th>Nhóm lưu lượng trong access log</th><th>Ví dụ trên LabFlow</th><th>Có đưa vào dự báo hữu cơ?</th><th>Vì sao quan trọng khi tính năng lực</th></tr>
</thead>
<tbody>
<tr><td><strong>Đọc (Read dễ cache)</strong></td><td><code>GET /api/rooms</code>, tệp tĩnh</td><td>Có (đường cong Read)</td><td>Phần lớn được CDN / Redis gánh; rất rẻ trên mỗi request miễn không bị trượt cache đồng loạt.</td></tr>
<tr><td><strong>Ghi (Write giao dịch)</strong></td><td><code>POST /api/bookings</code>, <code>POST /api/loans</code></td><td>Có (<strong>đường cong Write riêng</strong>)</td><td>Lệnh ghi tốn nhiều tài nguyên hơn hẳn lệnh đọc trúng cache (khoá dòng, ghi WAL, cập nhật chỉ mục trên PostgreSQL chính); hệ số cụ thể sẽ đo trực tiếp ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>.</td></tr>
<tr><td><strong>Xác thực / Nặng CPU (Auth/Heavy)</strong></td><td><code>POST /api/auth/login</code>, PDF/AI</td><td>Có (đường cong Auth/Heavy riêng)</td><td>Băm mật khẩu (<code>scrypt</code>/<code>bcrypt</code>) đốt CPU mạnh ngay <em>trước</em> giờ mở cổng (07:30–07:59) khi sinh viên đăng nhập chờ sẵn.</td></tr>
<tr><td><strong>Kiểm sức khoẻ (Health &amp; Probes)</strong></td><td><code>GET /health</code>, <code>/ready</code>, uptime ping</td><td><strong>Loại bỏ</strong> khỏi nhu cầu người dùng</td><td>Tạo một nền phẳng cố định (60–3.600 req/giờ) làm giảm giả tỉ lệ đỉnh/trung bình ở những hệ thống nhỏ.</td></tr>
<tr><td><strong>Bot quét / Kẻ xấu (Scanners)</strong></td><td><code>/wp-login.php</code>, <code>/.env</code>, dò mật khẩu</td><td><strong>Tách riêng</strong> sang chuỗi Bảo mật/Biên</td><td>Trộn chung sẽ tạo “đỉnh ảo” lúc 03:00 sáng, nhưng vẫn phải tách theo dõi để chuẩn bị sức chặn ở lớp CDN/WAF.</td></tr>
</tbody>
</table>

<h4>Demo 2 — Đọc stream tệp access log JSONL 2 ngày, lọc bot và lật tẩy cú đảo chiều Đọc→Ghi</h4>
<p>Chạy <code>chay/vhl-2-1-du-bao/02-rut-duong-cong-tu-log.mjs</code> trên Node 22+. Script tự sinh tệp mẫu 16.909 dòng <code>labflow-access-sample.jsonl</code> gồm một ngày thường và một ngày mở đăng ký đầu kỳ (thu nhỏ quy mô 1:100 để chạy dưới 1 giây mà giữ nguyên tỉ lệ từng giờ), cài thêm 60 lượt <code>/health</code> mỗi giờ cùng một đợt 950 request bot quét lỗ hổng lúc 03:00 sáng, rồi đọc lại bằng stream <code>node:readline</code> để dựng đường cong 24 giờ và tỉ lệ Ghi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-1-du-bao/02-rut-duong-cong-tu-log.mjs (phan doc stream va tong hop theo gio)</span>
const isBotOrProbe = (rec) =&gt;
  rec.route === '/health' ||
  rec.route === '/wp-login.php' ||
  rec.route === '/.env' ||
  /masscan|HealthCheck/i.test(rec.ua);

const rl = readline.createInterface({
  input: fs.createReadStream(LOG_PATH, 'utf8'),
  crlfDelay: Infinity,
});

for await (const line of rl) {
  if (!line) continue;
  const rec = JSON.parse(line);
  if (!INCLUDE_BOTS &amp;&amp; isBotOrProbe(rec)) {
    if (rec.route === '/health') filteredHealth++;
    else filteredBot++;
    continue;
  }
  const hour = Number(rec.ts.slice(11, 13));
  const bucket = stats[rec.day][hour];
  bucket.total++;
  if (rec.route === '/api/bookings') bucket.write++;
  else if (rec.route === '/api/auth/login') bucket.auth++;
  else bucket.read++;
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-1-du-bao/02-rut-duong-cong-tu-log.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1 — dữ liệu mẫu sinh bằng hạt giống cố định nên tất định):</p>

<div class="out">Da doc 16909 dong tu labflow-access-sample.jsonl (INCLUDE_BOTS=0)
Da tach rieng: 2880 healthcheck (/health) + 1900 request bot quet (/wp-login.php, /.env)

Gio  | Thuong (req) | %Write | Mo dang ky (req) | %Write | Bieu do ngay mo dang ky (moi # = 120 req)
--------------------------------------------------------------------------------------------------------
00h  |           18 |  11.1% |               25 |   4.0% | #
01h  |           12 |  16.7% |               16 |  12.5% | #
02h  |           10 |  20.0% |               14 |   7.1% | #
03h  |            9 |  11.1% |               12 |  16.7% | #
04h  |           11 |  27.3% |               15 |  20.0% | #
05h  |           22 |  18.2% |               35 |  17.1% | #
06h  |           65 |  12.3% |              120 |   9.2% | #
07h  |          190 |  13.2% |              580 |  12.8% | #####
08h  |          290 |   9.3% |             2400 |  48.3% | ####################
09h  |          320 |  12.5% |              920 |  29.7% | ########
10h  |          310 |  12.3% |              480 |  12.7% | ####
11h  |          240 |  14.6% |              310 |  13.2% | ###
12h  |          210 |   9.0% |              250 |   8.8% | ##
13h  |          280 |   9.3% |              330 |   7.6% | ###
14h  |          340 |  10.9% |              380 |  14.5% | ###
15h  |          330 |  13.6% |              350 |  11.1% | ###
16h  |          295 |  12.5% |              310 |  12.9% | ###
17h  |          220 |  11.8% |              240 |  14.6% | ##
18h  |          175 |   8.6% |              190 |  13.2% | ##
19h  |          230 |  12.6% |              240 |  11.7% | ##
20h  |          260 |  10.4% |              270 |  17.4% | ##
21h  |          210 |  17.1% |              215 |  10.2% | ##
22h  |          130 |  13.8% |              135 |  13.3% | #
23h  |           55 |  12.7% |               60 |  15.0% | #

=== TONG HOP DUONG CONG THEO GIO ===
Ngay thuong   : TB=176.3 req/gio | Dinh=340 req/gio luc 14h | PAR (gio/ngay) = 1.93x
Ngay dang ky  : TB=329.0 req/gio | Dinh=2400 req/gio luc 08h | PAR (gio/ngay) = 7.29x
Dinh gio dang ky (08h) gap 13.61x trung binh gio ngay thuong!
Ty le Write   : Gio 14h ngay thuong = 10.9% (37 POST) -&gt; Gio 08h ngay dang ky = 48.3% (1158 POST, tang 31.3x!)</div>

<p>Dừng lại và nhìn thật kỹ dòng cuối cùng — đây là cú bẻ lái đánh gục gần như mọi kỹ sư mới ở lần trực cao điểm đầu tiên:</p>
<ul>
<li>Tổng lưu lượng khung <code>08h</code> ngày mở đăng ký nhảy gấp <strong>13,61×</strong> trung bình giờ ngày thường (<code>2400</code> so với <code>176,3</code>), hay gấp <strong>7,06×</strong> giờ đông nhất ngày thường (<code>340</code> lúc 14h).</li>
<li>Thế nhưng <strong>lưu lượng Ghi (<code>POST /api/bookings</code>)</strong> không chỉ tăng 7× — tỉ trọng của nó lật từ <code>10,9%</code> (<code>37 POST</code>) vọt lên <code>48,3%</code> (<code>1158 POST</code>), tức <strong>lệnh ghi vào CSDL tăng vọt 31,3×!</strong> Nếu bạn chỉ dự báo tổng RPS và ngây thơ giả sử “ghi vẫn chiếm khoảng 10%”, PostgreSQL chính sẽ chết đứng trong khi CPU của app Express mới dùng một nửa.</li>
</ul>

<p>Trên một VPS Linux thật (như <code>cuongthai.com</code>), bạn rút đúng đường cong theo giờ đó từ log JSON của nginx chỉ bằng một đường ống terminal <code>jq</code> + <code>sort</code> + <code>uniq -c</code> (đoạn tham khảo — không chạy trong bài vì máy soạn không cài nginx; logic gom tương đương đã chạy thật ở Demo 2 phía trên):</p>

<pre><code class="language-bash"><span class="tok-comment"># Duong ong tham khao tren VPS co nginx log JSON (khong chay trong bai)</span>
zcat -f /var/log/nginx/access.jsonl* &#92;
  | jq -r 'select(.route != "/health" and (.route | startswith("/api/"))) | [.ts[0:13], .method, .route] | @tsv' &#92;
  | sort | uniq -c | sort -k2,2</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên lọc bot quét và healthcheck trước khi tính đường cơ sở và tỉ lệ đỉnh/trung bình.</strong> Hãy thử chạy lại Demo 2 với <code>INCLUDE_BOTS=1</code> ở mục Thực hành bên dưới để tận mắt chứng kiến: 950 lượt bot lúc 03:00 sáng lập tức biến khung <code>03h</code> thành “giờ đông nhất ngày thường” (<code>1019 req/giờ</code> thay vì <code>340</code> lúc <code>14h</code>), đồng thời 60 lượt <code>/health</code> mỗi giờ đội trung bình ngày từ <code>176,3</code> lên <code>275,9</code> và bóp méo tỉ lệ đỉnh ngày đăng ký/ngày thường tụt giả từ <code>13,61×</code> xuống chỉ còn <code>8,92×</code>! Dữ liệu bẩn luôn cho ra một con số trông yên bình một cách chết người.</p></div>

<h3>3. Tỉ lệ đỉnh/trung bình (PAR) và Đỉnh của đỉnh (Peak-of-Peak): khi trung bình theo giờ vẫn nói dối bạn</h3>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design — 1.1 Ước lượng nhanh bằng số đo thật</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability — 4.2 Trung bình là một lời nói dối</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-9-2-trung-binh">Deploy lên VPS — 9.2 Trung bình cũng NÓI DỐI</a>: bạn đã biết quy đổi DAU sang QPS trên giấy và thấy số trung bình độ trễ che giấu đuôi p99 thế nào. Ở đây ta bóc trần <strong>người anh em song sinh của bẫy đó ở phía lưu lượng</strong>: lấy trung bình lưu lượng theo ngày hay theo giờ sẽ nuốt chửng những cơn sóng 10 giây và 1 giây — gọi là <em>Đỉnh của đỉnh (Peak-of-Peak)</em> — thứ thật sự làm nổ bể kết nối CSDL.</p></div>

<p>Hãy hình dung một trạm thu phí cao tốc. Trong suốt 24 giờ có 24.000 xe đi qua — tính trung bình là 1.000 xe/giờ, tức chỉ 16 xe/phút. Nghe qua tưởng hai làn thu phí dư sức chạy thong thả! Nhưng hãy phóng to vào: 8.000 xe dồn trong khung 07:00–08:00 (133 xe/phút), và đúng lúc chuyến phà cập bến lúc 07:30:00, 120 xe đổ vào trạm trong đúng <strong>mười giây</strong> (tương đương nhịp 720 xe/phút). Ngay cả khi báo cáo của bạn đã xem <em>trung bình theo giờ</em> khung 07:00–08:00, hai làn thu phí trông vẫn gần đủ — cho tới đúng mười giây ấy xe ùn tắc ba cây số. <strong>Event loop của Express, hàng đợi của nginx và bể kết nối (connection pool) của PostgreSQL không sống theo đơn vị “mỗi giờ”; chúng sống trong các cửa sổ 1 đến 10 giây.</strong></p>

<p>Mỗi lần bạn thu nhỏ cửa sổ gom thời gian, <strong>tỉ lệ đỉnh/trung bình (PAR — Peak-to-Average Ratio = Tốc độ đỉnh ÷ Tốc độ trung bình)</strong> lại vọt lên một nấc:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trung bình ngày (cửa sổ 86.400 giây) — Chỉ dùng cho báo cáo kinh doanh</div><div class="lz-nsub">Dùng để tính doanh thu hay báo cáo sếp (<code>Tổng request ÷ 86.400</code>). Hoàn toàn vô dụng khi chọn cỡ máy chủ vì nó san phẳng đêm khuya vắng tanh với giờ cao điểm 08:00 thành một con số hiền khô.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đỉnh theo giờ (cửa sổ 3.600 giây) — Lập kế hoạch mùa vụ &amp; nhịp ngày–đêm</div><div class="lz-nsub">Bắt được nhịp sinh học ngày/đêm (chẳng hạn Demo 2 đo được <code>1,93×</code> vào ngày thường và <code>7,29×</code> vào ngày mở đăng ký; Demo 3 đo được <code>9,3×</code> trên cả ngày sự kiện). Rất tốt cho mô hình theo tháng (Demo 1) và lên lịch tăng máy trước sự kiện, nhưng vẫn che giấu bức tường phút mở cổng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đỉnh theo phút (cửa sổ 60 giây) — Chân trời cảnh báo &amp; co giãn</div><div class="lz-nsub">Độ mịn phổ biến của Prometheus / CloudWatch. Lộ ra cú sốc phút mở cổng, nhưng vẫn làm mịn một đợt 15 giây bấm đồng loạt đi 4 lần.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đỉnh 10 giây (cửa sổ 10 giây) — Cửa sổ “Đỉnh của đỉnh” quyết định cỡ máy</div><div class="lz-nsub">Cửa sổ sống còn khi tính năng lực máy chủ, bể kết nối CSDL và ngân sách timeout: 10 giây đủ dài để làm tràn mọi hàng đợi và kích hoạt bão bấm F5 nếu máy không chịu nổi.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Vi sóng 1 giây (1s microburst) — Hấp thụ bằng hàng đợi &amp; giới hạn biên</div><div class="lz-nsub">Xảy ra đúng tích tắc đồng hồ đếm ngược điểm <code>00:00:00</code> hoặc nhiều job hẹn giờ cùng chạy. Hiếm khi kinh tế nếu mua CSDL chịu trần 1 giây — thay vào đó hãy hấp thụ bằng <code>burst</code> của nginx, hàng đợi, hoặc mở cổng chia đợt (Chương 3).</div></div></div>
</div>

<h4>Demo 3 — Phóng to PAR từ 1 ngày xuống 1 giây bằng SQL (và xem mở cổng chia đợt bẻ gãy đỉnh thế nào)</h4>
<p>Chạy <code>chay/vhl-2-1-du-bao/03-dinh-cua-dinh.mjs</code> trên Node 22+ (dùng <code>node:sqlite</code> có sẵn không cần cờ từ Node 22.13+; bản 22.5–22.12 thêm <code>--experimental-sqlite</code>). Script nạp đủ 24 giờ của một ngày mở đăng ký (<code>33.450</code> sự kiện: nền ngày–đêm + dư âm khung 08:00–08:59 + <code>4.500</code> lượt sinh viên bấm ngay lúc mở cổng <code>08:00:00</code> trong cửa sổ <code>STAGGER_SEC=15</code> giây) rồi chạy truy vấn SQL gom theo cả 5 độ mịn cửa sổ, tách riêng PAR tổng và <strong>PAR Ghi (Write PAR)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-1-du-bao/03-dinh-cua-dinh.mjs (truy van SQL phong to cua so bang node:sqlite)</span>
function measureWindow(label, bucketSec) {
  const rows = db.prepare(&#96;
    SELECT
      (epoch_sec / CAST(? AS INTEGER)) AS bucket,
      CAST(COUNT(*) AS REAL) / ? AS rps,
      CAST(SUM(is_write) AS REAL) / ? AS write_rps
    FROM access_events
    GROUP BY 1
  &#96;).all(bucketSec, bucketSec, bucketSec);

  const totalBuckets = Math.floor(86400 / bucketSec);
  const rpsArr = rows.map((r) =&gt; r.rps);
  while (rpsArr.length &lt; totalBuckets) rpsArr.push(0); <span class="tok-comment">// bu cua so trong de tinh dung p95 ca 24h</span>
  rpsArr.sort((a, b) =&gt; a - b);
  return {
    label,
    maxRps: rpsArr[rpsArr.length - 1],
    p95Rps: percentile(rpsArr, 95),
    parAll: rpsArr[rpsArr.length - 1] / base.day_avg_rps,
    maxWrite: rows.reduce((m, r) =&gt; (r.write_rps &gt; m ? r.write_rps : m), 0),
  };
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-1-du-bao/03-dinh-cua-dinh.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1 — dữ liệu mẫu cố định nên tất định):</p>

<div class="out">=== PHONG TO DINH / TRUNG BINH (PAR) QUA 5 DO MIN CUA SO (SQLite SQL) ===
Tong su kien: 33450 request (Write=8408) trong 24h | Cua so dot mo cong STAGGER_SEC=15s

Do min cua so   | Dinh RPS | p95 RPS  | PAR tong  | Dinh Write | PAR Write
----------------------------------------------------------------------------
1_Ngay (86400s) |     0.39 |     0.39 |      1.0x |       0.10 |      1.0x
2_Gio (3600s)   |     3.61 |     0.36 |      9.3x |       1.66 |     17.1x
3_Phut (60s)    |    87.58 |     0.53 |    226.2x |      58.50 |    601.1x
4_10_giay (10s) |   366.50 |     0.80 |    946.7x |     255.90 |   2629.6x
5_1_giay (1s)   |   676.00 |     2.00 |   1746.1x |     453.00 |   4655.0x

Nhan xet: So voi dinh theo GIO (3.61 req/s), dinh 10 giay cao gap 101.5x va dinh 1 giay cao gap 187.2x!</div>

<p>Hãy đọc thật chậm năm dòng kết quả đó — đây là phép tính mở mắt quan trọng nhất trong cả nghệ thuật lập kế hoạch năng lực:</p>
<ul>
<li>Cùng một tập <code>33.450</code> sự kiện mà nhìn ở cấp ngày chỉ có <strong><code>0,39 req/s</code></strong>, nhìn ở đỉnh theo giờ cũng chỉ vỏn vẹn <strong><code>3,61 req/s</code></strong> (<code>PAR = 9,3×</code>). Một kỹ sư chỉ nhìn đồ thị theo giờ trên Grafana sẽ tự tin phán: “Một con VPS nhỏ xíu chấp 3,61 req/s trong giấc ngủ!”</li>
<li>Phóng to xuống <strong>Đỉnh của đỉnh 10 giây</strong> thì sự thật đập thẳng vào mặt: <strong><code>366,50 req/s</code></strong> (cao gấp <strong>101,5× đỉnh theo giờ</strong>, và gấp <strong>946,7×</strong> trung bình ngày). Ở mức 1 giây, con số chạm <code>676,00 req/s</code>.</li>
<li>Chí mạng hơn nữa: <strong>PAR Ghi (Write PAR) dựng đứng gấp ~2,7× PAR tổng</strong> (<code>2629,6×</code> ở cửa sổ 10 giây, tức <code>255,90 lệnh ghi/giây</code>) vì đúng <code>08:00:00</code> không ai còn đi dạo xem danh sách phòng nữa — 72% cú bấm là <code>POST /api/bookings</code> dội thẳng vào PostgreSQL chính!</li>
<li><strong>Một phát hiện kiến trúc đáng giá từ chính phép tính này:</strong> Hãy thử Bài thực hành 3 bên dưới với <code>STAGGER_SEC=300</code> (mở cổng chia đợt theo khóa sinh viên rải đều trong 5 phút thay vì thổi còi một phát lúc 08:00:00). Với <em>cùng y nguyên</em> 33.450 request và <em>cùng y nguyên</em> đỉnh theo giờ (<code>3,61 req/s</code>), đỉnh 10 giây rơi ngoạn mục từ <code>366,50</code> xuống chỉ còn <code>44,90 req/s</code> (<strong>giảm 8,2×!</strong>) và đỉnh Ghi 10 giây giảm <strong>12,1×</strong>. Đôi khi cách rẻ nhất để sống qua Đỉnh của đỉnh không phải mua gấp 10× máy chủ — mà là đổi lịch mở cổng sản phẩm hoặc đặt phòng chờ ảo (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>).</li>
</ul>

<p>Trên PostgreSQL production (khi bảng tổng hợp log dùng cột <code>TIMESTAMPTZ</code>), bạn viết đúng câu truy vấn Đỉnh của đỉnh 10 giây bằng <code>floor(extract(epoch from ts) / 10)</code>, <code>FILTER (WHERE ...)</code> và <code>percentile_cont(0.95)</code> (đoạn SQL PostgreSQL tham khảo — không chạy riêng trong bài vì giới hạn phân đoạn bộ nhớ dùng chung trên máy soạn macOS; phép tính gom cửa sổ tương đương đã chạy thật bằng SQL ở Demo 3 phía trên):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Truy van PostgreSQL 14+ tham khao do Dinh 10 giay &amp; Write PAR (khong chay rieng trong bai)</span>
<span class="tok-keyword">WITH</span> buckets_10s <span class="tok-keyword">AS</span> (
  <span class="tok-keyword">SELECT</span>
    floor(extract(epoch <span class="tok-keyword">FROM</span> ts) / 10)::bigint <span class="tok-keyword">AS</span> bucket_id,
    count(*)::numeric / 10.0 <span class="tok-keyword">AS</span> rps,
    count(*) <span class="tok-keyword">FILTER</span> (<span class="tok-keyword">WHERE</span> method = <span class="tok-string">'POST'</span> <span class="tok-keyword">AND</span> route = <span class="tok-string">'/api/bookings'</span>)::numeric / 10.0 <span class="tok-keyword">AS</span> write_rps
  <span class="tok-keyword">FROM</span> access_events
  <span class="tok-keyword">WHERE</span> ts &gt;= <span class="tok-string">'2026-09-02 00:00:00+00'</span> <span class="tok-keyword">AND</span> ts &lt; <span class="tok-string">'2026-09-03 00:00:00+00'</span>
  <span class="tok-keyword">GROUP BY</span> 1
)
<span class="tok-keyword">SELECT</span>
  round(max(rps), 2) <span class="tok-keyword">AS</span> peak_10s_rps,
  round(percentile_cont(0.95) <span class="tok-keyword">WITHIN GROUP</span> (<span class="tok-keyword">ORDER BY</span> rps)::numeric, 2) <span class="tok-keyword">AS</span> p95_10s_rps,
  round(max(write_rps), 2) <span class="tok-keyword">AS</span> peak_10s_write_rps
<span class="tok-keyword">FROM</span> buckets_10s;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn cỡ máy theo p95 của các cửa sổ 10 giây trên cả ngày mở bán.</strong> Hãy nhìn lại cột <code>p95 RPS</code> dòng 10 giây của Demo 3: nó chỉ có <strong><code>0,80 req/s</code></strong> trong khi đỉnh 10 giây thật lên tới <strong><code>366,50 req/s</code></strong>! Vì sao? Một ngày 24 giờ có tới <code>8.640</code> cửa sổ 10 giây, còn p95 bỏ qua 5% cửa sổ cao nhất (<code>432</code> cửa sổ = 72 phút). Cơn bão mở cổng trong Demo 3 chỉ chiếm vài cửa sổ 10 giây trong tổng số <code>8.640</code> cửa sổ của ngày nên nằm lọt hẳn ngoài p95 và trở nên <em>tàng hình</em>! Hãy dùng p95/p99 lưu lượng cho các tuần bình thường, còn với ngày sự kiện có lịch mở cổng thì bắt buộc tính theo <strong>đỉnh trong cửa sổ sự kiện</strong> (đỉnh 10 giây ngay khung mở cổng).</p></div>

<h3>4. Dự báo sai thì sao? Tính bất đối xứng, lưới an toàn và thí nghiệm trên server thật</h3>

<p>Mọi bản dự báo rồi sẽ có ngày sai. Đội marketing tung voucher giờ vàng không báo trước, một bài đăng bỗng viral, hoặc một sự kiện lớn thu hút lượng người vượt xa cả kịch bản lịch sử — đúng như việc <strong>đợt bán trước vé tour Taylor Swift Eras Tour của Ticketmaster ngày 15/11/2022 bị quá tải</strong> (nguyên nhân chi tiết và giải phẫu đỉnh tải sẽ được mổ xẻ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Bài 3.1</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Bài 12.5</a>). Kỹ sư vận hành giỏi không mơ mộng một mô hình dự báo sai số 0%; họ thiết kế hệ thống xoay quanh <strong>tính bất đối xứng của sai số dự báo</strong>.</p>

<table>
<thead>
<tr><th>Chiều dự báo sai</th><th>Thứ gì hỏng đầu tiên</th><th>Hình dạng thiệt hại</th><th>Lưới phòng thủ vận hành</th></tr>
</thead>
<tbody>
<tr><td><strong>Dự báo thiếu (Under-forecast)</strong><br>Đỉnh thật &gt; năng lực máy</td><td>Hàng đợi phình vô hạn → độ trễ p99 chạm ngưỡng timeout của client → người dùng bấm F5 điên cuồng (bão thử lại) → chết chùm cả lưu lượng bình thường → ngân sách lỗi (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a>) cháy sạch trong vài phút.</td><td><strong>Thảm hoạ, gãy dựng đứng</strong> (rơi vực, mất uy tín, viết postmortem và đóng băng phát hành).</td><td>Cấp phát theo <strong>kịch bản Kế hoạch</strong> (hoặc ngưỡng P90 tính từ phần dư backtest) + khoảng dư (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>), luôn bật sẵn <strong>bỏ bớt tải sớm (load shedding 503)</strong> và công tắc ngắt (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>) để đỡ các cú sốc tầm Bão.</td></tr>
<tr><td><strong>Dự báo thừa (Over-forecast)</strong><br>Năng lực máy &gt;&gt; đỉnh thật</td><td>Máy chủ nằm rỗi phần lớn thời gian trong tháng; bộ phận tài chính chất vấn hoá đơn cloud; CSDL thuê quá cỡ đốt tiền âm thầm.</td><td><strong>Tuyến tính, êm ả</strong> (tốn thêm tiền dự đoán được, không sập hệ thống — trừ khi tự co giãn không có trần).</td><td>Tăng máy trước sự kiện rồi hạ ngay sau sự kiện (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>); đặt trần ngân sách và đo chi phí theo người dùng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>).</td></tr>
</tbody>
</table>

<div class="note-ct"><strong>Chuyện thật trên <code>cuongthai.com</code>:</strong> Chạy sản phẩm trên một VPS 6 GB RAM duy nhất (Cloudflare → nginx → Docker Compose) đã để lại hai bài học dự báo tải rất đắt giá. Thứ nhất, build ảnh Docker ngay trên cùng VPS chạy PostgreSQL production từng gây ra đỉnh tài nguyên nội bộ không hề có trong đường cong người dùng — dẫn tới hệ điều hành giết tiến trình vì hết RAM (<code>Exited 137</code>) và cache build phình 7,6 GB trên đĩa CSDL; chuyển build ra máy nhà (12 nhân / 31 GB) loại bỏ sạch đỉnh tải nội bộ đó. Thứ hai, ở cổng AI, lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi oan là “model hỏng” cho tới khi kiểm tra lại mới thấy có một phép đo khác đang chạy chồng tải lên đúng lúc đó — nhắc ta luôn kiểm tra <em>tải nội bộ chạy chồng</em> trước khi kết luận hay dự báo năng lực. Và để chặn rủi ro cháy tiền khi ước lượng nhu cầu dùng AI bị hụt, <code>cuongthai.com</code> mặc định TẮT các việc AI chạy nền cùng trần tiền theo ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả).</div>

<h4>Góc kẻ xấu: tin tặc lợi dụng cơ chế dự báo và co giãn của bạn thế nào?</h4>
<ul>
<li><strong>Đầu độc số liệu dự báo &amp; tấn công đốt tiền co giãn (EDoS — Economic Denial of Sustainability):</strong> Nếu đường ống dự báo hoặc bộ tự co giãn của bạn đếm gộp cả bot cào dữ liệu hay quét 404, kẻ xấu chỉ cần duy trì một dòng tải rác để lừa hệ thống tự bật thêm hàng chục máy chủ đắt tiền và đốt sạch ngân sách cloud của bạn. <em>Cách phòng:</em> chặn và giới hạn tần suất bot ngay ở lớp biên CDN/WAF (học ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-2-waf-ddos">Bài 8.2</a> và sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>), luôn đặt trần số máy tối đa (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>), và tách sạch lưu lượng bị biên chặn ra khỏi mô hình tăng trưởng hữu cơ.</li>
<li><strong>Sóng bot đánh úp đúng giây mở bán:</strong> Ở các đợt bán vé, flash sale 11/11 hay đăng ký môn học, script tự động bắn hàng trăm request trong đúng 1 giây đầu tiên, nhân Vi sóng 1 giây (microburst) lên gấp nhiều lần tốc độ tay người thật. <em>Cách phòng:</em> đặt giới hạn tần suất theo tài khoản và IP ở lớp biên, dùng thử thách chống bot hoặc phòng chờ ảo (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>), và luôn trang bị bỏ bớt tải sớm để tải dư hỏng nhanh thay vì kéo sập CSDL.</li>
</ul>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lớp 1</span><span class="lz-t">Dự báo theo dải, không một con số</span><span class="lz-d">Luôn đưa ra 3 kịch bản — <code>Cơ sở</code> (kỳ vọng), <code>Kế hoạch</code> (mức cấp phát &amp; tăng máy trước sự kiện), và <code>Bão</code> (trần tải đã thử nghiệm) — dùng biên an toàn tường minh hoặc phân vị <code>P50/P90/P99</code> từ phần dư backtest, kèm giả định ghi thành văn bản.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 2</span><span class="lz-t">Đối chiếu Thực tế vs Dự báo</span><span class="lz-d">Ngay sau mỗi ngày cao điểm, tính <code>Thực_tế ÷ Dự_báo</code> và cập nhật lại hệ số mùa vụ khi log thật còn nóng hổi.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 3</span><span class="lz-t">Bật sẵn bỏ bớt tải tự động</span><span class="lz-d">Khi tải thật tràn qua kịch bản Kế hoạch sang vùng Bão, từ chối phần dư dưới 2 ms bằng <code>503 + Retry-After</code> để khách đã được nhận vẫn xong 200 mượt mà.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 4</span><span class="lz-t">Khóa trần chi phí ở chiều thừa</span><span class="lz-d">Mọi kế hoạch tăng máy phải ghi sẵn ngày hạ máy sau sự kiện cùng trần co giãn/trần tiền cứng để dự báo thừa không âm thầm đốt ngân sách.</span></div>
</div>

<h4>Demo 4 — Thí nghiệm sống trên server <code>node:http</code> thật: dự báo thiếu (thô so với có bỏ tải 503) vs dự báo thừa 3×</h4>
<p>Chạy <code>chay/vhl-2-1-du-bao/04-du-bao-sai-server-that.mjs</code> trên Node 22+ (bật một server <code>node:http</code> thật ở <code>127.0.0.1:19833</code> và tự đóng sạch trong <code>finally</code>). Máy phát tải dùng <strong>mô hình MỞ (open-loop load model)</strong> — bắn request theo đúng nhịp đồng hồ cố định bất kể request trước đã trả về hay chưa, phản ánh đúng hành vi người dùng thật không đứng đợi server bạn thong thả xử lý xong. Cả ba kịch bản hứng cùng một cơn sóng tải thật: Nền (<code>40 RPS</code>) → Đỉnh đột xuất (<code>200 RPS</code>, gấp đôi mức dự báo <code>100 RPS</code>) → Hạ nhiệt (<code>40 RPS</code>), mỗi khe xử lý tốn ~<code>25 ms</code> (~<code>40 RPS/khe</code>) và client cắt chờ sau <code>220 ms</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-1-du-bao/04-du-bao-sai-server-that.mjs (server node:http that &amp; may tao tai mo hinh mo)</span>
const server = http.createServer((req, res) =&gt; {
  if (shedQueueLimit !== null &amp;&amp; active &gt;= maxConcurrency &amp;&amp; queue.length &gt;= shedQueueLimit) {
    res.writeHead(503, { 'content-type': 'application/json', 'retry-after': '1' });
    res.end('{"error":"OVERLOADED_SHED"}');
    return;
  }
  queue.push({ req, res });
  drain();
});

<span class="tok-comment">// May phat tai MO HINH MO: ban dung lich start + i * (1000 / rps), khong cho luot truoc xong</span>
for (let i = 0; i &lt; count; i++) {
  const wait = start + i * intervalMs - performance.now();
  if (wait &gt; 1) await sleep(wait);
  promises.push(fetch(&#96;http://127.0.0.1:&#36;{PORT}/api/bookings&#96;, {
    signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
  }));
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-1-du-bao/04-du-bao-sai-server-that.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1, một lần chạy trực tiếp — số mili-giây trên máy bạn sẽ dao động nhẹ):</p>

<div class="out">=== THI NGHIEM DU BAO SAI TREN SERVER NODE:HTTP THAT (127.0.0.1:19833, MO HINH MO) ===
Tai gia dinh: Nen 40 RPS -&gt; Dinh thuc te 200 RPS (vuot 2.0x du bao 100 RPS) -&gt; Ha nhiet 40 RPS
Thoi gian xu ly moi request: ~25ms/khe | Client timeout: 220ms | SHED_QUEUE_LIMIT=4

Kich ban                                        | OK 200  | 503  | TimeO | SLI (%) | p99 Dinh | p99 Hoi | Util TB | Chi phi/thang*
------------------------------------------------------------------------------------------------------------------------------------
A. Thieu (3 khe ~120 RPS), KHONG luoi bao ve    | 109/368 |    0 |   259 |   29.6% |    220ms |   211ms |   79.3% | $ 24 (minh hoa)
B. Thieu (3 khe ~120 RPS), CO bo tai som 503    | 259/368 |  109 |     0 |   70.4% |     68ms |    28ms |   59.4% | $ 24 (minh hoa)
C. Thua 3x (10 khe ~400 RPS), an toan tuyet doi | 368/368 |    0 |     0 |  100.0% |     28ms |    29ms |   25.6% | $ 80 (minh hoa)
* Chi phi/thang la gia dinh minh hoa theo so khe (tuong duong so node/container co dinh suot thang).</div>

<p><strong>Quyết định vận hành &amp; đánh đổi bằng số đo:</strong></p>
<ul>
<li><strong>Kịch bản A so với B (cùng phần cứng $24, cùng cú sốc vượt 2× dự báo):</strong> Không có lưới bảo vệ, Kịch bản A để hàng đợi phình vô hạn khiến <strong>259 trên 368</strong> request bị timeout, SLI sập xuống <strong><code>29,6%</code></strong>, và ngay cả <em>sau khi</em> sóng đã hạ về 40 RPS, hàng đợi ùn cũ vẫn ghìm độ trễ p99 Pha Hồi ở mức <strong><code>211 ms</code></strong>! Chỉ cần đặt trần hàng đợi 4 khe kèm trả <code>503</code> sớm (Kịch bản B) trên <em>chính chiếc máy $24 đó</em> đã cứu sống thêm <strong>+150 request thành công</strong> (SLI bật từ <code>29,6%</code> lên <strong><code>70,4%</code></strong>), kéo timeout về đúng <strong><code>0</code></strong>, cắt p99 Pha Đỉnh từ <code>220 ms</code> xuống <strong><code>68 ms</code></strong> và phục hồi tức thì về <strong><code>28 ms</code></strong> ngay khi sóng rút.</li>
<li><strong>Kịch bản B so với C (chi phí so với độ bền):</strong> Thuê dư cố định gấp 3× (Kịch bản C, minh hoạ <code>$80/tháng</code>) cho SLI <code>100,0%</code> và p99 <code>28 ms</code>, nhưng mức sử dụng khe trung bình (<code>Util TB</code>) chỉ đạt <strong><code>25,6%</code></strong> ngay cả trong bài test ngắn 3,6 giây có tới gần 40% thời lượng là đỉnh — nếu trải ra cả tháng 30 ngày mà đỉnh đăng ký chỉ kéo dài một giờ, thuê cố định kiểu C để hơn 90% máy nằm không. Điểm cân bằng chuẩn nghề: <strong>thuê cố định cho kịch bản Kế hoạch ngày thường + khoảng dư, tăng máy tạm thời trước ngày cao điểm có lịch (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>), và luôn bật sẵn lưới bỏ tải sớm kiểu Kịch bản B (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>) để sống sót qua cú sốc ngoài dự báo.</strong></li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gửi cho sếp đúng một con số dự báo (“Học kỳ tới là 142 RPS”) mà không có dải kịch bản hay giả định đi kèm.</strong> Khi quản lý nghe một con số duy nhất, họ hiểu rằng bạn cam kết đúng số đó — tới khi đội marketing chạy chiến dịch không báo trước làm tải tăng gấp đôi, biên bản sự cố sẽ đổ tội “dự báo sai” thay vì lỗi thiếu phối hợp và thiếu bỏ tải sớm. Hãy luôn giao bảng 3 kịch bản (Cơ sở / Kế hoạch / Bão — hoặc P50 / P90 / P99 tính thật từ phân vị phần dư backtest), ghi rành mạch giả định tăng trưởng và chiến dịch, và để các bên cùng ký chốt ta bỏ tiền mua năng lực tới mức nào còn vượt mức đó sẽ kích hoạt suy giảm có chủ đích.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Họp kế hoạch năng lực theo quý (Quarterly Capacity Review):</strong> Trưởng nhóm SRE/backend ngồi cùng Product và Marketing mỗi quý để ghép <em>lịch kinh doanh</em> (ngày ra mắt tính năng, sale 11/11, ký khách hàng doanh nghiệp mới, lịch đầu học kỳ) vào <em>bản dự báo kỹ thuật</em>. Chỉ đọc log kỹ thuật không bao giờ đoán được một buổi livestream hay đợt phát voucher.</li>
<li><strong>Tách dự báo cho Đọc, Ghi và Việc chạy nền:</strong> Đội trưởng thành không bao giờ làm một slide “tổng QPS”. Họ dự báo theo từng hành trình trọng yếu và từng nút thắt tài nguyên: băng thông ra CDN, CPU máy chủ app, IOPS/kết nối ghi PostgreSQL chính, RAM Redis và độ dài hàng đợi.</li>
<li><strong>Bảng điểm Dự báo vs Thực tế sau mỗi sự kiện:</strong> Trong vòng 48 giờ sau mỗi ngày cao điểm (mở đăng ký, 11/11), đội vận hành ghi lại đỉnh giờ, đỉnh 10 giây và tỉ trọng Ghi thực tế so với dự báo, rồi nạp thẳng độ lệch vào mô hình quý sau (xem <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">Bài 3.6</a>).</li>
<li><strong>Dự báo là đầu vào trực tiếp của bài thử tải:</strong> Bản dự báo trên bảng tính chỉ là giả thuyết cho tới khi bạn bơm đúng hỗn hợp Đọc/Ghi ở kịch bản Kế hoạch và Bão vào môi trường staging (sẽ đo ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a> và sẽ học kỹ về công cụ đo ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>; các mô hình chuỗi thời gian thống kê sâu hơn sẽ học kỹ ở khoá <a href="/courses/statistics-data-science">Statistics &amp; Data Science</a>).</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống — 08:02 sáng ngày mở đăng ký học kỳ Thu của LabFlow:</strong> Bạn đã dự báo <code>180 req/s</code> (kịch bản Kế hoạch) cho giờ mở cổng, nhưng nhà trường mở thêm một khóa tân sinh viên không báo trước khiến Đỉnh của đỉnh 10 giây vọt qua <code>350 req/s</code> với hơn 50% là lệnh ghi <code>POST /api/bookings</code>. Hàng đợi Express đầy nhanh, độ trễ p99 vượt 2 giây và sinh viên bắt đầu bấm F5 liên tục. Thứ tự hành động:</p>
<ol>
<li><strong>Cầm máu bằng bỏ bớt tải sớm và siết tốc độ ở biên (phút 0–2):</strong> Xác nhận cơ chế trả nhanh <code>503 + Retry-After</code> đang bật ở app/nginx để các lượt đã nhận xong dưới 100 ms thay vì tất cả cùng timeout chết chùm (Kịch bản B thay vì A). Siết giới hạn tần suất theo IP và tài khoản ở Cloudflare/nginx để chặn sóng bấm F5 và tool tự động.</li>
<li><strong>Cắt tính năng phụ để dồn 100% khe DB và CPU cho lõi (phút 2–4):</strong> Gạt công tắc ngắt tắt ngay tính năng Tầng 2/Tầng 1 tốn tài nguyên (trợ lý AI, thống kê, xuất CSV, job chạy nền) để toàn bộ bể kết nối PostgreSQL chính chỉ phục vụ đăng nhập và đặt phòng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Bài 3.5</a>).</li>
<li><strong>Soi tỉ lệ Đọc/Ghi và tỉ lệ bot trên log sống (phút 3–6):</strong> Xem trực tiếp access log JSON của nginx để biết tải tràn là sinh viên thật gọi <code>POST /api/bookings</code> hay đang có sóng bot cào/tấn công; nếu thấy bot thì bật ngay chế độ thử thách chặt hơn ở biên.</li>
<li><strong>Tăng máy khẩn cấp hoặc chia đợt mở cổng (phút 5–15):</strong> Nếu nghẽn ở CPU máy chủ Express không trạng thái thì tăng số container app; nếu nghẽn ở lệnh ghi PostgreSQL chính (không thể nhân ngang trong 2 phút) thì phối hợp ngay với Phòng Đào tạo phát thông báo chia đợt cách nhau 10 phút (ví dụ K20 lúc 08:15, K21 lúc 08:25) — biến bức tường 15 giây thành cao nguyên dễ nuốt.</li>
<li><strong>Giữ log thô cấp 1 giây &amp; cập nhật lại mô hình dự báo (sau khi ổn định):</strong> Lưu lại tệp access log giờ mở cổng trước khi bị xoay vòng xoá, tính lại Đỉnh 10 giây và Write PAR thật, rồi bổ sung mục “đối soát sĩ số sinh viên với Phòng Đào tạo” vào checklist trước 7 ngày (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">Bài 3.6</a>).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] “App bên anh có 864.000 request mỗi ngày, chia ra trung bình 10 req/s. Em thuê server chịu được 15 req/s cho dư dả có ổn không?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Không ổn. Trung bình ngày đã san phẳng đêm khuya vắng khách với giờ cao điểm ban ngày. Ngay cả ngày thường, đỉnh theo giờ đã có thể gần gấp đôi trung bình ngày (Demo 2 đo được <code>1,93×</code>, còn ngày mở đăng ký lên tới <code>7,29×</code>), và vào giờ mở cổng đồng loạt hay flash sale thì Đỉnh của đỉnh 10 giây có thể gấp hàng trăm lần — Demo 3 đo được <code>~950×</code> (<code>946,7×</code>) so với trung bình ngày và <code>101,5×</code> so với đỉnh giờ. Thuê mức 15 req/s chắc chắn gây tràn hàng đợi và timeout.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Thế đo theo đỉnh giờ rồi thuê theo đỉnh giờ đã đủ chưa?” (Trả lời: Vẫn chưa đủ cho sự kiện mở cổng đồng loạt, vì máy chủ và bể kết nối CSDL nghẽn ở cửa sổ 1–10 giây; như Demo 3 chứng minh, đỉnh giờ chỉ 3,61 req/s vẫn giấu bên trong đỉnh 10 giây tới 366,50 req/s khi mọi người bấm cùng lúc lúc 08:00:00.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Nhân trung bình ngày với một hệ số cảm tính kiểu “nhân đôi cho chắc” mà không kiểm tra access log, độ mịn cửa sổ hay tỉ lệ Đọc/Ghi.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 năm] “Bạn nhận 30 ngày access log thô của nginx để dự báo tải quý tới. Bạn làm sạch và xử lý những bước nào trước khi vẽ đường cong?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Thứ nhất, quy mọi mốc thời gian về chuẩn UTC. Thứ hai, tách các lượt kiểm sức khoẻ nội bộ (<code>/health</code>, <code>/metrics</code>) và bot quét lỗ hổng (<code>/wp-login.php</code>, <code>/.env</code>, lũ 404) để chúng không tạo đỉnh ảo lúc 03:00 sáng hay làm méo PAR — nhưng giữ số liệu bot ở chuỗi riêng cho lớp WAF/biên. Thứ ba, tách lưu lượng hữu cơ theo nhóm tuyến đường (Đọc dễ cache, Ghi giao dịch CSDL, Đăng nhập/nặng CPU) vì tỉ trọng Ghi thường tăng vọt vào giờ cao điểm. Thứ tư, dựng hồ sơ 24 giờ riêng cho ngày thường, cuối tuần và ngày sự kiện.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Sao không xoá phăng dòng log của bot luôn cho gọn?” (Trả lời: Ta loại bot khỏi mô hình <em>tăng trưởng người dùng thật</em>, nhưng bot vẫn ăn băng thông và CPU ở CDN/nginx/WAF nên đội vận hành vẫn phải theo dõi riêng để chuẩn bị lớp chặn.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Chỉ chạy <code>wc -l</code> hoặc đếm gộp mọi mã HTTP mà quên lọc healthcheck và quên tách <code>GET</code> đọc khỏi <code>POST</code> ghi.</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 năm] “Lưu lượng tháng trước tăng 80%. Làm sao phân biệt đó là tăng trưởng bền vững hay mùa vụ — và xử lý dịp Tết Âm lịch ở Việt Nam thế nào?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Không bao giờ đo tăng trưởng bằng cách so hai tháng liên tiếp đi qua ranh giới mùa vụ. Khi có từ 2 năm dữ liệu, so sánh cùng kỳ năm trước (YoY) từng tháng và lấy trung vị để rút tốc độ tăng trưởng hữu cơ cộng dồn, rồi khử tăng trưởng để lấy hệ số mùa vụ và kiểm định ngược (backtest) bằng MAPE cùng Bias. Với Tết Âm lịch có ngày dương dịch chuyển mỗi năm, phải căn cửa sổ theo <em>mốc lịch âm</em> (ví dụ 7 ngày trước tới 7 ngày sau Giao thừa) thay vì số tháng dương lịch, đồng thời đối chiếu với Product/Marketing xem có chiến dịch đơn lẻ nào không.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Có MAPE rồi thì cần thêm chỉ số Bias để làm gì?” (Trả lời: MAPE chỉ cho biết sai số lớn hay nhỏ; còn Bias âm kéo dài như -10% cảnh báo mô hình thiên thấp có hệ thống — tức sẽ lặp lại cảnh thiếu máy sập giờ cao điểm, trong khi Bias dương chỉ tốn thêm một phần chi phí dự phòng.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Kẻ đường thẳng tuyến tính qua 3 tháng gần nhất mà quên phép nhân tăng trưởng kép <code>(1 + g)^t</code> và quên lịch âm dịch chuyển.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ năm] “Giả sử chiến dịch 11/11 bất ngờ kéo tải vượt gấp đôi kịch bản Kế hoạch bạn dự báo. Hãy phân tích vì sao sai số dự báo mang tính bất đối xứng, và những bảo chứng kỹ thuật nào giữ hệ thống sống?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Dự báo thừa gây lãng phí tuyến tính và hạ máy được; dự báo thiếu gây sụp đổ phi tuyến kiểu rơi vực vì hàng đợi phình vô hạn đẩy p99 vượt client timeout, kích hoạt bão F5 giết luôn cả phần lưu lượng mà máy chủ vốn gánh nổi (như Demo 4 đo thật: 29,6% SLI không lưới so với 70,4% SLI có bỏ tải 503 trên cùng một máy). Vì thế ta luôn giao dải 3 kịch bản (Cơ sở / Kế hoạch / Bão — hoặc P50/P90/P99 tính từ phân vị phần dư backtest), cấp phát và tăng máy trước cho kịch bản Kế hoạch + khoảng dư, và gài sẵn ba bộ giảm xóc lúc chạy cho cú sốc tầm Bão: hàng đợi có trần kèm bỏ tải nhanh <code>503 + Retry-After</code>, công tắc ngắt cắt tải Tầng 2, và làm phẳng ở cấp sản phẩm (mở cổng chia đợt hoặc phòng chờ ảo) để bẻ gãy đỉnh ghi 10 giây.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Sao không thuê cố định theo trần Bão suốt cả năm cho khỏi bao giờ lo sập?” (Trả lời: Vì đỉnh bão sự kiện chỉ diễn ra trong một phần rất nhỏ của năm; thuê tĩnh theo trần Bão đẩy mức sử dụng trung bình xuống rất thấp và phá hỏng kinh tế đơn vị — bài toán đỉnh hiếm phải giải bằng tăng máy theo lịch, hàng đợi và bỏ tải sớm chứ không bằng phần cứng nằm không.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Coi lập kế hoạch năng lực thuần là bài toán khoa học dữ liệu (“huấn luyện mô hình AI dự báo chuẩn hơn”) mà quên rằng không mô hình nào đoán trước được mọi cú sốc, nên lưới an toàn lúc chạy mới là thứ cứu production.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Thử tăng trưởng kép nhanh hơn + chiến dịch đột xuất (Demo 1):</strong> Chạy <code>GROWTH_MOM=0.07 SURPRISE_MULT=1.8 node chay/vhl-2-1-du-bao/01-mua-vu-tang-truong-va-backtest.mjs</code>. Quan sát hệ số YoY ước lượng nhảy từ <code>1.586x</code> lên <code>2.231x</code> và <code>T09 (Dau ky Thu)</code> bùng nổ từ <code>Ke hoach (1.25x) = 177.2</code> lên <code>Ke hoach = 792.4</code> / <code>Bao (1.60x) = 1014.3 req/s</code> — thấy tận mắt tăng trưởng kép nhân với mùa vụ và biến cố mạnh tới mức nào.</li>
<li><strong>Xem log bẩn đầu độc đường cong 24 giờ ra sao (Demo 2):</strong> Chạy <code>INCLUDE_BOTS=1 node chay/vhl-2-1-du-bao/02-rut-duong-cong-tu-log.mjs</code>. So sánh phần tổng hợp với lần chạy sạch mặc định: thấy “giờ đỉnh” ngày thường bị bẻ sai từ <code>14h (340 req)</code> sang <code>03h (1019 req)</code>, còn tỉ lệ đỉnh ngày đăng ký/ngày thường bị bóp méo tụt từ <code>13.61x</code> xuống còn <code>8.92x</code>.</li>
<li><strong>Bẻ gãy Đỉnh của đỉnh 10 giây bằng cách mở cổng chia đợt (Demo 3):</strong> Chạy <code>STAGGER_SEC=300 node chay/vhl-2-1-du-bao/03-dinh-cua-dinh.mjs</code> (rải 4.500 lượt mở cổng đều trong 5 phút thay vì 15 giây). Kiểm tra thấy tổng sự kiện (<code>33450</code>) và đỉnh theo giờ (<code>3.61 req/s</code>) giữ nguyên không đổi, nhưng đỉnh 10 giây tụt ngoạn mục từ <code>366.50</code> xuống <code>44.90 req/s</code> (giảm 8,2×) và đỉnh Ghi 10 giây tụt từ <code>255.90</code> xuống <code>21.20 req/s</code> (giảm 12,1×).</li>
<li><strong>Ép server thật vượt sâu hơn nữa ngoài mức dự báo (Demo 4):</strong> Chạy <code>ACTUAL_PEAK_RPS=260 SHED_QUEUE_LIMIT=2 node chay/vhl-2-1-du-bao/04-du-bao-sai-server-that.mjs</code>. So sánh Kịch bản A và Kịch bản B trực tiếp trên output lần chạy của máy bạn: quan sát Kịch bản A sụt SLI mạnh kèm Pha Hồi chết đói trong khi Kịch bản B giữ timeout bằng 0 hoặc gần 0 cùng p99 thấp ở cả Pha Đỉnh lẫn Pha Hồi, rồi tự chia số <code>OK 200</code> của B cho A để đối chiếu tỉ lệ cứu tải (ở lần chạy mặc định 200 RPS phía trên, B cứu sống gấp <code>259 / 109 ≈ 2,4×</code> so với A).</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn đã tự tay chạy đủ cả 4 biến thể trên máy mình, thấy <code>T09 Bao (1.60x) = 1014.3</code> ở Bài 1, thấy đỉnh ảo <code>03h (1019 req)</code> ở Bài 2, xác nhận đỉnh 10 giây tụt từ <code>366.50</code> xuống <code>44.90 req/s</code> ở Bài 3, và ở Bài 4 tự đối chiếu tỉ lệ số request <code>OK 200</code> giữa Kịch bản B và Kịch bản A ngay trên output của lần chạy đó (thấy B cứu sống nhiều hơn gấp đôi A kèm timeout bằng 0 hoặc gần 0 — tương tự lần chạy mặc định vốn cứu sống gấp <code>~2,4×</code>: <code>259</code> so với <code>109</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Baseline (Đường cơ sở)</span><span class="v">Mức lưu lượng của một ngày bình thường không lễ, không chiến dịch, không sự cố; là mốc neo để nhân hệ số tăng trưởng và mùa vụ.</span></div>
<div class="kv"><span class="k">Organic Growth — MoM / YoY (Tăng trưởng hữu cơ)</span><span class="v">Đà mở rộng dài hạn cộng dồn đo theo tháng hoặc theo cùng kỳ năm trước sau khi đã khử ảnh hưởng mùa vụ.</span></div>
<div class="kv"><span class="k">Seasonality (Mùa vụ ngày / tuần / năm)</span><span class="v">Chu kỳ lên xuống lặp lại theo lịch sinh hoạt con người: ngày–đêm, cuối tuần, đầu học kỳ, mùa thi, Tết Âm lịch, ngày 11/11.</span></div>
<div class="kv"><span class="k">Peak-to-Average Ratio — PAR (Tỉ lệ đỉnh/trung bình)</span><span class="v">Tốc độ request ở đỉnh chia cho tốc độ trung bình trong cùng khung đo; tăng vọt khi cửa sổ thời gian thu nhỏ lại.</span></div>
<div class="kv"><span class="k">Peak-of-Peak (Đỉnh của đỉnh 10s / 1s)</span><span class="v">Cơn sóng cực ngắn ẩn giấu bên trong một mức đỉnh theo giờ trông rất hiền — bài thử sức thật sự của hàng đợi và bể kết nối CSDL.</span></div>
<div class="kv"><span class="k">Backtest — MAPE &amp; Bias (Kiểm định ngược)</span><span class="v">Dùng dữ liệu cũ dự báo giai đoạn đã qua để đo độ lớn sai số trung bình (MAPE) và độ lệch thiên thấp/thiên cao (Bias).</span></div>
<div class="kv"><span class="k">Forecast Band (Dải kịch bản Cơ sở / Kế hoạch / Bão)</span><span class="v">Báo cáo dự báo bằng ba kịch bản (dùng biên an toàn tường minh hoặc phân vị P50/P90/P99 thật từ phần dư backtest) thay vì một con số đơn lẻ dễ vỡ.</span></div>
<div class="kv"><span class="k">Open-Loop Load Model (Mô hình tải mở)</span><span class="v">Kiểu phát tải gửi request đúng nhịp đồng hồ bất kể server đang chậm — phơi bày trung thực cảnh hàng đợi sụp đổ khi quá tải.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lưu lượng thật là tích của bốn lực — đường cơ sở, tăng trưởng hữu cơ cộng dồn, mùa vụ lặp lại và biến cố đột xuất — nên tách tăng trưởng bằng so sánh cùng kỳ (YoY) và kiểm định ngược MAPE/Bias khi có ≥24 tháng lịch sử (còn sản phẩm mới chưa đủ 2 năm thì kết hợp số liệu đăng ký từ nghiệp vụ, đường cong/PAR đo từ log và kịch bản Bão rộng hơn).</li>
<li>Phải làm sạch access log trước khi dự báo: đưa mốc giờ về UTC, tách <code>/health</code> và bot quét (giữ bot ở chuỗi bảo mật riêng), và tách đường cong Đọc/Ghi/Đăng nhập vì tỉ trọng Ghi nhảy vọt vào giờ mở cổng (tăng 31,3× trong Demo 2).</li>
<li>Trung bình theo ngày và theo giờ che giấu những cú sốc cực ngắn chết người: trên cùng một ngày dữ liệu ở Demo 3, trung bình ngày là <code>0,39 req/s</code>, đỉnh giờ là <code>3,61 req/s</code>, còn Đỉnh của đỉnh 10 giây vọt lên <code>366,50 req/s</code> (cao gấp 101,5× đỉnh giờ).</li>
<li>Sai số dự báo mang tính bất đối xứng: dự báo thiếu không có lưới bảo vệ làm sập hàng đợi (<code>29,6%</code> SLI ở Kịch bản A Demo 4), trong khi bật bỏ tải sớm <code>503</code> trên cùng phần cứng cứu sống năng lực thật (<code>70,4%</code> SLI, <code>0</code> timeout ở Kịch bản B).</li>
<li>Luôn giao dải dự báo 3 kịch bản (<code>Cơ sở / Kế hoạch / Bão</code> — phân biệt rõ hệ số biên an toàn chọn tay với P50/P90/P99 tính từ phần dư backtest) kèm giả định rõ ràng, đối chiếu Thực tế vs Dự báo sau mỗi sự kiện, và kết hợp cấp phát theo kịch bản Kế hoạch + tăng máy theo lịch + chia đợt mở cổng (ví dụ K20 lúc 08:15, K21 lúc 08:25) để dàn đỉnh 10 giây thay vì thuê dư cố định quanh năm.</li>
<li>Tiếp theo ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>, bạn sẽ lấy chính con số Đỉnh của đỉnh RPS dự báo này để đo xem một máy chủ chịu được bao nhiêu và cần bao nhiêu khoảng dư (headroom, N+1) trước khi p99 gãy.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Mục lục (Các chương Load &amp; Capacity)</span><span class="lc-sub">Đọc các chương Handling Overload, Load Balancing và Demand Forecasting để nắm chuẩn dự báo tải và quản trị quá tải của Google.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Implementing SLOs</span><span class="lc-sub">Nối trực tiếp hồ sơ lưu lượng theo hành trình người dùng với mục tiêu năng lực và bảo vệ ngân sách lỗi.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Hướng dẫn chính thức về thích ứng biến động nhu cầu, tăng năng lực trước sự kiện và giảm nhẹ quá tải có kiểm soát.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Chuỗi bài kỹ thuật thực chiến từ kỹ sư AWS về xử lý đỉnh tải cực đoan, bỏ bớt tải sớm và giữ hàng đợi có giới hạn.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL</span><span class="lc-sub">Tra cứu cú pháp gom cửa sổ thời gian (<code>date_trunc</code>, <code>extract(epoch)</code>), hàm phân vị <code>percentile_cont</code> và mệnh đề <code>FILTER</code>.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu <code>node:http</code>, <code>node:sqlite</code>, <code>node:readline</code> và <code>AbortSignal.timeout</code> dùng trong 4 demo chạy thật của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Measuring one node’s capacity, headroom, N+1 and the breaking point|||2.2 — Đo năng lực một node, khoảng dư, N+1 và điểm gãy",
      slug: "vhl-2-2-headroom",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo năng lực an toàn đạt SLO của một node bằng step-load mô hình mở, nối kết nối với độ trễ bằng Định luật Little, chọn khoảng dư (headroom) và thiết kế dự phòng N+1, N+2, Multi-AZ có chứng minh chạy thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Capacity Planning, Headroom &amp; N+1 Redundancy</span>
<h2>Measuring one node’s true capacity, sizing headroom, and surviving a lost server at peak with N+1 and N+2</h2>
<p class="lead">In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a> you turned raw access logs into a three-scenario load forecast for LabFlow (<code>Base 141.8</code>, <code>Planning 177.2</code>, and <code>Storm 226.8 req/s</code>). A forecast alone cannot tell you how many servers to rent until you answer the second half of the equation: <strong>how many requests per second can ONE node safely handle while keeping p99 inside your SLO — and what happens when one server dies right in the middle of peak hour?</strong> In this lesson you will step-load a simulated <code>node:http</code> node under open-loop Poisson traffic to pinpoint its knee, SLO ceiling, and cliff; use Little’s Law to show why a slower database explodes connection counts even when traffic stays flat (and why closed-loop <code>ab</code> hides the crash); compute headroom and <code>N+1 / N+2 / Multi-AZ</code> fleet sizes with monthly cost trade-offs; and kill a live backend node behind a real load balancer during peak traffic to watch <code>N=3</code> collapse while <code>N+1=4</code> stays green.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design — 8.2 Measuring your API</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design — 1.2 Finding bottlenecks</a>: you have already run single-endpoint load tests without falling for fast-429 traps, fixed event-loop blocking (<code>scryptSync</code>), learned Little’s Law at a conceptual level, and read the fingerprints of CPU, memory, disk, network, and connection pools. This lesson skips repeating those basics and goes straight into <strong>production capacity engineering</strong>: defining one node’s <em>SLO-compliant</em> capacity via open-loop step-load tests, using Little’s Law to size live connection ceilings against downstream slowdowns, budgeting operational headroom, and proving <code>N+1 / N+2</code> resilience on a live multi-node cluster.</p></div>

<h3>1. Stepping load up until p99 breaks: knee, SLO ceiling, and cliff on a simulated node</h3>

<p>Think of load-testing a highway bridge before opening day — or certifying an aircraft’s maximum safe takeoff weight at an airport. Engineers never pile trucks onto a bridge until it collapses and then write down “the bridge holds 99 tons” on the sign. Instead, they add weight step by step, measure how much the deck bends at each step, and paint three clear marks: the <strong>comfortable operating zone</strong>, the <strong>warning mark</strong> where deflection accelerates, and the <strong>structural breaking point</strong> where failure becomes irreversible. In production operations, a single backend node behaves the exact same way.</p>

<p>Beginners almost always make the same mistake when someone asks “how many RPS can one Express container handle?” They blast the server with a tool until CPU hits 100% or processes start crashing, read the highest throughput printed on screen (say <code>214 req/s</code>), and plug that number into a spreadsheet. <strong>That number is useless for capacity planning.</strong> By the time a node hits its maximum throughput, queues have already blown past your latency SLO (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>) and users are staring at spinning wheels and retrying. For capacity planning, the only number that matters is <strong>SLO-compliant capacity</strong>: the highest steady arrival rate where both <code>p99 latency &lt;= SLO target</code> and <code>error rate &lt; error threshold</code> hold with realistic traffic jitter.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Zone 1 · Linear region (~0–65% util)</span><span class="lz-v">Throughput climbs one-for-one with incoming traffic; queueing wait is near zero and <code>p99</code> stays flat close to pure processing time.</span></div>
<div class="lz-layer"><span class="lz-k">Zone 2 · The Knee (~65–80% util)</span><span class="lz-v">Short Poisson bursts start forming tiny queues. <code>p99</code> begins curving upward while <code>p50</code> still looks calm. <strong>This is the safest rating anchor for one node.</strong></span></div>
<div class="lz-layer"><span class="lz-k">Zone 3 · SLO Violation (~80–95% util)</span><span class="lz-v">Throughput is still rising slightly, and timeouts may still be zero — yet <code>p99</code> crosses your SLO line and burns error budget every second.</span></div>
<div class="lz-layer"><span class="lz-k">Zone 4 · Breaking Point / Cliff (&gt;= 95–100% util)</span><span class="lz-v">Arrival rate exceeds service rate. Queues grow unbounded, timeouts explode, and <strong>good throughput actually drops backward</strong> as slots waste time on abandoned requests.</span></div>
</div>

<h4>Why does latency bend sharply around 65–80% utilization? The <code>ρ / (1 − ρ)</code> queue rule</h4>
<p>Imagine a single-counter coffee shop where the barista makes 1 drink per minute on average, and customers walk in at random moments. Even when average arrival rate is below 1 customer/minute (utilization <code>ρ &lt; 1</code>), random clumps still arrive back-to-back. In queueing theory, average waiting time scales proportionally to <code>ρ / (1 − ρ)</code>: at low utilization the barista has plenty of idle gaps to clear every clump before the next one arrives, whereas as <code>ρ → 1</code> those recovery gaps vanish and every clump piles onto the previous backlog. That non-linear curve is why the knee always appears around <code>65–80%</code> utilization — and why <strong>operational headroom can never be 0%</strong> if you care about <code>p99</code> latency:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">ρ = 50%</span><span class="lz-t">Wait factor ≈ 1×</span><span class="lz-d"><code>0.50 / 0.50 = 1</code>. Plenty of idle gaps between clumps; queues clear almost immediately.</span></div>
<div class="lz-step"><span class="lz-k">ρ = 75%</span><span class="lz-t">Wait factor ≈ 3×</span><span class="lz-d"><code>0.75 / 0.25 = 3</code>. The knee zone: clumps start stacking up and <code>p99</code> visibly bends upward.</span></div>
<div class="lz-step"><span class="lz-k">ρ = 90%</span><span class="lz-t">Wait factor ≈ 9×</span><span class="lz-d"><code>0.90 / 0.10 = 9</code>. Only 10% idle time left to catch up; small bursts blow through latency SLOs.</span></div>
<div class="lz-step"><span class="lz-k">ρ = 95%</span><span class="lz-t">Wait factor ≈ 19×</span><span class="lz-d"><code>0.95 / 0.05 = 19</code>. Almost zero recovery gap; the curve shoots nearly vertical toward timeout collapse.</span></div>
</div>

<h4>Why step-load tests must use an open-loop generator with Poisson arrivals</h4>
<p>Real users click independently at random moments — creating tiny micro-clumps even when the average rate is steady (a <strong>Poisson arrival process</strong>). Furthermore, real users do not pause and wait for the previous student’s request to finish before clicking “Book lab” (an <strong>open-loop model</strong>, introduced when you set up your lab in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>). If you send requests evenly spaced like a metronome, or if you use a closed-loop worker pool that slows down whenever the server slows down, the knee looks artificially late and the cliff stays hidden until launch day.</p>

<h4>Demo 1 — Step-loading a simulated <code>node:http</code> node from 50 to 250 req/s</h4>
<p>Run <code>chay/vhl-2-2-headroom/01-tang-tai-tung-bac-node-that.mjs</code> on Node 22+ (no extra npm packages needed). It launches a <strong>simulated node</strong> over local HTTP (<code>127.0.0.1:19841</code>): the TCP/HTTP transport is real <code>node:http</code>, while the handler models <code>6</code> concurrent worker slots using <code>setTimeout</code> (no real CPU-bound work, GC pressure, or live database) with an <code>80% GET /api/rooms</code> + <code>20% POST /api/bookings</code> mix averaging <code>~28 ms</code> (theoretical ceiling <code>6 / 0.028s ≈ 214 req/s</code>). Notice also that both the load generator and the server share the same machine over loopback, so generating load competes with the server for CPU and event-loop ticks; <strong>when benchmarking a real production-like node, always put the load generator on a separate machine and test your actual application with <code>k6</code> or <code>autocannon</code>.</strong> Each step runs for <code>10 seconds</code> (<code>STEP_MS=10000</code>; short windows like 1.5s suffer heavy Poisson noise and can look non-monotonic) across 7 levels (<code>50 → 90 → 125 → 150 → 185 → 215 → 250 req/s</code>) against an SLO of <code>p99 &lt;= 100 ms</code> and <code>error &lt; 0.5%</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-2-headroom/01-tang-tai-tung-bac-node-that.mjs (core excerpt)</span>
<span class="tok-comment">// Open-loop Poisson step-load test on 1 simulated node:http server (127.0.0.1:19841)</span>
const WORKER_SLOTS = Number(process.env.WORKER_SLOTS ?? 6);
const BASE_SERVICE_MS = Number(process.env.BASE_SERVICE_MS ?? 28); <span class="tok-comment">// theoretical max ~214 req/s</span>
const SLO_P99_MS = Number(process.env.SLO_P99_MS ?? 100);
const STEP_MS = Number(process.env.STEP_MS ?? 10000); <span class="tok-comment">// 10s/step for stable p99 &amp; low Poisson noise</span>
const STEPS = (process.env.STEPS ?? '50,90,125,150,185,215,250').split(',').map(Number);

<span class="tok-comment">// Generate Poisson arrival timestamps for each step so natural micro-bursts appear</span>
const meanGap = 1000 / targetRps;
const schedule = [];
let cursor = 0;
while (true) {
  cursor += -Math.log(Math.max(1e-9, 1 - arrRng())) * meanGap;
  if (cursor &gt;= stepMs) break;
  schedule.push(cursor);
}
for (let i = 0; i &lt; schedule.length; i++) {
  const wait = tStepStart + schedule[i] - performance.now();
  if (wait &gt; 1) await new Promise((r) =&gt; setTimeout(r, wait));
  pending.push(sendOne(i % 5 === 0)); <span class="tok-comment">// 20% POST writes, 80% GET reads</span>
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-2-headroom/01-tang-tai-tung-bac-node-that.mjs</code></pre>

<p>Real single-run measurement on the authoring machine (macOS arm64, Node 26.8.1, ~71 seconds total for 7 × 10s steps — pass <code>STEP_MS=3000</code> if you want a quicker local preview; exact numbers differ slightly with OS timer jitter while the monotonic curve shape stays the same):</p>

<div class="out">=== DEMO 1: TANG TAI TUNG BAC (STEP-LOAD MO HINH MO, POISSON) TREN 1 NODE MO PHONG ===
Server: http://127.0.0.1:19841 (setTimeout + 6 khe, chung may loopback) | service_tb~28ms | tran ly thuyet~214 req/s
SLO muc tieu: p99 &lt;= 100ms va loi &lt; 0.5% | client_timeout=350ms | moi bac=10000ms

Bac RPS | OK/s  | Util% |  p50   |  p95   |  p99   | TimeO | Loi%  | L_tb  | Trang thai van hanh
--------+-------+-------+--------+--------+--------+-------+-------+-------+---------------------------
   50/s |  53.9 | 25.9% |  27.5ms |  44.4ms |  46.8ms |     0 |  0.0% |   1.5 | AN TOAN (dat SLO)
   90/s |  88.0 | 42.1% |  27.6ms |  42.6ms |  46.3ms |     0 |  0.0% |   2.4 | AN TOAN (dat SLO)
  125/s | 123.6 | 58.9% |  27.9ms |  44.6ms |  50.5ms |     0 |  0.0% |   3.6 | AN TOAN (dat SLO)
  150/s | 156.1 | 74.2% |  29.3ms |  51.1ms |  62.8ms |     0 |  0.0% |   4.9 | DAU GOI (knee — dat SLO)
  185/s | 177.0 | 83.9% |  34.6ms |  61.7ms |  78.2ms |     0 |  0.0% |   6.3 | DAU GOI (knee — dat SLO)
  215/s | 179.3 | 96.9% |  67.4ms | 337.9ms | 347.3ms |   271 | 12.7% |  29.2 | DIEM GAY (cliff / vo SLO)
  250/s |  68.0 | 99.5% | 327.4ms | 348.0ms | 349.4ms |  1750 | 71.3% |  79.2 | DIEM GAY (cliff / vo SLO)

--- KET LUAN NANG LUC 1 NODE MO PHONG CHO KE HOACH NANG LUC ---
Tran ly thuyet (slots / service_tb)     : ~214 req/s
Vung dau goi (knee, p99 bat dau cong)   : 150-185 req/s
Bac cao nhat con dat SLO (sat tran SLO) : 185 req/s (p99 &lt;= 100ms, loi &lt; 0.5%)
Moc dinh muc chon cho ke hoach (1 node) : 150 req/s (lay moc dau goi de chua bien an toan)
Moc vuot SLO / diem gay (cliff)         : 215 req/s
Ty le dinh muc / tran ly thuyet         : 70% (phan con lai KHONG dem vao nang luc dinh muc)</div>

<p>Read every transition in that 10s-per-step output carefully:</p>
<ul>
<li><strong>50 → 125 req/s (25.9% → 58.9% util):</strong> Nearly flat. <code>p50</code> sits at <code>27.5–27.9 ms</code>, <code>p99</code> stays calm at <code>46.3–50.5 ms</code>, and average concurrency <code>L_tb</code> rises linearly from <code>1.5</code> to <code>3.6</code>.</li>
<li><strong>150–185 req/s (74.2% → 83.9% util — The Knee Zone):</strong> Queueing visibly kicks in as <code>ρ / (1 − ρ)</code> climbs: <code>p99</code> bends steadily from <code>50.5 ms</code> up to <code>62.8 ms</code> (at 150/s) and <code>78.2 ms</code> (at 185/s), while <code>L_tb</code> grows to <code>6.3</code>. Both steps still meet the <code>100 ms</code> SLO with <code>0.0%</code> errors. <strong>Why do we lock ONE single rated anchor at <code>150 req/s</code> (70% of theoretical max) instead of <code>185 req/s</code>?</strong> Because <code>185 req/s</code> is already at <code>83.9%</code> utilization — just 30 req/s away from a cliff! Choosing the start of the knee (<code>150 req/s</code>) builds a deliberate safety cushion before latency shoots vertical.</li>
<li><strong>215 req/s (96.9% util — Breaking Point / Cliff):</strong> Crossing the theoretical ceiling sends queues sky-high: <code>p50</code> doubles to <code>67.4 ms</code>, <code>p95/p99</code> slam into the 350 ms client timeout (<code>337.9 / 347.3 ms</code>), <code>271</code> requests time out (<code>12.7%</code> errors), and <code>L_tb</code> surges nearly 5× to <code>29.2</code>. (Between 185/s and 215/s sits the thin SLO-violation band where <code>p99</code> crosses 100 ms even while errors are still 0% — you will see that exact row at <code>125/s</code> in Practice Exercise 1.)</li>
<li><strong>250 req/s (99.5% util — Deep Cliff / Retrograde Throughput):</strong> Look at column <code>OK/s</code>: good throughput <strong>collapses backward</strong> from <code>179.3/s</code> down to <code>68.0/s</code> while <code>1,750</code> requests time out (<code>71.3%</code> errors), <code>p50</code> shoots to <code>327.4 ms</code>, and <code>L_tb</code> explodes to <code>79.2</code>! That backward bend in good throughput is called <strong>retrograde throughput</strong> — once you pass the cliff, the server handles <em>fewer</em> users than it did at lower load because slots are wasted on requests whose clients already timed out (you will defend against this directly with load shedding in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</li>
</ul>

<p>When you run a step-load test against a real staging node using <code>k6</code> (installed on a separate load-generator machine; studied in depth in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>), use the <code>ramping-arrival-rate</code> executor so k6 drives an <em>open-loop</em> RPS schedule rather than fixed virtual users (this snippet does not execute here because <code>k6</code> is not installed on the authoring machine; the equivalent open-loop step behavior just ran in Demo 1 above):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-step-load.js (reference syntax — requires k6 installed locally; equivalent ran in Demo 1)</span>
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    step_open_loop: {
      executor: 'ramping-arrival-rate', <span class="tok-comment">// open-loop: fixed arrival rate regardless of server latency</span>
      startRate: 50,
      timeUnit: '1s',
      preAllocatedVUs: 100,
      maxVUs: 500,
      stages: [
        { target: 50, duration: '2m' },
        { target: 100, duration: '2m' },
        { target: 150, duration: '2m' },
        { target: 200, duration: '2m' },
        { target: 250, duration: '2m' },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(99)&lt;100'],  <span class="tok-comment">// fail test automatically when p99 crosses SLO</span>
    http_req_failed: ['rate&lt;0.005'],
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:19841/api/rooms', { timeout: '350ms' });
  check(res, { 'status is 200': (r) =&gt; r.status === 200 });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — rating a node by “max RPS before crash” instead of the knee inside SLO.</strong> In Demo 1, the node still delivered <code>179.3 OK/s</code> at the 215/s step — yet <code>p99</code> had already hit the <code>350 ms</code> timeout ceiling with <code>12.7%</code> errors, and adding just 35 more req/s collapsed good throughput backward to <code>68.0/s</code> (<code>71.3%</code> errors). Even rating at the upper edge of the knee (<code>185 req/s</code>, <code>83.9%</code> util) leaves barely 30 req/s before collapse; anchoring your capacity sheet at the knee start (<code>150 req/s</code>) keeps real cushion for microbursts and code regressions.</p></div>

<h3>2. Little’s Law in live operations: how latency multiplies connections even when traffic never changes</h3>

<p>Imagine an airport terminal with <code>12</code> boarding gates. Flights arrive steadily at <code>6 planes per hour</code>, and each plane spends <code>1 hour</code> at the gate boarding passengers. How many gates are occupied on average? <code>6 × 1 = 6 gates</code> — half the terminal is free, everything runs smoothly. Now suppose a baggage-scanner glitch slows boarding from <code>1 hour</code> to <code>3 hours</code> per plane, while the flight schedule stays <strong>unchanged</strong> at 6 planes per hour. Suddenly you need <code>6 × 3 = 18 gates</code>, but the terminal only has 12! Planes circle overhead burning fuel until they divert to another city — <em>not because more flights arrived, but because each plane stayed longer</em>.</p>

<p>That exact airport equation is <strong>Little’s Law</strong> (<code>L = λ × W</code>), and in daily production operations it explains the most bewildering class of outages: <strong>your traffic graph (<code>λ</code>) is completely flat, yet connection pools exhaust, open sockets spike, RAM climbs, and the whole API freezes.</strong> Because <code>L</code> (concurrent in-flight requests/connections) equals <code>λ</code> (arrival rate) multiplied by <code>W</code> (mean residence time in seconds), <strong>doubling downstream latency doubles open connections on every upstream tier automatically</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Traffic stays flat</span><span class="lz-d">Incoming load <code>λ = 110 req/s</code> has not grown at all — dashboards show “normal traffic”.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">DB slows down 8×</span><span class="lz-d">A missing index, lock wait, or autovacuum I/O contention stretches query time <code>W</code> from <code>20 ms</code> to <code>160 ms</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Concurrency multiplies</span><span class="lz-d">By Little’s Law, required slots jump from <code>110 × 0.02 = 2.2</code> to <code>110 × 0.16 = 17.6</code> — bursting past a <code>12</code>-slot pool!</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Queue snowballs L</span><span class="lz-d">Wait time adds onto <code>W</code>, pushing <code>L</code> from 17.6 to 60+ open sockets holding request buffers in Node RAM until timeouts cascade.</span></div>
</div>

<h4>Why operations engineers must also check Little’s Law against their own load-test tool</h4>
<p>Little’s Law is also your lie detector for load tests. In a <strong>closed-loop</strong> tool like ApacheBench (<code>ab -c 16</code>), the tool opens 16 workers and each worker waits for a response before sending the next request. That physically caps <code>L &lt;= 16</code>! Rearranging Little’s Law gives <code>λ = L / W &lt;= 16 / W</code>: the moment the server gets slow, <code>ab</code> politely slows down its own sending rate so the server never overflows! This distortion is famous in performance engineering as <strong>Coordinated Omission</strong> (the load generator coordinates with the slow server and omits all the requests real users would have sent during the stall).</p>

<h4>Demo 2 — Watching connections explode under flat traffic, then catching <code>ab</code> hiding the crash</h4>
<p>Run <code>chay/vhl-2-2-headroom/02-little-ket-noi-va-db-cham.mjs</code> on Node 22+ (no extra npm packages needed). For Part B, the script automatically locates the ApacheBench (<code>ab</code>) binary across operating systems (checking <code>AB_BIN</code>, <code>which ab</code> / <code>where ab</code>, then <code>/usr/sbin/ab</code> on macOS built-in and <code>/usr/bin/ab</code> on Linux via <code>sudo apt install apache2-utils</code> or <code>httpd-tools</code>; on Windows use WSL or set <code>AB_BIN</code>, otherwise Part B prints install guidance instead of failing with <code>ENOENT</code>). Part A holds incoming open-loop traffic strictly constant at <code>λ = 110 req/s</code> against a 12-slot server on <code>127.0.0.1:19842</code> while slowing downstream DB time from <code>20 ms → 50 ms → 95 ms → 160 ms</code>, comparing independently sampled concurrency <code>L_do_tb</code> against <code>L = λ × W_tb</code>. Part B then fires real <code>ab -k -n 240 -c 16</code> at the exact same broken <code>160 ms</code> server:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-2-headroom/02-little-ket-noi-va-db-cham.mjs (core excerpt)</span>
<span class="tok-comment">// Part A: keep open-loop lambda fixed at 110 req/s while slowing downstream W_db</span>
for (const dbMs of [20, 50, 95, 160]) {
  const r = await runOpenLoopCase(dbMs); <span class="tok-comment">// samples inFlightNow every 15ms &amp; computes lambda * W_avg</span>
}
<span class="tok-comment">// Part B: auto-detect ApacheBench &#96;ab&#96; (macOS /usr/sbin/ab, Linux /usr/bin/ab, or AB_BIN)</span>
const abBin = findAbBinary();
const { stdout: abOut } = await execFileAsync(
  abBin,
  ['-k', '-n', String(AB_REQUESTS), '-c', String(AB_CONCURRENCY), &#96;http://127.0.0.1:&#36;{PORT}/api/bookings&#96;],
  { encoding: 'utf8' },
);</code></pre>

<pre><code class="language-bash">node chay/vhl-2-2-headroom/02-little-ket-noi-va-db-cham.mjs</code></pre>

<p>Real single-run measurement on the authoring machine (macOS arm64, Node 26.8.1 + ApacheBench 2.3 — exact millisecond values will vary slightly on your machine):</p>

<div class="out">=== DEMO 2: DINH LUAT LITTLE TRONG VAN HANH — KET NOI PHINH KHI DB CHAM ===
Server: http://127.0.0.1:19842 | pool=12 khe | luu luong den CO DINH lambda=110 req/s (mo hinh MO)

--- PHAN A: GIU NGUYEN LAMBDA, TANG DO TRE HA NGUON (W_db) ---
W_db   | Can khe | OK/s  |  W_tb   |   p99   | L_do_tb | L=lam*W | L_dinh | TimeO | Ghi chu
-------+---------+-------+---------+---------+---------+---------+--------+-------+-------------------------
  20ms |     2.2 | 109.1 |  20.8ms |  22.0ms |     2.2 |     2.3 |      3 |     0 | On dinh (con du khe)
  50ms |     5.5 | 107.0 |  51.2ms |  53.3ms |     5.4 |     5.5 |      6 |     0 | On dinh (con du khe)
  95ms |    10.4 | 103.9 |  96.1ms |  97.6ms |    10.0 |    10.0 |     11 |     0 | Sat tran pool (nguy hiem)
 160ms |    17.6 |  56.1 | 464.3ms | 629.8ms |    37.1 |    35.8 |     64 |    45 | VUOT POOL -&gt; tran ket noi!

--- PHAN B: DOI CHIEU APACHEBENCH &#96;ab&#96; THAT (MO HINH DONG) TREN CUNG SERVER W_db=160ms ---
Lenh chay that (/usr/sbin/ab): ab -k -n 240 -c 16 http://127.0.0.1:19842/api/bookings
Ket qua ab: ok_rps=70.7/s | W_tb=226.5ms | p99=326ms | failed=0 | L_dinh=16
Kiem chung Little: L = lambda * W = 70.7 * 0.226s = 16.00 (khop sat -c 16!)
Bay Coordinated Omission: ab chi giu toi da 16 ket noi -&gt; tu ha toc do gui xuong 70.7/s nen failed=0,
trong khi ngoai doi nguoi dung van bam 110/s (Phan A dong 160ms) -&gt; hang doi no tung va timeout hang loat!</div>

<p>Look at how cleanly those two tables tell the whole operational story:</p>
<ul>
<li><strong>Part A proves Little’s Law on live sockets:</strong> At <code>20 ms</code>, <code>50 ms</code>, and <code>95 ms</code>, sampled concurrency <code>L_do_tb</code> (<code>2.2</code>, <code>5.4</code>, <code>10.0</code>) matches <code>L = λ × W_tb</code> (<code>2.3</code>, <code>5.5</code>, <code>10.0</code>) almost to the tenth. Notice that traffic <code>λ</code> never changed — yet slowing the database from 20 ms to 95 ms multiplied open connections nearly <strong>5×</strong>! At <code>160 ms</code>, required slots (<code>17.6</code>) exceeded the <code>12</code>-slot pool, so queue wait blew <code>W_tb</code> up to <code>464.3 ms</code>, peak open connections <code>L_dinh</code> shot to <code>64</code>, and <code>45</code> requests timed out.</li>
<li><strong>Part B catches <code>ab</code> in the act:</strong> On that exact same overloaded <code>160 ms</code> server, <code>ab -c 16</code> reported <code>failed=0</code>, <code>p99=326 ms</code>, and <code>L_dinh=16</code> — because <code>70.7 req/s × 0.2265 s = 16.00</code>! By throttling itself down to <code>70.7 req/s</code> instead of keeping up the real <code>110 req/s</code>, <code>ab</code> made a crashing server look completely error-free. Use <code>ab</code> for quick single-machine sanity checks, never as your sole proof of breaking point under open-loop peak traffic.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — plugging <code>p99</code> into Little’s Law or forgetting client keep-alive connections.</strong> Little’s Law holds strictly for the <strong>arithmetic mean</strong> <code>W_tb</code>, never for <code>p50</code> or <code>p99</code> (if you multiply <code>110 × 0.6298s</code> at the 160 ms row, you get <code>69.3</code> instead of the real mean <code>37.1</code>). Also remember a second distinction in nginx/Node: Little’s Law counts <em>active in-flight requests</em>, whereas idle HTTP Keep-Alive sockets stay open between clicks — so your OS file-descriptor limit (<code>ulimit -n</code>) and nginx <code>worker_connections</code> must cover <code>active L + idle keep-alive sockets</code>.</p></div>

<h3>3. How much headroom is enough? Operational taxes, numbers, and cost trade-offs</h3>

<p>Nobody fuels a car with the exact milliliters needed to reach the airport and prays for zero traffic lights — yet nobody straps five spare gas cans to a motorbike either. <strong>Headroom</strong> is the unused capacity between your planned peak load and your cluster’s SLO-compliant ceiling:</p>

<pre><code class="language-text">Headroom (%) = (Cluster_SLO_Capacity - Planned_Peak_Load) / Cluster_SLO_Capacity × 100%
             = 100% - Target_Utilization (%)</code></pre>

<p>Why can you never plan to run production at 85% or 90% of its SLO ceiling? Because real operations constantly levy <strong>five hidden capacity taxes</strong> on your fleet. If you forget them, your “15% spare capacity” evaporates before the first real surge even arrives:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Planned peak load</span><span class="lz-v">The baseline peak from your load forecast (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a>) — the actual user demand you expect.</span></div>
<div class="lz-layer"><span class="lz-k">2. Microburst tax (1s–10s spikes)</span><span class="lz-v">Even inside a steady peak hour, 10-second registration bursts can jump far above the hourly average (as measured in Lesson 2.1).</span></div>
<div class="lz-layer"><span class="lz-k">3. Deploy &amp; maintenance tax</span><span class="lz-v">Rolling deploys drain 1 node (or 20–25% of pods) at a time (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a>); backups, autovacuum, log rotation, and GC pauses steal CPU/I/O right during business hours.</span></div>
<div class="lz-layer"><span class="lz-k">4. Forecast error &amp; procurement lead time</span><span class="lz-v">Organic growth keeps compounding while you wait for budget approval, cloud quota increases, or physical hardware delivery.</span></div>
<div class="lz-layer"><span class="lz-k">5. Node / Zone failure tax (N+1, N+2)</span><span class="lz-v">Losing one machine (or an entire Availability Zone) immediately redistributes its share of traffic onto the survivors (Section 4 below).</span></div>
</div>

<h4>Headroom is NOT one universal number — starting heuristics by tier and scaling speed</h4>
<p>A common interview cliché is “always keep CPU at 50%.” In practice, headroom depends on <strong>how fast a tier can add capacity</strong> and <strong>how badly it hurts if it saturates</strong>. The table below lists <strong>starting reference heuristics</strong> — NOT fixed industry conventions; always calibrate and lock your real numbers from your own load measurements, scale-up time, and SLO:</p>

<table>
<thead>
<tr><th>Service tier / Workload</th><th>Reference peak target util (of SLO capacity)</th><th>Reference starting headroom</th><th>Why &amp; operational trade-off</th></tr>
</thead>
<tbody>
<tr><td><strong>Stateless API with fast autoscaling</strong> (Express/Next.js containers)</td><td><code>55% – 65%</code></td><td><code>35% – 45%</code></td><td>Buffer to absorb microbursts and keep p99 below the knee while new pods boot (2–5 min; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>). Keeping 70% headroom here wastes money.</td></tr>
<tr><td><strong>Stateless API with sudden spikes</strong> (flash sale, 08:00 registration)</td><td><code>40% – 50%</code> (pre-scaled before T-0)</td><td><code>50% – 60%</code></td><td>Autoscaling cannot react in 10 seconds, so headroom must absorb the initial wall before load shedding activates. Scale back down after the event to control bills.</td></tr>
<tr><td><strong>Stateful core</strong> (PostgreSQL Primary, Redis primary)</td><td><code>35% – 45%</code> (CPU, IOPS, RAM, connections)</td><td><code>55% – 65%</code></td><td>Cannot scale writes horizontally in minutes; vertical resize requires failover/restart; autovacuum and checkpoints need spare I/O. Running a DB primary at 80% is living on borrowed time.</td></tr>
<tr><td><strong>Async background workers</strong> (emails, reports, thumbnails)</td><td><code>75% – 85%</code></td><td><code>15% – 25%</code></td><td>Queues act as shock absorbers and latency SLO is measured in minutes rather than milliseconds — running hotter saves real money (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>).</td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Real lesson from <code>cuongthai.com</code> — headroom is NOT just CPU or RPS:</strong> On a single 6 GB RAM VPS running Next.js, Express, PostgreSQL, and Redis, CPU was often calm — yet running parallel Docker builds directly on that production VPS ate all remaining <strong>RAM headroom</strong> (triggering the Linux OOM killer, <code>Exited (137)</code>) and let Docker build cache swell by <code>7.6 GB</code> on the same disk as PostgreSQL until a deploy failed on 18/08/2026 with <code>no space left on device</code> (free disk dropped to <code>1.8 GB</code>). Moving Docker builds to a separate 12-core / 31 GB home machine and adding a weekly disk-cleanup cron job were pure <strong>headroom engineering</strong>: protecting RAM and disk headroom so production never collides with maintenance work.</p></div>

<h4>How to measure and alert on headroom in real production</h4>
<ul>
<li><strong>Track utilization across all five resources in parallel:</strong> Watch 1–5 minute peaks for CPU (including container CPU throttling), RAM working set vs. container limit, disk space and IOPS, network bandwidth, and connection pool usage (<code>active / max_connections</code>). Whichever resource hits its ceiling first defines the node’s real headroom.</li>
<li><strong>Plot <code>p99</code> against <code>RPS</code> on live traffic (plus <code>SLO-compliant RPS per vCPU</code>):</strong> A multi-week scatter plot of <code>p99</code> vs. <code>RPS</code> reveals exactly where the knee bends under real production workloads, while tracking <code>RPS per vCPU</code> across releases catches silent regressions early.</li>
<li><strong>Alert on remaining headroom from YOUR measured knee, not generic CPU rules:</strong> Fire capacity warnings when daily peak crosses a measured threshold (e.g., <code>&lt; 25%</code> headroom left below that service’s measured knee, or when trend projection hits the ceiling within your 30–60 day procurement/scaling lead time) rather than slapping a generic “CPU &gt; 80%” rule on every tier.</li>
<li><strong>Re-verify on live fleets via controlled single-node overload:</strong> On large clusters, teams periodically route a slightly higher traffic share onto one canary node during off-peak hours to re-measure its live knee safely without risking the whole fleet.</li>
</ul>

<h4>Demo 3 — Turning Lesson 2.1’s forecast + Demo 1’s knee into concrete node counts and monthly cost</h4>
<p>Run <code>chay/vhl-2-2-headroom/03-tinh-headroom-va-n-cong-k.mjs</code> on Node 22+ (no extra npm packages needed). It connects <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a>’s Fall registration forecast (<code>Planning = 177 req/s</code>, <code>Storm = 227 req/s</code>) and a 10× scale system (<code>1,800 req/s</code>) with Demo 1’s rated knee capacity (<code>NODE_SAFE_RPS = 150 req/s</code>) under an illustrative cost assumption of <code>$24/node/month</code>, comparing six provisioning strategies side by side. Note how two margins stack here: <code>150 req/s</code> is already the <em>SLO-compliant knee</em> (~70% of theoretical max), and applying <code>35% headroom</code> (<code>TARGET_UTIL = 0.65</code>) on top adds a second operational buffer specifically for microbursts and rolling deploys — if your traffic is smooth or you already baked burst margin into the <code>150</code> rating, you can safely raise <code>TARGET_UTIL</code> (smaller extra headroom) to trim fleet size:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-2-headroom/03-tinh-headroom-va-n-cong-k.mjs (core formulas)</span>
const nMin = Math.ceil(peakRps / NODE_SAFE_RPS);                 <span class="tok-comment">// zero redundancy</span>
const nHeadroom = Math.ceil(peakRps / (NODE_SAFE_RPS * TARGET_UTIL)); <span class="tok-comment">// e.g. 65% target =&gt; 35% headroom</span>
const nPlus1 = nMin + 1;                                         <span class="tok-comment">// pure N+1</span>
const nSafeNPlus1 = Math.max(nPlus1, nHeadroom);                 <span class="tok-comment">// satisfies BOTH headroom &amp; N+1</span>
const nPlus2 = nSafeNPlus1 + 1;                                  <span class="tok-comment">// survive deploy + 1 sudden crash</span>
const perZone = Math.ceil(peakRps / ((ZONES - 1) * NODE_SAFE_RPS));
const nAz = perZone * ZONES;                                     <span class="tok-comment">// Multi-AZ: survive losing 1 entire zone</span></code></pre>

<pre><code class="language-bash">node chay/vhl-2-2-headroom/03-tinh-headroom-va-n-cong-k.mjs</code></pre>

<p>Deterministic output on the authoring machine (macOS arm64, Node 26.8.1 — illustrative <code>$24/node/month</code> cost assumption; your machine produces identical numbers):</p>

<div class="out">=== DEMO 3: TINH KHOANG DU (HEADROOM), N+1, N+2 VA CHI PHI (GIA DINH MINH HOA) ===
Gia dinh: NODE_SAFE_RPS=150 req/s | TARGET_UTIL=65% (headroom 35%) | COST=$24/node/thang | ZONES=3

--- KICH BAN A — LabFlow Ke hoach (T09, Bai 2.1): Peak = 177 req/s | 1 node dat SLO = 150 req/s ---
Phuong an                    | Nodes | Mat | Util thuong | Headroom | Util khi mat | USD/th | Danh gia khi mat may
-----------------------------+-------+-----+-------------+----------+--------------+--------+--------------------------
1. N (khong du phong)        |     2 |   1 |       59.0% |    41.0% |       118.0% |    $48 | GAY p99 / SAP DAY CHUYEN
2. Chi tinh Headroom 35%     |     2 |   1 |       59.0% |    41.0% |       118.0% |    $48 | GAY p99 / SAP DAY CHUYEN
3. N+1 thuan (N_min + 1)     |     3 |   1 |       39.3% |    60.7% |        59.0% |    $72 | SONG KHOE (duoi dau goi)
4. Headroom + N+1 (khuyen)   |     3 |   1 |       39.3% |    60.7% |        59.0% |    $72 | SONG KHOE (duoi dau goi)
5. N+2 (deploy + 1 chet)     |     4 |   2 |       29.5% |    70.5% |        59.0% |    $96 | SONG KHOE (duoi dau goi)
6. Multi-AZ (3 AZ, mat 1 AZ) |     3 |   1 |       39.3% |    60.7% |        59.0% |    $72 | SONG KHOE (duoi dau goi)

--- KICH BAN B — LabFlow Bao (T09, Bai 2.1): Peak = 227 req/s | 1 node dat SLO = 150 req/s ---
Phuong an                    | Nodes | Mat | Util thuong | Headroom | Util khi mat | USD/th | Danh gia khi mat may
-----------------------------+-------+-----+-------------+----------+--------------+--------+--------------------------
1. N (khong du phong)        |     2 |   1 |       75.7% |    24.3% |       151.3% |    $48 | GAY p99 / SAP DAY CHUYEN
2. Chi tinh Headroom 35%     |     3 |   1 |       50.4% |    49.6% |        75.7% |    $72 | SONG KHOE (duoi dau goi)
3. N+1 thuan (N_min + 1)     |     3 |   1 |       50.4% |    49.6% |        75.7% |    $72 | SONG KHOE (duoi dau goi)
4. Headroom + N+1 (khuyen)   |     3 |   1 |       50.4% |    49.6% |        75.7% |    $72 | SONG KHOE (duoi dau goi)
5. N+2 (deploy + 1 chet)     |     4 |   2 |       37.8% |    62.2% |        75.7% |    $96 | SONG KHOE (duoi dau goi)
6. Multi-AZ (3 AZ, mat 1 AZ) |     3 |   1 |       50.4% |    49.6% |        75.7% |    $72 | SONG KHOE (duoi dau goi)

--- KICH BAN C — He thong co lon (10x tai): Peak = 1800 req/s | 1 node dat SLO = 150 req/s ---
Phuong an                    | Nodes | Mat | Util thuong | Headroom | Util khi mat | USD/th | Danh gia khi mat may
-----------------------------+-------+-----+-------------+----------+--------------+--------+--------------------------
1. N (khong du phong)        |    12 |   1 |      100.0% |     0.0% |       109.1% |   $288 | GAY p99 / SAP DAY CHUYEN
2. Chi tinh Headroom 35%     |    19 |   1 |       63.2% |    36.8% |        66.7% |   $456 | SONG KHOE (duoi dau goi)
3. N+1 thuan (N_min + 1)     |    13 |   1 |       92.3% |     7.7% |       100.0% |   $312 | SONG SAT NUT (p99 nhich)
4. Headroom + N+1 (khuyen)   |    19 |   1 |       63.2% |    36.8% |        66.7% |   $456 | SONG KHOE (duoi dau goi)
5. N+2 (deploy + 1 chet)     |    20 |   2 |       60.0% |    40.0% |        66.7% |   $480 | SONG KHOE (duoi dau goi)
6. Multi-AZ (3 AZ, mat 1 AZ) |    18 |   6 |       66.7% |    33.3% |       100.0% |   $432 | SONG SAT NUT (p99 nhich)

--- HIEU UNG QUY MO CUA N+1 ---
Cum N= 1 node -&gt; len N+1= 2 node: chi phi du phong +100.0%
Cum N= 2 node -&gt; len N+1= 3 node: chi phi du phong + 50.0%
Cum N= 4 node -&gt; len N+1= 5 node: chi phi du phong + 25.0%
Cum N=10 node -&gt; len N+1=11 node: chi phi du phong + 10.0%
Cum N=20 node -&gt; len N+1=21 node: chi phi du phong +  5.0%</div>

<p>Pause and appreciate two non-obvious insights jumping right out of Demo 3:</p>
<ul>
<li><strong>On a small cluster (Scenario A, 177 req/s), “35% headroom” alone STILL dies when 1 node fails!</strong> Two nodes run at <code>59.0%</code> util (<code>41.0%</code> headroom) — looks super healthy! Yet losing 1 of 2 nodes drops 50% of your fleet instantly, slamming the sole survivor to <code>118.0%</code> (past the cliff). That is why small fleets MUST take <code>max(N_headroom, N_min + 1)</code> = <strong>3 nodes</strong> (<code>$72/month</code>), which coincidentally survives both Scenario A and Scenario B (<code>75.7%</code> util when 1 node dies).</li>
<li><strong>On a large cluster (Scenario C, 1,800 req/s), pure <code>N+1</code> alone is NOT enough!</strong> Running <code>N+1 = 13</code> nodes means <code>92.3%</code> util on a normal day (only <code>7.7%</code> headroom — almost no space for microbursts!) and <code>100.0%</code> if one node fails. Here <strong>Headroom + N+1 = 19 nodes</strong> (<code>63.2%</code> normal, <code>66.7%</code> after losing 1 node) wins under the 35% extra-headroom policy — and adding one more node for <code>N+2</code> (<code>20 nodes</code>) adds only <code>+$24/month</code> (<code>+5.3%</code> over that 19-node baseline) while letting you safely deploy right through peak hour. (If your <code>150 req/s</code> rating already includes enough burst margin, try running the script with <code>TARGET_UTIL=0.80</code> to see a leaner baseline of <code>15 → 16</code> nodes.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — measuring headroom only on CPU while ignoring RAM, disk, and connection pools.</strong> A PostgreSQL primary can sit peacefully at 25% CPU while running at 92% of <code>max_connections</code> or 91% disk capacity — meaning its <em>real</em> headroom is less than 10%. Always define a node’s headroom as the <strong>minimum headroom across all five resources</strong> (CPU, RAM, disk space/IOPS, network bandwidth, and connection pool slots).</p></div>

<h3>4. N+1, N+2, Multi-AZ and cascading failure when a node dies at peak</h3>

<p>Picture a suspension bridge held by four steel cables, each carrying 85% of its breaking load. Suddenly one cable snaps. The remaining three cables immediately absorb <code>4 × 85% / 3 = 113%</code> of their breaking load — so the second cable snaps one second later, then the third, then the entire bridge drops into the river. In distributed systems, that domino collapse is called a <strong>cascading failure</strong> — and it is the exact reason capacity planning separates <strong>N</strong>, <strong>N+1</strong>, <strong>N+2</strong>, and <strong>N+1 Zone (Multi-AZ)</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">T = 0s</span><span class="lz-t">1 of 3 nodes crashes</span><span class="lz-d">OOM kill (<code>exit 137</code>), kernel panic, or bad deploy takes Node #3 offline during peak hour.</span></div>
<div class="lz-step"><span class="lz-k">T = 0.2s</span><span class="lz-t">LB redistributes 100% load</span><span class="lz-d">The 2 surviving nodes each absorb +50% more traffic, jumping from <code>79%</code> to <code>118%</code> of capacity.</span></div>
<div class="lz-step"><span class="lz-k">T = 1s</span><span class="lz-t">Queues explode &amp; timeouts fire</span><span class="lz-d">p99 blasts past client timeouts; users hit F5 and mobile apps retry, pushing real demand to 150%+.</span></div>
<div class="lz-step"><span class="lz-k">T = 5s</span><span class="lz-t">Health-check death spiral</span><span class="lz-d">If strict health checks time out on the overloaded survivors, the LB ejects them too — taking the entire site to 503!</span></div>
</div>

<h4>Choosing your redundancy level: a decision map</h4>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">N</span><div class="lz-nbody"><div class="lz-ntitle">Zero redundancy (dev, staging, hobby single-VPS)</div><div class="lz-nsub">Cheapest possible, but any crash or OS reboot causes immediate downtime. Acceptable only when a 5–15 minute outage is fine.</div></div></div>
<div class="lz-node"><span class="lz-badge">N+1</span><div class="lz-nbody"><div class="lz-ntitle">Single-node fault tolerance (standard production stateless APIs)</div><div class="lz-nsub">Cluster survives 1 unexpected node crash OR 1 node drained for a rolling deploy — but NOT both at the same time. Overhead shrinks with scale (<code>+50%</code> at N=2 down to <code>+5%</code> at N=20).</div></div></div>
<div class="lz-node"><span class="lz-badge">N+2</span><div class="lz-nbody"><div class="lz-ntitle">Maintenance + failure tolerance (mission-critical Tier-0 APIs)</div><div class="lz-nsub">Survives losing 1 node unexpectedly <em>while</em> another node is already drained for deploy, kernel patching, or host migration. Almost free on large clusters (Demo 3: 19 → 20 nodes = +5.3%).</div></div></div>
<div class="lz-node"><span class="lz-badge">N+1 AZ</span><div class="lz-nbody"><div class="lz-ntitle">Zone-level redundancy (Multi-AZ for 99.95%–99.99% SLOs)</div><div class="lz-nsub">Spread across 3 Availability Zones within one region so losing an entire AZ leaves 2 AZs handling 100% of planned peak (<code>+50%</code> minimum baseline overhead, max ~66.7% normal util per AZ). On only 2 AZs you must pay <code>2N</code> (<code>+100%</code> overhead, max 50% normal util). Note from Demo 3 Scenario C: minimum 3-AZ sizing (<code>18</code> nodes) lands the 2 surviving AZs right at <code>100%</code> of the rated knee (“surviving on the edge”), so large clusters still add extra margin on top to absorb microbursts or deploys while an AZ is down.</div></div></div>
</div>

<div class="callout warn"><p><strong>What about <code>N+1</code> for stateful databases (PostgreSQL primary)?</strong> You cannot put two writable PostgreSQL primaries behind a round-robin load balancer like stateless Express apps. For a database, <code>N+1</code> means a <strong>Primary + cross-AZ Standby</strong> kept in sync via streaming replication plus <strong>fenced failover</strong>: never <code>promote</code> the standby until the old primary is confirmed dead or isolated (fencing), otherwise two primaries accept writes simultaneously (split-brain). Unlike millisecond app failover, database failover always carries a real <strong>recovery time (RTO)</strong> and potential <strong>replication lag</strong> if using asynchronous replication — covered in detail in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Lesson 5.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Lesson 5.2</a>, and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-1-rpo-rto-quy-mo">Lesson 6.1</a>.</p></div>

<h4>Real-world proof &amp; the attacker’s angle</h4>
<ul>
<li><strong>Scaling each node’s capacity vs. blindly buying more nodes — Discord (2022–2023):</strong> According to Discord’s official engineering blog (March 2023), when storing trillions of messages they moved from <strong>177 Cassandra nodes</strong> down to <strong>72 ScyllaDB nodes</strong> and built <strong>Rust data services with request coalescing</strong> — slashing read p99 latency on older messages from <code>40–125 ms</code> down to <code>15 ms</code> and write p99 from <code>5–70 ms</code> down to <code>5 ms</code> (we study this migration in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Lesson 12.5</a>). Lesson for capacity planning: before multiplying servers to buy headroom, check whether optimizing slow queries, coalescing duplicate requests, or improving storage/service architecture raises one node’s safe capacity permanently.</li>
<li><strong>Single-region / single-AZ concentration risk — AWS <code>us-east-1</code> (07/12/2021 &amp; 19–20/10/2025):</strong> Official AWS event summaries document how automation/network/DNS failures inside one major region rippled across dependent services (EC2, NLB, Lambda, ECS/EKS) and overwhelmed remaining control planes (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Lesson 12.3</a>). That is why Tier-0 systems plan <code>N+1 AZ</code> across 3 AZs within a region (and for the highest tier, multi-region capacity) rather than trusting a single zone.</li>
<li><strong>The attacker’s angle (Application-layer resource exhaustion against expensive endpoints):</strong> An attacker does not need a gigantic botnet to trigger a cascading failure if they find one uncached expensive endpoint (like heavy search, PDF export, or password hashing) and aim just enough traffic to push one node past its breaking point. Once that node fails health checks and gets ejected, the load balancer pushes its traffic onto the remaining nodes, knocking them over like dominoes — turning a cheap Layer-7 attack into a total cluster blackout. <strong>Defense:</strong> keep <code>/healthz</code> lightweight (never run heavy DB queries inside the LB health check), enforce per-route edge rate limits on expensive endpoints (covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a> and to be studied further in <a href="/courses/ddos-protection">DDoS Protection</a>), shed excess in-flight load early with <code>503</code> before a node stalls, and configure a <em>max ejection percentage</em> on your load balancer so it refuses to eject the whole fleet at once.</li>
</ul>

<h4>Demo 4 — Killing a live server mid-peak: <code>N=3</code> cluster vs. <code>N+1=4</code> cluster behind a real load balancer</h4>
<p>Run <code>chay/vhl-2-2-headroom/04-mat-mot-may-giua-gio-cao-diem.mjs</code> on Node 22+ (zero external packages). It launches a real HTTP round-robin Load Balancer on <code>127.0.0.1:19843</code> proxying to independent backend HTTP servers on ports <code>19844..19848</code> (each rated at ~95 req/s theoretical max, <code>4 slots × 42 ms</code>) under <code>225 req/s</code> open-loop Poisson peak traffic with SLO <code>p99 &lt;= 140 ms</code>. At <code>t = 1.4 s</code> — right in the middle of peak — the script <strong>abruptly kills one backend node</strong> (destroying all its TCP sockets like a sudden power cut or OOM <code>exit 137</code>). Watch Scenario A (<code>N = 3 → 2</code>) vs. Scenario B (<code>N+1 = 4 → 3</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-2-headroom/04-mat-mot-may-giua-gio-cao-diem.mjs (core excerpt)</span>
<span class="tok-comment">// At t = PHASE_BEFORE_MS (1.4s), kill the last backend node abruptly mid-peak:</span>
if (!killed &amp;&amp; elapsed &gt;= PHASE_BEFORE_MS) {
  killed = true;
  backends[backends.length - 1].killAbruptly(); <span class="tok-comment">// destroys all active sockets like OOM / power loss</span>
}
<span class="tok-comment">// Load balancer detects backend error, ejects the dead port, and shifts 100% load to survivors:</span>
proxyReq.on('error', () =&gt; {
  unhealthy.add(target.port);
  if (!res.headersSent) { res.writeHead(502); res.end('backend died'); }
});</code></pre>

<pre><code class="language-bash">node chay/vhl-2-2-headroom/04-mat-mot-may-giua-gio-cao-diem.mjs</code></pre>

<p>Real single-run measurement on the authoring machine (macOS arm64, Node 26.8.1 — exact counts vary slightly per run, while the contrast between Scenario A and B is unmistakable):</p>

<div class="out">=== DEMO 4: MAT 1 MAY GIUA GIO CAO DIEM — CUM N=3 VS CUM N+1=4 (SERVER THAT) ===
Tai dinh mo hinh MO (Poisson): 225 req/s | 1 node: 4 khe x 42ms (tran ly thuyet ~95 req/s) | SLO p99 &lt;= 140ms

--- KICH BAN A: Cum N = 3 node (khong co du phong N+1) ---
Pha TRUOC khi mat (3 node, util ly thuyet 79%): OK=326/329 (SLI 99.1%) | p50=43.6ms | p99=65.8ms | 502=3 | TimeO=0 | Err=0
Pha SAU khi mat   (2 node, util ly thuyet 118%): OK=337/490 (SLI 68.8%) | p50=186.9ms | p99=346.4ms | 502=0 | TimeO=76 | Err=77
Ket luan: VO SLO / QUA TAI DAY CHUYEN (thieu du phong N+1)

--- KICH BAN B: Cum N+1 = 4 node (co du phong chiu mat 1 may) ---
Pha TRUOC khi mat (4 node, util ly thuyet 59%): OK=305/307 (SLI 99.3%) | p50=43.0ms | p99=45.2ms | 502=2 | TimeO=0 | Err=0
Pha SAU khi mat   (3 node, util ly thuyet 79%): OK=503/503 (SLI 100.0%) | p50=43.4ms | p99=60.8ms | 502=0 | TimeO=0 | Err=0
Ket luan: SONG SOT DAT SLO (mat 1 may khong gay su co lon)</div>

<p>Study those four lines — they are worth a thousand slides:</p>
<ul>
<li>Notice the tiny <code>502=3</code> (Scenario A) and <code>502=2</code> (Scenario B) in the BEFORE phase: those are the exact 2–3 in-flight requests sitting on the dying node at the millisecond power vanished. Even in a healthy <code>N+1</code> cluster, an unannounced crash drops the requests currently inside that dead box (whereas a planned graceful deploy drains them cleanly first — see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a>).</li>
<li><strong>In Scenario A (<code>N = 3 → 2</code>):</strong> Losing one node pushes the two survivors from <code>79%</code> straight to <code>118%</code>. Good responses collapse to <code>SLI = 68.8%</code> (<code>337/490</code>), <code>p50</code> quadruples to <code>186.9 ms</code>, <code>p99</code> blasts past the <code>140 ms</code> SLO to <code>346.4 ms</code>, and <code>153</code> requests fail (<code>76</code> timeouts + <code>77</code> connection/proxy errors).</li>
<li><strong>In Scenario B (<code>N+1 = 4 → 3</code>):</strong> Losing one node moves the three survivors from <code>59%</code> to <code>79%</code> — still below the breaking point. Every single request after failover succeeds (<code>503/503</code>, <code>SLI = 100.0%</code>), <code>p50</code> stays flat at <code>43.4 ms</code>, and <code>p99</code> rises gently from <code>45.2 ms</code> to <code>60.8 ms</code> — well inside the <code>140 ms</code> SLO! The users never even notice a machine died.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — building <code>N+1</code> stateless app servers while leaving a single-node database bottleneck behind them.</strong> Adding a 4th Express container increases HTTP capacity, but if every Express container opens <code>connection_limit = 30</code> against one PostgreSQL primary whose <code>max_connections = 100</code> (real app slots = <code>100 − 3 = 97</code> after subtracting default <code>superuser_reserved_connections = 3</code>), scaling from 3 to 4 nodes (<code>120 &gt; 97</code>) causes PostgreSQL to reject new connections (<code>FATAL: sorry, too many clients already</code>) — preventing new app nodes from coming up and triggering waves of failed requests (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Lesson 5.3</a>)! Every tier in the request path — LB, app, cache, connection pooler, DB primary/standby — needs its own capacity measurement and redundancy plan.</p></div>

<h3>How companies do this in practice</h3>
<ul>
<li><strong>Quarterly Capacity Certification (Re-measure after major releases):</strong> A node’s capacity is not a permanent constant. Upgrading Node.js, adding an ORM middleware, turning on verbose JSON logging, or shipping one unindexed query can quietly cut one node’s safe RPS substantially (for example by 20–40%, as you will reproduce in Practice Exercise 1). Teams re-run automated open-loop step-load tests before major events and track <em>RPS per vCPU at SLO</em> as a release trend (to be explored further in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> and <a href="/courses/kubernetes">Kubernetes</a>).</li>
<li><strong>Living Capacity Model spreadsheet/code:</strong> Every Tier-0 service maintains a version-controlled capacity formula connecting <em>Forecast peak (Lesson 2.1) ÷ Rated knee per node (Lesson 2.2) × Headroom &amp; N+k policy</em> directly to monthly cloud budget (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>).</li>
<li><strong>Tiered redundancy standards written in policy:</strong> Tier-0 (login, checkout, LabFlow booking) mandates at least <code>N+2</code> or <code>N+1 AZ</code> across 3 AZs within one region; Tier-1 mandates <code>N+1</code>; Tier-2 internal admin tools stay at <code>N</code> to save cost.</li>
<li><strong>Prove N+1 with planned kill drills (not on paper):</strong> Teams periodically drain or terminate one production node (or an entire AZ in chaos game days, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Lesson 11.1</a>) during moderate traffic to verify that load balancers redistribute cleanly and survivors stay inside SLO.</li>
</ul>

<h3>🧯 If it breaks during peak hour</h3>
<p><strong>Scenario — 08:05 AM on LabFlow registration day (matching Demo 3 Scenario A):</strong> You deployed <code>2</code> Express backend nodes (rated <code>150 req/s</code> knee each) for the <code>177 req/s</code> Planning peak — <code>59.0%</code> utilization per node (<code>41.0%</code> headroom looked comfortable!). Suddenly Node #2 dies with OOM <code>Exited (137)</code> after an unexpected memory spike. The load balancer shifts all <code>177 req/s</code> onto the single surviving node (Node #1), slamming it from <code>59.0%</code> straight to <code>118.0%</code> of its rated knee; under 10-second microbursts it crosses the cliff, <code>p99</code> shoots well past the <code>100 ms</code> SLO, and timeouts start firing. Exact action order:</p>
<ol>
<li><strong>Stop the bleeding and protect the surviving node first (min 0–2):</strong> Check the load balancer’s health-check threshold so it does <em>not</em> eject Node #1 while it is slow (avoid a total 503 blackout). Confirm early load shedding (<code>503 + Retry-After</code>) and edge rate limits are active so Node #1 serves steady 200 OKs within its safe rate instead of timing out 100% of users (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</li>
<li><strong>Shed non-critical features immediately (min 2–3):</strong> Flip kill switches on Tier-2 endpoints (analytics, CSV export, AI assistant) to immediately free CPU, RAM, and PostgreSQL connection slots for core login and booking.</li>
<li><strong>Restore capacity safely without triggering a DB connection storm (min 3–6):</strong> Bring up replacement Node #2 — and add a 3rd node (Node #3) to reach proper <code>N+1</code> — with verified <code>connection_limit</code> so <code>nodes × pool &lt; max_connections − 3</code> (leaving room for PostgreSQL’s default <code>superuser_reserved_connections</code>). Wait for readiness checks and warm-up before sending full traffic.</li>
<li><strong>Verify downstream latency using Little’s Law (min 5–8):</strong> If <code>p99</code> stays high even after Nodes #2 and #3 join, inspect <code>in-flight L</code> and PostgreSQL slow queries/locks — a slow database query may have inflated <code>L = λ × W</code> and triggered Node #2’s OOM in the first place!</li>
<li><strong>Preserve evidence &amp; upgrade the capacity plan (after recovery):</strong> Save Node #2’s container exit logs/metrics before recycling, re-run Demo 1’s step-load on the current build, and promote peak-day provisioning from 2 nodes to at least <code>N+1 = 3</code> (or <code>N+2 = 4</code>) with strict memory limits.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] “Our load test showed one Node.js server maxed out at 214 req/s before crashing. Can I size a 400 req/s service with 2 servers?”</strong>
  <ul>
  <li><em>Concise model answer:</em> No, for three reasons. First, <code>214 req/s</code> is the saturation ceiling where <code>p99</code> has already blown past the SLO — real rated capacity per node is the <em>knee</em> (e.g., <code>150 req/s</code> in Demo 1, ~70% of theoretical max). Second, you need operational headroom for 10-second microbursts, GC, and deploys. Third, with only 2 nodes (no <code>N+1</code>), losing 1 machine dumps 100% of traffic onto the sole survivor and crashes the service immediately.</li>
  <li><em>Follow-up “why?”:</em> “Why not just wait until HTTP 5xx errors appear to call that the node’s capacity?” (Answer: Because queueing wait grows as <code>ρ / (1 − ρ)</code>, <code>p99</code> crosses your latency SLO while error rate is still 0% — as you see at 125 req/s in Practice Exercise 1; by the time timeouts start at 215 req/s in Demo 1, you are already past the cliff where good throughput drops backward.)</li>
  <li><em>Common mistake:</em> Treating theoretical max throughput (or CPU 100%) as usable production capacity.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 years] “Our traffic graph is totally flat at 110 req/s, yet open connections on our Express servers suddenly jumped 5× and the API started timing out. How is that possible?”</strong>
  <ul>
  <li><em>Concise model answer:</em> By Little’s Law (<code>L = λ × W</code>), concurrent in-flight connections <code>L</code> grow linearly with latency <code>W</code> even when arrival rate <code>λ</code> does not budge. If a downstream dependency (a slow SQL query, table lock, or external API) slows from 20 ms to 100–160 ms, required slots jump 5×–8×, exhausting the connection pool and causing queueing wait to snowball <code>L</code> further (exactly as Demo 2 Part A proved).</li>
  <li><em>Follow-up “why?”:</em> “The developer ran <code>ab -c 16</code> against staging and saw 0 failed requests — why did staging miss this?” (Answer: Coordinated Omission — closed-loop <code>ab -c 16</code> caps <code>L &lt;= 16</code>, so when the server slows down, <code>ab</code> automatically lowers its own sending rate <code>λ = 16 / W</code> instead of sustaining 110 req/s like real users.)</li>
  <li><em>Common mistake:</em> Blaming “a hidden DDoS” or blindly increasing Node <code>maxSockets</code> without checking downstream latency <code>W</code>.</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 years] “Our 2-node cluster currently runs at 59% utilization at peak (41% headroom). Isn’t 41% headroom plenty?”</strong>
  <ul>
  <li><em>Concise model answer:</em> No, because headroom percentage hides cluster-size granularity. On a 2-node cluster, losing 1 node destroys 50% of total capacity at once — pushing the remaining node to <code>2 × 59% = 118%</code> (Demo 3 Scenario A), which triggers p99 collapse and cascading timeouts. On small clusters you must satisfy <code>max(N_headroom, N_min + 1)</code> — here 3 nodes — not just a target utilization percentage.</li>
  <li><em>Follow-up “why?”:</em> “What about on a 12-node cluster — is pure <code>N+1</code> (13 nodes) enough?” (Answer: Still no! 13 nodes run at 92.3% util normally and 100% after losing 1 node, leaving almost zero headroom for microbursts or rolling deploys; you need <code>max(N_headroom, N_min + 1)</code> — 19 nodes at 35% headroom.)</li>
  <li><em>Common mistake:</em> Memorizing a single rule (“50% CPU” or “always N+1”) without checking both failure redistribution and normal headroom.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ years] “How would you design capacity and redundancy for a Tier-0 booking API across Availability Zones so it survives a full AZ outage without doubling the infrastructure bill?”</strong>
  <ul>
  <li><em>Concise model answer:</em> First, deploy across <strong>3 AZs</strong> instead of 2: losing 1 of 3 AZs removes 33% of capacity (requiring <code>+50%</code> baseline overhead, ~66% max peak util per AZ), whereas 2 AZs require <code>2N</code> (<code>+100%</code> overhead, doubling the bill). Second, separate stateful writes (PostgreSQL primary with multi-AZ standby + measured failover RTO) from stateless APIs, and ensure DB <code>max_connections</code> and PgBouncer handle the surviving AZs’ pool count. Third, pair capacity with pre-scaling before known events, strict per-node load shedding (<code>503</code>), and regular AZ-drain game days so failover is proven rather than assumed.</li>
  <li><em>Follow-up “why?”:</em> “How do you stop a slow node from causing the load balancer to eject every remaining healthy node?” (Answer: Keep health checks decoupled from heavy DB queries, shed overload fast so survivors respond briskly, and set a max-ejection ceiling / panic threshold on the load balancer.)</li>
  <li><em>Common mistake:</em> Designing 3-AZ stateless pods while keeping a single-AZ database or skipping cross-AZ failover drills.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>See how one slow release cuts a node’s rated capacity sharply (Demo 1):</strong> Run <code>BASE_SERVICE_MS=42 node chay/vhl-2-2-headroom/01-tang-tai-tung-bac-node-that.mjs</code> (Node 22+, no extra npm packages; pass <code>STEP_MS=3000</code> if you want a faster run, or keep the 10s default for low noise). Watch theoretical max drop from <code>~214</code> to <code>~143 req/s</code> while <strong>rated capacity collapses from <code>150</code> down to <code>90 req/s</code></strong> (highest SLO-compliant step drops from <code>185</code> to <code>90 req/s</code>), <code>p99</code> crosses the <code>100 ms</code> SLO at <code>125 req/s</code> even with <code>0.0%</code> errors, and at the old rated knee (<code>150 req/s</code>) timeouts already explode above <code>60%</code>.</li>
<li><strong>Trigger Little’s Law pool overflow earlier by raising fixed traffic (Demo 2):</strong> Run <code>TARGET_RPS=160 node chay/vhl-2-2-headroom/02-little-ket-noi-va-db-cham.mjs</code> (requires <code>ab</code> on PATH for Part B: built-in on macOS; <code>sudo apt install apache2-utils</code> on Linux; WSL or <code>AB_BIN</code> on Windows). Notice that at <code>W_db = 95 ms</code>, required slots already hit <code>15.2 &gt; 12</code> so <code>p99</code> jumps near <code>~490 ms</code> (<code>L_dinh &gt; 55</code>), and at <code>160 ms</code> timeouts pass <code>150</code> — yet Part B’s <code>ab -c 16</code> still reports <code>failed=0</code>!</li>
<li><strong>Compare 2-AZ (<code>2N</code>) vs. 3-AZ cost when one node gets slower (Demo 3):</strong> Run <code>NODE_SAFE_RPS=110 COST_PER_NODE=30 ZONES=2 node chay/vhl-2-2-headroom/03-tinh-headroom-va-n-cong-k.mjs</code>. Verify that for Scenario B (<code>227 req/s</code>), 2-AZ survival requires <code>6 nodes</code> (<code>$180/month</code> — double the cost of bare <code>N = 3</code> at <code>$90</code>), and for Scenario C (<code>1,800 req/s</code>) 2-AZ jumps to <code>34 nodes</code> (<code>$1,020/month</code>).</li>
<li><strong>Push the live cluster harder until even <code>N+1 = 4</code> approaches its SLO edge (Demo 4):</strong> Run <code>PEAK_RPS=265 node chay/vhl-2-2-headroom/04-mat-mot-may-giua-gio-cao-diem.mjs</code>. Compare Scenario A (<code>N = 3 → 2</code>, util <code>139%</code>, SLI crashes below <code>45%</code>) against Scenario B (<code>N+1 = 4 → 3</code>, util <code>93%</code>, SLI stays near <code>100%</code> yet <code>p99</code> more than doubles toward the <code>140 ms</code> SLO) — showing visually when it is time to step up from <code>N+1</code> to <code>N+2</code> or add a node.</li>
</ol>
<p><strong>Done when:</strong> You have run all four variants locally, observed rated capacity drop from <code>150</code> to <code>90 req/s</code> (with <code>125/s</code> breaching 100 ms SLO at 0% error) in Exercise 1, confirmed <code>W_db=95ms</code> breaks the 12-slot pool while <code>ab</code> reports <code>failed=0</code> in Exercise 2, verified the exact 2-AZ <code>6 nodes / $180</code> and <code>34 nodes / $1020</code> totals in Exercise 3, and confirmed Scenario A crashes below <code>50%</code> SLI while Scenario B holds <code>&gt;= 98%</code> SLI with visibly rising <code>p99</code> in Exercise 4.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SLO-Compliant Capacity</span><span class="v">The highest steady request rate one node (or cluster) can serve while keeping both p99 latency and error rate inside the SLO — always lower than raw max RPS.</span></div>
<div class="kv"><span class="k">Knee of the Curve</span><span class="v">The load zone (~65–80% util) where queueing begins and p99 curves upward; the safest rating anchor for capacity planning.</span></div>
<div class="kv"><span class="k">Breaking Point (Cliff)</span><span class="v">The saturation point where queues grow unbounded, timeouts surge, and good throughput bends backward (retrograde throughput).</span></div>
<div class="kv"><span class="k">Little’s Law (L = λ × W)</span><span class="v">Mean in-flight concurrency equals throughput times mean residence time; proves slower downstream latency multiplies open connections even at flat traffic.</span></div>
<div class="kv"><span class="k">Coordinated Omission</span><span class="v">A closed-loop load-test distortion (e.g., <code>ab -c</code>) where the test tool slows down when the server slows down, hiding real queue explosions.</span></div>
<div class="kv"><span class="k">Headroom</span><span class="v">Deliberate spare capacity between planned peak load and SLO ceiling to absorb microbursts, deploys, maintenance, growth, and failures.</span></div>
<div class="kv"><span class="k">N+1 / N+2 Redundancy</span><span class="v">Provisioning 1 (or 2) extra nodes beyond peak demand so the cluster stays inside SLO during a sudden node crash (or crash + simultaneous deploy).</span></div>
<div class="kv"><span class="k">Cascading Failure</span><span class="v">Domino collapse where losing one node overloads survivors, triggering retries and health-check ejections until the entire cluster goes down.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never size servers from “max RPS before crash”: because queueing wait grows as <code>ρ / (1 − ρ)</code>, measure each node with an <strong>open-loop Poisson step-load test</strong> (using long enough steps, e.g., ≥10 s, and a separate load generator in real staging) and anchor planning at the <strong>knee</strong> (Demo 1: ~214 req/s theoretical max, 150–185 req/s knee zone, 150 req/s rated anchor, 215 req/s cliff, 250 req/s deep retrograde drop to 68 OK/s).</li>
<li>In live operations, <strong>Little’s Law (<code>L = λ × W</code>)</strong> warns that a slower database multiplies concurrent connections and overflows pools even when incoming traffic never rises (Demo 2 Part A) — and exposes <strong>Coordinated Omission</strong> in closed-loop tools like <code>ab -c</code> (Demo 2 Part B).</li>
<li><strong>Headroom</strong> has no universal percentage: use tier-based ranges only as starting heuristics (calibrated from your own load measurements, scale-up speed, and SLO), and monitor headroom across <em>all five resources</em> (CPU, RAM, disk, network, connections — as <code>cuongthai.com</code>’s OOM and disk-full incidents proved).</li>
<li>Small clusters need <code>max(N_headroom, N_min + 1)</code> because 41% headroom on 2 nodes still collapses to 118% if 1 node dies; large clusters need <code>Headroom + N+1</code> (or <code>N+2</code> for tiny extra cost) because pure <code>N+1</code> leaves too little microburst margin (Demo 3).</li>
<li>Live failover testing (Demo 4) proved the difference between a cliff and calm operations: killing 1 node mid-peak crashed an <code>N=3</code> cluster to <code>68.8%</code> SLI and <code>346.4 ms</code> p99, while <code>N+1=4</code> held <code>100.0%</code> SLI and <code>60.8 ms</code> p99.</li>
<li>Next in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>, you will see how to keep headroom dynamic without paying for peak servers 24/7 — by designing autoscaling with the right signals, warm-up times, caps, and scheduled pre-scaling before events.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Handling Overload &amp; Addressing Cascading Failures</span><span class="lc-sub">Read the official SRE chapters on overload cliffs, cascading failures, and capacity planning principles.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Official guidance on multi-AZ fault isolation, N+1/static stability, and sizing capacity for failure.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Deep operational essays by AWS principal engineers on load shedding, static stability, and avoiding cascading overload.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">ApacheBench (ab) Official Documentation</span><span class="lc-sub">Reference for <code>-n</code>, <code>-c</code>, <code>-k</code> flags and understanding why fixed concurrency makes <code>ab</code> a closed-loop benchmark tool.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Grafana k6 Official Documentation</span><span class="lc-sub">Reference for open-loop <code>ramping-arrival-rate</code> executors and SLO thresholds in staging load tests.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world proof of improving per-node capacity: shrinking 177 Cassandra nodes to 72 ScyllaDB nodes while cutting p99 latency dramatically.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Kế hoạch năng lực, Khoảng dư &amp; Dự phòng N+1</span>
<h2>Đo năng lực thật của một node, chọn khoảng dư (headroom), và sống sót khi mất một máy giữa giờ cao điểm bằng N+1, N+2</h2>
<p class="lead">Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a>, bạn đã biến access log thô thành dải dự báo 3 kịch bản cho LabFlow (<code>Cơ sở 141,8</code>, <code>Kế hoạch 177,2</code> và <code>Bão 226,8 req/s</code>). Nhưng chỉ có con số dự báo thì bạn vẫn chưa biết phải thuê bao nhiêu máy cho tới khi trả lời vế còn lại của phương trình: <strong>MỘT node chịu được bao nhiêu request/giây mà p99 vẫn nằm trong SLO — và chuyện gì xảy ra nếu một máy lăn ra chết đúng giữa giờ cao điểm?</strong> Trong bài này, bạn sẽ tăng tải từng bậc theo mô hình mở (Poisson) lên một node mô phỏng <code>node:http</code> để chỉ mặt 3 mốc Đầu gối, Trần SLO và Điểm gãy; dùng Định luật Little chứng minh vì sao DB chậm làm nổ số kết nối dù lưu lượng không đổi (và bắt quả tang công cụ <code>ab</code> mô hình đóng che giấu sự cố); tính toán khoảng dư và cỡ cụm <code>N+1 / N+2 / Multi-AZ</code> kèm đánh đổi chi phí; rồi tự tay giết chết một node đang chạy sau load balancer thật giữa giờ cao điểm để thấy tận mắt cụm <code>N=3</code> sụp đổ còn cụm <code>N+1=4</code> vẫn xanh mượt.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API &amp; System Design — 8.2 Đo API của bạn</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">System Design — 1.2 Tìm nút thắt</a>: bạn đã biết đo tải một endpoint tránh bẫy 429 nhanh giả, gỡ lỗi chặn event loop (<code>scryptSync</code>), nắm công thức Định luật Little ở mức khái niệm và đọc dấu vân tay 5 loại nút thắt (CPU, RAM, đĩa, mạng, kết nối). Bài này không giảng lại phần nền đó mà đi thẳng vào <strong>kỹ thuật vận hành lập kế hoạch năng lực (capacity engineering)</strong>: đo năng lực <em>đạt SLO</em> của một node bằng bài thử tăng tải từng bậc mô hình mở, dùng Định luật Little chốt trần kết nối khi hạ nguồn chậm đi, tính khoảng dư (headroom) theo từng tầng, và chứng minh sức chịu đựng <code>N+1 / N+2</code> trên cụm nhiều máy chạy thật.</p></div>

<h3>1. Tăng tải từng bậc tới khi p99 gãy: Đầu gối (Knee), Trần SLO và Điểm gãy (Breaking Point) trên một node mô phỏng</h3>

<p>Hãy tưởng tượng bạn là kỹ sư thử tải một cây cầu vượt trước ngày thông xe — hoặc đo tải trọng cất cánh an toàn của một chiếc máy bay ở sân bay. Không ai chất xe tải lên cầu cho tới khi cầu sập rồi mới cắm biển “tải trọng tối đa 99 tấn”. Người ta tăng tải từng bậc một, đo độ võng của mặt cầu ở từng bậc rồi sơn 3 vạch cực rõ: <strong>vùng khai thác thoải mái</strong>, <strong>vạch vàng cảnh báo</strong> khi độ võng bắt đầu tăng nhanh, và <strong>điểm gãy kết cấu</strong> nơi mọi thứ đổ sập không cứu kịp. Một máy chủ (node) backend trên production tuân theo đúng quy luật vật lý đó.</p>

<p>Người mới gần như luôn mắc một sai lầm kinh điển khi sếp hỏi “một container Express chịu được bao nhiêu RPS?” Họ bắn tải kịch kim tới lúc CPU chạm 100% hoặc tiến trình sắp treo, chép con số thông lượng cao nhất trên màn hình (ví dụ <code>214 req/s</code>) rồi điền thẳng vào bảng Excel mua server. <strong>Con số đó vô dụng cho kế hoạch năng lực.</strong> Tới lúc một node chạm trần thông lượng, hàng đợi bên trong đã phình to, độ trễ đuôi <code>p99</code> đã vỡ tan SLO (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>) và sinh viên đang bấm F5 điên cuồng. Con số duy nhất có giá trị trong vận hành là <strong>năng lực đạt SLO (SLO-compliant capacity)</strong>: tốc độ đến ổn định cao nhất mà tại đó <em>đồng thời</em> <code>độ trễ p99 &lt;= ngưỡng SLO</code> và <code>tỉ lệ lỗi &lt; ngưỡng cho phép</code> dưới lưu lượng ngẫu nhiên thật.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Vùng 1 · Vùng tuyến tính (~0–65% tải)</span><span class="lz-v">Lưu lượng tăng bao nhiêu, thông lượng tăng bấy nhiêu; thời gian xếp hàng gần như bằng 0 và <code>p99</code> nằm phẳng sát thời gian xử lý thuần.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng 2 · Đầu gối — Knee (~65–80% tải)</span><span class="lz-v">Các cụm request Poisson ngẫu nhiên bắt đầu tạo hàng đợi nhỏ. <code>p99</code> bắt đầu bẻ cong đi lên dù <code>p50</code> vẫn trông rất hiền. <strong>Đây là mốc neo an toàn nhất để định mức cho 1 node.</strong></span></div>
<div class="lz-layer"><span class="lz-k">Vùng 3 · Vượt SLO (~80–95% tải)</span><span class="lz-v">Thông lượng vẫn nhích thêm được chút ít và lỗi timeout có thể vẫn bằng 0 — nhưng <code>p99</code> đã xuyên thủng trần SLO, đốt ngân sách lỗi từng giây.</span></div>
<div class="lz-layer"><span class="lz-k">Vùng 4 · Điểm gãy — Breaking Point / Cliff (&gt;= 95–100% tải)</span><span class="lz-v">Tốc độ đến vượt trần phục vụ. Hàng đợi phình không đáy, timeout nổ hàng loạt, và <strong>thông lượng thành công tụt ngược trở lại</strong> vì khe xử lý bị tốn cho những request mà client đã bỏ cuộc.</span></div>
</div>

<h4>Vì sao độ trễ bẻ cong gắt quanh 65–80% tải? Quy luật hàng đợi <code>ρ / (1 − ρ)</code></h4>
<p>Hãy tưởng tượng một quán cà phê chỉ có <strong>một quầy pha chế</strong>, trung bình pha xong 1 ly mỗi phút, còn khách bước vào vào những thời điểm ngẫu nhiên. Ngay cả khi lượng khách trung bình thấp hơn 1 người/phút (mức sử dụng <code>ρ &lt; 1</code>), vẫn luôn có những lúc 2–3 khách ập vào liền nhau. Theo lý thuyết hàng đợi, thời gian chờ trung bình tỉ lệ với <code>ρ / (1 − ρ)</code>: khi quầy còn rảnh nhiều, barista kịp dọn sạch cụm khách trước khi cụm tiếp theo tới; còn khi <code>ρ → 1</code>, khoảng rảnh để “gỡ nợ” biến mất nên cụm sau cứ đè thẳng lên đuôi hàng đợi của cụm trước. Chính tính phi tuyến này khiến đầu gối đường cong luôn nằm quanh vùng <code>65–80%</code> tải — và giải thích vì sao <strong>khoảng dư (headroom) không bao giờ có thể bằng 0%</strong> nếu bạn cần giữ <code>p99</code>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">ρ = 50%</span><span class="lz-t">Hệ số chờ ≈ 1×</span><span class="lz-d"><code>0,50 / 0,50 = 1</code>. Còn nhiều khoảng rảnh giữa các cụm khách; hàng đợi giải phóng gần như tức thì.</span></div>
<div class="lz-step"><span class="lz-k">ρ = 75%</span><span class="lz-t">Hệ số chờ ≈ 3×</span><span class="lz-d"><code>0,75 / 0,25 = 3</code>. Vùng đầu gối: cụm khách bắt đầu xếp chồng và <code>p99</code> bẻ cong đi lên rõ rệt.</span></div>
<div class="lz-step"><span class="lz-k">ρ = 90%</span><span class="lz-t">Hệ số chờ ≈ 9×</span><span class="lz-d"><code>0,90 / 0,10 = 9</code>. Chỉ còn 10% thời gian rảnh để gỡ nợ; một đợt khách nhỏ cũng đủ làm vỡ SLO.</span></div>
<div class="lz-step"><span class="lz-k">ρ = 95%</span><span class="lz-t">Hệ số chờ ≈ 19×</span><span class="lz-d"><code>0,95 / 0,05 = 19</code>. Hầu như không còn khe rảnh; đường cong dựng đứng lao thẳng tới timeout hàng loạt.</span></div>
</div>

<h4>Vì sao bài thử tăng tải từng bậc (Step-Load Test) phải dùng mô hình MỞ và dòng đến Poisson?</h4>
<p>Người dùng ngoài đời bấm độc lập vào những thời điểm ngẫu nhiên — tạo ra các cụm nhỏ tự nhiên ngay cả khi trung bình mỗi giây không đổi (gọi là <strong>dòng đến Poisson — Poisson arrival process</strong>). Quan trọng hơn, sinh viên B không ngồi chờ sinh viên A đặt phòng xong rồi mới bấm nút “Đặt phòng” (đó là <strong>mô hình MỞ — open-loop model</strong>, đã giới thiệu khi dựng lab ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>). Nếu bạn bắn request đều tăm tắp như máy đánh nhịp, hoặc dùng công cụ mô hình đóng tự chậm lại theo server, mốc Đầu gối sẽ bị đẩy lùi giả tạo và Điểm gãy bị che khuất cho tới tận ngày mở cổng thật.</p>

<h4>Demo 1 — Tăng tải từng bậc từ 50 lên 250 req/s trên một node mô phỏng <code>node:http</code></h4>
<p>Chạy <code>chay/vhl-2-2-headroom/01-tang-tai-tung-bac-node-that.mjs</code> trên Node 22+ (không cần cài thêm gói npm nào). Chương trình dựng một <strong>node mô phỏng</strong> qua HTTP cục bộ (<code>127.0.0.1:19841</code>): tầng truyền tải TCP/HTTP là <code>node:http</code> thật, còn phần xử lý bên trong chỉ giả lập <code>6</code> khe song song bằng <code>setTimeout</code> (không có tải CPU nặng, áp lực dọn rác GC hay truy vấn CSDL thật) với hỗn hợp <code>80% GET /api/rooms</code> + <code>20% POST /api/bookings</code> tốn trung bình <code>~28 ms</code> (trần lý thuyết <code>6 / 0,028s ≈ 214 req/s</code>). Cũng cần lưu ý rằng trong bài thực nghiệm một máy này, máy phát tải và server chạy chung một máy qua giao diện loopback (<code>127.0.0.1</code>) nên việc sinh tải sẽ tranh CPU và nhịp event loop với chính server; <strong>khi đo một node production thật, bạn bắt buộc phải đặt máy phát tải ở máy khác và bắn bằng <code>k6</code> hoặc <code>autocannon</code> lên chính ứng dụng thật (kèm DB/cache thật).</strong> Mỗi bậc chạy dài <code>10 giây</code> (<code>STEP_MS=10000</code>; cửa sổ quá ngắn như 1,5 giây bị nhiễu Poisson rất mạnh và dễ khiến đường cong không đơn điệu) qua 7 mức (<code>50 → 90 → 125 → 150 → 185 → 215 → 250 req/s</code>) so với SLO <code>p99 &lt;= 100 ms</code>, <code>lỗi &lt; 0,5%</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-2-headroom/01-tang-tai-tung-bac-node-that.mjs (trich phan cot loi)</span>
<span class="tok-comment">// Thu tang tai tung bac (step-load) mo hinh MO, dong den Poisson tren 1 node mo phong node:http</span>
const WORKER_SLOTS = Number(process.env.WORKER_SLOTS ?? 6);
const BASE_SERVICE_MS = Number(process.env.BASE_SERVICE_MS ?? 28); <span class="tok-comment">// tran ly thuyet ~214 req/s</span>
const SLO_P99_MS = Number(process.env.SLO_P99_MS ?? 100);
const STEP_MS = Number(process.env.STEP_MS ?? 10000); <span class="tok-comment">// 10s/bac de du mau p99 va giam nhieu Poisson</span>
const STEPS = (process.env.STEPS ?? '50,90,125,150,185,215,250').split(',').map(Number);

<span class="tok-comment">// Sinh moc thoi gian den theo dong Poisson cho moi bac de xuat hien cac cum nho tu nhien</span>
const meanGap = 1000 / targetRps;
const schedule = [];
let cursor = 0;
while (true) {
  cursor += -Math.log(Math.max(1e-9, 1 - arrRng())) * meanGap;
  if (cursor &gt;= stepMs) break;
  schedule.push(cursor);
}
for (let i = 0; i &lt; schedule.length; i++) {
  const wait = tStepStart + schedule[i] - performance.now();
  if (wait &gt; 1) await new Promise((r) =&gt; setTimeout(r, wait));
  pending.push(sendOne(i % 5 === 0)); <span class="tok-comment">// 20% POST ghi, 80% GET doc</span>
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-2-headroom/01-tang-tai-tung-bac-node-that.mjs</code></pre>

<p>Kết quả một lần chạy thật đo trên máy soạn (macOS arm64, Node 26.8.1, tổng thời gian ~71 giây cho 7 bậc × 10 giây — bạn có thể truyền <code>STEP_MS=3000</code> nếu muốn chạy nhanh để xem thử; số đo chi tiết chênh nhẹ theo nhịp hẹn giờ hệ điều hành nhưng dáng đường cong đơn điệu giữ nguyên):</p>

<div class="out">=== DEMO 1: TANG TAI TUNG BAC (STEP-LOAD MO HINH MO, POISSON) TREN 1 NODE MO PHONG ===
Server: http://127.0.0.1:19841 (setTimeout + 6 khe, chung may loopback) | service_tb~28ms | tran ly thuyet~214 req/s
SLO muc tieu: p99 &lt;= 100ms va loi &lt; 0.5% | client_timeout=350ms | moi bac=10000ms

Bac RPS | OK/s  | Util% |  p50   |  p95   |  p99   | TimeO | Loi%  | L_tb  | Trang thai van hanh
--------+-------+-------+--------+--------+--------+-------+-------+-------+---------------------------
   50/s |  53.9 | 25.9% |  27.5ms |  44.4ms |  46.8ms |     0 |  0.0% |   1.5 | AN TOAN (dat SLO)
   90/s |  88.0 | 42.1% |  27.6ms |  42.6ms |  46.3ms |     0 |  0.0% |   2.4 | AN TOAN (dat SLO)
  125/s | 123.6 | 58.9% |  27.9ms |  44.6ms |  50.5ms |     0 |  0.0% |   3.6 | AN TOAN (dat SLO)
  150/s | 156.1 | 74.2% |  29.3ms |  51.1ms |  62.8ms |     0 |  0.0% |   4.9 | DAU GOI (knee — dat SLO)
  185/s | 177.0 | 83.9% |  34.6ms |  61.7ms |  78.2ms |     0 |  0.0% |   6.3 | DAU GOI (knee — dat SLO)
  215/s | 179.3 | 96.9% |  67.4ms | 337.9ms | 347.3ms |   271 | 12.7% |  29.2 | DIEM GAY (cliff / vo SLO)
  250/s |  68.0 | 99.5% | 327.4ms | 348.0ms | 349.4ms |  1750 | 71.3% |  79.2 | DIEM GAY (cliff / vo SLO)

--- KET LUAN NANG LUC 1 NODE MO PHONG CHO KE HOACH NANG LUC ---
Tran ly thuyet (slots / service_tb)     : ~214 req/s
Vung dau goi (knee, p99 bat dau cong)   : 150-185 req/s
Bac cao nhat con dat SLO (sat tran SLO) : 185 req/s (p99 &lt;= 100ms, loi &lt; 0.5%)
Moc dinh muc chon cho ke hoach (1 node) : 150 req/s (lay moc dau goi de chua bien an toan)
Moc vuot SLO / diem gay (cliff)         : 215 req/s
Ty le dinh muc / tran ly thuyet         : 70% (phan con lai KHONG dem vao nang luc dinh muc)</div>

<p>Đọc chậm từng bước chuyển trên bảng số đo 10 giây/bậc này:</p>
<ul>
<li><strong>50 → 125 req/s (25,9% → 58,9% tải):</strong> Gần như đi ngang. <code>p50</code> nằm quanh <code>27,5–27,9 ms</code>, <code>p99</code> giữ êm ở <code>46,3–50,5 ms</code>, và số việc đồng thời trung bình <code>L_tb</code> tăng tuyến tính từ <code>1,5</code> lên <code>3,6</code>.</li>
<li><strong>150–185 req/s (74,2% → 83,9% tải — Vùng Đầu gối / Knee):</strong> Hiệu ứng <code>ρ / (1 − ρ)</code> lộ rõ: <code>p99</code> bẻ cong tăng đều từ <code>50,5 ms</code> lên <code>62,8 ms</code> (ở 150/s) rồi <code>78,2 ms</code> (ở 185/s), còn <code>L_tb</code> lên <code>6,3</code>. Cả hai bậc đều còn đạt SLO <code>100 ms</code> với <code>0,0%</code> lỗi. <strong>Vì sao ta chốt MỘT mốc định mức duy nhất là <code>150 req/s</code> (70% trần lý thuyết) thay vì <code>185 req/s</code>?</strong> Vì <code>185 req/s</code> đã chạy tới <code>83,9%</code> tải — chỉ cách vách đá <code>215/s</code> đúng 30 req/s! Lấy đầu vùng đầu gối (<code>150 req/s</code>) chủ động chừa biên an toàn trước khi đường cong dựng đứng.</li>
<li><strong>215 req/s (96,9% tải — Điểm gãy / Cliff):</strong> Vượt trần lý thuyết làm hàng đợi phình nổ: <code>p50</code> tăng gấp đôi lên <code>67,4 ms</code>, <code>p95/p99</code> chạm kịch trần timeout 350 ms (<code>337,9 / 347,3 ms</code>), <code>271</code> request hết giờ (<code>12,7%</code> lỗi) và <code>L_tb</code> tăng gần 5 lần lên <code>29,2</code>. (Nằm kẹp giữa 185/s và 215/s là dải mảnh nơi <code>p99</code> xuyên thủng SLO 100 ms ngay cả khi lỗi vẫn bằng 0% — bạn sẽ thấy tận mắt trạng thái đó ở bậc <code>125/s</code> trong Bài thực hành 1.)</li>
<li><strong>250 req/s (99,5% tải — Gãy sâu / Suy giảm thông lượng ngược):</strong> Nhìn cột <code>OK/s</code>: thông lượng phục vụ thành công <strong>tụt ngược trở lại</strong> từ <code>179,3/s</code> xuống chỉ còn <code>68,0/s</code> trong khi <code>1.750</code> request hết giờ (<code>71,3%</code> lỗi), <code>p50</code> vọt lên <code>327,4 ms</code> và <code>L_tb</code> phình tới <code>79,2</code>! Hiện tượng tải càng tăng mà thông lượng tốt càng giảm gọi là <strong>suy giảm thông lượng ngược (retrograde throughput)</strong> — máy chủ đang đốt khe xử lý cho những request mà người dùng đã tắt tab hoặc timeout (bạn sẽ học cách chặn đứng nó bằng bỏ tải sớm 503 ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>).</li>
</ul>

<p>Khi chạy bài thử tăng tải từng bậc trên môi trường staging thật bằng <code>k6</code> (đặt trên một máy phát tải riêng; sẽ học kỹ về công cụ ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>), bạn dùng bộ thực thi <code>ramping-arrival-rate</code> để đảm bảo <code>k6</code> chạy theo <em>mô hình mở</em> thay vì số người dùng ảo cố định (đoạn này không chạy trong bài — cần cài <code>k6</code> trên máy; hành vi tăng tải mô hình mở tương đương đã chạy thật ở Demo 1 phía trên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// k6-step-load.js (ma tham khao — can cai k6; hanh vi mo hinh mo tuong duong da chay o Demo 1)</span>
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  scenarios: {
    step_open_loop: {
      executor: 'ramping-arrival-rate', <span class="tok-comment">// mo hinh mo: giu dung nhip den bat ke server cham</span>
      startRate: 50,
      timeUnit: '1s',
      preAllocatedVUs: 100,
      maxVUs: 500,
      stages: [
        { target: 50, duration: '2m' },
        { target: 100, duration: '2m' },
        { target: 150, duration: '2m' },
        { target: 200, duration: '2m' },
        { target: 250, duration: '2m' },
      ],
    },
  },
  thresholds: {
    http_req_duration: ['p(99)&lt;100'],  <span class="tok-comment">// tu dong danh truot bai test khi p99 vuot SLO</span>
    http_req_failed: ['rate&lt;0.005'],
  },
};

export default function () {
  const res = http.get('http://127.0.0.1:19841/api/rooms', { timeout: '350ms' });
  check(res, { 'status is 200': (r) =&gt; r.status === 200 });
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy “max RPS trước khi sập” làm năng lực một node thay vì đầu gối đạt SLO.</strong> Ở Demo 1, node vẫn trả được <code>179,3 OK/s</code> ở bậc 215/s — nhưng <code>p99</code> đã đâm kịch trần timeout <code>350 ms</code> cùng <code>12,7%</code> lỗi, và chỉ cần thêm 35 req/s nữa là thông lượng thành công sụp ngược xuống còn <code>68,0/s</code> (<code>71,3%</code> lỗi). Ngay cả việc định mức ở mép trên của đầu gối (<code>185 req/s</code>, <code>83,9%</code> tải) cũng chỉ cách vách đá vỏn vẹn 30 req/s; neo bảng kế hoạch ở đầu vùng đầu gối (<code>150 req/s</code>) mới giữ lại biên thật cho microburst và các bản phát hành hơi chậm hơn dự kiến.</p></div>

<h3>2. Định luật Little dưới góc nhìn vận hành: vì sao độ trễ tăng làm nổ số kết nối dù lưu lượng đứng yên</h3>

<p>Hãy hình dung nhà ga sân bay có <code>12</code> cổng đỗ máy bay. Máy bay hạ cánh đều đặn <code>6 chuyến/giờ</code>, mỗi chuyến đỗ <code>1 giờ</code> để trả và đón khách. Trung bình có bao nhiêu cổng đang bận? <code>6 × 1 = 6 cổng</code> — nửa sân bay còn trống, mọi thứ êm ru. Bỗng một hôm máy soi hành lý trục trặc làm thời gian đỗ mỗi chuyến kéo dài từ <code>1 giờ</code> lên <code>3 giờ</code>, trong khi lịch bay hạ cánh <strong>KHÔNG HỀ TĂNG</strong> (vẫn đúng 6 chuyến/giờ). Lập tức sân bay cần <code>6 × 3 = 18 cổng</code>, nhưng thực tế chỉ có 12 cổng! Máy bay mới tới phải bay vòng trên trời cạn nhiên liệu rồi chuyển hướng — <em>không phải vì khách đông hơn, mà vì mỗi chuyến ở lại lâu hơn</em>.</p>

<p>Phương trình sân bay đó chính là <strong>Định luật Little (Little’s Law: <code>L = λ × W</code>)</strong>, và trong vận hành hằng ngày nó giải thích kiểu sự cố khiến dân mới bối rối nhất: <strong>biểu đồ lưu lượng (<code>λ</code>) phẳng lì không nhích một vạch, vậy mà bể kết nối cạn sạch, số socket mở vọt lên gấp nhiều lần, RAM tăng vùn vụt rồi toàn bộ API đứng hình.</strong> Vì <code>L</code> (số request/kết nối đang xử lý đồng thời) bằng <code>λ</code> (tốc độ đến, req/s) nhân <code>W</code> (thời gian lưu trung bình tính bằng giây), nên <strong>chỉ cần hạ nguồn chậm đi 5 lần là số kết nối đồng thời trên mọi tầng phía trước tự động nhân 5 lần</strong>:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lưu lượng đứng yên</span><span class="lz-d">Tốc độ đến <code>λ = 110 req/s</code> không hề tăng — bảng theo dõi lưu lượng trông hoàn toàn “bình thường”.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CSDL chậm đi 8 lần</span><span class="lz-d">Một câu SQL thiếu chỉ mục, chờ khoá bảng, hoặc đĩa bận autovacuum kéo <code>W</code> từ <code>20 ms</code> lên <code>160 ms</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Số kết nối nhân lên</span><span class="lz-d">Theo Định luật Little, số khe cần thiết nhảy từ <code>110 × 0,02 = 2,2</code> lên <code>110 × 0,16 = 17,6</code> — xé rách bể <code>12</code> khe!</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hàng đợi phình nổ L</span><span class="lz-d">Thời gian chờ cộng dồn vào <code>W</code>, đẩy <code>L</code> từ 17,6 lên hơn 60 socket mở ngốn RAM Node cho tới khi timeout bùng phát dây chuyền.</span></div>
</div>

<h4>Định luật Little còn là “máy phát hiện nói dối” cho chính công cụ test tải của bạn</h4>
<p>Một công cụ test tải <strong>mô hình ĐÓNG (closed-loop)</strong> như ApacheBench (<code>ab -c 16</code>) chỉ mở đúng 16 luồng gửi song song và mỗi luồng chờ server trả lời xong mới gửi tiếp. Điều đó khoá cứng <code>L &lt;= 16</code>! Đảo vế Định luật Little ra <code>λ = L / W &lt;= 16 / W</code>: hễ server chậm đi, <code>ab</code> tự động <em>lịch sự giảm tốc độ gửi xuống</em> để server không bao giờ tràn hàng đợi! Hiện tượng bóp méo phép đo này nổi tiếng trong giới hiệu năng với tên <strong>Coordinated Omission (bỏ sót có phối hợp)</strong> — công cụ đo phối hợp chậm theo server nên bỏ sót sạch những request mà người dùng thật vẫn tiếp tục bấm trong lúc server đang treo.</p>

<h4>Demo 2 — Nhìn số kết nối phình nổ dưới tải phẳng, rồi bắt quả tang <code>ab</code> che giấu sự cố</h4>
<p>Chạy <code>chay/vhl-2-2-headroom/02-little-ket-noi-va-db-cham.mjs</code> trên Node 22+ (không cần cài thêm gói npm nào). Cho Phần B, script tự dò lệnh ApacheBench (<code>ab</code>) theo hệ điều hành (kiểm tra biến môi trường <code>AB_BIN</code>, chạy <code>which ab</code> / <code>where ab</code>, rồi thử <code>/usr/sbin/ab</code> có sẵn trên macOS và <code>/usr/bin/ab</code> trên Linux sau khi cài <code>sudo apt install apache2-utils</code> hoặc <code>httpd-tools</code>; trên Windows dùng WSL hoặc đặt <code>AB_BIN</code> — nếu máy chưa cài <code>ab</code>, script sẽ in hướng dẫn cài thay vì văng lỗi <code>ENOENT</code>). Phần A giữ cố định lưu lượng đến mô hình mở <code>λ = 110 req/s</code> bắn vào server 12 khe tại <code>127.0.0.1:19842</code> trong khi làm độ trễ hạ nguồn <code>W_db</code> chậm dần <code>20 ms → 50 ms → 95 ms → 160 ms</code>, đối chiếu số kết nối đo độc lập <code>L_do_tb</code> với <code>L = λ × W_tb</code>. Phần B lập tức chạy <code>ab -k -n 240 -c 16</code> thật lên đúng cái server <code>160 ms</code> vừa sập đó:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-2-headroom/02-little-ket-noi-va-db-cham.mjs (trich phan cot loi)</span>
<span class="tok-comment">// Phan A: giu co dinh lambda mo hinh MO = 110 req/s trong khi lam W_db cham dan</span>
for (const dbMs of [20, 50, 95, 160]) {
  const r = await runOpenLoopCase(dbMs); <span class="tok-comment">// lay mau inFlightNow moi 15ms &amp; doi chieu lambda * W_tb</span>
}
<span class="tok-comment">// Phan B: tu do lenh &#96;ab&#96; theo HDH (macOS /usr/sbin/ab, Linux /usr/bin/ab, hoac AB_BIN)</span>
const abBin = findAbBinary();
const { stdout: abOut } = await execFileAsync(
  abBin,
  ['-k', '-n', String(AB_REQUESTS), '-c', String(AB_CONCURRENCY), &#96;http://127.0.0.1:&#36;{PORT}/api/bookings&#96;],
  { encoding: 'utf8' },
);</code></pre>

<pre><code class="language-bash">node chay/vhl-2-2-headroom/02-little-ket-noi-va-db-cham.mjs</code></pre>

<p>Kết quả một lần chạy thật đo trên máy soạn (macOS arm64, Node 26.8.1 + ApacheBench 2.3 — con số mili-giây trên máy bạn sẽ chênh nhẹ):</p>

<div class="out">=== DEMO 2: DINH LUAT LITTLE TRONG VAN HANH — KET NOI PHINH KHI DB CHAM ===
Server: http://127.0.0.1:19842 | pool=12 khe | luu luong den CO DINH lambda=110 req/s (mo hinh MO)

--- PHAN A: GIU NGUYEN LAMBDA, TANG DO TRE HA NGUON (W_db) ---
W_db   | Can khe | OK/s  |  W_tb   |   p99   | L_do_tb | L=lam*W | L_dinh | TimeO | Ghi chu
-------+---------+-------+---------+---------+---------+---------+--------+-------+-------------------------
  20ms |     2.2 | 109.1 |  20.8ms |  22.0ms |     2.2 |     2.3 |      3 |     0 | On dinh (con du khe)
  50ms |     5.5 | 107.0 |  51.2ms |  53.3ms |     5.4 |     5.5 |      6 |     0 | On dinh (con du khe)
  95ms |    10.4 | 103.9 |  96.1ms |  97.6ms |    10.0 |    10.0 |     11 |     0 | Sat tran pool (nguy hiem)
 160ms |    17.6 |  56.1 | 464.3ms | 629.8ms |    37.1 |    35.8 |     64 |    45 | VUOT POOL -&gt; tran ket noi!

--- PHAN B: DOI CHIEU APACHEBENCH &#96;ab&#96; THAT (MO HINH DONG) TREN CUNG SERVER W_db=160ms ---
Lenh chay that (/usr/sbin/ab): ab -k -n 240 -c 16 http://127.0.0.1:19842/api/bookings
Ket qua ab: ok_rps=70.7/s | W_tb=226.5ms | p99=326ms | failed=0 | L_dinh=16
Kiem chung Little: L = lambda * W = 70.7 * 0.226s = 16.00 (khop sat -c 16!)
Bay Coordinated Omission: ab chi giu toi da 16 ket noi -&gt; tu ha toc do gui xuong 70.7/s nen failed=0,
trong khi ngoai doi nguoi dung van bam 110/s (Phan A dong 160ms) -&gt; hang doi no tung va timeout hang loat!</div>

<p>Nhìn hai bảng kết quả đặt cạnh nhau — bức tranh vận hành rõ như ban ngày:</p>
<ul>
<li><strong>Phần A chứng minh Định luật Little trên socket thật:</strong> Ở <code>20 ms</code>, <code>50 ms</code> và <code>95 ms</code>, số kết nối đo độc lập <code>L_do_tb</code> (<code>2,2</code> · <code>5,4</code> · <code>10,0</code>) khớp gần như từng phần mười với <code>L = λ × W_tb</code> (<code>2,3</code> · <code>5,5</code> · <code>10,0</code>). Lưu lượng <code>λ</code> không đổi một chút nào, vậy mà DB chậm từ 20 ms lên 95 ms đã nhân số kết nối đồng thời lên gần <strong>5 lần</strong>! Tới <code>160 ms</code>, nhu cầu khe (<code>17,6</code>) vượt trần bể <code>12</code> khe khiến thời gian chờ phình <code>W_tb</code> lên <code>464,3 ms</code>, đỉnh kết nối mở <code>L_dinh</code> vọt tới <code>64</code> và <code>45</code> request chết timeout.</li>
<li><strong>Phần B bắt quả tang <code>ab</code> làm đẹp số liệu:</strong> Trên đúng cái server <code>160 ms</code> đang sập đó, <code>ab -c 16</code> lại báo <code>failed=0</code>, <code>p99=326 ms</code> và <code>L_dinh=16</code> — vì <code>70,7 req/s × 0,2265 s = 16,00</code>! Do tự hãm tốc độ gửi xuống <code>70,7 req/s</code> thay vì giữ nguyên <code>110 req/s</code> như người dùng thật, <code>ab</code> biến một vụ tràn hàng đợi thành báo cáo “0 lỗi”. Hãy dùng <code>ab</code> để kiểm nhanh một máy, tuyệt đối không dùng nó làm bằng chứng duy nhất cho điểm gãy giờ cao điểm.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lắp <code>p99</code> vào Định luật Little, hoặc quên socket HTTP Keep-Alive đang rảnh.</strong> Định luật Little chỉ đúng với <strong>trung bình cộng <code>W_tb</code></strong>, KHÔNG bao giờ dùng <code>p50</code> hay <code>p99</code> (ở dòng 160 ms, lấy <code>110 × 0,6298 s</code> ra <code>69,3</code>, lệch hẳn trung bình thật <code>37,1</code>; xem thêm vì sao trung bình và phân vị khác nhau ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a>). Ngoài ra, trên nginx/Node cần phân biệt: Định luật Little đếm <em>request đang bay (active in-flight)</em>, còn socket TCP giữ sống (Keep-Alive) giữa các lượt bấm vẫn chiếm bộ mô tả tệp — nên giới hạn <code>ulimit -n</code> và <code>worker_connections</code> phải phủ <code>L đang bay + số socket Keep-Alive đang rảnh</code>.</p></div>

<h3>3. Khoảng dư (Headroom) bao nhiêu là đủ? Các khoản “thuế ẩn”, con số và đánh đổi chi phí</h3>

<p>Không ai đổ xăng vừa khít từng mi-li-lít từ nhà ra sân bay rồi cầu nguyện dọc đường không kẹt xe — nhưng cũng không ai buộc 5 can xăng dự phòng sau yên xe máy. <strong>Khoảng dư (Headroom)</strong> là phần năng lực cố tình để trống giữa tải đỉnh dự báo và trần năng lực đạt SLO của cụm:</p>

<pre><code class="language-text">Headroom (%) = (Nang_luc_SLO_cua_cum - Tai_dinh_ke_hoach) / Nang_luc_SLO_cua_cum × 100%
             = 100% - Muc_su_dung_muc_tieu (%)</code></pre>

<p>Vì sao không bao giờ lập kế hoạch chạy production ở mức 85% hay 90% năng lực đạt SLO? Vì đời sống vận hành hằng ngày luôn thu <strong>5 khoản “thuế năng lực ẩn”</strong> ăn mòn vào khoảng trống đó. Quên 5 khoản thuế này thì “15% dư” sẽ bốc hơi ngay trước khi cơn sóng người dùng đầu tiên chạm tới:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Tải đỉnh kế hoạch</span><span class="lz-v">Phần nhu cầu thật rút từ bản dự báo (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a>) — đây mới chỉ là lớp đáy.</span></div>
<div class="lz-layer"><span class="lz-k">2. Thuế sóng cực ngắn (Microburst 1s–10s)</span><span class="lz-v">Ngay trong một giờ đỉnh tưởng đều, cửa sổ 10 giây mở đăng ký vẫn có thể nhảy cao gấp nhiều lần trung bình giờ (đã chứng minh ở Bài 2.1).</span></div>
<div class="lz-layer"><span class="lz-k">3. Thuế deploy &amp; bảo trì</span><span class="lz-v">Deploy cuốn chiếu rút tạm 1 node (hoặc 20–25% pod) khỏi tải (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a>); sao lưu, autovacuum, xoay log và dọn rác GC tranh CPU/I/O ngay giữa giờ làm việc.</span></div>
<div class="lz-layer"><span class="lz-k">4. Sai số dự báo &amp; thời gian chờ mua máy</span><span class="lz-v">Tăng trưởng hữu cơ vẫn cộng dồn từng tuần trong lúc bạn chờ duyệt ngân sách, nâng hạn mức cloud hay lắp máy mới.</span></div>
<div class="lz-layer"><span class="lz-k">5. Thuế mất máy / mất AZ (N+1, N+2)</span><span class="lz-v">Khi 1 máy (hoặc cả 1 Availability Zone) sập bất ngờ, phần tải của nó đổ ngay sang những máy còn sống (Mục 4 bên dưới).</span></div>
</div>

<h4>Khoảng dư KHÔNG có một con số thần thánh — ngưỡng khởi điểm tham khảo theo từng tầng</h4>
<p>Câu cửa miệng hay thấy trên mạng là “cứ giữ CPU ở 50%”. Thực tế, khoảng dư phụ thuộc vào <strong>tốc độ thêm máy của từng tầng</strong> và <strong>mức độ đau nếu tầng đó bão hoà</strong>. Bảng dưới đây là <strong>ngưỡng khởi điểm tham khảo</strong> (heuristic), KHÔNG phải quy ước cứng của ngành — bạn luôn phải chốt lại con số thật từ kết quả đo tải, thời gian khởi động máy và SLO của chính hệ thống mình:</p>

<table>
<thead>
<tr><th>Tầng dịch vụ / Loại tải</th><th>Mức tải đỉnh tham khảo (trên năng lực SLO)</th><th>Khoảng dư khởi điểm tham khảo</th><th>Lý do &amp; đánh đổi vận hành</th></tr>
</thead>
<tbody>
<tr><td><strong>API không trạng thái, có autoscale nhanh</strong> (container Express/Next.js)</td><td><code>55% – 65%</code></td><td><code>35% – 45%</code></td><td>Đủ đệm hứng microburst và giữ p99 dưới đầu gối trong 2–5 phút chờ máy mới khởi động (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>). Để dư tới 70% quanh năm sẽ đốt tiền vô ích.</td></tr>
<tr><td><strong>API không trạng thái nhưng đỉnh ập bất ngờ</strong> (flash sale, 08:00 mở đăng ký)</td><td><code>40% – 50%</code> (tăng máy trước giờ G)</td><td><code>50% – 60%</code></td><td>Autoscale không kịp phản ứng trong 10 giây đầu, nên khoảng dư phải hứng cú va ban đầu trước khi bỏ tải 503 vào việc. Hết sự kiện thì hạ máy xuống để tiết kiệm.</td></tr>
<tr><td><strong>Tầng có trạng thái lõi</strong> (PostgreSQL chính, Redis chính)</td><td><code>35% – 45%</code> (CPU, IOPS, RAM, kết nối)</td><td><code>55% – 65%</code></td><td>Không thể nhân ngang lệnh ghi trong vài phút; nâng cấu hình phải chuyển dự phòng/khởi động lại; autovacuum và checkpoint luôn cần I/O dư. Chạy DB chính ở 80% là đánh cược với sự cố.</td></tr>
<tr><td><strong>Worker chạy nền bất đồng bộ</strong> (gửi mail, báo cáo, xử lý ảnh)</td><td><code>75% – 85%</code></td><td><code>15% – 25%</code></td><td>Hàng đợi làm giảm xóc và SLO tính bằng phút thay vì mili-giây — chạy nóng hơn giúp tiết kiệm chi phí thật (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>).</td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Bài học thật từ <code>cuongthai.com</code> — khoảng dư KHÔNG chỉ là CPU hay RPS:</strong> Trên một VPS 6 GB RAM chạy Next.js, Express, PostgreSQL và Redis, CPU thường vẫn nhàn — nhưng khi chạy build Docker song song ngay trên chính VPS production, tiến trình build ăn sạch <strong>khoảng dư RAM</strong> khiến hệ điều hành giết tiến trình (OOM killer, <code>Exited (137)</code>) và làm cache build phình tới <code>7,6 GB</code> trên đúng ổ đĩa chứa PostgreSQL cho tới lần deploy chết ngày 18/08/2026 vì <code>no space left on device</code> (đĩa trống tụt còn <code>1,8 GB</code>). Việc chuyển build ảnh Docker về máy nhà (12 nhân / 31 GB) và đặt cron GitHub Actions dọn đĩa hằng tuần thực chất là <strong>bảo vệ khoảng dư RAM và khoảng dư đĩa</strong> để tác vụ bảo trì không bao giờ cướp chỗ của production.</p></div>

<h4>Cách đo và cảnh báo khoảng dư trên production thật</h4>
<ul>
<li><strong>Theo dõi mức sử dụng theo từng tài nguyên trên 5 trục song song:</strong> Xem đỉnh 1–5 phút của CPU (kèm chỉ số CPU throttling trên container), RAM working set so với memory limit, dung lượng &amp; IOPS đĩa, băng thông mạng và tỉ lệ bể kết nối (<code>active / max_connections</code>). Tài nguyên chạm trần sớm nhất chính là nút thắt quyết định khoảng dư thật của cả node.</li>
<li><strong>Vẽ biểu đồ <code>p99</code> theo <code>RPS</code> trên tải thật (và theo dõi <code>RPS đạt SLO / vCPU</code>):</strong> Đồ thị tán xạ <code>p99</code> vs. <code>RPS</code> gom trong nhiều tuần chỉ thẳng điểm đường cong bắt đầu bẻ cong ngoài đời thật, còn chỉ số <code>RPS đạt SLO / vCPU</code> theo từng bản phát hành giúp bắt sớm lỗi tụt hiệu năng.</li>
<li><strong>Đặt cảnh báo “còn &lt; X% headroom” từ chính số đo của dịch vụ, không dùng ngưỡng chung:</strong> Báo động khi tải đỉnh hằng ngày vượt ngưỡng suy ra từ mốc đầu gối đã đo của chính dịch vụ đó (ví dụ còn <code>&lt; 25%</code> khoảng dư dưới đầu gối, hoặc đường xu hướng chạm trần trong 30–60 ngày tới — đủ sớm hơn thời gian mua/mở rộng hạ tầng), thay vì áp máy móc “CPU &gt; 80%” cho mọi hệ thống.</li>
<li><strong>Kiểm định định kỳ trên tải thật bằng quá tải có kiểm soát (canary overload):</strong> Ở cụm lớn, một số đội tạm định tuyến tải cao hơn một chút vào đúng 1 node đơn lẻ trong giờ thấp điểm để đo lại mốc đầu gối thật mà không ảnh hưởng toàn cụm.</li>
</ul>

<h4>Demo 3 — Quy đổi Dự báo (Bài 2.1) + Đầu gối 1 node (Demo 1) thành số máy và hoá đơn tháng</h4>
<p>Chạy <code>chay/vhl-2-2-headroom/03-tinh-headroom-va-n-cong-k.mjs</code> trên Node 22+ (không cần cài thêm gói npm nào). Script nối thẳng đầu ra dự báo đầu kỳ Thu của <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a> (<code>Kế hoạch = 177 req/s</code>, <code>Bão = 227 req/s</code>) cùng một hệ thống lớn hơn 10 lần (<code>1.800 req/s</code>) với mốc đầu gối 1 node của Demo 1 (<code>NODE_SAFE_RPS = 150 req/s</code>), dưới giả định minh hoạ <code>$24/node/tháng</code>, để so sánh 6 phương án cấp phát. Cần nhìn rõ hai lớp biên đang chồng lên nhau ở đây: mốc <code>150 req/s</code> đã là <em>năng lực đạt SLO (đầu gối ~70% trần lý thuyết)</em>, còn việc áp thêm <code>35% headroom</code> (<code>TARGET_UTIL = 0.65</code>) là lớp biên vận hành thứ hai dành riêng cho microburst và deploy cuốn chiếu — nếu lưu lượng của bạn đều hoặc biên cho sóng ngắn đã nằm gọn trong mốc <code>150</code>, bạn hoàn toàn có thể chọn <code>TARGET_UTIL</code> cao hơn (tức khoảng dư cộng thêm nhỏ hơn) để giảm số node:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-2-headroom/03-tinh-headroom-va-n-cong-k.mjs (cong thuc cot loi)</span>
const nMin = Math.ceil(peakRps / NODE_SAFE_RPS);                      <span class="tok-comment">// N: khong du phong</span>
const nHeadroom = Math.ceil(peakRps / (NODE_SAFE_RPS * TARGET_UTIL)); <span class="tok-comment">// vd 65% util =&gt; 35% headroom</span>
const nPlus1 = nMin + 1;                                              <span class="tok-comment">// N+1 thuan</span>
const nSafeNPlus1 = Math.max(nPlus1, nHeadroom);                      <span class="tok-comment">// thoa CA headroom LAN N+1</span>
const nPlus2 = nSafeNPlus1 + 1;                                       <span class="tok-comment">// song qua deploy + 1 may chet</span>
const perZone = Math.ceil(peakRps / ((ZONES - 1) * NODE_SAFE_RPS));
const nAz = perZone * ZONES;                                          <span class="tok-comment">// Multi-AZ: chiu mat tron 1 AZ</span></code></pre>

<pre><code class="language-bash">node chay/vhl-2-2-headroom/03-tinh-headroom-va-n-cong-k.mjs</code></pre>

<p>Kết quả tất định đo trên máy soạn (macOS arm64, Node 26.8.1 — giả định chi phí minh hoạ <code>$24/node/tháng</code>; máy bạn cho ra đúng các con số này):</p>

<div class="out">=== DEMO 3: TINH KHOANG DU (HEADROOM), N+1, N+2 VA CHI PHI (GIA DINH MINH HOA) ===
Gia dinh: NODE_SAFE_RPS=150 req/s | TARGET_UTIL=65% (headroom 35%) | COST=$24/node/thang | ZONES=3

--- KICH BAN A — LabFlow Ke hoach (T09, Bai 2.1): Peak = 177 req/s | 1 node dat SLO = 150 req/s ---
Phuong an                    | Nodes | Mat | Util thuong | Headroom | Util khi mat | USD/th | Danh gia khi mat may
-----------------------------+-------+-----+-------------+----------+--------------+--------+--------------------------
1. N (khong du phong)        |     2 |   1 |       59.0% |    41.0% |       118.0% |    $48 | GAY p99 / SAP DAY CHUYEN
2. Chi tinh Headroom 35%     |     2 |   1 |       59.0% |    41.0% |       118.0% |    $48 | GAY p99 / SAP DAY CHUYEN
3. N+1 thuan (N_min + 1)     |     3 |   1 |       39.3% |    60.7% |        59.0% |    $72 | SONG KHOE (duoi dau goi)
4. Headroom + N+1 (khuyen)   |     3 |   1 |       39.3% |    60.7% |        59.0% |    $72 | SONG KHOE (duoi dau goi)
5. N+2 (deploy + 1 chet)     |     4 |   2 |       29.5% |    70.5% |        59.0% |    $96 | SONG KHOE (duoi dau goi)
6. Multi-AZ (3 AZ, mat 1 AZ) |     3 |   1 |       39.3% |    60.7% |        59.0% |    $72 | SONG KHOE (duoi dau goi)

--- KICH BAN B — LabFlow Bao (T09, Bai 2.1): Peak = 227 req/s | 1 node dat SLO = 150 req/s ---
Phuong an                    | Nodes | Mat | Util thuong | Headroom | Util khi mat | USD/th | Danh gia khi mat may
-----------------------------+-------+-----+-------------+----------+--------------+--------+--------------------------
1. N (khong du phong)        |     2 |   1 |       75.7% |    24.3% |       151.3% |    $48 | GAY p99 / SAP DAY CHUYEN
2. Chi tinh Headroom 35%     |     3 |   1 |       50.4% |    49.6% |        75.7% |    $72 | SONG KHOE (duoi dau goi)
3. N+1 thuan (N_min + 1)     |     3 |   1 |       50.4% |    49.6% |        75.7% |    $72 | SONG KHOE (duoi dau goi)
4. Headroom + N+1 (khuyen)   |     3 |   1 |       50.4% |    49.6% |        75.7% |    $72 | SONG KHOE (duoi dau goi)
5. N+2 (deploy + 1 chet)     |     4 |   2 |       37.8% |    62.2% |        75.7% |    $96 | SONG KHOE (duoi dau goi)
6. Multi-AZ (3 AZ, mat 1 AZ) |     3 |   1 |       50.4% |    49.6% |        75.7% |    $72 | SONG KHOE (duoi dau goi)

--- KICH BAN C — He thong co lon (10x tai): Peak = 1800 req/s | 1 node dat SLO = 150 req/s ---
Phuong an                    | Nodes | Mat | Util thuong | Headroom | Util khi mat | USD/th | Danh gia khi mat may
-----------------------------+-------+-----+-------------+----------+--------------+--------+--------------------------
1. N (khong du phong)        |    12 |   1 |      100.0% |     0.0% |       109.1% |   $288 | GAY p99 / SAP DAY CHUYEN
2. Chi tinh Headroom 35%     |    19 |   1 |       63.2% |    36.8% |        66.7% |   $456 | SONG KHOE (duoi dau goi)
3. N+1 thuan (N_min + 1)     |    13 |   1 |       92.3% |     7.7% |       100.0% |   $312 | SONG SAT NUT (p99 nhich)
4. Headroom + N+1 (khuyen)   |    19 |   1 |       63.2% |    36.8% |        66.7% |   $456 | SONG KHOE (duoi dau goi)
5. N+2 (deploy + 1 chet)     |    20 |   2 |       60.0% |    40.0% |        66.7% |   $480 | SONG KHOE (duoi dau goi)
6. Multi-AZ (3 AZ, mat 1 AZ) |    18 |   6 |       66.7% |    33.3% |       100.0% |   $432 | SONG SAT NUT (p99 nhich)

--- HIEU UNG QUY MO CUA N+1 ---
Cum N= 1 node -&gt; len N+1= 2 node: chi phi du phong +100.0%
Cum N= 2 node -&gt; len N+1= 3 node: chi phi du phong + 50.0%
Cum N= 4 node -&gt; len N+1= 5 node: chi phi du phong + 25.0%
Cum N=10 node -&gt; len N+1=11 node: chi phi du phong + 10.0%
Cum N=20 node -&gt; len N+1=21 node: chi phi du phong +  5.0%</div>

<p>Dừng lại 10 giây để nhìn hai phát hiện cực sắc lộ ra ngay từ bảng Demo 3:</p>
<ul>
<li><strong>Ở cụm nhỏ (Kịch bản A, 177 req/s), chỉ giữ “35% headroom” VẪN CHẾT khi mất 1 máy!</strong> Hai node đang chạy <code>59,0%</code> tải (dư tới <code>41,0%</code> headroom) — nhìn bảng Grafana tưởng quá khoẻ! Nhưng mất 1 trong 2 máy đồng nghĩa mất đứt 50% cả cụm, dồn máy duy nhất còn lại lên <code>118,0%</code> (vỡ điểm gãy). Vì vậy cụm nhỏ BẮT BUỘC lấy <code>max(N_headroom, N_min + 1)</code> = <strong>3 node</strong> (<code>$72/tháng</code>) — và hay ở chỗ chính 3 node này cũng sống khoẻ qua luôn Kịch bản Bão <code>227 req/s</code> (<code>75,7%</code> tải khi mất 1 máy).</li>
<li><strong>Ở cụm lớn (Kịch bản C, 1.800 req/s), chỉ chạy <code>N+1</code> thuần lại KHÔNG ĐỦ!</strong> <code>N+1 = 13</code> node đồng nghĩa ngày thường đã chạy <code>92,3%</code> tải (chỉ còn <code>7,7%</code> headroom — gần như không có chỗ cho microburst!) và mất 1 máy là kịch trần <code>100,0%</code>. Dưới chính sách cộng thêm 35% headroom, phương án <strong>Headroom + N+1 = 19 node</strong> (<code>63,2%</code> bình thường, <code>66,7%</code> khi mất 1 máy) an toàn hơn hẳn — và khi nền đã ở mức 19 node, thêm 1 máy lên <code>N+2 = 20</code> node chỉ tăng thêm <code>+$24/tháng</code> (<code>+5,3%</code>) để yên tâm deploy ngay giữa giờ cao điểm. (Nếu biên sóng ngắn đã nằm trong mốc <code>150 req/s</code>, hãy thử chạy script với <code>TARGET_UTIL=0.80</code> để thấy cụm gọn hơn còn <code>15 → 16</code> node.)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ đo khoảng dư trên CPU mà quên RAM, đĩa và bể kết nối.</strong> Một máy chủ PostgreSQL chính có thể đứng rất hiền ở 25% CPU trong khi đã ăn 92% <code>max_connections</code> hoặc đầy 91% ổ đĩa — tức khoảng dư <em>thật</em> của nó dưới 10%. Luôn tính khoảng dư của một node bằng <strong>giá trị nhỏ nhất trên cả 5 tài nguyên</strong> (CPU, RAM, dung lượng/IOPS đĩa, băng thông mạng và khe kết nối).</p></div>

<h3>4. N+1, N+2, Multi-AZ và hiện tượng “chết dây chuyền” khi mất một máy giữa giờ cao điểm</h3>

<p>Hãy tưởng tượng một cây cầu treo giữ bằng 4 dây cáp thép, mỗi dây đang gánh 85% sức chịu lực tối đa. Bỗng một dây đứt phựt. Ba dây còn lại lập tức phải gánh <code>4 × 85% / 3 = 113%</code> sức chịu lực — thế là dây thứ hai đứt ngay một giây sau, rồi dây thứ ba, rồi cả cây cầu đổ ụp xuống sông. Trong hệ thống phân tán, cú sụp kiểu domino đó gọi là <strong>chết dây chuyền (cascading failure)</strong> — và đó là lý do kế hoạch năng lực phải phân định rạch ròi <strong>N</strong>, <strong>N+1</strong>, <strong>N+2</strong> và <strong>N+1 Zone (Multi-AZ)</strong>.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">T = 0s</span><span class="lz-t">1 trong 3 máy chết đột ngột</span><span class="lz-d">OOM kill (<code>exit 137</code>), treo nhân Linux hoặc lỗi phần cứng làm Node #3 biến mất giữa giờ cao điểm.</span></div>
<div class="lz-step"><span class="lz-k">T = 0,2s</span><span class="lz-t">LB dồn 100% tải sang phần còn lại</span><span class="lz-d">Hai máy sống sót lập tức gánh thêm +50% lưu lượng, nhảy vọt từ <code>79%</code> lên <code>118%</code> năng lực.</span></div>
<div class="lz-step"><span class="lz-k">T = 1s</span><span class="lz-t">Hàng đợi nổ &amp; bão F5</span><span class="lz-d">p99 vượt client timeout; người dùng bấm F5 và app di động tự thử lại, đẩy tải thật lên 150%+.</span></div>
<div class="lz-step"><span class="lz-k">T = 5s</span><span class="lz-t">Vòng xoáy tử thần health-check</span><span class="lz-d">Nếu kiểm sức khoẻ quá gắt bị timeout trên 2 máy đang quá tải, LB đá văng luôn cả 2 máy cuối — sập 503 toàn trang!</span></div>
</div>

<h4>Bản đồ chọn mức dự phòng theo cấp độ dịch vụ</h4>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">N</span><div class="lz-nbody"><div class="lz-ntitle">Không dự phòng (môi trường dev, staging, web cá nhân 1 VPS)</div><div class="lz-nsub">Rẻ nhất, nhưng hễ máy treo hoặc khởi động lại OS là mất dịch vụ ngay. Chỉ chấp nhận được khi downtime 5–15 phút không gây thiệt hại.</div></div></div>
<div class="lz-node"><span class="lz-badge">N+1</span><div class="lz-nbody"><div class="lz-ntitle">Chịu mất 1 máy (tiêu chuẩn cho API không trạng thái trên production)</div><div class="lz-nsub">Cụm sống sót khi 1 máy chết bất ngờ HOẶC 1 máy rút ra deploy cuốn chiếu — nhưng KHÔNG đồng thời cả hai. Phí dự phòng rẻ dần theo quy mô (<code>+50%</code> khi N=2 xuống còn <code>+5%</code> khi N=20).</div></div></div>
<div class="lz-node"><span class="lz-badge">N+2</span><div class="lz-nbody"><div class="lz-ntitle">Chịu mất máy ĐÚNG LÚC đang bảo trì (API lõi Tier-0)</div><div class="lz-nsub">Sống sót khi 1 máy chết bất ngờ <em>ngay trong lúc</em> 1 máy khác đang rút tải để deploy, vá nhân Linux hoặc di chuyển máy chủ. Rất rẻ trên cụm lớn (Demo 3: 19 → 20 máy chỉ tốn +5,3%).</div></div></div>
<div class="lz-node"><span class="lz-badge">N+1 AZ</span><div class="lz-nbody"><div class="lz-ntitle">Dự phòng cấp Availability Zone (Multi-AZ cho SLO 99,95%–99,99%)</div><div class="lz-nsub">Trải đều trên 3 Availability Zones trong cùng một region để mất trọn 1 AZ vẫn còn 2 AZ gánh 100% tải đỉnh (phí nền tối thiểu <code>+50%</code>, tối đa ~66,7% tải mỗi AZ). Nếu chỉ trải trên 2 AZ thì phải trả tới <code>2N</code> (<code>+100%</code> chi phí, tối đa 50% tải mỗi AZ). Lưu ý như Demo 3 Kịch bản C đã chỉ ra: mức 3 AZ tối thiểu (<code>18</code> node) khi mất 1 AZ sẽ đẩy 2 AZ còn lại chạm đúng <code>100%</code> mốc đầu gối (“sống sát nút”), nên cụm lớn cần cộng thêm biên dự phòng để chịu được đồng thời cả mất 1 AZ lẫn microburst hoặc deploy.</div></div></div>
</div>

<div class="callout warn"><p><strong>Còn <code>N+1</code> cho tầng CSDL có trạng thái (PostgreSQL chính) thì sao?</strong> Bạn không thể đặt hai PostgreSQL cùng nhận ghi sau một round-robin load balancer như app Express. Với CSDL, <code>N+1</code> là cặp <strong>Primary + Standby khác AZ</strong> (nhân bản streaming) đi kèm <strong>failover có rào chắn (fencing)</strong>: tuyệt đối không thăng cấp (<code>promote</code>) máy standby khi chưa chắc máy primary cũ đã chết hoặc bị cô lập hoàn toàn, tránh thảm hoạ hai máy cùng nhận ghi (split-brain). Khác với failover app tính bằng mili-giây, chuyển đổi CSDL luôn có <strong>thời gian phục hồi (RTO)</strong> và rủi ro <strong>độ trễ nhân bản (replication lag)</strong> nếu chạy bất đồng bộ — phần này sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Bài 5.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Bài 5.2</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-1-rpo-rto-quy-mo">Bài 6.1</a>.</p></div>

<h4>Chuyện thật từ các hệ thống lớn &amp; góc nhìn kẻ xấu</h4>
<ul>
<li><strong>Tăng năng lực MỘT node thay vì mua thêm máy mù quáng — Discord (2022–2023):</strong> Theo blog kỹ thuật chính thức của Discord (03/2023), khi vận hành kho hàng nghìn tỉ tin nhắn, họ chuyển từ <strong>177 nút Cassandra</strong> xuống còn <strong>72 nút ScyllaDB</strong> và xây dựng <strong>dịch vụ dữ liệu (data services) bằng Rust có gom request trùng (request coalescing)</strong> — kéo p99 đọc tin cũ từ <code>40–125 ms</code> xuống <code>15 ms</code> và p99 ghi từ <code>5–70 ms</code> xuống <code>5 ms</code> (phân tích sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Bài 12.5</a>). Bài học vàng cho kế hoạch năng lực: trước khi nhân đôi số máy để mua headroom, hãy kiểm xem tối ưu truy vấn chậm, gom request trùng hay nâng cấp kiến trúc dịch vụ/lưu trữ có giúp tăng bền vững năng lực mỗi node hay không.</li>
<li><strong>Rủi ro gom vào một region / một AZ — AWS <code>us-east-1</code> (07/12/2021 &amp; 19–20/10/2025):</strong> Các bản tóm tắt sự cố chính thức của AWS cho thấy khi hệ thống mạng hoặc tự động hoá DNS trong một region lớn gặp trục trặc, hiệu ứng dây chuyền lan khắp các dịch vụ phụ thuộc (EC2, NLB, Lambda, ECS/EKS) và làm nghẽn các tầng điều khiển còn lại (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài 12.3</a>). Đó là lý do dịch vụ lõi Tier-0 tính <code>N+1 AZ</code> trên 3 AZ trong cùng một region (và bậc cao nhất tính đa region) chứ không đặt toàn bộ trứng vào một giỏ.</li>
<li><strong>Góc kẻ xấu (Tấn công lớp ứng dụng vào endpoint tốn kém — application-layer resource exhaustion):</strong> Kẻ tấn công không cần mạng botnet khổng lồ để đánh sập một cụm <code>N+1</code> — chúng chỉ cần tìm đúng một endpoint nặng chưa được cache (tìm kiếm toàn văn, xuất PDF, băm mật khẩu) và bơm tải vừa đủ đẩy một node vượt điểm gãy. Khi node đó treo health-check và bị load balancer loại ra, tải của nó đổ sang các node kế tiếp, hạ gục cả cụm theo hiệu ứng domino với chi phí tấn công rất rẻ! <strong>Cách phòng:</strong> tách đường dẫn <code>/healthz</code> siêu nhẹ (tuyệt đối không chạy câu SQL nặng trong health-check của LB), siết giới hạn tần suất theo từng endpoint đắt ở biên (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>; sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>), bật bỏ tải sớm <code>503</code> trước khi node kẹt cứng, và cấu hình <em>ngưỡng loại tối đa (max ejection %)</em> để LB không bao giờ tự tay đá văng sạch cả cụm.</li>
</ul>

<h4>Demo 4 — Giết chết một máy ngay giữa giờ cao điểm: cụm <code>N=3</code> vs. cụm <code>N+1=4</code> sau Load Balancer thật</h4>
<p>Chạy <code>chay/vhl-2-2-headroom/04-mat-mot-may-giua-gio-cao-diem.mjs</code> trên Node 22+ (không cần gói npm ngoài). Chương trình dựng một Load Balancer HTTP thật (quay vòng round-robin) ở cổng <code>127.0.0.1:19843</code> đứng trước các máy chủ backend độc lập ở cổng <code>19844..19848</code> (mỗi node có <code>4 khe × 42 ms</code>, trần lý thuyết ~95 req/s) dưới tải đỉnh mô hình mở Poisson <code>225 req/s</code> với mục tiêu SLO <code>p99 &lt;= 140 ms</code>. Đúng giây <code>t = 1,4 s</code> — ngay giữa giờ cao điểm — script <strong>giết đột ngột một node backend</strong> (cắt phăng toàn bộ socket TCP như mất điện hoặc OOM <code>exit 137</code>). So sánh trực tiếp Kịch bản A (<code>N = 3 → 2</code>) với Kịch bản B (<code>N+1 = 4 → 3</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-2-headroom/04-mat-mot-may-giua-gio-cao-diem.mjs (trich phan cot loi)</span>
<span class="tok-comment">// Dung giay thu 1.4 giua gio cao diem, giet dot ngot node cuoi cung:</span>
if (!killed &amp;&amp; elapsed &gt;= PHASE_BEFORE_MS) {
  killed = true;
  backends[backends.length - 1].killAbruptly(); <span class="tok-comment">// cat sach socket giong OOM / mat dien</span>
}
<span class="tok-comment">// Load balancer phat hien loi ket noi, loai cong chet va don 100% tai sang cac node con song:</span>
proxyReq.on('error', () =&gt; {
  unhealthy.add(target.port);
  if (!res.headersSent) { res.writeHead(502); res.end('backend died'); }
});</code></pre>

<pre><code class="language-bash">node chay/vhl-2-2-headroom/04-mat-mot-may-giua-gio-cao-diem.mjs</code></pre>

<p>Kết quả một lần chạy thật đo trên máy soạn (macOS arm64, Node 26.8.1 — con số chi tiết sẽ dao động nhẹ mỗi lần chạy, nhưng tương phản giữa Kịch bản A và B luôn rõ rệt):</p>

<div class="out">=== DEMO 4: MAT 1 MAY GIUA GIO CAO DIEM — CUM N=3 VS CUM N+1=4 (SERVER THAT) ===
Tai dinh mo hinh MO (Poisson): 225 req/s | 1 node: 4 khe x 42ms (tran ly thuyet ~95 req/s) | SLO p99 &lt;= 140ms

--- KICH BAN A: Cum N = 3 node (khong co du phong N+1) ---
Pha TRUOC khi mat (3 node, util ly thuyet 79%): OK=326/329 (SLI 99.1%) | p50=43.6ms | p99=65.8ms | 502=3 | TimeO=0 | Err=0
Pha SAU khi mat   (2 node, util ly thuyet 118%): OK=337/490 (SLI 68.8%) | p50=186.9ms | p99=346.4ms | 502=0 | TimeO=76 | Err=77
Ket luan: VO SLO / QUA TAI DAY CHUYEN (thieu du phong N+1)

--- KICH BAN B: Cum N+1 = 4 node (co du phong chiu mat 1 may) ---
Pha TRUOC khi mat (4 node, util ly thuyet 59%): OK=305/307 (SLI 99.3%) | p50=43.0ms | p99=45.2ms | 502=2 | TimeO=0 | Err=0
Pha SAU khi mat   (3 node, util ly thuyet 79%): OK=503/503 (SLI 100.0%) | p50=43.4ms | p99=60.8ms | 502=0 | TimeO=0 | Err=0
Ket luan: SONG SOT DAT SLO (mat 1 may khong gay su co lon)</div>

<p>Đọc thật kỹ bốn dòng số đo đó — chúng đáng giá hơn cả trăm trang lý thuyết:</p>
<ul>
<li>Để ý <code>502=3</code> (Kịch bản A) và <code>502=2</code> (Kịch bản B) ở Pha TRƯỚC: đó chính là 2–3 request đang nằm dở trên node vừa chết đúng mili-giây mất nguồn. Ngay cả với cụm <code>N+1</code> khoẻ mạnh, một cú chết bất ngờ vẫn làm rơi vài request đang bay trong máy chết đó (còn khi deploy có kế hoạch thì bạn rút cạn kết nối êm ái trước nên rơi = 0 — xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy VPS 14.2</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a>).</li>
<li><strong>Ở Kịch bản A (<code>N = 3 → 2</code>):</strong> Mất 1 máy đẩy 2 máy còn lại từ <code>79%</code> nhảy vọt lên <code>118%</code>. Tỉ lệ thành công sụp xuống <code>SLI = 68,8%</code> (<code>337/490</code>), <code>p50</code> tăng hơn 4 lần lên <code>186,9 ms</code>, <code>p99</code> vỡ tung SLO <code>140 ms</code> lên <code>346,4 ms</code>, và <code>153</code> request thất bại (<code>76</code> timeout + <code>77</code> lỗi kết nối/proxy).</li>
<li><strong>Ở Kịch bản B (<code>N+1 = 4 → 3</code>):</strong> Mất 1 máy chỉ đưa 3 máy còn lại từ <code>59%</code> lên <code>79%</code> — vẫn nằm dưới điểm gãy. Toàn bộ request sau cú mất máy đều thành công (<code>503/503</code>, <code>SLI = 100,0%</code>), <code>p50</code> giữ nguyên <code>43,4 ms</code>, và <code>p99</code> chỉ nhích nhẹ từ <code>45,2 ms</code> lên <code>60,8 ms</code> — vẫn nằm rất xa trần SLO <code>140 ms</code>! Người dùng thậm chí không hay biết một máy chủ vừa chết.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dựng <code>N+1</code> cho app server nhưng bỏ quên một nút thắt đơn ở CSDL phía sau.</strong> Thêm container Express thứ 4 giúp tăng năng lực HTTP, nhưng nếu mỗi container mở <code>connection_limit = 30</code> nối thẳng vào một PostgreSQL chính có <code>max_connections = 100</code> (chỗ trống thật cho ứng dụng chỉ là <code>max_connections − 3 = 97</code> vì PostgreSQL dành mặc định 3 khe cho <code>superuser_reserved_connections</code>), thì tăng từ 3 lên 4 node (<code>120 &gt; 97</code>) sẽ khiến DB từ chối kết nối mới (<code>FATAL: sorry, too many clients already</code>), các node mới không lên được và request lỗi hàng loạt (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Bài 5.3</a>)! Mọi tầng trên đường đi request — LB, app, Redis, pooler, DB chính/standby — đều phải có số đo năng lực và kế hoạch dự phòng riêng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Chứng nhận năng lực theo quý (Quarterly Capacity Certification — đo lại sau mỗi bản phát hành lớn):</strong> Năng lực một node KHÔNG phải hằng số vĩnh viễn. Nâng phiên bản Node.js, thêm một middleware ghi log nặng, hay lọt một câu SQL thiếu chỉ mục có thể âm thầm cắt giảm đáng kể công suất mỗi node (ví dụ mất 20–40% RPS an toàn như bạn sẽ tự thử ở Bài thực hành 1). Đội vận hành chạy tự động bài thử step-load mô hình mở định kỳ và theo dõi chỉ số <em>RPS đạt SLO trên mỗi vCPU</em> qua từng bản phát hành (sẽ học sâu hơn ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a> và <a href="/courses/kubernetes">Kubernetes</a>).</li>
<li><strong>Mô hình năng lực sống (Capacity Model quản lý bằng mã/bảng tính):</strong> Mọi dịch vụ lõi đều có công thức rõ ràng nối thẳng <em>Tải đỉnh dự báo (Bài 2.1) ÷ Mốc đầu gối 1 node (Bài 2.2) × chính sách Headroom &amp; N+k</em> sang ngân sách cloud hằng tháng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>).</li>
<li><strong>Chuẩn dự phòng phân theo cấp độ dịch vụ (Tier policy):</strong> Tier-0 (đăng nhập, thanh toán, đặt phòng LabFlow) bắt buộc tối thiểu <code>N+2</code> hoặc <code>N+1 AZ</code> trên 3 AZ trong cùng một region; Tier-1 giữ <code>N+1</code>; còn công cụ nội bộ Tier-2 chạy <code>N</code> để tối ưu chi phí.</li>
<li><strong>Chứng minh N+1 bằng diễn tập giết máy thật (không chỉ trên giấy):</strong> Đội vận hành định kỳ rút tải hoặc tắt thử một node production (hoặc cô lập thử 1 AZ trong ngày diễn tập chaos, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Bài 11.1</a>) ở khung giờ tải trung bình để chắc chắn load balancer chuyển hướng sạch và các máy sống sót vẫn đạt SLO.</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống — 08:05 sáng ngày mở đăng ký LabFlow (khớp Demo 3 Kịch bản A):</strong> Bạn đã dựng <code>2</code> node Express (mỗi node định mức đầu gối <code>150 req/s</code>) cho đỉnh Kế hoạch <code>177 req/s</code> — tức <code>59,0%</code> tải mỗi node (dư <code>41,0%</code> headroom tưởng rất khoẻ!). Đột nhiên Node #2 chết OOM <code>Exited (137)</code> do một đợt phình bộ nhớ bất ngờ. Load balancer dồn toàn bộ <code>177 req/s</code> sang <code>1</code> node duy nhất còn sống (Node #1), đẩy nó từ <code>59,0%</code> nhảy thẳng lên <code>118,0%</code> mức đầu gối; gặp thêm microburst 10 giây là vượt điểm gãy, <code>p99</code> phóng vượt xa ngưỡng SLO <code>100 ms</code> và timeout bắt đầu nổ. Thứ tự hành động:</p>
<ol>
<li><strong>Cầm máu và bảo vệ node còn sống trước tiên (phút 0–2):</strong> Kiểm ngay ngưỡng health-check của load balancer để chắc chắn nó <em>không</em> đá văng Node #1 đang chậm (tránh sập 503 toàn trang). Xác nhận bỏ tải sớm (<code>503 + Retry-After</code>) và giới hạn tần suất ở biên đang bật để Node #1 phục vụ 200 OK đều đặn trong ngưỡng an toàn thay vì để 100% người dùng cùng timeout (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>).</li>
<li><strong>Gạt công tắc tắt tính năng phụ ngay lập tức (phút 2–3):</strong> Tắt toàn bộ nhánh Tier-2 (thống kê, xuất CSV, trợ lý AI) để trả ngay CPU, RAM và khe kết nối PostgreSQL cho luồng đăng nhập và đặt phòng lõi.</li>
<li><strong>Bù lại node mới an toàn mà không gây bão kết nối DB (phút 3–6):</strong> Bật lại Node #2 — đồng thời bổ sung Node #3 lên đúng chuẩn <code>N+1</code> — và kiểm kỹ <code>connection_limit</code> sao cho <code>số node × pool &lt; max_connections − 3</code> (trừ 3 khe mặc định của <code>superuser_reserved_connections</code>). Chờ readiness xanh và làm nóng xong mới mở lưu lượng đầy đủ.</li>
<li><strong>Kiểm tra độ trễ hạ nguồn bằng Định luật Little (phút 5–8):</strong> Nếu Node #2 và #3 đã lên mà <code>p99</code> vẫn cao, soi ngay <code>in-flight L</code> và truy vấn chậm/khoá trên PostgreSQL — rất có thể chính một câu SQL chậm kéo <code>L = λ × W</code> phình to mới là thủ phạm làm Node #2 chết OOM ngay từ đầu!</li>
<li><strong>Giữ bằng chứng &amp; nâng chuẩn kế hoạch năng lực (sau sự cố):</strong> Lưu lại log trước khi container Node #2 bị xoá, chạy lại bài thử step-load kiểu Demo 1 trên bản build hiện tại, rồi nâng kế hoạch ngày mở đăng ký từ 2 node lên tối thiểu <code>N+1 = 3</code> (hoặc <code>N+2 = 4</code>) kèm giới hạn RAM chặt.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] “Test tải cho thấy một server Node.js chạy tối đa được 214 req/s trước khi treo. Vậy dịch vụ 400 req/s anh thuê 2 server có đủ không?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Không đủ, vì ba lý do. Thứ nhất, <code>214 req/s</code> là trần bão hoà nơi <code>p99</code> đã vỡ tan SLO — năng lực định mức thật của 1 node phải lấy ở <em>đầu gối đường cong</em> (ví dụ <code>150 req/s</code> trong Demo 1, khoảng 70% trần lý thuyết). Thứ hai, phải trừ khoảng dư cho sóng ngắn 10 giây, dọn rác GC và deploy. Thứ ba, chạy đúng 2 node (không có <code>N+1</code>) thì mất 1 máy là dồn 100% tải lên máy còn lại và sập tức thì.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Sao không đợi lúc nào có lỗi 5xx mới coi là vượt năng lực node?” (Trả lời: Vì thời gian chờ tăng theo <code>ρ / (1 − ρ)</code>, <code>p99</code> đã phá vỡ SLO ngay khi lỗi vẫn bằng 0% — như ở bậc 125/s của Thực hành 1; tới khi timeout nổ ở 215/s trong Demo 1 thì hệ thống đã rơi qua điểm gãy nơi thông lượng tốt còn tụt ngược xuống.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đánh đồng trần thông lượng tối đa (hoặc CPU 100%) với năng lực khai thác an toàn.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 năm] “Biểu đồ lưu lượng đang phẳng lì ở 110 req/s, nhưng số kết nối mở trên máy chủ Express đột ngột tăng 5 lần rồi API timeout hàng loạt. Giải thích sao?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Theo Định luật Little (<code>L = λ × W</code>), số kết nối đồng thời <code>L</code> tỉ lệ thuận với độ trễ trung bình <code>W</code> ngay cả khi tốc độ đến <code>λ</code> không đổi. Khi hạ nguồn (câu SQL thiếu chỉ mục, khoá bảng, hay API bên ngoài) chậm từ 20 ms lên 100–160 ms, số khe cần thiết lập tức tăng 5–8 lần, làm cạn pool kết nối và đẩy hàng đợi phình nổ <code>L</code> (đúng như Demo 2 Phần A đã đo).</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Dev chạy <code>ab -c 16</code> trên staging báo 0 lỗi — tại sao staging không bắt được lỗi này?” (Trả lời: Bẫy Coordinated Omission — <code>ab -c 16</code> là mô hình đóng nên khoá cứng <code>L &lt;= 16</code>; khi server chậm đi, <code>ab</code> tự giảm tốc độ gửi xuống <code>λ = 16 / W</code> thay vì giữ nguyên 110 req/s như người dùng thật.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Kết luận vội “bị DDoS ẩn” hoặc tăng mù <code>maxSockets</code> mà không soi độ trễ <code>W</code> của hạ nguồn.</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 năm] “Cụm 2 node hiện chạy 59% tải vào giờ cao điểm (dư tới 41% headroom). Dư hơn 40% vậy đã quá an toàn chưa?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Chưa an toàn, vì tỉ lệ phần trăm headroom che giấu độ hạt của cụm nhỏ. Trên cụm 2 node, mất 1 node là mất đứt 50% năng lực — đẩy node còn lại lên <code>2 × 59% = 118%</code> (Demo 3 Kịch bản A), gây vỡ p99 và sập dây chuyền. Cụm nhỏ phải lấy <code>max(N_headroom, N_min + 1)</code> — tức 3 node — chứ không nhìn mỗi phần trăm headroom.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Thế cụm lớn 12 node thì chỉ cần <code>N+1 = 13</code> node là đủ chưa?” (Trả lời: Vẫn chưa! 13 node bình thường đã chạy 92,3% tải và mất 1 máy là kịch 100%, không còn chỗ cho microburst hay deploy cuốn chiếu; vẫn phải lấy <code>max(N_headroom, N_min + 1)</code> — tức 19 node nếu cần 35% headroom.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Học thuộc máy móc một công thức (“cứ CPU 50%” hoặc “cứ N+1”) mà không kiểm cả tải lúc bình thường lẫn tải sau khi mất máy.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ năm] “Hãy thiết kế kế hoạch năng lực và dự phòng đa AZ (Multi-AZ) cho API đặt phòng Tier-0 sao cho mất trọn một AZ vẫn đạt SLO mà không phải trả gấp đôi hoá đơn máy chủ.”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Thứ nhất, trải đều trên <strong>3 AZ</strong> thay vì 2 AZ: mất 1 trong 3 AZ chỉ mất 33% năng lực (phí dự phòng nền <code>+50%</code>, tối đa ~66% tải đỉnh mỗi AZ), trong khi chỉ dùng 2 AZ buộc phải chạy <code>2N</code> (<code>+100%</code> chi phí, gấp đôi hoá đơn). Thứ hai, tách lớp đọc/ghi CSDL (PostgreSQL chính + bản sao standby khác AZ đã đo RTO) và tính lại <code>max_connections</code> + PgBouncer cho các AZ sống sót. Thứ ba, kết hợp tăng máy trước sự kiện biết trước, bỏ tải sớm <code>503</code> trên từng node và diễn tập cô lập thử 1 AZ định kỳ để kiểm chứng thay vì đoán trên giấy.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Làm sao ngăn load balancer đá văng sạch cả cụm khi 1 node chết làm các node còn lại chậm lên một chút?” (Trả lời: Tách <code>/healthz</code> khỏi truy vấn nặng, bật bỏ tải sớm để các node sống vẫn trả nhanh, và đặt trần tỉ lệ loại máy tối đa / ngưỡng panic trên load balancer.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Thiết kế app 3 AZ rất đẹp nhưng quên CSDL vẫn nằm ở 1 AZ duy nhất, hoặc chưa bao giờ diễn tập mất AZ thật.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Thấy một bản phát hành chậm hơn 50% cắt mạnh năng lực 1 node (Demo 1):</strong> Chạy <code>BASE_SERVICE_MS=42 node chay/vhl-2-2-headroom/01-tang-tai-tung-bac-node-that.mjs</code> (Node 22+, không cần gói npm ngoài; có thể thêm <code>STEP_MS=3000</code> nếu muốn chạy nhanh, hoặc giữ mặc định 10 giây để ít nhiễu). Quan sát trần lý thuyết tụt từ <code>~214</code> xuống <code>~143 req/s</code>, còn <strong>mốc định mức 1 node tụt từ <code>150</code> xuống <code>90 req/s</code></strong> (bậc cao nhất đạt SLO tụt từ <code>185</code> xuống <code>90 req/s</code>), ở <code>125 req/s</code> độ trễ <code>p99</code> vượt SLO <code>100 ms</code> dù <code>0,0%</code> lỗi, và tới mốc đầu gối cũ (<code>150 req/s</code>) lỗi timeout đã nổ trên <code>60%</code>.</li>
<li><strong>Kích nổ tràn bể kết nối theo Định luật Little sớm hơn khi tăng tải (Demo 2):</strong> Chạy <code>TARGET_RPS=160 node chay/vhl-2-2-headroom/02-little-ket-noi-va-db-cham.mjs</code> (cần có lệnh <code>ab</code> cho Phần B: macOS có sẵn; Linux cài <code>sudo apt install apache2-utils</code>; Windows dùng WSL hoặc đặt <code>AB_BIN</code>). Thấy ngay ở <code>W_db = 95 ms</code>, nhu cầu khe đã là <code>15,2 &gt; 12</code> khiến <code>p99</code> vọt sát <code>~490 ms</code> (<code>L_dinh &gt; 55</code>), tới <code>160 ms</code> có hơn <code>150</code> timeout — trong khi <code>ab -c 16</code> ở Phần B vẫn báo <code>failed=0</code>!</li>
<li><strong>So cái giá đắt đỏ của 2 AZ (<code>2N</code>) so với 3 AZ khi năng lực node giảm (Demo 3):</strong> Chạy <code>NODE_SAFE_RPS=110 COST_PER_NODE=30 ZONES=2 node chay/vhl-2-2-headroom/03-tinh-headroom-va-n-cong-k.mjs</code>. Xác nhận ở Kịch bản B (<code>227 req/s</code>), dự phòng mất 1 trong 2 AZ đòi <code>6 node</code> (<code>$180/tháng</code> — gấp đôi chi phí <code>N = 3</code> là <code>$90</code>), còn Kịch bản C (<code>1.800 req/s</code>) nhảy lên tới <code>34 node</code> (<code>$1020/tháng</code>).</li>
<li><strong>Ép tải cụm thật cao hơn nữa để thấy lúc nào <code>N+1 = 4</code> bắt đầu tiến sát mép SLO (Demo 4):</strong> Chạy <code>PEAK_RPS=265 node chay/vhl-2-2-headroom/04-mat-mot-may-giua-gio-cao-diem.mjs</code>. So Kịch bản A (<code>N = 3 → 2</code>, tải <code>139%</code>, SLI sập xuống dưới <code>45%</code>) với Kịch bản B (<code>N+1 = 4 → 3</code>, tải <code>93%</code>, SLI vẫn giữ gần <code>100%</code> nhưng <code>p99</code> tăng hơn gấp đôi áp sát ngưỡng <code>140 ms</code>) — thấy tận mắt dấu hiệu đã tới lúc nâng từ <code>N+1</code> lên <code>N+2</code> hoặc thêm máy.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn đã tự chạy đủ cả 4 biến thể trên máy mình, thấy mốc định mức tụt từ <code>150</code> xuống <code>90 req/s</code> (và bậc <code>125/s</code> vượt 100 ms SLO dù 0% lỗi) ở Bài 1, xác nhận dòng <code>W_db=95ms</code> tràn bể 12 khe trong khi <code>ab</code> vẫn <code>failed=0</code> ở Bài 2, đối chiếu đúng mốc 2 AZ <code>6 node / $180</code> và <code>34 node / $1020</code> ở Bài 3, và ở Bài 4 xác nhận Kịch bản A rơi xuống dưới <code>50%</code> SLI còn Kịch bản B vẫn giữ <code>&gt;= 98%</code> SLI kèm <code>p99</code> tăng rõ rệt.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SLO-Compliant Capacity (Năng lực đạt SLO)</span><span class="v">Tốc độ request ổn định cao nhất mà 1 node (hoặc cụm) phục vụ được khi cả p99 và tỉ lệ lỗi vẫn nằm trong SLO — luôn thấp hơn max RPS.</span></div>
<div class="kv"><span class="k">Knee of the Curve (Đầu gối đường cong)</span><span class="v">Vùng tải (~65–80%) nơi hàng đợi bắt đầu hình thành và p99 bẻ cong đi lên; là mốc neo an toàn nhất để định mức năng lực 1 node.</span></div>
<div class="kv"><span class="k">Breaking Point / Cliff (Điểm gãy / Vách đá)</span><span class="v">Điểm bão hoà nơi hàng đợi phình vô hạn, timeout nổ hàng loạt và thông lượng thành công tụt ngược trở lại (suy giảm ngược).</span></div>
<div class="kv"><span class="k">Little’s Law — L = λ × W (Định luật Little)</span><span class="v">Số việc đồng thời trung bình bằng thông lượng nhân thời gian lưu trung bình; chứng minh hạ nguồn chậm nhân số kết nối lên dù lưu lượng không đổi.</span></div>
<div class="kv"><span class="k">Coordinated Omission (Bỏ sót có phối hợp)</span><span class="v">Lỗi đo ở công cụ mô hình đóng (như <code>ab -c</code>): tự giảm tốc độ gửi khi server chậm, che giấu hoàn toàn vụ tràn hàng đợi ngoài đời thật.</span></div>
<div class="kv"><span class="k">Headroom (Khoảng dư)</span><span class="v">Phần năng lực chủ động để trống giữa tải đỉnh dự báo và trần đạt SLO nhằm hứng microburst, deploy, bảo trì, tăng trưởng và mất máy.</span></div>
<div class="kv"><span class="k">N+1 / N+2 Redundancy (Dự phòng N+1 / N+2)</span><span class="v">Chạy dư 1 (hoặc 2) node so với mức tối thiểu để cụm vẫn đạt SLO khi 1 máy chết bất ngờ (hoặc chết ngay lúc 1 máy khác đang deploy).</span></div>
<div class="kv"><span class="k">Cascading Failure (Chết dây chuyền)</span><span class="v">Sụp đổ domino khi 1 máy chết đẩy tải dồn làm quá tải các máy còn lại, kéo theo bão retry và bị load balancer loại sạch cả cụm.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không bao giờ tính số server từ “max RPS trước khi treo”: vì thời gian chờ tăng phi tuyến theo <code>ρ / (1 − ρ)</code>, hãy đo từng node bằng <strong>step-load mô hình mở (Poisson)</strong> (bậc đủ dài, ví dụ ≥10 s, và đặt máy phát tải riêng khi đo staging thật) rồi neo định mức ở <strong>đầu gối đường cong</strong> (Demo 1: trần lý thuyết ~214 req/s, vùng đầu gối 150–185 req/s, mốc định mức 150 req/s, điểm gãy 215 req/s, gãy sâu ở 250 req/s chỉ còn 68 OK/s).</li>
<li>Trong vận hành thật, <strong>Định luật Little (<code>L = λ × W</code>)</strong> cảnh báo rằng CSDL chậm sẽ nhân số kết nối đồng thời và làm tràn pool ngay cả khi lưu lượng đến không tăng (Demo 2 Phần A) — đồng thời lật tẩy bẫy <strong>Coordinated Omission</strong> của công cụ đóng như <code>ab -c</code> (Demo 2 Phần B).</li>
<li><strong>Khoảng dư (Headroom)</strong> không có một con số cố định: các mức theo tầng chỉ là ngưỡng khởi điểm tham khảo (cần chốt lại từ số đo tải thật, tốc độ mở rộng và SLO của hệ thống bạn), và phải đo trên <em>cả 5 tài nguyên</em> (CPU, RAM, đĩa, mạng, kết nối — bài học từ sự cố OOM và đầy đĩa của <code>cuongthai.com</code>).</li>
<li>Cụm nhỏ phải dùng <code>max(N_headroom, N_min + 1)</code> vì 41% headroom trên 2 máy vẫn sập lên 118% khi mất 1 máy; cụm lớn phải dùng <code>Headroom + N+1</code> (hoặc <code>N+2</code> chỉ tốn thêm rất ít) vì <code>N+1</code> thuần không đủ biên cho microburst (Demo 3).</li>
<li>Thí nghiệm mất máy trực tiếp (Demo 4) chứng minh ranh giới sống-còn: giết 1 máy giữa đỉnh làm cụm <code>N=3</code> sụp xuống <code>68,8%</code> SLI và <code>346,4 ms</code> p99, trong khi cụm <code>N+1=4</code> giữ vững <code>100,0%</code> SLI và <code>60,8 ms</code> p99.</li>
<li>Tiếp theo ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>, bạn sẽ học cách giữ khoảng dư linh hoạt mà không phải trả tiền máy đỉnh 24/7 — bằng tự co giãn (autoscaling) chọn đúng tín hiệu, tính thời gian khởi động, đặt trần chi phí và tăng máy trước giờ sự kiện.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Handling Overload &amp; Addressing Cascading Failures</span><span class="lc-sub">Đọc các chương chuẩn của Google SRE về vách đá quá tải, chết dây chuyền và nguyên tắc lập kế hoạch năng lực.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Hướng dẫn chính thức về cô lập lỗi đa AZ (Multi-AZ), ổn định tĩnh và tính năng lực dự phòng N+1.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Các bài viết chuyên sâu từ kỹ sư trưởng AWS về bỏ tải, ổn định tĩnh và ngăn chặn sụp đổ dây chuyền.</span></span>
</a>
<a class="link-card" href="https://httpd.apache.org/docs/2.4/programs/ab.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức ApacheBench (ab)</span><span class="lc-sub">Tra cứu cờ <code>-n</code>, <code>-c</code>, <code>-k</code> và hiểu vì sao độ đồng thời cố định biến <code>ab</code> thành công cụ đo mô hình đóng.</span></span>
</a>
<a class="link-card" href="https://grafana.com/docs/k6/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Grafana k6</span><span class="lc-sub">Tra cứu bộ thực thi mô hình mở <code>ramping-arrival-rate</code> và ngưỡng SLO tự động khi test tải staging.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Bằng chứng thực tế về tăng năng lực mỗi node: giảm từ 177 nút Cassandra xuống 72 nút ScyllaDB đồng thời hạ mạnh p99.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Autoscaling that works: signals, warm-up time, limits and scaling ahead of events|||2.3 — Tự co giãn chạy được: tín hiệu, thời gian khởi động, giới hạn và tăng máy trước sự kiện",
      slug: "vhl-2-3-autoscale",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế tự co giãn (autoscaling) chạy được thật ở quy mô lớn: chọn tín hiệu hàng đợi và p99 thay vì CPU%, tính ngân sách khởi động và chống dao động bật–tắt, đặt trần số máy bảo vệ tiền và PostgreSQL, và tăng máy kèm làm nóng Redis trước giờ sự kiện.",
      // tiêu đề Gemini đề xuất (chưa dùng): 2.3 — Autoscaling that works: signals, warm-up, limits & scaling ahead of events|||2.3 — Tự co giãn chạy được: tín hiệu, khởi động, giới hạn và tăng trước sự kiện
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Autoscaling in Production</span>
<h2>Autoscaling that actually works: picking the right signal, budgeting warm-up time, capping risk, and scaling ahead of events</h2>
<p class="lead">In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a> you measured LabFlow’s peaks and sized headroom plus <code>N+1</code> redundancy. Paying for peak-hour servers 24 hours a day wastes money during quiet nights — so teams turn on <strong>autoscaling</strong>. Yet default “scale when CPU &gt; 70%” rules routinely fail in production: they sit blind while queues overflow, launch new machines minutes after users have already left, blow up PostgreSQL connection limits, or burn through a month’s budget during a bot flood. In this lesson you will compare CPU-based versus queue/latency autoscaling on a live <code>node:http</code> cluster; measure how warm-up time and missing cooldowns break SLOs or trigger flapping; compute safe <code>maxInstances</code> ceilings from both PostgreSQL <code>max_connections</code> and budget fuses; and prove on a real HTTP + Redis cluster why scheduled pre-scaling plus cache pre-warming beats reactive autoscaling every single time on launch day.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-2-auto-scaling">Cloud Fundamentals (AWS) — 5.2 Auto Scaling group</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design — 2.3 Stateless app servers behind a load balancer</a>, and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy to VPS — 14.2 Two machines behind a load balancer</a>: you already know why app servers must be stateless before adding instances, how a load balancer checks <code>/health</code>, and the basic AWS Auto Scaling Group concepts (min, desired, max, target tracking). This lesson skips re-explaining those basics and dives straight into <strong>why autoscaling fails under real traffic and how to engineer it to hold SLOs</strong>: signal selection, cold-start latency budgets, hysteresis/cooldown, database and financial safety fuses, and pre-scaling ahead of scheduled spikes.</p></div>

<h3>1. Choosing the right scaling signal: CPU% vs. queue length, in-flight concurrency, and latency</h3>

<p>Picture a bank branch with two teller windows on the first morning of tuition payment. Each teller needs to type a student ID (2 seconds of hand work) and then wait 38 seconds for the central vault to approve the transfer. If the branch manager watches only “how busy are the tellers’ hands?” (CPU utilization), the dashboard says <strong>25% busy — plenty of room!</strong> Meanwhile, 40 students are already packed out the door waiting 10 minutes each. Looking at the wrong gauge makes you completely blind to a meltdown happening right in front of your eyes.</p>

<p>That exact blind spot happens constantly on <strong>Node.js / Express</strong> backends (and any I/O-bound web API calling PostgreSQL, Redis, or external payment/AI gateways). Most of a request’s wall-clock time is spent <em>waiting on network I/O</em>, not crunching numbers on the CPU. By the time your database connection pool or worker slots are 100% saturated and requests are piling up in memory, CPU usage on the Express container can still sit calmly at <code>15–30%</code>. Conversely, CPU% <em>does</em> work well for CPU-bound workloads — such as Sharp/FFmpeg media transcoding, PDF rendering, or heavy cryptography — where CPU genuinely approaches 70–80% right at the knee of the curve.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Signal 1 · CPU% (Lagging / Blind on I/O)</span><span class="lz-v">Accurate for CPU-bound workers (video, compression, ML). Frequently blind for Node.js/Express APIs where DB pools or downstream calls saturate while CPU stays under 35%.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 2 · In-Flight Requests / Queue Depth (Leading)</span><span class="lz-v">Counts requests currently active or waiting per node (<code>L</code> in Little’s Law). Rises <strong>immediately</strong> the second arrival rate crosses service rate — before timeouts begin.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 3 · Tail Latency p95 / p99 (User-Facing)</span><span class="lz-v">Directly reflects what users feel and protects your latency SLO (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>). Must be paired with a downstream check so you do not scale app nodes when PostgreSQL is the real bottleneck.</span></div>
<div class="lz-layer"><span class="lz-k">Signal 4 · Queue Length &amp; Oldest Message Age (Async Workers)</span><span class="lz-v">For Redis/BullMQ or SQS background workers: scale on <em>backlog age</em> (how long the oldest job has waited) or <em>jobs per worker</em>, never on worker CPU%.</span></div>
</div>

<table>
<thead>
<tr><th>Scaling signal</th><th>Best suited for</th><th>Main strength</th><th>Hidden failure mode</th></tr>
</thead>
<tbody>
<tr><td><strong>CPU utilization (%)</strong></td><td>CPU-bound services (media, compute, compression)</td><td>Built into every cloud/orchestrator out of the box</td><td>Stays low (<code>15–30%</code>) on I/O-bound Express APIs even while queues explode</td></tr>
<tr><td><strong>In-flight concurrency / Queue length</strong></td><td>I/O-bound HTTP APIs (Express, Next.js SSR, Spring Boot)</td><td>Leading indicator; reacts within seconds before timeouts hit</td><td>Requires exposing a custom metric from LB or app middleware</td></tr>
<tr><td><strong>Latency (p95 / p99)</strong></td><td>Latency-sensitive Tier-0 user journeys</td><td>Directly tied to user experience and SLO burn</td><td>Can scale app nodes uselessly if latency came from a locked DB table</td></tr>
<tr><td><strong>Queue depth &amp; Oldest job age</strong></td><td>Background workers (email, billing, IoT ingestion)</td><td>Matches real backlog SLA (e.g., “process within 60s”)</td><td>Must cap workers so they do not overwhelm downstream APIs/DB</td></tr>
<tr><td><strong>Memory utilization (%)</strong></td><td>Almost NEVER as a standalone scale-out trigger</td><td>Useful for alerting and OOM protection only</td><td>A memory leak climbs forever ⇒ scales straight to <code>maxInstances</code> and burns cash</td></tr>
</tbody>
</table>

<h4>Demo 1 — CPU% vs. In-Flight Queue &amp; p99 on a real <code>node:http</code> cluster</h4>
<p>Run <code>chay/vhl-2-3-autoscale/01-tin-hieu-cpu-vs-hang-doi.mjs</code> on Node 22+ (no external packages). It spins up a real HTTP Load Balancer at <code>127.0.0.1:19820</code> fronting real dynamic backend servers (<code>19821..19825</code>, <code>min=2</code>, <code>max=5</code>). Each backend models an I/O-bound LabFlow Express container with <code>4</code> concurrent DB slots averaging <code>~38 ms</code> of I/O wait (theoretical ceiling <code>~105 req/s</code> per node). Note clearly what is measured versus simulated: <strong>HTTP traffic, <code>inFlight/node</code>, queue depth <code>Q</code>, <code>p99</code> latency, and timeouts are measured live</strong> on the real <code>node:http</code> cluster, whereas per-node CPU% (<code>CPU_sim</code>) is <strong>modeled</strong> via the formula <code>6 + rps × 0.22%</code> (representing ~6% idle overhead plus light per-request CPU on 1 vCPU, since all backend servers share one local Node.js process). Under identical open-loop Poisson traffic — calm <code>80 req/s</code> for 2 seconds, then a spike to <code>250 req/s</code> for 5.5 seconds — we run <strong>Policy A (CPU &gt;= 70%)</strong> and <strong>Policy B (in-flight/node &gt;= 3.2 or p99 &gt; 90 ms)</strong> back to back:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-3-autoscale/01-tin-hieu-cpu-vs-hang-doi.mjs (core control loop)</span>
const canScaleOut = !scalingInProgress &amp;&amp; nodes.length &lt; MAX_NODES;
if (policyMode === 'cpu') {
  <span class="tok-comment">// Policy A: default cloud template — watches only average CPU%</span>
  if (canScaleOut &amp;&amp; avgCpu &gt;= CPU_TARGET_PCT) {
    scalingInProgress = true;
    scaleEvents++;
    await addNode(false);
    setTimeout(() =&gt; { scalingInProgress = false; }, WARMUP_MS + 100);
  }
} else if (policyMode === 'queue') {
  <span class="tok-comment">// Policy B: watches leading queue pressure (in-flight/node) + user-facing p99</span>
  if (canScaleOut &amp;&amp; (avgInFlight &gt;= 3.2 || winP99 &gt; 90)) {
    scalingInProgress = true;
    scaleEvents++;
    const addCount = avgInFlight &gt;= 6.0 &amp;&amp; nodes.length + 2 &lt;= MAX_NODES ? 2 : 1;
    for (let k = 0; k &lt; addCount; k++) await addNode(false);
    setTimeout(() =&gt; { scalingInProgress = false; }, WARMUP_MS + 100);
  }
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-3-autoscale/01-tin-hieu-cpu-vs-hang-doi.mjs</code></pre>

<p>Single-run output on the authoring machine (macOS arm64, Node 26.8.1 — live HTTP queue/latency/timeout measurements paired with modeled I/O-bound <code>CPU_sim</code>; exact milliseconds on your machine will vary slightly, while the contrast between Policy A and Policy B stays dramatic):</p>

<div class="out">=== DEMO 1: TIN HIEU AUTOSCALE — CPU% VS HANG DOI (IN-FLIGHT) &amp; DO TRE P99 ===
Cum node:http that (127.0.0.1:19820) | min=2..max=5 | 1 node: 4 khe I/O x ~38ms (~105 req/s ly thuyet)
Tai mo hinh MO (Poisson): Yen a 80 req/s (2000ms) -&gt; Dinh 250 req/s (5500ms) | Warmup=400ms
Luu y: inFlight/Q/p99/TimeO do that tren HTTP; CPU_sim la mo phong I/O-bound (6 + rps*0.22%)

--- CHINH SACH A: Chi co gian theo CPU% (nguong &gt;= 70%) ---
t= 0.5s | ready=2/2 | CPU_sim=15.0% | inFlight/node= 1.5 | Q=  0 | p99= 48ms | -
t= 2.0s | ready=2/2 | CPU_sim=15.9% | inFlight/node= 2.5 | Q=  0 | p99= 44ms | -
t= 2.5s | ready=2/2 | CPU_sim=26.5% | inFlight/node=13.5 | Q= 19 | p99=114ms | -
t= 3.5s | ready=2/2 | CPU_sim=28.9% | inFlight/node=47.5 | Q= 87 | p99=271ms | -
t= 4.0s | ready=2/2 | CPU_sim=29.5% | inFlight/node=51.0 | Q=112 | p99=352ms | -
t= 5.0s | ready=2/2 | CPU_sim=29.8% | inFlight/node=43.5 | Q=119 | p99=352ms | -
t= 7.5s | ready=2/2 | CPU_sim=29.1% | inFlight/node=44.0 | Q=188 | p99=353ms | -
Ket qua pha DINH (250 req/s): OK=332/1347 (SLI 24.6%) | TimeO=1015 | Err=0 | p50=350.0ms | p99_toan_pha=350.0ms | p99_on_dinh(t&gt;=4s)=350.0ms | Scale=0 lan -&gt; 2 node
Danh gia: VO SLO HOAN TOAN (tin hieu mu — khong scale)

--- CHINH SACH B: Co gian theo In-flight/node (&gt;= 3.2) &amp; p99 (&gt; 90ms) ---
t= 0.5s | ready=2/2 | CPU_sim=15.0% | inFlight/node= 1.0 | Q=  0 | p99= 44ms | -
t= 2.0s | ready=2/2 | CPU_sim=15.9% | inFlight/node= 2.5 | Q=  0 | p99= 43ms | -
t= 2.5s | ready=2/4 | CPU_sim=26.7% | inFlight/node=13.0 | Q= 18 | p99=112ms | +2 (inFlight=13.0/node, p99=112ms)
t= 3.0s | ready=4/4 | CPU_sim=18.0% | inFlight/node= 8.5 | Q= 19 | p99=159ms | -
t= 3.5s | ready=4/5 | CPU_sim=26.4% | inFlight/node= 2.5 | Q=  0 | p99=164ms | +1 (inFlight=2.5/node, p99=164ms)
t= 4.0s | ready=5/5 | CPU_sim=17.3% | inFlight/node= 2.8 | Q=  0 | p99= 44ms | -
t= 5.5s | ready=5/5 | CPU_sim=16.1% | inFlight/node= 1.6 | Q=  0 | p99= 43ms | -
t= 7.5s | ready=5/5 | CPU_sim=16.8% | inFlight/node= 1.4 | Q=  0 | p99= 43ms | -
Ket qua pha DINH (250 req/s): OK=1347/1347 (SLI 100.0%) | TimeO=0 | Err=0 | p50=39.6ms | p99_toan_pha=155.0ms | p99_on_dinh(t&gt;=4s)=42.9ms | Scale=2 lan -&gt; 5 node
Danh gia: HOI PHUC DAT SLO (luu y: van vo p99 ngan trong luc cho warm-up!)</div>

<p>Look at every column of that run:</p>
<ul>
<li><strong>Policy A (CPU &gt;= 70%) is completely asleep during a disaster:</strong> From <code>t=2.5s</code> to <code>t=7.5s</code>, the live HTTP queue balloons to <code>Q=188</code> waiting requests, <code>p99</code> slams into the <code>350 ms</code> timeout wall, and <code>1,015</code> out of <code>1,347</code> requests time out (<code>SLI = 24.6%</code>). Yet the modeled I/O-bound <code>CPU_sim</code> peaks at just <strong><code>29.8%</code></strong> (at <code>t=5.0s</code>)! So Policy A triggers <strong><code>0</code> scale-outs</strong> and stays frozen at 2 nodes.</li>
<li><strong>Policy B (In-flight + p99) reacts on the very first tick:</strong> At <code>t=2.5s</code>, live <code>inFlight/node = 13.0</code> and <code>p99 = 112 ms</code> immediately trigger <code>+2</code> nodes (<code>2 → 4</code>); at <code>t=3.5s</code>, residual <code>p99 = 164 ms</code> adds <code>+1</code> more (<code>4 → 5</code>). By <code>t=4.0s</code>, queues drop to <code>Q = 0</code>, steady-state <code>p99</code> falls right back to <code>42.9 ms</code>, and <strong>all <code>1,347/1,347</code> requests succeed (<code>SLI = 100.0%</code>, <code>0</code> timeouts)</strong>.</li>
<li><strong>Look closely at the one warning inside Policy B:</strong> Even with the right signal and a super-fast <code>400 ms</code> warm-up, overall spike <code>p99_toan_pha</code> still briefly touched <code>155.0 ms</code> (above the <code>100 ms</code> SLO) while waiting for nodes 3–5 to boot! That tiny clue leads directly to Sections 2 and 4.</li>
</ul>

<p>In production on Kubernetes (which you will study in depth in <a href="/courses/kubernetes">Kubernetes</a>), you configure the exact same idea with <code>HorizontalPodAutoscaler</code> (v2) using custom metrics such as <code>http_requests_in_flight</code> instead of CPU alone (this YAML does not run here because Kubernetes is not installed on the authoring machine; the equivalent control loop just ran in Demo 1 above):</p>

<pre><code class="language-yaml"><span class="tok-comment"># hpa-labflow-api.yaml (reference syntax — requires Kubernetes + metrics adapter; equivalent ran in Demo 1)</span>
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 2
  maxReplicas: 7
  metrics:
    - type: Pods
      pods:
        metric:
          name: http_requests_in_flight
        target:
          type: AverageValue
          averageValue: "3"
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
        - type: Pods
          value: 2
          periodSeconds: 30
    scaleDown:
      stabilizationWindowSeconds: 300   <span class="tok-comment"># scale in slowly to prevent flapping</span>
      policies:
        - type: Pods
          value: 1
          periodSeconds: 60</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — autoscaling on Memory% or blindly scaling app nodes when PostgreSQL is the bottleneck.</strong> First, never use Memory% alone to scale out: a tiny memory leak in an Express handler grows steadily even at 5 req/s, tricking the autoscaler into spawning instances until you hit <code>maxInstances</code> and pay a huge bill for zero extra traffic. Second, before scaling app nodes on <code>p99</code> latency, check <em>where</em> latency lives: if a missing index or table lock in PostgreSQL slowed queries from 20 ms to 300 ms, launching 5 more Express containers will NOT speed up PostgreSQL — it will flood the database with more connections and turn a slowdown into a total outage (you will handle database contention directly in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">Lesson 5.4</a>).</p></div>

<h3>2. Warm-up time, cold starts, and stopping scale flapping</h3>

<p>Imagine an airport terminal where security queues suddenly double. Calling an off-duty screening officer at home does not open a new lane in 0 seconds: the supervisor notices the queue (detect), makes the call (trigger), the officer commutes to the airport (provision), puts on their badge and boots the X-ray belt (boot &amp; connect), runs a test bag through (readiness check), and only <em>then</em> starts clearing passengers. Every extra minute in that chain is a minute where the existing lanes drown.</p>

<p>In production operations, <strong>warm-up time (total time to serve)</strong> is the sum of five sequential delays — and teams routinely forget steps 1, 4, and 5 when estimating how fast their autoscaler really is:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1 · Detect</span><span class="lz-t">Scrape &amp; evaluation window</span><span class="lz-d">Metrics are scraped every 15–60s; rules often wait 1–3 consecutive windows to avoid noise. Already 30–90s gone before anything starts.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2 · Provision</span><span class="lz-t">VM / Pod &amp; image pull</span><span class="lz-d">Allocating a new cloud VM or pulling a fat 1.2 GB Docker image across the network can add 20s to 3+ minutes.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3 · Boot</span><span class="lz-t">Runtime, config &amp; pools</span><span class="lz-d">Node.js/Prisma initializes fast (a few seconds); a Spring Boot JVM loading classes and Spring context often takes noticeably longer.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4 · Readiness</span><span class="lz-t">Health-check passes</span><span class="lz-d">Load balancer requires N consecutive <code>200 OK</code> probes on <code>/ready</code> (e.g., 3 × 5s = 15s) before routing traffic (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-3-cua-so-deploy">Observability 8.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Stage 5 · Warm</span><span class="lz-t">JIT &amp; local caches</span><span class="lz-d">First requests compile hot code paths (V8 TurboFan / JVM C2 JIT) and fill local caches — latency starts elevated until warmed.</span></div>
</div>

<table>
<thead>
<tr><th>Compute model / Runtime (illustrative typical ranges)</th><th>What dominates warm-up time</th><th>How to shrink it</th></tr>
</thead>
<tbody>
<tr><td><strong>Pre-warmed container / Warm Pool</strong> (slim Node.js image cached on host)</td><td>Process boot + readiness probes (typically tens of seconds)</td><td>Keep images small (multi-stage build), pre-pull images on nodes, fast <code>/ready</code> interval</td></tr>
<tr><td><strong>Cold container on a new node</strong> (Kubernetes Cluster Autoscaler + image pull)</td><td>Adding a new VM + pulling container image (often 1.5–4+ minutes)</td><td>Over-provision lightweight “pause” buffer pods or maintain a warm node pool</td></tr>
<tr><td><strong>Spring Boot / Java container</strong> (standard JVM cold boot)</td><td>Class loading, Spring context scan, JVM JIT warm-up</td><td>Trim classpath, GraalVM native image or CDS/AOT, or AWS Lambda SnapStart (<a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">AWS 8.3</a>)</td></tr>
<tr><td><strong>Full cloud VM (EC2 Auto Scaling from base AMI)</strong></td><td>OS boot + package install in user-data + app start (often 2–5+ minutes)</td><td>Bake dependencies into a golden AMI (Packer) — never run <code>apt install</code> or <code>npm ci</code> during boot!</td></tr>
</tbody>
</table>

<h4>The second operational trap: Flapping (thrashing) on scale-in</h4>
<p>Suppose your autoscaler scales out when utilization crosses <code>75%</code> and scales right back in the moment utilization drops below <code>60%</code>, with zero cooldown. When load hovers around <code>160 req/s</code> on 2 nodes (<code>80%</code>), it adds a 3rd node. Immediately, per-node load drops to <code>160 / 3 = 53%</code> — which is below <code>60%</code>! On the very next tick, the autoscaler kills the 3rd node. Load jumps back to <code>80%</code>, so it launches a 3rd node again. This endless add-kill-add-kill oscillation is called <strong>flapping</strong> (or <strong>thrashing</strong>). It wastes cloud billing (many providers charge minimum durations), drops in-flight connections if draining is rushed, and destroys local caches every two minutes.</p>

<p>The cure has two halves — summarized by the SRE rule <strong>“scale out fast, scale in slow”</strong>:</p>
<ul>
<li><strong>Hysteresis (wide deadband between thresholds):</strong> Scale out at <code>&gt;= 75%</code> (or <code>inFlight &gt;= 3.2</code>), but only scale in when load stays below <code>&lt;= 40–45%</code> — leaving a wide quiet zone where the cluster makes no changes.</li>
<li><strong>Cooldown &amp; stabilization window:</strong> After any scaling action, wait a cooldown period (e.g., 60–120s after scale-out; 5–10 minutes after scale-in) and require N consecutive low readings before removing a node — and always drain active requests gracefully before terminating (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a>).</li>
</ul>

<h4>Demo 2 — Measuring warm-up damage (Part A) and flapping vs. hysteresis (Part B)</h4>
<p>Run <code>chay/vhl-2-3-autoscale/02-thoi-gian-khoi-dong-va-dao-dong.mjs</code> on Node 22+. <strong>Part A</strong> runs a real HTTP Load Balancer + dynamic backend cluster under a <code>250 req/s</code> surge for <code>4.2s</code> (time-compressed 1:60 so <code>350 ms</code> models a fast ~21s warm container while <code>2,600 ms</code> models a slow ~2.6 min cold VM/heavy image). <strong>Part B</strong> replays 16 minutes of wavy traffic (<code>140–185 req/s</code>) comparing a naive no-cooldown policy against hysteresis + cooldown:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-3-autoscale/02-thoi-gian-khoi-dong-va-dao-dong.mjs (Part B flapping rule excerpt)</span>
const util = (rps / (nodes * NODE_CAP)) * 100;
const cooled = t - lastScaleTick &gt;= cooldownTicks;

if (util &gt;= scaleOutUtil &amp;&amp; cooled) {
  nodes++; scaleOutCount++; lastScaleTick = t; lowStreak = 0;
} else if (util &lt;= scaleInUtil) {
  lowStreak++;
  if (cooled &amp;&amp; lowStreak &gt;= minInConsecutive &amp;&amp; nodes &gt; 2) {
    nodes--; scaleInCount++; lastScaleTick = t; lowStreak = 0;
  }
} else {
  lowStreak = 0;
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-3-autoscale/02-thoi-gian-khoi-dong-va-dao-dong.mjs</code></pre>

<p>Real single-run measurement on the authoring machine (macOS arm64, Node 26.8.1 — Part A varies slightly with OS timer jitter; Part B is deterministic):</p>

<div class="out">=== DEMO 2: THOI GIAN KHOI DONG (WARM-UP) VA DAO DONG BAT-TAT (FLAPPING) ===
--- PHAN A: TAC HAI CUA WARM-UP TREN CUM HTTP THAT (2 -&gt; 4 NODE, TAI 250 REQ/S TRONG 4.2s) ---
Anh nhe / Warm pool  (warmup=350ms): kich hoat luc t=250ms -&gt; 4 node san sang luc t=752ms | OK=1039/1039 (SLI 100.0%) | TimeO=0 | p50=41.2ms | p99=135.4ms
Anh nang / Cold boot (warmup=2600ms): kich hoat luc t=251ms -&gt; 4 node san sang luc t=3014ms | OK=588/1039 (SLI 56.6%) | TimeO=451 | p50=284.7ms | p99=350.0ms

--- PHAN B: DAO DONG BAT-TAT (FLAPPING) VS COOLDOWN + HYSTERESIS (16 PHUT TAI NHAP NHO 140-185 REQ/S) ---
Khong cooldown, nguong sat (out&gt;=75/in&lt;=60) | +out=6 | -in=6 | Tong doi=12 | Chuoi node: 3(+1) 2(-1) 3(+1) 2(-1) 2(.) 3(+1) 2(-1) 3(+1) 2(-1) 3(+1) 3(.) 2(-1) 2(.) 3(+1) 2(-1) 2(.)
Co Hysteresis + Cooldown (out&gt;=75/in&lt;=45, cd=3) | +out=1 | -in=0 | Tong doi=1 | Chuoi node: 3(+1) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.)</div>

<p>Read the numbers side by side:</p>
<ul>
<li><strong>Same trigger time, wildly different outcome:</strong> Both runs in Part A detected the surge at the exact same millisecond (<code>t = 250–251 ms</code>). With a slim warm pool (<code>350 ms</code>), all 4 nodes came online by <code>t = 752 ms</code>, delivering <code>1,039/1,039</code> successes (<code>SLI = 100.0%</code>, <code>0</code> timeouts, <code>p50 = 41.2 ms</code>). With a heavy cold boot (<code>2,600 ms</code>), nodes 3–4 did not pass readiness until <code>t = 3,014 ms</code> — by which time <strong><code>451</code> requests had already timed out</strong> (<code>SLI</code> crashed to <code>56.6%</code> and <code>p50</code> jumped to <code>284.7 ms</code>).</li>
<li><strong>Flapping burned 12 transitions in 16 minutes:</strong> With tight thresholds (<code>out &gt;= 75% / in &lt;= 60%</code>) and no cooldown, the cluster bounced <code>3 → 2 → 3 → 2</code> twelve separate times on ordinary traffic waves. Adding hysteresis (<code>in &lt;= 45%</code>) plus a 3-tick cooldown stabilized the cluster to <strong>1 clean scale-out</strong> and zero unnecessary terminations.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — averaging a booting node’s 100% startup CPU into the cluster metric (or letting traffic hit before readiness).</strong> When a fresh Node.js or Spring Boot container boots, it briefly spikes to 100% CPU loading modules and compiling code. If your autoscaler includes booting nodes in the cluster average without configuring a <em>default instance warmup</em> grace period, that startup spike raises the cluster average and tricks the autoscaler into spawning <em>even more</em> nodes — a self-inflicted scale storm. Always set the cloud/HPA warmup grace window longer than your measured boot time, and never route traffic until <code>/ready</code> confirms DB pool and cache connectivity.</p></div>

<h3>3. Hard limits (min/max), cost ceilings, and defending against runaway scaling</h3>

<p>Think of an automated fire sprinkler system in a data-center office. You want the valve to open automatically if a fire starts, <strong>but</strong> you still bolt on a pressure regulator and a master shut-off limit — otherwise a broken smoke sensor will flood all five floors and burst the building’s main water pipe. An autoscaler without strict limits is an open checkbook wired directly to the public internet.</p>

<p>Every production autoscaling group needs <strong>four guardrails</strong>, and the upper ceiling <code>maxInstances</code> is NOT a random round number like “50” or “100” — it is computed from <strong>two hard physical and financial fuses</strong>:</p>

<ol>
<li><strong>The Downstream Database Fuse (<code>max_by_db</code>):</strong> Remember <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>: PostgreSQL reserves <code>3</code> connections by default for <code>superuser_reserved_connections</code>, and you also need room for cron jobs, migrations, monitoring, and background workers. If each Express/Prisma container opens <code>pool_per_node = 12</code> connections directly to PostgreSQL (<code>max_connections = 100</code>, usable <code>85</code>), then:
<br><code>max_by_db = floor(85 / 12) = 7 nodes</code>.
<br>Scaling to node #8 does NOT add capacity — it causes <code>FATAL: sorry, too many clients already</code>, breaks new boots, and starves healthy containers! Putting <strong>PgBouncer</strong> in transaction pooling mode in front of PostgreSQL lifts this fuse by several multiples (covered hands-on in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Lesson 5.3</a>).</li>
<li><strong>The Financial / Incident Budget Fuse (<code>max_by_budget</code>):</strong> Decide upfront how much money you are willing to risk during an overnight bug or bot attack before an engineer wakes up (for example, at most 25% of your monthly compute budget over 24 hours):
<br><code>max_by_budget = floor(max_24h_incident_spend / (cost_per_node_hour × 24))</code>.</li>
<li><strong>Effective hard cap:</strong> Always lock <code>maxInstances = min(max_by_db, max_by_budget)</code> — the tighter of the two fuses wins!</li>
<li><strong>Minimum floor (<code>minInstances</code>):</strong> Never set <code>min = 1</code> on a Tier-0 production service; keep <code>min &gt;= N+1</code> (at least <code>2</code> across separate AZs) so losing one node during quiet hours never causes downtime.</li>
</ol>

<div class="callout warn"><p><strong>Production note — Prisma behind PgBouncer in <code>transaction</code> pooling mode:</strong> PostgreSQL named prepared statements and session state live on a single backend TCP connection. In PgBouncer transaction pooling mode, consecutive queries from the same Prisma client can be multiplexed onto <em>different</em> PostgreSQL backend connections, triggering errors like <code>prepared statement "s0" does not exist</code> (or <code>already exists</code>). Check two things when pairing Prisma with PgBouncer transaction pooling: (1) append <code>?pgbouncer=true</code> to your pooled <code>DATABASE_URL</code> when PgBouncer is older than 1.21 or has not enabled <code>max_prepared_statements &gt; 0</code>, so Prisma disables incompatible prepared-statement caching; if you run PgBouncer 1.21+ with <code>max_prepared_statements &gt; 0</code> enabled, Prisma recommends not setting this flag; with managed poolers, follow the provider’s documentation, and (2) define a separate <code>directUrl = env("DIRECT_URL")</code> pointing directly to PostgreSQL for <code>prisma migrate</code> and schema introspection, because migrations rely on session-level advisory locks. Also avoid session-scoped features (<code>SET</code> without <code>LOCAL</code>, temp tables, <code>LISTEN/NOTIFY</code>) over a transaction-pooled URL.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Min floor (<code>minInstances &gt;= N+1</code>)</div><div class="lz-nsub">Guarantees baseline availability and multi-AZ survival even at 03:00 when traffic is near zero.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Step-size cap (rate of scale-out)</div><div class="lz-nsub">Limit each tick (e.g., max +2 nodes or +50% per minute) so a noisy metric glitch never launches 40 machines at once.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hard ceiling (<code>maxInstances = min(DB, Budget)</code>)</div><div class="lz-nsub">Stops autoscaling before PostgreSQL connections exhaust or the monthly cloud budget explodes.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Edge rate limit + Load shedding (503)</div><div class="lz-nsub">Once the cluster hits <code>maxInstances</code>, drop excess/bot traffic cleanly at the edge or shed fast with <code>503</code> instead of crashing the core (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</div></div></div>
</div>

<h4>Real-world lesson: when automated scaling itself triggers a downstream storm</h4>
<p>Even cloud giants respect how dangerous unchecked automated scaling can be. According to AWS’s official post-event summary for the <strong>AWS <code>us-east-1</code> outage on December 7, 2021</strong>, an automated activity to scale capacity of a service on the main network triggered unexpected behavior across a huge number of internal clients, congesting network devices between AWS’s internal and main networks (you will study this event alongside the October 2025 outage in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Lesson 12.3</a>). The operator’s takeaway is universal: <strong>never scale one layer automatically without knowing which downstream dependency (network, DB connections, auth service, billing limit) will break next.</strong></p>

<h4>Attacker’s view — EDoS (Economic Denial of Sustainability)</h4>
<p>An attacker no longer needs a massive botnet to hurt a startup using cloud autoscaling. By sending a steady stream of slow, cache-busting search requests (e.g., random query strings like <code>/api/labs?q=xyz98123</code> that bypass CDN and Redis), they can push in-flight counts high enough to trigger autoscaling without tripping basic volumetric DDoS alarms. If your autoscaler has no tight <code>maxInstances</code> cap and no edge rate limit, <strong>the attacker turns your own autoscaler into a weapon that burns your credit card</strong> — an attack known as <strong>EDoS (Economic Denial of Sustainability)</strong> (which you will defend against in detail in <a href="/courses/ddos-protection">DDoS Protection</a>). Defense requires four layers working together: (1) edge rate limits per IP/account and WAF rules before traffic reaches your app, (2) a hard <code>maxInstances</code> fuse, (3) automated billing anomaly alerts and hard budget caps, and (4) fast <code>503</code> load shedding once the cluster is full.</p>

<div class="note-ct"><strong>Real story from cuongthai.com:</strong> Even on a single 6 GB VPS without cloud VM autoscaling, <code>cuongthai.com</code> enforces the exact same hard-ceiling discipline on its elastic LLM gateway. Every user has a daily token ceiling (with a safe default even if an environment variable is accidentally left blank), daily spending has <strong>two hard tiers</strong> (a soft cap cuts background AI jobs first; a hard cap cuts all AI traffic), and scheduled background AI jobs (such as the morning auto-digest) are <strong>OFF by default</strong> — a rule born after a forgotten flag once ran automatically every morning and billed silently! Whether you scale EC2 instances or LLM API calls, an elastic system without a hard ceiling will eventually surprise your wallet.</div>

<h4>Demo 3 — Computing <code>maxInstances</code> safety fuses and simulating EDoS &amp; retry bugs</h4>
<p>Run <code>chay/vhl-2-3-autoscale/03-tran-so-may-chi-phi-va-db.mjs</code> (pure Node 22+, deterministic, finishes in under 1 second). Using our Lesson 2.2 rated node capacity (<code>150 req/s</code>) and an illustrative price of <code>$0.08/hour</code> (~<code>$58/month</code>) with a <code>$450/month</code> compute budget and PostgreSQL <code>max_connections = 100</code> (<code>pool/node = 12</code>, direct connection without PgBouncer), it calculates both safety fuses and compares an uncapped autoscaler (<code>max=120</code>) against a capped + edge-rate-limited setup across three 6-to-24-hour scenarios:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-3-autoscale/03-tran-so-may-chi-phi-va-db.mjs (safety fuse math)</span>
const usableDbConns = PG_MAX_CONN - PG_SUPERUSER_RESERVED - PG_ADMIN_AND_JOBS;
const effectivePoolPerNode = USE_PGBOUNCER ? POOL_PER_NODE / PGBOUNCER_RATIO : POOL_PER_NODE;
const maxNodesByDb = Math.floor(usableDbConns / effectivePoolPerNode);
const maxBurstSpend24h = MAX_MONTHLY_BUDGET * 0.25;
const maxNodesByBudget = Math.floor(maxBurstSpend24h / (COST_PER_NODE_HOUR * 24));
const safeMaxInstances = Math.max(2, Math.min(maxNodesByDb, maxNodesByBudget));</code></pre>

<pre><code class="language-bash">node chay/vhl-2-3-autoscale/03-tran-so-may-chi-phi-va-db.mjs</code></pre>

<p>Real deterministic output on the authoring machine (macOS arm64, Node 26.8.1 — illustrative pricing assumptions printed in the header):</p>

<div class="out">=== DEMO 3: TINH TRAN SO MAY (MAX INSTANCES), BAO VE POSTGRESQL VA TRAN NGAN SACH ===
Gia dinh minh hoa: 1 node=150 req/s | $0.08/h (~$58/thang) | Ngan sach thang&lt;=$450
PostgreSQL: max_connections=100 | superuser_reserved=3 | admin+jobs=12 | pool/node=12 | PgBouncer=TAT (noi thang)

--- 1. CONG THUC KHOA TRAN AN TOAN (SAFETY FUSES) ---
Khe ket noi DB kha dung cho app    : 100 - 3 - 12 = 85 ket noi
Tran theo ket noi PostgreSQL       : floor(85 / 12) = 7 node
Tran theo ngan sach su co 24h (25%): floor($113 / $1.92) = 58 node
=&gt; TRAN maxInstances AN TOAN CHON  : min(7, 58) = 7 node (nang luc toi da 1050 req/s)

--- 2. SO SANH CHI PHI &amp; SONG CON POSTGRESQL KHI GAP BAO TAI / EDOS ---
Kich ban                                      | Cau hinh           | Node | DB conn | Hoa don dot | Trang thai DB &amp; Hoa don
----------------------------------------------+--------------------+------+---------+-------------+-------------------------------
Ngay mo dang ky that (6h cao diem, 650 req/s) | Khong tran (120)   |    7 |      84 | $      3.36 | ON DINH
                                              | Tran 7  + Edge RL  |    7 |      84 | $      3.36 | DAT SLO + DB SONG + HOA DON AN TOAN
Dot bot / EDoS (6h, 4.500 req/s, 85% la bot)  | Khong tran (120)   |   43 |     516 | $     20.64 | NO DB (516&gt;85!) + chay tien
                                              | Tran 7  + Edge RL  |    7 |      84 | $      3.36 | DB SONG (bo tai 503 phan du, khoa hoa don)
Bug vong lap retry noi bo (24h, 3.000 req/s)  | Khong tran (120)   |   29 |     348 | $     55.68 | NO DB (348&gt;85!) + chay tien
                                              | Tran 7  + Edge RL  |    7 |      84 | $     13.44 | DB SONG (bo tai 503 phan du, khoa hoa don)</div>

<p>Notice two critical operational insights in that table:</p>
<ul>
<li><strong>The tightest fuse is often PostgreSQL, not your credit card:</strong> Even with a generous <code>$450/month</code> budget (<code>max_by_budget = 58</code> nodes), direct Express-to-PostgreSQL connections cap safe scaling at just <strong><code>7</code> nodes</strong> (<code>84 &lt;= 85</code> usable connections). During a 6-hour EDoS flood, the uncapped setup spawns <code>43</code> nodes, demands <code>516</code> DB connections (6× PostgreSQL’s usable limit ⇒ total DB meltdown), and burns <code>6×</code> the hourly bill for a site that is completely down!</li>
<li><strong>Capping + Edge Rate Limiting keeps the core alive:</strong> With <code>maxInstances = 7</code> plus edge rate limiting, DB connections stay locked at <code>84 &lt;= 85</code>, the surge bill is capped at <code>$3.36</code> instead of <code>$20.64</code> (and <code>$13.44</code> vs <code>$55.68</code> during a 24h retry loop), and real users keep getting served while excess requests shed cleanly with <code>503</code>. (In Practice Exercise 3 you will turn on PgBouncer and watch the tightest fuse flip from PostgreSQL to your monthly budget!)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — setting <code>maxInstances = 100</code> “just to be safe” without checking DB connections or billing alarms.</strong> Raising <code>maxInstances</code> blindly creates a false sense of security. If your database, Redis memory, or third-party API quota only supports 10 app nodes, letting the autoscaler launch node #11 through #40 does not save a single user — it actively accelerates the crash while multiplying your cloud bill. Every time you raise <code>maxInstances</code>, you must prove the downstream layers can survive that new ceiling.</p></div>

<h3>4. Scaling ahead of known events: scheduled pre-scaling and pre-warming</h3>

<p>Now think of opening the gates of a football stadium at 00:00 — or a Shopee 11/11 flash sale, or LabFlow’s semester registration opening at 08:00:00 sharp. Ten thousand students do not trickle in smoothly over 30 minutes; they sit with fingers hovering over the button at 07:59:59 and click together in a 5-second wall (remember <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a> Demo 3, where the 10-second Peak-of-Peak jumped <code>946.7×</code> over the daily average!). No stadium manager waits until the turnstiles collapse before phoning extra ticket staff to commute from home.</p>

<p>Here is the simple math inequality that separates reactive autoscaling from predictive and scheduled scaling:</p>
<ul>
<li><strong>Reactive autoscaling works ONLY when <code>T_spike_ramp &gt; T_warmup</code>:</strong> Organic growth — morning commuters logging in between 07:30 and 09:00, or a post slowly going viral over 45 minutes — climbs slower than your 1–3 minute warm-up time, so reactive scaling tracks it smoothly.</li>
<li><strong>Predictive scaling bridges recurring, cyclical waves:</strong> Cloud tools such as AWS Auto Scaling Predictive Scaling analyze historical traffic patterns (for example, LabFlow’s Monday–Friday 08:00 class login ramp or nightly 20:00 study wave) and launch capacity ahead of the expected climb automatically — without forcing engineers to maintain dozens of manual cron rules. Its blind spot is history itself: a predictive model <em>cannot</em> foresee one-off shocks that did not exist last week (a brand-new 11/11 flash sale, a surprise TV mention, or opening day of semester registration).</li>
<li><strong>Scheduled pre-scaling is mandatory whenever <code>T_spike_ramp &lt; T_warmup</code> on a known one-off event:</strong> A scheduled flash sale, concert ticket drop, or LabFlow registration opening jumps <code>5×–20×</code> in <em>seconds</em>. During the entire detection + boot + readiness window, your small baseline fleet gets crushed, users hit timeouts and spam F5 (creating a retry storm — <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Lesson 3.1</a>), and by the time new nodes finally boot, the damage to your SLO and error budget is already done.</li>
</ul>

<table>
<thead>
<tr><th>Scaling mode</th><th>How it decides</th><th>Best suited for</th><th>Where it breaks down</th></tr>
</thead>
<tbody>
<tr><td><strong>Reactive scaling</strong></td><td>Live metrics (<code>in-flight</code>, queue depth, <code>p99</code>)</td><td>Unpredictable organic ramps where <code>T_spike_ramp &gt; T_warmup</code>, plus overflow net</td><td>Step-function spikes faster than warm-up time</td></tr>
<tr><td><strong>Predictive scaling</strong></td><td>Forecast from past daily/weekly traffic curves</td><td>Recurring cyclical waves (weekday morning rush, evening peaks)</td><td>One-off promotions or first-time events absent from historical data</td></tr>
<tr><td><strong>Scheduled pre-scaling</strong></td><td>Explicit calendar schedule + cache pre-warm</td><td>Known one-off step spikes (flash sales, registration opening, ticket drops)</td><td>Requires human/calendar coordination and a paired scale-down action</td></tr>
</tbody>
</table>

<p>Even huge scheduled events with months of advance notice can still get overwhelmed when demand exceeds prepared capacity — as happened during <strong>Ticketmaster’s Taylor Swift Eras Tour presale on November 15, 2022</strong> (we keep this qualitative here; full breakdown comes in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Lesson 3.1</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Lesson 12.5</a>). That is why big teams combine <strong>five stages</strong> around every scheduled event:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">T − 60 min</span><span class="lz-t">Freeze deploys &amp; check health</span><span class="lz-d">Stop non-urgent code/config changes, verify rollback plan, and confirm monitoring dashboards and kill switches work.</span></div>
<div class="lz-step"><span class="lz-k">T − 30 min</span><span class="lz-t">Scheduled pre-scale</span><span class="lz-d">Raise <code>minInstances</code> to the Planning/Storm target from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a> and verify every new node passes <code>/ready</code>.</span></div>
<div class="lz-step"><span class="lz-k">T − 10 min</span><span class="lz-t">Pre-warm caches &amp; pools</span><span class="lz-d">Populate hot Redis keys (room list, course catalog, product SKUs), warm DB pools and CDN edge, and run a gentle synthetic probe.</span></div>
<div class="lz-step"><span class="lz-k">T = 00:00</span><span class="lz-t">Open gate + reactive net</span><span class="lz-d">Pre-warmed fleet absorbs the opening wall at ~55–65% util. Keep reactive autoscaling armed up to <code>maxInstances</code> plus <code>503</code> load shedding if demand beats the forecast!</span></div>
<div class="lz-step"><span class="lz-k">T + 60 min</span><span class="lz-t">Gradual step-down</span><span class="lz-d">Lower <code>minInstances</code> in slow steps (e.g., 5 → 3 → 2) once traffic drops, with connection draining active so no checkout is cut off.</span></div>
</div>

<h4>Demo 4 — Launch day 08:00:00 on a real HTTP + Redis cluster: Reactive vs. Cold Pre-scale vs. Pre-scale + Pre-warm</h4>
<p>Run <code>chay/vhl-2-3-autoscale/04-tang-may-truoc-su-kien.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> set up in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a> and the <code>ioredis</code> package installed in the lab). It launches a real temporary <code>redis-server</code> on <code>127.0.0.1:19829</code> and a real HTTP Load Balancer on <code>127.0.0.1:19820</code> fronting real backend nodes (<code>~114 req/s</code> theoretical per node when Redis hits). At 08:00:00, open-loop Poisson traffic jumps <strong>9×</strong> in one second — from <code>40 req/s</code> straight to <code>360 req/s</code> (<code>158%</code> of 2 baseline nodes, <code>63%</code> of 5 pre-scaled nodes) — with an SLO of <code>p99 &lt;= 100 ms</code> and <code>SLI &gt;= 99%</code>. Compare all three strategies live:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-3-autoscale/04-tang-may-truoc-su-kien.mjs (Redis cache path inside each backend)</span>
const cached = await redisClient.get(CACHE_KEY);
let delayMs = WARM_SERVICE_MS; <span class="tok-comment">// 35ms when Redis HIT</span>
if (cached) {
  cacheHits++;
} else {
  cacheMisses++;
  <span class="tok-comment">// Cold cache MISS: concurrent requests hammer slow DB (+125ms) before Redis is populated</span>
  delayMs = WARM_SERVICE_MS + COLD_DB_PENALTY_MS;
  setTimeout(() =&gt; {
    if (!closed) {
      redisClient.set(CACHE_KEY, JSON.stringify({ rooms: 12, open: true }), 'EX', 60).catch(() =&gt; {});
    }
  }, COLD_DB_PENALTY_MS);
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-3-autoscale/04-tang-may-truoc-su-kien.mjs</code></pre>

<p>Real single-run measurement on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2 — exact latencies vary slightly per run, while the 3-way ranking stays identical):</p>

<div class="out">=== DEMO 4: TANG MAY TRUOC SU KIEN (PRE-SCALING + PRE-WARMING REDIS) VS CHO TU CO GIAN ===
Cum node:http (127.0.0.1:19820) + Redis that (127.0.0.1:19829) | 1 node ~114 req/s | Buoc nhay 08:00:00: 40 -&gt; 360 req/s (9x)

--- CHIEN LUOC A: Chi tu co gian phan ung (2 -&gt; 5 node, warm-up 2000ms) ---
2 giay DAU gio G (08:00:00..02): OK=168/701 (SLI 24.0%) | p99=350.0ms
Ca dot mo cong (3.6s, 360/s): OK=495/1299 (SLI 38.1%) | TimeO=804 | p99=350.0ms | Redis HIT=1232 / MISS=0
Ket luan (SLO p99 &lt;= 100ms, SLI &gt;= 99%): VO SLO LUC MO CONG

--- CHIEN LUOC B: Tang truoc 5 node NHUNG quen lam nong cache Redis (cold cache) ---
2 giay DAU gio G (08:00:00..02): OK=701/701 (SLI 100.0%) | p99=161.5ms
Ca dot mo cong (3.6s, 360/s): OK=1299/1299 (SLI 100.0%) | TimeO=0 | p99=161.0ms | Redis HIT=1305 / MISS=25
Ket luan (SLO p99 &lt;= 100ms, SLI &gt;= 99%): VO SLO LUC MO CONG

--- CHIEN LUOC C: Tang truoc 5 node + Lam nong cache Redis truoc gio G ---
2 giay DAU gio G (08:00:00..02): OK=701/701 (SLI 100.0%) | p99=41.4ms
Ca dot mo cong (3.6s, 360/s): OK=1299/1299 (SLI 100.0%) | TimeO=0 | p99=42.5ms | Redis HIT=1330 / MISS=0
Ket luan (SLO p99 &lt;= 100ms, SLI &gt;= 99%): SONG SOT MUOT NGAY TU GIAY DAU</div>

<p>Read those three strategies side by side — this single table settles one of the oldest production arguments:</p>
<ul>
<li><strong>Strategy A (Reactive autoscaling only):</strong> Complete meltdown during the two most important seconds of launch day. Even with a warm Redis cache, 2 baseline nodes got slammed by <code>360 req/s</code> while waiting <code>2,000 ms</code> for nodes 3–5 to warm up: <strong><code>SLI = 24.0%</code></strong> in the first 2 seconds (<code>168/701</code>) and <strong><code>804</code> timeouts</strong> overall!</li>
<li><strong>Strategy B (Pre-scaled 5 nodes, COLD Redis cache):</strong> Adding machines ahead of time eliminated every timeout (<code>1,299/1,299 OK</code>), <em>yet it still broke the latency SLO!</em> At 08:00:00, <code>25</code> concurrent requests missed the empty Redis key and stampeded the slow DB path together, pushing <code>p99</code> to <strong><code>161.5 ms</code></strong> (well above the <code>100 ms</code> SLO).</li>
<li><strong>Strategy C (Pre-scaled 5 nodes + Pre-warmed Redis cache):</strong> From millisecond zero, all 5 nodes hit warm Redis (<code>1,330 HIT / 0 MISS</code>), holding <strong><code>SLI = 100.0%</code></strong> and <strong><code>p99 = 41.4 ms</code></strong> across the entire launch wave!</li>
</ul>

<p>On AWS, you schedule both the pre-scale up and the step-down using Auto Scaling Scheduled Actions so no human can forget to scale back down afterward (this CLI command does not run here because AWS CLI/cloud credentials are not used in the local lab; the equivalent behavior just ran in Demo 4 Strategy C above):</p>

<pre><code class="language-bash"><span class="tok-comment"># Reference AWS CLI syntax — requires AWS account; equivalent ran in Demo 4 Strategy C</span>
<span class="tok-comment"># 1) Pre-scale 30 minutes before LabFlow registration opens (07:30 ICT = 00:30 UTC)</span>
aws autoscaling put-scheduled-update-group-action &#92;
  --auto-scaling-group-name labflow-api-asg &#92;
  --scheduled-action-name prescale-registration-open &#92;
  --start-time "2026-09-01T00:30:00Z" &#92;
  --min-size 5 --desired-capacity 5 --max-size 7

<span class="tok-comment"># 2) Schedule automatic step-down 2 hours later (include --desired-capacity 2 so desired does not stay stuck at 5;</span>
<span class="tok-comment">#    active dynamic scaling policies will still scale back up toward --max-size 7 if residual traffic remains high)</span>
aws autoscaling put-scheduled-update-group-action &#92;
  --auto-scaling-group-name labflow-api-asg &#92;
  --scheduled-action-name scaledown-after-peak &#92;
  --start-time "2026-09-01T02:30:00Z" &#92;
  --min-size 2 --desired-capacity 2 --max-size 7</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — pre-scaling app nodes while forgetting cache pre-warming, load balancer warm-up, or the post-event scale-down schedule.</strong> Three mistakes ruin pre-scaling plans: (1) leaving Redis/CDN empty so 5 warm app servers immediately stampede PostgreSQL at 08:00:00 (Demo 4 Strategy B), (2) forgetting that cloud Load Balancers also scale internally and may need a pre-warming request or ramp before sudden giant spikes, and (3) raising <code>minInstances</code> manually before a sale (for example, from <code>2</code> to <code>5</code> in the command above) and forgetting to lower both <code>min</code> and <code>desired</code> afterward — quietly paying <strong>2.5×</strong> your baseline compute bill for the rest of the month (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>). Always pair every scale-up schedule with a scale-down schedule created in the same change!</p></div>

<h3>How companies do it</h3>
<ul>
<li><strong>Autoscaling Policy Checklist in every service’s Production Readiness Review:</strong> No service goes live with “default CPU 70%, max 100.” Teams must document: (1) primary scaling signal matched to workload (CPU vs. in-flight vs. queue age), (2) measured warm-up time from trigger to first healthy response, (3) <code>min = N+1</code> and <code>max = min(DB fuse, Budget fuse)</code>, and (4) asymmetric scale-in cooldown.</li>
<li><strong>Slim immutable images &amp; warm pools to shrink <code>T_warmup</code>:</strong> Production teams pre-bake dependencies into small Docker images or golden AMIs, keep warm pools of pre-initialized instances for latency-critical tiers, and monitor <em>time-to-ready</em> as a platform metric.</li>
<li><strong>Event Sync Calendar (Marketing / Academic Affairs ↔ SRE):</strong> Any campaign, flash sale, or registration opening expected to exceed normal peak goes onto a shared calendar well ahead of launch (often several days to a couple of weeks in advance, depending on whether cloud quota increases or load-test drills are needed) so SRE can schedule pre-scaling, pre-warm caches, and verify downstream quotas (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">Lesson 3.6</a>).</li>
<li><strong>Testing scale-out and scale-in BEFORE launch day:</strong> Teams run automated scale-out/scale-in drills on staging (and controlled production windows) to confirm new instances actually hold valid secrets, connect to PgBouncer cleanly, pass <code>/ready</code>, and drain live HTTP requests on <code>SIGTERM</code> without returning <code>502</code> errors (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a>).</li>
</ul>

<h3>🧯 When it breaks at peak</h3>
<p><strong>Scenario — 08:01 on LabFlow registration day:</strong> Someone forgot to pre-scale from <code>2</code> to <code>5</code> nodes, and the reactive autoscaler is still wired to <code>CPU &gt;= 70%</code>. Traffic jumps to <code>300 req/s</code>; CPU sits at <code>28%</code> while <code>p99</code> hits <code>350 ms</code> timeouts, queues explode, and students start hammering F5. Worse, when an engineer panics and manually sets desired nodes to <code>12</code>, PostgreSQL (<code>max_connections = 100</code>, <code>pool = 12/node</code>) starts rejecting new connections. Exact operator order:</p>
<ol>
<li><strong>Stop the bleeding at the door (Minutes 0–1):</strong> Confirm edge rate limits (per IP/account) and fast <code>503 + Retry-After</code> load shedding are active so the 2 live nodes stop drowning in timed-out requests and keep serving real bookings (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</li>
<li><strong>Pre-warm hot Redis keys FIRST — before adding new app nodes (Minutes 1–2):</strong> Trigger the cache-warming script for the room/slot catalog (and confirm Redis hit rate &gt; 95%) <em>before</em> scaling out. Doing this first prevents repeating Demo 4 Strategy B, where newly booted nodes pass <code>/ready</code> and immediately stampede PostgreSQL on cold keys.</li>
<li><strong>Bypass the blind autoscaler manually — RESPECTING the DB fuse (Minutes 2–3):</strong> Do NOT type “12” in panic! Compute the PostgreSQL fuse first (<code>floor(85 / 12) = 7</code>) and manually set <code>desired = 6</code> (leaving safety margin below 7) so new nodes come up healthy against the already-warm Redis cache instead of crashing with <code>too many clients already</code>.</li>
<li><strong>Turn off Tier-2 non-critical endpoints while reopening the gate (Minutes 3–4):</strong> Flip kill switches to disable analytics, CSV export, and AI assistant routes, freeing both DB connections and app slots for core registration as you gradually relax edge limits.</li>
<li><strong>Post-incident permanent fixes (After peak):</strong> Replace the blind CPU trigger with <code>in-flight/node</code> + <code>p99</code>, lock <code>maxInstances = 7</code> (or put PgBouncer in front before raising <code>max</code> — adding <code>?pgbouncer=true</code> when PgBouncer is older than 1.21 or has not enabled <code>max_prepared_statements &gt; 0</code>; if running 1.21+ with <code>max_prepared_statements &gt; 0</code> enabled, Prisma recommends not setting this flag; with managed poolers, follow the provider’s documentation; plus a separate <code>DIRECT_URL</code> for migrations), and convert registration-day scaling into a version-controlled scheduled action paired with an automatic scale-down (including <code>--desired-capacity 2</code>).</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] “We enabled AWS Auto Scaling at CPU &gt;= 70% for our Node.js + PostgreSQL API, yet during a traffic spike the API timed out while zero new servers launched. Why?”</strong>
  <ul>
  <li><em>Short model answer:</em> Because a Node.js API talking to PostgreSQL is typically I/O-bound, not CPU-bound. When database pool slots saturate and requests pile up in queues, CPU stays low (e.g., <code>15–30%</code> as modeled for an I/O-bound node in Demo 1 Policy A), so the 70% CPU rule never triggers. You should scale on <strong>in-flight requests per node</strong> or <strong>request queue depth / p99</strong> instead.</li>
  <li><em>Follow-up “why?”:</em> “Why not just lower the CPU threshold to 25%?” (Answer: As you will verify in Practice Exercise 1, the moment a DB query slows down 2×, node throughput drops and CPU falls even lower to ~18%, blinding even a 25% threshold — while in calm hours normal GC pauses can cause false scale-outs.)</li>
  <li><em>Common mistake:</em> Blaming AWS CloudWatch lag without understanding the difference between CPU-bound and I/O-bound bottlenecks.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 years] “Our cluster keeps adding a server, then killing it two minutes later, then adding it back all afternoon. What is happening and how do you fix it?”</strong>
  <ul>
  <li><em>Short model answer:</em> That is <strong>flapping (thrashing)</strong> caused by tight, symmetric scale-out and scale-in thresholds with insufficient cooldown. Adding a node drops average utilization right below the scale-in line, triggering an immediate removal. Fix it with <strong>asymmetric hysteresis</strong> (e.g., scale out at <code>&gt;= 75%</code>, scale in only at <code>&lt;= 40–45%</code>), a <strong>5–10 minute scale-in stabilization window</strong>, and graceful connection draining before termination.</li>
  <li><em>Follow-up “why?”:</em> “Why do we scale out fast but scale in slowly?” (Answer: Scaling out late violates SLOs and loses revenue immediately; scaling in 5 minutes later costs pennies while protecting caches, avoiding dropped connections, and absorbing secondary waves.)</li>
  <li><em>Common mistake:</em> Suggesting a 10-minute cooldown on <em>both</em> scale-out and scale-in (which makes scale-out fatally slow during real surges).</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 years] “Marketing announces a 10× flash sale at 00:00 sharp. Should we rely on Kubernetes HPA / AWS Auto Scaling to handle it?”</strong>
  <ul>
  <li><em>Short model answer:</em> No — reactive autoscaling mathematically loses whenever spike ramp time is shorter than total warm-up time (<code>T_spike &lt; T_warmup</code>). During the 1–4 minutes of metric detection, image pull, boot, and readiness probes, the baseline fleet collapses (<code>24%</code> SLI in Demo 4 Strategy A). Instead, <strong>pre-scale ahead of time</strong> (e.g., T−30 min), <strong>pre-warm Redis/CDN caches</strong> (avoiding Strategy B’s cold-cache stampede), keep reactive autoscaling armed as overflow up to <code>maxInstances</code>, and schedule automatic step-down afterward.</li>
  <li><em>Follow-up “why?”:</em> “If we pre-scale 5 nodes 30 minutes early, why did Strategy B in a cold-cache test still violate latency SLO?” (Answer: Empty Redis/local caches cause the opening wave of requests to miss simultaneously and hammer PostgreSQL in a thundering herd.)</li>
  <li><em>Common mistake:</em> Relying purely on reactive autoscaling for scheduled events, or pre-scaling app containers while forgetting cache pre-warming and downstream limits.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ years] “How do you determine <code>maxInstances</code> for a customer-facing API so autoscaling neither crashes PostgreSQL nor lets an EDoS attack burn your budget?”</strong>
  <ul>
  <li><em>Short model answer:</em> Compute <code>maxInstances</code> as the minimum of every downstream and financial fuse: <code>min(max_by_db, max_by_budget, max_by_downstream_quotas)</code>. For PostgreSQL, subtract <code>superuser_reserved_connections</code> (3) plus admin/cron/worker connections from <code>max_connections</code>, then divide by effective connections per node (introducing PgBouncer transaction pooling if the DB fuse is too tight). Pair that hard cap with edge rate limiting/WAF to block cache-busting EDoS traffic, billing anomaly alarms, and fast <code>503</code> load shedding when the fleet hits <code>max</code> so healthy users still get served.</li>
  <li><em>Follow-up “why?”:</em> “What happens if a service needs 20 app nodes at peak, but PostgreSQL only supports 7 nodes directly?” (Answer: Never raise <code>maxInstances</code> to 20 first — put PgBouncer in front, offload reads to Redis/read replicas, verify DB CPU/IOPS under load, and only then raise <code>maxInstances</code>.)</li>
  <li><em>Common mistake:</em> Setting <code>maxInstances</code> arbitrarily high without checking connection-pool math or putting rate limits in front of elastic spend.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Prove that “just lowering CPU target to 25%” still fails when the DB slows down (Demo 1):</strong> Run <code>IO_WAIT_MS=75 CPU_TARGET_PCT=25 node chay/vhl-2-3-autoscale/01-tin-hieu-cpu-vs-hang-doi.mjs</code> (Node 22+, no external packages). Watch Policy A’s modeled CPU (<code>CPU_sim</code>) drop even lower to <code>~18%</code> (because slower DB I/O caps node throughput), so even a 25% CPU threshold triggers <code>0</code> scale-outs and live SLI collapses below <code>10%</code> — while Policy B (in-flight + p99) immediately scales up to <code>5</code> nodes and lifts SLI past <code>70%</code>!</li>
<li><strong>Push cold-boot warm-up even longer (Demo 2):</strong> Run <code>SLOW_WARMUP_MS=3400 node chay/vhl-2-3-autoscale/02-thoi-gian-khoi-dong-va-dao-dong.mjs</code>. Confirm that adding just 800 ms of extra cold-boot delay drops Cold-boot SLI from <code>56.6%</code> down below <code>48%</code> (with <code>&gt; 550</code> timeouts and <code>p50 = 350 ms</code>), while the warm pool stays at <code>100.0%</code> SLI.</li>
<li><strong>Watch the tightest safety fuse flip from PostgreSQL to Budget when enabling PgBouncer (Demo 3):</strong> Run <code>USE_PGBOUNCER=1 POOL_PER_NODE=12 MAX_MONTHLY_BUDGET=180 node chay/vhl-2-3-autoscale/03-tran-so-may-chi-phi-va-db.mjs</code>. Verify that PgBouncer lifts the PostgreSQL fuse from <code>7</code> to <code>28</code> nodes, so the <code>$180/month</code> budget fuse (<code>23</code> nodes) now takes over as <code>safeMaxInstances = min(28, 23) = 23</code> — and during the 6-hour bot flood, Capped + Edge RL keeps DB at <code>33</code> connections and spend at <code>$5.28</code> instead of crashing DB at <code>129</code> connections.</li>
<li><strong>Stress-test a bigger 440 req/s launch wave with real Redis (Demo 4):</strong> Run <code>BURST_RPS=440 PRE_SCALE_NODES=6 node chay/vhl-2-3-autoscale/04-tang-may-truoc-su-kien.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>). Confirm that Strategy A collapses below <code>25%</code> SLI in the first 2 seconds (<code>&gt; 900</code> timeouts overall), Strategy B still breaks the <code>100 ms</code> SLO (<code>p99 &gt; 150 ms</code> with <code>&gt; 20</code> Redis misses), while Strategy C with <code>6</code> pre-scaled + pre-warmed nodes holds <code>100.0%</code> SLI, <code>0</code> Redis misses, and <code>p99 &lt;= 55 ms</code>.</li>
</ol>
<p><strong>Done when:</strong> You have run all 4 commands locally and verified: (1) Policy A stays at <code>Scale=0</code> with <code>SLI &lt; 10%</code> while Policy B reaches <code>5</code> nodes and <code>SLI &gt; 70%</code>; (2) Cold-boot SLI falls below <code>48%</code> at <code>SLOW_WARMUP_MS=3400</code>; (3) <code>safeMaxInstances</code> flips to <code>23</code> (budget-limited) with PgBouncer enabled; and (4) Strategy C holds <code>SLI 100.0%</code>, <code>0</code> Redis misses, and <code>p99 &lt;= 55 ms</code> under <code>440 req/s</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Scaling Signal (Tín hiệu co giãn)</span><span class="v">The metric driving scale-out/in decisions (e.g., in-flight requests, queue depth, p99 latency, or CPU% for compute-bound workers).</span></div>
<div class="kv"><span class="k">Warm-up Time / Cold Start (Thời gian khởi động)</span><span class="v">Total delay from load rising until a new instance passes readiness and serves traffic at full speed (detect + provision + boot + probe + warm).</span></div>
<div class="kv"><span class="k">Flapping / Thrashing (Dao động bật–tắt)</span><span class="v">Rapidly adding and removing instances around a noisy threshold, wasting money, dropping connections, and wiping caches.</span></div>
<div class="kv"><span class="k">Hysteresis &amp; Cooldown (Trễ ngưỡng &amp; Thời gian nghỉ)</span><span class="v">Using a wide gap between scale-out and scale-in thresholds plus a mandatory waiting window so clusters scale out fast and scale in slowly.</span></div>
<div class="kv"><span class="k">Safety Fuse — maxInstances (Trần số máy an toàn)</span><span class="v">Hard upper limit set to <code>min(downstream DB fuse, budget fuse)</code> so autoscaling cannot exhaust <code>max_connections</code> or drain your bank account.</span></div>
<div class="kv"><span class="k">EDoS — Economic Denial of Sustainability (Tấn công đốt tiền)</span><span class="v">Abusing uncapped cloud autoscaling with cache-busting or bot traffic to inflate cloud bills rather than taking a site offline.</span></div>
<div class="kv"><span class="k">Scheduled &amp; Predictive Scaling (Tăng máy theo lịch &amp; Dự báo)</span><span class="v">Launching capacity ahead of demand — via historical ML forecasts for recurring daily/weekly waves (predictive) or explicit calendar actions for one-off spikes (scheduled).</span></div>
<div class="kv"><span class="k">Pre-warming (Làm nóng trước)</span><span class="v">Populating hot caches (Redis/CDN), connection pools, and JIT paths before traffic hits so the opening wave does not stampede the database.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never default to CPU% autoscaling on I/O-bound Node.js/Express APIs: in Demo 1, modeled <code>CPU_sim</code> peaked at <code>29.8%</code> while live HTTP queues hit <code>188</code> and <code>1,015</code> requests timed out (<code>SLI = 24.6%</code>); switching to <strong>in-flight requests + p99</strong> restored <code>100.0%</code> SLI with <code>0</code> timeouts.</li>
<li>Measure the <strong>entire 5-stage warm-up pipeline</strong> (detect → provision → boot → readiness → warm): in Demo 2 Part A, stretching warm-up from <code>350 ms</code> to <code>2,600 ms</code> slashed SLI from <code>100.0%</code> to <code>56.6%</code> (<code>451</code> timeouts).</li>
<li>Always <strong>scale out fast, scale in slow</strong>: Demo 2 Part B showed how symmetric thresholds with zero cooldown caused <code>12</code> scale transitions in 16 minutes, whereas hysteresis + cooldown cut it to <code>1</code> clean transition.</li>
<li>Lock <code>maxInstances = min(DB connection fuse, budget fuse)</code> and combine it with edge rate limits and <code>503</code> load shedding: Demo 3 proved uncapped scaling during a bot flood crashes PostgreSQL (<code>516 &gt; 85</code> connections) while multiplying the bill 6×.</li>
<li>For known step-function events (flash sales, LabFlow registration day) where <code>T_spike &lt; T_warmup</code>, <strong>pre-scale AND pre-warm caches</strong> ahead of time (and schedule the automatic step-down in the same change): in Demo 4, reactive scaling crashed to <code>24.0%</code> SLI in the first 2 seconds and cold pre-scaling broke SLO at <code>161.5 ms</code> p99, whereas pre-scaling + pre-warming Redis held <code>100.0%</code> SLI and <code>41.4 ms</code> p99 from second zero.</li>
<li>Next in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>, you will turn these fleet numbers into <strong>cost per 1,000 users</strong>, uncover hidden cloud bills (egress, logs, backups, replicas), and learn where to cut cost without sacrificing reliability.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Load Balancing &amp; Handling Overload</span><span class="lc-sub">Foundational SRE guidance on backend capacity signals, overload protection, and preventing cascading failures when fleets scale.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Official cloud best practices on scaling automatically to meet demand, scheduled scaling, and protecting downstream limits.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Deep engineering essays from AWS principal engineers on load shedding, static stability, and safe fleet automation.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">AWS Official Summary — us-east-1 Event (December 7, 2021)</span><span class="lc-sub">Real post-event summary showing how an automated scaling activity triggered unexpected client behavior and network congestion.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:http</code>, connection agents, server draining, and metrics instrumentation used in all four demos.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis caching, TTLs, and queue structures used for pre-warming before events and worker backlog scaling.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Tự co giãn (Autoscaling) trong vận hành thật</span>
<h2>Tự co giãn chạy được thật: chọn đúng tín hiệu, tính thời gian khởi động, khoá trần rủi ro và tăng máy trước sự kiện</h2>
<p class="lead">Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>, bạn đã dự báo đỉnh tải LabFlow và tính được khoảng dư cùng dự phòng <code>N+1</code>. Thuê đủ số máy của giờ cao điểm để chạy suốt 24/7 sẽ đốt sạch ngân sách vào những đêm vắng — nên đội vận hành bật <strong>tự co giãn (autoscaling)</strong>. Nhưng luật mặc định “CPU &gt; 70% thì thêm máy” thường xuyên thất bại ngoài đời thật: nó đứng im bất động trong khi hàng đợi tràn ngập, bật máy mới xong thì người dùng đã bỏ đi, làm nổ trần kết nối PostgreSQL, hoặc đốt sạch tiền cả tháng khi bị bot xả tải. Trong bài này, bạn sẽ tự tay so sánh co giãn theo CPU% với hàng đợi/độ trễ trên cụm <code>node:http</code> thật; đo cái giá của thời gian khởi động và hiện tượng dao động bật–tắt (flapping); tính trần số máy <code>maxInstances</code> từ cả hai cầu chì <code>max_connections</code> của PostgreSQL lẫn ngân sách; và chứng minh trên cụm HTTP + Redis thật vì sao tăng máy trước kèm làm nóng bộ đệm luôn thắng áp đảo tự co giãn phản ứng vào ngày mở cổng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-2-auto-scaling">Cloud Fundamentals (AWS) — 5.2 Auto Scaling group</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-2-3-stateless-lb">System Design — 2.3 Giai đoạn 3: app server không trạng thái sau load balancer</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-2-hai-may-can-bang-tai">Deploy lên VPS — 14.2 Hai máy sau bộ cân bằng tải</a>: bạn đã nắm nguyên tắc app server không giữ trạng thái (stateless) trước khi nhân bản, cách bộ cân bằng tải kiểm tra <code>/health</code>, và khái niệm cơ bản của Auto Scaling Group (min, desired, max, target tracking). Bài này KHÔNG giảng lại các khái niệm mở đầu đó mà đi thẳng vào <strong>góc vận hành quy mô lớn — vì sao autoscaling hay hỏng khi có tải thật và cách thiết kế để nó giữ vững SLO</strong>: chọn tín hiệu dẫn đầu, ngân sách thời gian khởi động, chống dao động bằng trễ ngưỡng/cooldown, cầu chì bảo vệ CSDL &amp; tiền, và tăng máy kèm làm nóng trước giờ sự kiện.</p></div>

<h3>1. Chọn đúng tín hiệu co giãn: CPU% so với độ dài hàng đợi, kết nối đang xử lý và độ trễ</h3>

<p>Hãy tưởng tượng một phòng giao dịch ngân hàng có hai quầy vào sáng đầu tuần đóng học phí. Mỗi giao dịch viên chỉ mất 2 giây gõ mã sinh viên (việc tay chân) rồi phải ngồi chờ 38 giây để kho trung tâm phê duyệt lệnh chuyển khoản. Nếu trưởng chi nhánh chỉ nhìn đồng hồ “tay giao dịch viên bận bao nhiêu phần trăm?” (CPU utilization — mức sử dụng CPU), bảng đo báo <strong>25% — còn rảnh chán!</strong> Trong khi đó, 40 sinh viên đã xếp hàng dài ra tận vỉa hè, chờ hơn 10 phút mỗi người. Nhìn sai đồng hồ khiến bạn hoàn toàn mù trước một vụ nghẽn đang diễn ra ngay trước mắt.</p>

<p>Đúng y hệt điểm mù đó xảy ra hằng ngày trên các backend <strong>Node.js / Express</strong> (và mọi API web nặng I/O gọi sang PostgreSQL, Redis, cổng thanh toán hay cổng AI). Phần lớn thời gian của một request trôi qua ở trạng thái <em>chờ mạng và I/O</em>, không phải tính toán trên CPU. Tới lúc bể kết nối CSDL (connection pool) hoặc các khe xử lý đồng thời đã bão hoà 100% và request xếp hàng chất đống trong bộ nhớ, mức CPU của container Express vẫn có thể nằm yên ở <code>15–30%</code>. Ngược lại, CPU% <em>chỉ</em> làm tốt vai trò tín hiệu ở các tác vụ nặng tính toán (CPU-bound) — như nén ảnh/video bằng Sharp/FFmpeg, dựng PDF hay mã hoá nặng — nơi CPU thực sự chạm 70–80% đúng vào vùng đầu gối đường cong.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tín hiệu 1 · CPU% (Đi sau / Mù với I/O)</span><span class="lz-v">Đúng với worker nặng tính toán (video, nén, ML). Thường xuyên mù với API Node.js/Express khi pool DB hay gọi hạ nguồn đã bão hoà nhưng CPU vẫn dưới 35%.</span></div>
<div class="lz-layer"><span class="lz-k">Tín hiệu 2 · In-Flight / Độ dài hàng đợi (Dẫn đầu — Leading)</span><span class="lz-v">Đếm số request đang xử lý hoặc đang xếp hàng trên mỗi node (chính là <code>L</code> trong Định luật Little). Vọt lên <strong>ngay lập tức</strong> khi tốc độ đến vượt tốc độ xử lý — trước cả khi timeout nổ.</span></div>
<div class="lz-layer"><span class="lz-k">Tín hiệu 3 · Độ trễ đuôi p95 / p99 (Chạm người dùng)</span><span class="lz-v">Phản ánh trực tiếp cảm nhận người dùng và bảo vệ SLO độ trễ (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>). Phải kiểm kèm hạ nguồn để tránh thêm máy app vô ích khi chính PostgreSQL đang chậm.</span></div>
<div class="lz-layer"><span class="lz-k">Tín hiệu 4 · Độ dài hàng đợi &amp; Tuổi việc cũ nhất (Worker nền)</span><span class="lz-v">Với hàng đợi Redis/BullMQ hay SQS: co giãn theo <em>tuổi của việc chờ lâu nhất</em> (backlog age) hoặc <em>số việc trên mỗi worker</em>, không bao giờ nhìn CPU% của worker.</span></div>
</div>

<table>
<thead>
<tr><th>Tín hiệu co giãn (Scaling signal)</th><th>Phù hợp nhất với</th><th>Điểm mạnh chính</th><th>Điểm chết ẩn (Failure mode)</th></tr>
</thead>
<tbody>
<tr><td><strong>Mức dùng CPU (%)</strong></td><td>Dịch vụ nặng tính toán (media, nén, tính toán)</td><td>Có sẵn mặc định trên mọi nền cloud và trình điều phối</td><td>Nằm lì ở <code>15–30%</code> trên API Express nặng I/O dù hàng đợi đã tràn ngập</td></tr>
<tr><td><strong>Số request đang chạy / Độ dài hàng đợi</strong></td><td>API HTTP nặng I/O (Express, Next.js SSR, Spring Boot)</td><td>Tín hiệu dẫn đầu; phản ứng trong vài giây trước khi timeout nổ</td><td>Cần xuất chỉ số riêng từ Load Balancer hoặc middleware ứng dụng</td></tr>
<tr><td><strong>Độ trễ đuôi (p95 / p99)</strong></td><td>Hành trình người dùng Tier-0 nhạy độ trễ</td><td>Gắn chặt với trải nghiệm thật và tốc độ đốt SLO</td><td>Có thể thêm máy app vô ích nếu độ trễ đến từ một bảng CSDL đang bị khoá</td></tr>
<tr><td><strong>Độ dài hàng đợi &amp; Tuổi việc cũ nhất</strong></td><td>Worker chạy nền (gửi email, đối soát, thu dữ liệu IoT)</td><td>Khớp thẳng cam kết thời gian xử lý (vd “xử lý trong 60 giây”)</td><td>Phải đặt trần số worker để không đè chết API bên thứ ba hay DB</td></tr>
<tr><td><strong>Mức dùng RAM (%)</strong></td><td>Gần như KHÔNG BAO GIỜ dùng độc lập để tăng máy</td><td>Chỉ nên dùng để cảnh báo và chống chết OOM</td><td>Một lỗi rò rỉ bộ nhớ (memory leak) tăng mãi ⇒ kéo lên kịch trần <code>maxInstances</code> đốt tiền vô ích</td></tr>
</tbody>
</table>

<h4>Demo 1 — Co giãn theo CPU% so với Hàng đợi (In-Flight) &amp; p99 trên cụm <code>node:http</code> thật</h4>
<p>Chạy <code>chay/vhl-2-3-autoscale/01-tin-hieu-cpu-vs-hang-doi.mjs</code> trên Node 22+ (không cần gói npm ngoài). Chương trình dựng một bộ cân bằng tải HTTP thật ở cổng <code>127.0.0.1:19820</code> đứng trước các server backend động (<code>19821..19825</code>, <code>min=2</code>, <code>max=5</code>). Mỗi backend mô phỏng một container Express của LabFlow nặng I/O: có <code>4</code> khe kết nối CSDL đồng thời chờ trung bình <code>~38 ms</code> (trần lý thuyết <code>~105 req/s</code> mỗi node). Cần phân biệt rõ phần đo thật và phần mô phỏng: <strong>lưu lượng HTTP, <code>inFlight/node</code>, hàng đợi <code>Q</code>, độ trễ <code>p99</code> và số timeout được đo thật trực tiếp</strong> trên cụm <code>node:http</code>; còn CPU% từng node (<code>CPU_sim</code>) được <strong>mô phỏng</strong> bằng công thức <code>6 + rps × 0,22%</code> (đại diện cho ~6% CPU nền cộng phần xử lý nhẹ mỗi request trên 1 vCPU, vì toàn bộ các node backend chạy chung trong một tiến trình Node.js cục bộ). Dưới cùng một luồng tải <strong>mô hình mở (Poisson)</strong> — yên ả <code>80 req/s</code> trong 2 giây rồi vọt lên đỉnh <code>250 req/s</code> trong 5,5 giây — ta chạy nối tiếp <strong>Chính sách A (chỉ nhìn CPU &gt;= 70%)</strong> và <strong>Chính sách B (nhìn in-flight/node &gt;= 3,2 hoặc p99 &gt; 90 ms)</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-3-autoscale/01-tin-hieu-cpu-vs-hang-doi.mjs (vong dieu khien cot loi)</span>
const canScaleOut = !scalingInProgress &amp;&amp; nodes.length &lt; MAX_NODES;
if (policyMode === 'cpu') {
  <span class="tok-comment">// Chinh sach A: mau cloud mac dinh — chi nhin CPU% trung binh</span>
  if (canScaleOut &amp;&amp; avgCpu &gt;= CPU_TARGET_PCT) {
    scalingInProgress = true;
    scaleEvents++;
    await addNode(false);
    setTimeout(() =&gt; { scalingInProgress = false; }, WARMUP_MS + 100);
  }
} else if (policyMode === 'queue') {
  <span class="tok-comment">// Chinh sach B: nhin ap luc hang doi dan dau (in-flight/node) + p99 nguoi dung thay</span>
  if (canScaleOut &amp;&amp; (avgInFlight &gt;= 3.2 || winP99 &gt; 90)) {
    scalingInProgress = true;
    scaleEvents++;
    const addCount = avgInFlight &gt;= 6.0 &amp;&amp; nodes.length + 2 &lt;= MAX_NODES ? 2 : 1;
    for (let k = 0; k &lt; addCount; k++) await addNode(false);
    setTimeout(() =&gt; { scalingInProgress = false; }, WARMUP_MS + 100);
  }
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-3-autoscale/01-tin-hieu-cpu-vs-hang-doi.mjs</code></pre>

<p>Kết quả một lần chạy trên máy soạn (macOS arm64, Node 26.8.1 — hàng đợi, độ trễ và timeout đo thật trên HTTP đi kèm <code>CPU_sim</code> mô phỏng nút thắt I/O; con số mili-giây cụ thể trên máy bạn sẽ dao động nhẹ, nhưng tương phản giữa Chính sách A và Chính sách B luôn áp đảo):</p>

<div class="out">=== DEMO 1: TIN HIEU AUTOSCALE — CPU% VS HANG DOI (IN-FLIGHT) &amp; DO TRE P99 ===
Cum node:http that (127.0.0.1:19820) | min=2..max=5 | 1 node: 4 khe I/O x ~38ms (~105 req/s ly thuyet)
Tai mo hinh MO (Poisson): Yen a 80 req/s (2000ms) -&gt; Dinh 250 req/s (5500ms) | Warmup=400ms
Luu y: inFlight/Q/p99/TimeO do that tren HTTP; CPU_sim la mo phong I/O-bound (6 + rps*0.22%)

--- CHINH SACH A: Chi co gian theo CPU% (nguong &gt;= 70%) ---
t= 0.5s | ready=2/2 | CPU_sim=15.0% | inFlight/node= 1.5 | Q=  0 | p99= 48ms | -
t= 2.0s | ready=2/2 | CPU_sim=15.9% | inFlight/node= 2.5 | Q=  0 | p99= 44ms | -
t= 2.5s | ready=2/2 | CPU_sim=26.5% | inFlight/node=13.5 | Q= 19 | p99=114ms | -
t= 3.5s | ready=2/2 | CPU_sim=28.9% | inFlight/node=47.5 | Q= 87 | p99=271ms | -
t= 4.0s | ready=2/2 | CPU_sim=29.5% | inFlight/node=51.0 | Q=112 | p99=352ms | -
t= 5.0s | ready=2/2 | CPU_sim=29.8% | inFlight/node=43.5 | Q=119 | p99=352ms | -
t= 7.5s | ready=2/2 | CPU_sim=29.1% | inFlight/node=44.0 | Q=188 | p99=353ms | -
Ket qua pha DINH (250 req/s): OK=332/1347 (SLI 24.6%) | TimeO=1015 | Err=0 | p50=350.0ms | p99_toan_pha=350.0ms | p99_on_dinh(t&gt;=4s)=350.0ms | Scale=0 lan -&gt; 2 node
Danh gia: VO SLO HOAN TOAN (tin hieu mu — khong scale)

--- CHINH SACH B: Co gian theo In-flight/node (&gt;= 3.2) &amp; p99 (&gt; 90ms) ---
t= 0.5s | ready=2/2 | CPU_sim=15.0% | inFlight/node= 1.0 | Q=  0 | p99= 44ms | -
t= 2.0s | ready=2/2 | CPU_sim=15.9% | inFlight/node= 2.5 | Q=  0 | p99= 43ms | -
t= 2.5s | ready=2/4 | CPU_sim=26.7% | inFlight/node=13.0 | Q= 18 | p99=112ms | +2 (inFlight=13.0/node, p99=112ms)
t= 3.0s | ready=4/4 | CPU_sim=18.0% | inFlight/node= 8.5 | Q= 19 | p99=159ms | -
t= 3.5s | ready=4/5 | CPU_sim=26.4% | inFlight/node= 2.5 | Q=  0 | p99=164ms | +1 (inFlight=2.5/node, p99=164ms)
t= 4.0s | ready=5/5 | CPU_sim=17.3% | inFlight/node= 2.8 | Q=  0 | p99= 44ms | -
t= 5.5s | ready=5/5 | CPU_sim=16.1% | inFlight/node= 1.6 | Q=  0 | p99= 43ms | -
t= 7.5s | ready=5/5 | CPU_sim=16.8% | inFlight/node= 1.4 | Q=  0 | p99= 43ms | -
Ket qua pha DINH (250 req/s): OK=1347/1347 (SLI 100.0%) | TimeO=0 | Err=0 | p50=39.6ms | p99_toan_pha=155.0ms | p99_on_dinh(t&gt;=4s)=42.9ms | Scale=2 lan -&gt; 5 node
Danh gia: HOI PHUC DAT SLO (luu y: van vo p99 ngan trong luc cho warm-up!)</div>

<p>Đọc kỹ từng cột trong bản ghi đó:</p>
<ul>
<li><strong>Chính sách A (CPU &gt;= 70%) ngủ quên giữa thảm hoạ:</strong> Từ <code>t=2,5s</code> tới <code>t=7,5s</code>, hàng đợi HTTP đo thật phình lên <code>Q=188</code> request chờ, <code>p99</code> đập thẳng vào tường timeout <code>350 ms</code>, và <code>1.015</code> trên tổng số <code>1.347</code> request bị timeout (<code>SLI = 24,6%</code>). Thế nhưng <code>CPU_sim</code> mô phỏng nút thắt I/O cao nhất cũng chỉ tới <strong><code>29,8%</code></strong> (tại <code>t=5,0s</code>)! Kết quả là Chính sách A kích hoạt <strong><code>0</code> lần tăng máy</strong>, chết dí ở 2 node.</li>
<li><strong>Chính sách B (In-flight + p99) phản ứng ngay nhịp đầu tiên:</strong> Tại <code>t=2,5s</code>, <code>inFlight/node = 13,0</code> và <code>p99 = 112 ms</code> đo thật lập tức gọi thêm <code>+2</code> node (<code>2 → 4</code>); tới <code>t=3,5s</code>, phần dư <code>p99 = 164 ms</code> thêm tiếp <code>+1</code> node (<code>4 → 5</code>). Từ <code>t=4,0s</code> trở đi, hàng đợi sạch bóng <code>Q = 0</code>, <code>p99_on_dinh</code> rơi êm về <code>42,9 ms</code>, và <strong>toàn bộ <code>1.347/1.347</code> request thành công (<code>SLI = 100,0%</code>, <code>0</code> timeout)</strong>.</li>
<li><strong>Để ý một chi tiết cực đắt trong dòng kết luận của Chính sách B:</strong> Dù đã chọn ĐÚNG tín hiệu và thời gian khởi động rất nhanh (<code>400 ms</code>), <code>p99_toan_pha</code> vẫn bị nhô lên <code>155,0 ms</code> (vượt SLO <code>100 ms</code>) đúng trong khoảng chờ các node 3–5 khởi động xong! Manh mối nhỏ đó dẫn thẳng sang Mục 2 và Mục 4.</li>
</ul>

<p>Khi triển khai thật trên Kubernetes (sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a>), bạn cấu hình đúng tư duy này bằng <code>HorizontalPodAutoscaler</code> (v2) dựa trên chỉ số riêng như <code>http_requests_in_flight</code> thay vì chỉ dùng CPU (đoạn YAML này không chạy trong bài — cần cụm Kubernetes và metrics adapter; vòng điều khiển tương đương đã chạy ở Demo 1 phía trên):</p>

<pre><code class="language-yaml"><span class="tok-comment"># hpa-labflow-api.yaml (cu phap tham khao — can Kubernetes + metrics adapter; tuong duong Demo 1)</span>
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: labflow-api
  minReplicas: 2
  maxReplicas: 7
  metrics:
    - type: Pods
      pods:
        metric:
          name: http_requests_in_flight
        target:
          type: AverageValue
          averageValue: "3"
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 0
      policies:
        - type: Pods
          value: 2
          periodSeconds: 30
    scaleDown:
      stabilizationWindowSeconds: 300   <span class="tok-comment"># giam may cham de chan dao dong (flapping)</span>
      policies:
        - type: Pods
          value: 1
          periodSeconds: 60</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — co giãn theo RAM% hoặc nhắm mắt thêm máy app khi chính PostgreSQL mới là nút thắt.</strong> Thứ nhất, đừng bao giờ lấy RAM% làm tín hiệu scale-out độc lập: một lỗi rò rỉ bộ nhớ nhỏ trong route Express sẽ tăng dần ngay cả khi chỉ có 5 req/s, lừa bộ tự co giãn bật thêm máy cho tới khi chạm kịch trần <code>maxInstances</code> và đốt tiền vô nghĩa. Thứ hai, trước khi tự tăng máy app theo độ trễ <code>p99</code>, phải kiểm xem độ trễ nằm <em>ở tầng nào</em>: nếu một câu SQL thiếu chỉ mục hay bảng bị khoá trên PostgreSQL kéo truy vấn từ 20 ms lên 300 ms, bật thêm 5 container Express KHÔNG làm PostgreSQL nhanh hơn — ngược lại nó đổ thêm kết nối vào CSDL đang ngộp và biến chậm thành sập toàn phần (bạn sẽ học xử lý truy vấn chậm/khoá ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">Bài 5.4</a>).</p></div>

<h3>2. Máy mới cần bao lâu mới phục vụ được? Thời gian khởi động và chặn dao động bật–tắt</h3>

<p>Hình dung cổng kiểm tra an ninh sân bay đột ngột đông gấp đôi. Gọi thêm nhân viên trực ở nhà không thể mở ngay một làn soi chiếu trong 0 giây: quản lý phải thấy hàng dài (phát hiện), gọi điện (kích hoạt), nhân viên đi xe lên sân bay (cấp phát máy), mặc đồng phục và bật máy soi tia X (khởi động ứng dụng &amp; mở pool kết nối), chạy thử một khay mẫu (kiểm tra sẵn sàng), rồi <em>lúc đó</em> mới bắt đầu giải toả hành khách. Mỗi phút kéo dài trong chuỗi đó là một phút các làn cũ bị đè bẹp.</p>

<p>Trong vận hành hệ thống lớn, <strong>thời gian khởi động (warm-up time / cold start budget)</strong> là tổng của năm chặng nối tiếp — và các đội mới thường quên mất Chặng 1, 4 và 5 khi ước lượng tốc độ tự co giãn:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1 · Phát hiện</span><span class="lz-t">Chu kỳ gom số liệu &amp; đánh giá</span><span class="lz-d">Chỉ số thường gom mỗi 15–60 giây; luật hay chờ 1–3 chu kỳ liên tiếp để tránh nhiễu. Mới tới đây đã mất 30–90 giây trước khi máy mới được gọi.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2 · Cấp phát</span><span class="lz-t">Tạo VM / Pod &amp; kéo ảnh Docker</span><span class="lz-d">Xin máy ảo mới trên cloud hoặc kéo một ảnh Docker nặng 1,2 GB qua mạng có thể tốn từ 20 giây tới hơn 3 phút.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3 · Khởi chạy</span><span class="lz-t">Runtime, cấu hình &amp; mở pool</span><span class="lz-d">Node.js/Prisma khởi chạy nhanh (vài giây); ứng dụng Spring Boot/Java nạp lớp và khởi tạo Spring context thường mất lâu hơn đáng kể.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4 · Sẵn sàng</span><span class="lz-t">Kiểm sức khoẻ Readiness</span><span class="lz-d">Load balancer đòi N lần kiểm <code>/ready</code> trả <code>200 OK</code> liên tiếp (vd 3 × 5s = 15s) mới đưa máy vào nhận tải (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-3-cua-so-deploy">Observability 8.3</a>).</span></div>
<div class="lz-step"><span class="lz-k">Chặng 5 · Làm nóng</span><span class="lz-t">Biên dịch JIT &amp; cache cục bộ</span><span class="lz-d">Những request đầu tiên biên dịch nhánh mã nóng (V8 TurboFan / JVM C2 JIT) và đổ đầy cache nội bộ — độ trễ lúc đầu luôn cao hơn khi đã nóng.</span></div>
</div>

<table>
<thead>
<tr><th>Nền chạy / Runtime (khoảng thời gian thường gặp — minh hoạ)</th><th>Chặng nào ngốn thời gian nhất</th><th>Cách rút ngắn ngoài thực tế</th></tr>
</thead>
<tbody>
<tr><td><strong>Container nhẹ / Warm Pool</strong> (ảnh Node.js gọn, đã có sẵn trên máy chủ)</td><td>Khởi chạy tiến trình + kiểm readiness (thường vài chục giây)</td><td>Dựng ảnh gọn bằng multi-stage build, kéo sẵn ảnh trên node, đặt chu kỳ <code>/ready</code> hợp lý</td></tr>
<tr><td><strong>Container lạnh trên node mới</strong> (Cluster Autoscaler + kéo ảnh)</td><td>Xin thêm VM mới + kéo ảnh container (thường 1,5–4+ phút)</td><td>Giữ sẵn node đệm (warm pool) hoặc pod giữ chỗ (buffer pods)</td></tr>
<tr><td><strong>Spring Boot / Java container</strong> (khởi động lạnh JVM tiêu chuẩn)</td><td>Nạp class, quét Spring context, làm nóng trình biên dịch JIT</td><td>Tinh gọn thư viện, cân nhắc CDS/AOT hoặc AWS Lambda SnapStart (<a href="/courses/cloud-aws/learn?lessonSlug=aws-8-3-lambda-java">AWS 8.3</a>)</td></tr>
<tr><td><strong>Máy ảo cloud đầy đủ (EC2 Auto Scaling từ ảnh gốc)</strong></td><td>Khởi động hệ điều hành + chạy script cài gói + chạy app (thường 2–5+ phút)</td><td>Đóng gói sẵn mọi thứ vào ảnh vàng (golden AMI) — TUYỆT ĐỐI không chạy <code>apt install</code> hay <code>npm ci</code> lúc máy đang lên!</td></tr>
</tbody>
</table>

<h4>Cái bẫy vận hành thứ hai: Dao động bật–tắt liên tục (Flapping / Thrashing)</h4>
<p>Giả sử bạn đặt luật: tải vượt <code>75%</code> thì thêm máy, tụt xuống dưới <code>60%</code> thì tắt máy ngay, không có thời gian nghỉ (cooldown). Khi lưu lượng ở quanh <code>160 req/s</code> trên 2 máy (<code>80%</code>), hệ thống thêm máy thứ 3. Lập tức tải mỗi máy rớt xuống <code>160 / 3 = 53%</code> — thấp hơn ngưỡng <code>60%</code>! Ngay chu kỳ sau, bộ co giãn tắt phăng máy thứ 3. Tải lại vọt lên <code>80%</code>, nó lại bật máy thứ 3. Vòng xoáy bật–tắt–bật–tắt này gọi là <strong>dao động bật–tắt (flapping / thrashing)</strong>: đốt tiền cloud (nhiều dịch vụ tính cước theo khối thời gian tối thiểu), dễ làm rơi request đang bay nếu tắt vội, và xoá sạch cache nội bộ cứ mỗi vài phút.</p>

<p>Cách chữa gồm hai nửa, tóm trong câu thần chú SRE: <strong>“Tăng máy nhanh, giảm máy chậm” (Scale out fast, scale in slow)</strong>:</p>
<ul>
<li><strong>Trễ ngưỡng (Hysteresis — dải chết rộng giữa hai ngưỡng):</strong> Tăng máy khi tải <code>&gt;= 75%</code> (hoặc <code>inFlight &gt;= 3,2</code>), nhưng chỉ giảm máy khi tải rơi xuống <code>&lt;= 40–45%</code> — để lại một vùng đệm yên tĩnh ở giữa.</li>
<li><strong>Thời gian nghỉ &amp; Cửa sổ ổn định (Cooldown &amp; Stabilization window):</strong> Sau mỗi lần đổi số máy, buộc nghỉ một khoảng (vd 60–120 giây sau khi tăng; 5–10 phút sau khi giảm) và đòi N chu kỳ thấp liên tiếp mới cho gỡ máy — đồng thời luôn rút cạn kết nối êm ái trước khi tắt (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a>).</li>
</ul>

<h4>Demo 2 — Đo tác hại của thời gian khởi động (Phần A) và dao động bật–tắt vs. Hysteresis (Phần B)</h4>
<p>Chạy <code>chay/vhl-2-3-autoscale/02-thoi-gian-khoi-dong-va-dao-dong.mjs</code> trên Node 22+. <strong>Phần A</strong> chạy cụm Load Balancer + backend <code>node:http</code> thật dưới đợt tăng tải <code>250 req/s</code> trong <code>4,2 giây</code> (nén thời gian tỉ lệ 1:60 nên <code>350 ms</code> tương đương container nhẹ ~21 giây còn <code>2.600 ms</code> tương đương máy ảo/ảnh nặng ~2,6 phút). <strong>Phần B</strong> chạy lại 16 phút tải nhấp nhô (<code>140–185 req/s</code>) để đối chiếu luật không cooldown với luật có Hysteresis + Cooldown:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-3-autoscale/02-thoi-gian-khoi-dong-va-dao-dong.mjs (trich luat Phan B)</span>
const util = (rps / (nodes * NODE_CAP)) * 100;
const cooled = t - lastScaleTick &gt;= cooldownTicks;

if (util &gt;= scaleOutUtil &amp;&amp; cooled) {
  nodes++; scaleOutCount++; lastScaleTick = t; lowStreak = 0;
} else if (util &lt;= scaleInUtil) {
  lowStreak++;
  if (cooled &amp;&amp; lowStreak &gt;= minInConsecutive &amp;&amp; nodes &gt; 2) {
    nodes--; scaleInCount++; lastScaleTick = t; lowStreak = 0;
  }
} else {
  lowStreak = 0;
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-3-autoscale/02-thoi-gian-khoi-dong-va-dao-dong.mjs</code></pre>

<p>Kết quả một lần chạy thật đo trên máy soạn (macOS arm64, Node 26.8.1 — Phần A có dao động nhẹ do bộ định giờ hệ điều hành; Phần B hoàn toàn tất định):</p>

<div class="out">=== DEMO 2: THOI GIAN KHOI DONG (WARM-UP) VA DAO DONG BAT-TAT (FLAPPING) ===
--- PHAN A: TAC HAI CUA WARM-UP TREN CUM HTTP THAT (2 -&gt; 4 NODE, TAI 250 REQ/S TRONG 4.2s) ---
Anh nhe / Warm pool  (warmup=350ms): kich hoat luc t=250ms -&gt; 4 node san sang luc t=752ms | OK=1039/1039 (SLI 100.0%) | TimeO=0 | p50=41.2ms | p99=135.4ms
Anh nang / Cold boot (warmup=2600ms): kich hoat luc t=251ms -&gt; 4 node san sang luc t=3014ms | OK=588/1039 (SLI 56.6%) | TimeO=451 | p50=284.7ms | p99=350.0ms

--- PHAN B: DAO DONG BAT-TAT (FLAPPING) VS COOLDOWN + HYSTERESIS (16 PHUT TAI NHAP NHO 140-185 REQ/S) ---
Khong cooldown, nguong sat (out&gt;=75/in&lt;=60) | +out=6 | -in=6 | Tong doi=12 | Chuoi node: 3(+1) 2(-1) 3(+1) 2(-1) 2(.) 3(+1) 2(-1) 3(+1) 2(-1) 3(+1) 3(.) 2(-1) 2(.) 3(+1) 2(-1) 2(.)
Co Hysteresis + Cooldown (out&gt;=75/in&lt;=45, cd=3) | +out=1 | -in=0 | Tong doi=1 | Chuoi node: 3(+1) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.) 3(.)</div>

<p>Đặt hai kết quả cạnh nhau sẽ thấy ngay sự khắc nghiệt:</p>
<ul>
<li><strong>Cùng thời điểm phát hiện, khác hẳn số phận:</strong> Cả hai lượt ở Phần A đều phát hiện tăng tải ở đúng mili-giây <code>t = 250–251 ms</code>. Với ảnh nhẹ / warm pool (<code>350 ms</code>), đủ 4 node lên sóng từ <code>t = 752 ms</code>, phục vụ trọn <code>1.039/1.039</code> request (<code>SLI = 100,0%</code>, <code>0</code> timeout, <code>p50 = 41,2 ms</code>). Với ảnh nặng / khởi động lạnh (<code>2.600 ms</code>), mãi tới <code>t = 3.014 ms</code> node mới mới qua readiness — khi đó đã có <strong><code>451</code> request chết timeout</strong> (<code>SLI</code> tụt xuống <code>56,6%</code>, <code>p50</code> vọt lên <code>284,7 ms</code>).</li>
<li><strong>Dao động bật–tắt tốn 12 lần đổi máy trong 16 phút:</strong> Đặt ngưỡng sát nhau (<code>out &gt;= 75% / in &lt;= 60%</code>) và không có cooldown làm cụm nhảy <code>3 → 2 → 3 → 2</code> tới 12 lần trên làn tải nhấp nhô rất bình thường. Thêm trễ ngưỡng (<code>in &lt;= 45%</code>) và cooldown 3 chu kỳ gom gọn lại còn <strong>1 lần tăng máy sạch sẽ</strong>, không tắt thừa một máy nào.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gộp CPU 100% lúc khởi động của máy mới vào trung bình cả cụm (hoặc xả lưu lượng vào máy chưa sẵn sàng).</strong> Một container Node.js hay Spring Boot vừa bật lên thường vọt CPU lên 100% trong vài giây để nạp module và biên dịch mã. Nếu bộ tự co giãn chưa cấu hình cửa sổ miễn tính khởi động (<em>instance warmup</em>), đỉnh CPU giả đó kéo trung bình cả cụm lên cao và lừa hệ thống tiếp tục bật thêm máy mới — tạo thành cơn bão tự nhân bản. Luôn đặt thời gian miễn tính khởi động lớn hơn thời gian boot đo thật, và không bao giờ đẩy lưu lượng vào trước khi <code>/ready</code> xác nhận pool DB và cache đã thông.</p></div>

<h3>3. Trần số máy để không cháy tiền — và bảo vệ PostgreSQL khỏi chết ngạt khi co giãn</h3>

<p>Hãy hình dung hệ thống vòi phun chữa cháy tự động trong văn phòng: bạn muốn van tự mở khi có khói, <strong>nhưng</strong> vẫn bắt buộc lắp van điều áp và khoá tổng — nếu không, một cảm biến khói bị hỏng sẽ xả nước ngập cả 5 tầng và làm vỡ đường ống cấp nước chính của toà nhà. Một bộ tự co giãn không đặt trần cứng chẳng khác nào tấm séc ký khống nối thẳng ra Internet công cộng.</p>

<p>Mọi cụm tự co giãn trên production đều phải nằm trong <strong>bốn hàng rào bảo vệ</strong>, và trần trên <code>maxInstances</code> KHÔNG phải con số tròn đoán mò kiểu “50” hay “100” — mà được tính ra từ <strong>hai cầu chì vật lý và tài chính rõ ràng</strong>:</p>

<ol>
<li><strong>Cầu chì kết nối CSDL hạ nguồn (<code>max_by_db</code>):</strong> Nhắc lại <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>: PostgreSQL dành sẵn mặc định <code>3</code> khe cho <code>superuser_reserved_connections</code>, cộng thêm chỗ cho cron, migration, giám sát và worker nền. Nếu mỗi container Express/Prisma mở <code>pool_per_node = 12</code> kết nối trực tiếp vào PostgreSQL (<code>max_connections = 100</code>, còn <code>85</code> khe khả dụng cho app), thì:
<br><code>max_by_db = floor(85 / 12) = 7 node</code>.
<br>Tăng lên node thứ 8 KHÔNG hề thêm năng lực — nó chỉ gây lỗi <code>FATAL: sorry, too many clients already</code>, làm node mới bật lên rồi chết và cướp kết nối của các máy đang sống! Đặt <strong>PgBouncer</strong> ở chế độ transaction pooling trước PostgreSQL sẽ nới cầu chì này lên nhiều lần (bạn sẽ dựng thật ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">Bài 5.3</a>).</li>
<li><strong>Cầu chì ngân sách sự cố (<code>max_by_budget</code>):</strong> Chốt trước mức tiền tối đa chấp nhận chịu rủi ro nếu một lỗi vòng lặp hay đợt bot đánh úp lúc nửa đêm trước khi kỹ sư thức dậy (ví dụ tối đa 25% ngân sách tính toán cả tháng trong 24 giờ):
<br><code>max_by_budget = floor(tran_chi_tieu_24h / (gia_1_node_gio × 24))</code>.</li>
<li><strong>Trần cứng hiệu lực:</strong> Luôn khoá <code>maxInstances = min(max_by_db, max_by_budget)</code> — cầu chì nào chặt hơn thì thắng!</li>
<li><strong>Sàn tối thiểu (<code>minInstances</code>):</strong> Không bao giờ đặt <code>min = 1</code> cho dịch vụ Tier-0; giữ tối thiểu <code>min &gt;= N+1</code> (ít nhất <code>2</code> máy ở 2 AZ khác nhau) để mất 1 máy lúc 3 giờ sáng vẫn không sập trang.</li>
</ol>

<div class="callout warn"><p><strong>Lưu ý vận hành — dùng Prisma qua PgBouncer ở chế độ <code>transaction</code> pooling:</strong> Các <em>prepared statement</em> có tên và trạng thái phiên (session state) của PostgreSQL gắn chặt với một kết nối TCP backend duy nhất. Ở chế độ <code>transaction</code> pooling của PgBouncer, các câu truy vấn liên tiếp từ cùng một Prisma client có thể được ghép kênh sang các kết nối PostgreSQL backend <em>khác nhau</em>, gây lỗi như <code>prepared statement "s0" does not exist</code> (hoặc <code>already exists</code>). Khi chạy Prisma sau PgBouncer chế độ transaction, cần xử lý đủ hai điểm: (1) thêm <code>?pgbouncer=true</code> vào chuỗi kết nối <code>DATABASE_URL</code> đi qua pooler khi PgBouncer cũ hơn 1.21 hoặc chưa bật <code>max_prepared_statements &gt; 0</code> để Prisma tắt cơ chế lưu prepared statement không tương thích; nếu dùng từ bản 1.21 và đã bật <code>max_prepared_statements &gt; 0</code> thì Prisma khuyên không đặt cờ này; với managed pooler, làm theo tài liệu của nhà cung cấp, và (2) khai báo thêm <code>directUrl = env("DIRECT_URL")</code> nối thẳng vào PostgreSQL cho <code>prisma migrate</code> và quét lược đồ vì migration cần khoá phiên (session advisory lock). Ngoài ra, tránh dùng tính năng gắn theo phiên (<code>SET</code> không kèm <code>LOCAL</code>, bảng tạm, <code>LISTEN/NOTIFY</code>) qua đường nối transaction pooling.</p></div>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sàn tối thiểu (<code>minInstances &gt;= N+1</code>)</div><div class="lz-nsub">Đảm bảo độ sẵn sàng nền và chịu mất 1 máy / 1 AZ ngay cả lúc 03h sáng vắng khách.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trần bước tăng (Step-size cap)</div><div class="lz-nsub">Giới hạn mỗi nhịp chỉ thêm tối đa (vd +2 máy hoặc +50%/phút) để một lỗi nhảy số liệu không bật vọt 40 máy trong tích tắc.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trần cứng (<code>maxInstances = min(DB, Ngân sách)</code>)</div><div class="lz-nsub">Chặn co giãn trước khi cạn <code>max_connections</code> của PostgreSQL hoặc đốt thủng ngân sách cloud.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giới hạn ở biên + Bỏ tải sớm (503)</div><div class="lz-nsub">Khi cụm đã chạm trần <code>maxInstances</code>, chặn bot ngay ở biên hoặc trả <code>503</code> nhanh thay vì để toàn hệ thống chết theo (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>).</div></div></div>
</div>

<h4>Bài học thật từ sự cố lớn: khi chính hoạt động tự tăng dung lượng kéo nghẽn hạ nguồn</h4>
<p>Ngay cả những nhà cung cấp cloud lớn nhất thế giới cũng từng nếm trái đắng khi tự động hoá mở rộng dung lượng gặp phản ứng dây chuyền. Theo bản tóm tắt sự cố chính thức của AWS cho <strong>sự cố AWS <code>us-east-1</code> ngày 07/12/2021</strong>, một hoạt động tự động tăng dung lượng của một dịch vụ trên mạng chính đã kích hoạt hành vi bất thường ở rất nhiều client trong mạng nội bộ, làm nghẽn các thiết bị mạng nối giữa hai mạng (bạn sẽ phân tích sâu hơn cùng sự cố tháng 10/2025 ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài 12.3</a>). Bài học cho mọi người vận hành rất rõ: <strong>không bao giờ bật tự co giãn cho một tầng mà không kiểm xem tầng hạ nguồn nào (mạng, kết nối DB, dịch vụ xác thực, hạn mức chi phí) sẽ gãy đầu tiên khi tầng này phình to.</strong></p>

<h4>Góc kẻ xấu — Tấn công đốt tiền EDoS (Economic Denial of Sustainability)</h4>
<p>Kẻ xấu ngày nay không cần mạng botnet khổng lồ để đánh sập một startup chạy cloud autoscaling. Họ chỉ cần bắn đều đặn các request tìm kiếm tốn tài nguyên có chuỗi ngẫu nhiên phá cache (như <code>/api/labs?q=xyz98123</code> để xuyên qua CDN và Redis), đủ để đẩy số request đang xử lý lên cao mà chưa vượt ngưỡng DDoS băng thông tầng mạng. Nếu bộ tự co giãn không khoá chặt <code>maxInstances</code> và không có giới hạn tần suất ở biên, <strong>kẻ tấn công sẽ biến chính autoscaler của bạn thành công cụ đốt sạch thẻ tín dụng</strong> — chiêu này gọi là <strong>EDoS (Economic Denial of Sustainability — tấn công làm cạn kiệt tài chính)</strong> (sẽ học kỹ ở khoá <a href="/courses/ddos-protection">DDoS Protection</a>). Phòng thủ cần 4 lớp đi kèm nhau: (1) giới hạn tần suất theo IP/tài khoản và luật WAF ngay ở biên trước khi tới app, (2) khoá trần <code>maxInstances</code> thật chặt, (3) bật cảnh báo bất thường hoá đơn và chốt cắt ngân sách, và (4) bỏ tải sớm <code>503</code> khi cụm đã đầy.</p>

<div class="note-ct"><strong>Chuyện thật từ cuongthai.com:</strong> Dù hiện chạy trên một VPS 6 GB chưa dùng tự co giãn máy ảo cloud, <code>cuongthai.com</code> áp dụng đúng nguyên tắc “khoá trần cứng” này cho cổng gọi AI co giãn theo lưu lượng: mỗi người dùng có trần token theo ngày (có giá trị mặc định an toàn ngay cả khi quên khai báo biến môi trường), chi phí theo ngày có <strong>trần tiền hai mức</strong> (mức mềm cắt việc chạy nền trước, mức cứng cắt toàn bộ), và các tác vụ AI chạy nền như bản tin tự sinh mỗi sáng <strong>mặc định TẮT</strong> — bài học rút ra sau lần một biến cấu hình bị quên khiến hệ thống tự sinh bài và tự tính tiền mỗi sáng! Dù bạn co giãn máy chủ EC2 hay lời gọi API tính theo lượt, bất cứ thứ gì co giãn được mà thiếu trần cứng sớm muộn cũng làm cháy túi.</div>

<h4>Demo 3 — Tính cầu chì <code>maxInstances</code> và mô phỏng đợt EDoS / bug vòng lặp thử lại</h4>
<p>Chạy <code>chay/vhl-2-3-autoscale/03-tran-so-may-chi-phi-va-db.mjs</code> (thuần Node 22+, tất định, chạy chưa tới 1 giây). Lấy đúng mốc định mức 1 node từ Bài 2.2 (<code>150 req/s</code>), giả định minh hoạ <code>$0,08/giờ</code> (~<code>$58/tháng</code>), ngân sách tính toán <code>$450/tháng</code> và PostgreSQL <code>max_connections = 100</code> (<code>pool/node = 12</code>, nối thẳng chưa qua PgBouncer), script tính ra cả hai cầu chì rồi đối chiếu cấu hình không trần (<code>max=120</code>) với cấu hình có trần cứng + chặn bot ở biên qua 3 tình huống 6–24 giờ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-3-autoscale/03-tran-so-may-chi-phi-va-db.mjs (cong thuc 2 cau chi an toan)</span>
const usableDbConns = PG_MAX_CONN - PG_SUPERUSER_RESERVED - PG_ADMIN_AND_JOBS;
const effectivePoolPerNode = USE_PGBOUNCER ? POOL_PER_NODE / PGBOUNCER_RATIO : POOL_PER_NODE;
const maxNodesByDb = Math.floor(usableDbConns / effectivePoolPerNode);
const maxBurstSpend24h = MAX_MONTHLY_BUDGET * 0.25;
const maxNodesByBudget = Math.floor(maxBurstSpend24h / (COST_PER_NODE_HOUR * 24));
const safeMaxInstances = Math.max(2, Math.min(maxNodesByDb, maxNodesByBudget));</code></pre>

<pre><code class="language-bash">node chay/vhl-2-3-autoscale/03-tran-so-may-chi-phi-va-db.mjs</code></pre>

<p>Kết quả chạy thật tất định trên máy soạn (macOS arm64, Node 26.8.1 — các mức giá đều là giả định minh hoạ ghi rõ ở đầu output):</p>

<div class="out">=== DEMO 3: TINH TRAN SO MAY (MAX INSTANCES), BAO VE POSTGRESQL VA TRAN NGAN SACH ===
Gia dinh minh hoa: 1 node=150 req/s | $0.08/h (~$58/thang) | Ngan sach thang&lt;=$450
PostgreSQL: max_connections=100 | superuser_reserved=3 | admin+jobs=12 | pool/node=12 | PgBouncer=TAT (noi thang)

--- 1. CONG THUC KHOA TRAN AN TOAN (SAFETY FUSES) ---
Khe ket noi DB kha dung cho app    : 100 - 3 - 12 = 85 ket noi
Tran theo ket noi PostgreSQL       : floor(85 / 12) = 7 node
Tran theo ngan sach su co 24h (25%): floor($113 / $1.92) = 58 node
=&gt; TRAN maxInstances AN TOAN CHON  : min(7, 58) = 7 node (nang luc toi da 1050 req/s)

--- 2. SO SANH CHI PHI &amp; SONG CON POSTGRESQL KHI GAP BAO TAI / EDOS ---
Kich ban                                      | Cau hinh           | Node | DB conn | Hoa don dot | Trang thai DB &amp; Hoa don
----------------------------------------------+--------------------+------+---------+-------------+-------------------------------
Ngay mo dang ky that (6h cao diem, 650 req/s) | Khong tran (120)   |    7 |      84 | $      3.36 | ON DINH
                                              | Tran 7  + Edge RL  |    7 |      84 | $      3.36 | DAT SLO + DB SONG + HOA DON AN TOAN
Dot bot / EDoS (6h, 4.500 req/s, 85% la bot)  | Khong tran (120)   |   43 |     516 | $     20.64 | NO DB (516&gt;85!) + chay tien
                                              | Tran 7  + Edge RL  |    7 |      84 | $      3.36 | DB SONG (bo tai 503 phan du, khoa hoa don)
Bug vong lap retry noi bo (24h, 3.000 req/s)  | Khong tran (120)   |   29 |     348 | $     55.68 | NO DB (348&gt;85!) + chay tien
                                              | Tran 7  + Edge RL  |    7 |      84 | $     13.44 | DB SONG (bo tai 503 phan du, khoa hoa don)</div>

<p>Hai bài học vận hành bật ra ngay từ bảng đó:</p>
<ul>
<li><strong>Cầu chì chặt nhất thường là PostgreSQL, không phải ví tiền:</strong> Dù ngân sách <code>$450/tháng</code> chịu được tới <code>58</code> node trong một sự cố 24h, việc Express nối thẳng vào PostgreSQL khoá chặt trần an toàn ở đúng <strong><code>7</code> node</strong> (<code>84 &lt;= 85</code> kết nối khả dụng). Khi bị đợt EDoS 6 giờ, cấu hình không trần bật vọt lên <code>43</code> node, đòi <code>516</code> kết nối DB (gấp 6 lần giới hạn thật ⇒ sập sạch CSDL) và đốt hoá đơn gấp <code>6 lần</code> cho một trang web đang chết cứng!</li>
<li><strong>Khoá trần + Chặn biên giữ sống phần lõi:</strong> Với <code>maxInstances = 7</code> kèm giới hạn tần suất ở biên, kết nối DB giữ an toàn ở <code>84 &lt;= 85</code>, hoá đơn đợt bot bị khoá gọn ở <code>$3,36</code> thay vì <code>$20,64</code> (và <code>$13,44</code> thay vì <code>$55,68</code> nếu dính bug vòng lặp thử lại 24h), trong khi người dùng thật vẫn được phục vụ còn phần dư bỏ tải sạch bằng <code>503</code>. (Ở Bài thực hành 3 bạn sẽ bật PgBouncer và thấy cầu chì chặt nhất lập tức chuyển từ PostgreSQL sang ngân sách tháng!)</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>maxInstances = 100</code> cho “yên tâm” mà quên kiểm kết nối CSDL lẫn cảnh báo hoá đơn.</strong> Nâng <code>maxInstances</code> mù quáng chỉ tạo cảm giác an toàn giả. Nếu PostgreSQL, bộ nhớ Redis hay hạn mức API đối tác chỉ chịu nổi 10 node app, việc để autoscaler đẻ thêm node 11 tới 40 không cứu được thêm người dùng nào — nó chỉ đẩy vụ sập tới nhanh hơn trong khi nhân hoá đơn cloud lên nhiều lần. Mỗi khi muốn tăng <code>maxInstances</code>, bạn bắt buộc phải chứng minh các tầng phía sau chịu được trần mới đó.</p></div>

<h3>4. Tăng máy trước giờ mở bán thay vì chờ tự co giãn</h3>

<p>Hãy liên tưởng cảnh mở cổng sân vận động lúc 0 giờ — hay giờ flash sale 11/11 trên Shopee, hay đúng 08:00:00 ngày mở đăng ký phòng lab của LabFlow. Mười nghìn sinh viên không lác đác đi vào trong 30 phút; họ ngồi sẵn từ 07:59:59, đặt tay lên nút bấm và cùng nhấn trong một bức tường 5 giây (nhớ lại <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a> Demo 3: đỉnh của đỉnh 10 giây nhảy vọt <code>946,7×</code> so với trung bình ngày!). Không một giám đốc sân vận động nào đợi khán giả chen sập cổng rồi mới gọi điện bảo nhân viên soát vé từ nhà chạy ra.</p>

<p>Toàn bộ quy tắc phân biệt giữa tự co giãn phản ứng, tự co giãn dự báo và tăng máy theo lịch thu gọn vào nhịp tăng tải so với thời gian khởi động:</p>
<ul>
<li><strong>Tự co giãn phản ứng CHỈ chạy được khi <code>T_tang_tai &gt; T_khoi_dong</code>:</strong> Đỉnh tải tự nhiên — người đi làm mở app dần từ 07:30 tới 09:00, hay một bài viết lan truyền trong 45 phút — tăng chậm hơn thời gian khởi động 1–3 phút, nên autoscaler bám theo mượt mà.</li>
<li><strong>Tự co giãn dự báo (Predictive scaling) xử lý các làn sóng lặp lại theo chu kỳ:</strong> Các công cụ cloud như AWS Auto Scaling Predictive Scaling học đường cong lưu lượng từ lịch sử quá khứ (ví dụ nhịp sinh viên vào lớp 08:00 thứ Hai–thứ Sáu của LabFlow hay làn sóng học bài 20:00 mỗi tối) rồi tự bật máy đón đầu trước khi tải leo dốc — không cần kỹ sư phải tự viết và bảo trì hàng chục lịch cron thủ công. Giới hạn cốt lõi nằm ở chính lịch sử: mô hình dự báo <em>không thể</em> đoán trước các cú sốc một lần chưa từng xảy ra tuần trước (flash sale 11/11 mới tinh, chương trình quảng cáo bất ngờ hay ngày đầu tiên mở đăng ký học kỳ).</li>
<li><strong>Tăng máy trước theo lịch là BẮT BUỘC khi <code>T_tang_tai &lt; T_khoi_dong</code> ở sự kiện biết trước:</strong> Flash sale, mở bán vé concert hay giờ mở đăng ký LabFlow nhảy bậc thang <code>5×–20×</code> chỉ trong <em>vài giây</em>. Trong suốt cửa sổ phát hiện + khởi động + readiness, cụm máy nền ít ỏi bị đè bẹp, người dùng gặp timeout liền bấm F5 liên tục (tạo bão thử lại — <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Bài 3.1</a>), và khi máy mới cuối cùng cũng lên được thì SLO và ngân sách lỗi đã vỡ tan.</li>
</ul>

<table>
<thead>
<tr><th>Kiểu co giãn</th><th>Dựa vào đâu để quyết định</th><th>Phù hợp nhất với</th><th>Điểm gãy (khi nào thua)</th></tr>
</thead>
<tbody>
<tr><td><strong>Phản ứng (Reactive)</strong></td><td>Chỉ số trực tiếp (<code>in-flight</code>, hàng đợi, <code>p99</code>)</td><td>Tải tăng tự nhiên với <code>T_tang_tai &gt; T_khoi_dong</code> và làm lưới đỡ dự phòng</td><td>Cú nhảy bậc thang nhanh hơn thời gian khởi động</td></tr>
<tr><td><strong>Dự báo (Predictive)</strong></td><td>Dự phóng từ đường cong tải lịch sử ngày/tuần</td><td>Nhịp tải lặp lại đều đặn (giờ vào lớp ngày thường, đỉnh buổi tối)</td><td>Sự kiện đột biến một lần không có trong dữ liệu tuần trước</td></tr>
<tr><td><strong>Theo lịch (Scheduled pre-scaling)</strong></td><td>Lịch cố định + script làm nóng cache trước giờ G</td><td>Sự kiện biết trước nhảy bậc thang (flash sale, mở đăng ký, mở bán vé)</td><td>Cần quy trình đồng bộ lịch và bắt buộc đi kèm lịch hạ máy</td></tr>
</tbody>
</table>

<p>Ngay cả những sự kiện biết lịch từ nhiều tháng trước vẫn có thể quá tải nếu nhu cầu vượt năng lực chuẩn bị — như đã xảy ra ở <strong>đợt bán trước vé tour Taylor Swift Eras Tour của Ticketmaster ngày 15/11/2022</strong> (ta giữ nhận định định tính ở đây; phân tích kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Bài 3.1</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Bài 12.5</a>). Vì vậy, các đội vận hành lớn luôn kết hợp <strong>năm mốc thời gian</strong> quanh mọi sự kiện đã biết lịch:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">T − 60 phút</span><span class="lz-t">Đóng băng deploy &amp; soát sức khoẻ</span><span class="lz-d">Ngừng mọi thay đổi mã/cấu hình không khẩn cấp, kiểm lại phương án lùi bản, bảng theo dõi và công tắc tắt tính năng.</span></div>
<div class="lz-step"><span class="lz-k">T − 30 phút</span><span class="lz-t">Tăng máy theo lịch (Pre-scale)</span><span class="lz-d">Nâng <code>minInstances</code> lên mức Kế hoạch / Bão từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a> và xác nhận toàn bộ máy mới đã qua <code>/ready</code>.</span></div>
<div class="lz-step"><span class="lz-k">T − 10 phút</span><span class="lz-t">Làm nóng cache &amp; pool (Pre-warm)</span><span class="lz-d">Nạp sẵn khoá nóng vào Redis (danh sách phòng, suất mở đăng ký, sản phẩm sale), làm nóng pool DB/CDN và bắn vài request dò.</span></div>
<div class="lz-step"><span class="lz-k">T = 00:00</span><span class="lz-t">Mở cổng + lưới tự co giãn</span><span class="lz-d">Cụm máy đã làm nóng hứng trọn bức tường mở cổng ở mức ~55–65% tải. Vẫn giữ tự co giãn phản ứng lên tới <code>maxInstances</code> + bỏ tải <code>503</code> phòng khi tải vượt dự báo!</span></div>
<div class="lz-step"><span class="lz-k">T + 60 phút</span><span class="lz-t">Hạ máy từng nấc (Step-down)</span><span class="lz-d">Hạ <code>minInstances</code> từ từ (vd 5 → 3 → 2) khi đỉnh đã qua, có rút cạn kết nối để không cắt ngang phiên đặt phòng nào.</span></div>
</div>

<h4>Demo 4 — Giờ G 08:00:00 trên cụm HTTP + Redis thật: Phản ứng vs. Tăng trước cache lạnh vs. Tăng trước + Làm nóng Redis</h4>
<p>Chạy <code>chay/vhl-2-3-autoscale/04-tang-may-truoc-su-kien.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a> và gói <code>ioredis</code> trong phòng lab). Chương trình tự bật một <code>redis-server</code> thật tạm thời ở <code>127.0.0.1:19829</code> cùng Load Balancer <code>127.0.0.1:19820</code> đứng trước các backend thật (trần lý thuyết <code>~114 req/s</code> mỗi node khi trúng Redis). Đúng 08:00:00, lưu lượng mở Poisson nhảy bậc thang <strong>9 lần</strong> trong 1 giây — từ <code>40 req/s</code> lên thẳng <code>360 req/s</code> (bằng <code>158%</code> trần của 2 node nền, và <code>63%</code> trần của 5 node tăng trước) — với SLO <code>p99 &lt;= 100 ms</code> và <code>SLI &gt;= 99%</code>. So sánh trực tiếp cả ba chiến lược:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-3-autoscale/04-tang-may-truoc-su-kien.mjs (nhanh doc Redis ben trong moi node)</span>
const cached = await redisClient.get(CACHE_KEY);
let delayMs = WARM_SERVICE_MS; <span class="tok-comment">// 35ms khi trung cache Redis HIT</span>
if (cached) {
  cacheHits++;
} else {
  cacheMisses++;
  <span class="tok-comment">// Cache lanh MISS: cac request dong thoi dap xuong DB cham (+125ms) truoc khi kip nap lai Redis</span>
  delayMs = WARM_SERVICE_MS + COLD_DB_PENALTY_MS;
  setTimeout(() =&gt; {
    if (!closed) {
      redisClient.set(CACHE_KEY, JSON.stringify({ rooms: 12, open: true }), 'EX', 60).catch(() =&gt; {});
    }
  }, COLD_DB_PENALTY_MS);
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-3-autoscale/04-tang-may-truoc-su-kien.mjs</code></pre>

<p>Kết quả một lần chạy thật đo trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2 — độ trễ cụ thể dao động nhẹ mỗi lần chạy, nhưng thứ hạng giữa 3 chiến lược luôn giữ nguyên):</p>

<div class="out">=== DEMO 4: TANG MAY TRUOC SU KIEN (PRE-SCALING + PRE-WARMING REDIS) VS CHO TU CO GIAN ===
Cum node:http (127.0.0.1:19820) + Redis that (127.0.0.1:19829) | 1 node ~114 req/s | Buoc nhay 08:00:00: 40 -&gt; 360 req/s (9x)

--- CHIEN LUOC A: Chi tu co gian phan ung (2 -&gt; 5 node, warm-up 2000ms) ---
2 giay DAU gio G (08:00:00..02): OK=168/701 (SLI 24.0%) | p99=350.0ms
Ca dot mo cong (3.6s, 360/s): OK=495/1299 (SLI 38.1%) | TimeO=804 | p99=350.0ms | Redis HIT=1232 / MISS=0
Ket luan (SLO p99 &lt;= 100ms, SLI &gt;= 99%): VO SLO LUC MO CONG

--- CHIEN LUOC B: Tang truoc 5 node NHUNG quen lam nong cache Redis (cold cache) ---
2 giay DAU gio G (08:00:00..02): OK=701/701 (SLI 100.0%) | p99=161.5ms
Ca dot mo cong (3.6s, 360/s): OK=1299/1299 (SLI 100.0%) | TimeO=0 | p99=161.0ms | Redis HIT=1305 / MISS=25
Ket luan (SLO p99 &lt;= 100ms, SLI &gt;= 99%): VO SLO LUC MO CONG

--- CHIEN LUOC C: Tang truoc 5 node + Lam nong cache Redis truoc gio G ---
2 giay DAU gio G (08:00:00..02): OK=701/701 (SLI 100.0%) | p99=41.4ms
Ca dot mo cong (3.6s, 360/s): OK=1299/1299 (SLI 100.0%) | TimeO=0 | p99=42.5ms | Redis HIT=1330 / MISS=0
Ket luan (SLO p99 &lt;= 100ms, SLI &gt;= 99%): SONG SOT MUOT NGAY TU GIAY DAU</div>

<p>Đặt ba chiến lược cạnh nhau — bảng đo này chấm dứt mọi tranh cãi trên giấy:</p>
<ul>
<li><strong>Chiến lược A (Chỉ chờ tự co giãn phản ứng):</strong> Vỡ trận ngay trong 2 giây quan trọng nhất của ngày mở cổng. Dù Redis đã nóng sẵn, 2 node nền vẫn bị đè bởi <code>360 req/s</code> trong suốt <code>2.000 ms</code> chờ 3 node mới khởi động: <strong><code>SLI = 24,0%</code></strong> ở 2 giây đầu (<code>168/701</code>) và tổng cộng <strong><code>804</code> request chết timeout</strong>!</li>
<li><strong>Chiến lược B (Tăng trước 5 node, NHƯNG cache Redis lạnh):</strong> Tăng máy trước giúp không rơi một timeout nào (<code>1.299/1.299 OK</code>), <em>nhưng vẫn vỡ SLO độ trễ!</em> Đúng 08:00:00, <code>25</code> request đồng loạt trượt khoá Redis trống và giẫm đạp xuống nhánh DB chậm, kéo <code>p99</code> vọt lên <strong><code>161,5 ms</code></strong> (vượt xa ngưỡng SLO <code>100 ms</code>).</li>
<li><strong>Chiến lược C (Tăng trước 5 node + Làm nóng Redis trước giờ G):</strong> Ngay từ mili-giây đầu tiên, cả 5 node đều trúng cache nóng (<code>1.330 HIT / 0 MISS</code>), giữ vững <strong><code>SLI = 100,0%</code></strong> và <strong><code>p99 = 41,4 ms</code></strong> suốt cả đợt mở cổng!</li>
</ul>

<p>Trên AWS, bạn hẹn sẵn cả giờ tăng trước lẫn giờ hạ lại bằng Auto Scaling Scheduled Actions để không ai quên hạ máy sau sự kiện (đoạn lệnh AWS CLI này không chạy trong bài — cần tài khoản AWS thật; hành vi tăng trước tương đương đã chạy ở Demo 4 Chiến lược C phía trên):</p>

<pre><code class="language-bash"><span class="tok-comment"># Cu phap AWS CLI tham khao — can tai khoan AWS; tuong duong Demo 4 Chien luoc C</span>
<span class="tok-comment"># 1) Tang may truoc 30 phut truoc gio mo dang ky LabFlow (07:30 gio VN = 00:30 UTC)</span>
aws autoscaling put-scheduled-update-group-action &#92;
  --auto-scaling-group-name labflow-api-asg &#92;
  --scheduled-action-name prescale-registration-open &#92;
  --start-time "2026-09-01T00:30:00Z" &#92;
  --min-size 5 --desired-capacity 5 --max-size 7

<span class="tok-comment"># 2) Hen lich tu dong ha may sau 2 gio (PHAI kem --desired-capacity 2 de desired khong mac ket o 5;</span>
<span class="tok-comment">#    neu luc do tai du am van cao, chinh sach co gian dong van se giu/tang may len toi --max-size 7)</span>
aws autoscaling put-scheduled-update-group-action &#92;
  --auto-scaling-group-name labflow-api-asg &#92;
  --scheduled-action-name scaledown-after-peak &#92;
  --start-time "2026-09-01T02:30:00Z" &#92;
  --min-size 2 --desired-capacity 2 --max-size 7</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tăng máy app trước giờ G nhưng quên làm nóng cache/pool, quên làm nóng Load Balancer, hoặc quên lịch hạ máy sau sự kiện.</strong> Ba sai lầm hay phá hỏng kế hoạch pre-scale: (1) để Redis/CDN trống trơn khiến 5 máy app khoẻ mạnh cùng lúc giẫm đạp PostgreSQL lúc 08:00:00 (Demo 4 Chiến lược B), (2) quên rằng Load Balancer của cloud cũng tự co giãn bên trong và cần được làm nóng trước đợt đỉnh cực lớn, và (3) tăng tay <code>minInstances</code> trước ngày sale (chẳng hạn từ <code>2</code> lên <code>5</code> như lệnh ngay trên) rồi quên hạ cả <code>min</code> lẫn <code>desired</code> sau đó — âm thầm trả gấp <strong>2,5 lần</strong> chi phí máy chủ nền suốt phần còn lại của tháng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>). Luôn tạo cặp lịch tăng máy VÀ lịch hạ máy trong cùng một thay đổi!</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bảng soát chính sách Autoscaling trong Production Readiness Review:</strong> Không dịch vụ nào được lên production với cấu hình mặc định “CPU 70%, max 100”. Mọi đội đều phải ghi rõ: (1) tín hiệu chính khớp loại tải (CPU vs. in-flight vs. tuổi hàng đợi), (2) thời gian khởi động đo thật từ lúc kích hoạt tới request xanh đầu tiên, (3) <code>min = N+1</code> và <code>max = min(cầu chì DB, cầu chì ngân sách)</code>, và (4) cooldown bất đối xứng khi giảm máy.</li>
<li><strong>Ảnh nhẹ bất biến &amp; Warm pool để ép nhỏ <code>T_warmup</code>:</strong> Các đội sản phẩm đóng gói sẵn phụ thuộc vào ảnh Docker gọn hoặc golden AMI, duy trì cụm máy chờ ấm cho các dịch vụ nhạy độ trễ, và theo dõi <em>time-to-ready</em> (thời gian sẵn sàng) như một chỉ số nền tảng.</li>
<li><strong>Lịch sự kiện đồng bộ giữa Kinh doanh / Đào tạo và SRE:</strong> Mọi chiến dịch flash sale hay ngày mở đăng ký dự kiến vượt xa đỉnh thường đều được đưa lên lịch chung đủ sớm trước ngày chạy (thường từ vài ngày đến một–hai tuần tuỳ quy mô, nhất là khi cần xin nâng hạn mức cloud hoặc diễn tập tải) để đội vận hành đặt lịch pre-scale, viết script làm nóng cache và kiểm hạn mức tầng dưới (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">Bài 3.6</a>).</li>
<li><strong>Diễn tập tăng máy và hạ máy TRƯỚC ngày cao điểm:</strong> Đội vận hành chủ động chạy thử scale-out và scale-in trên staging (và cửa sổ kiểm soát trên production) để chắc chắn máy mới lấy được bí mật hợp lệ, nối PgBouncer sạch, qua <code>/ready</code> đúng hạn và rút cạn request khi nhận <code>SIGTERM</code> mà không bắn lỗi <code>502</code> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a>).</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống — 08:01 sáng ngày mở đăng ký LabFlow:</strong> Đội quên đặt lịch tăng trước từ <code>2</code> lên <code>5</code> node, còn bộ tự co giãn vẫn đang cài <code>CPU &gt;= 70%</code>. Tải nhảy vọt lên <code>300 req/s</code>; CPU đứng im ở <code>28%</code> trong khi <code>p99</code> chạm tường timeout <code>350 ms</code>, hàng đợi phình nổ và sinh viên bắt đầu bấm F5 điên cuồng. Tệ hơn, một bạn hoảng quá gõ tay nâng số máy lên <code>12</code>, làm PostgreSQL (<code>max_connections = 100</code>, <code>pool = 12/node</code>) lập tức từ chối kết nối mới. Thứ tự hành động chuẩn:</p>
<ol>
<li><strong>Cầm máu ngay từ cửa (phút 0–1):</strong> Xác nhận giới hạn tần suất ở biên (theo IP/tài khoản) và cơ chế bỏ tải sớm <code>503 + Retry-After</code> đang bật để 2 node đang sống ngừng ngộp trong đống request đã timeout và tiếp tục giữ sống luồng đặt phòng lõi (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>).</li>
<li><strong>Làm nóng khoá Redis TRƯỚC khi thêm máy app mới (phút 1–2):</strong> Chạy ngay script nạp sẵn danh sách phòng/suất mở vào Redis (và xác nhận tỉ lệ hit Redis &gt; 95%) <em>trước khi</em> tăng thêm node. Làm bước này trước giúp tránh lặp lại đúng lỗi Chiến lược B ở Demo 4 — nơi các node mới vừa qua <code>/ready</code> đã lao vào giẫm đạp PostgreSQL vì cache còn lạnh.</li>
<li><strong>Vượt mặt bộ co giãn mù bằng thao tác tay — NHƯNG tôn trọng cầu chì DB (phút 2–3):</strong> KHÔNG bấm bừa lên 12 máy! Tính ngay cầu chì PostgreSQL (<code>floor(85 / 12) = 7</code>) và đặt tay <code>desired = 6</code> (chừa biên dưới 7) để các máy mới bật lên sống thật trên nền Redis đã nóng sẵn thay vì chết vì <code>too many clients already</code>.</li>
<li><strong>Gạt công tắc tắt các nhánh Tier-2 phụ trợ khi nới dần van tải (phút 3–4):</strong> Tắt ngay thống kê, xuất CSV và trợ lý AI để trả lại kết nối DB và khe xử lý cho luồng đăng ký lõi trong lúc nới dần giới hạn biên.</li>
<li><strong>Sửa dứt điểm sau sự cố:</strong> Thay tín hiệu CPU mù bằng <code>in-flight/node</code> + <code>p99</code>, khoá cứng <code>maxInstances = 7</code> (hoặc dựng PgBouncer trước khi nâng <code>max</code> — thêm <code>?pgbouncer=true</code> khi PgBouncer cũ hơn 1.21 hoặc chưa bật <code>max_prepared_statements &gt; 0</code>; nếu từ 1.21 và đã bật thì Prisma khuyên không đặt cờ này; với managed pooler thì làm theo tài liệu của nhà cung cấp; đồng thời tách <code>DIRECT_URL</code> cho migration), và biến lịch tăng/hạ máy ngày mở đăng ký thành cấu hình Scheduled Action quản lý bằng mã (nhớ kèm <code>--desired-capacity 2</code> ở lệnh hạ máy).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] “Nhóm em đã bật AWS Auto Scaling ngưỡng CPU &gt;= 70% cho API Node.js + PostgreSQL, nhưng lúc đông khách API bị timeout hàng loạt mà chẳng thấy bật thêm máy nào. Vì sao?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Vì API Node.js gọi PostgreSQL thường là tác vụ nặng I/O (I/O-bound), không phải nặng CPU. Khi pool DB bão hoà và request xếp hàng dày đặc, CPU vẫn thấp (vd <code>15–30%</code> như mô phỏng nút thắt I/O ở Demo 1 Chính sách A), nên ngưỡng 70% CPU không bao giờ kích hoạt. Phải co giãn theo <strong>số request đang xử lý (in-flight)</strong> hoặc <strong>độ dài hàng đợi / p99</strong>.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Thế hạ thẳng ngưỡng CPU xuống 25% có giải quyết được không?” (Trả lời: Không bền vững — như Thực hành 1 chứng minh, chỉ cần truy vấn DB chậm gấp đôi là thông lượng mỗi node giảm và CPU tụt sâu hơn nữa xuống ~18%, khiến cả ngưỡng 25% cũng mù; trong khi lúc vắng một nhịp dọn rác GC nhẹ lại gây bật máy giả.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đổ lỗi cho CloudWatch chậm mà không phân biệt được nút thắt CPU-bound với I/O-bound.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 năm] “Cụm máy cứ thêm 1 server, hai phút sau lại tắt, rồi hai phút sau lại thêm suốt cả buổi chiều. Đó là hiện tượng gì và sửa thế nào?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Đó là hiện tượng <strong>dao động bật–tắt (flapping / thrashing)</strong> do đặt ngưỡng tăng và ngưỡng giảm quá sát nhau, lại thiếu thời gian nghỉ (cooldown). Khi thêm máy, tải trung bình rơi ngay xuống dưới ngưỡng giảm nên máy vừa lên đã bị tắt. Cách sửa: dùng <strong>trễ ngưỡng bất đối xứng (hysteresis)</strong> (vd tăng ở <code>&gt;= 75%</code>, chỉ giảm khi <code>&lt;= 40–45%</code>), <strong>cửa sổ ổn định giảm máy 5–10 phút</strong>, và luôn rút cạn kết nối êm ái trước khi tắt.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Tại sao tăng máy thì cần nhanh còn giảm máy lại cố tình làm chậm?” (Trả lời: Tăng chậm làm vỡ SLO và mất khách ngay lập tức; giảm chậm thêm 5 phút chỉ tốn vài xu nhưng bảo vệ cache, tránh rơi kết nối và hứng sẵn đợt sóng phụ kế tiếp.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đặt cooldown 10 phút giống nhau cho cả tăng lẫn giảm (làm pha tăng máy chậm chết người khi có đỉnh).</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 năm] “Phòng kinh doanh báo 0 giờ tối mai mở flash sale tải gấp 10 lần. Mình có nên để Kubernetes HPA / AWS Auto Scaling tự lo không?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Không — tự co giãn phản ứng chắc chắn thua về mặt toán học mỗi khi thời gian tăng tải ngắn hơn tổng thời gian khởi động (<code>T_tang_tai &lt; T_khoi_dong</code>). Trong 1–4 phút phát hiện, kéo ảnh, boot và readiness, cụm máy nền đã sụp (Demo 4 Chiến lược A tụt còn <code>24%</code> SLI ở 2 giây đầu). Phải <strong>tăng máy trước theo lịch</strong> (vd T−30 phút), <strong>làm nóng sẵn Redis/CDN</strong> (tránh cú giẫm đạp cache lạnh ở Chiến lược B), vẫn giữ autoscaling bật làm lưới dự phòng lên tới <code>maxInstances</code>, và hẹn sẵn lịch hạ máy sau sự kiện.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Đã tăng sẵn 5 máy trước 30 phút rồi mà vì sao Chiến lược B vẫn vỡ SLO độ trễ?” (Trả lời: Vì cache Redis/nội bộ còn trống; loạt request mở cổng cùng trượt cache một lúc và giẫm đạp xuống PostgreSQL.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Tin tuyệt đối vào tự co giãn cho sự kiện biết lịch, hoặc tăng sẵn app container mà quên làm nóng cache và quên kiểm trần DB.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ năm] “Bạn tính <code>maxInstances</code> cho một API hướng khách hàng như thế nào để tự co giãn không làm sập PostgreSQL mà cũng không để tấn công EDoS đốt sạch ngân sách?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Đặt <code>maxInstances</code> bằng giá trị nhỏ nhất của mọi cầu chì hạ nguồn và tài chính: <code>min(max_by_db, max_by_budget, max_by_downstream_quotas)</code>. Phía PostgreSQL, lấy <code>max_connections</code> trừ <code>3</code> khe <code>superuser_reserved_connections</code> và phần cho cron/migration/worker rồi chia cho số kết nối thực tế mỗi node (thêm PgBouncer transaction pooling nếu cầu chì DB quá chật). Kết hợp trần cứng đó với giới hạn tần suất/WAF ở biên để chặn bot phá cache EDoS, cảnh báo bất thường hoá đơn và bỏ tải nhanh <code>503</code> khi chạm trần để người dùng thật vẫn đi qua được.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Nếu giờ cao điểm cần 20 node app mà PostgreSQL nối thẳng chỉ chịu nổi 7 node thì làm gì?” (Trả lời: Tuyệt đối không nâng <code>maxInstances</code> lên 20 trước — phải dựng PgBouncer, chuyển đọc sang Redis/bản sao đọc, đo lại CPU/IOPS của DB dưới tải, rồi mới mở rộng trần.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đặt <code>maxInstances</code> thật cao cho đỡ phải nghĩ mà quên tính bể kết nối DB hoặc không đặt lớp chặn biên trước chi tiêu co giãn.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Chứng minh “hạ ngưỡng CPU xuống 25%” vẫn chết khi DB chậm đi (Demo 1):</strong> Chạy <code>IO_WAIT_MS=75 CPU_TARGET_PCT=25 node chay/vhl-2-3-autoscale/01-tin-hieu-cpu-vs-hang-doi.mjs</code> (Node 22+, không cần gói ngoài). Quan sát CPU mô phỏng (<code>CPU_sim</code>) của Chính sách A tụt sâu hơn nữa xuống chỉ còn <code>~18%</code> (vì DB chậm làm giảm thông lượng xử lý), khiến ngay cả ngưỡng 25% CPU cũng kích hoạt <code>0</code> lần tăng máy và SLI đo thật sập xuống dưới <code>10%</code> — trong khi Chính sách B (in-flight + p99) lập tức tăng lên kịch trần <code>5</code> node và kéo SLI lên trên <code>70%</code>!</li>
<li><strong>Kéo thời gian khởi động lạnh lâu hơn nữa (Demo 2):</strong> Chạy <code>SLOW_WARMUP_MS=3400 node chay/vhl-2-3-autoscale/02-thoi-gian-khoi-dong-va-dao-dong.mjs</code>. Xác nhận chỉ cần tăng thêm 800 ms khởi động lạnh, SLI của nhánh Cold boot rớt từ <code>56,6%</code> xuống dưới <code>48%</code> (với hơn <code>550</code> timeout và <code>p50 = 350 ms</code>), trong khi nhánh warm pool vẫn giữ vững <code>100,0%</code> SLI.</li>
<li><strong>Thấy cầu chì chặt nhất đảo từ PostgreSQL sang Ngân sách khi bật PgBouncer (Demo 3):</strong> Chạy <code>USE_PGBOUNCER=1 POOL_PER_NODE=12 MAX_MONTHLY_BUDGET=180 node chay/vhl-2-3-autoscale/03-tran-so-may-chi-phi-va-db.mjs</code>. Xác nhận PgBouncer nâng trần theo DB từ <code>7</code> lên <code>28</code> node, nên cầu chì ngân sách <code>$180/tháng</code> (<code>23</code> node) lập tức trở thành mốc quyết định <code>safeMaxInstances = min(28, 23) = 23</code> — và trong đợt bot 6 giờ, cấu hình có trần + chặn biên giữ kết nối DB ở <code>33</code> với hoá đơn <code>$5,28</code> thay vì làm nổ DB ở <code>129</code> kết nối.</li>
<li><strong>Ép đợt mở cổng mạnh hơn lên 440 req/s trên Redis thật (Demo 4):</strong> Chạy <code>BURST_RPS=440 PRE_SCALE_NODES=6 node chay/vhl-2-3-autoscale/04-tang-may-truoc-su-kien.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>). Xác nhận Chiến lược A tụt dưới <code>25%</code> SLI ở 2 giây đầu (tổng cộng hơn <code>900</code> timeout), Chiến lược B vẫn vỡ SLO <code>100 ms</code> (<code>p99 &gt; 150 ms</code> với hơn <code>20</code> lần trượt Redis), trong khi Chiến lược C với <code>6</code> node tăng trước + làm nóng Redis giữ vững <code>100,0%</code> SLI, <code>0</code> lần trượt Redis và <code>p99 &lt;= 55 ms</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn tự chạy đủ cả 4 biến thể trên máy mình và xác nhận: (1) Chính sách A giữ <code>Scale=0</code> với <code>SLI &lt; 10%</code> còn Chính sách B lên <code>5</code> node kéo <code>SLI &gt; 70%</code>; (2) nhánh Cold boot ở Bài 2 tụt dưới <code>48%</code> SLI; (3) Bài 3 đảo <code>safeMaxInstances</code> sang <code>23</code> (bị chặn bởi ngân sách) khi bật PgBouncer; và (4) Chiến lược C ở Bài 4 giữ <code>SLI 100,0%</code>, <code>0</code> Redis MISS và <code>p99 &lt;= 55 ms</code> dưới tải <code>440 req/s</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Scaling Signal (Tín hiệu co giãn)</span><span class="v">Chỉ số kích hoạt tăng/giảm máy (vd số request đang xử lý, độ dài hàng đợi, độ trễ p99, hoặc CPU% với tác vụ nặng tính toán).</span></div>
<div class="kv"><span class="k">Warm-up Time / Cold Start (Thời gian khởi động)</span><span class="v">Tổng độ trễ từ lúc tải tăng cho tới khi máy mới qua readiness và phục vụ hết tốc độ (phát hiện + cấp phát + khởi chạy + kiểm sức khoẻ + làm nóng).</span></div>
<div class="kv"><span class="k">Flapping / Thrashing (Dao động bật–tắt)</span><span class="v">Tình trạng cụm liên tục thêm rồi xoá máy quanh ngưỡng nhiễu, vừa tốn tiền vừa rơi kết nối và xoá sạch cache.</span></div>
<div class="kv"><span class="k">Hysteresis &amp; Cooldown (Trễ ngưỡng &amp; Thời gian nghỉ)</span><span class="v">Đặt khoảng trống rộng giữa ngưỡng tăng và ngưỡng giảm kèm thời gian chờ bắt buộc để tăng máy nhanh, giảm máy chậm.</span></div>
<div class="kv"><span class="k">Safety Fuse — maxInstances (Trần số máy an toàn)</span><span class="v">Giới hạn cứng đặt bằng <code>min(cầu chì DB, cầu chì ngân sách)</code> để tự co giãn không làm cạn <code>max_connections</code> hay cháy ví.</span></div>
<div class="kv"><span class="k">EDoS — Economic Denial of Sustainability (Tấn công đốt tiền)</span><span class="v">Khai thác tự co giãn không trần bằng lưu lượng phá cache hoặc bot để bơm phồng hoá đơn cloud thay vì đánh sập trang.</span></div>
<div class="kv"><span class="k">Scheduled &amp; Predictive Scaling (Tăng máy theo lịch &amp; Dự báo)</span><span class="v">Bật máy đón đầu nhu cầu — dùng dự báo lịch sử cho sóng tải lặp theo chu kỳ ngày/tuần (predictive) hoặc đặt lịch cố định cho sự kiện đột biến một lần (scheduled).</span></div>
<div class="kv"><span class="k">Pre-warming (Làm nóng trước)</span><span class="v">Nạp sẵn khoá nóng vào cache (Redis/CDN), làm nóng pool kết nối và nhánh JIT trước giờ G để tránh giẫm đạp xuống CSDL.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đừng mặc định co giãn theo CPU% cho API Node.js/Express nặng I/O: ở Demo 1, CPU mô phỏng (<code>CPU_sim</code>) đạt đỉnh <code>29,8%</code> trong khi hàng đợi HTTP đo thật phình lên <code>188</code> và <code>1.015</code> request chết timeout (<code>SLI = 24,6%</code>); đổi sang <strong>in-flight + p99</strong> cứu <code>SLI</code> lên <code>100,0%</code> với <code>0</code> timeout.</li>
<li>Luôn đo đủ <strong>5 chặng thời gian khởi động</strong> (phát hiện → cấp phát → khởi chạy → readiness → làm nóng): ở Demo 2 Phần A, kéo dài warm-up từ <code>350 ms</code> lên <code>2.600 ms</code> làm SLI rớt từ <code>100,0%</code> xuống <code>56,6%</code> (<code>451</code> timeout).</li>
<li>Giữ nguyên tắc <strong>tăng máy nhanh, giảm máy chậm</strong>: Demo 2 Phần B chứng minh ngưỡng sát + không cooldown gây <code>12</code> lần bật–tắt trong 16 phút, còn Hysteresis + Cooldown gom lại chỉ <code>1</code> lần tăng sạch sẽ.</li>
<li>Khoá <code>maxInstances = min(cầu chì kết nối DB, cầu chì ngân sách)</code> đi kèm chặn biên và bỏ tải <code>503</code>: Demo 3 cho thấy không đặt trần khi gặp bot sẽ làm nổ PostgreSQL (<code>516 &gt; 85</code> kết nối) và nhân hoá đơn lên 6 lần.</li>
<li>Với sự kiện tăng tải bậc thang biết trước (flash sale, ngày mở đăng ký LabFlow) nơi <code>T_tang_tai &lt; T_khoi_dong</code>, hãy <strong>tăng máy trước VÀ làm nóng cache trước</strong> (kèm lịch hạ máy tự động): ở Demo 4, chờ tự co giãn tụt còn <code>24,0%</code> SLI trong 2 giây đầu và tăng trước nhưng cache lạnh vẫn vỡ SLO ở <code>161,5 ms</code> p99, còn tăng trước + làm nóng Redis giữ vững <code>100,0%</code> SLI và <code>41,4 ms</code> p99 ngay từ giây 0.</li>
<li>Tiếp theo ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>, bạn sẽ quy đổi số máy này thành <strong>chi phí trên mỗi 1.000 người dùng</strong>, bóc trần các khoản hoá đơn ẩn (băng thông ra, log, sao lưu, bản sao CSDL) và biết chỗ nào được cắt mà không hạ độ tin cậy.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Load Balancing &amp; Handling Overload</span><span class="lc-sub">Tài liệu nền tảng của Google SRE về tín hiệu tải backend, chống quá tải và ngăn chết dây chuyền khi co giãn cụm máy.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Hướng dẫn chính thức về tự co giãn theo nhu cầu, tăng máy theo lịch và bảo vệ giới hạn các tầng hạ nguồn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Các bài phân tích chuyên sâu từ kỹ sư trưởng AWS về bỏ tải, ổn định tĩnh và tự động hoá cụm máy an toàn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Bản tóm tắt chính thức của AWS — Sự cố us-east-1 (07/12/2021)</span><span class="lc-sub">Nguồn chính thức cho thấy cách một hoạt động tự động tăng dung lượng kích hoạt hành vi bất thường ở client và làm nghẽn mạng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu <code>node:http</code>, agent kết nối, rút cạn server và đo chỉ số in-flight được dùng xuyên suốt 4 demo trong bài.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu bộ đệm Redis, đặt TTL làm nóng trước sự kiện và cấu trúc hàng đợi dùng làm tín hiệu co giãn worker.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Cost per user: unit economics, the hidden bills and cutting cost without cutting reliability|||2.4 — Chi phí trên mỗi người dùng: kinh tế đơn vị, hoá đơn ẩn và cắt chi phí mà không cắt độ tin cậy",
      slug: "vhl-2-4-chi-phi",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo và kiểm soát chi phí vận hành hằng ngày ở quy mô lớn: bóc tách năm khoản hoá đơn ẩn (băng thông ra, log, sao lưu/snapshot, bản sao CSDL, staging), tính chi phí trên 1.000 người dùng và bắt trôi chi phí bằng mã, áp dụng FinOps (gắn nhãn, ngân sách, cảnh báo bất thường) và chứng minh chỗ được cắt so với chỗ không được cắt trên cụm HTTP + Redis thật.",
      // tiêu đề Gemini đề xuất (chưa dùng): 2.4 — Cost per user: unit economics, hidden bills & cutting cost safely|||2.4 — Chi phí mỗi người dùng: kinh tế đơn vị, hoá đơn ẩn và cắt không hạ độ tin cậy
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Operational Unit Economics &amp; FinOps</span>
<h2>Cost per user: exposing hidden operational bills, tracking unit economics in code, and cutting spend without cutting reliability</h2>
<p class="lead">By the end of <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a> you could forecast LabFlow’s peaks, size headroom with <code>N+1</code>, and pre-scale ahead of registration day. Now comes the bill that lands on the finance desk thirty days later. Every extra replica, forgotten staging database, debug log line, unrotated snapshot, and uncompressed JSON response quietly multiplies your monthly spend — often exceeding the cost of your actual application servers. In this lesson you will dissect the hidden operational bills that grow behind compute; calculate <strong>cost per 1,000 active users</strong> and detect silent unit-cost drift in code; apply practical <strong>FinOps</strong> (mandatory tagging, orphan sweeps, and daily billing anomaly alerts); and prove live on a real <code>node:http</code> + Redis cluster why cutting reliability floors like <code>N+1</code> actually makes every <em>successful</em> request more expensive, while engineering efficiency slashes both cost and latency at once.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design — 1.3 Cost models: VPS, cloud and managed services</a> (and on storage/logs in <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1 — Zero egress on R2</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-5-luu-tru">Observability 2.5 — Retention and log storage cost</a>): you already compared VPS versus Cloud IaaS versus Managed Cloud on paper, learned Total Cost of Ownership (TCO) with engineer hours, contrasted S3 and R2 egress pricing, and explored LLM agentic token multipliers. This lesson does <strong>not</strong> repeat those design-stage comparisons. Instead, it shifts to the <strong>day-to-day operator’s seat</strong>: auditing the hidden bills of a running production fleet, tracking unit-cost regressions across months of operation, enforcing FinOps guardrails (tags, budgets, daily anomaly alerts), and drawing a hard line between safe cost cuts and untouchable reliability floors.</p></div>

<h3>1. What a running production bill actually contains: compute, egress, logs, backups, and database replicas</h3>

<p>Think of owning a delivery van for a small shop. When you first budget for the van, you stare at the monthly lease payment — just like a backend developer staring at the hourly price of an app server (<code>2 vCPU / 4 GB RAM = $0.08/hour</code>). Six months later, when you actually open the accounting folder, the lease is barely half the story: fuel burned idling in traffic, highway tolls, overnight parking, insurance, and the second backup van someone forgot to return after holiday rush are quietly eating the other half of your budget. Running production software behaves the exact same way.</p>

<p>In day-to-day operations, <strong>visible compute</strong> (your production API containers and primary database) is rarely what triggers a billing shock. Instead, five <strong>hidden operational bills</strong> quietly accumulate around your system while everything looks “green” on your uptime dashboard:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Hidden Bill 1 · Egress &amp; Cross-AZ Traffic</span><span class="lz-v">Uncompressed JSON API responses (e.g., 10–15 KB sent raw instead of gzipped), media still served from paid-egress cloud buckets instead of zero-egress R2 + CDN, and chatty app-to-DB/replica calls crossing Availability Zone boundaries (charged per GB in both directions on major clouds).</span></div>
<div class="lz-layer"><span class="lz-k">Hidden Bill 2 · Log Ingest &amp; Indexing</span><span class="lz-v">Managed log platforms typically bill primarily by <strong>GB ingested</strong>, not just GB stored (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">Observability 1.4</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-2-dung-luong-chi-phi">Logs 16.2</a>). A forgotten <code>DEBUG</code> flag, dumping request bodies/SQL plans, or logging every 15-second <code>/health</code> probe rapidly balloons ingest volume — in Demo 1 below, <code>DEBUG</code> + <code>/health</code> inflates the measured sample line size from <code>139 B</code> to <code>420 B</code>; combined with the script’s volume assumptions (4 lines/request in <code>DEBUG</code> mode vs. 1 line/request sampled at 15% of 200s after cleanup, which drives most of the drop), estimated monthly log ingest jumps from <code>0.8 GB</code> to <code>62.9 GB</code> (we go even deeper on observability cardinality in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-3-chi-phi-quan-sat">Lesson 9.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Hidden Bill 3 · Backups, Snapshots &amp; Orphan Disks</span><span class="lz-v">You MUST keep continuous WAL archiving and tested backups (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Lesson 6.2</a>). The hidden waste is <strong>snapshot graveyards</strong> (daily snapshots with no expiry lifecycle kept for 18 months) and <strong>unattached SSD volumes / static IPs</strong> left behind after deleting temporary test machines.</span></div>
<div class="lz-layer"><span class="lz-k">Hidden Bill 4 · Database Replicas &amp; Forgotten Pre-scale</span><span class="lz-v">Spinning up a second read replica to paper over a missing index, or raising <code>minInstances</code> from <code>2</code> to <code>5</code> for registration day (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>) and forgetting to scale back down, silently locks in 2&times;–2.5&times; compute cost all month.</span></div>
<div class="lz-layer"><span class="lz-k">Hidden Bill 5 · Always-On Non-Prod (Staging / Preview)</span><span class="lz-v">Running full staging and preview databases 730 hours/month when your engineering team only works ~50 hours/week (~220 hours/month) burns ~70% of non-production spend on empty offices at 3:00 AM and on weekends.</span></div>
</div>

<table>
<thead>
<tr><th>Cost category</th><th>Why it grows silently in operations</th><th>How to spot it fast</th><th>Safe operational fix (zero SLO loss)</th></tr>
</thead>
<tbody>
<tr><td><strong>App Compute</strong></td><td>Forgotten post-event <code>minInstances</code>; oversized VMs running at 10% utilization</td><td>Compare 30-day p95 utilization vs. provisioned capacity; check scheduled scale-down</td><td>Pair every pre-scale with scheduled step-down; right-size baseline nodes</td></tr>
<tr><td><strong>Egress &amp; Cross-AZ</strong></td><td>Disabled gzip/brotli on JSON APIs; media served from paid-egress origin; cross-AZ chatty queries</td><td>Measure average response bytes/req and CDN hit ratio; inspect cloud data-transfer line items</td><td>Enable gzip/brotli on nginx/CDN; move public media to R2 + CDN; keep read routing AZ-aware</td></tr>
<tr><td><strong>Logs &amp; Telemetry</strong></td><td><code>DEBUG</code> left on after a bug fix; <code>/health</code> logged every 15s; multi-line dumps per request</td><td>Measure GB ingested/day and top-5 log producers by service/route</td><td>Drop <code>DEBUG</code> in prod; suppress 200 <code>/health</code> logs; 1 compact JSON line/req + sample 200s</td></tr>
<tr><td><strong>Backups &amp; Disks</strong></td><td>Manual snapshots before migrations never deleted; unattached block disks from destroyed VMs</td><td>Weekly inventory script listing disks with <code>status=available</code> and snapshots older than policy</td><td>Enforce automated retention/lifecycle rules (e.g., 30d daily + WAL PITR); delete orphans</td></tr>
<tr><td><strong>Replicas &amp; Staging</strong></td><td>Extra read replica masking slow SQL; staging/dev clusters running 24/7</td><td>Check replica CPU/QPS and slow queries (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">Lesson 5.4</a>); check staging night traffic</td><td>Fix root SQL/index first before adding replicas; auto-stop staging nights &amp; weekends</td></tr>
<tr><td><strong>PostgreSQL WAL &amp; Bloat</strong></td><td>An abandoned replication slot from a dead replica prevents PostgreSQL from recycling WAL segments (filling disk and risking an outage); unrotated WAL archives and dead tuples from lagging autovacuum (bloat) inflate disk &amp; backup storage (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-5-bao-tri">Lesson 5.5</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Lesson 6.2</a>)</td><td>Query <code>pg_replication_slots</code> for <code>active = false</code> and retained WAL bytes; monitor <code>pg_wal</code> / archive growth and dead tuples in <code>pg_stat_user_tables</code></td><td>Drop an <code>active = false</code> slot (<code>pg_drop_replication_slot</code>) <strong>only after confirming with the slot owner that the consumer is permanently retired</strong> (a temporarily disconnected standby or logical consumer also shows <code>active = false</code>, and dropping it can force a standby rebuild or lose change data) &amp; set <code>max_slot_wal_keep_size</code>; tune <code>VACUUM</code>/autovacuum to reclaim dead tuples for in-table reuse (normally does not return disk space to the OS), run <code>REINDEX INDEX CONCURRENTLY</code> only for bloated indexes, and shrink bloated tables with <code>pg_repack</code> (or <code>VACUUM FULL</code>, which takes an <code>ACCESS EXCLUSIVE</code> lock — never during peak hours); expire old WAL archives while keeping all WAL segments from the oldest base backup still needed for your PITR window</td></tr>
</tbody>
</table>

<p><strong>Quick distinction — Standby (for failover) vs. Read Replica (for read scaling):</strong> You will see two separate database lines in Demo 1 and Section 4. On managed services like AWS RDS, a <strong>Multi-AZ standby</strong> is a passive failover copy in another Availability Zone that does <em>not</em> serve client read queries. Because LabFlow runs <strong>self-managed PostgreSQL</strong>, the direct equivalent is a <strong>synchronous or asynchronous streaming standby</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Lesson 5.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Lesson 5.2</a>) whose job is taking over if the primary dies. A <strong>Read Replica</strong>, by contrast, exists to offload read traffic (listings, reports, search) from the primary. Even though a self-managed PostgreSQL standby can technically accept read-only queries (<code>hot_standby</code>), production teams still budget the failover standby separately from extra read-scaling replicas so heavy reporting queries do not inflate replication lag or slow failover — and you should never spin up extra read replicas just to hide an unindexed query.</p>

<h4>Demo 1 — Measuring real compression ratios with <code>node:zlib</code> and exposing the 5 hidden bills</h4>
<p>Run <code>chay/vhl-2-4-chi-phi/01-hoa-don-an-van-hanh.mjs</code> on Node 22+ (no external packages). <strong>Part A</strong> builds a 40-room LabFlow <code>/api/v1/rooms</code> JSON response and 2,000 realistic access log lines, then measures exact byte reductions using Node’s built-in <code>node:zlib</code> (<code>gzipSync</code> and <code>brotliCompressSync</code>). <strong>Part B</strong> plugs those measured byte sizes into a 25,000-MAU LabFlow production fleet (40 million requests/month) using clearly labeled illustrative cloud prices, separating API gzip savings from moving static media to R2 and comparing an uncleaned production bill against the exact same fleet after safe operational hygiene — keeping <code>N+1</code> app nodes, PostgreSQL Multi-AZ / streaming standby, 1 read replica, Redis, and continuous WAL PITR 100% intact:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-4-chi-phi/01-hoa-don-an-van-hanh.mjs (real zlib measurement + bill breakdown)</span>
const rawApiBuf = Buffer.from(makeCatalogPayload(), 'utf8');
const gzApiBuf = zlib.gzipSync(rawApiBuf, { level: 6 });
const brApiBuf = zlib.brotliCompressSync(rawApiBuf);

const debugLogBuf = Buffer.from(makeLogLines(true, 2000), 'utf8');
const cleanLogBuf = Buffer.from(makeLogLines(false, 2000), 'utf8');
const cleanLogGz = zlib.gzipSync(cleanLogBuf, { level: 6 });

<span class="tok-comment">// Keep Primary + Standby + Redis + 1 Read Replica + WAL PITR untouched;</span>
<span class="tok-comment">// 2.4 is hourly-weighted avg (2 baseline N+1 nodes + peak autoscale) vs. stuck at 5.0 nodes all month.</span>
const effectiveAppNodes = cleanOrphans ? 2.4 : 5.0;
const snapshotGb = cleanOrphans ? 240 : 2800; <span class="tok-comment">// 30-day rolling vs. 18 months unrotated snapshots</span>
const orphanDiskGb = cleanOrphans ? 0 : 600;  <span class="tok-comment">// 3 unattached 200 GB SSD volumes</span></code></pre>

<pre><code class="language-bash">node chay/vhl-2-4-chi-phi/01-hoa-don-an-van-hanh.mjs</code></pre>

<p>Real deterministic output on the authoring machine (macOS arm64, Node 26.8.1 — payload and log compression sizes are measured live by <code>node:zlib</code>; USD rates are illustrative reference assumptions you should swap for your provider’s price sheet):</p>

<div class="out">=== DEMO 1: HOA DON AN TRONG VAN HANH PRODUCTION LABFLOW (25.000 MAU) ===
Luu y: Kich thuoc payload/log do that bang node:zlib; don gia USD la gia dinh minh hoa.

PHAN A: DO THAT TI LE NEN BANG NODE:ZLIB (TREN MAU DU LIEU LABFLOW)
- Payload /api/v1/rooms (40 phong): tho=11.40 KB (11675 B) | gzip=0.56 KB (576 B, giam 95.1%) | brotli=0.42 KB (giam 96.4%)
  (Luu y: 95-96% la can tren voi JSON tong hop lap cau truc; JSON production co nhieu text khac nhau thuong nen kem hon)
- Mau 2.000 dong log: DEBUG+health=820.3 KB (420 B/dong) vs SACH (bo /health)=203.6 KB (139 B/dong), gzip con 7.1 KB

PHAN B: SO SANH HOA DON THANG — MAC DINH CHUA DON vs SAU VE SINH VAN HANH (GIU NGUYEN N+1, STANDBY, PITR)
Hang muc                       | Chua don (USD) | Ti trong | Sau don sach | Ti trong | Tiet kiem
-------------------------------+----------------+----------+--------------+----------+----------
1. Compute App (TB 5-&gt;2.4n/h)  |       $ 292.00 |    24.8% |     $ 140.16 |    24.0% |  $ 151.84
2. DB Primary+Standby+Redis    |       $ 275.00 |    23.4% |     $ 275.00 |    47.1% |  $   0.00
3. DB Read Replica             |       $  95.00 |     8.1% |     $  95.00 |    16.3% |  $   0.00
4a. API Egress (gzip)+Cross-AZ |       $  25.37 |     2.2% |     $   4.57 |     0.8% |  $  20.80
4b. Media Egress (origin-&gt;R2)  |       $  85.50 |     7.3% |     $   0.00 |     0.0% |  $  85.50
5. Log (ingest + luu tru)      |       $  56.76 |     4.8% |     $   0.70 |     0.1% |  $  56.06
6. Backup/WAL/Snapshot/Dia rac |       $ 217.50 |    18.5% |     $  29.50 |     5.0% |  $ 188.00
7. Moi truong Staging/Preview  |       $ 130.00 |    11.0% |     $  39.18 |     6.7% |  $  90.82
TONG HOA DON THANG             |       $1177.13 |   100.0% |     $ 584.10 |   100.0% |  $ 593.03

=&gt; Truoc khi don: cac khoan AN (Replica + Egress + Log + Snapshot/Dia + Staging) chiem $610.13 (51.8% tong hoa don)!
=&gt; Tach rieng egress: API gzip 188.5 -&gt; 19.6 GB (-$15.20), Media sang R2 950.0 -&gt; 0.0 GB (-$85.50), Cross-AZ 420 -&gt; 140 GB (-$5.60).
=&gt; Rieng log ingest giam tu 62.9 GB -&gt; 0.8 GB/thang (-$56.06).
=&gt; Tiet kiem tong cong: $593.03/thang (-50.4%) MA KHONG CAT N+1, STANDBY HAY PITR (nho kiem headroom/N+1 sau khi ha pre-scale).</div>

<p>Read those lines twice — they explain why senior engineers always open the itemized billing breakdown before touching a single production server:</p>
<ul>
<li><strong>More than half the bill was hidden outside core compute + DB:</strong> Before cleanup, the five hidden lines (Read Replica, Egress + Cross-AZ, Logs, Snapshot/Orphan disks, and 24/7 Staging) totaled <strong><code>$610.13</code> — <code>51.8%</code></strong> of the entire <code>$1,177.13</code> bill.</li>
<li><strong>Separate API compression from moving media to R2 — and know compression limits:</strong> In Part A, the synthetic 40-room JSON shrank from <code>11.40 KB</code> (<code>11,675 B</code>) down to <strong><code>0.56 KB</code> (<code>576 B</code>) with gzip (<code>-95.1%</code>)</strong> and <strong><code>0.42 KB</code> with brotli (<code>-96.4%</code>)</strong>. Treat 95%–96% as an <strong>upper bound</strong> for repetitive catalog JSON sharing identical keys and descriptions; real production JSON with unique user-written text or random tokens typically compresses much less (and images/video are already compressed). In Part B, keeping the two levers separate shows where the <code>$106.30</code> egress saving actually came from: <strong>API gzip</strong> cut API egress from <code>188.5 → 19.6 GB</code> (<code>-$15.20</code>), <strong>Cross-AZ tuning</strong> saved <code>420 → 140 GB</code> (<code>-$5.60</code>), while <strong>moving <code>950 GB</code> of static media off paid origin to R2</strong> delivered the lion’s share at <strong><code>-$85.50</code></strong>!</li>
<li><strong>Operational hygiene halved the bill — while checking headroom and <code>N+1</code>:</strong> Note why Compute App reads <code>5.0 → 2.4</code>: <code>2.4</code> is NOT a fractional server, it is the <strong>monthly hourly-weighted average</strong> across 730 hours (<code>2</code> integer baseline <code>N+1</code> nodes during normal hours + autoscaling to 3–4 nodes during daily peaks), versus getting stuck at <code>5</code> integer nodes all month after forgetting to step down post-event pre-scale. Whenever you step down pre-scale, <strong>always re-verify measured headroom and <code>N+1</code> capacity from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a></strong> so normal peaks stay safely below the knee! Combined with trimming logs from 4 <code>DEBUG</code> lines/req + <code>/health</code> down to 1 line/req sampled at 15% (cutting estimated monthly ingest from <code>62.9</code> to <code>0.8 GB</code>), expiring 18-month snapshots and 3 orphan SSDs (<code>-$188.00</code>), and scheduling staging off at night (<code>-$90.82</code>), monthly spend dropped from <code>$1,177.13</code> to <strong><code>$584.10</code> (<code>-50.4%</code>)</strong> — with <strong><code>$0.00</code></strong> cut from Primary + Standby + Redis + Read Replica + continuous WAL PITR!</li>
</ul>

<p>To prevent snapshot and cold-log graveyards from ever growing back, automate expiration with an object-storage lifecycle policy instead of relying on manual cleanup (this reference JSON does not run in this lesson — it requires an S3/R2 bucket; the cost impact was just computed in Demo 1 above):</p>

<pre><code class="language-json"><span class="tok-comment">// s3-r2-lifecycle-policy.json (reference syntax — requires S3/R2 bucket; impact modeled in Demo 1)</span>
{
  "Rules": [
    {
      "ID": "expire-cold-logs-after-90d",
      "Filter": { "Prefix": "logs/" },
      "Status": "Enabled",
      "Expiration": { "Days": 90 }
    },
    {
      "ID": "expire-temp-uploads-after-7d",
      "Filter": { "Prefix": "tmp-uploads/" },
      "Status": "Enabled",
      "Expiration": { "Days": 7 },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 2 }
    },
    {
      "ID": "expire-old-db-basebackups-after-35d",
      "Filter": { "Prefix": "pg-backups/daily/" },
      "Status": "Enabled",
      "Expiration": { "Days": 35 }
    }
  ]
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — hunting for $15 savings on your production database while leaving $400 of forgotten snapshots, orphan disks, and post-event pre-scale running silently.</strong> Also notice <code>AbortIncompleteMultipartUpload</code> in the lifecycle rule above: when a client browser crashes mid-upload of a 2 GB video, the partial chunks stay hidden in your object bucket and continue billing storage forever unless you configure an automatic abort rule! Always audit non-compute line items and forgotten scaling floors before shrinking any <strong>Tier-0</strong> (mission-critical core systems whose outage immediately stops users, such as login and lab booking) production machine.</p></div>

<h3>2. Cost per 1,000 users in code: operational unit economics and catching silent cost drift</h3>

<p>Suppose your campus bakery’s monthly flour and electricity bill jumps from 20 million VND to 28 million VND (<code>+40%</code>). Should the owner panic or celebrate? You literally <strong>cannot answer</strong> from the total bill alone! If cake orders jumped <code>+60%</code> and cost per cake <em>fell</em> from 10,000 VND to 8,750 VND, that <code>+40%</code> bill is a sign of a thriving business. If cake orders stayed flat and cost per cake jumped to 14,000 VND because someone left an oven running empty all night, you have a leak.</p>

<p>In large-system operations, watching only the raw monthly dollar total makes you blind to the difference between <strong>healthy growth</strong> and <strong>silent efficiency regression (cost drift)</strong>. Before looking at the formulas, pin down three business terms you will see in every FinOps review: <strong>MAU (Monthly Active Users)</strong> is the count of unique users active at least once in 30 days; <strong>ARPU (Average Revenue Per User)</strong> is monthly revenue divided by MAU; and <strong>Gross Margin %</strong> is <code>(Revenue − Infra) / Revenue × 100%</code> (the share of revenue left after paying infrastructure). Because LabFlow is a free university app with no student subscription fee, Demo 2 uses a <strong>hypothetical equivalent revenue</strong> of <code>$0.12/MAU/month</code> (illustrative internal budget value per active student) solely to show how margin math behaves — the <strong>primary metric to focus on</strong> in this lesson is <strong><code>$/1,000 MAU</code></strong> (and <code>$/1,000 bookings</code>), which works identically for both paid products and free internal tools. Compute <strong>Unit Economics (cost per unit of business value)</strong> in code every month — or every week:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · Collect</span><span class="lz-t">Itemized bill + business counters</span><span class="lz-d">Pull monthly spend split by Fixed/Step (compute, DB), Semi-variable (logs, backups), and Variable (egress, SMS/AI), alongside active users (MAU) and successful transactions.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · Normalize</span><span class="lz-t">Divide by 1,000 units</span><span class="lz-d">Compute <code>$/1,000 MAU</code>, <code>$/1,000 successful bookings</code>, and <code>Gross Margin %</code> (<code>(Revenue − Infra) / Revenue</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · Compare</span><span class="lz-t">Bill &Delta;% vs. Unit Cost &Delta;%</span><span class="lz-d"><strong>Bill &uarr; + Unit Cost &darr;</strong> = healthy economies of scale. <strong>Bill &uarr; + Unit Cost &uarr;</strong> = silent operational regression (cost drift!).</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · Attribute</span><span class="lz-t">Pinpoint the drifting layer</span><span class="lz-d">Check which bucket jumped per 1k users (Fixed/Step? Logs? Egress?) and tie it directly to a deploy, config change, or missing index.</span></div>
</div>

<table>
<thead>
<tr><th>Unit metric</th><th>Formula</th><th>Best used for</th><th>What a sudden jump reveals</th></tr>
</thead>
<tbody>
<tr><td><strong>Cost / 1,000 MAU</strong></td><td><code>Total Monthly Infra / (MAU / 1,000)</code></td><td>Executive health check &amp; pricing viability against ARPU</td><td>Over-provisioned fleet, forgotten scaling floors, or rising per-user egress/AI cost</td></tr>
<tr><td><strong>Cost / 1,000 Bookings (or Orders)</strong></td><td><code>Total Monthly Infra / (Successful Tx / 1,000)</code></td><td>Connecting ops spend directly to revenue-generating journeys</td><td>High retry/failure rates, bot traffic inflating requests without real bookings</td></tr>
<tr><td><strong>Cost / 1M Successful Requests</strong></td><td><code>Total Monthly Infra / (2xx Reqs / 1,000,000)</code></td><td>API efficiency benchmarking across releases</td><td>Regressions in payload size, cache hit rate, or SLO drops reducing 2xx count</td></tr>
<tr><td><strong>Infra % of Revenue (Gross Margin)</strong></td><td><code>(Revenue − Infra) / Revenue × 100%</code></td><td>Deciding if variable-cost floor still leaves room for salaries &amp; R&amp;D</td><td>Variable cost (egress, SMS, LLM) eating profit margin as you scale</td></tr>
</tbody>
</table>

<h4>Demo 2 — Tracking 6 months of LabFlow unit economics and catching Month 5 silent cost drift</h4>
<p>Run <code>chay/vhl-2-4-chi-phi/02-chi-phi-tren-1000-nguoi-dung.mjs</code> (Node 22+, no external packages, deterministic). It replays six real-style operating months of LabFlow growing from <code>12,000</code> to <code>45,000 MAU</code>: steady economies of scale in <strong>T02–T04</strong> (including registration peak in T04), a realistic <strong>T05 silent regression</strong> (MAU barely moves <code>34k → 35k</code>, yet forgotten <code>minInstances=5</code>, a 2nd read replica added to hide a missing index, accidentally disabled gzip on one route, and a left-on <code>DEBUG</code> flag push unit cost up), and <strong>T06 post-FinOps recovery</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-4-chi-phi/02-chi-phi-tren-1000-nguoi-dung.mjs (unit-cost drift detector)</span>
const total = fixedStep + logCost + backupCost + egressCost + notifyCost;
const per1kMau = total / (m.mau / 1000);
const per1kBook = total / (m.bookings / 1000);
const grossMarginPct = ((m.mau * ARPU_USD - total) / (m.mau * ARPU_USD)) * 100;

const billPct = ((r.total - prev.total) / prev.total) * 100;
const unitPct = ((r.per1kMau - prev.per1kMau) / prev.per1kMau) * 100;
<span class="tok-comment">// Flag cost drift whenever $/1k MAU jumps &gt; 15%, even if total bill looks "normal" for growth</span>
if (unitPct &gt; 15) diag = &#96;BOI CHI (bill &#36;{billPct.toFixed(0)}%, $/1k +&#36;{unitPct.toFixed(1)}%)&#96;;</code></pre>

<pre><code class="language-bash">node chay/vhl-2-4-chi-phi/02-chi-phi-tren-1000-nguoi-dung.mjs</code></pre>

<p>Real deterministic output on the authoring machine (macOS arm64, Node 26.8.1 — illustrative reference unit rates):</p>

<div class="out">=== DEMO 2: KINH TE DON VI (UNIT ECONOMICS) &amp; PHAT HIEN TROI CHI PHI (COST DRIFT) ===
Gia dinh: Doanh thu quy doi ARPU=$0.12/MAU/thang | Egress chuan=18 GB/1k MAU (don gia minh hoa).

Thang              |    MAU | Tong hoa don | $/1k MAU | $/1k Book | Bien LN | Chan doan so voi thang truoc
-------------------+--------+--------------+----------+-----------+---------+-----------------------------
T01 (On dinh)      |  12000 | $     482.34 | $  40.20 | $   10.05 |   66.5% | Moc khoi diem
T02 (Tang truong)  |  18000 | $     530.01 | $  29.45 | $    7.16 |   75.5% | TOI UU TOT (bill +10%, $/1k -26.7%)
T03 (Mo them khoa) |  26000 | $     748.57 | $  28.79 | $    6.81 |   76.0% | ON DINH (bill +41%, $/1k -2.2%)
T04 (Dinh dau ky)  |  34000 | $     928.89 | $  27.32 | $    5.02 |   77.2% | TOI UU TOT (bill +24%, $/1k -5.1%)
T05 (Suy thoai an) |  35000 | $    1119.23 | $  31.98 | $    7.72 |   73.4% | BOI CHI (bill +20%, $/1k +17.0%)
T06 (Sau FinOps)   |  45000 | $     879.67 | $  19.55 | $    4.29 |   83.7% | TOI UU TOT (bill -21%, $/1k -38.9%)

PHAN RA CO CAU TREN 1.000 MAU (T04 vs T05 SUY THOAI vs T06 SAU FINOPS):
- T04 (Dinh dau ky) : Co dinh/bac thang=$17.75 | Log+Backup=$1.18 | Egress+Notify=$8.39 =&gt; Tong=$27.32/1k MAU
- T05 (Suy thoai an): Co dinh/bac thang=$21.63 | Log+Backup=$2.30 | Egress+Notify=$8.05 =&gt; Tong=$31.98/1k MAU
- T06 (Sau FinOps)  : Co dinh/bac thang=$12.12 | Log+Backup=$1.07 | Egress+Notify=$6.36 =&gt; Tong=$19.55/1k MAU
=&gt; Bai hoc: Chi nhin "tong hoa don" se nham giua T03 (tang tot: bill +41.2%, nhung $/1k GIAM 2.2%) voi T05 (tang doc: MAU +2.9%, nhung $/1k VOT +17.0%).
=&gt; Sau sua 4 loi van hanh o T06: MAU tang len 45.000 nhung hoa don giam $239.56/thang ($/1k MAU tu $31.98 xuong $19.55).</div>

<p>Compare <strong>T03</strong> and <strong>T05</strong> side by side — this is the single chart that turns a developer into an operational decision-maker:</p>
<ul>
<li><strong>T03 had a bigger bill jump (<code>+41.2%</code>), yet it was completely healthy:</strong> Adding a 3rd app node and 1st read replica raised total spend from <code>$530.01</code> to <code>$748.57</code>, but because active students jumped from <code>18k</code> to <code>26k</code>, unit cost actually <strong>fell</strong> from <code>$29.45</code> to <code>$28.79 / 1k MAU</code> (<code>-2.2%</code>) and illustrative imputed gross margin improved to <code>76.0%</code>.</li>
<li><strong>T05 looked “milder” on total spend (<code>+20%</code>), yet it was a serious leak:</strong> MAU barely rose <code>+2.9%</code> while <code>$/1k MAU</code> spiked <strong><code>+17.0%</code></strong> (<code>$27.32 → $31.98</code>) and <code>$/1k Bookings</code> jumped <strong><code>+53.8%</code></strong> (<code>$5.02 → $7.72</code>)! The 3-bucket breakdown immediately exposes the culprits: Fixed/Step jumped <code>$17.75 → $21.63</code> (forgotten 5 nodes + extra replica) and Log+Backup nearly doubled (<code>$1.18 → $2.30</code>).</li>
<li><strong>T06 proves FinOps unlocks scale:</strong> Fixing those four operational bugs let LabFlow serve <strong><code>45,000 MAU</code></strong> (nearly <code>+29%</code> more users than T05) while <em>lowering</em> the absolute invoice by <code>$239.56/month</code> and cutting the headline metric down to <strong><code>$19.55 / 1k MAU</code></strong> (illustrative imputed margin <code>83.7%</code> against the hypothetical <code>$0.12/MAU</code> benchmark)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — celebrating a low total bill while ignoring your variable-cost floor, or panicking over a rising total bill during healthy growth.</strong> Always read <em>total spend</em> and <em>unit cost (<code>$/1k MAU</code> and <code>$/1k successful transactions</code>)</em> as a pair. If a manager demands “freeze total cloud spend at $500 forever” while users double, the only way to obey is to starve headroom and break SLOs; conversely, if nobody tracks <code>$/1k MAU</code>, a 20% silent regression compounds every month until infrastructure swallows your profit margin.</p></div>

<h3>3. FinOps 101 in daily operations: tagging, budgets, and billing anomaly alerts</h3>

<p>Imagine four FPTU students sharing a rented apartment with one electricity meter and one grocery shelf. Nobody writes their name on items, nobody tracks who left the air conditioner running in the empty guest room, and nobody looks at the meter until the landlord slides the bill under the door on the 30th. Result: everyone blames everyone else, and next month the bill is even higher. <strong>FinOps (Financial Operations — cloud financial governance shared between Engineering, Finance, and Product)</strong> solves that exact accountability problem for infrastructure, using a continuous three-phase loop (which you will explore further on cloud platforms in <a href="/courses/cloud-architecture">Cloud Architecture</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Inform (Visibility &amp; Tagging)</div><div class="lz-nsub">Every machine, disk, database, bucket, and snapshot MUST carry mandatory allocation tags: <code>service</code>, <code>env</code>, <code>owner</code>, and <code>tier</code>. Untagged resources are invisible money leaks — treat “missing tags” like a failing CI check!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Optimize (Rightsizing, Hygiene &amp; Rates)</div><div class="lz-nsub">Reclaim unattached disks and expired snapshots, schedule non-prod off-hours, turn on compression and caching, right-size idle nodes, and only <em>after</em> eliminating waste buy <strong>Reserved/Savings Plans</strong> (1- or 3-year cloud commitment contracts that discount steady 24/7 baseline capacity) for your predictable baseline.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Operate (Budgets, Anomaly Alerts &amp; Cadence)</div><div class="lz-nsub">Wire multi-layer billing alerts (daily anomaly + end-of-month forecast + actual budget) into Slack/PagerDuty and review unit cost alongside SLOs every month (see also <a href="/courses/object-storage/learn?lessonSlug=os-7-3-budgets">Object Storage 7.3 — Budgets and alerts</a>).</div></div></div>
</div>

<h4>Why a static “80% of monthly budget” alert is always too late</h4>
<p>Remember <strong>burn-rate alerting</strong> for error budgets in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lesson 1.3</a>? Billing alerts obey the exact same law! If your monthly budget is <code>$800</code> (normal spend <code>~$21/day</code>) and a retry bug multiplies daily spend by <code>2.9&times;</code> (up to <code>~$63/day</code> on weekdays in Demo 3) starting on Day 18, a naive “notify me when monthly actual spend hits 80% (<code>$640</code>)” alert sits completely silent for <strong>four full days</strong> while you burn over <code>$150</code> unnecessarily. Even worse, if the bug starts on Day 2, cumulative spend in Demo 3’s series is still only <code>~$633</code> at the end of Day 11 — so the 80% alert won’t fire until <strong>Day 12</strong>! Production FinOps therefore layers <strong>three billing alert signals</strong>:</p>

<table>
<thead>
<tr><th>Alert layer</th><th>Trigger condition</th><th>Detection speed</th><th>Action when it fires</th></tr>
</thead>
<tbody>
<tr><td><strong>Layer 1 · Daily Anomaly (Cost Burn Rate)</strong></td><td>Daily spend &ge; <code>1.75&times;</code> 7-day rolling median AND &ge; <code>$20/day</code> dollar floor (to avoid noise on tiny accounts)</td><td>Hours to ~24 h on cloud billing feeds (<code>AWS Cost Anomaly Detection</code>); <strong>minutes</strong> with app-level usage alerts</td><td>Immediate triage: check recent deploys, log volume, autoscaler count, egress, and API/LLM usage</td></tr>
<tr><td><strong>Layer 2 · Forecasted EOM Budget</strong></td><td>Projected End-of-Month spend &gt; <code>115%</code> of monthly budget</td><td>1–3 days into a slow creep</td><td>Review in weekly FinOps standup; find gradual leaks (snapshot growth, forgotten replica, staging)</td></tr>
<tr><td><strong>Layer 3 · Actual Budget Tiers (50% / 80% / 100%)</strong></td><td>Cumulative month-to-date spend crosses 50%, 80%, 100%</td><td>Slow (lagging safeguard)</td><td>Finance/engineering sync; at hard cap on elastic non-core services (e.g., AI jobs), trigger automatic soft/hard cutoffs</td></tr>
</tbody>
</table>

<p><strong>Watch out for cloud billing data lag:</strong> Provider billing pipelines (such as AWS Cost Explorer, AWS Budgets, and <strong>AWS Cost Anomaly Detection</strong>) do not update every second — usage typically lags by <strong>several hours up to 24 hours</strong> before appearing in billing reports. That means Demo 3’s “alert on the exact same day” holds for settled daily ledger data, not instant real-time detection. In real production, combine a managed billing detector (<strong>AWS Cost Anomaly Detection</strong>) for account-wide cloud spend with <strong>real-time application-level alerts</strong> computed straight from your own metrics and logs — such as <em>LLM tokens/minute, API requests/second, egress GB/hour, or log GB/hour</em> — which fire within minutes before the cloud invoice even refreshes.</p>

<h4>Demo 3 — Auditing resource tags, catching orphans, and racing static 80% vs. daily anomaly alerts</h4>
<p>Run <code>chay/vhl-2-4-chi-phi/03-finops-nhan-ngan-sach-canh-bao.mjs</code> (Node 22+, no external packages, deterministic). <strong>Part A</strong> audits a 14-resource LabFlow inventory against the 4 mandatory tags (<code>service</code>, <code>env</code>, <code>owner</code>, <code>tier</code>), quantifies untagged spend and reclaimable orphan resources (unattached SSD volumes, idle dev VM, expired snapshots, unused static IP). <strong>Part B</strong> simulates a 30-day ledger (<code>$800/month</code> budget) where a Day 18 bug multiplies daily spend by <code>2.9&times;</code>, racing a naive 80%/100% monthly alert against a daily anomaly + forecast detector:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-4-chi-phi/03-finops-nhan-ngan-sach-canh-bao.mjs (Part B anomaly + forecast check)</span>
const prev7 = dailySpend.slice(i - 7, i);
const med7 = median(prev7);
const recent3Avg = dailySpend.slice(Math.max(0, i - 2), i + 1).reduce((a, b) =&gt; a + b, 0) / Math.min(3, i + 1);
const projectedEom = cumNoGuard + recent3Avg * (DAYS - day);

if (today &gt;= med7 * ANOMALY_MULT &amp;&amp; today &gt;= MIN_ANOMALY_USD) {
  finopsAlertDay = day; <span class="tok-comment">// Fires on settled daily ledger once spend breaks baseline + $20 floor</span>
} else if (projectedEom &gt; MONTHLY_BUDGET * (FORECAST_PCT / 100)) {
  finopsAlertDay = day; <span class="tok-comment">// Catches slower drifts exceeding 115% forecast before month-end</span>
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-4-chi-phi/03-finops-nhan-ngan-sach-canh-bao.mjs</code></pre>

<p>Real deterministic output on the authoring machine (macOS arm64, Node 26.8.1 — illustrative reference spend):</p>

<div class="out">=== DEMO 3: FINOPS NHAP MON — GAN NHAN, KIEM KE MO COI &amp; CANH BAO HOA DON ===

PHAN A: KIEM TOAN NHAN (TAGGING) &amp; TAI NGUYEN MO COI (14 TAI NGUYEN)
- Tong chi phi dang chay: $854.50/thang
- Dat chuan du 4 nhan (service, env, owner, tier): $626.70 (73.3%)
- Thieu nhan / vo chu (untagged):                  $227.80 (26.7%)
- Tai nguyen mo coi / nhan roi co the thu hoi:     $227.80/thang (26.7%)

Phan bo chi phi theo nhan service:
  - labflow-db                : $ 461.00 ( 53.9%)
  - labflow-api               : $ 175.20 ( 20.5%)
  - (KHONG CO NHAN service)   : $ 163.80 ( 19.2%)
  - labflow-cache             : $  45.00 (  5.3%)
  - labflow-media             : $   9.50 (  1.1%)
Danh sach tai nguyen can xu ly (thieu nhan / mo coi):
  - vol-orphan-01    | $ 25.00/th | trang thai=unattached-47d  | thieu: service, owner, tier
  - vol-orphan-02    | $ 40.00/th | trang thai=unattached-91d  | thieu: service, env, owner, tier
  - vm-test-ai-09    | $ 88.00/th | trang thai=idle-cpu-1pct   | thieu: service, owner, tier
  - snap-legacy-45x  | $ 64.00/th | trang thai=expired-gt-90d  | thieu: owner, tier
  - ip-unused-03     | $ 10.80/th | trang thai=unattached-30d  | thieu: service, env, owner, tier

PHAN B: CANH BAO NGAN SACH ($800/thang) KHI NGAY 18 PHAT SINH LOI TANG CHI 2.9x
- Chi phi binh thuong: ~$21.00/ngay | Tu ngay 18: nhay len ~$62.73/ngay
- Khong co canh bao nao:                     ket thang $1140.60 (vuot ngan sach $340.60)
- Canh bao nguong thang 80% / 100% (cham):   bao 80% o Ngay 22, 100% o Ngay 25 -&gt; sua o Ngay 22 =&gt; tong $822.18
- Canh bao FinOps (bat thuong ngay+du bao):  bao NGAY o Ngay 18 (chi ngay $62.73 &gt;= 1.75x trung vi 7n ($21.63) &amp; san $20 | du bao EOM=$843) -&gt; sua trong 24h =&gt; tong $668.16
=&gt; FinOps bao som hon 4 ngay, cuu truc tiep $154.02 so voi canh bao 80% thang (va $472.44 so voi de troi).</div>

<p>Notice two real operational truths from Demo 3:</p>
<ul>
<li><strong>Untagged resources and orphans almost always overlap:</strong> In Part A, <code>100%</code> of the five orphan/idle items (<code>$227.80/month = 26.7%</code> of the fleet!) were missing <code>owner</code> and <code>tier</code> tags — because nobody feels responsible for deleting a disk or VM that has no owner’s name on it.</li>
<li><strong>Daily anomaly detection beat the static 80% threshold by 4 full days:</strong> When spend jumped from <code>$21.63</code> median to <code>$62.73</code> on Day 18, FinOps fired on <strong>Day 18</strong> itself, keeping the final bill at <strong><code>$668.16</code></strong> (safely under the <code>$800</code> budget), whereas the naive 80% alert didn’t wake anyone until <strong>Day 22</strong> — letting the month close over budget at <code>$822.18</code> (<code>+$154.02</code> wasted).</li>
</ul>

<p>On AWS, you wire both <code>ACTUAL</code> (80%) and <code>FORECASTED</code> (115%, matching Layer 2 and Demo 3) notifications via AWS Budgets — alongside <strong>AWS Cost Anomaly Detection</strong> for daily spend spikes (this reference CLI/JSON does not run in this lesson — it requires an AWS account; the equivalent alerting logic ran in Demo 3 Part B above):</p>

<pre><code class="language-bash"><span class="tok-comment"># Reference AWS Budgets CLI — requires AWS account; thresholds match Table &amp; Demo 3 (115% forecast / 80% actual)</span>
aws budgets create-budget &#92;
  --account-id 123456789012 &#92;
  --budget '{"BudgetName":"labflow-prod-monthly","BudgetLimit":{"Amount":"800","Unit":"USD"},"TimeUnit":"MONTHLY","BudgetType":"COST"}' &#92;
  --notifications-with-subscribers '[
    {"Notification":{"NotificationType":"FORECASTED","ComparisonOperator":"GREATER_THAN","Threshold":115,"ThresholdType":"PERCENTAGE"},
     "Subscribers":[{"SubscriptionType":"EMAIL","Address":"ops-finops@example.com"}]},
    {"Notification":{"NotificationType":"ACTUAL","ComparisonOperator":"GREATER_THAN","Threshold":80,"ThresholdType":"PERCENTAGE"},
     "Subscribers":[{"SubscriptionType":"EMAIL","Address":"ops-finops@example.com"}]}
  ]'</code></pre>

<h4>Attacker’s view — Cryptojacking, leaked cloud/API keys, and billing-amplification attacks</h4>
<p>From an attacker’s perspective, an unmonitored cloud account or an uncapped elastic API is free compute and free money. Two billing-specific attack patterns hit real teams constantly: (1) <strong>leaked IAM or LLM API keys</strong> (accidentally pushed to a public repo or leaked via an exposed <code>.env</code> — see <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">Lesson 7.3</a> on secrets management) that automated scanners detect in minutes to spin up dozens of GPU/crypto-mining VMs in unused regions or drain API credits, and (2) <strong>Denial-of-Wallet / EDoS</strong> attacks that deliberately hit expensive uncached endpoints (search, PDF export, AI chat, paid-egress downloads) to inflate your bill without tripping a simple uptime alarm (mitigated via edge rate limits in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a>, WAF/DDoS controls in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-2-waf-ddos">Lesson 8.2</a>, and studied further in <a href="/courses/ddos-protection">DDoS Protection</a>). Defend with four operational locks: (a) least-privilege IAM &amp; region/instance-type guardrails (deny GPU families if you don’t use them), (b) zero secrets in Git + automated secret scanning, (c) edge rate limits + hard daily spend caps on elastic APIs, and (d) <strong>real-time app usage alerts (tokens/requests/GB) paired with daily cloud billing anomaly alerts</strong> so any unauthorized spike is caught quickly instead of on next month’s credit card statement.</p>

<div class="note-ct"><strong>Real operational cost habits from cuongthai.com:</strong> Every FinOps principle in this lesson shows up in miniature on <code>cuongthai.com</code>: (1) moving Docker image builds off the 6 GB production VPS onto the home machine (12 cores / 31 GB RAM) avoided upgrading to a far pricier 24/7 VPS tier just to survive build-time RAM spikes (which previously caused OOM <code>exit 137</code> and <code>7.6 GB</code> of Docker cache bloat on the PostgreSQL disk); (2) storing media on Cloudflare R2 eliminates egress shock; (3) the LLM gateway enforces daily per-user token ceilings (with safe defaults even when env vars are omitted), <strong>two-tier daily dollar caps</strong> (soft cap stops background AI jobs first; hard cap stops all AI calls), and keeps background AI jobs <strong>OFF by default</strong> after a forgotten flag once generated articles and billed every morning; and (4) after the <strong>10/10/2026</strong> incident where local dev/test ran against real R2 keys (leaving 98 test files on the production bucket and sending real bounced emails), non-production environments now enforce mandatory storage and email sandboxes so test traffic never pollutes production buckets or bills.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming a “budget alert” automatically stops spending, or forgetting to separate non-prod keys from prod keys.</strong> Cloud billing alerts (like AWS Budgets email alerts) are <em>notifications</em>, NOT circuit breakers — by default AWS will happily keep charging your card past 100% unless you attach an automated budget action or enforce hard application-level caps (like <code>cuongthai.com</code>’s soft/hard daily LLM cutoffs) and <code>maxInstances</code> fuses (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>).</p></div>

<h3>4. Where you CAN cut vs. where you MUST NOT cut: reducing spend without reducing reliability</h3>

<p>Imagine an airline trying to save jet fuel before a long flight. There is a clean, unmistakable line between smart weight reduction and suicidal cost cutting: you <em>can</em> remove empty catering trolleys, redundant paper brochures, and unused cargo containers; you <strong>never</strong> remove the second engine (<code>N+1</code>), drain the reserve fuel tank (headroom), or unplug the flight data recorder (backups &amp; audit logs) just to hit a quarterly fuel-saving bonus!</p>

<p>When leadership asks engineering to “cut cloud spend by 30% this quarter,” junior engineers often cut the <em>easiest</em> thing to click in the console — deleting the Multi-AZ standby, dropping <code>minInstances</code> to <code>1</code>, or turning off staging and backup testing — which turns a 30% savings into a catastrophic outage months later. Senior SREs use a strict <strong>Green vs. Red Cost-Cutting Matrix</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GREEN · Cut Aggressively (Zero Reliability Risk)</span><span class="lz-v">Delete unattached disks &amp; expired snapshots; drop an <code>active = false</code> PostgreSQL replication slot (<code>pg_replication_slots</code>) <em>only after confirming with the slot owner that the consumer is permanently retired</em> (a temporarily disconnected standby or logical consumer also shows <code>active = false</code>, and dropping its slot can force a standby rebuild or lose change data); tune <code>VACUUM</code>/autovacuum to reclaim dead tuples for in-table reuse (usually does not return disk space to the OS), run <code>REINDEX INDEX CONCURRENTLY</code> only for bloated indexes, and shrink bloated tables with <code>pg_repack</code> (or <code>VACUUM FULL</code>, which takes an <code>ACCESS EXCLUSIVE</code> lock — never run during peak traffic); expire old WAL archives only while keeping every WAL segment from the oldest base backup still needed for your PITR window; schedule dev/staging off nights &amp; weekends; compress JSON/HTTP (gzip/brotli); move static media to zero-egress R2 + CDN; drop <code>DEBUG</code> &amp; <code>/health</code> log noise + sample 200s; fix slow SQL/indexes to retire unnecessary read replicas; right-size idle nodes above measured p95; buy Reserved/Savings Plans (1–3 year discounted commitment contracts) for predictable 24/7 baseline.</span></div>
<div class="lz-layer"><span class="lz-k">YELLOW · Cut Only With Explicit SLO Trade-off Sign-off</span><span class="lz-v">Downgrading Tier-2 features (non-core tools like analytics, exports, AI assistants) to single-AZ or cheaper/slower models; widening non-critical cache TTLs; moving from warm-standby DR to <strong>pilot-light DR</strong> (keeping only minimal data replication alive in a backup region and booting app servers only when a disaster strikes — cheaper, with longer recovery time RTO documented in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Lesson 6.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">RED · NEVER Cut on Tier-0 Production</span><span class="lz-v">On <strong>Tier-0</strong> (mission-critical core systems), never cut <code>N+1</code> down to <code>N=1</code>; never disable PostgreSQL failover standby (managed Multi-AZ standby or self-managed streaming standby) on critical transactional data; never turn off continuous WAL archiving / off-machine backups / timed DR drills (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Lesson 6.4</a>); never cut headroom below the <strong>measured knee</strong> (the load point where p99 latency stops rising gently and shoots straight up, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>); never cut security patching or core SLI alerting.</span></div>
</div>

<h4>Two real-world proofs: Discord (2022–2023) vs. GitLab (2017)</h4>
<ul>
<li><strong>Proof that good engineering cuts cost AND improves reliability — Discord (2022–2023):</strong> According to Discord’s official engineering post (<em>How Discord Stores Trillions of Messages</em>, March 2023), their message store had grown to <strong>177 Cassandra nodes</strong> in early 2022 with painful tail latency. Instead of blindly deleting redundancy, they migrated to <strong>72 ScyllaDB nodes</strong> (over 59% fewer database nodes!) and built Rust “data services” with request coalescing to deduplicate identical hot queries. The result: <strong>dramatically fewer servers to pay for AND faster user experience</strong> — read <code>p99</code> dropped from <code>40–125 ms</code> down to <code>15 ms</code>, and write <code>p99</code> dropped from <code>5–70 ms</code> down to <code>5 ms</code> (studied in full in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Lesson 12.5</a>).</li>
<li><strong>Proof of what happens when data-safety basics are neglected — GitLab.com (January 31, 2017):</strong> According to GitLab’s official postmortem, after a spam load caused replication lag and an engineer accidentally removed the data directory on the primary database, none of the expected backup mechanisms worked cleanly (<code>pg_dump</code> had been failing silently due to a version mismatch and error emails were blocked), forcing recovery from a staging LVM snapshot and losing roughly six hours of production data (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">Lesson 12.4</a>). Never treat backup storage and restore drills as “optional cost to trim.”</li>
</ul>

<h4>Demo 4 — Live proof on a real <code>node:http</code> + Redis cluster: Dangerous Cut vs. Safe FinOps Cut (plus 1-app-node-down check)</h4>
<p>Run <code>chay/vhl-2-4-chi-phi/04-cat-dung-vs-cat-nham-server-that.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> set up in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a> and the lab’s <code>ioredis</code> package). It spins up a real HTTP Load Balancer (<code>127.0.0.1:19835</code>), real Express-style backend nodes (<code>19836..19838</code>), and a real temporary <code>redis-server</code> (<code>19839</code>), serving the <strong>exact same 40-room <code>11.40 KB</code> (<code>11,675 B</code>) payload as Demo 1</strong>. Under identical <strong>open-loop load of <code>160 req/s</code></strong> (SLO: <code>SLI &gt;= 99%</code>, <code>p99 &lt;= 80 ms</code>), we measure live latency, timeouts, exact bytes transmitted, exact log bytes written, and convert to illustrative monthly spend + <strong>cost per 1 million <em>successful</em> requests</strong> across four runs:</p>
<ul>
<li><strong>Config A (Unoptimized baseline):</strong> <code>3</code> nodes, no Redis cache (every request hits 28 ms DB slot), no gzip (<code>11,675 B</code> raw JSON), verbose <code>DEBUG</code> logs.</li>
<li><strong>Config B (DANGEROUS Cut — slashing reliability):</strong> Someone cuts <code>3</code> nodes down to <strong><code>1</code> node</strong> (destroying <code>N+1</code> and headroom) and skips Redis to “save compute,” leaving raw egress and debug logs untouched.</li>
<li><strong>Config C (SAFE FinOps Cut — engineering efficiency):</strong> Keeps <strong><code>2</code> nodes</strong>, adds Redis caching (<code>+$45/month</code>, storing the actual gzipped response buffer and pre-warmed per Lesson 2.3), turns on real <code>gzip</code> compression (<code>11,675 B → 576 B</code>), and trims logs to compact 10%-sampled success entries.</li>
<li><strong>Config C-failover (Testing 1 app node down before load, with warm Redis):</strong> Starts the same <code>2</code>-node Config C cluster, then stops 1 app node <em>before</em> firing load so the surviving node carries 100% of the <code>160 req/s</code> traffic while Redis stays alive and pre-warmed (100% cache hit). Note the exact scope: this only verifies losing 1 app node while Redis is healthy and warm — it does <strong>not</strong> test losing Redis, a cold cache, or a mid-flight node crash!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-4-chi-phi/04-cat-dung-vs-cat-nham-server-that.mjs (core request path measured live)</span>
let bodyBuf = useGzip ? ROOMS_GZ_BUF : ROOMS_RAW_BUF; <span class="tok-comment">// 576 B vs 11,675 B (same payload as Demo 1)</span>
if (useCache &amp;&amp; redis) {
  const hitBuf = await redis.getBuffer(cacheKey);
  if (hitBuf) { cacheHits++; bodyBuf = hitBuf; }
  else { cacheMisses++; await acquireDb(); await sleep(dbDelayMs); releaseDb(); await redis.set(cacheKey, bodyBuf, 'EX', 60); }
} else {
  await acquireDb(); await sleep(dbDelayMs); releaseDb();
}
res.end(bodyBuf);
bytesSent += bodyBuf.length;</code></pre>

<pre><code class="language-bash">node chay/vhl-2-4-chi-phi/04-cat-dung-vs-cat-nham-server-that.mjs</code></pre>

<p>Real single-run measurement on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2 — exact milliseconds vary slightly per run, while the contrast between A, B, and C/C-failover stays overwhelming):</p>

<div class="out">=== DEMO 4: CAT CHI PHI DUNG (FINOPS) VS CAT NHAM DO TIN CAY TREN CUM HTTP + REDIS THAT ===
Cum node:http (127.0.0.1:19835) + Redis that (19839) | Tai mo hinh MO: 160 req/s trong 3.2s | SLO: SLI &gt;= 99%, p99 &lt;= 80ms
Payload /api/v1/rooms (cung mau Demo 1): tho=11675 B (11.40 KB) vs gzip=576 B (0.56 KB, giam 95.1%)

--- A. Chua toi uu (3 node, ko Redis, ko gzip, log DEBUG) ---
  Do that: OK=512/512 (SLI 100.0%) | TimeO=0 | p50=29.2ms | p99=30.9ms | [DAT SLO]
  Byte/req gui: response=11675 B | log=455 B | Redis HIT=0
  Quy doi thang (minh hoa): May+Redis=$175.20 | Egress=$162.34 | Log=$35.13 =&gt; Tong=$372.66/th | $2.25 / 1M req OK
--- B. CAT NHAM (1 node bo N+1, ko Redis, ko gzip, DEBUG) ---
  Do that: OK=60/512 (SLI 11.7%) | TimeO=452 | p50=220.0ms | p99=220.0ms | [VO SLO!]
  Byte/req gui: response=8369 B | log=327 B | Redis HIT=0
  Quy doi thang (minh hoa): May+Redis=$58.40 | Egress=$116.36 | Log=$25.28 =&gt; Tong=$200.04/th | $10.29 / 1M req OK
--- C. CAT DUNG (2 node N+1 + Redis + gzip + log gon 10%) ---
  Do that: OK=512/512 (SLI 100.0%) | TimeO=0 | p50=0.6ms | p99=4.3ms | [DAT SLO]
  Byte/req gui: response=576 B | log=8 B | Redis HIT=512
  Quy doi thang (minh hoa): May+Redis=$161.80 | Egress=$8.01 | Log=$0.62 =&gt; Tong=$170.43/th | $1.03 / 1M req OK
--- C-failover. MAT 1 NODE APP (tat truoc tai -&gt; 1 node song + Redis nong + gzip) ---
  Do that: OK=512/512 (SLI 100.0%) | TimeO=0 | p50=0.7ms | p99=12.5ms | [DAT SLO]
  Byte/req gui: response=576 B | log=8 B | Redis HIT=512
  Quy doi thang (minh hoa): May+Redis=$161.80 | Egress=$8.01 | Log=$0.63 =&gt; Tong=$170.44/th | $1.03 / 1M req OK

=&gt; Cat nham (B) giam tien may tu $175.20 xuong $58.40 nhung lam SLI sap xuong 11.7% (TimeO=452) va chi phi tren moi 1M req THANH CONG tang vot tu $2.25 len $10.29!
=&gt; Cat dung (C) giu 2 node + Redis ($45) + gzip + loc log: SLI=100.0%, p99=4.3ms, hoa don giam tu $372.66 xuong $170.43/thang (-54.3%).
=&gt; C-failover (chi kiem mat 1 node app truoc tai khi Redis song &amp; nong): 1 node con lai ganh 160 req/s (SLI=100.0%, p99=12.5ms); chua kiem mat Redis, cache nguoi hay mat node giua chung.
   (Luu y: p99 vai ms la con so trong dieu kien dep nhat voi cache nong loopback 3.2s; do tre production thuong cao hon.)</div>

<p>Frame this output above your desk — it dismantles the false belief that “lower cost always means lower reliability”:</p>
<ul>
<li><strong>Config B (Dangerous Cut) is a financial mirage:</strong> Slashing 3 nodes to 1 cut compute from <code>$175.20</code> to <code>$58.40</code>, so the raw invoice dropped to <code>$200.04/month</code> — <strong>yet SLI collapsed to <code>11.7%</code> (<code>452/512</code> timeouts!)</strong> and <strong>cost per 1M <em>successful</em> requests jumped 4.6&times; from <code>$2.25</code> to <code>$10.29</code></strong>. Paying <code>$200.04</code> to fail 88% of your users is not “saving money.”</li>
<li><strong>Config C (Safe FinOps Cut) beats BOTH A and B — and know the exact boundary of C-failover:</strong> Spending <code>$45</code> to add Redis while keeping <code>2</code> nodes, enabling <code>gzip</code> (<code>11,675 → 576 B</code>, <code>-95.1%</code>), and trimming log noise (<code>455 → 8 B/req</code>) held <strong><code>SLI = 100.0%</code></strong>, cut total monthly spend by <strong><code>-54.3%</code></strong> (<code>$372.66 → $170.43</code> — cheaper than even the broken 1-node Config B!), and more than halved cost per 1M successful requests to <strong><code>$1.03</code></strong>. In <strong>C-failover</strong>, stopping 1 of the 2 app nodes before load showed the surviving node still carried <code>160 req/s</code> with <code>SLI = 100.0%</code> and <code>0</code> timeouts (<code>p99 = 12.5 ms</code>) — <strong>but this only verified losing 1 app node while Redis stayed alive and warm (100% cache hit); it did not test losing Redis, a cold cache, or a mid-flight node crash.</strong> Check the math: without cache, 1 app node here has only <code>3 DB slots / 28 ms ≈ 107 req/s</code>, which cannot sustain <code>160 req/s</code> — meaning a single Redis instance becomes a <strong>single point of failure (SPOF)</strong>. In real production, you must either run <strong>redundant/HA Redis</strong> (replication/Sentinel/Cluster) or provision enough app + DB capacity to absorb a cache outage.</li>
<li><strong>Read the <code>p99 = 4.3 ms</code> (C) / <code>12.5 ms</code> (C-failover) numbers honestly:</strong> Because Redis was pre-warmed on local loopback over a short <code>3.2 s</code> window (giving <code>HIT = 512/512</code> with zero cache misses or writes), these are <strong>best-case figures (warm cache, loopback)</strong> — NOT a production latency promise (real latency is typically much higher). In real production, network hops across AZs, cache misses/revalidations, write queries hitting PostgreSQL, and garbage-collection pauses push p99 significantly higher, so always benchmark mixed read/write traffic over longer windows before sizing.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — cutting <code>N+1</code>, Multi-AZ standby, or backup/DR testing to meet a quarterly cost target.</strong> Deleting a standby database or dropping <code>minInstances</code> to <code>1</code> produces an instant, impressive-looking number on next month’s spreadsheet — because reliability insurance looks “wasted” on every sunny day until the one afternoon an Availability Zone fails or a migration goes wrong. Always exhaust every item on the Green list (waste, orphans, logs, egress, SQL tuning, scheduling, commitments) before even discussing a Yellow trade-off, and refuse Red cuts on Tier-0 systems in writing.</p></div>

<h3>How companies do it in practice</h3>
<ul>
<li><strong>Unit-cost KPIs sit right next to SLOs on the monthly operations review:</strong> Mature SRE/platform teams never present “cloud bill” in isolation. Every service’s monthly scorecard shows two lines together: <em>Reliability</em> (SLI vs. SLO, error budget remaining) and <em>Unit Efficiency</em> (<code>$/1,000 MAU</code> or <code>$/1M requests</code>), plus month-over-month drift — so nobody can game cost by quietly sacrificing reliability, and nobody can game reliability by blindly throwing 10&times; hardware at bad code.</li>
<li><strong>Mandatory tag enforcement in Infrastructure-as-Code (CI/CD):</strong> Instead of begging developers to tag resources manually, companies block pull requests in Terraform/Pulumi/cloud policy whenever a resource lacks <code>service</code>, <code>env</code>, <code>owner</code>, or <code>tier</code>. Any untagged dev resource automatically triggers a weekly Slack warning and eventual auto-stop.</li>
<li><strong>Weekly 15-minute anomaly &amp; orphan triage:</strong> Daily anomaly alerts route directly to the owning team’s Slack channel (not a forgotten finance inbox), and an automated weekly job lists unattached disks, idle load balancers, stale preview environments, and oversized DBs.</li>
<li><strong>Optimize usage FIRST, commit to discounts SECOND:</strong> Companies right-size nodes, enable compression/caching, and kill idle staging <em>before</em> buying 1-year or 3-year Reserved Instances / Savings Plans (which lock in discounts for predictable 24/7 baseline capacity — never for temporary registration-day spikes!). When shifting providers or stages, teams plan clean migrations as covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-4-chi-phi-doi-nha-cung-cap">Deploy to VPS — 14.4 Cost and migrating providers without data loss</a>.</li>
</ul>

<h3>🧯 If it breaks during peak traffic</h3>
<p><strong>Scenario — 10:15 AM during LabFlow registration week:</strong> Your FinOps daily anomaly alert fires in Slack: projected daily cloud spend has jumped <strong><code>3.5&times;</code></strong> above the 7-day median right in the middle of peak student traffic. A panicked teammate proposes “shutting down the PostgreSQL Multi-AZ standby and cutting app nodes from 4 to 2 right now to stop the bleed.” <strong>Stop them immediately</strong> — follow this exact 5-step sequence to stop the billing leak WITHOUT breaking registration SLOs:</p>
<ol>
<li><strong>Protect Tier-0 reliability first — declare Red items off-limits (minute 0–2):</strong> Explicitly confirm nobody touches <code>N+1</code> app nodes, PostgreSQL Multi-AZ standby, Redis, or WAL archiving while peak traffic is live. Remember Demo 4 Config B: cutting compute under peak load causes an instant outage AND raises cost per successful request.</li>
<li><strong>Identify the exact spiking line item by tag and service (minute 2–6):</strong> Open Cost Explorer / live billing breakdown grouped by <code>service</code> and usage type (Compute vs. Data Transfer/Egress vs. Logs vs. External API/LLM). Check what changed in the last 24 hours (change log, recent deploys, autoscaler events).</li>
<li><strong>Cut the real leak with safe, reversible levers (minute 6–15):</strong>
  <ul>
  <li>If <strong>Logs</strong> spiked: toggle log level from <code>DEBUG</code> back to <code>INFO</code> via dynamic config/env and mute <code>/health</code> logging (instant drop, zero user impact).</li>
  <li>If <strong>External API / LLM / Bot traffic</strong> spiked: flip the Tier-2 feature kill switch (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Lesson 3.5</a>) or enforce soft daily cap + tighter edge rate limits (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a>).</li>
  <li>If <strong>Egress</strong> spiked: verify CDN cache hit ratio and <code>Content-Encoding: gzip</code> header — a single accidental <code>Cache-Control: no-store</code> deploy can cause origin egress to surge sharply, with the multiplier depending directly on your previous CDN cache hit ratio!</li>
  <li>If <strong>Non-prod / runaway test</strong> spiked: immediately terminate any forgotten load generator or stray dev/staging cluster.</li>
  </ul>
</li>
<li><strong>Verify SLOs stayed green after the fix (minute 15–25):</strong> Confirm booking SLI, <code>p99</code> latency, and hourly spend rate return to baseline.</li>
<li><strong>Install a permanent FinOps guardrail post-incident:</strong> Add an automated CI check (forbid <code>LOG_LEVEL=debug</code> in prod configs, enforce <code>gzip</code>/<code>Cache-Control</code> smoke tests, verify scheduled scale-down, and keep soft/hard caps on elastic APIs) so the exact same billing leak can never happen twice.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] “Our startup’s cloud bill jumped 35% this month. How do you know whether that is a problem or normal growth?”</strong>
  <ul>
  <li><em>Short model answer:</em> Never judge by the raw total bill alone — compute <strong>unit economics</strong> such as <code>$/1,000 MAU</code> or <code>$/1,000 successful orders</code> (Demo 2). If active users grew 50% and <code>$/1,000 MAU</code> actually dropped, that 35% bill increase is healthy scale. If users stayed flat and <code>$/1,000 MAU</code> spiked, you have a silent cost regression and must break down which layer drifted (compute, egress, logs, replicas, or APIs).</li>
  <li><em>Follow-up “why?”:</em> “Why track both <code>$/1k MAU</code> and <code>$/1k successful transactions</code>?” (Answer: Bots or retry storms can inflate raw request counts without adding real users or orders; tracking per <em>successful</em> transaction catches wasted spend from failures too, as seen in Demo 4 Config B.)</li>
  <li><em>Common mistake:</em> Saying “35% jump is always bad — immediately shrink our servers” without checking traffic growth or unit cost.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 years] “Finance says our cloud invoice is too high, but our API server CPU is already at 60%. Where else would you look to cut 30–40% without touching production reliability?”</strong>
  <ul>
  <li><em>Short model answer:</em> Audit the <strong>five hidden operational bills</strong> first (Demo 1): (1) unattached SSD disks, expired snapshots, and forgotten post-event pre-scale floors; (2) log ingest waste (<code>DEBUG</code> mode, <code>/health</code> probes, full body dumps); (3) uncompressed JSON egress, Cross-AZ chatter, and paid-egress media that belongs on R2 + CDN; (4) always-on dev/staging environments running 24/7 instead of work hours; and (5) extra read replicas added to hide slow unindexed SQL queries.</li>
  <li><em>Follow-up “why?”:</em> “Why does turning off <code>/health</code> logs and enabling gzip often save more than downsizing an EC2 instance?” (Answer: Because log platforms charge per GB ingested and cloud egress charges per GB transferred — Demo 1 measured sample log line size dropping from <code>420 B</code> to <code>139 B</code> and, under its model assumptions of 4 lines/request in <code>DEBUG</code> mode + <code>/health</code> vs. 1 line/request sampled at 15% after cleanup, estimated monthly ingest dropping from <code>62.9 GB</code> to <code>0.8 GB</code>, while gzip measured a <code>95.1%</code> cut on a repetitive catalog JSON payload — real mixed JSON compresses less, yet still cuts egress significantly — with zero reliability risk.)</li>
  <li><em>Common mistake:</em> Suggesting deleting backups, removing Multi-AZ standby, or dropping to a single server instance.</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 years] “We already set an AWS Budget alert at 80% of our monthly budget, yet a bug still burned hundreds of extra dollars before we noticed. Why did that fail, and how do you fix it?”</strong>
  <ul>
  <li><em>Short model answer:</em> A static monthly 80% threshold is a <em>lagging</em> signal — if a daily spend spike happens mid-month (Demo 3 Part B, Day 18), it takes days of bleeding before cumulative spend crosses 80%. Fix it by combining <strong>three layers</strong>: (1) <strong>daily anomaly detection</strong> (such as <code>AWS Cost Anomaly Detection</code> or &ge;<code>1.75&times;</code> the 7-day median with a <code>$20/day</code> floor, paired with real-time app metrics like tokens/requests/GB to overcome cloud billing lag), (2) <strong>end-of-month forecast alerts</strong> (&gt; 115% of budget), and (3) mandatory resource tags (<code>service/env/owner/tier</code>) so the alert routes straight to the owning team — plus hard application/autoscaler caps because alerts alone do not stop spending.</li>
  <li><em>Follow-up “why?”:</em> “Why use a 7-day rolling median instead of a fixed dollar threshold for daily anomaly alerts?” (Answer: As your product grows organically, a fixed dollar limit quickly becomes noisy; a rolling median adapts to normal growth while still catching sudden step-function leaks immediately.)</li>
  <li><em>Common mistake:</em> Treating an email budget notification as a hard spend limit that automatically halts cloud billing.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ years] “Your VP asks you to cut infrastructure cost by 35% next quarter while holding a 99.95% SLO. Walk me through your plan and what you would explicitly refuse to cut.”</strong>
  <ul>
  <li><em>Short model answer:</em> Run the FinOps sequence in order: (1) enforce 100% tag coverage and delete orphan disks/expired snapshots/confirmed-abandoned PostgreSQL replication slots + schedule non-prod off-hours (immediate risk-free savings); (2) target engineering efficiency — add Redis caching on hot reads, enable gzip/brotli + R2/CDN, fix top slow queries via <code>pg_stat_statements</code> to shed redundant replicas, and trim log ingest (Demo 4 Config C proved this cuts spend <code>-54.3%</code> while keeping <code>2</code> app nodes — note that C-failover only tested losing 1 app node before load while Redis stayed alive and warm, so in production pair this with redundant/HA Redis or enough DB/app fallback capacity so Redis itself is not a SPOF); (3) right-size baseline compute to measured headroom and apply 1-year Reserved/Savings Plans only on steady baseline; and (4) put in writing that Tier-0 <code>N+1</code>, PostgreSQL failover standby, continuous WAL PITR, DR drills, and knee headroom are <strong>Red-line non-negotiables</strong> unless leadership formally signs off on lowering the SLO.</li>
  <li><em>Follow-up “why?”:</em> “Why do you optimize usage <em>before</em> purchasing Reserved Instances or Savings Plans?” (Answer: Buying 1–3 year commitments on bloated, un-tuned infrastructure locks you into paying for waste; optimize first, then lock in commitment discounts on the lean baseline.)</li>
  <li><em>Common mistake:</em> Jumping straight to Reserved Instances on wasteful servers, or agreeing to cut standby/backups without documenting the SLO and RPO/RTO impact.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Measure the partial impact of log + gzip cleanup alone (Demo 1):</strong> Run <code>LOG_DEBUG=0 GZIP_API=1 CLEAN_ORPHANS=0 STAGING_SCHEDULE=0 node chay/vhl-2-4-chi-phi/01-hoa-don-an-van-hanh.mjs</code> (Node 22+, no external packages). Observe that cleaning logs and enabling API gzip alone reduces the monthly bill from <code>$1,177.13</code> to <code>$1,105.86</code> (saving <code>$71.27</code> = <code>-6.1%</code>), proving that the biggest remaining hidden bills (<code>$521.76</code>) sit in forgotten pre-scale nodes, snapshot/orphan disk graveyards, media egress, and 24/7 staging!</li>
<li><strong>Stress-test unit economics under lower ARPU and heavier egress (Demo 2):</strong> Run <code>ARPU_USD=0.05 EGRESS_PER_1K_GB=45 node chay/vhl-2-4-chi-phi/02-chi-phi-tren-1000-nguoi-dung.mjs</code>. Confirm that when revenue per user is tight (<code>$0.05/MAU</code>) and egress is heavy (<code>45 GB/1k MAU</code>), the Month 5 silent cost regression crashes gross margin from <code>39.8%</code> down to <code>26.8%</code> (<code>$/1k MAU</code> jumping <code>+21.5%</code> to <code>$36.59</code>), while Month 6 FinOps cleanup restores margin to <code>58.2%</code> (<code>$20.88 / 1k MAU</code>).</li>
<li><strong>Simulate an earlier billing bug on a tighter budget (Demo 3):</strong> Run <code>MONTHLY_BUDGET=700 SPIKE_DAY=10 SPIKE_MULT=2.4 node chay/vhl-2-4-chi-phi/03-finops-nhan-ngan-sach-canh-bao.mjs</code>. Confirm that when a <code>2.4&times;</code> leak starts on Day 10, the static 80% monthly threshold stays blind for <strong>7 full days</strong> (not alerting until Day 17, closing over budget at <code>$861.66</code>), whereas FinOps daily anomaly detection fires immediately on <strong>Day 10</strong> and holds the monthly total to <code>$657.34</code> (saving <code>$204.32</code> vs. the 80% alert).</li>
<li><strong>Push live load higher to 220 req/s on the real HTTP + Redis cluster (Demo 4):</strong> Run <code>LOAD_RPS=220 node chay/vhl-2-4-chi-phi/04-cat-dung-vs-cat-nham-server-that.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>). Verify that under higher load, Dangerous Cut (B) collapses even harder to <code>SLI &lt; 10%</code> (over <code>640</code> timeouts) with cost per 1M successful requests exploding above <code>$14</code>, while BOTH Safe FinOps Cut (C) and its 1-app-node-down <strong>C-failover</strong> check (with warm Redis) keep <code>SLI = 100.0%</code>, <code>p99 &lt;= 20 ms</code> (well below the <code>80 ms</code> SLO), <code>0</code> timeouts, and slash monthly spend by more than <code>60%</code> (down to <code>~$174/month</code>, <code>$0.76 / 1M OK req</code>)!</li>
</ol>
<p><strong>Done when:</strong> You have executed all 4 variations on your machine and verified: (1) Demo 1 custom run outputs <code>$1,105.86</code> (<code>-6.1%</code>); (2) Demo 2 shows T05 illustrative margin dropping to <code>26.8%</code> and T06 recovering to <code>58.2%</code>; (3) Demo 3 catches the Day 10 leak <code>7</code> days earlier than the 80% alert (<code>$657.34</code> vs <code>$861.66</code>); and (4) Demo 4 at <code>220 req/s</code> proves Config C and C-failover (warm Redis) both hold <code>SLI 100.0%</code> and <code>p99 &lt;= 20 ms</code> while costing less than half of Config A and less per month than the broken Config B.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Unit Economics</span><span class="v">Measuring infrastructure cost per unit of business output (e.g., <code>$/1,000 MAU</code> or <code>$/1,000 successful bookings</code>) to separate healthy growth from silent leaks.</span></div>
<div class="kv"><span class="k">Cost Drift</span><span class="v">A silent upward creep in cost per user caused by operational regressions (forgotten scaling floors, debug logs, missing indexes, disabled compression).</span></div>
<div class="kv"><span class="k">Hidden Operational Bills</span><span class="v">Non-compute charges — egress, Cross-AZ transfer, log ingest, unrotated snapshots, orphan SSDs, redundant replicas, and 24/7 staging — that often exceed core server spend.</span></div>
<div class="kv"><span class="k">FinOps (Financial Operations)</span><span class="v">An operational practice uniting Engineering, Finance, and Product around the Inform → Optimize → Operate loop for cloud cost accountability.</span></div>
<div class="kv"><span class="k">Cost Allocation Tags</span><span class="v">Mandatory metadata keys (<code>service</code>, <code>env</code>, <code>owner</code>, <code>tier</code>) attached to every cloud resource so 100% of spend has a clear owner.</span></div>
<div class="kv"><span class="k">Orphan Resources</span><span class="v">Unattached disks, stale snapshots, unused static IPs, and idle dev/preview VMs that keep billing every month while serving zero traffic.</span></div>
<div class="kv"><span class="k">Billing Anomaly Alert</span><span class="v">A daily cost burn-rate alert (e.g., spend &ge; <code>1.75&times;</code> 7-day rolling median) that catches billing leaks on Day 1 instead of waiting for a monthly 80% cap.</span></div>
<div class="kv"><span class="k">Reliability Floor (Red Line)</span><span class="v">Non-negotiable operational safeguards — <code>N+1</code>, Multi-AZ DB standby, WAL PITR, DR drills, and knee headroom — that must NEVER be cut for short-term savings.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Core app compute is rarely the whole invoice: in Demo 1, hidden operational lines (Read Replica, Egress + Cross-AZ, Logs, Snapshot/Orphan disks, and 24/7 Staging) accounted for <strong><code>51.8%</code></strong> (<code>$610.13</code>) of LabFlow’s bill, and cleaning operational waste alone cut total spend by <strong><code>-50.4%</code></strong> (with API gzip saving <code>$15.20</code> and moving media to R2 saving <code>$85.50</code>) without touching <code>N+1</code>, PostgreSQL failover standby, or WAL PITR — and also watch PostgreSQL-specific waste like confirmed-abandoned <code>pg_replication_slots</code> and table/index bloat.</li>
<li>Never judge operational cost health by total dollars alone: Demo 2 showed how <strong><code>$/1,000 MAU</code></strong> (the primary metric to track regardless of whether an app charges fees) cleanly separates healthy scale (T03: bill <code>+41.2%</code>, yet unit cost <code>-2.2%</code>) from silent cost drift (T05: MAU <code>+2.9%</code>, yet unit cost <code>+17.0%</code>).</li>
<li>FinOps starts with mandatory resource tagging (<code>service</code>, <code>env</code>, <code>owner</code>, <code>tier</code>) and weekly orphan sweeps (Demo 3 Part A found <code>26.7%</code> of spend sitting in untagged/orphan resources).</li>
<li>Static monthly 80% budget alerts are too slow: Demo 3 Part B proved that daily anomaly + <code>115%</code> forecast alerting catches a Day 18 leak <strong><code>4</code> days earlier</strong>, saving <code>$154.02</code> — and because real cloud billing feeds (<code>AWS Cost Anomaly Detection</code>, Cost Explorer) lag by hours to a day, pair them with real-time app metrics (tokens/requests/GB) and hard spend caps.</li>
<li>Good engineering cuts cost AND improves reliability simultaneously: in Demo 4 on a real <code>node:http</code> + Redis cluster, cutting <code>N+1</code> down to 1 node crashed SLI to <code>11.7%</code> and raised cost per 1M successful requests 4.6&times; (<code>$2.25 → $10.29</code>), whereas keeping <code>2</code> nodes + adding Redis + gzip + log sampling held <strong><code>100.0%</code> SLI</strong> even after stopping 1 app node before load in <strong>C-failover</strong> while Redis stayed alive and warm (<code>p99 = 4.3–12.5 ms</code> in best-case warm-cache loopback conditions; production needs HA Redis or enough fallback DB/app capacity if cache fails) and cut total spend by <strong><code>-54.3%</code></strong>.</li>
<li>Next, in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-5-lab">Lesson 2.5 (Chapter 2 Lab &amp; Project Milestone 2)</a>, you will combine forecasting, headroom/<code>N+1</code>, autoscaling safety fuses, and unit-cost modeling into a complete Capacity &amp; FinOps Plan for your capstone project.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Capacity Planning &amp; Reliability</span><span class="lc-sub">Foundational SRE guidance connecting demand forecasting, headroom, and efficiency so reliability and cost stay aligned.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Official reference on multi-AZ redundancy, backup resilience, and right-sizing capacity without compromising availability floors.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Official case study showing how Discord reduced 177 Cassandra nodes to 72 ScyllaDB nodes while cutting read p99 from 40–125 ms to 15 ms.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Why backup verification and restore discipline are untouchable Red-line operational costs that must never be neglected.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for <code>node:zlib</code> (gzip/brotli compression) and <code>node:http</code> used in Demos 1 and 4 to measure real byte and latency savings.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for caching hot read paths with TTLs to absorb load cheaply while holding <code>N+1</code> and sub-10 ms tail latency.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Kinh tế đơn vị &amp; FinOps trong vận hành</span>
<h2>Chi phí trên mỗi người dùng: bóc trần hoá đơn ẩn, tính kinh tế đơn vị bằng mã và cắt chi phí mà không cắt độ tin cậy</h2>
<p class="lead">Tới cuối <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>, bạn đã biết dự báo đỉnh tải LabFlow, chừa khoảng dư kèm <code>N+1</code> và tăng máy trước ngày mở đăng ký. Ba mươi ngày sau, tờ hoá đơn sẽ nằm trên bàn bộ phận tài chính — và cú sốc thường không nằm ở tiền thuê máy chủ app. Từng bản sao đọc (read replica) bật thêm, cụm staging quên tắt ban đêm, dòng log <code>DEBUG</code>, ảnh chụp snapshot không có ngày xoá và JSON trả ra không nén âm thầm cộng dồn thành khoản hoá đơn ẩn còn to hơn cả tiền máy chính. Trong bài này, bạn sẽ bóc tách năm khoản hoá đơn ẩn khi vận hành thật; viết mã tính <strong>chi phí trên 1.000 người dùng</strong> và bắt lỗi trôi chi phí ngầm; áp dụng <strong>FinOps (Financial Operations — quản trị tài chính vận hành hạ tầng)</strong> nhập môn với gắn nhãn, ngân sách và cảnh báo bất thường theo ngày; rồi chứng minh trực tiếp trên cụm <code>node:http</code> + Redis thật vì sao cắt nhầm độ tin cậy như <code>N+1</code> lại làm mỗi request <em>thành công</em> đắt gấp nhiều lần, còn tối ưu kỹ thuật giúp giảm cả tiền lẫn độ trễ cùng lúc.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">System Design — 1.3 Mô hình chi phí: VPS, cloud và dịch vụ managed</a> (cùng phần lưu trữ/log ở <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1 — Zero egress: giá của R2</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-2-5-luu-tru">Observability 2.5 — Giữ bao lâu, và cái đó tốn bao nhiêu</a>): bạn đã so sánh VPS với Cloud IaaS và dịch vụ managed trên giấy, biết tính Tổng chi phí sở hữu (TCO) kèm giờ công kỹ sư, đối chiếu đơn giá egress S3 với R2 và thấy vòng lặp agent LLM nhân token thế nào. Bài này <strong>không</strong> giảng lại phần so sánh kiến trúc trên giấy đó, mà bước thẳng vào <strong>ghế người vận hành hằng ngày</strong>: bóc tách hoá đơn ẩn của hệ thống đang chạy, phát hiện suy thoái chi phí đơn vị qua từng tháng, dựng kỷ luật FinOps (gắn nhãn, rà tài nguyên mồ côi, cảnh báo bất thường theo ngày) và kẻ ranh giới rõ ràng giữa chỗ được cắt với chỗ cấm đụng vào độ tin cậy.</p></div>

<h3>1. Hoá đơn vận hành thật sự gồm những gì: máy, băng thông ra, log, bản sao lưu và bản sao CSDL</h3>

<p>Hãy tưởng tượng bạn thuê một chiếc xe tải nhỏ giao hàng cho quán. Lúc tính tiền trên giấy, bạn chỉ nhìn vào tiền thuê xe theo tháng — y hệt lập trình viên backend chỉ nhìn vào đơn giá giờ của một máy chủ app (<code>2 vCPU / 4 GB RAM = $0,08/giờ</code>). Sáu tháng sau mở sổ kế toán ra, tiền thuê xe chưa tới một nửa tổng chi: tiền xăng nổ máy chờ tắc đường, phí cầu đường, tiền gửi bãi qua đêm, bảo hiểm, cộng thêm chiếc xe thuê tăng cường dịp lễ mà ai đó quên trả đã âm thầm ăn sạch nửa ngân sách còn lại. Vận hành hệ thống phần mềm chạy thật cũng y hệt như vậy.</p>

<p>Trong vận hành hằng ngày, <strong>tiền máy lộ thiên (visible compute)</strong> gồm mấy container API production và CSDL chính hiếm khi là thủ phạm gây sốc hoá đơn. Thay vào đó, có <strong>năm khoản hoá đơn ẩn (hidden operational bills)</strong> âm thầm phình to phía sau trong khi bảng theo dõi uptime vẫn xanh rì:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Hoá đơn ẩn 1 · Băng thông ra (Egress) &amp; Cross-AZ</span><span class="lz-v">Phản hồi JSON API gửi trần không nén (10–15 KB mỗi lượt thay vì gzip), ảnh/tài liệu còn nằm trên kho cloud tính phí băng thông ra thay vì R2 miễn phí egress + CDN, và lưu lượng nói chuyện giữa app với DB/replica băng chéo vùng khả dụng (Cross-AZ — cloud lớn tính tiền mỗi GB ở cả hai chiều).</span></div>
<div class="lz-layer"><span class="lz-k">Hoá đơn ẩn 2 · Nạp &amp; đánh chỉ mục Log (Log Ingest)</span><span class="lz-v">Các nền tảng log quản lý thường tính tiền nặng nhất theo <strong>số GB nạp vào</strong>, không chỉ số GB lưu (<a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">Observability 1.4</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-2-dung-luong-chi-phi">Logs 16.2</a>). Chỉ cần quên tắt cờ <code>DEBUG</code>, in cả body/kế hoạch SQL, hoặc log mỗi lượt <code>/health</code> 15 giây/lần là lượng nạp phình rất nhanh — ở Demo 1 bên dưới, <code>DEBUG</code> + <code>/health</code> đẩy kích thước mẫu đo được mỗi dòng từ <code>139 B</code> lên <code>420 B</code>; kết hợp với giả định lưu lượng trong mã Demo 1 (4 dòng/request khi bật <code>DEBUG</code> so với 1 dòng/request và lấy mẫu 15% request 200 sau khi dọn — nguồn gốc của phần lớn mức giảm), lượng log nạp ước tính mỗi tháng nhảy từ <code>0,8 GB</code> lên <code>62,9 GB</code> (ta sẽ đi sâu thêm về lực lượng nhãn chỉ số ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-3-chi-phi-quan-sat">Bài 9.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Hoá đơn ẩn 3 · Bản sao lưu, Snapshot &amp; Ổ đĩa mồ côi</span><span class="lz-v">Lưu trữ WAL liên tục và sao lưu có kiểm thử là thứ BẮT BUỘC giữ (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Bài 6.2</a>). Phần lãng phí ẩn là <strong>nghĩa địa snapshot</strong> (ảnh chụp hằng ngày không có luật tự xoá, để ứ đọng 18 tháng) và <strong>ổ SSD / địa chỉ IP tĩnh mồ côi (orphan volumes)</strong> còn sót lại sau khi đã xoá máy thử nghiệm.</span></div>
<div class="lz-layer"><span class="lz-k">Hoá đơn ẩn 4 · Bản sao CSDL (Replica) &amp; Quên hạ Pre-scale</span><span class="lz-v">Bật thêm bản sao đọc thứ hai chỉ để che giấu một câu truy vấn thiếu chỉ mục, hoặc nâng <code>minInstances</code> từ <code>2</code> lên <code>5</code> trước ngày mở đăng ký (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>) rồi quên hạ xuống, âm thầm khoá cứng tiền máy gấp 2&times;–2,5&times; suốt cả tháng.</span></div>
<div class="lz-layer"><span class="lz-k">Hoá đơn ẩn 5 · Môi trường Staging / Preview chạy 24/7</span><span class="lz-v">Nuôi cả cụm staging và CSDL thử nghiệm chạy đủ 730 giờ/tháng trong khi đội dev chỉ làm việc khoảng 50 giờ/tuần (~220 giờ/tháng) là đốt gần 70% tiền môi trường thử vào văn phòng trống lúc 3 giờ sáng và ngày cuối tuần.</span></div>
</div>

<table>
<thead>
<tr><th>Hạng mục chi phí</th><th>Vì sao âm thầm phình trong vận hành</th><th>Cách phát hiện nhanh</th><th>Cách chữa an toàn (không hạ SLO)</th></tr>
</thead>
<tbody>
<tr><td><strong>Máy chủ App (Compute)</strong></td><td>Quên hạ <code>minInstances</code> sau sự kiện; thuê máy quá cỡ chạy 10% tải</td><td>So mức dùng p95 30 ngày với năng lực cấp phát; kiểm lịch hạ máy</td><td>Tạo cặp lịch tăng–hạ máy cùng lúc; chọn đúng cỡ (right-size) máy nền</td></tr>
<tr><td><strong>Băng thông ra &amp; Cross-AZ</strong></td><td>Chưa bật gzip/brotli cho JSON API; media phát từ origin tính phí; truy vấn chéo AZ dày đặc</td><td>Đo trung bình byte/response và tỉ lệ trúng CDN; soi dòng Data Transfer trên hoá đơn</td><td>Bật gzip/brotli ở nginx/CDN; đưa media công khai lên R2 + CDN; định tuyến đọc ưu tiên cùng AZ</td></tr>
<tr><td><strong>Log &amp; Quan sát</strong></td><td>Quên tắt <code>DEBUG</code> sau khi vá lỗi; log <code>/health</code> 15s/lần; ghi nhiều dòng thừa mỗi request</td><td>Đo số GB log nạp/ngày và top 5 dịch vụ/route sinh log nhiều nhất</td><td>Cấm <code>DEBUG</code> trên prod; bỏ log 200 của <code>/health</code>; 1 dòng JSON gọn/req + lấy mẫu 200</td></tr>
<tr><td><strong>Sao lưu &amp; Ổ đĩa</strong></td><td>Snapshot tạo tay trước migration không ai xoá; ổ SSD rời sau khi huỷ VM</td><td>Chạy script kiểm kê hằng tuần tìm đĩa <code>status=available</code> và snapshot quá hạn</td><td>Đặt luật vòng đời tự xoá (lifecycle: vd giữ 30 ngày + WAL PITR); dọn tài nguyên mồ côi</td></tr>
<tr><td><strong>Bản sao CSDL &amp; Staging</strong></td><td>Dựng thêm replica để gánh SQL chậm; cụm staging/dev chạy suốt đêm và cuối tuần</td><td>Soi CPU/QPS bản sao và truy vấn chậm (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">Bài 5.4</a>); xem lưu lượng ban đêm của staging</td><td>Tối ưu SQL/index trước khi thêm replica; hẹn giờ tự tắt staging ban đêm &amp; cuối tuần</td></tr>
<tr><td><strong>Phình đĩa PostgreSQL (WAL &amp; Bloat)</strong></td><td>Replication slot bỏ quên của một bản sao đã chết khiến PostgreSQL giữ chặt các tệp WAL không chịu thu hồi (làm đầy 100% đĩa và dễ đánh sập máy chính); kho WAL archive không đặt hạn xoá và bản ghi chết (dead tuples) chưa vacuum (bloat) âm thầm làm phình đĩa và bản sao lưu (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-5-bao-tri">Bài 5.5</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Bài 6.2</a>)</td><td>Truy vấn <code>pg_replication_slots</code> tìm dòng <code>active = false</code> và lượng WAL bị giữ; theo dõi dung lượng <code>pg_wal</code> / WAL archive và số dead tuples trong <code>pg_stat_user_tables</code></td><td>Chỉ xoá slot <code>active = false</code> (<code>pg_drop_replication_slot</code>) <strong>sau khi xác nhận với chủ slot rằng consumer đã bỏ hẳn</strong> (standby hay consumer logical chỉ tạm mất kết nối cũng hiện <code>active = false</code>; xoá nhầm có thể buộc dựng lại standby hoặc mất dữ liệu thay đổi) và đặt trần <code>max_slot_wal_keep_size</code>; chỉnh <code>VACUUM</code>/autovacuum để dọn dead tuple dùng lại chỗ trong bảng (thường không trả đĩa cho hệ điều hành), dùng <code>REINDEX INDEX CONCURRENTLY</code> riêng cho chỉ mục phình, còn muốn co bảng cần <code>pg_repack</code> hoặc <code>VACUUM FULL</code> (khoá <code>ACCESS EXCLUSIVE</code>, không chạy giờ cao điểm); xoá WAL archive cũ nhưng vẫn phải giữ đủ WAL từ bản base backup cũ nhất còn dùng cho cửa sổ PITR</td></tr>
</tbody>
</table>

<p><strong>Phân biệt nhanh — Standby (để failover) vs. Read Replica (để gánh đọc):</strong> Trong Demo 1 và Mục 4 bạn thấy bảng tính tách hai dòng CSDL riêng biệt. Trên dịch vụ managed như AWS RDS, <strong>Multi-AZ standby</strong> là bản dự phòng bị động nằm ở vùng khả dụng khác, <em>không</em> phục vụ truy vấn đọc từ ứng dụng mà chỉ chờ tiếp quản khi máy chính hỏng. Vì LabFlow dùng <strong>PostgreSQL tự quản (self-managed)</strong>, thứ tương đương trực tiếp là một <strong>streaming standby đồng bộ hoặc bất đồng bộ</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Bài 5.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Bài 5.2</a>) chuyên lo failover. Ngược lại, <strong>Read Replica (bản sao đọc)</strong> sinh ra để san tải truy vấn đọc (danh sách, báo cáo, tìm kiếm) khỏi máy chính. Dù streaming standby trên PostgreSQL tự quản về mặt kỹ thuật có thể mở cho đọc (<code>hot_standby</code>), các đội production vẫn hạch toán vai trò standby failover tách riêng với các bản sao đọc dựng thêm để truy vấn báo cáo nặng không làm trễ nhân bản hay chậm chuyển dự phòng — và tuyệt đối đừng dựng thêm read replica chỉ để che giấu một câu SQL thiếu index.</p>

<h4>Demo 1 — Đo thật tỉ lệ nén bằng <code>node:zlib</code> và bóc trần 5 khoản hoá đơn ẩn</h4>
<p>Chạy <code>chay/vhl-2-4-chi-phi/01-hoa-don-an-van-hanh.mjs</code> trên Node 22+ (không cần gói ngoài). <strong>Phần A</strong> tạo mẫu phản hồi JSON <code>/api/v1/rooms</code> 40 phòng của LabFlow cùng 2.000 dòng log truy cập thực tế, rồi đo trực tiếp số byte giảm được bằng module tích hợp sẵn <code>node:zlib</code> (<code>gzipSync</code> và <code>brotliCompressSync</code>). <strong>Phần B</strong> lắp đúng các kích thước vừa đo vào hệ thống LabFlow 25.000 MAU (40 triệu request/tháng) với đơn giá cloud tham chiếu ghi rõ là minh hoạ, tách riêng tiết kiệm từ gzip API với chuyển media sang R2, đối chiếu hoá đơn khi chưa dọn với sau khi làm vệ sinh vận hành — giữ nguyên 100% <code>N+1</code> app node, PostgreSQL Multi-AZ / streaming standby, 1 read replica, Redis và lưu trữ WAL PITR liên tục:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-4-chi-phi/01-hoa-don-an-van-hanh.mjs (do that bang zlib + tinh hoa don)</span>
const rawApiBuf = Buffer.from(makeCatalogPayload(), 'utf8');
const gzApiBuf = zlib.gzipSync(rawApiBuf, { level: 6 });
const brApiBuf = zlib.brotliCompressSync(rawApiBuf);

const debugLogBuf = Buffer.from(makeLogLines(true, 2000), 'utf8');
const cleanLogBuf = Buffer.from(makeLogLines(false, 2000), 'utf8');
const cleanLogGz = zlib.gzipSync(cleanLogBuf, { level: 6 });

<span class="tok-comment">// Giu nguyen Primary + Standby + Redis + 1 Read Replica + WAL PITR;</span>
<span class="tok-comment">// 2.4 la trung binh theo gio (2 node nen N+1 + autoscale gio cao diem) so voi ket o 5.0 node ca thang.</span>
const effectiveAppNodes = cleanOrphans ? 2.4 : 5.0;
const snapshotGb = cleanOrphans ? 240 : 2800; <span class="tok-comment">// 30 ngay xoay vong vs 18 thang quen xoa snapshot</span>
const orphanDiskGb = cleanOrphans ? 0 : 600;  <span class="tok-comment">// 3 o dia SSD 200 GB cua may test da xoa</span></code></pre>

<pre><code class="language-bash">node chay/vhl-2-4-chi-phi/01-hoa-don-an-van-hanh.mjs</code></pre>

<p>Kết quả chạy thật (tất định) đo trên máy soạn (macOS arm64, Node 26.8.1 — kích thước nén payload và log đo trực tiếp bằng <code>node:zlib</code>; các đơn giá USD là giả định tham chiếu để minh hoạ, khi lập dự toán thật bạn thay bằng bảng giá nhà cung cấp của mình):</p>

<div class="out">=== DEMO 1: HOA DON AN TRONG VAN HANH PRODUCTION LABFLOW (25.000 MAU) ===
Luu y: Kich thuoc payload/log do that bang node:zlib; don gia USD la gia dinh minh hoa.

PHAN A: DO THAT TI LE NEN BANG NODE:ZLIB (TREN MAU DU LIEU LABFLOW)
- Payload /api/v1/rooms (40 phong): tho=11.40 KB (11675 B) | gzip=0.56 KB (576 B, giam 95.1%) | brotli=0.42 KB (giam 96.4%)
  (Luu y: 95-96% la can tren voi JSON tong hop lap cau truc; JSON production co nhieu text khac nhau thuong nen kem hon)
- Mau 2.000 dong log: DEBUG+health=820.3 KB (420 B/dong) vs SACH (bo /health)=203.6 KB (139 B/dong), gzip con 7.1 KB

PHAN B: SO SANH HOA DON THANG — MAC DINH CHUA DON vs SAU VE SINH VAN HANH (GIU NGUYEN N+1, STANDBY, PITR)
Hang muc                       | Chua don (USD) | Ti trong | Sau don sach | Ti trong | Tiet kiem
-------------------------------+----------------+----------+--------------+----------+----------
1. Compute App (TB 5-&gt;2.4n/h)  |       $ 292.00 |    24.8% |     $ 140.16 |    24.0% |  $ 151.84
2. DB Primary+Standby+Redis    |       $ 275.00 |    23.4% |     $ 275.00 |    47.1% |  $   0.00
3. DB Read Replica             |       $  95.00 |     8.1% |     $  95.00 |    16.3% |  $   0.00
4a. API Egress (gzip)+Cross-AZ |       $  25.37 |     2.2% |     $   4.57 |     0.8% |  $  20.80
4b. Media Egress (origin-&gt;R2)  |       $  85.50 |     7.3% |     $   0.00 |     0.0% |  $  85.50
5. Log (ingest + luu tru)      |       $  56.76 |     4.8% |     $   0.70 |     0.1% |  $  56.06
6. Backup/WAL/Snapshot/Dia rac |       $ 217.50 |    18.5% |     $  29.50 |     5.0% |  $ 188.00
7. Moi truong Staging/Preview  |       $ 130.00 |    11.0% |     $  39.18 |     6.7% |  $  90.82
TONG HOA DON THANG             |       $1177.13 |   100.0% |     $ 584.10 |   100.0% |  $ 593.03

=&gt; Truoc khi don: cac khoan AN (Replica + Egress + Log + Snapshot/Dia + Staging) chiem $610.13 (51.8% tong hoa don)!
=&gt; Tach rieng egress: API gzip 188.5 -&gt; 19.6 GB (-$15.20), Media sang R2 950.0 -&gt; 0.0 GB (-$85.50), Cross-AZ 420 -&gt; 140 GB (-$5.60).
=&gt; Rieng log ingest giam tu 62.9 GB -&gt; 0.8 GB/thang (-$56.06).
=&gt; Tiet kiem tong cong: $593.03/thang (-50.4%) MA KHONG CAT N+1, STANDBY HAY PITR (nho kiem headroom/N+1 sau khi ha pre-scale).</div>

<p>Đọc kỹ bảng trên — đó là lý do kỹ sư vận hành có kinh nghiệm luôn mở bảng kê chi tiết từng dòng trước khi nghĩ tới chuyện hạ cấu hình máy chủ production:</p>
<ul>
<li><strong>Hơn nửa hoá đơn nằm ngoài tiền máy app và CSDL lõi:</strong> Trước khi dọn, năm dòng ẩn (Bản sao đọc, Egress + Cross-AZ, Log, Snapshot/Ổ đĩa rác, Staging 24/7) cộng lại là <strong><code>$610,13</code> — chiếm tới <code>51,8%</code></strong> tổng hoá đơn <code>$1.177,13</code>.</li>
<li><strong>Tách bạch nén API khỏi chuyển media sang R2 — và hiểu giới hạn của nén:</strong> Ở Phần A, JSON tổng hợp 40 phòng co từ <code>11,40 KB</code> (<code>11.675 B</code>) xuống <strong><code>0,56 KB</code> (<code>576 B</code>) với gzip (<code>-95,1%</code>)</strong> và <strong><code>0,42 KB</code> với brotli (<code>-96,4%</code>)</strong>. Hãy coi 95%–96% là <strong>cận trên</strong> với JSON lặp cấu trúc và trùng chuỗi mô tả; JSON production thật chứa nhiều văn bản riêng biệt của người dùng hoặc token ngẫu nhiên thường nén kém hơn nhiều (còn ảnh/video vốn đã nén sẵn). Ở Phần B, khi tách riêng từng cần gạt sẽ thấy rõ <code>$106,30</code> tiền egress tiết kiệm đến từ đâu: <strong>gzip API</strong> giảm egress API từ <code>188,5 → 19,6 GB</code> (<code>-$15,20</code>), tối ưu <strong>Cross-AZ</strong> tiết kiệm <code>420 → 140 GB</code> (<code>-$5,60</code>), còn phần lớn nhất (<strong><code>-$85,50</code></strong>) đến từ việc <strong>chuyển <code>950 GB</code> media tĩnh sang R2</strong>!</li>
<li><strong>Vệ sinh vận hành cắt một nửa hoá đơn — kèm kiểm lại khoảng dư và <code>N+1</code>:</strong> Vì sao dòng Compute App ghi <code>5,0 → 2,4</code>? Con số <code>2,4</code> KHÔNG phải thuê máy lẻ, mà là <strong>số node trung bình theo giờ trên 730 giờ/tháng</strong> (<code>2</code> node nền nguyên cho <code>N+1</code> phần lớn thời gian + autoscale lên 3–4 node vào giờ cao điểm), so với việc kẹt cứng ở <code>5</code> node nguyên cả tháng do quên hạ pre-scale sau sự kiện. Mỗi khi hạ pre-scale, <strong>luôn kiểm lại khoảng dư (headroom) và <code>N+1</code> đã đo ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a></strong> để tải đỉnh hằng ngày vẫn nằm an toàn dưới điểm gãy! Kết hợp gọn log từ 4 dòng <code>DEBUG</code>/request + <code>/health</code> xuống 1 dòng/request và lấy mẫu 15% (kéo lượng nạp tháng ước tính từ <code>62,9</code> xuống <code>0,8 GB</code>), dọn 18 tháng snapshot ứ đọng cùng 3 ổ SSD mồ côi (<code>-$188,00</code>) và đặt lịch tắt staging ban đêm (<code>-$90,82</code>), hoá đơn giảm từ <code>$1.177,13</code> xuống <strong><code>$584,10</code> (<code>-50,4%</code>)</strong> — trong khi cắt đúng <strong><code>$0,00</code></strong> khỏi Primary + Standby + Redis + Read Replica + WAL PITR!</li>
</ul>

<p>Để nghĩa địa snapshot và kho log lạnh không bao giờ mọc lại, hãy gắn luật vòng đời tự động (lifecycle policy) ngay trên kho đối tượng thay vì nhớ tay đi xoá (đoạn JSON này không chạy trong bài — cần bucket S3/R2 thật; tác động tiền tương đương đã tính ở Demo 1 phía trên):</p>

<pre><code class="language-json"><span class="tok-comment">// s3-r2-lifecycle-policy.json (cu phap tham khao — can bucket S3/R2; tac dong da tinh o Demo 1)</span>
{
  "Rules": [
    {
      "ID": "expire-cold-logs-after-90d",
      "Filter": { "Prefix": "logs/" },
      "Status": "Enabled",
      "Expiration": { "Days": 90 }
    },
    {
      "ID": "expire-temp-uploads-after-7d",
      "Filter": { "Prefix": "tmp-uploads/" },
      "Status": "Enabled",
      "Expiration": { "Days": 7 },
      "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 2 }
    },
    {
      "ID": "expire-old-db-basebackups-after-35d",
      "Filter": { "Prefix": "pg-backups/daily/" },
      "Status": "Enabled",
      "Expiration": { "Days": 35 }
    }
  ]
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đi cắt từng $15 trên CSDL production trong khi bỏ quên $400 tiền snapshot cũ, ổ đĩa mồ côi và máy pre-scale quên hạ.</strong> Hãy để ý thêm dòng <code>AbortIncompleteMultipartUpload</code> trong luật vòng đời ở trên: khi trình duyệt sinh viên bị rớt mạng giữa chừng lúc đang tải lên tệp video 2 GB, các mảnh tải dở sẽ nằm ẩn vĩnh viễn trong bucket và âm thầm tính tiền lưu trữ tháng này qua tháng khác nếu bạn không bật luật tự huỷ tải dở! Luôn soát toàn bộ khoản ngoài compute trước khi động vào máy <strong>Tier-0</strong> (hệ thống lõi tối quan trọng — chết là người dùng tê liệt ngay, như đăng nhập và đặt phòng lab).</p></div>

<h3>2. Chi phí trên 1.000 người dùng tính bằng mã: kinh tế đơn vị và phát hiện trôi chi phí</h3>

<p>Giả sử tiệm bánh ngọt gần trường tháng này thấy hoá đơn bột mì và tiền điện tăng từ 20 triệu lên 28 triệu đồng (<code>+40%</code>). Chủ tiệm nên mừng hay nên lo? Bạn hoàn toàn <strong>không thể trả lời</strong> nếu chỉ nhìn con số tổng! Nếu đơn bánh tăng <code>+60%</code> khiến giá vốn mỗi chiếc bánh <em>giảm</em> từ 10.000 đồng xuống 8.750 đồng, hoá đơn tăng <code>+40%</code> là tin vui của một tiệm đang ăn nên làm ra. Ngược lại, nếu đơn bánh đứng yên mà giá vốn vọt lên 14.000 đồng vì ai đó quên tắt lò nướng suốt đêm, bạn đang bị rò tiền nghiêm trọng.</p>

<p>Vận hành hệ thống lớn cũng vậy: chỉ nhìn tổng số USD trên hoá đơn tháng sẽ khiến bạn mù giữa <strong>tăng trưởng khoẻ mạnh (healthy growth)</strong> và <strong>suy thoái hiệu suất / trôi chi phí ngầm (cost drift)</strong>. Trước khi vào công thức, nắm nhanh ba thuật ngữ kinh doanh hay gặp trong báo cáo FinOps: <strong>MAU (Monthly Active Users — người dùng hoạt động hằng tháng)</strong> là số người dùng duy nhất tương tác ít nhất một lần trong 30 ngày; <strong>ARPU (Average Revenue Per User — doanh thu trung bình trên mỗi người dùng)</strong> là doanh thu tháng chia cho MAU; còn <strong>Biên lợi nhuận gộp hạ tầng (Gross Margin %)</strong> bằng <code>(Doanh thu − Hạ tầng) / Doanh thu × 100%</code> (phần trăm doanh thu còn lại sau khi trừ tiền hạ tầng). Vì LabFlow là ứng dụng lab sinh viên không thu phí, Demo 2 dùng con số <code>$0,12/MAU/tháng</code> làm <strong>doanh thu quy đổi giả định</strong> (ví dụ mức ngân sách nội bộ nhà trường cấp trên mỗi sinh viên hoạt động) chỉ để minh hoạ phép tính biên lợi nhuận — còn <strong>cột chính bạn cần học và theo dõi</strong> ở mọi sản phẩm (dù có thu phí hay nội bộ miễn phí) là <strong><code>$/1.000 MAU</code></strong> (và <code>$/1.000 lượt đặt phòng</code>). Hãy tính <strong>Kinh tế đơn vị (Unit Economics — chi phí hạ tầng trên mỗi đơn vị giá trị kinh doanh)</strong> bằng mã đều đặn mỗi tháng hoặc mỗi tuần:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · Gom số</span><span class="lz-t">Hoá đơn chi tiết + chỉ số nghiệp vụ</span><span class="lz-d">Tách hoá đơn tháng thành 3 giỏ: Cố định/bậc thang (máy, DB), Bán biến đổi (log, backup) và Biến đổi thuần (egress, SMS/AI), đặt cạnh số người dùng hoạt động (MAU) và lượt giao dịch thành công.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · Chuẩn hoá</span><span class="lz-t">Chia cho từng 1.000 đơn vị</span><span class="lz-d">Tính <code>$/1.000 MAU</code>, <code>$/1.000 lượt đặt phòng thành công</code> và <code>Biên lợi nhuận gộp %</code> (<code>(Doanh thu − Hạ tầng) / Doanh thu</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · Đối chiếu</span><span class="lz-t">Biến động Hoá đơn vs. Chi phí đơn vị</span><span class="lz-d"><strong>Hoá đơn &uarr; + Chi phí đơn vị &darr;</strong> = lợi thế quy mô khoẻ mạnh. <strong>Hoá đơn &uarr; + Chi phí đơn vị &uarr;</strong> = rò rỉ vận hành ngầm (trôi chi phí!).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · Truy nguyên</span><span class="lz-t">Khoanh đúng tầng đang trôi</span><span class="lz-d">Xem giỏ nào tăng trên mỗi 1k người dùng (Máy/Replica? Log? Egress?) rồi nối thẳng về bản deploy, cờ cấu hình hay truy vấn thiếu index vừa lọt lên.</span></div>
</div>

<table>
<thead>
<tr><th>Chỉ số kinh tế đơn vị</th><th>Công thức</th><th>Dùng tốt nhất cho</th><th>Khi chỉ số này nhảy vọt, nó tố cáo điều gì?</th></tr>
</thead>
<tbody>
<tr><td><strong>Chi phí / 1.000 MAU</strong></td><td><code>Tổng hạ tầng tháng / (MAU / 1.000)</code></td><td>Đo sức khoẻ tổng thể và so trực tiếp với doanh thu trên mỗi người dùng (ARPU)</td><td>Cấp phát máy quá tay, quên hạ pre-scale, hoặc chi phí egress/AI mỗi người tăng</td></tr>
<tr><td><strong>Chi phí / 1.000 lượt đặt phòng (hoặc đơn hàng)</strong></td><td><code>Tổng hạ tầng tháng / (Giao dịch thành công / 1.000)</code></td><td>Gắn chặt tiền vận hành với luồng tạo ra giá trị thật</td><td>Tỉ lệ lỗi/thử lại cao, hoặc bot bơm lưu lượng mà không sinh giao dịch thật</td></tr>
<tr><td><strong>Chi phí / 1 triệu request thành công</strong></td><td><code>Tổng hạ tầng tháng / (Request 2xx / 1.000.000)</code></td><td>So hiệu suất kỹ thuật giữa các bản phát hành API</td><td>Hồi quy kích thước payload, trượt cache, hoặc vỡ SLO làm hụt số request 2xx</td></tr>
<tr><td><strong>Biên lợi nhuận gộp hạ tầng (%)</strong></td><td><code>(Doanh thu − Hạ tầng) / Doanh thu × 100%</code></td><td>Kiểm tra xem sàn chi phí biến đổi có ăn mòn tiền trả lương &amp; phát triển sản phẩm không</td><td>Chi phí biến đổi (egress, SMS, LLM) phình nhanh hơn doanh thu khi tăng quy mô</td></tr>
</tbody>
</table>

<h4>Demo 2 — Theo dõi 6 tháng kinh tế đơn vị của LabFlow và bắt quả tang lỗi trôi chi phí ở Tháng 5</h4>
<p>Chạy <code>chay/vhl-2-4-chi-phi/02-chi-phi-tren-1000-nguoi-dung.mjs</code> (Node 22+, không cần gói ngoài, tất định). Chương trình mô phỏng 6 tháng vận hành thật của LabFlow khi tăng từ <code>12.000</code> lên <code>45.000 MAU</code>: hưởng lợi thế quy mô đều đặn ở <strong>T02–T04</strong> (gồm đỉnh đầu kỳ T04), rơi vào <strong>suy thoái ẩn ở T05</strong> (MAU gần như đi ngang <code>34k → 35k</code>, nhưng quên hạ <code>minInstances=5</code>, bật thêm bản sao đọc #2 để gánh truy vấn thiếu index, lỡ tắt gzip ở một route và quên tắt log <code>DEBUG</code>), rồi <strong>phục hồi sau FinOps ở T06</strong>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-4-chi-phi/02-chi-phi-tren-1000-nguoi-dung.mjs (bat troi chi phi don vi)</span>
const total = fixedStep + logCost + backupCost + egressCost + notifyCost;
const per1kMau = total / (m.mau / 1000);
const per1kBook = total / (m.bookings / 1000);
const grossMarginPct = ((m.mau * ARPU_USD - total) / (m.mau * ARPU_USD)) * 100;

const billPct = ((r.total - prev.total) / prev.total) * 100;
const unitPct = ((r.per1kMau - prev.per1kMau) / prev.per1kMau) * 100;
<span class="tok-comment">// Bao dong troi chi phi ngay khi $/1k MAU vot &gt; 15%, du tong hoa don nhin co ve "khong qua soc"</span>
if (unitPct &gt; 15) diag = &#96;BOI CHI (bill &#36;{billPct.toFixed(0)}%, $/1k +&#36;{unitPct.toFixed(1)}%)&#96;;</code></pre>

<pre><code class="language-bash">node chay/vhl-2-4-chi-phi/02-chi-phi-tren-1000-nguoi-dung.mjs</code></pre>

<p>Kết quả chạy thật (tất định) đo trên máy soạn (macOS arm64, Node 26.8.1 — đơn giá minh hoạ):</p>

<div class="out">=== DEMO 2: KINH TE DON VI (UNIT ECONOMICS) &amp; PHAT HIEN TROI CHI PHI (COST DRIFT) ===
Gia dinh: Doanh thu quy doi ARPU=$0.12/MAU/thang | Egress chuan=18 GB/1k MAU (don gia minh hoa).

Thang              |    MAU | Tong hoa don | $/1k MAU | $/1k Book | Bien LN | Chan doan so voi thang truoc
-------------------+--------+--------------+----------+-----------+---------+-----------------------------
T01 (On dinh)      |  12000 | $     482.34 | $  40.20 | $   10.05 |   66.5% | Moc khoi diem
T02 (Tang truong)  |  18000 | $     530.01 | $  29.45 | $    7.16 |   75.5% | TOI UU TOT (bill +10%, $/1k -26.7%)
T03 (Mo them khoa) |  26000 | $     748.57 | $  28.79 | $    6.81 |   76.0% | ON DINH (bill +41%, $/1k -2.2%)
T04 (Dinh dau ky)  |  34000 | $     928.89 | $  27.32 | $    5.02 |   77.2% | TOI UU TOT (bill +24%, $/1k -5.1%)
T05 (Suy thoai an) |  35000 | $    1119.23 | $  31.98 | $    7.72 |   73.4% | BOI CHI (bill +20%, $/1k +17.0%)
T06 (Sau FinOps)   |  45000 | $     879.67 | $  19.55 | $    4.29 |   83.7% | TOI UU TOT (bill -21%, $/1k -38.9%)

PHAN RA CO CAU TREN 1.000 MAU (T04 vs T05 SUY THOAI vs T06 SAU FINOPS):
- T04 (Dinh dau ky) : Co dinh/bac thang=$17.75 | Log+Backup=$1.18 | Egress+Notify=$8.39 =&gt; Tong=$27.32/1k MAU
- T05 (Suy thoai an): Co dinh/bac thang=$21.63 | Log+Backup=$2.30 | Egress+Notify=$8.05 =&gt; Tong=$31.98/1k MAU
- T06 (Sau FinOps)  : Co dinh/bac thang=$12.12 | Log+Backup=$1.07 | Egress+Notify=$6.36 =&gt; Tong=$19.55/1k MAU
=&gt; Bai hoc: Chi nhin "tong hoa don" se nham giua T03 (tang tot: bill +41.2%, nhung $/1k GIAM 2.2%) voi T05 (tang doc: MAU +2.9%, nhung $/1k VOT +17.0%).
=&gt; Sau sua 4 loi van hanh o T06: MAU tang len 45.000 nhung hoa don giam $239.56/thang ($/1k MAU tu $31.98 xuong $19.55).</div>

<p>Đặt <strong>T03</strong> và <strong>T05</strong> cạnh nhau — đây chính là bảng số biến một lập trình viên thành người biết ra quyết định vận hành bằng dữ liệu:</p>
<ul>
<li><strong>T03 có mức tăng tổng hoá đơn mạnh hơn (<code>+41,2%</code>), nhưng lại là tháng rất khoẻ mạnh:</strong> Thêm node app thứ 3 và bản sao đọc đầu tiên đẩy tổng tiền từ <code>$530,01</code> lên <code>$748,57</code>, nhưng vì sinh viên hoạt động tăng từ <code>18k</code> lên <code>26k</code>, đơn giá thực chất <strong>giảm</strong> từ <code>$29,45</code> xuống <code>$28,79 / 1k MAU</code> (<code>-2,2%</code>) và biên lợi nhuận quy đổi minh hoạ tăng lên <code>76,0%</code>.</li>
<li><strong>T05 nhìn tổng hoá đơn có vẻ “nhẹ” hơn (<code>+20%</code>), nhưng lại là rò rỉ nặng:</strong> MAU chỉ nhích <code>+2,9%</code> trong khi <code>$/1k MAU</code> vọt <strong><code>+17,0%</code></strong> (<code>$27,32 → $31,98</code>) và <code>$/1k lượt đặt phòng</code> vọt tới <strong><code>+53,8%</code></strong> (<code>$5,02 → $7,72</code>)! Dòng phân rã 3 giỏ chỉ thẳng thủ phạm: giỏ Cố định/bậc thang nhảy <code>$17,75 → $21,63</code> (quên hạ 5 node + thêm replica thừa) còn Log+Backup tăng gần gấp đôi (<code>$1,18 → $2,30</code>).</li>
<li><strong>T06 chứng minh sức mạnh của kỷ luật FinOps:</strong> Sửa đúng 4 lỗi vận hành giúp LabFlow phục vụ tới <strong><code>45.000 MAU</code></strong> (đông hơn T05 gần <code>+29%</code>) mà tổng hoá đơn vẫn <em>giảm</em> được <code>$239,56/tháng</code>, kéo cột chỉ số chính xuống mức thấp nhất <strong><code>$19,55 / 1k MAU</code></strong> (biên lợi nhuận quy đổi minh hoạ đạt <code>83,7%</code> trên mốc giả định <code>$0,12/MAU</code>)!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hoảng hốt vì tổng hoá đơn tăng trong giai đoạn tăng trưởng khoẻ, hoặc chủ quan vì tổng hoá đơn nhìn phẳng trong khi chi phí đơn vị âm thầm tăng.</strong> Luôn đọc <em>tổng chi phí</em> và <em>chi phí đơn vị (<code>$/1k MAU</code>, <code>$/1k giao dịch thành công</code>)</em> thành một cặp. Nếu sếp yêu cầu “đóng băng hoá đơn cloud ở $500 mãi mãi” trong lúc người dùng tăng gấp đôi, cách duy nhất để làm theo là bóp chết khoảng dư và phá vỡ SLO; ngược lại, nếu không ai theo dõi <code>$/1k MAU</code>, mỗi lần trôi ngầm 15–20% sẽ cộng dồn cho tới khi tiền máy nuốt sạch biên lợi nhuận.</p></div>

<h3>3. FinOps nhập môn trong vận hành hằng ngày: gắn nhãn, ngân sách và cảnh báo hoá đơn</h3>

<p>Hãy hình dung bốn sinh viên FPTU thuê chung một căn hộ dùng chung một công tơ điện và một kệ đồ ăn. Không ai ghi tên lên đồ của mình, không ai ghi sổ xem ai quên tắt điều hoà phòng trống, và cả nhà chẳng ai nhìn đồng hồ điện cho tới khi chủ nhà nhét tờ hoá đơn cuối tháng qua khe cửa. Kết quả: ai cũng đổ lỗi cho nhau, và tháng sau tiền điện còn cao hơn. <strong>FinOps (Financial Operations — quản trị tài chính đám mây kết nối Kỹ thuật, Tài chính và Sản phẩm)</strong> giải đúng bài toán quy trách nhiệm đó cho hạ tầng, bằng vòng lặp ba giai đoạn liên tục (bạn sẽ học sâu hơn ở góc kiến trúc cloud trong <a href="/courses/cloud-architecture">Cloud Architecture</a>):</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Inform (Minh bạch &amp; Gắn nhãn — Tagging)</div><div class="lz-nsub">Mọi máy ảo, ổ đĩa, CSDL, bucket và snapshot BẮT BUỘC phải mang 4 nhãn phân bổ chi phí: <code>service</code>, <code>env</code>, <code>owner</code>, và <code>tier</code>. Tài nguyên không nhãn là hố đen đốt tiền — hãy coi “thiếu nhãn” như một bài test CI bị đỏ!</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Optimize (Tối ưu — Dọn rác, Đúng cỡ &amp; Gói cam kết)</div><div class="lz-nsub">Xoá ổ đĩa rời và snapshot quá hạn, hẹn tắt staging ngoài giờ làm, bật nén và bộ đệm, chỉnh đúng cỡ máy nhàn rỗi, và chỉ <em>sau khi</em> đã sạch rác mới mua <strong>Reserved/Savings Plans</strong> (gói cam kết dùng cloud 1–3 năm để được giảm giá sâu cho phần tải nền 24/7 ổn định).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Operate (Vận hành — Ngân sách, Cảnh báo &amp; Nhịp rà soát)</div><div class="lz-nsub">Gắn cảnh báo hoá đơn nhiều tầng (bất thường theo ngày + dự báo cuối tháng + ngân sách thực chi) thẳng vào Slack/PagerDuty và họp rà chi phí đơn vị cạnh SLO mỗi tháng (xem thêm <a href="/courses/object-storage/learn?lessonSlug=os-7-3-budgets">Object Storage 7.3 — Budget, alert và forensic sau incident</a>).</div></div></div>
</div>

<h4>Vì sao cảnh báo tĩnh “chạm 80% ngân sách tháng” luôn quá muộn</h4>
<p>Còn nhớ <strong>cảnh báo theo tốc độ đốt (burn-rate alerting)</strong> cho ngân sách lỗi ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a> không? Cảnh báo hoá đơn tuân theo đúng quy luật đó! Nếu ngân sách tháng là <code>$800</code> (bình thường chi <code>~$21/ngày</code>) và một lỗi retry làm chi tiêu ngày tăng <code>2,9&times;</code> (tới <code>~$63/ngày</code> ngày thường trong Demo 3) từ Ngày 18, cảnh báo ngây thơ “báo tôi khi tổng chi tháng chạm 80% (<code>$640</code>)” sẽ im lặng suốt <strong>bốn ngày trời</strong> trong lúc bạn đốt oan hơn <code>$150</code>. Nặng hơn, nếu lỗi xảy ra từ Ngày 2, theo chuỗi chi tiêu của Demo 3 thì hết Ngày 11 tổng chi mới khoảng <code>$633</code> (chưa chạm <code>$640</code>) — tới tận <strong>Ngày 12</strong> cảnh báo 80% mới chịu kêu! Do đó FinOps thực chiến luôn chồng <strong>ba tầng cảnh báo hoá đơn</strong>:</p>

<table>
<thead>
<tr><th>Tầng cảnh báo</th><th>Điều kiện kích hoạt</th><th>Tốc độ phát hiện</th><th>Hành động khi cảnh báo kêu</th></tr>
</thead>
<tbody>
<tr><td><strong>Tầng 1 · Bất thường theo ngày (Cost Burn Rate)</strong></td><td>Chi phí ngày &ge; <code>1,75&times;</code> trung vị 7 ngày gần nhất VÀ &ge; sàn <code>$20/ngày</code> (tránh báo nhiễu ở tài khoản nhỏ)</td><td>Nhiều giờ tới ~24 giờ trên dữ liệu hoá đơn cloud (<code>AWS Cost Anomaly Detection</code>); <strong>vài phút</strong> nếu có cảnh báo tự đo ở ứng dụng</td><td>Điều tra ngay: soát bản deploy mới, lượng log, số node autoscaler, egress và lượt gọi API/LLM</td></tr>
<tr><td><strong>Tầng 2 · Dự báo cuối tháng (Forecasted EOM)</strong></td><td>Chi phí ước tính tới cuối tháng &gt; <code>115%</code> ngân sách tháng</td><td>Sau 1–3 ngày khi chi phí nhích dần</td><td>Đưa vào buổi họp FinOps tuần; truy vết rò rỉ chậm (snapshot phình, replica thừa, staging)</td></tr>
<tr><td><strong>Tầng 3 · Mốc thực chi tích luỹ (50% / 80% / 100%)</strong></td><td>Tổng chi cộng dồn trong tháng chạm 50%, 80%, 100%</td><td>Chậm (lưới chốt cuối)</td><td>Đồng bộ giữa kỹ thuật và tài chính; ở mốc trần trên dịch vụ co giãn phụ trợ (vd job AI), kích hoạt cắt tự động</td></tr>
</tbody>
</table>

<p><strong>Lưu ý thực tế về độ trễ dữ liệu hoá đơn cloud:</strong> Hệ thống tổng hợp cước của nhà cung cấp (như AWS Cost Explorer, AWS Budgets hay <strong>AWS Cost Anomaly Detection</strong>) không cập nhật theo từng giây — dữ liệu thường trễ từ <strong>nhiều giờ tới gần một ngày (24 giờ)</strong> trước khi hiện lên báo cáo. Vì vậy kết quả “báo ngay trong cùng ngày” ở Demo 3 chỉ đúng trên sổ chi tiêu mô phỏng đã chốt cuối ngày. Khi chạy production thật, hãy ghép đôi công cụ có sẵn của nhà cung cấp (<strong>AWS Cost Anomaly Detection</strong> để phủ toàn bộ tài khoản cloud) với <strong>cảnh báo tự đo ngay từ ứng dụng</strong> (đọc trực tiếp từ metric/log của mình: <em>số token LLM/phút, số request/giây, số GB egress/giờ hoặc GB log đã ghi/giờ</em>) — lớp tự đo này báo chỉ sau vài phút trước khi hoá đơn cloud kịp nhảy số.</p>

<h4>Demo 3 — Kiểm toán gắn nhãn, quét tài nguyên mồ côi và so cảnh báo 80% tháng với cảnh báo bất thường theo ngày</h4>
<p>Chạy <code>chay/vhl-2-4-chi-phi/03-finops-nhan-ngan-sach-canh-bao.mjs</code> (Node 22+, không cần gói ngoài, tất định). <strong>Phần A</strong> kiểm toán danh mục 14 tài nguyên cloud của LabFlow theo bộ 4 nhãn bắt buộc (<code>service</code>, <code>env</code>, <code>owner</code>, <code>tier</code>), tính tỉ lệ chi phí vô chủ và danh sách tài nguyên mồ côi thu hồi được ngay (ổ SSD rời, VM test AI rảnh 1% CPU, 45 snapshot quá hạn, IP tĩnh không gắn máy). <strong>Phần B</strong> chạy sổ chi tiêu 30 ngày (ngân sách <code>$800/tháng</code>) có sự cố tăng chi <code>2,9&times;</code> từ Ngày 18, cho đua tốc độ giữa cảnh báo tĩnh 80%/100% tháng với bộ phát hiện bất thường theo ngày + dự báo cuối tháng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-4-chi-phi/03-finops-nhan-ngan-sach-canh-bao.mjs (Phan B: bat bat thuong ngay + du bao)</span>
const prev7 = dailySpend.slice(i - 7, i);
const med7 = median(prev7);
const recent3Avg = dailySpend.slice(Math.max(0, i - 2), i + 1).reduce((a, b) =&gt; a + b, 0) / Math.min(3, i + 1);
const projectedEom = cumNoGuard + recent3Avg * (DAYS - day);

if (today &gt;= med7 * ANOMALY_MULT &amp;&amp; today &gt;= MIN_ANOMALY_USD) {
  finopsAlertDay = day; <span class="tok-comment">// Bao ngay tren so ngay khi vuot nen va san $20/ngay!</span>
} else if (projectedEom &gt; MONTHLY_BUDGET * (FORECAST_PCT / 100)) {
  finopsAlertDay = day; <span class="tok-comment">// Bat cac vet ro ri cham vuot du bao 115% truoc khi het thang</span>
}</code></pre>

<pre><code class="language-bash">node chay/vhl-2-4-chi-phi/03-finops-nhan-ngan-sach-canh-bao.mjs</code></pre>

<p>Kết quả chạy thật (tất định) đo trên máy soạn (macOS arm64, Node 26.8.1 — đơn giá minh hoạ):</p>

<div class="out">=== DEMO 3: FINOPS NHAP MON — GAN NHAN, KIEM KE MO COI &amp; CANH BAO HOA DON ===

PHAN A: KIEM TOAN NHAN (TAGGING) &amp; TAI NGUYEN MO COI (14 TAI NGUYEN)
- Tong chi phi dang chay: $854.50/thang
- Dat chuan du 4 nhan (service, env, owner, tier): $626.70 (73.3%)
- Thieu nhan / vo chu (untagged):                  $227.80 (26.7%)
- Tai nguyen mo coi / nhan roi co the thu hoi:     $227.80/thang (26.7%)

Phan bo chi phi theo nhan service:
  - labflow-db                : $ 461.00 ( 53.9%)
  - labflow-api               : $ 175.20 ( 20.5%)
  - (KHONG CO NHAN service)   : $ 163.80 ( 19.2%)
  - labflow-cache             : $  45.00 (  5.3%)
  - labflow-media             : $   9.50 (  1.1%)
Danh sach tai nguyen can xu ly (thieu nhan / mo coi):
  - vol-orphan-01    | $ 25.00/th | trang thai=unattached-47d  | thieu: service, owner, tier
  - vol-orphan-02    | $ 40.00/th | trang thai=unattached-91d  | thieu: service, env, owner, tier
  - vm-test-ai-09    | $ 88.00/th | trang thai=idle-cpu-1pct   | thieu: service, owner, tier
  - snap-legacy-45x  | $ 64.00/th | trang thai=expired-gt-90d  | thieu: owner, tier
  - ip-unused-03     | $ 10.80/th | trang thai=unattached-30d  | thieu: service, env, owner, tier

PHAN B: CANH BAO NGAN SACH ($800/thang) KHI NGAY 18 PHAT SINH LOI TANG CHI 2.9x
- Chi phi binh thuong: ~$21.00/ngay | Tu ngay 18: nhay len ~$62.73/ngay
- Khong co canh bao nao:                     ket thang $1140.60 (vuot ngan sach $340.60)
- Canh bao nguong thang 80% / 100% (cham):   bao 80% o Ngay 22, 100% o Ngay 25 -&gt; sua o Ngay 22 =&gt; tong $822.18
- Canh bao FinOps (bat thuong ngay+du bao):  bao NGAY o Ngay 18 (chi ngay $62.73 &gt;= 1.75x trung vi 7n ($21.63) &amp; san $20 | du bao EOM=$843) -&gt; sua trong 24h =&gt; tong $668.16
=&gt; FinOps bao som hon 4 ngay, cuu truc tiep $154.02 so voi canh bao 80% thang (va $472.44 so voi de troi).</div>

<p>Để ý hai sự thật vận hành rút ra ngay từ Demo 3:</p>
<ul>
<li><strong>Tài nguyên thiếu nhãn gần như luôn trùng khớp với tài nguyên mồ côi:</strong> Ở Phần A, <code>100%</code> trong năm khoản mồ côi/nhàn rỗi (<code>$227,80/tháng = 26,7%</code> toàn bộ cụm!) đều thiếu nhãn <code>owner</code> và <code>tier</code> — bởi chẳng ai dám xoá một ổ đĩa hay VM không ghi tên chủ vì sợ nhỡ đụng nhầm đồ của người khác.</li>
<li><strong>Cảnh báo bất thường theo ngày thắng cảnh báo tĩnh 80% tới 4 ngày trọn vẹn:</strong> Khi chi tiêu ngày nhảy từ trung vị <code>$21,63</code> lên <code>$62,73</code> ở Ngày 18, FinOps hú còi ngay trong <strong>Ngày 18</strong>, giữ tổng hoá đơn cuối tháng ở <strong><code>$668,16</code></strong> (an toàn dưới ngân sách <code>$800</code>), còn cảnh báo tĩnh 80% ngủ im tới <strong>Ngày 22</strong> — khiến cả tháng vẫn lố ngân sách lên <code>$822,18</code> (mất oan <code>$154,02</code>).</li>
</ul>

<p>Trên AWS, bạn bật song song cả thông báo thực chi (<code>ACTUAL</code> ở 80%) lẫn dự báo (<code>FORECASTED</code> ở 115%, khớp đúng Tầng 2 và Demo 3) bằng AWS Budgets — đi kèm <strong>AWS Cost Anomaly Detection</strong> để bắt cú nhảy theo ngày (đoạn lệnh AWS CLI này không chạy trong bài — cần tài khoản AWS thật; logic cảnh báo tương đương đã chạy ở Demo 3 Phần B phía trên):</p>

<pre><code class="language-bash"><span class="tok-comment"># Cu phap AWS Budgets CLI tham khao — can tai khoan AWS; nguong khop Bang &amp; Demo 3 (115% du bao / 80% thuc chi)</span>
aws budgets create-budget &#92;
  --account-id 123456789012 &#92;
  --budget '{"BudgetName":"labflow-prod-monthly","BudgetLimit":{"Amount":"800","Unit":"USD"},"TimeUnit":"MONTHLY","BudgetType":"COST"}' &#92;
  --notifications-with-subscribers '[
    {"Notification":{"NotificationType":"FORECASTED","ComparisonOperator":"GREATER_THAN","Threshold":115,"ThresholdType":"PERCENTAGE"},
     "Subscribers":[{"SubscriptionType":"EMAIL","Address":"ops-finops@example.com"}]},
    {"Notification":{"NotificationType":"ACTUAL","ComparisonOperator":"GREATER_THAN","Threshold":80,"ThresholdType":"PERCENTAGE"},
     "Subscribers":[{"SubscriptionType":"EMAIL","Address":"ops-finops@example.com"}]}
  ]'</code></pre>

<h4>Góc kẻ xấu — Đào tiền ảo chui (Cryptojacking), lộ khoá cloud/API và tấn công khuếch đại hoá đơn</h4>
<p>Dưới con mắt kẻ xấu, một tài khoản cloud không có giám sát chi tiêu hoặc một API co giãn không trần chẳng khác gì máy tính và tiền miễn phí. Hai kịch bản đánh thẳng vào ví rất hay gặp ngoài đời thật là: (1) <strong>lộ khoá IAM hoặc khoá API LLM</strong> (lỡ đẩy lên repo công khai hay lộ tệp <code>.env</code> — xem kỹ cách quản lý bí mật ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">Bài 7.3</a>) — các bot quét tự động phát hiện trong vài phút để dựng hàng loạt máy GPU đào tiền ảo ở những vùng bạn chẳng bao giờ mở xem, hoặc hút cạn hạn mức API; và (2) <strong>tấn công đốt ví (Denial-of-Wallet / EDoS)</strong> cố tình bắn vào các tuyến đắt tiền không qua cache (tìm kiếm nặng, xuất PDF, chat AI, tải tệp có phí egress) để thổi phồng hoá đơn mà không làm sập trang (chặn ở cửa bằng giới hạn tần suất ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>, WAF/DDoS ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-2-waf-ddos">Bài 8.2</a>, và sẽ học sâu hơn ở <a href="/courses/ddos-protection">DDoS Protection</a>). Phòng thủ cần bốn chốt: (a) quyền tối thiểu IAM kèm luật chặn dòng máy đắt/vùng lạ (từ chối tạo máy GPU nếu dự án không dùng), (b) cấm bí mật trong Git + quét lộ tự động, (c) giới hạn tần suất ở biên + trần chi tiêu cứng theo ngày cho API co giãn, và (d) <strong>cảnh báo tự đo theo thời gian thực ở ứng dụng (token/request/GB) kết hợp cảnh báo bất thường hoá đơn cloud theo ngày</strong> để phát hiện sớm thay vì chờ sao kê thẻ tháng sau.</p>

<div class="note-ct"><strong>Thói quen giữ chi phí thật trên cuongthai.com:</strong> Mọi nguyên tắc FinOps trong bài này đều đã được áp dụng thu nhỏ trên chính <code>cuongthai.com</code>: (1) chuyển việc build ảnh Docker ra khỏi VPS production 6 GB RAM về máy nhà (12 nhân / 31 GB RAM) giúp không phải nâng gói VPS 24/7 đắt hơn nhiều lần chỉ để đỡ đỉnh RAM lúc build (từng bị OOM <code>exit 137</code> và cache Docker phình <code>7,6 GB</code> trên chính đĩa chứa PostgreSQL); (2) lưu ảnh/video trên Cloudflare R2 để triệt tiêu nỗi lo hoá đơn băng thông ra; (3) cổng LLM khoá chặt trần token mỗi người/ngày (có giá trị mặc định an toàn kể cả khi quên biến môi trường), <strong>trần tiền theo ngày hai mức</strong> (mức mềm cắt việc AI chạy nền trước; mức cứng cắt toàn bộ), và đặt mọi việc AI chạy nền <strong>mặc định TẮT</strong> sau sự cố quên một biến khiến hệ sáng nào cũng tự sinh bài và tính tiền; và (4) sau sự cố ngày <strong>10/10/2026</strong> khi chạy test ở máy cá nhân bằng khoá R2 thật (làm rác 98 tệp trên bucket production và gửi nhầm hàng chục email thật), môi trường ngoài production nay bắt buộc chạy “hộp cát” lưu trữ và email để test không bao giờ làm bẩn dữ liệu hay hoá đơn production.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng “cảnh báo ngân sách” sẽ tự động cắt chi tiêu, hoặc dùng chung khoá giữa dev/test và production.</strong> Cảnh báo ngân sách trên cloud (như email AWS Budgets) chỉ là <em>thông báo</em>, KHÔNG phải cầu dao — mặc định cloud vẫn tiếp tục trừ tiền vượt quá 100% trừ khi bạn gắn thêm hành động tự động (budget action) hoặc đặt trần cứng ngay trong ứng dụng (như trần mềm/cứng LLM của <code>cuongthai.com</code>) cùng cầu chì <code>maxInstances</code> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>).</p></div>

<h3>4. Chỗ được cắt và chỗ KHÔNG được cắt: giảm chi phí mà không giảm độ tin cậy</h3>

<p>Hãy tưởng tượng một hãng hàng không muốn tiết kiệm nhiên liệu trước chuyến bay đường dài. Ranh giới giữa giảm trọng lượng thông minh và cắt giảm tự sát cực kỳ rạch ròi: bạn <em>được</em> bỏ xe đẩy đồ ăn trống, tạp chí giấy dư thừa và thùng hàng rỗng; bạn <strong>tuyệt đối không</strong> tháo động cơ thứ hai (<code>N+1</code>), rút cạn bình xăng dự phòng (khoảng dư headroom), hay rút phích hộp đen (sao lưu &amp; nhật ký kiểm toán) chỉ để đạt KPI tiết kiệm nhiên liệu quý này!</p>

<p>Khi ban lãnh đạo yêu cầu bộ phận kỹ thuật “cắt 30% hoá đơn cloud quý tới”, người thiếu kinh nghiệm thường bấm cắt thứ <em>dễ bấm nhất</em> trên giao diện: tắt Multi-AZ standby, hạ <code>minInstances</code> xuống <code>1</code>, hay bỏ hẳn môi trường staging và diễn tập phục hồi — biến khoản tiết kiệm 30% ngắn hạn thành một sự cố sập hệ thống trả giá gấp trăm lần vài tháng sau. Kỹ sư SRE dày dạn dùng <strong>Ma trận Xanh – Vàng – Đỏ</strong> rất dứt khoát:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">XANH · Cắt mạnh tay (Không rủi ro độ tin cậy)</span><span class="lz-v">Xoá ổ đĩa rời &amp; snapshot quá hạn; xoá replication slot PostgreSQL ở trạng thái <code>active = false</code> (<code>pg_replication_slots</code>) <em>chỉ sau khi xác nhận với chủ slot rằng consumer đã bỏ hẳn</em> (standby hay consumer logical chỉ tạm mất kết nối cũng hiện <code>active = false</code>, xoá nhầm có thể buộc dựng lại standby hoặc mất dữ liệu thay đổi); chỉnh <code>VACUUM</code>/autovacuum để dọn dead tuple dùng lại chỗ trong bảng (thường không trả đĩa cho hệ điều hành), dùng <code>REINDEX INDEX CONCURRENTLY</code> riêng cho chỉ mục phình, còn muốn co bảng cần <code>pg_repack</code> hoặc <code>VACUUM FULL</code> (khoá <code>ACCESS EXCLUSIVE</code>, không chạy giờ cao điểm); xoá WAL archive cũ nhưng vẫn phải giữ đủ WAL từ bản base backup cũ nhất còn dùng cho cửa sổ PITR; hẹn tắt dev/staging ban đêm &amp; cuối tuần; bật nén HTTP (gzip/brotli); chuyển media tĩnh lên R2 + CDN miễn phí egress; cắt log <code>DEBUG</code> + <code>/health</code> và lấy mẫu 200; sửa SQL chậm/thêm index để dẹp read replica thừa; chỉnh đúng cỡ máy chạy rảnh trên mốc p95; mua Reserved/Savings Plans (gói cam kết 1–3 năm giảm giá sâu) cho tải nền 24/7 chắc chắn.</span></div>
<div class="lz-layer"><span class="lz-k">VÀNG · Chỉ cắt khi có chữ ký đồng thuận đánh đổi SLO</span><span class="lz-v">Hạ các tính năng Tier-2 (tính năng phụ như thống kê, xuất báo cáo, trợ lý AI phụ) xuống chạy 1 AZ hoặc model rẻ/chậm hơn; nới TTL bộ đệm cho dữ liệu ít nhạy; chuyển hệ thống phụ từ warm-standby DR sang <strong>pilot-light DR</strong> (chỉ nuôi sẵn lớp sao chép dữ liệu tối thiểu ở vùng dự phòng, khi có thảm hoạ mới bật máy chủ ứng dụng — rẻ hơn nhưng thời gian khôi phục RTO dài hơn, ghi rõ trong <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Bài 6.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">ĐỎ · CẤM CẮT trên hệ thống Tier-0 Production</span><span class="lz-v">Trên <strong>Tier-0</strong> (hệ thống lõi tối quan trọng), không bao giờ cắt <code>N+1</code> xuống còn <code>N=1</code>; không tắt bản standby failover của PostgreSQL (Multi-AZ standby trên dịch vụ managed hoặc streaming standby tự quản) cho dữ liệu giao dịch lõi; không tắt lưu trữ WAL liên tục / sao lưu ra khỏi máy / diễn tập phục hồi có bấm giờ (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Bài 6.4</a>); không bóp khoảng dư xuống dưới <strong>điểm gãy / điểm đầu gối đã đo</strong> (<em>knee</em> — ngưỡng tải mà từ đó độ trễ p99 ngừng tăng đều và dựng đứng lên, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>); không cắt vá lỗi bảo mật hay cảnh báo SLI lõi.</span></div>
</div>

<h4>Hai bằng chứng ngoài đời thật: Discord (2022–2023) và GitLab (2017)</h4>
<ul>
<li><strong>Bằng chứng kỹ thuật giỏi vừa giảm tiền VỪA tăng độ tin cậy — Discord (2022–2023):</strong> Theo bài viết kỹ thuật chính thức của Discord (<em>How Discord Stores Trillions of Messages</em>, 03/2023), đầu năm 2022 kho tin nhắn của họ phình tới <strong>177 nút Cassandra</strong> với độ trễ đuôi khó chịu. Thay vì cắt bừa dự phòng, họ chuyển sang <strong>72 nút ScyllaDB</strong> (giảm hơn 59% số máy chủ CSDL!) kết hợp lớp dịch vụ dữ liệu viết bằng Rust có gom request trùng (request coalescing). Kết quả: <strong>ít máy phải trả tiền hơn hẳn MÀ trải nghiệm lại nhanh vượt trội</strong> — độ trễ <code>p99</code> đọc tin cũ tụt từ <code>40–125 ms</code> xuống <code>15 ms</code>, ghi từ <code>5–70 ms</code> xuống <code>5 ms</code> (phân tích chi tiết ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Bài 12.5</a>).</li>
<li><strong>Bằng chứng cái giá của việc lơ là lớp an toàn dữ liệu — GitLab.com (31/01/2017):</strong> Theo postmortem chính thức của GitLab, sau khi tải spam làm bản sao CSDL trễ và kỹ sư xoá nhầm thư mục dữ liệu trên máy CHÍNH, các cơ chế sao lưu kỳ vọng đều không dùng được (<code>pg_dump</code> hỏng im lặng do lệch phiên bản, email báo lỗi bị chặn), buộc phải phục hồi từ một bản chụp LVM làm cho staging và mất khoảng sáu giờ dữ liệu production (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">Bài 12.4</a>). Đừng bao giờ coi tiền lưu sao lưu và công diễn tập phục hồi là “chi phí thừa để cắt”.</li>
</ul>

<h4>Demo 4 — Chứng minh sống trên cụm <code>node:http</code> + Redis thật: Cắt nhầm vs. Cắt đúng kiểu FinOps (kèm thử mất 1 node app)</h4>
<p>Chạy <code>chay/vhl-2-4-chi-phi/04-cat-dung-vs-cat-nham-server-that.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a> và gói <code>ioredis</code> của phòng lab). Script tự bật bộ cân bằng tải HTTP thật (<code>127.0.0.1:19835</code>), các backend kiểu Express thật (<code>19836..19838</code>) và một <code>redis-server</code> tạm thật (<code>19839</code>), phục vụ <strong>đúng cùng mẫu payload 40 phòng <code>11,40 KB</code> (<code>11.675 B</code>) như Demo 1</strong>. Dưới cùng một <strong>tải mô hình MỞ (open-loop) <code>160 req/s</code></strong> (SLO: <code>SLI &gt;= 99%</code>, <code>p99 &lt;= 80 ms</code>), ta đo trực tiếp độ trễ, số timeout, số byte truyền đi, số byte log sinh ra rồi quy đổi sang hoá đơn tháng minh hoạ và <strong>chi phí trên mỗi 1 triệu request <em>thành công</em></strong> qua bốn lượt chạy:</p>
<ul>
<li><strong>Cấu hình A (Chưa tối ưu):</strong> <code>3</code> node, không cache Redis (mọi request chạm khe DB 28 ms), không gzip (<code>11.675 B</code> JSON thô), log <code>DEBUG</code> dày đặc.</li>
<li><strong>Cấu hình B (CẮT NHẦM — cắt độ tin cậy):</strong> Cắt <code>3</code> node xuống còn <strong><code>1</code> node</strong> (xoá sổ <code>N+1</code> và khoảng dư) và bỏ qua Redis để “tiết kiệm tiền máy”, trong khi vẫn để nguyên egress thô và log DEBUG.</li>
<li><strong>Cấu hình C (CẮT ĐÚNG — FinOps kỹ thuật):</strong> Giữ nguyên <strong><code>2</code> node</strong>, đầu tư thêm Redis (<code>+$45/tháng</code>, lưu trực tiếp buffer phản hồi gzip thật và làm nóng sẵn theo Bài 2.3), bật nén <code>gzip</code> thật (<code>11.675 B → 576 B</code>) và gọn log chỉ lấy mẫu 10% lượt 200 thành công.</li>
<li><strong>Cấu hình C-failover (Thử mất 1 node app trước khi bắn tải, khi Redis còn sống và nóng):</strong> Bật cùng cụm <code>2</code> node của Cấu hình C rồi tắt 1 node app <em>trước</em> khi bắn tải để 1 node còn lại gánh 100% tải <code>160 req/s</code> trong điều kiện Redis còn sống và cache trúng 100%. Lưu ý đúng phạm vi: phép thử này chỉ kiểm mất 1 node app khi Redis còn sống và nóng; <strong>chưa</strong> kiểm mất Redis, cache nguội hay mất node giữa chừng!</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-2-4-chi-phi/04-cat-dung-vs-cat-nham-server-that.mjs (duong xu ly request do that)</span>
let bodyBuf = useGzip ? ROOMS_GZ_BUF : ROOMS_RAW_BUF; <span class="tok-comment">// 576 B so voi 11.675 B (cung mau Demo 1)</span>
if (useCache &amp;&amp; redis) {
  const hitBuf = await redis.getBuffer(cacheKey);
  if (hitBuf) { cacheHits++; bodyBuf = hitBuf; }
  else { cacheMisses++; await acquireDb(); await sleep(dbDelayMs); releaseDb(); await redis.set(cacheKey, bodyBuf, 'EX', 60); }
} else {
  await acquireDb(); await sleep(dbDelayMs); releaseDb();
}
res.end(bodyBuf);
bytesSent += bodyBuf.length;</code></pre>

<pre><code class="language-bash">node chay/vhl-2-4-chi-phi/04-cat-dung-vs-cat-nham-server-that.mjs</code></pre>

<p>Kết quả một lần chạy thật đo trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2 — độ trễ cụ thể dao động nhẹ tuỳ máy, nhưng khoảng cách giữa A, B và C/C-failover luôn cực kỳ rõ rệt):</p>

<div class="out">=== DEMO 4: CAT CHI PHI DUNG (FINOPS) VS CAT NHAM DO TIN CAY TREN CUM HTTP + REDIS THAT ===
Cum node:http (127.0.0.1:19835) + Redis that (19839) | Tai mo hinh MO: 160 req/s trong 3.2s | SLO: SLI &gt;= 99%, p99 &lt;= 80ms
Payload /api/v1/rooms (cung mau Demo 1): tho=11675 B (11.40 KB) vs gzip=576 B (0.56 KB, giam 95.1%)

--- A. Chua toi uu (3 node, ko Redis, ko gzip, log DEBUG) ---
  Do that: OK=512/512 (SLI 100.0%) | TimeO=0 | p50=29.2ms | p99=30.9ms | [DAT SLO]
  Byte/req gui: response=11675 B | log=455 B | Redis HIT=0
  Quy doi thang (minh hoa): May+Redis=$175.20 | Egress=$162.34 | Log=$35.13 =&gt; Tong=$372.66/th | $2.25 / 1M req OK
--- B. CAT NHAM (1 node bo N+1, ko Redis, ko gzip, DEBUG) ---
  Do that: OK=60/512 (SLI 11.7%) | TimeO=452 | p50=220.0ms | p99=220.0ms | [VO SLO!]
  Byte/req gui: response=8369 B | log=327 B | Redis HIT=0
  Quy doi thang (minh hoa): May+Redis=$58.40 | Egress=$116.36 | Log=$25.28 =&gt; Tong=$200.04/th | $10.29 / 1M req OK
--- C. CAT DUNG (2 node N+1 + Redis + gzip + log gon 10%) ---
  Do that: OK=512/512 (SLI 100.0%) | TimeO=0 | p50=0.6ms | p99=4.3ms | [DAT SLO]
  Byte/req gui: response=576 B | log=8 B | Redis HIT=512
  Quy doi thang (minh hoa): May+Redis=$161.80 | Egress=$8.01 | Log=$0.62 =&gt; Tong=$170.43/th | $1.03 / 1M req OK
--- C-failover. MAT 1 NODE APP (tat truoc tai -&gt; 1 node song + Redis nong + gzip) ---
  Do that: OK=512/512 (SLI 100.0%) | TimeO=0 | p50=0.7ms | p99=12.5ms | [DAT SLO]
  Byte/req gui: response=576 B | log=8 B | Redis HIT=512
  Quy doi thang (minh hoa): May+Redis=$161.80 | Egress=$8.01 | Log=$0.63 =&gt; Tong=$170.44/th | $1.03 / 1M req OK

=&gt; Cat nham (B) giam tien may tu $175.20 xuong $58.40 nhung lam SLI sap xuong 11.7% (TimeO=452) va chi phi tren moi 1M req THANH CONG tang vot tu $2.25 len $10.29!
=&gt; Cat dung (C) giu 2 node + Redis ($45) + gzip + loc log: SLI=100.0%, p99=4.3ms, hoa don giam tu $372.66 xuong $170.43/thang (-54.3%).
=&gt; C-failover (chi kiem mat 1 node app truoc tai khi Redis song &amp; nong): 1 node con lai ganh 160 req/s (SLI=100.0%, p99=12.5ms); chua kiem mat Redis, cache nguoi hay mat node giua chung.
   (Luu y: p99 vai ms la con so trong dieu kien dep nhat voi cache nong loopback 3.2s; do tre production thuong cao hon.)</div>

<p>Hãy đóng khung kết quả này để nhớ suốt sự nghiệp — nó đập tan định kiến sai lầm rằng “giảm chi phí luôn phải đánh đổi độ tin cậy”:</p>
<ul>
<li><strong>Cấu hình B (Cắt nhầm) là một ảo giác tài chính:</strong> Cắt từ 3 node xuống 1 node đúng là kéo tiền máy từ <code>$175,20</code> xuống <code>$58,40</code> và tổng hoá đơn tháng xuống <code>$200,04</code> — <strong>nhưng SLI sập thẳng xuống <code>11,7%</code> (<code>452/512</code> request chết timeout!)</strong> và <strong>chi phí trên mỗi 1 triệu request <em>thành công</em> tăng gấp 4,6 lần, từ <code>$2,25</code> lên <code>$10,29</code></strong>. Bỏ ra <code>$200,04</code> mỗi tháng để làm hỏng 88% lượt truy cập của người dùng không phải là “tiết kiệm”.</li>
<li><strong>Cấu hình C (Cắt đúng kiểu FinOps) thắng cả A lẫn B — và hiểu đúng giới hạn của C-failover:</strong> Chi thêm <code>$45</code> gắn Redis nhưng giữ vững <code>2</code> node, bật nén <code>gzip</code> (<code>11.675 → 576 B</code>, giảm <code>95,1%</code>) và dọn nhiễu log (<code>455 → 8 B/req</code>) đã giữ <strong><code>SLI = 100,0%</code></strong>, giảm tổng hoá đơn tháng tới <strong><code>-54,3%</code></strong> (<code>$372,66 → $170,43</code> — thậm chí còn RẺ HƠN cả cấu hình B 1 node đang sập!), và chia hơn đôi chi phí mỗi 1 triệu request thành công xuống <strong><code>$1,03</code></strong>. Ở lượt <strong>C-failover</strong>, tắt 1 trong 2 node app trước khi bắn tải cho thấy 1 node còn lại vẫn gánh trọn <code>160 req/s</code> với <code>SLI = 100,0%</code> và <code>0</code> timeout (<code>p99 = 12,5 ms</code>) — <strong>nhưng phép thử này chỉ kiểm mất 1 node app khi Redis còn sống và nóng (cache trúng 100%); chưa kiểm mất Redis, cache nguội hay mất node giữa chừng.</strong> Nhẩm nhanh sẽ thấy ngay: nếu Redis chết hoặc cache nguội, 1 node app ở đây chỉ có <code>3 khe DB / 28 ms ≈ 107 req/s</code>, không gánh nổi <code>160 req/s</code> — nên một Redis đơn sẽ trở thành <strong>điểm chết duy nhất (SPOF)</strong>. Trên production thật, bạn phải dùng <strong>Redis có dự phòng (HA / Replication / Sentinel / Cluster)</strong> hoặc giữ đủ năng lực DB/app để trụ được khi mất cache.</li>
<li><strong>Đọc con số <code>p99 = 4,3 ms</code> (C) / <code>12,5 ms</code> (C-failover) một cách tỉnh táo:</strong> Vì Redis được làm nóng sẵn trên chính máy cục bộ (loopback) trong cửa sổ ngắn <code>3,2 giây</code> (đạt <code>HIT = 512/512</code>, không có cache miss hay request ghi), đây là <strong>con số trong điều kiện đẹp nhất (cache nóng, loopback)</strong>, KHÔNG phải con số production thực tế (độ trễ thật thường cao hơn nhiều). Trên production thật, độ trễ mạng chéo máy/AZ, lượt cache miss phải gọi lại PostgreSQL, lưu lượng ghi và tạm dừng GC sẽ đẩy p99 cao hơn nhiều — hãy luôn đo trên tải trộn đọc–ghi trong cửa sổ đủ dài trước khi chốt cấu hình.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — cắt <code>N+1</code>, tắt Multi-AZ standby hay bỏ diễn tập sao lưu để đạt KPI cắt chi phí cuối quý.</strong> Tắt máy dự phòng hay hạ <code>minInstances</code> xuống <code>1</code> tạo ra con số giảm tiền tức thì cực kỳ đẹp mắt trên bảng tính tháng sau — bởi “bảo hiểm độ tin cậy” lúc nào cũng trông như lãng phí vào mọi ngày nắng đẹp, cho tới đúng một buổi chiều mất một AZ hoặc lỡ tay chạy nhầm migration. Luôn làm sạch 100% danh sách Xanh (rác, mồ côi, log, egress, SQL, hẹn giờ, gói cam kết) trước khi bàn tới danh sách Vàng, và từ chối bằng văn bản mọi yêu cầu cắt vùng Đỏ trên hệ Tier-0.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>KPI chi phí đơn vị đặt ngay cạnh SLO trong báo cáo vận hành hằng tháng:</strong> Đội SRE/Platform trưởng thành không bao giờ báo cáo “hoá đơn cloud” đứng một mình. Bảng điểm mỗi dịch vụ luôn có hai dòng song hành: <em>Độ tin cậy</em> (SLI so với SLO, ngân sách lỗi còn lại) và <em>Hiệu suất đơn vị</em> (<code>$/1.000 MAU</code> hoặc <code>$/1 triệu request</code>) kèm biến động theo tháng — để không ai “ăn gian” tiền bằng cách âm thầm phá độ tin cậy, và cũng không ai “ăn gian” độ tin cậy bằng cách ném gấp 10 lần phần cứng vào đoạn code lười tối ưu.</li>
<li><strong>Ép buộc gắn nhãn ngay trong Infrastructure-as-Code (CI/CD):</strong> Thay vì đi nhắc miệng từng dev gắn tag, công ty chặn luôn pull request Terraform/Pulumi/chính sách cloud nếu có bất kỳ tài nguyên nào thiếu <code>service</code>, <code>env</code>, <code>owner</code> hoặc <code>tier</code>. Tài nguyên dev vô chủ sẽ tự động bị báo lên Slack hằng tuần và tắt tự động nếu không ai nhận.</li>
<li><strong>Phiên soát bất thường và quét rác 15 phút mỗi tuần:</strong> Cảnh báo bất thường theo ngày bắn thẳng vào kênh Slack của đúng đội sở hữu (không chìm trong hòm thư kế toán), đi kèm job tự động mỗi tuần liệt kê ổ đĩa rời, load balancer rảnh, môi trường preview cũ và DB thừa cấu hình.</li>
<li><strong>Tối ưu mức dùng TRƯỚC, mua gói cam kết SAU:</strong> Các đội luôn chỉnh đúng cỡ máy, bật nén/cache và đặt lịch tắt staging <em>trước khi</em> mua gói cam kết 1–3 năm (Reserved Instances / Savings Plans — chỉ mua cho phần tải nền 24/7 chắc chắn, không bao giờ mua cho đỉnh sự kiện vài ngày!). Khi cần đổi nhà cung cấp hay chuyển giai đoạn, đội lập kế hoạch chuyển sạch như ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-4-chi-phi-doi-nha-cung-cap">Deploy lên VPS — 14.4 Chi phí và chuyển sang máy chủ mới không mất dữ liệu</a>.</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống — 10:15 sáng giữa tuần mở đăng ký LabFlow:</strong> Cảnh báo bất thường hoá đơn theo ngày của FinOps réo trên Slack: chi tiêu cloud dự kiến hôm nay vọt lên gấp <strong><code>3,5&times;</code></strong> trung vị 7 ngày ngay giữa giờ sinh viên đang đổ vào đăng ký phòng lab. Một bạn trong nhóm hoảng hốt đề xuất “tắt ngay bản PostgreSQL Multi-AZ standby và hạ app từ 4 node xuống 2 node để cầm máu tiền”. <strong>Chặn ngay ý đó lại</strong> — đi đúng 5 bước sau để bịt vòi rỉ tiền MÀ KHÔNG làm sập giờ cao điểm:</p>
<ol>
<li><strong>Khoá chặt hàng rào Đỏ trước tiên (phút 0–2):</strong> Tuyên bố rõ trong kênh trực: không ai được đụng vào <code>N+1</code> app node, PostgreSQL Multi-AZ standby, Redis hay lưu trữ WAL khi đang có tải đỉnh. Nhớ Demo 4 Cấu hình B: cắt máy giữa giờ cao điểm gây sập ngay lập tức MÀ chi phí trên mỗi request thành công lại tăng vọt.</li>
<li><strong>Bắt đúng hạng mục đang nhảy tiền theo nhãn và dịch vụ (phút 2–6):</strong> Mở bảng phân tích hoá đơn trực tiếp gom theo nhãn <code>service</code> và loại phí (Compute vs. Data Transfer/Egress vs. Log vs. API/LLM ngoài). Đối chiếu ngay sổ thay đổi 24 giờ gần nhất (deploy vừa đẩy, sự kiện autoscale).</li>
<li><strong>Khắc phục đúng thủ phạm bằng cần gạt an toàn, lùi được (phút 6–15):</strong>
  <ul>
  <li>Nếu vọt ở <strong>Log</strong>: đổi mức log từ <code>DEBUG</code> về <code>INFO</code> qua cấu hình động/env và tắt log <code>/health</code> (giảm tiền ngay tức thì, không ảnh hưởng người dùng).</li>
  <li>Nếu vọt ở <strong>API ngoài / LLM / Bot</strong>: gạt công tắc ngắt nhánh tính năng Tier-2 (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Bài 3.5</a>) hoặc siết trần mềm theo ngày + giới hạn tần suất ở biên (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>).</li>
  <li>Nếu vọt ở <strong>Egress</strong>: kiểm ngay tỉ lệ trúng cache CDN và header <code>Content-Encoding: gzip</code> — chỉ một lần deploy nhầm <code>Cache-Control: no-store</code> có thể làm egress từ máy chủ gốc tăng rất mạnh, mức tăng phụ thuộc trực tiếp vào tỉ lệ trúng cache CDN trước đó!</li>
  <li>Nếu vọt ở <strong>Môi trường ngoài prod / job test chạy nhầm</strong>: tắt ngay máy tạo tải hoặc cụm dev/staging quên dừng.</li>
  </ul>
</li>
<li><strong>Xác nhận SLO vẫn xanh sau khi vá (phút 15–25):</strong> Kiểm lại SLI đặt phòng, độ trễ <code>p99</code> và tốc độ chi tiêu theo giờ đã quay về mức nền.</li>
<li><strong>Lắp chốt FinOps vĩnh viễn sau sự cố:</strong> Thêm kiểm tra tự động trên CI (cấm <code>LOG_LEVEL=debug</code> trong cấu hình prod, thêm smoke-test kiểm header <code>gzip</code>/<code>Cache-Control</code>, xác nhận lịch hạ máy sau sự kiện và giữ trần mềm/cứng trên API co giãn) để lỗ rò tiền đó không bao giờ lặp lại.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] “Hoá đơn cloud của công ty tháng này tăng 35%. Làm sao em biết đó là lỗi hay là tăng trưởng bình thường?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Không bao giờ kết luận chỉ từ tổng hoá đơn — phải tính <strong>kinh tế đơn vị</strong> như <code>$/1.000 MAU</code> hoặc <code>$/1.000 đơn hàng thành công</code> (Demo 2). Nếu người dùng tăng 50% khiến <code>$/1.000 MAU</code> thực chất giảm xuống thì tăng 35% hoá đơn là tăng trưởng khoẻ. Nếu người dùng đứng yên mà <code>$/1.000 MAU</code> vọt lên, hệ thống đang trôi chi phí và phải phân rã xem tầng nào nhảy (máy, egress, log, replica hay API).</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Tại sao cần theo dõi cả <code>$/1k MAU</code> lẫn <code>$/1k giao dịch thành công</code>?” (Trả lời: Bot hoặc bão thử lại có thể bơm phồng số request mà không tạo ra người dùng hay đơn hàng thật; chia theo giao dịch <em>thành công</em> còn lột trần chi phí lãng phí khi vỡ SLO như Demo 4 Cấu hình B.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Khẳng định “tăng 35% là xấu, phải lập tức giảm cấu hình server” mà không kiểm tăng trưởng lưu lượng hay chi phí đơn vị.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 năm] “Phòng tài chính kêu hoá đơn cloud quá cao, nhưng CPU máy chủ API đã ở mức 60% rồi. Bạn sẽ tìm ở đâu để cắt 30–40% mà không làm giảm độ tin cậy production?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Soát ngay <strong>năm khoản hoá đơn ẩn</strong> (Demo 1): (1) ổ đĩa rời, snapshot quá hạn và máy pre-scale quên hạ sau sự kiện; (2) chi phí nạp log (quên tắt <code>DEBUG</code>, log <code>/health</code>, in body dài); (3) băng thông ra chưa nén gzip/brotli, lưu lượng Cross-AZ và media tính phí egress nên đưa sang R2 + CDN; (4) cụm staging/dev chạy 24/7 thay vì giờ làm việc; và (5) bản sao đọc dựng thêm chỉ để che truy vấn SQL thiếu index.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Tại sao tắt log <code>/health</code> và bật gzip thường tiết kiệm nhiều hơn hạ cỡ một con EC2?” (Trả lời: Vì dịch vụ log thu tiền theo GB nạp vào và cloud thu tiền theo GB egress — Demo 1 đo được kích thước mẫu log giảm từ <code>420 B</code> xuống <code>139 B</code>/dòng và, theo giả định mô hình 4 dòng/request khi bật <code>DEBUG</code> + <code>/health</code> so với 1 dòng/request lấy mẫu 15% sau khi dọn, ước tính lượng nạp tháng giảm từ <code>62,9 GB</code> xuống <code>0,8 GB</code>, trong khi gzip đo được mức giảm <code>95,1%</code> trên payload JSON danh mục lặp cấu trúc — JSON hỗn hợp thật nén kém hơn nhưng vẫn giảm egress đáng kể — mà không hề chạm tới độ tin cậy.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đề xuất xoá bản sao lưu, tắt Multi-AZ standby hoặc giảm về 1 server duy nhất.</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 năm] “Đội anh đã đặt cảnh báo AWS Budget ở mức 80% ngân sách tháng rồi mà một con bug vẫn đốt thêm vài trăm đô mới biết. Vì sao cách đó hụt, và em sửa thế nào?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Ngưỡng 80% tích luỹ theo tháng là tín hiệu <em>đi sau</em> — nếu lỗi tăng chi xảy ra giữa tháng (Demo 3 Phần B, Ngày 18), phải mất nhiều ngày cháy tiền tổng mới chạm 80%. Cách sửa là chồng <strong>ba tầng</strong>: (1) <strong>cảnh báo bất thường theo ngày</strong> (như <code>AWS Cost Anomaly Detection</code> hoặc &ge;<code>1,75&times;</code> trung vị 7 ngày kèm sàn <code>$20/ngày</code>, ghép với cảnh báo tự đo từ ứng dụng như token/request/GB để bù độ trễ dữ liệu hoá đơn), (2) <strong>cảnh báo dự báo cuối tháng</strong> (&gt; 115% ngân sách), và (3) ép gắn 4 nhãn <code>service/env/owner/tier</code> để báo đúng chủ sở hữu — đi kèm trần cứng ở app/autoscaler vì cảnh báo không tự cắt tiền.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Sao dùng trung vị 7 ngày trượt thay vì một con số USD cố định mỗi ngày?” (Trả lời: Khi sản phẩm tăng trưởng đều, ngưỡng USD cố định sẽ nhanh chóng gây báo động giả; trung vị trượt tự thích nghi với tăng trưởng tự nhiên nhưng vẫn bắt dính cú nhảy bậc thang đột ngột.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Nhầm tưởng email cảnh báo ngân sách là công tắc tự ngắt không cho cloud tính thêm tiền.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ năm] “Giám đốc yêu cầu cắt 35% chi phí hạ tầng quý sau nhưng vẫn giữ nguyên SLO 99,95%. Hãy trình bày kế hoạch và nêu rõ những thứ bạn kiên quyết từ chối cắt.”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Làm đúng thứ tự FinOps: (1) ép 100% gắn nhãn, dọn ổ đĩa rời/snapshot quá hạn/replication slot PostgreSQL đã xác nhận bỏ hẳn và hẹn tắt staging ngoài giờ (tiết kiệm sạch rủi ro 0%); (2) đánh vào hiệu suất kỹ thuật — gắn Redis cho đường đọc nóng, bật gzip/brotli + R2/CDN, tối ưu top truy vấn chậm bằng <code>pg_stat_statements</code> để bỏ replica thừa và gọn log (Demo 4 Cấu hình C chứng minh cắt <code>-54,3%</code> hoá đơn trong khi vẫn giữ <code>2</code> node app — lưu ý C-failover chỉ kiểm mất 1 node app trước khi bắn tải khi Redis còn sống và nóng, nên trên production cần đi kèm Redis có dự phòng HA hoặc đủ năng lực DB/app dự phòng để Redis không thành điểm chết duy nhất); (3) chọn đúng cỡ tải nền theo khoảng dư đã đo rồi mới mua gói cam kết Reserved/Savings Plans 1 năm cho tải nền 24/7; và (4) ghi rõ bằng văn bản rằng <code>N+1</code> Tier-0, bản standby failover PostgreSQL, WAL PITR liên tục, diễn tập DR và khoảng dư điểm gãy là <strong>lằn ranh Đỏ bất khả xâm phạm</strong> trừ khi lãnh đạo ký chấp nhận hạ SLO.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Tại sao phải tối ưu mức dùng <em>trước</em> rồi mới mua Reserved Instances hay Savings Plans?” (Trả lời: Mua gói cam kết 1–3 năm trên hạ tầng đang phình rác sẽ khoá chết tiền trả cho sự lãng phí; phải tối ưu gọn gàng trước rồi mới chốt cam kết cho phần nền tinh gọn.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Vội mua gói cam kết cho cụm máy chưa tối ưu, hoặc đồng ý tắt standby/sao lưu mà không lập biên bản tác động lên SLO và RPO/RTO.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Đo tác động riêng phần khi chỉ dọn log + bật gzip (Demo 1):</strong> Chạy <code>LOG_DEBUG=0 GZIP_API=1 CLEAN_ORPHANS=0 STAGING_SCHEDULE=0 node chay/vhl-2-4-chi-phi/01-hoa-don-an-van-hanh.mjs</code> (Node 22+, không cần gói ngoài). Quan sát thấy chỉ riêng dọn log và bật gzip API mới giảm hoá đơn từ <code>$1.177,13</code> xuống <code>$1.105,86</code> (tiết kiệm <code>$71,27</code> = <code>-6,1%</code>), chứng minh phần tiền ẩn lớn nhất còn lại (<code>$521,76</code>) nằm ở máy pre-scale quên hạ, nghĩa địa snapshot/ổ đĩa rời, egress media và staging chạy 24/7!</li>
<li><strong>Thử sức chịu đựng kinh tế đơn vị khi ARPU thấp và egress nặng (Demo 2):</strong> Chạy <code>ARPU_USD=0.05 EGRESS_PER_1K_GB=45 node chay/vhl-2-4-chi-phi/02-chi-phi-tren-1000-nguoi-dung.mjs</code>. Xác nhận khi doanh thu mỗi người dùng mỏng (<code>$0,05/MAU</code>) và egress cao (<code>45 GB/1k MAU</code>), lỗi trôi chi phí ở Tháng 5 làm biên lợi nhuận sập từ <code>39,8%</code> xuống chỉ còn <code>26,8%</code> (<code>$/1k MAU</code> nhảy <code>+21,5%</code> lên <code>$36,59</code>), còn đợt dọn FinOps ở Tháng 6 kéo biên lợi nhuận bật mạnh trở lại <code>58,2%</code> (<code>$20,88 / 1k MAU</code>).</li>
<li><strong>Mô phỏng lỗi hoá đơn xảy ra sớm hơn với ngân sách chặt hơn (Demo 3):</strong> Chạy <code>MONTHLY_BUDGET=700 SPIKE_DAY=10 SPIKE_MULT=2.4 node chay/vhl-2-4-chi-phi/03-finops-nhan-ngan-sach-canh-bao.mjs</code>. Xác nhận khi lỗi tăng chi <code>2,4&times;</code> bắt đầu từ Ngày 10, cảnh báo tĩnh 80% tháng mù suốt <strong>7 ngày liền</strong> (tới Ngày 17 mới kêu, chốt tháng lố ngân sách ở <code>$861,66</code>), trong khi cảnh báo bất thường theo ngày của FinOps báo ngay <strong>Ngày 10</strong> và giữ tổng tháng gọn ở <code>$657,34</code> (cứu <code>$204,32</code> so với cảnh báo 80%).</li>
<li><strong>Đẩy tải thật cao hơn lên 220 req/s trên cụm HTTP + Redis thật (Demo 4):</strong> Chạy <code>LOAD_RPS=220 node chay/vhl-2-4-chi-phi/04-cat-dung-vs-cat-nham-server-that.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>). Xác nhận dưới tải cao hơn, nhánh Cắt nhầm (B) sập nặng hơn nữa xuống <code>SLI &lt; 10%</code> (hơn <code>640</code> timeout) khiến chi phí trên 1 triệu request thành công vọt trên <code>$14</code>, trong khi CẢ nhánh Cắt đúng (C) lẫn lượt kiểm mất 1 node app <strong>C-failover</strong> (với Redis nóng) vẫn giữ vững <code>SLI = 100,0%</code>, <code>p99 &lt;= 20 ms</code> (thấp hơn hẳn SLO <code>80 ms</code>), <code>0</code> timeout và giảm hơn <code>60%</code> tổng hoá đơn tháng (xuống còn <code>~$174/tháng</code>, chỉ <code>$0,76 / 1M req OK</code>)!</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn tự chạy đủ cả 4 biến thể trên máy mình và xác nhận: (1) Demo 1 tuỳ biến ra đúng <code>$1.105,86</code> (<code>-6,1%</code>); (2) Demo 2 cho thấy biên lợi nhuận quy đổi minh hoạ T05 tụt còn <code>26,8%</code> và T06 hồi lên <code>58,2%</code>; (3) Demo 3 phát hiện lỗi Ngày 10 sớm hơn cảnh báo 80% đúng <code>7</code> ngày (<code>$657,34</code> so với <code>$861,66</code>); và (4) Demo 4 ở <code>220 req/s</code> chứng minh cả Cấu hình C lẫn C-failover (khi Redis nóng) đều giữ <code>SLI 100,0%</code> và <code>p99 &lt;= 20 ms</code> với tổng tiền chưa bằng một nửa Cấu hình A và rẻ hơn cả Cấu hình B đang vỡ SLO.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Unit Economics (Kinh tế đơn vị)</span><span class="v">Đo chi phí hạ tầng trên mỗi đơn vị giá trị kinh doanh (vd <code>$/1.000 MAU</code> hoặc <code>$/1.000 lượt đặt phòng thành công</code>) để phân biệt tăng trưởng khoẻ với rò rỉ.</span></div>
<div class="kv"><span class="k">Cost Drift (Trôi chi phí ngầm)</span><span class="v">Hiện tượng chi phí trên mỗi người dùng âm thầm tăng do hồi quy vận hành (quên hạ máy, bật log DEBUG, thiếu index, tắt nén).</span></div>
<div class="kv"><span class="k">Hidden Operational Bills (Hoá đơn vận hành ẩn)</span><span class="v">Các khoản ngoài tiền máy lõi — egress, Cross-AZ, nạp log, snapshot ứ đọng, ổ đĩa mồ côi, replica thừa và staging 24/7 — thường vượt cả tiền máy app.</span></div>
<div class="kv"><span class="k">FinOps (Quản trị tài chính vận hành)</span><span class="v">Kỷ luật kết nối Kỹ thuật, Tài chính và Sản phẩm theo vòng lặp Inform → Optimize → Operate để minh bạch và tối ưu chi phí hạ tầng.</span></div>
<div class="kv"><span class="k">Cost Allocation Tags (Nhãn phân bổ chi phí)</span><span class="v">Bộ nhãn siêu dữ liệu bắt buộc (<code>service</code>, <code>env</code>, <code>owner</code>, <code>tier</code>) gắn lên mọi tài nguyên cloud để 100% chi phí có người chịu trách nhiệm.</span></div>
<div class="kv"><span class="k">Orphan Resources (Tài nguyên mồ côi)</span><span class="v">Ổ đĩa SSD rời, snapshot quá hạn, IP tĩnh không dùng và VM dev nhàn rỗi vẫn tính tiền hằng tháng dù không phục vụ ai.</span></div>
<div class="kv"><span class="k">Billing Anomaly Alert (Cảnh báo bất thường hoá đơn)</span><span class="v">Cảnh báo tốc độ đốt tiền theo ngày (vd &ge; <code>1,75&times;</code> trung vị 7 ngày) bắt rò rỉ ngay ngày đầu thay vì chờ ngưỡng 80% tháng.</span></div>
<div class="kv"><span class="k">Reliability Floor (Lằn ranh Đỏ độ tin cậy)</span><span class="v">Các lớp bảo vệ tối thiểu không được phép cắt trên Tier-0 — <code>N+1</code>, Multi-AZ standby, WAL PITR, diễn tập DR và khoảng dư đầu gối.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Tiền máy chủ app hiếm khi là toàn bộ hoá đơn: ở Demo 1, các khoản vận hành ẩn (Read Replica, Egress + Cross-AZ, Log, Snapshot/Ổ đĩa rác và Staging 24/7) chiếm tới <strong><code>51,8%</code></strong> (<code>$610,13</code>) hoá đơn LabFlow, và chỉ riêng vệ sinh vận hành đã giảm tổng tiền <strong><code>-50,4%</code></strong> (với gzip API tiết kiệm <code>$15,20</code> còn chuyển media sang R2 tiết kiệm <code>$85,50</code>) mà không đụng vào <code>N+1</code>, standby failover PostgreSQL hay WAL PITR — đồng thời luôn canh chừng các hoá đơn ẩn đặc thù PostgreSQL như <code>pg_replication_slots</code> đã bỏ hẳn và phình bảng/chỉ mục (bloat).</li>
<li>Không bao giờ đánh giá sức khoẻ chi phí chỉ bằng tổng USD: Demo 2 cho thấy <strong><code>$/1.000 MAU</code></strong> (cột chỉ số chính cần học bất kể ứng dụng có thu phí hay không) tách bạch ngay tăng trưởng khoẻ (T03: tổng hoá đơn <code>+41,2%</code>, nhưng đơn giá <code>-2,2%</code>) với trôi chi phí ngầm (T05: MAU <code>+2,9%</code>, nhưng đơn giá vọt <code>+17,0%</code>).</li>
<li>FinOps bắt đầu bằng bộ 4 nhãn bắt buộc (<code>service</code>, <code>env</code>, <code>owner</code>, <code>tier</code>) và quét tài nguyên mồ côi định kỳ (Demo 3 Phần A phát hiện <code>26,7%</code> chi phí nằm trong tài nguyên vô chủ/mồ côi).</li>
<li>Cảnh báo tĩnh 80% ngân sách tháng luôn quá chậm: Demo 3 Phần B chứng minh cảnh báo bất thường theo ngày + dự báo <code>115%</code> bắt lỗi Ngày 18 sớm hơn <strong><code>4</code> ngày</strong>, cứu <code>$154,02</code> — và vì dữ liệu hoá đơn cloud thật (<code>AWS Cost Anomaly Detection</code>, Cost Explorer) trễ nhiều giờ tới một ngày, hãy ghép thêm cảnh báo tự đo ngay từ ứng dụng (token/request/GB) cùng trần cứng.</li>
<li>Kỹ thuật giỏi giảm cả tiền lẫn độ trễ cùng lúc: ở Demo 4 trên cụm <code>node:http</code> + Redis thật, cắt <code>N+1</code> xuống 1 node làm SLI sập còn <code>11,7%</code> và đẩy chi phí mỗi 1 triệu request thành công tăng 4,6&times; (<code>$2,25 → $10,29</code>); trong khi giữ <code>2</code> node + thêm Redis + bật gzip + lọc log giữ vững <strong><code>100,0%</code> SLI</strong> kể cả khi tắt 1 node app trước khi bắn tải ở lượt <strong>C-failover</strong> lúc Redis còn sống và nóng (<code>p99 = 4,3–12,5 ms</code> — con số trong điều kiện đẹp nhất: cache nóng, loopback; production cần thêm Redis có dự phòng hoặc đủ năng lực DB/app khi mất cache) và cắt tổng hoá đơn tới <strong><code>-54,3%</code></strong>.</li>
<li>Tiếp theo ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-5-lab">Bài 2.5 (🧪 Lab chương 2 + 🛠 Mốc dự án 2)</a>, bạn sẽ ghép trọn bộ dự báo tải, khoảng dư/<code>N+1</code>, cầu chì tự co giãn và kinh tế đơn vị thành một Bản kế hoạch Năng lực &amp; FinOps hoàn chỉnh cho dự án xuyên suốt.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Lập kế hoạch năng lực &amp; Độ tin cậy</span><span class="lc-sub">Tài liệu nền tảng của Google SRE nối dự báo nhu cầu, khoảng dư và hiệu suất để độ tin cậy đi cùng hiệu quả chi phí.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Hướng dẫn chính thức về dự phòng Multi-AZ, bền vững sao lưu và chọn đúng cỡ năng lực mà không phá vỡ sàn độ tin cậy.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">💬</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Nguồn chính thức chứng minh kỹ thuật giỏi giảm 177 nút Cassandra còn 72 nút ScyllaDB đồng thời kéo p99 đọc từ 40–125 ms xuống 15 ms.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức GitLab — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bài học thật về lý do sao lưu và diễn tập phục hồi nằm trong vùng Đỏ tuyệt đối không được lơ là hay cắt bỏ.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu <code>node:zlib</code> (nén gzip/brotli) và <code>node:http</code> dùng trong Demo 1 và Demo 4 để đo thật mức tiết kiệm byte và độ trễ.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu cơ chế bộ đệm nóng có TTL giúp gánh tải đọc giá rẻ trong khi vẫn giữ vững <code>N+1</code> và độ trễ đuôi dưới 10 ms.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — 🧪 Lab 2: LabFlow Capacity, Headroom, Autoscale & FinOps Audit + Milestone 2|||2.5 — 🧪 Lab chương 2: Kiểm toán năng lực, headroom, autoscale & FinOps + 🛠 Mốc dự án 2",
      slug: "vhl-2-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực hành toàn Chương 2: sửa 5 lỗ hổng lập kế hoạch năng lực và chi phí trên LabFlow (lọc log & đỉnh 10 giây, đầu gối SLO & failover N+1, cầu chì DB & pre-scale Redis, dọn 5 khoản ẩn & cảnh báo FinOps, cắt vùng Xanh giữ vững vùng Đỏ) và chốt Hồ sơ Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · 🧪 Lab 2 &amp; 🛠 Course Project Milestone 2</span>
<h2>Size LabFlow for peak day without burning money — pass 5 capacity &amp; FinOps gates and lock Milestone 2</h2>
<p class="lead">Across Chapter 2 you forecasted peaks from raw logs, measured a node’s SLO knee and Little’s Law under open load, wired safe autoscaling with database fuses and pre-warmed caches, and audited hidden cloud bills and unit economics. Now connect all four lessons into one timed capacity-and-cost audit on LabFlow: run a broken starter that fails 0/5 gates, harden every mechanism on real HTTP clusters, <code>node:zlib</code>, and Redis 8.2.2, and publish Milestone 2 for your chosen course project.</p>

<div class="callout ok">
  <p>↪ Built on <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a> (filtering logs, Peak-of-Peak 10 s windows, Write% shift &amp; 3-scenario bands), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a> (SLO knee vs. max RPS, Little’s Law, headroom &amp; <code>N+1</code> failover), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a> (I/O-aware scaling signals, DB &amp; budget fuses, anti-flapping cooldowns &amp; pre-scale + Redis warm-up), and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a> (5 hidden bills, <code>$/1k MAU</code> unit economics, 4-tag FinOps, daily anomaly alerts &amp; Green vs. Red cost-cutting zones). For earlier foundational lessons already taught on the site, see <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">1.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-2-auto-scaling">AWS 5.2</a>, <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">Observability 1.4</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-2-dung-luong-chi-phi">Logs A–Z 16.2</a> — this lab integrates all five operational sizing and cost controls end to end.</p>
</div>

<h3>1. Real-world scenario: signing LabFlow’s Capacity &amp; FinOps Plan before registration day</h3>
<p>Think of this lab like running an <strong>airline fleet and fuel plan for Tet holiday peak</strong>: estimating plane counts from the yearly daily average leaves thousands stranded on the 28th of Lunar December; scheduling zero spare aircraft means one engine fault cancels half the airport; waiting to call pilots from home only after queues spill onto the highway arrives an hour too late; and slashing maintenance budgets to “save fuel” is how you end up paying ten times more in cancelled flights.</p>
<p>Ten days before FPTU opens semester lab registration, finance asks why LabFlow’s monthly cloud bill jumped to <strong>$1,120.50</strong> while active users barely grew, and engineering asks how many servers to run at <code>08:00:00</code> without crashing PostgreSQL or overpaying all month. Your team’s current draft makes five classic mistakes: it forecasts from unfiltered hourly averages (letting 03:00 scanner bots look like peak hour!), sizes the cluster from bare Max RPS with zero <code>N+1</code> buffer, sets <code>maxInstances = 30</code> against a 100-connection database while relying on blind CPU% reactive scaling and cold Redis, ignores 5 hidden bills and relies on a static 80% monthly budget alert, and proposes “saving money” by cutting Red-Zone safeguards (down to 1 uncached app node, dropping DB standby/PITR and gzip). Several real-world stories illustrate the capacity, reliability, and cost-efficiency principles behind this lab:</p>
<ul>
  <li><strong><code>cuongthai.com</code> (resource isolation &amp; spend guardrails):</strong> running Docker builds on the single 6 GB VPS triggered OOM (<code>Exited 137</code>) and swelled build cache by 7.6 GB on PostgreSQL’s disk — fixed by moving heavy builds to a 12-core / 31 GB home PC, serving media on zero-egress Cloudflare R2, setting two-tier daily AI spend caps, and keeping background AI jobs OFF by default.</li>
  <li><strong>Ticketmaster (15/11/2022 — extreme scheduled bursts):</strong> the platform was overwhelmed during the Taylor Swift Eras Tour presale, underscoring why scheduled opening events require realistic Peak-of-Peak forecasting and proactive capacity preparation.</li>
  <li><strong>AWS <code>us-east-1</code> (07/12/2021 — automated scaling side effects):</strong> an automated capacity scale-up on the main network triggered unexpected behavior from many internal clients and caused network congestion — a reminder that automated scaling itself needs strict guardrails and blast-radius controls.</li>
  <li><strong>GitLab.com (31/01/2017 — why backups belong strictly in the Red Zone):</strong> while troubleshooting database replication lag caused by spam traffic, an engineer accidentally deleted the data directory on the <strong>primary</strong> database server (mistaking it for the secondary), and multiple backup mechanisms had failed silently — recovering from a staging LVM snapshot lost ~6 hours of data.</li>
  <li><strong>Discord (2022–2023 — positive Green-Zone efficiency win):</strong> migrating from 177 Cassandra nodes to 72 ScyllaDB nodes (with Rust data services and request coalescing) proved that engineering efficiency can slash server footprint and latency simultaneously — cutting read p99 from 40–125 ms to 15 ms and write p99 from 5–70 ms to 5 ms.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gate 1 · Honest Forecast (2.1)</span><span class="lz-v">Filter <code>/healthz</code> (2,880) &amp; 03:00 scanner bots (2,500) from 11,700 raw events; expose the true <strong>10-second Peak-of-Peak</strong> (<code>135.2 req/s</code>, <code>218.2×</code> hourly peak) &amp; <code>53.7%</code> Write share; publish 3-scenario YoY <code>1.30×</code> bands: Base <code>175.8</code> / Plan (<code>1.25×</code>) <code>219.7</code> / Storm (<code>1.60×</code>) <code>281.2 req/s</code></span></div>
  <div class="lz-layer"><span class="lz-k">Gate 2 · Knee, Little &amp; N+1 (2.2)</span><span class="lz-v">Feed Plan <code>219.7 req/s</code> directly into SLO Knee sizing (<code>85 req/s</code> + <code>35%</code> headroom = <code>55.25/node</code> ⇒ <code>N = ceil(219.7/55.25) = 4</code>, <strong><code>N+1 = 5</code> nodes</strong>; Storm <code>281.2</code> ⇒ <code>N = 6</code>, <code>N+1 = 7</code>), compute Little’s Law with <code>W_avg</code> (not <code>p99</code>), and survive a live node kill under <code>220 req/s</code> open load (<code>SLI = 100.0%</code>, <code>p99 &lt;= 120 ms</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 3 · Fuses &amp; Pre-Warm (2.3)</span><span class="lz-v">Lock <code>safeMax = min(max_by_db=7, max_by_budget=31) = 7</code> nodes (<code>84/85</code> DB conns — exact headroom for Storm <code>N+1 = 7</code>), stop 16-min flapping with Hysteresis + Cooldown (<code>14 → 2</code> flips), and pre-scale <strong>5 nodes</strong> (matching Plan <code>N+1</code>) + warm all 5 <strong>Redis 8.2.2</strong> keys before 08:00:00 (<code>220 req/s</code>: <code>SLI = 100.0%</code>, <code>0</code> MISS, scale-down at <code>T+60m</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 4 · Hidden Bills &amp; FinOps (2.4)</span><span class="lz-v">Measure real <code>node:zlib</code> gzip savings (<code>8.87 KB → 0.48 KB, -94.6%</code>), model cleaning all 5 Lesson 2.4 hidden bills itemized (<code>$1,120.50 → $572.30, -48.9%</code>), enforce 4/4 tag target (<code>0%</code> untagged), flag <code>+19.0%</code> <code>$/1k MAU</code> drift, and catch Day-12 leak on Day 12 via daily anomaly alert (<code>5</code> days earlier than static 80%, saving <code>$216.00</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 5 · Green vs. Red Cuts (2.2–2.4)</span><span class="lz-v">Compare directly against Gate 4’s <code>$572.30/mo</code> bill under live <code>220 req/s</code> HTTP + <strong>Redis 8.2.2</strong> load: Red-Zone cut (<code>$399.90/mo</code> — genuinely <code>$172.40</code> cheaper on paper!) crashes SLI to <code>8.9%</code> &amp; spikes cost to <strong><code>$31.65/1M OK</code></strong>; Green-Zone optimization (<code>$572.30/mo</code>, keeping <code>N+1</code>, Standby/PITR &amp; Redis gzip) holds <code>SLI = 100.0%</code> at <strong><code>$4.01/1M OK</code></strong>!</span></div>
</div>

<h3>2. Lab workflow and numbered requirements</h3>
<p>Treat this lab like a timed SRE capacity-review drill. Target time: <strong>45–60 minutes</strong> to patch all 5 gates in code and verify every number on your machine, plus <strong>20–30 minutes</strong> to complete and score Milestone 2 for your registered course project track.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Run broken starter</span><span class="lz-d">Create the files below, run <code>01-khoi-dau-chuong-2-hong.mjs</code>, and record all 5 failing metrics (0/5).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fix Gates 1–2</span><span class="lz-d">Clean logs for 10 s Peak-of-Peak + 3 scenarios; size <code>N+1 = 5</code> nodes for Plan <code>219.7 req/s</code> + proper Little’s Law.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix Gates 3–4</span><span class="lz-d">Lock DB/budget fuses, add Hysteresis+Cooldown, pre-scale 5 nodes + warm Redis, and wire FinOps itemized bills + daily anomaly alerts.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fix Gate 5 &amp; verify 5/5</span><span class="lz-d">Compare Green-Zone (<code>$572.30</code>) vs. Red-Zone (<code>$399.90</code>) under <code>220 req/s</code>, prove failover, and confirm 5/5 <code>DAT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Lock Milestone 2</span><span class="lz-d">Update <code>03-moc-du-an-2-kiem-duyet.mjs</code> with your own project track until it scores 10/10.</span></div>
</div>

<ol>
  <li><strong>Gate 1 — Clean access-log forecast &amp; 10-second Peak-of-Peak (Lesson 2.1):</strong> Read <code>chay/vhl-2-5-lab/labflow-c2-events.jsonl</code> (11,700 events across 24 hours — auto-generated on first run). Filter out synthetic <code>/healthz</code> probes (2,880 rows) and 03:00 scanner bots (2,500 rows) so only the <code>6,320</code> organic user events remain. Compute the true <code>08h</code> hourly peak, the <strong>10-second Peak-of-Peak</strong> (<code>135.2 req/s</code> — <code>218.2×</code> the hourly peak in this sample log) and the <strong>Write%</strong> inside that 10-second peak window (<code>53.7%</code>). Apply <code>YoY = 1.30×</code> organic growth and publish a 3-scenario band: Base (<code>175.8 req/s</code>), Plan (<code>1.25×</code> margin = <strong><code>219.7 req/s</code></strong>), and Storm (<code>1.60×</code> = <strong><code>281.2 req/s</code></strong>).</li>
  <li><strong>Gate 2 — SLO Knee sizing from Plan <code>219.7 req/s</code>, Little’s Law &amp; live <code>N+1</code> node-kill test (Lesson 2.2):</strong> Use Gate 1’s Plan forecast (<code>219.7 req/s</code>, rounded to <code>220 req/s</code> in the load generator) — never forecast and then ignore the number! Stop sizing from bare Max RPS (<code>125 req/s</code> ⇒ <code>ceil(219.7 / 125) = 2</code> nodes) and stop plugging <code>p99</code> into Little’s Law. Size from the measured SLO Knee (<code>85 req/s/node</code>) with <code>35%</code> headroom (<code>eff = 55.25 req/s/node</code> ⇒ <strong>Plan:</strong> <code>N = ceil(219.7 / 55.25) = 4</code>, <strong><code>N+1 = 5</code> nodes</strong>; <strong>Storm <code>281.2</code>:</strong> <code>N = 6</code>, <strong><code>N+1 = 7</code> nodes</strong>). Under live open-model load at <code>220 req/s</code>, kill Node #5 mid-test at <code>t = 1.1 s</code> and verify the 4 surviving nodes (<code>64.7%</code> of knee capacity) hold <code>SLI &gt;= 99.0%</code>, <code>0</code> timeouts, and <code>p99 &lt;= 120 ms</code>, with Little’s Law computed from actual mean latency <code>W_avg</code>. <em>Load-test scope note:</em> Gates 2, 3, and 5 fire <strong>read-only <code>GET /api/rooms</code></strong> requests to isolate local API/cache behavior, even though Gate 1’s 10-second peak contains <strong><code>53.7%</code> Writes (<code>POST /api/bookings</code>)</strong> — in production, the write half (~118 write req/s at Plan) must be benchmarked separately against PostgreSQL locks, WAL, and write pools (Chapters 3 &amp; 5).</li>
  <li><strong>Gate 3 — DB/budget fuses, anti-flapping &amp; pre-scale 5 nodes + warm Redis 8.2.2 (Lesson 2.3):</strong> Enforce the dual hard fuse: <code>max_by_db = floor((100 - 3 - 12) / 12) = 7</code> and <code>max_by_budget = floor(60 / (0.08 × 24)) = 31</code> ⇒ <code>safeMax = min(7, 31) = 7</code> nodes (<code>84 &lt;= 85</code> usable DB connections — exactly enough to absorb Storm <code>N+1 = 7</code> without crashing PostgreSQL, never <code>30</code> nodes = <code>360</code> connections!). Replace the zero-cooldown rule (<code>14</code> flips in 16 minutes) with Hysteresis + Cooldown (<code>out &gt;= 75% / in &lt;= 45%</code>, <code>cooldown = 3 min</code> ⇒ <code>&lt;= 2</code> flips). On the live HTTP + <strong>Redis 8.2.2</strong> cluster under the <code>220 req/s</code> Plan burst (GET-only), pre-scale to <strong>5 nodes</strong> (matching Gate 2’s Plan <code>N+1</code>) AND pre-warm all 5 campus room keys before traffic arrives (with a scheduled scale-down back to 2 baseline nodes at <code>T+60m</code>), proving <code>SLI &gt;= 99.5%</code>, <code>p99 &lt;= 80 ms</code>, and <code>Redis MISS = 0</code>.</li>
  <li><strong>Gate 4 — Real <code>node:zlib</code> measurement, itemized 5 hidden bills, <code>$/1k MAU</code> &amp; FinOps anomaly alerts (Lesson 2.4):</strong> Measure real gzip compression on the 40-room LabFlow JSON payload using <code>zlib.gzipSync</code> (<code>8.87 KB → 0.48 KB, -94.6%</code>). Audit the exact <strong>5 hidden bills from Lesson 2.4</strong> (itemized in the table below: total waste <code>$548.20</code>) to bring the illustrative monthly bill from <code>$1,120.50</code> to <strong><code>$572.30</code></strong> (<code>-48.9%</code>), enforce all 4 FinOps tags (<code>service</code>, <code>env</code>, <code>owner</code>, <code>tier</code> ⇒ <code>0.0%</code> untagged target), flag the <code>+19.0%</code> <code>$/1k MAU</code> drift in Month 5 (<code>$27.10 → $32.25</code>), and trigger a daily anomaly alert (<code>daily &gt;= 1.75× median_7d</code> AND floor <code>&gt;= $20/day</code>, plus <code>&gt; 115%</code> monthly forecast) so a <code>2.8×</code> Day-12 leak fires on <strong>Day 12</strong> instead of Day 17 (saving <code>5</code> days and <code>$216.00</code>). <em>Honesty note:</em> only <code>zlib.gzipSync</code> and the 30-day anomaly simulation are measured/executed live by the script; the itemized dollar totals (<code>$1,120.50 → $572.30</code>), <code>0.0%</code> untagged policy target, and 4-month <code>$/1k MAU</code> dataset are <strong>illustrative constants/assumptions</strong> (the script does not connect to a live cloud billing API to clean real resources or scan real tags).</li>
  <li><strong>Gate 5 — Green-Zone (<code>$572.30</code>) vs. Red-Zone (<code>$399.90</code>) live proof at <code>220 req/s</code> (Lessons 2.2 + 2.3 + 2.4):</strong> Starting from Gate 4’s exact <code>$572.30/mo</code> itemized bill, test what happens if someone tries to cut another <code>$172.40/mo</code> (<code>-30.1%</code>) by slashing the Red Zone down to <strong><code>$399.90/mo</code></strong> (dropping to 1 app node, deleting DB Standby &amp; PITR backups, turning off Redis &amp; gzip). Prove under <code>220 req/s</code> open load (<code>GET /api/rooms</code>) that the “cheaper” <code>$399.90</code> Red-Zone plan collapses SLI to <code>8.9%</code> and explodes true unit cost to <strong><code>$31.65/1M OK</code></strong>, whereas keeping the Green-Zone clean architecture (<code>$572.30/mo</code>, 2 <code>N+1</code> app nodes for the cached read path + pre-gzipped Redis 8.2.2 buffer + DB Standby/PITR intact) holds <code>SLI = 100.0%</code>, <code>p99 &lt;= 35 ms</code>, and drops unit cost nearly 8× to <strong><code>$4.01/1M OK</code></strong> — AND survives Run 2 (killing 1/2 app node while Redis remains alive and warm).</li>
  <li><strong>Deliverable 6 — Milestone 2 Capacity &amp; FinOps Plan:</strong> Apply all Chapter 2 artifacts (cleaned 10 s forecast &amp; 3 scenarios, SLO Knee + <code>N+1 = 5</code> Plan sizing, dual autoscale fuses + pre-warm/scale-down plan, <code>$/1k MAU</code> &amp; 4-tag FinOps policy, and Green/Red cost boundaries) to your registered course project track and pass the 10-point scorecard.</li>
</ol>

<h4>Itemized LabFlow monthly bill used across Gates 4 and 5 (illustrative constants)</h4>
<p>Every dollar in Gate 4 and Gate 5 comes from this single consistent breakdown (using the exact <strong>5 hidden bills from Lesson 2.4</strong>). Notice how the Red-Zone cut (<code>$399.90/mo</code>) is genuinely <strong>$172.40 cheaper on paper</strong> than the Green-Zone clean bill (<code>$572.30/mo</code>) — which is why naive cost-cutting spreadsheets fall for it!</p>
<table>
  <thead>
    <tr><th>Line item / Category</th><th>Before FinOps (Starter G4)</th><th>Green-Zone Clean (Solution G4 &amp; G5)</th><th>Red-Zone Cut (Broken G5)</th><th>Zone &amp; explanation</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>App Compute (Baseline + Peak Burst)</strong></td><td><code>$128.80</code></td><td><code>$128.80</code></td><td><code>$58.40</code></td><td><strong>Red Zone (N+1):</strong> 2 baseline nodes (<code>$116.80</code>) + scheduled peak burst (<code>$12.00</code>); Red cut drops to 1 node</td></tr>
    <tr><td><strong>PostgreSQL Primary + Standby HA + PITR</strong></td><td><code>$242.50</code></td><td><code>$242.50</code></td><td><code>$105.00</code></td><td><strong>Red Zone:</strong> Primary (<code>$105</code>) + Standby (<code>$105</code>) + PITR backups (<code>$32.50</code>); Red cut drops Standby &amp; PITR</td></tr>
    <tr><td><strong>Redis Cache (warm gzipped catalog)</strong></td><td><code>$48.00</code></td><td><code>$48.00</code></td><td><code>$0.00</code></td><td><strong>Serving efficiency:</strong> Red cut turns Redis off to save <code>$48</code>, sending every read to DB</td></tr>
    <tr><td><strong>Clean Egress &amp; CDN (gzip + R2)</strong></td><td><code>$24.00</code></td><td><code>$24.00</code></td><td><code>$107.50</code></td><td><strong>Green Zone:</strong> Red cut disables gzip on API, causing egress to rebound by <code>+$83.50</code></td></tr>
    <tr><td><strong>Clean Logs &amp; SLO Monitoring</strong></td><td><code>$45.00</code></td><td><code>$45.00</code></td><td><code>$45.00</code></td><td><strong>Red Zone:</strong> Baseline INFO/WARN logs &amp; SLO alerts kept in all clean options</td></tr>
    <tr><td><strong>Scheduled Non-Prod Staging (~220h/mo)</strong></td><td><code>$84.00</code></td><td><code>$84.00</code></td><td><code>$84.00</code></td><td><strong>Green Zone:</strong> Staging running work-hours only</td></tr>
    <tr><td><strong>Hidden Bill 1 · Egress &amp; Cross-AZ Waste</strong></td><td><code>$142.00</code></td><td><code>$0.00</code></td><td><code>$0.00</code></td><td><strong>Green cut (Lesson 2.4 #1):</strong> Uncompressed JSON API + media moved to zero-egress R2</td></tr>
    <tr><td><strong>Hidden Bill 2 · Log Ingest (<code>DEBUG</code> + <code>/healthz</code>)</strong></td><td><code>$118.40</code></td><td><code>$0.00</code></td><td><code>$0.00</code></td><td><strong>Green cut (Lesson 2.4 #2):</strong> Disable forgotten <code>LOG_DEBUG</code> &amp; drop noisy 200 <code>/healthz</code> logs</td></tr>
    <tr><td><strong>Hidden Bill 3 · Orphan Snapshots &amp; Disks</strong></td><td><code>$64.80</code></td><td><code>$0.00</code></td><td><code>$0.00</code></td><td><strong>Green cut (Lesson 2.4 #3):</strong> Delete expired manual snapshots &amp; unattached SSDs (keep PITR!)</td></tr>
    <tr><td><strong>Hidden Bill 4 · Unused Replica &amp; Forgotten Pre-Scale</strong></td><td><code>$129.00</code></td><td><code>$0.00</code></td><td><code>$0.00</code></td><td><strong>Green cut (Lesson 2.4 #4):</strong> Remove extra replica masking slow SQL + enforce <code>T+60m</code> scale-down</td></tr>
    <tr><td><strong>Hidden Bill 5 · Always-On Non-Prod (24/7)</strong></td><td><code>$94.00</code></td><td><code>$0.00</code></td><td><code>$0.00</code></td><td><strong>Green cut (Lesson 2.4 #5):</strong> Auto-stop staging/preview nights &amp; weekends</td></tr>
    <tr><td><strong>TOTAL MONTHLY BILL</strong></td><td><strong><code>$1,120.50</code></strong></td><td><strong><code>$572.30</code> (<code>-48.9%</code>)</strong></td><td><strong><code>$399.90</code> (<code>-30.1%</code> vs Green)</strong></td><td><strong>Red cut looks <code>$172.40</code> cheaper on paper, yet multiplies <code>$/1M OK</code> from <code>$4.01</code> to <code>$31.65</code>!</strong></td></tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>Why does Gate 2 need <code>5</code> nodes (<code>N+1</code>) for <code>220 req/s</code> while Gate 5 passes <code>220 req/s</code> with <code>2</code> nodes (<code>N+1</code>)?</strong> Because the two simulations have completely different per-request service times (<code>W</code>)! In <strong>Gate 2</strong>, each node models a <strong>DB-backed / mixed API</strong> taking <code>32 ms</code> with <code>4</code> slots (ceiling <code>125 req/s</code>, SLO Knee <code>85 req/s</code>, effective <code>55.25 req/s</code> ⇒ <code>ceil(219.7 / 55.25) + 1 = 5</code> nodes). In <strong>Gate 5</strong>, we isolate the <strong>hot read-only catalog endpoint (<code>GET /api/rooms</code>)</strong> served directly from a pre-compressed <code>0.48 KB</code> buffer in Redis (<code>~1 ms</code> on loopback — ~30× faster than <code>32 ms</code>). By Little’s Law (<code>L = λ × W</code>), a 30× shorter service time needs 30× fewer concurrent slots, so 2 nodes handle <code>220 req/s</code> easily — <strong>ONLY while Redis is alive and warm!</strong> If Redis dies and traffic falls back to reading PostgreSQL (<code>28 ms</code>, <code>3</code> slots ⇒ <code>≈ 107 req/s/node</code>), <strong>1 surviving node (<code>≈ 107 req/s</code>) is NOT enough for <code>220 req/s</code></strong> (and even 2 nodes at <code>≈ 214 req/s</code> ceiling saturate). Never shrink a whole production cluster to 2 nodes just because one read route is cached — size the full cluster for mixed/write load (Gate 2) and run Redis in HA mode (or size DB fallback explicitly, see Stretch 3).</p>
</div>

<div class="callout ok">
  <p><strong>Quick formula refresher for Lab 2:</strong> (1) <strong>Little’s Law:</strong> <code>L = λ × W_avg</code> — always use <em>average</em> latency <code>W_avg</code> (in seconds), never <code>p99</code>; (2) <strong>Effective node capacity with headroom:</strong> <code>eff_rps = knee_rps × (1 − headroom)</code>, then <code>nodes = ceil(peak_rps / eff_rps) + 1</code> for <code>N+1</code> (Plan <code>219.7 ⇒ 5</code> nodes; Storm <code>281.2 ⇒ 7</code> nodes); (3) <strong>Dual autoscale fuse:</strong> <code>safeMax = min(floor((max_connections − 3 − admin_jobs) / pool_per_node), floor(max_24h_usd / (cost_per_hour × 24)))</code>; (4) <strong>FinOps daily anomaly alert:</strong> <code>daily_spend &gt;= 1.75 × median_7d</code> <strong>AND</strong> <code>daily_spend &gt;= $20/day</code> (the dollar floor avoids noisy alarms on tiny $2 dev accounts).</p>
</div>

<h3>3. Starter code (complete runnable files — runs for real and fails 0/5 gates)</h3>
<p>Everything needed to run this lab on your own machine is printed in full below (no separate download required). Prerequisites: <strong>Node 22+</strong> and a local <strong><code>redis-server</code></strong> binary (e.g., <code>brew install redis</code> on macOS or <code>sudo apt install redis-server</code> on Ubuntu/WSL). First, create your lab workspace and install <code>ioredis</code>:</p>
<pre><code class="language-bash">mkdir -p labflow-ops/cong-cu labflow-ops/chay/vhl-2-5-lab
cd labflow-ops
npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm i ioredis</code></pre>

<p><strong>Helper file — <code>cong-cu/redis-tam.mjs</code></strong> (same disposable local Redis helper from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>; skip if you already created it):</p>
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

<p><strong>Starter file — <code>chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs</code></strong> (complete runnable code; on first run, <code>ensureEventsLog()</code> automatically generates <code>chay/vhl-2-5-lab/labflow-c2-events.jsonl</code> with 11,700 lines so you do not need to download any log file):</p>
<pre><code class="language-javascript">// chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs
// MA KHOI DAU (CHUA SUA) — co y chua 5 lo hong Nang luc &amp; Chi phi cua Chuong 2.
// Can cong-cu/redis-tam.mjs (da dung o Bai 0.1), redis-server tren may va goi ioredis (npm i ioredis).
// Chay lan dau se tu sinh chay/vhl-2-5-lab/labflow-c2-events.jsonl (11.700 dong).

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { Worker } from 'node:worker_threads';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const LB_PORT_G2 = 19801;
const NODE_PORTS_G2 = [19802, 19803]; // SAI: chon 2 node theo Max RPS (ceil(219.7/125)=2), 0% headroom, khong N+1
const LB_PORT_G3 = 19804;
const NODE_PORTS_G3 = [19805];        // SAI: 1 node Reactive CPU_sim=28% (gia dinh I/O-bound) + Redis lanh
const LB_PORT_G5 = 19806;
const NODE_PORTS_G5 = [19807];        // SAI: cat Vung Do con 1 node, bo Redis &amp; gzip
const REDIS_PORT = 19808;

const PLAN_LOAD_RPS = 220; // Tai mo phong theo kich ban Ke hoach (219.7 req/s lam tron; chi ban GET /api/rooms)

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT 25s — tu dong thoat!');
  process.exit(1);
}, 25000);
guard.unref();

const workDir = path.dirname(new URL(import.meta.url).pathname);
const eventsLogPath = path.join(workDir, 'labflow-c2-events.jsonl');

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  const idx = Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1);
  return s[idx];
}

// Sinh tap access log 24h ngay mo dang ky LabFlow (11.700 dong) neu chua co
function ensureEventsLog(filePath) {
  if (fs.existsSync(filePath)) return;
  const lines = [];
  // 1. 2.880 dong /healthz (moi 30 giay suot 24h)
  for (let t = 0; t &lt; 86400; t += 30) {
    lines.push(JSON.stringify({ sec: t, route: '/healthz', method: 'GET', status: 200, bot: false }));
  }
  // 2. 2.500 dong bot quet luc 03:00 - 03:15 (sec 10800..11699) — neu khong loc se tao dinh gio ao 03h
  for (let i = 0; i &lt; 2500; i++) {
    const sec = 10800 + (i % 900);
    const route = i % 2 === 0 ? '/.env' : '/wp-login.php';
    lines.push(JSON.stringify({ sec, route, method: 'GET', status: 404, bot: true }));
  }
  // 3. 4.420 dong luu luong huu co 24h (~10% Write)
  for (let i = 0; i &lt; 4420; i++) {
    const h = i % 24;
    const baseHour = h &gt;= 8 &amp;&amp; h &lt;= 17 ? h : (8 + (i % 10));
    const sec = (i % 3 === 0 ? h : baseHour) * 3600 + ((i * 37) % 3600);
    const isWrite = i % 10 === 0;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  // 4. 1.900 dong bao mo cong luc 08:00:00 (1.350 su kien trong 10s dau + 550 su kien trong 50s tiep)
  for (let i = 0; i &lt; 1350; i++) {
    const sec = 28800 + (i % 10);
    const isWrite = (i % 100) &lt; 52;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  for (let i = 0; i &lt; 550; i++) {
    const sec = 28810 + (i % 50);
    const isWrite = (i % 100) &lt; 42;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  fs.writeFileSync(filePath, lines.join('&#92;n') + '&#92;n', 'utf8');
}

// Payload JSON danh sach 40 phong LabFlow (~8.87 KB chua nen)
function buildRoomsPayload() {
  const rooms = [];
  for (let i = 1; i &lt;= 40; i++) {
    rooms.push({
      id: &#96;LAB-&#36;{String(i).padStart(3, '0')}&#96;,
      building: i &lt;= 20 ? 'Alpha' : 'Beta',
      floor: (i % 5) + 1,
      seats: 30 + (i % 4) * 10,
      equipment: ['Oscilloscope', 'RaspberryPi-Kit', 'LogicAnalyzer', 'Projector-4K'],
      availableSlots: ['07:30-09:30', '09:45-11:45', '13:00-15:00', '15:15-17:15'],
      status: 'OPEN',
    });
  }
  return JSON.stringify({ campus: 'FPTU-HL', semester: 'SU26', count: rooms.length, rooms });
}

// May phat tai MO HINH MO (open-loop, chi ban GET) chay tren Worker thread doc lap
function runOpenLoad({ port, pathName = '/api/rooms', rps, durationMs, timeoutMs = 220, acceptGzip = false }) {
  const workerCode = &#96;
    const http = require('node:http');
    const { performance } = require('node:perf_hooks');
    const { parentPort, workerData } = require('node:worker_threads');
    const { port, pathName, rps, durationMs, timeoutMs, acceptGzip } = workerData;
    const agent = new http.Agent({ keepAlive: true, maxSockets: 256 });
    const intervalMs = 1000 / rps;
    const totalScheduled = Math.floor((durationMs / 1000) * rps);
    const results = [];
    let pending = 0;
    let finishedSchedule = false;
    const startWall = performance.now();

    function maybeDone() {
      if (finishedSchedule &amp;&amp; pending === 0) {
        agent.destroy();
        parentPort.postMessage(results);
      }
    }

    function fire() {
      pending++;
      const t0 = performance.now();
      const relMs = t0 - startWall;
      let settled = false;
      const done = (ok, status, bytes) =&gt; {
        if (settled) return;
        settled = true;
        results.push({ relMs, ms: performance.now() - t0, ok, status, bytes });
        pending--;
        maybeDone();
      };
      const req = http.request({
        host: '127.0.0.1',
        port,
        path: pathName,
        method: 'GET',
        agent,
        headers: acceptGzip ? { 'Accept-Encoding': 'gzip' } : {},
      }, (res) =&gt; {
        let bytes = 0;
        res.on('data', (chunk) =&gt; { bytes += chunk.length; });
        res.on('end', () =&gt; done(res.statusCode === 200, res.statusCode, bytes));
      });
      req.setTimeout(timeoutMs, () =&gt; {
        req.destroy();
        done(false, 408, 0);
      });
      req.on('error', () =&gt; done(false, 502, 0));
      req.end();
    }

    let sent = 0;
    function tick() {
      const elapsed = performance.now() - startWall;
      while (sent &lt; totalScheduled &amp;&amp; sent * intervalMs &lt;= elapsed) {
        fire();
        sent++;
      }
      if (sent &lt; totalScheduled) {
        setTimeout(tick, 2);
      } else {
        finishedSchedule = true;
        maybeDone();
      }
    }
    tick();
  &#96;;
  return new Promise((resolve, reject) =&gt; {
    const w = new Worker(workerCode, {
      eval: true,
      workerData: { port, pathName, rps, durationMs, timeoutMs, acceptGzip },
    });
    w.once('message', resolve);
    w.once('error', reject);
  });
}

function createBackendNode(port, { slots = 4, serviceMs = 32, handler = null } = {}) {
  let active = 0;
  const queue = [];

  const runNext = () =&gt; {
    while (active &lt; slots &amp;&amp; queue.length &gt; 0) {
      const job = queue.shift();
      active++;
      const finish = () =&gt; {
        active--;
        runNext();
      };
      if (handler) {
        Promise.resolve(handler(job.req, job.res)).finally(finish);
      } else {
        setTimeout(() =&gt; {
          if (!job.res.writableEnded) {
            job.res.writeHead(200, { 'Content-Type': 'application/json' });
            job.res.end('{"ok":true}');
          }
          finish();
        }, serviceMs);
      }
    }
  };

  const server = http.createServer((req, res) =&gt; {
    queue.push({ req, res });
    runNext();
  });

  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        port,
        close: () =&gt; new Promise((r) =&gt; {
          server.closeAllConnections?.();
          server.close(() =&gt; r());
        }),
      });
    });
  });
}

function createLoadBalancer(port, targetPorts) {
  let idx = 0;
  const alive = new Set(targetPorts);
  const agent = new http.Agent({ keepAlive: true, maxSockets: 256 });

  const server = http.createServer((req, res) =&gt; {
    const list = [...alive];
    if (!list.length) {
      res.writeHead(503);
      return res.end('no backends');
    }
    const target = list[idx++ % list.length];
    const proxy = http.request({
      host: '127.0.0.1',
      port: target,
      path: req.url,
      method: req.method,
      headers: req.headers,
      agent,
    }, (up) =&gt; {
      res.writeHead(up.statusCode, up.headers);
      up.pipe(res);
    });
    proxy.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502);
        res.end('bad gateway');
      }
    });
    req.pipe(proxy);
  });

  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        killTarget: (p) =&gt; alive.delete(p),
        close: () =&gt; new Promise((r) =&gt; {
          agent.destroy();
          server.closeAllConnections?.();
          server.close(() =&gt; r());
        }),
      });
    });
  });
}

async function main() {
  ensureEventsLog(eventsLogPath);
  const rawJsonPayload = buildRoomsPayload();
  const payloadBytesRaw = Buffer.byteLength(rawJsonPayload);
  const gzipBuf = zlib.gzipSync(rawJsonPayload);

  const redisSrv = await batRedisTam(REDIS_PORT);
  const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 1 });
  const closers = [];

  try {
    console.log('=== LAB 2 — MA KHOI DAU (BAN CHUA SUA, CO 5 LO HONG CHUONG 2) ===');
    console.log(&#96;May do: &#36;{process.platform} &#36;{process.arch}, Node &#36;{process.version}, Redis 8.2.2&#96;);
    console.log('');

    // =========================================================================
    // CONG 1 (HONG): Khong loc /healthz &amp; bot 03h, dung dinh gio thay dinh 10s,
    //                khong tach Write% dinh 10s va chi bao 1 con so don le.
    // =========================================================================
    const rawLines = fs.readFileSync(eventsLogPath, 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));
    const hourBuckets = new Array(24).fill(0);
    for (const r of rawLines) hourBuckets[Math.floor(r.sec / 3600)]++;
    const peakHourIdx = hourBuckets.indexOf(Math.max(...hourBuckets));
    const naivePeak1hRps = hourBuckets[peakHourIdx] / 3600;
    const naiveWritePct = (rawLines.filter((r) =&gt; r.method === 'POST').length / rawLines.length) * 100;
    const naiveForecastSingle = naivePeak1hRps * 1.30;

    console.log('[Cong 1 — Du bao tai, loc nhieu log &amp; Dinh cua dinh 10 giay (Bai 2.1)]');
    console.log(&#96;  Log chua loc: &#36;{rawLines.length} dong (tron /healthz &amp; bot) | Dinh gio ao: &#36;{String(peakHourIdx).padStart(2, '0')}h=&#36;{hourBuckets[peakHourIdx]} req (&#36;{naivePeak1hRps.toFixed(2)} req/s)&#96;);
    console.log(&#96;  Ti trong Write gop ca ngay: &#36;{naiveWritePct.toFixed(1)}% | Du bao 1 so don le (YoY 1.30x): &#36;{naiveForecastSingle.toFixed(2)} req/s (khong co dai 3 kich ban)&#96;);
    console.log('  Ket qua: TRUOT (tron nhieu bot/healthz, dung dinh gio che giau dinh 10s &amp; Write%, thieu 3 kich ban)');
    console.log('');

    // =========================================================================
    // CONG 2 (HONG): Co hoa 2 node theo Max RPS (125/s, 0% headroom, khong N+1)
    //                cho tai Ke hoach 220 req/s (chi ban GET) va lap p99 vao Little!
    // =========================================================================
    const g2Nodes = [];
    for (const p of NODE_PORTS_G2) {
      const n = await createBackendNode(p, { slots: 4, serviceMs: 32 });
      g2Nodes.push(n);
      closers.push(n.close);
    }
    const g2Lb = await createLoadBalancer(LB_PORT_G2, NODE_PORTS_G2);
    closers.push(g2Lb.close);

    const killTimer = setTimeout(() =&gt; {
      g2Lb.killTarget(NODE_PORTS_G2[1]);
      g2Nodes[1].close();
    }, 1100);

    const g2Res = await runOpenLoad({ port: LB_PORT_G2, rps: PLAN_LOAD_RPS, durationMs: 2400, timeoutMs: 220 });
    clearTimeout(killTimer);

    const g2After = g2Res.filter((r) =&gt; r.relMs &gt;= 1150);
    const g2OkAfter = g2After.filter((r) =&gt; r.ok);
    const g2SliAfter = (g2OkAfter.length / g2After.length) * 100;
    const g2Timeouts = g2After.filter((r) =&gt; r.status === 408).length;
    const g2P99After = percentile(g2After.map((r) =&gt; r.ms), 99);
    const wrongLittleL = PLAN_LOAD_RPS * 0.120; // SAI: lap p99 (120ms) thay vi W_avg!

    console.log('[Cong 2 — Nang luc 1 node, Dinh luat Little &amp; Failover N+1 tren HTTP that (Bai 2.2)]');
    console.log(&#96;  Chon 2 node theo Max RPS (125/s, 0% headroom, khong N+1) cho tai Ke hoach &#36;{PLAN_LOAD_RPS} req/s (GET) | Little SAI (dung p99): L=&#36;{wrongLittleL.toFixed(1)}&#96;);
    console.log(&#96;  Mat Node #2 luc t=1.1s (con 1 node &lt;=125/s chiu &#36;{PLAN_LOAD_RPS} req/s): OK=&#36;{g2OkAfter.length}/&#36;{g2After.length} (SLI &#36;{g2SliAfter.toFixed(1)}%) | TimeO=&#36;{g2Timeouts} | p99=&#36;{g2P99After.toFixed(1)} ms&#96;);
    console.log('  Ket qua: TRUOT (SLI sau mat 1 node &lt; 99%, p99 vo tran 120ms, khong co N+1 va tinh sai Little)');
    console.log('');

    // =========================================================================
    // CONG 3 (HONG): Khong khoa cau chi DB (maxInstances=30 =&gt; 360 &gt; 85 ket noi),
    //                khong cooldown gay flapping, va 1 node (tran ~136 req/s &lt; 220)
    //                mac ket do gia dinh CPU_sim=28% &lt; 70% + cache Redis lanh
    // =========================================================================
    const pgMaxConn = 100, pgSuper = 3, pgAdmin = 12, poolPerNode = 12;
    const usableConn = pgMaxConn - pgSuper - pgAdmin; // 85
    const brokenMaxInst = 30;
    const brokenDbConn = brokenMaxInst * poolPerNode; // 360 &gt; 85!

    const series16m = [62, 74, 58, 76, 55, 78, 57, 73, 59, 75, 56, 77, 58, 72, 54, 65];
    let cur = 2, flipsBroken = 0;
    for (const u of series16m) {
      if (u &gt;= 70 &amp;&amp; cur &lt; brokenMaxInst) { cur++; flipsBroken++; }
      else if (u &lt;= 60 &amp;&amp; cur &gt; 2) { cur--; flipsBroken++; }
    }

    for (let k = 0; k &lt; 5; k++) await redis.del(&#96;labflow:rooms:campus:&#36;{k}&#96;);
    let g3Miss = 0, g3Hit = 0, g3ReqIdx = 0;
    const g3Node = await createBackendNode(NODE_PORTS_G3[0], {
      slots: 3, // 1 node x 3 khe / 22ms ~= 136 req/s &lt; 220 req/s (thieu nang luc la nguyen nhan chinh!)
      handler: async (req, res) =&gt; {
        const key = &#96;labflow:rooms:campus:&#36;{g3ReqIdx++ % 5}&#96;;
        const cached = await redis.get(key);
        if (cached) {
          g3Hit++;
          await new Promise((r) =&gt; setTimeout(r, 22));
        } else {
          g3Miss++;
          await new Promise((r) =&gt; setTimeout(r, 130)); // cache lanh lam hang doi nang them
          await redis.set(key, rawJsonPayload, 'EX', 60);
        }
        if (!res.writableEnded) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(rawJsonPayload);
        }
      },
    });
    closers.push(g3Node.close);
    const g3Lb = await createLoadBalancer(LB_PORT_G3, NODE_PORTS_G3);
    closers.push(g3Lb.close);

    const g3Res = await runOpenLoad({ port: LB_PORT_G3, rps: PLAN_LOAD_RPS, durationMs: 2000, timeoutMs: 220 });
    const g3Ok = g3Res.filter((r) =&gt; r.ok);
    const g3Sli = (g3Ok.length / g3Res.length) * 100;
    const g3P99 = percentile(g3Res.map((r) =&gt; r.ms), 99);
    const g3Timeouts = g3Res.filter((r) =&gt; r.status === 408).length;

    console.log('[Cong 3 — Cau chi DB, Chong dao dong &amp; Pre-scale + Redis 8.2.2 (Bai 2.3)]');
    console.log(&#96;  Cau chi DB: dat maxInstances=&#36;{brokenMaxInst} =&gt; &#36;{brokenDbConn} ket noi &gt; tran an toan &#36;{usableConn} | Flapping 16p (cd=0): &#36;{flipsBroken} lan&#96;);
    console.log(&#96;  Gio G (1 node ~136/s &lt; &#36;{PLAN_LOAD_RPS} req/s, CPU_sim=28% gia dinh &lt; 70%, Redis LANH): OK=&#36;{g3Ok.length}/&#36;{g3Res.length} (SLI &#36;{g3Sli.toFixed(1)}%) | TimeO=&#36;{g3Timeouts} | p99=&#36;{g3P99.toFixed(1)} ms | Redis MISS=&#36;{g3Miss}&#96;);
    console.log('  Ket qua: TRUOT (no max_connections, flapping, thieu nang luc do CPU_sim mu + cache lanh)');
    console.log('');

    // =========================================================================
    // CONG 4 (HONG): Bang chi phi minh hoa (hang so/gia dinh) gom 5 khoan an
    //                theo Bai 2.4 ($548.20) + thieu nhan + canh bao tinh 80% tre 5 ngay
    // =========================================================================
    const coreBill = { app: 128.80, dbHaPitr: 242.50, redis: 48.00, egress: 24.00, logs: 45.00, staging: 84.00 };
    const hidden5 = {
      egressCrossAz: 142.00,       // 1. Egress &amp; Cross-AZ (JSON chua nen + media)
      logIngestDebug: 118.40,      // 2. Log ingest (LOG_DEBUG + /healthz)
      orphanSnapshotsDisks: 64.80, // 3. Snapshot het han &amp; o dia mo coi
      replicaForgottenPre: 129.00, // 4. Read replica thua &amp; quen ha pre-scale
      nonProdAlwaysOn: 94.00,      // 5. Staging/preview bat 24/7
    };
    const coreMonthly = Object.values(coreBill).reduce((a, b) =&gt; a + b, 0);        // $572.30
    const hiddenWasteMonthly = Object.values(hidden5).reduce((a, b) =&gt; a + b, 0);  // $548.20
    const rawBillMonthly = coreMonthly + hiddenWasteMonthly;                        // $1120.50
    const untaggedPct = 33.3; // Gia dinh mo phong: 4/12 tai nguyen thieu nhan
    const t04Per1k = 27.10, t05Per1k = 32.25;
    const budget = 800;
    let cum = 0, staticAlertDay = null;
    for (let d = 1; d &lt;= 30; d++) {
      const spend = d &gt;= 12 ? 24 * 2.8 : 24;
      cum += spend;
      if (!staticAlertDay &amp;&amp; cum &gt;= budget * 0.8) staticAlertDay = d;
    }
    const wastedBeforeStatic = (staticAlertDay - 12) * (24 * 2.8 - 24);

    console.log('[Cong 4 — Hoa don an (zlib), $/1k MAU &amp; Canh bao FinOps (Bai 2.4)]');
    console.log(&#96;  Payload 40 phong chua nen (do that): &#36;{(payloadBytesRaw / 1024).toFixed(2)} KB (gzip that giam xuong &#36;{(gzipBuf.length / 1024).toFixed(2)} KB nhung CHUA bat)&#96;);
    console.log(&#96;  Hoa don minh hoa (gia dinh): $&#36;{rawBillMonthly.toFixed(2)} (5 khoan an $&#36;{hiddenWasteMonthly.toFixed(2)} = &#36;{(hiddenWasteMonthly / rawBillMonthly * 100).toFixed(1)}%) | Thieu nhan (gia dinh): &#36;{untaggedPct.toFixed(1)}%&#96;);
    console.log(&#96;  Troi chi phi T04-&gt;T05: $&#36;{t04Per1k.toFixed(2)} -&gt; $&#36;{t05Per1k.toFixed(2)}/1k MAU (+19.0%, KHONG co co bao) | Canh bao tinh 80%: bao Ngay &#36;{staticAlertDay} (tre &#36;{staticAlertDay - 12} ngay, dot oan $&#36;{wastedBeforeStatic.toFixed(2)})&#96;);
    console.log(&#96;  Ket qua: TRUOT (5 khoan an chua don, thieu 4 nhan, bo lot cost drift va canh bao tre &#36;{staticAlertDay - 12} ngay)&#96;);
    console.log('');

    // =========================================================================
    // CONG 5 (HONG): Cat NHAM vao Vung Do (1 node app, bo DB Standby/PITR, tat Redis &amp; gzip)
    //                =&gt; Hoa don tren giay RE HON ($399.90 vs $572.30), nhung SLI sap
    //                duoi 220 req/s lam gia $/1M OK tang vot!
    // =========================================================================
    const redZoneBill = { app1Node: 58.40, dbPrimaryOnly: 105.00, redisOff: 0.00, egressNoGzip: 107.50, logs: 45.00, staging: 84.00 };
    const g5MonthlyUsd = Object.values(redZoneBill).reduce((a, b) =&gt; a + b, 0); // $399.90/thang

    const g5Node = await createBackendNode(NODE_PORTS_G5[0], {
      slots: 3, // 1 node x 3 khe / 28ms ~= 107 req/s &lt;&lt; 220 req/s
      handler: async (req, res) =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 28));
        if (!res.writableEnded) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(rawJsonPayload);
        }
      },
    });
    closers.push(g5Node.close);
    const g5Lb = await createLoadBalancer(LB_PORT_G5, NODE_PORTS_G5);
    closers.push(g5Lb.close);

    const g5Res = await runOpenLoad({ port: LB_PORT_G5, rps: PLAN_LOAD_RPS, durationMs: 2000, timeoutMs: 220, acceptGzip: false });
    const g5Ok = g5Res.filter((r) =&gt; r.ok);
    const g5Sli = (g5Ok.length / g5Res.length) * 100;
    const g5Timeouts = g5Res.filter((r) =&gt; r.status === 408).length;
    const g5P99 = percentile(g5Res.map((r) =&gt; r.ms), 99);
    const g5Bytes = g5Ok.reduce((s, r) =&gt; s + r.bytes, 0);
    const g5OkPerSec = g5Ok.length / 2.0;
    const g5MillionOkMonth = Math.max(0.01, (g5OkPerSec * 3600 * 6 * 30) / 1e6); // Quy doi 6h cao diem/ngay
    const g5UsdPer1MOk = g5MonthlyUsd / g5MillionOkMonth;

    console.log('[Cong 5 — Cat chi phi NHAM (Vung Do: 1 node, bo Standby/PITR, tat Redis &amp; gzip) (2.2+2.3+2.4)]');
    console.log(&#96;  Tai mo &#36;{PLAN_LOAD_RPS} req/s (GET): OK=&#36;{g5Ok.length}/&#36;{g5Res.length} (SLI &#36;{g5Sli.toFixed(1)}%) | TimeO=&#36;{g5Timeouts} | p99=&#36;{g5P99.toFixed(1)} ms | Egress=&#36;{(g5Bytes / 1024).toFixed(1)} KB&#96;);
    console.log(&#96;  Hoa don tren giay (re hon $572.30): $&#36;{g5MonthlyUsd.toFixed(2)}/thang (cat N+1, Standby/PITR &amp; Redis) | Gia thuc tren 1M OK: $&#36;{g5UsdPer1MOk.toFixed(2)}/1M OK&#96;);
    console.log('  Ket qua: TRUOT (cat Vung Do trong re hon tren bang tinh nhung sap SLI va doi gia $/1M OK)');
    console.log('');
    console.log('&gt;&gt;&gt; TONG KET KIEM DUYET BAN KHOI DAU: 0/5 cong DAT — CHUA DU CHUAN KE HOACH NANG LUC &amp; FINOPS &lt;&lt;&lt;');
  } finally {
    for (const fn of closers) await fn().catch(() =&gt; {});
    redis.disconnect();
    await redisSrv.tat();
  }
}

main().catch((e) =&gt; {
  console.error(e);
  process.exit(1);
});</code></pre>

<p>Run the starter as-is (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, single run — latency and timeout counts on your machine will vary slightly):</p>
<pre><code class="language-bash">node chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs</code></pre>
<div class="out">=== LAB 2 — MA KHOI DAU (BAN CHUA SUA, CO 5 LO HONG CHUONG 2) ===
May do: darwin arm64, Node v26.8.1, Redis 8.2.2

[Cong 1 — Du bao tai, loc nhieu log &amp; Dinh cua dinh 10 giay (Bai 2.1)]
  Log chua loc: 11700 dong (tron /healthz &amp; bot) | Dinh gio ao: 03h=2805 req (0.78 req/s)
  Ti trong Write gop ca ngay: 12.1% | Du bao 1 so don le (YoY 1.30x): 1.01 req/s (khong co dai 3 kich ban)
  Ket qua: TRUOT (tron nhieu bot/healthz, dung dinh gio che giau dinh 10s &amp; Write%, thieu 3 kich ban)

[Cong 2 — Nang luc 1 node, Dinh luat Little &amp; Failover N+1 tren HTTP that (Bai 2.2)]
  Chon 2 node theo Max RPS (125/s, 0% headroom, khong N+1) cho tai Ke hoach 220 req/s (GET) | Little SAI (dung p99): L=26.4
  Mat Node #2 luc t=1.1s (con 1 node &lt;=125/s chiu 220 req/s): OK=37/275 (SLI 13.5%) | TimeO=238 | p99=222.0 ms
  Ket qua: TRUOT (SLI sau mat 1 node &lt; 99%, p99 vo tran 120ms, khong co N+1 va tinh sai Little)

[Cong 3 — Cau chi DB, Chong dao dong &amp; Pre-scale + Redis 8.2.2 (Bai 2.3)]
  Cau chi DB: dat maxInstances=30 =&gt; 360 ket noi &gt; tran an toan 85 | Flapping 16p (cd=0): 14 lan
  Gio G (1 node ~136/s &lt; 220 req/s, CPU_sim=28% gia dinh &lt; 70%, Redis LANH): OK=6/440 (SLI 1.4%) | TimeO=434 | p99=222.2 ms | Redis MISS=7
  Ket qua: TRUOT (no max_connections, flapping, thieu nang luc do CPU_sim mu + cache lanh)

[Cong 4 — Hoa don an (zlib), $/1k MAU &amp; Canh bao FinOps (Bai 2.4)]
  Payload 40 phong chua nen (do that): 8.87 KB (gzip that giam xuong 0.48 KB nhung CHUA bat)
  Hoa don minh hoa (gia dinh): $1120.50 (5 khoan an $548.20 = 48.9%) | Thieu nhan (gia dinh): 33.3%
  Troi chi phi T04-&gt;T05: $27.10 -&gt; $32.25/1k MAU (+19.0%, KHONG co co bao) | Canh bao tinh 80%: bao Ngay 17 (tre 5 ngay, dot oan $216.00)
  Ket qua: TRUOT (5 khoan an chua don, thieu 4 nhan, bo lot cost drift va canh bao tre 5 ngay)

[Cong 5 — Cat chi phi NHAM (Vung Do: 1 node, bo Standby/PITR, tat Redis &amp; gzip) (2.2+2.3+2.4)]
  Tai mo 220 req/s (GET): OK=39/440 (SLI 8.9%) | TimeO=401 | p99=221.7 ms | Egress=345.8 KB
  Hoa don tren giay (re hon $572.30): $399.90/thang (cat N+1, Standby/PITR &amp; Redis) | Gia thuc tren 1M OK: $31.65/1M OK
  Ket qua: TRUOT (cat Vung Do trong re hon tren bang tinh nhung sap SLI va doi gia $/1M OK)

&gt;&gt;&gt; TONG KET KIEM DUYET BAN KHOI DAU: 0/5 cong DAT — CHUA DU CHUAN KE HOACH NANG LUC &amp; FINOPS &lt;&lt;&lt;</div>

<p>Look at what those five broken outputs expose in real life: Gate 1 thinks peak hour is <strong>03:00</strong> (<code>0.78 req/s</code>) because 2,500 scanner bots outnumber organic traffic, hiding a real <strong>135.2 req/s</strong> 10-second registration tsunami and a <code>53.7%</code> Write surge; Gate 2 sizes only 2 nodes from bare Max RPS (<code>125/s</code>) for the <code>220 req/s</code> Plan load, so when Node #2 dies at <code>t = 1.1 s</code>, the single surviving node (<code>&lt;= 125 req/s</code>) collapses SLI to <strong>13.5%</strong> with 238 timeouts; Gate 3 lets an autoscale burst open <code>360</code> DB connections against an <code>85</code>-connection cap, flaps <strong>14 times</strong> in 16 minutes, and collapses to <strong>1.4% SLI</strong> (434 timeouts!) at 08:00:00 — here <strong><code>CPU_sim=28%</code> is a simulated I/O-bound assumption</strong> illustrating why CPU-only reactive scaling never triggered, leaving 1 node whose primary bottleneck is sheer <strong>lack of capacity</strong> (<code>1 node × 3 slots / 22 ms ≈ 136 req/s &lt; 220 req/s</code>, even if cache were warm!), made even worse by cold-Redis <code>130 ms</code> misses; Gate 4 models <code>$548.20/mo</code> (48.9%) of hidden waste and notices a Day-12 leak 5 days late; and Gate 5’s Red-Zone cut (<code>$399.90/mo</code> — genuinely <code>$172.40</code> cheaper on paper than <code>$572.30</code>!) wrecks SLI down to <strong>8.9%</strong> while exploding effective cost per 1M successful requests to <strong>$31.65</strong>!</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Forecasting from hourly averages, ignoring your own forecast, and plugging <code>p99</code> into Little’s Law.</strong> Dividing a 10-second opening stampede across 3,600 seconds makes <code>135.2 req/s</code> look like <code>0.62 req/s</code> — an understatement of more than <strong>200×</strong>! Worse, computing a Plan forecast of <code>219.7 req/s</code> in Gate 1 and then sizing or testing only at 150 req/s leaves your cluster under-provisioned on launch morning. And when sizing concurrency with Little’s Law (<code>L = λ × W</code>), using <code>p99</code> (<code>120 ms ⇒ L = 26.4</code>) instead of mean service time <code>W_avg</code> (<code>33.1 ms ⇒ L = 7.29</code>) breaks the theorem’s core mathematical assumption — always use <code>W_avg</code> for steady-state concurrency, and add explicit headroom for burstiness.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Pre-scaling servers without warming Redis, or cutting Red-Zone redundancy because it looks cheaper on a spreadsheet.</strong> Even with 5 pre-scaled app nodes ready at 08:00:00, leaving Redis cold triggers a thundering herd of slow <code>130 ms</code> DB misses right at launch (try <code>WARM_REDIS=0</code> in Stretch 1 to watch <code>p99</code> jump to <code>132.1 ms</code> with 15 misses!). Likewise, deleting <code>N+1</code> redundancy, DB Standby/PITR, and Redis genuinely lowers the paper bill from <code>$572.30</code> to <strong><code>$399.90/mo</code></strong> (<code>-30.1%</code> cheaper on a naive spreadsheet!), yet under <code>220 req/s</code> peak load over 91% of users time out — pushing true unit cost up to <strong><code>$31.65/1M OK</code></strong> instead of <strong><code>$4.01/1M OK</code></strong> with Green-Zone optimization.</p>
</div>

<h3>4. Three-level hints (open one level at a time)</h3>
<p>Copy <code>01-khoi-dau-chuong-2-hong.mjs</code> into your own working file and patch Gates 1–5 yourself before reading the reference solution.</p>

<div class="callout warn">
  <h4>Hint Level 1 — Direction (which mechanism fixes each gate)</h4>
  <ul>
    <li><strong>Gate 1:</strong> Filter out <code>r.route === '/healthz' || r.bot</code> first; bucket remaining events into 10-second windows (<code>Math.floor(r.sec / 10)</code>) tracking both total and <code>POST</code> counts; multiply the winning 10 s RPS by <code>YoY = 1.30</code>, then output Base (<code>175.8</code>), Plan (<code>219.7</code>), and Storm (<code>281.2 req/s</code>).</li>
    <li><strong>Gate 2:</strong> Feed Plan (<code>219.7 req/s</code>) directly into sizing: <code>effPerNode = 85 * (1 - 0.35) = 55.25</code>, <code>N = Math.ceil(219.7 / 55.25) = 4</code>, and deploy <code>N+1 = 5</code> backend ports under <code>220 req/s</code> open load. Compute Little’s Law using <code>g2AvgMs / 1000</code> (not <code>0.120</code>).</li>
    <li><strong>Gate 3:</strong> Compute <code>maxByDb = Math.floor(85 / 12) = 7</code> and <code>maxByBudget = Math.floor(60 / (0.08 * 24)) = 31</code>, then set <code>safeMax = Math.min(maxByDb, maxByBudget) = 7</code>. Add a <code>cooldown = 3</code> counter and widen thresholds to <code>u &gt;= 75</code> / <code>u &lt;= 45</code>. For the live <code>220 req/s</code> opening burst, pre-scale <strong>5 nodes</strong> (matching Gate 2’s Plan <code>N+1</code>) and pre-populate all 5 Redis keys (<code>labflow:rooms:v2:campus:0..4</code>) before firing load.</li>
    <li><strong>Gate 4:</strong> Keep the real <code>zlib.gzipSync</code> measurement, sum the 5 itemized Lesson 2.4 hidden bills (<code>$548.20</code>) against the clean core bill (<code>$572.30</code>), add a rolling 7-day median anomaly check guarded by <code>dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay</code> (don’t forget <code>dailyHistory.push(spend)</code> each day!), enforce the 4/4 tag policy target, and raise a drift flag when <code>$/1k MAU</code> increases over <code>+10%</code>.</li>
    <li><strong>Gate 5:</strong> Keep the Green-Zone clean bill (<code>$572.30/mo</code>, matching Gate 4) with 2 app nodes (<code>N+1</code> for the cached read endpoint), store <code>gzipBuf</code> directly in Redis via <code>redis.setBuffer</code>, read it via <code>redis.getBuffer</code> with header <code>Content-Encoding: gzip</code>, then run a second failover pass after killing Node #2 to prove <code>N+1</code> holds <code>100.0%</code> SLI while Redis is alive and warm.</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Hint Level 2 — Concrete edge cases to get right</h4>
  <ul>
    <li><strong>Gate 1 bucket boundary:</strong> Dividing <code>peak10sEntry.total</code> by <code>10</code> gives RPS for the busiest 10-second bucket; compute <code>Write%</code> from <em>inside that peak 10-second bucket</em> (<code>peak10sEntry.write / peak10sEntry.total</code>), not across the whole 24-hour file, because Write share jumps from ~10% on normal hours to <strong>53.7%</strong> during the 08:00:00 stampede!</li>
    <li><strong>Gate 2 post-failover window &amp; read-only caveat:</strong> When killing Node #5 at <code>t = 1100 ms</code>, evaluate post-failover metrics on requests launched at <code>relMs &gt;= 1150</code> so you cleanly measure the surviving 4-node cluster (<code>64.7%</code> of knee capacity) without mixing in the socket reset at the kill millisecond. Remember the load generator only fires <code>GET /api/rooms</code> — in production, test the <code>53.7%</code> write traffic against PostgreSQL separately.</li>
    <li><strong>Gate 3 scale-down reminder:</strong> Pre-scaling to 5 nodes for registration morning without scheduling a return to 2 baseline nodes at <code>T+60m</code> silently inflates compute spend for the next 29 days (Hidden Bill #4 from Lesson 2.4!). Always pair every pre-scale action with its scheduled scale-down.</li>
    <li><strong>Gate 4 anomaly-day overwrite bug:</strong> Inside the 30-day loop, you MUST guard with <code>if (dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay)</code> and call <code>dailyHistory.push(spend)</code> at the end of every iteration — without <code>!anomalyDay</code>, once the monthly forecast crosses 115%, <code>anomalyDay</code> gets overwritten every day up to Day 30 and Gate 4 fails!</li>
    <li><strong>Gate 5 Redis binary buffers &amp; scope of 2-node <code>N+1</code>:</strong> Use <code>redis.setBuffer</code> / <code>redis.getBuffer</code> (not string <code>get</code>/<code>set</code>) so binary gzip bytes are not corrupted by UTF-8 decoding. And remember why 2 nodes suffice here while Gate 2 needed 5: Redis serves the cached buffer in <code>~1 ms</code> vs. Gate 2’s <code>32 ms</code> path — if Redis dies and requests fall back to a <code>28 ms</code> DB query (<code>≈ 107 req/s/node</code>), 1 surviving node cannot carry <code>220 req/s</code>.</li>
  </ul>
</div>

<div class="callout ok">
  <h4>Hint Level 3 — Near-solution skeleton for Gates 1, 2, 3, and 4</h4>
  <pre><code class="language-javascript">// Gate 1: Filter noise -&gt; 10-second Peak-of-Peak + Write% + 3-scenario YoY band
const filtered = rawLines.filter((r) =&gt; r.route !== '/healthz' &amp;&amp; !r.bot);
const win10s = new Map();
for (const r of filtered) {
  const k = Math.floor(r.sec / 10);
  const cur = win10s.get(k) || { total: 0, write: 0 };
  cur.total++;
  if (r.method === 'POST') cur.write++;
  win10s.set(k, cur);
}

// Gate 2 &amp; 3: Size directly from Plan (219.7 req/s), lock dual fuse &amp; pre-warm 5 Redis keys
const effPerNode = 85 * (1 - 35 / 100); // 55.25 req/s
const nPlusOne = Math.ceil(planForecast / effPerNode) + 1; // ceil(219.7/55.25) + 1 = 5 nodes
const safeMaxInst = Math.min(Math.floor((100 - 3 - 12) / 12), Math.floor(60 / (0.08 * 24))); // min(7, 31) = 7
for (let k = 0; k &lt; 5; k++) {
  await redis.set(&#96;labflow:rooms:v2:campus:&#36;{k}&#96;, rawJsonPayload, 'EX', 300);
}

// Gate 4: Daily anomaly alert (guard dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay, then push!)
for (let d = 1; d &lt;= 30; d++) {
  const spend = d &gt;= 12 ? 24 * 2.8 : 24;
  cum += spend;
  if (!staticDay &amp;&amp; cum &gt;= budget * 0.8) staticDay = d;
  if (dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay) {
    const med7 = median(dailyHistory.slice(-7));
    const forecastMonth = (cum / d) * 30;
    if ((spend &gt;= med7 * 1.75 &amp;&amp; spend &gt;= 20) || forecastMonth &gt; budget * 1.15) {
      anomalyDay = d;
    }
  }
  dailyHistory.push(spend);
}</code></pre>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Pass requirement (verifiable)</th><th>Common deduction</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1: Clean Forecast &amp; 10 s Peak-of-Peak</strong></td><td>1.5</td><td>Filters <code>2,880 /healthz</code> + <code>2,500</code> bots (<code>6,320</code> organic), finds <code>08h</code> peak &amp; <code>135.2 req/s</code> 10 s peak (<code>53.7%</code> Write), outputs 3 YoY <code>1.30×</code> scenarios (<code>175.8 / 219.7 / 281.2 req/s</code>)</td><td>Leaving bots in log or reporting only hourly average (-1.0)</td></tr>
    <tr><td><strong>Gate 2: SLO Knee (Plan 219.7), Little &amp; N+1</strong></td><td>2.0</td><td>Sizes directly from Plan <code>219.7 req/s</code> using Knee (<code>85/s</code>) + <code>35%</code> headroom ⇒ <code>N = 4</code>, <strong><code>N+1 = 5</code> nodes</strong> (Storm <code>281.2 ⇒ 7</code>), uses <code>W_avg</code> in Little’s Law (<code>L ≈ 7.29</code>), survives live Node #5 kill at <code>220 req/s</code> (GET) with <code>SLI &gt;= 99.0%</code>, <code>0</code> timeouts, <code>p99 &lt;= 120 ms</code></td><td>Ignoring Gate 1 forecast (sizing for 150 instead of 219.7), using Max RPS, or plugging <code>p99</code> into Little (-1.0)</td></tr>
    <tr><td><strong>Gate 3: Dual Fuse, Anti-Flap &amp; Pre-Warm Redis</strong></td><td>1.5</td><td>Locks <code>safeMax = min(7, 31) = 7</code> (<code>84/85</code> DB conns), reduces flapping to <code>&lt;= 2</code> flips via Hysteresis+Cooldown, pre-scales <strong>5 nodes</strong> + warms 5 Redis keys at <code>220 req/s</code> (<code>SLI = 100.0%</code>, <code>0</code> MISS, <code>p99 &lt;= 80 ms</code>, scale-down scheduled)</td><td>Exceeding DB connection ceiling or pre-scaling with cold Redis (-1.0)</td></tr>
    <tr><td><strong>Gate 4: Hidden Bills (zlib), $/1k MAU &amp; FinOps</strong></td><td>1.5</td><td>Measures real gzip (<code>8.87 → 0.48 KB, -94.6%</code>), itemizes all 5 Lesson 2.4 hidden bills (<code>$548.20</code> ⇒ <code>$572.30</code>, <code>-48.9%</code>), enforces <code>0%</code> untagged target, flags <code>+19.0%</code> <code>$/1k MAU</code> drift, catches Day-12 leak on Day 12 (<code>5</code> days early, saving <code>$216</code>)</td><td>Forgetting <code>!anomalyDay</code> / <code>dailyHistory.length &gt;= 7</code> guard or relying only on static 80% alert (-1.0)</td></tr>
    <tr><td><strong>Gate 5: Green (<code>$572.30</code>) vs. Red (<code>$399.90</code>) Proof</strong></td><td>1.5</td><td>Consistent with Gate 4’s bill: proves Red cut (<code>$399.90</code>) crashes SLI to <code>8.9%</code> (<code>$31.65/1M OK</code>), while Green-Zone (<code>$572.30</code>, 2 <code>N+1</code> read nodes + Redis gzip) hits <code>SLI = 100.0%</code>, <code>p99 &lt;= 35 ms</code>, <code>$4.01/1M OK</code>, and Run 2 failover holds <code>SLI = 100.0%</code> (Redis warm)</td><td>Using inconsistent bill numbers or cutting <code>N+1</code>/Standby/Redis (-1.0)</td></tr>
    <tr><td><strong>Milestone 2 Capacity &amp; FinOps Dossier</strong></td><td>2.0</td><td>Customized <code>03-moc-du-an-2-kiem-duyet.mjs</code> for your registered project track scores <code>&gt;= 8/10</code> (target <code>10/10</code>) with <code>nodesPlanned &gt;= ceil(planRps/eff)+1</code>, machine proofs &amp; Green/Red policy</td><td>Copy-pasting LabFlow numbers or mismatching <code>nodesPlanned</code> vs. <code>planRps</code> (-1.0)</td></tr>
  </tbody>
</table>

<h3>How companies do this</h3>
<ul>
  <li><strong>Pre-Event Capacity Certification:</strong> Before major peaks (11/11 sales, university enrollment, new product launches), SRE teams hold a formal capacity review combining Product’s growth forecast, cleaned 10-second Peak-of-Peak logs (separating Read and Write shares), verified single-node SLO Knee benchmarks, and pre-scale/pre-warm runbooks — signed off days to weeks ahead so cloud quotas can be raised in time.</li>
  <li><strong>Database &amp; Budget Fuses in Infrastructure-as-Code:</strong> Production teams never let developers type arbitrary <code>maxReplicas: 50</code> in Terraform or Kubernetes HPA without CI validation against PostgreSQL <code>max_connections</code> (or PgBouncer server/client pool limits) and maximum 24-hour spend caps.</li>
  <li><strong>Unit Economics + Adversarial Angle (EDoS / Denial-of-Wallet &amp; Log Poisoning):</strong> Mature FinOps teams track <code>$/1k MAU</code> or <code>$/1k Orders</code> on the same executive dashboard as SLOs so silent inefficiencies surface within weeks, while enforcing 4 mandatory tags in CI/CD. Watch out for two adversarial threats: (1) <strong>EDoS (Economic Denial of Sustainability / Denial-of-Wallet)</strong> where bots trigger unbounded autoscaling or expensive uncached routes to explode your cloud bill, and (2) <strong>forecast poisoning</strong> where unblocked bot spikes distort historical logs and trick you into over-provisioning at 03:00 — mitigate both with edge rate limiting, strict <code>maxInstances</code> caps, pre-warmed caches, and separating bot traffic from organic baselines (you will go deeper on traffic defense in <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
</ul>

<h3>🧯 If it breaks during peak traffic</h3>
<p><strong>Scenario:</strong> It is <code>08:03</code> on FPTU registration morning. The 10-second burst hits <code>2×</code> your Plan forecast, your FinOps daily anomaly alert fires because bot traffic is hammering uncached search endpoints, 1 of your 5 pre-scaled app nodes dies from OOM, and someone suggests “manually setting <code>maxInstances = 25</code> right now so we have plenty of servers”.</p>
<ol>
  <li><strong>Block the panic scale-up above the DB fuse immediately (0–30 s):</strong> Never raise <code>maxInstances</code> past your PostgreSQL connection ceiling (<code>safeMax = 7</code> without PgBouncer) — pushing 25 nodes straight into <code>max_connections = 100</code> triggers <code>FATAL: sorry, too many clients already</code> and takes down the entire healthy cluster!</li>
  <li><strong>Cut bot traffic at the edge first (30–90 s):</strong> Enable strict edge rate limiting / bot challenge on Cloudflare so automated scrapers stop burning app slots and triggering EDoS spend; isolate organic booking traffic from noisy uncached search routes.</li>
  <li><strong>Warm Redis keys BEFORE adding replacement capacity (1–3 min):</strong> Confirm your 4 surviving <code>N+1</code> nodes are still serving cached <code>GET /api/rooms</code> cleanly; if a campus key expired or cache was evicted, run the pre-warm script first so newly started nodes do not slam PostgreSQL with cold-cache <code>130 ms</code> misses.</li>
  <li><strong>Scale cleanly up to the verified fuse &amp; shed non-core load (3–6 min):</strong> Replace the dead node and scale up only within <code>safeMax</code> (up to <code>7</code> nodes — Storm <code>N+1</code> capacity). If organic 10-second load still exceeds Storm capacity, shed non-critical traffic early (<code>503</code>) rather than letting queues build into universal timeouts (covered deeply in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</li>
  <li><strong>Schedule scale-down &amp; reconcile Forecast vs. Actual (after peak):</strong> Once traffic subsides, execute the scheduled scale-down so temporary peak nodes do not linger for 29 days; within 48 hours, log actual 10-second Peak-of-Peak, Write%, and <code>$/1M OK</code> against your Milestone 2 plan and keep every Red-Zone safeguard (<code>N+1</code>, DB standby, backups) intact.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher: “Why did our unfiltered access log say 03:00 was peak hour at <code>0.78 req/s</code>, yet the server crashed at 08:00:00?”</strong><br>
    <em>Model answer:</em> Two distortions stacked together. First, failing to filter <code>2,880 /healthz</code> probes and <code>2,500</code> 03:00 scanner bots turned 03:00 into a fake peak hour. Second, averaging the 08:00:00 opening stampede over a full 3,600-second hour diluted a real <strong>135.2 req/s</strong> 10-second Peak-of-Peak down to <code>0.62 req/s</code> (<code>218.2×</code> too low in this sample log) and hid that Write share surged to <code>53.7%</code>.<br>
    <em>Follow-up “why”:</em> Why should you still track bot traffic separately instead of deleting those logs completely? (Because bots don’t predict organic capacity, yet they still hit your edge WAF, rate limits, and egress bill.)<br>
    <em>Common mistake:</em> Sizing servers from daily average QPS or hourly averages without checking 10-second windows.</li>
  <li><strong>1–2 years: “Why can’t we size a Node.js API using Max RPS before crash and auto-scale solely on <code>CPU &gt;= 70%</code>?”</strong><br>
    <em>Model answer:</em> Near Max RPS, queuing delay (<code>∝ ρ / (1 − ρ)</code>) explodes vertically so <code>p99</code> breaks SLO long before the server crashes — you must size from the <strong>SLO Knee</strong> (<code>85 req/s</code> in Lab 2) plus headroom and <code>N+1</code> (giving 5 nodes for Plan <code>219.7 req/s</code>). Meanwhile, I/O-bound Node.js APIs waiting on PostgreSQL/Redis can completely exhaust concurrency slots while CPU stays low (in Gate 3 Starter, <code>CPU_sim=28%</code> is a simulated assumption showing why CPU-only autoscaling stayed stuck at 1 node; the primary cause of the <code>1.4%</code> SLI collapse was sheer lack of capacity — <code>1 node × 3 slots / 22 ms ≈ 136 req/s &lt; 220 req/s</code> even with warm cache — compounded by cold-Redis <code>130 ms</code> misses). Scale on in-flight requests, queue depth, or <code>p99</code>, and pre-scale + pre-warm caches before scheduled peaks.<br>
    <em>Follow-up “why”:</em> What happens if you apply Little’s Law using <code>p99</code> instead of <code>W_avg</code>? (Little’s Law <code>L = λ × W</code> holds strictly for long-run averages; plugging in <code>p99</code> overstates average concurrency and breaks the identity.)<br>
    <em>Common mistake:</em> Thinking low CPU% proves a Node.js backend has plenty of headroom left.</li>
  <li><strong>Mid-level: “Your team wants to set Kubernetes HPA <code>maxReplicas: 30</code> for safety on flash-sale day. What single calculation could prevent an outage?”</strong><br>
    <em>Model answer:</em> Calculate the <strong>database connection fuse</strong>: <code>max_by_db = floor((max_connections − superuser_reserved − admin_jobs) / pool_per_node)</code>. With <code>100</code> max connections, <code>3</code> reserved for superuser, <code>12</code> for admin/jobs, and <code>12</code> per node, <code>safeMax = 7</code> nodes (<code>84/85</code> connections — exact room for Storm <code>N+1 = 7</code>). Allowing 30 nodes opens <code>360</code> connections, triggering <code>sorry, too many clients already</code> and crashing healthy nodes too — to scale beyond 7 nodes you must introduce PgBouncer transaction pooling (capping server connections via <code>default_pool_size</code>/<code>max_db_connections &lt;= 85</code>, checking <code>nodes × app_pool &lt;= max_client_conn</code>, and measuring pool wait time), and still pair it with a 24-hour budget fuse.<br>
    <em>Follow-up “why”:</em> Why did we also add Hysteresis and a 3-minute cooldown? (To stop rapid scale-out/scale-in flapping during noisy traffic — in Lab 2 that dropped 16-minute scaling churn from 14 flips to 2.)<br>
    <em>Common mistake:</em> Setting a high <code>maxReplicas</code> “just in case” without checking downstream PostgreSQL connection limits or EDoS spend caps.</li>
  <li><strong>3+ years (Senior): “Finance demands a 40% cloud cost reduction next quarter without sacrificing our 99.9% SLO. How do you decide what to cut and how do you prove it worked?”</strong><br>
    <em>Model answer:</em> Classify every line item into <strong>Green Zone</strong> (the 5 hidden bills from Lesson 2.4: Egress/Cross-AZ gzip &amp; R2, Log ingest <code>DEBUG</code>/<code>/healthz</code>, verified orphan snapshots/disks, unused read replicas &amp; forgotten pre-scale, and always-on 24/7 non-prod staging) versus <strong>Red Zone</strong> (off-limits: <code>N+1</code> failover capacity, DB standby, PITR backups, and SLO monitoring). Track <strong>unit economics</strong> (<code>$/1k MAU</code> and <code>$/1M OK</code>) alongside SLOs and validate failover under load — in Lab 2 Gates 4–5, cleaning the 5 hidden bills cut the illustrative bill by <code>48.9%</code> (<code>$1,120.50 → $572.30</code>), whereas cutting further into the Red Zone (<code>$399.90/mo</code> — <code>$172.40</code> cheaper on paper!) dropped SLI to <code>8.9%</code> and spiked real cost to <strong><code>$31.65/1M OK</code></strong> versus <strong><code>$4.01/1M OK</code></strong> in the Green Zone.<br>
    <em>Follow-up “why”:</em> Why is a daily anomaly alert with a dollar floor (e.g., <code>&gt;= 1.75× median_7d</code> and <code>&gt;= $20/day</code>) far better than a static 80% monthly budget alarm? (A static monthly alarm fires days after a leak begins — 5 days late in Lab 2, wasting <code>$216</code> — whereas a daily anomaly alert catches runaway loops within hours while the dollar floor prevents false alarms on tiny dev accounts.)<br>
    <em>Common mistake:</em> Cutting backups, standby databases, or <code>N+1</code> nodes because they look “idle” on a quiet Tuesday.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare only after patching and running your own script. Below is the complete runnable reference solution <code>chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs</code> (ports <code>19811–19826</code>), sized consistently to Gate 1’s Plan forecast (<code>219.7 req/s</code> ⇒ <code>5</code> nodes, <code>220 req/s</code> test load) and Gate 4’s itemized <code>$572.30</code> bill:</p>

<pre><code class="language-javascript">// chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs
// LOI GIAI THAM KHAO — da va du 5 cong Nang luc &amp; Chi phi cua Chuong 2 (co hoa dong bo theo du bao Ke hoach 219.7 req/s).
// Can cong-cu/redis-tam.mjs (tu Bai 0.1), redis-server tren may va goi ioredis (npm i ioredis).
// Thu pha cong bang bien moi truong:
//   CLUSTER_NODES=2 WARM_REDIS=0 CUT_RED_ZONE=1 node chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { Worker } from 'node:worker_threads';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const INCLUDE_NOISE = process.env.INCLUDE_NOISE === '1';
const CLUSTER_NODES = Number(process.env.CLUSTER_NODES || 5); // Ke hoach 219.7/55.25 =&gt; N=4, N+1=5 node (dat 2 de pha!)
const WARM_REDIS = process.env.WARM_REDIS !== '0';
const ANOMALY_MULT = Number(process.env.ANOMALY_MULT || 1.75);
const CUT_RED_ZONE = process.env.CUT_RED_ZONE === '1';

const LB_PORT_G2 = 19811;
const NODE_PORTS_G2 = [19812, 19813, 19814, 19815, 19816].slice(0, Math.max(1, Math.min(5, CLUSTER_NODES)));
const LB_PORT_G3 = 19817;
const NODE_PORTS_G3 = [19818, 19819, 19820, 19821, 19822]; // Pre-scale 5 node khop Ke hoach N+1
const LB_PORT_G5 = 19823;
const NODE_PORTS_G5 = CUT_RED_ZONE ? [19824] : [19824, 19825]; // 2 node N+1 cho route doc cache Redis (~1ms)
const REDIS_PORT = 19826;

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT 25s — tu dong thoat!');
  process.exit(1);
}, 25000);
guard.unref();

const workDir = path.dirname(new URL(import.meta.url).pathname);
const eventsLogPath = path.join(workDir, 'labflow-c2-events.jsonl');

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  const idx = Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1);
  return s[idx];
}

function median(arr) {
  const s = [...arr].sort((a, b) =&gt; a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function ensureEventsLog(filePath) {
  if (fs.existsSync(filePath)) return;
  const lines = [];
  for (let t = 0; t &lt; 86400; t += 30) {
    lines.push(JSON.stringify({ sec: t, route: '/healthz', method: 'GET', status: 200, bot: false }));
  }
  for (let i = 0; i &lt; 2500; i++) {
    const sec = 10800 + (i % 900);
    const route = i % 2 === 0 ? '/.env' : '/wp-login.php';
    lines.push(JSON.stringify({ sec, route, method: 'GET', status: 404, bot: true }));
  }
  for (let i = 0; i &lt; 4420; i++) {
    const h = i % 24;
    const baseHour = h &gt;= 8 &amp;&amp; h &lt;= 17 ? h : (8 + (i % 10));
    const sec = (i % 3 === 0 ? h : baseHour) * 3600 + ((i * 37) % 3600);
    const isWrite = i % 10 === 0;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  for (let i = 0; i &lt; 1350; i++) {
    const sec = 28800 + (i % 10);
    const isWrite = (i % 100) &lt; 52;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  for (let i = 0; i &lt; 550; i++) {
    const sec = 28810 + (i % 50);
    const isWrite = (i % 100) &lt; 42;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  fs.writeFileSync(filePath, lines.join('&#92;n') + '&#92;n', 'utf8');
}

function buildRoomsPayload() {
  const rooms = [];
  for (let i = 1; i &lt;= 40; i++) {
    rooms.push({
      id: &#96;LAB-&#36;{String(i).padStart(3, '0')}&#96;,
      building: i &lt;= 20 ? 'Alpha' : 'Beta',
      floor: (i % 5) + 1,
      seats: 30 + (i % 4) * 10,
      equipment: ['Oscilloscope', 'RaspberryPi-Kit', 'LogicAnalyzer', 'Projector-4K'],
      availableSlots: ['07:30-09:30', '09:45-11:45', '13:00-15:00', '15:15-17:15'],
      status: 'OPEN',
    });
  }
  return JSON.stringify({ campus: 'FPTU-HL', semester: 'SU26', count: rooms.length, rooms });
}

// May phat tai MO HINH MO (open-loop, chi ban GET) chay tren Worker thread doc lap
function runOpenLoad({ port, pathName = '/api/rooms', rps, durationMs, timeoutMs = 220, acceptGzip = false }) {
  const workerCode = &#96;
    const http = require('node:http');
    const { performance } = require('node:perf_hooks');
    const { parentPort, workerData } = require('node:worker_threads');
    const { port, pathName, rps, durationMs, timeoutMs, acceptGzip } = workerData;
    const agent = new http.Agent({ keepAlive: true, maxSockets: 256 });
    const intervalMs = 1000 / rps;
    const totalScheduled = Math.floor((durationMs / 1000) * rps);
    const results = [];
    let pending = 0;
    let finishedSchedule = false;
    const startWall = performance.now();

    function maybeDone() {
      if (finishedSchedule &amp;&amp; pending === 0) {
        agent.destroy();
        parentPort.postMessage(results);
      }
    }

    function fire() {
      pending++;
      const t0 = performance.now();
      const relMs = t0 - startWall;
      let settled = false;
      const done = (ok, status, bytes) =&gt; {
        if (settled) return;
        settled = true;
        results.push({ relMs, ms: performance.now() - t0, ok, status, bytes });
        pending--;
        maybeDone();
      };
      const req = http.request({
        host: '127.0.0.1',
        port,
        path: pathName,
        method: 'GET',
        agent,
        headers: acceptGzip ? { 'Accept-Encoding': 'gzip' } : {},
      }, (res) =&gt; {
        let bytes = 0;
        res.on('data', (chunk) =&gt; { bytes += chunk.length; });
        res.on('end', () =&gt; done(res.statusCode === 200, res.statusCode, bytes));
      });
      req.setTimeout(timeoutMs, () =&gt; {
        req.destroy();
        done(false, 408, 0);
      });
      req.on('error', () =&gt; done(false, 502, 0));
      req.end();
    }

    let sent = 0;
    function tick() {
      const elapsed = performance.now() - startWall;
      while (sent &lt; totalScheduled &amp;&amp; sent * intervalMs &lt;= elapsed) {
        fire();
        sent++;
      }
      if (sent &lt; totalScheduled) {
        setTimeout(tick, 2);
      } else {
        finishedSchedule = true;
        maybeDone();
      }
    }
    tick();
  &#96;;
  return new Promise((resolve, reject) =&gt; {
    const w = new Worker(workerCode, {
      eval: true,
      workerData: { port, pathName, rps, durationMs, timeoutMs, acceptGzip },
    });
    w.once('message', resolve);
    w.once('error', reject);
  });
}

function createBackendNode(port, { slots = 4, serviceMs = 32, handler = null } = {}) {
  let active = 0;
  const queue = [];

  const runNext = () =&gt; {
    while (active &lt; slots &amp;&amp; queue.length &gt; 0) {
      const job = queue.shift();
      active++;
      const finish = () =&gt; {
        active--;
        runNext();
      };
      if (handler) {
        Promise.resolve(handler(job.req, job.res)).finally(finish);
      } else {
        setTimeout(() =&gt; {
          if (!job.res.writableEnded) {
            job.res.writeHead(200, { 'Content-Type': 'application/json' });
            job.res.end('{"ok":true}');
          }
          finish();
        }, serviceMs);
      }
    }
  };

  const server = http.createServer((req, res) =&gt; {
    queue.push({ req, res });
    runNext();
  });

  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        port,
        close: () =&gt; new Promise((r) =&gt; {
          server.closeAllConnections?.();
          server.close(() =&gt; r());
        }),
      });
    });
  });
}

function createLoadBalancer(port, targetPorts) {
  let idx = 0;
  const alive = new Set(targetPorts);
  const agent = new http.Agent({ keepAlive: true, maxSockets: 256 });

  const server = http.createServer((req, res) =&gt; {
    const list = [...alive];
    if (!list.length) {
      res.writeHead(503);
      return res.end('no backends');
    }
    const target = list[idx++ % list.length];
    const proxy = http.request({
      host: '127.0.0.1',
      port: target,
      path: req.url,
      method: req.method,
      headers: req.headers,
      agent,
    }, (up) =&gt; {
      res.writeHead(up.statusCode, up.headers);
      up.pipe(res);
    });
    proxy.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502);
        res.end('bad gateway');
      }
    });
    req.pipe(proxy);
  });

  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        killTarget: (p) =&gt; alive.delete(p),
        close: () =&gt; new Promise((r) =&gt; {
          agent.destroy();
          server.closeAllConnections?.();
          server.close(() =&gt; r());
        }),
      });
    });
  });
}

async function main() {
  ensureEventsLog(eventsLogPath);
  const rawJsonPayload = buildRoomsPayload();
  const payloadBytesRaw = Buffer.byteLength(rawJsonPayload);
  const gzipBuf = zlib.gzipSync(rawJsonPayload);
  const gzipRatioPct = (1 - gzipBuf.length / payloadBytesRaw) * 100;

  const redisSrv = await batRedisTam(REDIS_PORT);
  const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 1 });
  const closers = [];
  let passed = 0;

  try {
    console.log('=== LAB 2 — LOI GIAI THAM KHAO (DA SUA DU 5 CONG CHUONG 2) ===');
    console.log(&#96;May do: &#36;{process.platform} &#36;{process.arch}, Node &#36;{process.version}, Redis 8.2.2&#96;);
    console.log(&#96;Cau hinh: INCLUDE_NOISE=&#36;{INCLUDE_NOISE ? 1 : 0} | CLUSTER_NODES=&#36;{NODE_PORTS_G2.length} | WARM_REDIS=&#36;{WARM_REDIS ? 1 : 0} | ANOMALY_MULT=&#36;{ANOMALY_MULT} | CUT_RED_ZONE=&#36;{CUT_RED_ZONE ? 1 : 0}&#96;);
    console.log('');

    // =========================================================================
    // CONG 1 (CHUAN): Loc /healthz &amp; bot 03h, tinh Dinh 10 giay (Peak-of-Peak),
    //                 tach Write% dinh 10s, xuat dai 3 kich ban (YoY 1.30x)
    // =========================================================================
    const rawLines = fs.readFileSync(eventsLogPath, 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));
    const filtered = INCLUDE_NOISE
      ? rawLines
      : rawLines.filter((r) =&gt; r.route !== '/healthz' &amp;&amp; !r.bot);
    const removedHealth = rawLines.filter((r) =&gt; r.route === '/healthz').length;
    const removedBot = rawLines.filter((r) =&gt; r.bot).length;

    const hourBuckets = new Array(24).fill(0);
    const win10s = new Map();
    for (const r of filtered) {
      hourBuckets[Math.floor(r.sec / 3600)]++;
      const k = Math.floor(r.sec / 10);
      const cur = win10s.get(k) || { total: 0, write: 0 };
      cur.total++;
      if (r.method === 'POST') cur.write++;
      win10s.set(k, cur);
    }

    const avgDayRps = filtered.length / 86400;
    const peakHourIdx = hourBuckets.indexOf(Math.max(...hourBuckets));
    const peak1hRps = hourBuckets[peakHourIdx] / 3600;
    let peak10sEntry = { total: 0, write: 0 };
    for (const v of win10s.values()) {
      if (v.total &gt; peak10sEntry.total) peak10sEntry = v;
    }
    const peak10sRps = peak10sEntry.total / 10;
    const peak10sWritePct = (peak10sEntry.write / peak10sEntry.total) * 100;
    const peak10sVsHour = peak10sRps / peak1hRps;

    const yoy = 1.30;
    const baseForecast = peak10sRps * yoy;          // 175.8 req/s
    const planForecast = baseForecast * 1.25;       // 219.7 req/s
    const stormForecast = baseForecast * 1.60;      // 281.2 req/s
    const planLoadRps = Math.round(planForecast);   // 220 req/s (dung chung cho Cong 2, 3, 5)

    const gate1Pass = !INCLUDE_NOISE &amp;&amp; filtered.length === 6320 &amp;&amp; peak10sRps &gt;= 135 &amp;&amp; peak10sWritePct &gt;= 50 &amp;&amp; planForecast &gt; baseForecast;
    if (gate1Pass) passed++;

    console.log('[Cong 1 — Du bao tai chuan, loc nhieu &amp; Dinh cua dinh 10 giay (Bai 2.1)]');
    console.log(&#96;  Huu co hop le: &#36;{filtered.length} dong (da loai &#36;{INCLUDE_NOISE ? 0 : removedHealth} /healthz &amp; &#36;{INCLUDE_NOISE ? 0 : removedBot} bot) | Dinh gio: &#36;{String(peakHourIdx).padStart(2, '0')}h (&#36;{peak1hRps.toFixed(2)} req/s)&#96;);
    console.log(&#96;  Dinh 10 giay: &#36;{peak10sRps.toFixed(1)} req/s (gap &#36;{peak10sVsHour.toFixed(1)}x dinh gio, TB ngay=&#36;{avgDayRps.toFixed(3)} req/s) | Write% trong 10s dinh: &#36;{peak10sWritePct.toFixed(1)}%&#96;);
    console.log(&#96;  Dai du bao nam toi (YoY 1.30x): Co so=&#36;{baseForecast.toFixed(1)} | Ke hoach(1.25x)=&#36;{planForecast.toFixed(1)} | Bao(1.60x)=&#36;{stormForecast.toFixed(1)} req/s&#96;);
    console.log(&#96;  Ket qua: &#36;{gate1Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');

    // =========================================================================
    // CONG 2 (CHUAN): Co hoa truc tiep tu Ke hoach 219.7 req/s (Cong 1):
    //                 Dau goi 85 req/s + Headroom 35% (55.25/node) =&gt; N=4, N+1=5 node
    //                 (Bao 281.2 =&gt; N=6, N+1=7 = safeMax); thu tai 220 req/s (GET)
    // =========================================================================
    const kneeRps = 85;
    const headroomPct = 35;
    const effPerNode = kneeRps * (1 - headroomPct / 100); // 55.25 req/s
    const nNeeded = Math.ceil(planForecast / effPerNode); // ceil(219.7/55.25) = 4
    const nPlusOne = nNeeded + 1;                         // 5 node
    const stormN = Math.ceil(stormForecast / effPerNode); // ceil(281.2/55.25) = 6
    const stormNPlusOne = stormN + 1;                     // 7 node

    const g2Nodes = [];
    for (const p of NODE_PORTS_G2) {
      const n = await createBackendNode(p, { slots: 4, serviceMs: 32 });
      g2Nodes.push(n);
      closers.push(n.close);
    }
    const g2Lb = await createLoadBalancer(LB_PORT_G2, NODE_PORTS_G2);
    closers.push(g2Lb.close);

    const killedPort = NODE_PORTS_G2[NODE_PORTS_G2.length - 1];
    const killedNode = g2Nodes[g2Nodes.length - 1];
    const killTimer = setTimeout(() =&gt; {
      g2Lb.killTarget(killedPort);
      killedNode.close();
    }, 1100);

    const g2Res = await runOpenLoad({ port: LB_PORT_G2, rps: planLoadRps, durationMs: 2400, timeoutMs: 220 });
    clearTimeout(killTimer);

    const g2After = g2Res.filter((r) =&gt; r.relMs &gt;= 1150);
    const g2OkAfter = g2After.filter((r) =&gt; r.ok);
    const g2SliAfter = (g2OkAfter.length / g2After.length) * 100;
    const g2Timeouts = g2After.filter((r) =&gt; r.status === 408).length;
    const g2AvgMs = g2OkAfter.length ? g2OkAfter.reduce((s, r) =&gt; s + r.ms, 0) / g2OkAfter.length : 0;
    const g2P99After = percentile(g2After.map((r) =&gt; r.ms), 99);
    const littleTrueL = planLoadRps * (g2AvgMs / 1000);
    const surviveNodes = NODE_PORTS_G2.length - 1;
    const utilAfterLossPct = (planLoadRps / (surviveNodes * kneeRps)) * 100;

    const gate2Pass = NODE_PORTS_G2.length &gt;= nPlusOne &amp;&amp; g2SliAfter &gt;= 99.0 &amp;&amp; g2P99After &lt;= 120.0 &amp;&amp; g2Timeouts === 0;
    if (gate2Pass) passed++;

    console.log('[Cong 2 — Moc Dau goi, Dinh luat Little &amp; Failover N+1 tren HTTP that (Bai 2.2)]');
    console.log(&#96;  Ke hoach=&#36;{planForecast.toFixed(1)} req/s | Dau goi=&#36;{kneeRps}/s, Headroom=&#36;{headroomPct}% =&gt; N=&#36;{nNeeded}, N+1=&#36;{nPlusOne} node (chay &#36;{NODE_PORTS_G2.length}; Bao &#36;{stormForecast.toFixed(1)}=&gt;&#36;{stormNPlusOne} node) | Little (W_tb=&#36;{g2AvgMs.toFixed(1)}ms): L=&#36;{littleTrueL.toFixed(2)}&#96;);
    console.log(&#96;  Mat 1 node luc t=1.1s (tai &#36;{planLoadRps} req/s GET, con &#36;{surviveNodes} node = &#36;{utilAfterLossPct.toFixed(1)}% dau goi): OK=&#36;{g2OkAfter.length}/&#36;{g2After.length} (SLI &#36;{g2SliAfter.toFixed(1)}%) | TimeO=&#36;{g2Timeouts} | p99=&#36;{g2P99After.toFixed(1)} ms&#96;);
    console.log(&#96;  Ket qua: &#36;{gate2Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');

    // =========================================================================
    // CONG 3 (CHUAN): Khoa 2 cau chi DB &amp; Ngan sach (min=7 node = du Bao N+1),
    //                 Hysteresis+Cooldown, Pre-scale 5 node + Lam nong Redis 8.2.2
    // =========================================================================
    const pgMaxConn = 100, pgSuper = 3, pgAdmin = 12, poolPerNode = 12;
    const usableConn = pgMaxConn - pgSuper - pgAdmin; // 85
    const maxByDb = Math.floor(usableConn / poolPerNode); // 7
    const max24hBudgetUsd = 60, costPerHour = 0.08;
    const maxByBudget = Math.floor(max24hBudgetUsd / (costPerHour * 24)); // 31
    const safeMaxInst = Math.min(maxByDb, maxByBudget); // 7

    const series16m = [62, 74, 58, 76, 55, 78, 57, 73, 59, 75, 56, 77, 58, 72, 54, 65];
    let cur = 2, flipsGood = 0, cooldown = 0;
    for (const u of series16m) {
      if (cooldown &gt; 0) { cooldown--; continue; }
      if (u &gt;= 75 &amp;&amp; cur &lt; safeMaxInst) { cur++; flipsGood++; cooldown = 3; }
      else if (u &lt;= 45 &amp;&amp; cur &gt; 2) { cur--; flipsGood++; cooldown = 3; }
    }

    for (let k = 0; k &lt; 5; k++) {
      const key = &#96;labflow:rooms:v2:campus:&#36;{k}&#96;;
      await redis.del(key);
      if (WARM_REDIS) {
        await redis.set(key, rawJsonPayload, 'EX', 300);
      }
    }

    let g3Miss = 0, g3Hit = 0, g3ReqIdx = 0;
    for (const p of NODE_PORTS_G3) {
      const n = await createBackendNode(p, {
        slots: 3,
        handler: async (req, res) =&gt; {
          const key = &#96;labflow:rooms:v2:campus:&#36;{g3ReqIdx++ % 5}&#96;;
          const cached = await redis.get(key);
          if (cached) {
            g3Hit++;
            await new Promise((r) =&gt; setTimeout(r, 22));
          } else {
            g3Miss++;
            await new Promise((r) =&gt; setTimeout(r, 130));
            await redis.set(key, rawJsonPayload, 'EX', 300);
          }
          if (!res.writableEnded) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(rawJsonPayload);
          }
        },
      });
      closers.push(n.close);
    }
    const g3Lb = await createLoadBalancer(LB_PORT_G3, NODE_PORTS_G3);
    closers.push(g3Lb.close);

    const g3Res = await runOpenLoad({ port: LB_PORT_G3, rps: planLoadRps, durationMs: 2000, timeoutMs: 220 });
    const g3Ok = g3Res.filter((r) =&gt; r.ok);
    const g3Sli = (g3Ok.length / g3Res.length) * 100;
    const g3P99 = percentile(g3Res.map((r) =&gt; r.ms), 99);
    const g3Timeouts = g3Res.filter((r) =&gt; r.status === 408).length;

    const gate3Pass = safeMaxInst * poolPerNode &lt;= usableConn &amp;&amp; flipsGood &lt;= 2 &amp;&amp; g3Sli &gt;= 99.5 &amp;&amp; g3P99 &lt;= 80.0 &amp;&amp; g3Miss === 0;
    if (gate3Pass) passed++;

    console.log('[Cong 3 — Cau chi DB/Ngan sach, Hysteresis+Cooldown &amp; Pre-scale + Redis 8.2.2 (Bai 2.3)]');
    console.log(&#96;  Cau chi: min(max_by_db=&#36;{maxByDb}, max_by_budget=&#36;{maxByBudget}) = &#36;{safeMaxInst} node (&#36;{safeMaxInst * poolPerNode}/&#36;{usableConn} conn) | Flapping 16p (Hyst+cd=3): &#36;{flipsGood} lan&#96;);
    console.log(&#96;  Gio G (Pre-scale &#36;{NODE_PORTS_G3.length} node + Warm=&#36;{WARM_REDIS ? 'CO' : 'KHONG'}, &#36;{planLoadRps} req/s GET, lich ha ve 2 node T+60m): OK=&#36;{g3Ok.length}/&#36;{g3Res.length} (SLI &#36;{g3Sli.toFixed(1)}%) | TimeO=&#36;{g3Timeouts} | p99=&#36;{g3P99.toFixed(1)} ms | Redis HIT=&#36;{g3Hit} MISS=&#36;{g3Miss}&#96;);
    console.log(&#96;  Ket qua: &#36;{gate3Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');

    // =========================================================================
    // CONG 4 (CHUAN): Do that zlib + mo hinh 5 khoan an (hang so minh hoa theo Bai 2.4),
    //                 $/1k MAU &amp; canh bao bat thuong FinOps
    // =========================================================================
    const coreBill = { app: 128.80, dbHaPitr: 242.50, redis: 48.00, egress: 24.00, logs: 45.00, staging: 84.00 };
    const hidden5 = {
      egressCrossAz: 142.00,       // 1. Egress &amp; Cross-AZ
      logIngestDebug: 118.40,      // 2. Log ingest (DEBUG + /healthz)
      orphanSnapshotsDisks: 64.80, // 3. Snapshot het han &amp; o dia mo coi
      replicaForgottenPre: 129.00, // 4. Read replica thua &amp; quen ha pre-scale
      nonProdAlwaysOn: 94.00,      // 5. Staging/preview bat 24/7
    };
    const cleanBillMonthly = Object.values(coreBill).reduce((a, b) =&gt; a + b, 0);        // $572.30 (gia dinh sau don)
    const hiddenWasteMonthly = Object.values(hidden5).reduce((a, b) =&gt; a + b, 0);       // $548.20 (5 khoan an)
    const rawBillMonthly = cleanBillMonthly + hiddenWasteMonthly;                        // $1120.50
    const savingsPct = ((rawBillMonthly - cleanBillMonthly) / rawBillMonthly) * 100;
    const untaggedAfterPct = 0.0; // Hang so/muc tieu chinh sach 4 nhan (khong quet cloud that)

    const months = [
      { m: 'T03', mau: 28000, usd: 784.00 },
      { m: 'T04', mau: 34000, usd: 921.40 },
      { m: 'T05', mau: 35000, usd: 1128.75 }, // MAU +2.9% nhung $/1k tang +19.0% =&gt; COST DRIFT!
      { m: 'T06', mau: 42000, usd: 848.40 },
    ];
    const per1k = (x) =&gt; (x.usd / x.mau) * 1000;
    const driftPct = ((per1k(months[2]) - per1k(months[1])) / per1k(months[1])) * 100;
    const driftFlagged = driftPct &gt; 10.0;

    const budget = 800;
    const dailyHistory = [];
    let anomalyDay = null, staticDay = null, cum = 0;
    for (let d = 1; d &lt;= 30; d++) {
      const spend = d &gt;= 12 ? 24 * 2.8 : 24;
      cum += spend;
      if (!staticDay &amp;&amp; cum &gt;= budget * 0.8) staticDay = d;
      if (dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay) {
        const med7 = median(dailyHistory.slice(-7));
        const forecastMonth = (cum / d) * 30;
        if ((spend &gt;= med7 * ANOMALY_MULT &amp;&amp; spend &gt;= 20) || forecastMonth &gt; budget * 1.15) {
          anomalyDay = d;
        }
      }
      dailyHistory.push(spend);
    }
    const daysSaved = anomalyDay ? (staticDay - anomalyDay) : 0;
    const usdSaved = daysSaved * (24 * 2.8 - 24);

    const gate4Pass = gzipRatioPct &gt;= 90 &amp;&amp; untaggedAfterPct === 0 &amp;&amp; driftFlagged &amp;&amp; anomalyDay === 12;
    if (gate4Pass) passed++;

    console.log('[Cong 4 — Don 5 khoan an (zlib), $/1k MAU &amp; Canh bao bat thuong FinOps (Bai 2.4)]');
    console.log(&#96;  Do that zlib (40 phong): &#36;{(payloadBytesRaw / 1024).toFixed(2)} KB -&gt; &#36;{(gzipBuf.length / 1024).toFixed(2)} KB gzip (-&#36;{gzipRatioPct.toFixed(1)}%) | Hoa don minh hoa: $&#36;{rawBillMonthly.toFixed(2)} -&gt; $&#36;{cleanBillMonthly.toFixed(2)} (-&#36;{savingsPct.toFixed(1)}%)&#96;);
    console.log(&#96;  Nhan FinOps (muc tieu 4/4): thieu nhan=&#36;{untaggedAfterPct.toFixed(1)}% | Unit Econ T04-&gt;T05: $&#36;{per1k(months[1]).toFixed(2)} -&gt; $&#36;{per1k(months[2]).toFixed(2)}/1k MAU (+&#36;{driftPct.toFixed(1)}%, CO BAO DONG) -&gt; T06: $&#36;{per1k(months[3]).toFixed(2)}/1k&#96;);
    console.log(&#96;  Ro tien 2.8x Ngay 12: Canh bao bat thuong bao Ngay &#36;{anomalyDay ?? 'KHONG'} (vs tinh 80% Ngay &#36;{staticDay}, som hon &#36;{daysSaved} ngay, cuu $&#36;{usdSaved.toFixed(2)})&#96;);
    console.log(&#96;  Ket qua: &#36;{gate4Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');

    // =========================================================================
    // CONG 5 (CHUAN): So sanh nhat quan voi hoa don $572.30 cua Cong 4!
    //   Vung Xanh ($572.30/thang): giu N+1 (2 node nen + burst), DB Standby/PITR + Redis gzip (~1ms)
    //   Vung Do   ($399.90/thang): re hon $172.40 tren giay nhung cat N+1/Standby/Redis =&gt; sap SLI!
    // =========================================================================
    const redZoneBill = { app1Node: 58.40, dbPrimaryOnly: 105.00, redisOff: 0.00, egressNoGzip: 107.50, logs: 45.00, staging: 84.00 };
    const redZoneMonthly = Object.values(redZoneBill).reduce((a, b) =&gt; a + b, 0); // $399.90

    await redis.del('labflow:rooms:gz');
    if (!CUT_RED_ZONE) {
      await redis.setBuffer('labflow:rooms:gz', gzipBuf, 'EX', 300);
    }
    let g5Hit = 0;
    const g5Nodes = [];
    for (const p of NODE_PORTS_G5) {
      const n = await createBackendNode(p, {
        slots: 3,
        handler: async (req, res) =&gt; {
          if (CUT_RED_ZONE) {
            await new Promise((r) =&gt; setTimeout(r, 28));
            if (!res.writableEnded) {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(rawJsonPayload);
            }
            return;
          }
          const buf = await redis.getBuffer('labflow:rooms:gz');
          if (buf) g5Hit++;
          const out = buf || gzipBuf;
          if (!res.writableEnded) {
            res.writeHead(200, {
              'Content-Type': 'application/json',
              'Content-Encoding': 'gzip',
            });
            res.end(out);
          }
        },
      });
      g5Nodes.push(n);
      closers.push(n.close);
    }
    const g5Lb = await createLoadBalancer(LB_PORT_G5, NODE_PORTS_G5);
    closers.push(g5Lb.close);

    const g5Res = await runOpenLoad({ port: LB_PORT_G5, rps: planLoadRps, durationMs: 2000, timeoutMs: 220, acceptGzip: !CUT_RED_ZONE });
    const g5HitRun1 = g5Hit;
    const g5Ok = g5Res.filter((r) =&gt; r.ok);
    const g5Sli = (g5Ok.length / g5Res.length) * 100;
    const g5Timeouts = g5Res.filter((r) =&gt; r.status === 408).length;
    const g5P99 = percentile(g5Res.map((r) =&gt; r.ms), 99);
    const g5Bytes = g5Ok.reduce((s, r) =&gt; s + r.bytes, 0);

    const g5MonthlyUsd = CUT_RED_ZONE ? redZoneMonthly : cleanBillMonthly;
    const g5OkPerSec = g5Ok.length / 2.0;
    const g5MillionOkMonth = Math.max(0.01, (g5OkPerSec * 3600 * 6 * 30) / 1e6);
    const g5UsdPer1MOk = g5MonthlyUsd / g5MillionOkMonth;

    // Luot 2 (Failover route doc): tat 1/2 node app khi Redis con song &amp; nong (~1ms/req)
    let fSli = 0, fP99 = 999, fTimeouts = 999, g5HitRun2 = 0;
    if (!CUT_RED_ZONE &amp;&amp; NODE_PORTS_G5.length &gt;= 2) {
      g5Lb.killTarget(NODE_PORTS_G5[1]);
      await g5Nodes[1].close();
      const fRes = await runOpenLoad({ port: LB_PORT_G5, rps: planLoadRps, durationMs: 1800, timeoutMs: 220, acceptGzip: true });
      g5HitRun2 = g5Hit - g5HitRun1;
      const fOk = fRes.filter((r) =&gt; r.ok);
      fSli = (fOk.length / fRes.length) * 100;
      fTimeouts = fRes.filter((r) =&gt; r.status === 408).length;
      fP99 = percentile(fRes.map((r) =&gt; r.ms), 99);
    }

    const gate5Pass = !CUT_RED_ZONE &amp;&amp; g5Sli &gt;= 99.5 &amp;&amp; g5P99 &lt;= 35 &amp;&amp; g5Timeouts === 0 &amp;&amp; fSli &gt;= 99.5 &amp;&amp; fTimeouts === 0;
    if (gate5Pass) passed++;

    console.log('[Cong 5 — Cat DUNG Vung Xanh (2 node N+1 + Redis gzip) &amp; Kiem chung Failover (2.2+2.3+2.4)]');
    console.log(&#96;  Luot 1 (&#36;{planLoadRps} req/s GET): OK=&#36;{g5Ok.length}/&#36;{g5Res.length} (SLI &#36;{g5Sli.toFixed(1)}%) | TimeO=&#36;{g5Timeouts} | p99=&#36;{g5P99.toFixed(1)} ms | Egress=&#36;{(g5Bytes / 1024).toFixed(1)} KB | Redis HIT=&#36;{g5HitRun1}&#96;);
    console.log(&#96;  Hoa don minh hoa (khop Cong 4): $&#36;{g5MonthlyUsd.toFixed(2)}/thang (&#36;{CUT_RED_ZONE ? 'cat Vung Do: bo N+1, Standby &amp; Redis' : 'Vung Xanh: giu N+1, Standby &amp; PITR'}) | Gia thuc tren 1M OK: $&#36;{g5UsdPer1MOk.toFixed(2)}/1M OK&#96;);
    if (!CUT_RED_ZONE) {
      console.log(&#96;  Luot 2 (Failover tat 1/2 node app, chi dung khi Redis song &amp; nong): SLI &#36;{fSli.toFixed(1)}% | TimeO=&#36;{fTimeouts} | p99=&#36;{fP99.toFixed(1)} ms | Redis HIT=&#36;{g5HitRun2}&#96;);
    } else {
      console.log('  Luot 2 (Failover): KHONG THE CHAY (chi con 1 node duy nhat sau khi cat nham Vung Do!)');
    }
    console.log(&#96;  Ket qua: &#36;{gate5Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');
    console.log(&#96;&gt;&gt;&gt; TONG KET KIEM DUYET LOI GIAI: &#36;{passed}/5 cong DAT — &#36;{passed === 5 ? 'SAN SANG CHOT MOC DU AN 2 &amp; SANG CHUONG 3' : 'CON CONG CHUA DAT — KIEM TRA LAI CAU HINH!'} &lt;&lt;&lt;&#96;);
  } finally {
    for (const fn of closers) await fn().catch(() =&gt; {});
    redis.disconnect();
    await redisSrv.tat();
  }
}

main().catch((e) =&gt; {
  console.error(e);
  process.exit(1);
});</code></pre>

<p>Real output from running the reference solution on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, single run — latencies on your machine will vary; note that load tests fire <code>GET /api/rooms</code> only, Gate 5’s <code>3.7 ms</code> / <code>0.8 ms</code> p99 reflects warm-cache loopback best-case latency rather than internet production RTT, and Run 2’s 2-node <code>N+1</code> holds only while Redis stays alive and warm):</p>
<pre><code class="language-bash">node chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs</code></pre>
<div class="out">=== LAB 2 — LOI GIAI THAM KHAO (DA SUA DU 5 CONG CHUONG 2) ===
May do: darwin arm64, Node v26.8.1, Redis 8.2.2
Cau hinh: INCLUDE_NOISE=0 | CLUSTER_NODES=5 | WARM_REDIS=1 | ANOMALY_MULT=1.75 | CUT_RED_ZONE=0

[Cong 1 — Du bao tai chuan, loc nhieu &amp; Dinh cua dinh 10 giay (Bai 2.1)]
  Huu co hop le: 6320 dong (da loai 2880 /healthz &amp; 2500 bot) | Dinh gio: 08h (0.62 req/s)
  Dinh 10 giay: 135.2 req/s (gap 218.2x dinh gio, TB ngay=0.073 req/s) | Write% trong 10s dinh: 53.7%
  Dai du bao nam toi (YoY 1.30x): Co so=175.8 | Ke hoach(1.25x)=219.7 | Bao(1.60x)=281.2 req/s
  Ket qua: DAT

[Cong 2 — Moc Dau goi, Dinh luat Little &amp; Failover N+1 tren HTTP that (Bai 2.2)]
  Ke hoach=219.7 req/s | Dau goi=85/s, Headroom=35% =&gt; N=4, N+1=5 node (chay 5; Bao 281.2=&gt;7 node) | Little (W_tb=33.1ms): L=7.29
  Mat 1 node luc t=1.1s (tai 220 req/s GET, con 4 node = 64.7% dau goi): OK=275/275 (SLI 100.0%) | TimeO=0 | p99=40.5 ms
  Ket qua: DAT

[Cong 3 — Cau chi DB/Ngan sach, Hysteresis+Cooldown &amp; Pre-scale + Redis 8.2.2 (Bai 2.3)]
  Cau chi: min(max_by_db=7, max_by_budget=31) = 7 node (84/85 conn) | Flapping 16p (Hyst+cd=3): 2 lan
  Gio G (Pre-scale 5 node + Warm=CO, 220 req/s GET, lich ha ve 2 node T+60m): OK=440/440 (SLI 100.0%) | TimeO=0 | p99=24.5 ms | Redis HIT=440 MISS=0
  Ket qua: DAT

[Cong 4 — Don 5 khoan an (zlib), $/1k MAU &amp; Canh bao bat thuong FinOps (Bai 2.4)]
  Do that zlib (40 phong): 8.87 KB -&gt; 0.48 KB gzip (-94.6%) | Hoa don minh hoa: $1120.50 -&gt; $572.30 (-48.9%)
  Nhan FinOps (muc tieu 4/4): thieu nhan=0.0% | Unit Econ T04-&gt;T05: $27.10 -&gt; $32.25/1k MAU (+19.0%, CO BAO DONG) -&gt; T06: $20.20/1k
  Ro tien 2.8x Ngay 12: Canh bao bat thuong bao Ngay 12 (vs tinh 80% Ngay 17, som hon 5 ngay, cuu $216.00)
  Ket qua: DAT

[Cong 5 — Cat DUNG Vung Xanh (2 node N+1 + Redis gzip) &amp; Kiem chung Failover (2.2+2.3+2.4)]
  Luot 1 (220 req/s GET): OK=440/440 (SLI 100.0%) | TimeO=0 | p99=3.7 ms | Egress=212.3 KB | Redis HIT=440
  Hoa don minh hoa (khop Cong 4): $572.30/thang (Vung Xanh: giu N+1, Standby &amp; PITR) | Gia thuc tren 1M OK: $4.01/1M OK
  Luot 2 (Failover tat 1/2 node app, chi dung khi Redis song &amp; nong): SLI 100.0% | TimeO=0 | p99=0.8 ms | Redis HIT=396
  Ket qua: DAT

&gt;&gt;&gt; TONG KET KIEM DUYET LOI GIAI: 5/5 cong DAT — SAN SANG CHOT MOC DU AN 2 &amp; SANG CHUONG 3 &lt;&lt;&lt;</div>

<h4>Before vs. After — numbers and trade-offs</h4>
<table>
  <thead>
    <tr><th>Gate</th><th>Before (Starter)</th><th>After (Hardened)</th><th>Trade-off (what you pay / when to reconsider)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Forecast &amp; 10 s Peak</strong></td><td>Unfiltered <code>11,700</code> rows, fake <code>03h</code> peak (<code>0.78 req/s</code>), single forecast <code>1.01 req/s</code></td><td>Clean <code>6,320</code> rows, <code>08h</code> 10 s peak <code>135.2 req/s</code> (<code>53.7%</code> Write), 3 bands <code>175.8 / 219.7 / 281.2 req/s</code></td><td>Building 10 s pipelines &amp; planning for <code>1.25×</code> margin costs slightly more engineering and peak compute — reconsider tightening safety margins only after 2+ quarters of backtested Forecast vs. Actual data.</td></tr>
    <tr><td><strong>2. Knee, Little &amp; N+1 (Plan 219.7)</strong></td><td><code>2</code> nodes (Max RPS <code>125/s</code>), <code>L = 26.4</code> (wrong <code>p99</code>); kill 1 node at <code>220 req/s</code> ⇒ <code>SLI 13.5%</code>, <code>238</code> TimeO, <code>p99 222.0 ms</code></td><td><strong><code>5</code> nodes</strong> (Knee <code>85/s</code> + <code>35%</code> + <code>N+1</code>; Storm <code>7</code>), <code>L = 7.29</code> (<code>W_avg</code>); kill 1 node ⇒ <code>SLI 100.0%</code>, <code>0</code> TimeO, <code>p99 40.5 ms</code></td><td>Running <code>N+1</code> + 35% headroom pays for extra idle capacity during normal minutes — worthwhile for Tier-0 journeys; remember to separately load-test the <code>53.7%</code> Write path on PostgreSQL.</td></tr>
    <tr><td><strong>3. Fuses &amp; Pre-Warm</strong></td><td><code>max=30</code> (<code>360 &gt; 85</code> DB conns), <code>14</code> flips, 1 node (<code>~136/s &lt; 220</code>, <code>CPU_sim=28%</code>) + cold Redis ⇒ <code>SLI 1.4%</code> (<code>434</code> TimeO, <code>7</code> MISS)</td><td><code>safeMax=7</code> (<code>84/85</code> conns), <code>2</code> flips, pre-scale <strong>5 nodes</strong> + warm 5 keys ⇒ <code>SLI 100.0%</code>, <code>p99 24.5 ms</code>, <code>0</code> MISS</td><td>Hard cap <code>7</code> covers Storm <code>N+1 = 7</code> but blocks further scale-out until PgBouncer is added; pre-scaling adds short-term peak cost — mitigated by scheduled scale-down at <code>T+60m</code> and load shedding (Chapter 3).</td></tr>
    <tr><td><strong>4. Hidden Bills &amp; FinOps</strong></td><td>Illustrative bill <code>$1,120.50</code> (5 hidden bills <code>$548.20 = 48.9%</code>), <code>33.3%</code> untagged, missed <code>+19.0%</code> drift, Day-17 alert (<code>+$216</code> loss)</td><td>Real gzip <code>-94.6%</code>, itemized clean bill <code>$572.30</code> (<code>-48.9%</code>), <code>0%</code> untagged target, drift flagged, Day-12 alert (<code>5</code> days early)</td><td>Enforcing 4 tags in CI/CD adds minor PR friction and billing APIs can lag by hours — pair cloud anomaly alerts with real-time app counters (requests, tokens, GB) like <code>cuongthai.com</code> does.</td></tr>
    <tr><td><strong>5. Green vs. Red Cuts (220 req/s GET)</strong></td><td>Red cut (1 uncached node, no Standby/PITR): <code>$399.90/mo</code> on paper, <code>SLI 8.9%</code>, <code>p99 221.7 ms</code>, <strong><code>$31.65/1M OK</code></strong></td><td>Green cut (<code>$572.30/mo</code> matching G4; 2 <code>N+1</code> read nodes + Redis gzip): <code>SLI 100.0%</code>, <code>p99 3.7 ms</code> (failover <code>0.8 ms</code>), <strong><code>$4.01/1M OK</code></strong></td><td>Adds Redis cache invalidation complexity and requires Redis HA (or DB fallback capacity) if Redis dies — far safer and nearly 8× cheaper per 1M OK than deleting <code>N+1</code> and Standby/PITR!</td></tr>
  </tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Break three gates simultaneously with environment variables:</strong> Run <code>CLUSTER_NODES=2 WARM_REDIS=0 CUT_RED_ZONE=1 node chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs</code> and verify it drops from <code>5/5</code> to <code>2/5 cong DAT</code>: Gate 2 collapses to <code>SLI ~14.2%</code> (<code>236</code> timeouts, <code>p99 ~222.4 ms</code>) when losing 1 of 2 nodes at <code>220 req/s</code>, Gate 3 fails despite 5 pre-scaled nodes because cold Redis causes <code>15</code> misses and spikes <code>p99</code> to <code>~132.1 ms</code> (&gt; 80 ms SLO), and Gate 5 crashes to <code>SLI ~9.3%</code> (<code>$30.10/1M OK</code>) with failover impossible!</li>
  <li><strong>Stretch 2 — Model PgBouncer transaction pooling properly in Gate 3 (no <code>85/3</code> shortcut!):</strong> In PgBouncer <strong>transaction pooling</strong>, app nodes do <em>not</em> own dedicated server connections to PostgreSQL, so dividing <code>floor(85 / 3)</code> is conceptually wrong. Instead, extend Gate 3 with <code>USE_PGBOUNCER=1</code> enforcing three real parameters: (1) cap server-side PostgreSQL connections via <code>default_pool_size</code> / <code>max_db_connections &lt;= 85</code> (e.g., <code>max_db_connections = 80</code>, <code>default_pool_size = 60</code>), (2) check the client-side connection fuse <code>nodes × app_pool_per_node &lt;= max_client_conn</code> (e.g., with <code>max_client_conn = 500</code> and <code>12</code> per node, up to <code>floor(500 / 12) = 41</code> nodes can connect, shifting the binding fuse to your 24-hour budget cap <code>31</code>!), and (3) simulate/measure <strong>pool wait time</strong> (what you monitor via <code>SHOW POOLS</code> → <code>cl_waiting</code> and <code>maxwait</code> in real PgBouncer) because queuing inside the server pool — not raw connection count — becomes your next latency bottleneck.</li>
  <li><strong>Stretch 3 — Test Redis failure in Gate 5 Run 2:</strong> Add a third pass to Gate 5 that disables Redis (falling back to the <code>28 ms</code> DB path, <code>3</code> slots/node ⇒ <code>≈ 107 req/s/node</code>) under <code>220 req/s</code> with (a) 1 surviving node and (b) both 2 app nodes alive (<code>≈ 214 req/s</code> theoretical ceiling &lt; <code>220 req/s</code>). Measure how both configurations saturate and break SLO — proving hands-on why Gate 5’s 2-node <code>N+1</code> only holds while Redis is alive and warm, and why production requires Redis HA or explicit DB fallback capacity!</li>
</ul>

<h3>🛠 Course project — Milestone 2</h3>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">Milestone 1</a>, you signed your project’s Reliability Contract (SLIs, SLOs, Burn-Rate alerts, and Dependency Register). Milestone 2 adds the <strong>Capacity &amp; FinOps Plan</strong> (<code>docs/milestone-2-capacity-finops.md</code>) for your registered track — the exact numbers you will stress-test in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Chapter 3 (Surviving the Peak)</a> and defend in your <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Chapter 13 Capstone</a>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cleaned Forecast &amp; 10 s Peak-of-Peak</div><div class="lz-nsub">Filter health checks &amp; bots from your log baseline, record Peak-of-Peak 10 s RPS and peak Write%, and publish 3 YoY scenarios (Base / Plan <code>1.25×</code> / Storm <code>1.60×</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">SLO Knee, Little’s Law &amp; Plan N+1 Sizing</div><div class="lz-nsub">Document your measured 1-node SLO Knee (never Max RPS), headroom %, Little’s Law concurrency using <code>W_avg</code>, and <code>N+1</code> node count derived directly from Plan RPS (e.g., 5 nodes for LabFlow).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Safe Autoscale &amp; Pre-Warm Runbook</div><div class="lz-nsub">Specify I/O-aware scaling signals, dual DB + 24h budget fuses (<code>safeMax</code>), Hysteresis + Cooldown, and a T-60m → T+60m pre-scale, Redis warm-up, and scale-down schedule.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Unit Economics, FinOps &amp; Green/Red Matrix</div><div class="lz-nsub">Define your unit metric (e.g., <code>$/1k MAU</code>), 4 mandatory tags (<code>0%</code> untagged target), daily anomaly alert (+ dollar floor), itemized Green/Red cut list, and 5/5 Lab 2 machine proofs under tag <code>milestone-2</code>.</div></div></div>
</div>

<h4>What Milestone 2 means for each suggested track</h4>
<table>
  <thead>
    <tr><th>Track (from Lesson 0.8)</th><th>10 s Peak-of-Peak &amp; Write% event</th><th>Dual fuse &amp; pre-warm target</th><th>Unit metric &amp; top Green-Zone cut</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (default)</strong></td><td>Semester registration <code>08:00:00</code> (<code>135.2 req/s</code> 10 s, <code>53.7%</code> Write; Plan <code>219.7</code>)</td><td><code>safeMax = 7</code> (PG <code>100</code> conns, fits Storm <code>7</code>); pre-scale <strong>5 nodes</strong> + warm 5 campus room keys</td><td><code>$/1k MAU</code>; gzip JSON (<code>-94.6%</code>) + R2 media + night staging off</td></tr>
    <tr><td><strong>2. FlashCart</strong></td><td>11/11 midnight sale <code>00:00:00</code> (checkout/reserve Write spike)</td><td>Lock PgBouncer (<code>default_pool_size</code> &amp; <code>max_client_conn</code>) + 24h EDoS budget cap; pre-scale + warm SKU catalog</td><td><code>$/1k Orders</code>; gzip catalog + CDN product photos + expire old promo snapshots</td></tr>
    <tr><td><strong>3. ExamHub</strong></td><td>Final 10 minutes before exam deadline (submission Write cliff)</td><td>Cap worker &amp; API nodes below DB connection limit; pre-scale 30 min before exam end</td><td><code>$/1k Exam Submissions</code>; compress static PDFs on R2 + stop grading cluster off-exam</td></tr>
    <tr><td><strong>4. ClinicQueue</strong></td><td>07:00 morning booking &amp; hospital check-in rush</td><td>DB fuse on appointment table pool; pre-warm doctor timetable &amp; slot counts at 06:30</td><td><code>$/1k Appointments</code>; clean DEBUG logs + schedule staging off overnight</td></tr>
    <tr><td><strong>5. TicketBox Mini</strong></td><td>Concert presale opening second (extreme 10 s Peak-of-Peak)</td><td>Strict DB + edge rate fuse; pre-scale + warm venue seat-map JSON in Redis/CDN</td><td><code>$/1k Tickets Sold</code>; pre-gzip seat maps + auto scale-down 2 hours post-drop</td></tr>
    <tr><td><strong>6. Custom (e.g. <code>cuongthai.com</code>)</strong></td><td>Course launch / exam-week study spikes + background AI cron</td><td>1-VPS RAM/disk headroom (build on home PC, never VPS) + 2-tier daily AI spend cap</td><td><code>$/1k Active Learners</code> &amp; <code>$/1k AI Questions</code>; R2 zero-egress video/images + cron off by default</td></tr>
  </tbody>
</table>

<h4>Automated Milestone 2 self-checker (full runnable file)</h4>
<p>Save the script below as <code>chay/vhl-2-5-lab/03-moc-du-an-2-kiem-duyet.mjs</code>, replace <code>hoSoMoc2</code> with your registered project’s real forecast, knee capacity (verified automatically against <code>planRps</code>!), dual fuses, FinOps policy, and Gate 1–5 proofs, then run (pure Node.js, no external DB required):</p>
<pre><code class="language-javascript">// chay/vhl-2-5-lab/03-moc-du-an-2-kiem-duyet.mjs
// BO TU CHAM HO SO MOC DU AN 2 (MILESTONE 2 CAPACITY &amp; FINOPS SCORECARD — 10 DIEM)
// Thay hoSoMoc2 ben duoi bang so lieu that cua de tai ban da dang ky o Bai 0.8 (LabFlow / FlashCart / ExamHub / ClinicQueue / TicketBox / tu chon).

const hoSoMoc2 = {
  projectName: 'LabFlow (FPTU Lab Booking &amp; Equipment Lending)',
  // 1. Du bao tai tu du lieu da loc nhieu + dinh 10 giay + 3 kich ban (2 diem)
  forecast: {
    filteredHealthAndBots: true,
    peak1hRps: 0.62,
    peak10sRps: 135.2,
    peak10sWritePct: 53.7,
    yoyGrowth: 1.30,
    scenarios: {
      baseRps: 175.8,
      planRps: 219.7,   // 1.25x bien an toan
      stormRps: 281.2,  // 1.60x
    },
  },
  // 2. Nang luc 1 node theo Dau goi SLO + Little's Law dung W_avg + Headroom + N+1 khop Ke hoach 219.7 (2 diem)
  capacity: {
    nodeKneeRps: 85,
    usedKneeNotMax: true,
    headroomPct: 35,
    littleUsesWavg: true,
    redundancyModel: 'N+1',
    nodesPlanned: 5, // ceil(219.7 / 55.25) = 4, N+1 = 5 node (Bao 281.2 =&gt; N=6, N+1=7 = safeMax)
    survivesSingleNodeLoss: true,
  },
  // 3. Tu co gian an toan: tin hieu I/O, cau chi DB + ngan sach, chong flapping, pre-scale + warm cache + lich ha (2 diem)
  autoscaling: {
    primarySignal: 'in_flight_and_p99', // KHONG chi CPU% cho API I/O-bound
    pgMaxConnections: 100,
    pgReservedAndAdmin: 15,
    poolPerNode: 12,
    preScaleNodes: 5, // Pre-scale khop Ke hoach N+1 = 5 node
    maxInstances: 7,  // &lt;= floor((100-15)/12) = 7 (du cho Bao N+1 = 7)
    max24hBudgetUsd: 60,
    costPerNodeHourUsd: 0.08,
    hysteresisAndCooldown: true,
    preScaleAndWarmCache: true,
    scaleDownScheduled: true,
  },
  // 4. Kinh te don vi ($/1k MAU) &amp; FinOps (4 nhan, canh bao bat thuong + san USD) (2 diem)
  finops: {
    requiredTags: ['service', 'env', 'owner', 'tier'],
    untaggedPct: 0,
    unitMetricTracked: 'USD_per_1k_MAU',
    currentUsdPer1kMau: 20.20,
    costDriftThresholdPct: 10,
    dailyAnomalyMultiplier: 1.75,
    dailyAnomalyFloorUsd: 20,
    monthlyForecastAlertPct: 115,
  },
  // 5. Bang chung thuc nghiem 5/5 cong Lab 2 &amp; nguyen tac Vung Xanh / Vung Do (2 diem)
  labProof: {
    gatesPassed: 5,
    failoverSliPct: 100.0,
    preScaleWarmMiss: 0,
    redZoneUntouched: ['N+1', 'DB_Standby', 'PITR_Backups'],
    greenZoneSavingsPct: 48.9,
  },
};

function check(title, maxPts, ok, detail) {
  const pts = ok ? maxPts : 0;
  console.log(&#96;[&#36;{ok ? 'DAT  ' : 'TRUOT'}] (&#36;{pts}/&#36;{maxPts}d) &#36;{title}&#96;);
  console.log(&#96;        -&gt; &#36;{detail}&#96;);
  return pts;
}

const f = hoSoMoc2.forecast;
const c = hoSoMoc2.capacity;
const a = hoSoMoc2.autoscaling;
const fi = hoSoMoc2.finops;
const lp = hoSoMoc2.labProof;

console.log('=== KIEM DUYET HO SO MOC DU AN 2 (MILESTONE 2 CAPACITY &amp; FINOPS SCORECARD) ===');
console.log(&#96;De tai: &#36;{hoSoMoc2.projectName}&#96;);
console.log('');

let total = 0;

// Muc 1 (2d)
const ok1 = f.filteredHealthAndBots
  &amp;&amp; f.peak10sRps &gt; f.peak1hRps
  &amp;&amp; f.peak10sWritePct &gt; 0
  &amp;&amp; f.scenarios.baseRps &gt; 0
  &amp;&amp; f.scenarios.planRps &gt; f.scenarios.baseRps
  &amp;&amp; f.scenarios.stormRps &gt; f.scenarios.planRps;
total += check(
  '1. Du bao tai da loc nhieu, co Dinh 10 giay, tach Write% va du 3 kich ban',
  2,
  ok1,
  &#96;Dinh 10s=&#36;{f.peak10sRps} req/s (Write &#36;{f.peak10sWritePct}%) | Co so=&#36;{f.scenarios.baseRps} / Ke hoach=&#36;{f.scenarios.planRps} / Bao=&#36;{f.scenarios.stormRps} req/s&#96;,
);

// Muc 2 (2d) — kiem tra nodesPlanned &gt;= ceil(planRps / effPerNode) + 1
const effPerNode = c.nodeKneeRps * (1 - c.headroomPct / 100);
const requiredPlanNodes = Math.ceil(f.scenarios.planRps / effPerNode) + 1;
const requiredStormNodes = Math.ceil(f.scenarios.stormRps / effPerNode) + 1;
const ok2 = c.usedKneeNotMax
  &amp;&amp; c.nodeKneeRps &gt; 0
  &amp;&amp; c.headroomPct &gt;= 25
  &amp;&amp; c.littleUsesWavg
  &amp;&amp; c.nodesPlanned &gt;= requiredPlanNodes
  &amp;&amp; c.survivesSingleNodeLoss;
total += check(
  '2. Nang luc theo Dau goi SLO (khong dung Max RPS), Headroom &gt;= 25%, Little dung W_avg &amp; N+1 khop Ke hoach',
  2,
  ok2,
  &#96;Dau goi=&#36;{c.nodeKneeRps} req/s | Headroom=&#36;{c.headroomPct}% | Du phong=&#36;{c.redundancyModel} (&#36;{c.nodesPlanned} node &gt;= &#36;{requiredPlanNodes} cho Ke hoach; Bao=&#36;{requiredStormNodes}) | Song sot mat 1 node=CO&#96;,
);

// Muc 3 (2d)
const usableConn = a.pgMaxConnections - a.pgReservedAndAdmin;
const maxByDb = Math.floor(usableConn / a.poolPerNode);
const maxByBudget = Math.floor(a.max24hBudgetUsd / (a.costPerNodeHourUsd * 24));
const safeMax = Math.min(maxByDb, maxByBudget);
const ok3 = a.primarySignal !== 'cpu_only'
  &amp;&amp; a.preScaleNodes &gt;= requiredPlanNodes
  &amp;&amp; a.preScaleNodes &lt;= safeMax
  &amp;&amp; a.maxInstances &gt; 0
  &amp;&amp; a.maxInstances &lt;= safeMax
  &amp;&amp; a.hysteresisAndCooldown
  &amp;&amp; a.preScaleAndWarmCache
  &amp;&amp; a.scaleDownScheduled;
total += check(
  '3. Autoscale co tin hieu I/O, khoa 2 cau chi DB/Ngan sach, chong flapping &amp; pre-scale + ha may',
  2,
  ok3,
  &#96;Tin hieu=&#36;{a.primarySignal} | preScale=&#36;{a.preScaleNodes} | max=&#36;{a.maxInstances} &lt;= safeMax=&#36;{safeMax} (DB:&#36;{maxByDb}, $:&#36;{maxByBudget}) | Pre-scale+Warm+ScaleDown=CO&#96;,
);

// Muc 4 (2d)
const has4Tags = ['service', 'env', 'owner', 'tier'].every((t) =&gt; fi.requiredTags.includes(t));
const ok4 = has4Tags
  &amp;&amp; fi.untaggedPct === 0
  &amp;&amp; fi.currentUsdPer1kMau &gt; 0
  &amp;&amp; fi.dailyAnomalyMultiplier &gt;= 1.5 &amp;&amp; fi.dailyAnomalyMultiplier &lt;= 2.5
  &amp;&amp; fi.dailyAnomalyFloorUsd &gt;= 10
  &amp;&amp; fi.monthlyForecastAlertPct &lt;= 120;
total += check(
  '4. Kinh te don vi ($/1k MAU), du 4 nhan FinOps (0% thieu nhan) &amp; canh bao bat thuong + san USD',
  2,
  ok4,
  &#96;4/4 nhan | Thieu nhan=&#36;{fi.untaggedPct}% | $&#36;{fi.currentUsdPer1kMau.toFixed(2)}/1k MAU | Bat thuong &gt;=&#36;{fi.dailyAnomalyMultiplier}x &amp; &gt;=$&#36;{fi.dailyAnomalyFloorUsd}/ngay | Du bao &gt;&#36;{fi.monthlyForecastAlertPct}%&#96;,
);

// Muc 5 (2d)
const ok5 = lp.gatesPassed === 5
  &amp;&amp; lp.failoverSliPct &gt;= 99.0
  &amp;&amp; lp.preScaleWarmMiss === 0
  &amp;&amp; lp.redZoneUntouched.length &gt;= 3
  &amp;&amp; lp.greenZoneSavingsPct &gt;= 20;
total += check(
  '5. Bang chung chay that 5/5 cong Lab 2 &amp; cat Vung Xanh giu nguyen Vung Do',
  2,
  ok5,
  &#96;Cong=&#36;{lp.gatesPassed}/5 | Failover SLI=&#36;{lp.failoverSliPct.toFixed(1)}% | Warm MISS=&#36;{lp.preScaleWarmMiss} | Giu Vung Do=&#36;{lp.redZoneUntouched.join('+')} | Tiet kiem=&#36;{lp.greenZoneSavingsPct}%&#96;,
);

console.log('');
console.log(&#96;&gt;&gt;&gt; TONG DIEM MOC DU AN 2: &#36;{total}/10 — &#36;{total &gt;= 8 ? 'DU DIEU KIEN SANG CHUONG 3 (SONG SOT QUA DINH TAI)' : 'CHUA DAT (&gt;= 8/10) — BO SUNG HO SO'} &lt;&lt;&lt;&#96;);</code></pre>
<pre><code class="language-bash">node chay/vhl-2-5-lab/03-moc-du-an-2-kiem-duyet.mjs</code></pre>
<div class="out">=== KIEM DUYET HO SO MOC DU AN 2 (MILESTONE 2 CAPACITY &amp; FINOPS SCORECARD) ===
De tai: LabFlow (FPTU Lab Booking &amp; Equipment Lending)

[DAT  ] (2/2d) 1. Du bao tai da loc nhieu, co Dinh 10 giay, tach Write% va du 3 kich ban
        -&gt; Dinh 10s=135.2 req/s (Write 53.7%) | Co so=175.8 / Ke hoach=219.7 / Bao=281.2 req/s
[DAT  ] (2/2d) 2. Nang luc theo Dau goi SLO (khong dung Max RPS), Headroom &gt;= 25%, Little dung W_avg &amp; N+1 khop Ke hoach
        -&gt; Dau goi=85 req/s | Headroom=35% | Du phong=N+1 (5 node &gt;= 5 cho Ke hoach; Bao=7) | Song sot mat 1 node=CO
[DAT  ] (2/2d) 3. Autoscale co tin hieu I/O, khoa 2 cau chi DB/Ngan sach, chong flapping &amp; pre-scale + ha may
        -&gt; Tin hieu=in_flight_and_p99 | preScale=5 | max=7 &lt;= safeMax=7 (DB:7, $:31) | Pre-scale+Warm+ScaleDown=CO
[DAT  ] (2/2d) 4. Kinh te don vi ($/1k MAU), du 4 nhan FinOps (0% thieu nhan) &amp; canh bao bat thuong + san USD
        -&gt; 4/4 nhan | Thieu nhan=0% | $20.20/1k MAU | Bat thuong &gt;=1.75x &amp; &gt;=$20/ngay | Du bao &gt;115%
[DAT  ] (2/2d) 5. Bang chung chay that 5/5 cong Lab 2 &amp; cat Vung Xanh giu nguyen Vung Do
        -&gt; Cong=5/5 | Failover SLI=100.0% | Warm MISS=0 | Giu Vung Do=N+1+DB_Standby+PITR_Backups | Tiet kiem=48.9%

&gt;&gt;&gt; TONG DIEM MOC DU AN 2: 10/10 — DU DIEU KIEN SANG CHUONG 3 (SONG SOT QUA DINH TAI) &lt;&lt;&lt;</div>

<div class="callout ok">
  <p><strong>🎯 Milestone 2 — Done when:</strong></p>
  <ul>
    <li>Your Git repository has tag <code>milestone-2</code> containing <code>docs/milestone-2-capacity-finops.md</code> (cleaned 10 s forecast &amp; 3 bands, SLO Knee &amp; Plan <code>N+1</code> sizing, dual autoscale fuse &amp; pre-warm/scale-down plan, itemized unit economics &amp; Green/Red matrix) and your patched Lab 2 script.</li>
    <li>You saved both BEFORE (<code>0/5</code>) and AFTER (<code>5/5</code>) outputs run on your own machine (noting OS and Node version).</li>
    <li><code>03-moc-du-an-2-kiem-duyet.mjs</code> customized with your project’s data prints at least <strong>8/10</strong> (target <strong>10/10</strong>).</li>
  </ul>
</div>
<p>Next step after Milestone 2: take the 8-question <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-6-quiz">Chapter 2 Quiz (Lesson 2.6)</a>, then move into <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Chapter 3 — Surviving the peak</a> (you will also study dedicated load-testing tools in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, Kubernetes autoscaling in <a href="/courses/kubernetes">Kubernetes</a>, and edge attack defense in <a href="/courses/ddos-protection">DDoS Protection</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Create the workspace, run <code>npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm i ioredis</code>, save <code>cong-cu/redis-tam.mjs</code> and <code>chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs</code>, then run <code>node chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs</code> to auto-generate <code>labflow-c2-events.jsonl</code> and record your BEFORE metrics (<code>0/5</code>).</li>
    <li>Copy <code>01-khoi-dau-chuong-2-hong.mjs</code> to your own file and patch Gates 1–5 step by step using Hints 1 → 2 → 3 before peeking at <code>02-loi-giai-chuong-2-chuan.mjs</code>.</li>
    <li>Run <code>CLUSTER_NODES=2 WARM_REDIS=0 CUT_RED_ZONE=1 node chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs</code> to watch Gates 2, 3, and 5 fail live (<code>2/5</code>), then re-run with default settings to confirm <code>5/5 cong DAT</code>.</li>
    <li>Update <code>hoSoMoc2</code> inside <code>chay/vhl-2-5-lab/03-moc-du-an-2-kiem-duyet.mjs</code> for your registered project track and run it until it prints <code>10/10 — DU DIEU KIEN SANG CHUONG 3</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your own patched script prints <code>5/5 cong DAT</code>, you verified the <code>2/5</code> failure run with overridden env vars, and your customized Milestone 2 checker prints <code>10/10</code> committed under tag <code>milestone-2</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Peak-of-Peak (10 s)</span><span class="v">The sharpest 10-second burst inside a peak hour — in this synthetic sample log it reaches <code>218.2×</code> the hourly peak; real systems vary widely and must be measured from their own logs.</span></div>
  <div class="kv"><span class="k">SLO Knee</span><span class="v">The highest RPS a single node handles before queuing delay bends upward and threatens p99 SLO — the true input for capacity sizing.</span></div>
  <div class="kv"><span class="k">Headroom &amp; N+1</span><span class="v">Intentional spare capacity per node for microbursts/deploys plus at least one extra node so losing a machine mid-peak causes zero SLO breach.</span></div>
  <div class="kv"><span class="k">Little’s Law (<code>L = λ × W_avg</code>)</span><span class="v">Average concurrent requests in system equal arrival rate times mean service time — never substitute <code>p99</code> for <code>W_avg</code>.</span></div>
  <div class="kv"><span class="k">Dual Autoscale Fuse</span><span class="v">Capping <code>maxInstances = min(max_by_db, max_by_budget)</code> so autoscaling cannot exhaust PostgreSQL connections or blow the 24-hour budget.</span></div>
  <div class="kv"><span class="k">Pre-Scale + Pre-Warm</span><span class="v">Adding nodes and populating hot Redis keys ahead of a scheduled spike, paired with a scheduled scale-down afterward.</span></div>
  <div class="kv"><span class="k">Unit Economics (<code>$/1k MAU</code>)</span><span class="v">Infrastructure cost normalized per 1,000 active users (or 1M OK requests), revealing silent cost drift when total bills alone mislead.</span></div>
  <div class="kv"><span class="k">Green vs. Red Cut Zones</span><span class="v">Separating safe efficiency cuts (5 hidden bills: egress, logs, orphans, replicas/pre-scale, staging) from untouchable reliability foundations (<code>N+1</code>, standby DB, PITR backups).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Filtering <code>2,880 /healthz</code> probes and <code>2,500</code> 03:00 scanner bots removed the fake 03:00 peak and revealed LabFlow’s true <code>135.2 req/s</code> 10-second Peak-of-Peak (<code>218.2×</code> the hourly peak in this sample log) with a <code>53.7%</code> Write share, producing a 3-scenario YoY band (<code>175.8 / 219.7 / 281.2 req/s</code>).</li>
  <li>Feeding Plan (<code>219.7 req/s</code>) directly into SLO Knee sizing (<code>85 req/s</code> + <code>35%</code> headroom = <code>55.25/node</code> ⇒ <code>N = 4</code>, <strong><code>N+1 = 5</code> nodes</strong>; Storm <code>281.2 ⇒ 7</code> nodes) and using <code>W_avg</code> in Little’s Law (<code>L = 7.29</code>) kept live post-failover SLI at <strong>100.0%</strong> (<code>p99 = 40.5 ms</code>, <code>0</code> timeouts) at <code>220 req/s</code> (GET) when Node #5 was killed — versus <code>13.5%</code> SLI and <code>238</code> timeouts on a 2-node Max-RPS cluster.</li>
  <li>Enforcing the dual fuse (<code>safeMax = min(7, 31) = 7</code> nodes, <code>84/85</code> DB conns), Hysteresis + Cooldown (<code>14 → 2</code> flips), and pre-scaling <strong>5 nodes</strong> with 5 pre-warmed <strong>Redis 8.2.2</strong> keys lifted opening-second SLI from <code>1.4%</code> (caused primarily by 1-node capacity deficit under simulated <code>CPU_sim=28%</code> blindness, worsened by cold cache) to <strong>100.0%</strong> (<code>p99 = 24.5 ms</code>, <code>0</code> MISS) with scheduled scale-down at <code>T+60m</code>.</li>
  <li>Real <code>node:zlib</code> gzip compression cut the 40-room payload by <strong>-94.6%</strong> (<code>8.87 → 0.48 KB</code>); cleaning all 5 itemized Lesson 2.4 hidden bills cut the illustrative bill by <strong>-48.9%</strong> (<code>$1,120.50 → $572.30</code>); enforcing the 4/4 tag target, flagging <code>+19.0%</code> <code>$/1k MAU</code> drift, and firing daily anomaly alerts (guarded by <code>dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay</code>) caught a Day-12 leak 5 days earlier than static 80% (saving <code>$216.00</code>).</li>
  <li>On live <code>220 req/s</code> HTTP + Redis 8.2.2 load, cutting the Red Zone to <code>$399.90/mo</code> (genuinely <code>$172.40</code> cheaper on paper!) crashed SLI to <code>8.9%</code> and exploded effective cost to <strong><code>$31.65/1M OK</code></strong>, whereas keeping the Green-Zone clean architecture (<code>$572.30/mo</code>, 2 <code>N+1</code> read nodes + pre-gzipped Redis buffer) cut unit cost nearly 8× to <strong><code>$4.01/1M OK</code></strong> and survived losing 1/2 app node at <strong>100.0%</strong> SLI while Redis stayed alive and warm.</li>
  <li>Milestone 2 locks your project’s cleaned forecast, Plan-aligned knee sizing, dual autoscale fuses, pre-warm schedule, itemized unit economics, and 5/5 live proofs before Chapter 3’s peak-survival defenses.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Table of Contents</span><span class="lc-sub">Free official reference covering load forecasting, headroom, cascading failures, and capacity planning in daily SRE work.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Official guidance on failure domains, N+1 redundancy, load testing, and adapting capacity safely to demand changes.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Deep operational articles on workload isolation, overload protection, caching, and avoiding scaling feedback loops.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Event Summary — us-east-1 (December 7, 2021)</span><span class="lc-sub">Official summary of how an automated capacity scale-up triggered unexpected client behavior and network congestion.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real case study of cutting infrastructure from 177 Cassandra nodes to 72 ScyllaDB nodes while sharply improving p99 latency.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Postmortem — January 31, 2017 Database Outage</span><span class="lc-sub">Why backups and database redundancy belong strictly inside the untouchable Red Zone and must be verified continuously.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · 🧪 Lab chương 2 &amp; 🛠 Mốc dự án 2</span>
<h2>Cỡ hoá LabFlow cho ngày cao điểm mà không đốt tiền — vượt qua 5 cổng năng lực &amp; FinOps và chốt Mốc dự án 2</h2>
<p class="lead">Xuyên suốt Chương 2, bạn đã tự dự báo đỉnh tải từ log thật, đo mốc đầu gối đạt SLO và Định luật Little dưới tải mở, khoá cầu chì cơ sở dữ liệu cùng lịch tăng máy + làm nóng Redis trước sự kiện, và bóc tách hoá đơn ẩn lẫn kinh tế đơn vị. Giờ là lúc ghép trọn 4 bài vào một buổi kiểm toán năng lực và chi phí có bấm giờ trên LabFlow: chạy bản khởi đầu cố ý trượt 0/5 cổng, tự tay vá đủ 5 cơ chế trên cụm HTTP thật, <code>node:zlib</code> và Redis 8.2.2, rồi nộp Mốc dự án 2 cho đề tài bạn đã đăng ký.</p>

<div class="callout ok">
  <p>↪ Tổng hợp từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a> (lọc nhiễu log, đỉnh của đỉnh 10 giây, đảo chiều tỉ trọng Write% &amp; dải 3 kịch bản), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a> (mốc đầu gối SLO so với Max RPS, Định luật Little, khoảng dư headroom &amp; chuyển dự phòng <code>N+1</code>), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a> (tín hiệu co giãn theo I/O, cầu chì DB &amp; ngân sách, chống dao động &amp; tăng máy + làm nóng Redis trước giờ G), và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a> (5 khoản hoá đơn ẩn, kinh tế đơn vị <code>$/1k MAU</code>, FinOps 4 nhãn, cảnh báo bất thường theo ngày &amp; ranh giới cắt Vùng Xanh / Vùng Đỏ). Phần nền tảng đã có trên web xem lại tại <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">1.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-1-3-chi-phi">1.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-2-mot-may">API Design 8.2</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-5-2-auto-scaling">AWS 5.2</a>, <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-4-chi-phi-that">Observability 1.4</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-2-dung-luong-chi-phi">Đọc &amp; làm chủ Log 16.2</a> — bài lab này nối cả 5 chốt kiểm soát năng lực và chi phí thành một quy trình khép kín.</p>
</div>

<h3>1. Bối cảnh thực tế: ký “Kế hoạch Năng lực &amp; FinOps” cho LabFlow trước ngày mở đăng ký</h3>
<p>Hãy hình dung bài lab này như <strong>kế hoạch đội tàu bay và ngân sách nhiên liệu của một hãng hàng không cho cao điểm Tết</strong>: tính số máy bay theo trung bình cả năm sẽ khiến hàng nghìn hành khách mắc kẹt ngày 28 Tết; không chừa máy bay dự phòng thì chỉ một chiếc hỏng động cơ là tê liệt cả sân bay; đợi hành khách xếp hàng tràn ra đường cao tốc mới gọi phi công ở nhà đi làm thì trễ cả tiếng; còn cắt ngân sách bảo trì để “tiết kiệm xăng” thì cuối cùng lại phải đền tiền gấp mười lần vì huỷ chuyến.</p>
<p>Còn đúng 10 ngày nữa là FPTU mở đăng ký phòng lab đầu kỳ: phòng tài chính hỏi vì sao hoá đơn cloud tháng vừa rồi của <strong>LabFlow</strong> nhảy vọt lên <strong>$1.120,50</strong> trong khi số sinh viên dùng gần như đi ngang, còn đội kỹ thuật hỏi sáng <code>08:00:00</code> cần bật bao nhiêu máy chủ để không sập PostgreSQL mà cũng không đốt tiền suốt cả tháng. Bản nháp hiện tại của đội dính trọn 5 sai lầm kinh điển: dự báo từ trung bình giờ chưa lọc nhiễu (khiến bot quét lúc 03h sáng trông như giờ cao điểm nhất!), tính số máy theo Max RPS sát trần không chừa dự phòng <code>N+1</code>, đặt <code>maxInstances = 30</code> trước một CSDL chỉ có 100 kết nối trong khi để tự co giãn phản ứng theo CPU% mù và Redis lạnh ngắt, bỏ mặc 5 khoản hoá đơn ẩn cùng cảnh báo ngân sách tĩnh 80% tháng, và đề xuất “tiết kiệm tiền” bằng cách cắt thẳng Vùng Đỏ (hạ còn 1 node app, bỏ Standby/PITR của DB, tắt Redis và gzip). Vài câu chuyện thật trong ngành minh hoạ rõ các nguyên tắc về năng lực, độ tin cậy và tối ưu chi phí trong bài lab này:</p>
<ul>
  <li><strong><code>cuongthai.com</code> (cách ly tài nguyên &amp; trần chi tiêu):</strong> build ảnh Docker ngay trên VPS 6 GB RAM từng bị hệ điều hành giết vì hết RAM (<code>Exited 137</code>) và cache build phình 7,6 GB trên chính đĩa PostgreSQL — cách xử lý: chuyển việc build sang máy nhà 12 nhân / 31 GB, đưa ảnh/video lên Cloudflare R2 miễn phí băng thông ra, cài trần tiền AI theo ngày 2 mức (mềm/cứng) và để job AI chạy nền mặc định TẮT.</li>
  <li><strong>Ticketmaster (15/11/2022 — cú bùng phát mở bán có lịch):</strong> hệ thống bị quá tải trong đợt bán trước vé tour Taylor Swift Eras Tour, cho thấy các sự kiện mở cổng đồng loạt đòi hỏi dự báo Peak-of-Peak trung thực và chuẩn bị sẵn năng lực trước giờ G.</li>
  <li><strong>AWS <code>us-east-1</code> (07/12/2021 — mặt trái của tự động tăng dung lượng):</strong> một thao tác tự động tăng dung lượng trên mạng chính đã kích hoạt hành vi bất thường của nhiều client nội bộ gây nghẽn mạng — bài học là bản thân cơ chế tự co giãn cũng cần cầu chì và giới hạn bán kính ảnh hưởng.</li>
  <li><strong>GitLab.com (31/01/2017 — vì sao sao lưu thuộc Vùng Đỏ cấm cắt):</strong> khi xử lý bản sao CSDL bị trễ do tải spam, kỹ sư đã <strong>xoá nhầm thư mục dữ liệu trên máy CSDL chính</strong> (tưởng là máy phụ), trong khi nhiều cơ chế sao lưu lại hỏng im lặng — phải phục hồi từ bản chụp LVM của staging và mất khoảng 6 giờ dữ liệu.</li>
  <li><strong>Discord (2022–2023 — câu chuyện thành công về tối ưu Vùng Xanh):</strong> di chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB (kèm lớp data services bằng Rust có gom request trùng) chứng minh tối ưu kỹ thuật có thể vừa giảm mạnh số máy vừa cải thiện sâu độ trễ — p99 đọc tin cũ giảm từ 40–125 ms xuống 15 ms, ghi từ 5–70 ms xuống 5 ms.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cổng 1 · Dự báo trung thực (2.1)</span><span class="lz-v">Lọc <code>/healthz</code> (2.880) &amp; bot quét 03h (2.500) khỏi 11.700 dòng log; lật tẩy <strong>Đỉnh của đỉnh 10 giây (Peak-of-Peak)</strong> thật (<code>135,2 req/s</code>, gấp <code>218,2×</code> đỉnh giờ) &amp; tỉ trọng ghi <code>53,7%</code> Write; xuất dải 3 kịch bản tăng trưởng YoY <code>1,30×</code>: Cơ sở <code>175,8</code> / Kế hoạch (<code>1,25×</code>) <code>219,7</code> / Bão (<code>1,60×</code>) <code>281,2 req/s</code></span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 2 · Đầu gối, Little &amp; N+1 (2.2)</span><span class="lz-v">Đưa thẳng kịch bản Kế hoạch <code>219,7 req/s</code> vào cỡ hoá Đầu gối SLO (<code>85 req/s</code> + <code>35%</code> headroom = <code>55,25/node</code> ⇒ <code>N = ceil(219,7/55,25) = 4</code>, <strong><code>N+1 = 5</code> node</strong>; Bão <code>281,2</code> ⇒ <code>N = 6</code>, <code>N+1 = 7</code>), tính Little bằng <code>W_avg</code> (không lắp <code>p99</code>), và sống sót khi giết nóng 1 node dưới tải mở <code>220 req/s</code> (<code>SLI = 100,0%</code>, <code>p99 &lt;= 120 ms</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 3 · Cầu chì &amp; Làm nóng (2.3)</span><span class="lz-v">Khoá <code>safeMax = min(max_by_db=7, max_by_budget=31) = 7</code> node (<code>84/85</code> kết nối DB — vừa khít cho Bão <code>N+1 = 7</code>), chặn flapping 16 phút bằng Hysteresis + Cooldown (<code>14 → 2</code> lần), và pre-scale <strong>5 node</strong> (khớp Kế hoạch <code>N+1</code>) + làm nóng đủ 5 khoá <strong>Redis 8.2.2</strong> trước 08:00:00 (<code>220 req/s</code>: <code>SLI = 100,0%</code>, <code>0</code> MISS, lịch hạ máy lúc <code>T+60m</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 4 · Hoá đơn ẩn &amp; FinOps (2.4)</span><span class="lz-v">Đo thật nén gzip bằng <code>node:zlib</code> (<code>8,87 KB → 0,48 KB, -94,6%</code>), mô hình hoá bảng tách tiền 5 khoản hoá đơn ẩn theo Bài 2.4 (<code>$1.120,50 → $572,30, -48,9%</code>), mục tiêu 4/4 nhãn (<code>0%</code> thiếu nhãn), bật cờ trôi <code>+19,0%</code> <code>$/1k MAU</code>, và bắt rò tiền Ngày 12 ngay trong Ngày 12 (sớm hơn <code>5</code> ngày so với tĩnh 80%, cứu <code>$216,00</code>)</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 5 · Cắt Xanh vs. Đỏ (2.2–2.4)</span><span class="lz-v">So sánh nhất quán trên chính hoá đơn <code>$572,30/th</code> của Cổng 4 dưới tải mở <code>220 req/s</code> HTTP + <strong>Redis 8.2.2</strong>: cắt Vùng Đỏ (<code>$399,90/th</code> — rẻ hơn thật <code>$172,40</code> trên giấy!) làm SLI sập còn <code>8,9%</code> &amp; đẩy giá lên <strong><code>$31,65/1M OK</code></strong>; giữ Vùng Xanh sạch (<code>$572,30/th</code>, giữ <code>N+1</code>, Standby/PITR &amp; Redis gzip) giữ <code>SLI = 100,0%</code> ở mức <strong><code>$4,01/1M OK</code></strong>!</span></div>
</div>

<h3>2. Mạch làm bài và yêu cầu đánh số</h3>
<p>Hãy thực hiện bài này như một buổi rà soát sẵn sàng năng lực SRE có bấm giờ. Thời gian mục tiêu: <strong>45–60 phút</strong> để tự tay vá đủ 5 cổng mã nguồn và đối chiếu số đo trên máy mình, cộng <strong>20–30 phút</strong> điền và chấm Mốc dự án 2 cho đề tài xuyên suốt bạn đã đăng ký.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chạy bản khởi đầu</span><span class="lz-d">Tạo các tệp bên dưới, chạy <code>01-khoi-dau-chuong-2-hong.mjs</code> và ghi lại đủ 5 chỉ số trượt (0/5).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vá Cổng 1 → 2</span><span class="lz-d">Lọc log lấy đỉnh 10 giây + 3 kịch bản; cỡ hoá <code>N+1 = 5</code> node theo Kế hoạch <code>219,7 req/s</code> + Little đúng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vá Cổng 3 → 4</span><span class="lz-d">Khoá cầu chì DB/ngân sách, thêm Hysteresis+Cooldown, pre-scale 5 node + làm nóng Redis, cài bảng 5 khoản ẩn &amp; cảnh báo bất thường.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Vá Cổng 5 &amp; kiểm 5/5</span><span class="lz-d">So Vùng Xanh (<code>$572,30</code>) vs. Vùng Đỏ (<code>$399,90</code>) ở <code>220 req/s</code>, thử failover và chốt 5/5 <code>DAT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chốt Mốc dự án 2</span><span class="lz-d">Sửa <code>03-moc-du-an-2-kiem-duyet.mjs</code> theo đề tài của bạn tới khi đạt 10/10 điểm.</span></div>
</div>

<ol>
  <li><strong>Cổng 1 — Dự báo tải sạch nhiễu &amp; Đỉnh của đỉnh 10 giây (Bài 2.1):</strong> Đọc tệp <code>chay/vhl-2-5-lab/labflow-c2-events.jsonl</code> (11.700 sự kiện suốt 24 giờ — tự sinh ở lần chạy đầu). Lọc sạch <code>2.880</code> dòng <code>/healthz</code> và <code>2.500</code> bot quét lúc 03:00 để chỉ giữ <code>6.320</code> sự kiện hữu cơ. Tính đúng đỉnh giờ <code>08h</code>, <strong>Đỉnh của đỉnh 10 giây (Peak-of-Peak 10 s)</strong> (<code>135,2 req/s</code> — gấp <code>218,2×</code> đỉnh giờ trong tập log mẫu này) và tỉ trọng <strong>Write%</strong> ngay trong cửa sổ 10 giây đỉnh đó (<code>53,7%</code>). Áp <code>YoY = 1,30×</code> và xuất đủ dải 3 kịch bản: Cơ sở (<code>175,8 req/s</code>), Kế hoạch (biên <code>1,25×</code> = <strong><code>219,7 req/s</code></strong>) và Bão (<code>1,60×</code> = <strong><code>281,2 req/s</code></strong>).</li>
  <li><strong>Cổng 2 — Cỡ hoá theo Kế hoạch <code>219,7 req/s</code>, Đầu gối SLO, Little &amp; giết nóng 1 node <code>N+1</code> (Bài 2.2):</strong> Dùng thẳng dự báo Kế hoạch <code>219,7 req/s</code> từ Cổng 1 (làm tròn thành <code>220 req/s</code> trong máy phát tải) — tuyệt đối không dự báo xong rồi bỏ không dùng! Bỏ cách tính theo Max RPS sát trần (<code>125 req/s</code> ⇒ <code>ceil(219,7 / 125) = 2</code> node) và bỏ lỗi lắp <code>p99</code> vào Định luật Little. Cỡ hoá từ mốc Đầu gối SLO đo được (<code>85 req/s/node</code>) cộng <code>35%</code> headroom (<code>eff = 55,25 req/s/node</code> ⇒ <strong>Kế hoạch:</strong> <code>N = ceil(219,7 / 55,25) = 4</code>, <strong><code>N+1 = 5</code> node</strong>; <strong>Bão <code>281,2</code>:</strong> <code>N = 6</code>, <strong><code>N+1 = 7</code> node</strong>). Dưới tải mở <code>220 req/s</code>, giết đột ngột Node #5 lúc <code>t = 1,1 s</code> và kiểm chứng 4 node sống sót (<code>64,7%</code> đầu gối) vẫn giữ <code>SLI &gt;= 99,0%</code>, <code>0</code> timeout và <code>p99 &lt;= 120 ms</code>, với Little tính bằng <code>W_avg</code> thật. <em>Lưu ý phạm vi tải thử:</em> máy phát tải ở Cổng 2, 3 và 5 chỉ bắn request đọc <strong><code>GET /api/rooms</code></strong> để cô lập lớp API/cache cục bộ, dù Đỉnh 10 giây Cổng 1 có tới <strong><code>53,7%</code> yêu cầu ghi (<code>POST /api/bookings</code>)</strong> — trên production, phần ghi (~118 write req/s ở kịch bản Kế hoạch) bắt buộc phải thử tải riêng trên PostgreSQL (khoá dòng, WAL, pool ghi — Chương 3 &amp; Chương 5).</li>
  <li><strong>Cổng 3 — Cầu chì DB/ngân sách, chống dao động &amp; pre-scale 5 node + làm nóng Redis 8.2.2 (Bài 2.3):</strong> Cưỡng chế cầu chì kép: <code>max_by_db = floor((100 − 3 − 12) / 12) = 7</code> và <code>max_by_budget = floor(60 / (0,08 × 24)) = 31</code> ⇒ <code>safeMax = min(7, 31) = 7</code> node (<code>84 &lt;= 85</code> kết nối DB dùng được — vừa đủ đón Bão <code>N+1 = 7</code> mà không đánh sập PostgreSQL, không bao giờ để <code>30</code> node = <code>360</code> kết nối!). Thay luật không cooldown (<code>14</code> lần đổi trong 16 phút) bằng Hysteresis + Cooldown (<code>out &gt;= 75% / in &lt;= 45%</code>, <code>cooldown = 3 phút</code> ⇒ <code>&lt;= 2</code> lần đổi). Trên cụm HTTP + <strong>Redis 8.2.2</strong> thật dưới tải Kế hoạch <code>220 req/s</code> (GET), tăng trước (pre-scale) lên <strong>5 node</strong> (khớp Kế hoạch <code>N+1</code> của Cổng 2) VÀ làm nóng sẵn đủ 5 khoá phòng campus (kèm lịch hạ về 2 node nền lúc <code>T+60m</code>), chứng minh <code>SLI &gt;= 99,5%</code>, <code>p99 &lt;= 80 ms</code> và <code>Redis MISS = 0</code>.</li>
  <li><strong>Cổng 4 — Đo thật <code>node:zlib</code>, bảng tách 5 khoản ẩn, <code>$/1k MAU</code> &amp; cảnh báo FinOps (Bài 2.4):</strong> Nén thật payload JSON 40 phòng LabFlow bằng <code>zlib.gzipSync</code> (<code>8,87 KB → 0,48 KB, -94,6%</code>). Rà đúng <strong>5 khoản hoá đơn ẩn như Bài 2.4</strong> (tách tiền từng khoản ở bảng dưới, tổng lãng phí <code>$548,20</code>) để đưa hoá đơn tháng minh hoạ từ <code>$1.120,50</code> xuống <strong><code>$572,30</code></strong> (<code>-48,9%</code>), đặt mục tiêu 4 nhãn FinOps (<code>service</code>, <code>env</code>, <code>owner</code>, <code>tier</code> ⇒ <code>0,0%</code> thiếu nhãn), bật cờ báo động cú trôi <code>+19,0%</code> của <code>$/1k MAU</code> ở Tháng 5 (<code>$27,10 → $32,25</code>), và gắn cảnh báo bất thường theo ngày (<code>daily &gt;= 1,75× median_7d</code> VÀ sàn <code>&gt;= $20/ngày</code>, cộng dự báo tháng <code>&gt; 115%</code>) để bắt rò tiền <code>2,8×</code> ngay trong <strong>Ngày 12</strong> thay vì Ngày 17 (sớm hơn <code>5</code> ngày, cứu <code>$216,00</code>). <em>Ghi chú trung thực:</em> trong Cổng 4, chỉ phép nén <code>zlib.gzipSync</code> và mô phỏng cảnh báo Ngày 12 là chạy/đo thật; các con số <code>$1.120,50 → $572,30</code>, <code>0,0%</code> thiếu nhãn và chuỗi 4 tháng <code>$/1k MAU</code> (cờ trôi) là <strong>hằng số/giả định minh hoạ</strong> — script tính và kiểm logic trên bộ số này, không gọi API cloud thật để “dọn” tài nguyên hay đo nhãn trực tiếp.</li>
  <li><strong>Cổng 5 — Cắt chi phí Vùng Xanh (<code>$572,30</code>) so với Vùng Đỏ (<code>$399,90</code>) dưới <code>220 req/s</code> (Bài 2.2 + 2.3 + 2.4):</strong> Lấy đúng hoá đơn <code>$572,30/tháng</code> từ Cổng 4 làm mốc so sánh, thử kiểm chứng điều gì xảy ra nếu ai đó đề xuất cắt sâu thêm <code>$172,40/tháng</code> (<code>-30,1%</code>) vào Vùng Đỏ xuống còn <strong><code>$399,90/tháng</code></strong> (hạ còn 1 node app, xoá DB Standby &amp; sao lưu PITR, tắt Redis &amp; gzip). Chứng minh dưới tải mở <code>220 req/s</code> (<code>GET /api/rooms</code>) rằng phương án Vùng Đỏ “rẻ hơn trên giấy” làm SLI sập còn <code>8,9%</code> và đội giá thực lên <strong><code>$31,65/1M OK</code></strong>, trong khi giữ kiến trúc Vùng Xanh sạch (<code>$572,30/tháng</code>, 2 node <code>N+1</code> cho route đọc cache + bộ đệm gzip lưu sẵn trong Redis 8.2.2 + giữ nguyên DB Standby/PITR) đạt <code>SLI = 100,0%</code>, <code>p99 &lt;= 35 ms</code> và hạ giá thực gần 8 lần xuống <strong><code>$4,01/1M OK</code></strong> — đồng thời sống sót Lượt 2 khi tắt 1/2 node app (với điều kiện Redis vẫn sống &amp; nóng).</li>
  <li><strong>Đầu ra 6 — Hồ sơ Mốc dự án 2 (Kế hoạch Năng lực &amp; FinOps):</strong> Áp toàn bộ bộ tạo tác Chương 2 (dự báo 10 giây sạch nhiễu &amp; 3 kịch bản, cỡ hoá Đầu gối + <code>N+1 = 5</code> theo Kế hoạch, cầu chì kép autoscale + kế hoạch làm nóng/hạ máy, <code>$/1k MAU</code> &amp; chính sách 4 nhãn FinOps, ma trận Vùng Xanh/Vùng Đỏ) vào đề tài bạn đã đăng ký và vượt qua bộ chấm 10 điểm.</li>
</ol>

<h4>Bảng khoản mục hoá đơn tháng LabFlow dùng nhất quán cho Cổng 4 &amp; Cổng 5 (giả định minh hoạ)</h4>
<p>Mọi con số USD ở Cổng 4 và Cổng 5 đều cộng ra từ đúng một bảng khoản mục duy nhất dưới đây (khớp trọn <strong>5 khoản hoá đơn ẩn của Bài 2.4</strong>). Hãy chú ý: phương án cắt Vùng Đỏ (<code>$399,90/th</code>) thật sự <strong>rẻ hơn $172,40 trên bảng tính</strong> so với Vùng Xanh sạch (<code>$572,30/th</code>) — đó chính là lý do các bảng tính cắt chi phí ngây thơ dễ sập bẫy!</p>
<table>
  <thead>
    <tr><th>Khoản mục chi phí</th><th>Trước FinOps (Khởi đầu C4)</th><th>Vùng Xanh sạch (Chuẩn C4 &amp; C5)</th><th>Cắt Vùng Đỏ (Lỗi C5)</th><th>Phân vùng &amp; giải thích</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>App Compute (nền + bùng cao điểm)</strong></td><td><code>$128,80</code></td><td><code>$128,80</code></td><td><code>$58,40</code></td><td><strong>Vùng Đỏ (N+1):</strong> 2 node nền (<code>$116,80</code>) + phần bật thêm giờ cao điểm (<code>$12,00</code>); cắt Đỏ hạ còn 1 node</td></tr>
    <tr><td><strong>PostgreSQL Primary + Standby HA + PITR</strong></td><td><code>$242,50</code></td><td><code>$242,50</code></td><td><code>$105,00</code></td><td><strong>Vùng Đỏ:</strong> Primary (<code>$105</code>) + Standby (<code>$105</code>) + sao lưu PITR (<code>$32,50</code>); cắt Đỏ xoá Standby &amp; PITR</td></tr>
    <tr><td><strong>Redis Cache (lưu sẵn buffer gzip)</strong></td><td><code>$48,00</code></td><td><code>$48,00</code></td><td><code>$0,00</code></td><td><strong>Hiệu năng phục vụ:</strong> cắt Đỏ tắt Redis để tiết kiệm <code>$48</code>, dồn toàn bộ lệnh đọc xuống DB</td></tr>
    <tr><td><strong>Egress sạch &amp; CDN (gzip + R2)</strong></td><td><code>$24,00</code></td><td><code>$24,00</code></td><td><code>$107,50</code></td><td><strong>Vùng Xanh:</strong> cắt Đỏ tắt gzip trên API làm băng thông ra phình lại <code>+$83,50</code></td></tr>
    <tr><td><strong>Log sạch &amp; Giám sát SLO</strong></td><td><code>$45,00</code></td><td><code>$45,00</code></td><td><code>$45,00</code></td><td><strong>Vùng Đỏ:</strong> Log INFO/WARN nền và cảnh báo SLO luôn giữ</td></tr>
    <tr><td><strong>Staging theo giờ làm (~220h/tháng)</strong></td><td><code>$84,00</code></td><td><code>$84,00</code></td><td><code>$84,00</code></td><td><strong>Vùng Xanh:</strong> Staging chỉ bật trong giờ làm việc</td></tr>
    <tr><td><strong>Khoản ẩn 1 · Egress &amp; Cross-AZ lãng phí</strong></td><td><code>$142,00</code></td><td><code>$0,00</code></td><td><code>$0,00</code></td><td><strong>Cắt Xanh (Bài 2.4 #1):</strong> Bật gzip API JSON + chuyển media sang R2 zero-egress</td></tr>
    <tr><td><strong>Khoản ẩn 2 · Nạp Log (<code>DEBUG</code> + <code>/healthz</code>)</strong></td><td><code>$118,40</code></td><td><code>$0,00</code></td><td><code>$0,00</code></td><td><strong>Cắt Xanh (Bài 2.4 #2):</strong> Tắt <code>LOG_DEBUG</code> quên bật &amp; bỏ log 200 <code>/healthz</code></td></tr>
    <tr><td><strong>Khoản ẩn 3 · Snapshot hết hạn &amp; Đĩa mồ côi</strong></td><td><code>$64,80</code></td><td><code>$0,00</code></td><td><code>$0,00</code></td><td><strong>Cắt Xanh (Bài 2.4 #3):</strong> Xoá snapshot tay hết hạn &amp; ổ SSD không gắn máy (giữ nguyên PITR!)</td></tr>
    <tr><td><strong>Khoản ẩn 4 · Read Replica thừa &amp; Quên hạ Pre-scale</strong></td><td><code>$129,00</code></td><td><code>$0,00</code></td><td><code>$0,00</code></td><td><strong>Cắt Xanh (Bài 2.4 #4):</strong> Gỡ replica che SQL chậm + ép lịch hạ pre-scale lúc <code>T+60m</code></td></tr>
    <tr><td><strong>Khoản ẩn 5 · Non-Prod bật 24/7 (Staging/Preview)</strong></td><td><code>$94,00</code></td><td><code>$0,00</code></td><td><code>$0,00</code></td><td><strong>Cắt Xanh (Bài 2.4 #5):</strong> Tự tắt staging/preview ban đêm &amp; cuối tuần</td></tr>
    <tr><td><strong>TỔNG HOÁ ĐƠN THÁNG</strong></td><td><strong><code>$1.120,50</code></strong></td><td><strong><code>$572,30</code> (<code>-48,9%</code>)</strong></td><td><strong><code>$399,90</code> (<code>-30,1%</code> so với Xanh)</strong></td><td><strong>Cắt Đỏ rẻ hơn <code>$172,40</code> trên giấy, nhưng đội giá <code>$/1M OK</code> từ <code>$4,01</code> lên <code>$31,65</code>!</strong></td></tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>Vì sao Cổng 2 cần tới <code>5</code> node (<code>N+1</code>) cho <code>220 req/s</code> nhưng sang Cổng 5 chỉ dùng <code>2</code> node (<code>N+1</code>) vẫn gánh mượt <code>220 req/s</code>?</strong> Hai mô phỏng không hề mâu thuẫn — chúng có <strong>thời gian phục vụ (<code>W</code>) khác nhau hoàn toàn</strong>! Ở <strong>Cổng 2</strong>, mỗi node mô phỏng một <strong>API hỗn hợp / có gọi DB</strong> mất <code>32 ms</code> với <code>4</code> khe (trần <code>125 req/s</code>, Đầu gối SLO <code>85 req/s</code>, hiệu dụng <code>55,25 req/s</code> ⇒ <code>ceil(219,7 / 55,25) + 1 = 5</code> node). Còn ở <strong>Cổng 5</strong>, ta cô lập riêng <strong>route đọc danh mục nóng (<code>GET /api/rooms</code>)</strong> trả thẳng bộ đệm gzip <code>0,48 KB</code> đã nén sẵn từ Redis (mất <code>~1 ms</code> trên loopback — nhanh gấp ~30 lần so với <code>32 ms</code>). Theo Định luật Little (<code>L = λ × W</code>), thời gian phục vụ ngắn hơn 30 lần thì số khe đồng thời cần dùng cũng nhỏ hơn 30 lần, nên 2 node gánh <code>220 req/s</code> rất nhẹ — <strong>NHƯNG điều kiện <code>N+1</code> ở Cổng 5 CHỈ ĐÚNG KHI REDIS CÒN SỐNG VÀ NÓNG!</strong> Nếu Redis chết và traffic rơi về đường đọc DB <code>28 ms</code> (<code>3</code> khe/node ⇒ <code>≈ 107 req/s/node</code>), thì <strong>1 node còn lại (<code>≈ 107 req/s</code>) KHÔNG ĐỦ gánh <code>220 req/s</code></strong> (thậm chí cả 2 node cộng lại cũng chỉ trần lý thuyết <code>≈ 214 req/s &lt; 220</code>). Do đó trên production, cụm đầy đủ vẫn phải cỡ hoá theo Cổng 2 (<code>5</code> node cho tải có 53,7% ghi), còn nếu dựa vào Redis cho route đọc thì Redis phải chạy HA/Sentinel hoặc có năng lực DB dự phòng rõ ràng (xem Thử thách 3).</p>
</div>

<div class="callout ok">
  <p><strong>Nhắc nhanh 4 công thức cốt lõi cho Lab 2:</strong> (1) <strong>Định luật Little (Little’s Law):</strong> <code>L = λ × W_avg</code> — luôn lắp độ trễ <em>trung bình</em> <code>W_avg</code> (tính bằng giây), tuyệt đối không lắp <code>p99</code>; (2) <strong>Năng lực hiệu dụng có headroom:</strong> <code>eff_rps = knee_rps × (1 − headroom)</code>, rồi <code>nodes = ceil(peak_rps / eff_rps) + 1</code> cho <code>N+1</code> (Kế hoạch <code>219,7 ⇒ 5</code> node; Bão <code>281,2 ⇒ 7</code> node); (3) <strong>Cầu chì kép tự co giãn:</strong> <code>safeMax = min(floor((max_connections − 3 − admin_jobs) / pool_per_node), floor(max_24h_usd / (cost_per_hour × 24)))</code>; (4) <strong>Cảnh báo bất thường FinOps theo ngày:</strong> <code>chi_ngay &gt;= 1,75 × trung_vi_7_ngay</code> <strong>VÀ</strong> <code>chi_ngay &gt;= $20/ngày</code> (sàn USD giúp tránh nổ còi oan trên tài khoản dev nhỏ chỉ tốn vài đô).</p>
</div>

<h3>3. Mã khởi đầu (đủ mã chạy thật — và trượt đủ 5 cổng)</h3>
<p>Toàn bộ mã nguồn để tự chạy bài lab ngay trên máy bạn đều được in đầy đủ dưới đây (người học web không cần tải thêm tệp ngoài). Yêu cầu sẵn có: <strong>Node 22+</strong> và <strong><code>redis-server</code></strong> cài trên máy (ví dụ <code>brew install redis</code> trên macOS hoặc <code>sudo apt install redis-server</code> trên Ubuntu/WSL). Trước tiên, tạo thư mục thực hành và cài gói <code>ioredis</code>:</p>
<pre><code class="language-bash">mkdir -p labflow-ops/cong-cu labflow-ops/chay/vhl-2-5-lab
cd labflow-ops
npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm i ioredis</code></pre>

<p><strong>Tệp trợ giúp — <code>cong-cu/redis-tam.mjs</code></strong> (cùng tệp dựng Redis tạm từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>; bỏ qua nếu bạn đã tạo sẵn):</p>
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

<p><strong>Tệp khởi đầu — <code>chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs</code></strong> (mã đầy đủ chạy được ngay; ở lần chạy đầu, hàm <code>ensureEventsLog()</code> sẽ tự sinh tệp <code>chay/vhl-2-5-lab/labflow-c2-events.jsonl</code> gồm 11.700 dòng nên không cần tải file log rời):</p>
<pre><code class="language-javascript">// chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs
// MA KHOI DAU (CHUA SUA) — co y chua 5 lo hong Nang luc &amp; Chi phi cua Chuong 2.
// Can cong-cu/redis-tam.mjs (da dung o Bai 0.1), redis-server tren may va goi ioredis (npm i ioredis).
// Chay lan dau se tu sinh chay/vhl-2-5-lab/labflow-c2-events.jsonl (11.700 dong).

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { Worker } from 'node:worker_threads';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const LB_PORT_G2 = 19801;
const NODE_PORTS_G2 = [19802, 19803]; // SAI: chon 2 node theo Max RPS (ceil(219.7/125)=2), 0% headroom, khong N+1
const LB_PORT_G3 = 19804;
const NODE_PORTS_G3 = [19805];        // SAI: 1 node Reactive CPU_sim=28% (gia dinh I/O-bound) + Redis lanh
const LB_PORT_G5 = 19806;
const NODE_PORTS_G5 = [19807];        // SAI: cat Vung Do con 1 node, bo Redis &amp; gzip
const REDIS_PORT = 19808;

const PLAN_LOAD_RPS = 220; // Tai mo phong theo kich ban Ke hoach (219.7 req/s lam tron; chi ban GET /api/rooms)

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT 25s — tu dong thoat!');
  process.exit(1);
}, 25000);
guard.unref();

const workDir = path.dirname(new URL(import.meta.url).pathname);
const eventsLogPath = path.join(workDir, 'labflow-c2-events.jsonl');

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  const idx = Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1);
  return s[idx];
}

// Sinh tap access log 24h ngay mo dang ky LabFlow (11.700 dong) neu chua co
function ensureEventsLog(filePath) {
  if (fs.existsSync(filePath)) return;
  const lines = [];
  // 1. 2.880 dong /healthz (moi 30 giay suot 24h)
  for (let t = 0; t &lt; 86400; t += 30) {
    lines.push(JSON.stringify({ sec: t, route: '/healthz', method: 'GET', status: 200, bot: false }));
  }
  // 2. 2.500 dong bot quet luc 03:00 - 03:15 (sec 10800..11699) — neu khong loc se tao dinh gio ao 03h
  for (let i = 0; i &lt; 2500; i++) {
    const sec = 10800 + (i % 900);
    const route = i % 2 === 0 ? '/.env' : '/wp-login.php';
    lines.push(JSON.stringify({ sec, route, method: 'GET', status: 404, bot: true }));
  }
  // 3. 4.420 dong luu luong huu co 24h (~10% Write)
  for (let i = 0; i &lt; 4420; i++) {
    const h = i % 24;
    const baseHour = h &gt;= 8 &amp;&amp; h &lt;= 17 ? h : (8 + (i % 10));
    const sec = (i % 3 === 0 ? h : baseHour) * 3600 + ((i * 37) % 3600);
    const isWrite = i % 10 === 0;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  // 4. 1.900 dong bao mo cong luc 08:00:00 (1.350 su kien trong 10s dau + 550 su kien trong 50s tiep)
  for (let i = 0; i &lt; 1350; i++) {
    const sec = 28800 + (i % 10);
    const isWrite = (i % 100) &lt; 52;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  for (let i = 0; i &lt; 550; i++) {
    const sec = 28810 + (i % 50);
    const isWrite = (i % 100) &lt; 42;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  fs.writeFileSync(filePath, lines.join('&#92;n') + '&#92;n', 'utf8');
}

// Payload JSON danh sach 40 phong LabFlow (~8.87 KB chua nen)
function buildRoomsPayload() {
  const rooms = [];
  for (let i = 1; i &lt;= 40; i++) {
    rooms.push({
      id: &#96;LAB-&#36;{String(i).padStart(3, '0')}&#96;,
      building: i &lt;= 20 ? 'Alpha' : 'Beta',
      floor: (i % 5) + 1,
      seats: 30 + (i % 4) * 10,
      equipment: ['Oscilloscope', 'RaspberryPi-Kit', 'LogicAnalyzer', 'Projector-4K'],
      availableSlots: ['07:30-09:30', '09:45-11:45', '13:00-15:00', '15:15-17:15'],
      status: 'OPEN',
    });
  }
  return JSON.stringify({ campus: 'FPTU-HL', semester: 'SU26', count: rooms.length, rooms });
}

// May phat tai MO HINH MO (open-loop, chi ban GET) chay tren Worker thread doc lap
function runOpenLoad({ port, pathName = '/api/rooms', rps, durationMs, timeoutMs = 220, acceptGzip = false }) {
  const workerCode = &#96;
    const http = require('node:http');
    const { performance } = require('node:perf_hooks');
    const { parentPort, workerData } = require('node:worker_threads');
    const { port, pathName, rps, durationMs, timeoutMs, acceptGzip } = workerData;
    const agent = new http.Agent({ keepAlive: true, maxSockets: 256 });
    const intervalMs = 1000 / rps;
    const totalScheduled = Math.floor((durationMs / 1000) * rps);
    const results = [];
    let pending = 0;
    let finishedSchedule = false;
    const startWall = performance.now();

    function maybeDone() {
      if (finishedSchedule &amp;&amp; pending === 0) {
        agent.destroy();
        parentPort.postMessage(results);
      }
    }

    function fire() {
      pending++;
      const t0 = performance.now();
      const relMs = t0 - startWall;
      let settled = false;
      const done = (ok, status, bytes) =&gt; {
        if (settled) return;
        settled = true;
        results.push({ relMs, ms: performance.now() - t0, ok, status, bytes });
        pending--;
        maybeDone();
      };
      const req = http.request({
        host: '127.0.0.1',
        port,
        path: pathName,
        method: 'GET',
        agent,
        headers: acceptGzip ? { 'Accept-Encoding': 'gzip' } : {},
      }, (res) =&gt; {
        let bytes = 0;
        res.on('data', (chunk) =&gt; { bytes += chunk.length; });
        res.on('end', () =&gt; done(res.statusCode === 200, res.statusCode, bytes));
      });
      req.setTimeout(timeoutMs, () =&gt; {
        req.destroy();
        done(false, 408, 0);
      });
      req.on('error', () =&gt; done(false, 502, 0));
      req.end();
    }

    let sent = 0;
    function tick() {
      const elapsed = performance.now() - startWall;
      while (sent &lt; totalScheduled &amp;&amp; sent * intervalMs &lt;= elapsed) {
        fire();
        sent++;
      }
      if (sent &lt; totalScheduled) {
        setTimeout(tick, 2);
      } else {
        finishedSchedule = true;
        maybeDone();
      }
    }
    tick();
  &#96;;
  return new Promise((resolve, reject) =&gt; {
    const w = new Worker(workerCode, {
      eval: true,
      workerData: { port, pathName, rps, durationMs, timeoutMs, acceptGzip },
    });
    w.once('message', resolve);
    w.once('error', reject);
  });
}

function createBackendNode(port, { slots = 4, serviceMs = 32, handler = null } = {}) {
  let active = 0;
  const queue = [];

  const runNext = () =&gt; {
    while (active &lt; slots &amp;&amp; queue.length &gt; 0) {
      const job = queue.shift();
      active++;
      const finish = () =&gt; {
        active--;
        runNext();
      };
      if (handler) {
        Promise.resolve(handler(job.req, job.res)).finally(finish);
      } else {
        setTimeout(() =&gt; {
          if (!job.res.writableEnded) {
            job.res.writeHead(200, { 'Content-Type': 'application/json' });
            job.res.end('{"ok":true}');
          }
          finish();
        }, serviceMs);
      }
    }
  };

  const server = http.createServer((req, res) =&gt; {
    queue.push({ req, res });
    runNext();
  });

  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        port,
        close: () =&gt; new Promise((r) =&gt; {
          server.closeAllConnections?.();
          server.close(() =&gt; r());
        }),
      });
    });
  });
}

function createLoadBalancer(port, targetPorts) {
  let idx = 0;
  const alive = new Set(targetPorts);
  const agent = new http.Agent({ keepAlive: true, maxSockets: 256 });

  const server = http.createServer((req, res) =&gt; {
    const list = [...alive];
    if (!list.length) {
      res.writeHead(503);
      return res.end('no backends');
    }
    const target = list[idx++ % list.length];
    const proxy = http.request({
      host: '127.0.0.1',
      port: target,
      path: req.url,
      method: req.method,
      headers: req.headers,
      agent,
    }, (up) =&gt; {
      res.writeHead(up.statusCode, up.headers);
      up.pipe(res);
    });
    proxy.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502);
        res.end('bad gateway');
      }
    });
    req.pipe(proxy);
  });

  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        killTarget: (p) =&gt; alive.delete(p),
        close: () =&gt; new Promise((r) =&gt; {
          agent.destroy();
          server.closeAllConnections?.();
          server.close(() =&gt; r());
        }),
      });
    });
  });
}

async function main() {
  ensureEventsLog(eventsLogPath);
  const rawJsonPayload = buildRoomsPayload();
  const payloadBytesRaw = Buffer.byteLength(rawJsonPayload);
  const gzipBuf = zlib.gzipSync(rawJsonPayload);

  const redisSrv = await batRedisTam(REDIS_PORT);
  const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 1 });
  const closers = [];

  try {
    console.log('=== LAB 2 — MA KHOI DAU (BAN CHUA SUA, CO 5 LO HONG CHUONG 2) ===');
    console.log(&#96;May do: &#36;{process.platform} &#36;{process.arch}, Node &#36;{process.version}, Redis 8.2.2&#96;);
    console.log('');

    // =========================================================================
    // CONG 1 (HONG): Khong loc /healthz &amp; bot 03h, dung dinh gio thay dinh 10s,
    //                khong tach Write% dinh 10s va chi bao 1 con so don le.
    // =========================================================================
    const rawLines = fs.readFileSync(eventsLogPath, 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));
    const hourBuckets = new Array(24).fill(0);
    for (const r of rawLines) hourBuckets[Math.floor(r.sec / 3600)]++;
    const peakHourIdx = hourBuckets.indexOf(Math.max(...hourBuckets));
    const naivePeak1hRps = hourBuckets[peakHourIdx] / 3600;
    const naiveWritePct = (rawLines.filter((r) =&gt; r.method === 'POST').length / rawLines.length) * 100;
    const naiveForecastSingle = naivePeak1hRps * 1.30;

    console.log('[Cong 1 — Du bao tai, loc nhieu log &amp; Dinh cua dinh 10 giay (Bai 2.1)]');
    console.log(&#96;  Log chua loc: &#36;{rawLines.length} dong (tron /healthz &amp; bot) | Dinh gio ao: &#36;{String(peakHourIdx).padStart(2, '0')}h=&#36;{hourBuckets[peakHourIdx]} req (&#36;{naivePeak1hRps.toFixed(2)} req/s)&#96;);
    console.log(&#96;  Ti trong Write gop ca ngay: &#36;{naiveWritePct.toFixed(1)}% | Du bao 1 so don le (YoY 1.30x): &#36;{naiveForecastSingle.toFixed(2)} req/s (khong co dai 3 kich ban)&#96;);
    console.log('  Ket qua: TRUOT (tron nhieu bot/healthz, dung dinh gio che giau dinh 10s &amp; Write%, thieu 3 kich ban)');
    console.log('');

    // =========================================================================
    // CONG 2 (HONG): Co hoa 2 node theo Max RPS (125/s, 0% headroom, khong N+1)
    //                cho tai Ke hoach 220 req/s (chi ban GET) va lap p99 vao Little!
    // =========================================================================
    const g2Nodes = [];
    for (const p of NODE_PORTS_G2) {
      const n = await createBackendNode(p, { slots: 4, serviceMs: 32 });
      g2Nodes.push(n);
      closers.push(n.close);
    }
    const g2Lb = await createLoadBalancer(LB_PORT_G2, NODE_PORTS_G2);
    closers.push(g2Lb.close);

    const killTimer = setTimeout(() =&gt; {
      g2Lb.killTarget(NODE_PORTS_G2[1]);
      g2Nodes[1].close();
    }, 1100);

    const g2Res = await runOpenLoad({ port: LB_PORT_G2, rps: PLAN_LOAD_RPS, durationMs: 2400, timeoutMs: 220 });
    clearTimeout(killTimer);

    const g2After = g2Res.filter((r) =&gt; r.relMs &gt;= 1150);
    const g2OkAfter = g2After.filter((r) =&gt; r.ok);
    const g2SliAfter = (g2OkAfter.length / g2After.length) * 100;
    const g2Timeouts = g2After.filter((r) =&gt; r.status === 408).length;
    const g2P99After = percentile(g2After.map((r) =&gt; r.ms), 99);
    const wrongLittleL = PLAN_LOAD_RPS * 0.120; // SAI: lap p99 (120ms) thay vi W_avg!

    console.log('[Cong 2 — Nang luc 1 node, Dinh luat Little &amp; Failover N+1 tren HTTP that (Bai 2.2)]');
    console.log(&#96;  Chon 2 node theo Max RPS (125/s, 0% headroom, khong N+1) cho tai Ke hoach &#36;{PLAN_LOAD_RPS} req/s (GET) | Little SAI (dung p99): L=&#36;{wrongLittleL.toFixed(1)}&#96;);
    console.log(&#96;  Mat Node #2 luc t=1.1s (con 1 node &lt;=125/s chiu &#36;{PLAN_LOAD_RPS} req/s): OK=&#36;{g2OkAfter.length}/&#36;{g2After.length} (SLI &#36;{g2SliAfter.toFixed(1)}%) | TimeO=&#36;{g2Timeouts} | p99=&#36;{g2P99After.toFixed(1)} ms&#96;);
    console.log('  Ket qua: TRUOT (SLI sau mat 1 node &lt; 99%, p99 vo tran 120ms, khong co N+1 va tinh sai Little)');
    console.log('');

    // =========================================================================
    // CONG 3 (HONG): Khong khoa cau chi DB (maxInstances=30 =&gt; 360 &gt; 85 ket noi),
    //                khong cooldown gay flapping, va 1 node (tran ~136 req/s &lt; 220)
    //                mac ket do gia dinh CPU_sim=28% &lt; 70% + cache Redis lanh
    // =========================================================================
    const pgMaxConn = 100, pgSuper = 3, pgAdmin = 12, poolPerNode = 12;
    const usableConn = pgMaxConn - pgSuper - pgAdmin; // 85
    const brokenMaxInst = 30;
    const brokenDbConn = brokenMaxInst * poolPerNode; // 360 &gt; 85!

    const series16m = [62, 74, 58, 76, 55, 78, 57, 73, 59, 75, 56, 77, 58, 72, 54, 65];
    let cur = 2, flipsBroken = 0;
    for (const u of series16m) {
      if (u &gt;= 70 &amp;&amp; cur &lt; brokenMaxInst) { cur++; flipsBroken++; }
      else if (u &lt;= 60 &amp;&amp; cur &gt; 2) { cur--; flipsBroken++; }
    }

    for (let k = 0; k &lt; 5; k++) await redis.del(&#96;labflow:rooms:campus:&#36;{k}&#96;);
    let g3Miss = 0, g3Hit = 0, g3ReqIdx = 0;
    const g3Node = await createBackendNode(NODE_PORTS_G3[0], {
      slots: 3, // 1 node x 3 khe / 22ms ~= 136 req/s &lt; 220 req/s (thieu nang luc la nguyen nhan chinh!)
      handler: async (req, res) =&gt; {
        const key = &#96;labflow:rooms:campus:&#36;{g3ReqIdx++ % 5}&#96;;
        const cached = await redis.get(key);
        if (cached) {
          g3Hit++;
          await new Promise((r) =&gt; setTimeout(r, 22));
        } else {
          g3Miss++;
          await new Promise((r) =&gt; setTimeout(r, 130)); // cache lanh lam hang doi nang them
          await redis.set(key, rawJsonPayload, 'EX', 60);
        }
        if (!res.writableEnded) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(rawJsonPayload);
        }
      },
    });
    closers.push(g3Node.close);
    const g3Lb = await createLoadBalancer(LB_PORT_G3, NODE_PORTS_G3);
    closers.push(g3Lb.close);

    const g3Res = await runOpenLoad({ port: LB_PORT_G3, rps: PLAN_LOAD_RPS, durationMs: 2000, timeoutMs: 220 });
    const g3Ok = g3Res.filter((r) =&gt; r.ok);
    const g3Sli = (g3Ok.length / g3Res.length) * 100;
    const g3P99 = percentile(g3Res.map((r) =&gt; r.ms), 99);
    const g3Timeouts = g3Res.filter((r) =&gt; r.status === 408).length;

    console.log('[Cong 3 — Cau chi DB, Chong dao dong &amp; Pre-scale + Redis 8.2.2 (Bai 2.3)]');
    console.log(&#96;  Cau chi DB: dat maxInstances=&#36;{brokenMaxInst} =&gt; &#36;{brokenDbConn} ket noi &gt; tran an toan &#36;{usableConn} | Flapping 16p (cd=0): &#36;{flipsBroken} lan&#96;);
    console.log(&#96;  Gio G (1 node ~136/s &lt; &#36;{PLAN_LOAD_RPS} req/s, CPU_sim=28% gia dinh &lt; 70%, Redis LANH): OK=&#36;{g3Ok.length}/&#36;{g3Res.length} (SLI &#36;{g3Sli.toFixed(1)}%) | TimeO=&#36;{g3Timeouts} | p99=&#36;{g3P99.toFixed(1)} ms | Redis MISS=&#36;{g3Miss}&#96;);
    console.log('  Ket qua: TRUOT (no max_connections, flapping, thieu nang luc do CPU_sim mu + cache lanh)');
    console.log('');

    // =========================================================================
    // CONG 4 (HONG): Bang chi phi minh hoa (hang so/gia dinh) gom 5 khoan an
    //                theo Bai 2.4 ($548.20) + thieu nhan + canh bao tinh 80% tre 5 ngay
    // =========================================================================
    const coreBill = { app: 128.80, dbHaPitr: 242.50, redis: 48.00, egress: 24.00, logs: 45.00, staging: 84.00 };
    const hidden5 = {
      egressCrossAz: 142.00,       // 1. Egress &amp; Cross-AZ (JSON chua nen + media)
      logIngestDebug: 118.40,      // 2. Log ingest (LOG_DEBUG + /healthz)
      orphanSnapshotsDisks: 64.80, // 3. Snapshot het han &amp; o dia mo coi
      replicaForgottenPre: 129.00, // 4. Read replica thua &amp; quen ha pre-scale
      nonProdAlwaysOn: 94.00,      // 5. Staging/preview bat 24/7
    };
    const coreMonthly = Object.values(coreBill).reduce((a, b) =&gt; a + b, 0);        // $572.30
    const hiddenWasteMonthly = Object.values(hidden5).reduce((a, b) =&gt; a + b, 0);  // $548.20
    const rawBillMonthly = coreMonthly + hiddenWasteMonthly;                        // $1120.50
    const untaggedPct = 33.3; // Gia dinh mo phong: 4/12 tai nguyen thieu nhan
    const t04Per1k = 27.10, t05Per1k = 32.25;
    const budget = 800;
    let cum = 0, staticAlertDay = null;
    for (let d = 1; d &lt;= 30; d++) {
      const spend = d &gt;= 12 ? 24 * 2.8 : 24;
      cum += spend;
      if (!staticAlertDay &amp;&amp; cum &gt;= budget * 0.8) staticAlertDay = d;
    }
    const wastedBeforeStatic = (staticAlertDay - 12) * (24 * 2.8 - 24);

    console.log('[Cong 4 — Hoa don an (zlib), $/1k MAU &amp; Canh bao FinOps (Bai 2.4)]');
    console.log(&#96;  Payload 40 phong chua nen (do that): &#36;{(payloadBytesRaw / 1024).toFixed(2)} KB (gzip that giam xuong &#36;{(gzipBuf.length / 1024).toFixed(2)} KB nhung CHUA bat)&#96;);
    console.log(&#96;  Hoa don minh hoa (gia dinh): $&#36;{rawBillMonthly.toFixed(2)} (5 khoan an $&#36;{hiddenWasteMonthly.toFixed(2)} = &#36;{(hiddenWasteMonthly / rawBillMonthly * 100).toFixed(1)}%) | Thieu nhan (gia dinh): &#36;{untaggedPct.toFixed(1)}%&#96;);
    console.log(&#96;  Troi chi phi T04-&gt;T05: $&#36;{t04Per1k.toFixed(2)} -&gt; $&#36;{t05Per1k.toFixed(2)}/1k MAU (+19.0%, KHONG co co bao) | Canh bao tinh 80%: bao Ngay &#36;{staticAlertDay} (tre &#36;{staticAlertDay - 12} ngay, dot oan $&#36;{wastedBeforeStatic.toFixed(2)})&#96;);
    console.log(&#96;  Ket qua: TRUOT (5 khoan an chua don, thieu 4 nhan, bo lot cost drift va canh bao tre &#36;{staticAlertDay - 12} ngay)&#96;);
    console.log('');

    // =========================================================================
    // CONG 5 (HONG): Cat NHAM vao Vung Do (1 node app, bo DB Standby/PITR, tat Redis &amp; gzip)
    //                =&gt; Hoa don tren giay RE HON ($399.90 vs $572.30), nhung SLI sap
    //                duoi 220 req/s lam gia $/1M OK tang vot!
    // =========================================================================
    const redZoneBill = { app1Node: 58.40, dbPrimaryOnly: 105.00, redisOff: 0.00, egressNoGzip: 107.50, logs: 45.00, staging: 84.00 };
    const g5MonthlyUsd = Object.values(redZoneBill).reduce((a, b) =&gt; a + b, 0); // $399.90/thang

    const g5Node = await createBackendNode(NODE_PORTS_G5[0], {
      slots: 3, // 1 node x 3 khe / 28ms ~= 107 req/s &lt;&lt; 220 req/s
      handler: async (req, res) =&gt; {
        await new Promise((r) =&gt; setTimeout(r, 28));
        if (!res.writableEnded) {
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(rawJsonPayload);
        }
      },
    });
    closers.push(g5Node.close);
    const g5Lb = await createLoadBalancer(LB_PORT_G5, NODE_PORTS_G5);
    closers.push(g5Lb.close);

    const g5Res = await runOpenLoad({ port: LB_PORT_G5, rps: PLAN_LOAD_RPS, durationMs: 2000, timeoutMs: 220, acceptGzip: false });
    const g5Ok = g5Res.filter((r) =&gt; r.ok);
    const g5Sli = (g5Ok.length / g5Res.length) * 100;
    const g5Timeouts = g5Res.filter((r) =&gt; r.status === 408).length;
    const g5P99 = percentile(g5Res.map((r) =&gt; r.ms), 99);
    const g5Bytes = g5Ok.reduce((s, r) =&gt; s + r.bytes, 0);
    const g5OkPerSec = g5Ok.length / 2.0;
    const g5MillionOkMonth = Math.max(0.01, (g5OkPerSec * 3600 * 6 * 30) / 1e6); // Quy doi 6h cao diem/ngay
    const g5UsdPer1MOk = g5MonthlyUsd / g5MillionOkMonth;

    console.log('[Cong 5 — Cat chi phi NHAM (Vung Do: 1 node, bo Standby/PITR, tat Redis &amp; gzip) (2.2+2.3+2.4)]');
    console.log(&#96;  Tai mo &#36;{PLAN_LOAD_RPS} req/s (GET): OK=&#36;{g5Ok.length}/&#36;{g5Res.length} (SLI &#36;{g5Sli.toFixed(1)}%) | TimeO=&#36;{g5Timeouts} | p99=&#36;{g5P99.toFixed(1)} ms | Egress=&#36;{(g5Bytes / 1024).toFixed(1)} KB&#96;);
    console.log(&#96;  Hoa don tren giay (re hon $572.30): $&#36;{g5MonthlyUsd.toFixed(2)}/thang (cat N+1, Standby/PITR &amp; Redis) | Gia thuc tren 1M OK: $&#36;{g5UsdPer1MOk.toFixed(2)}/1M OK&#96;);
    console.log('  Ket qua: TRUOT (cat Vung Do trong re hon tren bang tinh nhung sap SLI va doi gia $/1M OK)');
    console.log('');
    console.log('&gt;&gt;&gt; TONG KET KIEM DUYET BAN KHOI DAU: 0/5 cong DAT — CHUA DU CHUAN KE HOACH NANG LUC &amp; FINOPS &lt;&lt;&lt;');
  } finally {
    for (const fn of closers) await fn().catch(() =&gt; {});
    redis.disconnect();
    await redisSrv.tat();
  }
}

main().catch((e) =&gt; {
  console.error(e);
  process.exit(1);
});</code></pre>

<p>Chạy nguyên văn bản khởi đầu (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, một lần chạy — độ trễ và số timeout trên máy bạn sẽ chênh nhẹ):</p>
<pre><code class="language-bash">node chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs</code></pre>
<div class="out">=== LAB 2 — MA KHOI DAU (BAN CHUA SUA, CO 5 LO HONG CHUONG 2) ===
May do: darwin arm64, Node v26.8.1, Redis 8.2.2

[Cong 1 — Du bao tai, loc nhieu log &amp; Dinh cua dinh 10 giay (Bai 2.1)]
  Log chua loc: 11700 dong (tron /healthz &amp; bot) | Dinh gio ao: 03h=2805 req (0.78 req/s)
  Ti trong Write gop ca ngay: 12.1% | Du bao 1 so don le (YoY 1.30x): 1.01 req/s (khong co dai 3 kich ban)
  Ket qua: TRUOT (tron nhieu bot/healthz, dung dinh gio che giau dinh 10s &amp; Write%, thieu 3 kich ban)

[Cong 2 — Nang luc 1 node, Dinh luat Little &amp; Failover N+1 tren HTTP that (Bai 2.2)]
  Chon 2 node theo Max RPS (125/s, 0% headroom, khong N+1) cho tai Ke hoach 220 req/s (GET) | Little SAI (dung p99): L=26.4
  Mat Node #2 luc t=1.1s (con 1 node &lt;=125/s chiu 220 req/s): OK=37/275 (SLI 13.5%) | TimeO=238 | p99=222.0 ms
  Ket qua: TRUOT (SLI sau mat 1 node &lt; 99%, p99 vo tran 120ms, khong co N+1 va tinh sai Little)

[Cong 3 — Cau chi DB, Chong dao dong &amp; Pre-scale + Redis 8.2.2 (Bai 2.3)]
  Cau chi DB: dat maxInstances=30 =&gt; 360 ket noi &gt; tran an toan 85 | Flapping 16p (cd=0): 14 lan
  Gio G (1 node ~136/s &lt; 220 req/s, CPU_sim=28% gia dinh &lt; 70%, Redis LANH): OK=6/440 (SLI 1.4%) | TimeO=434 | p99=222.2 ms | Redis MISS=7
  Ket qua: TRUOT (no max_connections, flapping, thieu nang luc do CPU_sim mu + cache lanh)

[Cong 4 — Hoa don an (zlib), $/1k MAU &amp; Canh bao FinOps (Bai 2.4)]
  Payload 40 phong chua nen (do that): 8.87 KB (gzip that giam xuong 0.48 KB nhung CHUA bat)
  Hoa don minh hoa (gia dinh): $1120.50 (5 khoan an $548.20 = 48.9%) | Thieu nhan (gia dinh): 33.3%
  Troi chi phi T04-&gt;T05: $27.10 -&gt; $32.25/1k MAU (+19.0%, KHONG co co bao) | Canh bao tinh 80%: bao Ngay 17 (tre 5 ngay, dot oan $216.00)
  Ket qua: TRUOT (5 khoan an chua don, thieu 4 nhan, bo lot cost drift va canh bao tre 5 ngay)

[Cong 5 — Cat chi phi NHAM (Vung Do: 1 node, bo Standby/PITR, tat Redis &amp; gzip) (2.2+2.3+2.4)]
  Tai mo 220 req/s (GET): OK=39/440 (SLI 8.9%) | TimeO=401 | p99=221.7 ms | Egress=345.8 KB
  Hoa don tren giay (re hon $572.30): $399.90/thang (cat N+1, Standby/PITR &amp; Redis) | Gia thuc tren 1M OK: $31.65/1M OK
  Ket qua: TRUOT (cat Vung Do trong re hon tren bang tinh nhung sap SLI va doi gia $/1M OK)

&gt;&gt;&gt; TONG KET KIEM DUYET BAN KHOI DAU: 0/5 cong DAT — CHUA DU CHUAN KE HOACH NANG LUC &amp; FINOPS &lt;&lt;&lt;</div>

<p>Hãy đọc liền 5 kết quả trượt trên — đây chính là cách các đội vận hành tự che mắt mình trước ngày cao điểm: Cổng 1 tưởng giờ đông nhất là <strong>03h sáng</strong> (<code>0,78 req/s</code>) chỉ vì 2.500 bot quét đè bẹp lưu lượng thật, che khuất hoàn toàn cơn sóng thần mở cổng <strong>135,2 req/s</strong> trong 10 giây cùng tỉ trọng ghi <code>53,7%</code> Write; Cổng 2 chỉ cỡ hoá 2 node theo Max RPS sát trần (<code>125/s</code>) cho tải Kế hoạch <code>220 req/s</code>, nên khi Node #2 chết lúc <code>t = 1,1 s</code> thì 1 node còn lại (<code>&lt;= 125 req/s</code>) sập SLI xuống còn <strong>13,5%</strong> với 238 timeout; Cổng 3 cho phép autoscale mở tới <code>360</code> kết nối vượt trần <code>85</code> kết nối DB, nhảy bậc bật–tắt <strong>14 lần</strong> trong 16 phút, và sập còn <strong>1,4% SLI</strong> (434 timeout!) lúc 08:00:00 — ở đây <strong><code>CPU_sim=28%</code> là giả định mô phỏng</strong> cho hiện tượng CPU mù ở API nặng I/O (khiến autoscaler theo CPU không bật thêm máy), còn <strong>nguyên nhân chính làm SLI sập là thiếu năng lực</strong> (<code>1 node × 3 khe / 22 ms ≈ 136 req/s &lt; 220 req/s</code>, kể cả khi cache nóng!), và cache Redis lạnh (<code>130 ms</code>) làm hàng đợi nặng thêm; Cổng 4 mô hình hoá <code>$548,20/tháng</code> (48,9%) lãng phí ẩn và phát hiện rò tiền Ngày 12 trễ tới 5 ngày; còn cú cắt Vùng Đỏ (<code>$399,90/tháng</code> — thật sự rẻ hơn <code>$172,40</code> trên bảng tính so với <code>$572,30</code>!) đánh sập SLI xuống <strong>8,9%</strong> và đẩy giá thực trên mỗi 1 triệu request thành công vọt lên <strong>$31,65</strong>!</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Dự báo từ trung bình giờ, dự báo xong bỏ không dùng, và lắp <code>p99</code> vào Định luật Little.</strong> Đem cơn bão mở cổng 10 giây chia đều cho 3.600 giây của cả tiếng làm <code>135,2 req/s</code> bị bóp nhỏ xuống còn <code>0,62 req/s</code> — đánh giá thiếu hơn <strong>200 lần</strong>! Tệ hơn, tính ra Kế hoạch <code>219,7 req/s</code> ở Cổng 1 rồi lại đi cỡ máy và bắn tải ở mức nhỏ hơn (ví dụ 150 req/s) sẽ khiến cụm thiếu máy ngay sáng mở cổng. Còn khi dùng Định luật Little (<code>L = λ × W</code>), thay <code>p99</code> (<code>120 ms ⇒ L = 26,4</code>) vào chỗ độ trễ trung bình <code>W_avg</code> (<code>33,1 ms ⇒ L = 7,29</code>) là sai điều kiện toán học của định luật — luôn dùng <code>W_avg</code> cho trạng thái ổn định, rồi cộng riêng phần headroom cho các đợt bùng phát ngắn.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tăng máy trước mà quên làm nóng Redis, hoặc cắt dự phòng Vùng Đỏ vì trông rẻ hơn trên bảng tính.</strong> Kể cả khi đã tăng trước 5 node lúc 08:00:00, để Redis lạnh vẫn gây ra bầy request cùng trượt cache chọc DB chậm <code>130 ms</code> ngay giây mở cổng (hãy thử <code>WARM_REDIS=0</code> ở Thử thách 1 để thấy <code>p99</code> nhảy lên <code>132,1 ms</code> với 15 lần MISS!). Tương tự, xoá dự phòng <code>N+1</code>, bỏ DB Standby/PITR và tắt Redis thật sự hạ hoá đơn trên giấy từ <code>$572,30</code> xuống <strong><code>$399,90/tháng</code></strong> (rẻ hơn <code>30,1%</code> trên bảng tính ngây thơ!), nhưng dưới tải đỉnh <code>220 req/s</code> có hơn 91% người dùng bị timeout — đẩy chi phí đơn vị thực tế vọt lên <strong><code>$31,65/1M OK</code></strong> thay vì chỉ <strong><code>$4,01/1M OK</code></strong> khi tối ưu đúng Vùng Xanh.</p>
</div>

<h3>4. Gợi ý theo 3 bậc (mở từng bậc một)</h3>
<p>Chép <code>01-khoi-dau-chuong-2-hong.mjs</code> sang tệp làm việc riêng của bạn và tự tay vá lần lượt Cổng 1 → 5 trước khi mở lời giải tham khảo.</p>

<div class="callout warn">
  <h4>Gợi ý Bậc 1 — Hướng đi (cơ chế nào chữa đúng cổng nào)</h4>
  <ul>
    <li><strong>Cổng 1:</strong> Lọc bỏ <code>r.route === '/healthz' || r.bot</code> trước tiên; gom các sự kiện còn lại vào từng cửa sổ 10 giây (<code>Math.floor(r.sec / 10)</code>) đếm cả tổng lẫn số lệnh <code>POST</code>; nhân đỉnh 10 giây với <code>YoY = 1,30</code> rồi in đủ 3 kịch bản Cơ sở (<code>175,8</code>), Kế hoạch (<code>219,7</code>) và Bão (<code>281,2 req/s</code>).</li>
    <li><strong>Cổng 2:</strong> Đưa thẳng Kế hoạch (<code>219,7 req/s</code>) vào cỡ hoá: <code>effPerNode = 85 * (1 - 0.35) = 55,25</code>, <code>N = Math.ceil(219.7 / 55.25) = 4</code>, rồi dựng đủ <code>N+1 = 5</code> cổng backend dưới tải mở <code>220 req/s</code>. Tính Định luật Little bằng <code>g2AvgMs / 1000</code> (không dùng <code>0.120</code>).</li>
    <li><strong>Cổng 3:</strong> Tính <code>maxByDb = Math.floor(85 / 12) = 7</code> và <code>maxByBudget = Math.floor(60 / (0.08 * 24)) = 31</code>, rồi chốt <code>safeMax = Math.min(maxByDb, maxByBudget) = 7</code>. Thêm bộ đếm <code>cooldown = 3</code> và nới hai ngưỡng <code>u &gt;= 75</code> / <code>u &lt;= 45</code>. Với cú nhảy bậc <code>220 req/s</code> giờ G, bật sẵn <strong>5 node</strong> (khớp Kế hoạch <code>N+1</code> của Cổng 2) và nạp sẵn cả 5 khoá Redis (<code>labflow:rooms:v2:campus:0..4</code>) trước khi phát tải.</li>
    <li><strong>Cổng 4:</strong> Giữ nguyên phép đo thật <code>zlib.gzipSync</code>, cộng đủ 5 khoản hoá đơn ẩn theo Bài 2.4 (<code>$548,20</code>) trên nền sạch (<code>$572,30</code>), thêm kiểm tra trung vị 7 ngày được chặn bằng <code>dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay</code> (nhớ <code>dailyHistory.push(spend)</code> mỗi ngày!), đặt mục tiêu 4/4 nhãn và bật cờ cảnh báo khi <code>$/1k MAU</code> tăng quá <code>+10%</code>.</li>
    <li><strong>Cổng 5:</strong> Giữ hoá đơn Vùng Xanh sạch (<code>$572,30/tháng</code>, khớp Cổng 4) với 2 node app (<code>N+1</code> cho route đọc cache), lưu trực tiếp <code>gzipBuf</code> vào Redis bằng <code>redis.setBuffer</code>, đọc ra bằng <code>redis.getBuffer</code> kèm header <code>Content-Encoding: gzip</code>, rồi chạy thêm Lượt 2 tắt Node #2 trước khi bắn tải để chứng minh <code>N+1</code> giữ <code>100,0%</code> SLI khi Redis sống &amp; nóng.</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Gợi ý Bậc 2 — Chi tiết biên rất dễ sót</h4>
  <ul>
    <li><strong>Biên cửa sổ Cổng 1:</strong> Lấy <code>peak10sEntry.total / 10</code> để ra RPS của cửa sổ 10 giây đông nhất; phải tính <code>Write%</code> <em>ngay bên trong cửa sổ 10 giây đỉnh đó</em> (<code>peak10sEntry.write / peak10sEntry.total</code>), không tính gộp cả 24 giờ, vì tỉ trọng ghi nhảy vọt từ ~10% giờ thường lên tới <strong>53,7%</strong> đúng lúc 08:00:00 mở cổng!</li>
    <li><strong>Cửa sổ đo sau failover Cổng 2 &amp; phạm vi chỉ GET:</strong> Khi giết Node #5 tại <code>t = 1100 ms</code>, lọc đo các request bắn từ <code>relMs &gt;= 1150</code> để đánh giá sạch 4 node sống sót (<code>64,7%</code> đầu gối) mà không lẫn socket reset đúng mili-giây ngắt. Nhớ rằng máy phát tải chỉ bắn <code>GET /api/rooms</code> — trên production phải thử tải riêng phần ghi <code>53,7%</code> trên PostgreSQL.</li>
    <li><strong>Nhắc lịch hạ máy ở Cổng 3:</strong> Tăng trước lên 5 node cho sáng mở đăng ký mà quên lên lịch hạ về 2 node nền lúc <code>T+60m</code> sẽ âm thầm đội tiền compute suốt 29 ngày còn lại (Khoản ẩn số 4 của Bài 2.4!). Luôn gắn cặp <em>tăng trước + lịch hạ máy</em>.</li>
    <li><strong>Lỗi ghi đè <code>anomalyDay</code> ở Cổng 4:</strong> Trong vòng lặp 30 ngày, bắt buộc phải kiểm <code>if (dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay)</code> và gọi <code>dailyHistory.push(spend)</code> cuối mỗi vòng — thiếu <code>!anomalyDay</code> thì khi dự báo tháng vượt 115%, <code>anomalyDay</code> sẽ bị ghi đè liên tục tới ngày 30 làm Cổng 4 trượt!</li>
    <li><strong>Buffer nhị phân Redis &amp; giới hạn <code>N+1</code> 2 node ở Cổng 5:</strong> Phải dùng <code>redis.setBuffer</code> / <code>redis.getBuffer</code> (không dùng <code>get</code>/<code>set</code> dạng chuỗi) để byte nhị phân gzip không bị hỏng do giải mã UTF-8. Và luôn nhớ vì sao 2 node đủ ở Cổng 5 trong khi Cổng 2 cần 5 node: đọc buffer Redis chỉ mất <code>~1 ms</code> so với <code>32 ms</code> ở Cổng 2 — nếu Redis chết và phải đọc DB <code>28 ms</code> (<code>≈ 107 req/s/node</code>), 1 node còn lại không đủ cho <code>220 req/s</code>.</li>
  </ul>
</div>

<div class="callout ok">
  <h4>Gợi ý Bậc 3 — Khung mã gần lời giải cho Cổng 1, 2, 3 và 4</h4>
  <pre><code class="language-javascript">// Cong 1: Loc nhieu -&gt; Dinh 10 giay (Peak-of-Peak) + ti trong Write% + 3 kich ban YoY
const filtered = rawLines.filter((r) =&gt; r.route !== '/healthz' &amp;&amp; !r.bot);
const win10s = new Map();
for (const r of filtered) {
  const k = Math.floor(r.sec / 10);
  const cur = win10s.get(k) || { total: 0, write: 0 };
  cur.total++;
  if (r.method === 'POST') cur.write++;
  win10s.set(k, cur);
}

// Cong 2 &amp; 3: Co hoa truc tiep theo Ke hoach (219.7 req/s), khoa cau chi kep &amp; lam nong 5 khoa Redis
const effPerNode = 85 * (1 - 35 / 100); // 55.25 req/s
const nPlusOne = Math.ceil(planForecast / effPerNode) + 1; // ceil(219.7/55.25) + 1 = 5 node
const safeMaxInst = Math.min(Math.floor((100 - 3 - 12) / 12), Math.floor(60 / (0.08 * 24))); // min(7, 31) = 7
for (let k = 0; k &lt; 5; k++) {
  await redis.set(&#96;labflow:rooms:v2:campus:&#36;{k}&#96;, rawJsonPayload, 'EX', 300);
}

// Cong 4: Canh bao bat thuong theo ngay (chan dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay, roi push!)
for (let d = 1; d &lt;= 30; d++) {
  const spend = d &gt;= 12 ? 24 * 2.8 : 24;
  cum += spend;
  if (!staticDay &amp;&amp; cum &gt;= budget * 0.8) staticDay = d;
  if (dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay) {
    const med7 = median(dailyHistory.slice(-7));
    const forecastMonth = (cum / d) * 30;
    if ((spend &gt;= med7 * 1.75 &amp;&amp; spend &gt;= 20) || forecastMonth &gt; budget * 1.15) {
      anomalyDay = d;
    }
  }
  dailyHistory.push(spend);
}</code></pre>
</div>

<h3>5. Rubric chấm bài (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Yêu cầu đạt (kiểm được)</th><th>Lỗi hay bị trừ điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cổng 1: Dự báo sạch &amp; Đỉnh 10 giây</strong></td><td>1,5</td><td>Loại đúng <code>2.880 /healthz</code> + <code>2.500</code> bot (<code>6.320</code> hữu cơ), tìm ra đỉnh <code>08h</code> &amp; đỉnh 10 giây <code>135,2 req/s</code> (<code>53,7%</code> Write), xuất 3 kịch bản YoY <code>1,30×</code> (<code>175,8 / 219,7 / 281,2 req/s</code>)</td><td>Quên lọc bot hoặc chỉ báo trung bình giờ (-1,0)</td></tr>
    <tr><td><strong>Cổng 2: Đầu gối SLO (Kế hoạch 219,7), Little &amp; N+1</strong></td><td>2,0</td><td>Cỡ hoá trực tiếp theo Kế hoạch <code>219,7 req/s</code> từ Đầu gối (<code>85/s</code>) + <code>35%</code> headroom ⇒ <code>N = 4</code>, <strong><code>N+1 = 5</code> node</strong> (Bão <code>281,2 ⇒ 7</code>), dùng <code>W_avg</code> trong Little (<code>L ≈ 7,29</code>), sống sót khi giết nóng Node #5 ở <code>220 req/s</code> (GET) với <code>SLI &gt;= 99,0%</code>, <code>0</code> timeout, <code>p99 &lt;= 120 ms</code></td><td>Bỏ quên dự báo Cổng 1 (cỡ cho 150 thay vì 219,7), dùng Max RPS hoặc lắp <code>p99</code> vào Little (-1,0)</td></tr>
    <tr><td><strong>Cổng 3: Cầu chì kép, chống flap &amp; Pre-warm Redis</strong></td><td>1,5</td><td>Khoá <code>safeMax = min(7, 31) = 7</code> (<code>84/85</code> kết nối DB), hạ flapping còn <code>&lt;= 2</code> lần bằng Hysteresis+Cooldown, pre-scale <strong>5 node</strong> + làm nóng 5 khoá Redis ở <code>220 req/s</code> (<code>SLI = 100,0%</code>, <code>0</code> MISS, <code>p99 &lt;= 80 ms</code>, có lịch hạ máy)</td><td>Vượt trần kết nối DB hoặc tăng máy mà để Redis lạnh (-1,0)</td></tr>
    <tr><td><strong>Cổng 4: Hoá đơn ẩn (zlib), $/1k MAU &amp; FinOps</strong></td><td>1,5</td><td>Đo thật gzip (<code>8,87 → 0,48 KB, -94,6%</code>), tách đúng 5 khoản ẩn Bài 2.4 (<code>$548,20</code> ⇒ <code>$572,30</code>, <code>-48,9%</code>), mục tiêu <code>0%</code> thiếu nhãn, bắt <code>+19,0%</code> trôi <code>$/1k MAU</code>, báo động rò tiền Ngày 12 ngay Ngày 12 (sớm hơn <code>5</code> ngày, cứu <code>$216</code>)</td><td>Quên chặn <code>!anomalyDay</code> / <code>dailyHistory.length &gt;= 7</code> hoặc chỉ dùng cảnh báo tĩnh 80% (-1,0)</td></tr>
    <tr><td><strong>Cổng 5: Chứng minh Vùng Xanh (<code>$572,30</code>) vs. Đỏ (<code>$399,90</code>)</strong></td><td>1,5</td><td>Nhất quán hoá đơn Cổng 4: chứng minh cắt Đỏ (<code>$399,90</code>) làm SLI sập còn <code>8,9%</code> (<code>$31,65/1M OK</code>), còn Vùng Xanh (<code>$572,30</code>, 2 node <code>N+1</code> đọc cache + Redis gzip) đạt <code>SLI = 100,0%</code>, <code>p99 &lt;= 35 ms</code>, <code>$4,01/1M OK</code> và Lượt 2 failover giữ <code>SLI = 100,0%</code> (khi Redis nóng)</td><td>Số tiền lệch với Cổng 4 hoặc cắt <code>N+1</code>/Standby/Redis (-1,0)</td></tr>
    <tr><td><strong>Hồ sơ Mốc dự án 2 (Năng lực &amp; FinOps)</strong></td><td>2,0</td><td>Chỉnh <code>03-moc-du-an-2-kiem-duyet.mjs</code> theo đề tài đã đăng ký đạt <code>&gt;= 8/10</code> (mục tiêu <code>10/10</code>), đảm bảo <code>nodesPlanned &gt;= ceil(planRps/eff)+1</code> kèm bằng chứng chạy máy &amp; bảng Xanh/Đỏ</td><td>Chép nguyên số LabFlow hoặc <code>nodesPlanned</code> không khớp <code>planRps</code> (-1,0)</td></tr>
  </tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chứng nhận năng lực trước sự kiện lớn (Pre-Event Capacity Certification):</strong> Trước mỗi mùa cao điểm (11/11, mở đăng ký học kỳ, ra mắt sản phẩm lớn), đội SRE tổ chức phiên rà soát năng lực ghép chung dự báo tăng trưởng của Product, log đỉnh 10 giây đã lọc nhiễu (tách rõ Đọc/Ghi), số đo Đầu gối SLO của một node, và kịch bản tăng máy/làm nóng cache — chốt trước vài ngày đến vài tuần để kịp xin nâng hạn mức cloud nếu cần.</li>
  <li><strong>Cầu chì DB và ngân sách viết thẳng trong mã hạ tầng (IaC):</strong> Các công ty lớn không bao giờ cho dev gõ tuỳ tiện <code>maxReplicas: 50</code> trong Terraform hay Kubernetes HPA mà không có bước CI kiểm tra chéo với trần <code>max_connections</code> của PostgreSQL (hoặc giới hạn pool server/client của PgBouncer) và trần chi tiêu 24 giờ.</li>
  <li><strong>Kinh tế đơn vị + Góc kẻ xấu (EDoS / Denial-of-Wallet &amp; đầu độc log dự báo):</strong> Đội FinOps đặt chỉ số <code>$/1k MAU</code> hoặc <code>$/1k Đơn hàng</code> ngay cạnh bảng SLO để phát hiện sớm mọi lần trôi chi phí ngầm, đồng thời bắt buộc gắn đủ 4 nhãn trên CI/CD. Luôn cảnh giác trước hai đòn tấn công nhắm vào năng lực và ví tiền: (1) <strong>EDoS (tấn công đốt ví — Economic Denial of Sustainability / Denial-of-Wallet)</strong> khi bot bắn lưu lượng vào endpoint nặng không cache để ép autoscaler bật hàng chục máy đốt sạch ngân sách, và (2) <strong>đầu độc dữ liệu dự báo</strong> khi đợt bot quét không bị chặn làm méo log lịch sử khiến đội tốn tiền chuẩn bị sai giờ — phòng bằng giới hạn tốc độ ở biên (edge rate limit), khoá chặt trần <code>maxInstances</code>, làm nóng cache, và tách riêng lưu lượng bot khỏi đường nền hữu cơ (sẽ học kỹ cơ chế phòng thủ biên ở <a href="/courses/ddos-protection">DDoS Protection</a>).</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> Đang là <code>08:03</code> sáng ngày mở đăng ký FPTU. Cơn bùng phát 10 giây vọt gấp <code>2×</code> kịch bản Kế hoạch, cảnh báo bất thường FinOps báo động vì bot đang bắn dồn dập vào route tìm kiếm không cache, 1 trong 5 node app đã pre-scale vừa chết vì OOM, và một đồng đội đề xuất “sửa tay <code>maxInstances = 25</code> ngay cho đủ máy”.</p>
<ol>
  <li><strong>Chặn ngay lệnh nâng quá cầu chì DB (0–30 giây):</strong> Tuyệt đối không tăng <code>maxInstances</code> vượt trần kết nối PostgreSQL (<code>safeMax = 7</code> khi chưa có PgBouncer) — bật 25 node đâm thẳng vào <code>max_connections = 100</code> sẽ gây <code>FATAL: sorry, too many clients already</code> và kéo chết cả những node đang khoẻ!</li>
  <li><strong>Chặt lưu lượng bot ngay ở biên trước (30–90 giây):</strong> Bật giới hạn tốc độ chặt / thử thách bot ở biên Cloudflare để bot ngừng chiếm khe xử lý và ngừng đốt tiền EDoS; tách luồng đặt phòng lõi khỏi route tìm kiếm nặng không cache.</li>
  <li><strong>Làm nóng khoá Redis TRƯỚC KHI thêm máy thay thế (1–3 phút):</strong> Kiểm tra 4 node <code>N+1</code> còn sống vẫn trả <code>GET /api/rooms</code> mượt từ cache; nếu khoá của một campus vừa hết hạn hoặc bị đẩy ra, chạy lệnh làm nóng Redis trước để node mới lên không nã đợt cache miss <code>130 ms</code> vào PostgreSQL.</li>
  <li><strong>Thay node chết trong trần an toàn &amp; bỏ bớt tải phụ (3–6 phút):</strong> Bật node thay thế và chỉ nâng tối đa tới <code>safeMax</code> (tối đa <code>7</code> node — bằng cỡ Bão <code>N+1</code>). Nếu tải hữu cơ 10 giây vẫn vượt kịch bản Bão, chủ động bỏ bớt tải không cốt lõi (trả <code>503</code> sớm) thay vì để hàng đợi phình gây timeout hàng loạt (xem chi tiết ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>).</li>
  <li><strong>Chạy lịch hạ máy &amp; đối chiếu Dự báo với Thực tế (sau cao điểm):</strong> Khi tải dịu xuống, thực thi lịch hạ máy để node tạm không nằm ăn tiền 29 ngày; trong 48 giờ sau sự kiện, ghi lại số đo Đỉnh 10 giây thật, Write% và <code>$/1M OK</code> đối chiếu với Mốc dự án 2, đồng thời giữ nguyên mọi lá chắn Vùng Đỏ (<code>N+1</code>, standby DB, sao lưu).</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher: “Vì sao access log chưa lọc của đội báo 03:00 sáng là giờ cao điểm ở mức <code>0,78 req/s</code>, vậy mà server lại sập lúc 08:00:00?”</strong><br>
    <em>Câu trả lời mẫu:</em> Hai sai lệch chồng lên nhau. Thứ nhất, không lọc <code>2.880</code> dòng <code>/healthz</code> và <code>2.500</code> bot quét lúc 03:00 làm 03h thành đỉnh giờ ảo. Thứ hai, lấy trung bình của cả 3.600 giây giờ 08h làm bẹp dí cơn sóng 10 giây thật <strong>135,2 req/s</strong> xuống còn <code>0,62 req/s</code> (thiếu <code>218,2×</code> ở tập log mẫu này) và giấu luôn việc tỉ trọng ghi Write vọt lên <code>53,7%</code>.<br>
    <em>Câu hỏi đào sâu “vì sao”:</em> Vì sao ta vẫn nên theo dõi log bot ở một luồng riêng thay vì xoá sạch không lưu? (Vì bot không dùng để dự báo tải hữu cơ, nhưng nó vẫn tiêu tốn băng thông biên, WAF, rate limit và có thể gây hoá đơn EDoS.)<br>
    <em>Lỗi hay gặp:</em> Cỡ hoá máy chủ từ QPS trung bình ngày hoặc trung bình giờ mà không kiểm tra cửa sổ 10 giây.</li>
  <li><strong>1–2 năm: “Tại sao không nên cỡ hoá API Node.js bằng Max RPS trước khi treo và chỉ để tự co giãn theo <code>CPU &gt;= 70%</code>?”</strong><br>
    <em>Câu trả lời mẫu:</em> Khi tiến gần Max RPS, độ trễ hàng đợi (<code>∝ ρ / (1 − ρ)</code>) dựng đứng làm <code>p99</code> vỡ SLO từ lâu trước khi máy treo — phải cỡ hoá từ mốc <strong>Đầu gối SLO</strong> (<code>85 req/s</code> ở Lab 2) cộng headroom và <code>N+1</code> (cho ra 5 node với Kế hoạch <code>219,7 req/s</code>). Đồng thời, API Node.js nặng I/O chờ PostgreSQL/Redis có thể cạn sạch khe đồng thời trong khi CPU vẫn thấp (ở bản khởi đầu Cổng 3, <code>CPU_sim=28%</code> là giả định mô phỏng minh hoạ vì sao autoscale theo CPU kẹt ở 1 node; nguyên nhân chính làm SLI sập còn <code>1,4%</code> là thiếu năng lực — <code>1 node × 3 khe / 22 ms ≈ 136 req/s &lt; 220 req/s</code> kể cả khi cache nóng — còn cache Redis lạnh <code>130 ms</code> làm tình hình nặng thêm). Phải co giãn theo số request đang xử lý (in-flight), độ dài hàng đợi hoặc <code>p99</code> — và tăng máy + làm nóng cache trước sự kiện có lịch.<br>
    <em>Câu hỏi đào sâu “vì sao”:</em> Nếu lắp <code>p99</code> thay cho <code>W_avg</code> vào Định luật Little thì sai ở đâu? (Định luật Little <code>L = λ × W</code> chỉ đúng cho giá trị trung bình dài hạn; thay <code>p99</code> sẽ làm phồng sai số kết nối trung bình và phá vỡ đẳng thức.)<br>
    <em>Lỗi hay gặp:</em> Thấy CPU thấp liền kết luận backend Node.js còn dư nhiều sức tải.</li>
  <li><strong>Mid-level: “Đội muốn đặt Kubernetes HPA <code>maxReplicas: 30</code> cho ‘yên tâm’ ngày flash sale. Phép tính duy nhất nào giúp chặn một sự cố sập toàn cụm?”</strong><br>
    <em>Câu trả lời mẫu:</em> Tính <strong>cầu chì kết nối cơ sở dữ liệu</strong>: <code>max_by_db = floor((max_connections − superuser_reserved − admin_jobs) / pool_per_node)</code>. Với <code>100</code> kết nối tối đa, trừ <code>3</code> cho superuser và <code>12</code> cho admin/job, mỗi node mở pool <code>12</code> thì <code>safeMax = 7</code> node (<code>84/85</code> kết nối — đủ đón Bão <code>N+1 = 7</code>). Cho lên 30 node sẽ đòi <code>360</code> kết nối, gây lỗi <code>sorry, too many clients already</code> đánh gục luôn cả các node đang khoẻ — muốn vượt 7 node phải đặt PgBouncer chế độ transaction pooling (chặn kết nối tới PostgreSQL bằng <code>default_pool_size</code>/<code>max_db_connections &lt;= 85</code>, kiểm <code>số node × pool app &lt;= max_client_conn</code>, rồi đo thời gian chờ pool), và vẫn phải khoá thêm cầu chì ngân sách 24 giờ.<br>
    <em>Câu hỏi đào sâu “vì sao”:</em> Vì sao cần thêm độ trễ ngưỡng (Hysteresis) và thời gian nguội (Cooldown) 3 phút? (Để chặn hiện tượng dao động bật–tắt liên tục khi tải nhấp nhô quanh ngưỡng — ở Lab 2 cách này hạ số lần nhảy máy trong 16 phút từ 14 xuống còn 2.)<br>
    <em>Lỗi hay gặp:</em> Đặt <code>maxReplicas</code> thật cao cho yên tâm mà quên kiểm trần kết nối PostgreSQL và trần tiền khi bị EDoS.</li>
  <li><strong>3+ năm (Senior): “Ban giám đốc yêu cầu giảm 40% chi phí cloud quý tới mà không được giảm SLO 99,9%. Bạn quyết định cắt ở đâu và chứng minh kết quả bằng gì?”</strong><br>
    <em>Câu trả lời mẫu:</em> Phân mọi hạng mục vào <strong>Vùng Xanh</strong> (đúng 5 khoản hoá đơn ẩn của Bài 2.4: Egress/Cross-AZ gzip &amp; R2, nạp log <code>DEBUG</code>/<code>/healthz</code>, snapshot/đĩa mồ côi đã xác minh, read replica thừa &amp; quên hạ pre-scale, và non-prod staging bật 24/7) so với <strong>Vùng Đỏ</strong> (cấm cắt: dự phòng <code>N+1</code>, standby DB, sao lưu PITR, giám sát SLO). Theo dõi <strong>kinh tế đơn vị</strong> (<code>$/1k MAU</code> và <code>$/1M OK</code>) song hành cùng SLO và thử failover dưới tải thật — ở Cổng 4–5 Lab 2, dọn 5 khoản ẩn hạ hoá đơn minh hoạ <code>48,9%</code> (<code>$1.120,50 → $572,30</code>), còn cắt sâu hơn vào Vùng Đỏ (<code>$399,90/th</code> — rẻ hơn <code>$172,40</code> trên bảng tính!) làm SLI sập còn <code>8,9%</code> và đội giá thực lên <strong><code>$31,65/1M OK</code></strong> so với <strong><code>$4,01/1M OK</code></strong> ở Vùng Xanh.<br>
    <em>Câu hỏi đào sâu “vì sao”:</em> Vì sao cảnh báo bất thường theo ngày có sàn USD (ví dụ <code>&gt;= 1,75× trung_vi_7_ngay</code> và <code>&gt;= $20/ngày</code>) vượt trội ngưỡng tĩnh 80% ngân sách tháng? (Ngưỡng tĩnh tháng chỉ kêu sau khi đã đốt gần hết ngân sách — ở Lab 2 trễ 5 ngày, mất oan <code>$216</code> — còn cảnh báo bất thường bắt lỗi vòng lặp ngay trong ngày, và sàn USD chặn báo động giả ở tài khoản nhỏ.)<br>
    <em>Lỗi hay gặp:</em> Cắt sao lưu, standby DB hoặc node dự phòng <code>N+1</code> chỉ vì nhìn ngày thường thấy chúng “nằm chơi”.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu sau khi bạn đã tự vá và chạy thử tệp của mình. Dưới đây là toàn bộ tệp lời giải chạy đầy đủ <code>chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs</code> (cổng <code>19811–19826</code>), cỡ hoá đồng bộ theo dự báo Kế hoạch Cổng 1 (<code>219,7 req/s</code> ⇒ <code>5</code> node, tải thử <code>220 req/s</code>) và bảng hoá đơn <code>$572,30</code> của Cổng 4:</p>

<pre><code class="language-javascript">// chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs
// LOI GIAI THAM KHAO — da va du 5 cong Nang luc &amp; Chi phi cua Chuong 2 (co hoa dong bo theo du bao Ke hoach 219.7 req/s).
// Can cong-cu/redis-tam.mjs (tu Bai 0.1), redis-server tren may va goi ioredis (npm i ioredis).
// Thu pha cong bang bien moi truong:
//   CLUSTER_NODES=2 WARM_REDIS=0 CUT_RED_ZONE=1 node chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { Worker } from 'node:worker_threads';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const INCLUDE_NOISE = process.env.INCLUDE_NOISE === '1';
const CLUSTER_NODES = Number(process.env.CLUSTER_NODES || 5); // Ke hoach 219.7/55.25 =&gt; N=4, N+1=5 node (dat 2 de pha!)
const WARM_REDIS = process.env.WARM_REDIS !== '0';
const ANOMALY_MULT = Number(process.env.ANOMALY_MULT || 1.75);
const CUT_RED_ZONE = process.env.CUT_RED_ZONE === '1';

const LB_PORT_G2 = 19811;
const NODE_PORTS_G2 = [19812, 19813, 19814, 19815, 19816].slice(0, Math.max(1, Math.min(5, CLUSTER_NODES)));
const LB_PORT_G3 = 19817;
const NODE_PORTS_G3 = [19818, 19819, 19820, 19821, 19822]; // Pre-scale 5 node khop Ke hoach N+1
const LB_PORT_G5 = 19823;
const NODE_PORTS_G5 = CUT_RED_ZONE ? [19824] : [19824, 19825]; // 2 node N+1 cho route doc cache Redis (~1ms)
const REDIS_PORT = 19826;

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT 25s — tu dong thoat!');
  process.exit(1);
}, 25000);
guard.unref();

const workDir = path.dirname(new URL(import.meta.url).pathname);
const eventsLogPath = path.join(workDir, 'labflow-c2-events.jsonl');

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  const idx = Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1);
  return s[idx];
}

function median(arr) {
  const s = [...arr].sort((a, b) =&gt; a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function ensureEventsLog(filePath) {
  if (fs.existsSync(filePath)) return;
  const lines = [];
  for (let t = 0; t &lt; 86400; t += 30) {
    lines.push(JSON.stringify({ sec: t, route: '/healthz', method: 'GET', status: 200, bot: false }));
  }
  for (let i = 0; i &lt; 2500; i++) {
    const sec = 10800 + (i % 900);
    const route = i % 2 === 0 ? '/.env' : '/wp-login.php';
    lines.push(JSON.stringify({ sec, route, method: 'GET', status: 404, bot: true }));
  }
  for (let i = 0; i &lt; 4420; i++) {
    const h = i % 24;
    const baseHour = h &gt;= 8 &amp;&amp; h &lt;= 17 ? h : (8 + (i % 10));
    const sec = (i % 3 === 0 ? h : baseHour) * 3600 + ((i * 37) % 3600);
    const isWrite = i % 10 === 0;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  for (let i = 0; i &lt; 1350; i++) {
    const sec = 28800 + (i % 10);
    const isWrite = (i % 100) &lt; 52;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  for (let i = 0; i &lt; 550; i++) {
    const sec = 28810 + (i % 50);
    const isWrite = (i % 100) &lt; 42;
    lines.push(JSON.stringify({
      sec,
      route: isWrite ? '/api/bookings' : '/api/rooms',
      method: isWrite ? 'POST' : 'GET',
      status: isWrite ? 201 : 200,
      bot: false,
    }));
  }
  fs.writeFileSync(filePath, lines.join('&#92;n') + '&#92;n', 'utf8');
}

function buildRoomsPayload() {
  const rooms = [];
  for (let i = 1; i &lt;= 40; i++) {
    rooms.push({
      id: &#96;LAB-&#36;{String(i).padStart(3, '0')}&#96;,
      building: i &lt;= 20 ? 'Alpha' : 'Beta',
      floor: (i % 5) + 1,
      seats: 30 + (i % 4) * 10,
      equipment: ['Oscilloscope', 'RaspberryPi-Kit', 'LogicAnalyzer', 'Projector-4K'],
      availableSlots: ['07:30-09:30', '09:45-11:45', '13:00-15:00', '15:15-17:15'],
      status: 'OPEN',
    });
  }
  return JSON.stringify({ campus: 'FPTU-HL', semester: 'SU26', count: rooms.length, rooms });
}

// May phat tai MO HINH MO (open-loop, chi ban GET) chay tren Worker thread doc lap
function runOpenLoad({ port, pathName = '/api/rooms', rps, durationMs, timeoutMs = 220, acceptGzip = false }) {
  const workerCode = &#96;
    const http = require('node:http');
    const { performance } = require('node:perf_hooks');
    const { parentPort, workerData } = require('node:worker_threads');
    const { port, pathName, rps, durationMs, timeoutMs, acceptGzip } = workerData;
    const agent = new http.Agent({ keepAlive: true, maxSockets: 256 });
    const intervalMs = 1000 / rps;
    const totalScheduled = Math.floor((durationMs / 1000) * rps);
    const results = [];
    let pending = 0;
    let finishedSchedule = false;
    const startWall = performance.now();

    function maybeDone() {
      if (finishedSchedule &amp;&amp; pending === 0) {
        agent.destroy();
        parentPort.postMessage(results);
      }
    }

    function fire() {
      pending++;
      const t0 = performance.now();
      const relMs = t0 - startWall;
      let settled = false;
      const done = (ok, status, bytes) =&gt; {
        if (settled) return;
        settled = true;
        results.push({ relMs, ms: performance.now() - t0, ok, status, bytes });
        pending--;
        maybeDone();
      };
      const req = http.request({
        host: '127.0.0.1',
        port,
        path: pathName,
        method: 'GET',
        agent,
        headers: acceptGzip ? { 'Accept-Encoding': 'gzip' } : {},
      }, (res) =&gt; {
        let bytes = 0;
        res.on('data', (chunk) =&gt; { bytes += chunk.length; });
        res.on('end', () =&gt; done(res.statusCode === 200, res.statusCode, bytes));
      });
      req.setTimeout(timeoutMs, () =&gt; {
        req.destroy();
        done(false, 408, 0);
      });
      req.on('error', () =&gt; done(false, 502, 0));
      req.end();
    }

    let sent = 0;
    function tick() {
      const elapsed = performance.now() - startWall;
      while (sent &lt; totalScheduled &amp;&amp; sent * intervalMs &lt;= elapsed) {
        fire();
        sent++;
      }
      if (sent &lt; totalScheduled) {
        setTimeout(tick, 2);
      } else {
        finishedSchedule = true;
        maybeDone();
      }
    }
    tick();
  &#96;;
  return new Promise((resolve, reject) =&gt; {
    const w = new Worker(workerCode, {
      eval: true,
      workerData: { port, pathName, rps, durationMs, timeoutMs, acceptGzip },
    });
    w.once('message', resolve);
    w.once('error', reject);
  });
}

function createBackendNode(port, { slots = 4, serviceMs = 32, handler = null } = {}) {
  let active = 0;
  const queue = [];

  const runNext = () =&gt; {
    while (active &lt; slots &amp;&amp; queue.length &gt; 0) {
      const job = queue.shift();
      active++;
      const finish = () =&gt; {
        active--;
        runNext();
      };
      if (handler) {
        Promise.resolve(handler(job.req, job.res)).finally(finish);
      } else {
        setTimeout(() =&gt; {
          if (!job.res.writableEnded) {
            job.res.writeHead(200, { 'Content-Type': 'application/json' });
            job.res.end('{"ok":true}');
          }
          finish();
        }, serviceMs);
      }
    }
  };

  const server = http.createServer((req, res) =&gt; {
    queue.push({ req, res });
    runNext();
  });

  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        port,
        close: () =&gt; new Promise((r) =&gt; {
          server.closeAllConnections?.();
          server.close(() =&gt; r());
        }),
      });
    });
  });
}

function createLoadBalancer(port, targetPorts) {
  let idx = 0;
  const alive = new Set(targetPorts);
  const agent = new http.Agent({ keepAlive: true, maxSockets: 256 });

  const server = http.createServer((req, res) =&gt; {
    const list = [...alive];
    if (!list.length) {
      res.writeHead(503);
      return res.end('no backends');
    }
    const target = list[idx++ % list.length];
    const proxy = http.request({
      host: '127.0.0.1',
      port: target,
      path: req.url,
      method: req.method,
      headers: req.headers,
      agent,
    }, (up) =&gt; {
      res.writeHead(up.statusCode, up.headers);
      up.pipe(res);
    });
    proxy.on('error', () =&gt; {
      if (!res.headersSent) {
        res.writeHead(502);
        res.end('bad gateway');
      }
    });
    req.pipe(proxy);
  });

  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        killTarget: (p) =&gt; alive.delete(p),
        close: () =&gt; new Promise((r) =&gt; {
          agent.destroy();
          server.closeAllConnections?.();
          server.close(() =&gt; r());
        }),
      });
    });
  });
}

async function main() {
  ensureEventsLog(eventsLogPath);
  const rawJsonPayload = buildRoomsPayload();
  const payloadBytesRaw = Buffer.byteLength(rawJsonPayload);
  const gzipBuf = zlib.gzipSync(rawJsonPayload);
  const gzipRatioPct = (1 - gzipBuf.length / payloadBytesRaw) * 100;

  const redisSrv = await batRedisTam(REDIS_PORT);
  const redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 1 });
  const closers = [];
  let passed = 0;

  try {
    console.log('=== LAB 2 — LOI GIAI THAM KHAO (DA SUA DU 5 CONG CHUONG 2) ===');
    console.log(&#96;May do: &#36;{process.platform} &#36;{process.arch}, Node &#36;{process.version}, Redis 8.2.2&#96;);
    console.log(&#96;Cau hinh: INCLUDE_NOISE=&#36;{INCLUDE_NOISE ? 1 : 0} | CLUSTER_NODES=&#36;{NODE_PORTS_G2.length} | WARM_REDIS=&#36;{WARM_REDIS ? 1 : 0} | ANOMALY_MULT=&#36;{ANOMALY_MULT} | CUT_RED_ZONE=&#36;{CUT_RED_ZONE ? 1 : 0}&#96;);
    console.log('');

    // =========================================================================
    // CONG 1 (CHUAN): Loc /healthz &amp; bot 03h, tinh Dinh 10 giay (Peak-of-Peak),
    //                 tach Write% dinh 10s, xuat dai 3 kich ban (YoY 1.30x)
    // =========================================================================
    const rawLines = fs.readFileSync(eventsLogPath, 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));
    const filtered = INCLUDE_NOISE
      ? rawLines
      : rawLines.filter((r) =&gt; r.route !== '/healthz' &amp;&amp; !r.bot);
    const removedHealth = rawLines.filter((r) =&gt; r.route === '/healthz').length;
    const removedBot = rawLines.filter((r) =&gt; r.bot).length;

    const hourBuckets = new Array(24).fill(0);
    const win10s = new Map();
    for (const r of filtered) {
      hourBuckets[Math.floor(r.sec / 3600)]++;
      const k = Math.floor(r.sec / 10);
      const cur = win10s.get(k) || { total: 0, write: 0 };
      cur.total++;
      if (r.method === 'POST') cur.write++;
      win10s.set(k, cur);
    }

    const avgDayRps = filtered.length / 86400;
    const peakHourIdx = hourBuckets.indexOf(Math.max(...hourBuckets));
    const peak1hRps = hourBuckets[peakHourIdx] / 3600;
    let peak10sEntry = { total: 0, write: 0 };
    for (const v of win10s.values()) {
      if (v.total &gt; peak10sEntry.total) peak10sEntry = v;
    }
    const peak10sRps = peak10sEntry.total / 10;
    const peak10sWritePct = (peak10sEntry.write / peak10sEntry.total) * 100;
    const peak10sVsHour = peak10sRps / peak1hRps;

    const yoy = 1.30;
    const baseForecast = peak10sRps * yoy;          // 175.8 req/s
    const planForecast = baseForecast * 1.25;       // 219.7 req/s
    const stormForecast = baseForecast * 1.60;      // 281.2 req/s
    const planLoadRps = Math.round(planForecast);   // 220 req/s (dung chung cho Cong 2, 3, 5)

    const gate1Pass = !INCLUDE_NOISE &amp;&amp; filtered.length === 6320 &amp;&amp; peak10sRps &gt;= 135 &amp;&amp; peak10sWritePct &gt;= 50 &amp;&amp; planForecast &gt; baseForecast;
    if (gate1Pass) passed++;

    console.log('[Cong 1 — Du bao tai chuan, loc nhieu &amp; Dinh cua dinh 10 giay (Bai 2.1)]');
    console.log(&#96;  Huu co hop le: &#36;{filtered.length} dong (da loai &#36;{INCLUDE_NOISE ? 0 : removedHealth} /healthz &amp; &#36;{INCLUDE_NOISE ? 0 : removedBot} bot) | Dinh gio: &#36;{String(peakHourIdx).padStart(2, '0')}h (&#36;{peak1hRps.toFixed(2)} req/s)&#96;);
    console.log(&#96;  Dinh 10 giay: &#36;{peak10sRps.toFixed(1)} req/s (gap &#36;{peak10sVsHour.toFixed(1)}x dinh gio, TB ngay=&#36;{avgDayRps.toFixed(3)} req/s) | Write% trong 10s dinh: &#36;{peak10sWritePct.toFixed(1)}%&#96;);
    console.log(&#96;  Dai du bao nam toi (YoY 1.30x): Co so=&#36;{baseForecast.toFixed(1)} | Ke hoach(1.25x)=&#36;{planForecast.toFixed(1)} | Bao(1.60x)=&#36;{stormForecast.toFixed(1)} req/s&#96;);
    console.log(&#96;  Ket qua: &#36;{gate1Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');

    // =========================================================================
    // CONG 2 (CHUAN): Co hoa truc tiep tu Ke hoach 219.7 req/s (Cong 1):
    //                 Dau goi 85 req/s + Headroom 35% (55.25/node) =&gt; N=4, N+1=5 node
    //                 (Bao 281.2 =&gt; N=6, N+1=7 = safeMax); thu tai 220 req/s (GET)
    // =========================================================================
    const kneeRps = 85;
    const headroomPct = 35;
    const effPerNode = kneeRps * (1 - headroomPct / 100); // 55.25 req/s
    const nNeeded = Math.ceil(planForecast / effPerNode); // ceil(219.7/55.25) = 4
    const nPlusOne = nNeeded + 1;                         // 5 node
    const stormN = Math.ceil(stormForecast / effPerNode); // ceil(281.2/55.25) = 6
    const stormNPlusOne = stormN + 1;                     // 7 node

    const g2Nodes = [];
    for (const p of NODE_PORTS_G2) {
      const n = await createBackendNode(p, { slots: 4, serviceMs: 32 });
      g2Nodes.push(n);
      closers.push(n.close);
    }
    const g2Lb = await createLoadBalancer(LB_PORT_G2, NODE_PORTS_G2);
    closers.push(g2Lb.close);

    const killedPort = NODE_PORTS_G2[NODE_PORTS_G2.length - 1];
    const killedNode = g2Nodes[g2Nodes.length - 1];
    const killTimer = setTimeout(() =&gt; {
      g2Lb.killTarget(killedPort);
      killedNode.close();
    }, 1100);

    const g2Res = await runOpenLoad({ port: LB_PORT_G2, rps: planLoadRps, durationMs: 2400, timeoutMs: 220 });
    clearTimeout(killTimer);

    const g2After = g2Res.filter((r) =&gt; r.relMs &gt;= 1150);
    const g2OkAfter = g2After.filter((r) =&gt; r.ok);
    const g2SliAfter = (g2OkAfter.length / g2After.length) * 100;
    const g2Timeouts = g2After.filter((r) =&gt; r.status === 408).length;
    const g2AvgMs = g2OkAfter.length ? g2OkAfter.reduce((s, r) =&gt; s + r.ms, 0) / g2OkAfter.length : 0;
    const g2P99After = percentile(g2After.map((r) =&gt; r.ms), 99);
    const littleTrueL = planLoadRps * (g2AvgMs / 1000);
    const surviveNodes = NODE_PORTS_G2.length - 1;
    const utilAfterLossPct = (planLoadRps / (surviveNodes * kneeRps)) * 100;

    const gate2Pass = NODE_PORTS_G2.length &gt;= nPlusOne &amp;&amp; g2SliAfter &gt;= 99.0 &amp;&amp; g2P99After &lt;= 120.0 &amp;&amp; g2Timeouts === 0;
    if (gate2Pass) passed++;

    console.log('[Cong 2 — Moc Dau goi, Dinh luat Little &amp; Failover N+1 tren HTTP that (Bai 2.2)]');
    console.log(&#96;  Ke hoach=&#36;{planForecast.toFixed(1)} req/s | Dau goi=&#36;{kneeRps}/s, Headroom=&#36;{headroomPct}% =&gt; N=&#36;{nNeeded}, N+1=&#36;{nPlusOne} node (chay &#36;{NODE_PORTS_G2.length}; Bao &#36;{stormForecast.toFixed(1)}=&gt;&#36;{stormNPlusOne} node) | Little (W_tb=&#36;{g2AvgMs.toFixed(1)}ms): L=&#36;{littleTrueL.toFixed(2)}&#96;);
    console.log(&#96;  Mat 1 node luc t=1.1s (tai &#36;{planLoadRps} req/s GET, con &#36;{surviveNodes} node = &#36;{utilAfterLossPct.toFixed(1)}% dau goi): OK=&#36;{g2OkAfter.length}/&#36;{g2After.length} (SLI &#36;{g2SliAfter.toFixed(1)}%) | TimeO=&#36;{g2Timeouts} | p99=&#36;{g2P99After.toFixed(1)} ms&#96;);
    console.log(&#96;  Ket qua: &#36;{gate2Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');

    // =========================================================================
    // CONG 3 (CHUAN): Khoa 2 cau chi DB &amp; Ngan sach (min=7 node = du Bao N+1),
    //                 Hysteresis+Cooldown, Pre-scale 5 node + Lam nong Redis 8.2.2
    // =========================================================================
    const pgMaxConn = 100, pgSuper = 3, pgAdmin = 12, poolPerNode = 12;
    const usableConn = pgMaxConn - pgSuper - pgAdmin; // 85
    const maxByDb = Math.floor(usableConn / poolPerNode); // 7
    const max24hBudgetUsd = 60, costPerHour = 0.08;
    const maxByBudget = Math.floor(max24hBudgetUsd / (costPerHour * 24)); // 31
    const safeMaxInst = Math.min(maxByDb, maxByBudget); // 7

    const series16m = [62, 74, 58, 76, 55, 78, 57, 73, 59, 75, 56, 77, 58, 72, 54, 65];
    let cur = 2, flipsGood = 0, cooldown = 0;
    for (const u of series16m) {
      if (cooldown &gt; 0) { cooldown--; continue; }
      if (u &gt;= 75 &amp;&amp; cur &lt; safeMaxInst) { cur++; flipsGood++; cooldown = 3; }
      else if (u &lt;= 45 &amp;&amp; cur &gt; 2) { cur--; flipsGood++; cooldown = 3; }
    }

    for (let k = 0; k &lt; 5; k++) {
      const key = &#96;labflow:rooms:v2:campus:&#36;{k}&#96;;
      await redis.del(key);
      if (WARM_REDIS) {
        await redis.set(key, rawJsonPayload, 'EX', 300);
      }
    }

    let g3Miss = 0, g3Hit = 0, g3ReqIdx = 0;
    for (const p of NODE_PORTS_G3) {
      const n = await createBackendNode(p, {
        slots: 3,
        handler: async (req, res) =&gt; {
          const key = &#96;labflow:rooms:v2:campus:&#36;{g3ReqIdx++ % 5}&#96;;
          const cached = await redis.get(key);
          if (cached) {
            g3Hit++;
            await new Promise((r) =&gt; setTimeout(r, 22));
          } else {
            g3Miss++;
            await new Promise((r) =&gt; setTimeout(r, 130));
            await redis.set(key, rawJsonPayload, 'EX', 300);
          }
          if (!res.writableEnded) {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(rawJsonPayload);
          }
        },
      });
      closers.push(n.close);
    }
    const g3Lb = await createLoadBalancer(LB_PORT_G3, NODE_PORTS_G3);
    closers.push(g3Lb.close);

    const g3Res = await runOpenLoad({ port: LB_PORT_G3, rps: planLoadRps, durationMs: 2000, timeoutMs: 220 });
    const g3Ok = g3Res.filter((r) =&gt; r.ok);
    const g3Sli = (g3Ok.length / g3Res.length) * 100;
    const g3P99 = percentile(g3Res.map((r) =&gt; r.ms), 99);
    const g3Timeouts = g3Res.filter((r) =&gt; r.status === 408).length;

    const gate3Pass = safeMaxInst * poolPerNode &lt;= usableConn &amp;&amp; flipsGood &lt;= 2 &amp;&amp; g3Sli &gt;= 99.5 &amp;&amp; g3P99 &lt;= 80.0 &amp;&amp; g3Miss === 0;
    if (gate3Pass) passed++;

    console.log('[Cong 3 — Cau chi DB/Ngan sach, Hysteresis+Cooldown &amp; Pre-scale + Redis 8.2.2 (Bai 2.3)]');
    console.log(&#96;  Cau chi: min(max_by_db=&#36;{maxByDb}, max_by_budget=&#36;{maxByBudget}) = &#36;{safeMaxInst} node (&#36;{safeMaxInst * poolPerNode}/&#36;{usableConn} conn) | Flapping 16p (Hyst+cd=3): &#36;{flipsGood} lan&#96;);
    console.log(&#96;  Gio G (Pre-scale &#36;{NODE_PORTS_G3.length} node + Warm=&#36;{WARM_REDIS ? 'CO' : 'KHONG'}, &#36;{planLoadRps} req/s GET, lich ha ve 2 node T+60m): OK=&#36;{g3Ok.length}/&#36;{g3Res.length} (SLI &#36;{g3Sli.toFixed(1)}%) | TimeO=&#36;{g3Timeouts} | p99=&#36;{g3P99.toFixed(1)} ms | Redis HIT=&#36;{g3Hit} MISS=&#36;{g3Miss}&#96;);
    console.log(&#96;  Ket qua: &#36;{gate3Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');

    // =========================================================================
    // CONG 4 (CHUAN): Do that zlib + mo hinh 5 khoan an (hang so minh hoa theo Bai 2.4),
    //                 $/1k MAU &amp; canh bao bat thuong FinOps
    // =========================================================================
    const coreBill = { app: 128.80, dbHaPitr: 242.50, redis: 48.00, egress: 24.00, logs: 45.00, staging: 84.00 };
    const hidden5 = {
      egressCrossAz: 142.00,       // 1. Egress &amp; Cross-AZ
      logIngestDebug: 118.40,      // 2. Log ingest (DEBUG + /healthz)
      orphanSnapshotsDisks: 64.80, // 3. Snapshot het han &amp; o dia mo coi
      replicaForgottenPre: 129.00, // 4. Read replica thua &amp; quen ha pre-scale
      nonProdAlwaysOn: 94.00,      // 5. Staging/preview bat 24/7
    };
    const cleanBillMonthly = Object.values(coreBill).reduce((a, b) =&gt; a + b, 0);        // $572.30 (gia dinh sau don)
    const hiddenWasteMonthly = Object.values(hidden5).reduce((a, b) =&gt; a + b, 0);       // $548.20 (5 khoan an)
    const rawBillMonthly = cleanBillMonthly + hiddenWasteMonthly;                        // $1120.50
    const savingsPct = ((rawBillMonthly - cleanBillMonthly) / rawBillMonthly) * 100;
    const untaggedAfterPct = 0.0; // Hang so/muc tieu chinh sach 4 nhan (khong quet cloud that)

    const months = [
      { m: 'T03', mau: 28000, usd: 784.00 },
      { m: 'T04', mau: 34000, usd: 921.40 },
      { m: 'T05', mau: 35000, usd: 1128.75 }, // MAU +2.9% nhung $/1k tang +19.0% =&gt; COST DRIFT!
      { m: 'T06', mau: 42000, usd: 848.40 },
    ];
    const per1k = (x) =&gt; (x.usd / x.mau) * 1000;
    const driftPct = ((per1k(months[2]) - per1k(months[1])) / per1k(months[1])) * 100;
    const driftFlagged = driftPct &gt; 10.0;

    const budget = 800;
    const dailyHistory = [];
    let anomalyDay = null, staticDay = null, cum = 0;
    for (let d = 1; d &lt;= 30; d++) {
      const spend = d &gt;= 12 ? 24 * 2.8 : 24;
      cum += spend;
      if (!staticDay &amp;&amp; cum &gt;= budget * 0.8) staticDay = d;
      if (dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay) {
        const med7 = median(dailyHistory.slice(-7));
        const forecastMonth = (cum / d) * 30;
        if ((spend &gt;= med7 * ANOMALY_MULT &amp;&amp; spend &gt;= 20) || forecastMonth &gt; budget * 1.15) {
          anomalyDay = d;
        }
      }
      dailyHistory.push(spend);
    }
    const daysSaved = anomalyDay ? (staticDay - anomalyDay) : 0;
    const usdSaved = daysSaved * (24 * 2.8 - 24);

    const gate4Pass = gzipRatioPct &gt;= 90 &amp;&amp; untaggedAfterPct === 0 &amp;&amp; driftFlagged &amp;&amp; anomalyDay === 12;
    if (gate4Pass) passed++;

    console.log('[Cong 4 — Don 5 khoan an (zlib), $/1k MAU &amp; Canh bao bat thuong FinOps (Bai 2.4)]');
    console.log(&#96;  Do that zlib (40 phong): &#36;{(payloadBytesRaw / 1024).toFixed(2)} KB -&gt; &#36;{(gzipBuf.length / 1024).toFixed(2)} KB gzip (-&#36;{gzipRatioPct.toFixed(1)}%) | Hoa don minh hoa: $&#36;{rawBillMonthly.toFixed(2)} -&gt; $&#36;{cleanBillMonthly.toFixed(2)} (-&#36;{savingsPct.toFixed(1)}%)&#96;);
    console.log(&#96;  Nhan FinOps (muc tieu 4/4): thieu nhan=&#36;{untaggedAfterPct.toFixed(1)}% | Unit Econ T04-&gt;T05: $&#36;{per1k(months[1]).toFixed(2)} -&gt; $&#36;{per1k(months[2]).toFixed(2)}/1k MAU (+&#36;{driftPct.toFixed(1)}%, CO BAO DONG) -&gt; T06: $&#36;{per1k(months[3]).toFixed(2)}/1k&#96;);
    console.log(&#96;  Ro tien 2.8x Ngay 12: Canh bao bat thuong bao Ngay &#36;{anomalyDay ?? 'KHONG'} (vs tinh 80% Ngay &#36;{staticDay}, som hon &#36;{daysSaved} ngay, cuu $&#36;{usdSaved.toFixed(2)})&#96;);
    console.log(&#96;  Ket qua: &#36;{gate4Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');

    // =========================================================================
    // CONG 5 (CHUAN): So sanh nhat quan voi hoa don $572.30 cua Cong 4!
    //   Vung Xanh ($572.30/thang): giu N+1 (2 node nen + burst), DB Standby/PITR + Redis gzip (~1ms)
    //   Vung Do   ($399.90/thang): re hon $172.40 tren giay nhung cat N+1/Standby/Redis =&gt; sap SLI!
    // =========================================================================
    const redZoneBill = { app1Node: 58.40, dbPrimaryOnly: 105.00, redisOff: 0.00, egressNoGzip: 107.50, logs: 45.00, staging: 84.00 };
    const redZoneMonthly = Object.values(redZoneBill).reduce((a, b) =&gt; a + b, 0); // $399.90

    await redis.del('labflow:rooms:gz');
    if (!CUT_RED_ZONE) {
      await redis.setBuffer('labflow:rooms:gz', gzipBuf, 'EX', 300);
    }
    let g5Hit = 0;
    const g5Nodes = [];
    for (const p of NODE_PORTS_G5) {
      const n = await createBackendNode(p, {
        slots: 3,
        handler: async (req, res) =&gt; {
          if (CUT_RED_ZONE) {
            await new Promise((r) =&gt; setTimeout(r, 28));
            if (!res.writableEnded) {
              res.writeHead(200, { 'Content-Type': 'application/json' });
              res.end(rawJsonPayload);
            }
            return;
          }
          const buf = await redis.getBuffer('labflow:rooms:gz');
          if (buf) g5Hit++;
          const out = buf || gzipBuf;
          if (!res.writableEnded) {
            res.writeHead(200, {
              'Content-Type': 'application/json',
              'Content-Encoding': 'gzip',
            });
            res.end(out);
          }
        },
      });
      g5Nodes.push(n);
      closers.push(n.close);
    }
    const g5Lb = await createLoadBalancer(LB_PORT_G5, NODE_PORTS_G5);
    closers.push(g5Lb.close);

    const g5Res = await runOpenLoad({ port: LB_PORT_G5, rps: planLoadRps, durationMs: 2000, timeoutMs: 220, acceptGzip: !CUT_RED_ZONE });
    const g5HitRun1 = g5Hit;
    const g5Ok = g5Res.filter((r) =&gt; r.ok);
    const g5Sli = (g5Ok.length / g5Res.length) * 100;
    const g5Timeouts = g5Res.filter((r) =&gt; r.status === 408).length;
    const g5P99 = percentile(g5Res.map((r) =&gt; r.ms), 99);
    const g5Bytes = g5Ok.reduce((s, r) =&gt; s + r.bytes, 0);

    const g5MonthlyUsd = CUT_RED_ZONE ? redZoneMonthly : cleanBillMonthly;
    const g5OkPerSec = g5Ok.length / 2.0;
    const g5MillionOkMonth = Math.max(0.01, (g5OkPerSec * 3600 * 6 * 30) / 1e6);
    const g5UsdPer1MOk = g5MonthlyUsd / g5MillionOkMonth;

    // Luot 2 (Failover route doc): tat 1/2 node app khi Redis con song &amp; nong (~1ms/req)
    let fSli = 0, fP99 = 999, fTimeouts = 999, g5HitRun2 = 0;
    if (!CUT_RED_ZONE &amp;&amp; NODE_PORTS_G5.length &gt;= 2) {
      g5Lb.killTarget(NODE_PORTS_G5[1]);
      await g5Nodes[1].close();
      const fRes = await runOpenLoad({ port: LB_PORT_G5, rps: planLoadRps, durationMs: 1800, timeoutMs: 220, acceptGzip: true });
      g5HitRun2 = g5Hit - g5HitRun1;
      const fOk = fRes.filter((r) =&gt; r.ok);
      fSli = (fOk.length / fRes.length) * 100;
      fTimeouts = fRes.filter((r) =&gt; r.status === 408).length;
      fP99 = percentile(fRes.map((r) =&gt; r.ms), 99);
    }

    const gate5Pass = !CUT_RED_ZONE &amp;&amp; g5Sli &gt;= 99.5 &amp;&amp; g5P99 &lt;= 35 &amp;&amp; g5Timeouts === 0 &amp;&amp; fSli &gt;= 99.5 &amp;&amp; fTimeouts === 0;
    if (gate5Pass) passed++;

    console.log('[Cong 5 — Cat DUNG Vung Xanh (2 node N+1 + Redis gzip) &amp; Kiem chung Failover (2.2+2.3+2.4)]');
    console.log(&#96;  Luot 1 (&#36;{planLoadRps} req/s GET): OK=&#36;{g5Ok.length}/&#36;{g5Res.length} (SLI &#36;{g5Sli.toFixed(1)}%) | TimeO=&#36;{g5Timeouts} | p99=&#36;{g5P99.toFixed(1)} ms | Egress=&#36;{(g5Bytes / 1024).toFixed(1)} KB | Redis HIT=&#36;{g5HitRun1}&#96;);
    console.log(&#96;  Hoa don minh hoa (khop Cong 4): $&#36;{g5MonthlyUsd.toFixed(2)}/thang (&#36;{CUT_RED_ZONE ? 'cat Vung Do: bo N+1, Standby &amp; Redis' : 'Vung Xanh: giu N+1, Standby &amp; PITR'}) | Gia thuc tren 1M OK: $&#36;{g5UsdPer1MOk.toFixed(2)}/1M OK&#96;);
    if (!CUT_RED_ZONE) {
      console.log(&#96;  Luot 2 (Failover tat 1/2 node app, chi dung khi Redis song &amp; nong): SLI &#36;{fSli.toFixed(1)}% | TimeO=&#36;{fTimeouts} | p99=&#36;{fP99.toFixed(1)} ms | Redis HIT=&#36;{g5HitRun2}&#96;);
    } else {
      console.log('  Luot 2 (Failover): KHONG THE CHAY (chi con 1 node duy nhat sau khi cat nham Vung Do!)');
    }
    console.log(&#96;  Ket qua: &#36;{gate5Pass ? 'DAT' : 'TRUOT'}&#96;);
    console.log('');
    console.log(&#96;&gt;&gt;&gt; TONG KET KIEM DUYET LOI GIAI: &#36;{passed}/5 cong DAT — &#36;{passed === 5 ? 'SAN SANG CHOT MOC DU AN 2 &amp; SANG CHUONG 3' : 'CON CONG CHUA DAT — KIEM TRA LAI CAU HINH!'} &lt;&lt;&lt;&#96;);
  } finally {
    for (const fn of closers) await fn().catch(() =&gt; {});
    redis.disconnect();
    await redisSrv.tat();
  }
}

main().catch((e) =&gt; {
  console.error(e);
  process.exit(1);
});</code></pre>

<p>Output chạy thật của bản lời giải tham khảo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, một lần chạy — độ trễ trên máy bạn sẽ khác; lưu ý tải thử chỉ bắn <code>GET /api/rooms</code>, <code>p99 = 3,7 ms / 0,8 ms</code> ở Cổng 5 là độ trễ điều kiện đẹp nhất trên loopback với cache nóng chứ không phải độ trễ mạng Internet thật, và <code>N+1</code> 2 node ở Lượt 2 chỉ đúng khi Redis vẫn sống và nóng):</p>
<pre><code class="language-bash">node chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs</code></pre>
<div class="out">=== LAB 2 — LOI GIAI THAM KHAO (DA SUA DU 5 CONG CHUONG 2) ===
May do: darwin arm64, Node v26.8.1, Redis 8.2.2
Cau hinh: INCLUDE_NOISE=0 | CLUSTER_NODES=5 | WARM_REDIS=1 | ANOMALY_MULT=1.75 | CUT_RED_ZONE=0

[Cong 1 — Du bao tai chuan, loc nhieu &amp; Dinh cua dinh 10 giay (Bai 2.1)]
  Huu co hop le: 6320 dong (da loai 2880 /healthz &amp; 2500 bot) | Dinh gio: 08h (0.62 req/s)
  Dinh 10 giay: 135.2 req/s (gap 218.2x dinh gio, TB ngay=0.073 req/s) | Write% trong 10s dinh: 53.7%
  Dai du bao nam toi (YoY 1.30x): Co so=175.8 | Ke hoach(1.25x)=219.7 | Bao(1.60x)=281.2 req/s
  Ket qua: DAT

[Cong 2 — Moc Dau goi, Dinh luat Little &amp; Failover N+1 tren HTTP that (Bai 2.2)]
  Ke hoach=219.7 req/s | Dau goi=85/s, Headroom=35% =&gt; N=4, N+1=5 node (chay 5; Bao 281.2=&gt;7 node) | Little (W_tb=33.1ms): L=7.29
  Mat 1 node luc t=1.1s (tai 220 req/s GET, con 4 node = 64.7% dau goi): OK=275/275 (SLI 100.0%) | TimeO=0 | p99=40.5 ms
  Ket qua: DAT

[Cong 3 — Cau chi DB/Ngan sach, Hysteresis+Cooldown &amp; Pre-scale + Redis 8.2.2 (Bai 2.3)]
  Cau chi: min(max_by_db=7, max_by_budget=31) = 7 node (84/85 conn) | Flapping 16p (Hyst+cd=3): 2 lan
  Gio G (Pre-scale 5 node + Warm=CO, 220 req/s GET, lich ha ve 2 node T+60m): OK=440/440 (SLI 100.0%) | TimeO=0 | p99=24.5 ms | Redis HIT=440 MISS=0
  Ket qua: DAT

[Cong 4 — Don 5 khoan an (zlib), $/1k MAU &amp; Canh bao bat thuong FinOps (Bai 2.4)]
  Do that zlib (40 phong): 8.87 KB -&gt; 0.48 KB gzip (-94.6%) | Hoa don minh hoa: $1120.50 -&gt; $572.30 (-48.9%)
  Nhan FinOps (muc tieu 4/4): thieu nhan=0.0% | Unit Econ T04-&gt;T05: $27.10 -&gt; $32.25/1k MAU (+19.0%, CO BAO DONG) -&gt; T06: $20.20/1k
  Ro tien 2.8x Ngay 12: Canh bao bat thuong bao Ngay 12 (vs tinh 80% Ngay 17, som hon 5 ngay, cuu $216.00)
  Ket qua: DAT

[Cong 5 — Cat DUNG Vung Xanh (2 node N+1 + Redis gzip) &amp; Kiem chung Failover (2.2+2.3+2.4)]
  Luot 1 (220 req/s GET): OK=440/440 (SLI 100.0%) | TimeO=0 | p99=3.7 ms | Egress=212.3 KB | Redis HIT=440
  Hoa don minh hoa (khop Cong 4): $572.30/thang (Vung Xanh: giu N+1, Standby &amp; PITR) | Gia thuc tren 1M OK: $4.01/1M OK
  Luot 2 (Failover tat 1/2 node app, chi dung khi Redis song &amp; nong): SLI 100.0% | TimeO=0 | p99=0.8 ms | Redis HIT=396
  Ket qua: DAT

&gt;&gt;&gt; TONG KET KIEM DUYET LOI GIAI: 5/5 cong DAT — SAN SANG CHOT MOC DU AN 2 &amp; SANG CHUONG 3 &lt;&lt;&lt;</div>

<h4>Đối chiếu Trước – Sau: con số và đánh đổi</h4>
<table>
  <thead>
    <tr><th>Cổng</th><th>Trước (Mã khởi đầu)</th><th>Sau (Đã vá chuẩn)</th><th>Đánh đổi (mất gì / khi nào đổi ý)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Dự báo &amp; Đỉnh 10 s</strong></td><td>Chưa lọc <code>11.700</code> dòng, đỉnh ảo <code>03h</code> (<code>0,78 req/s</code>), 1 số dự báo <code>1,01 req/s</code></td><td>Lọc sạch <code>6.320</code> dòng, đỉnh 10 s <code>08h</code> <code>135,2 req/s</code> (<code>53,7%</code> Write), 3 kịch bản <code>175,8 / 219,7 / 281,2 req/s</code></td><td>Dựng pipeline đếm 10 giây và cộng biên <code>1,25×</code> tốn thêm chút công kỹ sư và máy giờ cao điểm — chỉ nên siết nhỏ biên an toàn sau khi đã có 2+ quý đối chiếu Dự báo vs. Thực tế.</td></tr>
    <tr><td><strong>2. Đầu gối, Little &amp; N+1 (Kế hoạch 219,7)</strong></td><td><code>2</code> node (Max RPS <code>125/s</code>), <code>L = 26,4</code> (lắp sai <code>p99</code>); giết 1 node ở <code>220 req/s</code> ⇒ <code>SLI 13,5%</code>, <code>238</code> TimeO, <code>p99 222,0 ms</code></td><td><strong><code>5</code> node</strong> (Đầu gối <code>85/s</code> + <code>35%</code> + <code>N+1</code>; Bão <code>7</code>), <code>L = 7,29</code> (<code>W_avg</code>); giết 1 node ⇒ <code>SLI 100,0%</code>, <code>0</code> TimeO, <code>p99 40,5 ms</code></td><td>Giữ <code>N+1</code> + 35% headroom tốn thêm tiền máy dư lúc bình thường — rất đáng cho hành trình Tầng 0; nhớ thử tải riêng phần ghi <code>53,7%</code> trên PostgreSQL.</td></tr>
    <tr><td><strong>3. Cầu chì &amp; Làm nóng</strong></td><td><code>max=30</code> (<code>360 &gt; 85</code> kết nối DB), <code>14</code> lần nhảy, 1 node (<code>~136/s &lt; 220</code>, <code>CPU_sim=28%</code>) + Redis lạnh ⇒ <code>SLI 1,4%</code> (<code>434</code> TimeO, <code>7</code> MISS)</td><td><code>safeMax=7</code> (<code>84/85</code> kết nối), <code>2</code> lần nhảy, pre-scale <strong>5 node</strong> + làm nóng 5 khoá ⇒ <code>SLI 100,0%</code>, <code>p99 24,5 ms</code>, <code>0</code> MISS</td><td>Khoá trần <code>7</code> node vừa đủ Bão <code>N+1 = 7</code> nhưng chặn mở thêm nếu chưa lắp PgBouncer; pre-scale tăng chi phí ngắn hạn — xử lý bằng lịch hạ máy <code>T+60m</code> và bỏ tải sớm (Chương 3).</td></tr>
    <tr><td><strong>4. Hoá đơn ẩn &amp; FinOps</strong></td><td>Hoá đơn minh hoạ <code>$1.120,50</code> (5 khoản ẩn <code>$548,20 = 48,9%</code>), thiếu nhãn <code>33,3%</code>, bỏ lọt trôi <code>+19,0%</code>, báo Ngày 17 (lỗ <code>$216</code>)</td><td>Gzip thật <code>-94,6%</code>, bảng sạch <code>$572,30</code> (<code>-48,9%</code>), mục tiêu thiếu nhãn <code>0%</code>, báo động trôi, báo Ngày 12 (sớm hơn <code>5</code> ngày)</td><td>Ép 4 nhãn trên CI/CD thêm chút ma sát lúc mở PR và API hoá đơn cloud thường trễ vài giờ — hãy ghép thêm bộ đếm thời gian thực ngay trong app (request, token, GB) như cách <code>cuongthai.com</code> đang làm.</td></tr>
    <tr><td><strong>5. Cắt Xanh vs. Đỏ (220 req/s GET)</strong></td><td>Cắt Vùng Đỏ (1 node không cache, bỏ Standby/PITR): <code>$399,90/th</code> trên giấy, <code>SLI 8,9%</code>, <code>p99 221,7 ms</code>, <strong><code>$31,65/1M OK</code></strong></td><td>Vùng Xanh sạch (<code>$572,30/th</code> khớp C4; 2 node <code>N+1</code> đọc cache + Redis gzip): <code>SLI 100,0%</code>, <code>p99 3,7 ms</code> (failover <code>0,8 ms</code>), <strong><code>$4,01/1M OK</code></strong></td><td>Thêm độ phức tạp xoá/cập nhật cache Redis và trên production cần Redis HA (hoặc đủ sức DB dự phòng) phòng khi Redis chết — vẫn an toàn và rẻ hơn gần 8 lần trên mỗi 1M OK so với cắt <code>N+1</code> và Standby/PITR!</td></tr>
  </tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Tự tay phá vỡ 3 cổng cùng lúc bằng biến môi trường:</strong> Chạy <code>CLUSTER_NODES=2 WARM_REDIS=0 CUT_RED_ZONE=1 node chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs</code> và kiểm chứng kết quả rớt từ <code>5/5</code> xuống <code>2/5 cong DAT</code>: Cổng 2 sập còn <code>SLI ~14,2%</code> (<code>236</code> timeout, <code>p99 ~222,4 ms</code>) khi mất 1/2 node ở <code>220 req/s</code>; Cổng 3 trượt dù đã pre-scale 5 node vì Redis lạnh gây <code>15</code> lần MISS đẩy <code>p99</code> lên <code>~132,1 ms</code> (&gt; 80 ms SLO); còn Cổng 5 rớt xuống <code>SLI ~9,3%</code> (<code>$30,10/1M OK</code>) và không thể chạy failover!</li>
  <li><strong>Thử thách 2 — Mô hình hoá đúng PgBouncer chế độ transaction pooling cho Cổng 3 (không dùng công thức <code>85/3</code>!):</strong> Ở chế độ <strong>transaction pooling</strong>, từng node app <em>không</em> sở hữu cố định kết nối server tới PostgreSQL nên công thức <code>floor(85 / 3)</code> là sai bản chất. Thay vào đó, hãy mở rộng Cổng 3 với cờ <code>USE_PGBOUNCER=1</code> theo đúng 3 ràng buộc thật: (1) chặn số kết nối phía server tới PostgreSQL bằng <code>default_pool_size</code> / <code>max_db_connections &lt;= 85</code> (ví dụ đặt <code>max_db_connections = 80</code>, <code>default_pool_size = 60</code>), (2) kiểm tra cầu chì phía client <code>số node × pool app &lt;= max_client_conn</code> (ví dụ với <code>max_client_conn = 500</code> và <code>12</code> kết nối/node, tối đa <code>floor(500 / 12) = 41</code> node kết nối được — lúc này cầu chì chặn dịch sang trần ngân sách 24 giờ là <code>31</code>!), và (3) mô phỏng/đo <strong>thời gian chờ pool</strong> (trên PgBouncer thật xem <code>SHOW POOLS</code> → <code>cl_waiting</code> và <code>maxwait</code>) vì hàng đợi chờ mượn kết nối server mới là nút thắt độ trễ tiếp theo.</li>
  <li><strong>Thử thách 3 — Thử tắt Redis trong Lượt 2 của Cổng 5:</strong> Viết thêm Lượt 3 cho Cổng 5: ngắt Redis (rơi về đường đọc DB <code>28 ms</code>, <code>3</code> khe/node ⇒ <code>≈ 107 req/s/node</code>) dưới tải <code>220 req/s</code> ở cả hai tình huống: (a) còn 1 node sống và (b) còn nguyên 2 node app (trần lý thuyết <code>≈ 214 req/s &lt; 220 req/s</code>). Đo độ trễ và SLI để tự tay chứng minh <code>N+1</code> 2 node ở Cổng 5 chỉ đúng khi Redis sống và nóng — hệ thống thật bắt buộc phải chạy Redis HA hoặc cỡ hoá rõ đường dự phòng DB!</li>
</ul>

<h3>🛠 Mốc dự án 2</h3>
<p>Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">Mốc dự án 1</a>, bạn đã ký Hợp đồng độ tin cậy (SLI, SLO, cảnh báo tốc độ đốt và Bảng phụ thuộc). Mốc dự án 2 bổ sung <strong>Kế hoạch Năng lực &amp; FinOps</strong> (<code>docs/milestone-2-capacity-finops.md</code>) cho đề tài bạn đã đăng ký — bộ số liệu bạn sẽ đem đi thử lửa ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Chương 3 (Sống sót qua đỉnh tải)</a> và bảo vệ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Dự án cuối khoá Chương 13</a>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dự báo sạch nhiễu &amp; Đỉnh 10 giây</div><div class="lz-nsub">Lọc health check và bot khỏi log gốc, ghi rõ Peak-of-Peak 10 giây cùng Write% lúc đỉnh, và xuất đủ 3 kịch bản tăng trưởng YoY (Cơ sở / Kế hoạch <code>1,25×</code> / Bão <code>1,60×</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cỡ hoá Đầu gối SLO, Little &amp; N+1 theo Kế hoạch</div><div class="lz-nsub">Chốt mốc Đầu gối SLO đo thật của 1 node (không dùng Max RPS), tỉ lệ headroom %, phép tính Định luật Little dùng <code>W_avg</code> và số máy <code>N+1</code> tính thẳng từ RPS Kế hoạch (vd 5 node cho LabFlow).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Autoscale an toàn &amp; Lịch làm nóng</div><div class="lz-nsub">Chỉ định tín hiệu co giãn theo I/O, cầu chì kép DB + ngân sách 24h (<code>safeMax</code>), Hysteresis + Cooldown, và bảng mốc T-60m → T+60m cho pre-scale, làm nóng Redis và lịch hạ máy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kinh tế đơn vị, FinOps &amp; Ma trận Xanh/Đỏ</div><div class="lz-nsub">Chọn chỉ số đơn vị (ví dụ <code>$/1k MAU</code>), 4 nhãn bắt buộc (mục tiêu <code>0%</code> thiếu nhãn), cảnh báo bất thường theo ngày (+ sàn USD), bảng tách tiền Xanh/Đỏ và bằng chứng 5/5 Lab 2 gắn tag <code>milestone-2</code>.</div></div></div>
</div>

<h4>Mốc dự án 2 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài (từ Bài 0.8)</th><th>Sự kiện Đỉnh 10 giây &amp; Write%</th><th>Cầu chì kép &amp; mục tiêu làm nóng</th><th>Chỉ số đơn vị &amp; khoản cắt Vùng Xanh lớn nhất</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (mặc định)</strong></td><td>Mở đăng ký đầu kỳ <code>08:00:00</code> (<code>135,2 req/s</code> 10 s, <code>53,7%</code> Write; Kế hoạch <code>219,7</code>)</td><td><code>safeMax = 7</code> (PG <code>100</code> kết nối, đủ Bão <code>7</code>); pre-scale <strong>5 node</strong> + làm nóng 5 khoá phòng</td><td><code>$/1k MAU</code>; gzip JSON (<code>-94,6%</code>) + R2 media + tắt staging ban đêm</td></tr>
    <tr><td><strong>2. FlashCart</strong></td><td>Mở bán 11/11 lúc <code>00:00:00</code> (đỉnh ghi đặt đơn/giữ tồn kho)</td><td>Khoá PgBouncer (<code>default_pool_size</code> &amp; <code>max_client_conn</code>) + trần tiền EDoS 24h; pre-scale + làm nóng danh mục SKU</td><td><code>$/1k Đơn hàng</code>; gzip danh mục + CDN ảnh sản phẩm + xoá snapshot khuyến mãi cũ</td></tr>
    <tr><td><strong>3. ExamHub</strong></td><td>10 phút cuối trước hạn nộp bài (vách đứng ghi nộp bài)</td><td>Khống chế số API + worker dưới trần DB; pre-scale trước giờ đóng đề 30 phút</td><td><code>$/1k Lượt nộp bài</code>; nén PDF đề thi trên R2 + tắt cụm chấm bài ngoài mùa thi</td></tr>
    <tr><td><strong>4. ClinicQueue</strong></td><td>07:00 sáng đặt lịch &amp; check-in phòng khám</td><td>Cầu chì DB cho pool bảng lịch hẹn; làm nóng lịch bác sĩ &amp; số lượt trống lúc 06:30</td><td><code>$/1k Lịch hẹn</code>; tắt log DEBUG + đặt lịch tắt staging qua đêm</td></tr>
    <tr><td><strong>5. TicketBox Mini</strong></td><td>Giây mở bán vé concert (Đỉnh 10 giây dựng đứng cực mạnh)</td><td>Cầu chì DB + chặn biên chặt; pre-scale + làm nóng JSON sơ đồ ghế trên Redis/CDN</td><td><code>$/1k Vé bán ra</code>; nén gzip sẵn sơ đồ ghế + tự hạ máy sau 2 giờ mở bán</td></tr>
    <tr><td><strong>6. Tự chọn (vd <code>cuongthai.com</code>)</strong></td><td>Ngày ra mắt khoá học / tuần ôn thi + job AI chạy nền</td><td>Headroom RAM/đĩa trên 1 VPS (build ở máy nhà, không build trên VPS) + trần tiền AI 2 mức</td><td><code>$/1k Học viên hoạt động</code> &amp; <code>$/1k Câu hỏi AI</code>; video/ảnh trên R2 zero-egress + tắt cron mặc định</td></tr>
  </tbody>
</table>

<h4>Bộ tự chấm Mốc dự án 2 (mã đầy đủ chạy được ngay)</h4>
<p>Lưu đoạn mã dưới đây thành <code>chay/vhl-2-5-lab/03-moc-du-an-2-kiem-duyet.mjs</code>, thay <code>hoSoMoc2</code> bằng số liệu dự báo, đầu gối SLO (bộ chấm tự kiểm tra <code>nodesPlanned</code> khớp <code>planRps</code>!), cầu chì kép, chính sách FinOps và bằng chứng Cổng 1–5 của đề tài bạn đã đăng ký, rồi chạy (thuần Node.js, không cần DB ngoài):</p>
<pre><code class="language-javascript">// chay/vhl-2-5-lab/03-moc-du-an-2-kiem-duyet.mjs
// BO TU CHAM HO SO MOC DU AN 2 (MILESTONE 2 CAPACITY &amp; FINOPS SCORECARD — 10 DIEM)
// Thay hoSoMoc2 ben duoi bang so lieu that cua de tai ban da dang ky o Bai 0.8 (LabFlow / FlashCart / ExamHub / ClinicQueue / TicketBox / tu chon).

const hoSoMoc2 = {
  projectName: 'LabFlow (FPTU Lab Booking &amp; Equipment Lending)',
  // 1. Du bao tai tu du lieu da loc nhieu + dinh 10 giay + 3 kich ban (2 diem)
  forecast: {
    filteredHealthAndBots: true,
    peak1hRps: 0.62,
    peak10sRps: 135.2,
    peak10sWritePct: 53.7,
    yoyGrowth: 1.30,
    scenarios: {
      baseRps: 175.8,
      planRps: 219.7,   // 1.25x bien an toan
      stormRps: 281.2,  // 1.60x
    },
  },
  // 2. Nang luc 1 node theo Dau goi SLO + Little's Law dung W_avg + Headroom + N+1 khop Ke hoach 219.7 (2 diem)
  capacity: {
    nodeKneeRps: 85,
    usedKneeNotMax: true,
    headroomPct: 35,
    littleUsesWavg: true,
    redundancyModel: 'N+1',
    nodesPlanned: 5, // ceil(219.7 / 55.25) = 4, N+1 = 5 node (Bao 281.2 =&gt; N=6, N+1=7 = safeMax)
    survivesSingleNodeLoss: true,
  },
  // 3. Tu co gian an toan: tin hieu I/O, cau chi DB + ngan sach, chong flapping, pre-scale + warm cache + lich ha (2 diem)
  autoscaling: {
    primarySignal: 'in_flight_and_p99', // KHONG chi CPU% cho API I/O-bound
    pgMaxConnections: 100,
    pgReservedAndAdmin: 15,
    poolPerNode: 12,
    preScaleNodes: 5, // Pre-scale khop Ke hoach N+1 = 5 node
    maxInstances: 7,  // &lt;= floor((100-15)/12) = 7 (du cho Bao N+1 = 7)
    max24hBudgetUsd: 60,
    costPerNodeHourUsd: 0.08,
    hysteresisAndCooldown: true,
    preScaleAndWarmCache: true,
    scaleDownScheduled: true,
  },
  // 4. Kinh te don vi ($/1k MAU) &amp; FinOps (4 nhan, canh bao bat thuong + san USD) (2 diem)
  finops: {
    requiredTags: ['service', 'env', 'owner', 'tier'],
    untaggedPct: 0,
    unitMetricTracked: 'USD_per_1k_MAU',
    currentUsdPer1kMau: 20.20,
    costDriftThresholdPct: 10,
    dailyAnomalyMultiplier: 1.75,
    dailyAnomalyFloorUsd: 20,
    monthlyForecastAlertPct: 115,
  },
  // 5. Bang chung thuc nghiem 5/5 cong Lab 2 &amp; nguyen tac Vung Xanh / Vung Do (2 diem)
  labProof: {
    gatesPassed: 5,
    failoverSliPct: 100.0,
    preScaleWarmMiss: 0,
    redZoneUntouched: ['N+1', 'DB_Standby', 'PITR_Backups'],
    greenZoneSavingsPct: 48.9,
  },
};

function check(title, maxPts, ok, detail) {
  const pts = ok ? maxPts : 0;
  console.log(&#96;[&#36;{ok ? 'DAT  ' : 'TRUOT'}] (&#36;{pts}/&#36;{maxPts}d) &#36;{title}&#96;);
  console.log(&#96;        -&gt; &#36;{detail}&#96;);
  return pts;
}

const f = hoSoMoc2.forecast;
const c = hoSoMoc2.capacity;
const a = hoSoMoc2.autoscaling;
const fi = hoSoMoc2.finops;
const lp = hoSoMoc2.labProof;

console.log('=== KIEM DUYET HO SO MOC DU AN 2 (MILESTONE 2 CAPACITY &amp; FINOPS SCORECARD) ===');
console.log(&#96;De tai: &#36;{hoSoMoc2.projectName}&#96;);
console.log('');

let total = 0;

// Muc 1 (2d)
const ok1 = f.filteredHealthAndBots
  &amp;&amp; f.peak10sRps &gt; f.peak1hRps
  &amp;&amp; f.peak10sWritePct &gt; 0
  &amp;&amp; f.scenarios.baseRps &gt; 0
  &amp;&amp; f.scenarios.planRps &gt; f.scenarios.baseRps
  &amp;&amp; f.scenarios.stormRps &gt; f.scenarios.planRps;
total += check(
  '1. Du bao tai da loc nhieu, co Dinh 10 giay, tach Write% va du 3 kich ban',
  2,
  ok1,
  &#96;Dinh 10s=&#36;{f.peak10sRps} req/s (Write &#36;{f.peak10sWritePct}%) | Co so=&#36;{f.scenarios.baseRps} / Ke hoach=&#36;{f.scenarios.planRps} / Bao=&#36;{f.scenarios.stormRps} req/s&#96;,
);

// Muc 2 (2d) — kiem tra nodesPlanned &gt;= ceil(planRps / effPerNode) + 1
const effPerNode = c.nodeKneeRps * (1 - c.headroomPct / 100);
const requiredPlanNodes = Math.ceil(f.scenarios.planRps / effPerNode) + 1;
const requiredStormNodes = Math.ceil(f.scenarios.stormRps / effPerNode) + 1;
const ok2 = c.usedKneeNotMax
  &amp;&amp; c.nodeKneeRps &gt; 0
  &amp;&amp; c.headroomPct &gt;= 25
  &amp;&amp; c.littleUsesWavg
  &amp;&amp; c.nodesPlanned &gt;= requiredPlanNodes
  &amp;&amp; c.survivesSingleNodeLoss;
total += check(
  '2. Nang luc theo Dau goi SLO (khong dung Max RPS), Headroom &gt;= 25%, Little dung W_avg &amp; N+1 khop Ke hoach',
  2,
  ok2,
  &#96;Dau goi=&#36;{c.nodeKneeRps} req/s | Headroom=&#36;{c.headroomPct}% | Du phong=&#36;{c.redundancyModel} (&#36;{c.nodesPlanned} node &gt;= &#36;{requiredPlanNodes} cho Ke hoach; Bao=&#36;{requiredStormNodes}) | Song sot mat 1 node=CO&#96;,
);

// Muc 3 (2d)
const usableConn = a.pgMaxConnections - a.pgReservedAndAdmin;
const maxByDb = Math.floor(usableConn / a.poolPerNode);
const maxByBudget = Math.floor(a.max24hBudgetUsd / (a.costPerNodeHourUsd * 24));
const safeMax = Math.min(maxByDb, maxByBudget);
const ok3 = a.primarySignal !== 'cpu_only'
  &amp;&amp; a.preScaleNodes &gt;= requiredPlanNodes
  &amp;&amp; a.preScaleNodes &lt;= safeMax
  &amp;&amp; a.maxInstances &gt; 0
  &amp;&amp; a.maxInstances &lt;= safeMax
  &amp;&amp; a.hysteresisAndCooldown
  &amp;&amp; a.preScaleAndWarmCache
  &amp;&amp; a.scaleDownScheduled;
total += check(
  '3. Autoscale co tin hieu I/O, khoa 2 cau chi DB/Ngan sach, chong flapping &amp; pre-scale + ha may',
  2,
  ok3,
  &#96;Tin hieu=&#36;{a.primarySignal} | preScale=&#36;{a.preScaleNodes} | max=&#36;{a.maxInstances} &lt;= safeMax=&#36;{safeMax} (DB:&#36;{maxByDb}, $:&#36;{maxByBudget}) | Pre-scale+Warm+ScaleDown=CO&#96;,
);

// Muc 4 (2d)
const has4Tags = ['service', 'env', 'owner', 'tier'].every((t) =&gt; fi.requiredTags.includes(t));
const ok4 = has4Tags
  &amp;&amp; fi.untaggedPct === 0
  &amp;&amp; fi.currentUsdPer1kMau &gt; 0
  &amp;&amp; fi.dailyAnomalyMultiplier &gt;= 1.5 &amp;&amp; fi.dailyAnomalyMultiplier &lt;= 2.5
  &amp;&amp; fi.dailyAnomalyFloorUsd &gt;= 10
  &amp;&amp; fi.monthlyForecastAlertPct &lt;= 120;
total += check(
  '4. Kinh te don vi ($/1k MAU), du 4 nhan FinOps (0% thieu nhan) &amp; canh bao bat thuong + san USD',
  2,
  ok4,
  &#96;4/4 nhan | Thieu nhan=&#36;{fi.untaggedPct}% | $&#36;{fi.currentUsdPer1kMau.toFixed(2)}/1k MAU | Bat thuong &gt;=&#36;{fi.dailyAnomalyMultiplier}x &amp; &gt;=$&#36;{fi.dailyAnomalyFloorUsd}/ngay | Du bao &gt;&#36;{fi.monthlyForecastAlertPct}%&#96;,
);

// Muc 5 (2d)
const ok5 = lp.gatesPassed === 5
  &amp;&amp; lp.failoverSliPct &gt;= 99.0
  &amp;&amp; lp.preScaleWarmMiss === 0
  &amp;&amp; lp.redZoneUntouched.length &gt;= 3
  &amp;&amp; lp.greenZoneSavingsPct &gt;= 20;
total += check(
  '5. Bang chung chay that 5/5 cong Lab 2 &amp; cat Vung Xanh giu nguyen Vung Do',
  2,
  ok5,
  &#96;Cong=&#36;{lp.gatesPassed}/5 | Failover SLI=&#36;{lp.failoverSliPct.toFixed(1)}% | Warm MISS=&#36;{lp.preScaleWarmMiss} | Giu Vung Do=&#36;{lp.redZoneUntouched.join('+')} | Tiet kiem=&#36;{lp.greenZoneSavingsPct}%&#96;,
);

console.log('');
console.log(&#96;&gt;&gt;&gt; TONG DIEM MOC DU AN 2: &#36;{total}/10 — &#36;{total &gt;= 8 ? 'DU DIEU KIEN SANG CHUONG 3 (SONG SOT QUA DINH TAI)' : 'CHUA DAT (&gt;= 8/10) — BO SUNG HO SO'} &lt;&lt;&lt;&#96;);</code></pre>
<pre><code class="language-bash">node chay/vhl-2-5-lab/03-moc-du-an-2-kiem-duyet.mjs</code></pre>
<div class="out">=== KIEM DUYET HO SO MOC DU AN 2 (MILESTONE 2 CAPACITY &amp; FINOPS SCORECARD) ===
De tai: LabFlow (FPTU Lab Booking &amp; Equipment Lending)

[DAT  ] (2/2d) 1. Du bao tai da loc nhieu, co Dinh 10 giay, tach Write% va du 3 kich ban
        -&gt; Dinh 10s=135.2 req/s (Write 53.7%) | Co so=175.8 / Ke hoach=219.7 / Bao=281.2 req/s
[DAT  ] (2/2d) 2. Nang luc theo Dau goi SLO (khong dung Max RPS), Headroom &gt;= 25%, Little dung W_avg &amp; N+1 khop Ke hoach
        -&gt; Dau goi=85 req/s | Headroom=35% | Du phong=N+1 (5 node &gt;= 5 cho Ke hoach; Bao=7) | Song sot mat 1 node=CO
[DAT  ] (2/2d) 3. Autoscale co tin hieu I/O, khoa 2 cau chi DB/Ngan sach, chong flapping &amp; pre-scale + ha may
        -&gt; Tin hieu=in_flight_and_p99 | preScale=5 | max=7 &lt;= safeMax=7 (DB:7, $:31) | Pre-scale+Warm+ScaleDown=CO
[DAT  ] (2/2d) 4. Kinh te don vi ($/1k MAU), du 4 nhan FinOps (0% thieu nhan) &amp; canh bao bat thuong + san USD
        -&gt; 4/4 nhan | Thieu nhan=0% | $20.20/1k MAU | Bat thuong &gt;=1.75x &amp; &gt;=$20/ngay | Du bao &gt;115%
[DAT  ] (2/2d) 5. Bang chung chay that 5/5 cong Lab 2 &amp; cat Vung Xanh giu nguyen Vung Do
        -&gt; Cong=5/5 | Failover SLI=100.0% | Warm MISS=0 | Giu Vung Do=N+1+DB_Standby+PITR_Backups | Tiet kiem=48.9%

&gt;&gt;&gt; TONG DIEM MOC DU AN 2: 10/10 — DU DIEU KIEN SANG CHUONG 3 (SONG SOT QUA DINH TAI) &lt;&lt;&lt;</div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 2 — Đạt khi:</strong></p>
  <ul>
    <li>Repo Git của bạn có tag <code>milestone-2</code> chứa <code>docs/milestone-2-capacity-finops.md</code> (dự báo 10 giây sạch nhiễu &amp; 3 kịch bản, cỡ hoá Đầu gối SLO &amp; <code>N+1</code> theo Kế hoạch, cầu chì kép autoscale &amp; lịch pre-warm/hạ máy, bảng tách tiền đơn vị &amp; ma trận Xanh/Đỏ) cùng bản script Lab 2 do bạn tự vá.</li>
    <li>Bạn lưu đủ cả hai bản output TRƯỚC (<code>0/5</code>) và SAU (<code>5/5</code>) chạy trên máy mình (ghi rõ hệ điều hành và phiên bản Node).</li>
    <li><code>03-moc-du-an-2-kiem-duyet.mjs</code> sau khi thay bằng số liệu đề tài của bạn in tối thiểu <strong>8/10</strong> (mục tiêu <strong>10/10</strong>).</li>
  </ul>
</div>
<p>Bước tiếp theo sau Mốc dự án 2: làm bài kiểm tra 8 câu <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-6-quiz">Kiểm tra Chương 2 (Bài 2.6)</a>, rồi bước vào <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">Chương 3 — Sống sót qua đỉnh tải</a> (bạn cũng sẽ học kỹ các công cụ thử tải chuyên dụng ở <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>, tự co giãn trên cụm container ở <a href="/courses/kubernetes">Kubernetes</a> và phòng thủ tấn công biên ở <a href="/courses/ddos-protection">DDoS Protection</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Tạo thư mục làm việc, chạy <code>npm init -y &amp;&amp; npm pkg set type=module &amp;&amp; npm i ioredis</code>, lưu <code>cong-cu/redis-tam.mjs</code> và <code>chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs</code>, rồi chạy <code>node chay/vhl-2-5-lab/01-khoi-dau-chuong-2-hong.mjs</code> để tự sinh <code>labflow-c2-events.jsonl</code> và ghi lại 5 chỉ số TRƯỚC (<code>0/5</code>).</li>
    <li>Chép <code>01-khoi-dau-chuong-2-hong.mjs</code> sang tệp riêng của bạn và tự sửa lần lượt Cổng 1 → 5 theo Gợi ý Bậc 1 → 2 → 3 trước khi đối chiếu với <code>02-loi-giai-chuong-2-chuan.mjs</code>.</li>
    <li>Chạy <code>CLUSTER_NODES=2 WARM_REDIS=0 CUT_RED_ZONE=1 node chay/vhl-2-5-lab/02-loi-giai-chuong-2-chuan.mjs</code> để tận mắt thấy Cổng 2, 3 và 5 trượt ngay lập tức (<code>2/5</code>), rồi chạy lại với cấu hình mặc định để xác nhận <code>5/5 cong DAT</code>.</li>
    <li>Cập nhật <code>hoSoMoc2</code> trong <code>chay/vhl-2-5-lab/03-moc-du-an-2-kiem-duyet.mjs</code> cho đề tài bạn đã đăng ký và chạy tới khi in <code>10/10 — DU DIEU KIEN SANG CHUONG 3</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Tệp tự vá của bạn in <code>5/5 cong DAT</code>, bạn đã tự kiểm chứng lần chạy phá 3 cổng (<code>2/5</code>) bằng biến môi trường, và bộ chấm Mốc dự án 2 cho đề tài riêng của bạn in <code>10/10</code> được commit dưới tag <code>milestone-2</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Peak-of-Peak 10 s (Đỉnh của đỉnh 10 giây)</span><span class="v">Cửa sổ 10 giây bùng phát gắt nhất nằm bên trong giờ cao điểm — ở tập log mẫu tự sinh của bài này là <code>218,2×</code> đỉnh giờ; hệ thống thật khác nhau rất nhiều nên phải tự đo từ log của chính mình.</span></div>
  <div class="kv"><span class="k">SLO Knee (Mốc đầu gối đạt SLO)</span><span class="v">Mức RPS cao nhất một node gánh được trước khi độ trễ hàng đợi bẻ gập lên đe doạ p99 SLO — đầu vào chuẩn để cỡ hoá số máy.</span></div>
  <div class="kv"><span class="k">Headroom &amp; N+1 (Khoảng dư &amp; dự phòng N+1)</span><span class="v">Phần sức tải chủ động chừa trống trên mỗi máy cho đợt bùng ngắn/deploy cộng thêm ít nhất một máy dự phòng để mất một máy không vỡ SLO.</span></div>
  <div class="kv"><span class="k">Little’s Law (Định luật Little: <code>L = λ × W_avg</code>)</span><span class="v">Số request đồng thời trung bình bằng tốc độ đến nhân thời gian xử lý trung bình — tuyệt đối không thay <code>p99</code> vào vị trí <code>W_avg</code>.</span></div>
  <div class="kv"><span class="k">Dual Autoscale Fuse (Cầu chì kép tự co giãn)</span><span class="v">Khoá trần <code>maxInstances = min(max_by_db, max_by_budget)</code> để tự co giãn không làm nổ kết nối PostgreSQL hay cháy ngân sách 24 giờ.</span></div>
  <div class="kv"><span class="k">Pre-Scale + Pre-Warm (Tăng trước &amp; làm nóng trước)</span><span class="v">Bật sẵn máy và nạp sẵn các khoá nóng vào Redis trước giờ mở bán, luôn đi kèm lịch hạ máy sau cao điểm.</span></div>
  <div class="kv"><span class="k">Unit Economics (Kinh tế đơn vị: <code>$/1k MAU</code>)</span><span class="v">Chi phí hạ tầng quy đổi theo mỗi 1.000 người dùng hoạt động (hoặc 1 triệu request thành công), lật tẩy trôi chi phí ngầm mà tổng hoá đơn che giấu.</span></div>
  <div class="kv"><span class="k">Green vs. Red Cut Zones (Vùng Xanh vs. Vùng Đỏ)</span><span class="v">Phân tách khoản được tối ưu an toàn (5 khoản ẩn: egress, log, rác mồ côi, replica/pre-scale, staging) khỏi nền móng độ tin cậy cấm cắt (<code>N+1</code>, standby DB, sao lưu PITR).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Lọc sạch <code>2.880</code> dòng <code>/healthz</code> và <code>2.500</code> bot quét lúc 03:00 xoá bỏ đỉnh ảo 03h và làm lộ Đỉnh 10 giây thật của LabFlow là <code>135,2 req/s</code> (gấp <code>218,2×</code> đỉnh giờ ở tập log mẫu này) với <code>53,7%</code> Write, tạo ra dải 3 kịch bản tăng trưởng YoY rõ ràng (<code>175,8 / 219,7 / 281,2 req/s</code>).</li>
  <li>Đưa thẳng kịch bản Kế hoạch (<code>219,7 req/s</code>) vào cỡ hoá Đầu gối SLO (<code>85 req/s</code> + <code>35%</code> headroom = <code>55,25/node</code> ⇒ <code>N = 4</code>, <strong><code>N+1 = 5</code> node</strong>; Bão <code>281,2 ⇒ 7</code> node) và dùng đúng <code>W_avg</code> trong Định luật Little (<code>L = 7,29</code>) giữ <strong>100,0%</strong> SLI sau khi giết nóng Node #5 ở <code>220 req/s</code> (GET, <code>p99 = 40,5 ms</code>, <code>0</code> timeout) — thay vì sập còn <code>13,5%</code> SLI và <code>238</code> timeout trên cụm 2 node theo Max RPS.</li>
  <li>Khoá cầu chì kép (<code>safeMax = min(7, 31) = 7</code> node, <code>84/85</code> kết nối DB), chặn flapping bằng Hysteresis + Cooldown (<code>14 → 2</code> lần), và pre-scale <strong>5 node</strong> kèm làm nóng 5 khoá <strong>Redis 8.2.2</strong> kéo SLI giờ G từ <code>1,4%</code> (nguyên nhân chính là thiếu năng lực trên 1 node dưới giả định <code>CPU_sim=28%</code> mù, nặng thêm vì cache lạnh) lên <strong>100,0%</strong> (<code>p99 = 24,5 ms</code>, <code>0</code> MISS) cùng lịch hạ máy ở <code>T+60m</code>.</li>
  <li>Nén thật bằng <code>node:zlib</code> giảm payload 40 phòng tới <strong>-94,6%</strong> (<code>8,87 → 0,48 KB</code>); dọn đủ 5 khoản ẩn tách tiền theo Bài 2.4 hạ hoá đơn minh hoạ <strong>-48,9%</strong> (<code>$1.120,50 → $572,30</code>); mục tiêu 4/4 nhãn, cờ trôi <code>+19,0%</code> <code>$/1k MAU</code> và cảnh báo bất thường theo ngày (có chặn <code>dailyHistory.length &gt;= 7 &amp;&amp; !anomalyDay</code>) phát hiện lỗi rò tiền Ngày 12 sớm hơn 5 ngày so với tĩnh 80% (cứu <code>$216,00</code>).</li>
  <li>Trên cụm HTTP + Redis 8.2.2 thật ở <code>220 req/s</code>, cắt Vùng Đỏ xuống <code>$399,90/th</code> (thật sự rẻ hơn <code>$172,40</code> trên bảng tính!) làm SLI sập còn <code>8,9%</code> và đội giá thực lên <strong><code>$31,65/1M OK</code></strong>, trong khi giữ Vùng Xanh sạch (<code>$572,30/th</code>, 2 node <code>N+1</code> đọc cache + buffer gzip trên Redis) hạ giá thực gần 8 lần còn <strong><code>$4,01/1M OK</code></strong> và sống sót mất 1/2 node app ở <strong>100,0%</strong> SLI khi Redis sống và nóng.</li>
  <li>Mốc dự án 2 khoá chặt dự báo sạch nhiễu, cỡ hoá Đầu gối + <code>N+1</code> khớp Kế hoạch, cầu chì kép + lịch làm nóng, kinh tế đơn vị tách khoản và bằng chứng chạy thật 5/5 cổng trước khi bước vào các tuyến phòng thủ đỉnh tải của Chương 3.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Mục lục đầy đủ</span><span class="lc-sub">Tài liệu chính thức miễn phí của Google về dự báo tải, khoảng dư năng lực, chết dây chuyền và lập kế hoạch năng lực hằng ngày.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Hướng dẫn chính thức về miền lỗi, dự phòng N+1, thử tải và điều chỉnh năng lực an toàn khi nhu cầu thay đổi.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Loạt bài vận hành chuyên sâu của kỹ sư Amazon về cách ly tải, chống quá tải, bộ đệm và tránh vòng phản hồi co giãn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/12721/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tóm tắt sự cố chính thức AWS us-east-1 (07/12/2021)</span><span class="lc-sub">Bản tóm tắt chính thức cho thấy một thao tác tự động tăng dung lượng có thể kích hoạt hành vi bất thường gây nghẽn mạng nội bộ.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Cách Discord lưu hàng nghìn tỷ tin nhắn</span><span class="lc-sub">Nghiên cứu điển hình thật về việc giảm từ 177 nút Cassandra xuống 72 nút ScyllaDB đồng thời cải thiện mạnh độ trễ p99.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức GitLab — Sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bằng chứng thực tế vì sao sao lưu và dự phòng CSDL luôn nằm trong Vùng Đỏ cấm cắt và phải được kiểm chứng liên tục.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Chapter 2 quiz|||2.6 — Kiểm tra Chương 2",
      slug: "vhl-2-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 2: dự báo mùa vụ và Đỉnh của đỉnh 10 giây, đầu gối SLO và điểm gãy, Định luật Little và Coordinated Omission, headroom và N+1, tín hiệu autoscale I/O và cầu chì DB/ngân sách, pre-scaling kèm làm nóng Redis, hoá đơn ẩn và kinh tế đơn vị $/1k MAU, FinOps và cắt chi phí Vùng Xanh vs Vùng Đỏ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Chapter Quiz</span>
<h2>Check whether your capacity forecasts, headroom math, autoscaling fuses, and FinOps calls hold up</h2>
<p class="lead">Eight scenario-based questions covering every capacity and cost decision in Chapter 2 in 18 minutes. Answer from memory first; the questions follow the exact order of lessons 2.1 through 2.5 so you can pinpoint which formula, signal, or cost boundary still needs practice before moving to Chapter 3 (Surviving the Peak).</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> If a scenario trips you up, revisit the matching lesson before starting Chapter 3: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">2.1 Forecasting load &amp; Peak-of-Peak</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">2.2 Node capacity, headroom &amp; N+1</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">2.3 Autoscaling, fuses &amp; pre-scaling</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">2.4 Cost per user &amp; FinOps</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-5-lab">2.5 Chapter 2 lab</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can separate organic YoY growth from seasonality, clean <code>/health</code> checks and scanner bots out of access logs (while still tracking bots at the edge), detect Read-to-Write ratio flips at opening time, measure 10-second Peak-of-Peak instead of hourly averages or whole-day <code>p95</code>, and present a 3-scenario forecast band (Base / Plan <code>1.25&times;</code> / Storm <code>1.60&times;</code>) rather than one single number (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a>).</li>
  <li>I can step-load a single node with an open-loop generator to separate the SLO Knee from the Breaking Point (Cliff, where goodput drops backwards), pair a conservative knee rating with early <code>503</code> load shedding against surprise bursts, and size clusters with headroom + <code>N+1</code> / 3-AZ redundancy without exceeding PostgreSQL&rsquo;s <code>max_connections - 3</code> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lessons 2.1</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">2.2</a>).</li>
  <li>I can apply Little&rsquo;s Law (<code>L = &lambda; &times; W_avg</code> — never plugging in <code>p99</code>) to explain why a slow database exhausts concurrency/DB connection pools even when incoming traffic stays flat, and spot Coordinated Omission when closed-loop tools like <code>ab -c 16</code> throttle themselves and report <code>failed = 0</code> on an overloaded server (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>).</li>
  <li>I can pick I/O-aware autoscale signals (<code>inFlight/node</code>, queue depth, <code>p99</code>) instead of blind <code>CPU%</code> or <code>RAM%</code> (which, during a memory leak, only spawns more leaking clones), shorten time-to-ready with slim images/warm pools + <code>/ready</code> gates + warmup exclusion, prevent flapping with Hysteresis + scale-in Cooldown, and lock dual safety fuses: <code>safeMax = min(max_by_db, max_by_budget)</code> (using PgBouncer transaction pooling — adding <code>?pgbouncer=true</code> when PgBouncer is older than 1.21 or has not enabled <code>max_prepared_statements</code> — plus a separate <code>DIRECT_URL</code> for Prisma migrations when scaling further) (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>).</li>
  <li>I can decide when Scheduled Pre-scaling beats Reactive or Predictive scaling (whenever <code>T_ramp &lt; T_warmup</code>), pre-warm Redis keys BEFORE the opening bell so cold cache misses do not breach <code>p99</code> SLOs, and schedule automatic scale-down after the event so temporary nodes do not burn money all month (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>).</li>
  <li>I can audit the 5 hidden operational bills (Read Replica, API/Media Egress &amp; Cross-AZ, DEBUG/<code>/health</code> logs, orphaned disks/snapshots, 24/7 Staging), separate healthy growth from hidden cost drift with <code>$/1k MAU</code>, enforce 4 FinOps tags + Daily Anomaly alerts (<code>&gt;= 1.75&times;</code> 7-day median AND <code>&gt;= $20/day</code> floor) + Forecast <code>&gt; 115%</code>, and cut only Green-Zone waste while protecting Red-Zone <code>N+1</code>, DB Standby, and PITR backups (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lessons 2.4</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-5-lab">2.5</a>).</li>
</ul>

<h3>Quick term refresher</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PAR &amp; Peak-of-Peak</span><span class="v">Peak-to-Average Ratio measured down to 10-second / 1-second windows so opening-bell spikes are not erased by hourly averages or whole-day <code>p95</code> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Lesson 2.1</a>).</span></div>
  <div class="kv"><span class="k">Knee vs. Breaking Point (Cliff)</span><span class="v">The Knee is where <code>p99</code> starts curving up while still meeting SLO; past the Cliff, timeouts spike and goodput collapses backwards (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>).</span></div>
  <div class="kv"><span class="k">Coordinated Omission</span><span class="v">A closed-loop load generator (like <code>ab -c N</code>) waiting for slow replies and silently slowing its own arrival rate, hiding queue blowups (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>).</span></div>
  <div class="kv"><span class="k">Headroom &amp; N+1 / 3-AZ</span><span class="v">Spare capacity reserved for microbursts, deploys, and losing one node (or one AZ out of 3 at +50% overhead vs. 2-AZ 2N at +100%) (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>).</span></div>
  <div class="kv"><span class="k">Flapping, Hysteresis &amp; Cooldown</span><span class="v">Rapid scale-out/scale-in oscillation stopped by separating scale-out/in thresholds (Hysteresis) and enforcing a scale-in waiting window (Cooldown) (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>).</span></div>
  <div class="kv"><span class="k">Dual Safety Fuses (safeMax)</span><span class="v">Hard ceiling <code>min(max_by_db, max_by_budget)</code> stopping autoscaling or EDoS attacks from exhausting PostgreSQL connections or burning the monthly budget (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Lesson 2.3</a>).</span></div>
  <div class="kv"><span class="k">Unit Economics ($/1k MAU)</span><span class="v">Infrastructure cost per 1,000 Monthly Active Users (or per 1k bookings / 1M OK requests) that distinguishes healthy growth from silent cost drift (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>).</span></div>
  <div class="kv"><span class="k">Green Zone vs. Red Zone Cuts</span><span class="v">Green cuts remove waste (gzip, R2 media, DEBUG logs, orphans, Staging hours); Red cuts risk either immediate SLI collapse and &gt;4&times; cost per 1M OK (dropping <code>N+1</code> alongside Redis/gzip) or long outages / data loss on primary failure or accidental deletion (cutting DB Standby or PITR) (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>).</span></div>
</div>

<h3>How Chapter 2 connects</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 2.1</span>
    <span class="lz-t">Forecast, clean logs &amp; 10s Peak</span>
    <span class="lz-d">Separate YoY growth from seasonality, strip <code>/health</code> &amp; bots, measure 10s Peak-of-Peak + Write flip, publish 3 scenarios, and pair forecasts with early <code>503</code> shedding.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.2</span>
    <span class="lz-t">Knee, Little&rsquo;s Law &amp; N+1</span>
    <span class="lz-d">Measure 1-node SLO Knee vs. Cliff, expose <code>ab</code> Coordinated Omission with open-loop Little&rsquo;s Law (<code>W_avg</code>), budget headroom, and survive losing 1 node at peak.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.3</span>
    <span class="lz-t">Autoscale signals, fuses &amp; pre-scale</span>
    <span class="lz-d">Scale I/O apps on <code>inFlight</code>/<code>p99</code>, shrink warm-up, stop flapping with Hysteresis + Cooldown, cap <code>safeMax</code> by DB &amp; budget, and pre-scale + pre-warm Redis + schedule scale-down.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.4</span>
    <span class="lz-t">Hidden bills, $/1k MAU &amp; FinOps</span>
    <span class="lz-d">Uncover the 5 hidden bills, catch cost drift via <code>$/1k MAU</code>, enforce 4 tags + Daily Anomaly alerts with a USD floor, and cut Green waste without touching Red reliability.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 2.5</span>
    <span class="lz-t">5-gate Lab &amp; Milestone 2</span>
    <span class="lz-d">Upgrade a broken <code>0/5</code> plan to a verified <code>5/5</code> Capacity &amp; FinOps package on real HTTP + Redis 8.2.2 while respecting GET-only scope and Redis SPOF limits.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — the three mistakes learners miss most in Chapter 2.</strong> First, trusting smooth averages: sizing from hourly peaks, whole-day <code>p95</code>, or closed-loop <code>ab</code> results hides 10-second opening bursts and queue explosions, while plugging <code>p99</code> instead of <code>W_avg</code> into Little&rsquo;s Law distorts pool sizing. Second, treating autoscaling as magic: triggering an I/O-bound Node.js tier on <code>CPU &gt;= 70%</code> stays blind until queues die, omitting <code>safeMax</code> lets spikes exhaust PostgreSQL <code>max_connections</code>, and pre-scaling nodes without pre-warming Redis (or scheduling scale-down) still breaches <code>p99</code> or burns cash all month. Third, mistaking a smaller monthly invoice for real savings: dropping <code>N+1</code> alongside Redis and gzip sent SLI down to 11.7% and more than quadrupled cost per 1M successful requests, while cutting DB Standby or PITR stays invisible during normal operation yet leads to long outages or data loss when the primary fails or data is deleted by mistake.</p>
</div>

<h3>What interviewers will ask</h3>
<div class="note-ct">
  <ul>
    <li><strong>Missed Q1–Q2?</strong> Expect forecasting &amp; load-curve drills: <em>&ldquo;Why does whole-day 10s <code>p95</code> miss a registration spike, why is under-forecasting asymmetric against over-forecasting, and how do you separate a node&rsquo;s SLO Knee from its Cliff?&rdquo;</em></li>
    <li><strong>Missed Q3–Q4?</strong> Expect Little&rsquo;s Law &amp; autoscaling questions: <em>&ldquo;How can a slow DB exhaust your app pool when traffic is flat, why did <code>ab -c 16</code> show zero failures, why is <code>CPU%</code> blind on Express, and how do you stop autoscaling flapping?&rdquo;</em></li>
    <li><strong>Missed Q5–Q6?</strong> Mid/Senior loops probe fuses &amp; unit economics: <em>&ldquo;How do you compute <code>maxInstances</code> against PostgreSQL <code>max_connections</code> and EDoS, why did pre-scaled nodes with cold Redis still break <code>p99</code>, and how do you tell healthy bill growth from cost drift?&rdquo;</em></li>
    <li><strong>Missed Q7–Q8?</strong> Expect FinOps &amp; production-audit scenarios: <em>&ldquo;Why pair a daily anomaly multiplier with a USD floor and app-level counters, what belongs in the Green vs. Red cost-cut zones, and why can&rsquo;t a warm-Redis GET benchmark justify shrinking a write-heavy registration cluster?&rdquo;</em></li>
  </ul>
</div>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Table of Contents</span><span class="lc-sub">Foundational chapters on capacity planning, handling overload, load shedding, and keeping reliability tied to real numbers.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Official guidance on quota and connection limits, Multi-AZ redundancy, scaling strategies, and workload failure isolation.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&rsquo; Library</span><span class="lc-sub">Production deep dives on avoiding overload, load shedding, graceful degradation, and keeping distributed systems stable at peak.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — How Discord Stores Trillions of Messages</span><span class="lc-sub">Real-world case study of migrating from 177 Cassandra nodes to 72 ScyllaDB nodes (with Rust data services and request coalescing) while sharply reducing p99 latency.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Kiểm tra chương</span>
<h2>Kiểm xem dự báo tải, phép tính headroom, cầu chì autoscale và quyết định FinOps đã thật sự vững chưa</h2>
<p class="lead">Tám câu hỏi tình huống tổng hợp mọi quyết định lập kế hoạch năng lực và chi phí của Chương 2 trong 18 phút. Hãy trả lời bằng trí nhớ trước; các câu đi theo đúng thứ tự từ Bài 2.1 tới Bài 2.5 để bạn nhận ra ngay công thức, tín hiệu hay ranh giới chi phí nào còn mờ trước khi sang Chương 3 (Sống sót qua đỉnh tải).</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8.</strong> Câu nào làm bạn phân vân, hãy mở lại đúng bài tương ứng trước khi sang Chương 3: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">2.1 Dự báo tải &amp; Đỉnh của đỉnh</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">2.2 Năng lực 1 node, headroom &amp; N+1</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">2.3 Tự co giãn, cầu chì &amp; tăng trước</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">2.4 Chi phí đơn vị &amp; FinOps</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-5-lab">2.5 Lab chương 2</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi tách được tăng trưởng hữu cơ YoY khỏi mùa vụ, lọc sạch <code>/health</code> và bot quét khỏi access log (nhưng vẫn theo dõi bot riêng ở biên), phát hiện cú lật tỉ trọng Đọc/Ghi lúc mở cổng, đo Đỉnh của đỉnh 10 giây thay vì tin trung bình giờ hay <code>p95</code> cả ngày, và báo cáo dải 3 kịch bản (Cơ sở / Kế hoạch <code>1,25&times;</code> / Bão <code>1,60&times;</code>) thay vì một con số đơn lẻ (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a>).</li>
  <li>Tôi chạy được thử tải từng bậc mô hình mở trên một node để phân biệt Đầu gối đạt SLO (Knee) với Điểm gãy (Cliff — nơi thông lượng OK tụt ngược), ghép mốc định mức đầu gối với bỏ tải sớm <code>503</code> để chống cú sốc vượt dự báo, và cỡ hoá cụm kèm khoảng dư headroom + dự phòng <code>N+1</code> / 3-AZ mà không làm cạn <code>max_connections - 3</code> của PostgreSQL (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">2.2</a>).</li>
  <li>Tôi vận dụng được Định luật Little (<code>L = &lambda; &times; W_avg</code> — tuyệt đối không lắp <code>p99</code>) để giải thích vì sao CSDL chậm làm cạn pool kết nối dù lưu lượng đến đứng yên, và bắt quả tang bẫy Coordinated Omission khi công cụ mô hình đóng như <code>ab -c 16</code> tự hãm tốc độ rồi báo <code>failed = 0</code> trên máy chủ đang quá tải (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>).</li>
  <li>Tôi chọn được tín hiệu tự co giãn hợp với app nặng I/O (<code>inFlight/node</code>, độ dài hàng đợi, <code>p99</code>) thay vì <code>CPU%</code> mù hay <code>RAM%</code> (khi app rò bộ nhớ, scale-out chỉ đẻ thêm bản sao cũng bị rò), rút thời gian khởi động bằng ảnh nhẹ/warm pool + cổng <code>/ready</code> + loại trừ CPU lúc warmup, chặn dao động bật–tắt bằng Hysteresis + Cooldown giảm máy, và khoá cầu chì kép <code>safeMax = min(max_by_db, max_by_budget)</code> (dùng PgBouncer transaction pooling — thêm <code>?pgbouncer=true</code> khi PgBouncer cũ hơn 1.21 hoặc chưa bật <code>max_prepared_statements</code> — và tách <code>DIRECT_URL</code> cho Prisma migrate khi cần nâng trần) (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>).</li>
  <li>Tôi phân biệt được khi nào Tăng máy trước theo lịch (Scheduled Pre-scaling) thắng Phản ứng và Dự báo (mỗi khi <code>T_tang_tai &lt; T_khoi_dong</code>), làm nóng khoá Redis TRƯỚC giờ G để cache lạnh không phá vỡ <code>p99</code> SLO, và đặt sẵn lịch hạ máy sau sự kiện để tránh đốt tiền cả tháng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>).</li>
  <li>Tôi kiểm toán được 5 khoản hoá đơn ẩn (Read Replica, API/Media Egress &amp; Cross-AZ, log DEBUG/<code>/health</code>, đĩa/snapshot mồ côi, Staging chạy 24/7), phân biệt tăng trưởng khoẻ với trôi chi phí ngầm qua <code>$/1k MAU</code>, áp đủ 4 nhãn FinOps + cảnh báo bất thường ngày (<code>&gt;= 1,75&times;</code> trung vị 7 ngày VÀ sàn <code>&gt;= $20/ngày</code>) + dự báo <code>&gt; 115%</code>, và chỉ cắt rác Vùng Xanh mà giữ nguyên Vùng Đỏ gồm <code>N+1</code>, DB Standby và sao lưu PITR (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-5-lab">2.5</a>).</li>
</ul>

<h3>Nhắc nhanh thuật ngữ Chương 2</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PAR &amp; Peak-of-Peak (Tỉ lệ đỉnh/TB &amp; Đỉnh của đỉnh)</span><span class="v">Đo lưu lượng xuống cửa sổ 10 giây / 1 giây để cú mở cổng không bị trung bình giờ hay <code>p95</code> cả ngày xoá nhòa (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Bài 2.1</a>).</span></div>
  <div class="kv"><span class="k">Knee vs. Cliff (Đầu gối SLO vs. Điểm gãy)</span><span class="v">Đầu gối là nơi <code>p99</code> bắt đầu cong lên nhưng vẫn đạt SLO; qua Điểm gãy, timeout nổ tung và thông lượng OK tụt ngược (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>).</span></div>
  <div class="kv"><span class="k">Coordinated Omission (Bỏ sót đồng bộ)</span><span class="v">Bẫy của máy tạo tải mô hình đóng (như <code>ab -c N</code>) tự hãm nhịp gửi theo máy chủ chậm, che giấu hoàn toàn vụ tràn hàng đợi (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>).</span></div>
  <div class="kv"><span class="k">Headroom &amp; N+1 / 3-AZ (Khoảng dư &amp; dự phòng)</span><span class="v">Năng lực chừa cho microburst, deploy và mất 1 máy (hoặc mất 1 AZ trên 3 AZ tốn +50%, so với 2 AZ kiểu 2N tốn +100%) (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>).</span></div>
  <div class="kv"><span class="k">Flapping, Hysteresis &amp; Cooldown (Dao động bật–tắt)</span><span class="v">Vòng bật/tắt máy liên tục được chặn bằng hai ngưỡng tăng–giảm tách xa (Hysteresis) và cửa sổ chờ khi giảm máy (Cooldown) (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>).</span></div>
  <div class="kv"><span class="k">Dual Safety Fuses (Cầu chì kép safeMax)</span><span class="v">Trần cứng <code>min(max_by_db, max_by_budget)</code> chặn autoscale hoặc tấn công EDoS làm cạn kết nối PostgreSQL hay cháy ngân sách (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-3-autoscale">Bài 2.3</a>).</span></div>
  <div class="kv"><span class="k">Unit Economics (Kinh tế đơn vị $/1k MAU)</span><span class="v">Chi phí hạ tầng trên mỗi 1.000 người dùng hoạt động tháng (hoặc 1k đặt chỗ / 1M request OK) giúp phân biệt tăng trưởng khoẻ với trôi chi phí (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>).</span></div>
  <div class="kv"><span class="k">Green Zone vs. Red Zone (Cắt Vùng Xanh vs. Đỏ)</span><span class="v">Vùng Xanh dọn rác (gzip, R2 media, log DEBUG, đĩa mồ côi, giờ Staging); cắt Vùng Đỏ gồm bỏ <code>N+1</code> cùng Redis/gzip (kéo SLI còn 11,7%, giá mỗi 1M OK tăng hơn 4 lần) hoặc cắt DB Standby/PITR (chạy bình thường không lộ, nhưng khi máy chính hỏng hay xoá nhầm thì ngừng lâu hoặc mất dữ liệu) (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>).</span></div>
</div>

<h3>Mạch kiến thức Chương 2</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 2.1</span>
    <span class="lz-t">Dự báo, lọc log &amp; Đỉnh 10 giây</span>
    <span class="lz-d">Tách tăng trưởng YoY khỏi mùa vụ, lọc <code>/health</code> &amp; bot, đo Đỉnh 10 giây + cú lật Write%, chốt 3 kịch bản và ghép lưới bỏ tải sớm <code>503</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.2</span>
    <span class="lz-t">Đầu gối, Little &amp; dự phòng N+1</span>
    <span class="lz-d">Đo Đầu gối SLO vs. Điểm gãy trên 1 node, bóc mẽ Coordinated Omission của <code>ab</code> bằng Định luật Little (<code>W_avg</code>), tính headroom và sống sót khi mất 1 máy.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.3</span>
    <span class="lz-t">Tín hiệu co giãn, cầu chì &amp; tăng trước</span>
    <span class="lz-d">Co giãn app I/O theo <code>inFlight</code>/<code>p99</code>, rút thời gian khởi động, chặn flapping bằng Hysteresis + Cooldown, khoá <code>safeMax</code> theo DB/tiền, tăng trước + làm nóng Redis + hạ máy.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.4</span>
    <span class="lz-t">Hoá đơn ẩn, $/1k MAU &amp; FinOps</span>
    <span class="lz-d">Bóc 5 khoản hoá đơn ẩn, bắt cost drift qua <code>$/1k MAU</code>, áp 4 nhãn + cảnh báo bất thường ngày có sàn USD, và cắt rác Vùng Xanh mà giữ trọn Vùng Đỏ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 2.5</span>
    <span class="lz-t">Lab 5 cổng &amp; Mốc dự án 2</span>
    <span class="lz-d">Nâng hồ sơ Chương 2 từ trượt <code>0/5</code> lên đạt <code>5/5</code> trên HTTP + Redis 8.2.2 thật, đồng thời nhận rõ giới hạn thử tải chỉ-GET và điểm lỗi đơn Redis.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — ba lỗi dễ đánh lừa nhất trong bài kiểm tra Chương 2.</strong> Thứ nhất, tin vào những con số trơn tru: cỡ hoá theo đỉnh giờ, <code>p95</code> cả ngày hay kết quả mô hình đóng của <code>ab</code> sẽ bỏ sót trọn cơn bão 10 giây mở cổng và vụ tràn hàng đợi, còn lắp <code>p99</code> thay cho <code>W_avg</code> vào Định luật Little sẽ làm méo phép tính kết nối. Thứ hai, coi tự co giãn là phép màu: đặt ngưỡng <code>CPU &gt;= 70%</code> cho tầng Node.js nặng I/O sẽ mù hoàn toàn tới lúc hàng đợi chết, quên khoá <code>safeMax</code> sẽ để đợt tăng tải làm cạn <code>max_connections</code> của PostgreSQL, còn tăng trước 5 máy mà quên làm nóng Redis (hoặc quên lịch hạ máy) vẫn vỡ <code>p99</code> hoặc đốt tiền suốt tháng. Thứ ba, nhìn hoá đơn tháng giảm rồi tưởng đã tiết kiệm: bỏ <code>N+1</code> cùng Redis/gzip làm SLI còn 11,7% và giá mỗi 1M request OK tăng hơn 4 lần; còn cắt DB Standby hay sao lưu PITR không hiện ra khi chạy bình thường, nhưng khi máy chính hỏng hoặc xoá nhầm thì ngừng lâu hoặc mất dữ liệu.</p>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="note-ct">
  <ul>
    <li><strong>Sai Câu 1–2?</strong> Hay gặp câu xoáy dự báo và đường cong tải: <em>&ldquo;Vì sao <code>p95</code> 10 giây cả ngày bỏ lọt đỉnh mở đăng ký, vì sao dự báo thiếu bất đối xứng nặng hơn dự báo thừa, và phân biệt Đầu gối SLO với Điểm gãy thế nào?&rdquo;</em></li>
    <li><strong>Sai Câu 3–4?</strong> Hay bị hỏi Định luật Little và autoscale: <em>&ldquo;Vì sao CSDL chậm làm cạn pool kết nối dù lưu lượng đứng yên, tại sao <code>ab -c 16</code> lại báo 0 lỗi, vì sao <code>CPU%</code> mù với Express và chặn flapping ra sao?&rdquo;</em></li>
    <li><strong>Sai Câu 5–6?</strong> Vòng Mid/Senior hay xoáy cầu chì và kinh tế đơn vị: <em>&ldquo;Tính trần <code>maxInstances</code> chống cạn kết nối PostgreSQL <code>max_connections</code> và EDoS thế nào, vì sao đã pre-scale 5 máy nhưng Redis lạnh vẫn vỡ <code>p99</code>, và phân biệt tăng trưởng khoẻ với cost drift ra sao?&rdquo;</em></li>
    <li><strong>Sai Câu 7–8?</strong> Hay gặp câu hỏi FinOps và kiểm duyệt thực chiến: <em>&ldquo;Vì sao cảnh báo bất thường ngày phải kèm sàn USD và bộ đếm ngay trong app, thứ gì thuộc Vùng Xanh vs. Vùng Đỏ, và vì sao một bài test GET trên Redis nóng không thể dùng để rút cụm ngày mở đăng ký xuống còn 2 máy?&rdquo;</em></li>
  </ul>
</div>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Mục lục (Table of Contents)</span><span class="lc-sub">Tài liệu gốc về lập kế hoạch năng lực, xử lý quá tải, bỏ bớt tải sớm và ra quyết định vận hành dựa trên số đo.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Hướng dẫn chính thức về hạn mức kết nối, dự phòng Multi-AZ, chiến lược co giãn và cô lập lỗi ở quy mô lớn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&rsquo; Library</span><span class="lc-sub">Loạt bài kỹ thuật chuyên sâu về tránh quá tải, bỏ bớt tải sớm, suy giảm có chủ đích và giữ hệ thống vững qua đỉnh tải.</span></span>
</a>
<a class="link-card" href="https://discord.com/blog/how-discord-stores-trillions-of-messages" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Discord Engineering — Cách Discord lưu hàng nghìn tỷ tin nhắn</span><span class="lc-sub">Nghiên cứu thực tế chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB (kèm tầng data services bằng Rust gom request trùng) đồng thời cắt mạnh độ trễ p99.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1080,
        "questions": [
          {
            "question": "Before LabFlow's semester registration day, two separate pre-event analyses reveal:\n- Sample log (16,909 lines across 2 days): unfiltered logs mix 2,880 /health checks (spread all day) and 1,900 scanner bots concentrated at 03:00 (making 03:00 look like a fake normal-day peak); after cleaning, Write share jumps from 10.9% at 14:00 (normal) to 48.3% at 08:00 (registration — 31.3x more POSTs).\n- Separate 24h simulated event dataset (33,450 events): daily avg = 0.39 req/s, hourly peak = 3.61 req/s (9.3x), 10-second Peak-of-Peak = 366.50 req/s (946.7x; Write 10s PAR = 2,629.6x), while the whole-day 10-second p95 is only 0.80 req/s.\nWhich forecasting and sizing decision avoids ALL of these traps?|||Trước ngày mở đăng ký học kỳ của LabFlow, hai phân tích riêng biệt cho thấy:\n- Log mẫu (16.909 dòng trong 2 ngày): log chưa lọc trộn 2.880 lượt /health (rải đều cả ngày) và 1.900 bot quét dồn lúc 03h (tạo đỉnh ngày thường giả lúc 03h); sau khi lọc, tỉ trọng Write nhảy từ 10,9% lúc 14h (ngày thường) lên 48,3% lúc 08h (ngày đăng ký — tăng 31,3x số lệnh POST).\n- Bộ sự kiện mô phỏng riêng 24h (33.450 sự kiện): TB ngày = 0,39 req/s, đỉnh giờ = 3,61 req/s (9,3x), Đỉnh của đỉnh 10 giây = 366,50 req/s (946,7x; PAR Write 10 giây = 2.629,6x), trong khi p95 10 giây cả ngày chỉ là 0,80 req/s.\nQuyết định dự báo và cỡ hoá nào tránh được CẢ LOẠT bẫy này?",
            "options": [
              "Size capacity from whole-day 10-second p95 (0.80 req/s) plus a 25% margin, keeping scanner bots inside organic logs so forecasts automatically absorb security overhead.|||Cỡ hoá năng lực theo p95 10 giây cả ngày (0,80 req/s) cộng biên 25%, giữ nguyên bot quét trong log hữu cơ để dự báo tự động tính sẵn phần tải bảo mật.",
              "Strip /health and bots (track bots at edge), size Read/Write from 10s Peak-of-Peak in a 3-scenario band (Base/1.25x/1.60x), or stagger openings (cut 10s peak 8.2x).|||Lọc /health và bot (theo dõi bot ở biên), cỡ hoá Đọc/Ghi từ Đỉnh 10s kèm dải 3 kịch bản (Cơ sở/1,25x/1,60x), hoặc chia đợt mở cổng (giảm đỉnh 10s tới 8,2x).",
              "Average hourly peaks across the last 3 months to project linear growth for next semester, and apply the normal-day 10.9% Write share to size the PostgreSQL primary.|||Lấy trung bình đỉnh giờ của 3 tháng gần nhất để ngoại suy tăng trưởng tuyến tính cho kỳ sau, rồi áp tỉ trọng Write ngày thường 10,9% để cỡ hoá nút PostgreSQL chính.",
              "Multiply the unfiltered hourly peak (3.61 req/s) by a flat 10x factor to cover bursts, and compare Lunar New Year seasonality by the exact same Gregorian calendar week.|||Nhân đỉnh giờ chưa lọc (3,61 req/s) với hệ số cứng 10x để phủ đột biến, và so sánh mùa vụ Tết Âm lịch bằng cách khớp đúng cùng tuần Dương lịch giữa các năm."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Lesson 2.1 Demos 1–3 proved four core rules: (1) In the 16,909-line sample log, unfiltered /health checks (spread all day) and 03:00 scanner bots distort normal-day baselines and PAR — filter them out of organic forecasts while monitoring bots separately at the edge; (2) Normal-day Write share (10.9%) flips to 48.3% (31.3x POSTs) at registration opening, so Read and Write capacity must be planned separately; (3) In the separate 24h simulated event dataset (33,450 events), whole-day 10s p95 (0.80 req/s) is the most tempting trap (Option A): a day has 8,640 10-second windows, so the top 5% (432 windows = 72 min) pushes the entire opening surge outside p95, whereas 10s Peak-of-Peak hits 366.50 req/s (101.5x the hourly peak); staggering openings (STAGGER_SEC=300) shrinks the 10s peak 8.2x (and Write 12.1x) without new hardware; (4) Always report a 3-scenario band (Base 1.00x / Plan 1.25x / Storm 1.60x — noting 1.25x and 1.60x are hand-picked safety margins, not statistical P90/P99 quantiles) and align Lunar New Year to the lunar holiday date rather than the Gregorian week (Option D).|||VI: Demo 1–3 Bài 2.1 chứng minh bốn nguyên tắc: (1) Trong tệp log mẫu 16.909 dòng, không lọc /health (rải đều cả ngày) và bot quét dồn lúc 03h làm méo nền ngày thường và PAR — phải tách chúng khỏi dự báo hữu cơ trong khi vẫn theo dõi bot riêng ở biên; (2) Tỉ trọng Write ngày thường (10,9%) lật thành 48,3% (tăng 31,3x lệnh POST) lúc mở cổng, nên phải dự báo Đọc và Ghi tách biệt; (3) Ở bộ sự kiện mô phỏng riêng 24h (33.450 sự kiện), chọn p95 10 giây cả ngày (0,80 req/s) là cái bẫy hấp dẫn nhất (Phương án A): một ngày có 8.640 cửa sổ 10 giây nên nhóm 5% cao nhất (432 cửa sổ = 72 phút) đẩy trọn cơn bão mở cổng ra ngoài p95, trong khi Đỉnh 10 giây vọt 366,50 req/s (gấp 101,5x đỉnh giờ); chia đợt mở cổng (STAGGER_SEC=300) hạ đỉnh 10 giây 8,2x (và Write 12,1x) mà không tốn thêm máy; (4) Luôn báo cáo dải 3 kịch bản (Cơ sở 1,00x / Kế hoạch 1,25x / Bão 1,60x — ghi rõ 1,25x và 1,60x là hệ số biên an toàn chọn tay, không phải phân vị P90/P99 thống kê) và căn Tết Âm lịch theo ngày mùng 1 Tết thay vì tuần Dương lịch (Phương án D)."
          },
          {
            "question": "Two separate open-loop Poisson experiments run on two simulated LabFlow node:http servers with different capacities:\n- Server A (3 slots, ~120 req/s, $24/mo illustrative — forecast-miss test where actual spike hits 200 req/s = 2x forecast): without protection, SLI collapses to 29.6% (259 timeouts, recovery p99 = 211 ms); with early 503 load shedding on the SAME $24 Server A, SLI stays 70.4% (0 timeouts, peak p99 = 68 ms, recovery p99 = 28 ms).\n- Server B (6 slots, theoretical ceiling ~214 req/s — step-load test with SLO p99 <= 100 ms & error < 0.5%): 150 req/s gives p99 = 62.8 ms (0% err), 185 req/s gives p99 = 78.2 ms (0% err), 215 req/s jumps to p99 = 347.3 ms (12.7% err), and 250 req/s drops goodput backwards from 179.3 to 68.0 OK/s (71.3% err).\nWhich operational decision is CORRECT?|||Hai thí nghiệm tải mô hình mở (Poisson) độc lập chạy trên hai cấu hình máy chủ node:http mô phỏng khác nhau của LabFlow:\n- Máy A (3 khe, ~120 req/s, minh hoạ $24/tháng — thử dự báo thiếu khi đỉnh thực tế đạt 200 req/s = 2x dự báo): không lưới bảo vệ, SLI sập còn 29,6% (259 timeout, p99 pha Hồi kẹt 211 ms); bật bỏ tải sớm 503 trên CÙNG máy A $24 đó, SLI giữ 70,4% (0 timeout, p99 Đỉnh 68 ms, p99 Hồi 28 ms).\n- Máy B (6 khe, trần lý thuyết ~214 req/s — thử tăng tải từng bậc với SLO p99 <= 100 ms & lỗi < 0,5%): 150 req/s cho p99 = 62,8 ms (0% lỗi), 185 req/s cho p99 = 78,2 ms (0% lỗi), 215 req/s nhảy vọt p99 = 347,3 ms (12,7% lỗi), và 250 req/s làm thông lượng OK tụt ngược từ 179,3 xuống 68,0 OK/s (71,3% lỗi).\nQuyết định vận hành nào ĐÚNG?",
            "options": [
              "Rate Server B at its 214 req/s theoretical ceiling and disable 503 shedding so overflow requests wait in RAM until the spike passes rather than failing early.|||Định mức năng lực máy B ở trần lý thuyết 214 req/s và tắt bỏ tải sớm 503 để các request dư xếp hàng trong RAM chờ qua đợt đỉnh thay vì trả lỗi sớm.",
              "Buy 3x fixed server capacity permanently across all 12 months so forecasts never miss, because under-forecasting and over-forecasting carry identical linear risk.|||Mua cứng gấp 3 lần năng lực máy chủ cho cả 12 tháng để không bao giờ dự báo thiếu, vì dự báo thiếu và dự báo thừa đều gây rủi ro tài chính tuyến tính như nhau.",
              "Rate Server B at 185 req/s with 0% extra headroom because 185 req/s still passes p99 <= 100 ms with 0% errors, and let unbounded queues absorb sudden 2x bursts.|||Định mức máy B ở 185 req/s với 0% headroom bổ sung vì bậc 185 req/s vẫn đạt p99 <= 100 ms và 0% lỗi, rồi để hàng đợi không giới hạn hấp thụ cú vọt 2x bất ngờ.",
              "Under-forecasting breaks non-linearly (goodput collapses past the cliff); rate Server B at the 150 req/s knee (70% ceiling) and pair nodes with early 503 shedding.|||Dự báo thiếu gãy phi tuyến (qua điểm gãy thông lượng tụt ngược); hãy chốt định mức máy B ở đầu gối 150 req/s (70% trần) kèm lưới bỏ tải sớm 503 để bảo vệ pha hồi."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Lesson 2.1 Demo 4 (Server A, 3 slots) and Lesson 2.2 Demo 1 (Server B, 6 slots) demonstrated why forecast error is sharply asymmetric: over-forecasting wastes money linearly, whereas under-forecasting pushes a server past its Breaking Point (Cliff) where queuing delay grows proportional to rho / (1 - rho) — with rho being server utilization from 0 to 1, so latency explodes as rho approaches 1. On Server B (6 slots, ~214 req/s ceiling), crossing the Cliff at 215–250 req/s made goodput collapse backwards (179.3 -> 68.0 OK/s). Separately, on Server A (3 slots, ~120 req/s) hit by a 200 req/s surge without protection, piled-up queues kept recovery p99 stuck at 211 ms even after traffic dropped; turning on early 503 load shedding on that same $24 Server A protected served users (p99 68 ms, 0 timeouts, instant 28 ms recovery). Choosing the conservative Knee rating for Server B (150 req/s = 70% of ~214 req/s) preserves safety margin before the cliff, and pairing clusters with early 503 shedding handles surprise spikes gracefully. Option C is the most tempting mistake: on Server B, 185 req/s sits right at the edge of the SLO ceiling, leaving almost zero room for microbursts, deploys, or slight latency drift before plunging off the 215 req/s cliff.|||VI: Demo 4 Bài 2.1 (máy A, 3 khe) và Demo 1 Bài 2.2 (máy B, 6 khe) chứng minh sai số dự báo mang tính bất đối xứng gắt: dự báo thừa chỉ tốn tiền tuyến tính, còn dự báo thiếu đẩy máy qua Điểm gãy (Cliff) nơi thời gian chờ hàng đợi phình theo rho / (1 - rho) — trong đó rho là mức bận của máy (từ 0 đến 1), nên khi rho tiến sát 1 thì độ trễ tăng vọt. Trên máy B (6 khe, trần ~214 req/s), vượt Điểm gãy ở mức 215–250 req/s làm thông lượng thành công tụt ngược (179,3 -> 68,0 OK/s). Riêng trên máy A (3 khe, ~120 req/s) khi gặp đỉnh 200 req/s mà không có lưới bảo vệ, hàng đợi tồn đọng kéo p99 pha hồi phục kẹt tới 211 ms dù tải đã hạ; còn bật bỏ tải sớm 503 trên đúng máy A $24 đó giúp giữ mượt cho đa số người dùng (p99 68 ms, 0 timeout, hồi ngay về 28 ms). Chốt định mức bảo thủ cho máy B ở mốc Đầu gối (150 req/s = 70% trần ~214 req/s) chừa biên an toàn trước vách đá, kết hợp bỏ tải sớm 503 giúp đỡ các cú sốc vượt dự báo. Phương án C là bẫy hấp dẫn nhất: trên máy B, bậc 185 req/s đứng sát mép trần SLO, gần như không còn biên cho microburst, deploy hay biến động nhỏ trước khi rơi thẳng xuống vách đá 215 req/s."
          },
          {
            "question": "On a LabFlow server (12-slot pool) under FLAT open-loop traffic (lambda = 110 req/s), database latency W_db climbs from 20 ms to 160 ms:\n- Under open-loop load, required slots rise to 17.6 (> 12), queue spikes to L_peak = 64 with 45 timeouts and p99 = 629.8 ms.\n- Running ab -k -n 240 -c 16 against that SAME 160 ms server reports failed = 0, ok_rps = 70.7/s, W_avg = 226.5 ms, p99 = 326 ms.\n- Separately, under 225 req/s peak (each node ~95 req/s ceiling), losing 1 node in a 3-node (N) cluster crashes SLI to 68.8% (p99 = 346.4 ms), whereas a 4-node (N+1) cluster keeps 100.0% SLI (p99 = 60.8 ms).\nWhich diagnosis and cluster-sizing rule is CORRECT?|||Trên máy chủ LabFlow (pool 12 khe) dưới tải mô hình mở ĐỨNG YÊN (lambda = 110 req/s), độ trễ CSDL W_db tăng từ 20 ms lên 160 ms:\n- Dưới tải mở, số khe cần tăng lên 17,6 (> 12), hàng đợi vọt L_dinh = 64 kèm 45 timeout và p99 = 629,8 ms.\n- Chạy ab -k -n 240 -c 16 vào ĐÚNG máy chủ 160 ms đó lại báo failed = 0, ok_rps = 70,7/s, W_tb = 226,5 ms, p99 = 326 ms.\n- Riêng ở tải đỉnh 225 req/s (trần mỗi node ~95 req/s), mất 1 máy trên cụm 3 node (N) làm SLI rớt còn 68,8% (p99 = 346,4 ms), còn cụm 4 node (N+1) giữ 100,0% SLI (p99 = 60,8 ms).\nChẩn đoán và quy tắc cỡ hoá cụm nào ĐÚNG?",
            "options": [
              "Slow DB grows slots via Little's Law (L = lambda x W_avg), ab -c 16 hit Coordinated Omission (throttling to 70.7/s), and clusters need N+1 plus checking PG max_connections - 3.|||CSDL chậm nhân khe bận theo Định luật Little (L = lambda x W_avg), ab -c 16 dính Coordinated Omission (tự hãm 70,7/s), và cụm cần N+1 kèm kiểm trần PG max_connections - 3.",
              "ab's failed = 0 proves the 12-slot pool handles 160 ms DB latency; plug p99 into Little's Law (L = lambda x p99) to size pools and keep N = 3 since normal utilization is 79%.|||Kết quả failed = 0 của ab chứng tỏ pool 12 khe chịu tốt DB 160 ms; hãy lắp p99 vào Little (L = lambda x p99) để cỡ pool và giữ N = 3 vì mức dùng thường mới 79%.",
              "Raising ab concurrency to -c 32 eliminates Coordinated Omission permanently, and 2 AZs (2N) cut redundancy overhead in half compared to 3 AZs (+50%) while surviving an AZ loss.|||Tăng đồng thời của ab lên -c 32 sẽ bỏ hẳn Coordinated Omission, và chạy 2 AZ (2N) giảm một nửa chi phí dự phòng so với 3 AZ (+50%) mà vẫn chịu được mất cả 1 AZ.",
              "Little's Law only applies when arrival rate lambda rises; with lambda flat at 110 req/s, timeouts come from OS keep-alive limits so raising ulimit -n stops cascading failure.|||Định luật Little chỉ áp dụng khi lưu lượng lambda tăng; với lambda phẳng 110 req/s, timeout do trần keep-alive HĐH nên chỉ cần nâng ulimit -n là chặn chết dây chuyền."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Lesson 2.2 Demos 2–4 established three foundational mechanics: (1) Under Little's Law (L = lambda x W_avg, strictly using average latency W_avg — never p99), raising W_db from 20 ms to 160 ms under flat 110 req/s jumps required slots from 2.2 to 17.6 (> 12), overflowing the queue; (2) ApacheBench (ab -c 16) is a closed-loop generator capped at 16 in-flight connections, so it automatically throttled arrival rate down to 70.7 req/s (70.7 x 0.226s = 16.00) and masked the blowup with failed = 0 — the classic Coordinated Omission trap (raising -c to 32 still stays closed-loop); (3) Losing 1 node in an N=3 cluster pushed the remaining 2 nodes to 118% (cascading failure, SLI 68.8%), whereas N+1=4 held 79% and 100.0% SLI (across 3 AZs, surviving 1 lost AZ costs +50% overhead vs. +100% for 2-AZ 2N — Option C inverted this!); always reserve 3 connections for PostgreSQL's superuser_reserved_connections before adding nodes. Option B is the classic trap of trusting closed-loop load tests and misusing p99 in Little's Law.|||VI: Demo 2–4 Bài 2.2 chốt ba cơ chế nền tảng: (1) Theo Định luật Little (L = lambda x W_avg, bắt buộc dùng độ trễ trung bình W_avg — không dùng p99), tăng W_db từ 20 ms lên 160 ms dưới tải đứng yên 110 req/s đẩy số khe cần từ 2,2 lên 17,6 (> 12) làm tràn bể kết nối; (2) ApacheBench (ab -c 16) là máy phát mô hình đóng giữ tối đa 16 kết nối nên tự hãm tốc độ gửi xuống 70,7 req/s (70,7 x 0,226s = 16,00) rồi che giấu sự cố bằng failed = 0 — bẫy Coordinated Omission kinh điển (tăng -c lên 32 vẫn là mô hình đóng); (3) Mất 1 máy trên cụm N=3 đẩy 2 máy còn lại lên 118% (chết dây chuyền, SLI 68,8%), còn N+1=4 giữ 79% và 100,0% SLI (trên 3 AZ, chịu mất 1 AZ tốn +50% máy thay vì +100% của 2 AZ kiểu 2N — Phương án C đảo ngược tỷ lệ này!); luôn trừ 3 kết nối superuser_reserved_connections của PostgreSQL trước khi thêm node. Phương án B là bẫy phổ biến khi tin kết quả test mô hình đóng và lắp sai p99 vào công thức Little."
          },
          {
            "question": "LabFlow's I/O-bound Express cluster (2–5 nodes) hits a surge from 80 to 250 req/s:\n- Policy A (CPU >= 70%) sees simulated CPU peak at just 29.8%, triggers 0 scale-outs, queues 188 requests, and collapses to 24.6% SLI (1,015 timeouts).\n- Policy B (inFlight/node >= 3.2 or p99 > 90 ms) scales 2 -> 4 -> 5 nodes (SLI 100.0%, steady p99 = 42.9 ms).\n- In warm-up & stability tests, cold boot drops SLI to 56.6% (451 timeouts) vs. 100.0% for warm pool, and tight thresholds (out >= 75 / in <= 60, cooldown 0) cause 12 scale flips in 16 minutes.\nWhich autoscaling configuration fixes ALL THREE issues?|||Cụm Express nặng I/O của LabFlow (2–5 node) gặp đợt tăng tải từ 80 lên 250 req/s:\n- Chính sách A (CPU >= 70%) chỉ thấy CPU mô phỏng đạt đỉnh 29,8%, không scale lần nào (0 lần), dồn hàng đợi 188 request và sập còn 24,6% SLI (1.015 timeout).\n- Chính sách B (inFlight/node >= 3,2 hoặc p99 > 90 ms) co giãn 2 -> 4 -> 5 node (SLI 100,0%, p99 ổn định = 42,9 ms).\n- Ở bài đo khởi động & ổn định, cold boot kéo SLI xuống 56,6% (451 timeout) so với 100,0% của warm pool, còn ngưỡng sát nhau (tăng >= 75 / giảm <= 60, cooldown 0) gây 12 lần bật–tắt trong 16 phút.\nCấu hình tự co giãn nào giải quyết CẢ BA vấn đề?",
            "options": [
              "Lower CPU threshold from 70% to 25%, add RAM% >= 75% as an independent scale-out rule, and keep scale-in at <= 60 with 0 cooldown so idle containers terminate right away.|||Hạ ngưỡng CPU từ 70% xuống 25%, thêm luật scale-out độc lập theo RAM% >= 75%, và giữ ngưỡng giảm máy <= 60 kèm cooldown 0 để tắt ngay container rảnh sau mỗi nhịp giảm.",
              "Scale on inFlight/node and p99 with 0 cooldown, and include booting instances' startup CPU spikes in the cluster average right away so autoscaling reacts faster to bursts.|||Co giãn theo inFlight/node và p99 với cooldown 0, đồng thời tính ngay gai CPU lúc khởi động của máy mới vào trung bình cả cụm để bộ điều khiển phản ứng nhanh hơn.",
              "Scale on inFlight/node and p99 (never RAM% alone), cut warm-up via warm pools + /ready + warmup exclusion, and enforce Hysteresis (out >= 75 / in <= 45) + scale-in Cooldown.|||Co giãn theo inFlight/node và p99 (không scale riêng theo RAM%), rút warm-up bằng warm pool + /ready + loại trừ warmup, và áp Hysteresis (>= 75 / <= 45) + Cooldown giảm.",
              "Keep CPU >= 70% on Express, auto-add PostgreSQL read replicas whenever Express queues grow, and switch app scaling to RAM% whenever database query latency climbs sharply.|||Giữ nguyên CPU >= 70% ở tầng Express, tự động thêm bản sao đọc PostgreSQL mỗi khi hàng đợi Express tăng, và đổi co giãn tầng app sang RAM% khi độ trễ truy vấn CSDL tăng."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Lesson 2.3 Demos 1 & 2 showed why I/O-bound Node.js services break default CPU autoscaling: in-flight requests and DB pool slots stay occupied while waiting on I/O, even as CPU sits under 30%, so scaling must watch in-flight requests/queue depth and p99 latency (and NEVER scale out independently on RAM%, because a memory leak just spawns more leaking clones without fixing the leak). Shrinking warm-up latency (slim images, warm pools, gating traffic behind /ready, and excluding booting instances during instance warmup so their 100% boot CPU doesn't trigger phantom extra scale-outs) eliminates the 451-timeout cold-boot gap. Finally, asymmetric \"scale out fast, scale in slow\" with Hysteresis (out >= 75 / in <= 45) + scale-in Cooldown (3 min) cut 12 flapping events down to 1. Option A is the most tempting trap: lowering CPU% to 25% still mis-triggers on garbage collection/noise while RAM% scaling amplifies memory leaks and 0 cooldown keeps flapping alive.|||VI: Demo 1 & 2 Bài 2.3 chứng minh vì sao dịch vụ Node.js nặng I/O vô hiệu hoá autoscale theo CPU mặc định: các khe xử lý bận chờ I/O CSDL/mạng trong khi CPU chỉ dưới 30%, nên phải co giãn theo request đang xử lý (in-flight/hàng đợi) và độ trễ p99 (tuyệt đối KHÔNG scale-out độc lập theo RAM%, vì rò rỉ bộ nhớ sẽ chỉ nhân bản thêm các container bị rò). Rút thời gian sẵn sàng (ảnh gọn, warm pool, chỉ xả tải sau khi /ready xanh, và loại trừ máy đang khởi động trong cửa sổ warmup để gai CPU 100% lúc boot không kích thêm lượt scale oan) xoá khoảng trống 451 timeout của cold boot. Cuối cùng, nguyên tắc \"tăng nhanh, giảm chậm\" bằng Hysteresis (tăng >= 75 / giảm <= 45) + Cooldown giảm máy (3 phút) cắt 12 lần dao động xuống còn 1 lần. Phương án A rất dễ bị chọn: hạ CPU xuống 25% vẫn dễ kích nhầm theo GC/nhiễu, scale theo RAM% khuếch đại memory leak, còn cooldown 0 giữ nguyên bệnh flapping."
          },
          {
            "question": "Before LabFlow's 08:00:00 registration opening (traffic jumps 9x from 40 to 360 req/s in seconds):\n- PostgreSQL has max_connections = 100 (3 superuser reserved, 12 admin/jobs, direct app pool = 12/node); app nodes cost $0.08/h ($1.92/24h) and the 24h incident spend cap is 25% of $450/month ($112.50 -> 58 nodes).\n- At 08:00:00 (360 req/s): reactive autoscaling (2 -> 5 nodes, 2s warm-up) crashes to 24.0% SLI in the first 2 seconds (804 timeouts); pre-scaling 5 nodes with a COLD Redis cache hits 100% availability yet STILL breaches the p99 <= 100 ms SLO (p99 = 161.5 ms, 25 Redis MISS); pre-scaling 5 nodes + pre-warming Redis holds 100.0% SLI (p99 = 41.4 ms, 0 MISS).\nWhat maxInstances cap and event-day rollout plan are CORRECT?|||Trước giờ G mở đăng ký 08:00:00 của LabFlow (lưu lượng nhảy 9x từ 40 lên 360 req/s chỉ trong vài giây):\n- PostgreSQL có max_connections = 100 (3 superuser, 12 admin/jobs, pool nối thẳng = 12/node); máy app giá $0,08/giờ ($1,92/24h) và trần chi sự cố 24h là 25% của $450/tháng ($112,50 -> 58 node).\n- Lúc 08:00:00 (360 req/s): tự co giãn phản ứng (2 -> 5 node, warm-up 2s) sập còn 24,0% SLI trong 2 giây đầu (804 timeout); tăng trước 5 node nhưng cache Redis LẠNH đạt 100% availability nhưng VẪN vỡ SLO p99 <= 100 ms (p99 = 161,5 ms, 25 Redis MISS); tăng trước 5 node + làm nóng Redis giữ 100,0% SLI (p99 = 41,4 ms, 0 MISS).\nTrần maxInstances và kế hoạch giờ G nào ĐÚNG?",
            "options": [
              "Set maxInstances = 58 (the 24h budget fuse) so autoscaling has wide headroom against spikes, rely on reactive scaling at 08:00:00, and raise min to 5 permanently all month.|||Đặt maxInstances = 58 (cầu chì ngân sách 24h) để autoscale rộng tay đón đỉnh, dựa vào tự co giãn phản ứng lúc 08:00:00, và nâng cứng min lên 5 node cho suốt phần còn lại của tháng.",
              "Lock safeMax = min(floor(85/12)=7, 58) = 7 nodes (use PgBouncer + DIRECT_URL to scale higher), pre-scale 5 nodes AND pre-warm Redis before T=0, and schedule scale-down at T+60m.|||Khoá safeMax = min(floor(85/12)=7, 58) = 7 node (dùng PgBouncer + DIRECT_URL khi cần tăng trần), tăng trước 5 node VÀ làm nóng Redis trước T=0, kèm lịch hạ máy ở T+60m.",
              "Set maxInstances = 85 (one app node per usable DB connection), pre-scale 5 nodes at T-30m without pre-warming Redis so popular keys load naturally, and omit scheduled scale-down.|||Đặt maxInstances = 85 (mỗi node app một kết nối DB khả dụng), tăng trước 5 node lúc T-30m không làm nóng Redis để khoá hay đọc tự vào RAM, và bỏ bước đặt lịch hạ máy.",
              "Lock safeMax = 7 nodes, replace Scheduled Pre-scaling with Predictive Scaling for a one-off registration opening, and disable edge rate limits during the event to avoid false blocks.|||Khoá safeMax = 7 node, thay Tăng trước theo lịch bằng Tự co giãn dự báo (Predictive Scaling) cho đợt mở đăng ký đơn lẻ, và tắt giới hạn ở biên trong giờ G để tránh chặn nhầm."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Lesson 2.3 Demos 3 & 4 nailed both safety fuses and step-jump launches: (1) Usable PostgreSQL connections = 100 - 3 - 12 = 85, so direct Prisma pools of 12/node cap safeMax at min(floor(85/12)=7, 58) = 7 nodes (84/85 connections); uncapped EDoS or retry bugs (43 nodes = 516 connections) exhaust PostgreSQL connections (rejecting new clients with \"too many clients already\") and burn 6x cash; scaling past 7 nodes requires PgBouncer transaction pooling (adding ?pgbouncer=true on DATABASE_URL when PgBouncer is older than 1.21 or has not enabled max_prepared_statements > 0, plus DIRECT_URL for prisma migrate); (2) Because traffic jumps 9x faster than warm-up time (T_ramp < T_warmup), reactive scaling collapses to 24.0% SLI and Predictive Scaling fits recurring cycles rather than a one-off opening; Scheduled Pre-scaling + Redis pre-warming before T=0 eliminates both the 804 timeouts and the 25 cold-cache misses (p99 161.5 -> 41.4 ms), and scheduling scale-down at T+60m prevents paying 2.5x baseline compute all month (2 -> 5 nodes). Option A is the classic double trap: using the looser 58-node budget fuse causes node 8 (96 connections) to encroach on the 12 admin/jobs slots, and starting at node 9 (108 connections > 97 non-superuser slots) PostgreSQL rejects new connections (\"too many clients already\"), while leaving min=5 all month quietly inflates the bill 2.5x.|||VI: Demo 3 & 4 Bài 2.3 chốt cả cầu chì kép lẫn kịch bản mở cổng nhảy bậc: (1) Kết nối PostgreSQL khả dụng = 100 - 3 - 12 = 85, nên pool Prisma nối thẳng 12/node khoá safeMax = min(floor(85/12)=7, 58) = 7 node (84/85 kết nối); không có trần thì bot EDoS hay bug retry (43 node = 516 kết nối) làm cạn kết nối PostgreSQL (từ chối kết nối mới với lỗi \"too many clients already\") và cháy tiền gấp 6x; muốn vượt 7 node phải qua PgBouncer transaction pooling (thêm ?pgbouncer=true trên DATABASE_URL khi PgBouncer cũ hơn 1.21 hoặc chưa bật max_prepared_statements > 0, và tách DIRECT_URL cho prisma migrate); (2) Vì tải nhảy 9x nhanh hơn thời gian khởi động (T_tang_tai < T_khoi_dong), co giãn phản ứng sập còn 24,0% SLI còn Predictive Scaling chỉ hợp sóng lặp theo chu kỳ chứ không hợp đợt mở cổng đơn lẻ; Tăng trước theo lịch + làm nóng Redis trước T=0 xoá cả 804 timeout lẫn 25 lượt hụt cache lạnh (p99 161,5 -> 41,4 ms), và đặt lịch hạ máy ở T+60m tránh trả gấp 2,5x tiền máy suốt tháng (2 -> 5 node). Phương án A là bẫy kép: lấy trần ngân sách 58 node sẽ làm node thứ 8 (96 kết nối) lấn vào phần 12 khe admin/jobs, và từ node thứ 9 (108 kết nối > 97 khe không phải superuser) kết nối mới bị PostgreSQL từ chối (\"too many clients already\"), còn quên hạ min=5 làm đội chi phí nền 2,5x cả tháng."
          },
          {
            "question": "LabFlow's monthly FinOps review uncovers two contrasting patterns:\n- An invoice audit finds 5 hidden items (Read Replica, API/Media Egress & Cross-AZ, DEBUG + /health logs, orphaned disks/snapshots, 24/7 Staging) totaling $610.13 (51.8%) of a $1,177.13 illustrative bill. Real node:zlib tests shrink the 40-room JSON payload from 11.40 KB to 0.56 KB (-95.1% gzip), and moving media to zero-egress R2 saves $85.50/month.\n- Across 6 months: in T03, MAU grows 18k -> 26k (+44.4%), bill rises +41.2% ($530.01 -> $748.57), yet $/1k MAU DROPS -2.2% ($29.45 -> $28.79). In T05, MAU grows just +2.9% (34k -> 35k), bill rises +20.5% ($928.89 -> $1,119.23), and $/1k MAU JUMPS +17.0% ($27.32 -> $31.98; $/1k Bookings +53.8%).\nWhich diagnosis and cleanup plan is CORRECT?|||Báo cáo FinOps hằng tháng của LabFlow cho thấy hai diễn biến trái ngược:\n- Kiểm toán hoá đơn phát hiện 5 khoản ẩn (Read Replica, API/Media Egress & Cross-AZ, log DEBUG + /health, đĩa/snapshot mồ côi, Staging chạy 24/7) chiếm $610,13 (51,8%) trên tổng hoá đơn minh hoạ $1.177,13. Đo thật bằng node:zlib nén payload JSON 40 phòng từ 11,40 KB xuống 0,56 KB (-95,1% gzip), và chuyển media sang R2 miễn phí egress tiết kiệm $85,50/tháng.\n- Qua 6 tháng: ở T03, MAU tăng 18k -> 26k (+44,4%), tổng hoá đơn tăng +41,2% ($530,01 -> $748,57), nhưng $/1k MAU lại GIẢM -2,2% ($29,45 -> $28,79). Ở T05, MAU chỉ tăng +2,9% (34k -> 35k), hoá đơn tăng +20,5% ($928,89 -> $1.119,23), nhưng $/1k MAU VỌT +17,0% ($27,32 -> $31,98; $/1k Đặt phòng tăng +53,8%).\nChẩn đoán và kế hoạch dọn dẹp nào ĐÚNG?",
            "options": [
              "T03 is healthy growth ($/1k MAU -2.2%) while T05 is cost drift (+17.0%); clean hidden waste first (verify slot owners before dropping inactive slots; plain VACUUM usually won't shrink OS files) BEFORE buying Reserved Plans.|||T03 là tăng trưởng khoẻ ($/1k MAU -2,2%) còn T05 là trôi chi phí (+17,0%); dọn khoản ẩn trước (xác nhận chủ slot trước khi xoá; VACUUM không FULL thường không co file về HĐH) TRƯỚC khi mua Reserved Plans.",
              "T03 (+41.2% bill) is the real cost emergency because its bill jump is double T05's (+20.5%); remove the Read Replica and DB Standby right away and run plain VACUUM to return table disk space to the OS.|||T03 (hoá đơn +41,2%) mới là tình huống khẩn cấp vì tốc độ tăng hoá đơn gấp đôi T05 (+20,5%); hãy cắt ngay Read Replica cùng DB Standby và chạy VACUUM thường để trả dung lượng bảng về cho hệ điều hành.",
              "Neither month signals a problem because total spend rose alongside MAU; enable API gzip only, keep Staging running 24/7 for developer speed, and auto-drop every PostgreSQL replication slot showing active = false.|||Không tháng nào đáng lo vì tổng chi phí đều tăng cùng MAU; chỉ cần bật gzip cho API, giữ Staging chạy 24/7 cho tiện dev, và tự động xoá mọi pg_replication_slots đang có trạng thái active = false.",
              "T05 is still healthy because Gross Margin stayed strong at 73.4%; buy 3-year Reserved Instances for the 5-node pre-scaled fleet right away to discount compute before cleaning DEBUG logs or orphaned disks.|||T05 vẫn khoẻ vì biên lợi nhuận gộp còn cao ở mức 73,4%; hãy mua ngay gói cam kết Reserved 3 năm cho cả cụm 5 node đang pre-scale để giảm giá máy trước khi dọn log DEBUG hay ổ đĩa mồ côi."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Lesson 2.4 Demos 1 & 2 proved why reading total monthly invoices alone misleads operators: T03's +41.2% bill jump came from +44.4% MAU growth, so unit cost IMPROVED (-2.2% to $28.79/1k MAU); T05's smaller +20.5% bill jump hid serious cost drift (+17.0% $/1k MAU, +53.8% $/1k Bookings) while MAU barely grew +2.9%. Cleaning the hidden waste (gzip, R2 media, dropping DEBUG/health logs, scheduling Staging, reclaiming orphans — keeping the Read Replica at $0 savings; always confirming with the slot owner before dropping active = false pg_replication_slots since a temporarily disconnected standby/consumer also shows active = false, and knowing plain VACUUM marks space reusable and usually does not shrink OS files except empty trailing pages) saved about $441.19/month, plus $151.84 from scaling down pre-scaled app compute (avg 5 -> 2.4 nodes; always re-check headroom/N+1), for a combined $593.03 (-50.4%, $1,177.13 -> $584.10) without touching N+1, Standby, or PITR. Always optimize waste BEFORE locking into Reserved/Savings Plans (Option D locks in waste for years!). Option B is the classic total-bill trap that panics over healthy growth and assumes plain VACUUM reliably shrinks OS files.|||VI: Demo 1 & 2 Bài 2.4 chứng minh chỉ nhìn tổng hoá đơn tháng sẽ đọc ngược sự thật: hoá đơn T03 tăng +41,2% là nhờ MAU tăng +44,4% nên chi phí đơn vị TỐT LÊN (-2,2% còn $28,79/1k MAU); còn mức tăng nhỏ hơn +20,5% ở T05 lại che giấu trôi chi phí ngầm (+17,0% $/1k MAU, +53,8% $/1k Đặt phòng) khi MAU chỉ nhích +2,9%. Dọn các khoản ẩn (bật gzip, đưa media sang R2, bỏ log DEBUG//health, hẹn giờ Staging, thu hồi đĩa/snapshot mồ côi — riêng Read Replica giữ nguyên nên tiết kiệm $0; luôn xác nhận với chủ slot trước khi xoá pg_replication_slots active = false vì standby/consumer tạm mất mạng cũng hiện active = false, và nhớ VACUUM không FULL đánh dấu chỗ trống để tái sử dụng trong bảng nên thường không trả đĩa về HĐH, trừ trường hợp cắt được các trang rỗng ở cuối bảng) tiết kiệm khoảng $441,19, cộng hạ compute app $151,84 (pre-scale TB 5 -> 2,4 node; nhớ kiểm lại headroom/N+1), tổng cộng $593,03 (-50,4%, $1.177,13 -> $584,10) mà giữ nguyên N+1, Standby và PITR. Luôn dọn rác TRƯỚC khi mua Reserved/Savings Plans (Phương án D tự khoá chặt rác trong nhiều năm!). Phương án B là bẫy nhìn tổng hoá đơn kinh điển và kỳ vọng sai vào VACUUM thường."
          },
          {
            "question": "On an $800/month budget (~$21/day baseline), a Day 18 deploy bug spikes daily spend 2.9x to $62.73/day, and 26.7% ($227.80/mo) of resources lack the 4 FinOps tags (service, env, owner, tier). Meanwhile, two cost-cut proposals are tested on a real node:http + Redis cluster at 160 req/s:\n- Proposal B cuts to 1 node (dropping N+1, no Redis, no gzip, DEBUG logs): bill drops $372.66 -> $200.04, but SLI crashes to 11.7% (452 timeouts) and real cost jumps $2.25 -> $10.29 per 1M OK requests.\n- Proposal C keeps 2 nodes (N+1) + Redis ($45) + gzip + trimmed sampled logs: SLI stays 100.0% (p99 = 4.3 ms), bill drops -54.3% to $170.43, and real cost drops to $1.03 per 1M OK requests.\nWhich FinOps alerting and cost-cutting strategy is CORRECT?|||Trên ngân sách $800/tháng (nền ~$21/ngày), một lỗi deploy Ngày 18 đẩy chi tiêu ngày tăng 2,9x lên $62,73/ngày, đồng thời 26,7% ($227,80/tháng) tài nguyên thiếu 4 nhãn FinOps (service, env, owner, tier). Song song, hai đề xuất cắt chi phí được chạy đo thật trên cụm node:http + Redis ở 160 req/s:\n- Đề xuất B rút xuống 1 node (bỏ N+1, không Redis, không gzip, log DEBUG): hoá đơn giảm $372,66 -> $200,04, nhưng SLI sập còn 11,7% (452 timeout) và chi phí thực tăng vọt $2,25 -> $10,29 trên mỗi 1M request OK.\n- Đề xuất C giữ 2 node (N+1) + Redis ($45) + gzip + log gọn lấy mẫu: SLI giữ 100,0% (p99 = 4,3 ms), hoá đơn giảm -54,3% còn $170,43, và chi phí thực giảm còn $1,03 trên mỗi 1M request OK.\nChiến lược cảnh báo FinOps và cắt chi phí nào ĐÚNG?",
            "options": [
              "Rely solely on a static 80% monthly budget alert (avoiding early-month noise) without CI/CD tag checks, and pick Proposal B to cut compute from $175.20 to $58.40 until next semester's peak arrives.|||Chỉ dùng cảnh báo ngân sách tĩnh 80% tháng (tránh nhiễu đầu tháng) không cần ép nhãn CI/CD, và chọn Đề xuất B để cắt tiền máy từ $175,20 xuống $58,40 cho tới trước đợt cao điểm kỳ sau.",
              "Page on-call whenever daily spend exceeds 1.75x the 7-day median with NO USD floor so even tiny $2 -> $4 dev bumps alert immediately, and turn off DB Standby + PITR backups first because they serve zero live traffic.|||Gọi người trực ngay khi chi ngày vượt 1,75x trung vị 7 ngày KHÔNG cần sàn USD để bắt cả gai nhỏ $2 -> $4 ở môi trường dev, và tắt trước DB Standby + sao lưu PITR vì chúng không phục vụ lưu lượng trực tiếp.",
              "Rely on cloud Cost Explorer alone for sub-minute Denial-of-Wallet attack blocking, and apply Proposal C while deleting Redis to save another $45/month because 2 nodes with gzip alone keep p99 = 4.3 ms.|||Chỉ dựa vào cloud Cost Explorer để chặn tấn công đốt ví (Denial-of-Wallet) theo từng phút, và áp Đề xuất C nhưng xoá Redis để tiết kiệm thêm $45/tháng vì riêng 2 node bật gzip đã đủ giữ p99 = 4,3 ms.",
              "Enforce 4 CI/CD tags, pair Daily Anomaly (>= 1.75x median AND >= $20/day, saving 4 days / $154.02, + app caps for billing lag) with Forecast > 115%, and ship Green-Zone Proposal C keeping N+1, Standby, and PITR.|||Ép 4 nhãn CI/CD, ghép cảnh báo bất thường ngày (>= 1,75x trung vị VÀ >= $20/ngày — sớm 4 ngày / cứu $154,02 — cộng chốt trong app bù độ trễ cloud) kèm dự báo > 115%, và áp Vùng Xanh Đề xuất C giữ N+1, Standby, PITR."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Lesson 2.4 Demos 3 & 4 proved every piece of practical FinOps: (1) Enforcing 4 tags (service, env, owner, tier) at CI/CD stops 26.7% untagged/orphaned spend; (2) Static 80% alerts fired 4 days too late on Day 22 ($822.18), whereas Daily Anomaly (>= 1.75x 7-day median AND >= $20/day floor to silence tiny $2 -> $4 noise) caught Day 18 immediately ($668.16, saving 4 days / $154.02 — note that in this Day 18 scenario, the end-of-month forecast is only $843, still below the 115% = $920 threshold, so the Forecast alert has not fired yet); because cloud billing tools like Cost Explorer lag hours to ~24h, pair them with real-time app-level caps (like cuongthai.com's 2-tier daily AI spend cap & background jobs OFF by default); (3) Proposal B (dropping N+1 alongside Redis and gzip while leaving DEBUG logs on) looked cheaper on paper ($200.04) yet crashed SLI to 11.7% and more than quadrupled cost per 1M OK requests ($2.25 -> $10.29), while Green-Zone Proposal C cut the bill -54.3% ($170.43) AND lowered cost to $1.03/1M OK (just as Discord moved from 177 Cassandra nodes to 72 ScyllaDB nodes while cutting p99 latency — achieved by changing the database engine and adding Rust request coalescing, not by simply removing nodes — whereas GitLab Jan 2017 showed the catastrophic price of broken backups). Option B is a subtle trap: omitting the USD floor creates alert fatigue on trivial dev fluctuations, and cutting Standby/PITR violates the Red Zone (staying hidden in normal runs, yet causing long outages or data loss when the primary fails or data is deleted by mistake).|||VI: Demo 3 & 4 Bài 2.4 chứng minh đủ ba mảnh ghép FinOps thực chiến: (1) Ép đủ 4 nhãn (service, env, owner, tier) ngay trên CI/CD chặn 26,7% chi phí vô chủ/mồ côi; (2) Cảnh báo tĩnh 80% báo trễ 4 ngày tận Ngày 22 ($822,18), trong khi cảnh báo bất thường ngày (>= 1,75x trung vị 7 ngày VÀ sàn >= $20/ngày để chặn nhiễu $2 -> $4) bắt ngay Ngày 18 ($668,16, sớm 4 ngày / cứu $154,02 — lưu ý ở kịch bản Ngày 18 này, dự báo cuối tháng mới là $843, vẫn dưới ngưỡng 115% = $920 nên cảnh báo dự báo chưa kích); do dữ liệu hoá đơn cloud như Cost Explorer thường trễ nhiều giờ tới ~24h, phải ghép thêm chốt tự đo trong app (như trần tiền AI 2 mức và việc nền mặc định TẮT của cuongthai.com); (3) Đề xuất B (bỏ N+1 cùng Redis/gzip và để log DEBUG) trông rẻ trên giấy ($200,04) nhưng làm SLI sập còn 11,7% và đội giá thực gấp hơn 4 lần ($2,25 -> $10,29/1M OK), còn Vùng Xanh Đề xuất C vừa giảm hoá đơn -54,3% ($170,43) vừa kéo giá còn $1,03/1M OK (như Discord chuyển từ 177 nút Cassandra sang 72 nút ScyllaDB mà p99 giảm sâu — nhờ đổi cả hệ CSDL và thêm tầng Rust gom request trùng, chứ không phải chỉ cắt máy — còn GitLab 01/2017 chứng minh cái giá thảm khốc của sao lưu hỏng). Phương án B là bẫy tinh vi: bỏ sàn USD gây mệt mỏi cảnh báo từ biến động dev lặt vặt, còn tắt Standby/PITR vi phạm thẳng Vùng Đỏ (chạy bình thường không lộ, nhưng khi máy chính hỏng hoặc xoá nhầm thì ngừng lâu hoặc mất dữ liệu)."
          },
          {
            "question": "You audit a teammate's Chapter 2 Lab & Milestone 2 package for LabFlow (Plan = 219.7 req/s, Storm = 281.2 req/s, 10-second peak Write% = 53.7%):\n- (1) Gate 1 strips /healthz + 03:00 bots and outputs the 3-scenario band (175.8 / 219.7 / 281.2 req/s).\n- (2) Gate 2 sizes N = 4, N+1 = 5 nodes from Knee 85 req/s + 35% headroom (55.25/node), computes Little's Law using W_avg = 33.1 ms (L = 7.29), and survives losing 1 node at 220 req/s (SLI 100.0%, p99 = 40.5 ms).\n- (3) Gate 3 sets safeMax = min(7, 31) = 7 nodes, pre-scales 5 nodes + warms 5 Redis keys (0 MISS), and schedules scale-down to 2 nodes at T+60m.\n- (4) Gate 5 proves 2 app nodes + warm gzip Redis ($572.30/mo) pass a 220 req/s GET test even with 1 app node stopped (SLI 100.0%, p99 = 0.8 ms), so the teammate concludes: \"We only need 2 app nodes total for registration day and no further DB write test is needed.\"\nWhich audit verdict is ACCURATE?|||Bạn kiểm duyệt hồ sơ Lab Chương 2 & Mốc dự án 2 của một đồng đội cho LabFlow (Kế hoạch = 219,7 req/s, Bão = 281,2 req/s, tỉ trọng Write trong 10 giây đỉnh = 53,7%):\n- (1) Cổng 1 lọc /healthz + bot 03h và xuất đủ dải 3 kịch bản (175,8 / 219,7 / 281,2 req/s).\n- (2) Cổng 2 cỡ hoá N = 4, N+1 = 5 node từ Đầu gối 85 req/s + 35% headroom (55,25/node), tính Định luật Little bằng W_avg = 33,1 ms (L = 7,29), và sống sót khi mất 1 node ở 220 req/s (SLI 100,0%, p99 = 40,5 ms).\n- (3) Cổng 3 khoá safeMax = min(7, 31) = 7 node, pre-scale 5 node + làm nóng 5 khoá Redis (0 MISS), và đặt lịch hạ về 2 node ở T+60m.\n- (4) Cổng 5 chứng minh 2 node app + Redis gzip nóng ($572,30/tháng) vượt bài test GET 220 req/s ngay cả khi tắt 1/2 node app (SLI 100,0%, p99 = 0,8 ms), nên đồng đội kết luận: \"Ngày mở đăng ký chỉ cần tổng cộng 2 node app và không cần thử tải ghi CSDL nữa.\"\nNhận xét kiểm duyệt nào CHÍNH XÁC?",
            "options": [
              "All four items are production-ready: Gate 5 already proved 1 surviving app node serves 220 req/s at p99 = 0.8 ms, so cutting the registration-day cluster from 5 to 2 nodes safely saves 60% of compute.|||Cả bốn mục đều sẵn sàng cho production: Cổng 5 đã chứng minh 1 node app còn sống phục vụ tốt 220 req/s với p99 = 0,8 ms, nên rút cụm ngày mở đăng ký từ 5 xuống 2 node giúp tiết kiệm 60% tiền máy an toàn.",
              "Item (2) fails sizing math: 219.7 / 85 = 2.58 so N = 3 and N+1 = 4 nodes is strictly enough without adding 35% headroom, while Gate 5's 2-node conclusion holds because Redis buffers database writes too.|||Mục (2) tính sai cỡ cụm: 219,7 / 85 = 2,58 nên N = 3 và N+1 = 4 node là đã đủ chặt mà không cần cộng thêm 35% headroom, còn kết luận 2 node của Cổng 5 vẫn đúng vì Redis cũng đệm được lệnh ghi CSDL.",
              "Items (1)–(3) pass, but (4) is flawed: Gate 5 only tested GET with Redis alive & warm (without cache 1 node ~107 req/s collapses at 220 req/s), AND the 53.7% peak Writes were never load-tested on PostgreSQL.|||Mục (1)–(3) đạt, nhưng (4) sai nặng: Cổng 5 chỉ test GET khi Redis còn sống & nóng (mất cache 1 node ~107 req/s sập ở 220 req/s), VÀ 53,7% lệnh Write lúc đỉnh chưa từng được thử tải trên PostgreSQL.",
              "Item (3) fails safety: safeMax = 7 nodes leaves zero capacity for the Storm scenario (281.2 req/s), so maxInstances must be raised immediately to 31 without PgBouncer while Gate 5's 2-node sizing stands.|||Mục (3) không an toàn: safeMax = 7 node không đủ chỗ cho kịch bản Bão (281,2 req/s), nên phải nâng ngay maxInstances lên 31 mà chưa cần PgBouncer trong khi giữ nguyên kết luận 2 node của Cổng 5."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Lesson 2.5 explicitly separated the scope of Gate 2 (5 nodes for uncached ~32 ms work: ceil(219.7 / 55.25) = 4, N+1 = 5; Storm ceil(281.2 / 55.25) = 6, N+1 = 7 = safeMax, so Option D is mathematically wrong!) from Gate 5 (2 nodes for cached GET /api/rooms serving warm gzipped buffers from Redis in ~1 ms). Concluding from Gate 5 that registration day only needs 2 nodes hides TWO fatal blind spots: (1) Gate 5's 1-node failover only survived because Redis stayed alive and warm — without cache, 1 app node (3 slots / 28 ms ≈ 107 req/s) collapses under 220 req/s, making Redis a Single Point of Failure unless Redis runs HA or app/DB capacity backs it up; (2) Gate 2, 3, and 5 only sent GET requests, whereas Gate 1 proved 53.7% of the 10-second opening peak is Writes (POST /api/bookings) hitting PostgreSQL directly, which must be load-tested separately. Option A is the classic \"over-extrapolating a best-case loopback cache benchmark to production\" trap.|||VI: Bài 2.5 tách rõ phạm vi của Cổng 2 (5 node cho tác vụ không cache ~32 ms: ceil(219,7 / 55,25) = 4, N+1 = 5; kịch bản Bão ceil(281,2 / 55,25) = 6, N+1 = 7 = vừa khớp safeMax, nên Phương án D sai ngay từ phép tính!) với Cổng 5 (2 node cho route đọc GET /api/rooms lấy sẵn buffer gzip nóng từ Redis trong ~1 ms). Suy diễn từ Cổng 5 rằng ngày mở đăng ký chỉ cần 2 node giấu hai điểm mù chết người: (1) Lượt failover 1 node ở Cổng 5 chỉ sống sót nhờ Redis đang sống và nóng — mất cache là 1 node app (3 khe / 28 ms ≈ 107 req/s) sập ngay ở 220 req/s, biến Redis thành điểm lỗi đơn nếu không chạy HA hoặc đủ năng lực app/DB dự phòng; (2) Cổng 2, 3 và 5 mới chỉ bắn GET, trong khi Cổng 1 chứng minh 53,7% đỉnh 10 giây là lệnh Write (POST /api/bookings) đánh thẳng xuống PostgreSQL, bắt buộc phải thử tải ghi riêng. Phương án A là cái bẫy kinh điển \"ngoại suy bài đo cache nóng điều kiện đẹp nhất trên loopback sang toàn bộ production\"."
          }
        ]
      },
    },
  ],
};
