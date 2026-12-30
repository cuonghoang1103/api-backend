/**
 * system-design — Chapter 8 — Case study: payments and wallets / Chương 8 — Case study: thanh toán và ví
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-system-design/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T03:31. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import G08_1 from './giang/sysd-08-1.mjs';
import G08_2 from './giang/sysd-08-2.mjs';
import G08_3 from './giang/sysd-08-3.mjs';
import G08_4 from './giang/sysd-08-4.mjs';
import G08_5 from './giang/sysd-08-5.mjs';

export default {
  title: "Chapter 8 — Case study: payments and wallets|||Chương 8 — Case study: thanh toán và ví",
  description: "Tiền không được mất, không được nhân đôi.",
  lessons: [
    {
      title: "8.1 — Double-entry ledger design|||8.1 — Thiết kế sổ cái bút toán kép",
      slug: "sysd-8-1-so-cai",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế sổ cái bút toán kép bất biến (append-only) với đơn vị tiền nguyên BIGINT, bảng đệm số dư O(1) chống số dư âm và deadlock, xử lý Hot Account và làm lại Ví điểm 1:1 của cuongthai.com.",
      content: `
${G08_1}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1 · Case study: payments and wallets</span>
<h2>Money must never be overwritten: designing a double-entry ledger for payments and wallets</h2>
<p class="lead">Across Chapters 4–7 you built systems where losing a cached click or dropping a typing indicator is acceptable. In <strong>Chapter 8 (Payments and Wallets)</strong>, the rules change completely: <strong>money must never vanish, never be created out of thin air, and never be spent twice.</strong> In this lesson, you will prove with live code why a naive <code>users.balance</code> column with <code>UPDATE</code> silently leaks and fabricates money; size 5-year ledger growth, hot-account row-lock ceilings, and storage costs with real numbers; master 500-year-old <strong>double-entry bookkeeping</strong> translated into clean PostgreSQL DDL; and rebuild <strong><code>cuongthai.com</code>&apos;s 1:1 points wallet (1 point = 1 VND)</strong> from scratch on <code>node:sqlite</code> with append-only triggers, zero-drift balance caches, reversal refunds, and sub-account sharding.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL — 11.1 Transactions: all or nothing</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4 Row locks, lost updates and deadlocks</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">Operating Systems for Developers — 5.4 Those same concurrency bugs in backend code</a>: ACID atomicity, how two sessions overwrite each other&apos;s balance in a lost update, how <code>SELECT ... FOR UPDATE</code> and <code>ORDER BY id</code> prevent race conditions and deadlocks, and basic single-table idempotency keys. We will <strong>not</strong> repeat those <code>accounts</code>/<code>seats</code> SQL examples here — instead, this lesson goes deep into <strong>financial data architecture</strong>: double-entry accounting invariants, immutable append-only ledgers, integer minor units, balance cache vs. <code>SUM()</code> trade-offs, hot-account contention math, and redesigning a real 1:1 wallet.</p></div>

<p>This lesson lays the data foundation for all of Chapter 8. Right after this, <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a> covers payment state machines and external gateways (VNPay/MoMo/Stripe webhooks arriving before redirects), <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a> covers end-to-end idempotency and daily bank reconciliation, <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Lesson 8.4</a> covers audit trails, daily limits, and fraud hooks, and <a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">Lesson 8.5</a> ties the chapter together in a hands-on lab. Gateway-specific integrations and currency rounding edge cases will also be explored in detail in the <a href="/courses/online-payments">Online Payments</a> course (such as <a href="/courses/online-payments/learn?lessonSlug=pay-1-4-tien-te">Lesson 1.4</a> and <a href="/courses/online-payments/learn?lessonSlug=pay-6-1-so-cai">Lesson 6.1</a>).</p>

<h3>1. Why a single <code>balance</code> column fails on real money: everyday analogies and four measured disasters</h3>

<p>When a developer builds their first wallet or points system — whether for a university SWP391 capstone or a side project — the first instinct is almost always adding one column <code>points</code> (or <code>balance</code>) to the <code>users</code> table and running <code>UPDATE users SET points = points - 50000 WHERE id = ?</code>. It works on localhost with one tester. The moment real traffic, refunds, promotions, or malicious users arrive, that design collapses in four distinct ways.</p>

<p><strong>Three everyday analogies to lock in how financial systems actually work:</strong></p>
<ul>
  <li><strong>An append-only ledger = A notebook written in permanent ballpoint pen (never correction fluid):</strong> When a neighborhood grocery store tracks customer tabs, they do not white-out yesterday&apos;s total and write a new number on top. If a cashier accidentally writes 500,000 VND instead of 50,000 VND, they write a <em>new correction line</em> underneath subtracting 450,000 VND. Anyone inspecting the book next month can see both the mistake and who corrected it.</li>
  <li><strong>Double-entry bookkeeping = Conservation of energy (every dong leaving pocket A must land in pocket B):</strong> Money never teleports into existence. If 500,000 VND appears in Cuong&apos;s wallet, it had to move <em>from</em> somewhere (the bank clearing account after a transfer, or the company&apos;s marketing promotion budget). Recording only &quot;+500,000 to Cuong&quot; breaks conservation — you can no longer prove whether that money came from a real deposit, a promo voucher, or a bug.</li>
  <li><strong>Your bank statement = Computed balance from immutable entries:</strong> Open any banking app. You never see a row that says &quot;Row #12 was edited yesterday&quot;. You only see chronological immutable entries, and your current balance is the exact running sum of every entry since the day you opened the account.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; Idempotency Gate</span><span class="lz-v">Validates authentication, rejects malformed or non-positive amounts, and enforces <code>Idempotency-Key</code> so mobile retries or double-clicks never post the same money movement twice (covered end-to-end in Lesson 8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Payment &amp; Wallet Orchestrator</span><span class="lz-v">Translates business actions (Top-up, Course Purchase, Promo Grant, Refund, P2P Transfer) into balanced multi-leg journal instructions and coordinates external gateways <strong>outside</strong> database locks (Lesson 8.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Double-Entry Ledger Engine (This Lesson)</span><span class="lz-v">Enforces three mathematical invariants inside one ACID transaction: <code>SUM(DEBIT) === SUM(CREDIT)</code>, <code>amount_minor &gt; 0</code> (exact integer), and non-negative user wallets via ordered row locks + <code>account_balances</code> cache.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Append-Only Storage &amp; Reconciliation</span><span class="lz-v">PostgreSQL tables owned by a separate migration role (app role granted only <code>SELECT, INSERT</code>, <code>PUBLIC</code> revoked) + <code>BEFORE UPDATE OR DELETE</code> row triggers and <code>BEFORE TRUNCATE</code> statement triggers, monthly range partitions archived to Cloudflare R2 with closing checkpoints, and automated daily Trial Balance &amp; watermark-based cache-drift audits.</span></div>
</div>

<p>Before designing the right schema, let&apos;s measure all four disasters of the naive <code>balance</code> + <code>UPDATE</code> + <code>FLOAT</code> approach live in Demo 2 (<code>chay/sysd-8-1-so-cai/02-loi-update-balance-va-float.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-8-1-so-cai/02-loi-update-balance-va-float.mjs (excerpt: IEEE 754 drift, lost update, self-transfer &amp; negative amount)</span>
let floatSum = 0;
let minorSum = 0n; <span class="tok-comment">// integer minor unit: cents (1 USD = 100 cents)</span>
for (let i = 0; i &lt; NUM_FLOAT_OPS; i++) {
  floatSum += 0.1;
  minorSum += 10n;
}

<span class="tok-comment">// Naive read-then-write transfer without amount &gt; 0 check or same-account guard</span>
function naiveTransfer(fromUser, toUser, amount) {
  const fromBal = getBal.get(fromUser).balance;
  const toBal = getBal.get(toUser).balance;
  if (fromBal &lt; amount) throw new Error('Insufficient funds');
  setBal.run(fromBal - amount, fromUser);
  setBal.run(toBal + amount, toUser);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — single run; exact timings depend on hardware, while all arithmetic and logic errors are deterministic):</p>

<div class="out">=== THI NGHIEM A: TROI TIEN DAU PHAY DONG (IEEE 754) vs SO NGUYEN DON VI NHO NHAT ===
  0.1 + 0.2 trong JavaScript = 0.30000000000000004 | === 0.3? false
  Cong $0.10 x 10,000 lan: Float = 1000.0000000002 (lech 1.5882e-10) | BigInt cents = 100000 ($1000, lech 0)
  Chia 100,000 VND cho 3 nguoi: Lam tron tho = 33333 x 3 = 99999 (BOC HOI 1 VND!)
  Chia bao toan so du (penny allocation): [33334, 33333, 33333] -&gt; tong = 100000 (lech 0 VND)

=== THI NGHIEM B: LOST UPDATE KHI HAI REQUEST RUT TIEN XEN KE QUA AWAIT ===
  Req-1: THANH CONG (doc 100000, tru 60000, ghi 40000)
  Req-2: THANH CONG (doc 100000, tru 60000, ghi 40000)
  =&gt; So du cuoi trong DB: 40,000 VND (KHACH RUT DUOC 120,000 VND TU VI 100,000 VND, VA DB VAN CON 40,000 VND!)

=== THI NGHIEM C: LO HONG SELF-TRANSFER &amp; NEGATIVE AMOUNT TREN BANG NGAY THO ===
  [Self-Transfer hack] cuong -&gt; cuong (50,000): truoc = 100,000 -&gt; sau = 150,000 (+50,000 VND sinh ra tu hu vo!)
  [Negative-Amount hack] cuong -&gt; an (-40,000): cuong 150,000 -&gt; 190,000 | an 50,000 -&gt; 10,000 (hut tien cua An!)

=== THI NGHIEM D: MAT SACH DAU VET KIEM TOAN ===
  Toan bo du lieu con lai trong bang naive_wallets:
    user_id=an     | balance=10,000 VND
    user_id=cuong  | balance=190,000 VND
  =&gt; Tong tien he thong ban dau la 150,000 VND, gio thanh 200,000 VND (+50,000 VND lech!) va KHONG CO MOT DONG LICH SU NAO de biet sai o dau.</div>

<p>Read Experiment C and D carefully — even experienced juniors miss the <strong>Self-Transfer bug</strong>! Because <code>naiveTransfer('cuong', 'cuong', 50000)</code> read both balances before updating (<code>fromBal = 100000</code>, <code>toBal = 100000</code>), the first <code>UPDATE</code> wrote <code>50,000</code> and the second <code>UPDATE</code> immediately overwrote it with <code>100,000 + 50,000 = 150,000</code> — minting 50,000 VND out of thin air! And in Experiment D, the total across all wallets jumped from <code>150,000</code> to <code>200,000</code> VND with <strong>zero audit trail</strong> to reconstruct what happened.</p>

<div class="note-ct"><p><strong>Real-world connection (<code>cuongthai.com</code>):</strong> On <code>cuongthai.com</code> (running Next.js + Express + PostgreSQL/Prisma + Redis on a single <strong>6 GB RAM VPS</strong>), the AI gateway already logs daily token/cost caps — and the internal operations docs explicitly note that AI cost logging is an <em>estimate</em> used only to catch anomalies. A <strong>1:1 points wallet (1 point = 1 VND)</strong> is the exact opposite: every single point represents real VND liability owed to a learner, so an estimate is illegal. Also remember the real <strong>10/10/2026 incident</strong> on <code>cuongthai.com</code> where local dev/test scripts accidentally hit the production R2 bucket (leaving 98 test files to clean by hand) and sent real report emails — for a money ledger, mixing test credentials with production DB would be catastrophic, which is why environment sandboxing and strict DB role permissions are mandatory from day one.</p></div>

<h3>2. Numbers first: 5-year ledger growth, Hot Account lock ceilings, and tiered storage costs</h3>

<p>Before writing SQL, run the numbers. A double-entry ledger writes <strong>2 to 4 rows per transaction</strong> (never overwrites them), so two questions immediately decide your architecture: <em>how fast will <code>ledger_entries</code> grow over 5 years</em>, and <em>how many transactions per second can a single hot account row survive under row locking?</em> Demo 1 (<code>chay/sysd-8-1-so-cai/01-uoc-luong-so-cai-va-chi-phi.mjs</code>) models three concrete scales — <code>cuongthai.com</code>, <code>LabFlow 50 universities</code>, and a mid-size fintech wallet — with every assumption overridable via environment variables:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-8-1-so-cai/01-uoc-luong-so-cai-va-chi-phi.mjs (excerpt: storage sizing &amp; Hot Account lock ceiling)</span>
const YEARS = Number(process.env.YEARS ?? 5);
const LEGS_PER_TX = Number(process.env.LEGS_PER_TX ?? 2.4); <span class="tok-comment">// 2 legs (top-up/P2P) to 3-4 legs (purchase + VAT/fee)</span>
const ROW_BYTES = Number(process.env.ROW_BYTES ?? 180);     <span class="tok-comment">// ledger_entries tuple + columns + alignment</span>
const INDEX_BYTES = Number(process.env.INDEX_BYTES ?? 140); <span class="tok-comment">// PK + (tx_id) + (account_id, id) B-tree indexes</span>
const HOT_ACCOUNT_PCT = Number(process.env.HOT_ACCOUNT_PCT ?? 65);
const TARGET_PEAK_TPS = Number(process.env.TARGET_PEAK_TPS ?? 1200);

const hotPeakTps = (TARGET_PEAK_TPS * HOT_ACCOUNT_PCT) / 100;
<span class="tok-comment">// Serial row lock ceiling on a single hot row: maxSingle = 1000 / lock_hold_ms</span>
const maxSingle = 1000 / sc.holdMs;
const buckets = Math.max(1, Math.ceil((hotPeakTps * 1.5) / maxSingle));</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1 — all unit rates in Parts A–C are explicit back-of-the-envelope assumptions):</p>

<div class="out">=== PHAN A: TANG TRUONG SO CAI BUT TOAN KEP TRONG 5 NAM ===
Gia dinh: 2.4 dong but toan/giao dich | 180 B du lieu + 140 B index/dong | 240 B/giao dich | he so du phong 1.35x
Quy mo he thong             | TB tx/s | Tong giao dich | Tong dong entries | Dung luong PG (GiB) | Kien truc phu hop
----------------------------+---------+----------------+-------------------+---------------------+------------------------------------------
cuongthai.com (vi diem 1:1) |    0.02 |      3,153,600 |         7,568,640 |                 4.0 | 1 PG tren VPS 6 GB RAM + backup hang ngay
LabFlow 50 truong (phi lab) |    2.00 |    315,360,000 |       756,864,000 |               399.7 | Managed PG + Partition theo thang
Vi / Fintech tam trung      |  100.00 | 15,768,000,000 |    37,843,200,000 |            19,983.5 | PG Partition + Sub-account + Archive R2

=== PHAN B: NUT THAT KHOA DONG TREN HOT ACCOUNT (vd: revenue:course_sales) ===
Gia dinh: dinh flash-sale 1,200 tx/s | 65% giao dich cham 1 tai khoan nong =&gt; 780 tx/s vao cung 1 dong
Thoi gian giu khoa dong     | Max TPS (1 tai khoan) | Co nghen o dinh? | So sub-account toi thieu (an toan 1.5x)
----------------------------+-----------------------+------------------+----------------------------------------
0.8 ms (DB thuan, NVMe)     |               1,250.0 | KHONG            | 1 (khong can chia)
2.5 ms (DB + nhieu index)   |                 400.0 | CO (nghen!)      |   3 (chon 4 sub-accounts)
10.0 ms (tx phuc tap)       |                 100.0 | CO (nghen!)      |  12 (chon 16 sub-accounts)
80.0 ms (goi API trong tx!) |                  12.5 | CO (nghen!)      |  94 (chon 128 sub-accounts)

=== PHAN C: CHI PHI LUU TRU 5 NAM (QUY MO FINTECH 100 TX/S) — GIU NONG vs PHAN TANG R2 ===
Gia dinh: PG SSD + replica + backup = $0.25/GiB-thang | R2 = $0.015/GiB-thang | Giu nong 12/60 thang | Nen lanh 0.22x
  - Giu nong 100% (19,983.5 GiB PG):         $4,995.87/thang ($59,950.43/nam)
  - Nong 12 thang (3,996.7 GiB PG):          $999.17/thang
  - Lanh 48 thang (15,986.8 -&gt; 3,517.1 GiB R2): $52.76/thang
  - TONG phan tang (PG nong + R2 lanh):  $1,051.93/thang (tiet kiem $3,943.94/thang = 78.9%)</div>

<div class="callout warn"><p><strong>Reading the assumptions honestly — four engineering laws straight from the math:</strong> The unit inputs in Demo 1 (<code>2.4</code> legs/tx, <code>180 B</code> tuple + <code>140 B</code> index per entry, <code>1.35×</code> WAL/free-space factor, <code>$0.25/GiB-mo</code> for Managed PG SSD + replica + backups, <code>$0.015/GiB-mo</code> for Cloudflare R2 Standard with zero egress, <code>0.22×</code> gzip/Parquet compression) are transparent modeling assumptions you can override anytime. Four decisive design conclusions emerge:</p>
<ol>
  <li><strong><code>cuongthai.com</code> does NOT need a distributed ledger database:</strong> At <code>0.02 tx/s</code> (~1,728 wallet transactions/day), 5 full years of immutable double-entry history is only <strong><code>7.57 million</code> rows = <code>4.0 GiB</code></strong>. One PostgreSQL database on the existing 6 GB RAM VPS handles it effortlessly with nightly encrypted backups.</li>
  <li><strong>Never make an external network call inside a ledger transaction:</strong> Look at Part B. Holding a row lock on <code>revenue:course_sales</code> for <code>0.8 ms</code> supports <code>1,250 tx/s</code>. The instant someone puts an <code>80 ms</code> HTTP call (calling VNPay/MoMo or an email service) inside <code>BEGIN ... COMMIT</code>, throughput crashes <strong>100× down to <code>12.5 tx/s</code></strong> — your entire checkout stalls at just 13 buyers per second!</li>
  <li><strong>Hot Accounts force Sub-account Sharding before DB sharding:</strong> At a <code>1,200 tx/s</code> flash sale where 65% of payments hit <code>revenue:course_sales</code> (<code>780 tx/s</code> on one row), even a fast <code>2.5 ms</code> transaction caps a single row at <code>400 tx/s</code>. Splitting that single revenue account into <strong><code>4–16</code> sub-accounts</strong> (<code>revenue:course_sales#00..#15</code>) spreads per-row write load evenly and raises the theoretical lock ceiling by up to <code>4–16×</code> without touching database topology (actual throughput gain must still be benchmarked under concurrent PostgreSQL traffic, where WAL/index/CPU limits apply).</li>
  <li><strong>Tiering closed accounting periods saves <code>78.9%</code> at scale:</strong> At <code>100 tx/s</code>, 5 years reaches <code>≈19.5 TiB</code> (<code>19,983.5 GiB</code>; <code>$4,995.87/month</code> on Managed PG). Keeping the latest <code>12 months</code> hot on PG and archiving older closed monthly partitions (after writing a verified closing-balance checkpoint!) to Cloudflare R2 drops storage cost to <strong><code>$1,051.93/month</code></strong> (saving <code>$3,943.94/month</code>).</li>
</ol></div>

<h3>3. Double-entry bookkeeping for software engineers: 5 account types, Debit/Credit without headaches, and the zero-sum invariant</h3>

<p>Double-entry bookkeeping is not a modern startup invention — Italian friar and mathematician <strong>Luca Pacioli</strong> codified and published it in Venice in <strong>1494</strong> (<em>Summa de arithmetica, geometria, proportioni et proportionalita</em>). Five centuries later, every core bank, clearing house, and modern payment platform (including Stripe, Square, Modern Treasury, and TigerBeetle) still rests on the exact same equation because it is <strong>self-checking error detection</strong> built right into the data model.</p>

<p>Why do developers find <strong>Debit (Nợ)</strong> and <strong>Credit (Có)</strong> confusing at first? Because they read them from the <em>customer&apos;s</em> perspective instead of the <strong>company&apos;s perspective</strong>! Flip your viewpoint to stand inside <code>cuongthai.com</code>&apos;s accounting room and everything clicks instantly:</p>

<ul>
  <li>When Cuong deposits <code>500,000 VND</code> into his wallet on <code>cuongthai.com</code>, is that 500,000 VND <em>revenue</em> for <code>cuongthai.com</code> yet? <strong>NO!</strong> Cuong hasn&apos;t bought a course yet — he can demand a refund tomorrow. From <code>cuongthai.com</code>&apos;s viewpoint, the company now holds <code>+500,000 VND</code> more cash in its bank account (an <strong>Asset</strong>) and simultaneously owes Cuong <code>+500,000 VND</code> of wallet points (a <strong>Liability</strong>).</li>
  <li>Every account in the ledger belongs to one of <strong>five accounting groups</strong> governed by the fundamental accounting equation: <code>Assets + Expenses = Liabilities + Equity + Revenue</code>.</li>
  <li>Accounts on the <strong>left side</strong> (<code>ASSET</code>, <code>EXPENSE</code>) have a <strong>DEBIT-normal balance</strong>: a <code>DEBIT</code> increases their balance (<code>+amount</code>) and a <code>CREDIT</code> decreases it (<code>-amount</code>).</li>
  <li>Accounts on the <strong>right side</strong> (<code>LIABILITY</code>, <code>EQUITY</code>, <code>REVENUE</code>) have a <strong>CREDIT-normal balance</strong>: a <code>CREDIT</code> increases their balance (<code>+amount</code>) and a <code>DEBIT</code> decreases it (<code>-amount</code>).</li>
  <li><strong>The Golden Invariant (per currency):</strong> Every single transaction has at least 2 entries, operates within <strong>one single currency</strong> (cross-currency FX conversions are recorded as two single-currency transactions via an FX clearing account), and enforces <strong><code>SUM(DEBIT) === SUM(CREDIT)</code> per currency</strong> (without currency grouping, debiting <code>100</code> USD cents and crediting <code>100</code> VND would falsely sum to zero!). Across billions of entries, <code>SUM(DEBIT) - SUM(CREDIT) === 0</code> holds for every currency independently. <em>Important limitation of the Trial Balance:</em> a zero Trial Balance proves total-sum conservation, but it does <strong>not</strong> catch posting a balanced amount to the wrong account (for example, crediting An&apos;s wallet instead of Cuong&apos;s, or booking VAT into revenue) — catching mispostings still requires business-rule validation, sub-ledger checks, and daily external bank reconciliation.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tx 1 · Top-up</span><span class="lz-t">Cuong deposits 500,000 VND</span><span class="lz-d"><code>DEBIT asset:bank_clearing 500,000</code> (+500k bank cash) · <code>CREDIT liability:user_wallet:cuong 500,000</code> (+500k wallet points). Sum: 500k = 500k.</span></div>
  <div class="lz-step"><span class="lz-k">Tx 2 · Promo</span><span class="lz-t">System grants 50,000 promo points</span><span class="lz-d"><code>DEBIT expense:promo_grant 50,000</code> (+50k marketing expense) · <code>CREDIT liability:user_wallet:cuong 50,000</code> (wallet becomes 550k). Sum: 50k = 50k.</span></div>
  <div class="lz-step"><span class="lz-k">Tx 3 · Purchase</span><span class="lz-t">Buy System Design (330k = 300k net + 30k VAT 10%)</span><span class="lz-d"><code>DEBIT liability:user_wallet:cuong 330,000</code> (wallet drops from 550k to 220k) · <code>CREDIT revenue:course_sales 300,000</code> · <code>CREDIT liability:vat_payable 30,000</code> (exact 10% of 300k net). A <strong>3-leg balanced transaction</strong> (330k = 300k + 30k)!</span></div>
  <div class="lz-step"><span class="lz-k">Tx 4 · Reversal</span><span class="lz-t">Refund Course (NO UPDATE / NO DELETE!)</span><span class="lz-d">Post a brand-new reversal tx flipping every leg of Tx 3: <code>DEBIT revenue:course_sales 300k</code>, <code>DEBIT liability:vat_payable 30k</code>, <code>CREDIT liability:user_wallet:cuong 330k</code> (wallet returns to 550k, full audit history intact).</span></div>
</div>

<p><strong>Always store amounts as exact integers in minor units (<code>BIGINT</code>):</strong> Under <strong>ISO 4217</strong>, every currency defines a fixed number of minor-unit decimal places: <code>VND</code> and <code>JPY</code> have <code>0</code> decimals (<code>500000</code> = 500,000 VND), <code>USD</code> and <code>EUR</code> have <code>2</code> decimals (<code>1999</code> = $19.99), and <code>KWD</code> has <code>3</code> decimals. Never use <code>FLOAT</code>, <code>DOUBLE</code>, or IEEE 754 JS <code>Number</code> arithmetic on decimals. In PostgreSQL, a signed 64-bit <code>BIGINT</code> holds up to <code>9,223,372,036,854,775,807</code> (~9.22 × 10<sup>18</sup>) — far larger than the global money supply. Note one Node.js subtlety: JavaScript&apos;s <code>Number.MAX_SAFE_INTEGER</code> is only <code>2<sup>53</sup> - 1 = 9,007,199,254,740,991</code> (~9 quadrillion), so use <code>BigInt</code> inside Node (and serialize large sums as decimal strings in JSON APIs) when aggregating platform-wide totals.</p>

<table>
  <thead>
    <tr>
      <th>Ledger Representation</th>
      <th>Audit Trail</th>
      <th>Sign-Error Safety</th>
      <th>Querying Balance</th>
      <th>Production Verdict</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Single <code>users.balance</code> column</strong> (<code>UPDATE</code> in place)</td>
      <td>None (history overwritten)</td>
      <td>Low (vulnerable to negative amount, self-transfer, lost update)</td>
      <td><code>O(1)</code></td>
      <td><strong>Never use for real money or 1:1 points.</strong></td>
    </tr>
    <tr>
      <td><strong>Single-entry history table</strong> (1 row per tx: <code>+500k</code> / <code>-300k</code>)</td>
      <td>Partial (shows user side only; source/destination unaccounted)</td>
      <td>Medium (easy to mint money without a counterparty)</td>
      <td><code>O(N)</code> without cache</td>
      <td>Acceptable only for non-monetary gamification XP/badges.</td>
    </tr>
    <tr>
      <td><strong>Double-entry with signed <code>amount</code></strong> (<code>+500k</code> / <code>-500k</code>, sum = 0)</td>
      <td>Full</td>
      <td>Medium (developers frequently flip <code>+</code>/<code>-</code> signs between Assets and Liabilities)</td>
      <td><code>SUM(amount)</code> or cache</td>
      <td>Workable for simple internal wallets if sign convention is strictly documented.</td>
    </tr>
    <tr>
      <td><strong>Double-entry with <code>DEBIT</code>/<code>CREDIT</code> + <code>amount_minor BIGINT &gt; 0</code></strong></td>
      <td><strong>Full &amp; accounting-grade</strong></td>
      <td><strong>Highest</strong> (<code>CHECK (amount_minor &gt; 0)</code> blocks negative amounts at DB level)</td>
      <td><code>O(1)</code> via synchronized <code>account_balances</code> cache + <code>SUM()</code> audit</td>
      <td><strong>Industry standard</strong> (Stripe, Modern Treasury, TigerBeetle, banks).</td>
    </tr>
  </tbody>
</table>

<h3>4. Production PostgreSQL schema: append-only immutability, non-negative guards, deadlock ordering, and Hot Account mitigation</h3>

<p>A common ledger maxim states: <em>&quot;Do not UPDATE the balance — compute from entries.&quot;</em> Beginners often misread this as &quot;run <code>SELECT SUM(amount) FROM ledger_entries WHERE account_id = ?</code> on every single checkout request.&quot; At just <code>25,002</code> rows for a single hot account (out of <code>50,012</code> total rows in Demo 3 below!), a full <code>SUM()</code> scan already takes <code>~4.2 ms</code> per read — at 10 million rows it melts CPU. So what does production actually do?</p>

<p>The rule means: <strong><code>ledger_entries</code> is the sole, immutable Source of Truth — you NEVER mutate a balance independently of posting balanced entries.</strong> To achieve <code>O(1)</code> reads AND enforce <code>balance &gt;= 0</code> atomically, you pair <code>ledger_entries</code> with a <strong>synchronized balance projection table (<code>account_balances</code>)</strong> updated <em>inside the exact same database transaction</em> as the journal entries (or combined with periodic closing checkpoints once older partitions are archived to cold storage). Because <code>account_balances</code> is purely a derived projection, you can delete it and rebuild it 100% identically from the latest <strong>closing checkpoint + all subsequent rows in <code>ledger_entries</code></strong> (or from all entries when nothing is archived yet). An automated audit job continuously verifies consistency up to each account&apos;s watermark <code>last_entry_id</code>: <code>checkpoint + SUM(entries where checkpoint_entry_id &lt; id &lt;= last_entry_id) === account_balances.balance_minor</code>.</p>

<table>
  <thead>
    <tr>
      <th>Balance Computation Strategy</th>
      <th>Read Complexity</th>
      <th>Enforces <code>balance &gt;= 0</code> Under Concurrency?</th>
      <th>Best Scale &amp; Trade-off</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Pure <code>SUM(ledger_entries)</code></strong></td>
      <td><code>O(K)</code> (scans all <code>K</code> rows of account)</td>
      <td>Hard (requires locking account row anyway + slow sum)</td>
      <td>Tiny accounts (&lt;500 rows) or offline audit reconciliation only.</td>
    </tr>
    <tr>
      <td><strong>Synchronized <code>account_balances</code> cache (in same ACID tx)</strong></td>
      <td><strong><code>O(1)</code></strong> (1 PK lookup)</td>
      <td><strong>Yes</strong> (<code>SELECT ... FOR UPDATE</code> + app check <code>nextBal &gt;= 0</code> when <code>allow_negative = FALSE</code>, or conditional <code>UPDATE ... WHERE balance_minor + delta &gt;= 0 RETURNING</code>)</td>
      <td><strong>Default production choice</strong> for user wallets &amp; <code>cuongthai.com</code>; watch hot accounts.</td>
    </tr>
    <tr>
      <td><strong>Periodic Closing Checkpoints + Delta</strong></td>
      <td><code>O(1) + O(K<sub>month</sub>)</code></td>
      <td>Combine with <code>account_balances</code> for live spend checks</td>
      <td>Required when archiving old monthly partitions of <code>ledger_entries</code> to R2 (saves 78.9% storage).</td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>Sign convention before reading the DDL — how positive <code>ledger_entries</code> map to <code>account_balances.balance_minor</code>:</strong> Every row in <code>ledger_entries</code> stores a strictly positive integer (<code>amount_minor &gt; 0</code>) plus a <code>direction</code> (<code>DEBIT</code> or <code>CREDIT</code>). When rolling that entry into <code>account_balances.balance_minor</code>, we apply <code>signedDelta = (direction === normal_side) ? +amount_minor : -amount_minor</code>, so a positive <code>balance_minor</code> always means a normal balance for that account type. Trace Cuong&apos;s wallet (<code>LIABILITY</code>, <code>normal_side = CREDIT</code>) in 3 lines:</p>
<ul>
  <li><strong>Start (after 500k top-up + 50k promo):</strong> both entries are <code>CREDIT</code> (same side as <code>normal_side</code> → <code>+</code>) ⇒ <code>balance_minor = +550,000</code>.</li>
  <li><strong>Purchase course (<code>330,000</code>):</strong> entry is <code>DEBIT 330,000</code> (opposite of <code>CREDIT</code> → <code>-330,000</code>) ⇒ <code>550,000 - 330,000 = +220,000</code>.</li>
  <li><strong>Full refund (<code>CREDIT 330,000</code> → <code>+550,000</code>) then P2P to An (<code>DEBIT 100,000</code> → <code>-100,000</code>):</strong> ⇒ <code>balance_minor = +450,000</code> — which is why Demo 3 displays <code>+450,000 VND</code> even though the wallet is a <code>LIABILITY</code>!</li>
</ul></div>

<p>Here is the production PostgreSQL DDL enforcing all four pillars — append-only immutability (separate migration owner role + minimal app grants + row/statement triggers blocking <code>UPDATE</code>, <code>DELETE</code>, and <code>TRUNCATE</code>), deferred single-currency zero-sum verification at <code>COMMIT</code>, flexible full &amp; partial refund tracking, and ordered locking. <em>(Note: this PostgreSQL-specific DDL using <code>DEFERRABLE INITIALLY DEFERRED</code> and <code>SELECT ... FOR UPDATE</code> is shown for reference and is not executed directly here because the authoring sandbox does not run a PostgreSQL daemon; the exact equivalent schema, partial unique full-reversal index, append-only triggers, non-negative checks, and balance cache behavior run live on <code>node:sqlite</code> in Demo 3 below.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Production PostgreSQL DDL (run migrations as dedicated owner role ledger_owner, NEVER as app_ledger_writer!)</span>
<span class="tok-keyword">CREATE TABLE</span> ledger_accounts (
  id             <span class="tok-keyword">BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  code           <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,
  account_type   <span class="tok-keyword">TEXT NOT NULL CHECK</span> (account_type <span class="tok-keyword">IN</span> (<span class="tok-string">'ASSET'</span>,<span class="tok-string">'LIABILITY'</span>,<span class="tok-string">'EQUITY'</span>,<span class="tok-string">'REVENUE'</span>,<span class="tok-string">'EXPENSE'</span>)),
  normal_side    <span class="tok-keyword">TEXT NOT NULL CHECK</span> (normal_side <span class="tok-keyword">IN</span> (<span class="tok-string">'DEBIT'</span>,<span class="tok-string">'CREDIT'</span>)),
  currency       <span class="tok-keyword">CHAR</span>(3) <span class="tok-keyword">NOT NULL DEFAULT</span> <span class="tok-string">'VND'</span>,
  allow_negative <span class="tok-keyword">BOOLEAN NOT NULL DEFAULT FALSE</span>,
  created_at     <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-keyword">CREATE TABLE</span> ledger_transactions (
  id              <span class="tok-keyword">BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  idempotency_key <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,
  tx_type         <span class="tok-keyword">TEXT NOT NULL</span>,
  reference_id    <span class="tok-keyword">TEXT NOT NULL</span>,
  description     <span class="tok-keyword">TEXT NOT NULL</span>,
  refund_of_tx_id <span class="tok-keyword">BIGINT REFERENCES</span> ledger_transactions(id),
  reversal_kind   <span class="tok-keyword">TEXT CHECK</span> (reversal_kind <span class="tok-keyword">IN</span> (<span class="tok-string">'FULL'</span>, <span class="tok-string">'PARTIAL'</span>)),
  created_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">CHECK</span> ((refund_of_tx_id <span class="tok-keyword">IS NULL</span>) = (reversal_kind <span class="tok-keyword">IS NULL</span>))
);
<span class="tok-comment">-- At most ONE full reversal per original tx; multiple partial refunds allowed (validated under FOR UPDATE lock)</span>
<span class="tok-keyword">CREATE UNIQUE INDEX</span> uq_ledger_tx_full_reversal
  <span class="tok-keyword">ON</span> ledger_transactions (refund_of_tx_id)
  <span class="tok-keyword">WHERE</span> reversal_kind = <span class="tok-string">'FULL'</span>;
<span class="tok-keyword">CREATE INDEX</span> idx_ledger_tx_refund_of
  <span class="tok-keyword">ON</span> ledger_transactions (refund_of_tx_id)
  <span class="tok-keyword">WHERE</span> refund_of_tx_id <span class="tok-keyword">IS NOT NULL</span>;

<span class="tok-keyword">CREATE TABLE</span> ledger_entries (
  id           <span class="tok-keyword">BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  tx_id        <span class="tok-keyword">BIGINT NOT NULL REFERENCES</span> ledger_transactions(id),
  account_id   <span class="tok-keyword">BIGINT NOT NULL REFERENCES</span> ledger_accounts(id),
  direction    <span class="tok-keyword">TEXT NOT NULL CHECK</span> (direction <span class="tok-keyword">IN</span> (<span class="tok-string">'DEBIT'</span>,<span class="tok-string">'CREDIT'</span>)),
  amount_minor <span class="tok-keyword">BIGINT NOT NULL CHECK</span> (amount_minor &gt; 0),
  created_at   <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);
<span class="tok-keyword">CREATE INDEX</span> idx_entries_account_id <span class="tok-keyword">ON</span> ledger_entries (account_id, id);
<span class="tok-keyword">CREATE INDEX</span> idx_entries_tx_id      <span class="tok-keyword">ON</span> ledger_entries (tx_id);

<span class="tok-comment">-- 1) Two-layer immutability: separate owner role + minimal GRANT + triggers blocking UPDATE, DELETE &amp; TRUNCATE</span>
<span class="tok-keyword">REVOKE ALL ON</span> ledger_entries, ledger_transactions <span class="tok-keyword">FROM PUBLIC</span>, app_ledger_writer;
<span class="tok-keyword">GRANT SELECT, INSERT ON</span> ledger_entries, ledger_transactions <span class="tok-keyword">TO</span> app_ledger_writer;

<span class="tok-keyword">CREATE OR REPLACE FUNCTION</span> forbid_ledger_mutation() <span class="tok-keyword">RETURNS TRIGGER AS</span> $$
<span class="tok-keyword">BEGIN</span>
  <span class="tok-keyword">RAISE EXCEPTION</span> <span class="tok-string">'Table % is append-only: % is forbidden'</span>, TG_TABLE_NAME, TG_OP;
<span class="tok-keyword">END</span>;
$$ <span class="tok-keyword">LANGUAGE</span> plpgsql;

<span class="tok-keyword">CREATE TRIGGER</span> trg_entries_no_upd_del
  <span class="tok-keyword">BEFORE UPDATE OR DELETE ON</span> ledger_entries
  <span class="tok-keyword">FOR EACH ROW EXECUTE FUNCTION</span> forbid_ledger_mutation();
<span class="tok-keyword">CREATE TRIGGER</span> trg_entries_no_truncate
  <span class="tok-keyword">BEFORE TRUNCATE ON</span> ledger_entries
  <span class="tok-keyword">FOR EACH STATEMENT EXECUTE FUNCTION</span> forbid_ledger_mutation();
<span class="tok-keyword">CREATE TRIGGER</span> trg_tx_no_upd_del
  <span class="tok-keyword">BEFORE UPDATE OR DELETE ON</span> ledger_transactions
  <span class="tok-keyword">FOR EACH ROW EXECUTE FUNCTION</span> forbid_ledger_mutation();
<span class="tok-keyword">CREATE TRIGGER</span> trg_tx_no_truncate
  <span class="tok-keyword">BEFORE TRUNCATE ON</span> ledger_transactions
  <span class="tok-keyword">FOR EACH STATEMENT EXECUTE FUNCTION</span> forbid_ledger_mutation();

<span class="tok-comment">-- 2) Database-enforced single-currency &amp; zero-sum invariant checked automatically at COMMIT</span>
<span class="tok-keyword">CREATE OR REPLACE FUNCTION</span> enforce_balanced_tx() <span class="tok-keyword">RETURNS TRIGGER AS</span> $$
<span class="tok-keyword">DECLARE</span> diff <span class="tok-keyword">BIGINT</span>; leg_count <span class="tok-keyword">INT</span>; currency_count <span class="tok-keyword">INT</span>;
<span class="tok-keyword">BEGIN</span>
  <span class="tok-keyword">SELECT COUNT</span>(*),
         <span class="tok-keyword">COUNT</span>(<span class="tok-keyword">DISTINCT</span> a.currency),
         <span class="tok-keyword">COALESCE</span>(<span class="tok-keyword">SUM</span>(<span class="tok-keyword">CASE WHEN</span> e.direction = <span class="tok-string">'DEBIT'</span> <span class="tok-keyword">THEN</span> e.amount_minor <span class="tok-keyword">ELSE</span> -e.amount_minor <span class="tok-keyword">END</span>), 0)
    <span class="tok-keyword">INTO</span> leg_count, currency_count, diff
    <span class="tok-keyword">FROM</span> ledger_entries e
    <span class="tok-keyword">JOIN</span> ledger_accounts a <span class="tok-keyword">ON</span> a.id = e.account_id
   <span class="tok-keyword">WHERE</span> e.tx_id = <span class="tok-keyword">NEW</span>.tx_id;
  <span class="tok-keyword">IF</span> leg_count &lt; 2 <span class="tok-keyword">OR</span> currency_count &lt;&gt; 1 <span class="tok-keyword">OR</span> diff &lt;&gt; 0 <span class="tok-keyword">THEN</span>
    <span class="tok-keyword">RAISE EXCEPTION</span> <span class="tok-string">'Invalid ledger tx %: legs=%, currencies=%, debit-credit=%'</span>,
      <span class="tok-keyword">NEW</span>.tx_id, leg_count, currency_count, diff;
  <span class="tok-keyword">END IF</span>;
  <span class="tok-keyword">RETURN NULL</span>;
<span class="tok-keyword">END</span>;
$$ <span class="tok-keyword">LANGUAGE</span> plpgsql;

<span class="tok-keyword">CREATE CONSTRAINT TRIGGER</span> trg_balanced_tx
  <span class="tok-keyword">AFTER INSERT ON</span> ledger_entries
  <span class="tok-keyword">DEFERRABLE INITIALLY DEFERRED</span>
  <span class="tok-keyword">FOR EACH ROW EXECUTE FUNCTION</span> enforce_balanced_tx();

<span class="tok-comment">-- 3) Synchronized O(1) balance cache + deadlock-free ordered lock pattern</span>
<span class="tok-keyword">CREATE TABLE</span> account_balances (
  account_id    <span class="tok-keyword">BIGINT PRIMARY KEY REFERENCES</span> ledger_accounts(id),
  balance_minor <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  version       <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  last_entry_id <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  updated_at    <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);
<span class="tok-comment">-- Inside a transaction, ALWAYS lock all touched accounts in ascending account_id order:</span>
<span class="tok-comment">-- SELECT account_id, balance_minor FROM account_balances WHERE account_id = ANY($1) ORDER BY account_id FOR UPDATE;</span>
<span class="tok-comment">-- Enforce non-negative for allow_negative = FALSE in app code (nextBal &gt;= 0) or conditional UPDATE ... WHERE balance_minor + $delta &gt;= 0 RETURNING.</span></code></pre>

<p><strong>Solving the Hot Account Contention Bottleneck:</strong> Notice that locking <code>account_balances</code> rows works seamlessly for user wallets (Cuong rarely sends more than 1 request per second), but creates a serial choke point on <strong>system-wide accounts</strong> like <code>revenue:course_sales</code> or <code>asset:bank_clearing</code> during a flash sale (proven in Demo 1 Part B: 780 tx/s colliding on one row!). Production ledgers use two complementary fixes:</p>
<ol>
  <li><strong>Sharded Sub-accounts (Horizontal Row Partitioning):</strong> Create <code>N</code> identical child accounts (<code>revenue:course_sales#00</code> through <code>#15</code>). Each transaction deterministically routes its revenue leg to <code>sha256(tx_key) % 16</code>. Per-row load splits across 16 rows, giving a theoretical upper bound of <strong>~16×</strong> lower lock contention (real throughput gain must be benchmarked on PostgreSQL under concurrent load), while financial reports simply sum all 16 sub-accounts (or query by parent prefix).</li>
  <li><strong>Skip synchronous balance-cache locking on accounts that never block on overdraft:</strong> Does <code>revenue:course_sales</code> ever need a &quot;must have enough balance&quot; check when receiving money? <strong>No!</strong> Only accounts with <code>allow_negative = FALSE</code> (like user wallets) need synchronous row-locked updates to <code>account_balances</code>. For pure sink/clearing accounts, you can append to <code>ledger_entries</code> lock-free and roll up <code>account_balances</code> asynchronously in batches every few seconds (advancing <code>last_entry_id</code> atomically with each batch). <strong>Watch out for sequence commit-order gaps:</strong> because <code>IDENTITY</code>/sequence IDs can commit out of order under concurrent lock-free inserts (e.g., <code>id = 102</code> commits before <code>id = 101</code>), advancing <code>last_entry_id</code> blindly to <code>102</code> can permanently skip an uncommitted smaller ID and cause real drift or false-positive alerts — therefore, the rollup must only advance the watermark up to a <em>safe boundary</em> (an ID strictly below all open writer transactions, or by re-scanning with a safe lag window), or serialize batch updates with a single worker / per-account advisory lock. Because async rollup intentionally lags newly appended entries, the reconciliation job MUST compare <code>account_balances.balance_minor</code> against <code>checkpoint + SUM(entries where checkpoint_entry_id &lt; id &lt;= last_entry_id)</code> rather than summing the whole table blindly — otherwise normal rollup lag triggers false-positive drift alerts (track <code>max(entry_id) - last_entry_id</code> separately as rollup lag).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Holding a wallet row lock across an external HTTP call, locking accounts out of order, or &quot;fixing&quot; a bug with <code>UPDATE ledger_entries</code>.</strong> First, never call VNPay/MoMo/Stripe or send an email inside <code>BEGIN ... COMMIT</code> while holding <code>SELECT ... FOR UPDATE</code> — as Demo 1 Part B proved, an <code>80 ms</code> network round-trip collapses a hot account from <code>1,250 tx/s</code> down to <code>12.5 tx/s</code> and exhausts your PostgreSQL connection pool. Instead, use a two-step hold/escrow state machine (Lesson 8.2). Second, if Transfer A→B locks <code>cuong</code> then <code>an</code> while Transfer B→A locks <code>an</code> then <code>cuong</code>, PostgreSQL does not detect it immediately — after ~<code>1 s</code> (<code>deadlock_timeout</code>, default <code>1 s</code>), the deadlock detector runs, aborts one transaction with <code>40P01</code>, and forces the other transaction to wait throughout that delay — so always sort touched <code>account_id</code>s ascending (<code>ORDER BY account_id</code>) before locking. Third, if an admin accidentally credits 500,000 instead of 50,000, <strong>never run <code>UPDATE</code> or <code>DELETE</code> on <code>ledger_entries</code></strong>: post an adjustment/reversal transaction so the financial history remains tamper-evident.</p></div>

<h3>5. Rebuilding <code>cuongthai.com</code>&apos;s 1:1 points wallet the right way: full live implementation on SQLite</h3>

<p>Let&apos;s apply every single rule above to redesign <strong><code>cuongthai.com</code>&apos;s 1:1 points wallet (1 point = 1 VND)</strong> properly. First, before touching application code, define the <strong>Chart of Accounts (Danh mục tài khoản)</strong> so developers and accountants speak one shared language:</p>

<table>
  <thead>
    <tr>
      <th>Account Code</th>
      <th>Type (Normal Side)</th>
      <th>Allow Negative?</th>
      <th>Business Meaning on <code>cuongthai.com</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>asset:bank_clearing</code></td>
      <td><code>ASSET</code> (<code>DEBIT</code>)</td>
      <td>Yes</td>
      <td>Cash received via bank transfer / payment gateway awaiting settlement.</td>
    </tr>
    <tr>
      <td><code>liability:user_wallet:{uid}</code></td>
      <td><code>LIABILITY</code> (<code>CREDIT</code>)</td>
      <td><strong>No (<code>&gt;= 0</code>)</strong></td>
      <td>Learner&apos;s 1:1 points balance owed by <code>cuongthai.com</code> (1 point = 1 VND).</td>
    </tr>
    <tr>
      <td><code>liability:vat_payable</code></td>
      <td><code>LIABILITY</code> (<code>CREDIT</code>)</td>
      <td>Yes</td>
      <td>10% VAT collected on course purchases, held until remitted to tax authority.</td>
    </tr>
    <tr>
      <td><code>revenue:course_sales</code> (or <code>#00..#15</code>)</td>
      <td><code>REVENUE</code> (<code>CREDIT</code>)</td>
      <td>Yes</td>
      <td>Net earned revenue from courses / LabFlow AI plans (sharded into sub-accounts at peak).</td>
    </tr>
    <tr>
      <td><code>expense:promo_grant</code></td>
      <td><code>EXPENSE</code> (<code>DEBIT</code>)</td>
      <td>Yes</td>
      <td>Marketing cost of free welcome points / scholarship vouchers granted to learners.</td>
    </tr>
    <tr>
      <td><code>equity:migration_opening</code></td>
      <td><code>EQUITY</code> (<code>CREDIT</code>)</td>
      <td>Yes</td>
      <td>One-time contra account used solely when migrating existing <code>users.points</code> balances into the new ledger.</td>
    </tr>
  </tbody>
</table>

<p>Every money movement flows through one single gateway function <code>postTransaction()</code> — no route or controller is ever allowed to touch <code>account_balances</code> directly:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Validate</span><span class="lz-t">Check &ge; 2 Legs, Positive Integers &amp; Zero-Sum</span><span class="lz-d">Reject non-integer or <code>&lt;= 0</code> amounts and verify <code>SUM(DEBIT) === SUM(CREDIT)</code> in memory before opening a DB transaction.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Aggregate &amp; Sort</span><span class="lz-t">Merge Deltas per Account + Sort Ascending</span><span class="lz-d">Group signed deltas by <code>account_id</code> (neutralizing self-transfer tricks!) and sort <code>account_id</code> ascending to guarantee zero deadlocks.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Idempotency</span><span class="lz-t">Check <code>idempotency_key</code> Inside Transaction</span><span class="lz-d">Inside <code>BEGIN IMMEDIATE</code> (or PG <code>BEGIN</code> + <code>UNIQUE</code> constraint), if the key already exists, roll back cleanly and replay the existing <code>tx_id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Lock &amp; Guard</span><span class="lz-t">Lock Sorted Accounts &amp; Check <code>nextBal &gt;= 0</code></span><span class="lz-d">Read current <code>account_balances</code> (with <code>FOR UPDATE</code> in PostgreSQL) in sorted ID order; abort if any <code>allow_negative = false</code> account would drop below zero.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Post &amp; Commit</span><span class="lz-t">Append Immutable Entries + Update Cache</span><span class="lz-d">Insert 1 row in <code>ledger_transactions</code>, <code>N</code> immutable rows in <code>ledger_entries</code>, bump <code>account_balances</code> + <code>version</code>, and <code>COMMIT</code> atomically.</span></div>
</div>

<p>Now let&apos;s run the complete live implementation in Demo 3 (<code>chay/sysd-8-1-so-cai/03-so-cai-vi-diem-cuongthai.mjs</code>) on <code>node:sqlite</code> — exercising the full wallet lifecycle, 6 attack/failure defenses, Trial Balance &amp; watermark-based audit, a <code>25,002</code>-row/account (<code>50,012</code> total) <code>SUM()</code> vs. <code>O(1)</code> cache benchmark, and 16-bucket sub-account load distribution:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-8-1-so-cai/03-so-cai-vi-diem-cuongthai.mjs (excerpt: append-only trigger &amp; atomic postTransaction)</span>
db.exec(&#96;
  CREATE TRIGGER trg_ledger_entries_no_update
  BEFORE UPDATE ON ledger_entries
  BEGIN SELECT RAISE(ABORT, 'ledger_entries is append-only: UPDATE forbidden'); END;
&#96;);

function postTransaction({ idempotencyKey, txType, referenceId, description, refundOfTxId = null, reversalKind = null, legs }) {
  <span class="tok-comment">// 1) Verify &gt;= 2 legs, positive integer amounts, single currency, and SUM(DEBIT) === SUM(CREDIT)</span>
  <span class="tok-comment">// 2) Merge deltas by account_id and sort ascending (deadlock prevention)</span>
  const sortedAccIds = [...deltaByAccId.keys()].sort((a, b) =&gt; a - b);
  db.exec('BEGIN IMMEDIATE');
  try {
    const existing = stmtFindIdem.get(idempotencyKey);
    if (existing) { db.exec('ROLLBACK'); return { status: 'REPLAY_IDEMPOTENT', txId: existing.id }; }
    for (const accId of sortedAccIds) {
      const row = stmtGetBal.get(accId);
      const nextBal = row.balance_minor + deltaByAccId.get(accId);
      if (row.allow_negative === 0 &amp;&amp; nextBal &lt; 0) throw new Error('Insufficient balance');
      nextBalances.set(accId, nextBal);
    }
    const { id: txId } = stmtInsTx.get(idempotencyKey, txType, referenceId, description, refundOfTxId, reversalKind);
    for (const leg of resolvedLegs) stmtInsEntry.get(txId, leg.acc.id, leg.direction, leg.amount);
    for (const accId of sortedAccIds) stmtUpdBal.run(nextBalances.get(accId), lastEntryByAcc.get(accId), accId);
    db.exec('COMMIT');
    return { status: 'POSTED', txId };
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    throw err;
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — single run; Part 4 timings are hardware-dependent, while all balances, invariant checks, and sharding counts are deterministic):</p>

<div class="out">=== PHAN 1: VONG DOI VI DIEM 1:1 CUONGTHAI.COM (1 DIEM = 1 VND) ===
  Da ghi 5 giao dich (txId: 1, 2, 3, 4, 5)
  - asset:bank_clearing            | ASSET     (DEBIT ) | so du =   500,000 VND
  - liability:user_wallet:cuong    | LIABILITY (CREDIT) | so du =   450,000 VND
  - liability:user_wallet:an       | LIABILITY (CREDIT) | so du =   100,000 VND
  - liability:vat_payable          | LIABILITY (CREDIT) | so du =         0 VND
  - revenue:course_sales           | REVENUE   (CREDIT) | so du =         0 VND
  - expense:promo_grant            | EXPENSE   (DEBIT ) | so du =    50,000 VND

=== PHAN 2: KIEM CHUNG 6 KICH BAN PHA HOAI / LOI NGHIEP VU ===
  [1. Lech 1 VND (DEBIT 100k vs CREDIT 99,999)] -&gt; BI CHAN DUNG: Bat bien bi pha vo: DEBIT (100000) !== CREDIT (99999)
  [2. Chi vuot so du (mua 999k khi vi co 450k)] -&gt; BI CHAN DUNG: Khong du so du tai liability:user_wallet:cuong: hien co 450000, sau giao dich se la -549000
  [3. Thu UPDATE/DELETE truc tiep ledger_entries] -&gt; BI CHAN DUNG: ledger_entries is append-only: UPDATE forbidden
  [4. Truyen so tien am (-50,000)] -&gt; BI CHAN DUNG: amount_minor khong hop le: -50000 (phai la so nguyen &gt; 0)
  [5. Gui trung idempotency_key (topup-ord-1001)] -&gt; REPLAY_IDEMPOTENT
  [6. Hoan tien lan 2 cho cung txId=3] -&gt; BI CHAN DUNG: UNIQUE constraint failed: ledger_transactions.refund_of_tx_id

=== PHAN 3: KIEM TOAN DOI CHIEU (TRIAL BALANCE &amp; PHUONG TRINH KE TOAN) ===
  Total DEBIT = 1,310,000 | Total CREDIT = 1,310,000 | Chenh lech = 0
  Assets + Expenses = 550,000 | Liabilities + Equity + Revenue = 550,000 | Can bang? true
  So tai khoan lech giua account_balances va SUM(ledger_entries): 0

=== PHAN 4: DO TOC DO DOC SO DU SUM() vs O(1) CACHE (50,000 DONG) ===
  So dong cua rieng revenue:course_sales: 25,002 dong (tong bang: 50,012 dong)
  200 lan doc SUM() tu ledger_entries: 847.15 ms (4.236 ms/lan) | so du = 25,000,000 VND
  200 lan doc O(1) tu account_balances: 0.15 ms (0.0008 ms/lan) | so du = 25,000,000 VND
  =&gt; Nhanh hon 5474.3x | Khop 100%? true

=== PHAN 5: PHAN BO TAI SUB-ACCOUNT SHARDING (16 BUCKET, 4,000 GIAO DICH) ===
  1 tai khoan chung (revenue:course_sales):    4,000 luot ghi vao cung 1 dong
  Chia 16 sub-accounts (#00..#15):       phan bo tai deu min=212 / max=270 luot/dong (tai dinh giam 14.8x; thong luong khoa that do tren PG)
  Cong gop tong doanh thu tu 16 sub-accounts: 1,200,000,000 VND (khop 100% goc? true)

[Audit cuoi] Total DEBIT == Total CREDIT? true | Drift = 0</div>

<p>Look closely at Part 1 and Part 3 — they tell a complete financial story automatically: <code>cuongthai.com</code> holds <code>500,000 VND</code> cash in the bank and spent <code>50,000 VND</code> in marketing promos (<code>Assets + Expenses = 550,000 VND</code>), which matches <em>to the single dong</em> the sum of Cuong&apos;s wallet (<code>450,000</code>) + An&apos;s wallet (<code>100,000</code>) = <code>550,000 VND</code>! Meanwhile, Part 4 shows why checkout paths avoid raw <code>SUM()</code>: at just <code>25,002</code> entries for one account, in-process SQLite measured <code>4.236 ms/read</code> for <code>SUM()</code> vs. <code>0.0008 ms/read</code> for <code>account_balances</code> (<code>5,474.3×</code> faster, <code>0</code> drift). <strong>Important caveat:</strong> that huge ratio is amplified because in-process SQLite has zero network latency; over a network to PostgreSQL, each query adds ~<code>0.2–1 ms</code> of RTT so the real wall-clock speedup at 25k rows is on the order of a few dozen times — the fundamental architectural win is <code>O(K)</code> scaling versus <code>O(1)</code> constant time. Similarly, Part 5 demonstrates even hash load distribution (<code>max 270</code> vs. <code>4,000</code> writes/row, rolling up cleanly to <code>1,200,000,000 VND</code>) rather than live row locking — because SQLite <code>BEGIN IMMEDIATE</code> locks the entire database, real lock throughput gains must be benchmarked on PostgreSQL, where <code>~16×</code> is only the theoretical upper bound.</p>

<p><strong>How to migrate existing <code>users.points</code> to the new ledger without downtime:</strong> Never run a giant destructive rewrite. Use the expand-and-contract pattern (covered in full in <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Lesson 12.4</a>): (1) deploy the 4 ledger tables alongside the old <code>users.points</code> column; (2) backfill each user&apos;s current balance via a balanced <strong>Opening Balance</strong> transaction (<code>DEBIT equity:migration_opening</code> / <code>CREDIT liability:user_wallet:{uid}</code>); (3) dual-write new transactions into both systems inside one DB transaction and run a shadow diff checker verifying zero discrepancies for several days; (4) switch reads to <code>account_balances</code>, then stop updating and retire the legacy column.</p>

<h3>6. Attacker&apos;s perspective, &quot;What if…?&quot; scenarios, and real-world lessons</h3>

<p>Every wallet endpoint is a high-value target. Here are the <strong>four classic financial exploits</strong> attackers test first, and how our ledger neutralizes each at the database boundary:</p>
<ol>
  <li><strong>Parallel Race-Condition Double-Spend:</strong> An attacker uses HTTP/2 multiplexing or a script to fire 20 identical <code>POST /wallet/withdraw</code> requests in the same millisecond to spend 100,000 VND five times. <em>Defense:</em> <code>SELECT ... FOR UPDATE</code> on sorted <code>account_balances</code> rows serializes all 20 requests on that wallet; request #1 succeeds, requests #2–#20 see the updated balance and hit the non-negative check cleanly.</li>
  <li><strong>Negative Amount &amp; Self-Transfer Injection:</strong> Attacker sends <code>{"toUserId": "victim", "amount": -50000}</code> or <code>{"toUserId": "attacker", "amount": 50000}</code> (Demo 2 Experiment C!). <em>Defense:</em> DB constraint <code>CHECK (amount_minor &gt; 0)</code> rejects negative amounts regardless of API bugs, and merging net deltas per <code>account_id</code> (plus rejecting <code>from === to</code> at validation) ensures a self-transfer produces net delta <code>0</code> — impossible to mint money.</li>
  <li><strong>Multi-Refund / Over-Refund Exploitation:</strong> Attacker opens two browser tabs or replays a refund webhook to trigger two 330,000 VND refunds for a single 330,000 VND order. <em>Defense:</em> Split <code>refund_of_tx_id</code> (non-unique) and <code>reversal_kind</code> (<code>'FULL'</code> / <code>'PARTIAL'</code>) on <code>ledger_transactions</code> with a partial unique index <code>CREATE UNIQUE INDEX ... ON ledger_transactions (refund_of_tx_id) WHERE reversal_kind = 'FULL'</code> (proven in Demo 3 Part 2 Case #6!). That guarantees a full reversal happens at most once while still supporting multiple partial refunds: for partial refunds (or before posting a full reversal), lock the original transaction row (<code>SELECT id FROM ledger_transactions WHERE id = $orig FOR UPDATE</code>) and verify <code>SUM(prior_refunds) + new_refund &lt;= original_amount</code> inside the same ACID transaction.</li>
  <li><strong>Insider Tampering / Direct SQL Modification:</strong> A compromised admin script or rogue insider runs <code>UPDATE ledger_entries SET amount_minor = 999999999</code> or <code>TRUNCATE ledger_entries</code>. <em>Defense:</em> Run schema migrations under a separate table-owner role (<code>ledger_owner</code>) — because <code>REVOKE</code> is ineffective if the app role owns the table or inherits privileges via another role/<code>PUBLIC</code>, and <code>REVOKE UPDATE, DELETE</code> does not block <code>TRUNCATE</code>. Grant the app role only <code>SELECT, INSERT</code>, attach both <code>BEFORE UPDATE OR DELETE</code> row triggers and <code>BEFORE TRUNCATE</code> statement triggers raising exceptions, keep immutable audit logs (Lesson 8.4), and run automated daily Trial Balance + external bank statement reconciliation (Lesson 8.3) to catch even a <code>1 VND</code> discrepancy.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if the Node.js server crashes right after inserting the DEBIT leg, before inserting the CREDIT leg?</div><div class="lz-nsub">Because both inserts run inside a single ACID database transaction, PostgreSQL automatically rolls back the uncommitted transaction on disconnect — <strong>zero orphan single-leg entries</strong> can ever become visible.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if an operator accidentally grants 500,000 promo points instead of 50,000?</div><div class="lz-nsub">Never <code>UPDATE</code> the original transaction. Post a new <strong>Adjustment / Clawback transaction</strong> of <code>450,000</code> (<code>DEBIT liability:user_wallet:{uid}</code> / <code>CREDIT expense:promo_grant</code>) referencing the original <code>tx_id</code> and incident ticket — if the user already spent some points, route the uncollected shortfall to an explicit <code>asset:receivable_dispute</code> account instead of letting the wallet corrupt silently.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a buggy backfill causes <code>account_balances</code> to drift from <code>ledger_entries</code>?</div><div class="lz-nsub">The scheduled Audit Reconciler checks <code>checkpoint + SUM(entries where id &lt;= last_entry_id) === balance_minor</code>, detects <code>drifts.length &gt; 0</code>, and pages on-call immediately. Because closed checkpoints and <code>ledger_entries</code> are immutable, you pause writes to affected accounts, rebuild exact balances from the latest closing checkpoint + subsequent entries, and restore 100% agreement.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a flash sale pushes 1,200 tx/s into <code>revenue:course_sales</code> and timeouts spike?</div><div class="lz-nsub">First verify no external HTTP call sits inside <code>BEGIN ... COMMIT</code>. Next enable <strong>16–32 sharded sub-accounts</strong> (<code>revenue:course_sales#00..#15</code>) or switch internal sink accounts to asynchronous balance rollup (audited against <code>last_entry_id</code>) so user wallets only lock their own private row.</div></div></div>
</div>

<h4>Verified real-world ledger incident: Synapse / Evolve Bank &amp; Trust (2024)</h4>
<div class="callout danger"><p><strong>When internal sub-ledgers and partner bank records diverge:</strong> In 2024, the bankruptcy of Banking-as-a-Service (BaaS) middleware provider <strong>Synapse Financial Technologies</strong> exposed a severe ledger reconciliation breakdown involving partner banks such as <strong>Evolve Bank &amp; Trust</strong> (documented in U.S. Bankruptcy Court Chapter 11 Trustee reports, May–June 2024; the Federal Reserve Board&apos;s joint enforcement action against Evolve Bank &amp; Trust, June 2024; and the FDIC&apos;s subsequent proposed rulemaking on custodial deposit account recordkeeping, RIN 3064-AG07, September 2024). In that model, partner banks held pooled customer cash in For-Benefit-Of (FBO) accounts while the middleware maintained the sub-ledger tracking which individual user owned which balance. When Synapse collapsed, its internal ledger could not be reconciled against actual bank cash and payment flows, freezing end-user access to funds for months while forensic auditors tried to reconstruct ownership from raw payment logs.</p>
<p><strong>Architectural defenses directly from this incident:</strong> (1) <strong>Automated daily reconciliation against external bank statements</strong> comparing total internal user-wallet liabilities against real custodian cash (Lesson 8.3), escalating any non-zero mismatch immediately; (2) an <strong>immutable append-only double-entry ledger</strong> so every balance can be deterministically reconstructed from raw entries without silent overwrites; and (3) <strong>one clear Source of Truth</strong> with continuous, auditable visibility between the application ledger and the institution holding custody of the cash.</p></div>

<h3>7. How companies do this in production</h3>

<p>At fintechs, e-commerce marketplaces, and SaaS platforms with wallets, ledger changes are treated with the highest engineering rigor:</p>
<ul>
  <li><strong>Joint Design Doc &amp; Chart-of-Accounts ADR with Finance:</strong> Engineers never invent account codes alone. Before writing a single Prisma/SQL migration, backend engineers review the Chart of Accounts (Assets, Liabilities, Revenue, VAT, Promo Expense, Clearing, Refunds) with the finance/accounting team so monthly tax and revenue reports map 1:1 from <code>ledger_entries</code> without fragile Excel hacks.</li>
  <li><strong>Least-Privilege DB Roles &amp; Zero-Trust Immutability:</strong> Migrations run under a separate table-owner role (<code>ledger_owner</code>), while the production application connects with a non-owner role granted only <code>SELECT, INSERT</code> on <code>ledger_transactions</code> and <code>ledger_entries</code> (with <code>PUBLIC</code> privileges revoked), paired with <code>BEFORE UPDATE OR DELETE</code> / <code>BEFORE TRUNCATE</code> triggers and <code>DEFERRABLE INITIALLY DEFERRED</code> single-currency zero-sum triggers at <code>COMMIT</code>.</li>
  <li><strong>Automated Continuous Reconciliation (P1 Alert on 1-unit Drift):</strong> A scheduled job runs periodically (hourly or nightly) verifying two invariants: (a) <code>SUM(DEBIT) === SUM(CREDIT)</code> per currency globally and per transaction, and (b) <code>checkpoint + SUM(entries up to id &lt;= last_entry_id) === account_balances.balance_minor</code> (plus external bank statement reconciliation). Any non-zero drift pages on-call immediately.</li>
  <li><strong>Strict Sandbox Isolation &amp; Non-Destructive Rollbacks:</strong> Ledger migrations are always forward-only (never drop financial tables on rollback), and staging/dev environments use isolated DB credentials and sandbox accounts so test runs can never pollute real balances.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Stage &amp; Target Scale</th>
      <th>Ledger Architecture</th>
      <th>Key Metrics to Watch</th>
      <th>When to Upgrade to Next Stage</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · <code>cuongthai.com</code></strong> (<code>~0.02 tx/s</code>, <code>4 GiB / 5 yr</code>)</td>
      <td>4 tables in existing PostgreSQL on 1 VPS (6 GB RAM) + append-only role/triggers + nightly encrypted backup + daily audit cron.</td>
      <td>Trial balance diff (must be <code>0</code>), balance-cache drift (<code>0</code>), disk headroom.</td>
      <td>When transaction volume grows past ~100M rows or business needs HA multi-AZ failover.</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · LabFlow 50 Universities</strong> (<code>~2 tx/s</code>, <code>~400 GiB / 5 yr</code>)</td>
      <td>Managed PostgreSQL (Primary + HA Standby) + monthly range partitioning on <code>ledger_entries</code> + <code>4–16</code> sub-accounts for hot fee/revenue accounts.</td>
      <td><code>pg_locks</code> wait time on <code>account_balances</code>, <code>p99</code> commit latency (&lt;15 ms), deadlock count (<code>40P01</code>).</td>
      <td>When hot-account write throughput saturates single-primary NVMe IOPS or storage exceeds multi-TB budgets.</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · Mid-to-Large Fintech</strong> (<code>100+ tx/s</code>, <code>~20 TiB / 5 yr</code>)</td>
      <td>Dedicated Ledger Service (PostgreSQL partitioned + closing checkpoints + cold archive on Cloudflare R2, or specialized engines like TigerBeetle) + Transactional Outbox / CDC for analytics.</td>
      <td>Archive checksum verification, partition detach lag, reconciliation SLA with external bank statements.</td>
      <td>Cell-based regional sharding when global regulatory data residency or single-cluster ceiling is reached.</td>
    </tr>
  </tbody>
</table>

<h3>8. What interviewers will ask</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Why can&apos;t we just store a <code>balance FLOAT</code> column in the <code>users</code> table and run <code>UPDATE users SET balance = balance - amount</code>?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Three critical flaws: (1) <code>FLOAT</code> suffers from IEEE 754 binary rounding drift (<code>0.1 + 0.2 !== 0.3</code>) — money must use exact integers in minor units (<code>BIGINT</code>); (2) overwriting a single <code>balance</code> column destroys the audit trail so you cannot explain discrepancies, trace refunds, or prove where money came from; and (3) without double-entry pairing (<code>SUM(DEBIT) = SUM(CREDIT)</code>) and strict constraints, bugs like lost updates, negative amounts, or self-transfers can silently mint or vanish money.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;What if we keep <code>balance BIGINT</code> and add a <code>transactions</code> log table with 1 row per user action?&quot; → A single-entry log still cannot self-verify conservation across accounts (for example, separating cash deposits from marketing promo expense or VAT liability); double-entry guarantees every credit has an exact matching debit so global drift is caught immediately.</li>
      <li><em>Common mistake:</em> Saying &quot;just use <code>DECIMAL</code> and <code>UPDATE balance</code> inside a transaction&quot; — that solves float drift and lost update, but still fails auditability, accounting classification, and conservation checks.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 yr] &quot;In a 1:1 wallet on <code>cuongthai.com</code>, why is a user&apos;s wallet classified as a <code>LIABILITY</code> instead of an <code>ASSET</code>, and how do you handle a refund?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Accounting is always recorded from the <strong>platform&apos;s perspective</strong>. Cash sitting in <code>cuongthai.com</code>&apos;s bank account is an <strong>Asset</strong>, while points inside Cuong&apos;s wallet represent money <code>cuongthai.com</code> is holding on Cuong&apos;s behalf and still owes him — so it is a <strong>Liability</strong> (Credit-normal). When Cuong deposits 500k VND, we <code>DEBIT asset:bank_clearing 500k</code> and <code>CREDIT liability:user_wallet:cuong 500k</code>. For a refund, we <strong>never <code>UPDATE</code> or <code>DELETE</code></strong> the original purchase entries; instead we post a brand-new <strong>Reversal transaction</strong> flipping every leg, linked via <code>refund_of_tx_id</code> + <code>reversal_kind = 'FULL'</code> with a partial unique index <code>WHERE reversal_kind = 'FULL'</code> so history stays intact, double full-refunds are blocked, and partial refunds remain supported.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;What if the original purchase split 330k into 300k net revenue + 30k (10%) VAT — how does the reversal handle that?&quot; → The reversal flips all three legs (<code>DEBIT revenue 300k</code>, <code>DEBIT vat_payable 30k</code>, <code>CREDIT user_wallet 330k</code>), cleanly undoing both revenue and tax liability in one balanced transaction.</li>
      <li><em>Common mistake:</em> Calling user wallets &quot;Assets&quot; or &quot;Revenue&quot; on deposit, or suggesting deleting the purchase rows during a refund.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 yr] &quot;If we never mutate balances independently of entries, won&apos;t running <code>SELECT SUM()</code> on millions of rows kill checkout latency? How do you read balances in <code>O(1)</code> safely?&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> Yes — running <code>SUM()</code> scales as <code>O(K)</code> with an account&apos;s history (in our in-process SQLite benchmark, even <code>25,002</code> entries for one account already took ~4.2 ms vs. sub-microsecond PK lookup; note that over a network to PostgreSQL each query adds ~0.2–1 ms RTT so the real wall-clock ratio at 25k rows is tens of times rather than thousands, but <code>O(K)</code> still degrades linearly at millions of rows). In production, <code>ledger_entries</code> remains the immutable source of truth while a synchronized <code>account_balances</code> table stores the running balance updated <strong>inside the exact same ACID transaction</strong>. Checkout locks touched rows in ascending <code>account_id</code> order (<code>ORDER BY account_id FOR UPDATE</code> to prevent deadlocks), checks <code>next_balance &gt;= 0</code> for user wallets, appends entries, and updates <code>account_balances</code> atomically. A background reconciliation job continuously verifies <code>checkpoint + SUM(entries where id &lt;= last_entry_id) === account_balances.balance_minor</code>.</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;What happens when we archive 4-year-old partitions of <code>ledger_entries</code> to Cloudflare R2 — how can we still run the reconciliation check?&quot; → Before detaching a closed monthly partition, write an immutable <strong>monthly closing checkpoint</strong> row per account; reconciliation then verifies <code>checkpoint + SUM(hot entries with checkpoint_entry_id &lt; id &lt;= last_entry_id) === account_balances.balance_minor</code>.</li>
      <li><em>Common mistake:</em> Updating <code>account_balances</code> in a separate async worker for user wallets (allows overdraft race conditions!) or forgetting to sort <code>account_id</code>s before <code>FOR UPDATE</code> (causes deadlocks on concurrent A↔B transfers).</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ yr] &quot;During a flash sale of 1,200 tx/s, 65% of payments credit our single <code>revenue:course_sales</code> account and checkout starts timing out. Diagnose the bottleneck and design the fix.&quot;</strong>
    <ul>
      <li><em>Sample answer:</em> That is classic <strong>Hot Account Row-Lock Contention</strong>: <code>780 tx/s</code> are serializing on the single <code>revenue:course_sales</code> row in <code>account_balances</code>. Even with a fast <code>2.5 ms</code> DB transaction, one row maxes out at <code>1000 / 2.5 = 400 tx/s</code> (and if any external HTTP call crept into the transaction, it collapses to ~12 tx/s). Three layered fixes: (1) immediately verify zero external network I/O runs inside <code>BEGIN ... COMMIT</code>; (2) <strong>Shard the hot account into <code>16–32</code> sub-accounts</strong> (<code>revenue:course_sales#00..#15</code> selected by <code>hash(tx_key) % N</code>), raising the theoretical row-lock ceiling by up to <code>N×</code> (real throughput gain is benchmarked on PostgreSQL under WAL/IOPS limits) while summing all buckets for reporting; and (3) since internal revenue/clearing accounts never require an overdraft check, optionally skip synchronous <code>account_balances</code> row locking for them altogether and roll up their balances asynchronously in micro-batches (advancing a safe <code>last_entry_id</code> watermark below open write transactions — or re-scanning with a safe lag — so out-of-order sequence commits are never skipped).</li>
      <li><em>&quot;Why&quot; follow-up:</em> &quot;Does sub-account sharding break double-entry Trial Balance or auditability?&quot; → Not at all: every sub-account is a legitimate <code>REVENUE</code> account in the Chart of Accounts, every transaction still satisfies <code>SUM(DEBIT) === SUM(CREDIT)</code>, and total revenue is simply the exact sum of the parent group&apos;s sub-accounts.</li>
      <li><em>Common mistake:</em> Suggesting adding more database read replicas (doesn&apos;t help single-row write locks!) or dropping ACID transactions in favor of eventual consistency on user wallets (opens double-spend holes).</li>
    </ul>
  </li>
</ol>

<h3>9. Run all 3 demos step by step on your machine</h3>

<p>Prerequisites: <strong>Node.js 22.13+</strong> (<code>node:sqlite</code> runs without flags starting in Node 22.13 / 23.4; if you are on Node 22.5–22.12, add <code>--experimental-sqlite</code>; the authoring machine runs Node v26.8.1). All 3 scripts use only built-in Node.js modules — no external installs, no Docker, and no open network ports required. From the workspace root, run:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Sizing sheet: 5-year ledger growth, Hot Account lock ceiling &amp; PG vs Cloudflare R2 tiering cost</span>
node chay/sysd-8-1-so-cai/01-uoc-luong-so-cai-va-chi-phi.mjs

<span class="tok-comment"># 2. Live proof of 4 naive-wallet disasters: IEEE 754 float drift, lost update, self-transfer, negative amount</span>
node chay/sysd-8-1-so-cai/02-loi-update-balance-va-float.mjs

<span class="tok-comment"># 3. Full 1:1 points wallet for cuongthai.com on node:sqlite: 4 tables, append-only triggers, audit &amp; 16-bucket sharding</span>
node chay/sysd-8-1-so-cai/03-so-cai-vi-diem-cuongthai.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Push the sizing sheet to a 300 tx/s fintech with a 3,000 tx/s flash-sale spike:</strong> Run <code>FINTECH_TPS=300 HOT_MONTHS=6 TARGET_PEAK_TPS=3000 node chay/sysd-8-1-so-cai/01-uoc-luong-so-cai-va-chi-phi.mjs</code>. Verify that 5-year PG storage hits <strong><code>59,950.4 GiB</code></strong> (<code>$14,987.61/month</code> all-hot) while keeping <code>6 months</code> hot + <code>54 months</code> on R2 cuts cost by <strong><code>88.8%</code></strong> to <code>$1,676.81/month</code> — and even an ultra-fast <code>0.8 ms</code> row lock now saturates at <code>1,950 tx/s</code> on a hot account, requiring at least <strong><code>4</code> sub-accounts</strong> (or <code>8</code> sub-accounts at <code>2.5 ms</code>).</li>
  <li><strong>Magnify IEEE 754 drift and bill-splitting loss:</strong> Run <code>NUM_FLOAT_OPS=100000 SPLIT_TOTAL_VND=250000 SPLIT_PEOPLE=7 node chay/sysd-8-1-so-cai/02-loi-update-balance-va-float.mjs</code>. Observe float sum drifting to <code>10000.0000000188</code> while <code>BigInt</code> stays at drift <code>0</code>, and naive division evaporating <strong><code>2 VND</code></strong> (<code>35,714 × 7 = 249,998</code>) versus exact penny allocation <code>[35715, 35715, 35714, 35714, 35714, 35714, 35714]</code> totaling <code>250,000</code>.</li>
  <li><strong>Double the SQLite benchmark to 100,000 entries and 32 hot-account buckets:</strong> Run <code>BENCH_ENTRIES=100000 SHARD_BUCKETS=32 SHARD_TX_COUNT=8000 node chay/sysd-8-1-so-cai/03-so-cai-vi-diem-cuongthai.mjs</code>. Confirm that <code>account_balances</code> still matches <code>SUM(ledger_entries)</code> 100% (<code>50,000,000 VND</code>, <code>Drift = 0</code>) while <code>SUM()</code> over <code>50,002</code> rows of <code>revenue:course_sales</code> doubles (total for 200 reads: ~<code>1,762 ms</code> (<code>≈8.8 ms/read</code>) vs. ~<code>0.14 ms</code> (<code>≈0.0007 ms/read</code>) for <code>O(1)</code> PK lookup in-process — illustrating <code>O(K)</code> vs. <code>O(1)</code>; remember network RTT shrinks the raw ratio on PostgreSQL), and <code>32</code> sub-accounts distribute load evenly across buckets (<code>max 291</code> vs. <code>8,000</code> writes/bucket, <code>27.5×</code> lower per-bucket peak load) with exact rollup total <code>2,400,000,000 VND</code>.</li>
  <li><strong>Self-check design question (answer before reading the reference below):</strong> Suppose <code>cuongthai.com</code> adds an <em>affiliate referral bonus</em>: when An buys a <code>440,000 VND</code> course (<code>400,000</code> net revenue + <code>10%</code> VAT = <code>40,000</code>) using Cuong&apos;s referral link, Cuong earns a <code>20%</code> commission on net revenue (<code>20% × 400,000 = 80,000</code> points) into his wallet. Write down the exact <code>DEBIT</code> and <code>CREDIT</code> legs for this transaction (or two linked transactions), verify <code>SUM(DEBIT) === SUM(CREDIT)</code>, and state what happens if An requests a full refund 3 days later.</li>
</ol>
<p><strong>Self-check (Item 4 — reference answer):</strong> Keep purchase and commission cleanly accountable across 5 legs (or two atomic linked transactions sharing the order reference): <strong>Purchase legs:</strong> <code>DEBIT liability:user_wallet:an 440,000</code> · <code>CREDIT revenue:course_sales 400,000</code> · <code>CREDIT liability:vat_payable 40,000</code>; <strong>Affiliate commission legs:</strong> <code>DEBIT expense:affiliate_commission 80,000</code> · <code>CREDIT liability:user_wallet:cuong 80,000</code> (or better: credit <code>liability:affiliate_pending:cuong</code> during the 7-day refund window, then release to Cuong&apos;s spendable wallet after the refund window expires!). Check sum: <code>DEBIT = 440,000 + 80,000 = 520,000 === CREDIT = 400,000 + 40,000 + 80,000 = 520,000</code>. If An refunds within 3 days, post a <strong>Reversal transaction</strong> flipping both the purchase legs and the pending commission legs — because the commission was held in <code>affiliate_pending</code>, Cuong cannot withdraw it before the refund window closes.</p>
<p><strong>Done when:</strong> All 3 scripts exit with code <code>0</code> under both default and override variables, Demo 3 prints <code>BI CHAN DUNG</code> for all invalid/tamper cases, <code>Total DEBIT == Total CREDIT? true | Drift = 0</code>, and <code>khop 100% goc? true</code>, and your Item 4 journal entries balance to the exact dong.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Double-Entry Ledger</span><span class="v">An accounting data model where every transaction records at least two balanced entries (<code>SUM(DEBIT) === SUM(CREDIT)</code> per currency), enforcing mathematical conservation of money across the entire system.</span></div>
  <div class="kv"><span class="k">Append-Only Immutability</span><span class="v">Entries in <code>ledger_entries</code> are never updated, deleted, or truncated; mistakes and refunds are recorded as new offsetting adjustment or reversal transactions to preserve a complete audit trail.</span></div>
  <div class="kv"><span class="k">Chart of Accounts</span><span class="v">The structured directory of all ledger accounts classified into five types (<code>ASSET</code>, <code>LIABILITY</code>, <code>EQUITY</code>, <code>REVENUE</code>, <code>EXPENSE</code>), defining each account&apos;s normal side and overdraft rules.</span></div>
  <div class="kv"><span class="k">Minor Units (<code>BIGINT</code>)</span><span class="v">Storing currency values as exact integers in the smallest indivisible unit defined by ISO 4217 (e.g., 1 VND or 1 US cent) to completely eliminate IEEE 754 floating-point rounding drift.</span></div>
  <div class="kv"><span class="k">Trial Balance</span><span class="v">A global verification summing all Debits vs. all Credits per currency across the ledger; catches total-sum imbalances immediately, though it does not detect balanced mispostings to the wrong account.</span></div>
  <div class="kv"><span class="k">Synchronized Balance Cache</span><span class="v">A derived projection table (<code>account_balances</code>) updated atomically in the same ACID transaction as <code>ledger_entries</code>, providing <code>O(1)</code> reads and row-locked overdraft checks while remaining 100% rebuildable from closing checkpoints + subsequent entries.</span></div>
  <div class="kv"><span class="k">Reversal Transaction</span><span class="v">A new balanced transaction that flips the <code>DEBIT</code>/<code>CREDIT</code> legs of an earlier transaction (linked via <code>refund_of_tx_id</code> + <code>reversal_kind</code>, with a partial unique index <code>WHERE reversal_kind = 'FULL'</code> to block double full-refunds while supporting partial refunds) without mutating history.</span></div>
  <div class="kv"><span class="k">Hot Account Sub-account Sharding</span><span class="v">Splitting a high-contention system account (like <code>revenue:course_sales</code>) into <code>N</code> identical child accounts (<code>#00..#15</code>) to spread write load evenly and raise the theoretical row-lock ceiling by up to <code>N×</code> while summing all buckets for reporting.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Never manage real money or 1:1 points with a mutable <code>balance</code> column and <code>FLOAT</code>:</strong> Demo 2 proved that naive <code>UPDATE</code> + float code drifts on <code>0.1 + 0.2</code>, drops money during splits, allows concurrent lost updates to overdraw wallets, lets self-transfers mint money out of thin air, and erases all audit history.</li>
  <li><strong>Enforce single-currency double-entry conservation at the database boundary:</strong> Record every financial event with <code>&gt;= 2</code> immutable entries in one currency using <code>DEBIT</code>/<code>CREDIT</code> and positive integer minor units (<code>BIGINT CHECK (amount_minor &gt; 0)</code>) such that <code>SUM(DEBIT) === SUM(CREDIT)</code> per currency and <code>Assets + Expenses === Liabilities + Equity + Revenue</code>.</li>
  <li><strong>Think from the company&apos;s perspective on <code>cuongthai.com</code>:</strong> Bank cash is an <code>ASSET</code> (Debit-normal), a learner&apos;s 1:1 wallet is a <code>LIABILITY</code> (Credit-normal, <code>allow_negative = FALSE</code>), course purchases split into <code>REVENUE</code> + <code>LIABILITY (VAT)</code>, promos hit <code>EXPENSE</code>, and refunds post a <strong>Reversal transaction</strong> (<code>refund_of_tx_id</code> + <code>reversal_kind</code>) rather than running <code>UPDATE</code>/<code>DELETE</code>.</li>
  <li><strong>Keep <code>ledger_entries</code> as the Source of Truth, and serve <code>O(1)</code> reads from <code>account_balances</code>:</strong> Updating a derived balance cache inside the same ACID transaction (with sorted <code>ORDER BY account_id FOR UPDATE</code> locks) turns <code>O(K)</code> scans into <code>O(1)</code> lookups (Demo 3 measured <code>~4.2 ms</code> vs. sub-microsecond in-process at <code>25,002</code> entries/account with <code>0</code> drift; on PostgreSQL over a network, RTT shrinks the raw ratio to tens of times, while <code>O(K)</code> still diverges linearly at scale).</li>
  <li><strong>Respect Hot Account lock physics:</strong> Never run external HTTP calls inside a ledger transaction (an <code>80 ms</code> call collapses throughput to <code>12.5 tx/s</code>); during spikes, shard hot system accounts into <code>4–32</code> sub-accounts to distribute per-row load (theoretical ceiling up to <code>N×</code>; benchmark real throughput on PostgreSQL) or roll up non-overdraft sink accounts asynchronously using a safe <code>last_entry_id</code> watermark.</li>
  <li><strong>Right-size infrastructure with numbers first:</strong> <code>cuongthai.com</code>&apos;s 1:1 wallet fits in <code>4.0 GiB</code> over 5 years on its existing single PostgreSQL VPS, while a <code>100 tx/s</code> fintech (~<code>19.5 TiB</code>) saves <strong><code>78.9%</code></strong> on storage (<code>$4,995.87 → $1,051.93/month</code>) by partitioning monthly and archiving closed periods with closing checkpoints to Cloudflare R2.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Authoritative reference on row-level <code>FOR UPDATE</code> locks, lock wait queues, and preventing deadlocks when locking multiple ledger accounts.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Constraints, Triggers &amp; Partitioning</span><span class="lc-sub">Official manual covering <code>CHECK</code> constraints, <code>DEFERRABLE INITIALLY DEFERRED</code> constraint triggers for zero-sum commit validation, and monthly range partitioning.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">How production payment APIs combine idempotency keys with ACID database transactions so network retries never post duplicate money movements.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation — node:sqlite &amp; BigInt</span><span class="lc-sub">Reference for Node&apos;s built-in <code>DatabaseSync</code> SQLite module used in Demos 2–3 and safe integer handling beyond <code>Number.MAX_SAFE_INTEGER</code>.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1 · Case study: thanh toán và ví</span>
<h2>Tiền không được phép ghi đè: thiết kế sổ cái bút toán kép cho hệ thống thanh toán và ví</h2>
<p class="lead">Qua Chương 4–7, bạn đã thiết kế những hệ thống mà rơi một lượt đếm click trong cache hay mất một tín hiệu &quot;đang gõ…&quot; là hoàn toàn chấp nhận được. Sang <strong>Chương 8 (Thanh toán và ví)</strong>, luật chơi đổi hẳn: <strong>tiền tuyệt đối không được mất, không được tự sinh ra từ hư vô, và không được tiêu hai lần.</strong> Trong bài này, bạn sẽ chứng minh bằng mã chạy thật vì sao một cột <code>users.balance</code> dùng <code>UPDATE</code> âm thầm làm trôi và nhân đôi tiền; ước lượng tăng trưởng sổ cái 5 năm, trần khoá dòng trên tài khoản nóng (Hot Account) và chi phí lưu trữ bằng con số; nắm gọn <strong>sổ cái bút toán kép (double-entry ledger)</strong> hơn 500 năm tuổi chuyển thành schema PostgreSQL chuẩn production; và tự tay dựng lại <strong>Ví điểm 1:1 của <code>cuongthai.com</code> (1 điểm = 1 VND)</strong> trên <code>node:sqlite</code> với trigger bất biến, bộ nhớ đệm số dư lệch 0, hoàn tiền bằng bút toán đảo và chia nhỏ tài khoản nóng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL — 11.1 Giao dịch: được tất cả, hoặc không gì cả</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — 11.4 Khoá dòng, lost update và deadlock</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">Operating Systems for Developers — 5.4 Chính các lỗi đó trong code backend</a>: tính nguyên tử ACID, cách hai phiên ghi đè nhau gây mất cập nhật (lost update), cách <code>SELECT ... FOR UPDATE</code> và sắp thứ tự <code>ORDER BY id</code> chặn xung đột và deadlock, cùng cơ chế idempotency key cơ bản trên một bảng. Bài này <strong>không</strong> lặp lại các ví dụ SQL <code>accounts</code>/<code>seats</code> đó — thay vào đó, ta đi thẳng vào <strong>kiến trúc dữ liệu tài chính</strong>: bất biến kế toán bút toán kép, sổ cái chỉ ghi thêm bất biến (append-only), đơn vị tiền nguyên nhỏ nhất (minor units), đánh đổi giữa <code>SUM()</code> và bảng đệm số dư, toán học nút thắt Hot Account và thiết kế lại trọn vẹn một ví điểm 1:1 thật.</p></div>

<p>Bài này đặt nền móng dữ liệu cho toàn bộ Chương 8. Ngay sau đây, <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a> sẽ đi vào máy trạng thái thanh toán và cổng bên ngoài (webhook VNPay/MoMo/Stripe đến trước redirect), <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a> xử lý idempotency đầu-cuối và đối soát hằng ngày với sao kê ngân hàng, <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Bài 8.4</a> thiết kế nhật ký kiểm toán, hạn mức ngày và móc chống gian lận, rồi <a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">Bài 8.5</a> ghép toàn chương vào bài lab thực hành. Chi tiết tích hợp từng cổng thanh toán và các góc khuất làm tròn tiền tệ sẽ còn được học kỹ hơn ở khoá <a href="/courses/online-payments">Thanh toán trực tuyến (Online Payments)</a> (như <a href="/courses/online-payments/learn?lessonSlug=pay-1-4-tien-te">Bài 1.4</a> và <a href="/courses/online-payments/learn?lessonSlug=pay-6-1-so-cai">Bài 6.1</a>).</p>

<h3>1. Vì sao một cột <code>balance</code> đơn độc phá sản khi chạm tiền thật: liên tưởng đời thường và bốn thảm hoạ đo được</h3>

<p>Khi một lập trình viên lần đầu làm ví tiền hay ví điểm — dù là đồ án nhóm SWP391 hay dự án cá nhân — phản xạ tự nhiên gần như luôn là thêm một cột <code>points</code> (hoặc <code>balance</code>) vào bảng <code>users</code> rồi chạy <code>UPDATE users SET points = points - 50000 WHERE id = ?</code>. Trên localhost với một mình bạn bấm thử, mọi thứ chạy mượt. Tới lúc có người dùng thật, hoàn tiền, tặng voucher khuyến mãi hoặc kẻ xấu rình mò, thiết kế đó gãy theo đúng bốn cách chết người.</p>

<p><strong>Ba liên tưởng đời thường để nắm bản chất sổ cái tài chính ngay lập tức:</strong></p>
<ul>
  <li><strong>Sổ cái chỉ ghi thêm (append-only ledger) = Cuốn sổ nợ ghi bằng bút bi mực không tẩy xoá (tuyệt đối không dùng bút xoá):</strong> Cô chủ tiệm tạp hoá không bao giờ lấy bút xoá tẩy con số tổng nợ hôm qua rồi viết đè số mới lên. Nếu hôm qua lỡ ghi nhầm 500.000đ thay vì 50.000đ, cô ghi <em>một dòng điều chỉnh mới</em> ngay bên dưới trừ lại 450.000đ. Cuối tháng đối chiếu, cả hai bên đều nhìn thấy rõ sai ở đâu và ai đã sửa.</li>
  <li><strong>Bút toán kép (double-entry bookkeeping) = Định luật bảo toàn năng lượng (mỗi đồng rời túi A bắt buộc phải chui vào túi B):</strong> Tiền không bao giờ tự sinh ra từ không khí. Nếu 500.000đ xuất hiện trong ví của Cường, nó bắt buộc phải chảy <em>từ</em> một nguồn cụ thể (tài khoản ngân hàng vừa nhận tiền chuyển khoản, hoặc quỹ chi phí khuyến mãi của công ty). Chỉ ghi mỗi một vế &quot;+500.000 cho Cường&quot; sẽ phá vỡ định luật bảo toàn — bạn không bao giờ chứng minh được 500.000đ đó là tiền khách nạp thật, tiền khuyến mãi hay do bug code.</li>
  <li><strong>Tờ sao kê ngân hàng = Số dư được cộng dồn từ các dòng lịch sử bất biến:</strong> Mở app ngân hàng lên, bạn không bao giờ thấy dòng nào ghi &quot;Dòng số 12 đã bị sửa hôm qua&quot;. Bạn chỉ thấy các dòng cộng/trừ nối đuôi nhau theo thời gian, và số dư hiện tại chính là tổng cộng dồn chính xác của mọi dòng từ ngày mở tài khoản.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cửa biên &amp; Cổng Idempotency</span><span class="lz-v">Kiểm tra xác thực, chặn số tiền sai định dạng hoặc âm ngay ngoài cửa, và ép <code>Idempotency-Key</code> (khoá luỹ đẳng) để mạng di động gửi lại hay khách bấm đúp không bao giờ chuyển tiền hai lần (học sâu ở Bài 8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Bộ điều phối Thanh toán &amp; Ví (Orchestrator)</span><span class="lz-v">Dịch hành động nghiệp vụ (Nạp tiền, Mua khoá học, Tặng điểm, Hoàn tiền, Chuyển điểm) thành các lệnh ghi bút toán cân bằng nhiều dòng và gọi cổng thanh toán bên ngoài <strong>nằm ngoài</strong> khoá giao dịch CSDL (Bài 8.2).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Lõi Sổ cái Bút toán kép (Trọng tâm bài này)</span><span class="lz-v">Ép ba bất biến toán học trong cùng một giao dịch ACID: <code>SUM(DEBIT) === SUM(CREDIT)</code>, <code>amount_minor &gt; 0</code> (số nguyên chính xác), và chặn số dư âm cho ví người dùng bằng khoá dòng có thứ tự + bảng đệm <code>account_balances</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Kho lưu trữ Bất biến &amp; Đối soát</span><span class="lz-v">Các bảng PostgreSQL thuộc sở hữu role migration riêng (role ứng dụng chỉ được <code>GRANT SELECT, INSERT</code>, thu hồi quyền <code>PUBLIC</code>) + trigger <code>BEFORE UPDATE OR DELETE</code> theo dòng và <code>BEFORE TRUNCATE</code> theo lệnh, phân vùng theo tháng lưu lạnh sang Cloudflare R2 kèm mốc chốt kỳ, và job kiểm toán tự động kiểm Bảng cân đối thử &amp; độ lệch theo <code>last_entry_id</code> hằng ngày.</span></div>
</div>

<p>Trước khi thiết kế schema đúng, hãy đo tận mắt cả bốn thảm hoạ của thiết kế cột <code>balance</code> + <code>UPDATE</code> + <code>FLOAT</code> trong Demo 2 (<code>chay/sysd-8-1-so-cai/02-loi-update-balance-va-float.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-8-1-so-cai/02-loi-update-balance-va-float.mjs (trich: troi IEEE 754, lost update, self-transfer &amp; so tien am)</span>
let floatSum = 0;
let minorSum = 0n; <span class="tok-comment">// don vi nguyen nho nhat: cent (1 USD = 100 cents)</span>
for (let i = 0; i &lt; NUM_FLOAT_OPS; i++) {
  floatSum += 0.1;
  minorSum += 10n;
}

<span class="tok-comment">// Chuyen tien ngay tho kieu doc-roi-ghi, thieu chan amount &gt; 0 va thieu chan tu chuyen cho chinh minh</span>
function naiveTransfer(fromUser, toUser, amount) {
  const fromBal = getBal.get(fromUser).balance;
  const toBal = getBal.get(toUser).balance;
  if (fromBal &lt; amount) throw new Error('Khong du tien');
  setBal.run(fromBal - amount, fromUser);
  setBal.run(toBal + amount, toUser);
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian tuỳ phần cứng còn toàn bộ sai số toán học và lỗi logic đều tái hiện 100% như nhau):</p>

<div class="out">=== THI NGHIEM A: TROI TIEN DAU PHAY DONG (IEEE 754) vs SO NGUYEN DON VI NHO NHAT ===
  0.1 + 0.2 trong JavaScript = 0.30000000000000004 | === 0.3? false
  Cong $0.10 x 10,000 lan: Float = 1000.0000000002 (lech 1.5882e-10) | BigInt cents = 100000 ($1000, lech 0)
  Chia 100,000 VND cho 3 nguoi: Lam tron tho = 33333 x 3 = 99999 (BOC HOI 1 VND!)
  Chia bao toan so du (penny allocation): [33334, 33333, 33333] -&gt; tong = 100000 (lech 0 VND)

=== THI NGHIEM B: LOST UPDATE KHI HAI REQUEST RUT TIEN XEN KE QUA AWAIT ===
  Req-1: THANH CONG (doc 100000, tru 60000, ghi 40000)
  Req-2: THANH CONG (doc 100000, tru 60000, ghi 40000)
  =&gt; So du cuoi trong DB: 40,000 VND (KHACH RUT DUOC 120,000 VND TU VI 100,000 VND, VA DB VAN CON 40,000 VND!)

=== THI NGHIEM C: LO HONG SELF-TRANSFER &amp; NEGATIVE AMOUNT TREN BANG NGAY THO ===
  [Self-Transfer hack] cuong -&gt; cuong (50,000): truoc = 100,000 -&gt; sau = 150,000 (+50,000 VND sinh ra tu hu vo!)
  [Negative-Amount hack] cuong -&gt; an (-40,000): cuong 150,000 -&gt; 190,000 | an 50,000 -&gt; 10,000 (hut tien cua An!)

=== THI NGHIEM D: MAT SACH DAU VET KIEM TOAN ===
  Toan bo du lieu con lai trong bang naive_wallets:
    user_id=an     | balance=10,000 VND
    user_id=cuong  | balance=190,000 VND
  =&gt; Tong tien he thong ban dau la 150,000 VND, gio thanh 200,000 VND (+50,000 VND lech!) va KHONG CO MOT DONG LICH SU NAO de biet sai o dau.</div>

<p>Hãy đọc kỹ Thí nghiệm C và D — ngay cả nhiều lập trình viên đã đi làm cũng bỏ sót <strong>lỗi Self-Transfer (tự chuyển tiền cho chính mình)</strong>! Vì hàm <code>naiveTransfer('cuong', 'cuong', 50000)</code> đọc cả hai số dư trước rồi mới cập nhật (<code>fromBal = 100000</code>, <code>toBal = 100000</code>), lệnh <code>UPDATE</code> thứ nhất ghi <code>50.000</code>, còn lệnh <code>UPDATE</code> thứ hai lập tức ghi đè thành <code>100.000 + 50.000 = 150.000</code> — tự in ra 50.000 VND từ hư vô! Và tới Thí nghiệm D, tổng tiền toàn hệ thống phình từ <code>150.000</code> lên <code>200.000</code> VND mà <strong>không còn một mẩu lịch sử nào</strong> để truy vết xem 50.000đ kia sinh ra lúc mấy giờ.</p>

<div class="note-ct"><p><strong>Liên hệ dự án thật (<code>cuongthai.com</code>):</strong> Trên <code>cuongthai.com</code> (chạy Next.js + Express + PostgreSQL/Prisma + Redis trên một <strong>VPS 6 GB RAM</strong>), cổng AI đã có cơ chế ghi nhật ký trần tiền theo ngày — và tài liệu vận hành nội bộ ghi rất rõ: chi phí AI ghi sổ chỉ là <em>ước lượng</em> để bắt bất thường. Ngược lại, <strong>Ví điểm 1:1 (1 điểm = 1 VND)</strong> là bài toán hoàn toàn khác: mỗi 1 điểm là 1 VND công ty đang giữ hộ người học, sai 1 đồng cũng không được phép. Đồng thời hãy nhớ sự cố thật ngày <strong>10/10/2026</strong> của <code>cuongthai.com</code> khi chạy test/dev ở máy cá nhân chạm vào kho R2 production (để lại 98 tệp rác phải dọn tay) và gửi email báo cáo thật ra ngoài — với sổ cái tiền thật, việc tách tuyệt đối hộp cát dev/test khỏi CSDL production và siết quyền role DB là bắt buộc ngay từ ngày đầu.</p></div>

<h3>2. Con số trước: tăng trưởng sổ cái 5 năm, trần khoá dòng Hot Account và chi phí lưu trữ phân tầng</h3>

<p>Trước khi gõ một dòng SQL nào, hãy tính bằng con số. Sổ cái bút toán kép ghi <strong>2 đến 4 dòng cho mỗi giao dịch</strong> (và không bao giờ xoá hay ghi đè), nên hai câu hỏi sẽ quyết định toàn bộ kiến trúc: <em>bảng <code>ledger_entries</code> phình bao nhiêu trong 5 năm</em>, và <em>một tài khoản nóng chịu được tối đa bao nhiêu giao dịch/giây dưới khoá dòng?</em> Demo 1 (<code>chay/sysd-8-1-so-cai/01-uoc-luong-so-cai-va-chi-phi.mjs</code>) mô hình hoá ba quy mô — <code>cuongthai.com</code>, <code>LabFlow 50 trường</code> và một ví fintech tầm trung — mọi giả định đều ghi đè được qua biến môi trường:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-8-1-so-cai/01-uoc-luong-so-cai-va-chi-phi.mjs (trich: uoc luong dung luong &amp; tran khoa dong Hot Account)</span>
const YEARS = Number(process.env.YEARS ?? 5);
const LEGS_PER_TX = Number(process.env.LEGS_PER_TX ?? 2.4); <span class="tok-comment">// TB 2 dong (nap/chuyen) den 3-4 dong (mua co VAT/phi)</span>
const ROW_BYTES = Number(process.env.ROW_BYTES ?? 180);     <span class="tok-comment">// 1 dong ledger_entries (tuple header + cot + padding)</span>
const INDEX_BYTES = Number(process.env.INDEX_BYTES ?? 140); <span class="tok-comment">// PK + (tx_id) + (account_id, id) B-tree index</span>
const HOT_ACCOUNT_PCT = Number(process.env.HOT_ACCOUNT_PCT ?? 65);
const TARGET_PEAK_TPS = Number(process.env.TARGET_PEAK_TPS ?? 1200);

const hotPeakTps = (TARGET_PEAK_TPS * HOT_ACCOUNT_PCT) / 100;
<span class="tok-comment">// Tran thong luong tuan tu tren 1 dong bi khoa: maxSingle = 1000 / lock_hold_ms</span>
const maxSingle = 1000 / sc.holdMs;
const buckets = Math.max(1, Math.ceil((hotPeakTps * 1.5) / maxSingle));</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — toàn bộ đơn giá và kích thước dòng trong Phần A–C là giả định mô hình hoá công khai):</p>

<div class="out">=== PHAN A: TANG TRUONG SO CAI BUT TOAN KEP TRONG 5 NAM ===
Gia dinh: 2.4 dong but toan/giao dich | 180 B du lieu + 140 B index/dong | 240 B/giao dich | he so du phong 1.35x
Quy mo he thong             | TB tx/s | Tong giao dich | Tong dong entries | Dung luong PG (GiB) | Kien truc phu hop
----------------------------+---------+----------------+-------------------+---------------------+------------------------------------------
cuongthai.com (vi diem 1:1) |    0.02 |      3,153,600 |         7,568,640 |                 4.0 | 1 PG tren VPS 6 GB RAM + backup hang ngay
LabFlow 50 truong (phi lab) |    2.00 |    315,360,000 |       756,864,000 |               399.7 | Managed PG + Partition theo thang
Vi / Fintech tam trung      |  100.00 | 15,768,000,000 |    37,843,200,000 |            19,983.5 | PG Partition + Sub-account + Archive R2

=== PHAN B: NUT THAT KHOA DONG TREN HOT ACCOUNT (vd: revenue:course_sales) ===
Gia dinh: dinh flash-sale 1,200 tx/s | 65% giao dich cham 1 tai khoan nong =&gt; 780 tx/s vao cung 1 dong
Thoi gian giu khoa dong     | Max TPS (1 tai khoan) | Co nghen o dinh? | So sub-account toi thieu (an toan 1.5x)
----------------------------+-----------------------+------------------+----------------------------------------
0.8 ms (DB thuan, NVMe)     |               1,250.0 | KHONG            | 1 (khong can chia)
2.5 ms (DB + nhieu index)   |                 400.0 | CO (nghen!)      |   3 (chon 4 sub-accounts)
10.0 ms (tx phuc tap)       |                 100.0 | CO (nghen!)      |  12 (chon 16 sub-accounts)
80.0 ms (goi API trong tx!) |                  12.5 | CO (nghen!)      |  94 (chon 128 sub-accounts)

=== PHAN C: CHI PHI LUU TRU 5 NAM (QUY MO FINTECH 100 TX/S) — GIU NONG vs PHAN TANG R2 ===
Gia dinh: PG SSD + replica + backup = $0.25/GiB-thang | R2 = $0.015/GiB-thang | Giu nong 12/60 thang | Nen lanh 0.22x
  - Giu nong 100% (19,983.5 GiB PG):         $4,995.87/thang ($59,950.43/nam)
  - Nong 12 thang (3,996.7 GiB PG):          $999.17/thang
  - Lanh 48 thang (15,986.8 -&gt; 3,517.1 GiB R2): $52.76/thang
  - TONG phan tang (PG nong + R2 lanh):  $1,051.93/thang (tiet kiem $3,943.94/thang = 78.9%)</div>

<div class="callout warn"><p><strong>Đọc giả định một cách trung thực — bốn quy luật thiết kế rút thẳng từ con số:</strong> Toàn bộ tham số đầu vào ở Demo 1 (<code>2,4</code> dòng/giao dịch, <code>180 B</code> dòng + <code>140 B</code> chỉ mục, hệ số dự phòng WAL/trang trống <code>1,35×</code>, đơn giá Managed PG SSD + replica + backup <code>$0,25/GiB-tháng</code>, Cloudflare R2 Standard <code>$0,015/GiB-tháng</code> miễn phí egress, hệ số nén lạnh <code>0,22×</code>) là giả định mô hình hoá để bạn tự chỉnh lại cho hệ thống mình. Dù đơn giá nhà cung cấp có xê dịch, bốn kết luận kiến trúc vẫn đứng vững:</p>
<ol>
  <li><strong><code>cuongthai.com</code> KHÔNG cần CSDL sổ cái phân tán phức tạp:</strong> Ở mức <code>0,02 tx/s</code> (~1.728 giao dịch ví/ngày), trọn 5 năm lịch sử bút toán kép bất biến chỉ tốn <strong><code>7,57 triệu</code> dòng = <code>4,0 GiB</code></strong>. Chính cụm PostgreSQL đang chạy trên VPS 6 GB RAM gánh dư sức kèm bản sao lưu mã hoá hằng đêm.</li>
  <li><strong>Tuyệt đối KHÔNG gọi mạng bên ngoài bên trong giao dịch sổ cái:</strong> Nhìn Phần B. Giữ khoá dòng <code>revenue:course_sales</code> trong <code>0,8 ms</code> gánh được <code>1.250 tx/s</code>. Hễ ai lỡ đặt một lời gọi HTTP <code>80 ms</code> (gọi VNPay/MoMo hoặc gửi email) bên trong <code>BEGIN ... COMMIT</code>, thông lượng sập <strong>100 lần xuống còn <code>12,5 tx/s</code></strong> — cả trang thanh toán nghẽn cứng chỉ với 13 người mua mỗi giây!</li>
  <li><strong>Tài khoản nóng (Hot Account) đòi chia Sub-account trước khi nghĩ tới sharding CSDL:</strong> Ở đỉnh flash sale <code>1.200 tx/s</code> với 65% đơn đổ vào <code>revenue:course_sales</code> (<code>780 tx/s</code> cùng đâm vào 1 dòng), kể cả giao dịch nhanh <code>2,5 ms</code> cũng chạm trần <code>400 tx/s</code>. Tách tài khoản doanh thu đó thành <strong><code>4–16</code> tài khoản con (sub-accounts)</strong> (<code>revenue:course_sales#00..#15</code>) giúp phân bổ đều tải ghi theo dòng và nâng cận trên lý thuyết của trần khoá lên tối đa <code>4–16×</code> mà chưa cần đụng tới kiến trúc cụm CSDL (thông lượng thực tế vẫn phải đo tải đồng thời trên PostgreSQL vì còn trần WAL/index/CPU).</li>
  <li><strong>Phân tầng lưu trữ các kỳ kế toán đã khoá sổ tiết kiệm <code>78,9%</code> ở quy mô lớn:</strong> Tại <code>100 tx/s</code>, 5 năm lên tới <code>≈19,5 TiB</code> (<code>19.983,5 GiB</code>; <code>$4.995,87/tháng</code> trên Managed PG). Giữ nóng <code>12 tháng</code> gần nhất trên PG rồi đóng gói các phân vùng tháng cũ đã khoá sổ (sau khi ghi mốc số dư chốt kỳ — closing checkpoint!) đẩy sang Cloudflare R2 kéo chi phí xuống còn <strong><code>$1.051,93/tháng</code></strong> (tiết kiệm <code>$3.943,94/tháng</code>).</li>
</ol></div>

<h3>3. Bút toán kép cho lập trình viên: 5 nhóm tài khoản, Nợ/Có không đau đầu và bất biến tổng bằng 0</h3>

<p>Bút toán kép không phải phát minh thời startup — tu sĩ kiêm nhà toán học người Ý <strong>Luca Pacioli</strong> đã hệ thống hoá và in nó tại Venice từ năm <strong>1494</strong> (cuốn <em>Summa de arithmetica, geometria, proportioni et proportionalita</em>). Hơn 500 năm sau, mọi ngân hàng lõi, tổ chức thanh toán bù trừ và nền tảng fintech hiện đại (như Stripe, Square, Modern Treasury, TigerBeetle) vẫn giữ nguyên phương trình ấy vì nó là một <strong>cơ chế tự kiểm lỗi (self-checking error detection)</strong> gắn thẳng vào mô hình dữ liệu.</p>

<p>Vì sao lập trình viên mới hay bị rối giữa <strong>Debit (Nợ)</strong> và <strong>Credit (Có)</strong>? Vì họ đứng ở góc nhìn <em>khách hàng</em> thay vì đứng ở <strong>góc nhìn công ty</strong>! Chỉ cần xoay góc nhìn đứng trong phòng kế toán của <code>cuongthai.com</code>, mọi thứ sáng tỏ trong 30 giây:</p>

<ul>
  <li>Khi Cường nạp <code>500.000 VND</code> vào ví điểm trên <code>cuongthai.com</code>, số tiền đó đã phải <em>doanh thu</em> của <code>cuongthai.com</code> chưa? <strong>CHƯA!</strong> Cường chưa mua khoá học nào — ngày mai Cường hoàn toàn có quyền đòi hoàn lại. Đứng từ góc nhìn <code>cuongthai.com</code>, công ty vừa có thêm <code>+500.000 VND</code> tiền mặt trong tài khoản ngân hàng (<strong>Tài sản — Asset</strong>), đồng thời vừa gánh thêm một khoản <code>+500.000 VND</code> đang giữ hộ và nợ Cường (<strong>Nợ phải trả — Liability</strong>).</li>
  <li>Mọi tài khoản trong sổ cái đều thuộc đúng một trong <strong>5 nhóm kế toán</strong> ràng buộc bởi phương trình cơ bản: <code>Tài sản (Assets) + Chi phí (Expenses) = Nợ phải trả (Liabilities) + Vốn chủ sở hữu (Equity) + Doanh thu (Revenue)</code>.</li>
  <li>Hai nhóm nằm <strong>vế trái</strong> (<code>ASSET</code>, <code>EXPENSE</code>) có số dư tự nhiên bên <strong>Nợ (DEBIT-normal)</strong>: ghi <code>DEBIT</code> làm tăng số dư (<code>+amount</code>), ghi <code>CREDIT</code> làm giảm số dư (<code>-amount</code>).</li>
  <li>Ba nhóm nằm <strong>vế phải</strong> (<code>LIABILITY</code>, <code>EQUITY</code>, <code>REVENUE</code>) có số dư tự nhiên bên <strong>Có (CREDIT-normal)</strong>: ghi <code>CREDIT</code> làm tăng số dư (<code>+amount</code>), ghi <code>DEBIT</code> làm giảm số dư (<code>-amount</code>).</li>
  <li><strong>Bất biến vàng (theo từng loại tiền tệ):</strong> Trong <em>mọi giao dịch đơn lẻ</em>, luôn có ít nhất 2 dòng, tất cả các dòng thuộc <strong>cùng một loại tiền tệ (currency)</strong> (giao dịch đổi ngoại tệ tách thành hai giao dịch đơn-tiền tệ qua tài khoản trung gian FX clearing), và tổng <strong><code>SUM(DEBIT) === SUM(CREDIT)</code> theo từng currency</strong> (nếu bỏ qua tiền tệ, ghi Nợ <code>100</code> xu USD đối ứng Có <code>100</code> VND vẫn ra hiệu bằng 0 một cách sai lầm!). Trên hàng tỉ dòng, <code>SUM(DEBIT) - SUM(CREDIT) === 0</code> luôn đúng độc lập cho mỗi currency. <em>Giới hạn quan trọng của Bảng cân đối thử (Trial Balance):</em> nó chỉ bắt được lỗi <strong>lệch tổng</strong> (thiếu vế, sai số tiền, hỏng tổng), chứ <strong>không</strong> bắt được lỗi ghi cân tổng nhưng <strong>nhầm tài khoản</strong> (ví dụ cộng nhầm tiền vào ví An thay vì ví Cường, hay hạch toán nhầm VAT vào doanh thu) — các lỗi đó vẫn cần kiểm tra nghiệp vụ, đối soát sổ phụ và đối soát sao kê ngân hàng hằng ngày.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">GD 1 · Nạp tiền</span><span class="lz-t">Cường nạp 500.000 VND</span><span class="lz-d"><code>DEBIT asset:bank_clearing 500.000</code> (+500k tiền ngân hàng) · <code>CREDIT liability:user_wallet:cuong 500.000</code> (+500k điểm trong ví Cường). Tổng: 500k = 500k.</span></div>
  <div class="lz-step"><span class="lz-k">GD 2 · Khuyến mãi</span><span class="lz-t">Hệ thống tặng 50.000 điểm chào mừng</span><span class="lz-d"><code>DEBIT expense:promo_grant 50.000</code> (+50k chi phí marketing) · <code>CREDIT liability:user_wallet:cuong 50.000</code> (ví Cường lên 550k). Tổng: 50k = 50k.</span></div>
  <div class="lz-step"><span class="lz-k">GD 3 · Mua khoá học</span><span class="lz-t">Mua System Design (330k = 300k thuần + 30k VAT 10%)</span><span class="lz-d"><code>DEBIT liability:user_wallet:cuong 330.000</code> (ví giảm từ 550k còn 220k) · <code>CREDIT revenue:course_sales 300.000</code> · <code>CREDIT liability:vat_payable 30.000</code> (đúng 10% trên giá thuần 300k). Đây là <strong>giao dịch 3 dòng cân bằng</strong> (330k = 300k + 30k)!</span></div>
  <div class="lz-step"><span class="lz-k">GD 4 · Đảo bút toán</span><span class="lz-t">Hoàn tiền khoá học (KHÔNG UPDATE / DELETE!)</span><span class="lz-d">Ghi một giao dịch hoàn tiền mới lật ngược cả 3 dòng của GD 3: <code>DEBIT revenue:course_sales 300k</code>, <code>DEBIT liability:vat_payable 30k</code>, <code>CREDIT liability:user_wallet:cuong 330k</code> (ví quay lại 550k, lịch sử còn nguyên).</span></div>
</div>

<p><strong>Luôn lưu số tiền bằng số nguyên ở đơn vị nhỏ nhất (minor units — <code>BIGINT</code>):</strong> Theo chuẩn quốc tế <strong>ISO 4217</strong>, mỗi đồng tiền quy định cố định số chữ số thập phân: <code>VND</code> và <code>JPY</code> có <code>0</code> chữ số lẻ (<code>500000</code> = 500.000 VND), <code>USD</code> và <code>EUR</code> có <code>2</code> chữ số lẻ (<code>1999</code> = $19,99), còn <code>KWD</code> (Dinar Kuwait) có <code>3</code> chữ số lẻ. Tuyệt đối tránh <code>FLOAT</code>, <code>DOUBLE</code> hay phép tính số thực IEEE 754 của JavaScript <code>Number</code>. Trong PostgreSQL, kiểu <code>BIGINT</code> 64-bit có dấu chứa tới <code>9.223.372.036.854.775.807</code> (~9,22 × 10<sup>18</sup>) — lớn hơn nhiều tổng lượng tiền toàn cầu. Lưu ý riêng cho lập trình viên Node.js: giới hạn an toàn <code>Number.MAX_SAFE_INTEGER</code> trong JS chỉ là <code>2<sup>53</sup> - 1 = 9.007.199.254.740.991</code> (~9 triệu tỉ), vì vậy hãy dùng <code>BigInt</code> khi cộng tổng quy mô lớn trong Node và truyền chuỗi số nguyên trên JSON API khi cần an toàn tuyệt đối.</p>

<table>
  <thead>
    <tr>
      <th>Cách lưu trữ số tiền &amp; sổ cái</th>
      <th>Dấu vết kiểm toán</th>
      <th>Chống sai dấu / gian lận</th>
      <th>Đọc số dư</th>
      <th>Kết luận thực chiến</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Một cột <code>users.balance</code></strong> (<code>UPDATE</code> trực tiếp)</td>
      <td>Không có (lịch sử bị ghi đè mất)</td>
      <td>Thấp (dính số tiền âm, self-transfer, lost update)</td>
      <td><code>O(1)</code></td>
      <td><strong>Cấm dùng cho tiền thật hoặc ví điểm 1:1.</strong></td>
    </tr>
    <tr>
      <td><strong>Bảng lịch sử đơn (single-entry)</strong> (1 dòng/GD: <code>+500k</code> / <code>-300k</code>)</td>
      <td>Một nửa (chỉ thấy phía user; không rõ nguồn/đích)</td>
      <td>Trung bình (dễ tự bơm tiền không có đối ứng)</td>
      <td><code>O(N)</code> nếu thiếu cache</td>
      <td>Chỉ nên dùng cho điểm thưởng game / XP không quy đổi tiền.</td>
    </tr>
    <tr>
      <td><strong>Bút toán kép dùng cột <code>amount</code> có dấu <code>+/-</code></strong> (tổng = 0)</td>
      <td>Đầy đủ</td>
      <td>Trung bình (dev dễ nhầm dấu <code>+</code>/<code>-</code> giữa Asset và Liability)</td>
      <td><code>SUM(amount)</code> hoặc cache</td>
      <td>Dùng được cho ví nội bộ nhỏ nếu quy ước dấu viết cực chặt.</td>
    </tr>
    <tr>
      <td><strong>Bút toán kép <code>DEBIT</code>/<code>CREDIT</code> + <code>amount_minor BIGINT &gt; 0</code></strong></td>
      <td><strong>Đầy đủ &amp; chuẩn kế toán</strong></td>
      <td><strong>Cao nhất</strong> (<code>CHECK (amount_minor &gt; 0)</code> chặn số âm ngay ở CSDL)</td>
      <td><code>O(1)</code> qua bảng đệm <code>account_balances</code> + kiểm toán <code>SUM()</code></td>
      <td><strong>Chuẩn công nghiệp</strong> (Stripe, Modern Treasury, TigerBeetle, ngân hàng).</td>
    </tr>
  </tbody>
</table>

<h3>4. Schema PostgreSQL chuẩn production: bất biến append-only, chặn số dư âm, chống deadlock và xử lý Hot Account</h3>

<p>Nguyên tắc thường được phát biểu: <em>&quot;Không UPDATE số dư — cộng từ bút toán.&quot;</em> Người mới rất hay hiểu nhầm câu này thành &quot;mỗi lần khách bấm mua hàng phải chạy <code>SELECT SUM(amount) FROM ledger_entries WHERE account_id = ?</code>&quot;. Ở quy mô mới <code>25.002</code> dòng của riêng một tài khoản (trong tổng <code>50.012</code> dòng cả bảng, đo thật ở Demo 3 ngay dưới!), mỗi lượt quét <code>SUM()</code> đã ngốn <code>~4,2 ms</code> — lên 10 triệu dòng nó sẽ đốt cháy CPU. Vậy production thật sự làm thế nào?</p>

<p>Ý nghĩa thật sự của nguyên tắc này là: <strong><code>ledger_entries</code> là Nguồn Sự Thật Duy Nhất (Source of Truth) bất biến — tuyệt đối KHÔNG BAO GIỜ tự sửa số dư tách rời khỏi việc ghi các dòng bút toán cân bằng.</strong> Để vừa đọc số dư <code>O(1)</code> vừa ép điều kiện <code>balance &gt;= 0</code> nguyên tử dưới tải đồng thời, ta đặt cạnh <code>ledger_entries</code> một <strong>bảng chiếu số dư đồng bộ (<code>account_balances</code>)</strong> chỉ được cập nhật <em>bên trong đúng cùng giao dịch CSDL</em> với các dòng <code>ledger_entries</code> (hoặc kết hợp mốc chốt kỳ — closing checkpoints khi các phân vùng cũ đã đẩy sang lưu trữ lạnh). Vì <code>account_balances</code> thuần tuý là dữ liệu dẫn xuất, bạn có thể xoá sạch nó và dựng lại khớp 100% từ <strong>mốc chốt kỳ (closing checkpoint) + toàn bộ các dòng <code>ledger_entries</code> sau mốc đó</strong> (hoặc toàn bộ <code>ledger_entries</code> khi chưa cắt phân vùng lưu lạnh). Một job kiểm toán tự động liên tục đối chiếu theo mốc <code>last_entry_id</code> của từng tài khoản: <code>checkpoint + SUM(các dòng có checkpoint_entry_id &lt; id &lt;= last_entry_id) === account_balances.balance_minor</code>.</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược tính số dư</th>
      <th>Độ phức tạp đọc</th>
      <th>Chặn <code>balance &gt;= 0</code> đồng thời?</th>
      <th>Quy mô phù hợp &amp; Đánh đổi</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Chạy <code>SUM(ledger_entries)</code> trực tiếp</strong></td>
      <td><code>O(K)</code> (quét toàn bộ <code>K</code> dòng của tài khoản)</td>
      <td>Khó (vẫn phải khoá dòng tài khoản + quét chậm)</td>
      <td>Chỉ hợp tài khoản siêu nhỏ (&lt;500 dòng) hoặc job kiểm toán chạy nền.</td>
    </tr>
    <tr>
      <td><strong>Bảng đệm <code>account_balances</code> đồng bộ (trong cùng giao dịch ACID)</strong></td>
      <td><strong><code>O(1)</code></strong> (1 lần tra khoá chính)</td>
      <td><strong>Có</strong> (<code>SELECT ... FOR UPDATE</code> + kiểm trong code <code>nextBal &gt;= 0</code> khi <code>allow_negative = FALSE</code>, hoặc <code>UPDATE ... WHERE balance_minor + delta &gt;= 0 RETURNING</code>)</td>
      <td><strong>Lựa chọn mặc định production</strong> cho ví người dùng &amp; <code>cuongthai.com</code>; chú ý Hot Account.</td>
    </tr>
    <tr>
      <td><strong>Mốc chốt kỳ định kỳ (Closing Checkpoints) + Delta</strong></td>
      <td><code>O(1) + O(K<sub>tháng</sub>)</code></td>
      <td>Kết hợp với <code>account_balances</code> cho đường chi tiêu trực tiếp</td>
      <td>Bắt buộc khi cắt phân vùng tháng cũ của <code>ledger_entries</code> đẩy sang R2 (tiết kiệm 78,9% lưu trữ).</td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>Quy ước dấu trước khi đọc DDL — vì sao <code>ledger_entries</code> luôn lưu số dương mà ví <code>LIABILITY</code> vẫn hiện <code>+450.000</code>:</strong> Mọi dòng trong <code>ledger_entries</code> luôn lưu số nguyên dương (<code>amount_minor &gt; 0</code>) kèm chiều <code>direction</code> (<code>DEBIT</code>/<code>CREDIT</code>). Khi cộng dồn vào <code>account_balances.balance_minor</code>, code áp dụng hàm <code>signedDelta = (direction === normal_side) ? +amount_minor : -amount_minor</code> (cùng bên tự nhiên thì <code>+</code>, ngược bên tự nhiên thì <code>-</code>), nên số dương trong <code>balance_minor</code> luôn thể hiện số dư tự nhiên của tài khoản đó. Nhìn nhanh 3 dòng ví dụ trên ví Cường (<code>LIABILITY</code>, <code>normal_side = CREDIT</code>):</p>
<ul>
  <li><strong>Ban đầu (sau nạp 500k + tặng 50k):</strong> cả hai dòng đều là <code>CREDIT</code> (cùng bên <code>CREDIT</code> → <code>+</code>) ⇒ <code>balance_minor = +550.000</code>.</li>
  <li><strong>Mua khoá học (<code>330.000</code>):</strong> bút toán ghi <code>DEBIT 330.000</code> (ngược bên <code>CREDIT</code> → <code>signedDelta = -330.000</code>) ⇒ <code>550.000 - 330.000 = +220.000</code>.</li>
  <li><strong>Hoàn tiền (<code>CREDIT 330.000</code> → <code>+550.000</code>) rồi chuyển P2P cho An (<code>DEBIT 100.000</code> → <code>-100.000</code>):</strong> ⇒ <code>balance_minor = +450.000</code> — đó là lý do Demo 3 in <code>+450.000 VND</code> dù ví là tài khoản <code>LIABILITY</code>!</li>
</ul></div>

<p>Dưới đây là DDL PostgreSQL chuẩn production ép đủ 4 trụ cột — bất biến chỉ ghi thêm (tách riêng role owner chạy migration + role ứng dụng chỉ <code>GRANT SELECT, INSERT</code> + trigger chặn <code>UPDATE</code>, <code>DELETE</code> và <code>TRUNCATE</code>), kiểm tra đơn-tiền tệ &amp; tổng bằng 0 hoãn tới lúc <code>COMMIT</code>, hỗ trợ cả hoàn tiền toàn phần lẫn một phần, và khoá dòng theo thứ tự chống deadlock. <em>(Lưu ý: đoạn DDL đặc thù PostgreSQL dùng <code>DEFERRABLE INITIALLY DEFERRED</code> và <code>SELECT ... FOR UPDATE</code> này chỉ để minh hoạ và không chạy trực tiếp ở đây vì môi trường soạn không chạy daemon PostgreSQL; toàn bộ hành vi tương đương về 4 bảng, chỉ mục partial unique cho hoàn toàn phần, trigger cấm sửa/xoá, chặn số dư âm và bảng đệm số dư đã chạy chứng minh thật trên <code>node:sqlite</code> ở Demo 3 bên dưới.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- DDL PostgreSQL chuan production (chay migration bang role owner rieng ledger_owner, KHONG dung app_ledger_writer!)</span>
<span class="tok-keyword">CREATE TABLE</span> ledger_accounts (
  id             <span class="tok-keyword">BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  code           <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,
  account_type   <span class="tok-keyword">TEXT NOT NULL CHECK</span> (account_type <span class="tok-keyword">IN</span> (<span class="tok-string">'ASSET'</span>,<span class="tok-string">'LIABILITY'</span>,<span class="tok-string">'EQUITY'</span>,<span class="tok-string">'REVENUE'</span>,<span class="tok-string">'EXPENSE'</span>)),
  normal_side    <span class="tok-keyword">TEXT NOT NULL CHECK</span> (normal_side <span class="tok-keyword">IN</span> (<span class="tok-string">'DEBIT'</span>,<span class="tok-string">'CREDIT'</span>)),
  currency       <span class="tok-keyword">CHAR</span>(3) <span class="tok-keyword">NOT NULL DEFAULT</span> <span class="tok-string">'VND'</span>,
  allow_negative <span class="tok-keyword">BOOLEAN NOT NULL DEFAULT FALSE</span>,
  created_at     <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);

<span class="tok-keyword">CREATE TABLE</span> ledger_transactions (
  id              <span class="tok-keyword">BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  idempotency_key <span class="tok-keyword">TEXT NOT NULL UNIQUE</span>,
  tx_type         <span class="tok-keyword">TEXT NOT NULL</span>,
  reference_id    <span class="tok-keyword">TEXT NOT NULL</span>,
  description     <span class="tok-keyword">TEXT NOT NULL</span>,
  refund_of_tx_id <span class="tok-keyword">BIGINT REFERENCES</span> ledger_transactions(id),
  reversal_kind   <span class="tok-keyword">TEXT CHECK</span> (reversal_kind <span class="tok-keyword">IN</span> (<span class="tok-string">'FULL'</span>, <span class="tok-string">'PARTIAL'</span>)),
  created_at      <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now(),
  <span class="tok-keyword">CHECK</span> ((refund_of_tx_id <span class="tok-keyword">IS NULL</span>) = (reversal_kind <span class="tok-keyword">IS NULL</span>))
);
<span class="tok-comment">-- Chi cho toi da 1 lan hoan TOAN PHAN/giao dich goc; van cho nhieu lan hoan MOT PHAN (kiem tong duoi khoa FOR UPDATE)</span>
<span class="tok-keyword">CREATE UNIQUE INDEX</span> uq_ledger_tx_full_reversal
  <span class="tok-keyword">ON</span> ledger_transactions (refund_of_tx_id)
  <span class="tok-keyword">WHERE</span> reversal_kind = <span class="tok-string">'FULL'</span>;
<span class="tok-keyword">CREATE INDEX</span> idx_ledger_tx_refund_of
  <span class="tok-keyword">ON</span> ledger_transactions (refund_of_tx_id)
  <span class="tok-keyword">WHERE</span> refund_of_tx_id <span class="tok-keyword">IS NOT NULL</span>;

<span class="tok-keyword">CREATE TABLE</span> ledger_entries (
  id           <span class="tok-keyword">BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  tx_id        <span class="tok-keyword">BIGINT NOT NULL REFERENCES</span> ledger_transactions(id),
  account_id   <span class="tok-keyword">BIGINT NOT NULL REFERENCES</span> ledger_accounts(id),
  direction    <span class="tok-keyword">TEXT NOT NULL CHECK</span> (direction <span class="tok-keyword">IN</span> (<span class="tok-string">'DEBIT'</span>,<span class="tok-string">'CREDIT'</span>)),
  amount_minor <span class="tok-keyword">BIGINT NOT NULL CHECK</span> (amount_minor &gt; 0),
  created_at   <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);
<span class="tok-keyword">CREATE INDEX</span> idx_entries_account_id <span class="tok-keyword">ON</span> ledger_entries (account_id, id);
<span class="tok-keyword">CREATE INDEX</span> idx_entries_tx_id      <span class="tok-keyword">ON</span> ledger_entries (tx_id);

<span class="tok-comment">-- 1) Bat bien 2 lop: role owner rieng + role app chi SELECT/INSERT + trigger chan UPDATE, DELETE va TRUNCATE</span>
<span class="tok-keyword">REVOKE ALL ON</span> ledger_entries, ledger_transactions <span class="tok-keyword">FROM PUBLIC</span>, app_ledger_writer;
<span class="tok-keyword">GRANT SELECT, INSERT ON</span> ledger_entries, ledger_transactions <span class="tok-keyword">TO</span> app_ledger_writer;

<span class="tok-keyword">CREATE OR REPLACE FUNCTION</span> forbid_ledger_mutation() <span class="tok-keyword">RETURNS TRIGGER AS</span> $$
<span class="tok-keyword">BEGIN</span>
  <span class="tok-keyword">RAISE EXCEPTION</span> <span class="tok-string">'Table % is append-only: % is forbidden'</span>, TG_TABLE_NAME, TG_OP;
<span class="tok-keyword">END</span>;
$$ <span class="tok-keyword">LANGUAGE</span> plpgsql;

<span class="tok-keyword">CREATE TRIGGER</span> trg_entries_no_upd_del
  <span class="tok-keyword">BEFORE UPDATE OR DELETE ON</span> ledger_entries
  <span class="tok-keyword">FOR EACH ROW EXECUTE FUNCTION</span> forbid_ledger_mutation();
<span class="tok-keyword">CREATE TRIGGER</span> trg_entries_no_truncate
  <span class="tok-keyword">BEFORE TRUNCATE ON</span> ledger_entries
  <span class="tok-keyword">FOR EACH STATEMENT EXECUTE FUNCTION</span> forbid_ledger_mutation();
<span class="tok-keyword">CREATE TRIGGER</span> trg_tx_no_upd_del
  <span class="tok-keyword">BEFORE UPDATE OR DELETE ON</span> ledger_transactions
  <span class="tok-keyword">FOR EACH ROW EXECUTE FUNCTION</span> forbid_ledger_mutation();
<span class="tok-keyword">CREATE TRIGGER</span> trg_tx_no_truncate
  <span class="tok-keyword">BEFORE TRUNCATE ON</span> ledger_transactions
  <span class="tok-keyword">FOR EACH STATEMENT EXECUTE FUNCTION</span> forbid_ledger_mutation();

<span class="tok-comment">-- 2) Ep bat bien 1 giao dich 1 currency &amp; SUM(DEBIT) = SUM(CREDIT) ngay trong CSDL vao dung luc COMMIT</span>
<span class="tok-keyword">CREATE OR REPLACE FUNCTION</span> enforce_balanced_tx() <span class="tok-keyword">RETURNS TRIGGER AS</span> $$
<span class="tok-keyword">DECLARE</span> diff <span class="tok-keyword">BIGINT</span>; leg_count <span class="tok-keyword">INT</span>; currency_count <span class="tok-keyword">INT</span>;
<span class="tok-keyword">BEGIN</span>
  <span class="tok-keyword">SELECT COUNT</span>(*),
         <span class="tok-keyword">COUNT</span>(<span class="tok-keyword">DISTINCT</span> a.currency),
         <span class="tok-keyword">COALESCE</span>(<span class="tok-keyword">SUM</span>(<span class="tok-keyword">CASE WHEN</span> e.direction = <span class="tok-string">'DEBIT'</span> <span class="tok-keyword">THEN</span> e.amount_minor <span class="tok-keyword">ELSE</span> -e.amount_minor <span class="tok-keyword">END</span>), 0)
    <span class="tok-keyword">INTO</span> leg_count, currency_count, diff
    <span class="tok-keyword">FROM</span> ledger_entries e
    <span class="tok-keyword">JOIN</span> ledger_accounts a <span class="tok-keyword">ON</span> a.id = e.account_id
   <span class="tok-keyword">WHERE</span> e.tx_id = <span class="tok-keyword">NEW</span>.tx_id;
  <span class="tok-keyword">IF</span> leg_count &lt; 2 <span class="tok-keyword">OR</span> currency_count &lt;&gt; 1 <span class="tok-keyword">OR</span> diff &lt;&gt; 0 <span class="tok-keyword">THEN</span>
    <span class="tok-keyword">RAISE EXCEPTION</span> <span class="tok-string">'Invalid ledger tx %: legs=%, currencies=%, debit-credit=%'</span>,
      <span class="tok-keyword">NEW</span>.tx_id, leg_count, currency_count, diff;
  <span class="tok-keyword">END IF</span>;
  <span class="tok-keyword">RETURN NULL</span>;
<span class="tok-keyword">END</span>;
$$ <span class="tok-keyword">LANGUAGE</span> plpgsql;

<span class="tok-keyword">CREATE CONSTRAINT TRIGGER</span> trg_balanced_tx
  <span class="tok-keyword">AFTER INSERT ON</span> ledger_entries
  <span class="tok-keyword">DEFERRABLE INITIALLY DEFERRED</span>
  <span class="tok-keyword">FOR EACH ROW EXECUTE FUNCTION</span> enforce_balanced_tx();

<span class="tok-comment">-- 3) Bang dem so du O(1) dong bo + khuon khoa dong theo thu tu tang dan chong deadlock</span>
<span class="tok-keyword">CREATE TABLE</span> account_balances (
  account_id    <span class="tok-keyword">BIGINT PRIMARY KEY REFERENCES</span> ledger_accounts(id),
  balance_minor <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  version       <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  last_entry_id <span class="tok-keyword">BIGINT NOT NULL DEFAULT</span> 0,
  updated_at    <span class="tok-keyword">TIMESTAMPTZ NOT NULL DEFAULT</span> now()
);
<span class="tok-comment">-- Trong giao dich, LUON khoa tat ca tai khoan lien quan theo thu tu account_id tang dan:</span>
<span class="tok-comment">-- SELECT account_id, balance_minor FROM account_balances WHERE account_id = ANY($1) ORDER BY account_id FOR UPDATE;</span>
<span class="tok-comment">-- Chan so du am cho tai khoan allow_negative = FALSE trong code (nextBal &gt;= 0) hoac UPDATE ... WHERE balance_minor + $delta &gt;= 0 RETURNING.</span></code></pre>

<p><strong>Gỡ nút thắt Hot Account (Tài khoản nóng):</strong> Chú ý rằng khoá dòng trên <code>account_balances</code> chạy cực mượt với ví người dùng (một mình Cường hiếm khi gửi quá 1 request/giây), nhưng lại tạo cổ chai tuần tự trên <strong>tài khoản dùng chung toàn hệ thống</strong> như <code>revenue:course_sales</code> hay <code>asset:bank_clearing</code> lúc mở bán giảm giá (đã đo ở Demo 1 Phần B: 780 tx/s cùng đâm vào một dòng!). Các sổ cái production giải quyết bằng hai đòn kết hợp:</p>
<ol>
  <li><strong>Chia nhỏ tài khoản con (Sharded Sub-accounts):</strong> Tạo <code>N</code> tài khoản con giống hệt nhau (<code>revenue:course_sales#00</code> đến <code>#15</code>). Mỗi giao dịch băm mã đơn bằng <code>sha256(tx_key) % 16</code> để chọn 1 bucket. Tải trên mỗi dòng được chia đều ra 16 dòng, cho cận trên lý thuyết giảm tranh chấp khoá tối đa <strong>~16×</strong> (thông lượng thực tế phải đo bằng benchmark đa luồng trên PostgreSQL), còn báo cáo tài chính chỉ cần cộng tổng cả 16 tài khoản con theo tiền tố.</li>
  <li><strong>Bỏ khoá đồng bộ <code>account_balances</code> cho tài khoản không cần chặn số dư âm:</strong> Tài khoản <code>revenue:course_sales</code> khi nhận tiền vào có bao giờ sợ bị âm số dư không? <strong>Không!</strong> Chỉ các tài khoản đặt <code>allow_negative = FALSE</code> (như ví người dùng) mới bắt buộc khoá dòng đồng bộ trên <code>account_balances</code>. Với tài khoản doanh thu/thu hộ nội bộ, bạn có thể chỉ ghi nối vào <code>ledger_entries</code> không cần khoá <code>account_balances</code>, rồi cộng dồn (async rollup) theo lô mỗi vài giây (đẩy <code>last_entry_id</code> lên nguyên tử cùng mỗi lô). <strong>Lưu ý lỗi lệch thứ tự commit của sequence:</strong> khi chèn vào <code>ledger_entries</code> không khoá, các <code>id</code> sinh từ <code>IDENTITY</code>/sequence có thể commit sai thứ tự (ví dụ <code>id = 102</code> commit trước <code>id = 101</code>), nên nếu rollup đẩy ngay <code>last_entry_id</code> lên <code>102</code> sẽ bỏ sót vĩnh viễn dòng <code>id</code> nhỏ chưa commit và gây lệch thật hoặc báo lệch giả — vì vậy rollup chỉ được đẩy watermark tới <em>mốc an toàn</em> (<code>id</code> nhỏ hơn mọi giao dịch ghi đang mở, hoặc quét lại có độ trễ an toàn), hoặc tuần tự hoá batch bằng một worker / advisory lock mỗi tài khoản. Vì cộng dồn bất đồng bộ luôn trễ hơn một nhịp so với các dòng vừa ghi, job đối soát BẮT BUỘC phải so theo mốc <code>last_entry_id</code>: <code>checkpoint + SUM(các dòng sau mốc có id &lt;= last_entry_id) === balance_minor</code> (và theo dõi độ trễ rollup <code>max(entry_id) - last_entry_id</code> riêng) — nếu cộng trơn toàn bộ bảng thì độ trễ bình thường sẽ báo lệch giả.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Giữ khoá dòng ví tiền trong lúc gọi API cổng thanh toán bên ngoài, khoá tài khoản sai thứ tự gây deadlock, hoặc &quot;sửa bug&quot; bằng lệnh <code>UPDATE ledger_entries</code>.</strong> Thứ nhất, tuyệt đối không gọi VNPay/MoMo/Stripe hay gửi email nằm giữa <code>BEGIN ... COMMIT</code> khi đang giữ <code>SELECT ... FOR UPDATE</code> — Demo 1 Phần B đã chứng minh chỉ một lời gọi mạng <code>80 ms</code> kéo tụt thông lượng tài khoản nóng từ <code>1.250 tx/s</code> xuống còn <code>12,5 tx/s</code> và cạn kiệt pool kết nối PostgreSQL; thay vào đó hãy dùng luồng tạm giữ/trạng thái hai bước (Bài 8.2). Thứ hai, nếu giao dịch A→B khoá <code>cuong</code> rồi <code>an</code> trong khi B→A khoá <code>an</code> rồi <code>cuong</code>, PostgreSQL không báo ngay lập tức — sau ~<code>1 s</code> (<code>deadlock_timeout</code> mặc định <code>1 s</code>), bộ dò deadlock mới chạy để huỷ một giao dịch với mã <code>40P01</code>, và giao dịch kia phải chờ treo suốt thời gian đó — vì vậy luôn sắp xếp <code>account_id</code> tăng dần (<code>ORDER BY account_id</code>) trước khi khoá. Thứ ba, nếu admin lỡ cộng nhầm 500.000 thay vì 50.000, <strong>tuyệt đối không chạy <code>UPDATE</code> hay <code>DELETE</code> trên <code>ledger_entries</code></strong>: hãy ghi một bút toán điều chỉnh/đảo để lịch sử tài chính luôn minh bạch.</p></div>

<h3>5. Ví điểm 1:1 của <code>cuongthai.com</code> làm lại cho đúng: dựng thử trọn vòng đời trên SQLite và đo hiệu năng</h3>

<p>Giờ ta áp toàn bộ nguyên tắc trên để làm lại <strong>Ví điểm 1:1 của <code>cuongthai.com</code> (1 điểm = 1 VND)</strong> cho đúng chuẩn. Trước khi viết bất kỳ dòng code Express/Prisma nào, hãy chốt <strong>Danh mục tài khoản (Chart of Accounts)</strong> để lập trình viên và kế toán nói chung một ngôn ngữ:</p>

<table>
  <thead>
    <tr>
      <th>Mã tài khoản (Account Code)</th>
      <th>Nhóm (Bên tự nhiên)</th>
      <th>Cho phép âm?</th>
      <th>Ý nghĩa nghiệp vụ trên <code>cuongthai.com</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>asset:bank_clearing</code></td>
      <td><code>ASSET</code> (<code>DEBIT</code>)</td>
      <td>Có</td>
      <td>Tiền mặt nhận qua chuyển khoản / cổng thanh toán đang chờ quyết toán.</td>
    </tr>
    <tr>
      <td><code>liability:user_wallet:{uid}</code></td>
      <td><code>LIABILITY</code> (<code>CREDIT</code>)</td>
      <td><strong>Không (<code>&gt;= 0</code>)</strong></td>
      <td>Số dư ví điểm 1:1 mà <code>cuongthai.com</code> đang giữ hộ người học (1 điểm = 1 VND).</td>
    </tr>
    <tr>
      <td><code>liability:vat_payable</code></td>
      <td><code>LIABILITY</code> (<code>CREDIT</code>)</td>
      <td>Có</td>
      <td>Thuế VAT 10% thu hộ Nhà nước khi bán khoá học, chờ kỳ kê khai nộp thuế.</td>
    </tr>
    <tr>
      <td><code>revenue:course_sales</code> (hoặc <code>#00..#15</code>)</td>
      <td><code>REVENUE</code> (<code>CREDIT</code>)</td>
      <td>Có</td>
      <td>Doanh thu thuần từ bán khoá học / gói LabFlow AI (chia sub-account khi tải cao).</td>
    </tr>
    <tr>
      <td><code>expense:promo_grant</code></td>
      <td><code>EXPENSE</code> (<code>DEBIT</code>)</td>
      <td>Có</td>
      <td>Chi phí marketing cho điểm tặng chào mừng / học bổng cấp cho người học.</td>
    </tr>
    <tr>
      <td><code>equity:migration_opening</code></td>
      <td><code>EQUITY</code> (<code>CREDIT</code>)</td>
      <td>Có</td>
      <td>Tài khoản đối ứng dùng duy nhất một lần lúc di chuyển số dư cũ từ <code>users.points</code> sang sổ cái mới.</td>
    </tr>
  </tbody>
</table>

<p>Mọi luồng tiền đi qua duy nhất một cổng hàm <code>postTransaction()</code> — tuyệt đối không có route hay controller nào được tự ý chạm thẳng vào <code>account_balances</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Kiểm định</span><span class="lz-t">Kiểm &ge; 2 dòng, số nguyên dương &amp; Tổng bằng 0</span><span class="lz-d">Từ chối số không nguyên hoặc <code>&lt;= 0</code>, đồng thời kiểm tra <code>SUM(DEBIT) === SUM(CREDIT)</code> trên RAM trước khi mở giao dịch CSDL.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Gom &amp; Sắp</span><span class="lz-t">Gom biến động theo tài khoản + Sắp tăng dần</span><span class="lz-d">Gom tổng biến động có dấu theo từng <code>account_id</code> (vô hiệu hoá ngay trò self-transfer!) rồi sắp <code>account_id</code> tăng dần để loại trừ deadlock.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Idempotency</span><span class="lz-t">Kiểm <code>idempotency_key</code> trong giao dịch</span><span class="lz-d">Bên trong <code>BEGIN IMMEDIATE</code> (hoặc <code>BEGIN</code> + ràng buộc <code>UNIQUE</code> ở PG), nếu khoá đã tồn tại thì rollback gọn và trả lại <code>tx_id</code> cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Khoá &amp; Chặn âm</span><span class="lz-t">Khoá theo ID tăng dần &amp; Kiểm <code>nextBal &gt;= 0</code></span><span class="lz-d">Đọc <code>account_balances</code> (kèm <code>FOR UPDATE</code> ở PostgreSQL) đúng thứ tự ID; huỷ ngay nếu bất kỳ tài khoản <code>allow_negative = false</code> nào tụt xuống dưới 0.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Ghi &amp; Commit</span><span class="lz-t">Ghi dòng bất biến + Cập nhật bảng đệm</span><span class="lz-d">Chèn 1 dòng <code>ledger_transactions</code>, <code>N</code> dòng bất biến <code>ledger_entries</code>, cập nhật <code>account_balances</code> + tăng <code>version</code> rồi <code>COMMIT</code> nguyên tử.</span></div>
</div>

<p>Hãy chạy toàn bộ bản cài đặt thật trong Demo 3 (<code>chay/sysd-8-1-so-cai/03-so-cai-vi-diem-cuongthai.mjs</code>) trên <code>node:sqlite</code> — chạy đủ vòng đời ví điểm, 6 kịch bản phá hoại, đối chiếu Bảng cân đối thử &amp; kiểm toán theo <code>last_entry_id</code>, benchmark <code>SUM()</code> vs bảng đệm <code>O(1)</code> trên <code>25.002</code> dòng của riêng một tài khoản (<code>50.012</code> dòng cả bảng), và phân bổ tải trên 16 sub-account:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sysd-8-1-so-cai/03-so-cai-vi-diem-cuongthai.mjs (trich: trigger bat bien &amp; ham postTransaction nguyen tu)</span>
db.exec(&#96;
  CREATE TRIGGER trg_ledger_entries_no_update
  BEFORE UPDATE ON ledger_entries
  BEGIN SELECT RAISE(ABORT, 'ledger_entries is append-only: UPDATE forbidden'); END;
&#96;);

function postTransaction({ idempotencyKey, txType, referenceId, description, refundOfTxId = null, reversalKind = null, legs }) {
  <span class="tok-comment">// 1) Kiem &gt;= 2 dong, so nguyen duong, 1 currency duy nhat va SUM(DEBIT) === SUM(CREDIT)</span>
  <span class="tok-comment">// 2) Gom delta theo account_id va sap xep tang dan (chong deadlock)</span>
  const sortedAccIds = [...deltaByAccId.keys()].sort((a, b) =&gt; a - b);
  db.exec('BEGIN IMMEDIATE');
  try {
    const existing = stmtFindIdem.get(idempotencyKey);
    if (existing) { db.exec('ROLLBACK'); return { status: 'REPLAY_IDEMPOTENT', txId: existing.id }; }
    for (const accId of sortedAccIds) {
      const row = stmtGetBal.get(accId);
      const nextBal = row.balance_minor + deltaByAccId.get(accId);
      if (row.allow_negative === 0 &amp;&amp; nextBal &lt; 0) throw new Error('Khong du so du');
      nextBalances.set(accId, nextBal);
    }
    const { id: txId } = stmtInsTx.get(idempotencyKey, txType, referenceId, description, refundOfTxId, reversalKind);
    for (const leg of resolvedLegs) stmtInsEntry.get(txId, leg.acc.id, leg.direction, leg.amount);
    for (const accId of sortedAccIds) stmtUpdBal.run(nextBalances.get(accId), lastEntryByAcc.get(accId), accId);
    db.exec('COMMIT');
    return { status: 'POSTED', txId };
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch {}
    throw err;
  }
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; thời gian đo ở Phần 4 phụ thuộc phần cứng, còn mọi số dư, kiểm chứng bất biến và số liệu chia bucket đều tất định):</p>

<div class="out">=== PHAN 1: VONG DOI VI DIEM 1:1 CUONGTHAI.COM (1 DIEM = 1 VND) ===
  Da ghi 5 giao dich (txId: 1, 2, 3, 4, 5)
  - asset:bank_clearing            | ASSET     (DEBIT ) | so du =   500,000 VND
  - liability:user_wallet:cuong    | LIABILITY (CREDIT) | so du =   450,000 VND
  - liability:user_wallet:an       | LIABILITY (CREDIT) | so du =   100,000 VND
  - liability:vat_payable          | LIABILITY (CREDIT) | so du =         0 VND
  - revenue:course_sales           | REVENUE   (CREDIT) | so du =         0 VND
  - expense:promo_grant            | EXPENSE   (DEBIT ) | so du =    50,000 VND

=== PHAN 2: KIEM CHUNG 6 KICH BAN PHA HOAI / LOI NGHIEP VU ===
  [1. Lech 1 VND (DEBIT 100k vs CREDIT 99,999)] -&gt; BI CHAN DUNG: Bat bien bi pha vo: DEBIT (100000) !== CREDIT (99999)
  [2. Chi vuot so du (mua 999k khi vi co 450k)] -&gt; BI CHAN DUNG: Khong du so du tai liability:user_wallet:cuong: hien co 450000, sau giao dich se la -549000
  [3. Thu UPDATE/DELETE truc tiep ledger_entries] -&gt; BI CHAN DUNG: ledger_entries is append-only: UPDATE forbidden
  [4. Truyen so tien am (-50,000)] -&gt; BI CHAN DUNG: amount_minor khong hop le: -50000 (phai la so nguyen &gt; 0)
  [5. Gui trung idempotency_key (topup-ord-1001)] -&gt; REPLAY_IDEMPOTENT
  [6. Hoan tien lan 2 cho cung txId=3] -&gt; BI CHAN DUNG: UNIQUE constraint failed: ledger_transactions.refund_of_tx_id

=== PHAN 3: KIEM TOAN DOI CHIEU (TRIAL BALANCE &amp; PHUONG TRINH KE TOAN) ===
  Total DEBIT = 1,310,000 | Total CREDIT = 1,310,000 | Chenh lech = 0
  Assets + Expenses = 550,000 | Liabilities + Equity + Revenue = 550,000 | Can bang? true
  So tai khoan lech giua account_balances va SUM(ledger_entries): 0

=== PHAN 4: DO TOC DO DOC SO DU SUM() vs O(1) CACHE (50,000 DONG) ===
  So dong cua rieng revenue:course_sales: 25,002 dong (tong bang: 50,012 dong)
  200 lan doc SUM() tu ledger_entries: 847.15 ms (4.236 ms/lan) | so du = 25,000,000 VND
  200 lan doc O(1) tu account_balances: 0.15 ms (0.0008 ms/lan) | so du = 25,000,000 VND
  =&gt; Nhanh hon 5474.3x | Khop 100%? true

=== PHAN 5: PHAN BO TAI SUB-ACCOUNT SHARDING (16 BUCKET, 4,000 GIAO DICH) ===
  1 tai khoan chung (revenue:course_sales):    4,000 luot ghi vao cung 1 dong
  Chia 16 sub-accounts (#00..#15):       phan bo tai deu min=212 / max=270 luot/dong (tai dinh giam 14.8x; thong luong khoa that do tren PG)
  Cong gop tong doanh thu tu 16 sub-accounts: 1,200,000,000 VND (khop 100% goc? true)

[Audit cuoi] Total DEBIT == Total CREDIT? true | Drift = 0</div>

<p>Nhìn kỹ Phần 1 và Phần 3 — con số tự kể trọn câu chuyện tài chính: <code>cuongthai.com</code> đang cầm <code>500.000 VND</code> tiền mặt trong ngân hàng và đã chi <code>50.000 VND</code> khuyến mãi (<code>Tài sản + Chi phí = 550.000 VND</code>), khớp <em>từng 1 đồng</em> với tổng số dư ví của Cường (<code>450.000</code>) + ví của An (<code>100.000</code>) = <code>550.000 VND</code>! Trong khi đó, Phần 4 cho thấy vì sao đường thanh toán nóng tránh chạy <code>SUM()</code> trực tiếp: mới <code>25.002</code> dòng của riêng một tài khoản mà SQLite cùng tiến trình đo <code>SUM()</code> hết <code>4,236 ms/lần</code> so với <code>0,0008 ms/lần</code> từ <code>account_balances</code> (nhanh hơn <code>5.474,3×</code>, lệch đúng <code>0</code>). <strong>Lưu ý quan trọng:</strong> tỉ lệ hàng nghìn lần này bị phóng đại vì SQLite chạy cùng tiến trình không có độ trễ mạng; trên PostgreSQL qua mạng, mỗi truy vấn cộng thêm ~<code>0,2–1 ms</code> RTT nên tỉ lệ thực tế ở mức 25 nghìn dòng chỉ cỡ vài chục lần — bản chất kiến trúc cốt lõi là <code>O(K)</code> tăng tuyến tính theo lịch sử so với <code>O(1)</code>. Tương tự, Phần 5 minh hoạ <strong>phân bổ tải đều</strong> (<code>max 270</code> so với <code>4.000</code> lượt/dòng và tổng doanh thu cộng gộp khớp <code>1.200.000.000 VND</code>) chứ không đo khoá dòng trực tiếp — vì SQLite <code>BEGIN IMMEDIATE</code> khoá cả CSDL nên thông lượng khoá thật phải đo trên PostgreSQL, và con số <code>~16×</code> chỉ là cận trên lý thuyết.</p>

<p><strong>Di chuyển (migration) không downtime từ cột <code>users.points</code> cũ sang sổ cái mới:</strong> Tuyệt đối không viết một script đập bỏ cột cũ ngay lập tức. Hãy dùng quy trình mở rộng–thu gọn (học chi tiết ở <a href="/courses/system-design/learn?lessonSlug=sysd-12-4-review-migration">Bài 12.4</a>): (1) tạo 4 bảng sổ cái mới song song với cột <code>users.points</code>; (2) nạp bù số dư hiện có của từng người học bằng một giao dịch <strong>Số dư đầu kỳ (Opening Balance)</strong> cân bằng (<code>DEBIT equity:migration_opening</code> / <code>CREDIT liability:user_wallet:{uid}</code>); (3) ghi song song (dual-write) mọi giao dịch mới vào cả hai hệ thống trong cùng một giao dịch CSDL và chạy bộ so sánh bóng (shadow diff) xác nhận lệch 0 trong vài ngày; (4) chuyển toàn bộ lệnh đọc sang <code>account_balances</code>, rồi mới ngừng cập nhật và gỡ cột cũ.</p>

<h3>6. Góc nhìn kẻ xấu, tình huống &quot;Nếu… thì sao?&quot; và bài học thực chiến</h3>

<p>Mọi endpoint liên quan tới ví tiền đều là mục tiêu béo bở số 1. Đây là <strong>bốn đòn tấn công tài chính kinh điển</strong> kẻ xấu luôn thử đầu tiên, và cách sổ cái của chúng ta chặn đứng ngay tại hàng rào CSDL:</p>
<ol>
  <li><strong>Đánh đua song song tiêu hai lần (Parallel Race-Condition Double-Spend):</strong> Kẻ xấu dùng HTTP/2 multiplexing hoặc script bắn 20 request <code>POST /wallet/withdraw</code> giống hệt nhau trong cùng 1 mili-giây để rút 5 lần từ chiếc ví 100.000 VND. <em>Cách phòng:</em> <code>SELECT ... FOR UPDATE</code> trên các dòng <code>account_balances</code> đã sắp thứ tự sẽ xếp hàng tuần tự cả 20 request; request #1 đi qua, các request #2–#20 đọc thấy số dư mới và bị chặn sạch ở điều kiện không âm.</li>
  <li><strong>Bơm số tiền âm &amp; Tự chuyển cho mình (Negative Amount &amp; Self-Transfer):</strong> Kẻ xấu gửi <code>{"toUserId": "nan_nhan", "amount": -50000}</code> hoặc <code>{"toUserId": "ke_xau", "amount": 50000}</code> (đã đo ở Demo 2 Thí nghiệm C!). <em>Cách phòng:</em> Ràng buộc <code>CHECK (amount_minor &gt; 0)</code> ở CSDL từ chối mọi số âm bất kể bug API, còn việc gom tổng biến động theo <code>account_id</code> (kèm chặn <code>from === to</code> ngay tầng validate) đảm bảo tự chuyển cho mình có biến động ròng bằng <code>0</code> — không thể tự in tiền.</li>
  <li><strong>Hoàn tiền nhiều lần / vượt giá trị đơn (Multi-Refund / Over-Refund):</strong> Kẻ xấu mở hai tab trình duyệt hoặc phát lại webhook hoàn tiền để nhận hai lần 330.000 VND cho một khoá học 330.000 VND. <em>Cách phòng:</em> Tách <code>refund_of_tx_id</code> (không unique) và <code>reversal_kind</code> (<code>'FULL'</code> / <code>'PARTIAL'</code>) trên <code>ledger_transactions</code>, rồi đặt partial unique index chỉ cho hoàn toàn phần: <code>CREATE UNIQUE INDEX ... ON ledger_transactions (refund_of_tx_id) WHERE reversal_kind = 'FULL'</code> (chứng minh ở Demo 3 Phần 2 Ca #6!). Nhờ đó hoàn toàn phần chỉ xảy ra tối đa 1 lần mà vẫn cho phép nhiều giao dịch hoàn một phần trỏ về cùng một giao dịch gốc: khi hoàn một phần (hoặc trước khi hoàn toàn phần), khoá dòng giao dịch gốc (<code>SELECT id FROM ledger_transactions WHERE id = $orig FOR UPDATE</code>) rồi kiểm <code>SUM(đã_hoàn) + hoàn_mới &lt;= tiền_gốc</code> trong cùng giao dịch ACID.</li>
  <li><strong>Sửa thẳng CSDL từ bên trong (Insider Tampering):</strong> Một script admin bị lộ quyền hoặc nhân viên xấu chạy <code>UPDATE ledger_entries SET amount_minor = 999999999</code> hoặc <code>TRUNCATE ledger_entries</code>. <em>Cách phòng:</em> Chạy migration bằng một role owner riêng (<code>ledger_owner</code>) — vì <code>REVOKE</code> vô hiệu nếu role ứng dụng là owner bảng hoặc hưởng quyền qua role khác/<code>PUBLIC</code>, và <code>REVOKE UPDATE, DELETE</code> không chặn được <code>TRUNCATE</code>. Role ứng dụng chỉ được <code>GRANT SELECT, INSERT</code>, kết hợp cả row trigger <code>BEFORE UPDATE OR DELETE</code> lẫn statement trigger <code>BEFORE TRUNCATE</code> gọi <code>RAISE EXCEPTION</code>, giữ nhật ký kiểm toán bất biến (Bài 8.4), và đối soát hằng ngày Bảng cân đối thử + sao kê ngân hàng bên ngoài (Bài 8.3) để tóm gọn ngay cả sai lệch <code>1 VND</code>.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu server Node.js sập ngay sau khi chèn dòng DEBIT mà chưa kịp chèn dòng CREDIT thì sao?</div><div class="lz-nsub">Vì cả hai lệnh <code>INSERT</code> nằm trong cùng một giao dịch ACID, PostgreSQL tự động rollback toàn bộ giao dịch chưa commit khi mất kết nối — <strong>không bao giờ lọt một dòng bút toán mồ côi</strong> nào ra ngoài.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu nhân viên vận hành lỡ bấm tặng 500.000 điểm khuyến mãi thay vì 50.000 thì sao?</div><div class="lz-nsub">Tuyệt đối không chạy <code>UPDATE</code> giao dịch cũ. Ghi một <strong>bút toán điều chỉnh / thu hồi (Adjustment / Clawback)</strong> <code>450.000</code> (<code>DEBIT liability:user_wallet:{uid}</code> / <code>CREDIT expense:promo_grant</code>) dẫn chiếu tới <code>tx_id</code> cũ và mã ticket sự cố — nếu khách đã tiêu bớt điểm, phần thiếu hụt định tuyến vào tài khoản riêng <code>asset:receivable_dispute</code> thay vì để ví âm mập mờ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một script backfill lỗi làm bảng <code>account_balances</code> lệch với <code>ledger_entries</code> thì sao?</div><div class="lz-nsub">Job đối soát Audit Reconciler kiểm <code>checkpoint + SUM(id &lt;= last_entry_id) === balance_minor</code>, phát hiện <code>drifts.length &gt; 0</code> và báo động trực sự cố ngay. Vì các mốc chốt kỳ và <code>ledger_entries</code> bất biến còn nguyên vẹn, đội kỹ thuật tạm dừng ghi trên các tài khoản bị ảnh hưởng, dựng lại chính xác số dư từ mốc chốt kỳ gần nhất + các dòng sau mốc và khôi phục khớp 100%.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu đợt flash sale đẩy 1.200 tx/s vào <code>revenue:course_sales</code> và request bắt đầu timeout thì sao?</div><div class="lz-nsub">Kiểm tra đầu tiên: chắc chắn không có lời gọi HTTP bên ngoài nào nằm trong <code>BEGIN ... COMMIT</code>. Tiếp theo bật <strong><code>16–32</code> tài khoản con (sub-accounts)</strong> (<code>revenue:course_sales#00..#15</code>) hoặc chuyển các tài khoản đích nội bộ sang cộng dồn bất đồng bộ (đối soát theo <code>last_entry_id</code>) để ví người dùng chỉ khoá đúng dòng riêng của họ.</div></div></div>
</div>

<h4>Sự cố sổ cái thật trong ngành: Synapse / Evolve Bank &amp; Trust (2024)</h4>
<div class="callout danger"><p><strong>Khi sổ cái nội bộ và sổ ngân hàng đối tác không khớp nhau:</strong> Năm 2024, vụ phá sản của nền tảng trung gian Banking-as-a-Service (BaaS) <strong>Synapse Financial Technologies</strong> đã phơi bày sự cố đối soát sổ cái nghiêm trọng liên quan tới các ngân hàng đối tác như <strong>Evolve Bank &amp; Trust</strong> (ghi nhận trong các báo cáo của Ủy viên quản lý phá sản Chương 11 Tòa án Phá sản Hoa Kỳ, tháng 5–6/2024; lệnh cưỡng chế liên ngành của Cục Dự trữ Liên bang Mỹ — Federal Reserve Board đối với Evolve Bank &amp; Trust, tháng 6/2024; và dự thảo quy định của FDIC về lưu giữ sổ sách tài khoản ký quỹ, RIN 3064-AG07, tháng 9/2024). Trong mô hình này, ngân hàng đối tác giữ tiền mặt gộp của khách hàng trong tài khoản ký quỹ chung (FBO), còn tầng trung gian giữ sổ phụ (sub-ledger) ghi nhận khách hàng nào sở hữu phần nào. Khi Synapse sụp đổ, sổ cái nội bộ của họ không khớp và không đối soát nổi với dòng tiền thực tế tại ngân hàng đối tác, khiến người dùng cuối bị đóng băng quyền truy cập tiền trong nhiều tháng trong lúc kiểm toán viên phải lần lại quyền sở hữu từ nhật ký giao dịch thô.</p>
<p><strong>Cách phòng thủ kiến trúc rút trực tiếp từ sự cố:</strong> (1) <strong>Đối soát tự động hằng ngày với sao kê ngân hàng bên ngoài</strong>, so tổng số dư ví người dùng nội bộ với tiền mặt thực tế tại ngân hàng lưu ký (Bài 8.3) và báo động ngay khi có bất kỳ chênh lệch khác 0 nào; (2) dùng <strong>sổ cái bút toán kép bất biến (append-only)</strong> để mọi số dư đều có thể dựng lại tất định từ bút toán gốc mà không bị ghi đè âm thầm; và (3) duy trì <strong>một nguồn sự thật (Single Source of Truth)</strong> rõ ràng, minh bạch liên tục giữa sổ ứng dụng và tổ chức nắm giữ tiền mặt.</p></div>

<h3>7. Ở công ty làm thế nào?</h3>

<p>Ở các công ty fintech, sàn thương mại điện tử hay nền tảng SaaS có ví tiền, mọi thay đổi chạm vào sổ cái đều đi qua quy trình kỷ luật cao nhất:</p>
<ul>
  <li><strong>Viết Design Doc &amp; ADR Danh mục tài khoản (Chart of Accounts) chung với kế toán:</strong> Kỹ sư không bao giờ tự nghĩ ra tên tài khoản một mình. Trước khi viết một file migration Prisma/SQL, đội backend họp review danh mục Tài sản, Nợ phải trả, Doanh thu, Thuế VAT, Chi phí khuyến mãi, Hoàn tiền với đội tài chính–kế toán để báo cáo doanh thu và kê khai thuế cuối tháng đổ thẳng 1:1 từ <code>ledger_entries</code> mà không cần vá tay bằng Excel.</li>
  <li><strong>Phân quyền tối thiểu (Least-Privilege DB Roles) &amp; Bất biến hai lớp:</strong> Migration chạy bằng một role owner riêng (<code>ledger_owner</code>), còn ứng dụng production kết nối bằng một role không phải owner chỉ được <code>GRANT SELECT, INSERT</code> trên <code>ledger_transactions</code> và <code>ledger_entries</code> (thu hồi quyền <code>PUBLIC</code>), kết hợp trigger <code>BEFORE UPDATE OR DELETE</code> / <code>BEFORE TRUNCATE</code> và trigger <code>DEFERRABLE INITIALLY DEFERRED</code> ép đơn-tiền tệ + tổng bằng 0 lúc <code>COMMIT</code>.</li>
  <li><strong>Đối soát liên tục tự động (Báo động P1 khi lệch dù chỉ 1 đồng):</strong> Một cron job chạy định kỳ (mỗi giờ hoặc mỗi đêm) kiểm hai bất biến: (a) <code>SUM(DEBIT) === SUM(CREDIT)</code> theo từng currency toàn hệ thống và từng giao dịch, (b) <code>checkpoint + SUM(các dòng tới id &lt;= last_entry_id) === account_balances.balance_minor</code> (kèm đối soát sao kê ngân hàng bên ngoài). Hễ lệch khác 0 là gọi trực sự cố ngay lập tức.</li>
  <li><strong>Cách ly hộp cát tuyệt đối &amp; Rollback không phá huỷ:</strong> Migration sổ cái luôn đi theo hướng tiến (không bao giờ <code>DROP</code> bảng tài chính khi rollback), và môi trường dev/staging dùng bộ thông tin kết nối + tài khoản hộp cát tách biệt hoàn toàn để chạy test không bao giờ đụng số dư thật.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Bậc tiến hoá &amp; Quy mô</th>
      <th>Kiến trúc sổ cái</th>
      <th>Chỉ số vàng phải theo dõi</th>
      <th>Khi nào cần nâng lên bậc tiếp theo</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bậc 1 · <code>cuongthai.com</code></strong> (<code>~0,02 tx/s</code>, <code>4 GiB / 5 năm</code>)</td>
      <td>4 bảng trong PostgreSQL sẵn có trên 1 VPS (6 GB RAM) + role/trigger bất biến + sao lưu mã hoá hằng đêm + cron đối soát hằng ngày.</td>
      <td>Chênh lệch Trial Balance (phải = <code>0</code>), độ lệch bảng đệm (<code>0</code>), dung lượng đĩa trống VPS.</td>
      <td>Khi số dòng vượt ~100 triệu hoặc doanh nghiệp cần chuyển đổi dự phòng HA nhiều vùng (multi-AZ).</td>
    </tr>
    <tr>
      <td><strong>Bậc 2 · LabFlow 50 trường</strong> (<code>~2 tx/s</code>, <code>~400 GiB / 5 năm</code>)</td>
      <td>Managed PostgreSQL (Primary + Standby HA) + phân vùng theo tháng trên <code>ledger_entries</code> + <code>4–16</code> sub-accounts cho tài khoản phí/doanh thu nóng.</td>
      <td>Thời gian chờ <code>pg_locks</code> trên <code>account_balances</code>, độ trễ commit <code>p99</code> (&lt;15 ms), số lỗi deadlock (<code>40P01</code>).</td>
      <td>Khi tải ghi trên tài khoản nóng chạm trần IOPS NVMe một primary hoặc chi phí lưu trữ nhiều TB tăng cao.</td>
    </tr>
    <tr>
      <td><strong>Bậc 3 · Fintech tầm trung–lớn</strong> (<code>100+ tx/s</code>, <code>~20 TiB / 5 năm</code>)</td>
      <td>Dịch vụ Sổ cái tách riêng (PostgreSQL phân vùng + mốc chốt kỳ + lưu lạnh Cloudflare R2, hoặc engine chuyên dụng như TigerBeetle) + Transactional Outbox / CDC cho phân tích.</td>
      <td>Kiểm checksum tệp lưu lạnh, độ trễ tách phân vùng, SLA đối soát với sao kê ngân hàng ngoài.</td>
      <td>Phân mảnh theo vùng/cell khi gặp quy định lưu trú dữ liệu theo quốc gia hoặc chạm trần một cụm.</td>
    </tr>
  </tbody>
</table>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>

<ol>
  <li><strong>[Intern / Fresher] &quot;Vì sao không lưu thẳng một cột <code>balance FLOAT</code> trong bảng <code>users</code> rồi chạy <code>UPDATE users SET balance = balance - amount</code> cho nhanh?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Có ba lỗi chí mạng: (1) <code>FLOAT</code> bị sai số dấu phẩy động IEEE 754 (<code>0.1 + 0.2 !== 0.3</code>) — tiền bắt buộc phải lưu bằng số nguyên ở đơn vị nhỏ nhất (<code>BIGINT</code>); (2) ghi đè trực tiếp cột <code>balance</code> xoá sạch dấu vết kiểm toán nên không thể giải thích tiền đi đâu, hoàn tiền ra sao hay chứng minh nguồn gốc tiền; và (3) thiếu cặp đối ứng bút toán kép (<code>SUM(DEBIT) = SUM(CREDIT)</code>) cùng ràng buộc chặt khiến các lỗi như lost update, số tiền âm hay self-transfer có thể âm thầm tạo hoặc làm bốc hơi tiền.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao&quot;:</em> &quot;Nếu tôi giữ <code>balance BIGINT</code> và thêm một bảng log <code>transactions</code> ghi 1 dòng cho mỗi lần cộng/trừ của user thì sao?&quot; → Nhật ký một dòng (single-entry) vẫn không tự kiểm tra được định luật bảo toàn giữa các tài khoản (ví dụ tách tiền khách nạp thật khỏi chi phí khuyến mãi hay thuế VAT); bút toán kép ép mọi vế Có đều có vế Nợ khớp tuyệt đối nên phát hiện lệch sổ ngay lập tức.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chỉ trả lời &quot;đổi sang <code>DECIMAL</code> và bọc trong transaction là đủ&quot; — cách đó chỉ hết trôi float và lost update, vẫn hỏng hoàn toàn kiểm toán, phân loại kế toán và tự kiểm bảo toàn.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 năm] &quot;Ở ví điểm 1:1 của <code>cuongthai.com</code>, vì sao ví người dùng lại xếp vào nhóm Nợ phải trả (<code>LIABILITY</code>) chứ không phải Tài sản (<code>ASSET</code>), và hoàn tiền được ghi thế nào?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Kế toán luôn ghi theo <strong>góc nhìn của nền tảng (công ty)</strong>. Tiền mặt nằm trong tài khoản ngân hàng của <code>cuongthai.com</code> là <strong>Tài sản (Asset)</strong>, còn số điểm trong ví của Cường là tiền công ty đang giữ hộ và vẫn nợ Cường — nên nó là <strong>Nợ phải trả (Liability, bên tự nhiên CREDIT)</strong>. Khi Cường nạp 500k VND: <code>DEBIT asset:bank_clearing 500k</code> và <code>CREDIT liability:user_wallet:cuong 500k</code>. Khi hoàn tiền, ta <strong>tuyệt đối không <code>UPDATE</code> hay <code>DELETE</code></strong> các dòng mua cũ mà ghi một <strong>bút toán đảo (Reversal transaction)</strong> mới lật ngược tất cả các dòng, gắn <code>refund_of_tx_id</code> + <code>reversal_kind = 'FULL'</code> cùng partial unique index <code>WHERE reversal_kind = 'FULL'</code> để giữ trọn lịch sử, chặn hoàn toàn phần hai lần mà vẫn hỗ trợ hoàn tiền một phần.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao&quot;:</em> &quot;Nếu đơn mua gốc 330k tách thành 300k doanh thu thuần + 30k thuế VAT (10%) thì bút toán đảo ghi sao?&quot; → Bút toán đảo lật cả 3 dòng (<code>DEBIT revenue 300k</code>, <code>DEBIT vat_payable 30k</code>, <code>CREDIT user_wallet 330k</code>), thu hồi sạch cả doanh thu lẫn nghĩa vụ thuế trong một giao dịch cân bằng.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Gọi ví người dùng là &quot;Tài sản&quot; hay &quot;Doanh thu&quot; ngay lúc khách mới nạp tiền, hoặc đề xuất chạy <code>DELETE</code> đơn mua cũ khi hoàn tiền.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–3 năm] &quot;Nếu không được tự ý UPDATE số dư mà phải dựa vào bút toán, chạy <code>SELECT SUM()</code> trên hàng triệu dòng chẳng phải sẽ làm treo trang thanh toán sao? Làm sao đọc số dư <code>O(1)</code> mà vẫn an toàn?&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Đúng — chạy <code>SUM()</code> có độ phức tạp <code>O(K)</code> tăng tuyến tính theo lịch sử tài khoản (trên benchmark SQLite cùng tiến trình của bài, mới <code>25.002</code> dòng của một tài khoản mà <code>SUM()</code> đã tốn ~4,2 ms so với tra khoá chính dưới 1 micro-giây; lưu ý trên PostgreSQL qua mạng mỗi truy vấn cộng thêm ~0,2–1 ms RTT nên tỉ lệ thực tế ở 25 nghìn dòng cỡ vài chục lần chứ không tới hàng nghìn, nhưng <code>O(K)</code> vẫn sập khi lên hàng triệu dòng). Trong production, <code>ledger_entries</code> giữ vai trò nguồn sự thật bất biến, còn một bảng chiếu <code>account_balances</code> lưu số dư cộng dồn và chỉ được cập nhật <strong>trong đúng cùng giao dịch ACID</strong> với các dòng bút toán. Lúc thanh toán, hệ thống khoá các dòng liên quan theo thứ tự tăng dần (<code>ORDER BY account_id FOR UPDATE</code> để tránh deadlock), kiểm tra <code>next_balance &gt;= 0</code> cho ví người dùng, chèn bút toán và cập nhật <code>account_balances</code> nguyên tử. Một job đối soát chạy nền liên tục xác minh <code>checkpoint + SUM(id &lt;= last_entry_id) === account_balances.balance_minor</code>.</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao&quot;:</em> &quot;Khi cắt phân vùng <code>ledger_entries</code> 4 năm trước đẩy lên Cloudflare R2 thì đối soát kiểu gì?&quot; → Trước khi tách một phân vùng tháng đã khoá sổ, ghi một dòng <strong>mốc chốt kỳ cuối tháng (closing checkpoint)</strong> bất biến cho từng tài khoản; lúc đó công thức đối soát là <code>checkpoint + SUM(các dòng nóng có checkpoint_entry_id &lt; id &lt;= last_entry_id) === account_balances.balance_minor</code>.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đẩy việc cập nhật <code>account_balances</code> sang worker bất đồng bộ cho ví người dùng (mở ngay lỗ hổng race condition chi tiêu âm ví!) hoặc quên sắp thứ tự <code>account_id</code> trước <code>FOR UPDATE</code> (dính deadlock khi A↔B chuyển tiền qua lại).</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] &quot;Đợt flash sale đạt 1.200 tx/s, 65% đơn hàng cùng cộng vào một tài khoản <code>revenue:course_sales</code> khiến checkout bắt đầu timeout hàng loạt. Hãy chẩn đoán nút thắt và thiết kế phương án gỡ.&quot;</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Đây là nút thắt kinh điển <strong>Tranh chấp khoá dòng trên Tài khoản nóng (Hot Account Row-Lock Contention)</strong>: <code>780 tx/s</code> đang phải xếp hàng tuần tự trên đúng một dòng <code>revenue:course_sales</code> trong <code>account_balances</code>. Ngay cả giao dịch DB nhanh <code>2,5 ms</code> cũng chỉ đạt tối đa <code>1000 / 2,5 = 400 tx/s</code> trên một dòng (và nếu lỡ lọt lời gọi HTTP ngoài vào trong transaction thì tụt còn ~12 tx/s). Gỡ theo 3 tầng: (1) rà soát loại bỏ 100% network I/O ra khỏi <code>BEGIN ... COMMIT</code>; (2) <strong>chia nhỏ tài khoản nóng thành <code>16–32</code> sub-accounts</strong> (<code>revenue:course_sales#00..#15</code> chọn theo <code>hash(tx_key) % N</code>), nâng cận trên lý thuyết của trần khoá lên tối đa <code>N×</code> (thông lượng thật phải đo tải trên PostgreSQL dưới giới hạn WAL/IOPS) còn báo cáo cộng gộp toàn bộ bucket; và (3) vì tài khoản doanh thu/thu hộ nội bộ không bao giờ cần kiểm tra chặn âm, có thể bỏ khoá đồng bộ <code>account_balances</code> trên chúng và cộng dồn bất đồng bộ theo micro-batch (chỉ đẩy mốc an toàn <code>last_entry_id</code> nhỏ hơn các giao dịch ghi đang mở — hoặc quét lại có độ trễ an toàn — để không bỏ sót dòng commit sai thứ tự).</li>
      <li><em>Câu hỏi đào sâu &quot;Vì sao&quot;:</em> &quot;Chia sub-account có phá vỡ Bảng cân đối thử hay kiểm toán bút toán kép không?&quot; → Hoàn toàn không: mỗi sub-account là một tài khoản <code>REVENUE</code> hợp lệ trong Chart of Accounts, mỗi giao dịch vẫn giữ chặt <code>SUM(DEBIT) === SUM(CREDIT)</code>, và tổng doanh thu là tổng chính xác của nhóm tài khoản con đó.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đề xuất thêm read replica cho CSDL (không giúp gì cho khoá ghi trên một dòng ở primary!) hoặc đòi bỏ giao dịch ACID chuyển sang nhất quán cuối cùng cho ví người dùng (mở toang lỗi double-spend).</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước cả 3 demo trên máy của bạn</h3>

<p>Yêu cầu: <strong>Node.js 22.13+</strong> (<code>node:sqlite</code> chạy không cần cờ từ Node 22.13 / 23.4; nếu máy bạn dùng Node 22.5–22.12 hãy thêm cờ <code>--experimental-sqlite</code>; máy soạn chạy Node v26.8.1). Cả 3 script chỉ dùng module chuẩn có sẵn trong Node — không cần cài gói npm, không cần Docker và không mở cổng mạng. Đứng tại thư mục gốc dự án, chạy lần lượt:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bang uoc luong: tang truong so cai 5 nam, tran khoa Hot Account &amp; chi phi PG vs Cloudflare R2</span>
node chay/sysd-8-1-so-cai/01-uoc-luong-so-cai-va-chi-phi.mjs

<span class="tok-comment"># 2. Chung minh chay that 4 tham hoa cua bang wallets ngay tho: float drift, lost update, self-transfer, so am</span>
node chay/sysd-8-1-so-cai/02-loi-update-balance-va-float.mjs

<span class="tok-comment"># 3. Vi diem 1:1 cua cuongthai.com tren node:sqlite: 4 bang chuan, trigger bat bien, audit &amp; chia 16 sub-account</span>
node chay/sysd-8-1-so-cai/03-so-cai-vi-diem-cuongthai.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Đẩy bảng ước lượng lên quy mô fintech 300 tx/s và đỉnh flash sale 3.000 tx/s:</strong> Chạy <code>FINTECH_TPS=300 HOT_MONTHS=6 TARGET_PEAK_TPS=3000 node chay/sysd-8-1-so-cai/01-uoc-luong-so-cai-va-chi-phi.mjs</code>. Xác nhận dung lượng 5 năm chạm <strong><code>59.950,4 GiB</code></strong> (<code>$14.987,61/tháng</code> nếu giữ nóng hết) trong khi giữ nóng <code>6 tháng</code> + lưu lạnh <code>54 tháng</code> trên R2 giảm chi phí <strong><code>88,8%</code></strong> xuống còn <code>$1.676,81/tháng</code> — và ngay cả khoá dòng siêu nhanh <code>0,8 ms</code> lúc này cũng nghẽn ở <code>1.950 tx/s</code> trên tài khoản nóng, đòi ít nhất <strong><code>4</code> sub-accounts</strong> (hoặc <code>8</code> sub-accounts ở mức <code>2,5 ms</code>).</li>
  <li><strong>Phóng đại lỗi trôi dấu phẩy động IEEE 754 và mất tiền khi chia hoá đơn:</strong> Chạy <code>NUM_FLOAT_OPS=100000 SPLIT_TOTAL_VND=250000 SPLIT_PEOPLE=7 node chay/sysd-8-1-so-cai/02-loi-update-balance-va-float.mjs</code>. Quan sát tổng float trôi thành <code>10000.0000000188</code> trong khi <code>BigInt</code> lệch đúng <code>0</code>, và cách chia làm tròn thô làm bốc hơi <strong><code>2 VND</code></strong> (<code>35.714 × 7 = 249.998</code>) so với chia bảo toàn số dư <code>[35715, 35715, 35714, 35714, 35714, 35714, 35714]</code> tổng đúng <code>250.000</code>.</li>
  <li><strong>Gấp đôi bài đo SQLite lên 100.000 dòng và 32 sub-account:</strong> Chạy <code>BENCH_ENTRIES=100000 SHARD_BUCKETS=32 SHARD_TX_COUNT=8000 node chay/sysd-8-1-so-cai/03-so-cai-vi-diem-cuongthai.mjs</code>. Xác nhận <code>account_balances</code> vẫn khớp <code>SUM(ledger_entries)</code> 100% (<code>50.000.000 VND</code>, <code>Drift = 0</code>) trong khi <code>SUM()</code> trên <code>50.002</code> dòng của <code>revenue:course_sales</code> tăng gấp đôi (tổng 200 lần đọc: ~<code>1.762 ms</code> (<code>≈8,8 ms/lần</code>) so với ~<code>0,14 ms</code> (<code>≈0,0007 ms/lần</code>) tra <code>O(1)</code> cùng tiến trình — minh hoạ <code>O(K)</code> vs <code>O(1)</code>; lưu ý độ trễ mạng trên PostgreSQL làm tỉ lệ thực tế nhỏ hơn nhiều), và <code>32</code> sub-accounts phân bổ tải đều (<code>max 291</code> so với <code>8.000</code> lượt/bucket, giảm tải đỉnh mỗi bucket <code>27,5×</code>) với tổng doanh thu cộng gộp khớp <code>2.400.000.000 VND</code>.</li>
  <li><strong>Câu hỏi thiết kế tự kiểm (hãy tự viết bút toán trước khi xem đáp án mẫu bên dưới):</strong> Giả sử <code>cuongthai.com</code> mở thêm <em>hoa hồng giới thiệu (affiliate)</em>: khi An mua khoá học giá <code>440.000 VND</code> (<code>400.000</code> doanh thu thuần + <code>10%</code> VAT = <code>40.000</code>) qua link giới thiệu của Cường, Cường được hưởng <code>20%</code> doanh thu thuần (<code>20% × 400.000 = 80.000</code> điểm) vào ví. Hãy viết chính xác các dòng <code>DEBIT</code> và <code>CREDIT</code> cho nghiệp vụ này (1 giao dịch hoặc 2 giao dịch liên kết), kiểm chứng <code>SUM(DEBIT) === SUM(CREDIT)</code>, và nêu cách xử lý nếu 3 ngày sau An xin hoàn tiền toàn phần.</li>
</ol>
<p><strong>Tự kiểm (Mục 4 — đáp án tham khảo):</strong> Ghi rõ ràng 5 dòng (hoặc 2 giao dịch nguyên tử liên kết chung mã đơn hàng): <strong>Nhánh mua khoá học:</strong> <code>DEBIT liability:user_wallet:an 440.000</code> · <code>CREDIT revenue:course_sales 400.000</code> · <code>CREDIT liability:vat_payable 40.000</code>; <strong>Nhánh hoa hồng giới thiệu:</strong> <code>DEBIT expense:affiliate_commission 80.000</code> · <code>CREDIT liability:user_wallet:cuong 80.000</code> (tốt hơn nữa ở production: ghi vào tài khoản chờ <code>liability:affiliate_pending:cuong</code> trong suốt cửa sổ 7 ngày hoàn tiền, hết hạn mới giải ngân sang ví chi tiêu của Cường!). Kiểm tổng: <code>DEBIT = 440.000 + 80.000 = 520.000 === CREDIT = 400.000 + 40.000 + 80.000 = 520.000</code>. Nếu An hoàn tiền sau 3 ngày, ghi một <strong>bút toán đảo (Reversal)</strong> lật ngược cả nhánh mua hàng lẫn nhánh hoa hồng chờ — nhờ giữ hoa hồng trong <code>affiliate_pending</code>, Cường không thể rút trước khi hết hạn hoàn tiền.</p>
<p><strong>Đạt khi:</strong> Cả 3 script kết thúc với mã thoát <code>0</code> ở cả tham số mặc định lẫn ghi đè, Demo 3 in <code>BI CHAN DUNG</code> cho toàn bộ kịch bản phá hoại, <code>Total DEBIT == Total CREDIT? true | Drift = 0</code> và <code>khop 100% goc? true</code>, đồng thời bút toán Mục 4 của bạn cân bằng chính xác tới từng 1 VND.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Double-Entry Ledger (Sổ cái bút toán kép)</span><span class="v">Mô hình dữ liệu kế toán trong đó mọi giao dịch ghi ít nhất hai dòng cân bằng (<code>SUM(DEBIT) === SUM(CREDIT)</code> theo từng currency), ép định luật bảo toàn tiền trên toàn hệ thống.</span></div>
  <div class="kv"><span class="k">Append-Only Immutability (Bất biến chỉ ghi thêm)</span><span class="v">Các dòng trong <code>ledger_entries</code> không bao giờ bị <code>UPDATE</code>, <code>DELETE</code> hay <code>TRUNCATE</code>; sai sót và hoàn tiền được ghi bằng bút toán điều chỉnh hoặc bút toán đảo mới để giữ nguyên lịch sử kiểm toán.</span></div>
  <div class="kv"><span class="k">Chart of Accounts (Danh mục tài khoản)</span><span class="v">Bảng hệ thống hoá toàn bộ tài khoản sổ cái chia theo 5 nhóm (<code>ASSET</code>, <code>LIABILITY</code>, <code>EQUITY</code>, <code>REVENUE</code>, <code>EXPENSE</code>), quy định bên tự nhiên và luật chặn số dư âm.</span></div>
  <div class="kv"><span class="k">Minor Units / <code>BIGINT</code> (Đơn vị tiền nguyên nhỏ nhất)</span><span class="v">Lưu số tiền bằng số nguyên theo đơn vị nhỏ nhất không chia được nữa của chuẩn ISO 4217 (vd 1 VND hoặc 1 xu USD) để triệt tiêu hoàn toàn sai số dấu phẩy động IEEE 754.</span></div>
  <div class="kv"><span class="k">Trial Balance (Bảng cân đối thử)</span><span class="v">Phép kiểm tra toàn hệ thống cộng toàn bộ các dòng Nợ (DEBIT) so với toàn bộ các dòng Có (CREDIT) theo từng currency; bắt ngay lỗi lệch tổng nhưng không bắt được lỗi ghi cân tổng mà nhầm tài khoản.</span></div>
  <div class="kv"><span class="k">Synchronized Balance Cache (Bảng đệm số dư đồng bộ)</span><span class="v">Bảng chiếu dẫn xuất (<code>account_balances</code>) được cập nhật nguyên tử trong cùng giao dịch ACID với <code>ledger_entries</code>, vừa đọc <code>O(1)</code> vừa khoá dòng chặn số dư âm mà vẫn dựng lại 100% từ mốc chốt kỳ + các dòng sau mốc.</span></div>
  <div class="kv"><span class="k">Reversal Transaction (Bút toán đảo)</span><span class="v">Giao dịch cân bằng mới lật ngược chiều <code>DEBIT</code>/<code>CREDIT</code> của giao dịch gốc (liên kết qua <code>refund_of_tx_id</code> + <code>reversal_kind</code>, kèm partial unique index <code>WHERE reversal_kind = 'FULL'</code> để chặn hoàn toàn phần hai lần mà vẫn cho phép hoàn một phần) mà không sửa quá khứ.</span></div>
  <div class="kv"><span class="k">Hot Account Sub-account Sharding (Chia tài khoản nóng thành tài khoản con)</span><span class="v">Tách một tài khoản hệ thống chịu tải ghi cao (như <code>revenue:course_sales</code>) thành <code>N</code> tài khoản con giống nhau (<code>#00..#15</code>) để phân bổ đều tải ghi và nâng cận trên lý thuyết của trần khoá lên tối đa <code>N×</code> rồi cộng gộp khi lên báo cáo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tuyệt đối không quản lý tiền thật hay ví điểm 1:1 bằng cột <code>balance</code> ghi đè và <code>FLOAT</code>:</strong> Demo 2 chứng minh thiết kế ngây thơ bị trôi <code>0.1 + 0.2</code>, làm bốc hơi tiền khi chia hoá đơn, dính lost update cho rút vượt số dư, bị lỗ hổng self-transfer tự in tiền và xoá sạch dấu vết kiểm toán.</li>
  <li><strong>Ép định luật bảo toàn bút toán kép đơn-tiền tệ ngay tại ranh giới CSDL:</strong> Ghi mọi biến động tài chính bằng <code>&gt;= 2</code> dòng bất biến trong cùng một currency dùng <code>DEBIT</code>/<code>CREDIT</code> và số nguyên dương (<code>BIGINT CHECK (amount_minor &gt; 0)</code>) sao cho <code>SUM(DEBIT) === SUM(CREDIT)</code> theo từng currency và <code>Assets + Expenses === Liabilities + Equity + Revenue</code>.</li>
  <li><strong>Đứng ở góc nhìn công ty khi thiết kế ví <code>cuongthai.com</code>:</strong> Tiền mặt ngân hàng là <code>ASSET</code> (DEBIT-normal), ví điểm 1:1 của học viên là <code>LIABILITY</code> (CREDIT-normal, <code>allow_negative = FALSE</code>), bán khoá học tách <code>REVENUE</code> + <code>LIABILITY (VAT)</code>, tặng điểm ghi vào <code>EXPENSE</code>, còn hoàn tiền dùng <strong>bút toán đảo</strong> (<code>refund_of_tx_id</code> + <code>reversal_kind</code>) thay vì <code>UPDATE</code>/<code>DELETE</code>.</li>
  <li><strong>Giữ <code>ledger_entries</code> làm nguồn sự thật, đọc <code>O(1)</code> từ <code>account_balances</code>:</strong> Cập nhật bảng đệm số dư trong đúng cùng giao dịch ACID (kèm khoá dòng sắp thứ tự <code>ORDER BY account_id FOR UPDATE</code>) biến phép quét <code>O(K)</code> thành tra cứu <code>O(1)</code> (Demo 3 đo ~<code>4,2 ms</code> so với dưới 1 micro-giây cùng tiến trình ở <code>25.002</code> dòng/tài khoản, lệch <code>0</code>; trên PostgreSQL qua mạng RTT kéo tỉ lệ thực tế về cỡ vài chục lần nhưng <code>O(K)</code> vẫn tăng tuyến tính ở quy mô lớn).</li>
  <li><strong>Tôn trọng vật lý khoá dòng của Hot Account:</strong> Không bao giờ đặt lời gọi HTTP bên ngoài vào trong giao dịch sổ cái (một lệnh <code>80 ms</code> kéo thông lượng sập còn <code>12,5 tx/s</code>); lúc tải đỉnh hãy chia tài khoản hệ thống thành <code>4–32</code> sub-accounts để phân bổ tải đều (cận trên lý thuyết tối đa <code>N×</code>; thông lượng thật đo trên PostgreSQL) hoặc cộng dồn bất đồng bộ cho tài khoản không cần chặn âm theo mốc an toàn <code>last_entry_id</code>.</li>
  <li><strong>Chọn hạ tầng bằng con số trước:</strong> Ví điểm 1:1 của <code>cuongthai.com</code> 5 năm chỉ tốn <code>4,0 GiB</code> trên chính VPS PostgreSQL sẵn có, còn quy mô fintech <code>100 tx/s</code> (~<code>19,5 TiB</code>) tiết kiệm tới <strong><code>78,9%</code></strong> chi phí lưu trữ (<code>$4.995,87 → $1.051,93/tháng</code>) nhờ phân vùng theo tháng và đẩy kỳ đã khoá sổ (kèm closing checkpoint) sang Cloudflare R2.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking (Khoá tường minh)</span><span class="lc-sub">Tài liệu chuẩn về khoá dòng <code>FOR UPDATE</code>, hàng đợi chờ khoá và cách tránh deadlock khi khoá nhiều tài khoản sổ cái cùng lúc.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Ràng buộc, Trigger &amp; Phân vùng</span><span class="lc-sub">Cẩm nang chính thức về ràng buộc <code>CHECK</code>, constraint trigger <code>DEFERRABLE INITIALLY DEFERRED</code> ép tổng bằng 0 lúc <code>COMMIT</code> và phân vùng bảng theo tháng.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API thanh toán tin cậy với Idempotency</span><span class="lc-sub">Cách nền tảng thanh toán thật kết hợp idempotency key với giao dịch CSDL ACID để mạng gửi lại không bao giờ ghi trùng giao dịch tiền.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API — node:sqlite &amp; BigInt</span><span class="lc-sub">Tài liệu tham khảo cho module SQLite tích hợp <code>DatabaseSync</code> dùng trong Demo 2–3 và cách xử lý số nguyên lớn vượt <code>Number.MAX_SAFE_INTEGER</code>.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.2 — Payment state machines and external providers|||8.2 — Máy trạng thái thanh toán và cổng bên ngoài",
      slug: "sysd-8-2-luong-thanh-toan",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế máy trạng thái thanh toán (pending → succeeded/failed/expired), xử lý cuộc đua webhook đến trước/sau redirect và expiry, tích hợp đa cổng VNPay/MoMo/Stripe qua tầng Adapter và nối chuẩn vào sổ cái bút toán kép.",
      content: `
${G08_2}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2 · Case study: payments and wallets</span>
<h2>A payment is not a single HTTP call: mastering state machines and external providers</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>, you built a double-entry ledger so money already inside your system never drifts or disappears. Now step one stage earlier: what happens during the risky minutes between a user clicking <strong>Pay 300,000 VND</strong> on <code>cuongthai.com</code> (or paying a lab fee in <strong>LabFlow</strong>) and an external gateway confirming the transfer? The browser can close, networks drop packets, webhooks arrive before redirects or after an order has expired. By the end of this lesson, you will design a concurrency-safe payment state machine, separate <code>Payment Intent</code> from <code>Payment Attempt</code>, wire it cleanly into your double-entry ledger, and isolate VNPay, MoMo, Stripe, and VietQR behind a clean Provider Adapter.</p>

<h3>1. Why external payments are always asynchronous: everyday analogy and three naive disasters</h3>
<p>Think of online payment like paying by bank transfer or card at a busy restaurant where the card terminal belongs to an outside bank. Your waiter (your backend) writes a numbered slip marked <strong>WAITING</strong> (<code>PENDING</code>) and sends the customer over to the bank counter (VNPay, MoMo, or Stripe). From that second on, two completely independent paths race back to your kitchen:</p>
<ul>
  <li><strong>Path 1 — The customer walks back to the table (Browser Redirect / Return URL):</strong> untrusted, fragile, and optional. The customer might sprint back and shout &quot;I already paid!&quot; before the bank terminal beeps, might lie about the receipt, or might walk straight out to the parking lot after paying (closing the browser tab or losing 4G) and never return to your page at all.</li>
  <li><strong>Path 2 — The bank terminal beeps directly at the cashier (Server-to-Server Webhook / IPN):</strong> cryptographically signed, independent of the browser, and delivered <em>at-least-once</em> (meaning it can arrive twice, arrive out of order, arrive before the customer walks back, or be delayed/lost if your server is restarting).</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6 — Designing webhooks (2): the receiver</a> and <a href="/courses/api-design/learn?lessonSlug=api-10-4-webhook">10.5 — The sender</a>: verifying HMAC signatures on the raw request body, returning <code>2xx</code> fast, and pushing heavy work onto a queue. We will not repeat basic webhook receiver mechanics here; instead, we go deeper into the <strong>system-level payment state machine</strong>, races between redirect/webhook/expiry jobs, active status polling when webhooks vanish, multi-provider adapter design, and atomic handoff into the double-entry ledger from Lesson 8.1.</p></div>

<p>In student capstone projects (like SWP391) and early startups, the most common payment bug looks harmless during local testing: the developer writes <code>GET /payment/return?orderId=...&amp;status=00</code>, sees <code>status=00</code> on the URL bar, and immediately runs <code>UPDATE wallets SET balance = balance + amount</code>. In production, that single shortcut triggers three failures at once:</p>
<ol>
  <li><strong>Free money by URL forgery:</strong> anyone can open DevTools or type <code>?orderId=123&amp;status=00</code> in the address bar without touching the bank.</li>
  <li><strong>Double or triple top-up:</strong> the user hits F5 on the thank-you page, or the browser redirects and then the webhook arrives — crediting the wallet multiple times.</li>
  <li><strong>Paid but never credited:</strong> the user pays on their banking app, their phone switches from Wi-Fi to 4G and drops the redirect, so <code>/payment/return</code> is never called and the customer loses real money while support gets an angry ticket.</li>
</ol>

<div class="note-ct"><strong>Real context on <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> sits behind Cloudflare → nginx → Docker on a single 6 GB RAM VPS. Remember two real operational facts from our environment: Cloudflare cuts any HTTP request running past roughly <strong>100–125 seconds</strong> (HTTP <code>524</code>), and on <strong>18/08/2026</strong> a wrong Dockerfile caused a <strong>~7-minute 502 outage</strong>. A user takes 30–300 seconds to open a banking app, approve an OTP, and scan a QR code — so you can <em>never</em> hold an HTTP request open waiting for payment, and you can <em>never</em> assume your server will be up 100% of the time when a gateway fires its webhook.</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Create</span><span class="lz-t">Intent &amp; Attempt</span><span class="lz-d">Backend writes <code>CREATED</code> in DB, closes transaction, calls gateway API with strict timeout, updates to <code>PENDING</code>, and returns checkout URL.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Pay</span><span class="lz-t">Customer at gateway</span><span class="lz-d">User leaves your app for VNPay/MoMo/Stripe/banking app (30s–15m). Your server holds zero connections open.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Confirm</span><span class="lz-t">Webhook vs Redirect</span><span class="lz-d">Redirect only reads DB for UI. Signed Webhook/IPN (or Active Poller if webhook is lost) drives the state transition to <code>SUCCEEDED</code> or <code>FAILED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Settle</span><span class="lz-t">Atomic Ledger + Outbox</span><span class="lz-d">Inside one ACID transaction: guard <code>PENDING → SUCCEEDED</code>, post balanced double-entry rows (Lesson 8.1), and enqueue receipt/unlock events.</span></div>
</div>

<h3>2. Numbers first: state write QPS, Little&apos;s Law connection exhaustion, and storage costs</h3>
<p>Before drawing a single table, calculate the load and failure math. Notice a trap that trips up backend engineers moving from low-traffic sites to real checkout spikes: <strong>payment traffic is rarely your highest QPS endpoint, yet it is the easiest endpoint to take down your entire database</strong> because it calls slow external HTTP APIs.</p>
<p>Let us run a back-of-the-envelope sizing script (<code>chay/sysd-8-2-luong-thanh-toan/01-uoc-luong-luong-thanh-toan.mjs</code>) across three scales — <code>cuongthai.com</code> (200 intents/day), <strong>LabFlow AI across 50 universities</strong> (8,000 intents/day), and a mid-sized commerce/wallet platform (200,000 intents/day) — and apply <strong>Little&apos;s Law</strong> (<code>L = λ × W</code>, from <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Lesson 1.2</a>) to see what happens to a 30-connection PostgreSQL pool when an external gateway slows down:</p>

<pre><code class="language-javascript">// chay/sysd-8-2-luong-thanh-toan/01-uoc-luong-luong-thanh-toan.mjs (key formulas)
const webhookPayloadBytesPerIntent = WEBHOOKS_PER_INTENT * WEBHOOK_PAYLOAD_BYTES;
const bytesPerIntentTotal =
  INTENT_ROW_BYTES +
  ATTEMPTS_PER_INTENT * ATTEMPT_ROW_BYTES +
  EVENTS_PER_INTENT * EVENT_ROW_BYTES +
  webhookPayloadBytesPerIntent; // webhook_payloads (raw body) is 49.6%; webhook_inbox is separate and tiny

// Part B: Little's Law (L = lambda * W) during a 40 intent/s flash-sale spike (pool = 30)
for (const wMs of [150, 400, 1_000, 4_000, 12_000]) {
  const activeConns = PEAK_INTENTS_PER_SEC * (wMs / 1000);
  // If activeConns &gt;= DB_POOL_MAX (30), checkout starves every other query on the database!
}
// Correct pattern: commit DB in ~8 ms before calling external HTTP -&gt; L = 40 * 0.008 = 0.32 conns</code></pre>

<div class="out">=== UOC LUONG HE THONG LUONG THANH TOAN &amp; CONG BEN NGOAI ===
Gia dinh chung: YEARS=5, PEAK_MULT=8x, Pheu=65% SUCCEEDED / 10% FAILED / 25% EXPIRED
Gia dinh ban ghi: 1.18 attempt/intent, 3.4 state_events/intent, 1.15 webhooks/intent
Kich thuoc uoc luong: intent=420B, attempt=680B, event=260B, webhook_payloads=1800B

--- PHAN A: QPS &amp; DUNG LUONG 5 NAM THEO 3 QUY MO ---
Tong byte trung binh moi Payment Intent (4 bang du lieu chinh): 4,176 bytes

[cuongthai.com (1 VPS 6 GB)] — 200 intent/ngay
  QPS tao intent: TB 0.0023/s | Dinh (8x): 0.02/s
  Tong luot ghi trang thai luc dinh (4 bang): 0.12 writes/s
  Sau 5 nam: 365,000 intents -&gt; 1.42 GiB (trong do webhook_payloads chiem 49.6%)
[LabFlow AI (50 truong)] — 8,000 intent/ngay
  QPS tao intent: TB 0.0926/s | Dinh (8x): 0.74/s
  Tong luot ghi trang thai luc dinh (4 bang): 4.99 writes/s
  Sau 5 nam: 14,600,000 intents -&gt; 56.79 GiB (trong do webhook_payloads chiem 49.6%)
[San thuong mai / vi tam trung] — 200,000 intent/ngay
  QPS tao intent: TB 2.3148/s | Dinh (8x): 18.52/s
  Tong luot ghi trang thai luc dinh (4 bang): 124.63 writes/s
  Sau 5 nam: 365,000,000 intents -&gt; 1419.70 GiB (trong do webhook_payloads chiem 49.6%)

Chi phi luu tru quy mo tam trung (1419.7 GiB / 5 nam):
  Giu nong 100% tren Managed PG SSD ($0.25/GiB-thang): $354.92/thang
  Chi day raw webhook_payloads cu (&gt;12 thang) sang R2 nen 0.2x: $215.88/thang (tiet kiem 39.2%)
  Day TOAN BO du lieu cu (ca 4 bang &gt;12 thang) sang R2 nen 0.2x: $74.39/thang (tiet kiem 79.0%)

--- PHAN B: DINH LUAT LITTLE (L = lambda * W) — FLASH-SALE 40 intent/s, DB POOL = 30 ---
(Doi chieu: o dinh thuong ngay 18.52 intent/s cua san tam trung, pool 30 can o W &gt;= 1,620 ms)
Kich ban 1 (SAI): Mo BEGIN PostgreSQL roi goi API cong thanh toan trong khi giu ket noi DB
  Do tre cong ngoai W =   150 ms -&gt; L =   6.0 ket noi DB giu cung luc | Con du
  Do tre cong ngoai W =   400 ms -&gt; L =  16.0 ket noi DB giu cung luc | Con du
  Do tre cong ngoai W =  1000 ms -&gt; L =  40.0 ket noi DB giu cung luc | CAN POOL -&gt; 502/504 DAY CHUYEN!
  Do tre cong ngoai W =  4000 ms -&gt; L = 160.0 ket noi DB giu cung luc | CAN POOL -&gt; 502/504 DAY CHUYEN!
  Do tre cong ngoai W = 12000 ms -&gt; L = 480.0 ket noi DB giu cung luc | CAN POOL -&gt; 502/504 DAY CHUYEN!

Kich ban 2 (DUNG): Dong transaction DB (W_db = 8 ms) truoc khi goi HTTP cong ngoai
  Du cong ngoai lag 12,000 ms, so ket noi DB giu cung luc van chi la L = 0.32 / 30 ket noi!

--- PHAN C: TAI QUET DON TREO (POLL sau 3p, EXPIRE = 15p + 2p an han, 2 lan query/don bo do, quet moi 60s) ---
[cuongthai.com (1 VPS 6 GB)]
  Dong PENDING luc dinh (cua so 17p): uoc luong thuc te ~6 dong (25% bo do + 75% chot TB 1.5p) | can tren ~19 dong
  Luu luong goi API Query cua cong (don bo do x2 + 2% mat webhook x1): ~0.010 req/s
[LabFlow AI (50 truong)]
  Dong PENDING luc dinh (cua so 17p): uoc luong thuc te ~239 dong (25% bo do + 75% chot TB 1.5p) | can tren ~756 dong
  Luu luong goi API Query cua cong (don bo do x2 + 2% mat webhook x1): ~0.381 req/s
[San thuong mai / vi tam trung]
  Dong PENDING luc dinh (cua so 17p): uoc luong thuc te ~5,972 dong (25% bo do + 75% chot TB 1.5p) | can tren ~18,889 dong
  Luu luong goi API Query cua cong (don bo do x2 + 2% mat webhook x1): ~9.537 req/s</div>

<div class="callout warn"><p><strong>Explicit assumptions &amp; measurement note:</strong> Output above was executed on the authoring machine (macOS arm64, Node v26.8.1). Every row-size, funnel ratio (65%/10%/25%), average settlement time for completed intents (1.5 min), raw body size in <code>webhook_payloads</code> (1,800 B), Managed PG SSD price ($0.25/GiB-month), and R2 price ($0.015/GiB-month) is a transparent back-of-the-envelope assumption you can override via environment variables in Practice step 1.</p></div>

<p>Read four architectural decisions straight out of those numbers:</p>
<ol>
  <li><strong>Never hold a DB transaction open across an external gateway HTTP call:</strong> under a <strong>40 checkouts/second flash-sale spike</strong> (~2.2× the mid-scale regular peak of 18.52/s), the moment VNPay or Stripe slows from 150 ms to just 1,000 ms, Little&apos;s Law demands <code>L = 40</code> simultaneous DB connections — exhausting a 30-connection pool and taking down login, course browsing, and webhooks across your entire app (even at the regular 18.52/s peak, a 30-connection pool runs dry at ~1.62 s latency). Closing the DB transaction in ~8 ms before the HTTP call keeps DB occupancy at <code>0.32</code> connections even if the gateway stalls for 12 seconds.</li>
  <li><strong><code>webhook_payloads</code> (raw bodies + headers) is almost half (49.6%) of your payment storage:</strong> keep the global deduplication key table <strong><code>webhook_inbox</code></strong> tiny and <em>unpartitioned</em> (so its primary key blocks duplicates across month boundaries), and separate heavy raw payloads into <strong><code>webhook_payloads</code></strong> partitioned monthly for archival to compressed Cloudflare R2 after 12 months. Notice two distinct 5-year cost-saving figures at 200k intents/day ($354.92/month all-hot): <strong>archiving only old raw <code>webhook_payloads</code> to R2</strong> saves <strong>~39.2%</strong> ($354.92 → $215.88/month, keeping the 3 core transactional tables hot on PostgreSQL for instant lookups), whereas <strong>archiving all 4 tables older than 12 months</strong> to compressed R2 saves <strong>79.0%</strong> ($354.92 → $74.39/month).</li>
  <li><strong>Partial indexes make both your sweeper and poller nearly free:</strong> even at 200,000 intents/day (365 million rows over 5 years), the worst-case upper bound in a 17-minute peak window is ~18,889 rows (if zero orders settled), while the <strong>realistic backlog accounting for abandonment is only ~5,972 <code>PENDING</code> rows</strong> (25% abandoned orders staying the full 17 min ≈ 4,722 rows, plus 75% settling in ~1.5 min avg ≈ 1,250 rows). Putting a partial index <code>WHERE status = &apos;PENDING&apos;</code> on <code>payment_intents</code> (for Expiry Sweeper) and <code>WHERE status IN (&apos;AWAITING_CUSTOMER&apos;, &apos;UNKNOWN_TIMEOUT&apos;)</code> on <code>payment_attempts</code> (for Active Poller) keeps both indexes inside a few MB of RAM instead of scanning hundreds of millions of historical rows.</li>
  <li><strong>Watch the gateway&apos;s Query API rate limit:</strong> at 200,000 intents/day, querying abandoned orders twice plus 2% lost webhooks generates ~9.5 req/s to the gateway&apos;s inquiry API. Never poll every 10 seconds unconditionally; use spaced checkpoints (e.g., +3 min and +17 min right before expiring) and apply backoff.</li>
</ol>

<h3>3. Designing the payment state machine: separating Intent from Attempt, transition rules, and invariants</h3>
<p>A subtle modeling mistake breaks almost every first payment system: putting <code>provider</code>, <code>provider_tx_id</code>, and <code>payment_status</code> directly as columns on the <code>orders</code> table. Why does that collapse on day one?</p>
<p>Imagine Cường buys a 300,000 VND course package on <code>cuongthai.com</code>. First, he clicks <strong>MoMo</strong>, but his MoMo wallet only has 50,000 VND so the attempt fails. Two minutes later, on the same checkout screen, he picks <strong>VNPay</strong> and pays successfully. If you only stored one <code>provider_tx_id</code> on <code>orders</code>, the VNPay attempt overwrote MoMo&apos;s reference — so when a delayed MoMo failure webhook arrives 30 seconds later, you either cannot match it or worse, it corrupts the order! Even more dangerously, if the customer opened two tabs and started both MoMo and VNPay simultaneously, one column cannot track both in-flight calls.</p>
<p>The clean production model splits a payment into <strong>two nested state machines</strong>:</p>
<ul>
  <li><strong><code>payment_intents</code> (one per order / top-up goal):</strong> answers <em>&quot;Has the user paid 300,000 VND for Order #42 yet?&quot;</em> Lifecycle: <code>CREATED → PENDING → SUCCEEDED | FAILED | EXPIRED | CANCELED</code>, with an explicit escalation state <code>MANUAL_REVIEW</code> for anomalies (such as a late <code>SUCCEEDED</code> webhook arriving after <code>EXPIRED</code>). From <code>FAILED</code>, the user can initiate a fresh attempt, moving the Intent back to <code>PENDING</code>.</li>
  <li><strong><code>payment_attempts</code> (one per concrete gateway invocation):</strong> answers <em>&quot;What happened on attempt #1 with MoMo (ref <code>momo_991</code>) and attempt #2 with VNPay (ref <code>vnp_1001</code>)?&quot;</em> Lifecycle: <code>INITIATED → AWAITING_CUSTOMER → SUCCEEDED | FAILED | EXPIRED | UNKNOWN_TIMEOUT | CAPTURED_DUPLICATE</code> (where <code>CAPTURED_DUPLICATE</code> records a real duplicate charge on Attempt #2 so it can be queued for automatic refund).</li>
</ul>

<div class="callout ok"><p>↪ Related background-job concept covered in <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3 — Background jobs: states, retries, and orphans</a>: you saw a 4-state job machine (<code>PENDING → PROCESSING → READY | FAILED</code>) for video transcoding. Money adds two stricter rules that video jobs do not have: (1) a <strong>timeout on a direct-charge API call is NOT a failure</strong> (you cannot safely retry under a new reference without first checking whether the bank already charged the card), and (2) <strong>two attempts for the same Intent must never both credit the wallet</strong>.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Non-terminal / Retryable states</span><span class="lz-v"><code>CREATED</code> (saved locally before calling gateway), <code>PENDING</code> (at least one open Attempt waiting for external result), and <code>FAILED</code> (all Attempts failed; the customer can start a fresh Attempt back to <code>PENDING</code>, or if a delayed <code>SUCCEEDED</code> webhook arrives it transitions to <code>SUCCEEDED</code>/<code>MANUAL_REVIEW</code> — real money is never silently dropped).</span></div>
  <div class="lz-layer"><span class="lz-k">Ambiguous state</span><span class="lz-v"><code>UNKNOWN_TIMEOUT</code> (on Attempt): your HTTP call to the gateway timed out or dropped before receiving a response. For <strong>direct-charge APIs</strong> (Stripe confirm, saved-card token charge), it is <strong>forbidden</strong> to assume <code>FAILED</code> — retry with the exact same <code>Idempotency-Key</code> (if supported, like Stripe) or call <code>queryStatus</code> with the original reference. For <strong>Redirect checkout URL creation</strong>, no money was deducted yet: call <code>queryStatus</code> on the old ref and create a new Attempt safely.</span></div>
  <div class="lz-layer"><span class="lz-k">Terminal &amp; Terminal-with-exception</span><span class="lz-v"><code>SUCCEEDED</code> (strict terminal: ledger posted once; refunds/disputes use dedicated reversal entries) and <code>CANCELED</code> (strict terminal). <code>EXPIRED</code> (closed after TTL + grace window) is <strong>terminal with a single explicit exception</strong>: normal transitions are blocked, leaving only one escape path <code>EXPIRED → MANUAL_REVIEW</code> if a late <code>SUCCEEDED</code> webhook arrives.</span></div>
  <div class="lz-layer"><span class="lz-k">Anomaly escape hatch</span><span class="lz-v"><code>MANUAL_REVIEW</code> (or flag <code>needs_manual_review = true</code>) paired with Attempt state <code>CAPTURED_DUPLICATE</code> and the <code>refund_requests</code> queue: triggered when real money arrives after <code>EXPIRED</code> or when a second Attempt also captures money (Double Capture). Fires a P1 alert + automatic refund queue — never silently dropped.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>From status (Intent)</th>
      <th>Incoming trigger / target</th>
      <th>Allowed?</th>
      <th>Exact production behavior</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>CREATED</code></td>
      <td>Gateway returns checkout URL → <code>PENDING</code></td>
      <td>Yes</td>
      <td>Save Attempt ref + URL (passing gateway-side expiry ≤ <code>expires_at</code> where the provider permits — e.g. VNPay <code>vnp_ExpireDate</code>, MoMo; note Stripe Checkout Session enforces a 30-min minimum so clamp to 30 min and rely on <code>checkout.sessions.expire</code> on sweep, or set Intent TTL ≥ 30 min), log event, return URL to browser.</td>
    </tr>
    <tr>
      <td><code>PENDING</code></td>
      <td>Signed webhook / Poller confirms paid → <code>SUCCEEDED</code></td>
      <td>Yes</td>
      <td>Atomic <code>UPDATE ... WHERE status=&apos;PENDING&apos; AND version=$v</code> + post double-entry ledger (Lesson 8.1) + outbox event in one ACID tx.</td>
    </tr>
    <tr>
      <td><code>PENDING</code></td>
      <td>Signed webhook / Poller confirms declined (<code>FAILED</code>)</td>
      <td>Conditional</td>
      <td>Mark that Attempt <code>FAILED</code>. <strong>Only transition Intent to <code>FAILED</code> when ALL open Attempts (<code>INITIATED</code>, <code>AWAITING_CUSTOMER</code>, <code>UNKNOWN_TIMEOUT</code>) have finished</strong>; if another Attempt is still open (e.g. 2 browser tabs MoMo + VNPay), <em>keep Intent in <code>PENDING</code></em>!</td>
    </tr>
    <tr>
      <td><code>FAILED</code></td>
      <td>User starts a new Attempt → <code>PENDING</code>, <em>or</em> a <code>SUCCEEDED</code> webhook arrives (another Attempt / retry)</td>
      <td>Yes / Escalate!</td>
      <td>A new Attempt moves Intent back to <code>PENDING</code>. If a <code>SUCCEEDED</code> webhook arrives while Intent is <code>FAILED</code>: <strong>never silently ignore real money!</strong> Transition <code>FAILED → SUCCEEDED</code> and post ledger (if order is still valid / non-scarce wallet), or escalate to <code>MANUAL_REVIEW</code> + queue <code>refund_requests</code> if inventory is gone.</td>
    </tr>
    <tr>
      <td><code>PENDING</code></td>
      <td>Past <code>expires_at + grace</code> and gateway query still unpaid → <code>EXPIRED</code></td>
      <td>Yes</td>
      <td>Run final <code>queryStatus</code>; if still unpaid, call gateway cancel/expire API (when supported), close Intent &amp; open Attempts to <code>EXPIRED</code>, and release held inventory/lab slot (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>).</td>
    </tr>
    <tr>
      <td><code>SUCCEEDED</code></td>
      <td>Duplicate <code>SUCCEEDED</code> webhook (same Attempt)</td>
      <td>No-op (200)</td>
      <td>Return <code>200 OK</code> so gateway stops retrying; do NOT post ledger again.</td>
    </tr>
    <tr>
      <td><code>SUCCEEDED</code></td>
      <td>Delayed <code>FAILED</code> webhook (stale Attempt #1)</td>
      <td>Forbidden</td>
      <td>Archive raw body in <code>webhook_payloads</code>, record dedupe result in <code>webhook_inbox</code>, keep Intent <code>SUCCEEDED</code>, return <code>200 OK</code>. Never regress <code>SUCCEEDED → FAILED</code>.</td>
    </tr>
    <tr>
      <td><code>SUCCEEDED</code></td>
      <td><code>SUCCEEDED</code> webhook from a <em>different</em> Attempt #2</td>
      <td>Anomaly!</td>
      <td>DB partial <code>UNIQUE</code> index (<code>uq_one_succeeded_attempt</code>) blocks setting a second <code>SUCCEEDED</code> Attempt (PostgreSQL error <code>23505</code>). Handler <strong>catches <code>23505</code> via <code>SAVEPOINT</code></strong> (never letting HTTP 500 bubble up and trigger infinite gateway retries), marks Attempt #2 as <code>CAPTURED_DUPLICATE</code> (outside the partial index), inserts an idempotent row into <code>refund_requests</code>, sets <code>needs_manual_review = true</code>, and returns <code>200 OK</code>.</td>
    </tr>
    <tr>
      <td><code>EXPIRED</code></td>
      <td>Late <code>SUCCEEDED</code> webhook arrives (rare exception)</td>
      <td>Escalate!</td>
      <td>Transition to <code>MANUAL_REVIEW</code> (the sole escape hatch from <code>EXPIRED</code> — never silently drop!). Queue <code>refund_requests</code> if inventory is gone, or apply business policy (e.g. non-scarce wallet top-up).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating every API <code>timeout</code> as <code>FAILED</code> (and assuming every gateway supports an <code>Idempotency-Key</code> header).</strong> Split gateway calls into two distinct cases: (1) <strong>Redirect checkout creation (VNPay, MoMo, Stripe Checkout):</strong> when creating a checkout URL times out, the customer never received the link or entered an OTP, so no money was deducted — run <code>queryStatus</code> on the old reference (<code>vnp_TxnRef</code> / <code>orderId</code>) if needed and safely create a new Attempt with a new reference. (2) <strong>Direct-charge APIs (Stripe <code>PaymentIntents.confirm</code>, saved-card token charge, automatic wallet debit):</strong> this is the real double-charge trap! On timeout, the bank may have already charged the card before the response packet dropped — <em>strictly</em> keep the Attempt in <code>UNKNOWN_TIMEOUT</code> (Intent stays <code>PENDING</code>) and never mark it <code>FAILED</code> to retry with a new ID. For providers with an <code>Idempotency-Key</code> header like <strong>Stripe</strong> (covered end-to-end in <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>), retry with the <em>exact same key</em>; for gateways without that header (like <strong>VNPay/MoMo</strong>, which rely on a unique <code>vnp_TxnRef</code>/<code>orderId</code>), you must call <code>queryStatus</code> using the original reference before taking any next step.</p></div>

<h3>4. Classic production races: Webhook before Redirect, Redirect before Webhook, and Expiry vs Late Webhook</h3>
<p>In a single-threaded mental model, things happen in neat order: checkout → pay → redirect → webhook. In real networks, the four actors — browser, gateway webhook server, your expiry sweeper cron, and your active poller — have no shared clock and race constantly.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Race A: Webhook arrives BEFORE Redirect</div><div class="lz-nsub">Very common with QR/e-wallet apps. Gateway calls your webhook in 0.8s, flipping DB to <code>SUCCEEDED</code> and posting the ledger. Three seconds later, the browser redirects to <code>/payment/return</code>, reads <code>SUCCEEDED</code> from DB, and renders the receipt instantly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Race B: Redirect arrives BEFORE Webhook</div><div class="lz-nsub">Common when the gateway&apos;s webhook queue lags 2–10 seconds. Browser lands on <code>/payment/return</code> while DB is still <code>PENDING</code>. Never trust query params and never show &quot;Failed&quot;! Render a &quot;Confirming payment…&quot; screen and short-poll <code>GET /api/payments/:id/status</code> every 1.5–2s (or listen via SSE/WebSocket from <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Lesson 7.1</a>). If still pending after ~10–15s, trigger one backend gateway query.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Race C: Customer closes tab — NO Redirect ever arrives</div><div class="lz-nsub">Phone battery dies or 4G drops right after approving OTP. Because your state machine relies on the signed server-to-server Webhook (plus Active Poller backup), the wallet is still credited cleanly and waits for the user when they reopen the app.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Race D: Expiry Sweeper marks <code>EXPIRED</code> before a late <code>SUCCEEDED</code> webhook</div><div class="lz-nsub">Order display TTL is 15:00; user confirms OTP at 14:58; bank settles at 15:03. Production defense uses <strong>3 layers</strong>: <em>Layer 0 (cut off at the source)</em> — pass a gateway-side deadline <strong>≤ Intent <code>expires_at</code></strong> when creating checkout where supported (VNPay <code>vnp_ExpireDate</code>, MoMo <code>expireDate</code>/timeout) so the gateway itself rejects late payments. <strong>Exception for Stripe Checkout Session:</strong> Stripe requires <code>expires_at</code> to be between <strong>30 minutes and 24 hours</strong>, so you cannot set a 15-minute deadline on Stripe — keep <code>expires_at</code> at the 30-minute minimum and rely on <code>checkout.sessions.expire</code> called by the Sweeper when closing <code>EXPIRED</code>, or raise Intent TTL to ≥ 30 minutes. <em>Layer 1 (grace window + active cancel)</em> — Sweeper runs after 15 + 2 = 17 min, calls <code>queryStatus</code> first, and invokes the gateway&apos;s cancel/expire API (when supported, notably Stripe <code>checkout.sessions.expire</code>) before closing <code>EXPIRED</code>. <em>Layer 2 (last-resort safety net)</em> — thanks to Layers 0 and 1, late captures become rare exceptions; if a <code>SUCCEEDED</code> webhook still arrives after <code>EXPIRED</code>, escalate immediately to <code>MANUAL_REVIEW</code> + queue <code>refund_requests</code> — never silently drop real money!</div></div></div>
</div>

<p>Let us prove every one of these races with real runnable code on <code>node:sqlite</code> (<code>chay/sysd-8-2-luong-thanh-toan/02-cuoc-dua-webhook-redirect-va-state-machine.mjs</code>). Part 1 runs the naive implementation (trusting redirect query params and overwriting status directly); Part 2 runs our strict state machine wired directly into Lesson 8.1&apos;s 4-table double-entry ledger across 8 concrete scenarios (including catching unique violation <code>23505</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>, parallel 2-tab checkout, and <code>FAILED → SUCCEEDED</code>):</p>

<pre><code class="language-javascript">// chay/sysd-8-2-luong-thanh-toan/02-cuoc-dua-webhook-redirect-va-state-machine.mjs (excerpt)
// 1) Only mark Intent FAILED when ALL open Attempts have finished (never swallow Tab #2!)
db.prepare("UPDATE payment_attempts SET status = 'FAILED' WHERE id = ?").run(attempt.id);
const openAttempts = db
  .prepare("SELECT COUNT(*) AS c FROM payment_attempts WHERE intent_id = ? AND status IN ('INITIATED', 'AWAITING_CUSTOMER', 'UNKNOWN_TIMEOUT')")
  .get(intent.id).c;
// If openAttempts &gt; 0 -&gt; keep Intent in PENDING!

// 2) Catch uq_one_succeeded_attempt unique error (PostgreSQL 23505) via SAVEPOINT -&gt; CAPTURED_DUPLICATE + refund_requests
db.exec('SAVEPOINT sp_double_capture');
try {
  db.prepare("UPDATE payment_attempts SET status = 'SUCCEEDED' WHERE id = ?").run(attempt.id);
  db.exec('RELEASE sp_double_capture');
} catch (err) {
  if (/UNIQUE constraint failed/i.test(err.message)) {
    db.exec('ROLLBACK TO sp_double_capture'); db.exec('RELEASE sp_double_capture');
    // Set Attempt #2 -&gt; CAPTURED_DUPLICATE + insert refund_requests + return HTTP 200!
  }
}

// 3) Return URL endpoint is strictly READ-ONLY — ignores query ?status=00 completely!
function handleReturnUrlReadOnly(intentId, spoofedQueryStatus) {
  const row = db.prepare('SELECT id, status, ledger_tx_id FROM payment_intents WHERE id = ?').get(intentId);
  if (row.status === 'SUCCEEDED') return { ui: 'SHOW_SUCCESS_RECEIPT', dbStatus: row.status, ledgerTxId: row.ledger_tx_id };
  if (row.status === 'PENDING') return { ui: 'SHOW_CONFIRMING_SPINNER_AND_POLL_STATUS_API', dbStatus: row.status, ignoredQueryParam: spoofedQueryStatus };
  return { ui: &#96;SHOW_STATUS_&#36;{row.status}&#96;, dbStatus: row.status };
}</code></pre>

<div class="out">=== PHAN 1: CAI DAT NGAY THO — 4 THAM HOA KHI TIN REDIRECT &amp; KHONG MAY TRANG THAI ===
[Loi 1 - Bam F5 trang Redirect] Nap 1 lan 300,000 VND -&gt; vi cong 2 lan thanh 600,000 VND!
[Loi 2 - Webhook den sau Redirect] Cung don ord_naive_1 -&gt; vi nhay len 900,000 VND (in them 600,000 VND!)
[Loi 3 - Gia mao Redirect URL] Don ord_naive_2 chua he chuyen tien -&gt; vi nhay len 1,200,000 VND!
[Loi 4 - Webhook sai thu tu] Don ord_naive_1 da thu tien xong bi ghi de nguoc thanh status=FAILED!

=== PHAN 2: MAY TRANG THAI THANH TOAN CHUAN + SO CAI BUT TOAN KEP ===
[Ca 1 - Webhook truoc Redirect]
  1) Webhook den: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_1"}
  2) Redirect ve sau: {"ui":"SHOW_SUCCESS_RECEIPT","dbStatus":"SUCCEEDED","ledgerTxId":1}
[Ca 2 - Redirect truoc Webhook]
  1) Redirect ve som (query ?status=00): {"ui":"SHOW_CONFIRMING_SPINNER_AND_POLL_STATUS_API","dbStatus":"PENDING","ignoredQueryParam":"00"}
  2) 3 giay sau Webhook den: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_2"}
  3) Frontend poll lai status: {"ui":"SHOW_SUCCESS_RECEIPT","dbStatus":"SUCCEEDED","ledgerTxId":2}
[Ca 3 - Khach dong tab + Webhook trung + Webhook FAILED den tre]
  1) Webhook SUCCEEDED lan 1: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_3"}
  2) Webhook SUCCEEDED gui lai (trung eventId): {"httpStatus":200,"action":"DUPLICATE_IGNORED (TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_3)"}
  3) Webhook FAILED cu den tre: {"httpStatus":200,"action":"STALE_FAILED_IGNORED_ALREADY_SUCCEEDED"}
[Ca 4 - Tan cong gia mao chu ky &amp; sua so tien]
  1) Chu ky gia: {"httpStatus":401,"action":"REJECTED_BAD_SIGNATURE"}
  2) Chu ky dung nhung lech so tien (1,000 vs 300,000): {"httpStatus":400,"action":"REJECTED_AMOUNT_MISMATCH (evt=1000 vs db=300000)"}
[Ca 5 - Race: Sweeper chot EXPIRED truoc, 3s sau Webhook SUCCEEDED bay ve]
  1) Expiry Sweeper chay: EXPIRED_OK
  2) Late Webhook SUCCEEDED den: {"httpStatus":200,"action":"LATE_SUCCEEDED_ESCALATED_TO_MANUAL_REVIEW"}
[Ca 6 - Sweeper chay cham vao don da SUCCEEDED]
  1) Sweeper thu chot pi_01: SWEEPER_SKIPPED_CURRENT_SUCCEEDED
[Ca 7 - Double Capture: Attempt thu 2 cua pi_01 cung bao SUCCEEDED]
  1) Webhook Attempt thu 2: {"httpStatus":200,"action":"DOUBLE_CAPTURE_CAUGHT_23505(true)_CAPTURED_DUPLICATE_REFUND_QUEUED"}
  2) Trang thai Attempt #2: CAPTURED_DUPLICATE | Hang doi hoan tien: {"attempt_id":"att_momo_dup_1001","reason":"DOUBLE_CAPTURE","status":"PENDING","amount_minor":300000}
[Ca 8 - 2 tab song song (MoMo FAILED khi VNPay con mo) &amp; FAILED -&gt; SUCCEEDED]
  1) Tab 1 MoMo FAILED (VNPay van mo): {"httpStatus":200,"action":"ATTEMPT_FAILED_INTENT_STAYS_PENDING (open=1)"}
  2) Tab 2 VNPay SUCCEEDED: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_4"}
  3) Don 1 Attempt bi FAILED -&gt; Intent FAILED: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_FAILED"}
  4) Webhook SUCCEEDED den sau tu FAILED -&gt; khong nuot im: {"httpStatus":200,"action":"TRANSITIONED_FAILED_TO_SUCCEEDED_LEDGER_TX_5"}

=== TONG KET KIEM CHUNG ===
Don SUCCEEDED hop le: 5 (pi_01, pi_02, pi_03, pi_06, pi_07) | Don MANUAL_REVIEW: 1 (pi_05) | Yeu cau hoan tien: 1
So du vi Cuong trong so cai: 1,500,000 VND (ky vong 1,500,000 VND)
Can doi but toan kep: Total DEBIT = 1,500,000 | Total CREDIT = 1,500,000 | Lech = 0
Tong so ban ghi lich su chuyen trang thai (payment_state_events): 17</div>

<p>Look closely at Cases 5, 7, and 8 in that output — those are the exact edge cases that separate an interview sketch from production-grade payment engineering:</p>
<ul>
  <li>In <strong>Case 5</strong>, the sweeper closed <code>pi_05</code> as <code>EXPIRED</code>, and 3 seconds later the bank&apos;s delayed <code>SUCCEEDED</code> webhook arrived. The system escalated <code>pi_05</code> to <code>MANUAL_REVIEW</code> instead of discarding the money or silently granting an already-released item. Note the business trade-off: for a <strong>scarce resource</strong> like a lab seat or concert ticket (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>), you must trigger an automatic refund if the slot was taken by someone else; for a <strong>non-scarce wallet top-up</strong> on <code>cuongthai.com</code>, your business policy may either auto-credit after audit verification or auto-refund depending on finance rules.</li>
  <li>In <strong>Case 7</strong>, when Attempt #2 of <code>pi_01</code> also captures money, the partial unique index <code>uq_one_succeeded_attempt</code> blocks a second <code>SUCCEEDED</code> row (throwing a unique violation equivalent to PostgreSQL error <code>23505</code>). Crucially, the handler <strong>catches error <code>23505</code> using a <code>SAVEPOINT</code></strong> instead of letting an HTTP 500 roll back the transaction and trap the gateway in an endless retry loop! After rolling back to the savepoint, it updates Attempt #2 to <code>CAPTURED_DUPLICATE</code> (outside the partial index predicate, preserving the real charge record), inserts 1 row into <code>refund_requests</code> (<code>status=&apos;PENDING&apos;</code>) for the automatic refund worker, commits, and returns <code>200 OK</code>.</li>
  <li>In <strong>Case 8</strong>, when the customer opens 2 tabs (MoMo + VNPay) for <code>pi_06</code>, MoMo&apos;s <code>FAILED</code> webhook arrives first, but because VNPay is still open (<code>open=1</code>), the Intent <em>stays</em> <code>PENDING</code> and cleanly accepts VNPay&apos;s <code>SUCCEEDED</code> webhook. And for <code>pi_07</code> (single Attempt failed → Intent moved to <code>FAILED</code>), if a <code>SUCCEEDED</code> webhook still arrives afterward, the state machine transitions <code>FAILED → SUCCEEDED</code> and posts the ledger — never silently swallowing real money!</li>
</ul>

<h3>5. Production PostgreSQL schema &amp; multi-provider abstraction (VNPay, MoMo, Stripe, VietQR)</h3>
<p>Before reading the SQL, take a quick look at how the tables relate to each other so the foreign keys and indexes make immediate sense:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>payment_intents</code> (1) ──→ (n) <code>payment_attempts</code></div><div class="lz-nsub">Each order has one Intent and many Attempts (e.g. try MoMo, then switch to VNPay). The partial unique index <code>uq_one_succeeded_attempt</code> guarantees at most one Attempt becomes <code>SUCCEEDED</code>; if Attempt #2 also captures money, it is stored as <code>CAPTURED_DUPLICATE</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>payment_intents</code> (1) ──→ (n) <code>payment_state_events</code> &amp; (1) ──→ (1) <code>ledger_transactions</code></div><div class="lz-nsub">Every state change appends an immutable row to <code>payment_state_events</code> for auditing. Upon reaching <code>SUCCEEDED</code>, <code>ledger_tx_id</code> links directly to Lesson 8.1&apos;s double-entry transaction inside the same ACID commit.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>payment_attempts</code> (1) ──→ (0..1) <code>refund_requests</code></div><div class="lz-nsub">When a Double Capture (<code>CAPTURED_DUPLICATE</code>) or a late webhook after <code>EXPIRED</code> requires returning funds, the handler inserts a single idempotent row (<code>UNIQUE(attempt_id)</code>) into <code>refund_requests</code> for the automatic refund worker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>webhook_inbox</code> (tiny, unpartitioned) vs <code>webhook_payloads</code> (heavy 49.6%, monthly partitioned)</div><div class="lz-nsub"><code>webhook_inbox</code> stores only the global deduplication key <code>(provider, provider_event_id)</code> and stays unpartitioned so uniqueness holds across month boundaries; heavy <code>BYTEA</code> raw bodies and <code>JSONB</code> headers live in <code>webhook_payloads</code>, partitioned monthly for archival to R2.</div></div></div>
</div>

<p>Here is the production PostgreSQL DDL you can drop into <code>cuongthai.com</code> or <code>LabFlow</code> (this SQL snippet is not executed directly in this lesson because the authoring sandbox has no PostgreSQL daemon; the exact table invariants, conditional updates, <code>SAVEPOINT</code> unique-error handling, and partial unique indexes ran live on <code>node:sqlite</code> in Demo 2 above and Demo 3 below):</p>

<pre><code class="language-sql">-- Production PostgreSQL schema for Payment State Machine, Refunds &amp; Webhooks
CREATE TABLE payment_intents (
  id                   UUID PRIMARY KEY,
  order_id             TEXT NOT NULL UNIQUE,
  user_id              UUID NOT NULL,
  amount_minor         BIGINT NOT NULL CHECK (amount_minor &gt; 0),    -- enforces positive amounts at DB level
  currency             CHAR(3) NOT NULL DEFAULT 'VND',
  status               TEXT NOT NULL CHECK (status IN (             -- restricts to exactly 7 valid states
                         'CREATED', 'PENDING', 'SUCCEEDED', 'FAILED',
                         'EXPIRED', 'CANCELED', 'MANUAL_REVIEW'
                       )),
  version              INT NOT NULL DEFAULT 1,                      -- version counter for optimistic concurrency
  succeeded_attempt_id UUID,
  ledger_tx_id         BIGINT REFERENCES ledger_transactions(id),   -- foreign key (FK) to Lesson 8.1 ledger
  needs_manual_review  BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at           TIMESTAMPTZ NOT NULL,                        -- timezone-aware timestamp stored in UTC
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tiny partial index for Expiry Sweeper: indexes only live PENDING intents
CREATE INDEX idx_intents_pending_expiry
  ON payment_intents (expires_at, created_at)
  WHERE status = 'PENDING';

CREATE TABLE payment_attempts (
  id               UUID PRIMARY KEY,
  intent_id        UUID NOT NULL REFERENCES payment_intents(id),    -- FK: each Attempt belongs to one Intent
  provider         TEXT NOT NULL,                                   -- 'vnpay' | 'momo' | 'stripe' | 'vietqr'
  merchant_ref     TEXT NOT NULL UNIQUE,                            -- self-generated ref before calling gateway (e.g. vnp_TxnRef, momo orderId)
  provider_ref     TEXT,                                            -- NULLABLE! Stripe pi_... arrives only after response; stays NULL on timeout
  idempotency_key  TEXT NOT NULL UNIQUE,                            -- for gateways supporting Idempotency-Key header (like Stripe, Lesson 8.3)
  status           TEXT NOT NULL CHECK (status IN (
                     'INITIATED', 'AWAITING_CUSTOMER', 'SUCCEEDED',
                     'FAILED', 'EXPIRED', 'UNKNOWN_TIMEOUT', 'CAPTURED_DUPLICATE'
                   )),
  checkout_url     TEXT,
  raw_init_meta    JSONB,                                           -- binary JSON for fast querying of gateway metadata
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Partial unique index for provider_ref: ignores NULLs (INITIATED/UNKNOWN_TIMEOUT), enforces uniqueness once assigned
CREATE UNIQUE INDEX uq_attempts_provider_ref
  ON payment_attempts (provider, provider_ref)
  WHERE provider_ref IS NOT NULL;

-- Partial index for Active Status Poller: scans only Attempts awaiting customer or stuck in UNKNOWN_TIMEOUT!
CREATE INDEX idx_attempts_open_poll
  ON payment_attempts (created_at)
  WHERE status IN ('AWAITING_CUSTOMER', 'UNKNOWN_TIMEOUT');

-- Last line of defense inside PostgreSQL: at most ONE succeeded attempt per intent!
-- (A duplicate-capturing Attempt #2 is stored as CAPTURED_DUPLICATE, outside this WHERE predicate)
CREATE UNIQUE INDEX uq_one_succeeded_attempt
  ON payment_attempts (intent_id)
  WHERE status = 'SUCCEEDED';

CREATE TABLE payment_state_events (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, -- standard SQL auto-increment (modern replacement for SERIAL)
  intent_id         UUID NOT NULL REFERENCES payment_intents(id),
  attempt_id        UUID REFERENCES payment_attempts(id),
  from_status       TEXT NOT NULL,
  to_status         TEXT NOT NULL,
  trigger_source    TEXT NOT NULL CHECK (trigger_source IN ('API', 'WEBHOOK', 'POLLER', 'SWEEPER', 'OPS')),
  provider_event_id TEXT,
  note              TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Automatic refund queue (for Double Capture or Late Webhook after EXPIRED)
CREATE TABLE refund_requests (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  intent_id        UUID NOT NULL REFERENCES payment_intents(id),
  attempt_id       UUID NOT NULL UNIQUE REFERENCES payment_attempts(id), -- at most one refund request per duplicate Attempt
  provider         TEXT NOT NULL,
  provider_ref     TEXT,
  amount_minor     BIGINT NOT NULL CHECK (amount_minor &gt; 0),
  currency         CHAR(3) NOT NULL,
  reason           TEXT NOT NULL CHECK (reason IN ('DOUBLE_CAPTURE', 'LATE_AFTER_EXPIRED')),
  status           TEXT NOT NULL CHECK (status IN ('PENDING', 'SUBMITTED', 'SUCCEEDED', 'FAILED')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Separate global dedup key (unpartitioned, tiny) from heavy raw payloads (partitioned monthly -&gt; archive &gt;12m to R2)
CREATE TABLE webhook_inbox (
  provider          TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  received_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  signature_valid   BOOLEAN NOT NULL,
  processed_result  TEXT,
  PRIMARY KEY (provider, provider_event_id)    -- truly prevents duplicates even across month boundaries!
);

CREATE TABLE webhook_payloads (
  id                BIGINT GENERATED ALWAYS AS IDENTITY,
  provider          TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  received_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  raw_body          BYTEA NOT NULL,            -- exact raw bytes used for HMAC verification
  headers_json      JSONB NOT NULL,
  PRIMARY KEY (id, received_at)
) PARTITION BY RANGE (received_at);            -- monthly child tables so old months (&gt;12m) archive cleanly to R2

-- Concurrency-safe transition inside BEGIN ... COMMIT:
-- UPDATE payment_intents
-- SET status = $2, version = version + 1, succeeded_attempt_id = $3, ledger_tx_id = $4, updated_at = now()
-- WHERE id = $1 AND status = 'PENDING' AND version = $5
-- RETURNING *;</code></pre>

<div class="callout ok">
<p><strong>Quick glossary for unfamiliar PostgreSQL syntax above:</strong></p>
<ul>
  <li><code>TIMESTAMPTZ</code>: timezone-aware timestamp stored in UTC, preventing timezone drift when comparing <code>expires_at</code> across servers.</li>
  <li><code>GENERATED ALWAYS AS IDENTITY</code>: standard SQL auto-incrementing integer column (cleaner than legacy <code>SERIAL</code>).</li>
  <li><code>CHECK (...)</code> &amp; <code>REFERENCES ...</code> (Foreign Key): database-enforced invariants — impossible to insert negative amounts, typos in status names, or an Attempt pointing to a missing Intent.</li>
  <li><code>BYTEA</code> vs <code>JSONB</code>: <code>BYTEA</code> preserves exact raw bytes off the wire (mandatory for HMAC re-verification because changing even one whitespace byte invalidates the signature); <code>JSONB</code> stores parsed binary JSON for fast querying and indexing.</li>
  <li><strong>Partial index / Partial unique index</strong> (<code>CREATE [UNIQUE] INDEX ... WHERE ...</code>): indexes only rows matching the <code>WHERE</code> clause — shrinking index size by orders of magnitude or enforcing uniqueness only when <code>status = &apos;SUCCEEDED&apos;</code> / <code>provider_ref IS NOT NULL</code>.</li>
  <li><code>PARTITION BY RANGE (received_at)</code>: splits heavy <code>webhook_payloads</code> into monthly child tables (<code>2026_05</code>, <code>2026_06</code>…), so archiving old months to R2 is an instant <code>DETACH</code>/<code>DROP</code> instead of a slow, lock-heavy <code>DELETE</code>.</li>
</ul>
<p><strong>Why does <code>UPDATE ... WHERE id = $1 AND status = &apos;PENDING&apos; AND version = $5</code> need BOTH <code>status</code> AND <code>version</code>?</strong> They protect against different bugs: <code>status = &apos;PENDING&apos;</code> is the <strong>business state guard</strong> ensuring you never overwrite an already <code>SUCCEEDED</code> or <code>EXPIRED</code> Intent. Meanwhile, <code>version = $5</code> is <strong>optimistic concurrency control</strong> — it catches any interleaved modification between your <code>SELECT</code> and <code>UPDATE</code>, including ABA transitions (for instance, if another worker moved the Intent <code>PENDING → FAILED → PENDING</code> on a retry or flipped <code>needs_manual_review = true</code>, <code>status</code> is still <code>PENDING</code> but <code>version</code> has moved from <code>5</code> to <code>7</code>, so the <code>UPDATE</code> affects 0 rows and forces a fresh read instead of blindly overwriting).</p>
</div>

<p>Now think about the external providers themselves. Every provider speaks its own dialect — including both <strong>currency units</strong> and <strong>anti-replay mechanisms</strong>: <strong>VNPay</strong> multiplies VND by <strong>×100</strong> in <code>vnp_Amount</code>, sorts parameters alphabetically, and signs with HMAC-SHA512 (with no signed replay timestamp header like Stripe); <strong>MoMo</strong> uses whole VND (<strong>×1</strong>, no ×100) and sends JSON IPNs signed with HMAC-SHA256; <strong>Stripe</strong> classifies VND as a <strong>zero-decimal currency (×1)</strong> — unlike USD/EUR which multiply by 100 into cents — uses Payment Intents (<code>requires_payment_method → requires_action → processing → succeeded</code>) with a <code>Stripe-Signature</code> header carrying a Unix timestamp <code>t=</code> and HMAC-SHA256 over the raw body; and <strong>VietQR / bank transfers</strong> use whole VND (<strong>×1</strong>) as push-only notifications where customers can accidentally underpay, overpay, or mistype the memo code.</p>
<p>If your core order service checks <code>if (body.vnp_ResponseCode === &apos;00&apos;)</code> directly, adding a second gateway turns your codebase into an untestable maze. Instead, isolate every provider behind a single <strong>Provider Adapter interface</strong> with 5 methods (<code>createCheckout</code> with <code>expiresAt</code>, <code>parseAndVerifyWebhook</code>, <code>queryStatus</code>, <code>cancelOrExpire</code>, and <code>refund</code>) that translates external dialects into your internal canonical events (<code>SUCCEEDED | FAILED | PENDING</code>).</p>

<table>
  <thead>
    <tr>
      <th>Provider family</th>
      <th>Currency unit (VND)</th>
      <th>Primary flow</th>
      <th>Signature &amp; anti-replay</th>
      <th>Inquiry, gateway expiry &amp; key quirk</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>VNPay</strong></td>
      <td><code>×100</code> (300k VND → <code>30000000</code>)</td>
      <td>Browser Redirect + server-to-server IPN</td>
      <td>Sorted params + HMAC-SHA512 (<code>vnp_SecureHash</code>). <em>No Stripe-style timestamp header</em>; defends against replay via deduplicating <code>vnp_TransactionNo</code> in <code>webhook_inbox</code> + monotonic state machine + amount check (<code>vnp_Amount/100</code>; real IPN fields include <code>vnp_PayDate</code>, <code>vnp_TransactionNo</code>, <code>vnp_ResponseCode</code>, <code>vnp_TransactionStatus</code>).</td>
      <td>Has QueryDR API; set <code>vnp_ExpireDate</code> ≤ <code>expires_at</code> at checkout creation; IPN must return gateway-specific JSON <code>RspCode</code>.</td>
    </tr>
    <tr>
      <td><strong>MoMo</strong></td>
      <td><code>×1</code> (whole VND, no ×100)</td>
      <td>Redirect / QR / App-to-App + IPN POST</td>
      <td>Canonical field string + HMAC-SHA256. Defends against replay via deduplicating <code>transId</code> / <code>requestId</code> in <code>webhook_inbox</code> + state machine + amount check.</td>
      <td>Has transaction status query API; pass gateway timeout/<code>expireDate</code>; watch out for duplicate IPN retries if handler responds slowly.</td>
    </tr>
    <tr>
      <td><strong>Stripe</strong></td>
      <td><code>×1</code> (VND is <em>zero-decimal</em>; USD/EUR use <code>×100</code>)</td>
      <td>Payment Intents / Checkout Session + Webhook</td>
      <td><code>Stripe-Signature: t=...,v1=...</code> — HMAC-SHA256 on <code>t.rawBody</code> + <strong>timestamp window</strong> (e.g. 300s) combined with deduplicating <code>evt.id</code> in <code>webhook_inbox</code>.</td>
      <td>First-class <code>Idempotency-Key</code> header, 3-D Secure (<code>requires_action</code>), Checkout Session <code>expires_at</code> (<strong>30 min–24 h minimum/maximum</strong>; with a 15-min Intent TTL, keep 30 min and call <code>checkout.sessions.expire</code> on sweep, or set Intent TTL ≥ 30 min), and fetch API for active polling.</td>
    </tr>
    <tr>
      <td><strong>VietQR / Bank push</strong></td>
      <td><code>×1</code> (whole VND)</td>
      <td>Static/dynamic QR + bank balance webhook/API</td>
      <td>Bank partner signature / API token + deduplicating bank reference ID (<code>bankTxId</code>) + memo code and amount match.</td>
      <td>No redirect or cancel button! State machine must handle <code>UNDERPAID</code>, <code>OVERPAID</code>, and <code>UNMATCHED</code> transfers.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Deep dive into each provider&apos;s exact API, sandbox setup, and signature spec:</strong> this System Design lesson focuses on the architecture (state machine, concurrency, adapter boundary, polling/sweeping). You will learn step-by-step integration details for VNPay, MoMo, ZaloPay, VietQR, and Stripe in the dedicated course <a href="/courses/online-payments">Online Payments: VNPay, MoMo, Stripe &amp; Secure Webhooks</a> — specifically <a href="/courses/online-payments/learn?lessonSlug=pay-1-3-may-trang-thai">1.3 Payment state machines</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-3-1-vnpay">3.1 VNPay</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-3-2-momo">3.2 MoMo</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-4-2-payment-intents">4.2 Stripe Payment Intents</a>, and <a href="/courses/online-payments/learn?lessonSlug=pay-5-1-xac-thuc">5.1 Webhook HMAC verification</a> (currently in authoring).</p></div>

<p>Let us run <strong>Demo 3</strong> (<code>chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs</code>): this script cleanly separates <code>payment_intents</code> and <code>payment_attempts</code> (with partial indexes on both tables), implements two adapters (<code>vnpayAdapter</code> dividing ×100 + realistic IPN fields <code>vnp_TransactionNo</code>/<code>vnp_ResponseCode</code>/<code>vnp_TransactionStatus</code>/<code>vnp_PayDate</code> with <code>webhook_inbox</code> replay blocking; <code>stripeAdapter</code> with VND zero-decimal ×1 + <code>t=...,v1=...</code> 300s replay window + <code>cancelOrExpire</code>), wired into an <strong>Active Status Poller</strong> (scanning <code>payment_attempts</code> in <code>AWAITING_CUSTOMER</code> and <code>UNKNOWN_TIMEOUT</code>) and an <strong>Expiry Sweeper</strong> (inquiring, expiring Stripe sessions, and closing unpaid orders):</p>

<pre><code class="language-javascript">// chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs (excerpt)
// Active Poller scans payment_attempts (rescuing both AWAITING_CUSTOMER and UNKNOWN_TIMEOUT)
// + Expiry Sweeper scans overdue payment_intents and cancels/expires remote gateway sessions when supported!
function runReconcilerAndSweeper() {
  const actions = [];
  const openAttempts = db
    .prepare(
      &#96;SELECT a.*, i.amount_minor, i.currency
       FROM payment_attempts a JOIN payment_intents i ON i.id = a.intent_id
       WHERE a.status IN ('AWAITING_CUSTOMER', 'UNKNOWN_TIMEOUT') AND (? - a.created_at_sec) &gt;= ?&#96;
    )
    .all(virtualNowSec, POLL_THRESHOLD_SEC);

  for (const att of openAttempts) {
    const remote = adapters[att.provider].queryStatus(att.provider_ref ?? att.merchant_ref);
    if (remote.status === 'SUCCEEDED' || remote.status === 'FAILED') {
      actions.push(applyTransition(att.provider, att.provider_ref ?? att.merchant_ref, remote.status, &#96;ACTIVE_POLLER:&#36;{att.provider}&#96;, remote.amountMinor, remote.currency));
    }
  }
  // Then Sweeper scans PENDING payment_intents past (expires_at + GRACE), calls adapter.cancelOrExpire(), and marks EXPIRED
  return actions;
}</code></pre>

<div class="out">=== DEMO 3: ADAPTER DA CONG (VNPAY + STRIPE), CHONG REPLAY &amp; ACTIVE POLLER ===
Cau hinh: REPLAY_WINDOW=300s, POLL_THRESHOLD=180s, EXPIRE_TTL=900s, GRACE=120s

[t=+45s] Webhook VNPay p1: OK:ct_01:PENDING-&gt;SUCCEEDED(WEBHOOK:vnpay)
[t=+45s] Thu Replay IPN VNPay p1 (bi webhook_inbox chan): DUPLICATE:vnpay:vnp_tx_1
[t=+45s] Webhook Stripe p2: OK:ct_02:PENDING-&gt;SUCCEEDED(WEBHOOK:stripe)
[t=+45s] Webhook VNPay p5 (khach huy): OK:ct_05:PENDING-&gt;FAILED(WEBHOOK:vnpay)
[t=+45s] Thu Replay Attack Stripe tren p7 (t= cu 420s): REJECTED:stripe:TIMESTAMP_OUTSIDE_REPLAY_WINDOW

[t=+240s] Chay Active Poller tren payment_attempts (cuu AWAITING_CUSTOMER &amp; UNKNOWN_TIMEOUT &gt; 180s):
  OK:lf_03:PENDING-&gt;SUCCEEDED(ACTIVE_POLLER:vnpay)
  OK:lf_04:PENDING-&gt;SUCCEEDED(ACTIVE_POLLER:stripe)

[t=+1080s] Chay Expiry Sweeper (qua 15p TTL + 2p an han; huy/vo hieu link phia cong neu ho tro):
  OK:lf_06:PENDING-&gt;EXPIRED(EXPIRY_SWEEPER+REMOTE_EXPIRED)
  OK:ct_07:PENDING-&gt;EXPIRED(EXPIRY_SWEEPER+REMOTE_EXPIRED)
  OK:lf_08:PENDING-&gt;EXPIRED(EXPIRY_SWEEPER)
[t=+1090s] Late Webhook VNPay p8 sau EXPIRED: ESCALATED:lf_08:EXPIRED-&gt;MANUAL_REVIEW(WEBHOOK:vnpay)

=== BANG TRANG THAI CUOI CUNG (8 GIAO DICH) ===
  ct_01  | cuongthai.com | vnpay  |  300000 VND | SUCCEEDED     | WEBHOOK:vnpay
  ct_02  | cuongthai.com | stripe |  500000 VND | SUCCEEDED     | WEBHOOK:stripe
  ct_05  | cuongthai.com | vnpay  |  100000 VND | FAILED        | WEBHOOK:vnpay
  ct_07  | cuongthai.com | stripe |  400000 VND | EXPIRED       | EXPIRY_SWEEPER
  lf_03  | LabFlow       | vnpay  |  150000 VND | SUCCEEDED     | ACTIVE_POLLER:vnpay
  lf_04  | LabFlow       | stripe |  200000 VND | SUCCEEDED     | ACTIVE_POLLER:stripe
  lf_06  | LabFlow       | stripe |  250000 VND | EXPIRED       | EXPIRY_SWEEPER
  lf_08  | LabFlow       | vnpay  |  120000 VND | MANUAL_REVIEW | WEBHOOK:vnpay

Tong doanh thu xac nhan (SUCCEEDED): 1,150,000 VND (2 qua Webhook + 2 duoc Active Poller cuu)
So lan goi API cong ngoai: Query(VNPay=3, Stripe=5) | Cancel/Expire(Stripe=2)</div>

<p>Notice the beauty of that architecture: the core function <code>applyTransition()</code> has <strong>zero</strong> <code>if (provider === &apos;vnpay&apos;)</code> branches, and both the real-time Webhook handler and the background Active Poller scanning <code>payment_attempts</code> feed into the <strong>exact same guarded transition function</strong>. When <code>lf_03</code> (VNPay, <code>AWAITING_CUSTOMER</code> lost webhook) and <code>lf_04</code> (Stripe, stuck in <code>UNKNOWN_TIMEOUT</code>) received no webhook, the Active Poller rescued both automatically at minute 4 — confirming <strong>1,150,000 VND</strong>; and when the Sweeper closed overdue orders at minute 18, both Stripe sessions (<code>lf_06</code>, <code>ct_07</code>) were remotely expired via <code>Cancel/Expire</code> to minimize late-webhook anomalies!</p>

<h3>6. Attacker&apos;s perspective, &quot;What if…?&quot; scenarios, and real-world lessons</h3>
<p>Any payment endpoint exposed on the public Internet is a direct cash-out target. Audit your state machine against four real attack vectors:</p>
<ol>
  <li><strong>Redirect URL parameter tampering:</strong> an attacker visits <code>/payment/return?orderId=ORD-99&amp;vnp_ResponseCode=00</code>. <em>Defense:</em> Return URLs are <strong>strictly read-only</strong>. Never mutate payment status or credit balances from a browser redirect.</li>
  <li><strong>Forged webhook, replay attack, and amount substitution:</strong> an attacker posts fake JSON to <code>/webhooks/stripe</code>, replays a captured valid webhook from yesterday, or pays 10,000 VND on a real checkout while swapping metadata to point at a 10,000,000 VND order. <em>Defense:</em> verify HMAC over the exact <strong>raw body bytes</strong> using constant-time <code>crypto.timingSafeEqual</code> (prevents timing side-channels), reject timestamps outside a tight window for providers that sign a timestamp (like Stripe&apos;s 300s <code>t=</code>), deduplicate every provider via <code>UNIQUE (provider, provider_event_id)</code> in <code>webhook_inbox</code> (e.g., VNPay <code>vnp_TransactionNo</code>, MoMo <code>transId</code>) combined with a monotonic state machine, and <strong>always assert <code>event.amountMinor === intent.amount_minor</code> and <code>event.currency === intent.currency</code></strong> before transitioning!</li>
  <li><strong>Parallel double-attempt / double-webhook race:</strong> an attacker opens two tabs or triggers concurrent deliveries to race past a naive <code>if (status === &apos;PENDING&apos;)</code> check in Node.js memory. <em>Defense:</em> push the guard into PostgreSQL via <code>UPDATE ... WHERE status = &apos;PENDING&apos; AND version = $v</code> (<em>optimistic concurrency</em>) + <code>SELECT ... FOR UPDATE</code> + partial unique index <code>uq_one_succeeded_attempt</code> (catching error <code>23505</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>).</li>
  <li><strong>Pending-intent flooding (inventory / gateway rate-limit exhaustion):</strong> a bot creates 5,000 <code>PENDING</code> checkouts per minute without paying, locking up lab bookings or hitting your gateway&apos;s creation quota. <em>Defense:</em> enforce per-user and per-IP rate limits (Chapter 5, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>), cap active <code>PENDING</code> intents per user (e.g., max 3 at a time), and keep expiry TTL tight.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if VNPay goes down during peak tuition / lab registration?</div><div class="lz-nsub">Track per-provider error rate and checkout latency in a sliding window. If VNPay 5xx/timeout spikes, a circuit breaker shifts the default checkout option to MoMo or VietQR — the exact same failover pattern <code>cuongthai.com</code> uses for its LLM gateway chain (automatically switching to provider 2/3 and probing the failed provider every 30 seconds).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if your server suffers a 7-minute 502 outage during deploy (like 18/08/2026)?</div><div class="lz-nsub">External gateways see HTTP <code>502</code> and retry webhooks with exponential backoff. Even if a gateway gives up before your server recovers, your <strong>Active Status Poller</strong> scans every <code>AWAITING_CUSTOMER</code> / <code>UNKNOWN_TIMEOUT</code> Attempt older than 3 minutes as soon as the container boots and queries the gateway to reconcile them automatically.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a customer opens two tabs and pays BOTH MoMo and VNPay for one order?</div><div class="lz-nsub">Attempt #1 flips the Intent to <code>SUCCEEDED</code> and posts the ledger once. When Attempt #2&apos;s webhook arrives, <code>uq_one_succeeded_attempt</code> blocks a second <code>SUCCEEDED</code> Attempt (the handler catches error <code>23505</code> via <code>SAVEPOINT</code> instead of returning 500), marks Attempt #2 as <code>CAPTURED_DUPLICATE</code>, inserts a row into <code>refund_requests</code>, and sets <code>needs_manual_review = true</code> so the duplicate payment is refunded automatically.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a developer runs local tests with production gateway keys?</div><div class="lz-nsub">Remember <code>cuongthai.com</code>&apos;s real incident on <strong>10/10/2026</strong> (local tests accidentally wrote 98 files to the production R2 bucket and sent real emails). With payments, that mistake charges real cards or corrupts live webhooks. Add a startup guard: refuse to boot if <code>NODE_ENV !== &apos;production&apos;</code> and any gateway key matches a live prefix or production webhook URL.</div></div></div>
</div>

<div class="callout warn"><p><strong>Industry reliability lesson (verified official engineering sources):</strong> In <em>Timeouts, retries, and backoff with jitter</em> (Marc Brooker, AWS Builders&apos; Library, 2019) and Stripe&apos;s official engineering guide <em>Designing robust and predictable APIs with idempotency</em>, engineers emphasize that distributed networks can never guarantee exactly-once delivery on the wire — every webhook and retry loop is fundamentally <strong>at-least-once</strong>. Without a monotonic state machine, raw-body verification, and idempotent transitions, retries turn a brief 10-second gateway hiccup into retry storms and duplicate charges. You will complete the end-to-end idempotency key and daily bank-statement reconciliation layer in <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>.</p></div>

<h3>7. How companies do this in production</h3>
<p>Real payment teams evolve their payment orchestration in clear stages rather than over-engineering on day one:</p>

<table>
  <thead>
    <tr>
      <th>Stage</th>
      <th>Architecture</th>
      <th>What you gain</th>
      <th>Trade-off / when to upgrade</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · Startup / <code>cuongthai.com</code></strong></td>
      <td>1–2 providers behind an Adapter module inside Express monolith + PostgreSQL state machine + cron Poller/Sweeper</td>
      <td>Simple deploy, zero extra infra, ACID tx directly with Lesson 8.1 ledger.</td>
      <td>Webhook spike shares CPU with main API; upgrade when checkout/webhook load competes with user APIs.</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · Mid-scale / <code>LabFlow 50 unis</code></strong></td>
      <td>Thin webhook ingress (verify HMAC → write <code>webhook_inbox</code> + <code>webhook_payloads</code> → push to <strong>BullMQ</strong> — a popular Redis-backed Node.js job queue → return <code>200</code> in &lt;20 ms) + dedicated worker pool + Transactional Outbox</td>
      <td>Absorbs flash-sale webhook bursts without dropping 5xx; decouples receipt email and course unlock.</td>
      <td>Adds queue ops &amp; <strong>dead-letter queue</strong> (DLQ — a holding queue for jobs that still fail after max retries so engineers can inspect and replay them without blocking live traffic; see <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Outbox &amp; queues</a>).</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · Multi-gateway fintech</strong></td>
      <td>Dedicated Payment Service + Smart Router (circuit breaker + fee/conversion routing across gateways) + narrow <strong>PCI-DSS</strong> scope (mandatory Payment Card Industry Data Security Standard for systems handling card numbers) + automated reconciliation pipeline</td>
      <td>High conversion rate, survives single-provider outages, strict card-data compliance boundary.</td>
      <td>High operational cost; requires cross-service idempotency and <strong>distributed tracing</strong> (attaching a single <code>trace_id</code> across services to trace end-to-end latency and failures per payment).</td>
    </tr>
  </tbody>
</table>

<ul>
  <li><strong>Transactional Outbox on <code>SUCCEEDED</code> (see <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Cache, transactional outbox, and notification queues</a>):</strong> <em>Transactional Outbox</em> is the reliability pattern that keeps external API calls (SendGrid/Resend email, Firebase push) strictly outside your payment DB transaction — preventing inconsistent state if the DB rolls back after an email is sent or the server crashes right after committing. It works in 3 clean steps:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Same COMMIT</span><span class="lz-t">1 PostgreSQL transaction</span><span class="lz-d">Update <code>payment_intents = SUCCEEDED</code> + post Lesson 8.1 double-entry rows + insert 1 <code>outbox_events (event=&apos;payment.succeeded&apos;, status=&apos;PENDING&apos;)</code> row in the <em>same</em> ACID <code>COMMIT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Relay reads outbox</span><span class="lz-t">Durable background relay</span><span class="lz-d">A relay worker polls unsent <code>outbox_events</code> rows (or tails them via CDC) and enqueues jobs onto BullMQ/Redis — zero lost events even if the API crashes right after <code>COMMIT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Deliver &amp; mark done</span><span class="lz-t">Notify + DLQ safety net</span><span class="lz-d">Consumers send receipts/push notifications (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Lesson 6.4</a>) and unlock courses; transient errors retry automatically (permanent ones move to the DLQ), then mark <code>outbox_events</code> completed.</span></div>
</div>

<ul>
  <li><strong>Mandatory production alerts:</strong> monitor (1) <code>payment_conversion_rate</code> broken down by provider (a sudden drop catches broken credentials or gateway outages within 2 minutes), (2) <code>webhook_lag_p95</code>, (3) <code>stuck_pending_count</code> past TTL, (4) <strong>P1 instant alert</strong> whenever any row enters <code>MANUAL_REVIEW</code> or triggers <code>CAPTURED_DUPLICATE</code> (<code>refund_requests</code>), and (5) spike in <code>401 BAD_SIGNATURE</code> (either an attack or a misconfigured secret rotation).</li>
  <li><strong>Safe schema &amp; state-enum migrations:</strong> when adding a new status (e.g., <code>REQUIRES_ACTION</code>) or rotating a webhook signing secret, always run a two-phase rollout: support <em>both</em> old and new secrets simultaneously during rotation, and deploy code that understands the new state <em>before</em> anything starts writing it.</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why shouldn&apos;t we mark an order paid as soon as the payment gateway redirects the browser to <code>/payment/return?status=success</code>?&quot;</strong>
    <br><em>Strong answer:</em> Three reasons: (1) query parameters on a browser redirect can be forged unless server-verified, (2) users can refresh the page or trigger both redirect and webhook causing double-crediting, and (3) users often close the tab or lose mobile signal before the redirect finishes, causing lost orders even though money was deducted. Redirect is strictly for UI display; the signed server-to-server webhook (backed by active status polling) is the source of truth.
    <br><em>Likely follow-up:</em> &quot;What should the user see if the redirect arrives 5 seconds before the webhook?&quot; → Show a &quot;Confirming with bank…&quot; screen and short-poll your status API (or subscribe via SSE/WebSocket); if still pending past ~10–15s, let the backend call the gateway&apos;s inquiry API once.
    <br><em>Common mistake:</em> Saying &quot;just verify the hash on the return URL and credit the wallet there&quot; — that still fails when the user closes the tab before redirecting!</li>
  <li><strong>[1–2 years] &quot;How do you prevent race conditions when two identical webhooks, or a webhook and an expiry cron job, arrive at the exact same millisecond?&quot;</strong>
    <br><em>Strong answer:</em> Combine four layers: (1) unpartitioned <code>webhook_inbox</code> with <code>PRIMARY KEY (provider, provider_event_id)</code> to drop duplicate deliveries, (2) a conditional atomic update <code>UPDATE payment_intents SET status = $next, version = version + 1 WHERE id = $1 AND status = &apos;PENDING&apos; AND version = $v</code> (state guard + optimistic concurrency) inside the same ACID transaction that posts the double-entry ledger, (3) a partial unique index <code>UNIQUE (intent_id) WHERE status = &apos;SUCCEEDED&apos;</code> on <code>payment_attempts</code> (catching error <code>23505</code> via <code>SAVEPOINT</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>), and (4) gateway-side expiry ≤ <code>expires_at</code> where permitted (VNPay <code>vnp_ExpireDate</code>, MoMo) — or for Stripe Checkout Session (30-min minimum), keeping 30 min + calling <code>checkout.sessions.expire</code> on sweep (or setting Intent TTL ≥ 30 min) — plus <code>EXPIRED + late SUCCEEDED → MANUAL_REVIEW</code>.
    <br><em>Likely follow-up:</em> &quot;Why separate <code>payment_intents</code> from <code>payment_attempts</code>?&quot; → One order can fail on MoMo and succeed on VNPay (or open two tabs in parallel); separating them ensures you only mark Intent <code>FAILED</code> once all open Attempts end, preserves audit history, and catches Double Capture cleanly.
    <br><em>Common mistake:</em> Relying only on an in-memory <code>if (order.status === &apos;PENDING&apos;)</code> check in Node.js before running a blind <code>UPDATE ... WHERE id = $1</code> — two concurrent requests pass the <code>if</code> simultaneously and double-credit.</li>
  <li><strong>[1–2 years → Mid] &quot;What if a gateway webhook is completely lost because your VPS was down during a deploy?&quot;</strong>
    <br><em>Strong answer:</em> Gateways retry 5xx responses with exponential backoff, so short outages self-heal. For longer outages or dropped webhooks, run a scheduled <strong>Active Status Poller</strong> (scanning <code>payment_attempts</code> via the partial index <code>WHERE status IN (&apos;AWAITING_CUSTOMER&apos;, &apos;UNKNOWN_TIMEOUT&apos;)</code>) that queries the gateway&apos;s status API for stuck Attempts beyond a threshold (e.g., 3 minutes) and funnels results through the exact same guarded state-transition function. Finally, run daily bank/gateway settlement file reconciliation (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>) as the ultimate safety net.
    <br><em>Likely follow-up:</em> &quot;What if you have 20,000 pending orders during a flash sale — won&apos;t polling get rate-limited by the gateway?&quot; → Yes! Do not poll every minute blindly: poll on spaced backoff checkpoints (e.g., +3m, +8m, and once right before expiry) and rate-limit the poller worker per provider.
    <br><em>Common mistake:</em> Saying &quot;just increase the webhook timeout&quot; — a lost webhook never reaches your server at all.</li>
  <li><strong>[3+ years / Senior] &quot;We need to support VNPay, MoMo, and Stripe without coupling business logic to any single gateway, and survive a single provider outage. How do you design it?&quot;</strong>
    <br><em>Strong answer:</em> Define an internal canonical state machine independent of provider status codes, and wrap each gateway in a <code>PaymentProvider</code> adapter (<code>createCheckout</code>, <code>parseAndVerifyWebhook</code>, <code>queryStatus</code>, <code>cancelOrExpire</code>, <code>refund</code>) that normalizes currencies, units (VNPay ×100, MoMo ×1, Stripe VND zero-decimal ×1), and anti-replay checks (Stripe <code>t=</code> + dedupe vs VNPay/MoMo dedupe <code>vnp_TransactionNo</code>/<code>transId</code>). Separate Intent from Attempt so users can fail over to another gateway on the same order. Never hold DB transactions across gateway HTTP calls (Little&apos;s Law), track per-provider health metrics with a circuit breaker to shift routing when one gateway degrades, and enqueue <code>refund_requests</code> if Double Capture happens.
    <br><em>Likely follow-up:</em> &quot;How do you handle a gateway call that times out after 5 seconds?&quot; → Split by call type: for <em>Redirect checkout URL creation</em>, no charge happened yet — run <code>queryStatus</code> on the old ref and create a new Attempt safely; for <em>Direct Charge</em> (Stripe confirm / saved-card token), keep the Attempt in <code>UNKNOWN_TIMEOUT</code> (never <code>FAILED</code>), retry with the exact same <code>Idempotency-Key</code> on Stripe, or call <code>queryStatus</code> by original ref on VNPay/MoMo before taking any next step.
    <br><em>Common mistake:</em> Letting raw provider states (like Stripe&apos;s <code>requires_capture</code> or VNPay&apos;s <code>00</code>/<code>24</code>) leak directly into order tables and frontend components.</li>
</ol>

<h3>9. Run all 3 demos step by step on your machine</h3>
<p>All three demos use built-in Node.js modules (<code>node:sqlite</code> and <code>node:crypto</code>) with zero external packages or open ports (on Node 22.13+ / 23.4+ / 26.x, <code>node:sqlite</code> works with no flags; on Node 22.5–22.12, add <code>--experimental-sqlite</code>):</p>
<pre><code class="language-bash"># 1. Estimate 5-year payment storage, Little's Law DB pool exhaustion, and poller QPS
node chay/sysd-8-2-luong-thanh-toan/01-uoc-luong-luong-thanh-toan.mjs

# 2. Compare the naive implementation (4 disasters) vs strict state machine + Lesson 8.1 ledger
node chay/sysd-8-2-luong-thanh-toan/02-cuoc-dua-webhook-redirect-va-state-machine.mjs

# 3. Run multi-provider adapters (VNPay + Stripe), replay defense, Active Poller, and Expiry Sweeper
node chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test Little&apos;s Law and storage tiering:</strong> re-run Demo 1 with a larger platform (500,000 intents/day, 120 peak flash-sale intents/sec, DB pool 40, hot retention 6 months):
    <code>MID_DAILY_INTENTS=500000 PEAK_INTENTS_PER_SEC=120 DB_POOL_MAX=40 HOT_MONTHS=6 node chay/sysd-8-2-luong-thanh-toan/01-uoc-luong-luong-thanh-toan.mjs</code>. Note at what gateway latency (ms) the naive pattern exhausts the 40-connection pool and compare the two tiering assumptions: <em>archiving only raw <code>webhook_payloads</code> (&gt;6 months)</em> vs <em>archiving all 4 tables (&gt;6 months) to R2</em>.</li>
  <li><strong>Verify amount invariance, Double Capture, and 2-tab checkout:</strong> re-run Demo 2 with a 500,000 VND top-up:
    <code>AMOUNT_VND=500000 node chay/sysd-8-2-luong-thanh-toan/02-cuoc-dua-webhook-redirect-va-state-machine.mjs</code>. Confirm that Cường&apos;s wallet ends at exactly <code>2,500,000 VND</code> across the 5 valid intents (<code>pi_01</code>, <code>pi_02</code>, <code>pi_03</code>, <code>pi_06</code>, <code>pi_07</code>), <code>Total DEBIT = Total CREDIT = 2,500,000</code> (<code>Lech = 0</code>), Case 7 catches the unique violation into <code>CAPTURED_DUPLICATE</code> + 1 <code>refund_requests</code> row, and Case 8 keeps <code>PENDING</code> while Tab 2 is open and cleanly settles <code>FAILED → SUCCEEDED</code>.</li>
  <li><strong>Tighten anti-replay and poller windows:</strong> re-run Demo 3 with a 60-second replay window and 60-second poll threshold:
    <code>REPLAY_WINDOW_SEC=60 POLL_THRESHOLD_SEC=60 node chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs</code>. Inspect why both <code>lf_03</code> (<code>AWAITING_CUSTOMER</code>) and <code>lf_04</code> (<code>UNKNOWN_TIMEOUT</code>) are rescued by <code>ACTIVE_POLLER</code> on <code>payment_attempts</code>, VNPay IPN replay on <code>ct_01</code> is blocked by <code>webhook_inbox</code>, and Stripe replay on <code>ct_07</code> is blocked by the <code>t=</code> window.</li>
  <li><strong>Add a 3rd provider adapter (mini coding task):</strong> copy <code>chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs</code> to a scratch file and add a <code>momoAdapter</code> (where <code>resultCode === 0</code> maps to <code>SUCCEEDED</code>, anything else to <code>FAILED</code>, and VND is whole ×1, <em>not</em> multiplied by 100 — matching Stripe VND zero-decimal). Verify that <code>applyTransition()</code> requires zero edits!</li>
</ol>
<p><strong>Done when:</strong> Demo 1 shows <code>48.0</code> connections exhausting the 40-connection pool already at <code>400 ms</code> gateway latency (vs <code>0.96 / 40</code> when closing DB tx first), saving <code>44.1%</code> ($887.31 → $496.25/month) when archiving only <code>webhook_payloads</code> (&gt;6m) and <code>88.9%</code> ($887.31 → $98.31/month) when archiving all 4 tables (&gt;6m) to R2; Demo 2 balances at <code>2,500,000 VND</code> with <code>Lech = 0</code> and <code>1</code> refund request; Demo 3 confirms <code>1,150,000 VND</code> with both lost-webhook orders rescued; and your scratch <code>momoAdapter</code> settles cleanly without touching <code>applyTransition()</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Payment Intent vs Payment Attempt</span><span class="v">Intent represents the single business obligation to collect money for an order; Attempt represents each concrete call to an external gateway (an Intent can have multiple Attempts).</span></div>
  <div class="kv"><span class="k">Terminal State vs Retryable</span><span class="v"><code>SUCCEEDED</code> and <code>CANCELED</code> are strict terminal states; <code>EXPIRED</code> is terminal with one exception (<code>→ MANUAL_REVIEW</code>); <code>FAILED</code> is non-terminal and retryable.</span></div>
  <div class="kv"><span class="k">webhook_inbox vs webhook_payloads</span><span class="v"><code>webhook_inbox</code> is a tiny unpartitioned table holding global deduplication keys; <code>webhook_payloads</code> stores raw <code>BYTEA</code> bodies + headers (49.6% of storage), partitioned monthly for R2 archival.</span></div>
  <div class="kv"><span class="k">Optimistic Concurrency</span><span class="v">Avoids read locks by attaching <code>AND version = $v</code> to the <code>UPDATE</code>; if another transaction modified the row in between, 0 rows match so you re-read instead of blindly overwriting.</span></div>
  <div class="kv"><span class="k">Active Status Polling &amp; Grace Window</span><span class="v">Poller scans <code>payment_attempts</code> stuck in <code>AWAITING_CUSTOMER</code>/<code>UNKNOWN_TIMEOUT</code> when webhooks vanish; Grace Window adds a buffer past display TTL before Sweeper marks <code>EXPIRED</code>.</span></div>
  <div class="kv"><span class="k">Provider Adapter Pattern</span><span class="v">An abstraction layer translating gateway APIs, currency units (VNPay ×100, MoMo ×1, Stripe VND zero-decimal ×1), error codes, and HMAC schemes into one uniform internal contract.</span></div>
  <div class="kv"><span class="k">Double Capture &amp; CAPTURED_DUPLICATE</span><span class="v">An anomaly where two separate Attempts for the same Intent both deduct money; the handler catches unique error <code>23505</code>, records Attempt #2 as <code>CAPTURED_DUPLICATE</code>, and inserts into <code>refund_requests</code>.</span></div>
  <div class="kv"><span class="k">Transactional Outbox, BullMQ &amp; Dead-Letter Queue (DLQ)</span><span class="v">Outbox writes events inside the same DB <code>COMMIT</code> for a relay to push to a Redis job queue (like BullMQ in Node.js); jobs failing all retries move to a DLQ for manual inspection.</span></div>
  <div class="kv"><span class="k">PCI-DSS &amp; Distributed Tracing</span><span class="v">PCI-DSS is the mandatory security standard for systems handling payment card numbers; Distributed Tracing propagates a <code>trace_id</code> across services to track end-to-end payment latency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>External payments are always asynchronous: treat the browser Redirect URL as <strong>read-only UI</strong>, and let signed server-to-server Webhooks plus an Active Status Poller drive state transitions.</li>
  <li>Never hold a PostgreSQL transaction open while calling a gateway HTTP API — Little&apos;s Law proves a 1-second slowdown under flash-sale load (or ~1.6 s at regular peak) can exhaust your DB connection pool and cause cascading 502s.</li>
  <li>Split <code>payment_intents</code> from <code>payment_attempts</code> (nullable <code>provider_ref</code> + <code>merchant_ref</code>), mark Intent <code>FAILED</code> only when all open Attempts have finished, guard transitions with <code>UPDATE ... WHERE status = &apos;PENDING&apos; AND version = $v</code>, and enforce <code>uq_one_succeeded_attempt</code> (catching <code>23505</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>).</li>
  <li>Separate <strong>Redirect timeout</strong> (no money deducted yet → query then safely create a new Attempt) from <strong>Direct Charge timeout</strong> (keep <code>UNKNOWN_TIMEOUT</code>, reuse <code>Idempotency-Key</code> on Stripe or call <code>queryStatus</code> on VNPay/MoMo). Set gateway expiry ≤ <code>expires_at</code> where supported (VNPay/MoMo), keep Stripe&apos;s 30-min minimum + call <code>checkout.sessions.expire</code> on sweep (or use Intent TTL ≥ 30 min), and never silently drop a late <code>SUCCEEDED</code> webhook after <code>EXPIRED</code> or <code>FAILED</code>.</li>
  <li>Verify every webhook over exact raw bytes with <code>crypto.timingSafeEqual</code>, enforce a timestamp window on gateways that sign one (like Stripe <code>t=</code>), deduplicate every gateway via <code>webhook_inbox</code> (separate from monthly-partitioned <code>webhook_payloads</code> → R2), and assert <code>amount_minor</code> + <code>currency</code> match your DB record.</li>
  <li>Isolate VNPay (×100), MoMo (×1), Stripe (VND zero-decimal ×1), and VietQR behind a <code>PaymentProvider</code> adapter so your core state machine and Lesson 8.1 double-entry ledger stay gateway-agnostic. Next up: <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3 — Idempotency, reconciliation, and exactly-once money movement</a> and <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Lesson 8.4 — Audit trails, limits, and fraud hooks</a>.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">How Stripe handles network failures, retries, and atomic recovery keys in production payment pipelines.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library — Timeouts, retries, and backoff with jitter</span><span class="lc-sub">Deep operational guidance on surviving slow external dependencies without triggering connection exhaustion or retry storms.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Explicit Locking &amp; Concurrency Control</span><span class="lc-sub">Reference for row-level locks, conditional updates, and preventing concurrent state-machine races inside ACID transactions.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:crypto &amp; node:sqlite)</span><span class="lc-sub">Official reference for timingSafeEqual HMAC verification and built-in SQLite used across all three demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2 · Case study: thanh toán và ví</span>
<h2>Thanh toán không phải một lời gọi HTTP: làm chủ máy trạng thái và cổng bên ngoài</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>, bạn đã dựng sổ cái bút toán kép để tiền đã vào hệ thống không bao giờ trôi hay biến mất. Giờ lùi lại đúng một bước trước đó: chuyện gì xảy ra trong vài phút đầy rủi ro từ lúc người dùng bấm <strong>Nạp 300.000 VND</strong> trên <code>cuongthai.com</code> (hoặc đóng phí phòng lab trên <strong>LabFlow</strong>) cho tới khi cổng bên ngoài xác nhận đã thu được tiền? Trình duyệt có thể bị đóng ngang, mạng rớt gói, webhook đến trước redirect hoặc đến trễ sau khi đơn đã hết hạn. Học xong bài này, bạn thiết kế được máy trạng thái thanh toán chống đua đồng thời, tách rạch ròi <code>Payment Intent</code> (ý định thanh toán) với <code>Payment Attempt</code> (lượt thử thanh toán), nối sạch vào sổ cái bài 8.1 và bọc gọn VNPay, MoMo, Stripe, VietQR sau một tầng trừu tượng hoá đa cổng.</p>

<h3>1. Vì sao thanh toán ngoài luôn bất đồng bộ: liên tưởng đời thường và ba thảm hoạ ngây thơ</h3>
<p>Hãy tưởng tượng thanh toán online giống như trả tiền bằng chuyển khoản hoặc quẹt thẻ ở một quán ăn đông khách có máy POS của ngân hàng đặt ở quầy riêng. Nhân viên phục vụ (backend của bạn) viết một phiếu chờ ghi <strong>ĐANG CHỜ</strong> (<code>PENDING</code>) rồi chỉ khách sang quầy ngân hàng (VNPay, MoMo hoặc Stripe). Kể từ giây đó, có hai đường truyền hoàn toàn độc lập đua nhau chạy về bếp:</p>
<ul>
  <li><strong>Đường 1 — Khách đi bộ quay lại bàn (Browser Redirect / Return URL — chuyển hướng trình duyệt):</strong> không đáng tin, mong manh và có thể KHÔNG BAO GIỜ xảy ra. Khách có thể chạy về bàn hô &quot;em chuyển rồi!&quot; trước khi máy POS kịp kêu ting-ting, có thể nói dối bằng cách tự sửa giấy biên nhận, hoặc chuyển xong rồi đi thẳng ra bãi xe lấy xe về luôn (đóng tab trình duyệt, rớt 4G) không quay lại bàn.</li>
  <li><strong>Đường 2 — Máy POS kêu ting-ting thẳng vào máy thu ngân (Server-to-Server Webhook / IPN — thông báo thanh toán tức thì từ máy chủ tới máy chủ):</strong> có chữ ký mật mã, không phụ thuộc trình duyệt và được giao theo mô hình <em>at-least-once</em> (giao ít nhất một lần — nghĩa là có thể đến hai lần, đến sai thứ tự, đến trước khi khách quay lại bàn, hoặc bị trễ/rớt nếu máy chủ của bạn đang khởi động lại).</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6 — Thiết kế webhook (2): bên nhận</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-4-webhook">10.5 — Bên gửi</a>: xác thực chữ ký HMAC trên body thô (raw body), trả <code>2xx</code> thật nhanh và đẩy việc nặng vào hàng đợi. Bài này KHÔNG nhắc lại cơ chế viết endpoint nhận webhook cơ bản; ta dành toàn bộ dung lượng đi sâu cấp hệ thống vào <strong>máy trạng thái thanh toán</strong>, các cuộc đua giữa redirect/webhook/job hết hạn, cơ chế chủ động truy vấn trạng thái khi mất webhook, tầng adapter đa cổng và cách khớp nguyên tử với sổ cái bút toán kép bài 8.1.</p></div>

<p>Ở nhiều đồ án nhóm (như SWP391) lẫn startup giai đoạn đầu, lỗi thanh toán phổ biến nhất nhìn tưởng rất vô hại khi chạy thử trên localhost: lập trình viên viết route <code>GET /payment/return?orderId=...&amp;status=00</code>, thấy chữ <code>status=00</code> trên thanh địa chỉ là chạy thẳng <code>UPDATE wallets SET balance = balance + amount</code>. Ra môi trường thật, đúng một đường tắt đó gây ra ba thảm hoạ liền lúc:</p>
<ol>
  <li><strong>In tiền miễn phí bằng cách sửa URL:</strong> bất kỳ ai cũng có thể mở trình duyệt gõ <code>?orderId=123&amp;status=00</code> mà chưa từng mở app ngân hàng.</li>
  <li><strong>Cộng tiền hai hoặc ba lần:</strong> khách bấm F5 trang cảm ơn, hoặc trình duyệt vừa redirect về thì webhook bay tới cộng thêm lần nữa.</li>
  <li><strong>Mất tiền mà không lên điểm:</strong> khách chuyển khoản xong trên app ngân hàng, điện thoại vừa nhảy từ Wi-Fi sang 4G làm rớt trang redirect — <code>/payment/return</code> không bao giờ được gọi, khách trừ tiền thật còn ví vẫn bằng 0.</li>
</ol>

<div class="note-ct"><strong>Bối cảnh thật của <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> chạy sau Cloudflare → nginx → Docker trên một VPS 6 GB RAM. Hãy nhớ hai sự thật vận hành đã xảy ra trên chính hệ thống này: Cloudflare cắt mọi HTTP request chạy quá khoảng <strong>100–125 giây</strong> (lỗi <code>524</code>), và ngày <strong>18/08/2026</strong> một lần dựng nhầm Dockerfile từng khiến API chết <strong>502 khoảng 7 phút</strong>. Người dùng cần 30 giây tới vài phút để mở app ngân hàng, nhập OTP, quét mã QR — vì vậy bạn <em>không bao giờ</em> giữ một HTTP request mở để chờ thanh toán, và <em>không bao giờ</em> được giả định server mình luôn sống 100% đúng giây cổng bắn webhook.</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Tạo</span><span class="lz-t">Intent &amp; Attempt</span><span class="lz-d">Backend ghi <code>CREATED</code> vào CSDL, đóng giao dịch DB, gọi API cổng ngoài với timeout chặt, cập nhật <code>PENDING</code> và trả URL thanh toán.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Trả</span><span class="lz-t">Khách ở cổng ngoài</span><span class="lz-d">Người dùng rời web sang VNPay/MoMo/Stripe/app ngân hàng (30 giây–15 phút). Máy chủ của bạn không giữ kết nối nào mở.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Xác nhận</span><span class="lz-t">Webhook vs Redirect</span><span class="lz-d">Redirect chỉ đọc CSDL để vẽ giao diện. Webhook/IPN có chữ ký (hoặc bộ hỏi chủ động Active Poller nếu mất webhook) mới được phép đổi trạng thái sang <code>SUCCEEDED</code> hoặc <code>FAILED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Ghi sổ</span><span class="lz-t">Sổ cái nguyên tử + Outbox</span><span class="lz-d">Trong cùng một giao dịch ACID: khoá điều kiện <code>PENDING → SUCCEEDED</code>, ghi bút toán kép cân bằng (Bài 8.1) và ghi sự kiện outbox gửi biên lai / mở khoá.</span></div>
</div>

<h3>2. Con số trước: lưu lượng ghi trạng thái, Định luật Little làm cạn pool DB và chi phí lưu trữ</h3>
<p>Trước khi vẽ bảng, hãy tính con số tải và điểm gãy. Có một cái bẫy rất nhiều kỹ sư backend dính phải khi chuyển từ web nhỏ sang hệ có giờ cao điểm: <strong>endpoint thanh toán hiếm khi có QPS cao nhất hệ thống, nhưng lại là endpoint dễ đánh sập toàn bộ cơ sở dữ liệu nhất</strong> vì nó phải gọi mạng ra cổng bên ngoài có độ trễ khó lường.</p>
<p>Hãy chạy chương trình ước lượng thật (<code>chay/sysd-8-2-luong-thanh-toan/01-uoc-luong-luong-thanh-toan.mjs</code>) cho 3 quy mô — <code>cuongthai.com</code> (200 đơn/ngày), <strong>LabFlow AI cho 50 trường đại học</strong> (8.000 đơn/ngày) và một sàn thương mại / ví điện tử tầm trung (200.000 đơn/ngày) — đồng thời áp dụng <strong>Định luật Little</strong> (<code>L = λ × W</code>, từ <a href="/courses/system-design/learn?lessonSlug=sysd-1-2-nut-that">Bài 1.2</a>) để nhìn tận mắt chuyện gì xảy ra với pool 30 kết nối PostgreSQL khi cổng bên ngoài bị chậm:</p>

<pre><code class="language-javascript">// chay/sysd-8-2-luong-thanh-toan/01-uoc-luong-luong-thanh-toan.mjs (cong thuc chinh)
const webhookPayloadBytesPerIntent = WEBHOOKS_PER_INTENT * WEBHOOK_PAYLOAD_BYTES;
const bytesPerIntentTotal =
  INTENT_ROW_BYTES +
  ATTEMPTS_PER_INTENT * ATTEMPT_ROW_BYTES +
  EVENTS_PER_INTENT * EVENT_ROW_BYTES +
  webhookPayloadBytesPerIntent; // webhook_payloads (raw body) chiem 49.6%; webhook_inbox rieng rat nho

// Phan B: Dinh luat Little (L = lambda * W) o kich ban flash-sale 40 intent/s (pool = 30)
for (const wMs of [150, 400, 1_000, 4_000, 12_000]) {
  const activeConns = PEAK_INTENTS_PER_SEC * (wMs / 1000);
  // Neu activeConns &gt;= DB_POOL_MAX (30), luong thanh toan lam chet doi moi truy van khac tren CSDL!
}
// Cach dung: commit DB trong ~8 ms truoc khi goi HTTP ngoai -&gt; L = 40 * 0.008 = 0.32 ket noi</code></pre>

<div class="out">=== UOC LUONG HE THONG LUONG THANH TOAN &amp; CONG BEN NGOAI ===
Gia dinh chung: YEARS=5, PEAK_MULT=8x, Pheu=65% SUCCEEDED / 10% FAILED / 25% EXPIRED
Gia dinh ban ghi: 1.18 attempt/intent, 3.4 state_events/intent, 1.15 webhooks/intent
Kich thuoc uoc luong: intent=420B, attempt=680B, event=260B, webhook_payloads=1800B

--- PHAN A: QPS &amp; DUNG LUONG 5 NAM THEO 3 QUY MO ---
Tong byte trung binh moi Payment Intent (4 bang du lieu chinh): 4,176 bytes

[cuongthai.com (1 VPS 6 GB)] — 200 intent/ngay
  QPS tao intent: TB 0.0023/s | Dinh (8x): 0.02/s
  Tong luot ghi trang thai luc dinh (4 bang): 0.12 writes/s
  Sau 5 nam: 365,000 intents -&gt; 1.42 GiB (trong do webhook_payloads chiem 49.6%)
[LabFlow AI (50 truong)] — 8,000 intent/ngay
  QPS tao intent: TB 0.0926/s | Dinh (8x): 0.74/s
  Tong luot ghi trang thai luc dinh (4 bang): 4.99 writes/s
  Sau 5 nam: 14,600,000 intents -&gt; 56.79 GiB (trong do webhook_payloads chiem 49.6%)
[San thuong mai / vi tam trung] — 200,000 intent/ngay
  QPS tao intent: TB 2.3148/s | Dinh (8x): 18.52/s
  Tong luot ghi trang thai luc dinh (4 bang): 124.63 writes/s
  Sau 5 nam: 365,000,000 intents -&gt; 1419.70 GiB (trong do webhook_payloads chiem 49.6%)

Chi phi luu tru quy mo tam trung (1419.7 GiB / 5 nam):
  Giu nong 100% tren Managed PG SSD ($0.25/GiB-thang): $354.92/thang
  Chi day raw webhook_payloads cu (&gt;12 thang) sang R2 nen 0.2x: $215.88/thang (tiet kiem 39.2%)
  Day TOAN BO du lieu cu (ca 4 bang &gt;12 thang) sang R2 nen 0.2x: $74.39/thang (tiet kiem 79.0%)

--- PHAN B: DINH LUAT LITTLE (L = lambda * W) — FLASH-SALE 40 intent/s, DB POOL = 30 ---
(Doi chieu: o dinh thuong ngay 18.52 intent/s cua san tam trung, pool 30 can o W &gt;= 1,620 ms)
Kich ban 1 (SAI): Mo BEGIN PostgreSQL roi goi API cong thanh toan trong khi giu ket noi DB
  Do tre cong ngoai W =   150 ms -&gt; L =   6.0 ket noi DB giu cung luc | Con du
  Do tre cong ngoai W =   400 ms -&gt; L =  16.0 ket noi DB giu cung luc | Con du
  Do tre cong ngoai W =  1000 ms -&gt; L =  40.0 ket noi DB giu cung luc | CAN POOL -&gt; 502/504 DAY CHUYEN!
  Do tre cong ngoai W =  4000 ms -&gt; L = 160.0 ket noi DB giu cung luc | CAN POOL -&gt; 502/504 DAY CHUYEN!
  Do tre cong ngoai W = 12000 ms -&gt; L = 480.0 ket noi DB giu cung luc | CAN POOL -&gt; 502/504 DAY CHUYEN!

Kich ban 2 (DUNG): Dong transaction DB (W_db = 8 ms) truoc khi goi HTTP cong ngoai
  Du cong ngoai lag 12,000 ms, so ket noi DB giu cung luc van chi la L = 0.32 / 30 ket noi!

--- PHAN C: TAI QUET DON TREO (POLL sau 3p, EXPIRE = 15p + 2p an han, 2 lan query/don bo do, quet moi 60s) ---
[cuongthai.com (1 VPS 6 GB)]
  Dong PENDING luc dinh (cua so 17p): uoc luong thuc te ~6 dong (25% bo do + 75% chot TB 1.5p) | can tren ~19 dong
  Luu luong goi API Query cua cong (don bo do x2 + 2% mat webhook x1): ~0.010 req/s
[LabFlow AI (50 truong)]
  Dong PENDING luc dinh (cua so 17p): uoc luong thuc te ~239 dong (25% bo do + 75% chot TB 1.5p) | can tren ~756 dong
  Luu luong goi API Query cua cong (don bo do x2 + 2% mat webhook x1): ~0.381 req/s
[San thuong mai / vi tam trung]
  Dong PENDING luc dinh (cua so 17p): uoc luong thuc te ~5,972 dong (25% bo do + 75% chot TB 1.5p) | can tren ~18,889 dong
  Luu luong goi API Query cua cong (don bo do x2 + 2% mat webhook x1): ~9.537 req/s</div>

<div class="callout warn"><p><strong>Ghi chú giả định &amp; môi trường đo:</strong> Output trên chạy thật trên máy soạn (macOS arm64, Node v26.8.1). Mọi kích thước dòng, tỉ lệ phễu (65%/10%/25%), thời gian chốt trung bình của nhóm hoàn tất (1,5 phút), dung lượng raw body trong <code>webhook_payloads</code> (1.800 B), giá Managed PG SSD ($0,25/GiB-tháng) và R2 ($0,015/GiB-tháng) đều là giả định back-of-the-envelope công khai — bạn đổi trực tiếp bằng biến môi trường ở bài Thực hành 1.</p></div>

<p>Bốn quyết định kiến trúc rút thẳng ra từ các con số trên:</p>
<ol>
  <li><strong>Tuyệt đối KHÔNG giữ transaction DB mở trong lúc gọi HTTP ra cổng thanh toán:</strong> ở <strong>kịch bản flash-sale đột biến 40 lượt thanh toán/giây</strong> (gấp ~2,2× đỉnh thường ngày 18,52/s của sàn tầm trung), ngay khoảnh khắc VNPay hay Stripe chậm từ 150 ms lên 1.000 ms, Định luật Little đòi <code>L = 40</code> kết nối DB giữ cùng lúc — làm cạn sạch pool 30 kết nối và kéo sập luôn đăng nhập, xem khoá học lẫn nhận webhook của toàn web (ngay cả ở đỉnh thường ngày 18,52/s, pool 30 cũng cạn sạch khi độ trễ chạm ~1,62 giây). Đóng transaction DB trong ~8 ms rồi mới gọi HTTP ra ngoài giữ mức chiếm pool chỉ còn <code>0,32</code> kết nối ngay cả khi cổng treo 12 giây.</li>
  <li><strong>Riêng bảng <code>webhook_payloads</code> (raw body + header) chiếm gần một nửa (49,6%) dung lượng thanh toán:</strong> hãy tách rạch ròi bảng khoá chống trùng <strong><code>webhook_inbox</code></strong> (rất nhỏ, <em>không</em> partition để khoá chính chống trùng xuyên tháng) khỏi kho lưu raw payload <strong><code>webhook_payloads</code></strong> (partition theo tháng để đẩy các tháng cũ hơn 12 tháng sang kho lạnh nén Cloudflare R2). Lưu ý hai mức tiết kiệm chi phí 5 năm ở quy mô 200.000 đơn/ngày ($354,92/tháng nếu giữ nóng 100%): <strong>chỉ đẩy riêng raw <code>webhook_payloads</code> cũ sang R2</strong> tiết kiệm <strong>~39,2%</strong> ($354,92 → $215,88/tháng, giữ 3 bảng giao dịch nóng trên PG để tra cứu tức thì); còn nếu <strong>đẩy toàn bộ dữ liệu cũ hơn 12 tháng của cả 4 bảng</strong> sang kho lạnh nén R2 thì mới tiết kiệm <strong>79,0%</strong> ($354,92 → $74,39/tháng).</li>
  <li><strong>Chỉ mục từng phần (partial index) giúp job quét hết hạn và poller gần như miễn phí:</strong> ngay cả ở quy mô 200.000 đơn/ngày (365 triệu dòng sau 5 năm), cận trên tuyệt đối trong cửa sổ 17 phút đỉnh là ~18.889 dòng (nếu chưa chốt đơn nào), còn <strong>ước lượng thực tế theo tỉ lệ bỏ dở chỉ khoảng ~5.972 dòng <code>PENDING</code></strong> (25% đơn bỏ dở nằm đủ 17 phút ≈ 4.722 dòng, cộng 75% đơn chốt nhanh trung bình ~1,5 phút ≈ 1.250 dòng). Nhờ đặt partial index <code>WHERE status = &apos;PENDING&apos;</code> trên <code>payment_intents</code> (cho Expiry Sweeper) và <code>WHERE status IN (&apos;AWAITING_CUSTOMER&apos;, &apos;UNKNOWN_TIMEOUT&apos;)</code> trên <code>payment_attempts</code> (cho Active Poller), cả hai chỉ mục nằm gọn trong vài MB RAM thay vì quét hàng trăm triệu dòng lịch sử.</li>
  <li><strong>Để ý giới hạn tần suất (rate limit) của API truy vấn phía cổng:</strong> ở 200.000 đơn/ngày, hỏi lại các đơn bỏ dở 2 lần cộng 2% đơn mất webhook tạo ra ~9,5 req/s gọi sang API Query của cổng. Không bao giờ quét hỏi lại mỗi 10 giây một cách mù quáng; hãy hỏi theo các mốc giãn cách (ví dụ phút thứ 3 và phút thứ 17 ngay trước khi chốt hết hạn) kèm backoff.</li>
</ol>

<h3>3. Thiết kế máy trạng thái thanh toán: tách Intent với Attempt, bảng luật chuyển đổi và các bất biến</h3>
<p>Một lỗi mô hình hoá âm thầm phá hỏng gần như mọi hệ thống thanh toán đầu tay: nhét thẳng <code>provider</code>, <code>provider_tx_id</code> và <code>payment_status</code> thành 3 cột trên bảng <code>orders</code>. Vì sao cách đó gãy ngay ngày đầu?</p>
<p>Tưởng tượng Cường mua gói khoá học 300.000 VND trên <code>cuongthai.com</code>. Lần đầu Cường chọn <strong>MoMo</strong> nhưng ví MoMo chỉ còn 50.000 VND nên thất bại. Hai phút sau, vẫn trên màn hình đơn hàng đó, Cường đổi sang <strong>VNPay</strong> và trả thành công. Nếu bạn chỉ có một cột <code>provider_tx_id</code> trên bảng <code>orders</code>, lượt VNPay đã ghi đè mã giao dịch của MoMo — 30 giây sau khi webhook báo thất bại trễ của MoMo bay về, hệ thống hoặc không khớp được đơn, hoặc tệ hơn là ghi đè hỏng đơn đã trả! Nguy hiểm hơn nữa, nếu khách mở 2 tab bấm thanh toán song song cả MoMo lẫn VNPay, một cột đơn độc hoàn toàn mù tịt không theo dõi nổi hai lượt đang bay song song.</p>
<p>Mô hình chuẩn production tách thanh toán thành <strong>hai máy trạng thái lồng nhau</strong>:</p>
<ul>
  <li><strong><code>payment_intents</code> (Ý định thanh toán — 1 dòng cho mỗi đơn hàng / lệnh nạp ví):</strong> trả lời câu hỏi <em>&quot;Người dùng đã trả đủ 300.000 VND cho Đơn #42 chưa?&quot;</em> Vòng đời: <code>CREATED → PENDING → SUCCEEDED | FAILED | EXPIRED | CANCELED</code>, kèm một trạng thái cảnh báo rõ ràng <code>MANUAL_REVIEW</code> (chờ rà soát / bù trừ) cho các bất thường (như webhook <code>SUCCEEDED</code> đến trễ sau khi đã <code>EXPIRED</code>). Từ <code>FAILED</code>, khách có thể mở lượt thử mới để đưa Intent quay lại <code>PENDING</code>.</li>
  <li><strong><code>payment_attempts</code> (Lượt thử thanh toán — mỗi lần gọi sang 1 cổng cụ thể tạo 1 dòng riêng):</strong> trả lời câu hỏi <em>&quot;Lượt #1 qua MoMo (mã <code>momo_991</code>) và lượt #2 qua VNPay (mã <code>vnp_1001</code>) kết thúc ra sao?&quot;</em> Vòng đời: <code>INITIATED → AWAITING_CUSTOMER → SUCCEEDED | FAILED | EXPIRED | UNKNOWN_TIMEOUT | CAPTURED_DUPLICATE</code> (trong đó <code>CAPTURED_DUPLICATE</code> dùng để ghi nhận khoản thu thật bị trùng từ Attempt #2 nhằm xếp hàng hoàn tiền tự động).</li>
</ul>

<div class="callout ok"><p>↪ Khái niệm máy trạng thái job nền đã học ở <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3 — Job nền: trạng thái, retry và vấn đề mồ côi</a>: ở đó ta có 4 trạng thái cho transcode video (<code>PENDING → PROCESSING → READY | FAILED</code>). Chạm tới tiền, máy trạng thái có thêm hai luật sắt mà job video không có: (1) <strong>timeout ở lời gọi trừ tiền trực tiếp KHÔNG phải là thất bại</strong> (bạn không được tự tiện retry bằng mã mới khi chưa biết ngân hàng đã trừ thẻ hay chưa), và (2) <strong>hai lượt thử của cùng một Intent tuyệt đối không được phép cùng cộng tiền vào ví</strong>.</p></div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chưa chốt / cho thử lại (Non-terminal &amp; Retryable)</span><span class="lz-v"><code>CREATED</code> (đã lưu cục bộ trước khi gọi cổng), <code>PENDING</code> (đang có ít nhất 1 Attempt mở chờ kết quả), và <code>FAILED</code> (mọi Attempt đã thất bại; khách vẫn mở được Attempt mới quay lại <code>PENDING</code>, hoặc nếu nhận webhook <code>SUCCEEDED</code> đến trễ thì chuyển sang <code>SUCCEEDED</code>/<code>MANUAL_REVIEW</code> — không bao giờ nuốt im tiền thật).</span></div>
  <div class="lz-layer"><span class="lz-k">Trạng thái mơ hồ (Ambiguous)</span><span class="lz-v"><code>UNKNOWN_TIMEOUT</code> (trên Attempt): lời gọi HTTP sang cổng bị timeout hoặc đứt kết nối trước khi nhận phản hồi. Với <strong>API trừ trực tiếp</strong> (Stripe confirm, charge thẻ lưu token), <strong>cấm</strong> tự suy diễn là <code>FAILED</code> — phải gửi lại bằng đúng <code>Idempotency-Key</code> cũ (nếu cổng hỗ trợ như Stripe) hoặc gọi <code>queryStatus</code> bằng mã giao dịch cũ. Với <strong>luồng Redirect tạo link checkout</strong>, khách chưa hề nhận URL nên chưa trừ tiền: <code>queryStatus</code> bằng mã cũ rồi tạo mã mới an toàn.</span></div>
  <div class="lz-layer"><span class="lz-k">Kết thúc (Terminal &amp; Terminal có ngoại lệ)</span><span class="lz-v"><code>SUCCEEDED</code> (terminal chặt: đã ghi sổ cái đúng 1 lần; hoàn tiền/tranh chấp đi bằng bút toán đảo riêng) và <code>CANCELED</code> (terminal chặt). Riêng <code>EXPIRED</code> (đóng sau TTL + ân hạn) là <strong>terminal có đúng một ngoại lệ duy nhất</strong>: mọi chuyển đổi thường bị chặn, chỉ mở lối thoát <code>EXPIRED → MANUAL_REVIEW</code> khi webhook <code>SUCCEEDED</code> đến trễ.</span></div>
  <div class="lz-layer"><span class="lz-k">Lối thoát bất thường (Escalation)</span><span class="lz-v"><code>MANUAL_REVIEW</code> (hoặc cờ <code>needs_manual_review = true</code>) kết hợp trạng thái Attempt <code>CAPTURED_DUPLICATE</code> và hàng đợi <code>refund_requests</code>: kích hoạt khi tiền thật bay về sau lúc <code>EXPIRED</code> hoặc khi Attempt thứ 2 cũng trừ tiền thành công (Double Capture). Bắn cảnh báo P1 ngay + xếp hàng hoàn tiền tự động, tuyệt đối không nuốt im.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Từ trạng thái (Intent)</th>
      <th>Sự kiện đến / đích muốn chuyển</th>
      <th>Hợp lệ?</th>
      <th>Hành vi chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>CREATED</code></td>
      <td>Cổng trả về URL thanh toán → <code>PENDING</code></td>
      <td>Có</td>
      <td>Lưu mã Attempt + URL (truyền hạn phía cổng ≤ <code>expires_at</code> nếu cổng cho phép như <code>vnp_ExpireDate</code> của VNPay hay MoMo; riêng Stripe Checkout Session bắt tối thiểu 30 phút nên giữ mức tối thiểu 30 phút và dựa vào <code>checkout.sessions.expire</code> khi Sweeper chạy, hoặc đặt TTL Intent ≥ 30 phút), ghi nhật ký sự kiện, trả URL cho trình duyệt.</td>
    </tr>
    <tr>
      <td><code>PENDING</code></td>
      <td>Webhook có chữ ký / Poller xác nhận đã trả → <code>SUCCEEDED</code></td>
      <td>Có</td>
      <td>Chạy <code>UPDATE ... WHERE status=&apos;PENDING&apos; AND version=$v</code> nguyên tử + ghi sổ cái bút toán kép (Bài 8.1) + outbox trong 1 giao dịch ACID.</td>
    </tr>
    <tr>
      <td><code>PENDING</code></td>
      <td>Webhook có chữ ký / Poller báo từ chối (<code>FAILED</code>)</td>
      <td>Có điều kiện</td>
      <td>Đánh dấu Attempt đó là <code>FAILED</code>. <strong>Chỉ chuyển Intent sang <code>FAILED</code> khi MỌI Attempt đang mở (<code>INITIATED</code>, <code>AWAITING_CUSTOMER</code>, <code>UNKNOWN_TIMEOUT</code>) đã kết thúc</strong>; nếu vẫn còn Attempt khác đang mở (vd khách mở 2 tab MoMo + VNPay) thì <em>giữ nguyên Intent ở <code>PENDING</code></em>!</td>
    </tr>
    <tr>
      <td><code>FAILED</code></td>
      <td>Khách mở Attempt mới → <code>PENDING</code>, <em>hoặc</em> webhook <code>SUCCEEDED</code> đến sau (Attempt khác / retry)</td>
      <td>Có / Leo thang!</td>
      <td>Khách tạo Attempt mới đưa Intent về <code>PENDING</code>. Nếu webhook <code>SUCCEEDED</code> bay về khi Intent đang <code>FAILED</code>: <strong>tuyệt đối không bỏ qua im lặng!</strong> Chuyển <code>FAILED → SUCCEEDED</code> và ghi sổ cái (nếu đơn chưa hết hạn / còn hàng hoặc nạp ví), hoặc đẩy <code>MANUAL_REVIEW</code> + xếp hàng <code>refund_requests</code> nếu đã hết tài nguyên.</td>
    </tr>
    <tr>
      <td><code>PENDING</code></td>
      <td>Quá <code>expires_at + grace</code> và hỏi lại cổng vẫn chưa trả → <code>EXPIRED</code></td>
      <td>Có</td>
      <td>Gọi <code>queryStatus</code> lần cuối; nếu vẫn chưa trả thì gọi API huỷ/vô hiệu phiên phía cổng (nếu cổng hỗ trợ), đóng Intent &amp; các Attempt đang mở sang <code>EXPIRED</code>, trả lại tồn kho / suất đặt phòng lab (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>).</td>
    </tr>
    <tr>
      <td><code>SUCCEEDED</code></td>
      <td>Webhook <code>SUCCEEDED</code> gửi trùng (cùng Attempt)</td>
      <td>Bỏ qua (200)</td>
      <td>Trả <code>200 OK</code> để cổng ngừng retry; KHÔNG ghi lại vào sổ cái.</td>
    </tr>
    <tr>
      <td><code>SUCCEEDED</code></td>
      <td>Webhook <code>FAILED</code> đến trễ (từ Attempt #1 cũ)</td>
      <td>Cấm lùi</td>
      <td>Lưu raw body vào <code>webhook_payloads</code>, ghi nhận kết quả vào <code>webhook_inbox</code>, giữ nguyên Intent <code>SUCCEEDED</code>, trả <code>200 OK</code>. Không bao giờ lùi <code>SUCCEEDED → FAILED</code>.</td>
    </tr>
    <tr>
      <td><code>SUCCEEDED</code></td>
      <td>Webhook <code>SUCCEEDED</code> từ một Attempt #2 <em>khác</em></td>
      <td>Bất thường!</td>
      <td>Chỉ mục partial <code>UNIQUE</code> (<code>uq_one_succeeded_attempt</code>) chặn ghi <code>SUCCEEDED</code> lần 2 (Postgres ném lỗi <code>23505</code>). Handler <strong>bắt lỗi <code>23505</code> qua <code>SAVEPOINT</code></strong> (không để nổ HTTP 500 khiến cổng retry mãi), đổi Attempt #2 thành <code>CAPTURED_DUPLICATE</code> (nằm ngoài partial index), chèn yêu cầu vào bảng <code>refund_requests</code>, bật <code>needs_manual_review = true</code> và trả <code>200 OK</code>.</td>
    </tr>
    <tr>
      <td><code>EXPIRED</code></td>
      <td>Webhook <code>SUCCEEDED</code> đến trễ bay về (ngoại lệ hiếm)</td>
      <td>Leo thang!</td>
      <td>Chuyển sang <code>MANUAL_REVIEW</code> (lối thoát duy nhất của <code>EXPIRED</code> — không bao giờ im lặng bỏ qua!). Xếp hàng <code>refund_requests</code> nếu hết hàng/chỗ, hoặc xử lý theo chính sách tài chính (vd nạp ví không giới hạn tồn kho).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gộp chung mọi lỗi <code>timeout</code> thành <code>FAILED</code> (và lầm tưởng cổng nào cũng có <code>Idempotency-Key</code>).</strong> Hãy tách rõ hai loại gọi API sang cổng ngoài: (1) <strong>Luồng Redirect (tạo link checkout VNPay/MoMo/Stripe Checkout):</strong> lời gọi tạo URL chưa trừ tiền ai và khách chưa hề thấy trang thanh toán để nhập OTP; nếu timeout, bạn có thể <code>queryStatus</code> bằng mã cũ (<code>vnp_TxnRef</code> / <code>orderId</code>) rồi tạo Attempt mới với mã mới an toàn. (2) <strong>Luồng trừ tiền trực tiếp (Direct Charge — Stripe <code>PaymentIntents.confirm</code>, charge thẻ lưu token, tự động trích nợ ví):</strong> đây mới là bẫy trừ tiền hai lần! Lúc timeout, ngân hàng có thể đã trừ thẻ rồi mới rớt gói tin trả về — <em>tuyệt đối</em> giữ Attempt ở <code>UNKNOWN_TIMEOUT</code> (Intent giữ <code>PENDING</code>), cấm đánh <code>FAILED</code> rồi tạo mã mới. Nếu cổng hỗ trợ header <code>Idempotency-Key</code> như <strong>Stripe</strong> (học trọn vẹn ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>), gửi lại với <em>đúng key cũ</em>; nếu cổng không có header này (như <strong>VNPay/MoMo</strong> dựa vào <code>vnp_TxnRef</code>/<code>orderId</code> duy nhất), bắt buộc gọi <code>queryStatus</code> theo mã cũ để xác nhận kết quả trước khi làm bước tiếp theo.</p></div>

<h3>4. Cuộc đua kinh điển ngoài đời thật: Webhook đến trước Redirect, Redirect đến trước Webhook và Expiry đấu với Webhook</h3>
<p>Trong đầu người mới viết code, mọi thứ diễn ra thẳng tắp: tạo đơn → trả tiền → redirect → webhook. Trên mạng Internet thật, bốn nhân vật — trình duyệt của khách, máy chủ webhook của cổng, cron dọn đơn hết hạn (Expiry Sweeper) và worker chủ động hỏi cổng (Active Poller) — không dùng chung đồng hồ và đua nhau liên tục.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cuộc đua A: Webhook đến TRƯỚC Redirect</div><div class="lz-nsub">Cực kỳ phổ biến với mã QR và ví điện tử. Cổng gọi webhook về server trong 0,8 giây, chốt CSDL thành <code>SUCCEEDED</code> và ghi sổ cái. Ba giây sau trình duyệt mới tự chuyển hướng về <code>/payment/return</code>, đọc <code>SUCCEEDED</code> từ CSDL và hiện biên lai thành công ngay lập tức.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cuộc đua B: Redirect đến TRƯỚC Webhook</div><div class="lz-nsub">Hay gặp khi hàng đợi gửi webhook của cổng chậm 2–10 giây. Trình duyệt về tới <code>/payment/return</code> lúc CSDL vẫn là <code>PENDING</code>. Tuyệt đối không tin tham số query và đừng báo &quot;Thất bại&quot;! Hãy hiện màn hình &quot;Đang xác nhận giao dịch với ngân hàng…&quot; và gọi short-poll <code>GET /api/payments/:id/status</code> mỗi 1,5–2 giây (hoặc nghe qua SSE/WebSocket từ <a href="/courses/system-design/learn?lessonSlug=sysd-7-1-ket-noi">Bài 7.1</a>). Quá ~10–15 giây chưa thấy webhook thì backend chủ động gọi API hỏi cổng một lần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cuộc đua C: Khách đóng tab — KHÔNG BAO GIỜ có Redirect</div><div class="lz-nsub">Điện thoại hết pin hoặc rớt 4G đúng lúc vừa xác nhận OTP. Nhờ máy trạng thái chạy bằng Webhook có chữ ký (cộng lưới đỡ Active Poller), ví điểm vẫn được cộng chính xác và nằm sẵn chờ khách khi họ mở lại app.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cuộc đua D: Expiry Sweeper chốt <code>EXPIRED</code> trước webhook <code>SUCCEEDED</code> trễ</div><div class="lz-nsub">Hạn hiển thị là 15:00; khách bấm xác nhận OTP ở phút 14:58; ngân hàng chốt sổ lúc 15:03. Phòng thủ chuẩn gồm <strong>3 lớp</strong>: <em>Lớp 0 (chặn từ gốc)</em> — truyền hạn thanh toán sang cổng <strong>≤ <code>expires_at</code> của Intent</strong> ngay lúc tạo checkout với các cổng cho phép (<code>vnp_ExpireDate</code> của VNPay, <code>expireDate</code>/timeout của MoMo) để cổng tự từ chối giao dịch quá giờ. <strong>Ngoại lệ với Stripe Checkout Session:</strong> Stripe bắt buộc <code>expires_at</code> nằm trong khoảng <strong>30 phút đến 24 giờ</strong> nên không đặt được hạn 15 phút — giữ <code>expires_at</code> ở mức tối thiểu 30 phút và dựa vào <code>checkout.sessions.expire</code> do Sweeper gọi lúc chốt <code>EXPIRED</code>, hoặc đặt TTL của Intent ≥ 30 phút. <em>Lớp 1 (grace window + huỷ chủ động)</em> — Sweeper chỉ chạy sau 15 + 2 = 17 phút, gọi <code>queryStatus</code> kiểm lần cuối rồi gọi API huỷ/vô hiệu link phía cổng nếu cổng hỗ trợ (đặc biệt là Stripe <code>checkout.sessions.expire</code>) trước khi chốt <code>EXPIRED</code>. <em>Lớp 2 (ngoại lệ cuối)</em> — nhờ 2 lớp trên, ca thanh toán trễ trở thành ngoại lệ rất hiếm; nếu webhook <code>SUCCEEDED</code> vẫn bay về sau <code>EXPIRED</code>, leo thang ngay sang <code>MANUAL_REVIEW</code> + xếp hàng <code>refund_requests</code>, tuyệt đối không bỏ qua tiền thật!</div></div></div>
</div>

<p>Hãy chứng minh toàn bộ các cuộc đua trên bằng chương trình chạy thật trên <code>node:sqlite</code> (<code>chay/sysd-8-2-luong-thanh-toan/02-cuoc-dua-webhook-redirect-va-state-machine.mjs</code>). Phần 1 chạy cách làm ngây thơ (tin query string redirect và ghi đè trạng thái thẳng tay); Phần 2 chạy máy trạng thái nghiêm ngặt nối trực tiếp vào sổ cái bút toán kép 4 bảng của Bài 8.1 qua đủ 8 kịch bản thực chiến (bao gồm Double Capture bắt lỗi unique <code>23505</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>, mở 2 tab song song và ca <code>FAILED → SUCCEEDED</code>):</p>

<pre><code class="language-javascript">// chay/sysd-8-2-luong-thanh-toan/02-cuoc-dua-webhook-redirect-va-state-machine.mjs (trich doan)
// 1) Chi chuyen Intent sang FAILED khi MOI Attempt dang mo da ket thuc (tranh nuot tab thu 2!)
db.prepare("UPDATE payment_attempts SET status = 'FAILED' WHERE id = ?").run(attempt.id);
const openAttempts = db
  .prepare("SELECT COUNT(*) AS c FROM payment_attempts WHERE intent_id = ? AND status IN ('INITIATED', 'AWAITING_CUSTOMER', 'UNKNOWN_TIMEOUT')")
  .get(intent.id).c;
// Neu openAttempts &gt; 0 -&gt; giu Intent o PENDING!

// 2) Bat loi unique uq_one_succeeded_attempt (Postgres 23505) qua SAVEPOINT -&gt; CAPTURED_DUPLICATE + refund_requests
db.exec('SAVEPOINT sp_double_capture');
try {
  db.prepare("UPDATE payment_attempts SET status = 'SUCCEEDED' WHERE id = ?").run(attempt.id);
  db.exec('RELEASE sp_double_capture');
} catch (err) {
  if (/UNIQUE constraint failed/i.test(err.message)) {
    db.exec('ROLLBACK TO sp_double_capture'); db.exec('RELEASE sp_double_capture');
    // Chuyen Attempt #2 -&gt; CAPTURED_DUPLICATE + chen refund_requests + tra HTTP 200!
  }
}

// 3) Route Return URL tuyet doi CHI DOC — bo qua hoan toan query ?status=00!
function handleReturnUrlReadOnly(intentId, spoofedQueryStatus) {
  const row = db.prepare('SELECT id, status, ledger_tx_id FROM payment_intents WHERE id = ?').get(intentId);
  if (row.status === 'SUCCEEDED') return { ui: 'SHOW_SUCCESS_RECEIPT', dbStatus: row.status, ledgerTxId: row.ledger_tx_id };
  if (row.status === 'PENDING') return { ui: 'SHOW_CONFIRMING_SPINNER_AND_POLL_STATUS_API', dbStatus: row.status, ignoredQueryParam: spoofedQueryStatus };
  return { ui: &#96;SHOW_STATUS_&#36;{row.status}&#96;, dbStatus: row.status };
}</code></pre>

<div class="out">=== PHAN 1: CAI DAT NGAY THO — 4 THAM HOA KHI TIN REDIRECT &amp; KHONG MAY TRANG THAI ===
[Loi 1 - Bam F5 trang Redirect] Nap 1 lan 300,000 VND -&gt; vi cong 2 lan thanh 600,000 VND!
[Loi 2 - Webhook den sau Redirect] Cung don ord_naive_1 -&gt; vi nhay len 900,000 VND (in them 600,000 VND!)
[Loi 3 - Gia mao Redirect URL] Don ord_naive_2 chua he chuyen tien -&gt; vi nhay len 1,200,000 VND!
[Loi 4 - Webhook sai thu tu] Don ord_naive_1 da thu tien xong bi ghi de nguoc thanh status=FAILED!

=== PHAN 2: MAY TRANG THAI THANH TOAN CHUAN + SO CAI BUT TOAN KEP ===
[Ca 1 - Webhook truoc Redirect]
  1) Webhook den: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_1"}
  2) Redirect ve sau: {"ui":"SHOW_SUCCESS_RECEIPT","dbStatus":"SUCCEEDED","ledgerTxId":1}
[Ca 2 - Redirect truoc Webhook]
  1) Redirect ve som (query ?status=00): {"ui":"SHOW_CONFIRMING_SPINNER_AND_POLL_STATUS_API","dbStatus":"PENDING","ignoredQueryParam":"00"}
  2) 3 giay sau Webhook den: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_2"}
  3) Frontend poll lai status: {"ui":"SHOW_SUCCESS_RECEIPT","dbStatus":"SUCCEEDED","ledgerTxId":2}
[Ca 3 - Khach dong tab + Webhook trung + Webhook FAILED den tre]
  1) Webhook SUCCEEDED lan 1: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_3"}
  2) Webhook SUCCEEDED gui lai (trung eventId): {"httpStatus":200,"action":"DUPLICATE_IGNORED (TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_3)"}
  3) Webhook FAILED cu den tre: {"httpStatus":200,"action":"STALE_FAILED_IGNORED_ALREADY_SUCCEEDED"}
[Ca 4 - Tan cong gia mao chu ky &amp; sua so tien]
  1) Chu ky gia: {"httpStatus":401,"action":"REJECTED_BAD_SIGNATURE"}
  2) Chu ky dung nhung lech so tien (1,000 vs 300,000): {"httpStatus":400,"action":"REJECTED_AMOUNT_MISMATCH (evt=1000 vs db=300000)"}
[Ca 5 - Race: Sweeper chot EXPIRED truoc, 3s sau Webhook SUCCEEDED bay ve]
  1) Expiry Sweeper chay: EXPIRED_OK
  2) Late Webhook SUCCEEDED den: {"httpStatus":200,"action":"LATE_SUCCEEDED_ESCALATED_TO_MANUAL_REVIEW"}
[Ca 6 - Sweeper chay cham vao don da SUCCEEDED]
  1) Sweeper thu chot pi_01: SWEEPER_SKIPPED_CURRENT_SUCCEEDED
[Ca 7 - Double Capture: Attempt thu 2 cua pi_01 cung bao SUCCEEDED]
  1) Webhook Attempt thu 2: {"httpStatus":200,"action":"DOUBLE_CAPTURE_CAUGHT_23505(true)_CAPTURED_DUPLICATE_REFUND_QUEUED"}
  2) Trang thai Attempt #2: CAPTURED_DUPLICATE | Hang doi hoan tien: {"attempt_id":"att_momo_dup_1001","reason":"DOUBLE_CAPTURE","status":"PENDING","amount_minor":300000}
[Ca 8 - 2 tab song song (MoMo FAILED khi VNPay con mo) &amp; FAILED -&gt; SUCCEEDED]
  1) Tab 1 MoMo FAILED (VNPay van mo): {"httpStatus":200,"action":"ATTEMPT_FAILED_INTENT_STAYS_PENDING (open=1)"}
  2) Tab 2 VNPay SUCCEEDED: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_SUCCEEDED_LEDGER_TX_4"}
  3) Don 1 Attempt bi FAILED -&gt; Intent FAILED: {"httpStatus":200,"action":"TRANSITIONED_PENDING_TO_FAILED"}
  4) Webhook SUCCEEDED den sau tu FAILED -&gt; khong nuot im: {"httpStatus":200,"action":"TRANSITIONED_FAILED_TO_SUCCEEDED_LEDGER_TX_5"}

=== TONG KET KIEM CHUNG ===
Don SUCCEEDED hop le: 5 (pi_01, pi_02, pi_03, pi_06, pi_07) | Don MANUAL_REVIEW: 1 (pi_05) | Yeu cau hoan tien: 1
So du vi Cuong trong so cai: 1,500,000 VND (ky vong 1,500,000 VND)
Can doi but toan kep: Total DEBIT = 1,500,000 | Total CREDIT = 1,500,000 | Lech = 0
Tong so ban ghi lich su chuyen trang thai (payment_state_events): 17</div>

<p>Hãy nhìn kỹ Ca 5, Ca 7 và Ca 8 trong output vừa chạy — đó chính là ranh giới phân biệt một bản vẽ phỏng vấn sơ sài với thiết kế thanh toán chạy được ngoài đời thật:</p>
<ul>
  <li>Ở <strong>Ca 5</strong>, Sweeper đã chốt <code>pi_05</code> thành <code>EXPIRED</code>, rồi 3 giây sau webhook <code>SUCCEEDED</code> trễ của ngân hàng mới bay về. Hệ thống lập tức đưa <code>pi_05</code> sang <code>MANUAL_REVIEW</code> thay vì nuốt im tiền của khách hoặc mù quáng giao một món hàng đã trả về kho. Lưu ý đánh đổi nghiệp vụ: với <strong>tài nguyên hữu hạn</strong> như ghế rạp hay suất đặt phòng lab (<a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>), bạn bắt buộc phải gọi hoàn tiền tự động nếu chỗ đó đã có người khác lấy; còn với <strong>nạp ví điểm 1:1 không giới hạn tồn kho</strong> trên <code>cuongthai.com</code>, chính sách công ty có thể chọn hoặc cộng điểm sau kiểm tra hoặc hoàn tiền tự động tuỳ quy định kế toán.</li>
  <li>Ở <strong>Ca 7</strong>, khi Attempt #2 của <code>pi_01</code> cũng thu tiền thành công, chỉ mục partial unique <code>uq_one_succeeded_attempt</code> chặn không cho ghi <code>SUCCEEDED</code> lần 2 (ném lỗi unique tương đương mã <code>23505</code> trong PostgreSQL). Điểm then chốt: handler <strong>bắt đúng lỗi <code>23505</code> bằng <code>SAVEPOINT</code></strong> thay vì để lỗi nổi lên thành HTTP 500 làm rollback giao dịch và khiến cổng retry vô tận! Sau khi rollback về savepoint, handler chuyển Attempt #2 sang trạng thái <code>CAPTURED_DUPLICATE</code> (nằm ngoài điều kiện partial index nên lưu trọn vết thu tiền thật), chèn 1 dòng vào bảng <code>refund_requests</code> (<code>status=&apos;PENDING&apos;</code>) để worker hoàn tiền tự động xử lý, rồi <code>COMMIT</code> và trả <code>200 OK</code>.</li>
  <li>Ở <strong>Ca 8</strong>, khi khách mở 2 tab (MoMo + VNPay) cho <code>pi_06</code>, webhook <code>FAILED</code> của MoMo đến trước nhưng vì VNPay vẫn đang mở (<code>open=1</code>) nên Intent <em>giữ nguyên</em> <code>PENDING</code> và đón trọn <code>SUCCEEDED</code> của VNPay. Còn với <code>pi_07</code> (chỉ 1 Attempt bị <code>FAILED</code> khiến Intent chuyển sang <code>FAILED</code>), nếu sau đó webhook <code>SUCCEEDED</code> vẫn bay về, máy trạng thái chuyển <code>FAILED → SUCCEEDED</code> và ghi sổ cái — không bao giờ nuốt im tiền thật của khách!</li>
</ul>

<h3>5. Schema PostgreSQL chuẩn production &amp; Tầng trừu tượng hoá đa cổng (VNPay, MoMo, Stripe, VietQR)</h3>
<p>Trước khi đọc SQL, hãy nắm tổng quan quan hệ giữa các bảng trong sơ đồ sau để không bị ngợp giữa các khoá ngoại và chỉ mục:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>payment_intents</code> (1) ──→ (n) <code>payment_attempts</code></div><div class="lz-nsub">Mỗi đơn hàng có đúng 1 Intent và nhiều Attempt (vd thử MoMo rồi đổi VNPay). Chỉ mục partial unique <code>uq_one_succeeded_attempt</code> đảm bảo tối đa 1 Attempt được mang trạng thái <code>SUCCEEDED</code>; nếu Attempt #2 cũng thu tiền thật thì ghi <code>CAPTURED_DUPLICATE</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>payment_intents</code> (1) ──→ (n) <code>payment_state_events</code> &amp; (1) ──→ (1) <code>ledger_transactions</code></div><div class="lz-nsub">Mọi lần đổi trạng thái đều chèn một dòng bất biến (append-only) vào <code>payment_state_events</code> để kiểm toán. Khi chốt <code>SUCCEEDED</code>, cột <code>ledger_tx_id</code> trỏ thẳng sang bút toán kép của Bài 8.1 trong cùng một giao dịch ACID.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>payment_attempts</code> (1) ──→ (0..1) <code>refund_requests</code></div><div class="lz-nsub">Khi xảy ra Double Capture (<code>CAPTURED_DUPLICATE</code>) hoặc late webhook sau <code>EXPIRED</code> cần hoàn tiền, handler chèn 1 yêu cầu duy nhất (<code>UNIQUE(attempt_id)</code>) vào <code>refund_requests</code> để worker hoàn tiền tự động xử lý.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>webhook_inbox</code> (nhỏ, không partition) vs <code>webhook_payloads</code> (nặng 49,6%, partition theo tháng)</div><div class="lz-nsub"><code>webhook_inbox</code> chỉ giữ khoá chống trùng toàn cục <code>(provider, provider_event_id)</code> nên không partition để chặn trùng xuyên ranh giới tháng; toàn bộ raw body <code>BYTEA</code> và header <code>JSONB</code> nặng nằm ở <code>webhook_payloads</code> chia mảnh theo tháng để đẩy sang kho lạnh R2.</div></div></div>
</div>

<p>Dưới đây là DDL PostgreSQL chuẩn production bạn có thể áp thẳng vào <code>cuongthai.com</code> hoặc <code>LabFlow</code> (đoạn SQL này không chạy trực tiếp trong bài vì máy soạn không chạy PostgreSQL daemon; toàn bộ các ràng buộc bảng, cập nhật có điều kiện, bắt lỗi unique bằng <code>SAVEPOINT</code> và chỉ mục partial unique tương đương đã chạy kiểm chứng thật trên <code>node:sqlite</code> ở Demo 2 trên và Demo 3 ngay dưới):</p>

<pre><code class="language-sql">-- Schema PostgreSQL chuan production cho May trang thai thanh toan, Hoan tien &amp; Webhook
CREATE TABLE payment_intents (
  id                   UUID PRIMARY KEY,
  order_id             TEXT NOT NULL UNIQUE,
  user_id              UUID NOT NULL,
  amount_minor         BIGINT NOT NULL CHECK (amount_minor &gt; 0),    -- rang buoc so tien duong ngay o DB
  currency             CHAR(3) NOT NULL DEFAULT 'VND',
  status               TEXT NOT NULL CHECK (status IN (             -- chi cho phep dung 7 trang thai hop le
                         'CREATED', 'PENDING', 'SUCCEEDED', 'FAILED',
                         'EXPIRED', 'CANCELED', 'MANUAL_REVIEW'
                       )),
  version              INT NOT NULL DEFAULT 1,                      -- so phien ban cho optimistic concurrency
  succeeded_attempt_id UUID,
  ledger_tx_id         BIGINT REFERENCES ledger_transactions(id),   -- khoa ngoai (FK) noi thang so cai Bai 8.1
  needs_manual_review  BOOLEAN NOT NULL DEFAULT FALSE,
  expires_at           TIMESTAMPTZ NOT NULL,                        -- moc thoi gian kem mui gio UTC
  created_at           TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Chi muc partial cuc nho cho Expiry Sweeper: chi lap chi muc cac Intent dang PENDING
CREATE INDEX idx_intents_pending_expiry
  ON payment_intents (expires_at, created_at)
  WHERE status = 'PENDING';

CREATE TABLE payment_attempts (
  id               UUID PRIMARY KEY,
  intent_id        UUID NOT NULL REFERENCES payment_intents(id),    -- FK: moi Attempt thuoc dung 1 Intent
  provider         TEXT NOT NULL,                                   -- 'vnpay' | 'momo' | 'stripe' | 'vietqr'
  merchant_ref     TEXT NOT NULL UNIQUE,                            -- ma ta tu sinh truoc khi goi cong (vd vnp_TxnRef, momo orderId)
  provider_ref     TEXT,                                            -- NULLABLE! Stripe pi_... chi co sau khi cong tra loi; khi timeout van la NULL
  idempotency_key  TEXT NOT NULL UNIQUE,                            -- dung cho cong ho tro header Idempotency-Key (nhu Stripe, Bai 8.3)
  status           TEXT NOT NULL CHECK (status IN (
                     'INITIATED', 'AWAITING_CUSTOMER', 'SUCCEEDED',
                     'FAILED', 'EXPIRED', 'UNKNOWN_TIMEOUT', 'CAPTURED_DUPLICATE'
                   )),
  checkout_url     TEXT,
  raw_init_meta    JSONB,                                           -- JSON dang nhi phan de truy van nhanh metadata phan hoi cong
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Partial unique index cho provider_ref: bo qua NULL (luc INITIATED/UNKNOWN_TIMEOUT), cam trung khi da co ma cong
CREATE UNIQUE INDEX uq_attempts_provider_ref
  ON payment_attempts (provider, provider_ref)
  WHERE provider_ref IS NOT NULL;

-- Partial index cho Active Status Poller: chi quet Attempt dang cho khach hoac bi UNKNOWN_TIMEOUT!
CREATE INDEX idx_attempts_open_poll
  ON payment_attempts (created_at)
  WHERE status IN ('AWAITING_CUSTOMER', 'UNKNOWN_TIMEOUT');

-- Chot chan cuoi cung ngay trong PostgreSQL: moi Intent CHI CO TOI DA 1 Attempt SUCCEEDED!
-- (Attempt #2 thu trung se luu thanh CAPTURED_DUPLICATE, nam ngoai dieu kien WHERE nay)
CREATE UNIQUE INDEX uq_one_succeeded_attempt
  ON payment_attempts (intent_id)
  WHERE status = 'SUCCEEDED';

CREATE TABLE payment_state_events (
  id                BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, -- khoa tu tang chuan SQL (hien dai hon SERIAL)
  intent_id         UUID NOT NULL REFERENCES payment_intents(id),
  attempt_id        UUID REFERENCES payment_attempts(id),
  from_status       TEXT NOT NULL,
  to_status         TEXT NOT NULL,
  trigger_source    TEXT NOT NULL CHECK (trigger_source IN ('API', 'WEBHOOK', 'POLLER', 'SWEEPER', 'OPS')),
  provider_event_id TEXT,
  note              TEXT NOT NULL,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Hang doi yeu cau hoan tien tu dong (khi Double Capture hoac Late Webhook sau EXPIRED)
CREATE TABLE refund_requests (
  id               BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  intent_id        UUID NOT NULL REFERENCES payment_intents(id),
  attempt_id       UUID NOT NULL UNIQUE REFERENCES payment_attempts(id), -- moi Attempt thu trung chi sinh dung 1 lenh hoan tien
  provider         TEXT NOT NULL,
  provider_ref     TEXT,
  amount_minor     BIGINT NOT NULL CHECK (amount_minor &gt; 0),
  currency         CHAR(3) NOT NULL,
  reason           TEXT NOT NULL CHECK (reason IN ('DOUBLE_CAPTURE', 'LATE_AFTER_EXPIRED')),
  status           TEXT NOT NULL CHECK (status IN ('PENDING', 'SUBMITTED', 'SUCCEEDED', 'FAILED')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Tach khoa chong trung toan cuc (khong partition, cuc nho) khoi kho raw payload nang (partition theo thang -&gt; R2)
CREATE TABLE webhook_inbox (
  provider          TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  received_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  signature_valid   BOOLEAN NOT NULL,
  processed_result  TEXT,
  PRIMARY KEY (provider, provider_event_id)    -- chan trung tuyet doi ke ca khi retry qua ranh gioi thang!
);

CREATE TABLE webhook_payloads (
  id                BIGINT GENERATED ALWAYS AS IDENTITY,
  provider          TEXT NOT NULL,
  provider_event_id TEXT NOT NULL,
  received_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  raw_body          BYTEA NOT NULL,            -- chuoi byte tho chua parse de kiem lai HMAC chinh xac 100%
  headers_json      JSONB NOT NULL,
  PRIMARY KEY (id, received_at)
) PARTITION BY RANGE (received_at);            -- cat bang theo thang de day thang cu &gt;12m sang R2

-- Chuyen trang thai an toan dong thoi trong BEGIN ... COMMIT:
-- UPDATE payment_intents
-- SET status = $2, version = version + 1, succeeded_attempt_id = $3, ledger_tx_id = $4, updated_at = now()
-- WHERE id = $1 AND status = 'PENDING' AND version = $5
-- RETURNING *;</code></pre>

<div class="callout ok">
<p><strong>Giải nghĩa nhanh các cú pháp PostgreSQL mới gặp lần đầu:</strong></p>
<ul>
  <li><code>TIMESTAMPTZ</code>: dấu thời gian có múi giờ (lưu chuẩn UTC), tránh bug lệch giờ khi so sánh <code>expires_at</code> giữa các server khác múi giờ.</li>
  <li><code>GENERATED ALWAYS AS IDENTITY</code>: cột số tự tăng theo chuẩn SQL mới (thay cho <code>SERIAL</code> cũ, tránh lỗi cấp quyền sequence).</li>
  <li><code>CHECK (...)</code> &amp; <code>REFERENCES ...</code> (Foreign Key — khoá ngoại): ràng buộc do chính CSDL ép cứng — không bao giờ ghi được số tiền âm, trạng thái sai chính tả, hay một Attempt trỏ vào Intent không tồn tại.</li>
  <li><code>BYTEA</code> vs <code>JSONB</code>: <code>BYTEA</code> giữ nguyên từng byte thô như lúc nhận qua mạng (bắt buộc để kiểm lại chữ ký HMAC vì chỉ lệch 1 khoảng trắng JSON cũng làm hỏng chữ ký); <code>JSONB</code> lưu JSON ở dạng nhị phân để truy vấn và đánh index nhanh.</li>
  <li><strong>Partial index / Partial unique index</strong> (<code>CREATE [UNIQUE] INDEX ... WHERE ...</code>): chỉ mục chỉ chứa tập con các dòng thoả điều kiện <code>WHERE</code> — giúp chỉ mục nhỏ gấp hàng chục nghìn lần hoặc chỉ ép duy nhất khi <code>status = &apos;SUCCEEDED&apos;</code> / <code>provider_ref IS NOT NULL</code>.</li>
  <li><code>PARTITION BY RANGE (received_at)</code>: tự chia bảng lớn <code>webhook_payloads</code> thành từng bảng con theo tháng (<code>2026_05</code>, <code>2026_06</code>…), nhờ đó khi đẩy tháng cũ sang Cloudflare R2 ta chỉ cần <code>DETACH</code>/<code>DROP</code> phân vùng trong tích tắc thay vì chạy <code>DELETE</code> làm nặng đĩa.</li>
</ul>
<p><strong>Vì sao câu <code>UPDATE ... WHERE id = $1 AND status = &apos;PENDING&apos; AND version = $5</code> cần CẢ <code>status</code> lẫn <code>version</code>?</strong> Hai điều kiện làm hai việc khác nhau: <code>status = &apos;PENDING&apos;</code> là <strong>rào chắn luật nghiệp vụ (state guard)</strong> — bảo đảm chỉ chuyển từ trạng thái hợp lệ, không bao giờ ghi đè một Intent đã <code>SUCCEEDED</code> hay <code>EXPIRED</code>. Còn <code>version = $5</code> là <strong>kiểm soát đồng thời lạc quan (optimistic concurrency)</strong> — không khoá dòng lúc đọc nhưng bắt mọi thay đổi xen ngang giữa lúc <code>SELECT</code> và lúc <code>UPDATE</code> (kể cả vấn đề ABA: giả sử Intent vừa chuyển <code>PENDING → FAILED → PENDING</code> qua một Attempt khác, hoặc vừa có worker khác bật cờ <code>needs_manual_review = true</code>; lúc đó <code>status</code> vẫn là <code>PENDING</code> nhưng <code>version</code> đã tăng từ <code>5</code> lên <code>7</code>, nên câu <code>UPDATE</code> trả về 0 dòng và buộc worker đọc lại trạng thái mới nhất thay vì ghi đè mù quáng).</p>
</div>

<p>Giờ nhìn sang bản thân các cổng thanh toán bên ngoài. Mỗi cổng nói một &quot;ngôn ngữ&quot; khác nhau — kể cả <strong>đơn vị tiền tệ</strong> lẫn <strong>cách chống phát lại (replay)</strong>: <strong>VNPay</strong> nhân số tiền VND lên <strong>×100</strong> trong <code>vnp_Amount</code>, sắp xếp tham số theo bảng chữ cái rồi ký HMAC-SHA512 (không có trường timestamp chống replay trong chữ ký như Stripe); <strong>MoMo</strong> dùng số nguyên VND (<strong>×1</strong>, không nhân 100) và gửi IPN JSON ký HMAC-SHA256; <strong>Stripe</strong> xếp VND vào nhóm <strong>tiền không có phần thập phân (zero-decimal currency, ×1)</strong> — ngược với USD/EUR phải nhân 100 thành cents — dùng mô hình Payment Intents (<code>requires_payment_method → requires_action → processing → succeeded</code>) kèm header <code>Stripe-Signature</code> chứa dấu thời gian Unix <code>t=</code> và HMAC-SHA256 trên raw body; còn <strong>VietQR / chuyển khoản ngân hàng</strong> dùng VND nguyên (<strong>×1</strong>) theo cơ chế chỉ đẩy tiền vào (push-only), nơi khách có thể chuyển thiếu, thừa hoặc gõ sai mã đơn hàng.</p>
<p>Nếu tầng nghiệp vụ đơn hàng của bạn viết thẳng <code>if (body.vnp_ResponseCode === &apos;00&apos;)</code>, chỉ cần thêm cổng thứ hai là codebase biến thành mê cung không thể test nổi. Thay vào đó, hãy bọc mọi cổng sau một giao diện chuẩn <strong>Provider Adapter</strong> (bộ chuyển đổi cổng thanh toán) gồm 5 hàm: <code>createCheckout</code> (truyền hạn <code>expiresAt</code>), <code>parseAndVerifyWebhook</code>, <code>queryStatus</code>, <code>cancelOrExpire</code> và <code>refund</code> — dịch mọi phương ngữ của cổng ngoài về đúng tập sự kiện nội bộ duy nhất (<code>SUCCEEDED | FAILED | PENDING</code>).</p>

<table>
  <thead>
    <tr>
      <th>Nhóm cổng</th>
      <th>Đơn vị tiền (VND)</th>
      <th>Luồng chính</th>
      <th>Chữ ký &amp; chống phát lại (replay)</th>
      <th>Hỏi trạng thái, hạn cổng &amp; điểm đặc thù</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>VNPay</strong></td>
      <td><code>×100</code> (300k VND → <code>30000000</code>)</td>
      <td>Redirect trình duyệt + IPN server-to-server</td>
      <td>Sắp xếp tham số + HMAC-SHA512 (<code>vnp_SecureHash</code>). <em>Không có header timestamp</em> kiểu Stripe; chống replay bằng khử trùng <code>vnp_TransactionNo</code> trong <code>webhook_inbox</code> + máy trạng thái đơn điệu + đối chiếu <code>vnp_Amount/100</code> (IPN thật gồm <code>vnp_PayDate</code>, <code>vnp_TransactionNo</code>, <code>vnp_ResponseCode</code>, <code>vnp_TransactionStatus</code>).</td>
      <td>Có API QueryDR; truyền <code>vnp_ExpireDate</code> ≤ <code>expires_at</code> khi tạo link; IPN phải trả đúng JSON mã <code>RspCode</code> theo quy ước cổng.</td>
    </tr>
    <tr>
      <td><strong>MoMo</strong></td>
      <td><code>×1</code> (VND nguyên, không ×100)</td>
      <td>Redirect / QR / App-to-App + IPN POST</td>
      <td>Chuỗi trường theo thứ tự chuẩn + HMAC-SHA256. Chống replay bằng khử trùng <code>transId</code> / <code>requestId</code> trong <code>webhook_inbox</code> + máy trạng thái + đối chiếu số tiền.</td>
      <td>Có API truy vấn trạng thái; đặt hạn qua tham số timeout/<code>expireDate</code>; chú ý IPN gửi lại nhiều lần nếu handler trả chậm.</td>
    </tr>
    <tr>
      <td><strong>Stripe</strong></td>
      <td><code>×1</code> (VND là <em>zero-decimal</em>; USD/EUR thì <code>×100</code>)</td>
      <td>Payment Intents / Checkout Session + Webhook</td>
      <td>Header <code>Stripe-Signature: t=...,v1=...</code> — HMAC-SHA256 trên <code>t.rawBody</code> + <strong>cửa sổ timestamp</strong> (vd 300 giây) kết hợp khử trùng <code>evt.id</code> trong <code>webhook_inbox</code>.</td>
      <td>Hỗ trợ mạnh header <code>Idempotency-Key</code>, 3-D Secure (<code>requires_action</code>), Checkout Session <code>expires_at</code> (<strong>bắt buộc 30 phút–24 giờ</strong>; với TTL Intent 15 phút thì giữ mức tối thiểu 30 phút rồi gọi <code>checkout.sessions.expire</code> khi Sweeper chốt <code>EXPIRED</code>, hoặc đặt TTL Intent ≥ 30 phút), và API fetch cho Active Poller.</td>
    </tr>
    <tr>
      <td><strong>VietQR / Chuyển khoản</strong></td>
      <td><code>×1</code> (VND nguyên)</td>
      <td>QR tĩnh/động + webhook/API biến động số dư</td>
      <td>Chữ ký đối tác ngân hàng / API token + khử trùng mã giao dịch ngân hàng (<code>bankTxId</code>) + khớp mã nội dung và số tiền.</td>
      <td>Không có trang redirect hay nút huỷ! Máy trạng thái phải có nhánh <code>UNDERPAID</code> (thiếu), <code>OVERPAID</code> (thừa), <code>UNMATCHED</code> (sai nội dung).</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Học chi tiết API, sandbox và cách ký tham số từng cổng cụ thể:</strong> bài System Design này tập trung vào kiến trúc tổng thể (máy trạng thái, chống race, ranh giới Adapter, bộ quét bù). Bạn sẽ học chi tiết từng bước tích hợp VNPay, MoMo, ZaloPay, VietQR và Stripe ở khoá chuyên sâu <a href="/courses/online-payments">Online Payments: VNPay, MoMo, Stripe &amp; Secure Webhooks</a> — đặc biệt các bài <a href="/courses/online-payments/learn?lessonSlug=pay-1-3-may-trang-thai">1.3 Thiết kế máy trạng thái</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-3-1-vnpay">3.1 VNPay</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-3-2-momo">3.2 MoMo</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-4-2-payment-intents">4.2 Stripe Payment Intents</a> và <a href="/courses/online-payments/learn?lessonSlug=pay-5-1-xac-thuc">5.1 Xác thực chữ ký webhook</a> (khoá đang được hoàn thiện).</p></div>

<p>Hãy chạy <strong>Demo 3</strong> (<code>chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs</code>): bản này tách đúng 2 bảng <code>payment_intents</code> và <code>payment_attempts</code> (kèm partial index trên cả hai bảng), dựng hai Adapter chuẩn (<code>vnpayAdapter</code> chia ×100 + chống replay bằng <code>webhook_inbox</code> trên các trường IPN thật <code>vnp_TransactionNo</code>/<code>vnp_ResponseCode</code>/<code>vnp_TransactionStatus</code>/<code>vnp_PayDate</code>; <code>stripeAdapter</code> VND zero-decimal ×1 + kiểm <code>t=...,v1=...</code> cửa sổ 300 giây + hỗ trợ <code>cancelOrExpire</code>), nối chung vào <strong>Active Status Poller</strong> (quét <code>payment_attempts</code> ở trạng thái <code>AWAITING_CUSTOMER</code> và <code>UNKNOWN_TIMEOUT</code>) cùng <strong>Expiry Sweeper</strong> (hỏi lại cổng, vô hiệu phiên Stripe rồi mới chốt <code>EXPIRED</code>):</p>

<pre><code class="language-javascript">// chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs (trich doan)
// Active Poller quet payment_attempts (cuu ca AWAITING_CUSTOMER lan UNKNOWN_TIMEOUT)
// + Expiry Sweeper quet payment_intents qua han va vo hieu link phia cong neu ho tro!
function runReconcilerAndSweeper() {
  const actions = [];
  const openAttempts = db
    .prepare(
      &#96;SELECT a.*, i.amount_minor, i.currency
       FROM payment_attempts a JOIN payment_intents i ON i.id = a.intent_id
       WHERE a.status IN ('AWAITING_CUSTOMER', 'UNKNOWN_TIMEOUT') AND (? - a.created_at_sec) &gt;= ?&#96;
    )
    .all(virtualNowSec, POLL_THRESHOLD_SEC);

  for (const att of openAttempts) {
    const remote = adapters[att.provider].queryStatus(att.provider_ref ?? att.merchant_ref);
    if (remote.status === 'SUCCEEDED' || remote.status === 'FAILED') {
      actions.push(applyTransition(att.provider, att.provider_ref ?? att.merchant_ref, remote.status, &#96;ACTIVE_POLLER:&#36;{att.provider}&#96;, remote.amountMinor, remote.currency));
    }
  }
  // Sau do Sweeper quet payment_intents PENDING qua (expires_at + GRACE), goi adapter.cancelOrExpire() roi chot EXPIRED
  return actions;
}</code></pre>

<div class="out">=== DEMO 3: ADAPTER DA CONG (VNPAY + STRIPE), CHONG REPLAY &amp; ACTIVE POLLER ===
Cau hinh: REPLAY_WINDOW=300s, POLL_THRESHOLD=180s, EXPIRE_TTL=900s, GRACE=120s

[t=+45s] Webhook VNPay p1: OK:ct_01:PENDING-&gt;SUCCEEDED(WEBHOOK:vnpay)
[t=+45s] Thu Replay IPN VNPay p1 (bi webhook_inbox chan): DUPLICATE:vnpay:vnp_tx_1
[t=+45s] Webhook Stripe p2: OK:ct_02:PENDING-&gt;SUCCEEDED(WEBHOOK:stripe)
[t=+45s] Webhook VNPay p5 (khach huy): OK:ct_05:PENDING-&gt;FAILED(WEBHOOK:vnpay)
[t=+45s] Thu Replay Attack Stripe tren p7 (t= cu 420s): REJECTED:stripe:TIMESTAMP_OUTSIDE_REPLAY_WINDOW

[t=+240s] Chay Active Poller tren payment_attempts (cuu AWAITING_CUSTOMER &amp; UNKNOWN_TIMEOUT &gt; 180s):
  OK:lf_03:PENDING-&gt;SUCCEEDED(ACTIVE_POLLER:vnpay)
  OK:lf_04:PENDING-&gt;SUCCEEDED(ACTIVE_POLLER:stripe)

[t=+1080s] Chay Expiry Sweeper (qua 15p TTL + 2p an han; huy/vo hieu link phia cong neu ho tro):
  OK:lf_06:PENDING-&gt;EXPIRED(EXPIRY_SWEEPER+REMOTE_EXPIRED)
  OK:ct_07:PENDING-&gt;EXPIRED(EXPIRY_SWEEPER+REMOTE_EXPIRED)
  OK:lf_08:PENDING-&gt;EXPIRED(EXPIRY_SWEEPER)
[t=+1090s] Late Webhook VNPay p8 sau EXPIRED: ESCALATED:lf_08:EXPIRED-&gt;MANUAL_REVIEW(WEBHOOK:vnpay)

=== BANG TRANG THAI CUOI CUNG (8 GIAO DICH) ===
  ct_01  | cuongthai.com | vnpay  |  300000 VND | SUCCEEDED     | WEBHOOK:vnpay
  ct_02  | cuongthai.com | stripe |  500000 VND | SUCCEEDED     | WEBHOOK:stripe
  ct_05  | cuongthai.com | vnpay  |  100000 VND | FAILED        | WEBHOOK:vnpay
  ct_07  | cuongthai.com | stripe |  400000 VND | EXPIRED       | EXPIRY_SWEEPER
  lf_03  | LabFlow       | vnpay  |  150000 VND | SUCCEEDED     | ACTIVE_POLLER:vnpay
  lf_04  | LabFlow       | stripe |  200000 VND | SUCCEEDED     | ACTIVE_POLLER:stripe
  lf_06  | LabFlow       | stripe |  250000 VND | EXPIRED       | EXPIRY_SWEEPER
  lf_08  | LabFlow       | vnpay  |  120000 VND | MANUAL_REVIEW | WEBHOOK:vnpay

Tong doanh thu xac nhan (SUCCEEDED): 1,150,000 VND (2 qua Webhook + 2 duoc Active Poller cuu)
So lan goi API cong ngoai: Query(VNPay=3, Stripe=5) | Cancel/Expire(Stripe=2)</div>

<p>Hãy để ý cái đẹp của kiến trúc này: hàm lõi <code>applyTransition()</code> có <strong>0 dòng</strong> <code>if (provider === &apos;vnpay&apos;)</code>, và cả Webhook thời gian thực lẫn Active Poller quét <code>payment_attempts</code> đều chảy vào <strong>đúng một hàm chuyển trạng thái có rào chắn duy nhất</strong>. Khi <code>lf_03</code> (VNPay, <code>AWAITING_CUSTOMER</code> mất webhook) và <code>lf_04</code> (Stripe, kẹt <code>UNKNOWN_TIMEOUT</code>) không nhận được webhook, Active Poller tự cứu cả hai ở phút thứ 4 — xác nhận đủ <strong>1.150.000 VND</strong>; còn lúc Sweeper chốt hết hạn phút 18, hai phiên Stripe (<code>lf_06</code>, <code>ct_07</code>) được gọi <code>Cancel/Expire</code> ngay trên cổng để giảm tối đa nguy cơ late webhook!</p>

<h3>6. Góc nhìn kẻ xấu, tình huống &quot;Nếu… thì sao?&quot; và bài học thực chiến</h3>
<p>Mọi endpoint thanh toán mở ra Internet đều là đích nhắm rút tiền trực tiếp. Hãy soi máy trạng thái của bạn dưới 4 đòn tấn công thật:</p>
<ol>
  <li><strong>Giả mạo tham số Redirect URL:</strong> kẻ xấu tự gõ <code>/payment/return?orderId=ORD-99&amp;vnp_ResponseCode=00</code>. <em>Phòng thủ:</em> Route Return URL <strong>tuyệt đối chỉ đọc (read-only)</strong>. Không bao giờ thay đổi trạng thái thanh toán hay cộng số dư từ đường redirect trình duyệt.</li>
  <li><strong>Giả mạo Webhook, tấn công phát lại (Replay Attack) và tráo số tiền (Amount Substitution):</strong> kẻ xấu gửi POST giả vào <code>/webhooks/stripe</code>, phát lại một webhook hợp lệ bắt được từ hôm qua, hoặc trả thật 10.000 VND nhưng tráo metadata trỏ sang đơn hàng 10.000.000 VND. <em>Phòng thủ:</em> kiểm HMAC trên đúng <strong>chuỗi byte thô (raw body)</strong> bằng hàm so sánh thời gian hằng số <code>crypto.timingSafeEqual</code> (chống tấn công đo thời gian — timing side-channel), từ chối dấu thời gian ngoài cửa sổ ngắn với cổng có timestamp trong chữ ký (như <code>t=</code> 300 giây của Stripe), khử trùng mọi cổng bằng <code>UNIQUE (provider, provider_event_id)</code> trong <code>webhook_inbox</code> (như <code>vnp_TransactionNo</code> của VNPay, <code>transId</code> của MoMo) kèm máy trạng thái đơn điệu, và <strong>luôn kiểm <code>event.amountMinor === intent.amount_minor</code> cùng <code>event.currency === intent.currency</code></strong> trước khi chuyển trạng thái!</li>
  <li><strong>Tấn công đua song song (Parallel Race):</strong> kẻ xấu mở 2 tab hoặc kích hoạt 2 webhook đến cùng mili-giây để vượt qua câu <code>if (status === &apos;PENDING&apos;)</code> ngây thơ trong RAM Node.js. <em>Phòng thủ:</em> đẩy chốt chặn vào PostgreSQL bằng <code>UPDATE ... WHERE status = &apos;PENDING&apos; AND version = $v</code> (<em>optimistic concurrency</em> — kiểm soát đồng thời lạc quan) + <code>SELECT ... FOR UPDATE</code> + chỉ mục partial unique <code>uq_one_succeeded_attempt</code> (bắt lỗi unique <code>23505</code> sang <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>).</li>
  <li><strong>Bơm rác đơn <code>PENDING</code> (Pending-Intent Flooding):</strong> bot tạo 5.000 đơn <code>PENDING</code> mỗi phút không trả tiền để khoá sạch suất đặt phòng lab hoặc làm chạm trần rate limit tạo đơn ở cổng thanh toán. <em>Phòng thủ:</em> giới hạn tần suất theo user và IP (Chương 5, <a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>), giới hạn số Intent <code>PENDING</code> đang mở tối đa mỗi tài khoản (vd tối đa 3 đơn cùng lúc) và giữ TTL hết hạn ngắn.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu VNPay sập đúng giờ cao điểm đóng học phí / đăng ký lab thì sao?</div><div class="lz-nsub">Đo tỉ lệ lỗi và độ trễ tạo checkout của từng cổng theo cửa sổ trượt. Khi VNPay tăng vọt lỗi 5xx/timeout, cầu dao (circuit breaker) tự đổi phương thức mặc định sang MoMo hoặc VietQR — y hệt chuỗi dự phòng cổng LLM đang chạy thật trên <code>cuongthai.com</code> (tự chuyển sang cổng 2/3 khi cổng 1 lỗi và cứ 30 giây gửi một yêu cầu dò xem cổng cũ sống lại chưa).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu server bị 502 trong 7 phút lúc deploy (như sự cố ngày 18/08/2026) thì sao?</div><div class="lz-nsub">Các cổng thanh toán thấy mã <code>502</code> sẽ tự gửi lại webhook theo backoff luỹ thừa. Ngay cả khi một cổng ngừng thử lại trước lúc server sống dậy, <strong>Active Status Poller</strong> của bạn sẽ quét mọi Attempt <code>AWAITING_CUSTOMER</code> / <code>UNKNOWN_TIMEOUT</code> quá 3 phút ngay khi container lên lại và hỏi cổng để chốt sổ tự động.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu khách mở 2 tab và lỡ trả tiền CẢ MoMo lẫn VNPay cho cùng một đơn thì sao?</div><div class="lz-nsub">Attempt #1 chốt Intent sang <code>SUCCEEDED</code> và ghi sổ cái đúng một lần. Khi webhook của Attempt #2 bay tới, <code>uq_one_succeeded_attempt</code> chặn không cho ghi <code>SUCCEEDED</code> lần hai (handler bắt lỗi <code>23505</code> qua <code>SAVEPOINT</code>, không trả 500), chuyển Attempt #2 thành <code>CAPTURED_DUPLICATE</code>, chèn 1 dòng vào <code>refund_requests</code> và bật <code>needs_manual_review = true</code> để hoàn tiền tự động sớm nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu dev chạy test ở máy nhà mà gắn nhầm khoá cổng thanh toán production thì sao?</div><div class="lz-nsub">Nhớ sự cố thật ngày <strong>10/10/2026</strong> của <code>cuongthai.com</code> (chạy test ở máy cá nhân ghi nhầm 98 tệp rác lên bucket R2 production và bắn email thật). Với thanh toán, lỗi đó có thể trừ thẻ thật hoặc làm hỏng luồng webhook thật. Hãy đặt chốt chặn lúc khởi động app: từ chối boot nếu <code>NODE_ENV !== &apos;production&apos;</code> mà phát hiện khoá mang tiền tố live hoặc trỏ URL webhook production.</div></div></div>
</div>

<div class="callout warn"><p><strong>Bài học độ tin cậy từ các nguồn kỹ thuật chính thống:</strong> Trong bài <em>Timeouts, retries, and backoff with jitter</em> (Marc Brooker, AWS Builders&apos; Library, 2019) và tài liệu kỹ thuật chính thức của Stripe (<em>Designing robust and predictable APIs with idempotency</em>), các kỹ sư đều nhấn mạnh rằng mạng phân tán không bao giờ bảo đảm giao đúng một lần trên đường dây — mọi webhook và vòng retry về bản chất đều là <strong>at-least-once</strong> (ít nhất một lần). Thiếu máy trạng thái đơn điệu, thiếu kiểm chữ ký raw body và thiếu chuyển trạng thái luỹ đẳng, chỉ một cú khựng mạng 10 giây của cổng cũng đủ biến thành bão retry và trừ tiền lặp. Ta sẽ hoàn thiện nốt lớp idempotency key đầu-cuối và đối soát sao kê ngân hàng hằng ngày ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>.</p></div>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Các đội ngũ làm thanh toán ngoài đời tiến hoá kiến trúc theo đúng từng bậc quy mô, không bày vẽ phức tạp ngay ngày đầu:</p>

<table>
  <thead>
    <tr>
      <th>Giai đoạn</th>
      <th>Kiến trúc</th>
      <th>Được gì</th>
      <th>Đánh đổi / khi nào nâng cấp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bậc 1 · Startup / <code>cuongthai.com</code></strong></td>
      <td>1–2 cổng sau module Adapter ngay trong Express monolith + máy trạng thái PostgreSQL + cron Poller/Sweeper</td>
      <td>Deploy gọn, không thêm hạ tầng, chung giao dịch ACID trực tiếp với sổ cái Bài 8.1.</td>
      <td>Bão webhook dùng chung CPU với API chính; nâng cấp khi lưu lượng thanh toán cạnh tranh tài nguyên với API đọc/ghi.</td>
    </tr>
    <tr>
      <td><strong>Bậc 2 · Tầm trung / <code>LabFlow 50 trường</code></strong></td>
      <td>Cửa vào webhook mỏng (kiểm HMAC → ghi <code>webhook_inbox</code> + <code>webhook_payloads</code> → đẩy vào <strong>BullMQ</strong> — thư viện hàng đợi việc nền trên Redis cho Node.js → trả <code>200</code> dưới 20 ms) + cụm worker riêng + Transactional Outbox</td>
      <td>Hấp thụ bão webhook giờ mở bán/đóng học phí không rơi 5xx; tách gửi biên lai và mở khoá khoá học.</td>
      <td>Thêm vận hành hàng đợi &amp; giám sát <strong>dead-letter queue</strong> (DLQ — hàng đợi chứa các job retry nhiều lần vẫn lỗi để kỹ sư xử lý riêng thay vì làm nghẽn hàng chính; xem <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Outbox và hàng đợi</a>).</td>
    </tr>
    <tr>
      <td><strong>Bậc 3 · Fintech đa cổng lớn</strong></td>
      <td>Payment Service tách riêng + Smart Router (cầu dao + định tuyến theo phí/tỉ lệ thành công) + khoanh vùng tuân thủ <strong>PCI-DSS</strong> (chuẩn bảo mật bắt buộc cho hệ thống chạm dữ liệu thẻ ngân hàng) + pipeline đối soát tự động</td>
      <td>Tỉ lệ chuyển đổi cao, sống sót khi một cổng sập, khoanh vùng bảo mật thẻ thật hẹp.</td>
      <td>Chi phí vận hành lớn; đòi hỏi idempotency xuyên dịch vụ và <strong>distributed tracing</strong> (truy vết phân tán — gắn một <code>trace_id</code> xuyên suốt các service để soi nút thắt độ trễ của từng giao dịch).</td>
    </tr>
  </tbody>
</table>

<ul>
  <li><strong>Transactional Outbox khi chốt <code>SUCCEEDED</code> (xem kỹ ở <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Cache, transactional outbox và hàng đợi thông báo</a>):</strong> <em>Transactional Outbox</em> (hộp thư đi cùng giao dịch) là mẫu thiết kế giúp bạn tuyệt đối không gọi API gửi email (SendGrid/Resend) hay push notification bên trong giao dịch thanh toán — vì nếu gọi mạng rồi DB rollback (hoặc DB commit xong thì crash trước khi gửi email) sẽ gây lệch trạng thái. Thay vào đó, mọi việc đi theo đúng 3 bước dưới đây:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Ghi cùng COMMIT</span><span class="lz-t">1 giao dịch PostgreSQL</span><span class="lz-d">Chốt <code>payment_intents = SUCCEEDED</code> + ghi bút toán sổ cái Bài 8.1 + chèn 1 dòng <code>outbox_events (event=&apos;payment.succeeded&apos;, status=&apos;PENDING&apos;)</code> trong <em>cùng</em> một lệnh <code>COMMIT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Worker đọc outbox</span><span class="lz-t">Outbox Relay đọc bền bỉ</span><span class="lz-d">Worker nền định kỳ đọc các dòng <code>outbox_events</code> chưa gửi (hoặc nhận qua CDC) rồi đẩy job vào hàng đợi BullMQ/Redis — không lo mất sự kiện nếu server crash ngay sau <code>COMMIT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Gửi &amp; đánh dấu xong</span><span class="lz-t">Gửi thông báo + DLQ</span><span class="lz-d">Consumer gửi biên lai, push thông báo (<a href="/courses/system-design/learn?lessonSlug=sysd-6-4-thong-bao">Bài 6.4</a>) và mở khoá khoá học; lỗi tạm thời thì retry tự động (lỗi mãi đẩy vào dead-letter queue), xong thì đánh dấu <code>outbox_events</code> hoàn tất.</span></div>
</div>

<ul>
  <li><strong>5 chỉ số cảnh báo bắt buộc ở production:</strong> (1) <code>payment_conversion_rate</code> tách riêng theo từng cổng (tụt đột ngột phát hiện ngay lỗi khoá hoặc cổng sập trong 2 phút), (2) độ trễ nhận webhook <code>webhook_lag_p95</code>, (3) số đơn kẹt <code>stuck_pending_count</code> quá TTL, (4) <strong>cảnh báo khẩn P1 ngay lập tức</strong> mỗi khi có dòng rơi vào <code>MANUAL_REVIEW</code> hoặc <code>CAPTURED_DUPLICATE</code> (<code>refund_requests</code>), và (5) đỉnh lỗi <code>401 BAD_SIGNATURE</code> (dấu hiệu tấn công hoặc xoay secret key sai).</li>
  <li><strong>Nâng cấp schema trạng thái &amp; xoay khoá không downtime:</strong> khi thêm trạng thái mới (vd <code>REQUIRES_ACTION</code>) hay đổi webhook signing secret, luôn triển khai 2 pha: hỗ trợ đồng thời <em>cả khoá cũ lẫn khoá mới</em> trong lúc xoay khoá, và deploy code hiểu trạng thái mới <em>trước</em> khi bất kỳ chỗ nào bắt đầu ghi trạng thái đó xuống CSDL.</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Tại sao không chốt đơn đã thanh toán ngay khi cổng thanh toán redirect trình duyệt khách về <code>/payment/return?status=success</code>?&quot;</strong>
    <br><em>Trả lời mẫu:</em> Có 3 lý do: (1) tham số trên URL trình duyệt có thể bị người dùng tự sửa giả mạo, (2) khách bấm F5 hoặc vừa redirect vừa nhận webhook sẽ cộng tiền hai lần, và (3) khách thường đóng tab hoặc mất sóng 4G trước khi trình duyệt kịp chuyển hướng về web khiến mất đơn dù đã trừ tiền. Trang redirect chỉ dùng để đọc CSDL hiển thị UI; nguồn sự thật phải là webhook server-to-server có chữ ký (cộng lưới đỡ active polling).
    <br><em>Câu đào sâu:</em> &quot;Nếu redirect về trước webhook 5 giây thì giao diện nên hiện gì?&quot; → Hiện màn hình &quot;Đang xác nhận giao dịch với ngân hàng…&quot; và gọi short-poll API trạng thái mỗi 1,5–2 giây (hoặc nghe SSE/WebSocket); quá ~10–15 giây chưa có webhook thì backend chủ động gọi API truy vấn cổng một lần.
    <br><em>Lỗi hay gặp:</em> Trả lời &quot;chỉ cần kiểm tra chữ ký hash trên return URL rồi cộng ví luôn&quot; — cách đó vẫn hỏng bét ngay khi khách đóng tab trước lúc redirect!</li>
  <li><strong>[1–2 năm] &quot;Làm sao chống race condition khi 2 webhook giống nhau, hoặc 1 webhook và 1 cron hết hạn, cùng đập vào đúng một mili-giây?&quot;</strong>
    <br><em>Trả lời mẫu:</em> Kết hợp 4 lớp: (1) bảng <code>webhook_inbox</code> (không partition) có <code>PRIMARY KEY (provider, provider_event_id)</code> chặn trùng sự kiện, (2) cập nhật nguyên tử có điều kiện <code>UPDATE payment_intents SET status = $next, version = version + 1 WHERE id = $1 AND status = &apos;PENDING&apos; AND version = $v</code> (rào chắn trạng thái + optimistic concurrency) nằm chung giao dịch ACID với sổ cái bút toán kép, (3) chỉ mục partial unique <code>UNIQUE (intent_id) WHERE status = &apos;SUCCEEDED&apos;</code> trên <code>payment_attempts</code> (bắt lỗi <code>23505</code> qua <code>SAVEPOINT</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>), và (4) đặt hạn phía cổng ≤ <code>expires_at</code> với cổng cho phép (VNPay <code>vnp_ExpireDate</code>, MoMo) — riêng Stripe Checkout Session tối thiểu 30 phút thì giữ 30 phút + gọi <code>checkout.sessions.expire</code> lúc Sweeper chốt (hoặc đặt TTL Intent ≥ 30 phút) — kèm luật <code>EXPIRED + late SUCCEEDED → MANUAL_REVIEW</code>.
    <br><em>Câu đào sâu:</em> &quot;Tại sao phải tách <code>payment_intents</code> với <code>payment_attempts</code>?&quot; → Một đơn có thể thất bại ở MoMo rồi thành công ở VNPay (hoặc mở 2 tab song song); tách bảng giúp chỉ đóng Intent <code>FAILED</code> khi mọi Attempt mở đã kết thúc, giữ trọn lịch sử kiểm toán và phát hiện ngay Double Capture.
    <br><em>Lỗi hay gặp:</em> Chỉ kiểm <code>if (order.status === &apos;PENDING&apos;)</code> trong RAM Node.js rồi chạy <code>UPDATE ... WHERE id = $1</code> — hai request song song cùng lọt qua câu <code>if</code> và cộng tiền gấp đôi.</li>
  <li><strong>[1–2 năm → Mid] &quot;Nếu webhook của cổng bị mất hẳn vì VPS đang sập lúc deploy thì hệ thống xử lý thế nào để khách không mất tiền oan?&quot;</strong>
    <br><em>Trả lời mẫu:</em> Khi thấy 5xx, cổng sẽ retry webhook theo backoff luỹ thừa nên các đợt gián đoạn ngắn tự lành. Với đợt gián đoạn dài hơn hoặc gói tin mất hẳn, chạy định kỳ một <strong>Active Status Poller</strong> (quét nhanh <code>payment_attempts</code> nhờ partial index <code>WHERE status IN (&apos;AWAITING_CUSTOMER&apos;, &apos;UNKNOWN_TIMEOUT&apos;)</code>) để gọi API truy vấn trạng thái của cổng cho các Attempt treo quá ngưỡng (vd 3 phút) và đẩy kết quả qua đúng hàm chuyển trạng thái có rào chắn. Lớp lưới cuối cùng là đối soát tệp sao kê hằng ngày của cổng (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>).
    <br><em>Câu đào sâu:</em> &quot;Nếu flash sale có 20.000 đơn đang pending, poller gọi liên tục có bị cổng chặn rate limit không?&quot; → Có! Không bao giờ poll mỗi phút mù quáng: hãy dùng các mốc backoff giãn dần (vd +3p, +8p và 1 lần ngay trước khi chốt hết hạn) kèm giới hạn tốc độ gọi theo từng cổng.
    <br><em>Lỗi hay gặp:</em> Nói &quot;tăng timeout nhận webhook lên&quot; — webhook bị mất không hề chạm tới server của bạn.</li>
  <li><strong>[3+ năm / Senior] &quot;Hệ thống cần hỗ trợ đồng thời VNPay, MoMo, Stripe mà không dính cứng nghiệp vụ vào một cổng, đồng thời giảm rớt đơn khi một cổng chập chờn. Bạn thiết kế ra sao?&quot;</strong>
    <br><em>Trả lời mẫu:</em> Thiết kế máy trạng thái chuẩn hoá nội bộ độc lập hoàn toàn với mã lỗi của từng cổng; bọc mỗi cổng sau một <code>PaymentProvider</code> adapter (<code>createCheckout</code>, <code>parseAndVerifyWebhook</code>, <code>queryStatus</code>, <code>cancelOrExpire</code>, <code>refund</code>) chuẩn hoá đơn vị tiền (VNPay ×100, MoMo ×1, Stripe VND zero-decimal ×1) và cơ chế ký/chống replay (Stripe <code>t=</code> + dedupe vs VNPay/MoMo dedupe <code>vnp_TransactionNo</code>/<code>transId</code>). Tách Intent với Attempt để khách đổi cổng ngay trên cùng một đơn. Không giữ transaction DB trong lúc gọi HTTP ra cổng (Định luật Little), theo dõi sức khoẻ từng cổng bằng circuit breaker để tự chuyển hướng khi một cổng lỗi, và xếp hàng <code>refund_requests</code> nếu xảy ra Double Capture.
    <br><em>Câu đào sâu:</em> &quot;Khi gọi API sang cổng bị timeout sau 5 giây thì xử lý thế nào?&quot; → Tách hai trường hợp: nếu là <em>tạo link Redirect</em>, khách chưa nhận URL nên chưa bị trừ tiền — gọi <code>queryStatus</code> bằng mã cũ rồi tạo Attempt mới an toàn; nếu là <em>trừ tiền trực tiếp</em> (Stripe confirm / thẻ lưu token), giữ Attempt ở <code>UNKNOWN_TIMEOUT</code> (cấm đánh <code>FAILED</code>), gửi lại bằng đúng <code>Idempotency-Key</code> cũ (Stripe) hoặc <code>queryStatus</code> theo mã cũ trước khi cho phép bất kỳ hành động nào khác.
    <br><em>Lỗi hay gặp:</em> Để trạng thái thô của cổng ngoài (như <code>requires_capture</code> của Stripe hay mã <code>00</code>/<code>24</code> của VNPay) rò rỉ thẳng vào bảng đơn hàng và code frontend.</li>
</ol>

<h3>9. Chạy thử từng bước cả 3 demo trên máy của bạn</h3>
<p>Cả 3 chương trình chỉ dùng module tích hợp sẵn của Node.js (<code>node:sqlite</code> và <code>node:crypto</code>), không cần cài thêm gói npm hay mở cổng mạng (từ Node 22.13 / 23.4 / 26.x, <code>node:sqlite</code> chạy thẳng không cần cờ; bản Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>):</p>
<pre><code class="language-bash"># 1. Uoc luong dung luong 5 nam, can DB pool theo Dinh luat Little va luu luong Active Poller
node chay/sysd-8-2-luong-thanh-toan/01-uoc-luong-luong-thanh-toan.mjs

# 2. So sanh cach ngay tho (4 tham hoa) voi may trang thai chuan + so cai but toan kep Bai 8.1
node chay/sysd-8-2-luong-thanh-toan/02-cuoc-dua-webhook-redirect-va-state-machine.mjs

# 3. Chay Adapter da cong (VNPay + Stripe), chong Replay Attack, Active Poller va Expiry Sweeper
node chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Kiểm tra ngưỡng cạn pool DB và phân tầng lưu trữ:</strong> chạy lại Demo 1 với quy mô lớn hơn (500.000 intent/ngày, flash-sale 120 intent/giây, DB pool 40 kết nối, giữ nóng 6 tháng):
    <code>MID_DAILY_INTENTS=500000 PEAK_INTENTS_PER_SEC=120 DB_POOL_MAX=40 HOT_MONTHS=6 node chay/sysd-8-2-luong-thanh-toan/01-uoc-luong-luong-thanh-toan.mjs</code>. Ghi lại ngưỡng độ trễ cổng (ms) khiến cách giữ transaction DB cạn sạch 40 kết nối, và so sánh tỉ lệ tiết kiệm giữa 2 giả định lưu trữ: <em>chỉ đẩy raw <code>webhook_payloads</code> cũ (&gt;6 tháng)</em> so với <em>đẩy toàn bộ cả 4 bảng cũ (&gt;6 tháng) sang R2</em>.</li>
  <li><strong>Kiểm chứng bất biến số tiền, Double Capture và 2 tab song song:</strong> chạy lại Demo 2 với mức nạp 500.000 VND:
    <code>AMOUNT_VND=500000 node chay/sysd-8-2-luong-thanh-toan/02-cuoc-dua-webhook-redirect-va-state-machine.mjs</code>. Đối chiếu rằng ví Cường chốt đúng <code>2,500,000 VND</code> cho 5 đơn hợp lệ (<code>pi_01</code>, <code>pi_02</code>, <code>pi_03</code>, <code>pi_06</code>, <code>pi_07</code>), <code>Total DEBIT = Total CREDIT = 2,500,000</code> (<code>Lech = 0</code>), Ca 7 bắt lỗi unique thành <code>CAPTURED_DUPLICATE</code> + tạo 1 dòng <code>refund_requests</code>, và Ca 8 giữ <code>PENDING</code> khi tab 2 còn mở đồng thời chốt <code>FAILED → SUCCEEDED</code> không nuốt tiền.</li>
  <li><strong>Siết chặt cửa sổ chống Replay và ngưỡng Poller:</strong> chạy lại Demo 3 với cửa sổ replay 60 giây và ngưỡng poll 60 giây:
    <code>REPLAY_WINDOW_SEC=60 POLL_THRESHOLD_SEC=60 node chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs</code>. Quan sát vì sao <code>lf_03</code> (<code>AWAITING_CUSTOMER</code>) và <code>lf_04</code> (<code>UNKNOWN_TIMEOUT</code>) đều được <code>ACTIVE_POLLER</code> trên bảng <code>payment_attempts</code> cứu thành công, replay IPN VNPay <code>ct_01</code> bị <code>webhook_inbox</code> chặn, còn replay Stripe <code>ct_07</code> bị chặn bởi cửa sổ <code>t=</code>.</li>
  <li><strong>Thêm cổng thứ 3 qua Adapter (bài tập viết code ngắn):</strong> sao chép tệp <code>chay/sysd-8-2-luong-thanh-toan/03-adapter-da-cong-va-bo-quet-trang-thai.mjs</code> ra bản nháp và thêm một <code>momoAdapter</code> (mã <code>resultCode === 0</code> ánh xạ sang <code>SUCCEEDED</code>, mã khác sang <code>FAILED</code>, số tiền VND nguyên ×1 <em>không</em> nhân 100 — giống Stripe VND zero-decimal). Kiểm chứng rằng hàm lõi <code>applyTransition()</code> không cần sửa dù chỉ một dòng!</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 in <code>48.0</code> kết nối làm cạn pool 40 ngay ở độ trễ cổng <code>400 ms</code> (so với <code>0.96 / 40</code> khi đóng DB tx trước), tiết kiệm <code>44.1%</code> ($887,31 → $496,25/tháng) nếu chỉ đẩy <code>webhook_payloads</code> cũ và <code>88.9%</code> ($887,31 → $98,31/tháng) nếu đẩy toàn bộ cả 4 bảng cũ (&gt;6 tháng) sang R2; Demo 2 cân bằng đúng <code>2,500,000 VND</code> với <code>Lech = 0</code> và <code>1</code> yêu cầu hoàn tiền; Demo 3 xác nhận đủ <code>1,150,000 VND</code> với cả 2 đơn mất webhook được cứu; và bản nháp <code>momoAdapter</code> của bạn chốt đơn mượt mà không đụng tới <code>applyTransition()</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Payment Intent vs Payment Attempt (Ý định vs Lượt thử)</span><span class="v">Intent đại diện cho nghĩa vụ thu tiền duy nhất của một đơn hàng; Attempt là từng lần gọi cụ thể sang một cổng thanh toán (một Intent có thể có nhiều Attempt).</span></div>
  <div class="kv"><span class="k">Terminal State vs Retryable (Kết thúc vs Có thể thử lại)</span><span class="v"><code>SUCCEEDED</code> và <code>CANCELED</code> là terminal chặt; <code>EXPIRED</code> là terminal có đúng 1 lối thoát ngoại lệ sang <code>MANUAL_REVIEW</code>; còn <code>FAILED</code> là non-terminal/retryable.</span></div>
  <div class="kv"><span class="k">webhook_inbox vs webhook_payloads (Khoá chống trùng vs Kho raw body)</span><span class="v"><code>webhook_inbox</code> là bảng nhỏ không partition chỉ giữ khoá chống trùng toàn cục; <code>webhook_payloads</code> lưu raw body <code>BYTEA</code> + headers (49,6% dung lượng), partition theo tháng để đẩy sang R2.</span></div>
  <div class="kv"><span class="k">Optimistic Concurrency (Kiểm soát đồng thời lạc quan)</span><span class="v">Không khoá dòng lúc đọc mà kèm điều kiện <code>AND version = $v</code> khi <code>UPDATE</code>; nếu giao dịch khác sửa xen ngang khiến <code>version</code> đổi, câu <code>UPDATE</code> ảnh hưởng 0 dòng để tránh ghi đè mù quáng.</span></div>
  <div class="kv"><span class="k">Active Status Polling &amp; Grace Window (Hỏi chủ động &amp; Khoảng ân hạn)</span><span class="v">Poller quét <code>payment_attempts</code> bị kẹt <code>AWAITING_CUSTOMER</code>/<code>UNKNOWN_TIMEOUT</code> khi mất webhook; Grace Window là khoảng đệm sau hạn hiển thị trước khi Sweeper chốt <code>EXPIRED</code>.</span></div>
  <div class="kv"><span class="k">Provider Adapter Pattern (Mẫu bộ chuyển đổi cổng)</span><span class="v">Lớp trừu tượng hoá dịch API, đơn vị tiền (VNPay ×100, MoMo ×1, Stripe VND zero-decimal ×1), mã lỗi và cơ chế ký HMAC của từng cổng về một hợp đồng nội bộ thống nhất.</span></div>
  <div class="kv"><span class="k">Double Capture &amp; CAPTURED_DUPLICATE (Thu trùng hai lượt)</span><span class="v">Sự cố hai Attempt khác nhau của cùng một Intent đều trừ tiền thành công; handler bắt lỗi unique <code>23505</code>, lưu Attempt #2 thành <code>CAPTURED_DUPLICATE</code> và tạo yêu cầu trong <code>refund_requests</code>.</span></div>
  <div class="kv"><span class="k">Transactional Outbox, BullMQ &amp; Dead-Letter Queue (DLQ)</span><span class="v">Outbox ghi sự kiện vào DB cùng <code>COMMIT</code> để worker đẩy sang hàng đợi Redis (như BullMQ trên Node.js); job retry nhiều lần vẫn lỗi được tách vào DLQ để kiểm tra thủ công.</span></div>
  <div class="kv"><span class="k">PCI-DSS &amp; Distributed Tracing (Chuẩn bảo mật thẻ &amp; Truy vết phân tán)</span><span class="v">PCI-DSS là chuẩn bảo mật bắt buộc với hệ thống chạm số thẻ ngân hàng; Distributed Tracing gắn <code>trace_id</code> xuyên nhiều service để theo dõi đường đi và độ trễ của một giao dịch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thanh toán qua cổng ngoài luôn bất đồng bộ: coi đường Redirect trình duyệt là <strong>chỉ đọc để vẽ UI</strong>, để Webhook server-to-server có chữ ký cộng Active Status Poller điều khiển mọi bước chuyển trạng thái.</li>
  <li>Tuyệt đối không giữ giao dịch PostgreSQL mở trong lúc gọi HTTP sang cổng thanh toán — Định luật Little cho thấy chỉ cần cổng chậm 1 giây ở tải flash-sale (hay ~1,6 giây ở đỉnh thường ngày) cũng đủ làm cạn sạch pool DB và gây 502 dây chuyền.</li>
  <li>Tách <code>payment_intents</code> khỏi <code>payment_attempts</code> (<code>provider_ref</code> nullable + <code>merchant_ref</code>), chỉ chuyển Intent sang <code>FAILED</code> khi mọi Attempt mở đã kết thúc, khoá chuyển trạng thái bằng <code>UPDATE ... WHERE status = &apos;PENDING&apos; AND version = $v</code>, và đặt partial unique index <code>uq_one_succeeded_attempt</code> (bắt <code>23505</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>).</li>
  <li>Tách rõ <strong>Redirect timeout</strong> (chưa trừ tiền → query rồi tạo mã mới an toàn) với <strong>Direct Charge timeout</strong> (giữ <code>UNKNOWN_TIMEOUT</code>, dùng <code>Idempotency-Key</code> trên Stripe hoặc <code>queryStatus</code> trên VNPay/MoMo). Đặt hạn phía cổng ≤ <code>expires_at</code> với cổng cho phép (VNPay/MoMo), riêng Stripe giữ mức tối thiểu 30 phút + gọi <code>checkout.sessions.expire</code> khi Sweeper chạy (hoặc đặt TTL Intent ≥ 30 phút), và không bao giờ im lặng bỏ qua webhook <code>SUCCEEDED</code> đến trễ sau <code>EXPIRED</code> hay <code>FAILED</code>.</li>
  <li>Kiểm chữ ký webhook trên raw body bằng <code>crypto.timingSafeEqual</code>, kiểm cửa sổ timestamp với cổng có <code>t=</code> như Stripe, khử trùng mọi cổng qua <code>webhook_inbox</code> (tách khỏi <code>webhook_payloads</code> partition theo tháng → R2), và đối chiếu khớp <code>amount_minor</code> + <code>currency</code>.</li>
  <li>Bọc VNPay (×100), MoMo (×1), Stripe (VND zero-decimal ×1), VietQR sau một tầng <code>PaymentProvider</code> adapter để máy trạng thái và sổ cái Bài 8.1 không phụ thuộc vào cổng đơn lẻ nào. Học tiếp ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3 — Idempotency, đối soát và chuyển tiền đúng một lần</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Bài 8.4 — Nhật ký kiểm toán, hạn mức và móc chống gian lận</a>.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Cách Stripe xử lý đứt mạng, thử lại và khoá khôi phục nguyên tử trong luồng thanh toán thật ở quy mô lớn.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library — Timeouts, retries, and backoff with jitter</span><span class="lc-sub">Hướng dẫn thực chiến sống sót khi phụ thuộc bên ngoài chậm mà không làm cạn pool kết nối hay gây bão retry.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking &amp; Concurrency Control</span><span class="lc-sub">Tài liệu gốc về khoá dòng, cập nhật có điều kiện và ngăn đua trạng thái đồng thời trong giao dịch ACID.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:crypto &amp; node:sqlite)</span><span class="lc-sub">Tham chiếu chính thức cho hàm timingSafeEqual kiểm chữ ký HMAC và SQLite tích hợp dùng trong cả ba demo.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.3 — Idempotency, reconciliation and exactly-once money movement|||8.3 — Idempotency, đối soát và chuyển tiền đúng một lần",
      slug: "sysd-8-3-nhat-quan",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế idempotency key đầu-cuối theo pha nguyên tử (recovery points), xử lý sập tiến trình giữa chừng, nối mẫu outbox/saga với hệ phân tán và xây bộ máy đối soát 3 chiều hằng ngày giữa sổ cái, cổng thanh toán và sao kê ngân hàng.",
      content: `
${G08_3}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3 · Case study: payments and wallets</span>
<h2>Exactly-once money movement is built, not wished for: end-to-end idempotency and daily reconciliation</h2>
<p class="lead">In <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>, you built a double-entry ledger so money inside your database always balances to zero drift. In <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>, you built an asynchronous payment state machine so inbound webhooks and redirects never credit a wallet twice. Now face the hardest reliability test in financial engineering: <strong>what happens when your Node.js container crashes 1 millisecond AFTER an external bank API transfers 500,000 VND and 1 millisecond BEFORE your database commits the result — or when a gateway silently changes a fee or drops a webhook?</strong> By the end of this lesson, you will design end-to-end idempotency keys using <strong>Atomic Phases &amp; Recovery Points</strong>, wire deterministic downstream keys and compensating reversals into your ledger, understand how cross-service guarantees map to distributed systems theory, and build a <strong>daily 3-way reconciliation engine</strong> that proves your books match actual cash in the bank.</p>

<h3>1. Why &quot;exactly-once delivery&quot; over a network is a myth — and how money achieves effectively-once</h3>
<p>Picture two everyday habits that every real bank branch relies on, even when phone lines drop and clerks change shifts:</p>
<ul>
  <li><strong>Pre-numbered transfer voucher (End-to-End Idempotency Key):</strong> when you submit transfer slip <code>#V-2026-083</code> at the bank counter and the teller&apos;s monitor flickers, you hand over the <em>same</em> slip <code>#V-2026-083</code> again — you do NOT write a new slip. The teller checks the ledger for <code>#V-2026-083</code>: if it was already wired, they hand you back the original receipt without moving another dong.</li>
  <li><strong>End-of-day cash drawer closing (Daily Reconciliation):</strong> no matter how careful the cashiers were all day, at closing time the manager still counts the physical cash in the drawer, compares it against the point-of-sale slip total, and compares both against the bank settlement sheet. Any missing slip, extra fee, or wrong change is caught within 24 hours instead of silently compounding for months.</li>
</ul>
<p>Over an unreliable network (TCP sockets, Wi-Fi, 4G, container restarts), <strong>true &quot;exactly-once delivery&quot; on the wire is mathematically impossible</strong>: a sender can never distinguish between &quot;the request never reached the bank&quot; and &quot;the bank transferred the money, then the response packet got dropped.&quot; In real production systems, what engineers call <em>exactly-once money movement</em> is actually <strong>effectively-once processing</strong> built from two halves: <strong>at-least-once delivery</strong> (safe retries with backoff and jitter) paired with <strong>end-to-end idempotent execution</strong>, backed by <strong>daily 3-way reconciliation</strong> to catch everything that slips past real-time automation.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 — Idempotency keys for POST</a> and <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">12.4 — Two instances, one truth</a>: client-generated <code>Idempotency-Key</code> headers, SHA-256 request fingerprinting (<code>422</code> on payload reuse mismatch), in-flight <code>409</code> responses, and moving keys out of Node RAM into a shared PostgreSQL table written before sending the HTTP response. We will not repeat basic HTTP idempotency middleware here; instead, this lesson goes much deeper into <strong>end-to-end money movement</strong>: surviving mid-flight crashes between your database and an external bank via <strong>Atomic Phases &amp; Recovery Points</strong>, deterministic downstream bank keys, fencing stale locks, compensating ledger reversals, cross-service delivery trade-offs, and a <strong>daily 3-way reconciliation engine</strong>.</p></div>

<div class="note-ct"><strong>Real context on <code>cuongthai.com</code>:</strong> Crashes in the middle of a multi-step flow are not textbook edge cases. On <strong>06/07/2026</strong>, a container race on <code>cuongthai.com</code> killed the backend process with <code>Exited (137)</code> (out-of-memory / SIGKILL); on <strong>19–20/08/2026</strong>, overlapping desktop release triggers built the same version twice because GitHub Actions <code>concurrency:</code> queued rather than blocked duplicates. If that same <code>Exited (137)</code> kill hits an Express payout worker after calling a bank transfer API and before updating PostgreSQL, an HTTP-only idempotency middleware has no saved response yet — and the client&apos;s retry will wire the instructor&apos;s payout or LabFlow student refund <strong>twice</strong>!</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Wire &amp; Retry</span><span class="lz-v">Networks drop packets and containers restart. Clients and background workers retry ambiguous failures using <strong>at-least-once</strong> delivery with timeouts, exponential backoff, and jitter.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · End-to-End Idempotency</span><span class="lz-v">Every money mutation advances through committed <strong>Recovery Points</strong> (<code>STARTED → LEDGER_RESERVED → FINISHED</code>) in PostgreSQL, passes a <strong>deterministic downstream key</strong> (<code>payout:&lt;id&gt;</code>) to the external bank, and guards internal DB commits against stale workers with a fencing <code>lock_token</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · ACID Ledger &amp; Outbox</span><span class="lz-v">Money never leaves a wallet without a balanced double-entry reserve (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>); permanent bank errors post a <strong>Reversal</strong> (never <code>DELETE</code>); downstream notifications write to <code>outbox_events</code> in the same <code>COMMIT</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · 3-Way Reconciliation</span><span class="lz-v">Every morning at <strong>T+1</strong> (the next business day after transaction date T), a batch engine cross-checks <strong>Internal Ledger ↔ Gateway Settlement Report ↔ Bank Account Statement</strong> to catch lost webhooks, fee variances, unrecorded chargebacks, duplicate entries, and stale <strong>T+2</strong> (two-business-day) orphans.</span></div>
</div>

<h3>2. Numbers first: PostgreSQL vs Redis idempotency storage, daily reconciliation workload, and double-payout risk</h3>
<p>Before writing schemas, let the math settle two classic system design debates: <em>&quot;Should I store payment idempotency keys in Redis or PostgreSQL?&quot;</em> and <em>&quot;Can a small engineering/ops team reconcile 300,000 daily transactions manually?&quot;</em></p>
<p>Let us run our sizing script (<code>chay/sysd-8-3-nhat-quan/01-uoc-luong-idempotency-va-doi-soat.mjs</code>) across four scales — <code>cuongthai.com</code> (200 money writes/day), <strong>LabFlow AI across 50 universities</strong> (10,000/day), a mid-scale wallet/fintech (300,000/day), and a large payment gateway (1,000,000/day):</p>

<pre><code class="language-javascript">// chay/sysd-8-3-nhat-quan/01-uoc-luong-idempotency-va-doi-soat.mjs (key formulas)
const pgBytesPerRow = (IDEM_ROW_BYTES + IDEM_INDEX_BYTES) * PG_BLOAT_MULT;       // ~1,781 B/key
const redisBytesPerRow = IDEM_ROW_BYTES * REDIS_OVERHEAD_MULT;                   // ~1,668 B/key

// Part B: Ops exception triage — without T+1 carry-over and auto-heal, Ops drowns!
const totalExceptions = (s.daily * EXCEPTION_RATE_PCT) / 100;                    // 0.05% default
const timingDiff = totalExceptions * (TIMING_DIFF_SHARE_PCT / 100);              // 65% cutoff T+1
const autoHeal = totalExceptions * (AUTO_HEAL_SHARE_PCT / 100);                  // 25% lost webhook
const manualP1 = Math.max(0, totalExceptions - timingDiff - autoHeal);           // 10% true P1

// Part C: Cash exposure when payout timeouts retry without end-to-end idempotency
const exposedVndDay = ((s.daily * TIMEOUT_RETRY_PCT) / 100) * AVG_PAYOUT_VND;</code></pre>

<div class="out">=== UOC LUONG KHO IDEMPOTENCY KEY, DOI SOAT HANG NGAY &amp; RUI RO CHI TRUNG ===
Gia dinh kho Idempotency: row=1150B, index=220B, PG_bloat=1.3x, Redis_overhead=1.45x
Gia dinh don gia: Managed PG SSD=$0.25/GiB-thang | Managed Redis RAM=$15/GiB-thang
Gia dinh doi soat: stmt_row=280B, toc do join=45,000 dong/s, ti le lech=0.05% (T+1: 65%, auto-heal: 25%)

--- PHAN A: DUNG LUONG &amp; CHI PHI LUU IDEMPOTENCY_KEYS (POSTGRESQL vs REDIS) ---
Moi khoa: PG ~1781 bytes (dong + index + bloat) | Redis ~1668 bytes (gia tri + RAM overhead)

[cuongthai.com (1 VPS 6 GB)] — 200 giao dich ghi tien/ngay
  PG giu 1 ngay (24h):  0.3 MiB (0.000 GiB) -&gt; $0.00/thang
  PG giu 7 ngay:        2.4 MiB (0.002 GiB) -&gt; $0.00/thang
  PG giu 30 ngay:       0.01 GiB -&gt; $0.00/thang (ACID cung so cai!)
  Redis giu 30 ngay:    0.01 GiB RAM -&gt; $0.14/thang (dat hon 56.2x, KHONG ACID voi so cai)

[LabFlow AI (50 truong)] — 10,000 giao dich ghi tien/ngay
  PG giu 1 ngay (24h):  17.0 MiB (0.017 GiB) -&gt; $0.00/thang
  PG giu 7 ngay:        118.9 MiB (0.116 GiB) -&gt; $0.03/thang
  PG giu 30 ngay:       0.50 GiB -&gt; $0.12/thang (ACID cung so cai!)
  Redis giu 30 ngay:    0.47 GiB RAM -&gt; $6.99/thang (dat hon 56.2x, KHONG ACID voi so cai)

[Vi / Fintech tam trung] — 300,000 giao dich ghi tien/ngay
  PG giu 1 ngay (24h):  509.5 MiB (0.498 GiB) -&gt; $0.12/thang
  PG giu 7 ngay:        3566.8 MiB (3.483 GiB) -&gt; $0.87/thang
  PG giu 30 ngay:       14.93 GiB -&gt; $3.73/thang (ACID cung so cai!)
  Redis giu 30 ngay:    13.98 GiB RAM -&gt; $209.65/thang (dat hon 56.2x, KHONG ACID voi so cai)

[Cong thanh toan lon] — 1,000,000 giao dich ghi tien/ngay
  PG giu 1 ngay (24h):  1698.5 MiB (1.659 GiB) -&gt; $0.41/thang
  PG giu 7 ngay:        11889.5 MiB (11.611 GiB) -&gt; $2.90/thang
  PG giu 30 ngay:       49.76 GiB -&gt; $12.44/thang (ACID cung so cai!)
  Redis giu 30 ngay:    46.59 GiB RAM -&gt; $698.84/thang (dat hon 56.2x, KHONG ACID voi so cai)

--- PHAN B: TAI DOI SOAT HANG NGAY &amp; KHOI LUONG XU LY NGOAI LE (OPS WORKLOAD) ---

[cuongthai.com (1 VPS 6 GB)] — 200 dong/ngay
  File sao ke: 0.05 MiB/ngay | RAM hash-join gon: ~0.0 MiB | Thoi gian chay uoc tinh: ~0.00 s
  Tong lech (0.05%): ~0.1 ca/ngay -&gt; T+1 cho ngay sau: 0.1 | Auto-heal: 0.0 | Phai dieu tra tay (P1): 0.0 ca/ngay

[LabFlow AI (50 truong)] — 10,000 dong/ngay
  File sao ke: 2.67 MiB/ngay | RAM hash-join gon: ~1.5 MiB | Thoi gian chay uoc tinh: ~0.22 s
  Tong lech (0.05%): ~5.0 ca/ngay -&gt; T+1 cho ngay sau: 3.3 | Auto-heal: 1.3 | Phai dieu tra tay (P1): 0.5 ca/ngay

[Vi / Fintech tam trung] — 300,000 dong/ngay
  File sao ke: 80.11 MiB/ngay | RAM hash-join gon: ~45.8 MiB | Thoi gian chay uoc tinh: ~6.67 s
  Tong lech (0.05%): ~150.0 ca/ngay -&gt; T+1 cho ngay sau: 97.5 | Auto-heal: 37.5 | Phai dieu tra tay (P1): 15.0 ca/ngay

[Cong thanh toan lon] — 1,000,000 dong/ngay
  File sao ke: 267.03 MiB/ngay | RAM hash-join gon: ~152.6 MiB | Thoi gian chay uoc tinh: ~22.22 s
  Tong lech (0.05%): ~500.0 ca/ngay -&gt; T+1 cho ngay sau: 325.0 | Auto-heal: 125.0 | Phai dieu tra tay (P1): 50.0 ca/ngay

--- PHAN C: RUI RO MAT TIEN KHI RETRY THIEU IDEMPOTENCY DAU-CUOI ---
Gia dinh: 0.2% luot chi tien (payout) dinh timeout mo ho; gia tri TB 500,000 VND/luot
  cuongthai.com (1 VPS 6 GB)   | ~    0.4 ca mo ho/ngay | Phoi nhiem chi trung:         200,000 VND/ngay (6,000,000 VND/thang)
  LabFlow AI (50 truong)       | ~   20.0 ca mo ho/ngay | Phoi nhiem chi trung:      10,000,000 VND/ngay (300,000,000 VND/thang)
  Vi / Fintech tam trung       | ~  600.0 ca mo ho/ngay | Phoi nhiem chi trung:     300,000,000 VND/ngay (9,000,000,000 VND/thang)
  Cong thanh toan lon          | ~ 2000.0 ca mo ho/ngay | Phoi nhiem chi trung:   1,000,000,000 VND/ngay (30,000,000,000 VND/thang)</div>

<div class="callout warn"><p><strong>Explicit assumptions &amp; measurement note:</strong> Output above ran on the authoring machine (macOS arm64, Node v26.8.1). Every sizing input — <code>1,150 B</code> row + <code>220 B</code> index, <code>1.3×</code> PG bloat, <code>1.45×</code> Redis RAM overhead, <code>$0.25/GiB-mo</code> Managed PG SSD vs <code>$15/GiB-mo</code> Managed Redis RAM, <code>45,000 rows/s</code> conservative end-to-end join throughput (including CSV/DB I/O), <code>0.05%</code> exception rate, and <code>0.2%</code> payout timeout rate — is a transparent back-of-the-envelope assumption you can override via environment variables in Practice step 1.</p></div>

<p>Four concrete engineering decisions jump straight off that screen:</p>
<ol>
  <li><strong>Store payment <code>idempotency_keys</code> in PostgreSQL, NOT Redis — ACID correctness first, storage cost second:</strong> the <em>primary</em> reason is transactional correctness: Redis does <em>not</em> share an ACID transaction with your PostgreSQL ledger, and it can evict keys under memory pressure or lose recent writes on failover — turning a Redis hiccup into double payouts. Putting <code>idempotency_keys</code> in PostgreSQL lets key state and ledger entries commit atomically. Storage cost is a welcome bonus: under our assumed managed prices (<code>$0.25/GiB-mo</code> SSD vs <code>$15/GiB-mo</code> RAM), keeping 300,000 keys/day for 30 days takes <strong>14.93 GiB ($3.73/month)</strong> on PostgreSQL vs <strong>$209.65/month</strong> on Redis (a <code>56.2×</code> ratio — remember this multiplier comes directly from those unit-price assumptions; change provider or tier and the ratio changes, though SSD stays much cheaper than RAM). Up to ~300k writes/day, keep <code>idempotency_keys</code> as a single <strong>unpartitioned</strong> table with <code>PRIMARY KEY (scope_key)</code> and prune expired rows in batches with a background <code>DELETE</code> job (if very high scale later demands range-partitioned payload storage for <code>DETACH</code>/<code>DROP PARTITION</code>, keep the key-uniqueness table separate and unpartitioned — see §3).</li>
  <li><strong>Match retention to your longest retry horizon — and add a permanent business <code>UNIQUE</code>:</strong> 24 hours (<code>0.50 GiB</code> at 300k/day) only covers immediate interactive retries. Even Stripe only keeps idempotency keys for roughly <strong>24 hours</strong>, after which keys may be automatically pruned and retrying the same key is treated as a brand-new request. For payouts, keep <code>idempotency_keys</code> for <strong>7–30 days</strong> in PostgreSQL (covering weekend bank outages and multi-day retries) <em>and</em> enforce a permanent business-level <code>UNIQUE</code> constraint (e.g., <code>UNIQUE (withdrawal_request_id)</code> or <code>UNIQUE (instructor_id, billing_month)</code> on <code>payouts</code>) so late retries never pay twice.</li>
  <li><strong>Reconciliation scales cheaply in CPU/RAM, but Ops will drown without automated triage:</strong> even <strong>1,000,000 daily rows</strong> is only a <code>267 MiB</code> statement file and <code>~153 MiB</code> for a compact hash-join map (~22 seconds at 45k rows/s end-to-end). The real bottleneck is <em>human attention</em>: at 300k rows/day and a tiny <code>0.05%</code> mismatch rate (~150 cases/day), auto-classifying T+1 <strong>cutoff</strong> misses (transactions posted after the gateway&apos;s daily closing time, e.g., 23:55, that settle next business day — ~97.5/day) and auto-healing verified missing webhooks (~37.5/day) slashes manual P1 investigations by <strong>90%</strong> (down to ~15/day)!</li>
  <li><strong>Skipping end-to-end idempotency is financially lethal:</strong> at just <code>0.2%</code> ambiguous bank timeouts and 500,000 VND average payout, LabFlow 50 unis exposes <strong>10,000,000 VND/day (300,000,000 VND/month)</strong> and a mid-scale wallet exposes <strong>300,000,000 VND/day</strong> to double disbursement!</li>
</ol>

<h3>3. End-to-end Idempotency Keys: Atomic Phases, Recovery Points, and Deterministic Downstream Keys</h3>
<p>Why does a standard HTTP idempotency middleware (saving <code>status + body</code> right before <code>res.json()</code>) fail catastrophically on money movement? Because transferring money out to a bank — say, paying an instructor on <code>cuongthai.com</code> or refunding a lab deposit in <strong>LabFlow</strong> — crosses <strong>two separate failure domains</strong> that cannot share one database transaction: your PostgreSQL ledger and the bank&apos;s external HTTP API.</p>
<p>Remember Little&apos;s Law from <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>: you <em>cannot</em> hold a PostgreSQL <code>BEGIN ... COMMIT</code> open while waiting 1–12 seconds for a bank API, or you will exhaust your connection pool. Therefore, a payout naturally splits into three steps: (1) deduct/reserve funds locally, (2) call the bank API, (3) settle the ledger and save the HTTP response. If your Node container gets killed (<code>Exited 137</code>) right after Step 2 succeeds and before Step 3 commits, a naive middleware sees no saved HTTP response on retry — and executes Step 1 and Step 2 a <em>second time</em>!</p>
<p>The battle-tested solution — popularized in Stripe&apos;s official engineering write-up <em>Designing robust and predictable APIs with idempotency</em> — is splitting the endpoint into <strong>Atomic Phases</strong> separated by committed <strong>Recovery Points</strong> in PostgreSQL, paired with a <strong>deterministic downstream idempotency key</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 0 · Claim</span><span class="lz-t">Insert / Lease / Fence</span><span class="lz-d"><code>INSERT ... ON CONFLICT (scope_key) DO NOTHING</code> creates <code>STARTED</code> with <code>locked_at</code> + random <code>lock_token</code>. Mismatched SHA-256 hash → <code>422</code>; fresh lock → <code>409</code>; expired lock → conditional takeover <code>WHERE lock_token = $old</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 1 · ACID TX 1</span><span class="lz-t">LEDGER_RESERVED</span><span class="lz-d">Create <code>payouts</code> row with deterministic <code>external_idempotency_key = &quot;payout:&quot; + payout_id</code>, move funds <code>user_wallet → payout_clearing</code>, advance <code>recovery_point = LEDGER_RESERVED</code> (checking <code>lock_token</code>), then <code>COMMIT</code> fast (~5 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2 · External</span><span class="lz-t">Call Bank (No DB TX)</span><span class="lz-d">With zero DB locks held, call Bank Payout API sending <code>Idempotency-Key: payout:&lt;id&gt;</code>. If crashed here and retried later, the exact same key reaches the bank so the bank replays its original <code>bank_ref</code> without paying twice!</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3 · ACID TX 2</span><span class="lz-t">FINISHED + Outbox</span><span class="lz-d">If Bank paid: post <code>payout_clearing → bank_operating</code> + <code>outbox_events</code>. If Bank permanently rejected: post a <strong>Reversal</strong> back to <code>user_wallet</code>. Save HTTP response + <code>recovery_point = FINISHED</code> (checking <code>lock_token</code>) and <code>COMMIT</code>.</span></div>
</div>

<p><strong>First-timer&apos;s cheat sheet for the SQL primitives above:</strong></p>
<ul>
  <li><strong><code>INSERT ... ON CONFLICT (scope_key) DO NOTHING</code>:</strong> tells PostgreSQL to insert the key row if it does not exist, and silently insert <em>0 rows</em> (instead of throwing an error) if another worker inserted that exact <code>scope_key</code> 1 microsecond earlier. Only the single worker whose affected-row count equals <code>1</code> wins the initial claim!</li>
  <li><strong>Driver property name (<code>rowCount</code> vs <code>changes</code>):</strong> in PostgreSQL&apos;s <code>node-postgres</code> (<code>pg</code>) driver, an <code>INSERT</code>/<code>UPDATE</code> returns the affected row count in <code>result.rowCount</code>; in Node&apos;s built-in <code>node:sqlite</code> (used in Demo 2 below), the exact same affected row count is named <code>result.changes</code>. So <code>updPhase1.changes === 1</code> in Demo 2 is the 1-to-1 equivalent of <code>updPhase1.rowCount === 1</code> in PostgreSQL.</li>
  <li><strong>Lease + Fencing Token (<code>locked_at</code> + <code>lock_token</code>):</strong> a <em>lease</em> lets a backup worker take over if the first worker dies after 30 seconds; a <em>fencing token</em> blocks the first worker if it did not die and merely froze during a 40-second GC pause! Trace the timeline below:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0s · Worker A</span><span class="lz-t">Claims Lease (T1)</span><span class="lz-d">Worker A inserts <code>scope_key</code> with <code>lock_token = T1</code> (30s lease), commits Phase 1 (<code>LEDGER_RESERVED</code>), and starts Phase 2.</span></div>
  <div class="lz-step"><span class="lz-k">t = 5s–45s · Pause</span><span class="lz-t">Worker A Freezes (40s GC)</span><span class="lz-d">Worker A stalls for 40 seconds before committing Phase 3. From the database&apos;s point of view, A looks dead once 30s pass.</span></div>
  <div class="lz-step"><span class="lz-k">t = 31s · Worker B</span><span class="lz-t">Steals Lease (T2)</span><span class="lz-d">Retry hits Worker B. Lease expired (<code>31s &gt;= 30s</code>), so B atomically runs <code>UPDATE ... SET lock_token = T2 WHERE scope_key = $k AND lock_token = T1</code> (<code>rowCount === 1</code>), calls bank with <code>payout:&lt;id&gt;</code>, and commits Phase 3 (<code>FINISHED</code>).</span></div>
  <div class="lz-step"><span class="lz-k">t = 45s · Zombie A</span><span class="lz-t">Fenced Out (0 rows!)</span><span class="lz-d">Worker A wakes up and attempts Phase 3 <code>UPDATE ... WHERE scope_key = $k AND lock_token = T1</code>. Because the row no longer holds <code>T1</code>, DB returns <code>rowCount === 0</code> (<code>changes === 0</code>) → Worker A detects stale lock and rolls back cleanly!</span></div>
</div>

<p>Notice five subtle design details that turn a fragile prototype into a bulletproof money-moving pipeline:</p>
<ol>
  <li><strong>Canonical payload hash (<code>422</code> on mismatch):</strong> sort object keys before hashing (<code>SHA-256(method + path + canonicalJson)</code>) so <code>{&quot;amount&quot;:500000,&quot;bank&quot;:&quot;VCB&quot;}</code> and <code>{&quot;bank&quot;:&quot;VCB&quot;,&quot;amount&quot;:500000}</code> produce the same hash, while changing <code>500000</code> to <code>900000</code> under the same key immediately returns <code>422 IDEMPOTENCY_KEY_REUSED</code>.</li>
  <li><strong>Clearing account (<code>liability:payout_clearing</code>):</strong> never debit <code>asset:bank_operating</code> before the bank confirms! During Phase 1 you park the funds in <code>liability:payout_clearing</code>. When everything settles, <code>payout_clearing</code> drops back to <strong>0 VND</strong> — making any non-zero aged balance in <code>payout_clearing</code> an instant alert for stuck payouts!</li>
  <li><strong>Deterministic downstream key:</strong> derive <code>external_idempotency_key = &quot;payout:&quot; + payout.id</code> and persist it in Phase 1 with a <code>UNIQUE</code> constraint. On crash recovery at <code>LEDGER_RESERVED</code>, Phase 2 reads that exact persisted key from PostgreSQL — guaranteeing the bank sees the identical key on every retry.</li>
  <li><strong>Stale-lock lease takeover with fencing (<code>lock_token</code>):</strong> if Worker A crashes holding a lock, Worker B cannot wait forever; once <code>now - locked_at &gt;= LOCK_LEASE_SEC</code> (e.g., 30s), Worker B atomically steals the lease via <code>UPDATE idempotency_keys SET lock_token = $new, locked_at = now() WHERE scope_key = $k AND lock_token = $old</code>. And in Phase 1 and Phase 3, every <code>UPDATE</code> asserts <code>WHERE lock_token = $mine</code> and checks <code>rowCount === 1</code> (<code>changes === 1</code> in <code>node:sqlite</code>) — fencing out any zombie worker that wakes up from a long GC pause.</li>
  <li><strong>Permanent bank error = Reversal, NEVER <code>DELETE</code>:</strong> if the recipient account number does not exist (<code>BANK_ACCOUNT_INVALID</code>), Phase 3 posts an explicit compensating Reversal entry returning funds from <code>payout_clearing</code> to <code>user_wallet</code>, saves the <code>422</code> response at <code>recovery_point = FINISHED</code>, and replays that exact <code>422</code> on retries.</li>
</ol>

<div class="callout warn"><p><strong>Handling ambiguous Phase 2 failures (timeout / HTTP 5xx), bank key TTL, and optional <code>EXTERNAL_SENT</code>:</strong> What if the worker does <em>not</em> crash, but the bank returns a network timeout or HTTP <code>500/502/503/504</code>? <strong>Retry with exponential backoff + jitter using the exact same deterministic key <code>payout:&lt;id&gt;</code></strong> while keeping your lease fresh — and stay well within the <strong>bank&apos;s own idempotency key TTL</strong> (e.g., Stripe may prune keys after ~24 hours; local banks may expire keys even sooner, after which a retry is treated as a brand-new payout!). <strong>NEVER post a Reversal on a timeout or 5xx</strong> — only reverse funds when the bank returns a <em>definitive permanent rejection</em>. If ambiguity persists past your retry budget, stop retrying, move the payout to <code>MANUAL_REVIEW</code> (funds remain safely parked in <code>payout_clearing</code>), and resolve via <code>queryTransferByRef</code> or next-day reconciliation. <em>(Optional 4th recovery point: Demo 2 uses 3 states <code>STARTED → LEDGER_RESERVED → FINISHED</code>; some production systems add an optional <code>EXTERNAL_SENT</code> commit right before calling the bank so a background sweeper can tell &quot;never sent to bank yet&quot; from &quot;already sent, outcome unknown — must query/retry before ever canceling.&quot;)</em></p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — generating a fresh <code>randomUUID()</code> inside the retry loop or storing <code>idempotency_keys</code> in Redis with <code>allkeys-lru</code>.</strong> Both mistakes silently destroy idempotency under real load. If your worker calls <code>bankApi.transfer({ requestId: crypto.randomUUID(), amount })</code> inside a retry block, every timeout retry looks like a brand-new payout to the bank! Likewise, if <code>idempotency_keys</code> lives in a shared Redis configured with LRU eviction, a traffic spike on your feed cache evicts active payment keys right before a client retries — causing silent double charges.</p></div>

<p>Here is the production PostgreSQL schema for end-to-end idempotency and payouts (paired directly with the Lesson 8.1 double-entry tables). <em>(Note: this PostgreSQL DDL is illustrative and not executed directly in this lesson&apos;s sandbox because no PostgreSQL daemon runs here; the exact equivalent recovery-point, fencing, ledger, and reversal mechanics run live in Demo 2 on <code>node:sqlite</code> below.)</em></p>

<pre><code class="language-sql">-- Production PostgreSQL DDL (paired with Lesson 8.1 double-entry ledger tables)
-- Up to &lt;= 300k writes/day (~15 GiB for 30d), keep this table UNPARTITIONED so
-- PRIMARY KEY (scope_key) enforces true global uniqueness across all timestamps!
CREATE TABLE idempotency_keys (
  scope_key        TEXT        PRIMARY KEY, -- e.g. 'usr_cuong:POST:/v1/payouts:idem-01'
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  request_hash     CHAR(64)    NOT NULL,    -- SHA-256 of method + path + canonical JSON body
  recovery_point   TEXT        NOT NULL CHECK (
                     recovery_point IN ('STARTED','LEDGER_RESERVED','FINISHED')
                     -- Optional 4th state 'EXTERNAL_SENT' can be added if a sweeper needs to
                     -- distinguish 'not sent yet' vs 'bank call initiated, outcome unknown'
                   ),
  locked_at        TIMESTAMPTZ,
  lock_token       UUID,                    -- fencing token checked on every phase commit
  payout_id        TEXT,
  response_status  SMALLINT,
  response_body    JSONB,
  expires_at       TIMESTAMPTZ NOT NULL
);

-- Indexes for batched TTL cleanup and background stale-lock sweeper:
CREATE INDEX idx_idem_expires_at   ON idempotency_keys (expires_at);
CREATE INDEX idx_idem_active_locks ON idempotency_keys (locked_at)
  WHERE recovery_point &lt;&gt; 'FINISHED';

-- Safe batched cleanup job (run every few minutes so autovacuum reuses space smoothly):
DELETE FROM idempotency_keys
 WHERE ctid IN (
   SELECT ctid FROM idempotency_keys WHERE expires_at &lt; now() LIMIT 5000
 );

CREATE TABLE payouts (
  id                       TEXT        PRIMARY KEY,
  user_id                  TEXT        NOT NULL,
  idempotency_scope_key    TEXT        NOT NULL UNIQUE,
  external_idempotency_key TEXT        NOT NULL UNIQUE, -- deterministic: 'payout:' || id
  bank_account             TEXT        NOT NULL,
  amount_minor             BIGINT      NOT NULL CHECK (amount_minor &gt; 0),
  status                   TEXT        NOT NULL CHECK (status IN ('RESERVED','SUBMITTED','PAID','REVERSED')),
  bank_ref                 TEXT,
  failure_reason           TEXT,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Atomic stale-lock takeover (fencing against concurrent workers):
UPDATE idempotency_keys
   SET locked_at = now(), lock_token = $new_token
 WHERE scope_key = $scope_key
   AND recovery_point &lt;&gt; 'FINISHED'
   AND (locked_at IS NULL OR locked_at &lt;= now() - interval '30 seconds')
   AND (lock_token IS NOT DISTINCT FROM $observed_old_token)
RETURNING recovery_point, payout_id;</code></pre>

<div class="callout warn"><p><strong>Why NOT blindly put <code>PARTITION BY RANGE (created_at)</code> on <code>idempotency_keys</code>?</strong> PostgreSQL requires every <code>PRIMARY KEY</code> / <code>UNIQUE</code> index on a partitioned table to include the partition key (<code>created_at</code>). If you define <code>PRIMARY KEY (scope_key, created_at)</code>, PostgreSQL only enforces uniqueness per <code>(scope_key, created_at)</code> pair — so two retries with the <em>same</em> <code>scope_key</code> arriving 1 millisecond apart (or crossing midnight into a new partition) <strong>both succeed on <code>INSERT ... ON CONFLICT DO NOTHING</code></strong>, breaking atomic claiming and re-introducing double payouts! <strong>The clean trade-off:</strong> at ≤300k/day, keep <code>idempotency_keys</code> unpartitioned with <code>PRIMARY KEY (scope_key)</code> and prune via batched <code>DELETE</code>. If extreme volume (&gt;1M/day with large JSONB responses) later requires fast <code>ALTER TABLE ... DETACH PARTITION ... CONCURRENTLY</code> + <code>DROP TABLE</code> on old partitions, split into two tables: a thin, <strong>unpartitioned</strong> key/metadata table (<code>PRIMARY KEY (scope_key)</code>) that guarantees global uniqueness forever (reinforced by permanent business <code>UNIQUE</code> constraints on <code>payouts</code>), and a separate range-partitioned table storing only the heavy <code>response_body</code> payloads!</p></div>

<p>Now let us run <strong>Demo 2</strong> (<code>chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs</code>) on <code>node:sqlite</code>. Part 1 reproduces the exact <code>Exited (137)</code> crash after calling the bank on a naive HTTP middleware (watching the bank wire <strong>1,000,000 VND</strong> for a 500,000 VND payout!). Part 2 runs all <strong>7 real-world end-to-end scenarios</strong> — including crashing after Phase 1, crashing <em>after</em> the bank already wired the cash, stale lock takeover, and permanent bank rejection with double-entry reversal:</p>

<pre><code class="language-javascript">// chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs (excerpt)
// Phase 1 commits deterministic external_idempotency_key + ledger reserve BEFORE external HTTP!
const extKey = &#96;payout:&#36;{payoutId}&#96;; // NEVER randomUUID() inside retry loop
postBalancedLedger(&#96;tx_res_&#36;{payoutId}&#96;, &#96;ledger:reserve:&#36;{payoutId}&#96;, 'PAYOUT_RESERVE', payoutId, [
  { accountId: &#96;liability:user_wallet:&#36;{userId}&#96;, side: 'DEBIT', amount: amountMinor },
  { accountId: 'liability:payout_clearing', side: 'CREDIT', amount: amountMinor },
]);
const updPhase1 = db.prepare(
  &#96;UPDATE idempotency_keys SET recovery_point = 'LEDGER_RESERVED', payout_id = ?, locked_at_sec = ?
   WHERE scope_key = ? AND lock_token = ?&#96;
).run(payoutId, virtualNowSec, scopeKey, myLockToken);
if (updPhase1.changes !== 1) throw new Error('STALE_LOCK_LOST_IN_PHASE_1'); // fencing!</code></pre>

<div class="out">=== PHAN 1: BAN NGAY THO — CHI LUU RESPONSE HTTP, KHONG CO ATOMIC PHASES ===
  Lan 1 (idem-naive-01): PROCESS_CRASH_OOM_137_BEFORE_CACHE_WRITE (nhung ngan hang DA chuyen tien!)
  Lan 2 (client retry cung key): status=201, replayed=false, bankRef=BANK_NAIVE_2_4a2d1a
  HAU QUA: So lan goi ngan hang = 2 | Ngan hang chi thuc = 1,000,000 VND (LECH +500,000 VND!) | Vi con = 2,000,000 VND (tru 2 lan!)

=== PHAN 2: IDEMPOTENCY DAU-CUOI (ATOMIC PHASES + RECOVERY POINTS + SO CAI KEP) ===
Cau hinh: PAYOUT_AMOUNT_VND=500,000 VND, LOCK_LEASE_SEC=30s, Vi ban dau=3,000,000 VND

Ca 1 (Payout binh thuong idem-01):     HTTP 201 | status=PAID | bankRef=VTB_0001 | replayed=false
Ca 2 (Retry mat response idem-01):     HTTP 201 | status=PAID | bankRef=VTB_0001 | replayed=true
Ca 3 (Dung lai key khac so tien):      HTTP 422 | code=IDEMPOTENCY_KEY_REUSED
Ca 4 (Request song song khi dang chay): HTTP 409 | code=IDEMPOTENCY_IN_PROGRESS | retryAfter=25s
Ca 4b (Retry idem-02 sau lease het han): HTTP 201 | status=PAID | bankRef=VTB_0002
Ca 5a (Chet sau Phase 1 truoc Bank):   HTTP 500 | code=SIMULATED_CRASH_AFTER_PHASE_1_BEFORE_BANK
Ca 5b (Hoi phuc tu LEDGER_RESERVED):   HTTP 201 | status=PAID | bankRef=VTB_0003 | bankReplayed=false
Ca 6a (Chet SAU KHI Bank da tra!):     HTTP 500 | code=SIMULATED_CRASH_AFTER_BANK_PAID_BEFORE_DB_COMMIT | bankRef=VTB_0004
Ca 6b (Retry cung key dau-cuoi):       HTTP 201 | status=PAID | bankRef=VTB_0004 | bankReplayed=true
Ca 7 (Bank tu choi -&gt; Reversal):       HTTP 422 | status=REVERSED | error=BANK_ACCOUNT_INVALID | lan 2 replayed=true

=== KIEM TOAN BAT BIEN CUOI CUNG (PHAN 2) ===
  So luot goi API Ngan hang: 6 | So lan chi tien THUC TE: 4 (1 lan bankReplayed tu Ca 6b!)
  Ngan hang chi thuc:        2,000,000 VND | Ky vong (4 lenh thanh cong): 2,000,000 VND | Lech = 0 VND
  So du asset:bank_operating:          1,000,000 VND
  So du liability:user_wallet:cuong:   1,000,000 VND (con dung 2x 500,000 VND sau 4 lenh chi + 1 lenh dao)
  So du liability:payout_clearing:     0 VND (phai bang 0 khi moi lenh da chot!)
  Trial Balance: Total DEBIT = 8,000,000 | Total CREDIT = 8,000,000 | Drift = 0
  Su kien Transactional Outbox da ghi: 5 (4 payout.paid.v1 + 1 payout.reversed.v1)</div>

<p>Read <strong>Case 6a → 6b</strong> carefully — that is the exact moment real money gets saved: our server crashed <em>after</em> the bank already wired <code>500,000 VND</code> (<code>VTB_0004</code>) and <em>before</em> PostgreSQL committed Phase 3. When the retry arrived after the 30-second lease expired, our worker resumed from <code>LEDGER_RESERVED</code>, skipped Phase 1 (zero double deduction!), called the bank with the exact same deterministic key <code>payout:po_idem04</code>, received <code>bankReplayed=true</code> with the original <code>VTB_0004</code>, and finished cleanly! Out of 6 bank API calls, exactly <strong>4 real disbursements</strong> occurred (<code>2,000,000 VND</code>, <strong>0 VND discrepancy</strong>), <code>payout_clearing</code> returned cleanly to <strong>0 VND</strong>, and Trial Balance stayed locked at <code>8,000,000 = 8,000,000</code> (<code>Drift = 0</code>).</p>

<p><strong>One last subtle pitfall in Phase 3 — Outbox relay is at-least-once, so consumers MUST deduplicate:</strong> Writing <code>recovery_point = 'FINISHED'</code> and inserting into <code>outbox_events</code> inside the <em>same PostgreSQL <code>COMMIT</code></em> guarantees producer-side atomicity (both commit or both roll back). However, the background relay worker that reads <code>outbox_events</code> and pushes to Kafka/BullMQ can still crash right <em>after</em> publishing and <em>before</em> marking <code>published = true</code>, delivering the exact same <code>event_id</code> twice! Every downstream consumer (receipt emailer, accounting sync) must therefore record processed IDs in its own <code>processed_events</code> table before executing side effects <em>(illustrative PostgreSQL consumer pattern, not executed in sandbox)</em>:</p>

<pre><code class="language-sql">-- Consumer-side deduplication table (each downstream service keeps its own)
CREATE TABLE processed_events (
  event_id     TEXT        PRIMARY KEY,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Inside the consumer's local transaction for each incoming queue message:
-- Step 1: Try to claim the event_id atomically
INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING;
-- Step 2: Check result.rowCount === 1 (in pg) / result.changes === 1 (in node:sqlite)
-- If 0 -&gt; duplicate delivery from outbox relay: skip side effect and ACK the message!
-- If 1 -&gt; execute side effect (e.g., record receipt / update accounting view) and COMMIT.</code></pre>

<h3>4. Cross-service consistency: Dual Write, 2PC, Outbox, Saga — and how they map to Distributed Systems Ch8–9</h3>
<p>Zoom out from a single Node.js service to a multi-service architecture (for example, <strong>LabFlow AI</strong> where a <code>Billing Service</code> debits a wallet, a <code>Payout Worker</code> calls the bank, and a <code>Notification Service</code> sends receipts). Every engineer hits the exact same four distributed-systems patterns here — let us unpack each visually and concretely right on this page so you have zero knowledge gaps even before taking the Distributed Systems course:</p>
<ul>
  <li><strong>The Dual Write Problem:</strong> calling two independent systems sequentially without shared atomicity — e.g., <code>COMMIT</code> the payout in PostgreSQL, then call <code>kafka.send()</code> or <code>queue.add()</code>. If the process crashes in the gap between the two calls, the database says &quot;paid&quot; while the queue never hears about it (and reversing the order causes the mirror bug: receipt sent for a rolled-back DB write!):</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · DB Write</span><span class="lz-t">App → PostgreSQL</span><span class="lz-d">App updates <code>payouts.status = 'PAID'</code> and posts ledger debit; PostgreSQL returns <code>COMMIT OK</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Gap</span><span class="lz-t">💥 Crash (Exited 137)</span><span class="lz-d">Container dies 1 ms later, right before calling <code>queue.publish('payout.paid')</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Drift</span><span class="lz-t">Queue Never Notified</span><span class="lz-d">DB says &quot;paid&quot;, but notification and accounting services never receive the event — permanent silent inconsistency!</span></div>
</div>

<ul>
  <li><strong>Two-Phase Commit (2PC / XA):</strong> a coordinator asks every participant &quot;Prepare and lock rows?&quot; (Phase 1), waits for all YES votes, then sends &quot;Commit!&quot; (Phase 2). Think of it as freezing every participant&apos;s hands until everyone answers. <strong>Why payment teams avoid 2PC across services and banks:</strong> (1) external banks like VNPay/MoMo/Vietcombank never expose an XA <code>PREPARE</code> lock to your app, and (2) if the coordinator crashes after Phase 1, every participant stays <em>blocked holding row locks</em> until the coordinator recovers.</li>
  <li><strong>Transactional Outbox + Idempotent Consumer:</strong> eliminates Dual Write by inserting the event row into <code>outbox_events</code> inside the <strong>exact same PostgreSQL <code>COMMIT</code></strong> as your ledger mutation (we already saw the notification version in <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Transactional outbox</a> and applied it in Demo 2 Phase 3!). A relay worker publishes events <em>at-least-once</em>; every downstream consumer deduplicates via <code>processed_events (event_id)</code>:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 1 ACID TX</span><span class="lz-t">App → PostgreSQL</span><span class="lz-d">Write ledger + <code>payouts</code> + <code>INSERT INTO outbox_events (event_id, payload)</code> in the <strong>same <code>COMMIT</code></strong>. Either all persist or none do!</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · At-Least-Once</span><span class="lz-t">Relay Worker → Queue</span><span class="lz-d">Background relay polls unpublished rows (or reads WAL via CDC), publishes to Kafka/BullMQ, then marks <code>published = true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Dedup</span><span class="lz-t">Consumer → processed_events</span><span class="lz-d">Consumer runs <code>INSERT INTO processed_events (event_id) ON CONFLICT DO NOTHING</code> — achieving effectively-once delivery!</span></div>
</div>

<ul>
  <li><strong>Saga with Compensating Actions:</strong> a multi-step business workflow where each step commits its own local ACID transaction; if a later step fails permanently, you execute a <strong>compensating transaction</strong> to undo earlier steps semantically (never rolling back an already-committed DB transaction). Look back at Demo 2 Case 7: <em>Reserve wallet → Bank rejects permanently → Post Reversal entry</em> is a real 2-step financial Saga! You will build a full booking-hold Saga in <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Pattern</th>
      <th>Atomicity across DB + external/queue</th>
      <th>Works with external banks?</th>
      <th>Lock holding during I/O</th>
      <th>Failure handling &amp; best fit</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Naive Dual Write</strong></td>
      <td>Broken (crashes leave silent drift)</td>
      <td>No (double-pay or lost event)</td>
      <td>Low</td>
      <td>Never use for money movement.</td>
    </tr>
    <tr>
      <td><strong>Two-Phase Commit (2PC / XA)</strong></td>
      <td>Strong (within XA participants)</td>
      <td><strong>No</strong> (banks do not support XA)</td>
      <td><strong>High &amp; blocking</strong> (coordinator crash stalls locks)</td>
      <td>Avoid across microservices and external gateways.</td>
    </tr>
    <tr>
      <td><strong>Transactional Outbox + Idempotent Consumer</strong></td>
      <td>Atomic local DB + at-least-once relay → effectively-once</td>
      <td>Yes (worker passes deterministic key to bank)</td>
      <td>None across I/O (~5 ms local TX)</td>
      <td>Default production choice for receipts, ledger events, async payouts.</td>
    </tr>
    <tr>
      <td><strong>Atomic Phases / Saga + Compensation</strong></td>
      <td>Eventual consistency via committed recovery points + reversal</td>
      <td><strong>Yes</strong> (built specifically for external APIs)</td>
      <td>None across I/O (uses short lease + fencing token)</td>
      <td>Default choice for interactive payouts, refunds, and hold → pay → confirm.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Deep dive into distributed-systems theory (upcoming course):</strong> When you want the formal theory behind every pattern above — why dual writes fail, 2PC blocking proofs, fencing tokens against GC pauses, Saga anomalies, CDC vs polling relays, and end-to-end delivery semantics — you will study them in depth in <a href="/courses/distributed-systems">Distributed Systems</a> Chapters 7–9 (currently in authoring): <a href="/courses/distributed-systems/learn?lessonSlug=dist-7-2-fencing">7.2 Fencing tokens</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-1-dual-write">8.1 Dual-write problem</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">8.2 Two-phase commit &amp; blocking</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">8.3 Sagas from a distributed systems view</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">8.4 Why outbox, inbox &amp; CDC work</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-1-giao-nhan">9.1 End-to-end delivery semantics</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-2-idempotency-key">9.2 Cross-service idempotency keys</a>, and <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-3-dedup">9.3 Deduplication, ordering &amp; sequences</a>.</p></div>

<h3>5. Daily 3-Way Reconciliation: proving your ledger matches external cash every morning</h3>
<p>Suppose your double-entry ledger has <code>Drift = 0</code> and your idempotency keys passed every crash test. Can you still lose money silently? <strong>YES!</strong></p>
<p>A double-entry ledger only verifies <em>internal</em> arithmetic (what your code <em>believes</em> happened). It cannot see reality outside your VPS:</p>
<ul>
  <li>Both a webhook and your Active Poller failed to record a real 300,000 VND payment during a gateway outage — the bank has the customer&apos;s cash, yet your ledger has zero rows.</li>
  <li>A customer paid with an international Visa card, so the gateway deducted <strong>5,500 VND</strong> in fees instead of your assumed domestic <strong>3,000 VND</strong> — over 100,000 orders, your profit calculation drifts by 250,000,000 VND!</li>
  <li>A cardholder filed a bank <strong>chargeback</strong> (dispute reversal): real gateways (such as Stripe&apos;s <code>charge.dispute.created</code> or VNPay dispute alerts) normally emit a dispute webhook, but if that webhook was <strong>dropped, failed processing, or never integrated</strong> in our backend, the gateway still deducts 350,000 VND from your settlement payout while your ledger knows nothing about it!</li>
  <li>The gateway held back 50,000 VND as a <strong>rolling reserve</strong> (a small percentage of settlement cash temporarily withheld by the gateway/acquirer — e.g., for 30–90 days — as collateral against future chargebacks, then released on a rolling schedule) or bank wire fee, so the cash actually landing in your company bank account is lower than the gateway&apos;s own net settlement report!</li>
</ul>
<p>That is why every serious payment system runs <strong>Daily 3-Way Reconciliation</strong> — usually at 06:00–08:00 AM on <strong>T+1</strong> (where <code>T</code> is the transaction date, <strong>T+1 = the next business day</strong>, and <strong>T+2 = two business days later</strong>) once gateway CSV/SFTP reports past the daily <strong>cutoff</strong> (the gateway&apos;s daily closing timestamp, e.g., 23:55) and bank statements settle:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Ingest</span><span class="lz-t">3 Independent Truths</span><span class="lz-d">Pull (A) Internal Ledger entries for Day D + prior T+1 carry-over queue, (B) Gateway Settlement Report (<code>provider_ref</code>, gross, actual fee, net), and (C) Bank Statement credit lines.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 2-Sided Join</span><span class="lz-t">Ledger ↔ Gateway</span><span class="lz-d">Full outer join by <code>provider_ref</code>: detect duplicates in ledger, compare <code>gross_minor</code> &amp; <code>fee_minor</code>, apply cutoff timestamp rule (e.g., <code>23:55:00Z</code>) for T+1 timing diffs, and age-check carry-over rows ≥ 2 days.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Cash Proof</span><span class="lz-t">Gateway Net ↔ Bank</span><span class="lz-d">Verify <code>SUM(gateway_settlement.net_minor) === bank_statement.batch_credit_minor</code>. Any delta flags rolling reserves, wire fees, or delayed bank clearing.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Triage</span><span class="lz-t">Auto-Heal vs P1 Freeze</span><span class="lz-d">Park T+1 cutoff rows in carry-over; post explicit fee-adjustment entries for fee variances; feed verified missing collections through guarded settlement; page P1 + freeze wallet payouts on phantom ledger credits!</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Discrepancy category</th>
      <th>Severity</th>
      <th>What happened</th>
      <th>Production action</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>TIMING_DIFF_T1</code></td>
      <td><code>INFO</code></td>
      <td>Ledger posted at <code>23:57</code> after gateway&apos;s <code>23:55</code> cutoff; not in Day D report yet.</td>
      <td>Move to <code>pending_cutoff_carryover</code> queue; expect automatic match on Day D+1.</td>
    </tr>
    <tr>
      <td><code>STALE_UNSETTLED_T2</code></td>
      <td><code>P1_CRITICAL</code></td>
      <td>A carry-over item is still missing from gateway statements after <strong>2+ days</strong>.</td>
      <td>Escalate immediately to P1 + open bank/gateway support ticket (no longer a cutoff delay!).</td>
    </tr>
    <tr>
      <td><code>MISSING_IN_LEDGER</code></td>
      <td><code>WARN</code></td>
      <td>Gateway collected &amp; settled real cash, but webhook + poller missed it.</td>
      <td><strong>Guarded Auto-Heal:</strong> feed through Lesson 8.2 state machine + Lesson 8.1 ledger using idempotency key <code>recon:heal:&lt;ref&gt;</code>.</td>
    </tr>
    <tr>
      <td><code>MISSING_IN_STATEMENT</code></td>
      <td><code>P1_CRITICAL</code></td>
      <td>Ledger credited a user wallet <em>before</em> cutoff, yet gateway collected 0 VND (bug or forged callback!).</td>
      <td><strong>NEVER auto-delete!</strong> Fire P1 alert + auto-freeze wallet payout until engineer/finance investigates.</td>
    </tr>
    <tr>
      <td><code>FEE_VARIANCE</code></td>
      <td><code>WARN</code></td>
      <td>Gross matches 100%, but actual gateway fee differs (e.g., international card tier).</td>
      <td>Auto-post balanced <code>expense:gateway_fee_adjustment</code> entry so net cash matches bank to the exact VND.</td>
    </tr>
    <tr>
      <td><code>DUPLICATE_IN_LEDGER</code></td>
      <td><code>P1_CRITICAL</code></td>
      <td>Two ledger rows share the same <code>provider_ref</code> (e.g., legacy script bypassed unique constraint).</td>
      <td>Fire P1 alert + post compensating reversal entry + audit wallet withdrawals.</td>
    </tr>
    <tr>
      <td><code>UNRECORDED_CHARGEBACK</code></td>
      <td><code>P1_CRITICAL</code></td>
      <td>Gateway deducted a dispute in daily net payout, but our ledger missed it (dispute webhook was dropped or not yet integrated).</td>
      <td>Post <code>expense:chargeback_loss</code> / dispute receivable entry, freeze user account, notify support.</td>
    </tr>
    <tr>
      <td><code>BANK_SETTLEMENT_DELTA</code></td>
      <td><code>WARN</code></td>
      <td><code>SUM(gateway.net)</code> differs from cash actually received in <code>asset:bank_operating</code>.</td>
      <td>Check rolling reserve holdback, bank wire fee, or split payout batch; book explicit reserve asset entry.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — letting <code>TIMING_DIFF_T1</code> sit forever without T+2 aging, OR blindly auto-reversing <code>MISSING_IN_STATEMENT</code>.</strong> If your reconciliation script simply ignores every transaction after 23:55 without tracking it in a <code>pending_cutoff_carryover</code> table that escalates at T+2, a real settlement drop right before midnight will hide forever! Conversely, never auto-debit a user&apos;s wallet on <code>MISSING_IN_STATEMENT</code> without human verification — a corrupted or truncated gateway CSV file could accidentally wipe out thousands of valid customer balances at 6 AM.</p></div>

<div class="callout warn"><p><strong>Provider-specific settlement files (upcoming course):</strong> For concrete CSV/SFTP formats, settlement calendars, and VAT/fee reporting layouts of VNPay, MoMo, and Stripe, you will cover them step by step in <a href="/courses/online-payments/learn?lessonSlug=pay-6-2-doi-soat">Online Payments 6.2 — Daily reconciliation with gateway reports</a> and <a href="/courses/online-payments/learn?lessonSlug=pay-6-3-phi-thue">6.3 — Fees, net settlement, and payouts</a> (currently in authoring).</p></div>

<p>Let us run <strong>Demo 3</strong> (<code>chay/sysd-8-3-nhat-quan/03-doi-soat-ba-chieu-sao-ke.mjs</code>): Part 1 executes a full 3-way reconciliation across 9 realistic cases (catching every discrepancy class above plus a T+2 stale orphan and a 50,000 VND bank rolling reserve delta), and Part 2 benchmarks a real hash-join reconciliation across <strong>50,000 transactions</strong>:</p>

<pre><code class="language-javascript">// chay/sysd-8-3-nhat-quan/03-doi-soat-ba-chieu-sao-ke.mjs (excerpt)
// Layer 2b: Age-check T+1 carry-over queue so real missing cash never hides past T+2!
for (const c of db.prepare('SELECT * FROM pending_cutoff_carryover').all()) {
  if (!gwByRef.has(c.provider_ref) &amp;&amp; c.age_days &gt;= 2) {
    insEx.run(runDate, c.provider_ref, 'STALE_UNSETTLED_T2', 'P1_CRITICAL',
      'ESCALATE_P1_QUERY_BANK_SUPPORT', c.gross_minor,
      &#96;Da cho &#36;{c.age_days} ngay tu &#36;{c.first_seen_date} (&#36;{fmt(c.gross_minor)} VND) van chua quyet toan -&gt; khong con la lech T+1!&#96;);
  }
}
// Layer 3: Prove Gateway Net Sum matches actual Bank Account Statement credit
const bankDelta = bankStatementCreditMinor - gwNetSum;</code></pre>

<div class="out">=== PHAN 1: DOI SOAT 3 CHIEU HANG NGAY (NGAY 2026-12-06, CUTOFF CONG 23:55:00) ===
Phi cong ky vong mac dinh: 1.50% (150 bps)

Giao dich khop tuyet doi 100% (MATCHED): 2
Ngoai le phat hien va phan loai (8 muc):
  [INFO       ] GW_003           | TIMING_DIFF_T1         | action=CARRY_OVER_TO_T1_QUEUE
     -&gt; Ghi luc 2026-12-06T23:57:10Z (sau cutoff 2026-12-06T23:55:00Z) -&gt; cho doi soat ngay D+1
  [P1_CRITICAL] GW_005           | MISSING_IN_STATEMENT   | action=ALERT_P1_FREEZE_WALLET_PAYOUT
     -&gt; So cai cong 450,000 VND truoc cutoff nhung cong KHONG co giao dich
  [WARN       ] GW_006           | FEE_VARIANCE           | action=POST_FEE_ADJUSTMENT_ENTRY
     -&gt; Gross khop 200,000 VND; phi thuc=5,500 vs du kien=3,000 VND
  [P1_CRITICAL] GW_007           | DUPLICATE_IN_LEDGER    | action=ALERT_P1_AND_REVERSE_DUP
     -&gt; So cai co 2 dong (300,000 VND) cho cung ref (cong=150,000 VND)
  [WARN       ] GW_004           | MISSING_IN_LEDGER      | action=AUTO_HEAL_VIA_GUARDED_SETTLE
     -&gt; Cong da thu 300,000 VND (net 295,500) nhung mat webhook/poller
  [P1_CRITICAL] GW_008_CB        | UNRECORDED_CHARGEBACK  | action=POST_DISPUTE_ENTRY_AND_FREEZE
     -&gt; Cong tru chargeback -350,000 VND chua co trong so cai
  [P1_CRITICAL] GW_000_OLD       | STALE_UNSETTLED_T2     | action=ESCALATE_P1_QUERY_BANK_SUPPORT
     -&gt; Da cho 2 ngay tu 2026-12-04 (250,000 VND) van chua quyet toan -&gt; khong con la lech T+1!
  [WARN       ] BATCH_2026-12-06 | BANK_SETTLEMENT_DELTA  | action=VERIFY_ROLLING_RESERVE_OR_WIRE_FEE
     -&gt; Tong net bao cao cong=1,075,750 VND vs Ngan hang thuc nhan=1,025,750 VND (lech -50,000 VND)

Tong ket hang doi van hanh: P1_CRITICAL=4 | WARN=3 | INFO (T+1)=1
Doi chieu Lop 3 (Bank): Gateway Net=1,075,750 VND | Bank Thuc Nhan=1,025,750 VND | Chenh lech=-50,000 VND

=== PHAN 2: DO HIEU NANG DOI SOAT HASH-JOIN TREN 50,000 GIAO DICH ===
  Tao du lieu gia lap: 13.7 ms
  Thoi gian doi soat:  3.55 ms (14,070,635 dong/giay)
  Ket qua: MATCHED=49,976 | FEE_VARIANCE=12 | MISSING_IN_LEDGER=12 | MISSING_IN_STATEMENT=0
  Bo nho tien trinh:   heapUsed=15.4 MiB | rss=68.8 MiB</div>

<p><em>Measurement note:</em> Part 2 ran on the authoring machine (macOS arm64, Node v26.8.1 — single run; your machine will differ). Pure in-memory hash-join processed 50,000 rows in <strong>3.55 ms</strong> (~14.07M rows/s) using only <strong>15.4 MiB</strong> heap! In real production, wall-clock time is dominated by streaming CSV/S3 parsing and PostgreSQL reads/writes — which is why our conservative end-to-end budget in Demo 1 assumed <code>45,000 rows/s</code> (~6.7s for 300k rows), still well within a single nightly job on a modest VPS.</p>

<h3>6. Attacker&apos;s perspective, &quot;What if…?&quot; scenarios, and real-world industry lessons</h3>
<p>Idempotency and reconciliation are not only for accidental network hiccups — attackers actively probe them to extract free cash:</p>
<ol>
  <li><strong>Parallel double-withdrawal burst:</strong> an attacker fires 20 simultaneous <code>POST /v1/payouts</code> requests with the same balance (either omitting <code>Idempotency-Key</code> or racing identical keys across 2 app instances). <em>Defense:</em> make <code>Idempotency-Key</code> <strong>mandatory</strong> (<code>400</code> if missing) on every money-moving <code>POST</code>, claim keys atomically in PostgreSQL via <code>PRIMARY KEY / UNIQUE</code>, and enforce Lesson 8.1&apos;s <code>balance &gt;= 0</code> check inside the same Phase 1 transaction.</li>
  <li><strong>Key-reuse parameter smuggling:</strong> an attacker submits a valid 10,000 VND payout, then retries the same <code>Idempotency-Key</code> with <code>amount: 10,000,000</code> or a different destination bank account hoping to confuse a sloppy replay cache. <em>Defense:</em> hash the full canonical method + URL + body with SHA-256 and reject mismatches with <code>422 IDEMPOTENCY_KEY_REUSED</code>.</li>
  <li><strong>Cross-user idempotency key probing:</strong> if a client picks predictable keys like <code>payout-1001</code> and the server keys the table only by <code>idemKey</code> instead of <code>userId:endpoint:idemKey</code>, User B can send <code>Idempotency-Key: payout-1001</code> and read back User A&apos;s cached HTTP response (leaking User A&apos;s bank account and payout receipt!). <em>Defense:</em> always namespace keys by authenticated caller ID and endpoint.</li>
  <li><strong>Reconciliation blind-spot skimming:</strong> if finance sets a lazy rule like &quot;auto-ignore any variance under 10,000 VND&quot;, an insider or bug can skim 5,000 VND × 10,000 transactions = 50,000,000 VND completely silently. <em>Defense:</em> reconcile to <strong>exact 0 VND</strong> on principal/gross, book every 1 VND fee difference to an explicit adjustment account, and alert on cumulative daily micro-variances!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if a local bank API has NO <code>Idempotency-Key</code> header support?</div><div class="lz-nsub">Very common with older bank APIs! Persist your deterministic <code>merchant_ref = &quot;payout:&lt;id&gt;&quot;</code> in Phase 1 and pass it in the bank&apos;s unique transfer-reference field. On crash/timeout recovery at <code>LEDGER_RESERVED</code>, <strong>ALWAYS call <code>bank.queryTransferByRef(merchant_ref)</code> FIRST</strong> before ever re-submitting a transfer. If the bank query itself is ambiguous, escalate to <code>MANUAL_REVIEW</code> rather than blindly wiring money twice.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if Worker A didn&apos;t die — it just froze for 40 seconds (GC pause) while Worker B took over the 30-second lease?</div><div class="lz-nsub">Our fencing token (<code>WHERE scope_key = ? AND lock_token = ?</code> asserting <code>changes === 1</code> / <code>rowCount === 1</code>) blocks Zombie Worker A from corrupting <strong>our internal PostgreSQL database</strong> — its stale DB commit fails and rolls back cleanly. <strong>Crucial boundary:</strong> <code>lock_token</code> CANNOT fence the external bank (the bank never sees our internal token)! Preventing a duplicate bank transfer relies on a <em>second</em> defense at the bank: sending our deterministic <code>payout:&lt;id&gt;</code> key if the bank honors idempotency keys, or calling <code>queryTransferByRef</code> first when the bank API does not. Also beware <strong>bank key expiration windows</strong> (e.g., Stripe prunes keys after ~24 hours; some local banks expire keys sooner): if a delayed retry arrives after the bank&apos;s TTL, the bank treats it as a new transfer!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if the daily reconciliation job itself crashes halfway through auto-healing 30 missing transactions?</div><div class="lz-nsub">The reconciliation job MUST itself be idempotent! Every auto-heal entry uses deterministic ledger key <code>recon:heal:&lt;provider_ref&gt;</code>, and <code>recon_exceptions</code> carries a unique constraint on <code>(run_date, provider_ref, category)</code> so re-running the Day <code>2026-12-06</code> job three times creates zero duplicate ledger rows and zero duplicate ops tickets.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a client retries a payout 25 hours later after a 24-hour key TTL expired?</div><div class="lz-nsub">A short 24h key window fails if a partner retries after a weekend! For money movement, keep <code>idempotency_keys</code> for <strong>7–30 days</strong> in PostgreSQL (only $3.73/month at 300k/day!) AND add a permanent business-level unique constraint (e.g., <code>UNIQUE (withdrawal_request_id)</code> or <code>UNIQUE (instructor_id, billing_month)</code> on <code>payouts</code>) as your permanent safety net.</div></div></div>
</div>

<div class="callout warn"><p><strong>Verified industry lessons &amp; official sources:</strong> Stripe&apos;s official engineering blog (<em>Designing robust and predictable APIs with idempotency</em>, <code>stripe.com/blog/idempotency</code>) popularized the Atomic Phases + Recovery Points model stored inside the same ACID database as financial writes. In <em>Timeouts, retries, and backoff with jitter</em> (Marc Brooker, Amazon Builders&apos; Library, 2019), AWS explains why naive retries amplify outages into retry storms and recommends combining explicit timeouts, capped exponential backoff, jitter, and idempotent operations before enabling retries. Finally, the 2024 collapse of fintech middleware <strong>Synapse Financial Technologies</strong> (which filed Chapter 11 bankruptcy on <strong>April 22, 2024</strong>) starkly illustrates the stakes of cross-party reconciliation: according to U.S. Bankruptcy Court Chapter 11 Trustee filings, <strong>tens of millions of dollars did not reconcile between Synapse&apos;s records and its partner banks&apos; accounts</strong> (including <strong>Evolve Bank &amp; Trust</strong>), leaving end-users locked out of funds while both sides struggled to match balances. Separately in June 2024, the Federal Reserve Board issued a consent enforcement action against Evolve over fintech-partnership risk-management deficiencies (effective June 11, 2024; publicly announced June 14, 2024 — which the Fed noted was independent of the Synapse bankruptcy), and in <strong>September 2024</strong> the FDIC proposed its custodial deposit recordkeeping and reconciliation rule (<strong>RIN 3064-AG07</strong>).</p></div>

<h3>7. How companies do this in production</h3>
<p>Just like ledgers and payment state machines, consistency and reconciliation mature in clear operational stages:</p>

<table>
  <thead>
    <tr>
      <th>Stage</th>
      <th>Idempotency &amp; Reconciliation Stack</th>
      <th>What you gain</th>
      <th>Trade-off / when to upgrade</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · Startup / <code>cuongthai.com</code></strong></td>
      <td>PostgreSQL <code>idempotency_keys</code> (30d retention) + Atomic Phases in Express + nightly cron comparing PG ledger vs VNPay/Stripe CSV, posting summary to Telegram/Slack</td>
      <td>Zero extra infrastructure; ACID with Lesson 8.1 ledger; catches every mismatch within 24 hours.</td>
      <td>Nightly batch only (T+1 visibility); CSV format changes require quick adapter updates.</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · Mid-scale / <code>LabFlow 50 unis</code></strong></td>
      <td>Unpartitioned <code>idempotency_keys</code> (<code>PRIMARY KEY (scope_key)</code> + batched <code>DELETE</code> cleanup) + Transactional Outbox + BullMQ payout workers + stale-lock sweeper + 3-way reconciliation with <code>pending_cutoff_carryover</code>, guarded auto-heal, and P1 payout circuit breaker</td>
      <td>Handles 10k–300k/day cleanly with true global key uniqueness; eliminates 90% of false-alarm Ops tickets via T+1 carry-over + auto-heal; freezes compromised wallets automatically.</td>
      <td>Requires disciplined runbooks, on-call ownership for P1 reconciliation alerts, and idempotent backfill scripts (split into unpartitioned key table + range-partitioned payload table with <code>DETACH</code>/<code>DROP PARTITION</code> only past ~1M/day).</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · High-volume Fintech / PSP</strong></td>
      <td>Dedicated Reconciliation Platform ingesting SFTP / <strong>MT940</strong> (legacy SWIFT plain-text end-of-day bank statement format) / <strong>ISO 20022</strong> (modern XML international standard for structured financial messages and bank statements, e.g., <code>camt.053</code>, replacing MT940) feeds + multi-currency FX variance ledgers + near-real-time intra-day streaming reconciliation + immutable audit sign-off</td>
      <td>Catches cash breaks within 15–60 minutes instead of waiting until T+1 morning; ready for external financial &amp; regulatory audits (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Lesson 8.4</a>).</td>
      <td>High engineering &amp; compliance cost; overkill before daily volume or regulatory licensing demands it.</td>
    </tr>
  </tbody>
</table>

<ul>
  <li><strong>Design Doc, ADR, and safe rollout checklist:</strong> (1) Write an ADR documenting why <code>idempotency_keys</code> lives in PostgreSQL (ACID atomicity with the ledger + durability without LRU eviction first, plus much lower SSD storage cost than RAM for 30-day retention) and defining your exact retention SLA; (2) when rolling out mandatory <code>Idempotency-Key</code> on an existing endpoint, ship in 2 phases — warn/log missing keys for 2 weeks while updating mobile/web clients, then enforce HTTP <code>400</code>; (3) when launching automated reconciliation, run it in <strong>shadow / report-only mode</strong> for at least 14 days to calibrate cutoff times and fee tiers before turning on guarded auto-heal or automatic wallet freezes.</li>
  <li><strong>Mandatory on-call alerts:</strong> page immediately (P1) on <code>recon_p1_count &gt; 0</code> (any <code>MISSING_IN_STATEMENT</code>, <code>DUPLICATE_IN_LEDGER</code>, <code>UNRECORDED_CHARGEBACK</code>, or <code>STALE_UNSETTLED_T2</code>), on <code>payout_clearing_balance != 0</code> aged past 1 hour, on <code>stale_idempotency_locks &gt; threshold</code>, and on any missing daily bank statement file past 09:00 AM T+1 (a silent cron failure is worse than a loud mismatch!).</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Why isn&apos;t storing <code>Idempotency-Key</code> in Redis (or Express RAM) enough for a bank payout API?&quot;</strong>
    <br><em>Strong answer:</em> Three reasons, led by correctness: (1) Express RAM breaks as soon as you run 2 containers or restart during deploy; (2) Redis is not part of PostgreSQL&apos;s ACID transaction, so a crash between committing the ledger and writing Redis (or a Redis LRU eviction / failover) causes double payouts; and (3) as a bonus for 7–30 day payout retention, PostgreSQL SSD storage is an order of magnitude cheaper than managed Redis RAM under typical cloud pricing while committing atomically alongside the double-entry ledger.
    <br><em>Likely follow-up:</em> &quot;What HTTP codes should an idempotent endpoint return?&quot; → <code>201/200</code> replay with <code>Idempotent-Replayed: true</code> for identical retries, <code>422</code> when the same key is reused with a different request payload hash, <code>409</code> + <code>Retry-After</code> when the first request is still in flight, and <code>400</code> if a required key is missing.
    <br><em>Common mistake:</em> Saying &quot;just set a 5-minute TTL in Redis&quot; — ignoring both eviction/ACID gaps and retries arriving hours later.</li>
  <li><strong>[1–2 years] &quot;Your payout server crashes 1 millisecond AFTER the bank wires 500,000 VND and BEFORE PostgreSQL saves the response. How do you guarantee the retry doesn&apos;t pay twice?&quot;</strong>
    <br><em>Strong answer:</em> Split the payout into <strong>Atomic Phases with committed Recovery Points</strong>: Phase 1 commits <code>payouts</code> (with deterministic <code>external_idempotency_key = &quot;payout:&quot; + payout.id</code>), reserves funds in <code>liability:payout_clearing</code>, and updates <code>recovery_point = LEDGER_RESERVED</code> before closing the DB tx. Phase 2 calls the bank outside the DB tx using that exact deterministic key. When the retry takes over after the lock lease expires, it sees <code>LEDGER_RESERVED</code>, skips Phase 1, and sends the exact same <code>payout:&lt;id&gt;</code> key to the bank — the bank recognizes it and returns the original <code>bank_ref</code> without wiring a second time!
    <br><em>Likely follow-up:</em> &quot;What if the bank API does NOT support <code>Idempotency-Key</code>?&quot; → Pass the deterministic <code>merchant_ref</code> in the bank&apos;s transfer reference field, and on recovery from <code>LEDGER_RESERVED</code>, always call <code>queryTransferByRef(merchant_ref)</code> first before ever re-issuing a transfer; if still ambiguous, escalate to <code>MANUAL_REVIEW</code>.
    <br><em>Common mistake:</em> Wrapping the external bank HTTP call inside PostgreSQL <code>BEGIN ... COMMIT</code> — which violates Little&apos;s Law (exhausting the DB pool) and STILL cannot roll back an external bank wire if the commit fails!</li>
  <li><strong>[1–2 years → Mid] &quot;If we already have ACID PostgreSQL, a double-entry ledger, and end-to-end idempotency keys, why bother building daily bank reconciliation?&quot;</strong>
    <br><em>Strong answer:</em> A double-entry ledger only proves <em>internal</em> consistency (<code>SUM(DEBIT) == SUM(CREDIT)</code>). It cannot detect external reality gaps: a payment whose webhook and poller both failed, an unexpected international card fee tier, a chargeback whose dispute webhook was dropped or unintegrated, a bank rolling reserve holdback, or a bug that credited a wallet without real settlement. Daily 3-way reconciliation (Ledger ↔ Gateway Settlement ↔ Bank Statement) is the only mechanism that proves your virtual numbers match real cash in the bank.
    <br><em>Likely follow-up:</em> &quot;How do you stop a 23:57 payment from waking up the on-call engineer every night?&quot; → Classify post-cutoff ledger entries as <code>TIMING_DIFF_T1</code> and park them in a <code>pending_cutoff_carryover</code> table; they clear automatically on Day D+1, and only escalate to <code>P1_CRITICAL</code> (<code>STALE_UNSETTLED_T2</code>) if still unsettled after 2 days.
    <br><em>Common mistake:</em> Saying &quot;reconciliation is only for accountants&quot; — in real fintechs, reconciliation is a core production correctness circuit breaker!</li>
  <li><strong>[3+ years / Senior] &quot;Design end-to-end consistency and reconciliation for 300,000 daily payouts across 3 banks, handling GC-paused zombie workers and keeping Ops alerts manageable.&quot;</strong>
    <br><em>Strong answer:</em> Persist an unpartitioned <code>idempotency_keys</code> table (<code>PRIMARY KEY (scope_key)</code> + batched <code>DELETE</code> cleanup — never a naive range partition with composite PK that breaks global uniqueness; if payload size later demands partitioning, separate an unpartitioned key table from a partitioned response table using <code>DETACH</code>/<code>DROP PARTITION</code>) alongside <code>payouts</code>, double-entry reserve, and <code>outbox_events</code> in PostgreSQL (30-day retention ≈ 15 GiB). Guard Phase 1/3 transitions with lease timeout + fencing <code>lock_token</code> (<code>WHERE lock_token = $mine</code> checking <code>rowCount === 1</code>) so zombie workers after GC pauses roll back cleanly on our DB. Pass deterministic <code>payout:&lt;id&gt;</code> keys to banks that support idempotency (staying within bank key TTL) and use inquiry-first (<code>queryTransferByRef</code>) for banks that do not. Book permanent failures as compensating Reversals (never <code>DELETE</code>). Run an idempotent daily 3-way reconciliation job (~7s for 300k rows) that separates <code>TIMING_DIFF_T1</code> (with T+2 aging), auto-posts <code>FEE_VARIANCE</code>, runs guarded auto-heal for verified <code>MISSING_IN_LEDGER</code> (cutting Ops tickets by ~90%), and pages P1 + freezes payouts on <code>MISSING_IN_STATEMENT</code>, <code>DUPLICATE_IN_LEDGER</code>, or <code>UNRECORDED_CHARGEBACK</code>.
    <br><em>Likely follow-up:</em> &quot;How do you roll out reconciliation auto-heal safely?&quot; → Run shadow/read-only mode for 2+ weeks to verify zero false positives, make every heal write idempotent on <code>recon:heal:&lt;ref&gt;</code>, cap max auto-heal amount per run (circuit breaker), and keep human sign-off for all <code>MISSING_IN_STATEMENT</code> debits.
    <br><em>Common mistake:</em> Designing a single 2PC transaction across the ledger and banks, or ignoring T+2 aging and fencing tokens.</li>
</ol>

<h3>9. Run all 3 demos step by step on your machine</h3>
<p>All three demos use built-in Node.js modules (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:perf_hooks</code>) with zero external packages or open sockets (works out-of-the-box on Node 22.13+ / 23.4+ / 26.x; on Node 22.5–22.12, add <code>--experimental-sqlite</code>):</p>
<pre><code class="language-bash"># 1. Compare PostgreSQL vs Redis idempotency storage costs, recon ops triage, and double-payout exposure
node chay/sysd-8-3-nhat-quan/01-uoc-luong-idempotency-va-doi-soat.mjs

# 2. Reproduce naive OOM crash double-payout vs 7-case Atomic Phases + Recovery Points + Ledger Reversal
node chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs

# 3. Run 3-way daily reconciliation (9 cases including T+2 escalation &amp; bank reserve) + 50,000-row benchmark
node chay/sysd-8-3-nhat-quan/03-doi-soat-ba-chieu-sao-ke.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Stress-test retention costs and Ops triage at higher scale:</strong> re-run Demo 1 with 500,000 daily transactions, a <code>0.2%</code> exception rate, and a <code>0.5%</code> payout timeout rate:
    <code>MID_DAILY_TX=500000 EXCEPTION_RATE_PCT=0.2 TIMEOUT_RETRY_PCT=0.5 node chay/sysd-8-3-nhat-quan/01-uoc-luong-idempotency-va-doi-soat.mjs</code>. Compare 30-day PostgreSQL vs Redis costs, check how many of the 1,000 daily exceptions remain manual P1 after T+1 carry-over + auto-heal, and note the daily double-payout exposure!</li>
  <li><strong>Verify larger payouts and longer lock leases:</strong> re-run Demo 2 with 800,000 VND payouts and a 60-second lease:
    <code>PAYOUT_AMOUNT_VND=800000 LOCK_LEASE_SEC=60 node chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs</code>. Verify that naive mode double-pays <code>1,600,000 VND</code>, while production mode settles exactly <code>3,200,000 VND</code> across 4 successful payouts (<code>Lech = 0 VND</code>), returns <code>retryAfter=55s</code> in Case 4, leaves <code>payout_clearing = 0 VND</code>, and keeps Trial Balance exact at <code>12,800,000 = 12,800,000</code> (<code>Drift = 0</code>).</li>
  <li><strong>Scale the reconciliation benchmark to 200,000 rows &amp; 2.00% expected fee:</strong> re-run Demo 3 with:
    <code>BENCH_ROWS=200000 EXPECTED_FEE_BPS=200 node chay/sysd-8-3-nhat-quan/03-doi-soat-ba-chieu-sao-ke.mjs</code>. Inspect how Gateway Net shifts in Part 1 when expected fee changes from 1.50% to 2.00%, and measure wall-clock ms and <code>heapUsed</code> on your own machine for 200,000 rows!</li>
  <li><strong>Simulate a zombie worker losing its fencing token (mini coding exercise):</strong> copy <code>chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs</code> to a scratch file and add a Case 8 where a slow Worker A completes Phase 2 after Worker B already took over the lease and committed Phase 3 — verify that Worker A&apos;s <code>UPDATE ... WHERE lock_token = ?</code> returns <code>changes === 0</code> and rolls back with <code>STALE_LOCK_LOST_IN_PHASE_3</code> without corrupting the ledger!</li>
</ol>
<p><strong>Done when:</strong> Demo 1 shows 30-day PostgreSQL at <code>$6.22/month</code> vs Redis <code>$349.42/month</code> (56.2× under default unit-price assumptions), <code>100.0</code> manual P1/day out of <code>1,000.0</code> total exceptions, and <code>1,250,000,000 VND/day</code> double-payout exposure at 500k tx/day; Demo 2 settles <code>3,200,000 VND</code> with <code>Drift = 0</code> and <code>payout_clearing = 0 VND</code>; Demo 3 reconciles 200,000 rows cleanly (<code>MATCHED=199,901</code>, <code>FEE_VARIANCE=50</code>, <code>MISSING_IN_LEDGER=49</code>, Gateway Net <code>1,069,500 VND</code> in Part 1); and your scratch Case 8 rejects the zombie worker cleanly.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Effectively-Once Processing</span><span class="v">Achieving the exact business effect of &quot;once and only once&quot; over an unreliable network by combining at-least-once retries with end-to-end idempotency.</span></div>
  <div class="kv"><span class="k">Atomic Phases &amp; Recovery Points</span><span class="v">Splitting a multi-step money endpoint into short local ACID transactions (<code>STARTED → LEDGER_RESERVED → FINISHED</code>) so crash recovery resumes cleanly without re-executing earlier side effects.</span></div>
  <div class="kv"><span class="k">Deterministic Downstream Key</span><span class="v">An external bank/gateway idempotency key derived predictably from persisted state (e.g., <code>payout:&lt;id&gt;</code>) rather than generated randomly inside a retry loop.</span></div>
  <div class="kv"><span class="k">Lock Lease &amp; Fencing Token</span><span class="v">A time-bounded lock (<code>locked_at</code>) allowing crash takeover after TTL, paired with a unique <code>lock_token</code> verified on every DB commit to block slow zombie workers.</span></div>
  <div class="kv"><span class="k">Clearing Account (<code>payout_clearing</code>)</span><span class="v">An intermediate liability account holding reserved funds between Phase 1 and Phase 3; any aged non-zero balance signals a stuck payout.</span></div>
  <div class="kv"><span class="k">3-Way Reconciliation</span><span class="v">Daily cross-check comparing Internal Ledger ↔ Gateway Settlement Report ↔ Bank Account Statement to prove book balances match real cash.</span></div>
  <div class="kv"><span class="k">Cutoff Window &amp; T+1 Carry-Over</span><span class="v">Transactions posted right after a gateway&apos;s daily cutoff (e.g., 23:55) settle on Day D+1; parked in a carry-over queue that escalates to P1 if still missing at T+2.</span></div>
  <div class="kv"><span class="k">Dual Write vs Outbox &amp; Saga</span><span class="v">Dual writes fail unsafely across DB + queue/bank; Outbox commits events atomically with the DB, and Sagas handle permanent downstream failures via compensating reversals.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>True &quot;exactly-once delivery&quot; over a network does not exist; money systems achieve <strong>effectively-once movement</strong> by combining at-least-once retries, end-to-end idempotency, ACID ledgers, and daily reconciliation.</li>
  <li>Store payment <code>idempotency_keys</code> in <strong>PostgreSQL</strong> (not Redis) first and foremost for <strong>ACID atomicity with your ledger</strong> and durability without cache eviction — with significantly lower SSD storage cost than RAM as a bonus for 7–30 day retention. Keep <code>idempotency_keys</code> unpartitioned with <code>PRIMARY KEY (scope_key)</code> up to ~300k/day (never a composite PK on a range-partitioned table that breaks global uniqueness), and pair it with permanent business <code>UNIQUE</code> constraints because external keys (e.g., Stripe&apos;s ~24h window) eventually expire.</li>
  <li>HTTP-only idempotency middleware still double-pays if your container crashes (<code>Exited 137</code>) after calling the bank and before saving the response; fix it with <strong>Atomic Phases &amp; Recovery Points</strong>, a clearing account, a <strong>deterministic downstream key</strong> (<code>payout:&lt;id&gt;</code>), fencing <code>lock_token</code> leases, and compensating Reversals on permanent rejection.</li>
  <li>Avoid 2PC across external banks and microservices; use <strong>Transactional Outbox + Idempotent Consumers</strong> and <strong>Sagas with Compensation</strong> (formal theory in upcoming <a href="/courses/distributed-systems">Distributed Systems</a> Ch8–9).</li>
  <li>Run an idempotent <strong>Daily 3-Way Reconciliation</strong> engine (Ledger ↔ Gateway Settlement ↔ Bank Statement): auto-park post-cutoff <code>TIMING_DIFF_T1</code> (with mandatory T+2 P1 escalation), book <code>FEE_VARIANCE</code> adjustments, run guarded auto-heal on verified <code>MISSING_IN_LEDGER</code>, and page P1 + freeze payouts on <code>MISSING_IN_STATEMENT</code>, <code>DUPLICATE_IN_LEDGER</code>, or <code>UNRECORDED_CHARGEBACK</code>.</li>
  <li>Next up: lock down immutable audit trails, daily velocity limits, and pre-approval fraud scoring in <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Lesson 8.4 — Audit trails, limits, and fraud hooks</a>, and later apply Saga hold → pay → confirm to ticket/lab booking in <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Lesson 9.4</a>.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">The canonical production blueprint for Atomic Phases, Recovery Points, ACID key storage, and deterministic retries in payment systems.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library (see: Timeouts, retries, and backoff with jitter)</span><span class="lc-sub">AWS engineering library featuring Marc Brooker&apos;s guide on explicit timeouts, capped exponential backoff, jitter against retry storms, and making operations idempotent before retrying.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Docs — Explicit Locking &amp; Concurrency Control</span><span class="lc-sub">Reference for conditional updates, row-level locks, and fencing stale workers safely inside PostgreSQL transactions.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:sqlite, node:crypto &amp; node:perf_hooks)</span><span class="lc-sub">Reference for the built-in SQLite, SHA-256 hashing, and performance benchmarking modules used in all three demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3 · Case study: thanh toán và ví</span>
<h2>Chuyển tiền đúng một lần không tự có: idempotency đầu-cuối và đối soát sao kê hằng ngày</h2>
<p class="lead">Ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>, bạn đã dựng sổ cái bút toán kép để tiền nằm trong CSDL luôn cân bằng không lệch một đồng. Ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>, bạn đã dựng máy trạng thái thanh toán bất đồng bộ để webhook và redirect không bao giờ cộng tiền hai lần. Giờ là bài kiểm tra độ tin cậy khắc nghiệt nhất của kỹ thuật tài chính: <strong>chuyện gì xảy ra khi container Node.js của bạn chết sập đúng 1 mili-giây SAU KHI ngân hàng đã chuyển 500.000 VND ra ngoài và 1 mili-giây TRƯỚC KHI CSDL kịp lưu kết quả — hoặc khi cổng thanh toán âm thầm thu phí cao hơn dự kiến hay đánh rơi webhook?</strong> Học xong bài này, bạn thiết kế được khoá idempotency đầu-cuối theo <strong>Pha nguyên tử &amp; Điểm khôi phục (Atomic Phases &amp; Recovery Points)</strong>, truyền khoá định danh ổn định sang ngân hàng, biết nối với lý thuyết hệ phân tán (Outbox/Saga/2PC), và dựng hoàn chỉnh <strong>bộ máy đối soát 3 chiều hằng ngày</strong> chứng minh sổ sách khớp từng đồng tiền thật ngoài ngân hàng.</p>

<h3>1. Vì sao &quot;giao đúng một lần&quot; qua mạng là chuyện bất khả thi — và tiền đạt được hiệu ứng đúng-một-lần bằng cách nào</h3>
<p>Hãy liên tưởng tới hai thói quen đời thường mà mọi quầy giao dịch ngân hàng và tiệm tạp hoá thật đều làm, bất kể mạng chập chờn hay nhân viên đổi ca:</p>
<ul>
  <li><strong>Mã phiếu chuyển tiền viết sẵn (End-to-End Idempotency Key — khoá luỹ đẳng đầu-cuối):</strong> khi bạn nộp phiếu chuyển tiền đánh số <code>#V-2026-083</code> ở quầy và màn hình giao dịch viên chớp tắt, bạn đưa lại <em>đúng tờ phiếu <code>#V-2026-083</code> đó</em> — tuyệt đối KHÔNG viết phiếu mới. Giao dịch viên tra sổ theo số <code>#V-2026-083</code>: nếu lệnh đã đi rồi thì in lại biên lai cũ, không chuyển thêm một đồng nào.</li>
  <li><strong>Kiểm két cuối ngày (Daily Reconciliation — đối soát hằng ngày):</strong> dù cả ngày thu ngân cẩn thận tới đâu, hết giờ đóng cửa quản lý vẫn đếm tiền mặt trong két, đối chiếu với tổng phiếu máy POS và đối chiếu cả hai với sao kê ngân hàng. Bất kỳ phiếu nào ghi thiếu, phí thẻ lệch, hay trả thừa tiền đều bị phát hiện trong vòng 24 giờ thay vì âm thầm tích tụ hàng tháng trời.</li>
</ul>
<p>Trên một đường mạng không tin cậy (TCP, Wi-Fi, 4G, container khởi động lại), <strong>&quot;giao đúng một lần&quot; (exactly-once delivery) trên đường truyền là bất khả thi về mặt toán học</strong>: bên gửi không bao giờ phân biệt được giữa &quot;gói tin chưa tới được ngân hàng&quot; với &quot;ngân hàng đã chuyển tiền rồi nhưng gói trả lời bị rớt trên đường về&quot;. Trong hệ thống production thật, thứ kỹ sư gọi là <em>chuyển tiền đúng một lần</em> thực chất là <strong>xử lý có hiệu ứng đúng một lần (effectively-once processing)</strong>, ghép từ hai mảnh: <strong>giao ít nhất một lần (at-least-once delivery)</strong> (thử lại an toàn có chờ giãn cách và rắc nhiễu) cộng với <strong>thực thi luỹ đẳng đầu-cuối (end-to-end idempotent execution)</strong>, và chốt đáy bằng <strong>đối soát 3 chiều hằng ngày</strong> để bắt mọi sai lệch lọt qua xử lý thời gian thực.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 — Idempotency key cho POST</a> và <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">12.4 — Hai instance, một sự thật</a>: header <code>Idempotency-Key</code> do client sinh theo từng ý định, băm dấu vân tay request SHA-256 (trả <code>422</code> khi dùng lại khoá cho nội dung khác), trả <code>409</code> khi lượt đầu đang chạy, và đưa khoá ra bảng PostgreSQL dùng chung ghi trước khi trả HTTP response. Bài này KHÔNG nhắc lại middleware HTTP cơ bản đó; ta đi sâu hẳn vào <strong>chuyển tiền đầu-cuối</strong>: sống sót khi server chết giữa CSDL và ngân hàng bằng <strong>Pha nguyên tử &amp; Điểm khôi phục (Atomic Phases &amp; Recovery Points)</strong>, khoá định danh ổn định truyền xuống ngân hàng, chống worker &quot;xác sống&quot; bằng fencing token, bút toán đảo bù trừ, đánh đổi nhất quán xuyên dịch vụ và <strong>bộ máy đối soát 3 chiều hằng ngày</strong>.</p></div>

<div class="note-ct"><strong>Tình huống thật trên <code>cuongthai.com</code>:</strong> Chết tiến trình giữa chừng không phải kịch bản sách giáo khoa. Ngày <strong>06/07/2026</strong>, hai quy trình deploy đua nhau đã làm container backend trên <code>cuongthai.com</code> bị hệ điều hành giết <code>Exited (137)</code> (hết RAM / SIGKILL); ngày <strong>19–20/08/2026</strong>, nhiều phiên phát hành app desktop bấm chồng khiến một phiên bản bị dựng hai lượt đè lên nhau vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng. Nếu đúng cú giết <code>Exited (137)</code> đó rơi vào worker chi tiền (payout) ngay sau khi gọi API ngân hàng xong và trước khi kịp cập nhật PostgreSQL, một middleware idempotency chỉ lưu HTTP response sẽ chưa có gì để phát lại — và lần thử lại của client sẽ chuyển tiền trả giảng viên (hoặc hoàn phí lab trên LabFlow) <strong>hai lần</strong>!</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Đường mạng &amp; Thử lại</span><span class="lz-v">Mạng rớt gói và container có thể sập bất cứ lúc nào. Client và worker chạy nền thử lại các lỗi mơ hồ theo chế độ <strong>at-least-once</strong> (ít nhất một lần) kèm timeout, backoff tăng dần theo hàm mũ và jitter (rắc nhiễu thời gian).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Idempotency đầu-cuối</span><span class="lz-v">Mọi lệnh dịch chuyển tiền đi qua các <strong>Điểm khôi phục (Recovery Points)</strong> đã commit trong PostgreSQL (<code>STARTED → LEDGER_RESERVED → FINISHED</code>), gửi <strong>khoá hạ nguồn xác định (deterministic downstream key)</strong> dạng <code>payout:&lt;id&gt;</code> sang ngân hàng và bảo vệ giao dịch DB nội bộ khỏi worker cũ bằng <code>lock_token</code> (fencing).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Sổ cái ACID &amp; Outbox</span><span class="lz-v">Tiền không bao giờ rời ví nếu chưa ghi bút toán kép tạm giữ cân bằng (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>); ngân hàng từ chối vĩnh viễn thì ghi <strong>Bút toán đảo (Reversal)</strong> (tuyệt đối không <code>DELETE</code>); sự kiện gửi biên lai/thông báo ghi vào <code>outbox_events</code> trong cùng một <code>COMMIT</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Đối soát 3 chiều</span><span class="lz-v">Mỗi sáng <strong>T+1</strong> (ngày làm việc kế tiếp sau ngày giao dịch T), bộ máy chạy lô đối chiếu chéo <strong>Sổ cái nội bộ ↔ Báo cáo quyết toán cổng thanh toán ↔ Sao kê tài khoản ngân hàng</strong> để bắt sạch mất webhook, lệch phí, chargeback chưa ghi sổ, ghi trùng và lệnh treo quá <strong>T+2</strong> (sau hai ngày làm việc).</span></div>
</div>

<h3>2. Con số trước: kho Idempotency trên PostgreSQL hay Redis, tải đối soát hằng ngày và rủi ro chi trùng</h3>
<p>Trước khi viết bảng SQL, hãy để con số chốt thẳng hai cuộc tranh luận kinh điển khi thiết kế hệ thống: <em>&quot;Khoá idempotency thanh toán nên lưu ở Redis hay PostgreSQL?&quot;</em> và <em>&quot;Một đội vận hành nhỏ có tự đối soát bằng mắt 300.000 giao dịch mỗi ngày được không?&quot;</em></p>
<p>Chạy chương trình ước lượng (<code>chay/sysd-8-3-nhat-quan/01-uoc-luong-idempotency-va-doi-soat.mjs</code>) cho bốn quy mô — <code>cuongthai.com</code> (200 lệnh ghi tiền/ngày), <strong>LabFlow AI 50 trường đại học</strong> (10.000/ngày), ví/fintech tầm trung (300.000/ngày) và cổng thanh toán lớn (1.000.000/ngày):</p>

<pre><code class="language-javascript">// chay/sysd-8-3-nhat-quan/01-uoc-luong-idempotency-va-doi-soat.mjs (cong thuc chinh)
const pgBytesPerRow = (IDEM_ROW_BYTES + IDEM_INDEX_BYTES) * PG_BLOAT_MULT;       // ~1,781 B/khoa
const redisBytesPerRow = IDEM_ROW_BYTES * REDIS_OVERHEAD_MULT;                   // ~1,668 B/khoa

// Phan B: Phan loai ngoai le Ops — khong co T+1 carry-over va auto-heal thi doi van hanh ngap lut!
const totalExceptions = (s.daily * EXCEPTION_RATE_PCT) / 100;                    // mac dinh 0.05%
const timingDiff = totalExceptions * (TIMING_DIFF_SHARE_PCT / 100);              // 65% lech gio chot T+1
const autoHeal = totalExceptions * (AUTO_HEAL_SHARE_PCT / 100);                  // 25% mat webhook tu cuu
const manualP1 = Math.max(0, totalExceptions - timingDiff - autoHeal);           // 10% P1 that su

// Phan C: So tien phoi nhiem chi trung khi timeout retry thieu idempotency dau-cuoi
const exposedVndDay = ((s.daily * TIMEOUT_RETRY_PCT) / 100) * AVG_PAYOUT_VND;</code></pre>

<div class="out">=== UOC LUONG KHO IDEMPOTENCY KEY, DOI SOAT HANG NGAY &amp; RUI RO CHI TRUNG ===
Gia dinh kho Idempotency: row=1150B, index=220B, PG_bloat=1.3x, Redis_overhead=1.45x
Gia dinh don gia: Managed PG SSD=$0.25/GiB-thang | Managed Redis RAM=$15/GiB-thang
Gia dinh doi soat: stmt_row=280B, toc do join=45,000 dong/s, ti le lech=0.05% (T+1: 65%, auto-heal: 25%)

--- PHAN A: DUNG LUONG &amp; CHI PHI LUU IDEMPOTENCY_KEYS (POSTGRESQL vs REDIS) ---
Moi khoa: PG ~1781 bytes (dong + index + bloat) | Redis ~1668 bytes (gia tri + RAM overhead)

[cuongthai.com (1 VPS 6 GB)] — 200 giao dich ghi tien/ngay
  PG giu 1 ngay (24h):  0.3 MiB (0.000 GiB) -&gt; $0.00/thang
  PG giu 7 ngay:        2.4 MiB (0.002 GiB) -&gt; $0.00/thang
  PG giu 30 ngay:       0.01 GiB -&gt; $0.00/thang (ACID cung so cai!)
  Redis giu 30 ngay:    0.01 GiB RAM -&gt; $0.14/thang (dat hon 56.2x, KHONG ACID voi so cai)

[LabFlow AI (50 truong)] — 10,000 giao dich ghi tien/ngay
  PG giu 1 ngay (24h):  17.0 MiB (0.017 GiB) -&gt; $0.00/thang
  PG giu 7 ngay:        118.9 MiB (0.116 GiB) -&gt; $0.03/thang
  PG giu 30 ngay:       0.50 GiB -&gt; $0.12/thang (ACID cung so cai!)
  Redis giu 30 ngay:    0.47 GiB RAM -&gt; $6.99/thang (dat hon 56.2x, KHONG ACID voi so cai)

[Vi / Fintech tam trung] — 300,000 giao dich ghi tien/ngay
  PG giu 1 ngay (24h):  509.5 MiB (0.498 GiB) -&gt; $0.12/thang
  PG giu 7 ngay:        3566.8 MiB (3.483 GiB) -&gt; $0.87/thang
  PG giu 30 ngay:       14.93 GiB -&gt; $3.73/thang (ACID cung so cai!)
  Redis giu 30 ngay:    13.98 GiB RAM -&gt; $209.65/thang (dat hon 56.2x, KHONG ACID voi so cai)

[Cong thanh toan lon] — 1,000,000 giao dich ghi tien/ngay
  PG giu 1 ngay (24h):  1698.5 MiB (1.659 GiB) -&gt; $0.41/thang
  PG giu 7 ngay:        11889.5 MiB (11.611 GiB) -&gt; $2.90/thang
  PG giu 30 ngay:       49.76 GiB -&gt; $12.44/thang (ACID cung so cai!)
  Redis giu 30 ngay:    46.59 GiB RAM -&gt; $698.84/thang (dat hon 56.2x, KHONG ACID voi so cai)

--- PHAN B: TAI DOI SOAT HANG NGAY &amp; KHOI LUONG XU LY NGOAI LE (OPS WORKLOAD) ---

[cuongthai.com (1 VPS 6 GB)] — 200 dong/ngay
  File sao ke: 0.05 MiB/ngay | RAM hash-join gon: ~0.0 MiB | Thoi gian chay uoc tinh: ~0.00 s
  Tong lech (0.05%): ~0.1 ca/ngay -&gt; T+1 cho ngay sau: 0.1 | Auto-heal: 0.0 | Phai dieu tra tay (P1): 0.0 ca/ngay

[LabFlow AI (50 truong)] — 10,000 dong/ngay
  File sao ke: 2.67 MiB/ngay | RAM hash-join gon: ~1.5 MiB | Thoi gian chay uoc tinh: ~0.22 s
  Tong lech (0.05%): ~5.0 ca/ngay -&gt; T+1 cho ngay sau: 3.3 | Auto-heal: 1.3 | Phai dieu tra tay (P1): 0.5 ca/ngay

[Vi / Fintech tam trung] — 300,000 dong/ngay
  File sao ke: 80.11 MiB/ngay | RAM hash-join gon: ~45.8 MiB | Thoi gian chay uoc tinh: ~6.67 s
  Tong lech (0.05%): ~150.0 ca/ngay -&gt; T+1 cho ngay sau: 97.5 | Auto-heal: 37.5 | Phai dieu tra tay (P1): 15.0 ca/ngay

[Cong thanh toan lon] — 1,000,000 dong/ngay
  File sao ke: 267.03 MiB/ngay | RAM hash-join gon: ~152.6 MiB | Thoi gian chay uoc tinh: ~22.22 s
  Tong lech (0.05%): ~500.0 ca/ngay -&gt; T+1 cho ngay sau: 325.0 | Auto-heal: 125.0 | Phai dieu tra tay (P1): 50.0 ca/ngay

--- PHAN C: RUI RO MAT TIEN KHI RETRY THIEU IDEMPOTENCY DAU-CUOI ---
Gia dinh: 0.2% luot chi tien (payout) dinh timeout mo ho; gia tri TB 500,000 VND/luot
  cuongthai.com (1 VPS 6 GB)   | ~    0.4 ca mo ho/ngay | Phoi nhiem chi trung:         200,000 VND/ngay (6,000,000 VND/thang)
  LabFlow AI (50 truong)       | ~   20.0 ca mo ho/ngay | Phoi nhiem chi trung:      10,000,000 VND/ngay (300,000,000 VND/thang)
  Vi / Fintech tam trung       | ~  600.0 ca mo ho/ngay | Phoi nhiem chi trung:     300,000,000 VND/ngay (9,000,000,000 VND/thang)
  Cong thanh toan lon          | ~ 2000.0 ca mo ho/ngay | Phoi nhiem chi trung:   1,000,000,000 VND/ngay (30,000,000,000 VND/thang)</div>

<div class="callout warn"><p><strong>Ghi chú giả định &amp; môi trường đo:</strong> Output trên chạy thật trên máy soạn (macOS arm64, Node v26.8.1). Mọi con số đầu vào — kích thước dòng <code>1.150 B</code> + index <code>220 B</code>, hệ số phình PostgreSQL <code>1,3×</code>, overhead Redis RAM <code>1,45×</code>, đơn giá Managed PG SSD <code>$0,25/GiB-tháng</code> vs Managed Redis RAM <code>$15/GiB-tháng</code>, tốc độ đối soát đầu-cuối dè dặt <code>45.000 dòng/s</code> (đã tính đọc CSV/CSDL), tỉ lệ lệch <code>0,05%</code> và tỉ lệ timeout chi tiền <code>0,2%</code> — đều là giả định ước lượng công khai mà bạn tự đổi được qua biến môi trường ở bước Thực hành 1.</p></div>

<p>Bốn quyết định kiến trúc rút thẳng từ bảng số trên:</p>
<ol>
  <li><strong>Lưu <code>idempotency_keys</code> thanh toán trong PostgreSQL, KHÔNG lưu ở Redis — đặt ACID lên trước, chi phí là điểm cộng:</strong> lý do <em>quan trọng nhất</em> là tính đúng đắn giao dịch: Redis KHÔNG nằm chung giao dịch ACID với sổ cái PostgreSQL, lại có thể đẩy khoá (eviction) khi cạn RAM hoặc mất ghi mới khi chuyển đổi dự phòng — biến một cú chớp Redis thành chi tiền hai lần. Đặt <code>idempotency_keys</code> trong PostgreSQL giúp trạng thái khoá và bút toán sổ cái commit nguyên tử cùng nhau. Tiền lưu trữ là lợi ích phụ đáng giá: với bộ đơn giá giả định của bài (<code>$0,25/GiB-tháng</code> SSD vs <code>$15/GiB-tháng</code> RAM), giữ 300.000 khoá/ngày trong 30 ngày tốn <strong>14,93 GiB ($3,73/tháng)</strong> trên PostgreSQL so với <strong>$209,65/tháng</strong> trên Redis (tỉ lệ <code>56,2×</code> — lưu ý tỉ lệ này đến trực tiếp từ giả định đơn giá; đổi nhà cung cấp hay gói dịch vụ thì tỉ lệ đổi, dù SSD vẫn rẻ hơn RAM nhiều lần). Ở quy mô ≤300k/ngày, hãy giữ <code>idempotency_keys</code> là một bảng <strong>không phân vùng</strong> với <code>PRIMARY KEY (scope_key)</code> và dọn khoá hết hạn bằng job <code>DELETE</code> theo lô (nếu sản lượng lớn hơn nhiều cần tách bảng payload phân vùng để dọn bằng <code>DETACH</code>/<code>DROP PARTITION</code> thì bảng khoá duy nhất vẫn phải tách riêng và không phân vùng — xem chi tiết ở Mục 3).</li>
  <li><strong>Chọn thời gian giữ khoá (retention) khớp chu kỳ thử lại — và bọc thêm <code>UNIQUE</code> nghiệp vụ vĩnh viễn:</strong> 24 giờ (<code>0,50 GiB</code> ở 300k/ngày) chỉ hợp với nút bấm thử lại tức thời — ngay cả Stripe cũng chỉ giữ khoá idempotency khoảng <strong>24 giờ</strong>, sau đó khoá có thể bị xoá tự động và lần gửi lại cùng khoá sẽ bị coi là request mới. Vì vậy với lệnh chi tiền, hãy giữ bảng <code>idempotency_keys</code> <strong>7–30 ngày</strong> trên PostgreSQL (bọc trọn sự cố ngân hàng cuối tuần và các đợt thử lại nhiều ngày) <em>đồng thời</em> đặt ràng buộc <code>UNIQUE</code> ở tầng nghiệp vụ (như <code>UNIQUE (withdrawal_request_id)</code> hoặc <code>UNIQUE (instructor_id, billing_month)</code> trên <code>payouts</code>) làm lưới chặn vĩnh viễn.</li>
  <li><strong>Đối soát rất nhẹ về CPU/RAM, nhưng đội vận hành (Ops) sẽ chết ngợp nếu thiếu tự động phân loại:</strong> ngay cả <strong>1.000.000 dòng/ngày</strong> cũng chỉ là tệp sao kê <code>267 MiB</code> và bảng băm đối chiếu <code>~153 MiB RAM</code> (~22 giây ở tốc độ 45k dòng/s). Nút thắt thật sự là <em>sức người</em>: ở 300k dòng/ngày với tỉ lệ lệch nhỏ <code>0,05%</code> (~150 ca/ngày), tự động tách lệch mốc giờ chốt (<strong>cutoff</strong> — thời điểm chốt sổ trong ngày của cổng, vd 23:55, giao dịch sau mốc này lên báo cáo ngày làm việc kế tiếp T+1, khoảng ~97,5 ca/ngày) và tự chữa (auto-heal) các ca mất webhook đã kiểm chứng (~37,5 ca/ngày) giúp <strong>giảm 90% số ca P1 phải điều tra tay</strong> (chỉ còn ~15 ca/ngày)!</li>
  <li><strong>Bỏ qua idempotency đầu-cuối là tự đốt tiền:</strong> chỉ với <code>0,2%</code> lượt chi tiền dính timeout mơ hồ và giá trị trung bình 500.000 VND, LabFlow 50 trường phơi nhiễm <strong>10.000.000 VND/ngày (300 triệu/tháng)</strong> còn ví tầm trung phơi nhiễm tới <strong>300.000.000 VND/ngày</strong> nguy cơ chi trùng!</li>
</ol>

<h3>3. Idempotency key đầu-cuối: Pha nguyên tử (Atomic Phases), Điểm khôi phục (Recovery Points) và Khoá hạ nguồn xác định</h3>
<p>Vì sao một middleware idempotency HTTP thông thường (lưu <code>status + body</code> ngay trước <code>res.json()</code>) vẫn thất bại thảm hại khi chuyển tiền? Bởi việc chi tiền ra ngân hàng — ví dụ thanh toán hoa hồng giảng viên trên <code>cuongthai.com</code> hay hoàn tiền cọc thiết bị trong <strong>LabFlow</strong> — vắt qua <strong>hai miền hỏng hóc độc lập</strong> không thể gói chung một giao dịch CSDL: sổ cái PostgreSQL của bạn và API HTTP bên ngoài của ngân hàng.</p>
<p>Nhớ lại Định luật Little ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>: bạn <em>tuyệt đối không được</em> mở <code>BEGIN ... COMMIT</code> PostgreSQL rồi chờ API ngân hàng 1–12 giây, nếu không pool kết nối CSDL sẽ cạn sạch. Do đó, lệnh chi tiền buộc phải chia làm 3 bước: (1) tạm giữ/trừ tiền trong sổ cái, (2) gọi API ngân hàng, (3) tất toán sổ cái và lưu HTTP response. Nếu container Node bị giết (<code>Exited 137</code>) đúng lúc Bước 2 đã xong mà Bước 3 chưa commit, middleware ngây thơ sẽ thấy chưa có response nào được lưu — và chạy lại cả Bước 1 lẫn Bước 2 <em>lần thứ hai</em>!</p>
<p>Giải pháp chuẩn công nghiệp — được đội ngũ Stripe công bố trong bài kỹ thuật kinh điển <em>Designing robust and predictable APIs with idempotency</em> — là tách thao tác thành các <strong>Pha nguyên tử (Atomic Phases)</strong> ngăn cách bởi các <strong>Điểm khôi phục (Recovery Points)</strong> đã commit trong PostgreSQL, kết hợp với <strong>khoá hạ nguồn xác định (deterministic downstream key)</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pha 0 · Giành quyền</span><span class="lz-t">Insert / Lease / Fence</span><span class="lz-d"><code>INSERT ... ON CONFLICT (scope_key) DO NOTHING</code> tạo dòng <code>STARTED</code> kèm <code>locked_at</code> và <code>lock_token</code> ngẫu nhiên. Khác dấu vân tay SHA-256 → <code>422</code>; khoá còn hạn → <code>409</code>; khoá quá hạn (tiến trình cũ chết) → chiếm lại có điều kiện <code>WHERE lock_token = $old</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Pha 1 · ACID TX 1</span><span class="lz-t">LEDGER_RESERVED</span><span class="lz-d">Tạo dòng <code>payouts</code> với khoá xác định <code>external_idempotency_key = &quot;payout:&quot; + payout_id</code>, chuyển tiền <code>user_wallet → payout_clearing</code>, nâng <code>recovery_point = LEDGER_RESERVED</code> (kiểm <code>lock_token</code>), rồi <code>COMMIT</code> nhanh (~5 ms).</span></div>
  <div class="lz-step"><span class="lz-k">Pha 2 · Bên ngoài</span><span class="lz-t">Gọi Ngân hàng (Không giữ DB TX)</span><span class="lz-d">Không giữ khoá DB nào, gọi API chi tiền kèm <code>Idempotency-Key: payout:&lt;id&gt;</code>. Nếu server sập ngay đây rồi lần sau thử lại, đúng khoá đó được gửi lại sang ngân hàng nên ngân hàng trả về <code>bank_ref</code> cũ mà không chi tiền lần hai!</span></div>
  <div class="lz-step"><span class="lz-k">Pha 3 · ACID TX 2</span><span class="lz-t">FINISHED + Outbox</span><span class="lz-d">Ngân hàng chi xong: hạch toán <code>payout_clearing → bank_operating</code> + ghi <code>outbox_events</code>. Ngân hàng từ chối vĩnh viễn: ghi <strong>Bút toán đảo (Reversal)</strong> trả tiền về <code>user_wallet</code>. Lưu HTTP response + <code>recovery_point = FINISHED</code> (kiểm <code>lock_token</code>) rồi <code>COMMIT</code>.</span></div>
</div>

<p><strong>Giải thích nhanh ba khái niệm SQL cho người mới đọc lần đầu:</strong></p>
<ul>
  <li><strong><code>INSERT ... ON CONFLICT (scope_key) DO NOTHING</code>:</strong> bảo PostgreSQL chèn dòng khoá nếu chưa có, còn nếu một worker khác vừa chèn đúng <code>scope_key</code> đó trước ta 1 micro-giây thì KHÔNG ném lỗi sập chương trình mà chỉ chèn <em>0 dòng</em>. Chỉ duy nhất worker nào nhận số dòng bị ảnh hưởng bằng <code>1</code> mới giành được quyền chạy!</li>
  <li><strong>Tên thuộc tính đếm dòng giữa hai thư viện (<code>rowCount</code> vs <code>changes</code>):</strong> ở driver PostgreSQL <code>node-postgres</code> (<code>pg</code>), lệnh <code>INSERT</code>/<code>UPDATE</code> trả số dòng bị tác động qua <code>result.rowCount</code>; còn ở <code>node:sqlite</code> tích hợp của Node (dùng trong Demo 2 bên dưới), đúng con số đó lại mang tên <code>result.changes</code>. Vì vậy <code>updPhase1.changes === 1</code> trong Demo 2 hoàn toàn tương đương <code>updPhase1.rowCount === 1</code> trên PostgreSQL.</li>
  <li><strong>Lease (hạn thuê khoá) + Fencing Token (thẻ hàng rào <code>lock_token</code>):</strong> <em>lease</em> giúp worker dự phòng tiếp quản nếu worker đầu chết sau 30 giây; <em>fencing token</em> chặn đứng worker đầu nếu nó không chết mà chỉ bị treo GC 40 giây rồi bất ngờ tỉnh dậy! Xem dòng thời gian hai worker A và B dưới đây:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0s · Worker A</span><span class="lz-t">Giành Lease (T1)</span><span class="lz-d">Worker A chèn <code>scope_key</code> kèm <code>lock_token = T1</code> (hạn lease 30 giây), commit Pha 1 (<code>LEDGER_RESERVED</code>) và bắt đầu Pha 2.</span></div>
  <div class="lz-step"><span class="lz-k">t = 5s–45s · Treo</span><span class="lz-t">Worker A đứng GC 40 giây</span><span class="lz-d">Worker A đứng hình 40 giây ngay trước lúc commit Pha 3. Nhìn từ phía CSDL, sau 30 giây Worker A trông hệt như đã chết.</span></div>
  <div class="lz-step"><span class="lz-k">t = 31s · Worker B</span><span class="lz-t">Chiếm Lease (T2)</span><span class="lz-d">Lần thử lại rơi vào Worker B. Lease đã quá hạn (<code>31s &gt;= 30s</code>) nên B chạy nguyên tử <code>UPDATE ... SET lock_token = T2 WHERE scope_key = $k AND lock_token = T1</code> (<code>rowCount === 1</code>), gọi ngân hàng bằng <code>payout:&lt;id&gt;</code> và chốt Pha 3 (<code>FINISHED</code>).</span></div>
  <div class="lz-step"><span class="lz-k">t = 45s · Xác sống A</span><span class="lz-t">Bị hàng rào chặn (0 dòng!)</span><span class="lz-d">Worker A tỉnh dậy, cố chạy Pha 3 với <code>WHERE scope_key = $k AND lock_token = T1</code>. Vì dòng đã đổi sang <code>T2</code> (hoặc <code>NULL</code> sau khi <code>FINISHED</code>), DB trả <code>rowCount === 0</code> (<code>changes === 0</code>) → Worker A phát hiện mất quyền và rollback sạch!</span></div>
</div>

<p>Để ý năm chi tiết kỹ thuật tinh tế biến bản mẫu mong manh thành đường ống chuyển tiền không thể vỡ:</p>
<ol>
  <li><strong>Băm payload chuẩn tắc (canonical hash, trả <code>422</code> khi lệch):</strong> sắp xếp thứ tự key JSON trước khi băm (<code>SHA-256(method + path + canonicalJson)</code>) để <code>{&quot;amount&quot;:500000,&quot;bank&quot;:&quot;VCB&quot;}</code> và <code>{&quot;bank&quot;:&quot;VCB&quot;,&quot;amount&quot;:500000}</code> khớp nhau, còn ai đổi <code>500000</code> thành <code>900000</code> trên cùng khoá sẽ ăn ngay <code>422 IDEMPOTENCY_KEY_REUSED</code>.</li>
  <li><strong>Tài khoản trung gian tạm giữ (<code>liability:payout_clearing</code>):</strong> không bao giờ trừ thẳng <code>asset:bank_operating</code> trước khi ngân hàng xác nhận! Pha 1 đậu tiền vào <code>liability:payout_clearing</code>. Khi mọi lệnh đã xong, số dư <code>payout_clearing</code> luôn quay về đúng <strong>0 VND</strong> — bất kỳ đồng nào nằm quá hạn ở tài khoản này đều là chuông báo động có lệnh chi bị kẹt!</li>
  <li><strong>Khoá hạ nguồn xác định (deterministic downstream key):</strong> sinh <code>external_idempotency_key = &quot;payout:&quot; + payout.id</code> và lưu cứng ở Pha 1 với ràng buộc <code>UNIQUE</code>. Khi khôi phục sau sự cố từ điểm <code>LEDGER_RESERVED</code>, Pha 2 đọc lại đúng khoá đã lưu từ PostgreSQL — bảo đảm mọi lần thử lại đều mang cùng một định danh tới ngân hàng.</li>
  <li><strong>Chiếm lại khoá quá hạn có hàng rào (stale-lock lease takeover + fencing <code>lock_token</code>):</strong> nếu Worker A chết khi đang giữ khoá, Worker B không thể đợi mãi; quá hạn <code>LOCK_LEASE_SEC</code> (vd 30 giây), Worker B chiếm khoá nguyên tử bằng <code>UPDATE idempotency_keys SET lock_token = $new, locked_at = now() WHERE scope_key = $k AND lock_token = $old</code>. Đồng thời ở Pha 1 và Pha 3, mỗi lệnh <code>UPDATE</code> đều kèm <code>WHERE lock_token = $mine</code> và kiểm <code>rowCount === 1</code> (tương ứng <code>changes === 1</code> bên <code>node:sqlite</code>) — chặn sạch mọi worker &quot;xác sống&quot; tỉnh dậy sau GC pause dài.</li>
  <li><strong>Lỗi ngân hàng vĩnh viễn = Bút toán đảo (Reversal), TUYỆT ĐỐI KHÔNG <code>DELETE</code>:</strong> nếu số tài khoản đích không tồn tại (<code>BANK_ACCOUNT_INVALID</code>), Pha 3 ghi thêm một bút toán đảo cân bằng hoàn tiền từ <code>payout_clearing</code> về <code>user_wallet</code>, lưu mã <code>422</code> tại <code>recovery_point = FINISHED</code> và phát lại đúng mã <code>422</code> đó ở mọi lần thử lại sau.</li>
</ol>

<div class="callout warn"><p><strong>Xử lý lỗi mơ hồ ở Pha 2 (timeout / HTTP 5xx), TTL khoá phía ngân hàng và trạng thái tuỳ chọn <code>EXTERNAL_SENT</code>:</strong> Nếu tiến trình KHÔNG chết mà ngân hàng trả timeout mạng hoặc lỗi <code>500/502/503/504</code> thì sao? Hãy <strong>thử lại có backoff + jitter với ĐÚNG khoá xác định <code>payout:&lt;id&gt;</code></strong> trong phạm vi hạn lease đang giữ (gia hạn lease nếu cần) — và chú ý phải nằm gọn trong <strong>cửa sổ TTL khoá của chính ngân hàng</strong> (vd Stripe có thể xoá khoá sau ~24 giờ; ngân hàng nội địa có thể ngắn hơn, quá hạn đó ngân hàng sẽ coi lần gửi lại là giao dịch mới!). <strong>TUYỆT ĐỐI KHÔNG đảo bút toán khi gặp timeout hay 5xx</strong> — chỉ ghi bút toán đảo khi ngân hàng trả <em>từ chối rõ ràng vĩnh viễn</em>. Nếu trạng thái mơ hồ kéo dài vượt số lần thử lại, dừng retry, đưa lệnh sang <code>MANUAL_REVIEW</code> (tiền vẫn nằm an toàn ở <code>payout_clearing</code>) rồi tra cứu bằng <code>queryTransferByRef</code> hoặc đợi đối soát sáng hôm sau. <em>(Trạng thái tuỳ chọn thứ 4: Demo 2 dùng 3 điểm khôi phục <code>STARTED → LEDGER_RESERVED → FINISHED</code>; một số hệ thống lớn thêm trạng thái tuỳ chọn <code>EXTERNAL_SENT</code> commit ngay trước khi gọi ngân hàng để sweeper phân biệt &quot;chưa gửi sang ngân hàng&quot; với &quot;đã gửi, chưa rõ kết quả — bắt buộc tra cứu/thử lại cùng khoá chứ không được tự huỷ&quot;.)</em></p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — sinh mới <code>randomUUID()</code> ngay trong vòng lặp retry hoặc lưu <code>idempotency_keys</code> trong Redis bật <code>allkeys-lru</code>.</strong> Cả hai lỗi đều âm thầm phá nát tính luỹ đẳng khi lên tải thật. Nếu worker gọi <code>bankApi.transfer({ requestId: crypto.randomUUID(), amount })</code> trong khối thử lại, mỗi lần timeout thử lại biến thành một lệnh chi hoàn toàn mới trong mắt ngân hàng! Tương tự, nếu <code>idempotency_keys</code> dùng chung Redis với cache bài viết bật chính sách đẩy LRU, một đợt tăng lưu lượng feed sẽ đẩy mất khoá thanh toán ngay trước khi client kịp thử lại — gây trừ tiền/chi tiền hai lần không dấu vết.</p></div>

<p>Dưới đây là schema PostgreSQL chuẩn production cho bảng khoá idempotency đầu-cuối và bảng lệnh chi (nối trực tiếp vào các bảng sổ cái Bài 8.1). <em>(Đoạn SQL PostgreSQL này chỉ để minh hoạ cấu trúc production — không chạy trực tiếp trong bài vì môi trường soạn không bật PostgreSQL daemon; hành vi tương đương với đầy đủ điểm khôi phục, fencing token, sổ cái kép và bút toán đảo đã được chạy kiểm chứng thật ở Demo 2 trên <code>node:sqlite</code> ngay bên dưới.)</em></p>

<pre><code class="language-sql">-- Schema PostgreSQL chuẩn production (nối thẳng sổ cái bút toán kép Bài 8.1)
-- Ở mức &lt;= 300k/ngày (~15 GiB cho 30 ngày), GIỮ BẢNG KHÔNG PHÂN VÙNG để
-- PRIMARY KEY (scope_key) bảo đảm tính duy nhất toàn cục qua mọi mốc thời gian!
CREATE TABLE idempotency_keys (
  scope_key        TEXT        PRIMARY KEY, -- vd: 'usr_cuong:POST:/v1/payouts:idem-01'
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  request_hash     CHAR(64)    NOT NULL,    -- SHA-256 của method + path + canonical JSON body
  recovery_point   TEXT        NOT NULL CHECK (
                     recovery_point IN ('STARTED','LEDGER_RESERVED','FINISHED')
                     -- Có thể thêm trạng thái tuỳ chọn 'EXTERNAL_SENT' nếu sweeper cần
                     -- phân biệt rõ 'chưa gọi ngân hàng' vs 'đã gọi, chưa biết kết quả'
                   ),
  locked_at        TIMESTAMPTZ,
  lock_token       UUID,                    -- fencing token kiểm ở mỗi pha commit
  payout_id        TEXT,
  response_status  SMALLINT,
  response_body    JSONB,
  expires_at       TIMESTAMPTZ NOT NULL
);

-- Index cho job dọn khoá theo lô và sweeper quét khoá bị treo:
CREATE INDEX idx_idem_expires_at   ON idempotency_keys (expires_at);
CREATE INDEX idx_idem_active_locks ON idempotency_keys (locked_at)
  WHERE recovery_point &lt;&gt; 'FINISHED';

-- Job dọn khoá hết hạn theo lô nhỏ (chạy định kỳ mỗi vài phút để autovacuum thu hồi đều):
DELETE FROM idempotency_keys
 WHERE ctid IN (
   SELECT ctid FROM idempotency_keys WHERE expires_at &lt; now() LIMIT 5000
 );

CREATE TABLE payouts (
  id                       TEXT        PRIMARY KEY,
  user_id                  TEXT        NOT NULL,
  idempotency_scope_key    TEXT        NOT NULL UNIQUE,
  external_idempotency_key TEXT        NOT NULL UNIQUE, -- xác định từ id: 'payout:' || id
  bank_account             TEXT        NOT NULL,
  amount_minor             BIGINT      NOT NULL CHECK (amount_minor &gt; 0),
  status                   TEXT        NOT NULL CHECK (status IN ('RESERVED','SUBMITTED','PAID','REVERSED')),
  bank_ref                 TEXT,
  failure_reason           TEXT,
  created_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Chiếm lại khoá quá hạn nguyên tử (fencing chống 2 worker cùng cướp):
UPDATE idempotency_keys
   SET locked_at = now(), lock_token = $new_token
 WHERE scope_key = $scope_key
   AND recovery_point &lt;&gt; 'FINISHED'
   AND (locked_at IS NULL OR locked_at &lt;= now() - interval '30 seconds')
   AND (lock_token IS NOT DISTINCT FROM $observed_old_token)
RETURNING recovery_point, payout_id;</code></pre>

<div class="callout warn"><p><strong>Vì sao TUYỆT ĐỐI KHÔNG gắn <code>PARTITION BY RANGE (created_at)</code> trực tiếp lên bảng <code>idempotency_keys</code>?</strong> PostgreSQL bắt buộc mọi <code>PRIMARY KEY</code> / <code>UNIQUE</code> trên bảng phân vùng phải chứa cột phân vùng (<code>created_at</code>). Nếu bạn viết <code>PRIMARY KEY (scope_key, created_at)</code>, PostgreSQL chỉ ép duy nhất theo cặp <code>(scope_key, created_at)</code> — nghĩa là hai request mang <em>cùng</em> <code>scope_key</code> nhưng lệch nhau 1 mili-giây (hoặc vắt qua ranh giới hai phân vùng) <strong>đều chèn lọt qua <code>INSERT ... ON CONFLICT DO NOTHING</code></strong>, làm bước giành quyền mất tác dụng và gây đúng lỗi chi trùng mà ta đang chống! <strong>Đánh đổi chuẩn production:</strong> ở mức ≤300k/ngày, bỏ phân vùng, dùng <code>PRIMARY KEY (scope_key)</code> và dọn bằng job <code>DELETE</code> theo lô. Nếu sau này quy mô rất lớn (&gt;1 triệu/ngày kèm <code>response_body</code> nặng) thật sự cần dọn nhanh các phân vùng cũ bằng <code>ALTER TABLE ... DETACH PARTITION ... CONCURRENTLY</code> + <code>DROP TABLE</code> phân vùng vừa tách, hãy <strong>tách làm hai bảng</strong>: bảng khoá/metadata <code>idempotency_keys</code> thật gọn, <strong>không phân vùng</strong> với <code>PRIMARY KEY (scope_key)</code> để giữ uniqueness toàn cục (kết hợp ràng buộc <code>UNIQUE</code> nghiệp vụ vĩnh viễn trên <code>payouts</code>), và một bảng <code>idempotency_responses</code> phân vùng riêng chỉ chứa <code>response_body</code> nặng!</p></div>

<p>Giờ chạy <strong>Demo 2</strong> (<code>chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs</code>) trên <code>node:sqlite</code>. Phần 1 tái hiện đúng cú chết <code>Exited (137)</code> ngay sau khi ngân hàng đã chuyển tiền ở bản middleware HTTP ngây thơ (nhìn tận mắt ngân hàng chi <strong>1.000.000 VND</strong> cho lệnh 500.000 VND!). Phần 2 chạy đủ <strong>7 kịch bản thực chiến đầu-cuối</strong> — gồm chết sau Pha 1, chết <em>sau khi</em> ngân hàng đã chuyển tiền thật, chiếm lại khoá quá hạn, và ngân hàng từ chối vĩnh viễn tạo bút toán đảo:</p>

<pre><code class="language-javascript">// chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs (trich doan)
// Pha 1 commit khoa ha nguon xac dinh + tam giu so cai TRUOC KHI goi HTTP ra ngan hang!
const extKey = &#96;payout:&#36;{payoutId}&#96;; // TUYET DOI KHONG randomUUID() trong vong lap retry
postBalancedLedger(&#96;tx_res_&#36;{payoutId}&#96;, &#96;ledger:reserve:&#36;{payoutId}&#96;, 'PAYOUT_RESERVE', payoutId, [
  { accountId: &#96;liability:user_wallet:&#36;{userId}&#96;, side: 'DEBIT', amount: amountMinor },
  { accountId: 'liability:payout_clearing', side: 'CREDIT', amount: amountMinor },
]);
const updPhase1 = db.prepare(
  &#96;UPDATE idempotency_keys SET recovery_point = 'LEDGER_RESERVED', payout_id = ?, locked_at_sec = ?
   WHERE scope_key = ? AND lock_token = ?&#96;
).run(payoutId, virtualNowSec, scopeKey, myLockToken);
if (updPhase1.changes !== 1) throw new Error('STALE_LOCK_LOST_IN_PHASE_1'); // fencing!</code></pre>

<div class="out">=== PHAN 1: BAN NGAY THO — CHI LUU RESPONSE HTTP, KHONG CO ATOMIC PHASES ===
  Lan 1 (idem-naive-01): PROCESS_CRASH_OOM_137_BEFORE_CACHE_WRITE (nhung ngan hang DA chuyen tien!)
  Lan 2 (client retry cung key): status=201, replayed=false, bankRef=BANK_NAIVE_2_4a2d1a
  HAU QUA: So lan goi ngan hang = 2 | Ngan hang chi thuc = 1,000,000 VND (LECH +500,000 VND!) | Vi con = 2,000,000 VND (tru 2 lan!)

=== PHAN 2: IDEMPOTENCY DAU-CUOI (ATOMIC PHASES + RECOVERY POINTS + SO CAI KEP) ===
Cau hinh: PAYOUT_AMOUNT_VND=500,000 VND, LOCK_LEASE_SEC=30s, Vi ban dau=3,000,000 VND

Ca 1 (Payout binh thuong idem-01):     HTTP 201 | status=PAID | bankRef=VTB_0001 | replayed=false
Ca 2 (Retry mat response idem-01):     HTTP 201 | status=PAID | bankRef=VTB_0001 | replayed=true
Ca 3 (Dung lai key khac so tien):      HTTP 422 | code=IDEMPOTENCY_KEY_REUSED
Ca 4 (Request song song khi dang chay): HTTP 409 | code=IDEMPOTENCY_IN_PROGRESS | retryAfter=25s
Ca 4b (Retry idem-02 sau lease het han): HTTP 201 | status=PAID | bankRef=VTB_0002
Ca 5a (Chet sau Phase 1 truoc Bank):   HTTP 500 | code=SIMULATED_CRASH_AFTER_PHASE_1_BEFORE_BANK
Ca 5b (Hoi phuc tu LEDGER_RESERVED):   HTTP 201 | status=PAID | bankRef=VTB_0003 | bankReplayed=false
Ca 6a (Chet SAU KHI Bank da tra!):     HTTP 500 | code=SIMULATED_CRASH_AFTER_BANK_PAID_BEFORE_DB_COMMIT | bankRef=VTB_0004
Ca 6b (Retry cung key dau-cuoi):       HTTP 201 | status=PAID | bankRef=VTB_0004 | bankReplayed=true
Ca 7 (Bank tu choi -&gt; Reversal):       HTTP 422 | status=REVERSED | error=BANK_ACCOUNT_INVALID | lan 2 replayed=true

=== KIEM TOAN BAT BIEN CUOI CUNG (PHAN 2) ===
  So luot goi API Ngan hang: 6 | So lan chi tien THUC TE: 4 (1 lan bankReplayed tu Ca 6b!)
  Ngan hang chi thuc:        2,000,000 VND | Ky vong (4 lenh thanh cong): 2,000,000 VND | Lech = 0 VND
  So du asset:bank_operating:          1,000,000 VND
  So du liability:user_wallet:cuong:   1,000,000 VND (con dung 2x 500,000 VND sau 4 lenh chi + 1 lenh dao)
  So du liability:payout_clearing:     0 VND (phai bang 0 khi moi lenh da chot!)
  Trial Balance: Total DEBIT = 8,000,000 | Total CREDIT = 8,000,000 | Drift = 0
  Su kien Transactional Outbox da ghi: 5 (4 payout.paid.v1 + 1 payout.reversed.v1)</div>

<p>Đọc kỹ <strong>Ca 6a → 6b</strong> — đó đúng là khoảnh khắc cứu tiền thật ở production: server của ta chết <em>sau khi</em> ngân hàng đã chuyển xong <code>500.000 VND</code> (<code>VTB_0004</code>) và <em>trước khi</em> PostgreSQL kịp commit Pha 3. Khi client thử lại sau 30 giây hết hạn lease, worker mới tiếp quản ngay tại điểm <code>LEDGER_RESERVED</code>, bỏ qua Pha 1 (không trừ ví lần hai!), gọi lại ngân hàng bằng đúng khoá xác định <code>payout:po_idem04</code>, nhận <code>bankReplayed=true</code> cùng mã gốc <code>VTB_0004</code> và chốt Pha 3 sạch sẽ! Trong 6 lần gọi API ngân hàng, chỉ có đúng <strong>4 lần chi tiền thực tế</strong> (<code>2.000.000 VND</code>, <strong>lệch 0 VND</strong>), tài khoản <code>payout_clearing</code> trở về đúng <strong>0 VND</strong>, và bảng cân đối thử giữ chặt <code>8.000.000 = 8.000.000</code> (<code>Drift = 0</code>).</p>

<p><strong>Một lỗi thường gặp cuối ở Pha 3 — Outbox relay giao ít-nhất-một-lần nên consumer BẮT BUỘC phải khử trùng:</strong> Ghi <code>recovery_point = 'FINISHED'</code> và chèn vào <code>outbox_events</code> trong <em>cùng một <code>COMMIT</code> PostgreSQL</em> bảo đảm tính nguyên tử ở phía gửi (cả hai cùng lưu hoặc cùng rollback). Tuy nhiên, worker relay đọc <code>outbox_events</code> đẩy ra Kafka/BullMQ vẫn có thể sập đúng lúc <em>sau khi</em> đẩy tin lên hàng đợi và <em>trước khi</em> đánh dấu <code>published = true</code>, dẫn tới gửi trùng cùng một <code>event_id</code> hai lần! Vì vậy mọi dịch vụ nhận tin (gửi email biên lai, đồng bộ kế toán) đều phải khử trùng bằng bảng <code>processed_events</code> riêng trước khi thực thi tác dụng phụ <em>(mẫu SQL PostgreSQL minh hoạ phía consumer, không chạy trong sandbox)</em>:</p>

<pre><code class="language-sql">-- Bảng khử trùng phía consumer (mỗi dịch vụ nhận tin giữ bảng riêng)
CREATE TABLE processed_events (
  event_id     TEXT        PRIMARY KEY,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Bên trong giao dịch cục bộ của consumer cho mỗi thông điệp nhận từ hàng đợi:
-- Bước 1: Giành quyền xử lý event_id một cách nguyên tử
INSERT INTO processed_events (event_id) VALUES ($1) ON CONFLICT DO NOTHING;
-- Bước 2: Kiểm tra result.rowCount === 1 (pg) / result.changes === 1 (node:sqlite)
-- Nếu 0 -&gt; tin gửi lặp từ outbox relay: bỏ qua tác dụng phụ và ACK thông điệp!
-- Nếu 1 -&gt; thực thi tác dụng phụ (vd ghi biên lai / cập nhật bảng kế toán) rồi COMMIT.</code></pre>

<h3>4. Nhất quán xuyên dịch vụ: Ghi kép (Dual Write), 2PC, Outbox, Saga — và mối nối sang Distributed Systems Ch8–9</h3>
<p>Phóng rộng từ một dịch vụ Node.js sang kiến trúc nhiều dịch vụ (chẳng hạn <strong>LabFlow AI</strong> với <code>Billing Service</code> trừ ví, <code>Payout Worker</code> gọi ngân hàng và <code>Notification Service</code> gửi biên lai). Mọi kỹ sư đều đụng đúng bốn khái niệm hệ phân tán dưới đây — ta minh hoạ bằng sơ đồ và giải thích gọn ngay tại chỗ để bạn nắm chắc ngay cả khi chưa học khoá Hệ thống phân tán:</p>
<ul>
  <li><strong>Bài toán ghi kép (Dual Write):</strong> gọi nối tiếp hai hệ thống độc lập mà không có tính nguyên tử chung — ví dụ <code>COMMIT</code> lệnh chi trong PostgreSQL xong mới gọi <code>kafka.send()</code> hoặc <code>queue.add()</code>. Nếu tiến trình chết đúng khe giữa hai dòng lệnh, CSDL ghi &quot;đã chi&quot; còn hàng đợi không bao giờ nhận được tin (và đảo ngược thứ tự cũng sinh lỗi đối xứng: gửi biên lai xong thì DB rollback!):</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Ghi DB</span><span class="lz-t">App → PostgreSQL</span><span class="lz-d">App cập nhật <code>payouts.status = 'PAID'</code> và ghi bút toán sổ cái; PostgreSQL trả <code>COMMIT OK</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Khe hở</span><span class="lz-t">💥 Chết (Exited 137)</span><span class="lz-d">Container sập 1 mili-giây sau đó, ngay trước khi kịp gọi <code>queue.publish('payout.paid')</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Lệch sổ</span><span class="lz-t">Hàng đợi mất tin</span><span class="lz-d">DB ghi &quot;đã chi&quot;, nhưng dịch vụ biên lai và kế toán không bao giờ biết — lệch dữ liệu vĩnh viễn trong im lặng!</span></div>
</div>

<ul>
  <li><strong>Giao thức cam kết hai pha (Two-Phase Commit — 2PC / XA):</strong> một điều phối viên hỏi từng bên &quot;Chuẩn bị và khoá dòng sẵn sàng chưa?&quot; (Pha 1), đợi tất cả gật đầu mới ra lệnh &quot;Commit!&quot; (Pha 2) — giống như bắt mọi bên đứng im giữ chặt hàng chờ tín hiệu chung. <strong>Vì sao đội thanh toán né 2PC xuyên dịch vụ và ngân hàng:</strong> (1) ngân hàng ngoài như VNPay/MoMo/Vietcombank không bao giờ mở cổng khoá XA <code>PREPARE</code> cho app bạn giữ, và (2) nếu điều phối viên chết sau Pha 1, mọi bên tham gia bị <em>treo giữ khoá dòng</em> cho tới khi điều phối viên sống lại.</li>
  <li><strong>Transactional Outbox + Consumer luỹ đẳng (Idempotent Consumer):</strong> triệt tiêu ghi kép bằng cách chèn sự kiện vào bảng <code>outbox_events</code> trong <strong>cùng một <code>COMMIT</code> PostgreSQL</strong> với bút toán sổ cái (ta đã thấy bản gửi email ở <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 — Transactional outbox</a> và vừa áp vào Pha 3 của Demo 2!). Một relay worker phát sự kiện theo kiểu <em>ít nhất một lần</em>; bên nhận khử trùng bằng bảng <code>processed_events (event_id)</code>:</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 1 ACID TX</span><span class="lz-t">App → PostgreSQL</span><span class="lz-d">Ghi sổ cái + <code>payouts</code> + <code>INSERT INTO outbox_events (event_id, payload)</code> trong <strong>cùng một <code>COMMIT</code></strong>. Hoặc cùng lưu, hoặc cùng huỷ!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Ít nhất 1 lần</span><span class="lz-t">Relay Worker → Queue</span><span class="lz-d">Worker nền đọc các dòng chưa phát (hoặc đọc WAL qua CDC), đẩy lên Kafka/BullMQ rồi đánh dấu <code>published = true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Khử trùng</span><span class="lz-t">Consumer → processed_events</span><span class="lz-d">Consumer chạy <code>INSERT INTO processed_events (event_id) ON CONFLICT DO NOTHING</code> — đạt hiệu ứng đúng một lần!</span></div>
</div>

<ul>
  <li><strong>Saga kèm hành động bù trừ (Compensating Transaction):</strong> quy trình nghiệp vụ nhiều bước mà mỗi bước tự commit giao dịch ACID cục bộ; nếu bước sau hỏng vĩnh viễn, ta chạy một <strong>giao dịch bù trừ</strong> để đảo ngữ nghĩa các bước trước (không rollback ngược giao dịch DB đã đóng). Nhìn lại Ca 7 ở Demo 2: <em>Tạm giữ ví → Ngân hàng từ chối vĩnh viễn → Ghi bút toán đảo Reversal</em> chính là một Saga tài chính 2 bước thực thụ! Bạn sẽ xây trọn Saga giữ chỗ → thanh toán → hoàn tiền ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Mẫu thiết kế</th>
      <th>Tính nguyên tử giữa DB + hàng đợi/bên ngoài</th>
      <th>Dùng được với ngân hàng ngoài?</th>
      <th>Giữ khoá trong lúc chờ I/O</th>
      <th>Xử lý lỗi &amp; phù hợp nhất cho</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ghi kép ngây thơ (Dual Write)</strong></td>
      <td>Vỡ (sập tiến trình để lại lệch ngầm)</td>
      <td>Không (chi trùng hoặc mất sự kiện)</td>
      <td>Thấp</td>
      <td>Tuyệt đối không dùng cho chuyển tiền.</td>
    </tr>
    <tr>
      <td><strong>Two-Phase Commit (2PC / XA)</strong></td>
      <td>Chặt (trong nội bộ các nút hỗ trợ XA)</td>
      <td><strong>Không</strong> (ngân hàng không hỗ trợ XA)</td>
      <td><strong>Rất cao &amp; dễ treo</strong> (điều phối viên chết là khoá cứng)</td>
      <td>Tránh dùng xuyên microservices và cổng ngoài.</td>
    </tr>
    <tr>
      <td><strong>Transactional Outbox + Consumer luỹ đẳng</strong></td>
      <td>Nguyên tử tại DB + relay ít-nhất-1-lần → hiệu ứng đúng-1-lần</td>
      <td>Có (worker gửi khoá xác định sang ngân hàng)</td>
      <td>Không giữ qua I/O (~5 ms TX cục bộ)</td>
      <td>Lựa chọn mặc định cho biên lai, sự kiện sổ cái, chi tiền nền.</td>
    </tr>
    <tr>
      <td><strong>Pha nguyên tử / Saga + Bù trừ</strong></td>
      <td>Nhất quán cuối cùng qua điểm khôi phục + bút toán đảo</td>
      <td><strong>Có</strong> (sinh ra cho API đối tác bên ngoài)</td>
      <td>Không giữ qua I/O (dùng lease ngắn + fencing token)</td>
      <td>Lựa chọn mặc định cho chi tiền tương tác, hoàn tiền, đặt vé/phòng lab.</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Học sâu phần lý thuyết hệ phân tán (khoá đang được hoàn thiện):</strong> Khi muốn đi tới gốc rễ toán học và cơ chế bên dưới của từng mẫu trên — vì sao ghi kép hỏng, chứng minh 2PC bị chặn, fencing token chống GC pause, các dị thường của Saga, so sánh CDC với relay hỏi vòng, và ngữ nghĩa giao nhận đầu-cuối — bạn sẽ học kỹ ở khoá <a href="/courses/distributed-systems">Hệ thống phân tán (Distributed Systems)</a> Chương 7–9: <a href="/courses/distributed-systems/learn?lessonSlug=dist-7-2-fencing">7.2 Fencing token</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-1-dual-write">8.1 Bài toán ghi kép</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">8.2 Two-phase commit và vấn đề chặn</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">8.3 Saga nhìn từ góc hệ phân tán</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">8.4 Vì sao outbox, inbox và CDC là đúng</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-1-giao-nhan">9.1 Ngữ nghĩa giao nhận từ đầu tới cuối</a>, <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-2-idempotency-key">9.2 Idempotency key xuyên dịch vụ</a> và <a href="/courses/distributed-systems/learn?lessonSlug=dist-9-3-dedup">9.3 Khử trùng, thứ tự và số thứ tự</a>.</p></div>

<h3>5. Đối soát 3 chiều hằng ngày (Daily 3-Way Reconciliation): chứng minh sổ sách khớp từng đồng tiền thật mỗi sáng</h3>
<p>Giả sử sổ cái bút toán kép của bạn có <code>Drift = 0</code> và khoá idempotency vượt qua mọi bài thử sập server. Bạn vẫn có thể mất tiền trong im lặng không? <strong>CÓ!</strong></p>
<p>Sổ cái bút toán kép chỉ chứng minh phép cộng trừ <em>nội bộ</em> (những gì code của bạn <em>tưởng</em> là đã xảy ra). Nó hoàn toàn mù trước thế giới bên ngoài VPS:</p>
<ul>
  <li>Cả webhook lẫn Active Poller đều bỏ lọt một khoản nạp thật 300.000 VND lúc cổng gặp sự cố — ngân hàng đã giữ tiền của khách, còn sổ cái bạn trắng trơn.</li>
  <li>Khách quẹt thẻ Visa quốc tế nên cổng trừ <strong>5.500 VND</strong> phí thay vì mức nội địa dự kiến <strong>3.000 VND</strong> — sau 100.000 đơn, con số lợi nhuận trên sổ bị vênh tới 250.000.000 VND!</li>
  <li>Chủ thẻ khiếu nại đòi hoàn tiền qua ngân hàng (<strong>chargeback</strong> — tranh chấp hoàn tiền): các cổng thật như Stripe (<code>charge.dispute.created</code>) hay VNPay đều có webhook/thông báo tranh chấp, nhưng nếu <strong>webhook dispute bị rớt, xử lý lỗi hoặc hệ thống của ta chưa tích hợp lắng nghe</strong>, cổng vẫn trừ 350.000 VND vào lô quyết toán hằng ngày trong khi sổ cái bạn không hề hay biết!</li>
  <li>Cổng tạm giữ lại 50.000 VND vào <strong>quỹ dự phòng rủi ro xoay vòng (rolling reserve</strong> — tỉ lệ nhỏ tiền quyết toán bị cổng/ngân hàng giữ lại tạm thời, vd 30–90 ngày, làm tài sản bảo đảm phòng chargeback rồi giải phóng cuốn chiếu) hoặc trừ phí chuyển khoản liên ngân hàng, khiến số tiền thật chảy vào tài khoản ngân hàng công ty thấp hơn cả báo cáo net của chính cổng!</li>
</ul>
<p>Đó là lý do mọi hệ thống thanh toán nghiêm túc đều chạy <strong>Đối soát 3 chiều hằng ngày (Daily 3-Way Reconciliation)</strong> — thường lúc 06:00–08:00 sáng <strong>T+1</strong> (với <code>T</code> là ngày phát sinh giao dịch, <strong>T+1 = ngày làm việc kế tiếp</strong>, và <strong>T+2 = hai ngày làm việc sau ngày giao dịch</strong>) sau khi cổng chốt sổ qua mốc <strong>cutoff</strong> (giờ đóng sổ ngày của cổng, vd 23:55), xuất tệp CSV/SFTP và ngân hàng chốt sao kê:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Nạp dữ liệu</span><span class="lz-t">3 nguồn sự thật độc lập</span><span class="lz-d">Kéo (A) Sổ cái nội bộ ngày D + hàng đợi carry-over T+1 ngày trước, (B) Báo cáo quyết toán cổng thanh toán (<code>provider_ref</code>, gross, phí thực, net), và (C) Sao kê tiền vào tài khoản ngân hàng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · So khớp 2 chiều</span><span class="lz-t">Sổ cái ↔ Cổng thanh toán</span><span class="lz-d">Full outer join theo <code>provider_ref</code>: bắt ghi trùng trên sổ cái, so khớp <code>gross_minor</code> &amp; <code>fee_minor</code>, áp luật mốc giờ chốt (cutoff, vd <code>23:55:00Z</code>) cho lệch T+1, và kiểm tuổi các mục carry-over ≥ 2 ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Chứng minh tiền mặt</span><span class="lz-t">Tổng Net Cổng ↔ Ngân hàng</span><span class="lz-d">Kiểm tra <code>SUM(gateway_settlement.net_minor) === bank_statement.batch_credit_minor</code>. Mọi chênh lệch lập tức lộ quỹ dự phòng rolling reserve, phí điện chuyển tiền hay ngân hàng quyết toán chậm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Phân luồng xử lý</span><span class="lz-t">Tự chữa vs Khoá chi P1</span><span class="lz-d">Đưa ca sau giờ chốt vào carry-over T+1; tự hạch toán bút toán điều chỉnh phí cho lệch phí; đẩy ca mất webhook đã xác thực vào đường chốt có bảo vệ; hú còi P1 + đóng băng rút tiền ví với mọi khoản &quot;tiền ảo&quot; không có trên sao kê!</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Nhóm sai lệch</th>
      <th>Mức độ</th>
      <th>Chuyện gì đã xảy ra</th>
      <th>Hành động chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>TIMING_DIFF_T1</code></td>
      <td><code>INFO</code></td>
      <td>Sổ cái ghi lúc <code>23:57</code> sau giờ chốt <code>23:55</code> của cổng; chưa lên báo cáo ngày D.</td>
      <td>Đẩy vào bảng <code>pending_cutoff_carryover</code>; tự động khớp sạch vào sáng ngày D+1.</td>
    </tr>
    <tr>
      <td><code>STALE_UNSETTLED_T2</code></td>
      <td><code>P1_CRITICAL</code></td>
      <td>Mục carry-over đã chờ <strong>từ 2 ngày trở lên</strong> mà vẫn bặt tăm trên sao kê cổng.</td>
      <td>Leo thang P1 ngay + mở phiếu hỗ trợ ngân hàng/cổng (không còn là lệch giờ chốt!).</td>
    </tr>
    <tr>
      <td><code>MISSING_IN_LEDGER</code></td>
      <td><code>WARN</code></td>
      <td>Cổng đã thu và quyết toán tiền thật, nhưng webhook + poller của ta bị sót.</td>
      <td><strong>Auto-heal có bảo vệ:</strong> đưa qua máy trạng thái Bài 8.2 + sổ cái Bài 8.1 với khoá <code>recon:heal:&lt;ref&gt;</code>.</td>
    </tr>
    <tr>
      <td><code>MISSING_IN_STATEMENT</code></td>
      <td><code>P1_CRITICAL</code></td>
      <td>Sổ cái đã cộng tiền ví <em>trước</em> giờ chốt nhưng cổng thu 0 VND (bug hoặc giả mạo callback!).</td>
      <td><strong>TUYỆT ĐỐI KHÔNG tự xoá!</strong> Bắn cảnh báo P1 + đóng băng lệnh rút tiền ví đó chờ kỹ sư/kế toán điều tra.</td>
    </tr>
    <tr>
      <td><code>FEE_VARIANCE</code></td>
      <td><code>WARN</code></td>
      <td>Tiền gốc (gross) khớp 100%, nhưng phí cổng thực thu khác dự kiến (vd thẻ quốc tế).</td>
      <td>Tự hạch toán bút toán cân bằng <code>expense:gateway_fee_adjustment</code> để sổ khớp từng đồng với ngân hàng.</td>
    </tr>
    <tr>
      <td><code>DUPLICATE_IN_LEDGER</code></td>
      <td><code>P1_CRITICAL</code></td>
      <td>Hai dòng sổ cái mang cùng <code>provider_ref</code> (vd script cũ lách qua ràng buộc unique).</td>
      <td>Bắn cảnh báo P1 + ghi bút toán đảo bản trùng + rà soát xem khách đã kịp rút tiền chưa.</td>
    </tr>
    <tr>
      <td><code>UNRECORDED_CHARGEBACK</code></td>
      <td><code>P1_CRITICAL</code></td>
      <td>Cổng trừ khoản tranh chấp vào lô thanh toán ngày nhưng sổ cái ta bị sót (webhook dispute bị rớt hoặc chưa được tích hợp).</td>
      <td>Ghi bút toán <code>expense:chargeback_loss</code> / công nợ tranh chấp, khoá tài khoản liên quan, báo CSKH.</td>
    </tr>
    <tr>
      <td><code>BANK_SETTLEMENT_DELTA</code></td>
      <td><code>WARN</code></td>
      <td><code>SUM(gateway.net)</code> lệch so với tiền thật vào <code>asset:bank_operating</code>.</td>
      <td>Kiểm tra tiền giữ lại rolling reserve, phí chuyển khoản, hay tách lô; ghi bút toán quỹ dự phòng tương ứng.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bỏ qua vĩnh viễn các ca <code>TIMING_DIFF_T1</code> không có luật hết hạn T+2, HOẶC tự động trừ ngược ví khách khi thấy <code>MISSING_IN_STATEMENT</code>.</strong> Nếu script đối soát chỉ lờ đi mọi giao dịch sau 23:55 mà không đưa vào bảng <code>pending_cutoff_carryover</code> kèm cơ chế leo thang ở T+2, một giao dịch bị cổng đánh rơi sát nửa đêm sẽ biến mất vĩnh viễn! Ngược lại, tuyệt đối không tự trừ ví khách khi gặp <code>MISSING_IN_STATEMENT</code> mà chưa có người duyệt — chỉ cần tệp CSV cổng hôm đó bị cắt cụt nửa tệp là script tự trừ nhầm hàng nghìn ví khách hàng thật lúc 6 giờ sáng.</p></div>

<div class="callout warn"><p><strong>Định dạng tệp sao kê chi tiết từng cổng (khoá đang được hoàn thiện):</strong> Cấu trúc cột CSV/SFTP cụ thể, lịch quyết toán và báo cáo thuế/phí của VNPay, MoMo, Stripe sẽ được học kỹ ở <a href="/courses/online-payments/learn?lessonSlug=pay-6-2-doi-soat">Online Payments 6.2 — Đối soát hằng ngày với báo cáo của cổng</a> và <a href="/courses/online-payments/learn?lessonSlug=pay-6-3-phi-thue">6.3 — Phí, số tiền thực nhận và chi trả</a>.</p></div>

<p>Chạy <strong>Demo 3</strong> (<code>chay/sysd-8-3-nhat-quan/03-doi-soat-ba-chieu-sao-ke.mjs</code>): Phần 1 chạy trọn vẹn bộ máy đối soát 3 chiều qua 9 tình huống thật (bắt đủ mọi nhóm lệch ở trên gồm cả mục T+2 quá hạn và lệch quỹ dự phòng ngân hàng 50.000 VND), còn Phần 2 đo thật hiệu năng đối soát hash-join trên <strong>50.000 giao dịch</strong>:</p>

<pre><code class="language-javascript">// chay/sysd-8-3-nhat-quan/03-doi-soat-ba-chieu-sao-ke.mjs (trich doan)
// Lop 2b: Kiem tuoi hang doi carry-over T+1 de tien mat that khong bao gio an qua T+2!
for (const c of db.prepare('SELECT * FROM pending_cutoff_carryover').all()) {
  if (!gwByRef.has(c.provider_ref) &amp;&amp; c.age_days &gt;= 2) {
    insEx.run(runDate, c.provider_ref, 'STALE_UNSETTLED_T2', 'P1_CRITICAL',
      'ESCALATE_P1_QUERY_BANK_SUPPORT', c.gross_minor,
      &#96;Da cho &#36;{c.age_days} ngay tu &#36;{c.first_seen_date} (&#36;{fmt(c.gross_minor)} VND) van chua quyet toan -&gt; khong con la lech T+1!&#96;);
  }
}
// Lop 3: Chung minh tong Net bao cao cong khop tien mat thuc nhan tren sao ke ngan hang
const bankDelta = bankStatementCreditMinor - gwNetSum;</code></pre>

<div class="out">=== PHAN 1: DOI SOAT 3 CHIEU HANG NGAY (NGAY 2026-12-06, CUTOFF CONG 23:55:00) ===
Phi cong ky vong mac dinh: 1.50% (150 bps)

Giao dich khop tuyet doi 100% (MATCHED): 2
Ngoai le phat hien va phan loai (8 muc):
  [INFO       ] GW_003           | TIMING_DIFF_T1         | action=CARRY_OVER_TO_T1_QUEUE
     -&gt; Ghi luc 2026-12-06T23:57:10Z (sau cutoff 2026-12-06T23:55:00Z) -&gt; cho doi soat ngay D+1
  [P1_CRITICAL] GW_005           | MISSING_IN_STATEMENT   | action=ALERT_P1_FREEZE_WALLET_PAYOUT
     -&gt; So cai cong 450,000 VND truoc cutoff nhung cong KHONG co giao dich
  [WARN       ] GW_006           | FEE_VARIANCE           | action=POST_FEE_ADJUSTMENT_ENTRY
     -&gt; Gross khop 200,000 VND; phi thuc=5,500 vs du kien=3,000 VND
  [P1_CRITICAL] GW_007           | DUPLICATE_IN_LEDGER    | action=ALERT_P1_AND_REVERSE_DUP
     -&gt; So cai co 2 dong (300,000 VND) cho cung ref (cong=150,000 VND)
  [WARN       ] GW_004           | MISSING_IN_LEDGER      | action=AUTO_HEAL_VIA_GUARDED_SETTLE
     -&gt; Cong da thu 300,000 VND (net 295,500) nhung mat webhook/poller
  [P1_CRITICAL] GW_008_CB        | UNRECORDED_CHARGEBACK  | action=POST_DISPUTE_ENTRY_AND_FREEZE
     -&gt; Cong tru chargeback -350,000 VND chua co trong so cai
  [P1_CRITICAL] GW_000_OLD       | STALE_UNSETTLED_T2     | action=ESCALATE_P1_QUERY_BANK_SUPPORT
     -&gt; Da cho 2 ngay tu 2026-12-04 (250,000 VND) van chua quyet toan -&gt; khong con la lech T+1!
  [WARN       ] BATCH_2026-12-06 | BANK_SETTLEMENT_DELTA  | action=VERIFY_ROLLING_RESERVE_OR_WIRE_FEE
     -&gt; Tong net bao cao cong=1,075,750 VND vs Ngan hang thuc nhan=1,025,750 VND (lech -50,000 VND)

Tong ket hang doi van hanh: P1_CRITICAL=4 | WARN=3 | INFO (T+1)=1
Doi chieu Lop 3 (Bank): Gateway Net=1,075,750 VND | Bank Thuc Nhan=1,025,750 VND | Chenh lech=-50,000 VND

=== PHAN 2: DO HIEU NANG DOI SOAT HASH-JOIN TREN 50,000 GIAO DICH ===
  Tao du lieu gia lap: 13.7 ms
  Thoi gian doi soat:  3.55 ms (14,070,635 dong/giay)
  Ket qua: MATCHED=49,976 | FEE_VARIANCE=12 | MISSING_IN_LEDGER=12 | MISSING_IN_STATEMENT=0
  Bo nho tien trinh:   heapUsed=15.4 MiB | rss=68.8 MiB</div>

<p><em>Ghi chú phép đo:</em> Phần 2 đo trên máy soạn (macOS arm64, Node v26.8.1 — một lần chạy; máy bạn sẽ khác). Phép hash-join thuần bộ nhớ xử lý 50.000 dòng chỉ hết <strong>3,55 ms</strong> (~14,07 triệu dòng/giây) và tốn <strong>15,4 MiB</strong> heap! Ở production thật, thời gian chủ yếu nằm ở đọc stream CSV/S3 và đọc/ghi PostgreSQL — đó là lý do ở Demo 1 ta ước lượng rất dè dặt <code>45.000 dòng/giây</code> (~6,7 giây cho 300k dòng), vẫn chạy gọn nhẹ trong một job đêm trên một VPS vừa phải.</p>

<h3>6. Góc nhìn kẻ xấu, tình huống &quot;Nếu… thì sao?&quot; và bài học sự cố ngành thật</h3>
<p>Idempotency và đối soát không chỉ để chống lỗi mạng vô tình — kẻ xấu chủ động dò đúng các kẽ hở này để rút tiền miễn phí:</p>
<ol>
  <li><strong>Bắn chùm lệnh rút tiền song song (parallel double-withdrawal):</strong> kẻ xấu bắn 20 request <code>POST /v1/payouts</code> cùng mili-giây trên cùng số dư (bỏ trống <code>Idempotency-Key</code> hoặc bắn trùng khoá qua 2 container). <em>Cách phòng:</em> bắt buộc có <code>Idempotency-Key</code> (trả <code>400</code> nếu thiếu) trên mọi <code>POST</code> dịch chuyển tiền, giành khoá nguyên tử trong PostgreSQL qua <code>PRIMARY KEY / UNIQUE</code>, và giữ ràng buộc <code>balance &gt;= 0</code> (Bài 8.1) ngay trong giao dịch Pha 1.</li>
  <li><strong>Lén đổi tham số trên cùng khoá (parameter smuggling):</strong> kẻ xấu gửi lệnh hợp lệ 10.000 VND, rồi thử lại cùng <code>Idempotency-Key</code> nhưng đổi thành <code>amount: 10.000.000</code> hoặc đổi số tài khoản đích để đánh lừa bộ cache phát lại cẩu thả. <em>Cách phòng:</em> băm SHA-256 chuẩn tắc toàn bộ method + URL + body, lệch là chặn ngay bằng <code>422 IDEMPOTENCY_KEY_REUSED</code>.</li>
  <li><strong>Dò khoá idempotency của người khác (cross-user key probing):</strong> nếu client đặt khoá dễ đoán kiểu <code>payout-1001</code> mà server chỉ lưu theo <code>idemKey</code> thay vì <code>userId:endpoint:idemKey</code>, User B chỉ cần gửi <code>Idempotency-Key: payout-1001</code> là nhận lại trọn vẹn response đã lưu của User A (lộ số tài khoản ngân hàng và biên lai!). <em>Cách phòng:</em> luôn đóng khung khoá theo ID người gọi đã xác thực và endpoint.</li>
  <li><strong>Lợi dụng điểm mù đối soát (micro-skimming):</strong> nếu kế toán đặt luật ẩu &quot;tự bỏ qua sai lệch dưới 10.000 VND&quot;, kẻ gian nội bộ hoặc bug có thể rút ruột 5.000 VND × 10.000 giao dịch = 50.000.000 VND mà không một chuông nào reo. <em>Cách phòng:</em> tiền gốc đối soát tuyệt đối về <strong>0 VND</strong>, mọi lệch phí dù 1 VND đều ghi rõ vào tài khoản điều chỉnh và cảnh báo tổng vi sai lệch theo ngày!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu API ngân hàng nội địa KHÔNG hề hỗ trợ header <code>Idempotency-Key</code> thì sao?</div><div class="lz-nsub">Rất phổ biến với API ngân hàng đời cũ! Hãy lưu cứng mã tham chiếu xác định <code>merchant_ref = &quot;payout:&lt;id&gt;&quot;</code> ngay ở Pha 1 và truyền vào trường mã giao dịch đối tác của ngân hàng. Khi khôi phục sau sự cố ở <code>LEDGER_RESERVED</code>, <strong>LUÔN gọi <code>bank.queryTransferByRef(merchant_ref)</code> TRƯỚC</strong> rồi mới quyết định có gửi lại hay không; nếu lệnh tra cứu vẫn mơ hồ thì đẩy sang <code>MANUAL_REVIEW</code> thay vì nhắm mắt chuyển lần hai.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Worker A không chết — nó chỉ bị đứng GC 40 giây trong lúc Worker B đã cướp lease 30 giây thì sao?</div><div class="lz-nsub">Fencing token (<code>WHERE scope_key = ? AND lock_token = ?</code> bắt buộc <code>changes === 1</code> / <code>rowCount === 1</code>) chặn Worker A &quot;xác sống&quot; làm hỏng <strong>CSDL PostgreSQL nội bộ của ta</strong> — giao dịch DB cũ của nó tự thất bại và rollback sạch. <strong>Ranh giới quan trọng:</strong> <code>lock_token</code> KHÔNG fence được ngân hàng bên ngoài (ngân hàng không biết token nội bộ của ta)! Việc chặn chuyển khoản trùng phía ngân hàng phụ thuộc hoàn toàn vào lớp phòng vệ thứ hai: gửi khoá xác định <code>payout:&lt;id&gt;</code> nếu ngân hàng tôn trọng idempotency key, hoặc gọi <code>queryTransferByRef</code> trước khi gửi nếu API ngân hàng không hỗ trợ. Đồng thời cảnh giác <strong>cửa sổ hết hạn khoá ở ngân hàng</strong> (vd Stripe có thể xoá khoá sau ~24 giờ; ngân hàng nội địa có thể ngắn hơn): nếu thử lại sau khi khoá phía ngân hàng hết hạn, ngân hàng sẽ coi đó là giao dịch mới!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu chính job đối soát hằng ngày bị sập lúc đang tự chữa (auto-heal) dở 30 giao dịch thì sao?</div><div class="lz-nsub">Bản thân bộ máy đối soát BẮT BUỘC phải luỹ đẳng! Mọi lệnh auto-heal đi qua đúng khoá sổ cái xác định <code>recon:heal:&lt;provider_ref&gt;</code>, và bảng <code>recon_exceptions</code> có ràng buộc duy nhất <code>(run_date, provider_ref, category)</code> nên chạy lại ngày <code>2026-12-06</code> ba lần cũng không tạo thêm bút toán trùng hay phiếu Ops trùng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu client thử lại lệnh chi sau 25 giờ trong khi khoá idempotency chỉ giữ TTL 24 giờ thì sao?</div><div class="lz-nsub">TTL 24 giờ quá ngắn nếu đối tác thử lại sau kỳ nghỉ cuối tuần! Với luồng tiền, hãy giữ <code>idempotency_keys</code> <strong>7–30 ngày</strong> trên PostgreSQL (chỉ $3,73/tháng ở 300k/ngày!) ĐỒNG THỜI đặt ràng buộc duy nhất ở tầng nghiệp vụ (vd <code>UNIQUE (withdrawal_request_id)</code> hoặc <code>UNIQUE (instructor_id, billing_month)</code> trên <code>payouts</code>) làm lưới chặn vĩnh viễn.</div></div></div>
</div>

<div class="callout warn"><p><strong>Bài học ngành thật &amp; nguồn kỹ thuật chính thống:</strong> Bài blog kỹ thuật chính thức của <strong>Stripe Engineering</strong> (<em>Designing robust and predictable APIs with idempotency</em>, <code>stripe.com/blog/idempotency</code>) đã chuẩn hoá mô hình Pha nguyên tử + Điểm khôi phục lưu chung CSDL ACID với dữ liệu tài chính. Trong <em>Timeouts, retries, and backoff with jitter</em> (Marc Brooker, Amazon Builders&apos; Library, 2019), AWS phân tích vì sao retry thiếu kiểm soát khuếch đại sự cố thành bão thử lại (retry storm) và khuyến nghị kết hợp timeout rõ ràng, exponential backoff có trần, jitter và thao tác luỹ đẳng trước khi bật retry. Còn vụ sụp đổ năm 2024 của nền tảng fintech trung gian <strong>Synapse Financial Technologies</strong> (nộp đơn phá sản Chương 11 ngày <strong>22/04/2024</strong>) là hồi chuông cảnh báo về đối soát giữa nhiều bên: theo hồ sơ của Ủy viên quản lý phá sản Tòa án Phá sản Hoa Kỳ, <strong>hàng chục triệu USD không khớp giữa sổ sách của Synapse và sổ các ngân hàng đối tác</strong> (trong đó có <strong>Evolve Bank &amp; Trust</strong>), khiến tiền của người dùng cuối bị đóng băng kéo dài do hai bên không thể đối soát nhanh số dư. Riêng tháng 6/2024, Cục Dự trữ Liên bang Mỹ (Federal Reserve Board) ra lệnh cưỡng chế với Evolve về thiếu sót quản trị rủi ro hợp tác fintech (lệnh hiệu lực ngày 11/06/2024, công bố ngày 14/06/2024 — Fed lưu ý lệnh này độc lập với vụ phá sản Synapse), và tháng <strong>9/2024</strong> FDIC công bố dự thảo quy định lưu giữ sổ sách và đối soát định kỳ cho tài khoản ký quỹ (<strong>RIN 3064-AG07</strong>).</p></div>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Cũng giống sổ cái và máy trạng thái, hệ thống idempotency và đối soát ở doanh nghiệp lớn lên theo đúng 3 bậc thực dụng:</p>

<table>
  <thead>
    <tr>
      <th>Giai đoạn</th>
      <th>Kiến trúc Idempotency &amp; Đối soát</th>
      <th>Được gì</th>
      <th>Đánh đổi / khi nào nâng cấp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bậc 1 · Startup / <code>cuongthai.com</code></strong></td>
      <td>Bảng <code>idempotency_keys</code> trên PostgreSQL (giữ 30 ngày) + Pha nguyên tử trong Express + cron chạy đêm so sổ cái PG với CSV VNPay/Stripe rồi gửi báo cáo Telegram/Slack</td>
      <td>Không thêm hạ tầng; ACID chung với sổ cái Bài 8.1; bắt mọi sai lệch trong 24 giờ.</td>
      <td>Chỉ thấy lệch vào sáng hôm sau (T+1); cổng đổi cột CSV thì phải sửa parser nhanh.</td>
    </tr>
    <tr>
      <td><strong>Bậc 2 · Quy mô vừa / <code>LabFlow 50 trường</code></strong></td>
      <td>Bảng <code>idempotency_keys</code> không phân vùng (<code>PRIMARY KEY (scope_key)</code> + job <code>DELETE</code> theo lô) + Transactional Outbox + worker BullMQ chi tiền + sweeper dọn khoá treo + đối soát 3 chiều có <code>pending_cutoff_carryover</code>, auto-heal có chốt và cầu dao đóng băng chi P1</td>
      <td>Chịu gọn 10k–300k giao dịch/ngày mà giữ trọn uniqueness toàn cục; cắt 90% báo động giả cho Ops nhờ T+1 carry-over + auto-heal; tự đóng băng ví nghi vấn.</td>
      <td>Cần quy trình trực sự cố (runbook), phân công trực P1 đối soát và script backfill luỹ đẳng (chỉ tách bảng khoá không phân vùng + bảng payload phân vùng dọn bằng <code>DETACH</code>/<code>DROP PARTITION</code> khi vượt ~1 triệu/ngày).</td>
    </tr>
    <tr>
      <td><strong>Bậc 3 · Fintech / Cổng thanh toán lớn</strong></td>
      <td>Nền tảng đối soát chuyên biệt nhận nguồn SFTP / <strong>MT940</strong> (chuẩn tệp sao kê ngân hàng cuối ngày dạng văn bản cũ của SWIFT) / <strong>ISO 20022</strong> (chuẩn thông điệp tài chính và sao kê ngân hàng quốc tế dạng XML có cấu trúc, vd <code>camt.053</code>, đang thay thế MT940) + theo dõi chênh lệch tỉ giá đa tiền tệ + đối soát gần thời gian thực trong ngày + biên bản ký số kiểm toán (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Bài 8.4</a>)</td>
      <td>Phát hiện hụt tiền trong 15–60 phút thay vì đợi tới sáng T+1; sẵn sàng cho kiểm toán tài chính và cơ quan quản lý.</td>
      <td>Chi phí kỹ thuật và tuân thủ cao; thừa thãi trước khi sản lượng hoặc giấy phép yêu cầu.</td>
    </tr>
  </tbody>
</table>

<ul>
  <li><strong>Design Doc, ADR và kế hoạch triển khai/rollback an toàn:</strong> (1) Viết một ADR ghi rõ lý do đặt <code>idempotency_keys</code> ở PostgreSQL (trước hết là ACID cùng sổ cái + bền vững không bị đẩy LRU, cộng thêm chi phí ổ SSD thấp hơn RAM nhiều lần cho thời hạn giữ 30 ngày) và chốt SLA thời gian giữ khoá; (2) khi siết bắt buộc header <code>Idempotency-Key</code> trên API đang chạy, triển khai 2 bước — ghi log cảnh báo thiếu khoá 2 tuần để đội web/mobile nâng cấp xong mới bật chặn <code>400</code>; (3) khi ra mắt bộ máy đối soát, chạy ở chế độ <strong>shadow / chỉ báo cáo (read-only)</strong> ít nhất 14 ngày để căn đúng giờ chốt và bậc phí của từng ngân hàng trước khi bật auto-heal hay tự đóng băng ví.</li>
  <li><strong>Các cảnh báo trực sự cố (on-call) bắt buộc:</strong> hú còi P1 ngay khi <code>recon_p1_count &gt; 0</code> (bất kỳ ca <code>MISSING_IN_STATEMENT</code>, <code>DUPLICATE_IN_LEDGER</code>, <code>UNRECORDED_CHARGEBACK</code>, <code>STALE_UNSETTLED_T2</code> nào), khi <code>payout_clearing_balance != 0</code> quá 1 giờ, khi số khoá idempotency kẹt vượt ngưỡng, và khi quá 09:00 sáng T+1 mà vẫn chưa nhận được tệp sao kê ngân hàng (cron đối soát chết im lặng còn nguy hiểm hơn báo lệch ồn ào!).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Vì sao lưu <code>Idempotency-Key</code> trong Redis (hay RAM của Express) là chưa đủ cho API chi tiền ngân hàng?&quot;</strong>
    <br><em>Câu trả lời mạnh:</em> Ba lý do, đặt tính đúng đắn lên hàng đầu: (1) RAM của Express vỡ ngay khi chạy 2 container hoặc restart lúc deploy; (2) Redis không nằm cùng giao dịch ACID với PostgreSQL, nên sập giữa lúc commit sổ cái và ghi Redis (hoặc Redis đẩy khoá LRU / failover) sẽ gây chi tiền hai lần; và (3) thêm lợi ích chi phí: với thời hạn giữ 7–30 ngày cho chi tiền, PostgreSQL SSD rẻ hơn Redis RAM hàng chục lần theo mặt bằng giá cloud thông thường mà lại commit nguyên tử ngay cùng sổ cái bút toán kép.
    <br><em>Câu hỏi đào sâu hay gặp:</em> &quot;Endpoint luỹ đẳng trả những mã HTTP nào?&quot; → Phát lại <code>201/200</code> kèm <code>Idempotent-Replayed: true</code> khi thử lại khớp nội dung, <code>422</code> khi dùng lại khoá cho payload khác, <code>409</code> + <code>Retry-After</code> khi lượt đầu đang xử lý, và <code>400</code> khi thiếu khoá bắt buộc.
    <br><em>Lỗi hay gặp:</em> Trả lời &quot;đặt TTL 5 phút trong Redis là ổn&quot; — vừa quên mất lỗ hổng ACID/eviction, vừa hỏng khi client thử lại sau vài giờ.</li>
  <li><strong>[1–2 năm] &quot;Server chi tiền sập đúng 1 mili-giây SAU KHI ngân hàng đã chuyển 500.000 VND và TRƯỚC KHI PostgreSQL kịp lưu response. Làm sao bảo đảm lần thử lại không chuyển lần hai?&quot;</strong>
    <br><em>Câu trả lời mạnh:</em> Tách thành <strong>Pha nguyên tử kèm Điểm khôi phục</strong>: Pha 1 commit <code>payouts</code> (mang khoá xác định <code>external_idempotency_key = &quot;payout:&quot; + payout.id</code>), tạm giữ tiền trong <code>liability:payout_clearing</code>, cập nhật <code>recovery_point = LEDGER_RESERVED</code> rồi đóng DB tx. Pha 2 gọi ngân hàng ngoài DB tx với đúng khoá xác định đó. Khi lần thử lại chiếm khoá sau khi hết lease, nó thấy <code>LEDGER_RESERVED</code>, bỏ qua Pha 1 và gửi lại đúng khoá <code>payout:&lt;id&gt;</code> sang ngân hàng — ngân hàng nhận ra khoá cũ và trả về <code>bank_ref</code> ban đầu mà không chi lần hai!
    <br><em>Câu hỏi đào sâu hay gặp:</em> &quot;Nếu API ngân hàng KHÔNG hỗ trợ <code>Idempotency-Key</code> thì sao?&quot; → Gửi <code>merchant_ref</code> xác định vào mã tham chiếu giao dịch, và khi hồi phục từ <code>LEDGER_RESERVED</code> luôn gọi <code>queryTransferByRef(merchant_ref)</code> hỏi ngân hàng trước khi quyết định gửi lại; còn mơ hồ thì đẩy sang <code>MANUAL_REVIEW</code>.
    <br><em>Lỗi hay gặp:</em> Bọc lệnh gọi HTTP sang ngân hàng vào trong <code>BEGIN ... COMMIT</code> của PostgreSQL — vừa làm cạn pool DB theo Định luật Little, vừa KHÔNG thể rollback lệnh chuyển khoản đã rời ngân hàng nếu <code>COMMIT</code> thất bại!</li>
  <li><strong>[1–2 năm → Mid] &quot;Nếu đã có PostgreSQL ACID, sổ cái bút toán kép và idempotency đầu-cuối rồi thì sao vẫn phải xây đối soát sao kê hằng ngày?&quot;</strong>
    <br><em>Câu trả lời mạnh:</em> Sổ cái bút toán kép chỉ chứng minh tính nhất quán <em>nội bộ</em> (<code>SUM(DEBIT) == SUM(CREDIT)</code>). Nó không nhìn thấy sai khác với thực tế bên ngoài: giao dịch rớt cả webhook lẫn poller, cổng áp bậc phí thẻ quốc tế cao hơn dự kiến, chargeback mà webhook tranh chấp bị rớt hoặc chưa tích hợp, ngân hàng giữ quỹ dự phòng rolling reserve, hoặc một lỗi cộng tiền ảo chưa hề thu được tiền thật. Đối soát 3 chiều hằng ngày (Sổ cái ↔ Báo cáo Cổng ↔ Sao kê Ngân hàng) là cơ chế duy nhất chứng minh số trên sổ khớp tiền thật trong két ngân hàng.
    <br><em>Câu hỏi đào sâu hay gặp:</em> &quot;Làm sao tránh giao dịch lúc 23:57 đêm nào cũng dựng đầu kỹ sư trực dậy?&quot; → Phân loại giao dịch sau mốc cutoff thành <code>TIMING_DIFF_T1</code> đưa vào bảng <code>pending_cutoff_carryover</code>; sáng ngày D+1 sẽ tự khớp, và chỉ leo thang <code>P1_CRITICAL</code> (<code>STALE_UNSETTLED_T2</code>) nếu quá 2 ngày vẫn mất tích.
    <br><em>Lỗi hay gặp:</em> Bảo &quot;đối soát là việc riêng của kế toán&quot; — ở fintech thật, đối soát là cầu dao bảo vệ tính đúng đắn cốt lõi của hệ thống!</li>
  <li><strong>[3+ năm / Senior] &quot;Thiết kế tính nhất quán đầu-cuối và đối soát cho 300.000 lệnh chi/ngày qua 3 ngân hàng, có một ngân hàng không hỗ trợ Idempotency-Key, xử lý worker đứng GC và không làm đội Ops quá tải.&quot;</strong>
    <br><em>Câu trả lời mạnh:</em> Lưu bảng <code>idempotency_keys</code> không phân vùng (<code>PRIMARY KEY (scope_key)</code> + job <code>DELETE</code> theo lô — tuyệt đối không phân vùng kèm PK ghép làm hỏng uniqueness toàn cục; nếu sau này cần phân vùng payload thì tách bảng khoá không phân vùng riêng với bảng response phân vùng dọn bằng <code>DETACH</code>/<code>DROP PARTITION</code>) cùng <code>payouts</code>, bút toán tạm giữ và <code>outbox_events</code> trong PostgreSQL (giữ 30 ngày ≈ 15 GiB). Bảo vệ chuyển pha 1/3 trên DB nội bộ bằng hạn lease + fencing <code>lock_token</code> (<code>WHERE lock_token = $mine</code> kiểm <code>rowCount === 1</code>) để worker xác sống tỉnh dậy sau GC tự rollback. Dùng khoá xác định <code>payout:&lt;id&gt;</code> cho ngân hàng hỗ trợ (lưu ý TTL khoá phía ngân hàng) và cơ chế tra cứu trước (<code>queryTransferByRef</code>) cho ngân hàng không hỗ trợ. Hạch toán lỗi vĩnh viễn bằng bút toán đảo Reversal (không <code>DELETE</code>). Chạy job đối soát 3 chiều luỹ đẳng mỗi ngày (~7s cho 300k dòng): tách <code>TIMING_DIFF_T1</code> có leo thang T+2, tự hạch toán <code>FEE_VARIANCE</code>, chạy auto-heal có chốt cho <code>MISSING_IN_LEDGER</code> đã xác thực (giảm ~90% phiếu Ops), và báo P1 + đóng băng rút tiền cho <code>MISSING_IN_STATEMENT</code>, <code>DUPLICATE_IN_LEDGER</code> hay <code>UNRECORDED_CHARGEBACK</code>.
    <br><em>Câu hỏi đào sâu hay gặp:</em> &quot;Bật tính năng auto-heal của đối soát thế nào cho an toàn?&quot; → Chạy chế độ shadow chỉ đọc tối thiểu 2 tuần xác minh không có dương tính giả, gắn khoá luỹ đẳng <code>recon:heal:&lt;ref&gt;</code> cho mọi bút toán tự chữa, đặt trần tổng tiền auto-heal mỗi lượt (circuit breaker) và luôn giữ duyệt tay cho mọi khoản trừ ngược <code>MISSING_IN_STATEMENT</code>.
    <br><em>Lỗi hay gặp:</em> Vẽ một giao dịch 2PC vắt qua sổ cái và ngân hàng, hoặc bỏ qua luật leo thang T+2 và fencing token.</li>
</ol>

<h3>9. Chạy thử từng bước cả 3 demo trên máy bạn</h3>
<p>Cả ba demo đều dùng module có sẵn của Node.js (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:perf_hooks</code>), không cần cài gói ngoài hay mở cổng mạng (chạy thẳng không cần cờ từ Node 22.13+ / 23.4+ / 26.x; trên Node 22.5–22.12 thêm <code>--experimental-sqlite</code>):</p>
<pre><code class="language-bash"># 1. So sánh chi phí kho Idempotency (PostgreSQL vs Redis), tải phân loại Ops và rủi ro chi trùng
node chay/sysd-8-3-nhat-quan/01-uoc-luong-idempotency-va-doi-soat.mjs

# 2. Tái hiện lỗi OOM chi trùng ở bản ngây thơ vs 7 ca Pha nguyên tử + Điểm khôi phục + Bút toán đảo
node chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs

# 3. Chạy bộ máy đối soát 3 chiều (9 ca gồm leo thang T+2 &amp; quỹ dự phòng) + benchmark 50.000 dòng
node chay/sysd-8-3-nhat-quan/03-doi-soat-ba-chieu-sao-ke.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Thử tải chi phí giữ khoá và phân loại Ops ở quy mô lớn hơn:</strong> chạy lại Demo 1 với 500.000 giao dịch/ngày, tỉ lệ lệch <code>0,2%</code> và tỉ lệ timeout chi tiền <code>0,5%</code>:
    <code>MID_DAILY_TX=500000 EXCEPTION_RATE_PCT=0.2 TIMEOUT_RETRY_PCT=0.5 node chay/sysd-8-3-nhat-quan/01-uoc-luong-idempotency-va-doi-soat.mjs</code>. So sánh chi phí 30 ngày PostgreSQL vs Redis, xem trong 1.000 ca lệch/ngày còn lại bao nhiêu ca P1 phải xử lý tay sau T+1 carry-over + auto-heal, và ghi lại số tiền phơi nhiễm chi trùng mỗi ngày!</li>
  <li><strong>Kiểm chứng lệnh chi lớn hơn và lease dài hơn:</strong> chạy lại Demo 2 với mức chi 800.000 VND và lease 60 giây:
    <code>PAYOUT_AMOUNT_VND=800000 LOCK_LEASE_SEC=60 node chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs</code>. Xác nhận bản ngây thơ chi trùng tới <code>1.600.000 VND</code>, còn bản production chi đúng <code>3.200.000 VND</code> cho 4 lệnh thành công (<code>Lech = 0 VND</code>), Ca 4 trả <code>retryAfter=55s</code>, <code>payout_clearing = 0 VND</code> và bảng cân đối thử khớp tuyệt đối <code>12.800.000 = 12.800.000</code> (<code>Drift = 0</code>).</li>
  <li><strong>Đo benchmark đối soát trên 200.000 dòng &amp; mức phí dự kiến 2,00%:</strong> chạy lại Demo 3 với:
    <code>BENCH_ROWS=200000 EXPECTED_FEE_BPS=200 node chay/sysd-8-3-nhat-quan/03-doi-soat-ba-chieu-sao-ke.mjs</code>. Quan sát tổng Gateway Net ở Phần 1 thay đổi thế nào khi phí dự kiến đổi từ 1,50% lên 2,00%, và đo thời gian (ms) cùng <code>heapUsed</code> ngay trên máy bạn cho 200.000 dòng!</li>
  <li><strong>Mô phỏng worker &quot;xác sống&quot; mất fencing token (bài tập code nhỏ):</strong> sao chép <code>chay/sysd-8-3-nhat-quan/02-idempotency-dau-cuoi-va-recovery-point.mjs</code> ra một tệp nháp và thêm Ca 8: Worker A chạy chậm hoàn thành Pha 2 sau khi Worker B đã chiếm lease và commit xong Pha 3 — xác minh câu <code>UPDATE ... WHERE lock_token = ?</code> của Worker A trả <code>changes === 0</code> và tự rollback với <code>STALE_LOCK_LOST_IN_PHASE_3</code> mà không làm hỏng sổ cái!</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 ra PostgreSQL 30 ngày <code>$6,22/tháng</code> vs Redis <code>$349,42/tháng</code> (56,2× theo bộ đơn giá giả định mặc định), còn <code>100,0</code> ca P1/ngày trên tổng <code>1.000,0</code> ca lệch, phơi nhiễm <code>1.250.000.000 VND/ngày</code> ở 500k giao dịch/ngày; Demo 2 chốt <code>3.200.000 VND</code> với <code>Drift = 0</code> và <code>payout_clearing = 0 VND</code>; Demo 3 đối soát xong 200.000 dòng (<code>MATCHED=199,901</code>, <code>FEE_VARIANCE=50</code>, <code>MISSING_IN_LEDGER=49</code>, Gateway Net Phần 1 là <code>1,069,500 VND</code>); và Ca 8 trong tệp nháp chặn sạch worker xác sống.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Effectively-Once Processing (xử lý có hiệu ứng đúng một lần)</span><span class="v">Đạt kết quả nghiệp vụ đúng một lần duy nhất trên mạng không tin cậy bằng cách ghép thử lại ít-nhất-một-lần với xử lý luỹ đẳng đầu-cuối.</span></div>
  <div class="kv"><span class="k">Atomic Phases &amp; Recovery Points (pha nguyên tử &amp; điểm khôi phục)</span><span class="v">Tách lệnh chuyển tiền nhiều bước thành các giao dịch ACID ngắn (<code>STARTED → LEDGER_RESERVED → FINISHED</code>) để khi sập tiến trình có thể chạy tiếp từ điểm đã chốt mà không làm lại bước trước.</span></div>
  <div class="kv"><span class="k">Deterministic Downstream Key (khoá hạ nguồn xác định)</span><span class="v">Khoá idempotency gửi sang ngân hàng/cổng suy ra cố định từ dữ liệu đã lưu (vd <code>payout:&lt;id&gt;</code>) thay vì sinh ngẫu nhiên trong vòng lặp retry.</span></div>
  <div class="kv"><span class="k">Lock Lease &amp; Fencing Token (hạn thuê khoá &amp; thẻ hàng rào)</span><span class="v">Khoá có hạn thời gian (<code>locked_at</code>) để worker khác tiếp quản nếu tiến trình cũ chết, kèm <code>lock_token</code> kiểm ở mọi lần commit nhằm chặn worker cũ tỉnh dậy ghi đè.</span></div>
  <div class="kv"><span class="k">Clearing Account (tài khoản trung gian tạm giữ <code>payout_clearing</code>)</span><span class="v">Tài khoản nợ phải trả tạm giữ tiền giữa Pha 1 và Pha 3; bất kỳ số dư khác 0 quá hạn nào đều báo hiệu có lệnh chi bị kẹt.</span></div>
  <div class="kv"><span class="k">3-Way Reconciliation (đối soát 3 chiều)</span><span class="v">Quy trình đối chiếu hằng ngày giữa Sổ cái nội bộ ↔ Báo cáo quyết toán cổng thanh toán ↔ Sao kê tài khoản ngân hàng để chứng minh sổ khớp tiền thật.</span></div>
  <div class="kv"><span class="k">Cutoff Window &amp; T+1 Carry-Over (mốc giờ chốt &amp; hàng đợi chuyển ngày)</span><span class="v">Giao dịch ghi ngay sau mốc chốt ngày của cổng (vd 23:55) sẽ lên sao kê ngày D+1; được đưa vào hàng đợi carry-over và bắt buộc leo thang P1 nếu quá T+2 vẫn mất tích.</span></div>
  <div class="kv"><span class="k">Dual Write vs Outbox &amp; Saga (ghi kép so với Outbox &amp; Saga)</span><span class="v">Ghi kép dễ lệch khi sập giữa DB và hàng đợi/ngân hàng; Outbox commit sự kiện nguyên tử cùng DB, còn Saga xử lý lỗi hạ nguồn vĩnh viễn bằng bút toán bù trừ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>&quot;Giao đúng một lần&quot; qua mạng là bất khả thi; hệ thống tài chính đạt <strong>hiệu ứng chuyển tiền đúng một lần</strong> nhờ ghép thử lại ít-nhất-một-lần, idempotency đầu-cuối, sổ cái ACID và đối soát hằng ngày.</li>
  <li>Lưu bảng <code>idempotency_keys</code> thanh toán trong <strong>PostgreSQL</strong> (không phải Redis) trước hết vì <strong>tính nguyên tử ACID cùng sổ cái</strong> và không bao giờ bị đẩy khoá LRU — kèm lợi ích phụ là chi phí ổ SSD thấp hơn RAM nhiều lần khi giữ 7–30 ngày. Ở quy mô ≤300k/ngày, giữ bảng không phân vùng với <code>PRIMARY KEY (scope_key)</code> (tránh phân vùng kèm PK ghép làm mất uniqueness toàn cục) và bọc thêm ràng buộc <code>UNIQUE</code> nghiệp vụ vĩnh viễn vì khoá phía đối tác (vd ~24 giờ của Stripe) cuối cùng vẫn hết hạn.</li>
  <li>Middleware idempotency HTTP vẫn chi tiền hai lần nếu container sập (<code>Exited 137</code>) sau khi gọi ngân hàng và trước khi lưu response; cách sửa là <strong>Pha nguyên tử &amp; Điểm khôi phục</strong>, tài khoản trung gian <code>payout_clearing</code>, <strong>khoá hạ nguồn xác định</strong> (<code>payout:&lt;id&gt;</code>), lease kèm fencing <code>lock_token</code> và bút toán đảo Reversal khi ngân hàng từ chối vĩnh viễn.</li>
  <li>Tránh 2PC xuyên ngân hàng và microservices; dùng <strong>Transactional Outbox + Consumer luỹ đẳng</strong> và <strong>Saga kèm bù trừ</strong> (đào sâu phần lý thuyết ở khoá <a href="/courses/distributed-systems">Distributed Systems</a> Chương 8–9 sắp ra mắt).</li>
  <li>Chạy bộ máy <strong>Đối soát 3 chiều hằng ngày</strong> luỹ đẳng (Sổ cái ↔ Báo cáo Cổng ↔ Sao kê Ngân hàng): tách <code>TIMING_DIFF_T1</code> có leo thang T+2, hạch toán điều chỉnh <code>FEE_VARIANCE</code>, chạy auto-heal có chốt cho <code>MISSING_IN_LEDGER</code> đã xác thực, và báo P1 + đóng băng rút tiền với <code>MISSING_IN_STATEMENT</code>, <code>DUPLICATE_IN_LEDGER</code>, <code>UNRECORDED_CHARGEBACK</code>.</li>
  <li>Bài tiếp theo: dựng nhật ký kiểm toán bất biến, hạn mức ngày và móc chấm điểm chống gian lận ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Bài 8.4 — Nhật ký kiểm toán, hạn mức và móc chống gian lận</a>, rồi áp dụng Saga giữ chỗ → thanh toán → xác nhận ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-4-thanh-toan-giu-cho">Bài 9.4</a>.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency</span><span class="lc-sub">Bài viết kỹ thuật kinh điển về Pha nguyên tử (Atomic Phases), Điểm khôi phục (Recovery Points), lưu khoá chung CSDL ACID và thử lại an toàn trong hệ thanh toán.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library (xem bài: Timeouts, retries, and backoff with jitter)</span><span class="lc-sub">Thư viện kỹ thuật chính thức của AWS (gồm bài viết của Marc Brooker) hướng dẫn kết hợp timeout rõ ràng, exponential backoff có trần, jitter chống bão retry và tính luỹ đẳng trước khi bật thử lại.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking &amp; Concurrency Control</span><span class="lc-sub">Tài liệu gốc về khoá dòng, cập nhật có điều kiện và kỹ thuật chặn worker xác sống an toàn trong giao dịch PostgreSQL.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (node:sqlite, node:crypto &amp; node:perf_hooks)</span><span class="lc-sub">Tài liệu gốc cho các module SQLite tích hợp, băm SHA-256 và đo hiệu năng được dùng trong cả ba demo chạy thật của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.4 — Audit trails, limits and fraud hooks|||8.4 — Nhật ký kiểm toán, hạn mức và móc chống gian lận",
      slug: "sysd-8-4-kiem-toan",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế bảng nhật ký kiểm toán chỉ ghi thêm có chuỗi băm và mốc neo WORM, hệ thống hạn mức tiền theo ngày kết hợp cửa sổ trượt 24 giờ chống race condition, và móc chấm điểm rủi ro tiền phê duyệt với Shadow Mode và chính sách suy giảm an toàn.",
      content: `
${G08_4}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4 · Case study: payments and wallets</span>
<h2>A balanced ledger still leaks money without audit trails, monetary limits, and pre-approval fraud hooks</h2>
<p class="lead">Across <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>, you built a payment engine whose books balance to zero drift, whose webhooks never credit twice, and whose payouts survive crashes and reconcile with bank statements. Yet one huge question remains: <strong>what if a stolen account, a compromised admin, or a coordinated fraud ring drains 500,000,000 VND in perfectly valid, perfectly balanced transactions in 30 seconds — and then deletes the evidence?</strong> In this lesson, you will design the three safety rails that sit around every real financial core: <strong>append-only tamper-evident audit trails</strong>, <strong>race-proof daily and rolling-24h monetary limits</strong>, and <strong>synchronous pre-approval fraud scoring hooks</strong> with safe degradation and Shadow Mode.</p>

<h3>1. Why a balanced ledger is not enough: the three layers of financial defense</h3>
<p>A double-entry ledger answers <em>&quot;where did the money go?&quot;</em> — it does NOT answer <em>&quot;should this money be allowed to move right now?&quot;</em> or <em>&quot;who raised this user&apos;s limit at 02:00 AM and why?&quot;</em> Think of three everyday safeguards you already recognize from a physical bank branch and an airport:</p>
<ul>
  <li><strong>Sealed vault visitor logbook + tamper-proof CCTV (Append-Only Audit Trail):</strong> the cashier&apos;s accounting book records cash inflows and outflows, but the bank also keeps a numbered, pen-written visitor logbook where pages cannot be torn out. If someone changes a vault limit or approves an exception, investigators can prove <em>who</em> did it, <em>what</em> changed (before/after), and whether anyone later tried to alter the record.</li>
  <li><strong>ATM daily cash cap (Monetary Daily &amp; Rolling Limits):</strong> even if you hold 500,000,000 VND in your bank account, your ATM card caps daily cash withdrawals (for example, 20,000,000 VND/day). If your card and PIN are stolen at midnight, the blast radius is strictly bounded while you sleep.</li>
  <li><strong>Airport security screening before boarding (Pre-Approval Fraud Hook):</strong> before a passenger steps onto the plane, a fast gate inspects signals in seconds. Most travelers walk through the green lane (<code>ALLOW</code>); unusual baggage triggers a secondary check (<code>STEP_UP_CHALLENGE</code> — asking for an extra verification factor — or <code>MANUAL_REVIEW</code>); a watchlist match stops boarding immediately (<code>BLOCK</code>).</li>
</ul>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/authentication/learn?lessonSlug=auth-11-4-nhat-ky-kiem-toan">Authentication 11.4 — Audit logs: what to log and what NEVER to log</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-4-toan-ven-quyen">Logs A–Z 16.4 — Integrity and access control</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-3-kiem-toan-db">Logs A–Z 12.3 — Database access auditing</a>, and <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Rate limiting &amp; quotas</a>: basic secret/PII scrubbing, OS/DB audit basics, and HTTP request-per-second rate limiters. We will not repeat those foundations (nor the distributed HTTP rate-limiter mechanics from Chapter 5); instead, this lesson focuses on <strong>financial-core system design</strong>: atomic append-only audit tables with SHA-256 chains and external WORM anchors, race-free dual-window monetary quotas (<code>Reserve → Settle / Release</code>), and low-latency pre-approval risk hooks with False-Positive economics and Shadow Mode.</p></div>

<div class="note-ct"><strong>Real context on <code>cuongthai.com</code>:</strong> The same limit-design discipline already protects the AI gateway on <code>cuongthai.com</code>: per-user daily token caps with a <strong>hard-coded safe default</strong> even when an environment variable is forgotten, a <strong>two-tier daily spend cap</strong> (soft cap stops background jobs first; hard cap stops all traffic), background auto-generation turned <strong>OFF by default</strong>, and per-minute / per-day / per-IP anti-spam counters. When you move from an AI gateway to a real wallet or LabFlow fee/deposit payouts, the exact same principle applies — except every leaked dong is irreversible cash!</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gate 1 · Identity &amp; Idempotency</span><span class="lz-v">Verify session/JWT, claim the <code>Idempotency-Key</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>), and check edge/API request rate limits (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Lesson 5.2</a>) to shed dumb floods early.</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 2 · Pre-Approval Fraud Hook</span><span class="lz-v">Run synchronously within a strict <code>p99 &lt;= 120 ms</code> budget: hard denylist (&lt; 1 ms) → velocity &amp; behavioral rules → ML scorer with timeout → <code>ALLOW</code> / <code>STEP_UP_CHALLENGE</code> / <code>MANUAL_REVIEW</code> / <code>BLOCK</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 3 · Monetary Limit Reserve</span><span class="lz-v">Inside the same PostgreSQL ACID transaction as <code>LEDGER_RESERVED</code>, atomically reserve per-tx, calendar-day (<code>UTC+7</code>), and rolling-24h monetary quotas; settle on bank success or release on bank failure.</span></div>
  <div class="lz-layer"><span class="lz-k">Gate 4 · Append-Only Audit &amp; WORM</span><span class="lz-v">Write redacted before/after state, actor, reason code, and hash-chain link inside the same DB commit (zero fire-and-forget); export periodic hash anchors and cold partitions to immutable <strong>WORM</strong> (<em>Write-Once-Read-Many</em> — files cannot be edited or deleted until retention expires) Cloudflare R2 / Object Lock storage.</span></div>
</div>

<h3>2. Numbers first: 5-year audit storage, limit footprint, latency budget, and False Positive economics</h3>
<p>Before designing tables or writing rules, put numbers on three questions every architect gets asked in a design review: <em>&quot;Will an append-only audit table blow up our PostgreSQL disk in 5 years?&quot;</em>, <em>&quot;How many milliseconds can a synchronous fraud check afford?&quot;</em>, and <em>&quot;Why not just block every slightly suspicious transaction?&quot;</em></p>
<p>Run <strong>Demo 1</strong> (<code>chay/sysd-8-4-kiem-toan/01-uoc-luong-kiem-toan-han-muc-gian-lan.mjs</code>) across four scales — <code>cuongthai.com</code> (1,500 audit events/day), <strong>LabFlow AI across 50 universities</strong> (80,000/day), a mid-scale wallet/fintech (1,500,000/day), and a large payment gateway (8,000,000/day):</p>

<pre><code class="language-javascript">// chay/sysd-8-4-kiem-toan/01-uoc-luong-kiem-toan-han-muc-gian-lan.mjs (key formulas)
const pgBytesPerAudit = (AUDIT_ROW_BYTES + AUDIT_INDEX_BYTES) * PG_BLOAT_MULT; // 1,162.5 B/event
const totalHotGiB = (totalEvents * pgBytesPerAudit) / 1024 ** 3;
const costTiered = hotGiB * PG_SSD_USD_PER_GB_MO + coldCompressedGiB * R2_USD_PER_GB_MO;

// Part C: Economic cost = leaked fraud + false-positive lost margin (with churn) + challenge drop-off
const fraudLeakedVnd = grossFraudExposureVnd * (1 - p.recallPct / 100);
const fpLostRevenueVnd = genuineCount * (p.fprPct / 100) * profitPerGenuineTxVnd * FP_CHURN_MULT;
const challengeDropVnd = genuineCount * (p.challengeSharePct / 100) * (p.challengeConversionLossPct / 100) * profitPerGenuineTxVnd;</code></pre>

<div class="out">=== UOC LUONG NHAT KY KIEM TOAN, HAN MUC NGAY &amp; MOC CHONG GIAN LAN ===
Gia dinh audit: row=720B, index=210B, PG_fill=1.25x -&gt; 1162.5B/su kien
Gia dinh luu tru: 5 nam (12 thang nong PG + 48 thang lanh R2 nen 18%)
Gia dinh don gia: Managed PG SSD=$0.25/GiB-thang | R2=$0.015/GiB-thang ($0 egress) | Redis RAM=$15/GiB-thang

--- PHAN A: DUNG LUONG &amp; CHI PHI BANG AUDIT_LOGS CHI-GHI-THEM (5 NAM) ---
[cuongthai.com (1 VPS 6 GB)] — 1,500 su kien/ngay (2,737,500 dong / 5 nam)
  Giu nong 100% PG (5 nam): 2.96 GiB -&gt; $0.74/thang ($8.89/nam)
  Phan tang (12m PG + 48m R2): 0.59 GiB PG + 0.43 GiB R2 -&gt; $0.15/thang (tiet kiem 79.1%)
[LabFlow AI (50 truong)] — 80,000 su kien/ngay (146,000,000 dong / 5 nam)
  Giu nong 100% PG (5 nam): 158.07 GiB -&gt; $39.52/thang ($474.21/nam)
  Phan tang (12m PG + 48m R2): 31.61 GiB PG + 22.76 GiB R2 -&gt; $8.24/thang (tiet kiem 79.1%)
[Vi / Fintech tam trung] — 1,500,000 su kien/ngay (2,737,500,000 dong / 5 nam)
  Giu nong 100% PG (5 nam): 2963.79 GiB -&gt; $740.95/thang ($8891.37/nam)
  Phan tang (12m PG + 48m R2): 592.76 GiB PG + 426.79 GiB R2 -&gt; $154.59/thang (tiet kiem 79.1%)
[Cong thanh toan lon] — 8,000,000 su kien/ngay (14,600,000,000 dong / 5 nam)
  Giu nong 100% PG (5 nam): 15806.87 GiB -&gt; $3951.72/thang ($47420.62/nam)
  Phan tang (12m PG + 48m R2): 3161.37 GiB PG + 2276.19 GiB R2 -&gt; $824.49/thang (tiet kiem 79.1%)

--- PHAN B: BO NHO &amp; DIA CHO HAN MUC NGAY (PG 90 NGAY) + VAN TOC (REDIS 24H) ---
  cuongthai.com (1 VPS 6 GB)   | PG han muc 90d:   0.020 GiB ($0.01/thang) | Redis van toc 24h:     0.2 MiB ($0.00/thang)
  LabFlow AI (50 truong)       | PG han muc 90d:   0.603 GiB ($0.15/thang) | Redis van toc 24h:     7.3 MiB ($0.11/thang)
  Vi / Fintech tam trung       | PG han muc 90d:   9.052 GiB ($2.26/thang) | Redis van toc 24h:   109.9 MiB ($1.61/thang)
  Cong thanh toan lon          | PG han muc 90d:  45.262 GiB ($11.32/thang) | Redis van toc 24h:   549.3 MiB ($8.05/thang)

--- PHAN C: NGAN SACH DO TRE TIEN PHE DUYET &amp; BAI TOAN KINH TE FALSE POSITIVE ---
Ngan sach muc tieu p99 dong bo truoc khi duyet: &lt;= 120 ms (timeout ML: 100 ms)
  - Xac thuc + Idempotency claim (PG)                       :   8 ms
  - Kiem tra han muc ngay + rolling 24h (PG)                :   6 ms
  - Luat cung + doc tinh hieu van toc (Redis/Local)         :  18 ms
  - Cham diem mo hinh rui ro (ML scorer p99)                :  45 ms
  - Giu tien so cai (LEDGER_RESERVED) + ghi audit_logs (1 TX):  10 ms
  =&gt; Tong p99 uoc tinh: 87 ms (DAT NGAN SACH)
  =&gt; Neu ML cham 250 ms ma KHONG dat timeout 100 ms -&gt; p99 vot len 292 ms (nguy co nghen pool &amp; timeout cong!).

Mo phong kinh te 1,000,000 GD/thang (TB 400,000 VND, gian lan that 0.25% = 2,500 ca, phoi nhiem 1,000,000,000 VND/thang):
  [Khong co moc gian lan (cho qua 100%)]
    Gian lan lot luoi (100.0%): 1,000,000,000 VND | Chan nham khach that (0 ca): 0 VND | Roi bo o OTP/Challenge: 0 VND
    =&gt; TONG CHI PHI KINH TE THANG: 1,000,000,000 VND
  [Nguong gat (BLOCK &gt;= 45, khong Challenge | gia dinh minh hoa: recall=92%, FPR=1.5%)]
    Gian lan lot luoi (8.0%): 80,000,000 VND | Chan nham khach that (14,963 ca): 478,800,000 VND | Roi bo o OTP/Challenge: 0 VND
    =&gt; TONG CHI PHI KINH TE THANG: 558,800,000 VND
  [Nguong can bang (BLOCK &gt;= 80, Challenge 30-79 | gia dinh minh hoa: recall=86%, FPR=0.12%, challenge=1.2%, drop=18%)]
    Gian lan lot luoi (14.0%): 140,000,000 VND | Chan nham khach that (1,197 ca): 38,304,000 VND | Roi bo o OTP/Challenge: 34,473,600 VND
    =&gt; TONG CHI PHI KINH TE THANG: 212,777,600 VND</div>

<div class="callout warn"><p><strong>Explicit assumptions &amp; measurement note:</strong> Output above ran on the authoring machine (macOS arm64, Node v26.8.1). Every number in Parts A–C is an <strong>illustrative back-of-the-envelope modeling input, NOT an industry benchmark or empirical measurement</strong>: (1) Storage inputs: <code>720 B</code> audit row + <code>210 B</code> indexes, <code>1.25×</code> PG fill/WAL factor, <code>18%</code> zstd/gzip cold ratio, <code>$0.25/GiB-mo</code> Managed PG SSD vs <code>$0.015/GiB-mo</code> R2 vs <code>$15/GiB-mo</code> Managed Redis RAM. To calibrate Part A against your real PostgreSQL schema, insert ~100,000 representative rows into a staging table, run <code>SELECT pg_total_relation_size(&apos;audit_logs&apos;) / 100000.0;</code> (which includes heap, TOAST, and all indexes), and plug that measured bytes/row into <code>AUDIT_ROW_BYTES</code> (with <code>AUDIT_INDEX_BYTES=0 PG_BLOAT_MULT=1</code>). (2) Part C fraud-economics inputs: <code>4%</code> margin, <code>0.25%</code> fraud base rate, <code>2×</code> false-positive churn multiplier, strict rule <code>recall=92% / FPR=1.5%</code>, and balanced rule <code>recall=86% / FPR=0.12% / 1.2% genuine transactions challenged / 18% OTP drop-off</code>. These recall/FPR/challenge/drop-off rates are hand-picked to illustrate the trade-off — replace them with rates measured from your own Fraud Ops analyst labels and chargeback reports before tuning live thresholds!</p></div>

<p>Four design conclusions jump straight out of those numbers:</p>
<ol>
  <li><strong>Append-only audit tables are tiny on small/medium apps, and partitioning + R2 saves 79.1% at scale:</strong> under the modeled <code>(720 B + 210 B) × 1.25</code> row footprint (verify with <code>pg_total_relation_size(&apos;audit_logs&apos;)</code> on your real JSONB payload), 5 years of <code>cuongthai.com</code> audit logs is just <strong>2.96 GiB</strong> total (fits easily on the existing 6 GB RAM VPS!). Even LabFlow across 50 universities is <strong>31.61 GiB hot + 22.76 GiB cold ($8.24/month)</strong> when partitioned monthly and archived to Cloudflare R2 after 12 months. Never skip audit logs &quot;to save disk.&quot;</li>
  <li><strong>Monetary limit state is cheap enough to keep authoritative in PostgreSQL:</strong> even at <strong>900,000 active users/day</strong>, 90 days of daily monetary limit rows take only <strong>45.26 GiB ($11.32/month)</strong> on PostgreSQL SSD, while 24h velocity windows take <strong>549.3 MiB ($8.05/month)</strong> in Redis RAM. Keep the <em>authoritative</em> monetary cap in PostgreSQL ACID transactions; use Redis only for high-QPS short-window velocity signals.</li>
  <li><strong>Your fraud hook needs a hard timeout budget:</strong> with local checks + ledger commit taking ~<code>42 ms</code>, an ML model at <code>45 ms</code> p99 stays comfortably inside <code>120 ms</code> (<code>87 ms</code> total). Without a hard <code>100 ms</code> timeout, an ML tail spike to <code>250 ms</code> pushes checkout to <code>292 ms</code> and — if you foolishly opened a DB transaction beforehand — exhausts your PostgreSQL pool by Little&apos;s Law (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>)!</li>
  <li><strong>False Positives can cost MORE than the fraud you stop:</strong> look at Part C under our illustrative assumptions. The aggressive <code>BLOCK &gt;= 45</code> rule (assumed 92% recall, 1.5% FPR) leaks only 80M VND of fraud, yet wrongly blocks <strong>14,963 real customers</strong> — destroying <strong>478.8M VND</strong> in modeled margin and repeat business (total modeled cost <strong>558.8M VND</strong>). Adding a middle <strong>Step-Up Challenge</strong> band (<code>30–79</code>) and reserving hard <code>BLOCK</code> for <code>&gt;= 80</code> (assumed 86% recall, 0.12% FPR, 1.2% challenged, 18% drop-off) cuts modeled monthly loss by more than half to <strong>212.8M VND</strong> — substitute your own Fraud Ops label metrics to find your real optimum!</li>
</ol>

<h3>3. Append-only audit trails: schema, immutability, PII redaction, hash chains, and WORM anchors</h3>
<p>Many junior engineers confuse three completely different data stores and try to cram them into one log file or one table. Keep their jobs crystal clear:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Application / Debug Logs</th>
      <th>Double-Entry Ledger (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>)</th>
      <th>Append-Only Audit Trail (This Lesson)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Question answered</strong></td>
      <td>Why did endpoint X throw 500 or run slow?</td>
      <td>How much money sits in every account right now?</td>
      <td>Who changed what sensitive state, from where, with what authorization, and was history tampered with?</td>
    </tr>
    <tr>
      <td><strong>Typical events</strong></td>
      <td>HTTP latency, stack traces, cache hit/miss</td>
      <td>Balanced DEBIT/CREDIT money entries</td>
      <td>Limit overrides, KYC tier changes, manual refunds, fraud blocks, payout approvals, role grants</td>
    </tr>
    <tr>
      <td><strong>Delivery guarantee</strong></td>
      <td>Best-effort (sampling &amp; log drops OK)</td>
      <td>Strict PostgreSQL ACID transaction</td>
      <td><strong>Same ACID transaction</strong> as the state change (zero silent loss!)</td>
    </tr>
    <tr>
      <td><strong>Retention &amp; tamper proof</strong></td>
      <td>7–30 days; mutable rotation</td>
      <td>5–10 years; append-only + Reversals</td>
      <td>5–7+ years; append-only + SHA-256 chain + external WORM anchor</td>
    </tr>
  </tbody>
</table>

<p>How do you make an audit table genuinely <strong>append-only</strong> and <strong>tamper-evident</strong> instead of a pinky promise? You stack four independent layers of protection:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1 · Atomic + Redacted</span><span class="lz-t">Same TX &amp; Allowlist</span><span class="lz-d">Write <code>audit_logs</code> inside the exact same PostgreSQL <code>BEGIN ... COMMIT</code> as the money/policy change. Run a strict redactor first so CVV, passwords, JWTs, and national IDs never touch disk.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2 · DB Permissions</span><span class="lz-t">Least Privilege + Triggers</span><span class="lz-d">Keep table owner (<code>migration_owner</code>) strictly separate from runtime <code>app_writer</code> (<code>INSERT, SELECT</code> only), and apply <code>REVOKE/GRANT</code> + triggers to <strong>every child partition</strong>. Triggers only stop accidental SQL <code>UPDATE/DELETE</code> — they do NOT block <code>DROP TABLE</code>, <code>DETACH/DROP PARTITION</code>, direct child-partition <code>TRUNCATE</code>, or an owner/superuser running <code>DISABLE TRIGGER</code>; defending against owner/superuser compromise is Layer 3 + Layer 4&apos;s job.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3 · Hash Chain</span><span class="lz-t">SHA-256 Linking</span><span class="lz-d">Lock the chain tip row (<code>audit_chain_tips FOR UPDATE</code>), increment <code>chain_seq</code>, and store <code>entry_hash = SHA256(prev_hash || canonical_fields)</code>. Editing or deleting a past row breaks the hash match immediately at that sequence number and every row after it.</span></div>
  <div class="lz-step"><span class="lz-k">Layer 4 · External Anchor</span><span class="lz-t">WORM Snapshot to R2</span><span class="lz-d">Every hour (or tighter), export <code>(anchor_ts, last_seq, tip_hash)</code> + detached old partitions to an immutable <strong>WORM (Write-Once-Read-Many)</strong> bucket with Object Lock in a <em>separate account</em> where app/DB credentials cannot overwrite or delete. Exposure window equals the anchoring interval (hourly ⇒ at most 1 hour of unanchored tail).</span></div>
</div>

<p>Below is the production PostgreSQL DDL combining monthly range partitioning, an explicit <code>audit_chain_tips</code> + <code>chain_seq</code> ordering structure, separate roles, and abort triggers (note: this PostgreSQL DDL is illustrative and not executed directly in this sandbox because no PostgreSQL daemon runs here; equivalent trigger + redaction + hash-chain + external-anchor verification runs live on <code>node:sqlite</code> in Demo 2 right below):</p>

<pre><code class="language-sql">-- Production PostgreSQL DDL (illustrative — equivalent logic runs on node:sqlite in Demo 2)
-- Note: locking one global row in audit_chain_tips serializes audit inserts;
-- when PEAK audit writes approach ~500 writes/s, shard chain_scope (e.g. 16 buckets) or use Merkle roots!

-- 1) Dedicated tip table: SELECT ... FOR UPDATE prevents concurrent TXs from forking the chain
CREATE TABLE audit_chain_tips (
  chain_scope     TEXT PRIMARY KEY,                   -- 'global' or 'shard:00'..'shard:15'
  last_seq        BIGINT NOT NULL DEFAULT 0,
  tip_hash        CHAR(64) NOT NULL
);

CREATE TABLE audit_logs (
  audit_id        BIGINT GENERATED ALWAYS AS IDENTITY,
  occurred_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  chain_scope     TEXT NOT NULL DEFAULT 'global',
  chain_seq       BIGINT NOT NULL,                    -- strictly monotonic per chain_scope (from audit_chain_tips)
  actor_id        TEXT NOT NULL,
  actor_type      TEXT NOT NULL CHECK (actor_type IN ('USER','ADMIN','SYSTEM')),
  impersonator_id TEXT,                               -- ticket/approver when admin acts on behalf
  action          TEXT NOT NULL,
  resource_type   TEXT NOT NULL,
  resource_id     TEXT NOT NULL,
  reason_code     TEXT,
  request_id      TEXT NOT NULL,
  ip_hash         TEXT,                               -- salted hash or truncated IP per privacy policy
  before_state    JSONB,                              -- ALWAYS redacted before INSERT
  after_state     JSONB NOT NULL,
  prev_hash       CHAR(64) NOT NULL,
  entry_hash      CHAR(64) NOT NULL,
  PRIMARY KEY (occurred_at, audit_id),
  -- PostgreSQL requires partition key (occurred_at) in UNIQUE constraints on partitioned tables;
  -- on an unpartitioned Stage 1 table, use UNIQUE (chain_scope, chain_seq) + UNIQUE (chain_scope, prev_hash)
  UNIQUE (chain_scope, chain_seq, occurred_at)
) PARTITION BY RANGE (occurred_at);

CREATE INDEX idx_audit_resource ON audit_logs (resource_type, resource_id, occurred_at DESC);
CREATE INDEX idx_audit_actor    ON audit_logs (actor_id, occurred_at DESC);

-- Inside the SAME TX as the state mutation: lock tip -&gt; compute hash -&gt; insert -&gt; advance tip
-- SELECT last_seq, tip_hash FROM audit_chain_tips WHERE chain_scope = $1 FOR UPDATE;
-- INSERT INTO audit_logs (..., chain_scope, chain_seq, prev_hash, entry_hash) VALUES (..., $1, last_seq + 1, tip_hash, $new_hash);
-- UPDATE audit_chain_tips SET last_seq = last_seq + 1, tip_hash = $new_hash WHERE chain_scope = $1;

-- Separate runtime role (table owner is migration_owner, NOT app_writer!)
-- IMPORTANT: apply REVOKE/GRANT and BEFORE TRUNCATE triggers to EVERY child partition on creation!
REVOKE ALL ON audit_logs FROM app_writer;
GRANT SELECT, INSERT ON audit_logs TO app_writer;
REVOKE ALL ON audit_chain_tips FROM app_writer;
GRANT SELECT, UPDATE ON audit_chain_tips TO app_writer;

CREATE OR REPLACE FUNCTION forbid_audit_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'AUDIT_APPEND_ONLY: % is forbidden on audit_logs', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_no_ud BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION forbid_audit_mutation();
CREATE TRIGGER trg_audit_no_trunc BEFORE TRUNCATE ON audit_logs
  FOR EACH STATEMENT EXECUTE FUNCTION forbid_audit_mutation();
-- Note: Layer 2 triggers block accidental SQL UPDATE/DELETE; they do NOT block DROP TABLE,
-- DETACH/DROP PARTITION, direct child-partition TRUNCATE, or owner/superuser DISABLE TRIGGER.
-- Defending against owner/superuser tampering requires Layer 3 (hash chain) + Layer 4 (external WORM anchor).</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting an internal-only hash chain (without an External Anchor), assuming an anchor protects unanchored tail rows, OR redacting short secrets like CVV with <code>tail=last4</code>!</strong> Three bugs bite real teams constantly: (1) If an attacker steals database superuser credentials, they can drop the trigger, alter row #3, and <em>recompute every hash from #3 to the end</em> — an internal-only verifier will report <code>VALID</code>! Comparing the chain tip against an <strong>External Anchor</strong> exported to a separate-account WORM bucket (with Object Lock so app/DB keys cannot overwrite or delete it) catches rewrites of all rows <em>prior to the last anchor</em>. Remember, however, that any unanchored tail inserted <em>after</em> the most recent anchor remains exposed until the next export — so your risk window equals your anchor interval (hourly ⇒ max 1 hour; anchor more frequently to shrink it). (2) Showing the last 4 digits is safe for a 16-digit card PAN (<code>[MASKED:last4=4242]</code>), as permitted under PCI DSS masking rules — never apply <code>last4</code> generically to 3-digit <code>cvv</code>, <code>password</code>, <code>jwt</code>, or <code>cccd</code>, or you will literally log the entire CVV in plaintext!</p></div>

<p>Run <strong>Demo 2 (Part 1)</strong> (<code>chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs</code>) to watch every single layer in action — redaction, DB-level trigger blocks, Attack A (single-row edit), and Attack B (full superuser chain rewrite caught ONLY by the External Anchor):</p>

<pre><code class="language-javascript">// chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs (Part 1 excerpt)
const FULL_REDACT_KEYS = new Set(['cvv', 'password', 'jwt', 'token', 'cccd', 'secret']);
function redactPayload(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const lk = k.toLowerCase();
    if (lk === 'card_number') out[k] = &#96;[MASKED:last4=&#36;{String(v).slice(-4)}]&#96;;
    else if (FULL_REDACT_KEYS.has(lk)) out[k] = '[REDACTED]';
    else out[k] = typeof v === 'object' ? redactPayload(v) : v;
  }
  return out;
}
// Verifier checks BOTH internal hash continuity AND external WORM anchor
if (expectedExternalAnchor &amp;&amp; prev !== expectedExternalAnchor) {
  return { ok: false, reason: 'EXTERNAL_ANCHOR_MISMATCH ...' };
}</code></pre>

<div class="out">=== PHAN 1: BANG AUDIT_LOGS CHI-GHI-THEM, CHE PII &amp; CHUOI BAM CHONG SUA LEN ===
Che PII/bi mat truoc khi ghi:
  seq=1 (WALLET_TOPUP_CONFIRMED): {"amount_vnd":5000000,"card_number":"[MASKED:last4=4242]","cvv":"[REDACTED]"}
  seq=4 (PAYOUT_APPROVED): {"amount_vnd":12000000,"risk_score":12,"token":"[REDACTED]"}
Chan sua/xoa muc DB: AUDIT_APPEND_ONLY: UPDATE is forbidden on audit_logs
Chan sua/xoa muc DB: AUDIT_APPEND_ONLY: DELETE is forbidden on audit_logs
Kiem chuoi bam ban dau: VALID (5/5 dong) | External Anchor = 140937e01f1a7e0a...
Tan cong A (sua len 1 dong #3): ok=false | TAMPER_DETECTED tai seq=3 (noi dung da bi sua, hash tinh lai khong khop)
Tan cong B (tinh lai ca chuoi bam #3-&gt;#5):
  - Chi kiem noi bo (khong moc neo ngoai): ok=true (BI QUA MAT!)
  - Kiem doi chieu External Anchor (R2 WORM): ok=false | EXTERNAL_ANCHOR_MISMATCH (chuoi noi bo da bi tinh lai toan bo, khac moc neo R2/WORM!)</div>

<p>Note a subtle concurrency trade-off with hash chains: locking the single <code>global</code> row in <code>audit_chain_tips</code> via <code>SELECT ... FOR UPDATE</code> prevents concurrent transactions from forking the chain, but it also serializes audit inserts on one chain tip (just like a Hot Account in <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>!). Do the math carefully before over-engineering: <strong>1.5M–8M events/day is only ~17–93 audit writes/sec on average</strong>, and a single global chain handles up to <strong>a few hundred audit writes/sec</strong> comfortably. Keep peak bursts in mind, though — flash-sale or settlement peaks are often <strong>~5–10× the daily average</strong> (so an 8M/day gateway averaging ~93/s can burst near ~500–900 writes/s). Only when your <em>peak</em> audit write rate nears that <strong>~500 writes/sec</strong> serialization ceiling should you shard chains (e.g., 16 buckets keyed by <code>hash(actor_id) % 16</code>) or batch-compute a <strong>Merkle tree root</strong> (<em>a single summary hash computed bottom-up as a binary hash tree over a batch of immutable rows, so changing any single row changes the root</em>) every minute — preserving full tamper evidence without single-row lock contention!</p>

<h3>4. Daily monetary limits: KYC tiers, TOCTOU races, midnight bursts, and Atomic Reserve / Release</h3>
<p>HTTP rate limiters from <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chapter 5 (Lessons 5.1–5.3)</a> count <em>requests per second</em> (&quot;max 60 req/min&quot;). Monetary limits count <strong>cumulative currency value across time windows</strong> — and they behave completely differently. A single attacker sending just <em>two</em> HTTP requests of 50,000,000 VND easily passes a 60 req/min rate limiter, yet empties your entire payout balance!</p>
<p>In real wallets and fintech platforms, monetary limits are layered by <strong>KYC tier</strong> (Know Your Customer — identity verification level) plus a <strong>platform-wide circuit breaker</strong>:</p>

<table>
  <thead>
    <tr>
      <th>KYC Tier</th>
      <th>Per-Tx Cap (VND)</th>
      <th>Calendar Day Cap (UTC+7)</th>
      <th>Rolling 24h Cap (VND)</th>
      <th>Monthly Cap (VND)</th>
      <th>Typical Use Case</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>UNVERIFIED</code></td>
      <td>500,000</td>
      <td>1,000,000</td>
      <td>1,200,000</td>
      <td>5,000,000</td>
      <td>New student buying courses (no cash payout allowed)</td>
    </tr>
    <tr>
      <td><code>BASIC</code> (Email + Phone)</td>
      <td>3,000,000</td>
      <td>5,000,000</td>
      <td>6,000,000</td>
      <td>30,000,000</td>
      <td>LabFlow equipment deposit refunds / small wallet</td>
    </tr>
    <tr>
      <td><code>VERIFIED</code> (eKYC + Bank Match)</td>
      <td>20,000,000</td>
      <td>50,000,000</td>
      <td>60,000,000</td>
      <td>300,000,000</td>
      <td>Verified course instructors / regular payouts</td>
    </tr>
    <tr>
      <td><code>PLATFORM_GLOBAL</code> (Circuit Breaker)</td>
      <td>—</td>
      <td>2,000,000,000</td>
      <td>2,500,000,000</td>
      <td>—</td>
      <td>Auto-pauses ALL automated payouts if a bug or hack triggers runaway cash drain!</td>
    </tr>
  </tbody>
</table>

<p>Three classic implementation mistakes break naive daily limits on day one of production:</p>
<ol>
  <li><strong>TOCTOU Race Condition (Time-of-Check to Time-of-Use):</strong> code runs <code>SELECT SUM(amount) FROM payouts WHERE ...</code>, checks <code>used + 2,000,000 &lt;= 5,000,000</code> in Node.js, and only then inserts. An attacker fires 4 concurrent requests in 1 millisecond (using <code>Promise.all</code> or HTTP/2 multiplexing): all 4 read <code>used = 0</code>, all 4 pass, and <strong>8,000,000 VND</strong> leaves on a 5,000,000 VND cap!</li>
  <li><strong>Midnight Boundary Burst + Wrong Timezone:</strong> checking only calendar day lets an attacker withdraw 5,000,000 VND at <code>23:59:50+07:00</code> and another 5,000,000 VND at <code>00:00:05+07:00</code> — draining <strong>10,000,000 VND in 15 seconds</strong>! Worse, if your server computes day boundaries in <code>UTC</code> instead of <code>Asia/Ho_Chi_Minh (UTC+7)</code>, Vietnamese users see their &quot;daily limit&quot; mysteriously reset at 07:00 AM! Fixing both requires checking <strong>Calendar Day (UTC+7) AND Rolling 24-hour Window</strong> together.</li>
  <li><strong>Permanent Quota Poisoning vs Uncounted In-Flight Payouts:</strong> if you count a payout only <em>after</em> the bank succeeds, parallel in-flight payouts bypass the cap; if you permanently add to <code>used</code> <em>before</em> calling the bank and the bank rejects an invalid account number, the user loses their daily quota for nothing!</li>
</ol>

<p>The clean production pattern mirrors Phase 1 &amp; Phase 3 of <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>: <strong>Atomic Reserve → Settle / Release</strong> on a dedicated <code>daily_limit_usage</code> row locked inside the same PostgreSQL transaction as <code>LEDGER_RESERVED</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Atomic Reserve</span><span class="lz-t">Lock Row &amp; Check 2 Windows</span><span class="lz-d">Inside Phase 1 TX: upsert + lock <code>daily_limit_usage (account_id, limit_key, day_vn)</code> with <code>FOR UPDATE</code>. Check <code>settled + reserved + amt &lt;= daily_cap</code> AND rolling-24h <code>SUM &lt;= rolling_cap</code>. Increment <code>reserved_minor</code> + insert <code>limit_reservations</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · External Call</span><span class="lz-t">No DB Lock Held</span><span class="lz-d">Commit TX fast (~6 ms) and call the bank API. Concurrent requests immediately see the increased <code>reserved_minor</code> and cannot sneak past the cap!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3a · Bank Succeeded</span><span class="lz-t">SETTLED</span><span class="lz-d">Move <code>reserved_minor -= amt</code>, <code>settled_minor += amt</code>, mark reservation <code>SETTLED</code> in the same TX as ledger settlement.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3b · Bank Failed</span><span class="lz-t">RELEASED</span><span class="lz-d">Decrement <code>reserved_minor -= amt</code>, mark reservation <code>RELEASED</code> alongside the ledger Reversal so the user can retry with the right bank account without losing quota.</span></div>
</div>

<p>Here is the exact PostgreSQL atomic reserve pattern for Step 1 checking <strong>all three caps</strong> (per-tx, calendar day UTC+7, and rolling 24h) inside one transaction (illustrative SQL — equivalent logic runs on <code>node:sqlite</code> using <code>BEGIN IMMEDIATE</code> in Demo 2 Part 2). Notice why we use <code>INSERT ... (0, 0) ON CONFLICT DO NOTHING</code> followed by a conditional <code>UPDATE ... WHERE</code> instead of putting <code>$3</code> directly into <code>INSERT ... ON CONFLICT DO UPDATE ... WHERE</code>: in PostgreSQL, the <code>WHERE</code> clause of <code>ON CONFLICT DO UPDATE</code> executes <strong>only on the UPDATE branch</strong> — the very first request of the day takes the <code>INSERT</code> branch and would bypass the cap completely!</p>

<pre><code class="language-sql">-- Production PostgreSQL atomic dual-window limit reserve (illustrative — equivalent in Demo 2)
-- Run inside the SAME ACID transaction as LEDGER_RESERVED (Lesson 8.3 Phase 1)
-- Params: $1=account_id, $2=limit_key, $3=amount_minor, $4=daily_cap, $5=per_tx_cap, $6=rolling_24h_cap, $7=reservation_id

-- 1) Lock parent key per (account_id, limit_key) so even 23:59:59 vs 00:00:01 serialize cleanly
SELECT 1 FROM account_limit_locks
WHERE account_id = $1 AND limit_key = $2
FOR UPDATE;

-- 2) Check Rolling 24h window while holding the account lock
SELECT COALESCE(SUM(amount_minor), 0) AS rolling_used
FROM limit_reservations
WHERE account_id = $1
  AND limit_key = $2
  AND status IN ('RESERVED', 'SETTLED')
  AND created_at &gt; now() - interval '24 hours';
-- In app/PLpgSQL: if rolling_used + $3 &gt; $6 =&gt; ROLLBACK (ROLLING_24H_LIMIT_EXCEEDED)

-- 3) Ensure today's row (UTC+7) exists at 0 before conditional UPDATE (safe on first tx of the day!)
INSERT INTO daily_limit_usage (account_id, limit_key, day_vn, settled_minor, reserved_minor)
VALUES ($1, $2, (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 0, 0)
ON CONFLICT (account_id, limit_key, day_vn) DO NOTHING;

-- 4) Conditionally reserve: checks per-tx cap ($5) AND calendar-day cap ($4) on EVERY request
UPDATE daily_limit_usage
SET reserved_minor = reserved_minor + $3
WHERE account_id = $1
  AND limit_key = $2
  AND day_vn = (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
  AND $3 &gt; 0
  AND $3 &lt;= $5                                      -- per-tx cap check
  AND settled_minor + reserved_minor + $3 &lt;= $4     -- calendar-day cap check
RETURNING settled_minor, reserved_minor;
-- If 0 rows returned =&gt; PER_TX_LIMIT_EXCEEDED or DAILY_LIMIT_EXCEEDED (ROLLBACK immediately!)

-- 5) Record the reservation row in the SAME TX so future rolling-24h checks see it immediately
INSERT INTO limit_reservations (reservation_id, account_id, limit_key, day_vn, amount_minor, status, created_at)
VALUES ($7, $1, $2, (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, $3, 'RESERVED', now());</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — keeping monetary daily limits ONLY in Redis, OR forgetting to lock across the midnight boundary!</strong> Two subtle failure modes: (1) Redis is great for fast pre-filter velocity counters (Chapter 5), but if Redis restarts without AOF sync, fails over asynchronously, or evicts keys under memory pressure, a user&apos;s daily spend counter silently resets to <strong>0 VND</strong> — letting attackers drain double! Always enforce authoritative money caps in PostgreSQL ACID rows. (2) If you only lock the row <code>(account_id, limit_key, day_vn)</code>, two requests arriving at <code>23:59:59.990</code> and <code>00:00:00.010</code> lock <em>two different day rows</em> and can race past the rolling-24h check! Serializing on a parent <code>account_limit_locks (account_id, limit_key)</code> row (or PostgreSQL advisory lock <code>pg_advisory_xact_lock</code>) closes that cross-midnight race completely.</p></div>

<p>Now inspect <strong>Demo 2 (Part 2)</strong> output — watching both naive bugs break, then seeing the Dual-Window Atomic Reserve/Settle/Release engine enforce cumulative caps, refund quota on bank failure, and stop the 15-second midnight burst. <em>(Honest runtime note: because <code>node:sqlite</code> runs synchronously on a single connection, Scenario 1 simulates the sequential outcome after PostgreSQL&apos;s <code>FOR UPDATE</code> serializes concurrent callers — proving the cumulative dual-window logic rather than real multi-socket lock contention; Practice step 2 explains how to verify real parallel contention with <code>Promise.all</code> on PostgreSQL!)</em></p>

<pre><code class="language-javascript">// chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs (Part 2 excerpt)
// Inside BEGIN IMMEDIATE: check calendar day (UTC+7) AND rolling 24h window atomically
const dayUsed = dayRow.settled_minor + dayRow.reserved_minor;
if (dayUsed + amountMinor &gt; DAILY_LIMIT_VND) {
  db.exec('ROLLBACK');
  return { ok: false, code: 'DAILY_LIMIT_EXCEEDED', ... };
}
const rolling = db.prepare(
  "SELECT COALESCE(SUM(amount_minor), 0) AS total FROM limit_reservations " +
  "WHERE account_id = ? AND limit_key = ? AND status IN ('RESERVED','SETTLED') AND created_at_ms &gt; ?"
).get(accountId, limitKey, windowStartMs);
if (rolling.total + amountMinor &gt; ROLLING_24H_LIMIT_VND) {
  db.exec('ROLLBACK');
  return { ok: false, code: 'ROLLING_24H_LIMIT_EXCEEDED', ... };
}</code></pre>

<div class="out">=== PHAN 2: HAN MUC TIEN (PER-TX=3,000,000 | NGAY UTC+7=5,000,000 | ROLLING 24H=6,000,000 VND) ===
-- [Ban ngay tho] Mo phong 4 request 2,000,000 VND doc cung luc (khong khoa dong) --
  Req #1: doc used=0 &lt;= han muc -&gt; DUYET! (tong da chi: 2,000,000 VND)
  Req #2: doc used=0 &lt;= han muc -&gt; DUYET! (tong da chi: 4,000,000 VND)
  Req #3: doc used=0 &lt;= han muc -&gt; DUYET! (tong da chi: 6,000,000 VND)
  Req #4: doc used=0 &lt;= han muc -&gt; DUYET! (tong da chi: 8,000,000 VND)
  =&gt; HAU QUA TOCTOU: Chi mat 8,000,000 VND / han muc 5,000,000 VND (vuot +3,000,000 VND!)
-- [Ban ngay tho] Bung no qua moc nua dem (chi kiem calendar day) --
  2026-12-06T23:59:50+07:00 (ngay 2026-12-06): DUYET 5,000,000 VND
  2026-12-07T00:00:05+07:00 (ngay 2026-12-07): DUYET 5,000,000 VND
  =&gt; HAU QUA BOUNDARY BURST: Rut 10,000,000 VND chi trong 15 giay (gap 2.0x han muc ngay)!

-- [Ban chuan production] 2 cua so (Ngay UTC+7 + Rolling 24h) + Atomic Reserve / Settle / Release --
Kich ban 1: 4 request 2,000,000 VND lien tiep (mo phong ket qua sau khi FOR UPDATE tuan tu hoa, han muc ngay 5,000,000):
  Req #1: SETTLED 2,000,000 VND | ngay=2,000,000 | rolling24h=2,000,000
  Req #2: SETTLED 2,000,000 VND | ngay=4,000,000 | rolling24h=4,000,000
  Req #3: TU CHOI [DAILY_LIMIT_EXCEEDED] (ngay 2026-12-06 da dung+giu=4,000,000, con lai=1,000,000 VND)
  Req #4: TU CHOI [DAILY_LIMIT_EXCEEDED] (ngay 2026-12-06 da dung+giu=4,000,000, con lai=1,000,000 VND)
Kich ban 2: Giu 1,000,000 VND -&gt; ngan hang tu choi -&gt; Release tra lai han muc:
  Buoc 1 (Reserve): ok=true | ngay da giu+dung=5,000,000 VND
  Buoc 2 (Bank fail -&gt; Release): settled=4,000,000, reserved=0 -&gt; tra lai han muc tam giu!
  Buoc 3 (Thu lai voi STK dung): ok=true | ngay=5,000,000 VND (khong bi oan han muc!)
Kich ban 3: Chong bung no nua dem (usr_binh rut 3M luc 23:59:50 + 3M luc 00:00:05 + 1M luc 00:00:20):
  2026-12-06T23:59:50+07:00 (3,000,000 VND): DUYET | ngay 2026-12-06=3,000,000 | rolling24h=3,000,000
  2026-12-07T00:00:05+07:00 (3,000,000 VND): DUYET | ngay 2026-12-07=3,000,000 | rolling24h=6,000,000
  2026-12-07T00:00:20+07:00 (1,000,000 VND): TU CHOI [ROLLING_24H_LIMIT_EXCEEDED] (rolling 24h da dung=6,000,000, con lai=0 VND)</div>

<h3>5. Pre-approval fraud scoring hooks: synchronous signals, 4-tier decisions, degradation, and Shadow Mode</h3>
<p>Limits stop a single account from bleeding dry, but clever attackers stay <em>under</em> the limit: they spin up 40 fresh accounts, run <strong>carding</strong> (<em>testing batches of stolen card numbers with tiny 20,000 VND charges to find live cards</em>), split withdrawals into 4,900,000 VND chunks just below a 5,000,000 VND review threshold (<strong>structuring / smurfing</strong>), or deposit with a stolen card and immediately cash out to a <strong>mule account</strong> (<em>a rented or recruited bank/wallet account used to receive and forward stolen money</em>). That is why every payment system inserts a <strong>Pre-Approval Fraud Hook</strong> synchronously <em>before</em> reserving ledger funds or calling the bank:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · &lt; 1 ms</span><span class="lz-t">Hard Lists (Short-Circuit)</span><span class="lz-d">Check <code>denylist</code> (confirmed mule bank accounts, carding emulator devices, banned IPs) and <code>allowlist</code> (internal settlement accounts). A denylist hit returns <code>BLOCK (100)</code> immediately without touching ML!</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · &lt; 20 ms</span><span class="lz-t">Velocity &amp; Behavioral Rules</span><span class="lz-d">Fetch fast counters from Redis/local store (tx/5min, near-threshold structuring count, new account age, new device + high amount, rapid deposit-to-cashout ratio, 4× amount spike) and sum deterministic points.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · &lt;= 100 ms</span><span class="lz-t">ML Risk Scorer + Timeout</span><span class="lz-d">Call the ML scoring service with a strict <code>AbortController</code> timeout (e.g., 100 ms). If it times out, apply the <strong>direction-aware degradation policy</strong> — and NEVER downgrade an already-triggered local <code>BLOCK</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Persist &amp; Act</span><span class="lz-t">4-Tier Decision + Audit</span><span class="lz-d">Map final <code>0–100</code> score to <code>ALLOW</code>, <code>STEP_UP_CHALLENGE</code>, <code>MANUAL_REVIEW</code>, or <code>BLOCK</code>. Log full reasons + <code>ruleset_version</code> internally; return only a safe generic message externally; run candidate rules in parallel <strong>Shadow Mode</strong>.</span></div>
</div>

<p>Never treat fraud as a binary <code>ALLOW / BLOCK</code> switch — and never apply the same timeout fallback to inbound sales and outbound cash wires! Trace how every transaction branches across the <strong>4 decision gates</strong> (first checking Denylist/hard rules, then mapping the final score — or applying direction-aware degradation if ML exceeds <code>100 ms</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Branch 1 · Score 0–29</span><span class="lz-t">ALLOW (Green Lane)</span><span class="lz-d">No denylist hit and score <code>&lt; 30</code> (or ML timeout on small inbound purchase <code>&lt;= 1M VND</code> with clean local rules) ⇒ proceed directly to Limit Reserve + <code>LEDGER_RESERVED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Branch 2 · Score 30–59</span><span class="lz-t">STEP_UP_CHALLENGE</span><span class="lz-d">Moderate risk (or ML timeout on outbound payout <code>&lt; 2M VND</code>) ⇒ pause before touching the ledger; require OTP, <strong>WebAuthn/Passkey</strong> (<em>device biometric or hardware key</em>), or <strong>3DS2</strong> (<em>issuing-bank cardholder authentication</em>).</span></div>
  <div class="lz-step"><span class="lz-k">Branch 3 · Score 60–79</span><span class="lz-t">MANUAL_REVIEW</span><span class="lz-d">High risk (or ML timeout on outbound payout <code>&gt;= 2M VND</code>) ⇒ park funds in <code>liability:risk_hold</code> with an explicit <code>expires_at</code> SLA and route to the Fraud Ops queue.</span></div>
  <div class="lz-step"><span class="lz-k">Branch 4 · Score 80–100</span><span class="lz-t">BLOCK (Hard Stop)</span><span class="lz-d">Denylist match or score <code>&gt;= 80</code> (even during ML timeout, local <code>BLOCK</code> is never downgraded!) ⇒ reject with generic message; record full <code>reasons_json</code> in <code>fraud_evaluations</code> + <code>audit_logs</code>.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Score / Condition</th>
      <th>Decision</th>
      <th>User Experience</th>
      <th>System / Ledger Action</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>0 – 29</code></td>
      <td><code>ALLOW</code></td>
      <td>Instant approval, zero friction</td>
      <td>Proceed to Limit Reserve + <code>LEDGER_RESERVED</code> + Bank/Gateway call.</td>
    </tr>
    <tr>
      <td><code>30 – 59</code></td>
      <td><code>STEP_UP_CHALLENGE</code></td>
      <td>Prompt for OTP, WebAuthn/Passkey (device biometric/security key), or 3DS2 (3-D Secure 2 bank check)</td>
      <td>Pause before money moves; once challenge passes, retry with a signed challenge token.</td>
    </tr>
    <tr>
      <td><code>60 – 79</code></td>
      <td><code>MANUAL_REVIEW</code></td>
      <td>&quot;Under security check (est. &lt;= 15 min)&quot;</td>
      <td>Hold funds in <code>liability:risk_hold</code>; push ticket to Fraud Ops queue with SLA + auto-expire/release.</td>
    </tr>
    <tr>
      <td><code>80 – 100</code> or Denylist</td>
      <td><code>BLOCK</code></td>
      <td>Generic refusal (never leak which rule fired!)</td>
      <td>Reject without moving money; write full rule breakdown + <code>ruleset_version</code> to <code>fraud_evaluations</code> + <code>audit_logs</code>.</td>
    </tr>
    <tr>
      <td><strong>ML Timeout (&gt; 100 ms) — Small Inbound Purchase</strong></td>
      <td><strong>Fail-Open with Guardrails</strong></td>
      <td>Approved if local rules are clean</td>
      <td>Do NOT skip local rules/denylist! Cap allowed value (e.g. &lt;= 1,000,000 VND) and alert on-call SRE.</td>
    </tr>
    <tr>
      <td><strong>ML Timeout (&gt; 100 ms) — Outbound Payout</strong></td>
      <td><strong>Fail-Safe (Step-Up / Review)</strong></td>
      <td>OTP (&lt; 2M) or Manual Review (&gt;= 2M)</td>
      <td>Take <code>maxSeverity(localDecision, floorDecision)</code> — irreversible bank wires NEVER fail wide-open, and a local <code>BLOCK</code> is NEVER downgraded!</td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>How <code>liability:risk_hold</code> is booked and expired in the double-entry ledger (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>):</strong> Never just flip a boolean flag like <code>is_frozen = true</code> — book every risk hold as a balanced ledger movement plus a timed hold record <code>risk_holds (hold_id, ledger_tx_id, status, expires_at)</code> inside the same ACID transaction:</p>
<ul>
  <li><strong>Inbound funds under review (e.g., 3,900,000 VND suspicious top-up already settled by gateway):</strong> Hold = <code>DEBIT asset:bank_clearing 3,900,000</code> / <code>CREDIT liability:risk_hold 3,900,000</code> (cash received, NOT yet spendable). Ops approves ⇒ <code>DEBIT liability:risk_hold</code> / <code>CREDIT liability:user_wallet:{uid}</code>; Ops rejects (refund to source) ⇒ <code>DEBIT liability:risk_hold</code> / <code>CREDIT asset:bank_clearing</code>.</li>
  <li><strong>Outbound payout under review (e.g., 3,900,000 VND withdrawal):</strong> Hold = <code>DEBIT liability:user_wallet:{uid} 3,900,000</code> / <code>CREDIT liability:risk_hold 3,900,000</code> (freezes spendable balance). Ops approves ⇒ <code>DEBIT liability:risk_hold</code> / <code>CREDIT liability:payout_clearing</code> (then execute bank wire per Lesson 8.3); Ops rejects or <strong>SLA expires</strong> (e.g., 24h) ⇒ balanced reversal <code>DEBIT liability:risk_hold</code> / <code>CREDIT liability:user_wallet:{uid}</code> + mark <code>limit_reservations</code> <code>RELEASED</code>.</li>
  <li><strong>Detecting &amp; expiring stuck holds:</strong> Run a periodic idempotent sweeper querying <code>WHERE status = &apos;HELD&apos; AND expires_at &lt;= now()</code> (the exact timeout-sweeper pattern from <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>) and alert whenever <code>account_balances(liability:risk_hold)</code> ages past your operational SLA — ensuring zero funds remain trapped silently!</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — exposing exact fraud rule reasons in the API error body, OR pushing a brand-new fraud rule straight to live <code>BLOCK</code> without Shadow Mode!</strong> If your API returns <code>{ &quot;error&quot;: &quot;Blocked: 3 payouts &gt;= 4,500,000 VND in 10 minutes&quot; }</code>, you just handed the attacker your exact threshold — within two minutes they will switch to <code>4,400,000 VND</code> every 11 minutes! Return a generic message to the client and log the exact <code>reasons_json</code> only internally. Likewise, never ship a new rule directly to <code>LIVE</code>: run it in <strong>Shadow Mode</strong> (evaluate silently alongside live traffic, record <code>would_change_decision</code>) for 3–7 days first, or one overly strict rule can accidentally block your best customers and verified instructors!</p></div>

<div class="callout warn"><p><strong>Deep dive into fraud patterns &amp; card security (course in progress):</strong> Specific payment fraud schemes — card testing, stolen cards, friendly chargebacks, promo/voucher abuse, 3-D Secure, and PCI DSS scoping — will be covered in detail in <a href="/courses/online-payments/learn?lessonSlug=pay-10-1-kieu-gian-lan">Online Payments 10.1 — Common fraud patterns</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-10-2-phong-thu">10.2 — Defenses: velocity, 3DS and risk scoring</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-10-3-ma-giam-gia">10.3 — Abuse-proof vouchers</a>, and <a href="/courses/online-payments/learn?lessonSlug=pay-9-1-pci">9.1 — PCI DSS for developers</a> (course currently being authored).</p></div>

<p>Run <strong>Demo 3</strong> (<code>chay/sysd-8-4-kiem-toan/03-moc-chong-gian-lan-va-shadow-mode.mjs</code>): Part 1 executes 8 realistic scenarios through <code>rules-v2.4</code> (live) and <code>rules-v2.5-shadow</code> (shadow candidate), demonstrating hard denylist short-circuiting, smurfing detection, direction-aware ML timeout fallback, and Shadow Mode catching two customer-hurting regressions before launch. Part 2 benchmarks <strong>10,000 local rule + SQLite denylist evaluations</strong> (single run on the authoring machine, macOS arm64, Node v26.8.1 — your hardware will vary):</p>

<pre><code class="language-javascript">// chay/sysd-8-4-kiem-toan/03-moc-chong-gian-lan-va-shadow-mode.mjs (excerpt)
const SEVERITY = { ALLOW: 0, STEP_UP_CHALLENGE: 1, MANUAL_REVIEW: 2, BLOCK: 3 };
const stricterDecision = (a, b) =&gt; (SEVERITY[a] &gt;= SEVERITY[b] ? a : b);

if (tx.mlLatencyMs &gt; ML_TIMEOUT_MS) {
  const localDecision = scoreToDecision(Math.min(100, score));
  if (tx.direction === 'INBOUND_PURCHASE' &amp;&amp; tx.amountVnd &lt;= 1_000_000) {
    decision = localDecision; // Fail-open WITH local rules guardrail
  } else {
    const floorDecision = tx.amountVnd &gt;= 2_000_000 ? 'MANUAL_REVIEW' : 'STEP_UP_CHALLENGE';
    decision = stricterDecision(localDecision, floorDecision); // Never downgrade local BLOCK!
  }
}</code></pre>

<div class="out">=== PHAN 1: MOC CHAM DIEM RUI RO TIEN PHE DUYET (CHALLENGE&gt;=30 | REVIEW&gt;=60 | BLOCK&gt;=80 | ML_TIMEOUT=100ms) ===
[1. Sinh vien mua khoa hoc 300k tren may quen]
  LIVE (rules-v2.4): score=  0 | decision=ALLOW             | ml=OK
  Ly do noi bo: CLEAN
[2. Sinh vien mua khoa hoc 250k tren dien thoai moi]
  LIVE (rules-v2.4): score=  5 | decision=ALLOW             | ml=OK
  Ly do noi bo: ML_MODEL(+5)
[3. Giang vien rut 2.5M tren dien thoai moi]
  LIVE (rules-v2.4): score= 40 | decision=STEP_UP_CHALLENGE | ml=OK
  Ly do noi bo: NEW_DEVICE_HIGH_VALUE(+35), ML_MODEL(+5)
  Thong bao tra khach: "Vui long xac thuc OTP / khoa bao mat de tiep tuc."
[4. Tai khoan moi 4h nap 4M roi rut ngay 3.9M (nghi van rua tien)]
  LIVE (rules-v2.4): score= 70 | decision=MANUAL_REVIEW     | ml=OK
  Ly do noi bo: NEW_ACCOUNT_HIGH_AMOUNT(+30:age=4h), RAPID_IN_OUT_LOOP(+25:ratio=0.975), ML_MODEL(+15)
  Thong bao tra khach: "Giao dich dang duoc kiem tra an toan (du kien &lt;= 15 phut)."
[5. Tan cong chia nho (Smurfing): 3 lan rut 4.9M sat nguong 5M trong 4 phut]
  LIVE (rules-v2.4): score=100 | decision=BLOCK             | ml=OK
  Ly do noi bo: VELOCITY_5M_HIGH(+30:count=4), STRUCTURING_SMURFING(+55:near_cap=3), AMOUNT_SPIKE_4X(+15), ML_MODEL(+5)
  Thong bao tra khach: "Giao dich khong the thuc hien luc nay. Vui long lien he ho tro."
[6. STK nhan nam trong danh sach den (tai khoan lua dao da xac nhan)]
  LIVE (rules-v2.4): score=100 | decision=BLOCK             | ml=SKIPPED_HARD_BLOCK
  Ly do noi bo: DENYLIST_BANK:CONFIRMED_MULE_ACCOUNT
  Thong bao tra khach: "Giao dich khong the thuc hien luc nay. Vui long lien he ho tro."
[7. ML Scorer timeout (260ms) khi khach mua khoa 400k -&gt; Fail-Open co hang rao]
  LIVE (rules-v2.4): score=  0 | decision=ALLOW             | ml=TIMEOUT(260ms&gt;100ms)
  Ly do noi bo: ML_TIMEOUT:TIMEOUT(260ms&gt;100ms), DEGRADED_FAIL_OPEN_LOCAL_RULES
[8. ML Scorer timeout (260ms) khi rut 3.0M ra ngan hang -&gt; Fail-Safe Review]
  LIVE (rules-v2.4): score=  0 | decision=MANUAL_REVIEW     | ml=TIMEOUT(260ms&gt;100ms)
  Ly do noi bo: ML_TIMEOUT:TIMEOUT(260ms&gt;100ms), DEGRADED_FAIL_SAFE_MANUAL_REVIEW
  Thong bao tra khach: "Giao dich dang duoc kiem tra an toan (du kien &lt;= 15 phut)."

--- BAO CAO SHADOW MODE (rules-v2.5-shadow: them luat NEW_DEVICE_ANY_AMOUNT +40) ---
So ca doi quyet dinh neu bat thang len production: 2/8
  tx_02: LIVE=ALLOW -&gt; SHADOW=STEP_UP_CHALLENGE (score=45) | 2. Sinh vien mua khoa hoc 250k tren dien thoai moi
  tx_03: LIVE=STEP_UP_CHALLENGE -&gt; SHADOW=BLOCK (score=80) | 3. Giang vien rut 2.5M tren dien thoai moi
=&gt; Ket luan Shadow Mode: Phat hien luat moi lam phien khach mua nho (tx_02 -&gt; OTP) va chan oan giang vien (tx_03 -&gt; BLOCK) -&gt; HOAN bat live, tinh chinh lai!

=== PHAN 2: DO HIEU NANG BO QUY TAC NOI BO (10,000 GIAO DICH, KHONG GHI LOG DB) ===
Tong thoi gian: 6.00 ms | Thong luong: 1,666,667 GD/giay
Do tre moi luot (tra denylist SQLite + cham diem luat): p50=0.0005 ms | p95=0.0008 ms | p99=0.0010 ms
Phan bo quyet dinh: ALLOW=5,000 | CHALLENGE=2,500 | REVIEW=0 | BLOCK=2,500</div>

<p>Look closely at Part 2&apos;s distribution (<code>REVIEW=0</code> when ML is omitted): local rules evaluate in <code>p99 = 0.0010 ms</code> (sub-microsecond in-process; in production over Redis + PostgreSQL network RTT, expect ~<code>5–18 ms</code>) and cleanly catch both clear passes and deterministic highs like smurfing/denylists, while the ML model adds nuanced lift that pushes borderline cases (like <code>tx_04</code> moving from local <code>55</code> to <code>70</code>) into <code>MANUAL_REVIEW</code>!</p>

<h3>6. Attacker&apos;s perspective, &quot;What if…?&quot; scenarios, and real-world industry lessons</h3>
<p>To design strong financial guardrails, think like the person actively trying to defeat them:</p>
<ul>
  <li><strong>Attack 1 — Concurrent limit draining + midnight split:</strong> attacker scripts 20 parallel withdrawal requests at <code>23:59:58+07:00</code> and 20 more at <code>00:00:02+07:00</code>. <em>Defense:</em> lock <code>account_limit_locks (account_id, limit_key)</code> in PostgreSQL, enforce both <code>Calendar Day (UTC+7)</code> and <code>Rolling 24h</code> (<code>SUM</code> on <code>limit_reservations</code>) + insert the reservation inside the same TX, and add a platform-wide hourly payout circuit breaker.</li>
  <li><strong>Attack 2 — Smurfing / Structuring &amp; Multi-Account Farming:</strong> attacker stays under single-tx limits (e.g., 4,900,000 VND × 3) or rotates across 30 fresh accounts sharing the same bank account or device fingerprint. <em>Defense:</em> track velocity not only by <code>account_id</code>, but also by <strong><code>recipient_bank_account</code>, <code>device_id</code>, and <code>ip_subnet</code></strong> (shared-entity graph signals!), plus structuring rules counting near-threshold bursts.</li>
  <li><strong>Attack 3 — Deposit-to-Cashout Cycling &amp; Promo Farming:</strong> attacker uses a stolen card (or referral bonus) to top up wallet A, transfers P2P to wallet B, and immediately cashes out to bank before a chargeback arrives. <em>Defense:</em> tag topped-up funds with a <strong>settlement hold window</strong> (cannot withdraw promo credits or un-settled card top-ups immediately) and score <code>rapidDepositCashoutRatio</code> in the fraud hook.</li>
  <li><strong>Attack 4 — Insider Collusion &amp; Log Covering:</strong> a rogue support agent temporarily raises a friend&apos;s daily limit to 100,000,000 VND, lets the withdrawal pass, lowers the limit back to 5,000,000 VND, and tries to erase the trail. <em>Defense:</em> <strong>Four-Eyes (Maker-Checker) approval</strong> for limit overrides (one admin proposes, a second approves), mandatory <code>reason_code + ticket_id</code>, atomic append-only <code>audit_logs</code>, and hourly external WORM anchors.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if Redis crashes right during flash-sale checkout?</div><div class="lz-nsub">Because authoritative monetary caps live in PostgreSQL (not Redis), daily/rolling limits keep working at 100% accuracy. Redis velocity lookups hit a short timeout (e.g. 20 ms) and fall back to PostgreSQL recent-tx counts or direction-aware safe mode (allow small inbound, step-up outbound).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a legitimate VIP instructor urgently needs a 50,000,000 VND payout above tier cap?</div><div class="lz-nsub">Never disable limit checks globally! Issue a time-boxed, single-account <strong>Limit Override</strong> with <code>expires_at</code> (e.g., 2 hours), Maker-Checker approval, and an immutable <code>DAILY_LIMIT_OVERRIDE</code> audit entry showing before/after values and the support ticket ID.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if the Fraud Ops team is asleep and the <code>MANUAL_REVIEW</code> queue piles up?</div><div class="lz-nsub">Every <code>MANUAL_REVIEW</code> hold must write a <code>risk_holds.expires_at</code> row alongside the <code>liability:risk_hold</code> ledger entry (Section 5) so an idempotent expiry sweeper (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>) auto-reverses expired holds after SLA (e.g., 24 hours) and releases the quota — plus alerting when queue depth or hold age breaches threshold.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a dev accidentally points a local test script at production fraud/audit tables?</div><div class="lz-nsub">Remember the real <strong>10/10/2026</strong> incident on <code>cuongthai.com</code> (local dev/test with production keys polluted R2 with 98 test files and sent real emails). A test script adding a real VIP&apos;s device or bank account to production <code>denylist</code> would silently lock out real revenue — enforce strict environment isolation and boot-time guards whenever <code>NODE_ENV !== &apos;production&apos;</code>!</div></div></div>
</div>

<p><strong>Real-world industry lessons:</strong></p>
<ul>
  <li><strong>Disabled withdrawal limits &amp; missing global circuit breakers (&quot;Unlimited Operations&quot; ATM Cashout, 2012–2013):</strong> according to U.S. Department of Justice (DOJ) indictments, attackers breached third-party payment processors handling prepaid Mastercard debit cards for <strong>RAKBANK</strong> (UAE) and <strong>Bank of Muscat</strong> (Oman), <strong>eliminated withdrawal limits and manipulated balances</strong>, and coordinated global casher cells to withdraw roughly <strong>$45 million</strong> across two waves — ~$5M in December 2012 (~4,500 withdrawals across ~20 countries) and ~$40M over ~10 hours in February 2013 (~36,000 withdrawals across 24 countries). <em>What was missing &amp; how to prevent it:</em> (1) mandatory <strong>Maker-Checker (Four-Eyes)</strong> approval + real-time tamper-evident audit alerts on any limit/balance override, (2) an independent <strong>platform/issuer-wide hourly &amp; daily circuit breaker</strong> (<code>PLATFORM_GLOBAL</code>) isolated from per-card configs so disabling card limits still cannot drain $40M in 10 hours, and (3) real-time velocity and multi-country anomaly blocks.</li>
  <li><strong>Governance, audit recordkeeping &amp; risk controls (Synapse / Evolve Bank &amp; Trust, 2024):</strong> as noted in <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>, the Federal Reserve Board&apos;s Consent Order (effective 11/06/2024, announced 14/06/2024) against Evolve Bank &amp; Trust cited deficiencies in BaaS/AML risk management and recordkeeping, and the FDIC&apos;s proposed custodial recordkeeping rule (RIN 3064-AG07, September 2024) underscored that financial platforms cannot treat audit trails, partner controls, and reconciliation as afterthoughts.</li>
  <li><strong>Safe defaults &amp; two-tier caps on <code>cuongthai.com</code>:</strong> on <code>cuongthai.com</code>&apos;s AI gateway, forgetting an environment variable once caused a background job to auto-run and rack up unintended spend; the fix was making background spend OFF by default, embedding hard-coded safe default caps in code, and splitting caps into a <em>soft tier</em> (throttle background/low-priority work) and a <em>hard tier</em> (circuit breaker). Financial payout systems use the exact same two-tier cap idea: a soft hourly cap pages on-call engineers while a hard daily platform cap automatically freezes automated payouts until a human signs off!</li>
  <li><strong>PCI DSS audit &amp; data minimization principles:</strong> payment card standards forbid storing sensitive authentication data (CVV/PIN) post-authorization, mandate masking PAN in logs/UI, and require tamper-protected audit trails of administrative access. Even if you use VNPay/MoMo/Stripe hosted checkout so card numbers never touch your server, applying the same redaction allowlist to tokens, session cookies, and national IDs protects your <code>audit_logs</code> table from becoming a treasure trove for attackers.</li>
</ul>

<h3>7. How companies do this in production</h3>
<p>You do not build an ML feature store on day one. Evolve your audit, limit, and fraud stack in step with real transaction volume:</p>

<table>
  <thead>
    <tr>
      <th>Stage</th>
      <th>Audit Trail</th>
      <th>Monetary Limits</th>
      <th>Pre-Approval Fraud Hook</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Stage 1 · Single VPS (<code>cuongthai.com</code>)</strong></td>
      <td>Single PostgreSQL <code>audit_logs</code> table with <code>app_writer</code> insert-only role, abort triggers, redactor, daily backup to R2.</td>
      <td>PostgreSQL <code>daily_limit_usage</code> (per-tx + UTC+7 day + rolling 24h) + hard-coded safe default caps + global daily circuit breaker.</td>
      <td>In-process deterministic rules + SQL/PG denylist + basic velocity query (~5–15 ms, zero extra services!).</td>
    </tr>
    <tr>
      <td><strong>Stage 2 · Growth (LabFlow 50 unis)</strong></td>
      <td>Monthly range partitions on <code>audit_logs</code>, SHA-256 hash chain + daily WORM anchor to separate R2 account, 12m hot / 48m cold.</td>
      <td>KYC tier matrix + Maker-Checker (Four-Eyes) temporary overrides + Redis pre-filter for high-QPS endpoints.</td>
      <td>Dedicated rules engine + Redis sliding-window velocity counters (by account, device, recipient bank) + <code>MANUAL_REVIEW</code> Ops queue + Shadow Mode before every rule launch.</td>
    </tr>
    <tr>
      <td><strong>Stage 3 · Mid/Large Fintech</strong></td>
      <td>Sharded hash chains or Merkle-root sealing, streaming to a <strong>SIEM</strong> (<em>Security Information and Event Management</em> — centralized security log correlation &amp; threat alerting, <a href="/courses/blue-team-siem">Blue Team / SIEM</a>, in progress), legal retention policies (<a href="/courses/privacy-data-law">Privacy &amp; Data Law</a>, in progress).</td>
      <td>Multi-currency limits, dynamic risk-adjusted limits per merchant/user, automated anomaly kill-switches.</td>
      <td>Real-time feature store + ML scoring microservice (&lt;= 100 ms timeout) + async feedback loop from chargebacks (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>) &amp; analyst labels back into training datasets.</td>
    </tr>
  </tbody>
</table>

<p><strong>Operational habits that separate mature teams from chaotic ones:</strong></p>
<ul>
  <li><strong>Asynchronous feedback loop:</strong> never train or update heavy ML statistics on the checkout path. Publish every <code>fraud_evaluation</code>, chargeback webhook, and Ops analyst verdict (<code>CONFIRMED_FRAUD</code> vs <code>FALSE_POSITIVE</code>) via Transactional Outbox to Kafka/BullMQ so analytics can measure daily <strong>Precision, Recall, False Positive Rate (FPR)</strong>, and rule-by-rule hit rates.</li>
  <li><strong>Versioned rulesets &amp; replayability:</strong> store <code>ruleset_version</code> and the exact input feature snapshot with every decision. When a fraud wave hits, engineers can replay last week&apos;s traffic against a candidate rule offline in minutes before even turning on Shadow Mode.</li>
  <li><strong>Dual control (Four-Eyes) on sensitive overrides:</strong> an engineer or support agent who can both raise a limit and approve a payout is a single point of insider risk. Require a second approver for limit overrides, manual unblocks, and denylist removals — with both IDs recorded in <code>audit_logs</code>.</li>
  <li><strong>Incident runbooks:</strong> document exact steps for &quot;ML scorer down,&quot; &quot;global payout circuit breaker tripped,&quot; and &quot;external anchor mismatch detected&quot; (you will study formal incident procedures in <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, course in progress).</li>
</ul>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;We already have application logs in stdout/Grafana and a double-entry ledger. Why do we need a separate <code>audit_logs</code> table?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Application logs are best-effort, noisy, short-lived, and often dropped or sampled; the financial ledger records balanced money flows, not <em>who</em> changed a KYC tier, overrode a limit, or blocked a payout. An append-only <code>audit_logs</code> table is written atomically in the same PostgreSQL transaction as the privileged state change, enforces insert-only permissions + triggers, redacts secrets/PII, and retains tamper-evident proof for 5–7+ years.</li>
      <li><em>Follow-up (&quot;Why?&quot;):</em> &quot;What if someone with DB superuser access modifies a row and recomputes your SHA-256 hash chain?&quot; → Explain why you must export periodic <strong>External Anchors</strong> (chain tip hash or Merkle root) to an immutable WORM bucket in a separate account!</li>
      <li><em>Common mistake:</em> Saying &quot;just send audit logs asynchronously via <code>console.log</code> or fire-and-forget HTTP&quot; — if the process crashes right after DB commit, the audit record vanishes while the money change persists.</li>
    </ul>
  </li>
  <li><strong>[1–2 Years] &quot;How would you enforce a 5,000,000 VND daily withdrawal limit across 4 Node.js instances so users cannot bypass it?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Never rely on <code>SELECT SUM()</code> without locking (TOCTOU race) and never keep the authoritative money cap only in Redis (eviction/failover resets counters). Maintain a PostgreSQL <code>daily_limit_usage (account_id, limit_key, day_vn)</code> table updated atomically via <code>Reserve → Settle / Release</code> inside the same ACID transaction as <code>LEDGER_RESERVED</code>, lock per <code>(account_id, limit_key)</code> to serialize cross-midnight requests, and pair calendar day (<code>UTC+7</code>) with a <strong>Rolling 24-hour</strong> cap to defeat <code>23:59 → 00:00</code> boundary bursts.</li>
      <li><em>Follow-up (&quot;Why?&quot;):</em> &quot;What happens to the user&apos;s daily quota if the bank API rejects the payout because of a wrong account number?&quot; → Move the reservation from <code>RESERVED</code> to <code>RELEASED</code> alongside the ledger Reversal so the user is not unfairly penalized.</li>
      <li><em>Common mistake:</em> Checking only calendar day in UTC, or incrementing <code>used</code> only <em>after</em> the bank responds (allowing parallel requests to bypass the cap).</li>
    </ul>
  </li>
  <li><strong>[2–3 Years] &quot;Your ML fraud scoring microservice starts timing out at 3 seconds during peak sales. Should your payment API fail-open or fail-closed?&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Neither blindly! Enforce a strict timeout (e.g., <code>100 ms</code>) and degrade <strong>by money direction and risk</strong>. For low-value inbound purchases (e.g., &lt;= 1,000,000 VND), <strong>fail-open with guardrails</strong> — still run local deterministic rules and denylists so obvious fraud is blocked while legitimate sales continue. For irreversible outbound bank payouts, <strong>fail-safe</strong> — route to <code>STEP_UP_CHALLENGE</code> (OTP/Passkey) or <code>MANUAL_REVIEW</code>, and <strong>never downgrade</strong> a transaction that local rules already scored as <code>BLOCK</code>!</li>
      <li><em>Follow-up (&quot;Why?&quot;):</em> &quot;How do you roll out a stricter fraud rule next week without angering legitimate customers?&quot; → Run it in <strong>Shadow Mode</strong> first, inspect the diff report and False Positive Rate against real traffic, and only promote to <code>STEP_UP_CHALLENGE</code> or <code>BLOCK</code> once economic impact is verified.</li>
      <li><em>Common mistake:</em> Giving a single binary answer (&quot;always fail-closed&quot; kills all checkout revenue during minor ML blips; &quot;always fail-open&quot; invites instant payout draining if an attacker DDoSes the ML service).</li>
    </ul>
  </li>
  <li><strong>[3+ Years / Senior] &quot;Walk me through how you would design fraud hooks, limits, and audit trails for 500 payout TPS without creating database bottlenecks.&quot;</strong>
    <ul>
      <li><em>Model answer:</em> Keep all external I/O (Redis velocity fetch, ML scoring with 100 ms timeout) <em>outside</em> any PostgreSQL transaction. Inside a short (~5–10 ms) ACID transaction, touch only the user&apos;s own rows: lock <code>account_limit_locks (account_id, limit_key)</code>, check rolling-24h + reserve calendar-day limit + <code>LEDGER_RESERVED</code>, and insert into a monthly-partitioned <code>audit_logs</code> table using <strong>sharded hash chains</strong> (e.g., 16 <code>audit_chain_tips</code> buckets or per-minute Merkle roots — because at 500 TPS a single global chain tip row becomes a lock bottleneck!). Track shared-entity velocity (recipient bank, device, IP) in Redis sliding windows, push evaluation snapshots via Outbox to an async analytics/retraining pipeline, and enforce an independent global hourly/daily payout circuit breaker (the lesson from the $45M Unlimited Operations cashout!) as a last line of defense.</li>
      <li><em>Follow-up (&quot;Why?&quot;):</em> &quot;How do you prove your fraud thresholds are actually saving money?&quot; → Combine leaked-fraud loss, false-positive lost margin (accounting for customer churn), and challenge drop-off into one total economic cost metric, reviewed weekly against analyst labels and chargeback reports.</li>
      <li><em>Common mistake:</em> Putting a global hash-chain tip lock on 500 TPS of audit writes, or holding a PostgreSQL connection open while waiting for the ML service.</li>
    </ul>
  </li>
</ol>

<h3>9. Run all 3 demos step by step on your machine</h3>
<p>Every demo uses built-in Node.js modules (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:perf_hooks</code>) with zero external packages and zero open network sockets. Works on macOS, Linux, and Windows with <strong>Node 22.13+ / 23.4+ / 26+</strong> (on older Node 22.5–22.12, add <code>--experimental-sqlite</code> right after <code>node</code>):</p>

<pre><code class="language-bash"># 1. Estimate 5-year audit storage, limit footprint, latency budget &amp; False Positive economics
node chay/sysd-8-4-kiem-toan/01-uoc-luong-kiem-toan-han-muc-gian-lan.mjs

# 2. Test append-only audit triggers, PII redaction, hash-chain + WORM anchor, and dual-window daily limits
node chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs

# 3. Run the 8-scenario pre-approval fraud hook, Shadow Mode diff report, and 10,000-tx local benchmark
node chay/sysd-8-4-kiem-toan/03-moc-chong-gian-lan-va-shadow-mode.mjs</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Stress-test latency budget &amp; fraud economics (Demo 1):</strong> Run <code>HOT_MONTHS=6 FRAUD_BASE_RATE_PCT=0.5 ML_P99_MS=90 node chay/sysd-8-4-kiem-toan/01-uoc-luong-kiem-toan-han-muc-gian-lan.mjs</code>. Observe how total p99 jumps to <code>132 ms (VUOT NGAN SACH!)</code> when ML slows to <code>90 ms</code>, and compare the monthly economic cost of the aggressive rule vs the balanced rule when fraud doubles to <code>0.5%</code>.</li>
    <li><strong>Tighten the rolling-24h cap below the calendar-day cap (Demo 2) + optional real concurrency test:</strong> Run <code>DAILY_LIMIT_VND=6000000 ROLLING_24H_LIMIT_VND=5000000 node chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs</code>. Verify that Scenario 1 now rejects Req #3 and Req #4 with <code>ROLLING_24H_LIMIT_EXCEEDED</code> (instead of <code>DAILY_LIMIT_EXCEEDED</code>), Scenario 2 still cleanly releases and restores quota after bank failure, and Scenario 3 blocks the second 3,000,000 VND withdrawal right at <code>00:00:05+07:00</code>! <em>Bonus (real lock contention):</em> if you have local PostgreSQL running from <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Lesson 0.1</a>, fire <code>Promise.all</code> across 4 pooled connections against the Section 4 SQL (both without <code>FOR UPDATE</code> and with <code>account_limit_locks FOR UPDATE</code>) to observe real multi-connection race blocking.</li>
    <li><strong>Force tight ML timeouts &amp; verify local <code>BLOCK</code> is never downgraded (Demo 3):</strong> Run <code>ML_TIMEOUT_MS=25 BLOCK_THRESHOLD=65 node chay/sysd-8-4-kiem-toan/03-moc-chong-gian-lan-va-shadow-mode.mjs</code>. Confirm that Scenario 3 and Scenario 4 degrade safely to <code>MANUAL_REVIEW</code> on timeout, while Scenario 5 (smurfing, local <code>score=100</code>) stays strictly <code>BLOCK</code> despite <code>TIMEOUT(30ms&gt;25ms)</code>!</li>
    <li><strong>Design a guardrail snippet for LabFlow / your own project:</strong> Write down 4 rows in your design doc: (a) the exact fields you will redact in <code>audit_logs</code>, (b) your 3 KYC limit tiers (per-tx, UTC+7 day, rolling 24h), (c) your 4 fraud score thresholds, and (d) what happens if your fraud scorer times out on a deposit vs a cash payout — ready to build end-to-end in <a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">Lab 8 (Lesson 8.5)</a> and carry into booking guards in <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Chapter 9</a>.
      <ul>
        <li><em>Self-check sample answer for (a)–(d):</em> <strong>(a) Redaction:</strong> full <code>[REDACTED]</code> for <code>cvv, pin, password, jwt, access_token, refresh_token, api_key, webhook_secret, cccd</code>; <code>last4</code> mask ONLY for 16-digit <code>card_number</code>; salted hash/truncated <code>ip_hash</code>. <strong>(b) 3 KYC tiers:</strong> <code>UNVERIFIED</code> (500k / 1M / 1.2M, no cashout), <code>BASIC</code> (3M / 5M / 6M), <code>VERIFIED</code> (20M / 50M / 60M) + a <code>PLATFORM_GLOBAL</code> hourly/daily circuit breaker. <strong>(c) 4 score bands:</strong> <code>0–29 ALLOW</code>, <code>30–59 STEP_UP_CHALLENGE</code> (OTP/Passkey/3DS2), <code>60–79 MANUAL_REVIEW</code> (hold in <code>liability:risk_hold</code> + 24h expiry sweeper), <code>80–100</code> or denylist <code>BLOCK</code> (generic client message). <strong>(d) Timeout fallback (100 ms):</strong> inbound deposit/purchase (<code>&lt;= 1M VND</code>) ⇒ fail-open with local rules + denylist guardrail; outbound cash payout ⇒ fail-safe (<code>STEP_UP_CHALLENGE</code> &lt; 2M, <code>MANUAL_REVIEW</code> &gt;= 2M) via <code>maxSeverity(localDecision, floorDecision)</code> so local <code>BLOCK</code> is never downgraded.</li>
      </ul>
    </li>
  </ol>
  <p><strong>Done when:</strong> All 3 override commands produce the exact expected status transitions (<code>VUOT NGAN SACH!</code> at <code>132 ms</code>, <code>ROLLING_24H_LIMIT_EXCEEDED</code> at <code>00:00:05+07:00</code>, and Scenario 5 remaining <code>BLOCK</code> under <code>ML_TIMEOUT_MS=25</code>) and you can explain out loud why an internal-only hash chain cannot defeat a compromised superuser without an external WORM anchor.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Append-Only Audit Trail</span><span class="v">An immutable history table written in the same ACID transaction as sensitive mutations, protected by insert-only DB roles and abort triggers.</span></div>
  <div class="kv"><span class="k">Hash Chain &amp; External WORM Anchor</span><span class="v">Linking each audit row via <code>SHA-256(prev_hash || row)</code> and periodically exporting the chain tip to an isolated Write-Once-Read-Many bucket so even a superuser cannot rewrite rows prior to the last anchor unseen.</span></div>
  <div class="kv"><span class="k">TOCTOU (Time-of-Check to Time-of-Use)</span><span class="v">A concurrency bug where parallel requests all read stale remaining quota before any write commits, letting total spend exceed the daily cap.</span></div>
  <div class="kv"><span class="k">Dual-Window Monetary Limit</span><span class="v">Enforcing both a local-timezone calendar-day cap (e.g. UTC+7) and a rolling 24-hour cap so attackers cannot withdraw 2× across midnight (23:59 → 00:00).</span></div>
  <div class="kv"><span class="k">Limit Reserve / Settle / Release</span><span class="v">Atomically reserving monetary quota before calling an external bank, settling it on success, or releasing it on permanent failure so valid retries are not penalized.</span></div>
  <div class="kv"><span class="k">Pre-Approval Fraud Hook</span><span class="v">A synchronous, latency-budgeted risk gate before money moves that combines denylists, velocity rules, behavioral signals, and ML scores into 4 decision tiers.</span></div>
  <div class="kv"><span class="k">Smurfing / Structuring</span><span class="v">Splitting a large payout into repeated smaller amounts just below a single-transaction review threshold to evade simple static checks.</span></div>
  <div class="kv"><span class="k">Shadow Mode (Dark Launch)</span><span class="v">Evaluating a candidate fraud rule silently alongside live traffic and logging decision diffs to measure False Positive impact before enforcing it on real users.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A double-entry ledger proves your arithmetic balances, but only <strong>append-only audit trails</strong>, <strong>monetary limits</strong>, and <strong>pre-approval fraud hooks</strong> stop unauthorized drains and preserve forensic proof.</li>
  <li>Write redacted <code>audit_logs</code> inside the <strong>same PostgreSQL transaction</strong> as sensitive changes, enforce insert-only roles + abort triggers on every partition (anti-mistake layer), link rows with a serialized SHA-256 hash chain (sharded near ~500 peak writes/s), and export periodic (e.g., hourly) <strong>External WORM Anchors</strong> to a separate-account R2 / Object Lock bucket.</li>
  <li>Enforce authoritative monetary limits in <strong>PostgreSQL</strong> (not Redis alone) with <strong>Atomic Reserve → Settle / Release</strong>, locking per <code>(account_id, limit_key)</code> across both <strong>Calendar Day (UTC+7)</strong> and <strong>Rolling 24h</strong> windows, plus a platform-wide payout circuit breaker.</li>
  <li>Use a 4-tier pre-approval decision spectrum (<code>ALLOW</code>, <code>STEP_UP_CHALLENGE</code>, <code>MANUAL_REVIEW</code>, <code>BLOCK</code>) inside a strict <code>&lt;= 120 ms</code> latency budget; overly aggressive hard blocking can cost more in False Positive customer loss than the fraud it stops.</li>
  <li>Degrade ML timeouts by <strong>money direction</strong>: fail-open with local rule guardrails for small inbound purchases, fail-safe (step-up/review) for irreversible outbound payouts, and never downgrade a locally triggered <code>BLOCK</code>.</li>
  <li>Never leak triggered rule details in client error messages, never deploy new fraud rules without <strong>Shadow Mode</strong>, and require <strong>Four-Eyes (Maker-Checker)</strong> approval for privileged limit overrides.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Documentation — Explicit Locking</span><span class="lc-sub">Official reference on row-level <code>FOR UPDATE</code> locks and advisory locks used to serialize monetary limit reservations without TOCTOU races.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Official docs for zero-egress object storage used to archive compressed cold audit partitions and daily external hash anchors cheaply for 5–7 years.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters</span><span class="lc-sub">Production blueprint for layered request/concurrency limiters, safe degradation, and protecting payment backends under load spikes.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for sorted sets, atomic Lua scripts, and TTL windows powering low-latency fraud velocity counters alongside PostgreSQL authoritative caps.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4 · Case study: thanh toán và ví</span>
<h2>Sổ cái cân bằng vẫn rò rỉ tiền nếu thiếu nhật ký kiểm toán, hạn mức và móc chống gian lận</h2>
<p class="lead">Qua <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>, bạn đã dựng xong lõi thanh toán có sổ cái cân bằng lệch bằng 0, webhook không cộng tiền hai lần, chi tiền chịu được sập tiến trình và đối soát khớp sao kê ngân hàng mỗi sáng. Nhưng vẫn còn một câu hỏi sống còn: <strong>chuyện gì xảy ra nếu tài khoản bị chiếm đoạt, một nhân viên bị lộ quyền admin, hoặc một nhóm gian lận rút sạch 500.000.000 VND bằng những giao dịch hoàn toàn hợp lệ, cân bằng tuyệt đối chỉ trong 30 giây — rồi xoá luôn dấu vết?</strong> Trong bài này, bạn sẽ thiết kế ba đường ray an toàn bọc quanh mọi lõi tài chính thật: <strong>bảng nhật ký kiểm toán chỉ ghi thêm chống sửa lén (append-only tamper-evident audit trail)</strong>, <strong>hạn mức tiền theo ngày và cửa sổ trượt 24 giờ chống tranh chấp đồng thời</strong>, và <strong>móc chấm điểm rủi ro tiền phê duyệt (pre-approval fraud hook)</strong> kèm chính sách suy giảm an toàn và Shadow Mode.</p>

<h3>1. Vì sao một sổ cái cân bằng vẫn chưa đủ: ba lớp phòng thủ của hệ thống tiền</h3>
<p>Sổ cái bút toán kép chỉ trả lời <em>&quot;tiền đã đi đâu?&quot;</em> — nó KHÔNG trả lời <em>&quot;giao dịch này có nên được phép chạy ngay lúc này không?&quot;</em> hay <em>&quot;ai đã nới hạn mức tài khoản này lúc 2 giờ sáng và vì lý do gì?&quot;</em> Hãy liên tưởng tới ba cơ chế rất quen ở chi nhánh ngân hàng thật và ở sân bay:</p>
<ul>
  <li><strong>Sổ trực kho tiền đánh số trang + camera chống xoá (Nhật ký kiểm toán chỉ ghi thêm — Append-Only Audit Trail):</strong> sổ kế toán của giao dịch viên ghi thu chi, nhưng ngân hàng còn giữ một cuốn sổ trực kho viết bút mực đánh số trang không được xé bỏ. Khi có người đổi hạn mức hay duyệt ngoại lệ, điều tra viên chứng minh được <em>ai</em> làm, đổi từ <em>giá trị nào sang giá trị nào</em>, và phát hiện ngay nếu có ai cố sửa lại trang cũ.</li>
  <li><strong>Hạn mức rút tiền mặt ATM mỗi ngày (Hạn mức tiền theo ngày &amp; 24 giờ trượt):</strong> dù trong tài khoản bạn có 500.000.000 VND, thẻ ATM vẫn khoá trần rút tiền mặt mỗi ngày (ví dụ 20.000.000 VND/ngày). Nếu nửa đêm bị trộm thẻ kèm mã PIN, bán kính thiệt hại vẫn bị ghìm chặt trong lúc bạn đang ngủ.</li>
  <li><strong>Cổng soi chiếu an ninh trước khi lên máy bay (Móc chống gian lận tiền phê duyệt — Pre-Approval Fraud Hook):</strong> trước khi hành khách bước lên máy bay, cổng kiểm tra chấm nhanh các tín hiệu trong vài chục mili-giây. Đa số đi qua làn xanh (<code>ALLOW</code> — cho qua); hành lý có dấu hiệu lạ bị mời kiểm tra thêm (<code>STEP_UP_CHALLENGE</code> — xác thực tăng cường hoặc <code>MANUAL_REVIEW</code> — duyệt tay); trùng danh sách cấm thì dừng ngay lập tức (<code>BLOCK</code> — chặn cứng).</li>
</ul>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/authentication/learn?lessonSlug=auth-11-4-nhat-ky-kiem-toan">Authentication 11.4 — Nhật ký kiểm toán: ghi gì, và tuyệt đối KHÔNG ghi gì</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-4-toan-ven-quyen">Log từ A–Z 16.4 — Toàn vẹn và quyền truy cập</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-12-3-kiem-toan-db">Log từ A–Z 12.3 — Kiểm toán truy cập CSDL</a> và <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 — Giới hạn tần suất và hạn mức</a>: nguyên tắc lọc bí mật/dữ liệu cá nhân, kiểm toán CSDL cơ bản và giới hạn số request HTTP/giây. Bài này không giảng lại phần nền đó (cũng như cơ chế rate limiter phân tán của Chương 5) mà đi sâu vào <strong>thiết kế hệ thống cho lõi tài chính</strong>: bảng kiểm toán chỉ-ghi-thêm ghi nguyên tử cùng giao dịch có chuỗi băm SHA-256 và mốc neo WORM ngoài, hạn mức tiền hai cửa sổ không race condition (<code>Reserve → Settle / Release</code>), và móc chấm điểm rủi ro độ trễ thấp kèm bài toán kinh tế chặn nhầm (False Positive) và Shadow Mode.</p></div>

<div class="note-ct"><strong>Tình huống thật trên <code>cuongthai.com</code>:</strong> Chính kỷ luật thiết kế hạn mức này đang bảo vệ cổng AI của <code>cuongthai.com</code>: trần token theo người/ngày luôn có <strong>mức mặc định an toàn viết cứng trong mã</strong> ngay cả khi quên đặt biến môi trường; trần tiền theo ngày chia <strong>hai bậc</strong> (mức mềm cắt việc chạy nền trước, mức cứng cắt toàn bộ); việc AI chạy nền <strong>mặc định TẮT</strong>; cộng thêm bộ đếm chống spam theo phút/ngày/IP. Khi bạn bước từ cổng AI sang ví tiền thật hay hoàn cọc thiết bị của <strong>LabFlow</strong>, đúng tư duy đó được áp dụng — chỉ khác là mỗi đồng tiền lọt qua là tiền mặt thật không đòi lại được!</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cửa 1 · Định danh &amp; Luỹ đẳng</span><span class="lz-v">Xác thực phiên/JWT, chiếm khoá <code>Idempotency-Key</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>) và chặn bão request thô ở tầng biên/API (<a href="/courses/system-design/learn?lessonSlug=sysd-5-2-redis-lua">Bài 5.2</a>) để gạt sớm lưu lượng rác.</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 2 · Móc chống gian lận</span><span class="lz-v">Chạy đồng bộ trong ngân sách chặt <code>p99 &lt;= 120 ms</code>: danh sách đen cứng (&lt; 1 ms) → luật vận tốc &amp; hành vi → mô hình ML có timeout → ra quyết định <code>ALLOW</code> / <code>STEP_UP_CHALLENGE</code> / <code>MANUAL_REVIEW</code> / <code>BLOCK</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 3 · Giữ hạn mức tiền</span><span class="lz-v">Trong cùng giao dịch ACID PostgreSQL với <code>LEDGER_RESERVED</code>, giữ nguyên tử hạn mức theo lần, theo ngày lịch (<code>UTC+7</code>) và theo cửa sổ trượt 24h; ngân hàng thành công thì chốt (<code>SETTLED</code>), thất bại thì hoàn lại (<code>RELEASED</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Cửa 4 · Kiểm toán &amp; WORM</span><span class="lz-v">Ghi trạng thái trước/sau đã che bí mật, tác nhân, mã lý do và mắt xích chuỗi băm trong chính lệnh <code>COMMIT</code> đó (không gửi kiểu bắn-rồi-quên); định kỳ xuất mốc neo hash và phân vùng cũ sang kho <strong>WORM</strong> (<em>Write-Once-Read-Many</em> — ghi một lần, chỉ đọc, không thể sửa/xoá tới khi hết hạn lưu giữ) như Cloudflare R2 / Object Lock.</span></div>
</div>

<h3>2. Con số trước: dung lượng kiểm toán 5 năm, bộ nhớ hạn mức, ngân sách độ trễ và bài toán kinh tế chặn nhầm</h3>
<p>Trước khi vẽ bảng hay viết luật, hãy đặt con số lên bàn cho ba câu hỏi mà reviewer nào cũng sẽ hỏi trong buổi duyệt thiết kế (design review): <em>&quot;Bảng kiểm toán chỉ-ghi-thêm có làm nổ đĩa PostgreSQL sau 5 năm không?&quot;</em>, <em>&quot;Móc chống gian lận đồng bộ được phép tiêu bao nhiêu mili-giây?&quot;</em>, và <em>&quot;Sao không chặn thẳng tay mọi giao dịch hơi khả nghi cho an toàn?&quot;</em></p>
<p>Chạy <strong>Demo 1</strong> (<code>chay/sysd-8-4-kiem-toan/01-uoc-luong-kiem-toan-han-muc-gian-lan.mjs</code>) cho 4 quy mô — <code>cuongthai.com</code> (1.500 sự kiện kiểm toán/ngày), <strong>LabFlow AI cho 50 trường đại học</strong> (80.000/ngày), ví/fintech tầm trung (1.500.000/ngày) và cổng thanh toán lớn (8.000.000/ngày):</p>

<pre><code class="language-javascript">// chay/sysd-8-4-kiem-toan/01-uoc-luong-kiem-toan-han-muc-gian-lan.mjs (cong thuc chinh)
const pgBytesPerAudit = (AUDIT_ROW_BYTES + AUDIT_INDEX_BYTES) * PG_BLOAT_MULT; // 1,162.5 B/su kien
const totalHotGiB = (totalEvents * pgBytesPerAudit) / 1024 ** 3;
const costTiered = hotGiB * PG_SSD_USD_PER_GB_MO + coldCompressedGiB * R2_USD_PER_GB_MO;

// Phan C: Tong chi phi kinh te = gian lan lot luoi + mat loi nhuan do chan nham (co tinh bo di) + roi bo o OTP
const fraudLeakedVnd = grossFraudExposureVnd * (1 - p.recallPct / 100);
const fpLostRevenueVnd = genuineCount * (p.fprPct / 100) * profitPerGenuineTxVnd * FP_CHURN_MULT;
const challengeDropVnd = genuineCount * (p.challengeSharePct / 100) * (p.challengeConversionLossPct / 100) * profitPerGenuineTxVnd;</code></pre>

<div class="out">=== UOC LUONG NHAT KY KIEM TOAN, HAN MUC NGAY &amp; MOC CHONG GIAN LAN ===
Gia dinh audit: row=720B, index=210B, PG_fill=1.25x -&gt; 1162.5B/su kien
Gia dinh luu tru: 5 nam (12 thang nong PG + 48 thang lanh R2 nen 18%)
Gia dinh don gia: Managed PG SSD=$0.25/GiB-thang | R2=$0.015/GiB-thang ($0 egress) | Redis RAM=$15/GiB-thang

--- PHAN A: DUNG LUONG &amp; CHI PHI BANG AUDIT_LOGS CHI-GHI-THEM (5 NAM) ---
[cuongthai.com (1 VPS 6 GB)] — 1,500 su kien/ngay (2,737,500 dong / 5 nam)
  Giu nong 100% PG (5 nam): 2.96 GiB -&gt; $0.74/thang ($8.89/nam)
  Phan tang (12m PG + 48m R2): 0.59 GiB PG + 0.43 GiB R2 -&gt; $0.15/thang (tiet kiem 79.1%)
[LabFlow AI (50 truong)] — 80,000 su kien/ngay (146,000,000 dong / 5 nam)
  Giu nong 100% PG (5 nam): 158.07 GiB -&gt; $39.52/thang ($474.21/nam)
  Phan tang (12m PG + 48m R2): 31.61 GiB PG + 22.76 GiB R2 -&gt; $8.24/thang (tiet kiem 79.1%)
[Vi / Fintech tam trung] — 1,500,000 su kien/ngay (2,737,500,000 dong / 5 nam)
  Giu nong 100% PG (5 nam): 2963.79 GiB -&gt; $740.95/thang ($8891.37/nam)
  Phan tang (12m PG + 48m R2): 592.76 GiB PG + 426.79 GiB R2 -&gt; $154.59/thang (tiet kiem 79.1%)
[Cong thanh toan lon] — 8,000,000 su kien/ngay (14,600,000,000 dong / 5 nam)
  Giu nong 100% PG (5 nam): 15806.87 GiB -&gt; $3951.72/thang ($47420.62/nam)
  Phan tang (12m PG + 48m R2): 3161.37 GiB PG + 2276.19 GiB R2 -&gt; $824.49/thang (tiet kiem 79.1%)

--- PHAN B: BO NHO &amp; DIA CHO HAN MUC NGAY (PG 90 NGAY) + VAN TOC (REDIS 24H) ---
  cuongthai.com (1 VPS 6 GB)   | PG han muc 90d:   0.020 GiB ($0.01/thang) | Redis van toc 24h:     0.2 MiB ($0.00/thang)
  LabFlow AI (50 truong)       | PG han muc 90d:   0.603 GiB ($0.15/thang) | Redis van toc 24h:     7.3 MiB ($0.11/thang)
  Vi / Fintech tam trung       | PG han muc 90d:   9.052 GiB ($2.26/thang) | Redis van toc 24h:   109.9 MiB ($1.61/thang)
  Cong thanh toan lon          | PG han muc 90d:  45.262 GiB ($11.32/thang) | Redis van toc 24h:   549.3 MiB ($8.05/thang)

--- PHAN C: NGAN SACH DO TRE TIEN PHE DUYET &amp; BAI TOAN KINH TE FALSE POSITIVE ---
Ngan sach muc tieu p99 dong bo truoc khi duyet: &lt;= 120 ms (timeout ML: 100 ms)
  - Xac thuc + Idempotency claim (PG)                       :   8 ms
  - Kiem tra han muc ngay + rolling 24h (PG)                :   6 ms
  - Luat cung + doc tinh hieu van toc (Redis/Local)         :  18 ms
  - Cham diem mo hinh rui ro (ML scorer p99)                :  45 ms
  - Giu tien so cai (LEDGER_RESERVED) + ghi audit_logs (1 TX):  10 ms
  =&gt; Tong p99 uoc tinh: 87 ms (DAT NGAN SACH)
  =&gt; Neu ML cham 250 ms ma KHONG dat timeout 100 ms -&gt; p99 vot len 292 ms (nguy co nghen pool &amp; timeout cong!).

Mo phong kinh te 1,000,000 GD/thang (TB 400,000 VND, gian lan that 0.25% = 2,500 ca, phoi nhiem 1,000,000,000 VND/thang):
  [Khong co moc gian lan (cho qua 100%)]
    Gian lan lot luoi (100.0%): 1,000,000,000 VND | Chan nham khach that (0 ca): 0 VND | Roi bo o OTP/Challenge: 0 VND
    =&gt; TONG CHI PHI KINH TE THANG: 1,000,000,000 VND
  [Nguong gat (BLOCK &gt;= 45, khong Challenge | gia dinh minh hoa: recall=92%, FPR=1.5%)]
    Gian lan lot luoi (8.0%): 80,000,000 VND | Chan nham khach that (14,963 ca): 478,800,000 VND | Roi bo o OTP/Challenge: 0 VND
    =&gt; TONG CHI PHI KINH TE THANG: 558,800,000 VND
  [Nguong can bang (BLOCK &gt;= 80, Challenge 30-79 | gia dinh minh hoa: recall=86%, FPR=0.12%, challenge=1.2%, drop=18%)]
    Gian lan lot luoi (14.0%): 140,000,000 VND | Chan nham khach that (1,197 ca): 38,304,000 VND | Roi bo o OTP/Challenge: 34,473,600 VND
    =&gt; TONG CHI PHI KINH TE THANG: 212,777,600 VND</div>

<div class="callout warn"><p><strong>Ghi chú giả định &amp; môi trường đo:</strong> Output trên chạy thật trên máy soạn (macOS arm64, Node v26.8.1). Mọi con số ở Phần A–C đều là <strong>giả định mô hình hoá minh hoạ tự đặt, KHÔNG phải benchmark ngành hay số đo thực nghiệm</strong>: (1) Giả định lưu trữ: <code>720 B</code> dòng audit + <code>210 B</code> chỉ mục, hệ số <code>1,25×</code> fill/WAL PostgreSQL, tỉ lệ nén lạnh <code>18%</code>, đơn giá <code>$0,25/GiB-tháng</code> Managed PG SSD vs <code>$0,015/GiB-tháng</code> R2 vs <code>$15/GiB-tháng</code> Managed Redis RAM. Để hiệu chỉnh Phần A theo schema PostgreSQL thật của bạn, hãy chèn ~100.000 dòng mẫu vào bảng staging, đo dung lượng thực bằng <code>SELECT pg_total_relation_size(&apos;audit_logs&apos;) / 100000.0;</code> (đã gồm bảng, TOAST và mọi chỉ mục), rồi thay con số đo thật đó vào <code>AUDIT_ROW_BYTES</code> (đặt <code>AUDIT_INDEX_BYTES=0 PG_BLOAT_MULT=1</code>). (2) Giả định kinh tế gian lận Phần C: biên lợi nhuận <code>4%</code>, tỉ lệ gian lận gốc <code>0,25%</code>, hệ số khách bỏ đi <code>2×</code>, ngưỡng gắt <code>recall=92% / FPR=1,5%</code> và ngưỡng cân bằng <code>recall=86% / FPR=0,12% / 1,2% khách thật bị thách thức OTP / 18% rớt ở bước OTP</code>. Các tỉ lệ recall/FPR/challenge/rớt bước này chỉ dùng để minh hoạ đánh đổi — hãy thay bằng số đo thật từ nhãn phân tích của đội Fraud Ops và báo cáo chargeback trước khi chỉnh ngưỡng live!</p></div>

<p>Bốn quyết định kiến trúc bật ra ngay từ màn hình số liệu này:</p>
<ol>
  <li><strong>Bảng kiểm toán chỉ-ghi-thêm rất gọn ở app vừa/nhỏ, còn ở quy mô lớn phân vùng + R2 tiết kiệm 79,1%:</strong> theo công thức giả định <code>(720 B + 210 B) × 1,25</code> (hãy tự kiểm lại bằng <code>pg_total_relation_size(&apos;audit_logs&apos;)</code> với payload JSONB thật của bạn), 5 năm nhật ký kiểm toán của <code>cuongthai.com</code> ước tính chỉ khoảng <strong>2,96 GiB</strong> (nằm lọt thỏm trong VPS 6 GB RAM hiện có!). Ngay cả <strong>LabFlow 50 trường</strong> cũng chỉ tốn <strong>31,61 GiB nóng + 22,76 GiB lạnh ($8,24/tháng)</strong> khi phân vùng theo tháng và đẩy dữ liệu quá 12 tháng sang Cloudflare R2. Đừng bao giờ bỏ bảng kiểm toán vì lý do &quot;sợ tốn đĩa&quot;.</li>
  <li><strong>Trạng thái hạn mức tiền đủ nhẹ để giữ bản chuẩn (authoritative) trong PostgreSQL:</strong> ngay cả ở mức <strong>900.000 người dùng hoạt động/ngày</strong>, 90 ngày dữ liệu hạn mức tiền chỉ chiếm <strong>45,26 GiB ($11,32/tháng)</strong> trên SSD PostgreSQL, còn bộ đếm vận tốc 24 giờ chỉ tốn <strong>549,3 MiB ($8,05/tháng)</strong> trong RAM Redis. Hãy để <strong>PostgreSQL ACID</strong> giữ chân lý về hạn mức tiền, và chỉ dùng Redis cho tín hiệu vận tốc cửa sổ ngắn QPS cao.</li>
  <li><strong>Móc chống gian lận bắt buộc có trần timeout cứng:</strong> các bước cục bộ + ghi sổ cái mất ~<code>42 ms</code>, nên mô hình ML p99 <code>45 ms</code> vẫn gọn trong ngân sách <code>120 ms</code> (tổng <code>87 ms</code>). Nếu quên đặt timeout <code>100 ms</code>, chỉ cần ML vọt đuôi lên <code>250 ms</code> là tổng p99 tăng thành <code>292 ms</code> — và nếu lỡ mở giao dịch DB trước khi gọi ML, bạn sẽ cạn sạch pool kết nối PostgreSQL theo Định luật Little (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>)!</li>
  <li><strong>Chặn nhầm khách thật (False Positive) có thể đốt NHIỀU TIỀN HƠN chính khoản gian lận bạn chặn được:</strong> nhìn Phần C dưới bộ giả định minh hoạ của ta. Ngưỡng gắt <code>BLOCK &gt;= 45</code> (giả định recall 92%, FPR 1,5%) chỉ để lọt 80 triệu VND gian lận, nhưng chặn oan <strong>14.963 khách thật</strong> — làm bay <strong>478,8 triệu VND</strong> lợi nhuận và lượng khách quay lại (tổng thiệt hại mô phỏng <strong>558,8 triệu VND</strong>). Thêm dải <strong>xác thực tăng cường (Step-Up Challenge)</strong> ở vùng <code>30–79</code> và chỉ chặn cứng <code>BLOCK</code> từ <code>&gt;= 80</code> (giả định recall 86%, FPR 0,12%, 1,2% gặp OTP, 18% rớt) kéo tổng thiệt hại mô phỏng xuống còn chưa tới một nửa: <strong>212,8 triệu VND</strong> — hãy thay bằng số đo nhãn thật của đội Fraud Ops để tìm điểm tối ưu cho hệ thống của bạn!</li>
</ol>

<h3>3. Bảng nhật ký kiểm toán chỉ ghi thêm: schema, bất biến mức CSDL, che PII, chuỗi băm và mốc neo WORM</h3>
<p>Nhiều lập trình viên mới đi làm hay gộp ba kho dữ liệu hoàn toàn khác bản chất vào chung một tệp log hoặc một bảng. Hãy phân ranh giới rõ ngay từ đầu:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Log ứng dụng / gỡ lỗi (Debug Logs)</th>
      <th>Sổ cái bút toán kép (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>)</th>
      <th>Nhật ký kiểm toán chỉ ghi thêm (Bài này)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Câu hỏi trả lời</strong></td>
      <td>Vì sao endpoint X lỗi 500 hay chạy chậm?</td>
      <td>Mỗi tài khoản đang có chính xác bao nhiêu tiền?</td>
      <td>Ai đổi trạng thái nhạy cảm nào, từ đâu, theo phiếu duyệt nào, và lịch sử có bị sửa lén không?</td>
    </tr>
    <tr>
      <td><strong>Sự kiện tiêu biểu</strong></td>
      <td>Độ trễ HTTP, stack trace, cache hit/miss</td>
      <td>Các bút toán Nợ/Có cân bằng</td>
      <td>Nới hạn mức ngày, duyệt KYC, hoàn tiền tay, chặn gian lận, duyệt chi tiền, cấp quyền admin</td>
    </tr>
    <tr>
      <td><strong>Cam kết giao nhận</strong></td>
      <td>Cố gắng hết sức (chấp nhận lấy mẫu / rớt log)</td>
      <td>Giao dịch ACID chặt trong PostgreSQL</td>
      <td><strong>Cùng một giao dịch ACID</strong> với thay đổi trạng thái (tuyệt đối không mất ngầm!)</td>
    </tr>
    <tr>
      <td><strong>Lưu giữ &amp; chống sửa</strong></td>
      <td>7–30 ngày; xoay vòng ghi đè</td>
      <td>5–10 năm; chỉ ghi thêm + bút toán đảo</td>
      <td>5–7+ năm; chỉ ghi thêm + chuỗi băm SHA-256 + mốc neo WORM bên ngoài</td>
    </tr>
  </tbody>
</table>

<p>Để bảng kiểm toán thật sự là <strong>chỉ ghi thêm (append-only)</strong> và <strong>phát hiện sửa lén (tamper-evident)</strong> thay vì chỉ &quot;hứa miệng trong code&quot;, bạn xếp chồng 4 lớp bảo vệ độc lập:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lớp 1 · Nguyên tử &amp; Che bí mật</span><span class="lz-t">Cùng TX &amp; Bộ lọc</span><span class="lz-d">Ghi <code>audit_logs</code> trong đúng giao dịch PostgreSQL <code>BEGIN ... COMMIT</code> của lệnh đổi tiền/chính sách. Chạy bộ che bí mật (redactor) trước khi ghi để CVV, mật khẩu, JWT và CCCD không bao giờ chạm đĩa.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 2 · Quyền CSDL</span><span class="lz-t">Ít quyền nhất + Trigger</span><span class="lz-d">Tách chủ bảng (<code>migration_owner</code>) khỏi vai trò chạy app <code>app_writer</code> (chỉ có <code>INSERT, SELECT</code>), và áp <code>REVOKE/GRANT</code> + trigger cho <strong>mọi phân vùng con</strong>. Trigger chỉ là lớp chống lỡ tay qua <code>UPDATE/DELETE</code> SQL thường — nó KHÔNG chặn được <code>DROP TABLE</code>, <code>DETACH/DROP PARTITION</code>, <code>TRUNCATE</code> trực tiếp lên phân vùng con hay chủ bảng/superuser chạy <code>DISABLE TRIGGER</code>; chống chủ bảng/superuser là nhiệm vụ của Lớp 3 + Lớp 4.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 3 · Chuỗi băm</span><span class="lz-t">Nối mắt xích SHA-256</span><span class="lz-d">Khoá dòng đầu chuỗi (<code>audit_chain_tips FOR UPDATE</code>), tăng <code>chain_seq</code> và lưu <code>entry_hash = SHA256(prev_hash || cac_truong_chuan)</code>. Chỉ cần sửa hoặc xoá 1 dòng quá khứ là mã băm lệch ngay tại số thứ tự đó và gãy toàn bộ dây phía sau.</span></div>
  <div class="lz-step"><span class="lz-k">Lớp 4 · Mốc neo ngoài</span><span class="lz-t">Ảnh chụp WORM sang R2</span><span class="lz-d">Mỗi giờ (hoặc dày hơn) xuất <code>(anchor_ts, last_seq, tip_hash)</code> + phân vùng cũ sang kho <strong>WORM (Write-Once-Read-Many</strong> — ghi một lần, chỉ đọc) bật Object Lock ở <em>tài khoản tách biệt</em> mà credential của app/DB không thể ghi đè hay xoá. Cửa sổ rủi ro bằng đúng chu kỳ neo (neo theo giờ ⇒ tối đa 1 giờ phần đuôi chưa neo).</span></div>
</div>

<p>Dưới đây là DDL PostgreSQL chuẩn production kết hợp phân vùng theo tháng, bảng đầu chuỗi <code>audit_chain_tips</code> + cột thứ tự <code>chain_seq</code> chống rẽ nhánh, tách quyền role và trigger chặn sửa/xoá (đoạn SQL PostgreSQL này không chạy trực tiếp trong bài vì môi trường soạn không bật PostgreSQL daemon; hành vi tương đương về trigger, che PII, chuỗi băm và đối chiếu mốc neo ngoài đã chạy thật trên <code>node:sqlite</code> ở Demo 2 ngay phía dưới):</p>

<pre><code class="language-sql">-- DDL PostgreSQL chuan production (minh hoa — hanh vi tuong duong chay that o Demo 2 tren node:sqlite)
-- Luu y: khoa 1 dong toan cuc trong audit_chain_tips se tuan tu hoa lenh INSERT audit;
-- khi QPS ghi DINH cham nguong ~500 dong audit/s, chia manh chain_scope (vd 16 bucket) hoac dung cay Merkle!

-- 1) Bang dau chuoi rieng: SELECT ... FOR UPDATE chan 2 TX song song tao chuoi re nhanh
CREATE TABLE audit_chain_tips (
  chain_scope     TEXT PRIMARY KEY,                   -- 'global' hoac 'shard:00'..'shard:15'
  last_seq        BIGINT NOT NULL DEFAULT 0,
  tip_hash        CHAR(64) NOT NULL
);

CREATE TABLE audit_logs (
  audit_id        BIGINT GENERATED ALWAYS AS IDENTITY,
  occurred_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  chain_scope     TEXT NOT NULL DEFAULT 'global',
  chain_seq       BIGINT NOT NULL,                    -- tang don dieu theo tung chain_scope (lay tu audit_chain_tips)
  actor_id        TEXT NOT NULL,
  actor_type      TEXT NOT NULL CHECK (actor_type IN ('USER','ADMIN','SYSTEM')),
  impersonator_id TEXT,                               -- ma phieu/nguoi duyet khi admin thao tac thay
  action          TEXT NOT NULL,
  resource_type   TEXT NOT NULL,
  resource_id     TEXT NOT NULL,
  reason_code     TEXT,
  request_id      TEXT NOT NULL,
  ip_hash         TEXT,                               -- IP da bam kem muoi hoac cat duoi theo quy dinh rieng tu
  before_state    JSONB,                              -- LUON che bi mat truoc khi INSERT
  after_state     JSONB NOT NULL,
  prev_hash       CHAR(64) NOT NULL,
  entry_hash      CHAR(64) NOT NULL,
  PRIMARY KEY (occurred_at, audit_id),
  -- PostgreSQL bat buoc rang buoc UNIQUE tren bang phan vung phai gom cot chia vung (occurred_at);
  -- voi bang Bac 1 chua phan vung, dung thang UNIQUE (chain_scope, chain_seq) + UNIQUE (chain_scope, prev_hash)
  UNIQUE (chain_scope, chain_seq, occurred_at)
) PARTITION BY RANGE (occurred_at);

CREATE INDEX idx_audit_resource ON audit_logs (resource_type, resource_id, occurred_at DESC);
CREATE INDEX idx_audit_actor    ON audit_logs (actor_id, occurred_at DESC);

-- Trong CUNG TX voi thay doi nghiep vu: khoa dau chuoi -&gt; tinh hash -&gt; chen dong -&gt; cap nhat dau chuoi
-- SELECT last_seq, tip_hash FROM audit_chain_tips WHERE chain_scope = $1 FOR UPDATE;
-- INSERT INTO audit_logs (..., chain_scope, chain_seq, prev_hash, entry_hash) VALUES (..., $1, last_seq + 1, tip_hash, $new_hash);
-- UPDATE audit_chain_tips SET last_seq = last_seq + 1, tip_hash = $new_hash WHERE chain_scope = $1;

-- Tach role van hanh (chu bang la migration_owner, KHAC han app_writer!)
-- QUAN TRONG: phai ap REVOKE/GRANT va trigger BEFORE TRUNCATE cho MOI phan vung con khi tao!
REVOKE ALL ON audit_logs FROM app_writer;
GRANT SELECT, INSERT ON audit_logs TO app_writer;
REVOKE ALL ON audit_chain_tips FROM app_writer;
GRANT SELECT, UPDATE ON audit_chain_tips TO app_writer;

CREATE OR REPLACE FUNCTION forbid_audit_mutation() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'AUDIT_APPEND_ONLY: % is forbidden on audit_logs', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_audit_no_ud BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION forbid_audit_mutation();
CREATE TRIGGER trg_audit_no_trunc BEFORE TRUNCATE ON audit_logs
  FOR EACH STATEMENT EXECUTE FUNCTION forbid_audit_mutation();
-- Luu y: trigger Lop 2 chi chan lo tay UPDATE/DELETE qua SQL thuong; KHONG chan DROP TABLE,
-- DETACH/DROP PARTITION, TRUNCATE truc tiep phan vung con hay owner/superuser DISABLE TRIGGER.
-- Chong owner/superuser sua len la viec cua Lop 3 (chuoi bam) + Lop 4 (moc neo WORM ngoai).</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ tin chuỗi băm nội bộ (không có Mốc neo ngoài), tưởng mốc neo bảo vệ luôn phần đuôi chưa neo, HOẶC che bí mật ngắn như CVV bằng <code>tail=4 ký tự cuối</code>!</strong> Ba lỗi này làm sập rất nhiều đội thật: (1) Nếu kẻ xấu chiếm được quyền superuser PostgreSQL, hắn có thể gỡ trigger, sửa dòng #3 rồi <em>tính lại toàn bộ mã băm từ dòng #3 tới dòng cuối</em> — hàm kiểm tra nội bộ DB vẫn báo <code>VALID</code>! Đối chiếu mã băm với <strong>Mốc neo ngoài (External Anchor)</strong> xuất sang kho WORM bật Object Lock ở tài khoản riêng (nơi credential của app/DB không thể ghi đè hay xoá) sẽ bắt được mọi vụ viết lại các dòng <em>trước mốc neo gần nhất</em>. Tuy nhiên, phần đuôi mới ghi <em>sau</em> mốc neo cuối vẫn có thể bị sửa cho tới lần neo kế tiếp — nghĩa là cửa sổ rủi ro bằng đúng chu kỳ neo (neo mỗi giờ ⇒ tối đa 1 giờ; muốn thu hẹp cửa sổ thì neo dày hơn). (2) Chỉ giữ 4 số cuối cho số thẻ 16 chữ số (<code>[MASKED:last4=4242]</code> theo nguyên tắc che PAN của chuẩn PCI DSS) — tuyệt đối KHÔNG áp <code>last4</code> cho <code>cvv</code> 3 số, <code>password</code>, <code>jwt</code> hay <code>cccd</code>, nếu không bạn vừa in nguyên mã CVV ra bảng kiểm toán!</p></div>

<p>Chạy <strong>Demo 2 (Phần 1)</strong> (<code>chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs</code>) để thấy tận mắt cả 4 lớp bảo vệ hoạt động — che PII/bí mật, trigger chặn <code>UPDATE/DELETE</code>, Tấn công A (sửa lén 1 dòng) và Tấn công B (superuser tính lại cả chuỗi băm, CHỈ bị bắt bởi External Anchor):</p>

<pre><code class="language-javascript">// chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs (trich doan Phan 1)
const FULL_REDACT_KEYS = new Set(['cvv', 'password', 'jwt', 'token', 'cccd', 'secret']);
function redactPayload(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    const lk = k.toLowerCase();
    if (lk === 'card_number') out[k] = &#96;[MASKED:last4=&#36;{String(v).slice(-4)}]&#96;;
    else if (FULL_REDACT_KEYS.has(lk)) out[k] = '[REDACTED]';
    else out[k] = typeof v === 'object' ? redactPayload(v) : v;
  }
  return out;
}
// Ham kiem chung doi chieu CA tinh lien tuc noi bo LAN moc neo WORM ngoai
if (expectedExternalAnchor &amp;&amp; prev !== expectedExternalAnchor) {
  return { ok: false, reason: 'EXTERNAL_ANCHOR_MISMATCH ...' };
}</code></pre>

<div class="out">=== PHAN 1: BANG AUDIT_LOGS CHI-GHI-THEM, CHE PII &amp; CHUOI BAM CHONG SUA LEN ===
Che PII/bi mat truoc khi ghi:
  seq=1 (WALLET_TOPUP_CONFIRMED): {"amount_vnd":5000000,"card_number":"[MASKED:last4=4242]","cvv":"[REDACTED]"}
  seq=4 (PAYOUT_APPROVED): {"amount_vnd":12000000,"risk_score":12,"token":"[REDACTED]"}
Chan sua/xoa muc DB: AUDIT_APPEND_ONLY: UPDATE is forbidden on audit_logs
Chan sua/xoa muc DB: AUDIT_APPEND_ONLY: DELETE is forbidden on audit_logs
Kiem chuoi bam ban dau: VALID (5/5 dong) | External Anchor = 140937e01f1a7e0a...
Tan cong A (sua len 1 dong #3): ok=false | TAMPER_DETECTED tai seq=3 (noi dung da bi sua, hash tinh lai khong khop)
Tan cong B (tinh lai ca chuoi bam #3-&gt;#5):
  - Chi kiem noi bo (khong moc neo ngoai): ok=true (BI QUA MAT!)
  - Kiem doi chieu External Anchor (R2 WORM): ok=false | EXTERNAL_ANCHOR_MISMATCH (chuoi noi bo da bi tinh lai toan bo, khac moc neo R2/WORM!)</div>

<p>Một đánh đổi tinh tế về đồng thời với chuỗi băm: việc khoá một dòng <code>global</code> duy nhất trong <code>audit_chain_tips</code> bằng <code>SELECT ... FOR UPDATE</code> chặn các giao dịch song song làm rẽ nhánh chuỗi, nhưng đồng thời cũng tuần tự hoá mọi lệnh <code>INSERT</code> kiểm toán vào chung một đầu chuỗi (y hệt bài toán Hot Account ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>!). Hãy tính số trước khi thiết kế quá tay: <strong>1,5–8 triệu sự kiện/ngày trung bình chỉ khoảng ~17–93 lệnh ghi audit/giây</strong>, và một chuỗi toàn cục duy nhất chạy dư sức tới <strong>vài trăm lệnh ghi audit/giây</strong>. Tuy nhiên cần nhớ tải đỉnh (flash-sale, giờ quyết toán) thường gấp <strong>~5–10× trung bình</strong> (nên hệ 8 triệu/ngày trung bình ~93/s có thể vọt gần ~500–900 ghi/s lúc cao điểm). Chỉ khi lưu lượng ghi <em>đỉnh</em> tiến sát ngưỡng <strong>~500 ghi/giây</strong> bạn mới cần chuyển sang <strong>chuỗi băm phân mảnh</strong> (vd 16 bucket theo <code>hash(actor_id) % 16</code>) hoặc gom lô mỗi phút tính <strong>gốc cây Merkle (Merkle root</strong> — <em>một mã băm tổng duy nhất tính từ dưới lên theo cây nhị phân trên cả lô dòng, sửa bất kỳ 1 dòng nào cũng làm đổi mã gốc</em>) — giữ nguyên năng lực chống sửa lén mà không tạo nút thắt khoá ghi!</p>

<h3>4. Hạn mức tiền theo ngày: bậc KYC, lỗi đua TOCTOU, bùng nổ nửa đêm và cơ chế Giữ / Chốt / Trả</h3>
<p>Bộ giới hạn tần suất HTTP ở <a href="/courses/system-design/learn?lessonSlug=sysd-5-1-thuat-toan">Chương 5 (Bài 5.1–5.3)</a> chỉ đếm <em>số request mỗi giây</em> (&quot;tối đa 60 req/phút&quot;). Hạn mức tài chính đếm <strong>tổng giá trị tiền cộng dồn theo cửa sổ thời gian</strong> — và hoạt động khác hẳn. Kẻ xấu chỉ cần gửi đúng <em>hai</em> request rút 50.000.000 VND là lọt qua bộ rate limit 60 req/phút một cách nhẹ nhàng, nhưng lại rút cạn sạch quỹ chi tiền của bạn!</p>
<p>Ở ví điện tử và nền tảng thanh toán thật, hạn mức tiền được chia bậc theo <strong>cấp xác minh danh tính KYC (Know Your Customer)</strong> cộng thêm một <strong>cầu dao tổng toàn sàn (platform circuit breaker)</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Bậc KYC</th>
      <th>Trần mỗi giao dịch (VND)</th>
      <th>Trần theo ngày lịch (UTC+7)</th>
      <th>Trần trượt 24 giờ (VND)</th>
      <th>Trần theo tháng (VND)</th>
      <th>Tình huống áp dụng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>UNVERIFIED</code> (Chưa xác minh)</td>
      <td>500.000</td>
      <td>1.000.000</td>
      <td>1.200.000</td>
      <td>5.000.000</td>
      <td>Sinh viên mới mua khoá học (không cho rút tiền mặt)</td>
    </tr>
    <tr>
      <td><code>BASIC</code> (Email + SĐT)</td>
      <td>3.000.000</td>
      <td>5.000.000</td>
      <td>6.000.000</td>
      <td>30.000.000</td>
      <td>Hoàn tiền cọc thiết bị LabFlow / ví quy mô nhỏ</td>
    </tr>
    <tr>
      <td><code>VERIFIED</code> (eKYC + khớp STK)</td>
      <td>20.000.000</td>
      <td>50.000.000</td>
      <td>60.000.000</td>
      <td>300.000.000</td>
      <td>Giảng viên đã xác minh / rút doanh thu định kỳ</td>
    </tr>
    <tr>
      <td><code>PLATFORM_GLOBAL</code> (Cầu dao sàn)</td>
      <td>—</td>
      <td>2.000.000.000</td>
      <td>2.500.000.000</td>
      <td>—</td>
      <td>Tự động dừng MỌI lệnh chi tự động nếu bug hay hacker rút tiền bất thường!</td>
    </tr>
  </tbody>
</table>

<p>Ba lỗi lập trình kinh điển làm thủng hệ thống hạn mức ngày ngay ngày đầu chạy thật:</p>
<ol>
  <li><strong>Lỗi đua TOCTOU (Time-of-Check to Time-of-Use — lệch giữa lúc kiểm và lúc dùng):</strong> code chạy <code>SELECT SUM(amount) FROM payouts WHERE ...</code>, kiểm tra <code>used + 2.000.000 &lt;= 5.000.000</code> ở Node.js rồi mới ghi. Kẻ xấu bắn 4 request song song trong 1 mili-giây (bằng <code>Promise.all</code> hoặc HTTP/2): cả 4 đều đọc ra <code>used = 0</code>, cả 4 đều qua cửa, và <strong>8.000.000 VND</strong> bay khỏi quỹ dù hạn mức là 5.000.000 VND!</li>
  <li><strong>Bùng nổ qua mốc nửa đêm (Midnight Boundary Burst) + Lệch múi giờ:</strong> nếu chỉ kiểm theo ngày lịch, kẻ xấu rút 5.000.000 VND lúc <code>23:59:50+07:00</code> rồi rút tiếp 5.000.000 VND lúc <code>00:00:05+07:00</code> — rút <strong>10.000.000 VND chỉ trong 15 giây</strong>! Tệ hơn, nếu server tính ngày theo giờ <code>UTC</code> thay vì <code>Asia/Ho_Chi_Minh (UTC+7)</code>, người dùng Việt Nam thấy hạn mức ngày tự dưng reset lúc 7 giờ sáng! Cách trị dứt điểm là kiểm đồng thời <strong>Ngày lịch (UTC+7) VÀ Cửa sổ trượt 24 giờ (Rolling 24h)</strong>.</li>
  <li><strong>Chết oan hạn mức khi ngân hàng lỗi vs Lọt giao dịch đang bay:</strong> nếu đợi ngân hàng báo thành công mới cộng vào <code>used</code>, các lệnh song song sẽ vượt rào; còn nếu cộng vĩnh viễn trước khi gọi ngân hàng mà ngân hàng từ chối vì nhập nhầm số tài khoản, người dùng mất oan hạn mức cả ngày!</li>
</ol>

<p>Khuôn mẫu chuẩn production khớp hoàn hảo với Pha 1 và Pha 3 của <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>: <strong>Giữ hạn mức nguyên tử → Chốt hoặc Hoàn trả (Atomic Reserve → Settle / Release)</strong> trên bảng <code>daily_limit_usage</code> được khoá trong cùng giao dịch PostgreSQL với <code>LEDGER_RESERVED</code>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Giữ nguyên tử</span><span class="lz-t">Khoá dòng &amp; Kiểm 2 cửa sổ</span><span class="lz-d">Trong TX Pha 1: khoá <code>account_limit_locks</code> + upsert <code>daily_limit_usage (account_id, limit_key, day_vn)</code>. Kiểm <code>settled + reserved + amt &lt;= daily_cap</code> VÀ tổng trượt 24h <code>&lt;= rolling_cap</code>. Cộng <code>reserved_minor</code> + ghi <code>limit_reservations</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Gọi ngân hàng</span><span class="lz-t">Không giữ khoá DB</span><span class="lz-d"><code>COMMIT</code> nhanh (~6 ms) rồi mới gọi API ngân hàng. Mọi request song song đến sau đều thấy ngay phần <code>reserved_minor</code> vừa tăng nên không thể luồn lách!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3a · Ngân hàng duyệt</span><span class="lz-t">SETTLED (Chốt)</span><span class="lz-d">Chuyển <code>reserved_minor -= amt</code>, <code>settled_minor += amt</code>, đổi phiếu giữ sang <code>SETTLED</code> trong cùng giao dịch chốt sổ cái.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3b · Ngân hàng từ chối</span><span class="lz-t">RELEASED (Trả lại)</span><span class="lz-d">Trừ lại <code>reserved_minor -= amt</code>, đổi phiếu sang <code>RELEASED</code> song hành với bút toán đảo (Reversal) để người dùng nhập lại số tài khoản đúng mà không mất oan hạn mức.</span></div>
</div>

<p>Đây là mẫu SQL PostgreSQL chuẩn cho Bước 1 kiểm đủ <strong>cả 3 ngưỡng</strong> (theo từng giao dịch, ngày lịch UTC+7 và cửa sổ trượt 24h) trong cùng một giao dịch (đoạn SQL minh hoạ không chạy trực tiếp do sandbox không chạy PostgreSQL; hành vi tương đương với <code>BEGIN IMMEDIATE</code> đã chạy thật ở Demo 2 Phần 2 trên <code>node:sqlite</code>). Hãy để ý vì sao ta dùng <code>INSERT ... (0, 0) ON CONFLICT DO NOTHING</code> rồi mới chạy <code>UPDATE ... WHERE</code> có điều kiện, thay vì nhét thẳng <code>$3</code> vào <code>INSERT ... ON CONFLICT DO UPDATE ... WHERE</code>: trong PostgreSQL, mệnh đề <code>WHERE</code> của <code>ON CONFLICT DO UPDATE</code> <strong>chỉ chạy ở nhánh UPDATE</strong> — lệnh đầu tiên trong ngày (đi nhánh <code>INSERT</code>) sẽ lọt qua mà không hề kiểm hạn mức!</p>

<pre><code class="language-sql">-- Mau PostgreSQL giu han muc hai cua so nguyen tu (minh hoa — logic tuong duong chay o Demo 2)
-- Chay trong CUNG giao dich ACID voi LEDGER_RESERVED (Bai 8.3 Pha 1)
-- Tham so: $1=account_id, $2=limit_key, $3=amount_minor, $4=daily_cap, $5=per_tx_cap, $6=rolling_24h_cap, $7=reservation_id

-- 1) Khoa dong cha theo (account_id, limit_key) de ngay ca 23:59:59 va 00:00:01 cung tuan tu hoa
SELECT 1 FROM account_limit_locks
WHERE account_id = $1 AND limit_key = $2
FOR UPDATE;

-- 2) Kiem cua so truot 24h ngay sau khi da nam khoa tai khoan
SELECT COALESCE(SUM(amount_minor), 0) AS rolling_used
FROM limit_reservations
WHERE account_id = $1
  AND limit_key = $2
  AND status IN ('RESERVED', 'SETTLED')
  AND created_at &gt; now() - interval '24 hours';
-- Trong app/PLpgSQL: neu rolling_used + $3 &gt; $6 =&gt; ROLLBACK (ROLLING_24H_LIMIT_EXCEEDED)

-- 3) Dam bao dong ngay hom nay (UTC+7) da ton tai voi 0 truoc khi UPDATE co dieu kien (an toan ca GD dau ngay!)
INSERT INTO daily_limit_usage (account_id, limit_key, day_vn, settled_minor, reserved_minor)
VALUES ($1, $2, (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, 0, 0)
ON CONFLICT (account_id, limit_key, day_vn) DO NOTHING;

-- 4) Giu han muc co dieu kien: kiem CA tran moi giao dich ($5) LAN tran ngay ($4) tren MOI request
UPDATE daily_limit_usage
SET reserved_minor = reserved_minor + $3
WHERE account_id = $1
  AND limit_key = $2
  AND day_vn = (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date
  AND $3 &gt; 0
  AND $3 &lt;= $5                                      -- kiem tran moi giao dich
  AND settled_minor + reserved_minor + $3 &lt;= $4     -- kiem tran ngay lich
RETURNING settled_minor, reserved_minor;
-- Neu tra ve 0 dong =&gt; PER_TX_LIMIT_EXCEEDED hoac DAILY_LIMIT_EXCEEDED (ROLLBACK ngay lap tuc!)

-- 5) Chen dong limit_reservations trong CUNG TX de cac luot kiem rolling-24h sau thay ngay
INSERT INTO limit_reservations (reservation_id, account_id, limit_key, day_vn, amount_minor, status, created_at)
VALUES ($7, $1, $2, (now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date, $3, 'RESERVED', now());</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lưu hạn mức tiền CHỈ trên Redis, HOẶC chỉ khoá dòng theo ngày mà quên khoá xuyên mốc nửa đêm!</strong> Hai lỗi cực tinh vi: (1) Redis rất tốt cho bộ đếm vận tốc (Chương 5), nhưng nếu Redis khởi động lại mất dữ liệu chưa đồng bộ AOF, failover lệch nhịp hoặc tự đẩy khoá (eviction) khi cạn RAM, bộ đếm tiền ngày của người dùng âm thầm nhảy về <strong>0 VND</strong> — kẻ xấu rút gấp đôi ngay! Hạn mức tiền bản chuẩn luôn phải nằm trong giao dịch ACID PostgreSQL. (2) Nếu bạn chỉ khoá dòng <code>(account_id, limit_key, day_vn)</code>, hai request gửi lúc <code>23:59:59.990</code> và <code>00:00:00.010</code> sẽ khoá <em>hai dòng ngày khác nhau</em> và đua nhau vượt trần 24 giờ trượt! Khoá dòng cha <code>account_limit_locks (account_id, limit_key)</code> (hoặc <code>pg_advisory_xact_lock</code>) sẽ bịt kín kẽ hở xuyên nửa đêm này.</p></div>

<p>Xem kết quả <strong>Demo 2 (Phần 2)</strong> — chứng kiến cả hai bản ngây thơ vỡ trận, rồi thấy bộ máy hai cửa sổ + Giữ/Chốt/Trả nguyên tử ép đúng tổng cộng dồn, trả lại hạn mức khi ngân hàng lỗi, và chặn đứng cú rút bùng nổ 15 giây qua mốc 00:00. <em>(Lưu ý trung thực về môi trường chạy: vì <code>node:sqlite</code> chạy đồng bộ trên một kết nối duy nhất, Kịch bản 1 chỉ mô phỏng kết quả tuần tự giống như sau khi <code>FOR UPDATE</code> trên PostgreSQL đã xếp hàng các request — tức chứng minh logic cộng dồn hai cửa sổ chứ chưa chứng minh tranh chấp khoá nhiều kết nối thật; xem bước Thực hành 2 để thử đua thật bằng <code>Promise.all</code> trên PostgreSQL!)</em></p>

<pre><code class="language-javascript">// chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs (trich doan Phan 2)
// Trong BEGIN IMMEDIATE: kiem dong thoi ngay lich (UTC+7) VA cua so truot 24h
const dayUsed = dayRow.settled_minor + dayRow.reserved_minor;
if (dayUsed + amountMinor &gt; DAILY_LIMIT_VND) {
  db.exec('ROLLBACK');
  return { ok: false, code: 'DAILY_LIMIT_EXCEEDED', ... };
}
const rolling = db.prepare(
  "SELECT COALESCE(SUM(amount_minor), 0) AS total FROM limit_reservations " +
  "WHERE account_id = ? AND limit_key = ? AND status IN ('RESERVED','SETTLED') AND created_at_ms &gt; ?"
).get(accountId, limitKey, windowStartMs);
if (rolling.total + amountMinor &gt; ROLLING_24H_LIMIT_VND) {
  db.exec('ROLLBACK');
  return { ok: false, code: 'ROLLING_24H_LIMIT_EXCEEDED', ... };
}</code></pre>

<div class="out">=== PHAN 2: HAN MUC TIEN (PER-TX=3,000,000 | NGAY UTC+7=5,000,000 | ROLLING 24H=6,000,000 VND) ===
-- [Ban ngay tho] Mo phong 4 request 2,000,000 VND doc cung luc (khong khoa dong) --
  Req #1: doc used=0 &lt;= han muc -&gt; DUYET! (tong da chi: 2,000,000 VND)
  Req #2: doc used=0 &lt;= han muc -&gt; DUYET! (tong da chi: 4,000,000 VND)
  Req #3: doc used=0 &lt;= han muc -&gt; DUYET! (tong da chi: 6,000,000 VND)
  Req #4: doc used=0 &lt;= han muc -&gt; DUYET! (tong da chi: 8,000,000 VND)
  =&gt; HAU QUA TOCTOU: Chi mat 8,000,000 VND / han muc 5,000,000 VND (vuot +3,000,000 VND!)
-- [Ban ngay tho] Bung no qua moc nua dem (chi kiem calendar day) --
  2026-12-06T23:59:50+07:00 (ngay 2026-12-06): DUYET 5,000,000 VND
  2026-12-07T00:00:05+07:00 (ngay 2026-12-07): DUYET 5,000,000 VND
  =&gt; HAU QUA BOUNDARY BURST: Rut 10,000,000 VND chi trong 15 giay (gap 2.0x han muc ngay)!

-- [Ban chuan production] 2 cua so (Ngay UTC+7 + Rolling 24h) + Atomic Reserve / Settle / Release --
Kich ban 1: 4 request 2,000,000 VND lien tiep (mo phong ket qua sau khi FOR UPDATE tuan tu hoa, han muc ngay 5,000,000):
  Req #1: SETTLED 2,000,000 VND | ngay=2,000,000 | rolling24h=2,000,000
  Req #2: SETTLED 2,000,000 VND | ngay=4,000,000 | rolling24h=4,000,000
  Req #3: TU CHOI [DAILY_LIMIT_EXCEEDED] (ngay 2026-12-06 da dung+giu=4,000,000, con lai=1,000,000 VND)
  Req #4: TU CHOI [DAILY_LIMIT_EXCEEDED] (ngay 2026-12-06 da dung+giu=4,000,000, con lai=1,000,000 VND)
Kich ban 2: Giu 1,000,000 VND -&gt; ngan hang tu choi -&gt; Release tra lai han muc:
  Buoc 1 (Reserve): ok=true | ngay da giu+dung=5,000,000 VND
  Buoc 2 (Bank fail -&gt; Release): settled=4,000,000, reserved=0 -&gt; tra lai han muc tam giu!
  Buoc 3 (Thu lai voi STK dung): ok=true | ngay=5,000,000 VND (khong bi oan han muc!)
Kich ban 3: Chong bung no nua dem (usr_binh rut 3M luc 23:59:50 + 3M luc 00:00:05 + 1M luc 00:00:20):
  2026-12-06T23:59:50+07:00 (3,000,000 VND): DUYET | ngay 2026-12-06=3,000,000 | rolling24h=3,000,000
  2026-12-07T00:00:05+07:00 (3,000,000 VND): DUYET | ngay 2026-12-07=3,000,000 | rolling24h=6,000,000
  2026-12-07T00:00:20+07:00 (1,000,000 VND): TU CHOI [ROLLING_24H_LIMIT_EXCEEDED] (rolling 24h da dung=6,000,000, con lai=0 VND)</div>

<h3>5. Móc chấm điểm rủi ro tiền phê duyệt: tín hiệu đồng bộ, 4 bậc quyết định, suy giảm an toàn và Shadow Mode</h3>
<p>Hạn mức ngăn một tài khoản rút cạn sạch quỹ, nhưng kẻ gian tinh vi luôn đi <em>dưới</em> hạn mức: chúng tạo 40 tài khoản mới, chạy <strong>carding</strong> (<em>thử hàng loạt số thẻ đánh cắp bằng nhiều lệnh nạp nhỏ 20.000 VND để lọc thẻ còn sống</em>), chia nhỏ lệnh rút thành 4.900.000 VND liên tiếp sát dưới ngưỡng duyệt 5.000.000 VND (<strong>chia nhỏ né ngưỡng — structuring / smurfing</strong>), hoặc nạp bằng thẻ trộm rồi rút ngay sang <strong>tài khoản trung gian / mule account</strong> (<em>tài khoản ngân hàng hoặc ví đi thuê/mượn để nhận rồi chuyển tẩu tán tiền bẩn</em>). Vì thế mọi hệ thống thanh toán đều đặt một <strong>Móc chấm điểm rủi ro tiền phê duyệt (Pre-Approval Fraud Hook)</strong> chạy đồng bộ <em>trước</em> khi giữ tiền trên sổ cái hay gọi ngân hàng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chặng 1 · &lt; 1 ms</span><span class="lz-t">Danh sách cứng (Short-Circuit)</span><span class="lz-d">Tra <code>denylist</code> (STK lừa đảo đã xác nhận, thiết bị giả lập thử thẻ, IP xấu) và <code>allowlist</code> (tài khoản quyết toán nội bộ). Trúng danh sách đen thì trả ngay <code>BLOCK (100)</code> mà không cần gọi ML!</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 2 · &lt; 20 ms</span><span class="lz-t">Luật vận tốc &amp; hành vi</span><span class="lz-d">Đọc bộ đếm nhanh từ Redis/cục bộ (số lệnh/5 phút, số lần rút sát ngưỡng, tuổi tài khoản mới, thiết bị mới + tiền lớn, tỉ lệ nạp-rút gấp, số tiền vọt 4× trung bình 30 ngày) rồi cộng điểm xác định.</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 3 · &lt;= 100 ms</span><span class="lz-t">Mô hình ML + Timeout</span><span class="lz-d">Gọi dịch vụ chấm điểm ML kèm <code>AbortController</code> timeout chặt (vd 100 ms). Nếu quá giờ, áp dụng <strong>chính sách suy giảm theo chiều dòng tiền</strong> — và TUYỆT ĐỐI KHÔNG hạ cấp một lệnh vốn đã bị luật cục bộ <code>BLOCK</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Chặng 4 · Lưu &amp; Hành động</span><span class="lz-t">4 bậc quyết định + Audit</span><span class="lz-d">Ánh xạ điểm <code>0–100</code> sang <code>ALLOW</code>, <code>STEP_UP_CHALLENGE</code>, <code>MANUAL_REVIEW</code> hoặc <code>BLOCK</code>. Lưu chi tiết lý do + <code>ruleset_version</code> vào nội bộ; chỉ trả thông báo chung cho khách; chạy song song luật mới ở <strong>Shadow Mode</strong>.</span></div>
</div>

<p>Đừng bao giờ thiết kế chống gian lận kiểu nhị phân <code>ALLOW / BLOCK</code> — và cũng đừng dùng chung một chính sách khi ML timeout cho đơn mua hàng vào với lệnh rút tiền ra! Hãy theo dõi luồng rẽ nhánh qua <strong>4 cổng quyết định</strong> (kiểm danh sách đen/luật cứng trước, sau đó ánh xạ điểm tổng — hoặc rẽ sang nhánh suy giảm theo chiều dòng tiền nếu ML quá <code>100 ms</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhánh 1 · Điểm 0–29</span><span class="lz-t">ALLOW (Làn xanh)</span><span class="lz-d">Không dính denylist và điểm <code>&lt; 30</code> (hoặc ML timeout với đơn mua nhỏ vào <code>&lt;= 1M VND</code> có luật cục bộ sạch) ⇒ đi thẳng vào Giữ hạn mức + <code>LEDGER_RESERVED</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh 2 · Điểm 30–59</span><span class="lz-t">STEP_UP_CHALLENGE</span><span class="lz-d">Rủi ro trung bình (hoặc ML timeout với lệnh rút <code>&lt; 2M VND</code>) ⇒ dừng trước khi chạm sổ cái; yêu cầu thêm OTP, <strong>WebAuthn/Passkey</strong> (<em>xác thực sinh trắc học/khoá cứng trên thiết bị</em>) hoặc <strong>3DS2</strong> (<em>3-D Secure 2 — ngân hàng phát hành thẻ xác nhận chủ thẻ qua app/OTP</em>).</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh 3 · Điểm 60–79</span><span class="lz-t">MANUAL_REVIEW</span><span class="lz-d">Rủi ro cao (hoặc ML timeout với lệnh rút <code>&gt;= 2M VND</code>) ⇒ tạm giữ tiền vào <code>liability:risk_hold</code> kèm mốc hết hạn <code>expires_at</code> và đẩy phiếu sang hàng đợi Fraud Ops.</span></div>
  <div class="lz-step"><span class="lz-k">Nhánh 4 · Điểm 80–100</span><span class="lz-t">BLOCK (Chặn cứng)</span><span class="lz-d">Trúng denylist hoặc điểm <code>&gt;= 80</code> (ngay cả khi ML timeout, lệnh <code>BLOCK</code> cục bộ không bao giờ bị hạ cấp!) ⇒ từ chối bằng thông báo chung; ghi đủ <code>reasons_json</code> vào <code>fraud_evaluations</code> + <code>audit_logs</code>.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Điểm / Tình huống</th>
      <th>Quyết định</th>
      <th>Trải nghiệm người dùng</th>
      <th>Hành động hệ thống &amp; sổ cái</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>0 – 29</code></td>
      <td><code>ALLOW</code></td>
      <td>Duyệt tức thì, mượt hoàn toàn</td>
      <td>Đi tiếp vào bước Giữ hạn mức + <code>LEDGER_RESERVED</code> + gọi cổng/ngân hàng.</td>
    </tr>
    <tr>
      <td><code>30 – 59</code></td>
      <td><code>STEP_UP_CHALLENGE</code></td>
      <td>Mời xác thực thêm OTP, Passkey/WebAuthn (sinh trắc học/khoá cứng) hoặc 3DS2 (xác thực 3-D Secure 2 từ ngân hàng phát hành thẻ)</td>
      <td>Tạm dừng trước khi dịch chuyển tiền; xác thực xong gửi lại kèm mã challenge đã ký.</td>
    </tr>
    <tr>
      <td><code>60 – 79</code></td>
      <td><code>MANUAL_REVIEW</code></td>
      <td>&quot;Giao dịch đang được kiểm tra an toàn (dự kiến &lt;= 15 phút)&quot;</td>
      <td>Tạm giữ tiền ở tài khoản <code>liability:risk_hold</code>; đẩy phiếu vào hàng đợi đội Ops có SLA và tự hết hạn.</td>
    </tr>
    <tr>
      <td><code>80 – 100</code> hoặc Denylist</td>
      <td><code>BLOCK</code></td>
      <td>Từ chối với thông báo chung (không lộ luật nào kích hoạt!)</td>
      <td>Từ chối không chạm sổ cái; ghi đủ danh sách lý do + <code>ruleset_version</code> vào <code>fraud_evaluations</code> + <code>audit_logs</code>.</td>
    </tr>
    <tr>
      <td><strong>ML Timeout (&gt; 100 ms) — Đơn mua nhỏ vào hệ thống</strong></td>
      <td><strong>Fail-Open có hàng rào</strong></td>
      <td>Cho qua nếu luật cục bộ sạch</td>
      <td>KHÔNG bỏ qua luật cục bộ/denylist! Chỉ cho qua dưới trần nhỏ (vd &lt;= 1.000.000 VND) và báo trực sự cố.</td>
    </tr>
    <tr>
      <td><strong>ML Timeout (&gt; 100 ms) — Lệnh chi tiền ra ngân hàng</strong></td>
      <td><strong>Fail-Safe (OTP / Duyệt tay)</strong></td>
      <td>Yêu cầu OTP (&lt; 2M) hoặc Duyệt tay (&gt;= 2M)</td>
      <td>Lấy mức chặt hơn <code>maxSeverity(localDecision, floorDecision)</code> — tiền chuyển đi không hoàn tác được KHÔNG BAO GIỜ mở toang, và lệnh đã bị luật cục bộ <code>BLOCK</code> KHÔNG BAO GIỜ bị hạ cấp!</td>
    </tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>Cách hạch toán và phát hiện hết hạn cho tài khoản <code>liability:risk_hold</code> trong sổ cái bút toán kép (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a> &amp; <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>):</strong> Đừng chỉ bật một cột cờ <code>is_frozen = true</code> — hãy ghi mọi khoản tạm giữ rủi ro thành bút toán cân bằng song song với một dòng theo dõi thời hạn <code>risk_holds (hold_id, ledger_tx_id, status, expires_at)</code> trong cùng giao dịch ACID:</p>
<ul>
  <li><strong>Tiền nạp vào bị giữ duyệt tay (vd 3.900.000 VND nạp khả nghi đã vào cổng):</strong> Giữ tiền = <code>DEBIT asset:bank_clearing 3.900.000</code> / <code>CREDIT liability:risk_hold 3.900.000</code> (tiền đã về ngân hàng nhưng CHƯA vào ví khả dụng). Đội Ops duyệt ⇒ <code>DEBIT liability:risk_hold</code> / <code>CREDIT liability:user_wallet:{uid}</code>; Ops từ chối (hoàn về nguồn) ⇒ <code>DEBIT liability:risk_hold</code> / <code>CREDIT asset:bank_clearing</code>.</li>
  <li><strong>Lệnh rút ra bị giữ duyệt tay (vd 3.900.000 VND rút ngân hàng):</strong> Giữ tiền = <code>DEBIT liability:user_wallet:{uid} 3.900.000</code> / <code>CREDIT liability:risk_hold 3.900.000</code> (đóng băng số dư khả dụng). Ops duyệt ⇒ <code>DEBIT liability:risk_hold</code> / <code>CREDIT liability:payout_clearing</code> (rồi chuyển khoản ngân hàng theo Bài 8.3); Ops từ chối hoặc <strong>quá hạn SLA</strong> (vd 24 giờ) ⇒ ghi bút toán đảo cân bằng <code>DEBIT liability:risk_hold</code> / <code>CREDIT liability:user_wallet:{uid}</code> + đổi <code>limit_reservations</code> sang <code>RELEASED</code>.</li>
  <li><strong>Phát hiện &amp; giải phóng khoản giữ bị treo:</strong> Chạy worker quét luỹ đẳng định kỳ truy vấn <code>WHERE status = &apos;HELD&apos; AND expires_at &lt;= now()</code> (đúng khuôn mẫu sweeper hết hạn ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>) và bật cảnh báo khi số dư <code>account_balances(liability:risk_hold)</code> tồn quá tuổi SLA — đảm bảo không đồng nào bị giam vĩnh viễn!</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả chi tiết luật bị kích hoạt ra JSON lỗi cho client, HOẶC đẩy luật gian lận mới thẳng lên <code>BLOCK</code> mà bỏ qua Shadow Mode!</strong> Nếu API trả về <code>{ &quot;error&quot;: &quot;Bị chặn: 3 lệnh rút &gt;= 4.500.000 VND trong 10 phút&quot; }</code>, bạn vừa tặng không cho kẻ xấu đúng ngưỡng phòng thủ — hai phút sau chúng sẽ đổi sang rút <code>4.400.000 VND</code> mỗi 11 phút! Luôn trả thông báo chung cho client và chỉ ghi <code>reasons_json</code> vào bảng nội bộ. Tương tự, đừng bao giờ bật thẳng luật mới lên <code>LIVE</code>: hãy chạy ở <strong>Shadow Mode (chế độ bóng — chạy ngầm song song không chặn thật)</strong> trong 3–7 ngày để đo báo cáo sai khác, nếu không chỉ một luật quá chặt sẽ chặn nhầm cả khách hàng lẫn giảng viên xịn!</p></div>

<div class="callout warn"><p><strong>Đi sâu từng thủ đoạn gian lận &amp; bảo mật thẻ (khoá đang được hoàn thiện):</strong> Các kiểu gian lận chuyên sâu như thử thẻ (card testing), thẻ đánh cắp, khiếu nại gian, lạm dụng mã giảm giá/voucher, 3-D Secure và phạm vi PCI DSS sẽ được học kỹ ở <a href="/courses/online-payments/learn?lessonSlug=pay-10-1-kieu-gian-lan">Online Payments 10.1 — Gian lận thường gặp</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-10-2-phong-thu">10.2 — Phòng thủ: vận tốc, 3DS và chấm điểm rủi ro</a>, <a href="/courses/online-payments/learn?lessonSlug=pay-10-3-ma-giam-gia">10.3 — Mã giảm giá không bị lạm dụng</a> và <a href="/courses/online-payments/learn?lessonSlug=pay-9-1-pci">9.1 — PCI DSS cho lập trình viên</a>.</p></div>

<p>Chạy <strong>Demo 3</strong> (<code>chay/sysd-8-4-kiem-toan/03-moc-chong-gian-lan-va-shadow-mode.mjs</code>): Phần 1 chạy 8 tình huống thật qua bộ luật sống <code>rules-v2.4</code> và luật thử nghiệm bóng <code>rules-v2.5-shadow</code> — chứng minh cắt ngắn danh sách đen, bắt chia nhỏ smurfing, suy giảm theo chiều dòng tiền khi ML timeout, và Shadow Mode kịp bắt sống 2 ca làm phiền/chặn oan khách thật trước khi lên production. Phần 2 đo hiệu năng <strong>10.000 lượt chấm điểm cục bộ + tra denylist SQLite</strong> (một lần chạy trên máy soạn macOS arm64, Node v26.8.1 — máy bạn sẽ khác):</p>

<pre><code class="language-javascript">// chay/sysd-8-4-kiem-toan/03-moc-chong-gian-lan-va-shadow-mode.mjs (trich doan)
const SEVERITY = { ALLOW: 0, STEP_UP_CHALLENGE: 1, MANUAL_REVIEW: 2, BLOCK: 3 };
const stricterDecision = (a, b) =&gt; (SEVERITY[a] &gt;= SEVERITY[b] ? a : b);

if (tx.mlLatencyMs &gt; ML_TIMEOUT_MS) {
  const localDecision = scoreToDecision(Math.min(100, score));
  if (tx.direction === 'INBOUND_PURCHASE' &amp;&amp; tx.amountVnd &lt;= 1_000_000) {
    decision = localDecision; // Fail-open CO HANG RAO luat cuc bo
  } else {
    const floorDecision = tx.amountVnd &gt;= 2_000_000 ? 'MANUAL_REVIEW' : 'STEP_UP_CHALLENGE';
    decision = stricterDecision(localDecision, floorDecision); // Khong bao gio ha cap BLOCK cuc bo!
  }
}</code></pre>

<div class="out">=== PHAN 1: MOC CHAM DIEM RUI RO TIEN PHE DUYET (CHALLENGE&gt;=30 | REVIEW&gt;=60 | BLOCK&gt;=80 | ML_TIMEOUT=100ms) ===
[1. Sinh vien mua khoa hoc 300k tren may quen]
  LIVE (rules-v2.4): score=  0 | decision=ALLOW             | ml=OK
  Ly do noi bo: CLEAN
[2. Sinh vien mua khoa hoc 250k tren dien thoai moi]
  LIVE (rules-v2.4): score=  5 | decision=ALLOW             | ml=OK
  Ly do noi bo: ML_MODEL(+5)
[3. Giang vien rut 2.5M tren dien thoai moi]
  LIVE (rules-v2.4): score= 40 | decision=STEP_UP_CHALLENGE | ml=OK
  Ly do noi bo: NEW_DEVICE_HIGH_VALUE(+35), ML_MODEL(+5)
  Thong bao tra khach: "Vui long xac thuc OTP / khoa bao mat de tiep tuc."
[4. Tai khoan moi 4h nap 4M roi rut ngay 3.9M (nghi van rua tien)]
  LIVE (rules-v2.4): score= 70 | decision=MANUAL_REVIEW     | ml=OK
  Ly do noi bo: NEW_ACCOUNT_HIGH_AMOUNT(+30:age=4h), RAPID_IN_OUT_LOOP(+25:ratio=0.975), ML_MODEL(+15)
  Thong bao tra khach: "Giao dich dang duoc kiem tra an toan (du kien &lt;= 15 phut)."
[5. Tan cong chia nho (Smurfing): 3 lan rut 4.9M sat nguong 5M trong 4 phut]
  LIVE (rules-v2.4): score=100 | decision=BLOCK             | ml=OK
  Ly do noi bo: VELOCITY_5M_HIGH(+30:count=4), STRUCTURING_SMURFING(+55:near_cap=3), AMOUNT_SPIKE_4X(+15), ML_MODEL(+5)
  Thong bao tra khach: "Giao dich khong the thuc hien luc nay. Vui long lien he ho tro."
[6. STK nhan nam trong danh sach den (tai khoan lua dao da xac nhan)]
  LIVE (rules-v2.4): score=100 | decision=BLOCK             | ml=SKIPPED_HARD_BLOCK
  Ly do noi bo: DENYLIST_BANK:CONFIRMED_MULE_ACCOUNT
  Thong bao tra khach: "Giao dich khong the thuc hien luc nay. Vui long lien he ho tro."
[7. ML Scorer timeout (260ms) khi khach mua khoa 400k -&gt; Fail-Open co hang rao]
  LIVE (rules-v2.4): score=  0 | decision=ALLOW             | ml=TIMEOUT(260ms&gt;100ms)
  Ly do noi bo: ML_TIMEOUT:TIMEOUT(260ms&gt;100ms), DEGRADED_FAIL_OPEN_LOCAL_RULES
[8. ML Scorer timeout (260ms) khi rut 3.0M ra ngan hang -&gt; Fail-Safe Review]
  LIVE (rules-v2.4): score=  0 | decision=MANUAL_REVIEW     | ml=TIMEOUT(260ms&gt;100ms)
  Ly do noi bo: ML_TIMEOUT:TIMEOUT(260ms&gt;100ms), DEGRADED_FAIL_SAFE_MANUAL_REVIEW
  Thong bao tra khach: "Giao dich dang duoc kiem tra an toan (du kien &lt;= 15 phut)."

--- BAO CAO SHADOW MODE (rules-v2.5-shadow: them luat NEW_DEVICE_ANY_AMOUNT +40) ---
So ca doi quyet dinh neu bat thang len production: 2/8
  tx_02: LIVE=ALLOW -&gt; SHADOW=STEP_UP_CHALLENGE (score=45) | 2. Sinh vien mua khoa hoc 250k tren dien thoai moi
  tx_03: LIVE=STEP_UP_CHALLENGE -&gt; SHADOW=BLOCK (score=80) | 3. Giang vien rut 2.5M tren dien thoai moi
=&gt; Ket luan Shadow Mode: Phat hien luat moi lam phien khach mua nho (tx_02 -&gt; OTP) va chan oan giang vien (tx_03 -&gt; BLOCK) -&gt; HOAN bat live, tinh chinh lai!

=== PHAN 2: DO HIEU NANG BO QUY TAC NOI BO (10,000 GIAO DICH, KHONG GHI LOG DB) ===
Tong thoi gian: 6.00 ms | Thong luong: 1,666,667 GD/giay
Do tre moi luot (tra denylist SQLite + cham diem luat): p50=0.0005 ms | p95=0.0008 ms | p99=0.0010 ms
Phan bo quyet dinh: ALLOW=5,000 | CHALLENGE=2,500 | REVIEW=0 | BLOCK=2,500</div>

<p>Để ý con số <code>REVIEW=0</code> ở Phần 2 khi không gọi ML: bộ quy tắc cục bộ chạy trong <code>p99 = 0,0010 ms</code> (cùng tiến trình; trên production qua mạng Redis + PostgreSQL thường khoảng ~<code>5–18 ms</code>) và bắt gọn cả nhóm sạch lẫn nhóm vi phạm rõ như danh sách đen/smurfing, còn mô hình ML giúp đẩy những ca mấp mé biên giới (như <code>tx_04</code> nhảy từ <code>55</code> cục bộ lên <code>70</code>) sang <code>MANUAL_REVIEW</code>!</p>

<h3>6. Góc nhìn kẻ xấu, tình huống &quot;Nếu… thì sao?&quot; và bài học sự cố ngành thật</h3>
<p>Muốn dựng rào chắn tài chính chắc tay, hãy nghĩ bằng đúng đầu óc của kẻ đang tìm cách phá rào:</p>
<ul>
  <li><strong>Đòn 1 — Đua song song rút cạn hạn mức + cắt đôi qua nửa đêm:</strong> kẻ xấu viết script bắn 20 lệnh rút song song lúc <code>23:59:58+07:00</code> và 20 lệnh nữa lúc <code>00:00:02+07:00</code>. <em>Phòng thủ:</em> khoá dòng cha <code>account_limit_locks (account_id, limit_key)</code> trong PostgreSQL, kiểm đồng thời <code>Ngày lịch (UTC+7)</code> và <code>Rolling 24h</code> (<code>SUM</code> trên <code>limit_reservations</code>) + ghi phiếu giữ trong cùng TX, và đặt cầu dao trần chi tiền toàn sàn theo giờ/ngày.</li>
  <li><strong>Đòn 2 — Chia nhỏ né ngưỡng (Smurfing) &amp; Nuôi hàng loạt tài khoản clone:</strong> kẻ xấu chia lệnh rút thành 4.900.000 VND × 3 lần hoặc xoay qua 30 tài khoản mới nhưng chung một số tài khoản ngân hàng nhận tiền hay chung thiết bị. <em>Phòng thủ:</em> đếm vận tốc không chỉ theo <code>account_id</code> mà còn theo <strong><code>recipient_bank_account</code>, <code>device_id</code> và <code>ip_subnet</code></strong> (tín hiệu đồ thị thực thể dùng chung!), kết hợp luật đếm chuỗi giao dịch sát ngưỡng duyệt.</li>
  <li><strong>Đòn 3 — Vòng lặp nạp-rút gấp &amp; trục lợi khuyến mãi:</strong> kẻ xấu dùng thẻ đánh cắp (hoặc tiền thưởng giới thiệu) nạp vào ví A, chuyển nội bộ sang ví B rồi rút mặt ra ngân hàng trước khi chủ thẻ kịp khiếu nại chargeback. <em>Phòng thủ:</em> gắn nhãn <strong>thời gian tạm giữ chờ quyết toán (settlement hold)</strong> cho tiền thưởng/nạp thẻ chưa chín (không cho rút ngay) và chấm điểm <code>rapidDepositCashoutRatio</code> trong móc gian lận.</li>
  <li><strong>Đòn 4 — Thông đồng nội bộ &amp; xoá dấu vết:</strong> nhân viên CSKH biến chất tạm nới hạn mức ngày cho tài khoản người quen lên 100.000.000 VND, đợi rút xong rồi hạ về 5.000.000 VND và cố xoá log. <em>Phòng thủ:</em> <strong>duyệt hai người (Four-Eyes / Maker-Checker)</strong> cho mọi lệnh nới hạn mức (người đề xuất ≠ người duyệt), bắt buộc <code>reason_code + ticket_id</code>, bảng <code>audit_logs</code> chỉ-ghi-thêm ghi cùng TX, và mốc neo WORM xuất mỗi giờ sang kho độc lập.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Redis sập đúng lúc flash-sale thanh toán thì sao?</div><div class="lz-nsub">Vì hạn mức tiền bản chuẩn nằm trong PostgreSQL (không nằm trên Redis), hạn mức ngày và 24h trượt vẫn chạy chính xác 100%. Tra cứu vận tốc trên Redis chạm timeout ngắn (vd 20 ms) rồi lùi về truy vấn đếm nhanh trên PostgreSQL hoặc chế độ suy giảm theo chiều dòng tiền (cho qua đơn mua nhỏ, đòi OTP lệnh rút).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu giảng viên VIP thật sự cần rút gấp 50.000.000 VND vượt hạn mức bậc thì sao?</div><div class="lz-nsub">Tuyệt đối không tắt kiểm tra hạn mức toàn hệ thống! Cấp một <strong>Lệnh nới hạn mức có thời hạn (Time-boxed Limit Override)</strong> cho đúng 1 tài khoản kèm <code>expires_at</code> (vd 2 giờ), có duyệt 2 người (Maker-Checker), và ghi dòng <code>DAILY_LIMIT_OVERRIDE</code> bất biến vào <code>audit_logs</code> kèm giá trị trước/sau và mã ticket hỗ trợ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu nửa đêm đội trực gian lận ngủ hết làm hàng đợi <code>MANUAL_REVIEW</code> ùn ứ thì sao?</div><div class="lz-nsub">Mọi khoản tiền treo ở <code>MANUAL_REVIEW</code> phải ghi kèm dòng <code>risk_holds.expires_at</code> song song với bút toán <code>liability:risk_hold</code> (Mục 5) để worker quét hết hạn luỹ đẳng (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>) tự ghi bút toán đảo và giải phóng hạn mức sau SLA (vd 24 giờ), kèm cảnh báo khi độ sâu hàng đợi hoặc tuổi giữ vượt ngưỡng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu dev lỡ chạy script test ở máy cá nhân chọc nhầm vào bảng gian lận/kiểm toán production thì sao?</div><div class="lz-nsub">Nhớ sự cố thật ngày <strong>10/10/2026</strong> trên <code>cuongthai.com</code> (chạy test/dev dùng khoá R2 thật để lại 98 tệp rác trên production và gửi email thật ra ngoài). Một script test lỡ thêm thiết bị hay STK của khách thật vào bảng <code>denylist</code> production sẽ âm thầm khoá đứng doanh thu thật — bắt buộc tách hẳn hộp cát và chặn khoá live lúc khởi động khi <code>NODE_ENV !== &apos;production&apos;</code>!</div></div></div>
</div>

<p><strong>Bài học từ sự cố và chuẩn ngành có thật:</strong></p>
<ul>
  <li><strong>Gỡ hạn mức rút tiền &amp; thiếu cầu dao tổng toàn sàn (vụ rút ATM &quot;Unlimited Operations&quot;, 2012–2013):</strong> theo cáo trạng của Bộ Tư pháp Mỹ (U.S. DOJ), nhóm tin tặc xâm nhập các đơn vị xử lý thẻ trả trước Mastercard cho ngân hàng <strong>RAKBANK</strong> (UAE) và <strong>Bank of Muscat</strong> (Oman), <strong>gỡ bỏ hạn mức rút tiền và nâng khống số dư thẻ</strong>, rồi huy động các nhóm rút tiền khắp thế giới chiếm đoạt tổng cộng khoảng <strong>45 triệu USD</strong> qua hai đợt — ~5 triệu USD tháng 12/2012 (~4.500 lượt rút tại ~20 quốc gia) và ~40 triệu USD chỉ trong ~10 giờ tháng 2/2013 (~36.000 lượt rút tại 24 quốc gia). <em>Lớp phòng thủ đã thiếu &amp; cách phòng:</em> (1) duyệt 2 người (<strong>Maker-Checker / Four-Eyes</strong>) + cảnh báo kiểm toán thời gian thực khi thay đổi hàng loạt hạn mức/số dư, (2) <strong>cầu dao tổng toàn sàn theo giờ/ngày</strong> (<code>PLATFORM_GLOBAL</code>) độc lập với cấu hình từng thẻ để dù hạn mức từng thẻ bị gỡ vẫn không thể rút 40 triệu USD trong 10 giờ, và (3) chặn bất thường vận tốc/địa lý theo thời gian thực.</li>
  <li><strong>Quản trị rủi ro và lưu giữ hồ sơ kiểm toán (Synapse / Evolve Bank &amp; Trust, 2024):</strong> như đã nêu ở <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>, lệnh cưỡng chế của Cục Dự trữ Liên bang Mỹ (Federal Reserve Board — hiệu lực 11/06/2024, công bố 14/06/2024) với Evolve Bank &amp; Trust đã chỉ rõ thiếu sót quản trị rủi ro BaaS/AML và lưu giữ hồ sơ, còn dự thảo quy định của FDIC (RIN 3064-AG07, tháng 9/2024) nhấn mạnh mọi nền tảng giữ tiền hộ không thể xem nhẹ sổ kiểm toán, đối soát và kiểm soát rủi ro.</li>
  <li><strong>Chốt mặc định an toàn &amp; trần hai bậc trên <code>cuongthai.com</code>:</strong> trên cổng AI của <code>cuongthai.com</code>, từng có lần quên biến môi trường khiến tác vụ nền tự chạy sáng sớm và tự tính tiền; bài học rút ra là mọi việc tiêu tiền nền phải <strong>mặc định TẮT</strong>, trần mặc định phải viết cứng trong code, và chia trần làm <em>mức mềm</em> (cắt việc chạy nền) + <em>mức cứng</em> (cầu dao chặn toàn bộ). Hệ thống chi tiền tài chính dùng đúng triết lý đó: mức mềm theo giờ hú còi gọi kỹ sư trực, mức cứng theo ngày tự đóng cầu dao chi tiền tự động cho tới khi có người ký mở!</li>
  <li><strong>Nguyên tắc tối thiểu hoá dữ liệu &amp; kiểm toán của PCI DSS:</strong> tiêu chuẩn bảo mật thẻ thanh toán cấm lưu dữ liệu xác thực nhạy cảm (CVV/PIN) sau bước cấp phép, yêu cầu che số thẻ (PAN) khi hiển thị/ghi log và bắt buộc có nhật ký kiểm toán chống sửa lén cho truy cập quản trị. Dù bạn dùng trang thanh toán của VNPay/MoMo/Stripe nên số thẻ không chạm server mình, việc áp đúng bộ lọc allowlist che token, cookie phiên và số CCCD sẽ ngăn bảng <code>audit_logs</code> biến thành kho báu cho kẻ xấu.</li>
</ul>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Không công ty nào dựng sẵn ML feature store từ ngày đầu tiên. Hãy nâng cấp ba lớp kiểm toán, hạn mức và chống gian lận theo đúng quy mô giao dịch thật:</p>

<table>
  <thead>
    <tr>
      <th>Giai đoạn</th>
      <th>Nhật ký kiểm toán</th>
      <th>Hạn mức tiền</th>
      <th>Móc chống gian lận tiền phê duyệt</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bậc 1 · Một VPS (<code>cuongthai.com</code>)</strong></td>
      <td>Một bảng PostgreSQL <code>audit_logs</code> với role <code>app_writer</code> chỉ-INSERT, trigger chặn sửa/xoá, bộ che PII, sao lưu ngày lên R2.</td>
      <td>PostgreSQL <code>daily_limit_usage</code> (theo lần + ngày UTC+7 + trượt 24h) + trần mặc định viết cứng + cầu dao ngày toàn sàn.</td>
      <td>Bộ luật xác định chạy ngay trong Express/Spring Boot + bảng <code>denylist</code> PostgreSQL + truy vấn vận tốc đơn giản (~5–15 ms, không thêm service mới!).</td>
    </tr>
    <tr>
      <td><strong>Bậc 2 · Tăng trưởng (LabFlow 50 trường)</strong></td>
      <td>Phân vùng theo tháng cho <code>audit_logs</code>, chuỗi băm SHA-256 + mốc neo WORM hằng ngày sang tài khoản R2 riêng, 12m nóng / 48m lạnh.</td>
      <td>Ma trận bậc KYC + quy trình duyệt 2 người (Four-Eyes) cho lệnh nới hạn mức tạm + bộ lọc nhanh trên Redis cho endpoint QPS cao.</td>
      <td>Rule engine tách rõ phiên bản + bộ đếm vận tốc cửa sổ trượt trên Redis (theo tài khoản, thiết bị, STK nhận) + hàng đợi <code>MANUAL_REVIEW</code> cho Ops + Shadow Mode trước khi bật luật mới.</td>
    </tr>
    <tr>
      <td><strong>Bậc 3 · Fintech tầm trung / lớn</strong></td>
      <td>Chuỗi băm phân mảnh hoặc niêm phong cây Merkle, đẩy luồng sang <strong>SIEM</strong> (<em>Security Information and Event Management</em> — hệ thống gom log an ninh tập trung và cảnh báo mối đe doạ, <a href="/courses/blue-team-siem">Blue Team / SIEM</a>, đang soạn), chính sách lưu giữ pháp lý (<a href="/courses/privacy-data-law">Privacy &amp; Data Law</a>, đang soạn).</td>
      <td>Hạn mức đa tiền tệ, hạn mức động theo điểm rủi ro từng merchant/user, cầu dao bất thường tự động.</td>
      <td>Feature store thời gian thực + dịch vụ ML chấm điểm (&lt;= 100 ms timeout) + vòng phản hồi bất đồng bộ từ chargeback (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>) và nhãn phân tích viên về lại tập huấn luyện.</td>
    </tr>
  </tbody>
</table>

<p><strong>Thói quen vận hành phân biệt đội kỹ sư trưởng thành với đội chữa cháy:</strong></p>
<ul>
  <li><strong>Vòng phản hồi bất đồng bộ (Async Feedback Loop):</strong> không bao giờ huấn luyện hay cập nhật thống kê ML nặng trên luồng thanh toán. Đẩy mọi <code>fraud_evaluation</code>, webhook chargeback và kết luận của đội Ops (<code>CONFIRMED_FRAUD</code> vs <code>FALSE_POSITIVE</code>) qua Transactional Outbox sang Kafka/BullMQ để hằng ngày đo <strong>Precision (độ chuẩn), Recall (độ phủ), False Positive Rate (tỉ lệ chặn nhầm)</strong> theo từng luật.</li>
  <li><strong>Đánh phiên bản bộ luật &amp; phát lại (Replayability):</strong> lưu <code>ruleset_version</code> và ảnh chụp đầu vào cho mỗi quyết định. Khi bùng phát làn sóng gian lận mới, kỹ sư chạy phát lại (replay) dữ liệu tuần trước trên bộ luật ứng viên chỉ trong vài phút trước khi bật Shadow Mode.</li>
  <li><strong>Kiểm soát bốn mắt (Four-Eyes / Maker-Checker) cho thao tác nhạy cảm:</strong> một nhân sự vừa có quyền nới hạn mức vừa tự duyệt chi tiền là điểm yếu nội gián chí mạng. Mọi lệnh nới hạn mức, mở khoá tài khoản hay gỡ khỏi <code>denylist</code> phải qua người thứ hai duyệt — ghi đủ ID cả hai người vào <code>audit_logs</code>.</li>
  <li><strong>Sổ tay trực sự cố (Runbook):</strong> viết sẵn kịch bản thao tác cho &quot;dịch vụ ML treo&quot;, &quot;cầu dao chi tiền toàn sàn bật&quot; và &quot;phát hiện lệch External Anchor&quot; (bạn sẽ học bài bản quy trình trực sự cố ở khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a>, đang soạn).</li>
</ul>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] &quot;Hệ thống đã có log ứng dụng trên Grafana và sổ cái bút toán kép rồi. Vì sao còn phải tạo thêm bảng <code>audit_logs</code> riêng?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Log ứng dụng là best-effort, nhiễu, lưu ngắn ngày và dễ bị rớt/lấy mẫu; sổ cái chỉ ghi dòng tiền cân bằng chứ không ghi <em>ai</em> nâng bậc KYC, nới hạn mức hay chặn giao dịch. Bảng <code>audit_logs</code> chỉ-ghi-thêm được viết nguyên tử trong cùng giao dịch PostgreSQL với thay đổi nhạy cảm, khoá chặt bằng quyền insert-only + trigger, che sạch bí mật/PII, và giữ bằng chứng chống sửa lén 5–7+ năm.</li>
      <li><em>Câu đào sâu (&quot;Vì sao?&quot;):</em> &quot;Nếu kẻ xấu lấy được quyền superuser DB rồi sửa dòng cũ và tính lại luôn cả chuỗi băm SHA-256 thì sao?&quot; → Giải thích vì sao phải xuất định kỳ <strong>Mốc neo ngoài (External Anchor)</strong> sang kho WORM độc lập ở tài khoản khác!</li>
      <li><em>Lỗi hay gặp:</em> Trả lời &quot;bắn log kiểm toán bất đồng bộ bằng <code>console.log</code> hay HTTP fire-and-forget&quot; — nếu app sập ngay sau khi DB commit, thay đổi tiền đã xảy ra nhưng dấu vết kiểm toán bốc hơi hoàn toàn.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] &quot;Bạn thiết kế thế nào để ép hạn mức rút 5.000.000 VND/ngày trên 4 instance Node.js mà người dùng không lách được?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Không dùng <code>SELECT SUM()</code> rời rạc (dính lỗi đua TOCTOU) và không chỉ lưu hạn mức tiền trên Redis (mất/evict là reset về 0). Dùng bảng PostgreSQL <code>daily_limit_usage (account_id, limit_key, day_vn)</code> cập nhật nguyên tử theo mô hình <code>Reserve → Settle / Release</code> trong cùng giao dịch ACID với <code>LEDGER_RESERVED</code>, khoá dòng cha theo <code>(account_id, limit_key)</code> để tuần tự hoá cả lúc sát nửa đêm, và kết hợp <strong>Ngày lịch (UTC+7) + Cửa sổ trượt 24 giờ</strong> để chặn bùng nổ <code>23:59 → 00:00</code>.</li>
      <li><em>Câu đào sâu (&quot;Vì sao?&quot;):</em> &quot;Nếu ngân hàng từ chối lệnh rút vì nhập sai số tài khoản thì hạn mức ngày của khách ra sao?&quot; → Chuyển phiếu giữ từ <code>RESERVED</code> sang <code>RELEASED</code> song hành với bút toán đảo sổ cái để khách không bị trừ oan hạn mức.</li>
      <li><em>Lỗi hay gặp:</em> Tính mốc ngày theo UTC (reset lúc 7h sáng giờ Việt Nam) hoặc đợi ngân hàng trả lời xong mới cộng vào <code>used</code> (để lọt các request song song).</li>
    </ul>
  </li>
  <li><strong>[2–3 năm] &quot;Dịch vụ ML chấm điểm gian lận bị chậm 3 giây đúng giờ cao điểm bán hàng. API thanh toán nên fail-open hay fail-closed?&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Không chọn cực đoan một kiểu! Đặt timeout chặt (vd <code>100 ms</code>) rồi suy giảm <strong>theo chiều dòng tiền và rủi ro</strong>. Với đơn mua giá trị nhỏ vào hệ thống (vd &lt;= 1.000.000 VND), <strong>fail-open có hàng rào</strong> — vẫn chạy luật xác định cục bộ và danh sách đen để chặn gian lận rõ ràng mà không đánh rơi doanh thu. Với lệnh chi tiền ra ngân hàng không hoàn tác được, <strong>fail-safe</strong> — chuyển sang <code>STEP_UP_CHALLENGE</code> (OTP/Passkey) hoặc <code>MANUAL_REVIEW</code>, và <strong>không bao giờ hạ cấp</strong> một giao dịch vốn đã bị luật cục bộ <code>BLOCK</code>!</li>
      <li><em>Câu đào sâu (&quot;Vì sao?&quot;):</em> &quot;Tuần sau muốn bật thêm một luật chặn chặt hơn mà không làm khách thật bức xúc thì làm sao?&quot; → Chạy ở <strong>Shadow Mode</strong> trước, đọc báo cáo sai khác và tỉ lệ chặn nhầm (FPR) trên lưu lượng thật rồi mới nâng dần lên Challenge hoặc Block.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời cứng nhắc một chiều (&quot;luôn fail-closed&quot; làm đứng sạch doanh thu khi ML lag nhẹ; &quot;luôn fail-open&quot; khiến kẻ xấu chỉ cần DDoS nhẹ dịch vụ ML là rút sạch quỹ).</li>
    </ul>
  </li>
  <li><strong>[3+ năm / Senior] &quot;Thiết kế kiểm toán, hạn mức và móc chống gian lận chịu tải 500 lệnh chi tiền/giây (TPS) mà không tạo nút thắt ở CSDL.&quot;</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đẩy mọi I/O ngoài (đọc vận tốc Redis, gọi ML timeout 100 ms) ra <em>ngoài</em> giao dịch PostgreSQL. Trong một giao dịch ACID thật ngắn (~5–10 ms), chỉ chạm đúng dòng của người dùng đó: khoá <code>account_limit_locks (account_id, limit_key)</code>, kiểm rolling-24h + giữ hạn mức ngày + <code>LEDGER_RESERVED</code>, và ghi vào bảng <code>audit_logs</code> phân vùng theo tháng dùng <strong>chuỗi băm phân mảnh</strong> (vd 16 bucket trong <code>audit_chain_tips</code> hoặc gốc Merkle theo phút — vì ở mức 500 TPS một dòng đầu chuỗi toàn cục duy nhất sẽ thành nút thắt khoá!). Theo dõi vận tốc thực thể dùng chung (STK nhận, thiết bị, IP) bằng cửa sổ trượt Redis, đẩy dữ liệu chấm điểm qua Outbox sang pipeline huấn luyện bất đồng bộ, và giữ cầu dao chi tiền tổng theo giờ/ngày độc lập (bài học từ vụ Unlimited Operations 45 triệu USD!) làm tuyến phòng thủ cuối.</li>
      <li><em>Câu đào sâu (&quot;Vì sao?&quot;):</em> &quot;Làm sao chứng minh ngưỡng điểm rủi ro hiện tại đang giúp công ty lời tiền thật?&quot; → Gom tổn thất gian lận lọt lưới, biên lợi nhuận mất vì chặn nhầm (có tính khách bỏ đi) và tỉ lệ rơi bỏ ở bước OTP thành một chỉ số tổng chi phí kinh tế, đối chiếu hằng tuần với nhãn Ops và sao kê chargeback.</li>
      <li><em>Lỗi hay gặp:</em> Khoá một đầu chuỗi băm toàn cục duy nhất cho 500 TPS ghi audit, hoặc giữ kết nối PostgreSQL mở trong lúc đợi dịch vụ ML trả lời.</li>
    </ul>
  </li>
</ol>

<h3>9. Chạy thử từng bước cả 3 demo trên máy bạn</h3>
<p>Cả 3 chương trình chỉ dùng thư viện có sẵn của Node.js (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:perf_hooks</code>), không cần cài gói ngoài và không mở cổng mạng. Chạy thẳng trên macOS, Linux và Windows với <strong>Node 22.13+ / 23.4+ / 26+</strong> (nếu máy bạn dùng Node 22.5–22.12 cũ hơn, thêm cờ <code>--experimental-sqlite</code> ngay sau chữ <code>node</code>):</p>

<pre><code class="language-bash"># 1. Uoc luong dung luong audit 5 nam, bo nho han muc, ngan sach do tre &amp; kinh te False Positive
node chay/sysd-8-4-kiem-toan/01-uoc-luong-kiem-toan-han-muc-gian-lan.mjs

# 2. Thu trigger audit chi-ghi-them, che PII, chuoi bam + moc neo WORM, va han muc 2 cua so
node chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs

# 3. Chay 8 kich ban moc gian lan tien phe duyet, bao cao Shadow Mode va benchmark 10,000 GD
node chay/sysd-8-4-kiem-toan/03-moc-chong-gian-lan-va-shadow-mode.mjs</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Thử áp lực ngân sách độ trễ &amp; bài toán kinh tế gian lận (Demo 1):</strong> Chạy <code>HOT_MONTHS=6 FRAUD_BASE_RATE_PCT=0.5 ML_P99_MS=90 node chay/sysd-8-4-kiem-toan/01-uoc-luong-kiem-toan-han-muc-gian-lan.mjs</code>. Quan sát tổng p99 nhảy lên <code>132 ms (VUOT NGAN SACH!)</code> khi ML chậm còn <code>90 ms</code>, và so sánh tổng chi phí kinh tế tháng giữa ngưỡng gắt với ngưỡng cân bằng khi tỉ lệ gian lận tăng gấp đôi lên <code>0,5%</code>.</li>
    <li><strong>Siết trần trượt 24 giờ thấp hơn trần ngày lịch (Demo 2) + bài thử đồng thời thật (tuỳ chọn):</strong> Chạy <code>DAILY_LIMIT_VND=6000000 ROLLING_24H_LIMIT_VND=5000000 node chay/sysd-8-4-kiem-toan/02-nhat-ky-kiem-toan-chuoi-bam-va-han-muc-ngay.mjs</code>. Kiểm tra xem Kịch bản 1 có đổi sang từ chối Req #3 và Req #4 bằng mã <code>ROLLING_24H_LIMIT_EXCEEDED</code> (thay vì <code>DAILY_LIMIT_EXCEEDED</code>) không, Kịch bản 2 vẫn trả lại hạn mức sạch sau lỗi ngân hàng, và Kịch bản 3 chặn ngay lệnh rút 3.000.000 VND thứ hai lúc <code>00:00:05+07:00</code>! <em>Thử thêm (tranh chấp khoá thật):</em> nếu máy bạn đang chạy PostgreSQL cục bộ từ <a href="/courses/system-design/learn?lessonSlug=sysd-0-1-cai-dat">Bài 0.1</a>, hãy bắn <code>Promise.all</code> qua 4 kết nối pool vào đoạn SQL ở Mục 4 (so sánh bản không <code>FOR UPDATE</code> với bản khoá <code>account_limit_locks FOR UPDATE</code>) để quan sát chặn race nhiều kết nối thật.</li>
    <li><strong>Ép timeout ML thật chặt &amp; kiểm chứng lệnh <code>BLOCK</code> cục bộ không bị hạ cấp (Demo 3):</strong> Chạy <code>ML_TIMEOUT_MS=25 BLOCK_THRESHOLD=65 node chay/sysd-8-4-kiem-toan/03-moc-chong-gian-lan-va-shadow-mode.mjs</code>. Xác nhận Kịch bản 3 và Kịch bản 4 lùi an toàn sang <code>MANUAL_REVIEW</code> khi timeout, trong khi Kịch bản 5 (chia nhỏ smurfing, điểm cục bộ <code>100</code>) vẫn giữ cứng <code>BLOCK</code> dù gặp <code>TIMEOUT(30ms&gt;25ms)</code>!</li>
    <li><strong>Viết bảng đường ray an toàn cho dự án LabFlow / đồ án của bạn:</strong> Ghi 4 dòng vào tài liệu thiết kế của bạn: (a) danh sách trường bắt buộc che trong <code>audit_logs</code>, (b) bảng 3 bậc hạn mức KYC (mỗi lần, ngày UTC+7, trượt 24h), (c) 4 ngưỡng điểm rủi ro, và (d) cách suy giảm khi dịch vụ chấm điểm timeout ở luồng nạp vs luồng rút tiền — để lắp ghép trọn bộ trong <a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">Lab 8 (Bài 8.5)</a> và mang sang bài toán chống bán trùng vé/phòng ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Chương 9</a>.
      <ul>
        <li><em>Đáp án mẫu tự kiểm cho (a)–(d):</em> <strong>(a) Trường cần che:</strong> che trắng <code>[REDACTED]</code> cho <code>cvv, pin, password, jwt, access_token, refresh_token, api_key, webhook_secret, cccd</code>; chỉ giữ <code>last4</code> cho số thẻ 16 số <code>card_number</code>; băm có muối/cắt đuôi <code>ip_hash</code>. <strong>(b) 3 bậc KYC:</strong> <code>UNVERIFIED</code> (500k / 1M / 1,2M, cấm rút tiền mặt), <code>BASIC</code> (3M / 5M / 6M), <code>VERIFIED</code> (20M / 50M / 60M) + cầu dao tổng toàn sàn <code>PLATFORM_GLOBAL</code> theo giờ/ngày. <strong>(c) 4 ngưỡng điểm:</strong> <code>0–29 ALLOW</code>, <code>30–59 STEP_UP_CHALLENGE</code> (OTP/Passkey/3DS2), <code>60–79 MANUAL_REVIEW</code> (giữ vào <code>liability:risk_hold</code> + sweeper hết hạn 24h), <code>80–100</code> hoặc denylist <code>BLOCK</code> (thông báo chung cho client). <strong>(d) Khi scorer timeout (100 ms):</strong> luồng nạp/mua vào (<code>&lt;= 1M VND</code>) ⇒ fail-open có hàng rào luật cục bộ + denylist; luồng rút tiền mặt ra ⇒ fail-safe (<code>STEP_UP_CHALLENGE</code> &lt; 2M, <code>MANUAL_REVIEW</code> &gt;= 2M) theo <code>maxSeverity(localDecision, floorDecision)</code> để lệnh <code>BLOCK</code> cục bộ không bao giờ bị hạ cấp.</li>
      </ul>
    </li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 lệnh chạy với biến môi trường đều ra đúng kết quả chuyển trạng thái (<code>VUOT NGAN SACH!</code> ở <code>132 ms</code>, <code>ROLLING_24H_LIMIT_EXCEEDED</code> ngay lúc <code>00:00:05+07:00</code>, và Kịch bản 5 giữ nguyên <code>BLOCK</code> khi <code>ML_TIMEOUT_MS=25</code>) và bạn giải thích thành tiếng được vì sao chuỗi băm chỉ kiểm nội bộ không chặn được kẻ xấu chiếm quyền superuser nếu thiếu mốc neo WORM bên ngoài.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Append-Only Audit Trail (Nhật ký kiểm toán chỉ ghi thêm)</span><span class="v">Bảng lịch sử bất biến được ghi trong cùng giao dịch ACID với thay đổi nhạy cảm, khoá chặt bằng quyền DB chỉ-INSERT và trigger chặn sửa/xoá.</span></div>
  <div class="kv"><span class="k">Hash Chain &amp; External WORM Anchor (Chuỗi băm &amp; Mốc neo WORM ngoài)</span><span class="v">Nối từng dòng kiểm toán bằng <code>SHA-256(prev_hash || dong)</code> và xuất định kỳ mã băm cuối sang kho ghi-một-lần chỉ-đọc ở tài khoản tách biệt để phát hiện cả vụ superuser viết lại các dòng trước mốc neo gần nhất.</span></div>
  <div class="kv"><span class="k">TOCTOU (Lỗi đua giữa lúc kiểm và lúc dùng)</span><span class="v">Lỗi đồng thời khi nhiều request song song cùng đọc phần hạn mức còn lại cũ trước khi bất kỳ lệnh ghi nào commit, khiến tổng chi vượt trần ngày.</span></div>
  <div class="kv"><span class="k">Dual-Window Monetary Limit (Hạn mức tiền hai cửa sổ)</span><span class="v">Áp đồng thời trần theo ngày lịch múi giờ địa phương (UTC+7) và trần trượt 24 giờ để chặn kẻ xấu rút gấp đôi qua mốc 23:59 → 00:00.</span></div>
  <div class="kv"><span class="k">Reserve / Settle / Release (Giữ / Chốt / Trả hạn mức)</span><span class="v">Giữ hạn mức nguyên tử trước khi gọi ngân hàng ngoài, chốt khi thành công hoặc trả lại khi thất bại vĩnh viễn để người dùng thử lại không mất oan hạn mức.</span></div>
  <div class="kv"><span class="k">Pre-Approval Fraud Hook (Móc chống gian lận tiền phê duyệt)</span><span class="v">Cổng chấm điểm rủi ro chạy đồng bộ có ngân sách độ trễ chặt trước khi dịch chuyển tiền, gom danh sách đen, luật vận tốc, hành vi và ML thành 4 bậc quyết định.</span></div>
  <div class="kv"><span class="k">Smurfing / Structuring (Chia nhỏ giao dịch né ngưỡng)</span><span class="v">Thủ đoạn chia một khoản rút lớn thành nhiều lệnh nhỏ sát dưới ngưỡng kiểm tra một giao dịch để lọt qua luật tĩnh đơn giản.</span></div>
  <div class="kv"><span class="k">Shadow Mode (Chế độ chạy bóng)</span><span class="v">Chạy ngầm luật chống gian lận mới song song với lưu lượng thật và ghi nhật ký sai khác để đo tỉ lệ chặn nhầm (False Positive) trước khi bật chặn thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Sổ cái bút toán kép chỉ chứng minh phép tính cân bằng; chỉ khi có đủ <strong>nhật ký kiểm toán chỉ ghi thêm</strong>, <strong>hạn mức tiền</strong> và <strong>móc chống gian lận tiền phê duyệt</strong> bạn mới chặn được rút trộm và giữ được bằng chứng điều tra.</li>
  <li>Ghi bảng <code>audit_logs</code> đã che sạch bí mật/PII trong <strong>cùng giao dịch PostgreSQL</strong> với thay đổi nhạy cảm, ép quyền chỉ-INSERT + trigger trên mọi phân vùng (lớp chống lỡ tay), nối chuỗi băm SHA-256 tuần tự (phân mảnh khi đỉnh gần ~500 ghi/s) và xuất định kỳ (vd mỗi giờ) <strong>Mốc neo WORM ngoài</strong> sang bucket R2 / Object Lock ở tài khoản tách biệt.</li>
  <li>Giữ hạn mức tiền bản chuẩn trên <strong>PostgreSQL</strong> (không chỉ dựa vào Redis) với cơ chế <strong>Giữ → Chốt / Trả nguyên tử</strong>, khoá theo <code>(account_id, limit_key)</code> cho cả <strong>Ngày lịch (UTC+7)</strong> lẫn <strong>Cửa sổ trượt 24 giờ</strong>, kèm cầu dao chi tiền tổng toàn sàn.</li>
  <li>Dùng phổ quyết định 4 bậc (<code>ALLOW</code>, <code>STEP_UP_CHALLENGE</code>, <code>MANUAL_REVIEW</code>, <code>BLOCK</code>) trong ngân sách độ trễ chặt <code>&lt;= 120 ms</code>; chặn cứng quá tay có thể gây thiệt hại vì mất khách thật (False Positive) còn lớn hơn số tiền gian lận chặn được.</li>
  <li>Xử lý timeout dịch vụ ML <strong>theo chiều dòng tiền</strong>: fail-open có hàng rào luật cục bộ cho đơn mua nhỏ vào hệ thống, fail-safe (OTP/Duyệt tay) cho lệnh chi tiền ra ngân hàng, và tuyệt đối không hạ cấp lệnh vốn đã bị luật cục bộ <code>BLOCK</code>.</li>
  <li>Không bao giờ trả chi tiết luật bị kích hoạt ra lỗi API cho client, không đẩy luật gian lận mới thẳng lên production mà bỏ qua <strong>Shadow Mode</strong>, và bắt buộc <strong>duyệt hai người (Four-Eyes)</strong> cho các thao tác nới hạn mức nhạy cảm.</li>
</ul>

<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking</span><span class="lc-sub">Tham khảo chuẩn về khoá dòng <code>FOR UPDATE</code> và advisory lock dùng để tuần tự hoá bước giữ hạn mức tiền, chặn triệt để lỗi đua TOCTOU.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Cloudflare R2</span><span class="lc-sub">Kho lưu trữ đối tượng miễn phí băng thông ra ($0 egress), lý tưởng để lưu phân vùng kiểm toán lạnh đã nén và mốc neo chuỗi băm suốt 5–7 năm.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling your API with rate limiters</span><span class="lc-sub">Bài viết kỹ thuật của đội Stripe về bộ giới hạn nhiều tầng, cơ chế suy giảm an toàn và bảo vệ hệ thống thanh toán khi lưu lượng đột biến.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tham khảo về sorted set, script Lua nguyên tử và cửa sổ TTL phục vụ bộ đếm vận tốc gian lận độ trễ thấp song hành cùng hạn mức chuẩn trên PostgreSQL.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.5 — 🧪 Lab 8: Payments & Wallets Audit (CraftPay) & 🛠 Milestone 8|||8.5 — 🧪 Lab 8: Kiểm toán Thanh toán & Ví (CraftPay) & 🛠 Mốc dự án 8",
      slug: "sysd-8-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn vẹn Chương 8 qua bài lab kiểm toán hệ thanh toán và ví CraftPay chạy thật trên node:sqlite và node:crypto (sổ cái bút toán kép 4 bảng + Penny Allocation + Hot Account sub-accounts + R2, máy trạng thái Intent/Attempt + HMAC + SAVEPOINT chống Double Capture + Poller + Late Webhook, Idempotency đầu-cuối Pha nguyên tử + fencing lock_token + đối soát 3 chiều, và nhật ký kiểm toán chuỗi băm neo WORM + hạn mức hai cửa sổ + móc chống gian lận theo chiều dòng tiền & Shadow Mode) cùng Mốc dự án 8.",
      content: `
${G08_5}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.5 · Hands-on Lab &amp; Course Project Milestone 8</span>
<h2>Auditing and rescuing a payments &amp; wallet engine across four live verification gates</h2>
<p class="lead">This lab unites all four Chapter 8 lessons (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>, and <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a>) into one production-style audit for a brand-new sample platform — <strong>CraftPay</strong> — running real verification code on <code>node:sqlite</code>, <code>node:crypto</code>, and <code>node:perf_hooks</code>, then applies the exact same engineering discipline to <strong>Milestone 8</strong> of your chosen course project.</p>

<div class="callout ok"><p>↪ Already covered in earlier courses (this lab builds straight on production financial invariants without repeating the basics): <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1</a> (ACID transactions), <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a> (row locks and deadlocks), <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">OS for Developers 5.4</a> (concurrency races in backend code), <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">12.4</a> (HTTP Idempotency-Key &amp; shared state), <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6</a> (receiving webhooks), <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5</a> (Transactional Outbox), <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a> (rate limits), <a href="/courses/authentication/learn?lessonSlug=auth-11-4-nhat-ky-kiem-toan">Authentication 11.4</a> &amp; <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-4-toan-ven-quyen">Logs A–Z 16.4</a> (audit logging &amp; integrity), and <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a> (Cloudflare R2 zero egress). Here you assemble and stress-test the entire money-movement pipeline end-to-end with real numbers, constraints, and trade-offs.</p></div>

<h3>1. Real-world scenario &amp; Lab 8 brief: Rescuing CraftPay's four financial blind spots before the Back-to-School Flash Sale</h3>
<p><strong>CraftPay (<code>craftpay.vn</code>)</strong> is an escrow wallet and payment platform for a Vietnamese electronics components and handmade crafts marketplace: buyers top up wallets and pay orders via VNPay or Stripe, the platform splits each order into seller proceeds, platform fee, and 10% VAT, and sellers withdraw earnings to bank accounts every day. Think of a production payments engine like <strong>a supermarket vault and checkout floor guarded by four interlocked security gates</strong> — every dong moving from a buyer's card to a seller's bank account must pass all four gates; a single gap leaks real money.</p>

<p>Follow <strong>one money flow passing through all four gates</strong> before diving into the numbers:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1 · Record</span><span class="lz-t">Double-Entry Ledger</span><span class="lz-d">Buyer Minh tops up <code>1,000,000 VND</code> and pays a <code>550,000 VND</code> order. The ledger records balanced splits for seller, fee, and VAT — never overwriting a balance column or dropping a dong.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2 · Collect</span><span class="lz-t">Payment State Machine</span><span class="lz-d">Minh checks out via VNPay/Stripe. The backend separates order from each swipe, closes its DB transaction before calling the gateway, and credits the wallet only on a verified webhook.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3 · Payout &amp; Match</span><span class="lz-t">Idempotency &amp; 3-Way Recon</span><span class="lz-d">The seller withdraws <code>600,000 VND</code> to a bank. Funds are reserved before calling the bank so a mid-flight crash never pays twice, and at 06:00 AM three books are reconciled.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4 · Guard</span><span class="lz-t">Audit, Limits &amp; Fraud</span><span class="lz-d">Every action enters a tamper-evident log, withdrawals face dual-window caps, and risky payments pass a pre-auth checkpoint inside a <code>120 ms</code> p99 budget.</span></div>
</div>

<p>Below are CraftPay's four audit gates ahead of the flash sale, structured as <strong>Problem → Mechanism → FAIL metric in starter code</strong> (every input parameter can be overridden via environment variables for stress testing):</p>

<h4>Gate 1 · Double-Entry Ledger &amp; Hot Account (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>)</h4>
<ul>
  <li><strong>Problem:</strong> Storing balances as floating-point numbers and overwriting one column drifts on decimals (<code>0.1 + 0.2</code>), drops <code>1 VND</code> on 3-way splits, and erases audit history. During the <code>900 tx/s</code> flash-sale peak, <code>60%</code> of traffic hits a single platform-fee row and jams row locks, while keeping 5 years hot on SSD costs thousands per month.</li>
  <li><strong>Mechanism:</strong> Store positive integer minor units with lossless remainder allocation, append balanced entries alongside an <code>O(1)</code> balance cache, block duplicate full refunds at the DB layer, split the hot fee account into parallel sub-accounts, and archive older partitions to zero-egress cold storage.</li>
  <li><strong>FAIL metric in starter code:</strong> The hot fee account takes <code>540 tx/s</code> against a <code>333.3 tx/s</code> single-row lock ceiling (<code>162%</code> overloaded at <code>3.0 ms</code> lock hold); 5 years all-hot (<code>60 tx/s</code> avg) grows to <code>12,751.4 GiB</code> at <code>$3,187.84/mo</code>.</li>
</ul>

<h4>Gate 2 · Payment State Machine &amp; Multi-Gateway (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>)</h4>
<ul>
  <li><strong>Problem:</strong> Holding a DB transaction open across a <code>1.2 s</code> external gateway HTTP call drains the connection pool under flash-sale load. Crediting wallets on browser redirect loses money when tabs close, while two open tabs or delayed webhooks cause double credits or silently swallowed payments.</li>
  <li><strong>Mechanism:</strong> Close the DB transaction in ~<code>8 ms</code> before dialing the gateway, separate the order from individual payment attempts, credit only on signature-verified webhooks (or an active status poller), auto-queue refunds on duplicate captures, and route late webhooks after expiry to manual review.</li>
  <li><strong>FAIL metric in starter code:</strong> At <code>45 intent/s</code> and <code>1,200 ms</code> gateway latency, holding DB transactions demands <code>54.0</code> connections from a <code>30</code>-connection pool (<code>180%</code> exhausted by Little's Law); 5 years of <code>180,000</code> intents/day hits <code>1,277.6 GiB</code> (<code>$319.40/mo</code>).</li>
</ul>

<h4>Gate 3 · End-to-End Idempotency &amp; 3-Way Reconciliation (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>)</h4>
<ul>
  <li><strong>Problem:</strong> Storing 30 days of idempotency keys in Redis RAM is expensive, risks eviction, and cannot join the ledger's ACID transaction. If a container crashes right after the bank wires a payout, a retry wires cash twice; without daily reconciliation, fee variances and chargebacks stay hidden.</li>
  <li><strong>Mechanism:</strong> Store idempotency keys inside PostgreSQL alongside the ledger, split payouts into atomic phases that reserve funds and persist a deterministic bank key before dialing out (with a stale-worker fence), and run a morning 3-way match (Internal Ledger ↔ Gateway Settlement ↔ Bank Statement) respecting the daily cutoff.</li>
  <li><strong>FAIL metric in starter code:</strong> <code>250,000</code> keys/day × 30 days costs <code>$174.71/mo</code> in Redis RAM vs <code>$3.11/mo</code> in PostgreSQL SSD (<code>56.2×</code> pricier); <code>12,000</code> daily payouts (<code>600,000 VND</code> avg, <code>0.25%</code> crash-retry rate) expose <code>18,000,000 VND/day</code> (<code>540,000,000 VND/mo</code>) to naive double-payouts.</li>
</ul>

<h4>Gate 4 · Immutable Audit, Dual-Window Limits &amp; Fraud Hooks (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Lesson 8.4</a>)</h4>
<ul>
  <li><strong>Problem:</strong> Plain audit tables leak card numbers/CVV and can be silently rewritten by a rogue DBA. Calendar-day-only limits allow withdrawing <code>2×</code> across midnight (<code>23:59:50</code> and <code>00:00:05</code>) or via check-then-write races. Uncapped ML fraud scoring blows the latency budget, while overly strict thresholds drive away real buyers.</li>
  <li><strong>Mechanism:</strong> Redact card data, chain audit rows with cryptographic hashes anchored in an off-site write-once bucket, enforce both calendar-day and rolling-24h caps via atomic reserve/release, cap ML wait time strictly, degrade timeouts by money direction (allow small inbound vs hold outbound), and test new rules silently before going live.</li>
  <li><strong>FAIL metric in starter code:</strong> <code>900,000</code> audit events/day over 5 years reach <code>1,778.3 GiB</code> (<code>$444.57/mo</code>); midnight burst drains <code>10,000,000 VND</code> (<code>2×</code> cap) in 15 s; uncapped ML pushes p99 to <code>282 ms</code> (budget <code>120 ms</code>); a strict <code>&gt;= 45</code> threshold burns <code>704,088,000 VND/mo</code> in false-positive churn plus missed fraud.</li>
</ul>

<p><strong>Quick lookup table (exact constraint names, columns &amp; terms → Chapter 8 lesson):</strong> Refer to this table whenever you see a specific DB index, column, or technical term in the hints and solution below:</p>
<table>
  <thead>
    <tr><th>Exact term / DB object</th><th>Lesson</th><th>One-line plain meaning</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Penny Allocation &amp; <code>uq_ledger_tx_full_reversal</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a></td><td>Distributes remainder minor units so splits never lose 1 VND, and uses a partial unique index to block duplicate <code>FULL</code> refunds at the DB layer.</td></tr>
    <tr><td><strong>Hot Account sub-accounts &amp; <code>account_balances</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a></td><td>Splits a hot fee account into <code>N</code> buckets to multiply lock throughput, while keeping an ACID-updated balance cache for <code>O(1)</code> reads.</td></tr>
    <tr><td><strong><code>payment_intents</code> vs <code>payment_attempts</code> &amp; <code>webhook_inbox</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a></td><td>Separates an order from each gateway try and deduplicates gateway callbacks (paired with HMAC <code>timingSafeEqual</code> &amp; <code>ACTIVE_POLLER</code>).</td></tr>
    <tr><td><strong><code>SAVEPOINT</code> &amp; <code>uq_one_succeeded_attempt</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a></td><td>Catches a second successful capture without aborting the webhook tx, marking it <code>CAPTURED_DUPLICATE</code> and queueing <code>refund_requests</code>.</td></tr>
    <tr><td><strong>Atomic Phases &amp; <code>liability:payout_clearing</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a></td><td>Moves payout funds into a clearing account and commits <code>LEDGER_RESERVED</code> + deterministic key <code>payout:&lt;id&gt;</code> before dialing the bank.</td></tr>
    <tr><td><strong>Fencing <code>lock_token</code> &amp; <code>MISSING_IN_STATEMENT</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a></td><td>Blocks a GC-paused worker from overwriting a newer takeover, and escalates missing gateway rows to P1 (never auto-deleted) after the <code>23:55</code> cutoff.</td></tr>
    <tr><td><strong>Hash chain (<code>audit_chain_tips</code>, <code>chain_seq</code>) &amp; External WORM</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a></td><td>Links sequential SHA-256 audit hashes and exports tips to a separate-account Write-Once-Read-Many bucket to catch superuser rewrites.</td></tr>
    <tr><td><strong>TOCTOU, <code>Reserve → Settle / Release</code> &amp; Shadow Mode</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a></td><td>Eliminates check-then-write limit races (Time-of-Check to Time-of-Use) with atomic reservations, and runs new fraud rules silently without blocking live users.</td></tr>
    <tr><td><strong><code>DEFERRABLE INITIALLY DEFERRED</code> &amp; <code>SELECT ... FOR UPDATE</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a> · <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a></td><td>PostgreSQL-only enforcement (balance check at <code>COMMIT</code> and multi-connection row locks) simulated sequentially in this single-connection SQLite lab.</td></tr>
  </tbody>
</table>

<p><strong>Four numbered mandatory tasks for Lab 8:</strong></p>
<ol>
  <li><strong>Gate 1 (Double-Entry Ledger &amp; Hot Account):</strong> Replace floating-point and mutable balances with integer minor units, remainder allocation, and a 4-table immutable SQLite ledger (multi-leg order + partial/full reversals); verify all 5 sabotage tests are blocked with <code>Drift = 0</code>, benchmark <code>SUM()</code> vs <code>O(1)</code> reads, and size sub-accounts + R2 tiering.</li>
  <li><strong>Gate 2 (Payment State Machine &amp; Multi-Gateway):</strong> Prove Little's Law DB pool exhaustion vs closing transactions in <code>8 ms</code>, build the multi-gateway state machine wired to the Gate 1 ledger, and pass all 7 real races (Webhook/Redirect ordering, signature/amount/replay defenses, double capture → auto-refund, 2 parallel tabs, poller rescue, and Stripe min-30m expire + late webhook review).</li>
  <li><strong>Gate 3 (End-to-End Idempotency &amp; 3-Way Reconciliation):</strong> Model 30-day PostgreSQL vs Redis idempotency storage, contrast a naive crash double-payout against Atomic Phases with deterministic bank keys, fencing token, and Outbox, then run daily 3-way reconciliation plus the <code>50,000</code>-row hash-join benchmark.</li>
  <li><strong>Gate 4 (Immutable Audit, Dual-Window Limits &amp; Fraud Hooks):</strong> Redact card PII, prove hash-chain + external WORM detection against both row tampering and superuser chain rewrites, enforce Calendar UTC+7 + Rolling 24h limits blocking the <code>00:00:15</code> Midnight Burst, and run the 4-tier fraud scorer with direction-aware timeout degradation, Shadow Mode regression checks, and latency benchmark.</li>
</ol>

<h3>2. Starter code (runnable) — watching all four Chapter 8 blind spots fail</h3>
<p>Before fixing a single line, run the starter audit script <code>chay/sysd-8-5-lab/01-khung-bat-dau.mjs</code> on Node 22+ to see all four gates of CraftPay turn red with concrete numbers:</p>

<pre><code class="language-javascript">// chay/sysd-8-5-lab/01-khung-bat-dau.mjs (excerpt — full file in chay/sysd-8-5-lab/)
// Run with: node chay/sysd-8-5-lab/01-khung-bat-dau.mjs
const cfg = {
  // Gate 1 — Double-entry ledger (8.1)
  years: Number(process.env.YEARS ?? 5),
  avgTps: Number(process.env.AVG_TPS ?? 60),
  peakTps: Number(process.env.PEAK_TPS ?? 900),
  hotSharePct: Number(process.env.HOT_SHARE_PCT ?? 60),
  hotLockHoldMs: Number(process.env.HOT_LOCK_HOLD_MS ?? 3.0),
  // Gate 2 — Payment state machine &amp; gateways (8.2)
  dailyIntents: Number(process.env.DAILY_INTENTS ?? 180_000),
  peakIntentsPerSec: Number(process.env.PEAK_INTENTS_PER_SEC ?? 45),
  dbPoolMax: Number(process.env.DB_POOL_MAX ?? 30),
  gatewayHttpMs: Number(process.env.GATEWAY_HTTP_MS ?? 1200),
  // Gate 3 — End-to-end idempotency &amp; 3-way recon (8.3)
  dailyIdempKeys: Number(process.env.DAILY_IDEMP_KEYS ?? 250_000),
  dailyPayouts: Number(process.env.DAILY_PAYOUTS ?? 12_000),
  avgPayoutVnd: Number(process.env.AVG_PAYOUT_VND ?? 600_000),
  payoutCrashRetryPct: Number(process.env.PAYOUT_CRASH_RETRY_PCT ?? 0.25),
  // Gate 4 — Audit, dual-window limits &amp; fraud hooks (8.4)
  dailyAuditEvents: Number(process.env.DAILY_AUDIT_EVENTS ?? 900_000),
  dailyCapVnd: Number(process.env.DAILY_CAP_VND ?? 5_000_000),
  mlNoTimeoutP99Ms: Number(process.env.ML_NO_TIMEOUT_P99_MS ?? 240),
  p99BudgetMs: Number(process.env.P99_BUDGET_MS ?? 120),
};
// All 4 audit gates return status: 'FAIL' with exact bottleneck, cost, and exposure metrics.</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — this deterministic calculation produces identical numbers on your machine):</p>
<div class="out">{
  "system": "CraftPay (craftpay.vn) — Kiem toan truoc Flash Sale Tuu Truong",
  "gates": [
    {
      "gate": "CUA_1_DOUBLE_ENTRY_LEDGER",
      "status": "FAIL",
      "metrics": {
        "balanceModel": "MUTABLE_UPDATE_BALANCE_WITH_FLOAT",
        "ledger5yGiB": 12751.4,
        "allHotPgUsdPerMo": 3187.84,
        "hotAccountPeakTps": 540,
        "singleRowLockCeilingTps": 333.3,
        "hotAccountUtilPct": 162,
        "reversalProtection": "DELETE_ROW_OR_UNCHECKED_REFUND"
      },
      "blindSpots": [
        "Dung FLOAT va UPDATE balance truc tiep gay troi 0.1+0.2, mat 1 VND khi chia 3, lost update, self-transfer va mat dau vet kiem toan",
        "Tai khoan phi san nong revenue:platform_fee nhan 540 tx/s &gt; tran khoa dong 333.3 tx/s (162%) khi giu khoa 3.0 ms",
        "Luu nong 100% 5 nam tren PG SSD ton $3187.84/thang thay vi phan tang 12 thang nong + 48 thang lanh R2"
      ]
    },
    {
      "gate": "CUA_2_PAYMENT_STATE_MACHINE",
      "status": "FAIL",
      "metrics": {
        "txDesign": "HOLD_DB_TX_DURING_GATEWAY_HTTP",
        "poolNeededAtPeak": 54,
        "dbPoolMax": 30,
        "poolUtilPct": 180,
        "creditTrigger": "BROWSER_REDIRECT_WITHOUT_HMAC",
        "doubleCaptureGuard": "NONE",
        "payment5yGiB": 1277.6,
        "allHotPgUsdPerMo": 319.4
      },
      "blindSpots": [
        "Giu DB transaction trong luc goi cong thanh toan 1200 ms lam can sach pool 30 ket noi (can 54 ket noi = 180% theo Dinh luat Little)",
        "Cong tien o Redirect hoac khong xac thuc HMAC + webhook_inbox gay mat tien khi khach dong tab, cong trung khi webhook retry, va thieu uq_one_succeeded_attempt chong Double Capture",
        "Chua tach Intent vs Attempt, chua xu ly Stripe min-30m expire/cancel va late webhook sau EXPIRED bi nuot mat thay vi chuyen MANUAL_REVIEW"
      ]
    },
    {
      "gate": "CUA_3_END_TO_END_IDEMPOTENCY_RECON",
      "status": "FAIL",
      "metrics": {
        "idempStore": "REDIS_RAM_ONLY_NO_ACID",
        "idemp30dRedisGiB": 11.65,
        "idemp30dRedisUsdPerMo": 174.71,
        "idemp30dPgUsdPerMo": 3.11,
        "redisOverPgCostRatio": 56.2,
        "naiveDoublePayoutDailyVnd": 18000000,
        "naiveDoublePayoutMonthlyVnd": 540000000,
        "reconciliationMode": "MANUAL_SPREADSHEET_NO_3WAY"
      },
      "blindSpots": [
        "Luu 30 ngay idempotency_keys tren Redis RAM khong chung ACID voi so cai, nguy co eviction va dat hon PG SSD 56.2x",
        "Middleware HTTP ngay tho khong co Pha nguyen tu (LEDGER_RESERVED + payout_clearing + fencing lock_token) phoi nhiem chi trung 540,000,000 VND/thang khi container chet Exited (137)",
        "Khong doi soat 3 chieu hang ngay (Ledger &lt;-&gt; Gateway &lt;-&gt; Bank) va khong co quy tac gio chot 23:55 / leo thang T+2 P1 / cam tu xoa MISSING_IN_STATEMENT"
      ]
    },
    {
      "gate": "CUA_4_AUDIT_LIMITS_FRAUD",
      "status": "FAIL",
      "metrics": {
        "auditImmutability": "PLAIN_TABLE_WITH_RAW_CVV_AND_PAN",
        "audit5yGiB": 1778.3,
        "auditAllHotUsdPerMo": 444.57,
        "limitWindow": "CALENDAR_DAY_ONLY_TOCTOU",
        "midnightBurstPossibleVnd": 10000000,
        "syncP99NoTimeoutMs": 282,
        "p99BudgetMs": 120,
        "strictThresholdTotalLossVndMo": 704088000,
        "shadowModeEnabled": false
      },
      "blindSpots": [
        "Bang audit_logs de lo CVV/PAN, cho UPDATE/DELETE, khong co chuoi bam SHA-256 + moc neo WORM ngoai de bat superuser sua len",
        "Han muc chi theo ngay lich va kiem-roi-ghi bi TOCTOU + bung no nua dem 23:59:50/00:00:05 rut 2x han muc (10,000,000 VND trong 15s)",
        "ML scorer khong timeout day p99 len 282 ms (&gt; 120 ms), nguong gat &gt;=45 mat 704,088,000 VND/thang vi chan nham khach that, va khong co Shadow Mode"
      ]
    }
  ]
}</div>

<div class="callout warn"><p><strong>Separating modeling assumptions from real measurements:</strong> All unit rates and ratios in this lab — including <code>$0.25/GiB-mo</code> Managed PostgreSQL SSD (with replica &amp; backup), <code>$0.015/GiB-mo</code> Cloudflare R2 (<code>$0</code> egress), <code>$15/GiB-mo</code> Managed Redis RAM, row/index byte sizes, <code>0.25%</code> payout crash/retry rate, and illustrative fraud model curves (strict <code>recall=92%/FPR=1.5%</code> vs balanced <code>recall=86%/FPR=0.12%/challenge=1.2%/drop=18%</code>, <code>2×</code> churn multiplier) — are transparent back-of-the-envelope assumptions you can override via environment variables (NOT industry benchmarks). Meanwhile, the SQLite schema constraints, triggers, <code>SAVEPOINT</code> double-capture catch, HMAC <code>timingSafeEqual</code>, fencing <code>changes === 1</code>, hash-chain/WORM tamper detection, dual-window limit blocks, and in-process benchmarks are <strong>real measurements</strong> executed on Node v26.8.1.</p></div>

<h3>3. Three-tier hints (open the next tier only when stuck)</h3>
<p>Copy <code>01-khung-bat-dau.mjs</code> to your own working file and resolve one gate at a time. Read Tier 1 first; move to Tier 2 and Tier 3 only when genuinely blocked.</p>

<div class="callout ok">
  <p><strong>Tier 1 — Mental model (which mechanism heals each failure):</strong></p>
  <ul>
    <li><strong>Gate 1:</strong> Never store money as <code>FLOAT</code> and never <code>UPDATE</code> historical entries. Model 5 account groups (<code>ASSET</code>/<code>EXPENSE</code> are <code>DEBIT</code>-normal; <code>LIABILITY</code>/<code>EQUITY</code>/<code>REVENUE</code> are <code>CREDIT</code>-normal), insert balanced multi-leg rows into append-only <code>ledger_entries</code>, update materialized <code>account_balances</code> inside the same ACID transaction for <code>O(1)</code> reads, protect full refunds with a partial unique index, and split hot fee accounts into <code>N</code> power-of-2 sub-accounts.</li>
    <li><strong>Gate 2:</strong> Close the DB transaction before calling any external gateway HTTP API. Separate <code>payment_intents</code> (order) from <code>payment_attempts</code> (each gateway try). Treat browser Redirect as read-only UX; credit the ledger strictly inside a verified Webhook or Active Status Poller transaction, deduplicated by <code>webhook_inbox</code> and guarded by <code>uq_one_succeeded_attempt</code>.</li>
    <li><strong>Gate 3:</strong> Keep <code>idempotency_keys</code> in PostgreSQL alongside the ledger (ACID + no eviction + <code>56.2×</code> cheaper than Redis RAM). Split payouts into three phases: Phase 1 reserves funds into <code>liability:payout_clearing</code> and commits <code>LEDGER_RESERVED</code>; Phase 2 calls the bank outside DB tx with deterministic key <code>payout:&lt;id&gt;</code>; Phase 3 checks fencing <code>lock_token</code> before settling or reversing + writing Outbox. Reconcile Ledger ↔ Gateway ↔ Bank every morning with a <code>23:55</code> cutoff rule.</li>
    <li><strong>Gate 4:</strong> Layer four audit defenses (PII redaction → append-only triggers + role split → SHA-256 hash chain with monotonic <code>chain_seq</code> → external WORM anchor in a separate account). Enforce KYC limits with BOTH Calendar Day (UTC+7) AND Rolling 24h via <code>Reserve → Settle / Release</code>. Run pre-auth fraud scoring under a hard ML timeout, degrading by money direction, and validate every rule change in Shadow Mode first.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Tier 2 — Specific traps you must dodge while coding:</strong></p>
  <ul>
    <li><strong>Gate 1 trap:</strong> Insert the <code>ledger_transactions</code> header <em>before</em> app-level cumulative refund checks so SQLite/PostgreSQL's partial unique index <code>uq_ledger_tx_full_reversal</code> enforces duplicate <code>FULL</code> refunds right at the database layer — and sort account IDs alphabetically before locking/updating balances to prevent AB-BA deadlocks in PostgreSQL.</li>
    <li><strong>Gate 2 trap:</strong> Never invent a fake timestamp field for VNPay replay defense — VNPay defends replay via <code>webhook_inbox(provider, vnp_TransactionNo)</code> + state machine + amount check, whereas Stripe combines its <code>t=</code> timestamp window (<code>300 s</code>) with dedup. Also remember Stripe Checkout Sessions enforce a minimum 30-minute (<code>1800 s</code>) expiry, so your Sweeper must explicitly call <code>checkout.sessions.expire</code> before marking a 15-minute Intent <code>EXPIRED</code>. And catch <code>uq_one_succeeded_attempt</code> inside a <code>SAVEPOINT</code> so the transaction does not abort before recording <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code> and returning HTTP 200.</li>
    <li><strong>Gate 3 trap:</strong> Never pass the client's raw <code>Idempotency-Key</code> straight to the partner bank (a client retrying after 24h or reusing keys across environments could collide) — always derive a deterministic internal key <code>payout:&lt;payout_id&gt;</code> persisted in Phase 1. In Phase 3, always gate the commit with <code>WHERE scope_key = ? AND lock_token = ?</code> and check <code>changes === 1</code> (<code>rowCount === 1</code> in <code>pg</code>) so a GC-paused worker cannot overwrite a newer takeover. Never auto-delete <code>MISSING_IN_STATEMENT</code> during reconciliation!</li>
    <li><strong>Gate 4 trap:</strong> Triggers do <em>not</em> stop a superuser who runs <code>DROP TRIGGER</code> or <code>DISABLE TRIGGER</code> and recalculates hashes #3→#5 — only comparing against an external WORM anchor catches Attack B. In PostgreSQL limit checks, never use <code>INSERT ... (0, $3) ON CONFLICT DO UPDATE ... WHERE</code> (the <code>WHERE</code> clause is skipped on the initial <code>INSERT</code> branch!); always use <code>INSERT ... (0, 0) ON CONFLICT DO NOTHING</code> followed by conditional <code>UPDATE ... WHERE</code> after locking the parent row <code>account_limit_locks</code>. And never downgrade a local <code>BLOCK</code> (denylist or smurfing) when ML times out.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Tier 3 — Concrete schema &amp; verification invariants (near solution):</strong></p>
  <ul>
    <li><strong>Gate 1:</strong> Create 4 SQLite tables with <code>CHECK(amount_minor &gt; 0)</code>, <code>BEFORE UPDATE</code>/<code>BEFORE DELETE</code> triggers raising <code>LEDGER_IMMUTABLE_*</code>, and <code>CREATE UNIQUE INDEX uq_ledger_tx_full_reversal ON ledger_transactions(refund_of_tx_id) WHERE reversal_kind = 'FULL'</code>. Run top-up <code>1,000,000</code>, 3-leg purchase <code>550,000</code> (<code>475k + 25k + 50k</code>), partial refund <code>110,000</code>, purchase #2 <code>220,000</code> + full reversal, assert all 5 sabotage tests fail, and verify <code>Trial=2,100,000=2,100,000</code>, <code>Eq=1,000,000=1,000,000</code>, <code>Drift=0</code>.</li>
    <li><strong>Gate 2:</strong> Add <code>payment_intents</code>, <code>payment_attempts</code> (<code>uq_one_succeeded_attempt</code>), <code>webhook_inbox</code>, <code>payment_state_events</code>, <code>refund_requests</code> on the same SQLite DB. Verify VNPay <code>rawAmount / 100</code>, Stripe <code>t=</code> window <code>300 s</code>, <code>SAVEPOINT sp_capture</code> inserting <code>1</code> row into <code>refund_requests</code>, 2-tab pending guard, <code>ACTIVE_POLLER</code> rescuing <code>UNKNOWN_TIMEOUT</code>, and Sweeper calling Stripe expire before routing late webhook to <code>MANUAL_REVIEW</code>.</li>
    <li><strong>Gate 3:</strong> Add <code>idempotency_keys</code> (unpartitioned <code>PRIMARY KEY(scope_key)</code>), <code>payouts</code>, <code>outbox_events</code>. Run 6 payout cases (normal, <code>422</code> mismatch, <code>409</code> in-flight, crash after Phase 1, crash after bank + Worker B bank replay + stale Worker A <code>STALE_LOCK_REJECTED</code>, permanent bank error → <code>REVERSED</code>), assert <code>clearing=0</code> and <code>Drift=0</code>; then run 3-way reconciliation producing <code>P1=4</code> (<code>STALE_UNSETTLED_T2</code>, <code>MISSING_IN_STATEMENT</code>, <code>UNRECORDED_CHARGEBACK</code>, <code>BANK_SETTLEMENT_DELTA</code>) + <code>50,000</code>-row hash-join benchmark.</li>
    <li><strong>Gate 4:</strong> Build <code>audit_chain_tips</code> + <code>audit_logs</code>, prove redaction + Attack A (<code>BROKEN@3</code>) + Attack B (<code>internalOk=true, wormOk=false</code>); build <code>daily_limits</code> + <code>limit_reservations</code> proving <code>Reserve → Fail → Release → Retry</code> + <code>DAILY_LIMIT_EXCEEDED</code> + <code>ROLLING_24H_LIMIT_EXCEEDED</code> at <code>00:00:15</code>; run 8 fraud cases proving Fail-Open inbound (<code>f4=ALLOW</code>), Fail-Safe outbound (<code>f5=MANUAL_REVIEW</code> with <code>liability:risk_hold</code>), preserved local <code>BLOCK</code> (<code>f7=BLOCK</code>), Shadow Mode regressions, and <code>10,000</code>-tx benchmark.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing a single-connection SQLite lab verification with real PostgreSQL multi-connection concurrency or claiming a WORM anchor closes the risk window to zero.</strong> Two critical honesty boundaries every reviewer checks: First, <code>node:sqlite</code> runs sequentially inside one process — it verifies your schema constraints, triggers, <code>SAVEPOINT</code> logic, fencing SQL, and accounting invariants accurately, but it does <em>not</em> exercise real multi-session lock contention (<code>SELECT ... FOR UPDATE</code>, AB-BA deadlocks, or <code>DEFERRABLE INITIALLY DEFERRED</code> constraint triggers); production PostgreSQL still needs real concurrent <code>Promise.all</code> pool tests against a Postgres instance. Second, an external WORM anchor only protects rows committed <em>before</em> the last exported anchor — if you anchor hourly, the trailing window up to 60 minutes remains unanchored until the next export, and the WORM bucket must live in a separate cloud account/role so compromised app or DB credentials cannot delete or overwrite it.</p></div>

<h3>4. Grading rubric for Lab 8 (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>Pass condition (verifiable from code &amp; real output)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Gate 1 — Double-Entry Ledger &amp; Hot Account (8.1)</strong></td><td>2.5</td><td>Models 5-year storage tiering (<code>78.9%–88.8%</code> savings) &amp; Hot Account sub-accounts (<code>4 → 16</code> under stress); proves float drift &amp; Penny Allocation; runs 4-table immutable SQLite ledger with multi-leg order + partial/full reversals, blocks all 5 sabotage tests (including <code>UNIQUE constraint failed</code> on duplicate full refund &amp; update trigger), verifies <code>Drift=0</code>, and benchmarks <code>SUM()</code> vs <code>O(1)</code> cache.</td></tr>
    <tr><td><strong>Gate 2 — Payment State Machine &amp; Multi-Gateway (8.2)</strong></td><td>2.5</td><td>Proves Little's Law pool exhaustion (<code>54.0/30</code> &amp; <code>120.0/40</code>) vs closing DB tx (<code>0.36/30</code> &amp; <code>0.80/40</code>); passes all 7 payment races wired to Gate 1 ledger (VNPay <code>×100</code>, Stripe <code>t=</code> 300s &amp; min-30m expire, HMAC <code>timingSafeEqual</code>, <code>webhook_inbox</code>, <code>SAVEPOINT</code> double capture → <code>refund_requests=1</code>, 2-tab pending guard, <code>ACTIVE_POLLER</code>, and late webhook → <code>MANUAL_REVIEW=1</code>) with <code>Drift=0</code>.</td></tr>
    <tr><td><strong>Gate 3 — End-to-End Idempotency &amp; 3-Way Recon (8.3)</strong></td><td>2.5</td><td>Proves PG vs Redis 30-day storage (ACID + <code>56.2×</code> cost ratio) &amp; naive double-payout exposure (<code>540M → 2.025B VND/mo</code> under stress); contrasts naive crash double-pay against Atomic Phases (<code>LEDGER_RESERVED</code>, <code>payout_clearing=0</code>, deterministic <code>payout:&lt;id&gt;</code>, bank replay, stale Worker A <code>STALE_LOCK_REJECTED</code>, permanent rejection <code>REVERSED</code>, Outbox); runs 3-way reconciliation catching all <code>4</code> P1 classes + <code>50k–150k</code> row benchmark.</td></tr>
    <tr><td><strong>Gate 4 — Audit Chain, Dual Limits &amp; Fraud Hooks (8.4)</strong></td><td>2.5</td><td>Redacts CVV/PAN, blocks <code>UPDATE</code> via trigger, catches Attack A (<code>BROKEN@3</code>) &amp; Attack B superuser rewrite (<code>EXTERNAL_ANCHOR_MISMATCH</code>); proves Calendar UTC+7 + Rolling 24h <code>Reserve/Release/Retry</code> blocking the <code>00:00:15</code> Midnight Burst; proves direction-aware ML timeout degradation (<code>f4=ALLOW</code>, <code>f5=MANUAL_REVIEW</code>, <code>f7=BLOCK</code>), Shadow Mode regressions, and p99 timeout flip under stress (<code>137ms → 117ms</code>).</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Expose all 4 blind spots</span><span class="lz-d">Run <code>01-khung-bat-dau.mjs</code> and record all 4 red <code>FAIL</code> gates before touching any code.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pass all 4 live gates</span><span class="lz-d">Verify the SQLite ledger, HMAC state machine, atomic payout phases + 3-way recon, WORM audit, dual limits, and fraud hooks.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Inject stress load</span><span class="lz-d">Push to <code>180 tx/s</code>, <code>2,400</code> peak TPS, <code>100</code> intents/s, <code>30k</code> payouts/day, and <code>ML_P99_MS=95 &gt; 75</code> to watch thresholds flip.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Lock Milestone 8</span><span class="lz-d">Deliver <code>docs/08-payments-and-wallets.md</code>, runnable prototype + <code>.txt</code>, <code>ADR-009</code>, and <code>git tag milestone-8</code>.</span></div>
</div>

<h3>✅ Reference solution (read only after trying)</h3>
<p>The complete runnable solution lives in <code>chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code>. It uses only Node built-ins (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:perf_hooks</code> — no external packages, no open sockets, works on Node 22.13+ and Node 26.8.1 across macOS, Linux, and Windows; Node 22.5–22.12 needs <code>--experimental-sqlite</code>). Below are the core mechanics across all four gates:</p>

<pre><code class="language-javascript">// chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs (excerpt — full file in chay/sysd-8-5-lab/)
// Gate 1: partial unique index blocks duplicate FULL refunds right at the DB layer
// CREATE UNIQUE INDEX uq_ledger_tx_full_reversal
//   ON ledger_transactions(refund_of_tx_id) WHERE reversal_kind = 'FULL';
// Always insert ledger_transactions BEFORE cumulative refund check and sort accounts to prevent deadlocks.

// Gate 2: SAVEPOINT catches double capture (PG 23505 / SQLite UNIQUE) -&gt; auto-refund + HTTP 200
db.exec('SAVEPOINT sp_capture');
try {
  db.prepare("UPDATE payment_attempts SET status = 'SUCCEEDED', provider_ref = ? WHERE id = ?")
    .run(norm.providerRef, att.id);
  db.exec('RELEASE SAVEPOINT sp_capture');
} catch (err) {
  db.exec('ROLLBACK TO SAVEPOINT sp_capture');
  db.exec('RELEASE SAVEPOINT sp_capture');
  db.prepare("UPDATE payment_attempts SET status = 'CAPTURED_DUPLICATE', provider_ref = ? WHERE id = ?")
    .run(norm.providerRef, att.id);
  db.prepare(
    "INSERT INTO refund_requests(intent_id, attempt_id, provider, provider_ref, amount_minor, reason) VALUES (?, ?, ?, ?, ?, 'DOUBLE_CAPTURE_UNIQUE_VIOLATION')"
  ).run(intent.id, att.id, norm.provider, norm.providerRef, intent.amount_minor);
  db.exec('COMMIT');
  return { http: 200, code: 'DOUBLE_CAPTURE_QUEUED_AUTO_REFUND' };
}

// Gate 3: Phase 3 fencing check stops a stale GC-paused worker from committing over a takeover
const upd = db
  .prepare('UPDATE idempotency_keys SET recovery_point = ?, response_status = ?, response_body = ? WHERE scope_key = ? AND lock_token = ?')
  .run(nextPoint, respStatus, JSON.stringify(respBody), scopeKey, lockToken);
if (upd.changes !== 1) { db.exec('ROLLBACK'); return { http: 409, code: 'STALE_LOCK_REJECTED' }; }

// Gate 4: External WORM anchor catches Attack B (superuser recalculating hashes #3-&gt;#5)
const anchorOk = rows.length &gt;= anchor.last_seq &amp;&amp; rows[anchor.last_seq - 1].row_hash === anchor.tip_hash;</code></pre>

<p>Real output of the default run (<code>node chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code>, one run measured on the authoring machine: macOS arm64, Node v26.8.1 — benchmark timings will vary slightly on your machine):</p>
<div class="out">=== CUA 1: SO CAI BUT TOAN KEP &amp; HOT ACCOUNT (8.1) ===
[1A-MoHinh] 5 nam (60 tx/s): 12751.4 GiB | AllHot=$3187.84/mo | Tiered(12m PG + 48m R2)=$671.23/mo (tiet kiem 78.9%)
[1A-HotAccount] Peak nong=540.0 tx/s | Tran 1 dong (3.0 ms)=333.3 tx/s | Can toi thieu=4 sub-accounts (du phong 2x)
[1B-Float&amp;Penny] 0.1+0.2=0.30000000000000004 (===0.3? false) | Chia 100,000/3: ngay tho mat 1 VND vs Penny=[33334,33333,33333] (tong=100,000)
[1C-SoCai] minh=560,000 | shop_a=380,000 | fee=20,000 | vat=40,000 | Trial=2,100,000=2,100,000 | Eq=1,000,000=1,000,000 | Drift=0
[1C-ChanPhaHoai] dupFull=BLOCKED(UNIQUE constraint failed) | update=BLOCKED(LEDGER_IMMUTABLE_UPDATE_FORBIDDEN) | neg=BLOCKED(AMOUNT_MUST_BE_POSITIVE_INT) | self=BLOCKED(SELF_TRANSFER_FORBIDDEN) | overdraft=BLOCKED(INSUFFICIENT_BALANCE)
[1D-HieuNang] 20,000 dong x 100 doc: SUM()=310.39 ms vs O(1) cache=0.10 ms (khop=true) | 8 sub-accounts/4,000 GD: min=468/max=547 (giam dinh 7.3x), tong=100,000,000 VND
[CUA_1_STATUS] PASS

=== CUA 2: MAY TRANG THAI THANH TOAN &amp; DA CONG (8.2) ===
[2A-Little] Flash-sale 45 intent/s, pool=30: giu TX (1200ms)=54.0 (CAN POOL!) vs dong TX (8ms)=0.36 (OK)
[2A-ChiPhi5Nam] 1277.6 GiB: AllHot=$319.40/mo | Chi webhook_payloads-&gt;R2=$194.18/mo (-39.2%) | Ca 4 bang &gt;12m-&gt;R2=$66.95/mo (-79.0%)
[2B-CuocDua] WH-&gt;Redir=SUCCEEDED_AND_CREDITED(UI=SUCCEEDED) | Redir-&gt;WH=(truoc:PENDING,sau:SUCCEEDED_AND_CREDITED) | 2Tab=(ATTEMPT_FAILED_INTENT_STILL_PENDING-&gt;SUCCEEDED_AND_CREDITED)
[2B-PhongThu] badSig=INVALID_HMAC | badAmt=AMOUNT_MISMATCH | stripeReplay=REPLAY_TIMESTAMP_EXPIRED | vnpayReplay=DUPLICATE_WEBHOOK_IGNORED
[2B-Bien] DoubleCap=DOUBLE_CAPTURE_QUEUED_AUTO_REFUND (refund_requests=1) | Poller=SUCCEEDED_AND_CREDITED (queries=1) | LateWH=LATE_WEBHOOK_MOVED_TO_MANUAL_REVIEW (stripeExpireCalls=1, manualReview=1)
[2B-SoCai] Vi minh=1,300,000 VND | Trial=1,300,000=1,300,000 | Drift=0
[CUA_2_STATUS] PASS

=== CUA 3: IDEMPOTENCY DAU-CUOI &amp; DOI SOAT 3 CHIEU (8.3) ===
[3A-MoHinh] 30d (7,500,000 keys): PG=12.44 GiB ($3.11/mo, ACID) vs Redis=11.65 GiB ($174.71/mo, dat 56.2x) | Phoi nhiem chi trung ngay tho=18,000,000 VND/ngay (540,000,000 VND/thang)
[3B-NgayThoVsProd] NgayTho: bankCalls=2, paid=1,200,000 (lech=+600,000) | Prod: bankCalls=5, paid=1,800,000 (lech=0) | clearing=0 | outbox=4 | Drift=0
[3B-6Ca] c1=VTB_0001 | c2=422(IDEMPOTENCY_PAYLOAD_MISMATCH) | c3InFlight=409(retry=25s)-&gt;VTB_0002 | c5WorkerB(bankReplayed=true)+WorkerA(STALE_LOCK_REJECTED) | c6=REVERSED
[3C-DoiSoat3Chieu] P1=4 (STALE_UNSETTLED_T2,MISSING_IN_STATEMENT,UNRECORDED_CHARGEBACK,BANK_SETTLEMENT_DELTA) | GW_Net=1,425,250 vs Bank=1,350,250 (lech=-75,000)
[3C-Benchmark] 50,000 dong trong 7.78 ms (6,430,351 dong/s) | matched=49,974, feeVar=13, missingLedger=13
[CUA_3_STATUS] PASS

=== CUA 4: KIEM TOAN BAT BIEN, HAN MUC KEP &amp; CHONG GIAN LAN (8.4) ===
[4A-Audit5Nam] 1778.3 GiB: AllHot=$444.57/mo vs Tiered(12m PG + 48m R2)=$92.75/mo (-79.1%)
[4A-Latency&amp;FP] p99 khong timeout=87ms (DAT) | co timeout(75ms)=87ms (DAT) | Ton that thang: NoFilter=1,260,000,000 vs Strict&gt;=45=704,088,000 vs Balanced&gt;=80=268,099,776 VND
[4B-Audit&amp;WORM] PII(card=[MASKED:last4=4242],cvv=[REDACTED]) | triggerChanUpdate=true | Clean=(in:true,worm:true) | AttackA=BROKEN@3 | AttackB(in:true,worm:false-&gt;EXTERNAL_ANCHOR_MISMATCH)
[4C-HanMucKep] Cap(Ngay=5,000,000,24h=6,000,000): Reserve-&gt;Fail-&gt;Release-&gt;Retry=RESERVED | VuotNgay=DAILY_LIMIT_EXCEEDED | BungNo00h15=ROLLING_24H_LIMIT_EXCEEDED
[4D-GianLan] Live: f1=ALLOW, f3=STEP_UP_CHALLENGE, f4(IN+TO)=ALLOW, f5(OUT+TO)=MANUAL_REVIEW(liability:risk_hold), f7(SMURF+TO)=BLOCK, f8(DENY)=BLOCK
[4D-Shadow&amp;Bench] Shadow hoi quy=2 (f2:ALLOW-&gt;STEP_UP_CHALLENGE, f3:STEP_UP_CHALLENGE-&gt;MANUAL_REVIEW) | Bench 10,000 GD: 1.76 ms (p50=0.0001ms, p95=0.0002ms, p99=0.0003ms)
[CUA_4_STATUS] PASS

[TONG KET] TAT CA 4 CUA LAB 8 (CRAFTPAY) DEU DAT!</div>

<p>Now push the exact same code into the <strong>3× Flash-Sale Stress Scenario</strong> to watch four architectural thresholds flip cleanly:</p>
<pre><code class="language-bash">AVG_TPS=180 PEAK_TPS=2400 HOT_LOCK_HOLD_MS=4.0 HOT_MONTHS=6 &#92;
BENCH_ENTRIES=40000 SHARD_BUCKETS=16 SHARD_TX_COUNT=8000 &#92;
DAILY_INTENTS=500000 PEAK_INTENTS_PER_SEC=100 DB_POOL_MAX=40 &#92;
DAILY_IDEMP_KEYS=600000 DAILY_PAYOUTS=30000 AVG_PAYOUT_VND=900000 PAYOUT_AMOUNT_VND=900000 &#92;
RECON_BENCH_ROWS=150000 DAILY_AUDIT_EVENTS=2500000 &#92;
ML_P99_MS=95 ML_TIMEOUT_MS=75 FRAUD_BENCH_COUNT=30000 &#92;
node chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<p>Real stress output (one run on macOS arm64, Node v26.8.1 — note four threshold flips: Gate 1 sub-accounts jump <code>4 → 16</code> and 6m Hot+R2 saves <code>88.8%</code>; Gate 2 holding-tx pool blows up <code>120.0/40</code> while closing tx stays <code>0.80/40</code>; Gate 3 naive exposure hits <code>2.025 billion VND/mo</code> while PG beats Redis <code>$7.46 vs $419.30</code>; Gate 4 uncapped p99 breaches <code>137 ms &gt; 120 ms</code> while hard <code>75 ms</code> timeout restores <code>117 ms</code> and triggers Fail-Open on <code>f3</code> + Fail-Safe on <code>f5</code>/<code>f6</code> + Shadow regression <code>f6:MANUAL_REVIEW→BLOCK</code>):</p>
<div class="out">=== CUA 1: SO CAI BUT TOAN KEP &amp; HOT ACCOUNT (8.1) ===
[1A-MoHinh] 5 nam (180 tx/s): 38254.1 GiB | AllHot=$9563.52/mo | Tiered(6m PG + 54m R2)=$1069.97/mo (tiet kiem 88.8%)
[1A-HotAccount] Peak nong=1440.0 tx/s | Tran 1 dong (4.0 ms)=250.0 tx/s | Can toi thieu=16 sub-accounts (du phong 2x)
[1B-Float&amp;Penny] 0.1+0.2=0.30000000000000004 (===0.3? false) | Chia 100,000/3: ngay tho mat 1 VND vs Penny=[33334,33333,33333] (tong=100,000)
[1C-SoCai] minh=560,000 | shop_a=380,000 | fee=20,000 | vat=40,000 | Trial=2,100,000=2,100,000 | Eq=1,000,000=1,000,000 | Drift=0
[1C-ChanPhaHoai] dupFull=BLOCKED(UNIQUE constraint failed) | update=BLOCKED(LEDGER_IMMUTABLE_UPDATE_FORBIDDEN) | neg=BLOCKED(AMOUNT_MUST_BE_POSITIVE_INT) | self=BLOCKED(SELF_TRANSFER_FORBIDDEN) | overdraft=BLOCKED(INSUFFICIENT_BALANCE)
[1D-HieuNang] 40,000 dong x 100 doc: SUM()=735.87 ms vs O(1) cache=0.10 ms (khop=true) | 16 sub-accounts/8,000 GD: min=467/max=540 (giam dinh 14.8x), tong=200,000,000 VND
[CUA_1_STATUS] PASS

=== CUA 2: MAY TRANG THAI THANH TOAN &amp; DA CONG (8.2) ===
[2A-Little] Flash-sale 100 intent/s, pool=40: giu TX (1200ms)=120.0 (CAN POOL!) vs dong TX (8ms)=0.80 (OK)
[2A-ChiPhi5Nam] 3548.9 GiB: AllHot=$887.22/mo | Chi webhook_payloads-&gt;R2=$495.92/mo (-44.1%) | Ca 4 bang &gt;6m-&gt;R2=$98.30/mo (-88.9%)
[2B-CuocDua] WH-&gt;Redir=SUCCEEDED_AND_CREDITED(UI=SUCCEEDED) | Redir-&gt;WH=(truoc:PENDING,sau:SUCCEEDED_AND_CREDITED) | 2Tab=(ATTEMPT_FAILED_INTENT_STILL_PENDING-&gt;SUCCEEDED_AND_CREDITED)
[2B-PhongThu] badSig=INVALID_HMAC | badAmt=AMOUNT_MISMATCH | stripeReplay=REPLAY_TIMESTAMP_EXPIRED | vnpayReplay=DUPLICATE_WEBHOOK_IGNORED
[2B-Bien] DoubleCap=DOUBLE_CAPTURE_QUEUED_AUTO_REFUND (refund_requests=1) | Poller=SUCCEEDED_AND_CREDITED (queries=1) | LateWH=LATE_WEBHOOK_MOVED_TO_MANUAL_REVIEW (stripeExpireCalls=1, manualReview=1)
[2B-SoCai] Vi minh=1,300,000 VND | Trial=1,300,000=1,300,000 | Drift=0
[CUA_2_STATUS] PASS

=== CUA 3: IDEMPOTENCY DAU-CUOI &amp; DOI SOAT 3 CHIEU (8.3) ===
[3A-MoHinh] 30d (18,000,000 keys): PG=29.86 GiB ($7.46/mo, ACID) vs Redis=27.95 GiB ($419.30/mo, dat 56.2x) | Phoi nhiem chi trung ngay tho=67,500,000 VND/ngay (2,025,000,000 VND/thang)
[3B-NgayThoVsProd] NgayTho: bankCalls=2, paid=1,800,000 (lech=+900,000) | Prod: bankCalls=5, paid=2,700,000 (lech=0) | clearing=0 | outbox=4 | Drift=0
[3B-6Ca] c1=VTB_0001 | c2=422(IDEMPOTENCY_PAYLOAD_MISMATCH) | c3InFlight=409(retry=25s)-&gt;VTB_0002 | c5WorkerB(bankReplayed=true)+WorkerA(STALE_LOCK_REJECTED) | c6=REVERSED
[3C-DoiSoat3Chieu] P1=4 (STALE_UNSETTLED_T2,MISSING_IN_STATEMENT,UNRECORDED_CHARGEBACK,BANK_SETTLEMENT_DELTA) | GW_Net=1,425,250 vs Bank=1,350,250 (lech=-75,000)
[3C-Benchmark] 150,000 dong trong 10.34 ms (14,501,977 dong/s) | matched=149,924, feeVar=38, missingLedger=38
[CUA_3_STATUS] PASS

=== CUA 4: KIEM TOAN BAT BIEN, HAN MUC KEP &amp; CHONG GIAN LAN (8.4) ===
[4A-Audit5Nam] 4939.6 GiB: AllHot=$1234.91/mo vs Tiered(6m PG + 54m R2)=$135.49/mo (-89.0%)
[4A-Latency&amp;FP] p99 khong timeout=137ms (VUOT!) | co timeout(75ms)=117ms (DAT) | Ton that thang: NoFilter=1,260,000,000 vs Strict&gt;=45=704,088,000 vs Balanced&gt;=80=268,099,776 VND
[4B-Audit&amp;WORM] PII(card=[MASKED:last4=4242],cvv=[REDACTED]) | triggerChanUpdate=true | Clean=(in:true,worm:true) | AttackA=BROKEN@3 | AttackB(in:true,worm:false-&gt;EXTERNAL_ANCHOR_MISMATCH)
[4C-HanMucKep] Cap(Ngay=5,000,000,24h=6,000,000): Reserve-&gt;Fail-&gt;Release-&gt;Retry=RESERVED | VuotNgay=DAILY_LIMIT_EXCEEDED | BungNo00h15=ROLLING_24H_LIMIT_EXCEEDED
[4D-GianLan] Live: f1=ALLOW, f3=ALLOW, f4(IN+TO)=ALLOW, f5(OUT+TO)=MANUAL_REVIEW(liability:risk_hold), f7(SMURF+TO)=BLOCK, f8(DENY)=BLOCK
[4D-Shadow&amp;Bench] Shadow hoi quy=1 (f6:MANUAL_REVIEW-&gt;BLOCK) | Bench 30,000 GD: 3.70 ms (p50=0.0000ms, p95=0.0001ms, p99=0.0003ms)
[CUA_4_STATUS] PASS

[TONG KET] TAT CA 4 CUA LAB 8 (CRAFTPAY) DEU DAT!</div>

<h3>What if… &amp; Adversary view: Four failure and abuse checks</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if an attacker replays a real VNPay/Stripe webhook with a tampered amount or opens two checkout tabs?</div><div class="lz-nsub">Gate 2 blocks tampered amounts (<code>AMOUNT_MISMATCH</code>), rejects bad HMAC via <code>timingSafeEqual</code>, blocks duplicate VNPay <code>vnp_TransactionNo</code> via <code>webhook_inbox</code> and stale Stripe <code>t=</code> timestamps, and catches dual-tab double capture inside <code>SAVEPOINT</code> via <code>uq_one_succeeded_attempt</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a backend container dies with Exited (137) right after the bank wires money — just like cuongthai.com's 06/07/2026 container race?</div><div class="lz-nsub">Gate 3 already committed <code>LEDGER_RESERVED</code> and persisted deterministic <code>payout:&lt;id&gt;</code> in Phase 1. After lease expiry, Worker B resumes with a fresh fencing <code>lock_token</code>, sends the exact same <code>payout:&lt;id&gt;</code> so the bank replays (<code>bankReplayed=true</code>, zero extra cash wired), and any late write from a GC-paused Worker A fails with <code>STALE_LOCK_REJECTED</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a compromised insider disables DB triggers, edits an old limit-override audit row, and recalculates the entire SHA-256 chain?</div><div class="lz-nsub">Gate 4 proves Attack B fools an internal-only chain check (<code>in:true</code>), but fails immediately against the external WORM anchor stored in a separate cloud account (<code>worm:false → EXTERNAL_ANCHOR_MISMATCH</code>). Remember the real-world 2012–2013 "Unlimited Operations" ATM heist (RAKBANK &amp; Bank of Muscat, ~$45M, U.S. DOJ): tampering with card limits requires Maker-Checker approval + independent <code>PLATFORM_GLOBAL</code> kill-switches + off-site audit anchors.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if an attacker splits withdrawals across 23:59:50 and 00:00:15 or floods smurfing payouts while DDoSing the ML fraud model?</div><div class="lz-nsub">Gate 4's Rolling 24h window blocks the <code>00:00:15</code> withdrawal (<code>ROLLING_24H_LIMIT_EXCEEDED</code>) even though the new calendar day started at 0. When ML times out, outbound payouts fail-safe to <code>MANUAL_REVIEW</code> (<code>liability:risk_hold</code>), while smurfing/denylisted traffic stays hard-blocked (<code>f7=BLOCK</code>, never downgraded!).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing the client's raw <code>Idempotency-Key</code> to the bank or letting a reconciliation job auto-delete <code>MISSING_IN_STATEMENT</code>.</strong> Both shortcuts destroy real money. First, a client's idempotency key belongs to the client-to-you boundary (and expires after ~24h on many APIs); always mint your own deterministic downstream key <code>payout:&lt;payout_id&gt;</code> in Phase 1 before dialing the bank. Second, if a morning reconciliation run finds a ledger entry missing from the gateway CSV (<code>MISSING_IN_STATEMENT</code>), auto-deleting or auto-reversing it could wipe out a genuine transaction that merely crossed a timezone/cutoff boundary or suffered a delayed bank settlement batch — escalate to <code>P1</code> and verify before ever posting a balanced reversal entry.</p></div>

<h3>🚀 Stretch challenges (for going deeper)</h3>
<ul>
  <li><strong>Challenge 1 — Real multi-connection PostgreSQL concurrency proof:</strong> Spin up a local PostgreSQL 17 instance (Docker) and run 20 concurrent <code>Promise.all</code> requests against the Gate 4 dual-window limit SQL (locking <code>account_limit_locks FOR UPDATE</code> + <code>INSERT ... (0,0) ON CONFLICT DO NOTHING</code> + conditional <code>UPDATE</code> + rolling-24h <code>SUM</code>) and Gate 1 Hot Account sub-accounts to measure real network-RTT lock contention vs SQLite's sequential run.</li>
  <li><strong>Challenge 2 — Multi-currency FX &amp; rounding ledger:</strong> Extend <code>createLedgerDb()</code> in Gate 1 to enforce single-currency balance per transaction (<code>currency</code> column on every account) and add an FX bridge clearing pair (<code>asset:fx_clearing:USD</code> ↔ <code>asset:fx_clearing:VND</code>) so USD Stripe charges settle cleanly into VND seller wallets with zero cross-currency math bugs.</li>
  <li><strong>Challenge 3 — Automated <code>liability:risk_hold</code> SLA expiry worker:</strong> Extend Gate 4 so every <code>MANUAL_REVIEW</code> outbound payout posts a balanced entry into <code>liability:risk_hold</code> with an <code>expires_at</code> timestamp, and add an idempotent Sweeper that automatically reverses unreviewed holds after 24 hours back into the seller's wallet while appending a hash-chained audit record.</li>
</ul>

<h3>🛠 Milestone 8: Payments, Ledger, Idempotency &amp; Risk Dossier + ADR-009 for your project</h3>
<p>Extend your existing <code>my-system-design-portfolio/</code> Git repository (tagged <code>milestone-7</code> in <a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">Lab 7</a>) by designing the complete <strong>financial ledger, payment state machine, end-to-end idempotency/reconciliation, and audit/limit/fraud architecture</strong> for the <strong>capstone topic you registered in <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Lesson 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · docs/08-payments-and-wallets.md</span><span class="lz-v">Complete Chapter 8 design doc for your topic: Chart of Accounts &amp; 5-year storage + Hot Account sizing, <code>PaymentIntent</code>/<code>PaymentAttempt</code> state machine &amp; multi-gateway adapter contract (VNPay/MoMo/Stripe/VietQR), end-to-end idempotency &amp; 3-way daily reconciliation runbook, and 4-layer audit trail + dual-window KYC limits + pre-auth fraud risk budget &amp; Shadow Mode plan.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · prototypes/08-chapter8-payments-wallets.mjs</span><span class="lz-v">Runnable Node.js (<code>node:sqlite</code> + <code>node:crypto</code>) script proving your topic's exact Chart of Accounts &amp; reversal constraints, payment race handling, atomic payout/refund phases + 3-way reconciliation, and WORM-anchored audit + dual-window limits + fraud scoring using your own project's volumes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · prototypes/08-chapter8-payments-wallets.txt</span><span class="lz-v">Verbatim terminal output copied from running your prototype at both default load and a 2.5×–3× stress scenario.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · docs/12-adrs/009-payments-ledger-idempotency-and-risk.md</span><span class="lz-v">One-page ADR (Architecture Decision Record) documenting rejected shortcuts (<code>FLOAT</code>/<code>UPDATE balance</code>, crediting on Redirect, holding DB tx across gateway HTTP, Redis-only 30-day idempotency keys, calendar-only limits, uncapped ML timeouts without Shadow Mode) with numeric revisit thresholds.</span></div>
</div>

<p><strong>What Milestone 8 means for each registered topic:</strong></p>
<table>
  <thead>
    <tr><th>Registered topic (from Lesson 0.8)</th><th>Ledger &amp; Payment Flow (8.1–8.2)</th><th>Idempotency &amp; 3-Way Recon (8.3)</th><th>Audit, Limits &amp; Fraud (8.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI at scale (Default)</strong></td><td>Lab equipment damage deposits, consumable fee wallets &amp; AI credit top-ups across 50 universities: 4-table double-entry ledger (<code>liability:deposit_escrow</code>, <code>revenue:lab_fee</code>, <code>liability:vat_payable</code>); VNPay/VietQR state machine with <code>webhook_inbox</code> &amp; <code>ACTIVE_POLLER</code></td><td>Atomic deposit-refund payouts back to student accounts via <code>liability:payout_clearing</code> + deterministic <code>refund:&lt;id&gt;</code> + fencing <code>lock_token</code>; nightly 3-way recon matching university finance ledger ↔ gateway ↔ bank</td><td>Hash-chained audit trail + R2 WORM anchor for university treasury audits; per-student daily/24h top-up &amp; AI-credit caps (mirroring <code>cuongthai.com</code>'s default hard caps); pre-auth velocity checks blocking compromised campus accounts</td></tr>
    <tr><td><strong>2. Online learning &amp; student community</strong></td><td>1:1 points wallet + course purchases split into instructor revenue share, platform fee &amp; VAT; partial/full reversal with <code>uq_ledger_tx_full_reversal</code>; Stripe + VNPay checkout with <code>SAVEPOINT</code> double-capture guard</td><td>Monthly instructor payouts via Atomic Phases + Outbox; 3-way recon isolating <code>23:55</code> cutoff timing diffs and chargebacks before unlocking instructor withdrawals</td><td>Append-only audit log redacting card/token fields; instructor withdrawal KYC tiers (Calendar + Rolling 24h); promo-abuse &amp; carding risk scoring with Shadow Mode before campaigns</td></tr>
    <tr><td><strong>3. Event ticketing &amp; clinic booking</strong></td><td>Ticket/consultation payments separating <code>PaymentIntent</code> &amp; <code>PaymentAttempt</code>, closing DB tx before gateway HTTP during ticket flash sales, routing post-expiry late webhooks to <code>MANUAL_REVIEW</code> (handoff to Ch9 saga)</td><td>Automated refund pipeline for cancelled shows/clinics using <code>payout_clearing</code> + deterministic keys; daily 3-way recon separating organizer settlement batches &amp; bank deltas</td><td>Immutable refund/override audit chain + external WORM anchor; per-account ticket spend caps; bot/scalper velocity &amp; device denylist scoring under <code>&lt;= 120 ms</code> p99</td></tr>
    <tr><td><strong>4. Multi-restaurant food delivery</strong></td><td>Multi-leg order split (customer wallet → restaurant payable + driver delivery fee + platform commission + VAT) with Penny Allocation; partial refunds for missing items</td><td>Daily restaurant &amp; driver instant cash-out with <code>LEDGER_RESERVED</code> + fencing <code>lock_token</code> preventing double payout on container restart; 3-way recon across COD + online gateways</td><td>Driver cash-out dual-window limits (stopping 23:59/00:00 Midnight Burst); direction-aware ML timeout (Fail-Open small meal orders, Fail-Safe driver payouts); promo-farm fraud hooks</td></tr>
    <tr><td><strong>5. Multi-user URL shortener &amp; file sharing</strong></td><td>SaaS team subscription &amp; overage billing ledger (seat invoices, prorated upgrades, VAT); Stripe webhook state machine with <code>t=</code> replay guard &amp; <code>ACTIVE_POLLER</code></td><td>Idempotent invoice charge &amp; credit-note issuance stored in PostgreSQL ACID; monthly 3-way recon matching SaaS billing ledger ↔ Stripe balance transactions ↔ bank payout</td><td>Immutable billing/admin change audit trail with WORM anchor; credit-card testing (carding) velocity gates &amp; Fail-Open small tier upgrades with Shadow Mode</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g., SWP391)</strong></td><td>Define your Chart of Accounts, integer minor units, reversal rules, and async gateway state machine (or wallet/credit model if no real money yet)</td><td>Design end-to-end idempotent money/credit movement with Recovery Points and a reconciliation job catching ledger/external drift</td><td>Add PII-redacted hash-chained audit logs + WORM plan, dual-window spend/withdrawal caps, and risk scoring documented in <code>ADR-009</code></td></tr>
  </tbody>
</table>

<p>Add the new Milestone 8 files right alongside <code>milestone-0</code> through <code>milestone-7</code> in <code>my-system-design-portfolio/</code> <em>(illustrative directory tree — not executed by Node; populate with your own project's numbers, not CraftPay's)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Update milestone table: check off Milestone 8
  docs/
    00-overview.md                                               # From Milestone 0
    01-capacity-cost-slo.md                                      # From Milestone 1
    02-scaling-evolution.md                                      # From Milestone 2
    03-building-blocks.md                                        # From Milestone 3
    04-url-shortener-and-links.md                                # From Milestone 4
    05-distributed-rate-limiter.md                               # From Milestone 5
    06-feed-and-notifications.md                                 # From Milestone 6
    07-chat-and-presence.md                                      # From Milestone 7
    08-payments-and-wallets.md                                   # NEW: Ledger, State Machine, Idempotency/Recon &amp; Audit/Limits/Fraud
    12-adrs/
      001-stage1-single-vps-r2.md                                # From Milestone 0
      002-chapter1-slo-cost-budget.md                            # From Milestone 1
      003-scaling-stage-no-premature-sharding.md                 # From Milestone 2
      004-building-blocks-db-cache-queue-storage-id.md           # From Milestone 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # From Milestone 4
      006-distributed-rate-limiting-and-edge-defense.md          # From Milestone 5
      007-feed-ranking-and-notification-bulkheads.md             # From Milestone 6
      008-realtime-chat-storage-and-presence.md                  # From Milestone 7
      009-payments-ledger-idempotency-and-risk.md                # NEW: Rejected shortcuts + numeric revisit thresholds
  prototypes/
    00-chapter0-audit.mjs                                        # From Milestone 0
    01-chapter1-audit.mjs                                        # From Milestone 1
    02-chapter2-evolution.mjs                                    # From Milestone 2
    03-chapter3-blocks.mjs                                       # From Milestone 3
    04-chapter4-shortener.mjs                                    # From Milestone 4
    05-chapter5-ratelimiter.mjs                                  # From Milestone 5
    06-chapter6-feed-notify.mjs                                  # From Milestone 6
    07-chapter7-chat-presence.mjs                                # From Milestone 7
    08-chapter8-payments-wallets.mjs                             # NEW: Runnable Chapter 8 verification script for your topic
    08-chapter8-payments-wallets.txt                             # NEW: Real output (default + stress)</code></pre>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 8):</strong></p>
<ul>
  <li>Your repo contains <code>docs/08-payments-and-wallets.md</code>, <code>docs/12-adrs/009-payments-ledger-idempotency-and-risk.md</code>, and <code>prototypes/08-chapter8-payments-wallets.mjs</code> + <code>.txt</code>.</li>
  <li>Your prototype runs cleanly on <code>node:sqlite</code> + <code>node:crypto</code> and prints passing verification across all 4 gates (default + stress) with <code>Drift = 0</code>.</li>
  <li><code>ADR-009</code> explicitly documents the rejected shortcuts (<code>FLOAT</code>/<code>UPDATE balance</code>, Redirect crediting, holding DB tx during HTTP, Redis-only idempotency, calendar-only limits, uncapped ML timeouts) with concrete revisit thresholds, and you have tagged <code>git tag milestone-8</code>.</li>
</ul></div>

<h3>How companies actually do this</h3>
<p>Real fintech and marketplace teams do not bolt on double-entry accounting or reconciliation "after launch" — retrofitting a mutable <code>users.balance</code> column once real money is flowing is one of the riskiest migrations in backend engineering. Even on a single 6 GB RAM VPS like <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose running Next.js, Express, PostgreSQL, Redis, and Cloudflare R2), the core 4-table ledger, PostgreSQL <code>idempotency_keys</code>, HMAC webhook verification, and append-only audit log fit comfortably inside existing PostgreSQL with almost zero extra infrastructure cost — while protecting against real operational hazards we already saw on <code>cuongthai.com</code>: Cloudflare's ~100–125 s <code>524</code> timeout (never hold an HTTP request waiting on payment confirmation), the 06/07/2026 container race <code>Exited (137)</code> (why Atomic Phases + fencing matter), the 18/08/2026 7-minute <code>502</code> outage (why gateway webhook retries + Active Status Poller save revenue), and the 10/10/2026 dev-hitting-production-R2 incident (why payment gateways demand startup guards blocking live keys outside <code>NODE_ENV=production</code>). At industry scale, the 2024 Synapse Financial Technologies bankruptcy (Chapter 11 filed 22/04/2024, where the Trustee reported tens of millions of dollars in reconciliation shortfalls with partner banks, alongside the Federal Reserve's Consent Cease and Desist Order for Evolve Bank &amp; Trust effective 11/06/2024 and announced 14/06/2024, and FDIC proposed rule RIN 3064-AG07 approved 17/09/2024) proved that daily reconciliation and sub-ledger recordkeeping are existential, not optional. You will go deeper into gateway specifics and consensus theory when <em><a href="/courses/online-payments">Online Payments</a></em> and <em><a href="/courses/distributed-systems">Distributed Systems</a></em> open in full. Next step: lock in Chapter 8 with <a href="/courses/system-design/learn?lessonSlug=sysd-8-6-quiz">Lesson 8.6 — Chapter 8 Quiz</a>, then move to <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Chapter 9 — Case study: Ticket Booking without Double-Booking</a> (track your progress on the <a href="/roadmap/system-design">System Design Roadmap</a> or <a href="/roadmap/backend">Backend Roadmap</a>).</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Why can't we just store user balances in a <code>FLOAT</code> column and run <code>UPDATE users SET balance = balance - ?</code>?"</strong> — <em>Sample answer:</em> Three bugs proven in our lab: (1) IEEE 754 floats drift (<code>0.1 + 0.2 = 0.30000000000000004</code>) and naive splits drop pennies (<code>100,000 / 3</code> loses <code>1 VND</code>), so money must use positive integers in ISO 4217 minor units + Penny Allocation; (2) mutating one column erases the audit history and opens lost-update, negative-amount, and self-transfer bugs; (3) double-entry ledger entries (<code>SUM(DEBIT) === SUM(CREDIT)</code>) plus an ACID-updated <code>account_balances</code> cache give both full auditability and <code>O(1)</code> reads (<code>0.10 ms</code> vs <code>310.39 ms</code> in our SQLite benchmark). <em>Follow-up "why":</em> "How do you prevent refunding an order twice if entries cannot be updated or deleted?" (Post a balanced Reversal transaction referencing <code>refund_of_tx_id</code> guarded by a partial unique index <code>WHERE reversal_kind = 'FULL'</code> plus a cumulative sum check for partial refunds.) <em>Common mistake:</em> Suggesting <code>SUM()</code> on the fly for every wallet read without a materialized cache, or deleting ledger rows on refund.</li>
  <li><strong>[Junior / 1–2 years] "Our checkout API works fine in staging, why did the database freeze during our flash sale when the payment gateway slowed down to 1.2 seconds?"</strong> — <em>Sample answer:</em> By Little's Law (<code>L = λ × W</code>), holding a PostgreSQL transaction open across a <code>1.2 s</code> external gateway call at <code>45 intent/s</code> demands <code>54</code> concurrent DB connections — instantly exhausting a <code>30</code>-connection pool (<code>180%</code>; and <code>120/40</code> under <code>100 intent/s</code> stress). Closing the DB transaction in ~<code>8 ms</code> before making the HTTP call drops pool usage to <code>0.36</code> connections (<code>0.80</code> under stress). <em>Follow-up "why":</em> "What if a user opens two tabs and both payment attempts succeed at two different gateways?" (Enforce a partial unique index <code>uq_one_succeeded_attempt</code> on <code>payment_attempts(intent_id) WHERE status = 'SUCCEEDED'</code>, catch the unique violation inside a <code>SAVEPOINT</code>, mark the second attempt <code>CAPTURED_DUPLICATE</code>, queue an automated row in <code>refund_requests</code>, and return HTTP <code>200</code> so the gateway stops retrying.) <em>Common mistake:</em> Crediting the wallet on the browser Redirect URL or letting the webhook return HTTP <code>500</code> on a duplicate capture (causing endless webhook retries).</li>
  <li><strong>[Mid / 2–3 years] "Why store 30-day idempotency keys in PostgreSQL instead of Redis, and how do you guarantee a payout is not wired twice if the worker crashes after calling the bank?"</strong> — <em>Sample answer:</em> First, PostgreSQL lets the idempotency lock, ledger reserve (<code>seller_wallet → payout_clearing</code>), and Outbox commit in one ACID transaction with zero eviction risk — plus at <code>250k keys/day × 30 days</code>, PG SSD costs <code>$3.11/mo</code> vs Redis RAM <code>$174.71/mo</code> (<code>56.2×</code> cheaper). Second, Atomic Phases persist <code>LEDGER_RESERVED</code> and a deterministic downstream key <code>payout:&lt;id&gt;</code> before calling the bank; if the worker crashes with <code>Exited (137)</code>, a takeover worker acquires a new fencing <code>lock_token</code>, resends <code>payout:&lt;id&gt;</code> so the bank replays without wiring twice, and any stale GC-paused worker is rejected at Phase 3 (<code>changes === 0</code>). <em>Follow-up "why":</em> "Why do you still need daily 3-way reconciliation if you already have idempotency?" (Idempotency prevents duplicate requests, but cannot detect gateway fee variances, unrecorded chargebacks, silent settlement batch shortfalls, or cross-cutoff bugs — 3-way reconciliation proves books match real cash in the bank.) <em>Common mistake:</em> Partitioning <code>idempotency_keys</code> by date without realizing a composite PK <code>(scope_key, created_at)</code> breaks global uniqueness across months, or auto-deleting <code>MISSING_IN_STATEMENT</code>.</li>
  <li><strong>[Senior / 3+ years] "How do you stop a rogue DBA from editing audit logs, stop Midnight Burst withdrawal bypasses, and handle ML fraud timeouts without losing revenue or money?"</strong> — <em>Sample answer:</em> (1) DB triggers and <code>REVOKE UPDATE/DELETE</code> only stop application bugs; combining a monotonic SHA-256 hash chain (<code>audit_chain_tips</code>) with an hourly external WORM anchor in a separate cloud account catches even a superuser who recalculates the entire chain (<code>EXTERNAL_ANCHOR_MISMATCH</code>), while bounding the unanchored risk window to the anchor cadence. (2) Combine a UTC+7 Calendar Day cap with a Rolling 24h cap enforced atomically via <code>account_limit_locks FOR UPDATE</code> + <code>Reserve → Settle / Release</code> so withdrawing at <code>23:59:50</code> and <code>00:00:15</code> hits <code>ROLLING_24H_LIMIT_EXCEEDED</code>. (3) Enforce a hard ML timeout <code>&lt;= 120 − 42 = 78 ms</code> (this lab uses <code>75 ms</code>; setting <code>100 ms</code> would push p99 to <code>142 ms</code>, breaching the budget) to stay within the <code>120 ms</code> synchronous p99 budget, degrade by money direction (Fail-Open small inbound purchases, Fail-Safe outbound payouts to <code>MANUAL_REVIEW</code> + <code>liability:risk_hold</code>), never downgrade local <code>BLOCK</code> rules, and validate every threshold change in Shadow Mode to avoid destroying hundreds of millions of VND/month in False Positive churn. <em>Follow-up "why":</em> "Why not fail-open on outbound payouts too to keep conversion high?" (An attacker can intentionally trigger ML timeouts during a DDoS and drain hot operating bank accounts in minutes — outbound cash is irreversible.) <em>Common mistake:</em> Using a single strict fraud threshold without a <code>STEP_UP_CHALLENGE</code> middle tier or deploying new fraud rules straight to live without Shadow Mode.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p><strong>Realistic cadence (full lab + Milestone 8 = 2–3 hours; split into 15–20 min sprints closing one gate at a time):</strong> Do Sprint 1 (starter audit + Gate 1) right now in 15–20 minutes, then dedicate separate 15–20 min sprints to Gates 2–4, stress testing, and Milestone 8.</p><ol>
  <li><strong>Sprint 1 (15–20 min) — Expose blind spots &amp; solve Gate 1:</strong> Run <code>node chay/sysd-8-5-lab/01-khung-bat-dau.mjs</code>, inspect all 4 <code>FAIL</code> blocks, copy to a working script, and build Gate 1 (5-year Hot/Cold R2 model, Hot Account sub-account sizing, float/Penny Allocation proof, 4-table immutable SQLite ledger + partial unique full-reversal index + 5 sabotage checks + <code>SUM()</code> vs <code>O(1)</code> benchmark).</li>
  <li><strong>Sprints 2–4 (15–20 min each) — Complete Gates 2, 3 &amp; 4:</strong> Build Gate 2 (Little's Law pool check + 7 HMAC/<code>SAVEPOINT</code>/Poller/Late-Webhook scenarios), Gate 3 (PG vs Redis 30-day model + 6 Atomic Phase/Fencing payout scenarios + 3-way reconciliation &amp; hash-join benchmark), and Gate 4 (PII redaction + hash chain/WORM Attack A &amp; B + Calendar/24h limits + direction-aware fraud scorer &amp; Shadow Mode), then cross-check against <code>node chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li><strong>Stress test (15 min):</strong> Run the full stress command (<code>AVG_TPS=180 PEAK_TPS=2400 ... AVG_PAYOUT_VND=900000 PAYOUT_AMOUNT_VND=900000 ... ML_P99_MS=95 ML_TIMEOUT_MS=75 node chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code>) and confirm all four threshold flips (sub-accounts <code>4 → 16</code>, pool <code>120/40</code> vs <code>0.80/40</code>, exposure <code>2.025B VND/mo</code>, and p99 timeout <code>137ms → 117ms</code> triggering Fail-Open/Fail-Safe + Shadow regression).</li>
  <li><strong>Sprint 5 (Milestone 8):</strong> Adapt the prototype into <code>my-system-design-portfolio/prototypes/08-chapter8-payments-wallets.mjs</code> for your registered topic, capture <code>08-chapter8-payments-wallets.txt</code>, finish <code>docs/08-payments-and-wallets.md</code> + <code>ADR-009</code>, and run <code>git tag milestone-8</code>.</li>
</ol><p><strong>Done when:</strong> <code>01-khung-bat-dau.mjs</code> surfaces all 4 red gates; <code>02-loi-giai-tham-khao.mjs</code> prints <code>[TONG KET] TAT CA 4 CUA LAB 8 (CRAFTPAY) DEU DAT!</code> on both default and stress runs (<code>Drift=0</code> on Gates 1–3, <code>refund_requests=1</code> &amp; <code>manualReview=1</code> on Gate 2, <code>clearing=0</code> &amp; <code>STALE_LOCK_REJECTED</code> + <code>P1=4</code> on Gate 3, <code>EXTERNAL_ANCHOR_MISMATCH</code> &amp; <code>ROLLING_24H_LIMIT_EXCEEDED</code> &amp; preserved <code>BLOCK</code> on Gate 4); and your portfolio repo carries <code>git tag milestone-8</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Double-Entry Ledger &amp; Penny Allocation</span><span class="v">Append-only financial journal where every transaction satisfies <code>SUM(DEBIT) === SUM(CREDIT)</code> in positive integer minor units and distributes division remainders so zero currency ever vanishes.</span></div>
  <div class="kv"><span class="k">Hot Account Sub-Accounts</span><span class="v">Splitting a single high-contention platform fee/revenue account into <code>N</code> buckets (power of 2) to multiply PostgreSQL row-lock throughput beyond <code>1000 / lock_hold_ms</code>.</span></div>
  <div class="kv"><span class="k">PaymentIntent vs PaymentAttempt &amp; SAVEPOINT</span><span class="v">Separating an order from individual gateway tries and catching <code>uq_one_succeeded_attempt</code> inside a <code>SAVEPOINT</code> to queue an automatic refund for double captures without aborting the webhook tx.</span></div>
  <div class="kv"><span class="k">Atomic Phases, Recovery Points &amp; Fencing Token</span><span class="v">Persisting <code>LEDGER_RESERVED</code> and a deterministic downstream key <code>payout:&lt;id&gt;</code> before calling a bank, then gating Phase 3 commits with <code>lock_token</code> so stale workers cannot overwrite takeovers.</span></div>
  <div class="kv"><span class="k">3-Way Reconciliation &amp; 23:55 Cutoff</span><span class="v">Daily cross-check of Internal Ledger ↔ Gateway Settlement ↔ Bank Statement separating T+1 cutoff timing diffs from P1 escalations (T+2 stale, chargebacks, batch deltas, missing statement rows).</span></div>
  <div class="kv"><span class="k">Hash Chain + External WORM Anchor</span><span class="v">Chaining SHA-256 hashes across monotonic <code>chain_seq</code> audit rows and exporting tips to a separate-account Write-Once-Read-Many bucket to detect even superuser history rewrites.</span></div>
  <div class="kv"><span class="k">Dual-Window KYC Limits (Reserve → Settle / Release)</span><span class="v">Enforcing both UTC+7 Calendar Day and Rolling 24h caps atomically inside the payout transaction to prevent TOCTOU races and 23:59/00:00 Midnight Bursts.</span></div>
  <div class="kv"><span class="k">Direction-Aware Degradation &amp; Shadow Mode</span><span class="v">Handling ML fraud timeouts via Fail-Open (small inbound) vs Fail-Safe (outbound payouts into <code>liability:risk_hold</code>), never downgrading local <code>BLOCK</code>, and testing new rules silently before promotion.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Money movement needs four interlocked gates, not one lucky transaction:</strong> A balanced ledger alone still leaks cash if webhooks double-capture, payout workers double-wire on crash, or insiders rewrite audit history.</li>
  <li><strong>Double-entry + integer minor units + sub-accounts lock down Gate 1:</strong> Eliminates float/split drift, blocks all 5 sabotage modes at the DB layer with <code>Drift = 0</code>, scales hot fee rows from <code>4 → 16</code> sub-accounts, and cuts 5-year storage <code>78.9%–88.8%</code> via R2 tiering.</li>
  <li><strong>Closing DB tx before HTTP + Intent/Attempt separation lock down Gate 2:</strong> Drops flash-sale DB pool demand from <code>54–120</code> connections down to <code>0.36–0.80</code>, stops Redirect/HMAC/replay exploits, catches Double Capture via <code>SAVEPOINT</code> into auto-refund, and routes Late Webhooks to <code>MANUAL_REVIEW</code>.</li>
  <li><strong>PostgreSQL Atomic Phases + 3-way reconciliation lock down Gate 3:</strong> Keeps idempotency ACID and <code>56.2×</code> cheaper than Redis RAM, eliminates the naive version's double-payout exposure (<code>540M VND/mo</code> at normal load, <code>2.025B VND/mo</code> under stress) down to <code>0</code> when containers crash with <code>Exited (137)</code> via deterministic <code>payout:&lt;id&gt;</code> + fencing <code>lock_token</code>, and catches all 4 P1 discrepancy classes at millions of rows/s in memory.</li>
  <li><strong>WORM-anchored audit + dual limits + direction-aware fraud lock down Gate 4:</strong> Catches superuser chain rewrites, blocks the <code>00:00:15</code> Midnight Burst, caps p99 under <code>120 ms</code> via a hard <code>75 ms</code> ML timeout (<code>&lt;= 120 − 42 = 78 ms</code>) even when ML slows to <code>95 ms</code>, and catches rule regressions in Shadow Mode before live launch.</li>
  <li><strong>Milestone 8 turns Chapter 8 into portfolio evidence:</strong> Ship <code>docs/08-payments-and-wallets.md</code>, a runnable prototype + <code>.txt</code> output, <code>ADR-009</code>, and <code>git tag milestone-8</code> for your own course project.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Reference production design for Atomic Phases, Recovery Points, ACID idempotency storage, and safe retries over unreliable networks.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Authoritative reference on row-level locks (FOR UPDATE), lock ordering to prevent deadlocks, and concurrency control for ledgers and limits.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library (see: Timeouts, retries, and backoff with jitter)</span><span class="lc-sub">Deep operational guidance by Marc Brooker on bounding external call latency, preventing retry storms, and combining retries with idempotency.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Documentation</span><span class="lc-sub">Official reference for zero-egress object storage used to archive 48–54 months of cold ledger, webhook payload, and audit log partitions.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling Your API with Rate Limiters</span><span class="lc-sub">Production patterns for separating request throttling from financial risk controls, preserving system stability under abusive spikes.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.5 · Lab thực chiến &amp; Mốc dự án cuối khoá 8</span>
<h2>Kiểm toán và giải cứu hệ thanh toán &amp; ví qua 4 cửa xác minh chạy thật</h2>
<p class="lead">Bài lab này hợp nhất trọn vẹn cả 4 bài dạy Chương 8 (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a>, <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a> và <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a>) vào một đợt kiểm toán thực chiến cho nền tảng mẫu hoàn toàn mới — <strong>CraftPay</strong> — chạy thật trên <code>node:sqlite</code>, <code>node:crypto</code> và <code>node:perf_hooks</code>, rồi áp đúng kỷ luật đó vào <strong>Mốc dự án 8</strong> của dự án xuyên suốt bạn đã chọn.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước (bài này không giảng lại phần nền mà lắp ráp thẳng các bất biến tài chính ở mức production): <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1</a> (giao dịch ACID), <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a> (khoá dòng và deadlock), <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-5-4-backend">OS for Developers 5.4</a> (tranh chấp đồng thời trong code backend), <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-12-5-chia-se">12.4</a> (Idempotency-Key cho POST &amp; trạng thái dùng chung), <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6</a> (bên nhận webhook), <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5</a> (Transactional Outbox), <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3</a> (giới hạn tần suất), <a href="/courses/authentication/learn?lessonSlug=auth-11-4-nhat-ky-kiem-toan">Authentication 11.4</a> &amp; <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-4-toan-ven-quyen">Logs A–Z 16.4</a> (nhật ký kiểm toán &amp; tính toàn vẹn) và <a href="/courses/object-storage/learn?lessonSlug=os-2-1-egress">Object Storage 2.1</a> (Cloudflare R2 miễn phí băng thông ra). Ở lab này, bạn tự tay kiểm toán và bơm tải trọn đường ống dịch chuyển tiền thật có con số, ràng buộc và đánh đổi rõ ràng.</p></div>

<h3>1. Bối cảnh thực tế &amp; Đề bài Lab 8: Giải cứu 4 điểm mù tài chính của CraftPay trước đợt Flash Sale Tựu Trường</h3>
<p><strong>CraftPay (<code>craftpay.vn</code>)</strong> là nền tảng ví điện tử và thanh toán ký quỹ cho chợ thiết bị tự chế, linh kiện điện tử và sản phẩm thủ công Việt Nam: người mua nạp ví và thanh toán đơn qua VNPay hoặc Stripe, sàn tách mỗi đơn thành tiền trả người bán, phí nền tảng và thuế VAT 10%, còn người bán rút tiền về tài khoản ngân hàng mỗi ngày. Hãy hình dung hệ thống thanh toán production như <strong>kho bạc kiêm tầng thu ngân của một siêu thị lớn có 4 cửa kiểm soát liên hoàn</strong> — mỗi đồng tiền đi từ thẻ khách mua tới tài khoản ngân hàng người bán đều phải qua đủ 4 cửa, lọt một cửa là mất tiền thật.</p>

<p>Trước khi xem số liệu, hãy theo dõi <strong>hành trình một dòng tiền đi qua đủ 4 cửa</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1 · Ghi sổ</span><span class="lz-t">Sổ cái bút toán kép</span><span class="lz-d">Khách Minh nạp <code>1.000.000 VND</code> rồi mua đơn <code>550.000 VND</code>. Sổ cái ghi bút toán cân bằng tách về người bán, phí sàn và VAT — không ghi đè số dư, không để rơi đồng lẻ.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2 · Thu tiền</span><span class="lz-t">Máy trạng thái đa cổng</span><span class="lz-d">Minh thanh toán qua VNPay/Stripe. Backend tách đơn hàng khỏi từng lần quẹt, đóng giao dịch DB trước khi gọi cổng và chỉ cộng ví khi nhận webhook đã xác thực chữ ký.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3 · Chi &amp; Khớp sổ</span><span class="lz-t">Idempotency &amp; Đối soát</span><span class="lz-d">Người bán rút <code>600.000 VND</code> về ngân hàng. Tiền được tạm giữ trước khi gọi ngân hàng để sập máy chủ giữa chừng cũng không chi hai lần, rồi 06:00 sáng đối chiếu 3 sổ.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4 · Canh gác</span><span class="lz-t">Kiểm toán, Hạn mức &amp; Gian lận</span><span class="lz-d">Mọi thao tác vào nhật ký chống sửa lén, lệnh rút qua hạn mức hai cửa sổ và trạm chấm điểm rủi ro phải trả kết quả trong ngân sách p99 <code>120 ms</code>.</span></div>
</div>

<p>Dưới đây là 4 cửa kiểm toán của CraftPay trước giờ mở Flash Sale, tách gọn theo khuôn <strong>Bài toán → Cơ chế → Con số FAIL ở khung khởi đầu</strong> (mọi tham số đầu vào đều cho phép ghi đè qua biến môi trường để bạn chạy căng tải):</p>

<h4>Cửa 1 · Sổ cái bút toán kép &amp; Tài khoản nóng (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>)</h4>
<ul>
  <li><strong>Bài toán:</strong> Lưu số dư bằng số thực và ghi đè trực tiếp một cột sẽ bị trôi thập phân (<code>0.1 + 0.2</code>), mất <code>1 VND</code> khi chia 3 và xoá sạch lịch sử kiểm toán. Vào đỉnh flash sale <code>900 tx/s</code>, <code>60%</code> giao dịch dồn vào đúng một dòng tài khoản phí sàn làm tắc khoá dòng, còn lưu nóng 5 năm trên SSD tốn chi phí lớn.</li>
  <li><strong>Cơ chế:</strong> Dùng số nguyên dương ở đơn vị tiền nhỏ nhất kèm chia đồng lẻ không hao hụt, ghi sổ cái chỉ ghi thêm đi cùng bảng đệm đọc nhanh <code>O(1)</code>, chặn hoàn tiền toàn phần hai lần ngay tầng CSDL, chia tài khoản phí nóng ra nhiều ngăn song song và đẩy dữ liệu cũ sang kho lạnh miễn phí băng thông ra.</li>
  <li><strong>Con số FAIL ở khung khởi đầu:</strong> Tài khoản phí nóng gánh <code>540 tx/s</code> vượt trần khoá 1 dòng <code>333,3 tx/s</code> (quá tải <code>162%</code> khi giữ khoá <code>3,0 ms</code>); lưu nóng 5 năm (<code>60 tx/s</code> TB) ngốn <code>12.751,4 GiB</code> với chi phí <code>$3.187,84/tháng</code>.</li>
</ul>

<h4>Cửa 2 · Máy trạng thái thanh toán &amp; Đa cổng (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>)</h4>
<ul>
  <li><strong>Bài toán:</strong> Giữ giao dịch DB mở trong lúc chờ cổng thanh toán trả lời mất <code>1,2 giây</code> sẽ rút cạn pool kết nối lúc flash sale. Cộng tiền ngay khi trình duyệt quay về trang cảm ơn làm mất tiền nếu khách đóng tab, còn mở 2 tab quẹt trùng hay webhook đến trễ dễ gây cộng tiền hai lần hoặc nuốt mất tiền khách đã trả.</li>
  <li><strong>Cơ chế:</strong> Đóng giao dịch DB trong ~<code>8 ms</code> trước khi gọi HTTP cổng; tách đơn thanh toán khỏi từng lần quẹt; chỉ cộng ví khi nhận webhook đã xác thực chữ ký (hoặc bộ dò trạng thái chủ động), tự động tạo lệnh hoàn nếu thu trùng hai lần và đưa webhook trễ sau khi đơn hết hạn vào hàng đợi duyệt tay.</li>
  <li><strong>Con số FAIL ở khung khởi đầu:</strong> Ở đỉnh <code>45 intent/s</code> với cổng chậm <code>1.200 ms</code>, giữ giao dịch DB đòi <code>54,0</code> kết nối trên pool chỉ có <code>30</code> (quá tải <code>180%</code> theo Định luật Little); 5 năm với <code>180.000</code> đơn/ngày phình lên <code>1.277,6 GiB</code> (<code>$319,40/tháng</code>).</li>
</ul>

<h4>Cửa 3 · Idempotency đầu-cuối &amp; Đối soát 3 chiều (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>)</h4>
<ul>
  <li><strong>Bài toán:</strong> Lưu 30 ngày khoá chống gửi trùng trên Redis RAM vừa đắt, vừa có rủi ro bị đuổi khỏi bộ nhớ và không chung giao dịch ACID với sổ cái. Nếu container sập đúng sau khi ngân hàng đã chuyển tiền trả người bán, lần thử lại sẽ chi thêm lần nữa; thiếu đối soát mỗi sáng thì lệch phí hay giao dịch đòi hoàn tiền sẽ nằm im không ai biết.</li>
  <li><strong>Cơ chế:</strong> Đặt khoá chống trùng ngay trong PostgreSQL chung với sổ cái; chia lệnh chi tiền thành các pha nguyên tử tạm giữ tiền và lưu mã gửi ngân hàng cố định trước khi gọi ra ngoài (kèm mã rào chặn worker cũ ghi đè); sáng hôm sau chạy đối soát tự động 3 nguồn (Sổ cái nội bộ ↔ Bảng kê Cổng ↔ Sao kê Ngân hàng) theo mốc giờ chốt cuối ngày.</li>
  <li><strong>Con số FAIL ở khung khởi đầu:</strong> <code>250.000</code> khoá/ngày × 30 ngày tốn <code>$174,71/tháng</code> trên Redis RAM so với <code>$3,11/tháng</code> trên PostgreSQL SSD (đắt gấp <code>56,2×</code>); <code>12.000</code> lệnh chi trả/ngày (TB <code>600.000 VND</code>, tỉ lệ sập thử lại <code>0,25%</code>) phơi nhiễm chi trùng <code>18.000.000 VND/ngày</code> (<code>540.000.000 VND/tháng</code>).</li>
</ul>

<h4>Cửa 4 · Kiểm toán bất biến, Hạn mức kép &amp; Chống gian lận (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Bài 8.4</a>)</h4>
<ul>
  <li><strong>Bài toán:</strong> Bảng kiểm toán thường dễ lộ số thẻ/CVV và có thể bị nội gián quyền DBA âm thầm sửa xoá. Hạn mức chỉ đếm theo ngày lịch dễ bị rút gấp đôi qua mốc nửa đêm (<code>23:59:50</code> và <code>00:00:05</code>) hoặc dính lỗi tranh chấp kiểm-rồi-ghi. Mô hình gian lận không đặt thời gian chờ tối đa kéo vỡ ngân sách độ trễ, còn đặt ngưỡng chặn quá gắt lại đuổi nhầm khách thật.</li>
  <li><strong>Cơ chế:</strong> Che sạch dữ liệu thẻ, nối các dòng kiểm toán thành chuỗi băm mã hoá và gửi mốc sao lưu niêm phong ra kho ngoài công ty; ép đồng thời hạn mức ngày lịch và hạn mức 24 giờ trượt theo kiểu giữ chỗ rồi mới trừ; đặt giới hạn chờ cứng cho mô hình ML, suy giảm theo chiều dòng tiền (cho qua đơn mua nhỏ, tạm giữ lệnh chi tiền ra) và luôn thử luật mới âm thầm trước khi bật thật.</li>
  <li><strong>Con số FAIL ở khung khởi đầu:</strong> <code>900.000</code> sự kiện kiểm toán/ngày trong 5 năm chiếm <code>1.778,3 GiB</code> (<code>$444,57/tháng</code>); lách nửa đêm rút được <code>10.000.000 VND</code> (gấp đôi trần ngày trong 15 giây); ML không giới hạn chờ đẩy p99 lên <code>282 ms</code> (vượt ngân sách <code>120 ms</code>); ngưỡng chặn gắt <code>&gt;= 45</code> đốt <code>704.088.000 VND/tháng</code> vì chặn nhầm khách thật cộng gian lận lọt lưới.</li>
</ul>

<p><strong>Bảng tra tên ràng buộc, tên cột &amp; thuật ngữ chuyên sâu → bài gốc Chương 8:</strong> Mọi tên bảng, chỉ mục, cột và thuật ngữ kỹ thuật dùng trong phần Gợi ý và Lời giải đều được gom gọn ở đây để bạn tra nhanh:</p>
<table>
  <thead>
    <tr><th>Tên ràng buộc / Thuật ngữ</th><th>Bài gốc</th><th>Giải nghĩa 1 dòng dễ hiểu</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Penny Allocation &amp; <code>uq_ledger_tx_full_reversal</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a></td><td>Chia đều phần dư để không mất 1 VND khi chia đơn, và dùng partial unique index chặn hoàn tiền <code>FULL</code> hai lần ngay tầng CSDL.</td></tr>
    <tr><td><strong>Hot Account sub-accounts &amp; <code>account_balances</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a></td><td>Tách tài khoản phí nóng thành <code>N</code> ngăn để nhân thông lượng khoá dòng, kết hợp bảng đệm cập nhật chung ACID để đọc số dư <code>O(1)</code>.</td></tr>
    <tr><td><strong><code>payment_intents</code> vs <code>payment_attempts</code> &amp; <code>webhook_inbox</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a></td><td>Tách đơn hàng khỏi từng lần gọi cổng và khử trùng webhook (đi cùng chữ ký HMAC <code>timingSafeEqual</code> và bộ dò <code>ACTIVE_POLLER</code>).</td></tr>
    <tr><td><strong><code>SAVEPOINT</code> &amp; <code>uq_one_succeeded_attempt</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a></td><td>Bắt lỗi thu tiền lần thứ 2 mà không huỷ giao dịch webhook, đánh dấu <code>CAPTURED_DUPLICATE</code> và chèn lệnh tự hoàn vào <code>refund_requests</code>.</td></tr>
    <tr><td><strong>Pha nguyên tử &amp; <code>liability:payout_clearing</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a></td><td>Chuyển tiền rút sang tài khoản trung gian và chốt <code>LEDGER_RESERVED</code> kèm khoá gửi ngân hàng cố định <code>payout:&lt;id&gt;</code> trước khi gọi ra ngoài.</td></tr>
    <tr><td><strong>Fencing <code>lock_token</code> &amp; <code>MISSING_IN_STATEMENT</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a></td><td>Chặn worker cũ bị dừng GC ghi đè lượt tiếp quản mới, và đẩy dòng thiếu trên sao kê cổng lên cảnh báo P1 (cấm tự xoá) sau mốc giờ chốt <code>23:55</code>.</td></tr>
    <tr><td><strong>Chuỗi băm (<code>audit_chain_tips</code>, <code>chain_seq</code>) &amp; Mốc neo WORM</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a></td><td>Nối mã băm SHA-256 theo số thứ tự tăng dần và xuất đầu chuỗi sang kho Ghi-một-lần (WORM) ở tài khoản tách biệt để vạch trần cả superuser sửa lén.</td></tr>
    <tr><td><strong>TOCTOU, <code>Reserve → Settle / Release</code> &amp; Shadow Mode</strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a></td><td>Triệt tiêu lỗi tranh chấp kiểm-rồi-ghi (Time-of-Check to Time-of-Use) bằng giữ chỗ nguyên tử, và chạy thử luật gian lận mới âm thầm không chặn khách thật.</td></tr>
    <tr><td><strong><code>DEFERRABLE INITIALLY DEFERRED</code> &amp; <code>SELECT ... FOR UPDATE</code></strong></td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a> · <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a></td><td>Tính năng kiểm cân bằng lúc <code>COMMIT</code> và khoá dòng đa kết nối đặc thù của PostgreSQL mà bản demo SQLite 1 kết nối mô phỏng tuần tự về logic.</td></tr>
  </tbody>
</table>

<p><strong>Bốn đầu việc bắt buộc đánh số của Lab 8:</strong></p>
<ol>
  <li><strong>Cửa 1 (Sổ cái bút toán kép &amp; Tài khoản nóng):</strong> Thay số thực và ghi đè số dư bằng số nguyên dương, chia đồng lẻ và sổ cái 4 bảng bất biến trên SQLite (đơn nhiều chân + hoàn một phần/toàn phần); chứng minh chặn đủ 5 ca phá hoại với <code>Drift = 0</code>, đo <code>SUM()</code> vs bảng đệm <code>O(1)</code> và tính số tài khoản con + phân tầng R2.</li>
  <li><strong>Cửa 2 (Máy trạng thái thanh toán &amp; Đa cổng):</strong> Chứng minh cạn pool DB theo Định luật Little so với đóng giao dịch trong <code>8 ms</code>, dựng máy trạng thái đa cổng nối thẳng sổ cái Cửa 1 và vượt đủ 7 cuộc đua thật (thứ tự Webhook/Redirect, phòng thủ chữ ký/số tiền/replay, thu trùng → tự hoàn, 2 tab song song, bộ dò cứu timeout và gọi huỷ Stripe min-30m + duyệt webhook trễ).</li>
  <li><strong>Cửa 3 (Idempotency đầu-cuối &amp; Đối soát 3 chiều):</strong> So sánh lưu khoá 30 ngày trên PostgreSQL vs Redis, đối chiếu bản chi tiền chết container gây chi trùng với Pha nguyên tử có khoá ngân hàng cố định, thẻ rào chặn worker cũ và Outbox, rồi chạy đối soát 3 chiều kèm benchmark <code>50.000</code> dòng.</li>
  <li><strong>Cửa 4 (Kiểm toán bất biến, Hạn mức kép &amp; Chống gian lận):</strong> Che thông tin thẻ, chứng minh chuỗi băm + mốc neo WORM bắt cả sửa 1 dòng lẫn superuser tính lại cả chuỗi, ép hạn mức Ngày UTC+7 + Trượt 24 giờ chặn bùng nổ nửa đêm <code>00:00:15</code>, và chạy trạm chống gian lận 4 bậc suy giảm theo chiều dòng tiền, kiểm hồi quy Shadow Mode và đo độ trễ cục bộ.</li>
</ol>

<h3>2. Mã khởi đầu (chạy thật) — xem cả 4 điểm mù Chương 8 lộ diện bằng số liệu</h3>
<p>Trước khi sửa bất kỳ dòng nào, hãy chạy kịch bản kiểm toán khởi đầu <code>chay/sysd-8-5-lab/01-khung-bat-dau.mjs</code> trên Node 22+ để thấy đủ 4 cửa của CraftPay đang đỏ rực với con số cụ thể:</p>

<pre><code class="language-javascript">// chay/sysd-8-5-lab/01-khung-bat-dau.mjs (trich doan — file day du o chay/sysd-8-5-lab/)
// Chay bang: node chay/sysd-8-5-lab/01-khung-bat-dau.mjs
const cfg = {
  // Cua 1 — So cai but toan kep (8.1)
  years: Number(process.env.YEARS ?? 5),
  avgTps: Number(process.env.AVG_TPS ?? 60),
  peakTps: Number(process.env.PEAK_TPS ?? 900),
  hotSharePct: Number(process.env.HOT_SHARE_PCT ?? 60),
  hotLockHoldMs: Number(process.env.HOT_LOCK_HOLD_MS ?? 3.0),
  // Cua 2 — May trang thai &amp; cong thanh toan (8.2)
  dailyIntents: Number(process.env.DAILY_INTENTS ?? 180_000),
  peakIntentsPerSec: Number(process.env.PEAK_INTENTS_PER_SEC ?? 45),
  dbPoolMax: Number(process.env.DB_POOL_MAX ?? 30),
  gatewayHttpMs: Number(process.env.GATEWAY_HTTP_MS ?? 1200),
  // Cua 3 — Idempotency dau-cuoi &amp; doi soat 3 chieu (8.3)
  dailyIdempKeys: Number(process.env.DAILY_IDEMP_KEYS ?? 250_000),
  dailyPayouts: Number(process.env.DAILY_PAYOUTS ?? 12_000),
  avgPayoutVnd: Number(process.env.AVG_PAYOUT_VND ?? 600_000),
  payoutCrashRetryPct: Number(process.env.PAYOUT_CRASH_RETRY_PCT ?? 0.25),
  // Cua 4 — Kiem toan, han muc kep &amp; chong gian lan (8.4)
  dailyAuditEvents: Number(process.env.DAILY_AUDIT_EVENTS ?? 900_000),
  dailyCapVnd: Number(process.env.DAILY_CAP_VND ?? 5_000_000),
  mlNoTimeoutP99Ms: Number(process.env.ML_NO_TIMEOUT_P99_MS ?? 240),
  p99BudgetMs: Number(process.env.P99_BUDGET_MS ?? 120),
};
// Ca 4 cua kiem toan tra ve status: 'FAIL' kem so lieu nut that, chi phi va phoi nhiem rui ro.</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — kịch bản tính toán tất định này cho kết quả giống hệt trên máy bạn):</p>
<div class="out">{
  "system": "CraftPay (craftpay.vn) — Kiem toan truoc Flash Sale Tuu Truong",
  "gates": [
    {
      "gate": "CUA_1_DOUBLE_ENTRY_LEDGER",
      "status": "FAIL",
      "metrics": {
        "balanceModel": "MUTABLE_UPDATE_BALANCE_WITH_FLOAT",
        "ledger5yGiB": 12751.4,
        "allHotPgUsdPerMo": 3187.84,
        "hotAccountPeakTps": 540,
        "singleRowLockCeilingTps": 333.3,
        "hotAccountUtilPct": 162,
        "reversalProtection": "DELETE_ROW_OR_UNCHECKED_REFUND"
      },
      "blindSpots": [
        "Dung FLOAT va UPDATE balance truc tiep gay troi 0.1+0.2, mat 1 VND khi chia 3, lost update, self-transfer va mat dau vet kiem toan",
        "Tai khoan phi san nong revenue:platform_fee nhan 540 tx/s &gt; tran khoa dong 333.3 tx/s (162%) khi giu khoa 3.0 ms",
        "Luu nong 100% 5 nam tren PG SSD ton $3187.84/thang thay vi phan tang 12 thang nong + 48 thang lanh R2"
      ]
    },
    {
      "gate": "CUA_2_PAYMENT_STATE_MACHINE",
      "status": "FAIL",
      "metrics": {
        "txDesign": "HOLD_DB_TX_DURING_GATEWAY_HTTP",
        "poolNeededAtPeak": 54,
        "dbPoolMax": 30,
        "poolUtilPct": 180,
        "creditTrigger": "BROWSER_REDIRECT_WITHOUT_HMAC",
        "doubleCaptureGuard": "NONE",
        "payment5yGiB": 1277.6,
        "allHotPgUsdPerMo": 319.4
      },
      "blindSpots": [
        "Giu DB transaction trong luc goi cong thanh toan 1200 ms lam can sach pool 30 ket noi (can 54 ket noi = 180% theo Dinh luat Little)",
        "Cong tien o Redirect hoac khong xac thuc HMAC + webhook_inbox gay mat tien khi khach dong tab, cong trung khi webhook retry, va thieu uq_one_succeeded_attempt chong Double Capture",
        "Chua tach Intent vs Attempt, chua xu ly Stripe min-30m expire/cancel va late webhook sau EXPIRED bi nuot mat thay vi chuyen MANUAL_REVIEW"
      ]
    },
    {
      "gate": "CUA_3_END_TO_END_IDEMPOTENCY_RECON",
      "status": "FAIL",
      "metrics": {
        "idempStore": "REDIS_RAM_ONLY_NO_ACID",
        "idemp30dRedisGiB": 11.65,
        "idemp30dRedisUsdPerMo": 174.71,
        "idemp30dPgUsdPerMo": 3.11,
        "redisOverPgCostRatio": 56.2,
        "naiveDoublePayoutDailyVnd": 18000000,
        "naiveDoublePayoutMonthlyVnd": 540000000,
        "reconciliationMode": "MANUAL_SPREADSHEET_NO_3WAY"
      },
      "blindSpots": [
        "Luu 30 ngay idempotency_keys tren Redis RAM khong chung ACID voi so cai, nguy co eviction va dat hon PG SSD 56.2x",
        "Middleware HTTP ngay tho khong co Pha nguyen tu (LEDGER_RESERVED + payout_clearing + fencing lock_token) phoi nhiem chi trung 540,000,000 VND/thang khi container chet Exited (137)",
        "Khong doi soat 3 chieu hang ngay (Ledger &lt;-&gt; Gateway &lt;-&gt; Bank) va khong co quy tac gio chot 23:55 / leo thang T+2 P1 / cam tu xoa MISSING_IN_STATEMENT"
      ]
    },
    {
      "gate": "CUA_4_AUDIT_LIMITS_FRAUD",
      "status": "FAIL",
      "metrics": {
        "auditImmutability": "PLAIN_TABLE_WITH_RAW_CVV_AND_PAN",
        "audit5yGiB": 1778.3,
        "auditAllHotUsdPerMo": 444.57,
        "limitWindow": "CALENDAR_DAY_ONLY_TOCTOU",
        "midnightBurstPossibleVnd": 10000000,
        "syncP99NoTimeoutMs": 282,
        "p99BudgetMs": 120,
        "strictThresholdTotalLossVndMo": 704088000,
        "shadowModeEnabled": false
      },
      "blindSpots": [
        "Bang audit_logs de lo CVV/PAN, cho UPDATE/DELETE, khong co chuoi bam SHA-256 + moc neo WORM ngoai de bat superuser sua len",
        "Han muc chi theo ngay lich va kiem-roi-ghi bi TOCTOU + bung no nua dem 23:59:50/00:00:05 rut 2x han muc (10,000,000 VND trong 15s)",
        "ML scorer khong timeout day p99 len 282 ms (&gt; 120 ms), nguong gat &gt;=45 mat 704,088,000 VND/thang vi chan nham khach that, va khong co Shadow Mode"
      ]
    }
  ]
}</div>

<div class="callout warn"><p><strong>Tách rõ giả định đầu vào và số đo chạy thật:</strong> Mọi đơn giá và tỉ lệ mô hình hoá trong bài lab — gồm <code>$0,25/GiB-tháng</code> Managed PostgreSQL SSD (tính kèm replica &amp; backup), <code>$0,015/GiB-tháng</code> Cloudflare R2 (<code>$0</code> egress), <code>$15/GiB-tháng</code> Managed Redis RAM, kích thước dòng/index, tỉ lệ sập/thử lại chi trả <code>0,25%</code> và các đường cong mô hình gian lận minh hoạ (ngưỡng gắt <code>recall=92%/FPR=1,5%</code> so với cân bằng <code>recall=86%/FPR=0,12%/challenge=1,2%/drop=18%</code>, hệ số rời bỏ <code>2×</code>) — đều là giả định back-of-the-envelope công khai để bạn tự đổi qua biến môi trường (KHÔNG phải benchmark chuẩn ngành). Trong khi đó, các ràng buộc SQLite, trigger, bắt lỗi qua <code>SAVEPOINT</code>, xác thực HMAC <code>timingSafeEqual</code>, fencing <code>changes === 1</code>, bắt giả mạo chuỗi băm/WORM, chặn hạn mức kép và benchmark trong tiến trình đều là <strong>số đo chạy thật</strong> trên Node v26.8.1.</p></div>

<h3>3. Gợi ý theo 3 bậc (bí mới mở bậc tiếp theo)</h3>
<p>Hãy sao chép <code>01-khung-bat-dau.mjs</code> sang một tệp làm việc riêng và gỡ từng cửa một. Chỉ đọc Bậc 1 trước; khi thật sự kẹt mới mở Bậc 2 rồi Bậc 3.</p>

<div class="callout ok">
  <p><strong>Bậc 1 — Hướng tư duy (cơ chế nào chữa từng điểm gãy):</strong></p>
  <ul>
    <li><strong>Cửa 1:</strong> Tuyệt đối không lưu tiền bằng <code>FLOAT</code> và không <code>UPDATE</code> bút toán lịch sử. Phân 5 nhóm tài khoản (<code>ASSET</code>/<code>EXPENSE</code> tăng ở bên <code>DEBIT</code>; <code>LIABILITY</code>/<code>EQUITY</code>/<code>REVENUE</code> tăng ở bên <code>CREDIT</code>), chèn các dòng cân bằng vào <code>ledger_entries</code> chỉ ghi thêm, cập nhật bảng đệm <code>account_balances</code> trong cùng giao dịch ACID để đọc <code>O(1)</code>, khoá hoàn toàn phần bằng partial unique index, và tách tài khoản phí nóng thành <code>N</code> sub-accounts (luỹ thừa của 2).</li>
    <li><strong>Cửa 2:</strong> Đóng giao dịch DB trước khi gọi bất kỳ HTTP API nào sang cổng thanh toán. Tách <code>payment_intents</code> (đơn hàng) khỏi <code>payment_attempts</code> (từng lần quẹt). Xem Redirect trình duyệt là tín hiệu giao diện chỉ đọc; chỉ cộng sổ cái bên trong giao dịch của Webhook đã xác thực chữ ký hoặc Active Status Poller, khử trùng qua <code>webhook_inbox</code> và khoá thu trùng bằng <code>uq_one_succeeded_attempt</code>.</li>
    <li><strong>Cửa 3:</strong> Đặt <code>idempotency_keys</code> ngay trong PostgreSQL chung với sổ cái (ACID + không eviction + rẻ hơn Redis RAM <code>56,2×</code>). Tách lệnh chi tiền ra 3 pha: Pha 1 tạm giữ tiền vào <code>liability:payout_clearing</code> và chốt <code>LEDGER_RESERVED</code>; Pha 2 gọi ngân hàng ngoài DB tx kèm khoá xác định <code>payout:&lt;id&gt;</code>; Pha 3 kiểm thẻ rào <code>lock_token</code> trước khi quyết toán hoặc đảo bút toán + ghi Outbox. Sáng hôm sau đối soát 3 chiều theo quy tắc mốc giờ chốt <code>23:55</code>.</li>
    <li><strong>Cửa 4:</strong> Xếp 4 lớp phòng thủ kiểm toán (che PII → trigger chỉ ghi thêm + tách role → chuỗi băm SHA-256 có <code>chain_seq</code> đơn điệu → mốc neo WORM gửi tài khoản đám mây tách biệt). Ép hạn mức KYC bằng CẢ Ngày lịch (UTC+7) LẪN Cửa sổ trượt 24 giờ qua <code>Reserve → Settle / Release</code>. Đặt timeout cứng cho ML chống gian lận, suy giảm theo chiều dòng tiền, và chạy mọi luật mới ở Shadow Mode trước khi bật thật.</li>
  </ul>
</div>

<div class="callout warn">
  <p><strong>Bậc 2 — Những cái bẫy cụ thể phải né khi viết mã:</strong></p>
  <ul>
    <li><strong>Bẫy Cửa 1:</strong> Chèn dòng tiêu đề <code>ledger_transactions</code> <em>trước</em> bước kiểm tra tổng hoàn tiền ở tầng app để partial unique index <code>uq_ledger_tx_full_reversal</code> của SQLite/PostgreSQL trực tiếp chặn hoàn toàn phần 2 lần ngay tại tầng CSDL — đồng thời sắp xếp <code>account_id</code> theo thứ tự từ điển trước khi khoá/cập nhật số dư để tránh deadlock AB-BA trên PostgreSQL.</li>
    <li><strong>Bẫy Cửa 2:</strong> Không được bịa trường timestamp giả lập cho chống replay của VNPay — VNPay chống replay qua <code>webhook_inbox(provider, vnp_TransactionNo)</code> + máy trạng thái + đối chiếu số tiền, trong khi Stripe kết hợp cửa sổ thời gian <code>t=</code> (<code>300 s</code>) với khử trùng. Nhớ rằng Stripe Checkout Session bắt buộc hạn tối thiểu 30 phút (<code>1800 s</code>), nên Sweeper phải chủ động gọi <code>checkout.sessions.expire</code> trước khi chốt Intent 15 phút sang <code>EXPIRED</code>. Và phải bọc lệnh chốt <code>SUCCEEDED</code> trong <code>SAVEPOINT</code> để khi dính <code>uq_one_succeeded_attempt</code> thì giao dịch không bị huỷ sạch trước khi kịp ghi <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code> và trả HTTP 200.</li>
    <li><strong>Bẫy Cửa 3:</strong> Không truyền thẳng <code>Idempotency-Key</code> của client ra ngân hàng đối tác (client có thể thử lại sau 24 giờ hoặc đụng khoá xuyên môi trường) — luôn tự sinh khoá hạ nguồn xác định <code>payout:&lt;payout_id&gt;</code> đã lưu ở Pha 1. Ở Pha 3, luôn gài điều kiện <code>WHERE scope_key = ? AND lock_token = ?</code> và kiểm <code>changes === 1</code> (<code>rowCount === 1</code> ở <code>pg</code>) để worker bị GC pause không ghi đè lên lượt tiếp quản mới. Tuyệt đối không tự động xoá <code>MISSING_IN_STATEMENT</code> lúc đối soát!</li>
    <li><strong>Bẫy Cửa 4:</strong> Trigger <em>không</em> chặn được superuser chạy <code>DROP TRIGGER</code>/<code>DISABLE TRIGGER</code> rồi tính lại chuỗi băm #3→#5 — chỉ so sánh với mốc neo WORM ngoài mới vạch trần được Tấn công B. Ở câu SQL hạn mức PostgreSQL, tuyệt đối không viết <code>INSERT ... (0, $3) ON CONFLICT DO UPDATE ... WHERE</code> (nhánh <code>INSERT</code> đầu tiên bỏ qua mệnh đề <code>WHERE</code>!) mà phải dùng <code>INSERT ... (0, 0) ON CONFLICT DO NOTHING</code> rồi mới <code>UPDATE ... WHERE</code> có điều kiện sau khi khoá dòng cha <code>account_limit_locks</code>. Và không bao giờ hạ cấp lệnh <code>BLOCK</code> cục bộ (denylist/smurfing) khi ML timeout.</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Bậc 3 — Cấu trúc dữ liệu và bất biến kiểm chứng gần lời giải:</strong></p>
  <ul>
    <li><strong>Cửa 1:</strong> Tạo 4 bảng SQLite có <code>CHECK(amount_minor &gt; 0)</code>, trigger <code>BEFORE UPDATE</code>/<code>BEFORE DELETE</code> báo <code>LEDGER_IMMUTABLE_*</code> và <code>CREATE UNIQUE INDEX uq_ledger_tx_full_reversal ON ledger_transactions(refund_of_tx_id) WHERE reversal_kind = 'FULL'</code>. Chạy nạp <code>1.000.000</code>, mua 3 chân <code>550.000</code> (<code>475k + 25k + 50k</code>), hoàn một phần <code>110.000</code>, mua đơn #2 <code>220.000</code> + hoàn toàn phần, kiểm cả 5 ca phá hoại bị chặn và xác minh <code>Trial=2,100,000=2,100,000</code>, <code>Eq=1,000,000=1,000,000</code>, <code>Drift=0</code>.</li>
    <li><strong>Cửa 2:</strong> Thêm <code>payment_intents</code>, <code>payment_attempts</code> (<code>uq_one_succeeded_attempt</code>), <code>webhook_inbox</code>, <code>payment_state_events</code>, <code>refund_requests</code> trên cùng DB SQLite. Xác minh chia <code>rawAmount / 100</code> cho VNPay, cửa sổ <code>t=</code> <code>300 s</code> cho Stripe, <code>SAVEPOINT sp_capture</code> ghi <code>1</code> dòng <code>refund_requests</code>, giữ <code>PENDING</code> khi 2 tab song song, <code>ACTIVE_POLLER</code> cứu <code>UNKNOWN_TIMEOUT</code> và Sweeper gọi huỷ Stripe trước khi đẩy Late Webhook vào <code>MANUAL_REVIEW</code>.</li>
    <li><strong>Cửa 3:</strong> Thêm <code>idempotency_keys</code> (không phân vùng, <code>PRIMARY KEY(scope_key)</code>), <code>payouts</code>, <code>outbox_events</code>. Chạy 6 ca chi tiền (bình thường, lệch payload <code>422</code>, đang chạy <code>409</code>, chết sau Pha 1, chết sau ngân hàng + Worker B replay + Worker A cũ <code>STALE_LOCK_REJECTED</code>, ngân hàng từ chối vĩnh viễn → <code>REVERSED</code>), xác minh <code>clearing=0</code> &amp; <code>Drift=0</code>; rồi chạy đối soát 3 chiều ra <code>P1=4</code> (<code>STALE_UNSETTLED_T2</code>, <code>MISSING_IN_STATEMENT</code>, <code>UNRECORDED_CHARGEBACK</code>, <code>BANK_SETTLEMENT_DELTA</code>) + benchmark <code>50.000</code> dòng.</li>
    <li><strong>Cửa 4:</strong> Dựng <code>audit_chain_tips</code> + <code>audit_logs</code>, chứng minh che PII + Tấn công A (<code>BROKEN@3</code>) + Tấn công B (<code>in:true, worm:false</code>); dựng <code>daily_limits</code> + <code>limit_reservations</code> chứng minh <code>Reserve → Fail → Release → Retry</code> + <code>DAILY_LIMIT_EXCEEDED</code> + <code>ROLLING_24H_LIMIT_EXCEEDED</code> lúc <code>00:00:15</code>; chạy 8 ca gian lận chứng minh Fail-Open vào (<code>f4=ALLOW</code>), Fail-Safe ra (<code>f5=MANUAL_REVIEW</code> với <code>liability:risk_hold</code>), giữ nguyên <code>BLOCK</code> cục bộ (<code>f7=BLOCK</code>), bắt hồi quy Shadow Mode và đo benchmark <code>10.000</code> GD.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ngộ nhận "demo SQLite 1 kết nối đã chứng minh xong tranh chấp đa phiên PostgreSQL" hoặc "có mốc neo WORM là đóng kín hoàn toàn cửa sổ rủi ro về 0".</strong> Đây là hai ranh giới trung thực rất hay bị reviewer hỏi vặn. Thứ nhất, <code>node:sqlite</code> chạy tuần tự trong một tiến trình duy nhất — nó kiểm chứng chính xác ràng buộc bảng, trigger, logic <code>SAVEPOINT</code>, câu SQL fencing và bất biến kế toán, nhưng <em>không</em> mô phỏng tranh chấp khoá thật giữa nhiều phiên đồng thời (<code>SELECT ... FOR UPDATE</code>, deadlock AB-BA hay constraint trigger <code>DEFERRABLE INITIALLY DEFERRED</code>); lên PostgreSQL thật vẫn phải bắn thử <code>Promise.all</code> đa kết nối. Thứ hai, mốc neo WORM ngoài chỉ bảo vệ các dòng đã ghi <em>trước</em> lần xuất mốc gần nhất — nếu neo mỗi giờ thì đuôi tối đa 60 phút vẫn là cửa sổ rủi ro cho tới kỳ neo tiếp theo, và bucket WORM bắt buộc nằm ở tài khoản đám mây tách biệt để credential của app hay DB bị lộ cũng không thể xoá hay ghi đè.</p></div>

<h3>4. Thang chấm Lab 8 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Điều kiện đạt (kiểm được từ mã và output thật)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Cửa 1 — Sổ cái kép &amp; Tài khoản nóng (8.1)</strong></td><td>2,5</td><td>Tính đúng phân tầng lưu trữ 5 năm (tiết kiệm <code>78,9%–88,8%</code>) và số sub-accounts (<code>4 → 16</code> lúc stress); chứng minh trôi float &amp; Penny Allocation; chạy sổ cái 4 bảng bất biến SQLite có đơn nhiều chân + hoàn một phần/toàn phần, chặn đủ 5 ca phá hoại (gồm <code>UNIQUE constraint failed</code> khi hoàn toàn phần 2 lần &amp; trigger cấm sửa), xác minh <code>Drift=0</code> và benchmark <code>SUM()</code> vs <code>O(1)</code>.</td></tr>
    <tr><td><strong>Cửa 2 — Máy trạng thái &amp; Đa cổng (8.2)</strong></td><td>2,5</td><td>Chứng minh cạn pool theo Định luật Little (<code>54,0/30</code> &amp; <code>120,0/40</code>) vs đóng DB tx (<code>0,36/30</code> &amp; <code>0,80/40</code>); vượt đủ 7 cuộc đua nối sổ cái Cửa 1 (VNPay <code>×100</code>, Stripe <code>t=</code> 300s &amp; gọi huỷ min-30m, HMAC <code>timingSafeEqual</code>, <code>webhook_inbox</code>, <code>SAVEPOINT</code> thu trùng → <code>refund_requests=1</code>, 2 tab song song, <code>ACTIVE_POLLER</code> và Late Webhook → <code>MANUAL_REVIEW=1</code>) với <code>Drift=0</code>.</td></tr>
    <tr><td><strong>Cửa 3 — Idempotency đầu-cuối &amp; Đối soát (8.3)</strong></td><td>2,5</td><td>Chứng minh lưu khoá 30 ngày PG vs Redis (ACID + rẻ <code>56,2×</code>) và phơi nhiễm chi trùng (<code>540 triệu → 2,025 tỉ VND/tháng</code> lúc stress); đối chiếu bản chết <code>Exited (137)</code> chi đúp với Pha nguyên tử (<code>LEDGER_RESERVED</code>, <code>payout_clearing=0</code>, <code>payout:&lt;id&gt;</code>, bank replay, Worker A cũ <code>STALE_LOCK_REJECTED</code>, từ chối vĩnh viễn <code>REVERSED</code>, Outbox); chạy đối soát 3 chiều bắt đủ <code>4</code> nhóm P1 + benchmark <code>50k–150k</code> dòng.</td></tr>
    <tr><td><strong>Cửa 4 — Kiểm toán, Hạn mức &amp; Gian lận (8.4)</strong></td><td>2,5</td><td>Che CVV/PAN, chặn <code>UPDATE</code> bằng trigger, bắt Tấn công A (<code>BROKEN@3</code>) và Tấn công B superuser viết lại chuỗi (<code>EXTERNAL_ANCHOR_MISMATCH</code>); chứng minh Ngày UTC+7 + Trượt 24h <code>Reserve/Release/Retry</code> chặn bùng nổ <code>00:00:15</code>; chứng minh suy giảm theo chiều dòng tiền (<code>f4=ALLOW</code>, <code>f5=MANUAL_REVIEW</code>, <code>f7=BLOCK</code>), hồi quy Shadow Mode và cú lật p99 lúc stress (<code>137ms → 117ms</code>).</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phơi bày 4 điểm mù</span><span class="lz-d">Chạy <code>01-khung-bat-dau.mjs</code> ghi lại đủ 4 khối <code>FAIL</code> trước khi sửa bất kỳ dòng mã nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vượt 4 cửa chạy thật</span><span class="lz-d">Kiểm chứng sống sổ cái SQLite, máy trạng thái HMAC, Pha nguyên tử + đối soát 3 chiều, kiểm toán WORM, hạn mức kép và móc gian lận.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bơm tải kịch bản stress</span><span class="lz-d">Đẩy lên <code>180 tx/s</code>, đỉnh <code>2.400 tx/s</code>, <code>100</code> intent/s, <code>30k</code> chi trả/ngày và <code>ML_P99_MS=95 &gt; 75</code> để xem các ngưỡng lật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt Mốc dự án 8</span><span class="lz-d">Hoàn thiện <code>docs/08-payments-and-wallets.md</code>, prototype chạy thật + <code>.txt</code>, <code>ADR-009</code> và thẻ <code>milestone-8</code>.</span></div>
</div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Toàn bộ lời giải chạy thật nằm ở <code>chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code>. Kịch bản chỉ dùng mô-đun tích hợp sẵn của Node (<code>node:sqlite</code>, <code>node:crypto</code>, <code>node:perf_hooks</code> — không cần cài gói ngoài, không mở cổng mạng, chạy mượt trên Node 22.13+ và Node 26.8.1 ở macOS, Linux lẫn Windows; bản Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Dưới đây là các điểm cốt lõi của cả 4 cửa:</p>

<pre><code class="language-javascript">// chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs (trich doan — file day du o chay/sysd-8-5-lab/)
// Cua 1: partial unique index chan trung hoan tien FULL ngay tang DB
// CREATE UNIQUE INDEX uq_ledger_tx_full_reversal
//   ON ledger_transactions(refund_of_tx_id) WHERE reversal_kind = 'FULL';
// Luon chen ledger_transactions TRUOC buoc kiem tong hoan tien va sap xep tai khoan de tranh deadlock.

// Cua 2: SAVEPOINT bat thu trung Double Capture (PG 23505 / SQLite UNIQUE) -&gt; tu dong hoan + HTTP 200
db.exec('SAVEPOINT sp_capture');
try {
  db.prepare("UPDATE payment_attempts SET status = 'SUCCEEDED', provider_ref = ? WHERE id = ?")
    .run(norm.providerRef, att.id);
  db.exec('RELEASE SAVEPOINT sp_capture');
} catch (err) {
  db.exec('ROLLBACK TO SAVEPOINT sp_capture');
  db.exec('RELEASE SAVEPOINT sp_capture');
  db.prepare("UPDATE payment_attempts SET status = 'CAPTURED_DUPLICATE', provider_ref = ? WHERE id = ?")
    .run(norm.providerRef, att.id);
  db.prepare(
    "INSERT INTO refund_requests(intent_id, attempt_id, provider, provider_ref, amount_minor, reason) VALUES (?, ?, ?, ?, ?, 'DOUBLE_CAPTURE_UNIQUE_VIOLATION')"
  ).run(intent.id, att.id, norm.provider, norm.providerRef, intent.amount_minor);
  db.exec('COMMIT');
  return { http: 200, code: 'DOUBLE_CAPTURE_QUEUED_AUTO_REFUND' };
}

// Cua 3: Kiem the rao fencing o Pha 3 chan worker bi GC pause ghi de len luot tiep quan
const upd = db
  .prepare('UPDATE idempotency_keys SET recovery_point = ?, response_status = ?, response_body = ? WHERE scope_key = ? AND lock_token = ?')
  .run(nextPoint, respStatus, JSON.stringify(respBody), scopeKey, lockToken);
if (upd.changes !== 1) { db.exec('ROLLBACK'); return { http: 409, code: 'STALE_LOCK_REJECTED' }; }

// Cua 4: Moc neo WORM ngoai bat Tan cong B (superuser tinh lai toan bo chuoi bam #3-&gt;#5)
const anchorOk = rows.length &gt;= anchor.last_seq &amp;&amp; rows[anchor.last_seq - 1].row_hash === anchor.tip_hash;</code></pre>

<p>Output chạy thật ở cấu hình mặc định (<code>node chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code>, một lần chạy đo trên máy soạn macOS arm64, Node v26.8.1 — thời gian benchmark trên máy bạn sẽ chênh nhẹ):</p>
<div class="out">=== CUA 1: SO CAI BUT TOAN KEP &amp; HOT ACCOUNT (8.1) ===
[1A-MoHinh] 5 nam (60 tx/s): 12751.4 GiB | AllHot=$3187.84/mo | Tiered(12m PG + 48m R2)=$671.23/mo (tiet kiem 78.9%)
[1A-HotAccount] Peak nong=540.0 tx/s | Tran 1 dong (3.0 ms)=333.3 tx/s | Can toi thieu=4 sub-accounts (du phong 2x)
[1B-Float&amp;Penny] 0.1+0.2=0.30000000000000004 (===0.3? false) | Chia 100,000/3: ngay tho mat 1 VND vs Penny=[33334,33333,33333] (tong=100,000)
[1C-SoCai] minh=560,000 | shop_a=380,000 | fee=20,000 | vat=40,000 | Trial=2,100,000=2,100,000 | Eq=1,000,000=1,000,000 | Drift=0
[1C-ChanPhaHoai] dupFull=BLOCKED(UNIQUE constraint failed) | update=BLOCKED(LEDGER_IMMUTABLE_UPDATE_FORBIDDEN) | neg=BLOCKED(AMOUNT_MUST_BE_POSITIVE_INT) | self=BLOCKED(SELF_TRANSFER_FORBIDDEN) | overdraft=BLOCKED(INSUFFICIENT_BALANCE)
[1D-HieuNang] 20,000 dong x 100 doc: SUM()=310.39 ms vs O(1) cache=0.10 ms (khop=true) | 8 sub-accounts/4,000 GD: min=468/max=547 (giam dinh 7.3x), tong=100,000,000 VND
[CUA_1_STATUS] PASS

=== CUA 2: MAY TRANG THAI THANH TOAN &amp; DA CONG (8.2) ===
[2A-Little] Flash-sale 45 intent/s, pool=30: giu TX (1200ms)=54.0 (CAN POOL!) vs dong TX (8ms)=0.36 (OK)
[2A-ChiPhi5Nam] 1277.6 GiB: AllHot=$319.40/mo | Chi webhook_payloads-&gt;R2=$194.18/mo (-39.2%) | Ca 4 bang &gt;12m-&gt;R2=$66.95/mo (-79.0%)
[2B-CuocDua] WH-&gt;Redir=SUCCEEDED_AND_CREDITED(UI=SUCCEEDED) | Redir-&gt;WH=(truoc:PENDING,sau:SUCCEEDED_AND_CREDITED) | 2Tab=(ATTEMPT_FAILED_INTENT_STILL_PENDING-&gt;SUCCEEDED_AND_CREDITED)
[2B-PhongThu] badSig=INVALID_HMAC | badAmt=AMOUNT_MISMATCH | stripeReplay=REPLAY_TIMESTAMP_EXPIRED | vnpayReplay=DUPLICATE_WEBHOOK_IGNORED
[2B-Bien] DoubleCap=DOUBLE_CAPTURE_QUEUED_AUTO_REFUND (refund_requests=1) | Poller=SUCCEEDED_AND_CREDITED (queries=1) | LateWH=LATE_WEBHOOK_MOVED_TO_MANUAL_REVIEW (stripeExpireCalls=1, manualReview=1)
[2B-SoCai] Vi minh=1,300,000 VND | Trial=1,300,000=1,300,000 | Drift=0
[CUA_2_STATUS] PASS

=== CUA 3: IDEMPOTENCY DAU-CUOI &amp; DOI SOAT 3 CHIEU (8.3) ===
[3A-MoHinh] 30d (7,500,000 keys): PG=12.44 GiB ($3.11/mo, ACID) vs Redis=11.65 GiB ($174.71/mo, dat 56.2x) | Phoi nhiem chi trung ngay tho=18,000,000 VND/ngay (540,000,000 VND/thang)
[3B-NgayThoVsProd] NgayTho: bankCalls=2, paid=1,200,000 (lech=+600,000) | Prod: bankCalls=5, paid=1,800,000 (lech=0) | clearing=0 | outbox=4 | Drift=0
[3B-6Ca] c1=VTB_0001 | c2=422(IDEMPOTENCY_PAYLOAD_MISMATCH) | c3InFlight=409(retry=25s)-&gt;VTB_0002 | c5WorkerB(bankReplayed=true)+WorkerA(STALE_LOCK_REJECTED) | c6=REVERSED
[3C-DoiSoat3Chieu] P1=4 (STALE_UNSETTLED_T2,MISSING_IN_STATEMENT,UNRECORDED_CHARGEBACK,BANK_SETTLEMENT_DELTA) | GW_Net=1,425,250 vs Bank=1,350,250 (lech=-75,000)
[3C-Benchmark] 50,000 dong trong 7.78 ms (6,430,351 dong/s) | matched=49,974, feeVar=13, missingLedger=13
[CUA_3_STATUS] PASS

=== CUA 4: KIEM TOAN BAT BIEN, HAN MUC KEP &amp; CHONG GIAN LAN (8.4) ===
[4A-Audit5Nam] 1778.3 GiB: AllHot=$444.57/mo vs Tiered(12m PG + 48m R2)=$92.75/mo (-79.1%)
[4A-Latency&amp;FP] p99 khong timeout=87ms (DAT) | co timeout(75ms)=87ms (DAT) | Ton that thang: NoFilter=1,260,000,000 vs Strict&gt;=45=704,088,000 vs Balanced&gt;=80=268,099,776 VND
[4B-Audit&amp;WORM] PII(card=[MASKED:last4=4242],cvv=[REDACTED]) | triggerChanUpdate=true | Clean=(in:true,worm:true) | AttackA=BROKEN@3 | AttackB(in:true,worm:false-&gt;EXTERNAL_ANCHOR_MISMATCH)
[4C-HanMucKep] Cap(Ngay=5,000,000,24h=6,000,000): Reserve-&gt;Fail-&gt;Release-&gt;Retry=RESERVED | VuotNgay=DAILY_LIMIT_EXCEEDED | BungNo00h15=ROLLING_24H_LIMIT_EXCEEDED
[4D-GianLan] Live: f1=ALLOW, f3=STEP_UP_CHALLENGE, f4(IN+TO)=ALLOW, f5(OUT+TO)=MANUAL_REVIEW(liability:risk_hold), f7(SMURF+TO)=BLOCK, f8(DENY)=BLOCK
[4D-Shadow&amp;Bench] Shadow hoi quy=2 (f2:ALLOW-&gt;STEP_UP_CHALLENGE, f3:STEP_UP_CHALLENGE-&gt;MANUAL_REVIEW) | Bench 10,000 GD: 1.76 ms (p50=0.0001ms, p95=0.0002ms, p99=0.0003ms)
[CUA_4_STATUS] PASS

[TONG KET] TAT CA 4 CUA LAB 8 (CRAFTPAY) DEU DAT!</div>

<p>Bây giờ hãy đẩy đúng chương trình đó vào <strong>Kịch bản căng tải Flash Sale 3× (Stress Scenario)</strong> để tận mắt thấy 4 ngưỡng kiến trúc lật rõ rệt:</p>
<pre><code class="language-bash">AVG_TPS=180 PEAK_TPS=2400 HOT_LOCK_HOLD_MS=4.0 HOT_MONTHS=6 &#92;
BENCH_ENTRIES=40000 SHARD_BUCKETS=16 SHARD_TX_COUNT=8000 &#92;
DAILY_INTENTS=500000 PEAK_INTENTS_PER_SEC=100 DB_POOL_MAX=40 &#92;
DAILY_IDEMP_KEYS=600000 DAILY_PAYOUTS=30000 AVG_PAYOUT_VND=900000 PAYOUT_AMOUNT_VND=900000 &#92;
RECON_BENCH_ROWS=150000 DAILY_AUDIT_EVENTS=2500000 &#92;
ML_P99_MS=95 ML_TIMEOUT_MS=75 FRAUD_BENCH_COUNT=30000 &#92;
node chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code></pre>

<p>Output stress chạy thật (một lần chạy trên macOS arm64, Node v26.8.1 — chú ý 4 cú lật ngưỡng: Cửa 1 số sub-accounts vọt <code>4 → 16</code> và phân tầng 6m PG+R2 tiết kiệm <code>88,8%</code>; Cửa 2 giữ tx làm nổ pool <code>120,0/40</code> trong khi đóng tx chỉ dùng <code>0,80/40</code>; Cửa 3 phơi nhiễm chi trùng chạm <code>2,025 tỉ VND/tháng</code> trong khi PG rẻ hơn Redis <code>$7,46 vs $419,30</code>; Cửa 4 p99 không timeout vọt <code>137 ms &gt; 120 ms</code> nhưng timeout cứng <code>75 ms</code> kéo về <code>117 ms</code> và kích hoạt Fail-Open trên <code>f3</code> + Fail-Safe trên <code>f5</code>/<code>f6</code> + Shadow bắt hồi quy <code>f6:MANUAL_REVIEW→BLOCK</code>):</p>
<div class="out">=== CUA 1: SO CAI BUT TOAN KEP &amp; HOT ACCOUNT (8.1) ===
[1A-MoHinh] 5 nam (180 tx/s): 38254.1 GiB | AllHot=$9563.52/mo | Tiered(6m PG + 54m R2)=$1069.97/mo (tiet kiem 88.8%)
[1A-HotAccount] Peak nong=1440.0 tx/s | Tran 1 dong (4.0 ms)=250.0 tx/s | Can toi thieu=16 sub-accounts (du phong 2x)
[1B-Float&amp;Penny] 0.1+0.2=0.30000000000000004 (===0.3? false) | Chia 100,000/3: ngay tho mat 1 VND vs Penny=[33334,33333,33333] (tong=100,000)
[1C-SoCai] minh=560,000 | shop_a=380,000 | fee=20,000 | vat=40,000 | Trial=2,100,000=2,100,000 | Eq=1,000,000=1,000,000 | Drift=0
[1C-ChanPhaHoai] dupFull=BLOCKED(UNIQUE constraint failed) | update=BLOCKED(LEDGER_IMMUTABLE_UPDATE_FORBIDDEN) | neg=BLOCKED(AMOUNT_MUST_BE_POSITIVE_INT) | self=BLOCKED(SELF_TRANSFER_FORBIDDEN) | overdraft=BLOCKED(INSUFFICIENT_BALANCE)
[1D-HieuNang] 40,000 dong x 100 doc: SUM()=735.87 ms vs O(1) cache=0.10 ms (khop=true) | 16 sub-accounts/8,000 GD: min=467/max=540 (giam dinh 14.8x), tong=200,000,000 VND
[CUA_1_STATUS] PASS

=== CUA 2: MAY TRANG THAI THANH TOAN &amp; DA CONG (8.2) ===
[2A-Little] Flash-sale 100 intent/s, pool=40: giu TX (1200ms)=120.0 (CAN POOL!) vs dong TX (8ms)=0.80 (OK)
[2A-ChiPhi5Nam] 3548.9 GiB: AllHot=$887.22/mo | Chi webhook_payloads-&gt;R2=$495.92/mo (-44.1%) | Ca 4 bang &gt;6m-&gt;R2=$98.30/mo (-88.9%)
[2B-CuocDua] WH-&gt;Redir=SUCCEEDED_AND_CREDITED(UI=SUCCEEDED) | Redir-&gt;WH=(truoc:PENDING,sau:SUCCEEDED_AND_CREDITED) | 2Tab=(ATTEMPT_FAILED_INTENT_STILL_PENDING-&gt;SUCCEEDED_AND_CREDITED)
[2B-PhongThu] badSig=INVALID_HMAC | badAmt=AMOUNT_MISMATCH | stripeReplay=REPLAY_TIMESTAMP_EXPIRED | vnpayReplay=DUPLICATE_WEBHOOK_IGNORED
[2B-Bien] DoubleCap=DOUBLE_CAPTURE_QUEUED_AUTO_REFUND (refund_requests=1) | Poller=SUCCEEDED_AND_CREDITED (queries=1) | LateWH=LATE_WEBHOOK_MOVED_TO_MANUAL_REVIEW (stripeExpireCalls=1, manualReview=1)
[2B-SoCai] Vi minh=1,300,000 VND | Trial=1,300,000=1,300,000 | Drift=0
[CUA_2_STATUS] PASS

=== CUA 3: IDEMPOTENCY DAU-CUOI &amp; DOI SOAT 3 CHIEU (8.3) ===
[3A-MoHinh] 30d (18,000,000 keys): PG=29.86 GiB ($7.46/mo, ACID) vs Redis=27.95 GiB ($419.30/mo, dat 56.2x) | Phoi nhiem chi trung ngay tho=67,500,000 VND/ngay (2,025,000,000 VND/thang)
[3B-NgayThoVsProd] NgayTho: bankCalls=2, paid=1,800,000 (lech=+900,000) | Prod: bankCalls=5, paid=2,700,000 (lech=0) | clearing=0 | outbox=4 | Drift=0
[3B-6Ca] c1=VTB_0001 | c2=422(IDEMPOTENCY_PAYLOAD_MISMATCH) | c3InFlight=409(retry=25s)-&gt;VTB_0002 | c5WorkerB(bankReplayed=true)+WorkerA(STALE_LOCK_REJECTED) | c6=REVERSED
[3C-DoiSoat3Chieu] P1=4 (STALE_UNSETTLED_T2,MISSING_IN_STATEMENT,UNRECORDED_CHARGEBACK,BANK_SETTLEMENT_DELTA) | GW_Net=1,425,250 vs Bank=1,350,250 (lech=-75,000)
[3C-Benchmark] 150,000 dong trong 10.34 ms (14,501,977 dong/s) | matched=149,924, feeVar=38, missingLedger=38
[CUA_3_STATUS] PASS

=== CUA 4: KIEM TOAN BAT BIEN, HAN MUC KEP &amp; CHONG GIAN LAN (8.4) ===
[4A-Audit5Nam] 4939.6 GiB: AllHot=$1234.91/mo vs Tiered(6m PG + 54m R2)=$135.49/mo (-89.0%)
[4A-Latency&amp;FP] p99 khong timeout=137ms (VUOT!) | co timeout(75ms)=117ms (DAT) | Ton that thang: NoFilter=1,260,000,000 vs Strict&gt;=45=704,088,000 vs Balanced&gt;=80=268,099,776 VND
[4B-Audit&amp;WORM] PII(card=[MASKED:last4=4242],cvv=[REDACTED]) | triggerChanUpdate=true | Clean=(in:true,worm:true) | AttackA=BROKEN@3 | AttackB(in:true,worm:false-&gt;EXTERNAL_ANCHOR_MISMATCH)
[4C-HanMucKep] Cap(Ngay=5,000,000,24h=6,000,000): Reserve-&gt;Fail-&gt;Release-&gt;Retry=RESERVED | VuotNgay=DAILY_LIMIT_EXCEEDED | BungNo00h15=ROLLING_24H_LIMIT_EXCEEDED
[4D-GianLan] Live: f1=ALLOW, f3=ALLOW, f4(IN+TO)=ALLOW, f5(OUT+TO)=MANUAL_REVIEW(liability:risk_hold), f7(SMURF+TO)=BLOCK, f8(DENY)=BLOCK
[4D-Shadow&amp;Bench] Shadow hoi quy=1 (f6:MANUAL_REVIEW-&gt;BLOCK) | Bench 30,000 GD: 3.70 ms (p50=0.0000ms, p95=0.0001ms, p99=0.0003ms)
[CUA_4_STATUS] PASS

[TONG KET] TAT CA 4 CUA LAB 8 (CRAFTPAY) DEU DAT!</div>

<h3>Nếu… thì sao? &amp; Góc nhìn kẻ xấu: 4 phép kiểm sự cố và lạm dụng</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu kẻ xấu phát lại webhook VNPay/Stripe đã chỉnh số tiền, hoặc mở 2 tab thanh toán cùng lúc?</div><div class="lz-nsub">Cửa 2 chặn tráo số tiền (<code>AMOUNT_MISMATCH</code>), loại chữ ký giả qua <code>timingSafeEqual</code>, chặn trùng <code>vnp_TransactionNo</code> ở <code>webhook_inbox</code> lẫn dấu giờ <code>t=</code> quá hạn của Stripe, và bắt thu trùng 2 tab trong <code>SAVEPOINT</code> qua <code>uq_one_succeeded_attempt</code> → <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu container backend chết Exited (137) đúng lúc ngân hàng vừa chuyển tiền xong — y hệt sự cố đua container 06/07/2026 trên cuongthai.com?</div><div class="lz-nsub">Cửa 3 đã chốt <code>LEDGER_RESERVED</code> và lưu khoá hạ nguồn xác định <code>payout:&lt;id&gt;</code> ngay ở Pha 1. Sau khi lease hết hạn, Worker B tiếp quản bằng fencing <code>lock_token</code> mới, gửi lại đúng <code>payout:&lt;id&gt;</code> để ngân hàng phát lại (<code>bankReplayed=true</code>, 0 đồng chi trùng), còn Worker A tỉnh dậy sau GC pause bị chặn cứng với <code>STALE_LOCK_REJECTED</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu nội gián có quyền superuser tắt trigger, sửa một dòng audit nâng hạn mức cũ rồi tính lại toàn bộ chuỗi băm SHA-256?</div><div class="lz-nsub">Cửa 4 chứng minh Tấn công B lừa được bộ kiểm nội bộ (<code>in:true</code>), nhưng lộ tẩy ngay trước mốc neo WORM đặt ở tài khoản đám mây tách biệt (<code>worm:false → EXTERNAL_ANCHOR_MISMATCH</code>). Nhớ vụ rút ATM "Unlimited Operations" (RAKBANK &amp; Bank of Muscat, 2012–2013, ~45 triệu USD, hồ sơ Bộ Tư pháp Mỹ — U.S. DOJ): sửa hạn mức phải qua duyệt 2 người (Maker-Checker), cầu dao sàn độc lập <code>PLATFORM_GLOBAL</code> và mốc neo kiểm toán ngoài.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu kẻ xấu chia lệnh rút cắt qua mốc 23:59:50 và 00:00:15, hoặc vừa chia nhỏ rửa tiền (smurfing) vừa làm chậm mô hình ML?</div><div class="lz-nsub">Cửa sổ trượt 24 giờ của Cửa 4 chặn cứng lệnh lúc <code>00:00:15</code> (<code>ROLLING_24H_LIMIT_EXCEEDED</code>) dù ngày lịch mới đang bằng 0. Khi ML quá hạn timeout, lệnh chi tiền ra suy giảm an toàn sang <code>MANUAL_REVIEW</code> (<code>liability:risk_hold</code>), còn giao dịch smurfing/thiết bị nằm trong denylist vẫn giữ cứng <code>BLOCK</code> (<code>f7=BLOCK</code>, không bao giờ hạ cấp!).</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chuyển thẳng <code>Idempotency-Key</code> của client sang ngân hàng hoặc để job đối soát tự động xoá <code>MISSING_IN_STATEMENT</code>.</strong> Cả hai lối tắt đều gây mất tiền thật. Thứ nhất, khoá idempotency của client chỉ có hiệu lực ở biên client–server (và thường hết hạn sau ~24 giờ); hãy luôn tự sinh khoá hạ nguồn xác định <code>payout:&lt;payout_id&gt;</code> và lưu cứng ở Pha 1 trước khi gọi ngân hàng. Thứ hai, nếu buổi sáng đối soát thấy một dòng sổ cái chưa xuất hiện trên sao kê cổng (<code>MISSING_IN_STATEMENT</code>), tự động xoá hoặc đảo bút toán có thể làm bay màu một giao dịch hợp lệ vừa đi qua ranh giới múi giờ/lô quyết toán chậm — luôn đẩy lên cảnh báo <code>P1</code> và kiểm chứng tay trước khi lập bất kỳ bút toán đảo cân bằng nào.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đi sâu)</h3>
<ul>
  <li><strong>Thử thách 1 — Kiểm chứng đồng thời đa kết nối trên PostgreSQL thật:</strong> Bật một PostgreSQL 17 cục bộ bằng Docker và bắn 20 request <code>Promise.all</code> đồng thời vào câu SQL hạn mức 2 cửa sổ Cửa 4 (khoá <code>account_limit_locks FOR UPDATE</code> + <code>INSERT ... (0,0) ON CONFLICT DO NOTHING</code> + <code>UPDATE</code> có điều kiện + <code>SUM</code> trượt 24 giờ) cùng sub-accounts tài khoản nóng Cửa 1 để đo tranh chấp khoá thật qua mạng so với bản chạy tuần tự trên SQLite.</li>
  <li><strong>Thử thách 2 — Sổ cái đa tiền tệ FX &amp; làm tròn:</strong> Mở rộng <code>createLedgerDb()</code> ở Cửa 1 để ép mọi giao dịch phải cân bằng trong cùng một loại tiền (cột <code>currency</code> trên từng tài khoản) và bổ sung cặp tài khoản trung gian quy đổi (<code>asset:fx_clearing:USD</code> ↔ <code>asset:fx_clearing:VND</code>) để giao dịch Stripe USD quyết toán sạch sang ví VND của người bán mà không cộng lẫn hai đơn vị tiền.</li>
  <li><strong>Thử thách 3 — Worker tự động hết hạn cho <code>liability:risk_hold</code>:</strong> Mở rộng Cửa 4 sao cho mỗi lệnh rút tiền bị đẩy sang <code>MANUAL_REVIEW</code> sẽ ghi một bút toán cân bằng vào <code>liability:risk_hold</code> kèm cột <code>expires_at</code>, rồi viết một Sweeper luỹ đẳng tự động đảo tiền trả về ví người bán nếu quá SLA 24 giờ chưa có nhân viên duyệt, đồng thời nối thêm một dòng vào chuỗi băm kiểm toán.</li>
</ul>

<h3>🛠 Mốc dự án 8: Hồ sơ Kiến trúc Thanh toán, Sổ cái, Idempotency &amp; Rủi ro + ADR-009 cho dự án của bạn</h3>
<p>Mở rộng ngay kho Git <code>my-system-design-portfolio/</code> của bạn (đã gắn thẻ <code>milestone-7</code> ở <a href="/courses/system-design/learn?lessonSlug=sysd-7-5-lab">Lab 7</a>) bằng cách thiết kế trọn bộ <strong>sổ cái bút toán kép, máy trạng thái thanh toán, idempotency đầu-cuối/đối soát và kiểm toán/hạn mức/chống gian lận</strong> cho <strong>đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/system-design/learn?lessonSlug=sysd-0-8-bat-dau-tai-day">Bài 0.8</a></strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · docs/08-payments-and-wallets.md</span><span class="lz-v">Tài liệu thiết kế Chương 8 đầy đủ cho đề tài của bạn: danh mục tài khoản (Chart of Accounts) + dung lượng 5 năm &amp; cỡ tài khoản nóng, máy trạng thái <code>PaymentIntent</code>/<code>PaymentAttempt</code> &amp; hợp đồng tầng Adapter đa cổng (VNPay/MoMo/Stripe/VietQR), quy trình idempotency đầu-cuối &amp; runbook đối soát 3 chiều hằng ngày, và kiến trúc kiểm toán 4 lớp + hạn mức KYC hai cửa sổ + ngân sách độ trễ chống gian lận &amp; Shadow Mode.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · prototypes/08-chapter8-payments-wallets.mjs</span><span class="lz-v">Chương trình Node.js (<code>node:sqlite</code> + <code>node:crypto</code>) chạy thật kiểm chứng đúng Chart of Accounts &amp; hoàn tiền, xử lý cuộc đua thanh toán, Pha nguyên tử chi/hoàn tiền + đối soát 3 chiều, và nhật ký kiểm toán neo WORM + hạn mức hai cửa sổ + chấm điểm gian lận bằng chính số liệu đề tài của bạn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · prototypes/08-chapter8-payments-wallets.txt</span><span class="lz-v">Output terminal chép nguyên văn từ hai lần chạy prototype ở quy mô mặc định và quy mô stress 2,5×–3×.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · docs/12-adrs/009-payments-ledger-idempotency-and-risk.md</span><span class="lz-v">ADR (Architecture Decision Record — bản ghi quyết định kiến trúc) một trang ghi rõ các lối tắt đã loại bỏ (<code>FLOAT</code>/<code>UPDATE balance</code>, cộng tiền ở Redirect, giữ DB tx qua HTTP cổng, lưu khoá idempotency 30 ngày chỉ trên Redis, hạn mức chỉ theo ngày lịch, ML không timeout và bỏ qua Shadow Mode) kèm ngưỡng số cụ thể để xem xét lại.</span></div>
</div>

<p><strong>Mốc dự án 8 nghĩa là gì với từng đề tài đăng ký:</strong></p>
<table>
  <thead>
    <tr><th>Đề tài đã đăng ký (từ Bài 0.8)</th><th>Sổ cái &amp; Luồng thanh toán (8.1–8.2)</th><th>Idempotency &amp; Đối soát 3 chiều (8.3)</th><th>Kiểm toán, Hạn mức &amp; Gian lận (8.4)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow AI ở quy mô lớn (Mặc định)</strong></td><td>Tiền cọc mượn thiết bị phòng lab, ví phí vật tư tiêu hao &amp; nạp tín dụng AI xuyên 50 trường: sổ cái 4 bảng (<code>liability:deposit_escrow</code>, <code>revenue:lab_fee</code>, <code>liability:vat_payable</code>); máy trạng thái VNPay/VietQR có <code>webhook_inbox</code> &amp; <code>ACTIVE_POLLER</code></td><td>Hoàn cọc tự động về tài khoản sinh viên qua <code>liability:payout_clearing</code> + khoá <code>refund:&lt;id&gt;</code> + fencing <code>lock_token</code>; đối soát 3 chiều mỗi tối khớp sổ kế toán trường ↔ cổng ↔ ngân hàng</td><td>Nhật ký kiểm toán chuỗi băm + mốc neo WORM trên R2 phục vụ kiểm toán tài chính trường; trần nạp/dùng tín dụng AI theo ngày &amp; 24 giờ (nối trực tiếp trần cứng mặc định của <code>cuongthai.com</code>); chặn vận tốc bất thường khi tài khoản sinh viên bị chiếm</td></tr>
    <tr><td><strong>2. Học trực tuyến &amp; cộng đồng sinh viên</strong></td><td>Ví điểm 1:1 + mua khoá học tách doanh thu giảng viên, phí nền tảng &amp; VAT; hoàn một phần/toàn phần có <code>uq_ledger_tx_full_reversal</code>; cổng Stripe + VNPay có <code>SAVEPOINT</code> chống thu trùng</td><td>Chi trả doanh thu hằng tháng cho giảng viên bằng Pha nguyên tử + Outbox; đối soát 3 chiều tách lệch giờ chốt <code>23:55</code> và chargeback trước khi mở khoá rút tiền</td><td>Bảng kiểm toán chỉ ghi thêm che thẻ/token; hạn mức rút giảng viên theo bậc KYC (Ngày + 24h); chấm điểm gian lận mã giảm giá &amp; dò thẻ (carding) có Shadow Mode trước chiến dịch</td></tr>
    <tr><td><strong>3. Đặt vé sự kiện &amp; lịch phòng khám</strong></td><td>Thanh toán vé/lịch khám tách <code>PaymentIntent</code> &amp; <code>PaymentAttempt</code>, đóng DB tx trước HTTP cổng lúc mở bán vé flash-sale, đẩy Late Webhook sau hết hạn vào <code>MANUAL_REVIEW</code> (nối thẳng Saga Chương 9)</td><td>Đường ống hoàn vé tự động khi huỷ show/lịch khám bằng <code>payout_clearing</code> + khoá xác định; đối soát 3 chiều tách lô quyết toán nhà tổ chức &amp; chênh lệch ngân hàng</td><td>Chuỗi kiểm toán bất biến cho hoàn tiền/sửa tay + mốc neo WORM ngoài; trần chi tiêu vé mỗi tài khoản; denylist thiết bị &amp; luật vận tốc chống phe vé trong <code>&lt;= 120 ms</code> p99</td></tr>
    <tr><td><strong>4. Giao đồ ăn &amp; đặt bàn nhiều quán</strong></td><td>Tách đơn nhiều chân (ví khách → phải trả quán + phí giao tài xế + hoa hồng sàn + VAT) dùng Penny Allocation; hoàn một phần khi quán giao thiếu món</td><td>Rút tiền nhanh hằng ngày cho quán &amp; tài xế qua <code>LEDGER_RESERVED</code> + fencing <code>lock_token</code> chống chi trùng lúc khởi động lại container; đối soát 3 chiều cả COD lẫn ví/cổng online</td><td>Hạn mức rút hai cửa sổ cho tài xế (chặn bùng nổ 23:59/00:00); suy giảm ML theo chiều dòng tiền (Fail-Open đơn ăn nhỏ, Fail-Safe lệnh rút tài xế); móc chống trục lợi voucher</td></tr>
    <tr><td><strong>5. Rút gọn link &amp; chia sẻ file nhiều người dùng</strong></td><td>Sổ cái gói thuê bao SaaS &amp; phụ phí băng thông theo nhóm (hoá đơn ghế, nâng gói tính tỉ lệ ngày, VAT); máy trạng thái Stripe webhook có cửa sổ <code>t=</code> &amp; <code>ACTIVE_POLLER</code></td><td>Thu phí gia hạn &amp; xuất phiếu ghi có luỹ đẳng lưu trong PostgreSQL ACID; đối soát 3 chiều hằng tháng khớp sổ SaaS ↔ Stripe balance transactions ↔ tiền về ngân hàng</td><td>Nhật ký kiểm toán đổi gói/quyền bất biến neo WORM; chặn dò thẻ thử nghiệm (carding) theo vận tốc &amp; Fail-Open nâng gói nhỏ có Shadow Mode</td></tr>
    <tr><td><strong>6. Đề tài tự chọn (vd SWP391)</strong></td><td>Thiết kế Chart of Accounts, đơn vị tiền nguyên dương, quy tắc đảo bút toán và máy trạng thái cổng bất đồng bộ (hoặc mô hình ví điểm/credit nếu chưa thu tiền thật)</td><td>Thiết kế chuyển tiền/tín dụng luỹ đẳng đầu-cuối có Điểm khôi phục và job đối soát phát hiện lệch sổ nội bộ với bên ngoài</td><td>Bổ sung nhật ký kiểm toán che PII nối chuỗi băm + mốc WORM, hạn mức hai cửa sổ và móc chấm điểm rủi ro chốt trong <code>ADR-009</code></td></tr>
  </tbody>
</table>

<p>Thêm các tệp Mốc dự án 8 mới ngay bên cạnh <code>milestone-0</code> tới <code>milestone-7</code> trong kho <code>my-system-design-portfolio/</code> <em>(đoạn này là cây thư mục minh hoạ, không chạy bằng Node; hãy điền bằng số liệu đề tài của chính bạn, không chép số CraftPay)</em>:</p>

<pre><code class="language-text">my-system-design-portfolio/
  README.md                                                      # Cap nhat bang moc: tick xong Moc 8
  docs/
    00-overview.md                                               # Tu Moc 0
    01-capacity-cost-slo.md                                      # Tu Moc 1
    02-scaling-evolution.md                                      # Tu Moc 2
    03-building-blocks.md                                        # Tu Moc 3
    04-url-shortener-and-links.md                                # Tu Moc 4
    05-distributed-rate-limiter.md                               # Tu Moc 5
    06-feed-and-notifications.md                                 # Tu Moc 6
    07-chat-and-presence.md                                      # Tu Moc 7
    08-payments-and-wallets.md                                   # MOI: So cai, May trang thai, Idempotency/Doi soat &amp; Kiem toan/Han muc/Gian lan
    12-adrs/
      001-stage1-single-vps-r2.md                                # Tu Moc 0
      002-chapter1-slo-cost-budget.md                            # Tu Moc 1
      003-scaling-stage-no-premature-sharding.md                 # Tu Moc 2
      004-building-blocks-db-cache-queue-storage-id.md           # Tu Moc 3
      005-shareable-links-redirect-analytics-anti-abuse.md       # Tu Moc 4
      006-distributed-rate-limiting-and-edge-defense.md          # Tu Moc 5
      007-feed-ranking-and-notification-bulkheads.md             # Tu Moc 6
      008-realtime-chat-storage-and-presence.md                  # Tu Moc 7
      009-payments-ledger-idempotency-and-risk.md                # MOI: Cac loi tat da loai bo + nguong so xem xet lai
  prototypes/
    00-chapter0-audit.mjs                                        # Tu Moc 0
    01-chapter1-audit.mjs                                        # Tu Moc 1
    02-chapter2-evolution.mjs                                    # Tu Moc 2
    03-chapter3-blocks.mjs                                       # Tu Moc 3
    04-chapter4-shortener.mjs                                    # Tu Moc 4
    05-chapter5-ratelimiter.mjs                                  # Tu Moc 5
    06-chapter6-feed-notify.mjs                                  # Tu Moc 6
    07-chapter7-chat-presence.mjs                                # Tu Moc 7
    08-chapter8-payments-wallets.mjs                             # MOI: Script chay that kiem chung Chuong 8 cho de tai cua ban
    08-chapter8-payments-wallets.txt                             # MOI: Output that (mac dinh + stress)</code></pre>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 8):</strong></p>
<ul>
  <li>Kho của bạn có đủ <code>docs/08-payments-and-wallets.md</code>, <code>docs/12-adrs/009-payments-ledger-idempotency-and-risk.md</code> và <code>prototypes/08-chapter8-payments-wallets.mjs</code> + <code>.txt</code>.</li>
  <li>Prototype chạy sạch trên <code>node:sqlite</code> + <code>node:crypto</code> và in đủ số liệu xác minh cho cả 4 cửa (mặc định + stress) với <code>Drift = 0</code>.</li>
  <li><code>ADR-009</code> liệt kê rõ các phương án đã loại (<code>FLOAT</code>/<code>UPDATE balance</code>, cộng tiền ở Redirect, giữ DB tx lúc gọi HTTP, idempotency chỉ trên Redis, hạn mức chỉ theo ngày lịch, ML không timeout) kèm ngưỡng số xem xét lại, và đã gắn thẻ <code>git tag milestone-8</code>.</li>
</ul></div>

<h3>Ở công ty làm thế nào</h3>
<p>Các đội kỹ thuật làm fintech hay sàn thương mại điện tử không bao giờ "để sau khi ra mắt mới thêm sổ cái kép và đối soát" — bởi sửa lại một cột <code>users.balance</code> đang chạy tiền thật là một trong những ca di chuyển dữ liệu rủi ro nhất nghề backend. Ngay cả trên một VPS 6 GB RAM như <code>cuongthai.com</code> (Cloudflare → nginx → Docker Compose chạy Next.js, Express, PostgreSQL, Redis và Cloudflare R2), sổ cái 4 bảng, bảng <code>idempotency_keys</code> trên PostgreSQL, xác thực HMAC webhook và bảng kiểm toán chỉ ghi thêm đều chạy gọn trong chính PostgreSQL sẵn có mà gần như không tốn thêm hạ tầng — đồng thời che chắn đúng các sự cố vận hành thật từng xảy ra trên <code>cuongthai.com</code>: giới hạn cắt kết nối ~100–125 s lỗi <code>524</code> của Cloudflare (không bao giờ giữ HTTP request chờ thanh toán), sự cố đua container 06/07/2026 chết <code>Exited (137)</code> (lý do cần Pha nguyên tử + fencing), sự cố 18/08/2026 API chết <code>502</code> khoảng 7 phút (lý do webhook retry + Active Status Poller cứu doanh thu) và sự cố 10/10/2026 môi trường dev chạm kho R2 production (lý do bắt buộc có chốt chặn khoá thanh toán thật lúc khởi động ngoài <code>NODE_ENV=production</code>). Ở quy mô ngành, vụ phá sản Synapse Financial Technologies năm 2024 (nộp đơn Chương 11 ngày 22/04/2024, báo cáo Ủy viên quản lý phá sản tháng 5–6/2024 ghi nhận chênh lệch đối soát hàng chục triệu USD với các ngân hàng đối tác, song song lệnh cưỡng chế của Federal Reserve với Evolve Bank &amp; Trust hiệu lực 11/06/2024 và công bố 14/06/2024, cùng dự thảo quy định FDIC RIN 3064-AG07 thông qua ngày 17/09/2024) chứng minh lưu sổ phụ chuẩn và đối soát hằng ngày là vấn đề sống còn chứ không phải việc phụ. Bạn sẽ đi sâu thêm về từng cổng thanh toán và lý thuyết đồng thuận khi các khoá <em><a href="/courses/online-payments">Online Payments</a></em> và <em><a href="/courses/distributed-systems">Distributed Systems</a></em> mở đầy đủ. Bước kế tiếp: khoá chặt kiến thức Chương 8 qua <a href="/courses/system-design/learn?lessonSlug=sysd-8-6-quiz">Bài 8.6 — Kiểm tra Chương 8</a>, rồi sang <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Chương 9 — Case study: Đặt vé chống double-booking</a> (theo dõi tiến độ trên <a href="/roadmap/system-design">Lộ trình System Design</a> hoặc <a href="/roadmap/backend">Lộ trình Backend</a>).</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / Fresher] "Sao không lưu số dư người dùng bằng cột <code>FLOAT</code> rồi chạy <code>UPDATE users SET balance = balance - ?</code> cho gọn?"</strong> — <em>Trả lời mẫu:</em> Ba lỗi đã chứng minh trực tiếp trong bài lab: (1) Số thực IEEE 754 bị trôi (<code>0.1 + 0.2 = 0.30000000000000004</code>) và chia đơn ngây thơ làm bốc hơi đồng lẻ (<code>100.000 / 3</code> mất <code>1 VND</code>), nên tiền bắt buộc dùng số nguyên dương ở đơn vị nhỏ nhất ISO 4217 + Penny Allocation; (2) ghi đè một cột làm mất sạch lịch sử kiểm toán và mở lỗ hổng lost update, số tiền âm và tự chuyển cho mình (self-transfer); (3) sổ cái bút toán kép (<code>SUM(DEBIT) === SUM(CREDIT)</code>) kết hợp bảng đệm <code>account_balances</code> cập nhật trong cùng giao dịch ACID vừa giữ đủ dấu vết kiểm toán vừa đọc <code>O(1)</code> (<code>0,10 ms</code> so với <code>310,39 ms</code> trong benchmark SQLite). <em>Câu đào sâu "vì sao":</em> "Nếu không được sửa hay xoá bút toán cũ thì làm sao chặn hoàn tiền hai lần cho cùng một đơn?" (Lập một giao dịch đảo bút toán — Reversal — trỏ <code>refund_of_tx_id</code>, chặn trùng hoàn toàn phần bằng partial unique index <code>WHERE reversal_kind = 'FULL'</code> và kiểm tra tổng cộng dồn cho các lần hoàn một phần.) <em>Lỗi hay gặp:</em> Đề xuất chạy <code>SUM()</code> trực tiếp mỗi lần mở ví mà không có bảng đệm, hoặc chạy <code>DELETE</code> dòng sổ cái khi hoàn tiền.</li>
  <li><strong>[Junior / 1–2 năm] "API thanh toán chạy rất ổn ở môi trường test, sao tới giờ flash sale cổng chậm lên 1,2 giây là toàn bộ CSDL bị treo cứng?"</strong> — <em>Trả lời mẫu:</em> Theo Định luật Little (<code>L = λ × W</code>), giữ giao dịch PostgreSQL mở xuyên qua lời gọi HTTP cổng <code>1,2 s</code> ở mức <code>45 intent/s</code> sẽ ngốn <code>54</code> kết nối DB đồng thời — làm cạn sạch pool <code>30</code> kết nối (<code>180%</code>; và lên tới <code>120/40</code> khi stress <code>100 intent/s</code>). Đóng giao dịch DB trong ~<code>8 ms</code> trước khi gọi HTTP đưa lượng kết nối về <code>0,36</code> (<code>0,80</code> lúc stress). <em>Câu đào sâu "vì sao":</em> "Nếu khách mở hai tab và cả hai lần thanh toán đều thành công ở hai cổng khác nhau thì xử lý thế nào?" (Gắn partial unique index <code>uq_one_succeeded_attempt</code> trên <code>payment_attempts(intent_id) WHERE status = 'SUCCEEDED'</code>, bắt lỗi trùng trong <code>SAVEPOINT</code>, đánh dấu attempt thứ 2 là <code>CAPTURED_DUPLICATE</code>, chèn lệnh tự hoàn vào <code>refund_requests</code> và trả HTTP <code>200</code> để cổng ngừng retry.) <em>Lỗi hay gặp:</em> Cộng tiền vào ví ngay trên URL Redirect trình duyệt hoặc để webhook trả <code>500</code> khi gặp thu trùng khiến cổng bắn lại vô tận.</li>
  <li><strong>[Mid / 2–3 năm] "Vì sao nên lưu khoá idempotency 30 ngày trong PostgreSQL thay vì Redis, và làm sao đảm bảo không chi tiền hai lần nếu worker sập ngay sau khi gọi ngân hàng?"</strong> — <em>Trả lời mẫu:</em> Thứ nhất, PostgreSQL cho phép khoá idempotency, bút toán tạm giữ (<code>seller_wallet → payout_clearing</code>) và Outbox cùng chốt trong một giao dịch ACID không sợ bị đuổi khoá (eviction) — lại rẻ hơn Redis RAM <code>56,2×</code> ở mức <code>250k khoá/ngày × 30 ngày</code> (<code>$3,11/tháng</code> vs <code>$174,71/tháng</code>). Thứ hai, Pha nguyên tử lưu cứng <code>LEDGER_RESERVED</code> cùng khoá hạ nguồn xác định <code>payout:&lt;id&gt;</code> trước khi gọi ngân hàng; nếu worker chết <code>Exited (137)</code>, worker tiếp quản lấy fencing <code>lock_token</code> mới, gửi lại đúng <code>payout:&lt;id&gt;</code> để ngân hàng phát lại không chuyển thêm tiền, còn worker cũ tỉnh dậy sau GC pause bị chặn ở Pha 3 (<code>changes === 0</code>). <em>Câu đào sâu "vì sao":</em> "Đã có idempotency đầu-cuối rồi sao vẫn phải đối soát 3 chiều mỗi sáng?" (Idempotency chỉ ngăn gửi lệnh trùng, không phát hiện được sai lệch phí cổng, chargeback chưa ghi sổ, lô tiền ngân hàng về thiếu hay lỗi cắt ngày — đối soát 3 chiều mới chứng minh sổ sách khớp từng đồng tiền mặt ngoài ngân hàng.) <em>Lỗi hay gặp:</em> Phân vùng bảng <code>idempotency_keys</code> theo ngày mà quên khoá chính ghép <code>(scope_key, created_at)</code> làm mất tính duy nhất toàn cục giữa các tháng, hoặc tự động xoá <code>MISSING_IN_STATEMENT</code>.</li>
  <li><strong>[Senior / 3+ năm] "Làm sao chặn nội gián có quyền DBA sửa nhật ký kiểm toán, chặn lách hạn mức nửa đêm, và xử lý ML chống gian lận bị timeout mà vừa không mất doanh thu vừa không chảy máu tiền?"</strong> — <em>Trả lời mẫu:</em> (1) Trigger và <code>REVOKE UPDATE/DELETE</code> chỉ chặn lỗi tầng app; kết hợp chuỗi băm SHA-256 đơn điệu (<code>audit_chain_tips</code>) với mốc neo WORM xuất định kỳ ra tài khoản đám mây tách biệt sẽ vạch trần ngay cả superuser tính lại toàn bộ chuỗi (<code>EXTERNAL_ANCHOR_MISMATCH</code>), đồng thời giới hạn cửa sổ rủi ro bằng đúng chu kỳ neo. (2) Ghép hạn mức Ngày lịch UTC+7 với Cửa sổ trượt 24 giờ ép nguyên tử qua <code>account_limit_locks FOR UPDATE</code> + <code>Reserve → Settle / Release</code> để rút lúc <code>23:59:50</code> và <code>00:00:15</code> bị chặn bởi <code>ROLLING_24H_LIMIT_EXCEEDED</code>. (3) Gắn timeout cứng cho ML <code>&lt;= 120 − 42 = 78 ms</code> (bài dùng <code>75 ms</code>; đặt <code>100 ms</code> sẽ đẩy p99 lên <code>142 ms</code>, vỡ ngân sách) để giữ p99 dưới <code>120 ms</code>, suy giảm theo chiều dòng tiền (Fail-Open đơn mua nhỏ vào, Fail-Safe lệnh chi tiền ra sang <code>MANUAL_REVIEW</code> + <code>liability:risk_hold</code>), tuyệt đối không hạ cấp luật <code>BLOCK</code> cục bộ, và luôn chạy Shadow Mode trước khi bật ngưỡng mới để không đốt hàng trăm triệu VND/tháng vì chặn nhầm khách thật. <em>Câu đào sâu "vì sao":</em> "Sao không Fail-Open cả lệnh chi tiền ra để giữ trải nghiệm người bán?" (Kẻ xấu chỉ cần làm chậm/DDoS dịch vụ ML là có thể rút sạch tài khoản ngân hàng vận hành trong vài phút — tiền đã chảy ra ngoài là không thể thu hồi.) <em>Lỗi hay gặp:</em> Dùng một ngưỡng chặn gắt duy nhất bỏ qua tầng giữa <code>STEP_UP_CHALLENGE</code> hoặc đẩy thẳng luật gian lận mới lên live mà không qua Shadow Mode.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p><strong>Nhịp làm thực tế (trọn lab + Mốc 8 = 2–3 giờ; chia mỗi lượt 15–20 phút xử lý dứt điểm đúng 1 cửa):</strong> Hãy làm ngay Lượt 1 (chạy mã khởi đầu + Cửa 1) trong 15–20 phút, rồi tách riêng từng lượt 15–20 phút cho Cửa 2–4, kịch bản stress và Mốc dự án 8.</p><ol>
  <li><strong>Lượt 1 (15–20 phút) — Lộ lỗi &amp; sửa Cửa 1:</strong> Chạy <code>node chay/sysd-8-5-lab/01-khung-bat-dau.mjs</code>, đọc kỹ đủ 4 khối <code>FAIL</code>, chép sang tệp làm việc riêng và dựng Cửa 1 (mô hình 5 năm nóng–lạnh R2, tính số sub-accounts cho tài khoản nóng, chứng minh float/Penny Allocation, sổ cái 4 bảng bất biến SQLite + partial unique index hoàn toàn phần + 5 phép thử phá hoại + benchmark <code>SUM()</code> vs <code>O(1)</code>).</li>
  <li><strong>Lượt 2–4 (mỗi lượt 15–20 phút) — Hoàn thiện Cửa 2, Cửa 3 &amp; Cửa 4:</strong> Làm lần lượt Cửa 2 (Định luật Little + 7 cuộc đua HMAC/<code>SAVEPOINT</code>/Poller/Late-Webhook), Cửa 3 (mô hình PG vs Redis 30 ngày + 6 ca Pha nguyên tử/Fencing + đối soát 3 chiều &amp; benchmark hash-join) và Cửa 4 (che PII + chuỗi băm/WORM Tấn công A &amp; B + hạn mức Ngày/24h + móc gian lận suy giảm theo chiều dòng tiền &amp; Shadow Mode), đối chiếu với <code>node chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code>.</li>
  <li><strong>Kiểm tra stress (15 phút):</strong> Chạy lệnh stress đầy đủ (<code>AVG_TPS=180 PEAK_TPS=2400 ... AVG_PAYOUT_VND=900000 PAYOUT_AMOUNT_VND=900000 ... ML_P99_MS=95 ML_TIMEOUT_MS=75 node chay/sysd-8-5-lab/02-loi-giai-tham-khao.mjs</code>) và đối chiếu đủ 4 cú lật ngưỡng (sub-accounts <code>4 → 16</code>, pool <code>120/40</code> vs <code>0,80/40</code>, phơi nhiễm <code>2,025 tỉ VND/tháng</code> và timeout p99 <code>137ms → 117ms</code> kích hoạt Fail-Open/Fail-Safe + hồi quy Shadow).</li>
  <li><strong>Lượt 5 (Mốc dự án 8):</strong> Chuyển thể thành <code>my-system-design-portfolio/prototypes/08-chapter8-payments-wallets.mjs</code> cho đề tài đã đăng ký của bạn, lưu <code>08-chapter8-payments-wallets.txt</code>, hoàn thiện <code>docs/08-payments-and-wallets.md</code> + <code>ADR-009</code> và chạy <code>git tag milestone-8</code>.</li>
</ol><p><strong>Đạt khi:</strong> <code>01-khung-bat-dau.mjs</code> phơi bày đủ 4 cửa đỏ; <code>02-loi-giai-tham-khao.mjs</code> in <code>[TONG KET] TAT CA 4 CUA LAB 8 (CRAFTPAY) DEU DAT!</code> ở cả lần chạy mặc định lẫn stress (<code>Drift=0</code> trên Cửa 1–3, <code>refund_requests=1</code> &amp; <code>manualReview=1</code> ở Cửa 2, <code>clearing=0</code> &amp; <code>STALE_LOCK_REJECTED</code> + <code>P1=4</code> ở Cửa 3, <code>EXTERNAL_ANCHOR_MISMATCH</code> &amp; <code>ROLLING_24H_LIMIT_EXCEEDED</code> &amp; giữ cứng <code>BLOCK</code> ở Cửa 4); và kho dự án của bạn đã có thẻ <code>git tag milestone-8</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Double-Entry Ledger &amp; Penny Allocation (sổ cái bút toán kép &amp; chia đồng lẻ)</span><span class="v">Nhật ký tài chính chỉ ghi thêm nơi mọi giao dịch cân <code>SUM(DEBIT) === SUM(CREDIT)</code> bằng số nguyên dương đơn vị nhỏ nhất và chia đều phần dư để không đồng nào bốc hơi.</span></div>
  <div class="kv"><span class="k">Hot Account Sub-Accounts (tài khoản con chia tải)</span><span class="v">Tách một tài khoản phí/doanh thu nóng thành <code>N</code> ngăn (luỹ thừa của 2) để nhân thông lượng khoá dòng PostgreSQL vượt trần <code>1000 / lock_hold_ms</code>.</span></div>
  <div class="kv"><span class="k">PaymentIntent vs PaymentAttempt &amp; SAVEPOINT (đơn thanh toán vs lượt quẹt &amp; điểm lưu phụ)</span><span class="v">Tách đơn hàng khỏi từng lần gọi cổng và bọc lệnh chốt trong <code>SAVEPOINT</code> để bắt <code>uq_one_succeeded_attempt</code> chuyển thu trùng sang tự động hoàn mà không huỷ giao dịch webhook.</span></div>
  <div class="kv"><span class="k">Atomic Phases, Recovery Points &amp; Fencing Token (pha nguyên tử, điểm khôi phục &amp; thẻ rào)</span><span class="v">Chốt <code>LEDGER_RESERVED</code> kèm khoá hạ nguồn <code>payout:&lt;id&gt;</code> trước khi gọi ngân hàng, rồi gài <code>lock_token</code> ở Pha 3 để worker cũ không ghi đè lên lượt tiếp quản.</span></div>
  <div class="kv"><span class="k">3-Way Reconciliation &amp; 23:55 Cutoff (đối soát 3 chiều &amp; mốc giờ chốt)</span><span class="v">Đối chiếu hằng ngày Sổ cái nội bộ ↔ Báo cáo quyết toán Cổng ↔ Sao kê Ngân hàng, tách lệch T+1 sau giờ chốt khỏi cảnh báo P1 (T+2, chargeback, lệch lô, thiếu sao kê).</span></div>
  <div class="kv"><span class="k">Hash Chain + External WORM Anchor (chuỗi băm + mốc neo WORM ngoài)</span><span class="v">Nối băm SHA-256 theo <code>chain_seq</code> đơn điệu và xuất đầu chuỗi sang kho Ghi-một-lần-Đọc-nhiều ở tài khoản tách biệt để bắt ngay cả superuser viết lại lịch sử.</span></div>
  <div class="kv"><span class="k">Dual-Window KYC Limits (hạn mức KYC hai cửa sổ)</span><span class="v">Ép đồng thời trần Ngày lịch UTC+7 và Cửa sổ trượt 24 giờ bằng cơ chế nguyên tử <code>Reserve → Settle / Release</code> để chặn lỗi đua TOCTOU lẫn bùng nổ nửa đêm 23:59/00:00.</span></div>
  <div class="kv"><span class="k">Direction-Aware Degradation &amp; Shadow Mode (suy giảm theo chiều dòng tiền &amp; chế độ bóng)</span><span class="v">Xử lý ML timeout bằng Fail-Open cho đơn mua nhỏ vào và Fail-Safe (<code>liability:risk_hold</code>) cho chi tiền ra, giữ cứng <code>BLOCK</code> cục bộ và chạy thử luật mới song song không chặn khách thật.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Dịch chuyển tiền thật cần 4 cửa liên hoàn, không thể trông vào một giao dịch may mắn:</strong> Một sổ cái cân bằng vẫn mất tiền nếu webhook thu trùng, worker chi tiền lặp khi sập container, hay nội gián sửa lén nhật ký kiểm toán.</li>
  <li><strong>Bút toán kép + số nguyên + sub-accounts chốt chặt Cửa 1:</strong> Xoá sạch trôi float/mất đồng lẻ, chặn đủ 5 kiểu phá hoại ngay tầng CSDL với <code>Drift = 0</code>, mở rộng tài khoản nóng <code>4 → 16</code> sub-accounts và hạ <code>78,9%–88,8%</code> chi phí lưu 5 năm nhờ phân tầng R2.</li>
  <li><strong>Đóng DB tx trước HTTP + tách Intent/Attempt chốt chặt Cửa 2:</strong> Hạ nhu cầu pool flash-sale từ <code>54–120</code> kết nối xuống <code>0,36–0,80</code>, chặn lạm dụng Redirect/HMAC/replay, bắt thu trùng bằng <code>SAVEPOINT</code> tự động hoàn và đưa Late Webhook vào <code>MANUAL_REVIEW</code>.</li>
  <li><strong>Pha nguyên tử trên PostgreSQL + đối soát 3 chiều chốt chặt Cửa 3:</strong> Giữ idempotency chung ACID và rẻ hơn Redis RAM <code>56,2×</code>, triệt tiêu phơi nhiễm chi trùng của bản naive (<code>540 triệu/tháng</code> ở tải thường, <code>2,025 tỉ/tháng</code> ở tải stress) về <code>0</code> khi container chết <code>Exited (137)</code> bằng <code>payout:&lt;id&gt;</code> + fencing <code>lock_token</code>, và bắt đủ 4 nhóm lệch P1 với tốc độ hàng triệu dòng/giây trong RAM.</li>
  <li><strong>Kiểm toán neo WORM + hạn mức kép + gian lận theo chiều dòng tiền chốt chặt Cửa 4:</strong> Vạch trần cả superuser viết lại chuỗi băm, chặn bùng nổ <code>00:00:15</code>, giữ p99 dưới <code>120 ms</code> nhờ timeout cứng <code>75 ms</code> cho ML (<code>&lt;= 120 − 42 = 78 ms</code>) kể cả khi ML chậm lên <code>95 ms</code> và phát hiện hồi quy bằng Shadow Mode trước khi bật thật.</li>
  <li><strong>Mốc dự án 8 biến Chương 8 thành bằng chứng portfolio:</strong> Hoàn thiện <code>docs/08-payments-and-wallets.md</code>, prototype chạy thật + tệp <code>.txt</code>, <code>ADR-009</code> và gắn thẻ <code>git tag milestone-8</code> cho đề tài của chính bạn.</li>
</ul>

<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Thiết kế mẫu production cho Pha nguyên tử (Atomic Phases), Điểm khôi phục (Recovery Points), lưu khoá idempotency chung CSDL ACID và thử lại an toàn.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức PostgreSQL — Explicit Locking</span><span class="lc-sub">Tài liệu gốc về khoá mức dòng (FOR UPDATE), thứ tự khoá chống deadlock và kiểm soát đồng thời cho sổ cái lẫn hạn mức ngày.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders' Library (xem bài: Timeouts, retries, and backoff with jitter)</span><span class="lc-sub">Phân tích chuyên sâu của Marc Brooker về giới hạn độ trễ gọi dịch vụ ngoài, tránh bão retry và kết hợp thử lại với tính luỹ đẳng.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Cloudflare R2</span><span class="lc-sub">Tài liệu chính thức về lưu trữ đối tượng miễn phí băng thông ra (egress) cho phân tầng kho lạnh 48–54 tháng của sổ cái, webhook và nhật ký kiểm toán.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/rate-limiters" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Scaling Your API with Rate Limiters</span><span class="lc-sub">Kinh nghiệm thực chiến tách lớp giới hạn tần suất request khỏi kiểm soát rủi ro tài chính và giữ ổn định hệ thống dưới đỉnh tải lạm dụng.</span></span>
</a>
</div>
`,
    },
    {
      title: "8.6 — Chapter 8 quiz|||8.6 — Kiểm tra Chương 8",
      slug: "sysd-8-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 8 (Thanh toán và ví): sổ cái bút toán kép số nguyên dương ISO 4217 & bút toán đảo, nút thắt Hot Account & phân tầng lưu trữ R2 5 năm, máy trạng thái Intent/Attempt & Định luật Little + chống Double Capture, adapter đa cổng VNPay/Stripe & Active Poller + Late Webhook, idempotency đầu-cuối trên PostgreSQL ACID với Pha nguyên tử + fencing lock_token, đối soát 3 chiều hằng ngày theo mốc 23:55 & leo thang T+2 P1, nhật ký kiểm toán chuỗi băm + bucket có khoá lưu giữ (R2 Bucket Locks / S3 Object Lock) & hạn mức tiền 2 cửa sổ, và móc chống gian lận tiền phê duyệt với ngân sách độ trễ đồng bộ 120 ms, kinh tế False Positive, suy giảm theo chiều dòng tiền và Shadow Mode.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.6 · Chapter 8 Quiz</span>
<h2>Verify your Chapter 8 instincts: double-entry ledgers, payment state machines, end-to-end idempotency, and audit/fraud hooks</h2>
<p class="lead">Eight production-scenario questions testing how you connect every layer of Chapter 8 — append-only double-entry ledgers and Hot Account sharding, asynchronous payment state machines across multiple gateways, end-to-end payout idempotency with Daily 3-Way Reconciliation, and tamper-evident audit trails with dual-window daily money limits and pre-authorization fraud hooks. You have 12 minutes; choose by failure modes, measured trade-offs, and financial invariants rather than memorizing numbers.</p>

<div class="callout ok"><p><strong>Target: at least 7/8.</strong> The questions follow the exact order of Chapter 8 (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1 Double-Entry Ledger Design</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2 Payment State Machines &amp; External Providers</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3 Idempotency, Reconciliation &amp; Exactly-Once Money Movement</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4 Audit Trails, Limits &amp; Fraud Hooks</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">8.5 Lab 8 &amp; Milestone 8</a>). Every explanation links back to the exact lesson to review before you move on to anti-double-booking ticket systems in <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Chapter 9</a>.</p></div>

<h3>Mental model: one VND across Chapter 8 (8.1 &rarr; 8.4)</h3>
<p>Follow a single 1 VND coin from user request to nightly bank verification before starting the quiz:</p>
<pre><code class="language-text">[User Wallet]
     |
     v  (8.4 Pre-Auth Gate: &lt;= 120 ms latency budget, dual-window limits)
[Fraud Hook + Reserve UTC+7 &amp; Rolling-24h Cap]
     |
     v  (8.1 Source of Truth: integer minor units, SUM(DEBIT) === SUM(CREDIT))
[Append-Only Double-Entry Ledger + O(1) account_balances + Hot Sub-Accounts]
     |
     +---&gt; Incoming Pay-In (8.2): [Intent -&gt; Attempt] -&gt; Close DB tx -&gt; Gateway HTTP
     |                                    ^
     |                          Signed Webhook / Active Poller (+ SAVEPOINT)
     |
     +---&gt; Outgoing Payout (8.3): [Atomic Phases: STARTED -&gt; LEDGER_RESERVED]
                                          -&gt; Bank call (deterministic payout:&lt;id&gt;)
                                          -&gt; FINISHED / REVERSED (+ fencing lock_token)
                                          |
                                          v  (8.3 + 8.4 Post-Facto Verification)
                     [Daily 3-Way Recon (23:55 cutoff) + SHA-256 Audit &amp; WORM Anchor]</code></pre>

<p><strong>Everyday analogy — a four-lock bank vault and nightly cash-register close:</strong></p>
<ul>
  <li><strong>Lock 1 · Pen-only accounting book (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1 Ledger</a>):</strong> Never use correction fluid on past balances. Every coin leaves one column and enters another in whole units so debits equal credits, while busy fee counters split into multiple drawers (sub-accounts) to avoid queues.</li>
  <li><strong>Lock 2 · Order ticket &amp; signed POS slip (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2 State Machine</a>):</strong> Never hand out goods just because a customer walked back from the card terminal (browser Redirect). Close the vault door before making phone calls (Little&apos;s Law), and trust only the bank&apos;s signed receipt (HMAC webhook) or a callback check (Active Poller).</li>
  <li><strong>Lock 3 · Numbered transfer voucher &amp; nightly 3-way close (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3 Idempotency &amp; Recon</a>):</strong> Stamp a permanent voucher ID on every payout so a power cut mid-transfer never wires money twice, then match the vault book against both the gateway report and the real bank statement every morning.</li>
  <li><strong>Lock 4 · Offsite security seal &amp; withdrawal guard (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4 Audit, Limits &amp; Fraud</a>):</strong> Mail a cryptographic seal to a separate retention-locked vault so even the vault manager cannot rewrite history, cap both calendar-day and rolling-24h withdrawals, and hold suspicious transfers before cash leaves the building.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">8.1</span><div class="lz-nbody"><div class="lz-ntitle">Source of Truth &rarr; Double-Entry Ledger &amp; Hot Accounts</div><div class="lz-nsub">Positive integer minor units (ISO 4217) + Penny Allocation, zero-sum <code>SUM(DEBIT) === SUM(CREDIT)</code> via <code>DEFERRABLE INITIALLY DEFERRED</code> trigger, append-only <code>ledger_entries</code> + O(1) <code>account_balances</code> in the same ACID tx, Reversals guarded by partial <code>UNIQUE WHERE reversal_kind = &apos;FULL&apos;</code>, Hot Account sub-accounts, and 12m PG + 48m R2 tiering.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8.2</span><div class="lz-nbody"><div class="lz-ntitle">External Gateways &rarr; Intent/Attempt State Machine &amp; Adapters</div><div class="lz-nsub">Close DB tx (~8 ms) before calling gateway HTTP (Little&apos;s Law), separate <code>payment_intents</code> from <code>payment_attempts</code>, treat browser Redirect as read-only polling, verify HMAC + amount + replay defenses, catch Double Capture (<code>23505</code>) inside <code>SAVEPOINT</code> &rarr; <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>, run Active Poller on <code>UNKNOWN_TIMEOUT</code>, and escalate late webhooks after <code>EXPIRED</code> to <code>MANUAL_REVIEW</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8.3</span><div class="lz-nbody"><div class="lz-ntitle">End-to-End Consistency &rarr; Atomic Phases &amp; 3-Way Reconciliation</div><div class="lz-nsub">Store <code>idempotency_keys</code> in the SAME ACID PostgreSQL as the ledger (unpartitioned <code>PK(scope_key)</code> or split payload table), run <code>STARTED &rarr; LEDGER_RESERVED</code> (<code>liability:payout_clearing</code>) &rarr; bank call with deterministic <code>payout:&lt;id&gt;</code> &rarr; <code>FINISHED/REVERSED</code> + Outbox with fencing <code>lock_token</code>, and run Daily 3-Way Reconciliation (<code>23:55</code> cutoff, T+2 P1 escalation, never auto-deleting <code>MISSING_IN_STATEMENT</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">8.4</span><div class="lz-nbody"><div class="lz-ntitle">Defense in Depth &rarr; WORM Audit, Dual-Window Limits &amp; Fraud Hooks</div><div class="lz-nsub">Redact CVV/PAN, serialize SHA-256 hash chains via <code>audit_chain_tips FOR UPDATE</code> + separate-account retention-locked bucket (R2 Bucket Locks or AWS S3 Object Lock), enforce calendar UTC+7 + rolling-24h money limits via <code>account_limit_locks FOR UPDATE</code> + <code>Reserve &rarr; Settle/Release</code>, and score risk under a <code>&lt;= 120 ms</code> sync latency budget with direction-aware degradation, <code>liability:risk_hold</code>, and Shadow Mode.</div></div></div>
</div>

<h3>How companies do it &amp; real-world connection (<code>cuongthai.com</code> / LabFlow / CraftPay)</h3>
<div class="note-ct">
  <p><strong>From one 6 GB VPS (<code>cuongthai.com</code>) to LabFlow, CraftPay, Stripe, and industry postmortems:</strong> On <code>cuongthai.com</code> today (Cloudflare &rarr; nginx &rarr; Express/TypeScript + PostgreSQL + Redis + Cloudflare R2 on one 6 GB VPS), a 1:1 point wallet (1 point = 1 VND) needs only <code>4.0 GiB</code> over 5 years on the existing PostgreSQL instance (<strong>8.1</strong>). Real operational behaviors and incidents reinforce each Chapter 8 safeguard: Cloudflare&apos;s default <code>125 s</code> HTTP <code>524</code> proxy timeout explains why checkout cannot wait synchronously, and on <strong>18/08/2026</strong> a wrong Dockerfile left the API returning <code>502</code> for ~7 minutes — had payment webhooks arrived during that outage they would have been lost, which is why payments need webhook retries plus an Active Poller (<strong>8.2</strong>). The <strong>19–20/08/2026</strong> duplicate release incident (two runs building the same release) shows why duplicate execution needs hard locks; similarly in mechanism, any container killed mid-flight (such as an <code>Exited (137)</code> crash) can trigger a duplicate bank transfer on retry unless payouts use Atomic Phases + deterministic downstream keys + fencing tokens (<strong>8.3</strong>). Meanwhile, <code>cuongthai.com</code>&apos;s two-tier daily AI spend caps mirror <strong>8.4</strong>&apos;s money limits and hard kill switches (while the separate <strong>10/10/2026</strong> incident — local dev tests touching production R2 and sending real emails — is a dev/prod environment isolation lesson: separate R2 keys and sandboxed email, never sharing production credentials in dev). At industry scale, <strong>Stripe</strong>&apos;s Atomic Phases &amp; Recovery Points, <strong>Synapse (2024)</strong> — where ledgers failed to match partner banks, leaving tens of millions of USD unreconciled (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>; CFPB / U.S. Bankruptcy Court records) — and <strong>Unlimited Operations (2012–2013)</strong> — ~$45M withdrawn via ATM after card limits were disabled (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Lesson 8.4</a>; U.S. DOJ records) — all reinforce the same rule: money must never be lost, invented, or left unreconciled.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>8.1 Double-Entry Ledger &amp; Reversals:</strong> I can model 5 account types in positive integer minor units (ISO 4217) with Penny Allocation, enforce <code>SUM(DEBIT) === SUM(CREDIT)</code> at <code>COMMIT</code>, keep <code>ledger_entries</code> append-only while updating O(1) <code>account_balances</code> in the same ACID tx, and guard full refunds via partial <code>UNIQUE (refund_of_tx_id) WHERE reversal_kind = &apos;FULL&apos;</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>).</li>
  <li><strong>8.1 Hot Accounts &amp; 5-Year Storage:</strong> I can compute the single-row lock ceiling (<code>1000 / lock_hold_ms</code>), split hot revenue/fee accounts into <code>N</code> sub-accounts with power-of-2 headroom for uneven skew (or async rollup when non-negative checks are unnecessary), and tier &gt;12-month monthly ledger partitions onto compressed Cloudflare R2 with closing checkpoints (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Lesson 8.1</a>).</li>
  <li><strong>8.2 Payment State Machine &amp; Multi-Gateway Races:</strong> I can prevent DB pool exhaustion with Little&apos;s Law (closing the DB tx before gateway HTTP), separate <code>payment_intents</code> from <code>payment_attempts</code>, keep browser Redirect read-only, catch Double Capture (<code>23505</code>) inside a <code>SAVEPOINT</code> &rarr; <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>, normalize VNPay (<code>&times;100</code>) vs Stripe VND (<code>&times;1</code>), respect Stripe&apos;s 30-minute minimum <code>expires_at</code> + <code>checkout.sessions.expire</code>, rescue <code>UNKNOWN_TIMEOUT</code> via Active Poller, and route late webhooks after <code>EXPIRED</code> to <code>MANUAL_REVIEW</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Lesson 8.2</a>).</li>
  <li><strong>8.3 End-to-End Idempotency:</strong> I can explain why <code>idempotency_keys</code> belongs in the SAME ACID PostgreSQL as the ledger (not Redis RAM), why partitioning with <code>PK(scope_key, created_at)</code> breaks global uniqueness, and how Atomic Phases (<code>STARTED &rarr; LEDGER_RESERVED &rarr; FINISHED/REVERSED</code>), <code>liability:payout_clearing</code>, deterministic downstream key <code>payout:&lt;id&gt;</code>, fencing <code>lock_token</code>, and Transactional Outbox prevent double payouts across mid-flight container crashes (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>).</li>
  <li><strong>8.3 Daily 3-Way Reconciliation:</strong> I can reconcile <code>Ledger &harr; Gateway &harr; Bank</code> around a <code>23:55</code> cutoff with <code>pending_cutoff_carryover</code> (T+1 <code>INFO</code> &rarr; T+2 <code>STALE_UNSETTLED_T2</code> P1), apply guarded idempotent auto-heal only to verified <code>MISSING_IN_LEDGER</code>, and freeze + page P1 without ever auto-deleting <code>MISSING_IN_STATEMENT</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Lesson 8.3</a>).</li>
  <li><strong>8.4 Audit Trails, Dual-Window Limits &amp; Fraud Hooks:</strong> I can combine PII/CVV redaction, DB triggers, <code>audit_chain_tips</code> SHA-256 chaining, and a separate-account retention-locked WORM anchor (R2 Bucket Locks or AWS S3 Object Lock) to catch superuser rewrites; prevent concurrent race overspends and midnight bursts with dual-window UTC+7 + rolling-24h <code>Reserve &rarr; Settle/Release</code> under <code>account_limit_locks FOR UPDATE</code>; and keep sync fraud scoring within a <code>&lt;= 120 ms</code> additive latency budget using direction-aware degradation, <code>liability:risk_hold</code>, generic client errors, and Shadow Mode (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Lesson 8.4</a>).</li>
</ul>

<h3>Quick jargon decoder (1-line refreshers)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ISO 4217 minor units &amp; Penny Allocation (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a>)</span><span class="v">Storing money as positive integers in the smallest currency unit (VND=0 decimals, USD=2 cents) and distributing integer division remainders (e.g., <code>[33334, 33333, 33333]</code>) so totals never lose 1 VND.</span></div>
  <div class="kv"><span class="k"><code>DEFERRABLE INITIALLY DEFERRED</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a>)</span><span class="v">PostgreSQL constraint trigger mode that checks <code>SUM(DEBIT) === SUM(CREDIT)</code> once at <code>COMMIT</code> instead of after each individual row insert.</span></div>
  <div class="kv"><span class="k">Intent vs Attempt &amp; <code>SAVEPOINT</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a>)</span><span class="v">One order&apos;s payment goal (<code>payment_intent</code>) can spawn multiple gateway tries (<code>payment_attempts</code>); a SQL <code>SAVEPOINT</code> rolls back just a unique violation (<code>23505</code>) on a second capture without aborting the outer transaction so it can record <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>.</span></div>
  <div class="kv"><span class="k">Atomic Phases &amp; Fencing <code>lock_token</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>)</span><span class="v">Committing durable recovery points (<code>STARTED &rarr; LEDGER_RESERVED &rarr; FINISHED</code>) around external bank calls, where every DB update checks <code>WHERE lock_token = $token</code> so a zombie worker waking from a 40 s GC pause cannot overwrite a new worker&apos;s work.</span></div>
  <div class="kv"><span class="k">3-Way Reconciliation &amp; <code>23:55</code> Cutoff (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>)</span><span class="v">Matching Internal Ledger, Gateway Settlement Report, and real Bank Statement daily; transactions after cutoff wait in <code>pending_cutoff_carryover</code> (T+1) and escalate to P1 if still unsettled at T+2.</span></div>
  <div class="kv"><span class="k">External WORM Anchor (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a>)</span><span class="v">Periodically shipping the latest <code>audit_logs</code> SHA-256 tip hash to a separate-account retention-locked bucket (R2 Bucket Locks, or AWS S3 Object Lock) so even a DB superuser rewriting the entire internal chain is caught (<code>EXTERNAL_ANCHOR_MISMATCH</code>).</span></div>
  <div class="kv"><span class="k">Dual-Window <code>Reserve &rarr; Settle/Release</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a>)</span><span class="v">Checking BOTH calendar-day (UTC+7) and rolling-24h money caps inside one locked transaction before calling the bank (preventing read-then-write race overspends and midnight bursts), then settling on success or releasing quota on bank failure.</span></div>
  <div class="kv"><span class="k">Shadow Mode &amp; <code>liability:risk_hold</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a>)</span><span class="v">Running candidate fraud rules silently alongside live rules to measure false-positive regressions before rollout, and parking funds pending <code>MANUAL_REVIEW</code> in a balanced suspense account (<code>liability:risk_hold</code>) with an expiry worker.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Five Chapter 8 architecture reflexes that cost the most points.</strong> First, storing balances in <code>FLOAT</code> or mutating <code>UPDATE users SET balance = ...</code> without an append-only ledger, deleting rows on refund instead of writing Reversals, or enlarging <code>max_connections</code> to &quot;fix&quot; a Hot Account row lock (more connections just wait behind the same <code>1000 / lock_hold_ms</code> ceiling). Second, holding a PostgreSQL transaction open across a 1,000 ms gateway HTTP call (exhausting the pool via Little&apos;s Law), crediting wallets on browser Redirect, setting Stripe Checkout Session <code>expires_at</code> to 15 minutes (below Stripe&apos;s 30-minute minimum) or dropping late webhooks after <code>EXPIRED</code> instead of routing to <code>MANUAL_REVIEW</code>, or treating <code>UNKNOWN_TIMEOUT</code> as <code>FAILED</code>. Third, storing 30-day payout <code>idempotency_keys</code> only in Redis RAM (no ACID with the ledger, eviction risk, 56.2&times; pricier than PG SSD), partitioning <code>idempotency_keys</code> with <code>PRIMARY KEY (scope_key, created_at)</code> (losing global uniqueness across partitions!), caching HTTP responses only <em>after</em> calling the bank, or auto-deleting <code>MISSING_IN_STATEMENT</code> during reconciliation. Fourth, trusting DB triggers and an internal-only SHA-256 hash chain against a compromised superuser (without an External WORM Anchor in a retention-locked bucket), checking calendar-day limits without a rolling-24h window (2&times; midnight burst in 15 s), or using <code>INSERT ... ON CONFLICT DO UPDATE ... WHERE</code> (the <code>WHERE</code> clause does NOT run on the first <code>INSERT</code> of the day!). Fifth, running an ML fraud scorer with no hard timeout inside the sync budget, applying Fail-Open to outgoing bank payouts or downgrading local <code>BLOCK</code>s on ML timeout, leaking exact fraud rules in client error text, or turning on strict thresholds without Shadow Mode.</p></div>

<h3>Chapter 8 map at a glance</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">8.1 · Ledger</span><span class="lz-t">Double-Entry &amp; Hot Shards</span><span class="lz-d">Positive integer ISO 4217 minor units, zero-sum append-only <code>ledger_entries</code> + O(1) <code>account_balances</code>, Reversals, Hot Account sub-accounts, and R2 archive.</span></div>
  <div class="lz-step"><span class="lz-k">8.2 · Checkout</span><span class="lz-t">State Machine &amp; Gateways</span><span class="lz-d">Close DB tx before HTTP (Little&apos;s Law), Intent vs Attempt, HMAC webhooks + <code>SAVEPOINT</code> Double Capture guard, Adapters, Active Poller, and Late Webhook review.</span></div>
  <div class="lz-step"><span class="lz-k">8.3 · Consistency</span><span class="lz-t">Idempotency &amp; 3-Way Recon</span><span class="lz-d">ACID PG <code>idempotency_keys</code>, Atomic Phases (<code>payout_clearing</code> + deterministic key + fencing), Transactional Outbox, and Daily 3-Way Reconciliation (<code>23:55</code> / T+2 P1).</span></div>
  <div class="lz-step"><span class="lz-k">8.4 · Controls</span><span class="lz-t">Audit, Limits &amp; Fraud</span><span class="lz-d">PII redaction + SHA-256 chain + retention-locked WORM Anchor (R2 Bucket Locks / S3 Object Lock), dual-window UTC+7 + 24h <code>Reserve/Settle/Release</code>, and <code>&lt;= 120 ms</code> 4-tier fraud hook with Shadow Mode.</span></div>
  <div class="lz-step"><span class="lz-k">8.5 &rarr; 9.1</span><span class="lz-t">Lab 8, Milestone 8 &amp; Ch. 9</span><span class="lz-d">Pass the 4-gate CraftPay audit and tag <code>milestone-8</code>, pass this 8-question quiz, then move to Chapter 9 for flash-sale ticket booking without double-booking.</span></div>
</div>

<h3>What an interviewer will ask (Chapter 8 synthesis)</h3>
<div class="callout warn">
  <p>After the 8 multiple-choice questions, practice answering these three open-ended synthesis prompts out loud (3–5 minutes each) — interviewers test how tightly you connect ledger invariants, asynchronous gateways, crash-safe payouts, and risk controls into one cohesive financial core:</p>
  <ol>
    <li><strong>&quot;Design a wallet &amp; checkout system supporting VNPay and Stripe VND for a flash sale (1,200 tx/s) where money can never be lost, double-credited, or stall the DB pool.&quot;</strong>
      <br><em>Strong structure:</em> (1) Double-entry append-only <code>ledger_entries</code> with positive <code>BIGINT</code> ISO 4217 minor units, <code>DEFERRABLE INITIALLY DEFERRED</code> zero-sum trigger, O(1) <code>account_balances</code> in the same ACID tx, and <code>N</code> sub-accounts for the hot fee/revenue row (citing <code>1000 / lock_hold_ms</code> plus power-of-2 headroom for uneven skew); (2) close DB tx (~8 ms) BEFORE calling gateway HTTP (Little&apos;s Law avoids exhausting pool 30 at 1,000 ms latency); (3) separate <code>payment_intents</code> and <code>payment_attempts</code>, keep browser Redirect read-only, normalize VNPay (<code>&times;100</code>) vs Stripe VND (<code>&times;1</code>) inside Adapters, catch Double Capture (<code>23505</code>) inside <code>SAVEPOINT</code> &rarr; <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>, respect Stripe&apos;s 30-min min <code>expires_at</code> + <code>checkout.sessions.expire</code>, run Active Poller on <code>UNKNOWN_TIMEOUT</code>, and route late webhooks after <code>EXPIRED</code> to <code>MANUAL_REVIEW</code>.</li>
    <li><strong>&quot;A backend container dies mid-flight (<code>Exited 137</code>) right after calling a bank payout API, and the client retries with the same key. How do you guarantee effectively-once payouts and prove every morning that your books match real cash?&quot;</strong>
      <br><em>Strong structure:</em> (1) Store <code>idempotency_keys</code> in the SAME ACID PostgreSQL as the ledger (unpartitioned <code>PK(scope_key)</code> + batched cleanup, avoiding both Redis non-ACID eviction and partitioned-PK uniqueness loss); (2) execute Atomic Phases: <code>STARTED &rarr; LEDGER_RESERVED</code> (moving funds into <code>liability:payout_clearing</code>) &rarr; bank call with deterministic downstream key <code>payout:&lt;id&gt;</code> &rarr; <code>FINISHED</code> (or <code>REVERSED</code> via Reversal entries) + Transactional Outbox, guarded by fencing <code>lock_token</code> (<code>changes === 1</code>) so stale workers waking after GC pause cannot corrupt state; (3) run Daily 3-Way Reconciliation (<code>Ledger &harr; Gateway &harr; Bank</code>) around the <code>23:55</code> cutoff, carry T+1 timing diffs to <code>pending_cutoff_carryover</code> (escalating to P1 <code>STALE_UNSETTLED_T2</code> at T+2), guard auto-heal strictly to verified <code>MISSING_IN_LEDGER</code>, and never auto-delete <code>MISSING_IN_STATEMENT</code> (Synapse 2024 lesson).</li>
    <li><strong>&quot;How do you stop an attacker from draining a wallet via concurrent requests at 23:59:50 / 00:00:05, detect a compromised DB admin editing audit history, and score fraud in &lt; 120 ms without blocking 15,000 real buyers a month?&quot;</strong>
      <br><em>Strong structure:</em> (1) Redact CVV/PAN before writing <code>audit_logs</code>, enforce append-only via separated roles + triggers, chain rows with <code>audit_chain_tips FOR UPDATE</code> + <code>chain_seq</code> SHA-256, and ship periodic tip hashes to a separate-account retention-locked bucket (R2 Bucket Locks or AWS S3 Object Lock) to catch superuser chain rewrites; (2) enforce BOTH calendar-day (UTC+7) and rolling-24h money caps inside the same ACID tx using <code>account_limit_locks FOR UPDATE</code> + <code>INSERT (0,0) ON CONFLICT DO NOTHING</code> + conditional <code>UPDATE ... WHERE</code> (<code>Reserve &rarr; Settle/Release</code>) plus an independent <code>PLATFORM_GLOBAL</code> kill switch (Unlimited Operations ~$45M ATM heist lesson); (3) put a hard timeout (75–100 ms) on the ML scorer inside the <code>&lt;= 120 ms</code> sync latency budget, degrade by money direction (Fail-Open with local guardrails for low-risk IN purchases vs Fail-Safe <code>MANUAL_REVIEW</code> booking <code>liability:risk_hold</code> for OUT payouts, never downgrading local <code>BLOCK</code>), use 4 tiers with generic client errors, and validate every rule change in Shadow Mode first.</li>
  </ol>
</div>

<h3>Missed a question? Jump straight to the lesson</h3>
<table>
  <thead>
    <tr><th>Quiz questions</th><th>Topic tested</th><th>Review lesson</th></tr>
  </thead>
  <tbody>
    <tr><td>Q1 &amp; Q2</td><td>Double-entry invariants, ISO 4217 integer minor units, append-only + Reversals, O(1) balance cache, Hot Account ceiling &amp; 5-year R2 tiering</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1 Double-Entry Ledger Design</a></td></tr>
    <tr><td>Q3 &amp; Q4</td><td>Little&apos;s Law DB pool, Intent vs Attempt, Redirect vs Webhook, <code>SAVEPOINT</code> Double Capture, VNPay/Stripe Adapters, 30m Stripe expiry, Active Poller &amp; Late Webhook</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2 Payment State Machines &amp; External Providers</a></td></tr>
    <tr><td>Q5 &amp; Q6</td><td>ACID PG <code>idempotency_keys</code> vs Redis, partitioned-PK trap, Atomic Phases + fencing <code>lock_token</code>, Outbox, Daily 3-Way Reconciliation (<code>23:55</code> / T+2 P1 / Synapse 2024)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3 Idempotency, Reconciliation &amp; Exactly-Once Money Movement</a></td></tr>
    <tr><td>Q7 &amp; Q8</td><td>Append-only audit SHA-256 chain + retention-locked WORM Anchor (R2 Bucket Locks / S3 Object Lock), dual-window UTC+7 + rolling-24h <code>Reserve/Settle/Release</code>, <code>&lt;= 120 ms</code> fraud hook, False Positive economics, degradation &amp; Shadow Mode</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4 Audit Trails, Limits &amp; Fraud Hooks</a></td></tr>
    <tr><td>All (stress tests)</td><td>End-to-end 4-gate CraftPay audit &amp; Milestone 8 (<code>ADR-009</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">8.5 Lab 8 &amp; Milestone 8</a></td></tr>
  </tbody>
</table>

<h3>Review references</h3>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Foundational reference on Atomic Phases, Recovery Points, and storing idempotency records inside the same ACID database as financial state.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Reference on row-level locking (<code>FOR UPDATE</code>), deadlock prevention via canonical lock order, and why Hot Accounts serialize behind one row lock.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library (Timeouts, Retries, and Backoff with Jitter)</span><span class="lc-sub">Official guidance on bounding external call timeouts, avoiding retry storms, and combining retries with idempotency for safe distributed calls.</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Reference on zero-egress object storage for 5-year cold ledger/audit tiering and retention-locked WORM anchors via R2 Bucket Locks (whereas AWS uses S3 Object Lock).</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">API Design 5.1 — Idempotency Keys for POST</span><span class="lc-sub">Review the foundational HTTP idempotency contract extended into crash-safe Atomic Phases and deterministic downstream bank keys in Lesson 8.3.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">API Design 10.6 — Webhook Design (2): Receiver Side</span><span class="lc-sub">Review raw-body HMAC verification, replay defense, and fast acknowledgment extended into payment state machines and Active Polling in Lesson 8.2.</span></span>
</a>
<a class="link-card" href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 11.4 — Row Locks, Lost Updates &amp; Deadlocks</span><span class="lc-sub">Review database row locks and deadlock avoidance underlying Hot Account sub-accounts (8.1), <code>account_limit_locks</code> (8.4), and <code>audit_chain_tips</code> (8.4).</span></span>
</a>
<a class="link-card" href="/courses/authentication/learn?lessonSlug=auth-11-4-nhat-ky-kiem-toan">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Authentication 11.4 — Audit Logs: What to Record and Never Record</span><span class="lc-sub">Review foundational audit logging and secret redaction extended into hash-chained financial audit tables and retention-locked WORM anchors in Lesson 8.4.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.6 · Kiểm tra Chương 8</span>
<h2>Kiểm tra phản xạ Chương 8: sổ cái bút toán kép, máy trạng thái thanh toán, idempotency đầu-cuối và kiểm toán/chống gian lận</h2>
<p class="lead">Tám câu hỏi tình huống thực chiến kiểm tra cách bạn ghép trọn bốn tầng của Chương 8 — từ sổ cái bút toán kép chỉ-ghi-thêm và chia mảnh Hot Account, tới máy trạng thái thanh toán bất đồng bộ đa cổng, idempotency đầu-cuối cho chi tiền kèm đối soát 3 chiều hằng ngày, và nhật ký kiểm toán chống sửa lén kết hợp hạn mức tiền 2 cửa sổ cùng móc chống gian lận tiền phê duyệt. Bạn có 12 phút; hãy chọn theo cơ chế hỏng, đánh đổi có số đo và bất biến tài chính thay vì học vẹt con số.</p>

<div class="callout ok"><p><strong>Mục tiêu: đạt ít nhất 7/8 câu.</strong> Tám câu đi đúng theo thứ tự mạch bài của Chương 8 (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1 Thiết kế sổ cái bút toán kép</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2 Máy trạng thái thanh toán và cổng bên ngoài</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3 Idempotency, đối soát và chuyển tiền đúng một lần</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4 Nhật ký kiểm toán, hạn mức và móc chống gian lận</a> &rarr; <a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">8.5 Lab 8 &amp; Mốc dự án 8</a>). Mỗi lời giải đều gắn sẵn liên kết tới đúng bài cần ôn lại trước khi bạn bước sang bài toán đặt vé chống double-booking ở <a href="/courses/system-design/learn?lessonSlug=sysd-9-1-bai-toan">Chương 9</a>.</p></div>

<h3>Hình dung mạch Chương 8: một đồng VND đi qua 4 lớp bảo vệ (8.1 &rarr; 8.4)</h3>
<p>Theo dõi đường đi của 1 đồng VND từ lúc người dùng bấm lệnh tới lúc chốt đối soát mỗi đêm trước khi làm bài:</p>
<pre><code class="language-text">[Ví người dùng (Wallet)]
     |
     v  (8.4 Tiền phê duyệt: ngân sách độ trễ &lt;= 120 ms, hạn mức 2 cửa sổ)
[Móc chống gian lận + Giữ hạn mức ngày UTC+7 &amp; trượt 24h]
     |
     v  (8.1 Nguồn sự thật: số nguyên nhỏ nhất, SUM(DEBIT) === SUM(CREDIT))
[Sổ cái kép chỉ-ghi-thêm (Ledger) + account_balances O(1) + Hot Sub-Accounts]
     |
     +---&gt; Tiền vào (8.2): [Intent -&gt; Attempt] -&gt; Đóng DB tx -&gt; Gọi HTTP cổng
     |                             ^
     |                   Webhook ký HMAC / Active Poller (+ SAVEPOINT)
     |
     +---&gt; Chi tiền ra (8.3): [Pha nguyên tử: STARTED -&gt; LEDGER_RESERVED]
                                   -&gt; Gọi ngân hàng (khoá payout:&lt;id&gt;)
                                   -&gt; FINISHED / REVERSED (+ fencing lock_token)
                                   |
                                   v  (8.3 + 8.4 Kiểm chứng hậu kiểm)
           [Đối soát 3 chiều (giờ chốt 23:55) + Chuỗi băm Audit &amp; Mốc neo WORM]</code></pre>

<p><strong>Liên tưởng đời thường — kho bạc bốn lớp khoá và sổ chốt két mỗi tối:</strong></p>
<ul>
  <li><strong>Lớp 1 · Sổ cái viết bằng bút mực (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1 Sổ cái</a>):</strong> Không dùng bút xoá sửa số dư cũ; mọi đồng rời cột này đều vào cột kia bằng số nguyên chẵn để tổng Nợ bằng tổng Có, còn quầy thu phí quá đông được tách thành nhiều ngăn kéo (sub-account) khỏi xếp hàng.</li>
  <li><strong>Lớp 2 · Phiếu chờ và biên lai máy POS (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2 Thanh toán</a>):</strong> Không giao hàng chỉ vì khách đi bộ từ quầy thẻ quay lại (browser Redirect); đóng cửa kho trước khi nhấc điện thoại (Định luật Little) và chỉ tin biên lai có chữ ký ngân hàng (HMAC webhook) hoặc chủ động gọi lại hỏi (Active Poller).</li>
  <li><strong>Lớp 3 · Phiếu chi đánh số và chốt két 3 chiều (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3 Idempotency &amp; Đối soát</a>):</strong> Đóng mã phiếu cố định cho từng lệnh chi để sập điện giữa chừng không chuyển tiền hai lần, rồi mỗi sáng khớp sổ két với cả báo cáo cổng lẫn sao kê ngân hàng thật.</li>
  <li><strong>Lớp 4 · Dấu niêm phong gửi kho ngoài và chốt hạn mức (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4 Kiểm toán, Hạn mức &amp; Gian lận</a>):</strong> Gửi mã niêm phong sang kho lưu giữ tách biệt để kể cả thủ kho cũng không sửa lén được lịch sử, chặn cả hạn mức ngày lịch lẫn trượt 24 giờ, và giữ giao dịch khả nghi trước khi tiền ra khỏi cửa.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">8.1</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn sự thật &rarr; Sổ cái bút toán kép &amp; Hot Account</div><div class="lz-nsub">Lưu số nguyên dương ở đơn vị nhỏ nhất (ISO 4217) + Penny Allocation, tổng bằng 0 <code>SUM(DEBIT) === SUM(CREDIT)</code> qua trigger <code>DEFERRABLE INITIALLY DEFERRED</code>, bảng <code>ledger_entries</code> chỉ-ghi-thêm + <code>account_balances</code> O(1) cùng giao dịch ACID, hoàn tiền bằng bút toán đảo kèm partial <code>UNIQUE WHERE reversal_kind = &apos;FULL&apos;</code>, chia mảnh Hot Account và phân tầng 12m PG + 48m R2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8.2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng bên ngoài &rarr; Máy trạng thái Intent/Attempt &amp; Adapter</div><div class="lz-nsub">Đóng giao dịch DB (~8 ms) trước khi gọi HTTP cổng (Định luật Little), tách <code>payment_intents</code> khỏi <code>payment_attempts</code>, giữ Redirect chỉ đọc/poll, xác thực HMAC + số tiền + chống replay, bắt Double Capture (<code>23505</code>) bằng <code>SAVEPOINT</code> &rarr; <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>, chạy Active Poller cứu <code>UNKNOWN_TIMEOUT</code>, và đẩy late webhook sau <code>EXPIRED</code> sang <code>MANUAL_REVIEW</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">8.3</span><div class="lz-nbody"><div class="lz-ntitle">Nhất quán đầu-cuối &rarr; Pha nguyên tử &amp; Đối soát 3 chiều</div><div class="lz-nsub">Lưu <code>idempotency_keys</code> trong CÙNG PostgreSQL ACID với sổ cái (bảng không phân vùng <code>PK(scope_key)</code> hoặc tách bảng payload), chạy <code>STARTED &rarr; LEDGER_RESERVED</code> (<code>liability:payout_clearing</code>) &rarr; gọi ngân hàng bằng khoá xác định <code>payout:&lt;id&gt;</code> &rarr; <code>FINISHED/REVERSED</code> + Outbox kèm fencing <code>lock_token</code>, và đối soát 3 chiều hằng ngày (cutoff <code>23:55</code>, leo thang T+2 P1, cấm tự xoá <code>MISSING_IN_STATEMENT</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">8.4</span><div class="lz-nbody"><div class="lz-ntitle">Phòng thủ nhiều lớp &rarr; Kiểm toán WORM, Hạn mức kép &amp; Chống gian lận</div><div class="lz-nsub">Che CVV/PAN, nối chuỗi SHA-256 qua <code>audit_chain_tips FOR UPDATE</code> + bucket có khoá lưu giữ tách tài khoản (R2 Bucket Locks, hoặc S3 Object Lock trên AWS), khoá hạn mức kép ngày lịch UTC+7 + trượt 24 giờ qua <code>account_limit_locks FOR UPDATE</code> + <code>Reserve &rarr; Settle/Release</code>, và chấm rủi ro trong ngân sách độ trễ đồng bộ <code>&lt;= 120 ms</code> với suy giảm theo chiều dòng tiền, <code>liability:risk_hold</code> và Shadow Mode.</div></div></div>
</div>

<h3>Ở công ty làm thế nào &amp; Liên hệ thực tế (<code>cuongthai.com</code> / LabFlow / CraftPay)</h3>
<div class="note-ct">
  <p><strong>Từ 1 VPS 6 GB (<code>cuongthai.com</code>) tới LabFlow, CraftPay, Stripe và các sự cố ngành thật:</strong> Trên <code>cuongthai.com</code> hiện tại (Cloudflare &rarr; nginx &rarr; Express/TypeScript + PostgreSQL + Redis + Cloudflare R2 trên 1 VPS 6 GB), ví điểm 1:1 (1 điểm = 1 VND) chỉ tốn <code>4,0 GiB</code> trong 5 năm trên chính PostgreSQL sẵn có (<strong>8.1</strong>). Các cơ chế và sự cố vận hành thực tế cho thấy rõ vai trò từng lớp của Chương 8: giới hạn mặc định <code>125 s</code> (lỗi HTTP <code>524</code>) của Cloudflare giải thích vì sao thanh toán không thể giữ request chờ đồng bộ, còn ngày <strong>18/08/2026</strong> API chết <code>502</code> khoảng 7 phút do nhầm Dockerfile — nếu lúc đó có webhook thanh toán đến thì sẽ bị mất, nên hệ thống cần webhook retry kết hợp Active Poller (<strong>8.2</strong>). Sự cố <strong>19–20/08/2026</strong> (hai lượt phát hành dựng chồng nhau) cho thấy thực thi lặp cần khoá cứng; tương tự về cơ chế, bất kỳ container nào chết giữa chừng (như lỗi <code>Exited (137)</code>) đều có thể khiến lần retry chi trùng tiền nếu thiếu Pha nguyên tử + khoá hạ nguồn xác định + fencing token (<strong>8.3</strong>). Trong khi đó, trần tiền AI theo ngày hai mức trên <code>cuongthai.com</code> phản chiếu hạn mức tiền 2 cửa sổ và cầu dao tổng của <strong>8.4</strong> (còn sự cố <strong>10/10/2026</strong> — test máy cá nhân chạm R2 production và gửi email thật — là bài học tách môi trường dev/prod riêng biệt: dùng khoá R2 và hộp cát email riêng, không bao giờ dùng credential production khi test). Ở quy mô ngành, mô hình Pha nguyên tử của <strong>Stripe</strong>, vụ <strong>Synapse (2024)</strong> — sổ không khớp với ngân hàng đối tác, hàng chục triệu USD không đối soát được (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>; hồ sơ CFPB / Tòa án Phá sản Mỹ) — và vụ <strong>Unlimited Operations (2012–2013)</strong> — ~45 triệu USD rút ATM sau khi hạn mức thẻ bị gỡ (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Bài 8.4</a>; hồ sơ U.S. DOJ) — đều nhắc chung một kỷ luật: tiền không được mất, không được tự in thêm và không được bỏ qua khâu đối soát.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>8.1 Sổ cái bút toán kép &amp; Hoàn tiền đảo:</strong> Tôi mô hình hoá được 5 nhóm tài khoản bằng số nguyên dương ở đơn vị nhỏ nhất (ISO 4217) kèm Penny Allocation, giữ <code>SUM(DEBIT) === SUM(CREDIT)</code> lúc <code>COMMIT</code>, giữ <code>ledger_entries</code> chỉ-ghi-thêm đồng thời cập nhật <code>account_balances</code> O(1) cùng giao dịch ACID, và chặn hoàn toàn phần 2 lần bằng partial <code>UNIQUE (refund_of_tx_id) WHERE reversal_kind = &apos;FULL&apos;</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>).</li>
  <li><strong>8.1 Hot Account &amp; Lưu trữ 5 năm:</strong> Tôi tính được trần khoá dòng đơn (<code>1000 / lock_hold_ms</code>), chia tài khoản phí/doanh thu nóng ra <code>N</code> sub-accounts làm tròn lên luỹ thừa 2 có dư địa cho phân bố lệch (hoặc async rollup khi không cần chặn âm), và phân tầng phân vùng sổ cái quá 12 tháng sang Cloudflare R2 nén kèm mốc chốt số dư (closing checkpoint) (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">Bài 8.1</a>).</li>
  <li><strong>8.2 Máy trạng thái thanh toán &amp; Cuộc đua đa cổng:</strong> Tôi ngăn cạn pool DB bằng Định luật Little (đóng giao dịch DB trước khi gọi HTTP cổng), tách <code>payment_intents</code> khỏi <code>payment_attempts</code>, giữ Redirect chỉ đọc/poll, bắt Double Capture (<code>23505</code>) qua <code>SAVEPOINT</code> &rarr; <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>, chuẩn hoá VNPay (<code>&times;100</code>) với Stripe VND (<code>&times;1</code>), tôn trọng hạn tối thiểu 30 phút của Stripe + <code>checkout.sessions.expire</code>, cứu <code>UNKNOWN_TIMEOUT</code> bằng Active Poller và đẩy late webhook sau <code>EXPIRED</code> sang <code>MANUAL_REVIEW</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">Bài 8.2</a>).</li>
  <li><strong>8.3 Idempotency đầu-cuối:</strong> Tôi giải thích được vì sao <code>idempotency_keys</code> phải nằm trong CÙNG PostgreSQL ACID với sổ cái (không phải chỉ Redis RAM), vì sao phân vùng bằng <code>PK(scope_key, created_at)</code> làm mất tính duy nhất toàn cục, và cách Pha nguyên tử (<code>STARTED &rarr; LEDGER_RESERVED &rarr; FINISHED/REVERSED</code>), <code>liability:payout_clearing</code>, khoá hạ nguồn xác định <code>payout:&lt;id&gt;</code>, fencing <code>lock_token</code> và Transactional Outbox chặn chi trùng khi container chết giữa chừng (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>).</li>
  <li><strong>8.3 Đối soát 3 chiều hằng ngày:</strong> Tôi đối soát được <code>Sổ cái &harr; Báo cáo Cổng &harr; Sao kê Ngân hàng</code> quanh mốc giờ chốt <code>23:55</code> với bảng <code>pending_cutoff_carryover</code> (T+1 <code>INFO</code> &rarr; T+2 <code>STALE_UNSETTLED_T2</code> P1), chỉ bật auto-heal có bảo vệ cho <code>MISSING_IN_LEDGER</code> đã xác minh và khoá rút + báo P1 chứ tuyệt đối không tự xoá <code>MISSING_IN_STATEMENT</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">Bài 8.3</a>).</li>
  <li><strong>8.4 Kiểm toán, Hạn mức kép &amp; Chống gian lận:</strong> Tôi kết hợp che PII/CVV, trigger DB, chuỗi băm SHA-256 <code>audit_chain_tips</code> và Mốc neo WORM tách tài khoản (bucket có khoá lưu giữ: R2 Bucket Locks, hoặc S3 Object Lock trên AWS) để bắt superuser sửa lén; chặn đua đọc-rồi-ghi lẫn bùng nổ nửa đêm bằng hạn mức kép ngày lịch UTC+7 + trượt 24 giờ theo cơ chế <code>Reserve &rarr; Settle/Release</code> dưới <code>account_limit_locks FOR UPDATE</code>; và giữ chấm rủi ro đồng bộ trong ngân sách cộng dồn <code>&lt;= 120 ms</code> với suy giảm theo chiều dòng tiền, <code>liability:risk_hold</code>, thông báo lỗi chung và Shadow Mode (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">Bài 8.4</a>).</li>
</ul>

<h3>Giải nghĩa nhanh thuật ngữ dễ vấp (1 dòng / khái niệm)</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Đơn vị nhỏ nhất ISO 4217 &amp; Penny Allocation (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a>)</span><span class="v">Lưu tiền bằng số nguyên dương ở đơn vị nhỏ nhất (VND=0 chữ số thập phân, USD=2 xu) và phân bổ phần dư phép chia nguyên (vd <code>[33334, 33333, 33333]</code>) để tổng không bao giờ bốc hơi 1 VND.</span></div>
  <div class="kv"><span class="k"><code>DEFERRABLE INITIALLY DEFERRED</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1</a>)</span><span class="v">Chế độ constraint trigger của PostgreSQL kiểm tra <code>SUM(DEBIT) === SUM(CREDIT)</code> đúng một lần lúc <code>COMMIT</code> thay vì sau từng dòng <code>INSERT</code> lẻ.</span></div>
  <div class="kv"><span class="k">Intent vs Attempt &amp; <code>SAVEPOINT</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2</a>)</span><span class="v">Một mục tiêu thanh toán đơn hàng (<code>payment_intent</code>) có thể sinh nhiều lượt thử cổng (<code>payment_attempts</code>); <code>SAVEPOINT</code> chỉ rollback riêng lỗi trùng <code>23505</code> ở lượt thu thứ 2 mà không huỷ cả giao dịch để ghi <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>.</span></div>
  <div class="kv"><span class="k">Pha nguyên tử &amp; Fencing <code>lock_token</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>)</span><span class="v">Chốt các điểm khôi phục bền vững (<code>STARTED &rarr; LEDGER_RESERVED &rarr; FINISHED</code>) bọc quanh lệnh gọi ngân hàng, kèm điều kiện <code>WHERE lock_token = $token</code> để worker zombie tỉnh dậy sau khi đứng GC 40 s không ghi đè được worker mới.</span></div>
  <div class="kv"><span class="k">Đối soát 3 chiều &amp; mốc giờ chốt <code>23:55</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3</a>)</span><span class="v">Khớp Sổ cái nội bộ, Báo cáo quyết toán Cổng và Sao kê Ngân hàng thật mỗi ngày; giao dịch sau giờ chốt chờ ở <code>pending_cutoff_carryover</code> (T+1) và tự leo thang P1 nếu T+2 vẫn chưa quyết toán.</span></div>
  <div class="kv"><span class="k">Mốc neo WORM ngoài (External WORM Anchor) (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a>)</span><span class="v">Định kỳ gửi đầu chuỗi băm SHA-256 của <code>audit_logs</code> sang bucket có khoá lưu giữ ở tài khoản tách biệt (R2 Bucket Locks, hoặc S3 Object Lock trên AWS) để bắt cả superuser DB tính lại toàn bộ chuỗi nội bộ (<code>EXTERNAL_ANCHOR_MISMATCH</code>).</span></div>
  <div class="kv"><span class="k">Hạn mức kép <code>Reserve &rarr; Settle/Release</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a>)</span><span class="v">Kiểm CẢ hạn mức ngày lịch (UTC+7) lẫn cửa sổ trượt 24 giờ trong cùng giao dịch có khoá trước khi gọi ngân hàng (chặn đua đọc-rồi-ghi và bùng nổ nửa đêm), rồi chốt khi thành công hoặc trả hạn mức khi ngân hàng từ chối.</span></div>
  <div class="kv"><span class="k">Shadow Mode &amp; <code>liability:risk_hold</code> (<a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4</a>)</span><span class="v">Chạy luật gian lận mới ở chế độ bóng song song luật thật để đo hồi quy chặn nhầm trước khi bật live, và tạm giữ tiền chờ <code>MANUAL_REVIEW</code> trong tài khoản treo cân bằng (<code>liability:risk_hold</code>) kèm worker hết hạn.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Năm phản xạ thiết kế Chương 8 gây mất điểm nhiều nhất.</strong> Thứ nhất, lưu số dư bằng <code>FLOAT</code> hoặc chạy <code>UPDATE users SET balance = ...</code> không có sổ cái chỉ-ghi-thêm, xoá dòng khi hoàn tiền thay vì ghi bút toán đảo, hoặc tăng <code>max_connections</code> để &quot;chữa&quot; khoá dòng Hot Account (thêm kết nối chỉ đứng xếp hàng sau đúng trần <code>1000 / lock_hold_ms</code>). Thứ hai, mở giao dịch PostgreSQL xuyên qua lệnh gọi HTTP cổng 1.000 ms (cạn pool theo Định luật Little), cộng ví ngay ở URL Redirect trình duyệt, đặt hạn <code>expires_at</code> của Stripe Checkout Session xuống 15 phút (nhỏ hơn ngưỡng tối thiểu 30 phút của Stripe) hoặc nuốt im webhook trễ sau <code>EXPIRED</code> thay vì đẩy sang <code>MANUAL_REVIEW</code>, hay coi <code>UNKNOWN_TIMEOUT</code> là <code>FAILED</code>. Thứ ba, giữ 30 ngày <code>idempotency_keys</code> chi tiền chỉ trên Redis RAM (không chung ACID với sổ cái, rủi ro eviction, đắt hơn PG SSD 56,2&times;), phân vùng <code>idempotency_keys</code> với <code>PRIMARY KEY (scope_key, created_at)</code> (mất tính duy nhất toàn cục giữa các phân vùng!), chỉ lưu cache HTTP <em>sau</em> khi gọi ngân hàng, hoặc bật tự xoá <code>MISSING_IN_STATEMENT</code> lúc đối soát. Thứ tư, tin tuyệt đối trigger DB + chuỗi băm SHA-256 chỉ lưu nội bộ trước superuser bị chiếm quyền (bỏ Mốc neo WORM ngoài trên bucket có khoá lưu giữ), chỉ kiểm hạn mức ngày lịch mà bỏ cửa sổ trượt 24 giờ (bùng nổ 2&times; qua mốc 00:00 trong 15 s), hay dùng <code>INSERT ... ON CONFLICT DO UPDATE ... WHERE</code> (nhánh <code>INSERT</code> đầu ngày bỏ qua hoàn toàn mệnh đề <code>WHERE</code>!). Thứ năm, gọi ML chấm gian lận không timeout cứng trong luồng đồng bộ, để Fail-Open cho lệnh chi tiền ra ngân hàng hoặc hạ cấp lệnh đã <code>BLOCK</code> cục bộ khi ML timeout, lộ luật chống gian lận trong thông báo lỗi trả client, hay bật thẳng ngưỡng gắt mà bỏ Shadow Mode.</p></div>

<h3>Ôn nhanh mạch Chương 8</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">8.1 · Sổ cái</span><span class="lz-t">Bút toán kép &amp; Hot Account</span><span class="lz-d">Số nguyên dương ISO 4217, <code>ledger_entries</code> chỉ-ghi-thêm + <code>account_balances</code> O(1), bút toán đảo, chia mảnh Hot Account và kho lạnh R2.</span></div>
  <div class="lz-step"><span class="lz-k">8.2 · Thanh toán</span><span class="lz-t">State Machine &amp; Đa cổng</span><span class="lz-d">Đóng DB tx trước HTTP (Little), tách Intent/Attempt, HMAC webhook + <code>SAVEPOINT</code> chống Double Capture, Adapter, Active Poller và Late Webhook review.</span></div>
  <div class="lz-step"><span class="lz-k">8.3 · Nhất quán</span><span class="lz-t">Idempotency &amp; Đối soát 3 chiều</span><span class="lz-d">PG ACID <code>idempotency_keys</code>, Pha nguyên tử (<code>payout_clearing</code> + khoá xác định + fencing), Outbox và đối soát 3 chiều hằng ngày (<code>23:55</code> / T+2 P1).</span></div>
  <div class="lz-step"><span class="lz-k">8.4 · Kiểm soát</span><span class="lz-t">Kiểm toán, Hạn mức &amp; Gian lận</span><span class="lz-d">Che PII + chuỗi SHA-256 + Mốc neo WORM (R2 Bucket Locks / S3 Object Lock), hạn mức kép UTC+7 + 24h <code>Reserve/Settle/Release</code>, và móc gian lận 4 bậc <code>&lt;= 120 ms</code> kèm Shadow Mode.</span></div>
  <div class="lz-step"><span class="lz-k">8.5 &rarr; 9.1</span><span class="lz-t">Lab 8, Mốc 8 &amp; Chương 9</span><span class="lz-d">Hoàn thành kiểm toán 4 cửa CraftPay và gắn nhãn <code>milestone-8</code>, vượt qua bài kiểm tra 8 câu này, rồi sang Chương 9 thiết kế đặt vé chống double-booking.</span></div>
</div>

<h3>Phỏng vấn viên sẽ hỏi (tổng hợp Chương 8)</h3>
<div class="callout warn">
  <p>Sau khi xong 8 câu trắc nghiệm, hãy tập nói thành lời 3 câu hỏi mở tổng hợp dưới đây (mỗi câu 3–5 phút) — phỏng vấn viên kiểm tra khả năng bạn ghép sổ cái kép, cổng thanh toán bất đồng bộ, chi tiền chống sập và tầng kiểm soát rủi ro thành một lõi tài chính kín kẽ:</p>
  <ol>
    <li><strong>&quot;Thiết kế hệ ví &amp; thanh toán hỗ trợ VNPay và Stripe VND cho đợt flash sale (1.200 tx/s) sao cho tiền không thể mất, không thể cộng đúp và không làm cạn pool CSDL.&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Sổ cái kép chỉ-ghi-thêm <code>ledger_entries</code> dùng số nguyên dương <code>BIGINT</code> ISO 4217, trigger <code>DEFERRABLE INITIALLY DEFERRED</code> giữ tổng bằng 0, bảng đệm <code>account_balances</code> O(1) cùng giao dịch ACID, và chia <code>N</code> sub-accounts cho dòng phí/doanh thu nóng (dẫn công thức <code>1000 / lock_hold_ms</code> cộng dư địa luỹ thừa 2 cho phân bố lệch); (2) đóng giao dịch DB (~8 ms) TRƯỚC khi gọi HTTP cổng (Định luật Little tránh cạn pool 30 khi cổng lag 1.000 ms); (3) tách <code>payment_intents</code> và <code>payment_attempts</code>, giữ Redirect trình duyệt chỉ đọc/poll, chuẩn hoá VNPay (<code>&times;100</code>) với Stripe VND (<code>&times;1</code>) trong Adapter, bắt Double Capture (<code>23505</code>) bằng <code>SAVEPOINT</code> &rarr; <code>CAPTURED_DUPLICATE</code> + <code>refund_requests</code>, tôn trọng hạn tối thiểu 30 phút của Stripe + <code>checkout.sessions.expire</code>, chạy Active Poller cứu <code>UNKNOWN_TIMEOUT</code> và đẩy late webhook sau <code>EXPIRED</code> vào <code>MANUAL_REVIEW</code>.</li>
    <li><strong>&quot;Container backend chết giữa chừng (<code>Exited 137</code>) ngay sau khi gọi API ngân hàng chi tiền, và client retry cùng khoá. Làm sao đảm bảo chi tiền đúng một lần và mỗi sáng chứng minh sổ sách khớp từng đồng tiền thật?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Đặt <code>idempotency_keys</code> trong CÙNG PostgreSQL ACID với sổ cái (bảng không phân vùng <code>PK(scope_key)</code> + dọn theo lô, tránh cả Redis không ACID/eviction lẫn lỗi mất uniqueness khi phân vùng); (2) chạy Pha nguyên tử: <code>STARTED &rarr; LEDGER_RESERVED</code> (đưa tiền sang <code>liability:payout_clearing</code>) &rarr; gọi ngân hàng bằng khoá hạ nguồn xác định <code>payout:&lt;id&gt;</code> &rarr; <code>FINISHED</code> (hoặc <code>REVERSED</code> bằng bút toán đảo) + Transactional Outbox, kèm fencing <code>lock_token</code> (<code>changes === 1</code>) để worker zombie tỉnh sau GC pause không ghi đè; (3) chạy đối soát 3 chiều hằng ngày (<code>Sổ cái &harr; Báo cáo Cổng &harr; Sao kê Ngân hàng</code>) quanh mốc chốt <code>23:55</code>, chuyển lệch T+1 sang <code>pending_cutoff_carryover</code> (tự leo thang P1 <code>STALE_UNSETTLED_T2</code> ở T+2), chỉ auto-heal có kiểm chứng cho <code>MISSING_IN_LEDGER</code> và tuyệt đối không tự xoá <code>MISSING_IN_STATEMENT</code> (bài học Synapse 2024).</li>
    <li><strong>&quot;Làm sao chặn kẻ xấu rút cạn ví bằng request song song lúc 23:59:50 / 00:00:05, phát hiện quản trị viên DB sửa lén lịch sử kiểm toán, và chấm điểm gian lận dưới 120 ms mà không chặn nhầm 15.000 khách thật mỗi tháng?&quot;</strong>
      <br><em>Khung trả lời mạnh:</em> (1) Che CVV/PAN trước khi ghi <code>audit_logs</code>, ép chỉ-ghi-thêm qua tách vai trò + trigger, nối chuỗi SHA-256 bằng <code>audit_chain_tips FOR UPDATE</code> + <code>chain_seq</code> và gửi định kỳ đầu chuỗi sang bucket có khoá lưu giữ ở tài khoản tách biệt (R2 Bucket Locks, hoặc S3 Object Lock trên AWS) để bắt superuser tính lại toàn chuỗi; (2) áp CẢ hạn mức ngày lịch (UTC+7) lẫn cửa sổ trượt 24 giờ trong cùng TX bằng <code>account_limit_locks FOR UPDATE</code> + <code>INSERT (0,0) ON CONFLICT DO NOTHING</code> + <code>UPDATE ... WHERE</code> (<code>Reserve &rarr; Settle/Release</code>) kèm cầu dao tổng <code>PLATFORM_GLOBAL</code> độc lập (bài học vụ Unlimited Operations ~45 triệu USD rút ATM); (3) đặt timeout cứng (75–100 ms) cho ML scorer trong ngân sách độ trễ đồng bộ <code>&lt;= 120 ms</code>, suy giảm theo chiều dòng tiền (Fail-Open có hàng rào cho đơn mua nhỏ vào vs Fail-Safe <code>MANUAL_REVIEW</code> tạm giữ ở <code>liability:risk_hold</code> cho lệnh chi tiền ra, không hạ cấp <code>BLOCK</code> cục bộ), dùng 4 bậc với lỗi chung cho client và chạy Shadow Mode trước khi bật luật mới.</li>
  </ol>
</div>

<h3>Sai câu nào? Nhảy thẳng tới đúng bài cần ôn</h3>
<table>
  <thead>
    <tr><th>Câu hỏi</th><th>Chủ đề kiểm tra</th><th>Bài cần ôn lại</th></tr>
  </thead>
  <tbody>
    <tr><td>Câu 1 &amp; Câu 2</td><td>Bất biến bút toán kép, số nguyên dương ISO 4217, chỉ-ghi-thêm &amp; bút toán đảo, bảng đệm O(1), trần Hot Account &amp; phân tầng R2 5 năm</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai">8.1 Thiết kế sổ cái bút toán kép</a></td></tr>
    <tr><td>Câu 3 &amp; Câu 4</td><td>Định luật Little cạn pool DB, tách Intent/Attempt, Redirect vs Webhook, <code>SAVEPOINT</code> chống Double Capture, Adapter VNPay/Stripe, hạn 30p Stripe, Active Poller &amp; Late Webhook</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan">8.2 Máy trạng thái thanh toán và cổng bên ngoài</a></td></tr>
    <tr><td>Câu 5 &amp; Câu 6</td><td>PG ACID <code>idempotency_keys</code> vs Redis, bẫy PK phân vùng, Pha nguyên tử + fencing <code>lock_token</code>, Outbox, đối soát 3 chiều hằng ngày (<code>23:55</code> / T+2 P1 / Synapse 2024)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan">8.3 Idempotency, đối soát và chuyển tiền đúng một lần</a></td></tr>
    <tr><td>Câu 7 &amp; Câu 8</td><td>Chuỗi băm kiểm toán SHA-256 + Mốc neo WORM (R2 Bucket Locks / S3 Object Lock), hạn mức kép UTC+7 + trượt 24h <code>Reserve/Settle/Release</code>, móc gian lận <code>&lt;= 120 ms</code>, kinh tế False Positive, suy giảm &amp; Shadow Mode</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan">8.4 Nhật ký kiểm toán, hạn mức và móc chống gian lận</a></td></tr>
    <tr><td>Tất cả (stress test)</td><td>Kiểm toán 4 cửa CraftPay khép kín &amp; Mốc dự án 8 (<code>ADR-009</code>)</td><td><a href="/courses/system-design/learn?lessonSlug=sysd-8-5-lab">8.5 Lab 8 &amp; Mốc dự án 8</a></td></tr>
  </tbody>
</table>

<h3>Nguồn tra cứu &amp; ôn tập</h3>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Tài liệu nền tảng về Pha nguyên tử (Atomic Phases), Điểm khôi phục (Recovery Points) và lưu khoá idempotency chung CSDL ACID với dữ liệu tài chính.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/explicit-locking.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL Official Documentation — Explicit Locking</span><span class="lc-sub">Tài liệu chính thức về khoá dòng (<code>FOR UPDATE</code>), phòng tránh deadlock theo thứ tự khoá chuẩn và lý do Hot Account bị tuần tự hoá sau một khoá dòng.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/builders-library/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Amazon Builders&apos; Library (xem bài: Timeouts, retries, and backoff with jitter)</span><span class="lc-sub">Hướng dẫn chính thức về đặt giới hạn timeout cho lời gọi ngoài, tránh bão retry và kết hợp thử lại với tính luỹ đẳng (idempotency).</span></span>
</a>
<a class="link-card" href="https://developers.cloudflare.com/r2/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare R2 Official Documentation</span><span class="lc-sub">Tài liệu chính thức về kho lưu trữ đối tượng miễn phí băng thông ra (egress) cho phân tầng lạnh 5 năm và bucket có khoá lưu giữ bằng R2 Bucket Locks (AWS dùng S3 Object Lock).</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">API Design 5.1 — Idempotency key cho POST</span><span class="lc-sub">Ôn lại hợp đồng HTTP idempotency cơ bản trước khi mở rộng sang Pha nguyên tử chống sập container và khoá hạ nguồn ngân hàng ở Bài 8.3.</span></span>
</a>
<a class="link-card" href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">API Design 10.6 — Thiết kế webhook (2): bên nhận</span><span class="lc-sub">Ôn lại xác thực HMAC trên body thô, chống phát lại và trả lời nhanh trước khi ghép vào máy trạng thái thanh toán và Active Poller ở Bài 8.2.</span></span>
</a>
<a class="link-card" href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 11.4 — Khoá dòng, lost update và deadlock</span><span class="lc-sub">Ôn lại nền tảng khoá dòng và phòng tránh deadlock làm gốc cho Hot Account sub-accounts (8.1), <code>account_limit_locks</code> (8.4) và <code>audit_chain_tips</code> (8.4).</span></span>
</a>
<a class="link-card" href="/courses/authentication/learn?lessonSlug=auth-11-4-nhat-ky-kiem-toan">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Authentication 11.4 — Nhật ký kiểm toán: ghi gì, và tuyệt đối KHÔNG ghi gì</span><span class="lc-sub">Ôn lại nền tảng log kiểm toán và che bí mật trước khi mở rộng sang bảng kiểm toán nối chuỗi băm SHA-256 và bucket có khoá lưu giữ (R2 Bucket Locks / S3 Object Lock) ở Bài 8.4.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A point wallet stored in a mutable 'users.balance' FLOAT column loses 1 VND when splitting 100,000 VND among 3 users, allows double full refunds, and slows down when summing history. Which ledger design fixes this?|||Một ví điểm lưu ở cột 'users.balance' kiểu FLOAT bị lệch 1 VND khi chia 100.000 VND cho 3 người, cho phép hoàn tiền toàn phần hai lần và đọc chậm khi cộng dồn lịch sử. Thiết kế sổ cái nào giải quyết đúng?",
            "options": [
              "Switch 'users.balance' to 'NUMERIC(18,2)' with atomic 'UPDATE ... WHERE balance >= $1' and drop separate ledger tables so reads stay O(1); handle full refunds by running 'DELETE' on the original row inside a 'SERIALIZABLE' transaction so duplicates fail.|||Đổi 'users.balance' sang 'NUMERIC(18,2)' với 'UPDATE ... WHERE balance >= $1' và bỏ hẳn bảng bút toán để đọc O(1); xử lý hoàn tiền toàn phần bằng lệnh 'DELETE' dòng giao dịch gốc trong giao dịch 'SERIALIZABLE' để không thể hoàn lại lần hai.",
              "Store double-entry rows in 'ledger_entries' using signed 'FLOAT' amounts (negative for debits, positive for credits) and run 'SUM(ledger_entries)' on every balance check with a B-tree index; guard full refunds by checking 'SELECT COUNT(*)' in Node.js first.|||Lưu bút toán kép vào 'ledger_entries' bằng số 'FLOAT' có dấu (âm cho Nợ, dương cho Có) và chạy 'SUM(ledger_entries)' có B-tree index mỗi lần đọc số dư; chặn hoàn toàn phần hai lần bằng câu lệnh 'SELECT COUNT(*)' trong Node.js trước khi ghi.",
              "Store positive ISO 4217 integer minor units ('BIGINT > 0') + Penny Allocation in append-only 'ledger_entries' (zero-sum trigger at COMMIT), update O(1) 'account_balances' in the same ACID tx, and post Reversals with partial 'UNIQUE (refund_of_tx_id) WHERE reversal_kind = ''FULL'''.|||Lưu số nguyên dương ISO 4217 ('BIGINT > 0') kèm Penny Allocation trong 'ledger_entries' chỉ-ghi-thêm (trigger tổng bằng 0 lúc COMMIT), cập nhật 'account_balances' O(1) cùng TX ACID, và ghi bút toán đảo kèm partial 'UNIQUE (refund_of_tx_id) WHERE reversal_kind = ''FULL'''.",
              "Keep 'ledger_entries' mutable so refund handlers flip 'status = ''REFUNDED''' and zero out 'amount_minor' in place without adding extra rows; refresh an asynchronous Redis balance cache every 5 seconds and use 'Math.floor()' whenever splitting multi-party bills.|||Giữ 'ledger_entries' có thể sửa trực tiếp để hàm hoàn tiền đổi 'status = ''REFUNDED''' và đặt 'amount_minor = 0' tại chỗ không thêm dòng mới; làm mới cache số dư trên Redis bất đồng bộ mỗi 5 giây và dùng 'Math.floor()' khi chia hoá đơn."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right because positive integer minor units with Penny Allocation eliminate rounding drift, append-only double-entry rows plus balanced Reversals (guarded by a partial unique index for full refunds) preserve full auditability, and updating 'account_balances' in the same ACID transaction keeps reads O(1). A is the most tempting wrong option because atomic 'UPDATE' + 'DELETE' erases financial history and cannot prove balanced multi-leg accounting. Key numbers: O(1) 'account_balances' reads take 0.15 ms vs 847.15 ms scanning 25,002 rows, while Penny Allocation splits 100,000 / 3 into [33334, 33333, 33333] with zero drift. Review Lesson 8.1 (/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai).|||C đúng vì lưu số nguyên dương kèm Penny Allocation triệt tiêu sai số làm tròn, sổ cái kép chỉ-ghi-thêm cùng bút toán đảo (chặn hoàn toàn phần lần 2 bằng partial unique index) giữ nguyên dấu vết kiểm toán, và cập nhật 'account_balances' ngay trong cùng giao dịch ACID giúp đọc số dư O(1). A là phương án dễ chọn nhầm nhất vì 'UPDATE' + 'DELETE' xoá mất lịch sử giao dịch và không chứng minh được cân bằng Nợ–Có nhiều chân. Con số then chốt: đọc 'account_balances' O(1) chỉ mất 0,15 ms so với 847,15 ms khi quét SUM() trên 25.002 dòng, còn Penny Allocation chia 100.000 / 3 thành [33334, 33333, 33333] không lệch 1 VND. Ôn lại Bài 8.1 (/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai)."
          },
          {
            "question": "During a flash sale, 780 tx/s update a single revenue row with a 10 ms row lock while keeping 5 years of ledger data hot on PostgreSQL SSD drains the budget. Which architecture solves both?|||Trong đợt flash sale, 780 tx/s cùng cập nhật một dòng doanh thu có khoá dòng 10 ms trong khi giữ nóng 5 năm sổ cái trên PostgreSQL SSD tốn kém. Kiến trúc nào xử lý đúng cả hai?",
            "options": [
              "Move HTTP calls out of DB transactions and split the hot revenue row into N sub-accounts (e.g., 16 buckets at 10 ms, or async rollup); partition 'ledger_entries' monthly and archive >12-month partitions to compressed Cloudflare R2 with closing checkpoints.|||Đưa HTTP ra ngoài giao dịch DB và chia dòng doanh thu nóng thành N sub-accounts (16 bucket ở 10 ms, hoặc async rollup); phân vùng 'ledger_entries' theo tháng và đẩy phân vùng >12 tháng lên Cloudflare R2 nén kèm mốc chốt số dư.",
              "Raise PostgreSQL 'max_connections' from 100 to 1,000 so all 780 tx/s update the revenue row in parallel without queueing behind the row lock; run nightly 'DELETE' on rows older than 12 months plus plain 'VACUUM' to return disk space and cut SSD cost.|||Tăng 'max_connections' của PostgreSQL từ 100 lên 1.000 để cả 780 tx/s cập nhật dòng doanh thu song song không phải xếp hàng sau khoá dòng; chạy 'DELETE' hằng đêm cho dòng quá 12 tháng kèm 'VACUUM' thường để trả đĩa và giảm mạnh tiền SSD.",
              "Lower transaction isolation to 'READ UNCOMMITTED' on 'account_balances' to skip row-lock serialization while keeping external gateway HTTP calls inside 'BEGIN ... COMMIT'; split every individual user wallet into 16 sub-accounts and keep all 5 years hot on SSD for fast queries.|||Hạ mức cô lập giao dịch xuống 'READ UNCOMMITTED' trên 'account_balances' để bỏ tuần tự hoá khoá dòng mà vẫn giữ lệnh HTTP cổng trong 'BEGIN ... COMMIT'; chia mọi ví người dùng lẻ thành 16 sub-accounts và giữ nóng cả 5 năm trên SSD cho nhanh.",
              "Write live 'ledger_entries' straight to Cloudflare R2 objects (avoiding PostgreSQL row locks completely) and aggregate balances hourly via a batch job; keep one PostgreSQL revenue row updated inside an 80 ms synchronous webhook transaction so Trial Balance stays exact.|||Ghi trực tiếp 'ledger_entries' nóng sang đối tượng Cloudflare R2 (tránh hoàn toàn khoá dòng PostgreSQL) và cộng dồn số dư mỗi giờ bằng batch job; giữ một dòng doanh thu trên PostgreSQL cập nhật trong giao dịch webhook đồng bộ 80 ms để giữ cân bằng."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right because moving HTTP out of DB transactions shrinks lock hold time, sharding the hot revenue row removes the single-row ceiling (1000 / lock_hold_ms), and monthly partition archiving to Cloudflare R2 preserves history cheaply. At a 10 ms lock (100 tx/s ceiling), 780 tx/s needs 8 buckets in theory (780/100 = 7.8), so picking 16 rounds up to a power of 2 with headroom for uneven distribution (min=212 / max=270 in the Lesson 8.1 demo; similarly at 80 ms, 780/12.5 ≈ 63 -> 64 theoretically, 128 with headroom). B is the most tempting wrong option because raising 'max_connections' still serializes behind one row lock, and 'DELETE' breaks append-only immutability while leaving dead-row bloat that plain 'VACUUM' does not return to the OS. Key number: tiering >12-month partitions to compressed R2 cuts 5-year storage cost by 78.9% ($4,995.87 -> $1,051.93/mo). Review Lesson 8.1 (/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai).|||A đúng vì đưa HTTP ra ngoài giao dịch DB giúp rút ngắn thời gian giữ khoá, chia mảnh dòng doanh thu nóng tháo bỏ trần một dòng (1000 / lock_hold_ms), và lưu lạnh phân vùng tháng lên Cloudflare R2 giữ trọn lịch sử với chi phí thấp. Với khoá 10 ms (trần 100 tx/s mỗi dòng), 780 tx/s cần tối thiểu 8 bucket về lý thuyết (780/100 = 7,8), nên chọn 16 là làm tròn lên luỹ thừa 2 và chừa dư địa để phân bố không đều (min=212/max=270 ở demo Bài 8.1; tương tự ở khoá 80 ms cần 780/12,5 ≈ 63 ⇒ 64 lý thuyết, chọn 128 để chừa dư địa). B là phương án dễ chọn nhầm nhất vì nâng 'max_connections' vẫn xếp hàng sau đúng một khoá dòng, còn 'DELETE' phá bất biến chỉ-ghi-thêm và tạo rác dòng cũ mà 'VACUUM' thường không trả đĩa về hệ điều hành. Con số then chốt: đẩy phân vùng >12 tháng sang R2 nén giảm 78,9% chi phí lưu trữ 5 năm ($4.995,87 xuống $1.051,93/tháng). Ôn lại Bài 8.1 (/courses/system-design/learn?lessonSlug=sysd-8-1-so-cai)."
          },
          {
            "question": "At 40 intent/s on a 30-connection PostgreSQL pool, calling a 1,000 ms payment gateway inside an open DB transaction exhausts the pool, while crediting wallets on browser Redirect allows double-credits. Which design fixes this?|||Ở tải 40 intent/s với pool PostgreSQL 30 kết nối, gọi cổng thanh toán mất 1.000 ms bên trong giao dịch DB đang mở làm cạn pool, còn cộng tiền ở trang Redirect trình duyệt dễ bị cộng trùng. Thiết kế nào sửa đúng?",
            "options": [
              "Keep the gateway HTTP call inside 'BEGIN ... COMMIT' for auto-rollback on errors and raise PostgreSQL 'pool_max' from 30 to 500 to absorb spikes; credit wallets on browser Redirect after checking a frontend 'sessionStorage' flag against repeated F5 refreshes.|||Giữ lệnh gọi HTTP cổng trong 'BEGIN ... COMMIT' để tự rollback khi lỗi và tăng 'pool_max' PostgreSQL từ 30 lên 500 để chịu đỉnh tải; cộng tiền ví ngay ở trang Redirect sau khi kiểm cờ 'sessionStorage' phía trình duyệt để chống khách bấm F5.",
              "Close the DB transaction before calling the gateway API and keep one 'status' column on 'orders' without splitting 'payment_attempts'; when two webhooks both report 'SUCCEEDED' for one order, return HTTP 500 on the second webhook so Ops cancels it manually.|||Đóng giao dịch DB trước khi gọi API cổng và chỉ giữ một cột 'status' trên 'orders' không tách bảng 'payment_attempts'; khi hai webhook cùng báo 'SUCCEEDED' cho một đơn, trả mã HTTP 500 cho webhook thứ hai để đội vận hành huỷ tay.",
              "Replace browser Redirect with a 180 s synchronous HTTP request waiting for the customer to pay behind Cloudflare so webhooks are unnecessary; mark the whole 'payment_intent' as 'FAILED' immediately when Tab 1 fails even while Tab 2 is still open.|||Thay Redirect trình duyệt bằng một request HTTP đồng bộ giữ chờ tới 180 s sau Cloudflare để khách trả tiền xong và bỏ hẳn webhook; chốt cả 'payment_intent' thành 'FAILED' ngay khi Tab 1 thất bại dù Tab 2 vẫn đang mở chờ thanh toán.",
              "Commit the ~8 ms DB tx BEFORE calling gateway HTTP; keep Redirect read-only (status polling) while signed webhooks update 'payment_intents'/'payment_attempts' and catch Double Capture via a SQL savepoint to record 'CAPTURED_DUPLICATE' + 'refund_requests' (HTTP 200).|||Commit TX ngắn (~8 ms) TRƯỚC khi gọi HTTP cổng; giữ Redirect chỉ đọc (poll trạng thái), để webhook ký cập nhật 'payment_intents'/'payment_attempts' và bắt Double Capture qua savepoint để ghi 'CAPTURED_DUPLICATE' + 'refund_requests' (HTTP 200)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right because closing the DB transaction before external HTTP prevents pool exhaustion, keeping Redirect read-only stops forged or refreshed credits, and using a SQL savepoint (rollback point inside a transaction) on a second capture records 'CAPTURED_DUPLICATE' + a refund job while returning HTTP 200. B is the most tempting wrong option because returning HTTP 500 on a real duplicate capture forces endless gateway retries without queuing a customer refund (and waiting 180 s in C hits Cloudflare's 125 s default HTTP 524 proxy timeout). Key number: by Little's Law, 40 intent/s × 1.0 s = 40 connections (> pool 30), whereas closing the DB tx at ~8 ms drops concurrency to 0.32 / 30. Review Lesson 8.2 (/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan).|||D đúng vì đóng giao dịch DB trước khi gọi HTTP ngoài tránh cạn pool, giữ Redirect chỉ đọc chặn sửa URL hay bấm F5 cộng trùng, còn dùng savepoint (mốc rollback cục bộ trong giao dịch) khi bắt thu trùng giúp ghi 'CAPTURED_DUPLICATE' + tạo lệnh hoàn tiền rồi trả HTTP 200. B là phương án dễ chọn nhầm nhất vì trả HTTP 500 khi xảy ra thu trùng khiến cổng retry vô tận mà không tạo phiếu hoàn tiền cho khách (còn giữ chờ 180 s ở C sẽ đụng giới hạn mặc định 125 s gây lỗi HTTP 524 của Cloudflare). Con số then chốt: theo Định luật Little, 40 intent/s × 1,0 s = 40 kết nối (> pool 30), còn đóng giao dịch DB ở ~8 ms kéo tải xuống chỉ 0,32 / 30. Ôn lại Bài 8.2 (/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan)."
          },
          {
            "question": "A checkout integrating VNPay (amount ×100) and Stripe VND (zero-decimal) fails when setting Stripe session expiry to 15 minutes and loses paid orders whenever a webhook drops or a charge times out. Which fix is right?|||Hệ thanh toán tích hợp VNPay (số tiền ×100) và Stripe VND (không thập phân) bị lỗi khi đặt hạn phiên Stripe 15 phút và thất lạc đơn đã trả tiền mỗi khi rơi webhook hoặc timeout. Cách sửa nào đúng?",
            "options": [
              "Multiply BOTH VNPay and Stripe VND amounts by 100 in the shared checkout controller and reject any VNPay IPN whose custom 'vnp_Timestamp' exceeds 300 s; mark 'UNKNOWN_TIMEOUT' as 'FAILED' immediately so users retry quickly and drop late webhooks after 'EXPIRED'.|||Nhân 100 số tiền cho CẢ VNPay lẫn Stripe VND ngay trong controller chung và từ chối mọi IPN VNPay nếu trường 'vnp_Timestamp' quá 300 s; chốt ngay 'UNKNOWN_TIMEOUT' thành 'FAILED' để khách thử lại nhanh và bỏ qua webhook đến sau 'EXPIRED'.",
              "Normalize units in per-gateway Adapters (VNPay ÷100, Stripe VND ×1) with gateway-specific replay checks, obey Stripe's 30-min min 'expires_at' + 'checkout.sessions.expire', escalate late 'SUCCEEDED' after 'EXPIRED' to 'MANUAL_REVIEW', and run Active Poller on 'UNKNOWN_TIMEOUT'.|||Chuẩn hoá đơn vị trong Adapter từng cổng (VNPay ÷100, Stripe VND ×1) kèm chống replay đúng chuẩn, tuân thủ tối thiểu 30 phút của Stripe + 'checkout.sessions.expire', đẩy 'SUCCEEDED' trễ sau 'EXPIRED' sang 'MANUAL_REVIEW', và chạy Active Poller cho 'UNKNOWN_TIMEOUT'.",
              "Skip gateway Adapters by storing raw gateway JSON in 'payment_intents', force Stripe session expiry to 15 minutes via a custom parameter, and let the Sweeper mark intents 'EXPIRED' locally without calling remote cancel APIs or running Active Polling since webhooks retry.|||Bỏ tầng Adapter bằng cách lưu JSON thô của cổng vào 'payment_intents', ép hạn phiên Stripe xuống 15 phút qua tham số tuỳ biến, và để Sweeper chốt 'EXPIRED' cục bộ không cần gọi API huỷ phía cổng hay chạy Active Poller vì webhook luôn retry.",
              "Convert all VND charges into USD cents before calling VNPay and Stripe so both gateways share a uniform ×100 unit; when a late 'SUCCEEDED' webhook arrives after 'EXPIRED', automatically credit the wallet AND reopen the expired inventory hold without alerting Ops.|||Quy đổi mọi đơn VND sang xu USD trước khi gọi VNPay và Stripe để cả hai cổng dùng chung đơn vị ×100; khi webhook 'SUCCEEDED' trễ đến sau 'EXPIRED', tự động cộng tiền vào ví VÀ mở lại hàng đã hết hạn mà không cần báo Ops."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right because per-gateway Adapters keep the core ledger in 1-VND integer units, respect Stripe's 30-minute minimum 'expires_at' plus 'checkout.sessions.expire', escalate late 'SUCCEEDED' webhooks after 'EXPIRED' to 'MANUAL_REVIEW' instead of swallowing money, and rescue dropped webhooks or 'UNKNOWN_TIMEOUT' attempts via an Active Poller. A is the most tempting wrong option because multiplying Stripe VND by 100 overcharges customers 100×, and marking 'UNKNOWN_TIMEOUT' as 'FAILED' immediately invites double charges when the bank already debited the card. Key number: Stripe Checkout Session enforces a minimum 'expires_at' of 30 minutes (1,800 s) and a 300 s signed-timestamp replay window. Review Lesson 8.2 (/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan).|||B đúng vì tầng Adapter từng cổng giữ sổ cái lõi ở đơn vị 1 VND, tuân thủ hạn tối thiểu 30 phút của Stripe kết hợp 'checkout.sessions.expire', đẩy webhook 'SUCCEEDED' trễ sau 'EXPIRED' sang 'MANUAL_REVIEW' thay vì nuốt tiền, và dùng Active Poller cứu các đơn mất webhook hoặc kẹt 'UNKNOWN_TIMEOUT'. A là phương án dễ chọn nhầm nhất vì nhân 100 cho Stripe VND sẽ thu khách gấp 100 lần, còn chốt ngay 'UNKNOWN_TIMEOUT' thành 'FAILED' dễ gây thu tiền hai lần nếu ngân hàng thực ra đã trừ thẻ. Con số then chốt: Stripe Checkout Session buộc 'expires_at' tối thiểu 30 phút (1.800 s) và cửa sổ chống phát lại chữ ký theo mốc thời gian là 300 s. Ôn lại Bài 8.2 (/courses/system-design/learn?lessonSlug=sysd-8-2-luong-thanh-toan)."
          },
          {
            "question": "A payout service keeps 30-day idempotency keys only in Redis and caches HTTP responses after calling the bank, so a container killed mid-flight (Exited 137) triggers a duplicate payout on retry. Which design prevents double payouts?|||Dịch vụ chi tiền lưu khoá idempotency 30 ngày chỉ trên Redis và chỉ ghi cache sau khi gọi ngân hàng, nên khi container chết giữa chừng (Exited 137) lần retry sẽ chi trùng tiền. Thiết kế nào chặn chi trùng?",
            "options": [
              "Store 'idempotency_keys' in the SAME ACID PostgreSQL as the ledger (unpartitioned 'PK(scope_key)' + batched cleanup) and run Atomic Phases ('STARTED -> LEDGER_RESERVED' into 'payout_clearing' -> bank call with 'payout:<id>' -> 'FINISHED'/'REVERSED' + Outbox) with fencing 'lock_token'.|||Đặt 'idempotency_keys' trong CÙNG PostgreSQL ACID với sổ cái (không phân vùng 'PK(scope_key)' + dọn theo lô) và chạy Pha nguyên tử ('STARTED -> LEDGER_RESERVED' vào 'payout_clearing' -> gọi ngân hàng với 'payout:<id>' -> 'FINISHED'/'REVERSED' + Outbox) kèm fencing 'lock_token'.",
              "Keep 'idempotency_keys' in Redis RAM with 'maxmemory-policy allkeys-lru' and a 24-hour TTL to reduce memory cost; generate a fresh 'randomUUID()' idempotency key on every bank retry so the bank never rejects retries, and wrap DB + Kafka calls in Node.js 'try/catch'.|||Giữ 'idempotency_keys' trên Redis RAM với 'maxmemory-policy allkeys-lru' và TTL 24 giờ để giảm chi phí RAM; sinh 'randomUUID()' mới ở mỗi lần retry gọi ngân hàng để ngân hàng không từ chối trùng, và bọc DB + gửi Kafka trong 'try/catch' Node.js.",
              "Partition 'idempotency_keys' by day in PostgreSQL with 'PRIMARY KEY (scope_key, created_at)' so 'DROP TABLE' cleans old keys in O(1) while preserving uniqueness; wrap wallet debit and the synchronous bank HTTP call inside one distributed two-phase commit (2PC) transaction.|||Phân vùng 'idempotency_keys' theo ngày trên PostgreSQL với 'PRIMARY KEY (scope_key, created_at)' để 'DROP TABLE' dọn khoá cũ trong O(1) mà vẫn giữ duy nhất; bọc lệnh trừ ví và gọi HTTP ngân hàng đồng bộ trong một giao dịch phân tán 2 pha (2PC).",
              "Store 'idempotency_keys' in PostgreSQL without payload hashing or in-progress locks so concurrent retries run faster; debit 'user_wallet' directly into 'bank_operating' before calling the bank and let stalled workers overwrite payout state freely without checking 'lock_token'.|||Lưu 'idempotency_keys' trên PostgreSQL không cần băm payload hay khoá đang xử lý để các lần retry chạy nhanh hơn; trừ thẳng 'user_wallet' sang 'bank_operating' trước khi gọi ngân hàng và cho worker bị treo ghi đè trạng thái tự do không cần kiểm 'lock_token'."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right because claiming 'idempotency_keys' in the same ACID PostgreSQL as the ledger with an unpartitioned 'PK(scope_key)' plus Atomic Phases — reserving funds to 'payout_clearing', calling the bank with deterministic 'payout:<id>', and updating state with a fencing 'lock_token' — guarantees a retry after a mid-flight container kill replays the same bank transfer instead of wiring twice. C is the most tempting wrong option because external banks do not support distributed two-phase commit (a coordinator locking both DB and bank at once), and partitioning with 'PK(scope_key, created_at)' lets the same key be inserted again in another month. Key number: storing 30-day keys in PG SSD is 56.2× cheaper than Redis RAM ($3.73 vs $209.65/mo at 300k tx/day) while adding ACID guarantees. Review Lesson 8.3 (/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan).|||A đúng vì chiếm 'idempotency_keys' trong cùng PostgreSQL ACID với sổ cái bằng bảng không phân vùng 'PK(scope_key)' kết hợp Pha nguyên tử — tạm giữ tiền vào 'payout_clearing', gọi ngân hàng bằng khoá xác định 'payout:<id>' và chốt trạng thái kèm fencing 'lock_token' — đảm bảo lần retry sau khi container chết giữa chừng chỉ phát lại đúng lệnh cũ chứ không chi thêm tiền. C là phương án dễ chọn nhầm nhất vì ngân hàng ngoài không hỗ trợ giao dịch phân tán 2 pha (2PC — khoá đồng thời cả DB lẫn ngân hàng), còn phân vùng bằng 'PK(scope_key, created_at)' cho phép cùng một khoá được chèn lặp lại ở tháng khác. Con số then chốt: giữ khoá 30 ngày trên PG SSD vừa có ACID vừa rẻ hơn Redis RAM 56,2× ($3,73 so với $209,65/tháng ở 300k GD/ngày). Ôn lại Bài 8.3 (/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan)."
          },
          {
            "question": "A wallet's nightly reconciliation pages on-call for every order after the 23:55 gateway cutoff, misses unsettled items past T+2, auto-deletes missing-in-statement rows, and never checks the bank statement. Which setup fixes this?|||Job đối soát đêm báo động P1 cho mọi đơn sau giờ chốt cổng 23:55, bỏ lọt món quá hạn T+2, tự xoá dòng thiếu trên sao kê cổng và không đối chiếu sao kê ngân hàng. Thiết kế đối soát nào đúng?",
            "options": [
              "Run 2-way reconciliation (Ledger vs Gateway) once per month to save ops effort and suppress all alerts for 7 days so cutoff timing diffs clear themselves; auto-delete both 'MISSING_IN_STATEMENT' and 'DUPLICATE_IN_LEDGER' rows directly from 'ledger_entries' to match the CSV.|||Chạy đối soát 2 chiều (Sổ cái với Cổng) mỗi tháng một lần để đỡ tốn công vận hành và ẩn toàn bộ cảnh báo 7 ngày để lệch giờ chốt tự hết; tự xoá cả 'MISSING_IN_STATEMENT' lẫn 'DUPLICATE_IN_LEDGER' trực tiếp trên 'ledger_entries' cho khớp CSV.",
              "Page P1 immediately for every order after 23:55 so nothing enters a carryover queue, and check bank statements weekly in a spreadsheet; enable unconditional auto-heal on BOTH 'MISSING_IN_LEDGER' and 'MISSING_IN_STATEMENT' so Ops handles zero manual tickets each day.|||Báo động P1 ngay cho mọi đơn sau 23:55 để không gì lọt vào hàng chờ chuyển ngày, và kiểm sao kê ngân hàng bằng bảng tính mỗi tuần; bật tự sửa (auto-heal) vô điều kiện cho CẢ 'MISSING_IN_LEDGER' lẫn 'MISSING_IN_STATEMENT' để Ops không xử lý tay.",
              "Run Daily 3-Way Reconciliation (Ledger <-> Gateway <-> Bank): hold post-23:55 items in T+1 carryover (INFO) and escalate to P1 at T+2; allow guarded auto-heal ONLY for verified 'MISSING_IN_LEDGER', freeze instead of deleting 'MISSING_IN_STATEMENT' (P1), and track bank deltas.|||Chạy Đối soát 3 chiều hằng ngày (Sổ cái <-> Cổng <-> Ngân hàng): giữ món sau 23:55 ở hàng chờ T+1 (INFO) và báo P1 ở T+2; chỉ auto-heal có kiểm chứng cho 'MISSING_IN_LEDGER', khoá rút chứ không xoá 'MISSING_IN_STATEMENT' (P1), và theo dõi lệch ngân hàng.",
              "Load all 5 years of PostgreSQL ledger rows into RAM for a nested-loop join against Gateway CSVs every night, ignoring fee variances and chargebacks because banks adjust them automatically; reconcile only outgoing payouts while skipping incoming customer top-ups.|||Nạp toàn bộ 5 năm sổ cái PostgreSQL vào RAM để chạy vòng lặp lồng nhau đối chiếu với CSV Cổng mỗi đêm, bỏ qua lệch phí và chargeback vì ngân hàng tự điều chỉnh; chỉ đối soát lệnh chi tiền ra mà bỏ qua lệnh nạp tiền vào."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right because matching all three layers (Ledger, Gateway, and real Bank Statement) daily catches actual cash shortfalls — the lesson from Synapse (2024), where ledgers failed to match partner banks, leaving tens of millions of USD unreconciled — while a T+1 carryover queue with T+2 P1 escalation cuts alert noise without blind spots, and freezing instead of deleting 'MISSING_IN_STATEMENT' preserves append-only fraud evidence. B is the most tempting wrong option because waking on-call for routine post-23:55 timing diffs causes alert fatigue, and auto-deleting 'MISSING_IN_STATEMENT' erases audit history. Key number: separating T+1 cutoff items and verified auto-heals trims ~150 daily exceptions to ~15 manual P1 alerts/day (~90% less noise) while Layer-3 bank matching catches a -50,000 VND shortfall. Review Lesson 8.3 (/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan).|||C đúng vì đối chiếu cả 3 lớp (Sổ cái, Báo cáo Cổng và Sao kê Ngân hàng thật) mỗi ngày giúp bắt hụt tiền mặt thật — bài học từ vụ Synapse (2024): sổ không khớp với ngân hàng đối tác, hàng chục triệu USD không đối soát được — đồng thời hàng chờ T+1 tự leo thang P1 ở T+2 giảm nhiễu mà không tạo điểm mù, còn khoá rút thay vì xoá 'MISSING_IN_STATEMENT' giữ nguyên chứng cứ gian lận. B là phương án dễ chọn nhầm nhất vì gọi dậy P1 cho lệch giờ chốt sau 23:55 làm kiệt sức đội trực, còn tự xoá 'MISSING_IN_STATEMENT' phá huỷ lịch sử kiểm toán. Con số then chốt: tách lệch T+1 và auto-heal có kiểm chứng rút ~150 ca lệch/ngày còn ~15 cảnh báo P1 tay/ngày (giảm ~90% nhiễu), còn đối chiếu sao kê ngân hàng bắt gọn khoản hụt -50.000 VND. Ôn lại Bài 8.3 (/courses/system-design/learn?lessonSlug=sysd-8-3-nhat-quan)."
          },
          {
            "question": "An audit table relies only on DB triggers and an internal hash chain (bypassable by a superuser), while a 5M VND daily cap allows concurrent overspends and a 10M VND burst across midnight in 15 s. Which controls stop both?|||Bảng kiểm toán chỉ dựa vào trigger DB và chuỗi băm nội bộ (superuser có thể sửa lại toàn chuỗi), còn hạn mức ngày 5 triệu VND bị vượt khi gửi song song và rút 10 triệu VND qua mốc nửa đêm trong 15 s. Bộ kiểm soát nào chặn được cả hai?",
            "options": [
              "Store raw card PAN/CVV in 'audit_logs' and attach a second PostgreSQL trigger blocking superusers from running 'DISABLE TRIGGER'; enforce daily caps with 'INSERT ... VALUES ($1, $2, 0, $3) ON CONFLICT DO UPDATE SET reserved = reserved + $3 WHERE settled + reserved + $3 <= $4' on calendar day only.|||Lưu nguyên PAN/CVV thô trong 'audit_logs' và gắn thêm trigger PostgreSQL thứ hai chặn superuser chạy 'DISABLE TRIGGER'; siết hạn mức ngày bằng 'INSERT ... VALUES ($1, $2, 0, $3) ON CONFLICT DO UPDATE SET reserved = reserved + $3 WHERE settled + reserved + $3 <= $4' chỉ theo ngày lịch.",
              "Redact CVV/PAN, chain SHA-256 hashes, and ship tip hashes to a separate-account retention-locked bucket (R2 Bucket Locks or AWS S3 Object Lock); lock 'account_limit_locks FOR UPDATE' to enforce UTC+7 + rolling-24h caps via 'INSERT (0,0) ON CONFLICT DO NOTHING' + conditional 'UPDATE'.|||Che CVV/PAN, nối chuỗi SHA-256 và gửi đầu chuỗi sang bucket có khoá lưu giữ tách tài khoản (R2 Bucket Locks, hoặc S3 Object Lock trên AWS); khoá 'account_limit_locks FOR UPDATE' kiểm ngày lịch UTC+7 + trượt 24h bằng 'INSERT (0,0) ON CONFLICT DO NOTHING' + 'UPDATE' có điều kiện.",
              "Move all authoritative money limits exclusively into Redis 'INCRBY' counters with a 24-hour TTL (skipping PostgreSQL row locks and ACID alignment for throughput) and never release reserved quota even when the bank rejects a payout; verify 'audit_logs' integrity solely by comparing nightly 'COUNT(*)' totals.|||Chuyển toàn bộ hạn mức tiền bản chuẩn sang riêng bộ đếm Redis 'INCRBY' có TTL 24 giờ (bỏ khoá dòng PostgreSQL và ACID để tăng thông lượng) và không trả lại hạn mức kể cả khi ngân hàng từ chối chi; kiểm toàn vẹn 'audit_logs' chỉ bằng so 'COUNT(*)' hằng đêm.",
              "Store the SHA-256 hash chain anchor in another table inside the SAME PostgreSQL database and apply 'REVOKE UPDATE, DELETE' only on the parent partitioned table (skipping child partitions); prevent midnight bursts by shifting the daily reset from 00:00 to 03:00 UTC+7 without adding a rolling-24h check.|||Lưu mốc neo chuỗi băm SHA-256 ở một bảng khác trong CÙNG cơ sở dữ liệu PostgreSQL và chỉ 'REVOKE UPDATE, DELETE' trên bảng cha phân vùng (bỏ qua phân vùng con); chống bùng nổ nửa đêm bằng cách dời giờ reset từ 00:00 sang 03:00 UTC+7 mà không thêm cửa sổ trượt 24 giờ."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right because shipping tip hashes to a separate-account retention-locked bucket (R2 Bucket Locks, or AWS S3 Object Lock) catches even a compromised superuser rewriting the internal chain, while locking 'account_limit_locks' to check BOTH calendar-day and rolling-24h caps inside the ledger TX (plus a global kill switch — echoing the ~$45M Unlimited Operations ATM heist) stops concurrent read-then-write races and midnight bursts. A is the most tempting wrong option because no PostgreSQL trigger can stop a superuser from running 'DISABLE TRIGGER', and 'INSERT ... ON CONFLICT DO UPDATE ... WHERE' skips the 'WHERE' cap check on the first 'INSERT' of the day. Key number: without a rolling-24h window, two 5M VND withdrawals at 23:59:50 and 00:00:05 drain 10M VND (2× the cap) in 15 seconds. Review Lesson 8.4 (/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan).|||B đúng vì gửi đầu chuỗi băm sang bucket có khoá lưu giữ ở tài khoản tách biệt (R2 Bucket Locks, hoặc S3 Object Lock trên AWS) vạch trần được cả superuser sửa lén và tính lại chuỗi nội bộ, còn khoá 'account_limit_locks' kiểm CẢ hạn mức ngày lịch lẫn cửa sổ trượt 24 giờ trong cùng TX sổ cái (kèm cầu dao tổng — bài học vụ Unlimited Operations: ~45 triệu USD rút ATM) chặn cả lỗi đua đọc-rồi-ghi lẫn bùng nổ nửa đêm. A là phương án dễ chọn nhầm nhất vì không trigger PostgreSQL nào chặn được superuser chạy 'DISABLE TRIGGER', và câu 'INSERT ... ON CONFLICT DO UPDATE ... WHERE' bỏ qua hoàn toàn mệnh đề 'WHERE' ở lần 'INSERT' đầu tiên trong ngày. Con số then chốt: thiếu cửa sổ trượt 24 giờ cho phép hai lệnh 5 triệu lúc 23:59:50 và 00:00:05 rút 10 triệu VND (gấp 2× hạn mức) chỉ trong 15 giây. Ôn lại Bài 8.4 (/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan)."
          },
          {
            "question": "A payment risk check with a 120 ms sync latency budget has no ML timeout (stalling 250 ms on spikes), fails open on outgoing bank payouts, and pushes strict blocking rules straight to live. Which design fixes this?|||Móc chấm rủi ro thanh toán có ngân sách độ trễ đồng bộ 120 ms nhưng không đặt timeout cho ML (treo 250 ms khi chậm), đặt fail-open cho lệnh chi tiền ra ngân hàng và bật thẳng luật chặn gắt lên live. Thiết kế nào sửa đúng?",
            "options": [
              "Set universal Fail-Closed ('BLOCK' every transaction including small course purchases) whenever the ML scorer exceeds 100 ms, return exact triggered rule names and numeric thresholds in the client API error so buyers self-troubleshoot, and use a binary 'BLOCK >= 45' threshold with no Challenge tier.|||Đặt Fail-Closed toàn phần ('BLOCK' mọi giao dịch kể cả đơn mua khoá nhỏ) mỗi khi ML scorer quá 100 ms, trả rõ tên luật cùng ngưỡng điểm số trong lỗi API gửi client để khách tự xử lý, và dùng ngưỡng nhị phân 'BLOCK >= 45' bỏ hẳn tầng Challenge.",
              "Remove the synchronous ML timeout so every checkout request waits for the full ML score regardless of latency spikes, push new rules straight to live at peak traffic for faster feedback, and hold 'MANUAL_REVIEW' funds with a plain status flag instead of balanced 'liability:risk_hold' entries.|||Bỏ timeout đồng bộ của ML để mọi giao dịch chờ đủ điểm ML bất chấp đỉnh trễ, đẩy luật mới thẳng lên live vào giờ cao điểm để lấy phản hồi nhanh hơn, và giữ tiền 'MANUAL_REVIEW' chỉ bằng cờ trạng thái thay vì hạch toán bút toán kép 'liability:risk_hold'.",
              "Disable local denylist and velocity rules during ML timeouts so all traffic fails open uniformly for both incoming purchases and outgoing bank payouts, while shifting fraud scoring to run asynchronously AFTER the bank has already wired outgoing payouts so checkout latency stays under 50 ms.|||Tắt cả denylist lẫn luật vận tốc cục bộ khi ML timeout để toàn bộ lưu lượng fail-open đồng nhất cho cả đơn mua vào lẫn lệnh chi tiền ra, đồng thời đẩy chấm gian lận sang chạy bất đồng bộ SAU khi ngân hàng đã chuyển tiền ra để giữ độ trễ dưới 50 ms.",
              "Cap ML with a hard timeout (75–100 ms) inside the <= 120 ms budget and degrade by direction: Fail-Open with local guardrails for low-risk purchases, Fail-Safe ('MANUAL_REVIEW' via 'liability:risk_hold') for payouts, never relaxing local 'BLOCK'; use 4 tiers, generic errors, and Shadow Mode.|||Kẹp ML bằng timeout cứng (75–100 ms) trong ngân sách <= 120 ms và suy giảm theo chiều tiền: Fail-Open có hàng rào cho mua nhỏ, Fail-Safe ('MANUAL_REVIEW' qua 'liability:risk_hold') cho chi ra, không nới 'BLOCK' cục bộ; dùng 4 bậc, lỗi chung và Shadow Mode."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right because a hard ML timeout protects the sync latency budget, direction-aware degradation avoids irreversible bank payout losses without stopping low-risk purchases or relaxing local 'BLOCK's (like denylists or rapid split-transaction rules), and 4 tiers with generic client errors plus Shadow Mode prevent costly false-positive spikes. A is the most tempting wrong option because universal Fail-Closed kills checkout revenue during ML hiccups, exposing exact rule thresholds helps attackers evade them, and a binary 'BLOCK >= 45' threshold more than doubles total monthly economic loss (558.8M vs 212.8M VND). Key numbers: the 5-step additive latency budget is 87 ms <= 120 ms (vs a worst-case estimate of 292 ms when an uncapped ML call lags 250 ms). Review Lesson 8.4 (/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan).|||D đúng vì timeout cứng cho ML giữ vững ngân sách độ trễ đồng bộ, suy giảm theo chiều dòng tiền chặn thất thoát chi tiền ra mà không làm đứt đơn mua nhỏ hay nới lệnh 'BLOCK' cục bộ (như denylist hoặc luật chia nhỏ giao dịch), còn 4 bậc kèm lỗi chung và Shadow Mode ngăn chặn nhầm hàng loạt khách thật. A là phương án dễ chọn nhầm nhất vì Fail-Closed toàn phần làm mất sạch doanh thu mỗi khi ML chập chờn, in rõ ngưỡng luật giúp kẻ gian né đúng dưới ngưỡng, và ngưỡng nhị phân 'BLOCK >= 45' làm tổng tổn thất kinh tế tháng tăng hơn gấp đôi (558,8M so với 212,8M VND). Con số then chốt: ngân sách cộng dồn 5 chặng là 87 ms <= 120 ms (so với ước tính trường hợp xấu 292 ms khi ML không timeout chậm 250 ms). Ôn lại Bài 8.4 (/courses/system-design/learn?lessonSlug=sysd-8-4-kiem-toan)."
          }
        ]
      },
    },
  ],
};
