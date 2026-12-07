/**
 * van-hanh-he-thong-lon — Chapter 1 — SLIs, SLOs and error budgets in daily operations / Chương 1 — SLI, SLO và ngân sách lỗi trong vận hành hằng ngày
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-van-hanh-he-thong-lon/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T03:00. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — SLIs, SLOs and error budgets in daily operations|||Chương 1 — SLI, SLO và ngân sách lỗi trong vận hành hằng ngày",
  description: "Độ tin cậy là con số có chủ, không phải cảm giác.",
  lessons: [
    {
      title: "1.1 — 99.9% vs 99.99% vs 99.999%: minutes, money and what each nine demands|||1.1 — 99,9%, 99,99% hay 99,999%: số phút, số tiền và mỗi số 9 đòi hỏi gì",
      slug: "vhl-1-1-so-chin",
      type: "LESSON",
      isFreePreview: true,
      description: "Quy đổi từng số 9 sang đồng hồ vận hành và trần MTTR của con người, đo thật failover chậm vs nhanh trên 127.0.0.1, bóc tách chi phí hạ tầng + trực 24/7 cho số 9 thứ tư/thứ năm và lý do 100% là mục tiêu sai.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Reliability &amp; Operational Economics</span>
<h2>Every extra nine cuts your downtime budget by 10x — and multiplies what operations must build, staff, and pay for</h2>
<p class="lead">Saying “our system targets 99.99% uptime” takes two seconds in a slide deck, yet crossing from three nines (99.9%) to four nines (99.99%) changes almost everything about how you run production every day. In this lesson you will translate each nine into a hard operational clock (minutes, MTTR ceilings, and peak-hour request impact), measure on a live <code>127.0.0.1</code> proxy how slow health checks destroy the extra nine you paid for, break down the exact regional, automated-rollback, 24/7 on-call, and total cost (TCO) demands of the fourth and fifth nine, and prove why chasing 100% reliability actually makes systems more fragile.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5 — Availability in the contract (1/2)</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — SLOs, error budgets &amp; designing for failure</a>: the definitions of SLI, SLO, and SLA, the basic 30-day table, multi-window burn-rate alerts, serial vs. parallel formulas with Shared Fate on paper, circuit breakers, and bulkheads. We will <strong>not</strong> repeat those design-level exercises here. This lesson goes straight into the <strong>daily operations seat</strong>: human recovery speed vs. MTTR ceilings, live failover latency measurement, 24/7 staffing math, total cost per saved minute, and choosing the right nine per journey for <strong>LabFlow</strong>.</p></div>

<h3>1. Turning nines into an operations clock: minutes, MTTR ceilings, and human reaction limits</h3>
<p>Think of an <strong>SLO (Service Level Objective)</strong> like a high-speed train operator’s punctuality pledge, and the <strong>error budget</strong> (<code>100% - SLO</code>) like the exact number of delay minutes allowed per month for <em>everything combined</em>: track repairs, signal faults, bad weather, and driver handoffs. A commuter rail line promising 99% on-time service can absorb 7.2 hours of delays per 30-day month. A Shinkansen-class line promising 99.99% gets only <strong>4.32 minutes</strong> — barely enough time to reset a single track switch, let alone summon a technician from home.</p>

<p>In day-to-day operations, two numbers govern whether you can stay inside that clock:</p>
<ul>
  <li><strong>MTBF (Mean Time Between Failures)</strong>: on average, how long your service runs cleanly before something breaks (a bad deploy, an OOM kill, a dead disk, a provider hiccup).</li>
  <li><strong>MTTR (Mean Time To Recovery)</strong>: from the exact second users start seeing errors until service is fully healthy again. Crucially, MTTR is <strong>not</strong> just the command to restart a container — it is <code>Detection + Alerting &amp; Human Wake-up + Diagnosis + Rollback/Fix + Verification</code>.</li>
</ul>
<p>Availability connects those two numbers directly to the monthly downtime table with one straightforward approximation: <code>Availability ≈ MTBF / (MTBF + MTTR)</code>. In plain terms, <strong>MTBF</strong> tells you <em>how often</em> failures occur, and <strong>MTTR</strong> tells you <em>how many minutes</em> each failure eats out of your monthly budget. For a concrete numerical example: if your service runs cleanly for <strong>MTBF = 30 days (43,200 minutes)</strong> and then takes <strong>MTTR = 13 minutes</strong> to recover, your availability is <code>43,200 / (43,200 + 13) ≈ 99.97%</code> — comfortably inside 99.9% (43.2 min allowed), yet immediately failing 99.99% (4.32 min allowed). Every extra nine cuts your monthly downtime ceiling by a factor of 10, which slams straight into a biological wall: <strong>human reaction time</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Minute 0 → 1</span><span class="lz-t">Detection &amp; alert firing</span><span class="lz-d">Metrics scrape interval plus alert evaluation window notices 5xx spike and triggers the pager (~1 min).</span></div>
  <div class="lz-step"><span class="lz-k">Minute 1 → 4</span><span class="lz-t">Wake-up, MFA &amp; laptop open</span><span class="lz-d">An on-call engineer wakes up at 03:00, acknowledges the alert, unlocks the laptop, connects VPN, and opens dashboards (~3 min).</span></div>
  <div class="lz-step"><span class="lz-k">Minute 4 → 9</span><span class="lz-t">Triage &amp; log inspection</span><span class="lz-d">Check recent deploys, read error logs, confirm whether the cause is app code, database locks, or an upstream outage (~5 min).</span></div>
  <div class="lz-step"><span class="lz-k">Minute 9 → 13</span><span class="lz-t">Manual rollback &amp; verification</span><span class="lz-d">Run rollback script, wait for containers to start and pass health checks, confirm 5xx drops back to zero (~4 min). <strong>Total: 13 min = 301% of a 99.99% month!</strong></span></div>
</div>

<p>Look at that 13-minute timeline. Even a disciplined, fast engineer responding at 03:00 cannot physically finish a manual rollback inside the <strong>4.32-minute</strong> monthly allowance of 99.99%. That single calculation explains one of the most important rules in operations: <strong>99.9% can still tolerate careful human recovery; 99.99% mathematically forbids waiting for a human to fix common failures</strong>. Detection, traffic shifting, and rollback must happen automatically in seconds.</p>

<p>There is a second operational catch that static tables hide: <strong>time-based downtime vs. request-based error budget</strong>. In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Lesson 0.2</a>, we estimated LabFlow’s semester registration opening at 08:00 runs at roughly <strong>144x</strong> average monthly traffic (assuming ~120,000 requests/day average ≈ 1.39 req/s vs. ~200 req/s at registration open). If your SLO is measured by good requests over total valid requests (which is what real users experience — you will compute SLIs directly from logs in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>), then <strong>2 minutes down at 08:00 burns the same request budget as 288 minutes (4.8 hours) down during normal traffic</strong>!</p>

<h4>Run it yourself — Demo 1: compute operational clocks, human MTTR ceilings, and peak-hour budget burn</h4>
<p>Save as <code>chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs</code> and run with Node 22+ (no external packages needed). Try overriding <code>HUMAN_MTTR_MIN</code> or <code>PEAK_MULTIPLIER</code> via environment variables to test your own project:</p>

<pre><code class="language-javascript">// chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs
// Convert each nine into day/week/30d/365d/366d operational budgets, compare against
// human manual MTTR, and contrast off-peak vs. peak-hour request budget burn.
// Run on Node 22+ with zero dependencies:
//   node chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs
// Try changing assumptions:
//   HUMAN_MTTR_MIN=10 PEAK_MULTIPLIER=200 PEAK_OUTAGE_MIN=3 node chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs

const HUMAN_MTTR_MIN = Number(process.env.HUMAN_MTTR_MIN ?? 13); // 1m detect + 3m wake/open + 5m triage + 4m rollback
const PEAK_MULTIPLIER = Number(process.env.PEAK_MULTIPLIER ?? 144); // registration-day peak/avg ratio (Lesson 0.2)
const PEAK_OUTAGE_MIN = Number(process.env.PEAK_OUTAGE_MIN ?? 2); // 2-minute outage right at 08:00 registration open

const NINES = [99, 99.5, 99.9, 99.95, 99.99, 99.999];
const MIN_DAY = 24 * 60;
const MIN_WEEK = 7 * MIN_DAY;
const MIN_MONTH_30 = 30 * MIN_DAY;     // 43,200 minutes
const MIN_YEAR_365 = 365 * MIN_DAY;    // 525,600 minutes
const MIN_YEAR_366 = 366 * MIN_DAY;    // 527,040 minutes (leap year)

function fmtDuration(minutes) {
  if (minutes &gt;= 60) return &#96;&#36;{(minutes / 60).toFixed(2)} gio (&#36;{minutes.toFixed(1)}p)&#96;;
  if (minutes &gt;= 1) return &#96;&#36;{minutes.toFixed(2)} phut&#96;;
  return &#96;&#36;{(minutes * 60).toFixed(1)} giay&#96;;
}

console.log('=== PHAN 1: BANG QUY DOI SO 9 SANG DONG HO VAN HANH ===');
console.log('SLO (%)  | Moi ngay      | Moi tuan          | 30 ngay (thang)       | 365 ngay (nam)         | Nam nhuan 366 ngay');
console.log('-'.repeat(118));
for (const slo of NINES) {
  const err = 1 - slo / 100;
  console.log(
    &#96;&#36;{slo.toFixed(3).padStart(7)}% | &#96; +
    &#96;&#36;{fmtDuration(MIN_DAY * err).padEnd(13)} | &#96; +
    &#96;&#36;{fmtDuration(MIN_WEEK * err).padEnd(17)} | &#96; +
    &#96;&#36;{fmtDuration(MIN_MONTH_30 * err).padEnd(21)} | &#96; +
    &#96;&#36;{fmtDuration(MIN_YEAR_365 * err).padEnd(22)} | &#96; +
    &#96;&#36;{fmtDuration(MIN_YEAR_366 * err)}&#96;
  );
}

console.log('&#92;n=== PHAN 2: TRAN MTTR VA SU THAT VE PHAN UNG CUA CON NGUOI (30 NGAY) ===');
console.log(&#96;Gia dinh MTTR khi nguoi truc xu ly bang tay = &#36;{HUMAN_MTTR_MIN} phut&#96;);
console.log('  (1p phat hien + 3p danh thuc/mo may + 5p doc log + 4p rollback va kiem tra)');
console.log('SLO (%)  | Ngan sach 30d     | Tran MTTR (1 vu/th) | Tran MTTR (2 vu/th) | 1 vu tay 13p dot (% NS) | Con nguoi kip khong?');
console.log('-'.repeat(122));
for (const slo of [99.5, 99.9, 99.95, 99.99, 99.999]) {
  const budgetMin = MIN_MONTH_30 * (1 - slo / 100);
  const pctHuman = (HUMAN_MTTR_MIN / budgetMin) * 100;
  const verdict =
    pctHuman &lt;= 35 ? 'DU KIP (con du dia)' :
    pctHuman &lt;= 100 ? 'SAT TRAN (chi 1 vu)' :
    'KHONG KIP -&gt; BAT BUOC TU DONG';
  console.log(
    &#96;&#36;{slo.toFixed(3).padStart(7)}% | &#96; +
    &#96;&#36;{fmtDuration(budgetMin).padEnd(17)} | &#96; +
    &#96;&#36;{fmtDuration(budgetMin).padEnd(19)} | &#96; +
    &#96;&#36;{fmtDuration(budgetMin / 2).padEnd(19)} | &#96; +
    &#96;&#36;{pctHuman.toFixed(1).padStart(22)}% | &#96; +
    &#96;&#36;{verdict}&#96;
  );
}

console.log('&#92;n=== PHAN 3: THOI GIAN vs REQUEST — 2 PHUT SAP LUC 08:00 MO DANG KY LABFLOW ===');
// Assumption: baseline average traffic = 1.39 req/s (Lesson 0.2: ~120,000 req/day) =&gt; ~3.6M req / 30 days
const AVG_RPS = 1.39;
const MONTHLY_REQS = Math.round(AVG_RPS * MIN_MONTH_30 * 60);
const PEAK_RPS = AVG_RPS * PEAK_MULTIPLIER;
const lostReqsOffPeak = Math.round(PEAK_OUTAGE_MIN * 60 * AVG_RPS);
const lostReqsPeak = Math.round(PEAK_OUTAGE_MIN * 60 * PEAK_RPS);
const eqAvgMinutes = PEAK_OUTAGE_MIN * PEAK_MULTIPLIER;

console.log(&#96;Gia dinh: luu luong trung binh = &#36;{AVG_RPS} req/s (~&#36;{MONTHLY_REQS.toLocaleString('en-US')} req / 30 ngay)&#96;);
console.log(&#96;          dinh mo dang ky = &#36;{PEAK_MULTIPLIER}x trung binh (~&#36;{PEAK_RPS.toFixed(1)} req/s) | thoi gian sap = &#36;{PEAK_OUTAGE_MIN} phut&#96;);
console.log(&#96;- Sap &#36;{PEAK_OUTAGE_MIN} phut luc binh thuong : mat ~&#36;{lostReqsOffPeak.toLocaleString('en-US')} req&#96;);
console.log(&#96;- Sap &#36;{PEAK_OUTAGE_MIN} phut luc 08:00 dinh: mat ~&#36;{lostReqsPeak.toLocaleString('en-US')} req (tuong duong &#36;{eqAvgMinutes} phut = &#36;{(eqAvgMinutes / 60).toFixed(2)} gio binh thuong!)&#96;);
console.log('SLO (%)  | Loi req toi da/30d | % NS dot (luc thuong) | % NS dot (luc 08:00 dinh) | Ket qua');
console.log('-'.repeat(92));
for (const slo of [99.0, 99.5, 99.9, 99.95, 99.99]) {
  const allowedReqs = MONTHLY_REQS * (1 - slo / 100);
  const pctNorm = (lostReqsOffPeak / allowedReqs) * 100;
  const pctPeak = (lostReqsPeak / allowedReqs) * 100;
  console.log(
    &#96;&#36;{slo.toFixed(2).padStart(7)}% | &#96; +
    &#96;&#36;{Math.round(allowedReqs).toLocaleString('en-US').padStart(18)} | &#96; +
    &#96;&#36;{pctNorm.toFixed(2).padStart(20)}% | &#96; +
    &#96;&#36;{pctPeak.toFixed(1).padStart(24)}% | &#96; +
    &#96;&#36;{pctPeak &gt; 100 ? 'VO NGAN SACH NGAY LAP TUC' : 'CON TRONG NGAN SACH'}&#96;
  );
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic calculation, your machine will print the exact same numbers with default parameters):</p>
<div class="out">=== PHAN 1: BANG QUY DOI SO 9 SANG DONG HO VAN HANH ===
SLO (%)  | Moi ngay      | Moi tuan          | 30 ngay (thang)       | 365 ngay (nam)         | Nam nhuan 366 ngay
----------------------------------------------------------------------------------------------------------------------
 99.000% | 14.40 phut    | 1.68 gio (100.8p) | 7.20 gio (432.0p)     | 87.60 gio (5256.0p)    | 87.84 gio (5270.4p)
 99.500% | 7.20 phut     | 50.40 phut        | 3.60 gio (216.0p)     | 43.80 gio (2628.0p)    | 43.92 gio (2635.2p)
 99.900% | 1.44 phut     | 10.08 phut        | 43.20 phut            | 8.76 gio (525.6p)      | 8.78 gio (527.0p)
 99.950% | 43.2 giay     | 5.04 phut         | 21.60 phut            | 4.38 gio (262.8p)      | 4.39 gio (263.5p)
 99.990% | 8.6 giay      | 1.01 phut         | 4.32 phut             | 52.56 phut             | 52.70 phut
 99.999% | 0.9 giay      | 6.0 giay          | 25.9 giay             | 5.26 phut              | 5.27 phut

=== PHAN 2: TRAN MTTR VA SU THAT VE PHAN UNG CUA CON NGUOI (30 NGAY) ===
Gia dinh MTTR khi nguoi truc xu ly bang tay = 13 phut
  (1p phat hien + 3p danh thuc/mo may + 5p doc log + 4p rollback va kiem tra)
SLO (%)  | Ngan sach 30d     | Tran MTTR (1 vu/th) | Tran MTTR (2 vu/th) | 1 vu tay 13p dot (% NS) | Con nguoi kip khong?
--------------------------------------------------------------------------------------------------------------------------
 99.500% | 3.60 gio (216.0p) | 3.60 gio (216.0p)   | 1.80 gio (108.0p)   |                    6.0% | DU KIP (con du dia)
 99.900% | 43.20 phut        | 43.20 phut          | 21.60 phut          |                   30.1% | DU KIP (con du dia)
 99.950% | 21.60 phut        | 21.60 phut          | 10.80 phut          |                   60.2% | SAT TRAN (chi 1 vu)
 99.990% | 4.32 phut         | 4.32 phut           | 2.16 phut           |                  300.9% | KHONG KIP -&gt; BAT BUOC TU DONG
 99.999% | 25.9 giay         | 25.9 giay           | 13.0 giay           |                 3009.3% | KHONG KIP -&gt; BAT BUOC TU DONG

=== PHAN 3: THOI GIAN vs REQUEST — 2 PHUT SAP LUC 08:00 MO DANG KY LABFLOW ===
Gia dinh: luu luong trung binh = 1.39 req/s (~3,602,880 req / 30 ngay)
          dinh mo dang ky = 144x trung binh (~200.2 req/s) | thoi gian sap = 2 phut
- Sap 2 phut luc binh thuong : mat ~167 req
- Sap 2 phut luc 08:00 dinh: mat ~24,019 req (tuong duong 288 phut = 4.80 gio binh thuong!)
SLO (%)  | Loi req toi da/30d | % NS dot (luc thuong) | % NS dot (luc 08:00 dinh) | Ket qua
--------------------------------------------------------------------------------------------
  99.00% |             36,029 |                 0.46% |                     66.7% | CON TRONG NGAN SACH
  99.50% |             18,014 |                 0.93% |                    133.3% | VO NGAN SACH NGAY LAP TUC
  99.90% |              3,603 |                 4.64% |                    666.7% | VO NGAN SACH NGAY LAP TUC
  99.95% |              1,801 |                 9.27% |                   1333.3% | VO NGAN SACH NGAY LAP TUC
  99.99% |                360 |                46.35% |                   6666.6% | VO NGAN SACH NGAY LAP TUC</div>

<div class="note-ct"><strong>Real operational reality on <code>cuongthai.com</code>:</strong> On <code>03/07/2026</code> and <code>06/07/2026</code>, two deploy-on-push pipelines raced each other, returning HTTP 500 on schema mismatch and leaving an <code>Exited (137)</code> backend with orphan containers; on <code>18/08/2026</code>, another deploy stalled on <code>no space left on device</code> when the single VPS disk dropped to 1.8 GB. Moving Docker builds off the VPS onto a home machine (12 cores / 31 GB RAM) and locking deploys to a single sequential script helped reduce exactly these kinds of deploy-induced outages without buying expensive multi-region cloud gear. Because real uptime has not been measured yet on this stack, the practical ceiling on a single VPS with manual deploys/recovery is only roughly estimated at <strong>99.5%–99.9%</strong> — you will learn to measure real availability from logs in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting planned maintenance and peak traffic when quoting a number of nines.</strong> Many teams advertise “99.99% uptime” and then quietly add a footnote: “excluding scheduled Sunday maintenance from 02:00 to 03:00.” Even when a commercial SLA contract excludes planned maintenance, to a user who opens your app at 02:15 a maintenance screen is still downtime! If you take a 30-minute maintenance window once a month, your real user-facing availability cannot exceed <code>1 - 30/43200 = 99.93%</code> even with zero bugs. Likewise, Part 3 of Demo 1 proved that a 2-minute outage during a 144x peak wipes out <strong>666.7%</strong> of a 99.9% request budget. Always count planned downtime honestly, eliminate routine stops with zero-downtime deploys (Chapter 4), announce unavoidable windows on a status page (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">Lesson 10.4</a>), and protect peak windows (Chapter 3).</p></div>

<h3>2. Serial dependencies multiply probabilities, parallel redundancy adds nines — and what secretly steals the extra nine</h3>
<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a> you learned the paper math: components chained in series multiply (<code>A_total = A_1 × A_2 × … × A_n</code>), so adding one more synchronous hop always pulls total availability <em>down</em>; identical independent components in parallel compute <code>A_par = 1 - (1 - A)^k</code>, adding nines — unless <strong>Shared Fate</strong> (a shared VPS, shared database, or simultaneous bad deploy) kills both together.</p>

<p>Now put on your operator’s headset and ask a harder question: <strong>even when two servers are truly on separate physical hosts with zero Shared Fate, why do teams STILL fail to gain the extra nine?</strong> Think of a twin-engine airplane. Having a second engine only saves the flight if three operational conditions hold at the exact same time:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Condition 1 · Failure isolation</span><span class="lz-v">Both engines cannot draw fuel from the same contaminated tank (no Shared Fate: separate hosts/AZs, separate power/network, and staged rollouts so one bad deploy does not kill both at once).</span></div>
  <div class="lz-layer"><span class="lz-k">Condition 2 · Sub-second failover</span><span class="lz-v">If Engine 1 flames out and the cockpit waits 90 seconds to notice and rebalance thrust, passengers still feel the drop. In software, <strong>health-check interval × failure threshold</strong> directly eats your error budget on every crash.</span></div>
  <div class="lz-layer"><span class="lz-k">Condition 3 · N+1 capacity headroom</span><span class="lz-v">If two servers run at 70% CPU each and one dies, the survivor instantly receives 140% load and OOM-crashes seconds later — turning a “parallel” architecture into a cascading serial collapse (you will measure N+1 capacity in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Lesson 2.2</a>).</span></div>
</div>

<p>The serial-multiplication math above leads directly to a practical <strong>rule of thumb</strong> for hard serial dependencies: each synchronous hard dependency should be at least one reliability tier stronger than your own SLO. Otherwise, when you chain 3–4 hard dependencies in series (for instance, while targeting <strong>99.99%</strong> / 4.32 min/month), their combined failure probabilities pull total availability below target unless you decouple them with caching, queues, or multi-provider failover (we will design around external provider SLAs in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>).</p>

<h4>Run it yourself — Demo 2: live measurement of 1 node vs. 2 parallel nodes with slow vs. fast failover on <code>127.0.0.1</code></h4>
<p>Do not take failover math on faith — watch it happen on real HTTP sockets. Save <code>chay/vhl-1-1-so-chin/02-do-song-song-va-failover-that.mjs</code> (uses local ports <code>19835–19837</code>, pure built-in <code>node:http</code>, no external packages). The script fires real open-model traffic (~50 req/s) through a reverse proxy while killing <code>app-A</code> for 2,000 ms mid-flight across three operational setups, then calculates how failover switchover time erodes a 30-day 99.99% target:</p>

<pre><code class="language-javascript">// chay/vhl-1-1-so-chin/02-do-song-song-va-failover-that.mjs
// Live measurement on 127.0.0.1 (ports 19835-19837):
// 1. Single instance dies for 2s under traffic -&gt; heavy SLI drop.
// 2. Two parallel instances with SLOW health check (1.2s x 2 fails = ~2.4s) -&gt; extra nine evaporates!
// 3. Two parallel instances with FAST health check (300ms) + immediate passive failover -&gt; 100% SLI.
// Run on Node 22+: node chay/vhl-1-1-so-chin/02-do-song-song-va-failover-that.mjs

import http from 'node:http';

const PROXY_PORT = 19835;
const BACKEND_A_PORT = 19836;
const BACKEND_B_PORT = 19837;

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function startBackend(name, port) {
  let alive = true;
  const server = http.createServer((req, res) =&gt; {
    if (!alive) {
      // Simulate abrupt process crash: reset TCP socket immediately (ECONNRESET)
      req.socket.destroy();
      return;
    }
    if (req.url === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok');
      return;
    }
    setTimeout(() =&gt; {
      if (!alive) {
        req.socket.destroy();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, backend: name }));
    }, 5);
  });

  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        name,
        port,
        crash() { alive = false; },
        recover() { alive = true; },
        close: () =&gt; new Promise((r) =&gt; server.close(() =&gt; r())),
      });
    });
  });
}

function forwardOnce(port, path, timeoutMs = 400) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request(
      { host: '127.0.0.1', port, path, method: 'GET', timeout: timeoutMs, agent: false },
      (res) =&gt; {
        let body = '';
        res.on('data', (c) =&gt; { body += c; });
        res.on('end', () =&gt; resolve({ status: res.statusCode, body }));
      }
    );
    req.on('timeout', () =&gt; { req.destroy(new Error('ETIMEDOUT')); });
    req.on('error', reject);
    req.end();
  });
}

function startProxy(port, targets, { healthIntervalMs, failThreshold, passiveRetry }) {
  const nodes = targets.map((t) =&gt; ({ ...t, healthy: true, fails: 0 }));
  let rr = 0;

  const timer = healthIntervalMs &gt; 0 ? setInterval(async () =&gt; {
    for (const n of nodes) {
      try {
        const r = await forwardOnce(n.port, '/healthz', 250);
        if (r.status === 200) {
          n.fails = 0;
          n.healthy = true;
        } else {
          n.fails++;
          if (n.fails &gt;= failThreshold) n.healthy = false;
        }
      } catch {
        n.fails++;
        if (n.fails &gt;= failThreshold) n.healthy = false;
      }
    }
  }, healthIntervalMs) : null;

  const server = http.createServer(async (req, res) =&gt; {
    const healthyNodes = nodes.filter((n) =&gt; n.healthy);
    if (healthyNodes.length === 0) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end('{"error":"NO_HEALTHY_UPSTREAM"}');
      return;
    }

    const chosen = healthyNodes[rr++ % healthyNodes.length];
    try {
      const r = await forwardOnce(chosen.port, req.url, 400);
      res.writeHead(r.status, { 'Content-Type': 'application/json' });
      res.end(r.body);
    } catch {
      if (passiveRetry) {
        // Eject dead node IMMEDIATELY and fail over to a healthy peer
        chosen.healthy = false;
        const backup = nodes.find((n) =&gt; n.healthy &amp;&amp; n.port !== chosen.port);
        if (backup) {
          try {
            const r2 = await forwardOnce(backup.port, req.url, 400);
            res.writeHead(r2.status, { 'Content-Type': 'application/json' });
            res.end(r2.body);
            return;
          } catch {
            // fall through to 502
          }
        }
      }
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end('{"error":"BAD_GATEWAY"}');
    }
  });

  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        close: () =&gt; {
          if (timer) clearInterval(timer);
          return new Promise((r) =&gt; server.close(() =&gt; r()));
        },
      });
    });
  });
}

async function runScenario(label, backends, proxyOpts, crashAtMs, crashDurationMs, totalDurationMs) {
  const proxy = await startProxy(PROXY_PORT, backends.map((b) =&gt; ({ name: b.name, port: b.port })), proxyOpts);
  let total = 0, ok = 0, err5xx = 0, netErr = 0;
  let firstErrAt = null, lastErrAt = null;
  const t0 = Date.now();
  const inflight = [];

  setTimeout(() =&gt; backends[0].crash(), crashAtMs);
  setTimeout(() =&gt; backends[0].recover(), crashAtMs + crashDurationMs);

  // Open-model load: dispatch a request every 20ms (~50 req/s) regardless of latency
  while (Date.now() - t0 &lt; totalDurationMs) {
    total++;
    const p = forwardOnce(PROXY_PORT, '/api/rooms', 600)
      .then((r) =&gt; {
        if (r.status === 200) ok++;
        else {
          err5xx++;
          const now = Date.now() - t0;
          if (firstErrAt === null) firstErrAt = now;
          lastErrAt = now;
        }
      })
      .catch(() =&gt; {
        netErr++;
        const now = Date.now() - t0;
        if (firstErrAt === null) firstErrAt = now;
        lastErrAt = now;
      });
    inflight.push(p);
    await sleep(20);
  }
  await Promise.all(inflight);
  await proxy.close();
  backends[0].recover();

  const sli = (ok / total) * 100;
  const errWindowMs = firstErrAt !== null ? (lastErrAt - firstErrAt) : 0;
  console.log(&#96;--- &#36;{label} ---&#96;);
  console.log(&#96;  Tong request: &#36;{total} | 200 OK: &#36;{ok} | Loi 502/503: &#36;{err5xx} | Loi mang: &#36;{netErr}&#96;);
  console.log(&#96;  SLI do that : &#36;{sli.toFixed(2)}% | Cua so nguoi dung thay loi: &#36;{errWindowMs} ms&#96;);
  return { total, ok, err5xx, netErr, sli, errWindowMs };
}

const guard = setTimeout(() =&gt; { console.error('Qua thoi gian bao ve 18s'); process.exit(1); }, 18000);
guard.unref();

const backendA = await startBackend('app-A', BACKEND_A_PORT);
const backendB = await startBackend('app-B', BACKEND_B_PORT);

try {
  console.log('=== PHAN 1: DO THAT TREN 127.0.0.1 (app-A sap 2000ms giua tai ~50 req/s) ===');
  await runScenario(
    'A. 1 may chu don (Single instance — khong du phong)',
    [backendA],
    { healthIntervalMs: 0, failThreshold: 1, passiveRetry: false },
    600, 2000, 4200
  );
  await runScenario(
    'B. 2 may song song, health-check CHAM (1200ms x 2 lan truot = ~2400ms)',
    [backendA, backendB],
    { healthIntervalMs: 1200, failThreshold: 2, passiveRetry: false },
    600, 2000, 4200
  );
  await runScenario(
    'C. 2 may song song, health-check NHANH (300ms) + passive failover tuc thi',
    [backendA, backendB],
    { healthIntervalMs: 300, failThreshold: 1, passiveRetry: true },
    600, 2000, 4200
  );

  console.log('&#92;n=== PHAN 2: TOAN HOC NOI TIEP vs SONG SONG CO TINH DO TRE FAILOVER (30 NGAY) ===');
  const MONTH_MIN = 43200;
  const serialComponents = [
    { name: 'DNS + Edge CDN', avail: 0.9999 },
    { name: 'Load Balancer', avail: 0.9999 },
    { name: 'App Tier', avail: 0.9995 },
    { name: 'PostgreSQL Primary', avail: 0.9995 },
  ];
  const serialTotal = serialComponents.reduce((acc, c) =&gt; acc * c.avail, 1);
  console.log(&#96;Noi tiep 4 tang (0.9999 x 0.9999 x 0.9995 x 0.9995) = &#36;{(serialTotal * 100).toFixed(4)}% -&gt; hong &#36;{(MONTH_MIN * (1 - serialTotal)).toFixed(2)} phut/30d&#96;);

  const A_node = 0.999;
  const parallelIdeal = 1 - Math.pow(1 - A_node, 2);
  console.log(&#96;Song song 2 nut doc lap 99.9% (ly tuong, failover 0s) = &#36;{(parallelIdeal * 100).toFixed(4)}% -&gt; hong &#36;{(MONTH_MIN * (1 - parallelIdeal) * 60).toFixed(1)} giay/30d&#96;);
  console.log('Nhung neu moi thang xay ra 4 lan chuyen du phong (failover):');
  for (const failoverSec of [2, 30, 90, 180]) {
    const lostMin = (4 * failoverSec) / 60;
    const realAvail = (1 - lostMin / MONTH_MIN) * parallelIdeal;
    console.log(
      &#96;  - Failover mat &#36;{String(failoverSec).padStart(3)} giay/lan -&gt; mat &#36;{lostMin.toFixed(2).padStart(5)} phut/thang -&gt; &#96; +
      &#96;thuc te &#36;{(realAvail * 100).toFixed(4)}% | Dat 99.99%? &#36;{realAvail &gt;= 0.9999 ? 'DAT' : 'TRUOT'}&#96;
    );
  }
} finally {
  await backendA.close();
  await backendB.close();
  clearTimeout(guard);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one run — timing-sensitive counts will vary slightly on your machine):</p>
<div class="out">=== PHAN 1: DO THAT TREN 127.0.0.1 (app-A sap 2000ms giua tai ~50 req/s) ===
--- A. 1 may chu don (Single instance — khong du phong) ---
  Tong request: 196 | 200 OK: 103 | Loi 502/503: 93 | Loi mang: 0
  SLI do that : 52.55% | Cua so nguoi dung thay loi: 1972 ms
--- B. 2 may song song, health-check CHAM (1200ms x 2 lan truot = ~2400ms) ---
  Tong request: 196 | 200 OK: 154 | Loi 502/503: 42 | Loi mang: 0
  SLI do that : 78.57% | Cua so nguoi dung thay loi: 1760 ms
--- C. 2 may song song, health-check NHANH (300ms) + passive failover tuc thi ---
  Tong request: 196 | 200 OK: 196 | Loi 502/503: 0 | Loi mang: 0
  SLI do that : 100.00% | Cua so nguoi dung thay loi: 0 ms

=== PHAN 2: TOAN HOC NOI TIEP vs SONG SONG CO TINH DO TRE FAILOVER (30 NGAY) ===
Noi tiep 4 tang (0.9999 x 0.9999 x 0.9995 x 0.9995) = 99.8800% -&gt; hong 51.82 phut/30d
Song song 2 nut doc lap 99.9% (ly tuong, failover 0s) = 99.9999% -&gt; hong 2.6 giay/30d
Nhung neu moi thang xay ra 4 lan chuyen du phong (failover):
  - Failover mat   2 giay/lan -&gt; mat  0.13 phut/thang -&gt; thuc te 99.9996% | Dat 99.99%? DAT
  - Failover mat  30 giay/lan -&gt; mat  2.00 phut/thang -&gt; thuc te 99.9953% | Dat 99.99%? DAT
  - Failover mat  90 giay/lan -&gt; mat  6.00 phut/thang -&gt; thuc te 99.9860% | Dat 99.99%? TRUOT
  - Failover mat 180 giay/lan -&gt; mat 12.00 phut/thang -&gt; thuc te 99.9721% | Dat 99.99%? TRUOT</div>

<p>Read Scenario B vs. Scenario C carefully. In Scenario B, you already paid double for two parallel servers, yet <strong>42 requests still failed with <code>502</code> across 1,760 ms (SLI = 78.57%)</strong> because the load balancer waited for two consecutive slow health checks before taking <code>app-A</code> out of rotation. In Scenario C, immediate passive ejection plus fast probing brought SLI to <strong>100.00% (0 errors)</strong>. And look at Part 2: standard managed database failover (such as AWS RDS Multi-AZ, covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">AWS 6.2 — Backups, Multi-AZ &amp; Read Replicas</a>) typically takes 60–120 seconds. If a 90-second failover happens just 4 times in a month, that is 6.00 minutes lost — <strong>breaking 99.99% (4.32 minutes)</strong> even with two database nodes!</p>

<p><strong>How operators actually measure failover time:</strong> Do not trust a datasheet or architecture diagram on paper — measure failover time through a <strong>timed drill</strong>: deliberately kill one live node (or trigger a controlled primary switchover) while traffic is flowing, then read your proxy/load-balancer logs from the timestamp of the first failed request (<code>502</code>/<code>503</code>/timeout) until traffic returns cleanly to <code>200</code> (just like <code>firstErrAt</code> and <code>lastErrAt</code> computed <code>errWindowMs</code> in Demo 2). Only that live measurement is a valid basis for claiming a number of nines, because paper calculations alone are never enough.</p>

<p><strong>Crucial safety note on passive retry:</strong> In Demo 2, our proxy retried <code>GET /api/rooms</code> immediately on <code>app-B</code>. In production, automatic proxy retry is safe <strong>only for idempotent requests</strong> (<code>GET</code>, <code>HEAD</code>, or <code>PUT</code>/<code>POST</code> protected by an <code>Idempotency-Key</code>). Never configure a load balancer to blindly retry non-idempotent <code>POST /api/payments</code> on a socket timeout — the first server may have already charged the card right before dropping the connection! In real nginx, you explicitly control this using <code>proxy_next_upstream</code> (reference config below — <em>not executed in this lesson because nginx is not installed on the authoring machine; the exact passive ejection and failover behavior ran live in Demo 2 above</em>):</p>

<pre><code class="language-text"># Reference nginx upstream config (not executed here — requires nginx;
# equivalent passive ejection &amp; failover ran live in Demo 2 above)
upstream labflow_api {
    server 10.0.1.11:3000 max_fails=1 fail_timeout=10s;
    server 10.0.2.11:3000 max_fails=1 fail_timeout=10s;
}

server {
    location /api/rooms {
        proxy_pass http://labflow_api;
        proxy_connect_timeout 300ms;
        # Safe for idempotent GET reads; omit 'non_idempotent' for unsafe POSTs
        proxy_next_upstream error timeout http_502 http_503;
        proxy_next_upstream_tries 2;
    }
}</code></pre>

<h3>3. What the fourth (99.99%) and fifth (99.999%) nine truly demand: regions, automated rollback, 24/7 on-call, and money</h3>
<p>Moving up the reliability ladder feels like upgrading from a single neighborhood coffee stand (99.9%) to a two-branch cafe with backup generators (99.95%), then to an international airport with parallel runways and 24/7 air-traffic control shifts (99.99%), and finally to a nationwide emergency network with hot standby command centers in another city (99.999%). Before scanning the 5-tier table below, keep four quick one-line definitions in mind (each is taught hands-on later in this course):</p>

<ul>
  <li><strong>Active-Active vs. Active-Passive:</strong> all nodes/zones serve live traffic simultaneously (<em>active-active</em>), versus a standby sitting idle until the primary dies (<em>active-passive</em>) — covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Lesson 6.3</a>.</li>
  <li><strong>Canary release:</strong> shipping a new version to a small slice of users first (e.g., 1% → 10%) and checking error metrics before rolling out to 100% — covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Lesson 4.3</a>.</li>
  <li><strong>DR (Disaster Recovery):</strong> the backup infrastructure and runbook (usually in another region) used to restore service if an entire zone or cloud region fails — covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Lesson 6.3</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Lesson 6.4</a>.</li>
  <li><strong>Fencing:</strong> forcibly cutting write access from an old database primary after promoting a new one so two primaries never write conflicting data (<em>split-brain</em>) — covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Lesson 5.2</a>.</li>
</ul>

<p>Read the table row by row to see how each extra nine adds not only servers, but <strong>automation, organizational discipline, and headcount</strong> (staffing figures below are <em>typical illustrative estimates, not fixed standards</em>):</p>

<table>
  <thead>
    <tr>
      <th>Target SLO</th>
      <th>Budget / 30d</th>
      <th>Infrastructure &amp; Regions</th>
      <th>Deploy &amp; Rollback</th>
      <th>On-call &amp; Staffing (typical estimates)</th>
      <th>Database &amp; Failover</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>99.0%</strong></td>
      <td>7.2 hours</td>
      <td>1 VPS, 1 AZ</td>
      <td>Manual script, brief restart acceptable</td>
      <td>Best-effort daytime developer</td>
      <td>Nightly backup, manual restore</td>
    </tr>
    <tr>
      <td><strong>99.9%</strong></td>
      <td>43.2 min</td>
      <td>1 Region: 2 stateless apps + Managed PG 1 AZ (or disciplined 1 VPS)</td>
      <td>Smoke-test + rolling/blue-green + expand-contract migrations</td>
      <td>Business hours + light alert rotation (typical estimate ~2–3 devs)</td>
      <td>Managed PG 1 AZ (with tested PITR), manual restore/promote</td>
    </tr>
    <tr>
      <td><strong>99.95%</strong></td>
      <td>21.6 min</td>
      <td>Multi-AZ active-passive, CDN + Redis failover</td>
      <td>Canary rollout (1% → 100%) + fast one-click rollback</td>
      <td>24/7 rotation (typical estimate ~4+ engineers, not a fixed standard) with clear runbooks</td>
      <td>Multi-AZ automated failover (~60–120s)</td>
    </tr>
    <tr>
      <td><strong>99.99%</strong></td>
      <td>4.32 min</td>
      <td>Multi-AZ active-active + warm DR (disaster-recovery) region, zero SPOF</td>
      <td><strong>Automated canary + automated SLI rollback &lt; 60s</strong></td>
      <td><strong>24/7 primary + secondary rotation (typical estimate ~6–8 engineers, not a fixed standard)</strong></td>
      <td>Fast automated HA failover (&lt; 35–60s) + timed quarterly DR drills</td>
    </tr>
    <tr>
      <td><strong>99.999%</strong></td>
      <td>25.9 sec</td>
      <td><strong>Multi-Region active-active / cell-based</strong> (no global SPOF)</td>
      <td>Regional wave deploys + automated config validation &amp; kill switches</td>
      <td><strong>Follow-the-Sun</strong> SRE teams across 2–3 time zones (typical estimate 12+ engineers, not a fixed standard)</td>
      <td>Active-active multi-region data tier + continuous chaos drills</td>
    </tr>
  </tbody>
</table>

<p>Now that you have the big-picture ladder, zoom into the <strong>four non-negotiable pillars</strong> required the moment you promise the fourth nine (99.99%):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Multiple Zones &amp; Regional Isolation (Multi-AZ → Multi-Region)</div><div class="lz-nsub">A single VPS or single Availability Zone cannot survive a host, power, or local network cut. Worse, even a single major cloud region suffers multi-hour outages. On <strong>19–20 October 2025</strong>, a race condition between two DNS Enactors in AWS <code>us-east-1</code> wiped out DynamoDB’s regional DNS record (23:48 PDT to 02:25 PDT), cascading into EC2, NLB, Lambda, and ECS/EKS until 14:20 PDT (official AWS postmortem) — following an earlier <code>us-east-1</code> network congestion outage on <strong>07 December 2021</strong>. If your contract cannot absorb a regional event, you need multi-region DR failover (see <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">System Design 2.5</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Lesson 6.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Automated Canary &amp; Automated Rollback (&lt; 60 seconds)</div><div class="lz-nsub">Because human MTTR (~13 minutes) exceeds 4.32 minutes, every code <em>and configuration</em> change must roll out via canary (1% → 10% → 100%) with automated metric gates that roll back without waiting for a human click (covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Lesson 4.3</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Lesson 4.5</a>). On <strong>18 November 2025</strong>, a ClickHouse permission change at Cloudflare caused its Bot Management feature file to nearly double past a 200-feature limit in its Rust FL2 proxy, propagating globally and triggering 5xx errors from 11:20 UTC until core traffic stabilized at 14:30 UTC (full recovery 17:06 UTC, official Cloudflare postmortem). Global unvalidated pushes beat human reaction every time.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sustainable 24/7 On-Call Staffing (and Follow-the-Sun for 5 Nines)</div><div class="lz-nsub">Running 24/7 on-call with only 1–2 engineers is unsustainable: people burn out and leave, there is no coverage for illness or vacations, and you cannot cleanly separate primary and secondary escalation (you saw solo on-call limits in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Observability 9.4</a>; full rotation design is covered in <a href="/courses/incident-response">/courses/incident-response</a>). You need enough trained engineers who know production to split primary and secondary layers sustainably (a <em>typical industry estimate is ~6–8 engineers, not a fixed standard</em> — e.g., so each person is primary only one week every 6–8 weeks). For 99.999%, waking someone up at 03:00 is still too slow — organizations staff <strong>Follow-the-Sun</strong> teams across multiple time zones (typically estimated at 12+ engineers, not a fixed standard) so an awake engineer is always at a keyboard.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Automated Database HA Failover &amp; Timed DR Drills</div><div class="lz-nsub">A stateless Node container restarts in 2 seconds; a stateful PostgreSQL primary does not. Reaching 99.99% requires streaming replication, automated leader election with <strong>fencing</strong> (cutting write access from the old primary to prevent split-brain, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Lesson 5.2</a>), and regular timed DR (disaster recovery) failover/restore drills (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Lesson 6.4</a>) so you know your real RTO before an outage hits.</div></div></div>
</div>

<h4>Run it yourself — Demo 3: Total Cost of Ownership (TCO) per nine — infrastructure + people + marginal cost per minute</h4>
<p>Most developers only compare cloud VPS bills when pricing 99.9% vs. 99.99%, completely forgetting the biggest line item: <strong>engineering hours for 24/7 on-call, automation, and drills</strong>. Run <code>chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs</code> (all numbers such as $2,000/engineer, 0.15–9 FTE, and on-call pool sizes are <em>typical illustrative assumptions, not fixed standards</em>, printed transparently at the top; override <code>ENG_MONTHLY_USD</code> and <code>LOSS_PER_MIN_USD</code> to model your own business — we will dive deeper into FinOps and unit cost per user in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Lesson 2.4</a>):</p>

<pre><code class="language-javascript">// chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs
// Estimate monthly TCO (Infrastructure + Operational/On-call Engineering FTE) per nine,
// marginal cost per saved minute of uptime, and break-even downtime loss.
// ALL NUMBERS ARE EXPLICIT REFERENCE ASSUMPTIONS — override via env vars for your own company.
// Run: node chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs
// Try: ENG_MONTHLY_USD=2500 LOSS_PER_MIN_USD=150 node chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs

const ENG_MONTHLY_USD = Number(process.env.ENG_MONTHLY_USD ?? 2000); // avg engineer cost/month (reference assumption)
const LOSS_PER_MIN_USD = Number(process.env.LOSS_PER_MIN_USD ?? 50); // business loss per minute down
const MONTH_MIN = 30 * 24 * 60;

const TIERS = [
  {
    name: '99.0%  (1 VPS co ban)',
    slo: 99.0,
    infraUsd: 40,
    opsFte: 0.15,
    oncallPool: 1,
    stack: '1 VPS, deploy tay, gio hanh chinh',
  },
  {
    name: '99.9%  (1 vung, chuan)',
    slo: 99.9,
    infraUsd: 350,
    opsFte: 0.5,
    oncallPool: 2,
    stack: '2 app + Managed PG 1 AZ, smoke-test, truc nhe',
  },
  {
    name: '99.95% (Multi-AZ)',
    slo: 99.95,
    infraUsd: 1100,
    opsFte: 1.5,
    oncallPool: 4,
    stack: 'Multi-AZ active-passive, canary, truc 24/7 xoay vong',
  },
  {
    name: '99.99% (So 9 thu 4)',
    slo: 99.99,
    infraUsd: 3800,
    opsFte: 3.5,
    oncallPool: 6,
    stack: 'Multi-AZ active-active + DR, auto-canary &lt;60s, truc 2 lop 24/7',
  },
  {
    name: '99.999% (So 9 thu 5)',
    slo: 99.999,
    infraUsd: 14000,
    opsFte: 9.0,
    oncallPool: 12,
    stack: 'Multi-Region active-active/Cell, Follow-the-Sun da mui gio',
  },
];

console.log('=== UOC TINH TCO HANG THANG THEO TUNG BAC SO 9 (GIA DINH THAM KHAO) ===');
console.log(&#96;Gia dinh: chi phi 1 ky su = $&#36;{ENG_MONTHLY_USD}/thang | thiet hai khi sap = $&#36;{LOSS_PER_MIN_USD}/phut&#96;);
console.log('Bac SLO                | Hong/30d  | Ha tang/th | Van hanh (FTE) | Tong TCO/th | Vong truc | Tong/nam');
console.log('-'.repeat(106));

const rows = TIERS.map((t) =&gt; {
  const downMin = MONTH_MIN * (1 - t.slo / 100);
  const peopleUsd = Math.round(t.opsFte * ENG_MONTHLY_USD);
  const totalUsd = t.infraUsd + peopleUsd;
  console.log(
    &#96;&#36;{t.name.padEnd(22)} | &#96; +
    &#96;&#36;{(downMin &gt;= 1 ? &#96;&#36;{downMin.toFixed(2)}p&#96; : &#96;&#36;{(downMin * 60).toFixed(1)}s&#96;).padStart(9)} | &#96; +
    &#96;$&#36;{String(t.infraUsd).padStart(9)} | &#96; +
    &#96;$&#36;{String(peopleUsd).padStart(7)} (&#36;{t.opsFte.toFixed(2)} FTE) | &#96; +
    &#96;$&#36;{String(totalUsd).padStart(10)} | &#96; +
    &#96;&#36;{String(t.oncallPool + ' nguoi').padStart(9)} | &#96; +
    &#96;$&#36;{(totalUsd * 12).toLocaleString('en-US')}&#96;
  );
  return { ...t, downMin, peopleUsd, totalUsd };
});

console.log('&#92;n=== CHI PHI BIEN DE MUA THEM MOI PHUT UPTIME &amp; DIEM HOA VON ===');
console.log('Buoc nhay SLO            | Phut cuu them/th | Chi phi tang them/th | Gia mua 1 phut | Hoa von o muc thiet hai?');
console.log('-'.repeat(110));
for (let i = 1; i &lt; rows.length; i++) {
  const prev = rows[i - 1];
  const curr = rows[i];
  const savedMin = prev.downMin - curr.downMin;
  const extraCost = curr.totalUsd - prev.totalUsd;
  const costPerSavedMin = extraCost / savedMin;
  const worthIt = LOSS_PER_MIN_USD &gt;= costPerSavedMin
    ? &#96;CO LOI ($&#36;{LOSS_PER_MIN_USD} &gt;= $&#36;{costPerSavedMin.toFixed(1)})&#96;
    : &#96;LO (can mat &gt;= $&#36;{costPerSavedMin.toFixed(1)}/p)&#96;;
  console.log(
    &#96;&#36;{&#96;&#36;{prev.slo}% -&gt; &#36;{curr.slo}%&#96;.padEnd(24)} | &#96; +
    &#96;&#36;{savedMin.toFixed(2).padStart(14)} p | &#96; +
    &#96;$&#36;{extraCost.toLocaleString('en-US').padStart(19)} | &#96; +
    &#96;$&#36;{costPerSavedMin.toFixed(2).padStart(11)}/p | &#96; +
    &#96;&#36;{worthIt}&#96;
  );
}
console.log('&#92;nNhan xet: tu 99.9% len 99.99%, tien NGUOI + QUY TRINH chiem phan lon hoa don;');
console.log('tu 99.99% len 99.999%, gia mua 1 phut uptime tang vot hang chuc lan!');</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic calculation):</p>
<div class="out">=== UOC TINH TCO HANG THANG THEO TUNG BAC SO 9 (GIA DINH THAM KHAO) ===
Gia dinh: chi phi 1 ky su = $2000/thang | thiet hai khi sap = $50/phut
Bac SLO                | Hong/30d  | Ha tang/th | Van hanh (FTE) | Tong TCO/th | Vong truc | Tong/nam
----------------------------------------------------------------------------------------------------------
99.0%  (1 VPS co ban)  |   432.00p | $       40 | $    300 (0.15 FTE) | $       340 |   1 nguoi | $4,080
99.9%  (1 vung, chuan) |    43.20p | $      350 | $   1000 (0.50 FTE) | $      1350 |   2 nguoi | $16,200
99.95% (Multi-AZ)      |    21.60p | $     1100 | $   3000 (1.50 FTE) | $      4100 |   4 nguoi | $49,200
99.99% (So 9 thu 4)    |     4.32p | $     3800 | $   7000 (3.50 FTE) | $     10800 |   6 nguoi | $129,600
99.999% (So 9 thu 5)   |     25.9s | $    14000 | $  18000 (9.00 FTE) | $     32000 |  12 nguoi | $384,000

=== CHI PHI BIEN DE MUA THEM MOI PHUT UPTIME &amp; DIEM HOA VON ===
Buoc nhay SLO            | Phut cuu them/th | Chi phi tang them/th | Gia mua 1 phut | Hoa von o muc thiet hai?
--------------------------------------------------------------------------------------------------------------
99% -&gt; 99.9%             |         388.80 p | $              1,010 | $       2.60/p | CO LOI ($50 &gt;= $2.6)
99.9% -&gt; 99.95%          |          21.60 p | $              2,750 | $     127.31/p | LO (can mat &gt;= $127.3/p)
99.95% -&gt; 99.99%         |          17.28 p | $              6,700 | $     387.73/p | LO (can mat &gt;= $387.7/p)
99.99% -&gt; 99.999%        |           3.89 p | $             21,200 | $    5452.67/p | LO (can mat &gt;= $5452.7/p)

Nhan xet: tu 99.9% len 99.99%, tien NGUOI + QUY TRINH chiem phan lon hoa don;
tu 99.99% len 99.999%, gia mua 1 phut uptime tang vot hang chuc lan!</div>

<p>Look at that marginal-cost cliff under our reference assumptions: jumping from <code>99% → 99.9%</code> saves 388.8 minutes/month at only <strong>$2.60 per saved minute</strong> — an obvious bargain for almost any real product. Jumping from <code>99.95% → 99.99%</code> costs <strong>$387.73 per saved minute</strong>, and <code>99.99% → 99.999%</code> skyrockets to <strong>$5,452.67 per saved minute</strong>! The exact dollar figure changes with your company’s salaries and cloud bill, but the shape of the cliff is universal: <strong>only buy another nine when one minute of downtime costs your business more than buying that minute</strong>.</p>

<div class="callout warn"><p><strong>Adversary angle — Error-Budget Exhaustion Attacks:</strong> An attacker does not need to take your server down 100% of the time to hurt your operations. If your team promises 99.99% (4.32 minutes/month error budget) and ties automated feature freezes or paging directly to raw HTTP errors, a small botnet sending expensive requests that trigger roughly <strong>5–7% timeouts/5xx for one hour</strong> (at 7.2% errors for 1 hour, 60 min × 7.2% ≈ 4.32 min), or <strong>1–2% sustained over several consecutive hours</strong>, is enough to burn through your entire monthly error budget, force an unnecessary feature freeze, wake your on-call team repeatedly (creating alert fatigue to hide a real intrusion), or trigger autoscaling bills. <strong>Defense:</strong> exclude clearly invalid client abuse (<code>400</code>/<code>401</code>/<code>403</code>/<code>429</code>) from server-availability SLIs, enforce edge rate limits (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Lesson 3.2</a>), and shed non-critical traffic early (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</p></div>

<h3>4. Why 100% is the wrong target — and how to pick the right nine for each LabFlow journey</h3>
<p>In <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a> you already saw two classic reasons why 100% is impossible on paper (users sit behind imperfect Wi-Fi/4G networks, and infrastructure cost explodes exponentially). From the <strong>operations seat</strong>, chasing 100% (or even over-targeting 99.999% where it is not needed) causes three deeper operational failures:</p>

<ol>
  <li><strong>Zero error budget = zero safe change (security &amp; upgrade paralysis):</strong> Every change carries nonzero risk — deploying a bug fix, upgrading PostgreSQL before End-of-Life (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">Lesson 10.1</a>), patching a critical CVE (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Lesson 8.1</a>), or running a live failover drill (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Lesson 6.4</a>). If your goal is 100% (0 minutes allowed), management freezes changes out of fear. Months later, you are running unpatched software with untested failover and 200 queued changes — so when something inevitably breaks, the outage is ten times larger!</li>
  <li><strong>The Over-Achievement Trap (Google’s Chubby lesson):</strong> Suppose your service publishes an SLO of 99.9%, but your team nervously over-engineers it and achieves 99.999% for an entire year. Downstream teams notice you “never go down,” so they silently remove their own retries, caches, and fallbacks. The day you actually perform a routine 15-minute maintenance window (well inside your 99.9% SLO!), every downstream app crashes. In Google’s <em>Site Reliability Engineering</em> book (2016), the team running Chubby (Google’s distributed lock service) famously documented injecting brief, planned controlled downtime whenever they ran far above their SLO so dependent teams would remember to handle failures!</li>
  <li><strong>Opportunity cost — reliability steals from other survival needs:</strong> Every engineer-month spent chasing the fourth nine on a student lab portal is an engineer-month <em>not</em> spent encrypting personal data, testing PITR backups, or shipping features users actually need.</li>
</ol>

<h4>Run it yourself — Demo 4: choosing the right nine per LabFlow journey vs. an e-commerce payment gateway</h4>
<p>A mature operator never slaps one global number across an entire product. Run <code>chay/vhl-1-1-so-chin/04-chon-so-chin-labflow.mjs</code> to see how checking three constraints together — (1) hard dependency ceiling, (2) minimum monthly change/patching budget, and (3) total economic cost (operations cost + expected downtime loss) — recommends completely different nines for LabFlow’s three tiers versus a high-value payment gateway:</p>

<pre><code class="language-javascript">// chay/vhl-1-1-so-chin/04-chon-so-chin-labflow.mjs
// Decision tool for picking the right nine per LabFlow journey vs. a payment gateway:
// checks (1) hard dependency ceiling, (2) minimum monthly budget for deploys/patches/drills,
// and (3) total economic cost = operational TCO + expected max downtime loss.
// Run: node chay/vhl-1-1-so-chin/04-chon-so-chin-labflow.mjs

const MONTH_MIN = 43200;

const CANDIDATES = [
  { slo: 99.0,  monthlyCostUsd: 340,  label: '99.0%  (1 VPS co ban)' },
  { slo: 99.5,  monthlyCostUsd: 650,  label: '99.5%  (1 VPS ky luat)' },
  { slo: 99.9,  monthlyCostUsd: 1350, label: '99.9%  (1 vung, 2 app + PG)' },
  { slo: 99.95, monthlyCostUsd: 4100, label: '99.95% (Multi-AZ)' },
  { slo: 99.99, monthlyCostUsd: 10800, label: '99.99% (So 9 thu 4)' },
];

const JOURNEYS = [
  {
    name: 'LabFlow · Dat phong lab (Tier 0)',
    hardDepCeiling: 0.9993,
    plannedChangeMinPerMonth: 8,
    lossPerDownMinUsd: 8,
    peakMultiplierNote: 'Bao ve rieng ngay mo cong bang kien truc Ch 3',
  },
  {
    name: 'LabFlow · Xem danh sach phong (Tier 1)',
    hardDepCeiling: 0.9995,
    plannedChangeMinPerMonth: 10,
    lossPerDownMinUsd: 2,
    peakMultiplierNote: 'Chiu duoc cache cu 10-30s',
  },
  {
    name: 'LabFlow · Tro ly AI tom tat (Tier 2)',
    hardDepCeiling: 0.9950,
    plannedChangeMinPerMonth: 15,
    lossPerDownMinUsd: 0.5,
    peakMultiplierNote: 'Tat nhanh bang kill switch khi cao diem',
  },
  {
    name: 'Cong thanh toan TMDT (Doi chung)',
    hardDepCeiling: 0.99995,
    plannedChangeMinPerMonth: 1,
    lossPerDownMinUsd: 600,
    peakMultiplierNote: 'Bat buoc auto-failover va truc 24/7',
  },
];

console.log('=== QUYET DINH CHON SO 9 DUNG: LABFLOW vs CONG THANH TOAN (GIAM TONG CHI PHI = VAN HANH + THIET HAI) ===&#92;n');

for (const j of JOURNEYS) {
  console.log(&#96;&gt;&gt; &#36;{j.name}&#96;);
  console.log(&#96;   Tran phu thuoc cung: &#36;{(j.hardDepCeiling * 100).toFixed(3)}% | Ngan sach doi thay/va loi toi thieu: &#36;{j.plannedChangeMinPerMonth}p/th | Thiet hai: $&#36;{j.lossPerDownMinUsd}/p&#96;);

  let best = null;
  for (const c of CANDIDATES) {
    const budgetMin = MONTH_MIN * (1 - c.slo / 100);
    const feasibleDep = c.slo / 100 &lt;= j.hardDepCeiling;
    const feasibleChange = budgetMin &gt;= j.plannedChangeMinPerMonth;
    const expectedLossUsd = Math.round(budgetMin * j.lossPerDownMinUsd);
    const totalEconUsd = c.monthlyCostUsd + expectedLossUsd;

    const status = !feasibleDep
      ? 'LOAI (vuot tran phu thuoc)'
      : !feasibleChange
        ? 'LOAI (ngan sach &lt; thay doi/va)'
        : 'KHA THI';

    console.log(
      &#96;   - &#36;{c.label.padEnd(28)} | NS: &#36;{budgetMin.toFixed(1).padStart(5)}p | &#96; +
      &#96;Van hanh: $&#36;{String(c.monthlyCostUsd).padStart(5)} + Thiet hai toi da: $&#36;{String(expectedLossUsd).padStart(6)} = &#96; +
      &#96;$&#36;{String(totalEconUsd).padStart(6)} | &#36;{status}&#96;
    );

    if (feasibleDep &amp;&amp; feasibleChange) {
      if (!best || totalEconUsd &lt; best.totalEconUsd) {
        best = { ...c, totalEconUsd, budgetMin };
      }
    }
  }
  console.log(&#96;   =&gt; DE XUAT TOI UU: &#36;{best.slo}% (Tong chi phi kinh te uoc tinh: $&#36;{best.totalEconUsd}/thang | &#36;{j.peakMultiplierNote})&#92;n&#96;);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic calculation):</p>
<div class="out">=== QUYET DINH CHON SO 9 DUNG: LABFLOW vs CONG THANH TOAN (GIAM TONG CHI PHI = VAN HANH + THIET HAI) ===

&gt;&gt; LabFlow · Dat phong lab (Tier 0)
   Tran phu thuoc cung: 99.930% | Ngan sach doi thay/va loi toi thieu: 8p/th | Thiet hai: $8/p
   - 99.0%  (1 VPS co ban)        | NS: 432.0p | Van hanh: $  340 + Thiet hai toi da: $  3456 = $  3796 | KHA THI
   - 99.5%  (1 VPS ky luat)       | NS: 216.0p | Van hanh: $  650 + Thiet hai toi da: $  1728 = $  2378 | KHA THI
   - 99.9%  (1 vung, 2 app + PG)  | NS:  43.2p | Van hanh: $ 1350 + Thiet hai toi da: $   346 = $  1696 | KHA THI
   - 99.95% (Multi-AZ)            | NS:  21.6p | Van hanh: $ 4100 + Thiet hai toi da: $   173 = $  4273 | LOAI (vuot tran phu thuoc)
   - 99.99% (So 9 thu 4)          | NS:   4.3p | Van hanh: $10800 + Thiet hai toi da: $    35 = $ 10835 | LOAI (vuot tran phu thuoc)
   =&gt; DE XUAT TOI UU: 99.9% (Tong chi phi kinh te uoc tinh: $1696/thang | Bao ve rieng ngay mo cong bang kien truc Ch 3)

&gt;&gt; LabFlow · Xem danh sach phong (Tier 1)
   Tran phu thuoc cung: 99.950% | Ngan sach doi thay/va loi toi thieu: 10p/th | Thiet hai: $2/p
   - 99.0%  (1 VPS co ban)        | NS: 432.0p | Van hanh: $  340 + Thiet hai toi da: $   864 = $  1204 | KHA THI
   - 99.5%  (1 VPS ky luat)       | NS: 216.0p | Van hanh: $  650 + Thiet hai toi da: $   432 = $  1082 | KHA THI
   - 99.9%  (1 vung, 2 app + PG)  | NS:  43.2p | Van hanh: $ 1350 + Thiet hai toi da: $    86 = $  1436 | KHA THI
   - 99.95% (Multi-AZ)            | NS:  21.6p | Van hanh: $ 4100 + Thiet hai toi da: $    43 = $  4143 | KHA THI
   - 99.99% (So 9 thu 4)          | NS:   4.3p | Van hanh: $10800 + Thiet hai toi da: $     9 = $ 10809 | LOAI (vuot tran phu thuoc)
   =&gt; DE XUAT TOI UU: 99.5% (Tong chi phi kinh te uoc tinh: $1082/thang | Chiu duoc cache cu 10-30s)

&gt;&gt; LabFlow · Tro ly AI tom tat (Tier 2)
   Tran phu thuoc cung: 99.500% | Ngan sach doi thay/va loi toi thieu: 15p/th | Thiet hai: $0.5/p
   - 99.0%  (1 VPS co ban)        | NS: 432.0p | Van hanh: $  340 + Thiet hai toi da: $   216 = $   556 | KHA THI
   - 99.5%  (1 VPS ky luat)       | NS: 216.0p | Van hanh: $  650 + Thiet hai toi da: $   108 = $   758 | KHA THI
   - 99.9%  (1 vung, 2 app + PG)  | NS:  43.2p | Van hanh: $ 1350 + Thiet hai toi da: $    22 = $  1372 | LOAI (vuot tran phu thuoc)
   - 99.95% (Multi-AZ)            | NS:  21.6p | Van hanh: $ 4100 + Thiet hai toi da: $    11 = $  4111 | LOAI (vuot tran phu thuoc)
   - 99.99% (So 9 thu 4)          | NS:   4.3p | Van hanh: $10800 + Thiet hai toi da: $     2 = $ 10802 | LOAI (vuot tran phu thuoc)
   =&gt; DE XUAT TOI UU: 99% (Tong chi phi kinh te uoc tinh: $556/thang | Tat nhanh bang kill switch khi cao diem)

&gt;&gt; Cong thanh toan TMDT (Doi chung)
   Tran phu thuoc cung: 99.995% | Ngan sach doi thay/va loi toi thieu: 1p/th | Thiet hai: $600/p
   - 99.0%  (1 VPS co ban)        | NS: 432.0p | Van hanh: $  340 + Thiet hai toi da: $259200 = $259540 | KHA THI
   - 99.5%  (1 VPS ky luat)       | NS: 216.0p | Van hanh: $  650 + Thiet hai toi da: $129600 = $130250 | KHA THI
   - 99.9%  (1 vung, 2 app + PG)  | NS:  43.2p | Van hanh: $ 1350 + Thiet hai toi da: $ 25920 = $ 27270 | KHA THI
   - 99.95% (Multi-AZ)            | NS:  21.6p | Van hanh: $ 4100 + Thiet hai toi da: $ 12960 = $ 17060 | KHA THI
   - 99.99% (So 9 thu 4)          | NS:   4.3p | Van hanh: $10800 + Thiet hai toi da: $  2592 = $ 13392 | KHA THI
   =&gt; DE XUAT TOI UU: 99.99% (Tong chi phi kinh te uoc tinh: $13392/thang | Bat buoc auto-failover va truc 24/7)</div>

<p>The trade-off is crystal clear: on LabFlow, paying $10,800/month for 99.99% to prevent $35–$346/month of downtime makes zero economic sense — <strong>99.9%</strong> for Tier 0 booking (with peak-day defenses from Chapter 3), <strong>99.5%</strong> for Tier 1 room listings, and <strong>99.0%</strong> for Tier 2 AI helper hit the operational sweet spot. Flip the business model to an e-commerce payment gateway losing $600/minute, and <strong>99.99%</strong> saves nearly $14,000/month compared to 99.9% — it pays for itself immediately.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — promising “99.99%” in a capstone defense or customer proposal just because it sounds impressive.</strong> If you put “99.99% availability” on an SWP391 defense slide or an OJT architecture review while running on one VPS with manual deploys, an experienced reviewer will ask two killer questions: “Your monthly budget is 4.32 minutes — how do you automatically roll back a bad deploy at 02:00, and what is your measured database failover time?” Always pick the <em>lowest</em> number of nines that keeps users happy, and prove your architecture and staffing can actually sustain it.</p></div>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Keep internal SLOs tighter than external SLAs:</strong> Companies rarely publish their internal SLO directly in customer contracts. If the commercial SLA promises <strong>99.9%</strong> (with billing credits below that), the engineering team sets an internal SLO of <strong>99.95%</strong> so alarms fire and remediation happens long before legal/financial penalties kick in (detailed in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>).</li>
  <li><strong>Joint Product + Engineering SLO sign-off:</strong> An SLO is a business decision, not just a backend preference. Product owners must agree to the budget and the consequence when it hits zero (slowing feature launches — covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lesson 1.3</a>).</li>
  <li><strong>Quarterly SLO Feasibility Review:</strong> Before signing a new nine, SREs run a feasibility check: multiply hard dependency SLAs, add scheduled upgrade windows, verify automated rollback times, and budget the required on-call rotation headcount. If the math fails on paper, you either fund the architecture upgrade or lower the SLO.</li>
  <li><strong>Tiered SLOs inside one company:</strong> Even giant tech platforms do not run everything at 99.999%. Checkout, authentication, and core messaging sit at 99.99%+; analytics exports, recommendations, and internal admin tools intentionally run at 99.0%–99.5% to save money and let teams ship faster.</li>
  <li><strong>Handle planned maintenance honestly — don’t hide behind SLA exclusions:</strong> Commercial SLAs often exclude scheduled maintenance from legal downtime math, yet users still experience an outage. Mature teams eliminate routine downtime with <strong>zero-downtime deploys</strong> (rolling/blue-green + expand-contract migrations, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Lesson 4.2</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">Lesson 4.4</a>), and whenever a maintenance window is unavoidable, announce it in advance and post live updates on a <strong>status page</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">Lesson 10.4</a>).</li>
</ul>

<h3>🧯 If it breaks during peak traffic</h3>
<p><strong>Scenario:</strong> It is <strong>08:02</strong> on LabFlow’s semester registration morning (traffic is ~144x normal, where 2 minutes down burns over 600% of a 99.9% monthly request budget). One of your two Express instances OOM-crashes, and your load balancer health check was accidentally left at <code>interval=30s × 3 fails = 90 seconds</code> — so half of all students are hitting <code>502 Bad Gateway</code> right now.</p>
<ol>
  <li><strong>Stop the bleeding at the proxy immediately:</strong> Mark the crashed instance <code>down</code> in the upstream pool (or reload nginx/LB config cleanly) so 100% of traffic routes to the healthy instance right away instead of waiting 90 seconds.</li>
  <li><strong>Protect N+1 headroom by shedding Tier 2:</strong> Flip the Tier 2 kill switch (reports, AI summaries → <code>503</code>) so the surviving Express instance does not hit 140% load and cascade-crash too.</li>
  <li><strong>Verify Tier 0 SLI before debugging:</strong> Confirm <code>POST /api/bookings</code> and <code>POST /api/login</code> return green <code>2xx</code> and healthy <code>p99</code> latency on the live dashboard.</li>
  <li><strong>Preserve crash evidence before restarting:</strong> Capture the dead container’s last logs and exit code (e.g., <code>docker inspect</code> / OOM <code>Exited (137)</code>) before recreating it so you do not erase the root cause, then bring a fresh instance back into rotation once verified via <code>/readyz</code>.</li>
  <li><strong>Post-peak budget &amp; config fix:</strong> Compute the exact request-based error budget burned during the 08:02 window (if budget is exhausted, apply your error-budget freeze policy), and tighten proxy health checks + safe passive failover (<code>max_fails=1</code> on idempotent reads) so the next crash costs under 1 second instead of 90 seconds.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] “How many minutes per month do 99.9% and 99.99% allow? Can a project on a single VPS realistically promise 99.99%?”</strong><br>
    <em>Sample answer:</em> Over a 30-day month (43,200 minutes), 99.9% allows 43.2 minutes and 99.99% allows only 4.32 minutes. A single VPS cannot realistically sustain 99.99% because a single OS reboot, disk-full event, kernel patch, or manual rollback takes several minutes and creates a single point of failure.<br>
    <em>Follow-up “why?”:</em> “What if I put two Docker containers on that same VPS?” — They still share the same OS, RAM, disk, network card, and VPS host (Shared Fate), so the host itself caps your ceiling.<br>
    <em>Common mistake:</em> Saying “I can reach 99.99% on 1 VPS if my Node code has no bugs” — ignoring OS maintenance, hardware failures, and human MTTR.</li>
  <li><strong>[Junior / 1–2 years] “We put two Node servers in parallel behind a load balancer, each at 99.9%. The formula says 99.9999%, yet last month we only got 99.85%. Why?”</strong><br>
    <em>Sample answer:</em> Three operational factors break the textbook formula: (1) Shared Fate (both nodes hit the same single PostgreSQL database or got the same bad deploy simultaneously), (2) slow health-check failover latency (e.g., 60–90 seconds per crash while 50% of traffic still hits the dead node, as we measured in Demo 2), and (3) insufficient N+1 capacity headroom (when one node dies at peak, the survivor overloads and crashes too).<br>
    <em>Follow-up “why?”:</em> “Why not just turn on automatic proxy retries for every endpoint?” — Automatic retries are only safe for idempotent requests; blindly retrying a timed-out <code>POST /payments</code> risks double-charging.<br>
    <em>Common mistake:</em> Blaming “network jitter” without mentioning Shared Fate, failover time, or database SPOF.</li>
  <li><strong>[Mid / 2–3 years] “Product management wants to upgrade our booking API from 99.9% to 99.99% to impress clients. How do you respond?”</strong><br>
    <em>Sample answer:</em> Put numbers on the table. Crossing to 99.99% cuts the monthly error budget to 4.32 minutes, which rules out human recovery (typical manual MTTR is 10–15 minutes). Delivering it honestly requires Multi-AZ active-active infrastructure, automated canary rollback under 60 seconds, automated DB failover, and a sustainable 24/7 on-call rotation large enough to separate primary and secondary shifts (typically estimated around 6–8 engineers, not a fixed standard). Compare the marginal monthly TCO per saved minute against the actual business revenue lost per minute of downtime; if downtime loss is small, propose keeping 99.9% overall while adding targeted peak-day protections.<br>
    <em>Follow-up “why?”:</em> “Why can’t just 1–2 engineers rotate 24/7 on-call instead of a larger pool (typically ~6–8)?” — Running 24/7 on-call with 1–2 people is unsustainable: rotating every other week causes rapid burnout, leaves no backup for vacations/illness, and cannot separate primary and secondary escalation.<br>
    <em>Common mistake:</em> Only quoting AWS server prices and forgetting engineering/on-call headcount cost.</li>
  <li><strong>[Senior / 3+ years] “Why does Google SRE call 100% the wrong reliability target, and what is the ‘over-achievement trap’?”</strong><br>
    <em>Sample answer:</em> First, users sit on unreliable networks and devices, so the jump from 99.99% to 100% is invisible to them while costs explode. Second, 0 error budget paralyzes deploys, security patching, major upgrades, and DR drills — accumulating hidden risk until a catastrophic failure occurs. Third, the over-achievement trap (documented with Google’s Chubby lock service) happens when a service promises 99.9% but delivers 99.999% for a year: downstream services silently drop their fallbacks and assume 100%, so a completely legal maintenance event breaks the whole company.<br>
    <em>Follow-up “why?”:</em> “How do you prevent downstream teams from treating your 99.9% service as 100%?” — Publish explicit SLOs, enforce them in design reviews, and run scheduled chaos/failover drills (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Chapter 11</a>) that burn a small controlled portion of the budget.<br>
    <em>Common mistake:</em> Answering only “because 100% is mathematically impossible” without explaining innovation velocity, security debt, or downstream over-reliance.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>HUMAN_MTTR_MIN=6 PEAK_MULTIPLIER=360 node chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs</code>. Even if an engineer cuts manual MTTR in half to 6 minutes, what percentage of a 99.99% monthly budget does ONE incident consume? And how many normal hours does a 2-minute outage at 360x peak equal?</li>
  <li>Open <code>chay/vhl-1-1-so-chin/02-do-song-song-va-failover-that.mjs</code>, add a fourth scenario D with <code>healthIntervalMs: 500, failThreshold: 1, passiveRetry: false</code> (faster active health check <em>without</em> passive retry, keeping the same <code>600, 2000, 4200</code> timing), and run it. Compare the 502 error counts across Scenarios B, D, and C and explain why they differ.</li>
  <li>Run <code>ENG_MONTHLY_USD=1500 LOSS_PER_MIN_USD=200 node chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs</code> and then <code>LOSS_PER_MIN_USD=1000</code>. At what downtime loss per minute does jumping from 99.95% to 99.99% flip from a loss to a profit?</li>
  <li>Copy <code>chay/vhl-1-1-so-chin/04-chon-so-chin-labflow.mjs</code> and add your own capstone project’s top 2 journeys (e.g., FlashCart checkout vs. FlashCart product reviews) with your own dependency ceiling, monthly change budget, and business loss per minute, then run it to pick each journey’s SLO.</li>
</ol>
<p><strong>Done when:</strong> You have real terminal outputs for all four steps and match the reference answers: (1) 6 min / 4.32 min = <strong>138.9%</strong> of a 99.99% budget (still breaks SLO), and 2 min × 360 = <strong>720 min = 12.00 normal hours</strong>; (2) Scenario D with 500 ms active probing without passive retry still drops roughly <strong>9–10 requests to 502</strong> (~94.9%–95.4% SLI in ~350–390 ms between probes, verified across 3 live runs) — far better than B (~42 errors) yet still behind C (0 errors, 100.00% SLI); (3) with <code>ENG_MONTHLY_USD=1500</code>, jumping 99.95% → 99.99% breaks even at <strong>$329.86/min</strong> (profitable at <code>$1000/min</code>, loss at <code>$200/min</code>); and (4) you have a printed SLO recommendation for your own project’s core journeys.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Nines (Availability nines)</span><span class="v">Shorthand for availability targets like 99.9% (three nines = 43.2 min/30d) or 99.99% (four nines = 4.32 min/30d); each extra nine cuts error budget 10x.</span></div>
  <div class="kv"><span class="k">MTBF (Mean Time Between Failures)</span><span class="v">Average operating time between consecutive failures; higher MTBF means failures occur less frequently.</span></div>
  <div class="kv"><span class="k">MTTR (Mean Time To Recovery)</span><span class="v">Total average time from incident start to full restoration, including detection, alerting, wake-up, diagnosis, fix/rollback, and verification.</span></div>
  <div class="kv"><span class="k">Failover Latency</span><span class="v">Time required to detect a dead node or region and shift live traffic to a healthy standby; slow failover directly consumes error budget.</span></div>
  <div class="kv"><span class="k">Active-Active / Active-Passive</span><span class="v">Redundancy modes where all instances/regions serve live traffic simultaneously (active-active) vs. a standby waiting to take over on failure (active-passive).</span></div>
  <div class="kv"><span class="k">Follow-the-Sun</span><span class="v">On-call staffing across multiple global time zones so an awake engineer is always on shift without 03:00 wake-up calls.</span></div>
  <div class="kv"><span class="k">TCO (Total Cost of Ownership)</span><span class="v">Full operational bill combining cloud/hardware infrastructure plus engineering salaries, 24/7 on-call rotations, tooling, and drill overhead.</span></div>
  <div class="kv"><span class="k">Over-achievement Trap</span><span class="v">Risk created when a service runs far above its published SLO (e.g., 99.999% instead of 99.9%), causing downstream callers to drop fallbacks and break on normal maintenance.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Each extra nine slashes your 30-day downtime budget 10x: 99.9% = 43.2 min, 99.99% = 4.32 min, 99.999% = 25.9 sec — and during a 144x registration peak, 2 minutes down burns the request budget of 4.8 normal hours.</li>
  <li>Typical manual human recovery (~13 minutes) consumes 301% of a 99.99% monthly budget in a single incident, so the fourth nine mathematically requires automated detection, traffic shifting, and rollback under 60 seconds.</li>
  <li>Parallel servers only add a nine when three operational conditions hold: independent failure domains (no Shared Fate), fast failover detection/ejection (measured live in Demo 2: 78.57% SLI with slow health checks vs. 100.00% with passive failover), and N+1 capacity headroom.</li>
  <li>The fourth and fifth nines demand Multi-AZ/Multi-Region isolation (even AWS <code>us-east-1</code> suffered multi-hour outages in Dec 2021 and Oct 2025), validated staged rollouts (Cloudflare Nov 2025), and sustainable 24/7 on-call rotations large enough to separate primary and secondary shifts (typically estimated around 6–8+ engineers, not a fixed standard, or Follow-the-Sun).</li>
  <li>People and process dominate the TCO cliff: marginal cost per saved minute jumps from single-digit dollars (99% → 99.9%) to hundreds or thousands of dollars (99.99% → 99.999%), so only buy a nine when downtime costs more than the upgrade.</li>
  <li>100% reliability is the wrong operational goal: zero error budget halts security patches, upgrades, and drills while creating the over-achievement trap; pick tiered SLOs per user journey (e.g., LabFlow 99.9% Tier 0 / 99.5% Tier 1 / 99.0% Tier 2).</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Embracing Risk &amp; Service Level Objectives</span><span class="lc-sub">Read Chapters 3 and 4 for why 100% is the wrong target, the Chubby over-achievement lesson, and error-budget economics.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">The Site Reliability Workbook — Implementing &amp; Alerting on SLOs</span><span class="lc-sub">Practical guidance on setting achievable SLO targets, request-based vs. time-based budgets, and tying budgets to operational policy.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Official reference for fault isolation, Multi-AZ vs. Multi-Region availability math, and automated recovery design.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library — Reliability &amp; Availability Articles</span><span class="lc-sub">Deep engineering essays on cell-based isolation, health checks, failover, and avoiding single points of failure at scale.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/101925/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS Postmortem — DynamoDB &amp; us-east-1 Event (Oct 19–20, 2025)</span><span class="lc-sub">Official summary of how a DNS automation race condition impacted an entire cloud region for hours — proving why 99.99%+ cannot rely blindly on one region.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem — 18 November 2025 Outage</span><span class="lc-sub">Official account of how an oversized auto-generated config file propagated globally and caused 5xx errors faster than humans could react.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Độ tin cậy &amp; Kinh tế học vận hành</span>
<h2>Mỗi số 9 thêm vào cắt ngân sách lỗi đi 10 lần — và nhân vọt thứ đội vận hành phải dựng, phải trực và phải trả tiền</h2>
<p class="lead">Nói câu “hệ thống của em đạt 99,99% uptime” trong slide bảo vệ đồ án chỉ mất hai giây, nhưng bước từ ba số 9 (99,9%) sang bốn số 9 (99,99%) làm thay đổi gần như toàn bộ cách bạn nuôi hệ thống mỗi ngày. Trong bài này bạn sẽ tự tính bằng mã chiếc đồng hồ vận hành cho từng số 9 (phút hỏng, trần MTTR so với tốc độ phản ứng của con người và mức đốt ngân sách ở giờ cao điểm), đo thật trên <code>127.0.0.1</code> xem health-check chậm làm bay mất số 9 thứ hai ra sao, bóc tách đủ bốn cột trụ của số 9 thứ tư và thứ năm (đa vùng, deploy tự động lùi, trực 24/7 và tổng chi phí TCO), rồi chứng minh vì sao mục tiêu 100% lại khiến hệ thống mong manh hơn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5 — Tính sẵn sàng trong hợp đồng (1/2)</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — SLO, ngân sách lỗi và thiết kế cho hỏng hóc</a>: định nghĩa bộ ba SLI/SLO/SLA, bảng quy đổi 30 ngày cơ bản, cảnh báo đa cửa sổ – đa tốc độ đốt, công thức nối tiếp/song song kèm lỗi chung số phận (Shared Fate) trên giấy, cầu dao ngắt mạch và vách ngăn. Bài này <strong>không giảng lại</strong> các phần thiết kế đó mà đi thẳng vào <strong>ghế người vận hành hằng ngày</strong>: tốc độ phản ứng của con người đấu với trần MTTR, đo thật độ trễ chuyển dự phòng (failover), bài toán nhân sự trực 24/7, giá mua thêm từng phút uptime và cách chọn đúng số 9 cho từng hành trình của <strong>LabFlow</strong>.</p></div>

<h3>1. Quy đổi số 9 sang đồng hồ vận hành: phút hỏng, trần MTTR và giới hạn phản ứng của con người</h3>
<p>Hãy tưởng tượng <strong>SLO (Service Level Objective — mục tiêu mức dịch vụ)</strong> giống như cam kết giờ tàu chạy của một tuyến tàu cao tốc, còn <strong>ngân sách lỗi (error budget = <code>100% - SLO</code>)</strong> là đúng số phút được phép trễ mỗi tháng cho <em>mọi nguyên nhân cộng lại</em>: sửa ray, lỗi tín hiệu, thời tiết xấu và đổi lái tàu. Một tuyến tàu ngoại ô hứa đúng giờ 99% có tới 7,2 giờ trễ mỗi tháng 30 ngày để xoay xở. Một tuyến cao tốc hứa 99,99% chỉ có đúng <strong>4,32 phút</strong> — vừa đủ gạt lại một cần chuyển ray tự động, chứ đừng mơ gọi thợ từ nhà chạy ra ga.</p>

<p>Trong vận hành hằng ngày, hai con số quyết định bạn có sống sót trong chiếc đồng hồ đó hay không:</p>
<ul>
  <li><strong>MTBF (Mean Time Between Failures — thời gian trung bình giữa các lần hỏng)</strong>: trung bình hệ thống chạy êm được bao lâu trước khi có sự cố (deploy lỗi, tràn RAM OOM, đầy đĩa, nhà cung cấp trục trặc).</li>
  <li><strong>MTTR (Mean Time To Recovery — thời gian trung bình để phục hồi)</strong>: tính từ đúng giây người dùng đầu tiên gặp lỗi cho tới khi dịch vụ xanh trở lại. Điểm mấu chốt: MTTR <strong>không phải</strong> chỉ là thời gian chạy lệnh khởi động lại container — nó là <code>Phát hiện + Báo động &amp; Đánh thức người trực + Chẩn đoán + Lùi bản/Sửa + Kiểm tra lại</code>.</li>
</ul>
<p>Độ sẵn sàng (availability) nối hai con số đó với bảng số phút hỏng bằng một phép xấp xỉ rất trực quan: <code>Availability ≈ MTBF / (MTBF + MTTR)</code>. Hiểu nôm na, <strong>MTBF</strong> cho biết hệ thống <em>bao lâu mới hỏng một lần</em>, còn <strong>MTTR</strong> cho biết <em>mỗi lần hỏng ăn mất bao nhiêu phút</em> trong ngân sách tháng. Ví dụ ngắn bằng số: nếu hệ thống chạy êm <strong>MTBF = 30 ngày (43.200 phút)</strong> rồi gặp một sự cố mất <strong>MTTR = 13 phút</strong> mới phục hồi, thì độ sẵn sàng là <code>43.200 / (43.200 + 13) ≈ 99,97%</code> — thoải mái vượt 99,9% (cho phép 43,2 phút), nhưng rớt ngay khỏi 99,99% (chỉ cho 4,32 phút). Mỗi số 9 thêm vào cắt trần thời gian hỏng đi 10 lần, và ngay lập tức đập thẳng vào một bức tường sinh học: <strong>tốc độ phản ứng của con người</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phút 0 → 1</span><span class="lz-t">Phát hiện &amp; bật báo động</span><span class="lz-d">Chu kỳ lấy chỉ số cộng cửa sổ kiểm tra thấy lỗi 5xx tăng vọt và gọi điện/nhắn tin cho người trực (~1 phút).</span></div>
  <div class="lz-step"><span class="lz-k">Phút 1 → 4</span><span class="lz-t">Tỉnh giấc, MFA &amp; mở máy</span><span class="lz-d">Kỹ sư trực lúc 03:00 sáng giật mình dậy, xác nhận cảnh báo, mở laptop, bật VPN và mở bảng theo dõi (~3 phút).</span></div>
  <div class="lz-step"><span class="lz-k">Phút 4 → 9</span><span class="lz-t">Chẩn đoán &amp; đọc log</span><span class="lz-d">Xem vừa có bản deploy nào không, đọc log lỗi, phân biệt là lỗi code app, khoá CSDL hay nhà cung cấp chết (~5 phút).</span></div>
  <div class="lz-step"><span class="lz-k">Phút 9 → 13</span><span class="lz-t">Lùi bản bằng tay &amp; xác nhận</span><span class="lz-d">Chạy script rollback (lùi bản), chờ container lên và qua kiểm sức khoẻ, xác nhận 5xx về 0 (~4 phút). <strong>Tổng: 13 phút = 301% ngân sách cả tháng của 99,99%!</strong></span></div>
</div>

<p>Hãy nhìn kỹ dòng thời gian 13 phút đó. Kể cả một kỹ sư cực giỏi, thao tác cực nhanh lúc 3 giờ sáng cũng không thể tự tay xử lý xong trong giới hạn <strong>4,32 phút</strong> mỗi tháng của 99,99%. Phép tính nhỏ này giải thích một luật bất thành văn của nghề vận hành: <strong>99,9% vẫn cho phép con người can thiệp có kỷ luật; nhưng 99,99% về mặt toán học CẤM chờ con người dậy sửa các lỗi phổ biến</strong>. Phát hiện, chuyển hướng lưu lượng và lùi bản bắt buộc phải tự động trong vài giây.</p>

<p>Còn một cú lật kèo thứ hai mà bảng quy đổi tĩnh hay che giấu: <strong>ngân sách theo thời gian so với ngân sách theo request</strong>. Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Bài 0.2</a>, ta đã ước lượng ngày mở đăng ký phòng lab lúc 08:00 sáng trên LabFlow có lưu lượng gấp khoảng <strong>144 lần</strong> trung bình tháng (giả định ~120.000 request/ngày ≈ 1,39 req/s so với ~200 req/s lúc mở cổng). Khi SLI (Service Level Indicator — chỉ số mức dịch vụ) đo bằng tỉ lệ request tốt trên tổng request hợp lệ (cách đo gần trải nghiệm người dùng nhất — bạn sẽ tính thật từ log ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>), thì <strong>2 phút sập đúng 08:00 sáng đốt ngân sách request bằng 288 phút (4,8 giờ) sập vào ngày thường</strong>!</p>

<h4>Chạy thử từng bước — Demo 1: tự tính đồng hồ số 9, trần MTTR của con người và mức đốt ngân sách giờ cao điểm</h4>
<p>Lưu thành <code>chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs</code> và chạy bằng Node 22+ (không cần cài gói ngoài). Thử đổi biến môi trường <code>HUMAN_MTTR_MIN</code> hoặc <code>PEAK_MULTIPLIER</code> để kiểm thử đúng hệ thống của bạn:</p>

<pre><code class="language-javascript">// chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs
// Quy đổi từng "số 9" ra đồng hồ vận hành (ngày/tuần/tháng/năm), trần MTTR
// cho phản ứng của con người, và chênh lệch ngân sách theo thời gian vs theo request ở giờ cao điểm.
// Chạy bằng Node 22+ không cần gói ngoài:
//   node chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs
// Thử đổi tham số:
//   HUMAN_MTTR_MIN=10 PEAK_MULTIPLIER=200 PEAK_OUTAGE_MIN=3 node chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs

const HUMAN_MTTR_MIN = Number(process.env.HUMAN_MTTR_MIN ?? 13); // 1p phát hiện + 3p dậy/mở máy + 5p chẩn đoán + 4p lùi bản
const PEAK_MULTIPLIER = Number(process.env.PEAK_MULTIPLIER ?? 144); // tỉ lệ đỉnh/trung bình ngày mở đăng ký (Bài 0.2)
const PEAK_OUTAGE_MIN = Number(process.env.PEAK_OUTAGE_MIN ?? 2); // sự cố 2 phút đúng 08:00 sáng mở cổng

const NINES = [99, 99.5, 99.9, 99.95, 99.99, 99.999];
const MIN_DAY = 24 * 60;
const MIN_WEEK = 7 * MIN_DAY;
const MIN_MONTH_30 = 30 * MIN_DAY;     // 43.200 phút
const MIN_YEAR_365 = 365 * MIN_DAY;    // 525.600 phút
const MIN_YEAR_366 = 366 * MIN_DAY;    // 527.040 phút (năm nhuận)

function fmtDuration(minutes) {
  if (minutes &gt;= 60) return &#96;&#36;{(minutes / 60).toFixed(2)} gio (&#36;{minutes.toFixed(1)}p)&#96;;
  if (minutes &gt;= 1) return &#96;&#36;{minutes.toFixed(2)} phut&#96;;
  return &#96;&#36;{(minutes * 60).toFixed(1)} giay&#96;;
}

console.log('=== PHAN 1: BANG QUY DOI SO 9 SANG DONG HO VAN HANH ===');
console.log('SLO (%)  | Moi ngay      | Moi tuan          | 30 ngay (thang)       | 365 ngay (nam)         | Nam nhuan 366 ngay');
console.log('-'.repeat(118));
for (const slo of NINES) {
  const err = 1 - slo / 100;
  console.log(
    &#96;&#36;{slo.toFixed(3).padStart(7)}% | &#96; +
    &#96;&#36;{fmtDuration(MIN_DAY * err).padEnd(13)} | &#96; +
    &#96;&#36;{fmtDuration(MIN_WEEK * err).padEnd(17)} | &#96; +
    &#96;&#36;{fmtDuration(MIN_MONTH_30 * err).padEnd(21)} | &#96; +
    &#96;&#36;{fmtDuration(MIN_YEAR_365 * err).padEnd(22)} | &#96; +
    &#96;&#36;{fmtDuration(MIN_YEAR_366 * err)}&#96;
  );
}

console.log('&#92;n=== PHAN 2: TRAN MTTR VA SU THAT VE PHAN UNG CUA CON NGUOI (30 NGAY) ===');
console.log(&#96;Gia dinh MTTR khi nguoi truc xu ly bang tay = &#36;{HUMAN_MTTR_MIN} phut&#96;);
console.log('  (1p phat hien + 3p danh thuc/mo may + 5p doc log + 4p rollback va kiem tra)');
console.log('SLO (%)  | Ngan sach 30d     | Tran MTTR (1 vu/th) | Tran MTTR (2 vu/th) | 1 vu tay 13p dot (% NS) | Con nguoi kip khong?');
console.log('-'.repeat(122));
for (const slo of [99.5, 99.9, 99.95, 99.99, 99.999]) {
  const budgetMin = MIN_MONTH_30 * (1 - slo / 100);
  const pctHuman = (HUMAN_MTTR_MIN / budgetMin) * 100;
  const verdict =
    pctHuman &lt;= 35 ? 'DU KIP (con du dia)' :
    pctHuman &lt;= 100 ? 'SAT TRAN (chi 1 vu)' :
    'KHONG KIP -&gt; BAT BUOC TU DONG';
  console.log(
    &#96;&#36;{slo.toFixed(3).padStart(7)}% | &#96; +
    &#96;&#36;{fmtDuration(budgetMin).padEnd(17)} | &#96; +
    &#96;&#36;{fmtDuration(budgetMin).padEnd(19)} | &#96; +
    &#96;&#36;{fmtDuration(budgetMin / 2).padEnd(19)} | &#96; +
    &#96;&#36;{pctHuman.toFixed(1).padStart(22)}% | &#96; +
    &#96;&#36;{verdict}&#96;
  );
}

console.log('&#92;n=== PHAN 3: THOI GIAN vs REQUEST — 2 PHUT SAP LUC 08:00 MO DANG KY LABFLOW ===');
// Giả định lưu lượng nền trung bình = 1,39 req/s (từ Bài 0.2: 120.000 req/ngày) =&gt; 30 ngày = 3.600.000 req
const AVG_RPS = 1.39;
const MONTHLY_REQS = Math.round(AVG_RPS * MIN_MONTH_30 * 60);
const PEAK_RPS = AVG_RPS * PEAK_MULTIPLIER;
const lostReqsOffPeak = Math.round(PEAK_OUTAGE_MIN * 60 * AVG_RPS);
const lostReqsPeak = Math.round(PEAK_OUTAGE_MIN * 60 * PEAK_RPS);
const eqAvgMinutes = PEAK_OUTAGE_MIN * PEAK_MULTIPLIER;

console.log(&#96;Gia dinh: luu luong trung binh = &#36;{AVG_RPS} req/s (~&#36;{MONTHLY_REQS.toLocaleString('en-US')} req / 30 ngay)&#96;);
console.log(&#96;          dinh mo dang ky = &#36;{PEAK_MULTIPLIER}x trung binh (~&#36;{PEAK_RPS.toFixed(1)} req/s) | thoi gian sap = &#36;{PEAK_OUTAGE_MIN} phut&#96;);
console.log(&#96;- Sap &#36;{PEAK_OUTAGE_MIN} phut luc binh thuong : mat ~&#36;{lostReqsOffPeak.toLocaleString('en-US')} req&#96;);
console.log(&#96;- Sap &#36;{PEAK_OUTAGE_MIN} phut luc 08:00 dinh: mat ~&#36;{lostReqsPeak.toLocaleString('en-US')} req (tuong duong &#36;{eqAvgMinutes} phut = &#36;{(eqAvgMinutes / 60).toFixed(2)} gio binh thuong!)&#96;);
console.log('SLO (%)  | Loi req toi da/30d | % NS dot (luc thuong) | % NS dot (luc 08:00 dinh) | Ket qua');
console.log('-'.repeat(92));
for (const slo of [99.0, 99.5, 99.9, 99.95, 99.99]) {
  const allowedReqs = MONTHLY_REQS * (1 - slo / 100);
  const pctNorm = (lostReqsOffPeak / allowedReqs) * 100;
  const pctPeak = (lostReqsPeak / allowedReqs) * 100;
  console.log(
    &#96;&#36;{slo.toFixed(2).padStart(7)}% | &#96; +
    &#96;&#36;{Math.round(allowedReqs).toLocaleString('en-US').padStart(18)} | &#96; +
    &#96;&#36;{pctNorm.toFixed(2).padStart(20)}% | &#96; +
    &#96;&#36;{pctPeak.toFixed(1).padStart(24)}% | &#96; +
    &#96;&#36;{pctPeak &gt; 100 ? 'VO NGAN SACH NGAY LAP TUC' : 'CON TRONG NGAN SACH'}&#96;
  );
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định, máy bạn sẽ in đúng từng chữ số với giá trị mặc định):</p>
<div class="out">=== PHAN 1: BANG QUY DOI SO 9 SANG DONG HO VAN HANH ===
SLO (%)  | Moi ngay      | Moi tuan          | 30 ngay (thang)       | 365 ngay (nam)         | Nam nhuan 366 ngay
----------------------------------------------------------------------------------------------------------------------
 99.000% | 14.40 phut    | 1.68 gio (100.8p) | 7.20 gio (432.0p)     | 87.60 gio (5256.0p)    | 87.84 gio (5270.4p)
 99.500% | 7.20 phut     | 50.40 phut        | 3.60 gio (216.0p)     | 43.80 gio (2628.0p)    | 43.92 gio (2635.2p)
 99.900% | 1.44 phut     | 10.08 phut        | 43.20 phut            | 8.76 gio (525.6p)      | 8.78 gio (527.0p)
 99.950% | 43.2 giay     | 5.04 phut         | 21.60 phut            | 4.38 gio (262.8p)      | 4.39 gio (263.5p)
 99.990% | 8.6 giay      | 1.01 phut         | 4.32 phut             | 52.56 phut             | 52.70 phut
 99.999% | 0.9 giay      | 6.0 giay          | 25.9 giay             | 5.26 phut              | 5.27 phut

=== PHAN 2: TRAN MTTR VA SU THAT VE PHAN UNG CUA CON NGUOI (30 NGAY) ===
Gia dinh MTTR khi nguoi truc xu ly bang tay = 13 phut
  (1p phat hien + 3p danh thuc/mo may + 5p doc log + 4p rollback va kiem tra)
SLO (%)  | Ngan sach 30d     | Tran MTTR (1 vu/th) | Tran MTTR (2 vu/th) | 1 vu tay 13p dot (% NS) | Con nguoi kip khong?
--------------------------------------------------------------------------------------------------------------------------
 99.500% | 3.60 gio (216.0p) | 3.60 gio (216.0p)   | 1.80 gio (108.0p)   |                    6.0% | DU KIP (con du dia)
 99.900% | 43.20 phut        | 43.20 phut          | 21.60 phut          |                   30.1% | DU KIP (con du dia)
 99.950% | 21.60 phut        | 21.60 phut          | 10.80 phut          |                   60.2% | SAT TRAN (chi 1 vu)
 99.990% | 4.32 phut         | 4.32 phut           | 2.16 phut           |                  300.9% | KHONG KIP -&gt; BAT BUOC TU DONG
 99.999% | 25.9 giay         | 25.9 giay           | 13.0 giay           |                 3009.3% | KHONG KIP -&gt; BAT BUOC TU DONG

=== PHAN 3: THOI GIAN vs REQUEST — 2 PHUT SAP LUC 08:00 MO DANG KY LABFLOW ===
Gia dinh: luu luong trung binh = 1.39 req/s (~3,602,880 req / 30 ngay)
          dinh mo dang ky = 144x trung binh (~200.2 req/s) | thoi gian sap = 2 phut
- Sap 2 phut luc binh thuong : mat ~167 req
- Sap 2 phut luc 08:00 dinh: mat ~24,019 req (tuong duong 288 phut = 4.80 gio binh thuong!)
SLO (%)  | Loi req toi da/30d | % NS dot (luc thuong) | % NS dot (luc 08:00 dinh) | Ket qua
--------------------------------------------------------------------------------------------
  99.00% |             36,029 |                 0.46% |                     66.7% | CON TRONG NGAN SACH
  99.50% |             18,014 |                 0.93% |                    133.3% | VO NGAN SACH NGAY LAP TUC
  99.90% |              3,603 |                 4.64% |                    666.7% | VO NGAN SACH NGAY LAP TUC
  99.95% |              1,801 |                 9.27% |                   1333.3% | VO NGAN SACH NGAY LAP TUC
  99.99% |                360 |                46.35% |                   6666.6% | VO NGAN SACH NGAY LAP TUC</div>

<div class="note-ct"><strong>Thực tế vận hành trên <code>cuongthai.com</code>:</strong> Ngày <code>03/07/2026</code> và <code>06/07/2026</code>, hai quy trình deploy tự động khi push lên <code>main</code> đua nhau chạy làm feed lỗi 500 vì lệch schema và giết container backend <code>Exited (137)</code> kèm container mồ côi; ngày <code>18/08/2026</code>, một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB. Việc chuyển bước build ảnh Docker về máy nhà (12 nhân / 31 GB) rồi khoá deploy về một script tuần tự duy nhất giúp giảm đúng loại sự cố này mà chưa cần tốn tiền thuê cloud đa vùng; tuy nhiên chưa có số đo uptime thật trên hệ thống này nên trần thực tế của một VPS đơn có người deploy/khắc phục chỉ ước chừng <strong>99,5%–99,9%</strong> — ta sẽ học cách đo thật từ log ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên tính bảo trì định kỳ và lưu lượng giờ cao điểm khi báo số 9.</strong> Nhiều đội quảng cáo “uptime 99,99%” rồi lặng lẽ thòng thêm dòng chữ nhỏ: “không tính cửa sổ bảo trì 02:00–03:00 sáng Chủ nhật”. Dù hợp đồng SLA có thể loại trừ bảo trì có kế hoạch khỏi cách tính phạt, nhưng với người dùng mở app lúc 02:15 thì màn hình bảo trì vẫn là hệ thống chết! Chỉ cần dừng bảo trì 30 phút một lần mỗi tháng, độ sẵn sàng thật phía người dùng không thể vượt quá <code>1 - 30/43200 = 99,93%</code> dù cả tháng không có lỗi nào. Tương tự, Phần 3 của Demo 1 chứng minh chỉ 2 phút sập đúng đỉnh 144x đã đốt sạch <strong>666,7%</strong> ngân sách request của 99,9%. Hãy luôn tính thật cả thời gian bảo trì, triệt tiêu dừng máy thường lệ bằng deploy không downtime (Chương 4), thông báo trước qua trang trạng thái khi bất đắc dĩ phải bảo trì (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">Bài 10.4</a>), và bảo vệ giờ cao điểm (Chương 3).</p></div>

<h3>2. Phụ thuộc nối tiếp nhân xác suất, dự phòng song song cộng thêm số 9 — và thứ âm thầm ăn mất số 9 thứ hai</h3>
<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a> bạn đã biết phép tính trên giấy: các thành phần mắc nối tiếp thì nhân xác suất (<code>A_total = A_1 × A_2 × … × A_n</code>), nên cứ thêm một mắt xích đồng bộ là trần độ sẵn sàng bị kéo <em>tụt xuống</em>; còn <code>k</code> thành phần độc lập mắc song song cho ra <code>A_par = 1 - (1 - A)^k</code> giúp cộng thêm số 9 — trừ khi dính <strong>Shared Fate (lỗi chung số phận)</strong> như chung một VPS, chung một CSDL đơn hay cùng nhận một bản deploy lỗi.</p>

<p>Giờ hãy đội mũ người vận hành và hỏi câu khó hơn: <strong>ngay cả khi hai máy chủ nằm trên hai máy vật lý tách biệt hoàn toàn (không Shared Fate), vì sao nhiều đội VẪN không nhận được thêm số 9 nào?</strong> Hãy liên tưởng tới máy bay hai động cơ. Có thêm động cơ thứ hai chỉ cứu được chuyến bay nếu đồng thời thoả mãn ba điều kiện vận hành:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Điều kiện 1 · Tách miền lỗi</span><span class="lz-v">Hai động cơ không được hút chung một bồn nhiên liệu lẫn nước (không Shared Fate: khác máy vật lý/vùng AZ, khác nguồn điện/mạng và triển khai từng bước để một bản deploy lỗi không giết cả hai cùng giây).</span></div>
  <div class="lz-layer"><span class="lz-k">Điều kiện 2 · Chuyển dự phòng dưới vài giây</span><span class="lz-v">Nếu động cơ 1 tắt mà buồng lái chờ 90 giây mới nhận ra và bù lực đẩy, hành khách vẫn rơi tự do. Trong phần mềm, <strong>chu kỳ health-check × số lần trượt liên tiếp</strong> chính là khoảng thời gian ăn thẳng vào ngân sách lỗi mỗi khi có máy chết.</span></div>
  <div class="lz-layer"><span class="lz-k">Điều kiện 3 · Khoảng dư năng lực N+1</span><span class="lz-v">Nếu 2 máy đang chạy ở mức 70% CPU mỗi máy mà 1 máy chết, máy sống sót lập tức hứng 140% tải rồi sập OOM vài giây sau — biến kiến trúc “song song” thành cú sập nối tiếp dây chuyền (bạn sẽ đo thật N+1 ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-2-headroom">Bài 2.2</a>).</span></div>
</div>

<p>Từ phép nhân xác suất nối tiếp ở trên rút ra một <strong>quy tắc kinh nghiệm</strong> cho phụ thuộc nối tiếp cứng: phụ thuộc cứng nên bền hơn SLO của chính mình ít nhất một bậc. Nếu không, khi dịch vụ của bạn nhắm tới <strong>99,99%</strong> (4,32 phút/tháng) mà gọi đồng bộ 3–4 phụ thuộc cứng chỉ ngang bậc đó, xác suất lỗi cộng dồn sẽ kéo cả chuỗi tụt xuống dưới mục tiêu — buộc bạn phải tách chúng khỏi đường nóng bằng bộ đệm, hàng đợi hay dự phòng nhiều nhà cung cấp (ta sẽ thiết kế né SLA nhà cung cấp ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>).</p>

<h4>Chạy thử từng bước — Demo 2: đo thật trên <code>127.0.0.1</code> — 1 máy đơn đấu với 2 máy song song (failover chậm vs nhanh)</h4>
<p>Đừng chỉ tin công thức trên giấy — hãy nhìn nó xảy ra trên socket HTTP thật. Lưu tệp <code>chay/vhl-1-1-so-chin/02-do-song-song-va-failover-that.mjs</code> (dùng cổng cục bộ <code>19835–19837</code>, chỉ cần <code>node:http</code> có sẵn, không cài gói ngoài). Chương trình bắn tải mô hình mở thật (~50 req/s) qua reverse proxy (máy chủ đại diện ngược) trong lúc đánh sập <code>app-A</code> đúng 2.000 ms giữa chừng ở ba cấu hình vận hành khác nhau, sau đó tính tác động của thời gian failover (chuyển dự phòng) lên mục tiêu 99,99% trong 30 ngày:</p>

<pre><code class="language-javascript">// chay/vhl-1-1-so-chin/02-do-song-song-va-failover-that.mjs
// Đo THẬT trên 127.0.0.1 (cổng 19835-19837):
// 1. 1 máy chủ đơn bị chết 2 giây giữa lúc có tải -&gt; rớt SLI nặng.
// 2. 2 máy chủ song song nhưng health-check CHẬM (1,2s x 2 lần trượt = ~2,4s) -&gt; mất sạch số 9 cộng thêm!
// 3. 2 máy chủ song song + passive ejection (gặp lỗi kết nối lập tức chuyển sang máy còn sống) -&gt; 100% SLI.
// Chạy bằng Node 22+: node chay/vhl-1-1-so-chin/02-do-song-song-va-failover-that.mjs

import http from 'node:http';

const PROXY_PORT = 19835;
const BACKEND_A_PORT = 19836;
const BACKEND_B_PORT = 19837;

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function startBackend(name, port) {
  let alive = true;
  const server = http.createServer((req, res) =&gt; {
    if (!alive) {
      // Mô phỏng máy chết đột ngột: phá vỡ kết nối TCP (ECONNRESET)
      req.socket.destroy();
      return;
    }
    if (req.url === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('ok');
      return;
    }
    setTimeout(() =&gt; {
      if (!alive) {
        req.socket.destroy();
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, backend: name }));
    }, 5);
  });

  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        name,
        port,
        crash() { alive = false; },
        recover() { alive = true; },
        close: () =&gt; new Promise((r) =&gt; server.close(() =&gt; r())),
      });
    });
  });
}

function forwardOnce(port, path, timeoutMs = 400) {
  return new Promise((resolve, reject) =&gt; {
    const req = http.request(
      { host: '127.0.0.1', port, path, method: 'GET', timeout: timeoutMs, agent: false },
      (res) =&gt; {
        let body = '';
        res.on('data', (c) =&gt; { body += c; });
        res.on('end', () =&gt; resolve({ status: res.statusCode, body }));
      }
    );
    req.on('timeout', () =&gt; { req.destroy(new Error('ETIMEDOUT')); });
    req.on('error', reject);
    req.end();
  });
}

function startProxy(port, targets, { healthIntervalMs, failThreshold, passiveRetry }) {
  const nodes = targets.map((t) =&gt; ({ ...t, healthy: true, fails: 0 }));
  let rr = 0;

  const timer = healthIntervalMs &gt; 0 ? setInterval(async () =&gt; {
    for (const n of nodes) {
      try {
        const r = await forwardOnce(n.port, '/healthz', 250);
        if (r.status === 200) {
          n.fails = 0;
          n.healthy = true;
        } else {
          n.fails++;
          if (n.fails &gt;= failThreshold) n.healthy = false;
        }
      } catch {
        n.fails++;
        if (n.fails &gt;= failThreshold) n.healthy = false;
      }
    }
  }, healthIntervalMs) : null;

  const server = http.createServer(async (req, res) =&gt; {
    const healthyNodes = nodes.filter((n) =&gt; n.healthy);
    if (healthyNodes.length === 0) {
      res.writeHead(503, { 'Content-Type': 'application/json' });
      res.end('{"error":"NO_HEALTHY_UPSTREAM"}');
      return;
    }

    const chosen = healthyNodes[rr++ % healthyNodes.length];
    try {
      const r = await forwardOnce(chosen.port, req.url, 400);
      res.writeHead(r.status, { 'Content-Type': 'application/json' });
      res.end(r.body);
    } catch {
      if (passiveRetry) {
        // Loại bỏ nút hỏng NGAY LẬP TỨC và chuyển sang nút khỏe kế tiếp
        chosen.healthy = false;
        const backup = nodes.find((n) =&gt; n.healthy &amp;&amp; n.port !== chosen.port);
        if (backup) {
          try {
            const r2 = await forwardOnce(backup.port, req.url, 400);
            res.writeHead(r2.status, { 'Content-Type': 'application/json' });
            res.end(r2.body);
            return;
          } catch {
            // rơi xuống 502
          }
        }
      }
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end('{"error":"BAD_GATEWAY"}');
    }
  });

  return new Promise((resolve, reject) =&gt; {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        close: () =&gt; {
          if (timer) clearInterval(timer);
          return new Promise((r) =&gt; server.close(() =&gt; r()));
        },
      });
    });
  });
}

async function runScenario(label, backends, proxyOpts, crashAtMs, crashDurationMs, totalDurationMs) {
  const proxy = await startProxy(PROXY_PORT, backends.map((b) =&gt; ({ name: b.name, port: b.port })), proxyOpts);
  let total = 0, ok = 0, err5xx = 0, netErr = 0;
  let firstErrAt = null, lastErrAt = null;
  const t0 = Date.now();
  const inflight = [];

  setTimeout(() =&gt; backends[0].crash(), crashAtMs);
  setTimeout(() =&gt; backends[0].recover(), crashAtMs + crashDurationMs);

  // Mô hình MỞ: bắn đều mỗi 20ms (~50 req/s) bất kể phản hồi chậm hay lỗi
  while (Date.now() - t0 &lt; totalDurationMs) {
    total++;
    const p = forwardOnce(PROXY_PORT, '/api/rooms', 600)
      .then((r) =&gt; {
        if (r.status === 200) ok++;
        else {
          err5xx++;
          const now = Date.now() - t0;
          if (firstErrAt === null) firstErrAt = now;
          lastErrAt = now;
        }
      })
      .catch(() =&gt; {
        netErr++;
        const now = Date.now() - t0;
        if (firstErrAt === null) firstErrAt = now;
        lastErrAt = now;
      });
    inflight.push(p);
    await sleep(20);
  }
  await Promise.all(inflight);
  await proxy.close();
  backends[0].recover();

  const sli = (ok / total) * 100;
  const errWindowMs = firstErrAt !== null ? (lastErrAt - firstErrAt) : 0;
  console.log(&#96;--- &#36;{label} ---&#96;);
  console.log(&#96;  Tong request: &#36;{total} | 200 OK: &#36;{ok} | Loi 502/503: &#36;{err5xx} | Loi mang: &#36;{netErr}&#96;);
  console.log(&#96;  SLI do that : &#36;{sli.toFixed(2)}% | Cua so nguoi dung thay loi: &#36;{errWindowMs} ms&#96;);
  return { total, ok, err5xx, netErr, sli, errWindowMs };
}

const guard = setTimeout(() =&gt; { console.error('Qua thoi gian bao ve 18s'); process.exit(1); }, 18000);
guard.unref();

const backendA = await startBackend('app-A', BACKEND_A_PORT);
const backendB = await startBackend('app-B', BACKEND_B_PORT);

try {
  console.log('=== PHAN 1: DO THAT TREN 127.0.0.1 (app-A sap 2000ms giua tai ~50 req/s) ===');
  await runScenario(
    'A. 1 may chu don (Single instance — khong du phong)',
    [backendA],
    { healthIntervalMs: 0, failThreshold: 1, passiveRetry: false },
    600, 2000, 4200
  );
  await runScenario(
    'B. 2 may song song, health-check CHAM (1200ms x 2 lan truot = ~2400ms)',
    [backendA, backendB],
    { healthIntervalMs: 1200, failThreshold: 2, passiveRetry: false },
    600, 2000, 4200
  );
  await runScenario(
    'C. 2 may song song, health-check NHANH (300ms) + passive failover tuc thi',
    [backendA, backendB],
    { healthIntervalMs: 300, failThreshold: 1, passiveRetry: true },
    600, 2000, 4200
  );

  console.log('&#92;n=== PHAN 2: TOAN HOC NOI TIEP vs SONG SONG CO TINH DO TRE FAILOVER (30 NGAY) ===');
  const MONTH_MIN = 43200;
  const serialComponents = [
    { name: 'DNS + Edge CDN', avail: 0.9999 },
    { name: 'Load Balancer', avail: 0.9999 },
    { name: 'App Tier', avail: 0.9995 },
    { name: 'PostgreSQL Primary', avail: 0.9995 },
  ];
  const serialTotal = serialComponents.reduce((acc, c) =&gt; acc * c.avail, 1);
  console.log(&#96;Noi tiep 4 tang (0.9999 x 0.9999 x 0.9995 x 0.9995) = &#36;{(serialTotal * 100).toFixed(4)}% -&gt; hong &#36;{(MONTH_MIN * (1 - serialTotal)).toFixed(2)} phut/30d&#96;);

  const A_node = 0.999;
  const parallelIdeal = 1 - Math.pow(1 - A_node, 2);
  console.log(&#96;Song song 2 nut doc lap 99.9% (ly tuong, failover 0s) = &#36;{(parallelIdeal * 100).toFixed(4)}% -&gt; hong &#36;{(MONTH_MIN * (1 - parallelIdeal) * 60).toFixed(1)} giay/30d&#96;);
  console.log('Nhung neu moi thang xay ra 4 lan chuyen du phong (failover):');
  for (const failoverSec of [2, 30, 90, 180]) {
    const lostMin = (4 * failoverSec) / 60;
    const realAvail = (1 - lostMin / MONTH_MIN) * parallelIdeal;
    console.log(
      &#96;  - Failover mat &#36;{String(failoverSec).padStart(3)} giay/lan -&gt; mat &#36;{lostMin.toFixed(2).padStart(5)} phut/thang -&gt; &#96; +
      &#96;thuc te &#36;{(realAvail * 100).toFixed(4)}% | Dat 99.99%? &#36;{realAvail &gt;= 0.9999 ? 'DAT' : 'TRUOT'}&#96;
    );
  }
} finally {
  await backendA.close();
  await backendB.close();
  clearTimeout(guard);
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy — số liệu phụ thuộc thời gian chạy có thể lệch nhẹ trên máy bạn):</p>
<div class="out">=== PHAN 1: DO THAT TREN 127.0.0.1 (app-A sap 2000ms giua tai ~50 req/s) ===
--- A. 1 may chu don (Single instance — khong du phong) ---
  Tong request: 196 | 200 OK: 103 | Loi 502/503: 93 | Loi mang: 0
  SLI do that : 52.55% | Cua so nguoi dung thay loi: 1972 ms
--- B. 2 may song song, health-check CHAM (1200ms x 2 lan truot = ~2400ms) ---
  Tong request: 196 | 200 OK: 154 | Loi 502/503: 42 | Loi mang: 0
  SLI do that : 78.57% | Cua so nguoi dung thay loi: 1760 ms
--- C. 2 may song song, health-check NHANH (300ms) + passive failover tuc thi ---
  Tong request: 196 | 200 OK: 196 | Loi 502/503: 0 | Loi mang: 0
  SLI do that : 100.00% | Cua so nguoi dung thay loi: 0 ms

=== PHAN 2: TOAN HOC NOI TIEP vs SONG SONG CO TINH DO TRE FAILOVER (30 NGAY) ===
Noi tiep 4 tang (0.9999 x 0.9999 x 0.9995 x 0.9995) = 99.8800% -&gt; hong 51.82 phut/30d
Song song 2 nut doc lap 99.9% (ly tuong, failover 0s) = 99.9999% -&gt; hong 2.6 giay/30d
Nhung neu moi thang xay ra 4 lan chuyen du phong (failover):
  - Failover mat   2 giay/lan -&gt; mat  0.13 phut/thang -&gt; thuc te 99.9996% | Dat 99.99%? DAT
  - Failover mat  30 giay/lan -&gt; mat  2.00 phut/thang -&gt; thuc te 99.9953% | Dat 99.99%? DAT
  - Failover mat  90 giay/lan -&gt; mat  6.00 phut/thang -&gt; thuc te 99.9860% | Dat 99.99%? TRUOT
  - Failover mat 180 giay/lan -&gt; mat 12.00 phut/thang -&gt; thuc te 99.9721% | Dat 99.99%? TRUOT</div>

<p>Hãy đối chiếu Kịch bản B và Kịch bản C. Ở Kịch bản B, bạn đã trả tiền gấp đôi để nuôi 2 máy chủ song song, nhưng <strong>42 request vẫn ăn lỗi <code>502</code> suốt 1.760 ms (SLI tụt còn 78,57%)</strong> chỉ vì proxy chờ 2 lần kiểm tra chậm mới chịu rút <code>app-A</code> ra khỏi vòng quay. Ở Kịch bản C, loại nút hỏng tức thì (passive ejection) kết hợp kiểm nhanh đẩy SLI lên <strong>100,00% (0 lỗi)</strong>. Và nhìn xuống Phần 2: chuyển dự phòng CSDL managed chuẩn (như AWS RDS Multi-AZ đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">AWS 6.2 — Sao lưu, Multi-AZ và bản đọc</a>) thường mất 60–120 giây. Chỉ cần 4 lần chuyển dự phòng mất 90 giây trong một tháng là đã mất 6,00 phút — <strong>TRƯỢT luôn 99,99% (4,32 phút)</strong> dù bạn có hai nút CSDL song song!</p>

<p><strong>Người vận hành đo thời gian chuyển dự phòng bằng gì?</strong> Không ai đoán độ trễ failover từ tài liệu quảng cáo trên giấy — mà phải đo bằng <strong>bài diễn tập có bấm giờ</strong>: chủ động giết một nút (hoặc kích hoạt chuyển máy chính CSDL có kiểm soát) ngay khi đang có tải, rồi đọc trực tiếp trong log của proxy/load balancer từ thời điểm phát hiện lỗi đầu tiên (<code>502</code>/<code>503</code>/timeout) cho tới khi lưu lượng trả xanh <code>200</code> trở lại hoàn toàn (đúng như cách <code>firstErrAt</code> và <code>lastErrAt</code> đo <code>errWindowMs</code> trong Demo 2). Chỉ số đo thật đó mới là cơ sở để tuyên bố một con số 9, vì con số tính trên giấy chưa bao giờ là đủ.</p>

<p><strong>Lưu ý an toàn sống còn về passive retry (thử lại tự động ở proxy):</strong> Trong Demo 2, proxy tự thử lại <code>GET /api/rooms</code> sang <code>app-B</code>. Trên production, tự động thử lại ở tầng proxy CHỈ an toàn cho <strong>request luỹ đẳng (idempotent — gọi nhiều lần kết quả như một)</strong> như <code>GET</code>, <code>HEAD</code>, hoặc <code>PUT</code>/<code>POST</code> có khoá chống trùng <code>Idempotency-Key</code>. Tuyệt đối không cấu hình load balancer thử lại mù quáng lệnh <code>POST /api/payments</code> khi timeout — máy đầu có thể đã trừ tiền xong rồi mới đứt mạng! Trên nginx thật, bạn khống chế rõ bằng <code>proxy_next_upstream</code> (đoạn cấu hình tham khảo dưới đây <em>không chạy trực tiếp trong bài vì máy soạn không cài nginx; hành vi loại nút và chuyển dự phòng tương đương đã chạy thật ở Demo 2 phía trên</em>):</p>

<pre><code class="language-text"># Cấu hình nginx upstream tham khảo (không chạy trong bài — cần nginx;
# hành vi loại nút hỏng tức thì và failover tương đương đã chạy thật ở Demo 2 phía trên)
upstream labflow_api {
    server 10.0.1.11:3000 max_fails=1 fail_timeout=10s;
    server 10.0.2.11:3000 max_fails=1 fail_timeout=10s;
}

server {
    location /api/rooms {
        proxy_pass http://labflow_api;
        proxy_connect_timeout 300ms;
        # An toàn cho lệnh đọc GET luỹ đẳng; KHÔNG thêm 'non_idempotent' cho POST trừ tiền
        proxy_next_upstream error timeout http_502 http_503;
        proxy_next_upstream_tries 2;
    }
}</code></pre>

<h3>3. Số 9 thứ tư (99,99%) và thứ năm (99,999%) thật sự đòi hỏi gì: nhiều vùng, deploy tự động lùi, trực 24/7 và tiền</h3>
<p>Leo từng bậc số 9 giống như nâng cấp từ một quán cà phê một quầy (99,9%) lên chuỗi 2 chi nhánh có máy phát điện dự phòng (99,95%), rồi lên một sân bay quốc tế hai đường băng cùng đài không lưu trực 3 ca 24/7 (99,99%), và cuối cùng là mạng lưới cấp cứu toàn quốc có trung tâm điều phối nóng ở tỉnh khác (99,999%). Trước khi đọc bảng 5 bậc bên dưới, hãy lướt nhanh nghĩa 1 dòng của bốn thuật ngữ sẽ gặp ngay sau đây (mỗi khái niệm đều có bài thực hành riêng ở các chương sau):</p>

<ul>
  <li><strong>Active-Active / Active-Passive:</strong> mọi nút/vùng cùng phục vụ lưu lượng thật song song (<em>active-active</em>), khác với một bên chạy chính còn bên kia chờ sẵn chỉ nhận tải khi bên chính chết (<em>active-passive</em>) — học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Bài 6.3</a>.</li>
  <li><strong>Canary (phát hành chim hoàng yến):</strong> đưa bản mới cho một nhóm nhỏ người dùng trước (1% → 10%), đo thấy không tăng lỗi mới mở dần lên 100% — học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Bài 4.3</a>.</li>
  <li><strong>DR (Disaster Recovery — phục hồi thảm hoạ):</strong> kế hoạch và hạ tầng dự phòng (thường ở vùng địa lý khác) để kéo hệ thống sống lại khi cả một vùng cloud gặp sự cố — học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Bài 6.3</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Bài 6.4</a>.</li>
  <li><strong>Fencing (rào chắn cắt quyền ghi):</strong> cơ chế cô lập/ngắt hẳn máy CSDL chính cũ sau khi bầu máy chính mới, chặn cảnh hai máy cùng ghi gây hỏng dữ liệu (não chia đôi / <em>split-brain</em>) — học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Bài 5.2</a>.</li>
</ul>

<p>Giờ hãy đọc từng hàng của bảng tổng quan để thấy mỗi bậc không chỉ thêm máy chủ, mà nhân vọt <strong>tự động hoá, kỷ luật quy trình và nhân sự</strong> (các con số nhân sự/vòng trực dưới đây là <em>ước lượng điển hình, không phải chuẩn cứng</em>):</p>

<table>
  <thead>
    <tr>
      <th>SLO mục tiêu</th>
      <th>Ngân sách / 30 ngày</th>
      <th>Hạ tầng &amp; Vùng (Region/AZ)</th>
      <th>Deploy &amp; Lùi bản (Rollback)</th>
      <th>Trực ca 24/7 &amp; Nhân sự (ước lượng điển hình)</th>
      <th>CSDL &amp; Chuyển dự phòng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>99,0%</strong></td>
      <td>7,2 giờ</td>
      <td>1 VPS, 1 AZ</td>
      <td>Script tay, chấp nhận dừng ngắn</td>
      <td>Dev xử lý giờ hành chính</td>
      <td>Sao lưu hằng đêm, phục hồi bằng tay</td>
    </tr>
    <tr>
      <td><strong>99,9%</strong></td>
      <td>43,2 phút</td>
      <td>1 vùng: 2 app không trạng thái + Managed PG 1 AZ (hoặc 1 VPS rất kỷ luật)</td>
      <td>Smoke-test + deploy cuốn chiếu/blue-green + migration mở rộng–thu hẹp</td>
      <td>Giờ hành chính + trực nhẹ luân phiên (ước lượng điển hình ~2–3 dev)</td>
      <td>Managed PG 1 AZ (có PITR đã kiểm), phục hồi/thăng cấp tay</td>
    </tr>
    <tr>
      <td><strong>99,95%</strong></td>
      <td>21,6 phút</td>
      <td>Multi-AZ chủ động–dự phòng (active-passive), CDN + Redis failover</td>
      <td>Canary rollout (phát hành 1% → 100%) + lùi bản 1 nút bấm</td>
      <td>Trực 24/7 xoay vòng (ước lượng điển hình ~4+ kỹ sư, không phải chuẩn) có runbook rõ</td>
      <td>Multi-AZ chuyển dự phòng tự động (~60–120 giây)</td>
    </tr>
    <tr>
      <td><strong>99,99%</strong></td>
      <td>4,32 phút</td>
      <td>Multi-AZ chạy song song (active-active) + vùng DR (phục hồi thảm hoạ) nóng, không điểm chết đơn (SPOF)</td>
      <td><strong>Canary tự động + tự lùi bản theo SLI dưới 60 giây</strong></td>
      <td><strong>Trực 24/7 hai lớp chính–phụ (ước lượng điển hình ~6–8 kỹ sư, không phải chuẩn)</strong></td>
      <td>Chuyển dự phòng HA tự động nhanh (&lt; 35–60 giây) + diễn tập DR theo quý</td>
    </tr>
    <tr>
      <td><strong>99,999%</strong></td>
      <td>25,9 giây</td>
      <td><strong>Nhiều vùng địa lý chạy song song (Multi-Region active-active / Cell)</strong></td>
      <td>Triển khai theo từng đợt vùng + kiểm hợp lệ cấu hình &amp; công tắc ngắt toàn cục</td>
      <td><strong>Follow-the-Sun (trực nối ca theo mặt trời)</strong> nhiều múi giờ (ước lượng điển hình 12+ kỹ sư, không phải chuẩn)</td>
      <td>Tầng dữ liệu đa vùng active-active + diễn tập chaos liên tục</td>
    </tr>
  </tbody>
</table>

<p>Sau khi nhìn bức tranh tổng thể 5 bậc ở trên, hãy phóng to riêng <strong>bốn cột trụ bắt buộc</strong> ngay khoảnh khắc bạn đặt bút ký vào số 9 thứ tư (99,99%):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nhiều vùng cách ly lỗi (Multi-AZ → Multi-Region)</div><div class="lz-nsub">Một VPS hay một vùng sẵn sàng (Availability Zone — AZ) không thể sống sót qua sự cố nguồn điện, máy chủ vật lý hay mạng cục bộ. Thậm chí cả một vùng cloud lớn (Region) vẫn có những ngày sập nhiều giờ. Ngày <strong>19–20/10/2025</strong>, điều kiện đua giữa hai bộ DNS Enactor trong hệ thống tự động quản lý DNS của DynamoDB tại AWS <code>us-east-1</code> đã làm rỗng bản ghi DNS khu vực này (23:48 PDT đến 02:25 PDT), kéo theo EC2, NLB, Lambda, ECS/EKS tắc nghẽn tới tận 14:20 PDT (theo tóm tắt chính thức của AWS) — sau một sự cố nghẽn mạng lớn khác cũng tại <code>us-east-1</code> ngày <strong>07/12/2021</strong>. Nếu hợp đồng không cho phép sập cả vùng, bạn bắt buộc phải thiết kế DR đa vùng (xem <a href="/courses/system-design/learn?lessonSlug=sysd-2-5-shard-multiregion">System Design 2.5</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Bài 6.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Deploy &amp; cấu hình tự động lùi dưới 60 giây</div><div class="lz-nsub">Vì MTTR bằng tay (~13 phút) lớn hơn 4,32 phút, mọi thay đổi mã nguồn <em>lẫn cấu hình</em> đều phải đi qua phát hành từng bước (canary: 1% → 10% → 100%) có cổng SLI tự động lùi bản mà không chờ người bấm nút (học sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Bài 4.3</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Bài 4.5</a>). Ngày <strong>18/11/2025</strong>, một lần đổi quyền truy cập ClickHouse tại Cloudflare khiến tệp cấu hình tính năng (feature file) của Bot Management gần gấp đôi và vượt giới hạn 200 feature trong proxy lõi FL2 (viết bằng Rust, gặp <code>unwrap()</code> không xử lý), lan toàn cầu và gây lỗi 5xx từ 11:20 UTC tới khi lưu lượng lõi ổn định lúc 14:30 UTC (phục hồi hoàn toàn 17:06 UTC, theo blog chính thức của Cloudflare — mổ xẻ kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài 12.3</a>). Thay đổi tự động lan toàn cầu luôn nhanh hơn phản xạ con người.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đội trực ca 24/7 bền vững (và Follow-the-Sun cho 5 số 9)</div><div class="lz-nsub">Trực 24/7 chỉ với 1–2 người là không bền: kỹ sư rất nhanh kiệt sức rồi nghỉ việc, không có ai bù khi ốm/nghỉ phép, và không tách được trực chính với trực phụ (bạn đã thấy mặt trái của trực một mình ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Observability 9.4</a>; quy trình trực ca đầy đủ sẽ học kỹ ở <a href="/courses/incident-response">/courses/incident-response</a>). Vì vậy đội phải đủ kỹ sư nắm vững production để tách hai lớp trực chính–phụ một cách bền vững (<em>ước lượng điển hình khoảng <strong>6–8 kỹ sư</strong>, không phải chuẩn</em> — ví dụ để mỗi người chỉ trực chính 1 tuần mỗi 6–8 tuần). Lên tới 99,999%, đánh thức ai đó lúc 3 giờ sáng vẫn quá chậm — các hãng lớn phải nuôi mô hình <strong>Follow-the-Sun (trực nối ca theo múi giờ)</strong> trải khắp 2–3 châu lục (ước lượng điển hình 12+ kỹ sư, không phải chuẩn) để lúc nào cũng có kỹ sư đang tỉnh táo ngồi sẵn trước màn hình.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển dự phòng CSDL tự động &amp; diễn tập DR định kỳ</div><div class="lz-nsub">Một container Node không trạng thái khởi động lại trong 2 giây, nhưng PostgreSQL chính thì không. Để giữ 99,99%, bạn cần nhân bản streaming, bầu chọn máy chính tự động kèm <strong>fencing</strong> (rào chắn cắt quyền ghi máy cũ chống não chia đôi, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">Bài 5.2</a>), và diễn tập DR (phục hồi thảm hoạ) có bấm giờ định kỳ (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Bài 6.4</a>) để biết chắc RTO (Recovery Time Objective — thời gian phục hồi mục tiêu) thật trước khi sự cố xảy ra.</div></div></div>
</div>

<h4>Chạy thử từng bước — Demo 3: tính Tổng chi phí sở hữu (TCO) cho từng số 9 — tiền máy + tiền người + giá mua mỗi phút uptime</h4>
<p>Phần lớn lập trình viên khi so giá 99,9% với 99,99% chỉ nhìn hoá đơn VPS/cloud mà quên mất khoản tốn tiền nhất: <strong>chi phí nhân sự kỹ thuật cho trực 24/7, xây tự động hoá và diễn tập</strong>. Hãy chạy <code>chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs</code> (mọi con số như $2.000/kỹ sư, 0,15–9 FTE hay quy mô vòng trực đều là <em>giả định tham khảo, không phải chuẩn</em>, được in tường minh ngay đầu output; bạn có thể đổi <code>ENG_MONTHLY_USD</code> và <code>LOSS_PER_MIN_USD</code> cho khớp công ty mình — ta sẽ đi sâu về FinOps và chi phí trên mỗi người dùng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-4-chi-phi">Bài 2.4</a>):</p>

<pre><code class="language-javascript">// chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs
// Ước tính Tổng chi phí sở hữu (TCO = Hạ tầng + Nhân sự vận hành/trực 24/7) cho từng bậc số 9
// kèm chi phí biên để mua thêm mỗi phút uptime và ngưỡng thiệt hại hoà vốn.
// MỌI CON SỐ LÀ GIẢ ĐỊNH THAM KHẢO ĐƯỢC IN TƯỜNG MINH — thay bằng số thực tế của công ty bạn qua biến môi trường.
// Chạy bằng Node 22+ không cần gói ngoài:
//   node chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs
// Thử đổi mức lương kỹ sư hoặc doanh thu mất mỗi phút:
//   ENG_MONTHLY_USD=2500 LOSS_PER_MIN_USD=150 node chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs

const ENG_MONTHLY_USD = Number(process.env.ENG_MONTHLY_USD ?? 2000); // chi phí 1 kỹ sư trung bình/tháng (giả định thị trường VN)
const LOSS_PER_MIN_USD = Number(process.env.LOSS_PER_MIN_USD ?? 50); // thiệt hại kinh doanh mỗi phút sập (thử đổi: 5 cho LabFlow, 500 cho sàn TMĐT)
const MONTH_MIN = 30 * 24 * 60;

const TIERS = [
  {
    name: '99.0%  (1 VPS co ban)',
    slo: 99.0,
    infraUsd: 40,
    opsFte: 0.15,
    oncallPool: 1,
    stack: '1 VPS, deploy tay, gio hanh chinh',
  },
  {
    name: '99.9%  (1 vung, chuan)',
    slo: 99.9,
    infraUsd: 350,
    opsFte: 0.5,
    oncallPool: 2,
    stack: '2 app + Managed PG 1 AZ, smoke-test, truc nhe',
  },
  {
    name: '99.95% (Multi-AZ)',
    slo: 99.95,
    infraUsd: 1100,
    opsFte: 1.5,
    oncallPool: 4,
    stack: 'Multi-AZ active-passive, canary, truc 24/7 xoay vong',
  },
  {
    name: '99.99% (So 9 thu 4)',
    slo: 99.99,
    infraUsd: 3800,
    opsFte: 3.5,
    oncallPool: 6,
    stack: 'Multi-AZ active-active + DR, auto-canary &lt;60s, truc 2 lop 24/7',
  },
  {
    name: '99.999% (So 9 thu 5)',
    slo: 99.999,
    infraUsd: 14000,
    opsFte: 9.0,
    oncallPool: 12,
    stack: 'Multi-Region active-active/Cell, Follow-the-Sun da mui gio',
  },
];

console.log('=== UOC TINH TCO HANG THANG THEO TUNG BAC SO 9 (GIA DINH THAM KHAO) ===');
console.log(&#96;Gia dinh: chi phi 1 ky su = $&#36;{ENG_MONTHLY_USD}/thang | thiet hai khi sap = $&#36;{LOSS_PER_MIN_USD}/phut&#96;);
console.log('Bac SLO                | Hong/30d  | Ha tang/th | Van hanh (FTE) | Tong TCO/th | Vong truc | Tong/nam');
console.log('-'.repeat(106));

const rows = TIERS.map((t) =&gt; {
  const downMin = MONTH_MIN * (1 - t.slo / 100);
  const peopleUsd = Math.round(t.opsFte * ENG_MONTHLY_USD);
  const totalUsd = t.infraUsd + peopleUsd;
  console.log(
    &#96;&#36;{t.name.padEnd(22)} | &#96; +
    &#96;&#36;{(downMin &gt;= 1 ? &#96;&#36;{downMin.toFixed(2)}p&#96; : &#96;&#36;{(downMin * 60).toFixed(1)}s&#96;).padStart(9)} | &#96; +
    &#96;$&#36;{String(t.infraUsd).padStart(9)} | &#96; +
    &#96;$&#36;{String(peopleUsd).padStart(7)} (&#36;{t.opsFte.toFixed(2)} FTE) | &#96; +
    &#96;$&#36;{String(totalUsd).padStart(10)} | &#96; +
    &#96;&#36;{String(t.oncallPool + ' nguoi').padStart(9)} | &#96; +
    &#96;$&#36;{(totalUsd * 12).toLocaleString('en-US')}&#96;
  );
  return { ...t, downMin, peopleUsd, totalUsd };
});

console.log('&#92;n=== CHI PHI BIEN DE MUA THEM MOI PHUT UPTIME &amp; DIEM HOA VON ===');
console.log('Buoc nhay SLO            | Phut cuu them/th | Chi phi tang them/th | Gia mua 1 phut | Hoa von o muc thiet hai?');
console.log('-'.repeat(110));
for (let i = 1; i &lt; rows.length; i++) {
  const prev = rows[i - 1];
  const curr = rows[i];
  const savedMin = prev.downMin - curr.downMin;
  const extraCost = curr.totalUsd - prev.totalUsd;
  const costPerSavedMin = extraCost / savedMin;
  const worthIt = LOSS_PER_MIN_USD &gt;= costPerSavedMin
    ? &#96;CO LOI ($&#36;{LOSS_PER_MIN_USD} &gt;= $&#36;{costPerSavedMin.toFixed(1)})&#96;
    : &#96;LO (can mat &gt;= $&#36;{costPerSavedMin.toFixed(1)}/p)&#96;;
  console.log(
    &#96;&#36;{&#96;&#36;{prev.slo}% -&gt; &#36;{curr.slo}%&#96;.padEnd(24)} | &#96; +
    &#96;&#36;{savedMin.toFixed(2).padStart(14)} p | &#96; +
    &#96;$&#36;{extraCost.toLocaleString('en-US').padStart(19)} | &#96; +
    &#96;$&#36;{costPerSavedMin.toFixed(2).padStart(11)}/p | &#96; +
    &#96;&#36;{worthIt}&#96;
  );
}
console.log('&#92;nNhan xet: tu 99.9% len 99.99%, tien NGUOI + QUY TRINH chiem phan lon hoa don;');
console.log('tu 99.99% len 99.999%, gia mua 1 phut uptime tang vot hang chuc lan!');</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định):</p>
<div class="out">=== UOC TINH TCO HANG THANG THEO TUNG BAC SO 9 (GIA DINH THAM KHAO) ===
Gia dinh: chi phi 1 ky su = $2000/thang | thiet hai khi sap = $50/phut
Bac SLO                | Hong/30d  | Ha tang/th | Van hanh (FTE) | Tong TCO/th | Vong truc | Tong/nam
----------------------------------------------------------------------------------------------------------
99.0%  (1 VPS co ban)  |   432.00p | $       40 | $    300 (0.15 FTE) | $       340 |   1 nguoi | $4,080
99.9%  (1 vung, chuan) |    43.20p | $      350 | $   1000 (0.50 FTE) | $      1350 |   2 nguoi | $16,200
99.95% (Multi-AZ)      |    21.60p | $     1100 | $   3000 (1.50 FTE) | $      4100 |   4 nguoi | $49,200
99.99% (So 9 thu 4)    |     4.32p | $     3800 | $   7000 (3.50 FTE) | $     10800 |   6 nguoi | $129,600
99.999% (So 9 thu 5)   |     25.9s | $    14000 | $  18000 (9.00 FTE) | $     32000 |  12 nguoi | $384,000

=== CHI PHI BIEN DE MUA THEM MOI PHUT UPTIME &amp; DIEM HOA VON ===
Buoc nhay SLO            | Phut cuu them/th | Chi phi tang them/th | Gia mua 1 phut | Hoa von o muc thiet hai?
--------------------------------------------------------------------------------------------------------------
99% -&gt; 99.9%             |         388.80 p | $              1,010 | $       2.60/p | CO LOI ($50 &gt;= $2.6)
99.9% -&gt; 99.95%          |          21.60 p | $              2,750 | $     127.31/p | LO (can mat &gt;= $127.3/p)
99.95% -&gt; 99.99%         |          17.28 p | $              6,700 | $     387.73/p | LO (can mat &gt;= $387.7/p)
99.99% -&gt; 99.999%        |           3.89 p | $             21,200 | $    5452.67/p | LO (can mat &gt;= $5452.7/p)

Nhan xet: tu 99.9% len 99.99%, tien NGUOI + QUY TRINH chiem phan lon hoa don;
tu 99.99% len 99.999%, gia mua 1 phut uptime tang vot hang chuc lan!</div>

<p>Hãy nhìn vách đá chi phí biên trong bảng giả định tham khảo trên: nhảy từ <code>99% → 99,9%</code> cứu được tới 388,8 phút mỗi tháng với giá chỉ <strong>$2,60 cho mỗi phút cứu thêm</strong> — quá hời cho gần như mọi sản phẩm thật. Nhưng nhảy từ <code>99,95% → 99,99%</code> tốn tới <strong>$387,73/phút</strong>, còn từ <code>99,99% → 99,999%</code> vọt lên <strong>$5.452,67/phút</strong>! Con số USD cụ thể sẽ thay đổi theo mức lương và hoá đơn cloud từng công ty, nhưng quy luật vách đá thì luôn đúng: <strong>chỉ nên trả tiền mua thêm một số 9 khi 1 phút sập làm doanh nghiệp mất nhiều tiền hơn chính giá mua phút đó</strong>.</p>

<div class="callout warn"><p><strong>Góc kẻ xấu — Tấn công đốt ngân sách lỗi (Error-Budget Exhaustion Attack):</strong> Kẻ xấu không cần đánh sập máy chủ của bạn 100% thời gian mới gây thiệt hại. Nếu đội bạn đặt SLO 99,99% (chỉ cho phép 4,32 phút/tháng) và gắn tự động đóng băng phát hành hay gọi người trực thẳng vào mọi lỗi HTTP thô, một mạng bot nhỏ chỉ cần gửi các request nặng làm tỉ lệ timeout/5xx nhích lên khoảng <strong>5–7% lỗi kéo dài 1 giờ</strong> (1 giờ × 7,2% ≈ 4,32 phút), hoặc <strong>1–2% kéo dài vài giờ liên tục</strong> là đủ đốt cạn ngân sách cả tháng, buộc đội bạn đóng băng tính năng oan, dựng người trực dậy liên tục gây mệt mỏi cảnh báo (alert fatigue — làm mờ mắt khi có đòn xâm nhập thật), hoặc kích hoạt tự co giãn đốt sạch tiền cloud. <strong>Cách phòng:</strong> tách lỗi 4xx của client quấy phá (<code>400</code>/<code>401</code>/<code>403</code>/<code>429</code>) khỏi SLI độ sẵn sàng phía server, chặn bằng giới hạn tần suất ở biên (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">Bài 3.2</a>), và bỏ bớt tải phụ sớm (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>).</p></div>

<h3>4. Vì sao 100% là mục tiêu sai — và cách chọn đúng số 9 cho từng hành trình của LabFlow</h3>
<p>Ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a> bạn đã biết hai lý do kinh điển khiến 100% bất khả thi trên giấy (bản thân mạng Wi-Fi/4G phía người dùng không đạt 99,999%, và chi phí hạ tầng tăng theo cấp số nhân). Từ <strong>ghế người vận hành</strong>, việc đuổi theo 100% (hoặc đòi 99,999% ở chỗ không cần) còn gây ra ba thảm hoạ vận hành sâu hơn nhiều:</p>

<ol>
  <li><strong>Ngân sách lỗi = 0 ⇒ Tê liệt nâng cấp và tích nợ bảo mật:</strong> Mọi thay đổi đều mang xác suất rủi ro khác 0 — đẩy bản sửa lỗi, nâng cấp PostgreSQL trước ngày hết hỗ trợ End-of-Life (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">Bài 10.1</a>), vá lỗ hổng bảo mật CVE (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Bài 8.1</a>), hay diễn tập chuyển dự phòng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Bài 6.4</a>). Nếu mục tiêu là 100% (0 phút được phép hỏng), cả tổ chức sẽ sợ không dám đụng vào production. Vài tháng sau, bạn đang chạy phần mềm đầy lỗ hổng chưa vá với cơ chế failover chưa từng thử và 200 thay đổi dồn ứ — để rồi ngày sự cố thật nổ ra, vụ sập lớn gấp mười lần!</li>
  <li><strong>Bẫy “Vượt chuẩn quá mức” (Over-achievement Trap — bài học Chubby của Google):</strong> Giả sử dịch vụ của bạn công bố SLO 99,9%, nhưng đội bạn lo xa quá mức nên vận hành đạt tới 99,999% suốt cả năm. Các đội dịch vụ khác gọi tới bạn thấy bạn “không bao giờ chết”, thế là họ lẳng lặng bỏ luôn mã xử lý fallback, cache dự phòng và timeout. Tới ngày bạn dừng bảo trì bình thường 15 phút (hoàn toàn hợp lệ trong ngân sách 43,2 phút của 99,9%!), toàn bộ hệ thống công ty sập theo. Trong sách <em>Site Reliability Engineering</em> (Google, 2016), đội vận hành dịch vụ khoá phân tán Chubby nổi tiếng vì chủ động tạo ra các đợt ngừng ngắn có kiểm soát mỗi khi chạy vượt xa SLO quá lâu, để các dịch vụ phụ thuộc không quên cách xử lý lỗi!</li>
  <li><strong>Chi phí cơ hội — độ tin cậy thừa ăn mất tài nguyên sống còn khác:</strong> Mỗi tháng công sức kỹ sư đổ vào việc kéo một cổng đặt phòng lab sinh viên từ 99,9% lên 99,99% là một tháng bạn <em>không</em> dùng để mã hoá dữ liệu cá nhân, diễn tập phục hồi PITR hay xây tính năng người dùng thật sự cần.</li>
</ol>

<h4>Chạy thử từng bước — Demo 4: chọn đúng số 9 cho từng hành trình LabFlow đối chiếu với cổng thanh toán TMĐT</h4>
<p>Người vận hành chín chắn không bao giờ dán một con số 9 duy nhất cho cả sản phẩm. Hãy chạy <code>chay/vhl-1-1-so-chin/04-chon-so-chin-labflow.mjs</code> để kiểm đồng thời ba ràng buộc — (1) trần phụ thuộc cứng, (2) ngân sách tối thiểu cho deploy/vá lỗi/diễn tập mỗi tháng, và (3) tổng chi phí kinh tế (chi phí vận hành + thiệt hại tối đa khi dùng hết ngân sách) — và xem vì sao ba tầng của LabFlow ra ba số 9 khác hẳn cổng thanh toán thương mại điện tử:</p>

<pre><code class="language-javascript">// chay/vhl-1-1-so-chin/04-chon-so-chin-labflow.mjs
// Công cụ ra quyết định chọn số 9 ĐÚNG cho từng hành trình của LabFlow
// so với một cổng thanh toán thương mại điện tử: kiểm tra đồng thời
// (1) trần phụ thuộc cứng, (2) ngân sách tối thiểu cho deploy/vá lỗi/diễn tập, và (3) hiệu quả kinh tế.
// Chạy bằng Node 22+: node chay/vhl-1-1-so-chin/04-chon-so-chin-labflow.mjs

const MONTH_MIN = 43200;

const CANDIDATES = [
  { slo: 99.0,  monthlyCostUsd: 340,  label: '99.0%  (1 VPS co ban)' },
  { slo: 99.5,  monthlyCostUsd: 650,  label: '99.5%  (1 VPS ky luat)' },
  { slo: 99.9,  monthlyCostUsd: 1350, label: '99.9%  (1 vung, 2 app + PG)' },
  { slo: 99.95, monthlyCostUsd: 4100, label: '99.95% (Multi-AZ)' },
  { slo: 99.99, monthlyCostUsd: 10800, label: '99.99% (So 9 thu 4)' },
];

const JOURNEYS = [
  {
    name: 'LabFlow · Dat phong lab (Tier 0)',
    hardDepCeiling: 0.9993,
    plannedChangeMinPerMonth: 8,
    lossPerDownMinUsd: 8,
    peakMultiplierNote: 'Bao ve rieng ngay mo cong bang kien truc Ch 3',
  },
  {
    name: 'LabFlow · Xem danh sach phong (Tier 1)',
    hardDepCeiling: 0.9995,
    plannedChangeMinPerMonth: 10,
    lossPerDownMinUsd: 2,
    peakMultiplierNote: 'Chiu duoc cache cu 10-30s',
  },
  {
    name: 'LabFlow · Tro ly AI tom tat (Tier 2)',
    hardDepCeiling: 0.9950,
    plannedChangeMinPerMonth: 15,
    lossPerDownMinUsd: 0.5,
    peakMultiplierNote: 'Tat nhanh bang kill switch khi cao diem',
  },
  {
    name: 'Cong thanh toan TMDT (Doi chung)',
    hardDepCeiling: 0.99995,
    plannedChangeMinPerMonth: 1,
    lossPerDownMinUsd: 600,
    peakMultiplierNote: 'Bat buoc auto-failover va truc 24/7',
  },
];

console.log('=== QUYET DINH CHON SO 9 DUNG: LABFLOW vs CONG THANH TOAN (GIAM TONG CHI PHI = VAN HANH + THIET HAI) ===&#92;n');

for (const j of JOURNEYS) {
  console.log(&#96;&gt;&gt; &#36;{j.name}&#96;);
  console.log(&#96;   Tran phu thuoc cung: &#36;{(j.hardDepCeiling * 100).toFixed(3)}% | Ngan sach doi thay/va loi toi thieu: &#36;{j.plannedChangeMinPerMonth}p/th | Thiet hai: $&#36;{j.lossPerDownMinUsd}/p&#96;);

  let best = null;
  for (const c of CANDIDATES) {
    const budgetMin = MONTH_MIN * (1 - c.slo / 100);
    const feasibleDep = c.slo / 100 &lt;= j.hardDepCeiling;
    const feasibleChange = budgetMin &gt;= j.plannedChangeMinPerMonth;
    const expectedLossUsd = Math.round(budgetMin * j.lossPerDownMinUsd);
    const totalEconUsd = c.monthlyCostUsd + expectedLossUsd;

    const status = !feasibleDep
      ? 'LOAI (vuot tran phu thuoc)'
      : !feasibleChange
        ? 'LOAI (ngan sach &lt; thay doi/va)'
        : 'KHA THI';

    console.log(
      &#96;   - &#36;{c.label.padEnd(28)} | NS: &#36;{budgetMin.toFixed(1).padStart(5)}p | &#96; +
      &#96;Van hanh: $&#36;{String(c.monthlyCostUsd).padStart(5)} + Thiet hai toi da: $&#36;{String(expectedLossUsd).padStart(6)} = &#96; +
      &#96;$&#36;{String(totalEconUsd).padStart(6)} | &#36;{status}&#96;
    );

    if (feasibleDep &amp;&amp; feasibleChange) {
      if (!best || totalEconUsd &lt; best.totalEconUsd) {
        best = { ...c, totalEconUsd, budgetMin };
      }
    }
  }
  console.log(&#96;   =&gt; DE XUAT TOI UU: &#36;{best.slo}% (Tong chi phi kinh te uoc tinh: $&#36;{best.totalEconUsd}/thang | &#36;{j.peakMultiplierNote})&#92;n&#96;);
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định):</p>
<div class="out">=== QUYET DINH CHON SO 9 DUNG: LABFLOW vs CONG THANH TOAN (GIAM TONG CHI PHI = VAN HANH + THIET HAI) ===

&gt;&gt; LabFlow · Dat phong lab (Tier 0)
   Tran phu thuoc cung: 99.930% | Ngan sach doi thay/va loi toi thieu: 8p/th | Thiet hai: $8/p
   - 99.0%  (1 VPS co ban)        | NS: 432.0p | Van hanh: $  340 + Thiet hai toi da: $  3456 = $  3796 | KHA THI
   - 99.5%  (1 VPS ky luat)       | NS: 216.0p | Van hanh: $  650 + Thiet hai toi da: $  1728 = $  2378 | KHA THI
   - 99.9%  (1 vung, 2 app + PG)  | NS:  43.2p | Van hanh: $ 1350 + Thiet hai toi da: $   346 = $  1696 | KHA THI
   - 99.95% (Multi-AZ)            | NS:  21.6p | Van hanh: $ 4100 + Thiet hai toi da: $   173 = $  4273 | LOAI (vuot tran phu thuoc)
   - 99.99% (So 9 thu 4)          | NS:   4.3p | Van hanh: $10800 + Thiet hai toi da: $    35 = $ 10835 | LOAI (vuot tran phu thuoc)
   =&gt; DE XUAT TOI UU: 99.9% (Tong chi phi kinh te uoc tinh: $1696/thang | Bao ve rieng ngay mo cong bang kien truc Ch 3)

&gt;&gt; LabFlow · Xem danh sach phong (Tier 1)
   Tran phu thuoc cung: 99.950% | Ngan sach doi thay/va loi toi thieu: 10p/th | Thiet hai: $2/p
   - 99.0%  (1 VPS co ban)        | NS: 432.0p | Van hanh: $  340 + Thiet hai toi da: $   864 = $  1204 | KHA THI
   - 99.5%  (1 VPS ky luat)       | NS: 216.0p | Van hanh: $  650 + Thiet hai toi da: $   432 = $  1082 | KHA THI
   - 99.9%  (1 vung, 2 app + PG)  | NS:  43.2p | Van hanh: $ 1350 + Thiet hai toi da: $    86 = $  1436 | KHA THI
   - 99.95% (Multi-AZ)            | NS:  21.6p | Van hanh: $ 4100 + Thiet hai toi da: $    43 = $  4143 | KHA THI
   - 99.99% (So 9 thu 4)          | NS:   4.3p | Van hanh: $10800 + Thiet hai toi da: $     9 = $ 10809 | LOAI (vuot tran phu thuoc)
   =&gt; DE XUAT TOI UU: 99.5% (Tong chi phi kinh te uoc tinh: $1082/thang | Chiu duoc cache cu 10-30s)

&gt;&gt; LabFlow · Tro ly AI tom tat (Tier 2)
   Tran phu thuoc cung: 99.500% | Ngan sach doi thay/va loi toi thieu: 15p/th | Thiet hai: $0.5/p
   - 99.0%  (1 VPS co ban)        | NS: 432.0p | Van hanh: $  340 + Thiet hai toi da: $   216 = $   556 | KHA THI
   - 99.5%  (1 VPS ky luat)       | NS: 216.0p | Van hanh: $  650 + Thiet hai toi da: $   108 = $   758 | KHA THI
   - 99.9%  (1 vung, 2 app + PG)  | NS:  43.2p | Van hanh: $ 1350 + Thiet hai toi da: $    22 = $  1372 | LOAI (vuot tran phu thuoc)
   - 99.95% (Multi-AZ)            | NS:  21.6p | Van hanh: $ 4100 + Thiet hai toi da: $    11 = $  4111 | LOAI (vuot tran phu thuoc)
   - 99.99% (So 9 thu 4)          | NS:   4.3p | Van hanh: $10800 + Thiet hai toi da: $     2 = $ 10802 | LOAI (vuot tran phu thuoc)
   =&gt; DE XUAT TOI UU: 99% (Tong chi phi kinh te uoc tinh: $556/thang | Tat nhanh bang kill switch khi cao diem)

&gt;&gt; Cong thanh toan TMDT (Doi chung)
   Tran phu thuoc cung: 99.995% | Ngan sach doi thay/va loi toi thieu: 1p/th | Thiet hai: $600/p
   - 99.0%  (1 VPS co ban)        | NS: 432.0p | Van hanh: $  340 + Thiet hai toi da: $259200 = $259540 | KHA THI
   - 99.5%  (1 VPS ky luat)       | NS: 216.0p | Van hanh: $  650 + Thiet hai toi da: $129600 = $130250 | KHA THI
   - 99.9%  (1 vung, 2 app + PG)  | NS:  43.2p | Van hanh: $ 1350 + Thiet hai toi da: $ 25920 = $ 27270 | KHA THI
   - 99.95% (Multi-AZ)            | NS:  21.6p | Van hanh: $ 4100 + Thiet hai toi da: $ 12960 = $ 17060 | KHA THI
   - 99.99% (So 9 thu 4)          | NS:   4.3p | Van hanh: $10800 + Thiet hai toi da: $  2592 = $ 13392 | KHA THI
   =&gt; DE XUAT TOI UU: 99.99% (Tong chi phi kinh te uoc tinh: $13392/thang | Bat buoc auto-failover va truc 24/7)</div>

<p>Sự đánh đổi hiện ra rõ mồn một: trên LabFlow, bỏ ra $10.800/tháng để mua 99,99% nhằm tránh $35–$346/tháng thiệt hại là cực kỳ phi kinh tế — <strong>99,9%</strong> cho Đặt phòng Tầng 0 (kèm bảo vệ riêng ngày mở cổng ở Chương 3), <strong>99,5%</strong> cho Danh sách phòng Tầng 1, và <strong>99,0%</strong> cho Trợ lý AI Tầng 2 mới là điểm cân bằng thông minh. Đổi sang cổng thanh toán thương mại điện tử mất $600 mỗi phút sập, thì mua <strong>99,99%</strong> giúp tiết kiệm gần $14.000/tháng so với ở lại 99,9% — tự nó sinh lời ngay lập tức.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghi bừa “99,99%” vào slide bảo vệ đồ án SWP391 hay đề xuất gửi khách hàng chỉ vì nghe cho sang.</strong> Nếu bạn ghi “độ sẵn sàng 99,99%” trong khi hệ thống chạy trên 1 VPS và deploy bằng tay, giám khảo hoặc tech lead giàu kinh nghiệm sẽ hỏi ngay hai câu chí mạng: “Ngân sách cả tháng chỉ có 4,32 phút — deploy lỗi lúc 2 giờ sáng thì hệ thống tự lùi bản ra sao, và CSDL chính chết thì failover mất bao nhiêu giây?”. Hãy luôn chọn <em>số 9 thấp nhất</em> mà người dùng vẫn hài lòng, và chứng minh được kiến trúc lẫn nhân sự đủ sức gánh con số đó.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Đặt SLO nội bộ chặt hơn SLA đối ngoại:</strong> Công ty hiếm khi mang thẳng SLO nội bộ ra ký hợp đồng khách hàng. Nếu SLA (Service Level Agreement — thoả thuận mức dịch vụ có phạt/bồi hoàn) hứa với khách là <strong>99,9%</strong>, đội kỹ thuật thường đặt SLO nội bộ ở <strong>99,95%</strong> để có vùng đệm xử lý từ sớm trước khi vi phạm hợp đồng (học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>).</li>
  <li><strong>Product và Engineering/SRE cùng ký duyệt SLO:</strong> Chọn bao nhiêu số 9 là quyết định kinh doanh, không phải sở thích riêng của backend. Đội sản phẩm phải đồng ý cả con số SLO lẫn hệ quả khi ngân sách lỗi về 0 (tạm chậm ra tính năng mới — xem <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a>).</li>
  <li><strong>Rà soát tính khả thi (SLO Feasibility Review) theo quý:</strong> Trước khi tăng thêm một số 9, đội SRE tính thử trần phụ thuộc cứng, cộng cửa sổ nâng cấp dự kiến, kiểm tra thời gian lùi bản tự động và dự trù đủ quân số cho vòng trực 24/7. Phép tính trên giấy đã trượt thì buộc phải cấp thêm ngân sách kiến trúc hoặc hạ SLO xuống.</li>
  <li><strong>Phân tầng số 9 trong cùng một công ty:</strong> Ngay cả những nền tảng triệu người dùng cũng không đẩy mọi thứ lên 99,999%. Thanh toán, đăng nhập và gửi tin nhắn lõi ở mức 99,99%+; còn xuất báo cáo, gợi ý hay trang quản trị nội bộ chủ động để 99,0%–99,5% để tiết kiệm chi phí và giữ tốc độ phát triển nhanh.</li>
  <li><strong>Xử lý bảo trì có kế hoạch sòng phẳng — đừng nấp sau điều khoản loại trừ SLA:</strong> Hợp đồng SLA có thể loại trừ cửa sổ bảo trì định kỳ khỏi phép tính phạt, nhưng dưới mắt người dùng thì hệ thống vẫn đang chết. Cách làm chuẩn là triệt tiêu dừng máy thường lệ bằng <strong>deploy không downtime</strong> (cuốn chiếu/blue-green + migration mở rộng–thu hẹp, học ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">Bài 4.2</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">Bài 4.4</a>), và khi bắt buộc phải bảo trì thì thông báo trước kèm cập nhật trực tiếp qua <strong>trang trạng thái (status page)</strong> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">Bài 10.4</a>).</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> Đúng <strong>08:02 sáng</strong> ngày mở đăng ký phòng lab trên LabFlow (tải đang gấp ~144x trung bình, nơi 2 phút sập đốt hơn 600% ngân sách request cả tháng của 99,9%). Một trong hai tiến trình Express bị chết OOM, còn health-check của load balancer lại bị cấu hình nhầm thành <code>interval=30s × 3 lần trượt = 90 giây</code> — khiến một nửa sinh viên đang dính lỗi <code>502 Bad Gateway</code> liên tục.</p>
<ol>
  <li><strong>Cầm máu ngay tại tầng proxy:</strong> Đánh dấu máy bị chết sang trạng thái <code>down</code> trong danh sách upstream (rồi reload cấu hình nginx/LB êm) để 100% lưu lượng chảy sang máy còn sống ngay lập tức thay vì ngồi chờ hết 90 giây.</li>
  <li><strong>Bảo vệ khoảng dư N+1 bằng cách cắt Tầng 2:</strong> Bật công tắc ngắt các endpoint Tầng 2 (xuất báo cáo nặng, tóm tắt AI → trả <code>503</code> sớm) để máy Express còn sống không bị vọt lên 140% tải rồi chết theo dây chuyền.</li>
  <li><strong>Xác nhận SLI Tầng 0 xanh trở lại trước khi gỡ lỗi:</strong> Kiểm tra bảng theo dõi thấy <code>POST /api/bookings</code> và <code>POST /api/login</code> đã về <code>2xx</code> ổn định và <code>p99</code> nằm trong ngưỡng an toàn.</li>
  <li><strong>Giữ lại bằng chứng chết trước khi khởi động lại:</strong> Chụp log cuối và mã thoát của container chết (ví dụ <code>docker inspect</code> / mã <code>Exited (137)</code> do OOM) để không làm mất dấu vết nguyên nhân, sau đó mới bật lại bản thay thế và đưa vào vòng quay sau khi <code>/readyz</code> trả xanh.</li>
  <li><strong>Chốt sổ sau cao điểm và sửa tận gốc cấu hình:</strong> Tính đúng lượng ngân sách lỗi theo request đã đốt ở phút 08:02 (nếu âm ngân sách thì kích hoạt chính sách đóng băng thay đổi rủi ro), đồng thời siết chu kỳ health-check và bật passive failover an toàn (<code>max_fails=1</code> cho các route đọc luỹ đẳng) để lần chết sau mất dưới 1 giây thay vì 90 giây.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] “99,9% và 99,99% khác nhau bao nhiêu phút mỗi tháng? Một dự án chạy trên 1 VPS có hứa 99,99% được không?”</strong><br>
    <em>Trả lời mẫu:</em> Tính theo tháng 30 ngày (43.200 phút), 99,9% cho phép hỏng 43,2 phút còn 99,99% chỉ còn 4,32 phút. Một VPS đơn không thể giữ nổi 99,99% vì chỉ một lần khởi động lại máy chủ, vá nhân hệ điều hành, đầy đĩa hay rollback bằng tay đã mất vài phút và bản thân máy chủ là một điểm chết đơn (SPOF).<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Thế nếu em chạy 2 container Docker trên cùng cái VPS đó thì sao?” — Hai container vẫn dùng chung hệ điều hành, RAM, ổ đĩa, card mạng và máy chủ vật lý (Shared Fate — lỗi chung số phận), nên trần độ sẵn sàng vẫn bị khoá bởi đúng cái VPS đó.<br>
    <em>Lỗi hay gặp:</em> Trả lời “code Node em viết không bug thì 1 VPS vẫn đạt 99,99%” — quên mất bảo trì OS, hỏng phần cứng và MTTR con người.</li>
  <li><strong>[Junior / 1–2 năm] “Đội anh bật 2 server Node song song sau load balancer, mỗi con 99,9%. Công thức ra 99,9999% nhưng tháng vừa rồi thực tế chỉ được 99,85%. Vì sao?”</strong><br>
    <em>Trả lời mẫu:</em> Có ba nguyên nhân vận hành đập vỡ công thức sách giáo khoa: (1) Shared Fate (cả 2 con vẫn chọc chung 1 PostgreSQL đơn hoặc cùng nhận một bản deploy lỗi), (2) độ trễ phát hiện &amp; chuyển dự phòng quá chậm (health-check mất 60–90 giây mỗi lần chết, nửa lưu lượng vẫn đập vào máy chết như Demo 2 đã đo), và (3) thiếu khoảng dư năng lực N+1 (1 máy chết lúc cao điểm làm máy còn lại quá tải rồi sập dây chuyền).<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Sao không bật proxy tự động retry cho mọi endpoint luôn?” — Tự động retry chỉ an toàn cho request luỹ đẳng (<code>GET</code> hoặc <code>POST</code> có <code>Idempotency-Key</code>); thử lại mù quáng một lệnh <code>POST /payments</code> bị timeout có thể trừ tiền khách hai lần.<br>
    <em>Lỗi hay gặp:</em> Đổ chung chung cho “nhiễu mạng” mà không chỉ ra được Shared Fate, độ trễ failover hay điểm chết đơn ở CSDL.</li>
  <li><strong>[Mid / 2–3 năm] “Product muốn nâng SLO API đặt phòng từ 99,9% lên 99,99% để ghi vào slide chào khách. Em sẽ trao đổi và chứng minh bằng số thế nào?”</strong><br>
    <em>Trả lời mẫu:</em> Đưa con số vận hành lên bàn: 99,99% chỉ còn 4,32 phút/tháng nên không thể chờ người dậy sửa tay (MTTR tay thường 10–15 phút). Để làm thật phải đầu tư Multi-AZ chạy song song, canary tự động lùi bản dưới 60 giây, failover CSDL tự động và một vòng trực 24/7 đủ người để tách trực chính–phụ bền vững (ước lượng điển hình khoảng 6–8 kỹ sư, không phải chuẩn). Lấy chi phí tăng thêm mỗi phút uptime cứu được so với doanh thu thực tế mất mỗi phút sập; nếu thiệt hại mỗi phút thấp, đề xuất giữ 99,9% toàn tháng và đầu tư đúng chỗ vào bảo vệ ngày cao điểm.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Sao trực 24/7 không thể chỉ để 1–2 người thay nhau mà cần vòng trực lớn hơn (ước lượng điển hình ~6–8 người)?” — Trực 1–2 người là không bền: luân phiên cách tuần sẽ kiệt sức rất nhanh, không có ai bù khi ốm/nghỉ phép, và không đủ người tách trực chính – trực phụ (escalation).<br>
    <em>Lỗi hay gặp:</em> Chỉ tính tiền thuê thêm server AWS mà quên hẳn chi phí nhân sự vận hành và trực ca 24/7.</li>
  <li><strong>[Senior / 3+ năm] “Vì sao sách Google SRE nói 100% là mục tiêu sai, và ‘bẫy vượt chuẩn quá mức’ (over-achievement trap) nguy hiểm ở chỗ nào?”</strong><br>
    <em>Trả lời mẫu:</em> Thứ nhất, mạng và thiết bị phía người dùng không bao giờ đạt 100%, nên phần tiền khổng lồ đổ thêm vào số 9 cuối người dùng không cảm nhận nổi. Thứ hai, ngân sách lỗi bằng 0 làm tê liệt deploy, vá CVE, nâng cấp lớn và diễn tập DR — tích tụ rủi ro ngầm tới khi nổ thành sự cố cực lớn. Thứ ba, bẫy vượt chuẩn (như ví dụ Chubby trong sách SRE Google): hứa 99,9% nhưng chạy 99,999% cả năm khiến dịch vụ phụ thuộc tự bỏ fallback; tới hôm bạn bảo trì hợp lệ 15 phút là cả công ty sập theo.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Vậy làm sao ngăn đội khác ngầm coi dịch vụ 99,9% của mình là 100%?” — Công bố rõ SLO kèm cảnh báo trong design review, và định kỳ chạy diễn tập chaos/failover (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Chương 11</a>) đốt có kiểm soát một phần nhỏ ngân sách lỗi.<br>
    <em>Lỗi hay gặp:</em> Chỉ trả lời “vì trên đời không gì hoàn hảo 100%” mà không nói được về tốc độ đổi mới, nợ vá bảo mật và tâm lý ỷ lại của dịch vụ hạ lưu.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lệnh <code>HUMAN_MTTR_MIN=6 PEAK_MULTIPLIER=360 node chay/vhl-1-1-so-chin/01-dong-ho-so-chin-va-mttr.mjs</code>. Kể cả khi kỹ sư rút thời gian xử lý tay xuống còn 6 phút, ĐÚNG MỘT sự cố đã đốt bao nhiêu phần trăm ngân sách tháng của 99,99%? Và 2 phút sập ở đỉnh 360x tương đương bao nhiêu giờ bình thường?</li>
  <li>Mở <code>chay/vhl-1-1-so-chin/02-do-song-song-va-failover-that.mjs</code>, thêm Kịch bản D với cấu hình <code>healthIntervalMs: 500, failThreshold: 1, passiveRetry: false</code> (kiểm tra chủ động nhanh hơn nhưng <em>không</em> bật passive failover, giữ nguyên mốc <code>600, 2000, 4200</code>), rồi chạy lại. So sánh số lỗi 502 giữa Kịch bản B, D và C, và giải thích vì sao chúng khác nhau.</li>
  <li>Chạy <code>ENG_MONTHLY_USD=1500 LOSS_PER_MIN_USD=200 node chay/vhl-1-1-so-chin/03-chi-phi-moi-so-chin.mjs</code> rồi thử lại với <code>LOSS_PER_MIN_USD=1000</code>. Ở mức thiệt hại mỗi phút bao nhiêu thì bước nhảy từ 99,95% lên 99,99% bắt đầu chuyển từ LỖ sang CÓ LỜI?</li>
  <li>Sao chép <code>chay/vhl-1-1-so-chin/04-chon-so-chin-labflow.mjs</code> và thêm 2 hành trình chính của đề tài dự án cuối khoá bạn chọn (ví dụ Thanh toán FlashCart so với Xem đánh giá sản phẩm) với trần phụ thuộc, ngân sách thay đổi và thiệt hại mỗi phút do bạn tự ước lượng, rồi chạy để chốt SLO cho từng hành trình.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có output chạy thật trên terminal cho đủ 4 bước và khớp các đáp số kỳ vọng: (1) 6 phút / 4,32 phút = <strong>138,9%</strong> ngân sách 99,99% (vẫn vỡ SLO), và 2 phút × 360 = <strong>720 phút = 12,00 giờ bình thường</strong>; (2) Kịch bản D dùng health-check 500 ms không có passive retry vẫn sót khoảng <strong>9–10 lỗi 502</strong> (SLI ~94,9%–95,4% trong cửa sổ ~350–390 ms giữa hai nhịp probe, đã kiểm qua 3 lần chạy thật) — giảm mạnh so với B (~42 lỗi) nhưng vẫn thua C (0 lỗi, 100,00% SLI); (3) với <code>ENG_MONTHLY_USD=1500</code>, bước nhảy 99,95% → 99,99% hoà vốn từ <strong>$329,86/phút</strong> (lỗ ở <code>$200/phút</code>, có lời ở <code>$1000/phút</code>); và (4) bạn in ra được đề xuất SLO cho 2 hành trình lõi của dự án mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Nines (Các số 9)</span><span class="v">Cách gọi tắt mức độ sẵn sàng như 99,9% (ba số 9 = 43,2 phút/30 ngày) hay 99,99% (bốn số 9 = 4,32 phút/30 ngày); thêm một số 9 là ngân sách giảm 10 lần.</span></div>
  <div class="kv"><span class="k">MTBF (Thời gian trung bình giữa hai lần hỏng)</span><span class="v">Khoảng thời gian hoạt động bình thường trung bình giữa các sự cố liên tiếp; MTBF càng lớn hệ thống càng ít hỏng.</span></div>
  <div class="kv"><span class="k">MTTR (Thời gian trung bình để phục hồi)</span><span class="v">Tổng thời gian trung bình từ lúc bắt đầu lỗi tới khi phục hồi hoàn toàn, gồm phát hiện, báo động, tỉnh dậy, chẩn đoán, sửa/lùi bản và xác nhận.</span></div>
  <div class="kv"><span class="k">Failover Latency (Độ trễ chuyển dự phòng)</span><span class="v">Thời gian từ lúc một nút hoặc một vùng chết tới khi lưu lượng được chuyển trọn vẹn sang nút/vùng khoẻ; failover chậm ăn thẳng vào ngân sách lỗi.</span></div>
  <div class="kv"><span class="k">Active-Active / Active-Passive (Chủ động–song song / Chủ động–dự phòng)</span><span class="v">Hai kiểu dự phòng: mọi nút/vùng cùng phục vụ lưu lượng thật song song (active-active) so với một bên chờ sẵn chỉ nhận tải khi bên chính chết (active-passive).</span></div>
  <div class="kv"><span class="k">Follow-the-Sun (Trực nối ca theo mặt trời)</span><span class="v">Bố trí đội trực ca ở nhiều múi giờ khác nhau trên thế giới để luôn có kỹ sư đang làm việc ban ngày, tránh đánh thức lúc 3 giờ sáng.</span></div>
  <div class="kv"><span class="k">TCO (Tổng chi phí sở hữu)</span><span class="v">Toàn bộ chi phí nuôi một bậc độ tin cậy, gồm cả tiền hạ tầng cloud/máy chủ lẫn lương kỹ sư vận hành, trực 24/7, công cụ và diễn tập.</span></div>
  <div class="kv"><span class="k">Over-achievement Trap (Bẫy vượt chuẩn quá mức)</span><span class="v">Rủi ro khi dịch vụ hứa 99,9% nhưng chạy 99,999% quá lâu khiến các dịch vụ gọi tới bỏ cơ chế dự phòng và sập theo trong một lần bảo trì bình thường.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mỗi số 9 thêm vào cắt ngân sách lỗi 30 ngày đi 10 lần: 99,9% = 43,2 phút, 99,99% = 4,32 phút, 99,999% = 25,9 giây — và ở đỉnh mở đăng ký 144x, chỉ 2 phút sập đã đốt ngân sách request bằng 4,8 giờ bình thường.</li>
  <li>Một lần xử lý tay của con người (~13 phút) đốt tới 301% ngân sách cả tháng của 99,99%, nên số 9 thứ tư về mặt toán học bắt buộc phải có phát hiện, chuyển hướng và lùi bản tự động dưới 60 giây.</li>
  <li>Hai máy chủ song song chỉ thật sự cộng thêm số 9 khi đủ ba điều kiện: tách miền lỗi (không Shared Fate), failover cực nhanh (Demo 2 đo thật: health-check chậm chỉ đạt 78,57% SLI so với 100,00% khi có passive failover), và có khoảng dư năng lực N+1.</li>
  <li>Số 9 thứ tư và thứ năm đòi hỏi hạ tầng Multi-AZ/Multi-Region (ngay cả AWS <code>us-east-1</code> cũng từng sập nhiều giờ tháng 12/2021 và 10/2025), kiểm hợp lệ cấu hình kèm phát hành từng bước (Cloudflare 11/2025), và vòng trực 24/7 đủ người để tách trực chính–phụ bền vững (ước lượng điển hình ~6–8+ người, không phải chuẩn, hoặc Follow-the-Sun).</li>
  <li>Tiền người và quy trình chiếm phần lớn vách đá TCO: giá mua thêm 1 phút uptime nhảy từ vài USD (99% → 99,9%) lên hàng trăm đến hàng nghìn USD (99,99% → 99,999%), nên chỉ mua thêm số 9 khi thiệt hại mỗi phút sập cao hơn giá mua.</li>
  <li>100% là mục tiêu sai về vận hành: ngân sách lỗi bằng 0 làm tê liệt vá bảo mật, nâng cấp và diễn tập đồng thời tạo bẫy vượt chuẩn; hãy đặt số 9 phân tầng theo từng hành trình người dùng (LabFlow: 99,9% Tầng 0 / 99,5% Tầng 1 / 99,0% Tầng 2).</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Embracing Risk &amp; Service Level Objectives</span><span class="lc-sub">Đọc Chương 3 và 4 về lý do 100% là mục tiêu sai, bài học vượt chuẩn của Chubby và kinh tế học ngân sách lỗi.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">The Site Reliability Workbook — Implementing &amp; Alerting on SLOs</span><span class="lc-sub">Hướng dẫn thực tế cách chọn SLO khả thi, phân biệt ngân sách theo thời gian vs theo request và gắn vào chính sách vận hành.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Tài liệu chuẩn về cách ly lỗi, tính toán độ sẵn sàng Multi-AZ vs Multi-Region và thiết kế phục hồi tự động.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library — Reliability &amp; Availability Articles</span><span class="lc-sub">Chuỗi bài kỹ thuật chuyên sâu của kỹ sư Amazon về kiến trúc cell, health-check, failover và triệt tiêu điểm chết đơn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/101925/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">AWS Postmortem — Sự cố DynamoDB &amp; us-east-1 (19–20/10/2025)</span><span class="lc-sub">Báo cáo chính thức về điều kiện đua tự động hoá DNS kéo sập nhiều dịch vụ trên cả một vùng cloud trong nhiều giờ.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Postmortem — Sự cố 18/11/2025</span><span class="lc-sub">Bài phân tích chính thức về tệp cấu hình tự sinh vượt giới hạn 200 feature lan toàn cầu gây lỗi 5xx nhanh hơn phản ứng con người.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Choosing SLIs per user journey and measuring them where users stand|||1.2 — Chọn SLI theo hành trình người dùng và đo ở chỗ người dùng đứng",
      slug: "vhl-1-2-chon-sli",
      type: "LESSON",
      isFreePreview: true,
      description: "Chọn đúng SLI theo từng hành trình người dùng (sẵn sàng, độ trễ dưới ngưỡng, độ tươi dữ liệu), đo thật chênh lệch giữa log App, Load Balancer, Synthetic và Client RUM trên 127.0.0.1, tính SLI sạch từ access log JSONL và đo SLI hàng đợi chạy nền trên Redis 8.2.2 thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · SLIs &amp; User-Centric Measurement</span>
<h2>Choose SLIs by user journey — and measure them where your users actually stand</h2>
<p class="lead">In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a> you saw what 99.9% and 99.99% demand in minutes, staffing, and money. Yet an SLO target is useless if the indicator underneath it — your <strong>SLI (Service Level Indicator)</strong> — measures the wrong thing or stands in the wrong place. In this lesson you will map the SLI menu (availability, latency below a threshold, data freshness, correctness) onto <strong>LabFlow</strong>’s real user journeys, prove on a live <code>127.0.0.1</code> proxy why app-server logs can look 97.73% green while users experience 72.00%, compute honest SLIs from a realistic structured access log without falling for health-check dilution or window-averaging lies, and measure background-queue SLIs on a live <strong>Redis 8.2.2</strong> queue where HTTP <code>202 Accepted</code> stays 100% green while jobs pile up and fail.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5 — Availability in the contract (1/2)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 — SLOs, error budgets &amp; burn rates</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Logs A–Z 10.2 — Reading nginx access &amp; error logs</a>: the basic SLI/SLO/SLA definitions, a simple <code>/v2/labs</code> polling script, PromQL health-check exclusion, and nginx <code>request_time</code> vs. <code>upstream_response_time</code> fields. We will <strong>not</strong> repeat those basics here. This lesson focuses on <strong>large-scale operational measurement</strong>: designing per-journey SLI specs (including freshness and queues), exposing blind spots across four measurement vantage points on live sockets, avoiding mathematical aggregation traps on real access logs, and measuring async workers where HTTP status codes go blind.</p></div>

<h3>1. The SLI menu per user journey: good requests, latency below threshold, freshness, and correctness</h3>
<p>Imagine you run a busy hospital clinic. If you only measure “how fast the stove in the cafeteria heats up” or “how many chairs are in the lobby,” those numbers can stay 100% green while patients wait three hours in pain. Patients care about their <strong>journey</strong>: registering at the desk, seeing a doctor within 20 minutes, and getting an accurate lab result before the pharmacy closes. Software operations works the exact same way. CPU at 45% or memory at 60% are <em>resource signals</em> (which you will pair with dashboards in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">Lesson 9.1</a>); they are <strong>not</strong> SLIs. An SLI always answers one user-facing question as a clean ratio:</p>

<div class="callout ok"><p><strong>The universal SLI formula (Google SRE Workbook):</strong> <code>SLI = (Good events / Valid events) × 100%</code>. Always keep the ratio between 0% and 100%. Never put arbitrary averages (like “average latency = 120 ms”) inside an SLO — averages hide the painful slow tail and cannot be combined cleanly across services or time windows.</p></div>

<p>In Google’s <em>Site Reliability Workbook</em> (2018), every production SLI is split into two distinct layers so product managers and engineers never argue past each other:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · CUJ</span><span class="lz-t">Pick the Critical User Journey</span><span class="lz-d">Choose a journey users actually care about (e.g., LabFlow student books a lab seat at 08:00), not an internal microservice name.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Spec</span><span class="lz-t">Write the SLI Specification</span><span class="lz-d">Plain-language outcome independent of tools: “proportion of valid booking requests that succeed without server error in ≤ 300 ms.”</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Impl</span><span class="lz-t">Choose the SLI Implementation</span><span class="lz-d">Exact data source and filter: “nginx JSON access logs on <code>POST /api/bookings</code> excluding internal probes and bot scanners; good = status not 5xx/slow-499 and <code>request_time_ms ≤ 300</code>.”</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Validate</span><span class="lz-t">Check against real pain</span><span class="lz-d">Ask: if users complain on Facebook/Zalo tomorrow morning, does this SLI drop visibly? If not, you chose the wrong indicator or vantage point.</span></div>
</div>

<p>Different user journeys break in different ways. A synchronous checkout API hurts when it returns <code>502</code> or stalls for 4 seconds; a cached room-availability feed hurts even at <code>200 OK</code> in 8 ms if it shows yesterday’s free seats; a background email queue hurts when confirmation emails arrive two hours after the student needed the QR code. Use this <strong>SLI Menu</strong> to match each journey type to the right indicators:</p>

<table>
  <thead>
    <tr>
      <th>Journey / workload type</th>
      <th>Primary SLIs to pick</th>
      <th>LabFlow example</th>
      <th>What breaks if you skip it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Request–Response API</strong> (login, booking, checkout)</td>
      <td><strong>Availability</strong> (non-error ratio) + <strong>Latency</strong> (% faster than threshold <em>T</em>)</td>
      <td><code>POST /api/login</code> (&lt;= 500 ms), <code>POST /api/bookings</code> (&lt;= 300 ms)</td>
      <td>Tracking only availability lets a 12-second spinning page look “100% up.”</td>
    </tr>
    <tr>
      <td><strong>Cached / Read-Replica Feed</strong> (catalog, room schedule, balance)</td>
      <td>Availability + Latency + <strong>Freshness</strong> (% of reads whose data age &lt;= <em>maxAge</em>)</td>
      <td><code>GET /api/rooms</code> returning seats cached in Redis or read from a lagging replica</td>
      <td>Cache/replica returns <code>200 OK</code> in 8 ms with 90-second-old data → students see ghost seats and hit <code>409 Conflict</code> when booking.</td>
    </tr>
    <tr>
      <td><strong>Storage / Database</strong></td>
      <td>Availability + Latency + <strong>Durability</strong> (committed records readable later)</td>
      <td>Committed lab bookings &amp; equipment loans in PostgreSQL</td>
      <td>Fast writes that silently vanish after a crash or bad failover destroy user trust permanently.</td>
    </tr>
    <tr>
      <td><strong>Data Pipeline / Async Queue</strong> (emails, exports, IoT telemetry)</td>
      <td><strong>Freshness / End-to-End Completion Latency</strong> + <strong>Correctness</strong> (non-DLQ) + <strong>Coverage</strong> (% of records processed)</td>
      <td>Booking confirmation email queue; IoT room-sensor ingestion</td>
      <td>HTTP <code>202 Accepted</code> stays 100% green in 2 ms while workers stall for 3 hours or drop jobs into a Dead Letter Queue.</td>
    </tr>
  </tbody>
</table>

<h4>Run it yourself — Demo 1: per-CUJ SLI matrix and the Data Freshness blind spot</h4>
<p>In the table below, each journey is grouped by <strong>criticality tier</strong>: <strong>Tier 0</strong> covers core journeys whose failure immediately costs money, data, or trust (login, lab booking); <strong>Tier 1</strong> covers important journeys that can tolerate a few minutes of delay or mild degradation (viewing room schedules, confirmation emails); <strong>Tier 2</strong> covers secondary or background features (IoT telemetry, reports).</p>
<p>Save as <code>chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs</code> and run with Node 22+ (no external packages needed). The script evaluates a synthetic 24-hour LabFlow dataset across all five journeys and exposes how <code>GET /api/rooms</code> passes both Availability (99.99%) and Latency (99.80%) while failing <strong>Freshness</strong>:</p>

<pre><code class="language-javascript">// chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs
// Define SLIs per Critical User Journey (CUJ) for LabFlow:
// Availability, Latency below threshold, Data Freshness, and Correctness —
// including the trap where Availability &amp; Latency look 100% green while data is stale.
// Run on Node 22+ (zero external packages):
//   node chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs
// Try overriding thresholds via environment variables:
//   BOOKING_LAT_MS=250 FRESHNESS_MAX_SEC=15 node chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs

const BOOKING_LAT_MS = Number(process.env.BOOKING_LAT_MS ?? 300);
const FRESHNESS_MAX_SEC = Number(process.env.FRESHNESS_MAX_SEC ?? 10);

// Synthetic 24-hour sample dataset for 5 LabFlow journeys (not live field telemetry).
const journeys = [
  {
    tier: 'Tier 0',
    cuj: 'Dang nhap (POST /api/login)',
    sloAvail: 99.9,
    sloLat: 99.0,
    latThresholdMs: 500,
    validRequests: 42000,
    goodAvail: 41975,       // non-5xx (401 wrong password is NOT a server error)
    goodLat: 41706,         // completed &lt;= 500 ms
    note: '401/400 from user input mistakes still count as valid server responses',
  },
  {
    tier: 'Tier 0',
    cuj: 'Dat phong lab (POST /api/bookings)',
    sloAvail: 99.9,
    sloLat: 99.0,
    latThresholdMs: BOOKING_LAT_MS,
    validRequests: 18500,
    goodAvail: 18486,
    // Simulated latency distribution: tightening threshold below 300ms drops goodLat
    goodLat: BOOKING_LAT_MS &gt;= 300 ? 18352 : BOOKING_LAT_MS &gt;= 250 ? 18110 : 17600,
    note: 'Never mix with /healthz; 409 slot-already-taken is correct business logic',
  },
  {
    tier: 'Tier 1',
    cuj: 'Xem lich phong (GET /api/rooms)',
    sloAvail: 99.5,
    sloLat: 95.0,
    latThresholdMs: 400,
    validRequests: 95000,
    goodAvail: 94990,       // 99.99% availability — looks super green!
    goodLat: 94810,         // 99.80% fast — looks super green!
    freshness: {
      sloFresh: 99.0,
      maxAgeSec: FRESHNESS_MAX_SEC,
      // Distribution of cache/replica data age across 95,000 reads (seconds behind primary)
      buckets: [
        { maxSec: 5, count: 68400 },
        { maxSec: 10, count: 14250 },
        { maxSec: 15, count: 6650 },
        { maxSec: 60, count: 4750 },
        { maxSec: 180, count: 950 },
      ],
    },
    note: 'Cache/read-replica returns 200 in 8ms with stale data =&gt; students see ghost seats',
  },
  {
    tier: 'Tier 1',
    cuj: 'Gui email xac nhan dat phong (Hang doi)',
    sloAvail: 99.5,
    sloLat: 99.0,
    latThresholdMs: 60000,  // end-to-end &lt;= 60s from enqueue to SMTP acceptance
    validRequests: 18486,
    goodAvail: 18430,       // succeeded, did not fall into DLQ
    goodLat: 18190,         // delivered within &lt;= 60s
    note: 'Do NOT measure HTTP 202 (2ms); measure enqueue -&gt; delivery completion time',
  },
  {
    tier: 'Tier 2',
    cuj: 'Cam bien IoT phong lab (Pipeline)',
    sloAvail: 99.0,
    sloLat: 95.0,
    latThresholdMs: 30000,  // sensor reading visible on dashboard within &lt;= 30s
    validRequests: 120000,
    goodAvail: 119640,      // coverage: 99.7% of sensor packets persisted
    goodLat: 117960,
    note: 'Prioritize Freshness and Coverage over per-packet HTTP 200',
  },
];

function pct(good, valid) {
  return (good / valid) * 100;
}

console.log('=== BANG SLI THEO HANH TRINH NGUOI DUNG (CUJ) — LABFLOW (DU LIEU MAU 24H) ===');
console.log(&#96;Tham so hien tai: BOOKING_LAT_MS=&#36;{BOOKING_LAT_MS}ms | FRESHNESS_MAX_SEC=&#36;{FRESHNESS_MAX_SEC}s&#92;n&#96;);
console.log(
  'Tang   | Hanh trinh (CUJ)                         | Avail SLI / SLO    | Lat SLI (&lt;nguong) / SLO   | Ket luan'
);
console.log('-'.repeat(114));

for (const j of journeys) {
  const avail = pct(j.goodAvail, j.validRequests);
  const lat = pct(j.goodLat, j.validRequests);
  const passAvail = avail &gt;= j.sloAvail;
  const passLat = lat &gt;= j.sloLat;
  const status = passAvail &amp;&amp; passLat ? 'DAT' : !passAvail &amp;&amp; !passLat ? 'TRUOT CA 2' : !passAvail ? 'TRUOT AVAIL' : 'TRUOT LAT';

  console.log(
    &#96;&#36;{j.tier.padEnd(6)} | &#36;{j.cuj.padEnd(40)} | &#96; +
    &#96;&#36;{avail.toFixed(2)}% / &#36;{j.sloAvail.toFixed(1)}% (&#36;{passAvail ? 'OK' : 'NO'}) | &#96; +
    &#96;&#36;{lat.toFixed(2)}% (&lt;&#36;{String(j.latThresholdMs).padStart(5)}ms) / &#36;{j.sloLat.toFixed(1)}% | &#36;{status}&#96;
  );
}

// Separate Freshness SLI check for GET /api/rooms
const rooms = journeys[2];
const freshCount = rooms.freshness.buckets
  .filter((b) =&gt; b.maxSec &lt;= rooms.freshness.maxAgeSec)
  .reduce((s, b) =&gt; s + b.count, 0);
const freshSli = pct(freshCount, rooms.validRequests);
const staleCount = rooms.validRequests - freshCount;

console.log('&#92;n=== BAY DO TUOI DU LIEU (FRESHNESS SLI) — GET /api/rooms ===');
console.log(&#96;Nguong tuoi du lieu chap nhan: &lt;= &#36;{rooms.freshness.maxAgeSec} giay | SLO Freshness: &#36;{rooms.freshness.sloFresh.toFixed(1)}%&#96;);
console.log(&#96;- Availability SLI : &#36;{pct(rooms.goodAvail, rooms.validRequests).toFixed(2)}% (XANH)&#96;);
console.log(&#96;- Latency SLI      : &#36;{pct(rooms.goodLat, rooms.validRequests).toFixed(2)}% (XANH)&#96;);
console.log(&#96;- Freshness SLI    : &#36;{freshSli.toFixed(2)}% (&#36;{freshCount.toLocaleString('en-US')}/&#36;{rooms.validRequests.toLocaleString('en-US')} luot &lt;= &#36;{rooms.freshness.maxAgeSec}s) =&gt; &#36;{freshSli &gt;= rooms.freshness.sloFresh ? 'DAT' : 'TRUOT SLO!'}&#96;);
console.log(&#96;- So luot SV nhin thay lich phong cu (&gt;&#36;{rooms.freshness.maxAgeSec}s): &#36;{staleCount.toLocaleString('en-US')} luot -&gt; bam dat la dinh 409!&#96;);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic calculation on the synthetic dataset):</p>
<div class="out">=== BANG SLI THEO HANH TRINH NGUOI DUNG (CUJ) — LABFLOW (DU LIEU MAU 24H) ===
Tham so hien tai: BOOKING_LAT_MS=300ms | FRESHNESS_MAX_SEC=10s

Tang   | Hanh trinh (CUJ)                         | Avail SLI / SLO    | Lat SLI (&lt;nguong) / SLO   | Ket luan
------------------------------------------------------------------------------------------------------------------
Tier 0 | Dang nhap (POST /api/login)              | 99.94% / 99.9% (OK) | 99.30% (&lt;  500ms) / 99.0% | DAT
Tier 0 | Dat phong lab (POST /api/bookings)       | 99.92% / 99.9% (OK) | 99.20% (&lt;  300ms) / 99.0% | DAT
Tier 1 | Xem lich phong (GET /api/rooms)          | 99.99% / 99.5% (OK) | 99.80% (&lt;  400ms) / 95.0% | DAT
Tier 1 | Gui email xac nhan dat phong (Hang doi)  | 99.70% / 99.5% (OK) | 98.40% (&lt;60000ms) / 99.0% | TRUOT LAT
Tier 2 | Cam bien IoT phong lab (Pipeline)        | 99.70% / 99.0% (OK) | 98.30% (&lt;30000ms) / 95.0% | DAT

=== BAY DO TUOI DU LIEU (FRESHNESS SLI) — GET /api/rooms ===
Nguong tuoi du lieu chap nhan: &lt;= 10 giay | SLO Freshness: 99.0%
- Availability SLI : 99.99% (XANH)
- Latency SLI      : 99.80% (XANH)
- Freshness SLI    : 87.00% (82,650/95,000 luot &lt;= 10s) =&gt; TRUOT SLO!
- So luot SV nhin thay lich phong cu (&gt;10s): 12,350 luot -&gt; bam dat la dinh 409!</div>

<p>Read the bottom block twice. On <code>GET /api/rooms</code>, Availability is <strong>99.99%</strong> and Latency is <strong>99.80%</strong> — any traditional HTTP dashboard looks pristine. Yet <strong>12,350 room views</strong> served data older than 10 seconds (Freshness SLI = <strong>87.00%</strong> vs. 99.0% SLO). Every student who saw a “free” seat in stale cache clicked Book and got slapped with <code>409 Conflict</code> — and because <code>409</code> is a client-level business conflict, the booking availability SLI stayed green too! Without a Freshness SLI (tracking cache age or replica lag, which you will measure on live PostgreSQL streaming replication in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Lesson 5.1</a>), an entire class of user frustration stays invisible.</p>

<p><strong>Where does the “data age” number come from in production?</strong> Demo 1 uses a hardcoded age distribution so you can focus on the math, but in a real system you compute age at read time. For a <strong>cache</strong> (Redis/CDN), store a <code>cachedAt</code> timestamp inside the cached payload when writing, then log <code>data_age_ms = now - cachedAt</code> on every read. For a <strong>PostgreSQL read-replica</strong>, monitor <code>pg_stat_replication.replay_lag</code> on the primary, or query <code>now() - pg_last_xact_replay_timestamp()</code> on the replica (note: the replica query is only accurate while new writes keep arriving — on an idle database with zero writes it reports the time since the last write, not real lag). From there, your Freshness SLI is simply the percentage of valid reads whose measured age is <code>&lt;= maxAge</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — defining one generic “HTTP non-5xx” SLI for the whole application and calling it done.</strong> If you glue login, room booking, room cache, and async email queues under one global HTTP metric, three things go wrong immediately: (1) a slow or stale cache looks 100% healthy, (2) a broken Tier 0 booking route gets drowned out by high-volume Tier 1 reads, and (3) you have no way to tell whether users are failing because of errors, latency, or outdated data. Always pick <strong>2–4 SLIs per Critical User Journey</strong>, never more than your team will actually act on.</p></div>

<h3>2. Measure where users stand: App logs vs. Load Balancer vs. Synthetic Probing vs. Client RUM</h3>
<p>Suppose your airport terminal has air conditioning set to 22 °C inside the ticketing booth, while passengers standing outside at the boarding gate are roasting in 40 °C sun with a broken gate scanner. If you hang your only thermometer inside the ticketing booth, your dashboard says “comfortable 22 °C” while passengers riot. Measuring SLIs <em>only</em> inside your Express/Spring Boot process is hanging the thermometer inside the booth.</p>

<p>Between a user’s phone and your Node.js handler sit DNS resolvers, TLS handshakes, CDN/WAF edges (like Cloudflare), reverse proxies / load balancers (like nginx), and container networks. Every layer you skip creates a <strong>blind spot</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">4. Client-Side RUM</span><span class="lz-v"><strong>Closest to users</strong> (browser/mobile telemetry, e.g., <code>fetch</code> wrapper + Performance API). Sees DNS failures, TLS errors, ISP drops, CDN 5xx, slow downloads, and JS freezes. Trade-off: noisy user Wi-Fi, ad-blockers drop beacons, and public beacon endpoints can be spoofed.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Synthetic Probing</span><span class="lz-v"><strong>External robot users</strong> (blackbox probers running from outside regions every 15–60s). Catches global DNS/BGP/CDN outages and missing routes even at 03:00 with zero real users. Trade-off: only tests scripted happy paths; misses user-specific data or bursts between probe ticks.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Load Balancer / Edge</span><span class="lz-v"><strong>Best primary server-side default</strong> (nginx, Envoy, ALB, Cloudflare logs). Sees upstream <code>502</code>/<code>504</code>, client aborts (<code>499</code>), queue time before Node even wakes up, and real wire duration. Blind spot: DNS/ISP failures before packets reach the edge.</span></div>
  <div class="lz-layer"><span class="lz-k">1. App Server Logs</span><span class="lz-v"><strong>Farthest from users</strong> (Express/Spring Boot middleware). Easy to tag with rich business context (user tier, CUJ), but completely blind when the container crashes, nginx returns <code>502</code>, Cloudflare cuts at 524, or DNS vanishes.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Vantage point</th>
      <th>Catches DNS / CDN / Edge outage?</th>
      <th>Catches LB 502 / 504 &amp; client abort 499?</th>
      <th>Sees real user diversity?</th>
      <th>Operational role</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>App server metrics/logs</strong></td>
      <td>No</td>
      <td>No (often logs phantom <code>200</code>!)</td>
      <td>Only requests that arrive</td>
      <td>Debugging &amp; internal breakdown, <em>never</em> your sole availability SLI</td>
    </tr>
    <tr>
      <td><strong>Load balancer / reverse proxy</strong></td>
      <td>Only at its own layer</td>
      <td><strong>Yes</strong></td>
      <td><strong>Yes</strong> (100% of arriving traffic)</td>
      <td><strong>Primary SLI source</strong> for alerting &amp; error budget accounting</td>
    </tr>
    <tr>
      <td><strong>Synthetic probes</strong></td>
      <td><strong>Yes</strong> (from external networks)</td>
      <td>502/504: <strong>yes</strong> (on probed paths); real-user 499: <strong>no</strong></td>
      <td>No (fixed scripted paths)</td>
      <td>Outage canary at low traffic + post-deploy smoke verification</td>
    </tr>
    <tr>
      <td><strong>Client-side RUM</strong></td>
      <td>Partial (if beacon can send later)</td>
      <td><strong>Yes</strong></td>
      <td><strong>Yes</strong> (real devices &amp; networks)</td>
      <td>Ground-truth validation of perceived UX &amp; frontend latency</td>
    </tr>
  </tbody>
</table>

<p>Real-world outages prove this gap brutally:</p>
<ul>
  <li><strong>Meta/Facebook (04/10/2021)</strong> (source: official Meta Engineering postmortem): a backbone maintenance command disconnected data centers, causing authoritative DNS servers to withdraw their BGP routes. Inside the data centers, application servers kept running — yet from where users stood, availability was <strong>0%</strong> for roughly six hours (studied in detail in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Lesson 12.1</a>).</li>
  <li><strong>Cloudflare (18/11/2025)</strong> (source: official Cloudflare outage blog): a doubled Bot Management feature file exceeded a 200-feature pre-allocated limit in Cloudflare’s FL2 proxy, causing global 5xx errors from 11:20 UTC before traffic even reached customer origin servers — and the status page failed coincidentally at the same time (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Lesson 12.3</a>). An origin-only SLI on a customer VPS never saw the edge 5xx errors — it only saw an abnormal drop in incoming traffic.</li>
</ul>

<div class="note-ct"><strong>Real incidents on <code>cuongthai.com</code> that prove why vantage point matters:</strong> First, on <code>02/07/2026</code>, production accidentally ran a half-built image missing <code>/api/v1/gifs</code>, returning <code>404</code>. A naive server SLI counting only “non-5xx” would have stayed <strong>100% green</strong> — which is why <code>cuongthai.com</code> added an external post-deploy <strong>synthetic smoke-test</strong> that calls core GET routes and flags any <code>404</code> as a broken deploy. Second, Cloudflare cuts proxied requests exceeding ~100–125 seconds with HTTP <code>524</code>: the user sees an error screen, while Express on the VPS finishes later and happily logs <code>200 OK</code> internally. That exact blind spot is why slow AI work on <code>cuongthai.com</code> had to move off synchronous requests onto streaming or background jobs.</div>

<h4>Run it yourself — Demo 2: live 3-tier experiment comparing all 4 vantage points on <code>127.0.0.1</code></h4>
<p>Save as <code>chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs</code> and run on Node 22+. It launches a real <strong>App server</strong> (<code>127.0.0.1:19840</code>) behind a real <strong>Edge/LB Proxy</strong> (<code>127.0.0.1:19841</code>), fires 100 real user HTTP requests (mixing normal requests, proxy timeouts like Cloudflare 524, impatient client aborts generating <code>499</code>, edge <code>502</code>s, unreachable-edge failures simulated via closed port <code>19842</code> returning <code>ECONNREFUSED</code> — not real DNS — and real app <code>500</code>s) plus 20 external synthetic probes, and prints what each layer claims the SLI is for the <em>exact same traffic</em>:</p>

<pre><code class="language-javascript">// chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs
// Live 3-tier simulation on 127.0.0.1 (port 19840 App, 19841 Edge/LB Proxy):
// Compare SLIs measured from 4 vantage points on the EXACT SAME traffic:
//   1. App server internal logs
//   2. Load Balancer / Edge Proxy logs
//   3. External Synthetic Prober
//   4. Client-side RUM (user perspective)
// Run on Node 22+:
//   node chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs
// Try raising proxy timeout:
//   PROXY_TIMEOUT_MS=250 node chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs

import http from 'node:http';

const APP_PORT = 19840;
const PROXY_PORT = 19841;
const DEAD_EDGE_PORT = 19842; // Closed port (ECONNREFUSED) simulating unreachable Edge (not real DNS)
const PROXY_TIMEOUT_MS = Number(process.env.PROXY_TIMEOUT_MS ?? 120);
const LATENCY_SLO_MS = 150;

// Safety guard timer so the script never hangs
const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: exceeded 15 seconds, exiting.');
  process.exit(1);
}, 15000);
guard.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Counters for the 4 vantage points
const appStats = { total: 0, goodAvail: 0, goodLat: 0, codes: {} };
const lbStats = { total: 0, goodAvail: 0, goodLat: 0, codes: {} };
const clientStats = { total: 0, goodAvail: 0, goodLat: 0, outcomes: {} };
const probeStats = { total: 0, goodAvail: 0, goodLat: 0, outcomes: {} };

function bump(map, key) {
  map[key] = (map[key] ?? 0) + 1;
}

// 1. App Server (simulated Express/Node backend)
const appServer = http.createServer((req, res) =&gt; {
  const t0 = performance.now();
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;);
  const mode = u.searchParams.get('mode') ?? 'ok';

  const delayMs =
    mode === 'proxy_timeout' ? 220 : // slower than PROXY_TIMEOUT_MS -&gt; Proxy cuts 504, App still logs 200!
    mode === 'client_abort' ? 180 :  // slower than client timeout -&gt; Client aborts (LB logs 499), App logs 200!
    mode === 'app_500' ? 15 :
    12;

  setTimeout(() =&gt; {
    const code = mode === 'app_500' ? 500 : 200;
    const dur = performance.now() - t0;
    // Exclude synthetic probe traffic from real-user metrics
    if (req.headers['x-synthetic-probe'] !== '1') {
      // App logs completion even if proxy or client already closed the socket!
      appStats.total++;
      bump(appStats.codes, code);
      if (code &lt; 500) appStats.goodAvail++;
      if (code &lt; 500 &amp;&amp; dur &lt;= LATENCY_SLO_MS) appStats.goodLat++;
    }

    if (!res.writableEnded &amp;&amp; !res.destroyed) {
      res.writeHead(code, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: code === 200, mode }));
    }
  }, delayMs);
});

// 2. Edge / Load Balancer Proxy (analogous to Cloudflare + nginx)
const proxyServer = http.createServer((req, res) =&gt; {
  const t0 = performance.now();
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{PROXY_PORT}&#96;);
  const mode = u.searchParams.get('mode') ?? 'ok';
  const isProbe = req.headers['x-synthetic-probe'] === '1';

  // Edge/CDN failure (like Cloudflare 5xx or dead upstream) -&gt; NEVER reaches App
  if (mode === 'edge_502') {
    if (!isProbe) {
      lbStats.total++;
      bump(lbStats.codes, 502);
    }
    res.writeHead(502, { 'content-type': 'text/plain' });
    res.end('Bad Gateway at Edge');
    return;
  }

  let finished = false;
  let clientClosedEarly = false;

  const upReq = http.request(
    {
      hostname: '127.0.0.1',
      port: APP_PORT,
      path: req.url,
      method: req.method,
      headers: isProbe ? { 'x-synthetic-probe': '1' } : {},
    },
    (upRes) =&gt; {
      const chunks = [];
      upRes.on('data', (c) =&gt; chunks.push(c));
      upRes.on('end', () =&gt; {
        if (finished) return;
        finished = true;
        const dur = performance.now() - t0;
        if (!isProbe) {
          lbStats.total++;
          bump(lbStats.codes, upRes.statusCode);
          if (upRes.statusCode &lt; 500) lbStats.goodAvail++;
          if (upRes.statusCode &lt; 500 &amp;&amp; dur &lt;= LATENCY_SLO_MS) lbStats.goodLat++;
        }
        if (!res.writableEnded &amp;&amp; !res.destroyed) {
          res.writeHead(upRes.statusCode, { 'content-type': 'application/json' });
          res.end(Buffer.concat(chunks));
        }
      });
    }
  );

  // Proxy timeout (analogous to Cloudflare 524 / nginx proxy_read_timeout)
  upReq.setTimeout(PROXY_TIMEOUT_MS, () =&gt; {
    if (finished) return;
    finished = true;
    upReq.destroy();
    if (!isProbe) {
      lbStats.total++;
      bump(lbStats.codes, 504);
    }
    if (!res.writableEnded &amp;&amp; !res.destroyed) {
      res.writeHead(504, { 'content-type': 'text/plain' });
      res.end('Gateway Timeout at Edge/LB');
    }
  });

  upReq.on('error', () =&gt; {
    if (finished || clientClosedEarly) return;
    finished = true;
    if (!isProbe) {
      lbStats.total++;
      bump(lbStats.codes, 502);
    }
    if (!res.writableEnded &amp;&amp; !res.destroyed) {
      res.writeHead(502, { 'content-type': 'text/plain' });
      res.end('Upstream Error');
    }
  });

  // Client closed connection before response arrived (nginx logs status 499!)
  req.on('close', () =&gt; {
    if (!res.writableEnded &amp;&amp; !finished) {
      finished = true;
      clientClosedEarly = true;
      upReq.destroy();
      if (!isProbe) {
        lbStats.total++;
        bump(lbStats.codes, 499);
      }
    }
  });

  upReq.end();
});

async function sendOne(port, pathStr, timeoutMs, statsObj, extraHeaders = {}) {
  const t0 = performance.now();
  const ac = new AbortController();
  const timer = setTimeout(() =&gt; ac.abort(), timeoutMs);
  try {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{pathStr}&#96;, { signal: ac.signal, headers: extraHeaders });
    await r.text();
    const dur = performance.now() - t0;
    statsObj.total++;
    bump(statsObj.outcomes, String(r.status));
    if (r.status &lt; 500) statsObj.goodAvail++;
    if (r.status &lt; 500 &amp;&amp; dur &lt;= LATENCY_SLO_MS) statsObj.goodLat++;
  } catch (err) {
    statsObj.total++;
    const tag = err.name === 'AbortError' ? 'CLIENT_TIMEOUT' : 'NET_CONN_FAIL';
    bump(statsObj.outcomes, tag);
  } finally {
    clearTimeout(timer);
  }
}

function listen(server, port) {
  return new Promise((resolve) =&gt; server.listen(port, '127.0.0.1', resolve));
}

try {
  await listen(appServer, APP_PORT);
  await listen(proxyServer, PROXY_PORT);

  // 100 real user requests:
  // - 72 normal ok
  // - 8 slow exceeding proxy timeout (proxy returns 504, app logs phantom 200)
  // - 6 impatient client aborts after 65ms (LB logs 499, app logs phantom 200)
  // - 6 edge/CDN 502s (never reach App)
  // - 6 unreachable-edge failures (closed port 19842 / ECONNREFUSED — simulated, not real DNS; both App and LB are blind!)
  // - 2 genuine App 500s
  const plan = [
    ...Array(72).fill({ port: PROXY_PORT, mode: 'ok', timeout: 500 }),
    ...Array(8).fill({ port: PROXY_PORT, mode: 'proxy_timeout', timeout: 500 }),
    ...Array(6).fill({ port: PROXY_PORT, mode: 'client_abort', timeout: 65 }),
    ...Array(6).fill({ port: PROXY_PORT, mode: 'edge_502', timeout: 500 }),
    ...Array(6).fill({ port: DEAD_EDGE_PORT, mode: 'edge_unreachable', timeout: 300 }),
    ...Array(2).fill({ port: PROXY_PORT, mode: 'app_500', timeout: 500 }),
  ];

  for (let i = 0; i &lt; plan.length; i += 10) {
    const batch = plan.slice(i, i + 10);
    await Promise.all(
      batch.map((item) =&gt; sendOne(item.port, &#96;/api/bookings?mode=&#36;{item.mode}&#96;, item.timeout, clientStats))
    );
  }

  // External Synthetic Prober: 20 periodic checks (2 fail to reach Edge, none hit user slow paths)
  for (let i = 0; i &lt; 20; i++) {
    const port = i === 9 || i === 10 ? DEAD_EDGE_PORT : PROXY_PORT;
    await sendOne(port, '/api/bookings?mode=ok', 400, probeStats, { 'x-synthetic-probe': '1' });
    await sleep(15);
  }

  await sleep(300); // Wait for in-flight App timers to finish logging phantom 200s

  const fmt = (g, t) =&gt; &#96;&#36;{((g / t) * 100).toFixed(2)}% (&#36;{g}/&#36;{t})&#96;;

  console.log('=== SO SANH 4 DIEM DO SLI CHO CUNG MOT LUU LUONG (127.0.0.1) ===');
  console.log(&#96;Proxy timeout = &#36;{PROXY_TIMEOUT_MS}ms | Nguong Latency SLI = &lt;= &#36;{LATENCY_SLO_MS}ms&#92;n&#96;);
  console.log('Diem do                    | Tong mau | Avail SLI (khong loi) | Lat SLI (&lt;=150ms)  | Chi tiet ma/ket qua');
  console.log('-'.repeat(112));
  console.log(
    &#96;1. App server log (trong)  | &#36;{String(appStats.total).padStart(8)} | &#96; +
    &#96;&#36;{fmt(appStats.goodAvail, appStats.total).padEnd(21)} | &#96; +
    &#96;&#36;{fmt(appStats.goodLat, appStats.total).padEnd(18)} | &#36;{JSON.stringify(appStats.codes)}&#96;
  );
  console.log(
    &#96;2. Load Balancer / Edge    | &#36;{String(lbStats.total).padStart(8)} | &#96; +
    &#96;&#36;{fmt(lbStats.goodAvail, lbStats.total).padEnd(21)} | &#96; +
    &#96;&#36;{fmt(lbStats.goodLat, lbStats.total).padEnd(18)} | &#36;{JSON.stringify(lbStats.codes)}&#96;
  );
  console.log(
    &#96;3. Synthetic Prober (ngoai)| &#36;{String(probeStats.total).padStart(8)} | &#96; +
    &#96;&#36;{fmt(probeStats.goodAvail, probeStats.total).padEnd(21)} | &#96; +
    &#96;&#36;{fmt(probeStats.goodLat, probeStats.total).padEnd(18)} | &#36;{JSON.stringify(probeStats.outcomes)}&#96;
  );
  console.log(
    &#96;4. Client-side RUM (user)  | &#36;{String(clientStats.total).padStart(8)} | &#96; +
    &#96;&#36;{fmt(clientStats.goodAvail, clientStats.total).padEnd(21)} | &#96; +
    &#96;&#36;{fmt(clientStats.goodLat, clientStats.total).padEnd(18)} | &#36;{JSON.stringify(clientStats.outcomes)}&#96;
  );

  const appAvail = (appStats.goodAvail / appStats.total) * 100;
  const clientAvail = (clientStats.goodAvail / clientStats.total) * 100;
  const phantom200 = (appStats.codes[200] ?? 0) - (lbStats.codes[200] ?? 0);
  console.log(&#96;&#92;n=&gt; CHENH LECH GOC NHIN (App vs Client): &#36;{appAvail.toFixed(2)}% vs &#36;{clientAvail.toFixed(2)}% (lech &#36;{(appAvail - clientAvail).toFixed(2)} diem %!)&#96;);
  console.log(&#96;=&gt; App KHONG BAO GIO thay 6 loi edge_502 va 6 loi khong ket noi duoc toi edge, lai con tu ghi 200 cho &#36;{phantom200} request da bi cat o ngoai!&#96;);
} finally {
  appServer.close();
  proxyServer.close();
  clearTimeout(guard);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, one live run on <code>127.0.0.1</code> — your machine’s exact timings may vary slightly):</p>
<div class="out">=== SO SANH 4 DIEM DO SLI CHO CUNG MOT LUU LUONG (127.0.0.1) ===
Proxy timeout = 120ms | Nguong Latency SLI = &lt;= 150ms

Diem do                    | Tong mau | Avail SLI (khong loi) | Lat SLI (&lt;=150ms)  | Chi tiet ma/ket qua
----------------------------------------------------------------------------------------------------------------
1. App server log (trong)  |       88 | 97.73% (86/88)        | 81.82% (72/88)     | {"200":86,"500":2}
2. Load Balancer / Edge    |       94 | 76.60% (72/94)        | 76.60% (72/94)     | {"200":72,"499":6,"500":2,"502":6,"504":8}
3. Synthetic Prober (ngoai)|       20 | 90.00% (18/20)        | 90.00% (18/20)     | {"200":18,"NET_CONN_FAIL":2}
4. Client-side RUM (user)  |      100 | 72.00% (72/100)       | 72.00% (72/100)    | {"200":72,"500":2,"502":6,"504":8,"CLIENT_TIMEOUT":6,"NET_CONN_FAIL":6}

=&gt; CHENH LECH GOC NHIN (App vs Client): 97.73% vs 72.00% (lech 25.73 diem %!)
=&gt; App KHONG BAO GIO thay 6 loi edge_502 va 6 loi khong ket noi duoc toi edge, lai con tu ghi 200 cho 14 request da bi cat o ngoai!</div>

<p>Look at how every single missing request adds up cleanly: <code>88 (App) → 94 (LB) → 100 (Client)</code>. The App server claimed <strong>97.73%</strong> availability while real users suffered <strong>72.00%</strong> — a <strong>25.73 percentage point illusion</strong>! Six requests died at the Edge (<code>502</code>), six never even reached the Edge (<code>NET_CONN_FAIL</code>), and 14 slow requests got cut by the proxy (<code>504</code>) or abandoned by the user (<code>499</code>) while Express blithely logged <code>200 OK</code>. Meanwhile, the Synthetic Prober caught the external connectivity outage (<code>90.00%</code>) yet missed the user-specific slow paths because synthetic probes only hit happy-path endpoints. The practical operational rule is clear: <strong>use Load Balancer / Edge logs as your primary SLO source, pair them with external Synthetic Probes to catch DNS/CDN blackouts, and cross-check with Client RUM</strong> (browser-side timing and field measurement will also be covered in depth in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>; you already inspected client-side waterfalls in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-9-2-network">Logs A–Z 9.2</a>).</p>

<div class="callout warn"><p><strong>🔓 Attacker angle — SLI poisoning &amp; RUM beacon spoofing:</strong> What happens if an attacker knows your SLO triggers automated rollbacks, pages on-call engineers at 03:00, or locks deploys when error budget hits zero? Two real attack vectors emerge: (1) <strong>Server-side SLI poisoning</strong>: flooding nonexistent paths or malformed bodies to inflate error rates if your SLI mistakenly counts unauthenticated <code>4xx</code>/<code>404</code> or bot <code>429</code>s as server failures — or conversely flooding cheap <code>GET /healthz</code> calls to hide an active attack on <code>POST /api/bookings</code>; (2) <strong>RUM beacon spoofing</strong>: because a browser RUM endpoint (e.g., <code>POST /rum/beacon</code>) is public, an attacker can script thousands of fake “status=500, duration=9500ms” telemetry beacons to trigger false pages or inflate observability bills. <strong>Defenses:</strong> strictly define <code>valid_events</code> at the edge/LB (never count bot/scanner 4xx or unauthenticated probes), never auto-rollback or page solely on unauthenticated RUM beacons, validate/rate-limit RUM payloads, and verify every high-severity alert against server-side LB metrics + independent external probes.</p><p><strong>Privacy note on RUM beacons:</strong> Client RUM telemetry often touches personal data such as IP addresses, <code>User-Agent</code> strings, and student/user IDs. Keep beacons strictly minimal — send only normalized route, HTTP status/outcome, and duration bucket, never raw emails, auth tokens, or full query strings (covered in detail in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 — Personal data in error reports</a>).</p></div>

<h3>3. Computing real SLIs from access logs: classifying status codes and avoiding aggregation lies</h3>
<p>You do not need an expensive enterprise APM suite to calculate real SLIs. If you run nginx in front of Express/Next.js (just like <code>cuongthai.com</code>), your reverse proxy already writes every single HTTP request to an access log. Turning raw access logs into an honest SLI takes a strict four-stage pipeline:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Emit structured JSON logs at the proxy</div><div class="lz-nsub">Log normalized route template (not raw <code>/rooms/123</code> IDs), HTTP status, <code>$request_time</code> (total time from reading the first request byte until the final response byte is sent, including upstream time), and <code>$upstream_response_time</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Filter to strictly valid events</div><div class="lz-nsub">Drop internal probes (<code>/healthz</code>, <code>/metrics</code>), static assets handled separately, and known vulnerability scanners (<code>/wp-login.php</code>, <code>/.env</code>) so neither good noise nor bad noise warps the denominator.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Classify every status code honestly</div><div class="lz-nsub">Separate user mistakes (<code>400</code>/<code>401</code>/<code>409</code>) from server failures (<code>5xx</code>) and decide explicitly how to score <code>499</code> (client abort) and <code>429</code> (rate limit).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Aggregate by summing raw counts, never averaging percentages</div><div class="lz-nsub">Compute <code>SUM(good_events) / SUM(valid_events)</code> across the full window; never average hourly SLIs or average per-minute p99s.</div></div></div>
</div>

<p>The single most common argument in SRE reviews is: <em>“Does status code X count as good, bad, or excluded?”</em> Write this classification table into your team’s SLI spec <strong>before</strong> an outage hits so nobody negotiates numbers while graphs are red:</p>

<table>
  <thead>
    <tr>
      <th>HTTP status / event</th>
      <th>How to classify in Availability SLI</th>
      <th>Why (the user’s perspective)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>2xx</code> / <code>3xx</code></td>
      <td><strong>Good</strong> (and fast if <code>request_time_ms &lt;= T</code>)</td>
      <td>Server fulfilled the request normally (still watch for “soft errors” like HTTP 200 with <code>{"error":"DB_DOWN"}</code>!).</td>
    </tr>
    <tr>
      <td><code>400</code>, <code>401</code>, <code>403</code>, <code>404</code>, <code>409</code> (valid user)</td>
      <td><strong>Good (Valid, not a server failure)</strong> — <em>unless</em> a bad deploy broke a known route</td>
      <td>Wrong password (<code>401</code>) or already-booked room (<code>409</code>) means the server worked properly. Catch broken-deploy <code>404</code>s (like <code>cuongthai.com</code> 02/07/2026) via synthetic smoke tests and anomaly alerts on 4xx spikes.</td>
    </tr>
    <tr>
      <td><code>404</code>/<code>403</code> from scanners (<code>/.env</code>, <code>/wp-login.php</code>)</td>
      <td><strong>Excluded</strong> (not a valid user event)</td>
      <td>Bot scans are not part of any user journey and only pollute denominator volume.</td>
    </tr>
    <tr>
      <td><code>429 Too Many Requests</code></td>
      <td><strong>Depends on caller:</strong> Excluded for abusive bots; <strong>Bad</strong> if legitimate users hit a misconfigured limit</td>
      <td>If you accidentally set rate limit to 2 req/min on campus NAT Wi-Fi, real students are blocked — that is your reliability bug.</td>
    </tr>
    <tr>
      <td><code>499 Client Closed Request</code> (nginx)</td>
      <td><strong>Bad if <code>request_time_ms &gt; T</code></strong>; Excluded/Good if cancelled immediately (e.g., user clicked back in 30 ms)</td>
      <td>When a student waits 4 seconds and hits F5 or closes the tab, nginx logs <code>499</code>. Ignoring slow <code>499</code>s lets your server look healthy precisely when it is unbearably slow!</td>
    </tr>
    <tr>
      <td><code>500</code>, <code>502</code>, <code>503</code>, <code>504</code>, Cloudflare <code>524</code></td>
      <td><strong>Bad</strong></td>
      <td>Clear server, proxy, or overload failure experienced directly by the user.</td>
    </tr>
  </tbody>
</table>

<p>In production on an nginx VPS like <code>cuongthai.com</code>, you emit structured JSON access logs like this (reference nginx config — <em>not executed in this lesson because nginx is not installed on the authoring machine; the exact same JSONL log parsing runs live in Demo 3 below</em>):</p>

<pre><code class="language-text"># /etc/nginx/conf.d/sli-log-format.conf (reference snippet — requires nginx)
map $uri $route {
  ~^/api/rooms/&#92;d+ /api/rooms/:id;
  default $uri;
}

log_format json_sli escape=json
  '{"ts":"$time_iso8601",'
  '"method":"$request_method",'
  '"route":"$route",'
  '"status":$status,'
  '"request_time_s":$request_time,'
  '"upstream_time_s":"$upstream_response_time",'
  '"bytes":$body_bytes_sent}';

access_log /var/log/nginx/labflow-access.jsonl json_sli;</code></pre>

<div class="callout warn"><p><strong>Personal data in access logs &amp; RUM beacons:</strong> Raw access logs and RUM beacons routinely contain personal data (client IP, <code>User-Agent</code>, student/user IDs). Notice the snippet above maps from <code>$uri</code> (path only) instead of <code>$request_uri</code> — never log query strings that might carry tokens, reset links, or email addresses. Mask or hash client IPs before long-term storage, enforce a log retention period, and keep RUM beacons strictly minimal. For masking and scrubbing patterns, see <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs A–Z 16.3 — Never log secrets or personal data</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 — Personal data in telemetry</a>. If your system serves users in Vietnam, look up <strong>Law 91/2025/QH15</strong> and <strong>Decree 356/2025/ND-CP</strong> directly for applicable personal data protection obligations.</p></div>

<h4>Run it yourself — Demo 3: compute real SLIs from a 2,900-line JSONL access log and catch two classic lies</h4>
<p>Save as <code>chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs</code> and run with Node 22+. It deterministically generates a realistic 1-hour LabFlow access log (<code>chay/vhl-1-2-chon-sli/labflow-access.jsonl</code>, 2,900 lines across six 10-minute windows where window 5 is the 07:50–08:00 registration opening surge), reads it back from disk, and compares: (1) naive global SLI vs. clean per-CUJ SLI, and (2) averaging 6 window SLIs/p99s vs. summing raw event counts:</p>

<pre><code class="language-javascript">// chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs
// Generate a realistic nginx/LB JSONL access log (2,900 lines across six 10-minute windows),
// read it back from disk, and compute:
//   (1) Naive global SLI mixing all routes (diluted by /healthz and bots)
//   (2) Clean per-CUJ SLIs with strict valid_events filtering
//   (3) The window-averaging trap (averaging per-window SLIs/p99s vs. summing good/valid)
// Run on Node 22+:
//   node chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs
// Try overriding threshold and 499 policy:
//   BOOKING_LAT_MS=200 COUNT_499_AS_BAD=0 node chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOG_PATH = path.join(DIR, 'labflow-access.jsonl');

const BOOKING_LAT_MS = Number(process.env.BOOKING_LAT_MS ?? 300);
const LOGIN_LAT_MS = Number(process.env.LOGIN_LAT_MS ?? 500);
const COUNT_499_AS_BAD = process.env.COUNT_499_AS_BAD !== '0'; // default: 499 after &gt;T ms is a server failure

// Fixed-seed PRNG (LCG) so results are 100% reproducible on every machine
let seed = 20261207;
function rand() {
  seed = (seed * 1664525 + 1013904223) &gt;&gt;&gt; 0;
  return seed / 4294967296;
}

function genLog() {
  const lines = [];
  const baseTs = Date.parse('2026-09-01T07:00:00Z'); // 07:00 - 08:00 registration morning

  // 6 ten-minute windows: window 5 (07:50-08:00) is the registration surge (~8x load, higher errors &amp; latency)
  const windowConfigs = [
    { w: 0, bookingReqs: 80,  loginReqs: 90,  errRate: 0.002, slowRate: 0.01 },
    { w: 1, bookingReqs: 90,  loginReqs: 100, errRate: 0.002, slowRate: 0.01 },
    { w: 2, bookingReqs: 85,  loginReqs: 95,  errRate: 0.003, slowRate: 0.01 },
    { w: 3, bookingReqs: 95,  loginReqs: 105, errRate: 0.002, slowRate: 0.02 },
    { w: 4, bookingReqs: 110, loginReqs: 120, errRate: 0.004, slowRate: 0.02 },
    { w: 5, bookingReqs: 740, loginReqs: 290, errRate: 0.055, slowRate: 0.14 }, // 07:50-08:00 peak!
  ];

  for (const cfg of windowConfigs) {
    const winStart = baseTs + cfg.w * 600_000;

    // 1. 120 internal /healthz + /metrics calls per 10 min (720/hr) — dilutes SLI if unfiltered!
    for (let i = 0; i &lt; 120; i++) {
      const route = i % 2 === 0 ? '/healthz' : '/metrics';
      lines.push(JSON.stringify({
        ts: new Date(winStart + i * 5000).toISOString(),
        window: cfg.w,
        route,
        method: 'GET',
        status: 200,
        request_time_ms: Number((1 + rand() * 2).toFixed(1)),
        client_type: 'probe_internal',
      }));
    }

    // 2. 30 scanner/bot probes per 10 min (180/hr) -&gt; 404/403
    const botPaths = ['/wp-login.php', '/.env', '/phpmyadmin', '/admin.php'];
    for (let i = 0; i &lt; 30; i++) {
      const status = i % 3 === 0 ? 403 : 404;
      lines.push(JSON.stringify({
        ts: new Date(winStart + Math.floor(rand() * 600_000)).toISOString(),
        window: cfg.w,
        route: botPaths[i % botPaths.length],
        method: 'GET',
        status,
        request_time_ms: Number((2 + rand() * 4).toFixed(1)),
        client_type: 'bot_scanner',
      }));
    }

    // 3. Login CUJ (POST /api/login)
    for (let i = 0; i &lt; cfg.loginReqs; i++) {
      const r = rand();
      let status = 200;
      let ms = 40 + rand() * 140;
      if (r &lt; cfg.errRate * 0.5) {
        status = 502;
        ms = 120 + rand() * 80;
      } else if (r &lt; cfg.errRate * 0.5 + 0.06) {
        status = 401; // wrong password -&gt; NOT a server failure
        ms = 45 + rand() * 40;
      } else if (r &lt; cfg.errRate * 0.5 + 0.06 + cfg.slowRate * 0.6) {
        ms = 520 + rand() * 450; // slower than 500ms
      }
      lines.push(JSON.stringify({
        ts: new Date(winStart + Math.floor(rand() * 600_000)).toISOString(),
        window: cfg.w,
        route: '/api/login',
        method: 'POST',
        status,
        request_time_ms: Number(ms.toFixed(1)),
        client_type: 'user',
      }));
    }

    // 4. Booking CUJ (POST /api/bookings)
    for (let i = 0; i &lt; cfg.bookingReqs; i++) {
      const r = rand();
      let status = 200;
      let ms = 35 + rand() * 235;
      if (r &lt; cfg.errRate * 0.6) {
        status = r &lt; cfg.errRate * 0.3 ? 500 : 504;
        ms = status === 504 ? 1500 : 80 + rand() * 120;
      } else if (r &lt; cfg.errRate) {
        status = 499; // client gave up waiting for a slow server
        ms = 420 + rand() * 350;
      } else if (r &lt; cfg.errRate + 0.04) {
        status = 409; // room already booked -&gt; valid business response
        ms = 30 + rand() * 50;
      } else if (r &lt; cfg.errRate + 0.04 + cfg.slowRate) {
        ms = 310 + rand() * 650; // slower than 300ms
      }
      lines.push(JSON.stringify({
        ts: new Date(winStart + Math.floor(rand() * 600_000)).toISOString(),
        window: cfg.w,
        route: '/api/bookings',
        method: 'POST',
        status,
        request_time_ms: Number(ms.toFixed(1)),
        client_type: 'user',
      }));
    }
  }

  fs.writeFileSync(LOG_PATH, lines.join('&#92;n') + '&#92;n', 'utf8');
  return lines.length;
}

function percentile(sortedArr, p) {
  if (!sortedArr.length) return 0;
  const idx = Math.min(sortedArr.length - 1, Math.ceil((p / 100) * sortedArr.length) - 1);
  return sortedArr[idx];
}

const totalWritten = genLog();
const rows = fs.readFileSync(LOG_PATH, 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));

// 1. NAIVE approach: mix every line, only count status &lt; 500
const naiveGood = rows.filter((r) =&gt; r.status &lt; 500).length;
const naiveSli = (naiveGood / rows.length) * 100;

// 2. CLEAN approach: filter valid_events and evaluate each CUJ separately
function evalCuj(list, latThresholdMs) {
  const valid = list.length;
  let goodAvail = 0;
  let goodLat = 0;
  let c5xx = 0, c499 = 0, c4xx = 0;
  const latencies = [];

  for (const r of list) {
    latencies.push(r.request_time_ms);
    const is5xx = r.status &gt;= 500;
    const isBad499 = r.status === 499 &amp;&amp; COUNT_499_AS_BAD &amp;&amp; r.request_time_ms &gt; latThresholdMs;
    if (is5xx) c5xx++;
    else if (r.status === 499) c499++;
    else if (r.status &gt;= 400) c4xx++;

    const availOk = !is5xx &amp;&amp; !isBad499;
    if (availOk) {
      goodAvail++;
      if (r.request_time_ms &lt;= latThresholdMs) goodLat++;
    }
  }
  latencies.sort((a, b) =&gt; a - b);
  return {
    valid,
    goodAvail,
    goodLat,
    availSli: (goodAvail / valid) * 100,
    latSli: (goodLat / valid) * 100,
    p50: percentile(latencies, 50),
    p95: percentile(latencies, 95),
    p99: percentile(latencies, 99),
    c5xx, c499, c4xx,
  };
}

const validUserRows = rows.filter((r) =&gt; r.client_type === 'user');
const bookingRows = validUserRows.filter((r) =&gt; r.route === '/api/bookings');
const loginRows = validUserRows.filter((r) =&gt; r.route === '/api/login');

const bookingRes = evalCuj(bookingRows, BOOKING_LAT_MS);
const loginRes = evalCuj(loginRows, LOGIN_LAT_MS);

console.log(&#96;Da ghi va phan tich &#36;{totalWritten} dong log tai: chay/vhl-1-2-chon-sli/labflow-access.jsonl&#96;);
console.log(&#96;Cau hinh: BOOKING_LAT_MS=&#36;{BOOKING_LAT_MS}ms | LOGIN_LAT_MS=&#36;{LOGIN_LAT_MS}ms | COUNT_499_AS_BAD=&#36;{COUNT_499_AS_BAD}&#92;n&#96;);

console.log('=== PHAN 1: SLI NGAY THO vs SLI SACH THEO HANH TRINH ===');
console.log(&#96;- SLI NGAY THO (gop tat ca &#36;{rows.length} dong, gom ca 720 /healthz + 180 bot): &#36;{naiveSli.toFixed(2)}% (trong rat dep!)&#96;);
console.log(&#96;- CUJ Login    (/api/login,   &#36;{loginRes.valid} valid req): Avail &#36;{loginRes.availSli.toFixed(2)}% | Lat (&lt;=&#36;{LOGIN_LAT_MS}ms) &#36;{loginRes.latSli.toFixed(2)}% | p99=&#36;{loginRes.p99}ms (5xx=&#36;{loginRes.c5xx}, 4xx_user=&#36;{loginRes.c4xx})&#96;);
console.log(&#96;- CUJ Booking  (/api/bookings,&#36;{bookingRes.valid} valid req): Avail &#36;{bookingRes.availSli.toFixed(2)}% | Lat (&lt;=&#36;{BOOKING_LAT_MS}ms) &#36;{bookingRes.latSli.toFixed(2)}% | p99=&#36;{bookingRes.p99}ms (5xx=&#36;{bookingRes.c5xx}, 499=&#36;{bookingRes.c499}, 409=&#36;{bookingRes.c4xx})&#96;);

// 3. Trap: averaging 6 ten-minute windows (Booking)
console.log('&#92;n=== PHAN 2: BAY CONG TRUNG BINH CUA SO (BOOKING — 6 CUA SO 10 PHUT) ===');
const perWin = [];
for (let w = 0; w &lt; 6; w++) {
  const sub = bookingRows.filter((r) =&gt; r.window === w);
  const res = evalCuj(sub, BOOKING_LAT_MS);
  perWin.push(res);
  console.log(
    &#96;  Cua so &#36;{w} (07:&#36;{String(w * 10).padStart(2, '0')}): &#36;{String(res.valid).padStart(3)} req | &#96; +
    &#96;Avail &#36;{res.availSli.toFixed(2)}% | Lat &#36;{res.latSli.toFixed(2)}% | p99 &#36;{String(res.p99).padStart(6)} ms&#96;
  );
}

const wrongAvgAvail = perWin.reduce((s, x) =&gt; s + x.availSli, 0) / perWin.length;
const wrongAvgLat = perWin.reduce((s, x) =&gt; s + x.latSli, 0) / perWin.length;
const wrongAvgP99 = perWin.reduce((s, x) =&gt; s + x.p99, 0) / perWin.length;

console.log('&#92;nSo sanh 2 cach gop 1 gio (Booking):');
console.log(&#96;  [SAI]  Trung binh cong 6 cua so : Avail &#36;{wrongAvgAvail.toFixed(2)}% | Lat &#36;{wrongAvgLat.toFixed(2)}% | TB p99 = &#36;{wrongAvgP99.toFixed(1)} ms&#96;);
console.log(&#96;  [DUNG] Gop tong good / valid    : Avail &#36;{bookingRes.availSli.toFixed(2)}% | Lat &#36;{bookingRes.latSli.toFixed(2)}% | p99 that = &#36;{bookingRes.p99.toFixed(1)} ms&#96;);
console.log(&#96;=&gt; Trung binh cua so lam "dep ao" Avail them +&#36;{(wrongAvgAvail - bookingRes.availSli).toFixed(2)} diem % va che giau &#36;{(bookingRes.p99 - wrongAvgP99).toFixed(1)} ms do tre p99!&#96;);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — deterministic fixed-seed run):</p>
<div class="out">Da ghi va phan tich 2900 dong log tai: chay/vhl-1-2-chon-sli/labflow-access.jsonl
Cau hinh: BOOKING_LAT_MS=300ms | LOGIN_LAT_MS=500ms | COUNT_499_AS_BAD=true

=== PHAN 1: SLI NGAY THO vs SLI SACH THEO HANH TRINH ===
- SLI NGAY THO (gop tat ca 2900 dong, gom ca 720 /healthz + 180 bot): 98.86% (trong rat dep!)
- CUJ Login    (/api/login,   800 valid req): Avail 99.00% | Lat (&lt;=500ms) 95.00% | p99=906.3ms (5xx=8, 4xx_user=42)
- CUJ Booking  (/api/bookings,1200 valid req): Avail 96.50% | Lat (&lt;=300ms) 87.75% | p99=1500ms (5xx=25, 499=17, 409=39)

=== PHAN 2: BAY CONG TRUNG BINH CUA SO (BOOKING — 6 CUA SO 10 PHUT) ===
  Cua so 0 (07:00):  80 req | Avail 100.00% | Lat 98.75% | p99  389.4 ms
  Cua so 1 (07:10):  90 req | Avail 100.00% | Lat 100.00% | p99  265.4 ms
  Cua so 2 (07:20):  85 req | Avail 100.00% | Lat 100.00% | p99  261.8 ms
  Cua so 3 (07:30):  95 req | Avail 98.95% | Lat 98.95% | p99  269.3 ms
  Cua so 4 (07:40): 110 req | Avail 100.00% | Lat 98.18% | p99  402.3 ms
  Cua so 5 (07:50): 740 req | Avail 94.46% | Lat 80.68% | p99   1500 ms

So sanh 2 cach gop 1 gio (Booking):
  [SAI]  Trung binh cong 6 cua so : Avail 98.90% | Lat 96.09% | TB p99 = 514.7 ms
  [DUNG] Gop tong good / valid    : Avail 96.50% | Lat 87.75% | p99 that = 1500.0 ms
=&gt; Trung binh cua so lam "dep ao" Avail them +2.40 diem % va che giau 985.3 ms do tre p99!</div>

<p>Look closely at Part 1 and Part 2:</p>
<ul>
  <li><strong>Health-check dilution:</strong> The naive SLI pooled 720 <code>/healthz</code>/<code>/metrics</code> calls and 180 bot hits with real users and reported <strong>98.86%</strong> — hiding the fact that actual Booking Availability crashed to <strong>96.50%</strong> (25 <code>5xx</code> + 17 slow <code>499</code>s) and Booking Latency collapsed to <strong>87.75%</strong>!</li>
  <li><strong>The window-averaging lie:</strong> Five quiet 10-minute windows (80–110 req each) had ~99–100% availability, while the 07:50 registration rush (740 req — 62% of the hour’s volume!) fell to <code>94.46%</code> and <code>p99 = 1500 ms</code>. Taking an unweighted average of the 6 window percentages fabricated <strong>98.90%</strong> (+2.40 points fake improvement!) and turned a <code>1500 ms</code> p99 into a fake <code>514.7 ms</code> average!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — averaging percentiles (<code>avg(p99)</code>) across servers or time windows.</strong> Percentiles are mathematically <em>non-additive</em>: the average of six 10-minute p99s (or ten container p99s) is meaningless garbage that hides real spikes whenever traffic is uneven. That is the exact reason SRE teams express latency SLIs as <strong>threshold buckets</strong> — <code>count(latency &lt;= 300 ms) / count(valid)</code> — because raw integer counts <em>are</em> additive across any number of servers, regions, and 30-day windows! (Prometheus histograms with <code>le="0.3"</code> use this exact additive property.)</p></div>

<h3>4. SLIs for background jobs and queues: when HTTP 202 is 100% green while work silently dies</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1 — Async APIs: 202 Accepted, job resources &amp; polling</a>: why slow work returns HTTP <code>202 Accepted</code> and hands off to a queue. Here we focus purely on <strong>how to measure whether an asynchronous pipeline is actually healthy</strong>.</p></div>
<p>You will study BullMQ workers, dead-letter queues, and retries in depth in <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, and see how queues act as shock absorbers during flash sales in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Lesson 3.3</a>.</p>

<p>Think of a bank branch that hands out paper queue tickets at the entrance. If the ticket machine prints a ticket in 2 seconds every single time, the “Ticket Dispenser Availability” is <strong>100%</strong>. Yet if only one teller is working and 400 customers sit waiting for two hours — or 10% of tickets get dropped behind the counter and never called — the bank is failing its customers. An asynchronous API returning <code>202 Accepted</code> is just that paper ticket machine!</p>

<p>For any queue or background pipeline (sending booking confirmations, generating PDF lab certificates, processing VNPay webhooks, ingesting IoT sensor readings), pair a <strong>preventive validation gate</strong> at the API door with <strong>three core queue SLIs</strong> (oldest-item age, end-to-end completion latency, and DLQ/correctness ratio) plus worker heartbeat/lease tracking instead of trusting HTTP 202:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate · Preventive</span><span class="lz-t">Reject bad payloads (400) before enqueue</span><span class="lz-d"><em>Preventive control (not an SLI):</em> validate payloads synchronously with <code>400</code> before pushing into the queue so poison messages never clog workers.</span></div>
  <div class="lz-step"><span class="lz-k">SLI 1 · Queue Lag</span><span class="lz-t">Oldest-item age (Freshness)</span><span class="lz-d">Measure <code>now - oldest_job.enqueuedAt</code> in seconds — far more informative than raw queue depth because 500 fast jobs may clear in 2s while 10 stuck jobs may wait 2 hours.</span></div>
  <div class="lz-step"><span class="lz-k">SLI 2 · End-to-End</span><span class="lz-t">Enqueue-to-completion latency SLI</span><span class="lz-d">% of valid jobs whose total time (<code>queue wait + execution + retries</code>) finishes within threshold <em>T</em> (e.g., 99% of confirmation emails delivered within 60s).</span></div>
  <div class="lz-step"><span class="lz-k">SLI 3 · Correctness</span><span class="lz-t">Completion vs. DLQ &amp; heartbeat/lease</span><span class="lz-d">% of valid jobs finishing cleanly without landing in the <strong>DLQ (Dead Letter Queue)</strong>, paired with lease/heartbeat tracking to catch stalled workers.</span></div>
</div>

<div class="note-ct"><strong>Real operational pattern on <code>cuongthai.com</code>:</strong> In CT Work (the project-management tool inside <code>cuongthai.com</code>), AI agents claim background tasks using a time-limited <strong>lease</strong> and must send periodic heartbeats. A scanner runs every <strong>60 seconds</strong>: if a lease expires without a heartbeat, the task is immediately marked <code>Blocked</code> and the owner is alerted. That is a real-world freshness/liveness SLI for background workers — without it, a crashed worker leaves tasks silently frozen forever while HTTP endpoints stay 100% green.</div>

<h4>Run it yourself — Demo 4: live Redis 8.2.2 queue exposing the HTTP 202 mirage</h4>
<p>This demo requires <code>cong-cu/redis-tam.mjs</code> (which you built in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>) and <code>ioredis</code>. Save as <code>chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs</code> and run on Node 22+. It spins up a real temporary <strong>Redis 8.2.2</strong> server on <code>127.0.0.1:19843</code>, pushes a 40-job booking-email burst (with 4 malformed poison jobs missing an email address), and runs two live phases: <strong>Phase A</strong> (1 slow worker, no pre-enqueue validation) vs. <strong>Phase B</strong> (6 parallel workers + synchronous <code>400</code> validation at the API door):</p>

<pre><code class="language-javascript">// chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs
// Measure REAL background-queue SLIs on live Redis 8.2.2 (cong-cu/redis-tam.mjs + ioredis):
// Proves HTTP 202 stays 100% green while queue lag, end-to-end latency, and DLQ rate breach SLO,
// then verifies recovery after scaling workers and validating payloads before enqueue.
// Requires cong-cu/redis-tam.mjs from Lesson 0.1 and ioredis.
// Run on Node 22+:
//   node chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs
// Try changing Phase B workers or latency SLO:
//   PHASE_B_WORKERS=3 JOB_SLO_MS=450 node chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs

import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19843;
const TOTAL_JOBS = 40;
const JOB_SLO_MS = Number(process.env.JOB_SLO_MS ?? 450);       // end-to-end enqueue -&gt; done
const MAX_LAG_SLO_MS = Number(process.env.MAX_LAG_SLO_MS ?? 350); // oldest waiting job age
const PHASE_B_WORKERS = Number(process.env.PHASE_B_WORKERS ?? 6);

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: exceeded 18 seconds, exiting.');
  process.exit(1);
}, 18000);
guard.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

async function runPhase(redis, { name, workers, validateBeforeEnqueue }) {
  const Q_KEY = 'labflow:email_queue';
  const DLQ_KEY = 'labflow:email_dlq';
  await redis.del(Q_KEY, DLQ_KEY);

  let httpAccepted = 0;
  let httpRejected400 = 0;
  let enqueuedCount = 0;
  const httpTimes = [];

  // 1. Producer: enqueue 40 jobs (4 are poison payloads missing email)
  for (let i = 1; i &lt;= TOTAL_JOBS; i++) {
    const t0 = performance.now();
    const isPoison = i % 10 === 0; // jobs 10, 20, 30, 40 missing email address
    const payload = {
      id: &#96;job_&#36;{i}&#96;,
      email: isPoison ? null : &#96;sv&#36;{i}@fpt.edu.vn&#96;,
      enqueuedAt: performance.now(),
    };

    if (validateBeforeEnqueue &amp;&amp; !payload.email) {
      // Reject early at the API door (400 Bad Request) -&gt; never pollute the queue!
      httpRejected400++;
      httpTimes.push(performance.now() - t0);
      continue;
    }

    await redis.lpush(Q_KEY, JSON.stringify(payload));
    httpAccepted++;
    enqueuedCount++;
    httpTimes.push(performance.now() - t0);
  }

  // 2. Consumers + oldest-item age sampler (Freshness Lag)
  const waitTimes = [];
  const e2eTimes = [];
  let completedOk = 0;
  let deadLettered = 0;
  let maxOldestAgeMs = 0;

  let done = false;
  const lagSampler = (async () =&gt; {
    while (!done) {
      // Inspect the oldest item at the right tail of the FIFO list (lpush/rpop)
      const oldestRaw = await redis.lindex(Q_KEY, -1);
      if (oldestRaw) {
        const oldest = JSON.parse(oldestRaw);
        const age = performance.now() - oldest.enqueuedAt;
        if (age &gt; maxOldestAgeMs) maxOldestAgeMs = age;
      }
      await sleep(25);
    }
  })();

  async function workerLoop() {
    while (true) {
      const raw = await redis.rpop(Q_KEY);
      if (!raw) break;
      const job = JSON.parse(raw);
      const startExec = performance.now();
      waitTimes.push(startExec - job.enqueuedAt);

      // Simulate external SMTP/email call taking ~55ms
      await sleep(55);

      if (!job.email) {
        // Poison message: fails -&gt; move to Dead Letter Queue (DLQ)
        await redis.lpush(DLQ_KEY, raw);
        deadLettered++;
      } else {
        completedOk++;
        e2eTimes.push(performance.now() - job.enqueuedAt);
      }
    }
  }

  await Promise.all(Array.from({ length: workers }, () =&gt; workerLoop()));
  done = true;
  await lagSampler;

  const dlqLen = await redis.llen(DLQ_KEY);
  const http202Sli = 100.0; // both 202 and valid 400 are non-5xx!
  const correctnessSli = (completedOk / enqueuedCount) * 100;
  const goodE2e = e2eTimes.filter((t) =&gt; t &lt;= JOB_SLO_MS).length;
  const e2eLatSli = (goodE2e / enqueuedCount) * 100;

  console.log(&#96;=== &#36;{name} ===&#96;);
  console.log(&#96;  Producer HTTP      : &#36;{httpAccepted} tra 202 Accepted, &#36;{httpRejected400} tra 400 chan som | p95 HTTP = &#36;{percentile(httpTimes, 95).toFixed(2)} ms | HTTP Avail SLI = &#36;{http202Sli.toFixed(2)}%&#96;);
  console.log(&#96;  Queue Wait p95     : &#36;{percentile(waitTimes, 95).toFixed(1)} ms | Max tuoi job cu nhat (Freshness Lag) = &#36;{maxOldestAgeMs.toFixed(1)} ms (nguong &lt;= &#36;{MAX_LAG_SLO_MS} ms)&#96;);
  console.log(&#96;  End-to-End p95     : &#36;{percentile(e2eTimes, 95).toFixed(1)} ms | Completion Lat SLI (&lt;=&#36;{JOB_SLO_MS}ms) = &#36;{e2eLatSli.toFixed(2)}% (&#36;{goodE2e}/&#36;{enqueuedCount})&#96;);
  console.log(&#96;  Ket qua xu ly      : OK = &#36;{completedOk} | DLQ = &#36;{dlqLen} | Correctness SLI = &#36;{correctnessSli.toFixed(2)}% (&#36;{completedOk}/&#36;{enqueuedCount})&#96;);
  const verdict =
    correctnessSli &gt;= 99 &amp;&amp; e2eLatSli &gt;= 95 &amp;&amp; maxOldestAgeMs &lt;= MAX_LAG_SLO_MS
      ? 'DAT TAT CA SLI HANG DOI'
      : 'VO SLI HANG DOI (du HTTP 202 van 100% xanh!)';
  console.log(&#96;  =&gt; Ket luan        : &#36;{verdict}&#92;n&#96;);
}

let srv;
let redis;
try {
  srv = await batRedisTam(REDIS_PORT);
  redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 });

  console.log(&#96;Redis 8.2.2 tam dang chay tai 127.0.0.1:&#36;{REDIS_PORT} | Tong &#36;{TOTAL_JOBS} job dot bien&#96;);
  console.log(&#96;Nguong SLO hang doi: Correctness &gt;= 99% | End-to-End &lt;= &#36;{JOB_SLO_MS}ms (&gt;=95%) | Max Lag &lt;= &#36;{MAX_LAG_SLO_MS}ms&#92;n&#96;);

  await runPhase(redis, {
    name: 'PHA A: 1 worker cham + KHONG validate payload truoc khi enqueue',
    workers: 1,
    validateBeforeEnqueue: false,
  });

  await runPhase(redis, {
    name: &#96;PHA B: &#36;{PHASE_B_WORKERS} worker song song + validate payload truoc khi enqueue&#96;,
    workers: PHASE_B_WORKERS,
    validateBeforeEnqueue: true,
  });
} finally {
  if (redis) redis.disconnect();
  if (srv) await srv.tat();
  clearTimeout(guard);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, live Redis 8.2.2, one run — exact milliseconds on your machine will vary):</p>
<div class="out">Redis 8.2.2 tam dang chay tai 127.0.0.1:19843 | Tong 40 job dot bien
Nguong SLO hang doi: Correctness &gt;= 99% | End-to-End &lt;= 450ms (&gt;=95%) | Max Lag &lt;= 350ms

=== PHA A: 1 worker cham + KHONG validate payload truoc khi enqueue ===
  Producer HTTP      : 40 tra 202 Accepted, 0 tra 400 chan som | p95 HTTP = 0.21 ms | HTTP Avail SLI = 100.00%
  Queue Wait p95     : 2088.0 ms | Max tuoi job cu nhat (Freshness Lag) = 2181.8 ms (nguong &lt;= 350 ms)
  End-to-End p95     : 2143.6 ms | Completion Lat SLI (&lt;=450ms) = 17.50% (7/40)
  Ket qua xu ly      : OK = 36 | DLQ = 4 | Correctness SLI = 90.00% (36/40)
  =&gt; Ket luan        : VO SLI HANG DOI (du HTTP 202 van 100% xanh!)

=== PHA B: 6 worker song song + validate payload truoc khi enqueue ===
  Producer HTTP      : 36 tra 202 Accepted, 4 tra 400 chan som | p95 HTTP = 0.15 ms | HTTP Avail SLI = 100.00%
  Queue Wait p95     : 279.9 ms | Max tuoi job cu nhat (Freshness Lag) = 270.6 ms (nguong &lt;= 350 ms)
  End-to-End p95     : 337.5 ms | Completion Lat SLI (&lt;=450ms) = 100.00% (36/36)
  Ket qua xu ly      : OK = 36 | DLQ = 0 | Correctness SLI = 100.00% (36/36)
  =&gt; Ket luan        : DAT TAT CA SLI HANG DOI</div>

<p>Look at Phase A: HTTP Avail SLI was <strong>100.00%</strong> with <code>p95 = 0.21 ms</code>, yet End-to-End Completion Latency collapsed to <strong>17.50% (7/40)</strong>, oldest-job age spiked to <strong>2,181.8 ms</strong> (6.2× over the 350 ms threshold!), and 4 poison jobs died in the DLQ (Correctness SLI = <strong>90.00%</strong>). Notice that Phase B changed two things at once, and each rescued a different SLI: <strong>synchronous <code>400</code> validation</strong> rescued <strong>Correctness</strong> (dropping DLQ from 4 to 0 — Practice step 4 isolates this by running <code>PHASE_B_WORKERS=3</code>, where Correctness hits 100% while Latency and Max Lag still fail), whereas <strong>scaling to 6 concurrent workers</strong> rescued <strong>End-to-End Latency</strong> and <strong>Max Lag</strong> (dropping Max Lag to <strong>270.6 ms</strong>, at the trade-off of 6× downstream SMTP concurrency pressure that must be rate-limited). Also keep in mind that this demo uses a minimal Redis List queue (<code>LPUSH</code>/<code>RPOP</code>) with <strong>no acknowledgement or lease</strong>: if a worker crashes mid-job after <code>RPOP</code>, that job is lost — unlike production queues such as BullMQ or Redis Streams that keep in-flight jobs tracked with acks and lock/lease timeouts.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — alerting only on raw queue length (<code>LLEN &gt; 1000</code>) instead of oldest-item age and completion latency.</strong> Raw queue depth depends completely on job speed and worker count: 1,000 lightweight 2 ms jobs drain in under 1 second (users feel nothing), while 3 stuck jobs sitting in a queue for 45 minutes mean your workers are dead or deadlocked (users are furious, yet <code>LLEN = 3</code> never fires!). Always make <strong>oldest-item age (Freshness Lag)</strong> and <strong>end-to-end completion SLI</strong> your primary queue indicators, and use queue depth only for capacity/autoscaling diagnostics.</p></div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>One-page SLI/SLO Spec per service in Git:</strong> Every Tier 0/1 service stores its SLI specification (which CUJs are covered, exact <code>valid_events</code> filters, status-code classification, and measurement vantage point) right beside the code so changes go through pull-request review — never silently edited in a Grafana panel.</li>
  <li><strong>Start small — 2 to 4 SLIs per CUJ:</strong> Following Google SRE’s rule of thumb, teams begin with Availability + Latency at the load balancer for synchronous journeys, add Freshness for cached/replicated reads, and add End-to-End Latency + DLQ Correctness for queues. Having 30 SLIs per service guarantees nobody reads any of them.</li>
  <li><strong>Normalize routes before aggregating:</strong> At the proxy/middleware layer, <code>/api/rooms/42/slots</code> is collapsed to <code>/api/rooms/:id/slots</code> so you can group cleanly by CUJ without blowing up metric cardinality (studied in detail in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-3-chi-phi-quan-sat">Lesson 9.3</a>).</li>
  <li><strong>Two-layer truth (Edge LB + External Synthetics, validated by RUM):</strong> Production SLOs and burn-rate alerts (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lesson 1.3</a>) run on Load Balancer / Edge metrics, while independent multi-region synthetic probes catch DNS/CDN blackouts and sampled Client RUM checks every quarter whether server-side numbers still match real user experience.</li>
  <li><strong>Protect personal data in SLI logs &amp; RUM:</strong> Because access logs and RUM beacons can capture client IP, <code>User-Agent</code>, and student/user IDs, log normalized <code>$uri</code>/<code>$route</code> (never <code>$request_uri</code> or query strings with tokens/emails), mask or hash IPs, set finite log retention TTLs, and collect only minimal fields in RUM beacons (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3</a> and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs A–Z 16.3</a>; in Vietnam, look up <strong>Law 91/2025/QH15</strong> and <strong>Decree 356/2025/ND-CP</strong>).</li>
  <li><strong>Post-incident SLI audit:</strong> Whenever users report an outage that did <em>not</em> turn any SLI red, the postmortem requires a mandatory action item: “Fix the SLI blind spot” (for example, adding slow <code>499</code>s, adding a Freshness metric, or adding a synthetic check for 404 routes).</li>
</ul>

<h3>🧯 If it breaks during peak hours</h3>
<p><strong>Scenario:</strong> It is <strong>08:04</strong> on LabFlow semester registration day. Students flood the campus group chat saying “I booked a room 10 minutes ago and still haven’t received my QR confirmation email, and the room page keeps showing already-taken seats as available!” Meanwhile, your Express HTTP dashboard still proudly shows <strong>99.95% Availability</strong> and <strong>p95 = 45 ms</strong>.</p>
<ol>
  <li><strong>Trust user reports over app-server HTTP greens:</strong> Immediately switch from Express logs to <strong>Edge/nginx access logs</strong> and <strong>Redis queue telemetry</strong> — app-server HTTP 200/202 is blind to proxy timeouts, stale cache reads, and stalled workers.</li>
  <li><strong>Check the two hidden dimensions first (Freshness &amp; Queue Lag):</strong> Inspect Redis queue length plus the <strong>oldest waiting job’s timestamp</strong> (<code>LINDEX labflow:email_queue -1</code>) and DLQ length (<code>LLEN labflow:email_dlq</code>), and check read-replica lag or cache TTL on <code>GET /api/rooms</code>.</li>
  <li><strong>Stop the bleeding on stale room seats (without killing writes):</strong> Prioritize invalidating/updating the room’s cache key immediately on booking commit or shortening cache TTL to a few seconds while throttling heavy Tier 2 report queries. <strong>Do not blindly route all <code>GET /api/rooms</code> reads to the primary during peak registration</strong> — read spikes can overwhelm the primary and crash <code>POST /api/bookings</code> writes; only route reads to the primary after verifying primary CPU/connection headroom, with strict rate limiting and an instant rollback switch.</li>
  <li><strong>Unblock the background queue safely:</strong> If workers are stuck on slow SMTP or poison jobs, scale worker concurrency within your email provider’s rate limit, isolate poison payloads into the DLQ with an alert instead of infinite retry loops, and pause non-urgent batch jobs (like daily digests) so confirmation emails drain first.</li>
  <li><strong>Close the blind spot after the rush:</strong> Add the missing Freshness SLI for <code>GET /api/rooms</code> and Oldest-Job Age + End-to-End Completion SLI for the email queue into your SLO spec so next semester’s alert fires within minutes instead of learning from students on chat.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] “Our Express backend logs show 99.98% HTTP 200 OK, yet users keep saying the site is down. How is that possible?”</strong><br>
    <em>Sample answer:</em> App-server logs sit farthest from the user and only see requests that actually reach the Node process. If DNS fails, Cloudflare/WAF returns <code>5xx</code>/<code>524</code>, nginx returns <code>502</code>/<code>504</code>, or users get tired of waiting and close the tab (<code>499</code>), Express either never sees the request or finishes later and logs a phantom <code>200</code>. You need to measure at the load balancer/edge, plus external synthetic probes and client RUM.<br>
    <em>Follow-up “why?”:</em> “Why not drop server-side SLIs completely and only alert on Client RUM?” — Client RUM mixes your failures with users’ bad 4G/Wi-Fi, gets blocked by ad-blockers, and public RUM endpoints can be spoofed by attackers; LB metrics + external probes are cleaner for paging, while RUM validates end-to-end UX.<br>
    <em>Common mistake:</em> Blaming “browser cache” without mentioning DNS, CDN/edge errors, proxy timeouts, or <code>499</code> aborts.</li>
  <li><strong>[Junior / 1–2 years] “When calculating an API Availability SLI from nginx logs, how do you handle <code>/healthz</code>, HTTP <code>401</code>/<code>404</code>, and nginx <code>499</code>?”</strong><br>
    <em>Sample answer:</em> First exclude <code>/healthz</code>, <code>/metrics</code>, and vulnerability scanner paths from <code>valid_events</code> so they do not dilute real user volume. Legitimate user <code>401</code>/<code>400</code>/<code>409</code> are valid server responses (not server failures), though you still monitor 4xx spikes and run synthetic smoke tests to catch broken-deploy <code>404</code>s. For <code>499</code> (client closed connection), count slow <code>499</code>s (where <code>request_time &gt; latency threshold</code>) as failures because the user gave up on a slow server.<br>
    <em>Follow-up “why?”:</em> “What if a bug causes every user to get HTTP <code>400</code> after a deploy?” — Availability on pure non-5xx alone won’t catch it, which is why you run post-deploy synthetic journeys asserting <code>200</code> and monitor sudden 4xx-ratio anomalies.<br>
    <em>Common mistake:</em> Putting all <code>4xx</code> into “bad” (which lets one user typing wrong passwords burn your SLO) or ignoring <code>499</code> entirely.</li>
  <li><strong>[Mid / 2–3 years] “Why do SRE teams measure latency SLIs as ‘% of requests under 300 ms’ instead of ‘average p99 under 300 ms across 10-minute windows’?”</strong><br>
    <em>Sample answer:</em> Percentiles are non-additive: averaging six 10-minute p99s (or ten pod p99s) gives a mathematically meaningless number that hides peak-hour spikes (as Demo 3 showed, turning a real 1500 ms p99 into a fake 514.7 ms average). Counting requests under a threshold (<code>good_fast / valid</code>) uses additive raw integers that sum accurately across servers, regions, and 30-day rolling windows, and fits cleanly into error-budget math.<br>
    <em>Follow-up “why?”:</em> “How do you pick the threshold 300 ms in the first place?” — From user-experience expectations and historical latency distribution (not guessing): inspect where users start abandoning or retrying, then set a bucket boundary there.<br>
    <em>Common mistake:</em> Saying “p99 is too expensive to compute” without explaining non-additivity across uneven traffic windows.</li>
  <li><strong>[Senior / 3+ years] “We moved invoice PDF generation and email confirmation behind an async queue returning HTTP <code>202</code>. What SLIs do you put on this journey, and why is queue depth alone dangerous?”</strong><br>
    <em>Sample answer:</em> HTTP <code>202</code> only measures the enqueue door. Put three pipeline SLIs on the journey: (1) End-to-End Completion Latency SLI (<code>% of valid jobs finished within T</code> from <code>enqueuedAt</code> to final delivery), (2) Freshness / Oldest-Item Age (<code>now - oldest_waiting_job.enqueuedAt</code>), and (3) Correctness / DLQ SLI (<code>completed_ok / valid_enqueued</code>, plus lease-timeout tracking for stalled workers). Raw queue depth alone misleads because 1,000 tiny 2 ms jobs clear in seconds while 3 deadlocked jobs stay stuck for hours without tripping a depth threshold.<br>
    <em>Follow-up “why?”:</em> “Should poison messages with invalid payloads count against the queue’s error budget?” — Validate schema synchronously at the API edge (returning <code>400</code>) so client mistakes never enter the queue; if a valid-looking job still crashes workers due to a backend bug, that <em>does</em> count against your Correctness SLI.<br>
    <em>Common mistake:</em> Measuring only worker CPU or <code>LLEN</code> and calling HTTP <code>202</code> the availability SLI.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>BOOKING_LAT_MS=250 FRESHNESS_MAX_SEC=60 node chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs</code>. How does tightening the booking latency threshold to <code>250 ms</code> change the Booking Latency verdict, and why does loosening Freshness to <code>&lt;= 60s</code> make <code>GET /api/rooms</code> pass while still leaving stale room views?</li>
  <li>Run <code>PROXY_TIMEOUT_MS=250 node chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs</code>. Compare Client Availability SLI and Client Latency SLI against the default run (<code>PROXY_TIMEOUT_MS=120</code>). Explain why raising the proxy timeout improved Availability from <code>72.00%</code> to <code>80.00%</code> yet left Latency SLI completely unchanged at <code>72.00%</code>.</li>
  <li>Run <code>BOOKING_LAT_MS=200 COUNT_499_AS_BAD=0 node chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs</code>. By how many percentage points does ignoring nginx <code>499</code> artificially inflate Booking Availability, and what happens to Booking Latency SLI when the threshold tightens from <code>300 ms</code> to <code>200 ms</code>?</li>
  <li>Run <code>PHASE_B_WORKERS=3 JOB_SLO_MS=450 node chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs</code> (requires <code>cong-cu/redis-tam.mjs</code> from Lesson 0.1). Why does Phase B now hit <code>100.00%</code> Correctness yet still fail the queue Latency and Max Lag SLOs? Find the minimum <code>PHASE_B_WORKERS</code> where all three queue SLIs pass.</li>
</ol>
<p><strong>Done when:</strong> You have real terminal output for all 4 commands matching these verified checkpoints: (1) Booking Lat drops to <strong>97.89%</strong> (<code>TRUOT LAT</code>) while Freshness climbs to <strong>99.00%</strong> (<code>94,050/95,000</code>, leaving <strong>950</strong> stale views &gt; 60s); (2) with <code>PROXY_TIMEOUT_MS=250</code>, the 8 <code>504</code> timeouts disappear so Client Avail climbs to <strong>80.00%</strong> and phantom App 200s drop from 14 to <strong>6</strong> (only the <code>499</code>s remain), while Client Lat stays at <strong>72.00%</strong> because those 8 requests still took ~220 ms (&gt; 150 ms); (3) ignoring <code>499</code> inflates Booking Avail from <strong>96.50% → 97.92%</strong> (+1.42 pts illusion) and tightening to <code>200 ms</code> drops Booking Lat from <strong>87.75% → 63.33%</strong>; and (4) with <code>PHASE_B_WORKERS=3</code>, Correctness is <strong>100.00%</strong> (0 DLQ) but Completion Lat is only <strong>~58.33%</strong> and Max Lag exceeds <strong>~600 ms</strong> (&gt; 350 ms) — raising to <code>PHASE_B_WORKERS=6</code> passes all three queue SLIs.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CUJ (Critical User Journey)</span><span class="v">An end-to-end user workflow that matters to the business (e.g., logging in, booking a lab seat), used as the unit for choosing SLIs instead of internal component names.</span></div>
  <div class="kv"><span class="k">SLI Specification vs. Implementation</span><span class="v">The specification states what good service means to users; the implementation defines the exact log/metric source, valid-event filter, and measurement vantage point.</span></div>
  <div class="kv"><span class="k">Valid Events</span><span class="v">The denominator of an SLI: real user-journey events after excluding internal health checks, metrics scrapes, and bot vulnerability scanners.</span></div>
  <div class="kv"><span class="k">Freshness SLI</span><span class="v">The proportion of reads or pipeline outputs whose underlying data is newer than a defined maximum age (catching stale caches and lagging read replicas).</span></div>
  <div class="kv"><span class="k">RUM (Real User Monitoring)</span><span class="v">Telemetry collected directly from real users’ browsers or mobile apps, capturing network/DNS/rendering experience closest to the user.</span></div>
  <div class="kv"><span class="k">Synthetic Probing</span><span class="v">Automated external checks running scripted requests from outside networks on a fixed schedule to detect DNS/CDN/route outages even with zero live traffic.</span></div>
  <div class="kv"><span class="k">HTTP 499 (Client Closed Request)</span><span class="v">An nginx status code logged when the client disconnects before the server responds — often a symptom of unacceptable server latency.</span></div>
  <div class="kv"><span class="k">Oldest-Item Age (Queue Lag)</span><span class="v">How long the oldest unprocessed job has been waiting in a queue; a far more reliable freshness indicator than raw queue depth alone.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Define every SLI per Critical User Journey as an additive ratio — <code>Good events / Valid events</code> — choosing from the SLI menu (Availability, Latency below threshold, Freshness, Correctness, Durability/Coverage) rather than one vague global metric.</li>
  <li>Availability and Latency alone go blind to stale data: Demo 1 showed <code>GET /api/rooms</code> at 99.99% Availability and 99.80% Latency while Freshness failed at 87.00% (12,350 stale seat views).</li>
  <li>Measure as close to users as practical: Demo 2 proved on live <code>127.0.0.1</code> sockets that App logs claimed 97.73% while real users got 72.00% (missing edge <code>502</code>, unreachable-edge failures, and logging phantom <code>200</code>s on <code>504</code>/<code>499</code>). Pair Load Balancer SLIs with external Synthetic Probes and validate with Client RUM.</li>
  <li>When computing SLIs from access logs, strictly exclude <code>/healthz</code>, <code>/metrics</code>, and scanner bots from <code>valid_events</code>, classify user <code>4xx</code> vs. slow <code>499</code> honestly, and always aggregate by summing raw event counts — never averaging per-window percentages or p99s.</li>
  <li>For background jobs and queues, HTTP <code>202 Accepted</code> measures only the ticket dispenser: Demo 4 on live Redis 8.2.2 showed 100.00% HTTP 202 hiding 17.50% completion latency, 2,181.8 ms lag, and 10% DLQ loss; measure Oldest-Item Age, End-to-End Completion Latency, and DLQ Correctness instead.</li>
  <li>Guard SLIs against attackers too: exclude bot 4xx/429 noise from valid events and never page or auto-rollback solely on unauthenticated public RUM beacons.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Service Level Objectives (Chapter 4)</span><span class="lc-sub">Foundational reference on choosing user-centric SLIs, avoiding average latency traps, and standardizing SLI definitions.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">The Site Reliability Workbook — Implementing SLOs &amp; SLI Menu</span><span class="lc-sub">Detailed guide separating SLI specification from implementation, covering request-driven, freshness, and pipeline/queue SLIs.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Best practices for monitoring workload health from edge to backend and combining synthetic canaries with telemetry.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — More details about the October 4, 2021 outage</span><span class="lc-sub">Official postmortem showing how DNS/BGP withdrawal dropped user-facing availability to 0% even while internal servers stayed up.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Cloudflare outage on November 18, 2025</span><span class="lc-sub">Official outage report illustrating edge-layer 5xx failures that origin-server error SLIs never see (origins only see an abnormal traffic drop).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis Lists and Streams commands (<code>LPUSH</code>, <code>RPOP</code>, <code>LINDEX</code>, <code>LLEN</code>) used to build and inspect live queues.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · SLI &amp; Đo lường từ góc nhìn người dùng</span>
<h2>Chọn SLI theo hành trình người dùng — và đo ngay tại chỗ người dùng đang đứng</h2>
<p class="lead">Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a> bạn đã thấy 99,9% và 99,99% đòi hỏi gì về số phút, nhân sự trực và tiền bạc. Nhưng một mục tiêu SLO (Service Level Objective — mục tiêu mức dịch vụ) sẽ hoàn toàn vô nghĩa nếu thước đo bên dưới nó — tức <strong>SLI (Service Level Indicator — chỉ báo mức dịch vụ)</strong> — đo nhầm thứ hoặc đứng nhầm chỗ. Trong bài này bạn sẽ chọn đúng SLI từ thực đơn chuẩn (tỉ lệ request tốt, độ trễ dưới ngưỡng, độ tươi dữ liệu, độ đúng) cho từng hành trình của <strong>LabFlow</strong>, chứng minh trên proxy chạy thật ở <code>127.0.0.1</code> vì sao log trong app xanh 97,73% trong khi người dùng chỉ nhận được 72,00%, tự tính SLI sạch từ access log có cấu trúc mà không dính bẫy pha loãng bởi <code>/healthz</code> hay bẫy trung bình cửa sổ, và đo SLI hàng đợi chạy nền trên <strong>Redis 8.2.2</strong> thật nơi HTTP <code>202 Accepted</code> luôn xanh 100% dù công việc bên dưới đang tắc nghẽn và chết hàng loạt.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5 — Tính sẵn sàng trong hợp đồng (1/2)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3 — SLO, ngân sách lỗi, tốc độ đốt</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Log từ A–Z 10.2 — Đọc access và error log của nginx</a>: định nghĩa cơ bản SLI/SLO/SLA, script dò <code>/v2/labs</code> đơn giản, câu PromQL bỏ <code>/health</code> và hai trường <code>request_time</code> so với <code>upstream_response_time</code> của nginx. Bài này <strong>không</strong> giảng lại phần nền đó mà đi sâu vào <strong>đo lường vận hành ở quy mô lớn</strong>: thiết kế SLI theo từng hành trình (gồm cả độ tươi dữ liệu và hàng đợi), bóc trần điểm mù của 4 vị trí đo trên socket thật, tránh các bẫy toán học khi tính từ access log, và đo pipeline bất đồng bộ nơi mã HTTP bị mù.</p></div>

<h3>1. Thực đơn SLI theo hành trình người dùng: request tốt, độ trễ dưới ngưỡng, độ tươi dữ liệu và độ đúng</h3>
<p>Hãy hình dung bạn quản lý một phòng khám đông bệnh nhân. Nếu bạn chỉ đo “bếp căng-tin nóng bao nhiêu độ” hay “sảnh có bao nhiêu ghế”, hai con số đó có thể xanh 100% trong khi bệnh nhân ngồi chờ 3 tiếng phát cáu. Thứ bệnh nhân quan tâm là <strong>hành trình của họ</strong>: đăng ký ở quầy, gặp bác sĩ trong vòng 20 phút, và nhận kết quả xét nghiệm chính xác trước giờ đóng cửa. Vận hành phần mềm cũng y hệt vậy. CPU 45% hay RAM 60% chỉ là <em>chỉ số tài nguyên</em> (bạn sẽ ghép chúng vào bảng chuẩn ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">Bài 9.1</a>); chúng <strong>không phải</strong> là SLI. Một SLI luôn trả lời trực diện trải nghiệm của người dùng bằng một tỉ lệ gọn gàng:</p>

<div class="callout ok"><p><strong>Công thức SLI phổ quát (Google SRE Workbook):</strong> <code>SLI = (Số sự kiện tốt / Số sự kiện hợp lệ) × 100%</code> (<em>Good events / Valid events</em>). Giá trị luôn nằm trong đoạn từ 0% đến 100%. Đừng bao giờ lấy giá trị trung bình tuỳ tiện (như “độ trễ trung bình = 120 ms”) làm SLO — trung bình giấu nhẹm phần đuôi chậm kinh khủng và không thể cộng gộp chính xác giữa nhiều máy chủ hay nhiều khung giờ.</p></div>

<p>Trong cuốn <em>The Site Reliability Workbook</em> (2018) của Google, mọi SLI trên production đều tách rõ làm hai lớp để đội sản phẩm và đội kỹ thuật không cãi nhau lệch sóng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · CUJ</span><span class="lz-t">Chọn Hành trình người dùng quan trọng</span><span class="lz-d">Chọn một hành trình người dùng thật sự làm (<strong>CUJ — Critical User Journey</strong>, ví dụ sinh viên LabFlow đặt phòng lab lúc 08:00), không chọn theo tên microservice nội bộ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Đặc tả</span><span class="lz-t">Viết đặc tả SLI (SLI Specification)</span><span class="lz-d">Mô tả kết quả bằng lời đời thường, chưa dính tới công cụ: “tỉ lệ yêu cầu đặt phòng hợp lệ hoàn tất không lỗi máy chủ trong &lt;= 300 ms”.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Triển khai</span><span class="lz-t">Chọn cách đo cụ thể (SLI Implementation)</span><span class="lz-d">Chốt nguồn dữ liệu và bộ lọc: “đọc access log JSON của nginx trên <code>POST /api/bookings</code>, loại probe nội bộ và bot quét; tốt = không 5xx/499 chậm và <code>request_time_ms &lt;= 300</code>”.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Kiểm chứng</span><span class="lz-t">Đối chiếu với nỗi đau thật</span><span class="lz-d">Tự hỏi: sáng mai sinh viên kêu trời trên Facebook/Zalo thì con số SLI này có tụt đỏ rõ ràng không? Nếu không, bạn đã chọn sai chỉ báo hoặc đứng sai chỗ đo.</span></div>
</div>

<p>Mỗi loại hành trình hỏng theo một kiểu khác nhau. API đặt phòng đồng bộ làm người dùng đau khi trả <code>502</code> hoặc quay vòng tròn 4 giây; trang xem lịch phòng dùng bộ đệm (cache) làm người dùng bực ngay cả khi trả <code>200 OK</code> trong 8 ms nếu nó hiển thị ghế trống từ hôm qua; hàng đợi gửi email làm sinh viên lỡ giờ thực hành khi email chứa mã QR tới chậm 2 tiếng. Dùng <strong>Thực đơn SLI (SLI Menu)</strong> dưới đây để chọn đúng thước đo cho từng loại việc:</p>

<table>
  <thead>
    <tr>
      <th>Loại hành trình / công việc</th>
      <th>Các SLI chính nên chọn</th>
      <th>Ví dụ trên LabFlow</th>
      <th>Chuyện gì xảy ra nếu bỏ sót</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>API Yêu cầu–Phản hồi</strong> (đăng nhập, đặt phòng, thanh toán)</td>
      <td><strong>Độ sẵn sàng (Availability)</strong> (tỉ lệ không lỗi) + <strong>Độ trễ (Latency)</strong> (% nhanh hơn ngưỡng <em>T</em>)</td>
      <td><code>POST /api/login</code> (&lt;= 500 ms), <code>POST /api/bookings</code> (&lt;= 300 ms)</td>
      <td>Chỉ đo sẵn sàng sẽ khiến trang quay vòng tròn 12 giây vẫn trông “sống 100%”.</td>
    </tr>
    <tr>
      <td><strong>Đọc qua Cache / Bản sao đọc</strong> (lịch phòng, danh mục, số dư)</td>
      <td>Availability + Latency + <strong>Độ tươi dữ liệu (Freshness)</strong> (% lượt đọc có tuổi dữ liệu &lt;= <em>maxAge</em>)</td>
      <td><code>GET /api/rooms</code> đọc lịch trống từ Redis cache hoặc read-replica đang trễ</td>
      <td>Cache/replica trả <code>200 OK</code> trong 8 ms nhưng dữ liệu cũ 90 giây → sinh viên thấy ghế trống ảo, bấm đặt ăn ngay lỗi <code>409 Conflict</code>.</td>
    </tr>
    <tr>
      <td><strong>Lưu trữ / Cơ sở dữ liệu</strong></td>
      <td>Availability + Latency + <strong>Độ bền dữ liệu (Durability)</strong> (bản ghi đã commit vẫn đọc lại được sau đó)</td>
      <td>Đơn đặt phòng và phiếu mượn thiết bị đã ghi xuống PostgreSQL</td>
      <td>Ghi nhanh nhưng sập nguồn hoặc failover sai làm bốc hơi dữ liệu → mất lòng tin vĩnh viễn.</td>
    </tr>
    <tr>
      <td><strong>Pipeline dữ liệu / Hàng đợi chạy nền</strong> (email, xuất file, cảm biến IoT)</td>
      <td><strong>Độ tươi / Độ trễ đầu–cuối (End-to-End Completion Latency)</strong> + <strong>Độ đúng (Correctness)</strong> (không rơi vào DLQ) + <strong>Độ phủ (Coverage)</strong> (% bản ghi xử lý đủ)</td>
      <td>Hàng đợi gửi email xác nhận đặt phòng; pipeline thu thập cảm biến IoT phòng lab</td>
      <td>HTTP <code>202 Accepted</code> xanh 100% trong 2 ms trong khi worker tắc 3 tiếng hoặc ném hết việc vào hàng đợi chết (DLQ).</td>
    </tr>
  </tbody>
</table>

<h4>Chạy thử từng bước — Demo 1: bảng SLI theo hành trình và điểm mù Độ tươi dữ liệu (Freshness)</h4>
<p>Trong bảng dưới đây, mỗi hành trình được phân loại theo <strong>mức độ quan trọng (Tier / Tầng)</strong>: <strong>Tier 0 (Tầng 0)</strong> là hành trình lõi — mất là mất tiền, mất dữ liệu hoặc mất uy tín ngay (đăng nhập, đặt phòng); <strong>Tier 1 (Tầng 1)</strong> là hành trình quan trọng nhưng chịu được vài phút chậm hoặc suy giảm nhẹ (xem lịch phòng, gửi email xác nhận); <strong>Tier 2 (Tầng 2)</strong> là tính năng phụ hoặc phân tích nền (cảm biến IoT, báo cáo thống kê).</p>
<p>Lưu tệp <code>chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs</code> và chạy bằng Node 22+ (không cần cài gói ngoài). Chương trình chấm một tập dữ liệu mẫu 24 giờ giả lập cho 5 hành trình của LabFlow và vạch trần cách <code>GET /api/rooms</code> đậu cả Availability (99,99%) lẫn Latency (99,80%) nhưng vẫn <strong>trượt thảm hại ở Độ tươi dữ liệu (Freshness)</strong>:</p>

<pre><code class="language-javascript">// chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs
// Dinh nghia SLI theo hanh trinh nguoi dung (CUJ) cho LabFlow:
// Availability (kha dung), Latency (do tre duoi nguong), Freshness (do tuoi du lieu),
// va Correctness (do dung) — kem minh hoa bay "Availability 100% nhung du lieu cu".
// Chay bang Node 22+ (khong can cai goi ngoai):
//   node chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs
// Thu doi nguong bang bien moi truong:
//   BOOKING_LAT_MS=250 FRESHNESS_MAX_SEC=15 node chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs

const BOOKING_LAT_MS = Number(process.env.BOOKING_LAT_MS ?? 300);
const FRESHNESS_MAX_SEC = Number(process.env.FRESHNESS_MAX_SEC ?? 10);

// Tap du lieu mau 24 gio gia lap cho 5 hanh trinh cua LabFlow (khong phai so lieu thuc dia).
const journeys = [
  {
    tier: 'Tier 0',
    cuj: 'Dang nhap (POST /api/login)',
    sloAvail: 99.9,
    sloLat: 99.0,
    latThresholdMs: 500,
    validRequests: 42000,
    goodAvail: 41975,       // khong 5xx (401 sai mat khau khong tinh loi server)
    goodLat: 41706,         // hoan tat &lt;= 500 ms
    note: '401/400 do nguoi dung nhap sai van tinh la response hop le cua server',
  },
  {
    tier: 'Tier 0',
    cuj: 'Dat phong lab (POST /api/bookings)',
    sloAvail: 99.9,
    sloLat: 99.0,
    latThresholdMs: BOOKING_LAT_MS,
    validRequests: 18500,
    goodAvail: 18486,
    // Gia lap phan bo do tre: khi siet nguong &lt; 300ms se co them request vuot nguong
    goodLat: BOOKING_LAT_MS &gt;= 300 ? 18352 : BOOKING_LAT_MS &gt;= 250 ? 18110 : 17600,
    note: 'Khong gom chung voi /healthz; 409 trung lich la nghiep vu dung',
  },
  {
    tier: 'Tier 1',
    cuj: 'Xem lich phong (GET /api/rooms)',
    sloAvail: 99.5,
    sloLat: 95.0,
    latThresholdMs: 400,
    validRequests: 95000,
    goodAvail: 94990,       // 99.99% kha dung — trong cuc xanh!
    goodLat: 94810,         // 99.80% nhanh — trong cuc xanh!
    freshness: {
      sloFresh: 99.0,
      maxAgeSec: FRESHNESS_MAX_SEC,
      // Phan bo do tuoi cache/replica trong 95.000 luot doc (so giay lech so voi primary)
      buckets: [
        { maxSec: 5, count: 68400 },
        { maxSec: 10, count: 14250 },
        { maxSec: 15, count: 6650 },
        { maxSec: 60, count: 4750 },
        { maxSec: 180, count: 950 },
      ],
    },
    note: 'Cache/read-replica tra 200 trong 8ms nhung de du lieu cu =&gt; SV thay phong trong ao',
  },
  {
    tier: 'Tier 1',
    cuj: 'Gui email xac nhan dat phong (Hang doi)',
    sloAvail: 99.5,
    sloLat: 99.0,
    latThresholdMs: 60000,  // end-to-end &lt;= 60 giay tu luc enqueue toi khi SMTP nhan
    validRequests: 18486,
    goodAvail: 18430,       // thanh cong, khong roi vao DLQ
    goodLat: 18190,         // giao xong trong &lt;= 60 giay
    note: 'KHONG do bang HTTP 202 (chi mat 2ms); phai do thoi gian tu enqueue -&gt; xong',
  },
  {
    tier: 'Tier 2',
    cuj: 'Cam bien IoT phong lab (Pipeline)',
    sloAvail: 99.0,
    sloLat: 95.0,
    latThresholdMs: 30000,  // du lieu cam bien xuat hien tren dashboard &lt;= 30s
    validRequests: 120000,
    goodAvail: 119640,      // coverage: 99.7% goi tin duoc ghi day du
    goodLat: 117960,
    note: 'Uu tien Freshness (do tuoi) va Coverage (do phu) hon la 200 OK tung goi',
  },
];

function pct(good, valid) {
  return (good / valid) * 100;
}

console.log('=== BANG SLI THEO HANH TRINH NGUOI DUNG (CUJ) — LABFLOW (DU LIEU MAU 24H) ===');
console.log(&#96;Tham so hien tai: BOOKING_LAT_MS=&#36;{BOOKING_LAT_MS}ms | FRESHNESS_MAX_SEC=&#36;{FRESHNESS_MAX_SEC}s&#92;n&#96;);
console.log(
  'Tang   | Hanh trinh (CUJ)                         | Avail SLI / SLO    | Lat SLI (&lt;nguong) / SLO   | Ket luan'
);
console.log('-'.repeat(114));

for (const j of journeys) {
  const avail = pct(j.goodAvail, j.validRequests);
  const lat = pct(j.goodLat, j.validRequests);
  const passAvail = avail &gt;= j.sloAvail;
  const passLat = lat &gt;= j.sloLat;
  const status = passAvail &amp;&amp; passLat ? 'DAT' : !passAvail &amp;&amp; !passLat ? 'TRUOT CA 2' : !passAvail ? 'TRUOT AVAIL' : 'TRUOT LAT';

  console.log(
    &#96;&#36;{j.tier.padEnd(6)} | &#36;{j.cuj.padEnd(40)} | &#96; +
    &#96;&#36;{avail.toFixed(2)}% / &#36;{j.sloAvail.toFixed(1)}% (&#36;{passAvail ? 'OK' : 'NO'}) | &#96; +
    &#96;&#36;{lat.toFixed(2)}% (&lt;&#36;{String(j.latThresholdMs).padStart(5)}ms) / &#36;{j.sloLat.toFixed(1)}% | &#36;{status}&#96;
  );
}

// Kiem tra rieng chieu Freshness (do tuoi du lieu) cho GET /api/rooms
const rooms = journeys[2];
const freshCount = rooms.freshness.buckets
  .filter((b) =&gt; b.maxSec &lt;= rooms.freshness.maxAgeSec)
  .reduce((s, b) =&gt; s + b.count, 0);
const freshSli = pct(freshCount, rooms.validRequests);
const staleCount = rooms.validRequests - freshCount;

console.log('&#92;n=== BAY DO TUOI DU LIEU (FRESHNESS SLI) — GET /api/rooms ===');
console.log(&#96;Nguong tuoi du lieu chap nhan: &lt;= &#36;{rooms.freshness.maxAgeSec} giay | SLO Freshness: &#36;{rooms.freshness.sloFresh.toFixed(1)}%&#96;);
console.log(&#96;- Availability SLI : &#36;{pct(rooms.goodAvail, rooms.validRequests).toFixed(2)}% (XANH)&#96;);
console.log(&#96;- Latency SLI      : &#36;{pct(rooms.goodLat, rooms.validRequests).toFixed(2)}% (XANH)&#96;);
console.log(&#96;- Freshness SLI    : &#36;{freshSli.toFixed(2)}% (&#36;{freshCount.toLocaleString('en-US')}/&#36;{rooms.validRequests.toLocaleString('en-US')} luot &lt;= &#36;{rooms.freshness.maxAgeSec}s) =&gt; &#36;{freshSli &gt;= rooms.freshness.sloFresh ? 'DAT' : 'TRUOT SLO!'}&#96;);
console.log(&#96;- So luot SV nhin thay lich phong cu (&gt;&#36;{rooms.freshness.maxAgeSec}s): &#36;{staleCount.toLocaleString('en-US')} luot -&gt; bam dat la dinh 409!&#96;);</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định trên tập dữ liệu mẫu):</p>
<div class="out">=== BANG SLI THEO HANH TRINH NGUOI DUNG (CUJ) — LABFLOW (DU LIEU MAU 24H) ===
Tham so hien tai: BOOKING_LAT_MS=300ms | FRESHNESS_MAX_SEC=10s

Tang   | Hanh trinh (CUJ)                         | Avail SLI / SLO    | Lat SLI (&lt;nguong) / SLO   | Ket luan
------------------------------------------------------------------------------------------------------------------
Tier 0 | Dang nhap (POST /api/login)              | 99.94% / 99.9% (OK) | 99.30% (&lt;  500ms) / 99.0% | DAT
Tier 0 | Dat phong lab (POST /api/bookings)       | 99.92% / 99.9% (OK) | 99.20% (&lt;  300ms) / 99.0% | DAT
Tier 1 | Xem lich phong (GET /api/rooms)          | 99.99% / 99.5% (OK) | 99.80% (&lt;  400ms) / 95.0% | DAT
Tier 1 | Gui email xac nhan dat phong (Hang doi)  | 99.70% / 99.5% (OK) | 98.40% (&lt;60000ms) / 99.0% | TRUOT LAT
Tier 2 | Cam bien IoT phong lab (Pipeline)        | 99.70% / 99.0% (OK) | 98.30% (&lt;30000ms) / 95.0% | DAT

=== BAY DO TUOI DU LIEU (FRESHNESS SLI) — GET /api/rooms ===
Nguong tuoi du lieu chap nhan: &lt;= 10 giay | SLO Freshness: 99.0%
- Availability SLI : 99.99% (XANH)
- Latency SLI      : 99.80% (XANH)
- Freshness SLI    : 87.00% (82,650/95,000 luot &lt;= 10s) =&gt; TRUOT SLO!
- So luot SV nhin thay lich phong cu (&gt;10s): 12,350 luot -&gt; bam dat la dinh 409!</div>

<p>Hãy đọc kỹ phần dưới cùng. Trên <code>GET /api/rooms</code>, Availability đạt tới <strong>99,99%</strong> và Latency đạt <strong>99,80%</strong> — mọi bảng theo dõi HTTP kiểu cũ đều xanh mướt. Thế nhưng có tới <strong>12.350 lượt xem phòng</strong> nhận dữ liệu cũ hơn 10 giây (Freshness SLI tụt xuống <strong>87,00%</strong> so với SLO 99,0%). Sinh viên thấy ghế “còn trống” trong cache cũ, hí hửng bấm Đặt phòng rồi ăn nguyên lỗi <code>409 Conflict</code> — mà vì <code>409</code> là xung đột nghiệp vụ hợp lệ, nên SLI đặt phòng cũng… xanh luôn! Nếu không có Freshness SLI (theo dõi tuổi cache hoặc độ trễ bản sao đọc — thứ bạn sẽ đo trực tiếp trên PostgreSQL streaming replication ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Bài 5.1</a>), cả một mảng lỗi gây ức chế lớn sẽ hoàn toàn tàng hình.</p>

<p><strong>Ngoài đời thật lấy con số “tuổi dữ liệu” từ đâu?</strong> Demo 1 gán cứng phân bố tuổi để bạn tập trung vào phép tính, còn trên production bạn phải đo trực tiếp lúc đọc. Với <strong>cache</strong> (Redis/CDN), hãy lưu kèm trường <code>cachedAt</code> ngay trong giá trị cache khi ghi, rồi mỗi lần đọc log ra <code>data_age_ms = now - cachedAt</code>. Với <strong>bản sao đọc (read-replica) PostgreSQL</strong>, hãy xem cột <code>pg_stat_replication.replay_lag</code> trên máy chủ chính (primary), hoặc chạy <code>now() - pg_last_xact_replay_timestamp()</code> trên replica (lưu ý: công thức trên replica chỉ đúng khi vẫn có giao dịch ghi mới đổ vào — nếu primary rảnh 5 phút không ai ghi, đồng hồ đó báo cũ 5 phút dù replica không hề trễ). Sau đó, Freshness SLI chính là <code>% lượt đọc hợp lệ có tuổi dữ liệu &lt;= maxAge</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt duy nhất một SLI “HTTP không 5xx” chung cho cả ứng dụng rồi tưởng thế là xong.</strong> Gộp chung đăng nhập, đặt phòng, đọc cache và hàng đợi email vào một chỉ số HTTP tổng sẽ kéo theo ba hậu quả ngay lập tức: (1) cache cũ hay chậm vẫn trông khoẻ 100%, (2) lỗi ở hành trình Tầng 0 ít lưu lượng bị chìm nghỉm dưới hàng trăm nghìn lượt đọc Tầng 1, và (3) bạn không phân biệt được người dùng đang đau vì lỗi, vì lag, hay vì dữ liệu cũ. Hãy luôn chọn <strong>2–4 SLI cho mỗi Hành trình người dùng quan trọng (CUJ)</strong>, và không bao giờ đặt thêm chỉ số nếu đội không định hành động khi nó đỏ.</p></div>

<h3>2. Đo SLI ở chỗ người dùng đứng: App log, Load Balancer, Thăm dò tổng hợp (Synthetic) hay Client RUM?</h3>
<p>Hãy liên tưởng tới một sân bay: phòng bán vé bật điều hoà mát rượi 22 °C, trong khi hành khách đứng xếp hàng ở cổng lên máy bay lại đang phơi nắng 40 °C trước một cái máy quét vé bị hỏng. Nếu bạn chỉ treo duy nhất một chiếc nhiệt kế trong phòng điều hoà, bảng điều khiển sẽ báo “22 °C hoàn hảo” trong lúc hành khách la ó ngoài cổng. Chỉ đo SLI bên trong tiến trình Express hay Spring Boot chính là treo nhiệt kế trong phòng máy lạnh.</p>

<p>Giữa điện thoại người dùng và hàm xử lý Node.js của bạn có cả chuỗi tầng mạng: phân giải DNS, bắt tay TLS, lớp biên CDN/WAF (như Cloudflare), bộ cân bằng tải / reverse proxy (như nginx) và mạng nội bộ container. Càng lùi sâu vào trong, bạn càng sinh thêm <strong>điểm mù (blind spot)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">4. Client-Side RUM</span><span class="lz-v"><strong>Gần người dùng nhất</strong> (<em>Real User Monitoring</em> — đo ngay trên trình duyệt/app bằng bộ bọc <code>fetch</code> + Performance API). Thấy lỗi DNS, TLS, rớt mạng ISP, CDN 5xx, tải chậm và giật JS. Đánh đổi: lẫn nhiễu mạng 4G/Wi-Fi yếu của khách, trình chặn quảng cáo chặn gói tin đo, và endpoint công khai có thể bị kẻ xấu gửi dữ liệu giả.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Thăm dò tổng hợp (Synthetic)</span><span class="lz-v"><strong>Người dùng robot từ bên ngoài</strong> (chạy định kỳ mỗi 15–60 giây từ các vùng mạng ngoài). Bắt ngay sự cố DNS/BGP/CDN toàn cục hoặc route 404 kể cả lúc 3 giờ sáng không có khách thật. Đánh đổi: chỉ đi qua vài kịch bản định sẵn, dễ bỏ lọt đường chạy chậm gắn với dữ liệu thật hoặc gai lỗi giữa hai nhịp dò.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Load Balancer / Edge</span><span class="lz-v"><strong>Nguồn SLI chính tốt nhất phía server</strong> (nginx, Envoy, ALB, log Cloudflare). Thấy sạch <code>502</code>/<code>504</code> do backend chết hay chậm, thấy <code>499</code> khi khách bỏ đi, thấy thời gian chờ hàng đợi trước khi Node kịp nhận. Điểm mù: lỗi DNS/ISP xảy ra trước khi gói tin chạm được vào tầng biên.</span></div>
  <div class="lz-layer"><span class="lz-k">1. App Server Logs</span><span class="lz-v"><strong>Xa người dùng nhất</strong> (middleware Express/Spring Boot). Tiện gắn ngữ cảnh nghiệp vụ (gói cước, loại CUJ), nhưng mù hoàn toàn khi container sập, nginx báo <code>502</code>, Cloudflare cắt 524, hay DNS biến mất khỏi Internet.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Vị trí đo</th>
      <th>Bắt được sập DNS / CDN / Edge?</th>
      <th>Bắt được LB 502 / 504 &amp; khách huỷ 499?</th>
      <th>Thấy đủ sự đa dạng của người dùng thật?</th>
      <th>Vai trò vận hành thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Log/metric trong App server</strong></td>
      <td>Không</td>
      <td>Không (hay ghi khống <code>200</code>!)</td>
      <td>Chỉ request lọt được vào App</td>
      <td>Gỡ lỗi &amp; mổ xẻ nội bộ; <em>không bao giờ</em> dùng làm SLI sẵn sàng duy nhất</td>
    </tr>
    <tr>
      <td><strong>Load balancer / reverse proxy</strong></td>
      <td>Chỉ ở đúng tầng của nó</td>
      <td><strong>Có</strong></td>
      <td><strong>Có</strong> (100% lưu lượng chạm được vào proxy)</td>
      <td><strong>Nguồn SLI chính</strong> cho cảnh báo và chấm ngân sách lỗi</td>
    </tr>
    <tr>
      <td><strong>Thăm dò tổng hợp (Synthetic)</strong></td>
      <td><strong>Có</strong> (gọi từ mạng ngoài)</td>
      <td>502/504: <strong>có</strong> (trên đường dò); 499 của khách thật: <strong>không</strong></td>
      <td>Không (chỉ chạy kịch bản cố định)</td>
      <td>Cảnh báo sập toàn cục lúc vắng khách + cửa kiểm khói sau deploy</td>
    </tr>
    <tr>
      <td><strong>Client-side RUM</strong></td>
      <td>Một phần (nếu beacon gửi bù được)</td>
      <td><strong>Có</strong></td>
      <td><strong>Có</strong> (thiết bị &amp; mạng thật)</td>
      <td>Đối chiếu sự thật cuối cùng về cảm nhận UX &amp; độ trễ đầu cuối</td>
    </tr>
  </tbody>
</table>

<p>Hai sự cố công khai lớn chứng minh điểm mù này rõ đến rợn người:</p>
<ul>
  <li><strong>Meta/Facebook (04/10/2021)</strong> (nguồn: postmortem chính thức của Meta Engineering): một lệnh bảo trì cắt mất kết nối mạng xương sống khiến các máy chủ DNS tự rút quảng bá BGP. Bên trong trung tâm dữ liệu, máy chủ ứng dụng vẫn chạy — nhưng đứng ở chỗ người dùng trên toàn cầu thì độ sẵn sàng rơi thẳng về <strong>0%</strong> suốt khoảng sáu giờ (mổ xẻ sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Bài 12.1</a>).</li>
  <li><strong>Cloudflare (18/11/2025)</strong> (nguồn: blog chính thức của Cloudflare): tệp feature file của Bot Management bị gấp đôi vượt giới hạn 200 feature ở proxy lõi FL2 khiến lớp biên trả lỗi 5xx toàn cầu từ 11:20 UTC trước khi lưu lượng kịp chạm tới máy chủ gốc của khách hàng — và trang trạng thái cũng hỏng trùng hợp cùng lúc (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài 12.3</a>). SLI chỉ đo ở máy chủ gốc (origin) lúc đó không thấy 5xx của edge, chỉ thấy lưu lượng đổ vào tụt bất thường.</li>
</ul>

<div class="note-ct"><strong>Hai tình huống thật ngay trên <code>cuongthai.com</code> chứng minh vị trí đo quyết định tất cả:</strong> Thứ nhất, ngày <code>02/07/2026</code>, production chạy nhầm một bản build dựng dở thiếu mất route <code>/api/v1/gifs</code> nên trả <code>404</code>. Một SLI ngây thơ chỉ đếm “không 5xx” sẽ vẫn <strong>xanh 100%</strong> — đó là lý do <code>cuongthai.com</code> phải dựng thêm cửa kiểm khói tổng hợp (<strong>synthetic smoke-test</strong>) sau deploy gọi các route GET cốt lõi và coi bất kỳ <code>404</code> nào là deploy hỏng. Thứ hai, Cloudflare tự cắt các request chạy quá ~100–125 giây bằng mã <code>524</code>: người dùng thấy màn hình lỗi, còn Express trên VPS lát sau chạy xong vẫn thản nhiên ghi log <code>200 OK</code>! Chính điểm mù đó buộc các tác vụ AI chạy lâu trên <code>cuongthai.com</code> phải tách sang stream hoặc chạy nền.</div>

<h4>Chạy thử từng bước — Demo 2: thí nghiệm 3 tầng chạy thật trên <code>127.0.0.1</code> so sánh 4 vị trí đo</h4>
<p>Lưu tệp <code>chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs</code> và chạy bằng Node 22+. Script bật thật một <strong>App server</strong> (<code>127.0.0.1:19840</code>) đứng sau một <strong>Edge/LB Proxy</strong> (<code>127.0.0.1:19841</code>), bắn 100 request người dùng thật (trộn giữa request bình thường, request chậm bị proxy cắt <code>504</code> giống Cloudflare 524, request người dùng mất kiên nhẫn huỷ sớm sinh <code>499</code>, lỗi <code>502</code> tại tầng Edge, lỗi không kết nối được tới edge — mô phỏng bằng cổng đóng <code>19842</code> trả <code>ECONNREFUSED</code>, không phải DNS thật — và lỗi <code>500</code> thật trong App) kèm 20 lượt thăm dò tổng hợp từ ngoài, rồi in bảng so sánh SLI mà 4 điểm đo báo cáo cho <em>cùng một luồng lưu lượng</em>:</p>

<pre><code class="language-javascript">// chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs
// Mo phong 3 tang THAT tren 127.0.0.1 (cong 19840 App, 19841 Edge/LB Proxy):
// So sanh SLI do tai 4 diem quan sat cho CUNG MOT luu luong:
//   1. Log ben trong App server
//   2. Log tai Load Balancer / Edge Proxy
//   3. Tham do tong hop (Synthetic Prober tu ben ngoai)
//   4. Client-side RUM (tu phia nguoi dung)
// Chay bang Node 22+:
//   node chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs
// Thu doi nguong timeout cua proxy:
//   PROXY_TIMEOUT_MS=250 node chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs

import http from 'node:http';

const APP_PORT = 19840;
const PROXY_PORT = 19841;
const DEAD_EDGE_PORT = 19842; // Cong dong (ECONNREFUSED) mo phong khong ket noi duoc toi Edge (khong phai DNS that)
const PROXY_TIMEOUT_MS = Number(process.env.PROXY_TIMEOUT_MS ?? 120);
const LATENCY_SLO_MS = 150;

// Hen gio tu tat phong treo
const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: qua 15 giay, tu dong dung.');
  process.exit(1);
}, 15000);
guard.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

// Bo dem 4 diem do
const appStats = { total: 0, goodAvail: 0, goodLat: 0, codes: {} };
const lbStats = { total: 0, goodAvail: 0, goodLat: 0, codes: {} };
const clientStats = { total: 0, goodAvail: 0, goodLat: 0, outcomes: {} };
const probeStats = { total: 0, goodAvail: 0, goodLat: 0, outcomes: {} };

function bump(map, key) {
  map[key] = (map[key] ?? 0) + 1;
}

// 1. App Server (Express/Node gia lap)
const appServer = http.createServer((req, res) =&gt; {
  const t0 = performance.now();
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{APP_PORT}&#96;);
  const mode = u.searchParams.get('mode') ?? 'ok';

  const delayMs =
    mode === 'proxy_timeout' ? 220 : // cham hon PROXY_TIMEOUT_MS -&gt; Proxy cat 504 nhung App van xong 200!
    mode === 'client_abort' ? 180 :  // cham hon client timeout -&gt; Client huy (LB ghi 499), App van xong 200!
    mode === 'app_500' ? 15 :
    12;

  setTimeout(() =&gt; {
    const code = mode === 'app_500' ? 500 : 200;
    const dur = performance.now() - t0;
    // Loc bo synthetic probe khoi chi so luu luong nguoi dung that
    if (req.headers['x-synthetic-probe'] !== '1') {
      // App ghi log ngay ca khi socket da bi proxy/client dong som!
      appStats.total++;
      bump(appStats.codes, code);
      if (code &lt; 500) appStats.goodAvail++;
      if (code &lt; 500 &amp;&amp; dur &lt;= LATENCY_SLO_MS) appStats.goodLat++;
    }

    if (!res.writableEnded &amp;&amp; !res.destroyed) {
      res.writeHead(code, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: code === 200, mode }));
    }
  }, delayMs);
});

// 2. Edge / Load Balancer Proxy (tuong tu Cloudflare + nginx)
const proxyServer = http.createServer((req, res) =&gt; {
  const t0 = performance.now();
  const u = new URL(req.url, &#96;http://127.0.0.1:&#36;{PROXY_PORT}&#96;);
  const mode = u.searchParams.get('mode') ?? 'ok';
  const isProbe = req.headers['x-synthetic-probe'] === '1';

  // Mo phong loi tai tang Edge/WAF/CDN (vd Cloudflare 5xx hoac route khong ton tai o edge) -&gt; KHONG cham toi App
  if (mode === 'edge_502') {
    if (!isProbe) {
      lbStats.total++;
      bump(lbStats.codes, 502);
    }
    res.writeHead(502, { 'content-type': 'text/plain' });
    res.end('Bad Gateway at Edge');
    return;
  }

  let finished = false;
  let clientClosedEarly = false;

  const upReq = http.request(
    {
      hostname: '127.0.0.1',
      port: APP_PORT,
      path: req.url,
      method: req.method,
      headers: isProbe ? { 'x-synthetic-probe': '1' } : {},
    },
    (upRes) =&gt; {
      const chunks = [];
      upRes.on('data', (c) =&gt; chunks.push(c));
      upRes.on('end', () =&gt; {
        if (finished) return;
        finished = true;
        const dur = performance.now() - t0;
        if (!isProbe) {
          lbStats.total++;
          bump(lbStats.codes, upRes.statusCode);
          if (upRes.statusCode &lt; 500) lbStats.goodAvail++;
          if (upRes.statusCode &lt; 500 &amp;&amp; dur &lt;= LATENCY_SLO_MS) lbStats.goodLat++;
        }
        if (!res.writableEnded &amp;&amp; !res.destroyed) {
          res.writeHead(upRes.statusCode, { 'content-type': 'application/json' });
          res.end(Buffer.concat(chunks));
        }
      });
    }
  );

  // Proxy timeout (giong Cloudflare 524 / nginx proxy_read_timeout)
  upReq.setTimeout(PROXY_TIMEOUT_MS, () =&gt; {
    if (finished) return;
    finished = true;
    upReq.destroy();
    if (!isProbe) {
      lbStats.total++;
      bump(lbStats.codes, 504);
    }
    if (!res.writableEnded &amp;&amp; !res.destroyed) {
      res.writeHead(504, { 'content-type': 'text/plain' });
      res.end('Gateway Timeout at Edge/LB');
    }
  });

  upReq.on('error', () =&gt; {
    if (finished || clientClosedEarly) return;
    finished = true;
    if (!isProbe) {
      lbStats.total++;
      bump(lbStats.codes, 502);
    }
    if (!res.writableEnded &amp;&amp; !res.destroyed) {
      res.writeHead(502, { 'content-type': 'text/plain' });
      res.end('Upstream Error');
    }
  });

  // Client tu ngat ket noi som (nginx ghi ma 499!)
  req.on('close', () =&gt; {
    if (!res.writableEnded &amp;&amp; !finished) {
      finished = true;
      clientClosedEarly = true;
      upReq.destroy();
      if (!isProbe) {
        lbStats.total++;
        bump(lbStats.codes, 499);
      }
    }
  });

  upReq.end();
});

async function sendOne(port, pathStr, timeoutMs, statsObj, extraHeaders = {}) {
  const t0 = performance.now();
  const ac = new AbortController();
  const timer = setTimeout(() =&gt; ac.abort(), timeoutMs);
  try {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{pathStr}&#96;, { signal: ac.signal, headers: extraHeaders });
    await r.text();
    const dur = performance.now() - t0;
    statsObj.total++;
    bump(statsObj.outcomes, String(r.status));
    if (r.status &lt; 500) statsObj.goodAvail++;
    if (r.status &lt; 500 &amp;&amp; dur &lt;= LATENCY_SLO_MS) statsObj.goodLat++;
  } catch (err) {
    statsObj.total++;
    const tag = err.name === 'AbortError' ? 'CLIENT_TIMEOUT' : 'NET_CONN_FAIL';
    bump(statsObj.outcomes, tag);
  } finally {
    clearTimeout(timer);
  }
}

function listen(server, port) {
  return new Promise((resolve) =&gt; server.listen(port, '127.0.0.1', resolve));
}

try {
  await listen(appServer, APP_PORT);
  await listen(proxyServer, PROXY_PORT);

  // Kich ban 100 request nguoi dung that:
  // - 72 request binh thuong (ok)
  // - 8 request cham vuot proxy timeout (proxy tra 504, app van ghi 200)
  // - 6 request nguoi dung mat kien nhan huy som sau 65ms (LB ghi 499, app van ghi 200)
  // - 6 request chet tai tang Edge/CDN 502 (chua bao gio cham toi App)
  // - 6 request khong ket noi duoc toi Edge (cong dong 19842 - ECONNREFUSED, mo phong, khong phai DNS that; App va LB deu MU!)
  // - 2 request loi that ben trong App (500)
  const plan = [
    ...Array(72).fill({ port: PROXY_PORT, mode: 'ok', timeout: 500 }),
    ...Array(8).fill({ port: PROXY_PORT, mode: 'proxy_timeout', timeout: 500 }),
    ...Array(6).fill({ port: PROXY_PORT, mode: 'client_abort', timeout: 65 }),
    ...Array(6).fill({ port: PROXY_PORT, mode: 'edge_502', timeout: 500 }),
    ...Array(6).fill({ port: DEAD_EDGE_PORT, mode: 'edge_unreachable', timeout: 300 }),
    ...Array(2).fill({ port: PROXY_PORT, mode: 'app_500', timeout: 500 }),
  ];

  // Chay song song theo lo 10 request cho gon (tong thoi gian ~1.5 giay)
  for (let i = 0; i &lt; plan.length; i += 10) {
    const batch = plan.slice(i, i + 10);
    await Promise.all(
      batch.map((item) =&gt; sendOne(item.port, &#96;/api/bookings?mode=&#36;{item.mode}&#96;, item.timeout, clientStats))
    );
  }

  // Tham do tong hop (Synthetic Prober): 20 lan goi dinh ky GET /api/bookings tu ben ngoai
  // (18 lan cham duoc proxy binh thuong, 2 lan khong ket noi duoc toi edge; KHONG kich hoat nhanh cham cua user that)
  for (let i = 0; i &lt; 20; i++) {
    const port = i === 9 || i === 10 ? DEAD_EDGE_PORT : PROXY_PORT;
    await sendOne(port, '/api/bookings?mode=ok', 400, probeStats, { 'x-synthetic-probe': '1' });
    await sleep(15);
  }

  // Cho cac timer ben trong App hoan tat ghi log (mo phong App van chay not sau khi proxy/client da cat)
  await sleep(300);

  const fmt = (g, t) =&gt; &#96;&#36;{((g / t) * 100).toFixed(2)}% (&#36;{g}/&#36;{t})&#96;;

  console.log('=== SO SANH 4 DIEM DO SLI CHO CUNG MOT LUU LUONG (127.0.0.1) ===');
  console.log(&#96;Proxy timeout = &#36;{PROXY_TIMEOUT_MS}ms | Nguong Latency SLI = &lt;= &#36;{LATENCY_SLO_MS}ms&#92;n&#96;);
  console.log('Diem do                    | Tong mau | Avail SLI (khong loi) | Lat SLI (&lt;=150ms)  | Chi tiet ma/ket qua');
  console.log('-'.repeat(112));
  console.log(
    &#96;1. App server log (trong)  | &#36;{String(appStats.total).padStart(8)} | &#96; +
    &#96;&#36;{fmt(appStats.goodAvail, appStats.total).padEnd(21)} | &#96; +
    &#96;&#36;{fmt(appStats.goodLat, appStats.total).padEnd(18)} | &#36;{JSON.stringify(appStats.codes)}&#96;
  );
  console.log(
    &#96;2. Load Balancer / Edge    | &#36;{String(lbStats.total).padStart(8)} | &#96; +
    &#96;&#36;{fmt(lbStats.goodAvail, lbStats.total).padEnd(21)} | &#96; +
    &#96;&#36;{fmt(lbStats.goodLat, lbStats.total).padEnd(18)} | &#36;{JSON.stringify(lbStats.codes)}&#96;
  );
  console.log(
    &#96;3. Synthetic Prober (ngoai)| &#36;{String(probeStats.total).padStart(8)} | &#96; +
    &#96;&#36;{fmt(probeStats.goodAvail, probeStats.total).padEnd(21)} | &#96; +
    &#96;&#36;{fmt(probeStats.goodLat, probeStats.total).padEnd(18)} | &#36;{JSON.stringify(probeStats.outcomes)}&#96;
  );
  console.log(
    &#96;4. Client-side RUM (user)  | &#36;{String(clientStats.total).padStart(8)} | &#96; +
    &#96;&#36;{fmt(clientStats.goodAvail, clientStats.total).padEnd(21)} | &#96; +
    &#96;&#36;{fmt(clientStats.goodLat, clientStats.total).padEnd(18)} | &#36;{JSON.stringify(clientStats.outcomes)}&#96;
  );

  const appAvail = (appStats.goodAvail / appStats.total) * 100;
  const clientAvail = (clientStats.goodAvail / clientStats.total) * 100;
  const phantom200 = (appStats.codes[200] ?? 0) - (lbStats.codes[200] ?? 0);
  console.log(&#96;&#92;n=&gt; CHENH LECH GOC NHIN (App vs Client): &#36;{appAvail.toFixed(2)}% vs &#36;{clientAvail.toFixed(2)}% (lech &#36;{(appAvail - clientAvail).toFixed(2)} diem %!)&#96;);
  console.log(&#96;=&gt; App KHONG BAO GIO thay 6 loi edge_502 va 6 loi khong ket noi duoc toi edge, lai con tu ghi 200 cho &#36;{phantom200} request da bi cat o ngoai!&#96;);
} finally {
  appServer.close();
  proxyServer.close();
  clearTimeout(guard);
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, một lần chạy trên <code>127.0.0.1</code> — thời gian chính xác trên máy bạn có thể xê dịch nhẹ):</p>
<div class="out">=== SO SANH 4 DIEM DO SLI CHO CUNG MOT LUU LUONG (127.0.0.1) ===
Proxy timeout = 120ms | Nguong Latency SLI = &lt;= 150ms

Diem do                    | Tong mau | Avail SLI (khong loi) | Lat SLI (&lt;=150ms)  | Chi tiet ma/ket qua
----------------------------------------------------------------------------------------------------------------
1. App server log (trong)  |       88 | 97.73% (86/88)        | 81.82% (72/88)     | {"200":86,"500":2}
2. Load Balancer / Edge    |       94 | 76.60% (72/94)        | 76.60% (72/94)     | {"200":72,"499":6,"500":2,"502":6,"504":8}
3. Synthetic Prober (ngoai)|       20 | 90.00% (18/20)        | 90.00% (18/20)     | {"200":18,"NET_CONN_FAIL":2}
4. Client-side RUM (user)  |      100 | 72.00% (72/100)       | 72.00% (72/100)    | {"200":72,"500":2,"502":6,"504":8,"CLIENT_TIMEOUT":6,"NET_CONN_FAIL":6}

=&gt; CHENH LECH GOC NHIN (App vs Client): 97.73% vs 72.00% (lech 25.73 diem %!)
=&gt; App KHONG BAO GIO thay 6 loi edge_502 va 6 loi khong ket noi duoc toi edge, lai con tu ghi 200 cho 14 request da bi cat o ngoai!</div>

<p>Nhìn từng con số khớp nhau từng đơn vị: <code>88 (App) → 94 (LB) → 100 (Client)</code>. App server tự chấm mình <strong>97,73%</strong> trong khi người dùng thật chỉ nhận được <strong>72,00%</strong> — một ảo giác lệch tới <strong>25,73 điểm phần trăm</strong>! Sáu request chết ngay tại Edge (<code>502</code>), sáu request còn chưa chạm tới Edge (<code>NET_CONN_FAIL</code>), và 14 request chậm bị proxy cắt (<code>504</code>) hoặc bị khách bỏ giữa chừng (<code>499</code>) nhưng Express vẫn vô tư ghi <code>200 OK</code>. Trong khi đó, Synthetic Prober bắt được sự cố kết nối bên ngoài (<code>90,00%</code>) nhưng không thấy các nhánh chạy chậm của người dùng thật vì nó chỉ dò đường đẹp. Quy tắc vàng trong vận hành rất rõ: <strong>dùng log Load Balancer / Edge làm nguồn SLI chính, kẹp thêm Synthetic Probe từ ngoài để bắt đứt DNS/CDN, và đối chiếu định kỳ với Client RUM</strong> (đo phía trình duyệt và thực địa sẽ học kỹ ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>; bạn đã từng đọc thác thời gian phía trình duyệt ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-9-2-network">Log từ A–Z 9.2</a>).</p>

<div class="callout warn"><p><strong>🔓 Góc kẻ xấu — đầu độc SLI (SLI poisoning) và giả mạo gói tin RUM:</strong> Chuyện gì xảy ra nếu kẻ tấn công biết SLO của bạn nối thẳng vào hệ thống tự lùi bản (auto-rollback), gọi người trực dậy lúc 3 giờ sáng, hay đóng băng deploy khi hết ngân sách lỗi? Có hai đòn rất thực tế: (1) <strong>Đầu độc SLI phía server</strong>: xả hàng loạt request tới đường dẫn không tồn tại hoặc gửi body sai để đốt ngân sách lỗi nếu SLI lỡ tính nhầm <code>4xx</code>/<code>404</code> hay <code>429</code> của bot vào lỗi server — hoặc ngược lại xả request rẻ tiền vào <code>/healthz</code> để pha loãng lỗi trong lúc đánh vào <code>POST /api/bookings</code>; (2) <strong>Giả mạo RUM beacon</strong>: vì endpoint nhận dữ liệu đo từ trình duyệt (ví dụ <code>POST /rum/beacon</code>) mở công khai, kẻ xấu có thể viết script gửi hàng nghìn gói tin giả “status=500, duration=9500ms” để kích hoạt báo động giả hoặc đội hoá đơn lưu log. <strong>Cách phòng:</strong> lọc chặt <code>valid_events</code> tại tầng biên/LB (tuyệt đối loại bot/scanner 4xx và probe), không bao giờ gọi dậy hay auto-rollback chỉ dựa trên RUM chưa xác thực, đặt rate limit + kiểm lược đồ cho RUM beacon, và luôn kiểm chéo cảnh báo nặng với metric LB + probe độc lập.</p><p><strong>Lưu ý dữ liệu cá nhân trong RUM beacon:</strong> Gói tin RUM thường gắn liền với địa chỉ IP, <code>User-Agent</code> và mã người dùng/sinh viên — đều là dữ liệu cá nhân. Beacon RUM chỉ nên thu tối thiểu các trường cần thiết cho SLI (route đã chuẩn hoá, mã trạng thái/kết quả, mức thời gian), tuyệt đối không gửi email, token hay query string đầy đủ (xem thêm <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 — Dữ liệu cá nhân trong báo cáo lỗi</a>).</p></div>

<h3>3. Tính SLI thật từ access log: phân loại mã trạng thái và tránh bẫy toán học khi gộp cửa sổ</h3>
<p>Bạn không cần bộ công cụ giám sát đắt đỏ mới tính được SLI thật. Nếu bạn chạy nginx đứng trước Express/Next.js (y hệt <code>cuongthai.com</code>), reverse proxy vốn đã ghi mọi request HTTP ra access log. Biến access log thô thành SLI trung thực cần đi đúng 4 bước:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ghi access log dạng JSON có cấu trúc tại proxy</div><div class="lz-nsub">Ghi mẫu route đã chuẩn hoá (không để ID rời như <code>/rooms/123</code>), mã HTTP, <code>$request_time</code> (tính từ lúc nginx nhận byte đầu của request đến khi gửi xong response, gồm cả thời gian upstream) và <code>$upstream_response_time</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lọc chặt tập sự kiện hợp lệ (valid events)</div><div class="lz-nsub">Loại bỏ kiểm sức khoẻ nội bộ (<code>/healthz</code>, <code>/metrics</code>), tệp tĩnh tính riêng và bot dò lỗ hổng (<code>/wp-login.php</code>, <code>/.env</code>) để nhiễu tốt lẫn nhiễu xấu không bóp méo mẫu số.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phân loại từng mã trạng thái sòng phẳng</div><div class="lz-nsub">Tách rạch ròi lỗi nhập liệu của người dùng (<code>400</code>/<code>401</code>/<code>409</code>) khỏi lỗi server (<code>5xx</code>) và quy ước trước cách chấm <code>499</code> (khách huỷ) với <code>429</code> (giới hạn tần suất).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gộp bằng tổng số đếm thô, cấm lấy trung bình phần trăm</div><div class="lz-nsub">Luôn tính <code>TONG(good_events) / TONG(valid_events)</code> trên toàn khung thời gian; tuyệt đối không lấy trung bình cộng SLI từng giờ hay trung bình p99 từng phút.</div></div></div>
</div>

<p>Cuộc tranh cãi phổ biến nhất khi họp SRE là: <em>“Mã HTTP X tính là tốt, xấu hay loại ra?”</em> Hãy chốt bảng phân loại này vào đặc tả SLI <strong>trước khi</strong> có sự cố để không ai ngồi cãi nhau sửa luật lúc đồ thị đang đỏ rực:</p>

<table>
  <thead>
    <tr>
      <th>Mã HTTP / sự kiện</th>
      <th>Cách xếp vào Availability SLI</th>
      <th>Lý do (đứng ở góc người dùng)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>2xx</code> / <code>3xx</code></td>
      <td><strong>Tốt (Good)</strong> (và nhanh nếu <code>request_time_ms &lt;= T</code>)</td>
      <td>Server xử lý xong bình thường (vẫn cần cảnh giác “lỗi mềm” kiểu trả HTTP 200 nhưng body ghi <code>{"error":"DB_DOWN"}</code>!).</td>
    </tr>
    <tr>
      <td><code>400</code>, <code>401</code>, <code>403</code>, <code>404</code>, <code>409</code> (người dùng thật)</td>
      <td><strong>Tốt (Hợp lệ, không phải lỗi server)</strong> — <em>trừ khi</em> deploy lỗi làm mất route thật</td>
      <td>Gõ sai mật khẩu (<code>401</code>) hay phòng đã kín chỗ (<code>409</code>) nghĩa là server làm đúng việc. Bắt lỗi deploy mất route <code>404</code> (như <code>cuongthai.com</code> 02/07/2026) bằng smoke-test tổng hợp và cảnh báo tăng đột biến 4xx.</td>
    </tr>
    <tr>
      <td><code>404</code>/<code>403</code> từ bot quét (<code>/.env</code>, <code>/wp-login.php</code>)</td>
      <td><strong>Loại bỏ (Excluded)</strong> — không phải sự kiện hợp lệ</td>
      <td>Bot dò lỗ hổng không thuộc hành trình người dùng nào và chỉ làm loãng mẫu số.</td>
    </tr>
    <tr>
      <td><code>429 Too Many Requests</code></td>
      <td><strong>Tuỳ đối tượng gọi:</strong> Loại bỏ nếu là bot phá; <strong>Xấu (Bad)</strong> nếu khách thật bị chặn oan do cấu hình sai</td>
      <td>Nếu bạn lỡ đặt giới hạn 2 req/phút trên IP Wi-Fi trường dùng chung NAT, sinh viên thật bị chặn sạch — đó là lỗi vận hành của bạn.</td>
    </tr>
    <tr>
      <td><code>499 Client Closed Request</code> (nginx)</td>
      <td><strong>Xấu (Bad) nếu <code>request_time_ms &gt; T</code></strong>; Loại/Tốt nếu khách huỷ ngay tức khắc (vd bấm Back sau 30 ms)</td>
      <td>Sinh viên chờ 4 giây không thấy gì bèn bấm F5 hoặc đóng tab → nginx ghi <code>499</code>. Bỏ qua <code>499</code> chậm sẽ khiến server trông cực khoẻ đúng lúc nó đang treo đơ!</td>
    </tr>
    <tr>
      <td><code>500</code>, <code>502</code>, <code>503</code>, <code>504</code>, Cloudflare <code>524</code></td>
      <td><strong>Xấu (Bad)</strong></td>
      <td>Lỗi máy chủ, lỗi proxy hoặc quá tải rõ ràng mà người dùng lãnh trực tiếp.</td>
    </tr>
  </tbody>
</table>

<p>Trên VPS chạy nginx như <code>cuongthai.com</code>, bạn bật access log JSON chuẩn như sau (đoạn cấu hình nginx tham khảo — <em>không chạy trong bài vì máy soạn không cài nginx; phần đọc và tính toán trên đúng định dạng JSONL đó đã chạy thật ở Demo 3 ngay dưới</em>):</p>

<pre><code class="language-text"># /etc/nginx/conf.d/sli-log-format.conf (tham khao — can nginx that)
map $uri $route {
  ~^/api/rooms/&#92;d+ /api/rooms/:id;
  default $uri;
}

log_format json_sli escape=json
  '{"ts":"$time_iso8601",'
  '"method":"$request_method",'
  '"route":"$route",'
  '"status":$status,'
  '"request_time_s":$request_time,'
  '"upstream_time_s":"$upstream_response_time",'
  '"bytes":$body_bytes_sent}';

access_log /var/log/nginx/labflow-access.jsonl json_sli;</code></pre>

<div class="callout warn"><p><strong>Dữ liệu cá nhân trong access log và RUM beacon:</strong> Access log và RUM beacon thường chứa IP, <code>User-Agent</code>, mã sinh viên/user id — đây đều là dữ liệu cá nhân. Chú ý đoạn cấu hình trên chuẩn hoá từ <code>$uri</code> (chỉ lấy đường dẫn) chứ <strong>không</strong> log <code>$request_uri</code> hay query string có thể dính token, link đặt lại mật khẩu hoặc email. Hãy che hoặc băm địa chỉ IP, đặt thời hạn lưu giữ log rõ ràng và giữ RUM beacon ở mức tối thiểu (xem kỹ cách che lọc ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log từ A–Z 16.3 — Không bao giờ ghi bí mật hay dữ liệu cá nhân</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3 — Dữ liệu cá nhân trong báo cáo lỗi</a>). Với hệ thống phục vụ người dùng tại Việt Nam, hãy tự tra thêm <strong>Luật 91/2025/QH15</strong> và <strong>Nghị định 356/2025/NĐ-CP</strong> để nắm yêu cầu bảo vệ dữ liệu cá nhân hiện hành.</p></div>

<h4>Chạy thử từng bước — Demo 3: tính SLI thật từ 2.900 dòng access log JSONL và bắt sống hai cú nói dối kinh điển</h4>
<p>Lưu tệp <code>chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs</code> và chạy bằng Node 22+. Script sinh tất định một tệp access log 1 giờ giống thật cho LabFlow (<code>chay/vhl-1-2-chon-sli/labflow-access.jsonl</code> gồm 2.900 dòng chia làm 6 cửa sổ 10 phút, trong đó cửa sổ 5 lúc 07:50–08:00 là đỉnh mở cổng đăng ký), đọc ngược từ đĩa lên rồi so sánh: (1) SLI ngây thơ gộp chung vs SLI sạch theo từng CUJ, và (2) trung bình cộng 6 cửa sổ vs gộp đúng theo tổng sự kiện:</p>

<pre><code class="language-javascript">// chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs
// Sinh tep access log JSONL giong nginx/LB (2.900 dong trong 6 cua so 10 phut)
// roi doc lai tu dia de tinh:
//   (1) SLI "ngay tho" gom chung moi route (bi pha loang boi /healthz va bot)
//   (2) SLI sach theo tung hanh trinh (CUJ) co loc valid events dung cach
//   (3) Bay cong trung binh SLI/p99 giua cac cua so vs gop dung theo tong su kien
// Chay bang Node 22+:
//   node chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs
// Thu doi nguong:
//   BOOKING_LAT_MS=200 COUNT_499_AS_BAD=0 node chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOG_PATH = path.join(DIR, 'labflow-access.jsonl');

const BOOKING_LAT_MS = Number(process.env.BOOKING_LAT_MS ?? 300);
const LOGIN_LAT_MS = Number(process.env.LOGIN_LAT_MS ?? 500);
const COUNT_499_AS_BAD = process.env.COUNT_499_AS_BAD !== '0'; // mac dinh: 499 sau &gt;300ms la loi cua server

// PRNG co hat giong co dinh (LCG) de output lap lai duoc 100% tren moi may
let seed = 20261207;
function rand() {
  seed = (seed * 1664525 + 1013904223) &gt;&gt;&gt; 0;
  return seed / 4294967296;
}

function genLog() {
  const lines = [];
  const baseTs = Date.parse('2026-09-01T07:00:00Z'); // 07:00 - 08:00 sang ngay mo dang ky

  // 6 cua so 10 phut: cua so 5 (07:50-08:00) la dinh mo cong dang ky (tai gap ~8x, cham va loi hon!)
  const windowConfigs = [
    { w: 0, bookingReqs: 80,  loginReqs: 90,  errRate: 0.002, slowRate: 0.01 },
    { w: 1, bookingReqs: 90,  loginReqs: 100, errRate: 0.002, slowRate: 0.01 },
    { w: 2, bookingReqs: 85,  loginReqs: 95,  errRate: 0.003, slowRate: 0.01 },
    { w: 3, bookingReqs: 95,  loginReqs: 105, errRate: 0.002, slowRate: 0.02 },
    { w: 4, bookingReqs: 110, loginReqs: 120, errRate: 0.004, slowRate: 0.02 },
    { w: 5, bookingReqs: 740, loginReqs: 290, errRate: 0.055, slowRate: 0.14 }, // dinh 07:50-08:00!
  ];

  for (const cfg of windowConfigs) {
    const winStart = baseTs + cfg.w * 600_000;

    // 1. 120 healthcheck + metrics moi 10 phut (720/gio) — pha loang SLI neu khong loc!
    for (let i = 0; i &lt; 120; i++) {
      const route = i % 2 === 0 ? '/healthz' : '/metrics';
      lines.push(JSON.stringify({
        ts: new Date(winStart + i * 5000).toISOString(),
        window: cfg.w,
        route,
        method: 'GET',
        status: 200,
        request_time_ms: Number((1 + rand() * 2).toFixed(1)),
        client_type: 'probe_internal',
      }));
    }

    // 2. 30 luot bot quet lo hong moi 10 phut (180/gio) -&gt; 404/403
    const botPaths = ['/wp-login.php', '/.env', '/phpmyadmin', '/admin.php'];
    for (let i = 0; i &lt; 30; i++) {
      const status = i % 3 === 0 ? 403 : 404;
      lines.push(JSON.stringify({
        ts: new Date(winStart + Math.floor(rand() * 600_000)).toISOString(),
        window: cfg.w,
        route: botPaths[i % botPaths.length],
        method: 'GET',
        status,
        request_time_ms: Number((2 + rand() * 4).toFixed(1)),
        client_type: 'bot_scanner',
      }));
    }

    // 3. Hanh trinh Login (POST /api/login)
    for (let i = 0; i &lt; cfg.loginReqs; i++) {
      const r = rand();
      let status = 200;
      let ms = 40 + rand() * 140;
      if (r &lt; cfg.errRate * 0.5) {
        status = 502;
        ms = 120 + rand() * 80;
      } else if (r &lt; cfg.errRate * 0.5 + 0.06) {
        status = 401; // nguoi dung go sai mat khau -&gt; KHONG phai loi server
        ms = 45 + rand() * 40;
      } else if (r &lt; cfg.errRate * 0.5 + 0.06 + cfg.slowRate * 0.6) {
        ms = 520 + rand() * 450; // cham vuot 500ms
      }
      lines.push(JSON.stringify({
        ts: new Date(winStart + Math.floor(rand() * 600_000)).toISOString(),
        window: cfg.w,
        route: '/api/login',
        method: 'POST',
        status,
        request_time_ms: Number(ms.toFixed(1)),
        client_type: 'user',
      }));
    }

    // 4. Hanh trinh Dat phong (POST /api/bookings)
    for (let i = 0; i &lt; cfg.bookingReqs; i++) {
      const r = rand();
      let status = 200;
      let ms = 35 + rand() * 235;
      if (r &lt; cfg.errRate * 0.6) {
        status = r &lt; cfg.errRate * 0.3 ? 500 : 504;
        ms = status === 504 ? 1500 : 80 + rand() * 120;
      } else if (r &lt; cfg.errRate) {
        status = 499; // client bo cuoc vi doi qua lau
        ms = 420 + rand() * 350;
      } else if (r &lt; cfg.errRate + 0.04) {
        status = 409; // phong da co nguoi dat -&gt; nghiep vu dung
        ms = 30 + rand() * 50;
      } else if (r &lt; cfg.errRate + 0.04 + cfg.slowRate) {
        ms = 310 + rand() * 650; // cham vuot 300ms
      }
      lines.push(JSON.stringify({
        ts: new Date(winStart + Math.floor(rand() * 600_000)).toISOString(),
        window: cfg.w,
        route: '/api/bookings',
        method: 'POST',
        status,
        request_time_ms: Number(ms.toFixed(1)),
        client_type: 'user',
      }));
    }
  }

  fs.writeFileSync(LOG_PATH, lines.join('&#92;n') + '&#92;n', 'utf8');
  return lines.length;
}

function percentile(sortedArr, p) {
  if (!sortedArr.length) return 0;
  const idx = Math.min(sortedArr.length - 1, Math.ceil((p / 100) * sortedArr.length) - 1);
  return sortedArr[idx];
}

const totalWritten = genLog();
const rows = fs.readFileSync(LOG_PATH, 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));

// 1. Cach NGAY THO: gom tat ca dong log, chi dem status &lt; 500
const naiveGood = rows.filter((r) =&gt; r.status &lt; 500).length;
const naiveSli = (naiveGood / rows.length) * 100;

// 2. Cach CHUAN: loc valid_events (bo probe_internal va bot_scanner) va tach tung CUJ
function evalCuj(list, latThresholdMs) {
  const valid = list.length;
  let goodAvail = 0;
  let goodLat = 0;
  let c5xx = 0, c499 = 0, c4xx = 0;
  const latencies = [];

  for (const r of list) {
    latencies.push(r.request_time_ms);
    const is5xx = r.status &gt;= 500;
    const isBad499 = r.status === 499 &amp;&amp; COUNT_499_AS_BAD &amp;&amp; r.request_time_ms &gt; latThresholdMs;
    if (is5xx) c5xx++;
    else if (r.status === 499) c499++;
    else if (r.status &gt;= 400) c4xx++;

    const availOk = !is5xx &amp;&amp; !isBad499;
    if (availOk) {
      goodAvail++;
      if (r.request_time_ms &lt;= latThresholdMs) goodLat++;
    }
  }
  latencies.sort((a, b) =&gt; a - b);
  return {
    valid,
    goodAvail,
    goodLat,
    availSli: (goodAvail / valid) * 100,
    latSli: (goodLat / valid) * 100,
    p50: percentile(latencies, 50),
    p95: percentile(latencies, 95),
    p99: percentile(latencies, 99),
    c5xx, c499, c4xx,
  };
}

const validUserRows = rows.filter((r) =&gt; r.client_type === 'user');
const bookingRows = validUserRows.filter((r) =&gt; r.route === '/api/bookings');
const loginRows = validUserRows.filter((r) =&gt; r.route === '/api/login');

const bookingRes = evalCuj(bookingRows, BOOKING_LAT_MS);
const loginRes = evalCuj(loginRows, LOGIN_LAT_MS);

console.log(&#96;Da ghi va phan tich &#36;{totalWritten} dong log tai: chay/vhl-1-2-chon-sli/labflow-access.jsonl&#96;);
console.log(&#96;Cau hinh: BOOKING_LAT_MS=&#36;{BOOKING_LAT_MS}ms | LOGIN_LAT_MS=&#36;{LOGIN_LAT_MS}ms | COUNT_499_AS_BAD=&#36;{COUNT_499_AS_BAD}&#92;n&#96;);

console.log('=== PHAN 1: SLI NGAY THO vs SLI SACH THEO HANH TRINH ===');
console.log(&#96;- SLI NGAY THO (gop tat ca &#36;{rows.length} dong, gom ca 720 /healthz + 180 bot): &#36;{naiveSli.toFixed(2)}% (trong rat dep!)&#96;);
console.log(&#96;- CUJ Login    (/api/login,   &#36;{loginRes.valid} valid req): Avail &#36;{loginRes.availSli.toFixed(2)}% | Lat (&lt;=&#36;{LOGIN_LAT_MS}ms) &#36;{loginRes.latSli.toFixed(2)}% | p99=&#36;{loginRes.p99}ms (5xx=&#36;{loginRes.c5xx}, 4xx_user=&#36;{loginRes.c4xx})&#96;);
console.log(&#96;- CUJ Booking  (/api/bookings,&#36;{bookingRes.valid} valid req): Avail &#36;{bookingRes.availSli.toFixed(2)}% | Lat (&lt;=&#36;{BOOKING_LAT_MS}ms) &#36;{bookingRes.latSli.toFixed(2)}% | p99=&#36;{bookingRes.p99}ms (5xx=&#36;{bookingRes.c5xx}, 499=&#36;{bookingRes.c499}, 409=&#36;{bookingRes.c4xx})&#96;);

// 3. Bay cong trung binh 6 cua so 10 phut (Booking)
console.log('&#92;n=== PHAN 2: BAY CONG TRUNG BINH CUA SO (BOOKING — 6 CUA SO 10 PHUT) ===');
const perWin = [];
for (let w = 0; w &lt; 6; w++) {
  const sub = bookingRows.filter((r) =&gt; r.window === w);
  const res = evalCuj(sub, BOOKING_LAT_MS);
  perWin.push(res);
  console.log(
    &#96;  Cua so &#36;{w} (07:&#36;{String(w * 10).padStart(2, '0')}): &#36;{String(res.valid).padStart(3)} req | &#96; +
    &#96;Avail &#36;{res.availSli.toFixed(2)}% | Lat &#36;{res.latSli.toFixed(2)}% | p99 &#36;{String(res.p99).padStart(6)} ms&#96;
  );
}

const wrongAvgAvail = perWin.reduce((s, x) =&gt; s + x.availSli, 0) / perWin.length;
const wrongAvgLat = perWin.reduce((s, x) =&gt; s + x.latSli, 0) / perWin.length;
const wrongAvgP99 = perWin.reduce((s, x) =&gt; s + x.p99, 0) / perWin.length;

console.log('&#92;nSo sanh 2 cach gop 1 gio (Booking):');
console.log(&#96;  [SAI]  Trung binh cong 6 cua so : Avail &#36;{wrongAvgAvail.toFixed(2)}% | Lat &#36;{wrongAvgLat.toFixed(2)}% | TB p99 = &#36;{wrongAvgP99.toFixed(1)} ms&#96;);
console.log(&#96;  [DUNG] Gop tong good / valid    : Avail &#36;{bookingRes.availSli.toFixed(2)}% | Lat &#36;{bookingRes.latSli.toFixed(2)}% | p99 that = &#36;{bookingRes.p99.toFixed(1)} ms&#96;);
console.log(&#96;=&gt; Trung binh cua so lam "dep ao" Avail them +&#36;{(wrongAvgAvail - bookingRes.availSli).toFixed(2)} diem % va che giau &#36;{(bookingRes.p99 - wrongAvgP99).toFixed(1)} ms do tre p99!&#96;);</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — chạy tất định cùng hạt giống ngẫu nhiên):</p>
<div class="out">Da ghi va phan tich 2900 dong log tai: chay/vhl-1-2-chon-sli/labflow-access.jsonl
Cau hinh: BOOKING_LAT_MS=300ms | LOGIN_LAT_MS=500ms | COUNT_499_AS_BAD=true

=== PHAN 1: SLI NGAY THO vs SLI SACH THEO HANH TRINH ===
- SLI NGAY THO (gop tat ca 2900 dong, gom ca 720 /healthz + 180 bot): 98.86% (trong rat dep!)
- CUJ Login    (/api/login,   800 valid req): Avail 99.00% | Lat (&lt;=500ms) 95.00% | p99=906.3ms (5xx=8, 4xx_user=42)
- CUJ Booking  (/api/bookings,1200 valid req): Avail 96.50% | Lat (&lt;=300ms) 87.75% | p99=1500ms (5xx=25, 499=17, 409=39)

=== PHAN 2: BAY CONG TRUNG BINH CUA SO (BOOKING — 6 CUA SO 10 PHUT) ===
  Cua so 0 (07:00):  80 req | Avail 100.00% | Lat 98.75% | p99  389.4 ms
  Cua so 1 (07:10):  90 req | Avail 100.00% | Lat 100.00% | p99  265.4 ms
  Cua so 2 (07:20):  85 req | Avail 100.00% | Lat 100.00% | p99  261.8 ms
  Cua so 3 (07:30):  95 req | Avail 98.95% | Lat 98.95% | p99  269.3 ms
  Cua so 4 (07:40): 110 req | Avail 100.00% | Lat 98.18% | p99  402.3 ms
  Cua so 5 (07:50): 740 req | Avail 94.46% | Lat 80.68% | p99   1500 ms

So sanh 2 cach gop 1 gio (Booking):
  [SAI]  Trung binh cong 6 cua so : Avail 98.90% | Lat 96.09% | TB p99 = 514.7 ms
  [DUNG] Gop tong good / valid    : Avail 96.50% | Lat 87.75% | p99 that = 1500.0 ms
=&gt; Trung binh cua so lam "dep ao" Avail them +2.40 diem % va che giau 985.3 ms do tre p99!</div>

<p>Đọc kỹ hai cú lừa vừa bị phơi bày:</p>
<ul>
  <li><strong>Pha loãng bằng <code>/healthz</code> và bot:</strong> SLI ngây thơ gộp chung 720 lượt gọi <code>/healthz</code>/<code>/metrics</code> và 180 lượt bot vào cùng nồi rồi báo <strong>98,86%</strong> — che giấu sự thật rằng Đặt phòng (Booking) đã tụt Availability xuống <strong>96,50%</strong> (25 lỗi <code>5xx</code> + 17 lượt khách bỏ đi <code>499</code>) và Latency rơi thảm xuống <strong>87,75%</strong>!</li>
  <li><strong>Bẫy trung bình cộng cửa sổ:</strong> Năm cửa sổ vắng (80–110 req) đều gần 100%, còn cửa sổ đỉnh 07:50 (740 req — chiếm tới 62% lưu lượng cả giờ!) tụt xuống <code>94,46%</code> và <code>p99 = 1500 ms</code>. Lấy trung bình cộng 6 phần trăm biến báo cáo thành <strong>98,90%</strong> (đẹp ảo thêm +2,40 điểm %) và biến p99 thật <code>1500 ms</code> thành con số giả <code>514,7 ms</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy trung bình các bách phân vị (<code>avg(p99)</code>) giữa nhiều máy chủ hoặc nhiều khung giờ.</strong> Bách phân vị (percentile) về mặt toán học <em>không cộng được</em>: trung bình của sáu con số p99 10 phút (hoặc mười container) là một con số vô nghĩa luôn che mất đỉnh lag khi lưu lượng phân bố không đều. Đó là lý do cốt lõi khiến đội SRE viết Latency SLI dưới dạng <strong>ngưỡng thùng (bucket threshold)</strong> — <code>so_request(&lt;= 300 ms) / tong_valid</code> — vì hai số đếm nguyên <em>cộng gộp được chính xác tuyệt đối</em> trên mọi số lượng máy chủ, nhiều vùng địa lý và cửa sổ 30 ngày! (Biểu đồ histogram với nhãn <code>le="0.3"</code> của Prometheus dùng đúng tính chất cộng được này.)</p></div>

<h3>4. SLI cho việc chạy nền và hàng đợi: khi HTTP 202 xanh 100% mà công việc bên dưới đang chết lặng</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1 — API bất đồng bộ: 202 Accepted, tài nguyên công việc và hỏi lại</a>: vì sao việc nặng trả HTTP <code>202 Accepted</code> rồi đẩy vào hàng đợi. Phần này tập trung đúng một câu hỏi: <strong>làm sao đo xem một hàng đợi chạy nền có thật sự đang khoẻ không?</strong></p></div>
<p>Cách dựng worker BullMQ, hàng đợi chết và retry sẽ học kỹ ở khoá <a href="/courses/background-jobs">Queues &amp; Background Jobs</a>, còn cách hàng đợi làm giảm xóc cho ngày flash sale sẽ học ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">Bài 3.3</a>.</p>

<p>Hãy tưởng tượng một quầy ngân hàng có máy bấm số thứ tự ở cửa. Máy bấm số in phiếu trong đúng 2 giây không bao giờ lỗi — “Độ sẵn sàng máy bấm số” đạt <strong>100%</strong>! Nhưng bên trong chỉ có một giao dịch viên, 400 khách ngồi chờ hai tiếng chưa tới lượt, và 10% phiếu bị rơi xuống gầm bàn không bao giờ gọi tên. Một API bất đồng bộ trả <code>202 Accepted</code> chỉ tương đương đúng cái máy bấm số đó thôi!</p>

<p>Với mọi hàng đợi hoặc đường ống chạy nền (gửi email xác nhận đặt phòng, xuất chứng chỉ PDF, xử lý webhook VNPay, ghi dữ liệu cảm biến IoT), hãy đặt một <strong>biện pháp phòng (validate 400)</strong> ngay cửa API kết hợp với <strong>ba SLI cốt lõi cho hàng đợi</strong> (tuổi job cũ nhất, độ trễ hoàn tất đầu–cuối, và tỉ lệ DLQ/độ đúng) cộng theo dõi nhịp tim/lease của worker thay vì tin vào HTTP 202:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa chặn · Phòng ngừa</span><span class="lz-t">Chặn rác (400) trước khi xếp hàng</span><span class="lz-d"><em>Biện pháp phòng (không phải SLI):</em> kiểm tra hợp lệ (validate) payload đồng bộ và trả <code>400</code> ngay tại cổng API để thông điệp độc (poison message) không chui vào làm kẹt worker.</span></div>
  <div class="lz-step"><span class="lz-k">SLI 1 · Độ trễ hàng</span><span class="lz-t">Tuổi công việc cũ nhất (Oldest-Item Age)</span><span class="lz-d">Đo <code>hien_tai - thoi_diem_xep_hang_cua_job_cu_nhat</code> — chính xác hơn nhiều so với đếm chiều dài hàng đợi, vì 500 việc nhẹ trôi trong 2 giây còn 10 việc kẹt có thể nằm đó 2 tiếng.</span></div>
  <div class="lz-step"><span class="lz-k">SLI 2 · Đầu–cuối</span><span class="lz-t">Độ trễ hoàn tất đầu–cuối (End-to-End SLI)</span><span class="lz-d">Tỉ lệ job hợp lệ có tổng thời gian (<code>chờ hàng đợi + xử lý + retry</code>) nhỏ hơn ngưỡng <em>T</em> (ví dụ 99% email xác nhận tới tay sinh viên trong &lt;= 60 giây).</span></div>
  <div class="lz-step"><span class="lz-k">SLI 3 · Độ đúng</span><span class="lz-t">Tỉ lệ DLQ/đúng &amp; nhịp tim/lease</span><span class="lz-d">Tỉ lệ job hoàn thành sạch mà không bị ném sang <strong>DLQ (Dead Letter Queue — hàng đợi thư chết)</strong>, kết hợp theo dõi nhịp tim (heartbeat) và hạn thuê việc (lease) để phát hiện worker treo.</span></div>
</div>

<div class="note-ct"><strong>Cơ chế thật đang chạy trên <code>cuongthai.com</code>:</strong> Trong CT Work (công cụ quản lý dự án của <code>cuongthai.com</code>), agent AI nhận việc chạy nền theo kiểu <strong>lease</strong> (thuê việc có hạn) và phải gửi nhịp tim (heartbeat) định kỳ. Một bộ quét chạy đều mỗi <strong>60 giây</strong>: lease nào hết hạn mà không thấy nhịp tim lập tức bị gắn cờ <code>Blocked</code> và báo cho người phụ trách. Đó chính là một Freshness/Liveness SLI thật cho công việc chạy nền — thiếu nó, worker chết giữa chừng sẽ làm tác vụ treo vĩnh viễn trong khi mọi API HTTP vẫn xanh 100%.</div>

<h4>Chạy thử từng bước — Demo 4: đo SLI hàng đợi trên Redis 8.2.2 thật để vạch trần ảo giác HTTP 202</h4>
<p>Demo này cần tệp <code>cong-cu/redis-tam.mjs</code> (bạn đã dựng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>) và gói <code>ioredis</code>. Lưu tệp <code>chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs</code> và chạy bằng Node 22+. Chương trình bật một máy chủ <strong>Redis 8.2.2</strong> tạm thật ở <code>127.0.0.1:19843</code>, đẩy đợt 40 job gửi email xác nhận đặt phòng (trong đó có 4 job lỗi thiếu email — thông điệp độc) và chạy hai pha trực tiếp: <strong>Pha A</strong> (1 worker chậm, không validate đầu vào) so với <strong>Pha B</strong> (6 worker chạy song song + chặn <code>400</code> ngay cửa API):</p>

<pre><code class="language-javascript">// chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs
// Do SLI THAT cho viec chay nen va hang doi bang Redis 8.2.2 (cong-cu/redis-tam.mjs + ioredis):
// Chung minh HTTP 202 Accepted xanh 100% trong khi hang doi bi nghen, do tuoi job tre
// va ty le DLQ (dead-letter queue) vo SLO — roi do lai khi tang so worker + validate truoc.
// Can cong-cu/redis-tam.mjs dung o Bai 0.1 va goi ioredis.
// Chay bang Node 22+:
//   node chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs
// Thu doi so worker pha B hoac nguong SLO:
//   PHASE_B_WORKERS=3 JOB_SLO_MS=450 node chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs

import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 19843;
const TOTAL_JOBS = 40;
const JOB_SLO_MS = Number(process.env.JOB_SLO_MS ?? 450);       // end-to-end tu luc enqueue -&gt; xong
const MAX_LAG_SLO_MS = Number(process.env.MAX_LAG_SLO_MS ?? 350); // tuoi job cu nhat nam cho trong hang doi
const PHASE_B_WORKERS = Number(process.env.PHASE_B_WORKERS ?? 6);

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: qua 18 giay, tu dong dung.');
  process.exit(1);
}, 18000);
guard.unref();

const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) =&gt; a - b);
  return s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)];
}

async function runPhase(redis, { name, workers, validateBeforeEnqueue }) {
  const Q_KEY = 'labflow:email_queue';
  const DLQ_KEY = 'labflow:email_dlq';
  await redis.del(Q_KEY, DLQ_KEY);

  let httpAccepted = 0;
  let httpRejected400 = 0;
  let enqueuedCount = 0;
  const httpTimes = [];

  // 1. Producer: day 40 job (co 4 job payload thieu email — "poison message")
  for (let i = 1; i &lt;= TOTAL_JOBS; i++) {
    const t0 = performance.now();
    const isPoison = i % 10 === 0; // job 10, 20, 30, 40 thieu dia chi email
    const payload = {
      id: &#96;job_&#36;{i}&#96;,
      email: isPoison ? null : &#96;sv&#36;{i}@fpt.edu.vn&#96;,
      enqueuedAt: performance.now(),
    };

    if (validateBeforeEnqueue &amp;&amp; !payload.email) {
      // Chan som tai API (400 Bad Request) -&gt; khong day rac vao hang doi!
      httpRejected400++;
      httpTimes.push(performance.now() - t0);
      continue;
    }

    await redis.lpush(Q_KEY, JSON.stringify(payload));
    httpAccepted++;
    enqueuedCount++;
    httpTimes.push(performance.now() - t0);
  }

  // 2. Consumers + bo lay mau tuoi job cu nhat (oldest-item age / freshness lag)
  const waitTimes = [];
  const e2eTimes = [];
  let completedOk = 0;
  let deadLettered = 0;
  let maxOldestAgeMs = 0;

  let done = false;
  const lagSampler = (async () =&gt; {
    while (!done) {
      // Xem phan tu cu nhat o dau ben phai danh sach (FIFO voi lpush/rpop)
      const oldestRaw = await redis.lindex(Q_KEY, -1);
      if (oldestRaw) {
        const oldest = JSON.parse(oldestRaw);
        const age = performance.now() - oldest.enqueuedAt;
        if (age &gt; maxOldestAgeMs) maxOldestAgeMs = age;
      }
      await sleep(25);
    }
  })();

  async function workerLoop() {
    while (true) {
      const raw = await redis.rpop(Q_KEY);
      if (!raw) break;
      const job = JSON.parse(raw);
      const startExec = performance.now();
      waitTimes.push(startExec - job.enqueuedAt);

      // Gia lap goi SMTP/nha cung cap email mat ~55ms
      await sleep(55);

      if (!job.email) {
        // Poison message: that bai -&gt; day sang DLQ
        await redis.lpush(DLQ_KEY, raw);
        deadLettered++;
      } else {
        completedOk++;
        e2eTimes.push(performance.now() - job.enqueuedAt);
      }
    }
  }

  await Promise.all(Array.from({ length: workers }, () =&gt; workerLoop()));
  done = true;
  await lagSampler;

  const dlqLen = await redis.llen(DLQ_KEY);
  const http202Sli = 100.0; // ca 202 va 400 hop le deu khong phai 5xx!
  const correctnessSli = (completedOk / enqueuedCount) * 100;
  const goodE2e = e2eTimes.filter((t) =&gt; t &lt;= JOB_SLO_MS).length;
  const e2eLatSli = (goodE2e / enqueuedCount) * 100;

  console.log(&#96;=== &#36;{name} ===&#96;);
  console.log(&#96;  Producer HTTP      : &#36;{httpAccepted} tra 202 Accepted, &#36;{httpRejected400} tra 400 chan som | p95 HTTP = &#36;{percentile(httpTimes, 95).toFixed(2)} ms | HTTP Avail SLI = &#36;{http202Sli.toFixed(2)}%&#96;);
  console.log(&#96;  Queue Wait p95     : &#36;{percentile(waitTimes, 95).toFixed(1)} ms | Max tuoi job cu nhat (Freshness Lag) = &#36;{maxOldestAgeMs.toFixed(1)} ms (nguong &lt;= &#36;{MAX_LAG_SLO_MS} ms)&#96;);
  console.log(&#96;  End-to-End p95     : &#36;{percentile(e2eTimes, 95).toFixed(1)} ms | Completion Lat SLI (&lt;=&#36;{JOB_SLO_MS}ms) = &#36;{e2eLatSli.toFixed(2)}% (&#36;{goodE2e}/&#36;{enqueuedCount})&#96;);
  console.log(&#96;  Ket qua xu ly      : OK = &#36;{completedOk} | DLQ = &#36;{dlqLen} | Correctness SLI = &#36;{correctnessSli.toFixed(2)}% (&#36;{completedOk}/&#36;{enqueuedCount})&#96;);
  const verdict =
    correctnessSli &gt;= 99 &amp;&amp; e2eLatSli &gt;= 95 &amp;&amp; maxOldestAgeMs &lt;= MAX_LAG_SLO_MS
      ? 'DAT TAT CA SLI HANG DOI'
      : 'VO SLI HANG DOI (du HTTP 202 van 100% xanh!)';
  console.log(&#96;  =&gt; Ket luan        : &#36;{verdict}&#92;n&#96;);
}

let srv;
let redis;
try {
  srv = await batRedisTam(REDIS_PORT);
  redis = new Redis({ host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 });

  console.log(&#96;Redis 8.2.2 tam dang chay tai 127.0.0.1:&#36;{REDIS_PORT} | Tong &#36;{TOTAL_JOBS} job dot bien&#96;);
  console.log(&#96;Nguong SLO hang doi: Correctness &gt;= 99% | End-to-End &lt;= &#36;{JOB_SLO_MS}ms (&gt;=95%) | Max Lag &lt;= &#36;{MAX_LAG_SLO_MS}ms&#92;n&#96;);

  await runPhase(redis, {
    name: 'PHA A: 1 worker cham + KHONG validate payload truoc khi enqueue',
    workers: 1,
    validateBeforeEnqueue: false,
  });

  await runPhase(redis, {
    name: &#96;PHA B: &#36;{PHASE_B_WORKERS} worker song song + validate payload truoc khi enqueue&#96;,
    workers: PHASE_B_WORKERS,
    validateBeforeEnqueue: true,
  });
} finally {
  if (redis) redis.disconnect();
  if (srv) await srv.tat();
  clearTimeout(guard);
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2 thật, một lần chạy — mili-giây trên máy bạn sẽ khác nhẹ):</p>
<div class="out">Redis 8.2.2 tam dang chay tai 127.0.0.1:19843 | Tong 40 job dot bien
Nguong SLO hang doi: Correctness &gt;= 99% | End-to-End &lt;= 450ms (&gt;=95%) | Max Lag &lt;= 350ms

=== PHA A: 1 worker cham + KHONG validate payload truoc khi enqueue ===
  Producer HTTP      : 40 tra 202 Accepted, 0 tra 400 chan som | p95 HTTP = 0.21 ms | HTTP Avail SLI = 100.00%
  Queue Wait p95     : 2088.0 ms | Max tuoi job cu nhat (Freshness Lag) = 2181.8 ms (nguong &lt;= 350 ms)
  End-to-End p95     : 2143.6 ms | Completion Lat SLI (&lt;=450ms) = 17.50% (7/40)
  Ket qua xu ly      : OK = 36 | DLQ = 4 | Correctness SLI = 90.00% (36/40)
  =&gt; Ket luan        : VO SLI HANG DOI (du HTTP 202 van 100% xanh!)

=== PHA B: 6 worker song song + validate payload truoc khi enqueue ===
  Producer HTTP      : 36 tra 202 Accepted, 4 tra 400 chan som | p95 HTTP = 0.15 ms | HTTP Avail SLI = 100.00%
  Queue Wait p95     : 279.9 ms | Max tuoi job cu nhat (Freshness Lag) = 270.6 ms (nguong &lt;= 350 ms)
  End-to-End p95     : 337.5 ms | Completion Lat SLI (&lt;=450ms) = 100.00% (36/36)
  Ket qua xu ly      : OK = 36 | DLQ = 0 | Correctness SLI = 100.00% (36/36)
  =&gt; Ket luan        : DAT TAT CA SLI HANG DOI</div>

<p>Nhìn vào Pha A: HTTP Avail SLI xanh <strong>100,00%</strong> với <code>p95 = 0,21 ms</code>, nhưng Completion Latency đầu–cuối sụp xuống <strong>17,50% (7/40)</strong>, tuổi job cũ nhất vọt lên <strong>2.181,8 ms</strong> (gấp 6,2 lần ngưỡng 350 ms!) và 4 job độc rơi sang DLQ (Correctness SLI = <strong>90,00%</strong>). Chú ý rằng Pha B đổi cùng lúc hai thứ, và mỗi thứ cứu một SLI riêng: <strong>chặn payload lỗi bằng <code>400</code> ngay cửa API</strong> cứu <strong>Correctness</strong> (kéo DLQ từ 4 về 0 — chính Thực hành 4 đã tách riêng tác dụng này khi chạy với <code>PHASE_B_WORKERS=3</code>, lúc đó Correctness đạt 100% nhưng Latency và Max Lag vẫn trượt), còn <strong>tăng lên 6 worker song song</strong> cứu <strong>Completion Latency</strong> và <strong>Max Lag</strong> (hạ Max Lag xuống <strong>270,6 ms</strong>, đánh đổi là tăng 6 lần kết nối đồng thời tới SMTP nên cần rate limit phía worker kẻo bị chặn). Ngoài ra, hàng đợi trong demo dùng Redis List tối giản (<code>LPUSH</code>/<code>RPOP</code>) <strong>không có ack/lease</strong>: nếu worker chết giữa chừng ngay sau lệnh <code>RPOP</code> thì job đó mất luôn — khác với hàng đợi production như BullMQ hay Redis Streams có cơ chế xác nhận hoàn tất (ack) và hết hạn lease để giao lại việc.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ đặt cảnh báo theo chiều dài hàng đợi (<code>LLEN &gt; 1000</code>) mà bỏ qua tuổi job cũ nhất và độ trễ hoàn tất.</strong> Chiều dài hàng đợi hoàn toàn phụ thuộc tốc độ từng job và số worker: 1.000 job nhẹ 2 ms trôi sạch trong chưa tới 1 giây (người dùng chẳng thấy gì), trong khi 3 job bị deadlock nằm im 45 phút nghĩa là worker đã chết lâm sàng (người dùng la ó nhưng <code>LLEN = 3</code> không bao giờ kêu!). Luôn dùng <strong>tuổi job cũ nhất (Oldest-Item Age)</strong> và <strong>End-to-End Completion SLI</strong> làm chỉ báo chính, còn <code>LLEN</code> chỉ để hỗ trợ tính năng lực và autoscale.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Lưu đặc tả SLI/SLO dạng tệp 1 trang trong Git:</strong> Mỗi dịch vụ Tầng 0/1 lưu bản đặc tả SLI (phủ những CUJ nào, lọc <code>valid_events</code> ra sao, phân loại mã trạng thái và điểm đo ở đâu) ngay cạnh mã nguồn để mọi chỉnh sửa đều qua pull request review — không sửa lén trên biểu đồ Grafana.</li>
  <li><strong>Bắt đầu gọn — 2 đến 4 SLI mỗi CUJ:</strong> Theo nguyên tắc thực chiến của Google SRE, đội bắt đầu bằng Availability + Latency ở Load Balancer cho luồng đồng bộ, thêm Freshness cho luồng đọc cache/replica, và thêm End-to-End Latency + DLQ Correctness cho hàng đợi. Bày ra 30 SLI cho một dịch vụ chắc chắn không ai đọc.</li>
  <li><strong>Chuẩn hoá đường dẫn (route normalization) trước khi gom:</strong> Ở tầng proxy/middleware, <code>/api/rooms/42/slots</code> phải được gom thành mẫu <code>/api/rooms/:id/slots</code> để nhóm theo CUJ mà không làm bùng nổ số chuỗi chỉ số (cardinality — học sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-3-chi-phi-quan-sat">Bài 9.3</a>).</li>
  <li><strong>Hai lớp sự thật (Edge LB + Synthetic từ ngoài, kiểm chéo bằng RUM):</strong> SLO chính thức và cảnh báo tốc độ đốt (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a>) chạy trên số liệu Load Balancer / Edge; probe tổng hợp độc lập từ nhiều vùng bắt sập DNS/CDN; còn Client RUM lấy mẫu giúp đối chiếu hằng quý xem số đo server còn khớp trải nghiệm thật hay không.</li>
  <li><strong>Bảo vệ dữ liệu cá nhân trong log SLI &amp; RUM:</strong> Access log và RUM beacon thu IP, <code>User-Agent</code>, mã sinh viên/user id; hãy log <code>$uri</code>/<code>$route</code> đã chuẩn hoá (không log <code>$request_uri</code> hay query chứa token/email), che hoặc băm IP, đặt thời hạn giữ log và thu tối thiểu ở RUM beacon (xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability 7.3</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log từ A–Z 16.3</a>; tại Việt Nam tự tra <strong>Luật 91/2025/QH15</strong> và <strong>Nghị định 356/2025/NĐ-CP</strong>).</li>
  <li><strong>Kiểm toán điểm mù SLI sau mọi sự cố:</strong> Bất cứ khi nào người dùng báo lỗi mà không một SLI nào chuyển đỏ, bản postmortem bắt buộc phải có một việc làm cụ thể: “Bịt điểm mù SLI” (ví dụ thêm <code>499</code> chậm, thêm Freshness SLI, hoặc thêm smoke-test bắt route 404).</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> Đúng <strong>08:04 sáng</strong> ngày mở đăng ký phòng lab trên LabFlow. Nhóm chat sinh viên nổ tin nhắn: “Em đặt phòng 10 phút rồi mà vẫn chưa thấy email mã QR xác nhận, còn trang xem lịch cứ hiện phòng trống nhưng bấm vào toàn báo hết chỗ!”. Trong khi đó, bảng điều khiển HTTP của Express vẫn xanh đẹp: <strong>Availability 99,95%</strong> và <strong>p95 = 45 ms</strong>.</p>
<ol>
  <li><strong>Tin phản ánh người dùng hơn màu xanh của log App:</strong> Rời ngay bảng Express sang đọc <strong>access log tầng Edge/nginx</strong> và <strong>chỉ số hàng đợi Redis</strong> — HTTP 200/202 trong app mù hoàn toàn trước lỗi cắt kết nối proxy, dữ liệu cache cũ và worker bị nghẽn.</li>
  <li><strong>Kiểm tra ngay hai chiều ẩn (Độ tươi &amp; Tuổi hàng đợi):</strong> Xem chiều dài hàng đợi kèm <strong>thời điểm xếp hàng của job cũ nhất</strong> (<code>LINDEX labflow:email_queue -1</code>), số job trong DLQ (<code>LLEN labflow:email_dlq</code>), và kiểm tra TTL cache hoặc độ trễ read-replica của <code>GET /api/rooms</code>.</li>
  <li><strong>Cầm máu lỗi phòng trống ảo (không kéo sập đường ghi):</strong> Ưu tiên xoá/cập nhật đúng khoá cache phòng ngay khi giao dịch đặt phòng commit hoặc rút ngắn TTL cache xuống vài giây, đồng thời bóp các truy vấn báo cáo Tầng 2. <strong>Không tự ý chuyển toàn bộ luồng đọc <code>GET /api/rooms</code> về primary giữa đỉnh mở đăng ký</strong> vì lượng đọc gấp nhiều lần lượng ghi có thể làm sập chính đường ghi đặt phòng <code>POST /api/bookings</code>; chỉ chuyển đọc về primary khi đã kiểm tra dư địa tải primary, có giới hạn tỉ lệ (rate limit) và có công tắc quay lại tức thì.</li>
  <li><strong>Khơi thông hàng đợi an toàn:</strong> Nếu worker bị tắc do SMTP chậm hoặc dính job độc, tăng số worker trong giới hạn rate limit của nhà cung cấp email, tách job lỗi sang DLQ kèm cảnh báo thay vì retry vô hạn, và tạm dừng các batch job không gấp (như bản tin tổng hợp ngày) để ưu tiên xả email xác nhận trước.</li>
  <li><strong>Bịt vĩnh viễn điểm mù sau cao điểm:</strong> Bổ sung ngay Freshness SLI cho <code>GET /api/rooms</code> và Oldest-Item Age + End-to-End Completion SLI cho hàng đợi email vào đặc tả SLO để kỳ sau cảnh báo tự nổ trong vài phút thay vì chờ sinh viên nhắn tin báo.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] “Log backend Express báo 99,98% HTTP 200 OK, nhưng người dùng cứ kêu web chết. Sao lại có chuyện vô lý thế?”</strong><br>
    <em>Trả lời mẫu:</em> Log trong app server nằm xa người dùng nhất và chỉ thấy được những request lọt tới tận tiến trình Node. Nếu DNS hỏng, Cloudflare/WAF trả <code>5xx</code>/<code>524</code>, nginx trả <code>502</code>/<code>504</code>, hay người dùng đợi lâu quá bấm tắt tab (<code>499</code>), thì Express hoặc không bao giờ thấy request đó, hoặc chạy xong muộn rồi vẫn tự ghi khống <code>200 OK</code>. Vì vậy phải đo ở Load Balancer/Edge, kẹp thêm thăm dò tổng hợp từ ngoài và đối chiếu bằng Client RUM.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Thế sao không bỏ hẳn SLI phía server, chỉ cảnh báo bằng Client RUM cho sát người dùng?” — Client RUM lẫn cả lỗi mạng 4G/Wi-Fi yếu của khách, bị ad-blocker chặn mất một phần, và endpoint nhận RUM công khai có thể bị kẻ xấu gửi dữ liệu giả; dùng LB + probe ngoài để gọi trực sẽ sạch hơn, còn RUM để kiểm chứng cảm nhận thực.<br>
    <em>Lỗi hay gặp:</em> Chỉ đoán “do cache trình duyệt” mà không nhắc tới DNS, tầng biên CDN, proxy timeout hay mã <code>499</code>.</li>
  <li><strong>[Junior / 1–2 năm] “Khi tính Availability SLI của API từ access log nginx, em xử lý <code>/healthz</code>, các mã <code>401</code>/<code>404</code> và mã <code>499</code> thế nào?”</strong><br>
    <em>Trả lời mẫu:</em> Đầu tiên phải loại <code>/healthz</code>, <code>/metrics</code> và bot quét lỗ hổng khỏi <code>valid_events</code> để không pha loãng mẫu số người dùng thật. Các mã <code>401</code>/<code>400</code>/<code>409</code> do người dùng nhập sai là phản hồi hợp lệ của server (không tính vào lỗi availability), nhưng vẫn theo dõi đột biến 4xx và chạy smoke-test tổng hợp để bắt deploy mất route <code>404</code>. Riêng mã <code>499</code> (khách đóng kết nối), các <code>499</code> chậm (<code>request_time &gt; ngưỡng độ trễ</code>) phải tính là lỗi vì người dùng bỏ cuộc do server quá chậm.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Nhỡ một lần deploy lỗi làm 100% người dùng dính HTTP <code>400</code> thì sao?” — SLI không-5xx sẽ không bắt được, nên bắt buộc phải có smoke-test tổng hợp kiểm khẳng định <code>200</code> sau deploy và cảnh báo bất thường tỉ lệ 4xx.<br>
    <em>Lỗi hay gặp:</em> Xếp toàn bộ <code>4xx</code> vào lỗi server (làm một khách gõ sai mật khẩu cũng đốt hết SLO) hoặc bỏ qua sạch mã <code>499</code>.</li>
  <li><strong>[Mid / 2–3 năm] “Vì sao các đội SRE đặt Latency SLI kiểu ‘% request dưới 300 ms’ thay vì ‘trung bình p99 các khung 10 phút dưới 300 ms’?”</strong><br>
    <em>Trả lời mẫu:</em> Bách phân vị không có tính cộng: lấy trung bình cộng p99 của 6 cửa sổ 10 phút (hoặc 10 container) ra một con số vô nghĩa che mất đỉnh lag lúc đông khách (như Demo 3 đã chứng minh, biến p99 thật 1.500 ms thành trung bình giả 514,7 ms). Đếm số request dưới ngưỡng (<code>good_fast / valid</code>) dùng các số nguyên cộng được chính xác trên mọi máy chủ, nhiều vùng và cửa sổ trượt 30 ngày, lại lắp thẳng vào công thức ngân sách lỗi.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Thế chọn con số ngưỡng 300 ms từ đâu ra?” — Dựa trên kỳ vọng trải nghiệm người dùng kết hợp phân bố độ trễ lịch sử thật (không đoán mò): tìm mốc mà vượt qua đó người dùng bắt đầu bỏ trang hoặc bấm F5 thử lại.<br>
    <em>Lỗi hay gặp:</em> Chỉ trả lời “tính p99 tốn CPU” mà không giải thích được tính không cộng được (non-additivity) khi lưu lượng giữa các cửa sổ chênh nhau.</li>
  <li><strong>[Senior / 3+ năm] “Đội mình đã đẩy việc xuất hoá đơn PDF và gửi email xác nhận ra hàng đợi bất đồng bộ trả HTTP <code>202</code>. Em sẽ đặt những SLI nào cho hành trình này, và vì sao chỉ đo độ dài hàng đợi là nguy hiểm?”</strong><br>
    <em>Trả lời mẫu:</em> HTTP <code>202</code> chỉ đo cái máy phát phiếu ở cửa. Cần đặt ba SLI cho pipeline: (1) End-to-End Completion Latency SLI (<code>% job hợp lệ xong trong &lt;= T</code> tính từ <code>enqueuedAt</code> tới lúc giao xong), (2) Freshness / Tuổi job cũ nhất đang nằm chờ (<code>now - oldest_job.enqueuedAt</code>), và (3) Correctness / DLQ SLI (<code>completed_ok / valid_enqueued</code>, kèm theo dõi hết hạn lease nếu worker treo). Chỉ đo <code>LLEN</code> cực nguy hiểm vì 1.000 job nhẹ 2 ms xả hết trong vài giây, trong khi 3 job bị deadlock kẹt cả tiếng lại không chạm ngưỡng cảnh báo độ dài.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Job lỗi payload (poison message) có nên tính trừ vào ngân sách lỗi của hàng đợi không?” — Hãy validate lược đồ đồng bộ ngay cửa API để trả <code>400</code> cho lỗi phía client, không cho rác vào hàng đợi; còn nếu job hợp lệ vẫn làm worker chết do bug backend thì <em>bắt buộc</em> tính vào Correctness SLI.<br>
    <em>Lỗi hay gặp:</em> Chỉ theo dõi CPU của worker hay <code>LLEN</code> rồi lấy HTTP <code>202</code> làm Availability SLI.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lệnh <code>BOOKING_LAT_MS=250 FRESHNESS_MAX_SEC=60 node chay/vhl-1-2-chon-sli/01-menu-sli-theo-cuj.mjs</code>. Khi siết ngưỡng đặt phòng xuống <code>250 ms</code> thì kết luận Booking Latency đổi thế nào, và vì sao nới ngưỡng Freshness lên <code>&lt;= 60s</code> làm <code>GET /api/rooms</code> chuyển sang ĐẠT nhưng vẫn còn lượt sinh viên thấy lịch cũ?</li>
  <li>Chạy <code>PROXY_TIMEOUT_MS=250 node chay/vhl-1-2-chon-sli/02-do-o-dau-app-lb-client.mjs</code>. So sánh Client Availability SLI và Client Latency SLI với lần chạy mặc định (<code>PROXY_TIMEOUT_MS=120</code>). Giải thích vì sao tăng timeout proxy kéo Availability từ <code>72,00%</code> lên <code>80,00%</code> nhưng Latency SLI lại đứng yên ở <code>72,00%</code>.</li>
  <li>Chạy <code>BOOKING_LAT_MS=200 COUNT_499_AS_BAD=0 node chay/vhl-1-2-chon-sli/03-tinh-sli-tu-access-log.mjs</code>. Bỏ qua mã <code>499</code> đã làm đẹp ảo Booking Availability thêm bao nhiêu điểm phần trăm, và Booking Latency SLI tụt từ mức nào xuống mức nào khi siết ngưỡng từ <code>300 ms</code> xuống <code>200 ms</code>?</li>
  <li>Chạy <code>PHASE_B_WORKERS=3 JOB_SLO_MS=450 node chay/vhl-1-2-chon-sli/04-sli-hang-doi-redis.mjs</code> (cần <code>cong-cu/redis-tam.mjs</code> dựng ở Bài 0.1). Vì sao Pha B lúc này đã đạt <code>100,00%</code> Correctness nhưng vẫn trượt Latency và Max Lag? Thử tìm giá trị <code>PHASE_B_WORKERS</code> nhỏ nhất để đạt sạch cả ba SLI hàng đợi.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có output chạy thật trên terminal khớp đủ 4 mốc đã kiểm chứng: (1) Booking Lat tụt xuống <strong>97,89%</strong> (<code>TRUOT LAT</code>) còn Freshness tăng lên <strong>99,00%</strong> (<code>94,050/95,000</code>, vẫn sót <strong>950</strong> lượt xem lịch cũ &gt; 60s); (2) với <code>PROXY_TIMEOUT_MS=250</code>, 8 lỗi <code>504</code> biến mất giúp Client Avail tăng lên <strong>80,00%</strong> và số <code>200</code> ảo của App giảm từ 14 xuống còn <strong>6</strong> (chỉ còn 6 lượt <code>499</code>), nhưng Client Lat giữ nguyên <strong>72,00%</strong> vì 8 request đó vẫn tốn ~220 ms (&gt; 150 ms); (3) bỏ qua <code>499</code> đẩy ảo Booking Avail từ <strong>96,50% → 97,92%</strong> (+1,42 điểm %) và siết ngưỡng xuống <code>200 ms</code> làm Booking Lat rơi từ <strong>87,75% → 63,33%</strong>; và (4) với <code>PHASE_B_WORKERS=3</code>, Correctness đạt <strong>100,00%</strong> (0 DLQ) nhưng Completion Lat chỉ khoảng <strong>58,33%</strong> và Max Lag vượt <strong>~600 ms</strong> (&gt; 350 ms) — tăng lên <code>PHASE_B_WORKERS=6</code> thì đạt cả ba SLI hàng đợi.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CUJ — Critical User Journey (Hành trình người dùng quan trọng)</span><span class="v">Một chuỗi thao tác đầu–cuối có ý nghĩa với người dùng (ví dụ đăng nhập, đặt phòng lab), dùng làm đơn vị để đặt SLI thay vì tên dịch vụ nội bộ.</span></div>
  <div class="kv"><span class="k">SLI Specification vs Implementation (Đặc tả vs Cách đo SLI)</span><span class="v">Đặc tả nêu chất lượng tốt nghĩa là gì với người dùng; cách đo chốt nguồn log/metric, bộ lọc sự kiện hợp lệ và vị trí đo cụ thể.</span></div>
  <div class="kv"><span class="k">Valid Events (Sự kiện hợp lệ)</span><span class="v">Mẫu số của SLI: các sự kiện thuộc hành trình người dùng thật sau khi đã loại health-check nội bộ, scrape metric và bot quét lỗ hổng.</span></div>
  <div class="kv"><span class="k">Freshness SLI (Chỉ báo độ tươi dữ liệu)</span><span class="v">Tỉ lệ lượt đọc hoặc kết quả pipeline có tuổi dữ liệu mới hơn ngưỡng tối đa cho phép (dùng bắt cache cũ và bản sao đọc bị trễ).</span></div>
  <div class="kv"><span class="k">RUM — Real User Monitoring (Giám sát người dùng thật)</span><span class="v">Số liệu thu trực tiếp từ trình duyệt hoặc ứng dụng di động của người dùng thật, phản ánh sát nhất mạng, DNS và trải nghiệm thực tế.</span></div>
  <div class="kv"><span class="k">Synthetic Probing (Thăm dò tổng hợp)</span><span class="v">Các lượt gọi tự động theo kịch bản từ mạng bên ngoài theo lịch cố định để phát hiện sập DNS/CDN/route ngay cả khi không có khách thật.</span></div>
  <div class="kv"><span class="k">HTTP 499 — Client Closed Request (Khách tự đóng kết nối)</span><span class="v">Mã trạng thái của nginx ghi nhận khi người dùng ngắt kết nối trước lúc server kịp trả lời — thường là triệu chứng server quá chậm.</span></div>
  <div class="kv"><span class="k">Oldest-Item Age (Tuổi công việc cũ nhất trong hàng đợi)</span><span class="v">Thời gian mà job lâu nhất đã phải nằm chờ chưa được xử lý; chỉ báo độ tươi hàng đợi đáng tin hơn nhiều so với chiều dài hàng đợi thô.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đặt mọi SLI theo từng Hành trình người dùng quan trọng (CUJ) bằng tỉ lệ cộng được <code>Good events / Valid events</code>, chọn đúng loại từ thực đơn SLI (Availability, Latency dưới ngưỡng, Freshness, Correctness, Durability/Coverage) thay vì một con số chung mờ nhạt.</li>
  <li>Chỉ đo Availability và Latency sẽ mù trước dữ liệu cũ: Demo 1 cho thấy <code>GET /api/rooms</code> đạt 99,99% Availability và 99,80% Latency nhưng trượt Freshness ở 87,00% (12.350 lượt thấy ghế trống ảo).</li>
  <li>Đo càng gần chỗ người dùng đứng càng trung thực: Demo 2 trên <code>127.0.0.1</code> chứng minh log App báo 97,73% trong khi người dùng chỉ được 72,00% (bỏ sót <code>502</code> tầng biên, lỗi không kết nối được tới edge và ghi khống <code>200</code> cho 14 lượt <code>504</code>/<code>499</code>). Kết hợp SLI tại Load Balancer với Synthetic Probe từ ngoài và kiểm chéo bằng Client RUM.</li>
  <li>Khi tính SLI từ access log, loại sạch <code>/healthz</code>, <code>/metrics</code> và bot quét khỏi <code>valid_events</code>, phân loại đúng <code>4xx</code> người dùng so với <code>499</code> chậm, và luôn gộp bằng tổng sự kiện thô — tuyệt đối không lấy trung bình cộng SLI hay trung bình p99 giữa các cửa sổ.</li>
  <li>Với việc chạy nền và hàng đợi, HTTP <code>202 Accepted</code> chỉ đo máy phát số thứ tự: Demo 4 trên Redis 8.2.2 thật cho thấy HTTP 202 xanh 100,00% nhưng Completion Latency chỉ còn 17,50%, lag 2.181,8 ms và 10% rơi DLQ; hãy đo Tuổi job cũ nhất, Độ trễ hoàn tất đầu–cuối và Tỉ lệ DLQ.</li>
  <li>Bảo vệ SLI trước cả kẻ xấu: loại nhiễu 4xx/429 của bot khỏi mẫu số hợp lệ và không bao giờ gọi trực hay tự động lùi bản chỉ dựa vào gói tin RUM công khai chưa xác thực.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Service Level Objectives (Chương 4)</span><span class="lc-sub">Tài liệu gốc về cách chọn SLI hướng người dùng, vì sao tránh độ trễ trung bình và chuẩn hoá định nghĩa SLI.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">The Site Reliability Workbook — Implementing SLOs &amp; SLI Menu</span><span class="lc-sub">Hướng dẫn chi tiết tách đặc tả SLI khỏi cách triển khai, phủ đủ API đồng bộ, độ tươi dữ liệu và hàng đợi/pipeline.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Thực hành chuẩn về giám sát sức khoẻ hệ thống từ tầng biên tới backend và kết hợp canary tổng hợp với telemetry.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Chi tiết sự cố ngày 04/10/2021</span><span class="lc-sub">Postmortem chính thức cho thấy khi DNS/BGP rút lui, độ sẵn sàng phía người dùng rơi về 0% dù máy chủ bên trong vẫn chạy.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Sự cố ngày 18/11/2025</span><span class="lc-sub">Báo cáo chính thức minh hoạ lỗi 5xx ở tầng biên không xuất hiện trong SLI lỗi của máy chủ gốc (origin chỉ thấy lưu lượng tụt bất thường).</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham khảo các lệnh Redis Lists và Streams (<code>LPUSH</code>, <code>RPOP</code>, <code>LINDEX</code>, <code>LLEN</code>) dùng dựng và đo hàng đợi thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Error budgets as a decision tool: freezes, release trains and burn-rate alerts|||1.3 — Ngân sách lỗi như công cụ ra quyết định: đóng băng, nhịp phát hành và cảnh báo tốc độ đốt",
      slug: "vhl-1-3-ngan-sach",
      type: "LESSON",
      isFreePreview: true,
      description: "Biến ngân sách lỗi thành công cụ ra quyết định hằng ngày: nối số dư ngân sách với nhịp phát hành (release train) và đóng băng theo bậc, tính cảnh báo tốc độ đốt đa cửa sổ kèm chốt lưu lượng thấp từ 72 giờ access log JSONL, chạy thật Cổng phát hành HTTP có ngoại lệ bản vá bảo mật P0 kèm sổ kiểm toán SQL, và kiểm toán 4 vai trò đồng ký chính sách.",
      // tiêu đề Gemini đề xuất (chưa dùng): 1.3 — Error budgets as a decision tool: freezes, release trains & burn-rate alerts|||1.3 — Ngân sách lỗi để ra quyết định: đóng băng, nhịp phát hành & cảnh báo tốc độ đốt
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Error Budget Policy, Release Trains &amp; Burn-Rate Operations</span>
<h2>Turn your error budget into a decision engine: freezes, release trains, security exceptions, and signed governance</h2>
<p class="lead">In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a> you saw what each “nine” costs in downtime minutes and staffing, and in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a> you built honest SLIs per user journey. Yet measuring an error budget on a dashboard changes nothing if nobody changes behavior when the budget runs dry. In this lesson you will turn the error budget into an automated operational rulebook: pairing remaining budget with fixed <strong>release trains</strong> and graduated <strong>feature freezes</strong>, computing <strong>multi-window, multi-burn-rate alerts</strong> directly from 72 hours of structured LabFlow access logs (including the 3 AM low-traffic trap), running a live <strong>HTTP Release Gate</strong> backed by an SQL audit ledger on <code>127.0.0.1</code> that allows verified <strong>P0 security patches</strong> while blocking disguised features and unguarded config edits, and auditing who must co-sign the policy so it survives executive pressure.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring 9.3 — SLOs, error budgets &amp; burn rates</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — SLOs, error budgets &amp; designing for failure</a>: the basic SLI/SLO/error-budget definitions, the 30-day downtime table (99% to 99.99%), basic PromQL burn-rate rules, and the rolling-window recovery quirk. We will <strong>not</strong> repeat those basics here. This lesson goes deeper on the <strong>daily operational mechanics</strong>: wiring error budgets into release trains and CI/CD deploy gates, computing multi-window burn-rate detection/reset times from real access logs (plus low-traffic guards), carving out tamper-proof exceptions for P0 security patches, and establishing cross-functional sign-off governance.</p></div>

<h3>1. Budget remaining = room to take risks; budget empty = reliability first (and how release trains enforce it)</h3>
<p>Think of an error budget like a city railway’s monthly schedule paired with a household spending limit. Every month you start with a fixed allowance of risk — say, <strong>0.1%</strong> of valid booking requests for a <strong>99.9% SLO</strong> on LabFlow’s <code>POST /api/bookings</code>. When your wallet still holds 80% of that budget, you are <em>supposed</em> to spend part of it: shipping new features, refactoring legacy Express middleware, running database upgrades (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-2-nang-cap-pg">Lesson 10.2</a>), or running controlled chaos drills (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Lesson 11.1</a>). When the wallet hits zero, you do not hold a two-hour emotional meeting arguing whether the next feature is “safe enough.” The pre-agreed rule triggers automatically: <strong>new feature launches pause until reliability recovers</strong>.</p>

<p>To make that rule work smoothly in everyday engineering, large teams combine error budgets with <strong>Release Trains</strong> (fixed-schedule departures — for example, every Tuesday and Thursday at 10:00, or daily at 14:00). Imagine a commuter train departing Hanoi station at exactly 10:00: if your feature PR passes all tests by 09:45, it boards the 10:00 train; if it misses the cut, nobody delays the train or launches an emergency ad-hoc deploy — it simply catches the next scheduled train. Pairing a release train with your error budget turns “ship vs. freeze” from a jarring binary switch into four calm, predictable operating gears:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Band 1 · GREEN</span><span class="lz-t">&gt; 50% budget left</span><span class="lz-d">Normal release train cadence (e.g., Tue &amp; Thu). Features, planned migrations, and controlled chaos experiments run freely with standard canary steps.</span></div>
  <div class="lz-step"><span class="lz-k">Band 2 · YELLOW</span><span class="lz-t">20%–50% budget left</span><span class="lz-d">Keep fixed train times, cut batch size in half, enforce mandatory canary stages with longer soak times, and require explicit rollback plans before boarding.</span></div>
  <div class="lz-step"><span class="lz-k">Band 3 · ORANGE</span><span class="lz-t">0%–20% budget left (&gt; 0%)</span><span class="lz-d">Slow train to once per week (low-risk fixes only). Postpone large refactors and allocate &gt;= 50% of sprint capacity to reliability engineering.</span></div>
  <div class="lz-step"><span class="lz-k">Band 4 · RED</span><span class="lz-t">&lt;= 0% (or P0 burn)</span><span class="lz-d"><strong>Feature Freeze</strong>: CI/CD blocks feature PRs and non-urgent config edits. Only verified P0 security patches, root-cause reliability fixes, and data-safety fixes ship (until the documented exit criteria in Section 3 are met).</span></div>
</div>

<p>Notice one subtle rule that Google’s <em>Site Reliability Workbook</em> emphasizes alongside the 0% floor: the <strong>single-incident postmortem cap</strong> (for example, if any single outage burns <strong>&gt;= 20%</strong> of your 30-day budget, the team must write a blameless postmortem and ship at least one P0 preventative action item — even if 65% of the monthly budget is still left). Why? Because waiting until you have five 20% outages in one month before fixing a broken deploy script guarantees a brutal freeze later.</p>

<div class="note-ct"><p><strong>Real incidents from cuongthai.com (no release train &amp; no automated release gate):</strong> On <strong>19–20/08/2026</strong>, during desktop app releases, multiple concurrent sessions triggered releases at once — producing <strong>11 version bumps in 4.5 hours</strong>, versions bumped that were never actually published, and one version built twice overwriting the same release. Crucially, GitHub Actions <code>concurrency:</code> only <em>queued</em> duplicate runs rather than blocking them. The permanent fix was a single release script checking “no build currently in flight” and “this version was never published,” backed by a second workflow gate (and on <strong>23/09/2026</strong>, a deploy script pushed live <code>HEAD</code> instead of the exact deployed commit SHA, leaking 26 undeployed commits to GitHub — fixed by pinning the SHA at release start). Earlier, on <strong>18/08/2026</strong>, an Alpine/musl Dockerfile mismatch caused a ~7-minute <code>502</code> outage (burning ~16% of a 99.9% monthly time budget in one shot). A disciplined release train with an automated gate turns all three failure modes from human memory into machine checks.</p></div>

<p>And what if your team ends <strong>three consecutive months with &gt; 80% error budget untouched</strong>? That is <em>not</em> a trophy — it is a warning signal. Under-spending your budget means one of two things: either your team is shipping too slowly out of fear (leaving product value on the table and postponing essential upgrades or chaos drills), or your SLO is looser than reality and you risk falling into the <strong>Over-achievement Trap</strong> you met in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a> (downstream teams secretly assume you are 99.99% reliable even though you only promised 99.5%). Deliberately “spending” excess budget on PostgreSQL major upgrades, failover drills, and faster release trains keeps the system resilient without surprising anyone.</p>

<h4>Run it yourself — Demo 1: LabFlow’s 30-day Error Budget Policy &amp; Release Train Engine</h4>
<p>Save as <code>chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs</code> and run on Node 22+ (no external packages). Here <strong>Tier</strong> refers to service criticality as classified in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Lesson 0.2</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a> (<strong>Tier 0</strong> = mission-critical login/booking flows like <code>POST /api/bookings</code>; <strong>Tier 1</strong> = important but more tolerant flows like room listing <code>GET /api/rooms</code>; <strong>Tier 2</strong> = secondary reporting/background jobs). The script tracks an <strong>assumed</strong> monthly volume of 1,200,000 valid requests on <code>POST /api/bookings</code> across four checkpoints, applies both the 4-band release train policy and the 20% single-incident postmortem trigger, and audits an under-spent Tier 1 journey (<code>GET /api/rooms</code> with an <strong>assumed</strong> volume of 800,000 requests/month):</p>

<pre><code class="language-javascript">// chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs
// Simulates LabFlow's 30-day rolling Error Budget Policy and Release Train engine —
// outputs GREEN / YELLOW / ORANGE / RED operating bands, single-incident postmortem trigger,
// and detects unused error budget (under-spending).
// Run on Node 22+ (zero external packages):
//   node chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs
// Try overriding assumptions via environment variables:
//   SLO_TARGET=99.95 SINGLE_INCIDENT_CAP_PCT=20 EXTRA_BAD_EVENTS=250 node chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs

const SLO_TARGET = Number(process.env.SLO_TARGET ?? 99.9);
const SINGLE_INCIDENT_CAP_PCT = Number(process.env.SINGLE_INCIDENT_CAP_PCT ?? 20);
const EXTRA_BAD_EVENTS = Number(process.env.EXTRA_BAD_EVENTS ?? 0);

const errorBudgetFraction = (100 - SLO_TARGET) / 100;
const MONTHLY_VALID_REQUESTS = 1_200_000; // Assumed LabFlow volume: 1.2M POST /api/bookings per 30 days
const TOTAL_ALLOWED_BAD = Math.round(MONTHLY_VALID_REQUESTS * errorBudgetFraction);

// Synthetic 30-day scenario checkpoints (illustrative model, not live university telemetry)
const checkpoints = [
  {
    day: 'Ngay 05',
    event: 'Chay em sau khi on dinh dau ky',
    cumBad: 140,
    maxSingleIncidentBad: 60,
  },
  {
    day: 'Ngay 12',
    event: 'Loi pool PostgreSQL nhe 18 phut + 1 dot tang tai',
    cumBad: 680,
    maxSingleIncidentBad: 210,
  },
  {
    day: 'Ngay 19',
    event: 'Deploy thieu index lam cham timeout 12 phut',
    cumBad: 1020 + EXTRA_BAD_EVENTS,
    maxSingleIncidentBad: 310 + EXTRA_BAD_EVENTS,
  },
  {
    day: 'Ngay 24',
    event: 'Migration khoi chay nham gio cao diem -&gt; dot sach ngan sach',
    cumBad: 1320 + EXTRA_BAD_EVENTS,
    maxSingleIncidentBad: 300,
  },
];

function evaluatePolicy(cumBad, maxSingleBad) {
  const remainingBad = TOTAL_ALLOWED_BAD - cumBad;
  const remainingPct = (remainingBad / TOTAL_ALLOWED_BAD) * 100;
  const singleSharePct = (maxSingleBad / TOTAL_ALLOWED_BAD) * 100;

  let band = 'GREEN';
  let releaseTrain = 'Chuyen tau thu 3 &amp; thu 5 (binh thuong)';
  let canaryRule = 'Canary 5% -&gt; 25% -&gt; 100% (u 15 phut)';
  let action = 'Duoc day tinh nang moi, refactor, chaos drill co kiem soat';

  if (remainingPct &lt;= 0) {
    band = 'RED (FREEZE)';
    releaseTrain = 'DONG BANG chuyen tau tinh nang (Feature Freeze)';
    canaryRule = 'Chi P0 Bao mat + Sua do tin cay (bat buoc canary + review kep)';
    action = '100% uu tien xu ly nguyen nhan dot ngan sach; chan PR tinh nang moi';
  } else if (remainingPct &lt;= 20) {
    band = 'ORANGE';
    releaseTrain = 'Giam nhip con 1 chuyen/tuan (chi PR nho, rui ro thap)';
    canaryRule = 'Canary 1% -&gt; 5% -&gt; 25% -&gt; 100% (u 60 phut moi bac)';
    action = 'Hoan refactor/migration lon; don &gt;= 50% sprint vao do tin cay';
  } else if (remainingPct &lt;= 50) {
    band = 'YELLOW';
    releaseTrain = 'Giu chuyen tau co dinh, giam mot nua kich thuoc moi chuyen';
    canaryRule = 'Canary bat buoc 5% -&gt; 20% -&gt; 100% (u 30 phut)';
    action = 'Siet review &amp; smoke-test; co ke hoach rollback truoc khi len tau';
  }

  const postmortemRequired = singleSharePct &gt;= SINGLE_INCIDENT_CAP_PCT;
  return { remainingBad, remainingPct, singleSharePct, band, releaseTrain, canaryRule, action, postmortemRequired };
}

console.log(&#96;=== CHINH SACH NGAN SACH LOI &amp; NHIP PHAT HANH (LABFLOW — POST /api/bookings) ===&#96;);
console.log(&#96;SLO muc tieu           : &#36;{SLO_TARGET}% tren 30 ngay (ti le loi cho phep = &#36;{(errorBudgetFraction * 100).toFixed(3)}%)&#96;);
console.log(&#96;Tong luot hop le (30d) : &#36;{MONTHLY_VALID_REQUESTS.toLocaleString('en-US')} request -&gt; Ngan sach toi da = &#36;{TOTAL_ALLOWED_BAD} request loi&#96;);
console.log(&#96;Nguong 1 vu bat buoc P0 postmortem: &gt;= &#36;{SINGLE_INCIDENT_CAP_PCT}% ngan sach thang (&#36;{Math.ceil(TOTAL_ALLOWED_BAD * SINGLE_INCIDENT_CAP_PCT / 100)} loi)&#92;n&#96;);

for (const cp of checkpoints) {
  const res = evaluatePolicy(cp.cumBad, cp.maxSingleIncidentBad);
  console.log(&#96;[&#36;{cp.day}] &#36;{cp.event}&#96;);
  console.log(&#96;  Loi tich luy 30d : &#36;{cp.cumBad}/&#36;{TOTAL_ALLOWED_BAD} | Con lai: &#36;{res.remainingBad} (&#36;{res.remainingPct.toFixed(1)}%) -&gt; TRANG THAI: &#36;{res.band}&#96;);
  console.log(&#96;  Vu nang nhat     : &#36;{cp.maxSingleIncidentBad} loi (&#36;{res.singleSharePct.toFixed(1)}% ngan sach) -&gt; Postmortem bat buoc: &#36;{res.postmortemRequired ? 'CO (vuot nguong 1 vu!)' : 'Khong'}&#96;);
  console.log(&#96;  Nhip phat hanh   : &#36;{res.releaseTrain}&#96;);
  console.log(&#96;  Quy tac canary   : &#36;{res.canaryRule}&#96;);
  console.log(&#96;  Quyet dinh       : &#36;{res.action}&#92;n&#96;);
}

// Check the opposite condition: under-spent / unused error budget
// Assumed LabFlow volume for GET /api/rooms (Tier 1): 800,000 valid requests / 30 days (illustrative assumption)
const tier1Slo = 99.5;
const TIER1_MONTHLY_REQUESTS = 800_000;
const tier1Allowed = Math.round(TIER1_MONTHLY_REQUESTS * ((100 - tier1Slo) / 100)); // 4,000 allowed errors
const tier1ActualBad = 65; // assumed actual: only 65 errors (99.992%)
const tier1RemainingPct = ((tier1Allowed - tier1ActualBad) / tier1Allowed) * 100;

console.log('=== KIEM TRA NGAN SACH DU THUA (LABFLOW — GET /api/rooms, Tier 1) ===');
console.log(&#96;SLO cam ket: &#36;{tier1Slo}% (cho phep &#36;{tier1Allowed} loi) | Thuc te 3 thang lien: &#36;{tier1ActualBad} loi/thang (99.992%)&#96;);
console.log(&#96;Ngan sach con thua: &#36;{tier1RemainingPct.toFixed(2)}% (&gt; 80% trong 3 thang lien tiep)&#96;);
console.log('=&gt; Goi y van hanh: Dung phan du de nang cap PostgreSQL/Node, dien tap Chaos Engineering, tang nhip phat hanh, HOAC siet SLO len 99.9% neu nguoi dung that su can.');</code></pre>

<p>Real deterministic output measured on the authoring machine (macOS arm64, Node v26.8.1 — with the same inputs your machine will print the exact same numbers):</p>
<div class="out">=== CHINH SACH NGAN SACH LOI &amp; NHIP PHAT HANH (LABFLOW — POST /api/bookings) ===
SLO muc tieu           : 99.9% tren 30 ngay (ti le loi cho phep = 0.100%)
Tong luot hop le (30d) : 1,200,000 request -&gt; Ngan sach toi da = 1200 request loi
Nguong 1 vu bat buoc P0 postmortem: &gt;= 20% ngan sach thang (240 loi)

[Ngay 05] Chay em sau khi on dinh dau ky
  Loi tich luy 30d : 140/1200 | Con lai: 1060 (88.3%) -&gt; TRANG THAI: GREEN
  Vu nang nhat     : 60 loi (5.0% ngan sach) -&gt; Postmortem bat buoc: Khong
  Nhip phat hanh   : Chuyen tau thu 3 &amp; thu 5 (binh thuong)
  Quy tac canary   : Canary 5% -&gt; 25% -&gt; 100% (u 15 phut)
  Quyet dinh       : Duoc day tinh nang moi, refactor, chaos drill co kiem soat

[Ngay 12] Loi pool PostgreSQL nhe 18 phut + 1 dot tang tai
  Loi tich luy 30d : 680/1200 | Con lai: 520 (43.3%) -&gt; TRANG THAI: YELLOW
  Vu nang nhat     : 210 loi (17.5% ngan sach) -&gt; Postmortem bat buoc: Khong
  Nhip phat hanh   : Giu chuyen tau co dinh, giam mot nua kich thuoc moi chuyen
  Quy tac canary   : Canary bat buoc 5% -&gt; 20% -&gt; 100% (u 30 phut)
  Quyet dinh       : Siet review &amp; smoke-test; co ke hoach rollback truoc khi len tau

[Ngay 19] Deploy thieu index lam cham timeout 12 phut
  Loi tich luy 30d : 1020/1200 | Con lai: 180 (15.0%) -&gt; TRANG THAI: ORANGE
  Vu nang nhat     : 310 loi (25.8% ngan sach) -&gt; Postmortem bat buoc: CO (vuot nguong 1 vu!)
  Nhip phat hanh   : Giam nhip con 1 chuyen/tuan (chi PR nho, rui ro thap)
  Quy tac canary   : Canary 1% -&gt; 5% -&gt; 25% -&gt; 100% (u 60 phut moi bac)
  Quyet dinh       : Hoan refactor/migration lon; don &gt;= 50% sprint vao do tin cay

[Ngay 24] Migration khoi chay nham gio cao diem -&gt; dot sach ngan sach
  Loi tich luy 30d : 1320/1200 | Con lai: -120 (-10.0%) -&gt; TRANG THAI: RED (FREEZE)
  Vu nang nhat     : 300 loi (25.0% ngan sach) -&gt; Postmortem bat buoc: CO (vuot nguong 1 vu!)
  Nhip phat hanh   : DONG BANG chuyen tau tinh nang (Feature Freeze)
  Quy tac canary   : Chi P0 Bao mat + Sua do tin cay (bat buoc canary + review kep)
  Quyet dinh       : 100% uu tien xu ly nguyen nhan dot ngan sach; chan PR tinh nang moi

=== KIEM TRA NGAN SACH DU THUA (LABFLOW — GET /api/rooms, Tier 1) ===
SLO cam ket: 99.5% (cho phep 4000 loi) | Thuc te 3 thang lien: 65 loi/thang (99.992%)
Ngan sach con thua: 98.38% (&gt; 80% trong 3 thang lien tiep)
=&gt; Goi y van hanh: Dung phan du de nang cap PostgreSQL/Node, dien tap Chaos Engineering, tang nhip phat hanh, HOAC siet SLO len 99.9% neu nguoi dung that su can.</div>

<p>Read the progression from Day 05 to Day 24: notice how the team did <em>not</em> slam from 100 km/h straight into a brick wall on Day 24. On Day 12 (43.3% left) the release train shrank batch sizes; on Day 19 (15.0% left, plus a single 310-error outage = 25.8% of the monthly budget) it triggered a mandatory postmortem and shifted half the sprint to reliability. And notice the trade-off of choosing <strong>99.9% vs. 99.95%</strong>: in Practice step 1, raising LabFlow’s SLO to 99.95% cuts the budget in half (1,200 → 600 errors), forcing a Feature Freeze way back on <strong>Day 12</strong> instead of Day 24. Tighter SLOs buy marginal uptime at the direct price of much earlier, more frequent feature freezes.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating a Feature Freeze as “stop pushing app code only” while letting config, feature-flag, and content changes fly straight to production.</strong> Users do not care whether an outage came from a TypeScript commit or a JSON config file. Two landmark public outages prove this brutally: on <strong>19/07/2024</strong>, CrowdStrike pushed a Rapid Response Content file (Channel File 291) that bypassed staged rollout and crashed an estimated <strong>8.5 million</strong> Windows machines (per Microsoft’s official update); on <strong>18/11/2025</strong>, a ClickHouse permission change at Cloudflare caused an auto-generated Bot Management feature file to nearly double past a 200-feature limit in the FL2 Rust proxy, triggering global <code>5xx</code> errors from 11:20 UTC until core recovery at 14:30 UTC (full recovery 17:06 UTC). Your Error Budget Policy must treat <strong>code deploys, database migrations, config files, and data/rule updates</strong> as the exact same class of risk (studied further in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">Lesson 4.1</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Lesson 4.5</a>).</p></div>

<h3>2. Multi-window, multi-burn-rate alerts computed from real access logs (and the 3 AM low-traffic trap)</h3>
<p>Imagine installing a fire alarm in an apartment building. If it only checks “is there smoke right now for 30 seconds?”, every burnt piece of toast wakes 200 residents at midnight. Conversely, if it only checks “was the average smoke over the past 1 hour high?”, then even after firefighters put out a 10-minute kitchen fire, the alarm screams for another 50 minutes while the 1-hour average slowly decays! Good fire alarms require <em>both</em> a sustained rise and current active smoke so they catch real fires fast and go quiet minutes after the fire is out.</p>

<p>That exact intuition drives <strong>Multi-Window, Multi-Burn-Rate Alerting</strong> from Chapter 5 of Google’s <em>Site Reliability Workbook</em> (2018). Recall from Observability 9.3 that <code>burn_rate = observed_error_rate / (1 - SLO)</code>. How do burn rate, monthly budget %, and the <code>1/12</code> window ratio connect mathematically? A 30-day rolling window has <code>30 × 24 = 720 hours</code>. At <code>burn_rate = 1×</code>, you consume 100% of the budget in 720h; therefore at <strong>14.4×</strong>, 1 hour consumes <code>14.4 × 1h / 720h = 0.02 = 2%</code> of the monthly budget (exhausting 100% in <code>720 / 14.4 = 50h</code>). Likewise, <code>6.0 × 6h / 720h = 5%</code>, <code>3.0 × 24h / 720h = 10%</code>, and <code>1.0 × 72h / 720h = 10%</code>. And pairing each <strong>long window</strong> with a <strong>short window of 1/12 its length</strong> (<code>1h / 12 = 5m</code>, <code>6h / 12 = 30m</code>, <code>24h / 12 = 2h</code>, <code>72h / 12 = 6h</code>) via logical <code>AND</code> ensures the alert clears in roughly 1/12 of the long window once errors stop. To balance <strong>Detection Time</strong>, <strong>Reset Time</strong>, <strong>Precision</strong> (low false alarms), and <strong>Recall</strong> (catching both sudden crashes and slow leaks), stack four paired rules under a <strong>minimum traffic volume guard</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Guard · Min Events</span><span class="lz-v">Require <code>valid_events_5m &gt;= MIN_EVENTS_5M</code> (e.g., 50 requests) before fast-burn paging fires — kills 03:00 AM false pages when 4 errors out of 20 requests look like a 200× burn rate.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 1 · Fast Burn (PAGE)</span><span class="lz-v"><code>1h AND 5m &gt;= 14.4×</code> (2% of 30d budget in 1h; exhausts 100% in ~50h). Detects sharp outages in ~5 min and auto-resets ~4–5 min after recovery.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Medium Burn (PAGE)</span><span class="lz-v"><code>6h AND 30m &gt;= 6.0×</code> (5% of 30d budget in 6h; exhausts 100% in 5 days). Catches steady leaks (0.6%–1.4% errors at 99.9% SLO) that slip under 14.4×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Daily Burn (URGENT TICKET)</span><span class="lz-v"><code>24h AND 2h &gt;= 3.0×</code> (10% of 30d budget in 24h; exhausts 100% in 10 days). Creates a same-day engineering ticket without waking anyone at night.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4 · Slow Burn (TICKET)</span><span class="lz-v"><code>72h AND 6h &gt;= 1.0×</code> (10% of 30d budget in 3 days; exhausts 100% in 30 days). Flags chronic low-grade errors for the next sprint before the month silently fails.</span></div>
</div>

<h4>Run it yourself — Demo 2: Computing all 4 burn-rate tiers from a 72-hour JSONL access log</h4>
<p>Save as <code>chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs</code> and run on Node 22+. The script generates and reads back a 4,320-line structured JSONL log (<code>labflow-72h-access.jsonl</code>, 1 minute per line across 72 hours) embedding five real-world patterns: (A) a 03:04 AM low-traffic 4-error blip, (B) a 2-minute transient 5% spike, (C) a 15-minute 12% peak outage comparing single-window <code>1h</code> vs. paired <code>1h AND 5m</code> reset time, (D) a 6-hour 0.75% pool leak, and (E) a chronic 0.14% background leak:</p>

<pre><code class="language-javascript">// chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs
// Generates and parses a 72-hour (4,320-line) LabFlow JSONL access log to compute
// Multi-Window, Multi-Burn-Rate alerts (Google SRE Workbook, Chapter 5):
//   - Proves a single 1h window hangs for ~54 min after recovery while 1h AND 5m resets in ~4 min
//   - Proves the 03:00 AM low-traffic trap (4/20 errors = 200x burn!) and MIN_EVENTS_5M guard
// Run on Node 22+:
//   node chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs
// Try overriding via env vars:
//   SLO_TARGET=99.95 MIN_EVENTS_5M=0 node chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOG_PATH = path.join(DIR, 'labflow-72h-access.jsonl');

const SLO_TARGET = Number(process.env.SLO_TARGET ?? 99.9);
const MIN_EVENTS_5M = Number(process.env.MIN_EVENTS_5M ?? 50);
const BUDGET = (100 - SLO_TARGET) / 100; // 0.001 for 99.9%
const TOTAL_MIN = 72 * 60; // 4,320 minutes = 72 hours

// 1. Generate a 72-hour per-minute JSONL access log (synthetic LabFlow traffic model)
const baseTs = Date.UTC(2026, 9, 1, 0, 0, 0);
const lines = [];

for (let m = 0; m &lt; TOTAL_MIN; m++) {
  const hourOfDay = Math.floor(m / 60) % 24;
  // Daytime traffic ~120 req/min; late night (02:00-04:00) ~4 req/min
  let valid = hourOfDay &gt;= 2 &amp;&amp; hourOfDay &lt;= 4 ? 4 : 120;
  let bad = 0;

  // Mild chronic background errors (~0.14% over 72h -&gt; caught by Slow Burn 72h &amp; 6h)
  if (valid &gt;= 100 &amp;&amp; m % 6 === 0) bad += 1;

  // Scenario A (Hour 03 — min 181..184, low traffic): only 20 req in 5m, 4 return 502!
  // Both 5m (20% = 200x) AND 1h (4/240 = 1.67% = 16.7x) exceed 14.4x without MIN_EVENTS_5M!
  if (m &gt;= 181 &amp;&amp; m &lt;= 184) {
    valid = 4;
    bad = 1;
  }

  // Scenario B (Hour 14 — min 840..841): 2-minute transient 5% spike (6/120) -&gt; NOISE
  if (m &gt;= 840 &amp;&amp; m &lt;= 841) {
    valid = 120;
    bad = 6;
  }

  // Scenario C (Hour 32 — min 1920..1934): 15-minute 12% peak outage (18/150) -&gt; FAST BURN
  if (m &gt;= 1920 &amp;&amp; m &lt;= 1934) {
    valid = 150;
    bad = 18;
  }

  // Scenario D (Hours 48..54 — min 2880..3239): 6-hour 0.75% pool leak (1/130) -&gt; MEDIUM BURN
  if (m &gt;= 2880 &amp;&amp; m &lt; 3240) {
    valid = 130;
    bad = 1;
  }

  const ts = new Date(baseTs + m * 60_000).toISOString();
  lines.push(JSON.stringify({ ts, min: m, route: 'POST /api/bookings', valid, bad }));
}

fs.writeFileSync(LOG_PATH, lines.join('&#92;n') + '&#92;n', 'utf8');

// 2. Read JSONL back from disk and use prefix sums for O(1) sliding-window evaluation
const records = fs
  .readFileSync(LOG_PATH, 'utf8')
  .trim()
  .split('&#92;n')
  .map((l) =&gt; JSON.parse(l));

const prefValid = new Array(records.length + 1).fill(0);
const prefBad = new Array(records.length + 1).fill(0);
for (let i = 0; i &lt; records.length; i++) {
  prefValid[i + 1] = prefValid[i] + records[i].valid;
  prefBad[i + 1] = prefBad[i] + records[i].bad;
}

function windowStats(endIdx, winMin) {
  const startIdx = Math.max(0, endIdx - winMin + 1);
  const valid = prefValid[endIdx + 1] - prefValid[startIdx];
  const bad = prefBad[endIdx + 1] - prefBad[startIdx];
  const errRate = valid &gt; 0 ? bad / valid : 0;
  const burnRate = errRate / BUDGET;
  return { valid, bad, errRate, burnRate };
}

// 4 Multi-Window, Multi-Burn-Rate rules (Google SRE Workbook, Chapter 5)
const rules = [
  { name: 'FAST_PAGE  (1h &amp; 5m &gt;= 14.4x)', longMin: 60, shortMin: 5, threshold: 14.4, severity: 'PAGE' },
  { name: 'MED_PAGE   (6h &amp; 30m &gt;= 6.0x)', longMin: 360, shortMin: 30, threshold: 6.0, severity: 'PAGE' },
  { name: 'DAY_TICKET (24h &amp; 2h &gt;= 3.0x)', longMin: 1440, shortMin: 120, threshold: 3.0, severity: 'TICKET_URGENT' },
  { name: 'SLOW_TICKET(72h &amp; 6h &gt;= 1.0x)', longMin: 4320, shortMin: 360, threshold: 1.0, severity: 'TICKET' },
];

console.log(&#96;Da sinh va doc lai &#36;{records.length} dong JSONL tu chay/vhl-1-3-ngan-sach/labflow-72h-access.jsonl&#96;);
console.log(&#96;Cau hinh: SLO = &#36;{SLO_TARGET}% (budget = &#36;{(BUDGET * 100).toFixed(3)}%) | Chot luu luong toi thieu 5m = &#36;{MIN_EVENTS_5M} req&#92;n&#96;);

// --- Check Scenario A: 03:04 AM low-traffic trap (min 184) ---
const aShort = windowStats(184, 5);
const aLong = windowStats(184, 60);
const unguarded3amFire = aShort.burnRate &gt;= 14.4 &amp;&amp; aLong.burnRate &gt;= 14.4;
const guarded3amFire = aShort.valid &gt;= MIN_EVENTS_5M &amp;&amp; aShort.burnRate &gt;= 14.4 &amp;&amp; aLong.burnRate &gt;= 14.4;
console.log('=== KICH BAN A (Phut 184, 03:04 sang — Bay luu luong thap) ===');
console.log(&#96;  Cua so 5m  : &#36;{aShort.bad}/&#36;{aShort.valid} loi = &#36;{(aShort.errRate * 100).toFixed(2)}% -&gt; burn = &#36;{aShort.burnRate.toFixed(1)}x&#96;);
console.log(&#96;  Cua so 1h  : &#36;{aLong.bad}/&#36;{aLong.valid} loi = &#36;{(aLong.errRate * 100).toFixed(2)}% -&gt; burn = &#36;{aLong.burnRate.toFixed(1)}x&#96;);
console.log(&#96;  Kep 1h&amp;5m KHONG chot MIN_EVENTS : &#36;{unguarded3amFire ? 'NO COI 3H SANG (BAO DONG GIA chi vi 4 request!)' : 'Khong no'}&#96;);
console.log(&#96;  Kep 1h&amp;5m CO chot MIN_EVENTS=&#36;{MIN_EVENTS_5M} : &#36;{guarded3amFire ? 'NO COI 3H SANG!' : 'DA CHAN NHIU (Khong danh thuc oan)'}&#92;n&#96;);

// --- Check Scenario B: 2-minute transient spike (min 840..841) ---
const bShort = windowStats(841, 5);
const bLong = windowStats(841, 60);
console.log('=== KICH BAN B (Phut 840..841 — Gai ngan 2 phut 5% loi) ===');
console.log(&#96;  Cua so 5m  : &#36;{bShort.bad}/&#36;{bShort.valid} loi = &#36;{(bShort.errRate * 100).toFixed(2)}% -&gt; burn = &#36;{bShort.burnRate.toFixed(1)}x (&#36;{bShort.burnRate &gt;= 14.4 ? 'VUOT' : 'duoi'} 14.4x)&#96;);
console.log(&#96;  Cua so 1h  : &#36;{bLong.bad}/&#36;{bLong.valid} loi = &#36;{(bLong.errRate * 100).toFixed(2)}% -&gt; burn = &#36;{bLong.burnRate.toFixed(1)}x (&#36;{bLong.burnRate &gt;= 14.4 ? 'VUOT' : 'duoi'} 14.4x)&#96;);
console.log(&#96;  Ket qua 1h AND 5m          : &#36;{bShort.burnRate &gt;= 14.4 &amp;&amp; bLong.burnRate &gt;= 14.4 ? 'NO COI' : 'BO QUA AN TOAN (cua so dai loc gai thoang qua)'}&#92;n&#96;);

// --- Check Scenario C: 15-minute peak outage (min 1920..1934) — Single-Window 1h vs Paired 1h &amp; 5m ---
let singleStart = -1, singleEnd = -1;
let multiStart = -1, multiEnd = -1;
for (let m = 1920; m &lt;= 2010; m++) {
  const s1h = windowStats(m, 60);
  const s5m = windowStats(m, 5);
  const hitSingle = s1h.burnRate &gt;= 14.4;
  const hitMulti = s5m.valid &gt;= MIN_EVENTS_5M &amp;&amp; s1h.burnRate &gt;= 14.4 &amp;&amp; s5m.burnRate &gt;= 14.4;
  if (hitSingle) {
    if (singleStart &lt; 0) singleStart = m;
    singleEnd = m;
  }
  if (hitMulti) {
    if (multiStart &lt; 0) multiStart = m;
    multiEnd = m;
  }
}
console.log('=== KICH BAN C (Phut 1920..1934 — Su co 15 phut 12% loi: So sanh thoi gian phat hien &amp; tu tat) ===');
console.log(&#96;  Su co that       : bat dau phut 1920, het loi phut 1934 (phuc hoi tu phut 1935)&#96;);
console.log(&#96;  Don cua so 1h    : no phut &#36;{singleStart} (tre &#36;{singleStart - 1920}p) | tat sau phut &#36;{singleEnd} -&gt; TREO COI &#36;{singleEnd - 1934} phut sau khi da xong!&#96;);
console.log(&#96;  Kep 1h AND 5m    : no phut &#36;{multiStart} (tre &#36;{multiStart - 1920}p) | tat sau phut &#36;{multiEnd} -&gt; TU TAT CHI SAU &#36;{multiEnd - 1934} phut!&#92;n&#96;);

// --- Scan all 4 rules across the full 72-hour log ---
console.log('=== TONG HOP 4 QUY TAC MULTI-WINDOW MULTI-BURN-RATE TREN 72 GIO LOG ===');
for (const r of rules) {
  let fireMinutes = 0;
  let firstMin = -1;
  let peakBurnLong = 0;
  for (let m = r.longMin - 1; m &lt; records.length; m++) {
    const L = windowStats(m, r.longMin);
    const S = windowStats(m, r.shortMin);
    if (L.burnRate &gt; peakBurnLong) peakBurnLong = L.burnRate;
    const minOk = r.shortMin === 5 ? S.valid &gt;= MIN_EVENTS_5M : true;
    if (minOk &amp;&amp; L.burnRate &gt;= r.threshold &amp;&amp; S.burnRate &gt;= r.threshold) {
      fireMinutes++;
      if (firstMin &lt; 0) firstMin = m;
    }
  }
  console.log(
    &#96;  &#36;{r.name.padEnd(30)} | &#36;{r.severity.padEnd(13)} | So phut no: &#36;{String(fireMinutes).padStart(4)} | Lan dau: &#36;{
      firstMin &gt;= 0 ? 'phut ' + String(firstMin).padStart(4) : 'khong no '
    } | Dinh burn (long): &#36;{peakBurnLong.toFixed(2)}x&#96;
  );
}

// Scenario D detail across minutes 2880..3239 (6-hour slow leak, 1/130 ~ 0.769% errors)
let dFastFire = 0;
let dMedFire = 0;
let dMedFirst = -1;
for (let m = 2880; m &lt;= 3239; m++) {
  const s1h = windowStats(m, 60);
  const s5m = windowStats(m, 5);
  const s6h = windowStats(m, 360);
  const s30m = windowStats(m, 30);
  if (s5m.valid &gt;= MIN_EVENTS_5M &amp;&amp; s1h.burnRate &gt;= 14.4 &amp;&amp; s5m.burnRate &gt;= 14.4) dFastFire++;
  if (s6h.burnRate &gt;= 6.0 &amp;&amp; s30m.burnRate &gt;= 6.0) {
    dMedFire++;
    if (dMedFirst &lt; 0) dMedFirst = m;
  }
}
const d6h = windowStats(3239, 360);
const d30m = windowStats(3239, 30);
const d1h = windowStats(3239, 60);
console.log('&#92;n=== CHI TIET KICH BAN D (Phut 2880..3239 — Ro ri cham 6 gio 0.77% loi) ===');
console.log(
  &#96;  Trong khoang 2880..3239 : FAST_PAGE no &#36;{dFastFire} phut | MED_PAGE no &#36;{dMedFire} phut (lan dau trong D: &#36;{
    dMedFirst &gt;= 0 ? 'phut ' + dMedFirst : 'khong no'
  })&#96;
);
console.log(
  &#96;  Tai phut 3239           : 1h burn = &#36;{d1h.burnRate.toFixed(2)}x (&#36;{d1h.burnRate &gt;= 14.4 ? '&gt;= 14.4x -&gt; FAST cung bat' : '&lt; 14.4x -&gt; FAST bo sot'}) | 6h burn = &#36;{d6h.burnRate.toFixed(2)}x &amp; 30m burn = &#36;{d30m.burnRate.toFixed(2)}x (&gt;= 6.0x -&gt; MED_PAGE bat dung!)&#96;
);</code></pre>

<p>Real deterministic output measured on the authoring machine (macOS arm64, Node v26.8.1 — reads the generated 4,320-line <code>labflow-72h-access.jsonl</code> file):</p>
<div class="out">Da sinh va doc lai 4320 dong JSONL tu chay/vhl-1-3-ngan-sach/labflow-72h-access.jsonl
Cau hinh: SLO = 99.9% (budget = 0.100%) | Chot luu luong toi thieu 5m = 50 req

=== KICH BAN A (Phut 184, 03:04 sang — Bay luu luong thap) ===
  Cua so 5m  : 4/20 loi = 20.00% -&gt; burn = 200.0x
  Cua so 1h  : 4/240 loi = 1.67% -&gt; burn = 16.7x
  Kep 1h&amp;5m KHONG chot MIN_EVENTS : NO COI 3H SANG (BAO DONG GIA chi vi 4 request!)
  Kep 1h&amp;5m CO chot MIN_EVENTS=50 : DA CHAN NHIU (Khong danh thuc oan)

=== KICH BAN B (Phut 840..841 — Gai ngan 2 phut 5% loi) ===
  Cua so 5m  : 12/600 loi = 2.00% -&gt; burn = 20.0x (VUOT 14.4x)
  Cua so 1h  : 21/7200 loi = 0.29% -&gt; burn = 2.9x (duoi 14.4x)
  Ket qua 1h AND 5m          : BO QUA AN TOAN (cua so dai loc gai thoang qua)

=== KICH BAN C (Phut 1920..1934 — Su co 15 phut 12% loi: So sanh thoi gian phat hien &amp; tu tat) ===
  Su co that       : bat dau phut 1920, het loi phut 1934 (phuc hoi tu phut 1935)
  Don cua so 1h    : no phut 1925 (tre 5p) | tat sau phut 1988 -&gt; TREO COI 54 phut sau khi da xong!
  Kep 1h AND 5m    : no phut 1925 (tre 5p) | tat sau phut 1938 -&gt; TU TAT CHI SAU 4 phut!

=== TONG HOP 4 QUY TAC MULTI-WINDOW MULTI-BURN-RATE TREN 72 GIO LOG ===
  FAST_PAGE  (1h &amp; 5m &gt;= 14.4x)  | PAGE          | So phut no:   14 | Lan dau: phut 1925 | Dinh burn (long): 36.21x
  MED_PAGE   (6h &amp; 30m &gt;= 6.0x)  | PAGE          | So phut no:  150 | Lan dau: phut 1926 | Dinh burn (long): 12.24x
  DAY_TICKET (24h &amp; 2h &gt;= 3.0x)  | TICKET_URGENT | So phut no:  542 | Lan dau: phut 1933 | Dinh burn (long): 4.56x
  SLOW_TICKET(72h &amp; 6h &gt;= 1.0x)  | TICKET        | So phut no:    1 | Lan dau: phut 4319 | Dinh burn (long): 2.58x

=== CHI TIET KICH BAN D (Phut 2880..3239 — Ro ri cham 6 gio 0.77% loi) ===
  Trong khoang 2880..3239 : FAST_PAGE no 0 phut | MED_PAGE no 103 phut (lan dau trong D: phut 3137)
  Tai phut 3239           : 1h burn = 7.69x (&lt; 14.4x -&gt; FAST bo sot) | 6h burn = 7.69x &amp; 30m burn = 7.69x (&gt;= 6.0x -&gt; MED_PAGE bat dung!)</div>

<p>Look closely at all four scenarios proved from real log lines:</p>
<ul>
  <li><strong>Scenario A (03:04 AM low traffic):</strong> Just 4 failed requests out of 20 in 5 minutes produced a <strong>200.0×</strong> short-window burn rate AND a <strong>16.7×</strong> 1-hour burn rate — both above 14.4×! Without <code>MIN_EVENTS_5M = 50</code>, even a dual-window alert wakes the on-call engineer at 3 AM for four requests. Adding the minimum-volume guard silenced the false page completely (and in production, an independent <strong>Synthetic Probe</strong> — an automated script sending periodic test requests from outside, e.g., every minute, to detect complete blackouts even with zero real users, covered in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a> — covers total overnight outages).</li>
  <li><strong>Scenario B (2-minute 5% blip):</strong> The 5-minute window jumped to <strong>20.0×</strong>, but the 1-hour window stayed at <strong>2.9×</strong> — cleanly filtered without waking anyone.</li>
  <li><strong>Scenario C (15-minute peak outage):</strong> Both single-window <code>1h</code> and paired <code>1h AND 5m</code> detected the outage at minute 1925 (5-minute detection latency). Once engineers rolled back at minute 1934, the paired alert went quiet in just <strong>4 minutes</strong> (minute 1938), whereas the single-window <code>1h</code> alert kept screaming for <strong>54 wasted minutes</strong> until minute 1988!</li>
  <li><strong>Scenario D (6-hour slow leak, minutes 2880–3239):</strong> Note that in the 72-hour summary table, <code>MED_PAGE</code>’s very first fire at minute <code>1926</code> was triggered by Scenario C (the 12% outage). Looking strictly inside Scenario D’s window (minutes <code>2880..3239</code>), <code>FAST_PAGE</code> fired <strong>0 minutes</strong> (its 1h burn maxed at <code>7.69× &lt; 14.4×</code> at minute 3239), whereas <code>MED_PAGE (6h &amp; 30m &gt;= 6.0×)</code> alone caught Scenario D — firing for <strong>103 minutes</strong> starting at minute <code>3137</code> (with both 6h and 30m burn at <code>7.69×</code> by minute 3239).</li>
</ul>

<p>Timeline of Scenario C comparing single-window <code>1h</code> vs. paired <code>1h AND 5m</code>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Min 1920</span><span class="lz-t">Outage begins</span><span class="lz-d">Peak traffic hits 12% error rate (18 failed out of 150 requests/min).</span></div>
  <div class="lz-step"><span class="lz-k">Min 1925</span><span class="lz-t">Both rules fire (+5m)</span><span class="lz-d">Single <code>1h</code> and paired <code>1h AND 5m</code> both cross 14.4× and page on-call.</span></div>
  <div class="lz-step"><span class="lz-k">Min 1934</span><span class="lz-t">Rollback completes</span><span class="lz-d">Last failing minute; traffic returns to 0% errors starting at minute 1935.</span></div>
  <div class="lz-step"><span class="lz-k">Min 1938</span><span class="lz-t">Paired 1h &amp; 5m resets</span><span class="lz-d">Auto-resolves just <strong>4 min</strong> after recovery because the 5m window is now clean.</span></div>
  <div class="lz-step"><span class="lz-k">Min 1988</span><span class="lz-t">Single 1h finally stops</span><span class="lz-d">Screams for <strong>54 wasted minutes</strong> while old outage errors slowly age out of the 1h average.</span></div>
</div>

<p>In production with Prometheus &amp; Alertmanager, you express that exact <code>MIN_EVENTS_5M</code> guard right inside the alerting rule (note: <em>this snippet does not execute in this lesson because Prometheus is not installed on the authoring machine; the identical math ran on real JSONL logs in Demo 2 above</em>):</p>

<pre><code class="language-yaml"># Reference Prometheus alert rule with low-traffic volume guard (not executed here; equivalent math ran in Demo 2)
groups:
  - name: labflow-slo-burn-rate
    rules:
      - alert: LabFlowBookingFastBurn
        expr: |
          (
            sum(rate(http_requests_total{route="/api/bookings",status=~"5.."}[1h]))
              / sum(rate(http_requests_total{route="/api/bookings"}[1h])) &gt; (14.4 * 0.001)
            and
            sum(rate(http_requests_total{route="/api/bookings",status=~"5.."}[5m]))
              / sum(rate(http_requests_total{route="/api/bookings"}[5m])) &gt; (14.4 * 0.001)
            and
            sum(increase(http_requests_total{route="/api/bookings"}[5m])) &gt;= 50
          )
        labels:
          severity: page
          journey: booking
        annotations:
          summary: "LabFlow booking burning 30d error budget at &gt;= 14.4x (2% in 1h)"</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — deploying Google’s default 14.4× / 6× burn-rate thresholds blindly on a low-traffic service or student project without a volume guard.</strong> Google’s numbers in the SRE Workbook assume thousands of requests per minute so a 5-minute window is statistically meaningful. On a site like LabFlow or <code>cuongthai.com</code> at 03:00 AM with 3–5 requests per minute, <em>one</em> flaky user retrying four times triggers 200× burn and destroys on-call sleep (see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Observability 9.4</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-2-met-canh-bao">Lesson 9.2</a>). Always pair low-traffic services with (1) a <code>min_events</code> guard on burn-rate rules, (2) external synthetic probes to catch true 0-traffic downtime, or (3) a slightly longer short window when traffic is sparse.</p></div>

<h4>The attacker’s angle: burn-rate DoS &amp; forced feature freezes</h4>
<p>Think like an adversary who knows your team uses automated error-budget freezes. If your system counts rate-limited <code>429</code> responses or unauthenticated bot probes as “bad events,” or if a heavy search/export endpoint shares the same error budget as your core checkout API, an attacker can send a modest stream of malformed/expensive requests to induce <code>503</code>/<code>504</code> timeouts at 1.5%–2% error rate — triggering endless 3 AM pages (<strong>alert fatigue</strong>, distracting your team during a real intrusion) or deliberately driving your error budget below 0% to stall your product roadmap! Defenses: (1) isolate Tier 2 heavy endpoints behind separate budgets, rate limits, and bulkheads; (2) exclude bot scanner <code>4xx</code> and legitimate edge <code>429</code> rejections from server availability bad events; and (3) require human verification plus an <code>attack_traffic</code> annotation before an automated freeze locks out the entire engineering organization.</p>

<h3>3. Exceptions for P0 security patches — and building a live Release Gate against policy gaming</h3>
<p>Suppose LabFlow’s error budget just hit <strong>-12%</strong> after a painful migration bug, and the team is officially in <strong>Feature Freeze</strong>. Ten minutes later, your security lead pings you: a hypothetical critical authentication-bypass vulnerability (tracked under an illustrative placeholder ID like <code>CVE-2026-XXXXX</code> for a third-party dependency, or an internal security advisory like <code>SEC-2026-014</code> issued by the Security Lead for an in-house login bug — <em>both are illustrative IDs, not real CVEs</em>) requires an urgent patch (you will learn CVE triage and disciplined patching in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Lesson 8.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Web Security 11.2</a>). Should you tell the security lead “sorry, we are frozen until next month”?</p>

<p><strong>Absolutely not.</strong> Think of a Feature Freeze like closing a city highway after a pile-up so road crews can clear the wreck. Regular commuters (new product features) must wait — but an <strong>ambulance or fire truck</strong> (a P0 security patch or data-corruption hotfix) is allowed straight through the barricade, <em>provided</em> it has real flashing lights, siren clearance from traffic control, and an entry in the dispatch log. Leaving an active remote-code-execution or data-leak vulnerability open in production causes catastrophic, irreversible harm compared to spending 1% extra error budget on a careful patch deploy.</p>

<p>At the same time, every exception creates a dangerous loophole: <strong>policy gaming</strong>. The moment a freeze starts, someone under deadline pressure will ask, “Can we just tag our urgent marketing banner PR as <code>SECURITY_P0</code> so CI lets it through?” If your pipeline trusts a self-selected PR label with no verification, your Error Budget Policy collapses on week one. Real production release gates classify every change during a freeze into four strict lanes with machine-checked proof:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">BLOCKED — New features &amp; unapproved config edits</div><div class="lz-nsub">Feature PRs, UI tweaks, non-urgent refactors, and routine config/feature-flag changes get <code>HTTP 403 BLOCKED_BY_FREEZE</code> until rolling budget recovers above 0%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ALLOWED — Verified P0 Security Patches (<code>SECURITY_P0</code>)</div><div class="lz-nsub">Must carry a valid public CVE, GitHub Security Advisory (<code>GHSA-…</code>), or internal advisory ID issued by the Security Lead (e.g., <code>SEC-2026-014</code> for in-house vulnerabilities without a public CVE yet), verified approval from Security Lead/CISO (never self-approved by Product/author), passing automated smoke-tests, and canary rollout whenever feasible.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ALLOWED — Root-cause Reliability &amp; Data-Safety Fixes (<code>RELIABILITY_FIX</code>)</div><div class="lz-nsub">Fixes directly targeting the outage that burned the budget (e.g., adding connection-pool limits or fixing a crash loop), linked to an active postmortem ticket (<code>PM-…</code>) + passing smoke-tests.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">AUDITED ESCAPE HATCH — Executive Override (<code>EXECUTIVE_OVERRIDE</code>)</div><div class="lz-nsub">An exceptional freeze-bypass lane reserved strictly for the <strong>Executive Sponsor</strong> (VP Engineering / CTO) during an unavoidable contractual or legal deadline, requiring a written justification persisted to an immutable audit log — automatically triggering a quarterly policy review.</div></div></div>
</div>

<h4>Run it yourself — Demo 3: Live HTTP Release Gate &amp; SQL Audit Ledger on <code>127.0.0.1:19846</code></h4>
<p>Save as <code>chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs</code> and run on <strong>Node &gt;= 22.13</strong> (on older Node 22.x releases, pass <code>--experimental-sqlite</code>; uses Node’s built-in <code>node:http</code> and <code>node:sqlite</code> with zero external packages — in production you store the exact same two tables in PostgreSQL). <em>Note:</em> when importing <code>node:sqlite</code>, Node prints an <code>ExperimentalWarning: SQLite is an experimental feature</code> line to stderr — that is a normal runtime notice, not an error. The script boots a live Release Gate server on <code>127.0.0.1:19846</code>, sends eight real CI/CD deploy requests before and after an outage drives the budget to <code>-12%</code>, blocks a fake <code>SECURITY_P0</code> label and a raw config change, admits both a CVE-format patch (<code>CVE-2026-99999</code>, illustrative ID) and an internal security advisory (<code>SEC-2026-014</code>) plus a postmortem fix, and queries the SQL audit log:</p>

<pre><code class="language-javascript">// chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs
// LIVE operation: HTTP Release Gate server (node:http on 127.0.0.1:19846) + SQL ledger (node:sqlite).
// Simulates a CI/CD pre-deploy gate for LabFlow:
//   - Persists error-budget state, signed policy owners, and deploy_audit_log in SQL
//   - Blocks both FEATURE and CONFIG_CHANGE during freeze (budget &lt;= 0%)
//   - Allows SECURITY_P0 with a valid CVE / GHSA / internal advisory (SEC-...) + Security Lead + green smoke-test
//   - Catches and blocks fake SECURITY_P0 tags (policy gaming)
//   - NOTE: This local demo only validates string formats and trusts the JSON approver field to stay self-contained;
//     in production, reviewer identity MUST come from CI/CD auth (GitHub Environment required reviewers / OIDC / CODEOWNERS).
// Run on Node &gt;= 22.13 (older 22.x: add --experimental-sqlite; zero external packages):
//   node chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs
// Try YELLOW band (mandatory canary):
//   BUDGET_AFTER_INCIDENT=35 node chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const API_PORT = 19846;
const BUDGET_AFTER_INCIDENT = Number(process.env.BUDGET_AFTER_INCIDENT ?? -12);

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot 15 giay, tu tat demo');
  process.exit(1);
}, 15_000);
guard.unref();

const VALID_SECURITY_APPROVERS = new Set(['sec-lead-linh', 'ciso-minh']);
const VALID_EXEC_APPROVERS = new Set(['vp-eng-tuan', 'cto-hung']);
// Accepts public CVE, GitHub Security Advisory (GHSA), or internal advisory issued by Security Lead (SEC-YYYY-NNN)
const SEC_ADVISORY_RE = /^(CVE-&#92;d{4}-&#92;d{4,}|GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}|SEC-&#92;d{4}-&#92;d{3,})&#36;/;

const db = new DatabaseSync(':memory:');
let server = null;

function readJson(req) {
  return new Promise((resolve, reject) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

try {
  // 1. Initialize budget state &amp; audit ledger tables (standard SQL — production uses PostgreSQL)
  db.exec(&#96;
    CREATE TABLE budget_state (
      service_name TEXT PRIMARY KEY,
      slo_target REAL NOT NULL,
      remaining_pct REAL NOT NULL,
      policy_signed_by TEXT NOT NULL
    );

    CREATE TABLE deploy_audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      release_id TEXT NOT NULL,
      change_type TEXT NOT NULL,
      remaining_pct REAL NOT NULL,
      decision TEXT NOT NULL,
      http_status INTEGER NOT NULL,
      approver TEXT,
      ticket_ref TEXT,
      reason TEXT NOT NULL
    );
  &#96;);

  db.prepare(
    'INSERT INTO budget_state (service_name, slo_target, remaining_pct, policy_signed_by) VALUES (?, ?, ?, ?)'
  ).run('labflow-booking-api', 99.9, 78.0, 'pm-an,eng-lead-nam,sre-cuong,vp-eng-tuan');

  const getBudgetStmt = db.prepare('SELECT remaining_pct FROM budget_state WHERE service_name = ?');
  const setBudgetStmt = db.prepare('UPDATE budget_state SET remaining_pct = ? WHERE service_name = ?');
  const insertAuditStmt = db.prepare(&#96;
    INSERT INTO deploy_audit_log
      (release_id, change_type, remaining_pct, decision, http_status, approver, ticket_ref, reason)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);

  // 2. Start live HTTP Release Gate server
  server = http.createServer(async (req, res) =&gt; {
    if (req.method === 'POST' &amp;&amp; req.url === '/api/budget/set') {
      const body = await readJson(req);
      const pct = Number(body.remainingPct);
      setBudgetStmt.run(pct, 'labflow-booking-api');
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, remainingPct: pct }));
      return;
    }

    if (req.method === 'POST' &amp;&amp; req.url === '/api/releases/evaluate') {
      const b = await readJson(req);
      const row = getBudgetStmt.get('labflow-booking-api');
      const remainingPct = Number(row.remaining_pct);

      let decision = 'ALLOWED';
      let httpStatus = 200;
      let reason = 'Ngan sach khoe (&gt;50%): cho phep len chuyen tau phat hanh binh thuong';

      if (remainingPct &lt;= 0) {
        // FEATURE FREEZE ACTIVE
        if (b.changeType === 'SECURITY_P0') {
          const validApprover = VALID_SECURITY_APPROVERS.has(b.approver);
          const validAdvisory = SEC_ADVISORY_RE.test(b.ticketRef ?? '');
          if (validApprover &amp;&amp; validAdvisory &amp;&amp; b.smokeTestPassed === true) {
            decision = 'ALLOWED_SECURITY_EXCEPTION';
            httpStatus = 200;
            reason = &#96;Ngoai le bao mat P0 hop le (&#36;{b.ticketRef}, ky boi &#36;{b.approver}, smoke-test xanh)&#96;;
          } else {
            decision = 'REJECTED_INVALID_EXCEPTION';
            httpStatus = 403;
            reason = 'Chan nghi van lam dung nhan SECURITY_P0 (thieu ma CVE/GHSA/SEC hop le, nguoi ky bao mat, hoac smoke-test)';
          }
        } else if (b.changeType === 'RELIABILITY_FIX') {
          if (b.ticketRef &amp;&amp; String(b.ticketRef).startsWith('PM-') &amp;&amp; b.smokeTestPassed === true) {
            decision = 'ALLOWED_RELIABILITY_FIX';
            httpStatus = 200;
            reason = &#96;Cho phep sua do tin cay gan voi su co (&#36;{b.ticketRef})&#96;;
          } else {
            decision = 'REJECTED_UNLINKED_FIX';
            httpStatus = 403;
            reason = 'Sua do tin cay phai gan ma postmortem (PM-...) va qua smoke-test';
          }
        } else if (b.changeType === 'EXECUTIVE_OVERRIDE') {
          if (VALID_EXEC_APPROVERS.has(b.approver) &amp;&amp; b.justification &amp;&amp; b.justification.length &gt;= 15) {
            decision = 'ALLOWED_WITH_EXEC_OVERRIDE';
            httpStatus = 200;
            reason = &#96;Vuot rao cap lanh dao (&#36;{b.approver}) — danh dau bat buoc hop soat chinh sach quy&#96;;
          } else {
            decision = 'REJECTED_INVALID_OVERRIDE';
            httpStatus = 403;
            reason = 'Thieu chu ky lanh dao hop le hoac ly do bang van ban';
          }
        } else {
          // Blocks BOTH FEATURE and CONFIG_CHANGE without a valid exception
          decision = 'BLOCKED_BY_FREEZE';
          httpStatus = 403;
          reason = &#96;Bi chan do dong bang (ngan sach &#36;{remainingPct}% &lt;= 0%): loai &#36;{b.changeType} phai cho hoi phuc&#96;;
        }
      } else if (remainingPct &lt;= 20) {
        // ORANGE band (0%..20%): matches Demo 1 canary stages
        if (b.canaryEnabled !== true) {
          decision = 'BLOCKED_CANARY_REQUIRED';
          httpStatus = 403;
          reason = &#96;Ngan sach vung ORANGE (&#36;{remainingPct}%): bat buoc canary 1% -&gt; 5% -&gt; 25% -&gt; 100% (u 60 phut moi bac)&#96;;
        } else {
          decision = 'ALLOWED_CANARY_ONLY';
          httpStatus = 200;
          reason = &#96;Ngan sach vung ORANGE (&#36;{remainingPct}%): cho phep trien khai canary 1% -&gt; 5% -&gt; 25% -&gt; 100% (u 60 phut moi bac)&#96;;
        }
      } else if (remainingPct &lt;= 50) {
        // YELLOW band (&gt;20%..50%): matches Demo 1 canary stages
        if (b.canaryEnabled !== true) {
          decision = 'BLOCKED_CANARY_REQUIRED';
          httpStatus = 403;
          reason = &#96;Ngan sach vung YELLOW (&#36;{remainingPct}%): bat buoc canary 5% -&gt; 20% -&gt; 100% (u 30 phut)&#96;;
        } else {
          decision = 'ALLOWED_CANARY_ONLY';
          httpStatus = 200;
          reason = &#96;Ngan sach vung YELLOW (&#36;{remainingPct}%): cho phep trien khai canary 5% -&gt; 20% -&gt; 100% (u 30 phut)&#96;;
        }
      }

      insertAuditStmt.run(
        b.releaseId,
        b.changeType,
        remainingPct,
        decision,
        httpStatus,
        b.approver ?? null,
        b.ticketRef ?? null,
        reason
      );

      res.writeHead(httpStatus, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ releaseId: b.releaseId, remainingPct, decision, httpStatus, reason }));
      return;
    }

    res.writeHead(404);
    res.end('not found');
  });

  await new Promise((r) =&gt; server.listen(API_PORT, '127.0.0.1', r));

  async function callGate(pathUrl, payload) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}&#36;{pathUrl}&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return { status: r.status, data: await r.json() };
  }

  console.log(&#96;HTTP Release Gate dang chay tai http://127.0.0.1:&#36;{API_PORT} (so cai SQL: node:sqlite)&#92;n&#96;);

  const r1 = await callGate('/api/releases/evaluate', {
    releaseId: 'rel-101',
    changeType: 'FEATURE',
    canaryEnabled: true,
    smokeTestPassed: true,
  });
  console.log(&#96;[1] rel-101 (FEATURE, budget 78%)       -&gt; HTTP &#36;{r1.status} &#36;{r1.data.decision}&#96;);

  await callGate('/api/budget/set', { remainingPct: BUDGET_AFTER_INCIDENT });
  console.log(&#96;--- Su co dot ngan sach ve &#36;{BUDGET_AFTER_INCIDENT}% ---&#96;);

  const batch = [
    { releaseId: 'rel-102', changeType: 'FEATURE', canaryEnabled: true, smokeTestPassed: true },
    { releaseId: 'rel-103', changeType: 'SECURITY_P0', approver: 'pm-an', ticketRef: 'FEAT-88', smokeTestPassed: true },
    // Illustrative placeholder ID (not a real CVE) for a third-party dependency vulnerability
    { releaseId: 'rel-104a', changeType: 'SECURITY_P0', approver: 'sec-lead-linh', ticketRef: 'CVE-2026-99999', canaryEnabled: true, smokeTestPassed: true },
    // Internal security advisory issued by Security Lead (e.g., in-house SQLi or cookie bug without a public CVE)
    { releaseId: 'rel-104b', changeType: 'SECURITY_P0', approver: 'sec-lead-linh', ticketRef: 'SEC-2026-014', canaryEnabled: true, smokeTestPassed: true },
    { releaseId: 'rel-105', changeType: 'RELIABILITY_FIX', approver: 'sre-cuong', ticketRef: 'PM-2026-09', canaryEnabled: true, smokeTestPassed: true },
    { releaseId: 'rel-106', changeType: 'CONFIG_CHANGE', canaryEnabled: false, smokeTestPassed: true },
    { releaseId: 'rel-107', changeType: 'EXECUTIVE_OVERRIDE', approver: 'vp-eng-tuan', ticketRef: 'LAUNCH-Q4', justification: 'Hop dong doi tac truong mo dang ky dau ky' },
  ];

  for (let i = 0; i &lt; batch.length; i++) {
    const res = await callGate('/api/releases/evaluate', batch[i]);
    console.log(&#96;[&#36;{i + 2}] &#36;{batch[i].releaseId.padEnd(8)} (&#36;{batch[i].changeType.padEnd(18)}) -&gt; HTTP &#36;{res.status} &#36;{res.data.decision}&#96;);
  }

  console.log('&#92;n=== NHAT KY KIEM TOAN TRONG SO CAI SQL (deploy_audit_log) ===');
  const rows = db.prepare('SELECT release_id, change_type, remaining_pct, http_status, decision, ticket_ref, approver FROM deploy_audit_log ORDER BY id').all();
  for (const r of rows) {
    console.log(
      &#96;&#36;{r.release_id.padEnd(8)} | &#36;{r.change_type.padEnd(18)} | &#36;{String(r.remaining_pct).padStart(4)}% | HTTP &#36;{r.http_status} | &#36;{r.decision.padEnd(26)} | ref=&#36;{r.ticket_ref ?? '-'} | ky=&#36;{r.approver ?? '-'}&#96;
    );
  }
} finally {
  if (server) await new Promise((r) =&gt; server.close(r));
  db.close();
  clearTimeout(guard);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, live HTTP socket on <code>127.0.0.1:19846</code> + <code>node:sqlite</code>, one run):</p>
<div class="out">HTTP Release Gate dang chay tai http://127.0.0.1:19846 (so cai SQL: node:sqlite)

[1] rel-101 (FEATURE, budget 78%)       -&gt; HTTP 200 ALLOWED
--- Su co dot ngan sach ve -12% ---
[2] rel-102  (FEATURE           ) -&gt; HTTP 403 BLOCKED_BY_FREEZE
[3] rel-103  (SECURITY_P0       ) -&gt; HTTP 403 REJECTED_INVALID_EXCEPTION
[4] rel-104a (SECURITY_P0       ) -&gt; HTTP 200 ALLOWED_SECURITY_EXCEPTION
[5] rel-104b (SECURITY_P0       ) -&gt; HTTP 200 ALLOWED_SECURITY_EXCEPTION
[6] rel-105  (RELIABILITY_FIX   ) -&gt; HTTP 200 ALLOWED_RELIABILITY_FIX
[7] rel-106  (CONFIG_CHANGE     ) -&gt; HTTP 403 BLOCKED_BY_FREEZE
[8] rel-107  (EXECUTIVE_OVERRIDE) -&gt; HTTP 200 ALLOWED_WITH_EXEC_OVERRIDE

=== NHAT KY KIEM TOAN TRONG SO CAI SQL (deploy_audit_log) ===
rel-101  | FEATURE            |   78% | HTTP 200 | ALLOWED                    | ref=- | ky=-
rel-102  | FEATURE            |  -12% | HTTP 403 | BLOCKED_BY_FREEZE          | ref=- | ky=-
rel-103  | SECURITY_P0        |  -12% | HTTP 403 | REJECTED_INVALID_EXCEPTION | ref=FEAT-88 | ky=pm-an
rel-104a | SECURITY_P0        |  -12% | HTTP 200 | ALLOWED_SECURITY_EXCEPTION | ref=CVE-2026-99999 | ky=sec-lead-linh
rel-104b | SECURITY_P0        |  -12% | HTTP 200 | ALLOWED_SECURITY_EXCEPTION | ref=SEC-2026-014 | ky=sec-lead-linh
rel-105  | RELIABILITY_FIX    |  -12% | HTTP 200 | ALLOWED_RELIABILITY_FIX    | ref=PM-2026-09 | ky=sre-cuong
rel-106  | CONFIG_CHANGE      |  -12% | HTTP 403 | BLOCKED_BY_FREEZE          | ref=- | ky=-
rel-107  | EXECUTIVE_OVERRIDE |  -12% | HTTP 200 | ALLOWED_WITH_EXEC_OVERRIDE | ref=LAUNCH-Q4 | ky=vp-eng-tuan</div>

<p>Look at lines <code>[3] rel-103</code> vs. <code>[4] rel-104a</code> and <code>[5] rel-104b</code> in the live audit table: all three arrived tagged <code>SECURITY_P0</code> during a freeze, yet the gate rejected <code>rel-103</code> (<code>HTTP 403 REJECTED_INVALID_EXCEPTION</code>) because its approver was a Product Manager (<code>pm-an</code>) and its ticket was a feature (<code>FEAT-88</code>), whereas <code>rel-104a</code> (illustrative third-party ID <code>CVE-2026-99999</code>) and <code>rel-104b</code> (internal Security Lead advisory <code>SEC-2026-014</code> — covering in-house SQL injection or auth-cookie bugs that have no public CVE) both passed with green smoke-tests. Every request evaluated by the gate is persisted to SQL for the quarterly review.</p>

<div class="callout warn"><p><strong>Important security boundary (Demo vs. Production):</strong> This local demo only validates <em>string formats</em> and trusts the <code>approver</code> field supplied inside the JSON request body — meaning in a real environment, anyone could send <code>"approver": "sec-lead-linh"</code> with a fabricated <code>"CVE-2026-00000"</code> if you deployed this code as-is! In production, a Release Gate <strong>never</strong> trusts caller-supplied approver strings: reviewer identity must come directly from your authentication and CI/CD platform (such as <strong>GitHub Environment Protection with required reviewers</strong> restricted to the Security team, <code>CODEOWNERS</code> + branch protection, or cryptographically signed CI OIDC tokens), and the Security Lead must verify that the CVE/GHSA/internal <code>SEC-…</code> advisory actually exists and matches the PR diff before approving.</p></div>

<h4>One-page Error Budget Policy template (Google SRE Workbook)</h4>
<p>Two clauses from Google’s <em>Site Reliability Workbook</em> are frequently forgotten until the first messy outage: (a) <strong>exact freeze exit criteria</strong> (what threshold lifts the freeze and who signs off), and (b) <strong>what counts vs. what is excluded</strong> (such as monitoring bugs or external provider outages). Keep a reusable one-page policy right in Git alongside your SLO spec:</p>

<table>
  <thead>
    <tr>
      <th>Policy section</th>
      <th>Concrete rule (LabFlow example)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Scope &amp; SLO target</strong></td>
      <td><code>POST /api/bookings</code> (Tier 0) — <strong>99.9%</strong> availability over a 30-day rolling window (0.1% budget).</td>
    </tr>
    <tr>
      <td><strong>Counts toward budget</strong></td>
      <td>Application code bugs, bad deploys, DB migrations, config/feature-flag edits, connection-pool exhaustion, and any internal operational error within the team’s control.</td>
    </tr>
    <tr>
      <td><strong>Excluded / annotated</strong></td>
      <td>(1) <strong>Measurement/monitoring failures</strong> (broken SLI collector or scrape script, verified against raw access logs); (2) valid client <code>4xx</code>, edge rate-limit <code>429</code>, and labeled malicious traffic (<code>attack_traffic</code>); (3) <strong>external/cloud provider outages</strong> <em>only when</em> required mitigations (timeouts, fallbacks, circuit breakers) were already in place — otherwise the outage still counts so the team fixes the fragile dependency (studied in depth in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Bands &amp; freeze exceptions</strong></td>
      <td>GREEN (&gt; 50%), YELLOW (20%–50%), ORANGE (0%–20%), RED (&lt;= 0% Freeze), plus mandatory postmortem if any single incident burns &gt;= 20%. During RED, only verified <code>SECURITY_P0</code> (CVE/GHSA/<code>SEC-…</code> + Security Lead + smoke-test) and <code>RELIABILITY_FIX</code> (<code>PM-…</code>) ship.</td>
    </tr>
    <tr>
      <td><strong>Freeze exit criteria</strong></td>
      <td>Freeze lifts only when <strong>all three</strong> hold: (1) rolling 30-day budget recovers to <strong>&gt; 0%</strong> (or agreed buffer, e.g., &gt;= 10% once the big outage rolls off), (2) zero <code>FAST_PAGE</code>/<code>MED_PAGE</code> alerts for <strong>72 consecutive hours</strong>, and (3) all P0 preventative postmortem actions are live. <strong>SRE/Ops Lead</strong> verifies metrics and jointly signs off with <strong>Engineering Lead</strong> to lift the CI gate (logging <code>FREEZE_LIFTED</code>).</td>
    </tr>
    <tr>
      <td><strong>Escalation &amp; tie-breaker</strong></td>
      <td>If Product and SRE disagree on enforcing a freeze, excluding a provider outage, or requesting an <code>EXECUTIVE_OVERRIDE</code>, both sides bring SLI data and <code>deploy_audit_log</code> to the pre-agreed tie-breaker — the <strong>Executive Sponsor (VP Eng / CTO)</strong> — whose written decision is logged for the quarterly review.</td>
    </tr>
  </tbody>
</table>

<h3>4. Who signs the Error Budget Policy — and why unsigned policies collapse in the first crisis</h3>
<p>Imagine two football teams stepping onto a stadium pitch without agreeing on the referee’s rules beforehand. Everything feels friendly until the 88th minute, when a controversial tackle happens inside the penalty box — suddenly both captains scream that the rule “doesn’t apply to a final match!” An Error Budget Policy written unilaterally by SRE engineers and tucked inside a wiki page fails in the exact same minute. The moment a freeze lands three days before a major marketing campaign or semester registration day, Product or Sales will ask, “Who agreed to freeze our launch? We never signed that!” — and engineering loses the argument instantly.</p>

<p>That is why Google SRE insists that an Error Budget Policy is an <strong>organizational contract signed in peacetime</strong>, before any outage occurs. Four distinct roles must co-sign it (for small startups or FPTU SWP391 teams, one person may wear two hats, as long as every responsibility has an explicit owner):</p>

<table>
  <thead>
    <tr>
      <th>Co-signer role</th>
      <th>What they own &amp; commit to by signing</th>
      <th>Small team / SWP391 / solo equivalent</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Product Owner / Head of Product</strong></td>
      <td>Agrees to the SLO target and commits to pausing feature launches on the roadmap whenever error budget hits 0%.</td>
      <td>Team BA / Product lead (or you wearing your “product” hat on <code>cuongthai.com</code>).</td>
    </tr>
    <tr>
      <td><strong>Engineering Lead / Tech Lead</strong></td>
      <td>Commits to release-train discipline, canary safety, and shifting developer sprint capacity to root-cause reliability work during a freeze.</td>
      <td>Backend Tech Lead reviewing PRs and controlling merge permissions.</td>
    </tr>
    <tr>
      <td><strong>SRE / Operations Lead</strong></td>
      <td>Commits to measuring honest user-facing SLIs, maintaining noise-free burn-rate alerts, and reporting budget status transparently.</td>
      <td>DevOps / infra owner maintaining nginx, CI/CD, and monitoring scripts.</td>
    </tr>
    <tr>
      <td><strong>Executive Sponsor (VP Eng / CTO)</strong></td>
      <td>Acts as the pre-agreed tie-breaker when Product and SRE disagree, owns rare <code>EXECUTIVE_OVERRIDE</code> calls (formal executive freeze bypasses for unavoidable contractual/legal deadlines, logged in writing), and enforces quarterly policy reviews.</td>
      <td>Project mentor / Startup CTO (on a solo project: your own written rulebook + automated CI gate so tired midnight-you cannot bypass sober daytime-you).</td>
    </tr>
  </tbody>
</table>

<p>Equally important is the <strong>Escalation &amp; Quarterly Calibration Loop</strong>. An Error Budget Policy is not carved in stone; it adapts based on real evidence from your <code>deploy_audit_log</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Peacetime</span><span class="lz-t">Co-sign 1-page policy</span><span class="lz-d">All four roles sign the SLO, the 4 budget bands, the exception list (<code>SECURITY_P0</code>, <code>RELIABILITY_FIX</code>), and the override escalation path in Git.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Enforce</span><span class="lz-t">Automate in CI/CD</span><span class="lz-d">Wire the policy into a Release Gate (Demo 3) so routine blocks are enforced impartially by software, not personal confrontation in Slack.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Escalate</span><span class="lz-t">Log every override</span><span class="lz-d">If a contractual deadline forces an override during a freeze, only the Executive Sponsor signs it with a written reason saved to the audit log.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Quarterly Audit</span><span class="lz-t">Calibrate SLO &amp; rules</span><span class="lz-d">Review override rate, security-tag validity, and unused budget every quarter. High override rate (&gt; 30%) means either lower the SLO honestly or invest in reliability; &gt; 80% unused means spend budget on upgrades/chaos or tighten SLO.</span></div>
</div>

<h4>Run it yourself — Demo 4: Quarterly Governance &amp; Policy-Abuse Auditor</h4>
<p>Save as <code>chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs</code> and run on Node 22+. The script audits four quarterly team snapshots and automatically flags the three classic organizational failure modes: unsigned “SRE-only” policies with runaway executive overrides, <code>SECURITY_P0</code> label abuse, and chronic budget under-spending:</p>

<pre><code class="language-javascript">// chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs
// Quarterly Error Budget Policy governance auditor:
//   - Verifies all 4 required co-signer roles (Product, Engineering, SRE/Ops, Executive Sponsor)
//   - Flags 3 organizational diseases: (1) high override rate (&gt;30%), (2) SECURITY_P0 label abuse,
//     and (3) chronic unused error budget (&gt;80% over 3 consecutive months)
// Run on Node 22+:
//   node chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs
// Try simulating an override on Team D:
//   LABFLOW_OVERRIDES=1 MAX_OVERRIDE_RATE_PCT=30 node chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs

const MAX_OVERRIDE_RATE_PCT = Number(process.env.MAX_OVERRIDE_RATE_PCT ?? 30);
const MAX_INVALID_SEC_PCT = Number(process.env.MAX_INVALID_SEC_PCT ?? 20);
const LABFLOW_OVERRIDES = Number(process.env.LABFLOW_OVERRIDES ?? 0);
const REQUIRED_ROLES = ['Product Owner', 'Engineering Lead', 'SRE/Ops Lead', 'Executive Sponsor'];

// Synthetic quarterly audit dataset across 4 teams (illustrative governance model)
const quarters = [
  {
    team: 'Doi A — Chi SRE tu viet, Product chua ky',
    signers: ['SRE/Ops Lead'],
    sloTarget: 99.95,
    freezeEvents: 4,
    execOverrides: 3,
    secExceptionsTotal: 2,
    secExceptionsVerifiedAdvisory: 2,
    avgRemainingPct3m: 5,
  },
  {
    team: 'Doi B — Ky du, nhung luon tinh nang bang nhan bao mat',
    signers: ['Product Owner', 'Engineering Lead', 'SRE/Ops Lead', 'Executive Sponsor'],
    sloTarget: 99.9,
    freezeEvents: 3,
    execOverrides: 0,
    secExceptionsTotal: 10,
    secExceptionsVerifiedAdvisory: 4, // 6/10 lacked a verified CVE/GHSA/internal SEC advisory!
    avgRemainingPct3m: 12,
  },
  {
    team: 'Doi C — Ky du, qua so rui ro (thua 94% ngan sach)',
    signers: ['Product Owner', 'Engineering Lead', 'SRE/Ops Lead', 'Executive Sponsor'],
    sloTarget: 99.5,
    freezeEvents: 0,
    execOverrides: 0,
    secExceptionsTotal: 1,
    secExceptionsVerifiedAdvisory: 1,
    avgRemainingPct3m: 94,
  },
  {
    team: 'Doi D — LabFlow van hanh chuan',
    signers: ['Product Owner', 'Engineering Lead', 'SRE/Ops Lead', 'Executive Sponsor'],
    sloTarget: 99.9,
    freezeEvents: 2,
    execOverrides: LABFLOW_OVERRIDES,
    secExceptionsTotal: 3,
    secExceptionsVerifiedAdvisory: 3,
    avgRemainingPct3m: 42,
  },
];

console.log('=== KIEM TOAN QUAN TRI CHINH SACH NGAN SACH LOI HANG QUY ===');
console.log(&#96;Nguong canh bao: Ti le vuot rao &lt;= &#36;{MAX_OVERRIDE_RATE_PCT}% | Nhan bao mat sai &lt;= &#36;{MAX_INVALID_SEC_PCT}% | Du thua lien tuc &gt; 80%&#92;n&#96;);

for (const q of quarters) {
  const missingRoles = REQUIRED_ROLES.filter((r) =&gt; !q.signers.includes(r));
  const overrideRate = q.freezeEvents &gt; 0 ? (q.execOverrides / q.freezeEvents) * 100 : 0;
  const invalidSecRate =
    q.secExceptionsTotal &gt; 0
      ? ((q.secExceptionsTotal - q.secExceptionsVerifiedAdvisory) / q.secExceptionsTotal) * 100
      : 0;

  const findings = [];
  if (missingRoles.length &gt; 0) {
    findings.push(&#96;CHUA DU CHU KY (thieu: &#36;{missingRoles.join(', ')}) -&gt; chinh sach vo hieu khi khung hoang&#96;);
  }
  if (overrideRate &gt; MAX_OVERRIDE_RATE_PCT) {
    findings.push(&#96;VUOT RAO QUA MUC (&#36;{q.execOverrides}/&#36;{q.freezeEvents} = &#36;{overrideRate.toFixed(0)}%) -&gt; SLO &#36;{q.sloTarget}% qua chat hoac lanh dao khong cam ket&#96;);
  }
  if (invalidSecRate &gt; MAX_INVALID_SEC_PCT) {
    findings.push(&#96;LAM DUNG NHAN SECURITY_P0 (&#36;{invalidSecRate.toFixed(0)}% thieu CVE/GHSA/advisory noi bo da xac minh) -&gt; can khoa quyen duyet ve Security Lead&#96;);
  }
  if (q.avgRemainingPct3m &gt; 80) {
    findings.push(&#96;DU THUA NGAN SACH (&#36;{q.avgRemainingPct3m}%/3 thang) -&gt; nen tang toc phat hanh, dien tap chaos hoac siet SLO&#96;);
  }

  const verdict = findings.length === 0 ? 'KHOE MANH (Chinh sach dang hoat dong that)' : &#96;CAN SUA (&#36;{findings.length} van de)&#96;;
  console.log(&#96;[&#36;{q.team}]&#96;);
  console.log(&#96;  SLO: &#36;{q.sloTarget}% | Dong bang: &#36;{q.freezeEvents} | Vuot rao: &#36;{q.execOverrides} (&#36;{overrideRate.toFixed(0)}%) | Bao mat P0 hop le: &#36;{q.secExceptionsVerifiedAdvisory}/&#36;{q.secExceptionsTotal} | TB con lai: &#36;{q.avgRemainingPct3m}%&#96;);
  console.log(&#96;  Ket luan : &#36;{verdict}&#96;);
  for (const f of findings) {
    console.log(&#96;    - &#36;{f}&#96;);
  }
  console.log('');
}</code></pre>

<p>Real deterministic output measured on the authoring machine (macOS arm64, Node v26.8.1):</p>
<div class="out">=== KIEM TOAN QUAN TRI CHINH SACH NGAN SACH LOI HANG QUY ===
Nguong canh bao: Ti le vuot rao &lt;= 30% | Nhan bao mat sai &lt;= 20% | Du thua lien tuc &gt; 80%

[Doi A — Chi SRE tu viet, Product chua ky]
  SLO: 99.95% | Dong bang: 4 | Vuot rao: 3 (75%) | Bao mat P0 hop le: 2/2 | TB con lai: 5%
  Ket luan : CAN SUA (2 van de)
    - CHUA DU CHU KY (thieu: Product Owner, Engineering Lead, Executive Sponsor) -&gt; chinh sach vo hieu khi khung hoang
    - VUOT RAO QUA MUC (3/4 = 75%) -&gt; SLO 99.95% qua chat hoac lanh dao khong cam ket

[Doi B — Ky du, nhung luon tinh nang bang nhan bao mat]
  SLO: 99.9% | Dong bang: 3 | Vuot rao: 0 (0%) | Bao mat P0 hop le: 4/10 | TB con lai: 12%
  Ket luan : CAN SUA (1 van de)
    - LAM DUNG NHAN SECURITY_P0 (60% thieu CVE/GHSA/advisory noi bo da xac minh) -&gt; can khoa quyen duyet ve Security Lead

[Doi C — Ky du, qua so rui ro (thua 94% ngan sach)]
  SLO: 99.5% | Dong bang: 0 | Vuot rao: 0 (0%) | Bao mat P0 hop le: 1/1 | TB con lai: 94%
  Ket luan : CAN SUA (1 van de)
    - DU THUA NGAN SACH (94%/3 thang) -&gt; nen tang toc phat hanh, dien tap chaos hoac siet SLO

[Doi D — LabFlow van hanh chuan]
  SLO: 99.9% | Dong bang: 2 | Vuot rao: 0 (0%) | Bao mat P0 hop le: 3/3 | TB con lai: 42%
  Ket luan : KHOE MANH (Chinh sach dang hoat dong that)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — letting an “unsigned policy” or silent <code>SECURITY_P0</code> backdoor turn your error budget into theater.</strong> Look at Team A (75% of freezes overridden) and Team B (60% of security exceptions lacking a verified CVE/GHSA/internal <code>SEC-…</code> advisory). Once engineers see that freezes are routinely ignored or gamed, nobody trusts the SLO, on-call burnout spikes, and reliability debt compounds until a catastrophic outage hits. Either enforce the signed policy with machine-checked exceptions, or honestly lower the SLO target to match the level of risk the business actually wants to accept.</p></div>

<h3>How companies do this in production</h3>
<ul>
  <li><strong>One-page Error Budget Policy stored in Git next to the SLO spec:</strong> Keep the entire policy short enough to read in 3 minutes — SLO target, 4 operating bands, exact allowed exceptions (<code>SECURITY_P0</code>, <code>RELIABILITY_FIX</code>, data-safety), exclusions (monitoring failures, external outages with mitigations), explicit freeze exit criteria (plus freeze end-date annotation so freezes do not linger silently, as warned in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>), and named co-signers.</li>
  <li><strong>Automated CI/CD deploy gate + fixed release trains:</strong> GitHub Actions / Argo / Spinnaker queries the live SLO API before promoting a release (see <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Lesson 4.3</a>), deriving approver identity from GitHub Environment required reviewers / OIDC rather than caller-supplied JSON. Routine feature blocks happen automatically so engineers never have to play “deploy police” in chat.</li>
  <li><strong>Separate budgets per Critical User Journey (never one giant org-wide bucket):</strong> If an experimental Tier 2 reporting microservice burns its budget, it freezes <em>only</em> that service’s features — not the Tier 0 login or checkout team’s roadmap.</li>
  <li><strong>Shadow Mode (alert-only, non-blocking policy run) for the first 30–60 days:</strong> Before turning on hard CI/CD freezes for a new service, companies run the entire Error Budget Policy in <em>Shadow Mode</em> — logging warnings and simulated blocks without rejecting real deploys — for 1–2 cycles so teams tune <code>min_events</code> guards, verify SLI accuracy, and calibrate an achievable SLO without shocking developers.</li>
  <li><strong>Quarterly Executive &amp; Product SLO Review:</strong> Every quarter, SRE, Product, and VP Eng review the audit log: freeze count, override rate, security-exception accuracy, and unused budget — adjusting either the SLO target or reliability headcount.</li>
</ul>

<h3>🧯 If it breaks during peak hours</h3>
<p><strong>Scenario:</strong> It is <strong>08:15</strong> on LabFlow semester registration day. A new room-filter feature pushed yesterday triggered a slow SQL join under peak traffic: <code>FAST_PAGE (1h &amp; 5m &gt;= 14.4×)</code> just fired at <strong>28× burn</strong>, your 30-day error budget just dropped to <strong>-8%</strong>, and the Product Manager messages you in panic: “We promised the student union a new announcement banner at 09:00 — let us push it right after you fix the bug, and we also just got notified of a critical auth cookie vulnerability!”</p>
<ol>
  <li><strong>Stop the burn first (rollback / kill switch):</strong> Immediately roll back yesterday’s room-filter release or flip its feature flag off (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Lesson 3.5</a>). Watch the 5-minute short window drop below 14.4× within ~4–5 minutes to verify recovery.</li>
  <li><strong>Declare the Feature Freeze clearly with its exact exit condition:</strong> Post the remaining budget (<code>-8%</code>), the active <code>RED (FREEZE)</code> status, and the exact rolling-window date (plus 72h alert-free + P0 postmortem fix exit criteria) when normal feature trains resume.</li>
  <li><strong>Say “no” to the 09:00 banner using the signed policy — not personal opinion:</strong> Point to the co-signed Error Budget Policy and let the Release Gate block the announcement banner PR. If the PM believes the banner is contractually mandatory, follow the documented path: escalate to the Executive Sponsor for a logged <code>EXECUTIVE_OVERRIDE</code> rather than sneaking it in.</li>
  <li><strong>Fast-track the verified P0 security patch through the exception lane:</strong> Because an in-house auth-cookie bug has no public CVE yet, have the Security Lead issue an internal security advisory ID (e.g., <code>SEC-2026-014</code>) and approve the PR via protected GitHub Environment reviewers, verify automated tests and smoke-tests pass, and ship it with canary steps under <code>SECURITY_P0</code> — logged cleanly in <code>deploy_audit_log</code>.</li>
  <li><strong>Lock in the postmortem &amp; prevention work:</strong> Because one incident burned &gt;= 20% of the monthly budget, open a blameless postmortem ticket (covered in depth in <a href="/courses/incident-response">Incident Response</a>) and prioritize the missing SQL index + query timeout fix under <code>RELIABILITY_FIX</code> before lifting the freeze.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] “Our API’s 30-day error budget just hit 0%, so we declared a feature freeze. Tonight we found a critical SQL injection bug in login. Do we wait until next month to patch it?”</strong><br>
    <em>Sample answer:</em> No. A feature freeze pauses <em>non-essential product features and risky routine changes</em>, never P0 security patches, data-loss hotfixes, or root-cause reliability fixes. Because an in-house SQL injection bug has no public CVE, the Security Lead issues an internal advisory ID (e.g., <code>SEC-2026-014</code>) and approves the PR through the documented <code>SECURITY_P0</code> exception lane — alongside passing automated smoke-tests and an audit log entry.<br>
    <em>Follow-up “why?”:</em> “How do you stop people from abusing the security exception label to push normal features?” — Enforce reviewer identity in CI/CD auth (GitHub Environment required reviewers / <code>CODEOWNERS</code> restricted to Security Lead / CISO — never trusting a self-supplied JSON field), require a verified CVE/GHSA/internal <code>SEC-…</code> advisory, and audit invalid-exception rates every quarter.<br>
    <em>Common mistake:</em> Saying “a freeze means zero deploys of any kind” (leaving a live exploit open), requiring a public CVE for internal app bugs, or “just let anyone add a <code>hotfix</code> label to bypass CI.”</li>
  <li><strong>[Junior / 1–2 years] “Why does Google SRE pair a 1-hour window with a 5-minute window using <code>AND</code> for fast burn-rate alerts, instead of alerting on a single 1-hour window?”</strong><br>
    <em>Sample answer:</em> Two reasons: precision and reset time. A single 5-minute window fires on harmless 2-minute blips, while a single 1-hour window suffers a huge reset tail — as Demo 2 proved, after a 15-minute outage recovers, a 1-hour-only alert keeps screaming for <strong>54 extra minutes</strong>. Pairing <code>1h AND 5m &gt;= 14.4×</code> detects the real outage in ~5 minutes, filters out brief spikes, and auto-resets in ~4 minutes once errors stop.<br>
    <em>Follow-up “why?”:</em> “What breaks when you copy <code>1h AND 5m &gt;= 14.4×</code> straight onto a low-traffic internal service at 3 AM?” — With only 20 requests in 5 minutes, 4 errors equal 20% (200× burn) and wake the on-call engineer for almost nothing; you must add a <code>min_events</code> volume guard and rely on synthetic probes for overnight total-outage detection.<br>
    <em>Common mistake:</em> Explaining only how burn rate is calculated without mentioning reset time or the low-traffic trap.</li>
  <li><strong>[Mid / 2–3 years] “Our team’s service has ended the last four months with 99.98% availability against a 99.5% SLO. Our manager wants to celebrate — what is your reaction as an SRE?”</strong><br>
    <em>Sample answer:</em> Ending with ~96% unused error budget month after month is a signal to act, not just celebrate. It creates two hidden risks: we may be moving too slowly (holding back features, upgrades, or chaos drills out of excessive caution), and downstream teams will silently depend on 99.98% reliability even though we only committed to 99.5% (the Over-achievement Trap). We should either deliberately invest part of the budget in major upgrades, faster release trains, and chaos drills, or formally tighten the SLO if users genuinely need higher reliability.<br>
    <em>Follow-up “why?”:</em> “Why not silently keep 99.5% on paper while delivering 99.98%?” — Because the first time you run a legitimate maintenance window that uses 0.3% of your 0.5% budget, every downstream team that secretly relied on 99.98% will break.<br>
    <em>Common mistake:</em> Assuming higher uptime is always strictly better with zero downsides.</li>
  <li><strong>[Senior / 3+ years] “We rolled out an Error Budget Policy six months ago, yet in 3 out of 4 freezes leadership told us to ignore it and ship features anyway. How do you diagnose and fix this?”</strong><br>
    <em>Sample answer:</em> A 75% executive override rate means the policy is broken — either Product and Engineering leadership never genuinely co-signed the trade-off in peacetime, or the SLO target (e.g., 99.95% on a single-region stack) is unrealistically tight for the business’s risk appetite, forcing constant painful freezes. Fix it in three steps: (1) bring Product, Eng Lead, SRE, and VP Eng together for a quarterly policy reset using the real override audit log; (2) either lower the SLO honestly (e.g., 99.95% → 99.9%) or fund the reliability architecture needed to hit it; and (3) wire the co-signed bands and explicit override logging into the CI/CD Release Gate.<br>
    <em>Follow-up “why?”:</em> “Should config changes and database migrations also be covered by the freeze?” — Yes; outages like Cloudflare (11/2025) and CrowdStrike (07/2024) prove non-code changes burn the exact same user error budget as code deploys.<br>
    <em>Common mistake:</em> Blaming “bad managers” instead of checking whether the SLO was unrealistic or unsigned.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>SLO_TARGET=99.95 EXTRA_BAD_EVENTS=250 node chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs</code>. Compare the allowed monthly error budget and the exact day LabFlow enters <code>RED (FREEZE)</code> against the default <code>99.9%</code> run. Why did a small 0.05 percentage-point bump in SLO trigger a freeze 12 days earlier?</li>
  <li>Run <code>SLO_TARGET=99.95 MIN_EVENTS_5M=0 node chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs</code>. Inspect Scenario A (03:04 AM), Scenario C (single-window vs. dual-window reset time), and the total firing minutes of <code>FAST_PAGE</code>. Explain why removing <code>MIN_EVENTS_5M</code> caused the first page to fire at minute <code>182</code> and why Scenario D now triggers <code>FAST_PAGE</code> too. (<em>Hint to verify your math:</em> at <code>SLO = 99.95%</code>, the allowed error rate halves to <code>0.05%</code>; Scenario D’s <code>1/130 ≈ 0.769%</code> error rate produces a burn rate of <code>0.769% / 0.05% = 15.38×</code> — roughly <code>0.75% / 0.05% = 15×</code>, above the <code>14.4×</code> threshold — so <code>FAST_PAGE</code> fires throughout Scenario D’s 6 hours too.)</li>
  <li>Run <code>BUDGET_AFTER_INCIDENT=35 node chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs</code>. Check the SQL audit table: which releases pass with <code>HTTP 200 ALLOWED_CANARY_ONLY</code>, and why is <code>rel-106</code> (<code>CONFIG_CHANGE</code>) still blocked with <code>HTTP 403 BLOCKED_CANARY_REQUIRED</code> even though the team is not in a full freeze?</li>
  <li>Run <code>LABFLOW_OVERRIDES=1 MAX_OVERRIDE_RATE_PCT=30 node chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs</code>. How does just one executive override out of two freezes change Team D’s quarterly audit verdict, and what two honest options should Team D bring to its quarterly SLO review?</li>
</ol>
<p><strong>Done when:</strong> You have real terminal output matching all four verified checkpoints: (1) raising SLO to <code>99.95%</code> halves allowed errors from <strong>1,200 → 600</strong> and pushes LabFlow into <code>RED (FREEZE)</code> already on <strong>Day 12</strong> (<code>-80</code> errors, <code>-13.3%</code>); (2) with <code>SLO_TARGET=99.95 MIN_EVENTS_5M=0</code>, Scenario A fires a false 3 AM page (<code>5m = 400.0x</code>, <code>1h = 33.3x</code>, first fire at <strong>minute 182</strong>), single-window 1h hangs for <strong>57 minutes</strong> vs. dual-window <strong>4 minutes</strong>, and <code>FAST_PAGE</code> jumps from <strong>14 → 330 firing minutes</strong> (with <strong>305 minutes</strong> inside Scenario D alone) because Scenario D’s 1h burn hits <code>15.38x</code> (&gt;= 14.4x); (3) at <code>BUDGET_AFTER_INCIDENT=35</code> (Yellow band), <code>rel-102</code>, <code>rel-104a</code>, <code>rel-104b</code>, and <code>rel-105</code> pass as <code>HTTP 200 ALLOWED_CANARY_ONLY</code> while <code>rel-106</code> (<code>canaryEnabled: false</code>) is blocked with <code>HTTP 403 BLOCKED_CANARY_REQUIRED</code>; and (4) setting <code>LABFLOW_OVERRIDES=1</code> flips Team D from <code>KHOE MANH</code> to <code>CAN SUA (1 van de)</code> with a <strong>50% override rate</strong> (&gt; 30%).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Error Budget Policy</span><span class="v">A co-signed operational contract defining exact actions (release pace, canary rules, feature freezes, exit criteria, exclusions, and exceptions) at each remaining-budget level.</span></div>
  <div class="kv"><span class="k">Release Train</span><span class="v">A fixed, predictable deployment schedule where ready changes board on time and late changes wait for the next train instead of triggering ad-hoc rushes.</span></div>
  <div class="kv"><span class="k">Feature Freeze &amp; Shadow Mode</span><span class="v">A Feature Freeze pauses non-essential launches when budget hits 0%; Shadow Mode runs the policy in alert-only, non-blocking mode for 30–60 days before hard enforcement.</span></div>
  <div class="kv"><span class="k">Multi-Window, Multi-Burn-Rate Alerting</span><span class="v">Pairing a long window and a short window (1/12 length) with AND across multiple burn thresholds (e.g., 14.4×, 6×, 3×, 1×) for fast detection, low noise, and quick auto-reset.</span></div>
  <div class="kv"><span class="k">Reset Time</span><span class="v">How long an alert stays firing after an outage has already been fixed; pairing a short window cuts reset time from ~54 minutes down to ~4–5 minutes.</span></div>
  <div class="kv"><span class="k">Minimum Volume Guard &amp; Synthetic Probe</span><span class="v"><code>min_events</code> requires a request-count floor before fast burn-rate alerts page (stopping 3 AM false alarms), paired with an external Synthetic Probe that sends periodic test requests to catch zero-traffic blackouts.</span></div>
  <div class="kv"><span class="k">P0 Security Exception</span><span class="v">A strictly audited bypass allowing verified critical security patches (CVE, GHSA, or internal Security Lead advisory like <code>SEC-…</code> + authenticated Security Lead approval + smoke-tests) to ship during a freeze.</span></div>
  <div class="kv"><span class="k">Policy Gaming &amp; <code>EXECUTIVE_OVERRIDE</code></span><span class="v">Bypassing freezes via fake security labels or frequent <code>EXECUTIVE_OVERRIDE</code> calls (formal freeze bypasses signed by the Executive Sponsor — VP Eng / CTO) — top diagnostic metrics in quarterly SLO audits.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An error budget only creates reliability when wired into a one-page <strong>Error Budget Policy</strong> with graduated bands (Green → Yellow → Orange 0–20% → Red &lt;= 0% Freeze), explicit freeze exit criteria, exclusions, fixed <strong>Release Trains</strong>, and a single-incident postmortem cap (&gt;= 20%).</li>
  <li>A Feature Freeze must cover <strong>config files, feature flags, content updates, and migrations</strong> — not just app code (as Cloudflare 11/2025 and CrowdStrike 07/2024 proved).</li>
  <li>Multi-window, multi-burn-rate alerting (<code>1h &amp; 5m &gt;= 14.4×</code> = 2%/1h, <code>6h &amp; 30m &gt;= 6×</code>, <code>24h &amp; 2h &gt;= 3×</code>, <code>72h &amp; 6h &gt;= 1×</code>) solved transient blips, caught slow leaks via <code>MED_PAGE</code>, and cut hanging-pager reset time from 54 minutes to 4 minutes in Demo 2 — while <code>MIN_EVENTS_5M</code> stopped the 03:04 AM low-traffic false page.</li>
  <li>Freezes always keep a strictly audited exception lane for verified <strong>P0 security patches</strong> (CVE, GHSA, or internal <code>SEC-…</code> advisory + authenticated Security Lead approval via CI/CD + smoke-tests) and root-cause <strong>reliability fixes</strong>, enforced by an automated Release Gate (Demo 3).</li>
  <li><strong>Four roles must co-sign the policy in peacetime</strong> (Product Owner, Engineering Lead, SRE/Ops Lead, Executive Sponsor); quarterly audits flag unsigned policies, &gt; 30% override rates, security-tag abuse, and chronic &gt; 80% unused budgets.</li>
  <li>Next in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>, you will compare your own SLO against Cloudflare, AWS, and VPS provider SLAs — and learn how to design around hard dependencies so provider blips do not burn your budget.</li>
</ul>

<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">The Site Reliability Workbook — Alerting on SLOs (Chapter 5)</span><span class="lc-sub">The authoritative source of multi-window, multi-burn-rate alerting, detection vs. reset time analysis, and low-traffic handling.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">The Site Reliability Workbook — Error Budget Policy &amp; Implementing SLOs</span><span class="lc-sub">Official template and governance guidance on writing a co-signed Error Budget Policy, freeze rules, and escalation paths.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Embracing Risk &amp; Release Engineering</span><span class="lc-sub">Foundational chapters explaining why error budgets align Product and Engineering and how release trains reduce deployment risk.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Cloudflare outage on November 18, 2025</span><span class="lc-sub">Official postmortem proving that an auto-generated configuration/feature file can burn a massive error budget just like a code deploy.</span></span>
</a>
<a class="link-card" href="https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Microsoft Official Update — CrowdStrike Outage (July 2024)</span><span class="lc-sub">Official summary estimating 8.5 million impacted Windows devices when rapid-response content bypassed staged rollouts.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Operational governance guidance on change management, automated deployment safety gates, and post-incident learning loops.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Chính sách Ngân sách lỗi, Nhịp phát hành &amp; Vận hành Tốc độ đốt</span>
<h2>Biến ngân sách lỗi thành bộ máy ra quyết định: đóng băng, nhịp phát hành, ngoại lệ bảo mật và chữ ký cam kết</h2>
<p class="lead">Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a> bạn đã thấy mỗi “số 9” tốn bao nhiêu phút hỏng và nhân sự trực, còn ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a> bạn đã dựng được bộ SLI trung thực cho từng hành trình người dùng. Nhưng đặt một con số ngân sách lỗi (<strong>error budget</strong>) lên bảng theo dõi sẽ chẳng đổi được gì nếu tới lúc ngân sách cạn kiệt mà không ai thay đổi cách làm việc. Trong bài này, bạn sẽ biến ngân sách lỗi thành quy tắc vận hành chạy được mỗi ngày: nối số dư ngân sách với <strong>nhịp phát hành cố định (release train)</strong> và cơ chế <strong>đóng băng tính năng (feature freeze)</strong> theo nhiều bậc, tự tính <strong>cảnh báo tốc độ đốt nhiều cửa sổ (multi-window, multi-burn-rate)</strong> trực tiếp từ 72 giờ access log có cấu trúc của <strong>LabFlow</strong> (gồm cả bẫy lưu lượng thấp lúc 3 giờ sáng), vận hành thật một <strong>cổng kiểm soát phát hành HTTP (Release Gate)</strong> kèm sổ cái kiểm toán SQL trên <code>127.0.0.1</code> để mở đường riêng cho <strong>bản vá bảo mật P0</strong> trong khi chặn tính năng đội lốt và chỉnh cấu hình bừa bãi, và kiểm toán xem ai bắt buộc phải đồng ký chính sách để nó không bị gạt sang một bên lúc khủng hoảng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability &amp; Monitoring 9.3 — SLO, ngân sách lỗi, tốc độ đốt</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4 — SLO, ngân sách lỗi và thiết kế cho hỏng hóc</a>: định nghĩa cơ bản SLI/SLO/ngân sách lỗi, bảng quy đổi phút chết 30 ngày (99% tới 99,99%), câu PromQL tốc độ đốt cơ bản và đặc điểm tự hồi phục vô hình của cửa sổ trượt 30 ngày. Bài này <strong>không</strong> giảng lại phần nền đó mà đi sâu hẳn vào <strong>cơ chế ra quyết định vận hành hằng ngày</strong>: gắn ngân sách lỗi vào nhịp phát hành và cổng kiểm soát CI/CD, tính thời gian phát hiện và thời gian tự tắt của cảnh báo đa cửa sổ từ access log thật (kèm chốt chống báo động giả lúc vắng khách), thiết kế ngoại lệ chống lạm dụng cho bản vá bảo mật P0, và cơ chế đồng ký quản trị giữa các bộ phận.</p></div>

<h3>1. Ngân sách còn thì được mạo hiểm, hết thì ưu tiên độ tin cậy (và cách nhịp phát hành giữ kỷ luật)</h3>
<p>Hãy liên tưởng ngân sách lỗi giống như sự kết hợp giữa lịch tàu chạy hằng tháng của nhà ga và hạn mức chi tiêu trong ví gia đình. Mỗi tháng, bạn bắt đầu với một khoản rủi ro được phép tiêu — ví dụ <strong>0,1%</strong> tổng lượt đặt phòng hợp lệ ứng với mục tiêu <strong>SLO 99,9%</strong> cho <code>POST /api/bookings</code> trên LabFlow. Khi trong ví vẫn còn tới 80% ngân sách, bạn <em>được khuyến khích</em> chi tiêu một phần một cách có chủ đích: ra mắt tính năng mới, tái cấu trúc (refactor) tầng middleware Express cũ, nâng cấp cơ sở dữ liệu (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-2-nang-cap-pg">Bài 10.2</a>), hoặc diễn tập tiêm lỗi có kiểm soát — chaos engineering (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Bài 11.1</a>). Ngược lại, khi ví chạm 0%, cả đội không phải ngồi cãi nhau hai tiếng đồng hồ xem tính năng sắp đẩy có “an toàn lắm không”. Quy tắc đã ký sẵn tự động kích hoạt: <strong>tạm dừng phát hành tính năng mới cho tới khi độ tin cậy hồi phục</strong>.</p>

<p>Để quy tắc đó vận hành êm ái ngoài đời thật, các đội kỹ thuật lớn ghép ngân sách lỗi với <strong>Nhịp phát hành cố định (Release Train — chuyến tàu phát hành)</strong>, ví dụ cố định mỗi thứ Ba và thứ Năm lúc 10:00 sáng, hoặc hằng ngày lúc 14:00. Hãy hình dung chuyến tàu xuất phát từ ga Hà Nội đúng 10:00: pull request (PR) nào vượt qua toàn bộ kiểm thử trước 09:45 thì lên chuyến 10:00; PR nào trễ thì không ai giữ cả nhà ga lại chờ hay chạy một lượt deploy vội vàng — nó chỉ việc lên chuyến tàu kế tiếp. Khi nối chuyến tàu phát hành với số dư ngân sách lỗi, quyết định “đẩy hay dừng” không còn là cú phanh gấp gây sốc, mà chuyển thành bốn nấc vận hành rõ ràng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mức 1 · XANH (GREEN)</span><span class="lz-t">Còn &gt; 50% ngân sách</span><span class="lz-d">Chạy đúng lịch tàu bình thường (vd thứ Ba &amp; thứ Năm). Tính năng mới, migration theo kế hoạch và diễn tập chaos chạy thoải mái với canary chuẩn.</span></div>
  <div class="lz-step"><span class="lz-k">Mức 2 · VÀNG (YELLOW)</span><span class="lz-t">Còn 20%–50% ngân sách</span><span class="lz-d">Giữ nguyên giờ tàu nhưng giảm một nửa số thay đổi mỗi chuyến, bắt buộc triển khai nhỏ giọt (canary) ủ lâu hơn, và phải có phương án lùi bản (rollback) rõ ràng trước khi lên tàu.</span></div>
  <div class="lz-step"><span class="lz-k">Mức 3 · CAM (ORANGE)</span><span class="lz-t">Còn 0%–20% ngân sách (&gt; 0%)</span><span class="lz-d">Giảm nhịp xuống 1 chuyến/tuần (chỉ nhận bản sửa nhỏ, rủi ro thấp). Hoãn refactor/migration lớn và dành &gt;= 50% sức của sprint cho độ tin cậy.</span></div>
  <div class="lz-step"><span class="lz-k">Mức 4 · ĐỎ (RED)</span><span class="lz-t">&lt;= 0% (hoặc đốt P0)</span><span class="lz-d"><strong>Đóng băng tính năng (Feature Freeze)</strong>: CI/CD chặn PR tính năng mới và chỉnh cấu hình không gấp. Chỉ cho qua bản vá bảo mật P0 hợp lệ, bản sửa gốc rễ độ tin cậy và cứu dữ liệu (cho tới khi đạt đủ điều kiện thoát đóng băng ở Mục 3).</span></div>
</div>

<p>Ngoài mốc sàn 0%, cuốn <em>The Site Reliability Workbook</em> (Google, 2018) còn nhấn mạnh thêm một quy tắc cực kỳ thực tế: <strong>ngưỡng postmortem cho một sự cố đơn lẻ (single-incident cap)</strong> — ví dụ bất kỳ sự cố đơn lẻ nào đốt từ <strong>&gt;= 20%</strong> ngân sách lỗi cả tháng trở lên đều bắt buộc viết báo cáo sau sự cố không đổ lỗi (blameless postmortem) và giao ít nhất một hạng mục phòng ngừa P0, ngay cả khi ngân sách tháng vẫn còn 65%. Vì sao? Nếu cứ đợi tới lúc dính năm vụ mỗi vụ 20% mới chịu sửa script deploy lỗi thì chắc chắn tháng nào đội cũng rơi vào đóng băng nặng.</p>

<div class="note-ct"><p><strong>Tình huống thật từ cuongthai.com (khi chưa có nhịp phát hành và cổng chặn tự động):</strong> Trong hai ngày <strong>19–20/08/2026</strong> khi phát hành app desktop, nhiều phiên làm việc cùng bấm phát hành một lúc — gây ra <strong>11 lần tăng số phiên bản trong 4,5 giờ</strong>, một số phiên bản tăng rồi không bao giờ được công bố, thậm chí có phiên bản bị dựng hai lượt chồng lên cùng một bản phát hành. Điểm rất đáng nhớ: cờ <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> các lượt chạy trùng chứ không <em>chặn</em> chúng. Cách chữa dứt điểm là gom về một script phát hành duy nhất kiểm “không có lượt dựng nào đang chạy” và “số phiên bản chưa từng công bố”, kèm chốt chặn thứ hai ngay trong workflow (và ngày <strong>23/09/2026</strong>, script deploy đẩy nhầm nhánh <code>HEAD</code> tại lúc đẩy thay vì đúng mã commit SHA đã deploy, làm lọt 26 commit chưa deploy lên GitHub — cách chữa là chốt cứng SHA ngay lúc bắt đầu). Trước đó ngày <strong>18/08/2026</strong>, một lần nhầm Dockerfile nền Alpine/musl đã làm API chết <code>502</code> khoảng 7 phút (đốt ~16% ngân sách thời gian tháng của mức 99,9% chỉ trong một lượt). Một chuyến tàu phát hành có cổng kiểm tự động biến cả ba rủi ro đó từ trí nhớ con người thành chốt chặn bằng máy.</p></div>

<p>Còn chiều ngược lại thì sao — chuyện gì xảy ra nếu dịch vụ của bạn kết thúc <strong>ba tháng liên tiếp với &gt; 80% ngân sách lỗi còn nguyên chưa đụng tới</strong>? Đừng vội mở tiệc ăn mừng — đó là tín hiệu cảnh báo. Dư thừa ngân sách (<em>under-spending</em>) thường chỉ ra một trong hai vấn đề: hoặc đội đang quá rụt rè, kìm tốc độ ra sản phẩm và trì hoãn những việc đáng lẽ phải làm (như nâng cấp PostgreSQL lớn hay diễn tập phục hồi), hoặc SLO đặt quá lỏng so với thực tế khiến bạn rơi vào <strong>Bẫy vượt chuẩn quá mức (Over-achievement Trap)</strong> đã phân tích ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a> (các đội phụ thuộc âm thầm tin rằng bạn đạt 99,99% dù trên giấy bạn chỉ cam kết 99,5%). Chủ động “tiêu” phần ngân sách dư đó vào việc nâng cấp, diễn tập chaos và tăng tốc nhịp phát hành giúp hệ thống vừa khoẻ thật vừa không gây bất ngờ cho ai.</p>

<h4>Chạy thử từng bước — Demo 1: Bộ máy Chính sách Ngân sách lỗi &amp; Nhịp phát hành 30 ngày của LabFlow</h4>
<p>Lưu thành <code>chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs</code> và chạy bằng Node 22+ (không cần gói npm ngoài). Ở đây <strong>Tier (Tầng)</strong> là mức độ quan trọng của dịch vụ đã phân ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Bài 0.2</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a> (<strong>Tier 0</strong> = luồng sống còn như đăng nhập, đặt phòng <code>POST /api/bookings</code>; <strong>Tier 1</strong> = luồng quan trọng nhưng chịu lỗi tốt hơn như tra cứu phòng <code>GET /api/rooms</code>; <strong>Tier 2</strong> = báo cáo/tính năng phụ). Chương trình theo dõi lưu lượng <strong>giả định</strong> 1.200.000 lượt <code>POST /api/bookings</code> hợp lệ trong 30 ngày của LabFlow qua bốn mốc sự kiện, tự tính chuyển nấc 4 vùng GREEN → YELLOW → ORANGE → RED, kích hoạt ngưỡng postmortem 1 vụ &gt;= 20%, đồng thời kiểm tra tình trạng dư thừa ngân sách ở luồng Tier 1 (<code>GET /api/rooms</code> với lưu lượng <strong>giả định</strong> 800.000 request/tháng):</p>

<pre><code class="language-javascript">// chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs
// Mo phong dong co chinh sach Ngan sach loi (Error Budget Policy) va Nhip phat hanh (Release Train)
// cho LabFlow tren cua so truot 30 ngay — tinh dung muc hanh dong (GREEN / YELLOW / ORANGE / RED)
// va phat hien tinh trang "du thua ngan sach" (unused budget).
// Chay tren Node 22+ (khong can goi npm ngoai):
//   node chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs
// Thu doi gia dinh qua bien moi truong:
//   SLO_TARGET=99.95 SINGLE_INCIDENT_CAP_PCT=20 EXTRA_BAD_EVENTS=250 node chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs

const SLO_TARGET = Number(process.env.SLO_TARGET ?? 99.9);
const SINGLE_INCIDENT_CAP_PCT = Number(process.env.SINGLE_INCIDENT_CAP_PCT ?? 20);
const EXTRA_BAD_EVENTS = Number(process.env.EXTRA_BAD_EVENTS ?? 0);

const errorBudgetFraction = (100 - SLO_TARGET) / 100;
const MONTHLY_VALID_REQUESTS = 1_200_000; // Gia dinh LabFlow: 1.2M luot POST /api/bookings / 30 ngay
const TOTAL_ALLOWED_BAD = Math.round(MONTHLY_VALID_REQUESTS * errorBudgetFraction);

// Cac moc su kien gia lap trong 30 ngay (khong phai du lieu thuc dia cua mot truong cu the)
const checkpoints = [
  {
    day: 'Ngay 05',
    event: 'Chay em sau khi on dinh dau ky',
    cumBad: 140,
    maxSingleIncidentBad: 60,
  },
  {
    day: 'Ngay 12',
    event: 'Loi pool PostgreSQL nhe 18 phut + 1 dot tang tai',
    cumBad: 680,
    maxSingleIncidentBad: 210,
  },
  {
    day: 'Ngay 19',
    event: 'Deploy thieu index lam cham timeout 12 phut',
    cumBad: 1020 + EXTRA_BAD_EVENTS,
    maxSingleIncidentBad: 310 + EXTRA_BAD_EVENTS,
  },
  {
    day: 'Ngay 24',
    event: 'Migration khoi chay nham gio cao diem -&gt; dot sach ngan sach',
    cumBad: 1320 + EXTRA_BAD_EVENTS,
    maxSingleIncidentBad: 300,
  },
];

function evaluatePolicy(cumBad, maxSingleBad) {
  const remainingBad = TOTAL_ALLOWED_BAD - cumBad;
  const remainingPct = (remainingBad / TOTAL_ALLOWED_BAD) * 100;
  const singleSharePct = (maxSingleBad / TOTAL_ALLOWED_BAD) * 100;

  let band = 'GREEN';
  let releaseTrain = 'Chuyen tau thu 3 &amp; thu 5 (binh thuong)';
  let canaryRule = 'Canary 5% -&gt; 25% -&gt; 100% (u 15 phut)';
  let action = 'Duoc day tinh nang moi, refactor, chaos drill co kiem soat';

  if (remainingPct &lt;= 0) {
    band = 'RED (FREEZE)';
    releaseTrain = 'DONG BANG chuyen tau tinh nang (Feature Freeze)';
    canaryRule = 'Chi P0 Bao mat + Sua do tin cay (bat buoc canary + review kep)';
    action = '100% uu tien xu ly nguyen nhan dot ngan sach; chan PR tinh nang moi';
  } else if (remainingPct &lt;= 20) {
    band = 'ORANGE';
    releaseTrain = 'Giam nhip con 1 chuyen/tuan (chi PR nho, rui ro thap)';
    canaryRule = 'Canary 1% -&gt; 5% -&gt; 25% -&gt; 100% (u 60 phut moi bac)';
    action = 'Hoan refactor/migration lon; don &gt;= 50% sprint vao do tin cay';
  } else if (remainingPct &lt;= 50) {
    band = 'YELLOW';
    releaseTrain = 'Giu chuyen tau co dinh, giam mot nua kich thuoc moi chuyen';
    canaryRule = 'Canary bat buoc 5% -&gt; 20% -&gt; 100% (u 30 phut)';
    action = 'Siet review &amp; smoke-test; co ke hoach rollback truoc khi len tau';
  }

  const postmortemRequired = singleSharePct &gt;= SINGLE_INCIDENT_CAP_PCT;
  return { remainingBad, remainingPct, singleSharePct, band, releaseTrain, canaryRule, action, postmortemRequired };
}

console.log(&#96;=== CHINH SACH NGAN SACH LOI &amp; NHIP PHAT HANH (LABFLOW — POST /api/bookings) ===&#96;);
console.log(&#96;SLO muc tieu           : &#36;{SLO_TARGET}% tren 30 ngay (ti le loi cho phep = &#36;{(errorBudgetFraction * 100).toFixed(3)}%)&#96;);
console.log(&#96;Tong luot hop le (30d) : &#36;{MONTHLY_VALID_REQUESTS.toLocaleString('en-US')} request -&gt; Ngan sach toi da = &#36;{TOTAL_ALLOWED_BAD} request loi&#96;);
console.log(&#96;Nguong 1 vu bat buoc P0 postmortem: &gt;= &#36;{SINGLE_INCIDENT_CAP_PCT}% ngan sach thang (&#36;{Math.ceil(TOTAL_ALLOWED_BAD * SINGLE_INCIDENT_CAP_PCT / 100)} loi)&#92;n&#96;);

for (const cp of checkpoints) {
  const res = evaluatePolicy(cp.cumBad, cp.maxSingleIncidentBad);
  console.log(&#96;[&#36;{cp.day}] &#36;{cp.event}&#96;);
  console.log(&#96;  Loi tich luy 30d : &#36;{cp.cumBad}/&#36;{TOTAL_ALLOWED_BAD} | Con lai: &#36;{res.remainingBad} (&#36;{res.remainingPct.toFixed(1)}%) -&gt; TRANG THAI: &#36;{res.band}&#96;);
  console.log(&#96;  Vu nang nhat     : &#36;{cp.maxSingleIncidentBad} loi (&#36;{res.singleSharePct.toFixed(1)}% ngan sach) -&gt; Postmortem bat buoc: &#36;{res.postmortemRequired ? 'CO (vuot nguong 1 vu!)' : 'Khong'}&#96;);
  console.log(&#96;  Nhip phat hanh   : &#36;{res.releaseTrain}&#96;);
  console.log(&#96;  Quy tac canary   : &#36;{res.canaryRule}&#96;);
  console.log(&#96;  Quyet dinh       : &#36;{res.action}&#92;n&#96;);
}

// Kiem tra tinh huong nguoc: DU THUA NGAN SACH (Under-spending)
// Gia dinh LabFlow: GET /api/rooms (Tier 1) co 800.000 request hop le/30 ngay (so gia dinh minh hoa)
const tier1Slo = 99.5;
const TIER1_MONTHLY_REQUESTS = 800_000;
const tier1Allowed = Math.round(TIER1_MONTHLY_REQUESTS * ((100 - tier1Slo) / 100)); // 4.000 loi cho phep
const tier1ActualBad = 65; // thuc te gia dinh chi 65 loi (99.992%)
const tier1RemainingPct = ((tier1Allowed - tier1ActualBad) / tier1Allowed) * 100;

console.log('=== KIEM TRA NGAN SACH DU THUA (LABFLOW — GET /api/rooms, Tier 1) ===');
console.log(&#96;SLO cam ket: &#36;{tier1Slo}% (cho phep &#36;{tier1Allowed} loi) | Thuc te 3 thang lien: &#36;{tier1ActualBad} loi/thang (99.992%)&#96;);
console.log(&#96;Ngan sach con thua: &#36;{tier1RemainingPct.toFixed(2)}% (&gt; 80% trong 3 thang lien tiep)&#96;);
console.log('=&gt; Goi y van hanh: Dung phan du de nang cap PostgreSQL/Node, dien tap Chaos Engineering, tang nhip phat hanh, HOAC siet SLO len 99.9% neu nguoi dung that su can.');</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — phép tính tất định, cùng đầu vào máy bạn sẽ in đúng từng con số):</p>
<div class="out">=== CHINH SACH NGAN SACH LOI &amp; NHIP PHAT HANH (LABFLOW — POST /api/bookings) ===
SLO muc tieu           : 99.9% tren 30 ngay (ti le loi cho phep = 0.100%)
Tong luot hop le (30d) : 1,200,000 request -&gt; Ngan sach toi da = 1200 request loi
Nguong 1 vu bat buoc P0 postmortem: &gt;= 20% ngan sach thang (240 loi)

[Ngay 05] Chay em sau khi on dinh dau ky
  Loi tich luy 30d : 140/1200 | Con lai: 1060 (88.3%) -&gt; TRANG THAI: GREEN
  Vu nang nhat     : 60 loi (5.0% ngan sach) -&gt; Postmortem bat buoc: Khong
  Nhip phat hanh   : Chuyen tau thu 3 &amp; thu 5 (binh thuong)
  Quy tac canary   : Canary 5% -&gt; 25% -&gt; 100% (u 15 phut)
  Quyet dinh       : Duoc day tinh nang moi, refactor, chaos drill co kiem soat

[Ngay 12] Loi pool PostgreSQL nhe 18 phut + 1 dot tang tai
  Loi tich luy 30d : 680/1200 | Con lai: 520 (43.3%) -&gt; TRANG THAI: YELLOW
  Vu nang nhat     : 210 loi (17.5% ngan sach) -&gt; Postmortem bat buoc: Khong
  Nhip phat hanh   : Giu chuyen tau co dinh, giam mot nua kich thuoc moi chuyen
  Quy tac canary   : Canary bat buoc 5% -&gt; 20% -&gt; 100% (u 30 phut)
  Quyet dinh       : Siet review &amp; smoke-test; co ke hoach rollback truoc khi len tau

[Ngay 19] Deploy thieu index lam cham timeout 12 phut
  Loi tich luy 30d : 1020/1200 | Con lai: 180 (15.0%) -&gt; TRANG THAI: ORANGE
  Vu nang nhat     : 310 loi (25.8% ngan sach) -&gt; Postmortem bat buoc: CO (vuot nguong 1 vu!)
  Nhip phat hanh   : Giam nhip con 1 chuyen/tuan (chi PR nho, rui ro thap)
  Quy tac canary   : Canary 1% -&gt; 5% -&gt; 25% -&gt; 100% (u 60 phut moi bac)
  Quyet dinh       : Hoan refactor/migration lon; don &gt;= 50% sprint vao do tin cay

[Ngay 24] Migration khoi chay nham gio cao diem -&gt; dot sach ngan sach
  Loi tich luy 30d : 1320/1200 | Con lai: -120 (-10.0%) -&gt; TRANG THAI: RED (FREEZE)
  Vu nang nhat     : 300 loi (25.0% ngan sach) -&gt; Postmortem bat buoc: CO (vuot nguong 1 vu!)
  Nhip phat hanh   : DONG BANG chuyen tau tinh nang (Feature Freeze)
  Quy tac canary   : Chi P0 Bao mat + Sua do tin cay (bat buoc canary + review kep)
  Quyet dinh       : 100% uu tien xu ly nguyen nhan dot ngan sach; chan PR tinh nang moi

=== KIEM TRA NGAN SACH DU THUA (LABFLOW — GET /api/rooms, Tier 1) ===
SLO cam ket: 99.5% (cho phep 4000 loi) | Thuc te 3 thang lien: 65 loi/thang (99.992%)
Ngan sach con thua: 98.38% (&gt; 80% trong 3 thang lien tiep)
=&gt; Goi y van hanh: Dung phan du de nang cap PostgreSQL/Node, dien tap Chaos Engineering, tang nhip phat hanh, HOAC siet SLO len 99.9% neu nguoi dung that su can.</div>

<p>Hãy đọc mạch chuyển đổi từ Ngày 05 sang Ngày 24: đội kỹ thuật <em>không</em> lao thẳng từ 100 km/h đâm vào tường đóng băng ở Ngày 24. Ngay ở Ngày 12 (còn 43,3%), chuyến tàu đã thu nhỏ cỡ lô; sang Ngày 19 (còn 15,0%, cộng thêm một vụ đơn lẻ đốt 310 lỗi = 25,8% ngân sách tháng), chính sách tự kích hoạt postmortem bắt buộc và kéo một nửa sprint về sửa độ tin cậy. Và hãy để ý sự đánh đổi giữa chọn <strong>99,9% và 99,95%</strong>: ở Thực hành bước 1, chỉ cần nâng SLO lên 99,95%, ngân sách lỗi bị cắt đôi (1.200 → 600 lỗi), đẩy LabFlow vào đóng băng ngay từ <strong>Ngày 12</strong> thay vì Ngày 24. SLO càng chặt thì bạn mua thêm được một chút thời gian chạy, đánh đổi bằng những đợt đóng băng tính năng đến sớm và dày hơn hẳn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hiểu Đóng băng tính năng là “chỉ ngừng đẩy code ứng dụng” còn tệp cấu hình, cờ tính năng và cập nhật dữ liệu thì vẫn cho bay thẳng lên production.</strong> Người dùng chẳng phân biệt sự cố đến từ một dòng TypeScript hay một tệp cấu hình JSON. Hai sự cố lớn đã chứng minh điều này một cách phũ phàng: ngày <strong>19/07/2024</strong>, CrowdStrike phát hành tệp nội dung Rapid Response Content (Channel File 291) bỏ qua triển khai từng bước làm treo màn hình xanh ước tính <strong>8,5 triệu</strong> máy Windows (theo cập nhật chính thức của Microsoft); ngày <strong>18/11/2025</strong>, một thay đổi quyền trên ClickHouse tại Cloudflare khiến tệp cấu hình Bot Management (feature file) tự sinh gần gấp đôi vượt giới hạn 200 feature của proxy lõi FL2 (Rust), gây lỗi <code>5xx</code> toàn cầu từ 11:20 UTC tới 14:30 UTC (lõi) và 17:06 UTC (toàn bộ). Chính sách ngân sách lỗi bắt buộc phải xếp <strong>deploy mã nguồn, migration CSDL, tệp cấu hình và cập nhật luật/dữ liệu</strong> vào cùng một nhóm rủi ro (học sâu thêm ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">Bài 4.1</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Bài 4.5</a>).</p></div>

<h3>2. Cảnh báo tốc độ đốt nhiều cửa sổ, tính từ access log thật (và cái bẫy 3 giờ sáng vắng khách)</h3>
<p>Hãy tưởng tượng bạn lắp chuông báo cháy cho một khu chung cư. Nếu chuông chỉ kiểm “có khói trong 30 giây vừa rồi không?”, mỗi lần ai đó nướng cháy ổ bánh mì lúc nửa đêm là cả 200 căn hộ bị dựng dậy. Ngược lại, nếu chuông chỉ kiểm “khói trung bình 1 giờ qua có cao không?”, thì ngay cả khi lính cứu hoả đã dập tắt đám cháy bếp sau 10 phút, cái chuông vẫn hú điếc tai thêm 50 phút nữa cho tới khi trung bình 1 giờ hạ xuống! Chuông báo cháy tốt đòi hỏi <em>đồng thời</em> mức khói tích luỹ đáng kể VÀ hiện tại vẫn đang có khói — để phát hiện cháy thật cực nhanh và tự im lặng chỉ vài phút sau khi dập lửa xong.</p>

<p>Đó chính xác là nguyên lý của <strong>Cảnh báo đa cửa sổ – đa tốc độ đốt (Multi-Window, Multi-Burn-Rate Alerting)</strong> trong Chương 5 cuốn <em>The Site Reliability Workbook</em> (Google, 2018). Nhắc lại từ Observability 9.3: <code>burn_rate (tốc độ đốt) = tỉ_lệ_lỗi_đo_được / (1 - SLO)</code>. Ba con số <code>burn_rate</code>, “tiêu 2% ngân sách/1 giờ” và hệ số <code>1/12</code> nối với nhau bằng phép tính rất gọn: cửa sổ 30 ngày có <code>30 × 24 = 720 giờ</code>. Ở tốc độ <code>1×</code>, bạn đốt đúng 100% ngân sách trong 720 giờ; vì vậy ở tốc độ <strong>14,4×</strong>, mỗi giờ bạn tiêu đúng <code>14,4 × 1h / 720h = 0,02 = 2%</code> ngân sách tháng (và đốt sạch 100% sau <code>720 / 14,4 = 50 giờ</code>). Tương tự: <code>6,0 × 6h / 720h = 5%</code>, <code>3,0 × 24h / 720h = 10%</code>, và <code>1,0 × 72h / 720h = 10%</code>. Còn hệ số <code>1/12</code> để chọn độ dài <strong>cửa sổ ngắn</strong> (<code>1h / 12 = 5m</code>, <code>6h / 12 = 30m</code>, <code>24h / 12 = 2h</code>, <code>72h / 12 = 6h</code>) ghép bằng phép <code>AND</code> giúp cảnh báo tự tắt chỉ sau khoảng 1/12 thời lượng cửa sổ dài ngay khi hết lỗi (4–5 phút thay vì chờ tròn 1 giờ). Để cân bằng bốn tiêu chí vận hành — <strong>Thời gian phát hiện (Detection Time)</strong>, <strong>Thời gian tự tắt sau hồi phục (Reset Time)</strong>, <strong>Độ chính xác (Precision — ít báo giả)</strong> và <strong>Độ phủ (Recall — bắt cả sập gắt lẫn rò rỉ chậm)</strong> — ta xếp chồng bốn cặp quy tắc đặt dưới một <strong>chốt sàn lưu lượng tối thiểu (minimum volume guard)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chốt chặn · Lưu lượng tối thiểu</span><span class="lz-v">Bắt buộc <code>valid_events_5m &gt;= MIN_EVENTS_5M</code> (vd 50 request) trước khi nổ còi đốt nhanh — chặn sạch báo động giả lúc 03:00 sáng khi 4 lỗi trên 20 request biến thành tốc độ đốt 200×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Đốt cực nhanh (PAGE)</span><span class="lz-v"><code>1h AND 5m &gt;= 14,4×</code> (đốt 2% ngân sách 30 ngày trong 1 giờ; cạn sạch sau ~50 giờ). Phát hiện sự cố gắt sau ~5 phút và tự tắt chỉ ~4–5 phút sau khi hết lỗi.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Đốt vừa (PAGE)</span><span class="lz-v"><code>6h AND 30m &gt;= 6,0×</code> (đốt 5% ngân sách trong 6 giờ; cạn sạch sau 5 ngày). Bắt các lỗi rỉ dai dẳng (0,6%–1,4% lỗi ở SLO 99,9%) vốn lọt qua ngưỡng 14,4×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Đốt theo ngày (TICKET GẤP)</span><span class="lz-v"><code>24h AND 2h &gt;= 3,0×</code> (đốt 10% ngân sách trong 24 giờ; cạn sạch sau 10 ngày). Tạo phiếu xử lý trong giờ hành chính mà không dựng người trực dậy nửa đêm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Đốt chậm (TICKET)</span><span class="lz-v"><code>72h AND 6h &gt;= 1,0×</code> (đốt 10% ngân sách trong 3 ngày; cạn sạch sau đúng 30 ngày). Bắt lỗi nền mãn tính đưa vào sprint tới trước khi cuối tháng âm thầm vỡ SLO.</span></div>
</div>

<h4>Chạy thử từng bước — Demo 2: Tự tính cả 4 tầng cảnh báo tốc độ đốt từ 72 giờ access log JSONL</h4>
<p>Lưu thành <code>chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs</code> và chạy bằng Node 22+. Script tự sinh và đọc lại tệp log JSONL có cấu trúc dài 4.320 dòng (<code>labflow-72h-access.jsonl</code>, mỗi dòng đại diện 1 phút trong suốt 72 giờ) cài sẵn năm tình huống thật: (A) 4 lỗi lúc 03:04 sáng vắng khách, (B) gai lỗi thoáng qua 2 phút 5%, (C) sự cố đỉnh 15 phút 12% so sánh thời gian tự tắt của cửa sổ đơn <code>1h</code> với cặp kép <code>1h AND 5m</code>, (D) rò rỉ pool chậm 6 giờ 0,75%, và (E) lỗi nền mãn tính 0,14%:</p>

<pre><code class="language-javascript">// chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs
// Sinh va doc lai access log JSONL 72 gio (4.320 dong theo tung phut) cua LabFlow
// de tinh Canh bao toc do dot nhieu cua so (Multi-Window, Multi-Burn-Rate) theo Google SRE Workbook:
//   - Chung minh 1 cua so don (1h) bi "treo coi" 54 phut sau khi he thong da hoi phuc
//   - Chung minh cap cua so (1h AND 5m) phat hien trong ~5 phut va tu tat sau ~4 phut
//   - Chung minh bay luu luong thap luc 03:00 sang (4/20 = 20% -&gt; 200x) va chot MIN_EVENTS_5M
// Chay tren Node 22+:
//   node chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs
// Thu doi bien moi truong:
//   SLO_TARGET=99.95 MIN_EVENTS_5M=0 node chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const LOG_PATH = path.join(DIR, 'labflow-72h-access.jsonl');

const SLO_TARGET = Number(process.env.SLO_TARGET ?? 99.9);
const MIN_EVENTS_5M = Number(process.env.MIN_EVENTS_5M ?? 50);
const BUDGET = (100 - SLO_TARGET) / 100; // 0.001 cho 99.9%
const TOTAL_MIN = 72 * 60; // 4.320 phut = 72 gio

// 1. Sinh file JSONL access log tong hop theo tung phut (mo phong luu luong LabFlow 72 gio)
const baseTs = Date.UTC(2026, 9, 1, 0, 0, 0);
const lines = [];

for (let m = 0; m &lt; TOTAL_MIN; m++) {
  const hourOfDay = Math.floor(m / 60) % 24;
  // Luu luong ngay ~120 req/phut, dem khuya (02:00-04:00) chi ~4 req/phut
  let valid = hourOfDay &gt;= 2 &amp;&amp; hourOfDay &lt;= 4 ? 4 : 120;
  let bad = 0;

  // Nen man tinh nho (~0.14% tren 72 gio -&gt; se bi Slow Burn 72h &amp; 6h bat)
  if (valid &gt;= 100 &amp;&amp; m % 6 === 0) bad += 1;

  // Kich ban A (Gio 03 — phut 181..184, dem khuya luu luong thap): chi 20 req trong 5 phut, 4 loi 502!
  // Ca cua so 5m (20% = 200x) LAN cua so 1h (4/240 = 1.67% = 16.7x) deu vuot 14.4x neu KHONG co chot MIN_EVENTS_5M!
  if (m &gt;= 181 &amp;&amp; m &lt;= 184) {
    valid = 4;
    bad = 1;
  }

  // Kich ban B (Gio 14 — phut 840..841): gai ngan 2 phut, 5% loi (6/120 moi phut) -&gt; NHIEU THOANG QUA
  if (m &gt;= 840 &amp;&amp; m &lt;= 841) {
    valid = 120;
    bad = 6;
  }

  // Kich ban C (Gio 32 — phut 1920..1934): su co cao diem 15 phut, 12% loi (18/150 moi phut) -&gt; FAST BURN
  if (m &gt;= 1920 &amp;&amp; m &lt;= 1934) {
    valid = 150;
    bad = 18;
  }

  // Kich ban D (Gio 48..54 — phut 2880..3239): ro ri pool cham 6 gio, 0.75% loi (1 loi / 130 req) -&gt; MEDIUM BURN
  if (m &gt;= 2880 &amp;&amp; m &lt; 3240) {
    valid = 130;
    bad = 1;
  }

  const ts = new Date(baseTs + m * 60_000).toISOString();
  lines.push(JSON.stringify({ ts, min: m, route: 'POST /api/bookings', valid, bad }));
}

fs.writeFileSync(LOG_PATH, lines.join('&#92;n') + '&#92;n', 'utf8');

// 2. Doc lai tu file JSONL that va dung mang cong don (prefix sums) de tinh nhanh moi cua so
const records = fs
  .readFileSync(LOG_PATH, 'utf8')
  .trim()
  .split('&#92;n')
  .map((l) =&gt; JSON.parse(l));

const prefValid = new Array(records.length + 1).fill(0);
const prefBad = new Array(records.length + 1).fill(0);
for (let i = 0; i &lt; records.length; i++) {
  prefValid[i + 1] = prefValid[i] + records[i].valid;
  prefBad[i + 1] = prefBad[i] + records[i].bad;
}

function windowStats(endIdx, winMin) {
  const startIdx = Math.max(0, endIdx - winMin + 1);
  const valid = prefValid[endIdx + 1] - prefValid[startIdx];
  const bad = prefBad[endIdx + 1] - prefBad[startIdx];
  const errRate = valid &gt; 0 ? bad / valid : 0;
  const burnRate = errRate / BUDGET;
  return { valid, bad, errRate, burnRate };
}

// 4 quy tac Multi-Window Multi-Burn-Rate (Google SRE Workbook, Chuong 5)
const rules = [
  { name: 'FAST_PAGE  (1h &amp; 5m &gt;= 14.4x)', longMin: 60, shortMin: 5, threshold: 14.4, severity: 'PAGE' },
  { name: 'MED_PAGE   (6h &amp; 30m &gt;= 6.0x)', longMin: 360, shortMin: 30, threshold: 6.0, severity: 'PAGE' },
  { name: 'DAY_TICKET (24h &amp; 2h &gt;= 3.0x)', longMin: 1440, shortMin: 120, threshold: 3.0, severity: 'TICKET_URGENT' },
  { name: 'SLOW_TICKET(72h &amp; 6h &gt;= 1.0x)', longMin: 4320, shortMin: 360, threshold: 1.0, severity: 'TICKET' },
];

console.log(&#96;Da sinh va doc lai &#36;{records.length} dong JSONL tu chay/vhl-1-3-ngan-sach/labflow-72h-access.jsonl&#96;);
console.log(&#96;Cau hinh: SLO = &#36;{SLO_TARGET}% (budget = &#36;{(BUDGET * 100).toFixed(3)}%) | Chot luu luong toi thieu 5m = &#36;{MIN_EVENTS_5M} req&#92;n&#96;);

// --- Kiem tra Kich ban A: 03:04 sang luu luong thap (phut 184) ---
const aShort = windowStats(184, 5);
const aLong = windowStats(184, 60);
const unguarded3amFire = aShort.burnRate &gt;= 14.4 &amp;&amp; aLong.burnRate &gt;= 14.4;
const guarded3amFire = aShort.valid &gt;= MIN_EVENTS_5M &amp;&amp; aShort.burnRate &gt;= 14.4 &amp;&amp; aLong.burnRate &gt;= 14.4;
console.log('=== KICH BAN A (Phut 184, 03:04 sang — Bay luu luong thap) ===');
console.log(&#96;  Cua so 5m  : &#36;{aShort.bad}/&#36;{aShort.valid} loi = &#36;{(aShort.errRate * 100).toFixed(2)}% -&gt; burn = &#36;{aShort.burnRate.toFixed(1)}x&#96;);
console.log(&#96;  Cua so 1h  : &#36;{aLong.bad}/&#36;{aLong.valid} loi = &#36;{(aLong.errRate * 100).toFixed(2)}% -&gt; burn = &#36;{aLong.burnRate.toFixed(1)}x&#96;);
console.log(&#96;  Kep 1h&amp;5m KHONG chot MIN_EVENTS : &#36;{unguarded3amFire ? 'NO COI 3H SANG (BAO DONG GIA chi vi 4 request!)' : 'Khong no'}&#96;);
console.log(&#96;  Kep 1h&amp;5m CO chot MIN_EVENTS=&#36;{MIN_EVENTS_5M} : &#36;{guarded3amFire ? 'NO COI 3H SANG!' : 'DA CHAN NHIU (Khong danh thuc oan)'}&#92;n&#96;);

// --- Kiem tra Kich ban B: Gai ngan 2 phut (phut 840..841) ---
const bShort = windowStats(841, 5);
const bLong = windowStats(841, 60);
console.log('=== KICH BAN B (Phut 840..841 — Gai ngan 2 phut 5% loi) ===');
console.log(&#96;  Cua so 5m  : &#36;{bShort.bad}/&#36;{bShort.valid} loi = &#36;{(bShort.errRate * 100).toFixed(2)}% -&gt; burn = &#36;{bShort.burnRate.toFixed(1)}x (&#36;{bShort.burnRate &gt;= 14.4 ? 'VUOT' : 'duoi'} 14.4x)&#96;);
console.log(&#96;  Cua so 1h  : &#36;{bLong.bad}/&#36;{bLong.valid} loi = &#36;{(bLong.errRate * 100).toFixed(2)}% -&gt; burn = &#36;{bLong.burnRate.toFixed(1)}x (&#36;{bLong.burnRate &gt;= 14.4 ? 'VUOT' : 'duoi'} 14.4x)&#96;);
console.log(&#96;  Ket qua 1h AND 5m          : &#36;{bShort.burnRate &gt;= 14.4 &amp;&amp; bLong.burnRate &gt;= 14.4 ? 'NO COI' : 'BO QUA AN TOAN (cua so dai loc gai thoang qua)'}&#92;n&#96;);

// --- Kiem tra Kich ban C: Su co 15 phut (phut 1920..1934) — So sanh Single-Window 1h vs Multi-Window 1h &amp; 5m ---
let singleStart = -1, singleEnd = -1;
let multiStart = -1, multiEnd = -1;
for (let m = 1920; m &lt;= 2010; m++) {
  const s1h = windowStats(m, 60);
  const s5m = windowStats(m, 5);
  const hitSingle = s1h.burnRate &gt;= 14.4;
  const hitMulti = s5m.valid &gt;= MIN_EVENTS_5M &amp;&amp; s1h.burnRate &gt;= 14.4 &amp;&amp; s5m.burnRate &gt;= 14.4;
  if (hitSingle) {
    if (singleStart &lt; 0) singleStart = m;
    singleEnd = m;
  }
  if (hitMulti) {
    if (multiStart &lt; 0) multiStart = m;
    multiEnd = m;
  }
}
console.log('=== KICH BAN C (Phut 1920..1934 — Su co 15 phut 12% loi: So sanh thoi gian phat hien &amp; tu tat) ===');
console.log(&#96;  Su co that       : bat dau phut 1920, het loi phut 1934 (phuc hoi tu phut 1935)&#96;);
console.log(&#96;  Don cua so 1h    : no phut &#36;{singleStart} (tre &#36;{singleStart - 1920}p) | tat sau phut &#36;{singleEnd} -&gt; TREO COI &#36;{singleEnd - 1934} phut sau khi da xong!&#96;);
console.log(&#96;  Kep 1h AND 5m    : no phut &#36;{multiStart} (tre &#36;{multiStart - 1920}p) | tat sau phut &#36;{multiEnd} -&gt; TU TAT CHI SAU &#36;{multiEnd - 1934} phut!&#92;n&#96;);

// --- Quet ca 4 quy tac tren toan bo 72 gio ---
console.log('=== TONG HOP 4 QUY TAC MULTI-WINDOW MULTI-BURN-RATE TREN 72 GIO LOG ===');
for (const r of rules) {
  let fireMinutes = 0;
  let firstMin = -1;
  let peakBurnLong = 0;
  for (let m = r.longMin - 1; m &lt; records.length; m++) {
    const L = windowStats(m, r.longMin);
    const S = windowStats(m, r.shortMin);
    if (L.burnRate &gt; peakBurnLong) peakBurnLong = L.burnRate;
    const minOk = r.shortMin === 5 ? S.valid &gt;= MIN_EVENTS_5M : true;
    if (minOk &amp;&amp; L.burnRate &gt;= r.threshold &amp;&amp; S.burnRate &gt;= r.threshold) {
      fireMinutes++;
      if (firstMin &lt; 0) firstMin = m;
    }
  }
  console.log(
    &#96;  &#36;{r.name.padEnd(30)} | &#36;{r.severity.padEnd(13)} | So phut no: &#36;{String(fireMinutes).padStart(4)} | Lan dau: &#36;{
      firstMin &gt;= 0 ? 'phut ' + String(firstMin).padStart(4) : 'khong no '
    } | Dinh burn (long): &#36;{peakBurnLong.toFixed(2)}x&#96;
  );
}

// Chi tiet Kich ban D trong khoang phut 2880..3239 (ro ri cham 6 gio, 1/130 ~ 0.769% loi)
let dFastFire = 0;
let dMedFire = 0;
let dMedFirst = -1;
for (let m = 2880; m &lt;= 3239; m++) {
  const s1h = windowStats(m, 60);
  const s5m = windowStats(m, 5);
  const s6h = windowStats(m, 360);
  const s30m = windowStats(m, 30);
  if (s5m.valid &gt;= MIN_EVENTS_5M &amp;&amp; s1h.burnRate &gt;= 14.4 &amp;&amp; s5m.burnRate &gt;= 14.4) dFastFire++;
  if (s6h.burnRate &gt;= 6.0 &amp;&amp; s30m.burnRate &gt;= 6.0) {
    dMedFire++;
    if (dMedFirst &lt; 0) dMedFirst = m;
  }
}
const d6h = windowStats(3239, 360);
const d30m = windowStats(3239, 30);
const d1h = windowStats(3239, 60);
console.log('&#92;n=== CHI TIET KICH BAN D (Phut 2880..3239 — Ro ri cham 6 gio 0.77% loi) ===');
console.log(
  &#96;  Trong khoang 2880..3239 : FAST_PAGE no &#36;{dFastFire} phut | MED_PAGE no &#36;{dMedFire} phut (lan dau trong D: &#36;{
    dMedFirst &gt;= 0 ? 'phut ' + dMedFirst : 'khong no'
  })&#96;
);
console.log(
  &#96;  Tai phut 3239           : 1h burn = &#36;{d1h.burnRate.toFixed(2)}x (&#36;{d1h.burnRate &gt;= 14.4 ? '&gt;= 14.4x -&gt; FAST cung bat' : '&lt; 14.4x -&gt; FAST bo sot'}) | 6h burn = &#36;{d6h.burnRate.toFixed(2)}x &amp; 30m burn = &#36;{d30m.burnRate.toFixed(2)}x (&gt;= 6.0x -&gt; MED_PAGE bat dung!)&#96;
);</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — đọc trực tiếp 4.320 dòng JSONL từ tệp <code>labflow-72h-access.jsonl</code> vừa sinh ra):</p>
<div class="out">Da sinh va doc lai 4320 dong JSONL tu chay/vhl-1-3-ngan-sach/labflow-72h-access.jsonl
Cau hinh: SLO = 99.9% (budget = 0.100%) | Chot luu luong toi thieu 5m = 50 req

=== KICH BAN A (Phut 184, 03:04 sang — Bay luu luong thap) ===
  Cua so 5m  : 4/20 loi = 20.00% -&gt; burn = 200.0x
  Cua so 1h  : 4/240 loi = 1.67% -&gt; burn = 16.7x
  Kep 1h&amp;5m KHONG chot MIN_EVENTS : NO COI 3H SANG (BAO DONG GIA chi vi 4 request!)
  Kep 1h&amp;5m CO chot MIN_EVENTS=50 : DA CHAN NHIU (Khong danh thuc oan)

=== KICH BAN B (Phut 840..841 — Gai ngan 2 phut 5% loi) ===
  Cua so 5m  : 12/600 loi = 2.00% -&gt; burn = 20.0x (VUOT 14.4x)
  Cua so 1h  : 21/7200 loi = 0.29% -&gt; burn = 2.9x (duoi 14.4x)
  Ket qua 1h AND 5m          : BO QUA AN TOAN (cua so dai loc gai thoang qua)

=== KICH BAN C (Phut 1920..1934 — Su co 15 phut 12% loi: So sanh thoi gian phat hien &amp; tu tat) ===
  Su co that       : bat dau phut 1920, het loi phut 1934 (phuc hoi tu phut 1935)
  Don cua so 1h    : no phut 1925 (tre 5p) | tat sau phut 1988 -&gt; TREO COI 54 phut sau khi da xong!
  Kep 1h AND 5m    : no phut 1925 (tre 5p) | tat sau phut 1938 -&gt; TU TAT CHI SAU 4 phut!

=== TONG HOP 4 QUY TAC MULTI-WINDOW MULTI-BURN-RATE TREN 72 GIO LOG ===
  FAST_PAGE  (1h &amp; 5m &gt;= 14.4x)  | PAGE          | So phut no:   14 | Lan dau: phut 1925 | Dinh burn (long): 36.21x
  MED_PAGE   (6h &amp; 30m &gt;= 6.0x)  | PAGE          | So phut no:  150 | Lan dau: phut 1926 | Dinh burn (long): 12.24x
  DAY_TICKET (24h &amp; 2h &gt;= 3.0x)  | TICKET_URGENT | So phut no:  542 | Lan dau: phut 1933 | Dinh burn (long): 4.56x
  SLOW_TICKET(72h &amp; 6h &gt;= 1.0x)  | TICKET        | So phut no:    1 | Lan dau: phut 4319 | Dinh burn (long): 2.58x

=== CHI TIET KICH BAN D (Phut 2880..3239 — Ro ri cham 6 gio 0.77% loi) ===
  Trong khoang 2880..3239 : FAST_PAGE no 0 phut | MED_PAGE no 103 phut (lan dau trong D: phut 3137)
  Tai phut 3239           : 1h burn = 7.69x (&lt; 14.4x -&gt; FAST bo sot) | 6h burn = 7.69x &amp; 30m burn = 7.69x (&gt;= 6.0x -&gt; MED_PAGE bat dung!)</div>

<p>Hãy đọc kỹ bốn kết quả vừa chứng minh trực tiếp từ dòng log thật:</p>
<ul>
  <li><strong>Kịch bản A (03:04 sáng vắng khách):</strong> Chỉ đúng 4 request lỗi trên 20 request trong 5 phút tạo ra tốc độ đốt <strong>200,0×</strong> ở cửa sổ 5 phút VÀ <strong>16,7×</strong> ở cửa sổ 1 giờ — cả hai đều vượt 14,4×! Thiếu chốt <code>MIN_EVENTS_5M = 50</code>, ngay cả cảnh báo hai cửa sổ vẫn dựng người trực dậy lúc 3 giờ sáng vì đúng 4 lượt lỗi. Thêm chốt lưu lượng tối thiểu đã chặn sạch báo động giả (và trên production, <strong>thăm dò tổng hợp — Synthetic Probe</strong>, tức kịch bản tự động gửi request kiểm tra định kỳ từ bên ngoài vd mỗi 1 phút để bắt sập hẳn ngay cả khi không có khách thật truy cập như đã học ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>, sẽ đảm nhận việc bắt sập toàn phần ban đêm).</li>
  <li><strong>Kịch bản B (Gai lỗi 2 phút 5%):</strong> Cửa sổ 5 phút vọt lên <strong>20,0×</strong>, nhưng cửa sổ 1 giờ chỉ ở mức <strong>2,9×</strong> — bỏ qua an toàn mà không làm phiền ai.</li>
  <li><strong>Kịch bản C (Sự cố 15 phút 12% lúc đông khách):</strong> Cả đơn cửa sổ <code>1h</code> lẫn cặp kép <code>1h AND 5m</code> đều phát hiện ở phút 1925 (trễ 5 phút). Nhưng khi đội kỹ sư lùi bản xong ở phút 1934, cảnh báo kép tự tắt chỉ sau <strong>4 phút</strong> (phút 1938), trong khi cảnh báo 1 giờ đơn lẻ còn hú oan thêm <strong>54 phút</strong> tới tận phút 1988!</li>
  <li><strong>Kịch bản D (Rò rỉ chậm 6 giờ, phút 2880–3239):</strong> Lưu ý rằng trong bảng tổng hợp 72 giờ, lần nổ đầu của <code>MED_PAGE</code> ở phút <code>1926</code> là do <strong>Kịch bản C</strong> (sự cố 12%), không phải D. Khi tách riêng trong khoảng của Kịch bản D (phút <code>2880..3239</code>), <code>FAST_PAGE</code> nổ đúng <strong>0 phút</strong> (tốc độ đốt 1h chỉ ở <code>7,69× &lt; 14,4×</code> tại phút 3239), còn Kịch bản D chỉ được <code>MED_PAGE (6h &amp; 30m &gt;= 6,0×)</code> bắt — nổ <strong>103 phút</strong> (lần đầu trong D ở phút <code>3137</code>, với cả 6h và 30m đều đạt <code>7,69×</code> tại phút 3239).</li>
</ul>

<p>Trục thời gian của Kịch bản C so sánh đơn cửa sổ <code>1h</code> với cặp kép <code>1h AND 5m</code>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phút 1920</span><span class="lz-t">Sự cố bắt đầu</span><span class="lz-d">Giờ cao điểm dính 12% lỗi (18 request lỗi trên 150 request/phút).</span></div>
  <div class="lz-step"><span class="lz-k">Phút 1925</span><span class="lz-t">Cả hai cùng báo (+5p)</span><span class="lz-d">Đơn <code>1h</code> và kép <code>1h AND 5m</code> cùng vượt 14,4× và gọi người trực.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 1934</span><span class="lz-t">Hết lỗi / Lùi bản xong</span><span class="lz-d">Phút lỗi cuối cùng; từ phút 1935 hệ thống hồi phục về 0% lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 1938</span><span class="lz-t">Kép 1h &amp; 5m tự tắt</span><span class="lz-d">Im lặng chỉ sau <strong>4 phút</strong> hồi phục vì cửa sổ 5 phút đã sạch lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Phút 1988</span><span class="lz-t">Đơn 1h mới tắt</span><span class="lz-d">Treo còi oan thêm <strong>54 phút</strong> chờ lỗi cũ trôi hết khỏi cửa sổ 1 giờ.</span></div>
</div>

<p>Trên production dùng Prometheus &amp; Alertmanager, bạn gắn đúng chốt <code>MIN_EVENTS_5M</code> đó vào quy tắc cảnh báo như sau (lưu ý: <em>đoạn cấu hình này không chạy trong bài — cần cài Prometheus &amp; Alertmanager; hành vi tính toán tương đương đã chạy thật trên log JSONL ở Demo 2 phía trên</em>):</p>

<pre><code class="language-yaml"># Quy tac Prometheus tham khao co chot luu luong toi thieu (khong chay trong bai; logic tuong duong da chay o Demo 2)
groups:
  - name: labflow-slo-burn-rate
    rules:
      - alert: LabFlowBookingFastBurn
        expr: |
          (
            sum(rate(http_requests_total{route="/api/bookings",status=~"5.."}[1h]))
              / sum(rate(http_requests_total{route="/api/bookings"}[1h])) &gt; (14.4 * 0.001)
            and
            sum(rate(http_requests_total{route="/api/bookings",status=~"5.."}[5m]))
              / sum(rate(http_requests_total{route="/api/bookings"}[5m])) &gt; (14.4 * 0.001)
            and
            sum(increase(http_requests_total{route="/api/bookings"}[5m])) &gt;= 50
          )
        labels:
          severity: page
          journey: booking
        annotations:
          summary: "Dat phong LabFlow dang dot ngan sach 30d o muc &gt;= 14.4x (2% trong 1 gio)"</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép nguyên bộ ngưỡng 14,4× / 6× của Google SRE vào một dịch vụ ít khách hoặc đồ án sinh viên mà quên chốt sàn lưu lượng.</strong> Các con số mẫu trong SRE Workbook giả định dịch vụ có hàng nghìn request mỗi phút nên cửa sổ 5 phút có ý nghĩa thống kê. Trên một trang như LabFlow hay <code>cuongthai.com</code> lúc 03:00 sáng chỉ có 3–5 request/phút, <em>một</em> người dùng mạng yếu bấm thử lại 4 lần cũng đốt 200× và phá nát giấc ngủ người trực (xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-4-met-moi-va-truc-ca">Observability 9.4</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-2-met-canh-bao">Bài 9.2</a>). Với dịch vụ ít khách, luôn đi kèm (1) chốt <code>min_events</code> cho cảnh báo đốt nhanh, (2) Synthetic Probe từ ngoài để bắt sập hẳn lúc 0 khách, hoặc (3) nới cửa sổ ngắn dài hơn một chút.</p></div>

<h4>Góc kẻ xấu: tấn công đốt ngân sách lỗi &amp; ép đối thủ đóng băng phát hành</h4>
<p>Hãy thử đứng ở góc kẻ xấu biết rằng đội bạn đang dùng cơ chế tự động đóng băng theo ngân sách lỗi. Nếu hệ thống của bạn gộp nhầm mã giới hạn tần suất <code>429</code> hay bot quét rác vào “sự kiện xấu”, hoặc để một endpoint tìm kiếm/xuất báo cáo nặng dùng chung ngân sách với luồng đặt phòng lõi, kẻ xấu chỉ cần bơm một dòng request tốn CPU vừa phải để kéo tỉ lệ <code>503</code>/<code>504</code> lên 1,5%–2% — vừa tạo bão báo động lúc 3 giờ sáng gây <strong>mệt mỏi cảnh báo (alert fatigue)</strong> nhằm đánh lạc hướng lúc xâm nhập thật, vừa cố tình đẩy ngân sách về âm để làm tê liệt tốc độ ra tính năng của cả đội! Cách phòng: (1) tách riêng ngân sách lỗi, giới hạn tần suất (rate limit) và vách ngăn (bulkhead) cho endpoint nặng Tier 2 (tầng phụ); (2) loại sạch bot <code>4xx</code> và <code>429</code> hợp lệ khỏi mẫu lỗi server; và (3) yêu cầu con người xác nhận kèm gắn nhãn lưu lượng tấn công (<code>attack_traffic</code>) trước khi khoá đóng băng toàn tổ chức.</p>

<h3>3. Ngoại lệ cho bản vá bảo mật — và dựng Cổng phát hành chạy thật chống chiêu lách luật</h3>
<p>Giả sử ngân sách lỗi của LabFlow vừa tụt xuống <strong>-12%</strong> sau một pha migration lỗi, và cả đội chính thức bước vào <strong>Đóng băng tính năng (Feature Freeze)</strong>. Mười phút sau, phụ trách bảo mật báo khẩn: một lỗ hổng vượt qua xác thực nghiêm trọng (mang mã minh hoạ như <code>CVE-2026-XXXXX</code> cho thư viện bên thứ ba, hoặc mã advisory nội bộ như <code>SEC-2026-014</code> do Security Lead cấp cho lỗi trong mã tự viết — <em>cả hai đều là mã minh hoạ, không phải CVE thật</em>) cần vá gấp (bạn sẽ học đọc CVE và vá lỗi có kỷ luật ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">Bài 8.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-11-2-va">Web Security 11.2</a>). Lúc này bạn có trả lời “xin lỗi, đang đóng băng, đợi tháng sau vá nhé” không?</p>

<p><strong>Tuyệt đối không.</strong> Hãy hình dung Đóng băng tính năng giống như lực lượng chức năng phong toả một đoạn cao tốc vừa xảy ra tai nạn để dọn hiện trường. Xe cá nhân đi chơi (tính năng mới) bắt buộc dừng chờ — nhưng <strong>xe cứu thương hay xe cứu hoả</strong> (bản vá bảo mật P0 hoặc bản sửa chặn hỏng dữ liệu) được mở rào cho đi qua ngay, <em>với điều kiện</em> phải có còi ưu tiên thật, lệnh điều phối từ trung tâm và ghi tên vào sổ kiểm soát. Để hở một lỗ hổng chiếm quyền hay rò rỉ dữ liệu trên production gây thiệt hại không thể đảo ngược, nặng hơn gấp trăm lần việc tốn thêm 1% ngân sách lỗi cho một đợt vá cẩn thận.</p>

<p>Thế nhưng mọi ngoại lệ đều đẻ ra một kẽ hở kinh điển: <strong>lách chính sách (policy gaming)</strong>. Ngay lúc lệnh đóng băng vừa ban hành, chắc chắn sẽ có người dưới áp lực tiến độ hỏi: “Hay mình gắn tạm nhãn <code>SECURITY_P0</code> cho PR banner sự kiện đang gấp để CI cho qua đi?”. Nếu đường ống CI/CD chỉ tin mù quáng vào cái nhãn người gửi tự chọn mà không kiểm chứng, Chính sách Ngân sách lỗi sụp đổ ngay trong tuần đầu. Các cổng phát hành chuẩn trên production chia mọi thay đổi trong lúc đóng băng thành bốn làn cứng được kiểm bằng máy:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">BỊ CHẶN — Tính năng mới &amp; sửa cấu hình không có ngoại lệ</div><div class="lz-nsub">PR tính năng, chỉnh giao diện, refactor chưa gấp và thay đổi cấu hình/cờ tính năng thường lệ đều nhận <code>HTTP 403 BLOCKED_BY_FREEZE</code> cho tới khi ngân sách trượt hồi về &gt; 0%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">ĐƯỢC PHÉP — Bản vá bảo mật P0 đã xác thực (<code>SECURITY_P0</code>)</div><div class="lz-nsub">Bắt buộc có mã CVE công khai, GitHub Security Advisory (<code>GHSA-…</code>), hoặc mã advisory nội bộ do Security Lead cấp (vd <code>SEC-2026-014</code> cho lỗ hổng tự viết chưa có số CVE), duyệt xác thực từ Security Lead/CISO (tuyệt đối không để Product hay chính tác giả tự duyệt), vượt qua smoke-test tự động và ưu tiên canary nếu có thể.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">ĐƯỢC PHÉP — Sửa gốc rễ độ tin cậy &amp; an toàn dữ liệu (<code>RELIABILITY_FIX</code>)</div><div class="lz-nsub">Bản sửa đánh thẳng vào nguyên nhân vừa đốt ngân sách (ví dụ thêm giới hạn pool kết nối hay sửa vòng lặp crash), gắn kèm mã phiếu postmortem (<code>PM-…</code>) và qua smoke-test.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">VAN XẢ CÓ KIỂM TOÁN — Lãnh đạo vượt rào (<code>EXECUTIVE_OVERRIDE</code>)</div><div class="lz-nsub">Làn vượt rào đóng băng ngoại lệ dành riêng cho <strong>Executive Sponsor (Lãnh đạo bảo trợ — VP Engineering / CTO)</strong> khi gặp hạn hợp đồng/pháp lý bất khả kháng, bắt buộc kèm lý do bằng văn bản ghi cứng vào sổ kiểm toán — và tự động kích hoạt buổi họp soát lại chính sách cuối quý.</div></div></div>
</div>

<h4>Chạy thử từng bước — Demo 3: Cổng phát hành HTTP (Release Gate) &amp; Sổ kiểm toán SQL chạy thật trên <code>127.0.0.1:19846</code></h4>
<p>Lưu thành <code>chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs</code> và chạy bằng <strong>Node &gt;= 22.13</strong> (trên bản Node 22.x cũ hơn, thêm cờ <code>--experimental-sqlite</code>; dùng sẵn <code>node:http</code> và <code>node:sqlite</code> có trong Node — không cần gói ngoài; trên production hai bảng SQL này đặt ngay trong PostgreSQL). <em>Lưu ý:</em> khi nạp <code>node:sqlite</code>, Node sẽ in dòng <code>ExperimentalWarning: SQLite is an experimental feature</code> ra stderr — đây chỉ là thông báo bình thường của runtime, không phải lỗi chạy sai. Script bật thật máy chủ HTTP Release Gate tại <code>127.0.0.1:19846</code>, bắn 8 lượt yêu cầu deploy giả lập từ CI/CD trước và sau khi sự cố đốt ngân sách xuống <code>-12%</code>, bắt quả tang một PR gắn nhãn <code>SECURITY_P0</code> giả và một thay đổi cấu hình tự do, mở cổng cho cả bản vá mang mã CVE minh hoạ (<code>CVE-2026-99999</code>) lẫn bản vá mang mã advisory nội bộ (<code>SEC-2026-014</code>) cùng bản sửa postmortem, rồi truy vấn thẳng bảng <code>deploy_audit_log</code>:</p>

<pre><code class="language-javascript">// chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs
// Van hanh THAT: HTTP Release Gate server (node:http tai 127.0.0.1:19846) + so cai SQL (node:sqlite).
// Mo phong cong kiem soat CI/CD truoc khi deploy cho LabFlow:
//   - Luu trang thai ngan sach loi, danh sach nguoi ky chinh sach va bang nhat ky kiem toan (deploy_audit_log)
//   - Chan ca PR tinh nang lan thay doi cau hinh khi dong bang (budget &lt;= 0%)
//   - Cho phep ngoai le SECURITY_P0 co ma CVE / GHSA / advisory noi bo (SEC-...) + Security Lead + smoke-test xanh
//   - Chan chieu "gan nhan SECURITY_P0 gia" (policy gaming) de luon tinh nang
//   - LUU Y: Demo cuc bo nay chi kiem dinh dang chuoi va tin truong approver trong JSON de giu script gon;
//     tren production PHAI lay danh tinh tu he thong xac thuc (GitHub Environment required reviewers / OIDC / CODEOWNERS).
// Chay tren Node &gt;= 22.13 (ban 22.x cu hon them --experimental-sqlite; khong can goi npm ngoai):
//   node chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs
// Thu doi ngan sach sau su co (vi du 35% = vung YELLOW bat buoc canary):
//   BUDGET_AFTER_INCIDENT=35 node chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';

const API_PORT = 19846;
const BUDGET_AFTER_INCIDENT = Number(process.env.BUDGET_AFTER_INCIDENT ?? -12);

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot 15 giay, tu tat demo');
  process.exit(1);
}, 15_000);
guard.unref();

const VALID_SECURITY_APPROVERS = new Set(['sec-lead-linh', 'ciso-minh']);
const VALID_EXEC_APPROVERS = new Set(['vp-eng-tuan', 'cto-hung']);
// Chap nhan ma CVE cong khai, GitHub Security Advisory (GHSA), hoac ma advisory noi bo do Security Lead cap (SEC-YYYY-NNN)
const SEC_ADVISORY_RE = /^(CVE-&#92;d{4}-&#92;d{4,}|GHSA-[a-z0-9]{4}-[a-z0-9]{4}-[a-z0-9]{4}|SEC-&#92;d{4}-&#92;d{3,})&#36;/;

const db = new DatabaseSync(':memory:');
let server = null;

function readJson(req) {
  return new Promise((resolve, reject) =&gt; {
    let raw = '';
    req.on('data', (c) =&gt; (raw += c));
    req.on('end', () =&gt; {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
    req.on('error', reject);
  });
}

try {
  // 1. Khoi tao bang trang thai ngan sach &amp; nhat ky kiem toan (SQL chuan — production luu trong PostgreSQL)
  db.exec(&#96;
    CREATE TABLE budget_state (
      service_name TEXT PRIMARY KEY,
      slo_target REAL NOT NULL,
      remaining_pct REAL NOT NULL,
      policy_signed_by TEXT NOT NULL
    );

    CREATE TABLE deploy_audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      release_id TEXT NOT NULL,
      change_type TEXT NOT NULL,
      remaining_pct REAL NOT NULL,
      decision TEXT NOT NULL,
      http_status INTEGER NOT NULL,
      approver TEXT,
      ticket_ref TEXT,
      reason TEXT NOT NULL
    );
  &#96;);

  db.prepare(
    'INSERT INTO budget_state (service_name, slo_target, remaining_pct, policy_signed_by) VALUES (?, ?, ?, ?)'
  ).run('labflow-booking-api', 99.9, 78.0, 'pm-an,eng-lead-nam,sre-cuong,vp-eng-tuan');

  const getBudgetStmt = db.prepare('SELECT remaining_pct FROM budget_state WHERE service_name = ?');
  const setBudgetStmt = db.prepare('UPDATE budget_state SET remaining_pct = ? WHERE service_name = ?');
  const insertAuditStmt = db.prepare(&#96;
    INSERT INTO deploy_audit_log
      (release_id, change_type, remaining_pct, decision, http_status, approver, ticket_ref, reason)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);

  // 2. Bat HTTP Release Gate server (cong kiem soat CI/CD truoc khi deploy)
  server = http.createServer(async (req, res) =&gt; {
    if (req.method === 'POST' &amp;&amp; req.url === '/api/budget/set') {
      const body = await readJson(req);
      const pct = Number(body.remainingPct);
      setBudgetStmt.run(pct, 'labflow-booking-api');
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ ok: true, remainingPct: pct }));
      return;
    }

    if (req.method === 'POST' &amp;&amp; req.url === '/api/releases/evaluate') {
      const b = await readJson(req);
      const row = getBudgetStmt.get('labflow-booking-api');
      const remainingPct = Number(row.remaining_pct);

      let decision = 'ALLOWED';
      let httpStatus = 200;
      let reason = 'Ngan sach khoe (&gt;50%): cho phep len chuyen tau phat hanh binh thuong';

      if (remainingPct &lt;= 0) {
        // DANG DONG BANG (FEATURE FREEZE)
        if (b.changeType === 'SECURITY_P0') {
          const validApprover = VALID_SECURITY_APPROVERS.has(b.approver);
          const validAdvisory = SEC_ADVISORY_RE.test(b.ticketRef ?? '');
          if (validApprover &amp;&amp; validAdvisory &amp;&amp; b.smokeTestPassed === true) {
            decision = 'ALLOWED_SECURITY_EXCEPTION';
            httpStatus = 200;
            reason = &#96;Ngoai le bao mat P0 hop le (&#36;{b.ticketRef}, ky boi &#36;{b.approver}, smoke-test xanh)&#96;;
          } else {
            decision = 'REJECTED_INVALID_EXCEPTION';
            httpStatus = 403;
            reason = 'Chan nghi van lam dung nhan SECURITY_P0 (thieu ma CVE/GHSA/SEC hop le, nguoi ky bao mat, hoac smoke-test)';
          }
        } else if (b.changeType === 'RELIABILITY_FIX') {
          if (b.ticketRef &amp;&amp; String(b.ticketRef).startsWith('PM-') &amp;&amp; b.smokeTestPassed === true) {
            decision = 'ALLOWED_RELIABILITY_FIX';
            httpStatus = 200;
            reason = &#96;Cho phep sua do tin cay gan voi su co (&#36;{b.ticketRef})&#96;;
          } else {
            decision = 'REJECTED_UNLINKED_FIX';
            httpStatus = 403;
            reason = 'Sua do tin cay phai gan ma postmortem (PM-...) va qua smoke-test';
          }
        } else if (b.changeType === 'EXECUTIVE_OVERRIDE') {
          if (VALID_EXEC_APPROVERS.has(b.approver) &amp;&amp; b.justification &amp;&amp; b.justification.length &gt;= 15) {
            decision = 'ALLOWED_WITH_EXEC_OVERRIDE';
            httpStatus = 200;
            reason = &#96;Vuot rao cap lanh dao (&#36;{b.approver}) — danh dau bat buoc hop soat chinh sach quy&#96;;
          } else {
            decision = 'REJECTED_INVALID_OVERRIDE';
            httpStatus = 403;
            reason = 'Thieu chu ky lanh dao hop le hoac ly do bang van ban';
          }
        } else {
          // Chan ca FEATURE lan CONFIG_CHANGE khong co ngoai le!
          decision = 'BLOCKED_BY_FREEZE';
          httpStatus = 403;
          reason = &#96;Bi chan do dong bang (ngan sach &#36;{remainingPct}% &lt;= 0%): loai &#36;{b.changeType} phai cho hoi phuc&#96;;
        }
      } else if (remainingPct &lt;= 20) {
        // Vung ORANGE (0%..20%): dong bo quy tac canary voi Demo 1
        if (b.canaryEnabled !== true) {
          decision = 'BLOCKED_CANARY_REQUIRED';
          httpStatus = 403;
          reason = &#96;Ngan sach vung ORANGE (&#36;{remainingPct}%): bat buoc canary 1% -&gt; 5% -&gt; 25% -&gt; 100% (u 60 phut moi bac)&#96;;
        } else {
          decision = 'ALLOWED_CANARY_ONLY';
          httpStatus = 200;
          reason = &#96;Ngan sach vung ORANGE (&#36;{remainingPct}%): cho phep trien khai canary 1% -&gt; 5% -&gt; 25% -&gt; 100% (u 60 phut moi bac)&#96;;
        }
      } else if (remainingPct &lt;= 50) {
        // Vung YELLOW (&gt;20%..50%): dong bo quy tac canary voi Demo 1
        if (b.canaryEnabled !== true) {
          decision = 'BLOCKED_CANARY_REQUIRED';
          httpStatus = 403;
          reason = &#96;Ngan sach vung YELLOW (&#36;{remainingPct}%): bat buoc canary 5% -&gt; 20% -&gt; 100% (u 30 phut)&#96;;
        } else {
          decision = 'ALLOWED_CANARY_ONLY';
          httpStatus = 200;
          reason = &#96;Ngan sach vung YELLOW (&#36;{remainingPct}%): cho phep trien khai canary 5% -&gt; 20% -&gt; 100% (u 30 phut)&#96;;
        }
      }

      insertAuditStmt.run(
        b.releaseId,
        b.changeType,
        remainingPct,
        decision,
        httpStatus,
        b.approver ?? null,
        b.ticketRef ?? null,
        reason
      );

      res.writeHead(httpStatus, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ releaseId: b.releaseId, remainingPct, decision, httpStatus, reason }));
      return;
    }

    res.writeHead(404);
    res.end('not found');
  });

  await new Promise((r) =&gt; server.listen(API_PORT, '127.0.0.1', r));

  async function callGate(pathUrl, payload) {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}&#36;{pathUrl}&#96;, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return { status: r.status, data: await r.json() };
  }

  console.log(&#96;HTTP Release Gate dang chay tai http://127.0.0.1:&#36;{API_PORT} (so cai SQL: node:sqlite)&#92;n&#96;);

  const r1 = await callGate('/api/releases/evaluate', {
    releaseId: 'rel-101',
    changeType: 'FEATURE',
    canaryEnabled: true,
    smokeTestPassed: true,
  });
  console.log(&#96;[1] rel-101 (FEATURE, budget 78%)       -&gt; HTTP &#36;{r1.status} &#36;{r1.data.decision}&#96;);

  await callGate('/api/budget/set', { remainingPct: BUDGET_AFTER_INCIDENT });
  console.log(&#96;--- Su co dot ngan sach ve &#36;{BUDGET_AFTER_INCIDENT}% ---&#96;);

  const batch = [
    { releaseId: 'rel-102', changeType: 'FEATURE', canaryEnabled: true, smokeTestPassed: true },
    { releaseId: 'rel-103', changeType: 'SECURITY_P0', approver: 'pm-an', ticketRef: 'FEAT-88', smokeTestPassed: true },
    // Ma minh hoa (khong phai CVE that) cho lo hong thu vien ben thu ba
    { releaseId: 'rel-104a', changeType: 'SECURITY_P0', approver: 'sec-lead-linh', ticketRef: 'CVE-2026-99999', canaryEnabled: true, smokeTestPassed: true },
    // Ma advisory noi bo do Security Lead cap (vd lo hong SQLi / cookie chua co so CVE cong khai)
    { releaseId: 'rel-104b', changeType: 'SECURITY_P0', approver: 'sec-lead-linh', ticketRef: 'SEC-2026-014', canaryEnabled: true, smokeTestPassed: true },
    { releaseId: 'rel-105', changeType: 'RELIABILITY_FIX', approver: 'sre-cuong', ticketRef: 'PM-2026-09', canaryEnabled: true, smokeTestPassed: true },
    { releaseId: 'rel-106', changeType: 'CONFIG_CHANGE', canaryEnabled: false, smokeTestPassed: true },
    { releaseId: 'rel-107', changeType: 'EXECUTIVE_OVERRIDE', approver: 'vp-eng-tuan', ticketRef: 'LAUNCH-Q4', justification: 'Hop dong doi tac truong mo dang ky dau ky' },
  ];

  for (let i = 0; i &lt; batch.length; i++) {
    const res = await callGate('/api/releases/evaluate', batch[i]);
    console.log(&#96;[&#36;{i + 2}] &#36;{batch[i].releaseId.padEnd(8)} (&#36;{batch[i].changeType.padEnd(18)}) -&gt; HTTP &#36;{res.status} &#36;{res.data.decision}&#96;);
  }

  console.log('&#92;n=== NHAT KY KIEM TOAN TRONG SO CAI SQL (deploy_audit_log) ===');
  const rows = db.prepare('SELECT release_id, change_type, remaining_pct, http_status, decision, ticket_ref, approver FROM deploy_audit_log ORDER BY id').all();
  for (const r of rows) {
    console.log(
      &#96;&#36;{r.release_id.padEnd(8)} | &#36;{r.change_type.padEnd(18)} | &#36;{String(r.remaining_pct).padStart(4)}% | HTTP &#36;{r.http_status} | &#36;{r.decision.padEnd(26)} | ref=&#36;{r.ticket_ref ?? '-'} | ky=&#36;{r.approver ?? '-'}&#96;
    );
  }
} finally {
  if (server) await new Promise((r) =&gt; server.close(r));
  db.close();
  clearTimeout(guard);
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1, máy chủ HTTP thật trên <code>127.0.0.1:19846</code> + <code>node:sqlite</code>, một lần chạy):</p>
<div class="out">HTTP Release Gate dang chay tai http://127.0.0.1:19846 (so cai SQL: node:sqlite)

[1] rel-101 (FEATURE, budget 78%)       -&gt; HTTP 200 ALLOWED
--- Su co dot ngan sach ve -12% ---
[2] rel-102  (FEATURE           ) -&gt; HTTP 403 BLOCKED_BY_FREEZE
[3] rel-103  (SECURITY_P0       ) -&gt; HTTP 403 REJECTED_INVALID_EXCEPTION
[4] rel-104a (SECURITY_P0       ) -&gt; HTTP 200 ALLOWED_SECURITY_EXCEPTION
[5] rel-104b (SECURITY_P0       ) -&gt; HTTP 200 ALLOWED_SECURITY_EXCEPTION
[6] rel-105  (RELIABILITY_FIX   ) -&gt; HTTP 200 ALLOWED_RELIABILITY_FIX
[7] rel-106  (CONFIG_CHANGE     ) -&gt; HTTP 403 BLOCKED_BY_FREEZE
[8] rel-107  (EXECUTIVE_OVERRIDE) -&gt; HTTP 200 ALLOWED_WITH_EXEC_OVERRIDE

=== NHAT KY KIEM TOAN TRONG SO CAI SQL (deploy_audit_log) ===
rel-101  | FEATURE            |   78% | HTTP 200 | ALLOWED                    | ref=- | ky=-
rel-102  | FEATURE            |  -12% | HTTP 403 | BLOCKED_BY_FREEZE          | ref=- | ky=-
rel-103  | SECURITY_P0        |  -12% | HTTP 403 | REJECTED_INVALID_EXCEPTION | ref=FEAT-88 | ky=pm-an
rel-104a | SECURITY_P0        |  -12% | HTTP 200 | ALLOWED_SECURITY_EXCEPTION | ref=CVE-2026-99999 | ky=sec-lead-linh
rel-104b | SECURITY_P0        |  -12% | HTTP 200 | ALLOWED_SECURITY_EXCEPTION | ref=SEC-2026-014 | ky=sec-lead-linh
rel-105  | RELIABILITY_FIX    |  -12% | HTTP 200 | ALLOWED_RELIABILITY_FIX    | ref=PM-2026-09 | ky=sre-cuong
rel-106  | CONFIG_CHANGE      |  -12% | HTTP 403 | BLOCKED_BY_FREEZE          | ref=- | ky=-
rel-107  | EXECUTIVE_OVERRIDE |  -12% | HTTP 200 | ALLOWED_WITH_EXEC_OVERRIDE | ref=LAUNCH-Q4 | ky=vp-eng-tuan</div>

<p>Hãy đối chiếu dòng <code>[3] rel-103</code> với <code>[4] rel-104a</code> và <code>[5] rel-104b</code> trong bảng kiểm toán chạy thật: cả ba đều gửi nhãn <code>SECURITY_P0</code> giữa lúc đóng băng, nhưng cổng đã thẳng tay từ chối <code>rel-103</code> (<code>HTTP 403 REJECTED_INVALID_EXCEPTION</code>) vì người duyệt là Product Manager (<code>pm-an</code>) và mã phiếu là tính năng (<code>FEAT-88</code>), còn <code>rel-104a</code> (mã minh hoạ <code>CVE-2026-99999</code> cho lỗi thư viện) và <code>rel-104b</code> (mã advisory nội bộ <code>SEC-2026-014</code> do Security Lead cấp — phủ luôn các lỗi SQL injection hay cookie tự viết chưa có số CVE công khai) đều đi qua sạch sẽ cùng smoke-test xanh. Mọi quyết định mà cổng xử lý đều được lưu vào bảng SQL cho buổi rà soát cuối quý.</p>

<div class="callout warn"><p><strong>Ranh giới bảo mật quan trọng (Demo vs. Production):</strong> Demo cục bộ này chỉ kiểm <em>định dạng chuỗi</em> và tin thẳng trường <code>approver</code> do người gọi tự gửi trong body JSON — nghĩa là ngoài đời thật, bất kỳ ai cũng có thể gửi <code>"approver": "sec-lead-linh"</code> kèm chuỗi <code>"CVE-2026-00000"</code> bịa nếu mang nguyên đoạn code này lên production! Trên hệ thống thật, Cổng phát hành <strong>tuyệt đối không</strong> tin chuỗi người duyệt từ body JSON: danh tính người duyệt phải lấy trực tiếp từ hệ thống xác thực/CI (như <strong>GitHub Environment Protection với required reviewers</strong> khoá cứng cho nhóm Security, tệp <code>CODEOWNERS</code> kèm branch protection, hoặc token OIDC/JWT có chữ ký số từ CI), đồng thời Security Lead phải tự xác minh mã CVE/GHSA/advisory nội bộ <code>SEC-…</code> là có thật và khớp với diff của PR trước khi bấm duyệt.</p></div>

<h4>Mẫu chính sách ngân sách lỗi 1 trang (theo Google SRE Workbook)</h4>
<p>Có hai điều cuốn <em>The Site Reliability Workbook</em> luôn đặt rõ trong bản chính sách nhưng đội mới rất hay bỏ sót tới tận lúc gặp sự cố đầu tiên: (a) <strong>điều kiện thoát đóng băng</strong> (phải đạt ngưỡng nào và ai xác nhận mở khoá), và (b) <strong>những gì được tính hay không tính vào ngân sách</strong> (chẳng hạn sự cố do đo sai hay do phụ thuộc bên ngoài). Bạn có thể lưu mẫu 1 trang này ngay trong Git cạnh đặc tả SLO:</p>

<table>
  <thead>
    <tr>
      <th>Mục trong chính sách</th>
      <th>Quy định cụ thể (ví dụ LabFlow)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Phạm vi &amp; mục tiêu SLO</strong></td>
      <td><code>POST /api/bookings</code> (Tier 0) — độ sẵn sàng <strong>99,9%</strong> trên cửa sổ trượt 30 ngày (ngân sách 0,1%).</td>
    </tr>
    <tr>
      <td><strong>Tính vào ngân sách</strong></td>
      <td>Lỗi mã nguồn/deploy, migration CSDL, sửa tệp cấu hình/cờ tính năng, cạn pool kết nối, và mọi lỗi vận hành nội bộ nằm trong tầm kiểm soát của đội.</td>
    </tr>
    <tr>
      <td><strong>Không tính / tách chú thích</strong></td>
      <td>(1) <strong>Lỗi do đo đạc / hỏng giám sát</strong> (script tính SLI hoặc collector lỗi, có đối chiếu bằng access log gốc); (2) mã <code>4xx</code> hợp lệ từ client, <code>429</code> giới hạn tần suất ở biên và lưu lượng tấn công đã gắn nhãn <code>attack_traffic</code>; (3) <strong>sự cố phụ thuộc ngoài / nhà cung cấp cloud</strong> <em>chỉ khi</em> đội đã triển khai đủ lớp giảm thiểu (timeout, fallback, circuit breaker) — ngược lại nếu thiếu lớp dự phòng khiến lỗi ngoài đánh sập toàn bộ thì vẫn tính vào ngân sách để thúc đẩy sửa kiến trúc (học sâu ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>).</td>
    </tr>
    <tr>
      <td><strong>4 nấc hành động &amp; ngoại lệ</strong></td>
      <td>GREEN (&gt; 50%), YELLOW (20%–50%), ORANGE (0%–20%), RED (&lt;= 0% Đóng băng), kèm postmortem bắt buộc nếu một vụ đơn lẻ đốt &gt;= 20%. Khi RED chỉ cho qua <code>SECURITY_P0</code> đã xác thực (CVE/GHSA/<code>SEC-…</code> + Security Lead + smoke-test) và <code>RELIABILITY_FIX</code> (<code>PM-…</code>).</td>
    </tr>
    <tr>
      <td><strong>Điều kiện thoát đóng băng</strong></td>
      <td>Chỉ gỡ đóng băng khi đạt đủ <strong>cả ba</strong> điều kiện: (1) ngân sách cửa sổ trượt 30 ngày hồi về <strong>&gt; 0%</strong> (hoặc mốc đệm đã thoả thuận, vd &gt;= 10% khi sự cố lớn trôi khỏi cửa sổ), (2) không có cảnh báo <code>FAST_PAGE</code>/<code>MED_PAGE</code> nào nổ trong <strong>72 giờ liên tiếp</strong>, và (3) mọi hạng mục phòng ngừa P0 từ postmortem đã chạy ổn trên production. <strong>SRE/Ops Lead</strong> xác nhận số liệu và đồng xác nhận cùng <strong>Engineering Lead</strong> để mở cổng CI (ghi log <code>FREEZE_LIFTED</code>).</td>
    </tr>
    <tr>
      <td><strong>Trọng tài &amp; đường leo thang</strong></td>
      <td>Khi Product và SRE bất đồng về việc áp đóng băng, loại trừ sự cố nhà cung cấp, hay xin <code>EXECUTIVE_OVERRIDE</code>, hai bên đưa số liệu SLI và <code>deploy_audit_log</code> lên trọng tài đã đồng ký sẵn — <strong>Executive Sponsor (VP Eng / CTO)</strong> — để quyết định bằng văn bản lưu sổ soát quý.</td>
    </tr>
  </tbody>
</table>

<h3>4. Ai ký chính sách — và vì sao chính sách “không chữ ký” sụp đổ ngay khủng hoảng đầu tiên</h3>
<p>Hãy hình dung hai đội bóng bước ra sân đá chung kết mà chưa hề thống nhất luật trọng tài trước trận. Mọi thứ trông rất vui vẻ cho tới phút 88, khi có pha phạm lỗi trong vòng cấm — cả hai đội trưởng lập tức gào lên “luật đó không áp dụng cho trận chung kết đâu!”. Một bản Chính sách Ngân sách lỗi do đội SRE tự ngồi viết rồi cất trong wiki nội bộ sẽ chết yểu đúng vào phút thứ 88 như thế. Ngay khi lệnh đóng băng rơi vào ba ngày trước chiến dịch lớn hoặc ngày mở đăng ký học kỳ, bên Product hoặc Kinh doanh sẽ hỏi: “Ai đồng ý cho các bạn đóng băng bản ra mắt này? Chúng tôi chưa hề ký!” — và đội kỹ thuật thua trắng ngay tại bàn họp.</p>

<p>Đó là lý do Google SRE nhấn mạnh: Chính sách Ngân sách lỗi là một <strong>hợp đồng tổ chức phải được đồng ký trong thời bình</strong>, trước khi có bất kỳ sự cố nào. Bốn vai trò bắt buộc phải đồng ký (ở đội nhỏ, đồ án SWP391 hay dự án cá nhân, một người có thể kiêm hai vai nhưng trách nhiệm nào cũng phải ghi rõ tên chủ sở hữu):</p>

<table>
  <thead>
    <tr>
      <th>Vai trò đồng ký</th>
      <th>Cam kết gì khi đặt bút ký</th>
      <th>Bản gọn cho đội nhỏ / SWP391 / làm một mình</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Product Owner / Trưởng sản phẩm</strong></td>
      <td>Đồng ý với mục tiêu SLO và cam kết dừng đẩy tính năng mới trên lộ trình khi ngân sách lỗi chạm 0%.</td>
      <td>BA / Trưởng sản phẩm nhóm (hoặc chính bạn đội chiếc mũ “chủ sản phẩm” trên <code>cuongthai.com</code>).</td>
    </tr>
    <tr>
      <td><strong>Engineering Lead / Tech Lead</strong></td>
      <td>Cam kết giữ kỷ luật chuyến tàu phát hành, bật canary và chuyển nguồn lực sprint của dev sang sửa lỗi độ tin cậy khi đóng băng.</td>
      <td>Tech Lead backend phụ trách review PR và giữ quyền merge vào <code>main</code>.</td>
    </tr>
    <tr>
      <td><strong>SRE / Operations Lead</strong></td>
      <td>Cam kết đo SLI trung thực từ góc người dùng, giữ cảnh báo tốc độ đốt sạch nhiễu và báo cáo số dư ngân sách minh bạch.</td>
      <td>Người phụ trách hạ tầng/DevOps giữ nginx, CI/CD và hệ thống giám sát.</td>
    </tr>
    <tr>
      <td><strong>Executive Sponsor (Lãnh đạo bảo trợ — VP Eng / CTO)</strong></td>
      <td>Làm trọng tài đã thống nhất sẵn khi Product và SRE bất đồng, giữ quyền ký <code>EXECUTIVE_OVERRIDE</code> hiếm hoi (lệnh vượt rào đóng băng cấp lãnh đạo cho hạn hợp đồng/pháp lý bất khả kháng, bắt buộc ghi lý do bằng văn bản), và chủ trì buổi rà soát cuối quý.</td>
      <td>Giảng viên hướng dẫn / CTO startup (làm một mình: bản quy tắc viết sẵn + cổng CI tự động để “bản thân mệt mỏi lúc 1 giờ sáng” không tự phá luật của “bản thân tỉnh táo ban ngày”).</td>
    </tr>
  </tbody>
</table>

<p>Đi cùng bốn chữ ký là <strong>Vòng lặp Leo thang &amp; Hiệu chỉnh Hằng quý (Escalation &amp; Quarterly Calibration Loop)</strong>. Chính sách Ngân sách lỗi không phải văn bản bất di bất dịch — nó tự điều chỉnh dựa trên dữ liệu thật từ sổ <code>deploy_audit_log</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Thời bình</span><span class="lz-t">Đồng ký bản 1 trang</span><span class="lz-d">Cả 4 vai trò ký mục tiêu SLO, 4 vùng hành động, danh sách ngoại lệ (<code>SECURITY_P0</code>, <code>RELIABILITY_FIX</code>) và đường leo thang vượt rào, lưu ngay trong Git.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Thực thi</span><span class="lz-t">Tự động hoá trong CI/CD</span><span class="lz-d">Gắn chính sách vào Cổng phát hành (Demo 3) để máy chặn PR thường lệ một cách khách quan, không phải cãi nhau cảm tính trên nhóm chat.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Leo thang</span><span class="lz-t">Ghi sổ mọi pha vượt rào</span><span class="lz-d">Nếu hạn hợp đồng bắt buộc vượt rào lúc đóng băng, chỉ Executive Sponsor được ký kèm lý do bằng văn bản lưu cứng vào sổ kiểm toán.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Soát cuối quý</span><span class="lz-t">Hiệu chỉnh SLO &amp; quy tắc</span><span class="lz-d">Đọc tỉ lệ vượt rào, tỉ lệ nhãn bảo mật hợp lệ và mức dư ngân sách mỗi quý. Vượt rào &gt; 30% nghĩa là SLO đang quá chặt hoặc lãnh đạo chưa cam kết thật; dư &gt; 80% nghĩa là nên tiêu cho nâng cấp/chaos hoặc siết SLO.</span></div>
</div>

<h4>Chạy thử từng bước — Demo 4: Bộ kiểm toán Quản trị Chính sách &amp; Phát hiện Lạm dụng Hằng quý</h4>
<p>Lưu thành <code>chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs</code> và chạy bằng Node 22+. Chương trình kiểm toán dữ liệu quý của bốn đội mẫu và tự động bắt trúng ba căn bệnh tổ chức kinh điển: chính sách chỉ một mình SRE viết dẫn tới vượt rào tràn lan, lạm dụng nhãn <code>SECURITY_P0</code>, và dư thừa ngân sách kéo dài:</p>

<pre><code class="language-javascript">// chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs
// Kiem toan quan tri Chinh sach Ngan sach loi (Error Budget Policy Governance) theo quy:
//   - Kiem tra du 4 nhom chu ky (Product, Engineering, SRE/Ops, Executive Sponsor)
//   - Phat hien 3 benh to chuc: (1) Chinh sach "giay" bi lanh dao vuot rao lien tuc,
//     (2) Lam dung nhan SECURITY_P0 de luon tinh nang, (3) Du thua ngan sach qua muc
// Chay tren Node 22+:
//   node chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs
// Thu gia lap 1 lan vuot rao tren Doi D:
//   LABFLOW_OVERRIDES=1 MAX_OVERRIDE_RATE_PCT=30 node chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs

const MAX_OVERRIDE_RATE_PCT = Number(process.env.MAX_OVERRIDE_RATE_PCT ?? 30);
const MAX_INVALID_SEC_PCT = Number(process.env.MAX_INVALID_SEC_PCT ?? 20);
const LABFLOW_OVERRIDES = Number(process.env.LABFLOW_OVERRIDES ?? 0);
const REQUIRED_ROLES = ['Product Owner', 'Engineering Lead', 'SRE/Ops Lead', 'Executive Sponsor'];

// Du lieu kiem toan gia lap 4 nhom/quy (minh hoa co che phat hien hong quy trinh)
const quarters = [
  {
    team: 'Doi A — Chi SRE tu viet, Product chua ky',
    signers: ['SRE/Ops Lead'],
    sloTarget: 99.95,
    freezeEvents: 4,
    execOverrides: 3,
    secExceptionsTotal: 2,
    secExceptionsVerifiedAdvisory: 2,
    avgRemainingPct3m: 5,
  },
  {
    team: 'Doi B — Ky du, nhung luon tinh nang bang nhan bao mat',
    signers: ['Product Owner', 'Engineering Lead', 'SRE/Ops Lead', 'Executive Sponsor'],
    sloTarget: 99.9,
    freezeEvents: 3,
    execOverrides: 0,
    secExceptionsTotal: 10,
    secExceptionsVerifiedAdvisory: 4, // 6/10 khong co CVE/GHSA/advisory noi bo (SEC-...) duoc Security Lead xac minh!
    avgRemainingPct3m: 12,
  },
  {
    team: 'Doi C — Ky du, qua so rui ro (thua 94% ngan sach)',
    signers: ['Product Owner', 'Engineering Lead', 'SRE/Ops Lead', 'Executive Sponsor'],
    sloTarget: 99.5,
    freezeEvents: 0,
    execOverrides: 0,
    secExceptionsTotal: 1,
    secExceptionsVerifiedAdvisory: 1,
    avgRemainingPct3m: 94,
  },
  {
    team: 'Doi D — LabFlow van hanh chuan',
    signers: ['Product Owner', 'Engineering Lead', 'SRE/Ops Lead', 'Executive Sponsor'],
    sloTarget: 99.9,
    freezeEvents: 2,
    execOverrides: LABFLOW_OVERRIDES,
    secExceptionsTotal: 3,
    secExceptionsVerifiedAdvisory: 3,
    avgRemainingPct3m: 42,
  },
];

console.log('=== KIEM TOAN QUAN TRI CHINH SACH NGAN SACH LOI HANG QUY ===');
console.log(&#96;Nguong canh bao: Ti le vuot rao &lt;= &#36;{MAX_OVERRIDE_RATE_PCT}% | Nhan bao mat sai &lt;= &#36;{MAX_INVALID_SEC_PCT}% | Du thua lien tuc &gt; 80%&#92;n&#96;);

for (const q of quarters) {
  const missingRoles = REQUIRED_ROLES.filter((r) =&gt; !q.signers.includes(r));
  const overrideRate = q.freezeEvents &gt; 0 ? (q.execOverrides / q.freezeEvents) * 100 : 0;
  const invalidSecRate =
    q.secExceptionsTotal &gt; 0
      ? ((q.secExceptionsTotal - q.secExceptionsVerifiedAdvisory) / q.secExceptionsTotal) * 100
      : 0;

  const findings = [];
  if (missingRoles.length &gt; 0) {
    findings.push(&#96;CHUA DU CHU KY (thieu: &#36;{missingRoles.join(', ')}) -&gt; chinh sach vo hieu khi khung hoang&#96;);
  }
  if (overrideRate &gt; MAX_OVERRIDE_RATE_PCT) {
    findings.push(&#96;VUOT RAO QUA MUC (&#36;{q.execOverrides}/&#36;{q.freezeEvents} = &#36;{overrideRate.toFixed(0)}%) -&gt; SLO &#36;{q.sloTarget}% qua chat hoac lanh dao khong cam ket&#96;);
  }
  if (invalidSecRate &gt; MAX_INVALID_SEC_PCT) {
    findings.push(&#96;LAM DUNG NHAN SECURITY_P0 (&#36;{invalidSecRate.toFixed(0)}% thieu CVE/GHSA/advisory noi bo da xac minh) -&gt; can khoa quyen duyet ve Security Lead&#96;);
  }
  if (q.avgRemainingPct3m &gt; 80) {
    findings.push(&#96;DU THUA NGAN SACH (&#36;{q.avgRemainingPct3m}%/3 thang) -&gt; nen tang toc phat hanh, dien tap chaos hoac siet SLO&#96;);
  }

  const verdict = findings.length === 0 ? 'KHOE MANH (Chinh sach dang hoat dong that)' : &#96;CAN SUA (&#36;{findings.length} van de)&#96;;
  console.log(&#96;[&#36;{q.team}]&#96;);
  console.log(&#96;  SLO: &#36;{q.sloTarget}% | Dong bang: &#36;{q.freezeEvents} | Vuot rao: &#36;{q.execOverrides} (&#36;{overrideRate.toFixed(0)}%) | Bao mat P0 hop le: &#36;{q.secExceptionsVerifiedAdvisory}/&#36;{q.secExceptionsTotal} | TB con lai: &#36;{q.avgRemainingPct3m}%&#96;);
  console.log(&#96;  Ket luan : &#36;{verdict}&#96;);
  for (const f of findings) {
    console.log(&#96;    - &#36;{f}&#96;);
  }
  console.log('');
}</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1):</p>
<div class="out">=== KIEM TOAN QUAN TRI CHINH SACH NGAN SACH LOI HANG QUY ===
Nguong canh bao: Ti le vuot rao &lt;= 30% | Nhan bao mat sai &lt;= 20% | Du thua lien tuc &gt; 80%

[Doi A — Chi SRE tu viet, Product chua ky]
  SLO: 99.95% | Dong bang: 4 | Vuot rao: 3 (75%) | Bao mat P0 hop le: 2/2 | TB con lai: 5%
  Ket luan : CAN SUA (2 van de)
    - CHUA DU CHU KY (thieu: Product Owner, Engineering Lead, Executive Sponsor) -&gt; chinh sach vo hieu khi khung hoang
    - VUOT RAO QUA MUC (3/4 = 75%) -&gt; SLO 99.95% qua chat hoac lanh dao khong cam ket

[Doi B — Ky du, nhung luon tinh nang bang nhan bao mat]
  SLO: 99.9% | Dong bang: 3 | Vuot rao: 0 (0%) | Bao mat P0 hop le: 4/10 | TB con lai: 12%
  Ket luan : CAN SUA (1 van de)
    - LAM DUNG NHAN SECURITY_P0 (60% thieu CVE/GHSA/advisory noi bo da xac minh) -&gt; can khoa quyen duyet ve Security Lead

[Doi C — Ky du, qua so rui ro (thua 94% ngan sach)]
  SLO: 99.5% | Dong bang: 0 | Vuot rao: 0 (0%) | Bao mat P0 hop le: 1/1 | TB con lai: 94%
  Ket luan : CAN SUA (1 van de)
    - DU THUA NGAN SACH (94%/3 thang) -&gt; nen tang toc phat hanh, dien tap chaos hoac siet SLO

[Doi D — LabFlow van hanh chuan]
  SLO: 99.9% | Dong bang: 2 | Vuot rao: 0 (0%) | Bao mat P0 hop le: 3/3 | TB con lai: 42%
  Ket luan : KHOE MANH (Chinh sach dang hoat dong that)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — để một chính sách “chưa ai ký” hoặc cửa hậu <code>SECURITY_P0</code> biến ngân sách lỗi thành trò làm màu.</strong> Hãy nhìn Đội A (75% đợt đóng băng bị vượt rào) và Đội B (60% ngoại lệ bảo mật không có CVE/GHSA hay advisory nội bộ <code>SEC-…</code> được xác minh). Một khi lập trình viên thấy lệnh đóng băng cứ thích là bỏ qua hoặc lách bằng nhãn giả, không ai còn tin vào SLO, người trực kiệt sức vì còi báo liên miên, và nợ độ tin cậy dồn nén cho tới ngày sập lớn. Hoặc bạn thực thi nghiêm chính sách đã ký bằng cổng kiểm tự động, hoặc bạn hạ thẳng SLO xuống đúng mức rủi ro mà doanh nghiệp thật sự chịu trả giá.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chính sách Ngân sách lỗi dài đúng 1 trang nằm trong Git cạnh đặc tả SLO:</strong> Đủ ngắn để ai cũng đọc hết trong 3 phút — gồm mục tiêu SLO, 4 nấc hành động, danh sách ngoại lệ được phép (<code>SECURITY_P0</code>, <code>RELIABILITY_FIX</code>, an toàn dữ liệu), phạm vi loại trừ (lỗi đo đạc, sự cố phụ thuộc ngoài đã có giảm thiểu), điều kiện thoát đóng băng rõ ràng (kèm ghi rõ ngày sự cố trôi khỏi cửa sổ trượt 30 ngày để lệnh đóng băng không kéo dài vô nghĩa, như đã lưu ý ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>), và tên 4 người đồng ký.</li>
  <li><strong>Cổng CI/CD tự động + chuyến tàu phát hành cố định:</strong> GitHub Actions / Argo / Spinnaker tự hỏi API ngân sách lỗi trước khi đẩy bản phát hành (xem <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Bài 4.3</a>), lấy danh tính người duyệt trực tiếp từ GitHub Environment required reviewers / OIDC chứ không tin JSON người gọi gửi lên. Máy đứng ra chặn PR thường lệ để kỹ sư vận hành không phải đóng vai “cảnh sát deploy” cãi nhau tay đôi trên chat.</li>
  <li><strong>Tách riêng ngân sách theo từng Hành trình người dùng (tuyệt đối không gộp chung cả công ty vào một ví):</strong> Một microservice xuất báo cáo Tier 2 (tầng phụ) bị lỗi đốt hết ngân sách thì chỉ đóng băng tính năng của riêng dịch vụ đó — không được kéo cả đội đăng nhập hay đặt phòng Tier 0 (tầng lõi) dừng theo.</li>
  <li><strong>Chạy thử ở chế độ quan sát — Shadow Mode (chạy toàn bộ chính sách ở chế độ chỉ ghi log và cảnh báo, không chặn deploy thật) trong 30–60 ngày đầu:</strong> Trước khi bật chặn cứng trên CI/CD cho dịch vụ mới, công ty chạy Shadow Mode suốt 1–2 chu kỳ để tinh chỉnh chốt <code>min_events</code>, soát lại độ sạch của SLI và chốt một SLO đạt được mà không gây sốc cho đội dev.</li>
  <li><strong>Họp rà soát SLO hằng quý giữa Product – Kỹ thuật – Lãnh đạo:</strong> Mỗi quý mở bảng kiểm toán xem số lần đóng băng, tỉ lệ vượt rào, tỉ lệ ngoại lệ bảo mật hợp lệ và mức dư ngân sách — từ đó chỉnh mục tiêu SLO hoặc bổ sung nguồn lực gia cố hệ thống.</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> Đúng <strong>08:15 sáng</strong> ngày mở đăng ký phòng lab trên LabFlow. Tính năng lọc phòng mới đẩy hôm qua dính một câu SQL join chậm dưới tải cao: cảnh báo <code>FAST_PAGE (1h &amp; 5m &gt;= 14,4×)</code> vừa nổ ở mức đốt <strong>28×</strong>, ngân sách lỗi 30 ngày rơi thẳng xuống <strong>-8%</strong>, và Product Manager nhắn tin hối thúc: “Mình hứa với Đoàn trường gắn banner thông báo mới lúc 09:00 — sửa xong bug thì đẩy banner lên ngay nhé, à mà bên bảo mật cũng vừa báo một lỗ hổng nghiêm trọng ở cookie đăng nhập!”</p>
<ol>
  <li><strong>Cầm máu tốc độ đốt trước tiên (lùi bản / công tắc ngắt):</strong> Lùi ngay bản phát hành bộ lọc hôm qua hoặc tắt cờ tính năng của nó (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Bài 3.5</a>). Theo dõi cửa sổ ngắn 5 phút hạ dưới 14,4× trong vòng ~4–5 phút để xác nhận đã hết chảy máu.</li>
  <li><strong>Công bố Đóng băng tính năng kèm điều kiện mở khoá rõ ràng:</strong> Đăng công khai số dư ngân sách (<code>-8%</code>), trạng thái <code>RED (FREEZE)</code> và mốc thời gian cửa sổ trượt hồi phục (kèm điều kiện 72 giờ sạch còi + hoàn thành bản sửa P0 từ postmortem) để cả đội biết chính xác khi nào chuyến tàu tính năng chạy lại.</li>
  <li><strong>Từ chối banner lúc 09:00 bằng chính sách đã ký — không bằng cảm tính cá nhân:</strong> Dẫn thẳng bản Chính sách Ngân sách lỗi đã đồng ký và để Cổng phát hành chặn PR banner. Nếu PM cho rằng banner bắt buộc vì cam kết lớn, đi đúng đường leo thang: xin Executive Sponsor ký <code>EXECUTIVE_OVERRIDE</code> ghi vào sổ kiểm toán thay vì lén đẩy.</li>
  <li><strong>Mở làn ưu tiên cho bản vá bảo mật P0 đã xác thực:</strong> Vì lỗ hổng cookie tự viết chưa có số CVE công khai, Security Lead cấp mã advisory nội bộ (vd <code>SEC-2026-014</code>) và bấm duyệt qua cơ chế required reviewers trên CI/CD, chạy đủ bộ test và smoke-test tự động, rồi triển khai bản vá cookie theo làn <code>SECURITY_P0</code> (kèm canary nếu khả thi) và lưu vết sạch vào <code>deploy_audit_log</code>.</li>
  <li><strong>Khoá chặt postmortem và bản sửa gốc rễ:</strong> Vì một vụ đã đốt &gt;= 20% ngân sách tháng, mở ngay phiếu postmortem không đổ lỗi (sẽ học kỹ quy trình ở <a href="/courses/incident-response">Incident Response</a>) và ưu tiên đẩy bản bổ sung chỉ mục SQL + timeout theo làn <code>RELIABILITY_FIX</code> trước khi gỡ đóng băng.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] “Ngân sách lỗi 30 ngày của API vừa chạm 0%, cả đội đã đóng băng tính năng. Tối nay phát hiện một lỗi SQL injection nghiêm trọng ở trang đăng nhập. Vậy có phải đợi tháng sau mới vá không?”</strong><br>
    <em>Trả lời mẫu:</em> Không. Đóng băng tính năng chỉ tạm dừng <em>tính năng sản phẩm không thiết yếu và các thay đổi rủi ro thường lệ</em>, tuyệt đối không chặn bản vá bảo mật P0, bản sửa chặn mất dữ liệu hay bản sửa gốc rễ độ tin cậy. Vì lỗi SQL injection trong mã nội bộ chưa có số CVE công khai, Security Lead cấp mã advisory nội bộ (vd <code>SEC-2026-014</code>) và duyệt PR qua làn ngoại lệ <code>SECURITY_P0</code> — kèm smoke-test tự động xanh và ghi sổ kiểm toán.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Làm sao ngăn mọi người gắn đại nhãn bảo mật để lách đóng băng cho tính năng thường?” — Khoá danh tính người duyệt bằng hệ thống xác thực CI/CD (GitHub Environment required reviewers / <code>CODEOWNERS</code> chỉ cho Security Lead hoặc CISO — không tin trường JSON người gọi tự gửi), bắt buộc mã CVE/GHSA/advisory nội bộ <code>SEC-…</code> đã xác minh, và kiểm toán tỉ lệ nhãn sai cuối mỗi quý.<br>
    <em>Lỗi hay gặp:</em> Trả lời “đóng băng nghĩa là cấm sạch mọi lượt deploy” (để lỗ hổng bị khai thác), đòi phải có số CVE công khai cho lỗi nội bộ, hoặc “ai cũng tự gắn nhãn <code>hotfix</code> là qua được CI”.</li>
  <li><strong>[Junior / 1–2 năm] “Vì sao Google SRE ghép cửa sổ 1 giờ với cửa sổ 5 phút bằng phép <code>AND</code> cho cảnh báo đốt nhanh, thay vì đặt ngưỡng trên một cửa sổ 1 giờ duy nhất?”</strong><br>
    <em>Trả lời mẫu:</em> Vì hai lý do: độ chính xác và thời gian tự tắt (reset time). Một mình cửa sổ 5 phút dễ báo giả bởi các gai lỗi 2 phút vô hại, còn một mình cửa sổ 1 giờ bị đuôi tự tắt quá dài — như Demo 2 đã đo, sau khi sự cố 15 phút được sửa xong, cảnh báo 1 giờ đơn lẻ còn hú oan thêm <strong>54 phút</strong>. Ghép <code>1h AND 5m &gt;= 14,4×</code> vừa phát hiện sự cố thật trong ~5 phút, vừa lọc gai thoáng qua, lại vừa tự tắt chỉ sau ~4 phút kể từ lúc hồi phục.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Chuyện gì xảy ra nếu đem nguyên công thức <code>1h AND 5m &gt;= 14,4×</code> gắn vào dịch vụ nội bộ ít khách lúc 3 giờ sáng?” — Khi 5 phút chỉ có 20 request, 4 request lỗi đã là 20% (tốc độ đốt 200×) làm nổ còi oan lúc nửa đêm; phải kẹp chốt lưu lượng tối thiểu <code>min_events</code> và dùng Synthetic Probe để bắt sập hẳn ban đêm.<br>
    <em>Lỗi hay gặp:</em> Chỉ đọc thuộc công thức burn rate mà quên giải thích thời gian tự tắt (reset time) và bẫy lưu lượng thấp.</li>
  <li><strong>[Mid / 2–3 năm] “Dịch vụ của đội mình đạt 99,98% suốt bốn tháng liền trong khi SLO chỉ đặt 99,5%. Sếp bảo cả đội nên ăn mừng — ở góc SRE, em nghĩ sao?”</strong><br>
    <em>Trả lời mẫu:</em> Dư tới ~96% ngân sách lỗi tháng này qua tháng khác là tín hiệu cần hành động chứ không chỉ ăn mừng. Nó ẩn chứa hai rủi ro: đội có thể đang quá rụt rè (kìm tốc độ ra tính năng, trì hoãn nâng cấp lớn hay diễn tập chaos), và các đội hạ lưu sẽ âm thầm phụ thuộc vào mức 99,98% dù trên giấy ta chỉ hứa 99,5% (Bẫy vượt chuẩn quá mức). Ta nên chủ động dùng phần dư đó để nâng cấp, tăng nhịp phát hành và diễn tập chaos, hoặc chính thức nâng SLO nếu người dùng thật sự cần.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Sao không cứ để 99,5% trên giấy cho an toàn mà thực tế chạy 99,98%?” — Vì ngay lần đầu bạn bảo trì hợp lệ tiêu mất 0,3% trong ngân sách 0,5%, mọi dịch vụ khác vốn âm thầm dựa vào 99,98% sẽ sụp dây chuyền.<br>
    <em>Lỗi hay gặp:</em> Nghĩ rằng uptime càng cao hơn SLO càng tốt mà không thấy tác hại của việc không tiêu ngân sách.</li>
  <li><strong>[Senior / 3+ năm] “Công ty mình áp dụng Chính sách Ngân sách lỗi nửa năm nay, nhưng 3 trên 4 lần đóng băng đều bị lãnh đạo yêu cầu bỏ qua để đẩy tính năng cho kịp lịch. Em chẩn đoán và sửa tình trạng này thế nào?”</strong><br>
    <em>Trả lời mẫu:</em> Tỉ lệ vượt rào 75% chứng tỏ chính sách đang hỏng — hoặc Product và lãnh đạo chưa từng thực sự đồng ký đánh đổi này lúc thời bình, hoặc mục tiêu SLO (vd 99,95% trên hạ tầng một vùng) đang quá chặt so với khẩu vị rủi ro của doanh nghiệp nên liên tục đụng đóng băng. Cách sửa gồm 3 bước: (1) triệu tập họp soát quý giữa Product, Eng Lead, SRE và VP Eng với số liệu thật từ sổ kiểm toán vượt rào; (2) hạ SLO một cách trung thực (vd 99,95% → 99,9%) HOẶC cấp đủ nguồn lực hạ tầng/kỹ thuật để đạt được nó; và (3) tự động hoá các nấc ngân sách cùng nhật ký vượt rào vào Cổng phát hành CI/CD.<br>
    <em>Câu hỏi đào sâu “vì sao?”:</em> “Thay đổi cấu hình và migration CSDL có nằm trong phạm vi đóng băng không?” — Có; các sự cố thật như Cloudflare (11/2025) và CrowdStrike (07/2024) chứng minh thay đổi phi mã nguồn đốt sạch ngân sách lỗi y hệt deploy code.<br>
    <em>Lỗi hay gặp:</em> Chỉ đổ lỗi cho “sếp không tôn trọng quy trình” mà không soi lại xem SLO có phi thực tế hay thiếu chữ ký ban đầu hay không.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lệnh <code>SLO_TARGET=99.95 EXTRA_BAD_EVENTS=250 node chay/vhl-1-3-ngan-sach/01-chinh-sach-va-nhom-phat-hanh.mjs</code>. So sánh số request lỗi cho phép mỗi tháng và đúng ngày LabFlow rơi vào <code>RED (FREEZE)</code> so với lần chạy mặc định <code>99,9%</code>. Vì sao chỉ nhích thêm 0,05 điểm phần trăm SLO đã kéo lệnh đóng băng tới sớm hơn tới 12 ngày?</li>
  <li>Chạy <code>SLO_TARGET=99.95 MIN_EVENTS_5M=0 node chay/vhl-1-3-ngan-sach/02-dot-nhieu-cua-so-tu-log.mjs</code>. Quan sát Kịch bản A (03:04 sáng), Kịch bản C (thời gian tự tắt đơn cửa sổ vs cặp cửa sổ), và tổng số phút nổ của <code>FAST_PAGE</code>. Giải thích vì sao gỡ chốt <code>MIN_EVENTS_5M</code> làm báo động đầu tiên nổ ngay phút <code>182</code> và vì sao Kịch bản D giờ cũng làm <code>FAST_PAGE</code> nổ theo. (<em>Gợi ý đối chiếu:</em> khi <code>SLO = 99,95%</code>, tỉ lệ lỗi cho phép giảm một nửa xuống <code>0,05%</code>; tỉ lệ lỗi của Kịch bản D là <code>1/130 ≈ 0,769%</code> nên tốc độ đốt tăng gấp đôi lên <code>0,769% / 0,05% = 15,38×</code> — xấp xỉ <code>0,75% / 0,05% = 15×</code>, cao hơn ngưỡng <code>14,4×</code> — vì vậy <code>FAST_PAGE</code> cũng nổ suốt 6 giờ của Kịch bản D.)</li>
  <li>Chạy <code>BUDGET_AFTER_INCIDENT=35 node chay/vhl-1-3-ngan-sach/03-cong-deploy-va-ngoai-le-live.mjs</code>. Đọc bảng kiểm toán SQL: những bản phát hành nào qua cổng với <code>HTTP 200 ALLOWED_CANARY_ONLY</code>, và vì sao <code>rel-106</code> (<code>CONFIG_CHANGE</code>) vẫn bị chặn bằng <code>HTTP 403 BLOCKED_CANARY_REQUIRED</code> dù đội chưa vào trạng thái đóng băng hoàn toàn?</li>
  <li>Chạy <code>LABFLOW_OVERRIDES=1 MAX_OVERRIDE_RATE_PCT=30 node chay/vhl-1-3-ngan-sach/04-ky-chinh-sach-va-canh-bao-lam-dung.mjs</code>. Chỉ một lần lãnh đạo vượt rào trên hai đợt đóng băng làm đổi kết luận kiểm toán quý của Đội D thế nào, và Đội D cần mang hai phương án trung thực nào lên bàn họp rà soát SLO cuối quý?</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn có output chạy thật trên terminal khớp đủ bốn mốc đã kiểm chứng: (1) nâng SLO lên <code>99,95%</code> cắt đôi số lỗi cho phép từ <strong>1.200 → 600</strong> và đẩy LabFlow vào <code>RED (FREEZE)</code> ngay từ <strong>Ngày 12</strong> (<code>-80</code> lỗi, <code>-13,3%</code>); (2) với <code>SLO_TARGET=99.95 MIN_EVENTS_5M=0</code>, Kịch bản A nổ còi giả lúc 3 giờ sáng (<code>5m = 400.0x</code>, <code>1h = 33.3x</code>, lần đầu nổ tại <strong>phút 182</strong>), đơn cửa sổ 1h treo còi <strong>57 phút</strong> so với cặp cửa sổ chỉ <strong>4 phút</strong>, và <code>FAST_PAGE</code> vọt từ <strong>14 → 330 phút nổ</strong> (trong đó riêng Kịch bản D đóng góp <strong>305 phút</strong>) vì burn 1h của Kịch bản D chạm <code>15.38x</code> (&gt;= 14.4x); (3) tại <code>BUDGET_AFTER_INCIDENT=35</code> (vùng VÀNG), các bản <code>rel-102</code>, <code>rel-104a</code>, <code>rel-104b</code>, <code>rel-105</code> qua cổng với <code>HTTP 200 ALLOWED_CANARY_ONLY</code> trong khi <code>rel-106</code> (<code>canaryEnabled: false</code>) bị chặn <code>HTTP 403 BLOCKED_CANARY_REQUIRED</code>; và (4) đặt <code>LABFLOW_OVERRIDES=1</code> chuyển Đội D từ <code>KHOE MANH</code> sang <code>CAN SUA (1 van de)</code> với tỉ lệ vượt rào <strong>50%</strong> (&gt; 30%).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Error Budget Policy (Chính sách ngân sách lỗi)</span><span class="v">Bản thoả thuận đồng ký quy định rõ hành động (nhịp phát hành, canary, đóng băng, điều kiện thoát, loại trừ và ngoại lệ) tương ứng từng mức số dư ngân sách lỗi.</span></div>
  <div class="kv"><span class="k">Release Train (Nhịp phát hành / Chuyến tàu phát hành)</span><span class="v">Lịch phát hành cố định theo giờ; thay đổi nào sẵn sàng đúng giờ thì lên tàu, trễ thì đợi chuyến sau thay vì chạy deploy vội vàng.</span></div>
  <div class="kv"><span class="k">Feature Freeze &amp; Shadow Mode (Đóng băng tính năng &amp; Chế độ quan sát)</span><span class="v">Feature Freeze tạm dừng ra tính năng mới khi ngân sách chạm 0%; Shadow Mode là giai đoạn chạy thử chính sách chỉ cảnh báo, không chặn deploy thật trong 30–60 ngày đầu.</span></div>
  <div class="kv"><span class="k">Multi-Window, Multi-Burn-Rate Alerting (Cảnh báo đa cửa sổ – đa tốc độ đốt)</span><span class="v">Ghép một cửa sổ dài và một cửa sổ ngắn (bằng 1/12) bằng phép AND trên nhiều mức đốt (14,4×, 6×, 3×, 1×) để phát hiện nhanh, ít nhiễu và tự tắt sớm.</span></div>
  <div class="kv"><span class="k">Reset Time (Thời gian tự tắt cảnh báo)</span><span class="v">Khoảng thời gian cảnh báo vẫn kêu sau khi sự cố đã được khắc phục; ghép cửa sổ ngắn rút thời gian này từ ~54 phút xuống ~4–5 phút.</span></div>
  <div class="kv"><span class="k">Minimum Volume Guard &amp; Synthetic Probe (Chốt sàn lưu lượng &amp; Thăm dò tổng hợp)</span><span class="v"><code>min_events</code> đặt ngưỡng số request tối thiểu trước khi gọi trực lúc vắng khách, đi kèm Synthetic Probe — kịch bản gửi request kiểm tra định kỳ từ ngoài để bắt sập hẳn lúc 0 khách.</span></div>
  <div class="kv"><span class="k">P0 Security Exception (Ngoại lệ bản vá bảo mật P0)</span><span class="v">Làn ưu tiên có kiểm toán cho phép bản vá bảo mật khẩn đã xác thực (CVE, GHSA hoặc mã advisory nội bộ <code>SEC-…</code> + duyệt xác thực của Security Lead + smoke-test) đi qua lệnh đóng băng.</span></div>
  <div class="kv"><span class="k">Policy Gaming &amp; <code>EXECUTIVE_OVERRIDE</code> (Lách chính sách &amp; Lãnh đạo vượt rào)</span><span class="v">Hành vi gắn nhãn bảo mật giả hoặc lạm dụng <code>EXECUTIVE_OVERRIDE</code> (quyền vượt rào đóng băng do Executive Sponsor — VP Eng/CTO ký) — thước đo hàng đầu trong kiểm toán SLO hằng quý.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Ngân sách lỗi chỉ tạo ra độ tin cậy khi được nối vào <strong>Chính sách Ngân sách lỗi 1 trang</strong> chia nấc rõ ràng (Xanh → Vàng → Cam 0–20% → Đỏ &lt;= 0% Đóng băng), có điều kiện thoát đóng băng, phạm vi loại trừ, <strong>Chuyến tàu phát hành</strong> cố định và ngưỡng postmortem một vụ đơn lẻ (&gt;= 20%).</li>
  <li>Lệnh Đóng băng tính năng phải phủ cả <strong>tệp cấu hình, cờ tính năng, cập nhật nội dung và migration</strong> — không chỉ mã nguồn ứng dụng (bài học từ Cloudflare 11/2025 và CrowdStrike 07/2024).</li>
  <li>Cảnh báo đa cửa sổ – đa tốc độ đốt (<code>1h &amp; 5m &gt;= 14,4×</code> = 2%/1h, <code>6h &amp; 30m &gt;= 6×</code>, <code>24h &amp; 2h &gt;= 3×</code>, <code>72h &amp; 6h &gt;= 1×</code>) lọc sạch gai thoáng qua, bắt rò rỉ chậm bằng <code>MED_PAGE</code> và rút thời gian treo còi từ 54 phút xuống còn 4 phút ở Demo 2 — đồng thời chốt <code>MIN_EVENTS_5M</code> chặn báo động giả lúc 03:04 sáng.</li>
  <li>Mọi đợt đóng băng đều phải giữ làn ngoại lệ có kiểm toán cho <strong>bản vá bảo mật P0</strong> đã xác thực (CVE, GHSA hoặc advisory nội bộ <code>SEC-…</code> + duyệt xác thực của Security Lead qua CI/CD + smoke-test) và <strong>bản sửa gốc rễ độ tin cậy</strong>, thực thi tự động bằng Cổng phát hành (Demo 3).</li>
  <li><strong>Bốn vai trò phải đồng ký chính sách ngay từ thời bình</strong> (Product Owner, Engineering Lead, SRE/Ops Lead, Executive Sponsor); kiểm toán hằng quý giúp phát hiện chính sách thiếu chữ ký, tỉ lệ vượt rào &gt; 30%, lạm dụng nhãn bảo mật và dư thừa ngân sách &gt; 80%.</li>
  <li>Kế tiếp ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>, bạn sẽ đối chiếu SLO của mình với SLA của Cloudflare, AWS và nhà cung cấp VPS — và cách thiết kế né phụ thuộc cứng để lỗi của họ không đốt cạn ngân sách của bạn.</li>
</ul>

<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">The Site Reliability Workbook — Alerting on SLOs (Chương 5)</span><span class="lc-sub">Tài liệu gốc về cảnh báo đa cửa sổ – đa tốc độ đốt, phân tích thời gian phát hiện vs thời gian tự tắt và xử lý dịch vụ lưu lượng thấp.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">The Site Reliability Workbook — Chính sách Ngân sách lỗi &amp; Triển khai SLO</span><span class="lc-sub">Mẫu chính sách ngân sách lỗi chuẩn cùng hướng dẫn đồng ký, quy tắc đóng băng và cơ chế leo thang.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Embracing Risk &amp; Release Engineering</span><span class="lc-sub">Các chương nền tảng giải thích vì sao ngân sách lỗi hoà giải Product với Kỹ thuật và cách nhịp phát hành giảm rủi ro deploy.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Sự cố ngày 18/11/2025</span><span class="lc-sub">Postmortem chính thức chứng minh một tệp cấu hình tự sinh có thể đốt cạn ngân sách lỗi hệt như một lần deploy mã lỗi.</span></span>
</a>
<a class="link-card" href="https://blogs.microsoft.com/blog/2024/07/20/helping-our-customers-through-the-crowdstrike-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Cập nhật chính thức của Microsoft — Sự cố CrowdStrike (07/2024)</span><span class="lc-sub">Thông báo ước tính 8,5 triệu máy Windows bị ảnh hưởng khi bản cập nhật nội dung bỏ qua triển khai từng bước.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected Framework — Reliability Pillar</span><span class="lc-sub">Hướng dẫn quản trị thay đổi, cổng kiểm soát phát hành tự động và vòng lặp rút kinh nghiệm sau sự cố.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Your SLO versus your providers’ SLAs: dependency maths and designing around them|||1.4 — SLO của mình và SLA của nhà cung cấp: phép tính phụ thuộc và cách thiết kế né chúng",
      slug: "vhl-1-4-phu-thuoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc đúng hợp đồng SLA của Cloudflare, AWS và nhà cung cấp VPS (tín dụng dịch vụ vs thiệt hại thật), tính trần phụ thuộc và ngân sách còn lại cho mã của mình, phân biệt phụ thuộc cứng–mềm–ẩn–vòng tròn, tự chạy demo chứng minh hỏng xám, chuỗi dự phòng 3 cổng AI có cầu dao và chế độ chỉ đọc từ Redis 8.2.2 thật, rồi lập và kiểm toán bảng phụ thuộc của LabFlow.",
      // tiêu đề Gemini đề xuất (chưa dùng): 1.4 — Your SLO vs. providers’ SLAs: dependency maths & designing around them|||1.4 — SLO của mình và SLA của nhà cung cấp: phép tính phụ thuộc và cách thiết kế né chúng
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Provider SLAs, Dependency Maths &amp; Designing Around Outages</span>
<h2>Your SLO versus your providers’ SLAs: dependency maths and how to keep running when providers fail</h2>
<p class="lead">You can write spotless Express code, pass every unit test, and still blow through your monthly SLO because Cloudflare drops 5xx errors, your VPS host reboots, or a third-party email API hangs for 15 seconds. A provider’s SLA is a legal refund formula — never an engineering force field. In this lesson you will read what Cloudflare, AWS and VPS SLAs actually promise and compensate, compute how hard dependencies eat your error budget before your code even runs, prove on real local servers how a hanging soft dependency turns into a hard outage, run multi-provider failover with a circuit breaker plus a real Redis read-only mode, and audit LabFlow’s complete Dependency Register.</p>

<p>Through <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>, and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lesson 1.3</a>, you chose LabFlow’s nines, defined SLIs per user journey, and wired an error budget policy into deployment governance. Now comes the operational reality check that finishes Chapter 1 before <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">Lab 1</a>: <strong>your system does not float in thin air</strong>. It stands on DNS, CDNs, VPS hardware, managed databases, object storage, SMTP relays, and AI gateways owned by other companies. If you promise users 99.9% reliability without checking what your underlying stack can mathematically deliver, you are signing a check your infrastructure cannot cash.</p>

<h3>1. What Cloudflare, AWS, and VPS SLAs actually promise — and what they really pay back</h3>

<p>Think of running a busy ice-cream shop on a rented storefront. Your electricity utility promises “99.9% power availability” in its contract. On a sweltering Sunday afternoon, a transformer blows for two hours. All your ice cream melts, customers walk away to competitors, and you lose millions of dong. At the end of the month, the utility honors its SLA and deducts 20,000 dong from next month’s electric bill. The contract was honored to the letter — and your business still took the entire hit. <strong>Cloud and VPS SLAs work the exact same way.</strong></p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design — 1.4 SLOs, Error Budgets &amp; Designing for Failure</a>: you already saw serial multiplication (<code>A1 × A2 × … × An</code>), parallel redundancy, and why <em>Shared Fate</em> breaks naive parallel math on paper. In this lesson we move from paper diagrams to daily operations: decoding real provider SLA contracts, calculating your <em>remaining self-budget</em> for code and deploys, running live grey-failure and failover experiments, and maintaining an auditable Dependency Register.</p></div>

<p>Before you trust a provider’s marketing headline (“Up to 99.99% uptime!”), read the four layers separating a provider’s SLA from the SLO your users actually feel:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Plan &amp; architecture eligibility</span><span class="lz-v">Many free/low-cost plans carry <strong>zero</strong> financial SLA (for example, on Cloudflare, Free/Pro plans carry no financial SLA; Business and Enterprise plans include uptime SLAs with service credits under different levels and conditions — always verify each provider’s current official SLA page before citing or signing). On cloud providers like AWS, single-instance compute or Single-AZ databases often have lower SLAs or explicit exclusions unless you deploy across multiple Availability Zones (Multi-AZ).</span></div>
<div class="lz-layer"><span class="lz-k">2. Narrow definition of “downtime”</span><span class="lz-v">Uptime measurement windows and “downtime” definitions vary by provider (for example, some measure monthly cycles in 1-minute or 5-minute intervals, others require error rates to cross a threshold or a host to be completely unreachable — read each vendor’s SLA carefully). A 4-second latency spike (p99 exploding while HTTP 200 still returns) or a control-plane freeze often does <em>not</em> count as SLA downtime — even though your users’ latency SLO is already burning fast.</span></div>
<div class="lz-layer"><span class="lz-k">3. Broad exclusions</span><span class="lz-v">Scheduled maintenance windows, beta features, DNS misconfigurations, DDoS events outside scope, and “events outside reasonable control” are routinely excluded from SLA calculations.</span></div>
<div class="lz-layer"><span class="lz-k">4. Service credits, never business damages</span><span class="lz-v">Compensation is almost always a <strong>Service Credit</strong> (a percentage off <em>next month’s</em> invoice for the affected component only), capped at the monthly fee. Claim procedures and filing deadlines also differ by provider — you must open a support claim with incident logs within that vendor’s specific window (check the official SLA text; typically anywhere from a few weeks to a few months after the outage). Providers never reimburse lost flash-sale revenue, reputation damage, or engineer overtime.</span></div>
</div>

<p>Compare the three provider categories you meet immediately on <code>cuongthai.com</code>, in student capstones, and at OJT companies (<strong>always cross-check each provider’s official legal SLA page before citing numbers or signing a contract</strong>, because plan eligibility, uptime windows, and credit formulas change over time):</p>

<table>
<thead>
<tr><th>Provider category</th><th>What the SLA typically covers</th><th>What it does NOT cover</th><th>Real compensation reality</th></tr>
</thead>
<tbody>
<tr><td><strong>Cloudflare</strong> (DNS, Proxy, R2)</td><td>Free/Pro plans carry no financial SLA; Business and Enterprise plans include uptime SLAs with service credits under different levels and conditions (check Cloudflare’s official SLA page for current terms).</td><td>Your origin server 5xx, origin timeout past Cloudflare’s proxy ceiling (<code>524</code> at ~100–125 seconds on <code>cuongthai.com</code>), misconfigured WAF/cache rules.</td><td>Credits on eligible Business/Enterprise plans apply to future invoices only; a global proxy bug still takes down every site strictly behind it until fixed.</td></tr>
<tr><td><strong>AWS</strong> (EC2, RDS, S3, DynamoDB…)</td><td>Separate SLA per individual service (see <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">Cloud Fundamentals 0.6</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">6.2 RDS Multi-AZ</a>); higher regional availability SLAs normally require Multi-AZ architecture.</td><td>Single-AZ failures when Multi-AZ is required by the SLA terms; cascading impact inside your own app when one AWS service slows down; bugs in your config.</td><td>Tiered monthly service credits for the specific affected AWS resource only — not your lost checkout volume; must file a claim with evidence.</td></tr>
<tr><td><strong>VPS providers</strong> (single VM)</td><td>Usually network connectivity and data-center power availability (often advertised at 99.9%–99.99% on paper depending on vendor).</td><td>OS kernel panics, full disks, OOM kills (<code>Exited 137</code>), Docker daemon crashes, or bad deploys on your VM.</td><td>Capped at a fraction of a $10–$30/month VPS bill — getting $2.40 back after a 90-minute outage changes nothing operationally.</td></tr>
</tbody>
</table>

<p>Two documented public outages from official postmortems prove why treating a Tier-1 provider as “100% infallible” is an operational trap:</p>
<ul>
<li><strong>Cloudflare (18/11/2025)</strong> — According to Cloudflare’s official postmortem, a ClickHouse permissions change at 11:05 UTC caused the Bot Management feature file query to return duplicate rows, nearly doubling the file and propagating globally past a pre-allocated 200-feature limit in the FL2 Rust proxy (an unhandled <code>unwrap()</code>). Core traffic threw <code>5xx</code> errors from 11:20 UTC until ~14:30 UTC (full recovery 17:06 UTC), and even Cloudflare’s status page failed coincidentally. Any site relying solely on Cloudflare’s proxy burned hours of its own SLO in one afternoon.</li>
<li><strong>AWS <code>us-east-1</code> (19–20/10/2025)</strong> — According to AWS’s official event summary, a latent race condition between two automated DNS Enactors emptied the DNS record for <code>dynamodb.us-east-1.amazonaws.com</code> starting at 23:48 PDT (DNS restored 02:25 PDT). Because internal AWS services also depended on DynamoDB, the blast cascaded into EC2 (DropletWorkflow Manager congestion), Network Load Balancer, Lambda, ECS/EKS/Fargate, and STS until full recovery at 14:20 PDT on 20/10. Even teams that thought they did not “directly” use DynamoDB were hit through transitive dependencies.</li>
</ul>

<h4>Dependency budget maths: how much error budget is left for YOUR code?</h4>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a> you multiplied serial availabilities: <code>A_deps = A_1 × A_2 × … × A_n</code>. The operational question is even sharper: <strong>after subtracting what your hard dependencies are expected to consume, how many minutes of error budget remain for your own bugs, migrations, and deploys?</strong></p>

<pre><code class="language-text">Budget_target   = 43,200 min × (1 - SLO_target)
Budget_deps     = 43,200 min × (1 - A_1 × A_2 × … × A_n)
Budget_self     = Budget_target - Budget_deps</code></pre>

<p>That single subtraction explains the Google SRE <strong>Rule of the Extra Nine</strong>: if you want to deliver <code>99.9%</code> reliably while leaving breathing room for your own releases, each critical hard dependency should operate closer to <code>99.99%</code> (an order of magnitude more reliable) — or you must decouple it so its outage does not fail your user request.</p>

<h4>Demo 1 — Compute SLA credit reality vs. business loss, and your remaining self-budget</h4>
<p>Run <code>chay/vhl-1-4-phu-thuoc/01-sla-boi-hoan-va-tran-slo.mjs</code> on Node 22+ (no external packages). All monetary figures and credit brackets in Part A are clearly labeled <em>illustrative assumptions</em> that you can override via environment variables to model your own project:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-1-4-phu-thuoc/01-sla-boi-hoan-va-tran-slo.mjs</span>
<span class="tok-comment">// Compare illustrative provider SLA credits against real outage loss,</span>
<span class="tok-comment">// and compute remaining error budget left for your own code &amp; deploys.</span>

const MONTH_MIN = 30 * 24 * 60; <span class="tok-comment">// 43,200 minutes (30 days)</span>

const TARGET_SLO = Number(process.env.TARGET_SLO ?? 99.9);
const OUTAGE_MIN = Number(process.env.OUTAGE_MIN ?? 90);
const PEAK_LOSS_PER_MIN = Number(process.env.PEAK_LOSS_PER_MIN ?? 25); <span class="tok-comment">// USD/min illustrative peak loss</span>

<span class="tok-comment">// Illustrative typical SLA credit brackets (check each vendor's legal SLA page for exact terms):</span>
function calcServiceCreditPct(availPct, hasFinancialSla) {
  if (!hasFinancialSla) return 0;
  if (availPct &lt; 95.0) return 100;
  if (availPct &lt; 99.0) return 25;
  if (availPct &lt; 99.9) return 10;
  return 0;
}

function fmtMin(m) {
  const sign = m &lt; 0 ? '-' : '';
  const abs = Math.abs(m);
  if (abs &gt;= 60) return &#96;&#36;{sign}&#36;{abs.toFixed(1)} phut (&#36;{(abs / 60).toFixed(2)} gio)&#96;;
  return &#96;&#36;{sign}&#36;{abs.toFixed(2)} phut&#96;;
}

<span class="tok-comment">// Part A evaluates 4 illustrative providers during an OUTAGE_MIN incident;</span>
<span class="tok-comment">// Part B subtracts combined hard-dependency downtime from TARGET_SLO's 30-day budget.</span>
const targetBudgetMin = MONTH_MIN * (1 - TARGET_SLO / 100);
for (const arch of architectures) {
  const combined = arch.deps.reduce((acc, d) =&gt; acc * d.a, 1);
  const depDownMin = MONTH_MIN * (1 - combined);
  const selfBudgetMin = targetBudgetMin - depDownMin;
  <span class="tok-comment">// If selfBudgetMin &lt;= 0, TARGET_SLO is mathematically impossible without architectural change.</span>
}</code></pre>

<pre><code class="language-bash">node chay/vhl-1-4-phu-thuoc/01-sla-boi-hoan-va-tran-slo.mjs</code></pre>

<p>Measured output on the authoring machine (macOS arm64, Node 26.8.1 — deterministic calculation; your machine produces identical numbers with default inputs):</p>

<div class="out">=== PHAN A: BOI HOAN SLA NHA CUNG CAP vs THIET HAI THAT (GIA DINH MINH HOA) ===
Gia dinh su co: sap 90 phut giua gio cao diem | Thiet hai kinh doanh uoc tinh: $25/phut
Do san sang thang thuc te cua nha cung cap: 99.792% | Tong thiet hai cua ban: $2250.00

Nha cung cap (minh hoa)    | Phi/thang | % Credit | Tien credit | Bu duoc % thiet hai | Luu y hop dong
----------------------------------------------------------------------------------------------------------------------
Cloudflare (goi Free/Pro)  | $      20 |       0% | $      0.00 |               0.00% | Khong co SLA boi hoan tien/tin dung
VPS 6 GB RAM (1 may)       | $      24 |      10% | $      2.40 |               0.11% | Thuong gioi han boi hoan bang phi VPS
Managed DB (Single-AZ)     | $     180 |      10% | $     18.00 |               0.80% | Co the bi loai tru neu khong dung Multi-AZ
Cloudflare/CDN Enterprise  | $    1200 |      10% | $    120.00 |               5.33% | Boi hoan tin dung thang sau, phai nop don claim

=== PHAN B: PHEP TINH TRAN PHU THUOC &amp; NGAN SACH CON LAI CHO MA CUA BAN ===
Muc tieu SLO ban muon cam ket: 99.9% =&gt; Tong ngan sach loi 30 ngay = 43.20 phut

Kien truc phu thuoc cung                                               | Tran dep (%) | Dep an (phut) | Con cho ma ban          | Kha thi?
-----------------------------------------------------------------------------------------------------------------------------------------------
1. Chuoi 4 phu thuoc cung 99.95% (Edge + VPS + DB + Auth SaaS)         |     99.8001% |         86.34 |             -43.14 phut | BAT KHA THI (am)
2. Them 1 dich vu ngoai 99.5% (Email/AI) goi dong bo tren duong chinh  |     99.3011% |        301.90 |  -258.7 phut (4.31 gio) | BAT KHA THI (am)
3. Cat mem + cache JWKS cuc bo + 2 AZ App + DB Multi-AZ                |     99.9600% |         17.28 |              25.92 phut | KHA THI
4. Kiem tra luat "them mot so 9": 3 phu thuoc cung deu 99.99%          |     99.9700% |         12.96 |              30.24 phut | KHA THI</div>

<p>Read two numbers out loud because they reset how you think about cloud contracts:</p>
<ul>
<li>In Part A, a 90-minute peak outage costing an illustrative $2,250 brings back <strong>$2.40</strong> in credit on a $24 VPS (<strong>0.11%</strong> of the damage) and <strong>$0.00</strong> on a Cloudflare Free/Pro plan. Even an illustrative $1,200/month Enterprise plan credits $120 (5.33%) — next month, after paperwork. <em>You cannot buy uptime with a provider’s SLA clause; you can only engineer around provider failures.</em></li>
<li>In Part B, four seemingly “good” 99.95% hard dependencies in series — including an external <strong>Auth SaaS</strong> (a managed third-party authentication service such as Auth0 or Clerk) — eat <strong>86.34 minutes/month</strong>, leaving your own engineering team with <strong>-43.14 minutes</strong> against a 99.9% SLO! Even if your team wrote bug-free code and never deployed, you would still fail 99.9%. Only after decoupling soft dependencies, caching Auth <strong>JWKS</strong> (JSON Web Key Set — the public keys used to verify login token signatures) locally, and moving App/DB to Multi-AZ (Row 3) do you recover <strong>+25.92 minutes</strong> (60% of the budget) for your own releases and mistakes.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying your provider’s headline SLA straight into your customer SLO.</strong> A fresh backend dev sees “VPS 99.95% SLA + DB 99.95% SLA” and writes “Our API guarantees 99.95%” in a client proposal or capstone slide. In reality, multiplying just two 99.95% hard dependencies already drops the ceiling to 99.90%, leaving zero minutes for your own app crashes, bad migrations, or DNS glitches. Worse, if you run a single VPS without Multi-AZ, many provider SLAs exclude your failure mode anyway. Always multiply all hard dependencies first, subtract them from your target, and keep at least 30%–50% of the error budget for your own code and deploys.</p></div>

<h3>2. Hard, soft, hidden, and circular dependencies — and how a soft dependency kills your core API</h3>

<p>Imagine an ambulance rushing to a hospital. The engine and brakes are <strong>hard dependencies</strong>: if either dies, the ambulance stops on the highway. The cabin radio playing background music is a <strong>soft dependency</strong>: if it breaks, the ambulance still arrives on time. Now imagine an amateur mechanic wired the cabin radio onto the exact same fuse as the fuel pump. The moment the radio short-circuits, the engine dies too. On the blueprint the radio was “optional,” but in real wiring it became a hard dependency.</p>

<p>In production backend systems, engineers separate dependencies into four operational classes:</p>

<table>
<thead>
<tr><th>Class</th><th>Definition</th><th>LabFlow / <code>cuongthai.com</code> examples</th><th>Required operational rule</th></tr>
</thead>
<tbody>
<tr><td><strong>Hard dependency</strong> (Phụ thuộc cứng)</td><td>If it fails, the user journey <em>cannot</em> truthfully succeed right now.</td><td>Cloudflare DNS/Proxy, Express API, PostgreSQL Primary for <code>POST /api/bookings</code>.</td><td>Minimize count on the critical path; add redundancy (Multi-AZ / multi-node) when SLO demands it; fail fast with honest <code>503</code> when dead.</td></tr>
<tr><td><strong>Soft dependency</strong> (Phụ thuộc mềm)</td><td>Enhances the response, but the core user goal can still complete degraded without it.</td><td>Redis cache, AI room recommendation widget, Cloudflare R2 thumbnails on the room list.</td><td><strong>Strict timeout + concurrency bulkhead + fallback</strong>. Test regularly with it killed or hanging — if the core route breaks, it was never truly soft!</td></tr>
<tr><td><strong>Async dependency</strong> (Phụ thuộc bất đồng bộ)</td><td>Work triggered by the user action that does not need to finish inside the HTTP request.</td><td>Booking confirmation email (SMTP), PDF receipt export, usage analytics, daily AI digest.</td><td>Write an Outbox row / push to queue inside the core path, return <code>200</code>/<code>201</code> immediately, let background workers retry with backoff.</td></tr>
<tr><td><strong>Hidden / Circular dependency</strong> (Phụ thuộc ẩn / vòng tròn)</td><td>Unlisted infrastructure you forgot is in the path, or a recovery tool that depends on the exact system being repaired.</td><td>DNS resolution, TLS certificate/<strong>OCSP</strong> checks (Online Certificate Status Protocol — an online lookup checking whether a TLS certificate has been revoked), third-party OAuth JWKS fetch on every request, status page hosted on the same edge (Cloudflare 18/11/2025), internal recovery tools over the downed backbone (Meta 04/10/2021).</td><td>Audit transitive dependencies explicitly; cache JWKS locally; keep out-of-band access (separate status page, direct SSH/console not behind the primary proxy).</td></tr>
</tbody>
</table>

<p>The sneakiest failure mode in real production is NOT when a soft dependency returns HTTP <code>500</code> in 2 milliseconds — your <code>try/catch</code> handles that cleanly. The real killer is a <strong>grey failure (hỏng xám)</strong>: the soft dependency accepts your TCP connection and hangs silently for 2 to 30 seconds while still technically “up.” Here is how a hanging soft dependency hijacks your core API:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Soft dep hangs (grey failure)</span><span class="lz-d">The recommendation API stops returning quickly and stalls for 1.8 seconds per call instead of 15 ms.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">No tight timeout / no bulkhead</span><span class="lz-d">Your core <code>GET /api/rooms</code> route awaits it with a default or multi-second timeout, holding onto worker slots and sockets.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Worker pool saturates</span><span class="lz-d">In Demo 2’s setup (6 worker slots, open-model arrivals every 35 ms ≈ 29 req/s), all 6 app slots jam within ~200 ms waiting on the optional widget (<code>6 ÷ 29 ≈ 0.2 s</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Core API collapses</span><span class="lz-d">Students cannot even view room lists — they get <code>503</code> or client timeouts. A “soft” dependency just became a HARD dependency!</span></div>
</div>

<h4>Demo 2 — Prove live on <code>127.0.0.1</code> how a hanging soft dependency destroys a naive core API</h4>
<p><code>chay/vhl-1-4-phu-thuoc/02-phu-thuoc-mem-thanh-cung.mjs</code> starts three real <code>node:http</code> servers on ports <code>19820–19822</code>: a mock recommendation service (<code>19820</code>) that works at 15 ms for the first 5 requests and then hangs for 1,800 ms; a naive rooms API (<code>19821</code>) with 6 worker slots and a loose 3,000 ms timeout; and a hardened rooms API (<code>19822</code>) with a strict <strong>120 ms timeout</strong>, a <strong>3-slot bulkhead</strong> reserved for the soft dependency, and an empty-list fallback. An <strong>open-model</strong> load generator fires 30 requests at a fixed 35 ms pace regardless of server slowness (client timeout 600 ms):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-1-4-phu-thuoc/02-phu-thuoc-mem-thanh-cung.mjs (core hardened handler excerpt)</span>
let hardenedInflight = 0;
let softBulkheadInflight = 0;
const hardenedServer = http.createServer(async (req, res) =&gt; {
  if (hardenedInflight &gt;= MAX_APP_SLOTS) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'APP_SLOTS_EXHAUSTED' }));
    return;
  }
  hardenedInflight++;
  try {
    let recommendations = [];
    let degraded = false;
    let fallbackReason = 'none';

    if (softBulkheadInflight &gt;= MAX_SOFT_BULKHEAD) {
      degraded = true;
      fallbackReason = 'bulkhead_full';
    } else {
      softBulkheadInflight++;
      try {
        const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_SOFT}/recommend&#96;, {
          signal: AbortSignal.timeout(SOFT_TIMEOUT_MS),
        });
        if (!r.ok) throw new Error(&#96;HTTP &#36;{r.status}&#96;);
        const rec = await r.json();
        recommendations = rec.suggested;
      } catch {
        degraded = true;
        fallbackReason = 'timeout_or_err';
      } finally {
        softBulkheadInflight--;
      }
    }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-LabFlow-Degraded': degraded ? &#96;recommendations:&#36;{fallbackReason}&#96; : 'none',
    });
    res.end(JSON.stringify({ rooms: ROOMS, recommendations, degraded, fallbackReason }));
  } finally {
    hardenedInflight--;
  }
});</code></pre>

<pre><code class="language-bash">node chay/vhl-1-4-phu-thuoc/02-phu-thuoc-mem-thanh-cung.mjs</code></pre>

<p>Measured output on the authoring machine (macOS arm64, Node 26.8.1, one live run on <code>127.0.0.1</code> — exact p95 latency will vary slightly on your machine):</p>

<div class="out">=== THI NGHIEM: PHU THUOC MEM TREO (GREY FAILURE) KEO SAP DUONG NONG ===
Cau hinh: 30 req (mo hinh MO, nhip 35ms) | Client timeout: 600ms | App slots: 6 | Soft hang: 1800ms | Hardened timeout: 120ms

A. App ngay tho (khong timeout/vach) | 200 OK:  5/30 (degraded  0) | 503: 19 | Timeout:  6 | SLI:  16.7% | p95:  602ms
B. App co timeout + bulkhead + fallback | 200 OK: 30/30 (degraded 25) | 503:  0 | Timeout:  0 | SLI: 100.0% | p95:  124ms

Ket luan: o A, 1 phu thuoc MEM bi treo da chiem het khe worker va bien thanh phu thuoc CUNG giet API loi.</div>

<p>Look at that stark before-and-after on real sockets: in Wave A, the core room data was already sitting in memory, yet the hanging recommendation call dragged core availability down to <strong>16.7%</strong> (19 requests rejected with <code>503</code>, 6 timed out at the client, p95 <strong>602 ms</strong>). In Wave B, adding a 120 ms timeout, a 3-slot bulkhead, and a clean empty fallback held core availability at <strong>100.0%</strong> (30/30 succeeded, 25 honestly marked degraded) with p95 cut almost 5× to <strong>124 ms</strong>. Note that the ~200 ms collapse time and Wave A’s 16.7% SLI depend on Demo 2’s specific parameters (6 slots, 35 ms arrival gap ≈ 29 req/s, 1,800 ms hang, 600 ms client timeout) — not a universal rule that every system dies in 200 ms. By Little’s Law, concurrency pressure is <code>stuck_slots = RPS × hang_time</code> (here <code>~29 req/s × 1.8 s ≈ 52 slots</code> needed vs. only 6 available, so slots saturate in <code>6 ÷ 29 ≈ 0.2 s</code>); Wave B wins because its 120 ms timeout trims demand to <code>~29 × 0.12 ≈ 3.5 slots</code> and its 3-slot bulkhead guarantees free slots for core reads.</p>

<div class="callout warn"><p><strong>Attacker angle — Dependency amplification &amp; shared circuit-breaker DoS:</strong> Bad actors love slow third-party dependencies. An attacker does not need gigabits of DDoS traffic to hurt your VPS: they only need a few dozen requests per second targeting an endpoint that synchronously calls a slow AI API, SMTP relay, or PDF generator to exhaust your workers or trigger Cloudflare <code>524</code> timeouts. A second trick is <em>poisoning a shared circuit breaker</em>: intentionally sending malformed parameters or bursts that cause an upstream API to return <code>400</code>/<code>429</code>, hoping your buggy circuit breaker counts client/quota errors as a total upstream outage and cuts off the feature for all legitimate users. <strong>Defenses:</strong> enforce per-user and per-IP rate limits at the edge (just as <code>cuongthai.com</code> caps AI questions per minute, per day, and per IP), isolate soft dependencies with bulkheads and tight timeouts, and trip circuit breakers <em>only</em> on genuine upstream failures (<code>5xx</code>, network errors, timeouts, or gateway auth failures like <code>401</code>/<code>403</code> — never on user-caused <code>400</code>/<code>422</code> or rate-limit <code>429</code>). Specifically for <code>429 Too Many Requests</code> (hitting your own provider quota), do <strong>not</strong> trip a global circuit breaker for everyone: route that single turn to another gateway if available, back off locally according to the <code>Retry-After</code> header, and throttle the abusive caller.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing a <code>try/catch</code> block makes a dependency “soft.”</strong> Wrapping <code>await fetch(thirdPartyUrl)</code> in <code>try/catch</code> only protects you against fast failures (connection refused or instant <code>500</code>). Because Node’s <code>fetch</code> has no default timeout, a grey failure leaves every request parked inside the <code>try</code> block until sockets, memory, or upstream proxy timeouts collapse the entire server. A dependency is only soft when it has <strong>all three</strong>: a bounded timeout, a concurrency cap (bulkhead), and a verified fallback.</p></div>

<h3>3. Designing around dead dependencies: timeout budgets, multi-provider failover with circuit breakers, and read-only mode</h3>

<p>Suppose your restaurant’s main gas stove fails during dinner rush. Good kitchens do not lock the front door immediately. First, they keep timers on every prep station so one slow fryer never stalls the whole line (<strong>timeout budgets</strong>). Second, they keep two backup electric burners and switch automatically when one trips (<strong>multi-provider failover + circuit breaker</strong>). Third, if the main hot kitchen goes completely dark, they put up an honest “Cold menu &amp; drinks only for 30 minutes” sign instead of taking hot-meal orders they cannot cook (<strong>read-only mode</strong>).</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design — 5.2 Retries, Backoff &amp; Timeouts</a> and <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design — 8.6 Graceful Degradation &amp; Readiness</a>: you already built <code>fetchWithRetry</code> with <code>AbortSignal.timeout</code>, full jitter, and <code>Idempotency-Key</code>, and saw how HTTP contracts communicate stale reads via <code>Age</code> + <code>LabFlow-Degraded</code> and <code>/ready</code> returning <code>503</code>. Here we operate those mechanisms at infrastructure scale: enforcing end-to-end <strong>timeout budgets</strong> under Cloudflare’s proxy cap, running <strong>multi-gateway failover with auth/5xx circuit breakers</strong>, and serving <strong>read-only mode from a real Redis snapshot</strong> when the write database dies.</p></div>

<p>Later in this course, you will stress-test these resilience patterns under live fault injection in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">Lesson 11.3</a> and pair read-only mode with planned maintenance windows in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">Lesson 10.4</a>.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">End-to-end Timeout Budget (edge &gt; app &gt; downstream)</div><div class="lz-nsub">Each inner layer must time out strictly faster than the layer calling it. On <code>cuongthai.com</code>, Cloudflare cuts origin requests after ~100–125 seconds with HTTP <code>524</code> — so long AI tasks cannot sit on a synchronous HTTP request; they must stream or run asynchronously, and normal API dependencies must budget in milliseconds to a few seconds (accounting for retries: <code>attempts × timeout + backoff &lt; outer_timeout</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Multi-Provider Failover + Smart Circuit Breaker</div><div class="lz-nsub">When a dependency is critical enough to justify redundancy (like LLM gateways, SMS OTP, or email APIs), route through a single internal gateway that fails over inside the same request (Gateway 1 → 2 → 3) and opens a circuit breaker on dead gateways so subsequent requests do not keep paying failure latency.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Read-Only Mode from Warm Cache / Replica</div><div class="lz-nsub">Most web apps are heavily read-biased. When the primary PostgreSQL writer goes down (or enters maintenance), serve read routes (room schedules, documentation, feed) from a warm Redis snapshot or read replica with explicit headers (<code>X-System-Mode: read-only</code>), while rejecting writes fast with <code>503</code> + <code>Retry-After</code> — never pretending a write succeeded. <strong>Important caveat:</strong> if Redis lives on the <em>same</em> VPS as PostgreSQL, read-only mode only saves you when the PostgreSQL process itself fails; surviving a full VPS outage, full disk, or OOM requires keeping snapshots off-host, using a separate read replica, or serving edge cache (<code>stale-if-error</code> — returning the cached copy when origin errors).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Asynchronous Shock Absorber (Outbox / Queue)</div><div class="lz-nsub">Move non-essential side effects (emails, webhooks, analytics) completely off the synchronous path. Even if SMTP dies for two hours, booking SLO stays green and queued emails drain automatically once SMTP recovers.</div></div></div>
</div>

<p><strong>Deadline propagation across layers:</strong> Setting static per-hop timeouts is not enough when a request passes through multiple internal services — if Service A already spent 4 seconds of a 5-second budget, Service B must not start another 4-second query. Pass the remaining deadline downstream (via a request header such as <code>X-Request-Deadline</code> or gRPC deadline) and link every outbound call to both the incoming request’s cancellation signal and the remaining time budget using <code>AbortSignal.any</code> (built into Node.js since 20.3, ready on Node 22 LTS):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Propagate remaining deadline &amp; client abort signal downstream (Node 20.3+)</span>
<span class="tok-comment">// req.signal comes from a Fetch Request or an AbortController bound to socket close</span>
const rem = deadlineMs - Date.now();
if (rem &lt;= 0) return sendTimeout(504);
const res = await fetch(downstreamUrl, {
  headers: { 'X-Request-Deadline': String(deadlineMs) },
  signal: AbortSignal.any([req.signal, AbortSignal.timeout(rem)]),
});</code></pre>

<div class="note-ct"><p><strong>Real pattern running on <code>cuongthai.com</code>:</strong> Every LLM call passes through one internal gateway with a <strong>3-gateway failover chain</strong>: if Gateway 1 fails, the request switches automatically to Gateway 2 and then Gateway 3 inside the same turn so the user sees no error. When a gateway returns an authentication error (<code>401</code>/<code>403</code>), a circuit breaker rests that gateway for <strong>10 minutes</strong> and sends a probe every <strong>30 seconds</strong>; once the gateway recovers, traffic returns automatically. And because Cloudflare enforces a ~100–125 second <code>524</code> proxy timeout, long-running AI jobs are decoupled into streaming or background execution rather than blocking a single HTTP request.</p></div>

<h4>Demo 3 — Live 3-gateway failover + circuit breaker, and real Redis 8.2.2 Read-Only Mode</h4>
<p><code>chay/vhl-1-4-phu-thuoc/03-du-phong-cau-dao-va-chi-doc.mjs</code> runs two real mechanisms end-to-end on <code>127.0.0.1</code> (ports <code>19823–19827</code>). <strong>Prerequisite:</strong> this script imports <code>cong-cu/redis-tam.mjs</code> that you created in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a> to launch a real temporary <code>redis-server</code> (Redis 8.2.2 on the authoring machine) via <code>ioredis</code>. Part A shortens the auth cooldown from 10 minutes to 350 ms so the full trip-skip-recover cycle finishes in under 2 seconds; Part B writes live room snapshots to Redis and proves that <code>GET /api/rooms</code> stays <code>200 OK</code> in read-only mode when the primary DB fails while <code>POST /api/bookings</code> fails fast with <code>503</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-1-4-phu-thuoc/03-du-phong-cau-dao-va-chi-doc.mjs (excerpt)</span>
<span class="tok-comment">// Requires cong-cu/redis-tam.mjs from Lesson 0.1</span>
import http from 'node:http';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

<span class="tok-comment">// Part A: 3-gateway failover chain with auth/5xx circuit breaker</span>
for (const gw of chain) {
  if (now &lt; gw.openUntil) {
    skipped.push(&#96;&#36;{gw.name}(open:&#36;{gw.reason})&#96;);
    continue;
  }
  tried.push(gw.name);
  try {
    const r = await fetch(gw.url, { signal: AbortSignal.timeout(200) });
    if (r.ok) {
      const data = await r.json();
      gw.openUntil = 0; gw.reason = '';
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, used: gw.name, tried, skipped, answer: data.answer }));
      return;
    }
    if (r.status === 401 || r.status === 403) {
      gw.openUntil = Date.now() + AUTH_COOLDOWN_MS; <span class="tok-comment">// 10 min in prod (cuongthai.com); 350ms in demo</span>
      gw.reason = &#96;HTTP_&#36;{r.status}&#96;;
    } else if (r.status &gt;= 500) {
      gw.openUntil = Date.now() + 250;
      gw.reason = &#96;HTTP_&#36;{r.status}&#96;;
    }
  } catch {
    gw.openUntil = Date.now() + 250;
    gw.reason = 'TIMEOUT';
  }
}

<span class="tok-comment">// Part B: Read-only fallback from real Redis 8.2.2 snapshot when primaryDbUp === false</span>
if (!primaryDbUp &amp;&amp; !DISABLE_READ_ONLY) {
  const raw = await redis.get('labflow:snapshot:rooms');
  if (raw) {
    const snap = JSON.parse(raw);
    const ageMs = Date.now() - snap.updatedAt;
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-System-Mode': 'read-only',
      'X-Snapshot-Age-Ms': String(ageMs),
    });
    res.end(JSON.stringify({ mode: 'read-only', source: 'redis-snapshot', ageMs, rooms: snap.rooms }));
    return;
  }
}</code></pre>

<pre><code class="language-bash">node chay/vhl-1-4-phu-thuoc/03-du-phong-cau-dao-va-chi-doc.mjs</code></pre>

<p>Measured output on the authoring machine (macOS arm64, Node 26.8.1, Redis 8.2.2, one live run — exact latencies and <code>ageMs</code> vary slightly on your machine):</p>

<div class="out">=== PHAN A: CHUOI DU PHONG 3 CONG AI + CAU DAO NGAT (MO PHONG CUONGTHAI.COM) ===
1. Binh thuong (3 cong deu song)       | HTTP 200 | used=gateway-1 | tried=[gateway-1] | skipped=[] | 28.1ms
2. Cong 1 tra 401 -&gt; chuyen cong 2     | HTTP 200 | used=gateway-2 | tried=[gateway-1,gateway-2] | skipped=[] | 32.6ms
3. Luot ke: cau dao bo qua cong 1      | HTTP 200 | used=gateway-2 | tried=[gateway-2] | skipped=[gateway-1(open:HTTP_401)] | 17.8ms
4. Cong 2 tra 503 -&gt; chuyen cong 3     | HTTP 200 | used=gateway-3 | tried=[gateway-2,gateway-3] | skipped=[gateway-1(open:HTTP_401)] | 28.9ms
5. Het cooldown -&gt; do lai, ve cong 1   | HTTP 200 | used=gateway-1 | tried=[gateway-1] | skipped=[] | 16.9ms

=== PHAN B: CHE DO CHI DOC TU REDIS 8.2.2 THAT KHI CSDL CHINH CHET ===
Che do Read-Only: BAT (mac dinh)
[Pha 1 - CSDL song] GET /api/rooms -&gt; 200 (primary-db, seatsLeft=12) | POST /api/bookings -&gt; 201 (bk-1)
[Pha 2 - CSDL chet] GET /api/rooms -&gt; 200 (mode=read-only, source=redis-snapshot, ageMs=124) | POST /api/bookings -&gt; 503 (READ_ONLY_MODE, Retry-After=30s)
[Pha 3 - Hoi phuc ] GET /api/rooms -&gt; 200 (primary-db) | POST /api/bookings -&gt; 201 (bk-2)</div>

<p>Notice two subtle engineering wins in that output:</p>
<ul>
<li>On Step 2, Gateway 1 returned <code>401</code> and the failover cost <strong>32.6 ms</strong> (tried both Gateway 1 and 2). On Step 3, because the circuit breaker remembered Gateway 1 was open, latency dropped almost in half to <strong>17.8 ms</strong> — zero wasted time hitting a broken key! And even when Gateway 2 simultaneously threw <code>503</code> on Step 4, Gateway 3 caught the turn with <strong>zero user-visible errors</strong>.</li>
<li>In Part B, when the primary DB died, students refreshing the room catalog still got <code>200 OK</code> straight from Redis (<code>ageMs=124</code>), while anyone trying to book got an immediate, honest <code>503 READ_ONLY_MODE</code> with <code>Retry-After: 30s</code> — protecting data integrity and stopping blind retry storms. Remember the shared-fate limit: if Redis sits on the same VPS as PostgreSQL (<code>single-vps-6gb</code>), this read-only mode only rescues you when the PostgreSQL process alone fails; to survive a dead VPS, full disk, or OOM, place snapshots off-host, add a separate read replica, or serve an edge cache (<code>stale-if-error</code>).</li>
</ul>

<p>In production behind <code>nginx</code>, you pair application-level timeout budgets with reverse-proxy timeout bounds and stale-cache fallback for public GET endpoints <em>(this snippet does not run in this lesson because <code>nginx</code> is not installed on the authoring host; equivalent timeout and stale read-only behavior was verified live in Demo 2 and Demo 3 above)</em>:</p>

<pre><code class="language-text"># Reference nginx config — timeout budget strictly under Cloudflare's ~100s 524 ceiling
# + serving stale cached GET responses if origin Express returns 5xx or times out
proxy_cache_path /var/cache/nginx/labflow levels=1:2 keys_zone=rooms_cache:10m max_size=256m inactive=10m;

location = /api/rooms {
    proxy_pass http://labflow_express;
    proxy_connect_timeout 2s;
    proxy_read_timeout    8s;      # strictly below Cloudflare ~100s and user patience
    proxy_cache           rooms_cache;
    proxy_cache_valid     200 10s;
    proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
    add_header            X-Cache-Status $upstream_cache_status always;
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — inner timeout larger than outer timeout (zombie work), and “fake” read-only writes.</strong> Two operational disasters happen repeatedly: (1) Your reverse proxy times out at 10 seconds, yet your Express server calls a downstream service with a 30-second timeout and 3 retries. At second 10, the user gets a <code>504</code> and hits F5, while your Express server keeps burning CPU/DB locks for another 20+ seconds on a dead request — multiplying load during an outage. Always budget <code>sum(inner timeouts + backoffs) &lt; outer timeout</code>. (2) Never “accept” a write (<code>POST /api/bookings</code>) into volatile memory during a DB outage and return <code>201 Created</code> unless you have a durable, replicated queue with explicit eventual-consistency UX — otherwise a container restart silently deletes bookings students thought were confirmed!</p></div>

<h3>4. LabFlow’s Dependency Register (and real comparison with <code>cuongthai.com</code>)</h3>

<p>Every major hospital or office tower posts a laminated utility map right beside the main breaker panel: one glance tells the technician which valve shuts off Floor 3 without cutting water to the operating room. A <strong>Dependency Register (Bảng phụ thuộc vận hành)</strong> is that breaker map for your software system. Without it, nobody knows whether killing Redis breaks login, whether SMTP timeouts block booking, or which three components share the exact same single VPS disk.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Inventory everything</span><span class="lz-d">List every provider, datastore, queue, and external API — including hidden ones (DNS, TLS, OAuth JWKS, object storage).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Tag Tier &amp; Criticality</span><span class="lz-d">Map each dependency to Tier 0/1/2 journeys from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Lesson 0.2</a> and classify as <code>HARD</code>, <code>SOFT</code>, or <code>ASYNC</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Audit SLO &amp; Shared Fate</span><span class="lz-d">Multiply hard deps per journey, check remaining self-budget, verify timeout chains, and flag SPOFs and shared-fate groups.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify by drill &amp; update</span><span class="lz-d">Prove every “soft” fallback actually works when cut (Chapter 11 chaos drills) and review the register every quarter.</span></div>
</div>

<p>Here is the operational Dependency Register for <strong>LabFlow</strong> (starting from a realistic student/startup 1-VPS baseline mirroring <code>cuongthai.com</code>, then showing the exact upgrade levers):</p>

<table>
<thead>
<tr><th>ID</th><th>Dependency</th><th>Type</th><th>Tier affected</th><th>Timeout budget</th><th>Fallback / Design around failure</th></tr>
</thead>
<tbody>
<tr><td><code>DEP-01</code></td><td>Cloudflare DNS &amp; Proxy</td><td><code>HARD</code></td><td>Tier 0, 1, 2</td><td>Edge layer (~100s 524 cap)</td><td>Keep direct-origin runbook / backup DNS-only subdomain for emergency bypass if edge proxy fails (lesson from Cloudflare 18/11/2025).</td></tr>
<tr><td><code>DEP-02</code></td><td>PostgreSQL Primary</td><td><code>HARD</code></td><td>Tier 0 (writes — strictly <code>HARD</code>); Tier 1 reads can degrade to snapshot</td><td>1,500 ms</td><td>Writes fail fast with <code>503 READ_ONLY_MODE</code>; reads fall back to Redis snapshot (only softens DB for the read journey, never for Tier 0 writes); upgrade to Managed Multi-AZ when 99.9% Tier 0 is committed.</td></tr>
<tr><td><code>DEP-03</code></td><td>Express + nginx Origin</td><td><code>HARD</code></td><td>Tier 0, 1, 2</td><td>Outer app handler</td><td>Build image off-host, pre-push startup check, post-deploy smoke-test, fast rollback; scale to 2 nodes behind LB to remove SPOF.</td></tr>
<tr><td><code>DEP-04</code></td><td>Redis (Cache &amp; Snapshot)</td><td><code>SOFT</code></td><td>Tier 0, 1</td><td>80 ms</td><td>Fail-open to PostgreSQL (with rate limit protection) so a Redis restart never returns <code>500</code> on room browsing.</td></tr>
<tr><td><code>DEP-05</code></td><td>Cloudflare R2 (Images/PDFs)</td><td><code>SOFT</code></td><td>Tier 1</td><td>1,500 ms</td><td>Zero egress cost (<a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>); if R2 slows down, hide room thumbnails and keep text schedules fully usable.</td></tr>
<tr><td><code>DEP-06</code></td><td>Email SMTP / API</td><td><code>ASYNC</code></td><td>Tier 0 (side effect)</td><td>0 ms (off HTTP path)</td><td>Write Outbox row + retry worker; display the booking QR code immediately in the browser so students never depend on inbox delivery.</td></tr>
<tr><td><code>DEP-07</code></td><td>3-Gateway AI LLM Chain</td><td><code>SOFT</code></td><td>Tier 2</td><td>12,000 ms (or stream)</td><td>Failover Gateway 1 → 2 → 3 + auth circuit breaker; if all 3 fail, hide AI assistant button via kill switch (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Lesson 3.5</a>).</td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Mirroring <code>cuongthai.com</code>’s real stack &amp; 10/10/2026 lesson:</strong> On <code>cuongthai.com</code> today, Next.js, Express, PostgreSQL, and Redis all run inside Docker Compose on <strong>one 6 GB VPS</strong> behind Cloudflare DNS/Proxy + R2 + the 3-gateway AI chain. That means <code>DEP-02</code>, <code>DEP-03</code>, and <code>DEP-04</code> sit in one <strong>shared-fate group</strong> (<code>single-vps-6gb</code>): a single VPS kernel reboot or disk-full event hits all three together. Equally important, external dependencies need <strong>environment isolation</strong>: on <strong>10/10/2026</strong>, a local dev/test run used real production R2 keys and email credentials, dropping 98 test files into the production bucket and sending real report emails that bounced from fake addresses. A good Dependency Register therefore records not just failover, but also mandatory <strong>sandbox/mock isolation</strong> for non-production environments.</p></div>

<h4>Demo 4 — Automated Dependency Register &amp; SLO Feasibility Auditor for LabFlow</h4>
<p>Run <code>chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs</code> to audit LabFlow’s default 1-VPS baseline, automatically compute every journey’s SLO ceiling and remaining self-budget, sum synchronous downstream timeouts, and flag SPOFs and shared-fate clusters:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs (audit loop excerpt)</span>
for (const j of journeys) {
  const hardDeps = dependencies.filter((d) =&gt; d.tiers.includes(j.id) &amp;&amp; d.criticality === 'HARD');
  const syncDeps = dependencies.filter((d) =&gt; d.tiers.includes(j.id) &amp;&amp; d.criticality !== 'ASYNC');
  const ceiling = hardDeps.reduce((acc, d) =&gt; acc * d.effectiveAvail, 1);
  const targetBudget = MONTH_MIN * (1 - j.sloPct / 100);
  const depDown = MONTH_MIN * (1 - ceiling);
  const selfBudget = targetBudget - depDown;
  const totalSyncTimeout = syncDeps.reduce((acc, d) =&gt; acc + d.timeoutMs, 0);
  const verdict =
    selfBudget &lt;= 0
      ? &#96;&#36;{selfBudget.toFixed(1)}p (VUOT TRAN!)&#96;
      : selfBudget &lt; targetBudget * 0.25
        ? &#96;+&#36;{selfBudget.toFixed(1)}p (CHAT)&#96;
        : &#96;+&#36;{selfBudget.toFixed(1)}p (OK)&#96;;
}</code></pre>

<pre><code class="language-bash">node chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs</code></pre>

<p>Measured output on the authoring machine (macOS arm64, Node 26.8.1 — deterministic audit):</p>

<div class="out">=== BANG PHU THUOC VAN HANH CUA LABFLOW (DEPENDENCY REGISTER) ===
Cau hinh: UPGRADE_PG_MULTIAZ=0 | MOVE_EMAIL_SYNC=0

Ma     | Phu thuoc                        | Loai  | Timeout | Nhom chung so phan | Phuong an du phong / ne
------------------------------------------------------------------------------------------------------------------------------
DEP-01 | Cloudflare DNS &amp; Proxy           | HARD  |     0ms | edge-cloudflare    | DNS-only bypass cho mien du phong neu can
DEP-02 | PostgreSQL 1 node (cung VPS)     | HARD  |  1500ms | single-vps-6gb     | Ghi: tra 503 READ_ONLY_MODE; Doc: chuyen Redis snapshot
DEP-03 | App Express + nginx (origin)     | HARD  |     0ms | single-vps-6gb     | Smoke-test + rollback nhanh
DEP-04 | Redis (Cache &amp; Snapshot)         | SOFT  |    80ms | single-vps-6gb     | Fail-open sang PostgreSQL (hoac bo qua cache)
DEP-05 | Cloudflare R2 (Anh/PDF tai lieu) | SOFT  |  1500ms | edge-cloudflare    | An anh minh hoa, giu nguyen thong tin lich phong
DEP-06 | Dich vu Email SMTP/API           | ASYNC |     0ms | third-party-email  | Outbox + Worker thu lai; hien ma QR ngay tren web
DEP-07 | Chuoi 3 cong AI LLM              | SOFT  | 12000ms | llm-multi-gw       | Chuyen cong 1-&gt;2-&gt;3 + cau dao 401/403; chet het thi tat nut AI

=== KIEM TOAN TRAN SLO &amp; NGAN SACH TIMEOUT THEO HANH TRINH ===
Hanh trinh                         | SLO    | Phu thuoc CUNG tren duong nong        | Tran (%) | Ngan sach tu lo | Tong Timeout
--------------------------------------------------------------------------------------------------------------------------------------
Tier 0: Dang nhap &amp; Dat phong      |  99.9% | DEP-01 x DEP-02 x DEP-03              |  99.890% | -4.3p (VUOT TRAN!) |       1580ms
Tier 1: Xem lich &amp; Danh sach phong |  99.5% | DEP-01 x DEP-03                       |  99.940% |       +190.1p (OK) |       1580ms
Tier 2: Tro ly AI &amp; Thong bao      |    99% | DEP-01 x DEP-03                       |  99.940% |       +406.1p (OK) |      12000ms

=== CANH BAO KIEM TOAN TU DONG (SPOF / SHARED FATE / TIMEOUT) ===
[CANH BAO SPOF] DEP-02 (PostgreSQL 1 node (cung VPS)) la phu thuoc CUNG cua Tier 0 nhung KHONG co du phong.
[CANH BAO SPOF] DEP-03 (App Express + nginx (origin)) la phu thuoc CUNG cua Tier 0 nhung KHONG co du phong.
[CANH BAO SHARED FATE] Nhom "edge-cloudflare" gom chung DEP-01, DEP-05 — 1 su co ha tang danh sap ca nhom.
[CANH BAO SHARED FATE] Nhom "single-vps-6gb" gom chung DEP-02, DEP-03, DEP-04 — 1 su co ha tang danh sap ca nhom.
Tong so canh bao phat hien: 4</div>

<p><strong>Operational decision &amp; trade-off (numbers first):</strong> Look at Tier 0 on the single 6 GB VPS: the hard dependency ceiling is <code>99.890%</code> — leaving <strong>-4.3 minutes</strong> against a 99.9% SLO and flagging 4 SPOF/Shared-Fate warnings. Notice why the <code>SHARED FATE</code> warning sits right beside <code>99.890%</code>: Demo 4 multiplies <code>DEP-01 × DEP-02 × DEP-03</code> as if they were independent, so <code>99.890%</code> is only an <strong>optimistic upper bound</strong> — same-host failure coupling (e.g., an app OOM or full disk on <code>single-vps-6gb</code> knocking out PostgreSQL and the Redis snapshot together) means real-world reliability can be even lower. Also note that serving reads from a Redis snapshot only makes <code>DEP-02</code> behave as a soft dependency for the <em>read</em> journey (Tier 1); for Tier 0 booking writes it stays strictly <code>HARD</code>, matching Demo 4’s register. You now face an honest, data-backed choice rather than wishful thinking:</p>
<ul>
<li><strong>Option 1 (Stay lean on 1 VPS, early stage / student budget):</strong> Keep cost low (~$24/month), lower your honest Tier 0 SLO to <strong>99.8%</strong> (86.4 min/month, giving ~39 minutes of self-budget), keep strict off-host builds + smoke-test + daily off-host backups, and accept that a VPS reboot causes a brief outage. Keep in mind that on a single VPS (<code>single-vps-6gb</code>), Redis-backed read-only mode only protects against a standalone PostgreSQL process failure — it is useless if the whole VPS crashes, runs out of disk, or hits OOM; surviving a full VPS outage requires moving snapshots off-host, adding a read replica, or using edge cache (<code>stale-if-error</code>).</li>
<li><strong>Option 2 (Commit to 99.9% Tier 0 for production/revenue):</strong> Run <code>UPGRADE_PG_MULTIAZ=1</code> in Demo 4 — moving to 2 app nodes + Managed Multi-AZ PostgreSQL lifts the Tier 0 ceiling to <code>99.960%</code>, restores <strong>+25.9 minutes</strong> of self-budget, and cuts audit warnings from 4 down to 1 (only <code>edge-cloudflare</code> shared fate remains). <em>Why does Demo 4 use <code>99.99%</code> for Cloudflare here while Demo 1’s Architecture 1 used <code>99.95%</code>?</em> Demo 1’s Architecture 1 intentionally set every dependency to a conservative <code>99.95%</code> to stress-test a 4-hop chain, whereas Demo 4 (like Demo 1’s Architecture 3) models Cloudflare <code>DEP-01</code> at an illustrative <code>99.99%</code> so <code>99.99% × 99.98% × 99.99% = 99.960%</code> — if your observed edge availability is closer to <code>99.95%</code>, substitute it into Demo 4 and the Tier 0 ceiling drops to <code>99.920%</code>. The trade-off: higher monthly infrastructure spend (which you will model in Chapter 2) and multi-node operational discipline.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — writing a Dependency Register once in a slide deck and letting it rot.</strong> Three months later, a developer installs a third-party fraud-check or notification SDK directly inside <code>POST /api/bookings</code> without telling Ops. Nobody updates the register — until that SaaS goes down on registration morning and drops Tier 0’s ceiling below 99.7%. Keep the Dependency Register as code/YAML inside the Git repo and require an automated or PR-checklist review whenever a new outbound host or SDK is added.</p></div>

<h3>How companies do this in production</h3>
<ul>
<li><strong>Dependency Register as code in Git:</strong> Platform/SRE teams maintain a structured manifest (<code>dependencies.yaml</code> or a service catalog like <strong>Backstage</strong> — an open-source developer portal that catalogs services, owners, and dependencies) per service listing criticality (<code>HARD</code>/<code>SOFT</code>/<code>ASYNC</code>), timeout budget, fallback, owner, and provider SLA link. Adding a new outbound domain to production egress rules or PRs requires updating this manifest.</li>
<li><strong>Provider SLA vs. Internal SLO discipline:</strong> Companies never set an external customer SLA tighter than their internal SLO, and never set an internal SLO tighter than their hard-dependency ceiling. Before committing to a new enterprise customer SLA, SRE runs a feasibility review (and you will study formal incident-time SLA handling further in <a href="/courses/incident-response">Incident Response</a>).</li>
<li><strong>Mandatory non-production sandboxes:</strong> Every external dependency (object storage, email, SMS, payment gateway, LLM) is forced behind an environment guard so dev/staging/CI never hit production buckets or real customer inboxes — preventing repeats of the 10/10/2026 incident on <code>cuongthai.com</code>.</li>
<li><strong>Out-of-band survival tools:</strong> Status pages, incident chat/paging, runbooks, and emergency DNS credentials are intentionally hosted on a <em>different</em> provider/failure domain than the main production stack so a Cloudflare or AWS single-region outage does not lock engineers out of their own recovery tools (the Meta 04/10/2021 and Cloudflare 18/11/2025 lesson; see <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Lesson 6.3</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Lesson 12.3</a>).</li>
<li><strong>Proving “soft” dependencies regularly:</strong> A soft dependency is considered <em>unproven</em> until a game day or chaos test (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">Lesson 11.3</a>) blocks or slows its port in staging/production and confirms Tier 0 SLI stays green.</li>
</ul>

<h3>🧯 If it breaks during peak hours</h3>
<p><strong>Scenario — 08:10 AM on LabFlow registration day:</strong> Students flood <code>GET /api/rooms</code> and <code>POST /api/bookings</code>. Suddenly p99 latency shoots past 8 seconds, worker slots saturate, and 502/503 errors climb. Logs show two things at once: (a) someone accidentally left a synchronous call to the third-party SMTP email service on the booking route and SMTP is hanging for 12 seconds per call; (b) primary PostgreSQL connection pool is flashing timeouts under the backed-up load. Execute in strict order:</p>
<ol>
<li><strong>Cut the hanging soft/async dependency immediately (0–2 min):</strong> Flip the kill switch / feature flag (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Lesson 3.5</a>) or push a hotfix config to disable synchronous SMTP email on <code>POST /api/bookings</code> and fall back to displaying the booking QR code on screen while writing an Outbox row for later delivery. Watch worker slots free up immediately.</li>
<li><strong>Verify timeout budgets &amp; bulkhead saturation (2–4 min):</strong> Check active outbound sockets and upstream response times at nginx/app. Ensure no other soft dependency (AI widget, R2 thumbnails) is holding workers past its 120–1,500 ms budget; trip its kill switch if latency is spiking.</li>
<li><strong>Protect primary DB by enabling Read-Only Mode if DB stays unhealthy (4–7 min):</strong> If PostgreSQL primary is still failing writes or undergoing failover, switch public read endpoints (<code>GET /api/rooms</code>, schedule pages) to serve warm Redis snapshots (<code>X-System-Mode: read-only</code>) and fail writes cleanly with <code>503 READ_ONLY_MODE</code> + <code>Retry-After: 30</code> so users stop hammering F5 and database connections can recover (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Lesson 3.4</a>).</li>
<li><strong>Communicate via out-of-band status channel (5–10 min):</strong> Post an honest notice (“Room schedules are viewable in read-only mode; booking writes pause for ~5 minutes while database recovers; existing bookings are safe”) on a channel that does not depend on the downed LabFlow server.</li>
<li><strong>Restore writes gradually &amp; record the audit action (after recovery):</strong> Once PostgreSQL health and replication lag stabilize, exit Read-Only Mode, let the Outbox worker drain pending emails with rate limiting (avoiding a thundering herd on SMTP), and add an automated Dependency Register check to CI so SMTP can never slip back onto the synchronous Tier 0 path.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>[Intern / Fresher] “Our cloud provider promises 99.9% SLA. Can we promise 99.9% SLA to our own customers?”</strong>
  <ul>
  <li><em>Strong sample answer:</em> No. First, our stack has multiple serial dependencies (DNS, proxy, app, database), and multiplying 99.9% components immediately drops our ceiling below 99.9%, leaving negative budget for our own code bugs and deploys. Second, a provider’s SLA only gives a small monthly service credit — it does not prevent downtime or cover business losses. To offer 99.9% safely, we need an internal SLO with room for our own errors and hard dependencies closer to 99.99%, or redundancy/degradation around weaker ones.</li>
  <li><em>Follow-up “Why?” question:</em> “If the provider breaks their 99.9% SLA and pays us a 25% credit, why isn’t that enough?” (Answer: 25% of an illustrative $24 VPS or $180 DB invoice — as in Demo 1 — is pocket change compared to lost sales, broken customer trust, and engineering hours during peak traffic, plus credits require filing claims within vendor deadlines and exclude many partial failures.)</li>
  <li><em>Common mistake:</em> Saying “Yes, as long as we pick AWS/Cloudflare because they rarely go down,” without doing the serial multiplication or separating SLA credits from engineering availability.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 years] “How do you tell a hard dependency from a soft dependency — and how can a soft dependency accidentally take down your whole service?”</strong>
  <ul>
  <li><em>Strong sample answer:</em> A hard dependency is required to fulfill the core user goal truthfully (e.g., PostgreSQL primary for creating a booking). A soft dependency adds optional value (e.g., AI recommendations or Redis cache) and the core request can still return a degraded <code>200</code> without it. A soft dependency turns into a hard outage during a <em>grey failure</em> (hanging instead of failing fast) when the caller lacks a strict timeout and a concurrency bulkhead: slow calls pile up until all worker threads/connections are exhausted.</li>
  <li><em>Follow-up “Why?” question:</em> “Why isn’t a <code>try/catch</code> with a 30-second timeout enough?” (Answer: Under open-model traffic, the time to exhaust all worker slots is <code>time_to_saturate = slots ÷ arrival_RPS</code> — by Little’s Law, concurrency demand is <code>L = RPS × hang_time</code>. In Demo 2’s setup of 6 slots at ~29 req/s, all slots saturate in <code>6 ÷ 29 ≈ 0.2 s</code>; in a real system it depends on your actual slot count and RPS, so if <code>RPS × 30 s</code> exceeds your slots, core requests fail with 503 or client timeout long before the 30-second catch fires.)</li>
  <li><em>Common mistake:</em> Answering “Redis is always soft and the database is always hard” without tying it to the specific user journey (for example, PostgreSQL can be degraded to a Redis snapshot on a read-only catalog route, while Redis might be hard if you store non-recoverable auth state only in Redis).</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 years] “Design a timeout and failover strategy for an API that sits behind Cloudflare and calls two external gateways plus PostgreSQL.”</strong>
  <ul>
  <li><em>Strong sample answer:</em> First set an end-to-end timeout budget strictly beneath Cloudflare’s ~100s 524 limit and the user’s patience — e.g., nginx 8s, Express overall budget 6s, PostgreSQL query 1.5s, each external gateway attempt 1.5s with at most one failover attempt so worst-case latency stays under 5s, propagating remaining time via <code>AbortSignal.any</code>. Add a circuit breaker per gateway that opens on <code>5xx</code>/timeouts and auth failures (<code>401</code>/<code>403</code>) with periodic half-open probes, while never tripping on user <code>400</code>/<code>422</code> errors and handling <code>429</code> with per-turn failover plus <code>Retry-After</code> backoff rather than a global trip. For long AI workloads that exceed synchronous budgets, switch to streaming or async queues.</li>
  <li><em>Follow-up “Why?” question:</em> “What happens if your inner timeout is longer than nginx’s timeout?” (Answer: nginx cuts the connection and returns <code>504</code>, the user retries, while Express keeps running the abandoned “zombie” request and holds DB locks/connections — amplifying load during an incident.)</li>
  <li><em>Common mistake:</em> Putting 5 retries with exponential backoff on a synchronous HTTP dependency, making worst-case latency 30+ seconds and triggering cascading timeouts at the edge.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ years] “How do you design a system whose SLO is higher than one of its underlying providers’ SLAs — and what hidden dependencies bite teams at scale?”</strong>
  <ul>
  <li><em>Strong sample answer:</em> You cannot beat a serial hard dependency without breaking the serial chain: either (1) move it off the critical path (async Outbox/queue), (2) cache/degrade locally (local JWKS verification, Redis read-only snapshots, edge <code>stale-while-revalidate</code> — serving a slightly stale cached copy immediately while refreshing it in the background), or (3) add independent parallel providers (multi-gateway LLM failover, Multi-AZ/Multi-Region) while carefully eliminating <em>Shared Fate</em> (same DNS, same control plane, same bad config rollout). At scale, hidden transitive dependencies (like AWS <code>us-east-1</code> DynamoDB DNS affecting EC2/NLB/Lambda in Oct 2025) and circular recovery dependencies (like Meta’s internal tools relying on the broken backbone in Oct 2021) cause the longest outages — so recovery tools, status pages, and out-of-band access must live in an independent failure domain.</li>
  <li><em>Follow-up “Why?” question:</em> “Why can multi-region active-active still fail simultaneously?” (Answer: Shared control plane, global config/feature-file push like Cloudflare 11/2025, global DNS, or a shared database migration hitting both regions at once.)</li>
  <li><em>Common mistake:</em> Suggesting “just run Multi-Cloud active-active everywhere” without weighing massive cost, data-consistency complexity, and shared-fate control planes — when decoupling soft deps and adding Read-Only Mode solves 90% of the real pain for a fraction of the cost.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Stress-test SLA credits &amp; 99.95% feasibility (Demo 1):</strong> Run <code>TARGET_SLO=99.95 OUTAGE_MIN=180 PEAK_LOSS_PER_MIN=40 node chay/vhl-1-4-phu-thuoc/01-sla-boi-hoan-va-tran-slo.mjs</code>. Observe how total business loss jumps to <code>$7200.00</code> while the $24 VPS credit stays <code>$2.40</code> (<code>0.03%</code> covered), and notice Architecture 3 drops from <code>KHA THI</code> to <code>CHAT (&lt;30% tu lo)</code> with only <code>4.32 phut</code> left for your own code.</li>
<li><strong>Break the timeout budget rule on purpose (Demo 2):</strong> Run <code>SOFT_TIMEOUT_MS=800 node chay/vhl-1-4-phu-thuoc/02-phu-thuoc-mem-thanh-cung.mjs</code> (making the downstream soft timeout <code>800 ms</code>, strictly larger than the client’s <code>600 ms</code> patience). Compare Wave B’s SLI and p95 against the default <code>120 ms</code> run — explain why even a bulkhead cannot save requests when inner timeout exceeds outer timeout.</li>
<li><strong>Turn off Read-Only Mode during a DB outage (Demo 3):</strong> Make sure <code>cong-cu/redis-tam.mjs</code> from Lesson 0.1 is in place, then run <code>DISABLE_READ_ONLY=1 node chay/vhl-1-4-phu-thuoc/03-du-phong-cau-dao-va-chi-doc.mjs</code>. Verify that in Phase 2, <code>GET /api/rooms</code> flips from <code>200 (redis-snapshot)</code> to <code>503 (PRIMARY_DB_UNAVAILABLE)</code> while Part A’s 3-gateway AI failover still delivers five consecutive <code>HTTP 200</code> responses.</li>
<li><strong>Simulate an upgrade vs. a bad PR on LabFlow’s Dependency Register (Demo 4):</strong> First run <code>UPGRADE_PG_MULTIAZ=1 node chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs</code> to see Tier 0’s self-budget jump from <code>-4.3p (VUOT TRAN!)</code> to <code>+25.9p (OK)</code> and audit warnings drop from <code>4</code> to <code>1</code>. Next run <code>MOVE_EMAIL_SYNC=1 node chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs</code> to see how one synchronous email call drags Tier 0’s ceiling down to <code>99.690%</code> (<code>-90.6p</code>) and bumps downstream timeout from <code>1580ms</code> to <code>9580ms</code>.</li>
</ol>
<p><strong>Done when:</strong> You have run all four experiments locally, observed Wave B in Practice 2 drop from <code>100.0%</code> SLI / <code>~124ms</code> p95 down to <code>~80.0%</code> SLI / <code>~603ms</code> p95 when <code>SOFT_TIMEOUT_MS=800</code>, verified <code>GET /api/rooms -&gt; 503</code> in Practice 3, and confirmed <code>+25.9p (OK)</code> vs. <code>-90.6p (VUOT TRAN!)</code> in Practice 4.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SLA (Service Level Agreement)</span><span class="v">A legal contract with a provider defining uptime targets, narrow measurement rules, exclusions, and service credit refunds — not an engineering guarantee.</span></div>
<div class="kv"><span class="k">Service Credit</span><span class="v">A percentage discount applied to a future invoice when a provider breaches its SLA; rarely covers even a tiny fraction of real business outage losses.</span></div>
<div class="kv"><span class="k">Hard Dependency</span><span class="v">A component whose failure makes it impossible for a user journey to succeed truthfully right now; directly multiplies your SLO ceiling downward.</span></div>
<div class="kv"><span class="k">Soft Dependency</span><span class="v">An optional enhancement that can be skipped or degraded without failing the core user journey — only truly soft when guarded by timeout, bulkhead, and fallback.</span></div>
<div class="kv"><span class="k">Grey Failure</span><span class="v">A sneaky failure where a dependency stays reachable but hangs or slows dramatically, exhausting caller worker pools faster than a clean 500 error.</span></div>
<div class="kv"><span class="k">Transitive &amp; Circular Dependency</span><span class="v">Hidden dependencies two hops away (like DynamoDB DNS behind EC2) or recovery tools depending on the exact broken system they must fix (Meta 2021).</span></div>
<div class="kv"><span class="k">Timeout Budget</span><span class="v">Allocating strict time caps down a call chain so inner timeouts plus retries stay strictly shorter than the outer proxy or user patience limit.</span></div>
<div class="kv"><span class="k">Read-Only Mode</span><span class="v">A deliberate degraded state that serves warm cached or replicated reads while rejecting writes fast with 503 + Retry-After when the primary writer is down.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A provider’s SLA is a commercial refund formula paid in small next-month service credits with strict exclusions — it never restores lost uptime or revenue.</li>
<li>Always compute your <strong>remaining self-budget</strong> (<code>Budget_target − Budget_hard_deps</code>): four 99.95% hard dependencies in series leave negative minutes against a 99.9% SLO before your own code even runs.</li>
<li>A soft dependency without a tight timeout, concurrency bulkhead, and verified fallback silently turns into a hard dependency during a grey failure (proven live: <code>16.7%</code> vs. <code>100.0%</code> SLI).</li>
<li>Design around provider outages with four levers: strict end-to-end timeout budgets (well below Cloudflare’s ~100s <code>524</code> cap), multi-provider failover with smart auth/5xx circuit breakers, honest Redis-backed read-only mode, and async queues for side effects.</li>
<li>Watch for hidden transitive dependencies (AWS <code>us-east-1</code> Oct 2025) and circular recovery dependencies (Meta Oct 2021; Cloudflare Nov 2025 status page) by keeping out-of-band tools on an independent failure domain.</li>
<li>Maintain LabFlow’s Dependency Register as auditable code in Git — so every single-VPS SPOF, shared-fate cluster, and accidental synchronous third-party call shows up before registration day.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Service Level Objectives</span><span class="lc-sub">The foundational chapter defining the boundary between SLI, SLO, and SLA and why internal targets must leave margin inside external promises.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Implementing SLOs</span><span class="lc-sub">Practical guidance on modeling dependency chains, allocating error budgets across components, and checking SLO feasibility before committing.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Official guidance on fault isolation, designing around dependency failures, graceful degradation, and Multi-AZ architecture.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Deep engineering essays from AWS principal engineers on timeouts, retries with jitter, avoiding circular dependencies, and separating data plane from control plane.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🌩️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Official Postmortem — 18 November 2025 Outage</span><span class="lc-sub">Official postmortem detailing the Bot Management feature file exceeding the 200-feature FL2 proxy limit and lessons on status-page independence.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/101925/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">AWS Official Summary — us-east-1 DynamoDB DNS Event (Oct 2025)</span><span class="lc-sub">Official summary of the DNS Enactor race condition that emptied DynamoDB DNS and cascaded transitively into EC2, NLB, Lambda, ECS/EKS, and STS.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details About the October 4, 2021 Outage</span><span class="lc-sub">Official analysis of the 6-hour outage illustrating the danger of circular dependencies when recovery tools rely on the exact broken network.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · SLA nhà cung cấp, Phép tính phụ thuộc &amp; Thiết kế né sự cố</span>
<h2>SLO của mình và SLA của nhà cung cấp: phép tính phụ thuộc và cách giữ hệ thống sống khi nhà cung cấp chết</h2>
<p class="lead">Bạn có thể viết mã Express sạch bóng, vượt qua mọi bài kiểm thử đơn vị (unit test), rồi vẫn cháy sạch SLO cả tháng chỉ vì Cloudflare bật lỗi 5xx, máy chủ VPS đột ngột khởi động lại, hay cổng gửi email bên thứ ba treo im 15 giây. SLA của nhà cung cấp chỉ là công thức bồi hoàn pháp lý — tuyệt đối không phải lá chắn kỹ thuật. Trong bài này, bạn sẽ đọc đúng điều Cloudflare, AWS và nhà cung cấp VPS thật sự hứa và bồi hoàn, tự tính lượng ngân sách lỗi còn lại cho mã của mình sau khi trừ các phụ thuộc cứng, chứng minh trên máy chủ thật cách một phụ thuộc mềm bị treo biến thành kẻ giết API lõi, chạy thật chuỗi dự phòng 3 cổng AI có cầu dao cùng chế độ chỉ đọc từ Redis 8.2.2, rồi lập và kiểm toán Bảng phụ thuộc vận hành của LabFlow.</p>

<p>Qua <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a>, bạn đã chọn đúng số 9 cho LabFlow, đo SLI tại chỗ người dùng đứng và biến ngân sách lỗi thành cổng quyết định phát hành. Giờ là bài chốt lý thuyết Chương 1 trước khi vào <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">Lab Chương 1</a>: <strong>hệ thống của bạn không tự lơ lửng giữa không trung</strong>. Nó đứng chồng lên DNS, CDN, máy chủ VPS, CSDL quản lý (managed database), kho đối tượng (object storage), cổng email và cổng AI của các công ty khác. Nếu bạn hứa với người dùng độ sẵn sàng 99,9% mà chưa làm phép tính phụ thuộc với hạ tầng bên dưới, bạn đang ký một tấm séc không có tiền bảo chứng.</p>

<h3>1. SLA của Cloudflare, AWS, nhà cung cấp VPS thật sự hứa gì và bồi hoàn gì</h3>

<p>Hãy hình dung bạn mở một quán kem đông khách trên mặt bằng đi thuê. Công ty điện lực ghi trong hợp đồng: “cam kết cung cấp điện 99,9% thời gian”. Chiều Chủ nhật nắng đỉnh điểm, trạm biến áp hỏng hai tiếng. Toàn bộ tủ kem tan chảy, khách bỏ sang quán bên cạnh, bạn mất hàng chục triệu đồng doanh thu và uy tín. Cuối tháng, điện lực giữ đúng SLA: trừ cho bạn 20.000 đồng tiền điện tháng sau. Hợp đồng được thực thi đúng từng chữ — còn quán kem của bạn tự gánh toàn bộ thiệt hại. <strong>SLA (Service Level Agreement — Thoả thuận mức dịch vụ) của cloud và VPS vận hành y hệt như vậy.</strong></p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design — 1.4 SLO, ngân sách lỗi và thiết kế cho hỏng hóc</a>: bạn đã biết công thức nhân nối tiếp (<code>A1 × A2 × … × An</code>), dự phòng song song và lý do <em>Shared Fate</em> (cùng chung số phận) đập vỡ công thức song song trên giấy. Ở bài này ta bước hẳn sang vận hành thực tế: giải phẫu điều khoản SLA của các nhà cung cấp lớn, tính <em>ngân sách tự lo còn lại</em> cho mã và deploy của chính đội bạn, chạy thực nghiệm hỏng xám + dự phòng + chế độ chỉ đọc thật, và dựng Bảng phụ thuộc kiểm toán được cho LabFlow.</p></div>

<p>Trước khi tin vào dòng quảng cáo “Uptime lên tới 99,99%!” ngoài trang chủ nhà cung cấp, hãy nhìn thẳng vào 4 lớp khoảng cách giữa SLA trên hợp đồng của họ và SLO người dùng của bạn cảm nhận:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Gói cước &amp; điều kiện kiến trúc</span><span class="lz-v">Rất nhiều gói miễn phí hoặc gói nhỏ <strong>không hề có</strong> SLA bồi hoàn tài chính (ví dụ: ở Cloudflare, gói Free/Pro không có SLA tài chính; gói Business và Enterprise có SLA uptime kèm tín dụng dịch vụ, với mức và điều kiện khác nhau — luôn đối chiếu trang SLA chính thức hiện hành của nhà cung cấp trước khi trích dẫn hoặc ký hợp đồng). Trên các cloud lớn như AWS, việc chạy một máy đơn hay CSDL một vùng (Single-AZ) thường có SLA thấp hơn hoặc bị loại trừ khỏi mức cam kết cao nếu bạn không triển khai đa vùng khả dụng (Multi-AZ).</span></div>
<div class="lz-layer"><span class="lz-k">2. Định nghĩa “hỏng” rất hẹp</span><span class="lz-v">Cửa sổ tính uptime và định nghĩa “downtime” khác nhau theo từng hãng (có hãng tính theo chu kỳ tháng với các ô 1 phút hoặc 5 phút liên tiếp, có hãng chỉ tính khi tỉ lệ lỗi vượt ngưỡng hay máy chủ mất kết nối hoàn toàn — cần đọc kỹ trong SLA từng hãng). Cảnh API vẫn trả HTTP 200 nhưng độ trễ p99 vọt lên 4 giây, hay bảng điều khiển (control plane) đứng hình không tạo được máy mới, thường <em>không</em> chạm ngưỡng vi phạm SLA — dù SLO độ trễ của người dùng bạn đã cháy rực.</span></div>
<div class="lz-layer"><span class="lz-k">3. Điều khoản loại trừ dày đặc</span><span class="lz-v">Cửa sổ bảo trì định kỳ, tính năng thử nghiệm (beta/preview), cấu hình sai từ phía khách hàng, sự kiện DDoS ngoài phạm vi hoặc bất khả kháng thường bị loại khỏi phép tính SLA.</span></div>
<div class="lz-layer"><span class="lz-k">4. Bồi hoàn bằng tín dụng dịch vụ, không đền thiệt hại kinh doanh</span><span class="lz-v">Tiền đền gần như luôn là <strong>Service Credit (tín dụng dịch vụ)</strong> — giảm một tỉ lệ phần trăm trên hoá đơn <em>tháng sau</em> của riêng thành phần bị hỏng, trần tối đa bằng phí tháng đó. Quy trình và thời hạn nộp đơn yêu cầu (claim) kèm bằng chứng log cũng khác nhau theo từng hãng — cần đọc trực tiếp trong SLA của hãng (thường chỉ kéo dài vài tuần đến vài tháng sau sự cố). Không nhà cung cấp nào đền tiền mất đơn flash sale, mất khách hay công kỹ sư thức đêm trực sự cố.</span></div>
</div>

<p>So sánh ba nhóm nhà cung cấp bạn gặp ngay trên <code>cuongthai.com</code>, đồ án SWP391 và khi đi OJT (<strong>luôn đối chiếu trực tiếp trang SLA chính thức của từng hãng trước khi trích dẫn con số hoặc ký hợp đồng</strong>, vì điều kiện gói, cửa sổ tính uptime và khung tín dụng có thể thay đổi theo thời điểm):</p>

<table>
<thead>
<tr><th>Nhóm nhà cung cấp</th><th>SLA thường cam kết gì</th><th>Thứ SLA KHÔNG gánh hộ bạn</th><th>Thực tế bồi hoàn</th></tr>
</thead>
<tbody>
<tr><td><strong>Cloudflare</strong> (DNS, Proxy, R2)</td><td>Gói Free/Pro không có SLA tài chính; gói Business và Enterprise có SLA uptime kèm tín dụng dịch vụ, với mức và điều kiện khác nhau (đối chiếu trực tiếp trang SLA chính thức của Cloudflare trước khi trích dẫn).</td><td>Lỗi 5xx từ máy chủ gốc (origin), request chạy quá trần proxy của Cloudflare (lỗi <code>524</code> sau ~100–125 giây trên <code>cuongthai.com</code>), luật WAF/cache cấu hình nhầm.</td><td>Tín dụng trên gói Business/Enterprise đủ điều kiện chỉ trừ vào hoá đơn sau; còn khi proxy biên có lỗi toàn cầu, mọi website đi qua nó đều ăn trọn downtime vào SLO của chính mình.</td></tr>
<tr><td><strong>AWS</strong> (EC2, RDS, S3, DynamoDB…)</td><td>Mỗi dịch vụ có trang SLA riêng (xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-0-6-ban-do-cloud">Cloud Fundamentals 0.6</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">6.2 RDS Multi-AZ</a>); mức cam kết cao thường yêu cầu chạy Multi-AZ.</td><td>Hỏng một vùng khi bạn cố tình chạy Single-AZ; hiệu ứng domino trong mã app khi một dịch vụ AWS chậm; lỗi cấu hình/phân quyền do bạn làm.</td><td>Tín dụng dịch vụ theo bậc chỉ tính trên phí của riêng tài nguyên AWS bị hỏng — phải tự gửi ticket claim, không bồi thường doanh thu bị mất.</td></tr>
<tr><td><strong>Nhà cung cấp VPS</strong> (1 máy ảo)</td><td>Thường chỉ hứa tính sẵn sàng của mạng trung tâm dữ liệu và nguồn điện (trên giấy hay ghi 99,9%–99,99% tuỳ hãng).</td><td>Treo nhân hệ điều hành (kernel panic), đầy đĩa, hết RAM bị giết (<code>Exited 137</code>), Docker treo hay deploy lỗi trên máy bạn.</td><td>Trần bồi hoàn nằm trong phí thuê VPS 10–30 USD/tháng — lấy lại 2,40 USD sau 90 phút sập web không cứu được người dùng nào.</td></tr>
</tbody>
</table>

<p>Hai sự cố công khai có postmortem chính thức dưới đây là lời nhắc thẳng thắn nhất rằng ngay cả nhà cung cấp hàng đầu thế giới cũng có lúc sập hàng giờ:</p>
<ul>
<li><strong>Cloudflare (18/11/2025)</strong> — Theo blog postmortem chính thức của Cloudflare, việc đổi quyền truy cập CSDL ClickHouse lúc 11:05 UTC khiến truy vấn sinh tệp “feature file” của Bot Management trả ra dòng trùng, làm tệp phình gần gấp đôi, lan khắp mạng và vượt giới hạn cấp phát trước 200 feature trong proxy lõi FL2 viết bằng Rust (lỗi <code>unwrap()</code> không xử lý). Lưu lượng lõi báo lỗi <code>5xx</code> từ 11:20 UTC tới ~14:30 UTC (phục hồi toàn bộ lúc 17:06 UTC), và trùng hợp là trang trạng thái (status page) cũng hỏng. Bất kỳ dịch vụ nào đứng cứng sau Cloudflare đều bị đốt hàng giờ SLO ngay trong buổi chiều đó.</li>
<li><strong>AWS <code>us-east-1</code> (19–20/10/2025)</strong> — Theo trang tóm tắt sự cố chính thức của AWS, một điều kiện đua (race condition) tiềm ẩn giữa hai tiến trình tự động “DNS Enactor” làm rỗng bản ghi DNS của <code>dynamodb.us-east-1.amazonaws.com</code> từ 23:48 PDT (DNS hồi phục 02:25 PDT). Vì chính các dịch vụ khác của AWS cũng phụ thuộc DynamoDB, sự cố lan dây chuyền sang EC2 (tắc DropletWorkflow Manager), Network Load Balancer, Lambda, ECS/EKS/Fargate và STS tới tận 14:20 PDT ngày 20/10. Nhiều đội kỹ thuật tưởng mình “không dùng DynamoDB” vẫn chết lây qua <strong>phụ thuộc bắc cầu</strong>.</li>
</ul>

<h4>Phép tính ngân sách phụ thuộc: sau khi trừ nhà cung cấp, mã của BẠN còn mấy phút?</h4>
<p>Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a> bạn đã nhân xác suất nối tiếp: <code>A_deps = A_1 × A_2 × … × A_n</code>. Ở góc vận hành, câu hỏi sắc hơn nhiều là: <strong>sau khi trừ đi số phút mà các phụ thuộc cứng dự kiến sẽ ngốn mất, đội kỹ sư của bạn còn lại bao nhiêu phút ngân sách lỗi cho bug, migration và deploy của chính mình?</strong></p>

<pre><code class="language-text">Budget_target   = 43.200 phút × (1 - SLO_mục_tiêu)
Budget_deps     = 43.200 phút × (1 - A_1 × A_2 × … × A_n)
Budget_self     = Budget_target - Budget_deps</code></pre>

<p>Phép trừ gọn lỏn này giải thích <strong>Quy tắc thêm một số 9 (Rule of the Extra Nine)</strong> của Google SRE: muốn hệ thống của bạn giữ vững <code>99,9%</code> mà vẫn còn đất thở cho những lần phát hành, mỗi phụ thuộc cứng trên đường nóng cần bền gần mức <code>99,99%</code> (hơn hẳn một bậc) — hoặc bạn phải thiết kế tách nó ra để lúc nó chết, yêu cầu của người dùng vẫn sống.</p>

<h4>Demo 1 — Tính thực tế bồi hoàn SLA so với thiệt hại thật, và ngân sách còn lại cho mã của bạn</h4>
<p>Chạy tệp <code>chay/vhl-1-4-phu-thuoc/01-sla-boi-hoan-va-tran-slo.mjs</code> trên Node 22+ (không cần cài gói ngoài). Các mức giá thuê tháng, khung phần trăm tín dụng và mức thiệt hại mỗi phút ở Phần A đều là <em>giả định minh hoạ</em> ghi rõ để bạn tự thay bằng biến môi trường cho hệ thống thật của mình:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-1-4-phu-thuoc/01-sla-boi-hoan-va-tran-slo.mjs</span>
<span class="tok-comment">// So sanh tien boi hoan SLA minh hoa voi thiet hai that,</span>
<span class="tok-comment">// va tinh so phut ngan sach loi con lai cho ma &amp; deploy cua chinh ban.</span>

const MONTH_MIN = 30 * 24 * 60; <span class="tok-comment">// 43.200 phut (30 ngay)</span>

const TARGET_SLO = Number(process.env.TARGET_SLO ?? 99.9);
const OUTAGE_MIN = Number(process.env.OUTAGE_MIN ?? 90);
const PEAK_LOSS_PER_MIN = Number(process.env.PEAK_LOSS_PER_MIN ?? 25); <span class="tok-comment">// USD/phut gia dinh gio cao diem</span>

<span class="tok-comment">// Khung tin dung SLA minh hoa dien hinh (luon kiem tra trang phap ly cua tung nha cung cap):</span>
function calcServiceCreditPct(availPct, hasFinancialSla) {
  if (!hasFinancialSla) return 0;
  if (availPct &lt; 95.0) return 100;
  if (availPct &lt; 99.0) return 25;
  if (availPct &lt; 99.9) return 10;
  return 0;
}

function fmtMin(m) {
  const sign = m &lt; 0 ? '-' : '';
  const abs = Math.abs(m);
  if (abs &gt;= 60) return &#96;&#36;{sign}&#36;{abs.toFixed(1)} phut (&#36;{(abs / 60).toFixed(2)} gio)&#96;;
  return &#96;&#36;{sign}&#36;{abs.toFixed(2)} phut&#96;;
}

<span class="tok-comment">// Phan A so sanh 4 nha cung cap minh hoa trong 1 su co OUTAGE_MIN phut;</span>
<span class="tok-comment">// Phan B tru tong thoi gian hong cua phu thuoc cung khoi ngan sach 30 ngay cua TARGET_SLO.</span>
const targetBudgetMin = MONTH_MIN * (1 - TARGET_SLO / 100);
for (const arch of architectures) {
  const combined = arch.deps.reduce((acc, d) =&gt; acc * d.a, 1);
  const depDownMin = MONTH_MIN * (1 - combined);
  const selfBudgetMin = targetBudgetMin - depDownMin;
  <span class="tok-comment">// Neu selfBudgetMin &lt;= 0 thi muc tieu SLO la bat kha thi neu khong doi kien truc.</span>
}</code></pre>

<pre><code class="language-bash">node chay/vhl-1-4-phu-thuoc/01-sla-boi-hoan-va-tran-slo.mjs</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node 26.8.1 — phép tính tất định, máy bạn ra đúng từng con số với giá trị mặc định):</p>

<div class="out">=== PHAN A: BOI HOAN SLA NHA CUNG CAP vs THIET HAI THAT (GIA DINH MINH HOA) ===
Gia dinh su co: sap 90 phut giua gio cao diem | Thiet hai kinh doanh uoc tinh: $25/phut
Do san sang thang thuc te cua nha cung cap: 99.792% | Tong thiet hai cua ban: $2250.00

Nha cung cap (minh hoa)    | Phi/thang | % Credit | Tien credit | Bu duoc % thiet hai | Luu y hop dong
----------------------------------------------------------------------------------------------------------------------
Cloudflare (goi Free/Pro)  | $      20 |       0% | $      0.00 |               0.00% | Khong co SLA boi hoan tien/tin dung
VPS 6 GB RAM (1 may)       | $      24 |      10% | $      2.40 |               0.11% | Thuong gioi han boi hoan bang phi VPS
Managed DB (Single-AZ)     | $     180 |      10% | $     18.00 |               0.80% | Co the bi loai tru neu khong dung Multi-AZ
Cloudflare/CDN Enterprise  | $    1200 |      10% | $    120.00 |               5.33% | Boi hoan tin dung thang sau, phai nop don claim

=== PHAN B: PHEP TINH TRAN PHU THUOC &amp; NGAN SACH CON LAI CHO MA CUA BAN ===
Muc tieu SLO ban muon cam ket: 99.9% =&gt; Tong ngan sach loi 30 ngay = 43.20 phut

Kien truc phu thuoc cung                                               | Tran dep (%) | Dep an (phut) | Con cho ma ban          | Kha thi?
-----------------------------------------------------------------------------------------------------------------------------------------------
1. Chuoi 4 phu thuoc cung 99.95% (Edge + VPS + DB + Auth SaaS)         |     99.8001% |         86.34 |             -43.14 phut | BAT KHA THI (am)
2. Them 1 dich vu ngoai 99.5% (Email/AI) goi dong bo tren duong chinh  |     99.3011% |        301.90 |  -258.7 phut (4.31 gio) | BAT KHA THI (am)
3. Cat mem + cache JWKS cuc bo + 2 AZ App + DB Multi-AZ                |     99.9600% |         17.28 |              25.92 phut | KHA THI
4. Kiem tra luat "them mot so 9": 3 phu thuoc cung deu 99.99%          |     99.9700% |         12.96 |              30.24 phut | KHA THI</div>

<p>Hãy đọc to hai con số trên vì chúng thay đổi hoàn toàn cách bạn nhìn hợp đồng cloud:</p>
<ul>
<li>Ở Phần A, một sự cố 90 phút giữa giờ cao điểm gây thiệt hại giả định 2.250 USD chỉ nhận lại <strong>2,40 USD</strong> tín dụng trên chiếc VPS 24 USD (bù được <strong>0,11%</strong>) và <strong>0,00 USD</strong> với gói Cloudflare Free/Pro. Ngay cả gói Enterprise minh hoạ 1.200 USD/tháng cũng chỉ bồi hoàn 120 USD (5,33%) vào hoá đơn tháng sau, sau khi nộp đơn claim. <em>Bạn không bao giờ mua được uptime bằng điều khoản SLA của nhà cung cấp — bạn chỉ có thể thiết kế để sống sót khi họ hỏng.</em></li>
<li>Ở Phần B, chỉ cần 4 phụ thuộc cứng trông khá đẹp (đều 99,95%) mắc nối tiếp nhau — gồm cả <strong>Auth SaaS</strong> (dịch vụ xác thực người dùng thuê ngoài như Auth0 hay Clerk) — là đã ăn hết <strong>86,34 phút/tháng</strong>, đẩy ngân sách còn lại cho mã của bạn xuống <strong>-43,14 phút</strong> so với mục tiêu 99,9%! Dù đội bạn viết mã không một lỗi nào và không bao giờ deploy, hệ thống vẫn trượt 99,9%. Chỉ khi cắt phụ thuộc mềm, cache <strong>JWKS</strong> (JSON Web Key Set — tập khoá công khai dùng để kiểm chữ ký token đăng nhập) cục bộ và nâng App/DB lên Multi-AZ (dòng 3), bạn mới giành lại được <strong>+25,92 phút</strong> (60% ngân sách) cho việc phát triển và vận hành hằng ngày.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép thẳng con số SLA quảng cáo của nhà cung cấp sang làm SLO hứa với khách hàng.</strong> Nhiều lập trình viên mới ra trường thấy “VPS SLA 99,95% + CSDL SLA 99,95%” liền ghi ngay vào báo giá khách hàng hoặc slide đồ án SWP391: “Hệ thống chúng em đảm bảo 99,95%”. Chỉ riêng phép nhân hai phụ thuộc 99,95% đã kéo trần xuống 99,90%, không còn một giây nào cho bug ứng dụng hay lỗi migration. Chưa kể nếu chạy 1 VPS không Multi-AZ, nhiều điều khoản SLA còn loại trừ chính kiểu hỏng bạn gặp. Luôn nhân tất cả phụ thuộc cứng trước, trừ khỏi mục tiêu SLO, và chừa ít nhất 30%–50% ngân sách cho mã và deploy của chính mình.</p></div>

<h3>2. Phụ thuộc cứng, mềm, ẩn và vòng tròn — và cách một phụ thuộc mềm biến thành kẻ giết API lõi</h3>

<p>Hãy hình dung một chiếc xe cứu thương đang chạy cấp cứu. Động cơ và phanh là <strong>phụ thuộc cứng (hard dependency)</strong>: một trong hai hỏng là xe dừng giữa đường. Chiếc đài phát nhạc trong cabin là <strong>phụ thuộc mềm (soft dependency)</strong>: đài tắt tiếng thì xe vẫn đưa bệnh nhân tới viện đúng giờ. Nhưng giả sử một thợ điện tay mơ đấu dây chiếc đài phát nhạc chung vào đúng cầu chì của bơm xăng. Giây phút chiếc đài chập điện, cầu chì nổ và động cơ chết theo! Trên bản vẽ chiếc đài là “tuỳ chọn”, nhưng trong cách đi dây thật nó đã biến thành phụ thuộc cứng.</p>

<p>Trong vận hành backend, người làm nghề chia mọi phụ thuộc thành đúng 4 nhóm:</p>

<table>
<thead>
<tr><th>Nhóm phụ thuộc</th><th>Định nghĩa thực chiến</th><th>Ví dụ trên LabFlow / <code>cuongthai.com</code></th><th>Luật vận hành bắt buộc</th></tr>
</thead>
<tbody>
<tr><td><strong>Phụ thuộc cứng</strong> (Hard dependency)</td><td>Nó chết thì hành trình người dùng <em>không thể</em> thành công trung thực ngay lúc đó.</td><td>Cloudflare DNS/Proxy, Express API, PostgreSQL chính cho <code>POST /api/bookings</code>.</td><td>Giữ số lượng tối thiểu trên đường nóng; đầu tư dự phòng (Multi-AZ / nhiều máy) khi SLO đòi hỏi; hỏng thì trả <code>503</code> nhanh và trung thực.</td></tr>
<tr><td><strong>Phụ thuộc mềm</strong> (Soft dependency)</td><td>Làm trải nghiệm hay hơn, nhưng mục tiêu cốt lõi vẫn hoàn thành được ở mức rút gọn khi nó chết.</td><td>Bộ đệm Redis, hộp gợi ý phòng bằng AI, ảnh thu nhỏ trên Cloudflare R2 ở trang danh sách phòng.</td><td>Bắt buộc có đủ <strong>timeout chặt + vách ngăn đồng thời (bulkhead) + phương án dự phòng (fallback)</strong>. Phải cắt thử để kiểm chứng — nếu API lõi chết theo thì nó chưa từng là phụ thuộc mềm!</td></tr>
<tr><td><strong>Phụ thuộc bất đồng bộ</strong> (Async dependency)</td><td>Việc phụ phát sinh sau hành động chính, không cần xong ngay trong lượt HTTP.</td><td>Gửi email xác nhận đặt phòng (SMTP), xuất biên lai PDF, ghi thống kê, bản tin AI tự sinh mỗi sáng.</td><td>Ghi một dòng Outbox hoặc đẩy vào hàng đợi trong luồng chính, trả <code>200</code>/<code>201</code> ngay, để worker chạy nền thử lại dần.</td></tr>
<tr><td><strong>Phụ thuộc ẩn / vòng tròn</strong> (Hidden / Circular dependency)</td><td>Thứ nằm ngầm trong chuỗi mà đội dev quên ghi tên, hoặc công cụ cứu hộ lại phụ thuộc đúng thứ đang hỏng.</td><td>Phân giải DNS, kiểm tra chứng chỉ TLS/<strong>OCSP</strong> (Online Certificate Status Protocol — giao thức hỏi trực tuyến xem chứng chỉ bảo mật TLS có bị thu hồi không), gọi OAuth lấy JWKS mỗi request, trang trạng thái đặt chung biên (Cloudflare 18/11/2025), công cụ sửa mạng chạy trên chính mạng đang đứt (Meta 04/10/2021).</td><td>Kiểm kê cả phụ thuộc bắc cầu; cache JWKS cục bộ; đặt đường vào ngoài băng (out-of-band: trang trạng thái, kênh báo động, SSH dự phòng độc lập với lớp proxy chính).</td></tr>
</tbody>
</table>

<p>Kiểu hỏng nguy hiểm nhất trên production KHÔNG phải là phụ thuộc mềm trả lỗi HTTP <code>500</code> trong 2 mili-giây — khối <code>try/catch</code> xử lý cái đó trong nháy mắt. Sát thủ thật sự là <strong>hỏng xám (grey failure)</strong>: phụ thuộc mềm vẫn mở cổng TCP nhận kết nối, nhưng treo im 2 đến 30 giây không trả lời. Đây là cách một phụ thuộc mềm bị treo đánh gục cả API lõi:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phụ thuộc mềm bị treo (hỏng xám)</span><span class="lz-d">Dịch vụ gợi ý phòng bất ngờ không trả trong 15 ms nữa mà treo 1,8 giây mỗi lượt gọi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Không timeout chặt / không vách ngăn</span><span class="lz-d">Route lõi <code>GET /api/rooms</code> chờ nó với timeout mặc định hoặc dài hàng giây, giữ chặt khe xử lý và socket.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cạn sạch khe worker</span><span class="lz-d">Trong cấu hình Demo 2 (6 khe xử lý, tải mô hình mở đổ vào đều mỗi 35 ms ≈ 29 req/s), chỉ sau ~200 ms cả 6 khe của app đều kẹt cứng vì chờ hộp gợi ý phụ (<code>6 ÷ 29 ≈ 0,2 s</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">API lõi sụp đổ hoàn toàn</span><span class="lz-d">Sinh viên không xem nổi danh sách phòng — ăn lỗi <code>503</code> hoặc hết giờ ở trình duyệt. Một phụ thuộc “mềm” vừa biến thành phụ thuộc CỨNG!</span></div>
</div>

<h4>Demo 2 — Chứng minh trực tiếp trên <code>127.0.0.1</code> cảnh một phụ thuộc mềm bị treo giết chết API lõi</h4>
<p>Tệp <code>chay/vhl-1-4-phu-thuoc/02-phu-thuoc-mem-thanh-cung.mjs</code> dựng ba máy chủ <code>node:http</code> thật trên cổng <code>19820–19822</code>: dịch vụ gợi ý phòng (<code>19820</code>) chạy mượt 15 ms trong 5 lượt đầu rồi chuyển sang treo 1.800 ms; app ngây thơ (<code>19821</code>) có 6 khe xử lý và timeout lỏng 3.000 ms; app có thiết kế né phụ thuộc (<code>19822</code>) đặt <strong>timeout chặt 120 ms</strong>, <strong>vách ngăn (bulkhead) tối đa 3 khe</strong> cho phụ thuộc mềm, và trả mảng gợi ý rỗng khi quá hạn. Máy tạo tải <strong>mô hình mở (open-model)</strong> bắn 30 request đều đặn mỗi 35 ms bất kể server trả chậm hay không (client bỏ cuộc sau 600 ms):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-1-4-phu-thuoc/02-phu-thuoc-mem-thanh-cung.mjs (trich handler app co thiet ke ne)</span>
let hardenedInflight = 0;
let softBulkheadInflight = 0;
const hardenedServer = http.createServer(async (req, res) =&gt; {
  if (hardenedInflight &gt;= MAX_APP_SLOTS) {
    res.writeHead(503, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'APP_SLOTS_EXHAUSTED' }));
    return;
  }
  hardenedInflight++;
  try {
    let recommendations = [];
    let degraded = false;
    let fallbackReason = 'none';

    if (softBulkheadInflight &gt;= MAX_SOFT_BULKHEAD) {
      degraded = true;
      fallbackReason = 'bulkhead_full';
    } else {
      softBulkheadInflight++;
      try {
        const r = await fetch(&#96;http://127.0.0.1:&#36;{PORT_SOFT}/recommend&#96;, {
          signal: AbortSignal.timeout(SOFT_TIMEOUT_MS),
        });
        if (!r.ok) throw new Error(&#96;HTTP &#36;{r.status}&#96;);
        const rec = await r.json();
        recommendations = rec.suggested;
      } catch {
        degraded = true;
        fallbackReason = 'timeout_or_err';
      } finally {
        softBulkheadInflight--;
      }
    }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-LabFlow-Degraded': degraded ? &#96;recommendations:&#36;{fallbackReason}&#96; : 'none',
    });
    res.end(JSON.stringify({ rooms: ROOMS, recommendations, degraded, fallbackReason }));
  } finally {
    hardenedInflight--;
  }
});</code></pre>

<pre><code class="language-bash">node chay/vhl-1-4-phu-thuoc/02-phu-thuoc-mem-thanh-cung.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1, một lần chạy thật trên <code>127.0.0.1</code> — độ trễ p95 trên máy bạn sẽ chênh nhẹ):</p>

<div class="out">=== THI NGHIEM: PHU THUOC MEM TREO (GREY FAILURE) KEO SAP DUONG NONG ===
Cau hinh: 30 req (mo hinh MO, nhip 35ms) | Client timeout: 600ms | App slots: 6 | Soft hang: 1800ms | Hardened timeout: 120ms

A. App ngay tho (khong timeout/vach) | 200 OK:  5/30 (degraded  0) | 503: 19 | Timeout:  6 | SLI:  16.7% | p95:  602ms
B. App co timeout + bulkhead + fallback | 200 OK: 30/30 (degraded 25) | 503:  0 | Timeout:  0 | SLI: 100.0% | p95:  124ms

Ket luan: o A, 1 phu thuoc MEM bi treo da chiem het khe worker va bien thanh phu thuoc CUNG giet API loi.</div>

<p>Nhìn chênh lệch đo thật trên socket: ở Đợt A, dữ liệu danh sách phòng đã nằm sẵn ngay trong RAM, vậy mà một dịch vụ gợi ý bị treo đã kéo độ sẵn sàng lõi tụt xuống <strong>16,7%</strong> (19 request bị từ chối <code>503</code>, 6 request hết giờ ở phía khách, p95 <strong>602 ms</strong>). Ở Đợt B, chỉ bằng timeout 120 ms, vách ngăn 3 khe và fallback rỗng, API lõi giữ nguyên <strong>100,0%</strong> (30/30 trả về <code>200 OK</code>, 25 lượt gắn nhãn suy giảm trung thực) và p95 tụt gần 5 lần còn <strong>124 ms</strong>. Lưu ý rằng mốc sập sau ~200 ms và SLI 16,7% của Đợt A phụ thuộc vào cấu hình riêng của Demo 2 (6 khe worker, nhịp 35 ms ≈ 29 req/s, treo 1,8 giây, client timeout 600 ms) — không phải mọi hệ thống đều chết đúng 200 ms. Theo Định luật Little, số khe bị chiếm là <code>khe_kẹt = RPS × thời_gian_treo</code> (ở demo là <code>~29 req/s × 1,8 s ≈ 52 khe</code> cần dùng trong khi chỉ có 6 khe, nên kín sạch sau <code>6 ÷ 29 ≈ 0,2 s</code>); Đợt B thắng vì timeout 120 ms ghìm nhu cầu khe xuống <code>~29 × 0,12 ≈ 3,5 khe</code> và vách ngăn 3 khe luôn chừa khe rảnh cho API lõi.</p>

<div class="callout warn"><p><strong>Góc kẻ xấu — Tấn công khuếch đại qua phụ thuộc yếu &amp; đánh sập cầu dao chung:</strong> Kẻ xấu cực kỳ thích những endpoint gọi đồng bộ tới dịch vụ bên thứ ba chậm. Không cần băng thông DDoS hàng gigabit, kẻ xấu chỉ cần gửi vài chục request mỗi giây vào nút hỏi AI, gửi email OTP hoặc xuất PDF là đủ chiếm sạch khe worker của VPS hoặc đẩy request chạm trần <code>524</code> của Cloudflare. Chiêu thứ hai là <em>đầu độc cầu dao chung</em>: cố tình gửi dữ liệu sai hoặc bắn dồn dập để dịch vụ bên kia trả <code>400</code>/<code>429</code>, khiến cầu dao viết ẩu hiểu nhầm là nhà cung cấp sập toàn bộ và tự ngắt luôn tính năng của toàn bộ người dùng thật! <strong>Cách phòng:</strong> đặt giới hạn tần suất (rate limit) theo người dùng và theo IP ngay ở biên (đúng như <code>cuongthai.com</code> giới hạn số câu hỏi AI theo phút, theo ngày và theo IP), bọc phụ thuộc mềm trong bulkhead + timeout chặt, và chỉ bật cầu dao với lỗi hỏng thật của phía upstream (<code>5xx</code>, lỗi mạng, hết giờ, hoặc lỗi khoá xác thực <code>401</code>/<code>403</code> — tuyệt đối không tính lỗi <code>400</code>/<code>422</code> do người dùng gửi sai và không gộp <code>429</code> vào lỗi mở cầu dao toàn cục). Riêng với <code>429 Too Many Requests</code> (chạm quota của chính mình): <strong>không</strong> mở cầu dao toàn cục cắt cả hệ thống, mà chỉ chuyển sang cổng dự phòng khác cho riêng lượt gọi đó (nếu có), lùi dần (backoff) theo header <code>Retry-After</code>, đồng thời siết rate limit kẻ đang spam.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng bọc <code>try/catch</code> là đã biến một dịch vụ thành “phụ thuộc mềm”.</strong> Bọc <code>await fetch(thirdPartyUrl)</code> trong <code>try/catch</code> chỉ cứu bạn khi bên kia chết nhanh (từ chối kết nối hoặc trả <code>500</code> tức thì). Vì <code>fetch</code> trong Node không có timeout mặc định, khi gặp hỏng xám mọi request đều kẹt lì trong khối <code>try</code> tới khi cạn socket, cạn bộ nhớ hoặc vỡ timeout ở proxy. Một phụ thuộc chỉ thật sự là mềm khi hội đủ <strong>cả ba</strong>: timeout chặt, vách ngăn giới hạn đồng thời (bulkhead) và phương án dự phòng đã kiểm thử.</p></div>

<h3>3. Thiết kế né phụ thuộc chết: ngân sách timeout, dự phòng đa cổng có cầu dao và chế độ chỉ đọc</h3>

<p>Giả sử bếp ga chính của một quán ăn bị tắt giữa giờ cao điểm buổi tối. Quán làm ăn bài bản không khoá cửa đuổi khách ngay. Thứ nhất, mỗi công đoạn đều bấm giờ nghiêm ngặt để một chảo chiên hỏng không làm kẹt cả dây chuyền (<strong>ngân sách timeout</strong>). Thứ hai, quán có sẵn hai bếp điện dự phòng và tự đổi bếp khi một bếp nhảy aptomat (<strong>dự phòng đa cổng + cầu dao</strong>). Thứ ba, nếu cả khu bếp nóng tắt hẳn, quán treo bảng rõ ràng “Tạm chỉ phục vụ đồ nguội và nước trong 30 phút” thay vì vẫn ghi phiếu món nóng rồi để khách đợi tới khuya (<strong>chế độ chỉ đọc — read-only mode</strong>).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design — 5.2 Thử lại, lùi dần và timeout</a> và <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design — 8.6 Suy giảm có chủ đích và readiness</a>: bạn đã viết <code>fetchWithRetry</code> dùng <code>AbortSignal.timeout</code>, full jitter và <code>Idempotency-Key</code>, và đã thấy cách hợp đồng API báo dữ liệu cũ bằng <code>Age</code> + <code>LabFlow-Degraded</code> cùng <code>/ready</code> trả <code>503</code>. Ở đây ta vận hành các cơ chế đó ở tầm hạ tầng: chia <strong>ngân sách timeout</strong> dưới trần proxy Cloudflare, chạy <strong>chuỗi dự phòng nhiều cổng có cầu dao theo mã lỗi</strong>, và dựng <strong>chế độ chỉ đọc bằng bản chụp Redis thật</strong> khi CSDL ghi sập.</p></div>

<p>Ở các chương sau, bạn sẽ kiểm chứng sâu hơn các mẫu bền vững này bằng tiêm lỗi trong <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">Bài 11.3</a> và ghép chế độ chỉ đọc với cửa sổ bảo trì có kế hoạch trong <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">Bài 10.4</a>.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ngân sách Timeout đầu–cuối (Biên &gt; App &gt; Tầng dưới)</div><div class="lz-nsub">Mỗi tầng bên trong phải hết giờ nhanh hơn hẳn tầng gọi nó. Trên <code>cuongthai.com</code>, Cloudflare cắt request quá ~100–125 giây bằng mã <code>524</code> — vì vậy tác vụ AI lâu không thể nằm trên một request HTTP đồng bộ mà phải stream hoặc chạy nền; còn API thường phải tính chặt cả số lần thử lại: <code>số_lượt × timeout + thời_gian_chờ &lt; timeout_tầng_ngoài</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dự phòng đa cổng + Cầu dao ngắt thông minh (Circuit Breaker)</div><div class="lz-nsub">Với dịch vụ bên ngoài đủ quan trọng (cổng AI, cổng SMS OTP, cổng email), cho mọi lời gọi đi qua một cổng nội bộ duy nhất tự chuyển dự phòng ngay trong cùng lượt (Cổng 1 → 2 → 3), đồng thời mở cầu dao bỏ qua cổng đang hỏng để lượt sau không mất công gánh thêm độ trễ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chế độ chỉ đọc (Read-Only Mode) từ bản chụp Redis / bản sao đọc</div><div class="lz-nsub">Phần lớn web đọc nhiều hơn ghi rất nhiều. Khi PostgreSQL chính chết hoặc đang bảo trì, chuyển các route đọc (danh sách phòng, lịch học, trang tài liệu) sang phục vụ bản chụp ấm trên Redis kèm nhãn rõ ràng (<code>X-System-Mode: read-only</code>), còn route ghi từ chối nhanh bằng <code>503</code> + <code>Retry-After</code> — tuyệt đối không giả vờ đã lưu thành công. <strong>Lưu ý quan trọng:</strong> nếu Redis đặt <em>cùng một VPS</em> với PostgreSQL, chế độ chỉ đọc chỉ cứu khi riêng tiến trình PostgreSQL hỏng — nó vô dụng nếu cả VPS chết, đầy đĩa hay OOM; muốn sống qua chết VPS thì bản chụp phải nằm ngoài máy, hoặc dùng bản sao đọc (read replica), hoặc dùng bản cache ở biên (<code>stale-if-error</code> — trả bản đệm cũ khi máy chủ gốc báo lỗi).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bộ giảm xóc bất đồng bộ (Outbox / Hàng đợi)</div><div class="lz-nsub">Tách hoàn toàn tác vụ phụ (email, webhook, thống kê) khỏi đường HTTP đồng bộ. Cổng SMTP có chết hai tiếng thì SLO đặt phòng vẫn xanh, và worker sẽ tự gửi bù khi SMTP sống lại.</div></div></div>
</div>

<p><strong>Truyền thời hạn xuống tầng dưới (Deadline propagation):</strong> Đặt timeout tĩnh cho từng bước vẫn chưa đủ khi một request đi qua nhiều dịch vụ nối tiếp — nếu Dịch vụ A đã tiêu mất 4 giây trong ngân sách 5 giây, Dịch vụ B không được phép mở thêm một truy vấn 4 giây nữa. Hãy truyền mốc thời hạn còn lại xuống tầng dưới (qua header như <code>X-Request-Deadline</code> hoặc deadline của gRPC), đồng thời ghép tín hiệu huỷ của request hiện tại với phần thời gian còn lại bằng <code>AbortSignal.any</code> (có sẵn từ Node 20.3+, dùng ngay trên Node 22 LTS):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Truyen thoi han con lai va tin hieu huy cua client xuong tang duoi (Node 20.3+)</span>
<span class="tok-comment">// req.signal lay tu Fetch Request hoac AbortController gan voi su kien dong socket</span>
const rem = deadlineMs - Date.now();
if (rem &lt;= 0) return sendTimeout(504);
const res = await fetch(downstreamUrl, {
  headers: { 'X-Request-Deadline': String(deadlineMs) },
  signal: AbortSignal.any([req.signal, AbortSignal.timeout(rem)]),
});</code></pre>

<div class="note-ct"><p><strong>Cơ chế thật đang chạy trên <code>cuongthai.com</code>:</strong> Mọi lời gọi LLM đi qua một cổng nội bộ duy nhất có <strong>chuỗi dự phòng 3 cổng</strong>: cổng 1 hỏng thì tự chuyển cổng 2 → cổng 3 ngay trong cùng lượt nên người dùng không thấy lỗi. Nếu gặp lỗi xác thực (<code>401</code>/<code>403</code>), cầu dao cho cổng đó nghỉ <strong>10 phút</strong>, cứ <strong>30 giây</strong> gửi một yêu cầu dò, sống lại thì tự quay về. Đồng thời, vì Cloudflare cắt request quá ~100–125 giây (<code>524</code>), các việc AI chạy lâu bắt buộc đi đường stream hoặc chạy nền thay vì treo một request chờ.</p></div>

<h4>Demo 3 — Chạy thật chuỗi dự phòng 3 cổng AI có cầu dao và Chế độ chỉ đọc từ Redis 8.2.2</h4>
<p>Tệp <code>chay/vhl-1-4-phu-thuoc/03-du-phong-cau-dao-va-chi-doc.mjs</code> chạy thật cả hai cơ chế trên <code>127.0.0.1</code> (cổng <code>19823–19827</code>). <strong>Lưu ý:</strong> script cần tệp <code>cong-cu/redis-tam.mjs</code> bạn đã dựng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a> để bật một <code>redis-server</code> tạm thật (Redis 8.2.2 trên máy soạn) và nối bằng <code>ioredis</code>. Phần A rút ngắn thời gian nghỉ cầu dao từ 10 phút xuống 350 ms để bạn quan sát trọn vòng mở–bỏ qua–dò hồi phục trong dưới 2 giây; Phần B lưu bản chụp thật vào Redis và chứng minh khi CSDL chính sập, <code>GET /api/rooms</code> vẫn trả <code>200 OK</code> ở chế độ chỉ đọc còn <code>POST /api/bookings</code> từ chối gọn bằng <code>503</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-1-4-phu-thuoc/03-du-phong-cau-dao-va-chi-doc.mjs (trich doan)</span>
<span class="tok-comment">// Can tep cong-cu/redis-tam.mjs da dung o Bai 0.1</span>
import http from 'node:http';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

<span class="tok-comment">// Phan A: Chuoi du phong 3 cong + cau dao theo ma loi 401/403 va 5xx</span>
for (const gw of chain) {
  if (now &lt; gw.openUntil) {
    skipped.push(&#96;&#36;{gw.name}(open:&#36;{gw.reason})&#96;);
    continue;
  }
  tried.push(gw.name);
  try {
    const r = await fetch(gw.url, { signal: AbortSignal.timeout(200) });
    if (r.ok) {
      const data = await r.json();
      gw.openUntil = 0; gw.reason = '';
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, used: gw.name, tried, skipped, answer: data.answer }));
      return;
    }
    if (r.status === 401 || r.status === 403) {
      gw.openUntil = Date.now() + AUTH_COOLDOWN_MS; <span class="tok-comment">// 10 phut tren prod (cuongthai.com); 350ms trong demo</span>
      gw.reason = &#96;HTTP_&#36;{r.status}&#96;;
    } else if (r.status &gt;= 500) {
      gw.openUntil = Date.now() + 250;
      gw.reason = &#96;HTTP_&#36;{r.status}&#96;;
    }
  } catch {
    gw.openUntil = Date.now() + 250;
    gw.reason = 'TIMEOUT';
  }
}

<span class="tok-comment">// Phan B: Che do chi doc tu ban chup Redis 8.2.2 that khi primaryDbUp === false</span>
if (!primaryDbUp &amp;&amp; !DISABLE_READ_ONLY) {
  const raw = await redis.get('labflow:snapshot:rooms');
  if (raw) {
    const snap = JSON.parse(raw);
    const ageMs = Date.now() - snap.updatedAt;
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-System-Mode': 'read-only',
      'X-Snapshot-Age-Ms': String(ageMs),
    });
    res.end(JSON.stringify({ mode: 'read-only', source: 'redis-snapshot', ageMs, rooms: snap.rooms }));
    return;
  }
}</code></pre>

<pre><code class="language-bash">node chay/vhl-1-4-phu-thuoc/03-du-phong-cau-dao-va-chi-doc.mjs</code></pre>

<p>Kết quả đo thật trên máy soạn (macOS arm64, Node 26.8.1, Redis 8.2.2, một lần chạy thật — độ trễ và <code>ageMs</code> trên máy bạn sẽ lệch vài mili-giây):</p>

<div class="out">=== PHAN A: CHUOI DU PHONG 3 CONG AI + CAU DAO NGAT (MO PHONG CUONGTHAI.COM) ===
1. Binh thuong (3 cong deu song)       | HTTP 200 | used=gateway-1 | tried=[gateway-1] | skipped=[] | 28.1ms
2. Cong 1 tra 401 -&gt; chuyen cong 2     | HTTP 200 | used=gateway-2 | tried=[gateway-1,gateway-2] | skipped=[] | 32.6ms
3. Luot ke: cau dao bo qua cong 1      | HTTP 200 | used=gateway-2 | tried=[gateway-2] | skipped=[gateway-1(open:HTTP_401)] | 17.8ms
4. Cong 2 tra 503 -&gt; chuyen cong 3     | HTTP 200 | used=gateway-3 | tried=[gateway-2,gateway-3] | skipped=[gateway-1(open:HTTP_401)] | 28.9ms
5. Het cooldown -&gt; do lai, ve cong 1   | HTTP 200 | used=gateway-1 | tried=[gateway-1] | skipped=[] | 16.9ms

=== PHAN B: CHE DO CHI DOC TU REDIS 8.2.2 THAT KHI CSDL CHINH CHET ===
Che do Read-Only: BAT (mac dinh)
[Pha 1 - CSDL song] GET /api/rooms -&gt; 200 (primary-db, seatsLeft=12) | POST /api/bookings -&gt; 201 (bk-1)
[Pha 2 - CSDL chet] GET /api/rooms -&gt; 200 (mode=read-only, source=redis-snapshot, ageMs=124) | POST /api/bookings -&gt; 503 (READ_ONLY_MODE, Retry-After=30s)
[Pha 3 - Hoi phuc ] GET /api/rooms -&gt; 200 (primary-db) | POST /api/bookings -&gt; 201 (bk-2)</div>

<p>Hai chi tiết rất đắt giá trong output thật vừa rồi:</p>
<ul>
<li>Ở bước 2, cổng 1 trả <code>401</code> nên chuyển sang cổng 2 tốn <strong>32,6 ms</strong> (thử cả hai cổng). Tới bước 3, nhờ cầu dao đã mở nên cổng 1 bị bỏ qua luôn — độ trễ giảm gần một nửa còn <strong>17,8 ms</strong>! Tới bước 4, cổng 2 lại sập <code>503</code> cùng lúc, cổng 3 đỡ trọn lượt đó — người dùng nhận <strong>5/5 lượt 200 OK</strong> không thấy bất kỳ lỗi nào.</li>
<li>Ở Phần B, khi CSDL chính chết, sinh viên mở trang xem phòng vẫn nhận <code>200 OK</code> từ bản chụp thật trong Redis (<code>ageMs=124</code>), còn ai bấm đặt phòng nhận câu từ chối nhanh, trung thực <code>503 READ_ONLY_MODE</code> kèm <code>Retry-After: 30s</code> — vừa giữ an toàn dữ liệu vừa chặn cơn bão F5. Cần nhớ giới hạn chung số phận: nếu Redis nằm chung một VPS với PostgreSQL (<code>single-vps-6gb</code>), chế độ chỉ đọc này chỉ cứu khi riêng tiến trình PostgreSQL hỏng; muốn sống qua chết cả VPS, đầy đĩa hay OOM thì bản chụp phải đặt ngoài máy, hoặc dùng read replica khác máy, hoặc dùng bản cache ở biên (<code>stale-if-error</code>).</li>
</ul>

<p>Trên máy chủ thật đứng sau <code>nginx</code>, bạn ghép ngân sách timeout trong mã ứng dụng với giới hạn timeout ở proxy ngược và cơ chế phục vụ bản đệm cũ cho các route GET công khai <em>(đoạn này không chạy trong bài — máy soạn không cài <code>nginx</code>; hành vi timeout và chế độ chỉ đọc tương đương đã chạy thật ở Demo 2 và Demo 3 phía trên)</em>:</p>

<pre><code class="language-text"># Cau hinh nginx tham khao — timeout nam chat duoi tran ~100s 524 cua Cloudflare
# + phuc vu ban dem cu (stale) neu Express goc tra 5xx hoac het gio
proxy_cache_path /var/cache/nginx/labflow levels=1:2 keys_zone=rooms_cache:10m max_size=256m inactive=10m;

location = /api/rooms {
    proxy_pass http://labflow_express;
    proxy_connect_timeout 2s;
    proxy_read_timeout    8s;      # nho hon han tran ~100s Cloudflare va nguong kien nhan nguoi dung
    proxy_cache           rooms_cache;
    proxy_cache_valid     200 10s;
    proxy_cache_use_stale error timeout updating http_500 http_502 http_503 http_504;
    add_header            X-Cache-Status $upstream_cache_status always;
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt timeout tầng trong dài hơn tầng ngoài (sinh việc “xác sống”), và chế độ chỉ đọc “giả tạo” nuốt lệnh ghi.</strong> Hai tai nạn vận hành hay gặp nhất: (1) Proxy ngược cắt sau 10 giây, nhưng Express lại đặt timeout gọi tầng dưới 30 giây kèm 3 lần thử lại. Giây thứ 10, người dùng nhận <code>504</code> rồi bấm F5 gửi thêm yêu cầu mới, trong khi Express vẫn cắm đầu chạy tiếp 20+ giây cho yêu cầu đã bị huỷ (zombie work), vừa đốt CPU vừa giữ khoá CSDL. Luôn bảo đảm <code>tổng(timeout trong + thời gian chờ retry) &lt; timeout ngoài</code>. (2) Tuyệt đối không “nhận đại” lệnh ghi (<code>POST /api/bookings</code>) vào RAM lúc CSDL sập rồi báo <code>201 Created</code> nếu bạn không có hàng đợi bền vững và giao diện nói rõ là “đang chờ xác nhận” — vì chỉ một cú khởi động lại container là toàn bộ lượt đặt phòng biến mất không dấu vết!</p></div>

<h3>4. Bảng phụ thuộc của LabFlow (và đối chiếu thẳng với <code>cuongthai.com</code>)</h3>

<p>Mọi bệnh viện hay toà nhà lớn đều dán bản đồ van nước và cầu dao điện ngay cửa phòng kỹ thuật: nhìn một giây là biết khoá van nào khi tầng 3 rò nước mà không cắt nước phòng mổ ở tầng 1. <strong>Bảng phụ thuộc vận hành (Dependency Register)</strong> chính là bản đồ cầu dao của hệ thống phần mềm. Không có nó, cả đội sẽ đoán mò lúc nửa đêm xem tắt Redis có làm hỏng đăng nhập không, SMTP treo có kéo sập đặt phòng không, hay những dịch vụ nào đang ngồi chung trên đúng một ổ đĩa VPS.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm kê đủ mọi phụ thuộc</span><span class="lz-d">Liệt kê toàn bộ nhà cung cấp, CSDL, hàng đợi, API ngoài — gồm cả phụ thuộc ẩn (DNS, TLS, OAuth JWKS, kho ảnh).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gắn tầng Tier &amp; phân loại</span><span class="lz-d">Nối từng phụ thuộc vào hành trình Tier 0/1/2 từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-2-labflow-van-hanh">Bài 0.2</a> và dán nhãn <code>HARD</code>, <code>SOFT</code> hoặc <code>ASYNC</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm toán trần SLO &amp; Shared Fate</span><span class="lz-d">Nhân phụ thuộc cứng theo từng hành trình, tính ngân sách tự lo, cộng ngân sách timeout, bắt điểm hỏng đơn (SPOF) và nhóm chung số phận.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cắt thử kiểm chứng &amp; cập nhật</span><span class="lz-d">Chứng minh mọi fallback “mềm” thật sự chạy khi cắt mạng (diễn tập Chương 11) và rà lại bảng mỗi quý.</span></div>
</div>

<p>Đây là Bảng phụ thuộc vận hành của <strong>LabFlow</strong> (bắt đầu từ mốc thực tế 1 VPS giống <code>cuongthai.com</code>, rồi chỉ rõ đòn bẩy nâng cấp):</p>

<table>
<thead>
<tr><th>Mã</th><th>Phụ thuộc</th><th>Loại</th><th>Hành trình ảnh hưởng</th><th>Ngân sách Timeout</th><th>Phương án dự phòng / né khi chết</th></tr>
</thead>
<tbody>
<tr><td><code>DEP-01</code></td><td>Cloudflare DNS &amp; Proxy</td><td><code>HARD</code></td><td>Tier 0, 1, 2</td><td>Lớp biên (trần <code>524</code> ~100s)</td><td>Giữ runbook tên miền phụ DNS-only để đi thẳng origin khi khẩn cấp nếu proxy biên gặp sự cố (bài học Cloudflare 18/11/2025).</td></tr>
<tr><td><code>DEP-02</code></td><td>PostgreSQL chính</td><td><code>HARD</code></td><td>Tier 0 (ghi — luôn <code>HARD</code>); Tier 1 (đọc lùi sang bản chụp)</td><td>1.500 ms</td><td>Ghi trả nhanh <code>503 READ_ONLY_MODE</code>; đọc lùi sang bản chụp Redis (chỉ làm DB thành mềm cho riêng hành trình đọc, tuyệt đối không làm mềm lệnh ghi Tier 0); nâng lên Managed Multi-AZ khi cam kết 99,9% cho Tier 0.</td></tr>
<tr><td><code>DEP-03</code></td><td>Express + nginx (máy chủ gốc)</td><td><code>HARD</code></td><td>Tier 0, 1, 2</td><td>Lớp ứng dụng ngoài</td><td>Build ảnh ngoài VPS, kiểm khởi động trước khi đẩy, smoke-test sau deploy, rollback nhanh; lên 2 node sau LB để xoá SPOF.</td></tr>
<tr><td><code>DEP-04</code></td><td>Redis (Bộ đệm &amp; Bản chụp)</td><td><code>SOFT</code></td><td>Tier 0, 1</td><td>80 ms</td><td>Fail-open rẽ sang PostgreSQL (có giới hạn tần suất bảo vệ) để Redis khởi động lại không làm trang xem phòng báo <code>500</code>.</td></tr>
<tr><td><code>DEP-05</code></td><td>Cloudflare R2 (Ảnh / PDF)</td><td><code>SOFT</code></td><td>Tier 1</td><td>1.500 ms</td><td>Không tốn phí băng thông ra (<a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a>); nếu R2 chậm thì ẩn ảnh phòng, giữ nguyên lịch và số ghế.</td></tr>
<tr><td><code>DEP-06</code></td><td>Dịch vụ Email SMTP / API</td><td><code>ASYNC</code></td><td>Tier 0 (tác vụ phụ)</td><td>0 ms (ngoài đường HTTP)</td><td>Ghi dòng Outbox + Worker thử lại dần; hiện ngay mã QR đặt phòng trên màn hình web để sinh viên không phụ thuộc hộp thư.</td></tr>
<tr><td><code>DEP-07</code></td><td>Chuỗi 3 cổng AI LLM</td><td><code>SOFT</code></td><td>Tier 2</td><td>12.000 ms (hoặc stream)</td><td>Chuyển cổng 1 → 2 → 3 + cầu dao 401/403; chết cả 3 thì bật công tắc tắt nút trợ lý AI (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Bài 3.5</a>).</td></tr>
</tbody>
</table>

<div class="note-ct"><p><strong>Đối chiếu kiến trúc thật của <code>cuongthai.com</code> &amp; bài học 10/10/2026:</strong> Hiện tại trên <code>cuongthai.com</code>, Next.js, Express, PostgreSQL và Redis đều chạy bằng Docker Compose trên <strong>một VPS 6 GB RAM duy nhất</strong> sau Cloudflare DNS/Proxy + R2 + chuỗi 3 cổng AI. Nghĩa là <code>DEP-02</code>, <code>DEP-03</code> và <code>DEP-04</code> đang nằm chung một <strong>nhóm chung số phận (shared-fate group)</strong> là <code>single-vps-6gb</code>: chỉ một lần VPS khởi động lại hoặc đầy đĩa là cả ba cùng ngắt. Chưa hết, phụ thuộc bên ngoài còn cần <strong>cô lập môi trường (sandbox)</strong>: ngày <strong>10/10/2026</strong>, lượt chạy dev/test ở máy cá nhân dùng nhầm khoá R2 và email production đã đẩy 98 tệp rác lên bucket thật và bắn hàng chục email báo cáo thật bị trả về tới địa chỉ giả. Vì thế, một Bảng phụ thuộc tử tế phải ghi rõ cả chốt hộp cát bắt buộc cho môi trường dev/test.</p></div>

<h4>Demo 4 — Bộ kiểm toán tự động Bảng phụ thuộc &amp; độ khả thi SLO cho LabFlow</h4>
<p>Chạy tệp <code>chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs</code> để kiểm toán mốc 1 VPS mặc định của LabFlow, tự động tính trần SLO và ngân sách tự lo cho từng hành trình, cộng tổng timeout tầng dưới, và phát hiện ngay các điểm hỏng đơn (SPOF) cùng nhóm chung số phận:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs (trich vong lap kiem toan)</span>
for (const j of journeys) {
  const hardDeps = dependencies.filter((d) =&gt; d.tiers.includes(j.id) &amp;&amp; d.criticality === 'HARD');
  const syncDeps = dependencies.filter((d) =&gt; d.tiers.includes(j.id) &amp;&amp; d.criticality !== 'ASYNC');
  const ceiling = hardDeps.reduce((acc, d) =&gt; acc * d.effectiveAvail, 1);
  const targetBudget = MONTH_MIN * (1 - j.sloPct / 100);
  const depDown = MONTH_MIN * (1 - ceiling);
  const selfBudget = targetBudget - depDown;
  const totalSyncTimeout = syncDeps.reduce((acc, d) =&gt; acc + d.timeoutMs, 0);
  const verdict =
    selfBudget &lt;= 0
      ? &#96;&#36;{selfBudget.toFixed(1)}p (VUOT TRAN!)&#96;
      : selfBudget &lt; targetBudget * 0.25
        ? &#96;+&#36;{selfBudget.toFixed(1)}p (CHAT)&#96;
        : &#96;+&#36;{selfBudget.toFixed(1)}p (OK)&#96;;
}</code></pre>

<pre><code class="language-bash">node chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs</code></pre>

<p>Kết quả chạy thật trên máy soạn (macOS arm64, Node 26.8.1 — phép kiểm toán tất định):</p>

<div class="out">=== BANG PHU THUOC VAN HANH CUA LABFLOW (DEPENDENCY REGISTER) ===
Cau hinh: UPGRADE_PG_MULTIAZ=0 | MOVE_EMAIL_SYNC=0

Ma     | Phu thuoc                        | Loai  | Timeout | Nhom chung so phan | Phuong an du phong / ne
------------------------------------------------------------------------------------------------------------------------------
DEP-01 | Cloudflare DNS &amp; Proxy           | HARD  |     0ms | edge-cloudflare    | DNS-only bypass cho mien du phong neu can
DEP-02 | PostgreSQL 1 node (cung VPS)     | HARD  |  1500ms | single-vps-6gb     | Ghi: tra 503 READ_ONLY_MODE; Doc: chuyen Redis snapshot
DEP-03 | App Express + nginx (origin)     | HARD  |     0ms | single-vps-6gb     | Smoke-test + rollback nhanh
DEP-04 | Redis (Cache &amp; Snapshot)         | SOFT  |    80ms | single-vps-6gb     | Fail-open sang PostgreSQL (hoac bo qua cache)
DEP-05 | Cloudflare R2 (Anh/PDF tai lieu) | SOFT  |  1500ms | edge-cloudflare    | An anh minh hoa, giu nguyen thong tin lich phong
DEP-06 | Dich vu Email SMTP/API           | ASYNC |     0ms | third-party-email  | Outbox + Worker thu lai; hien ma QR ngay tren web
DEP-07 | Chuoi 3 cong AI LLM              | SOFT  | 12000ms | llm-multi-gw       | Chuyen cong 1-&gt;2-&gt;3 + cau dao 401/403; chet het thi tat nut AI

=== KIEM TOAN TRAN SLO &amp; NGAN SACH TIMEOUT THEO HANH TRINH ===
Hanh trinh                         | SLO    | Phu thuoc CUNG tren duong nong        | Tran (%) | Ngan sach tu lo | Tong Timeout
--------------------------------------------------------------------------------------------------------------------------------------
Tier 0: Dang nhap &amp; Dat phong      |  99.9% | DEP-01 x DEP-02 x DEP-03              |  99.890% | -4.3p (VUOT TRAN!) |       1580ms
Tier 1: Xem lich &amp; Danh sach phong |  99.5% | DEP-01 x DEP-03                       |  99.940% |       +190.1p (OK) |       1580ms
Tier 2: Tro ly AI &amp; Thong bao      |    99% | DEP-01 x DEP-03                       |  99.940% |       +406.1p (OK) |      12000ms

=== CANH BAO KIEM TOAN TU DONG (SPOF / SHARED FATE / TIMEOUT) ===
[CANH BAO SPOF] DEP-02 (PostgreSQL 1 node (cung VPS)) la phu thuoc CUNG cua Tier 0 nhung KHONG co du phong.
[CANH BAO SPOF] DEP-03 (App Express + nginx (origin)) la phu thuoc CUNG cua Tier 0 nhung KHONG co du phong.
[CANH BAO SHARED FATE] Nhom "edge-cloudflare" gom chung DEP-01, DEP-05 — 1 su co ha tang danh sap ca nhom.
[CANH BAO SHARED FATE] Nhom "single-vps-6gb" gom chung DEP-02, DEP-03, DEP-04 — 1 su co ha tang danh sap ca nhom.
Tong so canh bao phat hien: 4</div>

<p><strong>Quyết định vận hành &amp; đánh đổi bằng con số:</strong> Nhìn dòng Tier 0 trên một chiếc VPS 6 GB: trần phụ thuộc cứng là <code>99,890%</code> — ngân sách tự lo bị âm <strong>-4,3 phút</strong> so với mục tiêu 99,9% kèm 4 cảnh báo SPOF/Shared Fate. Lưu ý vì sao cảnh báo <code>SHARED FATE</code> lại đứng ngay cạnh con số <code>99,890%</code>: Demo 4 nhân <code>DEP-01 × DEP-02 × DEP-03</code> như thể chúng độc lập, nên <code>99,890%</code> chỉ là <strong>trần lạc quan</strong> — vì lỗi cùng máy bị đếm như độc lập và chưa tính rủi ro nổ chung trên <code>single-vps-6gb</code> (ví dụ app OOM hay đầy đĩa kéo chết cả PostgreSQL lẫn bản chụp Redis), độ sẵn sàng thực tế còn thấp hơn nữa. Cũng lưu ý rằng đọc từ bản chụp Redis chỉ làm <code>DEP-02</code> thành phụ thuộc mềm cho <em>riêng hành trình đọc</em> (Tier 1), còn với hành trình ghi đặt phòng Tier 0 nó vẫn là <code>HARD</code> đúng như bảng và Demo 4 đã khai báo. Thay vì tự lừa mình, bạn chọn rõ một trong hai phương án:</p>
<ul>
<li><strong>Phương án 1 (Ở lại 1 VPS gọn nhẹ, giai đoạn đồ án / sản phẩm mới):</strong> Giữ chi phí thấp (~24 USD/tháng), hạ SLO Tier 0 trung thực về <strong>99,8%</strong> (86,4 phút/tháng ⇒ còn ~39 phút cho mã và deploy), giữ kỷ luật build ảnh ở máy ngoài + smoke-test + sao lưu ra khỏi máy, và chấp nhận rõ ràng rằng mỗi lần VPS khởi động lại sẽ gián đoạn vài phút. Cần nhớ trên 1 VPS (<code>single-vps-6gb</code>), chế độ chỉ đọc từ Redis đặt cùng máy chỉ cứu khi riêng tiến trình PostgreSQL hỏng — còn nếu cả VPS chết, đầy đĩa hay OOM thì Redis cũng chết theo; muốn sống qua chết VPS thì bản chụp phải nằm ngoài máy, dùng read replica khác máy hoặc bản cache ở biên (<code>stale-if-error</code>).</li>
<li><strong>Phương án 2 (Bắt buộc giữ 99,9% cho Tier 0 ở quy mô sản phẩm thật):</strong> Chạy thử <code>UPGRADE_PG_MULTIAZ=1</code> ở Demo 4 — tách lên 2 node app + PostgreSQL Managed Multi-AZ đẩy trần Tier 0 lên <code>99,960%</code>, giành lại <strong>+25,9 phút</strong> ngân sách tự lo và giảm cảnh báo từ 4 xuống còn 1 (chỉ còn nhóm <code>edge-cloudflare</code>). <em>Vì sao Demo 4 đặt Cloudflare là <code>99,99%</code> trong khi Kiến trúc 1 ở Demo 1 dùng <code>99,95%</code>?</em> Kiến trúc 1 của Demo 1 cố ý đặt cả 4 thành phần ở mức thận trọng <code>99,95%</code> để thử sức chuỗi nối tiếp xấu, còn Demo 4 (tương tự Kiến trúc 3 trong Demo 1) dùng giả định <code>99,99%</code> cho lớp biên Cloudflare <code>DEP-01</code> nên cho ra <code>99,99% × 99,98% × 99,99% = 99,960%</code> — nếu số đo thực tế lớp biên của bạn gần <code>99,95%</code> hơn, thay vào Demo 4 thì trần Tier 0 hạ xuống <code>99,920%</code>. Cái giá phải trả: tiền hạ tầng tăng rõ rệt (sẽ tính chi li ở Chương 2) và độ phức tạp vận hành nhiều máy.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết Bảng phụ thuộc một lần lúc làm báo cáo rồi bỏ quên trong Google Docs.</strong> Ba tháng sau, một bạn dev cài thêm SDK chống gian lận hoặc bắn thông báo bên thứ ba gọi đồng bộ ngay giữa <code>POST /api/bookings</code> mà không báo người vận hành. Bảng cũ vẫn ghi đẹp, tới sáng mở đăng ký dịch vụ kia sập thì trần Tier 0 lao thẳng xuống dưới 99,7%. Hãy lưu Bảng phụ thuộc dạng mã/YAML ngay trong kho Git và bắt buộc checklist Pull Request mỗi khi thêm tên miền gọi ra (outbound host) hoặc SDK mới.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Lưu Bảng phụ thuộc dưới dạng mã trong Git:</strong> Đội SRE/Platform giữ tệp cấu hình chuẩn (<code>dependencies.yaml</code> hoặc danh mục dịch vụ như <strong>Backstage</strong> — cổng quản lý danh mục dịch vụ mã nguồn mở lưu thông tin chủ sở hữu và phụ thuộc) ghi rõ từng phụ thuộc là <code>HARD</code>/<code>SOFT</code>/<code>ASYNC</code>, ngân sách timeout, fallback, người chịu trách nhiệm và link SLA nhà cung cấp. Mọi PR thêm lời gọi mạng ra ngoài đều phải cập nhật bảng này.</li>
<li><strong>Kỷ luật SLA đối ngoại luôn lỏng hơn SLO nội bộ:</strong> Công ty không bao giờ ký SLA với khách hàng chặt hơn SLO nội bộ, và không bao giờ đặt SLO nội bộ cao hơn trần phụ thuộc cứng. Quy trình làm việc với hợp đồng SLA khi sự cố thật xảy ra sẽ được học kỹ thêm ở khoá <a href="/courses/incident-response">Incident Response</a>.</li>
<li><strong>Hộp cát bắt buộc cho môi trường không phải production:</strong> Mọi phụ thuộc bên ngoài (kho đối tượng, email, SMS, thanh toán, LLM) đều bị chặn bằng lớp bảo vệ môi trường để máy dev/staging/CI không bao giờ chạm dữ liệu thật hay gửi email thật — chặn đứng vụ việc kiểu 10/10/2026 trên <code>cuongthai.com</code>.</li>
<li><strong>Công cụ cứu hộ nằm ngoài băng (out-of-band):</strong> Trang trạng thái, kênh gọi trực, sổ tay xử lý (runbook) và quyền sửa DNS khẩn cấp cố tình đặt trên nhà cung cấp <em>khác</em> với hệ thống chính để khi Cloudflare hay một vùng AWS sập, đội kỹ thuật không bị nhốt ngoài cửa chính hệ thống mình (bài học Meta 04/10/2021 và Cloudflare 18/11/2025; xem thêm <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Bài 6.3</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">Bài 12.3</a>).</li>
<li><strong>Phụ thuộc “mềm” chỉ được công nhận sau khi cắt thử:</strong> Trước khi có buổi diễn tập ngắt kết nối hoặc tiêm độ trễ (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">Bài 11.3</a>) chứng minh Tier 0 vẫn xanh khi phụ thuộc đó treo, đội SRE mặc định coi nó vẫn là rủi ro cứng tiềm ẩn.</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống — 08:10 sáng ngày mở đăng ký phòng lab LabFlow:</strong> Sinh viên đổ dồn vào <code>GET /api/rooms</code> và <code>POST /api/bookings</code>. Đột nhiên độ trễ p99 vọt quá 8 giây, khe worker đầy cứng và lỗi 502/503 tăng vọt. Log báo hai dấu hiệu cùng lúc: (a) ai đó vừa gộp nhầm một lời gọi đồng bộ tới cổng email SMTP bên thứ ba trên route đặt phòng và SMTP đang treo 12 giây mỗi lượt; (b) pool kết nối tới PostgreSQL chính bắt đầu báo timeout vì lượng request tồn đọng quá lớn. Thứ tự hành động:</p>
<ol>
<li><strong>Cắt ngay phụ thuộc mềm/bất đồng bộ đang treo (phút 0–2):</strong> Gạt công tắc ngắt / cờ tính năng (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Bài 3.5</a>) hoặc đẩy bản cấu hình nóng tắt lời gọi SMTP đồng bộ khỏi <code>POST /api/bookings</code>, chuyển sang hiện mã QR xác nhận ngay trên trình duyệt và ghi dòng Outbox gửi mail sau. Quan sát số khe worker giải phóng ngay lập tức.</li>
<li><strong>Kiểm tra ngân sách timeout và vách ngăn còn lại (phút 2–4):</strong> Soát số kết nối ra ngoài và thời gian phản hồi upstream ở nginx/app. Bảo đảm không còn phụ thuộc mềm nào (gợi ý AI, ảnh R2) đang giữ worker quá hạn 120–1.500 ms; gạt công tắc tắt ngay nếu độ trễ của nó đang vọt lên.</li>
<li><strong>Bảo vệ CSDL chính bằng Chế độ chỉ đọc nếu DB vẫn chập chờn (phút 4–7):</strong> Nếu PostgreSQL chính vẫn lỗi ghi hoặc đang chuyển dự phòng, bật chế độ chỉ đọc cho các route đọc (<code>GET /api/rooms</code>, lịch phòng) chạy từ bản chụp ấm trên Redis (<code>X-System-Mode: read-only</code>) và từ chối nhanh lệnh ghi bằng <code>503 READ_ONLY_MODE</code> + <code>Retry-After: 30</code> để người dùng ngừng bấm F5 liên tục và CSDL có khoảng thở phục hồi (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">Bài 3.4</a>).</li>
<li><strong>Báo tin trung thực qua kênh ngoài băng (phút 5–10):</strong> Đăng thông báo rõ ràng (“Lịch phòng vẫn xem được ở chế độ chỉ đọc; tạm ngưng ghi đặt phòng ~5 phút để ổn định CSDL; các lượt đã đặt thành công vẫn an toàn”) trên kênh không phụ thuộc vào chính máy chủ LabFlow đang quá tải.</li>
<li><strong>Mở ghi lại có kiểm soát và khoá lỗi trong CI (sau khi hồi phục):</strong> Khi CSDL ổn định, tắt Chế độ chỉ đọc, để worker Outbox xả hàng đợi email tồn đọng có giới hạn tốc độ (tránh dội bão lên SMTP), rồi đưa bước kiểm toán Bảng phụ thuộc vào CI để không bao giờ có PR nào kéo SMTP quay lại đường nóng Tier 0 nữa.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>[Intern / Fresher] “Nhà cung cấp cloud cam kết SLA 99,9%. Vậy công ty mình hứa luôn SLA 99,9% với khách hàng được không?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Không được. Thứ nhất, hệ thống mình có nhiều phụ thuộc cứng nối tiếp (DNS, proxy, app, CSDL); nhân các thành phần 99,9% lại lập tức kéo trần xuống dưới 99,9%, khiến ngân sách cho bug và deploy của chính đội mình bị âm. Thứ hai, SLA nhà cung cấp chỉ bồi hoàn một khoản tín dụng nhỏ tháng sau chứ không ngăn được mất doanh thu. Muốn hứa 99,9% an toàn thì các phụ thuộc cứng phải bền hơn một bậc (~99,99%) hoặc phải có dự phòng/suy giảm né được lúc chúng hỏng.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Nếu nhà cung cấp vi phạm SLA và bồi hoàn 25% tiền thuê thì sao vẫn không đủ?” (Trả lời: 25% hoá đơn minh hoạ của VPS 24 USD hay CSDL 180 USD — như ở Demo 1 — chẳng thấm vào đâu so với doanh thu mất trong giờ cao điểm và uy tín người dùng, chưa kể phải tự làm thủ tục claim trong hạn của hãng và rất nhiều lỗi chậm/hỏng cục bộ bị loại trừ khỏi SLA.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đáp “Được ạ, dùng AWS hay Cloudflare thì ít khi sập lắm” mà không làm phép nhân nối tiếp và nhầm lẫn giữa tiền bồi hoàn hợp đồng với độ sẵn sàng kỹ thuật.</li>
  </ul>
</li>
<li><strong>[Junior, 1–2 năm] “Phân biệt phụ thuộc cứng và mềm thế nào — và vì sao một phụ thuộc mềm vẫn có thể đánh sập toàn bộ hệ thống?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Phụ thuộc cứng là thứ chết thì hành trình chính không thể thành công trung thực (như PostgreSQL chính khi tạo đơn đặt phòng). Phụ thuộc mềm chỉ làm giàu trải nghiệm (như hộp gợi ý AI hay Redis cache) và API lõi vẫn trả <code>200</code> rút gọn được khi nó chết. Phụ thuộc mềm biến thành kẻ giết hệ thống khi gặp <em>hỏng xám (grey failure)</em> — treo im thay vì báo lỗi nhanh — mà bên gọi không có timeout chặt và vách ngăn đồng thời (bulkhead), làm kẹt sạch toàn bộ khe worker.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Sao bọc <code>try/catch</code> kèm timeout 30 giây vẫn chưa đủ?” (Trả lời: Dưới tải mô hình mở, thời gian để lấp kín toàn bộ khe worker tuân theo công thức <code>thời_gian_kẹt = số_khe ÷ tốc_độ_request_đến (RPS)</code> — theo Định luật Little, số khe cần giữ là <code>L = RPS × thời_gian_treo</code>. Với cấu hình Demo 2 gồm 6 khe và ~29 req/s, toàn bộ khe kẹt sau <code>6 ÷ 29 ≈ 0,2 giây</code>; còn ở hệ thống thật, con số phụ thuộc số khe và RPS thực tế — hễ <code>RPS × 30 s</code> vượt quá số khe, mọi request lõi đã ăn 503 hoặc client timeout từ lâu trước khi khối catch ở giây thứ 30 kịp chạy.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Trả lời máy móc “Redis luôn là mềm, CSDL luôn là cứng” mà không gắn vào từng hành trình cụ thể (ví dụ trang danh sách phòng đọc từ Redis snapshot có thể biến PostgreSQL thành mềm tạm thời, ngược lại nếu lưu phiên đăng nhập duy nhất trong Redis không dự phòng thì Redis lại thành cứng).</li>
  </ul>
</li>
<li><strong>[Mid-level, 2–3 năm] “Hãy thiết kế chiến lược timeout và dự phòng cho một API đứng sau Cloudflare, gọi ra hai cổng dịch vụ ngoài và PostgreSQL.”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Đầu tiên lập ngân sách timeout đầu–cuối nằm gọn dưới trần ~100 giây lỗi <code>524</code> của Cloudflare và ngưỡng kiên nhẫn người dùng — ví dụ nginx 8 giây, ngân sách tổng Express 6 giây, truy vấn PostgreSQL 1,5 giây, mỗi lượt gọi cổng ngoài 1,5 giây và tối đa 1 lần chuyển dự phòng để tổng trường hợp xấu nhất vẫn dưới 5 giây, kèm truyền thời hạn còn lại bằng <code>AbortSignal.any</code>. Thêm cầu dao cho từng cổng mở khi gặp <code>5xx</code>/timeout và lỗi xác thực (<code>401</code>/<code>403</code>) kèm dò lại định kỳ, nhưng tuyệt đối không mở cầu dao vì lỗi <code>400</code>/<code>422</code> do người dùng gửi sai và không mở cầu dao toàn cục khi gặp <code>429</code> (chỉ chuyển cổng cho lượt đó + backoff theo <code>Retry-After</code>). Các tác vụ AI dài quá ngân sách đồng bộ phải tách sang stream hoặc hàng đợi chạy nền.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Chuyện gì xảy ra nếu timeout trong Express dài hơn timeout của nginx?” (Trả lời: nginx ngắt kết nối trả <code>504</code>, người dùng bấm F5 gọi lại, còn Express vẫn chạy tiếp yêu cầu xác sống và giữ khoá CSDL — làm tải nhân lên đúng lúc hệ thống đang yếu.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Đặt thử lại 5 lần lùi dần theo cấp số nhân ngay trên luồng HTTP đồng bộ, đẩy độ trễ lên hơn 30 giây và gây bão timeout ở biên.</li>
  </ul>
</li>
<li><strong>[Senior, 3+ năm] “Làm sao đạt SLO cao hơn SLA của một nhà cung cấp bên dưới — và những phụ thuộc ẩn nào hay đánh úp đội vận hành ở quy mô lớn?”</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> Muốn vượt trần phụ thuộc nối tiếp phải phá vỡ chuỗi nối tiếp bằng 3 hướng: (1) đẩy ra bất đồng bộ (Outbox/hàng đợi), (2) giữ bản cục bộ/suy giảm (cache JWKS cục bộ, chế độ chỉ đọc từ Redis snapshot, <code>stale-while-revalidate</code> ở biên — cơ chế cache trả ngay bản cũ để giữ sẵn sàng rồi làm mới ở nền), hoặc (3) dự phòng song song độc lập (nhiều cổng AI, Multi-AZ/Multi-Region) đi kèm triệt tiêu <em>Shared Fate</em> (chung DNS, chung control plane, chung đợt đẩy cấu hình). Ở quy mô lớn, phụ thuộc bắc cầu ẩn (như DNS của DynamoDB ở AWS <code>us-east-1</code> tháng 10/2025 kéo sập cả EC2/NLB/Lambda) và phụ thuộc vòng tròn vào công cụ sửa lỗi (như Meta tháng 10/2021) mới là nguyên nhân gây sự cố kéo dài nhất — nên trang trạng thái, cảnh báo và đường vào ngoài băng bắt buộc tách miền lỗi độc lập.</li>
  <li><em>Câu đào sâu “vì sao?”:</em> “Chạy Multi-Region active-active rồi thì vì sao hai vùng vẫn có thể chết cùng lúc?” (Trả lời: Dùng chung control plane, đẩy tệp cấu hình toàn cầu không qua phát hành từng bước như vụ Cloudflare 11/2025, lỗi DNS toàn cầu, hoặc chạy cùng một bản migration phá vỡ lược đồ trên cả hai vùng.)</li>
  <li><em>Lỗi trả lời hay gặp:</em> Hô khẩu hiệu “dựng Multi-Cloud active-active cho mọi thứ” mà bỏ qua chi phí khổng lồ, bài toán đồng bộ dữ liệu và shared fate ở lớp điều khiển — trong khi tách phụ thuộc mềm và bật Chế độ chỉ đọc đã giải quyết phần lớn sự cố thực tế với chi phí thấp hơn nhiều.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Thử ép mục tiêu 99,95% và xem thực tế tiền bồi hoàn SLA (Demo 1):</strong> Chạy <code>TARGET_SLO=99.95 OUTAGE_MIN=180 PEAK_LOSS_PER_MIN=40 node chay/vhl-1-4-phu-thuoc/01-sla-boi-hoan-va-tran-slo.mjs</code>. Quan sát tổng thiệt hại nhảy lên <code>$7200.00</code> trong khi tiền credit của VPS 24 USD vẫn chỉ <code>$2.40</code> (bù <code>0.03%</code>), và Kiến trúc 3 tụt từ <code>KHA THI</code> xuống <code>CHAT (&lt;30% tu lo)</code> vì chỉ còn đúng <code>4.32 phut</code> cho mã của bạn.</li>
<li><strong>Cố tình phá vỡ luật ngân sách timeout (Demo 2):</strong> Chạy <code>SOFT_TIMEOUT_MS=800 node chay/vhl-1-4-phu-thuoc/02-phu-thuoc-mem-thanh-cung.mjs</code> (đặt timeout phụ thuộc mềm là <code>800 ms</code>, lớn hơn ngưỡng <code>600 ms</code> của client). So sánh SLI và p95 của Đợt B với lần chạy mặc định <code>120 ms</code> — tự giải thích vì sao ngay cả khi có vách ngăn bulkhead, đặt timeout tầng trong dài hơn tầng ngoài vẫn làm vỡ SLI.</li>
<li><strong>Tắt Chế độ chỉ đọc khi CSDL chính sập (Demo 3):</strong> Bảo đảm đã có tệp <code>cong-cu/redis-tam.mjs</code> từ Bài 0.1, rồi chạy <code>DISABLE_READ_ONLY=1 node chay/vhl-1-4-phu-thuoc/03-du-phong-cau-dao-va-chi-doc.mjs</code>. Kiểm tra Pha 2 thấy <code>GET /api/rooms</code> đổi từ <code>200 (redis-snapshot)</code> sang <code>503 (PRIMARY_DB_UNAVAILABLE)</code>, trong khi chuỗi 3 cổng AI ở Phần A vẫn giữ nguyên 5/5 lượt <code>HTTP 200</code>.</li>
<li><strong>Mô phỏng nâng cấp hạ tầng so với một PR kéo nhầm Email vào đồng bộ trên Bảng phụ thuộc LabFlow (Demo 4):</strong> Chạy <code>UPGRADE_PG_MULTIAZ=1 node chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs</code> để thấy ngân sách tự lo của Tier 0 bật từ <code>-4.3p (VUOT TRAN!)</code> lên <code>+25.9p (OK)</code> và số cảnh báo giảm từ <code>4</code> xuống <code>1</code>. Sau đó chạy <code>MOVE_EMAIL_SYNC=1 node chay/vhl-1-4-phu-thuoc/04-bang-phu-thuoc-labflow.mjs</code> để thấy chỉ một lời gọi email đồng bộ kéo trần Tier 0 tụt xuống <code>99.690%</code> (<code>-90.6p</code>) và đẩy tổng timeout tầng dưới từ <code>1580ms</code> lên <code>9580ms</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn đã tự tay chạy đủ cả 4 thí nghiệm trên máy mình, thấy Đợt B ở Bài 2 tụt từ <code>100.0%</code> SLI / <code>~124ms</code> p95 xuống còn <code>~80.0%</code> SLI / <code>~603ms</code> p95 khi <code>SOFT_TIMEOUT_MS=800</code>, thấy <code>GET /api/rooms -&gt; 503</code> ở Bài 3, và đối chiếu khớp <code>+25.9p (OK)</code> với <code>-90.6p (VUOT TRAN!)</code> ở Bài 4.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">SLA (Thoả thuận mức dịch vụ)</span><span class="v">Hợp đồng thương mại với nhà cung cấp ghi mức cam kết, cách đo hẹp, điều khoản loại trừ và mức bồi hoàn tín dụng — không phải bảo chứng kỹ thuật.</span></div>
<div class="kv"><span class="k">Service Credit (Tín dụng dịch vụ)</span><span class="v">Khoản giảm trừ phần trăm vào hoá đơn tháng sau khi nhà cung cấp vi phạm SLA; hiếm khi bù nổi một phần nhỏ thiệt hại kinh doanh thật.</span></div>
<div class="kv"><span class="k">Hard Dependency (Phụ thuộc cứng)</span><span class="v">Thành phần mà nếu nó hỏng thì hành trình người dùng không thể thành công trung thực ngay lúc đó; trực tiếp kéo trần SLO đi xuống.</span></div>
<div class="kv"><span class="k">Soft Dependency (Phụ thuộc mềm)</span><span class="v">Thành phần bổ trợ có thể bỏ qua hoặc lùi cấp mà không làm hỏng luồng lõi — chỉ thật sự mềm khi có đủ timeout, bulkhead và fallback.</span></div>
<div class="kv"><span class="k">Grey Failure (Hỏng xám)</span><span class="v">Kiểu hỏng tinh vi khi dịch vụ không báo lỗi nhanh mà treo hoặc chậm dữ dội, làm cạn khe xử lý của bên gọi nhanh hơn cả lỗi 500 rõ ràng.</span></div>
<div class="kv"><span class="k">Transitive &amp; Circular Dependency (Phụ thuộc bắc cầu &amp; vòng tròn)</span><span class="v">Phụ thuộc ẩn cách nhiều tầng (DNS DynamoDB sau EC2) hoặc công cụ cứu hộ lại dựa vào chính hệ thống đang hỏng (Meta 2021).</span></div>
<div class="kv"><span class="k">Timeout Budget (Ngân sách thời gian chờ)</span><span class="v">Phân bổ hạn mức thời gian dọc chuỗi gọi để tổng timeout và thử lại bên trong luôn nhỏ hơn hẳn ngưỡng cắt của proxy ngoài và người dùng.</span></div>
<div class="kv"><span class="k">Read-Only Mode (Chế độ chỉ đọc)</span><span class="v">Trạng thái suy giảm có chủ đích: phục vụ dữ liệu đọc từ bản chụp Redis/bản sao ấm và từ chối nhanh lệnh ghi bằng 503 + Retry-After khi CSDL chính chết.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>SLA của nhà cung cấp là công thức hoàn tín dụng tháng sau kèm nhiều điều khoản loại trừ — nó không bao giờ trả lại uptime hay doanh thu đã mất.</li>
<li>Luôn tính <strong>ngân sách tự lo còn lại</strong> (<code>Budget_target − Budget_hard_deps</code>): bốn phụ thuộc cứng 99,95% mắc nối tiếp đã khiến ngân sách tự lo của mục tiêu 99,9% bị âm trước cả khi mã của bạn có lỗi.</li>
<li>Một phụ thuộc mềm thiếu timeout chặt, vách ngăn đồng thời (bulkhead) và fallback đã kiểm chứng sẽ âm thầm biến thành phụ thuộc cứng khi hỏng xám (đo thật: <code>16,7%</code> so với <code>100,0%</code> SLI).</li>
<li>Bốn đòn bẩy thiết kế né phụ thuộc chết: ngân sách timeout chặt (dưới trần <code>524</code> ~100s của Cloudflare), dự phòng đa cổng có cầu dao phân biệt 401/403 và 5xx, chế độ chỉ đọc từ bản chụp Redis thật, và đẩy tác vụ phụ ra hàng đợi bất đồng bộ.</li>
<li>Cảnh giác phụ thuộc bắc cầu ẩn (AWS <code>us-east-1</code> 10/2025) và phụ thuộc vòng tròn ở công cụ cứu hộ (Meta 10/2021; trang trạng thái Cloudflare 11/2025) bằng cách tách công cụ ngoài băng sang miền lỗi độc lập.</li>
<li>Giữ Bảng phụ thuộc vận hành của LabFlow dưới dạng mã kiểm toán được trong Git để mọi SPOF trên 1 VPS, nhóm chung số phận và lời gọi đồng bộ lén lút đều bị lộ trước ngày cao điểm.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Service Level Objectives</span><span class="lc-sub">Chương gốc phân biệt rạch ròi SLI/SLO/SLA và lý do phải đặt SLO nội bộ chặt hơn cam kết bên ngoài để còn biên xử lý.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Implementing SLOs</span><span class="lc-sub">Hướng dẫn thực chiến phân bổ ngân sách lỗi theo chuỗi phụ thuộc và kiểm tra tính khả thi trước khi ký SLO.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Chuẩn thiết kế chịu hỏng phụ thuộc, cô lập miền lỗi (fault isolation), suy giảm nhẹ nhàng và kiến trúc Multi-AZ.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Bài viết kỹ thuật từ kỹ sư AWS về timeout, retry có jitter, tránh phụ thuộc vòng tròn và tách data plane khỏi control plane.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">🌩️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Official Postmortem — 18 November 2025 Outage</span><span class="lc-sub">Postmortem chính thức về tệp feature Bot Management vượt giới hạn 200 ở proxy FL2 và bài học phụ thuộc trang trạng thái.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/message/101925/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">AWS Official Summary — us-east-1 DynamoDB DNS Event (Oct 2025)</span><span class="lc-sub">Tóm tắt chính thức về điều kiện đua DNS Enactor làm rỗng DNS DynamoDB và lan bắc cầu sang EC2, NLB, Lambda, ECS/EKS, STS.</span></span>
</a>
<a class="link-card" href="https://engineering.fb.com/2021/10/05/networking-traffic/outage-details/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Meta Engineering — Details About the October 4, 2021 Outage</span><span class="lc-sub">Phân tích chính thức vụ ngừng 6 giờ minh hoạ bài học phụ thuộc vòng tròn khi công cụ sửa lỗi nằm trên chính mạng đang hỏng.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — 🧪 Lab 1: LabFlow SLO, Burn-Rate & Dependency Audit + Milestone 1|||1.5 — 🧪 Lab chương 1: Kiểm toán SLO, tốc độ đốt & phụ thuộc + 🛠 Mốc dự án 1",
      slug: "vhl-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực hành toàn Chương 1: sửa 5 lỗ hổng độ tin cậy trên LabFlow (trần phụ thuộc, SLI access log & hàng đợi Redis, cảnh báo đa cửa sổ, cổng phát hành khi đóng băng, cách ly phụ thuộc mềm & chế độ chỉ đọc) và chốt Hồ sơ Mốc dự án 1.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · 🧪 Lab 1 &amp; 🛠 Course Project Milestone 1</span>
<h2>Turn LabFlow’s reliability into an enforced contract — pass 5 SLO gates and lock Milestone 1</h2>
<p class="lead">Across Chapter 1 you calculated what every nine costs, chose user-journey SLIs, wired multi-window burn-rate alerts and error-budget freezes, and audited provider SLAs and dependencies. Now connect all four lessons into one timed reliability audit on LabFlow: run a broken starter that fails 0/5 gates, harden every mechanism with real Redis and HTTP proofs, and publish Milestone 1 for your chosen project track.</p>

<div class="callout ok">
  <p>↪ Built on <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a> (nines, downtime minutes, MTTR ceiling &amp; dependency math), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a> (CUJ SLIs, access-log filtering, pooled percentiles &amp; Redis queue SLIs), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lesson 1.3</a> (multi-window burn-rate alerts, traffic floors &amp; release gates under freeze), and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a> (provider SLA math, soft-dependency isolation &amp; read-only snapshots). For earlier foundational concepts already taught on the site, see <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design 8.6</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>, and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Logs A–Z 10.2</a> — this lab integrates all five operational enforcement mechanisms end to end.</p>
</div>

<h3>1. Real-world scenario: signing LabFlow’s first Reliability Contract</h3>
<p>Think of this lab like running an <strong>airline timetable and dispatch contract</strong>: publishing “99.99% on-time departures” on a billboard means nothing if the airport has only one runway, your delay meter averages quiet midnight hours with rush-hour traffic, the fog siren wakes pilots at 03:00 for a single delayed bag, and a broken coffee machine in the lounge stops planes from taking off.</p>
<p>Two weeks before FPTU’s semester lab registration opening, the faculty dean asks your team to sign a formal <strong>Reliability Contract</strong> for <strong>LabFlow</strong>. Your current draft promises <strong>99.99%</strong> on a single 6 GB VPS, measures a single naive HTTP average across all routes, runs a single-window 1-hour alert, uses a half-built release gate, and wraps a hanging recommendation call in bare <code>try/catch</code>. Real production systems have paid dearly for every single one of those shortcuts: on <code>cuongthai.com</code>, a misbuilt Docker image caused ~7 minutes of 502 on 18/08/2026 (~16% of a 99.9% monthly budget in one shot), Cloudflare cuts requests over ~100–125 s with <code>524</code>, and concurrent desktop releases on 19–20/08/2026 collided 11 times in 4.5 hours; at global scale, unvalidated config/content changes caused outages at CrowdStrike (19/07/2024, ~8.5 million Windows machines per Microsoft) and Cloudflare (18/11/2025), while single-region and circular dependencies cascaded at AWS <code>us-east-1</code> (19–20/10/2025) and Meta (04/10/2021).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gate 1 · Feasibility (1.1 + 1.4)</span><span class="lz-v">Fix impossible <code>99.99%</code> promise: decouple sync SMTP to <code>ASYNC</code>, remove <code>single-vps-6gb</code> Shared Fate with PG Multi-AZ, align Tier 0 SLO to <code>99.9%</code> (using assumed lab numbers — substitute real contract SLAs!) with positive <code>Budget_self</code> &gt; 0 and <code>MTTR &lt; Budget_self</code></span></div>
  <div class="lz-layer"><span class="lz-k">Gate 2 · Honest SLIs (1.2)</span><span class="lz-v">Filter <code>/api/bookings</code> valid events from JSONL access logs (exclude <code>/healthz</code> &amp; bot <code>404</code>, count <code>5xx</code>/<code>524</code>/<code>499</code>, compute true pooled <code>p99</code>) + fix Redis 8.2.2 queue E2E &amp; 0 DLQ</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 3 · Burn Alerts (1.3)</span><span class="lz-v">Replace noisy single-window <code>1h</code> alert with multi-window <code>FAST_PAGE</code> (<code>1h &amp; 5m &gt;= 14.4x</code>) + <code>MED_PAGE</code> (<code>6h &amp; 30m &gt;= 6.0x</code>) + <code>MIN_EVENTS_5M = 40</code> traffic floor</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 4 · Release Gate (1.3)</span><span class="lz-v">Enforce <code>RED (FREEZE)</code> on live HTTP gate + SQLite audit ledger: block <code>FEATURE</code>, <code>CONFIG_CHANGE</code>, and fake <code>SECURITY_P0</code>; allow verified <code>SECURITY_P0</code> &amp; <code>RELIABILITY_FIX</code></span></div>
  <div class="lz-layer"><span class="lz-k">Gate 5 · Isolation &amp; Read-Only (1.4)</span><span class="lz-v">Isolate a 650 ms hanging soft dependency with <code>90 ms</code> timeout + <code>3</code>-slot bulkhead under Worker open load (<code>SLI = 100%</code>) + serve <code>200 read-only</code> from Redis 8.2.2 snapshot when Primary DB dies (<code>POST =&gt; 503</code>)</span></div>
</div>

<h3>2. Lab workflow and numbered requirements</h3>
<p>Run this as a timed SRE readiness exercise. Target time: <strong>45–60 minutes</strong> to patch all 5 gates in code, plus <strong>20–30 minutes</strong> to complete and validate Milestone 1 for your chosen course project track.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Run broken starter</span><span class="lz-d">Run <code>01-khoi-dau-chuong-1-hong.mjs</code> and record all 5 failing metrics (0/5).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fix Gates 1–3</span><span class="lz-d">Fix dependency ceiling, access-log + Redis queue SLIs, and multi-window burn-rate alerts.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix Gates 4–5</span><span class="lz-d">Harden the HTTP Release Gate (SQLite ledger) and add timeout + bulkhead + Redis snapshot read-only mode.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify 5/5 PASS</span><span class="lz-d">Run your patched script and confirm all 5 gates print <code>DAT</code> with real before/after proof.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Lock Milestone 1</span><span class="lz-d">Customize <code>03-moc-du-an-1-kiem-duyet.mjs</code> for your project track until it scores 10/10.</span></div>
</div>

<ol>
  <li><strong>Gate 1 — SLO feasibility &amp; dependency ceiling (Lessons 1.1 &amp; 1.4):</strong> Re-architect LabFlow Tier 0 so it never promises an impossible <code>99.99%</code> (<code>4.32 min/30d</code>) on a single VPS with synchronous SMTP. Move <code>DEP-04</code> (SMTP Email) to <code>ASYNC</code> (outbox/queue), move PostgreSQL to a separate failure domain (Managed Multi-AZ) so Tier 0 hard dependencies have <code>0</code> Shared Fate clusters, and set Tier 0 SLO to <code>99.9%</code> (<code>43.20 min/30d</code>). <em>Important modeling note:</em> the component figures in this lab (Cloudflare <code>0.9999</code>, App <code>0.9995</code>, PG Multi-AZ <code>0.9999</code>) are <strong>assumed numbers for calculation</strong>, not real vendor contracts (managed PG Multi-AZ SLAs are typically <code>99.95%</code>, while Cloudflare Enterprise promises <code>100%</code>, not <code>99.99%</code>). With PG at <code>0.9995</code>, the ceiling drops to <code>≈ 99.89%</code> (<code>99.890%</code>) and <code>Budget_self ≈ -4.30 min</code> (<code>≈ -4 min</code>) — always substitute the real SLAs from your vendor contracts! Also enforce <strong><code>MTTR &lt; Budget_self</code></strong> (not total <code>43.20 min</code> budget): because starter manual <code>MTTR = 13.0 min</code> exceeds <code>Budget_self = +12.96 min</code> (one manual incident burns the team’s entire self-managed budget!), either cut manual MTTR below <code>12.96 min</code> (e.g., to <code>10.0 min</code> via runbook + automated rollback) or relax Tier 0 SLO.</li>
  <li><strong>Gate 2 — Honest access-log &amp; Redis queue SLI engine (Lesson 1.2):</strong> Read <code>chay/vhl-1-5-lab/labflow-c1-access.jsonl</code> (1,620 lines across 4 windows). Filter strictly to valid <code>/api/bookings</code> user traffic (excluding <code>/healthz</code> and bot <code>404</code> scanners), count HTTP <code>5xx</code>, <code>524</code>, and <code>499</code> as bad events, and compute the true <strong>pooled <code>p99</code></strong> from all raw booking latencies (never average per-window <code>p99</code>s!). On the live <strong>Redis 8.2.2</strong> demo queue (which simulates <code>35 ms</code> worker time so the lab runs fast), validate invalid payloads upfront (reject with HTTP <code>400</code> before enqueueing so <code>DLQ = 0</code>) and run 4 concurrent workers so <strong>local demo</strong> <code>E2E &lt;= 350 ms</code> reaches <code>&gt;= 99%</code> and <code>Max Lag &lt;= 350 ms</code> (note: real production email delivery over external SMTP in Milestone 1 uses a realistic threshold of <code>E2E &lt;= 30 s</code>).</li>
  <li><strong>Gate 3 — Multi-window burn-rate alerting on 48h logs (Lesson 1.3):</strong> Read <code>chay/vhl-1-5-lab/labflow-c1-48h.jsonl</code> (2,880 minute buckets containing 3 realistic events: 03:04 low-traffic trap of 4/20 errors, a 12-minute 15% outage, and a 6-hour 0.8% slow leak = <code>8x</code> burn). Implement <code>FAST_PAGE</code> (<code>1h &amp; 5m &gt;= 14.4x</code>) AND <code>MED_PAGE</code> (<code>6h &amp; 30m &gt;= 6.0x</code>) guarded by <code>MIN_EVENTS_5M = 40</code> (and <code>240</code> for 30m). Pass criteria: <code>0</code> false pages at 03:00, Event B detected in <code>&lt;= 6 min</code> and auto-reset in <code>&lt;= 5 min</code> after recovery, and Event C caught by <code>MED_PAGE</code>.</li>
  <li><strong>Gate 4 — Live HTTP Release Gate under frozen budget (Lesson 1.3):</strong> Harden the <code>node:http</code> Release Gate when error budget is <code>RED (-12%)</code> so it blocks both <code>FEATURE</code> and <code>CONFIG_CHANGE</code> (<code>403 BLOCKED_FREEZE</code>), blocks forged <code>SECURITY_P0</code> missing valid ticket/approver/smoke-test (<code>403 BLOCKED_INVALID_SECURITY</code>), allows verified <code>SECURITY_P0</code> (<code>CVE-…</code>/<code>SEC-…</code>/<code>GHSA-…</code> + Security Lead + smoke-test) and <code>RELIABILITY_FIX</code> (<code>PM-…</code> + smoke-test), and records all <code>5/5</code> decisions in the <code>node:sqlite</code> <code>release_audit</code> table.</li>
  <li><strong>Gate 5 — Soft-dependency isolation &amp; Redis read-only snapshot (Lesson 1.4):</strong> Under open-model load from an independent <code>Worker</code> thread (40 requests, 25 ms apart) hitting <code>GET /api/rooms</code> (6 worker slots) while the soft Recommendation service hangs for 650 ms, wrap the soft call in a <code>90 ms</code> timeout (<code>AbortSignal.timeout</code>) + <code>3</code>-slot bulkhead + empty-array fallback so Tier 0 stays at <code>SLI &gt;= 99%</code> and <code>p95 &lt; 150 ms</code>. In Phase 2 (Primary DB down), serve <code>GET /api/rooms</code> as HTTP <code>200</code> with header <code>X-LabFlow-Mode: read-only</code> from a real <strong>Redis 8.2.2</strong> snapshot while failing <code>POST /api/bookings</code> fast with HTTP <code>503 READ_ONLY_MODE</code>.</li>
  <li><strong>Deliverable 6 — Milestone 1 Operations Dossier:</strong> Apply all Chapter 1 artifacts (CUJ SLIs, tiered SLOs, Dependency Register, multi-window alerts, co-signed Error Budget Policy, and live gate proofs) to your registered course project track and pass the 10-point scorecard.</li>
</ol>

<div class="callout ok">
  <p><strong>Quick formula refresher for Gate 3 (Burn Rate):</strong> <code>burn_rate = error_rate ÷ (1 − SLO)</code>. With <code>SLO = 99.9%</code>, the allowed error rate is <code>1 − 0.999 = 0.1%</code> (<code>0.001</code>), so Event C’s <code>0.8%</code> error rate burns at <code>0.8% ÷ 0.1% = 8x</code> — high enough to trip <code>MED_PAGE (&gt;= 6.0x)</code> yet strictly below <code>FAST_PAGE (14.4x)</code>, which is why a single <code>14.4x</code> alert misses it. <em>Rule of thumb (30 days = 720 hours):</em> <code>14.4x</code> for <code>1h</code> burns <code>2%</code> of the monthly budget (<code>14.4 / 720</code>), and <code>6x</code> for <code>6h</code> burns <code>5%</code> (<code>6 × 6 / 720</code>).</p>
</div>

<h3>3. Starter code (runs for real — and fails all 5 gates)</h3>
<p>This starter script requires <code>cong-cu/redis-tam.mjs</code> built in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Lesson 0.1</a>, <code>ioredis</code>, a local <code>redis-server</code>, and Node 22.13+ (built-in <code>node:sqlite</code>; Node 22.5–22.12 requires <code>--experimental-sqlite</code>). Below are the five broken blocks inside <code>chay/vhl-1-5-lab/01-khoi-dau-chuong-1-hong.mjs</code>:</p>

<pre><code class="language-javascript">// chay/vhl-1-5-lab/01-khoi-dau-chuong-1-hong.mjs (key broken sections)
// Requires cong-cu/redis-tam.mjs from Lesson 0.1 and ioredis.

// FLAW 1: Promises 99.99% on 1 VPS with synchronous SMTP (HARD), Shared Fate, and MTTR &gt;= Budget_self
// Note: avail numbers below are ASSUMED modeling figures for the lab; replace with real vendor contract SLAs!
const sloTarget = 99.99; // 4.32 min/30d; manual MTTR = 13.0 min (&gt;= Budget_self!)
const deps = [
  { id: 'DEP-01', name: 'Cloudflare Proxy', type: 'HARD', avail: 0.9999, host: 'edge-cf' },
  { id: 'DEP-02', name: 'App Express + nginx', type: 'HARD', avail: 0.9995, host: 'single-vps-6gb' },
  { id: 'DEP-03', name: 'PostgreSQL 1 node', type: 'HARD', avail: 0.9995, host: 'single-vps-6gb' },
  { id: 'DEP-04', name: 'SMTP Email (dong bo!)', type: 'HARD', avail: 0.9980, host: 'third-party-smtp' },
];

// FLAW 2: Mixes /healthz &amp; bot 404 into one naive average, ignores 499, averages per-window p99s
const naiveGood = accessRows.filter((r) =&gt; r.status &lt; 500).length;
const naiveAvail = (naiveGood / accessRows.length) * 100;
const winP99s = [0, 1, 2, 3].map((w) =&gt;
  percentile(accessRows.filter((r) =&gt; r.win === w &amp;&amp; r.route === '/api/bookings').map((r) =&gt; r.ms), 99)
);
const avgOfP99 = winP99s.reduce((a, b) =&gt; a + b, 0) / winP99s.length;

// FLAW 3: Single-window 1h alert, no MIN_EVENTS_5M traffic floor, no 6h&amp;30m slow-leak rule
const firing = w1h.burn &gt;= 14.4;

// FLAW 4: Release gate only blocks FEATURE; lets CONFIG_CHANGE &amp; fake SECURITY_P0 slip through, no SQLite audit
if (currentBudgetPct &lt;= 0 &amp;&amp; p.type === 'FEATURE') {
  res.writeHead(403, { 'Content-Type': 'application/json' });
  return res.end(JSON.stringify({ decision: 'BLOCKED_FREEZE' }));
}
res.writeHead(200, { 'Content-Type': 'application/json' });
return res.end(JSON.stringify({ decision: 'ALLOWED_BY_BROKEN_GATE' }));

// FLAW 5: Bare try/catch with NO timeout and NO bulkhead on 650 ms hanging soft dependency;
//         no Redis snapshot fallback when Primary DB dies
let tips = [];
try {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{RECO_PORT}/tips&#96;);
  tips = (await r.json()).tips;
} catch {}</code></pre>

<p>Run the starter as-is (measured on authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, single run — latency/lag numbers on your machine will vary slightly):</p>
<pre><code class="language-bash">node chay/vhl-1-5-lab/01-khoi-dau-chuong-1-hong.mjs</code></pre>
<div class="out">=== LAB 1 — MA KHOI DAU (BAN CHUA SUA, CO 5 LO HONG CHUONG 1) ===
May do: darwin arm64, Node v26.8.1, Redis 8.2.2

[Cong 1 — Kha thi SLO &amp; Tran phu thuoc (Bai 1.1 + 1.4)]
  SLO hua: 99.99% (ngan sach 4.32 phut/30 ngay) | MTTR xu ly tay: 13.0 phut (&gt;= Budget_self!)
  Tran phu thuoc cung (so gia dinh): 99.690% | Ngan sach tu lo (Budget_self): -129.49 phut | Shared Fate: single-vps-6gb
  Ket qua: TRUOT (SLO 99.99% vuot tran 99.690%, am ngan sach -129.49p, MTTR &gt;= Budget_self, chung VPS + SMTP dong bo)

[Cong 2 — Tinh SLI tu access log JSONL &amp; Hang doi Redis 8.2.2 (Bai 1.2)]
  Bao cao NGAY THO (SAI): Avail=98.46% (tron /healthz &amp; bot 404, bo qua 499) | TB(p99)=355.5 ms
  Hang doi Redis (1 worker, khong validate): HTTP 202=100.00% | E2E &lt;=350ms=29.17% | Max Lag=838.8 ms | DLQ=3/24 (Correctness=87.50%)
  Ket qua: TRUOT (SLI ngay tho che giau loi dat phong + avg(p99) sai + hang doi tac &amp; DLQ)

[Cong 3 — Canh bao toc do dot tren 48 gio log JSONL (Bai 1.3)]
  Quy tac don cua so 1h (&gt;=14.4x): Bao dong gia 3h sang=CO (NO OAN!) | Treo coi sau Su kien B=55 phut | Bat ro ri 6h (0.8%)=BO SOT!
  Ket qua: TRUOT (no oan luc 3h sang, treo coi 55 phut sau hoi phuc va bo sot ro ri cham)

[Cong 4 — Cong phat hanh HTTP khi ngan sach RED -12% (Bai 1.3)]
  Ket qua: rel-201(FEATURE)=403 | rel-202(CONFIG_CHANGE)=200 | rel-203(SECURITY_P0)=200 | rel-204(SECURITY_P0)=200 | rel-205(RELIABILITY_FIX)=200
  So ban ghi trong so kiem toan SQLite: 0/5
  Ket qua: TRUOT (de lot CONFIG_CHANGE va SECURITY_P0 gia mao, khong ghi so kiem toan)

[Cong 5 — Cach ly phu thuoc mem 650ms (Worker tai mo) &amp; Che do chi doc (Bai 1.4)]
  Pha 1 (40 req tai mo, 6 khe worker): 200=0/40 | 503=28 | Timeout=12 | SLI=0.0% | p95=502.4 ms
  Pha 2 (DB chinh chet): GET /api/rooms =&gt; HTTP 500 | POST /api/bookings =&gt; HTTP 500
  Ket qua: TRUOT (phu thuoc mem keo sap API loi + khong co snapshot doc khi DB chinh chet)

&gt;&gt;&gt; TONG KET KIEM DUYET BAN KHOI DAU: 0/5 cong DAT — CHUA DU CHUAN HOP DONG SLO &lt;&lt;&lt;</div>

<p>Read those five failures together — this is how real teams fool themselves before launch: Gate 1’s promise is mathematically impossible by <strong>-129.49 minutes</strong>; Gate 2’s naive dashboard claims <code>98.46%</code> and <code>355.5 ms</code> while real booking availability is <code>96.50%</code> and true pooled <code>p99</code> is <strong>950 ms</strong> (almost 3× worse!) and the email queue is failing 70%+ of E2E SLIs; Gate 3 wakes on-call falsely at 03:04, stays stuck ringing <strong>55 minutes</strong> after Event B recovers, and completely misses a 6-hour slow leak; Gate 4 lets config changes and fake security labels straight into production; and Gate 5’s “soft” recommendation service drives core <code>GET /api/rooms</code> down to <strong>0.0% SLI</strong>!</p>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Averaging per-window <code>p99</code>s and diluting user errors with <code>/healthz</code>.</strong> Percentiles are non-additive: taking the average of three quiet-hour <code>p99</code>s (<code>~74 ms</code>) and one peak-hour <code>p99</code> (<code>1,200 ms</code>) gives <code>355.5 ms</code> — hiding nearly <strong>600 ms</strong> of real tail pain (true pooled <code>p99 = 950 ms</code>). Worse, mixing 500 synthetic <code>/healthz</code> 200s and 120 bot <code>404</code>s into your booking availability masks a <code>3.50%</code> booking failure rate (<code>96.50%</code>) behind a prettier <code>98.46%</code>! Always filter to valid user events per CUJ and pool raw observations (or histogram buckets) before computing percentiles.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Wrapping a soft dependency in <code>try/catch</code> and calling it “isolated”.</strong> When a soft dependency does not crash fast — instead it suffers a <strong>grey failure</strong> (hanging for 650 ms) — <code>try/catch</code> never even triggers! By Little’s Law (<code>occupied_slots = RPS × hang_time</code>), 40 RPS × 0.65 s = 26 slots needed on a 6-slot server, instantly starving every worker and driving core <code>GET /api/rooms</code> to <strong>0.0% SLI</strong> (28× <code>503</code> + 12× client timeouts). A dependency is truly soft only when bounded by a short timeout (strictly smaller than the outer client timeout!), a bulkhead cap, and a clean fallback.</p>
</div>

<h3>4. Three-level hints (open one level at a time)</h3>
<p>Copy <code>01-khoi-dau-chuong-1-hong.mjs</code> into your own working file and patch Gates 1–5 yourself before reading the reference solution.</p>

<div class="callout warn">
  <h4>Hint Level 1 — Direction (what mechanism fixes each gate)</h4>
  <ul>
    <li><strong>Gate 1:</strong> Change SMTP (<code>DEP-04</code>) to <code>type: 'ASYNC'</code> so it leaves the Tier 0 serial chain, move PostgreSQL (<code>DEP-03</code>) to a separate host/failure domain (<code>managed-pg-multiaz</code>, lab modeling assumption <code>0.9999</code> — remember to check sensitivity with typical <code>0.9995</code> SLA!), set <code>SLO_TARGET = 99.9</code> (<code>43.20 min/30d</code>), change the pass check to <code>humanMttrMin &lt; budgetSelfMin</code>, and lower manual MTTR from <code>13.0 min</code> to <code>10.0 min</code> (via runbook + automated rollback) so it fits inside <code>Budget_self (+12.96 min)</code> — or relax SLO if MTTR cannot drop below <code>Budget_self</code>.</li>
    <li><strong>Gate 2:</strong> Filter <code>accessRows</code> to <code>r.route === '/api/bookings' &amp;&amp; !r.bot</code>; count <code>r.status &gt;= 500 || r.status === 499</code> as bad; compute <code>percentile(validBooking.map(r =&gt; r.ms), 99)</code> on the pooled array. For Redis, reject empty emails upfront before <code>LPUSH</code> (HTTP 400) and run 4 async worker loops via <code>Promise.all</code>.</li>
    <li><strong>Gate 3:</strong> Compute four rolling windows at each minute (<code>5m</code>, <code>30m</code>, <code>1h</code>, <code>6h</code>). Require BOTH long AND short windows to cross the burn threshold AND require minimum traffic (<code>w5m.t &gt;= 40</code> for <code>FAST_PAGE</code>, <code>w30m.t &gt;= 240</code> for <code>MED_PAGE</code>).</li>
    <li><strong>Gate 4:</strong> When <code>currentBudgetPct &lt;= 0</code>, default-deny everything (including <code>CONFIG_CHANGE</code>!), allow <code>SECURITY_P0</code> only with a valid ticket regex + verified approver + <code>smokeTestPassed === true</code>, allow <code>RELIABILITY_FIX</code> only with <code>PM-…</code> + smoke-test, and <code>INSERT</code> every decision into SQLite <code>release_audit</code>.</li>
    <li><strong>Gate 5:</strong> Add a <code>softInflight &lt; 3</code> bulkhead + <code>AbortSignal.timeout(90)</code> around the <code>fetch</code> to <code>RECO_PORT</code>, falling back to <code>tips = []</code>. Pre-save a JSON snapshot to Redis (<code>EX 300</code>) and read it when <code>primaryDbDown === true</code> for <code>GET /api/rooms</code> (returning <code>200</code> + <code>X-LabFlow-Mode: read-only</code>) while <code>POST /api/bookings</code> returns <code>503 READ_ONLY_MODE</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Hint Level 2 — Concrete edge cases to get right</h4>
  <ul>
    <li><strong>Gate 2 latency numerator:</strong> A request that returns <code>500</code> in <code>180 ms</code> is fast, yet it is <em>not</em> a good event! Your Latency SLI numerator must require <code>r.status &lt; 500 &amp;&amp; r.status !== 499 &amp;&amp; r.ms &lt;= 300</code>.</li>
    <li><strong>Gate 3 traffic floor on 30m:</strong> If you put <code>MIN_EVENTS_5M = 40</code> only on <code>FAST_PAGE</code> and forget <code>w30m.t &gt;= MIN_EVENTS_5M * 6</code> on <code>MED_PAGE</code>, a tiny 03:00 trickle can still trigger <code>MED_PAGE</code>! Guard both pairs.</li>
    <li><strong>Gate 4 production boundary:</strong> In this local lab, <code>approver</code> arrives in the JSON payload for simplicity — in production you must NEVER trust an approver field from a client body; verify identity via GitHub Environments required reviewers, <code>CODEOWNERS</code>, or signed CI/CD OIDC tokens.</li>
    <li><strong>Gate 5 inner vs. outer timeout:</strong> The open-model Worker client times out at <code>500 ms</code>. If your inner soft timeout is <code>600 ms</code> (larger than the outer timeout), the client gives up before your fallback runs — causing zombie work and dropping SLI! Keep inner timeout well below outer timeout (<code>90 ms &lt; 500 ms</code>).</li>
  </ul>
</div>

<div class="callout ok">
  <h4>Hint Level 3 — Near-solution skeleton for multi-window burn rate &amp; soft-dependency bulkhead</h4>
  <pre><code class="language-javascript">// Gate 3: Multi-window multi-burn-rate + traffic floor
const fastPage = w5m.t &gt;= MIN_EVENTS_5M &amp;&amp; w1h.burn &gt;= 14.4 &amp;&amp; w5m.burn &gt;= 14.4;
const medPage  = w30m.t &gt;= MIN_EVENTS_5M * 6 &amp;&amp; w6h.burn &gt;= 6.0 &amp;&amp; w30m.burn &gt;= 6.0;

// Gate 5: Bulkhead (3 slots) + short timeout (90 ms) + graceful fallback
let tips = [], degraded = false;
if (softInflight &lt; SOFT_BULKHEAD) {
  softInflight++;
  try {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{RECO_PORT}/tips&#96;, {
      signal: AbortSignal.timeout(SOFT_TIMEOUT_MS),
    });
    if (r.ok) tips = (await r.json()).tips;
    else degraded = true;
  } catch { degraded = true; }
  finally { softInflight--; }
} else {
  degraded = true; // Bulkhead full -&gt; fail fast, keep core /api/rooms fast!
}</code></pre>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Pass requirement (verifiable)</th><th>Common deduction</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1: Feasibility &amp; Dependency Ceiling</strong></td><td>1.5</td><td>SMTP decoupled to <code>ASYNC</code>, PG Multi-AZ removes <code>single-vps-6gb</code> Shared Fate (<code>0</code> clusters), Tier 0 SLO <code>99.9%</code> has <code>Budget_self &gt; 0</code> (<code>+12.96 min</code> under lab assumed availabilities; plus sensitivity note for PG <code>0.9995</code> ⇒ <code>-4.30 min</code>) and <code>MTTR &lt; Budget_self</code> (e.g., <code>10.0 min &lt; 12.96 min</code>, or relaxed SLO)</td><td>Keeping 99.99% on 1 VPS, leaving SMTP synchronous, or comparing MTTR against total <code>43.20 min</code> instead of <code>Budget_self</code> (-1.0)</td></tr>
    <tr><td><strong>Gate 2: Honest Access-Log &amp; Redis Queue SLIs</strong></td><td>2.0</td><td><code>valid = 1000</code> (excludes <code>/healthz</code> &amp; bot <code>404</code>), counts <code>5xx</code>/<code>524</code>/<code>499</code>, true pooled <code>p99 = 950 ms</code>; local Redis demo queue rejects 3 bad payloads upfront (<code>DLQ = 0</code>), 4 workers keep demo <code>E2E &lt;= 350 ms</code> at <code>&gt;= 99%</code> and <code>Max Lag &lt;= 350 ms</code> (real SMTP email in Milestone 1 uses <code>&lt;= 30 s</code>)</td><td>Averaging per-window <code>p99</code>s or counting fast 500s as good latency (-1.0)</td></tr>
    <tr><td><strong>Gate 3: Multi-Window Burn-Rate Alerts</strong></td><td>1.5</td><td><code>0</code> false pages at 03:00 (<code>MIN_EVENTS_5M = 40</code>), Event B detected in <code>&lt;= 6 min</code> &amp; auto-reset in <code>&lt;= 5 min</code>, Event C caught by <code>MED_PAGE</code></td><td>Missing traffic floor or forgetting <code>MED_PAGE</code> (-1.0)</td></tr>
    <tr><td><strong>Gate 4: Live HTTP Release Gate + Audit Ledger</strong></td><td>1.5</td><td>Under <code>RED (-12%)</code>: blocks <code>FEATURE</code>, <code>CONFIG_CHANGE</code>, and fake <code>SECURITY_P0</code>; allows verified <code>SECURITY_P0</code> &amp; <code>RELIABILITY_FIX</code>; logs <code>5/5</code> rows in SQLite</td><td>Allowing <code>CONFIG_CHANGE</code> during freeze or skipping audit rows (-1.0)</td></tr>
    <tr><td><strong>Gate 5: Soft-Dep Isolation &amp; Read-Only Mode</strong></td><td>1.5</td><td>Under 650 ms hang + Worker open load: <code>SLI &gt;= 99%</code>, <code>p95 &lt; 150 ms</code>; when Primary DB dies: <code>GET =&gt; 200 read-only</code> (Redis snapshot), <code>POST =&gt; 503 READ_ONLY_MODE</code></td><td>Setting inner timeout &gt; outer timeout or silently returning 200 on failed writes (-1.0)</td></tr>
    <tr><td><strong>Milestone 1 SLO &amp; Dependency Dossier</strong></td><td>2.0</td><td>Customized <code>03-moc-du-an-1-kiem-duyet.mjs</code> for your registered track scores <code>&gt;= 8/10</code> (aim for <code>10/10</code>) with co-signed policy and real machine proofs</td><td>Copy-pasting LabFlow numbers without updating CUJs/dependencies (-1.0)</td></tr>
  </tbody>
</table>

<h3>How companies do this</h3>
<ul>
  <li><strong>Quarterly SLO Feasibility Review:</strong> Mature SRE teams refuse to accept an SLO target in a slide deck until a script checks the serial/parallel dependency graph and proves <code>Budget_self &gt; 0</code> — if product wants another nine, the spreadsheet shows the exact multi-AZ/on-call budget required up front.</li>
  <li><strong>SLO-as-code &amp; automated CI/CD release gates:</strong> Instead of arguing in Slack when error budget hits zero, teams store SLO specs and burn-rate rules in Git (e.g., Sloth/OpenSLO) and wire the deployment pipeline to query remaining budget automatically, enforcing the pre-signed freeze and security exception rules on every merge.</li>
  <li><strong>Adversarial angle (budget-burn &amp; slow-dependency attacks):</strong> Attackers can exploit unguarded SLO pipelines in two ways: (1) flooding public endpoints to manufacture <code>5xx</code>/<code>429</code> noise that burns your error budget and forces a permanent feature freeze, or (2) hitting a route backed by an unbounded soft dependency to amplify a tiny request rate into complete worker-slot exhaustion. Filtering bot traffic properly at the edge, enforcing strict per-IP rate limits, and isolating every soft dependency behind short timeouts and bulkheads close both attack surfaces.</li>
</ul>

<h3>🧯 If it breaks during peak traffic</h3>
<p><strong>Scenario:</strong> It is 08:06 on FPTU registration day. <code>FAST_PAGE</code> fires at <code>22x</code> burn rate on LabFlow, the soft AI schedule-suggestion gateway is stalling at 3 seconds, the Product Manager messages Slack asking to ship a “tiny banner config tweak”, and 2 minutes later Primary PostgreSQL briefly drops connections during a failover.</p>
<ol>
  <li><strong>Cut the hanging soft dependency immediately (0–30 s):</strong> Confirm the bulkhead/timeout is shedding the AI gateway to empty fallback (or flip its kill switch to bypass it completely) so zero worker slots hang waiting on 3-second responses.</li>
  <li><strong>Hold the release freeze firmly — including config (30–90 s):</strong> Point the PM to the co-signed Error Budget Policy and let the Release Gate block the banner config change (<code>403 BLOCKED_FREEZE</code>). Shipping unessential config mid-incident is how small hiccups become global outages (Cloudflare 18/11/2025).</li>
  <li><strong>Verify read-only snapshot mode while Primary DB recovers (1–3 min):</strong> Confirm <code>GET /api/rooms</code> stays HTTP <code>200</code> with <code>X-LabFlow-Mode: read-only</code> from Redis (and check snapshot <code>ageMs</code>), while <code>POST /api/bookings</code> fails cleanly with <code>503 READ_ONLY_MODE</code> + <code>Retry-After</code> instead of piling up hung DB connections or faking success.</li>
  <li><strong>Watch the short burn-rate window confirm recovery (3–10 min):</strong> Once Primary DB returns, monitor the <code>5m</code> burn window — multi-window alerting will auto-clear within ~4–5 minutes of clean traffic instead of leaving the team confused for an hour.</li>
  <li><strong>Trigger a blameless postmortem if single-incident burn &gt;= 20% (after peak):</strong> Log exact timestamps, calculate the real pooled booking SLI from LB access logs (including <code>499</code>/<code>524</code>), and create <code>PM-…</code> reliability tickets that earn priority under the freeze.</li>
</ol>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher: “Why did we reject promising 99.99% SLO on LabFlow’s single VPS even though Cloudflare and AWS talk about 99.99%?”</strong><br>
    <em>Model answer:</em> First, <code>99.99%</code> allows only <code>4.32 minutes</code> of downtime per 30 days — a single manual human response (<code>13.0 min</code>) burns over 300% of the monthly budget, so 99.99% demands automated failover and 24/7 on-call. Second, serial hard dependencies multiply: using our lab’s modeling assumptions — Cloudflare (<code>99.99%</code>; note Cloudflare Enterprise actually promises <code>100%</code>) × single VPS App (<code>99.95%</code>) × single-node PG (<code>99.95%</code>) × sync SMTP (<code>99.80%</code>) — caps ceiling availability at <code>99.690%</code>, leaving <code>Budget_self = -129.49 min</code>. Even at <code>99.9%</code> (<code>43.20 min</code> total), with real managed PG Multi-AZ SLAs typically at <code>99.95%</code>, the ceiling is only <code>≈ 99.89%</code> (<code>Budget_self ≈ -4.30 min</code>); and even under the optimistic lab PG assumption (<code>Budget_self = +12.96 min</code>), you still must check <code>MTTR &lt; Budget_self</code> (cutting manual MTTR to <code>10.0 min</code> or relaxing SLO). You can never promise an SLO above your real vendor dependency chain.<br>
    <em>Follow-up “why”:</em> Why did decoupling SMTP to an async queue help immediately without spending extra cloud money? (Because removing an external dependency from the synchronous Tier 0 critical path eliminates its availability factor from the serial product.)<br>
    <em>Common mistake:</em> Saying “99.99% just means writing cleaner code” or assuming provider SLA credits make up for downtime.</li>
  <li><strong>1–2 years: “Our dashboard averages hourly <code>p99</code> latency across 24 hours and shows <code>355 ms</code>. Why are users complaining about 1-second freezes at 08:00?”</strong><br>
    <em>Model answer:</em> Percentiles are non-additive — averaging 23 quiet hours with 1 peak hour hides the peak tail! In our Lab 1 access log, <code>avg(p99)</code> showed <code>355.5 ms</code> while the true pooled <code>p99</code> across all 1,000 booking events was <strong>950 ms</strong>. On top of that, mixing <code>/healthz</code> probes and ignoring client timeouts (<code>499</code>) inflates availability.<br>
    <em>Follow-up “why”:</em> How do production monitoring systems like Prometheus aggregate percentiles across time windows or multiple servers without storing every raw latency sample? (By summing fixed histogram bucket counts across instances/windows first, then estimating quantiles like <code>histogram_quantile(0.99, …)</code> from the summed buckets.)<br>
    <em>Common mistake:</em> Computing <code>AVG(p99)</code> in SQL or Prometheus over pre-aggregated time slices.</li>
  <li><strong>Mid-level: “Why does Google SRE recommend pairing a long window with a short window (like <code>1h &amp; 5m &gt;= 14.4x</code>) AND adding a minimum-events floor?”</strong><br>
    <em>Model answer:</em> The long window (<code>1h</code>) filters out tiny 1–2 minute blips so you don’t page unnecessarily; the short window (<code>5m</code>) guarantees fast auto-reset once the incident ends (in Lab 1, reset dropped from <strong>55 minutes</strong> down to <strong>4 minutes</strong>). Meanwhile, pairing <code>FAST_PAGE</code> with <code>MED_PAGE (6h &amp; 30m &gt;= 6x)</code> catches slow 6-hour leaks that never cross <code>14.4x</code>. Finally, a minimum traffic floor (<code>MIN_EVENTS_5M</code>) prevents 3–4 random errors at 03:00 on low-traffic services from generating a <code>200x</code> false page.<br>
    <em>Follow-up “why”:</em> If low-traffic 03:00 hours are suppressed by <code>MIN_EVENTS_5M</code>, how do you still catch a real outage at 03:00? (Pair it with synthetic probes running continuously from outside, or lengthen the evaluation window / aggregate compatible endpoints.)<br>
    <em>Common mistake:</em> Copying Google’s <code>14.4x</code> rule onto a low-traffic university app without a traffic floor, causing alert fatigue every night.</li>
  <li><strong>3+ years (Senior): “During a feature freeze with negative error budget, a VP asks for an urgent config change and a dev tags a UI fix as <code>SECURITY_P0</code>. How does your operational design handle both?”</strong><br>
    <em>Model answer:</em> First, the policy was co-signed in peacetime by Product, Engineering, SRE, and Executive Sponsor — explicitly defining <code>CONFIG_CHANGE</code> inside the freeze scope (because config changes deploy globally just like code, as seen in Cloudflare 18/11/2025 and CrowdStrike 19/07/2024). Second, the CI/CD Release Gate enforces the rules mechanically and writes every decision to an immutable audit ledger: <code>SECURITY_P0</code> requires a real advisory/CVE ticket plus verified Security Lead approval (via CI/CD CODEOWNERS/Environments, not a self-declared label) and green smoke tests; an executive override is allowed only via an explicitly logged <code>EXECUTIVE_OVERRIDE</code> lane reviewed quarterly.<br>
    <em>Follow-up “why”:</em> What happens if a team ends every quarter with 98% unused error budget? (Either the SLO is too loose for real user needs, or the team is moving overly cautiously — review quarterly and either tighten the SLO or invest the unused budget in faster iteration, upgrades, or chaos drills.)<br>
    <em>Common mistake:</em> Treating error budget freezes as informal verbal agreements or leaving config deploys outside the gate.</li>
</ol>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare only after patching and running your own script. The full runnable solution lives in <code>chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs</code> (ports <code>19812</code> Gate, <code>19813</code> API, <code>19814</code> Reco, <code>19815</code> Redis). Key hardened blocks:</p>

<pre><code class="language-javascript">// chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs (key hardened sections)
// 1. Gate 1: Decouple SMTP to ASYNC, PG Multi-AZ removes Shared Fate, honest 99.9% SLO, MTTR &lt; Budget_self
// Note: avail numbers below are ASSUMED lab modeling values (typical managed PG Multi-AZ SLA is 99.95%,
// Cloudflare Enterprise SLA is 100%). Replace with actual vendor contract SLAs in real projects!
const humanMttrMin = HUMAN_MTTR_MIN; // Cut from 13.0 -&gt; 10.0 min via runbook + auto-rollback (&lt; +12.96 min)
const deps = [
  { id: 'DEP-01', name: 'Cloudflare Proxy (gia dinh)', type: 'HARD', avail: 0.9999, host: 'edge-cf' },
  { id: 'DEP-02', name: 'App Express + nginx (gia dinh)', type: 'HARD', avail: 0.9995, host: 'single-vps-6gb' },
  { id: 'DEP-03', name: 'PostgreSQL Managed Multi-AZ (gia dinh)', type: 'HARD', avail: 0.9999, host: 'managed-pg-multiaz' },
  { id: 'DEP-04', name: 'SMTP Email (Outbox + Queue)', type: 'ASYNC', avail: 0.9980, host: 'third-party-smtp' },
];
const gate1Pass = budgetSelfMin &gt; 0 &amp;&amp; sharedFateGroups.length === 0 &amp;&amp; humanMttrMin &lt; budgetSelfMin;

// 2. Gate 2: Valid CUJ filtering + pooled p99 + upfront 400 validation on Redis queue
const validBooking = accessRows.filter((r) =&gt; r.route === '/api/bookings' &amp;&amp; !r.bot);
const badBooking = validBooking.filter((r) =&gt; r.status &gt;= 500 || r.status === 499);
const trueAvail = ((validBooking.length - badBooking.length) / validBooking.length) * 100;
const fastBooking = validBooking.filter((r) =&gt; r.status &lt; 500 &amp;&amp; r.status !== 499 &amp;&amp; r.ms &lt;= 300).length;
const truePooledP99 = percentile(validBooking.map((r) =&gt; r.ms), 99);

// 3. Gate 4: Strict freeze (blocks FEATURE, CONFIG_CHANGE, fake SECURITY_P0) + SQLite ledger
if (currentBudgetPct &lt;= 0) {
  if (p.type === 'SECURITY_P0') {
    const validTicket = /^(CVE-&#92;d{4}-&#92;d{4,}|SEC-&#92;d{4}-&#92;d{3,}|GHSA-[A-Za-z0-9-]+)$/.test(p.ticketId || '');
    const validApprover = VERIFIED_SECURITY_APPROVERS.has(p.approver);
    if (validTicket &amp;&amp; validApprover &amp;&amp; p.smokeTestPassed === true) {
      status = 200; decision = 'ALLOWED_SECURITY_P0';
    } else {
      status = 403; decision = 'BLOCKED_INVALID_SECURITY';
    }
  } else if (p.type === 'RELIABILITY_FIX') {
    if (/^PM-&#92;d{4}-&#92;d{2,}$/.test(p.ticketId || '') &amp;&amp; p.smokeTestPassed === true) {
      status = 200; decision = 'ALLOWED_RELIABILITY_FIX';
    } else {
      status = 403; decision = 'BLOCKED_INVALID_RELIABILITY';
    }
  } else {
    status = 403; decision = 'BLOCKED_FREEZE'; // Blocks both FEATURE and CONFIG_CHANGE
  }
}
stmtAudit.run(p.id, p.type, decision, reason);

// 4. Gate 5: Read-only Redis snapshot when Primary DB fails; POST fails fast with 503
if (primaryDbDown) {
  const snapRaw = await redis.get(snapKey);
  if (snapRaw) {
    const snap = JSON.parse(snapRaw);
    const ageMs = Date.now() - snap.savedAt;
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-LabFlow-Mode': 'read-only',
      'X-Snapshot-Age-Ms': String(ageMs),
    });
    return res.end(JSON.stringify({ mode: 'read-only', source: 'redis-snapshot', ageMs, rooms: snap.rooms }));
  }
}</code></pre>

<p>Real output from running the reference solution on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, single run — latency/lag numbers on your machine will differ slightly):</p>
<pre><code class="language-bash">node chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs</code></pre>
<div class="out">=== LAB 1 — LOI GIAI THAM KHAO (DA SUA DU 5 CONG CHUONG 1) ===
May do: darwin arm64, Node v26.8.1, Redis 8.2.2
Cau hinh: SLO=99.9% | MTTR=10.0p | MIN_EVENTS_5M=40 | SOFT_TIMEOUT=90ms | BULKHEAD=3 | WORKERS=4

[Cong 1 — Kha thi SLO &amp; Tran phu thuoc (Bai 1.1 + 1.4)]
  SLO chot: 99.9% (ngan sach 43.20 phut/30 ngay) | MTTR xu ly tay: 10.0 phut (&lt; Budget_self)
  Tran phu thuoc cung (so gia dinh: CF 0.9999 x App 0.9995 x PG 0.9999): 99.930% | Budget_self: +12.96 phut | Shared Fate: 0
  Thu do nhay voi SLA PG Multi-AZ thuong gap (0.9995): Tran 99.890% | Budget_self: -4.30 phut (thay bang SLA hop dong that!)
  Ket qua: DAT

[Cong 2 — Tinh SLI chuan tu access log JSONL &amp; Hang doi Redis 8.2.2 (Bai 1.2)]
  Booking valid=1000 (loai /healthz &amp; bot 404) | Avail=96.50% (dem 5xx/524/499) | Lat &lt;=300ms=93.70% | Pooled p99=950 ms
  Hang doi Redis (4 worker + chan 400=3): Enqueued=21 | E2E &lt;=350ms=100.00% | Max Lag=182.5 ms | DLQ=0 (Correctness=100.00%)
  Ket qua: DAT

[Cong 3 — Canh bao da cua so (1h&amp;5m &gt;=14.4x + 6h&amp;30m &gt;=6.0x + MIN_EVENTS) (Bai 1.3)]
  Su kien A (3h sang): Bao dong gia=KHONG (da chan nhieu)
  Su kien B (12p loi 15%): Phat hien tre=4 phut | Tu tat sau hoi phuc=4 phut
  Su kien C (6h ro ri 0.8%): MED_PAGE bat dung=164 phut (lan dau phut 1996)
  Ket qua: DAT

[Cong 4 — Cong phat hanh HTTP khi ngan sach RED -12% (Bai 1.3)]
  Ket qua: rel-201=403(BLOCKED_FREEZE) | rel-202=403(BLOCKED_FREEZE) | rel-203=403(BLOCKED_INVALID_SECURITY) | rel-204=200(ALLOWED_SECURITY_P0) | rel-205=200(ALLOWED_RELIABILITY_FIX)
  So ban ghi trong so kiem toan SQLite: 5/5
  Ket qua: DAT

[Cong 5 — Cach ly phu thuoc mem 650ms (Worker tai mo) &amp; Che do chi doc Redis 8.2.2 (Bai 1.4)]
  Pha 1 (40 req tai mo, timeout=90ms, bulkhead=3): 200=40/40 (degraded=40) | 503=0 | Timeout=0 | SLI=100.0% | p95=93.0 ms
  Pha 2 (DB chinh chet): GET /api/rooms =&gt; HTTP 200 (mode=read-only, source=redis-snapshot) | POST /api/bookings =&gt; HTTP 503 (READ_ONLY_MODE)
  Ket qua: DAT

&gt;&gt;&gt; TONG KET KIEM DUYET LOI GIAI: 5/5 cong DAT — SAN SANG CHOT MOC DU AN 1 &amp; SANG CHUONG 2 &lt;&lt;&lt;</div>

<h4>Before vs. After — numbers and trade-offs</h4>
<table>
  <thead>
    <tr><th>Gate</th><th>Before (Starter)</th><th>After (Hardened)</th><th>Trade-off (what you pay / when to reconsider)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Feasibility &amp; Ceiling</strong></td><td><code>99.99%</code> vs <code>99.690%</code> assumed ceiling (<code>-129.49 min</code>, Shared Fate, <code>MTTR 13.0 min &gt;= Budget_self</code>)</td><td><code>99.9%</code> vs <code>99.930%</code> assumed ceiling (<code>+12.96 min</code>, 0 Shared Fate, <code>MTTR 10.0 min &lt; Budget_self</code>)</td><td><strong>Assumption warning:</strong> <code>+12.96 min</code> relies on assumed lab figures (PG Multi-AZ <code>0.9999</code>, CF <code>0.9999</code>). Real managed PG Multi-AZ SLAs are typically <code>99.95%</code> (while Cloudflare Enterprise promises <code>100%</code>) — plugging PG <code>0.9995</code> drops the ceiling to <code>≈ 99.89%</code> and <code>Budget_self ≈ -4.30 min</code> (<code>≈ -4 min</code>)! Always substitute real vendor contract SLAs, cut MTTR below <code>Budget_self</code> (or relax SLO), and note that Managed PG Multi-AZ adds cloud cost while async email delays QR delivery by seconds (mitigated by showing QR on screen).</td></tr>
    <tr><td><strong>2. Access-Log &amp; Queue SLI</strong></td><td>Naive <code>98.46%</code> / <code>avg(p99)=355.5 ms</code>; Demo Queue E2E <code>29.17%</code>, Lag <code>838.8 ms</code>, DLQ <code>3/24</code></td><td>True Booking <code>96.50%</code> / pooled <code>p99=950 ms</code>; Demo Queue E2E <code>100.00%</code>, Lag <code>182.5 ms</code>, DLQ <code>0</code></td><td>Pooling raw latencies or histogram buckets costs more storage/CPU than simple averages, and 4 workers consume more DB/SMTP concurrency — worth it to stop flying blind during peak. (Demo queue uses <code>&lt;= 350 ms</code>; real SMTP email in Milestone 1 uses <code>&lt;= 30 s</code>.)</td></tr>
    <tr><td><strong>3. Burn-Rate Alerting</strong></td><td>03:04 false page = YES; Event B reset = <code>55 min</code>; Event C = MISSED</td><td>03:04 false page = NO; Event B detect = <code>4 min</code>, reset = <code>4 min</code>; Event C caught <code>164 min</code></td><td><code>MIN_EVENTS_5M = 40</code> means a genuine 03:00 outage on very quiet routes must be caught by external Synthetic probes rather than user-traffic burn rate alone.</td></tr>
    <tr><td><strong>4. HTTP Release Gate</strong></td><td>Allowed <code>CONFIG_CHANGE</code> &amp; fake <code>SECURITY_P0</code>; <code>0/5</code> audit rows</td><td>Blocked <code>FEATURE</code>, <code>CONFIG_CHANGE</code>, fake <code>SECURITY_P0</code>; allowed verified P0 &amp; PM fix; <code>5/5</code> audited</td><td>Adds friction during freezes (product waits until budget recovers or reliability fixes land) — that friction is the entire point of a signed error budget policy.</td></tr>
    <tr><td><strong>5. Isolation &amp; Read-Only</strong></td><td><code>0.0%</code> SLI (<code>p95 = 502.4 ms</code>); DB down =&gt; <code>500</code> / <code>500</code></td><td><code>100.0%</code> SLI (<code>p95 = 93.0 ms</code>); DB down =&gt; <code>200 read-only</code> / <code>503 READ_ONLY_MODE</code></td><td>Users lose personalized recommendations during soft-dep degradation and see slightly stale room lists (<code>ageMs</code>) during DB failover — far better than a blank 500 error page. Note: if Redis sits on the same single VPS as PostgreSQL, snapshot mode survives a PG crash only, not a whole-VPS outage!</td></tr>
  </tbody>
</table>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Stretch 1 — Break three gates simultaneously with environment variables:</strong> Run <code>MIN_EVENTS_5M=0 SOFT_TIMEOUT_MS=600 SLO_TARGET=99.95 node chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs</code> and observe how three operational bugs reappear at once: Gate 1 drops to <code>Budget_self = -8.64 min</code> (even under the optimistic PG <code>0.9999</code> assumption, because the single VPS app node caps you — and try <code>HUMAN_MTTR_MIN=13</code> at <code>99.9%</code> to see Gate 1 fail <code>MTTR &lt; Budget_self</code> too!), Gate 3 triggers the 03:04 false page again, and Gate 5 drops to <code>SLI = 85.0%</code> with <code>p95 ~503 ms</code> because the inner <code>600 ms</code> timeout exceeds the outer <code>500 ms</code> client timeout!</li>
  <li><strong>Stretch 2 — Add an <code>EXECUTIVE_OVERRIDE</code> audited lane to Gate 4:</strong> Extend <code>02-loi-giai-chuong-1-chuan.mjs</code> so a release of type <code>EXECUTIVE_OVERRIDE</code> passes during freeze <em>only</em> when signed by <code>cto</code> with a non-empty business reason, writes an alert row into <code>release_audit</code>, and increments an override-rate counter (flagging a governance warning if overrides exceed 25% of releases).</li>
  <li><strong>Stretch 3 — Enforce a <code>30s</code> snapshot staleness cap in Gate 5:</strong> Return the standard <code>Age</code> header (in seconds, per RFC 9111) alongside the custom <code>X-Snapshot-Age-Ms</code> header already in the code — do <em>not</em> use the legacy <code>Warning: 110 - "Response is Stale"</code> header, which RFC 9111 obsoleted — and let the client compare that age against the <code>30 s</code> Freshness SLO cap (or have <code>GET /api/rooms</code> attach a custom flag such as <code>X-Snapshot-Stale: true</code> / fail cleanly with <code>503</code> once <code>ageMs &gt; 30000</code>) so users never mistake yesterday’s seat counts for live availability.</li>
</ul>

<h3>🛠 Course project — Milestone 1</h3>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">Milestone 0</a>, you locked your project’s operations baseline. Milestone 1 adds the <strong>SLO, Error Budget Policy &amp; Dependency Contract</strong> (<code>docs/milestone-1-slo-contract.md</code>) for your registered track — the exact numbers you will use to forecast capacity in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Chapter 2</a> and defend in your <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Chapter 13 Capstone</a>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CUJ SLI Menu &amp; Measurement Points</div><div class="lz-nsub">Define &gt;= 3 CUJs (including &gt;= 1 async/queue journey) with valid-event filters, measurement location (LB/Synthetic/Queue), and exact SLI formulas.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tiered SLOs &amp; Dependency Register</div><div class="lz-nsub">Set achievable SLO targets (no 100% trap), plug in real vendor contract SLAs, list &gt;= 5 dependencies (<code>HARD</code>/<code>SOFT</code>/<code>ASYNC</code>), eliminate Tier 0 Shared Fate, and prove <code>Budget_self &gt; 0</code> with <code>MTTR &lt; Budget_self</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Burn-Rate Alerts &amp; Co-Signed Policy</div><div class="lz-nsub">Configure <code>FAST_PAGE (1h&amp;5m)</code> + <code>MED_PAGE (6h&amp;30m)</code> + <code>MIN_EVENTS_5M</code>, freeze both features and config at <code>&lt;= 0%</code>, define strict security/reliability exceptions, and sign the 1-page policy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Live Lab 1 Proof (5/5 Gates)</div><div class="lz-nsub">Record your machine’s before/after outputs (pooled <code>p99</code>, 4-min burn reset, <code>5/5</code> audited gate, <code>100%</code> soft-dep isolation, Redis <code>read-only</code> fallback) and tag <code>milestone-1</code>.</div></div></div>
</div>

<h4>What Milestone 1 means for each suggested track</h4>
<table>
  <thead>
    <tr><th>Track (from Lesson 0.8)</th><th>Tier 0 SLO &amp; key SLIs</th><th>Async/queue SLI to track</th><th>Soft dependency to isolate + read-only fallback</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (default)</strong></td><td><code>99.9%</code> booking avail &amp; <code>&lt;= 300 ms</code> lat; <code>99.5%</code> room list freshness</td><td>Email QR confirmation queue (real SMTP: <code>E2E &lt;= 30 s</code>, <code>0</code> DLQ — vs. <code>&lt;= 350 ms</code> for Gate 2’s fast local demo queue)</td><td>AI schedule tips (<code>90 ms</code> timeout + bulkhead); Redis room snapshot (<code>200 read-only</code>)</td></tr>
    <tr><td><strong>2. FlashCart</strong></td><td><code>99.9%</code> checkout/reserve avail &amp; <code>&lt;= 400 ms</code> lat</td><td>Order invoice &amp; shipping webhook queue (<code>Oldest-Item Age &lt;= 60 s</code>)</td><td>Product recommender (empty fallback); cached catalog snapshot when write DB fails</td></tr>
    <tr><td><strong>3. ExamHub</strong></td><td><code>99.9%</code> final-10-min submission receipt avail &amp; durability</td><td>Auto-grader / plagiarism worker queue (<code>E2E &lt;= 120 s</code>, <code>0</code> lost jobs)</td><td>Class leaderboard (hide on stall); cached exam prompt snapshot in read-only mode</td></tr>
    <tr><td><strong>4. ClinicQueue</strong></td><td><code>99.9%</code> morning check-in &amp; slot booking avail</td><td>SMS/Zalo appointment reminder queue (<code>E2E &lt;= 45 s</code>)</td><td>Insurance lookup helper (manual fallback); cached doctor timetable snapshot</td></tr>
    <tr><td><strong>5. TicketBox Mini</strong></td><td><code>99.9%</code> seat hold &amp; payment callback avail</td><td>Ticket PDF/QR generation queue (<code>E2E &lt;= 20 s</code>, <code>0</code> DLQ)</td><td>Venue map reviews (empty fallback); CDN/Redis static event page in read-only mode</td></tr>
    <tr><td><strong>6. Custom (e.g. <code>cuongthai.com</code>)</strong></td><td><code>99.9%</code> core course/API read &amp; auth avail (respecting 1-VPS ceiling!)</td><td>Background AI summary / email report queue (<code>lease</code> + 60 s scanner)</td><td>3-gateway LLM chain (circuit breaker on <code>401/403</code>); static/cached course read-only mode</td></tr>
  </tbody>
</table>

<h4>Automated Milestone 1 self-checker</h4>
<p>Edit <code>hoSoMoc1</code> inside <code>chay/vhl-1-5-lab/03-moc-du-an-1-kiem-duyet.mjs</code> with your registered project’s real CUJs, dependencies, burn-rate thresholds, co-signed policy, and Gate 1–5 numbers, then run (pure Node.js, no external DB required):</p>
<pre><code class="language-bash">node chay/vhl-1-5-lab/03-moc-du-an-1-kiem-duyet.mjs</code></pre>
<div class="out">=== KIEM DUYET HO SO MOC DU AN 1 (MILESTONE 1 SLO &amp; DEPENDENCY SCORECARD) ===
De tai: LabFlow (FPTU Lab Booking &amp; Equipment Lending)

[DAT  ] (2/2d) 1. Dac ta SLI cho &gt;= 3 CUJ (co diem do, loc hop le &amp; &gt;= 1 SLI hang doi)
        -&gt; 3 CUJ | co SLI hang doi=CO
[DAT  ] (1/1d) 2. SLO phan tang (tranh bay 100%) va MTTR tay &lt; Budget_self Tier 0
        -&gt; Tier 0=99.9% (43.20p/30d, Budget_self=+12.96p) | MTTR=10.0p
[DAT  ] (2/2d) 3. Bang phu thuoc (HARD/SOFT/ASYNC), 0 Shared Fate o HARD, Budget_self &gt; 0
        -&gt; 6 phu thuoc | Tran=99.930% | Budget_self=+12.96p | SharedFate=0
[DAT  ] (1/1d) 4. Canh bao toc do dot da cua so (FAST + MED) kem chot MIN_EVENTS_5M
        -&gt; FAST=1h&amp;5m&gt;=14.4x | MED=6h&amp;30m&gt;=6x | MIN_5M=40
[DAT  ] (2/2d) 5. Chinh sach ngan sach loi co ky duyet, dong bang ca CONFIG, ngoai le chat
        -&gt; 4 vai tro ky | Dong bang: FEATURE+CONFIG_CHANGE | Postmortem &gt;=20%
[DAT  ] (2/2d) 6. Bang chung thuc nghiem 5/5 cong Lab 1 (reset &lt;=5p, soft SLI &gt;=99%, read-only)
        -&gt; Cong=5/5 | Reset=4p | SoftDep SLI=100.0% | ReadOnly=200/503

&gt;&gt;&gt; TONG DIEM MOC DU AN 1: 10/10 — DU DIEU KIEN SANG CHUONG 2 (NANG LUC &amp; CHI PHI) &lt;&lt;&lt;</div>

<div class="callout ok">
  <p><strong>🎯 Milestone 1 — Done when:</strong></p>
  <ul>
    <li>Your Git repository has tag <code>milestone-1</code> containing <code>docs/milestone-1-slo-contract.md</code> (CUJ SLIs, tiered SLOs, Dependency Register, 1-page co-signed Error Budget Policy) and your patched Lab 1 script.</li>
    <li>You saved both BEFORE (<code>0/5</code>) and AFTER (<code>5/5</code>) outputs run on your own machine (noting OS and Node version).</li>
    <li><code>03-moc-du-an-1-kiem-duyet.mjs</code> customized with your project’s data prints at least <strong>8/10</strong> (target <strong>10/10</strong>).</li>
  </ul>
</div>
<p>Next step after Milestone 1: take the 8-question <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-6-quiz">Chapter 1 Quiz (Lesson 1.6)</a>, then move into <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Chapter 2 — Capacity planning and cost</a> (and you will study full on-call incident playbooks in <a href="/courses/incident-response">Incident Response</a> and load-testing tools in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/vhl-1-5-lab/01-khoi-dau-chuong-1-hong.mjs</code> and record your machine’s exact BEFORE metrics across all 5 gates (note OS, CPU, and Node version).</li>
    <li>Copy <code>01-khoi-dau-chuong-1-hong.mjs</code> to your own file and fix Gates 1–5 step by step using Hints 1 → 2 → 3 before peeking at <code>02-loi-giai-chuong-1-chuan.mjs</code>.</li>
    <li>Run <code>MIN_EVENTS_5M=0 SOFT_TIMEOUT_MS=600 SLO_TARGET=99.95 node chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs</code> to see Gates 1, 3, and 5 fail live (<code>2/5</code>), then re-run with default settings to confirm <code>5/5 cong DAT</code>.</li>
    <li>Update <code>hoSoMoc1</code> inside <code>chay/vhl-1-5-lab/03-moc-du-an-1-kiem-duyet.mjs</code> with your registered project track and run it until it prints <code>10/10 — DU DIEU KIEN SANG CHUONG 2</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your own patched script prints <code>5/5 cong DAT</code>, you verified the <code>2/5</code> failure experiment with overridden env vars, and your customized Milestone 1 validator prints <code>10/10</code> committed under tag <code>milestone-1</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Reliability Contract</span><span class="v">A written, enforced package combining CUJ SLIs, feasible tiered SLOs, dependency register, burn-rate alerts, and a co-signed error budget policy.</span></div>
  <div class="kv"><span class="k">Self-Managed Error Budget (<code>Budget_self</code>)</span><span class="v">Remaining downtime minutes for your own team after subtracting the downtime budget consumed by serial hard dependencies.</span></div>
  <div class="kv"><span class="k">Pooled Percentile (<code>p99</code>)</span><span class="v">Tail latency computed over all combined raw observations (or summed histogram buckets), avoiding the mathematical error of averaging per-window percentiles.</span></div>
  <div class="kv"><span class="k">Multi-Window Burn-Rate Alert</span><span class="v">An SLO alert requiring both a long window (noise filter) and short window (fast auto-reset) to breach a burn threshold simultaneously.</span></div>
  <div class="kv"><span class="k">Traffic Floor (<code>MIN_EVENTS_5M</code>)</span><span class="v">Minimum valid event count required before a burn-rate alert can fire, preventing false pages on tiny low-traffic samples at 03:00.</span></div>
  <div class="kv"><span class="k">Release Gate</span><span class="v">An automated CI/CD check enforcing error-budget freezes (for both code and config) and verifying strict security or reliability exceptions.</span></div>
  <div class="kv"><span class="k">Grey Failure</span><span class="v">A slow, partial dependency hang (e.g., 650 ms latency) that never throws an exception but silently exhausts worker slots via Little’s Law.</span></div>
  <div class="kv"><span class="k">Bulkhead + Read-Only Snapshot</span><span class="v">Capping concurrent calls to a soft dependency while serving cached read-only snapshots (<code>200</code>) and failing writes fast (<code>503</code>) when Primary DB fails.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>An SLO is only real when backed by dependency math and real vendor SLAs: under LabFlow’s assumed modeling figures, decoupling sync SMTP to <code>ASYNC</code>, removing <code>single-vps-6gb</code> Shared Fate with PG Multi-AZ, setting Tier 0 to <code>99.9%</code>, and cutting manual MTTR to <code>10.0 min</code> flipped <code>Budget_self</code> from <code>-129.49 min</code> to <code>+12.96 min</code> with <code>MTTR &lt; Budget_self</code> (whereas typical managed PG Multi-AZ SLA <code>0.9995</code> yields <code>≈ 99.89%</code> ceiling and <code>Budget_self ≈ -4.30 min</code> — always read real contracts!).</li>
  <li>Naive averages lie twice: filtering valid <code>/api/bookings</code> events exposed true availability (<code>96.50%</code> vs naive <code>98.46%</code>) and true pooled <code>p99</code> (<code>950 ms</code> vs <code>avg(p99) = 355.5 ms</code>), while upfront <code>400</code> validation + 4 workers lifted the local Redis demo queue E2E (<code>&lt;= 350 ms</code>) from <code>29.17%</code> (3 DLQ) to <code>100.00%</code> (0 DLQ) (real SMTP email in Milestone 1 uses <code>&lt;= 30 s</code>).</li>
  <li>Multi-window alerting (<code>1h &amp; 5m &gt;= 14.4x</code> + <code>6h &amp; 30m &gt;= 6.0x</code>) plus <code>MIN_EVENTS_5M = 40</code> eliminated the 03:04 false page, cut post-recovery alert hang from <code>55 min</code> to <code>4 min</code>, and caught a 6-hour 0.8% (<code>8x</code>) slow leak.</li>
  <li>Under a <code>RED</code> error-budget freeze, an enforced HTTP Release Gate with a SQLite audit ledger must block both <code>FEATURE</code> and <code>CONFIG_CHANGE</code> as well as unverified <code>SECURITY_P0</code> labels, passing only audited security P0s and postmortem reliability fixes.</li>
  <li>Under a 650 ms grey failure tested by an independent Worker open-model load generator, bare <code>try/catch</code> crashed <code>GET /api/rooms</code> to <code>0.0%</code> SLI, whereas a <code>90 ms</code> timeout + <code>3</code>-slot bulkhead restored <code>100.0%</code> SLI (<code>p95 = 93.0 ms</code>) and a Redis snapshot kept reads alive at <code>200 read-only</code> during Primary DB loss.</li>
  <li>Milestone 1 locks your project’s CUJ SLIs, tiered SLOs, Dependency Register, burn-rate config, co-signed policy, and 5/5 live proofs before you enter Chapter 2’s capacity planning.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Table of Contents</span><span class="lc-sub">Free official reference covering Service Level Objectives, error budgets, and embracing risk in daily operations.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Complete math for multi-window multi-burn-rate alerts (14.4x / 6x / 3x / 1x), reset time, and low-traffic handling.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Official guidance on failure domains, dependency isolation, graceful degradation, and availability math.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Deep operational articles on timeouts, bulkheads, static stability, and avoiding cascading failures.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis lists (<code>LPUSH</code>/<code>RPOP</code>) and expiring key-value snapshots (<code>SET ... EX</code>) used in Gates 2 and 5.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — November 18, 2025 Outage Postmortem</span><span class="lc-sub">Official postmortem proving why configuration/data updates must obey release freezes and validation gates just like code.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · 🧪 Lab chương 1 &amp; 🛠 Mốc dự án 1</span>
<h2>Biến độ tin cậy của LabFlow thành hợp đồng chạy thật — vượt qua 5 cổng SLO và chốt Mốc dự án 1</h2>
<p class="lead">Xuyên suốt Chương 1, bạn đã tự tính giá của từng số 9, chọn SLI theo hành trình người dùng, dựng cảnh báo tốc độ đốt đa cửa sổ cùng cổng đóng băng phát hành, và kiểm toán SLA nhà cung cấp lẫn phụ thuộc. Giờ là lúc ghép trọn 4 bài vào một buổi kiểm toán độ tin cậy có bấm giờ trên LabFlow: chạy bản khởi đầu cố ý trượt 0/5 cổng, tự tay vá đủ 5 cơ chế bằng Redis và máy chủ HTTP chạy thật, rồi nộp Mốc dự án 1 cho đề tài bạn đã đăng ký.</p>

<div class="callout ok">
  <p>↪ Tổng hợp từ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a> (số 9, phút hỏng, trần MTTR &amp; toán phụ thuộc), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a> (SLI theo hành trình CUJ, lọc access log, phân vị gộp &amp; SLI hàng đợi Redis), <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a> (cảnh báo tốc độ đốt đa cửa sổ, chốt sàn lưu lượng &amp; cổng phát hành khi đóng băng), và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a> (toán SLA nhà cung cấp, cách ly phụ thuộc mềm &amp; chế độ chỉ đọc). Phần khái niệm nền đã học ở các khoá trước xem lại tại <a href="/courses/system-design/learn?lessonSlug=sysd-1-4-slo-budget">System Design 1.4</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-kha-dung">API Design 8.5</a>, <a href="/courses/api-design/learn?lessonSlug=api-8-4-suy-giam">API Design 8.6</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-2-nginx-access-error">Đọc &amp; làm chủ Log 10.2</a> — bài lab này nối cả 5 cơ chế cưỡng chế vận hành thành một quy trình khép kín.</p>
</div>

<h3>1. Bối cảnh thực tế: ký “Hợp đồng độ tin cậy” đầu tiên cho LabFlow</h3>
<p>Hãy hình dung bài lab này như <strong>bản cam kết giờ tàu bay và quy trình điều độ sân bay</strong> (airline timetable &amp; dispatch contract): treo biển “99,99% chuyến đúng giờ” chẳng có nghĩa lý gì nếu sân bay chỉ có một đường băng, đồng hồ đo trễ lại lấy giờ vắng lúc nửa đêm bù cho giờ cao điểm, còi sương mù kêu réo lúc 3 giờ sáng chỉ vì một kiện hành lý trễ, và chiếc máy pha cà phê hỏng ở phòng chờ lại kéo cả máy bay đứng im không cất cánh nổi.</p>
<p>Còn đúng 14 ngày nữa là tới sáng mở đăng ký phòng lab đầu kỳ ở FPTU, và phòng đào tạo yêu cầu đội của bạn ký một <strong>Hợp đồng độ tin cậy (Reliability Contract)</strong> chính thức cho <strong>LabFlow</strong>. Bản nháp hiện tại lại hứa bừa <strong>99,99%</strong> trên một VPS 6 GB duy nhất, gộp chung một con số HTTP ngây thơ cho mọi route, dùng cảnh báo đơn cửa sổ 1 giờ, cổng phát hành hở toang và gọi dịch vụ gợi ý bị treo chỉ bằng <code>try/catch</code> trần. Các hệ thống thật đã phải trả học phí rất đắt cho đúng những đường tắt này: trên <code>cuongthai.com</code>, một lần dựng nhầm Dockerfile ngày 18/08/2026 gây lỗi 502 khoảng 7 phút (~16% ngân sách tháng của 99,9% bay mất trong một cú), Cloudflare cắt request quá ~100–125 giây bằng mã <code>524</code>, còn đợt phát hành app desktop ngày 19–20/08/2026 bị nhiều phiên bấm đè tới 11 lần tăng số phiên bản trong 4,5 giờ; ở quy mô toàn cầu, tệp cấu hình/nội dung không qua kiểm duyệt &amp; phát hành từng bước đã gây sự cố tại CrowdStrike (19/07/2024, ước tính 8,5 triệu máy Windows theo Microsoft) và Cloudflare (18/11/2025), còn phụ thuộc đơn vùng và vòng tròn kéo sập dây chuyền ở AWS <code>us-east-1</code> (19–20/10/2025) và Meta (04/10/2021).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cổng 1 · Khả thi (1.1 + 1.4)</span><span class="lz-v">Sửa lời hứa bất khả thi <code>99,99%</code>: tách SMTP đồng bộ sang <code>ASYNC</code>, gỡ chung số phận (Shared Fate) <code>single-vps-6gb</code> bằng PG Multi-AZ, chốt SLO Tầng 0 ở <code>99,9%</code> (dùng số giả định để tính trong lab — thay bằng SLA hợp đồng thật!) với ngân sách tự lo <code>Budget_self</code> &gt; 0 và <code>MTTR &lt; Budget_self</code></span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 2 · SLI trung thực (1.2)</span><span class="lz-v">Lọc sự kiện hợp lệ <code>/api/bookings</code> từ access log JSONL (loại <code>/healthz</code> &amp; bot <code>404</code>, đếm <code>5xx</code>/<code>524</code>/<code>499</code>, tính <code>p99</code> gộp thật) + sửa hàng đợi Redis 8.2.2 đạt E2E &amp; 0 DLQ</span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 3 · Cảnh báo đốt (1.3)</span><span class="lz-v">Thay cảnh báo đơn cửa sổ <code>1h</code> lắm nhiễu bằng đa cửa sổ <code>FAST_PAGE</code> (<code>1h &amp; 5m &gt;= 14,4x</code>) + <code>MED_PAGE</code> (<code>6h &amp; 30m &gt;= 6,0x</code>) + chốt lưu lượng tối thiểu <code>MIN_EVENTS_5M = 40</code></span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 4 · Cổng phát hành (1.3)</span><span class="lz-v">Cưỡng chế <code>RED (FREEZE)</code> trên cổng HTTP thật + sổ kiểm toán SQLite: chặn <code>FEATURE</code>, <code>CONFIG_CHANGE</code> và <code>SECURITY_P0</code> giả; cho qua <code>SECURITY_P0</code> đã xác minh &amp; <code>RELIABILITY_FIX</code></span></div>
  <div class="lz-layer"><span class="lz-k">Cổng 5 · Cách ly &amp; Chỉ đọc (1.4)</span><span class="lz-v">Cách ly phụ thuộc mềm treo 650 ms bằng timeout <code>90 ms</code> + vách ngăn (bulkhead) <code>3</code> khe dưới tải mở từ Worker (<code>SLI = 100%</code>) + phục vụ <code>200 read-only</code> từ bản chụp Redis 8.2.2 khi DB chính chết (<code>POST =&gt; 503</code>)</span></div>
</div>

<h3>2. Mạch làm bài và yêu cầu đánh số</h3>
<p>Hãy thực hiện bài này như một buổi kiểm toán sẵn sàng vận hành SRE có bấm giờ. Thời gian mục tiêu: <strong>45–60 phút</strong> để tự tay vá đủ 5 cổng mã nguồn, cộng <strong>20–30 phút</strong> điền và chấm Mốc dự án 1 cho đề tài xuyên suốt của bạn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chạy bản khởi đầu</span><span class="lz-d">Chạy <code>01-khoi-dau-chuong-1-hong.mjs</code> và ghi lại đủ 5 chỉ số đang trượt (0/5).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vá Cổng 1 → 3</span><span class="lz-d">Sửa trần phụ thuộc, bộ tính SLI log + hàng đợi Redis và cảnh báo tốc độ đốt đa cửa sổ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Vá Cổng 4 → 5</span><span class="lz-d">Khoá chặt Cổng phát hành HTTP (sổ SQLite) và gắn timeout + vách ngăn + chế độ chỉ đọc Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chứng minh 5/5 ĐẠT</span><span class="lz-d">Chạy lại tệp bạn tự vá và đối chiếu từng con số trước–sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Chốt Mốc dự án 1</span><span class="lz-d">Sửa <code>03-moc-du-an-1-kiem-duyet.mjs</code> theo đề tài của bạn tới khi đạt 10/10 điểm.</span></div>
</div>

<ol>
  <li><strong>Cổng 1 — Khả thi SLO &amp; trần phụ thuộc (Bài 1.1 &amp; 1.4):</strong> Kiến trúc lại Tầng 0 của LabFlow để không còn hứa bừa <code>99,99%</code> (<code>4,32 phút/30 ngày</code>) trên một VPS đơn kèm SMTP đồng bộ. Chuyển <code>DEP-04</code> (Email SMTP) sang <code>ASYNC</code> (outbox/hàng đợi), tách PostgreSQL sang miền lỗi riêng (Managed Multi-AZ) để các phụ thuộc cứng Tầng 0 có <code>0</code> nhóm chung số phận (Shared Fate), và hạ SLO Tầng 0 về <code>99,9%</code> (<code>43,20 phút/30 ngày</code>). <em>Lưu ý quan trọng về số giả định:</em> các hệ số trong lab (Cloudflare <code>0,9999</code>, App <code>0,9995</code>, PG Multi-AZ <code>0,9999</code>) là <strong>số giả định để tính</strong>, không phải SLA hợp đồng thật (trên thực tế SLA của PG managed Multi-AZ thường là <code>99,95%</code>, còn Cloudflare Enterprise hứa <code>100%</code> chứ không phải <code>99,99%</code>). Nếu thay PG bằng mức thực tế <code>0,9995</code> thì trần chỉ còn <code>≈ 99,89%</code> (<code>99,890%</code>) và <code>Budget_self ≈ -4,30 phút</code> (<code>≈ -4 phút</code>) — khi áp dụng cho dự án thật, bạn bắt buộc phải thay bằng SLA đọc trực tiếp từ hợp đồng nhà cung cấp! Đồng thời đổi tiêu chí kiểm sang <strong><code>MTTR &lt; Budget_self</code></strong> (không so với tổng ngân sách <code>43,20 phút</code>): vì <code>MTTR tay = 13,0 phút</code> ở bản khởi đầu lớn hơn <code>Budget_self = +12,96 phút</code> (chỉ một sự cố tay đã đốt sạch ngân sách của chính đội!), bạn phải hạ MTTR xuống dưới <code>12,96 phút</code> (ví dụ <code>10,0 phút</code> nhờ runbook + rollback tự động) hoặc nới SLO Tầng 0.</li>
  <li><strong>Cổng 2 — Bộ tính SLI trung thực từ access log &amp; hàng đợi Redis (Bài 1.2):</strong> Đọc tệp <code>chay/vhl-1-5-lab/labflow-c1-access.jsonl</code> (1.620 dòng chia làm 4 cửa sổ). Lọc chặt đúng sự kiện hợp lệ của hành trình <code>/api/bookings</code> (loại <code>/healthz</code> và bot quét <code>404</code>), tính các mã HTTP <code>5xx</code>, <code>524</code> và <code>499</code> là lỗi, rồi tính <strong>phân vị 99 gộp thật (pooled <code>p99</code>)</strong> trên toàn bộ tập độ trễ đặt phòng (tuyệt đối không lấy trung bình cộng <code>p99</code> của từng cửa sổ!). Trên hàng đợi <strong>Redis 8.2.2</strong> demo chạy thật (giả lập thời gian xử lý worker <code>35 ms</code> để bài lab chạy nhanh), kiểm tra hợp lệ payload ngay từ cổng API (từ chối <code>400</code> trước khi đẩy vào hàng đợi để <code>DLQ = 0</code>) và chạy 4 worker song song sao cho <strong>hàng đợi demo</strong> đạt <code>E2E &lt;= 350 ms</code> ở mức <code>&gt;= 99%</code> và độ trễ chờ lớn nhất (<code>Max Lag</code>) <code>&lt;= 350 ms</code> (lưu ý: email gửi thật qua SMTP ở Mốc dự án 1 dùng ngưỡng thực tế <code>E2E &lt;= 30 s</code>).</li>
  <li><strong>Cổng 3 — Cảnh báo tốc độ đốt đa cửa sổ trên 48 giờ log (Bài 1.3):</strong> Đọc tệp <code>chay/vhl-1-5-lab/labflow-c1-48h.jsonl</code> (2.880 phút log chứa 3 sự kiện thật: bẫy lưu lượng thấp lúc 03:04 sáng 4/20 lỗi, sự cố 12 phút lỗi 15%, và rò rỉ chậm 6 giờ lỗi 0,8% = tốc độ đốt <code>8x</code>). Cài cả hai cặp <code>FAST_PAGE</code> (<code>1h &amp; 5m &gt;= 14,4x</code>) lẫn <code>MED_PAGE</code> (<code>6h &amp; 30m &gt;= 6,0x</code>) có chốt lưu lượng tối thiểu <code>MIN_EVENTS_5M = 40</code> (và <code>240</code> cho cửa sổ 30m). Tiêu chí đạt: <code>0</code> báo động giả lúc 3 giờ sáng, Sự kiện B phát hiện trong <code>&lt;= 6 phút</code> và tự tắt trong <code>&lt;= 5 phút</code> sau khi hồi phục, và Sự kiện C bị <code>MED_PAGE</code> bắt trúng.</li>
  <li><strong>Cổng 4 — Cổng phát hành HTTP khi ngân sách đóng băng (Bài 1.3):</strong> Siết chặt máy chủ Cổng phát hành (Release Gate) <code>node:http</code> lúc ngân sách lỗi đang <code>RED (-12%)</code> để chặn cả <code>FEATURE</code> lẫn <code>CONFIG_CHANGE</code> (<code>403 BLOCKED_FREEZE</code>), chặn <code>SECURITY_P0</code> giả mạo thiếu mã phiếu/người duyệt/smoke-test (<code>403 BLOCKED_INVALID_SECURITY</code>), chỉ cho qua <code>SECURITY_P0</code> hợp lệ (<code>CVE-…</code>/<code>SEC-…</code>/<code>GHSA-…</code> + Security Lead + smoke-test) và <code>RELIABILITY_FIX</code> (<code>PM-…</code> + smoke-test), đồng thời ghi đủ <code>5/5</code> quyết định vào bảng <code>release_audit</code> trên <code>node:sqlite</code>.</li>
  <li><strong>Cổng 5 — Cách ly phụ thuộc mềm &amp; chế độ chỉ đọc từ Redis (Bài 1.4):</strong> Dưới tải mô hình mở (open-model load) phát từ một <code>Worker</code> thread độc lập (40 request, cách nhau 25 ms) gọi <code>GET /api/rooms</code> (giới hạn 6 khe worker) trong khi dịch vụ gợi ý phụ thuộc mềm bị treo 650 ms, bọc lệnh gọi mềm trong timeout <code>90 ms</code> (<code>AbortSignal.timeout</code>) + vách ngăn (bulkhead) <code>3</code> khe + dự phòng trả mảng rỗng để Tầng 0 giữ <code>SLI &gt;= 99%</code> và <code>p95 &lt; 150 ms</code>. Sang Pha 2 (DB chính chết), trả <code>GET /api/rooms</code> mã <code>200</code> kèm header <code>X-LabFlow-Mode: read-only</code> từ bản chụp <strong>Redis 8.2.2</strong> chạy thật, còn <code>POST /api/bookings</code> từ chối nhanh <code>503 READ_ONLY_MODE</code>.</li>
  <li><strong>Đầu ra 6 — Hồ sơ Mốc dự án 1:</strong> Áp toàn bộ bộ tạo tác Chương 1 (SLI theo CUJ, SLO phân tầng, Bảng phụ thuộc, cảnh báo đa cửa sổ, Chính sách ngân sách lỗi đồng ký và bằng chứng chạy thật 5 cổng) vào đề tài dự án xuyên suốt bạn đã đăng ký và vượt qua bộ chấm 10 điểm.</li>
</ol>

<div class="callout ok">
  <p><strong>Nhắc nhanh công thức tốc độ đốt cho Cổng 3:</strong> <code>tốc độ đốt = tỉ lệ lỗi ÷ (1 − SLO)</code>. Với <code>SLO = 99,9%</code>, tỉ lệ lỗi cho phép là <code>1 − 0,999 = 0,1%</code> (<code>0,001</code>), nên lỗi <code>0,8%</code> của Sự kiện C có tốc độ đốt <code>0,8% ÷ 0,1% = 8x</code> — đủ cao để vượt <code>MED_PAGE (&gt;= 6,0x)</code> nhưng lại lọt dưới <code>FAST_PAGE (14,4x)</code>, vì thế quy tắc đơn <code>14,4x</code> bỏ sót hoàn toàn. <em>Mẹo nhớ nhanh (30 ngày = 720 giờ):</em> <code>14,4x</code> trong <code>1h</code> đốt hết <code>2%</code> ngân sách tháng (<code>14,4 / 720</code>), còn <code>6x</code> trong <code>6h</code> đốt hết <code>5%</code> (<code>6 × 6 / 720</code>).</p>
</div>

<h3>3. Mã khởi đầu (chạy thật — và trượt trọn 5/5 cổng)</h3>
<p>Tệp khởi đầu dưới đây cần <code>cong-cu/redis-tam.mjs</code> đã dựng ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-1-cai-lab">Bài 0.1</a>, gói <code>ioredis</code>, <code>redis-server</code> trên máy và Node 22.13+ (có sẵn <code>node:sqlite</code>; Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Dưới đây là 5 đoạn mã cố ý để hở trong <code>chay/vhl-1-5-lab/01-khoi-dau-chuong-1-hong.mjs</code>:</p>

<pre><code class="language-javascript">// chay/vhl-1-5-lab/01-khoi-dau-chuong-1-hong.mjs (các đoạn cố ý để hở)
// Cần cong-cu/redis-tam.mjs từ Bài 0.1 và gói ioredis.

// LỖ HỔNG 1: Hứa 99,99% trên 1 VPS kèm SMTP đồng bộ (HARD), Shared Fate và MTTR &gt;= Budget_self
// Lưu ý: các hệ số avail bên dưới là SỐ GIẢ ĐỊNH mô phỏng để tính trong lab; dự án thật phải thay bằng SLA hợp đồng!
const sloTarget = 99.99; // 4,32 phút/30 ngày; MTTR xử lý tay = 13,0 phút (&gt;= Budget_self!)
const deps = [
  { id: 'DEP-01', name: 'Cloudflare Proxy', type: 'HARD', avail: 0.9999, host: 'edge-cf' },
  { id: 'DEP-02', name: 'App Express + nginx', type: 'HARD', avail: 0.9995, host: 'single-vps-6gb' },
  { id: 'DEP-03', name: 'PostgreSQL 1 node', type: 'HARD', avail: 0.9995, host: 'single-vps-6gb' },
  { id: 'DEP-04', name: 'SMTP Email (dong bo!)', type: 'HARD', avail: 0.9980, host: 'third-party-smtp' },
];

// LỖ HỔNG 2: Trộn /healthz &amp; bot 404 vào 1 trung bình ngây thơ, bỏ qua 499, lấy TB cộng p99 từng cửa sổ
const naiveGood = accessRows.filter((r) =&gt; r.status &lt; 500).length;
const naiveAvail = (naiveGood / accessRows.length) * 100;
const winP99s = [0, 1, 2, 3].map((w) =&gt;
  percentile(accessRows.filter((r) =&gt; r.win === w &amp;&amp; r.route === '/api/bookings').map((r) =&gt; r.ms), 99)
);
const avgOfP99 = winP99s.reduce((a, b) =&gt; a + b, 0) / winP99s.length;

// LỖ HỔNG 3: Đơn cửa sổ 1h, không chốt lưu lượng MIN_EVENTS_5M, không có luật rò rỉ chậm 6h&amp;30m
const firing = w1h.burn &gt;= 14.4;

// LỖ HỔNG 4: Cổng phát hành chỉ chặn FEATURE; để lọt CONFIG_CHANGE &amp; SECURITY_P0 giả, không ghi SQLite
if (currentBudgetPct &lt;= 0 &amp;&amp; p.type === 'FEATURE') {
  res.writeHead(403, { 'Content-Type': 'application/json' });
  return res.end(JSON.stringify({ decision: 'BLOCKED_FREEZE' }));
}
res.writeHead(200, { 'Content-Type': 'application/json' });
return res.end(JSON.stringify({ decision: 'ALLOWED_BY_BROKEN_GATE' }));

// LỖ HỔNG 5: Chỉ bọc try/catch KHÔNG timeout, KHÔNG vách ngăn quanh phụ thuộc mềm treo 650 ms;
//            không có bản chụp Redis khi DB chính chết
let tips = [];
try {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{RECO_PORT}/tips&#96;);
  tips = (await r.json()).tips;
} catch {}</code></pre>

<p>Chạy nguyên bản khởi đầu (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, một lần chạy — số mili-giây trên máy bạn sẽ chênh nhẹ):</p>
<pre><code class="language-bash">node chay/vhl-1-5-lab/01-khoi-dau-chuong-1-hong.mjs</code></pre>
<div class="out">=== LAB 1 — MA KHOI DAU (BAN CHUA SUA, CO 5 LO HONG CHUONG 1) ===
May do: darwin arm64, Node v26.8.1, Redis 8.2.2

[Cong 1 — Kha thi SLO &amp; Tran phu thuoc (Bai 1.1 + 1.4)]
  SLO hua: 99.99% (ngan sach 4.32 phut/30 ngay) | MTTR xu ly tay: 13.0 phut (&gt;= Budget_self!)
  Tran phu thuoc cung (so gia dinh): 99.690% | Ngan sach tu lo (Budget_self): -129.49 phut | Shared Fate: single-vps-6gb
  Ket qua: TRUOT (SLO 99.99% vuot tran 99.690%, am ngan sach -129.49p, MTTR &gt;= Budget_self, chung VPS + SMTP dong bo)

[Cong 2 — Tinh SLI tu access log JSONL &amp; Hang doi Redis 8.2.2 (Bai 1.2)]
  Bao cao NGAY THO (SAI): Avail=98.46% (tron /healthz &amp; bot 404, bo qua 499) | TB(p99)=355.5 ms
  Hang doi Redis (1 worker, khong validate): HTTP 202=100.00% | E2E &lt;=350ms=29.17% | Max Lag=838.8 ms | DLQ=3/24 (Correctness=87.50%)
  Ket qua: TRUOT (SLI ngay tho che giau loi dat phong + avg(p99) sai + hang doi tac &amp; DLQ)

[Cong 3 — Canh bao toc do dot tren 48 gio log JSONL (Bai 1.3)]
  Quy tac don cua so 1h (&gt;=14.4x): Bao dong gia 3h sang=CO (NO OAN!) | Treo coi sau Su kien B=55 phut | Bat ro ri 6h (0.8%)=BO SOT!
  Ket qua: TRUOT (no oan luc 3h sang, treo coi 55 phut sau hoi phuc va bo sot ro ri cham)

[Cong 4 — Cong phat hanh HTTP khi ngan sach RED -12% (Bai 1.3)]
  Ket qua: rel-201(FEATURE)=403 | rel-202(CONFIG_CHANGE)=200 | rel-203(SECURITY_P0)=200 | rel-204(SECURITY_P0)=200 | rel-205(RELIABILITY_FIX)=200
  So ban ghi trong so kiem toan SQLite: 0/5
  Ket qua: TRUOT (de lot CONFIG_CHANGE va SECURITY_P0 gia mao, khong ghi so kiem toan)

[Cong 5 — Cach ly phu thuoc mem 650ms (Worker tai mo) &amp; Che do chi doc (Bai 1.4)]
  Pha 1 (40 req tai mo, 6 khe worker): 200=0/40 | 503=28 | Timeout=12 | SLI=0.0% | p95=502.4 ms
  Pha 2 (DB chinh chet): GET /api/rooms =&gt; HTTP 500 | POST /api/bookings =&gt; HTTP 500
  Ket qua: TRUOT (phu thuoc mem keo sap API loi + khong co snapshot doc khi DB chinh chet)

&gt;&gt;&gt; TONG KET KIEM DUYET BAN KHOI DAU: 0/5 cong DAT — CHUA DU CHUAN HOP DONG SLO &lt;&lt;&lt;</div>

<p>Hãy đọc gộp cả 5 thất bại đó — đây chính là cách nhiều đội tự ru ngủ mình trước ngày ra mắt: Cổng 1 hứa vượt trần toán học tới <strong>-129,49 phút</strong>; Cổng 2 khoe bảng điều khiển xanh <code>98,46%</code> và <code>355,5 ms</code> trong khi độ sẵn sàng đặt phòng thật chỉ là <code>96,50%</code>, <code>p99</code> gộp thật lên tới <strong>950 ms</strong> (tệ gấp gần 3 lần!) còn hàng đợi email trượt hơn 70% E2E; Cổng 3 dựng dậy oan người trực lúc 03:04 sáng, treo còi tới <strong>55 phút</strong> sau khi Sự kiện B đã hết và bỏ lọt hoàn toàn rò rỉ chậm 6 giờ; Cổng 4 cho cả sửa cấu hình lẫn nhãn bảo mật giả chui thẳng lên production; còn Cổng 5 để một dịch vụ gợi ý “mềm” kéo sập API lõi <code>GET /api/rooms</code> xuống tận <strong>0,0% SLI</strong>!</p>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Lấy trung bình cộng <code>p99</code> từng cửa sổ và pha loãng lỗi người dùng bằng <code>/healthz</code>.</strong> Phân vị (percentile) không có tính cộng: lấy trung bình 3 cửa sổ vắng khách (<code>~74 ms</code>) với 1 cửa sổ cao điểm (<code>1.200 ms</code>) ra <code>355,5 ms</code> — che mất gần <strong>600 ms</strong> độ trễ đuôi thật (<code>p99</code> gộp thật là <code>950 ms</code>). Tệ hơn, trộn 500 lượt <code>/healthz</code> 200 và 120 lượt bot <code>404</code> vào công thức sẵn sàng đã biến tỉ lệ lỗi đặt phòng <code>3,50%</code> (<code>96,50%</code>) thành con số đẹp giả <code>98,46%</code>! Luôn lọc đúng sự kiện hợp lệ theo từng CUJ và gộp dữ liệu thô (hoặc các xô histogram) trước khi tính phân vị.</p>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Bọc phụ thuộc mềm trong <code>try/catch</code> rồi tưởng là đã “cách ly”.</strong> Khi một phụ thuộc mềm không chết ngay mà rơi vào <strong>hỏng xám (grey failure)</strong> — treo lơ lửng 650 ms — khối <code>try/catch</code> thậm chí còn chẳng chạy tới! Theo Định luật Little (<code>số_khe_kẹt = RPS × thời_gian_treo</code>), 40 RPS × 0,65 giây = 26 khe bị chiếm trên một máy chỉ có 6 khe worker, lập tức làm nghẹt sạch mọi request và kéo <code>GET /api/rooms</code> về <strong>0,0% SLI</strong> (28 lỗi <code>503</code> + 12 lần client timeout). Một phụ thuộc chỉ thật sự mềm khi bị khoá chặt bởi timeout ngắn (nhỏ hơn hẳn timeout của client ngoài!), vách ngăn giới hạn đồng thời (bulkhead) và phương án dự phòng rõ ràng.</p>
</div>

<h3>4. Gợi ý theo 3 bậc (chỉ mở khi kẹt)</h3>
<p>Sao chép <code>01-khoi-dau-chuong-1-hong.mjs</code> sang tệp riêng của bạn rồi tự vá Cổng 1 → 5 trước khi đọc lời giải tham khảo.</p>

<div class="callout warn">
  <h4>Gợi ý bậc 1 — Hướng nghĩ (cơ chế giải quyết từng cổng)</h4>
  <ul>
    <li><strong>Cổng 1:</strong> Đổi SMTP (<code>DEP-04</code>) sang <code>type: 'ASYNC'</code> để rút khỏi chuỗi nối tiếp Tầng 0, chuyển PostgreSQL (<code>DEP-03</code>) sang miền lỗi riêng (<code>managed-pg-multiaz</code>, số giả định <code>0.9999</code> — nhớ kiểm chứng thêm với SLA thực tế <code>0.9995</code>!), hạ <code>SLO_TARGET = 99.9</code> (<code>43,20 phút/30 ngày</code>), đổi điều kiện đạt sang <code>humanMttrMin &lt; budgetSelfMin</code> và hạ MTTR tay từ <code>13,0 phút</code> xuống <code>10,0 phút</code> (nhờ runbook + rollback tự động) để nhỏ hơn <code>Budget_self (+12,96 phút)</code> — hoặc nới SLO nếu không hạ được MTTR dưới <code>Budget_self</code>.</li>
    <li><strong>Cổng 2:</strong> Lọc <code>accessRows</code> theo <code>r.route === '/api/bookings' &amp;&amp; !r.bot</code>; đếm <code>r.status &gt;= 500 || r.status === 499</code> là lỗi; gọi <code>percentile(validBooking.map(r =&gt; r.ms), 99)</code> trên mảng gộp. Với Redis, từ chối email rỗng ngay trước <code>LPUSH</code> (HTTP 400) và chạy 4 vòng lặp worker song song bằng <code>Promise.all</code>.</li>
    <li><strong>Cổng 3:</strong> Tính 4 cửa sổ trượt tại mỗi phút (<code>5m</code>, <code>30m</code>, <code>1h</code>, <code>6h</code>). Buộc CẢ cửa sổ dài lẫn cửa sổ ngắn cùng vượt ngưỡng tốc độ đốt VÀ đạt sàn lưu lượng (<code>w5m.t &gt;= 40</code> cho <code>FAST_PAGE</code>, <code>w30m.t &gt;= 240</code> cho <code>MED_PAGE</code>).</li>
    <li><strong>Cổng 4:</strong> Khi <code>currentBudgetPct &lt;= 0</code>, mặc định chặn hết (kể cả <code>CONFIG_CHANGE</code>!), chỉ cho qua <code>SECURITY_P0</code> khi đủ mã phiếu hợp lệ + người duyệt xác thực + <code>smokeTestPassed === true</code>, chỉ cho qua <code>RELIABILITY_FIX</code> khi có mã <code>PM-…</code> + smoke-test, và <code>INSERT</code> mọi quyết định vào bảng SQLite <code>release_audit</code>.</li>
    <li><strong>Cổng 5:</strong> Thêm vách ngăn <code>softInflight &lt; 3</code> + <code>AbortSignal.timeout(90)</code> quanh lệnh <code>fetch</code> tới <code>RECO_PORT</code>, lỗi thì rơi về <code>tips = []</code>. Lưu sẵn bản chụp JSON vào Redis (<code>EX 300</code>) và đọc lại khi <code>primaryDbDown === true</code> cho <code>GET /api/rooms</code> (trả <code>200</code> + <code>X-LabFlow-Mode: read-only</code>) trong khi <code>POST /api/bookings</code> trả <code>503 READ_ONLY_MODE</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Gợi ý bậc 2 — Những ca biên rất dễ sơ suất</h4>
  <ul>
    <li><strong>Tử số SLI độ trễ ở Cổng 2:</strong> Một request trả <code>500</code> sau <code>180 ms</code> tuy nhanh nhưng <em>không phải</em> request tốt! Tử số SLI độ trễ phải đòi hỏi <code>r.status &lt; 500 &amp;&amp; r.status !== 499 &amp;&amp; r.ms &lt;= 300</code>.</li>
    <li><strong>Chốt sàn lưu lượng cho cửa sổ 30m ở Cổng 3:</strong> Nếu bạn chỉ gắn <code>MIN_EVENTS_5M = 40</code> cho <code>FAST_PAGE</code> mà quên gắn <code>w30m.t &gt;= MIN_EVENTS_5M * 6</code> cho <code>MED_PAGE</code>, một vài lỗi lẻ lúc 3 giờ sáng vẫn có thể làm nổ <code>MED_PAGE</code>! Hãy bảo vệ cả hai cặp.</li>
    <li><strong>Ranh giới demo vs production ở Cổng 4:</strong> Trong lab cục bộ, trường <code>approver</code> nằm trong JSON body cho gọn — lên production TUYỆT ĐỐI không tin tên người duyệt gửi từ body; phải xác thực qua GitHub Environments required reviewers, <code>CODEOWNERS</code> hoặc token OIDC ký số từ CI/CD.</li>
    <li><strong>Timeout trong vs timeout ngoài ở Cổng 5:</strong> Máy tạo tải Worker đặt client timeout <code>500 ms</code>. Nếu bạn đặt timeout gọi phụ thuộc mềm là <code>600 ms</code> (lớn hơn timeout ngoài), client sẽ cắt kết nối trước khi nhánh dự phòng kịp chạy — gây công việc thây ma (zombie work) và tụt SLI! Luôn giữ timeout trong nhỏ hơn hẳn timeout ngoài (<code>90 ms &lt; 500 ms</code>).</li>
  </ul>
</div>

<div class="callout ok">
  <h4>Gợi ý bậc 3 — Khung gần lời giải cho cảnh báo đa cửa sổ &amp; vách ngăn phụ thuộc mềm</h4>
  <pre><code class="language-javascript">// Cổng 3: Cảnh báo tốc độ đốt đa cửa sổ + chốt sàn lưu lượng
const fastPage = w5m.t &gt;= MIN_EVENTS_5M &amp;&amp; w1h.burn &gt;= 14.4 &amp;&amp; w5m.burn &gt;= 14.4;
const medPage  = w30m.t &gt;= MIN_EVENTS_5M * 6 &amp;&amp; w6h.burn &gt;= 6.0 &amp;&amp; w30m.burn &gt;= 6.0;

// Cổng 5: Vách ngăn (3 khe) + timeout ngắn (90 ms) + dự phòng êm
let tips = [], degraded = false;
if (softInflight &lt; SOFT_BULKHEAD) {
  softInflight++;
  try {
    const r = await fetch(&#96;http://127.0.0.1:&#36;{RECO_PORT}/tips&#96;, {
      signal: AbortSignal.timeout(SOFT_TIMEOUT_MS),
    });
    if (r.ok) tips = (await r.json()).tips;
    else degraded = true;
  } catch { degraded = true; }
  finally { softInflight--; }
} else {
  degraded = true; // Đầy vách ngăn -&gt; bỏ qua nhanh, giữ API lõi /api/rooms mượt!
}</code></pre>
</div>

<h3>5. Rubric chấm bài (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Yêu cầu đạt (kiểm được)</th><th>Lỗi hay bị trừ điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cổng 1: Khả thi &amp; Trần phụ thuộc</strong></td><td>1,5</td><td>Tách SMTP sang <code>ASYNC</code>, PG Multi-AZ gỡ nhóm chung số phận <code>single-vps-6gb</code> (<code>0</code> nhóm), SLO Tầng 0 <code>99,9%</code> có <code>Budget_self &gt; 0</code> (<code>+12,96 phút</code> theo số giả định của lab; kèm dòng kiểm chứng PG <code>0,9995</code> ⇒ <code>-4,30 phút</code>) và <code>MTTR &lt; Budget_self</code> (vd <code>10,0 phút &lt; 12,96 phút</code>, hoặc nới SLO)</td><td>Vẫn giữ 99,99% trên 1 VPS, để SMTP đồng bộ, hoặc so MTTR với tổng <code>43,20 phút</code> thay vì <code>Budget_self</code> (-1,0)</td></tr>
    <tr><td><strong>Cổng 2: SLI Access Log &amp; Hàng đợi Redis</strong></td><td>2,0</td><td><code>valid = 1000</code> (loại <code>/healthz</code> &amp; bot <code>404</code>), đếm <code>5xx</code>/<code>524</code>/<code>499</code>, <code>p99</code> gộp thật <code>950 ms</code>; hàng đợi Redis demo chặn 3 payload lỗi từ đầu (<code>DLQ = 0</code>), 4 worker giữ <code>E2E &lt;= 350 ms</code> đạt <code>&gt;= 99%</code> và <code>Max Lag &lt;= 350 ms</code> (email thật qua SMTP ở Mốc 1 dùng ngưỡng <code>&lt;= 30 s</code>)</td><td>Lấy trung bình cộng <code>p99</code> từng cửa sổ hoặc tính lỗi 500 nhanh vào độ trễ tốt (-1,0)</td></tr>
    <tr><td><strong>Cổng 3: Cảnh báo tốc độ đốt đa cửa sổ</strong></td><td>1,5</td><td><code>0</code> báo động giả lúc 3h sáng (<code>MIN_EVENTS_5M = 40</code>), Sự kiện B phát hiện <code>&lt;= 6 phút</code> &amp; tự tắt <code>&lt;= 5 phút</code>, Sự kiện C bị <code>MED_PAGE</code> bắt trúng</td><td>Quên chốt sàn lưu lượng hoặc thiếu quy tắc <code>MED_PAGE</code> (-1,0)</td></tr>
    <tr><td><strong>Cổng 4: Cổng phát hành HTTP + Sổ kiểm toán</strong></td><td>1,5</td><td>Lúc <code>RED (-12%)</code>: chặn <code>FEATURE</code>, <code>CONFIG_CHANGE</code> và <code>SECURITY_P0</code> giả; cho qua <code>SECURITY_P0</code> &amp; <code>RELIABILITY_FIX</code> hợp lệ; ghi đủ <code>5/5</code> dòng vào SQLite</td><td>Để lọt <code>CONFIG_CHANGE</code> khi đóng băng hoặc không ghi sổ kiểm toán (-1,0)</td></tr>
    <tr><td><strong>Cổng 5: Cách ly phụ thuộc mềm &amp; Chỉ đọc</strong></td><td>1,5</td><td>Dưới treo 650 ms + tải mở Worker: <code>SLI &gt;= 99%</code>, <code>p95 &lt; 150 ms</code>; khi DB chính chết: <code>GET =&gt; 200 read-only</code> (bản chụp Redis), <code>POST =&gt; 503 READ_ONLY_MODE</code></td><td>Đặt timeout trong &gt; timeout ngoài hoặc trả 200 giả khi ghi DB thất bại (-1,0)</td></tr>
    <tr><td><strong>Hồ sơ Mốc dự án 1</strong></td><td>2,0</td><td>Chỉnh <code>03-moc-du-an-1-kiem-duyet.mjs</code> theo đúng đề tài đã đăng ký đạt <code>&gt;= 8/10</code> (mục tiêu <code>10/10</code>) kèm chính sách đồng ký và bằng chứng chạy thật</td><td>Chép nguyên số liệu LabFlow mà không đổi CUJ/phụ thuộc (-1,0)</td></tr>
  </tbody>
</table>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Kiểm toán khả thi SLO theo quý (SLO Feasibility Review):</strong> Đội SRE trưởng thành không bao giờ đồng ý con số SLO viết trên slide trước khi chạy script kiểm tra đồ thị phụ thuộc và chứng minh <code>Budget_self &gt; 0</code> — nếu phía sản phẩm muốn thêm một số 9, bảng tính sẽ chỉ thẳng khoản chi phí Multi-AZ và nhân sự trực ca cần cấp trước.</li>
  <li><strong>SLO-as-code &amp; cổng phát hành tự động trong CI/CD:</strong> Thay vì tranh cãi trên Slack mỗi khi hết ngân sách lỗi, công ty lưu đặc tả SLO và luật tốc độ đốt ngay trong Git (như Sloth/OpenSLO), rồi nối đường ống CI/CD tự truy vấn ngân sách còn lại để cưỡng chế đóng băng và ngoại lệ bảo mật trên từng lượt merge.</li>
  <li><strong>Góc kẻ xấu (tấn công đốt ngân sách lỗi &amp; khuếch đại phụ thuộc chậm):</strong> Kẻ xấu có thể đánh vào đường ống SLO theo hai hướng: (1) bơm lưu lượng rác lên endpoint công khai tạo nhiễu <code>5xx</code>/<code>429</code> nhằm đốt cạn ngân sách lỗi và ép đội kỹ thuật bị đóng băng phát hành; hoặc (2) nhắm đúng route có gọi phụ thuộc mềm không giới hạn để khuếch đại lượng request nhỏ thành cạn kiệt toàn bộ khe worker. Lọc bot đúng chuẩn ở biên, siết giới hạn tần suất theo IP và bọc mọi phụ thuộc mềm sau timeout ngắn + vách ngăn sẽ đóng kín cả hai cửa hở.</li>
</ul>

<h3>🧯 Nếu hỏng giữa giờ cao điểm</h3>
<p><strong>Tình huống:</strong> 08:06 sáng ngày mở đăng ký phòng lab FPTU. Cảnh báo <code>FAST_PAGE</code> nổ ở mức tốc độ đốt <code>22x</code> trên LabFlow, cổng dịch vụ AI gợi ý lịch bị treo 3 giây, PM nhắn Slack xin đẩy gấp “chỉ một dòng sửa cấu hình banner”, và 2 phút sau PostgreSQL chính đột ngột rớt kết nối trong lúc chuyển dự phòng.</p>
<ol>
  <li><strong>Cắt đứt phụ thuộc mềm đang treo ngay lập tức (0–30 giây):</strong> Kiểm tra vách ngăn/timeout đang đẩy cổng AI về mảng rỗng dự phòng (hoặc bật công tắc ngắt bỏ qua hẳn nó) để không một khe worker nào còn kẹt chờ 3 giây.</li>
  <li><strong>Giữ vững lệnh đóng băng — bao gồm cả tệp cấu hình (30–90 giây):</strong> Dẫn thẳng Chính sách ngân sách lỗi đã đồng ký và để Cổng phát hành chặn lượt sửa cấu hình banner (<code>403 BLOCKED_FREEZE</code>). Đẩy cấu hình phụ giữa lúc đang cháy là cách lỗi nhỏ phình thành sập diện rộng (Cloudflare 18/11/2025).</li>
  <li><strong>Xác nhận chế độ chỉ đọc từ Redis trong lúc DB chính hồi phục (1–3 phút):</strong> Kiểm tra <code>GET /api/rooms</code> vẫn trả <code>200</code> kèm <code>X-LabFlow-Mode: read-only</code> (đồng thời soi <code>ageMs</code> của bản chụp), còn <code>POST /api/bookings</code> báo nhanh <code>503 READ_ONLY_MODE</code> + <code>Retry-After</code> thay vì để kết nối DB xếp hàng nghẹt cổ hoặc giả vờ đặt thành công.</li>
  <li><strong>Nhìn cửa sổ đốt ngắn để xác nhận hệ thống đã yên (3–10 phút):</strong> Khi DB chính trở lại, theo dõi cửa sổ <code>5m</code> — cảnh báo đa cửa sổ sẽ tự tắt sau khoảng 4–5 phút lưu lượng sạch thay vì treo còi gây rối thêm cả tiếng đồng hồ.</li>
  <li><strong>Mở postmortem không đổ lỗi nếu một sự cố đốt &gt;= 20% ngân sách (sau đỉnh):</strong> Chốt mốc giờ chính xác, tính lại SLI đặt phòng gộp thật từ access log ở Load Balancer (có đủ <code>499</code>/<code>524</code>), và tạo các phiếu <code>PM-…</code> cải thiện độ bền để được ưu tiên triển khai trong lúc đóng băng.</li>
</ol>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher: “Tại sao không hứa SLO 99,99% cho LabFlow chạy trên một VPS dù Cloudflare và AWS đều hay nói tới 99,99%?”</strong><br>
    <em>Trả lời mẫu:</em> Thứ nhất, <code>99,99%</code> chỉ cho phép <code>4,32 phút</code> hỏng mỗi 30 ngày — một lần xử lý tay (<code>13,0 phút</code>) đã đốt quá 300% ngân sách tháng, nên 99,99% bắt buộc phải có chuyển dự phòng tự động và trực 24/7. Thứ hai, các phụ thuộc cứng nối tiếp nhân xác suất với nhau: theo bộ số giả định để tính trong lab — Cloudflare (<code>99,99%</code>; lưu ý Cloudflare Enterprise thực tế hứa <code>100%</code>) × App 1 VPS (<code>99,95%</code>) × PG 1 node (<code>99,95%</code>) × SMTP đồng bộ (<code>99,80%</code>) — trần chỉ đạt <code>99,690%</code>, làm ngân sách tự lo âm <code>-129,49 phút</code>. Ngay cả khi hạ xuống <code>99,9%</code> (tổng <code>43,20 phút</code>), với SLA PG managed Multi-AZ phổ biến ngoài đời là <code>99,95%</code> thì trần chỉ khoảng <code>99,89%</code> (<code>Budget_self ≈ -4,30 phút</code>); còn dưới giả định lạc quan của lab (<code>Budget_self = +12,96 phút</code>), vẫn phải đòi hỏi <code>MTTR &lt; Budget_self</code> (hạ MTTR tay về <code>10,0 phút</code> hoặc nới SLO). Không thể hứa SLO cao hơn trần chuỗi phụ thuộc thật từ hợp đồng nhà cung cấp.<br>
    <em>Câu đào sâu “vì sao?”:</em> Vì sao tách SMTP sang hàng đợi bất đồng bộ lại cứu được trần ngay mà chưa cần tốn thêm tiền hạ tầng? (Vì rút một dịch vụ ngoài ra khỏi đường nóng đồng bộ Tầng 0 giúp loại hệ số sẵn sàng của nó khỏi phép nhân nối tiếp.)<br>
    <em>Lỗi hay gặp:</em> Trả lời “99,99% chỉ cần viết code sạch hơn” hoặc tưởng tiền tín dụng bồi hoàn SLA của nhà cung cấp bù được cho thời gian chết.</li>
  <li><strong>1–2 năm kinh nghiệm: “Dashboard trung bình <code>p99</code> theo từng giờ trong 24 giờ chỉ báo <code>355 ms</code>, sao sinh viên vẫn kêu lag 1 giây lúc 08:00?”</strong><br>
    <em>Trả lời mẫu:</em> Phân vị không có tính cộng — lấy trung bình 23 giờ vắng khách cộng với 1 giờ cao điểm sẽ xoá mờ đuôi độ trễ lúc đông! Trong access log Lab 1, <code>avg(p99)</code> chỉ là <code>355,5 ms</code> nhưng <code>p99</code> gộp thật trên toàn bộ 1.000 lượt đặt phòng lên tới <strong>950 ms</strong>. Thêm nữa, trộn <code>/healthz</code> và bỏ quên mã khách bỏ chạy <code>499</code> sẽ thổi phồng độ sẵn sàng.<br>
    <em>Câu đào sâu “vì sao?”:</em> Các hệ thống giám sát production như Prometheus gộp phân vị qua nhiều cửa sổ hay nhiều máy chủ thế nào mà không cần lưu từng mẫu độ trễ thô? (Bằng cách cộng số đếm các xô histogram cố định trên mọi máy/cửa sổ trước, rồi mới ước lượng phân vị như <code>histogram_quantile(0.99, …)</code> trên tổng các xô đó.)<br>
    <em>Lỗi hay gặp:</em> Viết <code>AVG(p99)</code> trong SQL hoặc Prometheus trên các lát thời gian đã gộp sẵn.</li>
  <li><strong>Mid-level: “Vì sao Google SRE khuyên ghép cửa sổ dài với cửa sổ ngắn (như <code>1h &amp; 5m &gt;= 14,4x</code>) VÀ đặt thêm sàn lưu lượng tối thiểu?”</strong><br>
    <em>Trả lời mẫu:</em> Cửa sổ dài (<code>1h</code>) lọc bỏ các gai nhiễu 1–2 phút thoáng qua; cửa sổ ngắn (<code>5m</code>) đảm bảo còi tự tắt nhanh ngay khi sự cố xong (trong Lab 1, thời gian treo còi giảm từ <strong>55 phút</strong> xuống <strong>4 phút</strong>). Đồng thời, ghép <code>FAST_PAGE</code> với <code>MED_PAGE (6h &amp; 30m &gt;= 6x)</code> bắt trọn rò rỉ chậm kéo dài 6 giờ mà <code>14,4x</code> bỏ sót. Cuối cùng, sàn lưu lượng (<code>MIN_EVENTS_5M</code>) chặn 3–4 lỗi lẻ lúc 3 giờ sáng trên dịch vụ ít khách khỏi biến thành báo động giả <code>200x</code>.<br>
    <em>Câu đào sâu “vì sao?”:</em> Nếu lúc 3 giờ sáng bị chặn bởi <code>MIN_EVENTS_5M</code>, làm sao vẫn phát hiện được khi hệ thống sập thật lúc nửa đêm? (Kết hợp thêm đầu dò tổng hợp — Synthetic Probe — chạy đều từ bên ngoài, hoặc kéo dài cửa sổ đánh giá / gom nhóm các route cùng tính chất.)<br>
    <em>Lỗi hay gặp:</em> Chép nguyên ngưỡng <code>14,4x</code> của Google sang ứng dụng đại học ít tải mà quên sàn lưu lượng, gây mệt mỏi cảnh báo mỗi đêm.</li>
  <li><strong>3+ năm (Senior): “Giữa lúc đóng băng vì ngân sách lỗi âm, một lãnh đạo yêu cầu đẩy gấp cấu hình còn một dev gắn nhãn <code>SECURITY_P0</code> cho bản sửa giao diện. Thiết kế vận hành xử lý cả hai thế nào?”</strong><br>
    <em>Trả lời mẫu:</em> Thứ nhất, Chính sách ngân sách lỗi đã được Product, Engineering, SRE và Executive Sponsor đồng ký từ thời bình — ghi rõ <code>CONFIG_CHANGE</code> nằm trong phạm vi đóng băng (vì cấu hình lan toàn cầu nhanh như code, như bài học Cloudflare 18/11/2025 và CrowdStrike 19/07/2024). Thứ hai, Cổng phát hành CI/CD cưỡng chế máy móc và ghi mọi lượt vào sổ kiểm toán không sửa được: <code>SECURITY_P0</code> bắt buộc có mã lỗ hổng/advisory thật + Security Lead duyệt xác thực (qua CODEOWNERS/Environments của CI/CD chứ không tin nhãn tự khai) + smoke-test xanh; trường hợp lãnh đạo vượt rào chỉ đi qua làn riêng <code>EXECUTIVE_OVERRIDE</code> có ghi sổ để kiểm toán cuối quý.<br>
    <em>Câu đào sâu “vì sao?”:</em> Nếu cuối quý nào đội cũng dư tới 98% ngân sách lỗi thì sao? (Hoặc SLO đang đặt quá lỏng so với kỳ vọng người dùng, hoặc đội đang quá rụt rè — cần rà soát quý để siết SLO hoặc dùng phần ngân sách dư đầu tư cho tốc độ ra tính năng, nâng cấp và diễn tập chaos.)<br>
    <em>Lỗi hay gặp:</em> Coi lệnh đóng băng chỉ là lời nhắc miệng trên nhóm chat hoặc để các lượt đổi cấu hình lọt ngoài cổng kiểm duyệt.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu sau khi bạn đã tự sửa và chạy bản của mình. Toàn bộ lời giải chạy thật nằm ở <code>chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs</code> (cổng <code>19812</code> Gate, <code>19813</code> API, <code>19814</code> Reco, <code>19815</code> Redis). Các khối trọng tâm đã vá:</p>

<pre><code class="language-javascript">// chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs (các khối trọng tâm đã vá)
// 1. Cổng 1: Tách SMTP sang ASYNC, PG Multi-AZ gỡ Shared Fate, chốt SLO 99,9% và kiểm MTTR &lt; Budget_self
// Lưu ý: các hệ số avail dưới đây là SỐ GIẢ ĐỊNH để tính trong lab (SLA PG managed Multi-AZ thường là 99,95%,
// Cloudflare Enterprise hứa 100%). Khi áp dụng dự án thật, hãy thay bằng SLA đọc từ hợp đồng nhà cung cấp!
const humanMttrMin = HUMAN_MTTR_MIN; // Hạ từ 13,0 -&gt; 10,0 phút nhờ runbook + rollback tự động (&lt; +12,96 phút)
const deps = [
  { id: 'DEP-01', name: 'Cloudflare Proxy (gia dinh)', type: 'HARD', avail: 0.9999, host: 'edge-cf' },
  { id: 'DEP-02', name: 'App Express + nginx (gia dinh)', type: 'HARD', avail: 0.9995, host: 'single-vps-6gb' },
  { id: 'DEP-03', name: 'PostgreSQL Managed Multi-AZ (gia dinh)', type: 'HARD', avail: 0.9999, host: 'managed-pg-multiaz' },
  { id: 'DEP-04', name: 'SMTP Email (Outbox + Queue)', type: 'ASYNC', avail: 0.9980, host: 'third-party-smtp' },
];
const gate1Pass = budgetSelfMin &gt; 0 &amp;&amp; sharedFateGroups.length === 0 &amp;&amp; humanMttrMin &lt; budgetSelfMin;

// 2. Cổng 2: Lọc sự kiện hợp lệ theo CUJ + tính p99 gộp thật + chặn payload lỗi 400 trước Redis
const validBooking = accessRows.filter((r) =&gt; r.route === '/api/bookings' &amp;&amp; !r.bot);
const badBooking = validBooking.filter((r) =&gt; r.status &gt;= 500 || r.status === 499);
const trueAvail = ((validBooking.length - badBooking.length) / validBooking.length) * 100;
const fastBooking = validBooking.filter((r) =&gt; r.status &lt; 500 &amp;&amp; r.status !== 499 &amp;&amp; r.ms &lt;= 300).length;
const truePooledP99 = percentile(validBooking.map((r) =&gt; r.ms), 99);

// 3. Cổng 4: Đóng băng chặt (chặn FEATURE, CONFIG_CHANGE, SECURITY_P0 giả) + ghi sổ SQLite
if (currentBudgetPct &lt;= 0) {
  if (p.type === 'SECURITY_P0') {
    const validTicket = /^(CVE-&#92;d{4}-&#92;d{4,}|SEC-&#92;d{4}-&#92;d{3,}|GHSA-[A-Za-z0-9-]+)$/.test(p.ticketId || '');
    const validApprover = VERIFIED_SECURITY_APPROVERS.has(p.approver);
    if (validTicket &amp;&amp; validApprover &amp;&amp; p.smokeTestPassed === true) {
      status = 200; decision = 'ALLOWED_SECURITY_P0';
    } else {
      status = 403; decision = 'BLOCKED_INVALID_SECURITY';
    }
  } else if (p.type === 'RELIABILITY_FIX') {
    if (/^PM-&#92;d{4}-&#92;d{2,}$/.test(p.ticketId || '') &amp;&amp; p.smokeTestPassed === true) {
      status = 200; decision = 'ALLOWED_RELIABILITY_FIX';
    } else {
      status = 403; decision = 'BLOCKED_INVALID_RELIABILITY';
    }
  } else {
    status = 403; decision = 'BLOCKED_FREEZE'; // Chặn cả FEATURE lẫn CONFIG_CHANGE
  }
}
stmtAudit.run(p.id, p.type, decision, reason);

// 4. Cổng 5: Trả bản chụp Redis chỉ đọc khi DB chính chết; POST từ chối nhanh 503
if (primaryDbDown) {
  const snapRaw = await redis.get(snapKey);
  if (snapRaw) {
    const snap = JSON.parse(snapRaw);
    const ageMs = Date.now() - snap.savedAt;
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'X-LabFlow-Mode': 'read-only',
      'X-Snapshot-Age-Ms': String(ageMs),
    });
    return res.end(JSON.stringify({ mode: 'read-only', source: 'redis-snapshot', ageMs, rooms: snap.rooms }));
  }
}</code></pre>

<p>Output chạy thật từ bản lời giải trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, một lần chạy — số mili-giây trên máy bạn sẽ chênh nhẹ):</p>
<pre><code class="language-bash">node chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs</code></pre>
<div class="out">=== LAB 1 — LOI GIAI THAM KHAO (DA SUA DU 5 CONG CHUONG 1) ===
May do: darwin arm64, Node v26.8.1, Redis 8.2.2
Cau hinh: SLO=99.9% | MTTR=10.0p | MIN_EVENTS_5M=40 | SOFT_TIMEOUT=90ms | BULKHEAD=3 | WORKERS=4

[Cong 1 — Kha thi SLO &amp; Tran phu thuoc (Bai 1.1 + 1.4)]
  SLO chot: 99.9% (ngan sach 43.20 phut/30 ngay) | MTTR xu ly tay: 10.0 phut (&lt; Budget_self)
  Tran phu thuoc cung (so gia dinh: CF 0.9999 x App 0.9995 x PG 0.9999): 99.930% | Budget_self: +12.96 phut | Shared Fate: 0
  Thu do nhay voi SLA PG Multi-AZ thuong gap (0.9995): Tran 99.890% | Budget_self: -4.30 phut (thay bang SLA hop dong that!)
  Ket qua: DAT

[Cong 2 — Tinh SLI chuan tu access log JSONL &amp; Hang doi Redis 8.2.2 (Bai 1.2)]
  Booking valid=1000 (loai /healthz &amp; bot 404) | Avail=96.50% (dem 5xx/524/499) | Lat &lt;=300ms=93.70% | Pooled p99=950 ms
  Hang doi Redis (4 worker + chan 400=3): Enqueued=21 | E2E &lt;=350ms=100.00% | Max Lag=182.5 ms | DLQ=0 (Correctness=100.00%)
  Ket qua: DAT

[Cong 3 — Canh bao da cua so (1h&amp;5m &gt;=14.4x + 6h&amp;30m &gt;=6.0x + MIN_EVENTS) (Bai 1.3)]
  Su kien A (3h sang): Bao dong gia=KHONG (da chan nhieu)
  Su kien B (12p loi 15%): Phat hien tre=4 phut | Tu tat sau hoi phuc=4 phut
  Su kien C (6h ro ri 0.8%): MED_PAGE bat dung=164 phut (lan dau phut 1996)
  Ket qua: DAT

[Cong 4 — Cong phat hanh HTTP khi ngan sach RED -12% (Bai 1.3)]
  Ket qua: rel-201=403(BLOCKED_FREEZE) | rel-202=403(BLOCKED_FREEZE) | rel-203=403(BLOCKED_INVALID_SECURITY) | rel-204=200(ALLOWED_SECURITY_P0) | rel-205=200(ALLOWED_RELIABILITY_FIX)
  So ban ghi trong so kiem toan SQLite: 5/5
  Ket qua: DAT

[Cong 5 — Cach ly phu thuoc mem 650ms (Worker tai mo) &amp; Che do chi doc Redis 8.2.2 (Bai 1.4)]
  Pha 1 (40 req tai mo, timeout=90ms, bulkhead=3): 200=40/40 (degraded=40) | 503=0 | Timeout=0 | SLI=100.0% | p95=93.0 ms
  Pha 2 (DB chinh chet): GET /api/rooms =&gt; HTTP 200 (mode=read-only, source=redis-snapshot) | POST /api/bookings =&gt; HTTP 503 (READ_ONLY_MODE)
  Ket qua: DAT

&gt;&gt;&gt; TONG KET KIEM DUYET LOI GIAI: 5/5 cong DAT — SAN SANG CHOT MOC DU AN 1 &amp; SANG CHUONG 2 &lt;&lt;&lt;</div>

<h4>So sánh Trước vs. Sau — số đo và đánh đổi</h4>
<table>
  <thead>
    <tr><th>Cổng</th><th>Trước (Khởi đầu)</th><th>Sau (Đã vá)</th><th>Đánh đổi (mất gì / khi nào đổi ý)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Khả thi &amp; Trần</strong></td><td><code>99,99%</code> vs trần giả định <code>99,690%</code> (<code>-129,49 phút</code>, Shared Fate, <code>MTTR 13,0p &gt;= Budget_self</code>)</td><td><code>99,9%</code> vs trần giả định <code>99,930%</code> (<code>+12,96 phút</code>, 0 Shared Fate, <code>MTTR 10,0p &lt; Budget_self</code>)</td><td><strong>Lưu ý số giả định:</strong> kết quả <code>+12,96 phút</code> phụ thuộc vào hệ số giả định của lab (PG Multi-AZ <code>0,9999</code>, CF <code>0,9999</code>). Trên thực tế, SLA của PG managed Multi-AZ thường là <code>99,95%</code> (còn Cloudflare Enterprise hứa <code>100%</code>) — nếu thay PG bằng <code>0,9995</code> thì trần tụt còn <code>≈ 99,89%</code> và <code>Budget_self ≈ -4,30 phút</code> (<code>≈ -4 phút</code>)! Hãy luôn thay bằng SLA đọc từ hợp đồng nhà cung cấp thật, hạ MTTR dưới <code>Budget_self</code> (hoặc nới SLO), và lưu ý PG Multi-AZ tốn thêm chi phí cloud còn email bất đồng bộ khiến thư QR chậm vài giây (bù bằng hiện QR ngay trên web).</td></tr>
    <tr><td><strong>2. SLI Log &amp; Hàng đợi</strong></td><td>Ngây thơ <code>98,46%</code> / <code>avg(p99)=355,5 ms</code>; Queue demo E2E <code>29,17%</code>, Lag <code>838,8 ms</code>, DLQ <code>3/24</code></td><td>Booking thật <code>96,50%</code> / <code>p99</code> gộp <code>950 ms</code>; Queue demo E2E <code>100,00%</code>, Lag <code>182,5 ms</code>, DLQ <code>0</code></td><td>Gộp độ trễ thô hoặc xô histogram tốn bộ nhớ/CPU hơn lấy trung bình đơn giản, và 4 worker tiêu thụ thêm kết nối SMTP/DB — xứng đáng để không bay mù lúc cao điểm. (Hàng đợi demo dùng ngưỡng <code>&lt;= 350 ms</code>; email thật qua SMTP ở Mốc 1 dùng ngưỡng <code>&lt;= 30 s</code>.)</td></tr>
    <tr><td><strong>3. Cảnh báo tốc độ đốt</strong></td><td>Báo động giả 3h sáng = CÓ; Treo còi Sự kiện B = <code>55 phút</code>; Sự kiện C = BỎ SÓT</td><td>Báo động giả 3h sáng = KHÔNG; Phát hiện B = <code>4 phút</code>, tự tắt = <code>4 phút</code>; Bắt C <code>164 phút</code></td><td><code>MIN_EVENTS_5M = 40</code> nghĩa là một sự cố thật lúc 3 giờ sáng trên route ít khách phải nhờ đầu dò tổng hợp (Synthetic Probe) từ ngoài bắt thay vì chỉ dựa vào burn rate người dùng.</td></tr>
    <tr><td><strong>4. Cổng phát hành HTTP</strong></td><td>Để lọt <code>CONFIG_CHANGE</code> &amp; <code>SECURITY_P0</code> giả; <code>0/5</code> dòng kiểm toán</td><td>Chặn <code>FEATURE</code>, <code>CONFIG_CHANGE</code>, <code>SECURITY_P0</code> giả; cho qua bản vá P0 &amp; PM hợp lệ; <code>5/5</code> ghi sổ</td><td>Tạo ma sát lúc đóng băng (bên sản phẩm phải chờ ngân sách hồi hoặc bản vá độ bền lên trước) — nhưng đúng ma sát đó mới là mục đích của chính sách ngân sách lỗi.</td></tr>
    <tr><td><strong>5. Cách ly &amp; Chỉ đọc</strong></td><td><code>0,0%</code> SLI (<code>p95 = 502,4 ms</code>); DB chết =&gt; <code>500</code> / <code>500</code></td><td><code>100,0%</code> SLI (<code>p95 = 93,0 ms</code>); DB chết =&gt; <code>200 read-only</code> / <code>503 READ_ONLY_MODE</code></td><td>Người dùng tạm mất gợi ý cá nhân khi phụ thuộc mềm lỗi và thấy danh sách phòng hơi cũ (<code>ageMs</code>) khi DB chuyển dự phòng — tốt hơn hẳn trang lỗi 500 trắng xoá. Lưu ý: nếu đặt Redis cùng 1 VPS với PostgreSQL thì snapshot chỉ cứu khi riêng PG chết, không cứu nổi khi chết cả VPS!</td></tr>
  </tbody>
</table>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Đánh trượt 3 cổng cùng lúc bằng biến môi trường:</strong> Chạy lệnh <code>MIN_EVENTS_5M=0 SOFT_TIMEOUT_MS=600 SLO_TARGET=99.95 node chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs</code> và quan sát 3 lỗi vận hành lập tức tái xuất: Cổng 1 tụt xuống <code>Budget_self = -8,64 phút</code> (kể cả dưới giả định lạc quan PG <code>0,9999</code>, vì node App vẫn là 1 VPS — thử thêm <code>HUMAN_MTTR_MIN=13</code> ở <code>99,9%</code> để thấy Cổng 1 trượt tiêu chí <code>MTTR &lt; Budget_self</code>!), Cổng 3 nổ báo động giả lúc 03:04 sáng, còn Cổng 5 tụt xuống <code>SLI = 85,0%</code> với <code>p95 ~503 ms</code> do timeout trong <code>600 ms</code> lớn hơn timeout ngoài <code>500 ms</code>!</li>
  <li><strong>Thử thách 2 — Thêm làn <code>EXECUTIVE_OVERRIDE</code> có kiểm toán vào Cổng 4:</strong> Mở rộng <code>02-loi-giai-chuong-1-chuan.mjs</code> để lượt phát hành loại <code>EXECUTIVE_OVERRIDE</code> chỉ qua được lúc đóng băng khi do <code>cto</code> ký kèm lý do kinh doanh không rỗng, ghi một dòng cảnh báo vào <code>release_audit</code>, và tính tỉ lệ vượt rào (bắn cảnh báo quản trị nếu vượt 25% tổng lượt phát hành).</li>
  <li><strong>Thử thách 3 — Gắn trần độ cũ <code>30s</code> cho bản chụp ở Cổng 5:</strong> Trả thêm header chuẩn <code>Age</code> (tính bằng giây, theo RFC 9111) song song với header riêng <code>X-Snapshot-Age-Ms</code> đã có sẵn trong code — <em>không</em> dùng header cũ <code>Warning: 110 - "Response is Stale"</code> vì RFC 9111 đã loại bỏ header <code>Warning</code> — rồi để client tự so độ tuổi bản chụp với trần <code>30 giây</code> của Freshness SLO (hoặc cho <code>GET /api/rooms</code> gắn cờ riêng như <code>X-Snapshot-Stale: true</code> / từ chối <code>503</code> khi <code>ageMs &gt; 30000</code>) để sinh viên không nhầm số chỗ từ hôm qua thành chỗ trống hiện tại.</li>
</ul>

<h3>🛠 Mốc dự án 1</h3>
<p>Ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-0-3-lab">Mốc dự án 0</a>, bạn đã khoá đường nền vận hành cho đề tài của mình. Mốc dự án 1 bổ sung <strong>Hợp đồng SLO, Chính sách ngân sách lỗi &amp; Bảng phụ thuộc</strong> (<code>docs/milestone-1-slo-contract.md</code>) cho đúng đề tài bạn đã đăng ký — chính bộ số liệu này sẽ làm đầu vào cho bài toán năng lực ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Chương 2</a> và buổi bảo vệ <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Dự án cuối khoá Chương 13</a>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thực đơn SLI theo CUJ &amp; điểm đo</div><div class="lz-nsub">Đặc tả &gt;= 3 CUJ (có &gt;= 1 hành trình bất đồng bộ/hàng đợi) kèm bộ lọc sự kiện hợp lệ, vị trí đo (LB/Synthetic/Queue) và công thức SLI cụ thể.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">SLO phân tầng &amp; Bảng phụ thuộc</div><div class="lz-nsub">Đặt mục tiêu SLO khả thi (tránh bẫy 100%), thay bằng SLA đọc từ hợp đồng nhà cung cấp thật, liệt kê &gt;= 5 phụ thuộc (<code>HARD</code>/<code>SOFT</code>/<code>ASYNC</code>), gỡ Shared Fate Tầng 0 và chứng minh <code>Budget_self &gt; 0</code> cùng <code>MTTR &lt; Budget_self</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cảnh báo đốt &amp; Chính sách đồng ký</div><div class="lz-nsub">Cấu hình <code>FAST_PAGE (1h&amp;5m)</code> + <code>MED_PAGE (6h&amp;30m)</code> + <code>MIN_EVENTS_5M</code>, đóng băng cả tính năng lẫn cấu hình khi <code>&lt;= 0%</code>, quy định rõ ngoại lệ bảo mật/độ bền và ký đủ vai trò trên bản 1 trang.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bằng chứng Lab 1 chạy thật (5/5 cổng)</div><div class="lz-nsub">Lưu output trước/sau chạy trên chính máy bạn (<code>p99</code> gộp thật, reset 4 phút, cổng ghi sổ <code>5/5</code>, cách ly <code>100%</code>, chế độ <code>read-only</code> Redis) và gắn tag <code>milestone-1</code>.</div></div></div>
</div>

<h4>Mốc dự án 1 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>Đề tài (từ Bài 0.8)</th><th>SLO Tầng 0 &amp; SLI chính</th><th>SLI hàng đợi/nền cần theo dõi</th><th>Phụ thuộc mềm cần cách ly + chế độ chỉ đọc</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (mặc định)</strong></td><td><code>99,9%</code> sẵn sàng đặt phòng &amp; độ trễ <code>&lt;= 300 ms</code>; <code>99,5%</code> độ tươi danh sách phòng</td><td>Hàng đợi gửi email xác nhận &amp; mã QR (email thật qua SMTP: <code>E2E &lt;= 30 s</code>, <code>0</code> DLQ — khác với ngưỡng <code>&lt;= 350 ms</code> của hàng đợi demo ở Cổng 2)</td><td>AI gợi ý lịch (timeout <code>90 ms</code> + vách ngăn); bản chụp danh sách phòng trên Redis (<code>200 read-only</code>)</td></tr>
    <tr><td><strong>2. FlashCart</strong></td><td><code>99,9%</code> đặt đơn/giữ tồn kho &amp; độ trễ <code>&lt;= 400 ms</code></td><td>Hàng đợi xuất hoá đơn &amp; webhook giao vận (<code>Oldest-Item Age &lt;= 60 s</code>)</td><td>Khung gợi ý sản phẩm (trả rỗng); bản chụp danh mục sản phẩm khi DB ghi gặp sự cố</td></tr>
    <tr><td><strong>3. ExamHub</strong></td><td><code>99,9%</code> nhận bài nộp &amp; độ bền biên nhận 10 phút cuối giờ</td><td>Hàng đợi chấm tự động / kiểm đạo văn (<code>E2E &lt;= 120 s</code>, <code>0</code> mất bài)</td><td>Bảng xếp hạng lớp (ẩn khi chậm); bản chụp đề thi ở chế độ chỉ đọc</td></tr>
    <tr><td><strong>4. ClinicQueue</strong></td><td><code>99,9%</code> lấy số khám &amp; check-in giờ cao điểm sáng</td><td>Hàng đợi nhắn tin SMS/Zalo nhắc lịch (<code>E2E &lt;= 45 s</code>)</td><td>Tra cứu bảo hiểm phụ trợ (chuyển nhập tay); bản chụp lịch bác sĩ chỉ đọc</td></tr>
    <tr><td><strong>5. TicketBox Mini</strong></td><td><code>99,9%</code> giữ ghế &amp; nhận callback thanh toán</td><td>Hàng đợi sinh vé PDF/QR (<code>E2E &lt;= 20 s</code>, <code>0</code> DLQ)</td><td>Đánh giá khán đài (trả rỗng); trang sự kiện tĩnh trên CDN/Redis ở chế độ chỉ đọc</td></tr>
    <tr><td><strong>6. Tự chọn (vd <code>cuongthai.com</code>)</strong></td><td><code>99,9%</code> đọc bài khoá học/API &amp; đăng nhập (tôn trọng trần 1 VPS!)</td><td>Hàng đợi bản tin AI / báo cáo nền (<code>lease</code> + bộ quét 60 giây)</td><td>Chuỗi 3 cổng LLM (cầu dao lỗi <code>401/403</code>); chế độ chỉ đọc bài học từ cache</td></tr>
  </tbody>
</table>

<h4>Bộ tự kiểm duyệt Mốc dự án 1</h4>
<p>Thay đối tượng <code>hoSoMoc1</code> trong <code>chay/vhl-1-5-lab/03-moc-du-an-1-kiem-duyet.mjs</code> bằng CUJ, bảng phụ thuộc, ngưỡng tốc độ đốt, chính sách đồng ký và số đo Cổng 1–5 của chính đề tài bạn, rồi chạy (thuần Node.js, không cần CSDL ngoài):</p>
<pre><code class="language-bash">node chay/vhl-1-5-lab/03-moc-du-an-1-kiem-duyet.mjs</code></pre>
<div class="out">=== KIEM DUYET HO SO MOC DU AN 1 (MILESTONE 1 SLO &amp; DEPENDENCY SCORECARD) ===
De tai: LabFlow (FPTU Lab Booking &amp; Equipment Lending)

[DAT  ] (2/2d) 1. Dac ta SLI cho &gt;= 3 CUJ (co diem do, loc hop le &amp; &gt;= 1 SLI hang doi)
        -&gt; 3 CUJ | co SLI hang doi=CO
[DAT  ] (1/1d) 2. SLO phan tang (tranh bay 100%) va MTTR tay &lt; Budget_self Tier 0
        -&gt; Tier 0=99.9% (43.20p/30d, Budget_self=+12.96p) | MTTR=10.0p
[DAT  ] (2/2d) 3. Bang phu thuoc (HARD/SOFT/ASYNC), 0 Shared Fate o HARD, Budget_self &gt; 0
        -&gt; 6 phu thuoc | Tran=99.930% | Budget_self=+12.96p | SharedFate=0
[DAT  ] (1/1d) 4. Canh bao toc do dot da cua so (FAST + MED) kem chot MIN_EVENTS_5M
        -&gt; FAST=1h&amp;5m&gt;=14.4x | MED=6h&amp;30m&gt;=6x | MIN_5M=40
[DAT  ] (2/2d) 5. Chinh sach ngan sach loi co ky duyet, dong bang ca CONFIG, ngoai le chat
        -&gt; 4 vai tro ky | Dong bang: FEATURE+CONFIG_CHANGE | Postmortem &gt;=20%
[DAT  ] (2/2d) 6. Bang chung thuc nghiem 5/5 cong Lab 1 (reset &lt;=5p, soft SLI &gt;=99%, read-only)
        -&gt; Cong=5/5 | Reset=4p | SoftDep SLI=100.0% | ReadOnly=200/503

&gt;&gt;&gt; TONG DIEM MOC DU AN 1: 10/10 — DU DIEU KIEN SANG CHUONG 2 (NANG LUC &amp; CHI PHI) &lt;&lt;&lt;</div>

<div class="callout ok">
  <p><strong>🎯 Mốc dự án 1 — Đạt khi:</strong></p>
  <ul>
    <li>Repo Git của bạn có tag <code>milestone-1</code> chứa <code>docs/milestone-1-slo-contract.md</code> (SLI theo CUJ, SLO phân tầng, Bảng phụ thuộc, Chính sách ngân sách lỗi 1 trang đã đồng ký) cùng tệp Lab 1 bạn tự vá.</li>
    <li>Bạn lưu đủ cả output TRƯỚC (<code>0/5</code>) và SAU (<code>5/5</code>) chạy trên máy mình (có ghi rõ hệ điều hành và phiên bản Node).</li>
    <li>Tệp <code>03-moc-du-an-1-kiem-duyet.mjs</code> đã thay bằng dữ liệu đề tài của bạn in ra tối thiểu <strong>8/10</strong> (mục tiêu <strong>10/10</strong>).</li>
  </ul>
</div>
<p>Bước tiếp theo sau Mốc dự án 1: làm 8 câu trắc nghiệm tình huống ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-6-quiz">Kiểm tra Chương 1 (Bài 1.6)</a>, rồi chuyển sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-2-1-du-bao">Chương 2 — Lập kế hoạch năng lực và chi phí</a> (quy trình trực ca xử lý sự cố đầy đủ sẽ học kỹ ở <a href="/courses/incident-response">Incident Response</a> và công cụ đo tải chuyên sâu sẽ học kỹ ở <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/vhl-1-5-lab/01-khoi-dau-chuong-1-hong.mjs</code> và ghi lại nguyên văn 5 chỉ số TRƯỚC trên máy bạn (ghi rõ hệ điều hành, CPU và phiên bản Node).</li>
    <li>Sao chép <code>01-khoi-dau-chuong-1-hong.mjs</code> sang tệp riêng của bạn rồi tự sửa dần Cổng 1 → 5 nhờ Gợi ý bậc 1 → 2 → 3 trước khi mở <code>02-loi-giai-chuong-1-chuan.mjs</code>.</li>
    <li>Chạy thử thí nghiệm phá vỡ <code>MIN_EVENTS_5M=0 SOFT_TIMEOUT_MS=600 SLO_TARGET=99.95 node chay/vhl-1-5-lab/02-loi-giai-chuong-1-chuan.mjs</code> để tận mắt thấy Cổng 1, 3 và 5 trượt (<code>2/5</code>), sau đó chạy lại mặc định xác nhận <code>5/5 cong DAT</code>.</li>
    <li>Cập nhật <code>hoSoMoc1</code> trong <code>chay/vhl-1-5-lab/03-moc-du-an-1-kiem-duyet.mjs</code> theo đúng đề tài bạn đã đăng ký và chạy tới khi in <code>10/10 — DU DIEU KIEN SANG CHUONG 2</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Tệp tự vá của bạn in <code>5/5 cong DAT</code>, bạn đã kiểm chứng thí nghiệm <code>2/5</code> với biến môi trường, và bộ chấm Mốc 1 cho đề tài riêng in <code>10/10</code> đã commit kèm tag <code>milestone-1</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Reliability Contract (hợp đồng độ tin cậy)</span><span class="v">Bộ tài liệu &amp; cơ chế cưỡng chế gồm SLI theo CUJ, SLO phân tầng khả thi, bảng phụ thuộc, cảnh báo tốc độ đốt và chính sách ngân sách lỗi đồng ký.</span></div>
  <div class="kv"><span class="k">Self-Managed Error Budget — <code>Budget_self</code> (ngân sách tự lo)</span><span class="v">Số phút hỏng còn lại cho chính đội mình sau khi trừ phần ngân sách bị chuỗi phụ thuộc cứng tiêu thụ.</span></div>
  <div class="kv"><span class="k">Pooled Percentile — <code>p99</code> gộp (phân vị gộp)</span><span class="v">Độ trễ đuôi tính trên toàn bộ dữ liệu thô gom chung (hoặc tổng xô histogram), tránh sai số toán học khi lấy trung bình cộng phân vị từng cửa sổ.</span></div>
  <div class="kv"><span class="k">Multi-Window Burn-Rate Alert (cảnh báo tốc độ đốt đa cửa sổ)</span><span class="v">Luật cảnh báo SLO buộc đồng thời cửa sổ dài (lọc nhiễu) và cửa sổ ngắn (tự tắt nhanh) cùng vượt ngưỡng tốc độ đốt.</span></div>
  <div class="kv"><span class="k">Traffic Floor — <code>MIN_EVENTS_5M</code> (sàn lưu lượng tối thiểu)</span><span class="v">Số sự kiện hợp lệ tối thiểu cần có trước khi cảnh báo tốc độ đốt được phép nổ, chặn báo động giả lúc 3 giờ sáng vắng khách.</span></div>
  <div class="kv"><span class="k">Release Gate (cổng phát hành)</span><span class="v">Bước kiểm tự động trên CI/CD cưỡng chế đóng băng (cả mã lẫn cấu hình) và xác minh ngoại lệ bảo mật hoặc sửa độ bền.</span></div>
  <div class="kv"><span class="k">Grey Failure (hỏng xám)</span><span class="v">Tình trạng phụ thuộc bị treo chậm kéo dài (vd 650 ms) không ném ngoại lệ nhưng âm thầm làm cạn toàn bộ khe worker theo Định luật Little.</span></div>
  <div class="kv"><span class="k">Bulkhead + Read-Only Snapshot (vách ngăn + bản chụp chỉ đọc)</span><span class="v">Giới hạn số lượt gọi đồng thời vào phụ thuộc mềm, đồng thời trả bản chụp chỉ đọc từ bộ đệm (<code>200</code>) và từ chối ghi nhanh (<code>503</code>) khi DB chính hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>SLO chỉ có giá trị khi vượt qua phép tính phụ thuộc và SLA hợp đồng thật: dưới bộ số giả định của lab, tách SMTP đồng bộ sang <code>ASYNC</code>, gỡ Shared Fate <code>single-vps-6gb</code> bằng PG Multi-AZ, đặt Tầng 0 ở <code>99,9%</code> và hạ MTTR tay về <code>10,0 phút</code> đã lật <code>Budget_self</code> từ <code>-129,49 phút</code> sang <code>+12,96 phút</code> với <code>MTTR &lt; Budget_self</code> (còn với SLA PG Multi-AZ phổ biến <code>0,9995</code> thì trần chỉ <code>≈ 99,89%</code> và <code>Budget_self ≈ -4,30 phút</code> — luôn đọc hợp đồng thật!).</li>
  <li>Trung bình ngây thơ nói dối hai lần: lọc đúng sự kiện <code>/api/bookings</code> phơi bày sẵn sàng thật (<code>96,50%</code> so với <code>98,46%</code>) và <code>p99</code> gộp thật (<code>950 ms</code> so với <code>avg(p99) = 355,5 ms</code>), còn chặn lỗi <code>400</code> từ đầu + 4 worker đưa hàng đợi Redis demo (<code>&lt;= 350 ms</code>) từ <code>29,17%</code> (3 DLQ) lên <code>100,00%</code> (0 DLQ) (email thật qua SMTP ở Mốc 1 lấy ngưỡng <code>&lt;= 30 s</code>).</li>
  <li>Cảnh báo đa cửa sổ (<code>1h &amp; 5m &gt;= 14,4x</code> + <code>6h &amp; 30m &gt;= 6,0x</code>) kèm chốt <code>MIN_EVENTS_5M = 40</code> triệt tiêu báo động giả 03:04 sáng, rút thời gian treo còi sau hồi phục từ <code>55 phút</code> xuống <code>4 phút</code> và bắt trúng rò rỉ chậm 6 giờ 0,8% (<code>8x</code>).</li>
  <li>Khi ngân sách lỗi vào <code>RED</code>, Cổng phát hành HTTP có sổ kiểm toán SQLite phải chặn cả <code>FEATURE</code>, <code>CONFIG_CHANGE</code> lẫn nhãn <code>SECURITY_P0</code> giả, chỉ cho qua bản vá bảo mật P0 đã xác minh và phiếu sửa độ bền sau postmortem.</li>
  <li>Dưới lỗi hỏng xám 650 ms kiểm bằng tải mở Worker độc lập, <code>try/catch</code> trần kéo <code>GET /api/rooms</code> về <code>0,0%</code> SLI, trong khi timeout <code>90 ms</code> + vách ngăn <code>3</code> khe giữ vững <code>100,0%</code> SLI (<code>p95 = 93,0 ms</code>) và bản chụp Redis cứu luồng đọc ở <code>200 read-only</code> khi DB chính chết.</li>
  <li>Mốc dự án 1 khoá đủ SLI theo CUJ, SLO phân tầng, Bảng phụ thuộc, cảnh báo đốt, chính sách đồng ký và bằng chứng chạy thật 5/5 cổng trước khi bước sang lập kế hoạch năng lực ở Chương 2.</li>
</ul>

<a class="link-card" href="https://sre.google/sre-book/table-of-contents/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Mục lục chính thức</span><span class="lc-sub">Tài liệu gốc miễn phí về mục tiêu độ tin cậy (SLO), ngân sách lỗi và chấp nhận rủi ro trong vận hành hằng ngày.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Cảnh báo trên SLO (Alerting on SLOs)</span><span class="lc-sub">Trọn bộ công thức cảnh báo tốc độ đốt đa cửa sổ (14,4x / 6x / 3x / 1x), thời gian tự tắt và xử lý lưu lượng thấp.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Hướng dẫn chuẩn về miền lỗi, cách ly phụ thuộc, suy giảm có chủ đích và phép tính độ sẵn sàng.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders’ Library</span><span class="lc-sub">Các bài viết chuyên sâu về ngân sách timeout, vách ngăn (bulkhead), tính ổn định tĩnh và chặn sập dây chuyền.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu cấu trúc danh sách Redis (<code>LPUSH</code>/<code>RPOP</code>) và khoá bản chụp có hạn (<code>SET ... EX</code>) dùng trong Cổng 2 và Cổng 5.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/18-november-2025-outage/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Blog Cloudflare — Postmortem sự cố ngày 18/11/2025</span><span class="lc-sub">Bằng chứng thực tế lý giải vì sao cập nhật tệp cấu hình/dữ liệu cũng phải đi qua lệnh đóng băng và cổng kiểm hợp lệ như code.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1",
      slug: "vhl-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 1: số 9 và trần MTTR, chọn và đo SLI theo hành trình và hàng đợi, cảnh báo tốc độ đốt đa cửa sổ, đóng băng ngân sách và ngoại lệ bảo mật P0, SLA nhà cung cấp, hỏng xám, chế độ chỉ đọc và kiểm toán 5 cổng Mốc dự án 1.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.6 · Chapter Quiz</span>
<h2>Check whether your SLOs, SLIs, burn rates, and dependency math hold up</h2>
<p class="lead">Eight scenario-based questions covering every operational decision in Chapter 1 in 18 minutes. Answer from memory first; the questions follow the exact order of lessons 1.1 through 1.5 so you can pinpoint which calculation or mechanism still needs reinforcement before moving to capacity planning.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> If a scenario trips you up, revisit the matching lesson before starting Chapter 2: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">1.1 Nines, minutes &amp; cost</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">1.2 Choosing &amp; measuring SLIs</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">1.3 Error budgets &amp; burn rates</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">1.4 Provider SLAs &amp; dependencies</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">1.5 Chapter 1 lab</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li>I can convert availability nines into monthly minutes (99.9% = 43.2 min; 99.99% = 4.32 min), check whether human Mean Time to Recovery (MTTR) and database failover latency even fit inside the budget, explain why peak-hour request loss burns far faster than clock minutes, and explain why 100% or silent over-achievement (the Chubby trap) harms operations (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Lesson 1.1</a>).</li>
  <li>I can select SLIs per Critical User Journey (CUJ — a core end-to-end user flow such as booking a room) across Availability, Latency, Freshness, and Correctness, pick the right vantage point (Load Balancer + Synthetic Probes cross-checked with Client Real User Monitoring, or RUM, instead of trusting app logs alone), and add queue SLIs (Oldest-Item Age, End-to-End Completion, Dead-Letter Queue / DLQ) so HTTP <code>202 Accepted</code> never creates a false green dashboard (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>).</li>
  <li>I can compute honest SLIs from JSONL access logs by excluding <code>/healthz</code> and scanner bot <code>404</code>s, counting real <code>5xx</code>/<code>524</code>/<code>499</code> failures, and aggregating raw <code>sum(good) / sum(valid)</code> plus pooled percentiles instead of averaging window percentages or taking <code>avg(p99)</code> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>).</li>
  <li>I can configure multi-window multi-burn-rate alerts (<code>1h AND 5m &gt;= 14.4x</code> for fast outages, <code>6h AND 30m &gt;= 6.0x</code> for slow leaks) with a minimum-traffic floor (<code>MIN_EVENTS_5M</code>) to eliminate 3 AM false pages and cut post-recovery alert reset time from ~54 minutes down to ~4 minutes (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lesson 1.3</a>).</li>
  <li>I can enforce an error-budget freeze across both feature releases and non-emergency <code>CONFIG_CHANGE</code> pushes, separate valid <code>SECURITY_P0</code> exceptions (advisory ID + Security Lead sign-off + smoke test) from abuse, and explain why the 1-page policy must be co-signed in peacetime and backed by verified CI/CD identity controls (OIDC / CODEOWNERS) rather than trusting an <code>approver</code> field in a JSON body (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lessons 1.3</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">1.5</a>).</li>
  <li>I can calculate <code>Budget_self = Budget_target - Budget_deps</code> from vendor SLAs, stop a hanging soft dependency (grey failure) from exhausting worker slots under Little&rsquo;s Law using timeout budgets + concurrency bulkheads + fallback, and serve degraded read-only responses from a Redis snapshot (returning <code>503 READ_ONLY_MODE</code> on writes) while respecting single-VPS shared-fate limits (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>).</li>
</ul>

<h3>Quick term refresher</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CUJ (Critical User Journey)</span><span class="v">An end-to-end user workflow whose failure directly hurts users, such as browsing or booking a lab room (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>).</span></div>
  <div class="kv"><span class="k">RUM (Real User Monitoring)</span><span class="v">Telemetry collected from real browsers or mobile clients to capture edge/ISP drops that server logs never see (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>).</span></div>
  <div class="kv"><span class="k">DLQ (Dead-Letter Queue)</span><span class="v">A separate holding queue where repeatedly failing async jobs land so they do not block healthy work (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Lesson 1.2</a>).</span></div>
  <div class="kv"><span class="k">Grey failure</span><span class="v">A partial degradation where a dependency slows down or hangs instead of crashing cleanly, slipping past naive <code>try/catch</code> blocks (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>).</span></div>
  <div class="kv"><span class="k">Bulkhead</span><span class="v">A concurrency or slot cap isolating one downstream call so its slowness cannot starve the rest of the service (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>).</span></div>
  <div class="kv"><span class="k">Little&rsquo;s Law (L = &lambda; &times; W)</span><span class="v">Occupied worker slots equal arrival rate times wait duration, explaining why hanging calls exhaust capacity fast (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Lesson 1.4</a>).</span></div>
  <div class="kv"><span class="k">OIDC / CODEOWNERS</span><span class="v">Cryptographic CI/CD workload identity (OpenID Connect) and repository reviewer rules that verify who approved a deploy (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Lessons 1.3</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">1.5</a>).</span></div>
</div>

<h3>How Chapter 1 connects</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 1.1</span>
    <span class="lz-t">Nines, MTTR &amp; marginal cost</span>
    <span class="lz-d">Monthly outage clocks, human recovery time (MTTR) ceilings, real failover timing, 4th-nine total cost (TCO: infra + full-time on-call FTE), and why 100% fails operationally.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 1.2</span>
    <span class="lz-t">SLI menu, vantage points &amp; queues</span>
    <span class="lz-d">Per-CUJ Availability/Latency/Freshness, Load Balancer + Synthetic + RUM vs phantom <code>200</code>s in app logs, honest JSONL log aggregation, and Redis queue SLIs (including DLQ).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 1.3</span>
    <span class="lz-t">Error budgets, burn rates &amp; release gate</span>
    <span class="lz-d">4-tier budget states, multi-window multi-burn-rate alerting with <code>MIN_EVENTS_5M</code>, freezing config pushes, P0 security exceptions, and 4-role co-signing.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 1.4</span>
    <span class="lz-t">Vendor SLAs, grey failures &amp; read-only</span>
    <span class="lz-d">SLA credits vs real business loss, <code>Budget_self</code> ceilings, bounding slow hangs (grey failures) with timeout + bulkhead, multi-gateway circuit breakers, and read-only snapshots.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 1.5</span>
    <span class="lz-t">5-gate SLO lab &amp; Milestone 1</span>
    <span class="lz-d">Turning a broken <code>0/5</code> Chapter 1 stack into a verified <code>5/5</code> SLO contract with real Redis 8.2.2, SQLite audit trails, isolated open-load checks, and CI/CD OIDC/CODEOWNERS hardening.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — the three mistakes learners miss most in Chapter 1.</strong> First, averaging SLI percentages or <code>p99</code> latencies across equal time windows (which erases peak-hour traffic weight and hides nearly a full second of real tail latency). Second, assuming a <code>try/catch</code> block makes a downstream call a &ldquo;soft dependency&rdquo; (a slow grey failure never throws fast — it fills every worker slot under Little&rsquo;s Law until the core API dies unless you add both a timeout budget and a bulkhead). Third, freezing only application code during a <code>RED</code> error budget while letting <code>CONFIG_CHANGE</code> or unverified <code>SECURITY_P0</code> labels slip straight to production.</p>
</div>

<h3>What interviewers will ask</h3>
<div class="note-ct">
  <ul>
    <li><strong>Missed Q1–Q2?</strong> Interviewers love quick mental math: <em>&ldquo;Convert 99.95% into monthly downtime minutes (21.6 min), explain why 100% is the wrong SLO target, and explain why 2 minutes of peak outage hurts more than 2 minutes at 3 AM.&rdquo;</em></li>
    <li><strong>Missed Q3–Q4?</strong> Expect observability questions: <em>&ldquo;Why can app logs show 98% green while users see 72%, why is <code>avg(p99)</code> mathematically invalid, and why is HTTP <code>202</code> or Redis <code>LLEN</code> not enough to monitor an async queue?&rdquo;</em></li>
    <li><strong>Missed Q5–Q8?</strong> Senior/SRE loops drill operational design: <em>&ldquo;Why pair a long and short burn-rate window with <code>AND</code> plus a traffic floor, why must a budget freeze cover config pushes, and how do you stop a slow optional API from taking down your core checkout?&rdquo;</em></li>
  </ul>
</div>

<a class="link-card" href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Service Level Objectives</span><span class="lc-sub">Foundational guide on choosing SLIs, defining realistic SLOs, avoiding 100% targets, and managing the over-achievement trap.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Implementing SLOs &amp; Error Budget Policies</span><span class="lc-sub">Reference structure for SLI specification vs implementation, the SLI menu, and co-signed error budget policies.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Alerting on SLOs</span><span class="lc-sub">Multi-window multi-burn-rate math (14.4x/6x/3x/1x), detection vs reset time, and handling low-traffic services.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Reliability Pillar</span><span class="lc-sub">Patterns for isolating dependencies, bounding timeouts, graceful degradation, and avoiding single points of failure.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.6 · Kiểm tra chương</span>
<h2>Kiểm xem SLO, SLI, tốc độ đốt và phép tính phụ thuộc đã thật sự vững chưa</h2>
<p class="lead">Tám câu hỏi tình huống tổng hợp mọi quyết định vận hành của Chương 1 trong 18 phút. Hãy trả lời bằng trí nhớ trước; các câu đi theo đúng thứ tự từ Bài 1.1 tới Bài 1.5 để bạn nhận ra ngay phép tính hay cơ chế nào còn mờ trước khi sang Chương 2 (Lập kế hoạch năng lực và chi phí).</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8.</strong> Câu nào làm bạn phân vân, hãy mở lại đúng bài tương ứng trước khi sang Chương 2: <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">1.1 Các số 9, phút và tiền</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">1.2 Chọn và đo SLI</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">1.3 Ngân sách lỗi &amp; tốc độ đốt</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">1.4 SLA nhà cung cấp &amp; phụ thuộc</a> · <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">1.5 Lab chương 1</a>.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li>Tôi quy đổi được các số 9 ra phút hỏng mỗi tháng (99,9% = 43,2 phút; 99,99% = 4,32 phút), kiểm được xem thời gian khôi phục trung bình (MTTR) xử lý tay và độ trễ chuyển dự phòng CSDL có lọt vừa ngân sách hay không, giải thích được vì sao mất request lúc đỉnh tải đốt ngân sách gấp bội so với đồng hồ thường, và vì sao mục tiêu 100% hay vượt chuẩn quá mức (bẫy Chubby) đều có hại (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-1-so-chin">Bài 1.1</a>).</li>
  <li>Tôi chọn được SLI theo từng hành trình người dùng cốt lõi (CUJ — như xem phòng hay đặt phòng) trên đủ trục Độ sẵn sàng, Độ trễ, Độ tươi dữ liệu (Freshness) và Độ đúng (Correctness), chọn đúng vị trí đo (Load Balancer + Thăm dò tổng hợp kiểm chéo đo từ người dùng thật Client RUM thay vì chỉ tin log app), và đặt SLI cho hàng đợi (Tuổi job cũ nhất, Độ trễ đầu–cuối, hàng đợi thư chết DLQ) để HTTP <code>202 Accepted</code> không đánh lừa (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>).</li>
  <li>Tôi tính được SLI trung thực từ access log JSONL: loại <code>/healthz</code> và bot quét <code>404</code>, đếm đúng <code>5xx</code>/<code>524</code>/<code>499</code>, rồi gộp theo tổng sự kiện thô <code>sum(good) / sum(valid)</code> và gộp mảng/histogram để tính <code>p99</code> thật thay vì lấy trung bình cộng cửa sổ hay <code>avg(p99)</code> (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>).</li>
  <li>Tôi thiết lập được cảnh báo tốc độ đốt nhiều cửa sổ (<code>1h AND 5m &gt;= 14,4x</code> cho sự cố gắt, <code>6h AND 30m &gt;= 6,0x</code> cho rò rỉ chậm) kèm chốt sàn lưu lượng tối thiểu (<code>MIN_EVENTS_5M</code>) để chặn báo động giả 3 giờ sáng và rút thời gian treo còi sau hồi phục từ ~54 phút xuống còn ~4 phút (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a>).</li>
  <li>Tôi áp được chính sách đóng băng ngân sách phủ cả mã tính năng lẫn <code>CONFIG_CHANGE</code> không khẩn cấp, phân biệt ngoại lệ <code>SECURITY_P0</code> hợp lệ (mã advisory + duyệt Security Lead + smoke-test) với chiêu lách luật, và giải thích được vì sao chính sách 1 trang phải được đồng ký lúc thời bình kèm xác thực danh tính từ CI/CD (OIDC / CODEOWNERS) thay vì tin trường <code>approver</code> gửi trong JSON body (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">1.5</a>).</li>
  <li>Tôi tính được ngân sách tự lo <code>Budget_self = Budget_target - Budget_deps</code> từ SLA nhà cung cấp, ngăn phụ thuộc mềm bị treo (hỏng xám — grey failure) ăn cạn khe worker theo Định luật Little bằng ngân sách timeout + vách ngăn đồng thời (bulkhead) + fallback, và dựng chế độ chỉ đọc từ bản chụp Redis (trả <code>503 READ_ONLY_MODE</code> cho lệnh ghi) có nhận thức rõ giới hạn chung số phận trên 1 VPS (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>).</li>
</ul>

<h3>Nhắc nhanh thuật ngữ Chương 1</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CUJ (Hành trình người dùng cốt lõi)</span><span class="v">Luồng thao tác đầu–cuối quan trọng như xem phòng hay đặt chỗ, là đơn vị gắn SLI/SLO (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>).</span></div>
  <div class="kv"><span class="k">RUM (Đo từ người dùng thật)</span><span class="v">Tín hiệu thu ngay trên trình duyệt/thiết bị để thấy lỗi đứt mạng biên/ISP mà log máy chủ bỏ sót (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>).</span></div>
  <div class="kv"><span class="k">DLQ (Hàng đợi thư chết)</span><span class="v">Hàng đợi tách riêng các job xử lý hỏng nhiều lần để không làm tắc luồng công việc lành mạnh (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-2-chon-sli">Bài 1.2</a>).</span></div>
  <div class="kv"><span class="k">Grey failure (Hỏng xám)</span><span class="v">Trạng thái dịch vụ chậm hoặc treo lơ lửng thay vì báo lỗi ngay, dễ lọt qua khối <code>try/catch</code> đơn giản (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>).</span></div>
  <div class="kv"><span class="k">Bulkhead (Vách ngăn đồng thời)</span><span class="v">Giới hạn số khe xử lý tối đa cho một phụ thuộc để nó treo cũng không hút cạn tài nguyên cả dịch vụ (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>).</span></div>
  <div class="kv"><span class="k">Định luật Little (L = &lambda; &times; W)</span><span class="v">Số khe bận bằng lưu lượng nhân thời gian chờ, giải thích vì sao cuộc gọi treo kéo sập toàn bộ API (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-4-phu-thuoc">Bài 1.4</a>).</span></div>
  <div class="kv"><span class="k">OIDC / CODEOWNERS</span><span class="v">Danh tính mật mã của pipeline CI/CD (OpenID Connect) và luật chủ sở hữu mã giúp xác thực người duyệt thật (<a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-3-ngan-sach">Bài 1.3</a> &amp; <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-1-5-lab">1.5</a>).</span></div>
</div>

<h3>Mạch kiến thức Chương 1</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 1.1</span>
    <span class="lz-t">Các số 9, MTTR &amp; chi phí biên</span>
    <span class="lz-d">Đồng hồ phút hỏng, trần thời gian khôi phục (MTTR) tay, đo độ trễ failover thật, tổng chi phí TCO số 9 thứ tư (máy + nhân sự trực FTE 24/7) và vì sao 100% là mục tiêu sai.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 1.2</span>
    <span class="lz-t">Thực đơn SLI, vị trí đo &amp; hàng đợi</span>
    <span class="lz-d">SLI theo CUJ (gồm cả Freshness), đối chiếu App vs LB vs Synthetic vs RUM chống <code>200</code> ảo, tính SLI chuẩn từ log JSONL và 3 SLI hàng đợi Redis (kèm DLQ).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 1.3</span>
    <span class="lz-t">Ngân sách lỗi, tốc độ đốt &amp; cổng deploy</span>
    <span class="lz-d">Bốn nấc ngân sách gắn nhịp phát hành, cảnh báo đa cửa sổ có <code>MIN_EVENTS_5M</code>, đóng băng cả cấu hình, ngoại lệ bảo mật P0 và đồng ký 4 vai trò.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 1.4</span>
    <span class="lz-t">SLA nhà cung cấp, hỏng xám &amp; chỉ đọc</span>
    <span class="lz-d">Tín dụng SLA vs thiệt hại thật, trần <code>Budget_self</code>, chặn hỏng xám bằng timeout + bulkhead, cầu dao đa cổng và chế độ chỉ đọc từ bản chụp Redis.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 1.5</span>
    <span class="lz-t">Lab 5 cổng SLO &amp; Mốc dự án 1</span>
    <span class="lz-d">Nâng toàn bộ hệ thống Chương 1 từ trượt <code>0/5</code> lên đạt <code>5/5</code> cổng với Redis 8.2.2 thật, sổ kiểm toán SQLite, tải mở tách Worker và siết OIDC/CODEOWNERS.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — ba lỗi dễ đánh lừa nhất trong bài kiểm tra Chương 1.</strong> Thứ nhất, lấy trung bình cộng phần trăm SLI hoặc trung bình cộng <code>p99</code> giữa các cửa sổ thời gian bằng nhau (làm xoá mất trọng số lưu lượng giờ cao điểm và giấu gần trọn một giây độ trễ đuôi thật). Thứ hai, tin rằng bọc <code>try/catch</code> là đã biến một dịch vụ gọi ra thành &ldquo;phụ thuộc mềm&rdquo; (khi nó bị hỏng xám — treo chậm chứ không ném lỗi ngay — khe worker sẽ cạn sạch theo Định luật Little rồi kéo chết cả API lõi nếu thiếu đồng thời ngân sách timeout và vách ngăn bulkhead). Thứ ba, đóng băng <code>RED</code> nhưng chỉ chặn mã tính năng mà vẫn thả <code>CONFIG_CHANGE</code> hay nhãn <code>SECURITY_P0</code> chưa kiểm chứng đi thẳng lên production.</p>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="note-ct">
  <ul>
    <li><strong>Sai Câu 1–2?</strong> Hay gặp câu hỏi tính nhanh: <em>&ldquo;Đổi 99,95% ra số phút hỏng mỗi tháng (21,6 phút), giải thích vì sao không đặt SLO 100%, và vì sao sập 2 phút giờ cao điểm nặng hơn hẳn 2 phút lúc 3 giờ sáng?&rdquo;</em></li>
    <li><strong>Sai Câu 3–4?</strong> Hay bị xoáy về đo đạc: <em>&ldquo;Vì sao log app báo xanh 98% nhưng khách chỉ thấy 72%, vì sao lấy <code>avg(p99)</code> là sai toán học, và vì sao HTTP <code>202</code> hay Redis <code>LLEN</code> chưa đủ giám sát hàng đợi?&rdquo;</em></li>
    <li><strong>Sai Câu 5–8?</strong> Vòng SRE/Senior hay hỏi thiết kế vận hành: <em>&ldquo;Vì sao ghép cửa sổ dài AND ngắn kèm sàn lưu lượng, vì sao đóng băng phải chặn cả cấu hình, và làm sao ngăn một API phụ bị treo kéo chết luồng đặt hàng chính?&rdquo;</em></li>
  </ul>
</div>

<a class="link-card" href="https://sre.google/sre-book/service-level-objectives/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Book — Mục tiêu mức dịch vụ (Service Level Objectives)</span><span class="lc-sub">Tài liệu gốc về chọn SLI, đặt SLO thực tế, tránh mục tiêu 100% và xử lý bẫy vượt chuẩn quá mức.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Triển khai SLO và Chính sách ngân sách lỗi</span><span class="lc-sub">Khung tách đặc tả SLI khỏi triển khai, thực đơn SLI theo loại hệ thống và mẫu chính sách ngân sách lỗi có đồng ký.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/alerting-on-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Cảnh báo dựa trên SLO (Alerting on SLOs)</span><span class="lc-sub">Cơ sở toán học cho cảnh báo tốc độ đốt nhiều cửa sổ (14,4x/6x/3x/1x), thời gian phát hiện/tự tắt và xử lý dịch vụ ít khách.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/wellarchitected/latest/reliability-pillar/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">AWS Well-Architected — Trụ cột Độ tin cậy (Reliability Pillar)</span><span class="lc-sub">Nguyên tắc cô lập phụ thuộc, đặt giới hạn timeout, suy giảm có chủ đích và tránh điểm lỗi đơn.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1080,
        "questions": [
          {
            "question": "A LabFlow team commits to a 99.99% monthly SLO (4.32 min/30 days) on a single region:\n- Manual on-call MTTR is 13 min (detect, wake, inspect logs, rollback).\n- Two parallel 99.9% DB nodes take 90 s per failover (4 failovers/month = 6.0 min).\n- A 2-minute outage hits at 08:00 registration peak (144x average traffic).\nWhich operational verdict is CORRECT?|||Một nhóm LabFlow cam kết SLO 99,99%/tháng (4,32 phút/30 ngày) trên một vùng:\n- MTTR xử lý tay của người trực là 13 phút (phát hiện, tỉnh dậy, đọc log, rollback).\n- Hai nút CSDL song song 99,9% mất 90 giây mỗi lần failover (4 lần/tháng = 6,0 phút).\n- Một vụ sập 2 phút xảy ra đúng 08:00 cao điểm mở đăng ký (lưu lượng gấp 144 lần trung bình).\nKết luận vận hành nào ĐÚNG?",
            "options": [
              "Two parallel 99.9% nodes mathematically reach 99.9999% (2.6 s/month), so 99.99% remains achievable once scheduled maintenance moves off-peak and runbooks cut manual MTTR in half.|||Hai nút song song 99,9% theo xác suất đạt 99,9999% (2,6 giây/tháng), nên 99,99% vẫn khả thi khi dời bảo trì ra ngoài giờ cao điểm và tối ưu runbook để giảm một nửa MTTR tay.",
              "The 2-minute peak outage consumes 46.3% of the 4.32-minute monthly budget because SLO error budgets count wall-clock downtime, leaving room if failover time drops under 60 seconds.|||Vụ sập 2 phút giờ cao điểm chỉ tốn 46,3% ngân sách 4,32 phút vì ngân sách SLO tính theo phút đồng hồ, vẫn còn dư địa nếu rút thời gian chuyển dự phòng xuống dưới 60 giây.",
              "99.99% cannot be met without automated rollback/failover and multi-region design: 13-min MTTR burns 300.9%, 4 failovers alone hit 99.9861%, and 2 min at 144x peak burns ~6,667%.|||99,99% không thể đạt nếu thiếu tự động rollback/failover và đa vùng: 13 phút MTTR đốt 300,9%, riêng 4 lần failover còn 99,9861%, và 2 phút lúc đỉnh 144x đốt ~6.667% ngân sách.",
              "Adding a third stateless Node.js app node in the same region plus faster active health checks absorbs both the 90-second database failover gap and the 08:00 registration traffic spike.|||Thêm nút Node.js thứ ba không trạng thái trong cùng vùng kèm kiểm tra sức khoẻ nhanh hơn sẽ hấp thụ trọn cả khoảng ngắt failover CSDL 90 giây lẫn đợt đỉnh tải 08:00."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Lesson 1.1 proved three operational constraints for 99.99% (4.32 min/30 days): (1) A single 13-min manual recovery burns 300.9% of the month, so 99.99% cannot be met under current manual recovery, single-region hosting, and 90 s failovers — it requires automated rollback/failover and multi-region resilience; (2) Parallel math (99.9999%, 2.6 s/month) assumes 0-second failover, whereas 4 failovers x 90 s = 6.0 min alone drops availability to 1 - 6/43,200 = 99.9861% (or 99.9860% when multiplied by the 0.999999 dual-node factor in Lesson 1.1 Demo 2), already missing 99.99%; (3) Request-based error budgets weight failed user requests, so 2 min at 144x peak equals 288 average minutes — burning 288 / 4.32 ≈ 6,667% of a 99.99% budget (and even blowing a looser 99.9% budget at 666.7%). Option A is the classic trap: textbook parallel probability ignores real failover time and shared failure domains.|||VI: Bài 1.1 chứng minh ba giới hạn vận hành của mốc 99,99% (4,32 phút/30 ngày): (1) Một vụ xử lý tay 13 phút đã đốt 300,9% ngân sách tháng, nên 99,99% không thể đạt với quy trình tay, một vùng và failover 90 giây hiện tại — cần tự động hoá rollback/failover và kiến trúc nhiều vùng; (2) Công thức song song (99,9999%, 2,6 giây/tháng) giả định failover 0 giây, còn riêng 4 lần failover x 90 giây = 6,0 phút đã kéo độ sẵn sàng xuống 1 - 6/43.200 = 99,9861% (hoặc 99,9860% khi nhân thêm hệ số hai nút cùng hỏng 0,999999 như trong Demo 2 Bài 1.1), trượt 99,99%; (3) Ngân sách theo request tính theo số lượt người dùng lỗi nên 2 phút lúc đỉnh 144x tương đương 288 phút thường — đốt 288 / 4,32 ≈ 6.667% ngân sách 99,99% (ngay cả mốc 99,9% cũng vỡ ở mức 666,7%). Phương án A là bẫy quen thuộc: công thức xác suất song song trên giấy bỏ qua độ trễ failover thật và miền lỗi chung."
          },
          {
            "question": "LabFlow's room-browsing API (GET /api/rooms) has a 99.5% SLO but ran at 99.992% for three months (98.38% of budget unused). Downtime loss is ~$50/min, while illustrative TCO modeling shows marginal uptime cost jumping from $2.60/min (99% -> 99.9%) to $387.73/min (99.95% -> 99.99%), mostly due to engineering FTE and 24/7 on-call. A stakeholder proposes raising the SLO to 100% or keeping 99.992% as an informal baseline. What is the RIGHT advice?|||API xem phòng (GET /api/rooms) của LabFlow đặt SLO 99,5% nhưng 3 tháng liền chạy tới 99,992% (dư 98,38% ngân sách). Thiệt hại khi sập khoảng $50/phút, còn mô hình TCO minh hoạ cho thấy chi phí biên tăng từ $2,60/phút (99% -> 99,9%) lên $387,73/phút (99,95% -> 99,99%), chủ yếu do nhân sự kỹ sư (FTE) và trực ca 24/7. Một bên liên quan đề xuất nâng SLO lên 100% hoặc giữ ngầm 99,992% làm chuẩn mặc định. Lời khuyên nào ĐÚNG?",
            "options": [
              "Reject 100% (it blocks upgrades and drills) and avoid silent over-achievement (Chubby trap); invest surplus budget in upgrades, chaos drills, or faster release velocity.|||Từ chối 100% (chặn nâng cấp và diễn tập) và tránh vượt chuẩn âm thầm (bẫy Chubby); hãy dùng ngân sách dư cho nâng cấp, diễn tập chaos hoặc tăng tốc độ phát hành.",
              "Lock the SLO at 99.99% now because the service already hits 99.992% in production, so formalizing the target mostly costs one standby VPS without expanding on-call staffing.|||Chốt luôn SLO ở 99,99% vì dịch vụ vốn đã chạy tới 99,992% trên production, nên nâng cam kết chủ yếu chỉ tốn thêm một VPS dự phòng mà không cần mở rộng nhân sự trực ca.",
              "Keep the formal SLO at 99.5% for safety while letting dependent teams rely on the observed 99.992% track record so they can simplify their client-side retry and fallback logic.|||Giữ SLO chính thức ở 99,5% cho an toàn nhưng để các đội phụ thuộc tin vào lịch sử 99,992% nhằm đơn giản hoá logic thử lại và dự phòng ở phía dịch vụ gọi tới.",
              "Raise the SLO directly to 99.99% and add strict manual change-approval boards for every deploy so availability stays above 99.99% without needing automated failover or drills.|||Nâng thẳng SLO lên 99,99% và đặt hội đồng duyệt tay nghiêm ngặt cho mọi bản phát hành để giữ độ sẵn sàng trên 99,99% mà chưa cần đầu tư chuyển dự phòng tự động hay diễn tập."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: In Lessons 1.1 & 1.3, sustaining 99.99% drives steep people and process costs (engineering FTE + 24/7 on-call + Multi-AZ/automated rollback) — paying $387.73/min to prevent a $50/min loss destroys value. Moreover, Google's SRE Book documented the Over-achievement Trap with Chubby: if a service silently beats its SLO for months, callers assume 100% uptime and drop retries/fallbacks, so one planned maintenance breaks downstream systems. Spend chronic surplus budget (>80% unused over 3 months) productively on PostgreSQL/Node upgrades, chaos drills, or faster releases. Option B is the most tempting mistake: thinking a lucky 3-month streak makes the fourth nine cheap without 24/7 on-call investment.|||VI: Ở Bài 1.1 & 1.3, duy trì 99,99% kéo theo chi phí con người và quy trình rất cao (nhân sự FTE + vòng trực 24/7 + Multi-AZ/auto-rollback) — chi $387,73/phút để tránh thiệt hại $50/phút là lỗ nặng. Ngoài ra, sách Google SRE ghi nhận Bẫy vượt chuẩn quá mức qua hệ thống Chubby: khi dịch vụ âm thầm vượt xa SLO nhiều tháng, bên gọi tưởng nó không bao giờ chết nên bỏ hết retry/fallback, tới lúc bảo trì định kỳ là cả loạt vỡ dây chuyền. Hãy dùng phần ngân sách dư kéo dài (>80% suốt 3 tháng) cho nâng cấp PostgreSQL/Node, diễn tập chaos hoặc tăng tốc phát hành. Phương án B là sai lầm dễ mắc nhất: thấy 3 tháng may mắn đạt 99,992% liền tưởng số 9 thứ tư chỉ tốn thêm tiền thuê máy."
          },
          {
            "question": "At 08:04 on registration day, three tools disagree on LabFlow's availability:\n- Express app logs report 97.73% (86/88), Load Balancer logs report 76.60% (502/504/499), and Client RUM reports 72.00% (extra unreachable edge connections).\n- Meanwhile, GET /api/rooms shows 99.99% availability and 99.80% latency, yet students keep clicking rooms already booked minutes ago (cache freshness 87.00%).\nWhich diagnosis is CORRECT?|||Lúc 08:04 ngày mở đăng ký, ba nguồn đo của LabFlow cho số liệu lệch nhau:\n- Log ứng dụng Express báo 97,73% (86/88), log Load Balancer báo 76,60% (thêm 502/504/499), còn Client RUM báo 72,00% (thêm lượt không chạm tới biên).\n- Song song, GET /api/rooms đạt 99,99% Độ sẵn sàng và 99,80% Độ trễ, nhưng sinh viên liên tục bấm vào phòng đã hết chỗ nhiều phút trước (độ tươi cache 87,00%).\nChẩn đoán nào ĐÚNG?",
            "options": [
              "Use Express app logs (97.73%) as the SLO baseline because edge 502/504 and client 499 disconnects stem from external proxy or ISP issues outside the backend team's direct control.|||Dùng log ứng dụng Express (97,73%) làm mốc SLO vì lỗi 502/504 ở biên và ngắt 499 từ client xuất phát từ proxy hoặc mạng ISP nằm ngoài tầm kiểm soát trực tiếp của đội backend.",
              "Measure availability from Load Balancer logs (76.60%), but leave GET /api/rooms SLIs unchanged because 99.99% availability and 99.80% latency already cover every backend failure mode.|||Đo độ sẵn sàng từ log Load Balancer (76,60%), nhưng giữ nguyên SLI của GET /api/rooms vì 99,99% Độ sẵn sàng và 99,80% Độ trễ đã phủ đủ mọi dạng lỗi thuộc phía backend.",
              "Replace Load Balancer logs with Client RUM beacons as the sole SLO source of truth, because RUM captures unreachable users directly and avoids maintaining external synthetic probes.|||Thay hoàn toàn log Load Balancer bằng beacon Client RUM làm nguồn sự thật SLO duy nhất, vì RUM ghi nhận trực tiếp người dùng bị rớt mạng và đỡ phải duy trì thăm dò tổng hợp.",
              "App logs miss edge 502/504s, unreachable drops, and phantom 200s after proxy/524 timeouts; use LB + Synthetic cross-checked with RUM, and add a Freshness SLI (cachedAt/replay_lag).|||Log app sót 502/504 biên, lỗi rớt mạng và 200 ảo sau khi proxy/524 đã ngắt; hãy đo từ LB + Thăm dò tổng hợp kiểm chéo RUM, và bổ sung SLI Độ tươi dữ liệu (cachedAt/replay_lag)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: In Lesson 1.2 Demo 2, App logs reported 97.73% while real users experienced 72.00% (a 25.73-point gap!) because Express never sees edge 502s or failed connections (just as Meta's internal servers stayed up during its Oct 2021 BGP withdrawal, or customer origin apps stayed healthy while Cloudflare's edge returned 5xx during the Nov 2025 Bot Management feature-file incident, leaving customer app logs blind) and logged 14 phantom 200s after the proxy/client had already timed out. Pairing Load Balancer + Synthetic Probes as primary truth cross-checked with RUM (while minimizing PII and defending against spoofed beacons) closes the vantage-point gap; adding a Freshness SLI (cachedAt age or pg_stat_replication.replay_lag) closes the stale-cache blind spot from Demo 1. Option C is tempting, but RUM alone can be blocked by ad-blockers, sampled, or spoofed.|||VI: Ở Demo 2 Bài 1.2, log App báo 97,73% trong khi người dùng thật chỉ nhận 72,00% (lệch 25,73 điểm %!) vì Express không bao giờ thấy 502 ở biên hay lỗi không nối được tới biên (như máy chủ bên trong của Meta vẫn chạy lúc sự cố rút BGP 10/2021, hay origin của khách vẫn sống trong khi biên Cloudflare trả 5xx ở sự cố tệp feature Bot Management 11/2025 nên log ứng dụng không thấy), lại còn ghi 14 lượt 200 ảo sau khi proxy/client đã ngắt. Kết hợp Load Balancer + Thăm dò tổng hợp làm nguồn chính kiểm chéo với RUM (có thu tối thiểu PII và chống giả mạo beacon) bịt lỗ hổng vị trí đo; còn thêm SLI Độ tươi dữ liệu (tuổi cachedAt hoặc pg_stat_replication.replay_lag) bịt điểm mù phòng trống ảo từ Demo 1. Phương án C rất dễ bị chọn, nhưng chỉ dựa vào RUM sẽ bị trình chặn quảng cáo chặn, lấy mẫu lệch hoặc giả mạo beacon."
          },
          {
            "question": "An engineer reviews LabFlow's hourly Booking metrics and sees three issues:\n- Hourly SLI averages 6 equal 10-minute windows (reporting 98.90% and avg(p99) = 514.7 ms), even though peak window 5 carried 740/1,200 requests at p99 = 1,500 ms.\n- The denominator includes /healthz checks and scanner bot 404s.\n- The Redis QR-email queue is marked healthy because POST /api/bookings returned 100% HTTP 202 Accepted.\nWhich fix corrects ALL THREE flaws?|||Một kỹ sư kiểm tra bộ chỉ số Đặt phòng 1 giờ của LabFlow và thấy ba vấn đề:\n- SLI giờ được tính bằng trung bình cộng 6 cửa sổ 10 phút (ra 98,90% và TB(p99) = 514,7 ms), dù riêng cửa sổ cao điểm 5 gánh 740/1.200 request với p99 = 1.500 ms.\n- Mẫu số gộp cả /healthz và bot quét 404.\n- Hàng đợi email QR trên Redis được báo khoẻ vì POST /api/bookings trả 100% HTTP 202 Accepted.\nCách sửa nào khắc phục CẢ BA lỗi?",
            "options": [
              "Keep the 10-minute window average for availability, switch latency to max(p99), filter out /healthz only, and replace HTTP 202 monitoring with a Redis queue-length alert (LLEN > 100).|||Giữ trung bình cửa sổ 10 phút cho độ sẵn sàng, đổi độ trễ sang max(p99), chỉ lọc /healthz, và thay theo dõi HTTP 202 bằng cảnh báo chiều dài hàng đợi Redis (LLEN > 100).",
              "Sum raw sum(good)/sum(valid) and pool latencies (true 96.50% / 1,500 ms), exclude /healthz and bot 404s (count 5xx/524/499), and track queue Oldest-Item Age, E2E Latency, and DLQ.|||Gộp tổng thô sum(good)/sum(valid) và mảng độ trễ (thật 96,50% / 1.500 ms), loại /healthz và bot 404 (đếm 5xx/524/499), và đo hàng đợi bằng Tuổi job cũ nhất, Độ trễ đầu–cuối, DLQ.",
              "Sum raw events across the hour, count every HTTP 4xx (including user 400/409 and scanner 404s) as a server failure for strictness, and track queue health via Redis memory usage and LLEN.|||Gộp tổng sự kiện thô trong cả giờ, tính mọi mã HTTP 4xx (gồm cả 400/409 của khách và bot 404) là lỗi máy chủ cho chặt chẽ, và theo dõi hàng đợi qua mức RAM Redis cùng LLEN.",
              "Pool raw latencies to fix p99 while keeping equal-window availability averages, exclude scanner 404s only, and trust HTTP 202 Accepted once Redis runs with noeviction enabled.|||Gộp độ trễ thô để sửa p99 nhưng giữ trung bình cửa sổ cho độ sẵn sàng, chỉ lọc bot 404, và giữ HTTP 202 Accepted làm chuẩn đo hàng đợi miễn là Redis đã bật chế độ noeviction."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Lesson 1.2 Demo 3 proved both math traps on 2,900 JSONL lines: equal-weight window averaging erased the 740-request peak in window 5 (reporting 98.90% instead of 96.50%) and avg(p99) reported 514.7 ms instead of the true 1,500 ms (percentiles are non-additive). Mixing /healthz pads the denominator while counting bot 404s lets attackers poison your SLI. In Demo 4 on Redis 8.2.2, HTTP 202 stayed 100% green while Phase A collapsed to 17.50% End-to-End Completion, 2,181.8 ms Max Lag, and 4 DLQ jobs (validating bad payloads with 400 upfront keeps DLQ clean). Option A is tempting because max(p99) and LLEN sound practical, yet equal-window availability still hides peak failures and LLEN depends on worker speed — 50 fast jobs finish in 100 ms while 5 stuck jobs can be hours old, so alert on Oldest-Item Age instead.|||VI: Demo 3 Bài 1.2 đã chứng minh cả hai bẫy toán học trên 2.900 dòng JSONL: lấy trung bình cộng đều các cửa sổ xoá mất trọng số 740 request cao điểm ở cửa sổ 5 (báo ảo 98,90% thay vì 96,50%) và avg(p99) báo 514,7 ms thay vì 1.500 ms thật (phân vị không có tính cộng). Trộn /healthz làm phình giả mẫu số, còn đếm bot 404 làm kẻ xấu dễ đầu độc SLI. Ở Demo 4 trên Redis 8.2.2, HTTP 202 vẫn xanh 100% trong khi Pha A vỡ còn 17,50% Độ trễ đầu–cuối, 2.181,8 ms Max Lag và 4 job rơi DLQ (chặn sớm payload lỗi bằng 400 giúp giữ sạch DLQ). Phương án A rất dễ bị chọn vì max(p99) và LLEN nghe có lý, nhưng trung bình cửa sổ vẫn che lỗi giờ cao điểm còn LLEN phụ thuộc tốc độ worker — 50 job nhanh xong trong 100 ms còn 5 job kẹt có thể trễ hàng giờ, nên phải cảnh báo theo Tuổi job cũ nhất."
          },
          {
            "question": "LabFlow (SLO = 99.9%, budget = 0.1%) currently alerts on a single 1-hour window (burn >= 14.4x), causing three weekly pains:\n- At 03:04 AM, 4 failed requests out of 20 in 5 min (200x burn) wake on-call.\n- After a 15-min outage recovers cleanly, the pager stays firing for 54 extra minutes.\n- A slow 0.77% error leak (7.69x burn) runs for 6 hours without paging anyone.\nWhich alerting design fixes ALL THREE issues?|||LabFlow (SLO = 99,9%, ngân sách = 0,1%) đang cảnh báo trên một cửa sổ đơn 1 giờ (burn >= 14,4x), gây ra ba vấn đề trong tuần:\n- Lúc 03:04 sáng, 4/20 request lỗi trong 5 phút (burn 200x) đánh thức người trực.\n- Sau sự cố 15 phút đã hồi phục sạch, còi vẫn treo tiếp 54 phút.\n- Rò rỉ chậm lỗi 0,77% (burn 7,69x) chạy suốt 6 giờ mà không có cảnh báo nào kêu.\nThiết kế cảnh báo nào giải quyết CẢ BA vấn đề?",
            "options": [
              "Pair long + short windows with AND — FAST_PAGE (1h AND 5m >= 14.4x) cuts reset to ~4 min, MED_PAGE (6h AND 30m >= 6.0x) catches 7.69x leaks — plus MIN_EVENTS_5M and synthetic probes.|||Ghép cửa sổ dài AND ngắn — FAST_PAGE (1h AND 5m >= 14,4x) rút treo còi còn ~4 phút, MED_PAGE (6h AND 30m >= 6,0x) bắt rò rỉ 7,69x — kèm sàn MIN_EVENTS_5M và thăm dò tổng hợp.",
              "Replace the 1-hour window with a single 5-minute window (5m >= 14.4x) and add a 1-hour medium alert (1h >= 6.0x), relying on the shorter window for faster reset without a traffic floor.|||Đổi cửa sổ 1 giờ sang cửa sổ đơn 5 phút (5m >= 14,4x) và thêm một cảnh báo trung bình (1h >= 6,0x), tận dụng cửa sổ ngắn để tự tắt nhanh hơn mà không cần đặt sàn lưu lượng.",
              "Use OR between long and short windows (1h OR 5m >= 14.4x; 6h OR 30m >= 6.0x) so fast outages page sooner, and suppress pages automatically when total requests drop below 20 per hour.|||Dùng phép OR giữa cửa sổ dài và ngắn (1h OR 5m >= 14,4x; 6h OR 30m >= 6,0x) để báo sự cố nhanh hơn, và tự động tắt còi khi tổng lưu lượng rớt xuống dưới 20 request mỗi giờ.",
              "Keep the single 1-hour window, lower its paging threshold from 14.4x to 6.0x so it catches the 7.69x slow leak, and add a 10-minute cooldown delay before waking on-call at night.|||Giữ cửa sổ đơn 1 giờ, hạ ngưỡng gọi trực từ 14,4x xuống 6,0x để bắt được rò rỉ chậm 7,69x, và thêm độ trễ chờ 10 phút trước khi gọi người trực vào ban đêm."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: In Lesson 1.3 Demo 2 on 4,320 minutes of JSONL logs, pairing long + short windows with AND solved both alert noise and slow reset: the long window filters brief 2-min blips while the short window (1/12 duration) drops below threshold ~4 min after recovery instead of staying stuck for 54 min. Adding MED_PAGE (6h AND 30m >= 6.0x) caught the 0.77% (7.69x) 6-hour leak that FAST_PAGE missed, while MIN_EVENTS_5M = 50 (paired with synthetic probes so real 3 AM outages aren't missed) eliminated the 4/20 false page. Option B is a frequent mistake: a bare 5m window without a long window or traffic floor still pages on 3 AM blips, while the single 1h medium window still hangs nearly an hour after recovery. Option C's OR also keeps the alert firing as long as the 1h window stays elevated.|||VI: Ở Demo 2 Bài 1.3 trên 4.320 phút log JSONL, ghép cửa sổ dài AND cửa sổ ngắn giải quyết trọn cả báo nhiễu lẫn treo còi: cửa sổ dài lọc bỏ gai 2 phút thoáng qua, còn cửa sổ ngắn (bằng 1/12 độ dài) hạ xuống dưới ngưỡng chỉ sau ~4 phút hồi phục thay vì treo còi 54 phút. Thêm MED_PAGE (6h AND 30m >= 6,0x) bắt trúng rò rỉ chậm 0,77% (7,69x) mà FAST_PAGE bỏ sót, còn sàn MIN_EVENTS_5M = 50 (kèm thăm dò tổng hợp để không lọt sập thật lúc 3 giờ sáng) chặn báo động giả từ 4/20 request. Phương án B là lỗi rất hay gặp: cửa sổ đơn 5 phút không sàn lưu lượng vẫn kêu oan theo gai nhỏ lúc 3 giờ sáng, còn cửa sổ đơn 1 giờ vẫn treo còi gần một tiếng sau khi hồi phục. Phép OR ở Phương án C cũng làm còi tiếp tục kêu chừng nào cửa sổ 1 giờ còn cao."
          },
          {
            "question": "A bad migration drops LabFlow's 30-day Booking error budget to -12% (RED — Freeze), and the policy was never co-signed by Product or Engineering leadership. Three deploys hit CI/CD:\n- (a) A Bot Management CONFIG_CHANGE tweak.\n- (b) A feature PR tagged SECURITY_P0 by a PM with ticket FEAT-88 (no advisory, no Security Lead sign-off).\n- (c) An urgent auth-cookie fix (SEC-2026-014) signed by the Security Lead with passing smoke tests.\nWhat is the RIGHT gate behavior and governance fix?|||Một migration lỗi kéo ngân sách Đặt phòng 30 ngày của LabFlow về -12% (RED — Đóng băng), trong khi chính sách chưa từng được lãnh đạo Product hay Engineering đồng ký. Ba bản đẩy đi tới CI/CD:\n- (a) Chỉnh sửa CONFIG_CHANGE cho Bot Management.\n- (b) PR tính năng được PM gắn nhãn SECURITY_P0 kèm mã FEAT-88 (không có advisory, không có Security Lead duyệt).\n- (c) Bản vá khẩn cookie xác thực (SEC-2026-014) có chữ ký Security Lead và qua smoke-test.\nHành vi cổng phát hành và cách sửa quản trị nào ĐÚNG?",
            "options": [
              "Allow (a) CONFIG_CHANGE and (c) SEC-2026-014 because config tweaks are not code deploys; block (b), and have the SRE team alone maintain the policy so freeze rules stay independent.|||Cho qua (a) CONFIG_CHANGE và (c) SEC-2026-014 vì chỉnh cấu hình không phải đẩy mã nguồn; chặn (b), và để riêng đội SRE ban hành chính sách để giữ tính độc lập cho luật đóng băng.",
              "Block all three deploys — including (c) SEC-2026-014 — until the 30-day rolling error budget returns above 0%, and have Engineering leadership ratify the strict freeze during the outage.|||Chặn cả ba bản — kể cả (c) SEC-2026-014 — cho tới khi ngân sách trượt 30 ngày hồi trên 0%, và mời lãnh đạo Engineering phê chuẩn quy tắc đóng băng cứng ngay trong lúc sự cố.",
              "Block (a) CONFIG_CHANGE, allow both (b) and (c) because any SECURITY_P0 label triggers an emergency bypass, and resolve future disputes via informal escalation to the Product Manager.|||Chặn (a) CONFIG_CHANGE, cho qua cả (b) lẫn (c) vì mọi nhãn SECURITY_P0 đều mở làn khẩn cấp, và giải quyết tranh chấp sau này bằng cách leo thang trực tiếp sang Product Manager.",
              "Block (a) CONFIG_CHANGE and reject (b) unverified SECURITY_P0; allow (c) SEC-2026-014 (plus reliability fixes) with audit logs, and co-sign the 1-page policy in peacetime across 4 roles.|||Chặn (a) CONFIG_CHANGE và từ chối (b) SECURITY_P0 chưa xác thực; chỉ cho qua (c) SEC-2026-014 (và bản sửa tin cậy) có ghi kiểm toán, rồi đồng ký chính sách 1 trang lúc thời bình đủ 4 vai trò."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Lesson 1.3 Demos 3 & 4 established four rules: (1) Non-emergency CONFIG_CHANGE MUST be frozen too — Cloudflare Nov 2025 and CrowdStrike Jul 2024 proved config/content pushes break production just as badly as code; (2) SECURITY_P0 is a strict lane requiring a real CVE/GHSA/internal SEC-... advisory, verified Security Lead sign-off, and smoke tests (preventing features from being disguised as security fixes); (3) Never block real P0 security patches or reliability fixes during a freeze (Option B leaves critical vulnerabilities exposed for weeks); (4) An unsigned policy collapses in the first crisis — all 4 roles (Product, Engineering, SRE/Ops, Executive Sponsor) must co-sign in peacetime with an explicit, audited executive override. Option A is the most common mistake: treating config pushes as harmless non-code changes.|||VI: Demo 3 & 4 Bài 1.3 chốt bốn quy tắc: (1) CONFIG_CHANGE không khẩn cấp BẮT BUỘC bị đóng băng cùng mã — Cloudflare 11/2025 và CrowdStrike 07/2024 chứng minh cấu hình/nội dung hạ gục production chẳng kém gì mã nguồn; (2) Làn SECURITY_P0 phải có mã CVE/GHSA/advisory nội bộ SEC-... thật, chữ ký Security Lead đã xác thực và smoke-test (chặn chiêu dán nhãn bảo mật giả cho tính năng); (3) Không bao giờ chặn bản vá bảo mật P0 thật hay bản sửa độ tin cậy lúc đóng băng (Phương án B để hở lỗ hổng nhiều tuần); (4) Chính sách thiếu chữ ký sụp ngay khủng hoảng đầu tiên — cả 4 vai trò (Product, Engineering, SRE/Ops, Executive Sponsor) phải đồng ký lúc thời bình kèm làn vượt rào lãnh đạo có ghi sổ kiểm toán. Phương án A là lỗi phổ biến nhất: coi chỉnh cấu hình là vô hại vì không phải mã nguồn."
          },
          {
            "question": "LabFlow runs on one 6 GB VPS (Cloudflare -> nginx/Express -> PostgreSQL -> Redis) and calls a soft-dependency service inside try/catch with NO timeout or bulkhead:\n- A 90-minute peak VPS outage costs ~$2,250, while the vendor SLA credits only $2.40.\n- Later, the soft dependency hangs for 1,800 ms (grey failure), collapsing the core API to 16.7% SLI.\nWhy did try/catch fail, and what architecture protects both soft calls and DB outages?|||LabFlow chạy trên một VPS 6 GB (Cloudflare -> nginx/Express -> PostgreSQL -> Redis) và gọi một phụ thuộc mềm trong try/catch nhưng KHÔNG có timeout hay bulkhead:\n- Vụ sập VPS 90 phút cao điểm gây thiệt hại ~$2.250, trong khi SLA nhà cung cấp chỉ hoàn $2,40 tín dụng.\n- Sau đó, phụ thuộc mềm bị treo 1.800 ms (hỏng xám — grey failure), làm API lõi sụp còn 16,7% SLI.\nVì sao try/catch thất bại, và kiến trúc nào bảo vệ cả cuộc gọi mềm lẫn sự cố CSDL?",
            "options": [
              "try/catch failed because the client retried too aggressively; raise the upstream timeout above 60 s so slow calls finish, and switch GET/POST to HTTP 503 whenever PostgreSQL drops.|||try/catch thất bại vì client thử lại quá gắt; hãy nâng timeout upstream lên trên 60 giây để cuộc gọi chậm hoàn tất, và trả HTTP 503 cho cả GET lẫn POST khi PostgreSQL mất kết nối.",
              "SLA credits never cover business loss; try/catch ignores hangs (Little's Law drains worker slots), so add timeout + bulkhead + fallback, and serve GET from Redis snapshot (503 on POST).|||Tín dụng SLA không bù đủ thiệt hại thật; try/catch không chặn treo chậm (Định luật Little làm cạn khe worker), nên thêm timeout + bulkhead + fallback, và trả GET từ bản chụp Redis (503 cho POST).",
              "Upgrade to a higher-tier VPS SLA for financial coverage; keep try/catch with a 30 s timeout and unlimited concurrency, and let GET fail over to PostgreSQL read-only replicas on the same VPS.|||Nâng lên gói VPS có SLA cao hơn để bù rủi ro tài chính; giữ try/catch kèm timeout 30 giây không giới hạn đồng thời, và cho GET chuyển sang bản sao đọc PostgreSQL đặt trên cùng VPS đó.",
              "Open a global 10-minute circuit breaker on every HTTP 429 from the dependency, set inner timeouts longer than outer timeouts so retries finish, and queue POST writes in RAM when DB dies.|||Mở cầu dao toàn cục 10 phút ngay khi gặp HTTP 429 từ phụ thuộc, đặt timeout trong dài hơn timeout ngoài để lượt thử lại chạy nốt, và giữ tạm lệnh ghi POST trong RAM khi CSDL chết."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Lesson 1.4 Demos 1–3 proved all three points: (1) A $2.40 SLA credit covered just 0.11% of a $2,250 outage, and Budget_self = Budget_target - Budget_deps enforces your hard-dependency ceiling; (2) Wrapping a call in try/catch never stops a 1,800 ms grey failure — under Little's Law (occupied_slots = RPS x hang_time), hanging calls fill all 6 worker slots and drop SLI to 16.7%, whereas a 120 ms timeout (well under Cloudflare's ~100–125 s 524 cut) + 3-slot bulkhead + fallback kept SLI at 100% (p95 = 124 ms); (3) Read-only mode serves GET from a Redis snapshot (remembering that Redis on the same single 6 GB VPS shares fate with a full VPS crash — just like a replica on the same VPS in Option C!) and honestly rejects POST with 503 READ_ONLY_MODE + Retry-After. Option D is a subtle trap: HTTP 429 should route around or back off per Retry-After without tripping a global outage breaker, inner timeouts must be strictly shorter than outer timeouts to avoid zombie work, and buffering POST writes in volatile RAM risks silent data loss on crash.|||VI: Demo 1–3 Bài 1.4 chứng minh đủ ba điểm: (1) Tín dụng SLA $2,40 chỉ bù 0,11% thiệt hại $2.250, và công thức Budget_self = Budget_target - Budget_deps khoá trần phụ thuộc cứng; (2) Bọc try/catch không chặn được hỏng xám treo 1.800 ms — theo Định luật Little (khe_kẹt = RPS x thời_gian_treo), cuộc gọi treo chiếm sạch 6 khe worker làm SLI rớt còn 16,7%, còn timeout 120 ms (dưới xa trần cắt 524 ~100–125 giây của Cloudflare) + bulkhead 3 khe + fallback giữ SLI 100% (p95 = 124 ms); (3) Chế độ chỉ đọc trả GET từ bản chụp Redis (nhớ rằng Redis đặt cùng VPS 6 GB sẽ chết chung nếu cả VPS sập — giống bản sao đặt cùng VPS ở Phương án C!) và thẳng thắn từ chối POST bằng 503 READ_ONLY_MODE + Retry-After. Phương án D là bẫy tinh vi: gặp 429 nên chuyển cổng hoặc lùi theo Retry-After chứ không ngắt cầu dao toàn cục, timeout trong PHẢI ngắn hơn timeout ngoài để tránh việc thây ma (zombie work), và giữ tạm lệnh ghi POST trên RAM có nguy cơ mất đơn âm thầm khi máy khởi động lại."
          },
          {
            "question": "You audit a teammate's Chapter 1 Lab & Milestone 1 submission for LabFlow:\n- (1) SLO = 99.9% (43.2 min), SMTP moved to ASYNC, assumed hard-dep ceiling = 99.930% (Budget_self = +12.96 min > 10.0 min MTTR), plus a sensitivity note that a typical 99.95% Multi-AZ PG SLA drops the ceiling to ~99.89% (Budget_self ≈ -4.3 min).\n- (2) Redis queue rejects invalid payloads with HTTP 400 before enqueueing.\n- (3) On primary DB death, GET /api/rooms returns 200 with X-Snapshot-Age-Ms / Age (not Warning), and POST returns 503 READ_ONLY_MODE.\n- (4) The production Release Gate reads approver from the JSON request body and logs audits only to SQLite :memory:.\nWhich audit finding is ACCURATE?|||Bạn kiểm duyệt bài nộp Lab Chương 1 & Mốc dự án 1 của một đồng đội cho LabFlow:\n- (1) SLO = 99,9% (43,2 phút), SMTP tách sang ASYNC, trần giả định = 99,930% (Budget_self = +12,96 phút > MTTR 10,0 phút), kèm ghi chú độ nhạy rằng SLA PG Multi-AZ 99,95% kéo trần xuống ~99,89% (Budget_self ≈ -4,3 phút).\n- (2) Hàng đợi Redis chặn payload sai bằng HTTP 400 trước khi xếp hàng.\n- (3) Khi CSDL chính chết, GET /api/rooms trả 200 kèm X-Snapshot-Age-Ms / Age (không dùng Warning), còn POST trả 503 READ_ONLY_MODE.\n- (4) Cổng phát hành lên production đọc trường approver từ JSON body và chỉ ghi sổ kiểm toán vào SQLite :memory:.\nNhận xét kiểm duyệt nào CHÍNH XÁC?",
            "options": [
              "All four items are production-ready: reading approver from an HTTPS JSON body keeps the gate stateless, and SQLite :memory: avoids adding external database latency to CI/CD pipelines.|||Cả bốn mục đều sẵn sàng cho production: đọc approver từ JSON body qua HTTPS giúp cổng không trạng thái, còn SQLite :memory: tránh thêm độ trễ CSDL ngoài vào quy trình CI/CD.",
              "Items (1) and (2) need rework: MTTR only needs to stay below the total 43.2-min budget (not Budget_self), and malformed requests should enter the queue with HTTP 202 for DLQ inspection.|||Mục (1) và (2) cần sửa: MTTR chỉ cần nhỏ hơn tổng ngân sách 43,2 phút (không cần so với Budget_self), và request sai định dạng nên nhận HTTP 202 vào hàng đợi để DLQ kiểm tra sau.",
              "Items (1)–(3) pass, but (4) is a critical production flaw: JSON approver can be spoofed and :memory: loses audits on restart — enforce CI/CD OIDC/CODEOWNERS and durable DB storage.|||Mục (1)–(3) đạt chuẩn, nhưng (4) là lỗ hổng production nghiêm trọng: approver trong JSON dễ bị giả mạo và :memory: mất log khi restart — phải dùng OIDC/CODEOWNERS và lưu CSDL bền vững.",
              "Item (3) fails standards: degraded snapshots must send the RFC HTTP Warning header and return HTTP 503 on GET /api/rooms as well so clients never render stale room availability data.|||Mục (3) không đạt chuẩn: bản chụp suy giảm bắt buộc gắn header HTTP Warning theo RFC và trả HTTP 503 cho cả GET /api/rooms để client không bao giờ hiển thị dữ liệu phòng cũ."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Lesson 1.5 separated local-lab shortcuts from production hardening across all 5 gates: (1) checking MTTR < Budget_self AND testing sensitivity against real vendor SLAs (0.9999 x 0.9995 x 0.9995 = 99.890035% => Budget_self ≈ -4.30 min, or -4.32 min using a rounded 99.890% ceiling — negative either way) avoids paper-only promises; (2) rejecting invalid payloads with HTTP 400 upfront keeps Correctness at 100% and DLQ at 0; (3) using X-Snapshot-Age-Ms / Age (RFC 9111 obsoleted the Warning header) with 200 read-only on GET and 503 READ_ONLY_MODE on POST is honest degradation; (4) while a local demo uses node:sqlite :memory: and a JSON body field to illustrate gate logic, shipping that to production lets anyone forge approver: \"sec-lead\" and wipes audit trails on restart — production needs verified CI/CD identity (OIDC/CODEOWNERS) and durable storage such as PostgreSQL. Option A is the classic \"worked in the lab, shipped straight to prod\" trap, and Option B forgets that vendor downtime already consumes part of the 43.2-min total budget.|||VI: Bài 1.5 tách rõ phần tiện lợi trong lab với tiêu chuẩn production trên cả 5 cổng: (1) kiểm MTTR < Budget_self VÀ thử độ nhạy theo SLA hợp đồng thật (0,9999 x 0,9995 x 0,9995 = 99,890035% => Budget_self ≈ -4,30 phút, còn nếu làm tròn trần 99,890% trước khi nhân ra -4,32 phút — đằng nào cũng âm) giúp tránh lời hứa trên giấy; (2) chặn payload sai bằng HTTP 400 ngay cửa giữ Correctness 100% và 0 DLQ; (3) dùng X-Snapshot-Age-Ms / Age (RFC 9111 đã loại bỏ header Warning) kèm 200 chỉ đọc cho GET và 503 READ_ONLY_MODE cho POST là suy giảm trung thực; (4) tuy demo cục bộ dùng node:sqlite :memory: và đọc JSON body để minh hoạ logic, đưa nguyên lên production sẽ cho phép bất kỳ ai giả mạo approver: \"sec-lead\" và xoá trắng sổ kiểm toán khi restart — production cần danh tính xác thực từ CI/CD (OIDC/CODEOWNERS) và kho lưu bền vững như PostgreSQL. Phương án A là cái bẫy kinh điển \"chạy xanh trong lab rồi bê thẳng lên production\", còn Phương án B quên rằng thời gian hỏng của nhà cung cấp đã ăn sẵn một phần trong tổng ngân sách 43,2 phút."
          }
        ]
      },
    },
  ],
};
