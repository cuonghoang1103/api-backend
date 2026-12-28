/**
 * phong-van-big-tech — Chapter 9 — Offers, compensation and moving abroad / Chương 9 — Offer, đãi ngộ và ra nước ngoài làm việc
 * Mọi nhân vật, website và sự cố trong ví dụ (Minh, notes.example, TaskHub, LabFlow) là tưởng tượng.
 * GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Offers, compensation and moving abroad|||Chương 9 — Offer, đãi ngộ và ra nước ngoài làm việc",
  description: "Đọc offer có cổ phiếu, thương lượng, và các con đường đi làm ở nước ngoài.",
  lessons: [
    {
      title: "9.1 — If you took IT Interview Prep: Vietnamese offers recapped, what changes with equity and relocation|||9.1 — Nếu đã học IT Interview Prep: nhắc lại offer ở Việt Nam, khác gì khi có cổ phiếu và chuyển vùng",
      slug: "pvbt-9-1-neu-da-hoc-offer",
      type: "LESSON",
      isFreePreview: true,
      description: "Cầu nối từ bài đọc offer ở Việt Nam trong IT Interview Prep sang offer công ty khu vực và big tech: bóc tách 4 ngăn tổng đãi ngộ (lương cơ bản, thưởng, cổ phiếu RSU, chuyển vùng), kiểm toán sức mua thật bằng NumPy và kiểm tra điều khoản hoàn trả chuyển vùng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Offers, compensation and moving abroad</span>
<h2>A big-tech offer is not a monthly payslip — it is a multi-year cash, equity, and relocation bundle</h2>
<p class="lead">If you already finished the offer lesson in <a href="/courses/interview-prep">IT Interview Prep</a>, you know how to check a Vietnamese internship allowance or fresher contract: gross vs. net pay, social insurance, probation limits, and NDA clauses. When you receive an offer from a regional hub (Shopee, Grab) or a global big-tech company (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta), the structure changes fundamentally: one monthly salary line expands into <strong>base salary, bonuses, time-locked stock (equity), and a relocation package with binding conditions</strong>. By the end of this lesson, you will unpack a multi-year offer without falling for "Year-1 headline illusions", model real cross-border savings in Python/NumPy, and audit a relocation clawback clause before you sign.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. What you already know from IT Interview Prep — and what flips in big tech</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 — Reading and negotiating an offer</a> (and practiced in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-5-lab-email-offer">9.5 — Lab: writing four emails and choosing between two offers</a>): reading the seven core sections of a Vietnamese OJT/fresher offer, calculating local gross-to-net pay with employee social/health/unemployment insurance and personal tax deductions, Vietnam Labor Code probation caps, weighted OJT offer comparison, and spotting local training-fee or OTP scams. We do <strong>not</strong> repeat those foundations or reuse those examples here; this lesson focuses strictly on what changes when equity, multi-year total compensation, and cross-border relocation enter the picture.</p></div>

<p><strong>Everyday analogy:</strong> a standard Vietnamese fresher offer is like a <strong>monthly canteen meal card</strong> — you see one fixed price per month (plus perhaps a 13th-month Tet bonus), so you know almost to the dong what lands in your wallet each month. A regional or big-tech offer is like a <strong>multi-year construction contract with milestone payouts and a travel budget</strong>: you receive steady monthly operating cash (base salary), conditional milestone bonuses, locked vaults of company shares that open over four years only if you stay (equity/RSUs), and an upfront moving budget that you may have to pay back if you leave early (relocation with clawback).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Relocation</span><span class="lz-v"><strong>Cross-Border Moving &amp; Work-Pass Setup:</strong> visa sponsorship, flights, temporary housing, lump-sum cash vs. reimbursed bills, tax gross-up, and 12–24 month repayment (clawback) rules.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Equity (RSU)</span><span class="lz-v"><strong>Time-Locked Company Stock:</strong> shares granted over a 4-year horizon that unlock on a vesting schedule — value moves up or down with the market, and unvested shares disappear if you resign (deep dive in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Bonuses</span><span class="lz-v"><strong>Variable &amp; One-Time Cash:</strong> target annual performance bonus (depends on individual + company performance) and sign-on bonus (one-time or Year 1–2 cash that vanishes later).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Base &amp; Level</span><span class="lz-v"><strong>Monthly Guaranteed Salary Tied to Level:</strong> your predictable monthly paycheck, anchored to the exact level band decided after your interview loop (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Base · Already Owned</span><span class="lz-v"><strong>Vietnamese Offer Fundamentals (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>):</strong> gross vs. net mindset, written contract verification, NDA/IP checks, probation awareness, and weighted decision-making.</span></div>
</div>

<p>Compare the exact differences between a local Vietnamese offer and a regional or global big-tech offer:</p>

<table>
<thead>
<tr><th>Dimension</th><th>Local Vietnamese Offer (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>)</th><th>Regional / Big-Tech Offer (Chapter 9)</th></tr>
</thead>
<tbody>
<tr><td><strong>How compensation is quoted</strong></td><td>Monthly gross or net VND, often times 13 months (13th-month Tet bonus).</td><td>Annual <strong>Total Compensation (TC)</strong> combining base salary + target bonus + annualized stock (RSU) + sometimes Year-1 sign-on.</td></tr>
<tr><td><strong>Predictability across years</strong></td><td>Year 1 and Year 2 look nearly identical unless you get promoted or receive an annual raise.</td><td><strong>Year 1 can look much higher than Year 2</strong> because sign-on cash and relocation end after Year 1, or Year 3 can jump if vesting is back-loaded.</td></tr>
<tr><td><strong>Stock / equity share</strong></td><td>Rare for interns and freshers at local outsourcing or small product companies.</td><td>Core pillar at public big-tech firms (RSUs — Restricted Stock Units) and some regional hubs; grows as your level rises.</td></tr>
<tr><td><strong>Tied to level band</strong></td><td>Often negotiated loosely around your previous salary or years of experience.</td><td>Anchored strictly to an internal <strong>level band</strong> (e.g., new grad vs. SDE II from <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>) and office location.</td></tr>
<tr><td><strong>Cost of living &amp; FX</strong></td><td>Paid and spent in VND in your home city; no border crossing.</td><td>Paid in SGD, JPY, EUR, or USD — higher nominal numbers come with far higher rent, different taxes, and upfront relocation expenses.</td></tr>
<tr><td><strong>What moves most in negotiation</strong></td><td>Intern allowances rarely move; hybrid days or start date move more easily.</td><td>Base salary is often tightly bounded by band; <strong>sign-on bonus and initial equity grant</strong> are frequently the most flexible levers (covered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>).</td></tr>
</tbody>
</table>

<p>Chapter 9 divides this big topic cleanly so every lesson has one sharp job: this lesson (<strong>9.1</strong>) bridges from your Vietnamese offer knowledge into the full 4-bucket compensation + relocation picture. Next, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a> goes deep into RSU mechanics, vesting schedules, refreshers, stock risk, and official tax references; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a> trains you to negotiate politely in English with competing offers; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a> covers background checks, references, and leaving your old job well; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a> walks through official government visa pages for Singapore, Japan, Europe, and remote work; and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lesson 9.6</a> turns everything into a hands-on offer evaluation lab and portfolio milestone.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — reading a headline "Year-1 package" or "4-year total stock grant" as permanent annual cash.</strong> Suppose an offer letter states "$120,000 in RSUs over 4 years, $25,000 Year-1 sign-on, $10,000 relocation". If you mentally treat sign-on and relocation as recurring yearly income, or confuse the 4-year stock grant with 1-year pay, you will overestimate your sustainable income by tens of thousands of dollars and suffer a painful "Year-2 cash drop" when one-time payments vanish.</p></div>

<h3>2. Base salary, bonuses, and equity: reading the four buckets of Total Compensation</h3>
<p><strong>Everyday analogy:</strong> think of <strong>RSU vesting like a loyalty bonus paid in yearly installments</strong>. Imagine your employer locks four envelopes in a company safe on your start date — one envelope opens after each year you stay. Inside each envelope are company shares, not fixed cash: if the company's stock rises, the envelope is worth more; if the stock drops, it is worth less; and if you resign the week before an envelope opens, that locked envelope stays in the safe.</p>

<div class="callout warn"><p><strong>Official-source discipline:</strong> Every salary, bonus, RSU, exchange rate, and tax number in this lesson is <strong>100% HYPOTHETICAL</strong> — invented purely so you can learn the math of reading an offer. Real company pay changes constantly by country, city, level, and hiring season, and is never published as a fixed global table. Public websites such as <code>levels.fyi</code> are <strong>user-reported, non-official aggregators</strong>: treat them only as rough directional context, never as guaranteed company policy.</p></div>

<p>Whenever a regional or big-tech recruiter walks you through an offer on a call or sends a written summary, immediately sort every single number into four separate buckets:</p>
<ol>
<li><strong>Base Salary (guaranteed monthly cash):</strong> Paid every month (or bi-weekly) regardless of stock swings. In Vietnam and parts of Asia (including some Singapore roles), companies may specify <strong>13 months</strong> (12 regular months + AWS / 13th-month Annual Wage Supplement); in the US and many global roles, base is quoted as an annual figure paid over 12 months. Base is the foundation that pays your rent and food.</li>
<li><strong>Target Annual / Performance Bonus (variable cash):</strong> Often written as a percentage of base (e.g., "target 10–15%") or months of salary (e.g., "target 1–3 months"). The keyword is <strong>target</strong>, not guaranteed: actual payout scales with both your performance rating and company/business-unit results.</li>
<li><strong>Sign-on Bonus (one-time cash):</strong> Paid in your first paycheck, after probation, or split across Year 1 and Year 2 to offset what you leave behind (such as an unvested bonus at your old job) or to bridge a back-loaded equity schedule. Almost always carries a <strong>repayment (clawback) period</strong> if you resign early.</li>
<li><strong>Equity / RSUs (time-locked stock):</strong> For publicly listed big-tech companies, equity is usually granted as <strong>RSUs (Restricted Stock Units)</strong> — a promise to deliver actual shares on scheduled vesting dates over 4 years. Some firms vest evenly (25% per year), while others vest unevenly (for example, low in Year 1 and heavier in Years 3–4, offset by Year 1–2 sign-on cash). You will dissect vesting schedules, cliffs, refreshers, and taxes in detail in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>.</li>
</ol>

<h4>Side-by-side anatomy: reading a hypothetical VN offer vs. a hypothetical Regional Big-Tech offer</h4>
<pre><code class="language-text">[HYPOTHETICAL NUMBERS — FOR READING PRACTICE ONLY, NOT REAL COMPANY PAY]

=== OFFER A: LOCAL VIETNAM PRODUCT COMPANY ===
Role / Level      : Backend Engineer (Junior / Fresher) — Ho Chi Minh City
Base Salary       : 25,000,000 VND / month x 13 months guaranteed = 325M VND/yr
Performance Bonus : Up to 1 month target (25M VND, performance-dependent)
Equity / Stock    : None (0 VND)
Relocation        : None (local hire)
-&gt; Year 1 = Year 2 = ~350M VND gross (~$14,000/yr at illustrative 25,000 VND/USD).
   Simple, flat cash flow. Zero stock-price risk. Zero relocation clawback.

=== OFFER B: REGIONAL TECH HUB (SINGAPORE) ===
Role / Level      : Software Engineer (New Grad / L3-equivalent) — Singapore
Base Salary       : 6,000 SGD / month x 12 months = 72,000 SGD/yr  &lt;-- Guaranteed monthly cash
Target Bonus      : 2 months target (~12,000 SGD/yr)               &lt;-- Variable, NOT guaranteed
Sign-on Bonus     : 8,000 SGD (paid Month 1; 12-month clawback)    &lt;-- ONE-TIME (Year 1 only!)
Equity (RSU)      : 48,000 SGD grant over 4 years (25%/yr = 12k/yr)&lt;-- Vests over time; stock moves
Relocation        : 10,000 SGD lump sum (12-month clawback)        &lt;-- ONE-TIME moving budget
-&gt; Headline Year 1 = 72k + 12k + 8k + 12k + 10k = 114,000 SGD.
-&gt; Recurring Year 2 = 72k + 12k + 12k = 96,000 SGD (15.8% lower than Year 1 headline!).</code></pre>

<div class="note-ct"><strong>Sample engineering parallel from notes.example:</strong> When Minh benchmarked LLM providers on <code>notes.example</code>, looking only at the single-turn unit price per token completely misled him — inside a multi-step agent loop, hidden wrapper tokens and reasoning tokens multiplied real spend far beyond the sticker price, which is why he built hard daily budget caps and measured actual total usage. Reading a big-tech offer works the exact same way: never judge by the big headline number on page 1; run a script to inspect Year 1 through Year 4 cash flow line by line.</div>

<h4>Run it yourself (Demo 1): Unpacking Year 1–4 Total Compensation across three offer styles</h4>
<p>Run <code>node chay/pvbt-9-1-neu-da-hoc-offer/01-offer-structure-unpacker.mjs</code> on your machine. Watch how the exact same unpacking logic reveals hidden <code>Y2_CASH_DROP</code>, <code>Y1_ONE_TIME_SPIKE</code>, and <code>BACK_LOADED_VESTING</code> flags across three hypothetical offers (Vietnamese product company, Singapore regional hub, and global big-tech style):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-offer-structure-unpacker.mjs</span>
<span class="tok-comment">// Unpacks HYPOTHETICAL offers (VN local vs Regional hub vs Global big-tech style)</span>
<span class="tok-comment">// into Year 1..4 guaranteed cash, variable cash, vested equity, and one-time money.</span>
<span class="tok-comment">// NOTE: ALL NUMBERS ARE HYPOTHETICAL FOR LEARNING ONLY — NOT REAL PAY OF ANY COMPANY.</span>

import assert from 'node:assert/strict';

const FX_TO_USD = {
  VND: 1 / 25000, <span class="tok-comment">// Illustrative rate for side-by-side intuition only</span>
  SGD: 0.75,      <span class="tok-comment">// Illustrative rate for side-by-side intuition only</span>
  USD: 1.0,
};

function unpackOffer(offer) {
  const rate = FX_TO_USD[offer.currency];
  const years = [1, 2, 3, 4].map((yr) =&gt; {
    const idx = yr - 1;
    const baseAnnual = offer.baseMonthly * offer.guaranteedMonths;
    const perfBonus = offer.baseMonthly * offer.targetBonusMonths;
    const signOn = offer.signOnByYear[idx] ?? 0;
    const reloc = yr === 1 ? offer.relocationLumpSum : 0;
    const equityVested = offer.totalEquity4Yr * (offer.vestSchedule[idx] ?? 0);

    const guaranteedCash = baseAnnual + signOn;
    const recurringTC = baseAnnual + perfBonus + equityVested;
    const headlineYearTotal = baseAnnual + perfBonus + signOn + equityVested + reloc;

    return {
      year: yr,
      baseAnnual,
      perfBonus,
      signOn,
      reloc,
      equityVested,
      guaranteedCash,
      recurringTC,
      headlineYearTotal,
      headlineUSD: headlineYearTotal * rate,
      recurringUSD: recurringTC * rate,
    };
  });

  const y1 = years[0];
  const y2 = years[1];
  const oneTimeShareY1 = (y1.signOn + y1.reloc) / y1.headlineYearTotal;
  const equityShareY2 = y2.equityVested / y2.headlineYearTotal;
  const year2DropPct = ((y2.headlineYearTotal - y1.headlineYearTotal) / y1.headlineYearTotal) * 100;

  const flags = [];
  if (oneTimeShareY1 &gt;= 0.20) {
    flags.push('Y1_ONE_TIME_SPIKE (&gt;20% of Y1 headline is sign-on/relocation)');
  }
  if (year2DropPct &lt;= -10) {
    flags.push('Y2_CASH_DROP (Y2 total drops &gt;10% after Y1 one-time payments end)');
  }
  if (equityShareY2 &gt;= 0.25) {
    flags.push('STOCK_VOLATILITY_EXPOSURE (&gt;=25% of Y2 pay moves with stock price)');
  }
  if (offer.vestSchedule[0] &lt;= 0.10 &amp;&amp; offer.totalEquity4Yr &gt; 0) {
    flags.push('BACK_LOADED_VESTING (low Y1 equity; leaving early forfeits most grant)');
  }

  return { offer, years, oneTimeShareY1, equityShareY2, year2DropPct, flags };
}

const OFFERS = [
  {
    id: 'OFFER-VN',
    label: 'Hypothetical VN Product Co (13 months + perf bonus, 0 equity)',
    currency: 'VND',
    baseMonthly: 25_000_000,
    guaranteedMonths: 13,
    targetBonusMonths: 1,
    signOnByYear: [0, 0, 0, 0],
    totalEquity4Yr: 0,
    vestSchedule: [0, 0, 0, 0],
    relocationLumpSum: 0,
  },
  {
    id: 'OFFER-REG',
    label: 'Hypothetical Regional Hub — Singapore (even 25%/yr RSU + relocation)',
    currency: 'SGD',
    baseMonthly: 6_000,
    guaranteedMonths: 12,
    targetBonusMonths: 2,
    signOnByYear: [8_000, 0, 0, 0],
    totalEquity4Yr: 48_000,
    vestSchedule: [0.25, 0.25, 0.25, 0.25],
    relocationLumpSum: 10_000,
  },
  {
    id: 'OFFER-BT',
    label: 'Hypothetical Global Big-Tech Style (Y1-Y2 sign-on + back-loaded RSU)',
    currency: 'USD',
    baseMonthly: 10_000,
    guaranteedMonths: 12,
    targetBonusMonths: 0,
    signOnByYear: [25_000, 15_000, 0, 0],
    totalEquity4Yr: 120_000,
    vestSchedule: [0.05, 0.15, 0.40, 0.40],
    relocationLumpSum: 10_000,
  },
];

const reports = OFFERS.map(unpackOffer);

<span class="tok-comment">// --- Unit tests (6 assertions) ---</span>
assert.equal(reports.length, 3);
assert.equal(reports[0].years[0].headlineYearTotal, 350_000_000);
assert.equal(reports[0].flags.length, 0);
assert.equal(reports[1].years[0].headlineYearTotal, 114_000); <span class="tok-comment">// 72k base + 12k bonus + 8k signon + 12k RSU + 10k reloc</span>
assert.equal(reports[1].years[1].headlineYearTotal, 96_000);  <span class="tok-comment">// 72k base + 12k bonus + 12k RSU</span>
assert.ok(reports[2].flags.some((f) =&gt; f.startsWith('BACK_LOADED_VESTING')));

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL NUMBERS] OFFER STRUCTURE UNPACKER (YEAR 1 TO YEAR 4) ===');
console.log('Note: Illustrative numbers &amp; fixed FX (1 USD = 25,000 VND; 1 SGD = 0.75 USD) for learning only.');
console.log('');

function fmt(amount, currency) {
  if (currency === 'VND') return (amount / 1_000_000).toFixed(1) + 'M VND';
  return amount.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ' + currency;
}

for (const r of reports) {
  const c = r.offer.currency;
  console.log('[' + r.offer.id + '] ' + r.offer.label);
  for (const y of r.years) {
    console.log(
      '  Year ' + y.year +
      ' | Base: ' + fmt(y.baseAnnual, c).padStart(11) +
      ' | Bonus: ' + fmt(y.perfBonus, c).padStart(10) +
      ' | SignOn+Reloc: ' + fmt(y.signOn + y.reloc, c).padStart(10) +
      ' | RSU: ' + fmt(y.equityVested, c).padStart(10) +
      ' | Total: ' + fmt(y.headlineYearTotal, c).padStart(11) +
      ' (~$' + Math.round(y.headlineUSD).toLocaleString('en-US') + ')'
    );
  }
  console.log(
    '  Y1 one-time share: ' + (r.oneTimeShareY1 * 100).toFixed(1) + '% | ' +
    'Y2 equity share: ' + (r.equityShareY2 * 100).toFixed(1) + '% | ' +
    'Y1-&gt;Y2 change: ' + (r.year2DropPct &gt;= 0 ? '+' : '') + r.year2DropPct.toFixed(1) + '%'
  );
  console.log('  Risk flags: ' + (r.flags.length ? r.flags.join(' ; ') : 'NONE (predictable cash-only structure)'));
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL NUMBERS] OFFER STRUCTURE UNPACKER (YEAR 1 TO YEAR 4) ===
Note: Illustrative numbers &amp; fixed FX (1 USD = 25,000 VND; 1 SGD = 0.75 USD) for learning only.

[OFFER-VN] Hypothetical VN Product Co (13 months + perf bonus, 0 equity)
  Year 1 | Base:  325.0M VND | Bonus:  25.0M VND | SignOn+Reloc:   0.0M VND | RSU:   0.0M VND | Total:  350.0M VND (~$14,000)
  Year 2 | Base:  325.0M VND | Bonus:  25.0M VND | SignOn+Reloc:   0.0M VND | RSU:   0.0M VND | Total:  350.0M VND (~$14,000)
  Year 3 | Base:  325.0M VND | Bonus:  25.0M VND | SignOn+Reloc:   0.0M VND | RSU:   0.0M VND | Total:  350.0M VND (~$14,000)
  Year 4 | Base:  325.0M VND | Bonus:  25.0M VND | SignOn+Reloc:   0.0M VND | RSU:   0.0M VND | Total:  350.0M VND (~$14,000)
  Y1 one-time share: 0.0% | Y2 equity share: 0.0% | Y1-&gt;Y2 change: +0.0%
  Risk flags: NONE (predictable cash-only structure)

[OFFER-REG] Hypothetical Regional Hub — Singapore (even 25%/yr RSU + relocation)
  Year 1 | Base:  72,000 SGD | Bonus: 12,000 SGD | SignOn+Reloc: 18,000 SGD | RSU: 12,000 SGD | Total: 114,000 SGD (~$85,500)
  Year 2 | Base:  72,000 SGD | Bonus: 12,000 SGD | SignOn+Reloc:      0 SGD | RSU: 12,000 SGD | Total:  96,000 SGD (~$72,000)
  Year 3 | Base:  72,000 SGD | Bonus: 12,000 SGD | SignOn+Reloc:      0 SGD | RSU: 12,000 SGD | Total:  96,000 SGD (~$72,000)
  Year 4 | Base:  72,000 SGD | Bonus: 12,000 SGD | SignOn+Reloc:      0 SGD | RSU: 12,000 SGD | Total:  96,000 SGD (~$72,000)
  Y1 one-time share: 15.8% | Y2 equity share: 12.5% | Y1-&gt;Y2 change: -15.8%
  Risk flags: Y2_CASH_DROP (Y2 total drops &gt;10% after Y1 one-time payments end)

[OFFER-BT] Hypothetical Global Big-Tech Style (Y1-Y2 sign-on + back-loaded RSU)
  Year 1 | Base: 120,000 USD | Bonus:      0 USD | SignOn+Reloc: 35,000 USD | RSU:  6,000 USD | Total: 161,000 USD (~$161,000)
  Year 2 | Base: 120,000 USD | Bonus:      0 USD | SignOn+Reloc: 15,000 USD | RSU: 18,000 USD | Total: 153,000 USD (~$153,000)
  Year 3 | Base: 120,000 USD | Bonus:      0 USD | SignOn+Reloc:      0 USD | RSU: 48,000 USD | Total: 168,000 USD (~$168,000)
  Year 4 | Base: 120,000 USD | Bonus:      0 USD | SignOn+Reloc:      0 USD | RSU: 48,000 USD | Total: 168,000 USD (~$168,000)
  Y1 one-time share: 21.7% | Y2 equity share: 11.8% | Y1-&gt;Y2 change: -5.0%
  Risk flags: Y1_ONE_TIME_SPIKE (&gt;20% of Y1 headline is sign-on/relocation) ; BACK_LOADED_VESTING (low Y1 equity; leaving early forfeits most grant)</div>

<p>Measured on the authoring machine (macOS arm64, Node.js v26.8.1 — deterministic math, identical on your machine). Look closely at <code>OFFER-BT</code>: in Year 1, only <code>6,000 USD</code> (5%) of the <code>120,000 USD</code> stock grant vests while <code>35,000 USD</code> comes from one-time sign-on + relocation cash. By Year 3 and Year 4, <code>48,000 USD/year</code> depends on stock price. That single table explains why two offers with the same Year-1 headline can behave completely differently over 4 years.</p>

<h3>3. Relocation packages and real purchasing power: why nominal pay across borders can mislead</h3>
<p><strong>Everyday analogy:</strong> comparing a Vietnamese salary to a Singapore or European salary by multiplying by the exchange rate is like <strong>judging two airline tickets by base airfare alone</strong> while ignoring baggage fees, airport transfers, hotel prices at the destination, and the cancellation penalty if you change your flight. Cross-border work brings both a <strong>relocation package</strong> and a completely different <strong>cost-of-living curve</strong>.</p>

<p>When a regional hub (such as Shopee or Grab in Singapore) or a global office sponsors your move from Vietnam, inspect all six components of the relocation package:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Visa &amp; Work-Pass Sponsorship</div><div class="lz-nsub">Company files and pays for the legal work permit (e.g., Singapore Employment Pass via <code>mom.gov.sg</code>) and legal counsel. Detailed official country routes are covered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Flights &amp; Temporary Housing</div><div class="lz-nsub">One-way airfare plus 14–30 nights in a hotel or serviced apartment while you inspect apartments, open a local bank account, and sign a lease.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lump Sum vs. Managed Reimbursement</div><div class="lz-nsub"><strong>Lump sum</strong> pays cash upfront (flexible, you keep leftovers, often taxed). <strong>Managed / reimbursed</strong> pays actual flight/hotel/mover invoices up to a cap (less flexibility, less tax surprise).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tax Gross-Up</div><div class="lz-nsub">In many countries, relocation cash counts as taxable income. With <strong>gross-up</strong>, the company pays extra tax on your behalf so the stated $10,000 actually lands as $10,000 net. Without it, local income tax is withheld according to the host country's tax brackets and your tax-residency status (verify with the local tax authority or the official tax references in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Settling-In &amp; Dependent Support</div><div class="lz-nsub">Rental deposit loans, furniture/shipping allowances, or dependent pass fees if you relocate with a spouse or family.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Clawback / Repayment Clause</div><div class="lz-nsub">Requires repaying relocation (and often sign-on cash) if you resign voluntarily within 12 or 24 months. Check two critical words: <strong>full vs. pro-rated</strong>, and <strong>gross vs. net</strong> repayment basis!</div></div></div>
</div>

<h4>The math intuition behind real savings &amp; relocation break-even — by hand and in NumPy (Demo 2)</h4>
<p><strong>Plain-English intuition first:</strong> what determines whether moving abroad actually improves your finances is <strong>not</strong> your nominal salary converted to VND — it is how much money stays in your savings account <em>after</em> local taxes and local monthly rent/living costs, and how many months it takes for that extra savings to pay back any upfront moving gap (security deposits, first-month rent, basic furniture not covered by the relocation stipend).</p>

<p>Write four tiny formulas (all variables in the same currency, here USD for side-by-side comparison):</p>
<ul>
<li><strong>Net Annual Savings:</strong> <code>S = Y<sub>net</sub> - 12 · C<sub>month</sub></code></li>
<li><strong>Savings Rate:</strong> <code>r<sub>save</sub> = S / Y<sub>net</sub></code></li>
<li><strong>Purchasing-Power Coverage Ratio:</strong> <code>P = Y<sub>net</sub> / (12 · C<sub>month</sub>)</code> (how many times your take-home pay covers baseline living costs; <code>2.0x</code> means you earn double what you spend).</li>
<li><strong>Relocation Break-Even Months:</strong> <code>M<sub>be</sub> = max(0, E<sub>move</sub> - R<sub>net</sub>) / ΔS<sub>month</sub></code></li>
</ul>
<p>Every symbol explained: <code>Y<sub>net</sub></code> = estimated annual after-tax take-home income; <code>C<sub>month</sub></code> = monthly local living cost (rent, food, transit, utilities); <code>E<sub>move</sub></code> = upfront out-of-pocket moving cost (lease deposit, first month rent, setup); <code>R<sub>net</sub></code> = net relocation cash received after any tax withholding; <code>ΔS<sub>month</sub></code> = monthly savings gain over staying in Vietnam.</p>

<p><strong>Hand calculation on three hypothetical scenarios</strong> (illustrative numbers only):</p>
<ul>
<li><strong>Scenario A (Stay in VN):</strong> <code>Y<sub>net</sub> = $12,600</code>, <code>C<sub>month</sub> = $600</code> ⇒ <code>12 · C<sub>month</sub> = $7,200</code> ⇒ <code>S = 12,600 - 7,200 = $5,400/yr</code> (<code>$450/mo</code>), <code>r<sub>save</sub> = 5,400 / 12,600 = 42.9%</code>, <code>P = 12,600 / 7,200 = 1.75x</code>.</li>
<li><strong>Scenario B (Regional hub, shared housing):</strong> <code>Y<sub>net</sub> = $60,000</code>, <code>C<sub>month</sub> = $2,500</code> ⇒ <code>12 · C<sub>month</sub> = $30,000</code> ⇒ <code>S = $30,000/yr</code> (<code>$2,500/mo</code>), <code>P = 2.00x</code>. Monthly savings gain over A: <code>ΔS<sub>month</sub> = 2,500 - 450 = $2,050/mo</code>. Moving gap: <code>E<sub>move</sub> - R<sub>net</sub> = 8,000 - 5,600 = $2,400</code> ⇒ <code>M<sub>be</sub> = 2,400 / 2,050 ≈ 1.17 months</code>.</li>
<li><strong>Scenario C (Exact SAME regional offer, solo studio &amp; higher spend):</strong> <code>Y<sub>net</sub> = $60,000</code>, <code>C<sub>month</sub> = $4,200</code> ⇒ <code>12 · C<sub>month</sub> = $50,400</code> ⇒ <code>S = $9,600/yr</code> (<code>$800/mo</code>), <code>r<sub>save</sub> = 16.0%</code>, <code>P = 1.19x</code>. Monthly savings gain over A: <code>ΔS<sub>month</sub> = 800 - 450 = $350/mo</code>. Moving gap: <code>9,500 - 5,600 = $3,900</code> ⇒ <code>M<sub>be</sub> = 3,900 / 350 ≈ 11.14 months</code>!</li>
</ul>

<p>Verify every single hand-calculated number using Python + NumPy by running <code>.venv/bin/python chay/pvbt-9-1-neu-da-hoc-offer/02-purchasing-power-savings-model.py</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-purchasing-power-savings-model.py</span>
<span class="tok-comment"># Synthetic NumPy model: why nominal salary alone misleads when comparing a local VN offer</span>
<span class="tok-comment"># against a regional relocation offer — verifies hand calculations for net annual savings,</span>
<span class="tok-comment"># purchasing-power coverage ratio, and relocation break-even months.</span>
<span class="tok-comment"># NOTE: [HYPOTHETICAL NUMBERS] for intuition only; not real tax tables or company pay.</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># Three hypothetical scenarios normalized to USD/year (illustrative FX only)</span>
<span class="tok-comment"># Columns: [net_annual_income_usd, monthly_living_cost_usd, upfront_move_cost_usd, net_reloc_cash_usd]</span>
labels = [
    "A: Local VN (no move)        ",
    "B: Regional (shared housing) ",
    "C: Regional (solo studio)    ",
]

data = np.array([
    [12_600.0,   600.0,     0.0,     0.0],  <span class="tok-comment"># Stay local: $12,600/yr net, $600/mo living</span>
    [60_000.0, 2_500.0, 8_000.0, 5_600.0],  <span class="tok-comment"># Regional shared room: $60k/yr net, $2,500/mo</span>
    [60_000.0, 4_200.0, 9_500.0, 5_600.0],  <span class="tok-comment"># Same offer, solo studio + higher spend: $4,200/mo</span>
], dtype=float)

net_annual = data[:, 0]
monthly_cost = data[:, 1]
upfront_move = data[:, 2]
net_reloc_cash = data[:, 3]

annual_cost = 12.0 * monthly_cost
annual_savings = net_annual - annual_cost
savings_rate = annual_savings / net_annual
coverage_ratio = net_annual / annual_cost  <span class="tok-comment"># &gt;1.0 means surplus; 2.0 means income = 2x living cost</span>

<span class="tok-comment"># Monthly savings gain compared to Scenario A (staying local)</span>
base_monthly_savings = annual_savings[0] / 12.0
monthly_savings = annual_savings / 12.0
delta_monthly_savings = monthly_savings - base_monthly_savings

<span class="tok-comment"># Uncovered upfront moving cost = max(0, upfront_move - net_reloc_cash)</span>
out_of_pocket = np.maximum(0.0, upfront_move - net_reloc_cash)
break_even_months = np.divide(
    out_of_pocket,
    delta_monthly_savings,
    out=np.zeros_like(out_of_pocket),
    where=delta_monthly_savings &gt; 0,
)

<span class="tok-comment"># --- Unit tests (6 assertions matching hand calculations) ---</span>
assert np.isclose(annual_savings[0], 5_400.0)
assert np.isclose(annual_savings[1], 30_000.0)
assert np.isclose(annual_savings[2], 9_600.0)
assert np.isclose(coverage_ratio[0], 1.75)
assert np.isclose(coverage_ratio[1], 2.00)
assert np.isclose(break_even_months[2], 3_900.0 / 350.0, atol=1e-4)  <span class="tok-comment"># 11.14 months</span>

print("Unit tests: OK 6/6")
print("=== [HYPOTHETICAL MODEL] NOMINAL TAKE-HOME VS REAL ANNUAL SAVINGS ===")
print("Scenario                      | Net/yr   | Cost/yr  | Save/yr  | Save% | Ratio | MoveGap | BreakEven")
print("-" * 102)
for i, lbl in enumerate(labels):
    be_str = "   0.0 mo" if i == 0 else f"{break_even_months[i]:6.2f} mo"
    print(
        f"{lbl} | &#36;{net_annual[i]:7,.0f} | &#36;{annual_cost[i]:7,.0f} | "
        f"&#36;{annual_savings[i]:7,.0f} | {savings_rate[i]*100:4.1f}% | "
        f"{coverage_ratio[i]:4.2f}x | &#36;{out_of_pocket[i]:6,.0f} | {be_str}"
    )

print("")
print("ASCII chart — Estimated Annual Savings (each '#' = $1,000 USD/year):")
for i, lbl in enumerate(labels):
    bars = "#" * int(round(annual_savings[i] / 1000.0))
    print(f"  {lbl} | {bars} (&#36;{annual_savings[i]:,.0f})")

print("")
print(
    f"Key takeaway: B and C have the EXACT same $60,000 net pay, yet B saves "
    f"&#36;{annual_savings[1] - annual_savings[2]:,.0f}/yr more than C "
    f"and recovers its moving gap in {break_even_months[1]:.2f} months vs {break_even_months[2]:.2f} months."
)</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL MODEL] NOMINAL TAKE-HOME VS REAL ANNUAL SAVINGS ===
Scenario                      | Net/yr   | Cost/yr  | Save/yr  | Save% | Ratio | MoveGap | BreakEven
------------------------------------------------------------------------------------------------------
A: Local VN (no move)         | $ 12,600 | $  7,200 | $  5,400 | 42.9% | 1.75x | $     0 |    0.0 mo
B: Regional (shared housing)  | $ 60,000 | $ 30,000 | $ 30,000 | 50.0% | 2.00x | $ 2,400 |   1.17 mo
C: Regional (solo studio)     | $ 60,000 | $ 50,400 | $  9,600 | 16.0% | 1.19x | $ 3,900 |  11.14 mo

ASCII chart — Estimated Annual Savings (each '#' = $1,000 USD/year):
  A: Local VN (no move)         | ##### ($5,400)
  B: Regional (shared housing)  | ############################## ($30,000)
  C: Regional (solo studio)     | ########## ($9,600)

Key takeaway: B and C have the EXACT same $60,000 net pay, yet B saves $20,400/yr more than C and recovers its moving gap in 1.17 months vs 11.14 months.</div>

<p>Measured on the authoring machine (macOS arm64, Python 3.14.6, NumPy 2.5.2 — exact deterministic math). Look at the ASCII bar chart: Scenario B and Scenario C sign the <strong>exact same offer letter</strong>, yet one housing decision creates a <code>$20,400/year</code> gap in real savings and pushes the moving break-even from <code>1.17 months</code> to nearly a full year (<code>11.14 months</code>).</p>

<h4>Run it yourself (Demo 3): Auditing relocation tax gross-up and early-exit clawback</h4>
<p>Before signing any relocation addendum, run <code>node chay/pvbt-9-1-neu-da-hoc-offer/03-relocation-clawback-auditor.mjs</code>. Watch what happens to <code>REL-1</code> when an engineer receives a $10,000 lump sum with <em>no</em> tax gross-up and resigns at Month 9 under a 12-month <strong>full gross</strong> clawback — and to <code>REL-3</code> when a grossed-up $15,000 package carries a 24-month <strong>full gross</strong> clawback on the employer's full <code>$18,750</code> gross outlay:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-relocation-clawback-auditor.mjs</span>
<span class="tok-comment">// Audits HYPOTHETICAL relocation packages: cash lump-sum vs managed reimbursement,</span>
<span class="tok-comment">// tax gross-up impact, and repayment (clawback) owed if leaving at month 9.</span>
<span class="tok-comment">// NOTE: ALL NUMBERS AND TAX RATES ARE HYPOTHETICAL FOR LEARNING ONLY.</span>

import assert from 'node:assert/strict';

function auditRelocation(pkg, leaveAtMonth) {
  <span class="tok-comment">// Total gross outlay paid by employer:</span>
  <span class="tok-comment">// - Without gross-up: company spends nominalAmount; tax is withheld from the employee.</span>
  <span class="tok-comment">// - With gross-up: company grosses up so employee receives nominalAmount net after tax.</span>
  const grossOutlay = pkg.taxGrossUp
    ? pkg.nominalAmount / (1 - pkg.assumedTaxRate)
    : pkg.nominalAmount;
  const taxAmount = grossOutlay * pkg.assumedTaxRate;
  const netReceived = grossOutlay - taxAmount;

  <span class="tok-comment">// Clawback calculation if the employee resigns voluntarily at leaveAtMonth</span>
  let repaymentOwed = 0;
  if (leaveAtMonth &lt; pkg.clawbackMonths) {
    const base = pkg.clawbackBasis === 'GROSS' ? grossOutlay : netReceived;
    if (pkg.clawbackType === 'FULL') {
      repaymentOwed = base;
    } else if (pkg.clawbackType === 'PRORATED') {
      const remainingFraction = (pkg.clawbackMonths - leaveAtMonth) / pkg.clawbackMonths;
      repaymentOwed = base * remainingFraction;
    }
  }

  <span class="tok-comment">// Cash delta if leaving early (negative means you must write a check OUT of pocket)</span>
  const netKeptIfLeaving = netReceived - repaymentOwed;

  const missingQuestions = [];
  if (!pkg.taxGrossUp) {
    missingQuestions.push('Is the lump sum taxed as regular income, or is there a tax gross-up?');
  }
  if (pkg.clawbackBasis === 'GROSS') {
    missingQuestions.push('If clawback triggers, do I repay GROSS or NET after-tax amount?');
  }
  if (pkg.clawbackType === 'FULL' &amp;&amp; pkg.clawbackMonths &gt; 12) {
    missingQuestions.push('Can the ' + pkg.clawbackMonths + '-month full clawback be pro-rated by months served?');
  }
  if (!pkg.includesTempHousing) {
    missingQuestions.push('Are temporary hotel/serviced apartment nights and visa fees covered separately?');
  }

  return {
    id: pkg.id,
    name: pkg.name,
    nominalAmount: pkg.nominalAmount,
    grossOutlay,
    taxAmount,
    netReceived,
    leaveAtMonth,
    repaymentOwed,
    netKeptIfLeaving,
    missingQuestions,
  };
}

const PACKAGES = [
  {
    id: 'REL-1',
    name: 'Lump-sum cash ($10,000), NO gross-up (20% assumed tax), 12-mo FULL GROSS clawback',
    nominalAmount: 10_000,
    taxGrossUp: false,
    assumedTaxRate: 0.20,
    clawbackMonths: 12,
    clawbackType: 'FULL',
    clawbackBasis: 'GROSS',
    includesTempHousing: false,
  },
  {
    id: 'REL-2',
    name: 'Lump-sum cash ($10,000), WITH tax gross-up (20% assumed tax), 12-mo PRORATED NET clawback',
    nominalAmount: 10_000,
    taxGrossUp: true,
    assumedTaxRate: 0.20,
    clawbackMonths: 12,
    clawbackType: 'PRORATED',
    clawbackBasis: 'NET',
    includesTempHousing: true,
  },
  {
    id: 'REL-3',
    name: 'Managed package ($15,000 flight+30d hotel), WITH gross-up (20% assumed tax), 24-mo FULL GROSS clawback',
    nominalAmount: 15_000,
    taxGrossUp: true,
    assumedTaxRate: 0.20,
    clawbackMonths: 24,
    clawbackType: 'FULL',
    clawbackBasis: 'GROSS',
    includesTempHousing: true,
  },
];

const LEAVE_MONTH = 9;
const audits = PACKAGES.map((p) =&gt; auditRelocation(p, LEAVE_MONTH));

<span class="tok-comment">// --- Unit tests (6 assertions) ---</span>
assert.equal(audits.length, 3);
assert.equal(audits[0].netReceived, 8_000);
assert.equal(audits[0].netKeptIfLeaving, -2_000); <span class="tok-comment">// Owes $2,000 MORE than cash received!</span>
assert.equal(audits[1].repaymentOwed, 2_500);     <span class="tok-comment">// (12-9)/12 * 10,000 = 2,500</span>
assert.equal(audits[2].grossOutlay, 18_750);      <span class="tok-comment">// $15,000 / (1 - 0.20) = $18,750</span>
assert.equal(audits[2].netKeptIfLeaving, -3_750); <span class="tok-comment">// GROSS clawback on grossed-up package -&gt; -$3,750!</span>

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL AUDIT] RELOCATION PACKAGES IF VOLUNTARILY LEAVING AT MONTH ' + LEAVE_MONTH + ' ===');
console.log('');

for (const a of audits) {
  console.log('[' + a.id + '] ' + a.name);
  console.log(
    '  Gross outlay: $' + a.grossOutlay.toLocaleString('en-US') +
    ' | Tax (20% assumed): $' + a.taxAmount.toLocaleString('en-US') +
    ' | Net received: $' + a.netReceived.toLocaleString('en-US')
  );
  console.log(
    '  If leaving at Month ' + a.leaveAtMonth +
    ' -&gt; Repayment owed: $' + a.repaymentOwed.toLocaleString('en-US') +
    ' | Net cash kept: ' + (a.netKeptIfLeaving &lt; 0 ? '-$' + Math.abs(a.netKeptIfLeaving).toLocaleString('en-US') : '$' + a.netKeptIfLeaving.toLocaleString('en-US'))
  );
  console.log('  Questions to email recruiter before signing (' + a.missingQuestions.length + '):');
  if (a.missingQuestions.length === 0) {
    console.log('    - Core clawback &amp; gross-up terms already clear; confirm visa/dependent coverage.');
  } else {
    for (const q of a.missingQuestions) {
      console.log('    - ' + q);
    }
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL AUDIT] RELOCATION PACKAGES IF VOLUNTARILY LEAVING AT MONTH 9 ===

[REL-1] Lump-sum cash ($10,000), NO gross-up (20% assumed tax), 12-mo FULL GROSS clawback
  Gross outlay: $10,000 | Tax (20% assumed): $2,000 | Net received: $8,000
  If leaving at Month 9 -&gt; Repayment owed: $10,000 | Net cash kept: -$2,000
  Questions to email recruiter before signing (3):
    - Is the lump sum taxed as regular income, or is there a tax gross-up?
    - If clawback triggers, do I repay GROSS or NET after-tax amount?
    - Are temporary hotel/serviced apartment nights and visa fees covered separately?

[REL-2] Lump-sum cash ($10,000), WITH tax gross-up (20% assumed tax), 12-mo PRORATED NET clawback
  Gross outlay: $12,500 | Tax (20% assumed): $2,500 | Net received: $10,000
  If leaving at Month 9 -&gt; Repayment owed: $2,500 | Net cash kept: $7,500
  Questions to email recruiter before signing (0):
    - Core clawback &amp; gross-up terms already clear; confirm visa/dependent coverage.

[REL-3] Managed package ($15,000 flight+30d hotel), WITH gross-up (20% assumed tax), 24-mo FULL GROSS clawback
  Gross outlay: $18,750 | Tax (20% assumed): $3,750 | Net received: $15,000
  If leaving at Month 9 -&gt; Repayment owed: $18,750 | Net cash kept: -$3,750
  Questions to email recruiter before signing (2):
    - If clawback triggers, do I repay GROSS or NET after-tax amount?
    - Can the 24-month full clawback be pro-rated by months served?</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — converting an overseas salary straight into VND and ignoring tax withholding + clawback.</strong> Seeing "6,000 SGD × 19,000 VND = 114 million VND/month" makes every local offer look tiny — until you subtract local rent, food, taxes, an upfront 2-month rental deposit, and realize that a "10,000 USD lump sum" with no tax gross-up and a 12-month full gross clawback can leave you writing a <code>$2,000</code> check out of pocket if you resign at Month 9. Always compare <strong>net savings + career growth + clawback terms</strong>, never raw FX conversions.</p></div>

<h3>4. Four-step offer audit workflow and recruiter clarification template</h3>
<p>Before you say "yes" or begin negotiating (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>), run every regional or big-tech offer through this four-step audit:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Unpack Year 1–4</span><span class="lz-d">Split the offer into base, target bonus, sign-on, yearly RSU vest, and relocation. Never mix one-time money into recurring pay.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check Liquidity &amp; Risk</span><span class="lz-d">Confirm whether equity is publicly traded RSUs or private illiquid shares, and check whether vesting is even or back-loaded (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Model Real Savings</span><span class="lz-d">Subtract local taxes and realistic housing/living costs, plus the upfront moving gap after relocation tax withholding.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Clarify Terms in Writing</span><span class="lz-d">Email the recruiter to lock down level, bonus payout rules, tax gross-up, clawback wording, and visa timeline before negotiating or signing.</span></div>
</div>

<p>When details are missing from a verbal offer call (very common!), send a short, appreciative clarification email in English (for general business email structure, see <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Technical English at Work 4.1</a>). Note that this template is strictly for <strong>clarifying facts</strong> — polite negotiation with competing offers is drilled in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>:</p>

<pre><code class="language-text">Subject: Follow-up questions on the [Role Name] offer — [Your Name]

Hi [Recruiter Name],

Thank you again for sharing the offer details for the [Role Name] role on the [Team Name] team.
I am very excited about the team and the work ahead.

Before I review the full package carefully, could you please clarify a few details in writing?
1. Level &amp; Base: Could you confirm the official internal level and whether base is paid over 12 or 13 months?
2. Bonus: Is the annual bonus guaranteed or performance-based, and is Year 1 pro-rated by start date?
3. Equity (RSUs): What is the exact 4-year vesting schedule (including any 1-year cliff), and how is the initial share count calculated?
4. Relocation: Is the relocation support paid as a lump sum or managed reimbursement, and does it include a tax gross-up plus temporary housing?
5. Clawback: What is the repayment period for sign-on and relocation — and is it pro-rated or full, gross or net?

Thank you so much for your help. I appreciate your time and look forward to your reply.

Best regards,
[Your Name]</code></pre>

<div class="callout ok"><p><strong>Quick guide to what each of the 5 questions locks down:</strong></p>
<ol>
<li><strong>Level &amp; Base:</strong> Confirms your exact internal level band and whether base salary is divided across 12 or 13 months.</li>
<li><strong>Bonus:</strong> Clarifies whether the annual bonus is guaranteed or performance-based, and whether Year 1 is <code>pro-rated by start date</code> (scaled to the fraction of the calendar or fiscal year you actually work).</li>
<li><strong>Equity (RSUs):</strong> Confirms the exact 4-year vesting calendar (including any <code>1-year cliff</code>) and how the <code>initial share count calculated</code> rule converts a dollar grant into a fixed share count (e.g., using a 30-day average stock price).</li>
<li><strong>Relocation:</strong> Distinguishes upfront cash (<code>lump sum</code>) from direct billing (<code>managed reimbursement</code>), and checks for <code>tax gross-up</code> plus temporary housing.</li>
<li><strong>Clawback:</strong> Locks down the <code>repayment period</code> (how many months you must stay before repayment drops to zero) and whether early exit triggers <code>pro-rated or full</code>, <code>gross or net</code> repayment.</li>
</ol></div>

<h3>5. What if…? and the scammer / deceptive-offer angle</h3>
<p><strong>What if a recruiter asks "What is your expected total compensation?" during the very first screening call?</strong> Do not anchor yourself low by quoting your Vietnamese intern allowance, and do not guess an overseas number blindly. A calm, honest response works across regional and global firms: <em>"I am still learning about the role scope and local level band in Singapore. Could you share the compensation band for this level so we make sure we are aligned?"</em> If forced to give a range later, study official level expectations (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>) and separate base from equity rather than quoting one vague monthly figure.</p>

<p><strong>What if you relocate abroad, hate the team at Month 8, and face a 12-month relocation clawback?</strong> First, check whether your company allows <strong>internal team transfer</strong> after 6–12 months — at many large tech firms, transferring to another team inside the same legal entity does <em>not</em> trigger repayment, because you remain employed by the company. Second, if you must resign to join another company, calculate the exact repayment using Demo 3 and check whether your new employer's sign-on bonus can offset it (never lie about the amount — show the clause truthfully if asked).</p>

<p><strong>What if a private startup offers massive "paper equity" that looks larger than a public big-tech offer?</strong> Publicly traded big-tech RSUs convert into real shares you can sell on a stock exchange once vested (subject to company trading windows). Unlisted startup options or private shares are <strong>illiquid</strong>: you cannot sell them on an open market until an IPO or acquisition happens, and many startups never reach one. Treat illiquid private equity as a high-risk lottery ticket on top of your cash base, never as 1:1 equivalent to cash or public RSUs — and always weigh your 2–5 year career ladder (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>).</p>

<div class="callout danger"><p><strong>🕵️ Scammer &amp; deceptive-offer angle — overseas "visa / relocation fee" fraud and inflated headline packages:</strong> Unlike local internship scams that ask for training fees or OTPs, international tech job scams exploit candidates eager to move abroad. Fraudsters spoof real regional or big-tech brands using lookalike domains (e.g., <code>careers-company-sg.com</code> instead of the official career portal), issue a polished PDF offer with generous "equity and relocation", and then demand an upfront wire transfer for a <strong>"visa processing deposit"</strong>, <strong>"embassy courier / medical fee"</strong>, or <strong>"approved relocation agency booking"</strong>. <strong>Defense:</strong> (1) Real regional and big-tech employers pay corporate immigration counsel and work-pass filing fees directly — <strong>never</strong> wire money or crypto to unlock a job offer or work pass. (2) Verify every recruiter email domain against official career portals (<code>amazon.jobs</code>, <code>careers.google.com</code>, <code>careers.shopee.sg</code>, <code>grab.careers</code>) and confirm visa procedures exclusively on official government sites such as Singapore's Ministry of Manpower (<code>mom.gov.sg</code>). (3) Against legal-but-misleading "headline TC" pitches from third-party agencies, insist on a written breakdown separating recurring annual base from one-time relocation and 4-year stock totals.</p></div>

<h3>6. How companies actually do this</h3>
<p>Behind the scenes, regional hubs and global big-tech companies run compensation very differently from small local software shops where one founder decides your salary over coffee:</p>
<ul>
<li><strong>Interviewers score signal and level — a separate team builds the offer:</strong> On official hiring pages such as Google's <em>How we hire</em> and Amazon's <em>How we hire</em>, interviewers evaluate technical and behavioral evidence against standardized criteria to decide <em>hire/no-hire</em> and recommend a <em>level</em>. They rarely know your salary expectations. Once approved, a dedicated recruiting and compensation team builds the package inside the official pay band for that exact level and office location (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>).</li>
<li><strong>Why compensation mixes cash and multi-year stock:</strong> Base salary covers reliable local living expenses; variable bonus ties a slice of pay to annual impact; multi-year RSUs align engineers with long-term product and company health while incentivizing retention past Year 1.</li>
<li><strong>Global mobility and immigration vendors handle the move:</strong> When you accept a cross-border offer, HR typically introduces two external specialists — an immigration law firm to file your work pass (e.g., Singapore Employment Pass) and a global mobility / relocation team (the unit coordinating international moves) to book flights, temporary housing, and shipment. Expect lead times of several weeks to a few months before your start date (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a>).</li>
<li><strong>Clarifying questions and polite negotiation are expected:</strong> Asking clear written questions about vesting, bonus pro-ration, tax gross-up, and clawback signals engineering maturity — not greed. You are auditing a multi-year legal and financial contract with the same rigor you apply to production deployments.</li>
</ul>

<h3>7. What interviewers and recruiters will ask</h3>
<p>Offer and relocation questions come mainly from recruiters and hiring managers, and their depth scales with your career ladder:</p>
<ol>
<li><strong>Intern / OJT level — "Are you open to relocating for this role, and do you understand how our intern stipend and housing support work?"</strong>
  <ul>
  <li><em>Model answer:</em> "Yes, I am open to relocating. Could you clarify whether the internship provides a flat monthly stipend plus a housing allowance or company-arranged housing, and whether travel reimbursement is included?"</li>
  <li><em>Likely follow-up ("Why?"):</em> "Do you have university OJT dates or visa constraints that affect your start date?" → Always state your exact OJT window and passport readiness clearly.</li>
  <li><em>Common mistake:</em> Saying "anywhere is fine, I don't care about money" without checking whether the stipend actually covers rent in the target city.</li>
  </ul>
</li>
<li><strong>New Grad / 0–1 year level — "What are your compensation expectations for this position?"</strong>
  <ul>
  <li><em>Model answer:</em> "I am most focused on finding the right level and team where I can contribute in backend/DevOps or AI engineering. Since total compensation here combines base, bonus, and equity tied to local bands, could you share the target range for this new-grad level?"</li>
  <li><em>Likely follow-up ("Why?"):</em> "What if you have to give us a number to move forward in the system?" → Give a well-researched range framed around total compensation (clearly separating base vs. equity) and note it is flexible pending full package and relocation details.</li>
  <li><em>Common mistake:</em> Quoting a local Vietnamese monthly net figure for a regional Singapore role, or quoting a random figure from an unverified forum without understanding base vs. RSU.</li>
  </ul>
</li>
<li><strong>Mid-level / 1–2 years (VN product company → Regional hub) — "Why are you willing to relocate, and what factors matter most as you compare our offer?"</strong>
  <ul>
  <li><em>Model answer:</em> "I want to work directly on regional-scale production systems with strong engineering standards. When comparing offers, I look at four things together: team scope and mentorship, level band and Year-2 recurring compensation (not just Year-1 sign-on), net savings after local housing, and clear relocation/visa support."</li>
  <li><em>Likely follow-up ("Why?"):</em> "How soon could you relocate after work-pass approval?" → State your current notice period per your Vietnamese contract plus realistic packing/handover time (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>).</li>
  <li><em>Common mistake:</em> Saying only "because Singapore pays 4x Vietnam" — signals you haven't modeled cost of living or long-term engineering fit.</li>
  </ul>
</li>
<li><strong>Senior / 3+ years (Global Big Tech) — "How do you weigh base salary versus equity and sign-on in our offer?"</strong>
  <ul>
  <li><em>Model answer:</em> "I evaluate the 4-year cash flow as a whole: base needs to comfortably cover living costs and savings in this city, sign-on helps bridge any unvested bonus or moving gap in Year 1, and RSU vesting aligns me with the company over the 3–4 year horizon — so I'd love to review the exact vesting schedule and tax gross-up on relocation."</li>
  <li><em>Likely follow-up ("Why?"):</em> "If base is at the top of the band, would additional sign-on or equity close the gap?" → Be ready to discuss trade-offs calmly (drilled in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>).</li>
  <li><em>Common mistake:</em> Demanding a higher base above the level band while ignoring that sign-on or equity is where the company actually has flexibility.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-9-1-neu-da-hoc-offer/01-offer-structure-unpacker.mjs</code> on your machine and verify it prints <code>Unit tests: OK 6/6</code>. Then add a fourth hypothetical offer object (e.g., a Vietnamese product company vs. a regional Singapore hub matching your own 2-year ladder target) and inspect which risk flags trigger.</li>
<li>Run <code>.venv/bin/python chay/pvbt-9-1-neu-da-hoc-offer/02-purchasing-power-savings-model.py</code> (or <code>python3</code> with <code>numpy</code> on your laptop). Replace the living-cost row with your realistic estimate for shared housing vs. solo studio in your target city, and record your resulting <code>BreakEven</code> months and <code>Coverage Ratio</code>.</li>
<li>Run <code>node chay/pvbt-9-1-neu-da-hoc-offer/03-relocation-clawback-auditor.mjs</code>, then test changing <code>LEAVE_MONTH</code> from <code>9</code> to <code>6</code> and <code>13</code> to see how full vs. pro-rated clawback behaves before and after the 12-month mark.</li>
<li>Copy the 5-question recruiter clarification template from Section 4 into your personal interview-kit notes folder (you will expand it with RSU and negotiation sheets in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lesson 9.6</a>).</li>
</ol>
<p><strong>Done when:</strong> all three scripts run cleanly with <code>Unit tests: OK 6/6</code>, you have a Year 1–4 breakdown comparing two hypothetical target offers, your personal relocation break-even month number, and a ready-to-send 5-question recruiter clarification email saved in your notes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Total Compensation (TC)</span><span class="v">Annual sum of base salary + target bonus + annualized vested equity (and sometimes Year-1 sign-on) — must always be inspected year by year.</span></div>
<div class="kv"><span class="k">Base Salary</span><span class="v">Guaranteed monthly cash paid regardless of stock price swings; forms the anchor of your living budget.</span></div>
<div class="kv"><span class="k">Sign-on Bonus</span><span class="v">One-time (or Year 1–2) cash paid upon joining to offset moving gaps or back-loaded equity; usually carries a repayment clawback.</span></div>
<div class="kv"><span class="k">RSU (Restricted Stock Unit)</span><span class="v">A company's promise to grant real shares on future dates while you remain employed; value rises or falls with the stock price.</span></div>
<div class="kv"><span class="k">Vesting Schedule</span><span class="v">The calendar defining what percentage of your stock grant unlocks each year or quarter (e.g., 25%/yr even vs. back-loaded).</span></div>
<div class="kv"><span class="k">Relocation Package</span><span class="v">Employer support for moving cities or countries: visa filing, flights, temporary housing, lump-sum cash or reimbursed moving bills.</span></div>
<div class="kv"><span class="k">Tax Gross-Up</span><span class="v">Extra payment by the employer covering taxes on your relocation benefit so you actually keep the stated net moving amount.</span></div>
<div class="kv"><span class="k">Clawback Clause</span><span class="v">Contract rule requiring you to repay sign-on or relocation money (full or pro-rated, gross or net) if you leave voluntarily before a set period.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Keep everything from <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a> (written verification, gross vs. net mindset, NDA/IP checks), and add four new lenses for regional/big-tech offers: multi-year cash flow, equity vesting, local purchasing power, and relocation clauses.</li>
<li>Always unpack an offer into four buckets across Years 1–4 — never treat Year-1 sign-on, relocation cash, or a 4-year stock grant total as permanent annual cash.</li>
<li>Nominal salary converted directly into VND misleads: two engineers with the exact same overseas offer can differ by tens of thousands of dollars in annual savings depending on rent and living costs.</li>
<li>Audit every relocation package for four details before signing: lump-sum vs. managed reimbursement, temporary housing, tax gross-up, and whether clawback is full vs. pro-rated and gross vs. net.</li>
<li>Never pay upfront "visa processing" or "relocation agency" fees — verify every international recruiter domain against official career portals and check visa rules only on official government sites.</li>
<li>Continue to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a> for RSU vesting/refresher/tax mechanics and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a> for English negotiation with competing offers.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of Google's standardized evaluation, hiring committee review, and offer stage.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Official guide to Amazon's hiring stages from application through debrief and written offer.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Official walkthrough of Microsoft's interview loop, offer discussion, and onboarding steps.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Singapore</span><span class="lc-sub">Official regional career portal to verify real job postings, roles, and legitimate company domains.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Singapore Ministry of Manpower — Employment Pass</span><span class="lc-sub">Official Singapore government reference for work-pass eligibility and employer sponsorship rules when relocating.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Offer, đãi ngộ và ra nước ngoài làm việc</span>
<h2>Offer big tech không phải một dòng lương tháng — mà là gói tiền mặt, cổ phiếu và chuyển vùng kéo dài nhiều năm</h2>
<p class="lead">Nếu bạn đã học xong bài offer của khoá <a href="/courses/interview-prep">IT Interview Prep</a>, bạn đã biết cách soi một offer thực tập hay fresher ở Việt Nam: lương gross (trước khấu trừ) so với net (thực nhận), bảo hiểm, giới hạn thử việc và điều khoản bảo mật. Khi bạn nhận offer từ công ty công nghệ khu vực (Shopee, Grab) hoặc big tech toàn cầu (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta), cấu trúc đổi hẳn: một dòng lương tháng phình thành <strong>lương cơ bản, thưởng, cổ phiếu mở khoá theo năm và gói chuyển vùng có điều kiện ràng buộc</strong>. Học xong bài này, bạn sẽ tự bóc tách được một offer nhiều năm mà không dính "ảo giác năm đầu", tính được sức mua và tiền tiết kiệm thật bằng Python/NumPy, và kiểm toán điều khoản hoàn trả chuyển vùng trước khi đặt bút ký.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Bạn đã biết gì từ IT Interview Prep — và điều gì đổi hẳn ở big tech</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 — Đọc và thương lượng offer</a> (và luyện viết email ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-5-lab-email-offer">9.5 — Lab: viết bốn email và chọn giữa hai offer</a>): cách kiểm 7 phần cốt lõi của offer thực tập/fresher tại Việt Nam, phép tính gross ra net với 10,5% bảo hiểm và giảm trừ gia cảnh 2026, quy định thử việc theo Bộ luật Lao động 2019, bảng so sánh OJT có trọng số và cách né lừa đảo thu phí đào tạo/OTP trong nước. Bài này <strong>không</strong> giảng lại những phần đó hay dùng lại ví dụ cũ; toàn bộ dung lượng dành cho phần MỚI khi có <strong>tổng đãi ngộ nhiều năm, cổ phiếu và chuyển vùng ra nước ngoài</strong>.</p></div>

<p><strong>Liên tưởng đời thường:</strong> một offer fresher bình thường ở Việt Nam giống như <strong>thẻ ăn căng-tin đóng tiền cố định theo tháng</strong> — nhìn một con số mỗi tháng (cộng thêm tháng lương 13 dịp Tết) là bạn biết gần như chính xác từng đồng rơi vào tài khoản. Offer của công ty khu vực hay big tech giống như <strong>hợp đồng thi công nhiều năm có mốc nghiệm thu và ngân sách công tác</strong>: bạn có tiền mặt định kỳ mỗi tháng (lương cơ bản), tiền thưởng theo kết quả, các két cổ phiếu khoá sẵn mở dần trong 4 năm nếu bạn còn ở lại (RSU/vesting — thưởng cổ phiếu trả góp theo năm), và khoản tiền chuyển chỗ ở có thể phải trả lại nếu nghỉ sớm (gói chuyển vùng kèm điều khoản hoàn trả).</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Chuyển vùng</span><span class="lz-v"><strong>Gói chuyển vùng &amp; Giấy phép lao động (Relocation):</strong> bảo lãnh visa, vé máy bay, nhà tạm, tiền mặt một cục hay thanh toán theo hoá đơn, bù thuế (tax gross-up) và điều khoản hoàn trả 12–24 tháng (clawback).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Cổ phiếu (RSU)</span><span class="lz-v"><strong>Thưởng cổ phiếu mở khoá theo thời gian:</strong> cổ phiếu cấp cho 4 năm và mở khoá theo lịch (vesting schedule) — giá trị lên xuống theo thị trường, nghỉ sớm thì phần chưa mở khoá biến mất (học kỹ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Tiền thưởng</span><span class="lz-v"><strong>Tiền mặt biến đổi &amp; một lần:</strong> thưởng hiệu suất hằng năm (phụ thuộc kết quả cá nhân + công ty) và thưởng gia nhập (sign-on bonus — trả một lần hoặc trong năm 1–2 rồi hết).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Lương &amp; Cấp bậc</span><span class="lz-v"><strong>Lương cơ bản (Base Salary) gắn với cấp bậc:</strong> dòng tiền mặt chắc chắn mỗi tháng, neo theo dải lương của đúng cấp bậc (level band) mà hội đồng chốt sau vòng phỏng vấn (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Nền · Đã nắm chắc</span><span class="lz-v"><strong>Kiến thức offer Việt Nam (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>):</strong> tư duy gross vs net, yêu cầu văn bản trước khi nghỉ việc cũ, soi NDA/sở hữu trí tuệ, thử việc và so sánh có trọng số.</span></div>
</div>

<p>Nhìn thẳng sự khác biệt giữa offer trong nước và offer khu vực / big tech:</p>

<table>
<thead>
<tr><th>Khía cạnh</th><th>Offer tại công ty Việt Nam (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>)</th><th>Offer công ty khu vực / Big Tech (Chương 9)</th></tr>
</thead>
<tbody>
<tr><td><strong>Cách công ty báo con số</strong></td><td>Lương gross hoặc net theo tháng (VND), hay nhân 13 tháng (thưởng Tết).</td><td><strong>Tổng đãi ngộ theo năm (Total Compensation — TC)</strong> gồm lương cơ bản + thưởng mục tiêu + cổ phiếu mở khoá năm đó + đôi khi cộng cả thưởng gia nhập năm 1.</td></tr>
<tr><td><strong>Độ ổn định qua các năm</strong></td><td>Năm 1 và Năm 2 gần như bằng nhau nếu chưa tăng lương hay lên chức.</td><td><strong>Năm 1 có thể cao vọt hơn Năm 2</strong> vì thưởng gia nhập và tiền chuyển vùng chỉ trả một lần; hoặc Năm 3 tăng mạnh nếu lịch mở khoá cổ phiếu dồn về sau.</td></tr>
<tr><td><strong>Tỷ trọng cổ phiếu</strong></td><td>Hiếm gặp ở bậc thực tập/fresher tại công ty gia công hoặc công ty nhỏ.</td><td>Trụ cột chính ở big tech đã niêm yết (RSU) và một số hãng khu vực; tỷ trọng càng lớn khi cấp bậc càng cao.</td></tr>
<tr><td><strong>Gắn với cấp bậc (leveling)</strong></td><td>Thường thương lượng linh hoạt theo lương cũ hoặc số năm kinh nghiệm.</td><td>Neo chặt vào <strong>dải lương theo cấp bậc</strong> (ví dụ new grad so với SDE II ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>) và địa điểm văn phòng.</td></tr>
<tr><td><strong>Chi phí sống &amp; tỷ giá</strong></td><td>Nhận và tiêu cùng bằng VND tại Việt Nam; không tốn phí dọn sang nước khác.</td><td>Nhận bằng SGD, JPY, EUR hoặc USD — con số danh nghĩa cao nhưng tiền thuê nhà, thuế và chi phí dọn nhà ban đầu cao hơn nhiều.</td></tr>
<tr><td><strong>Khoản dễ thương lượng</strong></td><td>Trợ cấp thực tập ít xê dịch; ngày hybrid hoặc ngày bắt đầu dễ linh hoạt hơn.</td><td>Lương cơ bản thường bị trần bởi dải cấp bậc; <strong>thưởng gia nhập và gói cổ phiếu ban đầu</strong> thường là hai đòn bẩy xê dịch tốt nhất (học ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>).</td></tr>
</tbody>
</table>

<p>Chương 9 chia rạch ròi từng bài một việc: bài này (<strong>9.1</strong>) bắc cầu từ kiến thức offer Việt Nam sang bức tranh 4 ngăn tổng đãi ngộ + gói chuyển vùng. Tiếp theo, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a> mổ xẻ sâu RSU, các kiểu lịch vest, cấp thêm cổ phiếu (refresher), rủi ro giá cổ phiếu và nguồn thuế chính thức; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a> hướng dẫn thương lượng lịch sự bằng tiếng Anh khi có nhiều offer; <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a> lo bước sau khi ký (kiểm tra lý lịch, người tham chiếu, nghỉ việc cũ cho đẹp); <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a> trỏ đúng trang chính phủ cho visa Singapore, Nhật, châu Âu và làm remote; còn <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Bài 9.6</a> là lab thực hành và mốc dự án Chương 9.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc con số "gói năm đầu" hoặc "tổng gói cổ phiếu 4 năm" như thể đó là tiền mặt nhận đều mỗi năm.</strong> Giả sử thư mời ghi "120.000 USD cổ phiếu RSU trong 4 năm, thưởng gia nhập năm 1 là 25.000 USD, chuyển vùng 10.000 USD". Nếu bạn cộng gộp tiền một lần như thu nhập lặp lại hằng năm, hoặc nhầm tổng 4 năm cổ phiếu thành tiền 1 năm, bạn sẽ tính vống thu nhập bền vững lên hàng chục nghìn USD và hụt hẫng nặng ở Năm 2 khi các khoản một lần biến mất.</p></div>

<h3>2. Lương cơ bản, thưởng và cổ phiếu: đọc bốn ngăn của Tổng đãi ngộ (Total Compensation)</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy hiểu <strong>RSU/vesting như thưởng cổ phiếu trả góp theo năm</strong>. Tưởng tượng ngày đầu tiên đi làm, công ty khoá sẵn bốn phong bì trong két — cứ hết mỗi năm bạn còn làm việc, một phong bì mới được mở khoá trao cho bạn. Bên trong phong bì là cổ phiếu chứ không phải tiền mặt cố định: cổ phiếu tăng giá thì phong bì dày lên, cổ phiếu giảm thì mỏng đi; còn nếu bạn nghỉ việc trước ngày mở khoá một tuần, phong bì đang khoá đó ở lại trong két luôn.</p>

<div class="callout warn"><p><strong>Kỷ luật nguồn chính thức:</strong> Mọi con số lương, thưởng, RSU, tỷ giá và thuế suất trong bài này đều là <strong>SỐ GIẢ ĐỊNH 100%</strong> — đặt ra chỉ để học phép tính đọc offer, KHÔNG phải mức lương thật của bất kỳ công ty nào. Mức trả thực tế đổi liên tục theo quốc gia, thành phố, cấp bậc và từng đợt tuyển. Các trang như <code>levels.fyi</code> là <strong>trang tổng hợp do người dùng tự khai, không chính thức</strong>: chỉ nên xem để có cảm giác tương đối, tuyệt đối không coi là quy định chính thức của hãng.</p></div>

<p>Mỗi khi recruiter (chuyên viên tuyển dụng) gọi báo offer hoặc gửi bản tóm tắt bằng văn bản, hãy tách ngay từng con số vào bốn ngăn riêng biệt:</p>
<ol>
<li><strong>Lương cơ bản (Base Salary — tiền mặt chắc chắn hằng tháng):</strong> Trả đều mỗi tháng (hoặc mỗi 2 tuần) bất kể giá cổ phiếu lên xuống. Ở Việt Nam và một số vai trò tại Singapore, hợp đồng có thể ghi <strong>13 tháng</strong> (12 tháng + lương tháng 13 / AWS — Annual Wage Supplement); ở Mỹ và nhiều vai trò toàn cầu, base báo theo tổng 12 tháng/năm. Đây là phần trả tiền thuê nhà và sinh hoạt cố định.</li>
<li><strong>Thưởng hiệu suất mục tiêu (Target Annual / Performance Bonus — tiền mặt biến đổi):</strong> Thường ghi theo phần trăm base (ví dụ "mục tiêu 10–15%") hoặc số tháng lương ("mục tiêu 1–3 tháng"). Từ khoá phải soi là chữ <strong>target (mục tiêu)</strong>, không phải cam kết cứng: tiền thực nhận phụ thuộc cả đánh giá cá nhân lẫn kết quả kinh doanh của công ty.</li>
<li><strong>Thưởng gia nhập (Sign-on Bonus — tiền mặt một lần):</strong> Trả vào kỳ lương đầu, sau thử việc, hoặc chia cho Năm 1 và Năm 2 nhằm bù khoản thưởng bạn bỏ lại ở công ty cũ hoặc bù cho lịch cổ phiếu mở khoá ít ở năm đầu. Gần như luôn đi kèm <strong>điều khoản hoàn trả (clawback)</strong> nếu bạn tự nghỉ trước mốc cam kết.</li>
<li><strong>Cổ phiếu (Equity / RSU — Restricted Stock Unit, đơn vị cổ phiếu hạn chế):</strong> Ở các hãng big tech đã lên sàn, đây là cam kết trao cổ phiếu thật theo các mốc thời gian (vesting schedule) trong 4 năm. Có hãng chia đều (25%/năm), có hãng dồn về sau (năm 1 mở khoá rất ít, năm 3–4 mở khoá nhiều, bù lại bằng sign-on năm 1–2). Mọi cơ chế cliff (mốc khoá năm đầu), lịch vest theo quý, cấp thêm cổ phiếu (refresher) và thuế cổ phiếu sẽ học kỹ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>.</li>
</ol>

<h4>Đặt cạnh nhau để soi: offer công ty Việt Nam giả định so với offer khu vực Big Tech giả định</h4>
<pre><code class="language-text">[SỐ GIẢ ĐỊNH ĐỂ TẬP ĐỌC OFFER — KHÔNG PHẢI MỨC LƯƠNG THẬT CỦA CÔNG TY NÀO]

=== OFFER A: CÔNG TY SẢN PHẨM TẠI VIỆT NAM ===
Vị trí / Cấp bậc  : Backend Engineer (Junior / Fresher) — TP.HCM
Lương cơ bản      : 25.000.000 đ / tháng x 13 tháng cam kết = 325 triệu/năm
Thưởng hiệu suất  : Mục tiêu 1 tháng (25 triệu, theo kết quả cuối năm)
Cổ phiếu (Equity) : Không có (0 đ)
Chuyển vùng       : Không có (làm tại chỗ)
-&gt; Năm 1 = Năm 2 = ~350 triệu gross (~$14,000/năm theo tỷ giá minh hoạ 25.000 đ/USD).
   Dòng tiền phẳng, dễ đoán. Không rủi ro giá cổ phiếu. Không có điều khoản hoàn trả chuyển vùng.

=== OFFER B: TRUNG TÂM CÔNG NGHỆ KHU VỰC (SINGAPORE) ===
Vị trí / Cấp bậc  : Software Engineer (New Grad / tương đương L3) — Singapore
Lương cơ bản      : 6,000 SGD / tháng x 12 tháng = 72,000 SGD/năm  &lt;-- Tiền mặt chắc chắn
Thưởng mục tiêu   : Mục tiêu 2 tháng (~12,000 SGD/năm)             &lt;-- Biến đổi, KHÔNG cứng
Thưởng gia nhập   : 8,000 SGD (trả tháng 1; hoàn trả nếu nghỉ &lt;12t)&lt;-- MỘT LẦN (chỉ Năm 1!)
Cổ phiếu (RSU)    : Gói 48,000 SGD trong 4 năm (25%/năm = 12k/năm) &lt;-- Mở khoá dần; giá biến động
Chuyển vùng       : 10,000 SGD tiền mặt một cục (hoàn trả &lt;12t)    &lt;-- MỘT LẦN để dọn nhà
-&gt; Con số Năm 1 nhìn ngoài = 72k + 12k + 8k + 12k + 10k = 114,000 SGD.
-&gt; Thu nhập lặp lại Năm 2  = 72k + 12k + 12k = 96,000 SGD (tụt 15,8% so với con số Năm 1!).</code></pre>

<div class="note-ct"><strong>Liên hệ kỹ thuật mẫu từ notes.example:</strong> Khi Minh đo chi phí cổng LLM (Large Language Model) trên <code>notes.example</code>, chỉ nhìn bảng giá lẻ một lượt gọi đã gây hiểu lầm hoàn toàn — vì trong vòng lặp agent gọi tool, token bọc ẩn và <code>reasoning_tokens</code> làm tổng chi phí đội lên gấp nhiều lần giá niêm yết, buộc hệ thống phải đo tổng tiêu dùng thật và đặt trần chi phí cứng. Đọc một offer big tech cũng đòi hỏi đúng kỷ luật kỹ sư ấy: đừng tin con số tổng to nhất ngoài bìa, hãy viết script tách dòng tiền từng năm từ Năm 1 tới Năm 4.</div>

<h4>Chạy thử từng bước (Demo 1): Bóc tách Tổng đãi ngộ Năm 1–4 qua ba kiểu offer</h4>
<p>Chạy <code>node chay/pvbt-9-1-neu-da-hoc-offer/01-offer-structure-unpacker.mjs</code> trên máy bạn. Xem cùng một đoạn code tự động kéo cờ cảnh báo <code>Y2_CASH_DROP</code> (tụt tổng tiền Năm 2), <code>Y1_ONE_TIME_SPIKE</code> (tiền một lần chiếm quá 20% Năm 1) và <code>BACK_LOADED_VESTING</code> (cổ phiếu dồn về sau) trên ba offer giả định:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-offer-structure-unpacker.mjs</span>
<span class="tok-comment">// Bóc tách 3 offer GIẢ ĐỊNH (VN nội địa vs Khu vực Singapore vs Kiểu Big Tech toàn cầu)</span>
<span class="tok-comment">// thành dòng tiền Năm 1..4: lương cơ bản, thưởng, cổ phiếu mở khoá và tiền một lần.</span>
<span class="tok-comment">// LƯU Ý: MỌI CON SỐ ĐỀU LÀ GIẢ ĐỊNH ĐỂ HỌC CÁCH ĐỌC OFFER — KHÔNG PHẢI LƯƠNG THẬT.</span>

import assert from 'node:assert/strict';

const FX_TO_USD = {
  VND: 1 / 25000, <span class="tok-comment">// Tỷ giá minh hoạ để so tương đối, không phải tỷ giá ngân hàng</span>
  SGD: 0.75,      <span class="tok-comment">// Tỷ giá minh hoạ để so tương đối</span>
  USD: 1.0,
};

function unpackOffer(offer) {
  const rate = FX_TO_USD[offer.currency];
  const years = [1, 2, 3, 4].map((yr) =&gt; {
    const idx = yr - 1;
    const baseAnnual = offer.baseMonthly * offer.guaranteedMonths;
    const perfBonus = offer.baseMonthly * offer.targetBonusMonths;
    const signOn = offer.signOnByYear[idx] ?? 0;
    const reloc = yr === 1 ? offer.relocationLumpSum : 0;
    const equityVested = offer.totalEquity4Yr * (offer.vestSchedule[idx] ?? 0);

    const guaranteedCash = baseAnnual + signOn;
    const recurringTC = baseAnnual + perfBonus + equityVested;
    const headlineYearTotal = baseAnnual + perfBonus + signOn + equityVested + reloc;

    return {
      year: yr,
      baseAnnual,
      perfBonus,
      signOn,
      reloc,
      equityVested,
      guaranteedCash,
      recurringTC,
      headlineYearTotal,
      headlineUSD: headlineYearTotal * rate,
      recurringUSD: recurringTC * rate,
    };
  });

  const y1 = years[0];
  const y2 = years[1];
  const oneTimeShareY1 = (y1.signOn + y1.reloc) / y1.headlineYearTotal;
  const equityShareY2 = y2.equityVested / y2.headlineYearTotal;
  const year2DropPct = ((y2.headlineYearTotal - y1.headlineYearTotal) / y1.headlineYearTotal) * 100;

  const flags = [];
  if (oneTimeShareY1 &gt;= 0.20) {
    flags.push('Y1_ONE_TIME_SPIKE (&gt;20% of Y1 headline is sign-on/relocation)');
  }
  if (year2DropPct &lt;= -10) {
    flags.push('Y2_CASH_DROP (Y2 total drops &gt;10% after Y1 one-time payments end)');
  }
  if (equityShareY2 &gt;= 0.25) {
    flags.push('STOCK_VOLATILITY_EXPOSURE (&gt;=25% of Y2 pay moves with stock price)');
  }
  if (offer.vestSchedule[0] &lt;= 0.10 &amp;&amp; offer.totalEquity4Yr &gt; 0) {
    flags.push('BACK_LOADED_VESTING (low Y1 equity; leaving early forfeits most grant)');
  }

  return { offer, years, oneTimeShareY1, equityShareY2, year2DropPct, flags };
}

const OFFERS = [
  {
    id: 'OFFER-VN',
    label: 'Hypothetical VN Product Co (13 months + perf bonus, 0 equity)',
    currency: 'VND',
    baseMonthly: 25_000_000,
    guaranteedMonths: 13,
    targetBonusMonths: 1,
    signOnByYear: [0, 0, 0, 0],
    totalEquity4Yr: 0,
    vestSchedule: [0, 0, 0, 0],
    relocationLumpSum: 0,
  },
  {
    id: 'OFFER-REG',
    label: 'Hypothetical Regional Hub — Singapore (even 25%/yr RSU + relocation)',
    currency: 'SGD',
    baseMonthly: 6_000,
    guaranteedMonths: 12,
    targetBonusMonths: 2,
    signOnByYear: [8_000, 0, 0, 0],
    totalEquity4Yr: 48_000,
    vestSchedule: [0.25, 0.25, 0.25, 0.25],
    relocationLumpSum: 10_000,
  },
  {
    id: 'OFFER-BT',
    label: 'Hypothetical Global Big-Tech Style (Y1-Y2 sign-on + back-loaded RSU)',
    currency: 'USD',
    baseMonthly: 10_000,
    guaranteedMonths: 12,
    targetBonusMonths: 0,
    signOnByYear: [25_000, 15_000, 0, 0],
    totalEquity4Yr: 120_000,
    vestSchedule: [0.05, 0.15, 0.40, 0.40],
    relocationLumpSum: 10_000,
  },
];

const reports = OFFERS.map(unpackOffer);

<span class="tok-comment">// --- Kiểm thử đơn vị (6 khẳng định) ---</span>
assert.equal(reports.length, 3);
assert.equal(reports[0].years[0].headlineYearTotal, 350_000_000);
assert.equal(reports[0].flags.length, 0);
assert.equal(reports[1].years[0].headlineYearTotal, 114_000); <span class="tok-comment">// 72k base + 12k bonus + 8k signon + 12k RSU + 10k reloc</span>
assert.equal(reports[1].years[1].headlineYearTotal, 96_000);  <span class="tok-comment">// 72k base + 12k bonus + 12k RSU</span>
assert.ok(reports[2].flags.some((f) =&gt; f.startsWith('BACK_LOADED_VESTING')));

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL NUMBERS] OFFER STRUCTURE UNPACKER (YEAR 1 TO YEAR 4) ===');
console.log('Note: Illustrative numbers &amp; fixed FX (1 USD = 25,000 VND; 1 SGD = 0.75 USD) for learning only.');
console.log('');

function fmt(amount, currency) {
  if (currency === 'VND') return (amount / 1_000_000).toFixed(1) + 'M VND';
  return amount.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ' + currency;
}

for (const r of reports) {
  const c = r.offer.currency;
  console.log('[' + r.offer.id + '] ' + r.offer.label);
  for (const y of r.years) {
    console.log(
      '  Year ' + y.year +
      ' | Base: ' + fmt(y.baseAnnual, c).padStart(11) +
      ' | Bonus: ' + fmt(y.perfBonus, c).padStart(10) +
      ' | SignOn+Reloc: ' + fmt(y.signOn + y.reloc, c).padStart(10) +
      ' | RSU: ' + fmt(y.equityVested, c).padStart(10) +
      ' | Total: ' + fmt(y.headlineYearTotal, c).padStart(11) +
      ' (~$' + Math.round(y.headlineUSD).toLocaleString('en-US') + ')'
    );
  }
  console.log(
    '  Y1 one-time share: ' + (r.oneTimeShareY1 * 100).toFixed(1) + '% | ' +
    'Y2 equity share: ' + (r.equityShareY2 * 100).toFixed(1) + '% | ' +
    'Y1-&gt;Y2 change: ' + (r.year2DropPct &gt;= 0 ? '+' : '') + r.year2DropPct.toFixed(1) + '%'
  );
  console.log('  Risk flags: ' + (r.flags.length ? r.flags.join(' ; ') : 'NONE (predictable cash-only structure)'));
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL NUMBERS] OFFER STRUCTURE UNPACKER (YEAR 1 TO YEAR 4) ===
Note: Illustrative numbers &amp; fixed FX (1 USD = 25,000 VND; 1 SGD = 0.75 USD) for learning only.

[OFFER-VN] Hypothetical VN Product Co (13 months + perf bonus, 0 equity)
  Year 1 | Base:  325.0M VND | Bonus:  25.0M VND | SignOn+Reloc:   0.0M VND | RSU:   0.0M VND | Total:  350.0M VND (~$14,000)
  Year 2 | Base:  325.0M VND | Bonus:  25.0M VND | SignOn+Reloc:   0.0M VND | RSU:   0.0M VND | Total:  350.0M VND (~$14,000)
  Year 3 | Base:  325.0M VND | Bonus:  25.0M VND | SignOn+Reloc:   0.0M VND | RSU:   0.0M VND | Total:  350.0M VND (~$14,000)
  Year 4 | Base:  325.0M VND | Bonus:  25.0M VND | SignOn+Reloc:   0.0M VND | RSU:   0.0M VND | Total:  350.0M VND (~$14,000)
  Y1 one-time share: 0.0% | Y2 equity share: 0.0% | Y1-&gt;Y2 change: +0.0%
  Risk flags: NONE (predictable cash-only structure)

[OFFER-REG] Hypothetical Regional Hub — Singapore (even 25%/yr RSU + relocation)
  Year 1 | Base:  72,000 SGD | Bonus: 12,000 SGD | SignOn+Reloc: 18,000 SGD | RSU: 12,000 SGD | Total: 114,000 SGD (~$85,500)
  Year 2 | Base:  72,000 SGD | Bonus: 12,000 SGD | SignOn+Reloc:      0 SGD | RSU: 12,000 SGD | Total:  96,000 SGD (~$72,000)
  Year 3 | Base:  72,000 SGD | Bonus: 12,000 SGD | SignOn+Reloc:      0 SGD | RSU: 12,000 SGD | Total:  96,000 SGD (~$72,000)
  Year 4 | Base:  72,000 SGD | Bonus: 12,000 SGD | SignOn+Reloc:      0 SGD | RSU: 12,000 SGD | Total:  96,000 SGD (~$72,000)
  Y1 one-time share: 15.8% | Y2 equity share: 12.5% | Y1-&gt;Y2 change: -15.8%
  Risk flags: Y2_CASH_DROP (Y2 total drops &gt;10% after Y1 one-time payments end)

[OFFER-BT] Hypothetical Global Big-Tech Style (Y1-Y2 sign-on + back-loaded RSU)
  Year 1 | Base: 120,000 USD | Bonus:      0 USD | SignOn+Reloc: 35,000 USD | RSU:  6,000 USD | Total: 161,000 USD (~$161,000)
  Year 2 | Base: 120,000 USD | Bonus:      0 USD | SignOn+Reloc: 15,000 USD | RSU: 18,000 USD | Total: 153,000 USD (~$153,000)
  Year 3 | Base: 120,000 USD | Bonus:      0 USD | SignOn+Reloc:      0 USD | RSU: 48,000 USD | Total: 168,000 USD (~$168,000)
  Year 4 | Base: 120,000 USD | Bonus:      0 USD | SignOn+Reloc:      0 USD | RSU: 48,000 USD | Total: 168,000 USD (~$168,000)
  Y1 one-time share: 21.7% | Y2 equity share: 11.8% | Y1-&gt;Y2 change: -5.0%
  Risk flags: Y1_ONE_TIME_SPIKE (&gt;20% of Y1 headline is sign-on/relocation) ; BACK_LOADED_VESTING (low Y1 equity; leaving early forfeits most grant)</div>

<p>Đo trên máy soạn (macOS arm64, Node.js v26.8.1 — phép tính xác định, máy bạn sẽ ra đúng con số này). Nhìn kỹ <code>OFFER-BT</code>: ở Năm 1, chỉ có <code>6,000 USD</code> (5%) trong gói cổ phiếu <code>120,000 USD</code> mở khoá, trong khi <code>35,000 USD</code> đến từ tiền một lần (thưởng gia nhập + chuyển vùng). Tới Năm 3 và Năm 4, có tới <code>48,000 USD/năm</code> phụ thuộc giá cổ phiếu. Chỉ một bảng chạy thật đã cho thấy vì sao hai offer có con số Năm 1 giống nhau lại có dòng tiền 4 năm khác hẳn nhau.</p>

<h3>3. Gói chuyển vùng và sức mua thật: vì sao đổi thẳng lương sang tiền Việt dễ làm bạn nhìn sai</h3>
<p><strong>Liên tưởng đời thường:</strong> so sánh lương ở Việt Nam với lương ở Singapore hay châu Âu bằng cách nhân thẳng tỷ giá giống như <strong>so hai vé máy bay chỉ bằng giá vé trần</strong> mà bỏ qua phí hành lý, xe ra sân bay, giá khách sạn nơi đến và tiền phạt huỷ vé. Đi làm xuyên biên giới luôn mang theo hai thứ mới: <strong>gói chuyển vùng (relocation package)</strong> và <strong>mặt bằng chi phí sống khác hẳn</strong>.</p>

<p>Khi một công ty khu vực (như Shopee hay Grab tại Singapore) hoặc văn phòng quốc tế mời bạn chuyển sang làm việc, hãy soi đủ sáu mảnh ghép của gói chuyển vùng:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bảo lãnh Visa &amp; Giấy phép lao động</div><div class="lz-nsub">Công ty đứng ra nộp và trả phí giấy phép làm việc hợp pháp (ví dụ Employment Pass Singapore qua <code>mom.gov.sg</code>) cùng luật sư di trú. Đường đi chính thức từng nước học ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vé máy bay &amp; Nhà ở tạm (Temporary Housing)</div><div class="lz-nsub">Vé bay một chiều kèm 14–30 đêm khách sạn hoặc căn hộ dịch vụ để bạn có thời gian đi xem nhà, mở tài khoản ngân hàng địa phương và ký hợp đồng thuê dài hạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tiền mặt một cục (Lump Sum) vs. Thanh toán theo hoá đơn (Managed)</div><div class="lz-nsub"><strong>Lump sum</strong> phát tiền mặt trước (linh hoạt, dư thì giữ, nhưng hay bị trừ thuế). <strong>Managed / Reimbursed</strong> do công ty hoặc đối tác trả thẳng hoá đơn bay/khách sạn/vận chuyển tới một hạn mức (ít linh hoạt hơn nhưng đỡ sốc thuế).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bù thuế (Tax Gross-Up)</div><div class="lz-nsub">Ở nhiều nước, tiền chuyển vùng tính là thu nhập chịu thuế. Có <strong>tax gross-up</strong> nghĩa là công ty tự trả thêm phần thuế để đúng số $10,000 ghi trên offer rơi vào túi bạn; không có gross-up thì thuế thu nhập sẽ bị khấu trừ theo biểu thuế địa phương tuỳ quốc gia và tình trạng cư trú thuế (đối chiếu cơ quan thuế sở tại hoặc phần nguồn thuế ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hỗ trợ ổn định chỗ ở &amp; Gia đình</div><div class="lz-nsub">Khoản ứng tiền cọc nhà, phí gửi hành lý/đồ đạc hoặc giấy phép cho người phụ thuộc nếu bạn đi cùng vợ/chồng, con nhỏ.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Điều khoản hoàn trả (Clawback / Repayment)</div><div class="lz-nsub">Bắt bạn trả lại tiền chuyển vùng (và thường cả sign-on) nếu tự ý nghỉ trong vòng 12 hoặc 24 tháng. Soi hai chữ sống còn: <strong>trả toàn bộ (full) hay trừ dần theo tháng đã làm (pro-rated)</strong>, và <strong>tính trên tiền trước thuế (gross) hay sau thuế (net)</strong>!</div></div></div>
</div>

<h4>Trực giác toán cho tiền tiết kiệm thật &amp; số tháng hoà vốn chuyển vùng — tính tay rồi kiểm bằng NumPy (Demo 2)</h4>
<p><strong>Trực giác đời thường trước:</strong> điều quyết định chuyển sang nước khác có giúp bạn dư dả hơn thật không <strong>không phải</strong> con số lương nhân tỷ giá ra VND — mà là số tiền còn dư trong tài khoản <em>sau khi</em> trừ thuế và tiền nhà/ăn uống tại nơi ở mới, và mất bao nhiêu tháng tiền dư tăng thêm đó mới bù lại khoản tự bỏ túi ban đầu lúc dọn nhà (tiền cọc nhà, tiền nhà tháng đầu, mua sắm cơ bản vượt quá tiền chuyển vùng).</p>

<p>Bốn công thức rất ngắn (mọi biến quy về cùng một đơn vị tiền, ở đây dùng USD để dễ đối chiếu):</p>
<ul>
<li><strong>Tiền tiết kiệm ròng mỗi năm:</strong> <code>S = Y<sub>net</sub> - 12 · C<sub>month</sub></code></li>
<li><strong>Tỷ lệ tiết kiệm:</strong> <code>r<sub>save</sub> = S / Y<sub>net</sub></code></li>
<li><strong>Hệ số bao phủ sức mua:</strong> <code>P = Y<sub>net</sub> / (12 · C<sub>month</sub>)</code> (thu nhập sau thuế gấp mấy lần chi phí sống cơ bản; <code>2.0x</code> nghĩa là làm ra gấp đôi mức tiêu).</li>
<li><strong>Số tháng hoà vốn dọn nhà:</strong> <code>M<sub>be</sub> = max(0, E<sub>move</sub> - R<sub>net</sub>) / ΔS<sub>month</sub></code></li>
</ul>
<p>Giải nghĩa từng ký hiệu: <code>Y<sub>net</sub></code> = thu nhập thực nhận ước tính sau thuế cả năm; <code>C<sub>month</sub></code> = chi phí sống mỗi tháng tại nơi ở (thuê nhà, ăn, đi lại, điện nước); <code>E<sub>move</sub></code> = tổng chi phí dọn sang ban đầu (cọc nhà, tháng đầu, sắm đồ); <code>R<sub>net</sub></code> = tiền chuyển vùng thực nhận sau khi trừ thuế (nếu có); <code>ΔS<sub>month</sub></code> = phần tiền tiết kiệm mỗi tháng tăng thêm so với ở lại Việt Nam.</p>

<p><strong>Tính tay từng bước trên ba kịch bản giả định</strong> (số minh hoạ để học phép tính):</p>
<ul>
<li><strong>Kịch bản A (Ở lại VN):</strong> <code>Y<sub>net</sub> = $12,600</code>, <code>C<sub>month</sub> = $600</code> ⇒ <code>12 · C<sub>month</sub> = $7,200</code> ⇒ <code>S = 12,600 - 7,200 = $5,400/năm</code> (<code>$450/tháng</code>), <code>r<sub>save</sub> = 5,400 / 12,600 = 42.9%</code>, <code>P = 12,600 / 7,200 = 1.75x</code>.</li>
<li><strong>Kịch bản B (Trung tâm khu vực, ở ghép phòng):</strong> <code>Y<sub>net</sub> = $60,000</code>, <code>C<sub>month</sub> = $2,500</code> ⇒ <code>12 · C<sub>month</sub> = $30,000</code> ⇒ <code>S = $30,000/năm</code> (<code>$2,500/tháng</code>), <code>P = 2.00x</code>. Tiền dư tăng thêm mỗi tháng so với A: <code>ΔS<sub>month</sub> = 2,500 - 450 = $2,050/tháng</code>. Khoản tự bỏ túi dọn nhà: <code>E<sub>move</sub> - R<sub>net</sub> = 8,000 - 5,600 = $2,400</code> ⇒ <code>M<sub>be</sub> = 2,400 / 2,050 ≈ 1.17 tháng</code>.</li>
<li><strong>Kịch bản C (CÙNG offer khu vực đó, nhưng thuê studio ở riêng &amp; chi tiêu cao):</strong> <code>Y<sub>net</sub> = $60,000</code>, <code>C<sub>month</sub> = $4,200</code> ⇒ <code>12 · C<sub>month</sub> = $50,400</code> ⇒ <code>S = $9,600/năm</code> (<code>$800/tháng</code>), <code>r<sub>save</sub> = 16.0%</code>, <code>P = 1.19x</code>. Tiền dư tăng thêm so với A: <code>ΔS<sub>month</sub> = 800 - 450 = $350/tháng</code>. Khoản tự bỏ túi: <code>9,500 - 5,600 = $3,900</code> ⇒ <code>M<sub>be</sub> = 3,900 / 350 ≈ 11.14 tháng</code>!</li>
</ul>

<p>Kiểm chứng lại đúng từng con số tính tay bằng Python + NumPy qua lệnh <code>.venv/bin/python chay/pvbt-9-1-neu-da-hoc-offer/02-purchasing-power-savings-model.py</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-purchasing-power-savings-model.py</span>
<span class="tok-comment"># Mô hình NumPy tổng hợp: vì sao nhìn lương danh nghĩa dễ sai khi so offer Việt Nam</span>
<span class="tok-comment"># với offer chuyển vùng khu vực — kiểm chứng phép tính tay cho tiền tiết kiệm ròng,</span>
<span class="tok-comment"># hệ số bao phủ sức mua và số tháng hoà vốn dọn nhà.</span>
<span class="tok-comment"># LƯU Ý: [SỐ GIẢ ĐỊNH] chỉ để hiểu trực giác, không phải bảng thuế hay lương thật.</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)

<span class="tok-comment"># Ba kịch bản giả định quy về USD/năm (tỷ giá minh hoạ)</span>
<span class="tok-comment"># Các cột: [thu_nhap_net_nam, chi_phi_thang, chi_phi_don_nha, tien_chuyen_vung_net]</span>
labels = [
    "A: Local VN (no move)        ",
    "B: Regional (shared housing) ",
    "C: Regional (solo studio)    ",
]

data = np.array([
    [12_600.0,   600.0,     0.0,     0.0],  <span class="tok-comment"># Ở VN: net $12,600/năm, sống $600/tháng</span>
    [60_000.0, 2_500.0, 8_000.0, 5_600.0],  <span class="tok-comment"># Khu vực ở ghép: net $60k/năm, sống $2,500/tháng</span>
    [60_000.0, 4_200.0, 9_500.0, 5_600.0],  <span class="tok-comment"># Cùng offer, ở studio riêng: sống $4,200/tháng</span>
], dtype=float)

net_annual = data[:, 0]
monthly_cost = data[:, 1]
upfront_move = data[:, 2]
net_reloc_cash = data[:, 3]

annual_cost = 12.0 * monthly_cost
annual_savings = net_annual - annual_cost
savings_rate = annual_savings / net_annual
coverage_ratio = net_annual / annual_cost  <span class="tok-comment"># &gt;1.0 là có dư; 2.0 là thu gấp đôi chi</span>

<span class="tok-comment"># Phần tiền tiết kiệm tăng thêm mỗi tháng so với Kịch bản A (ở lại VN)</span>
base_monthly_savings = annual_savings[0] / 12.0
monthly_savings = annual_savings / 12.0
delta_monthly_savings = monthly_savings - base_monthly_savings

<span class="tok-comment"># Khoản tự bỏ túi dọn nhà = max(0, chi_phi_don_nha - tien_chuyen_vung_net)</span>
out_of_pocket = np.maximum(0.0, upfront_move - net_reloc_cash)
break_even_months = np.divide(
    out_of_pocket,
    delta_monthly_savings,
    out=np.zeros_like(out_of_pocket),
    where=delta_monthly_savings &gt; 0,
)

<span class="tok-comment"># --- Kiểm thử đơn vị (6 khẳng định khớp phép tính tay) ---</span>
assert np.isclose(annual_savings[0], 5_400.0)
assert np.isclose(annual_savings[1], 30_000.0)
assert np.isclose(annual_savings[2], 9_600.0)
assert np.isclose(coverage_ratio[0], 1.75)
assert np.isclose(coverage_ratio[1], 2.00)
assert np.isclose(break_even_months[2], 3_900.0 / 350.0, atol=1e-4)  <span class="tok-comment"># 11.14 tháng</span>

print("Unit tests: OK 6/6")
print("=== [HYPOTHETICAL MODEL] NOMINAL TAKE-HOME VS REAL ANNUAL SAVINGS ===")
print("Scenario                      | Net/yr   | Cost/yr  | Save/yr  | Save% | Ratio | MoveGap | BreakEven")
print("-" * 102)
for i, lbl in enumerate(labels):
    be_str = "   0.0 mo" if i == 0 else f"{break_even_months[i]:6.2f} mo"
    print(
        f"{lbl} | &#36;{net_annual[i]:7,.0f} | &#36;{annual_cost[i]:7,.0f} | "
        f"&#36;{annual_savings[i]:7,.0f} | {savings_rate[i]*100:4.1f}% | "
        f"{coverage_ratio[i]:4.2f}x | &#36;{out_of_pocket[i]:6,.0f} | {be_str}"
    )

print("")
print("ASCII chart — Estimated Annual Savings (each '#' = $1,000 USD/year):")
for i, lbl in enumerate(labels):
    bars = "#" * int(round(annual_savings[i] / 1000.0))
    print(f"  {lbl} | {bars} (&#36;{annual_savings[i]:,.0f})")

print("")
print(
    f"Key takeaway: B and C have the EXACT same $60,000 net pay, yet B saves "
    f"&#36;{annual_savings[1] - annual_savings[2]:,.0f}/yr more than C "
    f"and recovers its moving gap in {break_even_months[1]:.2f} months vs {break_even_months[2]:.2f} months."
)</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL MODEL] NOMINAL TAKE-HOME VS REAL ANNUAL SAVINGS ===
Scenario                      | Net/yr   | Cost/yr  | Save/yr  | Save% | Ratio | MoveGap | BreakEven
------------------------------------------------------------------------------------------------------
A: Local VN (no move)         | $ 12,600 | $  7,200 | $  5,400 | 42.9% | 1.75x | $     0 |    0.0 mo
B: Regional (shared housing)  | $ 60,000 | $ 30,000 | $ 30,000 | 50.0% | 2.00x | $ 2,400 |   1.17 mo
C: Regional (solo studio)     | $ 60,000 | $ 50,400 | $  9,600 | 16.0% | 1.19x | $ 3,900 |  11.14 mo

ASCII chart — Estimated Annual Savings (each '#' = $1,000 USD/year):
  A: Local VN (no move)         | ##### ($5,400)
  B: Regional (shared housing)  | ############################## ($30,000)
  C: Regional (solo studio)     | ########## ($9,600)

Key takeaway: B and C have the EXACT same $60,000 net pay, yet B saves $20,400/yr more than C and recovers its moving gap in 1.17 months vs 11.14 months.</div>

<p>Đo trên máy soạn (macOS arm64, Python 3.14.6, NumPy 2.5.2 — phép tính xác định). Nhìn biểu đồ cột chữ ở trên: Kịch bản B và Kịch bản C ký <strong>cùng một tờ offer giống hệt nhau</strong>, vậy mà riêng lựa chọn nhà ở đã tạo ra chênh lệch <code>$20,400/năm</code> tiền tiết kiệm và kéo thời gian hoà vốn dọn nhà từ <code>1.17 tháng</code> lên gần trọn một năm (<code>11.14 tháng</code>).</p>

<h4>Chạy thử từng bước (Demo 3): Kiểm toán bù thuế chuyển vùng và hoàn trả khi nghỉ sớm</h4>
<p>Trước khi ký bất kỳ phụ lục chuyển vùng nào, chạy <code>node chay/pvbt-9-1-neu-da-hoc-offer/03-relocation-clawback-auditor.mjs</code>. Xem chuyện gì xảy ra ở <code>REL-1</code> khi nhận $10,000 tiền mặt một cục nhưng <em>không</em> có bù thuế (tax gross-up), rồi tự nghỉ ở Tháng 9 dưới điều khoản <strong>hoàn trả toàn bộ theo tiền trước thuế (full gross clawback)</strong> — và ở <code>REL-3</code> khi gói $15,000 có bù thuế lại đi kèm điều khoản hoàn trả toàn bộ theo <strong>gross</strong> trên tổng chi <code>$18,750</code> của công ty:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-relocation-clawback-auditor.mjs</span>
<span class="tok-comment">// Kiểm toán các gói chuyển vùng GIẢ ĐỊNH: tiền mặt một cục vs đối tác trả hộ,</span>
<span class="tok-comment">// tác động của bù thuế (tax gross-up) và số tiền phải hoàn trả nếu nghỉ ở tháng 9.</span>
<span class="tok-comment">// LƯU Ý: MỌI CON SỐ VÀ THUẾ SUẤT ĐỀU GIẢ ĐỊNH ĐỂ HỌC CÁCH KIỂM TOÁN.</span>

import assert from 'node:assert/strict';

function auditRelocation(pkg, leaveAtMonth) {
  <span class="tok-comment">// Tổng chi trước thuế (gross outlay) phía công ty:</span>
  <span class="tok-comment">// - Không có gross-up: công ty chi nominalAmount; thuế khấu trừ vào phần nhân viên nhận.</span>
  <span class="tok-comment">// - Có gross-up: công ty cộng thêm tiền thuế để nhân viên nhận đủ nominalAmount sau thuế.</span>
  const grossOutlay = pkg.taxGrossUp
    ? pkg.nominalAmount / (1 - pkg.assumedTaxRate)
    : pkg.nominalAmount;
  const taxAmount = grossOutlay * pkg.assumedTaxRate;
  const netReceived = grossOutlay - taxAmount;

  <span class="tok-comment">// Tính tiền phải hoàn trả nếu tự nghỉ ở tháng leaveAtMonth</span>
  let repaymentOwed = 0;
  if (leaveAtMonth &lt; pkg.clawbackMonths) {
    const base = pkg.clawbackBasis === 'GROSS' ? grossOutlay : netReceived;
    if (pkg.clawbackType === 'FULL') {
      repaymentOwed = base;
    } else if (pkg.clawbackType === 'PRORATED') {
      const remainingFraction = (pkg.clawbackMonths - leaveAtMonth) / pkg.clawbackMonths;
      repaymentOwed = base * remainingFraction;
    }
  }

  <span class="tok-comment">// Phần tiền thực giữ lại nếu nghỉ sớm (số âm = phải móc tiền túi trả thêm!)</span>
  const netKeptIfLeaving = netReceived - repaymentOwed;

  const missingQuestions = [];
  if (!pkg.taxGrossUp) {
    missingQuestions.push('Is the lump sum taxed as regular income, or is there a tax gross-up?');
  }
  if (pkg.clawbackBasis === 'GROSS') {
    missingQuestions.push('If clawback triggers, do I repay GROSS or NET after-tax amount?');
  }
  if (pkg.clawbackType === 'FULL' &amp;&amp; pkg.clawbackMonths &gt; 12) {
    missingQuestions.push('Can the ' + pkg.clawbackMonths + '-month full clawback be pro-rated by months served?');
  }
  if (!pkg.includesTempHousing) {
    missingQuestions.push('Are temporary hotel/serviced apartment nights and visa fees covered separately?');
  }

  return {
    id: pkg.id,
    name: pkg.name,
    nominalAmount: pkg.nominalAmount,
    grossOutlay,
    taxAmount,
    netReceived,
    leaveAtMonth,
    repaymentOwed,
    netKeptIfLeaving,
    missingQuestions,
  };
}

const PACKAGES = [
  {
    id: 'REL-1',
    name: 'Lump-sum cash ($10,000), NO gross-up (20% assumed tax), 12-mo FULL GROSS clawback',
    nominalAmount: 10_000,
    taxGrossUp: false,
    assumedTaxRate: 0.20,
    clawbackMonths: 12,
    clawbackType: 'FULL',
    clawbackBasis: 'GROSS',
    includesTempHousing: false,
  },
  {
    id: 'REL-2',
    name: 'Lump-sum cash ($10,000), WITH tax gross-up (20% assumed tax), 12-mo PRORATED NET clawback',
    nominalAmount: 10_000,
    taxGrossUp: true,
    assumedTaxRate: 0.20,
    clawbackMonths: 12,
    clawbackType: 'PRORATED',
    clawbackBasis: 'NET',
    includesTempHousing: true,
  },
  {
    id: 'REL-3',
    name: 'Managed package ($15,000 flight+30d hotel), WITH gross-up (20% assumed tax), 24-mo FULL GROSS clawback',
    nominalAmount: 15_000,
    taxGrossUp: true,
    assumedTaxRate: 0.20,
    clawbackMonths: 24,
    clawbackType: 'FULL',
    clawbackBasis: 'GROSS',
    includesTempHousing: true,
  },
];

const LEAVE_MONTH = 9;
const audits = PACKAGES.map((p) =&gt; auditRelocation(p, LEAVE_MONTH));

<span class="tok-comment">// --- Kiểm thử đơn vị (6 khẳng định) ---</span>
assert.equal(audits.length, 3);
assert.equal(audits[0].netReceived, 8_000);
assert.equal(audits[0].netKeptIfLeaving, -2_000); <span class="tok-comment">// Phải trả nhiều hơn tiền nhận tới $2,000!</span>
assert.equal(audits[1].repaymentOwed, 2_500);     <span class="tok-comment">// (12-9)/12 * 10,000 = 2,500</span>
assert.equal(audits[2].grossOutlay, 18_750);      <span class="tok-comment">// $15,000 / (1 - 0.20) = $18,750</span>
assert.equal(audits[2].netKeptIfLeaving, -3_750); <span class="tok-comment">// Clawback theo GROSS trên gói có gross-up -&gt; âm -$3,750!</span>

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL AUDIT] RELOCATION PACKAGES IF VOLUNTARILY LEAVING AT MONTH ' + LEAVE_MONTH + ' ===');
console.log('');

for (const a of audits) {
  console.log('[' + a.id + '] ' + a.name);
  console.log(
    '  Gross outlay: $' + a.grossOutlay.toLocaleString('en-US') +
    ' | Tax (20% assumed): $' + a.taxAmount.toLocaleString('en-US') +
    ' | Net received: $' + a.netReceived.toLocaleString('en-US')
  );
  console.log(
    '  If leaving at Month ' + a.leaveAtMonth +
    ' -&gt; Repayment owed: $' + a.repaymentOwed.toLocaleString('en-US') +
    ' | Net cash kept: ' + (a.netKeptIfLeaving &lt; 0 ? '-$' + Math.abs(a.netKeptIfLeaving).toLocaleString('en-US') : '$' + a.netKeptIfLeaving.toLocaleString('en-US'))
  );
  console.log('  Questions to email recruiter before signing (' + a.missingQuestions.length + '):');
  if (a.missingQuestions.length === 0) {
    console.log('    - Core clawback &amp; gross-up terms already clear; confirm visa/dependent coverage.');
  } else {
    for (const q of a.missingQuestions) {
      console.log('    - ' + q);
    }
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL AUDIT] RELOCATION PACKAGES IF VOLUNTARILY LEAVING AT MONTH 9 ===

[REL-1] Lump-sum cash ($10,000), NO gross-up (20% assumed tax), 12-mo FULL GROSS clawback
  Gross outlay: $10,000 | Tax (20% assumed): $2,000 | Net received: $8,000
  If leaving at Month 9 -&gt; Repayment owed: $10,000 | Net cash kept: -$2,000
  Questions to email recruiter before signing (3):
    - Is the lump sum taxed as regular income, or is there a tax gross-up?
    - If clawback triggers, do I repay GROSS or NET after-tax amount?
    - Are temporary hotel/serviced apartment nights and visa fees covered separately?

[REL-2] Lump-sum cash ($10,000), WITH tax gross-up (20% assumed tax), 12-mo PRORATED NET clawback
  Gross outlay: $12,500 | Tax (20% assumed): $2,500 | Net received: $10,000
  If leaving at Month 9 -&gt; Repayment owed: $2,500 | Net cash kept: $7,500
  Questions to email recruiter before signing (0):
    - Core clawback &amp; gross-up terms already clear; confirm visa/dependent coverage.

[REL-3] Managed package ($15,000 flight+30d hotel), WITH gross-up (20% assumed tax), 24-mo FULL GROSS clawback
  Gross outlay: $18,750 | Tax (20% assumed): $3,750 | Net received: $15,000
  If leaving at Month 9 -&gt; Repayment owed: $18,750 | Net cash kept: -$3,750
  Questions to email recruiter before signing (2):
    - If clawback triggers, do I repay GROSS or NET after-tax amount?
    - Can the 24-month full clawback be pro-rated by months served?</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhân thẳng lương nước ngoài ra tiền Việt mà quên khấu trừ thuế chuyển vùng và điều khoản hoàn trả.</strong> Thấy "6.000 SGD × 19.000 đ = 114 triệu/tháng" thì offer trong nước nào nhìn cũng nhỏ bé — cho tới khi bạn trừ tiền thuê phòng, sinh hoạt, tiền cọc nhà 2 tháng, rồi phát hiện gói "10.000 USD tiền mặt một cục" không bù thuế kèm clawback toàn bộ theo gross có thể khiến bạn âm thêm <code>$2,000</code> tiền túi nếu nghỉ ở Tháng 9. Luôn so sánh <strong>tiền tiết kiệm ròng + đà phát triển nghề nghiệp + điều khoản hoàn trả</strong>, đừng bao giờ chỉ nhân tỷ giá.</p></div>

<h3>4. Quy trình 4 bước kiểm toán offer và mẫu câu hỏi làm rõ gửi recruiter</h3>
<p>Trước khi gật đầu hoặc bước vào vòng thương lượng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>), hãy đưa mọi offer có cổ phiếu và chuyển vùng qua quy trình kiểm toán 4 bước sau:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tách dòng tiền Năm 1–4</span><span class="lz-d">Chia offer thành lương cơ bản, thưởng mục tiêu, sign-on, RSU mở khoá từng năm và chuyển vùng. Không trộn tiền một lần vào thu nhập lặp lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm thanh khoản &amp; rủi ro</span><span class="lz-d">Xác nhận cổ phiếu là RSU đã niêm yết hay cổ phần công ty chưa lên sàn, và xem lịch vest chia đều hay dồn về sau (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tính tiết kiệm thật</span><span class="lz-d">Trừ thuế địa phương và chi phí thuê nhà/sinh hoạt thực tế, cộng khoản tự bỏ túi dọn nhà sau thuế chuyển vùng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chốt bằng văn bản</span><span class="lz-d">Gửi email hỏi recruiter làm rõ cấp bậc, điều kiện thưởng, bù thuế, clawback và tiến độ visa trước khi thương lượng hoặc ký.</span></div>
</div>

<p>Khi cuộc gọi báo offer miệng còn thiếu chi tiết (rất hay gặp!), hãy gửi một email tiếng Anh ngắn gọn, lịch sự để xin xác nhận bằng văn bản (xem thêm cấu trúc email công việc chuẩn ở <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Tiếng Anh kỹ thuật đi làm 4.1</a>). Lưu ý: mẫu này dùng để <strong>hỏi rõ dữ kiện</strong> trước khi đánh giá — còn mẫu email thương lượng khi có nhiều offer sẽ học ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>:</p>

<pre><code class="language-text">Subject: Follow-up questions on the [Role Name] offer — [Your Name]

Hi [Recruiter Name],

Thank you again for sharing the offer details for the [Role Name] role on the [Team Name] team.
I am very excited about the team and the work ahead.

Before I review the full package carefully, could you please clarify a few details in writing?
1. Level &amp; Base: Could you confirm the official internal level and whether base is paid over 12 or 13 months?
2. Bonus: Is the annual bonus guaranteed or performance-based, and is Year 1 pro-rated by start date?
3. Equity (RSUs): What is the exact 4-year vesting schedule (including any 1-year cliff), and how is the initial share count calculated?
4. Relocation: Is the relocation support paid as a lump sum or managed reimbursement, and does it include a tax gross-up plus temporary housing?
5. Clawback: What is the repayment period for sign-on and relocation — and is it pro-rated or full, gross or net?

Thank you so much for your help. I appreciate your time and look forward to your reply.

Best regards,
[Your Name]</code></pre>

<div class="callout ok"><p><strong>Chú giải nhanh 5 câu hỏi trong mẫu email:</strong></p>
<ol>
<li><strong>Level &amp; Base:</strong> Xác nhận cấp bậc nội bộ chính thức và lương cơ bản trả theo 12 hay 13 tháng.</li>
<li><strong>Bonus:</strong> Thưởng năm là cam kết cứng hay theo hiệu suất, và Năm 1 có tính <code>pro-rated by start date</code> (chia tỷ lệ theo ngày bắt đầu làm việc trong năm) hay không.</li>
<li><strong>Equity (RSUs):</strong> Lịch mở khoá cổ phiếu 4 năm cụ thể (gồm cả mốc khoá năm đầu <code>1-year cliff</code> nếu có), và <code>initial share count calculated</code> (cách quy đổi giá trị gói cổ phiếu ra số lượng cổ phiếu ban đầu — ví dụ chia theo giá đóng cửa trung bình 30 ngày).</li>
<li><strong>Relocation:</strong> Hỗ trợ chuyển vùng phát tiền mặt một cục (<code>lump sum</code>) hay công ty/đối tác thanh toán hoá đơn (<code>managed reimbursement</code>), có bù thuế (<code>tax gross-up</code>) và nhà ở tạm không.</li>
<li><strong>Clawback:</strong> <code>Repayment period</code> (thời hạn ràng buộc hoàn trả) cho thưởng gia nhập và chuyển vùng là bao lâu — và hoàn trả theo kiểu trừ dần hay toàn bộ (<code>pro-rated or full</code>), tính trên tiền trước thuế hay sau thuế (<code>gross or net</code>).</li>
</ol></div>

<h3>5. Nếu… thì sao? và góc kẻ xấu / bẫy offer</h3>
<p><strong>Nếu recruiter hỏi "Kỳ vọng tổng đãi ngộ (expected TC) của bạn là bao nhiêu?" ngay vòng sàng lọc đầu thì sao?</strong> Đừng tự kéo mình xuống bằng cách báo mức trợ cấp thực tập ở Việt Nam, cũng đừng đoán bừa một con số nước ngoài. Một câu trả lời bình tĩnh, trung thực luôn hiệu quả: <em>"I am still learning about the role scope and local level band in Singapore. Could you share the compensation band for this level so we make sure we are aligned?"</em> (Mình vẫn đang tìm hiểu phạm vi vai trò và dải cấp bậc tại Singapore. Bạn có thể chia sẻ khoảng đãi ngộ của cấp bậc này để hai bên khớp kỳ vọng được không?). Nếu sau đó bắt buộc phải đưa khoảng, hãy đối chiếu kỳ vọng cấp bậc (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>) và nói rõ tổng đãi ngộ thay vì một con số lương tháng mơ hồ.</p>

<p><strong>Nếu chuyển ra nước ngoài rồi, tới Tháng 8 thấy đội không hợp mà đang vướng clawback chuyển vùng 12 tháng thì sao?</strong> Thứ nhất, kiểm tra chính sách <strong>chuyển đội nội bộ (internal team transfer)</strong> — ở nhiều hãng lớn, chuyển sang đội khác trong cùng pháp nhân công ty KHÔNG kích hoạt hoàn trả vì bạn vẫn là nhân viên công ty đó (nhưng luôn xác nhận bằng văn bản với HR). Thứ hai, nếu bắt buộc nghỉ sang công ty khác, hãy chạy Demo 3 để biết chính xác số tiền phải trả và xem thưởng gia nhập (sign-on) bên mới có bù được không — tuyệt đối không nói dối con số, cứ trình bày trung thực nếu được hỏi.</p>

<p><strong>Nếu một startup chưa lên sàn chào gói "cổ phiếu trên giấy" nhìn to hơn cả offer big tech đã niêm yết thì sao?</strong> RSU của công ty big tech đã niêm yết khi mở khoá trở thành cổ phiếu thật bán được trên sàn chứng khoán (theo khung cửa sổ giao dịch của công ty). Cổ phần/quyền chọn của startup chưa lên sàn là tài sản <strong>kém thanh khoản (illiquid)</strong>: bạn không bán ra tiền mặt được cho tới khi công ty IPO hoặc được mua lại, mà rất nhiều startup không bao giờ đi tới mốc đó. Hãy coi cổ phiếu chưa niêm yết như phần thưởng rủi ro cao cộng thêm trên lương tiền mặt, đừng đánh đồng 1:1 với tiền mặt hay RSU công ty niêm yết — và luôn cân nhắc bậc thang sự nghiệp 2–5 năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>).</p>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu — lừa đảo "phí visa / đại lý chuyển vùng" quốc tế và bẫy thổi phồng con số tổng gói:</strong> Khác với trò lừa trong nước đòi phí đào tạo hay mã OTP, kẻ xấu quốc tế nhắm vào kỹ sư muốn ra nước ngoài bằng cách giả mạo tên miền gần giống hãng lớn (ví dụ <code>careers-company-sg.com</code> thay vì cổng tuyển dụng chính thức), gửi thư mời PDF rất đẹp có "cổ phiếu và gói chuyển vùng hậu hĩnh", rồi yêu cầu bạn chuyển khoản trước một khoản <strong>"tiền đặt cọc làm visa"</strong>, <strong>"phí chuyển phát hồ sơ đại sứ quán / khám sức khoẻ"</strong> hoặc trả tiền cho một <strong>"đại lý chuyển vùng chỉ định"</strong>. <strong>Cách phòng:</strong> (1) Công ty khu vực và big tech thật tự trả phí nộp giấy phép lao động qua công ty luật di trú — <strong>không bao giờ</strong> bắt ứng viên chuyển tiền hay crypto để nhận offer/visa. (2) Luôn đối chiếu tên miền email với cổng tuyển dụng chính thức (<code>amazon.jobs</code>, <code>careers.google.com</code>, <code>careers.shopee.sg</code>, <code>grab.careers</code>) và kiểm tra thủ tục visa chỉ trên trang chính phủ như Bộ Nhân lực Singapore (<code>mom.gov.sg</code>). (3) Với các lời chào "thổi phồng tổng gói" từ trung gian (cộng dồn cả 4 năm cổ phiếu vào 1 con số), kiên quyết yêu cầu tách rõ lương cơ bản hằng năm, tiền một lần và lịch mở khoá cổ phiếu bằng văn bản.</p></div>

<h3>6. Ở công ty làm thế nào</h3>
<p>Phía sau cánh gà, cách công ty khu vực và big tech dựng offer khác hẳn công ty nhỏ nơi sếp quyết lương ngay trong phòng họp:</p>
<ul>
<li><strong>Người phỏng vấn chấm tín hiệu và cấp bậc — đội khác dựng offer:</strong> Theo các trang quy trình chính thức như <em>How we hire</em> của Google và Amazon, người phỏng vấn đánh giá tín hiệu kỹ thuật/hành vi theo tiêu chí chuẩn để quyết định <em>đạt/không đạt</em> và đề xuất <em>cấp bậc</em>; họ hiếm khi biết kỳ vọng lương của bạn. Khi hội đồng duyệt xong, đội tuyển dụng và đội đãi ngộ (compensation team) mới dựng gói theo dải lương chuẩn của đúng cấp bậc và thành phố đó (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>).</li>
<li><strong>Vì sao trả trộn tiền mặt và cổ phiếu nhiều năm:</strong> Lương cơ bản đảm bảo mức sống ổn định tại địa phương; thưởng hiệu suất gắn với đóng góp ngắn hạn; cổ phiếu RSU nhiều năm gắn lợi ích kỹ sư với giá trị dài hạn của sản phẩm và khuyến khích ở lại qua Năm 1.</li>
<li><strong>Đối tác di trú và chuyển vùng lo khâu dọn sang:</strong> Khi bạn ký offer đi nước ngoài, HR thường bàn giao hồ sơ cho hai bên chuyên trách — văn phòng luật di trú nộp giấy phép lao động (ví dụ Employment Pass Singapore) và đơn vị global mobility (bộ phận điều phối chuyển vùng quốc tế) đặt vé bay, khách sạn tạm và vận chuyển. Chuẩn bị tâm lý thời gian chờ giấy tờ kéo dài từ vài tuần tới vài tháng trước ngày đi làm chính thức (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>).</li>
<li><strong>Hỏi làm rõ và thương lượng lịch sự là chuyện bình thường:</strong> Gửi câu hỏi rõ ràng bằng văn bản về lịch vest, điều kiện thưởng, bù thuế và clawback cho thấy tác phong chuyên nghiệp chứ không hề "tham". Bạn đang kiểm toán một hợp đồng tài chính nhiều năm với đúng sự cẩn trọng như khi kiểm tra bản deploy lên production.</li>
</ul>

<h3>7. Phỏng vấn viên và recruiter sẽ hỏi</h3>
<p>Các câu hỏi về đãi ngộ và chuyển vùng chủ yếu đến từ recruiter và hiring manager (trưởng nhóm tuyển dụng), tăng dần độ sâu theo bậc nghề:</p>
<ol>
<li><strong>Cấp Intern / OJT — "Bạn có sẵn sàng chuyển địa điểm thực tập không, và bạn đã hiểu gói hỗ trợ thực tập chưa?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Dạ em sẵn sàng chuyển địa điểm. Anh/chị cho em hỏi thêm là gói thực tập gồm trợ cấp hằng tháng kèm hỗ trợ nhà ở hay công ty bố trí chỗ ở, và có hỗ trợ vé đi lại không ạ?"</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Lịch OJT của trường và hộ chiếu của bạn có ràng buộc ngày bắt đầu không?" → Trình bày rõ khung thời gian kỳ OJT và tình trạng giấy tờ.</li>
  <li><em>Lỗi hay gặp:</em> Nói "đi đâu cũng được, tiền bao nhiêu em cũng chịu" mà không tính xem trợ cấp có đủ thuê phòng tại thành phố đích hay không.</li>
  </ul>
</li>
<li><strong>Cấp New Grad / 0–1 năm — "Kỳ vọng đãi ngộ của bạn cho vị trí này là bao nhiêu?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Mình ưu tiên chọn đúng cấp bậc và đội để đóng góp tốt mảng backend/DevOps hoặc AI engineering. Vì tổng đãi ngộ ở đây gồm base, thưởng và cổ phiếu theo dải của từng địa điểm, bạn có thể chia sẻ dải đãi ngộ cho cấp new grad này được không?"</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu hệ thống bắt buộc nhập một con số để đi tiếp thì sao?" → Đưa một khoảng có cơ sở theo Tổng đãi ngộ (tách rõ base và cổ phiếu), đồng thời ghi chú linh hoạt khi xem đầy đủ gói và chuyển vùng.</li>
  <li><em>Lỗi hay gặp:</em> Báo con số lương net tháng ở Việt Nam cho vị trí ở Singapore, hoặc chép một con số trên diễn đàn mà không hiểu đâu là base, đâu là RSU.</li>
  </ul>
</li>
<li><strong>Cấp 1–2 năm (Từ công ty sản phẩm VN sang công ty khu vực) — "Vì sao bạn muốn chuyển sang Singapore/nước ngoài, và bạn cân nhắc yếu tố nào nhất khi xem offer?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Mình muốn trực tiếp làm hệ thống sản phẩm quy mô khu vực với chuẩn kỹ thuật cao. Khi xem offer, mình đặt 4 thứ cạnh nhau: phạm vi công việc và mentor, cấp bậc kèm thu nhập lặp lại từ Năm 2 (không chỉ nhìn sign-on Năm 1), tiền tiết kiệm ròng sau chi phí nhà ở, và gói hỗ trợ visa/chuyển vùng rõ ràng."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Sau khi có giấy phép lao động, bao lâu bạn sang được?" → Nêu đúng thời gian báo trước theo hợp đồng hiện tại cộng thời gian bàn giao công việc đàng hoàng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>).</li>
  <li><em>Lỗi hay gặp:</em> Chỉ trả lời "vì lương Singapore cao gấp 4 lần Việt Nam" — lộ ngay việc chưa tính chi phí sống lẫn mục tiêu kỹ thuật dài hạn.</li>
  </ul>
</li>
<li><strong>Cấp 3+ năm (Big Tech toàn cầu) — "Bạn cân đối thế nào giữa lương cơ bản, cổ phiếu và thưởng gia nhập trong gói offer này?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Mình nhìn tổng dòng tiền 4 năm: base cần đủ thoải mái cho chi phí sống và tiết kiệm tại thành phố đó, sign-on giúp bù khoảng trống chuyển vùng hoặc thưởng bị bỏ lại ở Năm 1, còn RSU gắn mình với công ty trong 3–4 năm — nên mình muốn xem kỹ lịch vest và phần bù thuế chuyển vùng."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu lương cơ bản đã chạm trần dải cấp bậc, thêm sign-on hoặc cổ phiếu có giải quyết được không?" → Sẵn sàng trao đổi điềm tĩnh các phương án đánh đổi (luyện sâu ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>).</li>
  <li><em>Lỗi hay gặp:</em> Khăng khăng đòi đẩy base vượt trần cấp bậc trong khi bỏ qua sign-on và cổ phiếu là hai ngăn công ty thực sự có biên độ điều chỉnh.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-9-1-neu-da-hoc-offer/01-offer-structure-unpacker.mjs</code> trên máy bạn và kiểm tra dòng <code>Unit tests: OK 6/6</code>. Sau đó thêm một object offer thứ tư (ví dụ so sánh công ty sản phẩm Việt Nam với trung tâm khu vực Singapore theo đúng lộ trình 2 năm tới của bạn) và xem cờ rủi ro nào bật lên.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-9-1-neu-da-hoc-offer/02-purchasing-power-savings-model.py</code> (hoặc <code>python3</code> đã cài <code>numpy</code> trên máy bạn). Thay dòng chi phí sống bằng con số tự ước lượng cho ở ghép so với thuê riêng tại thành phố mục tiêu, rồi ghi lại số tháng hoà vốn (<code>BreakEven</code>) và hệ số sức mua (<code>Ratio</code>).</li>
<li>Chạy <code>node chay/pvbt-9-1-neu-da-hoc-offer/03-relocation-clawback-auditor.mjs</code>, rồi thử đổi <code>LEAVE_MONTH</code> từ <code>9</code> sang <code>6</code> và <code>13</code> để thấy tận mắt sự khác nhau giữa clawback toàn bộ (<code>FULL</code>) và trừ dần (<code>PRORATED</code>) trước và sau mốc 12 tháng.</li>
<li>Chép mẫu email 5 câu hỏi làm rõ ở Mục 4 vào thư mục hồ sơ phỏng vấn cá nhân của bạn (bạn sẽ ghép thêm bảng RSU và kịch bản thương lượng vào đây ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Bài 9.6</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba chương trình chạy xanh <code>Unit tests: OK 6/6</code>, bạn có bảng dòng tiền Năm 1–4 cho hai offer giả định mục tiêu của riêng mình, tính ra con số tháng hoà vốn chuyển vùng cá nhân, và lưu sẵn mẫu email 5 câu hỏi làm rõ gửi recruiter.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Total Compensation / TC (tổng đãi ngộ)</span><span class="v">Tổng thu nhập theo năm gồm lương cơ bản + thưởng mục tiêu + cổ phiếu mở khoá năm đó (đôi khi cộng thưởng gia nhập Năm 1) — luôn phải tách từng năm.</span></div>
<div class="kv"><span class="k">Base Salary (lương cơ bản)</span><span class="v">Khoản tiền mặt chắc chắn nhận hằng tháng, không phụ thuộc giá cổ phiếu; là nền chi tiêu sinh hoạt.</span></div>
<div class="kv"><span class="k">Sign-on Bonus (thưởng gia nhập)</span><span class="v">Tiền mặt trả một lần (hoặc trong Năm 1–2) khi vào làm để bù chi phí chuyển việc hoặc lịch cổ phiếu thấp năm đầu; thường kèm điều khoản hoàn trả.</span></div>
<div class="kv"><span class="k">RSU — Restricted Stock Unit (đơn vị cổ phiếu hạn chế)</span><span class="v">Cam kết của công ty sẽ trao cổ phiếu thật vào các mốc tương lai nếu bạn còn làm việc; giá trị lên xuống theo thị trường.</span></div>
<div class="kv"><span class="k">Vesting Schedule (lịch mở khoá cổ phiếu)</span><span class="v">Lịch quy định bao nhiêu phần trăm gói cổ phiếu được mở khoá mỗi năm/quý (chia đều 25%/năm hoặc dồn về sau).</span></div>
<div class="kv"><span class="k">Relocation Package (gói chuyển vùng)</span><span class="v">Khoản hỗ trợ chuyển thành phố/quốc gia: bảo lãnh visa, vé bay, nhà tạm, tiền mặt một cục hoặc thanh toán hoá đơn chuyển nhà.</span></div>
<div class="kv"><span class="k">Tax Gross-Up (bù thuế)</span><span class="v">Khoản công ty trả thêm cho phần thuế đánh vào tiền chuyển vùng để số tiền bạn thực nhận đúng bằng hạn mức cam kết.</span></div>
<div class="kv"><span class="k">Clawback Clause (điều khoản hoàn trả)</span><span class="v">Quy định yêu cầu trả lại tiền sign-on hoặc chuyển vùng (toàn bộ hay trừ dần, theo gross hay net) nếu tự nghỉ trước thời hạn cam kết.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Giữ trọn nền tảng từ <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a> (xác nhận văn bản, tư duy gross/net, soi NDA/IP) và lắp thêm 4 ống kính mới cho big tech: dòng tiền nhiều năm, cổ phiếu mở khoá, sức mua địa phương và điều khoản chuyển vùng.</li>
<li>Luôn tách offer thành 4 ngăn từ Năm 1 tới Năm 4 — tuyệt đối không nhầm tiền sign-on, tiền chuyển vùng một lần hay tổng gói cổ phiếu 4 năm thành thu nhập tiền mặt lặp lại mỗi năm.</li>
<li>Nhân thẳng lương nước ngoài ra VND rất dễ gây ảo giác: hai người ký cùng một offer khu vực có thể chênh hàng chục nghìn USD tiền tiết kiệm mỗi năm chỉ vì tiền thuê nhà và mức sống.</li>
<li>Soi đủ 4 chi tiết gói chuyển vùng trước khi ký: tiền mặt một cục hay trả theo hoá đơn, số đêm nhà tạm, có bù thuế (tax gross-up) không, và clawback là toàn bộ hay trừ dần, tính trên gross hay net.</li>
<li>Không bao giờ chuyển tiền phí làm visa hay phí đại lý chuyển vùng — luôn kiểm tên miền email recruiter trên cổng chính thức và đọc quy định visa ở trang chính phủ.</li>
<li>Học tiếp <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a> để nắm chắc RSU/lịch vest/refresher/thuế và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a> để thương lượng bằng tiếng Anh khi có nhiều offer.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức của Google về quy trình đánh giá chuẩn hoá, hội đồng tuyển dụng và bước đưa offer.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Hướng dẫn chính thức của Amazon từ nộp hồ sơ, vòng phỏng vấn tới đánh giá tổng hợp và gửi thư mời.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Trang chính thức mô tả quy trình phỏng vấn, trao đổi offer và nhập môn tại Microsoft.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Singapore</span><span class="lc-sub">Cổng tuyển dụng chính thức tại Singapore để đối chiếu vị trí thật và tên miền email hợp lệ.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bộ Nhân lực Singapore (MOM) — Employment Pass</span><span class="lc-sub">Trang chính phủ chính thức về điều kiện giấy phép lao động và quy định bảo lãnh khi chuyển sang Singapore làm việc.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Equity explained: RSUs, vesting schedules, refreshers — reading a total-compensation offer|||9.2 — Cổ phiếu giải thích dễ hiểu: RSU, lịch vest, cấp thêm — đọc một offer tổng đãi ngộ",
      slug: "pvbt-9-2-co-phieu",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải thích từ gốc cách hoạt động của cổ phiếu RSU, lịch mở khoá (cliff, chia đều, dồn đầu/cuối), cấp thêm hằng năm (refresher) và vực thẳm Năm 5, rủi ro biến động giá bằng mô phỏng NumPy, cùng hai mốc thuế của RSU và các cổng thuế chính phủ cần kiểm tra.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Offers, compensation and moving abroad</span>
<h2>RSUs are not a cash bonus — they are a time-locked, price-moving, two-tax-event share stream</h2>
<p class="lead">When a regional tech hub or global big-tech company hands you an offer with an "equity grant", the biggest mistake first-time candidates make is dividing that 4-year number by 4 and treating it like guaranteed salary. This lesson unpacks how Restricted Stock Units (RSUs) convert into shares, why a 1-year cliff and a Year-5 cliff can swing your income sharply, how stock volatility and concentration risk work in NumPy simulations, and how the two tax moments of equity work — pointing strictly to official government tax portals.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>: reading Vietnamese offer basics (gross/net, probation, contracts, NDA/IP); and in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Lesson 9.1</a>: the four buckets of Total Compensation plus purchasing power and relocation clawbacks. We will not repeat those here — this lesson zooms all the way inside Bucket #4 (equity) so you can audit any equity paragraph line by line.</p></div>

<h3>1. What an RSU actually is — and how it differs from Stock Options and ESPP</h3>
<p><strong>Everyday analogy:</strong> Compare three different ways a farm owner could reward you with apples. An <strong>RSU (Restricted Stock Unit)</strong> is a promise to hand you <strong>100 real apples</strong> on future dates as long as you still work there — even if apple prices fall from $10 to $6, your 100 real apples are still worth $600. A <strong>Stock Option</strong> is a <strong>coupon allowing you to buy 100 apples at a fixed $10 each</strong> — if market prices rise to $16, you profit $6 per apple; if market prices fall to $6, your $10 coupon is worthless ("underwater"). An <strong>ESPP (Employee Stock Purchase Plan)</strong> is a <strong>staff supermarket discount card</strong> letting you buy apples with part of your own paycheck at a discount (often 10–15% off) on set dates.</p>

<div class="callout warn"><p><strong>Official-source discipline:</strong> Every dollar figure, share price, vesting percentage, volatility assumption, and tax rate in this lesson is <strong>100% HYPOTHETICAL</strong> — constructed strictly to teach the mechanics of reading an offer, NOT the actual compensation or tax policy of any real company or country. Real equity policies change frequently by company, level, and country. Community sites like <code>levels.fyi</code> are <strong>user-submitted and unofficial</strong> — treat them as rough directional reference only, never as official company policy.</p></div>

<p>When a public big-tech company gives you an RSU grant, your offer letter usually states a <strong>grant value in currency</strong> (for example, a hypothetical <code>$80,000</code> over 4 years), NOT cash delivered on day one. Around your start date (after formal approval), the company converts that dollar amount into a <strong>fixed number of shares</strong> using a reference stock price — often an average closing price over a recent trading window (for example, 30 trading days) so one noisy market day does not skew your share count.</p>

<h4>Formula 1: Converting grant value to shares, and shares to realized value</h4>
<ul>
<li><strong>In plain language:</strong> Divide the promised equity dollar value by the reference share price and round down to whole shares — that share count is locked in for the life of the grant. Whenever a vesting date arrives, multiply the shares unlocked on that date by the <em>live market price on that vesting day</em>.</li>
<li><strong>Small hand calculation:</strong> Suppose your hypothetical grant is <code>G = $80,000</code> and the reference share price is <code>P<sub>0</sub> = $100</code>. Then your locked share count is <code>N = floor(80,000 / 100) = 800 shares</code>. If <code>6.25%</code> vests in a quarter (<code>w<sub>t</sub> = 0.0625</code>), you receive <code>800 × 0.0625 = 50 shares</code> that quarter. If the stock price on vesting day is <code>$60</code> (down 40%), those 50 shares are worth <code>50 × $60 = $3,000</code>; at <code>$100</code> they are worth <code>$5,000</code>; at <code>$140</code> (up 40%) they are worth <code>$7,000</code>. (We verify this exact hand calculation in NumPy in Demo 2 below.)</li>
<li><strong>Standard notation:</strong> <code>N = floor(G / P<sub>0</sub>)</code> and <code>V<sub>t</sub> = N × w<sub>t</sub> × P<sub>t</sub></code>, where <code>N</code> is the total granted share count, <code>G</code> is the initial grant dollar value, <code>P<sub>0</sub></code> is the grant reference price per share, <code>w<sub>t</sub></code> is the fraction of the grant vesting at event <code>t</code>, <code>P<sub>t</sub></code> is the market price per share at vesting event <code>t</code>, and <code>V<sub>t</sub></code> is the gross pre-tax value unlocked at event <code>t</code>.</li>
</ul>

<table>
<thead>
<tr><th>Equity type</th><th>What it is</th><th>Need cash to buy?</th><th>If stock drops 40%</th><th>Liquidity &amp; key risk</th></tr>
</thead>
<tbody>
<tr><td><strong>Public RSU</strong> (big tech on stock exchange)</td><td>Promise to deliver real shares on future vesting dates</td><td>No — delivered for $0 purchase price (tax still applies at vest)</td><td>Still worth 60% of original value; never drops to $0 unless stock hits $0</td><td>High liquidity after vest (subject to trading windows); exposed to stock volatility</td></tr>
<tr><td><strong>Double-Trigger RSU</strong> (late-stage private company)</td><td>RSU requiring BOTH time vesting AND a liquidity event (IPO / acquisition)</td><td>No</td><td>Paper value drops; still cannot sell on open market</td><td>Illiquid until IPO/M&amp;A; some grants expire if no liquidity event occurs within 7–10 years</td></tr>
<tr><td><strong>Stock Options (ISO / NSO)</strong> (startups)</td><td>Right to buy shares later at a locked <em>strike price</em></td><td>Yes — you must pay <code>shares × strike price</code> (plus possible tax) to exercise</td><td>Often <strong>underwater</strong> (strike price &gt; market price ⇒ $0 profit)</td><td>Illiquid + strict post-termination exercise window (commonly 90 days after leaving)</td></tr>
<tr><td><strong>ESPP</strong> (Employee Stock Purchase Plan)</td><td>Optional payroll deduction to buy company stock at a discount</td><td>Yes — funded from your after-tax paycheck</td><td>Discount cushions small drops, still carries stock price risk</td><td>Public shares; useful perk if offered, but separate from your core RSU grant</td></tr>
</tbody>
</table>

<p>Trace the complete journey of a public-company RSU grant from offer signature to cash in your bank account:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Offer &amp; Grant Value</span><span class="lz-d">Offer states a currency target (e.g. hypothetical $80k over 4 years) subject to formal Board/Committee approval.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Share Count Locked</span><span class="lz-d">Grant date converts dollars into fixed shares (<code>N = floor(G / P<sub>0</sub>)</code>) using a reference price window.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Cliff Waiting Period</span><span class="lz-d">If a 1-year cliff exists, 0 shares belong to you until day 365. Leaving earlier forfeits the entire grant.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Vesting Event</span><span class="lz-d">Shares unlock on schedule (cliff, then quarterly/monthly). Taxable ordinary income triggers immediately at market price.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Sell-to-Cover Tax</span><span class="lz-d">Broker withholds a slice of shares to remit tax; remaining net shares land in your brokerage account with a new cost basis.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Sell or Hold</span><span class="lz-d">During an open trading window, you sell for cash (or hold). Only gains/losses above cost basis face capital-gains rules.</span></div>
</div>

<h3>2. Vesting schedules and the 1-year cliff shock</h3>
<p><strong>Everyday analogy:</strong> Think of a vesting schedule as a <strong>water dispenser with a timed valve</strong>, and a <strong>1-year cliff</strong> as a <strong>365-day checkpoint gate</strong>. If the valve has a 1-year cliff, not a single drop comes out during months 1 through 11 — walk away on day 360 and your bucket is completely dry. Step across day 365 and the gate swings open all at once, releasing the entire first year's batch in a single splash; after that, smaller valves open every quarter (or month).</p>

<p>Across regional tech hubs and global big tech, you will commonly encounter three <em>illustrative vesting shapes</em> (exact schedules vary by company, country, and hiring cycle — always verify the exact written clause in your offer):</p>

<table>
<thead>
<tr><th>Hypothetical schedule archetype</th><th>Illustrative 4-year split</th><th>Typical cadence</th><th>What it means for you</th></tr>
</thead>
<tbody>
<tr><td><strong>Even + 1-year cliff</strong></td><td>25% / 25% / 25% / 25%</td><td>25% at Month 12, then 6.25% every quarter</td><td>Predictable long-term stream, but huge risk if you leave or fail probation before Month 12</td></tr>
<tr><td><strong>Front-loaded quarterly</strong></td><td>32% / 32% / 20% / 16% (example)</td><td>Quarterly from Month 3 (no 1-year cliff)</td><td>Faster early cash-equivalent flow and lower early-exit penalty; Year 3–4 slows down unless refreshers fill the gap</td></tr>
<tr><td><strong>Back-loaded + sign-on bridge</strong></td><td>5% / 15% / 40% / 40% (example)</td><td>Small Y1–Y2 vests paired with Y1–Y2 cash sign-on; heavy Y3–Y4 vests</td><td>Cash sign-on smooths Year 1–2, while leaving before Year 3 forfeits 80% of the initial equity grant</td></tr>
</tbody>
</table>

<h4>Try it step by step (Demo 1): Simulating three vesting schedules and the Month-11 cliff shock</h4>
<p>Run <code>node chay/pvbt-9-2-co-phieu/01-rsu-vesting-cliff-simulator.mjs</code> on your machine. All three offers share the exact same hypothetical <code>$80,000</code> grant (<code>800 shares</code> at <code>$100/share</code>) and <code>$120,000/yr</code> base salary — watch how differently they behave if you leave at Month 11, Month 12, Month 24, Month 36, or Month 48:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-rsu-vesting-cliff-simulator.mjs</span>
<span class="tok-comment">// Simulates 3 HYPOTHETICAL 4-year RSU vesting schedules on the same $80,000 grant</span>
<span class="tok-comment">// (800 shares locked at a hypothetical $100/share reference price) + $120,000/yr base.</span>
<span class="tok-comment">// DISCLAIMER: ALL NUMBERS ARE 100% HYPOTHETICAL FOR LEARNING — NOT REAL COMPANY PAY.</span>

import assert from 'node:assert/strict';

const GRANT_USD = 80_000;
const REF_PRICE = 100;
const TOTAL_SHARES = Math.floor(GRANT_USD / REF_PRICE); <span class="tok-comment">// 800 shares</span>
const ANNUAL_BASE = 120_000;

function buildEvenCliffEvents(totalShares) {
  <span class="tok-comment">// 25% at Month 12 (1-year cliff), then 6.25% every 3 months (Months 15..48)</span>
  const events = [{ month: 12, shares: Math.round(totalShares * 0.25) }];
  const quarterlyShares = Math.round(totalShares * 0.0625);
  for (let m = 15; m &lt;= 48; m += 3) {
    events.push({ month: m, shares: quarterlyShares });
  }
  return events;
}

function buildFrontLoadedEvents(totalShares) {
  <span class="tok-comment">// Hypothetical front-loaded: 32% Y1, 32% Y2, 20% Y3, 16% Y4 (quarterly, no 1-yr cliff)</span>
  const annualPcts = [0.32, 0.32, 0.20, 0.16];
  const events = [];
  for (let yr = 0; yr &lt; 4; yr++) {
    const qShares = Math.round((totalShares * annualPcts[yr]) / 4);
    for (let q = 1; q &lt;= 4; q++) {
      events.push({ month: yr * 12 + q * 3, shares: qShares });
    }
  }
  return events;
}

function buildBackLoadedEvents(totalShares) {
  <span class="tok-comment">// Hypothetical back-loaded: 5% M12, 15% M24, 20% M30/M36/M42/M48</span>
  return [
    { month: 12, shares: Math.round(totalShares * 0.05) },
    { month: 24, shares: Math.round(totalShares * 0.15) },
    { month: 30, shares: Math.round(totalShares * 0.20) },
    { month: 36, shares: Math.round(totalShares * 0.20) },
    { month: 42, shares: Math.round(totalShares * 0.20) },
    { month: 48, shares: Math.round(totalShares * 0.20) },
  ];
}

const SCHEDULES = [
  {
    id: 'EVEN-CLIFF',
    label: 'Even 25%/yr with 1-year cliff + quarterly after (no sign-on)',
    events: buildEvenCliffEvents(TOTAL_SHARES),
    signOnEarnedAtMonth: () =&gt; 0,
  },
  {
    id: 'FRONT-QTR',
    label: 'Front-loaded 32/32/20/16 quarterly, no 1-year cliff (no sign-on)',
    events: buildFrontLoadedEvents(TOTAL_SHARES),
    signOnEarnedAtMonth: () =&gt; 0,
  },
  {
    id: 'BACK-SIGNON',
    label: 'Back-loaded 5/15/40/40 + hypothetical $20k Y1 &amp; $12k Y2 sign-on',
    events: buildBackLoadedEvents(TOTAL_SHARES),
    <span class="tok-comment">// Hypothetical pro-rated monthly sign-on payout across Y1 ($20k) and Y2 ($12k)</span>
    signOnEarnedAtMonth: (m) =&gt; {
      const y1Months = Math.min(m, 12);
      const y2Months = Math.max(0, Math.min(m - 12, 12));
      return Math.round((20_000 * y1Months) / 12 + (12_000 * y2Months) / 12);
    },
  },
];

function evaluateExit(schedule, exitMonth, sharePrice = REF_PRICE) {
  const vestedShares = schedule.events
    .filter((e) =&gt; e.month &lt;= exitMonth)
    .reduce((sum, e) =&gt; sum + e.shares, 0);
  const forfeitedShares = TOTAL_SHARES - vestedShares;
  const vestedUsd = vestedShares * sharePrice;
  const baseEarned = Math.round((ANNUAL_BASE * exitMonth) / 12);
  const signOnEarned = schedule.signOnEarnedAtMonth(exitMonth);
  const totalCompEarned = baseEarned + signOnEarned + vestedUsd;
  return {
    exitMonth,
    vestedShares,
    forfeitedShares,
    vestedPct: (vestedShares / TOTAL_SHARES) * 100,
    vestedUsd,
    baseEarned,
    signOnEarned,
    totalCompEarned,
  };
}

<span class="tok-comment">// --- Unit tests (6 assertions) ---</span>
for (const s of SCHEDULES) {
  const sumShares = s.events.reduce((acc, e) =&gt; acc + e.shares, 0);
  assert.equal(sumShares, TOTAL_SHARES, s.id + ' must sum to 800 shares');
}
const evenM11 = evaluateExit(SCHEDULES[0], 11);
const evenM12 = evaluateExit(SCHEDULES[0], 12);
assert.equal(evenM11.vestedShares, 0);     <span class="tok-comment">// Cliff: leave at Month 11 -&gt; 0 shares</span>
assert.equal(evenM12.vestedShares, 200);   <span class="tok-comment">// Month 12 -&gt; 200 shares unlocked at once</span>
const frontM11 = evaluateExit(SCHEDULES[1], 11);
assert.equal(frontM11.vestedShares, 192);  <span class="tok-comment">// Quarterly M3+M6+M9 = 3 * 64 = 192 shares</span>

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL NUMBERS] 4-YEAR RSU VESTING &amp; CLIFF SIMULATOR ===');
console.log('Grant: $80,000 at $100/share (800 shares) | Base: $120,000/yr | Price held flat at $100');
console.log('');

const CHECKPOINTS = [11, 12, 24, 36, 48];

for (const s of SCHEDULES) {
  console.log('[' + s.id + '] ' + s.label);
  for (const m of CHECKPOINTS) {
    const r = evaluateExit(s, m);
    console.log(
      '  Exit M' + String(m).padStart(2, '0') +
      ' | Vested: ' + String(r.vestedShares).padStart(3) + '/' + TOTAL_SHARES +
      ' (' + r.vestedPct.toFixed(1).padStart(5) + '%)' +
      ' | Forfeited: ' + String(r.forfeitedShares).padStart(3) +
      ' | RSU: $' + r.vestedUsd.toLocaleString('en-US').padStart(6) +
      ' | SignOn: $' + r.signOnEarned.toLocaleString('en-US').padStart(6) +
      ' | CumTotal: $' + r.totalCompEarned.toLocaleString('en-US').padStart(7)
    );
  }
  console.log('');
}

console.log('CLIFF SHOCK CHECK (EVEN-CLIFF):');
console.log(
  '  Leaving at Month 11 vs Month 12 (30 days apart) -&gt; Vested RSU jumps from $' +
  evenM11.vestedUsd.toLocaleString('en-US') + ' to $' +
  evenM12.vestedUsd.toLocaleString('en-US') +
  ' (+$' + (evenM12.vestedUsd - evenM11.vestedUsd).toLocaleString('en-US') + ').'
);</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL NUMBERS] 4-YEAR RSU VESTING &amp; CLIFF SIMULATOR ===
Grant: $80,000 at $100/share (800 shares) | Base: $120,000/yr | Price held flat at $100

[EVEN-CLIFF] Even 25%/yr with 1-year cliff + quarterly after (no sign-on)
  Exit M11 | Vested:   0/800 (  0.0%) | Forfeited: 800 | RSU: $     0 | SignOn: $     0 | CumTotal: $110,000
  Exit M12 | Vested: 200/800 ( 25.0%) | Forfeited: 600 | RSU: $20,000 | SignOn: $     0 | CumTotal: $140,000
  Exit M24 | Vested: 400/800 ( 50.0%) | Forfeited: 400 | RSU: $40,000 | SignOn: $     0 | CumTotal: $280,000
  Exit M36 | Vested: 600/800 ( 75.0%) | Forfeited: 200 | RSU: $60,000 | SignOn: $     0 | CumTotal: $420,000
  Exit M48 | Vested: 800/800 (100.0%) | Forfeited:   0 | RSU: $80,000 | SignOn: $     0 | CumTotal: $560,000

[FRONT-QTR] Front-loaded 32/32/20/16 quarterly, no 1-year cliff (no sign-on)
  Exit M11 | Vested: 192/800 ( 24.0%) | Forfeited: 608 | RSU: $19,200 | SignOn: $     0 | CumTotal: $129,200
  Exit M12 | Vested: 256/800 ( 32.0%) | Forfeited: 544 | RSU: $25,600 | SignOn: $     0 | CumTotal: $145,600
  Exit M24 | Vested: 512/800 ( 64.0%) | Forfeited: 288 | RSU: $51,200 | SignOn: $     0 | CumTotal: $291,200
  Exit M36 | Vested: 672/800 ( 84.0%) | Forfeited: 128 | RSU: $67,200 | SignOn: $     0 | CumTotal: $427,200
  Exit M48 | Vested: 800/800 (100.0%) | Forfeited:   0 | RSU: $80,000 | SignOn: $     0 | CumTotal: $560,000

[BACK-SIGNON] Back-loaded 5/15/40/40 + hypothetical $20k Y1 &amp; $12k Y2 sign-on
  Exit M11 | Vested:   0/800 (  0.0%) | Forfeited: 800 | RSU: $     0 | SignOn: $18,333 | CumTotal: $128,333
  Exit M12 | Vested:  40/800 (  5.0%) | Forfeited: 760 | RSU: $ 4,000 | SignOn: $20,000 | CumTotal: $144,000
  Exit M24 | Vested: 160/800 ( 20.0%) | Forfeited: 640 | RSU: $16,000 | SignOn: $32,000 | CumTotal: $288,000
  Exit M36 | Vested: 480/800 ( 60.0%) | Forfeited: 320 | RSU: $48,000 | SignOn: $32,000 | CumTotal: $440,000
  Exit M48 | Vested: 800/800 (100.0%) | Forfeited:   0 | RSU: $80,000 | SignOn: $32,000 | CumTotal: $592,000

CLIFF SHOCK CHECK (EVEN-CLIFF):
  Leaving at Month 11 vs Month 12 (30 days apart) -&gt; Vested RSU jumps from $0 to $20,000 (+$20,000).</div>

<p>Read those numbers carefully: on <code>EVEN-CLIFF</code>, staying just 30 extra days (Month 11 → Month 12) unlocks <code>+$20,000</code> in a single day. On <code>FRONT-QTR</code>, you already collected <code>192 shares ($19,200)</code> by Month 11 and <code>64%</code> of the whole grant by Month 24. On <code>BACK-SIGNON</code>, the Year 1–2 sign-on keeps your early cash competitive (<code>$288,000</code> cumulative by Month 24), yet if you leave right after Year 2 you walk away from <code>640 forfeited shares (80%)</code> — and notice that if stock price rises sharply in Years 3–4, back-loaded equity becomes even heavier in the second half.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — dividing a 4-year RSU number by 4 and forgetting the cliff and unvested forfeiture.</strong> RSU grants almost never pro-rate partial vesting periods. If your vesting date is the 15th of the month and your last working day is the 10th, you receive <strong>zero shares</strong> from that batch — not "85% of the quarter". Always check both the <strong>1-year cliff date</strong> and the exact <strong>quarterly/semi-annual vest calendar</strong> before choosing a resignation date or evaluating an offer's Year-1 value.</p></div>

<h3>3. Annual refreshers, the Year-5 cliff, and stock-price risk</h3>
<p><strong>Everyday analogy:</strong> Imagine planting four staggered vegetable beds — one new bed every spring, each producing harvests for four years. Your first bed (your initial hire grant) runs dry at the end of Year 4. If you planted a fresh bed every year (<strong>annual refreshers</strong>), Year 5 still has four active beds producing food. If you planted nothing after Year 1, Year 5 hits an empty table — that sudden drop is called the <strong>Year-5 Cliff</strong>. Meanwhile, <strong>concentration risk</strong> is putting both your monthly salary and your entire life savings on the exact same ship: if the ship hits a storm (an industry downturn or layoffs), your income and your savings take damage at the exact same moment.</p>

<p>At big tech, an <strong>annual equity refresher</strong> is a brand-new RSU grant awarded during yearly performance reviews (typically starting after Year 1, vesting over its own 4-year schedule). Because refreshers are tied to annual performance ratings, level, and company budget, they are <strong>almost never written as a guaranteed dollar promise</strong> in your initial offer letter. Look at how overlapping grants stack across Years 1 to 6:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Year 1</span><span class="lz-v"><strong>Initial Grant only ($20k):</strong> 1 active stream. You are still building your baseline track record.</span></div>
<div class="lz-layer"><span class="lz-k">Year 2</span><span class="lz-v"><strong>Initial ($20k) + Y2 Refresher ($6k) = $26k:</strong> 2 overlapping streams if your Year-1 review earns a hypothetical $24k/4yr refresher.</span></div>
<div class="lz-layer"><span class="lz-k">Year 3</span><span class="lz-v"><strong>Initial ($20k) + Y2 ($6k) + Y3 ($6k) = $32k:</strong> 3 overlapping streams — compensation climbs smoothly.</span></div>
<div class="lz-layer"><span class="lz-k">Year 4 (Peak)</span><span class="lz-v"><strong>Initial ($20k) + Y2 ($6k) + Y3 ($6k) + Y4 ($6k) = $38k:</strong> 4 overlapping streams! Many engineers mistake this peak for their permanent pay.</span></div>
<div class="lz-layer"><span class="lz-k">Year 5 (Cliff)</span><span class="lz-v"><strong>Initial ends ($0) + Y2 + Y3 + Y4 + Y5 = $24k:</strong> With steady $24k refreshers, equity settles to <code>$24k</code> (down $14k from Year 4!). With zero refreshers, equity collapses to <strong>$0</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Year 6 (Steady)</span><span class="lz-v"><strong>Y3 + Y4 + Y5 + Y6 = $24k:</strong> Steady-state annual equity equals the size of ONE annual 4-year refresher (<code>4 × R/4 = R</code>).</span></div>
</div>

<div class="note-ct"><strong>Sample engineering parallel from notes.example:</strong> On <code>notes.example</code>, running Docker builds on the same single VPS that hosted PostgreSQL created a coupled failure domain — on 10/03/2026, a build pushed free disk down to <code>1.8 GB</code> and crashed with <code>no space left on device</code> right next to the live database, which is why Minh moved builds to his home machine to decouple failures. Holding 100% of your vested RSUs in your employer's stock creates the exact same <strong>Single Point of Failure (SPOF)</strong>: your career paycheck and your net worth now share one failure domain.</div>

<h4>Formula 2: Steady-state refresher equity and stock-price sensitivity</h4>
<ul>
<li><strong>In plain language:</strong> Once your initial grant expires in Year 5, four identical 4-year refreshers overlap each year, so your annual equity simply equals one refresher's total size. Meanwhile, any annual Total Compensation equals guaranteed cash plus initial annual RSU scaled by the live price ratio.</li>
<li><strong>Small hand calculation:</strong> With a hypothetical annual refresher <code>R = $24,000</code> vested evenly over 4 years (<code>$6,000/yr</code> each), Year 5 has four active refreshers: <code>4 × $6,000 = $24,000</code> (even though Year 4 peaked at <code>$20,000 + 3 × $6,000 = $38,000</code>). Now compare two offers that both advertise <code>$170,000</code> headline TC: Offer X (<code>$150k base + $20k/yr RSU</code>) vs Offer Y (<code>$115k base + $55k/yr RSU</code>). If the stock drops <code>40%</code> (<code>P / P<sub>0</sub> = 0.60</code>), Offer X pays <code>$150,000 + $20,000 × 0.60 = $162,000</code>, while Offer Y drops to <code>$115,000 + $55,000 × 0.60 = $148,000</code> — a <code>$14,000/yr</code> gap!</li>
<li><strong>Standard notation:</strong> <code>E<sub>steady</sub> = Σ<sub>k=1..4</sub> (R / 4) = R</code> and <code>TC(P) = B + E<sub>0</sub> × (P / P<sub>0</sub>)</code>, where <code>R</code> is the recurring 4-year refresher grant size, <code>B</code> is guaranteed annual base salary, <code>E<sub>0</sub></code> is the grant-day annual RSU target, and <code>P / P<sub>0</sub></code> is the live stock price divided by the grant reference price.</li>
</ul>

<h4>Try it step by step (Demo 2): Refresher stack &amp; seeded NumPy stock-volatility simulation</h4>
<p>Run <code>.venv/bin/python chay/pvbt-9-2-co-phieu/02-refresher-stack-and-stock-risk.py</code> (or <code>python3</code> with <code>numpy</code> on your machine). This script checks our hand math first, plots the 6-year refresher stack, compares Offer X vs Offer Y in Bear/Flat/Bull markets, and runs 10,000 seeded hypothetical 4-year price paths (<code>seed=42</code>, illustrative <code>mu=5%</code>, <code>sigma=35%/yr</code>):</p>

<pre><code class="language-python"><span class="tok-comment"># 02-refresher-stack-and-stock-risk.py</span>
<span class="tok-comment"># Verifies hand-calculated RSU formulas, models the Year-5 Cliff vs Refresher Stack,</span>
<span class="tok-comment"># and runs a seeded NumPy stock-volatility simulation comparing High-Base vs High-RSU offers.</span>
<span class="tok-comment"># DISCLAIMER: ALL NUMBERS &amp; VOLATILITY PARAMETERS ARE 100% HYPOTHETICAL FOR LEARNING.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)
t0 = time.perf_counter()

def usd(val, width=0):
    s = "$" + f"{val:,.0f}"
    return s.rjust(width) if width &gt; 0 else s

<span class="tok-comment"># --- Part 1: Hand-math verification in NumPy ---</span>
grant_usd = 80_000.0
ref_price = 100.0
total_shares = int(np.floor(grant_usd / ref_price))  <span class="tok-comment"># 800 shares</span>
q_weight = 0.0625  <span class="tok-comment"># 6.25% per quarter</span>
q_shares = total_shares * q_weight  <span class="tok-comment"># 50 shares</span>

prices = np.array([60.0, 100.0, 140.0])  <span class="tok-comment"># Bear (-40%), Flat (0%), Bull (+40%)</span>
q_values = q_shares * prices

<span class="tok-comment"># --- Part 2: 6-Year Refresher Stack (Initial $80k/4yr + Annual $24k/4yr from Y2..Y6) ---</span>
def build_refresher_stack(initial_annual=20_000.0, annual_refresher=6_000.0):
    <span class="tok-comment"># Matrix shape: (6 grants, 6 years): row 0 = initial grant, rows 1..5 = refreshers Y2..Y6</span>
    grants_matrix = np.zeros((6, 6), dtype=float)
    grants_matrix[0, 0:4] = initial_annual  <span class="tok-comment"># Initial $80k -&gt; $20k/yr in Y1..Y4, then $0 in Y5..Y6</span>
    for i, start_yr in enumerate([1, 2, 3, 4, 5], start=1):  <span class="tok-comment"># 0-indexed: Y2..Y6</span>
        end_yr = min(start_yr + 4, 6)
        grants_matrix[i, start_yr:end_yr] = annual_refresher  <span class="tok-comment"># $24k/4yr refresher = $6k/yr</span>
    return grants_matrix[0], grants_matrix.sum(axis=0)

no_refresher_equity, with_refresher_equity = build_refresher_stack()

<span class="tok-comment"># --- Part 3: Offer X (High-Base) vs Offer Y (High-RSU) — Same $170k headline TC ---</span>
base_x, rsu_x = 150_000.0, 20_000.0
base_y, rsu_y = 115_000.0, 55_000.0

multipliers = np.array([0.60, 1.00, 1.40])  <span class="tok-comment"># -40%, 0%, +40%</span>
tc_x_scenarios = base_x + rsu_x * multipliers
tc_y_scenarios = base_y + rsu_y * multipliers

<span class="tok-comment"># Seeded Monte Carlo: 10,000 hypothetical 4-year price paths (GBM: mu=5%, sigma=35%/yr)</span>
def simulate_tc_volatility(
    base_x=150_000.0,
    rsu_x=20_000.0,
    base_y=115_000.0,
    rsu_y=55_000.0,
    mu=0.05,
    sigma=0.35,
    n_sim=10_000,
    seed=42,
):
    rng = np.random.default_rng(seed)
    z = rng.standard_normal((n_sim, 4))
    log_returns = (mu - 0.5 * sigma ** 2) + sigma * z
    price_paths = np.exp(np.cumsum(log_returns, axis=1))  <span class="tok-comment"># relative to 1.00 at grant</span>
    avg_4yr_mult = price_paths.mean(axis=1)  <span class="tok-comment"># equal 25%/yr vesting realization multiplier</span>

    realized_x = base_x + rsu_x * avg_4yr_mult
    realized_y = base_y + rsu_y * avg_4yr_mult
    pct_x = np.percentile(realized_x, [10, 50, 90])
    pct_y = np.percentile(realized_y, [10, 50, 90])
    prob_y = float(np.mean(realized_y &gt; realized_x)) * 100.0
    return realized_x, realized_y, pct_x, pct_y, prob_y

n_sim = 10_000
realized_tc_x, realized_tc_y, (p10_x, p50_x, p90_x), (p10_y, p50_y, p90_y), prob_y_beats_x = (
    simulate_tc_volatility(base_x, rsu_x, base_y, rsu_y, mu=0.05, sigma=0.35, n_sim=n_sim, seed=42)
)

elapsed_ms = (time.perf_counter() - t0) * 1000.0

<span class="tok-comment"># --- Unit tests (6 assertions) ---</span>
assert total_shares == 800
assert np.allclose(q_values, np.array([3000.0, 5000.0, 7000.0]))
assert no_refresher_equity[4] == 0.0                 <span class="tok-comment"># Year-5 cliff = $0 without refreshers</span>
assert with_refresher_equity[3] == 38_000.0          <span class="tok-comment"># Year-4 peak = $20k + 3*$6k</span>
assert with_refresher_equity[4] == 24_000.0          <span class="tok-comment"># Year-5 steady state = 4*$6k</span>
assert with_refresher_equity[5] == 24_000.0          <span class="tok-comment"># Year-6 steady state = 4*$6k</span>

print("Unit tests: OK 6/6")
print("=== [HYPOTHETICAL NUMBERS] REFRESHER STACK &amp; STOCK VOLATILITY MODEL ===")
print("Part 1 - Hand-math check (800 shares, 6.25% = 50 shares/quarter):")
print("  Quarterly vest at $60 / $100 / $140 -&gt; $3,000 / $5,000 / $7,000")
print("")

print("Part 2 - 6-Year Equity Schedule (Initial $80k/4yr vs +Annual $24k/4yr Refreshers):")
for yr in range(6):
    no_r = int(no_refresher_equity[yr])
    w_r = int(with_refresher_equity[yr])
    bar = "#" * (w_r // 2000)
    note = ""
    if yr == 3:
        note = "  &lt;-- Year-4 peak (initial + 3 refreshers)"
    elif yr == 4:
        note = "  &lt;-- Year-5 cliff if 0 refreshers ($0 vs $24k)"
    elif yr == 5:
        note = "  &lt;-- Year-6 steady state (4 overlapping refreshers)"
    print(f"  Year {yr+1} | No Refresher: {usd(no_r, 7)} | With Refreshers: {usd(w_r, 7)} | {bar}{note}")
print("")

print("Part 3 - Same $170,000 Headline TC, Very Different Stock Risk:")
print("  Offer X: $150,000 base + $20,000/yr RSU (11.8% equity)")
print("  Offer Y: $115,000 base + $55,000/yr RSU (32.4% equity)")
for label, idx in [("Bear (-40%)", 0), ("Flat (  0%)", 1), ("Bull (+40%)", 2)]:
    diff = tc_y_scenarios[idx] - tc_x_scenarios[idx]
    sign = "+" if diff &gt;= 0 else "-"
    print(
        f"  {label} | Offer X: {usd(tc_x_scenarios[idx], 8)} | "
        f"Offer Y: {usd(tc_y_scenarios[idx], 8)} | Y - X: {sign}{usd(abs(diff))}"
    )
print("")

print("Part 4 - Seeded NumPy Simulation (N=10,000, seed=42, hypothetical mu=5%, sigma=35%/yr):")
print(f"  Offer X annualized 4yr TC -&gt; P10: {usd(p10_x, 8)} | Median: {usd(p50_x, 8)} | P90: {usd(p90_x, 8)}")
print(f"  Offer Y annualized 4yr TC -&gt; P10: {usd(p10_y, 8)} | Median: {usd(p50_y, 8)} | P90: {usd(p90_y, 8)}")
print(f"  Spread (P90 - P10): Offer X = {usd(p90_x - p10_x)} vs Offer Y = {usd(p90_y - p10_y)}")
print(f"  Simulated runs where Offer Y beats Offer X: {prob_y_beats_x:.1f}%")
print("")

print("  ASCII Distribution of Offer Y Annualized 4-Year TC (each '*' = ~200 runs):")
bins = [115_000, 140_000, 160_000, 180_000, 200_000, 240_000, np.inf]
counts, _ = np.histogram(realized_tc_y, bins=bins)
labels = ["$115k-$140k", "$140k-$160k", "$160k-$180k", "$180k-$200k", "$200k-$240k", "&gt;$240k     "]
for lbl, c in zip(labels, counts):
    stars = "*" * max(1, int(round(c / 200)))
    print(f"    {lbl} | {c:4d} ({c / n_sim * 100:4.1f}%) | {stars}")
print("")
print(f"Runtime: {elapsed_ms:.2f} ms (measured on authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run)")</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL NUMBERS] REFRESHER STACK &amp; STOCK VOLATILITY MODEL ===
Part 1 - Hand-math check (800 shares, 6.25% = 50 shares/quarter):
  Quarterly vest at $60 / $100 / $140 -&gt; $3,000 / $5,000 / $7,000

Part 2 - 6-Year Equity Schedule (Initial $80k/4yr vs +Annual $24k/4yr Refreshers):
  Year 1 | No Refresher: $20,000 | With Refreshers: $20,000 | ##########
  Year 2 | No Refresher: $20,000 | With Refreshers: $26,000 | #############
  Year 3 | No Refresher: $20,000 | With Refreshers: $32,000 | ################
  Year 4 | No Refresher: $20,000 | With Refreshers: $38,000 | ###################  &lt;-- Year-4 peak (initial + 3 refreshers)
  Year 5 | No Refresher:      $0 | With Refreshers: $24,000 | ############  &lt;-- Year-5 cliff if 0 refreshers ($0 vs $24k)
  Year 6 | No Refresher:      $0 | With Refreshers: $24,000 | ############  &lt;-- Year-6 steady state (4 overlapping refreshers)

Part 3 - Same $170,000 Headline TC, Very Different Stock Risk:
  Offer X: $150,000 base + $20,000/yr RSU (11.8% equity)
  Offer Y: $115,000 base + $55,000/yr RSU (32.4% equity)
  Bear (-40%) | Offer X: $162,000 | Offer Y: $148,000 | Y - X: -$14,000
  Flat (  0%) | Offer X: $170,000 | Offer Y: $170,000 | Y - X: +$0
  Bull (+40%) | Offer X: $178,000 | Offer Y: $192,000 | Y - X: +$14,000

Part 4 - Seeded NumPy Simulation (N=10,000, seed=42, hypothetical mu=5%, sigma=35%/yr):
  Offer X annualized 4yr TC -&gt; P10: $161,083 | Median: $169,962 | P90: $188,048
  Offer Y annualized 4yr TC -&gt; P10: $145,478 | Median: $169,894 | P90: $219,631
  Spread (P90 - P10): Offer X = $26,965 vs Offer Y = $74,153
  Simulated runs where Offer Y beats Offer X: 49.8%

  ASCII Distribution of Offer Y Annualized 4-Year TC (each '*' = ~200 runs):
    $115k-$140k |  414 ( 4.1%) | **
    $140k-$160k | 2970 (29.7%) | ***************
    $160k-$180k | 2999 (30.0%) | ***************
    $180k-$200k | 1724 (17.2%) | *********
    $200k-$240k | 1355 (13.6%) | *******
    &gt;$240k      |  538 ( 5.4%) | ***

Runtime: 18.17 ms (measured on authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run)</div>

<p>Look at Part 4 of that output (measured on authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — your machine timing will differ): both Offer X and Offer Y have the exact same <code>$170,000</code> headline TC on paper, yet Offer Y's outcome spread (<code>P90 − P10 = $74,153</code>) is <strong>2.75× wider</strong> than Offer X (<code>$26,965</code>). In a bad 10th-percentile market, Offer Y falls to <code>$145,478</code> while Offer X still holds <code>$161,083</code>; in a strong 90th-percentile market, Offer Y jumps to <code>$219,631</code>. Neither offer is automatically "better" — the right choice depends on whether your fixed rent and family expenses can comfortably survive the <code>P10</code> floor on base salary alone.</p>

<h3>4. The two tax moments of RSUs — and official government sources to verify</h3>
<div class="callout warn"><p><strong>Not personal tax advice:</strong> Equity taxation depends strictly on your <strong>tax residency country</strong>, local progressive tax brackets, social security rules, and any Double Taxation Agreement (DTA) if you move across borders. The walkthrough below teaches the <em>conceptual structure</em> using purely hypothetical tax rates (<code>22%</code>, <code>32%</code>, <code>15%</code>) so you never get blindsided — always verify your real obligations on official government tax portals or with a licensed tax professional.</p></div>

<p><strong>Everyday analogy:</strong> Think of RSU tax as two separate checkpoints at a bakery. <strong>Checkpoint 1 (At Vest — Ordinary Income Tax)</strong> happens the instant a fresh cake comes out of the oven: tax authorities generally treat the market value of the vested shares just like a cash salary bonus. To pay that tax immediately without making you wire cash, most brokers run <strong>sell-to-cover</strong> — slicing off a chunk of the fresh shares and selling them automatically to remit withholding tax. The price of the cake when it came out of the oven becomes your <strong>cost basis (Fair Market Value — FMV)</strong>. <strong>Checkpoint 2 (At Sale — Capital Gains / Loss)</strong> happens later when you sell the remaining net shares: tax (in jurisdictions that tax capital gains) applies <em>only to the profit above your cost basis</em> — you are not taxed twice on the original vest value.</p>

<h4>Try it step by step (Demo 3): Sell-to-cover, under-withholding gap, and the Double-Whammy trap</h4>
<p>Run <code>node chay/pvbt-9-2-co-phieu/03-rsu-tax-event-and-sell-to-cover.mjs</code> on your machine. Watch two real-world traps jump straight off the screen on a single hypothetical vest of <code>200 shares</code> at <code>$100/share</code> (<code>$20,000</code> gross income):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-rsu-tax-event-and-sell-to-cover.mjs</span>
<span class="tok-comment">// Illustrates the two RSU tax events (vesting ordinary income + sale capital gain/loss),</span>
<span class="tok-comment">// sell-to-cover share withholding, under-withholding surprise bill, and the double-whammy trap.</span>
<span class="tok-comment">// DISCLAIMER: ALL TAX RATES (22%, 32%, 15%) ARE 100% HYPOTHETICAL — NOT REAL STATUTORY RATES.</span>
<span class="tok-comment">// Always check official tax portals (irs.gov, iras.gov.sg, gdt.gov.vn) or a licensed tax advisor.</span>

import assert from 'node:assert/strict';

function simulateVestAndSale({
  vestedShares,
  fmvAtVest,
  withholdingRate,
  marginalIncomeRate,
  salePrice,
  capitalGainsRate,
}) {
  const grossVestIncome = vestedShares * fmvAtVest;
  <span class="tok-comment">// Broker sells whole shares (sell-to-cover) to remit withholding tax</span>
  const withheldShares = Math.ceil(vestedShares * withholdingRate);
  const withheldCash = withheldShares * fmvAtVest;
  const netSharesDelivered = vestedShares - withheldShares;
  const costBasisPerShare = fmvAtVest;

  <span class="tok-comment">// True hypothetical ordinary income tax vs withheld amount</span>
  const trueIncomeTax = Math.round(grossVestIncome * marginalIncomeRate);
  const yearEndTaxGap = trueIncomeTax - withheldCash; <span class="tok-comment">// &gt;0 means extra tax owed at filing</span>

  <span class="tok-comment">// Event 2: Selling the net delivered shares later</span>
  const grossSaleProceeds = netSharesDelivered * salePrice;
  const capitalGain = netSharesDelivered * (salePrice - costBasisPerShare);
  const capitalGainsTax = capitalGain &gt; 0 ? Math.round(capitalGain * capitalGainsRate) : 0;

  <span class="tok-comment">// Net cash kept after ALL taxes (income tax gap + capital gains tax)</span>
  const finalNetCash = grossSaleProceeds - capitalGainsTax - yearEndTaxGap;

  return {
    grossVestIncome,
    withheldShares,
    withheldCash,
    netSharesDelivered,
    costBasisPerShare,
    trueIncomeTax,
    yearEndTaxGap,
    salePrice,
    grossSaleProceeds,
    capitalGain,
    capitalGainsTax,
    finalNetCash,
  };
}

const BASE_PARAMS = {
  vestedShares: 200,
  fmvAtVest: 100,
  withholdingRate: 0.22,    <span class="tok-comment">// Hypothetical default supplemental withholding</span>
  marginalIncomeRate: 0.32, <span class="tok-comment">// Hypothetical actual marginal tax bracket</span>
  capitalGainsRate: 0.15,   <span class="tok-comment">// Hypothetical capital gains tax rate</span>
};

const pathSellNow = simulateVestAndSale({ ...BASE_PARAMS, salePrice: 100 });
const pathHoldBull = simulateVestAndSale({ ...BASE_PARAMS, salePrice: 140 });
const pathHoldCrash = simulateVestAndSale({ ...BASE_PARAMS, salePrice: 50 });
const pathExactWithhold = simulateVestAndSale({
  ...BASE_PARAMS,
  withholdingRate: 0.32,
  salePrice: 100,
});

<span class="tok-comment">// --- Unit tests (6 assertions) ---</span>
assert.equal(pathSellNow.grossVestIncome, 20_000);
assert.equal(pathSellNow.withheldShares, 44);        <span class="tok-comment">// ceil(200 * 0.22)</span>
assert.equal(pathSellNow.netSharesDelivered, 156);
assert.equal(pathSellNow.yearEndTaxGap, 2_000);      <span class="tok-comment">// $6,400 true tax - $4,400 withheld</span>
assert.equal(pathSellNow.finalNetCash, 13_600);      <span class="tok-comment">// $15,600 proceeds - $2,000 tax gap</span>
assert.equal(pathExactWithhold.yearEndTaxGap, 0);    <span class="tok-comment">// 64 shares withheld = exact $6,400</span>

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL TAX RATES] RSU VESTING TAX &amp; SELL-TO-COVER SIMULATOR ===');
console.log('Vest Event: 200 shares at FMV $100/share = $20,000 taxable ordinary income');
console.log('Hypothetical rates: default withholding 22% | true marginal bracket 32% | cap gains 15%');
console.log('');

console.log('EVENT 1 - AT VEST (SELL-TO-COVER):');
console.log(
  '  Default 22% withholding -&gt; Withheld: ' + pathSellNow.withheldShares +
  ' shares ($' + pathSellNow.withheldCash.toLocaleString('en-US') + ') | Delivered: ' +
  pathSellNow.netSharesDelivered + ' shares (cost basis $' + pathSellNow.costBasisPerShare + '/sh)'
);
console.log(
  '  True 32% income tax = $' + pathSellNow.trueIncomeTax.toLocaleString('en-US') +
  ' -&gt; UNDER-WITHHOLDING GAP: $' + pathSellNow.yearEndTaxGap.toLocaleString('en-US') +
  ' cash owed at year-end tax filing!'
);
console.log(
  '  (Compare 32% exact withholding: ' + pathExactWithhold.withheldShares +
  ' shares withheld, ' + pathExactWithhold.netSharesDelivered +
  ' delivered, year-end gap = $' + pathExactWithhold.yearEndTaxGap + ')'
);
console.log('');

console.log('EVENT 2 - AT SALE (3 PATHS FOR THE 156 DELIVERED SHARES):');
const PATHS = [
  ['A. Sell immediately at $100 (auto-diversify)', pathSellNow],
  ['B. Hold, stock rises to $140 (+40%)         ', pathHoldBull],
  ['C. Hold, stock crashes to $50 (-50% trap!)  ', pathHoldCrash],
];

for (const [name, r] of PATHS) {
  const gainStr = (r.capitalGain &gt;= 0 ? '+' : '-') + '$' + Math.abs(r.capitalGain).toLocaleString('en-US');
  console.log('  ' + name);
  console.log(
    '    Sale proceeds: $' + r.grossSaleProceeds.toLocaleString('en-US').padStart(6) +
    ' | CapGain/Loss: ' + gainStr.padStart(8) +
    ' | CapGainsTax: $' + r.capitalGainsTax.toLocaleString('en-US').padStart(4) +
    ' | YearEndGap: $' + r.yearEndTaxGap.toLocaleString('en-US').padStart(5) +
    ' | FinalNetCash: $' + r.finalNetCash.toLocaleString('en-US').padStart(6)
  );
}
console.log('');
console.log(
  'DOUBLE-WHAMMY CHECK (Path C vs Path A): Holding into a -50% drop leaves $' +
  pathHoldCrash.finalNetCash.toLocaleString('en-US') + ' vs $' +
  pathSellNow.finalNetCash.toLocaleString('en-US') + ' (-$' +
  (pathSellNow.finalNetCash - pathHoldCrash.finalNetCash).toLocaleString('en-US') +
  '), while you STILL owed $' + pathHoldCrash.trueIncomeTax.toLocaleString('en-US') +
  ' ordinary income tax on the $100 vest price.'
);</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL TAX RATES] RSU VESTING TAX &amp; SELL-TO-COVER SIMULATOR ===
Vest Event: 200 shares at FMV $100/share = $20,000 taxable ordinary income
Hypothetical rates: default withholding 22% | true marginal bracket 32% | cap gains 15%

EVENT 1 - AT VEST (SELL-TO-COVER):
  Default 22% withholding -&gt; Withheld: 44 shares ($4,400) | Delivered: 156 shares (cost basis $100/sh)
  True 32% income tax = $6,400 -&gt; UNDER-WITHHOLDING GAP: $2,000 cash owed at year-end tax filing!
  (Compare 32% exact withholding: 64 shares withheld, 136 delivered, year-end gap = $0)

EVENT 2 - AT SALE (3 PATHS FOR THE 156 DELIVERED SHARES):
  A. Sell immediately at $100 (auto-diversify)
    Sale proceeds: $15,600 | CapGain/Loss:      +$0 | CapGainsTax: $   0 | YearEndGap: $2,000 | FinalNetCash: $13,600
  B. Hold, stock rises to $140 (+40%)         
    Sale proceeds: $21,840 | CapGain/Loss:  +$6,240 | CapGainsTax: $ 936 | YearEndGap: $2,000 | FinalNetCash: $18,904
  C. Hold, stock crashes to $50 (-50% trap!)  
    Sale proceeds: $ 7,800 | CapGain/Loss:  -$7,800 | CapGainsTax: $   0 | YearEndGap: $2,000 | FinalNetCash: $ 5,800

DOUBLE-WHAMMY CHECK (Path C vs Path A): Holding into a -50% drop leaves $5,800 vs $13,600 (-$7,800), while you STILL owed $6,400 ordinary income tax on the $100 vest price.</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — the "Double Whammy" of under-withholding plus holding through a stock drop.</strong> Two mistakes stack here: (1) assuming sell-to-cover settled 100% of your income tax when default flat withholding is below your true marginal bracket, leaving a surprise cash tax bill at filing time; and (2) holding vested shares passively without asking yourself the cleanest mental test in personal finance: <em>"If my employer handed me $15,600 in cash today, would I voluntarily put 100% of it back into my own employer's stock?"</em> If the answer is no, holding vested RSUs is taking that exact bet by default.</p></div>

<h4>Where to verify real tax rules (official government portals only)</h4>
<p>Never rely on Reddit threads or outdated blog screenshots for tax rates. Check the exact official tax authority for the country where you live and work (and both countries if you relocate mid-grant — see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a> for official relocation/visa portals):</p>

<table>
<thead>
<tr><th>Jurisdiction</th><th>Official portal to check</th><th>Exact topics &amp; forms to search on that official site</th></tr>
</thead>
<tbody>
<tr><td><strong>United States</strong></td><td>IRS (<code>irs.gov</code>) &amp; SEC (<code>sec.gov</code>)</td><td>Restricted Stock Units, Supplemental Wage Withholding, Form W-2, Form 1099-B (verify cost basis so you do not overpay!), Form W-8BEN (non-US residents), short-term vs long-term capital gains</td></tr>
<tr><td><strong>Singapore</strong></td><td>IRAS (<code>iras.gov.sg</code>)</td><td>Employee Share Option (ESOP) and Employee Share Ownership (ESOW) Plans, Form IR8A / Appendix 8B, tax treatment of stock awards at vesting, capital gains rules in Singapore</td></tr>
<tr><td><strong>Vietnam</strong></td><td>General Department of Taxation (<code>gdt.gov.vn</code>)</td><td>Personal Income Tax (PIT / TNCN) on employment-linked stock awards, securities transfer tax rules, and tax-residency reporting obligations if living in Vietnam while holding foreign-listed RSUs</td></tr>
<tr><td><strong>Japan / Germany (EU)</strong></td><td>NTA Japan (<code>nta.go.jp</code>) / German Federal Central Tax Office</td><td>Cross-border equity award reporting, foreign brokerage declarations, and applicable Double Taxation Agreements (DTAs) when vesting spans two countries</td></tr>
</tbody>
</table>

<h3>5. Reading an offer letter equity clause line by line</h3>
<p>Here is a realistic <strong>hypothetical</strong> equity clause modeled on standard public big-tech offer letters, with 7 numbered checkpoints you must inspect before signing (or before entering negotiation in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>):</p>

<pre><code class="language-text">[HYPOTHETICAL OFFER LETTER EXCERPT — FOR LEARNING HOW TO READ EQUITY CLAUSES]

Section 4. Equity Award (Restricted Stock Units)
Subject to approval by the Board of Directors [1], the Company will recommend that you be
granted Restricted Stock Units ("RSUs") with an aggregate target value of USD $80,000 [2].
The exact number of RSUs will be determined by dividing the target value by the trailing
30-trading-day average closing price ending on the last trading day before the Grant Date,
rounded down to the nearest whole share [3].

Vesting Schedule: Your RSUs will vest over four (4) years from your Vesting Commencement
Date [4] as follows: twenty-five percent (25%) on the first anniversary of your Vesting
Commencement Date ("1-Year Cliff") [5], and 6.25% on each quarterly vest date thereafter,
subject to your continuous employment through each applicable vesting date [6].

Taxes &amp; Trading: Upon each vesting date, the Company will withhold sufficient shares
("sell-to-cover") to satisfy minimum statutory tax withholding obligations. Sales of vested
shares are subject to the Company's Insider Trading Policy and quarterly blackout windows [7].

--- HOW TO AUDIT EACH MARKER ---
[1] Board approval   -&gt; Grant Date is often 2-6 weeks AFTER your Start Date (not day 1!).
[2] Target value     -&gt; This is a 4-year total ($20k/yr average), NOT $80k every year.
[3] 30-day average   -&gt; Protects against a 1-day price spike; confirm whether it locks at Start or Grant Date.
[4] Vesting Start    -&gt; Confirm whether Vesting Commencement Date equals Start Date or a fixed quarterly date.
[5] 1-Year Cliff     -&gt; Leaving at Month 11 = 0 shares. Ask if the cliff applies to your role/region.
[6] Continuous work  -&gt; No partial pro-ration. Leaving 5 days before a vest date forfeits the whole batch.
[7] Taxes &amp; Blackout -&gt; Minimum withholding may be below your true tax bracket; blackout windows restrict sale dates.</code></pre>

<p>Before you sign, run your offer through this <strong>4-point equity failure map</strong> so you catch hidden weaknesses early:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cliff &amp; Exit-Timing Failure</div><div class="lz-nsub">Leaving before Month 12 (or days before a quarterly vest) wipes out unvested shares completely. Check exact vest dates and cliff rules before signing or resigning.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Price Volatility &amp; SPOF Concentration Failure</div><div class="lz-nsub">High equity share + holding vested stock ties both your paycheck and savings to one ticker. Stress-test your base salary against a -40% stock drop.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Under-Withholding &amp; Cross-Border Tax Failure</div><div class="lz-nsub">Flat default sell-to-cover can leave a cash tax bill at year-end, and moving countries mid-vest can trigger multi-country tax filing obligations.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Illiquid Paper &amp; Underwater Option Failure</div><div class="lz-nsub">Private-company options or double-trigger RSUs cannot pay rent today — and a 90-day post-termination exercise window can force you to pay cash or forfeit vested options.</div></div></div>
</div>

<p>Keep this compact <strong>Equity Audit Card</strong> in your personal interview folder so you can fill it out for every offer you ever receive (you will plug it into your Chapter 9 portfolio in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lesson 9.6</a>):</p>

<pre><code class="language-text">=== PERSONAL EQUITY AUDIT CARD (FILL BEFORE SIGNING OR NEGOTIATING) ===
Company / Role / Level   : __________________________________________
1. Equity type           : [ ] Public RSU  [ ] Private Double-Trigger RSU  [ ] Options (ISO/NSO)
2. 4-year grant &amp; lock   : Value: ________ | Share-count conversion window: ___________________
3. Vesting shape         : Y1 ___% | Y2 ___% | Y3 ___% | Y4 ___% | 1-yr cliff? [ ] Yes [ ] No
4. Cadence after cliff   : [ ] Monthly  [ ] Quarterly  [ ] Semi-annual | Exact dates: _________
5. Refresher eligibility : Starts Year ___ | Tied to performance rating? [ ] Yes [ ] No
6. Base-only floor check : Can base salary alone cover 100% of living costs + baseline savings? [ ] Yes [ ] No
7. Tax &amp; trading check   : Sell-to-cover default rate ___% | Blackout windows? [ ] Yes | Portal: ________
8. Private-only extras   : Strike price: _____ | Latest FMV/409A: _____ | PTE window: ___ days</code></pre>
<p><em>Note on item 8:</em> A <strong>409A valuation</strong> is an independent appraisal of a US private startup's common stock used as the legal floor for setting option strike prices (often much lower than the headline preferred-share fundraising valuation).</p>

<h3>6. What if…? and the bad-actor / equity-trap angle</h3>
<p><strong>What if the company's stock drops 30% between the day I sign the offer and my start date?</strong> Check line <code>[2]–[3]</code> of your offer clause! If your offer is <strong>dollar-denominated</strong> (e.g., <code>$80,000</code> converted into shares using the 30-day average around your <em>start/grant date</em>), a 30% drop before your grant date actually gives you <strong>more shares</strong> (at $70 instead of $100, you lock in ~1,142 shares instead of 800) — you only lose if the stock drops <em>after</em> your share count is locked. Conversely, if your offer locked a <strong>fixed share count</strong> at offer signature, you immediately feel the 30% drop. Always clarify <em>when</em> the share count locks.</p>

<p><strong>What if I want to change jobs two weeks before my next quarterly vesting date?</strong> Because RSUs almost never pro-rate partial quarters, leaving two weeks early means handing back that entire quarterly batch. In practice, engineers do one of two completely ethical things: (1) schedule their resignation notice and new start date right <em>after</em> the vesting date settles (see clean notice and handover etiquette in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>), or (2) explain transparently to the new company's recruiter how much unvested equity they are leaving behind so the new company can consider bridging it with a sign-on bonus (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>).</p>

<p><strong>What if a late-stage startup offers "Double-Trigger RSUs" or Stock Options with a 90-day post-termination exercise (PTE) window?</strong> With <strong>Double-Trigger RSUs</strong>, even after you work 4 years (Trigger 1 satisfied), you receive zero spendable shares until the company goes public or gets acquired (Trigger 2) — and you must check whether your time-vested units stay alive if you leave before IPO. With <strong>Stock Options</strong> carrying a 90-day PTE window, if you leave after 3 years, you have just 90 days to pay cash out of pocket (<code>vested options × strike price</code>, plus potential tax) to buy illiquid private shares — or forfeit everything you earned. Never compare private paper 1:1 against public liquid RSUs.</p>

<div class="callout danger"><p><strong>🕵️ Bad-actor &amp; equity-trap angle — brokerage phishing and deceptive private-equity framing:</strong> Two real hazards target tech employees holding equity. <strong>(1) Equity-portal phishing:</strong> Once employees receive grants on brokerage portals, attackers send forged urgent emails ("Action Required: Accept your RSU grant or renew Form W-8BEN within 24 hours to avoid forfeiture") leading to lookalike login pages that steal brokerage credentials and 2FA codes, then liquidate vested shares. <strong>Defense:</strong> never click email links to access your stock portal — always navigate via your company's internal SSO directory or a verified bookmark, cross-check grant notices inside HR's internal system, and enable app-based or hardware-key 2FA. <strong>(2) Deceptive startup equity framing:</strong> Unscrupulous pitches boast "50,000 stock options!" without disclosing total fully diluted shares (50,000 out of 500 million is 0.01%), hide the strike price, quote peak fundraising valuation instead of the latest Fair Market Value / <strong>409A valuation</strong> (an independent appraisal of a US startup's common stock used as the floor for option strike prices), and skip mentioning <strong>liquidation preferences</strong> (clauses giving preferred investors their money back first when a company is sold, before employees holding common stock receive anything) or a 90-day PTE window. <strong>Defense:</strong> insist on all five numbers in writing (grant type, strike price, latest valuation/FMV, fully diluted ownership percentage, and PTE window) — and value your cash base first.</p></div>

<h3>7. How companies actually do this</h3>
<p>Behind the scenes, equity programs at public tech companies follow structured corporate governance rules rather than ad-hoc manager promises:</p>
<ul>
<li><strong>Board / Compensation Committee approval cadence:</strong> A recruiter or hiring manager cannot legally mint shares on the spot. New-hire grants are batched and approved by the Board (or delegated Compensation Committee) on fixed monthly or quarterly dates — which is why your official Grant Date often sits weeks after your first day.</li>
<li><strong>Level-based hiring evaluation and common equity practices:</strong> Official hiring pages such as Google's <em>How we hire</em> and Amazon's <em>How we hire</em> describe the high-level workflow of structured interview evaluation, level calibration, and presenting a formal offer (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>) — they do not publish internal equity-band or refresher formulas. As a general industry practice (always confirm the exact terms on your written offer letter and recruiter call), compensation teams typically anchor equity targets to your approved internal level, equity tends to form a larger share of Total Compensation at higher levels than at new-grad levels, and annual refreshers — when offered — depend on level, annual performance reviews, and company budget.</li>
<li><strong>Trading windows, blackout periods, and insider trading compliance:</strong> Employees often see internal metrics, revenue trends, or unannounced launches before the public. To comply with securities laws (such as US SEC insider trading rules), public companies enforce <strong>blackout periods</strong> (typically weeks before quarterly earnings releases) during which employees cannot buy or sell company stock — even if shares just vested. Many companies allow employees to set up automated, pre-scheduled selling plans (such as Rule 10b5-1 plans for US-listed companies) during open windows.</li>
<li><strong>Brokerage execution and tax reporting:</strong> Companies partner with institutional stock-plan administrators to hold unvested RSUs, execute automatic sell-to-cover withholding on vesting day, deposit net shares into your brokerage account, and issue annual tax statements (showing vest-day income and sale cost basis) so you can file accurately.</li>
</ul>

<h3>8. What interviewers and recruiters will ask</h3>
<p>Equity questions come up during recruiter offer calls, hiring-manager wrap-ups, and senior-level compensation discussions — here is how to handle them cleanly at each stage:</p>
<ol>
<li><strong>Intern / OJT level — "This internship pays a monthly stipend without equity — do full-time return offers include RSUs?"</strong>
  <ul>
  <li><em>Short model answer:</em> "Thank you for clarifying. For this internship, my priority is delivering strong engineering work and learning the team's systems. I would also love to understand roughly how full-time new-grad offers are structured if I earn a return offer."</li>
  <li><em>Follow-up "why" question:</em> "Why do you ask about new-grad structure already?" → Explain that you are planning a multi-year career ladder and want to understand how growth and ownership are rewarded long term.</li>
  <li><em>Common mistake:</em> Demanding RSUs for a 3–6 month OJT internship where standard programs pay cash stipend + housing/travel support.</li>
  </ul>
</li>
<li><strong>New Grad / 0–1 year — "Do you have any questions about the RSU portion of your offer?"</strong>
  <ul>
  <li><em>Short model answer:</em> "Yes, thank you! Could you confirm the exact 4-year vesting schedule, whether there is a 1-year cliff, how the initial share count is calculated around my start date, and whether annual refreshers begin after Year 1?"</li>
  <li><em>Follow-up "why" question:</em> "Are you comparing this against another offer's cash component?" → State honestly that you want to model Year 1 through Year 4 cash flow and stock-price sensitivity accurately before making a decision.</li>
  <li><em>Common mistake:</em> Saying "No, the total number looks great!" without checking whether Year 1 has a cliff or back-loaded schedule.</li>
  </ul>
</li>
<li><strong>1–2 years (VN product → Regional hub) — "We have a slightly lower base than your other offer, but a larger 4-year RSU grant — how do you view that trade-off?"</strong>
  <ul>
  <li><em>Short model answer:</em> "I look at two things side by side: first, whether the base salary comfortably covers living costs and core savings in the city even if the stock drops 30–40%; and second, the vesting schedule and liquidity of the shares. If the base meets my floor, I am happy to share long-term upside through liquid RSUs."</li>
  <li><em>Follow-up "why" question:</em> "How much weight do you put on equity versus base?" → Give a grounded answer tied to your real fixed expenses and career horizon rather than a generic slogan.</li>
  <li><em>Common mistake:</em> Either rejecting equity completely out of fear, or accepting a base salary below living expenses because the 4-year RSU headline looked big.</li>
  </ul>
</li>
<li><strong>3+ years (Global Big Tech) — "You mentioned leaving unvested RSUs at your current company — how does that factor into your expectations?"</strong>
  <ul>
  <li><em>Short model answer:</em> "I have a scheduled vest coming up next quarter that I would forfeit if I start earlier. I can share the exact vesting calendar and share count if helpful — either aligning my start date right after that vest or bridging part of it with a Year-1 sign-on would make the transition smooth."</li>
  <li><em>Follow-up "why" question:</em> "Could you share your vesting statement if our compensation team asks?" → Yes, keeping your numbers 100% factual and verifiable builds instant trust (never exaggerate or fabricate numbers — see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>).</li>
  <li><em>Common mistake:</em> Guessing or inflating your unvested equity figure on a recruiter call and getting caught when asked for verification or exact vest dates.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-9-2-co-phieu/01-rsu-vesting-cliff-simulator.mjs</code> and verify <code>Unit tests: OK 6/6</code>. Then edit <code>CHECKPOINTS</code> to include Month <code>15</code> and Month <code>18</code> and observe how <code>EVEN-CLIFF</code> catches up quarterly after crossing the Month-12 cliff.</li>
<li>Run <code>.venv/bin/python chay/pvbt-9-2-co-phieu/02-refresher-stack-and-stock-risk.py</code> (or <code>python3</code> with <code>numpy</code> on your machine) and verify <code>Unit tests: OK 6/6</code>. Below the <code>Unit tests</code> block (without overwriting the default constants checked by <code>assert</code>), add calls to <code>build_refresher_stack(annual_refresher=0.0)</code> and <code>build_refresher_stack(annual_refresher=10_000.0)</code> plus <code>simulate_tc_volatility(sigma=0.20)</code> vs <code>simulate_tc_volatility(sigma=0.50)</code> and print the results to see how refreshers eliminate the Year-5 cliff and how stock volatility widens Offer Y's <code>P90 − P10</code> spread.</li>
<li>Run <code>node chay/pvbt-9-2-co-phieu/03-rsu-tax-event-and-sell-to-cover.mjs</code> and verify <code>Unit tests: OK 6/6</code>. Below the <code>Unit tests</code> block (keeping <code>BASE_PARAMS</code> untouched so the assertions stay green), add a new call <code>console.log(simulateVestAndSale({ ...BASE_PARAMS, marginalIncomeRate: 0.22, salePrice: 70 }))</code> — and compare it with <code>marginalIncomeRate: 0.32, salePrice: 70</code> — to observe how matching withholding closes the year-end tax gap while a <code>-30%</code> drop still hits final net cash.</li>
<li>Copy the <strong>Personal Equity Audit Card</strong> from Section 5 into your interview-prep folder and fill it in for one hypothetical public big-tech offer and one hypothetical private startup offer, writing 3 concise clarification questions you would ask each recruiter (ready for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lesson 9.6</a>).</li>
</ol>
<p><strong>Done when:</strong> all three scripts pass <code>Unit tests: OK 6/6</code> on your machine, you have recorded the before/after numbers from your parameter experiments, and you have a completed Personal Equity Audit Card saved in your Chapter 9 folder.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">RSU — Restricted Stock Unit</span><span class="v">A company promise to deliver real shares on future vesting dates as long as you remain employed; no purchase cash required.</span></div>
<div class="kv"><span class="k">1-Year Cliff</span><span class="v">An initial waiting period (commonly 12 months) where 0% of the grant vests until the cliff date, when the first full chunk unlocks at once.</span></div>
<div class="kv"><span class="k">Annual Refresher</span><span class="v">A new multi-year RSU grant awarded during annual performance reviews to layer on top of your initial grant and prevent pay drops.</span></div>
<div class="kv"><span class="k">Year-5 Cliff</span><span class="v">The drop in annual equity in Year 5 when your initial 4-year hire grant expires — severe if you received no or small refreshers.</span></div>
<div class="kv"><span class="k">Fair Market Value (FMV) &amp; Cost Basis</span><span class="v">The market share price on your vesting date: it sets both your taxable ordinary income at vest and your baseline cost for later capital gain/loss.</span></div>
<div class="kv"><span class="k">Sell-to-Cover</span><span class="v">Automatic sale of a slice of newly vested shares by the broker to remit payroll withholding tax without requiring out-of-pocket cash.</span></div>
<div class="kv"><span class="k">Concentration Risk</span><span class="v">Exposure created when both your monthly salary and a large share of your savings depend on the performance of the same employer's stock.</span></div>
<div class="kv"><span class="k">Trading Window / Blackout Period</span><span class="v">Designated dates when employees may legally trade company stock (open window) versus restricted periods around earnings (blackout).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An RSU grant converts a target currency amount into a locked share count (<code>N = floor(G / P<sub>0</sub>)</code>); its real payout moves every quarter with live share price (<code>V<sub>t</sub> = N × w<sub>t</sub> × P<sub>t</sub></code>).</li>
<li>Always inspect the exact vesting schedule: a 1-year cliff pays <code>$0</code> if you leave at Month 11, and partial quarters almost never pro-rate — timing matters.</li>
<li>Track overlapping annual refreshers across Years 1–6: Year 4 is often a temporary peak, and steady-state Year 5–6 equity equals one annual 4-year refresher (or collapses to <code>$0</code> without refreshers).</li>
<li>Two offers with identical headline TC can carry vastly different downside risk: verify that your base salary alone covers fixed living costs in a <code>-40%</code> stock scenario, and avoid turning employer stock into a Single Point of Failure.</li>
<li>RSUs have two distinct tax moments — ordinary income at vest (typically handled via sell-to-cover, watch for under-withholding gaps!) and capital gain/loss at sale — always verify rules on official government portals (<code>irs.gov</code>, <code>iras.gov.sg</code>, <code>gdt.gov.vn</code>, <code>nta.go.jp</code>).</li>
<li>Next up: use your audited equity numbers to negotiate politely in English with competing offers in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>, and check official relocation/visa portals in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Official overview of Amazon's hiring workflow from application through evaluation and final offer stage.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official guide to Google's structured review, hiring committee, team matching, and offer process.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Official walkthrough of Microsoft's interview stages, feedback loop, and offer conversation.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Open-source software engineering interview guide including sections on evaluating offers and compensation concepts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Offer, đãi ngộ và ra nước ngoài làm việc</span>
<h2>RSU không phải tiền thưởng mặt — mà là dòng cổ phiếu mở khoá theo mốc, nhảy giá theo sàn và chịu hai mốc thuế</h2>
<p class="lead">Khi một công ty công nghệ khu vực hoặc big tech toàn cầu gửi offer có mục "equity grant" (gói cấp cổ phiếu), sai lầm lớn nhất của người mới lần đầu nhận offer là lấy con số 4 năm chia đều cho 4 rồi coi như lương cứng. Bài này bóc tách từ gốc cách RSU (đơn vị cổ phiếu hạn chế) quy đổi ra số cổ phiếu, vì sao cửa ải năm đầu (1-year cliff) và vực thẳm Năm 5 (Year-5 cliff) có thể làm thu nhập dao động mạnh, cách đo rủi ro giá cổ phiếu bằng mô phỏng NumPy, và hai mốc thuế của RSU — trỏ đúng các cổng thuế chính phủ để bạn tự đối chiếu.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>: cách đọc offer cơ bản tại Việt Nam (gross/net, thử việc, hợp đồng, NDA/sở hữu trí tuệ); và ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a>: cấu trúc 4 ngăn Tổng đãi ngộ (Total Compensation) cùng bài toán sức mua và hoàn trả gói chuyển vùng. Bài này không lặp lại các phần đó mà đi sâu trọn vẹn vào bên trong ngăn số 4 (cổ phiếu) để bạn đọc hiểu từng dòng điều khoản cổ phiếu.</p></div>

<h3>1. RSU thực chất là gì — và khác hẳn Stock Options, ESPP ở điểm nào?</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy so sánh ba cách một chủ nông trại thưởng táo cho bạn. <strong>RSU (Restricted Stock Unit — đơn vị cổ phiếu hạn chế)</strong> là cam kết tặng thẳng cho bạn <strong>100 quả táo thật</strong> vào các ngày hẹn trong tương lai miễn bạn còn làm việc — kể cả khi giá táo ngoài chợ tụt từ 10$ xuống 6$, 100 quả táo thật vẫn bán được 600$. <strong>Stock Option (quyền chọn mua cổ phiếu)</strong> là <strong>phiếu quyền mua 100 quả táo với giá cố định 10$/quả</strong> — nếu giá chợ vọt lên 16$, bạn lãi 6$/quả; nhưng nếu giá chợ tụt xuống 6$, phiếu mua giá 10$ trở thành giấy lộn (giới tài chính gọi là "underwater" — chìm dưới nước). Còn <strong>ESPP (Employee Stock Purchase Plan — chương trình mua cổ phiếu ưu đãi cho nhân viên)</strong> là <strong>thẻ giảm giá siêu thị nội bộ</strong> cho phép bạn tự trích một phần lương để mua táo rẻ hơn giá chợ (thường giảm 10–15%) vào các kỳ cố định.</p>

<div class="callout warn"><p><strong>Kỷ luật nguồn chính thức:</strong> Mọi con số đô-la, giá cổ phiếu, tỷ lệ mở khoá, độ biến động và thuế suất trong bài này đều là <strong>SỐ GIẢ ĐỊNH 100%</strong> — đặt ra chỉ để học cơ chế tính và cách đọc offer, KHÔNG phải mức đãi ngộ hay thuế thực tế của bất kỳ công ty hay quốc gia nào. Chính sách cổ phiếu thay đổi liên tục theo công ty, cấp bậc và từng nước. Các trang cộng đồng như <code>levels.fyi</code> là <strong>trang tổng hợp do người dùng tự khai, không chính thức</strong> — chỉ dùng để tham khảo cảm giác tương đối, tuyệt đối không xem là quy định của hãng.</p></div>

<p>Khi một hãng big tech đã lên sàn chứng khoán cấp RSU, thư mời thường ghi một <strong>giá trị gói tính bằng tiền</strong> (ví dụ số giả định <code>$80,000</code> trong 4 năm), KHÔNG phải tiền mặt chuyển vào tài khoản ngày đầu đi làm. Quanh thời điểm bạn nhận việc (sau khi hội đồng duyệt), công ty quy đổi số tiền đó thành <strong>một số lượng cổ phiếu cố định</strong> dựa trên giá cổ phiếu tham chiếu — thường là giá đóng cửa trung bình trong một cửa sổ gần đó (ví dụ 30 ngày giao dịch) để một ngày thị trường giật mạnh không làm méo số cổ phiếu của bạn.</p>

<h4>Công thức 1: Quy đổi giá trị gói sang số cổ phiếu, và từ cổ phiếu sang tiền thực nhận</h4>
<ul>
<li><strong>Nói bằng lời đời thường:</strong> Lấy tổng số tiền gói cổ phiếu chia cho giá tham chiếu lúc cấp rồi làm tròn xuống thành số cổ phiếu nguyên — số cổ phiếu này bị <em>khoá cứng</em> cho cả 4 năm. Tới mỗi ngày mở khoá (vesting date), lấy số cổ phiếu được mở khoá ngày hôm đó nhân với <em>giá cổ phiếu ngoài sàn ngay ngày mở khoá</em>.</li>
<li><strong>Ví dụ số nhỏ tính tay từng bước:</strong> Giả sử gói cổ phiếu giả định của bạn là <code>G = $80,000</code> và giá tham chiếu lúc cấp là <code>P<sub>0</sub> = $100/cổ phiếu</code>. Số cổ phiếu bị khoá cứng là <code>N = floor(80,000 / 100) = 800 cổ phiếu</code>. Nếu mỗi quý mở khoá <code>6,25%</code> (<code>w<sub>t</sub> = 0,0625</code>), quý đó bạn nhận <code>800 × 0,0625 = 50 cổ phiếu</code>. Nếu ngay ngày mở khoá giá cổ phiếu rơi 40% còn <code>$60</code>, lô 50 cổ phiếu trị giá <code>50 × $60 = $3,000</code>; nếu giữ nguyên <code>$100</code> thì là <code>$5,000</code>; nếu tăng 40% lên <code>$140</code> thì là <code>$7,000</code>. (Ta kiểm chứng đúng phép tính tay này bằng NumPy ở Demo 2 bên dưới.)</li>
<li><strong>Ký hiệu chuẩn:</strong> <code>N = floor(G / P<sub>0</sub>)</code> và <code>V<sub>t</sub> = N × w<sub>t</sub> × P<sub>t</sub></code>, trong đó <code>N</code> là tổng số cổ phiếu được cấp, <code>G</code> là tổng giá trị gói ghi trên offer, <code>P<sub>0</sub></code> là giá tham chiếu mỗi cổ phiếu lúc cấp, <code>w<sub>t</sub></code> là tỷ lệ phần trăm mở khoá ở mốc <code>t</code>, <code>P<sub>t</sub></code> là giá thị trường mỗi cổ phiếu tại ngày mở khoá <code>t</code>, và <code>V<sub>t</sub></code> là giá trị gộp trước thuế mở khoá ở mốc <code>t</code>.</li>
</ul>

<table>
<thead>
<tr><th>Loại cổ phiếu</th><th>Bản chất</th><th>Có cần bỏ tiền túi mua?</th><th>Nếu giá rớt 40%</th><th>Thanh khoản &amp; rủi ro chính</th></tr>
</thead>
<tbody>
<tr><td><strong>RSU công ty niêm yết</strong> (big tech đã lên sàn)</td><td>Cam kết trao cổ phiếu thật vào các mốc tương lai</td><td>Không — nhận với giá mua 0$ (nhưng chịu thuế tại ngày vest)</td><td>Vẫn còn 60% giá trị ban đầu; không bao giờ về 0$ trừ khi cổ phiếu phá sản</td><td>Thanh khoản cao sau khi mở khoá (tuân theo cửa sổ giao dịch); biến động theo giá sàn</td></tr>
<tr><td><strong>Double-Trigger RSU</strong> (công ty chưa niêm yết giai đoạn muộn)</td><td>RSU đòi hỏi CẢ hai điều kiện: đủ thời gian làm việc VÀ có sự kiện thanh khoản (IPO / mua lại)</td><td>Không</td><td>Giá trị trên giấy giảm; vẫn chưa bán ra ngoài thị trường được</td><td>Kém thanh khoản cho tới khi IPO/M&amp;A; một số gói hết hạn nếu sau 7–10 năm vẫn chưa có thanh khoản</td></tr>
<tr><td><strong>Stock Options — ISO / NSO</strong> (quyền chọn ở startup)</td><td>Quyền mua cổ phiếu sau này ở một <em>giá thực hiện (strike price)</em> khoá sẵn</td><td>Có — phải bỏ tiền <code>số cổ phiếu × giá thực hiện</code> (cộng thuế nếu có) để thực hiện quyền mua</td><td>Thường bị <strong>underwater</strong> (giá thực hiện &gt; giá thị trường ⇒ lãi 0$)</td><td>Kém thanh khoản + cửa sổ thực hiện ngắn sau khi nghỉ việc (phổ biến là 90 ngày)</td></tr>
<tr><td><strong>ESPP</strong> (mua cổ phiếu ưu đãi nhân viên)</td><td>Tự nguyện trích lương mua cổ phiếu công ty với giá chiết khấu</td><td>Có — dùng chính tiền lương sau thuế của bạn</td><td>Mức chiết khấu đỡ một phần sụt giảm, vẫn chịu rủi ro giá cổ phiếu</td><td>Cổ phiếu niêm yết; phúc lợi tốt nếu có, nhưng tách biệt với gói RSU chính</td></tr>
</tbody>
</table>

<p>Hãy nhìn trọn vòng đời một gói RSU công ty niêm yết từ lúc đặt bút ký offer cho tới khi thành tiền mặt trong ngân hàng:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Offer &amp; Giá trị gói</span><span class="lz-d">Offer ghi giá trị mục tiêu bằng tiền (vd giả định $80k trong 4 năm), chờ hội đồng quản trị phê duyệt chính thức.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khoá số cổ phiếu</span><span class="lz-d">Ngày cấp (Grant Date) đổi tiền thành số cổ phiếu cố định (<code>N = floor(G / P<sub>0</sub>)</code>) theo giá trung bình cửa sổ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thời gian chờ Cliff</span><span class="lz-d">Nếu có mốc khoá năm đầu (1-year cliff), bạn có 0 cổ phiếu trước ngày 365. Nghỉ sớm hơn là mất sạch toàn bộ gói.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sự kiện Vesting</span><span class="lz-d">Cổ phiếu mở khoá theo lịch (qua cliff, rồi hằng quý/tháng). Nghĩa vụ thuế thu nhập phát sinh ngay theo giá thị trường hôm đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Sell-to-Cover nộp thuế</span><span class="lz-d">Sàn giữ hộ bán tự động một phần cổ phiếu để nộp thuế khấu trừ; phần cổ phiếu ròng còn lại vào tài khoản với giá vốn mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Bán hay Giữ</span><span class="lz-d">Trong cửa sổ giao dịch mở, bạn bán lấy tiền mặt (hoặc giữ). Chỉ phần lãi/lỗ chênh so với giá vốn mới chịu luật thuế lãi vốn.</span></div>
</div>

<h3>2. Lịch mở khoá (Vesting Schedule) và cú sốc "Cửa ải năm đầu" (1-Year Cliff)</h3>
<p><strong>Liên tưởng đời thường:</strong> Hãy tưởng tượng lịch mở khoá (vesting schedule) như <strong>một máy rót nước gắn van hẹn giờ</strong>, còn <strong>1-year cliff (mốc khoá năm đầu)</strong> là <strong>cửa ải 365 ngày</strong>. Khi van có cửa ải 1 năm, suốt từ Tháng 1 tới Tháng 11 không một giọt nước nào chảy ra — bạn rời đi ở ngày 360 là xô trống trơn. Bước qua ngày 365, cánh cửa bật tung và xả trọn cả lô của năm đầu trong một lần; từ đó trở đi, các van nhỏ hơn mở đều mỗi quý (hoặc mỗi tháng).</p>

<p>Tại các công ty công nghệ khu vực và big tech toàn cầu, bạn hay gặp ba <em>kiểu hình lịch vest minh hoạ</em> (tỷ lệ thật khác nhau theo từng công ty, quốc gia và đợt tuyển — luôn kiểm tra đúng câu chữ trong thư mời của bạn):</p>

<table>
<thead>
<tr><th>Kiểu lịch vest giả định</th><th>Tỷ lệ 4 năm minh hoạ</th><th>Nhịp mở khoá phổ biến</th><th>Ý nghĩa thực tế với bạn</th></tr>
</thead>
<tbody>
<tr><td><strong>Chia đều + Cliff 1 năm</strong></td><td>25% / 25% / 25% / 25%</td><td>25% ở Tháng 12, sau đó 6,25% mỗi quý</td><td>Dòng tiền dài hạn đều đặn, nhưng rủi ro rất lớn nếu nghỉ việc hoặc không qua thử việc trước Tháng 12</td></tr>
<tr><td><strong>Dồn đầu theo quý (Front-loaded)</strong></td><td>32% / 32% / 20% / 16% (ví dụ)</td><td>Mở khoá mỗi quý ngay từ Tháng 3 (không cliff 1 năm)</td><td>Thu hồi giá trị sớm và ít thiệt hại nếu rời sớm; Năm 3–4 chậm lại trừ khi có refresher bù vào</td></tr>
<tr><td><strong>Dồn cuối + Sign-on đỡ đầu (Back-loaded)</strong></td><td>5% / 15% / 40% / 40% (ví dụ)</td><td>Năm 1–2 mở rất ít (bù bằng sign-on tiền mặt); Năm 3–4 mở mạnh</td><td>Tiền mặt sign-on giữ Năm 1–2 không bị hụt, nhưng nghỉ ngay sau Năm 2 sẽ bỏ lại 80% gói cổ phiếu ban đầu</td></tr>
</tbody>
</table>

<h4>Chạy thử từng bước (Demo 1): Mô phỏng 3 lịch mở khoá và cú sốc Tháng 11 vs Tháng 12</h4>
<p>Chạy <code>node chay/pvbt-9-2-co-phieu/01-rsu-vesting-cliff-simulator.mjs</code> trên máy bạn. Cả ba offer đều dùng ĐÚNG CÙNG một gói RSU giả định <code>$80,000</code> (<code>800 cổ phiếu</code> tại <code>$100/cổ phiếu</code>) và lương cơ bản <code>$120,000/năm</code> — hãy nhìn chúng khác nhau thế nào khi bạn rời đi ở Tháng 11, Tháng 12, Tháng 24, Tháng 36 hoặc Tháng 48:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-rsu-vesting-cliff-simulator.mjs</span>
<span class="tok-comment">// Mô phỏng 3 lịch mở khoá RSU 4 năm GIẢ ĐỊNH trên cùng gói $80,000</span>
<span class="tok-comment">// (800 cổ phiếu khoá ở giá tham chiếu giả định $100/cp) + lương cơ bản $120,000/năm.</span>
<span class="tok-comment">// LƯU Ý: MỌI CON SỐ ĐỀU LÀ GIẢ ĐỊNH 100% ĐỂ HỌC — KHÔNG PHẢI LƯƠNG THẬT CỦA CÔNG TY NÀO.</span>

import assert from 'node:assert/strict';

const GRANT_USD = 80_000;
const REF_PRICE = 100;
const TOTAL_SHARES = Math.floor(GRANT_USD / REF_PRICE); <span class="tok-comment">// 800 cổ phiếu</span>
const ANNUAL_BASE = 120_000;

function buildEvenCliffEvents(totalShares) {
  <span class="tok-comment">// 25% ở Tháng 12 (cliff 1 năm), rồi 6,25% mỗi 3 tháng (Tháng 15..48)</span>
  const events = [{ month: 12, shares: Math.round(totalShares * 0.25) }];
  const quarterlyShares = Math.round(totalShares * 0.0625);
  for (let m = 15; m &lt;= 48; m += 3) {
    events.push({ month: m, shares: quarterlyShares });
  }
  return events;
}

function buildFrontLoadedEvents(totalShares) {
  <span class="tok-comment">// Dồn đầu giả định: 32% N1, 32% N2, 20% N3, 16% N4 (mỗi quý, không cliff 1 năm)</span>
  const annualPcts = [0.32, 0.32, 0.20, 0.16];
  const events = [];
  for (let yr = 0; yr &lt; 4; yr++) {
    const qShares = Math.round((totalShares * annualPcts[yr]) / 4);
    for (let q = 1; q &lt;= 4; q++) {
      events.push({ month: yr * 12 + q * 3, shares: qShares });
    }
  }
  return events;
}

function buildBackLoadedEvents(totalShares) {
  <span class="tok-comment">// Dồn cuối giả định: 5% T12, 15% T24, 20% mỗi nửa năm ở T30/T36/T42/T48</span>
  return [
    { month: 12, shares: Math.round(totalShares * 0.05) },
    { month: 24, shares: Math.round(totalShares * 0.15) },
    { month: 30, shares: Math.round(totalShares * 0.20) },
    { month: 36, shares: Math.round(totalShares * 0.20) },
    { month: 42, shares: Math.round(totalShares * 0.20) },
    { month: 48, shares: Math.round(totalShares * 0.20) },
  ];
}

const SCHEDULES = [
  {
    id: 'EVEN-CLIFF',
    label: 'Even 25%/yr with 1-year cliff + quarterly after (no sign-on)',
    events: buildEvenCliffEvents(TOTAL_SHARES),
    signOnEarnedAtMonth: () =&gt; 0,
  },
  {
    id: 'FRONT-QTR',
    label: 'Front-loaded 32/32/20/16 quarterly, no 1-year cliff (no sign-on)',
    events: buildFrontLoadedEvents(TOTAL_SHARES),
    signOnEarnedAtMonth: () =&gt; 0,
  },
  {
    id: 'BACK-SIGNON',
    label: 'Back-loaded 5/15/40/40 + hypothetical $20k Y1 &amp; $12k Y2 sign-on',
    events: buildBackLoadedEvents(TOTAL_SHARES),
    <span class="tok-comment">// Giả định sign-on trả rải theo tháng trong Năm 1 ($20k) và Năm 2 ($12k)</span>
    signOnEarnedAtMonth: (m) =&gt; {
      const y1Months = Math.min(m, 12);
      const y2Months = Math.max(0, Math.min(m - 12, 12));
      return Math.round((20_000 * y1Months) / 12 + (12_000 * y2Months) / 12);
    },
  },
];

function evaluateExit(schedule, exitMonth, sharePrice = REF_PRICE) {
  const vestedShares = schedule.events
    .filter((e) =&gt; e.month &lt;= exitMonth)
    .reduce((sum, e) =&gt; sum + e.shares, 0);
  const forfeitedShares = TOTAL_SHARES - vestedShares;
  const vestedUsd = vestedShares * sharePrice;
  const baseEarned = Math.round((ANNUAL_BASE * exitMonth) / 12);
  const signOnEarned = schedule.signOnEarnedAtMonth(exitMonth);
  const totalCompEarned = baseEarned + signOnEarned + vestedUsd;
  return {
    exitMonth,
    vestedShares,
    forfeitedShares,
    vestedPct: (vestedShares / TOTAL_SHARES) * 100,
    vestedUsd,
    baseEarned,
    signOnEarned,
    totalCompEarned,
  };
}

<span class="tok-comment">// --- Kiểm thử đơn vị (6 khẳng định) ---</span>
for (const s of SCHEDULES) {
  const sumShares = s.events.reduce((acc, e) =&gt; acc + e.shares, 0);
  assert.equal(sumShares, TOTAL_SHARES, s.id + ' must sum to 800 shares');
}
const evenM11 = evaluateExit(SCHEDULES[0], 11);
const evenM12 = evaluateExit(SCHEDULES[0], 12);
assert.equal(evenM11.vestedShares, 0);     <span class="tok-comment">// Cliff: nghỉ ở Tháng 11 -&gt; 0 cổ phiếu</span>
assert.equal(evenM12.vestedShares, 200);   <span class="tok-comment">// Tháng 12 -&gt; mở khoá một cục 200 cổ phiếu</span>
const frontM11 = evaluateExit(SCHEDULES[1], 11);
assert.equal(frontM11.vestedShares, 192);  <span class="tok-comment">// Theo quý T3+T6+T9 = 3 * 64 = 192 cổ phiếu</span>

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL NUMBERS] 4-YEAR RSU VESTING &amp; CLIFF SIMULATOR ===');
console.log('Grant: $80,000 at $100/share (800 shares) | Base: $120,000/yr | Price held flat at $100');
console.log('');

const CHECKPOINTS = [11, 12, 24, 36, 48];

for (const s of SCHEDULES) {
  console.log('[' + s.id + '] ' + s.label);
  for (const m of CHECKPOINTS) {
    const r = evaluateExit(s, m);
    console.log(
      '  Exit M' + String(m).padStart(2, '0') +
      ' | Vested: ' + String(r.vestedShares).padStart(3) + '/' + TOTAL_SHARES +
      ' (' + r.vestedPct.toFixed(1).padStart(5) + '%)' +
      ' | Forfeited: ' + String(r.forfeitedShares).padStart(3) +
      ' | RSU: $' + r.vestedUsd.toLocaleString('en-US').padStart(6) +
      ' | SignOn: $' + r.signOnEarned.toLocaleString('en-US').padStart(6) +
      ' | CumTotal: $' + r.totalCompEarned.toLocaleString('en-US').padStart(7)
    );
  }
  console.log('');
}

console.log('CLIFF SHOCK CHECK (EVEN-CLIFF):');
console.log(
  '  Leaving at Month 11 vs Month 12 (30 days apart) -&gt; Vested RSU jumps from $' +
  evenM11.vestedUsd.toLocaleString('en-US') + ' to $' +
  evenM12.vestedUsd.toLocaleString('en-US') +
  ' (+$' + (evenM12.vestedUsd - evenM11.vestedUsd).toLocaleString('en-US') + ').'
);</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL NUMBERS] 4-YEAR RSU VESTING &amp; CLIFF SIMULATOR ===
Grant: $80,000 at $100/share (800 shares) | Base: $120,000/yr | Price held flat at $100

[EVEN-CLIFF] Even 25%/yr with 1-year cliff + quarterly after (no sign-on)
  Exit M11 | Vested:   0/800 (  0.0%) | Forfeited: 800 | RSU: $     0 | SignOn: $     0 | CumTotal: $110,000
  Exit M12 | Vested: 200/800 ( 25.0%) | Forfeited: 600 | RSU: $20,000 | SignOn: $     0 | CumTotal: $140,000
  Exit M24 | Vested: 400/800 ( 50.0%) | Forfeited: 400 | RSU: $40,000 | SignOn: $     0 | CumTotal: $280,000
  Exit M36 | Vested: 600/800 ( 75.0%) | Forfeited: 200 | RSU: $60,000 | SignOn: $     0 | CumTotal: $420,000
  Exit M48 | Vested: 800/800 (100.0%) | Forfeited:   0 | RSU: $80,000 | SignOn: $     0 | CumTotal: $560,000

[FRONT-QTR] Front-loaded 32/32/20/16 quarterly, no 1-year cliff (no sign-on)
  Exit M11 | Vested: 192/800 ( 24.0%) | Forfeited: 608 | RSU: $19,200 | SignOn: $     0 | CumTotal: $129,200
  Exit M12 | Vested: 256/800 ( 32.0%) | Forfeited: 544 | RSU: $25,600 | SignOn: $     0 | CumTotal: $145,600
  Exit M24 | Vested: 512/800 ( 64.0%) | Forfeited: 288 | RSU: $51,200 | SignOn: $     0 | CumTotal: $291,200
  Exit M36 | Vested: 672/800 ( 84.0%) | Forfeited: 128 | RSU: $67,200 | SignOn: $     0 | CumTotal: $427,200
  Exit M48 | Vested: 800/800 (100.0%) | Forfeited:   0 | RSU: $80,000 | SignOn: $     0 | CumTotal: $560,000

[BACK-SIGNON] Back-loaded 5/15/40/40 + hypothetical $20k Y1 &amp; $12k Y2 sign-on
  Exit M11 | Vested:   0/800 (  0.0%) | Forfeited: 800 | RSU: $     0 | SignOn: $18,333 | CumTotal: $128,333
  Exit M12 | Vested:  40/800 (  5.0%) | Forfeited: 760 | RSU: $ 4,000 | SignOn: $20,000 | CumTotal: $144,000
  Exit M24 | Vested: 160/800 ( 20.0%) | Forfeited: 640 | RSU: $16,000 | SignOn: $32,000 | CumTotal: $288,000
  Exit M36 | Vested: 480/800 ( 60.0%) | Forfeited: 320 | RSU: $48,000 | SignOn: $32,000 | CumTotal: $440,000
  Exit M48 | Vested: 800/800 (100.0%) | Forfeited:   0 | RSU: $80,000 | SignOn: $32,000 | CumTotal: $592,000

CLIFF SHOCK CHECK (EVEN-CLIFF):
  Leaving at Month 11 vs Month 12 (30 days apart) -&gt; Vested RSU jumps from $0 to $20,000 (+$20,000).</div>

<p>Nhìn kỹ bảng output trên: ở <code>EVEN-CLIFF</code>, chỉ khác nhau đúng 30 ngày (Tháng 11 sang Tháng 12) mà cổ phiếu mở khoá vọt từ <code>$0</code> lên <code>$20,000</code> (<code>+$20,000</code> trong một ngày!). Ở <code>FRONT-QTR</code>, bạn đã cầm chắc <code>192 cổ phiếu ($19,200)</code> ngay từ Tháng 11 và <code>64%</code> gói ở Tháng 24. Ở <code>BACK-SIGNON</code>, tiền sign-on Năm 1–2 giúp tổng thu nhập hai năm đầu vẫn rất cạnh tranh (<code>$288,000</code> luỹ kế ở Tháng 24), nhưng nếu rời đi sau Năm 2 bạn bỏ lại <code>640 cổ phiếu chưa mở khoá (80%)</code> — và nếu giá cổ phiếu tăng mạnh trong Năm 3–4, phần dồn cuối sẽ tạo "còng tay vàng" rất nặng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chia gói RSU 4 năm cho 4 rồi quên "cửa ải" và việc mất trắng cổ phiếu chưa vest.</strong> RSU hầu như KHÔNG BAO GIỜ chia lẻ theo số ngày làm việc trong quý. Nếu ngày mở khoá là ngày 15 mà ngày làm việc cuối cùng của bạn là ngày 10, bạn nhận đúng <strong>0 cổ phiếu</strong> cho lô quý đó — không phải "85% của quý". Luôn kiểm cả <strong>ngày cliff năm đầu</strong> lẫn <strong>lịch vest từng quý/nửa năm</strong> trước khi chốt ngày nghỉ việc hay định giá Năm 1 của một offer.</p></div>

<h3>3. Cấp thêm cổ phiếu (Refresher), vực thẳm Năm 5 và rủi ro giá cổ phiếu</h3>
<p><strong>Liên tưởng đời thường:</strong> Tưởng tượng bạn trồng 4 luống rau gối đầu nhau — mỗi mùa xuân gieo thêm một luống mới, mỗi luống cho thu hoạch suốt 4 năm. Luống đầu tiên (gói cổ phiếu lúc mới vào làm — initial grant) sẽ hết vụ vào cuối Năm 4. Nếu mỗi năm bạn đều gieo thêm một luống mới (<strong>annual refresher — cấp thêm cổ phiếu hằng năm</strong>), sang Năm 5 bạn vẫn còn 4 luống đang cho thu hoạch. Nếu bạn không gieo thêm luống nào sau Năm 1, sang Năm 5 bàn ăn trống không — cú rơi đột ngột đó gọi là <strong>Year-5 Cliff (vực thẳm Năm 5)</strong>. Còn <strong>concentration risk (rủi ro tập trung)</strong> là đặt cả thu nhập hằng tháng lẫn toàn bộ tiền tiết kiệm lên chung một con tàu: con tàu gặp bão (ngành suy thoái hoặc công ty cắt giảm nhân sự), cả lương lẫn tiền tiết kiệm của bạn bị đánh trúng cùng một lúc.</p>

<p>Ở big tech, <strong>refresher (cấp thêm cổ phiếu hằng năm)</strong> là một gói RSU hoàn toàn mới được trao trong kỳ đánh giá hiệu suất hằng năm (thường bắt đầu sau Năm 1, mở khoá theo lịch 4 năm riêng). Vì refresher phụ thuộc vào kết quả đánh giá cá nhân, cấp bậc và ngân sách năm đó của công ty, nó <strong>gần như không bao giờ được ghi thành cam kết cứng</strong> trong thư mời ban đầu. Xem các gói chồng tầng lên nhau từ Năm 1 tới Năm 6:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Năm 1</span><span class="lz-v"><strong>Chỉ có Gói ban đầu ($20k):</strong> 1 dòng cổ phiếu đang chảy. Bạn đang tích luỹ kết quả đánh giá năm đầu.</span></div>
<div class="lz-layer"><span class="lz-k">Năm 2</span><span class="lz-v"><strong>Ban đầu ($20k) + Refresher N2 ($6k) = $26k:</strong> 2 dòng gối đầu nếu cuối Năm 1 bạn nhận gói cấp thêm giả định $24k/4 năm.</span></div>
<div class="lz-layer"><span class="lz-k">Năm 3</span><span class="lz-v"><strong>Ban đầu ($20k) + N2 ($6k) + N3 ($6k) = $32k:</strong> 3 dòng gối đầu — tổng đãi ngộ tăng đều.</span></div>
<div class="lz-layer"><span class="lz-k">Năm 4 (Đỉnh)</span><span class="lz-v"><strong>Ban đầu ($20k) + N2 ($6k) + N3 ($6k) + N4 ($6k) = $38k:</strong> 4 dòng chồng tối đa! Rất nhiều kỹ sư nhầm đỉnh này là thu nhập vĩnh viễn.</span></div>
<div class="lz-layer"><span class="lz-k">Năm 5 (Vực)</span><span class="lz-v"><strong>Gói ban đầu hết ($0) + N2 + N3 + N4 + N5 = $24k:</strong> Có refresher đều $24k thì cổ phiếu hạ xuống <code>$24k</code> (tụt $14k so với Năm 4!). Nếu không có refresher nào, cổ phiếu rơi thẳng về <strong>$0</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Năm 6 (Ổn định)</span><span class="lz-v"><strong>N3 + N4 + N5 + N6 = $24k:</strong> Ở trạng thái ổn định, tiền cổ phiếu mỗi năm bằng đúng kích thước MỘT gói refresher 4 năm (<code>4 × R/4 = R</code>).</span></div>
</div>

<div class="note-ct"><strong>Liên hệ kỹ thuật mẫu từ notes.example:</strong> Trên <code>notes.example</code>, việc chạy build Docker ngay trên cùng một VPS chứa PostgreSQL từng tạo ra một miền lỗi dính chùm — ngày 10/03/2026, một lần build Next.js làm đĩa VPS tụt còn <code>1,8 GB</code> và chết với lỗi <code>no space left on device</code> sát ngay cơ sở dữ liệu thật, buộc Minh tách khâu build về máy nhà để cắt liên đới lỗi. Giữ 100% cổ phiếu RSU đã mở khoá của chính công ty mình đang làm cũng tạo ra đúng một <strong>Single Point of Failure (điểm lỗi đơn)</strong> như vậy: lương tháng và tài sản tích luỹ cùng nằm trên một đĩa cứng.</div>

<h4>Công thức 2: Trạng thái ổn định của Refresher và độ nhạy Tổng đãi ngộ theo giá cổ phiếu</h4>
<ul>
<li><strong>Nói bằng lời đời thường:</strong> Khi gói ban đầu hết hạn từ Năm 5, mỗi năm có 4 gói refresher giống nhau gối đầu lên nhau (mỗi gói đóng góp 1/4), nên tổng cổ phiếu hằng năm bằng đúng giá trị một gói refresher. Đồng thời, Tổng đãi ngộ thực tế ở mức giá <code>P</code> bằng lương cứng cộng phần cổ phiếu ban đầu nhân với tỷ lệ biến động giá.</li>
<li><strong>Ví dụ số nhỏ tính tay từng bước:</strong> Với gói refresher giả định <code>R = $24,000</code> chia đều 4 năm (<code>$6,000/năm</code> mỗi gói), Năm 5 có 4 gói đang chạy song song ⇒ <code>4 × $6,000 = $24,000</code> (thấp hơn đỉnh Năm 4 là <code>$20,000 + 3 × $6,000 = $38,000</code>). Tiếp theo, so hai offer có CÙNG con số tổng ngoài bìa <code>$170,000</code>: Offer X (<code>$150k base + $20k/năm RSU</code>) so với Offer Y (<code>$115k base + $55k/năm RSU</code>). Nếu giá cổ phiếu giảm <code>40%</code> (<code>P / P<sub>0</sub> = 0,60</code>), Offer X còn <code>$150,000 + $20,000 × 0,60 = $162,000</code>, còn Offer Y rớt xuống <code>$115,000 + $55,000 × 0,60 = $148,000</code> — chênh nhau tới <code>$14,000/năm</code>!</li>
<li><strong>Ký hiệu chuẩn:</strong> <code>E<sub>steady</sub> = Σ<sub>k=1..4</sub> (R / 4) = R</code> và <code>TC(P) = B + E<sub>0</sub> × (P / P<sub>0</sub>)</code>, trong đó <code>R</code> là giá trị một gói refresher 4 năm lặp lại hằng năm, <code>B</code> là lương cơ bản chắc chắn hằng năm, <code>E<sub>0</sub></code> là giá trị RSU mục tiêu hằng năm tại ngày cấp, còn <code>P / P<sub>0</sub></code> là tỷ số giá cổ phiếu hiện tại chia cho giá tham chiếu lúc cấp.</li>
</ul>

<h4>Chạy thử từng bước (Demo 2): Chồng tầng Refresher &amp; mô phỏng biến động giá cổ phiếu bằng NumPy</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-9-2-co-phieu/02-refresher-stack-and-stock-risk.py</code> (hoặc <code>python3</code> đã cài <code>numpy</code> trên máy bạn). Chương trình kiểm lại phép tính tay ở Phần 1, vẽ biểu đồ thanh chữ chồng tầng Refresher 6 năm ở Phần 2, so Offer X với Offer Y ở 3 kịch bản thị trường ở Phần 3, rồi chạy 10.000 đường đi giá cổ phiếu giả định có seed cố định (<code>seed=42</code>, tham số minh hoạ <code>mu=5%</code>, độ biến động <code>sigma=35%/năm</code>) ở Phần 4:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-refresher-stack-and-stock-risk.py</span>
<span class="tok-comment"># Kiểm chứng công thức tính tay RSU, mô hình hoá Vực thẳm Năm 5 vs Chồng tầng Refresher,</span>
<span class="tok-comment"># và chạy mô phỏng NumPy có seed so Offer Lương-cao (X) với Offer Cổ-phiếu-cao (Y).</span>
<span class="tok-comment"># LƯU Ý: MỌI CON SỐ VÀ THAM SỐ BIẾN ĐỘNG ĐỀU LÀ GIẢ ĐỊNH 100% ĐỂ HỌC.</span>

import time
import numpy as np

np.set_printoptions(precision=4, suppress=True)
t0 = time.perf_counter()

def usd(val, width=0):
    s = "$" + f"{val:,.0f}"
    return s.rjust(width) if width &gt; 0 else s

<span class="tok-comment"># --- Phần 1: Kiểm chứng phép tính tay bằng NumPy ---</span>
grant_usd = 80_000.0
ref_price = 100.0
total_shares = int(np.floor(grant_usd / ref_price))  <span class="tok-comment"># 800 cổ phiếu</span>
q_weight = 0.0625  <span class="tok-comment"># 6,25% mỗi quý</span>
q_shares = total_shares * q_weight  <span class="tok-comment"># 50 cổ phiếu</span>

prices = np.array([60.0, 100.0, 140.0])  <span class="tok-comment"># Giảm 40%, Đi ngang 0%, Tăng 40%</span>
q_values = q_shares * prices

<span class="tok-comment"># --- Phần 2: Chồng tầng Refresher 6 năm (Ban đầu $80k/4n + Cấp thêm $24k/4n từ N2..N6) ---</span>
def build_refresher_stack(initial_annual=20_000.0, annual_refresher=6_000.0):
    <span class="tok-comment"># Ma trận (6 gói, 6 năm): hàng 0 = gói ban đầu, hàng 1..5 = các gói refresher N2..N6</span>
    grants_matrix = np.zeros((6, 6), dtype=float)
    grants_matrix[0, 0:4] = initial_annual  <span class="tok-comment"># Gói $80k -&gt; $20k/năm ở N1..N4, về $0 ở N5..N6</span>
    for i, start_yr in enumerate([1, 2, 3, 4, 5], start=1):  <span class="tok-comment"># Chỉ số 0: N2..N6</span>
        end_yr = min(start_yr + 4, 6)
        grants_matrix[i, start_yr:end_yr] = annual_refresher  <span class="tok-comment"># Refresher $24k/4n = $6k/năm</span>
    return grants_matrix[0], grants_matrix.sum(axis=0)

no_refresher_equity, with_refresher_equity = build_refresher_stack()

<span class="tok-comment"># --- Phần 3: Offer X (Lương cao) vs Offer Y (RSU cao) — Cùng tổng ngoài bìa $170k ---</span>
base_x, rsu_x = 150_000.0, 20_000.0
base_y, rsu_y = 115_000.0, 55_000.0

multipliers = np.array([0.60, 1.00, 1.40])  <span class="tok-comment"># -40%, 0%, +40%</span>
tc_x_scenarios = base_x + rsu_x * multipliers
tc_y_scenarios = base_y + rsu_y * multipliers

<span class="tok-comment"># Mô phỏng Monte Carlo có seed: 10.000 đường đi giá 4 năm giả định (mu=5%, sigma=35%/năm)</span>
def simulate_tc_volatility(
    base_x=150_000.0,
    rsu_x=20_000.0,
    base_y=115_000.0,
    rsu_y=55_000.0,
    mu=0.05,
    sigma=0.35,
    n_sim=10_000,
    seed=42,
):
    rng = np.random.default_rng(seed)
    z = rng.standard_normal((n_sim, 4))
    log_returns = (mu - 0.5 * sigma ** 2) + sigma * z
    price_paths = np.exp(np.cumsum(log_returns, axis=1))  <span class="tok-comment"># Tỷ số giá so với 1.00 ngày cấp</span>
    avg_4yr_mult = price_paths.mean(axis=1)  <span class="tok-comment"># Hệ số thực nhận trung bình với lịch 25%/năm</span>

    realized_x = base_x + rsu_x * avg_4yr_mult
    realized_y = base_y + rsu_y * avg_4yr_mult
    pct_x = np.percentile(realized_x, [10, 50, 90])
    pct_y = np.percentile(realized_y, [10, 50, 90])
    prob_y = float(np.mean(realized_y &gt; realized_x)) * 100.0
    return realized_x, realized_y, pct_x, pct_y, prob_y

n_sim = 10_000
realized_tc_x, realized_tc_y, (p10_x, p50_x, p90_x), (p10_y, p50_y, p90_y), prob_y_beats_x = (
    simulate_tc_volatility(base_x, rsu_x, base_y, rsu_y, mu=0.05, sigma=0.35, n_sim=n_sim, seed=42)
)

elapsed_ms = (time.perf_counter() - t0) * 1000.0

<span class="tok-comment"># --- Kiểm thử đơn vị (6 khẳng định) ---</span>
assert total_shares == 800
assert np.allclose(q_values, np.array([3000.0, 5000.0, 7000.0]))
assert no_refresher_equity[4] == 0.0                 <span class="tok-comment"># Vực Năm 5 = $0 nếu không có refresher</span>
assert with_refresher_equity[3] == 38_000.0          <span class="tok-comment"># Đỉnh Năm 4 = $20k + 3*$6k</span>
assert with_refresher_equity[4] == 24_000.0          <span class="tok-comment"># Ổn định Năm 5 = 4*$6k</span>
assert with_refresher_equity[5] == 24_000.0          <span class="tok-comment"># Ổn định Năm 6 = 4*$6k</span>

print("Unit tests: OK 6/6")
print("=== [HYPOTHETICAL NUMBERS] REFRESHER STACK &amp; STOCK VOLATILITY MODEL ===")
print("Part 1 - Hand-math check (800 shares, 6.25% = 50 shares/quarter):")
print("  Quarterly vest at $60 / $100 / $140 -&gt; $3,000 / $5,000 / $7,000")
print("")

print("Part 2 - 6-Year Equity Schedule (Initial $80k/4yr vs +Annual $24k/4yr Refreshers):")
for yr in range(6):
    no_r = int(no_refresher_equity[yr])
    w_r = int(with_refresher_equity[yr])
    bar = "#" * (w_r // 2000)
    note = ""
    if yr == 3:
        note = "  &lt;-- Year-4 peak (initial + 3 refreshers)"
    elif yr == 4:
        note = "  &lt;-- Year-5 cliff if 0 refreshers ($0 vs $24k)"
    elif yr == 5:
        note = "  &lt;-- Year-6 steady state (4 overlapping refreshers)"
    print(f"  Year {yr+1} | No Refresher: {usd(no_r, 7)} | With Refreshers: {usd(w_r, 7)} | {bar}{note}")
print("")

print("Part 3 - Same $170,000 Headline TC, Very Different Stock Risk:")
print("  Offer X: $150,000 base + $20,000/yr RSU (11.8% equity)")
print("  Offer Y: $115,000 base + $55,000/yr RSU (32.4% equity)")
for label, idx in [("Bear (-40%)", 0), ("Flat (  0%)", 1), ("Bull (+40%)", 2)]:
    diff = tc_y_scenarios[idx] - tc_x_scenarios[idx]
    sign = "+" if diff &gt;= 0 else "-"
    print(
        f"  {label} | Offer X: {usd(tc_x_scenarios[idx], 8)} | "
        f"Offer Y: {usd(tc_y_scenarios[idx], 8)} | Y - X: {sign}{usd(abs(diff))}"
    )
print("")

print("Part 4 - Seeded NumPy Simulation (N=10,000, seed=42, hypothetical mu=5%, sigma=35%/yr):")
print(f"  Offer X annualized 4yr TC -&gt; P10: {usd(p10_x, 8)} | Median: {usd(p50_x, 8)} | P90: {usd(p90_x, 8)}")
print(f"  Offer Y annualized 4yr TC -&gt; P10: {usd(p10_y, 8)} | Median: {usd(p50_y, 8)} | P90: {usd(p90_y, 8)}")
print(f"  Spread (P90 - P10): Offer X = {usd(p90_x - p10_x)} vs Offer Y = {usd(p90_y - p10_y)}")
print(f"  Simulated runs where Offer Y beats Offer X: {prob_y_beats_x:.1f}%")
print("")

print("  ASCII Distribution of Offer Y Annualized 4-Year TC (each '*' = ~200 runs):")
bins = [115_000, 140_000, 160_000, 180_000, 200_000, 240_000, np.inf]
counts, _ = np.histogram(realized_tc_y, bins=bins)
labels = ["$115k-$140k", "$140k-$160k", "$160k-$180k", "$180k-$200k", "$200k-$240k", "&gt;$240k     "]
for lbl, c in zip(labels, counts):
    stars = "*" * max(1, int(round(c / 200)))
    print(f"    {lbl} | {c:4d} ({c / n_sim * 100:4.1f}%) | {stars}")
print("")
print(f"Runtime: {elapsed_ms:.2f} ms (measured on authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run)")</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL NUMBERS] REFRESHER STACK &amp; STOCK VOLATILITY MODEL ===
Part 1 - Hand-math check (800 shares, 6.25% = 50 shares/quarter):
  Quarterly vest at $60 / $100 / $140 -&gt; $3,000 / $5,000 / $7,000

Part 2 - 6-Year Equity Schedule (Initial $80k/4yr vs +Annual $24k/4yr Refreshers):
  Year 1 | No Refresher: $20,000 | With Refreshers: $20,000 | ##########
  Year 2 | No Refresher: $20,000 | With Refreshers: $26,000 | #############
  Year 3 | No Refresher: $20,000 | With Refreshers: $32,000 | ################
  Year 4 | No Refresher: $20,000 | With Refreshers: $38,000 | ###################  &lt;-- Year-4 peak (initial + 3 refreshers)
  Year 5 | No Refresher:      $0 | With Refreshers: $24,000 | ############  &lt;-- Year-5 cliff if 0 refreshers ($0 vs $24k)
  Year 6 | No Refresher:      $0 | With Refreshers: $24,000 | ############  &lt;-- Year-6 steady state (4 overlapping refreshers)

Part 3 - Same $170,000 Headline TC, Very Different Stock Risk:
  Offer X: $150,000 base + $20,000/yr RSU (11.8% equity)
  Offer Y: $115,000 base + $55,000/yr RSU (32.4% equity)
  Bear (-40%) | Offer X: $162,000 | Offer Y: $148,000 | Y - X: -$14,000
  Flat (  0%) | Offer X: $170,000 | Offer Y: $170,000 | Y - X: +$0
  Bull (+40%) | Offer X: $178,000 | Offer Y: $192,000 | Y - X: +$14,000

Part 4 - Seeded NumPy Simulation (N=10,000, seed=42, hypothetical mu=5%, sigma=35%/yr):
  Offer X annualized 4yr TC -&gt; P10: $161,083 | Median: $169,962 | P90: $188,048
  Offer Y annualized 4yr TC -&gt; P10: $145,478 | Median: $169,894 | P90: $219,631
  Spread (P90 - P10): Offer X = $26,965 vs Offer Y = $74,153
  Simulated runs where Offer Y beats Offer X: 49.8%

  ASCII Distribution of Offer Y Annualized 4-Year TC (each '*' = ~200 runs):
    $115k-$140k |  414 ( 4.1%) | **
    $140k-$160k | 2970 (29.7%) | ***************
    $160k-$180k | 2999 (30.0%) | ***************
    $180k-$200k | 1724 (17.2%) | *********
    $200k-$240k | 1355 (13.6%) | *******
    &gt;$240k      |  538 ( 5.4%) | ***

Runtime: 18.17 ms (measured on authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run)</div>

<p>Đọc kỹ Phần 4 của output trên (đo trên máy soạn: macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ có thời gian chạy khác): hai offer X và Y cùng ghi <code>$170,000</code> ngoài bìa, nhưng biên độ dao động của Offer Y (<code>P90 − P10 = $74,153</code>) <strong>rộng gấp 2,75 lần</strong> Offer X (<code>$26,965</code>). Ở kịch bản xấu phân vị 10% (<code>P10</code>), Offer Y tụt về <code>$145,478</code> trong khi Offer X vẫn giữ được <code>$161,083</code>; ngược lại ở kịch bản tốt phân vị 90% (<code>P90</code>), Offer Y vọt lên <code>$219,631</code>. Không có offer nào tự động "tốt hơn" — lựa chọn đúng phụ thuộc vào việc chỉ riêng lương cơ bản (base) có đủ gánh tiền nhà và chi phí gia đình ở sàn <code>P10</code> hay không.</p>

<h3>4. Hai mốc thuế của RSU (và trỏ đúng nguồn chính phủ — không tự đoán)</h3>
<div class="callout warn"><p><strong>Không phải tư vấn thuế cá nhân:</strong> Thuế đối với cổ phiếu thưởng phụ thuộc hoàn toàn vào <strong>quốc gia cư trú thuế (tax residency)</strong> của bạn, biểu thuế luỹ tiến địa phương, bảo hiểm xã hội và hiệp định tránh đánh thuế hai lần (DTA) nếu bạn chuyển nước. Ví dụ dưới đây chỉ minh hoạ <em>cơ chế hai mốc thuế</em> bằng thuế suất giả định (<code>22%</code>, <code>32%</code>, <code>15%</code>) để bạn không bị bất ngờ — luôn kiểm tra quy định hiện hành trên trang cơ quan thuế chính phủ hoặc hỏi chuyên gia thuế có chứng chỉ.</p></div>

<p><strong>Liên tưởng đời thường:</strong> Hãy hình dung thuế RSU như hai trạm kiểm soát ở một tiệm bánh. <strong>Trạm 1 (Lúc Mở Khoá — Thuế thu nhập thường / Ordinary Income Tax)</strong> kích hoạt ngay khoảnh khắc mẻ bánh vừa ra lò: cơ quan thuế thường coi giá trị thị trường của lô cổ phiếu mới vest giống hệt một khoản tiền thưởng lương. Để đóng khoản thuế này ngay mà bạn không phải rút tiền mặt túi ra nộp, đa số công ty chạy cơ chế <strong>sell-to-cover (bán tự động một phần để đóng thuế)</strong> — sàn giữ hộ cắt ngay một miếng bánh vừa ra lò bán lấy tiền nộp thuế hộ bạn. Giá của cái bánh ngay lúc ra lò được đóng dấu thành <strong>giá vốn (cost basis — Fair Market Value / FMV)</strong>. <strong>Trạm 2 (Lúc Bán Ra Tiền — Thuế lãi vốn / Capital Gains Tax)</strong> chỉ xảy ra sau này khi bạn bán phần cổ phiếu ròng còn lại: ở những nước đánh thuế lãi vốn, thuế chỉ tính <em>trên phần lãi vượt trên giá vốn</em> — bạn không bị đánh thuế hai lần lên cùng một phần tiền gốc lúc vest.</p>

<h4>Chạy thử từng bước (Demo 3): Cơ chế Sell-to-Cover, hố chênh lệch khấu trừ và bẫy "Cú đấm kép"</h4>
<p>Chạy <code>node chay/pvbt-9-2-co-phieu/03-rsu-tax-event-and-sell-to-cover.mjs</code> trên máy bạn. Xem hai cái bẫy thực tế bật lên rõ mồn một trên một lần vest giả định <code>200 cổ phiếu</code> tại giá <code>$100/cp</code> (<code>$20,000</code> thu nhập gộp):</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-rsu-tax-event-and-sell-to-cover.mjs</span>
<span class="tok-comment">// Minh hoạ hai mốc thuế RSU (thuế thu nhập lúc vest + thuế lãi/lỗ vốn lúc bán),</span>
<span class="tok-comment">// cơ chế sell-to-cover, hố chênh lệch khấu trừ (under-withholding) và bẫy cú đấm kép.</span>
<span class="tok-comment">// LƯU Ý: MỌI THUẾ SUẤT (22%, 32%, 15%) ĐỀU LÀ GIẢ ĐỊNH 100% — KHÔNG PHẢI LUẬT CỦA NƯỚC NÀO.</span>
<span class="tok-comment">// Luôn đối chiếu cổng thuế chính phủ (irs.gov, iras.gov.sg, gdt.gov.vn) hoặc chuyên gia thuế.</span>

import assert from 'node:assert/strict';

function simulateVestAndSale({
  vestedShares,
  fmvAtVest,
  withholdingRate,
  marginalIncomeRate,
  salePrice,
  capitalGainsRate,
}) {
  const grossVestIncome = vestedShares * fmvAtVest;
  <span class="tok-comment">// Sàn giữ hộ bán số cổ phiếu nguyên (sell-to-cover) để nộp thuế khấu trừ</span>
  const withheldShares = Math.ceil(vestedShares * withholdingRate);
  const withheldCash = withheldShares * fmvAtVest;
  const netSharesDelivered = vestedShares - withheldShares;
  const costBasisPerShare = fmvAtVest;

  <span class="tok-comment">// Thuế thu nhập thực tế giả định so với phần đã khấu trừ tại nguồn</span>
  const trueIncomeTax = Math.round(grossVestIncome * marginalIncomeRate);
  const yearEndTaxGap = trueIncomeTax - withheldCash; <span class="tok-comment">// &gt;0 nghĩa là cuối năm phải nộp thêm tiền mặt</span>

  <span class="tok-comment">// Mốc 2: Bán số cổ phiếu ròng đã nhận sau đó</span>
  const grossSaleProceeds = netSharesDelivered * salePrice;
  const capitalGain = netSharesDelivered * (salePrice - costBasisPerShare);
  const capitalGainsTax = capitalGain &gt; 0 ? Math.round(capitalGain * capitalGainsRate) : 0;

  <span class="tok-comment">// Tiền mặt thực giữ sau MỌI khoản thuế (phần thuế thiếu cuối năm + thuế lãi vốn)</span>
  const finalNetCash = grossSaleProceeds - capitalGainsTax - yearEndTaxGap;

  return {
    grossVestIncome,
    withheldShares,
    withheldCash,
    netSharesDelivered,
    costBasisPerShare,
    trueIncomeTax,
    yearEndTaxGap,
    salePrice,
    grossSaleProceeds,
    capitalGain,
    capitalGainsTax,
    finalNetCash,
  };
}

const BASE_PARAMS = {
  vestedShares: 200,
  fmvAtVest: 100,
  withholdingRate: 0.22,    <span class="tok-comment">// Tỷ lệ khấu trừ mặc định giả định</span>
  marginalIncomeRate: 0.32, <span class="tok-comment">// Bậc thuế biên thực tế giả định</span>
  capitalGainsRate: 0.15,   <span class="tok-comment">// Thuế suất lãi vốn giả định</span>
};

const pathSellNow = simulateVestAndSale({ ...BASE_PARAMS, salePrice: 100 });
const pathHoldBull = simulateVestAndSale({ ...BASE_PARAMS, salePrice: 140 });
const pathHoldCrash = simulateVestAndSale({ ...BASE_PARAMS, salePrice: 50 });
const pathExactWithhold = simulateVestAndSale({
  ...BASE_PARAMS,
  withholdingRate: 0.32,
  salePrice: 100,
});

<span class="tok-comment">// --- Kiểm thử đơn vị (6 khẳng định) ---</span>
assert.equal(pathSellNow.grossVestIncome, 20_000);
assert.equal(pathSellNow.withheldShares, 44);        <span class="tok-comment">// ceil(200 * 0.22)</span>
assert.equal(pathSellNow.netSharesDelivered, 156);
assert.equal(pathSellNow.yearEndTaxGap, 2_000);      <span class="tok-comment">// $6,400 thuế thật - $4,400 đã khấu trừ</span>
assert.equal(pathSellNow.finalNetCash, 13_600);      <span class="tok-comment">// $15,600 bán - $2,000 phần thuế thiếu</span>
assert.equal(pathExactWithhold.yearEndTaxGap, 0);    <span class="tok-comment">// Khấu trừ 64 cp = đủ $6,400</span>

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL TAX RATES] RSU VESTING TAX &amp; SELL-TO-COVER SIMULATOR ===');
console.log('Vest Event: 200 shares at FMV $100/share = $20,000 taxable ordinary income');
console.log('Hypothetical rates: default withholding 22% | true marginal bracket 32% | cap gains 15%');
console.log('');

console.log('EVENT 1 - AT VEST (SELL-TO-COVER):');
console.log(
  '  Default 22% withholding -&gt; Withheld: ' + pathSellNow.withheldShares +
  ' shares ($' + pathSellNow.withheldCash.toLocaleString('en-US') + ') | Delivered: ' +
  pathSellNow.netSharesDelivered + ' shares (cost basis $' + pathSellNow.costBasisPerShare + '/sh)'
);
console.log(
  '  True 32% income tax = $' + pathSellNow.trueIncomeTax.toLocaleString('en-US') +
  ' -&gt; UNDER-WITHHOLDING GAP: $' + pathSellNow.yearEndTaxGap.toLocaleString('en-US') +
  ' cash owed at year-end tax filing!'
);
console.log(
  '  (Compare 32% exact withholding: ' + pathExactWithhold.withheldShares +
  ' shares withheld, ' + pathExactWithhold.netSharesDelivered +
  ' delivered, year-end gap = $' + pathExactWithhold.yearEndTaxGap + ')'
);
console.log('');

console.log('EVENT 2 - AT SALE (3 PATHS FOR THE 156 DELIVERED SHARES):');
const PATHS = [
  ['A. Sell immediately at $100 (auto-diversify)', pathSellNow],
  ['B. Hold, stock rises to $140 (+40%)         ', pathHoldBull],
  ['C. Hold, stock crashes to $50 (-50% trap!)  ', pathHoldCrash],
];

for (const [name, r] of PATHS) {
  const gainStr = (r.capitalGain &gt;= 0 ? '+' : '-') + '$' + Math.abs(r.capitalGain).toLocaleString('en-US');
  console.log('  ' + name);
  console.log(
    '    Sale proceeds: $' + r.grossSaleProceeds.toLocaleString('en-US').padStart(6) +
    ' | CapGain/Loss: ' + gainStr.padStart(8) +
    ' | CapGainsTax: $' + r.capitalGainsTax.toLocaleString('en-US').padStart(4) +
    ' | YearEndGap: $' + r.yearEndTaxGap.toLocaleString('en-US').padStart(5) +
    ' | FinalNetCash: $' + r.finalNetCash.toLocaleString('en-US').padStart(6)
  );
}
console.log('');
console.log(
  'DOUBLE-WHAMMY CHECK (Path C vs Path A): Holding into a -50% drop leaves $' +
  pathHoldCrash.finalNetCash.toLocaleString('en-US') + ' vs $' +
  pathSellNow.finalNetCash.toLocaleString('en-US') + ' (-$' +
  (pathSellNow.finalNetCash - pathHoldCrash.finalNetCash).toLocaleString('en-US') +
  '), while you STILL owed $' + pathHoldCrash.trueIncomeTax.toLocaleString('en-US') +
  ' ordinary income tax on the $100 vest price.'
);</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL TAX RATES] RSU VESTING TAX &amp; SELL-TO-COVER SIMULATOR ===
Vest Event: 200 shares at FMV $100/share = $20,000 taxable ordinary income
Hypothetical rates: default withholding 22% | true marginal bracket 32% | cap gains 15%

EVENT 1 - AT VEST (SELL-TO-COVER):
  Default 22% withholding -&gt; Withheld: 44 shares ($4,400) | Delivered: 156 shares (cost basis $100/sh)
  True 32% income tax = $6,400 -&gt; UNDER-WITHHOLDING GAP: $2,000 cash owed at year-end tax filing!
  (Compare 32% exact withholding: 64 shares withheld, 136 delivered, year-end gap = $0)

EVENT 2 - AT SALE (3 PATHS FOR THE 156 DELIVERED SHARES):
  A. Sell immediately at $100 (auto-diversify)
    Sale proceeds: $15,600 | CapGain/Loss:      +$0 | CapGainsTax: $   0 | YearEndGap: $2,000 | FinalNetCash: $13,600
  B. Hold, stock rises to $140 (+40%)         
    Sale proceeds: $21,840 | CapGain/Loss:  +$6,240 | CapGainsTax: $ 936 | YearEndGap: $2,000 | FinalNetCash: $18,904
  C. Hold, stock crashes to $50 (-50% trap!)  
    Sale proceeds: $ 7,800 | CapGain/Loss:  -$7,800 | CapGainsTax: $   0 | YearEndGap: $2,000 | FinalNetCash: $ 5,800

DOUBLE-WHAMMY CHECK (Path C vs Path A): Holding into a -50% drop leaves $5,800 vs $13,600 (-$7,800), while you STILL owed $6,400 ordinary income tax on the $100 vest price.</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Cú đấm kép" (Double Whammy): khấu trừ thiếu thuế cộng thêm ôm cổ phiếu lúc lao dốc.</strong> Hai sai lầm hay đi thành cặp: (1) tưởng <code>sell-to-cover</code> đã đóng đủ 100% thuế thu nhập, trong khi mức khấu trừ mặc định thấp hơn bậc thuế biên thực tế khiến cuối năm bạn bất ngờ nhận hoá đơn nộp bổ sung tiền mặt; và (2) cứ giữ nguyên cổ phiếu đã vest mà không tự hỏi bài kiểm tra rõ ràng nhất của tài chính cá nhân: <em>"Nếu hôm nay công ty phát cho mình $15,600 tiền mặt, mình có tự nguyện lấy 100% số tiền đó đi mua cổ phiếu của chính công ty mình đang làm không?"</em> Nếu câu trả lời là không, việc để nguyên cổ phiếu RSU đã vest chính là bạn đang âm thầm đặt cược đúng ván đó.</p></div>

<h4>Tra cứu quy định thuế thật ở đâu? (chỉ dùng cổng cơ quan thuế chính phủ)</h4>
<p>Đừng bao giờ tin bài đăng cũ trên diễn đàn để đoán thuế suất. Hãy tra cứu đúng trang cơ quan thuế của quốc gia nơi bạn làm việc và cư trú thuế (và cả hai nước nếu bạn chuyển quốc gia giữa kỳ vest — xem thêm cổng di trú chính phủ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>):</p>

<table>
<thead>
<tr><th>Quốc gia / Khu vực</th><th>Cổng chính phủ cần tra</th><th>Từ khoá và biểu mẫu cụ thể nên tìm trên trang chính thức</th></tr>
</thead>
<tbody>
<tr><td><strong>Mỹ (United States)</strong></td><td>IRS (<code>irs.gov</code>) &amp; SEC (<code>sec.gov</code>)</td><td>Restricted Stock Units, Supplemental Wage Withholding, Form W-2, Form 1099-B (kiểm tra lại giá vốn cost basis để không bị tính thuế trùng!), Form W-8BEN (người không cư trú Mỹ), thuế lãi vốn ngắn hạn vs dài hạn</td></tr>
<tr><td><strong>Singapore</strong></td><td>IRAS (<code>iras.gov.sg</code>)</td><td>Employee Share Option (ESOP) và Employee Share Ownership (ESOW) Plans, Form IR8A / Appendix 8B, cách tính thuế cổ phiếu thưởng tại thời điểm mở khoá, quy định về lãi vốn tại Singapore</td></tr>
<tr><td><strong>Việt Nam</strong></td><td>Tổng cục Thuế (<code>gdt.gov.vn</code>)</td><td>Thuế thu nhập cá nhân (TNCN) đối với thu nhập từ tiền lương/tiền công bằng cổ phiếu thưởng, thuế chuyển nhượng chứng khoán, và nghĩa vụ kê khai nếu cư trú thuế tại Việt Nam nhưng nhận RSU công ty niêm yết nước ngoài</td></tr>
<tr><td><strong>Nhật Bản / Đức (EU)</strong></td><td>NTA Nhật (<code>nta.go.jp</code>) / Cơ quan thuế liên bang Đức</td><td>Kê khai cổ phiếu thưởng xuyên biên giới, báo cáo tài khoản chứng khoán nước ngoài, và Hiệp định tránh đánh thuế hai lần (DTA) khi thời gian mở khoá vắt qua hai quốc gia</td></tr>
</tbody>
</table>

<h3>5. Đọc một điều khoản cổ phiếu trong thư mời thật (có chú thích từng dòng)</h3>
<p>Dưới đây là một đoạn điều khoản cổ phiếu <strong>giả định</strong> được viết sát cấu trúc thư mời chuẩn của các hãng công nghệ niêm yết, đánh số sẵn 7 điểm bạn bắt buộc phải soi trước khi ký (hoặc trước khi sang bước thương lượng ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>):</p>

<pre><code class="language-text">[TRÍCH ĐOẠN THƯ MỜI GIẢ ĐỊNH — DÙNG ĐỂ TẬP ĐỌC ĐIỀU KHOẢN CỔ PHIẾU]

Section 4. Equity Award (Restricted Stock Units)
Subject to approval by the Board of Directors [1], the Company will recommend that you be
granted Restricted Stock Units ("RSUs") with an aggregate target value of USD $80,000 [2].
The exact number of RSUs will be determined by dividing the target value by the trailing
30-trading-day average closing price ending on the last trading day before the Grant Date,
rounded down to the nearest whole share [3].

Vesting Schedule: Your RSUs will vest over four (4) years from your Vesting Commencement
Date [4] as follows: twenty-five percent (25%) on the first anniversary of your Vesting
Commencement Date ("1-Year Cliff") [5], and 6.25% on each quarterly vest date thereafter,
subject to your continuous employment through each applicable vesting date [6].

Taxes &amp; Trading: Upon each vesting date, the Company will withhold sufficient shares
("sell-to-cover") to satisfy minimum statutory tax withholding obligations. Sales of vested
shares are subject to the Company's Insider Trading Policy and quarterly blackout windows [7].

--- CÁCH KIỂM TOÁN TỪNG ĐIỂM ĐÁNH SỐ ---
[1] Board approval   -&gt; Ngày cấp (Grant Date) thường sau ngày đi làm 2-6 tuần (không phải ngày 1!).
[2] Target value     -&gt; Đây là TỔNG 4 năm (trung bình $20k/năm), KHÔNG phải $80k mỗi năm.
[3] 30-day average   -&gt; Tránh méo giá do 1 ngày biến động; hỏi rõ khoá theo ngày đi làm hay Grant Date.
[4] Vesting Start    -&gt; Kiểm tra ngày bắt đầu tính vest có trùng ngày đi làm hay dời sang mốc quý cố định.
[5] 1-Year Cliff     -&gt; Nghỉ ở Tháng 11 = 0 cổ phiếu. Xác nhận cliff có áp dụng cho vai trò/vùng của bạn không.
[6] Continuous work  -&gt; Không chia lẻ theo ngày. Nghỉ trước ngày vest 5 ngày là mất trọn lô quý đó.
[7] Taxes &amp; Blackout -&gt; Khấu trừ tối thiểu có thể thấp hơn bậc thuế thật; blackout chặn bán quanh báo cáo quý.</code></pre>

<p>Trước khi ký bất kỳ offer nào có cổ phiếu, hãy rà qua <strong>bản đồ 4 chế độ hỏng hóc</strong> dưới đây để phát hiện điểm yếu ẩn sớm nhất:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng vì Cliff &amp; Thời điểm nghỉ</div><div class="lz-nsub">Nghỉ trước Tháng 12 (hoặc sớm vài ngày trước lịch vest quý) xoá sạch toàn bộ cổ phiếu chưa mở khoá. Luôn kiểm đúng ngày vest và điều kiện cliff trước khi ký hay nộp đơn nghỉ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng vì Biến động giá &amp; SPOF tập trung</div><div class="lz-nsub">Tỷ trọng cổ phiếu lớn cộng thêm thói quen ôm cổ phiếu đã vest trói cả lương lẫn tài sản vào cùng một mã. Luôn kiểm tra lương base một mình có trụ nổi kịch bản cổ phiếu giảm 40% không.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng vì Khấu trừ thiếu &amp; Thuế xuyên biên giới</div><div class="lz-nsub">Sell-to-cover mặc định có thể thấp hơn bậc thuế biên thực tế gây nợ thuế cuối năm, còn chuyển nước giữa kỳ vest dễ phát sinh nghĩa vụ khai thuế ở hai quốc gia.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng vì Cổ phiếu giấy &amp; Option chìm nước</div><div class="lz-nsub">Option hay double-trigger RSU của startup chưa lên sàn không trả tiền thuê nhà hôm nay được — và cửa sổ thực hiện 90 ngày sau nghỉ việc có thể ép bạn bỏ tiền túi lớn hoặc mất trắng.</div></div></div>
</div>

<p>Lưu gọn <strong>Phiếu Kiểm Toán Cổ Phiếu Cá Nhân</strong> này vào thư mục chuẩn bị phỏng vấn để điền cho mọi offer bạn nhận được (bạn sẽ ghép trực tiếp vào hồ sơ Chương 9 ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Bài 9.6</a>):</p>

<pre><code class="language-text">=== PHIẾU KIỂM TOÁN CỔ PHIẾU CÁ NHÂN (ĐIỀN TRƯỚC KHI KÝ HOẶC THƯƠNG LƯỢNG) ===
Công ty / Vị trí / Cấp bậc : __________________________________________
1. Loại cổ phiếu           : [ ] RSU niêm yết  [ ] Double-Trigger RSU tư nhân  [ ] Options (ISO/NSO)
2. Gói 4 năm &amp; ngày khoá   : Giá trị: ________ | Cửa sổ tính giá quy đổi số cổ phiếu: ______________
3. Hình dạng lịch vest     : N1 ___% | N2 ___% | N3 ___% | N4 ___% | Có cliff 1 năm? [ ] Có [ ] Không
4. Nhịp mở khoá sau cliff  : [ ] Tháng  [ ] Quý  [ ] Nửa năm | Các ngày cụ thể: ____________________
5. Điều kiện Refresher     : Bắt đầu từ Năm ___ | Gắn đánh giá hiệu suất? [ ] Có [ ] Không
6. Kiểm tra sàn lương base : Chỉ lương base có đủ chi phí sống + tiết kiệm cơ bản? [ ] Có [ ] Không
7. Thuế &amp; giao dịch        : Sell-to-cover mặc định ___% | Có blackout? [ ] Có | Sàn giữ hộ: _______
8. Riêng startup chưa IPO  : Strike price: _____ | FMV/409A gần nhất: _____ | Cửa sổ PTE: ___ ngày</code></pre>
<p><em>Chú thích mục 8:</em> <strong>Định giá 409A (409A valuation)</strong> là bản định giá độc lập giá trị cổ phiếu phổ thông của startup chưa niêm yết tại Mỹ, dùng làm sàn pháp lý để đặt giá thực hiện quyền chọn (thường thấp hơn nhiều so với mức định giá gọi vốn cổ phiếu ưu đãi được truyền thông).</p>

<h3>6. Nếu… thì sao? và góc kẻ xấu / bẫy cổ phiếu</h3>
<p><strong>Nếu giá cổ phiếu công ty rớt 30% trong khoảng thời gian giữa lúc ký offer và ngày đầu tiên đi làm thì sao?</strong> Hãy soi ngay dòng <code>[2]–[3]</code> của điều khoản cổ phiếu! Nếu thư mời ghi <strong>giá trị bằng tiền (dollar-denominated)</strong> (ví dụ <code>$80,000</code> quy đổi ra cổ phiếu theo giá trung bình 30 ngày quanh <em>ngày đi làm / ngày cấp</em>), cổ phiếu rớt 30% trước ngày cấp thực ra lại giúp bạn nhận <strong>nhiều cổ phiếu hơn</strong> (ở giá $70 thay vì $100, bạn khoá được ~1.142 cổ phiếu thay vì 800) — bạn chỉ lỗ nếu giá rớt <em>sau khi</em> số cổ phiếu đã khoá. Ngược lại, nếu thư mời khoá cứng <strong>số cổ phiếu cố định</strong> ngay lúc ký offer thì bạn chịu cú rớt 30% ngay lập tức. Luôn hỏi rõ thời điểm khoá số cổ phiếu.</p>

<p><strong>Nếu tôi muốn chuyển việc đúng 2 tuần trước ngày vest quý tiếp theo thì sao?</strong> Vì RSU hầu như không chia tỷ lệ theo ngày lẻ, nghỉ sớm hai tuần đồng nghĩa tặng lại công ty trọn lô cổ phiếu của quý đó. Trong thực tế, kỹ sư thường xử lý minh bạch theo một trong hai cách: (1) căn ngày báo nghỉ và ngày bắt đầu bên mới ngay <em>sau</em> khi ngày vest kết toán xong (xem quy tắc báo trước và bàn giao đẹp ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>), hoặc (2) trao đổi thẳng thắn với recruiter công ty mới về số cổ phiếu chưa vest mình phải bỏ lại để họ cân nhắc bù một phần bằng thưởng gia nhập sign-on (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>).</p>

<p><strong>Nếu một startup giai đoạn muộn mời "Double-Trigger RSU" hoặc Stock Options có cửa sổ mua 90 ngày sau nghỉ việc (90-day PTE window) thì sao?</strong> Với <strong>Double-Trigger RSU</strong>, dù bạn đã làm đủ 4 năm (đạt điều kiện 1 về thời gian), bạn vẫn chưa có cổ phiếu bán được cho tới khi công ty lên sàn IPO hoặc được mua lại (điều kiện 2 về thanh khoản) — và bạn phải kiểm tra xem phần đã đạt mốc thời gian có được giữ nếu bạn nghỉ trước IPO không. Với <strong>Stock Options</strong> có cửa sổ PTE 90 ngày, nếu nghỉ sau 3 năm, bạn chỉ có đúng 90 ngày để tự móc tiền túi (<code>số quyền chọn × giá thực hiện</code>, cộng thuế phát sinh nếu có) để mua cổ phiếu chưa lên sàn — nếu không sẽ mất trắng toàn bộ. Tuyệt đối đừng so sánh 1:1 cổ phiếu chưa niêm yết với RSU niêm yết.</p>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu &amp; bẫy cổ phiếu — phishing cổng chứng khoán nhân viên và chiêu thổi phồng "cổ phiếu giấy":</strong> Hai rủi ro rất thật nhắm thẳng vào kỹ sư cầm cổ phiếu. <strong>(1) Phishing cổng cổ phiếu nhân viên:</strong> Khi nhân viên bắt đầu có RSU trên các cổng chứng khoán giữ hộ, kẻ xấu gửi email giả mạo thúc giục khẩn cấp ("Action Required: Accept your RSU grant or renew Form W-8BEN within 24 hours to avoid forfeiture") dẫn tới trang đăng nhập giống hệt sàn thật nhằm đánh cắp mật khẩu và mã 2FA, rồi bán cổ phiếu rút tiền. <strong>Cách phòng:</strong> không bao giờ bấm link trong email để đăng nhập cổng cổ phiếu — luôn đi qua cổng đăng nhập một lần (SSO) nội bộ công ty hoặc bookmark tự lưu, đối chiếu mã gói grant trong hệ thống HR nội bộ, và bật xác thực hai lớp (2FA) bằng ứng dụng hoặc khoá cứng. <strong>(2) Chiêu thổi phồng cổ phiếu chưa niêm yết:</strong> Một số lời mời thiếu minh bạch hô to "50.000 stock options!" mà giấu tổng số cổ phiếu pha loãng (50.000 trên 500 triệu chỉ là 0,01%), giấu giá thực hiện (strike price), trích mức định giá gọi vốn đỉnh cũ thay vì giá trị hợp lý hiện tại (FMV / <strong>định giá 409A</strong> — bản định giá độc lập cổ phiếu phổ thông của startup Mỹ dùng làm sàn đặt giá thực hiện quyền chọn), và lờ đi <strong>quyền ưu tiên thanh lý (liquidation preference)</strong> — điều khoản cho phép nhà đầu tư cổ phiếu ưu đãi được hoàn vốn trước khi nhân viên giữ cổ phiếu phổ thông được chia tiền khi bán công ty — lẫn cửa sổ PTE 90 ngày. <strong>Cách phòng:</strong> yêu cầu đủ 5 thông số bằng văn bản (loại cổ phiếu, giá thực hiện, FMV/định giá gần nhất, phần trăm sở hữu pha loãng, và cửa sổ PTE) — và luôn định giá phần lương tiền mặt cơ bản trước.</p></div>

<h3>7. Ở công ty làm thế nào</h3>
<p>Phía sau cánh gà, chương trình cổ phiếu tại các công ty công nghệ niêm yết vận hành theo quy trình quản trị doanh nghiệp chặt chẽ chứ không phải lời hứa miệng của sếp:</p>
<ul>
<li><strong>Nhịp phê duyệt của Hội đồng quản trị / Uỷ ban Đãi ngộ:</strong> Recruiter hay trưởng nhóm không có quyền tự phát hành cổ phiếu tại chỗ. Các gói cổ phiếu cho nhân viên mới được gom theo đợt và trình Hội đồng quản trị (hoặc Uỷ ban Đãi ngộ được uỷ quyền) phê duyệt vào các mốc tháng hoặc quý cố định — đó là lý do ngày cấp chính thức (Grant Date) thường đến sau ngày đầu đi làm vài tuần.</li>
<li><strong>Đánh giá theo cấp bậc và thông lệ chung về cổ phiếu, refresher:</strong> Các trang quy trình tuyển chính thức như <em>How we hire</em> của Google và <em>How we hire</em> của Amazon chỉ nêu ở mức tổng quát quy trình đánh giá phỏng vấn theo tiêu chí, chốt cấp bậc và lập đề xuất offer (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>) — không công bố công thức dải cổ phiếu hay refresher nội bộ. Theo thông lệ chung trong ngành (bạn luôn phải xác nhận điều khoản thật trên thư mời cụ thể và trao đổi với recruiter), đội đãi ngộ thường neo mục tiêu cổ phiếu theo cấp bậc nội bộ được duyệt, tỷ trọng cổ phiếu trong Tổng đãi ngộ thường tăng dần ở các bậc kỹ sư cao hơn so với new grad, và gói refresher hằng năm (nếu có) phụ thuộc vào cấp bậc, đánh giá hiệu suất cuối năm cùng ngân sách công ty.</li>
<li><strong>Cửa sổ giao dịch (trading window), thời gian cấm giao dịch (blackout period) và luật chống giao dịch nội gián:</strong> Kỹ sư trong công ty thường nhìn thấy số liệu nội bộ, xu hướng doanh thu hoặc sản phẩm sắp ra mắt trước công chúng. Để tuân thủ luật chứng khoán (như quy định chống giao dịch nội gián của SEC tại Mỹ), công ty niêm yết áp dụng <strong>blackout period</strong> (thường vài tuần trước mỗi kỳ công bố báo cáo tài chính quý) — trong thời gian này nhân viên bị cấm mua bán cổ phiếu công ty, kể cả khi cổ phiếu vừa vest xong. Nhiều hãng cho phép nhân viên cài sẵn kế hoạch bán tự động định trước trong cửa sổ mở (chẳng hạn kế hoạch Rule 10b5-1 với công ty niêm yết tại Mỹ).</li>
<li><strong>Sàn giữ hộ và chứng từ thuế cuối năm:</strong> Công ty thuê đơn vị quản trị chương trình cổ phiếu chuyên trách để giữ RSU chưa mở khoá, tự động chạy lệnh <code>sell-to-cover</code> nộp thuế khấu trừ đúng ngày vest, chuyển cổ phiếu ròng vào tài khoản chứng khoán của bạn, và phát hành bảng kê thuế cuối năm (ghi rõ thu nhập ngày vest và giá vốn cost basis) để bạn quyết toán đúng.</li>
</ul>

<h3>8. Phỏng vấn viên và recruiter sẽ hỏi</h3>
<p>Câu hỏi về cổ phiếu xuất hiện nhiều nhất trong cuộc gọi báo offer với recruiter, buổi chốt với trưởng nhóm và các vòng trao đổi đãi ngộ cấp cao — dưới đây là cách trả lời chững chạc theo từng bậc:</p>
<ol>
<li><strong>Cấp Intern / OJT — "Kỳ thực tập này trả trợ cấp hằng tháng không có cổ phiếu — bạn có câu hỏi gì về cấu trúc đãi ngộ nếu chuyển lên chính thức không?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Dạ em cảm ơn anh/chị đã nói rõ. Trong kỳ thực tập, ưu tiên số một của em là làm tốt công việc kỹ thuật và học sâu hệ thống của đội. Em cũng rất muốn tìm hiểu thêm sơ bộ cấu trúc offer new grad chính thức có phần RSU không nếu em đạt được return offer ạ."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao mới thực tập bạn đã hỏi cấu trúc new grad?" → Chia sẻ rằng bạn đang xây dựng lộ trình nghề nghiệp nhiều năm và muốn hiểu công ty ghi nhận đóng góp dài hạn ra sao.</li>
  <li><em>Lỗi hay gặp:</em> Đòi hỏi RSU cho kỳ thực tập OJT 3–6 tháng, trong khi mặt bằng chung chương trình intern trả trợ cấp tiền mặt kèm hỗ trợ nhà ở/đi lại.</li>
  </ul>
</li>
<li><strong>Cấp New Grad / 0–1 năm — "Bạn có câu hỏi nào về phần cổ phiếu RSU trong offer vừa gửi không?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Có ạ, cảm ơn bạn! Bạn có thể xác nhận giúp mình lịch vest 4 năm cụ thể, có mốc cliff 1 năm không, cách quy đổi giá trị gói sang số cổ phiếu quanh ngày nhận việc, và chương trình refresher hằng năm có bắt đầu sau Năm 1 không?"</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Bạn đang so sánh phần này với lương tiền mặt của một offer khác à?" → Trả lời trung thực rằng bạn muốn lập bảng dòng tiền Năm 1–4 và độ nhạy giá cổ phiếu rõ ràng trước khi ra quyết định.</li>
  <li><em>Lỗi hay gặp:</em> Nói "Không có câu hỏi gì, tổng số đẹp lắm rồi!" mà không kiểm tra xem Năm 1 có cliff hay lịch dồn cuối hay không.</li>
  </ul>
</li>
<li><strong>Cấp 1–2 năm (Sản phẩm VN → Trung tâm khu vực) — "Lương cơ bản bên mình thấp hơn offer kia một chút, nhưng gói RSU 4 năm lớn hơn — bạn đánh giá đánh đổi này thế nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Mình nhìn hai thứ song song: thứ nhất, riêng lương cơ bản có đủ trang trải chi phí sống và mức tiết kiệm nền tại thành phố đó kể cả khi cổ phiếu giảm 30–40% không; thứ hai, lịch vest và tính thanh khoản của cổ phiếu. Nếu lương cơ bản đạt sàn an toàn đó, mình rất sẵn lòng đồng hành dài hạn qua RSU niêm yết."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Bạn coi trọng tiền mặt hay cổ phiếu hơn bao nhiêu phần trăm?" → Nêu rõ tiêu chí dựa trên chi phí cố định thật và tầm nhìn 2–4 năm thay vì trả lời khẩu hiệu chung chung.</li>
  <li><em>Lỗi hay gặp:</em> Hoặc gạt phăng cổ phiếu vì sợ mà không hiểu cơ chế, hoặc nhận lương cơ bản dưới mức sống chỉ vì bị con số RSU 4 năm làm hoa mắt.</li>
  </ul>
</li>
<li><strong>Cấp 3+ năm (Big Tech toàn cầu) — "Bạn có nhắc tới việc bỏ lại RSU chưa vest ở công ty cũ — điều đó ảnh hưởng thế nào tới kỳ vọng của bạn?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Mình có một đợt vest quý ngay tháng tới mà nếu sang sớm hơn mình sẽ mất trọn lô đó. Mình có thể chia sẻ lịch vest và số cổ phiếu chính xác nếu đội đãi ngộ cần — chọn ngày bắt đầu ngay sau đợt vest đó, hoặc bù một phần bằng sign-on Năm 1 sẽ giúp bước chuyển tiếp rất gọn."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu đội compensation cần xem bảng sao kê lịch vest hiện tại bạn có gửi được không?" → Có; giữ 100% con số trung thực, kiểm chứng được tạo uy tín ngay lập tức (tuyệt đối không phóng đại hay bịa số — xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>).</li>
  <li><em>Lỗi hay gặp:</em> Đoán đại hoặc thổi phồng số RSU chưa vest khi nói chuyện với recruiter rồi bị lúng túng khi cần xác nhận ngày vest cụ thể.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-9-2-co-phieu/01-rsu-vesting-cliff-simulator.mjs</code> và xác nhận dòng <code>Unit tests: OK 6/6</code>. Sau đó thêm mốc Tháng <code>15</code> và Tháng <code>18</code> vào mảng <code>CHECKPOINTS</code> để nhìn tận mắt nhịp mở khoá hằng quý của <code>EVEN-CLIFF</code> sau khi vượt qua cửa ải Tháng 12.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-9-2-co-phieu/02-refresher-stack-and-stock-risk.py</code> (hoặc <code>python3</code> có <code>numpy</code> trên máy bạn) và xác nhận <code>Unit tests: OK 6/6</code>. Bên dưới khối <code>Unit tests</code> (không sửa đè các hằng số mặc định đang bị <code>assert</code>), thêm lời gọi <code>build_refresher_stack(annual_refresher=0.0)</code> và <code>build_refresher_stack(annual_refresher=10_000.0)</code> cùng <code>simulate_tc_volatility(sigma=0.20)</code> so với <code>simulate_tc_volatility(sigma=0.50)</code> rồi in kết quả để thấy refresher xoá vực Năm 5 ra sao và độ biến động giãn rộng biên độ <code>P90 − P10</code> của Offer Y tới mức nào.</li>
<li>Chạy <code>node chay/pvbt-9-2-co-phieu/03-rsu-tax-event-and-sell-to-cover.mjs</code> và xác nhận <code>Unit tests: OK 6/6</code>. Bên dưới khối <code>Unit tests</code> (giữ nguyên <code>BASE_PARAMS</code> để các dòng <code>assert</code> vẫn chạy xanh), thêm lời gọi mới <code>console.log(simulateVestAndSale({ ...BASE_PARAMS, marginalIncomeRate: 0.22, salePrice: 70 }))</code> — rồi so với <code>marginalIncomeRate: 0.32, salePrice: 70</code> — để quan sát việc khớp tỷ lệ khấu trừ đóng hố nợ thuế cuối năm ra sao trong khi cú giảm <code>-30%</code> vẫn đánh vào tiền mặt thực giữ.</li>
<li>Chép <strong>Phiếu Kiểm Toán Cổ Phiếu Cá Nhân</strong> ở Mục 5 vào thư mục hồ sơ phỏng vấn của bạn, điền thử cho một offer big tech niêm yết giả định và một offer startup chưa niêm yết giả định, kèm 3 câu hỏi ngắn cần hỏi recruiter cho mỗi bên (chuẩn bị sẵn dữ liệu cho <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Bài 9.6</a>).</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba chương trình chạy xanh <code>Unit tests: OK 6/6</code> trên máy bạn, bạn ghi lại được con số trước/sau khi đổi tham số mô phỏng, và lưu hoàn chỉnh một Phiếu Kiểm Toán Cổ Phiếu Cá Nhân vào thư mục Chương 9.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">RSU — Restricted Stock Unit (đơn vị cổ phiếu hạn chế)</span><span class="v">Cam kết của công ty sẽ trao cổ phiếu thật vào các mốc tương lai miễn bạn còn làm việc; không cần bỏ tiền túi mua.</span></div>
<div class="kv"><span class="k">1-Year Cliff (cửa ải / mốc khoá năm đầu)</span><span class="v">Khoảng chờ ban đầu (phổ biến 12 tháng) trong đó 0% cổ phiếu được mở khoá cho tới đúng ngày mốc, khi lô đầu tiên mở ra một lần.</span></div>
<div class="kv"><span class="k">Annual Refresher (cấp thêm cổ phiếu hằng năm)</span><span class="v">Gói RSU nhiều năm mới được trao trong kỳ đánh giá hằng năm để gối đầu lên gói cũ và ngăn sụt thu nhập.</span></div>
<div class="kv"><span class="k">Year-5 Cliff (vực thẳm Năm 5)</span><span class="v">Cú tụt phần thu nhập cổ phiếu ở Năm 5 khi gói 4 năm ban đầu hết hạn — rất nặng nếu không có hoặc ít refresher.</span></div>
<div class="kv"><span class="k">Fair Market Value — FMV &amp; Cost Basis (giá thị trường &amp; giá vốn)</span><span class="v">Giá cổ phiếu ngay ngày mở khoá: vừa là căn cứ tính thuế thu nhập lúc vest, vừa là giá vốn để tính lãi/lỗ vốn lúc bán sau này.</span></div>
<div class="kv"><span class="k">Sell-to-Cover (bán tự động đóng thuế)</span><span class="v">Cơ chế sàn giữ hộ tự bán một phần cổ phiếu vừa mở khoá để nộp thuế khấu trừ tại nguồn mà không đòi tiền mặt từ bạn.</span></div>
<div class="kv"><span class="k">Concentration Risk (rủi ro tập trung)</span><span class="v">Rủi ro khi cả tiền lương hằng tháng lẫn phần lớn tài sản tích luỹ của bạn đều phụ thuộc vào giá cổ phiếu cùng một công ty.</span></div>
<div class="kv"><span class="k">Trading Window / Blackout Period (cửa sổ giao dịch / kỳ cấm giao dịch)</span><span class="v">Khoảng thời gian nhân viên được phép mua bán cổ phiếu công ty hợp pháp (cửa sổ mở) so với giai đoạn bị cấm quanh báo cáo quý (blackout).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gói RSU đổi giá trị tiền mục tiêu thành số cổ phiếu khoá cứng (<code>N = floor(G / P<sub>0</sub>)</code>); giá trị thực nhận mỗi quý lên xuống theo giá sàn hôm mở khoá (<code>V<sub>t</sub> = N × w<sub>t</sub> × P<sub>t</sub></code>).</li>
<li>Luôn soi kỹ lịch vest: có cliff 1 năm thì nghỉ ở Tháng 11 nhận đúng <code>$0</code>, và RSU gần như không chia lẻ theo ngày trong quý — thời điểm nghỉ việc ảnh hưởng trực tiếp tới tiền.</li>
<li>Theo dõi chồng tầng refresher qua 6 năm: Năm 4 thường là đỉnh tạm thời, còn trạng thái ổn định Năm 5–6 bằng đúng kích thước một gói refresher 4 năm (hoặc rơi về <code>$0</code> nếu không có refresher).</li>
<li>Hai offer có cùng con số Tổng đãi ngộ ngoài bìa có thể mang rủi ro giảm giá rất khác nhau: hãy chắc chắn riêng lương cơ bản đủ gánh chi phí sống ở kịch bản cổ phiếu giảm <code>-40%</code>, và đừng biến cổ phiếu công ty thành Single Point of Failure.</li>
<li>RSU chịu hai mốc thuế tách biệt — thuế thu nhập tại ngày vest (thường xử lý bằng sell-to-cover, coi chừng hố khấu trừ thiếu!) và thuế lãi/lỗ vốn khi bán — luôn tra cứu trên cổng cơ quan thuế chính phủ (<code>irs.gov</code>, <code>iras.gov.sg</code>, <code>gdt.gov.vn</code>, <code>nta.go.jp</code>).</li>
<li>Bước tiếp theo: dùng đúng bảng kiểm toán cổ phiếu này để thương lượng lịch sự bằng tiếng Anh khi có nhiều offer ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>, và tra cứu trang chính phủ về chuyển ra nước ngoài ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Tổng quan chính thức của Amazon từ nộp hồ sơ, đánh giá vòng phỏng vấn cho tới khâu đề xuất offer.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức của Google giải thích đánh giá chuẩn hoá, hội đồng tuyển dụng, ghép đội và khâu đưa offer.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Hướng dẫn chính thức về quy trình phỏng vấn, phản hồi và trao đổi offer của Microsoft.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Tài liệu mã nguồn mở về phỏng vấn kỹ sư phần mềm, gồm phần hướng dẫn đọc offer và khái niệm đãi ngộ.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Negotiating with competing offers, politely and in English|||9.3 — Thương lượng khi có nhiều offer, lịch sự và bằng tiếng Anh",
      slug: "pvbt-9-3-thuong-luong",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách thương lượng offer công ty khu vực và big tech lịch sự bằng tiếng Anh: khi nào nên thương lượng, đồng bộ lịch nhiều vòng phỏng vấn, phép toán kỳ vọng bằng NumPy, 5 mẫu email thực chiến có công cụ kiểm giọng tự động, và vì sao tuyệt đối không nói dối về offer khác.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Offers, compensation and moving abroad</span>
<h2>Negotiation is not a fight with your recruiter — it is a polite, evidence-backed calibration</h2>
<p class="lead">Once you can unpack a four-year total compensation bundle (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Lesson 9.1</a>) and read RSU vesting schedules (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>), the next hurdle is the conversation many Vietnamese engineers dread most: <strong>asking for better terms in English without sounding greedy, awkward, or dishonest</strong>. At regional hubs (Shopee, Grab) and global big-tech companies (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta), respectful negotiation is a normal final step of hiring — not an insult. By the end of this lesson, you will know exactly when you have real leverage, how to synchronize interview timelines so competing offers land in the same window, how to prove mathematically in NumPy why lying about fake offers destroys your expected value, and how to send five clean English emails checked by an automated tone linter.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. When to negotiate — and which levers actually move</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 — Reading and negotiating an offer</a> (and practiced in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-5-lab-email-offer">9.5 — Lab: writing four emails and choosing between two offers</a>): the basics of polite asking in Vietnamese for local OJT/fresher roles, why internship allowances rarely move, and checking gross/net or contract basics. For general work-email structure and assertive phrasing, see <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Technical English at Work 4.1</a> and <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-2-desc">Level Up Yourself 4.2 (DESC script)</a>. We do <strong>not</strong> repeat those foundations here; this lesson focuses strictly on <strong>regional and big-tech negotiation with competing offers, multi-lever compensation adjustments, timeline synchronization, English scripts, and anti-bluff discipline</strong>.</p></div>

<p><strong>Everyday analogy:</strong> negotiating a big-tech offer is <strong>not</strong> haggling loudly at a street market where one side loses every dollar the other side wins. It is like <strong>asking a building contractor to revise a project quote by calmly showing a real written estimate from a peer contractor</strong>. Your recruiter is not paying you out of their own wallet; after the company spent weeks of senior engineers&#39; time interviewing you, the recruiter actually <em>wants</em> you to sign. To unlock extra budget from the compensation committee, however, your recruiter needs <strong>calm, written, verifiable evidence</strong> — not anger, vague complaints, or threats.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lever 4 · Hardest</span><span class="lz-v"><strong>Level Re-Evaluation (e.g., New Grad → Mid / SDE II):</strong> rarely changes unless interview feedback was borderline or you hold a clearly leveled competing offer at a peer company (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Lever 3 · Tight Band</span><span class="lz-v"><strong>Base Salary (Monthly Guaranteed Cash):</strong> anchored strictly to an internal pay band for your level and city. Moves a little inside the band, rarely jumps above the ceiling.</span></div>
<div class="lz-layer"><span class="lz-k">Lever 2 · High Flex</span><span class="lz-v"><strong>Initial Equity Grant (4-Year RSU):</strong> often the strongest long-term lever at public big-tech companies when you bring a real competing offer, because equity aligns you with multi-year retention (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Lever 1 · Fastest</span><span class="lz-v"><strong>Sign-On Bonus &amp; Non-Cash Terms:</strong> one-time Year-1/Year-2 cash (to offset lost year-end bonus or Year-1 gap), deadline extensions, start dates, and relocation gross-up confirmation (where the company covers the extra income tax triggered by your relocation stipend so you receive the full intended amount) — usually easiest to approve without breaking the recurring base band.</span></div>
</div>

<p>Not every offer carries the same room to move. Match your strategy to your actual position on the career ladder:</p>

<table>
<thead>
<tr><th>Your Situation</th><th>Real Negotiation Room</th><th>Best Levers to Focus On</th><th>What NOT to Do</th></tr>
</thead>
<tbody>
<tr><td><strong>OJT / Summer Intern</strong> (Outsourcing firm or big-tech intern)</td><td>Very low on pay (intern cohorts usually use fixed standardized stipends).</td><td>Team/project scope, mentor quality, OJT calendar alignment, housing/relocation clarity.</td><td>Do not burn goodwill arguing over a fixed intern stipend when learning scope is the real prize.</td></tr>
<tr><td><strong>New Grad / Mid — Single Offer Only</strong></td><td>Low to moderate (depends on interview scores and band midpoint).</td><td>One polite exploratory ask on sign-on bonus (anchored to relocation/transition costs) or modest RSU adjustment, plus start date.</td><td>Do not invent a fake competing offer or sound apologetic ("sorry to bother you").</td></tr>
<tr><td><strong>Offer A Ready + Still in Final Loop at B</strong></td><td><strong>Pending</strong> — your leverage has not materialized yet.</td><td>Ask A politely for a 5–7 business day deadline extension AND ask B to expedite their debrief/offer.</td><td>Do not counter Company A blindly before you know whether Company B will make an offer.</td></tr>
<tr><td><strong>Multiple Written Competing Offers</strong> (peer or higher tier)</td><td><strong>Highest</strong> — gives your recruiter hard evidence for the compensation committee.</td><td>Compare 4-year Annualized TC apples-to-apples, then ask to bridge the gap via sign-on + RSU (plus base check within band).</td><td>Do not issue ultimatums, do not play companies off each other for 5 endless rounds, and never exaggerate numbers.</td></tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Official-source discipline:</strong> Companies like Google, Amazon, Microsoft, Shopee, and Grab describe their hiring and offer stages on their official career portals, but <strong>none</strong> of them publish internal salary bands, exact sign-on caps, or official negotiation scripts. Every salary, sign-on, RSU, and probability number in this lesson is <strong>100% HYPOTHETICAL</strong> — created purely so you can practice the math and wording. Public sites such as <code>levels.fyi</code> are <strong>user-reported, non-official aggregators</strong>; treat them only as rough directional context, never as guaranteed company rules.</p></div>

<h4>Run it yourself (Demo 1): Apples-to-apples competing-offer leverage evaluator</h4>
<p>Before you write a single email, never eyeball "base vs. base" or "Year 1 vs. Year 1". Run <code>node chay/pvbt-9-3-thuong-luong/01-competing-offer-leverage-evaluator.mjs</code> on your machine to compare four hypothetical scenarios across your career ladder — from a regional competing offer down to an OJT internship — and see exactly which levers the numbers support:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-competing-offer-leverage-evaluator.mjs</span>
<span class="tok-comment">// Compares a target offer against a real competing offer (or no competing offer)</span>
<span class="tok-comment">// on an apples-to-apples 4-year Annualized TC &amp; Year-1 cash basis (excluding RSU),</span>
<span class="tok-comment">// classifies negotiation leverage, and computes non-overlapping counter-proposal levers.</span>
<span class="tok-comment">// NOTE: ALL NUMBERS ARE 100% HYPOTHETICAL FOR LEARNING ONLY — NOT REAL COMPANY PAY.</span>

import assert from 'node:assert/strict';

function annualizeOffer(offer, roleTrack) {
  if (roleTrack === 'INTERN') {
    const internshipMonths = offer.internshipMonths ?? 4;
    const termTotal = offer.baseMonthly * internshipMonths;
    return {
      id: offer.id,
      company: offer.company,
      currency: offer.currency,
      isIntern: true,
      monthlyStipend: offer.baseMonthly,
      internshipMonths,
      termTotal,
      baseAnnual: null,
      targetBonus: null,
      year1Cash: null,
      year1TC: null,
      year2TC: null,
      avg4YrTC: null,
      recurringY2: null,
      totalRsu4Yr: 0,
      signOnY1: 0,
    };
  }

  const baseAnnual = offer.baseMonthly * offer.guaranteedMonths;
  const targetBonus = offer.baseMonthly * offer.targetBonusMonths;
  const rsuByYear = offer.vestSchedule.map((pct) =&gt; offer.totalRsu4Yr * pct);
  const signOnByYear = offer.signOnByYear;
  const signOnY1 = signOnByYear[0] ?? 0;
  const year1Cash = baseAnnual + targetBonus + signOnY1;

  const yearTotals = [0, 1, 2, 3].map((i) =&gt; {
    return baseAnnual + targetBonus + (signOnByYear[i] ?? 0) + (rsuByYear[i] ?? 0);
  });

  const avg4YrTC = yearTotals.reduce((a, b) =&gt; a + b, 0) / 4;
  const recurringY2 = baseAnnual + targetBonus + (rsuByYear[1] ?? 0);

  return {
    id: offer.id,
    company: offer.company,
    currency: offer.currency,
    isIntern: false,
    baseAnnual,
    targetBonus,
    year1Cash,
    year1TC: yearTotals[0],
    year2TC: yearTotals[1],
    avg4YrTC,
    recurringY2,
    totalRsu4Yr: offer.totalRsu4Yr,
    signOnY1,
  };
}

function evaluateNegotiation(scenario) {
  const target = annualizeOffer(scenario.targetOffer, scenario.roleTrack);
  const competing = scenario.competingOffer
    ? annualizeOffer(scenario.competingOffer, scenario.roleTrack)
    : null;

  let leverageTier = 'SINGLE_OFFER_DATA_ONLY';
  let recommendedLevers = [];
  let suggestedAskNote = '';
  let gapAvg4Yr = 0;
  let gap4YrTotal = 0;
  let gapY1Cash = 0;
  let signOnBridge = 0;
  let rsuRemainder4Yr = 0;

  if (scenario.roleTrack === 'INTERN') {
    leverageTier = 'INTERN_LOW_FLEX';
    recommendedLevers = [
      'Start date / OJT calendar alignment',
      'Team matching preference',
      'Relocation/housing clarification',
    ];
    suggestedAskNote =
      'Intern allowances are usually standardized; focus on team scope, mentor, and OJT dates.';
  } else if (competing) {
    gapAvg4Yr = competing.avg4YrTC - target.avg4YrTC;
    gap4YrTotal = gapAvg4Yr * 4;
    <span class="tok-comment">// Cash-only Year-1 gap (base + target bonus + Year-1 sign-on, excluding RSU)</span>
    gapY1Cash = competing.year1Cash - target.year1Cash;

    if (gapAvg4Yr &gt; 0) {
      leverageTier = 'STRONG_COMPETING_HIGHER';
      const totalGapRounded = Math.max(0, Math.round(gap4YrTotal / 1000) * 1000);
      signOnBridge = Math.min(totalGapRounded, Math.max(0, Math.round(gapY1Cash / 1000) * 1000));
      rsuRemainder4Yr = Math.max(0, totalGapRounded - signOnBridge);

      if (signOnBridge &gt; 0) {
        recommendedLevers = [
          'Option A (split, non-overlapping): Sign-on +' + signOnBridge.toLocaleString('en-US') +
            ' ' + target.currency + ' (Year 1) + 4-yr RSU +' + rsuRemainder4Yr.toLocaleString('en-US') +
            ' ' + target.currency + ' (total +' + totalGapRounded.toLocaleString('en-US') + ' ' + target.currency + '/4 yrs)',
          'Option B (equity-only alternative): 4-yr RSU top-up +' + totalGapRounded.toLocaleString('en-US') +
            ' ' + target.currency + ' over 4 yrs',
          'Secondary: Base salary check within approved level band',
        ];
      } else {
        recommendedLevers = [
          'Primary: 4-yr RSU top-up +' + totalGapRounded.toLocaleString('en-US') +
            ' ' + target.currency + ' over 4 yrs (Year-1 cash already matches/beats competing)',
          'Secondary: Base salary check within approved level band',
        ];
      }
      suggestedAskNote =
        'Target is lower by ' + Math.round(gapAvg4Yr).toLocaleString('en-US') + ' ' + target.currency +
        '/yr (' + Math.round(gap4YrTotal).toLocaleString('en-US') + ' ' + target.currency +
        ' over 4 yrs). Share real written competing numbers politely and close the gap without double-counting.';
    } else {
      leverageTier = 'COMPETING_COMPARABLE_OR_LOWER';
      recommendedLevers = [
        'Sign-on bonus to offset lost year-end bonus or moving costs',
        'Modest RSU top-up (5-10% of initial grant)',
        'Start date &amp; relocation gross-up confirmation',
      ];
      suggestedAskNote =
        'Target already matches or beats competing avg TC; do NOT invent a gap. Highlight team fit and ask gently about sign-on/RSU flexibility.';
    }
  } else if (scenario.inFinalLoopsElsewhere) {
    leverageTier = 'PARALLEL_FINAL_LOOPS';
    recommendedLevers = [
      'Polite 5-business-day deadline extension',
      'Expedite final loop at Company B before countering Company A',
    ];
    suggestedAskNote =
      'Do not counter blind yet; synchronize timelines so a second real offer can land first.';
  } else {
    leverageTier = 'SINGLE_OFFER_DATA_ONLY';
    recommendedLevers = [
      'One polite exploratory ask on sign-on bonus or RSU (anchored to lost bonus/relocation)',
      'Start date, hybrid flexibility, and team scope alignment',
    ];
    suggestedAskNote =
      'Without a competing offer, keep the ask modest, collaborative, and grounded in real transition costs.';
  }

  return {
    name: scenario.name,
    roleTrack: scenario.roleTrack,
    leverageTier,
    target,
    competing,
    gapAvg4Yr,
    gap4YrTotal,
    gapY1Cash,
    signOnBridge,
    rsuRemainder4Yr,
    recommendedLevers,
    suggestedAskNote,
  };
}

function runUnitTests() {
  <span class="tok-comment">// Fixed fixture tests (6 assertions) — decoupled from SCENARIOS below so you can edit SCENARIOS freely</span>
  const c1 = evaluateNegotiation({
    name: 'Fixture Competing',
    roleTrack: 'NEW_GRAD',
    inFinalLoopsElsewhere: false,
    targetOffer: {
      id: 'T1', company: 'A', currency: 'SGD', baseMonthly: 6000,
      guaranteedMonths: 12, targetBonusMonths: 2, signOnByYear: [5000, 0, 0, 0],
      totalRsu4Yr: 40000, vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
    competingOffer: {
      id: 'C1', company: 'B', currency: 'SGD', baseMonthly: 6500,
      guaranteedMonths: 12, targetBonusMonths: 2, signOnByYear: [10000, 0, 0, 0],
      totalRsu4Yr: 60000, vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
  });
  const c4 = evaluateNegotiation({
    name: 'Fixture Intern',
    roleTrack: 'INTERN',
    inFinalLoopsElsewhere: false,
    targetOffer: { id: 'I1', company: 'E', currency: 'VND', baseMonthly: 6000000, internshipMonths: 4 },
    competingOffer: null,
  });

  assert.equal(c1.leverageTier, 'STRONG_COMPETING_HIGHER');
  assert.equal(c1.target.avg4YrTC, 95250);
  assert.equal(c1.competing.avg4YrTC, 108500);
  assert.equal(c1.gapY1Cash, 12000);
  assert.equal(c1.signOnBridge + c1.rsuRemainder4Yr, 53000);
  assert.equal(
    c4.leverageTier === 'INTERN_LOW_FLEX' &amp;&amp; c4.target.termTotal === 24000000 &amp;&amp; c4.target.avg4YrTC === null,
    true
  );
}

runUnitTests();

<span class="tok-comment">// --- Editable scenarios (add or modify cases here without breaking unit tests) ---</span>
const SCENARIOS = [
  {
    name: 'Case 1: Regional Hub Offer A vs Higher Competing Offer B (SGD, Hypothetical)',
    roleTrack: 'NEW_GRAD',
    inFinalLoopsElsewhere: false,
    targetOffer: {
      id: 'TARGET-A',
      company: 'Preferred Company A',
      currency: 'SGD',
      baseMonthly: 6000,
      guaranteedMonths: 12,
      targetBonusMonths: 2,
      signOnByYear: [5000, 0, 0, 0],
      totalRsu4Yr: 40000,
      vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
    competingOffer: {
      id: 'COMP-B',
      company: 'Competing Company B',
      currency: 'SGD',
      baseMonthly: 6500,
      guaranteedMonths: 12,
      targetBonusMonths: 2,
      signOnByYear: [10000, 0, 0, 0],
      totalRsu4Yr: 60000,
      vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
  },
  {
    name: 'Case 2: Target Offer Ready, Still in Final Loop at Company B (USD, Hypothetical)',
    roleTrack: 'MID_SDE',
    inFinalLoopsElsewhere: true,
    targetOffer: {
      id: 'TARGET-C',
      company: 'Global Tech C',
      currency: 'USD',
      baseMonthly: 10000,
      guaranteedMonths: 12,
      targetBonusMonths: 1.5,
      signOnByYear: [15000, 0, 0, 0],
      totalRsu4Yr: 100000,
      vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
    competingOffer: null,
  },
  {
    name: 'Case 3: Single Offer Only — No Competing Offers (SGD, Hypothetical)',
    roleTrack: 'NEW_GRAD',
    inFinalLoopsElsewhere: false,
    targetOffer: {
      id: 'TARGET-D',
      company: 'Regional Product D',
      currency: 'SGD',
      baseMonthly: 5800,
      guaranteedMonths: 12,
      targetBonusMonths: 2,
      signOnByYear: [0, 0, 0, 0],
      totalRsu4Yr: 24000,
      vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
    competingOffer: null,
  },
  {
    name: 'Case 4: OJT / Summer Internship Offer (VND, Hypothetical)',
    roleTrack: 'INTERN',
    inFinalLoopsElsewhere: false,
    targetOffer: {
      id: 'INTERN-E',
      company: 'Large Tech Intern Program E',
      currency: 'VND',
      baseMonthly: 6000000,
      internshipMonths: 4,
    },
    competingOffer: null,
  },
];

const results = SCENARIOS.map(evaluateNegotiation);

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL NUMBERS] COMPETING OFFER LEVERAGE EVALUATOR ===');
console.log('Note: All salaries/RSUs are illustrative placeholders for learning only.');
console.log('');

for (const r of results) {
  const c = r.target.currency;
  console.log('[' + r.leverageTier + '] ' + r.name);
  if (r.roleTrack === 'INTERN') {
    console.log(
      '  Target (' + r.target.id + '): Monthly Stipend=' +
      Math.round(r.target.monthlyStipend).toLocaleString('en-US') + ' ' + c +
      '/mo | Term Total (' + r.target.internshipMonths + ' months)=' +
      Math.round(r.target.termTotal).toLocaleString('en-US') + ' ' + c +
      ' (fixed-term OJT; no Y2 / 4-yr TC)'
    );
  } else {
    console.log(
      '  Target (' + r.target.id + '): Y1 Cash=' + Math.round(r.target.year1Cash).toLocaleString('en-US') + ' ' + c +
      ' | Y1 TC=' + Math.round(r.target.year1TC).toLocaleString('en-US') + ' ' + c +
      ' | Y2 TC=' + Math.round(r.target.year2TC).toLocaleString('en-US') + ' ' + c +
      ' | 4-Yr Avg TC=' + Math.round(r.target.avg4YrTC).toLocaleString('en-US') + ' ' + c + '/yr'
    );
  }
  if (r.competing) {
    console.log(
      '  Competing (' + r.competing.id + '): Y1 Cash=' + Math.round(r.competing.year1Cash).toLocaleString('en-US') + ' ' + c +
      ' | Y1 TC=' + Math.round(r.competing.year1TC).toLocaleString('en-US') + ' ' + c +
      ' | Y2 TC=' + Math.round(r.competing.year2TC).toLocaleString('en-US') + ' ' + c +
      ' | 4-Yr Avg TC=' + Math.round(r.competing.avg4YrTC).toLocaleString('en-US') + ' ' + c + '/yr'
    );
    console.log(
      '  Delta (Competing - Target): Avg TC=' + Math.round(r.gapAvg4Yr).toLocaleString('en-US') + ' ' + c +
      '/yr (4-Yr Total=' + Math.round(r.gap4YrTotal).toLocaleString('en-US') + ' ' + c +
      ') | Year-1 Cash=' + Math.round(r.gapY1Cash).toLocaleString('en-US') + ' ' + c
    );
  }
  console.log('  Action: ' + r.suggestedAskNote);
  for (const lever of r.recommendedLevers) {
    console.log('    * ' + lever);
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL NUMBERS] COMPETING OFFER LEVERAGE EVALUATOR ===
Note: All salaries/RSUs are illustrative placeholders for learning only.

[STRONG_COMPETING_HIGHER] Case 1: Regional Hub Offer A vs Higher Competing Offer B (SGD, Hypothetical)
  Target (TARGET-A): Y1 Cash=89,000 SGD | Y1 TC=99,000 SGD | Y2 TC=94,000 SGD | 4-Yr Avg TC=95,250 SGD/yr
  Competing (COMP-B): Y1 Cash=101,000 SGD | Y1 TC=116,000 SGD | Y2 TC=106,000 SGD | 4-Yr Avg TC=108,500 SGD/yr
  Delta (Competing - Target): Avg TC=13,250 SGD/yr (4-Yr Total=53,000 SGD) | Year-1 Cash=12,000 SGD
  Action: Target is lower by 13,250 SGD/yr (53,000 SGD over 4 yrs). Share real written competing numbers politely and close the gap without double-counting.
    * Option A (split, non-overlapping): Sign-on +12,000 SGD (Year 1) + 4-yr RSU +41,000 SGD (total +53,000 SGD/4 yrs)
    * Option B (equity-only alternative): 4-yr RSU top-up +53,000 SGD over 4 yrs
    * Secondary: Base salary check within approved level band

[PARALLEL_FINAL_LOOPS] Case 2: Target Offer Ready, Still in Final Loop at Company B (USD, Hypothetical)
  Target (TARGET-C): Y1 Cash=150,000 USD | Y1 TC=175,000 USD | Y2 TC=160,000 USD | 4-Yr Avg TC=163,750 USD/yr
  Action: Do not counter blind yet; synchronize timelines so a second real offer can land first.
    * Polite 5-business-day deadline extension
    * Expedite final loop at Company B before countering Company A

[SINGLE_OFFER_DATA_ONLY] Case 3: Single Offer Only — No Competing Offers (SGD, Hypothetical)
  Target (TARGET-D): Y1 Cash=81,200 SGD | Y1 TC=87,200 SGD | Y2 TC=87,200 SGD | 4-Yr Avg TC=87,200 SGD/yr
  Action: Without a competing offer, keep the ask modest, collaborative, and grounded in real transition costs.
    * One polite exploratory ask on sign-on bonus or RSU (anchored to lost bonus/relocation)
    * Start date, hybrid flexibility, and team scope alignment

[INTERN_LOW_FLEX] Case 4: OJT / Summer Internship Offer (VND, Hypothetical)
  Target (INTERN-E): Monthly Stipend=6,000,000 VND/mo | Term Total (4 months)=24,000,000 VND (fixed-term OJT; no Y2 / 4-yr TC)
  Action: Intern allowances are usually standardized; focus on team scope, mentor, and OJT dates.
    * Start date / OJT calendar alignment
    * Team matching preference
    * Relocation/housing clarification</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — negotiating before you actually hold a written offer, or negotiating on the phone before comparing 4-year totals.</strong> If a recruiter asks for your salary expectation in Week 1, you have zero leverage because the team has not yet decided to hire you. Wait until you pass the loop and receive concrete numbers in writing — only <em>then</em> does the company have strong incentive to work with you on sign-on and RSU.</p></div>

<h3>2. Synchronizing interview timelines and the math of honesty vs. bluffing</h3>
<p><strong>Everyday analogy:</strong> competing offers only create real leverage when they arrive in the same 1–2 week window, just like <strong>two connecting trains arriving at the same transfer platform</strong>. If Company A hands you an offer with a 5-business-day deadline while Company B still has three weeks of interviews left, you cannot use Company B as leverage unless you actively synchronize both schedules.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Signal Parallel Loops Early</span><span class="lz-d">During the final round, tell both recruiters calmly that you are interviewing with another company — no need to name them yet.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Sync the Deadlines</span><span class="lz-d">When Offer A lands, ask A politely for a short written extension and notify B immediately to accelerate their debrief and offer.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Audit Both Offers</span><span class="lz-d">Run your 4-year TC unpacker (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">9.1</a>) and RSU risk check (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">9.2</a>) so you know the true dollar gap.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Send One Clean Counter</span><span class="lz-d">Email your preferred company with enthusiasm, real competing numbers, and a concrete sign-on/RSU ask that makes you ready to sign.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Sign &amp; Close Gracefully</span><span class="lz-d">Get the revised offer in writing, sign it, and send a warm thank-you decline to the other company so the door stays open years later.</span></div>
</div>

<h4>The Expected Value math behind polite honesty vs. bluffing (intuition → hand math → NumPy)</h4>
<p>Many first-time candidates swing between two bad extremes: either being too scared to ask at all ("what if they cancel my offer just for asking?") or thinking "maybe I should bluff a fake higher offer to scare them into paying more". Simple probability math — <strong>Expected Value (EV)</strong> — resolves both fears immediately.</p>

<p><strong>Intuition in plain words:</strong> expected value is the <em>average payoff</em> you get if you repeat a strategy many times: multiply each possible outcome by how likely it is, then add them up. Suppose a polite request has a tiny chance of going wrong, whereas fabricating a fake competing offer triggers a serious chance of failing verification and losing the offer (costing you delay, a weaker fallback job, and reputation — let us model that rescind loss as <code>-$25,000</code> in a hypothetical scenario):</p>

<p><strong>Formula (HTML notation):</strong> <code>E[Δ] = P(raise) × Gain + P(flat) × 0 − P(rescind) × Loss</code></p>
<ul>
<li><code>E[Δ]</code>: expected net change in Year-1/annualized value compared to accepting immediately.</li>
<li><code>P(raise)</code>, <code>P(flat)</code>, <code>P(rescind)</code>: probabilities of the three mutually exclusive outcomes (they sum to <code>1.0</code>).</li>
<li><code>Gain</code>: extra compensation unlocked if the company improves the offer; <code>Loss</code>: total economic cost if the offer is rescinded.</li>
</ul>

<p><strong>Hand calculation with small numbers (illustrative assumptions):</strong></p>
<ol>
<li><strong>Polite counter with a REAL competing offer (<code>S2_POLITE</code>):</strong> assume <code>P(raise) = 0.65</code> for <code>+$10,000</code>, <code>P(flat) = 0.34</code> for <code>$0</code>, and <code>P(rescind) = 0.01</code> for <code>-$25,000</code>.<br>
<code>E[Δ] = (0.65 × 10,000) + (0.34 × 0) − (0.01 × 25,000) = 6,500 − 250 = +$6,250</code>.</li>
<li><strong>Polite exploratory ask with a single offer (<code>S3_SINGLE</code>):</strong> assume <code>P(raise) = 0.30</code> for <code>+$5,000</code> and <code>P(rescind) = 0.01</code> for <code>-$25,000</code>.<br>
<code>E[Δ] = (0.30 × 5,000) − (0.01 × 25,000) = 1,500 − 250 = +$1,250</code>.</li>
<li><strong>Fabricating a FAKE competing offer (<code>S4_BLUFF</code>):</strong> assume <code>P(raise) = 0.40</code> for <code>+$10,000</code>, but verification checks or "calling your bluff" push <code>P(rescind) = 0.30</code> for <code>-$25,000</code>.<br>
<code>E[Δ] = (0.40 × 10,000) − (0.30 × 25,000) = 4,000 − 7,500 = -$3,500</code> — <strong>strictly worse than not negotiating at all!</strong></li>
</ol>

<h4>Run it yourself (Demo 2): Expected value verification in NumPy + timeline sync calculator</h4>
<p>Run <code>.venv/bin/python chay/pvbt-9-3-thuong-luong/02-timeline-sync-and-ev-simulator.py</code> (or <code>python3</code> with <code>numpy</code> installed). Watch NumPy verify our hand math across 2,000 seeded trials and check whether Offer A&#39;s 5-business-day deadline can sync with Company B&#39;s remaining 9 business days:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-timeline-sync-and-ev-simulator.py</span>
<span class="tok-comment"># Verifies Expected Value (EV) math of polite negotiation vs. bluffing a fake offer</span>
<span class="tok-comment"># using NumPy (seeded for exact reproducibility), plus checks timeline synchronization</span>
<span class="tok-comment"># between an active offer deadline and a second company's remaining interview stages.</span>
<span class="tok-comment"># NOTE: ALL PROBABILITIES AND DOLLAR VALUES ARE ILLUSTRATIVE ASSUMPTIONS FOR LEARNING.</span>

import time
import numpy as np

np.set_printoptions(precision=2, suppress=True)


def exact_ev(p_raise, gain_if_raise, p_rescind, loss_if_rescind):
    <span class="tok-comment"># E[Delta] = P(raise) * Gain - P(rescind) * Loss</span>
    p_flat = 1.0 - p_raise - p_rescind
    assert p_flat &gt;= -1e-9, "Probabilities must sum to &lt;= 1.0"
    return p_raise * gain_if_raise - p_rescind * loss_if_rescind


def check_timeline_sync(offer_a_days_left, comp_b_stages):
    total_b_days = sum(days for _, days in comp_b_stages)
    gap_days = total_b_days - offer_a_days_left
    if gap_days &lt;= 0:
        status = "ALIGNED (B can finish before A expires)"
        extension_needed = 0
    elif gap_days &lt;= 7:
        status = "SYNCABLE (Ask A for polite extension + expedite B)"
        extension_needed = gap_days + 2
    else:
        status = "TOO_WIDE (Expedite B hard; prepare fallback decision on A)"
        extension_needed = gap_days + 2
    return total_b_days, gap_days, extension_needed, status


def ascii_bar(value, scale=500.0):
    blocks = int(round(abs(value) / scale))
    if blocks == 0:
        return "0 (baseline)"
    ch = "#" if value &gt; 0 else "-"
    sign = "+" if value &gt; 0 else "-"
    return sign + (ch * blocks)


def run_unit_tests():
    <span class="tok-comment"># Fixed fixture tests (6 assertions) — decoupled from main() parameters below</span>
    loss = 25000.0
    ev_accept = exact_ev(0.00, 0.0, 0.00, loss)
    ev_polite = exact_ev(0.65, 10000.0, 0.01, loss)
    ev_single = exact_ev(0.30, 5000.0, 0.01, loss)
    ev_bluff = exact_ev(0.40, 10000.0, 0.30, loss)
    total_b, gap, ext_days, _ = check_timeline_sync(
        5,
        [("Call", 2), ("Debrief", 4), ("Approval", 3)],
    )
    assert abs(ev_accept - 0.0) &lt; 1e-6
    assert abs(ev_polite - 6250.0) &lt; 1e-6
    assert abs(ev_single - 1250.0) &lt; 1e-6
    assert abs(ev_bluff - (-3500.0)) &lt; 1e-6
    assert ev_polite &gt; ev_single &gt; ev_accept &gt; ev_bluff
    assert total_b == 9 and gap == 4 and ext_days == 6


def main():
    t0 = time.perf_counter()
    run_unit_tests()

    <span class="tok-comment"># --- Editable parameters (safe to experiment with without breaking unit tests) ---</span>
    loss_if_rescind = 25000.0
    offer_a_days_left = 5

    strategies = [
        ("S1_ACCEPT", "Accept immediately (never ask)", 0.00, 0.0, 0.00),
        ("S2_POLITE", "Polite counter with REAL competing offer", 0.65, 10000.0, 0.01),
        ("S3_SINGLE", "Polite exploratory ask (single offer, no lie)", 0.30, 5000.0, 0.01),
        ("S4_BLUFF", "Fabricate FAKE competing offer (bluffing)", 0.40, 10000.0, 0.30),
    ]

    exact_evs = {}
    for code, _, pr, gain, presc in strategies:
        exact_evs[code] = exact_ev(pr, gain, presc, loss_if_rescind)

    rng = np.random.default_rng(42)
    n_trials = 2000
    sim_means = {}
    sim_rescinds = {}
    for code, _, pr, gain, presc in strategies:
        u = rng.random(n_trials)
        outcomes = np.where(
            u &lt; pr,
            gain,
            np.where(u &lt; pr + presc, -loss_if_rescind, 0.0),
        )
        sim_means[code] = float(np.mean(outcomes))
        sim_rescinds[code] = int(np.sum(outcomes &lt; 0))

    comp_b_stages = [
        ("Final hiring-manager call", 2),
        ("Hiring committee / debrief", 4),
        ("Comp team approval &amp; written letter", 3),
    ]
    total_b, gap, ext_days, sync_status = check_timeline_sync(offer_a_days_left, comp_b_stages)

    elapsed_ms = (time.perf_counter() - t0) * 1000.0

    print("Unit tests: OK 6/6")
    print("=== [ILLUSTRATIVE MODEL] NEGOTIATION EXPECTED VALUE (EXACT + NUMPY N=2000) ===")
    print("Assumed rescind penalty (delay + fallback gap): -$25,000 | Seed: 42")
    print("")
    for code, label, pr, gain, presc in strategies:
        ev = exact_evs[code]
        sm = sim_means[code]
        rc = sim_rescinds[code]
        bar = ascii_bar(ev, scale=500.0)
        print(f"[{code:9s}] {label}")
        print(
            f"  P(raise)={pr:.2f} (+&#36;{gain:,.0f}) | P(rescind)={presc:.2f} (-&#36;{loss_if_rescind:,.0f})"
        )
        print(
            f"  Exact EV: &#36;{ev:+,.0f} | Sim Mean (N=2000): &#36;{sm:+,.0f} | Rescinds: {rc}/2000 | {bar}"
        )
    print("")
    print("=== TIMELINE SYNCHRONIZATION CHECK (BUSINESS DAYS) ===")
    print(f"Offer A deadline: {offer_a_days_left} business days remaining")
    for stage_name, d in comp_b_stages:
        print(f"  Company B stage: {stage_name:36s} -&gt; {d} business days")
    print(f"Total Company B remaining: {total_b} business days | Gap vs A: +{gap} days")
    print(f"Status: {sync_status}")
    print(f"Suggested ask: Request +{ext_days} business days from A (or shorten B by 3-4 days).")
    print(f"Runtime (single run, macOS arm64 Python 3.14 + NumPy): {elapsed_ms:.2f} ms")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6
=== [ILLUSTRATIVE MODEL] NEGOTIATION EXPECTED VALUE (EXACT + NUMPY N=2000) ===
Assumed rescind penalty (delay + fallback gap): -$25,000 | Seed: 42

[S1_ACCEPT] Accept immediately (never ask)
  P(raise)=0.00 (+$0) | P(rescind)=0.00 (-$25,000)
  Exact EV: $+0 | Sim Mean (N=2000): $+0 | Rescinds: 0/2000 | 0 (baseline)
[S2_POLITE] Polite counter with REAL competing offer
  P(raise)=0.65 (+$10,000) | P(rescind)=0.01 (-$25,000)
  Exact EV: $+6,250 | Sim Mean (N=2000): $+6,355 | Rescinds: 20/2000 | +############
[S3_SINGLE] Polite exploratory ask (single offer, no lie)
  P(raise)=0.30 (+$5,000) | P(rescind)=0.01 (-$25,000)
  Exact EV: $+1,250 | Sim Mean (N=2000): $+1,245 | Rescinds: 27/2000 | +##
[S4_BLUFF ] Fabricate FAKE competing offer (bluffing)
  P(raise)=0.40 (+$10,000) | P(rescind)=0.30 (-$25,000)
  Exact EV: $-3,500 | Sim Mean (N=2000): $-3,415 | Rescinds: 596/2000 | --------

=== TIMELINE SYNCHRONIZATION CHECK (BUSINESS DAYS) ===
Offer A deadline: 5 business days remaining
  Company B stage: Final hiring-manager call            -&gt; 2 business days
  Company B stage: Hiring committee / debrief           -&gt; 4 business days
  Company B stage: Comp team approval &amp; written letter  -&gt; 3 business days
Total Company B remaining: 9 business days | Gap vs A: +4 days
Status: SYNCABLE (Ask A for polite extension + expedite B)
Suggested ask: Request +6 business days from A (or shorten B by 3-4 days).
Runtime (single run, macOS arm64 Python 3.14 + NumPy): 14.28 ms</div>

<p><em>Measurement note:</em> timing (<code>14.28 ms</code>) is from a single run on the authoring machine (macOS arm64, Python 3.14.6 + NumPy 2.5.2) — your machine will differ. Notice the takeaway: even under conservative illustrative assumptions, <code>S2_POLITE</code> delivers <code>+$6,250</code> expected gain, while <code>S4_BLUFF</code> flips deeply negative (<code>-$3,500</code>, with <code>596/2000</code> rescinded offers in the seeded run).</p>

<div class="note-ct"><strong>Sample systems parallel from notes.example:</strong> On 23/01/2026 and 11–12/03/2026, <code>notes.example</code> hit race conditions because parallel deploy and desktop-release runs were not synchronized — causing 500 errors and 11 version bumps in 4.5 hours (some bumped versions were never published, and one version was built twice onto the same release) until Minh moved to a single explicit sequence with clear state checks. Coordinating two hiring pipelines follows the exact same engineering rule: track every stage and deadline explicitly, synchronize checkpoints early, and never let two pipelines collide blindly.</div>

<h3>3. Five English email templates and "buy-24-hours" phone phrases</h3>
<p>If English is not your first language, <strong>write your negotiation points in email rather than improvising live on the phone</strong>. Email gives you three massive advantages: (1) you can verify every number and currency without freezing under stress (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Lesson 8.2</a>), (2) you keep a clean written record, and (3) your recruiter can forward your exact reasoning straight to the compensation committee. Every template below follows four simple rules: <strong>express genuine excitement first → state facts calmly → make one concrete, collaborative ask → close warmly</strong>.</p>

<h4>Templates 1 &amp; 2: Synchronizing deadlines (extend Offer A + expedite Company B)</h4>
<pre><code class="language-text">=== TEMPLATE 1: POLITE DEADLINE EXTENSION (TO COMPANY A) ===
Subject: Thank you &amp; quick question on decision timeline — [Role Name] ([Your Name])

Hi [Recruiter A Name],

Thank you again for the offer for the [Role Name] position on the [Team Name] team.
I really enjoyed speaking with [Hiring Manager Name] about [specific project/problem],
and your team is a top choice for me.

Because I want to make a thoughtful, long-term commitment, I am wrapping up one
final-stage interview process next week. Would it be possible to extend the offer
decision deadline from [Current Date] to [Requested Date — usually +5 to 7 business days]?
That will give me enough time to review the full package carefully and give you a
confident answer.

Thank you so much for your flexibility and support.

Best regards,
[Your Name]

=== TEMPLATE 2: EXPEDITING COMPANY B WHEN OFFER A IS IN HAND ===
Subject: Timeline update — [Role Name] interview process ([Your Name])

Hi [Recruiter B Name],

I hope you are doing well. I wanted to share a quick, transparent update on my timeline:
I recently received a written offer from another company with a response deadline of
[Date].

I remain very excited about the [Role Name] opportunity and the [Team Name] team at
[Company B], and I would love to complete our process before making a final decision.
Would it be possible to schedule our remaining [final round / debrief] by [Target Date]?
I am happy to make my calendar very flexible this week to help.

Thank you for your help,
[Your Name]</code></pre>

<h4>Templates 3 &amp; 4: Counter-proposing with a real competing offer vs. negotiating a single offer</h4>
<pre><code class="language-text">=== TEMPLATE 3: POLITE COUNTER WITH A REAL COMPETING OFFER ===
Subject: Follow-up on [Role Name] offer — [Your Name]

Hi [Recruiter Name],

Thank you again for the offer to join the [Team Name] team as a [Role Name].
After reviewing the scope and meeting the team, [Company A] is my first choice —
especially the chance to work on [specific system, e.g., backend reliability / AI platform].

To be completely transparent, I have also received a competing written offer that
places total compensation higher: [e.g., base X, sign-on Y, and 4-year RSU Z — ONLY real numbers].
Because I strongly prefer your team, I want to find a way to make this work so I can
sign with confidence right away.

Would there be flexibility to adjust the Year-1 sign-on bonus by [Amount 1] (e.g., +12,000 SGD)
and the 4-year RSU grant by [Amount 2] (e.g., +41,000 SGD) to bring the package closer to
[Specific Target Number]? If we can get close to that mark, I would be thrilled to accept immediately.

I am happy to jump on a quick call at your convenience to walk through the details.

Best regards,
[Your Name]

=== TEMPLATE 4: POLITE EXPLORATORY ASK WITH A SINGLE OFFER (NO BLUFFING) ===
Subject: Excited about the [Role Name] offer — quick question ([Your Name])

Hi [Recruiter Name],

Thank you so much for sharing the written offer for the [Role Name] role.
I am genuinely excited about joining [Team Name] and contributing to [specific domain].

I have reviewed the package carefully, including the relocation and transition costs
of moving from [Current City] (and forfeiting my upcoming [e.g., year-end bonus], if true).
Is there any flexibility to add or adjust a one-time sign-on bonus of [Modest Amount]
(or slightly increase the initial RSU grant) to help bridge the Year-1 transition?

Either way, I really appreciate all your time and support through the process, and I
look forward to discussing next steps.

Best regards,
[Your Name]</code></pre>

<div class="callout warn"><p><strong>Tip on Template 3 — avoid giving a wide salary range:</strong> Do not write a range such as <code>$150,000–$165,000</code>. In practice, recruiters and compensation committees almost always anchor immediately to the <strong>bottom</strong> of your range (<code>$150,000</code>) because you just signaled you would accept it. Use <strong>one specific target number</strong> or the <strong>exact real breakdown from your competing offer</strong> instead (for example, asking for <code>+12,000 SGD</code> Year-1 sign-on and <code>+41,000 SGD</code> in 4-year RSUs to match Offer B without double-counting).</p></div>

<h4>Template 5: Accepting warmly &amp; declining gracefully + Phone phrases ("Buy-24-Hours" &amp; deflecting early anchoring)</h4>
<pre><code class="language-text">=== TEMPLATE 5A: ACCEPTING AFTER REVISED OFFER ===
Subject: Accepting the [Role Name] offer — [Your Name]

Hi [Recruiter Name],

Thank you so much for working with the team on the updated package. I have reviewed
the revised written offer and am thrilled to accept! I have signed and returned the
document via the portal, and I look forward to starting on [Start Date] and getting
started on the onboarding / background check steps.

Warm regards,
[Your Name]

=== TEMPLATE 5B: DECLINING THE OTHER OFFER GRACEFULLY ===
Subject: Update on [Role Name] offer — [Your Name]

Hi [Recruiter B Name],

Thank you so much for your time, guidance, and the generous offer for the [Role Name]
role at [Company B]. I truly appreciated how thoughtfully [Hiring Manager Name] and the
team walked me through your engineering challenges.

After careful consideration, I have decided to move forward with another opportunity
that aligns more closely with my immediate focus. This was a difficult decision, and
I hope we can stay in touch in the future. Wishing you and the team continued success.

Kind regards,
[Your Name]

=== SAFE PHONE PHRASES WHEN A RECRUITER CALLS UNEXPECTEDLY (POST-OFFER) ===
1. Buy 24 hours calmly (never negotiate live if stressed):
   "Thank you so much for sharing this great news! I am really excited about the team.
    Could you send the breakdown over email so I can review all the numbers carefully
    and get back to you by tomorrow?"
2. If pressed for a number on the spot:
   "I want to look at base, bonus, equity, and relocation together rather than throw out
    a rough number on the phone. Let me review the written summary tonight and email you
    my thoughts tomorrow morning."
3. If the recruiter says "If we hit X, will you sign?":
   "Yes — if we can reach [Exact X] in writing, I am ready to sign and withdraw from
    my other processes right away." (Say this ONLY if you truly mean it!)

=== SAFE PHONE PHRASES FOR EARLY SCREENING (DEFLECTING PREMATURE ANCHORING) ===
4. If HR asks "What are your salary expectations?" in Week 1 (before interviews finish):
   "I am still learning about the team's scope and expectations for this role, so I would
    prefer to focus on mutual fit first before discussing specific numbers. Could you share
    the approved compensation range for this level and location?"
5. If HR asks "What is your current salary / OJT internship stipend?" early on:
   "My current student/OJT stipend reflects an academic internship rather than a full-time
    engineering role, so I would rather align on the market band for this position once we
    complete the interview loop. What is the typical range budgeted for this role?"</code></pre>

<h4>Run it yourself (Demo 3): Automated Negotiation Email Linter &amp; Tone Auditor</h4>
<p>Before you send any real negotiation email in English, run it through an objective checklist just like linting code in CI. Run <code>node chay/pvbt-9-3-thuong-luong/03-negotiation-email-linter.mjs</code> to inspect four drafts — an aggressive bluffing draft, a model competing-offer email, an overly apologetic vague draft, and a graceful decline:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-negotiation-email-linter.mjs</span>
<span class="tok-comment">// Lints English negotiation emails before you hit Send:</span>
<span class="tok-comment">// checks for enthusiasm/appreciation, concrete ask or clear decision, absence of</span>
<span class="tok-comment">// ultimatums or bluffing red flags, collaborative tone, and concise closing.</span>

import assert from 'node:assert/strict';

const RULES = [
  {
    id: 'HAS_APPRECIATION',
    severity: 'REQUIRED',
    weight: 15,
    test: (text) =&gt; /&#92;b(thank you|excited|appreciate|grateful|thrilled)&#92;b/i.test(text),
    failMsg: 'Missing appreciation/enthusiasm opener (recruiter must feel you genuinely want to join).',
  },
  {
    id: 'NO_ULTIMATUM',
    severity: 'CRITICAL',
    weight: 25,
    test: (text) =&gt; !/&#92;b(or else|final warning|take it or leave it|must match|otherwise i will reject|demand)&#92;b/i.test(text),
    failMsg: 'Contains ultimatum or aggressive demand wording — damages goodwill immediately.',
  },
  {
    id: 'NO_BLUFF_RISK',
    severity: 'CRITICAL',
    weight: 25,
    test: (text) =&gt; !/&#92;b(secret offer|cannot reveal anything|verbal rumor|much higher everywhere|double this)&#92;b/i.test(text),
    failMsg: 'Contains vague/bluffing red-flag phrasing that triggers recruiter skepticism.',
  },
  {
    id: 'CONCRETE_LEVER_OR_DECISION',
    severity: 'REQUIRED',
    weight: 20,
    test: (text) =&gt; /&#92;b(sign-on|rsu|equity|base|relocation|deadline|extension|decided to move forward with another|accept)&#92;b/i.test(text),
    failMsg: 'Too vague: name the concrete lever (sign-on, RSU, base, deadline extension) or state your decision clearly.',
  },
  {
    id: 'COLLABORATIVE_NOT_APOLOGETIC',
    severity: 'REQUIRED',
    weight: 15,
    test: (text) =&gt;
      /&#92;b(would there be flexibility|would it be possible|is there any flexibility|is there room|thank you(?: so much)? for your flexibility|work together|happy to discuss|move forward|stay in touch|look forward to)&#92;b/i.test(text) &amp;&amp;
      !/&#92;b(sorry to bother|apologize for asking|maybe anything could)&#92;b/i.test(text),
    failMsg: 'Either lacks collaborative framing or sounds overly apologetic ("sorry to bother").',
  },
];

function lintEmail(draft) {
  let score = 0;
  const issues = [];
  let hasCriticalFail = false;

  for (const rule of RULES) {
    if (rule.test(draft.body)) {
      score += rule.weight;
    } else {
      issues.push('[' + rule.severity + '] ' + rule.id + ': ' + rule.failMsg);
      if (rule.severity === 'CRITICAL') hasCriticalFail = true;
    }
  }

  const wordCount = draft.body.trim().split(/&#92;s+/).length;
  if (wordCount &gt; 240) {
    issues.push('[WARN] TOO_LONG: ' + wordCount + ' words (&gt;240). Keep recruiter emails concise and scannable.');
  }

  const verdict = !hasCriticalFail &amp;&amp; score &gt;= 85 ? 'READY_TO_SEND' : 'REVISE_BEFORE_SENDING';
  return { id: draft.id, label: draft.label, wordCount, score, verdict, issues };
}

function runUnitTests() {
  <span class="tok-comment">// Fixed fixture tests (7 assertions) — decoupled from DRAFTS below so you can add drafts freely</span>
  const aggressive = lintEmail({
    id: 'F1',
    label: 'Aggressive',
    body: 'Your offer is too low. I have a secret offer much higher everywhere. You must match it or else I will reject.',
  });
  const competing = lintEmail({
    id: 'F2',
    label: 'Competing',
    body: 'Thank you for the offer. I am excited to join. Would there be flexibility on sign-on or RSU? Happy to discuss.',
  });
  const vague = lintEmail({
    id: 'F3',
    label: 'Vague',
    body: 'Thank you. Sorry to bother you, maybe anything could be improved.',
  });
  const decline = lintEmail({
    id: 'F4',
    label: 'Decline',
    body: 'Thank you for the offer. I have decided to move forward with another opportunity and hope we can stay in touch.',
  });
  const template1 = lintEmail({
    id: 'F5',
    label: 'Template 1',
    body: 'Thank you for the offer. Would it be possible to extend the deadline? Thank you for your flexibility.',
  });
  const template4 = lintEmail({
    id: 'F6',
    label: 'Template 4',
    body: 'Thank you for the offer. Is there any flexibility on sign-on? I look forward to discussing next steps.',
  });

  assert.equal(aggressive.verdict, 'REVISE_BEFORE_SENDING');
  assert.equal(aggressive.score, 0);
  assert.equal(competing.verdict, 'READY_TO_SEND');
  assert.equal(competing.score, 100);
  assert.equal(vague.verdict, 'REVISE_BEFORE_SENDING');
  assert.equal(decline.verdict, 'READY_TO_SEND');
  assert.equal(template1.score === 100 &amp;&amp; template4.score === 100, true);
}

runUnitTests();

<span class="tok-comment">// --- Editable drafts (add your own email draft here without breaking unit tests) ---</span>
const DRAFTS = [
  {
    id: 'DRAFT-1',
    label: 'Aggressive &amp; bluffing draft (DO NOT SEND)',
    body: 'Hi Recruiter, Your offer is too low. I have a secret offer that is much higher everywhere and you must match it or else I will reject immediately. Otherwise I will reject by tomorrow. Give me double this.',
  },
  {
    id: 'DRAFT-2',
    label: 'Polite competing-offer counter email (TARGET STANDARD)',
    body: 'Hi Maya, Thank you again for the offer for the Backend Engineer role on the Core Platform team. I am genuinely excited about the team and the reliability problems you are solving. As I shared earlier, I have also received a competing written offer with a higher total package (base 78,000 SGD, 10,000 SGD sign-on, and 60,000 SGD RSU over 4 years). Your team remains my top choice, and I would love to move forward if we can bridge the gap. Would there be flexibility to adjust the sign-on bonus (+12,000 SGD) and initial RSU grant (+41,000 SGD over 4 years) to match that package? I am happy to discuss on a quick call. Best regards, Minh',
  },
  {
    id: 'DRAFT-3',
    label: 'Too vague &amp; overly apologetic draft (weak signal)',
    body: 'Hi Alex, Thank you so much for the offer. I am very grateful and sorry to bother you. I was just wondering if maybe anything could be improved a little bit if possible. Best regards, Minh',
  },
  {
    id: 'DRAFT-4',
    label: 'Graceful decline email after accepting another offer',
    body: 'Hi Daniel, Thank you so much for your time, support, and the generous offer for the Software Engineer role. I truly appreciate how thoughtfully the team walked me through the architecture. After careful consideration, I have decided to move forward with another opportunity that aligns more closely with my current focus. I hope we can stay in touch in the future, and I wish you and the team all the best. Kind regards, Minh',
  },
];

const reports = DRAFTS.map(lintEmail);

console.log('Unit tests: OK 7/7');
console.log('=== NEGOTIATION EMAIL LINTER &amp; TONE AUDITOR ===');
console.log('');

for (const r of reports) {
  console.log('[' + r.id + '] ' + r.label);
  console.log('  Words: ' + r.wordCount + ' | Score: ' + r.score + '/100 | Verdict: ' + r.verdict);
  if (r.issues.length === 0) {
    console.log('  Issues: NONE (clean, polite, collaborative, zero bluff risk)');
  } else {
    for (const iss of r.issues) {
      console.log('  - ' + iss);
    }
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 7/7
=== NEGOTIATION EMAIL LINTER &amp; TONE AUDITOR ===

[DRAFT-1] Aggressive &amp; bluffing draft (DO NOT SEND)
  Words: 38 | Score: 0/100 | Verdict: REVISE_BEFORE_SENDING
  - [REQUIRED] HAS_APPRECIATION: Missing appreciation/enthusiasm opener (recruiter must feel you genuinely want to join).
  - [CRITICAL] NO_ULTIMATUM: Contains ultimatum or aggressive demand wording — damages goodwill immediately.
  - [CRITICAL] NO_BLUFF_RISK: Contains vague/bluffing red-flag phrasing that triggers recruiter skepticism.
  - [REQUIRED] CONCRETE_LEVER_OR_DECISION: Too vague: name the concrete lever (sign-on, RSU, base, deadline extension) or state your decision clearly.
  - [REQUIRED] COLLABORATIVE_NOT_APOLOGETIC: Either lacks collaborative framing or sounds overly apologetic ("sorry to bother").

[DRAFT-2] Polite competing-offer counter email (TARGET STANDARD)
  Words: 117 | Score: 100/100 | Verdict: READY_TO_SEND
  Issues: NONE (clean, polite, collaborative, zero bluff risk)

[DRAFT-3] Too vague &amp; overly apologetic draft (weak signal)
  Words: 36 | Score: 65/100 | Verdict: REVISE_BEFORE_SENDING
  - [REQUIRED] CONCRETE_LEVER_OR_DECISION: Too vague: name the concrete lever (sign-on, RSU, base, deadline extension) or state your decision clearly.
  - [REQUIRED] COLLABORATIVE_NOT_APOLOGETIC: Either lacks collaborative framing or sounds overly apologetic ("sorry to bother").

[DRAFT-4] Graceful decline email after accepting another offer
  Words: 74 | Score: 100/100 | Verdict: READY_TO_SEND
  Issues: NONE (clean, polite, collaborative, zero bluff risk)</div>

<h3>4. Never lie about competing offers — how bluffs get caught and what it costs</h3>
<p>There is one iron rule in negotiation that overrides every tactic: <strong>never fabricate an offer you do not have, and never inflate numbers on a real offer</strong>. Beyond basic integrity, lying about offers is also a terrible engineering bet — you already saw in Demo 2 how a 30% verification/rescind risk flips expected value from <code>+$6,250</code> to <code>-$3,500</code>. Here are the five concrete ways bluffs collapse in real regional and big-tech recruiting:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Written proof request from the compensation committee</div><div class="lz-nsub">When a recruiter requests an exception near the top of band, the compensation team often asks for concrete breakdown details — or in some companies, a redacted written summary of the competing offer. A fabricated number collapses instantly.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Structure mismatch recruiters spot in five seconds</div><div class="lz-nsub">Experienced recruiters know peer companies&#39; typical compensation shapes (vesting cadence, bonus style, new-grad vs. mid bands). Claiming an impossible base or made-up vesting schedule immediately destroys credibility.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Small regional recruiting networks</div><div class="lz-nsub">In regional hubs like Singapore or Ho Chi Minh City, recruiters and engineering managers frequently move between the exact same peer companies. Being caught lying follows your name across multiple cycles.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">"Calling your bluff"</div><div class="lz-nsub">If you invent a wildly high fake offer, Company A may calmly reply: "Congratulations — we cannot come close to that number, so you should take Company B." Now you are trapped with no real Offer B and have to walk back in humiliation.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Trust &amp; hiring-bar veto</div><div class="lz-nsub">Big-tech cultures emphasize trust and integrity (for example, Amazon&#39;s <em>Earn Trust</em> principle). Losing trust at the offer stage can lead to an immediate rescind — even after you passed every technical round.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — stretching the truth about your interview stage.</strong> Never call an initial recruiter screen "an offer in progress", and never call a friend&#39;s salary rumor "my competing package". Use exact, honest status labels: <em>"in final-round interviews"</em> (still interviewing), <em>"received a verbal offer pending written details"</em> (passed loop, waiting on letter), or <em>"holding a written offer"</em> (signed PDF/portal summary in your inbox). Precision builds instant trust.</p></div>

<h3>5. What if…? and bad-actor / pressure traps at the negotiation table</h3>
<p><strong>What if Company A replies "Thank you for asking, but this is our best and final offer"?</strong> Do not panic or feel ashamed — polite negotiation works <em>precisely</em> because "no" is a completely safe, normal outcome. Take 24 hours to compare Company A&#39;s real 4-year package and growth trajectory against your alternatives. If it still beats your floor, reply warmly: <em>"Thank you for checking with the team — I appreciate your transparency. I am still very excited about the role and would love to move forward and sign."</em> Nobody holds a polite, well-reasoned question against you.</p>

<p><strong>What if Recruiter A asks you to forward the PDF of Offer B to prove your numbers?</strong> First, check whether Offer B includes a confidentiality clause prohibiting sharing the full letter. You do <strong>not</strong> need to break confidentiality to prove honesty: you can reply politely, <em>"To respect the other company&#39;s confidentiality agreement, I cannot forward the full letter, but I am happy to share the exact compensation breakdown (base, target bonus, sign-on, and 4-year RSU grant) in writing — or share a redacted snippet showing only the numbers if your compensation team strictly requires it."</em></p>

<p><strong>What if you already signed Offer A, and two weeks later your dream Offer B arrives ("reneging")?</strong> Pause and weigh the full cost. Legally, contract and notice terms depend on local labor law and the specific clause you signed (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>). Professionally, backing out after signing almost certainly burns your bridge with Company A and that hiring manager for years. That is <strong>exactly</strong> why Section 2 emphasized synchronizing timelines and asking for a short deadline extension <em>before</em> signing — spend five minutes sending Templates 1 and 2 so you never trap yourself into reneging.</p>

<div class="callout danger"><p><strong>🕵️ Bad-actor &amp; high-pressure traps — "exploding offers", forced early anchoring, and shady fee-charging middlemen:</strong> Watch out for three pressure tactics that prey on anxious juniors: (1) <strong>Exploding offers</strong> — a company gives you an artificially short 24–48 hour deadline ("sign by tomorrow 5 PM or the offer disappears") specifically to prevent you from finishing final rounds elsewhere. Counter calmly: ask in writing for a reasonable 3–5 business day extension so you can review the contract thoroughly; a respectful engineering organization rarely punishes a thoughtful request. (2) <strong>Premature anchoring</strong> — being pressured on Call 1 to name your current Vietnamese internship stipend so the offer gets anchored artificially low. Redirect politely to the role&#39;s local level band. (3) <strong>Unethical third-party "negotiation agents" or fake recruiters</strong> who charge upfront fees, promise "guaranteed 40% raises", or urge you to fabricate fake offer PDFs. Forging an offer letter is outright fraud and can trigger immediate termination or permanent blacklisting. Always verify recruiter domains against official portals (<code>amazon.jobs</code>, <code>careers.google.com</code>, <code>jobs.careers.microsoft.com</code>, <code>careers.shopee.sg</code>, <code>grab.careers</code>) and never share confidential documents or pay upfront fees.</p></div>

<h3>6. How companies actually handle negotiation behind the scenes</h3>
<p>Understanding the internal workflow removes 90% of the fear around hitting Send:</p>
<ul>
<li><strong>Your recruiter is a partner, not an adversary:</strong> By the time an offer is approved (following structured evaluation and hiring committee review as described on official hiring pages such as Google&#39;s <em>How we hire</em> and Amazon&#39;s <em>How we hire</em>), the company has already invested dozens of engineering hours in you. Your recruiter wants to close you smoothly within approved guidelines.</li>
<li><strong>The compensation committee runs on written artifacts:</strong> Exact internal approval rules differ by company and year (and are not published publicly), but generally a recruiter submits a short business case combining your interview feedback strength, your approved level (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>), any verified competing offers, and a clear signal that hitting the revised package will close the hire.</li>
<li><strong>Keep it to 1–2 crisp rounds:</strong> Put all your questions and counter-points in <strong>one</strong> well-organized email rather than coming back four separate times ("oh, and one more thing…"). Endless back-and-forth fatigues the hiring manager and signals indecision.</li>
<li><strong>Nothing is final until the revised written letter arrives:</strong> Verbal adjustments on a phone call are great news, but always wait for the updated PDF or portal offer letter before signing and declining other companies — then transition cleanly into background checks, references, and leaving your current job well (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>).</li>
</ul>

<h3>7. What interviewers and recruiters will ask</h3>
<p>Negotiation conversations happen primarily with recruiters and hiring managers, scaling with your career stage:</p>
<ol>
<li><strong>Intern / OJT level — "Are you interviewing anywhere else, and is our internship stipend acceptable for you?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "Yes, I am completing one other OJT interview this week so I can choose the best engineering learning fit. I appreciate the clear stipend — could you also share which team/project I would join and confirm the dates match university&#39;s OJT calendar?"</li>
  <li><em>Follow-up "why" question:</em> "What matters most to you in choosing between two internships?" → Emphasize real production code review, DevOps/backend or AI engineering scope, and mentor feedback over small stipend differences.</li>
  <li><em>Common mistake:</em> Trying to aggressively negotiate a fixed cohort stipend as if it were a senior full-time offer, or hiding an active OJT deadline until the last hour.</li>
  </ul>
</li>
<li><strong>New Grad / 0–1 yr — "Do you have any competing offers, and what would it take for you to sign with us?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "I am genuinely excited about your team — it is my top choice. I do hold one competing written offer at [real breakdown]. If we could bridge part of that gap through a higher Year-1 sign-on bonus or initial RSU grant, I would be ready to sign right away."</li>
  <li><em>Follow-up "why" question:</em> "Why do you prefer our team if the other offer is higher?" → Give concrete technical reasons from your interviews (architecture, mentorship, product scale) so your preference sounds real, not scripted.</li>
  <li><em>Common mistake:</em> Saying "I just want more money" without tying the ask to a specific lever or confirming commitment if they meet your target.</li>
  </ul>
</li>
<li><strong>1–2 yrs (VN Product → Regional Hub like Shopee/Grab) — "Our base salary is already near the top of this level band. Would you still consider us?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "I completely understand base bands have clear ceilings. Since base is fixed, would there be flexibility on a one-time sign-on bonus to offset my relocation transition costs and forfeited year-end bonus, or on the initial equity grant?"</li>
  <li><em>Follow-up "why" question:</em> "If we add a sign-on bonus, are you comfortable with the 12-month clawback?" → Check whether clawback is pro-rated and gross/net (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Lesson 9.1</a>) before confirming.</li>
  <li><em>Common mistake:</em> Arguing rigidly against a fixed base band instead of pivoting smoothly to sign-on and RSU levers.</li>
  </ul>
</li>
<li><strong>3+ yrs (Global Big Tech) — "Why do you believe your scope warrants a higher package or level review?"</strong>
  <ul>
  <li><em>Short sample answer:</em> "Beyond my competing written offer at [Peer Company], during the loop we discussed my track record owning production reliability and cost controls end-to-end. I would love to confirm whether my interview signals placed me near the top of the band — and whether adjusting the 4-year RSU grant is possible."</li>
  <li><em>Follow-up "why" question:</em> "If the level stays fixed at the current band, how do you weigh long-term growth here?" → Discuss clear promotion scope, impactful systems, and refresher cadence (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>).</li>
  <li><em>Common mistake:</em> Demanding a higher level purely because of years of experience without connecting it to interview signals or verified scope.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-9-3-thuong-luong/01-competing-offer-leverage-evaluator.mjs</code> and verify <code>Unit tests: OK 6/6</code>. Because unit tests run on fixed internal fixtures, you can freely add a fifth scenario in the <code>SCENARIOS</code> array modeling your realistic 2-year target (e.g., two hypothetical regional product offers) and inspect which non-overlapping levers the script recommends.</li>
<li>Run <code>.venv/bin/python chay/pvbt-9-3-thuong-luong/02-timeline-sync-and-ev-simulator.py</code> (or <code>python3</code> with <code>numpy</code>). Change <code>offer_a_days_left</code> from <code>5</code> to <code>2</code> (an exploding offer!) and observe how <code>status</code> and <code>extension_needed</code> change; then test changing <code>p_rescind</code> for <code>S4_BLUFF</code> to <code>0.15</code> and confirm that even at half the rescind probability, bluffing still underperforms honest competing-offer negotiation (the fixed fixture tests still pass).</li>
<li>Run <code>node chay/pvbt-9-3-thuong-luong/03-negotiation-email-linter.mjs</code> and confirm <code>Unit tests: OK 7/7</code>. Now write your own 100–140 word English counter-proposal email (using Template 3 for a hypothetical competing offer), add it to <code>DRAFTS</code>, and refine it until it scores <code>100/100</code> with <code>READY_TO_SEND</code>.</li>
<li>Read aloud the "Buy-24-Hours" and early-screening anti-anchoring phone phrases from Section 3 twice at a calm, steady pace (recording yourself on your phone as practiced in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Lesson 8.3</a>) and save your templates into your Chapter 9 kit for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lesson 9.6</a>.</li>
</ol>
<p><strong>Done when:</strong> Demo 1 and Demo 2 pass <code>Unit tests: OK 6/6</code>, Demo 3 passes <code>Unit tests: OK 7/7</code>, your custom English negotiation email passes <code>03-negotiation-email-linter.mjs</code> with <code>READY_TO_SEND</code> (<code>&gt;= 85/100</code> and zero critical flags), and you have recorded one calm 30-second audio clip of the phone responses.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Competing Offer</span><span class="v">A real, active offer (ideally written) from another peer company in the same decision window that provides objective market evidence.</span></div>
<div class="kv"><span class="k">Counter-Proposal</span><span class="v">A polite, specific adjustment request (on sign-on, RSU, base within band, or start date) sent after reviewing the written initial offer.</span></div>
<div class="kv"><span class="k">Timeline Synchronization</span><span class="v">Coordinating deadline extensions and accelerated final loops so two or more offers land within the same 1–2 week window.</span></div>
<div class="kv"><span class="k">Compensation Band</span><span class="v">The internal pay range approved for a specific engineering level and city; base salary rarely exceeds the band ceiling.</span></div>
<div class="kv"><span class="k">Compensation Committee</span><span class="v">The internal team that reviews exception requests above standard offer defaults based on interview strength and verified competing data.</span></div>
<div class="kv"><span class="k">Exploding Offer</span><span class="v">A high-pressure offer with an unusually short deadline (e.g., 24–48 hours) designed to rush you into signing before other loops finish.</span></div>
<div class="kv"><span class="k">Offer Rescind</span><span class="v">Formal withdrawal of an offer by the company — rare during polite negotiation, but a severe risk when caught fabricating competing offers.</span></div>
<div class="kv"><span class="k">Reneging</span><span class="v">Backing out of an offer after you have already signed it; legally sensitive and typically burns long-term trust with that company.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Polite, evidence-backed negotiation is normal in regional and big-tech hiring — treat your recruiter as an internal partner who needs clean written numbers to make your case to the compensation committee.</li>
<li>Match your ask to your leverage: intern stipends rarely move (focus on team/mentor/OJT dates), single offers allow one modest transition-cost ask, and real written competing offers unlock sign-on and RSU levers.</li>
<li>Synchronize interview pipelines early: politely request a short deadline extension from Offer A while accelerating final rounds at Company B so you never negotiate blind or get pushed into reneging.</li>
<li>Expected Value math proves why honesty wins: fabricating a fake competing offer turns positive expected value sharply negative the moment verification or a called bluff triggers an offer rescind.</li>
<li>For non-native English speakers, buy 24 hours calmly on the phone and send concise, linted emails (enthusiasm → facts → concrete lever → warm close) — and always decline competing offers gracefully to keep bridges open.</li>
<li>Next in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>: what happens right after you sign — background checks, references, notice periods, and leaving your current job well.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of Google&#39;s structured review, hiring committee, and offer stage.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Official guide to Amazon&#39;s hiring workflow from interview loop to offer review.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Official Microsoft guide covering interviews, recruiter collaboration, and offer discussions.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Singapore</span><span class="lc-sub">Official regional tech portal to verify legitimate roles and recruiter domains.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Well-known open community guide with practical sections on big-tech offer evaluation and polite negotiation principles.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Offer, đãi ngộ và ra nước ngoài làm việc</span>
<h2>Thương lượng không phải cuộc cãi vã với recruiter — mà là buổi cân chỉnh lịch sự dựa trên bằng chứng thật</h2>
<p class="lead">Sau khi bạn đã biết cách bóc tách gói tổng đãi ngộ 4 năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a>) và đọc lịch mở khoá cổ phiếu RSU (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>), cửa ải tiếp theo lại là thứ nhiều kỹ sư Việt Nam ngại nhất: <strong>đề nghị điều chỉnh offer bằng tiếng Anh sao cho vừa lịch sự, vừa rõ ràng, vừa không nói dối</strong>. Ở công ty công nghệ khu vực (Shopee, Grab) và big tech toàn cầu (Amazon/AWS, Google, Microsoft, Apple, NVIDIA, Meta), thương lượng lịch sự là bước kết thúc bình thường của quy trình tuyển — không phải hành động "tham" hay thiếu tôn trọng. Học xong bài này, bạn sẽ biết chính xác khi nào mình có đòn bẩy thật, cách đồng bộ lịch phỏng vấn để nhiều offer rơi vào cùng một tuần, chứng minh bằng toán kỳ vọng trên NumPy vì sao "nổ" offer giả tự hại mình, và nắm trọn 5 mẫu email tiếng Anh kèm công cụ kiểm giọng tự động trước khi bấm gửi.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Khi nào nên thương lượng — và đòn bẩy nào thật sự dịch chuyển được</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 — Đọc và thương lượng offer</a> (và thực hành viết 4 email cơ bản ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-5-lab-email-offer">9.5 — Lab: viết bốn email và chọn giữa hai offer</a>): năm bước hỏi thêm lịch sự bằng tiếng Việt cho offer OJT/fresher trong nước, lý do trợ cấp thực tập ít xê dịch, và cách đọc gross/net cùng hợp đồng cơ bản. Về bố cục email tiếng Anh công việc và cách đề nghị quyết đoán không gây căng thẳng, bạn có thể xem thêm <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Tiếng Anh kỹ thuật đi làm 4.1</a> và <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-2-desc">Nâng cấp bản thân 4.2 (kịch bản DESC)</a>. Bài này <strong>không</strong> giảng lại phần nền đó; toàn bộ nội dung đi sâu vào <strong>thương lượng nhiều offer ở công ty khu vực &amp; big tech, đồng bộ lịch nhiều vòng, bộ mẫu email/câu thoại tiếng Anh và kỷ luật không nói dối về offer khác</strong>.</p></div>

<p><strong>Liên tưởng đời thường:</strong> thương lượng offer big tech <strong>không</strong> giống cảnh mặc cả to tiếng ngoài chợ nơi bên này thêm một đồng là bên kia mất một đồng. Nó giống như <strong>đề nghị nhà thầu xây dựng cân chỉnh lại báo giá bằng cách lịch sự đặt lên bàn một bảng báo giá thật bằng văn bản từ nhà thầu ngang hàng khác</strong>. Recruiter (chuyên viên tuyển dụng) không móc tiền túi ra trả cho bạn; sau khi công ty đã tốn hàng chục giờ của các kỹ sư cấp cao để phỏng vấn bạn, recruiter thật sự <em>muốn</em> bạn ký. Nhưng để xin thêm ngân sách từ hội đồng đãi ngộ (compensation committee), recruiter cần <strong>bằng chứng thật, rõ ràng và viết được thành văn bản</strong> — chứ không phải giọng gắt gỏng, than vãn chung chung hay hù doạ.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đòn bẩy 4 · Khó nhất</span><span class="lz-v"><strong>Xem xét lại cấp bậc (Level Review — vd New Grad → Mid / SDE II):</strong> rất hiếm khi đổi trừ khi điểm phỏng vấn sát ranh giới hoặc bạn có offer thật ở cấp cao hơn từ hãng ngang hàng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Đòn bẩy 3 · Trần cứng</span><span class="lz-v"><strong>Lương cơ bản (Base Salary — tiền mặt hằng tháng):</strong> bị khoá chặt trong dải lương nội bộ (compensation band) của đúng cấp bậc và thành phố. Xê dịch được trong dải, rất hiếm khi vượt trần.</span></div>
<div class="lz-layer"><span class="lz-k">Đòn bẩy 2 · Biên độ tốt</span><span class="lz-v"><strong>Gói cổ phiếu ban đầu (4-Year RSU Grant):</strong> thường là đòn bẩy dài hạn mạnh nhất ở big tech đã lên sàn khi bạn có offer cạnh tranh thật, vì cổ phiếu gắn bạn với công ty nhiều năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Đòn bẩy 1 · Nhanh nhất</span><span class="lz-v"><strong>Thưởng gia nhập (Sign-on Bonus) &amp; Điều khoản phi tiền mặt:</strong> tiền một lần Năm 1–2 (bù thưởng cuối năm bị mất hoặc khoảng chênh năm đầu), gia hạn hạn chót, ngày bắt đầu, xác nhận bù thuế chuyển vùng (relocation gross-up — công ty trả thêm phần thuế phát sinh trên khoản hỗ trợ chuyển nhà để bạn nhận đủ số tiền dự kiến) — thường dễ duyệt nhất vì không phá vỡ trần lương tháng.</span></div>
</div>

<p>Không phải offer nào cũng có biên độ thương lượng giống nhau. Hãy soi đúng vị trí của mình trên bậc thang nghề nghiệp:</p>

<table>
<thead>
<tr><th>Tình huống của bạn</th><th>Biên độ thương lượng thật</th><th>Đòn bẩy nên tập trung</th><th>Điều KHÔNG nên làm</th></tr>
</thead>
<tbody>
<tr><td><strong>Thực tập OJT / Summer Intern</strong> (Công ty outsourcing hoặc intern big tech)</td><td>Rất thấp về tiền (lứa thực tập thường áp mức trợ cấp chuẩn chung).</td><td>Phạm vi dự án/đội, mentor, lịch khớp kỳ OJT của trường, chỗ ở/chuyển vùng.</td><td>Đừng làm mất thiện cảm vì kì kèo mức trợ cấp cố định khi thứ quý nhất là kinh nghiệm sản phẩm thật.</td></tr>
<tr><td><strong>New Grad / Mid — Chỉ có 1 offer duy nhất</strong></td><td>Thấp tới trung bình (tuỳ độ mạnh phiếu chấm và vị trí trong dải lương).</td><td>Một đề nghị thăm dò lịch sự về thưởng gia nhập (gắn chi phí chuyển nhà/bỏ thưởng cũ) hoặc nhích nhẹ RSU + ngày bắt đầu.</td><td>Tuyệt đối không bịa offer giả, cũng không xin kiểu khép nép ("sorry to bother you").</td></tr>
<tr><td><strong>Đã có Offer A + Đang vòng cuối ở Công ty B</strong></td><td><strong>Đang chờ hình thành</strong> — đòn bẩy chưa nằm trong tay.</td><td>Xin A gia hạn 5–7 ngày làm việc thật lịch sự VÀ nhờ B đẩy nhanh lịch tổng kết/ra offer.</td><td>Đừng vội phản hồi đòi tăng ở Công ty A khi còn chưa biết Công ty B có cho offer thật hay không.</td></tr>
<tr><td><strong>Có từ 2 offer văn bản cạnh tranh thật</strong> (ngang hoặc cao hơn)</td><td><strong>Cao nhất</strong> — trao cho recruiter dữ liệu cứng để trình hội đồng đãi ngộ.</td><td>Quy đổi tổng đãi ngộ 4 năm (4-year Annualized TC) cùng đơn vị, rồi xin thu hẹp khoảng cách bằng sign-on + RSU (kèm kiểm tra base trong dải).</td><td>Không ra tối hậu thư, không kéo co 5–6 vòng lắt nhắt, và tuyệt đối không phóng đại con số.</td></tr>
</tbody>
</table>

<div class="callout warn"><p><strong>Kỷ luật nguồn chính thức:</strong> Các hãng như Google, Amazon, Microsoft, Shopee và Grab mô tả quy trình phỏng vấn và trao đổi offer trên trang tuyển dụng chính thức, nhưng <strong>không hãng nào</strong> công bố công khai độ rộng dải lương nội bộ, trần sign-on hay kịch bản thương lượng. Mọi con số lương, sign-on, RSU và xác suất trong bài này đều là <strong>SỐ GIẢ ĐỊNH 100%</strong> — đặt ra chỉ để học phép tính và mẫu câu. Các trang như <code>levels.fyi</code> là <strong>trang tổng hợp do người dùng tự khai, không chính thức</strong>; chỉ nên xem để lấy cảm giác tương đối, không bao giờ coi là quy định của hãng.</p></div>

<h4>Chạy thử từng bước (Demo 1): Bộ đánh giá đòn bẩy khi có (hoặc chưa có) offer cạnh tranh</h4>
<p>Trước khi gõ một dòng email nào, đừng bao giờ ước lượng bằng mắt kiểu "base bên này thấp hơn bên kia một chút". Chạy <code>node chay/pvbt-9-3-thuong-luong/01-competing-offer-leverage-evaluator.mjs</code> trên máy bạn để so sánh 4 kịch bản giả định dọc theo bậc thang nghề nghiệp — từ hai offer khu vực Singapore cho tới thực tập OJT — và xem các con số gợi ý đúng đòn bẩy nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-competing-offer-leverage-evaluator.mjs</span>
<span class="tok-comment">// So sánh offer mục tiêu với offer cạnh tranh thật (hoặc khi chỉ có 1 offer)</span>
<span class="tok-comment">// theo Tổng đãi ngộ trung bình 4 năm &amp; tiền mặt Năm 1 (không gồm RSU), phân loại đòn bẩy</span>
<span class="tok-comment">// và đề xuất phương án bù không cộng trùng giữa sign-on và RSU.</span>
<span class="tok-comment">// LƯU Ý: MỌI CON SỐ ĐỀU LÀ GIẢ ĐỊNH 100% ĐỂ HỌC — KHÔNG PHẢI LƯƠNG THẬT.</span>

import assert from 'node:assert/strict';

function annualizeOffer(offer, roleTrack) {
  if (roleTrack === 'INTERN') {
    const internshipMonths = offer.internshipMonths ?? 4;
    const termTotal = offer.baseMonthly * internshipMonths;
    return {
      id: offer.id,
      company: offer.company,
      currency: offer.currency,
      isIntern: true,
      monthlyStipend: offer.baseMonthly,
      internshipMonths,
      termTotal,
      baseAnnual: null,
      targetBonus: null,
      year1Cash: null,
      year1TC: null,
      year2TC: null,
      avg4YrTC: null,
      recurringY2: null,
      totalRsu4Yr: 0,
      signOnY1: 0,
    };
  }

  const baseAnnual = offer.baseMonthly * offer.guaranteedMonths;
  const targetBonus = offer.baseMonthly * offer.targetBonusMonths;
  const rsuByYear = offer.vestSchedule.map((pct) =&gt; offer.totalRsu4Yr * pct);
  const signOnByYear = offer.signOnByYear;
  const signOnY1 = signOnByYear[0] ?? 0;
  const year1Cash = baseAnnual + targetBonus + signOnY1;

  const yearTotals = [0, 1, 2, 3].map((i) =&gt; {
    return baseAnnual + targetBonus + (signOnByYear[i] ?? 0) + (rsuByYear[i] ?? 0);
  });

  const avg4YrTC = yearTotals.reduce((a, b) =&gt; a + b, 0) / 4;
  const recurringY2 = baseAnnual + targetBonus + (rsuByYear[1] ?? 0);

  return {
    id: offer.id,
    company: offer.company,
    currency: offer.currency,
    isIntern: false,
    baseAnnual,
    targetBonus,
    year1Cash,
    year1TC: yearTotals[0],
    year2TC: yearTotals[1],
    avg4YrTC,
    recurringY2,
    totalRsu4Yr: offer.totalRsu4Yr,
    signOnY1,
  };
}

function evaluateNegotiation(scenario) {
  const target = annualizeOffer(scenario.targetOffer, scenario.roleTrack);
  const competing = scenario.competingOffer
    ? annualizeOffer(scenario.competingOffer, scenario.roleTrack)
    : null;

  let leverageTier = 'SINGLE_OFFER_DATA_ONLY';
  let recommendedLevers = [];
  let suggestedAskNote = '';
  let gapAvg4Yr = 0;
  let gap4YrTotal = 0;
  let gapY1Cash = 0;
  let signOnBridge = 0;
  let rsuRemainder4Yr = 0;

  if (scenario.roleTrack === 'INTERN') {
    leverageTier = 'INTERN_LOW_FLEX';
    recommendedLevers = [
      'Start date / OJT calendar alignment',
      'Team matching preference',
      'Relocation/housing clarification',
    ];
    suggestedAskNote =
      'Intern allowances are usually standardized; focus on team scope, mentor, and OJT dates.';
  } else if (competing) {
    gapAvg4Yr = competing.avg4YrTC - target.avg4YrTC;
    gap4YrTotal = gapAvg4Yr * 4;
    <span class="tok-comment">// Chỉ tính chênh tiền mặt Năm 1 (base + thưởng mục tiêu + sign-on Năm 1, không gồm RSU)</span>
    gapY1Cash = competing.year1Cash - target.year1Cash;

    if (gapAvg4Yr &gt; 0) {
      leverageTier = 'STRONG_COMPETING_HIGHER';
      const totalGapRounded = Math.max(0, Math.round(gap4YrTotal / 1000) * 1000);
      signOnBridge = Math.min(totalGapRounded, Math.max(0, Math.round(gapY1Cash / 1000) * 1000));
      rsuRemainder4Yr = Math.max(0, totalGapRounded - signOnBridge);

      if (signOnBridge &gt; 0) {
        recommendedLevers = [
          'Option A (split, non-overlapping): Sign-on +' + signOnBridge.toLocaleString('en-US') +
            ' ' + target.currency + ' (Year 1) + 4-yr RSU +' + rsuRemainder4Yr.toLocaleString('en-US') +
            ' ' + target.currency + ' (total +' + totalGapRounded.toLocaleString('en-US') + ' ' + target.currency + '/4 yrs)',
          'Option B (equity-only alternative): 4-yr RSU top-up +' + totalGapRounded.toLocaleString('en-US') +
            ' ' + target.currency + ' over 4 yrs',
          'Secondary: Base salary check within approved level band',
        ];
      } else {
        recommendedLevers = [
          'Primary: 4-yr RSU top-up +' + totalGapRounded.toLocaleString('en-US') +
            ' ' + target.currency + ' over 4 yrs (Year-1 cash already matches/beats competing)',
          'Secondary: Base salary check within approved level band',
        ];
      }
      suggestedAskNote =
        'Target is lower by ' + Math.round(gapAvg4Yr).toLocaleString('en-US') + ' ' + target.currency +
        '/yr (' + Math.round(gap4YrTotal).toLocaleString('en-US') + ' ' + target.currency +
        ' over 4 yrs). Share real written competing numbers politely and close the gap without double-counting.';
    } else {
      leverageTier = 'COMPETING_COMPARABLE_OR_LOWER';
      recommendedLevers = [
        'Sign-on bonus to offset lost year-end bonus or moving costs',
        'Modest RSU top-up (5-10% of initial grant)',
        'Start date &amp; relocation gross-up confirmation',
      ];
      suggestedAskNote =
        'Target already matches or beats competing avg TC; do NOT invent a gap. Highlight team fit and ask gently about sign-on/RSU flexibility.';
    }
  } else if (scenario.inFinalLoopsElsewhere) {
    leverageTier = 'PARALLEL_FINAL_LOOPS';
    recommendedLevers = [
      'Polite 5-business-day deadline extension',
      'Expedite final loop at Company B before countering Company A',
    ];
    suggestedAskNote =
      'Do not counter blind yet; synchronize timelines so a second real offer can land first.';
  } else {
    leverageTier = 'SINGLE_OFFER_DATA_ONLY';
    recommendedLevers = [
      'One polite exploratory ask on sign-on bonus or RSU (anchored to lost bonus/relocation)',
      'Start date, hybrid flexibility, and team scope alignment',
    ];
    suggestedAskNote =
      'Without a competing offer, keep the ask modest, collaborative, and grounded in real transition costs.';
  }

  return {
    name: scenario.name,
    roleTrack: scenario.roleTrack,
    leverageTier,
    target,
    competing,
    gapAvg4Yr,
    gap4YrTotal,
    gapY1Cash,
    signOnBridge,
    rsuRemainder4Yr,
    recommendedLevers,
    suggestedAskNote,
  };
}

function runUnitTests() {
  <span class="tok-comment">// Kiểm thử đơn vị trên bộ fixture cố định (6 khẳng định) — tách khỏi SCENARIOS để bạn tự sửa thoải mái</span>
  const c1 = evaluateNegotiation({
    name: 'Fixture Competing',
    roleTrack: 'NEW_GRAD',
    inFinalLoopsElsewhere: false,
    targetOffer: {
      id: 'T1', company: 'A', currency: 'SGD', baseMonthly: 6000,
      guaranteedMonths: 12, targetBonusMonths: 2, signOnByYear: [5000, 0, 0, 0],
      totalRsu4Yr: 40000, vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
    competingOffer: {
      id: 'C1', company: 'B', currency: 'SGD', baseMonthly: 6500,
      guaranteedMonths: 12, targetBonusMonths: 2, signOnByYear: [10000, 0, 0, 0],
      totalRsu4Yr: 60000, vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
  });
  const c4 = evaluateNegotiation({
    name: 'Fixture Intern',
    roleTrack: 'INTERN',
    inFinalLoopsElsewhere: false,
    targetOffer: { id: 'I1', company: 'E', currency: 'VND', baseMonthly: 6000000, internshipMonths: 4 },
    competingOffer: null,
  });

  assert.equal(c1.leverageTier, 'STRONG_COMPETING_HIGHER');
  assert.equal(c1.target.avg4YrTC, 95250);
  assert.equal(c1.competing.avg4YrTC, 108500);
  assert.equal(c1.gapY1Cash, 12000);
  assert.equal(c1.signOnBridge + c1.rsuRemainder4Yr, 53000);
  assert.equal(
    c4.leverageTier === 'INTERN_LOW_FLEX' &amp;&amp; c4.target.termTotal === 24000000 &amp;&amp; c4.target.avg4YrTC === null,
    true
  );
}

runUnitTests();

<span class="tok-comment">// --- Bộ kịch bản tuỳ biến (thêm hoặc sửa trường hợp ở đây không làm gãy kiểm thử) ---</span>
const SCENARIOS = [
  {
    name: 'Case 1: Regional Hub Offer A vs Higher Competing Offer B (SGD, Hypothetical)',
    roleTrack: 'NEW_GRAD',
    inFinalLoopsElsewhere: false,
    targetOffer: {
      id: 'TARGET-A',
      company: 'Preferred Company A',
      currency: 'SGD',
      baseMonthly: 6000,
      guaranteedMonths: 12,
      targetBonusMonths: 2,
      signOnByYear: [5000, 0, 0, 0],
      totalRsu4Yr: 40000,
      vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
    competingOffer: {
      id: 'COMP-B',
      company: 'Competing Company B',
      currency: 'SGD',
      baseMonthly: 6500,
      guaranteedMonths: 12,
      targetBonusMonths: 2,
      signOnByYear: [10000, 0, 0, 0],
      totalRsu4Yr: 60000,
      vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
  },
  {
    name: 'Case 2: Target Offer Ready, Still in Final Loop at Company B (USD, Hypothetical)',
    roleTrack: 'MID_SDE',
    inFinalLoopsElsewhere: true,
    targetOffer: {
      id: 'TARGET-C',
      company: 'Global Tech C',
      currency: 'USD',
      baseMonthly: 10000,
      guaranteedMonths: 12,
      targetBonusMonths: 1.5,
      signOnByYear: [15000, 0, 0, 0],
      totalRsu4Yr: 100000,
      vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
    competingOffer: null,
  },
  {
    name: 'Case 3: Single Offer Only — No Competing Offers (SGD, Hypothetical)',
    roleTrack: 'NEW_GRAD',
    inFinalLoopsElsewhere: false,
    targetOffer: {
      id: 'TARGET-D',
      company: 'Regional Product D',
      currency: 'SGD',
      baseMonthly: 5800,
      guaranteedMonths: 12,
      targetBonusMonths: 2,
      signOnByYear: [0, 0, 0, 0],
      totalRsu4Yr: 24000,
      vestSchedule: [0.25, 0.25, 0.25, 0.25],
    },
    competingOffer: null,
  },
  {
    name: 'Case 4: OJT / Summer Internship Offer (VND, Hypothetical)',
    roleTrack: 'INTERN',
    inFinalLoopsElsewhere: false,
    targetOffer: {
      id: 'INTERN-E',
      company: 'Large Tech Intern Program E',
      currency: 'VND',
      baseMonthly: 6000000,
      internshipMonths: 4,
    },
    competingOffer: null,
  },
];

const results = SCENARIOS.map(evaluateNegotiation);

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL NUMBERS] COMPETING OFFER LEVERAGE EVALUATOR ===');
console.log('Note: All salaries/RSUs are illustrative placeholders for learning only.');
console.log('');

for (const r of results) {
  const c = r.target.currency;
  console.log('[' + r.leverageTier + '] ' + r.name);
  if (r.roleTrack === 'INTERN') {
    console.log(
      '  Target (' + r.target.id + '): Monthly Stipend=' +
      Math.round(r.target.monthlyStipend).toLocaleString('en-US') + ' ' + c +
      '/mo | Term Total (' + r.target.internshipMonths + ' months)=' +
      Math.round(r.target.termTotal).toLocaleString('en-US') + ' ' + c +
      ' (fixed-term OJT; no Y2 / 4-yr TC)'
    );
  } else {
    console.log(
      '  Target (' + r.target.id + '): Y1 Cash=' + Math.round(r.target.year1Cash).toLocaleString('en-US') + ' ' + c +
      ' | Y1 TC=' + Math.round(r.target.year1TC).toLocaleString('en-US') + ' ' + c +
      ' | Y2 TC=' + Math.round(r.target.year2TC).toLocaleString('en-US') + ' ' + c +
      ' | 4-Yr Avg TC=' + Math.round(r.target.avg4YrTC).toLocaleString('en-US') + ' ' + c + '/yr'
    );
  }
  if (r.competing) {
    console.log(
      '  Competing (' + r.competing.id + '): Y1 Cash=' + Math.round(r.competing.year1Cash).toLocaleString('en-US') + ' ' + c +
      ' | Y1 TC=' + Math.round(r.competing.year1TC).toLocaleString('en-US') + ' ' + c +
      ' | Y2 TC=' + Math.round(r.competing.year2TC).toLocaleString('en-US') + ' ' + c +
      ' | 4-Yr Avg TC=' + Math.round(r.competing.avg4YrTC).toLocaleString('en-US') + ' ' + c + '/yr'
    );
    console.log(
      '  Delta (Competing - Target): Avg TC=' + Math.round(r.gapAvg4Yr).toLocaleString('en-US') + ' ' + c +
      '/yr (4-Yr Total=' + Math.round(r.gap4YrTotal).toLocaleString('en-US') + ' ' + c +
      ') | Year-1 Cash=' + Math.round(r.gapY1Cash).toLocaleString('en-US') + ' ' + c
    );
  }
  console.log('  Action: ' + r.suggestedAskNote);
  for (const lever of r.recommendedLevers) {
    console.log('    * ' + lever);
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL NUMBERS] COMPETING OFFER LEVERAGE EVALUATOR ===
Note: All salaries/RSUs are illustrative placeholders for learning only.

[STRONG_COMPETING_HIGHER] Case 1: Regional Hub Offer A vs Higher Competing Offer B (SGD, Hypothetical)
  Target (TARGET-A): Y1 Cash=89,000 SGD | Y1 TC=99,000 SGD | Y2 TC=94,000 SGD | 4-Yr Avg TC=95,250 SGD/yr
  Competing (COMP-B): Y1 Cash=101,000 SGD | Y1 TC=116,000 SGD | Y2 TC=106,000 SGD | 4-Yr Avg TC=108,500 SGD/yr
  Delta (Competing - Target): Avg TC=13,250 SGD/yr (4-Yr Total=53,000 SGD) | Year-1 Cash=12,000 SGD
  Action: Target is lower by 13,250 SGD/yr (53,000 SGD over 4 yrs). Share real written competing numbers politely and close the gap without double-counting.
    * Option A (split, non-overlapping): Sign-on +12,000 SGD (Year 1) + 4-yr RSU +41,000 SGD (total +53,000 SGD/4 yrs)
    * Option B (equity-only alternative): 4-yr RSU top-up +53,000 SGD over 4 yrs
    * Secondary: Base salary check within approved level band

[PARALLEL_FINAL_LOOPS] Case 2: Target Offer Ready, Still in Final Loop at Company B (USD, Hypothetical)
  Target (TARGET-C): Y1 Cash=150,000 USD | Y1 TC=175,000 USD | Y2 TC=160,000 USD | 4-Yr Avg TC=163,750 USD/yr
  Action: Do not counter blind yet; synchronize timelines so a second real offer can land first.
    * Polite 5-business-day deadline extension
    * Expedite final loop at Company B before countering Company A

[SINGLE_OFFER_DATA_ONLY] Case 3: Single Offer Only — No Competing Offers (SGD, Hypothetical)
  Target (TARGET-D): Y1 Cash=81,200 SGD | Y1 TC=87,200 SGD | Y2 TC=87,200 SGD | 4-Yr Avg TC=87,200 SGD/yr
  Action: Without a competing offer, keep the ask modest, collaborative, and grounded in real transition costs.
    * One polite exploratory ask on sign-on bonus or RSU (anchored to lost bonus/relocation)
    * Start date, hybrid flexibility, and team scope alignment

[INTERN_LOW_FLEX] Case 4: OJT / Summer Internship Offer (VND, Hypothetical)
  Target (INTERN-E): Monthly Stipend=6,000,000 VND/mo | Term Total (4 months)=24,000,000 VND (fixed-term OJT; no Y2 / 4-yr TC)
  Action: Intern allowances are usually standardized; focus on team scope, mentor, and OJT dates.
    * Start date / OJT calendar alignment
    * Team matching preference
    * Relocation/housing clarification</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — thương lượng trước khi có offer bằng văn bản, hoặc vội mặc cả qua điện thoại trước khi tính tổng 4 năm.</strong> Nếu recruiter hỏi kỳ vọng lương ngay tuần đầu tiên, bạn chưa có đòn bẩy nào vì hội đồng còn chưa quyết định tuyển bạn. Hãy chờ tới khi vượt qua toàn bộ vòng và nhận đủ con số bằng văn bản — chỉ <em>lúc đó</em> công ty mới thực sự có động lực linh hoạt phần sign-on và RSU để giữ bạn.</p></div>

<h3>2. Đồng bộ lịch phỏng vấn và phép toán kỳ vọng: vì sao sự trung thực thắng áp đảo trò "nổ" offer</h3>
<p><strong>Liên tưởng đời thường:</strong> offer cạnh tranh chỉ tạo ra đòn bẩy thật khi các offer về đích trong cùng khung 1–2 tuần, giống như <strong>hai chuyến tàu nối tuyến cùng vào một ga trung chuyển</strong>. Nếu Công ty A gửi offer hạn chót 5 ngày làm việc trong khi Công ty B còn tới ba tuần mới phỏng vấn vòng cuối, bạn sẽ không thể dùng B làm đối trọng trừ khi chủ động đồng bộ lịch của cả hai bên ngay từ đầu.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Báo lịch song song sớm</span><span class="lz-d">Khi vào vòng cuối, báo nhẹ cho cả hai recruiter biết bạn đang đi phỏng vấn song song ở nơi khác — chưa cần nêu tên hãng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đồng bộ hạn chót</span><span class="lz-d">Khi Offer A về trước, xin A gia hạn ngắn thật lịch sự và báo ngay cho B để họ đẩy nhanh vòng tổng kết/ra offer.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm toán cả hai offer</span><span class="lz-d">Chạy script tách Tổng đãi ngộ 4 năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">9.1</a>) và kiểm lịch vest RSU (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">9.2</a>) để biết chênh lệch thật.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gửi MỘT đề xuất gọn</span><span class="lz-d">Viết email gửi công ty ưu tiên: tỏ rõ hào hứng, nêu số offer thật, và xin thu hẹp khoảng cách qua sign-on/RSU để chốt ký.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ký văn bản &amp; đóng đẹp</span><span class="lz-d">Chờ thư mời bản cập nhật, ký xong rồi gửi email từ chối lịch sự tới bên còn lại để giữ cửa mở cho 2–3 năm sau.</span></div>
</div>

<h4>Trực giác toán Giá trị kỳ vọng (Expected Value — EV): trung thực vs. "nổ" offer giả (trực giác → tính tay → NumPy)</h4>
<p>Người mới nhận offer lần đầu hay rơi vào một trong hai thái cực sai: hoặc sợ quá không dám hỏi câu nào ("lỡ hỏi thêm họ huỷ offer luôn thì sao?"), hoặc nghe mẹo truyền miệng rồi nghĩ "hay mình bịa đại một offer cao hơn để ép giá". Một phép toán xác suất phổ thông — <strong>Giá trị kỳ vọng (Expected Value — EV)</strong> — giải toả ngay cả hai thái cực đó.</p>

<p><strong>Trực giác đời thường:</strong> giá trị kỳ vọng là <em>lợi ích trung bình</em> nếu bạn lặp lại cùng một chiến lược nhiều lần: lấy từng kết quả có thể xảy ra nhân với xác suất của nó, rồi cộng lại. Giả sử hỏi lịch sự chỉ có rủi ro rất nhỏ bị huỷ offer, còn bịa offer giả tạo ra rủi ro lớn bị kiểm chứng hoặc bị rút offer (gây thiệt hại do chậm đi làm, phải chọn phương án yếu hơn và mất uy tín — ta giả định mức tổn thất rút offer là <code>-$25,000</code> trong kịch bản minh hoạ):</p>

<p><strong>Công thức chuẩn (ký hiệu HTML):</strong> <code>E[Δ] = P(tăng) × Mức tăng + P(giữ nguyên) × 0 − P(rút) × Tổn thất</code></p>
<ul>
<li><code>E[Δ]</code>: mức chênh lệch giá trị kỳ vọng so với việc ký ngay mà không hỏi.</li>
<li><code>P(tăng)</code>, <code>P(giữ nguyên)</code>, <code>P(rút)</code>: xác suất của ba kết cục loại trừ nhau (tổng đúng bằng <code>1.0</code>).</li>
<li><code>Mức tăng</code>: phần đãi ngộ tăng thêm nếu thương lượng thành công; <code>Tổn thất</code>: thiệt hại kinh tế nếu offer bị rút (offer rescind).</li>
</ul>

<p><strong>Ví dụ số nhỏ tính tay từng bước (giả định minh hoạ):</strong></p>
<ol>
<li><strong>Thương lượng lịch sự khi có offer cạnh tranh THẬT (<code>S2_POLITE</code>):</strong> giả sử <code>P(tăng) = 0.65</code> được <code>+$10,000</code>, <code>P(giữ nguyên) = 0.34</code> được <code>$0</code>, và <code>P(rút) = 0.01</code> mất <code>-$25,000</code>.<br>
<code>E[Δ] = (0.65 × 10,000) + (0.34 × 0) − (0.01 × 25,000) = 6,500 − 250 = +$6,250</code>.</li>
<li><strong>Hỏi thăm dò nhẹ nhàng khi chỉ có 1 offer (<code>S3_SINGLE</code>):</strong> giả sử <code>P(tăng) = 0.30</code> được <code>+$5,000</code> và <code>P(rút) = 0.01</code> mất <code>-$25,000</code>.<br>
<code>E[Δ] = (0.30 × 5,000) − (0.01 × 25,000) = 1,500 − 250 = +$1,250</code>.</li>
<li><strong>Bịa offer cạnh tranh GIẢ (<code>S4_BLUFF</code>):</strong> giả sử <code>P(tăng) = 0.40</code> được <code>+$10,000</code>, nhưng bị yêu cầu xác minh hoặc bị "bắt bài" đẩy <code>P(rút) = 0.30</code> mất <code>-$25,000</code>.<br>
<code>E[Δ] = (0.40 × 10,000) − (0.30 × 25,000) = 4,000 − 7,500 = -$3,500</code> — <strong>thua đậm cả việc không thương lượng!</strong></li>
</ol>

<h4>Chạy thử từng bước (Demo 2): Kiểm chứng giá trị kỳ vọng bằng NumPy + bộ kiểm đồng bộ lịch phỏng vấn</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-9-3-thuong-luong/02-timeline-sync-and-ev-simulator.py</code> (hoặc <code>python3</code> đã cài <code>numpy</code> trên máy bạn). Xem NumPy kiểm chứng phép tính tay trên 2.000 lượt mô phỏng có hạt giống cố định (<code>seed=42</code>) kèm biểu đồ cột chữ và phép kiểm xem hạn chót 5 ngày làm việc của Offer A có khớp được với 9 ngày làm việc còn lại của Công ty B hay không:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-timeline-sync-and-ev-simulator.py</span>
<span class="tok-comment"># Kiểm chứng phép toán Giá trị kỳ vọng (EV) giữa thương lượng lịch sự và bịa offer giả</span>
<span class="tok-comment"># bằng NumPy (cố định seed=42), kèm kiểm tra đồng bộ hạn chót Offer A với tiến độ Công ty B.</span>
<span class="tok-comment"># LƯU Ý: MỌI XÁC SUẤT VÀ SỐ TIỀN ĐỀU LÀ GIẢ ĐỊNH MINH HOẠ ĐỂ HỌC PHƯƠNG PHÁP.</span>

import time
import numpy as np

np.set_printoptions(precision=2, suppress=True)


def exact_ev(p_raise, gain_if_raise, p_rescind, loss_if_rescind):
    <span class="tok-comment"># E[Delta] = P(raise) * Gain - P(rescind) * Loss</span>
    p_flat = 1.0 - p_raise - p_rescind
    assert p_flat &gt;= -1e-9, "Probabilities must sum to &lt;= 1.0"
    return p_raise * gain_if_raise - p_rescind * loss_if_rescind


def check_timeline_sync(offer_a_days_left, comp_b_stages):
    total_b_days = sum(days for _, days in comp_b_stages)
    gap_days = total_b_days - offer_a_days_left
    if gap_days &lt;= 0:
        status = "ALIGNED (B can finish before A expires)"
        extension_needed = 0
    elif gap_days &lt;= 7:
        status = "SYNCABLE (Ask A for polite extension + expedite B)"
        extension_needed = gap_days + 2
    else:
        status = "TOO_WIDE (Expedite B hard; prepare fallback decision on A)"
        extension_needed = gap_days + 2
    return total_b_days, gap_days, extension_needed, status


def ascii_bar(value, scale=500.0):
    blocks = int(round(abs(value) / scale))
    if blocks == 0:
        return "0 (baseline)"
    ch = "#" if value &gt; 0 else "-"
    sign = "+" if value &gt; 0 else "-"
    return sign + (ch * blocks)


def run_unit_tests():
    <span class="tok-comment"># Kiểm thử đơn vị trên bộ fixture cố định (6 khẳng định) — tách khỏi tham số trong main()</span>
    loss = 25000.0
    ev_accept = exact_ev(0.00, 0.0, 0.00, loss)
    ev_polite = exact_ev(0.65, 10000.0, 0.01, loss)
    ev_single = exact_ev(0.30, 5000.0, 0.01, loss)
    ev_bluff = exact_ev(0.40, 10000.0, 0.30, loss)
    total_b, gap, ext_days, _ = check_timeline_sync(
        5,
        [("Call", 2), ("Debrief", 4), ("Approval", 3)],
    )
    assert abs(ev_accept - 0.0) &lt; 1e-6
    assert abs(ev_polite - 6250.0) &lt; 1e-6
    assert abs(ev_single - 1250.0) &lt; 1e-6
    assert abs(ev_bluff - (-3500.0)) &lt; 1e-6
    assert ev_polite &gt; ev_single &gt; ev_accept &gt; ev_bluff
    assert total_b == 9 and gap == 4 and ext_days == 6


def main():
    t0 = time.perf_counter()
    run_unit_tests()

    <span class="tok-comment"># --- Tham số tuỳ biến (an toàn để thử đổi mà không làm gãy kiểm thử) ---</span>
    loss_if_rescind = 25000.0
    offer_a_days_left = 5

    strategies = [
        ("S1_ACCEPT", "Accept immediately (never ask)", 0.00, 0.0, 0.00),
        ("S2_POLITE", "Polite counter with REAL competing offer", 0.65, 10000.0, 0.01),
        ("S3_SINGLE", "Polite exploratory ask (single offer, no lie)", 0.30, 5000.0, 0.01),
        ("S4_BLUFF", "Fabricate FAKE competing offer (bluffing)", 0.40, 10000.0, 0.30),
    ]

    exact_evs = {}
    for code, _, pr, gain, presc in strategies:
        exact_evs[code] = exact_ev(pr, gain, presc, loss_if_rescind)

    rng = np.random.default_rng(42)
    n_trials = 2000
    sim_means = {}
    sim_rescinds = {}
    for code, _, pr, gain, presc in strategies:
        u = rng.random(n_trials)
        outcomes = np.where(
            u &lt; pr,
            gain,
            np.where(u &lt; pr + presc, -loss_if_rescind, 0.0),
        )
        sim_means[code] = float(np.mean(outcomes))
        sim_rescinds[code] = int(np.sum(outcomes &lt; 0))

    comp_b_stages = [
        ("Final hiring-manager call", 2),
        ("Hiring committee / debrief", 4),
        ("Comp team approval &amp; written letter", 3),
    ]
    total_b, gap, ext_days, sync_status = check_timeline_sync(offer_a_days_left, comp_b_stages)

    elapsed_ms = (time.perf_counter() - t0) * 1000.0

    print("Unit tests: OK 6/6")
    print("=== [ILLUSTRATIVE MODEL] NEGOTIATION EXPECTED VALUE (EXACT + NUMPY N=2000) ===")
    print("Assumed rescind penalty (delay + fallback gap): -$25,000 | Seed: 42")
    print("")
    for code, label, pr, gain, presc in strategies:
        ev = exact_evs[code]
        sm = sim_means[code]
        rc = sim_rescinds[code]
        bar = ascii_bar(ev, scale=500.0)
        print(f"[{code:9s}] {label}")
        print(
            f"  P(raise)={pr:.2f} (+&#36;{gain:,.0f}) | P(rescind)={presc:.2f} (-&#36;{loss_if_rescind:,.0f})"
        )
        print(
            f"  Exact EV: &#36;{ev:+,.0f} | Sim Mean (N=2000): &#36;{sm:+,.0f} | Rescinds: {rc}/2000 | {bar}"
        )
    print("")
    print("=== TIMELINE SYNCHRONIZATION CHECK (BUSINESS DAYS) ===")
    print(f"Offer A deadline: {offer_a_days_left} business days remaining")
    for stage_name, d in comp_b_stages:
        print(f"  Company B stage: {stage_name:36s} -&gt; {d} business days")
    print(f"Total Company B remaining: {total_b} business days | Gap vs A: +{gap} days")
    print(f"Status: {sync_status}")
    print(f"Suggested ask: Request +{ext_days} business days from A (or shorten B by 3-4 days).")
    print(f"Runtime (single run, macOS arm64 Python 3.14 + NumPy): {elapsed_ms:.2f} ms")


if __name__ == "__main__":
    main()</code></pre>

<div class="out">Unit tests: OK 6/6
=== [ILLUSTRATIVE MODEL] NEGOTIATION EXPECTED VALUE (EXACT + NUMPY N=2000) ===
Assumed rescind penalty (delay + fallback gap): -$25,000 | Seed: 42

[S1_ACCEPT] Accept immediately (never ask)
  P(raise)=0.00 (+$0) | P(rescind)=0.00 (-$25,000)
  Exact EV: $+0 | Sim Mean (N=2000): $+0 | Rescinds: 0/2000 | 0 (baseline)
[S2_POLITE] Polite counter with REAL competing offer
  P(raise)=0.65 (+$10,000) | P(rescind)=0.01 (-$25,000)
  Exact EV: $+6,250 | Sim Mean (N=2000): $+6,355 | Rescinds: 20/2000 | +############
[S3_SINGLE] Polite exploratory ask (single offer, no lie)
  P(raise)=0.30 (+$5,000) | P(rescind)=0.01 (-$25,000)
  Exact EV: $+1,250 | Sim Mean (N=2000): $+1,245 | Rescinds: 27/2000 | +##
[S4_BLUFF ] Fabricate FAKE competing offer (bluffing)
  P(raise)=0.40 (+$10,000) | P(rescind)=0.30 (-$25,000)
  Exact EV: $-3,500 | Sim Mean (N=2000): $-3,415 | Rescinds: 596/2000 | --------

=== TIMELINE SYNCHRONIZATION CHECK (BUSINESS DAYS) ===
Offer A deadline: 5 business days remaining
  Company B stage: Final hiring-manager call            -&gt; 2 business days
  Company B stage: Hiring committee / debrief           -&gt; 4 business days
  Company B stage: Comp team approval &amp; written letter  -&gt; 3 business days
Total Company B remaining: 9 business days | Gap vs A: +4 days
Status: SYNCABLE (Ask A for polite extension + expedite B)
Suggested ask: Request +6 business days from A (or shorten B by 3-4 days).
Runtime (single run, macOS arm64 Python 3.14 + NumPy): 14.28 ms</div>

<p><em>Ghi chú phép đo:</em> thời gian chạy (<code>14.28 ms</code>) đo trên máy soạn (macOS arm64, Python 3.14.6 + NumPy 2.5.2), một lần chạy — máy bạn sẽ khác. Nhìn vào cột kết quả: ngay cả dưới các giả định thận trọng, <code>S2_POLITE</code> cho kỳ vọng dương <code>+$6,250</code>, trong khi <code>S4_BLUFF</code> rơi thẳng xuống âm nặng (<code>-$3,500</code>, với <code>596/2000</code> lần bị rút offer trong lượt mô phỏng cố định seed).</p>

<div class="note-ct"><strong>Liên hệ kỹ thuật mẫu từ notes.example:</strong> Ngày 23/01/2026 và 11–12/03/2026, <code>notes.example</code> từng gặp lỗi đua tiến trình (race condition) khi nhiều lượt deploy và phát hành app desktop chạy song song không đồng bộ — gây lỗi 500 và 11 lần tăng số phiên bản trong 4,5 giờ (có bản tăng xong không bao giờ được phát hành, có một phiên bản bị dựng hai lượt chồng lên cùng bản phát hành), cho tới khi Minh chốt về một quy trình tuần tự có điểm kiểm trạng thái rõ ràng. Điều phối hai luồng phỏng vấn cũng đòi hỏi đúng kỷ luật hệ thống đó: ghi rõ trạng thái và hạn chót từng bên, đồng bộ mốc sớm, và không bao giờ để hai luồng va vào nhau mù quáng.</div>

<h3>3. Bộ 5 mẫu email tiếng Anh và mẫu câu thoại "mua 24 giờ" cho người yếu tiếng Anh</h3>
<p>Nếu bạn chưa tự tin phản xạ tiếng Anh nhanh, <strong>hãy đưa toàn bộ nội dung thương lượng vào email thay vì ứng biến trực tiếp qua điện thoại</strong>. Email cho bạn ba lợi thế cực lớn: (1) bạn có thời gian soát từng con số và đơn vị tiền mà không bị đơ vì áp lực (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-2-lam-ro">Bài 8.2</a>), (2) có dấu vết văn bản rõ ràng, và (3) recruiter có thể chuyển tiếp nguyên văn lý lẽ sạch sẽ của bạn lên hội đồng đãi ngộ. Cả 5 mẫu dưới đây đều giữ đúng khung 4 nhịp: <strong>cảm ơn và tỏ rõ hào hứng trước → nêu dữ kiện thật bình tĩnh → đưa MỘT đề nghị hợp tác cụ thể → kết thúc lịch sự</strong>.</p>

<h4>Mẫu 1 &amp; 2: Đồng bộ hạn chót (xin gia hạn Offer A + nhờ Công ty B đẩy nhanh tiến độ)</h4>
<pre><code class="language-text">=== TEMPLATE 1: POLITE DEADLINE EXTENSION (TO COMPANY A) ===
Subject: Thank you &amp; quick question on decision timeline — [Role Name] ([Your Name])

Hi [Recruiter A Name],

Thank you again for the offer for the [Role Name] position on the [Team Name] team.
I really enjoyed speaking with [Hiring Manager Name] about [specific project/problem],
and your team is a top choice for me.

Because I want to make a thoughtful, long-term commitment, I am wrapping up one
final-stage interview process next week. Would it be possible to extend the offer
decision deadline from [Current Date] to [Requested Date — usually +5 to 7 business days]?
That will give me enough time to review the full package carefully and give you a
confident answer.

Thank you so much for your flexibility and support.

Best regards,
[Your Name]

=== TEMPLATE 2: EXPEDITING COMPANY B WHEN OFFER A IS IN HAND ===
Subject: Timeline update — [Role Name] interview process ([Your Name])

Hi [Recruiter B Name],

I hope you are doing well. I wanted to share a quick, transparent update on my timeline:
I recently received a written offer from another company with a response deadline of
[Date].

I remain very excited about the [Role Name] opportunity and the [Team Name] team at
[Company B], and I would love to complete our process before making a final decision.
Would it be possible to schedule our remaining [final round / debrief] by [Target Date]?
I am happy to make my calendar very flexible this week to help.

Thank you for your help,
[Your Name]</code></pre>

<h4>Mẫu 3 &amp; 4: Đề xuất điều chỉnh khi có offer cạnh tranh thật vs. hỏi nhẹ nhàng khi chỉ có 1 offer</h4>
<pre><code class="language-text">=== TEMPLATE 3: POLITE COUNTER WITH A REAL COMPETING OFFER ===
Subject: Follow-up on [Role Name] offer — [Your Name]

Hi [Recruiter Name],

Thank you again for the offer to join the [Team Name] team as a [Role Name].
After reviewing the scope and meeting the team, [Company A] is my first choice —
especially the chance to work on [specific system, e.g., backend reliability / AI platform].

To be completely transparent, I have also received a competing written offer that
places total compensation higher: [e.g., base X, sign-on Y, and 4-year RSU Z — ONLY real numbers].
Because I strongly prefer your team, I want to find a way to make this work so I can
sign with confidence right away.

Would there be flexibility to adjust the Year-1 sign-on bonus by [Amount 1] (e.g., +12,000 SGD)
and the 4-year RSU grant by [Amount 2] (e.g., +41,000 SGD) to bring the package closer to
[Specific Target Number]? If we can get close to that mark, I would be thrilled to accept immediately.

I am happy to jump on a quick call at your convenience to walk through the details.

Best regards,
[Your Name]

=== TEMPLATE 4: POLITE EXPLORATORY ASK WITH A SINGLE OFFER (NO BLUFFING) ===
Subject: Excited about the [Role Name] offer — quick question ([Your Name])

Hi [Recruiter Name],

Thank you so much for sharing the written offer for the [Role Name] role.
I am genuinely excited about joining [Team Name] and contributing to [specific domain].

I have reviewed the package carefully, including the relocation and transition costs
of moving from [Current City] (and forfeiting my upcoming [e.g., year-end bonus], if true).
Is there any flexibility to add or adjust a one-time sign-on bonus of [Modest Amount]
(or slightly increase the initial RSU grant) to help bridge the Year-1 transition?

Either way, I really appreciate all your time and support through the process, and I
look forward to discussing next steps.

Best regards,
[Your Name]</code></pre>

<div class="callout warn"><p><strong>Lưu ý thực tế cho Mẫu 3 — tránh đưa một khoảng lương rộng:</strong> Đừng viết một khoảng như <code>150,000–165,000 USD</code>. Trong thực tế, recruiter và hội đồng đãi ngộ gần như luôn neo ngay về <strong>đáy của khoảng đó</strong> (<code>150,000 USD</code>) vì chính bạn vừa báo hiệu rằng mức đáy là chấp nhận được. Thay vào đó, hãy nêu <strong>một mốc con số cụ thể duy nhất</strong> hoặc <strong>đúng con số thật từ offer cạnh tranh</strong> (ví dụ: đề nghị cộng thêm <code>+12,000 SGD</code> sign-on Năm 1 và <code>+41,000 SGD</code> RSU 4 năm để khớp Offer B mà không cộng trùng).</p></div>

<h4>Mẫu 5: Chấp nhận offer &amp; từ chối bên còn lại thật đẹp + Bộ câu thoại "mua 24 giờ" &amp; né neo giá sớm</h4>
<pre><code class="language-text">=== TEMPLATE 5A: ACCEPTING AFTER REVISED OFFER ===
Subject: Accepting the [Role Name] offer — [Your Name]

Hi [Recruiter Name],

Thank you so much for working with the team on the updated package. I have reviewed
the revised written offer and am thrilled to accept! I have signed and returned the
document via the portal, and I look forward to starting on [Start Date] and getting
started on the onboarding / background check steps.

Warm regards,
[Your Name]

=== TEMPLATE 5B: DECLINING THE OTHER OFFER GRACEFULLY ===
Subject: Update on [Role Name] offer — [Your Name]

Hi [Recruiter B Name],

Thank you so much for your time, guidance, and the generous offer for the [Role Name]
role at [Company B]. I truly appreciated how thoughtfully [Hiring Manager Name] and the
team walked me through your engineering challenges.

After careful consideration, I have decided to move forward with another opportunity
that aligns more closely with my immediate focus. This was a difficult decision, and
I hope we can stay in touch in the future. Wishing you and the team continued success.

Kind regards,
[Your Name]

=== SAFE PHONE PHRASES WHEN A RECRUITER CALLS UNEXPECTEDLY (POST-OFFER) ===
1. Buy 24 hours calmly (never negotiate live if stressed):
   "Thank you so much for sharing this great news! I am really excited about the team.
    Could you send the breakdown over email so I can review all the numbers carefully
    and get back to you by tomorrow?"
2. If pressed for a number on the spot:
   "I want to look at base, bonus, equity, and relocation together rather than throw out
    a rough number on the phone. Let me review the written summary tonight and email you
    my thoughts tomorrow morning."
3. If the recruiter says "If we hit X, will you sign?":
   "Yes — if we can reach [Exact X] in writing, I am ready to sign and withdraw from
    my other processes right away." (Say this ONLY if you truly mean it!)

=== SAFE PHONE PHRASES FOR EARLY SCREENING (DEFLECTING PREMATURE ANCHORING) ===
4. If HR asks "What are your salary expectations?" in Week 1 (before interviews finish):
   "I am still learning about the team's scope and expectations for this role, so I would
    prefer to focus on mutual fit first before discussing specific numbers. Could you share
    the approved compensation range for this level and location?"
5. If HR asks "What is your current salary / OJT internship stipend?" early on:
   "My current student/OJT stipend reflects an academic internship rather than a full-time
    engineering role, so I would rather align on the market band for this position once we
    complete the interview loop. What is the typical range budgeted for this role?"</code></pre>

<h4>Chạy thử từng bước (Demo 3): Bộ lint kiểm giọng và bắt cờ đỏ cho email thương lượng tiếng Anh</h4>
<p>Trước khi gửi bất kỳ email thương lượng thật nào, hãy chạy nó qua một bộ kiểm tự động giống hệt chạy linter trên CI. Chạy <code>node chay/pvbt-9-3-thuong-luong/03-negotiation-email-linter.mjs</code> để xem nó chấm điểm 4 bản nháp — một bản gắt gỏng/nổ offer, một bản đề xuất chuẩn mực, một bản quá rụt rè mơ hồ, và một bản từ chối lịch sự:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-negotiation-email-linter.mjs</span>
<span class="tok-comment">// Kiểm tra tự động giọng điệu và cờ đỏ của email thương lượng tiếng Anh trước khi gửi:</span>
<span class="tok-comment">// kiểm sự hào hứng/cảm ơn, đòn bẩy cụ thể hoặc quyết định rõ, không tối hậu thư,</span>
<span class="tok-comment">// không cụm từ mùi "nổ" offer, giọng hợp tác và độ dài gọn gàng.</span>

import assert from 'node:assert/strict';

const RULES = [
  {
    id: 'HAS_APPRECIATION',
    severity: 'REQUIRED',
    weight: 15,
    test: (text) =&gt; /&#92;b(thank you|excited|appreciate|grateful|thrilled)&#92;b/i.test(text),
    failMsg: 'Missing appreciation/enthusiasm opener (recruiter must feel you genuinely want to join).',
  },
  {
    id: 'NO_ULTIMATUM',
    severity: 'CRITICAL',
    weight: 25,
    test: (text) =&gt; !/&#92;b(or else|final warning|take it or leave it|must match|otherwise i will reject|demand)&#92;b/i.test(text),
    failMsg: 'Contains ultimatum or aggressive demand wording — damages goodwill immediately.',
  },
  {
    id: 'NO_BLUFF_RISK',
    severity: 'CRITICAL',
    weight: 25,
    test: (text) =&gt; !/&#92;b(secret offer|cannot reveal anything|verbal rumor|much higher everywhere|double this)&#92;b/i.test(text),
    failMsg: 'Contains vague/bluffing red-flag phrasing that triggers recruiter skepticism.',
  },
  {
    id: 'CONCRETE_LEVER_OR_DECISION',
    severity: 'REQUIRED',
    weight: 20,
    test: (text) =&gt; /&#92;b(sign-on|rsu|equity|base|relocation|deadline|extension|decided to move forward with another|accept)&#92;b/i.test(text),
    failMsg: 'Too vague: name the concrete lever (sign-on, RSU, base, deadline extension) or state your decision clearly.',
  },
  {
    id: 'COLLABORATIVE_NOT_APOLOGETIC',
    severity: 'REQUIRED',
    weight: 15,
    test: (text) =&gt;
      /&#92;b(would there be flexibility|would it be possible|is there any flexibility|is there room|thank you(?: so much)? for your flexibility|work together|happy to discuss|move forward|stay in touch|look forward to)&#92;b/i.test(text) &amp;&amp;
      !/&#92;b(sorry to bother|apologize for asking|maybe anything could)&#92;b/i.test(text),
    failMsg: 'Either lacks collaborative framing or sounds overly apologetic ("sorry to bother").',
  },
];

function lintEmail(draft) {
  let score = 0;
  const issues = [];
  let hasCriticalFail = false;

  for (const rule of RULES) {
    if (rule.test(draft.body)) {
      score += rule.weight;
    } else {
      issues.push('[' + rule.severity + '] ' + rule.id + ': ' + rule.failMsg);
      if (rule.severity === 'CRITICAL') hasCriticalFail = true;
    }
  }

  const wordCount = draft.body.trim().split(/&#92;s+/).length;
  if (wordCount &gt; 240) {
    issues.push('[WARN] TOO_LONG: ' + wordCount + ' words (&gt;240). Keep recruiter emails concise and scannable.');
  }

  const verdict = !hasCriticalFail &amp;&amp; score &gt;= 85 ? 'READY_TO_SEND' : 'REVISE_BEFORE_SENDING';
  return { id: draft.id, label: draft.label, wordCount, score, verdict, issues };
}

function runUnitTests() {
  <span class="tok-comment">// Kiểm thử đơn vị trên bộ fixture cố định (7 khẳng định) — tách khỏi DRAFTS để bạn tự thêm nháp thoải mái</span>
  const aggressive = lintEmail({
    id: 'F1',
    label: 'Aggressive',
    body: 'Your offer is too low. I have a secret offer much higher everywhere. You must match it or else I will reject.',
  });
  const competing = lintEmail({
    id: 'F2',
    label: 'Competing',
    body: 'Thank you for the offer. I am excited to join. Would there be flexibility on sign-on or RSU? Happy to discuss.',
  });
  const vague = lintEmail({
    id: 'F3',
    label: 'Vague',
    body: 'Thank you. Sorry to bother you, maybe anything could be improved.',
  });
  const decline = lintEmail({
    id: 'F4',
    label: 'Decline',
    body: 'Thank you for the offer. I have decided to move forward with another opportunity and hope we can stay in touch.',
  });
  const template1 = lintEmail({
    id: 'F5',
    label: 'Template 1',
    body: 'Thank you for the offer. Would it be possible to extend the deadline? Thank you for your flexibility.',
  });
  const template4 = lintEmail({
    id: 'F6',
    label: 'Template 4',
    body: 'Thank you for the offer. Is there any flexibility on sign-on? I look forward to discussing next steps.',
  });

  assert.equal(aggressive.verdict, 'REVISE_BEFORE_SENDING');
  assert.equal(aggressive.score, 0);
  assert.equal(competing.verdict, 'READY_TO_SEND');
  assert.equal(competing.score, 100);
  assert.equal(vague.verdict, 'REVISE_BEFORE_SENDING');
  assert.equal(decline.verdict, 'READY_TO_SEND');
  assert.equal(template1.score === 100 &amp;&amp; template4.score === 100, true);
}

runUnitTests();

<span class="tok-comment">// --- Bản nháp tuỳ biến (thêm email của chính bạn vào đây không làm gãy kiểm thử) ---</span>
const DRAFTS = [
  {
    id: 'DRAFT-1',
    label: 'Aggressive &amp; bluffing draft (DO NOT SEND)',
    body: 'Hi Recruiter, Your offer is too low. I have a secret offer that is much higher everywhere and you must match it or else I will reject immediately. Otherwise I will reject by tomorrow. Give me double this.',
  },
  {
    id: 'DRAFT-2',
    label: 'Polite competing-offer counter email (TARGET STANDARD)',
    body: 'Hi Maya, Thank you again for the offer for the Backend Engineer role on the Core Platform team. I am genuinely excited about the team and the reliability problems you are solving. As I shared earlier, I have also received a competing written offer with a higher total package (base 78,000 SGD, 10,000 SGD sign-on, and 60,000 SGD RSU over 4 years). Your team remains my top choice, and I would love to move forward if we can bridge the gap. Would there be flexibility to adjust the sign-on bonus (+12,000 SGD) and initial RSU grant (+41,000 SGD over 4 years) to match that package? I am happy to discuss on a quick call. Best regards, Minh',
  },
  {
    id: 'DRAFT-3',
    label: 'Too vague &amp; overly apologetic draft (weak signal)',
    body: 'Hi Alex, Thank you so much for the offer. I am very grateful and sorry to bother you. I was just wondering if maybe anything could be improved a little bit if possible. Best regards, Minh',
  },
  {
    id: 'DRAFT-4',
    label: 'Graceful decline email after accepting another offer',
    body: 'Hi Daniel, Thank you so much for your time, support, and the generous offer for the Software Engineer role. I truly appreciate how thoughtfully the team walked me through the architecture. After careful consideration, I have decided to move forward with another opportunity that aligns more closely with my current focus. I hope we can stay in touch in the future, and I wish you and the team all the best. Kind regards, Minh',
  },
];

const reports = DRAFTS.map(lintEmail);

console.log('Unit tests: OK 7/7');
console.log('=== NEGOTIATION EMAIL LINTER &amp; TONE AUDITOR ===');
console.log('');

for (const r of reports) {
  console.log('[' + r.id + '] ' + r.label);
  console.log('  Words: ' + r.wordCount + ' | Score: ' + r.score + '/100 | Verdict: ' + r.verdict);
  if (r.issues.length === 0) {
    console.log('  Issues: NONE (clean, polite, collaborative, zero bluff risk)');
  } else {
    for (const iss of r.issues) {
      console.log('  - ' + iss);
    }
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 7/7
=== NEGOTIATION EMAIL LINTER &amp; TONE AUDITOR ===

[DRAFT-1] Aggressive &amp; bluffing draft (DO NOT SEND)
  Words: 38 | Score: 0/100 | Verdict: REVISE_BEFORE_SENDING
  - [REQUIRED] HAS_APPRECIATION: Missing appreciation/enthusiasm opener (recruiter must feel you genuinely want to join).
  - [CRITICAL] NO_ULTIMATUM: Contains ultimatum or aggressive demand wording — damages goodwill immediately.
  - [CRITICAL] NO_BLUFF_RISK: Contains vague/bluffing red-flag phrasing that triggers recruiter skepticism.
  - [REQUIRED] CONCRETE_LEVER_OR_DECISION: Too vague: name the concrete lever (sign-on, RSU, base, deadline extension) or state your decision clearly.
  - [REQUIRED] COLLABORATIVE_NOT_APOLOGETIC: Either lacks collaborative framing or sounds overly apologetic ("sorry to bother").

[DRAFT-2] Polite competing-offer counter email (TARGET STANDARD)
  Words: 117 | Score: 100/100 | Verdict: READY_TO_SEND
  Issues: NONE (clean, polite, collaborative, zero bluff risk)

[DRAFT-3] Too vague &amp; overly apologetic draft (weak signal)
  Words: 36 | Score: 65/100 | Verdict: REVISE_BEFORE_SENDING
  - [REQUIRED] CONCRETE_LEVER_OR_DECISION: Too vague: name the concrete lever (sign-on, RSU, base, deadline extension) or state your decision clearly.
  - [REQUIRED] COLLABORATIVE_NOT_APOLOGETIC: Either lacks collaborative framing or sounds overly apologetic ("sorry to bother").

[DRAFT-4] Graceful decline email after accepting another offer
  Words: 74 | Score: 100/100 | Verdict: READY_TO_SEND
  Issues: NONE (clean, polite, collaborative, zero bluff risk)</div>

<h3>4. Tuyệt đối không nói dối về offer khác — cách người ta phát hiện và cái giá thật</h3>
<p>Có một nguyên tắc sắt đứng trên mọi kỹ thuật thương lượng: <strong>tuyệt đối không bịa ra offer bạn không có, và không thổi phồng con số trên offer thật</strong>. Không chỉ vì đạo đức nghề nghiệp, nói dối về offer còn là một nước cờ cực dở về mặt xác suất — bạn vừa thấy ở Demo 2 rằng chỉ cần rủi ro bị phát hiện/rút offer ở mức 30%, giá trị kỳ vọng lập tức tụt từ <code>+$6,250</code> xuống <code>-$3,500</code>. Dưới đây là năm cách trò "nổ" offer sụp đổ ngoài đời thật ở các hãng khu vực và big tech:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hội đồng đãi ngộ yêu cầu số liệu chi tiết hoặc bản tóm tắt che tên</div><div class="lz-nsub">Khi recruiter xin ngoại lệ sát trần dải lương, bộ phận đãi ngộ thường hỏi chi tiết từng ngăn — và ở một số nơi có thể yêu cầu bản tóm tắt văn bản đã che thông tin nhạy cảm. Offer bịa sập ngay tại chỗ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sai cấu trúc gói — recruiter nhìn 5 giây là nhận ra</div><div class="lz-nsub">Recruiter chuyên nghiệp thuộc lòng cách trả lương của các đối thủ ngang hàng (kiểu thưởng tháng, lịch vest RSU, dải new grad vs mid). Khai một con số base vô lý hoặc lịch vest tự nghĩ ra làm mất sạch uy tín ngay lập tức.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vòng tròn tuyển dụng khu vực rất nhỏ</div><div class="lz-nsub">Ở các trung tâm như Singapore hay TP.HCM, recruiter và trưởng nhóm kỹ thuật chuyển qua lại giữa đúng vài hãng lớn. Bị gắn mác thiếu trung thực ở khâu offer có thể theo tên bạn qua nhiều mùa tuyển.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bị "bắt bài" (Calling your bluff)</div><div class="lz-nsub">Nếu bạn bịa một offer cao vô lý, Công ty A có thể bình tĩnh chúc mừng: "Mức đó vượt xa khung bên mình, bạn nên nhận Công ty B nhé." Lúc đó bạn chẳng có Công ty B nào cả và rơi vào cảnh quay lại xin ký trong ê chề.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Phủ quyết vì mất niềm tin (Trust Veto)</div><div class="lz-nsub">Văn hoá big tech coi trọng sự trung thực rất nặng (ví dụ nguyên tắc <em>Earn Trust</em> của Amazon). Đánh mất niềm tin ở phút chót có thể khiến công ty rút offer (offer rescind) ngay cả khi bạn đã qua sạch mọi vòng kỹ thuật.</div></div></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — phóng đại trạng thái vòng phỏng vấn thành "offer cạnh tranh".</strong> Đừng bao giờ gọi một cuộc gọi sàng lọc vòng đầu là "đang có offer", và đừng coi lời kể lương của một người bạn là "gói cạnh tranh của mình". Hãy dùng đúng nhãn trung thực cho từng mốc: <em>"in final-round interviews"</em> (đang phỏng vấn vòng cuối), <em>"received a verbal offer pending written details"</em> (đã có offer miệng, chờ văn bản), hoặc <em>"holding a written offer"</em> (đã cầm thư mời văn bản). Sự chính xác tạo ra niềm tin ngay lập tức.</p></div>

<h3>5. Nếu… thì sao? và góc kẻ xấu / bẫy tâm lý trên bàn thương lượng</h3>
<p><strong>Nếu Công ty A trả lời "Cảm ơn bạn đã hỏi, nhưng đây đã là mức tốt nhất và cuối cùng của bên mình" thì sao?</strong> Đừng hoảng và cũng đừng ngại — thương lượng lịch sự an toàn <em>chính vì</em> câu trả lời "không" là kết quả hoàn toàn bình thường. Hãy dành 24 giờ so lại tổng đãi ngộ 4 năm và đà phát triển nghề nghiệp của A với các lựa chọn khác. Nếu A vẫn vượt ngưỡng bạn mong muốn, trả lời thật vui vẻ: <em>"Thank you for checking with the team — I appreciate your transparency. I am still very excited about the role and would love to move forward and sign."</em> Không ai để bụng một câu hỏi lịch sự, có cơ sở rồi chấp nhận câu trả lời gọn gàng cả.</p>

<p><strong>Nếu Recruiter A đòi gửi file PDF thư mời của Công ty B để kiểm chứng thì sao?</strong> Trước tiên, kiểm xem thư mời của B có điều khoản bảo mật cấm chia sẻ nguyên văn hay không. Bạn <strong>không</strong> cần vi phạm bảo mật để chứng minh mình trung thực: hãy đáp lịch sự bằng tiếng Anh, <em>"To respect the other company&#39;s confidentiality agreement, I cannot forward the full letter, but I am happy to share the exact compensation breakdown (base, target bonus, sign-on, and 4-year RSU grant) in writing — or share a redacted snippet showing only the numbers if your compensation team strictly requires it."</em> (Để tôn trọng thoả thuận bảo mật của bên kia, mình không thể chuyển tiếp nguyên thư mời, nhưng mình sẵn sàng ghi rõ từng khoản đãi ngộ — hoặc gửi đoạn ảnh chụp đã che tên/thông tin mật nếu hội đồng đãi ngộ thật sự bắt buộc).</p>

<p><strong>Nếu lỡ ký Offer A rồi mà hai tuần sau Offer B trong mơ mới tới (rút kèo — reneging) thì sao?</strong> Hãy dừng lại cân đủ cái giá. Về pháp lý, điều khoản hợp đồng và báo trước phụ thuộc luật lao động nơi đó và văn bản bạn đã ký (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>). Về nghề nghiệp, lật kèo sau khi đã ký gần như chắc chắn đóng cửa với Công ty A và trưởng nhóm đó trong nhiều năm. Đó <strong>chính là lý do</strong> Mục 2 nhấn mạnh việc đồng bộ lịch và xin gia hạn hạn chót <em>trước khi ký</em> — bỏ 5 phút gửi Mẫu 1 và Mẫu 2 để không bao giờ tự dồn mình vào thế phải rút kèo.</p>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu &amp; chiêu ép tâm lý — "Exploding Offer" (offer bốc hơi trong 24–48 giờ), trò ép nêu số sớm và dịch vụ môi giới đòi phí:</strong> Hãy cảnh giác ba chiêu hay đánh vào tâm lý lo âu của sinh viên/fresher: (1) <strong>Exploding offer (offer hạn ngắn bất thường)</strong> — công ty ép hạn ký 24–48 giờ ("5 giờ chiều mai không ký là huỷ") cốt để bạn không kịp phỏng vấn xong bên khác. Cách hoá giải: giữ bình tĩnh, gửi email lịch sự xin gia hạn hợp lý 3–5 ngày làm việc để đọc kỹ hợp đồng; tổ chức kỹ thuật đàng hoàng hiếm khi trừng phạt một đề nghị chín chắn. (2) <strong>Ép neo giá sớm</strong> — ép bạn khai mức trợ cấp OJT hiện tại ngay cuộc gọi đầu để neo offer xuống sát đáy. Hãy khéo léo kéo cuộc nói chuyện về đúng dải cấp bậc của vị trí đang tuyển. (3) <strong>Cò môi giới / "chuyên gia thương lượng" thiếu đạo đức</strong> đòi thu phí trước, hứa "chắc chắn kéo tăng 40%", hoặc xúi bạn sửa file PDF tạo offer giả. Làm giả thư mời là hành vi gian lận và có thể khiến bạn bị đuổi việc ngay lập tức hoặc bị đưa vào danh sách chặn vĩnh viễn. Luôn đối chiếu tên miền email recruiter trên cổng chính thức (<code>amazon.jobs</code>, <code>careers.google.com</code>, <code>jobs.careers.microsoft.com</code>, <code>careers.shopee.sg</code>, <code>grab.careers</code>), không gửi tài liệu mật bừa bãi và không bao giờ trả phí cho ai để "chạy lương".</p></div>

<h3>6. Ở công ty làm thế nào</h3>
<p>Hiểu rõ chuyện gì xảy ra phía sau hậu trường sẽ làm bay biến 90% cảm giác hồi hộp trước khi bấm gửi email:</p>
<ul>
<li><strong>Recruiter là đồng minh đi xin ngân sách cùng bạn, không phải đối thủ:</strong> Khi offer đã được duyệt (sau chuỗi đánh giá chuẩn hoá và hội đồng tuyển dụng như mô tả trên trang chính thức <em>How we hire</em> của Google và Amazon), công ty đã đầu tư hàng chục giờ làm việc của kỹ sư cho bạn. Mục tiêu của recruiter là chốt bạn vào làm êm đẹp trong đúng khung cho phép.</li>
<li><strong>Hội đồng đãi ngộ duyệt bằng hồ sơ văn bản:</strong> Ngưỡng duyệt nội bộ cụ thể khác nhau tuỳ hãng và từng năm (và không công bố công khai), nhưng nguyên tắc chung là recruiter phải nộp một bản trình bày ngắn kết hợp ba thứ: độ mạnh phiếu chấm phỏng vấn, cấp bậc đã chốt (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>), dữ liệu offer cạnh tranh thật nếu có, và tín hiệu chắc chắn rằng nếu đạt mức đó bạn sẽ ký ngay.</li>
<li><strong>Gói gọn trong 1–2 lượt trao đổi sạch sẽ:</strong> Gom toàn bộ câu hỏi và đề nghị vào <strong>một</strong> email mạch lạc thay vì quay lại 4–5 lần kiểu "à quên còn thêm mục này nữa…". Kéo co lắt nhắt làm mệt trưởng nhóm và phát tín hiệu thiếu quyết đoán.</li>
<li><strong>Chưa có gì chốt cho tới khi thư mời bản cập nhật tới hộp thư:</strong> Con số báo miệng qua điện thoại là tin vui, nhưng hãy luôn chờ file PDF hoặc offer mới trên cổng tuyển dụng rồi mới ký và từ chối bên kia — sau đó bước sang kiểm tra lý lịch, người tham chiếu và bàn giao việc cũ thật đẹp (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>).</li>
</ul>

<h3>7. Phỏng vấn viên và recruiter sẽ hỏi</h3>
<p>Các câu hỏi ở giai đoạn thương lượng chủ yếu đến từ recruiter và hiring manager (trưởng nhóm tuyển dụng), tăng dần theo cấp bậc:</p>
<ol>
<li><strong>Cấp Intern / OJT — "Bạn có đang phỏng vấn nơi nào khác không, và mức trợ cấp thực tập này có ổn với bạn không?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Dạ em đang hoàn tất thêm một vòng phỏng vấn OJT nữa trong tuần này để chọn nơi phù hợp nhất về kỹ thuật. Em cảm ơn bên mình đã báo rõ trợ cấp — anh/chị cho em hỏi thêm về đội/dự án em sẽ tham gia và xác nhận thời gian khớp lịch OJT của trường được không ạ?"</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Tiêu chí số 1 để bạn chọn giữa hai nơi thực tập là gì?" → Nhấn mạnh việc được làm code production, có review code, đúng mảng DevOps/backend hoặc AI engineering và có mentor thay vì chênh lệch nhỏ về trợ cấp.</li>
  <li><em>Lỗi hay gặp:</em> Đòi mặc cả gay gắt một mức trợ cấp cố định cho cả khoá intern như thể đang thương lượng lương senior, hoặc giấu lịch OJT tới sát phút chót mới báo.</li>
  </ul>
</li>
<li><strong>Cấp New Grad / 0–1 năm — "Bạn có offer cạnh tranh nào không, và mức nào sẽ khiến bạn chốt ký với bên mình?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Mình thật sự rất thích đội bên bạn — đây là lựa chọn số 1 của mình. Thành thật mà nói mình cũng đang cầm một offer văn bản khác với cấu trúc [nêu đúng số thật]. Nếu bên mình có thể thu hẹp bớt khoảng cách đó qua thưởng gia nhập Năm 1 hoặc gói RSU ban đầu, mình sẵn sàng ký ngay."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao bạn vẫn ưu tiên đội mình dù bên kia trả cao hơn?" → Nêu chi tiết kỹ thuật thật từ các buổi phỏng vấn (kiến trúc, mentor, quy mô bài toán) để lý do nghe chân thật chứ không sáo rỗng.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời chung chung "em muốn lương cao hơn" mà không chỉ ra đòn bẩy cụ thể lẫn cam kết ký nếu đạt mức đề xuất.</li>
  </ul>
</li>
<li><strong>Cấp 1–2 năm (Từ công ty sản phẩm VN sang công ty khu vực như Shopee/Grab) — "Lương cơ bản bên mình đã gần chạm trần dải cấp bậc này rồi. Bạn có còn cân nhắc không?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Mình hoàn toàn hiểu dải lương cơ bản có trần rõ ràng. Vì phần base đã cố định, không biết bên mình có linh hoạt thêm một khoản sign-on bonus một lần để bù chi phí chuyển vùng và khoản thưởng cuối năm mình phải bỏ lại, hoặc tăng nhẹ gói cổ phiếu ban đầu không?"</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu thêm sign-on bonus, bạn có thoải mái với điều khoản hoàn trả 12 tháng không?" → Hỏi rõ hoàn trả trừ dần hay toàn bộ, theo gross hay net (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a>) trước khi gật đầu.</li>
  <li><em>Lỗi hay gặp:</em> Cứ khăng khăng đòi đẩy base vượt trần dải lương thay vì chuyển hướng mượt sang sign-on và RSU.</li>
  </ul>
</li>
<li><strong>Cấp 3+ năm (Big Tech toàn cầu) — "Vì sao bạn cho rằng phạm vi đóng góp của mình xứng đáng mức đãi ngộ cao hơn hoặc xem xét lại cấp bậc?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Ngoài offer cạnh tranh bằng văn bản từ [Công ty B], trong các vòng phỏng vấn mình đã chia sẻ kinh nghiệm tự chủ độ tin cậy hệ thống production và kiểm soát chi phí đầu-cuối. Mình muốn hỏi xem tín hiệu phỏng vấn của mình có nằm gần ngưỡng trên của dải cấp bậc không — và liệu có dư địa điều chỉnh gói RSU 4 năm không?"</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu cấp bậc giữ nguyên ở dải hiện tại, bạn nhìn nhận cơ hội phát triển dài hạn ở đây thế nào?" → Trao đổi về lộ trình lên cấp rõ ràng, độ khó bài toán và chu kỳ cấp thêm cổ phiếu refresher (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>).</li>
  <li><em>Lỗi hay gặp:</em> Đòi nâng cấp bậc chỉ dựa trên số năm đi làm mà không gắn với tín hiệu phỏng vấn hay phạm vi tác động thực tế.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-9-3-thuong-luong/01-competing-offer-leverage-evaluator.mjs</code> trên máy bạn và kiểm dòng <code>Unit tests: OK 6/6</code>. Do kiểm thử đơn vị chạy trên bộ fixture cố định riêng, bạn có thể thoải mái thêm kịch bản thứ 5 vào mảng <code>SCENARIOS</code> mô phỏng mục tiêu 2 năm tới của chính bạn (ví dụ hai offer giả định từ hai công ty sản phẩm khu vực) rồi xem script gợi ý phương án bù không cộng trùng nào.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-9-3-thuong-luong/02-timeline-sync-and-ev-simulator.py</code> (hoặc <code>python3</code> đã cài <code>numpy</code>). Thử đổi <code>offer_a_days_left</code> từ <code>5</code> thành <code>2</code> (kịch bản exploding offer!) để xem <code>status</code> và <code>extension_needed</code> đổi ra sao; tiếp theo thử giảm <code>p_rescind</code> của <code>S4_BLUFF</code> xuống <code>0.15</code> để tự thấy rằng ngay cả khi rủi ro bị rút offer giảm một nửa, nói dối vẫn thua xa thương lượng trung thực có offer thật (bộ kiểm thử cố định vẫn chạy xanh).</li>
<li>Chạy <code>node chay/pvbt-9-3-thuong-luong/03-negotiation-email-linter.mjs</code> và xác nhận <code>Unit tests: OK 7/7</code>. Tự viết một bản email thương lượng bằng tiếng Anh dài 100–140 từ (dựa trên Mẫu 3 cho một offer cạnh tranh giả định), thêm vào mảng <code>DRAFTS</code>, chạy lại và sửa cho tới khi đạt <code>100/100</code> cùng trạng thái <code>READY_TO_SEND</code>.</li>
<li>Đọc to các câu thoại tiếng Anh "mua 24 giờ" và câu thoại né neo giá sớm ở cuối Mục 3 hai lượt với tốc độ chậm, rõ (ghi âm bằng điện thoại như thói quen ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-3-luyen">Bài 8.3</a>) và lưu bộ mẫu email cá nhân vào thư mục Chương 9 để dùng ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Bài 9.6</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 và Demo 2 chạy xanh <code>Unit tests: OK 6/6</code>, Demo 3 chạy xanh <code>Unit tests: OK 7/7</code>, email tiếng Anh tự viết của bạn qua được <code>03-negotiation-email-linter.mjs</code> với kết quả <code>READY_TO_SEND</code> (<code>&gt;= 85/100</code> và không có cờ lỗi <code>CRITICAL</code>), và bạn có một đoạn ghi âm 30 giây đọc bình tĩnh các câu thoại ứng biến qua điện thoại.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Competing Offer (offer cạnh tranh)</span><span class="v">Một thư mời nhận việc có thật (tốt nhất bằng văn bản) từ công ty ngang hàng trong cùng khung thời gian, đóng vai trò bằng chứng thị trường khách quan.</span></div>
<div class="kv"><span class="k">Counter-Proposal (đề xuất điều chỉnh)</span><span class="v">Đề nghị lịch sự, nêu rõ con số hoặc ngăn đãi ngộ cần cân chỉnh (sign-on, RSU, base trong dải, ngày bắt đầu) sau khi đọc offer ban đầu bằng văn bản.</span></div>
<div class="kv"><span class="k">Timeline Synchronization (đồng bộ lịch phỏng vấn)</span><span class="v">Cách phối hợp xin gia hạn hạn chót và đẩy nhanh vòng cuối để hai hay nhiều offer về đích trong cùng khung 1–2 tuần.</span></div>
<div class="kv"><span class="k">Compensation Band (dải đãi ngộ theo cấp bậc)</span><span class="v">Khung lương nội bộ phê duyệt sẵn cho một cấp bậc kỹ sư tại một thành phố; lương cơ bản rất hiếm khi vượt trần dải này.</span></div>
<div class="kv"><span class="k">Compensation Committee (hội đồng đãi ngộ)</span><span class="v">Bộ phận nội bộ xét duyệt các đề nghị điều chỉnh gói offer dựa trên độ mạnh phiếu chấm phỏng vấn và dữ liệu offer cạnh tranh thật.</span></div>
<div class="kv"><span class="k">Exploding Offer (offer hạn ngắn bất thường)</span><span class="v">Offer ép hạn ký quá gấp (ví dụ 24–48 giờ) nhằm gây áp lực tâm lý để ứng viên ký ngay trước khi kịp hoàn tất vòng phỏng vấn ở hãng khác.</span></div>
<div class="kv"><span class="k">Offer Rescind (rút lại offer)</span><span class="v">Hành động công ty thu hồi thư mời đã gửi — cực hiếm khi bạn thương lượng lịch sự, nhưng là rủi ro rất lớn nếu bị phát hiện bịa offer giả.</span></div>
<div class="kv"><span class="k">Reneging (rút kèo sau khi đã ký)</span><span class="v">Huỷ nhận việc sau khi đã ký offer chính thức; nhạy cảm về hợp đồng và gần như chắc chắn đóng cửa quan hệ dài hạn với công ty đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thương lượng lịch sự dựa trên bằng chứng là bước bình thường ở công ty khu vực và big tech — hãy xem recruiter là đồng minh cần số liệu văn bản rõ ràng để bảo vệ hồ sơ của bạn trước hội đồng đãi ngộ.</li>
<li>Chọn đúng đòn bẩy theo vị thế: thực tập OJT tập trung vào dự án/mentor/lịch trường; một offer duy nhất chỉ nên hỏi nhẹ theo chi phí chuyển việc; có offer cạnh tranh bằng văn bản mới mở khoá mạnh hai ngăn sign-on và RSU.</li>
<li>Đồng bộ lịch phỏng vấn từ sớm: xin gia hạn ngắn lịch sự ở Offer A đồng thời đẩy nhanh tiến độ ở Công ty B để tránh thương lượng mù hoặc rơi vào cảnh phải rút kèo sau khi ký.</li>
<li>Phép toán Giá trị kỳ vọng trên NumPy chứng minh sự trung thực thắng áp đảo: bịa offer giả đẩy giá trị kỳ vọng xuống âm nặng ngay khi xác suất kiểm chứng/rút offer bật lên.</li>
<li>Với người yếu tiếng Anh, hãy dùng câu thoại "mua 24 giờ" khi nhận cuộc gọi bất ngờ rồi gửi email ngắn gọn đã chạy linter kiểm giọng (cảm ơn → dữ kiện thật → đòn bẩy cụ thể → kết lịch sự) — và luôn từ chối offer còn lại thật đẹp để giữ cầu nối dài lâu.</li>
<li>Học tiếp <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>: mọi việc ngay sau khi ký — kiểm tra lý lịch (background check), người tham chiếu, thời gian báo trước và bàn giao nghỉ việc cũ cho đẹp.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức của Google mô tả đánh giá chuẩn hoá, hội đồng tuyển dụng và giai đoạn offer.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Hướng dẫn chính thức của Amazon từ vòng phỏng vấn tới đánh giá tổng hợp và trao đổi thư mời.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Trang chính thức của Microsoft về quy trình phỏng vấn, phối hợp với recruiter và khâu offer.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Singapore</span><span class="lc-sub">Cổng tuyển dụng chính thức tại Singapore để kiểm vị trí thật và đối chiếu tên miền email recruiter.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Cẩm nang cộng đồng uy tín có mục thực tế về cách đọc offer big tech và nguyên tắc thương lượng lịch sự.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — After you sign: background checks, references, start dates, leaving your current job well|||9.4 — Sau khi ký: kiểm tra lý lịch, người tham chiếu, ngày bắt đầu, nghỉ việc cũ cho đẹp",
      slug: "pvbt-9-4-sau-offer",
      type: "LESSON",
      isFreePreview: true,
      description: "Quy trình sau khi ký offer ở công ty khu vực và big tech: vượt kiểm tra lý lịch không lệch hồ sơ, chuẩn bị người tham chiếu, tính ngược ngày bắt đầu theo thời gian báo trước bằng NumPy, và bàn giao nghỉ việc cũ chuyên nghiệp để giữ quan hệ dài lâu.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Offers, compensation and moving abroad</span>
<h2>Signing the offer is not Day 1 — pass the background check, line up references, time your notice period, and leave your old job cleanly</h2>
<p class="lead">By the time you finish <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Lesson 9.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Lesson 9.2</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>, you know how to unpack a multi-year offer, evaluate RSUs, and negotiate politely in English. Many candidates celebrate too early the second they click "Sign" — and then stumble in the weeks between signing and Day 1. After this lesson, you will assemble a mismatch-free background-check document vault, prepare references without blindsiding them, model your safe start-date timeline with Python/NumPy, and run a 4-gate resignation and handover checklist that protects your legal standing and long-term reputation.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. Why signing is a conditional checkpoint — the 6-stage post-signing window</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 — Reading and negotiating an offer</a> (and work email structure in <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Technical English at Work 4.1</a>): always get the offer in writing before quitting, verify probation limits and contract types, and respect NDA/IP clauses. This lesson does <strong>not</strong> repeat domestic gross/net math or basic offer reading; it focuses entirely on what happens <strong>after you sign</strong> at regional product companies and global big tech — where independent background checks, formal references, work passes, and structured handovers sit between your signature and your first paycheck.</p></div>

<p><strong>Everyday analogy:</strong> treat changing jobs like a <strong>blue-green deployment cutover</strong> on a production server. You never delete the running old container the instant a new build finishes compiling; you first deploy the new container, run health checks and smoke tests, verify traffic can switch cleanly, and only then drain and stop the old instance. Signing a big-tech offer letter is just the build finishing — almost every offer letter is a <strong>conditional offer</strong> subject to passing background verification (and receiving work-pass approval if relocating abroad).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Conditional Offer Signed</span><span class="lz-d">You sign the written offer. Keep your resignation in your pocket and pause active interviews only once terms are in writing.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Background &amp; Reference Check</span><span class="lz-d">An independent screening vendor verifies your identity, education, past employment dates/titles, and references.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Work Pass Clearance (if relocating)</span><span class="lz-d">Immigration counsel files your work pass (e.g., Singapore Employment Pass — official links in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a>).</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">All-Clear Email → Resign</span><span class="lz-d">Only after written confirmation that screening (and work pass) cleared do you talk to your current manager 1:1 and submit notice.</span></div>
<div class="lz-step"><span class="lz-k">Stage 5</span><span class="lz-t">Notice Period &amp; Handover</span><span class="lz-d">Serve your full contractual notice, write a runbook-grade handover doc, transfer ownership, and return company assets cleanly.</span></div>
<div class="lz-step"><span class="lz-k">Stage 6</span><span class="lz-t">Rest Buffer &amp; Day 1</span><span class="lz-d">Take 5–7 days to reset mentally, settle housing/flights if relocating, and walk into onboarding fresh.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — submitting your resignation email the morning after signing the offer.</strong> If the third-party screening vendor hits a three-week delay verifying an old university record, or if a work pass takes longer than expected, you can end up unemployed in the gap with no income — or worse, with a rescinded offer if an unresolved discrepancy blocks clearance. Wait for the recruiter's written confirmation that contingencies are cleared before handing in notice.</p></div>

<h3>2. Background checks: what screening vendors verify and how to build a zero-mismatch document vault</h3>
<p><strong>Everyday analogy:</strong> a background check works like <strong>airport immigration comparing your passport against your boarding pass</strong>. The officer is not judging whether you are a great engineer — the hiring committee already decided that. The screening vendor simply checks whether every date, title, employer name, and degree you declared matches official records. Even an innocent typo or a three-month memory guess puts your file into manual review and stalls your start date.</p>

<p>Regional tech companies and big tech rarely run verification inside the hiring team; they contract an independent third-party screening vendor. Depending on the country and local privacy law, five areas are commonly verified:</p>

<table>
<thead>
<tr><th>Screening Area</th><th>What Vendors Typically Verify</th><th>Official Proof to Keep Ready</th><th>Common Student / Junior Mistake</th></tr>
</thead>
<tbody>
<tr><td><strong>Identity</strong></td><td>Full legal name (including diacritics/order), date of birth, national ID or passport number.</td><td>Valid national ID (CCCD) and passport (with plenty of validity remaining if relocating).</td><td>Mixing name order across CV, offer letter, and passport (e.g., dropping middle name inconsistently).</td></tr>
<tr><td><strong>Education</strong></td><td>University name, major, attendance dates, graduation status or expected graduation date.</td><td>Official transcript, student enrollment/expected-graduation letter, or degree certificate.</td><td>Writing "Graduated" on a CV when final thesis or credits are not officially conferred yet.</td></tr>
<tr><td><strong>Employment History</strong></td><td>Legal company name, official contract title, start and end month/year, eligibility for rehire (where allowed).</td><td>Signed employment contract or OJT internship agreement, payslips/tax receipts, completion or termination letter.</td><td>Inflating "Software Engineering Intern" into "Backend Tech Lead", or guessing start/end months off by 3+ months.</td></tr>
<tr><td><strong>Personal vs Paid Work</strong></td><td>Distinguishing verifiable payroll employers from independent projects or university capstones.</td><td>Clear labeling in your CV and screening form; public repo/live URL if asked as portfolio evidence.</td><td>Entering a personal website (<code>notes.example</code>) or school capstone (<code>LabFlow</code>) inside the "Paid Employers" form section, where the vendor looks for an HR payroll department that does not exist.</td></tr>
<tr><td><strong>Compliance &amp; Right to Work</strong></td><td>Criminal record check (where permitted by local law) and legal authorization to work in the target country.</td><td>Local police clearance certificate (when requested by the vendor/authority) and citizenship/visa documentation.</td><td>Assuming a screening vendor will wait indefinitely without submitting requested local certificates on time.</td></tr>
</tbody>
</table>

<p>Start building a permanent <strong>Document Vault</strong> during your internship and keep updating it every time you finish an internship or change jobs. Keeping clean PDFs takes ten minutes today and saves weeks of panic two years from now:</p>

<pre><code class="language-text">career-document-vault/
  01-identity/
    passport-scan-color.pdf           # Check expiry date early if targeting regional/global roles
    national-id-scan.pdf
  02-education/
    university-transcript.pdf         # Updated each term until graduation
    enrollment-or-degree.pdf          # Match exact legal English university &amp; major name
  03-employment/
    2026-company-a-ojt-agreement.pdf
    2026-company-a-ojt-completion.pdf
    2027-company-b-contract.pdf       # Exact title + start date + legal entity name
    2027-company-b-resignation-ack.pdf
    2027-company-b-tax-or-payslips/   # Backup proof if an old startup shuts down later
  04-references/
    referee-contacts-approved.txt     # Name, role, company, email, phone, date permission granted</code></pre>

<h4>Run it step by step (Demo 1): Background-check consistency auditor</h4>
<p>Run <code>node chay/pvbt-9-4-sau-offer/01-background-check-diff-auditor.mjs</code> on your machine. The script compares CV claims, screening-form flags, and official proof records across three synthetic candidate profiles (matching Minh's university/OJT context) and catches six real screening blockers:</p>

<pre><code class="language-javascript">// chay/pvbt-9-4-sau-offer/01-background-check-diff-auditor.mjs
// Audits consistency between CV, background check form, and official documents.
// All records below are SYNTHETIC examples for learning how screening checks work.

function parseYM(ym) {
  const parts = ym.split('-').map(Number);
  return parts[0] * 12 + (parts[1] - 1);
}

function monthDiff(ymA, ymB) {
  return Math.abs(parseYM(ymA) - parseYM(ymB));
}

function normalizeText(s) {
  return String(s || '').trim().toLowerCase();
}

function isTitleInflated(cvTitle, officialTitle) {
  const cv = normalizeText(cvTitle);
  const off = normalizeText(officialTitle);
  if (cv === off) return false;
  const seniorWords = ['lead', 'senior', 'architect', 'manager', 'principal', 'head'];
  const juniorWords = ['intern', 'trainee', 'fresher', 'student'];
  const cvHasSenior = seniorWords.some((w) =&gt; cv.includes(w));
  const offHasJunior = juniorWords.some((w) =&gt; off.includes(w));
  if (cvHasSenior &amp;&amp; offHasJunior) return true;
  if (cvHasSenior &amp;&amp; !seniorWords.some((w) =&gt; off.includes(w))) return true;
  return false;
}

export function auditCandidateRecord(record) {
  const flags = [];

  for (const item of record.entries) {
    if (item.category === 'EMPLOYMENT') {
      if (item.isPersonalOrSchoolProject) {
        flags.push({
          code: 'PERSONAL_PROJECT_AS_EMPLOYER',
          entry: item.name,
          detail: 'Listed under paid employment instead of Projects; screening vendor cannot verify payroll.'
        });
      }
      if (item.docStatus !== 'READY') {
        flags.push({
          code: 'MISSING_DOCUMENT',
          entry: item.name,
          detail: 'Missing official proof (contract, payslip, or completion letter).'
        });
      }
      if (item.officialStart &amp;&amp; item.cvStart &amp;&amp; monthDiff(item.cvStart, item.officialStart) &gt; 1) {
        flags.push({
          code: 'DATE_MISMATCH',
          entry: item.name,
          detail: 'Start date differs by ' + monthDiff(item.cvStart, item.officialStart) + ' months (' + item.cvStart + ' vs ' + item.officialStart + ').'
        });
      }
      if (item.officialEnd &amp;&amp; item.cvEnd &amp;&amp; monthDiff(item.cvEnd, item.officialEnd) &gt; 1) {
        flags.push({
          code: 'DATE_MISMATCH',
          entry: item.name,
          detail: 'End date differs by ' + monthDiff(item.cvEnd, item.officialEnd) + ' months (' + item.cvEnd + ' vs ' + item.officialEnd + ').'
        });
      }
      if (item.officialTitle &amp;&amp; isTitleInflated(item.cvTitle, item.officialTitle)) {
        flags.push({
          code: 'TITLE_INFLATION',
          entry: item.name,
          detail: 'CV title "' + item.cvTitle + '" exaggerates contract title "' + item.officialTitle + '".'
        });
      }
      if (item.isCurrentEmployer &amp;&amp; !item.doNotContactYet) {
        flags.push({
          code: 'CURRENT_EMPLOYER_CONTACT_RISK',
          entry: item.name,
          detail: 'Did not mark "Do not contact current employer yet"; HR at current job may learn before resignation.'
        });
      }
    }

    if (item.category === 'EDUCATION') {
      if (item.docStatus !== 'READY') {
        flags.push({
          code: 'MISSING_DOCUMENT',
          entry: item.name,
          detail: 'Missing official transcript, student verification letter, or degree certificate.'
        });
      }
      if (item.cvStatus === 'GRADUATED' &amp;&amp; item.officialStatus !== 'GRADUATED') {
        flags.push({
          code: 'DEGREE_STATUS_MISMATCH',
          entry: item.name,
          detail: 'CV claims GRADUATED while official school record is ' + item.officialStatus + '.'
        });
      }
    }
  }

  let verdict = 'CLEAR';
  if (flags.some((f) =&gt; ['TITLE_INFLATION', 'DEGREE_STATUS_MISMATCH', 'PERSONAL_PROJECT_AS_EMPLOYER'].includes(f.code))) {
    verdict = 'HIGH_RISK_DISCREPANCY';
  } else if (flags.length &gt; 0) {
    verdict = 'ACTION_REQUIRED';
  }

  return {
    candidateId: record.candidateId,
    verdict,
    flagCount: flags.length,
    flags
  };
}</code></pre>

<div class="out">=== BACKGROUND CHECK CONSISTENCY AUDIT (SYNTHETIC CASES) ===

Profile : CANDIDATE-A-CLEAN
Verdict : CLEAR (flags: 0)
  [OK] CV, screening form, and proof documents align cleanly.

Profile : CANDIDATE-B-SLOPPY
Verdict : HIGH_RISK_DISCREPANCY (flags: 5)
  [MISSING_DOCUMENT] University B -&gt; Missing official transcript, student verification letter, or degree certificate.
  [DEGREE_STATUS_MISMATCH] University B -&gt; CV claims GRADUATED while official school record is IN_PROGRESS.
  [DATE_MISMATCH] Company X Internship -&gt; Start date differs by 3 months (2025-02 vs 2025-05).
  [TITLE_INFLATION] Company X Internship -&gt; CV title "Backend Tech Lead" exaggerates contract title "Backend Intern".
  [PERSONAL_PROJECT_AS_EMPLOYER] LabFlow Capstone -&gt; Listed under paid employment instead of Projects; screening vendor cannot verify payroll.

Profile : CANDIDATE-C-CONTACT-LEAK
Verdict : ACTION_REQUIRED (flags: 1)
  [CURRENT_EMPLOYER_CONTACT_RISK] Current Product Co. -&gt; Did not mark "Do not contact current employer yet"; HR at current job may learn before resignation.

Unit tests: OK 6/6</div>

<p>Look closely at <code>CANDIDATE-C-CONTACT-LEAK</code>. Everything on their CV was completely truthful, yet one unchecked box on the screening portal — forgetting to select <strong>"Do not contact my current employer"</strong> — can trigger an automated verification email to their current HR department <em>before</em> they have told their manager they are leaving. Most major screening portals let you select "Do not contact current employer" and upload your contract or recent payslips (with sensitive salary figures redacted if permitted by the vendor) instead.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — stretching an internship title or rounding dates on your CV to "look more impressive".</strong> During the interview loop, exaggerating "DevOps Intern" into "DevOps Lead" might slip past a busy interviewer, but the background check verifies your official HR title line by line. A clean "DevOps Intern — built CI/CD smoke-test and automated VPS disk cleanup" passes both the hiring bar and the background check with zero friction.</p></div>

<h3>3. References: picking the right people, asking first, and giving them context</h3>
<p><strong>Everyday analogy:</strong> asking someone to be your reference is like <strong>asking a senior engineer to sign off on a critical pull request</strong>. You never tag a random coworker who has never read your code, and you never surprise them five minutes before a release without linking the diff and explaining what changed.</p>

<p>First, separate two checks that beginners often mix up:</p>
<ul>
<li><strong>Employment Verification (HR fact check):</strong> confirms only objective facts — did you work at Company X from Month A to Month B under Title Y? Usually handled by the screening vendor contacting HR or checking official documents.</li>
<li><strong>Reference Check (work-style conversation):</strong> a recruiter, hiring manager, or vendor calls or emails 2–3 people who directly supervised or collaborated with you to ask about code quality, ownership, communication under pressure, and how you handle feedback.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pick 2–3 people who actually saw your work</div><div class="lz-nsub">As a student/new grad: your internship mentor, a capstone advisor or senior teammate, or a previous internship manager. At 1–3+ years: your former direct manager plus a senior peer or tech lead — never friends or relatives.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ask permission BEFORE submitting their contact</div><div class="lz-nsub">Message them privately first and give them an easy out ("Totally fine if you are swamped right now"). Never let a stranger cold-call your former mentor out of the blue.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Send a 5-line context brief</div><div class="lz-nsub">Share the role title, the company name, the exact dates you worked together, and 2–3 concrete things you shipped together so they recall specific examples rather than giving vague praise.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Close the loop with gratitude</div><div class="lz-nsub">Once the check finishes, message them a brief thank-you note and share your new start date. You may need them again on the next rung of your ladder two years later.</div></div></div>
</div>

<h4>Ready-to-use reference request message (English &amp; Vietnamese)</h4>
<pre><code class="language-text">[ENGLISH — Asking a former OJT mentor or manager]
Subject: Quick request — reference check for Software Engineer role at [Company]

Hi [Name],

Hope you and the team are doing well. I am excited to share that I recently
received an offer for a [Role Title] position at [Company], and they asked
for two professional references as part of their final check.

Because we worked closely on [Project / OJT Module, e.g., CI/CD pipeline &amp;
API testing] during [Month YYYY - Month YYYY], would you feel comfortable
serving as a reference for me? It is usually a 10-minute call or short form.
Totally understand if you are busy this week — no pressure at all.

If you are open to it, please let me know the best email/phone to share,
and I will send over a quick 3-bullet reminder of the work we did together.

Best regards,
[Your Name]

------------------------------------------------------------------------

[VIETNAMESE — Asking a Vietnamese mentor / manager]
Chao anh/chi [Ten],

Em chuc anh/chi va team tuan moi tot lanh. Em nhan tin xin phep anh/chi
mot viec nho: em vua nhan duoc offer cho vi tri [Ten vi tri] tai [Cong ty],
va ben do dang can 2 nguoi tham chieu (reference) cho buoc xac nhan cuoi.

Trong dot [thuc tap OJT / du an X] tu [Thang/Nam] den [Thang/Nam], em duoc
anh/chi truc tiep huong dan phan [viec cu the]. Khong biet anh/chi co tien
lam nguoi tham chieu giup em khong a? Thuong ben tuyen dung se gui form ngan
hoac goi khoang 10 phut. Neu tuan nay anh/chi ban thi khong sao dau a.

Neu anh/chi dong y, cho em xin email/so dien thoai tien lien he nhat, em se
gui them 3 gach dau dong tom tat phan viec em tung lam de anh/chi do mat
thoi gian nho lai. Em cam on anh/chi rat nhieu!</code></pre>

<h3>4. Backward start-date planning and contractual notice periods</h3>
<p><strong>Everyday analogy:</strong> picking a start date is like <strong>booking an international connecting flight</strong>. If Flight 1 lands at 10:00 and you have to pass immigration and re-check luggage, booking Flight 2 at 10:25 looks fast on paper — until a single normal queue makes you miss the whole connection. Smart engineers plan backward from a realistic percentile, not from the luckiest possible day.</p>

<p>Four clocks govern your start date, and you must verify each from its primary source rather than guessing:</p>
<ol>
<li><strong>Background check duration:</strong> varies by how many countries, universities, and past employers need verification.</li>
<li><strong>Work pass / immigration duration (if relocating):</strong> always check official government portals (such as Singapore's Ministry of Manpower at <code>mom.gov.sg</code> — covered in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a>) and your immigration counsel's guidance.</li>
<li><strong>Contractual notice period:</strong> read your <em>actual signed contract or internship agreement</em> and check current local labor law. As a general reference frame in Vietnam under the 2019 Labor Code (Law 45/2019/QH14 — always verify the current official statute and your signed contract with HR): Article 35 sets minimum unilateral employee notice at <strong>45 calendar days</strong> for an indefinite-term contract, <strong>30 calendar days</strong> for a 12–36 month fixed-term contract, and <strong>3 working days</strong> for contracts under 12 months; Article 27 states either party may cancel during probation without prior notice. If you are a university student on OJT, also check your university's minimum OJT duration and evaluation deadline so leaving early does not invalidate your academic credit.</li>
<li><strong>Personal rest and logistics buffer:</strong> reserve 5–7 days (or 7–14 days when relocating abroad) between your last working day and Day 1 so you recover from offboarding, handle housing/banking, and start sharp.</li>
</ol>

<h4>The math of a safe start date: intuition → hand calculation → NumPy verification</h4>
<p><strong>Plain-language rule:</strong> because you do not resign until your background check (and work pass, if any) clears, the safe total waiting time is the <strong>sum</strong> of four sequential blocks rather than overlapping them:</p>
<p><code>T<sub>safe</sub> = T<sub>bg</sub> + T<sub>visa</sub> + T<sub>notice</sub> + T<sub>buffer</sub></code></p>
<p>Where <code>T<sub>bg</sub></code> is background check days, <code>T<sub>visa</sub></code> is work-pass processing days (0 for domestic moves), <code>T<sub>notice</sub></code> is contractual notice days, and <code>T<sub>buffer</sub></code> is your personal rest/logistics buffer. By contrast, a risky candidate who resigns on Day 1 overlaps screening and notice: <code>T<sub>risky</sub> = max(T<sub>bg</sub>, T<sub>notice</sub>) + T<sub>buffer</sub></code>.</p>
<p><strong>Small hand calculation (synthetic domestic job switch):</strong> suppose <code>T<sub>bg</sub> = 14</code> days, <code>T<sub>visa</sub> = 0</code> days, <code>T<sub>notice</sub> = 30</code> days, and <code>T<sub>buffer</sub> = 7</code> days:</p>
<ul>
<li>Safe sequential timeline: <code>14 + 0 + 30 + 7 = 51</code> calendar days.</li>
<li>Risky parallel overlap: <code>max(14, 30) + 7 = 37</code> calendar days.</li>
<li>Difference: <code>51 − 37 = 14</code> extra calendar days — that 14-day margin is the exact insurance premium you pay so you are never left jobless if screening stalls or flags a document.</li>
</ul>

<div class="callout warn"><p><strong>Synthetic assumptions warning:</strong> All day ranges in Demo 2 below (<code>7–14–21</code> days, <code>14–28–56</code> days, etc.) are <strong>100% synthetic illustrative assumptions</strong> used to learn backward scheduling and tail risk (P90/P95). Real screening and government processing times vary widely by company, vendor, season, and country — always confirm realistic estimates with your recruiter and official government portals.</p></div>

<h4>Run it step by step (Demo 2): Backward timeline &amp; Monte Carlo schedule risk simulator (Python + NumPy)</h4>
<p>Run <code>.venv/bin/python chay/pvbt-9-4-sau-offer/02-start-date-timeline-planner.py</code> (or your local Python 3.11+ with <code>numpy</code>). Watch how NumPy reproduces our exact 51-day hand check and then simulates 5,000 random trials across three career-ladder transitions:</p>

<pre><code class="language-python"># chay/pvbt-9-4-sau-offer/02-start-date-timeline-planner.py
# Computes safe start-date lead times and simulates post-signing schedule risk with NumPy.
# All day ranges are SYNTHETIC ILLUSTRATIVE ASSUMPTIONS, not official agency SLAs.

import time
import numpy as np

np.set_printoptions(precision=2, suppress=True)


def deterministic_safe_days(bg_days, visa_days, notice_days, buffer_days):
    # Safe rule: do not resign until background check and work pass (if any) clear.
    return bg_days + visa_days + notice_days + buffer_days


def simulate_scenario(rng, n_trials, bg_tri, visa_tri, notice_days, buffer_days, targets):
    bg = rng.triangular(bg_tri[0], bg_tri[1], bg_tri[2], size=n_trials)
    if visa_tri[2] &gt; 0:
        visa = rng.triangular(visa_tri[0], visa_tri[1], visa_tri[2], size=n_trials)
    else:
        visa = np.zeros(n_trials)
    total = bg + visa + notice_days + buffer_days
    stats = {
        "mean": float(np.mean(total)),
        "p50": float(np.percentile(total, 50)),
        "p90": float(np.percentile(total, 90)),
        "p95": float(np.percentile(total, 95)),
        "hit_rates": {t: float(np.mean(total &lt;= t) * 100.0) for t in targets},
        "samples": total,
    }
    return stats


def print_ascii_histogram(samples, bins=6):
    counts, edges = np.histogram(samples, bins=bins)
    max_c = int(np.max(counts))
    print("Distribution of total days (RELOC-REGIONAL, N=5000, synthetic):")
    for i in range(bins):
        bar_len = int(round((counts[i] / max_c) * 28))
        bar = "#" * bar_len
        pct = (counts[i] / len(samples)) * 100.0
        print(f"  {edges[i]:5.1f} - {edges[i+1]:5.1f} d | {bar:&lt;28} | {counts[i]:4d} ({pct:4.1f}%)")</code></pre>

<div class="out">=== START-DATE BACKWARD TIMELINE &amp; RISK SIMULATOR (SYNTHETIC ASSUMPTIONS) ===
Hand-check (Domestic switch: BG=14d, Visa=0d, Notice=30d, Buffer=7d):
  Safe sequential total = 14 + 0 + 30 + 7 = 51 days
  Risky parallel overlap (resign before BG clears) = max(14, 30) + 7 = 37 days
  Extra safety margin for not resigning early = 14 days

Scenario: OJT-TO-NEWGRAD
  Mean=32.3d | P50=32.0d | P90=36.4d | P95=37.5d
  On-time prob &lt;= 30d:  23.5% | &lt;= 45d: 100.0%
Scenario: DOMESTIC-VN-FT
  Mean=51.0d | P50=51.0d | P90=54.8d | P95=55.8d
  On-time prob &lt;= 45d:   1.2% | &lt;= 60d: 100.0%
Scenario: RELOC-REGIONAL
  Mean=92.2d | P50=91.5d | P90=105.5d | P95=109.2d
  On-time prob &lt;= 75d:   2.5% | &lt;= 105d:  89.0%

Distribution of total days (RELOC-REGIONAL, N=5000, synthetic):
   67.7 -  76.9 d | ####                         |  231 ( 4.6%)
   76.9 -  86.1 d | ####################         | 1244 (24.9%)
   86.1 -  95.3 d | ############################ | 1721 (34.4%)
   95.3 - 104.5 d | ####################         | 1212 (24.2%)
  104.5 - 113.8 d | ########                     |  508 (10.2%)
  113.8 - 123.0 d | #                            |   84 ( 1.7%)

Runtime (1 run, macOS arm64, Python 3.14.6, NumPy 2.5.2): 21.86 ms
Unit tests: OK 6/6</div>

<p>Read those numbers like an SRE looking at latency percentiles (measured on the authoring machine: macOS arm64, Python 3.14.6, NumPy 2.5.2, single run — runtime on your machine will differ). In <code>DOMESTIC-VN-FT</code>, promising a 45-day start date while waiting for screening before giving 30 days' notice only succeeds <strong>1.2%</strong> of the time — whereas asking for 60 days succeeds <strong>100.0%</strong> of the time. In <code>RELOC-REGIONAL</code>, the average is <code>92.2</code> days, yet the right tail stretches past <code>105.5</code> days at P90. Always negotiate your start date around P90 rather than the optimistic minimum — and if screening slips, email your recruiter early using a calm template:</p>

<pre><code class="language-text">Subject: Start date alignment — [Your Name] ([Role Title])

Hi [Recruiter Name],

Thank you for guiding me through the onboarding steps. I wanted to flag a
quick timeline update early so we can keep everything smooth.

Because I plan to submit my formal [30-day] contractual notice right after
receiving written confirmation that the background check [and work pass]
have cleared — and complete a proper handover for my current team — a target
start date of [New Monday Date] gives us a safe buffer without risking a
last-minute reschedule.

Would [New Monday Date] work with the team's onboarding schedule? I am happy
to share progress as soon as each clearance step completes.

Best regards,
[Your Name]</code></pre>

<h3>5. Leaving your current job well: resignation protocol, handover runbook, and keeping relationships</h3>
<p><strong>Everyday analogy:</strong> leaving a job is like <strong>moving out of a rented room</strong>. If you sweep the floor, label every key, and stick a note on the water heater explaining how the switch works, the landlord refunds your deposit on the spot and recommends you to anyone who asks. If you slam the door and leave trash behind, word travels faster than you think — and the Vietnamese and regional tech industry is much smaller than it looks.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 5 · Last Day</span><span class="lz-v"><strong>Gracious farewell note:</strong> send a short, appreciative message on your final afternoon thanking teammates and sharing your personal LinkedIn/email. Never vent grievances in public channels or exit interviews.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Security</span><span class="lz-v"><strong>Clean asset &amp; IP offboarding:</strong> return company laptop, badge, and hardware keys; revoke personal SSH keys/tokens added during work; leave 100% of company source code, databases, and client files behind.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Handover</span><span class="lz-v"><strong>Runbook-grade handover pack:</strong> document system architecture, open PRs/tickets, deploy &amp; cron schedules, rollback caveats, and explicit owner transfer for every recurring job — with zero plaintext passwords or API keys.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Counter-Offer</span><span class="lz-v"><strong>Calm response to retention offers:</strong> expect your manager may ask what would keep you. Stay respectful, stick to the career reasons you decided to move, and avoid emotional back-and-forth.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Notice</span><span class="lz-v"><strong>Manager 1:1 first, then written email:</strong> always tell your direct manager live (in person or video call) before anyone else on the team learns. Immediately follow up with a concise written resignation email to timestamp your notice period.</span></div>
</div>

<div class="note-ct"><strong>Sample engineering tie-in from notes.example:</strong> Think back to two sample production incidents on <code>notes.example</code>: on <strong>10/03/2026</strong>, building the backend with the wrong Dockerfile (Alpine/musl instead of glibc for Prisma) produced a green build and a 7-minute 502 API outage; and on <strong>15/04/2026</strong>, a deploy script pushed live <code>HEAD</code> instead of the pinned commit SHA, leaking 19 undeployed commits. Now imagine handing over a service to a teammate without writing down the exact Dockerfile constraint, the pinned-SHA deploy script, and the weekly VPS disk-cleanup cron job. Your teammate would step on the exact same landmines the week after you leave. A great handover document looks just like an operational runbook!</div>

<h4>Run it step by step (Demo 3): 4-gate offboarding &amp; handover readiness checker</h4>
<p>Run <code>node chay/pvbt-9-4-sau-offer/03-handover-readiness-checker.mjs</code> on your machine. Just like a pre-deploy smoke-test blocks a broken container before cutover, this checker verifies four safety gates before you resign and hand over — including scanning handover notes for leaked secrets or proprietary personal backups:</p>

<pre><code class="language-javascript">// chay/pvbt-9-4-sau-offer/03-handover-readiness-checker.mjs
// Pre-resignation and offboarding readiness auditor (4 safety gates).
// All profiles and fake token strings below are SYNTHETIC demo fixtures.

const REQUIRED_HANDOVER_DOCS = [
  'architecture_overview',
  'active_tickets_and_prs',
  'deploy_and_cron_runbook',
  'ownership_transfer_list',
  'access_revocation_checklist'
];

const FORBIDDEN_PATTERNS = [
  { id: 'RAW_TOKEN', regex: /(ghp_[A-Za-z0-9_]+|sk-[A-Za-z0-9_]+|BEGIN PRIVATE KEY)/ },
  { id: 'ENV_DUMP', regex: /(DB_PASSWORD=|AWS_SECRET_ACCESS_KEY=)/ },
  { id: 'PROPRIETARY_PERSONAL_COPY', regex: /(personal backup|personal usb|personal drive|customer_export[.]csv)/i }
];

export function evaluateExitReadiness(plan) {
  const issues = [];

  // Gate 1: Safe to resign?
  if (!plan.offerSignedInWriting) {
    issues.push({ gate: 'GATE-1-SAFE-TO-RESIGN', msg: 'Offer is not signed in writing yet.' });
  }
  if (!plan.backgroundCheckCleared) {
    issues.push({ gate: 'GATE-1-SAFE-TO-RESIGN', msg: 'Background check has not cleared yet.' });
  }
  if (plan.requiresWorkPass &amp;&amp; !plan.workPassApproved) {
    issues.push({ gate: 'GATE-1-SAFE-TO-RESIGN', msg: 'Work pass / IPA is not approved yet.' });
  }

  // Gate 2: Contractual notice compliance
  if (plan.plannedNoticeDays &lt; plan.contractNoticeDays) {
    issues.push({
      gate: 'GATE-2-NOTICE-COMPLIANCE',
      msg: 'Planned notice (' + plan.plannedNoticeDays + 'd) is shorter than contract requirement (' + plan.contractNoticeDays + 'd).'
    });
  }

  // Gate 3: Handover completeness
  const present = new Set(plan.handoverDocs || []);
  for (const req of REQUIRED_HANDOVER_DOCS) {
    if (!present.has(req)) {
      issues.push({ gate: 'GATE-3-HANDOVER-COMPLETENESS', msg: 'Missing handover section: ' + req });
    }
  }

  // Gate 4: IP &amp; secret hygiene scan
  for (const note of plan.notesAndArtifacts || []) {
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.regex.test(note)) {
        issues.push({
          gate: 'GATE-4-IP-AND-SECRET-HYGIENE',
          msg: 'Blocked [' + pat.id + '] found in artifact: "' + note.slice(0, 60) + '"'
        });
      }
    }
  }

  return {
    profile: plan.profile,
    status: issues.length === 0 ? 'READY_FOR_CLEAN_EXIT' : 'BLOCKED',
    issueCount: issues.length,
    issues
  };
}</code></pre>

<div class="out">=== OFFBOARDING &amp; HANDOVER READINESS CHECKER ===

Profile : PROFILE-1-RUSHED-EXIT
Status  : BLOCKED (issues: 8)
  [GATE-1-SAFE-TO-RESIGN] Background check has not cleared yet.
  [GATE-1-SAFE-TO-RESIGN] Work pass / IPA is not approved yet.
  [GATE-2-NOTICE-COMPLIANCE] Planned notice (20d) is shorter than contract requirement (30d).
  [GATE-3-HANDOVER-COMPLETENESS] Missing handover section: deploy_and_cron_runbook
  [GATE-3-HANDOVER-COMPLETENESS] Missing handover section: ownership_transfer_list
  [GATE-3-HANDOVER-COMPLETENESS] Missing handover section: access_revocation_checklist
  [GATE-4-IP-AND-SECRET-HYGIENE] Blocked [RAW_TOKEN] found in artifact: "Deploy token for teammate: ghp_DEMO_FAKE_TOKEN_NOT_REAL_999"
  [GATE-4-IP-AND-SECRET-HYGIENE] Blocked [PROPRIETARY_PERSONAL_COPY] found in artifact: "Saved customer_export.csv to personal drive for portfolio re"

Profile : PROFILE-2-CLEAN-EXIT
Status  : READY_FOR_CLEAN_EXIT (issues: 0)
  [OK] All 4 exit gates passed. Ready to resign and hand over cleanly.

Unit tests: OK 6/6</div>

<h4>Concise resignation email &amp; 1-page Engineer Handover template</h4>
<pre><code class="language-text">[RESIGNATION EMAIL — Send right after your 1:1 with your direct manager]
Subject: Resignation — [Your Name] (Last Working Day: [DD MMM YYYY])

Hi [Manager Name],

Following our conversation earlier today, I am writing to formally resign
from my position as [Your Title]. In accordance with my [30-day] notice
period, my last working day will be [DD MMM YYYY].

Thank you for your mentorship and for the opportunity to work with the team
on [1-2 key projects]. Over the next [X] weeks, I will focus on completing
a thorough handover document, closing or transferring my open tickets, and
pairing with whoever takes over my modules so the transition is smooth.

Best regards,
[Your Name]

========================================================================

[1-PAGE ENGINEER HANDOVER DOC — Store in the TEAM wiki, NEVER with raw secrets]
1. Ownership &amp; Scope Summary
   - Services / repos I maintain + links to architecture diagrams
2. Active Work (Open PRs, Tickets, Bugs)
   - Ticket ID | Current status | Next concrete step | New owner
3. Operations, Deploy &amp; Scheduled Jobs
   - Exact deploy script / CI workflow + known pitfalls &amp; rollback steps
   - Weekly/daily cron jobs + monitoring dashboards &amp; alert channels
4. Access &amp; Secret Locations (NO plaintext keys!)
   - Where secrets live (team vault / CI secrets) and which admin rotates them
   - External accounts or on-call rotations needing reassignment before Day 0
5. Key Contacts &amp; Context
   - Product owner, QA contact, upstream/downstream service owners</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying company repos, design docs, or sample databases to your personal laptop or Google Drive "to study later".</strong> Even if you wrote every line of that code yourself, it belongs to your employer under your employment contract and NDA/IP terms (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>). Large companies run DLP (Data Loss Prevention) monitors that specifically flag bulk exports or USB copies during an employee's notice period. Keep only your own public projects and high-level STAR stories written in your own words without confidential numbers.</p></div>

<h3>6. What if…? and security / legal traps after signing</h3>
<p><strong>What if the background check hits a snag — for example, a small past company shut down or HR takes weeks to answer?</strong> Do not panic and do not go silent. Reply to the screening vendor and CC your recruiter immediately with alternative official evidence from your Document Vault: your signed contract, termination/completion letter, payslips, tax receipts, or social insurance records. Screening vendors resolve "unresponsive former employer" cases routinely when you supply clean paper trails quickly.</p>

<p><strong>What if your current manager offers a counter-offer (higher salary or a sudden promotion) the day you resign?</strong> Pause and ask yourself why you interviewed elsewhere in the first place. If you were moving to climb from outsourcing to a regional product company, work on larger-scale systems, or enter a stronger engineering culture, a last-minute pay bump rarely fixes the underlying reason — and once you signal you want to leave, trust can be harder to rebuild. Thank them genuinely for valuing your work, stay firm, and keep your exit respectful.</p>

<p><strong>What if the new company announces a hiring freeze or pushes back your start date — or what if you receive a "dream offer" after already signing another offer and consider reneging (backing out)?</strong> On the employer side, rare freezes or delays are exactly why you keep an emergency cash buffer and wait for written clearance before resigning. On your side, <strong>reneging</strong> on a signed offer carries real reputational cost: the team stopped interviewing other finalists and may mark you as ineligible for rehire for years. Before signing, ask for a few extra days to finish active final loops (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Lesson 9.3</a>); only sign once you are genuinely committed.</p>

<div class="callout danger"><p><strong>🕵️ Bad-actor &amp; security angle — fake background-check portals and offboarding credential leaks:</strong> Two distinct security threats peak right after you sign. First, <strong>phishing attackers impersonate background-check and onboarding portals</strong> precisely when candidates are eager to upload national IDs (CCCD), passports, degrees, and bank account details. <strong>Defense:</strong> before uploading any sensitive scan, verify the exact vendor name and portal domain directly with your recruiter over their official company email — and never pay any "screening fee" or install unknown executable files. Second, <strong>sloppy offboarding leaves live credentials behind</strong>: just as the December 2024 Ultralytics PyPI supply-chain attack (documented on <code>blog.pypi.org</code>) showed how exposed workflow tokens compromise production releases, leaving personal GitHub tokens, SSH keys, or shared credentials unrevoked when you leave puts both your former employer and yourself at risk. Always complete an explicit access-revocation checklist with IT/DevOps on your final day.</p></div>

<h3>7. How companies actually do this</h3>
<p>Behind the scenes, big tech and regional product companies split post-signing work across four separate teams so no single bottleneck holds everything together:</p>
<ul>
<li><strong>Recruiting Coordinator &amp; Recruiter:</strong> owns your start date, sends the formal offer packet, and acts as your main point of contact until Day 1 (as outlined on official hiring process pages of Google, Amazon, and Microsoft).</li>
<li><strong>Independent Background Screening Vendor:</strong> runs identity, education, employment, and compliance verification separately from your future manager so personal data stays compartmentalized under privacy laws. Your hiring manager typically sees only "Pass / Pending / Review Needed", not your personal tax slips.</li>
<li><strong>Global Mobility &amp; Immigration Counsel (for cross-border hires):</strong> coordinates work-pass filings, flight bookings, temporary housing, and relocation allowances (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Lesson 9.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a>).</li>
<li><strong>IT Provisioning &amp; Your New Manager:</strong> prepares your laptop, corporate account, buddy assignment, and first-month onboarding roadmap (you can pair this with <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Software Teamwork 8.1 — Onboarding to a large codebase</a> and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-4-phat-trien">8.4 — Feedback, 1:1s and career growth</a>).</li>
</ul>
<p>One long-term truth compounds across your multi-year career ladder (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Outsourcing firm</a> → <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">VN product companies &amp; Shopee/Grab</a> → <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Big Tech</a>): engineers switch companies frequently. The mentor who reviewed your OJT handover at an outsourcing firm today may become a senior engineer at Shopee, Grab, or AWS two years from now — and become the exact referral who puts your CV at the top of the stack.</p>

<h3>8. What interviewers and recruiters will ask</h3>
<p>Post-offer and late-stage recruiter conversations test your maturity, honesty, and operational reliability across four career levels:</p>
<ol>
<li><strong>Intern / OJT level — "When does your university OJT term start and end, and can you provide official enrollment verification?"</strong>
  <ul>
  <li><em>Short model answer:</em> "My OJT window runs from [Start Date] to [End Date], and I already have my updated official transcript and university verification letter ready in PDF format. If there are specific school forms your HR team needs to stamp, I can share them right after signing."</li>
  <li><em>Follow-up "why" drill-down:</em> "What if your final exam week overlaps with our onboarding Monday?" → State exact exam dates upfront and ask whether onboarding can start the following Monday or allow half-day exam leave.</li>
  <li><em>Common mistake:</em> Saying "I can start any day" without checking university academic calendars or exam schedules, then asking to reschedule two days before Day 1.</li>
  </ul>
</li>
<li><strong>New Grad / 0–1 year — "On your CV you listed notes.example and LabFlow — should our screening vendor verify those as past employers?"</strong>
  <ul>
  <li><em>Short model answer:</em> "Good catch — <code>notes.example</code> is my personal production site and <code>LabFlow</code> is my university capstone project, so they are listed under Projects rather than paid employment. My verifiable employment record is my OJT internship at an outsourcing firm, and I have the agreement and completion letter ready."</li>
  <li><em>Follow-up "why" drill-down:</em> "Why is that distinction important during screening?" → Because third-party vendors verify payroll/HR records for employers; putting personal projects in the employment section creates unnecessary "unable to verify" flags.</li>
  <li><em>Common mistake:</em> Listing personal projects as "Founder / CTO at Notes Tech" on a background form when no registered legal entity or payroll exists.</li>
  </ul>
</li>
<li><strong>1–2 years (VN product company → Regional hub) — "What is your contractual notice period, and what is the earliest realistic start date?"</strong>
  <ul>
  <li><em>Short model answer:</em> "My current contract has a 30-day notice period. To stay responsible on both sides, I plan to resign immediately after receiving written confirmation that the background check and work pass are approved, serve the full 30 days to finish my handover cleanly, and take a 7-day buffer to relocate — so [Specific Date] is a realistic start date."</li>
  <li><em>Follow-up "why" drill-down:</em> "Could you resign earlier to start two weeks sooner?" → Politely explain that you prefer waiting for written clearance so there is zero risk of an employment gap or disrupted handover.</li>
  <li><em>Common mistake:</em> Promising a 30-day start date while forgetting background-check and work-pass lead times, forcing awkward last-minute pushbacks.</li>
  </ul>
</li>
<li><strong>3+ years (Big Tech global) — "How will you handle knowledge transfer and references without disrupting your current team?"</strong>
  <ul>
  <li><em>Short model answer:</em> "On the screening form I will mark 'Do not contact current employer yet' and provide contracts/payslips instead. For references, I have already asked two former managers/tech leads who worked directly with me on past projects. Once clearance completes, I will inform my manager 1:1 first and deliver a full runbook handover with explicit new owners for every service and on-call rotation."</li>
  <li><em>Follow-up "why" drill-down:</em> "What if your current company makes a strong counter-offer?" → Explain calmly that you evaluated the full role scope and long-term engineering growth before signing, so your decision is final.</li>
  <li><em>Common mistake:</em> Badmouthing the current company during the closing call — recruiters immediately wonder how you will speak about <em>their</em> company two years later.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-9-4-sau-offer/01-background-check-diff-auditor.mjs</code> and verify <code>Unit tests: OK 6/6</code>. Then add a fourth synthetic profile representing <em>your own</em> current CV entries (university education, OJT/internships, and personal projects like <code>notes.example</code> / <code>LabFlow</code>) and confirm it outputs <code>CLEAR (flags: 0)</code>.</li>
<li>Run <code>.venv/bin/python chay/pvbt-9-4-sau-offer/02-start-date-timeline-planner.py</code> (or <code>python3</code> with <code>numpy</code> on your machine) and verify <code>Unit tests: OK 6/6</code>. Change <code>notice</code> in <code>DOMESTIC-VN-FT</code> from <code>30</code> to <code>45</code> (indefinite-term contract) and note the new P50 and P90 total days.</li>
<li>Run <code>node chay/pvbt-9-4-sau-offer/03-handover-readiness-checker.mjs</code> and verify <code>Unit tests: OK 6/6</code>. Inspect all 8 blockers on <code>PROFILE-1-RUSHED-EXIT</code> and verify why Gate 1 and Gate 4 catch the highest-impact mistakes.</li>
<li>Create a local <code>career-document-vault/</code> folder on your own machine (or encrypted drive) with the four subfolders from Section 2, and draft a shortlist of 2–3 potential referees you will build strong working relationships with during OJT and your next project.</li>
</ol>
<p><strong>Done when:</strong> all three scripts print <code>Unit tests: OK 6/6</code>, you recorded the P90 timeline for a 45-day notice period, your personal CV audit outputs <code>CLEAR</code>, and your local Document Vault folder structure is ready.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Conditional Offer</span><span class="v">A written job offer that becomes fully binding only after specified contingencies — usually background check and work-authorization clearance — are passed.</span></div>
<div class="kv"><span class="k">Background Check (Screening)</span><span class="v">Formal verification of identity, education, employment dates/titles, and compliance conducted by an independent vendor after offer acceptance.</span></div>
<div class="kv"><span class="k">Reference Check</span><span class="v">Qualitative feedback gathered from former managers, mentors, or senior peers who directly observed your engineering work and teamwork.</span></div>
<div class="kv"><span class="k">Notice Period</span><span class="v">The contractual and legally mandated number of days between submitting written resignation and your last working day.</span></div>
<div class="kv"><span class="k">Counter-Offer</span><span class="v">A retention offer (higher pay, title, or promises) made by your current employer after you announce your resignation.</span></div>
<div class="kv"><span class="k">Handover / Knowledge Transfer</span><span class="v">Structured documentation and pairing during your notice period so teammates can run, deploy, and debug your systems without surprises.</span></div>
<div class="kv"><span class="k">Offboarding</span><span class="v">The formal exit process: returning company devices, revoking access tokens/SSH keys, signing exit forms, and complying with NDA/IP obligations.</span></div>
<div class="kv"><span class="k">Renege</span><span class="v">Backing out of a job offer after you have already signed it — a step that carries heavy reputational consequences with that employer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Treat signing an offer like a blue-green cutover: keep your old job intact until written confirmation arrives that your background check (and work pass, if relocating) has cleared.</li>
<li>Maintain a permanent Document Vault (ID, transcripts/degree, contracts, payslips, completion letters) and keep CV titles, dates, and personal-vs-paid project labels 100% aligned with official records.</li>
<li>Always ask references for permission before submitting their contact details, send a short 5-line context brief, and check "Do not contact current employer yet" on screening forms before you resign.</li>
<li>Plan your start date backward around P90 risk (<code>T<sub>bg</sub> + T<sub>visa</sub> + T<sub>notice</sub> + T<sub>buffer</sub></code>) based on your real signed contract and local labor law — never on an optimistic best-case guess.</li>
<li>Leave cleanly: tell your direct manager 1:1 first, submit concise written notice, deliver a runbook-grade handover with zero raw secrets, and leave 100% of company code and data behind.</li>
<li>Continue to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Lesson 9.5</a> for official government sources on working remotely or relocating abroad, then consolidate all Chapter 9 templates in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lesson 9.6</a>.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Official overview of Google's hiring stages from evaluation and offer through onboarding preparation.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Official Amazon hiring guide covering application, loop decisions, offer acceptance, and pre-start steps.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Official Microsoft page explaining interview stages, offer review, and getting ready for Day 1.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Singapore Ministry of Manpower (MOM) — Employment Pass</span><span class="lc-sub">Official government portal to verify work-pass steps and processing context before committing to a relocation start date.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Open-source engineering interview resource covering offer evaluation, post-offer etiquette, and career transitions.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Offer, đãi ngộ và ra nước ngoài làm việc</span>
<h2>Ký offer chưa phải là đi làm — vượt kiểm tra lý lịch, chuẩn bị người tham chiếu, tính ngày bắt đầu và nghỉ việc cũ cho đẹp</h2>
<p class="lead">Sau khi đi qua <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>, bạn đã biết bóc tách tổng đãi ngộ nhiều năm, đọc lịch mở khoá cổ phiếu RSU và thương lượng lịch sự bằng tiếng Anh. Rất nhiều ứng viên ăn mừng quá sớm ngay lúc bấm nút ký — rồi vấp đau trong mấy tuần giữa lúc ký và ngày nhận việc đầu tiên (Day 1). Học xong bài này, bạn sẽ tự dựng được thư mục chứng từ kiểm tra lý lịch không sai lệch, chuẩn bị người tham chiếu bài bản mà không "đánh úp", tính ngược ngày bắt đầu an toàn bằng Python/NumPy, và chạy quy trình nghỉ việc – bàn giao 4 cổng giúp bạn đi mà vẫn giữ trọn uy tín nghề nghiệp.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Vì sao ký offer mới là chốt kiểm có điều kiện — hành trình 6 bước sau khi ký</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 — Đọc và thương lượng offer</a> (và cấu trúc email công việc ở <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Tiếng Anh kỹ thuật đi làm 4.1</a>): luôn yêu cầu offer bằng văn bản trước khi nghỉ việc, nắm quy định thử việc/loại hợp đồng cơ bản và tôn trọng điều khoản NDA/sở hữu trí tuệ. Bài này <strong>không</strong> giảng lại phép tính gross/net Việt Nam hay cách đọc offer cơ bản; toàn bộ dung lượng tập trung vào <strong>cửa sổ sau khi ký</strong> ở công ty sản phẩm khu vực và big tech — nơi kiểm tra lý lịch độc lập, người tham chiếu, giấy phép lao động và bàn giao chuẩn kỹ sư đứng giữa chữ ký và tháng lương đầu tiên của bạn.</p></div>

<p><strong>Liên tưởng đời thường:</strong> hãy coi việc chuyển việc giống như <strong>chuyển đổi blue-green (blue-green deployment cutover)</strong> trên máy chủ production. Không kỹ sư DevOps nào xoá container cũ ngay giây phút ảnh Docker mới vừa build xong; bạn luôn phải chạy container mới lên, kiểm tra health check và smoke-test xanh sạch, chắc chắn lưu lượng đi thông rồi mới tắt container cũ. Ký thư mời nhận việc big tech mới chỉ là "build xong" — gần như mọi offer đều là <strong>offer có điều kiện (conditional offer)</strong>, chỉ có hiệu lực trọn vẹn sau khi bạn vượt qua khâu kiểm tra lý lịch (và được duyệt giấy phép lao động nếu chuyển ra nước ngoài).</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ký offer có điều kiện</span><span class="lz-d">Bạn ký thư mời bằng văn bản. Giữ nguyên công việc cũ, chưa vội gửi đơn xin nghỉ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm tra lý lịch &amp; người tham chiếu</span><span class="lz-d">Đơn vị thẩm tra độc lập đối chiếu danh tính, học vấn, mốc ngày/chức danh cũ và gọi người tham chiếu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giấy phép lao động (nếu chuyển vùng)</span><span class="lz-d">Văn phòng luật di trú nộp giấy phép làm việc (vd Employment Pass Singapore — xem nguồn chính phủ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Nhận email "đạt" → Nộp đơn nghỉ</span><span class="lz-d">Chỉ sau khi nhận xác nhận bằng văn bản rằng lý lịch (và giấy phép) đã thông, bạn mới gặp 1:1 quản lý trực tiếp rồi gửi đơn nghỉ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Báo trước &amp; bàn giao kỹ thuật</span><span class="lz-d">Làm đủ số ngày báo trước theo hợp đồng, viết tài liệu bàn giao như runbook, chuyển chủ sở hữu và trả tài sản sạch sẽ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Nghỉ đệm ngắn &amp; Day 1</span><span class="lz-d">Dành 5–7 ngày xả hơi, lo chỗ ở/bay nếu chuyển vùng, và bước vào tuần nhập môn với đầu óc tỉnh táo.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nộp đơn xin nghỉ việc ngay sáng hôm sau khi vừa ký offer.</strong> Nếu đơn vị thẩm tra bên thứ ba bị kẹt 3 tuần vì chờ trường cũ xác nhận bảng điểm, hoặc giấy phép lao động duyệt chậm hơn dự kiến, bạn có thể rơi vào khoảng trống thất nghiệp không thu nhập — hoặc nặng hơn là bị thu hồi offer nếu một sai lệch không giải trình được làm kẹt vòng thẩm tra. Luôn đợi email xác nhận bằng văn bản từ recruiter rằng mọi điều kiện đã thông rồi mới báo nghỉ.</p></div>

<h3>2. Kiểm tra lý lịch (Background Check): đơn vị thẩm tra kiểm gì và cách chuẩn bị bộ chứng từ khớp 100%</h3>
<p><strong>Liên tưởng đời thường:</strong> kiểm tra lý lịch giống như <strong>hải quan sân bay đối chiếu hộ chiếu với vé máy bay</strong>. Người kiểm tra không chấm xem bạn code giỏi hay dở — hội đồng tuyển dụng đã quyết chuyện đó rồi. Đơn vị thẩm tra chỉ kiểm xem từng mốc ngày, chức danh, tên công ty và bằng cấp bạn khai có khớp hồ sơ gốc hay không. Chỉ cần một lỗi gõ nhầm hay một lần nhớ mang máng lệch 3 tháng cũng đủ đẩy hồ sơ sang diện rà soát thủ công và kéo lùi ngày bắt đầu nhiều tuần.</p>

<p>Công ty khu vực và big tech hiếm khi để trưởng nhóm tuyển dụng tự xác minh lý lịch; họ thuê một <strong>đơn vị thẩm tra độc lập (third-party screening vendor)</strong>. Tuỳ quốc gia và luật bảo vệ dữ liệu địa phương, 5 nhóm thông tin thường được kiểm:</p>

<table>
<thead>
<tr><th>Hạng mục thẩm tra</th><th>Đơn vị thẩm tra thường đối chiếu gì</th><th>Chứng từ gốc cần giữ sẵn</th><th>Lỗi sinh viên / junior hay vấp</th></tr>
</thead>
<tbody>
<tr><td><strong>Danh tính (Identity)</strong></td><td>Họ tên pháp lý đầy đủ, ngày sinh, số CCCD hoặc số hộ chiếu.</td><td>CCCD còn hạn và hộ chiếu còn hạn dài (rất quan trọng nếu nhắm vị trí khu vực/toàn cầu).</td><td>Viết lệch thứ tự họ tên giữa CV, thư mời và hộ chiếu (lúc bỏ tên đệm, lúc giữ).</td></tr>
<tr><td><strong>Học vấn (Education)</strong></td><td>Tên trường, chuyên ngành, thời gian học, tình trạng đã tốt nghiệp hay dự kiến tốt nghiệp.</td><td>Bảng điểm chính thức, giấy xác nhận sinh viên/dự kiến tốt nghiệp hoặc bằng tốt nghiệp.</td><td>Ghi "Đã tốt nghiệp" trên CV trong khi chưa hoàn tất bảo vệ đồ án hoặc chưa có quyết định công nhận.</td></tr>
<tr><td><strong>Lịch sử làm việc (Employment)</strong></td><td>Tên pháp nhân công ty, chức danh trên hợp đồng, tháng/năm vào – ra, trạng thái có đủ điều kiện tuyển lại không (nơi luật cho phép).</td><td>Hợp đồng lao động hoặc thoả thuận thực tập OJT, bảng lương/chứng từ thuế, giấy xác nhận hoàn thành/quyết định nghỉ việc.</td><td>Phóng đại "Thực tập sinh Backend" thành "Backend Tech Lead", hoặc nhớ nhầm tháng bắt đầu lệch hơn 2–3 tháng.</td></tr>
<tr><td><strong>Việc trả lương vs Dự án cá nhân</strong></td><td>Phân biệt rõ công ty có bảng lương/HR xác nhận được với dự án cá nhân hoặc đồ án trường.</td><td>Tách rõ mục Kinh nghiệm và mục Dự án trên CV lẫn tờ khai; đính kèm link repo/web nếu cần minh chứng.</td><td>Điền web cá nhân hoặc đồ án nhóm (<code>LabFlow</code>) vào mục "Công ty từng làm" — đơn vị thẩm tra đi tìm phòng nhân sự/bảng lương không tồn tại và báo lỗi "không xác minh được".</td></tr>
<tr><td><strong>Tuân thủ &amp; Quyền làm việc</strong></td><td>Lý lịch tư pháp (nơi luật địa phương cho phép yêu cầu) và quyền cư trú/làm việc hợp pháp tại nước đích.</td><td>Phiếu lý lịch tư pháp (khi đơn vị thẩm tra/cơ quan yêu cầu) và hồ sơ quốc tịch/giấy phép.</td><td>Để nước tới chân mới làm giấy tờ ở địa phương khiến toàn bộ lịch nhận việc bị trượt.</td></tr>
</tbody>
</table>

<p>Hãy dựng ngay một <strong>Thư mục Chứng từ Gốc (Document Vault)</strong> ngay từ kỳ thực tập OJT và cập nhật đều mỗi lần đổi việc. Mười phút lưu bản scan PDF ngay hôm nay sẽ cứu bạn khỏi hàng tuần chạy đôn chạy đáo hai năm sau:</p>

<pre><code class="language-text">career-document-vault/
  01-identity/
    passport-scan-color.pdf           # Kiểm tra hạn hộ chiếu sớm nếu nhắm vị trí khu vực/toàn cầu
    national-id-scan.pdf
  02-education/
    university-transcript.pdf         # Cập nhật mỗi kỳ cho tới khi có bảng điểm tốt nghiệp
    enrollment-or-degree.pdf          # Khớp đúng tên tiếng Anh pháp lý của trường và ngành
  03-employment/
    2026-company-a-ojt-agreement.pdf
    2026-company-a-ojt-completion.pdf
    2027-company-b-contract.pdf       # Đúng chức danh + ngày bắt đầu + tên pháp nhân công ty
    2027-company-b-resignation-ack.pdf
    2027-company-b-tax-or-payslips/   # Chứng từ dự phòng nếu công ty nhỏ cũ sau này giải thể
  04-references/
    referee-contacts-approved.txt     # Họ tên, chức vụ, công ty, email, SĐT, ngày đã xin phép</code></pre>

<h4>Chạy thử từng bước (Demo 1): Công cụ kiểm toán độ khớp hồ sơ kiểm tra lý lịch</h4>
<p>Chạy <code>node chay/pvbt-9-4-sau-offer/01-background-check-diff-auditor.mjs</code> trên máy bạn. Chương trình đối chiếu CV, tờ khai thẩm tra và chứng từ gốc trên 3 hồ sơ giả định (gắn sát bối cảnh trường / Outsourcing OJT / <code>notes.example</code> / <code>LabFlow</code>) để bắt 6 lỗi hay làm kẹt vòng kiểm tra lý lịch nhất:</p>

<pre><code class="language-javascript">// chay/pvbt-9-4-sau-offer/01-background-check-diff-auditor.mjs
// Kiểm toán độ khớp giữa CV, tờ khai kiểm tra lý lịch và chứng từ gốc.
// Toàn bộ hồ sơ dưới đây là DỮ LIỆU GIẢ ĐỊNH để học cách vòng thẩm tra hoạt động.

function parseYM(ym) {
  const parts = ym.split('-').map(Number);
  return parts[0] * 12 + (parts[1] - 1);
}

function monthDiff(ymA, ymB) {
  return Math.abs(parseYM(ymA) - parseYM(ymB));
}

function normalizeText(s) {
  return String(s || '').trim().toLowerCase();
}

function isTitleInflated(cvTitle, officialTitle) {
  const cv = normalizeText(cvTitle);
  const off = normalizeText(officialTitle);
  if (cv === off) return false;
  const seniorWords = ['lead', 'senior', 'architect', 'manager', 'principal', 'head'];
  const juniorWords = ['intern', 'trainee', 'fresher', 'student'];
  const cvHasSenior = seniorWords.some((w) =&gt; cv.includes(w));
  const offHasJunior = juniorWords.some((w) =&gt; off.includes(w));
  if (cvHasSenior &amp;&amp; offHasJunior) return true;
  if (cvHasSenior &amp;&amp; !seniorWords.some((w) =&gt; off.includes(w))) return true;
  return false;
}

export function auditCandidateRecord(record) {
  const flags = [];

  for (const item of record.entries) {
    if (item.category === 'EMPLOYMENT') {
      if (item.isPersonalOrSchoolProject) {
        flags.push({
          code: 'PERSONAL_PROJECT_AS_EMPLOYER',
          entry: item.name,
          detail: 'Listed under paid employment instead of Projects; screening vendor cannot verify payroll.'
        });
      }
      if (item.docStatus !== 'READY') {
        flags.push({
          code: 'MISSING_DOCUMENT',
          entry: item.name,
          detail: 'Missing official proof (contract, payslip, or completion letter).'
        });
      }
      if (item.officialStart &amp;&amp; item.cvStart &amp;&amp; monthDiff(item.cvStart, item.officialStart) &gt; 1) {
        flags.push({
          code: 'DATE_MISMATCH',
          entry: item.name,
          detail: 'Start date differs by ' + monthDiff(item.cvStart, item.officialStart) + ' months (' + item.cvStart + ' vs ' + item.officialStart + ').'
        });
      }
      if (item.officialEnd &amp;&amp; item.cvEnd &amp;&amp; monthDiff(item.cvEnd, item.officialEnd) &gt; 1) {
        flags.push({
          code: 'DATE_MISMATCH',
          entry: item.name,
          detail: 'End date differs by ' + monthDiff(item.cvEnd, item.officialEnd) + ' months (' + item.cvEnd + ' vs ' + item.officialEnd + ').'
        });
      }
      if (item.officialTitle &amp;&amp; isTitleInflated(item.cvTitle, item.officialTitle)) {
        flags.push({
          code: 'TITLE_INFLATION',
          entry: item.name,
          detail: 'CV title "' + item.cvTitle + '" exaggerates contract title "' + item.officialTitle + '".'
        });
      }
      if (item.isCurrentEmployer &amp;&amp; !item.doNotContactYet) {
        flags.push({
          code: 'CURRENT_EMPLOYER_CONTACT_RISK',
          entry: item.name,
          detail: 'Did not mark "Do not contact current employer yet"; HR at current job may learn before resignation.'
        });
      }
    }

    if (item.category === 'EDUCATION') {
      if (item.docStatus !== 'READY') {
        flags.push({
          code: 'MISSING_DOCUMENT',
          entry: item.name,
          detail: 'Missing official transcript, student verification letter, or degree certificate.'
        });
      }
      if (item.cvStatus === 'GRADUATED' &amp;&amp; item.officialStatus !== 'GRADUATED') {
        flags.push({
          code: 'DEGREE_STATUS_MISMATCH',
          entry: item.name,
          detail: 'CV claims GRADUATED while official school record is ' + item.officialStatus + '.'
        });
      }
    }
  }

  let verdict = 'CLEAR';
  if (flags.some((f) =&gt; ['TITLE_INFLATION', 'DEGREE_STATUS_MISMATCH', 'PERSONAL_PROJECT_AS_EMPLOYER'].includes(f.code))) {
    verdict = 'HIGH_RISK_DISCREPANCY';
  } else if (flags.length &gt; 0) {
    verdict = 'ACTION_REQUIRED';
  }

  return {
    candidateId: record.candidateId,
    verdict,
    flagCount: flags.length,
    flags
  };
}</code></pre>

<div class="out">=== BACKGROUND CHECK CONSISTENCY AUDIT (SYNTHETIC CASES) ===

Profile : CANDIDATE-A-CLEAN
Verdict : CLEAR (flags: 0)
  [OK] CV, screening form, and proof documents align cleanly.

Profile : CANDIDATE-B-SLOPPY
Verdict : HIGH_RISK_DISCREPANCY (flags: 5)
  [MISSING_DOCUMENT] University B -&gt; Missing official transcript, student verification letter, or degree certificate.
  [DEGREE_STATUS_MISMATCH] University B -&gt; CV claims GRADUATED while official school record is IN_PROGRESS.
  [DATE_MISMATCH] Company X Internship -&gt; Start date differs by 3 months (2025-02 vs 2025-05).
  [TITLE_INFLATION] Company X Internship -&gt; CV title "Backend Tech Lead" exaggerates contract title "Backend Intern".
  [PERSONAL_PROJECT_AS_EMPLOYER] LabFlow Capstone -&gt; Listed under paid employment instead of Projects; screening vendor cannot verify payroll.

Profile : CANDIDATE-C-CONTACT-LEAK
Verdict : ACTION_REQUIRED (flags: 1)
  [CURRENT_EMPLOYER_CONTACT_RISK] Current Product Co. -&gt; Did not mark "Do not contact current employer yet"; HR at current job may learn before resignation.

Unit tests: OK 6/6</div>

<p>Nhìn kỹ trường hợp <code>CANDIDATE-C-CONTACT-LEAK</code>. Mọi con số trên CV đều trung thực 100%, nhưng chỉ vì quên tích một ô trên cổng thẩm tra — ô <strong>"Không liên hệ công ty hiện tại" (Do not contact my current employer yet)</strong> — mà đơn vị thẩm tra có thể gửi email xác minh thẳng tới phòng nhân sự công ty cũ <em>trước khi</em> bạn kịp báo nghỉ với sếp. Phần lớn cổng thẩm tra lớn đều cho phép chọn không liên hệ công ty hiện tại và thay bằng bản scan hợp đồng lao động hoặc bảng lương gần nhất (che số tiền lương nếu cổng cho phép).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đôn" chức danh thực tập hoặc làm tròn mốc tháng trên CV cho "đẹp mắt".</strong> Trong buổi phỏng vấn, ghi "DevOps Intern" thành "DevOps Lead" có thể trót lọt qua mắt người phỏng vấn bận rộn, nhưng tới vòng kiểm tra lý lịch, đơn vị thẩm tra đối chiếu từng dòng với hợp đồng nhân sự gốc. Một dòng CV trung thực kiểu "DevOps Intern — xây smoke-test CI/CD và job tự dọn đĩa VPS" vừa qua vòng kỹ thuật vừa qua vòng lý lịch không một vết xước.</p></div>

<h3>3. Người tham chiếu (References): chọn đúng người, xin phép trước và cung cấp ngữ cảnh</h3>
<p><strong>Liên tưởng đời thường:</strong> nhờ một người làm người tham chiếu giống như <strong>nhờ anh kỹ sư senior ký duyệt một pull request quan trọng</strong>. Bạn không bao giờ tag một người chưa từng đọc code của mình, và càng không bao giờ "đánh úp" họ 5 phút trước giờ deploy mà không gửi kèm đường dẫn diff và tóm tắt thay đổi.</p>

<p>Trước hết, tách rạch ròi hai khái niệm người mới hay trộn vào nhau:</p>
<ul>
<li><strong>Xác minh quá trình làm việc (Employment Verification):</strong> kiểm tra sự thật khô cứng — bạn có làm ở công ty X từ tháng A tới tháng B với chức danh Y không? Thường do đơn vị thẩm tra gửi phòng nhân sự hoặc đối chiếu hợp đồng/bảng lương.</li>
<li><strong>Kiểm tra người tham chiếu (Reference Check):</strong> recruiter, hiring manager hoặc đơn vị thẩm tra gọi điện/gửi form cho 2–3 người từng trực tiếp hướng dẫn hoặc làm việc chung với bạn để hỏi cách bạn làm việc, gỡ lỗi, giao tiếp dưới áp lực và tiếp nhận góp ý.</li>
</ul>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chọn 2–3 người thực sự từng thấy bạn làm việc</div><div class="lz-nsub">Khi còn là sinh viên / new grad: mentor OJT, giảng viên hướng dẫn hoặc trưởng nhóm đồ án LabFlow, hoặc quản lý kỳ thực tập trước. Khi đã có 1–3+ năm kinh nghiệm: quản lý trực tiếp cũ cộng một đồng nghiệp senior/tech lead — tuyệt đối không điền bạn thân hay người nhà.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nhắn xin phép TRƯỚC khi điền tên và SĐT</div><div class="lz-nsub">Nhắn riêng xin phép trước và luôn mở lối lui nhẹ nhàng ("Nếu tuần này anh/chị bận thì không sao đâu ạ"). Không bao giờ để người lạ gọi bất ngờ làm phiền mentor cũ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gửi tóm tắt ngữ cảnh 5 dòng</div><div class="lz-nsub">Gửi tên vị trí mới, tên công ty, mốc thời gian làm chung và 2–3 đầu việc cụ thể bạn từng hoàn thành để họ nhớ chi tiết thật thay vì khen chung chung.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nhắn cảm ơn và báo kết quả sau khi xong</div><div class="lz-nsub">Hoàn tất thủ tục thì nhắn lời cảm ơn ngắn gọn kèm ngày bắt đầu mới. Hai năm sau khi leo nấc thang tiếp theo, chính họ lại là người sẵn lòng đứng ra xác nhận cho bạn.</div></div></div>
</div>

<h4>Mẫu tin nhắn xin phép làm người tham chiếu (Tiếng Anh &amp; Tiếng Việt)</h4>
<pre><code class="language-text">[ENGLISH — Asking a former OJT mentor or manager]
Subject: Quick request — reference check for Software Engineer role at [Company]

Hi [Name],

Hope you and the team are doing well. I am excited to share that I recently
received an offer for a [Role Title] position at [Company], and they asked
for two professional references as part of their final check.

Because we worked closely on [Project / OJT Module, e.g., CI/CD pipeline &amp;
API testing] during [Month YYYY - Month YYYY], would you feel comfortable
serving as a reference for me? It is usually a 10-minute call or short form.
Totally understand if you are busy this week — no pressure at all.

If you are open to it, please let me know the best email/phone to share,
and I will send over a quick 3-bullet reminder of the work we did together.

Best regards,
[Your Name]

------------------------------------------------------------------------

[VIETNAMESE — Asking a Vietnamese mentor / manager]
Chao anh/chi [Ten],

Em chuc anh/chi va team tuan moi tot lanh. Em nhan tin xin phep anh/chi
mot viec nho: em vua nhan duoc offer cho vi tri [Ten vi tri] tai [Cong ty],
va ben do dang can 2 nguoi tham chieu (reference) cho buoc xac nhan cuoi.

Trong dot [thuc tap OJT / du an X] tu [Thang/Nam] den [Thang/Nam], em duoc
anh/chi truc tiep huong dan phan [viec cu the]. Khong biet anh/chi co tien
lam nguoi tham chieu giup em khong a? Thuong ben tuyen dung se gui form ngan
hoac goi khoang 10 phut. Neu tuan nay anh/chi ban thi khong sao dau a.

Neu anh/chi dong y, cho em xin email/so dien thoai tien lien he nhat, em se
gui them 3 gach dau dong tom tat phan viec em tung lam de anh/chi do mat
thoi gian nho lai. Em cam on anh/chi rat nhieu!</code></pre>

<h3>4. Tính ngược ngày bắt đầu (Start Date) và thời gian báo trước theo hợp đồng</h3>
<p><strong>Liên tưởng đời thường:</strong> chốt ngày bắt đầu giống như <strong>đặt vé nối chuyến bay quốc tế</strong>. Chuyến 1 hạ cánh lúc 10:00, bạn còn phải xếp hàng nhập cảnh và lấy lại hành lý ký gửi — đặt chuyến 2 lúc 10:25 nhìn trên giấy có vẻ "nhanh", nhưng chỉ một hàng chờ bình thường cũng làm bạn lỡ sạch cả hành trình. Kỹ sư giỏi luôn tính ngược theo phân vị an toàn (P90), chứ không cược vào trường hợp may mắn nhất.</p>

<p>Có 4 đồng hồ quyết định ngày đi làm đầu tiên của bạn, và đồng hồ nào cũng phải kiểm từ nguồn gốc thay vì nghe truyền miệng:</p>
<ol>
<li><strong>Thời gian kiểm tra lý lịch:</strong> nhanh hay chậm tuỳ số quốc gia, số trường và số công ty cũ cần xác minh.</li>
<li><strong>Thời gian xử lý giấy phép lao động (nếu chuyển ra nước ngoài):</strong> luôn kiểm trên cổng chính phủ chính thức (ví dụ Bộ Nhân lực Singapore <code>mom.gov.sg</code> — học kỹ ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>) và làm theo hướng dẫn của văn phòng luật di trú.</li>
<li><strong>Thời gian báo trước theo hợp đồng (Notice Period):</strong> mở đúng <em>bản hợp đồng hoặc thoả thuận thực tập bạn đã ký</em> và đối chiếu luật lao động hiện hành. Làm khung tham chiếu chung tại Việt Nam theo Bộ luật Lao động 2019 (Luật số 45/2019/QH14 — bạn luôn cần kiểm lại văn bản hiện hành và hỏi HR công ty): Điều 35 quy định thời hạn báo trước tối thiểu khi người lao động đơn phương chấm dứt hợp đồng là <strong>45 ngày</strong> với hợp đồng không xác định thời hạn, <strong>30 ngày</strong> với hợp đồng xác định thời hạn 12–36 tháng, và <strong>3 ngày làm việc</strong> với hợp đồng dưới 12 tháng; Điều 27 quy định trong thời gian thử việc mỗi bên có quyền huỷ bỏ mà không cần báo trước. Nếu bạn là sinh viên đang OJT, nhớ kiểm thêm ngày kết thúc bắt buộc của kỳ OJT và hạn nộp đánh giá của trường để không mất tín chỉ môn thực tập.</li>
<li><strong>Khoảng đệm nghỉ ngơi và hậu cần:</strong> chừa ra 5–7 ngày (hoặc 7–14 ngày nếu chuyển ra nước ngoài) giữa ngày làm việc cuối ở chỗ cũ và Day 1 chỗ mới để đầu óc hồi phục, lo nhà cửa/ngân hàng và bắt đầu tỉnh táo.</li>
</ol>

<h4>Toán tính ngày bắt đầu an toàn: trực giác → tính tay nhỏ → kiểm chứng bằng NumPy</h4>
<p><strong>Câu đời thường:</strong> vì bạn chỉ nộp đơn nghỉ việc SAU KHI kiểm tra lý lịch (và giấy phép lao động, nếu có) đã xong, tổng thời gian chờ an toàn là <strong>phép cộng nối tiếp</strong> cả 4 chặng thay vì chạy chồng lên nhau:</p>
<p><code>T<sub>safe</sub> = T<sub>bg</sub> + T<sub>visa</sub> + T<sub>notice</sub> + T<sub>buffer</sub></code></p>
<p>Trong đó <code>T<sub>bg</sub></code> là số ngày kiểm tra lý lịch, <code>T<sub>visa</sub></code> là số ngày xử lý giấy phép lao động (bằng 0 nếu chuyển việc trong nước), <code>T<sub>notice</sub></code> là số ngày báo trước theo hợp đồng, còn <code>T<sub>buffer</sub></code> là số ngày nghỉ đệm. Ngược lại, cách làm liều nộp đơn nghỉ ngay ngày đầu chạy song song lý lịch với báo trước cho tổng <code>T<sub>risky</sub> = max(T<sub>bg</sub>, T<sub>notice</sub>) + T<sub>buffer</sub></code>.</p>
<p><strong>Ví dụ số nhỏ tính tay (chuyển việc trong nước giả định):</strong> giả sử <code>T<sub>bg</sub> = 14</code> ngày, <code>T<sub>visa</sub> = 0</code> ngày, <code>T<sub>notice</sub> = 30</code> ngày và <code>T<sub>buffer</sub> = 7</code> ngày:</p>
<ul>
<li>Lịch an toàn nối tiếp: <code>14 + 0 + 30 + 7 = 51</code> ngày dương lịch.</li>
<li>Lịch liều chạy song song: <code>max(14, 30) + 7 = 37</code> ngày dương lịch.</li>
<li>Chênh lệch: <code>51 − 37 = 14</code> ngày — đúng 14 ngày này là khoản "phí bảo hiểm" giúp bạn không bao giờ rơi vào cảnh đã nghỉ việc cũ mà việc mới bị kẹt giấy tờ.</li>
</ul>

<div class="callout warn"><p><strong>Lưu ý số giả định:</strong> Toàn bộ khoảng số ngày trong Demo 2 dưới đây (<code>7–14–21</code> ngày, <code>14–28–56</code> ngày…) đều là <strong>SỐ GIẢ ĐỊNH 100% để học cách tính lịch ngược và rủi ro đuôi dài (P90/P95)</strong>, không phải cam kết thời gian chính thức của bất kỳ hãng hay cơ quan nhà nước nào. Luôn hỏi trực tiếp recruiter và kiểm trang chính phủ cho thời điểm bạn nộp hồ sơ.</p></div>

<h4>Chạy thử từng bước (Demo 2): Bộ tính lịch ngược &amp; mô phỏng rủi ro trễ mốc (Python + NumPy)</h4>
<p>Chạy <code>.venv/bin/python chay/pvbt-9-4-sau-offer/02-start-date-timeline-planner.py</code> (hoặc Python 3.11+ có cài <code>numpy</code> trên máy bạn). Xem NumPy kiểm lại đúng con số 51 ngày ta tính tay ở trên rồi mô phỏng 5.000 lượt cho 3 bước chuyển trên bậc thang sự nghiệp:</p>

<pre><code class="language-python"># chay/pvbt-9-4-sau-offer/02-start-date-timeline-planner.py
# Tính thời gian chờ an toàn trước ngày bắt đầu và mô phỏng rủi ro trễ lịch bằng NumPy.
# Mọi khoảng số ngày đều là GIẢ ĐỊNH MINH HOẠ, không phải SLA chính thức của cơ quan nào.

import time
import numpy as np

np.set_printoptions(precision=2, suppress=True)


def deterministic_safe_days(bg_days, visa_days, notice_days, buffer_days):
    # Nguyên tắc an toàn: chỉ nộp đơn nghỉ sau khi lý lịch và giấy phép (nếu có) đã xong.
    return bg_days + visa_days + notice_days + buffer_days


def simulate_scenario(rng, n_trials, bg_tri, visa_tri, notice_days, buffer_days, targets):
    bg = rng.triangular(bg_tri[0], bg_tri[1], bg_tri[2], size=n_trials)
    if visa_tri[2] &gt; 0:
        visa = rng.triangular(visa_tri[0], visa_tri[1], visa_tri[2], size=n_trials)
    else:
        visa = np.zeros(n_trials)
    total = bg + visa + notice_days + buffer_days
    stats = {
        "mean": float(np.mean(total)),
        "p50": float(np.percentile(total, 50)),
        "p90": float(np.percentile(total, 90)),
        "p95": float(np.percentile(total, 95)),
        "hit_rates": {t: float(np.mean(total &lt;= t) * 100.0) for t in targets},
        "samples": total,
    }
    return stats


def print_ascii_histogram(samples, bins=6):
    counts, edges = np.histogram(samples, bins=bins)
    max_c = int(np.max(counts))
    print("Distribution of total days (RELOC-REGIONAL, N=5000, synthetic):")
    for i in range(bins):
        bar_len = int(round((counts[i] / max_c) * 28))
        bar = "#" * bar_len
        pct = (counts[i] / len(samples)) * 100.0
        print(f"  {edges[i]:5.1f} - {edges[i+1]:5.1f} d | {bar:&lt;28} | {counts[i]:4d} ({pct:4.1f}%)")</code></pre>

<div class="out">=== START-DATE BACKWARD TIMELINE &amp; RISK SIMULATOR (SYNTHETIC ASSUMPTIONS) ===
Hand-check (Domestic switch: BG=14d, Visa=0d, Notice=30d, Buffer=7d):
  Safe sequential total = 14 + 0 + 30 + 7 = 51 days
  Risky parallel overlap (resign before BG clears) = max(14, 30) + 7 = 37 days
  Extra safety margin for not resigning early = 14 days

Scenario: OJT-TO-NEWGRAD
  Mean=32.3d | P50=32.0d | P90=36.4d | P95=37.5d
  On-time prob &lt;= 30d:  23.5% | &lt;= 45d: 100.0%
Scenario: DOMESTIC-VN-FT
  Mean=51.0d | P50=51.0d | P90=54.8d | P95=55.8d
  On-time prob &lt;= 45d:   1.2% | &lt;= 60d: 100.0%
Scenario: RELOC-REGIONAL
  Mean=92.2d | P50=91.5d | P90=105.5d | P95=109.2d
  On-time prob &lt;= 75d:   2.5% | &lt;= 105d:  89.0%

Distribution of total days (RELOC-REGIONAL, N=5000, synthetic):
   67.7 -  76.9 d | ####                         |  231 ( 4.6%)
   76.9 -  86.1 d | ####################         | 1244 (24.9%)
   86.1 -  95.3 d | ############################ | 1721 (34.4%)
   95.3 - 104.5 d | ####################         | 1212 (24.2%)
  104.5 - 113.8 d | ########                     |  508 (10.2%)
  113.8 - 123.0 d | #                            |   84 ( 1.7%)

Runtime (1 run, macOS arm64, Python 3.14.6, NumPy 2.5.2): 21.86 ms
Unit tests: OK 6/6</div>

<p>Đọc các con số đó giống hệt một kỹ sư SRE soi phân vị độ trễ (thời gian chạy đo trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác). Ở kịch bản <code>DOMESTIC-VN-FT</code>, nếu bạn hứa đi làm sau 45 ngày trong khi phải đợi lý lịch xong mới báo nghỉ 30 ngày, xác suất kịp chỉ có <strong>1,2%</strong> — còn nếu thống nhất mốc 60 ngày thì xác suất kịp là <strong>100,0%</strong>. Với kịch bản chuyển vùng <code>RELOC-REGIONAL</code>, trung bình là <code>92,2</code> ngày nhưng đuôi phải kéo vượt <code>105,5</code> ngày ở P90. Hãy luôn chốt ngày bắt đầu quanh P90 thay vì mức lạc quan nhất — và nếu thấy thủ tục có dấu hiệu kéo dài, báo sớm cho recruiter bằng mẫu email điềm tĩnh này:</p>

<pre><code class="language-text">Subject: Start date alignment — [Your Name] ([Role Title])

Hi [Recruiter Name],

Thank you for guiding me through the onboarding steps. I wanted to flag a
quick timeline update early so we can keep everything smooth.

Because I plan to submit my formal [30-day] contractual notice right after
receiving written confirmation that the background check [and work pass]
have cleared — and complete a proper handover for my current team — a target
start date of [New Monday Date] gives us a safe buffer without risking a
last-minute reschedule.

Would [New Monday Date] work with the team's onboarding schedule? I am happy
to share progress as soon as each clearance step completes.

Best regards,
[Your Name]</code></pre>

<h3>5. Nghỉ việc cũ cho đẹp: trình tự báo nghỉ, tài liệu bàn giao kiểu kỹ sư và giữ quan hệ dài lâu</h3>
<p><strong>Liên tưởng đời thường:</strong> nghỉ việc cũ giống như <strong>trả lại một căn phòng trọ đã thuê</strong>. Nếu bạn quét dọn gọn gàng, dán nhãn sẵn từng chìa khoá và ghi một mẩu giấy chỉ công tắc bình nóng lạnh, chủ nhà sẽ trả cọc ngay lập tức và sẵn sàng giới thiệu bạn cho bất kỳ ai hỏi. Nếu bạn vứt đồ bỏ đi rồi sập cửa, tiếng xấu lan nhanh hơn bạn nghĩ — giới kỹ thuật ở Việt Nam và khu vực nhỏ hơn bề ngoài rất nhiều.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 5 · Ngày cuối</span><span class="lz-v"><strong>Lời chào tạm biệt tử tế:</strong> chiều ngày làm việc cuối, gửi tin nhắn ngắn gọn, biết ơn tới đồng đội kèm email cá nhân / LinkedIn. Tuyệt đối không xả bức xúc hay chê bai công ty trên kênh chung hay trong buổi exit interview.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 4 · Bảo mật</span><span class="lz-v"><strong>Trả tài sản và giữ sạch sở hữu trí tuệ:</strong> trả laptop, thẻ ra vào, khoá phần cứng; thu hồi SSH key/token cá nhân từng gắn vào hệ thống; để lại 100% mã nguồn, dữ liệu và tài liệu khách hàng tại công ty.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 3 · Bàn giao</span><span class="lz-v"><strong>Bộ tài liệu bàn giao chuẩn runbook:</strong> ghi rõ kiến trúc dịch vụ, các PR/ticket đang dở, quy trình deploy và cron định kỳ, bẫy rollback và tên người tiếp nhận từng mảng — KHÔNG nhúng mật khẩu hay API key dạng chữ trần.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2 · Giữ chân</span><span class="lz-v"><strong>Bình tĩnh trước counter-offer:</strong> lường trước khả năng sếp cũ đề nghị tăng lương giữ lại. Tôn trọng, nhắc lại mục tiêu nghề nghiệp dài hạn của bạn và tránh tranh cãi cảm tính.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 1 · Báo nghỉ</span><span class="lz-v"><strong>Gặp 1:1 quản lý trực tiếp TRƯỚC, rồi mới gửi email:</strong> luôn nói trực tiếp với sếp trước khi bất kỳ ai khác trong đội biết. Ngay sau buổi nói chuyện, gửi email xin nghỉ ngắn gọn để chốt ngày tính thời gian báo trước bằng văn bản.</span></div>
</div>

<div class="note-ct"><strong>Liên hệ kỹ thuật mẫu từ notes.example:</strong> Nhớ lại hai sự cố vận hành mẫu của <code>notes.example</code>: ngày <strong>10/03/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl trong khi Prisma dùng glibc) khiến build xanh nhưng API chết 502 khoảng bảy phút; và ngày <strong>15/04/2026</strong>, script deploy đẩy <code>HEAD</code> làm lọt 19 commit chưa deploy lên GitHub. Hãy tưởng tượng một kỹ sư rời đội mà không ghi lại ràng buộc Dockerfile, quy trình deploy khoá đúng mã commit (SHA) và job cron dọn đĩa VPS hằng tuần — người ở lại sẽ dẫm đúng những cái mìn đó ngay tuần kế tiếp. Vì thế, một tài liệu bàn giao tốt trông giống hệt một cuốn runbook (sổ tay vận hành) tử tế!</div>

<h4>Chạy thử từng bước (Demo 3): Bộ kiểm toán 4 cổng sẵn sàng nghỉ việc &amp; bàn giao</h4>
<p>Chạy <code>node chay/pvbt-9-4-sau-offer/03-handover-readiness-checker.mjs</code> trên máy bạn. Giống như smoke-test chặn bản deploy hỏng trước khi tráo container, công cụ này kiểm đủ 4 cổng an toàn trước khi nghỉ việc — bao gồm cả quét rò rỉ khoá bí mật hoặc tệp sao chép dữ liệu khách hàng lọt vào hồ sơ bàn giao:</p>

<pre><code class="language-javascript">// chay/pvbt-9-4-sau-offer/03-handover-readiness-checker.mjs
// Bộ kiểm toán 4 cổng sẵn sàng trước khi nộp đơn nghỉ và bàn giao.
// Mọi hồ sơ và chuỗi token giả bên dưới đều là dữ liệu minh hoạ (SYNTHETIC).

const REQUIRED_HANDOVER_DOCS = [
  'architecture_overview',
  'active_tickets_and_prs',
  'deploy_and_cron_runbook',
  'ownership_transfer_list',
  'access_revocation_checklist'
];

const FORBIDDEN_PATTERNS = [
  { id: 'RAW_TOKEN', regex: /(ghp_[A-Za-z0-9_]+|sk-[A-Za-z0-9_]+|BEGIN PRIVATE KEY)/ },
  { id: 'ENV_DUMP', regex: /(DB_PASSWORD=|AWS_SECRET_ACCESS_KEY=)/ },
  { id: 'PROPRIETARY_PERSONAL_COPY', regex: /(personal backup|personal usb|personal drive|customer_export[.]csv)/i }
];

export function evaluateExitReadiness(plan) {
  const issues = [];

  // Cổng 1: Đã an toàn để báo nghỉ chưa?
  if (!plan.offerSignedInWriting) {
    issues.push({ gate: 'GATE-1-SAFE-TO-RESIGN', msg: 'Offer is not signed in writing yet.' });
  }
  if (!plan.backgroundCheckCleared) {
    issues.push({ gate: 'GATE-1-SAFE-TO-RESIGN', msg: 'Background check has not cleared yet.' });
  }
  if (plan.requiresWorkPass &amp;&amp; !plan.workPassApproved) {
    issues.push({ gate: 'GATE-1-SAFE-TO-RESIGN', msg: 'Work pass / IPA is not approved yet.' });
  }

  // Cổng 2: Đủ số ngày báo trước theo hợp đồng?
  if (plan.plannedNoticeDays &lt; plan.contractNoticeDays) {
    issues.push({
      gate: 'GATE-2-NOTICE-COMPLIANCE',
      msg: 'Planned notice (' + plan.plannedNoticeDays + 'd) is shorter than contract requirement (' + plan.contractNoticeDays + 'd).'
    });
  }

  // Cổng 3: Tài liệu bàn giao đủ 5 mảng cốt lõi?
  const present = new Set(plan.handoverDocs || []);
  for (const req of REQUIRED_HANDOVER_DOCS) {
    if (!present.has(req)) {
      issues.push({ gate: 'GATE-3-HANDOVER-COMPLETENESS', msg: 'Missing handover section: ' + req });
    }
  }

  // Cổng 4: Quét rò rỉ khoá bí mật và bản sao dữ liệu nội bộ
  for (const note of plan.notesAndArtifacts || []) {
    for (const pat of FORBIDDEN_PATTERNS) {
      if (pat.regex.test(note)) {
        issues.push({
          gate: 'GATE-4-IP-AND-SECRET-HYGIENE',
          msg: 'Blocked [' + pat.id + '] found in artifact: "' + note.slice(0, 60) + '"'
        });
      }
    }
  }

  return {
    profile: plan.profile,
    status: issues.length === 0 ? 'READY_FOR_CLEAN_EXIT' : 'BLOCKED',
    issueCount: issues.length,
    issues
  };
}</code></pre>

<div class="out">=== OFFBOARDING &amp; HANDOVER READINESS CHECKER ===

Profile : PROFILE-1-RUSHED-EXIT
Status  : BLOCKED (issues: 8)
  [GATE-1-SAFE-TO-RESIGN] Background check has not cleared yet.
  [GATE-1-SAFE-TO-RESIGN] Work pass / IPA is not approved yet.
  [GATE-2-NOTICE-COMPLIANCE] Planned notice (20d) is shorter than contract requirement (30d).
  [GATE-3-HANDOVER-COMPLETENESS] Missing handover section: deploy_and_cron_runbook
  [GATE-3-HANDOVER-COMPLETENESS] Missing handover section: ownership_transfer_list
  [GATE-3-HANDOVER-COMPLETENESS] Missing handover section: access_revocation_checklist
  [GATE-4-IP-AND-SECRET-HYGIENE] Blocked [RAW_TOKEN] found in artifact: "Deploy token for teammate: ghp_DEMO_FAKE_TOKEN_NOT_REAL_999"
  [GATE-4-IP-AND-SECRET-HYGIENE] Blocked [PROPRIETARY_PERSONAL_COPY] found in artifact: "Saved customer_export.csv to personal drive for portfolio re"

Profile : PROFILE-2-CLEAN-EXIT
Status  : READY_FOR_CLEAN_EXIT (issues: 0)
  [OK] All 4 exit gates passed. Ready to resign and hand over cleanly.

Unit tests: OK 6/6</div>

<h4>Mẫu email xin nghỉ việc ngắn gọn &amp; Khung Tài liệu Bàn giao 1 trang</h4>
<pre><code class="language-text">[RESIGNATION EMAIL — Gửi ngay sau buổi nói chuyện 1:1 với quản lý trực tiếp]
Subject: Resignation — [Your Name] (Last Working Day: [DD MMM YYYY])

Hi [Manager Name],

Following our conversation earlier today, I am writing to formally resign
from my position as [Your Title]. In accordance with my [30-day] notice
period, my last working day will be [DD MMM YYYY].

Thank you for your mentorship and for the opportunity to work with the team
on [1-2 key projects]. Over the next [X] weeks, I will focus on completing
a thorough handover document, closing or transferring my open tickets, and
pairing with whoever takes over my modules so the transition is smooth.

Best regards,
[Your Name]

========================================================================

[1-PAGE ENGINEER HANDOVER DOC — Lưu trên wiki ĐỘI, KHÔNG dán mật khẩu trần]
1. Ownership &amp; Scope Summary
   - Services / repos I maintain + links to architecture diagrams
2. Active Work (Open PRs, Tickets, Bugs)
   - Ticket ID | Current status | Next concrete step | New owner
3. Operations, Deploy &amp; Scheduled Jobs
   - Exact deploy script / CI workflow + known pitfalls &amp; rollback steps
   - Weekly/daily cron jobs + monitoring dashboards &amp; alert channels
4. Access &amp; Secret Locations (NO plaintext keys!)
   - Where secrets live (team vault / CI secrets) and which admin rotates them
   - External accounts or on-call rotations needing reassignment before Day 0
5. Key Contacts &amp; Context
   - Product owner, QA contact, upstream/downstream service owners</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép kho mã nguồn công ty, tài liệu thiết kế nội bộ hoặc file dữ liệu mẫu về máy cá nhân / Google Drive "để tham khảo sau này".</strong> Dù chính bạn gõ từng dòng code đó, quyền sở hữu vẫn thuộc về công ty theo hợp đồng và điều khoản NDA/IP (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>). Các công ty lớn đều chạy hệ thống DLP (Data Loss Prevention — chống thất thoát dữ liệu) theo dõi đặc biệt sát các hành vi tải hàng loạt hoặc chép ra USB trong thời gian báo nghỉ. Thứ duy nhất bạn mang theo là dự án cá nhân công khai của chính mình và các câu chuyện STAR kể lại kinh nghiệm bằng lời của bạn mà không lộ dữ liệu mật.</p></div>

<h3>6. Nếu… thì sao? và góc kẻ xấu / rủi ro pháp lý sau khi ký</h3>
<p><strong>Nếu vòng kiểm tra lý lịch gặp trục trặc — ví dụ công ty cũ đã đóng cửa hoặc HR phản hồi quá chậm thì sao?</strong> Đừng hoảng và đừng im lặng. Phản hồi ngay cho đơn vị thẩm tra (kèm CC recruiter) cùng bộ chứng từ thay thế lấy từ Thư mục Chứng từ Gốc của bạn: hợp đồng lao động đã ký, quyết định nghỉ việc hoặc giấy xác nhận hoàn thành OJT, bảng lương, chứng từ thuế thu nhập hoặc sổ bảo hiểm xã hội. Các đơn vị thẩm tra xử lý ca "công ty cũ không phản hồi" rất thường xuyên miễn bạn cung cấp bằng chứng giấy tờ rõ ràng và nhanh chóng.</p>

<p><strong>Nếu sếp cũ đưa lời đề nghị giữ chân (counter-offer — tăng lương hoặc hứa thăng chức) đúng ngày bạn báo nghỉ thì sao?</strong> Hãy dừng lại nhớ xem ban đầu <em>vì sao</em> bạn đi phỏng vấn chỗ mới. Nếu bạn chuyển việc để bước từ gia công sang công ty sản phẩm khu vực, chạm hệ thống quy mô lớn hơn hoặc học chuẩn kỹ thuật cao hơn, một khoản tăng lương phút chót hiếm khi giải quyết được gốc rễ — chưa kể niềm tin hai phía thường khó vẹn nguyên sau khi bạn đã báo đi. Cảm ơn sếp chân thành vì đã ghi nhận đóng góp của bạn, giữ lập trường dứt khoát và bàn giao thật tử tế.</p>

<p><strong>Nếu công ty mới bất ngờ đóng băng tuyển dụng (hiring freeze) hay lùi ngày bắt đầu — hoặc ngược lại, bạn nhận được một offer "trong mơ" sau khi đã lỡ ký offer trước và phân vân chuyện rút lại (renege) thì sao?</strong> Về phía công ty, rủi ro hoãn/đóng băng chính là lý do sống còn khiến bạn phải có quỹ dự phòng và chỉ nghỉ việc sau khi mọi điều kiện đã thông bằng văn bản. Về phía bạn, <strong>renege (lật kèo sau khi đã ký)</strong> có cái giá uy tín rất đắt: đội bên kia đã ngừng phỏng vấn các ứng viên còn lại và có thể gắn cờ không tuyển lại trong nhiều năm. Trước khi đặt bút ký, hãy lịch sự xin thêm vài ngày để khép các vòng cuối đang chạy (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>); chỉ ký khi bạn thật sự đã chốt quyết định.</p>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu &amp; rủi ro bảo mật sau khi ký — cổng kiểm tra lý lịch giả mạo và rò rỉ khoá truy cập khi offboarding:</strong> Có hai nguy cơ an ninh tăng vọt đúng giai đoạn sau khi ký. Thứ nhất, <strong>kẻ xấu gửi email phishing giả mạo cổng kiểm tra lý lịch / nhập môn</strong> ngay lúc ứng viên đang nôn nóng tải lên ảnh CCCD, hộ chiếu, bằng cấp và số tài khoản ngân hàng. <strong>Cách phòng:</strong> trước khi tải lên bất kỳ bản scan giấy tờ cá nhân nào, hãy xác nhận đúng tên đơn vị thẩm tra và tên miền cổng trực tiếp với recruiter qua email tên miền chính thức của công ty — tuyệt đối không nộp "phí thẩm tra" và không cài tệp thực thi lạ. Thứ hai, <strong>offboarding cẩu thả để sót token sống</strong>: giống như vụ tấn công chuỗi cung ứng Ultralytics PyPI tháng 12/2024 (phân tích chính thức trên <code>blog.pypi.org</code>) cho thấy hậu quả của token workflow lộ lọt, việc để sót GitHub token cá nhân, SSH key hoặc tài khoản dùng chung khi rời đi gây rủi ro lớn cho cả công ty cũ lẫn chính bạn. Luôn chạy đủ danh sách thu hồi quyền truy cập với IT/DevOps vào ngày cuối cùng.</p></div>

<h3>7. Ở công ty làm thế nào</h3>
<p>Phía sau cánh gà, công ty sản phẩm khu vực và big tech tách khâu sau khi ký thành 4 tổ riêng biệt để vừa giữ tốc độ vừa đảm bảo bảo mật dữ liệu:</p>
<ul>
<li><strong>Recruiter &amp; Điều phối viên tuyển dụng (Recruiting Coordinator):</strong> quản lý ngày bắt đầu, gửi bộ hồ sơ offer chính thức và làm đầu mối hỗ trợ bạn tới tận Day 1 (theo quy trình công bố trên trang tuyển dụng chính thức của Google, Amazon và Microsoft).</li>
<li><strong>Đơn vị thẩm tra lý lịch độc lập:</strong> tách biệt hoàn toàn khỏi trưởng nhóm tương lai của bạn để tuân thủ luật bảo vệ dữ liệu cá nhân từng vùng. Sếp mới thường chỉ nhìn thấy trạng thái "Đạt / Đang chờ / Cần rà soát", không đọc bảng lương hay giấy tờ cá nhân của bạn.</li>
<li><strong>Đội Chuyển vùng &amp; Luật sư di trú (với vị trí chuyển nước):</strong> xử lý nộp giấy phép lao động, đặt vé máy bay, nhà tạm và gói chuyển vùng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>).</li>
<li><strong>Đội IT &amp; Quản lý mới:</strong> cấp máy tính, tài khoản công ty, phân công buddy (người kèm nhập môn) và lộ trình tháng đầu (bạn có thể đọc thêm <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Làm việc nhóm Agile 8.1 — Đọc codebase lớn</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-4-phat-trien">8.4 — Phản hồi, 1:1 và sự nghiệp</a>).</li>
</ul>
<p>Có một sự thật cộng dồn giá trị suốt bậc thang sự nghiệp nhiều năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Công ty outsourcing</a> → <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">công ty sản phẩm VN &amp; Shopee/Grab</a> → <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Big Tech</a>): kỹ sư chuyển chỗ làm rất nhiều. Anh mentor từng nhận cuốn tài liệu bàn giao chỉn chu của bạn hồi OJT hoàn toàn có thể hai năm sau đang là kỹ sư senior ở Shopee, Grab hoặc AWS — và chính là người giới thiệu nội bộ (referral) đưa CV của bạn lên thẳng đầu danh sách.</p>

<h3>8. Phỏng vấn viên và recruiter sẽ hỏi</h3>
<p>Những trao đổi cuối quy trình và sau offer kiểm tra độ chín chắn, trung thực và tính đáng tin cậy của bạn qua 4 cấp bậc:</p>
<ol>
<li><strong>Cấp Intern / OJT — "Kỳ OJT của trường bạn bắt đầu và kết thúc ngày nào, bạn có giấy xác nhận sinh viên chưa?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Dạ kỳ OJT ở trường của em từ [Ngày bắt đầu] đến [Ngày kết thúc], em đã chuẩn bị sẵn bản PDF bảng điểm và giấy xác nhận sinh viên. Nếu trường có biểu mẫu cần công ty đóng dấu, em sẽ gửi anh/chị ngay sau khi ký thoả thuận ạ."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu tuần thi cuối kỳ trùng thứ Hai nhập môn thì xử lý thế nào?" → Báo thẳng ngày thi từ đầu và hỏi xem có thể bắt đầu thứ Hai tuần kế tiếp hay xin nghỉ nửa buổi đi thi.</li>
  <li><em>Lỗi hay gặp:</em> Nói "ngày nào em cũng đi được" mà không kiểm lịch học/lịch thi, sát Day 1 mới cuống cuồng xin đổi lịch.</li>
  </ul>
</li>
<li><strong>Cấp New Grad / 0–1 năm — "Trên CV có ghi notes.example và LabFlow — đơn vị thẩm tra có cần xác minh hai chỗ này như công ty cũ không?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Dạ không ạ — <code>notes.example</code> là web cá nhân em tự vận hành và <code>LabFlow</code> là đồ án nhóm ở trường, nên em đặt ở mục Dự án chứ không phải việc làm trả lương. Hồ sơ công việc cần xác minh là kỳ thực tập OJT, em đã có sẵn thoả thuận và giấy xác nhận hoàn thành ạ."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Vì sao phải tách rõ hai mục đó?" → Vì đơn vị thẩm tra xác minh bảng lương/HR ở mục công ty cũ; điền dự án cá nhân vào đó sẽ sinh lỗi "không xác minh được" không đáng có.</li>
  <li><em>Lỗi hay gặp:</em> Ghi dự án cá nhân thành "Founder / CTO tại Công ty ABC" trong tờ khai lý lịch khi thực tế không hề có pháp nhân hay bảng lương.</li>
  </ul>
</li>
<li><strong>Cấp 1–2 năm (Công ty sản phẩm VN → Trung tâm khu vực) — "Thời gian báo trước theo hợp đồng của bạn là bao lâu, và ngày bắt đầu sớm nhất khả thi là ngày nào?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Hợp đồng hiện tại của mình yêu cầu báo trước 30 ngày. Để có trách nhiệm với cả hai bên, mình sẽ nộp đơn nghỉ ngay khi nhận xác nhận bằng văn bản rằng kiểm tra lý lịch và giấy phép lao động đã thông, làm đủ 30 ngày để bàn giao đàng hoàng và nghỉ đệm 7 ngày để chuyển sang — nên mốc [Ngày cụ thể] là thực tế nhất."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Bạn có thể báo nghỉ sớm hơn để vào sớm 2 tuần không?" → Lịch sự giải thích rằng bạn muốn chờ xác nhận văn bản cho mọi điều kiện để tránh rủi ro gián đoạn công việc lẫn bàn giao vội.</li>
  <li><em>Lỗi hay gặp:</em> Hứa đi làm sau đúng 30 ngày mà quên cộng thời gian kiểm tra lý lịch và giấy phép, dẫn tới phải xin lùi lịch sát ngày.</li>
  </ul>
</li>
<li><strong>Cấp 3+ năm (Big Tech toàn cầu) — "Bạn sẽ xử lý việc bàn giao kiến thức và người tham chiếu thế nào để không ảnh hưởng đội hiện tại?"</strong>
  <ul>
  <li><em>Câu trả lời mẫu ngắn:</em> "Trên tờ khai thẩm tra mình sẽ chọn không liên hệ công ty hiện tại trước khi nghỉ và cung cấp hợp đồng/bảng lương thay thế. Về người tham chiếu, mình đã xin phép trước hai quản lý/tech lead cũ từng làm chung dự án. Sau khi thông giấy tờ, mình sẽ gặp 1:1 sếp hiện tại trước, rồi bàn giao đầy đủ runbook và chuyển rõ người phụ trách cho từng dịch vụ và lịch trực on-call."</li>
  <li><em>Câu hỏi đào sâu "vì sao" tiếp theo:</em> "Nếu công ty hiện tại đưa counter-offer rất cao thì sao?" → Trả lời điềm tĩnh rằng bạn đã cân nhắc kỹ phạm vi công việc và lộ trình kỹ thuật dài hạn trước khi ký nên quyết định là dứt khoát.</li>
  <li><em>Lỗi hay gặp:</em> Nói xấu công ty cũ ngay trong cuộc gọi chốt với recruiter — họ sẽ lập tức đặt dấu hỏi xem hai năm sau bạn sẽ nói về <em>chính họ</em> như thế nào.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-9-4-sau-offer/01-background-check-diff-auditor.mjs</code> trên máy bạn và kiểm tra dòng <code>Unit tests: OK 6/6</code>. Sau đó thêm một hồ sơ giả định thứ tư phản ánh đúng các mục trên CV <em></em>của chính bạn (trường, kỳ thực tập, dự án cá nhân) và xác nhận kết quả ra <code>CLEAR (flags: 0)</code>.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-9-4-sau-offer/02-start-date-timeline-planner.py</code> (hoặc <code>python3</code> có cài <code>numpy</code> trên máy bạn) và kiểm tra <code>Unit tests: OK 6/6</code>. Thử đổi <code>notice</code> của <code>DOMESTIC-VN-FT</code> từ <code>30</code> lên <code>45</code> (hợp đồng không xác định thời hạn) rồi ghi lại mốc P50 và P90 mới.</li>
<li>Chạy <code>node chay/pvbt-9-4-sau-offer/03-handover-readiness-checker.mjs</code> và kiểm tra <code>Unit tests: OK 6/6</code>. Đọc kỹ cả 8 lỗi chặn trên <code>PROFILE-1-RUSHED-EXIT</code> để thấy vì sao Cổng 1 và Cổng 4 ngăn những sai lầm đắt giá nhất.</li>
<li>Tạo sẵn thư mục <code>career-document-vault/</code> trên máy bạn (hoặc ổ lưu trữ mã hoá) với đủ 4 thư mục con như Mục 2, và lập danh sách 2–3 người tham chiếu tiềm năng mà bạn sẽ xây dựng uy tín làm việc tốt trong kỳ OJT và dự án tới.</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba chương trình chạy xanh <code>Unit tests: OK 6/6</code>, bạn ghi lại được mốc P90 cho thời hạn báo trước 45 ngày, hồ sơ tự kiểm của bạn ra <code>CLEAR</code> và thư mục <code>career-document-vault/</code> đã được tạo sẵn trên máy.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Conditional Offer (offer có điều kiện)</span><span class="v">Thư mời nhận việc chỉ có hiệu lực trọn vẹn sau khi ứng viên hoàn tất các điều kiện đi kèm — thường là kiểm tra lý lịch và giấy phép lao động.</span></div>
<div class="kv"><span class="k">Background Check (kiểm tra lý lịch)</span><span class="v">Quy trình xác minh danh tính, học vấn, mốc ngày/chức danh làm việc và lý lịch tư pháp do đơn vị độc lập thực hiện sau khi ký offer.</span></div>
<div class="kv"><span class="k">Reference Check (kiểm tra người tham chiếu)</span><span class="v">Phản hồi định tính từ quản lý, mentor hoặc đồng nghiệp senior cũ từng trực tiếp làm việc với bạn về năng lực kỹ thuật và phối hợp đội.</span></div>
<div class="kv"><span class="k">Notice Period (thời gian báo trước)</span><span class="v">Số ngày bắt buộc theo hợp đồng và luật lao động tính từ lúc nộp đơn xin nghỉ bằng văn bản tới ngày làm việc cuối cùng.</span></div>
<div class="kv"><span class="k">Counter-Offer (lời đề nghị giữ chân)</span><span class="v">Đề nghị tăng lương, chức danh hoặc hứa hẹn mới từ công ty cũ sau khi bạn thông báo nghỉ việc.</span></div>
<div class="kv"><span class="k">Handover / Knowledge Transfer (bàn giao kiến thức)</span><span class="v">Tài liệu hoá kiểu runbook và hướng dẫn trực tiếp trong thời gian báo trước để đồng đội tiếp quản hệ thống trơn tru.</span></div>
<div class="kv"><span class="k">Offboarding (quy trình rời công ty)</span><span class="v">Các bước kết thúc chính thức: trả thiết bị, thu hồi khoá truy cập/SSH key, ký biên bản bàn giao và tuân thủ NDA/IP.</span></div>
<div class="kv"><span class="k">Renege (rút lại offer đã ký)</span><span class="v">Huỷ bỏ thư mời sau khi đã đặt bút ký — hành động để lại ảnh hưởng uy tín rất lớn với nhà tuyển dụng đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Coi việc chuyển việc như chuyển đổi blue-green: tuyệt đối không nộp đơn nghỉ việc cũ trước khi nhận xác nhận bằng văn bản rằng kiểm tra lý lịch (và giấy phép lao động, nếu chuyển vùng) đã thông.</li>
<li>Giữ sẵn Thư mục Chứng từ Gốc (CCCD/hộ chiếu, bảng điểm/bằng cấp, hợp đồng, bảng lương, giấy xác nhận hoàn thành) và đảm bảo CV, tờ khai và hồ sơ gốc khớp 100%, tách rõ dự án cá nhân khỏi việc làm trả lương.</li>
<li>Luôn xin phép người tham chiếu trước khi gửi thông tin liên hệ, đính kèm tóm tắt ngữ cảnh 5 dòng, và nhớ chọn "Không liên hệ công ty hiện tại" trên tờ khai thẩm tra trước khi báo nghỉ.</li>
<li>Tính ngược ngày bắt đầu quanh mức an toàn P90 (<code>T<sub>bg</sub> + T<sub>visa</sub> + T<sub>notice</sub> + T<sub>buffer</sub></code>) theo đúng hợp đồng đã ký và luật lao động hiện hành — không cược vào kịch bản nhanh nhất.</li>
<li>Nghỉ việc cũ cho đẹp: nói 1:1 với quản lý trực tiếp trước rồi mới gửi email nghỉ, bàn giao tài liệu kiểu runbook sạch mật khẩu trần, và để lại 100% mã nguồn cùng dữ liệu công ty.</li>
<li>Học tiếp <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a> để nắm đúng cổng chính phủ cho làm remote và chuyển ra nước ngoài, rồi gom toàn bộ mẫu tài liệu Chương 9 vào <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Bài 9.6</a>.</li>
</ul>

<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How we hire</span><span class="lc-sub">Trang chính thức của Google mô tả toàn bộ các chặng từ đánh giá, offer cho tới chuẩn bị nhập môn.</span></span>
</a>
<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How we hire</span><span class="lc-sub">Hướng dẫn chính thức của Amazon từ nộp hồ sơ, quyết định tuyển dụng, ký offer tới bước chuẩn bị nhận việc.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring process</span><span class="lc-sub">Trang chính thức của Microsoft về quy trình phỏng vấn, trao đổi offer và chuẩn bị cho ngày đi làm đầu tiên.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Bộ Nhân lực Singapore (MOM) — Employment Pass</span><span class="lc-sub">Cổng chính phủ chính thức để kiểm tra bước xử lý giấy phép lao động trước khi chốt ngày bắt đầu khi chuyển sang Singapore.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Tài liệu mã nguồn mở cho kỹ sư phần mềm về đánh giá offer, ứng xử sau offer và chuyển đổi công việc.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — Remote work and relocation: Singapore, Japan, Europe, the US — pointing only to official sources|||9.5 — Làm remote và chuyển ra nước ngoài: Singapore, Nhật, châu Âu, Mỹ — chỉ trỏ nguồn chính thức",
      slug: "pvbt-9-5-ra-nuoc-ngoai",
      type: "LESSON",
      isFreePreview: true,
      description: "Bản đồ trang chính phủ chính thức cho Singapore (MOM), Nhật (ISA), Đức (Make it in Germany) và Mỹ (USCIS — chỉ nêu định tính), nguyên tắc không tư vấn visa cụ thể, so sánh làm remote từ Việt Nam (EOR vs nhà thầu) bằng phép tính múi giờ và chi phí ẩn chạy thật với Node.js + NumPy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · Offers, compensation and moving abroad</span>
<h2>Remote work or relocation: read official government portals, pick the right work model, and never rely on forum hearsay for visas</h2>
<p class="lead">Once you know how to unpack a multi-year equity and relocation package (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Lesson 9.1</a>) and manage background checks and notice periods (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>), a practical career question comes up for almost every engineer aiming beyond Vietnam: <strong>should you work remotely from Vietnam for a foreign company, or relocate to Singapore, Japan, Europe, or the US?</strong> This lesson does <strong>not</strong> give individual visa or tax legal advice — immigration rules change every year. Instead, it gives you the exact official government portals to verify rules yourself, runs real Node.js and Python/NumPy tools to model timezone overlap and hidden contractor costs, and walks through the contract and security traps that trip up engineers working across borders.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<h3>1. Four cross-border paths — and the rule of reading only official government portals</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 — Reading and negotiating an offer</a> and <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-5-chat">Technical English at Work 4.5 — Self-contained Slack/Teams messages and async etiquette</a>: Vietnamese employment contract basics (NDA, intellectual property, written verification) and writing clear asynchronous messages when teammates are offline. Within this course, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Lesson 9.1</a> already covered relocation packages (lump sum vs. reimbursement, tax gross-up, clawback) and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Lesson 1.5</a> introduced regional hubs like Shopee and Grab. This lesson builds directly on top of those foundations to cover <strong>official government visa portals, cross-border remote contract models (EOR vs. contractor), timezone math, and remote/relocation red flags</strong>.</p></div>

<p><strong>Everyday analogy:</strong> planning an international tech career is like <strong>crossing an international border with current passport rules versus relying on a friend who traveled there two years ago</strong>. Your friend might cheerfully tell you, "Last time they barely checked anything at the gate" — and by the time you reach the counter, the rule has changed and you are turned away. Immigration policies, minimum qualification frameworks, and eligible occupations are updated regularly by governments. The only trustworthy starting point is the official government portal on the day you apply, backed by the hiring company&#39;s immigration counsel.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Level 4 · High Barrier</span><span class="lz-v"><strong>Quota-Heavy Markets &amp; Intra-Company Transfers (e.g., the US):</strong> complex employer-sponsored work categories with annual caps or prior overseas tenure requirements; for engineers in Vietnam, often reached via a regional office first rather than a cold jump (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Lesson 10.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Level 3 · Relocation</span><span class="lz-v"><strong>Direct Employer-Sponsored Relocation (Singapore, Japan, Germany/EU):</strong> you interview from Vietnam, receive a written offer, and the employer + immigration counsel sponsor your work pass before you fly.</span></div>
<div class="lz-layer"><span class="lz-k">Level 2 · Cross-Border</span><span class="lz-v"><strong>Remote from Vietnam for an Overseas Company (EOR or Independent Contractor):</strong> no work visa needed because you stay in Vietnam, but you handle timezone gaps, async discipline, contract type, and local tax/social compliance.</span></div>
<div class="lz-layer"><span class="lz-k">Level 1 · Foundation</span><span class="lz-v"><strong>Vietnam Office with Global/Regional Projects (e.g., FPT Software OJT, Vietnam tech hubs of regional firms):</strong> standard Vietnamese labor contract, zero immigration risk, ideal first step to build English/Japanese fluency and production evidence (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a>).</span></div>
</div>

<div class="callout warn"><p><strong>Strict boundary — NO specific visa or tax legal advice in this lesson:</strong> You will <strong>not</strong> see hardcoded minimum salary thresholds, visa point-score cutoffs, or personal tax brackets for any country here. Governments revise those figures periodically; copying last year&#39;s numbers from a blog post can make you plan around obsolete rules. Always verify eligibility on the official government portals listed in Section 2, rely on the employer&#39;s appointed immigration counsel (Global Mobility team) for visa filings, and consult official tax authorities or a licensed local tax advisor for personal tax obligations.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — treating outdated forum posts or word-of-mouth as official immigration rules.</strong> Comments such as "just earn X and Singapore EP is automatic" or "any IT job in Europe gives you instant residency" are routinely wrong or outdated by the time you read them. A candidate who resigns from their current job based on forum rumors — before an official work pass is approved in writing — risks ending up unemployed without legal authorization to travel. Check only official government pages and wait for written approval.</p></div>

<h3>2. Official government portal map: Singapore, Japan, Europe (Germany), and the US</h3>
<p>When you target an overseas office on your career ladder, bookmark the official authority for that country first — before reading any third-party summary:</p>

<table>
<thead>
<tr><th>Destination</th><th>Official Government Authority</th><th>What to Check Directly on the Official Portal</th><th>Practical Context for Engineers from Vietnam</th></tr>
</thead>
<tbody>
<tr><td><strong>Singapore</strong></td><td><strong>Ministry of Manpower (MOM)</strong> — <a href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">Employment Pass (mom.gov.sg)</a></td><td>Who submits the application (an eligible employer or appointed employment agent — not the candidate paying out of pocket), current eligibility and assessment criteria, qualification verification rules, and pass renewal/dependent terms.</td><td>Closest major regional hub to Vietnam (1-hour time difference). Home to regional headquarters of <a href="https://careers.shopee.sg/" target="_blank" rel="noopener">Shopee</a>, <a href="https://www.grab.careers/" target="_blank" rel="noopener">Grab</a>, and APAC engineering offices of global big-tech firms. English is the standard engineering language.</td></tr>
<tr><td><strong>Japan</strong></td><td><strong>Immigration Services Agency of Japan (ISA)</strong> — <a href="https://www.isa.go.jp/en/" target="_blank" rel="noopener">isa.go.jp/en/</a></td><td>Official residence status categories for engineers/specialists, English-language procedure guides, and sponsor-led pre-entry documentation steps (such as Certificate of Eligibility procedures documented by ISA).</td><td>Natural bridge for engineers who work on Japanese client projects at an outsourcing firm or learn Japanese alongside IT. Some international product companies in Tokyo operate in English, while many traditional firms require Japanese — verify each official job posting.</td></tr>
<tr><td><strong>Europe (Example: Germany)</strong></td><td><strong>Make it in Germany</strong> (German Federal Government Portal) — <a href="https://www.make-it-in-germany.com/en/" target="_blank" rel="noopener">make-it-in-germany.com/en/</a></td><td>Official work-visa pathways for qualified professionals and IT specialists, degree/experience recognition procedures, visa application steps at the local German embassy/consulate, and government-authored onboarding guides.</td><td>One of the clearest official portals in the world for non-EU software engineers. Many Berlin/Munich/European product teams run engineering in English, though daily life benefits from learning the local language over time.</td></tr>
<tr><td><strong>United States</strong></td><td><strong>U.S. Citizenship and Immigration Services (USCIS)</strong> — open the official USCIS website directly in your browser</td><td>Official employer-sponsored temporary work categories, cap/lottery vs. intra-company transfer categories, and employer petition steps. <em>(Note: open the official USCIS portal directly in your browser rather than via automated link checks.)</em></td><td>Very high bar and complex immigration rules. For engineers starting in Vietnam, a realistic multi-year path is often joining a regional or European office of a global company first, building a strong track record, and discussing internal transfer with employer immigration counsel later.</td></tr>
</tbody>
</table>

<p>Follow this five-step verification workflow whenever a recruiter mentions relocation sponsorship:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Open Official Domain</span><span class="lz-d">Verify the domain belongs to the government (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>, or USCIS directly). Ignore agency ads ranking above it.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check Effective Date</span><span class="lz-d">Confirm you are reading the current year&#39;s policy and requirements, not an archived PDF or an older news summary.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Confirm Sponsor Role</span><span class="lz-d">Check which forms the employer/immigration counsel must file and which personal documents (passport, degree, transcripts) you must prepare.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Align Start Date Buffer</span><span class="lz-d">Never give notice at your current job (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>) until written offer conditions and work-pass approval milestones are clear.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Ask Immigration Counsel</span><span class="lz-d">Direct every case-specific question (degree matching, spouse pass, travel during processing) to the company&#39;s appointed immigration lawyers.</span></div>
</div>

<h4>Run it yourself (Demo 1): Official-source relocation readiness audit</h4>
<p>Before spending months chasing a target country with missing prerequisites, run <code>node chay/pvbt-9-5-ra-nuoc-ngoai/01-official-source-readiness-audit.mjs</code>. This script does <strong>not</strong> predict visa approval — it audits preparation blockers (passport validity, degree/experience check, employer sponsor, forum hearsay risk, and prior personal project IP disclosure) across four realistic career profiles from Vietnam:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-official-source-readiness-audit.mjs</span>
<span class="tok-comment">// Audits preparation readiness for four cross-border career profiles against</span>
<span class="tok-comment">// official government portal checklists (NOT visa legal advice, NOT approval prediction).</span>
<span class="tok-comment">// Demonstrates why candidates must verify current rules ONLY on official portals.</span>

import assert from 'node:assert/strict';

const OFFICIAL_PORTALS = {
  SG: {
    region: 'Singapore',
    authority: 'Ministry of Manpower (MOM) - Employment Pass',
    url: 'https://www.mom.gov.sg/passes-and-permits/employment-pass',
    note: 'Employer or appointed employment agent submits the application; check current eligibility framework on mom.gov.sg.',
  },
  JP: {
    region: 'Japan',
    authority: 'Immigration Services Agency of Japan (ISA)',
    url: 'https://www.isa.go.jp/en/',
    note: 'Check official residence status categories and sponsor-led procedures directly on isa.go.jp/en/.',
  },
  DE: {
    region: 'Germany / Europe',
    authority: 'Make it in Germany (German Federal Government Portal)',
    url: 'https://www.make-it-in-germany.com/en/',
    note: 'Check IT specialist work routes, degree/experience recognition, and embassy steps on make-it-in-germany.com/en/.',
  },
  US: {
    region: 'United States',
    authority: 'U.S. Citizenship and Immigration Services (USCIS)',
    url: 'Check official USCIS portal directly in your browser (uscis.gov)',
    note: 'Complex employer-sponsored categories (annual caps or intra-company transfer); always follow employer immigration counsel.',
  },
};

function auditProfile(profile) {
  const portal = OFFICIAL_PORTALS[profile.targetMarket];
  const blockers = [];
  const actions = [];
  let readinessScore = 100;

  if (!profile.hasValidPassportOver12Mo) {
    blockers.push('PASSPORT_GAP: Renew passport so validity comfortably exceeds 12 months before filing.');
    readinessScore -= 20;
  }

  if (!profile.hasCompletedDegree &amp;&amp; profile.yearsFullTimeExp &lt; 3) {
    blockers.push('DEGREE_OR_EXP_CHECK: No completed degree yet and &lt;3 yrs full-time exp; verify official degree/experience rules or target official student internship tracks.');
    readinessScore -= 25;
  }

  if (!profile.hasEmployerSponsor &amp;&amp; profile.workMode === 'RELOCATION') {
    blockers.push('NO_SPONSOR_YET: Relocation work passes require an eligible sponsoring employer (except specific official job-seeker schemes - verify on official portal).');
    readinessScore -= 25;
  }

  if (profile.reliedOnForumHearsay) {
    blockers.push('UNVERIFIED_SOURCE_RISK: Plan currently relies on forum posts or word-of-mouth; replace every assumption with current official portal text.');
    readinessScore -= 20;
  }

  if (!profile.languageReadyForMarket) {
    actions.push('LANGUAGE_PREP: Verify job language requirement (English for regional/global teams; Japanese if targeting Japanese-speaking teams).');
    readinessScore -= 10;
  }

  if (profile.hasPriorPersonalProjects &amp;&amp; !profile.documentedPriorInventions) {
    actions.push('IP_DISCLOSURE_PREP: Prepare a concise list of prior personal projects (e.g., notes.example, TaskHub) to disclose cleanly before signing.');
  }

  readinessScore = Math.max(0, readinessScore);

  const recommendedNextStep =
    profile.stage === 'STUDENT_OJT'
      ? 'Finish OJT + degree cleanly; build English + production evidence first, or apply only to official university internship programs.'
      : blockers.length &gt; 0
      ? 'Resolve blockers and verify every requirement directly on the official government portal before accepting or resigning.'
      : 'Ready to engage employer Global Mobility / immigration counsel and verify exact timelines in writing.';

  return {
    id: profile.id,
    label: profile.label,
    targetMarket: portal.region,
    authority: portal.authority,
    officialUrl: portal.url,
    readinessScore,
    blockers,
    actions,
    recommendedNextStep,
  };
}

const PROFILES = [
  {
    id: 'P1-OJT',
    label: 'University student (Year 3-4, upcoming Outsourcing OJT) -&gt; Aiming Singapore later',
    stage: 'STUDENT_OJT',
    targetMarket: 'SG',
    workMode: 'RELOCATION',
    hasValidPassportOver12Mo: true,
    hasCompletedDegree: false,
    yearsFullTimeExp: 0,
    hasEmployerSponsor: false,
    reliedOnForumHearsay: true,
    languageReadyForMarket: false,
    hasPriorPersonalProjects: true,
    documentedPriorInventions: false,
  },
  {
    id: 'P2-SG',
    label: 'Backend/DevOps Engineer (1.5 yrs VN product co + degree) -&gt; Singapore Regional Hub',
    stage: 'EARLY_CAREER',
    targetMarket: 'SG',
    workMode: 'RELOCATION',
    hasValidPassportOver12Mo: true,
    hasCompletedDegree: true,
    yearsFullTimeExp: 1.5,
    hasEmployerSponsor: true,
    reliedOnForumHearsay: false,
    languageReadyForMarket: true,
    hasPriorPersonalProjects: true,
    documentedPriorInventions: true,
  },
  {
    id: 'P3-JP',
    label: 'Outsourcing Engineer (2 yrs Japan client project + degree) -&gt; Japan Tech Role',
    stage: 'EARLY_CAREER',
    targetMarket: 'JP',
    workMode: 'RELOCATION',
    hasValidPassportOver12Mo: false,
    hasCompletedDegree: true,
    yearsFullTimeExp: 2,
    hasEmployerSponsor: true,
    reliedOnForumHearsay: false,
    languageReadyForMarket: true,
    hasPriorPersonalProjects: false,
    documentedPriorInventions: false,
  },
  {
    id: 'P4-DE',
    label: 'AI/Backend Engineer (3 yrs exp + degree) -&gt; Germany / EU Tech Team',
    stage: 'MID_CAREER',
    targetMarket: 'DE',
    workMode: 'RELOCATION',
    hasValidPassportOver12Mo: true,
    hasCompletedDegree: true,
    yearsFullTimeExp: 3,
    hasEmployerSponsor: true,
    reliedOnForumHearsay: false,
    languageReadyForMarket: true,
    hasPriorPersonalProjects: true,
    documentedPriorInventions: false,
  },
];

const audits = PROFILES.map(auditProfile);

<span class="tok-comment">// --- Unit tests (6 assertions) ---</span>
assert.equal(audits.length, 4);
assert.equal(audits[0].readinessScore, 20); <span class="tok-comment">// -25 degree/exp, -25 sponsor, -20 hearsay, -10 language</span>
assert.equal(audits[1].readinessScore, 100);
assert.equal(audits[1].blockers.length, 0);
assert.ok(audits[2].blockers.some((b) =&gt; b.startsWith('PASSPORT_GAP')));
assert.ok(audits[3].actions.some((a) =&gt; a.startsWith('IP_DISCLOSURE_PREP')));

console.log('Unit tests: OK 6/6');
console.log('=== OFFICIAL-SOURCE RELOCATION READINESS AUDIT (PREPARATION ONLY - NOT VISA ADVICE) ===');
console.log('');

for (const a of audits) {
  console.log('[' + a.id + '] ' + a.label);
  console.log('  Target: ' + a.targetMarket + ' | Readiness score: ' + a.readinessScore + '/100');
  console.log('  Official authority: ' + a.authority);
  console.log('  Verify rules at   : ' + a.officialUrl);
  if (a.blockers.length === 0) {
    console.log('  Blockers          : NONE (proceed with employer immigration counsel)');
  } else {
    console.log('  Blockers (' + a.blockers.length + ')      :');
    for (const b of a.blockers) {
      console.log('    - ' + b);
    }
  }
  if (a.actions.length &gt; 0) {
    console.log('  Prep actions (' + a.actions.length + ')  :');
    for (const act of a.actions) {
      console.log('    - ' + act);
    }
  }
  console.log('  Next step         : ' + a.recommendedNextStep);
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== OFFICIAL-SOURCE RELOCATION READINESS AUDIT (PREPARATION ONLY - NOT VISA ADVICE) ===

[P1-OJT] University student (Year 3-4, upcoming Outsourcing OJT) -&gt; Aiming Singapore later
  Target: Singapore | Readiness score: 20/100
  Official authority: Ministry of Manpower (MOM) - Employment Pass
  Verify rules at   : https://www.mom.gov.sg/passes-and-permits/employment-pass
  Blockers (3)      :
    - DEGREE_OR_EXP_CHECK: No completed degree yet and &lt;3 yrs full-time exp; verify official degree/experience rules or target official student internship tracks.
    - NO_SPONSOR_YET: Relocation work passes require an eligible sponsoring employer (except specific official job-seeker schemes - verify on official portal).
    - UNVERIFIED_SOURCE_RISK: Plan currently relies on forum posts or word-of-mouth; replace every assumption with current official portal text.
  Prep actions (2)  :
    - LANGUAGE_PREP: Verify job language requirement (English for regional/global teams; Japanese if targeting Japanese-speaking teams).
    - IP_DISCLOSURE_PREP: Prepare a concise list of prior personal projects (e.g., notes.example, TaskHub) to disclose cleanly before signing.
  Next step         : Finish OJT + degree cleanly; build English + production evidence first, or apply only to official university internship programs.

[P2-SG] Backend/DevOps Engineer (1.5 yrs VN product co + degree) -&gt; Singapore Regional Hub
  Target: Singapore | Readiness score: 100/100
  Official authority: Ministry of Manpower (MOM) - Employment Pass
  Verify rules at   : https://www.mom.gov.sg/passes-and-permits/employment-pass
  Blockers          : NONE (proceed with employer immigration counsel)
  Next step         : Ready to engage employer Global Mobility / immigration counsel and verify exact timelines in writing.

[P3-JP] Outsourcing Engineer (2 yrs Japan client project + degree) -&gt; Japan Tech Role
  Target: Japan | Readiness score: 80/100
  Official authority: Immigration Services Agency of Japan (ISA)
  Verify rules at   : https://www.isa.go.jp/en/
  Blockers (1)      :
    - PASSPORT_GAP: Renew passport so validity comfortably exceeds 12 months before filing.
  Next step         : Resolve blockers and verify every requirement directly on the official government portal before accepting or resigning.

[P4-DE] AI/Backend Engineer (3 yrs exp + degree) -&gt; Germany / EU Tech Team
  Target: Germany / Europe | Readiness score: 100/100
  Official authority: Make it in Germany (German Federal Government Portal)
  Verify rules at   : https://www.make-it-in-germany.com/en/
  Blockers          : NONE (proceed with employer immigration counsel)
  Prep actions (1)  :
    - IP_DISCLOSURE_PREP: Prepare a concise list of prior personal projects (e.g., notes.example, TaskHub) to disclose cleanly before signing.
  Next step         : Ready to engage employer Global Mobility / immigration counsel and verify exact timelines in writing.</div>

<p>Measured on the authoring machine (macOS arm64, Node.js v26.8.1 — deterministic logic, identical on your machine). Notice how <code>P1-OJT</code> scores <code>20/100</code> not because the student lacks talent, but because timing matters: finishing your OJT and university degree cleanly is part of your real multi-year ladder (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Lesson 10.1</a>), while <code>P3-JP</code> catches a small operational detail — renewing a passport early — that can otherwise delay a start date by weeks.</p>

<h3>3. Working remotely from Vietnam for an overseas company — the reality behind "foreign pay at home"</h3>
<p><strong>Everyday analogy:</strong> working remotely as an independent contractor for a foreign company is like <strong>running a small home workshop that exports custom parts to Europe</strong>. You save on flights and expensive overseas rent, which feels great — but you also own your own power/internet backup, adjust to your client&#39;s opening hours, handle invoices and local tax filings yourself, and absorb the risk if the buyer cancels the service contract on short notice.</p>

<p>When a foreign company hires you while you live in Vietnam, there are <strong>three completely different legal arrangements</strong>. Always ask which one applies during the first recruiter screen:</p>

<table>
<thead>
<tr><th>Arrangement</th><th>Who Signs Your Contract</th><th>Leave, Insurance &amp; Tax Handling</th><th>Main Advantage &amp; Main Trade-off</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Local Subsidiary (Vietnam Entity)</strong></td><td>The foreign company&#39;s registered Vietnamese office.</td><td>Standard Vietnamese labor contract: statutory social/health insurance, paid annual leave, and employer-withheld personal income tax (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>).</td><td>Lowest administrative friction and full local labor protection; pay is usually benchmarked to Vietnam local bands rather than overseas bands.</td></tr>
<tr><td><strong>2. Employer of Record (EOR)</strong></td><td>A licensed local EOR partner in Vietnam hired by the overseas company.</td><td>Standard Vietnamese labor contract via the EOR: paid in VND, statutory insurance and tax withholding handled locally, while you report daily to the overseas engineering team.</td><td>Combines overseas team scope with compliant Vietnamese employment protection; company pays an EOR fee, so some small startups skip it.</td></tr>
<tr><td><strong>3. Independent Contractor (Direct Service Agreement)</strong></td><td>Direct B2B or individual service contract with the overseas entity.</td><td>Usually <strong>no</strong> statutory paid leave, <strong>no</strong> employer-paid social insurance, paid via international wire/payment platform, and <strong>you</strong> are responsible for checking and filing local taxes/insurance yourself (verify with official Vietnamese tax authorities or a licensed accountant).</td><td>Highest headline monthly invoice and global reach, but hidden costs (unpaid days off, self-funded gear/health coverage, FX/wire fees, shorter termination notice) can significantly erode real pre-tax value — the hypothetical worked example below drops by nearly 20%.</td></tr>
</tbody>
</table>

<h4>The math intuition behind timezone overlap &amp; hidden contractor costs — by hand and in NumPy (Demo 2)</h4>
<p><strong>Plain-English intuition first:</strong> two numbers decide whether a remote job from Vietnam stays healthy past Month 6: (1) how many hours per day your working window overlaps with the team (so you are not trapped in midnight calls), and (2) how much of a headline contractor invoice actually remains once you account for unpaid days off, equipment, insurance, and international transfer fees.</p>

<p><strong>Formula 1 — Daily Timezone Overlap on the 24-hour UTC clock:</strong> convert both your local work window and the overseas team&#39;s work window into UTC intervals <code>[a, b]</code> (splitting into two segments if an interval crosses midnight <code>24:00</code>), then sum segment intersections:</p>
<ul>
<li><code>Overlap = Σ max(0, min(b<sub>1</sub>, b<sub>2</sub>) - max(a<sub>1</sub>, a<sub>2</sub>))</code></li>
</ul>
<p>Where <code>[a<sub>1</sub>, b<sub>1</sub>]</code> is your local work window converted to UTC, <code>[a<sub>2</sub>, b<sub>2</sub>]</code> is the overseas team&#39;s window in UTC, and <code>Σ</code> sums across split segments if an interval crosses midnight.</p>
<p><strong>Hand calculation (Vietnam <code>UTC+7</code> working <code>09:00–18:00</code> ⇒ <code>[2, 11] UTC</code>):</strong></p>
<ul>
<li><strong>Germany winter (<code>UTC+1</code>, <code>09:00–18:00 CET</code> ⇒ <code>[8, 17] UTC</code>):</strong> <code>min(11, 17) - max(2, 8) = 11 - 8 = 3.0 hours</code> (that is <code>15:00–18:00</code> Vietnam time = <code>09:00–12:00</code> Berlin time — comfortable afternoon collaboration!).</li>
<li><strong>US West Coast winter (<code>UTC-8</code>, <code>09:00–18:00 PST</code> ⇒ <code>[17, 24]</code> and <code>[0, 2] UTC</code>):</strong> overlap with <code>[2, 11]</code> is <code>0.0 hours</code>! Shift your Vietnam workday slightly earlier to <code>07:00–16:00</code> (<code>[0, 9] UTC</code>) and suddenly <code>min(9, 2) - max(0, 0) = 2.0 hours</code> (<code>07:00–09:00</code> VN = <code>16:00–18:00</code> PST) — real live overlap <strong>without pulling night shifts</strong>!</li>
</ul>

<p><strong>Formula 2 — Pre-Tax Effective Contractor Value (Hypothetical Numbers Only):</strong> suppose an EOR contract and a contractor agreement both show a hypothetical headline of <code>$36,000/yr</code> (<code>$3,000/mo</code>) across <code>260</code> workdays/year (<code>52 weeks × 5 days</code>). If the EOR role gives <code>26</code> paid days off (15 PTO + 11 public holidays), you work <code>234 days = 1,872 hours</code> for <code>$36,000</code> ⇒ <code>$36,000 / 1,872 = $19.23/hr</code>. If the contractor takes the exact same <code>26</code> days off unpaid, billed revenue drops to <code>36,000 × (234 / 260) = $32,400</code>. Subtract illustrative self-funded costs — laptop/backup internet (<code>$1,200</code>), health/safety coverage (<code>$1,800</code>), and <code>1.5%</code> wire/FX spread (<code>32,400 × 0.015 = $486</code>) — and pre-tax value kept is <code>32,400 - 1,200 - 1,800 - 486 = $28,914</code> (<strong>19.68% less than EOR before personal income tax!</strong>).</p>

<p>Verify every single hand-calculated number in Python + NumPy by running <code>.venv/bin/python chay/pvbt-9-5-ra-nuoc-ngoai/02-timezone-overlap-and-mode-model.py</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-timezone-overlap-and-mode-model.py</span>
<span class="tok-comment"># Verifies two practical cross-border calculations using NumPy:</span>
<span class="tok-comment"># (1) Daily working-hour overlap between Vietnam (UTC+7) and 5 international hubs</span>
<span class="tok-comment"># (2) Pre-tax effective annual value &amp; hourly rate of a HYPOTHETICAL Remote Contractor</span>
<span class="tok-comment">#     contract vs. a HYPOTHETICAL Local/EOR contract with the same headline $36,000/yr.</span>
<span class="tok-comment"># NOTE: ALL MONEY NUMBERS ARE 100% HYPOTHETICAL FOR LEARNING ONLY - NOT TAX ADVICE.</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)


def to_utc_intervals(local_start, local_end, utc_offset):
    """Convert a local [start, end] work window into 1 or 2 intervals inside [0, 24) UTC."""
    s = local_start - utc_offset
    e = local_end - utc_offset
    if s &lt; 0 and e &lt;= 0:
        return [(s + 24.0, e + 24.0)]
    if s &lt; 0 &lt; e:
        return [(s + 24.0, 24.0), (0.0, e)]
    if s &gt;= 24:
        return [(s - 24.0, e - 24.0)]
    if e &gt; 24:
        return [(s, 24.0), (0.0, e - 24.0)]
    return [(s, e)]


def overlap_hours(vn_start, vn_end, team_start, team_end, team_offset, vn_offset=7.0):
    vn_iv = to_utc_intervals(vn_start, vn_end, vn_offset)
    tm_iv = to_utc_intervals(team_start, team_end, team_offset)
    total = 0.0
    for a1, b1 in vn_iv:
        for a2, b2 in tm_iv:
            total += max(0.0, min(b1, b2) - max(a1, a2))
    return total


HUBS = [
    ("Singapore (UTC+8)", 8.0),
    ("Tokyo / Japan (UTC+9)", 9.0),
    ("Berlin Winter (UTC+1)", 1.0),
    ("Berlin Summer (UTC+2)", 2.0),
    ("US West / PST (UTC-8)", -8.0),
]

standard_vn = np.array([overlap_hours(9.0, 18.0, 9.0, 18.0, off) for _, off in HUBS])
early_vn = np.array([overlap_hours(7.0, 16.0, 9.0, 18.0, off) for _, off in HUBS])

<span class="tok-comment"># --- Part 2: Hypothetical EOR vs Contractor effective value (PRE-TAX ONLY) ---</span>
<span class="tok-comment"># Baseline: 260 workdays/yr (52 weeks x 5 days), 8 hours/day</span>
WORKDAYS_YR = 260.0
PAID_OFF_DAYS = 26.0  <span class="tok-comment"># 15 PTO + 11 public holidays (illustrative)</span>
HEADLINE_ANNUAL = 36000.0  <span class="tok-comment"># HYPOTHETICAL $3,000/month x 12</span>

<span class="tok-comment"># Array rows: [EOR/Local, Contractor (No Time Off), Contractor (Takes Same 26 Days Unpaid)]</span>
headline_arr = np.array([HEADLINE_ANNUAL, HEADLINE_ANNUAL, HEADLINE_ANNUAL])
paid_days_arr = np.array([WORKDAYS_YR, WORKDAYS_YR, WORKDAYS_YR - PAID_OFF_DAYS])
worked_days_arr = np.array([WORKDAYS_YR - PAID_OFF_DAYS, WORKDAYS_YR, WORKDAYS_YR - PAID_OFF_DAYS])

gross_billed = headline_arr * (paid_days_arr / WORKDAYS_YR)
gear_and_backup = np.array([0.0, 1200.0, 1200.0])  <span class="tok-comment"># Laptop depreciation + backup internet</span>
self_insurance = np.array([0.0, 1800.0, 1800.0])   <span class="tok-comment"># Self-funded health/safety coverage</span>
fx_fee_rate = np.array([0.0, 0.015, 0.015])        <span class="tok-comment"># Wire + FX spread (~1.5% illustrative)</span>
fx_fees = gross_billed * fx_fee_rate

net_pre_tax = gross_billed - gear_and_backup - self_insurance - fx_fees
worked_hours = worked_days_arr * 8.0
effective_hourly = net_pre_tax / worked_hours
gap_vs_eor_pct = ((net_pre_tax - net_pre_tax[0]) / net_pre_tax[0]) * 100.0

<span class="tok-comment"># --- Unit tests (6 assertions) ---</span>
assert abs(standard_vn[0] - 8.0) &lt; 1e-9, "Singapore overlap should be 8.0h"
assert abs(standard_vn[1] - 7.0) &lt; 1e-9, "Japan overlap should be 7.0h"
assert abs(standard_vn[2] - 3.0) &lt; 1e-9, "Berlin winter overlap should be 3.0h"
assert abs(standard_vn[4] - 0.0) &lt; 1e-9, "US West PST standard overlap should be 0.0h"
assert abs(early_vn[4] - 2.0) &lt; 1e-9, "US West PST with 07:00-16:00 VN should give 2.0h"
assert abs(net_pre_tax[2] - 28914.0) &lt; 1e-6, "Contractor taking 26 unpaid days pre-tax should be 28914"

print("Unit tests: OK 6/6")
print("=== PART 1: DAILY WORKING-HOUR OVERLAP FROM VIETNAM (UTC+7) ===")
print("Team local hours assumed: 09:00-18:00 local | VN standard: 09:00-18:00 | VN early: 07:00-16:00")
print("")

for idx, (name, _) in enumerate(HUBS):
    h_std = standard_vn[idx]
    h_early = early_vn[idx]
    bar = "#" * int(round(h_std * 2)) + "." * int(round((9.0 - h_std) * 2))
    print(
        f"  {name:&lt;23} | VN 09-18: {h_std:4.1f}h [{bar}] | VN 07-16: {h_early:4.1f}h"
    )

print("")
print("=== PART 2: [HYPOTHETICAL PRE-TAX MODEL] EOR vs CONTRACTOR AT SAME $36,000/YR HEADLINE ===")
print("Note: Pre-tax comparison ONLY (excludes personal income tax - verify local tax rules with authorities).")
labels = [
    "EOR / Local Entity (26 paid days off)",
    "Contractor (0 days off, self-funded)",
    "Contractor (26 unpaid days off, self-funded)",
]
for i, label in enumerate(labels):
    print(f"  {label}")
    print(
        f"    Billed: &#36;{gross_billed[i]:8.0f} | Self costs+FX: &#36;{(gear_and_backup[i] + self_insurance[i] + fx_fees[i]):6.0f} | "
        f"Pre-tax kept: &#36;{net_pre_tax[i]:8.0f} ({gap_vs_eor_pct[i]:+6.2f}% vs EOR) | "
        f"Effective/hr: &#36;{effective_hourly[i]:5.2f}"
    )

required_contractor_headline = (HEADLINE_ANNUAL + 1200.0 + 1800.0) / ((WORKDAYS_YR - PAID_OFF_DAYS) / WORKDAYS_YR * (1.0 - 0.015))
print("")
print(f"  Break-even contractor headline to match $36,000 EOR pre-tax with same 26 days off: ~&#36;{required_contractor_headline:,.0f}/yr (+{(required_contractor_headline / HEADLINE_ANNUAL - 1) * 100:.1f}%)")</code></pre>

<div class="out">Unit tests: OK 6/6
=== PART 1: DAILY WORKING-HOUR OVERLAP FROM VIETNAM (UTC+7) ===
Team local hours assumed: 09:00-18:00 local | VN standard: 09:00-18:00 | VN early: 07:00-16:00

  Singapore (UTC+8)       | VN 09-18:  8.0h [################..] | VN 07-16:  8.0h
  Tokyo / Japan (UTC+9)   | VN 09-18:  7.0h [##############....] | VN 07-16:  9.0h
  Berlin Winter (UTC+1)   | VN 09-18:  3.0h [######............] | VN 07-16:  1.0h
  Berlin Summer (UTC+2)   | VN 09-18:  4.0h [########..........] | VN 07-16:  2.0h
  US West / PST (UTC-8)   | VN 09-18:  0.0h [..................] | VN 07-16:  2.0h

=== PART 2: [HYPOTHETICAL PRE-TAX MODEL] EOR vs CONTRACTOR AT SAME $36,000/YR HEADLINE ===
Note: Pre-tax comparison ONLY (excludes personal income tax - verify local tax rules with authorities).
  EOR / Local Entity (26 paid days off)
    Billed: $   36000 | Self costs+FX: $     0 | Pre-tax kept: $   36000 ( +0.00% vs EOR) | Effective/hr: $19.23
  Contractor (0 days off, self-funded)
    Billed: $   36000 | Self costs+FX: $  3540 | Pre-tax kept: $   32460 ( -9.83% vs EOR) | Effective/hr: $15.61
  Contractor (26 unpaid days off, self-funded)
    Billed: $   32400 | Self costs+FX: $  3486 | Pre-tax kept: $   28914 (-19.68% vs EOR) | Effective/hr: $15.45

  Break-even contractor headline to match $36,000 EOR pre-tax with same 26 days off: ~$43,993/yr (+22.2%)</div>

<p>Measured on the authoring machine (macOS arm64, Python 3.14.6, NumPy 2.5.2 — deterministic arithmetic, identical on your machine). Look at that bottom line: to match a hypothetical <code>$36,000/yr</code> EOR offer pre-tax while taking the same 26 days off, a contractor needs roughly <code>$43,993/yr</code> (<code>+22.2%</code> higher headline) — even before comparing personal income tax rules!</p>

<p>If you want a clean matplotlib bar chart on your own laptop to compare overlap hours across your target hubs, run this snippet locally (this snippet is not executed on the authoring machine — matplotlib is not installed here; on your laptop run <code>uv add matplotlib</code> or <code>pip install matplotlib</code>, and the chart will visualize the exact same numbers computed by NumPy above):</p>

<pre><code class="language-python"><span class="tok-comment"># Optional local visualization (run on your machine after installing matplotlib)</span>
import matplotlib.pyplot as plt
import numpy as np

hubs = ["Singapore", "Tokyo", "Berlin (W)", "Berlin (S)", "US West"]
vn_std = np.array([8.0, 7.0, 3.0, 4.0, 0.0])
vn_early = np.array([8.0, 9.0, 1.0, 2.0, 2.0])

x = np.arange(len(hubs))
width = 0.35
fig, ax = plt.subplots(figsize=(8, 4))
ax.bar(x - width / 2, vn_std, width, label="VN 09:00-18:00")
ax.bar(x + width / 2, vn_early, width, label="VN 07:00-16:00")
ax.set_ylabel("Daily Overlap (hours)")
ax.set_title("Daily Working-Hour Overlap with Vietnam (UTC+7)")
ax.set_xticks(x)
ax.set_xticklabels(hubs)
ax.legend()
plt.tight_layout()
plt.savefig("timezone-overlap.png", dpi=150)</code></pre>

<h3>4. Five-station contract &amp; operations audit + English clarification email</h3>
<p>Whether you choose direct relocation or cross-border remote work, audit these five operational stations before signing:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Legal Work Status &amp; Sponsorship</div><div class="lz-nsub">Relocation must be backed by a legal work pass filed before you work on-site. Remote work must clearly specify Local Entity vs. EOR vs. Independent Contractor.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Timezone, Async Culture &amp; On-Call</div><div class="lz-nsub">Confirm expected core overlap hours, meeting cadence, and whether on-call rotations apply across timezones. Practice concise async updates (<a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-5-chat">Technical English 4.5</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">IP &amp; Prior Personal Projects</div><div class="lz-nsub">Many foreign contracts include broad IP assignment clauses. Request a <strong>Prior Inventions / Outside Activities</strong> schedule so existing personal work is documented transparently upfront.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hardware Isolation &amp; Data Privacy</div><div class="lz-nsub">Keep company code, VPNs, and credentials strictly on a company-issued laptop — never mix production customer data with your personal dev machine. Cross-border data rules will also be covered in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Payment, Notice Period &amp; Exit Rules</div><div class="lz-nsub">Confirm currency, wire/FX fee payer, payment cycle (for contractors: Net-15/Net-30 — paid 15 or 30 days after invoice date), termination notice length, and any relocation clawback (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Lesson 9.1</a>).</div></div></div>
</div>

<div class="note-ct"><strong>Sample engineering connection from notes.example &amp; TaskHub:</strong> Minh operates <code>notes.example</code> (Cloudflare → nginx → Docker on a VPS, Cloudflare R2 media storage, multi-provider LLM gateway) and develops <code>TaskHub</code>. Two lessons from his own production history apply immediately to cross-border offers: (1) before signing an overseas or remote contract, disclose <code>notes.example</code> and <code>TaskHub</code> cleanly on a <em>Prior Inventions</em> attachment and keep them 100% on personal hardware outside work hours; (2) remember the <strong>02/05/2026</strong> incident when running local dev/test with live R2 keys polluted the production bucket with 64 test files and sent real test emails — when working remotely for an overseas company handling regulated customer data, mixing personal and company machines or credentials can turn a minor mistake into a severe contract breach.</div>

<h4>Run it yourself (Demo 3): Cross-border remote &amp; relocation contract red-flag checker</h4>
<p>Run <code>node chay/pvbt-9-5-ra-nuoc-ngoai/03-remote-reloc-contract-checker.mjs</code> to see how an automated checklist separates safe relocation/EOR packages from high-risk remote offers that demand illegal work or unsustainable night shifts:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-remote-reloc-contract-checker.mjs</span>
<span class="tok-comment">// Audits three HYPOTHETICAL cross-border offers (Relocation, Remote EOR, Remote Contractor)</span>
<span class="tok-comment">// for legal/operational red flags: visa filing responsibility, tourist-visa trap, IP/prior projects,</span>
<span class="tok-comment">// timezone sustainability, and payment/termination risk.</span>

import assert from 'node:assert/strict';

function checkCrossBorderOffer(offer) {
  const redFlags = [];
  const clarifyQuestions = [];

  if (offer.asksToWorkOnTouristVisa) {
    redFlags.push('CRITICAL_ILLEGAL_WORK: Never work on a tourist/business-visitor visa while waiting for a work pass.');
  }

  if (offer.asksCandidateToPayVisaFeeUpfront) {
    redFlags.push('CRITICAL_SCAM_OR_BAD_PRACTICE: Legitimate employers pay corporate work-pass/counsel fees directly; never wire upfront "visa deposits".');
  }

  if (offer.workMode === 'RELOCATION' &amp;&amp; !offer.providesImmigrationCounsel) {
    clarifyQuestions.push('Will the company appoint immigration counsel to file the work pass and cover official filing fees?');
  }

  if (offer.workMode === 'REMOTE_CONTRACTOR') {
    if (!offer.hasPaidTimeOff) {
      clarifyQuestions.push('Are public holidays and annual leave unpaid? Confirm exact invoicing schedule and payment terms (e.g., Net-15/Net-30).');
    }
    if (offer.noticePeriodDays &lt; 14) {
      redFlags.push('SHORT_TERMINATION_BUFFER: Contractor agreement has &lt;14 days termination notice; keep an emergency savings buffer.');
    }
    clarifyQuestions.push('Confirm I am responsible for my own local tax/social filings as an independent contractor and verify payment currency/wire fees.');
  }

  if (offer.requiresRegularNightShiftsVN) {
    redFlags.push('HEALTH_TIMEZONE_RISK: Full night-shift hours from Vietnam hurt long-term health and focus; ask for an async-first schedule with 2-3h overlap.');
  }

  if (!offer.hasPriorInventionsCarveOut) {
    clarifyQuestions.push('Can we attach a Prior Inventions / Outside Activities schedule listing my existing personal projects (e.g., notes.example, TaskHub) built on personal hardware outside work hours?');
  }

  if (!offer.providesCompanyLaptop) {
    clarifyQuestions.push('Will the company ship a dedicated work laptop, or is there a hardware stipend so personal and company keys stay strictly isolated?');
  }

  let verdict = 'GREEN_PROCEED_WITH_WRITTEN_CHECKS';
  if (redFlags.some((f) =&gt; f.startsWith('CRITICAL_'))) {
    verdict = 'STOP_DO_NOT_SIGN';
  } else if (redFlags.length &gt; 0) {
    verdict = 'YELLOW_RENEGOTIATE_TERMS';
  }

  return {
    id: offer.id,
    label: offer.label,
    workMode: offer.workMode,
    verdict,
    redFlags,
    clarifyQuestions,
  };
}

const CASES = [
  {
    id: 'CASE-1-SG-RELOC',
    label: 'Hypothetical Singapore Regional Hub Relocation (EP sponsored)',
    workMode: 'RELOCATION',
    asksToWorkOnTouristVisa: false,
    asksCandidateToPayVisaFeeUpfront: false,
    providesImmigrationCounsel: true,
    hasPaidTimeOff: true,
    noticePeriodDays: 30,
    requiresRegularNightShiftsVN: false,
    hasPriorInventionsCarveOut: false,
    providesCompanyLaptop: true,
  },
  {
    id: 'CASE-2-EU-EOR',
    label: 'Hypothetical European Product Team via Vietnam EOR (3h overlap)',
    workMode: 'REMOTE_EOR',
    asksToWorkOnTouristVisa: false,
    asksCandidateToPayVisaFeeUpfront: false,
    providesImmigrationCounsel: false,
    hasPaidTimeOff: true,
    noticePeriodDays: 30,
    requiresRegularNightShiftsVN: false,
    hasPriorInventionsCarveOut: true,
    providesCompanyLaptop: true,
  },
  {
    id: 'CASE-3-RISKY-REMOTE',
    label: 'Hypothetical Overseas Startup (Contractor, night shift, "fly on tourist visa first")',
    workMode: 'REMOTE_CONTRACTOR',
    asksToWorkOnTouristVisa: true,
    asksCandidateToPayVisaFeeUpfront: false,
    providesImmigrationCounsel: false,
    hasPaidTimeOff: false,
    noticePeriodDays: 7,
    requiresRegularNightShiftsVN: true,
    hasPriorInventionsCarveOut: false,
    providesCompanyLaptop: false,
  },
];

const reports = CASES.map(checkCrossBorderOffer);

<span class="tok-comment">// --- Unit tests (6 assertions) ---</span>
assert.equal(reports.length, 3);
assert.equal(reports[0].verdict, 'GREEN_PROCEED_WITH_WRITTEN_CHECKS');
assert.equal(reports[0].clarifyQuestions.length, 1);
assert.equal(reports[1].verdict, 'GREEN_PROCEED_WITH_WRITTEN_CHECKS');
assert.equal(reports[1].clarifyQuestions.length, 0);
assert.equal(reports[2].verdict, 'STOP_DO_NOT_SIGN');

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL AUDIT] CROSS-BORDER REMOTE &amp; RELOCATION CONTRACT CHECKER ===');
console.log('');

for (const r of reports) {
  console.log('[' + r.id + '] ' + r.label);
  console.log('  Mode    : ' + r.workMode + ' | Verdict: ' + r.verdict);
  if (r.redFlags.length === 0) {
    console.log('  Red flags : NONE');
  } else {
    console.log('  Red flags (' + r.redFlags.length + '):');
    for (const f of r.redFlags) {
      console.log('    ! ' + f);
    }
  }
  if (r.clarifyQuestions.length === 0) {
    console.log('  Clarify   : Core legal/IP/hardware terms already clear in writing.');
  } else {
    console.log('  Questions to email recruiter before signing (' + r.clarifyQuestions.length + '):');
    for (const q of r.clarifyQuestions) {
      console.log('    - ' + q);
    }
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL AUDIT] CROSS-BORDER REMOTE &amp; RELOCATION CONTRACT CHECKER ===

[CASE-1-SG-RELOC] Hypothetical Singapore Regional Hub Relocation (EP sponsored)
  Mode    : RELOCATION | Verdict: GREEN_PROCEED_WITH_WRITTEN_CHECKS
  Red flags : NONE
  Questions to email recruiter before signing (1):
    - Can we attach a Prior Inventions / Outside Activities schedule listing my existing personal projects (e.g., notes.example, TaskHub) built on personal hardware outside work hours?

[CASE-2-EU-EOR] Hypothetical European Product Team via Vietnam EOR (3h overlap)
  Mode    : REMOTE_EOR | Verdict: GREEN_PROCEED_WITH_WRITTEN_CHECKS
  Red flags : NONE
  Clarify   : Core legal/IP/hardware terms already clear in writing.

[CASE-3-RISKY-REMOTE] Hypothetical Overseas Startup (Contractor, night shift, "fly on tourist visa first")
  Mode    : REMOTE_CONTRACTOR | Verdict: STOP_DO_NOT_SIGN
  Red flags (3):
    ! CRITICAL_ILLEGAL_WORK: Never work on a tourist/business-visitor visa while waiting for a work pass.
    ! SHORT_TERMINATION_BUFFER: Contractor agreement has &lt;14 days termination notice; keep an emergency savings buffer.
    ! HEALTH_TIMEZONE_RISK: Full night-shift hours from Vietnam hurt long-term health and focus; ask for an async-first schedule with 2-3h overlap.
  Questions to email recruiter before signing (4):
    - Are public holidays and annual leave unpaid? Confirm exact invoicing schedule and payment terms (e.g., Net-15/Net-30).
    - Confirm I am responsible for my own local tax/social filings as an independent contractor and verify payment currency/wire fees.
    - Can we attach a Prior Inventions / Outside Activities schedule listing my existing personal projects (e.g., notes.example, TaskHub) built on personal hardware outside work hours?
    - Will the company ship a dedicated work laptop, or is there a hardware stipend so personal and company keys stay strictly isolated?</div>

<h4>English clarification email template (sponsorship, remote model &amp; prior projects)</h4>
<p>Send a concise email like this right after a recruiter screen or before signing an international offer (structured using <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Technical English at Work 4.1</a>):</p>

<pre><code class="language-text">Subject: Quick clarifications on work setup &amp; timeline — [Role Name] — [Your Name]

Hi [Recruiter Name],

Thank you for walking me through the [Role Name] opportunity. I am very interested in the team
and the technical challenges you described.

Before we move to the next stage, could you help clarify four practical details?
1. Work arrangement: Is this role hired via direct relocation with a company-sponsored work pass,
   via a Vietnam Employer of Record (EOR), or as an independent contractor?
2. Visa &amp; timeline (if relocating): Will your Global Mobility / immigration counsel handle the work-pass
   filing, and what buffer do you recommend before I give notice at my current company?
3. Timezone &amp; hardware (if remote): What core daily overlap hours are expected from Vietnam (UTC+7),
   and will the company provide a dedicated work laptop?
4. Prior personal projects: I maintain a non-competing personal learning website built before applying.
   Is there a standard Prior Inventions / Outside Activities disclosure form I can fill out?

Thank you very much for your time — this helps me plan responsibly on my end.

Best regards,
[Your Name]</code></pre>

<h3>5. What if…? and the scammer / supply-chain trap in remote hiring</h3>
<p><strong>What if you are still a Year 3–4 student heading into your internship without a completed university degree yet — can you relocate abroad immediately?</strong> Official full-time work passes in many countries tie closely to a completed university degree or several years of documented experience (check the exact official portal for your target country). Students who go abroad before graduation almost always do so through <strong>official company university internship programs</strong> (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-7-thuc-tap">Lesson 1.7</a>) that sponsor student-intern permits. For most students, the most reliable path is finishing OJT and graduating cleanly, building 1–2 years of strong production track record at a Vietnamese product or regional company, and then interviewing for relocated or regional roles (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Lesson 10.2</a>).</p>

<p><strong>What if a foreign startup tells you: "Fly over on a tourist visa first, work in our office for a month while we sort out the work permit"?</strong> <strong>Refuse immediately.</strong> Performing paid work on a tourist or short-term visitor entry violates immigration law in virtually every destination country and can result in deportation or a multi-year re-entry ban. No legitimate regional or global tech employer asks candidates to break immigration law to start earlier.</p>

<p><strong>What if a remote US company expects you to work 22:00–06:00 Vietnam time permanently?</strong> Model the overlap first (Demo 2). Chronic overnight shifts erode sleep, coding judgment, and long-term health. Ask politely whether the team can operate <strong>async-first</strong> with a structured 2–3 hour daily overlap (such as <code>07:00–09:00</code> VN for US West Coast afternoon or <code>15:00–18:00</code> VN for Europe morning). If they insist on full-time night shifts, weigh whether the role is genuinely sustainable.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming a job labeled "Remote" means "work from anywhere on Earth".</strong> Most big-tech and regional "Remote" postings actually mean <em>remote within a specific tax jurisdiction</em> (for example, "Remote — US" or "Remote — Singapore") because employing someone physically located in another country triggers corporate tax (permanent establishment), local labor law, and data-residency rules. Always check the exact country list on the official posting before investing weeks into preparation.</p></div>

<div class="callout danger"><p><strong>🕵️ Scammer &amp; malicious-test angle — "remote take-home repo malware" and "guaranteed visa brokers":</strong> Beyond upfront visa-fee scams, cross-border job seekers face two dangerous traps. First, attackers impersonating overseas Web3 or AI startups recruit Node.js and Python engineers for high-paying remote roles and send a GitHub/Bitbucket "take-home test repository" asking you to run <code>npm install</code> or <code>pip install</code> on your personal laptop. Hidden install hooks or obfuscated dependencies execute silently to steal SSH keys, browser session cookies, cloud tokens, and wallets — the same supply-chain risk seen in real incidents like the <strong>December 2024 Ultralytics PyPI supply-chain attack</strong> (documented on the official <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">PyPI Security Blog</a>, where compromised GitHub Actions workflows pushed malicious package releases <code>8.3.41/42/45/46</code>). Second, rogue brokers advertise "guaranteed Singapore Employment Pass or European work visa without technical interviews" in exchange for hefty deposits — leading to lost money or fraudulent filings that permanently damage your immigration record. <strong>Defense:</strong> (1) Never run code from an unverified remote startup on a machine holding your real SSH keys, R2/AWS credentials, or browser logins — inspect <code>package.json</code>/install scripts first and run unknown repos only inside a disposable sandboxed VM/container. (2) Verify every company on its official career domain and check every visa rule only on <code>mom.gov.sg</code>, <code>isa.go.jp/en/</code>, <code>make-it-in-germany.com/en/</code>, or USCIS directly.</p></div>

<h3>6. How companies actually do this</h3>
<p>Behind the scenes, regional hubs and global big-tech employers separate technical evaluation from immigration and cross-border compliance:</p>
<ul>
<li><strong>Same hiring bar, separate Global Mobility lane:</strong> On official portals such as Shopee, Grab, Amazon, Google, and Microsoft, interviewers grade your coding, system design, SRE/ML, and behavioral signals on the exact same rubric whether you sit in Ho Chi Minh City or Singapore. Once the hiring committee or debrief reaches <em>Hire</em>, a specialized <strong>Global Mobility team</strong> and external immigration law firm take over the legal work-pass process.</li>
<li><strong>Start dates flex around official processing times:</strong> Legitimate employers expect international work passes to take weeks to months depending on the country and season. Offer letters for relocated hires typically state that employment is contingent on obtaining legal work authorization and allow start dates to adjust cleanly if government processing takes longer than estimated (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>).</li>
<li><strong>Why many big-tech companies prefer hub offices or internal transfers over arbitrary remote countries:</strong> Running payroll, labor compliance, security equipment shipping, and corporate tax filings in a country requires either a local legal entity or an approved EOR partner. That is why joining a company&#39;s regional hub (Singapore, Japan, Europe) — or its Vietnam office where available — and using formal <strong>internal transfer</strong> programs after 1–2 years of strong performance is far more common than negotiating ad-hoc "work from anywhere" exceptions as a new hire.</li>
<li><strong>Clear written communication beats guesswork:</strong> Recruiters handle visa and EOR questions every single day. Asking calmly and early about sponsorship eligibility, EOR vs. contractor structure, and prior personal project disclosures shows professionalism — never embarrassment.</li>
</ul>

<h3>7. What interviewers and recruiters will ask</h3>
<p>Questions about work authorization, relocation readiness, and remote collaboration appear early with recruiters and later with hiring managers:</p>
<ol>
<li><strong>Intern / OJT level — "Will you now or in the future require sponsorship for employment visa status?"</strong>
  <ul>
  <li><em>Model answer:</em> "Yes — I am a Vietnamese citizen currently studying at [your university]. For roles outside Vietnam, I will require company sponsorship under the appropriate internship or work-pass category, and I am happy to share my passport and university schedule early so your team can plan."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Do you know your exact graduation date and available internship window?" → Give exact months so the recruiter can match you to official student recruiting windows (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-7-thuc-tap">Lesson 1.7</a>).</li>
  <li><em>Common mistake:</em> Clicking "No, I do not need sponsorship" just to pass an automated application filter — when HR discovers the mismatch later, the application or offer is immediately withdrawn for inaccuracy.</li>
  </ul>
</li>
<li><strong>New Grad / 0–1 year level — "You are based in Vietnam — how would you work effectively with an engineering team in a different time zone?"</strong>
  <ul>
  <li><em>Model answer:</em> "I rely on structured asynchronous communication — writing self-contained PR descriptions, clear tickets with reproduction steps, and concise end-of-day handoffs — while protecting our daily overlap window for live design reviews and unblocking. For example, with a European team, 15:00–18:00 Vietnam time gives us 3–4 hours of daily real-time overlap."</li>
  <li><em>Likely follow-up ("Why?"):</em> "What do you do when you get blocked while the rest of the team is asleep?" → Explain how you document what you already tried, post one clear question with your hypothesis, and switch cleanly to a second non-blocked task until they reply.</li>
  <li><em>Common mistake:</em> Saying "No problem, I can stay online 24/7 whenever you ping me" — sounds unsustainable and signals poor async habits.</li>
  </ul>
</li>
<li><strong>Mid-level / 1–2 years (VN → Singapore / Japan / Germany) — "Are you genuinely ready to relocate, and what timeline do you expect before your start date?"</strong>
  <ul>
  <li><em>Model answer:</em> "Yes, I have researched the official government work-pass portal and realistic living costs in the city, and I am ready to relocate with company sponsorship. After work-pass approval, I need to honor my contractual notice period and complete a clean handover at my current job, so I would coordinate the exact start date with your Global Mobility team."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Would you resign immediately upon signing the offer?" → Always state clearly that you will coordinate resignation timing with immigration counsel once work-pass milestones are confirmed (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Lesson 9.4</a>).</li>
  <li><em>Common mistake:</em> Promising "I can fly next week" without accounting for work-pass processing and legal notice periods.</li>
  </ul>
</li>
<li><strong>Senior / 3+ years (Global / Distributed role) — "How do you maintain code quality, architectural alignment, and reliable incident handoffs across distributed time zones?"</strong>
  <ul>
  <li><em>Model answer:</em> "Distributed teams fail when context lives only in hallway chats. I push design decisions into short written RFCs before coding, keep CI smoke tests and runbooks up to date so any region can deploy safely, and structure incident handoffs with three fields: current customer impact, mitigations already tried, and the single next check to run."</li>
  <li><em>Likely follow-up ("Why?"):</em> "Can you share a real example where unclear handoffs or environment mixing caused an outage?" → Draw truthfully from your own lessons (such as separating dev/prod storage keys and using a single controlled deploy script on <code>notes.example</code>).</li>
  <li><em>Common mistake:</em> Treating remote leadership as simply "scheduling more Zoom meetings" instead of improving written systems and automated guardrails.</li>
  </ul>
</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li>Run <code>node chay/pvbt-9-5-ra-nuoc-ngoai/01-official-source-readiness-audit.mjs</code> and verify <code>Unit tests: OK 6/6</code>. Then edit the <code>PROFILES</code> array to add your own honest profile today (current year at university / years of experience, passport validity, target market, personal projects) and note every blocker it flags.</li>
<li>Run <code>.venv/bin/python chay/pvbt-9-5-ra-nuoc-ngoai/02-timezone-overlap-and-mode-model.py</code> (or <code>python3</code> with <code>numpy</code> on your machine) and verify <code>Unit tests: OK 6/6</code>. Test a second hypothetical contractor rate (for example, <code>$45,000/yr</code> vs. <code>$36,000/yr</code> EOR) and verify whether the effective hourly rate clears your break-even bar.</li>
<li>Run <code>node chay/pvbt-9-5-ra-nuoc-ngoai/03-remote-reloc-contract-checker.mjs</code> and verify <code>Unit tests: OK 6/6</code>. Flip <code>asksToWorkOnTouristVisa</code> and <code>providesCompanyLaptop</code> on <code>CASE-1-SG-RELOC</code> to watch the verdict and email checklist change automatically.</li>
<li>Open <strong>one</strong> official government portal matching your 2–3 year target (<code>mom.gov.sg</code> for Singapore, <code>isa.go.jp/en/</code> for Japan, or <code>make-it-in-germany.com/en/</code> for Germany), read its overview page directly, and save the official URL plus 3 bullet notes into your Chapter 9 portfolio notes for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lesson 9.6</a>.</li>
</ol>
<p><strong>Done when:</strong> all three scripts print <code>Unit tests: OK 6/6</code>, you have a personalized readiness audit output with zero forum-hearsay assumptions, your own timezone/contractor break-even numbers, and one official government portal bookmarked with 3 verified notes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Work Pass / Visa Sponsorship</span><span class="v">Legal process where an eligible employer petitions government authorities so a foreign citizen can work legally in that country.</span></div>
<div class="kv"><span class="k">Employment Pass (EP)</span><span class="v">Singapore&#39;s main work pass for foreign professionals, managers, and specialists — rules and eligibility are published solely by MOM on <code>mom.gov.sg</code>.</span></div>
<div class="kv"><span class="k">Employer of Record (EOR)</span><span class="v">A licensed third-party company in your home country that legally employs you on behalf of an overseas company, handling local payroll, tax, and insurance.</span></div>
<div class="kv"><span class="k">Independent Contractor</span><span class="v">Self-employed service provider invoicing an overseas client directly — typically no paid leave or employer insurance, and you manage local tax compliance yourself.</span></div>
<div class="kv"><span class="k">Async Communication</span><span class="v">Sharing complete context in writing (tickets, PRs, RFCs, status updates) so teammates in other timezones can act without waiting for a live call.</span></div>
<div class="kv"><span class="k">Overlap Hours</span><span class="v">The daily window when your local working hours intersect with your remote team&#39;s working hours on the shared UTC clock.</span></div>
<div class="kv"><span class="k">Global Mobility / Immigration Counsel</span><span class="v">Specialized company team and appointed lawyers who manage work-pass filings, compliance, and relocation logistics.</span></div>
<div class="kv"><span class="k">Prior Inventions Disclosure</span><span class="v">A formal contract attachment listing personal projects built before joining (e.g., <code>notes.example</code>, <code>TaskHub</code>) so ownership stays unambiguous.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>This lesson does <strong>not</strong> give individual visa or tax advice: government rules change frequently, so verify requirements only on official portals — Singapore MOM (<code>mom.gov.sg</code>), Japan ISA (<code>isa.go.jp/en/</code>), Germany (<code>make-it-in-germany.com/en/</code>), or USCIS directly for the US — and work with employer immigration counsel.</li>
<li>Pick the cross-border path that matches your current ladder step: Vietnam office with global projects → regional/EOR remote → employer-sponsored relocation → internal transfer to quota-heavy markets (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chapter 10</a>).</li>
<li>Never confuse an EOR contract with an independent contractor agreement: at the same hypothetical headline figure, unpaid leave, self-funded gear/insurance, and FX fees can quietly cut contractor pre-tax value by nearly 20%.</li>
<li>Calculate real daily UTC overlap before accepting a remote job: Singapore (8h) and Japan (7h) fit standard Vietnam hours naturally, Germany gives 3–4h afternoon overlap, and US West Coast requires early-morning overlap or strict async culture rather than permanent night shifts.</li>
<li>Never work on a tourist visa, never pay upfront "visa broker deposits", never lie on sponsorship questions, and never run unverified remote take-home repositories on a machine holding real SSH keys or production credentials.</li>
<li>Next, bring together total compensation, RSU math, English negotiation, and your international target plan in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lesson 9.6 — Lab &amp; Project Milestone 9</a>.</li>
</ul>

<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Singapore Ministry of Manpower — Employment Pass</span><span class="lc-sub">Official Singapore government portal for Employment Pass eligibility, employer application rules, and verification requirements.</span></span>
</a>
<a class="link-card" href="https://www.isa.go.jp/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Immigration Services Agency of Japan (ISA)</span><span class="lc-sub">Official English portal of Japan&#39;s immigration authority for residence status categories and official application procedures.</span></span>
</a>
<a class="link-card" href="https://www.make-it-in-germany.com/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Make it in Germany — German Federal Government Portal</span><span class="lc-sub">Official German government guide for international IT specialists covering work visas, qualification checks, and living in Germany.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Singapore</span><span class="lc-sub">Official regional career portal to verify real engineering postings, location requirements, and authentic company domains.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grab Careers — Official Portal</span><span class="lc-sub">Official Grab career site showing regional engineering offices across Singapore, Vietnam, and Southeast Asia.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Ultralytics Supply-Chain Attack Analysis (Dec 2024)</span><span class="lc-sub">Official postmortem showing how malicious package code steals developer credentials — why unverified remote take-home repos must run isolated.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · Offer, đãi ngộ và ra nước ngoài làm việc</span>
<h2>Làm remote hay chuyển ra nước ngoài: đọc đúng trang chính phủ, chọn đúng mô hình làm việc và đừng bao giờ tin lời truyền miệng về visa</h2>
<p class="lead">Khi bạn đã biết cách bóc tách gói cổ phiếu và chuyển vùng nhiều năm (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a>) cũng như xử lý kiểm tra lý lịch và nghỉ việc cũ cho đẹp (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>), câu hỏi lớn tiếp theo với gần như mọi kỹ sư Việt Nam muốn vươn xa là: <strong>nên làm remote (làm từ xa) từ Việt Nam cho công ty nước ngoài, hay chuyển hẳn sang Singapore, Nhật, châu Âu, Mỹ?</strong> Bài này <strong>KHÔNG</strong> tư vấn visa hay thuế cho từng trường hợp cụ thể — luật xuất nhập cảnh thay đổi theo từng năm. Thay vào đó, bài chỉ đúng các trang chính phủ chính thức để bạn tự kiểm chứng, chạy thật công cụ Node.js và Python/NumPy để tính giờ giao nhau múi giờ cùng chi phí ẩn của hợp đồng nhà thầu, và chỉ mặt những cái bẫy hợp đồng lẫn bảo mật hay gặp nhất khi làm việc xuyên biên giới.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<h3>1. Bốn con đường làm việc quốc tế — và nguyên tắc chỉ tin trang chính phủ chính thức</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 — Đọc và thương lượng offer</a> và <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-5-chat">Tiếng Anh kỹ thuật đi làm 4.5 — Tin nhắn Slack/Teams tự đủ ý và phép lịch sự bất đồng bộ</a>: nền tảng hợp đồng lao động Việt Nam (NDA, sở hữu trí tuệ, yêu cầu xác nhận bằng văn bản) và cách viết tin nhắn tự đủ bối cảnh khi đồng đội không online cùng lúc. Trong chính khoá này, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a> đã dạy giải phẫu gói chuyển vùng (lump sum so với hoàn hoá đơn, bù thuế, hoàn trả clawback) và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-5-khu-vuc">Bài 1.5</a> đã giới thiệu các trung tâm khu vực như Shopee, Grab. Bài này không lặp lại phần cũ mà đi thẳng vào: <strong>bản đồ trang chính phủ chính thức bốn khu vực, các dạng hợp đồng remote từ Việt Nam (EOR so với nhà thầu độc lập), bài toán múi giờ, và rào an toàn pháp lý lẫn bảo mật</strong>.</p></div>

<p><strong>Liên tưởng đời thường:</strong> lên kế hoạch ra nước ngoài làm việc giống như <strong>kiểm tra quy định xuất nhập cảnh trước khi mua vé máy bay so với nghe lời bạn kể lại chuyến đi hai năm trước</strong>. Người bạn đó có thể bảo rất tự tin: "Hồi xưa tao đi dễ ợt, chẳng hỏi giấy tờ gì đâu" — nhưng tới ngày bạn đứng trước quầy làm thủ tục, quy định đã đổi và bạn bị từ chối nhập cảnh. Luật thị thực, khung tiêu chí xét duyệt và danh mục nghề ưu tiên được từng chính phủ cập nhật định kỳ. Nguồn duy nhất đáng tin là cổng thông tin chính thức của cơ quan nhà nước nước đó ngay tại thời điểm bạn nộp hồ sơ, kết hợp với đội ngũ pháp lý di trú (immigration counsel) của chính công ty bảo lãnh.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Rào cản cao</span><span class="lz-v"><strong>Thị trường có hạn ngạch cạnh tranh &amp; chuyển nội bộ (điển hình: Mỹ):</strong> thủ tục thị thực phức tạp, thường gắn với hạn ngạch hằng năm hoặc diện chuyển nội bộ sau khi đã làm đủ thời gian ở chi nhánh ngoài Mỹ; với kỹ sư từ Việt Nam, thường đi qua văn phòng khu vực trước (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-3-big-tech">Bài 10.3</a>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Chuyển vùng</span><span class="lz-v"><strong>Chuyển ra nước ngoài theo diện công ty bảo lãnh (Singapore, Nhật, Đức/châu Âu):</strong> phỏng vấn từ Việt Nam, nhận offer bằng văn bản, công ty cùng hãng luật di trú lo thủ tục giấy phép lao động trước khi bạn bay sang.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Xuyên biên giới</span><span class="lz-v"><strong>Làm remote từ Việt Nam cho công ty nước ngoài (qua EOR hoặc hợp đồng nhà thầu độc lập):</strong> không cần xin visa lao động nước ngoài vì vẫn ở Việt Nam, nhưng phải giải quyết chênh lệch múi giờ, kỷ luật làm việc bất đồng bộ, dạng hợp đồng và nghĩa vụ thuế/bảo hiểm trong nước.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Nền móng</span><span class="lz-v"><strong>Văn phòng tại Việt Nam làm dự án quốc tế/khu vực (Outsourcing OJT, văn phòng kỹ thuật VN của hãng khu vực):</strong> hợp đồng lao động Việt Nam chuẩn, không rủi ro di trú, bước đệm an toàn nhất để tích luỹ tiếng Anh/Nhật và dự án thật (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a>).</span></div>
</div>

<div class="callout warn"><p><strong>Ranh giới bắt buộc — bài này KHÔNG tư vấn visa hay thuế cụ thể:</strong> Bạn sẽ <strong>không</strong> thấy các con số cố định như "lương tối thiểu bao nhiêu để đậu visa" hay "thang điểm cứng bao nhiêu điểm" trong bài này. Chính phủ các nước điều chỉnh các con số này theo từng năm; chép một con số từ bài viết cũ có thể khiến bạn lập kế hoạch trên quy định đã hết hiệu lực. Hãy luôn tự đối chiếu trực tiếp trên các trang chính phủ chính thức ở Mục 2, làm theo hướng dẫn của luật sư di trú (Global Mobility / Immigration Counsel) do công ty bảo lãnh chỉ định, và hỏi cơ quan thuế hoặc kế toán/chuyên gia có chứng chỉ tại Việt Nam về nghĩa vụ thuế cá nhân.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi bài đăng cũ trên diễn đàn hoặc lời truyền miệng là quy định visa chính thức.</strong> Những câu như "cứ có lương mức X là chắc chắn đậu Employment Pass Singapore" hay "cứ có việc IT ở châu Âu là sang ngay được" rất dễ sai hoặc đã lỗi thời ngay lúc bạn đọc. Ứng viên vội xin nghỉ việc cũ dựa trên lời truyền miệng — trước khi có kết quả giấy phép lao động chính thức bằng văn bản — có nguy cơ mất việc ở nhà mà cũng không bay sang được. Chỉ tin trang chính phủ chính thức và chờ xác nhận bằng văn bản.</p></div>

<h3>2. Bản đồ nguồn chính thức bốn khu vực: Singapore, Nhật Bản, châu Âu (Đức) và Mỹ</h3>
<p>Trước khi đọc bất kỳ bài tóm tắt truyền miệng nào về một quốc gia mục tiêu trên bậc thang sự nghiệp của bạn, hãy lưu đúng trang cơ quan nhà nước chính thức của nước đó trước:</p>

<table>
<thead>
<tr><th>Khu vực mục tiêu</th><th>Cơ quan chính phủ chính thức</th><th>Cần tự kiểm gì trực tiếp trên trang chính thức</th><th>Bối cảnh thực tế với kỹ sư từ Việt Nam</th></tr>
</thead>
<tbody>
<tr><td><strong>Singapore</strong></td><td><strong>Bộ Nhân lực Singapore (Ministry of Manpower — MOM)</strong> — <a href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">Employment Pass (mom.gov.sg)</a></td><td>Ai là bên đứng ra nộp hồ sơ (công ty tuyển dụng hoặc đại lý việc làm được uỷ quyền — không phải ứng viên tự bỏ tiền túi nộp), khung tiêu chí đánh giá hiện hành, yêu cầu xác thực bằng cấp và quy định gia hạn/người phụ thuộc.</td><td>Trung tâm công nghệ khu vực gần Việt Nam nhất (chỉ lệch 1 giờ). Có trụ sở khu vực của <a href="https://careers.shopee.sg/" target="_blank" rel="noopener">Shopee</a>, <a href="https://www.grab.careers/" target="_blank" rel="noopener">Grab</a> và văn phòng kỹ thuật châu Á – Thái Bình Dương của nhiều hãng big tech. Tiếng Anh là ngôn ngữ làm việc chính.</td></tr>
<tr><td><strong>Nhật Bản</strong></td><td><strong>Cơ quan Dịch vụ Xuất nhập cảnh Nhật Bản (ISA)</strong> — <a href="https://www.isa.go.jp/en/" target="_blank" rel="noopener">isa.go.jp/en/</a></td><td>Danh mục tư cách lưu trú diện kỹ sư/chuyên gia, tài liệu hướng dẫn thủ tục chính thức bằng tiếng Anh, và quy trình công ty tại Nhật bảo lãnh trước khi nhập cảnh (chẳng hạn thủ tục giấy chứng nhận đủ tư cách lưu trú theo hướng dẫn của ISA).</td><td>Hướng đi quen thuộc với kỹ sư từng làm dự án khách hàng Nhật tại công ty outsourcing hoặc học tiếng Nhật song song CNTT. Một số công ty sản phẩm quốc tế tại Tokyo dùng tiếng Anh, còn nhiều công ty truyền thống yêu cầu tiếng Nhật — luôn kiểm trực tiếp tin tuyển dụng.</td></tr>
<tr><td><strong>Châu Âu (điển hình: Đức)</strong></td><td><strong>Make it in Germany</strong> (Cổng thông tin chính thức của Chính phủ Liên bang Đức) — <a href="https://www.make-it-in-germany.com/en/" target="_blank" rel="noopener">make-it-in-germany.com/en/</a></td><td>Các diện thị thực lao động cho nhân lực trình độ cao và chuyên gia CNTT, thủ tục công nhận bằng cấp/kinh nghiệm, các bước nộp hồ sơ tại cơ quan đại diện ngoại giao Đức, cùng cẩm nang hoà nhập do chính phủ biên soạn.</td><td>Một trong những cổng chính phủ rõ ràng, mạch lạc nhất cho kỹ sư phần mềm ngoài EU. Nhiều đội sản phẩm tại Berlin/Munich và các thành phố lớn ở châu Âu dùng tiếng Anh khi làm việc, còn sinh hoạt hằng ngày sẽ thuận lợi hơn nếu học dần ngôn ngữ bản địa.</td></tr>
<tr><td><strong>Mỹ (United States)</strong></td><td><strong>Cơ quan Di trú và Nhập tịch Mỹ (USCIS)</strong> — tự mở trực tiếp trang USCIS chính thức trên trình duyệt</td><td>Các diện thị thực lao động tạm thời do doanh nghiệp bảo lãnh, sự khác nhau giữa diện có hạn ngạch hằng năm và diện luân chuyển nội bộ trong cùng tập đoàn. <em>(Lưu ý: hãy tự mở trang chính thức của USCIS trực tiếp trên trình duyệt; bài không gắn thẻ kiểm tự động vì cổng này chặn trình kiểm tự động.)</em></td><td>Thủ tục di trú rất phức tạp và cạnh tranh cao. Với kỹ sư bắt đầu từ Việt Nam, lộ trình nhiều năm thực tế hơn thường là vào văn phòng khu vực (Singapore, châu Âu, Nhật) của tập đoàn trước, tích luỹ thành tích mạnh rồi trao đổi chuyển nội bộ cùng luật sư di trú của hãng.</td></tr>
</tbody>
</table>

<p>Mỗi khi recruiter (chuyên viên tuyển dụng) nhắc tới việc bảo lãnh chuyển ra nước ngoài, hãy đi qua đúng quy trình kiểm chứng 5 bước sau:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mở đúng tên miền chính phủ</span><span class="lz-d">Kiểm tên miền chuẩn (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code> hoặc trực tiếp USCIS). Bỏ qua các quảng cáo dịch vụ đứng trên đầu trang tìm kiếm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xem ngày hiệu lực mới nhất</span><span class="lz-d">Đảm bảo bạn đang đọc chính sách đang áp dụng trong năm hiện tại, không phải một tệp PDF lưu trữ hay bài tin tức cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tách rõ phần việc hai bên</span><span class="lz-d">Xác định phần nào công ty và luật sư di trú nộp, phần giấy tờ cá nhân nào (hộ chiếu, bằng đại học, bảng điểm) bạn cần chuẩn bị sớm.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giữ biên độ ngày bắt đầu</span><span class="lz-d">Không bao giờ nộp đơn nghỉ việc cũ (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>) trước khi rõ mốc duyệt giấy phép lao động và ngày bắt đầu bằng văn bản.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Hỏi thẳng luật sư di trú</span><span class="lz-d">Mọi câu hỏi riêng cho hồ sơ của bạn (đối chiếu bằng cấp, người phụ thuộc, đi lại trong lúc chờ duyệt) đều hỏi đội pháp lý do công ty chỉ định.</span></div>
</div>

<h4>Chạy thử từng bước (Demo 1): Kiểm toán độ sẵn sàng hồ sơ theo nguồn chính phủ</h4>
<p>Trước khi tốn hàng tháng nộp đơn vào một thị trường mà bản thân còn thiếu điều kiện nền, hãy chạy <code>node chay/pvbt-9-5-ra-nuoc-ngoai/01-official-source-readiness-audit.mjs</code>. Chương trình này <strong>không</strong> chấm đậu hay trượt visa — nó kiểm toán các điểm nghẽn chuẩn bị (thời hạn hộ chiếu, tình trạng bằng cấp/kinh nghiệm, đơn vị bảo lãnh, rủi ro tin lời truyền miệng, và chuẩn bị khai báo dự án cá nhân) trên 4 hồ sơ thực tế từ Việt Nam:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-official-source-readiness-audit.mjs</span>
<span class="tok-comment">// Kiểm toán độ sẵn sàng chuẩn bị cho 4 hồ sơ xuyên biên giới theo cổng chính phủ</span>
<span class="tok-comment">// (KHÔNG phải tư vấn pháp lý visa, KHÔNG dự đoán đậu/trượt).</span>
<span class="tok-comment">// Minh hoạ vì sao ứng viên chỉ được đối chiếu quy định trên trang chính thức.</span>

import assert from 'node:assert/strict';

const OFFICIAL_PORTALS = {
  SG: {
    region: 'Singapore',
    authority: 'Ministry of Manpower (MOM) - Employment Pass',
    url: 'https://www.mom.gov.sg/passes-and-permits/employment-pass',
    note: 'Employer or appointed employment agent submits the application; check current eligibility framework on mom.gov.sg.',
  },
  JP: {
    region: 'Japan',
    authority: 'Immigration Services Agency of Japan (ISA)',
    url: 'https://www.isa.go.jp/en/',
    note: 'Check official residence status categories and sponsor-led procedures directly on isa.go.jp/en/.',
  },
  DE: {
    region: 'Germany / Europe',
    authority: 'Make it in Germany (German Federal Government Portal)',
    url: 'https://www.make-it-in-germany.com/en/',
    note: 'Check IT specialist work routes, degree/experience recognition, and embassy steps on make-it-in-germany.com/en/.',
  },
  US: {
    region: 'United States',
    authority: 'U.S. Citizenship and Immigration Services (USCIS)',
    url: 'Check official USCIS portal directly in your browser (uscis.gov)',
    note: 'Complex employer-sponsored categories (annual caps or intra-company transfer); always follow employer immigration counsel.',
  },
};

function auditProfile(profile) {
  const portal = OFFICIAL_PORTALS[profile.targetMarket];
  const blockers = [];
  const actions = [];
  let readinessScore = 100;

  if (!profile.hasValidPassportOver12Mo) {
    blockers.push('PASSPORT_GAP: Renew passport so validity comfortably exceeds 12 months before filing.');
    readinessScore -= 20;
  }

  if (!profile.hasCompletedDegree &amp;&amp; profile.yearsFullTimeExp &lt; 3) {
    blockers.push('DEGREE_OR_EXP_CHECK: No completed degree yet and &lt;3 yrs full-time exp; verify official degree/experience rules or target official student internship tracks.');
    readinessScore -= 25;
  }

  if (!profile.hasEmployerSponsor &amp;&amp; profile.workMode === 'RELOCATION') {
    blockers.push('NO_SPONSOR_YET: Relocation work passes require an eligible sponsoring employer (except specific official job-seeker schemes - verify on official portal).');
    readinessScore -= 25;
  }

  if (profile.reliedOnForumHearsay) {
    blockers.push('UNVERIFIED_SOURCE_RISK: Plan currently relies on forum posts or word-of-mouth; replace every assumption with current official portal text.');
    readinessScore -= 20;
  }

  if (!profile.languageReadyForMarket) {
    actions.push('LANGUAGE_PREP: Verify job language requirement (English for regional/global teams; Japanese if targeting Japanese-speaking teams).');
    readinessScore -= 10;
  }

  if (profile.hasPriorPersonalProjects &amp;&amp; !profile.documentedPriorInventions) {
    actions.push('IP_DISCLOSURE_PREP: Prepare a concise list of prior personal projects (e.g., notes.example, TaskHub) to disclose cleanly before signing.');
  }

  readinessScore = Math.max(0, readinessScore);

  const recommendedNextStep =
    profile.stage === 'STUDENT_OJT'
      ? 'Finish OJT + degree cleanly; build English + production evidence first, or apply only to official university internship programs.'
      : blockers.length &gt; 0
      ? 'Resolve blockers and verify every requirement directly on the official government portal before accepting or resigning.'
      : 'Ready to engage employer Global Mobility / immigration counsel and verify exact timelines in writing.';

  return {
    id: profile.id,
    label: profile.label,
    targetMarket: portal.region,
    authority: portal.authority,
    officialUrl: portal.url,
    readinessScore,
    blockers,
    actions,
    recommendedNextStep,
  };
}

const PROFILES = [
  {
    id: 'P1-OJT',
    label: 'University student (Year 3-4, upcoming Outsourcing OJT) -&gt; Aiming Singapore later',
    stage: 'STUDENT_OJT',
    targetMarket: 'SG',
    workMode: 'RELOCATION',
    hasValidPassportOver12Mo: true,
    hasCompletedDegree: false,
    yearsFullTimeExp: 0,
    hasEmployerSponsor: false,
    reliedOnForumHearsay: true,
    languageReadyForMarket: false,
    hasPriorPersonalProjects: true,
    documentedPriorInventions: false,
  },
  {
    id: 'P2-SG',
    label: 'Backend/DevOps Engineer (1.5 yrs VN product co + degree) -&gt; Singapore Regional Hub',
    stage: 'EARLY_CAREER',
    targetMarket: 'SG',
    workMode: 'RELOCATION',
    hasValidPassportOver12Mo: true,
    hasCompletedDegree: true,
    yearsFullTimeExp: 1.5,
    hasEmployerSponsor: true,
    reliedOnForumHearsay: false,
    languageReadyForMarket: true,
    hasPriorPersonalProjects: true,
    documentedPriorInventions: true,
  },
  {
    id: 'P3-JP',
    label: 'Outsourcing Engineer (2 yrs Japan client project + degree) -&gt; Japan Tech Role',
    stage: 'EARLY_CAREER',
    targetMarket: 'JP',
    workMode: 'RELOCATION',
    hasValidPassportOver12Mo: false,
    hasCompletedDegree: true,
    yearsFullTimeExp: 2,
    hasEmployerSponsor: true,
    reliedOnForumHearsay: false,
    languageReadyForMarket: true,
    hasPriorPersonalProjects: false,
    documentedPriorInventions: false,
  },
  {
    id: 'P4-DE',
    label: 'AI/Backend Engineer (3 yrs exp + degree) -&gt; Germany / EU Tech Team',
    stage: 'MID_CAREER',
    targetMarket: 'DE',
    workMode: 'RELOCATION',
    hasValidPassportOver12Mo: true,
    hasCompletedDegree: true,
    yearsFullTimeExp: 3,
    hasEmployerSponsor: true,
    reliedOnForumHearsay: false,
    languageReadyForMarket: true,
    hasPriorPersonalProjects: true,
    documentedPriorInventions: false,
  },
];

const audits = PROFILES.map(auditProfile);

<span class="tok-comment">// --- Bộ kiểm tự động (6 khẳng định) ---</span>
assert.equal(audits.length, 4);
assert.equal(audits[0].readinessScore, 20); <span class="tok-comment">// -25 bằng/kinh nghiệm, -25 bảo lãnh, -20 truyền miệng, -10 ngôn ngữ</span>
assert.equal(audits[1].readinessScore, 100);
assert.equal(audits[1].blockers.length, 0);
assert.ok(audits[2].blockers.some((b) =&gt; b.startsWith('PASSPORT_GAP')));
assert.ok(audits[3].actions.some((a) =&gt; a.startsWith('IP_DISCLOSURE_PREP')));

console.log('Unit tests: OK 6/6');
console.log('=== OFFICIAL-SOURCE RELOCATION READINESS AUDIT (PREPARATION ONLY - NOT VISA ADVICE) ===');
console.log('');

for (const a of audits) {
  console.log('[' + a.id + '] ' + a.label);
  console.log('  Target: ' + a.targetMarket + ' | Readiness score: ' + a.readinessScore + '/100');
  console.log('  Official authority: ' + a.authority);
  console.log('  Verify rules at   : ' + a.officialUrl);
  if (a.blockers.length === 0) {
    console.log('  Blockers          : NONE (proceed with employer immigration counsel)');
  } else {
    console.log('  Blockers (' + a.blockers.length + ')      :');
    for (const b of a.blockers) {
      console.log('    - ' + b);
    }
  }
  if (a.actions.length &gt; 0) {
    console.log('  Prep actions (' + a.actions.length + ')  :');
    for (const act of a.actions) {
      console.log('    - ' + act);
    }
  }
  console.log('  Next step         : ' + a.recommendedNextStep);
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== OFFICIAL-SOURCE RELOCATION READINESS AUDIT (PREPARATION ONLY - NOT VISA ADVICE) ===

[P1-OJT] University student (Year 3-4, upcoming Outsourcing OJT) -&gt; Aiming Singapore later
  Target: Singapore | Readiness score: 20/100
  Official authority: Ministry of Manpower (MOM) - Employment Pass
  Verify rules at   : https://www.mom.gov.sg/passes-and-permits/employment-pass
  Blockers (3)      :
    - DEGREE_OR_EXP_CHECK: No completed degree yet and &lt;3 yrs full-time exp; verify official degree/experience rules or target official student internship tracks.
    - NO_SPONSOR_YET: Relocation work passes require an eligible sponsoring employer (except specific official job-seeker schemes - verify on official portal).
    - UNVERIFIED_SOURCE_RISK: Plan currently relies on forum posts or word-of-mouth; replace every assumption with current official portal text.
  Prep actions (2)  :
    - LANGUAGE_PREP: Verify job language requirement (English for regional/global teams; Japanese if targeting Japanese-speaking teams).
    - IP_DISCLOSURE_PREP: Prepare a concise list of prior personal projects (e.g., notes.example, TaskHub) to disclose cleanly before signing.
  Next step         : Finish OJT + degree cleanly; build English + production evidence first, or apply only to official university internship programs.

[P2-SG] Backend/DevOps Engineer (1.5 yrs VN product co + degree) -&gt; Singapore Regional Hub
  Target: Singapore | Readiness score: 100/100
  Official authority: Ministry of Manpower (MOM) - Employment Pass
  Verify rules at   : https://www.mom.gov.sg/passes-and-permits/employment-pass
  Blockers          : NONE (proceed with employer immigration counsel)
  Next step         : Ready to engage employer Global Mobility / immigration counsel and verify exact timelines in writing.

[P3-JP] Outsourcing Engineer (2 yrs Japan client project + degree) -&gt; Japan Tech Role
  Target: Japan | Readiness score: 80/100
  Official authority: Immigration Services Agency of Japan (ISA)
  Verify rules at   : https://www.isa.go.jp/en/
  Blockers (1)      :
    - PASSPORT_GAP: Renew passport so validity comfortably exceeds 12 months before filing.
  Next step         : Resolve blockers and verify every requirement directly on the official government portal before accepting or resigning.

[P4-DE] AI/Backend Engineer (3 yrs exp + degree) -&gt; Germany / EU Tech Team
  Target: Germany / Europe | Readiness score: 100/100
  Official authority: Make it in Germany (German Federal Government Portal)
  Verify rules at   : https://www.make-it-in-germany.com/en/
  Blockers          : NONE (proceed with employer immigration counsel)
  Prep actions (1)  :
    - IP_DISCLOSURE_PREP: Prepare a concise list of prior personal projects (e.g., notes.example, TaskHub) to disclose cleanly before signing.
  Next step         : Ready to engage employer Global Mobility / immigration counsel and verify exact timelines in writing.</div>

<p>Đo trên máy soạn (macOS arm64, Node.js v26.8.1 — logic tất định, máy bạn ra kết quả y hệt). Nhìn vào <code>P1-OJT</code>: điểm sẵn sàng <code>20/100</code> không phải vì sinh viên yếu năng lực, mà vì <strong>đúng thời điểm trên bậc thang sự nghiệp</strong> — hoàn tất kỳ OJT và lấy bằng đại học gọn gàng là bước nền bắt buộc (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Bài 10.1</a>). Còn <code>P3-JP</code> bắt trúng một chi tiết rất nhỏ hay bị quên — gia hạn hộ chiếu sớm — để không bị kẹt lịch nộp hồ sơ nhiều tuần.</p>

<h3>3. Làm remote cho công ty nước ngoài từ Việt Nam — mặt thật sau giấc mơ "lương đô sống ở nhà"</h3>
<p><strong>Liên tưởng đời thường:</strong> làm remote dạng nhà thầu độc lập cho công ty nước ngoài giống như <strong>tự mở một xưởng cơ khí nhỏ tại nhà để xuất hàng sang châu Âu</strong>. Bạn đỡ tốn tiền vé máy bay và tiền thuê nhà đắt đỏ ở nước ngoài, nghe rất hấp dẫn — nhưng đổi lại bạn phải tự lo điện/mạng dự phòng, canh giờ khớp giờ mở cửa của khách, tự làm hoá đơn và kiểm tra nghĩa vụ thuế tại địa phương, đồng thời tự gánh rủi ro nếu khách hàng cắt hợp đồng dịch vụ sớm.</p>

<p>Khi một công ty nước ngoài tuyển bạn làm từ Việt Nam, thực tế có <strong>ba mô hình pháp lý hoàn toàn khác nhau</strong>. Hãy hỏi rõ ngay ở cuộc gọi sàng lọc đầu tiên:</p>

<table>
<thead>
<tr><th>Hình thức hợp đồng</th><th>Ai là bên đứng tên ký hợp đồng</th><th>Ngày nghỉ, bảo hiểm &amp; xử lý thuế</th><th>Điểm mạnh &amp; điểm đánh đổi chính</th></tr>
</thead>
<tbody>
<tr><td><strong>1. Chi nhánh / Pháp nhân tại Việt Nam (Local Entity)</strong></td><td>Văn phòng có đăng ký pháp nhân tại Việt Nam của chính công ty nước ngoài.</td><td>Hợp đồng lao động Việt Nam chuẩn: đóng bảo hiểm xã hội/y tế/thất nghiệp, có phép năm có lương, công ty khấu trừ thuế thu nhập cá nhân tại nguồn (<a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3</a>).</td><td>Ít rắc rối giấy tờ nhất và được luật lao động Việt Nam bảo vệ đầy đủ; mức trả thường neo theo dải lương địa phương tại Việt Nam.</td></tr>
<tr><td><strong>2. Đơn vị sử dụng lao động đại diện (EOR — Employer of Record)</strong></td><td>Một công ty dịch vụ EOR có pháp nhân hợp pháp tại Việt Nam, được công ty nước ngoài thuê đứng tên giúp.</td><td>Hợp đồng lao động Việt Nam thông qua EOR: trả lương VND, đóng bảo hiểm và khấu trừ thuế đúng luật tại Việt Nam, còn hằng ngày bạn làm việc trực tiếp với đội kỹ thuật nước ngoài.</td><td>Kết hợp được tầm vóc dự án quốc tế với sự an toàn của hợp đồng lao động trong nước; công ty tốn phí EOR nên một số startup nhỏ không dùng.</td></tr>
<tr><td><strong>3. Nhà thầu độc lập (Independent Contractor — hợp đồng dịch vụ)</strong></td><td>Ký hợp đồng cung cấp dịch vụ trực tiếp với pháp nhân ở nước ngoài.</td><td>Thường <strong>không</strong> có ngày nghỉ phép có lương, <strong>không</strong> có bảo hiểm do công ty đóng, nhận tiền qua chuyển khoản quốc tế/cổng thanh toán, và <strong>chính bạn</strong> tự chịu trách nhiệm tìm hiểu, kê khai thuế/bảo hiểm tại Việt Nam (tự đối chiếu với cơ quan thuế hoặc kế toán có chứng chỉ).</td><td>Con số trên hoá đơn mỗi tháng cao nhất và mở rộng phạm vi tuyển toàn cầu, nhưng các chi phí ẩn (ngày nghỉ không lương, tự mua thiết bị/bảo hiểm, phí chuyển tiền &amp; chênh lệch tỷ giá, thời gian báo cắt hợp đồng ngắn) có thể bào mòn đáng kể giá trị thực tế trước thuế — ví dụ minh hoạ giả định bên dưới giảm gần 20%.</td></tr>
</tbody>
</table>

<h4>Trực giác toán học cho giờ giao nhau múi giờ &amp; chi phí ẩn của nhà thầu — tính tay rồi kiểm bằng NumPy (Demo 2)</h4>
<p><strong>Trực giác đời thường trước:</strong> có hai con số quyết định một công việc remote từ Việt Nam có đi đường dài qua Tháng thứ 6 nổi hay không: (1) mỗi ngày bạn và đội nước ngoài có bao nhiêu <strong>giờ giao nhau (overlap hours)</strong> để không phải họp nửa đêm, và (2) sau khi trừ ngày nghỉ không lương, máy móc, bảo hiểm tự mua và phí chuyển tiền, con số thật còn lại trước thuế của hợp đồng nhà thầu là bao nhiêu so với hợp đồng EOR.</p>

<p><strong>Công thức 1 — Giờ giao nhau hằng ngày trên đồng hồ gốc UTC 24 giờ:</strong> quy đổi giờ làm địa phương của bạn và của đội nước ngoài về các đoạn trên trục <code>[0, 24) UTC</code> (nếu vượt qua nửa đêm <code>24:00</code> thì tách thành hai đoạn), rồi cộng độ dài phần giao:</p>
<ul>
<li><code>Overlap = Σ max(0, min(b<sub>1</sub>, b<sub>2</sub>) - max(a<sub>1</sub>, a<sub>2</sub>))</code></li>
</ul>
<p>Giải nghĩa ký hiệu: <code>[a<sub>1</sub>, b<sub>1</sub>]</code> là đoạn giờ làm của bạn đã đổi sang UTC; <code>[a<sub>2</sub>, b<sub>2</sub>]</code> là đoạn giờ làm của đội nước ngoài đã đổi sang UTC; dấu <code>Σ</code> là cộng tổng qua các đoạn nếu có vắt qua nửa đêm.</p>

<p><strong>Ví dụ tính tay từng bước (bạn ở Việt Nam <code>UTC+7</code> làm <code>09:00–18:00</code> ⇒ đổi sang UTC là <code>[2, 11]</code>):</strong></p>
<ul>
<li><strong>Đức mùa đông (<code>UTC+1</code>, làm <code>09:00–18:00 CET</code> ⇒ <code>[8, 17] UTC</code>):</strong> <code>min(11, 17) - max(2, 8) = 11 - 8 = 3,0 giờ</code> (chính là <code>15:00–18:00</code> giờ Việt Nam = <code>09:00–12:00</code> sáng giờ Đức — làm việc chung buổi chiều rất dễ chịu!).</li>
<li><strong>Bờ Tây Mỹ mùa đông (<code>UTC-8</code>, làm <code>09:00–18:00 PST</code> ⇒ <code>[17, 24]</code> và <code>[0, 2] UTC</code>):</strong> giao với <code>[2, 11]</code> bằng <code>0,0 giờ</code>! Nhưng nếu bạn dịch ca làm ở Việt Nam sớm lên <code>07:00–16:00</code> (<code>[0, 9] UTC</code>), lập tức <code>min(9, 2) - max(0, 0) = 2,0 giờ</code> (<code>07:00–09:00</code> sáng VN = <code>16:00–18:00</code> chiều PST) — có ngay 2 tiếng họp trực tiếp <strong>mà không phải thức trắng đêm</strong>!</li>
</ul>

<p><strong>Công thức 2 — Giá trị trước thuế quy đổi cho hợp đồng Nhà thầu (SỐ GIẢ ĐỊNH 100%):</strong> giả sử cả hợp đồng EOR và hợp đồng nhà thầu cùng ghi con số bề mặt <code>$36,000/năm</code> (<code>$3,000/tháng</code>) trên nền <code>260</code> ngày làm việc/năm (<code>52 tuần × 5 ngày</code>). Với EOR có <code>26</code> ngày nghỉ có lương (15 ngày phép + 11 ngày lễ minh hoạ), bạn làm <code>234 ngày = 1.872 giờ</code> nhận đủ <code>$36,000</code> ⇒ <code>36.000 / 1.872 = $19,23/giờ</code>. Nếu nhà thầu cũng nghỉ đúng <code>26</code> ngày đó nhưng không hưởng lương, doanh thu giảm còn <code>36.000 × (234 / 260) = $32,400</code>. Trừ thêm chi phí tự gánh minh hoạ — khấu hao laptop &amp; mạng dự phòng (<code>$1,200</code>), tự đóng bảo hiểm sức khoẻ/dự phòng (<code>$1,800</code>), và <code>1,5%</code> phí chuyển tiền/tỷ giá (<code>32.400 × 0,015 = $486</code>) — phần giữ lại trước thuế còn <code>32.400 - 1.200 - 1.800 - 486 = $28,914</code> (<strong>thấp hơn EOR tới 19,68% ngay cả trước khi tính thuế thu nhập cá nhân!</strong>).</p>

<p>Kiểm chứng toàn bộ phép tính tay trên bằng Python + NumPy qua lệnh <code>.venv/bin/python chay/pvbt-9-5-ra-nuoc-ngoai/02-timezone-overlap-and-mode-model.py</code>:</p>

<pre><code class="language-python"><span class="tok-comment"># 02-timezone-overlap-and-mode-model.py</span>
<span class="tok-comment"># Kiểm chứng 2 phép tính xuyên biên giới thực tế bằng NumPy:</span>
<span class="tok-comment"># (1) Giờ làm việc giao nhau hằng ngày giữa Việt Nam (UTC+7) và 5 trung tâm quốc tế</span>
<span class="tok-comment"># (2) Giá trị giữ lại trước thuế &amp; đơn giá/giờ hiệu dụng của hợp đồng Nhà thầu GIẢ ĐỊNH</span>
<span class="tok-comment">#     so với hợp đồng EOR/Local GIẢ ĐỊNH ở cùng mức danh nghĩa $36,000/năm.</span>
<span class="tok-comment"># LƯU Ý: MỌI CON SỐ TIỀN ĐỀU GIẢ ĐỊNH 100% ĐỂ HỌC PHÉP TÍNH - KHÔNG PHẢI TƯ VẤN THUẾ.</span>

import numpy as np

np.set_printoptions(precision=4, suppress=True)


def to_utc_intervals(local_start, local_end, utc_offset):
    """Convert a local [start, end] work window into 1 or 2 intervals inside [0, 24) UTC."""
    s = local_start - utc_offset
    e = local_end - utc_offset
    if s &lt; 0 and e &lt;= 0:
        return [(s + 24.0, e + 24.0)]
    if s &lt; 0 &lt; e:
        return [(s + 24.0, 24.0), (0.0, e)]
    if s &gt;= 24:
        return [(s - 24.0, e - 24.0)]
    if e &gt; 24:
        return [(s, 24.0), (0.0, e - 24.0)]
    return [(s, e)]


def overlap_hours(vn_start, vn_end, team_start, team_end, team_offset, vn_offset=7.0):
    vn_iv = to_utc_intervals(vn_start, vn_end, vn_offset)
    tm_iv = to_utc_intervals(team_start, team_end, team_offset)
    total = 0.0
    for a1, b1 in vn_iv:
        for a2, b2 in tm_iv:
            total += max(0.0, min(b1, b2) - max(a1, a2))
    return total


HUBS = [
    ("Singapore (UTC+8)", 8.0),
    ("Tokyo / Japan (UTC+9)", 9.0),
    ("Berlin Winter (UTC+1)", 1.0),
    ("Berlin Summer (UTC+2)", 2.0),
    ("US West / PST (UTC-8)", -8.0),
]

standard_vn = np.array([overlap_hours(9.0, 18.0, 9.0, 18.0, off) for _, off in HUBS])
early_vn = np.array([overlap_hours(7.0, 16.0, 9.0, 18.0, off) for _, off in HUBS])

<span class="tok-comment"># --- Phần 2: Mô hình trước thuế giả định EOR so với Nhà thầu ---</span>
<span class="tok-comment"># Mốc nền: 260 ngày làm việc/năm (52 tuần x 5 ngày), 8 giờ/ngày</span>
WORKDAYS_YR = 260.0
PAID_OFF_DAYS = 26.0  <span class="tok-comment"># 15 phép năm + 11 ngày lễ (minh hoạ)</span>
HEADLINE_ANNUAL = 36000.0  <span class="tok-comment"># GIẢ ĐỊNH $3,000/tháng x 12</span>

<span class="tok-comment"># 3 dòng: [EOR/Local, Nhà thầu (không nghỉ), Nhà thầu (nghỉ đúng 26 ngày không lương)]</span>
headline_arr = np.array([HEADLINE_ANNUAL, HEADLINE_ANNUAL, HEADLINE_ANNUAL])
paid_days_arr = np.array([WORKDAYS_YR, WORKDAYS_YR, WORKDAYS_YR - PAID_OFF_DAYS])
worked_days_arr = np.array([WORKDAYS_YR - PAID_OFF_DAYS, WORKDAYS_YR, WORKDAYS_YR - PAID_OFF_DAYS])

gross_billed = headline_arr * (paid_days_arr / WORKDAYS_YR)
gear_and_backup = np.array([0.0, 1200.0, 1200.0])  <span class="tok-comment"># Khấu hao laptop + mạng dự phòng</span>
self_insurance = np.array([0.0, 1800.0, 1800.0])   <span class="tok-comment"># Bảo hiểm sức khoẻ/dự phòng tự đóng</span>
fx_fee_rate = np.array([0.0, 0.015, 0.015])        <span class="tok-comment"># Phí chuyển tiền + chênh lệch tỷ giá (~1.5%)</span>
fx_fees = gross_billed * fx_fee_rate

net_pre_tax = gross_billed - gear_and_backup - self_insurance - fx_fees
worked_hours = worked_days_arr * 8.0
effective_hourly = net_pre_tax / worked_hours
gap_vs_eor_pct = ((net_pre_tax - net_pre_tax[0]) / net_pre_tax[0]) * 100.0

<span class="tok-comment"># --- Bộ kiểm tự động (6 khẳng định) ---</span>
assert abs(standard_vn[0] - 8.0) &lt; 1e-9, "Singapore overlap should be 8.0h"
assert abs(standard_vn[1] - 7.0) &lt; 1e-9, "Japan overlap should be 7.0h"
assert abs(standard_vn[2] - 3.0) &lt; 1e-9, "Berlin winter overlap should be 3.0h"
assert abs(standard_vn[4] - 0.0) &lt; 1e-9, "US West PST standard overlap should be 0.0h"
assert abs(early_vn[4] - 2.0) &lt; 1e-9, "US West PST with 07:00-16:00 VN should give 2.0h"
assert abs(net_pre_tax[2] - 28914.0) &lt; 1e-6, "Contractor taking 26 unpaid days pre-tax should be 28914"

print("Unit tests: OK 6/6")
print("=== PART 1: DAILY WORKING-HOUR OVERLAP FROM VIETNAM (UTC+7) ===")
print("Team local hours assumed: 09:00-18:00 local | VN standard: 09:00-18:00 | VN early: 07:00-16:00")
print("")

for idx, (name, _) in enumerate(HUBS):
    h_std = standard_vn[idx]
    h_early = early_vn[idx]
    bar = "#" * int(round(h_std * 2)) + "." * int(round((9.0 - h_std) * 2))
    print(
        f"  {name:&lt;23} | VN 09-18: {h_std:4.1f}h [{bar}] | VN 07-16: {h_early:4.1f}h"
    )

print("")
print("=== PART 2: [HYPOTHETICAL PRE-TAX MODEL] EOR vs CONTRACTOR AT SAME $36,000/YR HEADLINE ===")
print("Note: Pre-tax comparison ONLY (excludes personal income tax - verify local tax rules with authorities).")
labels = [
    "EOR / Local Entity (26 paid days off)",
    "Contractor (0 days off, self-funded)",
    "Contractor (26 unpaid days off, self-funded)",
]
for i, label in enumerate(labels):
    print(f"  {label}")
    print(
        f"    Billed: &#36;{gross_billed[i]:8.0f} | Self costs+FX: &#36;{(gear_and_backup[i] + self_insurance[i] + fx_fees[i]):6.0f} | "
        f"Pre-tax kept: &#36;{net_pre_tax[i]:8.0f} ({gap_vs_eor_pct[i]:+6.2f}% vs EOR) | "
        f"Effective/hr: &#36;{effective_hourly[i]:5.2f}"
    )

required_contractor_headline = (HEADLINE_ANNUAL + 1200.0 + 1800.0) / ((WORKDAYS_YR - PAID_OFF_DAYS) / WORKDAYS_YR * (1.0 - 0.015))
print("")
print(f"  Break-even contractor headline to match $36,000 EOR pre-tax with same 26 days off: ~&#36;{required_contractor_headline:,.0f}/yr (+{(required_contractor_headline / HEADLINE_ANNUAL - 1) * 100:.1f}%)")</code></pre>

<div class="out">Unit tests: OK 6/6
=== PART 1: DAILY WORKING-HOUR OVERLAP FROM VIETNAM (UTC+7) ===
Team local hours assumed: 09:00-18:00 local | VN standard: 09:00-18:00 | VN early: 07:00-16:00

  Singapore (UTC+8)       | VN 09-18:  8.0h [################..] | VN 07-16:  8.0h
  Tokyo / Japan (UTC+9)   | VN 09-18:  7.0h [##############....] | VN 07-16:  9.0h
  Berlin Winter (UTC+1)   | VN 09-18:  3.0h [######............] | VN 07-16:  1.0h
  Berlin Summer (UTC+2)   | VN 09-18:  4.0h [########..........] | VN 07-16:  2.0h
  US West / PST (UTC-8)   | VN 09-18:  0.0h [..................] | VN 07-16:  2.0h

=== PART 2: [HYPOTHETICAL PRE-TAX MODEL] EOR vs CONTRACTOR AT SAME $36,000/YR HEADLINE ===
Note: Pre-tax comparison ONLY (excludes personal income tax - verify local tax rules with authorities).
  EOR / Local Entity (26 paid days off)
    Billed: $   36000 | Self costs+FX: $     0 | Pre-tax kept: $   36000 ( +0.00% vs EOR) | Effective/hr: $19.23
  Contractor (0 days off, self-funded)
    Billed: $   36000 | Self costs+FX: $  3540 | Pre-tax kept: $   32460 ( -9.83% vs EOR) | Effective/hr: $15.61
  Contractor (26 unpaid days off, self-funded)
    Billed: $   32400 | Self costs+FX: $  3486 | Pre-tax kept: $   28914 (-19.68% vs EOR) | Effective/hr: $15.45

  Break-even contractor headline to match $36,000 EOR pre-tax with same 26 days off: ~$43,993/yr (+22.2%)</div>

<p>Đo trên máy soạn (macOS arm64, Python 3.14.6, NumPy 2.5.2 — phép tính tất định, máy bạn ra kết quả y hệt). Nhìn dòng kết cuối cùng: để giữ lại trước thuế ngang với gói EOR <code>$36,000/năm</code> (giả định) mà vẫn có đúng 26 ngày nghỉ phép/lễ trong năm, hợp đồng nhà thầu cần mức bề mặt khoảng <code>$43,993/năm</code> (cao hơn <code>+22,2%</code>) — đó là còn chưa so sánh nghĩa vụ thuế thu nhập cá nhân!</p>

<p>Nếu muốn tự vẽ biểu đồ cột trên máy cá nhân để trực quan hoá giờ giao nhau của các thị trường mục tiêu, bạn có thể chạy đoạn mã matplotlib dưới đây (đoạn này không chạy trong bài — máy soạn không có <code>matplotlib</code>; trên máy bạn cài <code>uv add matplotlib</code> hoặc <code>pip install matplotlib</code> rồi chạy, biểu đồ sẽ vẽ đúng bộ số NumPy vừa tính phía trên):</p>

<pre><code class="language-python"><span class="tok-comment"># Biểu đồ tuỳ chọn chạy trên máy cá nhân sau khi cài matplotlib</span>
import matplotlib.pyplot as plt
import numpy as np

hubs = ["Singapore", "Tokyo", "Berlin (W)", "Berlin (S)", "US West"]
vn_std = np.array([8.0, 7.0, 3.0, 4.0, 0.0])
vn_early = np.array([8.0, 9.0, 1.0, 2.0, 2.0])

x = np.arange(len(hubs))
width = 0.35
fig, ax = plt.subplots(figsize=(8, 4))
ax.bar(x - width / 2, vn_std, width, label="VN 09:00-18:00")
ax.bar(x + width / 2, vn_early, width, label="VN 07:00-16:00")
ax.set_ylabel("Daily Overlap (hours)")
ax.set_title("Daily Working-Hour Overlap with Vietnam (UTC+7)")
ax.set_xticks(x)
ax.set_xticklabels(hubs)
ax.legend()
plt.tight_layout()
plt.savefig("timezone-overlap.png", dpi=150)</code></pre>

<h3>4. Năm trạm kiểm toán hợp đồng &amp; vận hành + Mẫu email hỏi làm rõ bằng tiếng Anh</h3>
<p>Dù bạn chọn chuyển ra nước ngoài hay làm remote từ Việt Nam, hãy đi qua đủ năm trạm kiểm tra sau trước khi đặt bút ký:</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tư cách pháp lý &amp; Bảo lãnh</div><div class="lz-nsub">Chuyển ra nước ngoài phải có giấy phép lao động hợp pháp trước khi làm tại chỗ. Làm remote phải ghi rõ là Pháp nhân tại VN, EOR hay Nhà thầu độc lập.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Múi giờ, Văn hoá Async &amp; Trực sự cố</div><div class="lz-nsub">Chốt rõ khung giờ giao nhau kỳ vọng mỗi ngày, nhịp họp và có phải trực on-call (trực sự cố) lệch múi giờ hay không. Luyện cập nhật bất đồng bộ tự đủ ý (<a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-5-chat">Tiếng Anh kỹ thuật 4.5</a>).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sở hữu trí tuệ (IP) &amp; Dự án cá nhân có trước</div><div class="lz-nsub">Nhiều hợp đồng nước ngoài có điều khoản chuyển giao IP rất rộng. Hãy xin phụ lục <strong>Prior Inventions / Outside Activities</strong> (sản phẩm có trước / hoạt động ngoài giờ) để khai báo minh bạch dự án cá nhân của bạn ngay từ đầu.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tách biệt thiết bị &amp; Bảo mật dữ liệu</div><div class="lz-nsub">Mã nguồn, VPN và khoá truy cập của công ty chỉ nằm trên laptop công ty cấp — tuyệt đối không trộn dữ liệu khách hàng với máy cá nhân. Phần luật bảo vệ dữ liệu xuyên biên giới bạn cũng sẽ học kỹ ở <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thanh toán, Thời hạn báo trước &amp; Điều khoản hoàn trả</div><div class="lz-nsub">Xác nhận đồng tiền thanh toán, bên chịu phí chuyển tiền, kỳ hạn trả hoá đơn (với nhà thầu: Net-15/Net-30 — thanh toán sau 15 hoặc 30 ngày kể từ ngày xuất hoá đơn), số ngày báo trước khi chấm dứt hợp đồng và điều khoản hoàn trả chuyển vùng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a>).</div></div></div>
</div>

<div class="note-ct"><strong>Liên hệ mẫu từ notes.example &amp; TaskHub:</strong> Minh đang tự vận hành <code>notes.example</code> (Cloudflare → nginx → Docker trên VPS, lưu ảnh/video trên Cloudflare R2, cổng LLM nhiều nhà cung cấp) và phát triển <code>TaskHub</code>. Hai bài học trực tiếp từ chính hệ thống thật này áp dụng ngay khi ký hợp đồng quốc tế: (1) trước khi ký hợp đồng với công ty nước ngoài hoặc làm remote, hãy khai báo rành mạch <code>notes.example</code> và <code>TaskHub</code> vào phụ lục <em>Prior Inventions</em> (sản phẩm tạo ra trước khi vào làm) và duy trì chúng 100% trên máy cá nhân ngoài giờ làm; (2) nhớ sự cố ngày <strong>02/05/2026</strong> khi chạy dev/test ở máy cá nhân bằng khoá R2 thật làm rác 64 tệp lên bucket production và gửi nhầm email thật — khi làm remote cho công ty nước ngoài xử lý dữ liệu khách hàng, việc trộn chung máy cá nhân với khoá công ty có thể biến một lỗi nhỏ thành vi phạm hợp đồng nghiêm trọng.</div>

<h4>Chạy thử từng bước (Demo 3): Bộ kiểm cờ đỏ hợp đồng remote &amp; relocation</h4>
<p>Chạy <code>node chay/pvbt-9-5-ra-nuoc-ngoai/03-remote-reloc-contract-checker.mjs</code> để thấy cách bộ kiểm tự động phân loại rạch ròi giữa gói chuyển vùng/EOR an toàn với một đề nghị remote chứa bẫy pháp lý và bẫy sức khoẻ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-remote-reloc-contract-checker.mjs</span>
<span class="tok-comment">// Kiểm toán 3 đề nghị xuyên biên giới GIẢ ĐỊNH (Relocation, Remote EOR, Remote Contractor)</span>
<span class="tok-comment">// để bắt cờ đỏ pháp lý/vận hành: bảo lãnh visa, bẫy visa du lịch, IP/dự án cá nhân,</span>
<span class="tok-comment">// độ bền vững múi giờ và rủi ro thanh toán/cắt hợp đồng.</span>

import assert from 'node:assert/strict';

function checkCrossBorderOffer(offer) {
  const redFlags = [];
  const clarifyQuestions = [];

  if (offer.asksToWorkOnTouristVisa) {
    redFlags.push('CRITICAL_ILLEGAL_WORK: Never work on a tourist/business-visitor visa while waiting for a work pass.');
  }

  if (offer.asksCandidateToPayVisaFeeUpfront) {
    redFlags.push('CRITICAL_SCAM_OR_BAD_PRACTICE: Legitimate employers pay corporate work-pass/counsel fees directly; never wire upfront "visa deposits".');
  }

  if (offer.workMode === 'RELOCATION' &amp;&amp; !offer.providesImmigrationCounsel) {
    clarifyQuestions.push('Will the company appoint immigration counsel to file the work pass and cover official filing fees?');
  }

  if (offer.workMode === 'REMOTE_CONTRACTOR') {
    if (!offer.hasPaidTimeOff) {
      clarifyQuestions.push('Are public holidays and annual leave unpaid? Confirm exact invoicing schedule and payment terms (e.g., Net-15/Net-30).');
    }
    if (offer.noticePeriodDays &lt; 14) {
      redFlags.push('SHORT_TERMINATION_BUFFER: Contractor agreement has &lt;14 days termination notice; keep an emergency savings buffer.');
    }
    clarifyQuestions.push('Confirm I am responsible for my own local tax/social filings as an independent contractor and verify payment currency/wire fees.');
  }

  if (offer.requiresRegularNightShiftsVN) {
    redFlags.push('HEALTH_TIMEZONE_RISK: Full night-shift hours from Vietnam hurt long-term health and focus; ask for an async-first schedule with 2-3h overlap.');
  }

  if (!offer.hasPriorInventionsCarveOut) {
    clarifyQuestions.push('Can we attach a Prior Inventions / Outside Activities schedule listing my existing personal projects (e.g., notes.example, TaskHub) built on personal hardware outside work hours?');
  }

  if (!offer.providesCompanyLaptop) {
    clarifyQuestions.push('Will the company ship a dedicated work laptop, or is there a hardware stipend so personal and company keys stay strictly isolated?');
  }

  let verdict = 'GREEN_PROCEED_WITH_WRITTEN_CHECKS';
  if (redFlags.some((f) =&gt; f.startsWith('CRITICAL_'))) {
    verdict = 'STOP_DO_NOT_SIGN';
  } else if (redFlags.length &gt; 0) {
    verdict = 'YELLOW_RENEGOTIATE_TERMS';
  }

  return {
    id: offer.id,
    label: offer.label,
    workMode: offer.workMode,
    verdict,
    redFlags,
    clarifyQuestions,
  };
}

const CASES = [
  {
    id: 'CASE-1-SG-RELOC',
    label: 'Hypothetical Singapore Regional Hub Relocation (EP sponsored)',
    workMode: 'RELOCATION',
    asksToWorkOnTouristVisa: false,
    asksCandidateToPayVisaFeeUpfront: false,
    providesImmigrationCounsel: true,
    hasPaidTimeOff: true,
    noticePeriodDays: 30,
    requiresRegularNightShiftsVN: false,
    hasPriorInventionsCarveOut: false,
    providesCompanyLaptop: true,
  },
  {
    id: 'CASE-2-EU-EOR',
    label: 'Hypothetical European Product Team via Vietnam EOR (3h overlap)',
    workMode: 'REMOTE_EOR',
    asksToWorkOnTouristVisa: false,
    asksCandidateToPayVisaFeeUpfront: false,
    providesImmigrationCounsel: false,
    hasPaidTimeOff: true,
    noticePeriodDays: 30,
    requiresRegularNightShiftsVN: false,
    hasPriorInventionsCarveOut: true,
    providesCompanyLaptop: true,
  },
  {
    id: 'CASE-3-RISKY-REMOTE',
    label: 'Hypothetical Overseas Startup (Contractor, night shift, "fly on tourist visa first")',
    workMode: 'REMOTE_CONTRACTOR',
    asksToWorkOnTouristVisa: true,
    asksCandidateToPayVisaFeeUpfront: false,
    providesImmigrationCounsel: false,
    hasPaidTimeOff: false,
    noticePeriodDays: 7,
    requiresRegularNightShiftsVN: true,
    hasPriorInventionsCarveOut: false,
    providesCompanyLaptop: false,
  },
];

const reports = CASES.map(checkCrossBorderOffer);

<span class="tok-comment">// --- Bộ kiểm tự động (6 khẳng định) ---</span>
assert.equal(reports.length, 3);
assert.equal(reports[0].verdict, 'GREEN_PROCEED_WITH_WRITTEN_CHECKS');
assert.equal(reports[0].clarifyQuestions.length, 1);
assert.equal(reports[1].verdict, 'GREEN_PROCEED_WITH_WRITTEN_CHECKS');
assert.equal(reports[1].clarifyQuestions.length, 0);
assert.equal(reports[2].verdict, 'STOP_DO_NOT_SIGN');

console.log('Unit tests: OK 6/6');
console.log('=== [HYPOTHETICAL AUDIT] CROSS-BORDER REMOTE &amp; RELOCATION CONTRACT CHECKER ===');
console.log('');

for (const r of reports) {
  console.log('[' + r.id + '] ' + r.label);
  console.log('  Mode    : ' + r.workMode + ' | Verdict: ' + r.verdict);
  if (r.redFlags.length === 0) {
    console.log('  Red flags : NONE');
  } else {
    console.log('  Red flags (' + r.redFlags.length + '):');
    for (const f of r.redFlags) {
      console.log('    ! ' + f);
    }
  }
  if (r.clarifyQuestions.length === 0) {
    console.log('  Clarify   : Core legal/IP/hardware terms already clear in writing.');
  } else {
    console.log('  Questions to email recruiter before signing (' + r.clarifyQuestions.length + '):');
    for (const q of r.clarifyQuestions) {
      console.log('    - ' + q);
    }
  }
  console.log('');
}</code></pre>

<div class="out">Unit tests: OK 6/6
=== [HYPOTHETICAL AUDIT] CROSS-BORDER REMOTE &amp; RELOCATION CONTRACT CHECKER ===

[CASE-1-SG-RELOC] Hypothetical Singapore Regional Hub Relocation (EP sponsored)
  Mode    : RELOCATION | Verdict: GREEN_PROCEED_WITH_WRITTEN_CHECKS
  Red flags : NONE
  Questions to email recruiter before signing (1):
    - Can we attach a Prior Inventions / Outside Activities schedule listing my existing personal projects (e.g., notes.example, TaskHub) built on personal hardware outside work hours?

[CASE-2-EU-EOR] Hypothetical European Product Team via Vietnam EOR (3h overlap)
  Mode    : REMOTE_EOR | Verdict: GREEN_PROCEED_WITH_WRITTEN_CHECKS
  Red flags : NONE
  Clarify   : Core legal/IP/hardware terms already clear in writing.

[CASE-3-RISKY-REMOTE] Hypothetical Overseas Startup (Contractor, night shift, "fly on tourist visa first")
  Mode    : REMOTE_CONTRACTOR | Verdict: STOP_DO_NOT_SIGN
  Red flags (3):
    ! CRITICAL_ILLEGAL_WORK: Never work on a tourist/business-visitor visa while waiting for a work pass.
    ! SHORT_TERMINATION_BUFFER: Contractor agreement has &lt;14 days termination notice; keep an emergency savings buffer.
    ! HEALTH_TIMEZONE_RISK: Full night-shift hours from Vietnam hurt long-term health and focus; ask for an async-first schedule with 2-3h overlap.
  Questions to email recruiter before signing (4):
    - Are public holidays and annual leave unpaid? Confirm exact invoicing schedule and payment terms (e.g., Net-15/Net-30).
    - Confirm I am responsible for my own local tax/social filings as an independent contractor and verify payment currency/wire fees.
    - Can we attach a Prior Inventions / Outside Activities schedule listing my existing personal projects (e.g., notes.example, TaskHub) built on personal hardware outside work hours?
    - Will the company ship a dedicated work laptop, or is there a hardware stipend so personal and company keys stay strictly isolated?</div>

<h4>Mẫu email tiếng Anh hỏi làm rõ (bảo lãnh visa, hình thức remote &amp; dự án cá nhân)</h4>
<p>Hãy gửi một email gọn, lịch sự như mẫu dưới đây ngay sau vòng trao đổi đầu với recruiter hoặc trước khi ký offer quốc tế (bố cục theo <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Tiếng Anh kỹ thuật đi làm 4.1</a>):</p>

<pre><code class="language-text">Subject: Quick clarifications on work setup &amp; timeline — [Role Name] — [Your Name]

Hi [Recruiter Name],

Thank you for walking me through the [Role Name] opportunity. I am very interested in the team
and the technical challenges you described.

Before we move to the next stage, could you help clarify four practical details?
1. Work arrangement: Is this role hired via direct relocation with a company-sponsored work pass,
   via a Vietnam Employer of Record (EOR), or as an independent contractor?
2. Visa &amp; timeline (if relocating): Will your Global Mobility / immigration counsel handle the work-pass
   filing, and what buffer do you recommend before I give notice at my current company?
3. Timezone &amp; hardware (if remote): What core daily overlap hours are expected from Vietnam (UTC+7),
   and will the company provide a dedicated work laptop?
4. Prior personal projects: I maintain a non-competing personal learning website built before applying.
   Is there a standard Prior Inventions / Outside Activities disclosure form I can fill out?

Thank you very much for your time — this helps me plan responsibly on my end.

Best regards,
[Your Name]</code></pre>

<h3>5. Nếu… thì sao? và góc kẻ xấu (mã độc trong bài test remote &amp; môi giới "bao đậu visa")</h3>
<p><strong>Nếu bạn đang là sinh viên năm 3–4 sắp đi OJT, chưa có bằng đại học — có chuyển thẳng ra nước ngoài làm toàn thời gian được không?</strong> Phần lớn diện giấy phép lao động chính thức cho kỹ sư ở các nước đều gắn chặt với bằng đại học đã cấp hoặc nhiều năm kinh nghiệm chuyên môn có chứng từ (luôn kiểm đúng trang chính phủ từng nước). Sinh viên đi ra nước ngoài trước khi tốt nghiệp gần như chỉ đi qua <strong>chương trình thực tập sinh chính thức (University Internship)</strong> của các hãng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-7-thuc-tap">Bài 1.7</a>), có trường và công ty đứng ra bảo lãnh diện thực tập. Với đa số sinh viên, đường đi vững chân nhất là hoàn tất OJT và tốt nghiệp gọn gàng, tích luỹ 1–2 năm kinh nghiệm sản phẩm tại Việt Nam rồi mới mở sang khu vực (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-2-san-pham">Bài 10.2</a>).</p>

<p><strong>Nếu một startup nước ngoài bảo: "Bạn cứ bay sang bằng visa du lịch trước, vào văn phòng làm thử một tháng trong lúc công ty làm giấy phép lao động"?</strong> <strong>Từ chối ngay lập tức.</strong> Làm việc hưởng lương trên thị thực du lịch hoặc công tác ngắn hạn là hành vi vi phạm luật xuất nhập cảnh ở hầu hết các quốc gia và có thể khiến bạn bị trục xuất hoặc cấm nhập cảnh nhiều năm. Không một công ty công nghệ đàng hoàng nào yêu cầu ứng viên vi phạm luật di trú để vào làm sớm hơn vài tuần.</p>

<p><strong>Nếu một công ty remote ở Mỹ yêu cầu bạn làm toàn thời gian khung 22:00–06:00 giờ Việt Nam?</strong> Hãy chạy lại mô hình giờ giao nhau (Demo 2). Làm ca đêm triền miên bào mòn sức khoẻ, chất lượng code và khả năng học dài hạn. Hãy lịch sự đề xuất mô hình <strong>ưu tiên bất đồng bộ (async-first)</strong> chỉ cần 2–3 giờ giao nhau có chủ đích mỗi ngày (ví dụ <code>07:00–09:00</code> sáng giờ VN trùng cuối chiều Bờ Tây Mỹ, hoặc <code>15:00–18:00</code> giờ VN trùng sáng châu Âu). Nếu họ vẫn ép trực trắng đêm quanh năm, hãy cân nhắc kỹ xem công việc đó có bền được không.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng tin tuyển dụng ghi chữ "Remote" nghĩa là ngồi ở đâu trên thế giới cũng nộp được.</strong> Phần lớn tin ghi "Remote" của big tech và công ty khu vực thực chất chỉ là <em>làm từ xa trong phạm vi một quốc gia/khu vực thuế cụ thể</em> (ví dụ "Remote — US" hay "Remote — Singapore"), vì thuê nhân viên ngồi ở nước khác làm phát sinh nghĩa vụ thuế doanh nghiệp (cơ sở thường trú), luật lao động địa phương và quy định lưu trữ dữ liệu. Luôn đọc kỹ danh sách quốc gia hợp lệ trên trang tuyển dụng chính thức trước khi đầu tư hàng tuần chuẩn bị.</p></div>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu — bài test phỏng vấn remote gài mã độc và môi giới "bao đậu visa":</strong> Ngoài chiêu thu phí visa trực tiếp, người tìm việc xuyên biên giới còn đối mặt hai thủ đoạn cực kỳ nguy hiểm. Thứ nhất, kẻ xấu đóng giả startup Web3 hoặc AI nước ngoài tuyển kỹ sư Node.js/Python làm remote lương cao, rồi gửi một repo GitHub/Bitbucket "bài test làm ở nhà" bảo bạn chạy <code>npm install</code> hoặc <code>pip install</code> ngay trên máy cá nhân. Bên trong cài sẵn script chạy ngầm lúc cài gói để đánh cắp khoá SSH, cookie phiên đăng nhập trình duyệt, token cloud hoặc ví điện tử — đúng kiểu rủi ro chuỗi cung ứng từng xảy ra ở sự cố thật <strong>chuỗi cung ứng Ultralytics PyPI tháng 12/2024</strong> (ghi nhận trên <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">PyPI Security Blog</a>, khi workflow GitHub Actions bị xâm nhập và đẩy các bản gói độc hại <code>8.3.41/42/45/46</code>). Thứ hai, các đường dây môi giới quảng cáo "bao đậu Employment Pass Singapore hoặc visa Đức không cần phỏng vấn kỹ thuật" nếu đóng tiền cọc lớn — kết quả là mất trắng tiền hoặc dính hồ sơ giả gây hỏng vĩnh viễn lý lịch xuất nhập cảnh. <strong>Cách phòng:</strong> (1) Tuyệt đối không chạy repo lạ từ công ty chưa xác minh trên máy đang chứa khoá SSH, khoá R2/AWS hay phiên đăng nhập thật — đọc <code>package.json</code>/script cài đặt trước và chỉ chạy thử trong máy ảo/container cách ly hoàn toàn. (2) Xác minh mọi công ty qua cổng tuyển dụng chính thức và chỉ đối chiếu quy định visa trên <code>mom.gov.sg</code>, <code>isa.go.jp/en/</code>, <code>make-it-in-germany.com/en/</code> hoặc trực tiếp USCIS.</p></div>

<h3>6. Ở công ty làm thế nào</h3>
<p>Phía sau hậu trường, các công ty khu vực và big tech tách bạch rất rõ việc đánh giá chuyên môn với quy trình di trú và tuân thủ pháp lý xuyên biên giới:</p>
<ul>
<li><strong>Cùng một thang chấm (hiring bar), luồng Global Mobility chạy riêng:</strong> Trên các cổng chính thức của Shopee, Grab, Amazon, Google hay Microsoft, người phỏng vấn chấm tín hiệu coding, system design, SRE/ML và behavioral theo cùng một chuẩn dù bạn đang ở TP.HCM hay Singapore. Chỉ sau khi hội đồng chốt <em>Hire</em> (đạt), bộ phận <strong>Global Mobility (điều chuyển nhân sự toàn cầu)</strong> và hãng luật di trú bên ngoài mới vào cuộc lo hồ sơ giấy phép lao động.</li>
<li><strong>Ngày bắt đầu được chừa biên độ theo thời gian xử lý chính thức:</strong> Các hãng lớn hiểu rằng thủ tục giấy phép lao động xuyên quốc gia mất từ vài tuần tới vài tháng tuỳ nước và từng mùa. Thư mời nhận việc diện chuyển vùng luôn ghi rõ điều kiện hiệu lực gắn với giấy phép lao động hợp pháp và cho phép điều chỉnh ngày bắt đầu nếu cơ quan nhà nước xử lý lâu hơn dự kiến (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>).</li>
<li><strong>Vì sao big tech chuộng văn phòng trung tâm hoặc chuyển nội bộ hơn là "remote ở bất kỳ nước nào":</strong> Trả lương, đóng bảo hiểm, gửi laptop chuẩn bảo mật và khai báo thuế doanh nghiệp tại một quốc gia đòi hỏi hãng phải có pháp nhân tại chỗ hoặc đối tác EOR được phê duyệt. Vì vậy, vào văn phòng khu vực (Singapore, Nhật, châu Âu) — hoặc văn phòng tại Việt Nam nếu hãng có — rồi dùng chương trình <strong>chuyển nội bộ (internal transfer)</strong> sau 1–2 năm làm tốt phổ biến hơn rất nhiều so với xin làm remote tự do ngay từ ngày đầu.</li>
<li><strong>Hỏi rõ bằng văn bản là dấu hiệu chuyên nghiệp:</strong> Recruiter trả lời các câu hỏi về bảo lãnh visa, EOR so với nhà thầu và khai báo dự án cá nhân hằng ngày. Chủ động hỏi sớm, lịch sự và rõ ràng giúp cả hai bên tránh mất thời gian vào một phương án không khả thi.</li>
</ul>

<h3>7. Phỏng vấn viên và recruiter sẽ hỏi</h3>
<p>Câu hỏi về quyền làm việc, sự sẵn sàng chuyển ra nước ngoài và cách phối hợp từ xa thường đến sớm từ recruiter và sâu hơn ở vòng quản lý trực tiếp (hiring manager):</p>
<ol>
<li><strong>Cấp độ Intern / OJT — "Will you now or in the future require sponsorship for employment visa status?" (Hiện tại hoặc tương lai bạn có cần công ty bảo lãnh visa lao động không?)</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Yes — I am a Vietnamese citizen currently studying at [your university]. For roles outside Vietnam, I will require company sponsorship under the appropriate internship or work-pass category, and I am happy to share my passport and university schedule early so your team can plan." (Vâng — tôi là công dân Việt Nam đang học tại [trường của bạn]. Với vị trí ngoài Việt Nam, tôi cần công ty bảo lãnh diện thực tập hoặc giấy phép lao động phù hợp và sẵn sàng cung cấp sớm lịch học để đội mình chủ động.)</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Do you know your exact graduation date and available internship window?" → Nêu chính xác tháng bắt đầu/kết thúc để recruiter khớp với mùa tuyển sinh viên chính thức (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-7-thuc-tap">Bài 1.7</a>).</li>
  <li><em>Lỗi hay gặp:</em> Bấm chọn "No" (không cần bảo lãnh) cho qua bộ lọc tự động — khi HR phát hiện lệch thông tin ở bước sau, hồ sơ hoặc offer sẽ bị rút lại ngay vì khai sai.</li>
  </ul>
</li>
<li><strong>Cấp độ New Grad / 0–1 năm — "You are based in Vietnam — how would you work effectively with an engineering team in a different time zone?" (Bạn ở Việt Nam — bạn làm việc hiệu quả với đội kỹ thuật lệch múi giờ thế nào?)</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "I rely on structured asynchronous communication — writing self-contained PR descriptions, clear tickets with reproduction steps, and concise end-of-day handoffs — while protecting our daily overlap window for live design reviews and unblocking. For example, with a European team, 15:00–18:00 Vietnam time gives us 3–4 hours of daily real-time overlap."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "What do you do when you get blocked while the rest of the team is asleep?" → Trình bày rõ: ghi lại những gì đã tự thử, đặt một câu hỏi gọn kèm giả thuyết của mình, rồi chuyển sang một đầu việc độc lập khác trong lúc chờ đội trả lời.</li>
  <li><em>Lỗi hay gặp:</em> Trả lời "Không sao, tôi online 24/7 lúc nào gọi cũng nghe" — nghe thiếu bền vững và cho thấy bạn chưa biết cách làm việc bất đồng bộ.</li>
  </ul>
</li>
<li><strong>Cấp độ Mid / 1–2 năm (VN → Singapore / Nhật / Đức) — "Are you genuinely ready to relocate, and what timeline do you expect before your start date?" (Bạn đã sẵn sàng chuyển sang nước khác chưa, và dự kiến lịch bắt đầu thế nào?)</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Yes, I have researched the official government work-pass portal and realistic living costs in the city, and I am ready to relocate with company sponsorship. After work-pass approval, I need to honor my contractual notice period and complete a clean handover at my current job, so I would coordinate the exact start date with your Global Mobility team."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Would you resign immediately upon signing the offer?" → Khẳng định rõ bạn sẽ thống nhất thời điểm báo nghỉ với luật sư di trú của công ty khi các mốc duyệt giấy phép đã rõ ràng (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>).</li>
  <li><em>Lỗi hay gặp:</em> Hứa "Tuần sau tôi bay sang ngay được" mà quên thời gian xét duyệt giấy phép lao động và nghĩa vụ báo trước theo hợp đồng cũ.</li>
  </ul>
</li>
<li><strong>Cấp độ Senior / 3+ năm (Vị trí toàn cầu / phân tán) — "How do you maintain code quality, architectural alignment, and reliable incident handoffs across distributed time zones?" (Bạn giữ chất lượng code, sự thống nhất kiến trúc và bàn giao sự cố đáng tin cậy ra sao ở đội đa múi giờ?)</strong>
  <ul>
  <li><em>Câu trả lời mẫu:</em> "Distributed teams fail when context lives only in hallway chats. I push design decisions into short written RFCs before coding, keep CI smoke tests and runbooks up to date so any region can deploy safely, and structure incident handoffs with three fields: current customer impact, mitigations already tried, and the single next check to run."</li>
  <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Can you share a real example where unclear handoffs or environment mixing caused an outage?" → Kể trung thực từ trải nghiệm vận hành mẫu (ví dụ tách khoá dev/prod R2 và gom về một script deploy có smoke-test trên <code>notes.example</code>).</li>
  <li><em>Lỗi hay gặp:</em> Coi quản lý đội remote chỉ là "đặt thêm nhiều cuộc họp Zoom" thay vì củng cố tài liệu viết và hàng rào kiểm tự động.</li>
  </ul>
</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li>Chạy <code>node chay/pvbt-9-5-ra-nuoc-ngoai/01-official-source-readiness-audit.mjs</code> và xác nhận in ra <code>Unit tests: OK 6/6</code>. Sau đó mở tệp sửa mảng <code>PROFILES</code> để thêm chính hồ sơ thật của bạn hôm nay (năm học hoặc số năm kinh nghiệm, hạn hộ chiếu, thị trường nhắm tới, dự án cá nhân) và ghi lại từng điểm nghẽn hiện ra.</li>
<li>Chạy <code>.venv/bin/python chay/pvbt-9-5-ra-nuoc-ngoai/02-timezone-overlap-and-mode-model.py</code> (hoặc <code>python3</code> có <code>numpy</code> trên máy bạn) và xác nhận <code>Unit tests: OK 6/6</code>. Thử thay mức danh nghĩa nhà thầu thứ hai (ví dụ <code>$45,000/năm</code> so với <code>$36,000/năm</code> EOR) để kiểm xem đơn giá/giờ hiệu dụng có vượt mốc hoà vốn chưa.</li>
<li>Chạy <code>node chay/pvbt-9-5-ra-nuoc-ngoai/03-remote-reloc-contract-checker.mjs</code> và xác nhận <code>Unit tests: OK 6/6</code>. Thử đổi <code>asksToWorkOnTouristVisa</code> và <code>providesCompanyLaptop</code> ở <code>CASE-1-SG-RELOC</code> để quan sát kết luận và danh sách câu hỏi tự đổi ngay lập tức.</li>
<li>Mở <strong>một</strong> trang chính phủ chính thức ứng với mục tiêu 2–3 năm tới của bạn (<code>mom.gov.sg</code> cho Singapore, <code>isa.go.jp/en/</code> cho Nhật, hoặc <code>make-it-in-germany.com/en/</code> cho Đức), đọc trực tiếp trang tổng quan, rồi lưu URL chính thức kèm 3 gạch đầu dòng kiểm chứng được vào thư mục hồ sơ Chương 9 chuẩn bị cho <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Bài 9.6</a>.</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba chương trình chạy xanh <code>Unit tests: OK 6/6</code>, bạn có kết quả kiểm toán độ sẵn sàng cho đúng hồ sơ của mình (không còn giả định truyền miệng nào), tự tính được giờ giao nhau và mốc hoà vốn contractor, và lưu xong 1 cổng chính phủ chính thức kèm 3 ghi chú đã đối chiếu.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Work Pass / Visa Sponsorship (bảo lãnh thị thực / giấy phép lao động)</span><span class="v">Quy trình pháp lý trong đó công ty đủ điều kiện đứng ra nộp hồ sơ với cơ quan nhà nước để công dân nước ngoài được làm việc hợp pháp.</span></div>
<div class="kv"><span class="k">Employment Pass — EP (giấy phép lao động chuyên gia Singapore)</span><span class="v">Diện giấy phép lao động chính cho chuyên gia/kỹ sư nước ngoài tại Singapore — mọi điều kiện chỉ đối chiếu trên <code>mom.gov.sg</code>.</span></div>
<div class="kv"><span class="k">EOR — Employer of Record (đơn vị sử dụng lao động đại diện)</span><span class="v">Bên thứ ba có pháp nhân tại Việt Nam đứng ra ký hợp đồng lao động, trả lương và đóng bảo hiểm/thuế địa phương thay cho công ty nước ngoài.</span></div>
<div class="kv"><span class="k">Independent Contractor (nhà thầu độc lập)</span><span class="v">Ký hợp đồng dịch vụ trực tiếp với khách hàng nước ngoài — thường không có phép năm có lương hay bảo hiểm do công ty đóng, tự kiểm tra nghĩa vụ thuế tại địa phương.</span></div>
<div class="kv"><span class="k">Async Communication (giao tiếp bất đồng bộ)</span><span class="v">Viết đủ bối cảnh trong ticket, PR, tài liệu thiết kế để đồng đội ở múi giờ khác xử lý tiếp được mà không phải chờ gọi trực tiếp.</span></div>
<div class="kv"><span class="k">Overlap Hours (giờ làm việc giao nhau)</span><span class="v">Khoảng thời gian mỗi ngày mà giờ làm của bạn tại Việt Nam trùng với giờ làm của đội nước ngoài trên cùng mốc UTC.</span></div>
<div class="kv"><span class="k">Global Mobility / Immigration Counsel (bộ phận điều chuyển toàn cầu / luật sư di trú)</span><span class="v">Đội ngũ chuyên trách của công ty và hãng luật được uỷ quyền lo toàn bộ thủ tục giấy phép lao động và chuyển vùng.</span></div>
<div class="kv"><span class="k">Prior Inventions Disclosure (khai báo sản phẩm có trước)</span><span class="v">Phụ lục hợp đồng liệt kê dự án cá nhân đã làm trước khi vào công ty để tránh tranh chấp sở hữu trí tuệ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Bài này <strong>không</strong> tư vấn visa hay thuế cụ thể: quy định nhà nước thay đổi thường xuyên, nên chỉ kiểm tra trên trang chính phủ chính thức — MOM Singapore (<code>mom.gov.sg</code>), ISA Nhật Bản (<code>isa.go.jp/en/</code>), Đức (<code>make-it-in-germany.com/en/</code>) hoặc trực tiếp USCIS với Mỹ — và làm việc với luật sư di trú của công ty bảo lãnh.</li>
<li>Chọn con đường xuyên biên giới đúng với nấc thang hiện tại của bạn: văn phòng tại VN làm dự án quốc tế → làm remote qua EOR → chuyển vùng có công ty bảo lãnh → chuyển nội bộ sang thị trường rào cản cao (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chương 10</a>).</li>
<li>Đừng bao giờ đánh đồng hợp đồng EOR với hợp đồng nhà thầu độc lập: ở cùng con số bề mặt giả định, ngày nghỉ không lương, tự mua thiết bị/bảo hiểm và phí chuyển tiền có thể làm giá trị trước thuế của nhà thầu thấp hơn gần 20%.</li>
<li>Luôn tính giờ giao nhau trên đồng hồ UTC trước khi nhận việc remote: Singapore (8 giờ) và Nhật (7 giờ) khớp tự nhiên với giờ hành chính Việt Nam, Đức giao 3–4 giờ buổi chiều, còn Bờ Tây Mỹ cần dịch ca sáng sớm hoặc văn hoá async nghiêm ngặt thay vì thức đêm quanh năm.</li>
<li>Tuyệt đối không làm việc trên visa du lịch, không chuyển tiền cho môi giới "bao đậu visa", không khai sai câu hỏi cần bảo lãnh visa, và không chạy repo bài test từ startup chưa xác minh trên máy chứa khoá SSH hay khoá production thật.</li>
<li>Bước tiếp theo: ghép toàn bộ kiến thức tổng đãi ngộ, cổ phiếu RSU, thương lượng tiếng Anh và kế hoạch thị trường quốc tế vào <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Bài 9.6 — Lab &amp; Mốc dự án Chương 9</a>.</li>
</ul>

<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Bộ Nhân lực Singapore (MOM) — Employment Pass</span><span class="lc-sub">Cổng chính thức của Chính phủ Singapore về tiêu chí Employment Pass, quy định công ty bảo lãnh nộp hồ sơ và xác thực bằng cấp.</span></span>
</a>
<a class="link-card" href="https://www.isa.go.jp/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Cơ quan Dịch vụ Xuất nhập cảnh Nhật Bản (ISA)</span><span class="lc-sub">Cổng tiếng Anh chính thức của cơ quan xuất nhập cảnh Nhật Bản về các diện tư cách lưu trú và thủ tục nhập cảnh làm việc.</span></span>
</a>
<a class="link-card" href="https://www.make-it-in-germany.com/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Make it in Germany — Cổng Chính phủ Liên bang Đức</span><span class="lc-sub">Cẩm nang chính thức của Chính phủ Đức cho nhân lực CNTT quốc tế: diện thị thực làm việc, công nhận bằng cấp và cuộc sống tại Đức.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers — Singapore</span><span class="lc-sub">Cổng tuyển dụng chính thức tại Singapore để đối chiếu tin tuyển kỹ sư thật, địa điểm làm việc và tên miền công ty chính chủ.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Grab Careers — Cổng tuyển dụng chính thức</span><span class="lc-sub">Trang tuyển dụng chính thức của Grab liệt kê các trung tâm kỹ thuật khu vực tại Singapore, Việt Nam và Đông Nam Á.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Security Blog — Phân tích sự cố chuỗi cung ứng Ultralytics (12/2024)</span><span class="lc-sub">Báo cáo chính thức cho thấy mã độc trong gói cài đặt đánh cắp khoá lập trình viên ra sao — lý do luôn phải chạy repo test lạ trong môi trường cách ly.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — 🧪 Lab 9: Total-Comp Audit, Negotiation & Milestone 9|||9.6 — 🧪 Lab 9: Kiểm toán Offer, Thương lượng & Mốc dự án 9",
      slug: "pvbt-9-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp trọn Chương 9 (9.1–9.5) qua lab thực chiến vá bộ mô hình tổng đãi ngộ 4 năm, RSU, sức mua, giá trị kỳ vọng thương lượng, mốc ngày bắt đầu P90 và giờ giao nhau quốc tế bằng Python/NumPy, sửa động cơ kiểm toán điều khoản, email thương lượng, bàn giao sau ký và hợp đồng nước ngoài bằng Node.js, rồi chốt Mốc dự án 9 qua cổng kiểm 7 chốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.6 · Lab &amp; Course Project Milestone 9</span>
<h2>Audit a 3-Offer Crossroads across 4-Year RSU Math, Polite English Negotiation, Post-Sign Handover &amp; Official International Checklists — and lock in Milestone 9</h2>
<p class="lead">Receiving multiple written offers from local, regional, and international companies feels like crossing the finish line—until all five traps of Chapter 9 collide at once: adding a 4-year RSU grant into Year 1 hides a <code>-19.9%</code> Year-2 cash cliff and an un-grossed-up relocation clawback, comparing a foreign contractor rate directly against local salary ignores <code>-14.4%</code> in unpaid leave and overhead, bluffing a fake competing offer turns a positive <code>+$4,550</code> expected negotiation gain into a <code>-$7,900</code> rescind risk, resigning before written background and work-pass clearance leaves you jobless, and running an unverified take-home repo on your personal laptop exposes production keys. In this lab you will run, expose, and repair two broken Chapter 9 audit suites—Python/NumPy and Node.js—on a fresh 3-offer crossroads, then lock in <strong>Course Project Milestone 9</strong> through an automated 7-gate validator.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 (Reading &amp; Negotiating Vietnamese Offers)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-5-lab-email-offer">9.5 (Offer Email Lab)</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Technical English at Work 4.1 (Work Email Structure)</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-2-desc">Level Up Yourself 4.2 (DESC Script)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1 (NDA Boundaries)</a>, and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">8.1 (Onboarding)</a>: you already know how Vietnamese gross/net deductions, probation limits, basic offer emails, and NDA boundaries work. This lab does not repeat those foundations; it integrates all five lessons of Chapter 9 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">9.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">9.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">9.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">9.4</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">9.5</a>) into one end-to-end decision and verification workflow.</p></div>

<div class="callout warn"><p><strong>Official-source discipline &amp; 100% hypothetical numbers:</strong> Every salary, bonus, RSU grant, tax rate, living cost, probability, and visa processing duration in this lab is <strong>100% HYPOTHETICAL</strong>—created solely so you can learn the math and audit methodology. None of these figures represent official pay bands of any company or tax/immigration rules of any country. Sites like <code>levels.fyi</code> are user-reported and unofficial. This lab is <strong>not</strong> personal tax, legal, or immigration advice; always verify real offers against your written contract, official government portals (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>, or the official USCIS website directly in your browser), your employer's immigration counsel, and licensed tax authorities.</p></div>

<p class="note-ct">Every quantitative formula in this lab (4-year purchasing-power savings, contractor effective rate, negotiation expected value, and P90 start-date buffering) is explained from scratch with everyday analogies, small hand calculations, and real NumPy verification—no college math prerequisite required. Formal probability theory and data privacy law will be covered in depth later in the upcoming courses <a href="/courses/statistics-data-science">Statistics &amp; Data Science</a> and <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>.</p>

<h3>1. Context &amp; lab scenario: why comparing headline offer numbers costs tens of thousands of dollars—or a rescinded offer</h3>
<p>Think of comparing three cross-border engineering offers like comparing three long-term apartment leases in three different cities. One landlord quotes a huge upfront welcome voucher that disappears in Year 2 and charges a penalty if you leave before Month 18; another quotes a tempting headline rent that excludes electricity, internet, insurance, and repairs; the third looks modest on paper until you add up what stays in your pocket after local living costs. Signing based on the biggest number printed on page 1—or lying to Landlord B that Landlord C gave you a higher written quote—is the fastest way to lose money and trust at the same time.</p>
<p>To keep this lab fresh and avoid repeating the exact datasets from Lessons 9.1–9.5, imagine yourself 2–3 years along the career ladder after your internship—standing at a realistic crossroads with <strong>three 100% hypothetical written offers</strong> (all normalized to USD for easy math):</p>
<ul>
  <li><strong>Offer Alpha (<code>VN-PROD-A</code> — Vietnam Product Company, Ho Chi Minh City, <code>UTC+7</code>):</strong> Local Entity labor contract; Base <code>$48,000/yr</code> (13th-month included), Target Bonus <code>10%</code> (<code>$4,800</code>), Sign-on <code>$0</code>, RSU <code>$0</code>, Relocation <code>$0</code>; hypothetical effective tax/social rate <code>22%</code>; hypothetical living cost <code>$12,000/yr</code>.</li>
  <li><strong>Offer Beta (<code>SG-RELOC-B</code> — Regional Tech Company, Singapore, <code>UTC+8</code>, requires MOM Employment Pass sponsorship):</strong> Base <code>$84,000/yr</code>, Target Bonus <code>10%</code> (<code>$8,400</code>), Year-1 Sign-on <code>$14,000</code>, Relocation lump sum <code>$9,000</code> (<strong>NO tax gross-up</strong>, <strong>18-month full-gross clawback</strong>, hypothetical <code>20%</code> tax/withholding rate on the lump-sum clawback test case), RSU <code>$72,000</code> over 4 years on a <strong>back-loaded <code>10/20/35/35</code></strong> vesting schedule with a 1-year cliff, annual Refresher <code>$16,000/4yr</code> starting Year 2, default RSU sell-to-cover withholding <code>22%</code> vs hypothetical marginal tax <code>32%</code> on an equity tax test case; hypothetical effective overall tax <code>12%</code> (for the 4-year average savings model); hypothetical Singapore living cost <code>$36,000/yr</code>.</li>
  <li><strong>Offer Gamma (<code>EU-CONTRACT-C</code> — European Startup, Berlin <code>CET UTC+1 / CEST UTC+2</code>, Independent Contractor from Vietnam <code>UTC+7</code>):</strong> Headline rate <code>$72,000/yr</code> based on 260 working days/yr, <strong>24 unpaid leave/holiday days</strong>, self-paid gear &amp; health insurance <code>$2,400/yr</code>, <code>2.0%</code> FX/wire fee, hypothetical <code>15%</code> tax/compliance reserve, living cost <code>$12,000/yr</code>. The draft contract omits a <em>Prior Inventions</em> carve-out for <code>notes.example</code> and <code>TaskHub</code>, and an unverified recruiter link asks you to run a take-home repo on your personal laptop.</li>
</ul>
<p>A hasty engineer built two audit scripts—one in Python/NumPy and one in Node.js—that print reassuring green verdicts (<code>SG-RELOC-B=$187,400</code>, <code>bluff_fake_offer_EV=+$5,600</code>, <code>promised=42 days</code>, <code>GREAT_OFFER</code>, <code>READY_TO_SEND</code>, <code>CLEAN_EXIT</code>, <code>READY_TO_SIGN</code>) while hiding <strong>8 dangerous Chapter 9 blind spots</strong>. Your job is to run both buggy starters, uncover every illusion with real numbers, repair all five Chapter 9 pillars, and pass your own <strong>Course Project Milestone 9</strong> through the automated 7-gate validator.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillars 9.1–9.2</span><span class="lz-t">4-Yr TC, RSU &amp; Savings</span><span class="lz-d">Unpack all 4 buckets across 4 years, expose Year-2 cash cliffs, model RSU volatility &amp; under-withholding gaps, and compare net savings after living costs.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 9.3</span><span class="lz-t">Honest English Negotiation</span><span class="lz-d">Prove why polite, real-offer negotiation beats bluffing in Expected Value, align deadlines across companies, and lint every email before hitting Send.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 9.4</span><span class="lz-t">Post-Sign &amp; Clean Exit</span><span class="lz-d">Plan P90 sequential start dates, separate personal projects from paid employers, resign only after written clearance, and leave a secret-free runbook.</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 9.5</span><span class="lz-t">Official Visa &amp; Remote Safety</span><span class="lz-d">Verify government portals only, compute UTC overlap and contractor overhead, declare Prior Inventions, and isolate untrusted test repos in a VM.</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Multi-Year Cash &amp; RSU Math (9.1–9.2)</span><span class="lz-v">Separate guaranteed cash from volatile equity; inspect 1-year cliffs, refresher stacks, sell-to-cover tax gaps, and full-gross relocation clawbacks.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Purchasing Power &amp; Contractor Reality (9.1, 9.5)</span><span class="lz-v">Subtract local taxes, living costs, unpaid leave, self-paid insurance/gear, and FX fees so every offer is judged on real net savings.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Expected-Value Negotiation &amp; Email Lint (9.3)</span><span class="lz-v">Leverage genuine written offers politely in English; block fabricated bluffs, hostile ultimatums, and premature salary anchoring.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Post-Sign Clearance &amp; Handover Gates (9.4)</span><span class="lz-v">Wait for written background + work-pass clearance before resigning; separate <code>notes.example</code>/<code>LabFlow</code> from employers; scrub secrets from runbooks.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Official Portals, IP &amp; Supply-Chain Hygiene (9.5)</span><span class="lz-v">Cross-check <code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>, declare <em>Prior Inventions</em>, split devices, and never run stranger repos on your main laptop.</span></div>
</div>

<h3>2. Required deliverables (5 tasks to complete)</h3>
<ol>
  <li><strong>Task 1 — Repair the Quantitative Offer, RSU, Negotiation EV &amp; P90 Timeline Engine (Python + NumPy):</strong> Fix all 4 mathematical blind spots from <code>01-starter-offer-math.py</code> into <code>03-solution-offer-math.py</code>:
    <ul>
      <li><em>Fix 1 (9.1 + 9.2 — 4-Year Breakdown, Cash Drop, RSU Cliff &amp; Clawback):</em> Unpack <code>VN-PROD-A</code>, <code>SG-RELOC-B</code>, and <code>EU-CONTRACT-C</code> year by year, exposing the <code>-19.93%</code> Year-2 cash drop on <code>SG-RELOC-B</code>, the <code>$720</code> RSU Year-1 under-withholding gap, and the <code>-$1,800</code> out-of-pocket loss on an un-grossed-up full-gross relocation clawback.</li>
      <li><em>Fix 2 (9.5 — Contractor Effective Pre-Tax &amp; UTC Timezone Overlap):</em> Adjust <code>EU-CONTRACT-C</code> for 24 unpaid days, <code>$2,400</code> gear/insurance, and <code>2.0%</code> FX fees (proving <code>$72,000</code> drops <code>-14.38%</code> to <code>$61,646.77</code> and needs <code>$83,638.88</code> to break even before tax), and calculate exact synchronous overlap from Vietnam (<code>UTC+7</code>) with Singapore (<code>8.0h</code>), Berlin Winter (<code>3.0h</code>), and Berlin Summer (<code>4.0h</code>).</li>
      <li><em>Fix 3 (9.3 — Exact &amp; Simulated Negotiation EV):</em> Replace upside-only math with <code>E[Δ] = p_gain · Gain − p_rescind · Loss</code>, proving Polite Real-Offer negotiation yields <code>+$4,550</code> while Bluffing a Fake Offer drops to <code>-$7,900</code> across exact math and 4,000 NumPy runs (<code>seed=42</code>).</li>
      <li><em>Fix 4 (9.2 + 9.4 — 4,000-Run Monte Carlo Stock Volatility &amp; P90 Start Date + ASCII Chart):</em> Simulate 4,000 log-normal stock paths (<code>σ = 35%</code>) printing an ASCII bar chart of 4-year net savings (P10/P50/P90) and 4,000 sequential start-date timelines proving why promising <code>≤ 60</code> days for <code>SG-RELOC-B</code> fails <code>100.0%</code> of runs while P90 requires <code>97.5</code> days—verified with <code>OK 10/10</code> assertions.</li>
    </ul>
  </li>
  <li><strong>Task 2 — Repair the Clause, Email, Post-Sign &amp; International Compliance Engine (Node.js):</strong> Fix Bugs A–D from <code>02-starter-offer-compliance-auditor.mjs</code> into <code>04-solution-offer-compliance-auditor.mjs</code>:
    <ul>
      <li><em>Fix A (9.1 + 9.2):</em> Flag all 4 structural traps on <code>SG-RELOC-B</code> (<code>Y2_CASH_DROP(-19.9%)</code>, <code>BACK_LOADED_RSU_Y1(10%)</code>, <code>FULL_GROSS_RELOC_CLAWBACK_NO_GROSSUP</code>, <code>RSU_UNDERWITHHOLDING_GAP(10%)</code>) while passing the negotiated clean offer (<code>STANDARD_CLEAN</code>).</li>
      <li><em>Fix B (9.3):</em> Block the bluffing ultimatum email (<code>0/100 BLOCKED_BLUFF_AND_ULTIMATUM</code>) and approve the polite data-backed competing-offer email (<code>100/100 READY_TO_SEND</code>).</li>
      <li><em>Fix C (9.4):</em> Block the rushed exit that resigned before written BG/EP clearance, listed personal projects as a paid employer, and left synthetic key <code>sk-live-demo9944</code> / IP <code>10.44.0.9</code> in the handover doc (<code>BLOCKED_POST_SIGN_RISK</code>), while approving the clean secret-free exit (<code>READY_FOR_CLEAN_EXIT</code>).</li>
      <li><em>Fix D (9.5):</em> Issue <code>STOP_DO_NOT_SIGN</code> on forum-only visa rumors, tourist-visa work, missing Prior Inventions carve-out, and untrusted take-home repos run on a personal laptop, while returning <code>GREEN_VERIFIED</code> for official government portals + VM isolation—passing a 5,000-audit stress test and <code>OK 10/10</code> assertions.</li>
    </ul>
  </li>
  <li><strong>Task 3 — Customize Your 1-Page English Offer Audit &amp; Negotiation Decision Sheet:</strong> Adapt the 3-email pack (deadline extension, polite data-backed negotiation, polite decline) and 1-page handover checklist in Part 3 for your own target track.</li>
  <li><strong>Task 4 — Prepare "What If…?" &amp; Adversary Defenses:</strong> Rehearse calm, honest responses for a 36-hour exploding offer, a sudden stock drop before Day 1, a recruiter asking for a fake-sounding visa shortcut, or a suspicious recruiter repository.</li>
  <li><strong>Task 5 — Package &amp; Verify Course Project Milestone 9:</strong> Build your complete Milestone 9 JSON pack (<code>milestone9-pack.json</code>, copying the JSON structure from <code>validSample</code> inside the validator) and spreadsheet/markdown folder for your registered Track (A–E) and verify <code>PASS: 7/7 checks passed</code> with <code>node chay/pvbt-9-6-lab/05-milestone9-validator.mjs milestone9-pack.json</code>.</li>
</ol>

<h3>3. Starter code — run both buggy files first to witness every mirage</h3>
<p>Before fixing a single line, run both starter scripts locally. Notice how every naive formula flashes green—inflating <code>SG-RELOC-B</code> to <code>$187,400</code>, pretending a fake-offer bluff beats honest negotiation (<code>+$5,600 &gt; +$5,000</code>), promising a <code>42-day</code> Singapore start date, and approving a handover doc containing a leaked key.</p>
<pre><code class="language-python"># chay/pvbt-9-6-lab/01-starter-offer-math.py (INTENTIONALLY BUGGY)
import numpy as np

def buggy_headline_y1_tc(offer):
    # BUG 1 (9.1 + 9.2): Adds full 4-year RSU grant into Year 1 and ignores
    # living cost, taxes, Year-2 cash drop, and contractor unpaid leave/overhead!
    return round(float(
        offer["base"] + offer["base"] * offer["bonus_pct"]
        + offer["signon_y1"] + offer["reloc_lump"] + offer["rsu_4yr"]
    ), 2)

def buggy_contractor_annual(gross_rate):
    # BUG 2 (9.5): Treats contractor headline rate as equivalent to EOR salary!
    return round(float(gross_rate), 2)

def buggy_negotiation_score(gain_if_yes, p_gain):
    # BUG 3 (9.3): Ignores probability and loss of an offer rescind when bluffing!
    return round(float(gain_if_yes * p_gain), 2)

def buggy_start_date_days(bg_mean, visa_mean, notice_days):
    # BUG 4 (9.4): Runs notice in parallel before clearance using averages with zero buffer!
    return int(max(bg_mean + visa_mean, notice_days))</code></pre>
<p>Run <code>.venv/bin/python chay/pvbt-9-6-lab/01-starter-offer-math.py</code> (real output measured on the authoring machine, macOS arm64, Python 3.14.6, NumPy 2.5.2):</p>
<div class="out">=== STARTER OFFER &amp; RELOCATION MATH AUDIT (BUGGY) — Chapter 9 (9.1–9.5) ===
Bug 1 (Headline Mirage): SG-RELOC-B=$187,400 vs EU-CONTRACT-C=$72,000 vs VN-PROD-A=$52,800 (WRONG: counts 4-yr RSU in Y1, ignores Y2 drop, cost of living, and RSU cliff!)
Bug 2 (Contractor Parity): EU-CONTRACT-C=$72,000 (WRONG: ignores 24 unpaid days, $2,400 gear/insurance, and 2.0% FX fee!)
Bug 3 (Bluff EV Mirage): bluff_fake_offer_EV=+$5,600 &gt; polite_real_offer_EV=+$5,000 (WRONG: ignores 30% rescind loss when caught bluffing!)
Bug 4 (Parallel Start Date): SG-RELOC-B promised=42 days (WRONG: runs notice before clearance and ignores P90 tail delay!)</div>

<p>Now inspect and run the buggy Node.js compliance starter <code>02-starter-offer-compliance-auditor.mjs</code> exposing Bugs A–D:</p>
<pre><code class="language-javascript">// chay/pvbt-9-6-lab/02-starter-offer-compliance-auditor.mjs (INTENTIONALLY BUGGY)
// BUG A (9.1 + 9.2): Only checks if headline 4-year number &gt;= $150k!
function buggyAuditOfferClauses(offer) {
  const headline = offer.base + offer.signonY1 + offer.relocLump + offer.rsu4Yr;
  return { headline, status: headline &gt;= 150000 ? 'GREAT_OFFER' : 'LOW_OFFER' };
}

// BUG B (9.3): Approves any email saying "thank you" + a dollar sign (misses bluff &amp; ultimatum!)
function buggyAuditNegotiationEmail(email) {
  const polite = /&#92;bthank you&#92;b/i.test(email);
  const asksMore = /&#92;$&#92;d+/i.test(email);
  return { polite, asksMore, status: polite &amp;&amp; asksMore ? 'READY_TO_SEND' : 'REVISE' };
}

// BUG C (9.4): Approves exit once resignation + handover exist (misses missing BG/EP clearance &amp; secret leak!)
// BUG D (9.5): Approves international setup if any link exists (misses forum rumors, tourist-visa work &amp; laptop malware risk!)</code></pre>
<p>Run <code>node chay/pvbt-9-6-lab/02-starter-offer-compliance-auditor.mjs</code> (real output on macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER OFFER &amp; POST-SIGN COMPLIANCE AUDITOR (BUGGY) — Chapter 9 (9.1–9.5) ===
Bug A (Offer/RSU): headline=$179000 status=GREAT_OFFER (WRONG: hides 10% Y1 RSU, full-gross clawback, and 10% tax withholding gap!)
Bug B (Neg Email): polite=true asksMore=true status=READY_TO_SEND (WRONG: approves fabricated offer bluff + 24h ultimatum!)
Bug C (Post-Sign): resigned=true handover=true status=CLEAN_EXIT (WRONG: resigned before BG/EP clearance + leaked key in handover!)
Bug D (Intl/Visa): hasAdvice=true status=READY_TO_SIGN (WRONG: approves forum rumor, tourist-visa work, no IP carve-out, and risky repo on personal machine!)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The "Headline Total Comp + Parallel Resignation" double blow.</strong> New grads often compare offers by summing four years of unvested RSUs onto Year-1 cash, then submit their resignation notice the same afternoon they sign an overseas offer so they can "start faster." If the equity is back-loaded (<code>10%</code> in Year 1), stock drops 40%, or the work pass takes 50 days instead of 26, you end up unemployed between jobs—or locked into a lower Year-2 cash flow than you expected while owing a full-gross relocation clawback if you leave early.</p></div>

<h3>4. Three-tier hints (attempt first; unlock one tier at a time)</h3>
<p>Try fixing both starter files yourself first. Read only one tier at a time when you hit a wall:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Direction (what question to ask first)</div><div class="lz-nsub">In Part 1, ask: (a) how much cash actually hits your bank account in Year 1 vs Year 2 after living costs and taxes? (b) how many working days does a contractor actually get paid when taking 24 days off, and what overhead comes straight out of pocket? (c) what happens to Expected Value when a 30% chance of losing the entire <code>$45,000</code> offer upgrade enters the equation? (d) why must resignation notice start <em>after</em> written background and work-pass approval? In Part 2, ask what exact strings expose a bluff, an ultimatum, a leaked secret, or an unofficial visa URL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact formulas &amp; compliance rules</div><div class="lz-nsub"><strong>Contractor Pre-Tax (9.5):</strong> <code>V_eff = G · ((260 − D_off)/260) · (1 − f_fx) − C_ovh</code>. <strong>UTC Overlap (9.5):</strong> convert both schedules to UTC then take <code>max(0, min(end_A, end_B) − max(start_A, start_B))</code>. <strong>Negotiation EV (9.3):</strong> <code>E[Δ] = p_gain · Gain − p_rescind · Loss</code>. <strong>Safe Start Date (9.4):</strong> <code>T_safe = T_bg + T_ep + T_notice + T_buf</code> using triangular distributions and P90 percentile. <strong>Compliance Gates:</strong> flag <code>y2CashDropPct ≤ -10%</code>, <code>vestPct[0] ≤ 0.15</code>, <code>!relocGrossUp &amp;&amp; FULL_GROSS</code>, <code>marginalTaxPct − rsuWithholdPct ≥ 0.05</code>, bluff/ultimatum regexes, secret-leak regexes, and an allowlist of official government domains.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Implementation blueprint</div><div class="lz-nsub">In <code>03-solution-offer-math.py</code>, stack annual refreshers in Year <code>y ≥ 2</code> as <code>(y − 1) × (refresher / 4)</code>, draw <code>4,000</code> log-normal multipliers <code>np.exp((0.05 − 0.5 · 0.35²) + 0.35 · z)</code> with <code>np.random.default_rng(42)</code>, and draw triangular delays <code>(10, 16, 28)</code> + <code>(14, 26, 52)</code> + <code>37</code> fixed days. In <code>04-solution-offer-compliance-auditor.mjs</code>, match official domains against <code>OFFICIAL_GOV_DOMAINS</code>, scan handover text with <code>SECRET_LEAK_RE</code>, and assert all 10 unit checks plus a 5,000-iteration stress loop.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Grade your work strictly on reproducible script outputs and auditable checklists—never on gut feeling:</p>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Evidence required for full marks</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. 4-Year TC, RSU &amp; Clawback Math (<code>03</code>)</strong></td><td>2.0</td><td>Hand math matches NumPy: <code>VN-PROD-A</code> <code>$116,736</code>, <code>SG-RELOC-B</code> <code>$285,968</code> flat / <code>$252,176</code> at <code>-40%</code> stock, Year-2 cash drop <code>-19.93%</code>, RSU withholding gap <code>$720</code>, and early-exit reloc pocket loss <code>-$1,800</code>.</td></tr>
    <tr><td><strong>2. Contractor Reality &amp; UTC Overlap (<code>03</code>)</strong></td><td>2.0</td><td><code>EU-CONTRACT-C</code> drops <code>-14.38%</code> to <code>$61,646.77</code> (breakeven <code>$83,638.88</code>, 4-yr net savings <code>$161,599</code>); UTC overlap returns <code>SG=8.0h</code>, <code>Berlin Winter=3.0h</code>, <code>Berlin Summer=4.0h</code>.</td></tr>
    <tr><td><strong>3. Negotiation EV &amp; P90 Timeline Sim (<code>03</code>)</strong></td><td>2.0</td><td>Polite Real EV (<code>+$4,550</code>) beats Bluff Fake EV (<code>-$7,900</code>) across exact math &amp; 4,000 runs (<code>41</code> vs <code>1,165</code> rescinds); safe start-date P90 = <code>97.5d</code> (<code>100.0%</code> miss <code>≤ 60d</code>); ASCII chart printed and <code>OK 10/10</code> passed.</td></tr>
    <tr><td><strong>4. Offer, Email, Exit &amp; Intl Auditor (<code>04</code>)</strong></td><td>2.0</td><td>Catches all 4 clause traps, blocks bluff/ultimatum (<code>0/100</code>), blocks premature resignation &amp; leaked handover key, stops unofficial visa/malware setups, passes clean counterparts, and clears 5,000-audit stress test + <code>OK 10/10</code>.</td></tr>
    <tr><td><strong>5. Course Project Milestone 9 Kit (<code>05</code>)</strong></td><td>2.0</td><td>Personal Milestone 9 pack covers your registered Track (A–E) with hypothetical labels, 3 linted English emails, vault + reference + handover checklists, official gov portals, and prints <code>PASS: 7/7 checks passed</code>.</td></tr>
  </tbody>
</table>

<h3>6. What if…? &amp; The adversary angle (real incidents + concrete defenses)</h3>
<ul>
  <li><strong>What if a startup gives you a 36-hour "exploding offer" and pressures you to sign before Company B finishes its final round?</strong> Never panic-sign and never invent a fake competing offer. Send a polite 4-sentence English email thanking them, explaining that you are finishing one final loop and want to make a thoughtful long-term commitment, and asking for 5 business days. At the same time, inform Company B's recruiter of your real written deadline so they can accelerate scheduling. If a firm refuses even 48–72 hours of breathing room without a clear cohort start date, treat that pressure itself as a cultural data point.</li>
  <li><strong>What if you accepted an equity-heavy offer and the company's public stock falls 35% before your Day 1?</strong> First check your written grant conversion rule (Lessons <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">9.2</a>): many public companies convert your dollar grant into share count using a trailing average around your start date rather than the date you signed—meaning a lower price before Day 1 can actually yield <em>more</em> shares. If share count was fixed at signing, you can politely ask the recruiter whether the compensation team reviews grants on steep market drops, while keeping your decision anchored on base cash and long-term career learning.</li>
  <li><strong>What if your current company counters with a 25% raise the moment you hand in your resignation?</strong> Stay calm and remember why you interviewed in the first place (scope, mentorship, engineering culture, regional/global ladder). Counter-offers rarely change the underlying reason you looked around and can leave lingering doubt about your loyalty. Thank your manager warmly, stick to your clean decision, and execute your 4-gate handover runbook so you leave allies who will happily serve as future references.</li>
</ul>

<div class="callout danger"><p><strong>🕵️ The Adversary Angle — Fake remote take-home repos, visa-guarantee brokers, and personal-machine contamination (real incidents + concrete defenses):</strong></p>
<ul>
  <li><strong>Supply-chain malware hidden in "remote coding tests" (real precedent: Ultralytics PyPI supply-chain attack, Dec 2024 — <code>blog.pypi.org</code>, published 11/12/2024):</strong> In December 2024, attackers compromised a GitHub Actions workflow and PyPI token on the widely used <code>ultralytics</code> package (versions <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>), proving how fast a single <code>npm install</code> or <code>pip install</code> can execute malicious code on a developer's laptop. Threat actors targeting international remote job seekers use the exact same mechanism: fake recruiters on LinkedIn or Telegram send a private GitHub repo with a rigged <code>postinstall</code> script or malicious dependency that steals SSH keys, browser cookies, <code>.env</code> secrets, and crypto wallets. <em>Concrete defense:</em> verify the recruiter's official company domain, inspect <code>package.json</code> / <code>pyproject.toml</code> before installing anything, and run every unknown take-home repo inside a disposable VM, GitHub Codespace, or isolated container—<strong>never</strong> on your personal laptop that holds live credentials.</li>
  <li><strong>Sample operational precedent from <code>notes.example</code> (<code>02/05/2026</code>):</strong> Even without an attacker, running local dev/test scripts on a personal machine that held live Cloudflare R2 production keys polluted the production bucket with 64 test files and fired real report emails that bounced against fake addresses—requiring a strict local storage/email sandbox. When you work remotely across borders, mixing your personal machine (holding <code>notes.example</code> / <code>TaskHub</code> keys) with an employer's codebase risks both accidental data leaks and messy IP ownership disputes. Always request a separate work laptop or strictly isolated OS profile + declared <em>Prior Inventions</em> annex before signing.</li>
  <li><strong>"Guaranteed visa / fast-track EP" brokers and advance-fee scams:</strong> No legitimate regional or Big-Tech employer asks candidates to wire money to a third-party agent for Employment Pass processing, background checks, or laptop shipping—and working on a tourist visa "while waiting for paperwork" violates immigration law and can trigger multi-year entry bans. Always verify sponsorship steps directly on official government portals (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>) and through the employer's official immigration counsel.</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on unverified forum salaries or "friend's cousin's visa story" instead of primary contracts and government portals.</strong> Immigration thresholds, point systems, tax treaties, and company refresher policies change every year. Copying a 2023 forum post—or trusting a crowdsourced <code>levels.fyi</code> entry as a guaranteed band—leads to miscalculated offers and broken relocation timelines. Treat crowdsourced numbers only as rough directional context, never as official policy.</p></div>

<h3>How companies actually do this</h3>
<p>At Big Tech and mature regional product firms (as described on official hiring pages from Amazon, Google, and Microsoft), compensation is not invented on the spot by your hiring manager:</p>
<ul>
  <li><strong>Standardized bands &amp; separate compensation committees:</strong> Your interview loop produces a recommended level (see <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Lesson 1.8</a>). A dedicated compensation team assembles Base, Bonus, Sign-on, and RSU within that level's band. Your recruiter is your advocate to that committee—not your enemy—and needs concrete, honest evidence (a real competing written offer, forfeited unvested bonus/equity, or a verified relocation gap) to request an exception.</li>
  <li><strong>Conditional offers &amp; independent third-party verification:</strong> Signed offers are explicitly contingent on background checks, education/employment verification, and—for cross-border hires—government work-pass approval handled by an external immigration law firm. That is why experienced candidates treat signing as "Step 1 of cutover" and wait for written clearance before resigning.</li>
  <li><strong>Operational discipline mirrors engineering reliability:</strong> On <code>notes.example</code>, sample incidents—such as deploying with the wrong Alpine/musl Dockerfile on <code>10/03/2026</code> (causing 7 minutes of 502 errors) or pushing moving <code>HEAD</code> on <code>15/04/2026</code> (leaking 19 undeployed commits)—taught Minh to pin exact commit SHAs and run post-deploy smoke checks. Treat your career cutover the exact same way: pin every written offer clause, verify every background date against official documents, and run a 4-gate handover checklist before your last day.</li>
</ul>

<h3>What interviewers will ask</h3>
<p>Recruiters, hiring managers, and senior engineers frequently ask compensation, timeline, and transition questions across career levels:</p>
<ol>
  <li><strong>Intern / OJT — "What are your compensation expectations, and what matters most to you in choosing an internship?"</strong>
    <br /><em>Short sample answer:</em> "For my internship, my top priorities are working on real production systems, getting rigorous code reviews, and growing toward full-time readiness—similar to how I operate my own web platform and team projects. Could you share the standard intern allowance band for this role?"
    <br /><em>Follow-up "why" question:</em> "If you received two offers—one with higher allowance on maintenance tasks and one with slightly lower allowance on core backend/DevOps work—how would you decide?"
    <br /><em>Common mistake:</em> blurting out a random high figure copied from an international forum, or saying "whatever you pay is fine" without showing clear learning criteria.</li>
  <li><strong>New Grad / Fresher — "Are you interviewing anywhere else or holding any other offers right now?"</strong>
    <br /><em>Short sample answer:</em> "Yes, I am currently in final stages with one other company, and I expect an update next week. Your team is one of my top choices because of the engineering scope, so I will keep you updated transparently if any real deadline comes up."
    <br /><em>Follow-up "why" question:</em> "If we extend an offer this Friday, how much time would you need to make a decision?"
    <br /><em>Common mistake:</em> exaggerating an early recruiter screen as a "final offer", or promising to sign within 24 hours when you still have another final loop scheduled.</li>
  <li><strong>Mid-level / 1–2 years (Regional / Relocation) — "You asked for a higher sign-on or relocation adjustment—can you walk me through how you arrived at that?"</strong>
    <br /><em>Short sample answer:</em> "Thank you for considering it. Looking across all four years, the Year-1 relocation lump sum is not grossed up for taxes and carries an 18-month full-gross clawback, while the RSU schedule vests 10% in Year 1. I also hold another written offer with higher Year-1–2 cash. A relocation tax gross-up or a Year-2 sign-on bridge would make the transition straightforward so I can commit right away."
    <br /><em>Follow-up "why" question:</em> "If we can only move one lever—either base slightly or sign-on—which matters more to you and why?"
    <br /><em>Common mistake:</em> saying "I just feel I deserve more" without showing 4-year cash-flow math, or fabricating a competing number you cannot back up.</li>
  <li><strong>Senior / 3+ years (Cross-border / Remote) — "How do you manage existing personal open-source or side projects like <code>notes.example</code>, and how soon can you realistically start?"</strong>
    <br /><em>Short sample answer:</em> "First, I will list my pre-existing personal projects—like <code>notes.example</code> and <code>TaskHub</code>—on the standard Prior Inventions annex, work on them strictly outside company hours on my personal machine, and keep zero overlap with company IP or devices. Second, for my start date, I want to resign only after written background and work-pass clearance, then complete my full contractual notice and a clean runbook handover—so targeting around 95–100 days gives both teams a reliable Day 1 without last-minute delays."
    <br /><em>Follow-up "why" question:</em> "What would your handover checklist include in your final two weeks?"
    <br /><em>Common mistake:</em> hiding active side projects until after signing (creating IP conflicts), or optimistically promising a 30-day start date for an international work-pass move.</li>
</ol>

<h3>🛠 Course Project Milestone 9 — Hypothetical Offer Comparison, Negotiation Kit &amp; International Checklist</h3>
<p>In <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Lesson 0.8</a>, you registered your target Track (A, B, C, D, or E) for <strong>Your Big-Tech Application Kit</strong>, and in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-4-lab">Milestone 8</a> you verified your English interview audio kit. <strong>Milestone 9</strong> builds the financial, negotiation, post-sign, and cross-border readiness layer of your kit—preparing you for <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chapter 10 (The Multi-Year Ladder)</a> and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Chapter 12 (Full Application Kit)</a>.</p>

<table>
  <thead>
    <tr><th>Registered Track (from Lesson 0.8)</th><th>Hypothetical Offer Pair to Model (100% Hypothetical)</th><th>Key Milestone 9 Focus</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>VN Product Local Entity vs Singapore Regional SDE (with back-loaded RSU &amp; EP)</td><td>4-year net savings, RSU cliff math, polite English competing-offer email, <code>LabFlow</code>/<code>notes.example</code> separated from paid employers</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>VN Cloud/Ops Role vs Regional SRE Relocation (with on-call/reloc clawback)</td><td>P90 start-date buffer, secret-free 4-gate handover runbook (no leaked tokens/IPs), Prior Inventions for personal infra</td></tr>
    <tr><td><strong>Track C — Product AI / ML Engineer</strong></td><td>VN Product AI Role vs Regional AI/ML Offer (RSU-heavy) vs EU Contractor</td><td>RSU volatility P10–P90, contractor overhead &amp; UTC overlap, Prior Inventions carve-out for <code>notes.example</code> LLM gateway &amp; <code>TaskHub</code></td></tr>
    <tr><td><strong>Track D — International Remote / Relocation</strong></td><td>All 3 models: VN Local vs SG/JP/DE Relocation vs Foreign Contractor/EOR</td><td>Official government portals (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>), EOR vs Contractor breakeven, VM sandbox policy</td></tr>
    <tr><td><strong>Track E — Custom (Self-Chosen)</strong></td><td>At least 2 hypothetical offers matching your exact target geography &amp; level</td><td>All 7 Milestone 9 gates verified cleanly with zero fabricated real company pay claims</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gates 1–2</span><span class="lz-t">Hypothetical 4-Yr Audit</span><span class="lz-d">Valid Track (A–E), ≥2 offers explicitly marked <code>isHypothetical=true</code> across all 4 TC buckets, plus purchasing-power savings, RSU cliff/volatility, withholding gap, and official tax note.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Honest English Email Kit</span><span class="lz-d">Deadline extension, polite data-backed negotiation, and polite decline emails in English with <code>bluffFree=true</code>, <code>honestCompetingOnly=true</code>, and passing the linter.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 4–5</span><span class="lz-t">Vault, P90 &amp; Clean Exit</span><span class="lz-d">Career Document Vault ready, personal projects separated from paid jobs, ≥2 consented references, P90 start-date plan, resign-after-clearance rule, and secret-free handover.</span></div>
  <div class="lz-step"><span class="lz-k">Gates 6–7</span><span class="lz-t">Gov Portals, IP &amp; Safety</span><span class="lz-d">≥2 official government URLs (zero forum visa advice), UTC overlap, EOR vs Contractor math, Prior Inventions list, separate work device, and VM sandbox for test repos.</span></div>
</div>

<p>Run the automated 7-gate validator <code>chay/pvbt-9-6-lab/05-milestone9-validator.mjs</code> against your Milestone 9 JSON pack (copy the JSON structure from <code>validSample</code> inside the validator file, save it as <code>milestone9-pack.json</code>, and pass it as a CLI argument; running with no arguments executes the two built-in demo samples):</p>
<pre><code class="language-javascript">// chay/pvbt-9-6-lab/05-milestone9-validator.mjs (excerpt of the 7-gate checks + CLI runner)
import fs from 'node:fs';

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const OFFICIAL_PORTALS = ['mom.gov.sg', 'isa.go.jp', 'make-it-in-germany.com'];
const SECRET_LEAK_RE =
  /&#92;b(sk-(?:live|proj)-[a-z0-9_-]+|ghp_[a-z0-9]{10,}|password&#92;s*[:=]&#92;s*&#92;S+|api_key&#92;s*[:=]&#92;s*&#92;S+|10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/i;

export function validateMilestone9(pack) {
  const issues = [];
  let passedChecks = 0;
  // Gate 1: Valid Track (A-E) + &gt;=2 hypothetical 4-year offers explicitly labeled isHypothetical=true
  // Gate 2 (9.1+9.2): Purchasing-power savings, RSU cliff/volatility, withholding gap, official tax note
  // Gate 3 (9.3): DEADLINE_EXT + POLITE_NEGOTIATE + POLITE_DECLINE emails, bluffFree=true, linterPassed=true
  // Gate 4 (9.4): Career Document Vault + personal projects separated + &gt;=2 consented references
  // Gate 5 (9.4): P90 start-date plan + resignOnlyAfterWrittenClearance=true + secret-free handover
  // Gate 6 (9.5): &gt;=2 official gov portals + noForumVisaAdvice=true + timezone overlap + EOR vs Contractor
  // Gate 7 (9.5): &gt;=1 Prior Invention + separateWorkDevicePolicy=true + untrustedTestRepoIsolatedInVm=true
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}

// CLI: pass milestone9-pack.json to validate your own pack; omit arg to run brokenSample &amp; validSample
const inputPath = process.argv[2];
if (inputPath) {
  const pack = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const res = validateMilestone9(pack);
  // Prints PASS: 7/7 checks passed or FAIL with each missing gate (exitCode = 1)
}</code></pre>
<p>Real execution output of <code>node chay/pvbt-9-6-lab/05-milestone9-validator.mjs</code> (demo mode with no arguments, macOS arm64, Node.js v26.8.1; pass <code>milestone9-pack.json</code> to validate your personal file):</p>
<div class="out">BROKEN SAMPLE: FAIL: 8 issue(s) found (0/7 checks passed)
  - Gate 1: track must be one of A, B, C, D, E
  - Gate 1: need &gt;=2 hypothetical 4-year offers with isHypothetical=true and all 4 TC buckets
  - Gate 2: complete purchasing-power savings, RSU cliff/volatility, withholding gap, and official tax portal note
  - Gate 3: include DEADLINE_EXT, POLITE_NEGOTIATE, POLITE_DECLINE emails with bluffFree=true and linterPassed=true
  - Gate 4: verify Career Document Vault, separate personal projects (notes.example/LabFlow), and &gt;=2 consented references
  - Gate 5: plan P90 start date, enforce resignOnlyAfterWrittenClearance=true, and keep handover runbook free of secrets
  - Gate 6: cite &gt;=2 official government portals (mom.gov.sg / isa.go.jp / make-it-in-germany.com), timezone overlap, and EOR vs Contractor math
  - Gate 7: list &gt;=1 prior invention (e.g. notes.example, TaskHub), enforce separate work device, and isolate recruiter test repos in a VM/container
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 9 kit is verified and ready for Chapter 10.</div>

<div class="callout ok"><p><strong>🎯 Milestone 9 Done when:</strong></p>
<ul>
  <li>Your repository folder <code>milestone-9-offer-kit/</code> contains your hypothetical 4-year comparison table, 3 linted English emails, Career Document Vault checklist, secret-free 1-page handover template, Prior Inventions list, and official government portal notes.</li>
  <li>Running <code>node chay/pvbt-9-6-lab/05-milestone9-validator.mjs milestone9-pack.json</code> on your own <code>milestone9-pack.json</code> (copied and adapted from <code>validSample</code> in the validator) prints <code>PASS: 7/7 checks passed</code>.</li>
  <li>Zero fabricated real company pay claims, zero real private keys/IDs, and zero unofficial forum visa promises appear anywhere in your pack.</li>
</ul>
<p><strong>Submit:</strong> Commit/tag <code>milestone-9</code> in your interview-prep repo, save your validator output screenshot, and continue to <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-7-quiz">Lesson 9.7 (Chapter 9 Quiz)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chapter 10 (The Multi-Year Ladder)</a>, and <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Lesson 12.3 (90-Day Application Plan)</a>. You can also check role roadmaps on <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a>, or <a href="/roadmap/ai-engineer">AI Engineer</a>.</p></div>

<h3>✅ Reference solutions (attempt first, read after)</h3>
<p>Read and compare these reference solutions <em>only after</em> attempting both starter files yourself.</p>

<h4>Part 1 — Hand-Verified Math + Fixed Python/NumPy Offer, RSU, EV &amp; P90 Timeline Suite</h4>
<p>Before inspecting the code, verify all four Chapter 9 formulas by hand with small, transparent numbers (all 100% hypothetical):</p>
<ul>
  <li><strong>Formula A (9.1 + 9.2) — 4-Year Net Savings, Year-2 Cash Cliff, RSU Tax Gap &amp; Relocation Clawback:</strong>
    <br /><em>Everyday analogy:</em> Counting what stays in your jar each year after rent and tax—never counting next year's unharvested fruit as today's cash.
    <br /><em>Small hand calculation (<code>SG-RELOC-B</code>):</em>
    <br />— Year-1 guaranteed cash = <code>$84,000 + $8,400 + $14,000 + $9,000 = $115,400</code>; Year-2 guaranteed cash = <code>$84,000 + $8,400 = $92,400</code> ⇒ Year-2 cash drop = <code>(92,400 − 115,400) / 115,400 = -19.93%</code>.
    <br />— 4-year fixed cash = <code>$115,400 + 3 × $92,400 = $392,600</code>. Initial RSU = <code>$72,000</code> (10/20/35/35); stacked refreshers starting Year 2 = <code>$0 + $4,000 + $8,000 + $12,000 = $24,000</code> ⇒ total equity at flat stock = <code>$96,000</code>. Total 4-yr gross = <code>$488,600</code>; after hypothetical <code>12%</code> tax (<code>× 0.88</code>) = <code>$429,968</code>; minus 4 years living (<code>4 × $36,000 = $144,000</code>) = <strong><code>$285,968</code></strong>. If stock drops <code>-40%</code>, equity becomes <code>$57,600</code> ⇒ 4-yr net savings drops to <strong><code>$252,176</code></strong>.
    <br />— RSU Year-1 under-withholding gap (if <code>22%</code> withheld vs <code>32%</code> marginal tax on <code>$7,200</code> Y1 vest): <code>$7,200 × (0.32 − 0.22) = $720</code> owed at tax filing. On the relocation clawback test case, the un-grossed-up <code>$9,000</code> lump sum taxed/withheld at the hypothetical <code>20%</code> lump-sum rate (separate from the <code>12%</code> 4-year average effective tax above) nets <code>$7,200</code> in your bank; leaving before Month 18 under full-gross clawback forces you to repay <code>$9,000</code> ⇒ <strong><code>-$1,800</code></strong> out-of-pocket loss!
    <br /><em>Standard notation:</em> <code>S_4yr = Σ<sub>y=1..4</sub> [ (Cash<sub>y</sub> + Equity<sub>y</sub> · m<sub>stock</sub>) · (1 − τ) − C<sub>live</sub> ]</code>.</li>
  <li><strong>Formula B (9.5) — Contractor Effective Pre-Tax Value &amp; UTC Timezone Overlap:</strong>
    <br /><em>Everyday analogy:</em> A freelance driver's daily fare looks higher than a salaried driver's pay until you subtract unpaid sick/vacation days, fuel, insurance, and bank transfer fees.
    <br /><em>Small hand calculation (<code>EU-CONTRACT-C</code>):</em>
    <br />— Paid workday ratio = <code>(260 − 24) / 260 = 236 / 260 ≈ 0.9077</code>. Billable gross = <code>$72,000 × (236 / 260) = $65,353.85</code>. Minus <code>2.0%</code> FX fee (<code>$1,307.08</code>) and <code>$2,400</code> gear/insurance = <strong><code>$61,646.77</code></strong> (<code>-14.38%</code> below headline!). To match <code>$72,000</code> before tax, you would need <code>($72,000 + $2,400) / (0.907692 × 0.98) = $83,638.88</code>.
    <br />— Overlap with Berlin Winter (<code>UTC+1</code>, 09:00–18:00 = <code>08:00–17:00 UTC</code>) from Vietnam (<code>UTC+7</code>, 09:00–18:00 = <code>02:00–11:00 UTC</code>): <code>min(11, 17) − max(2, 8) = 11 − 8 = 3.0 hours</code> (and <code>4.0 hours</code> in Berlin Summer <code>UTC+2</code>).
    <br /><em>Standard notation:</em> <code>V<sub>eff</sub> = G · ((D<sub>tot</sub> − D<sub>off</sub>) / D<sub>tot</sub>) · (1 − f<sub>fx</sub>) − C<sub>ovh</sub></code>; <code>O<sub>sync</sub> = max(0, min(u<sub>1,A</sub>, u<sub>1,B</sub>) − max(u<sub>0,A</sub>, u<sub>0,B</sub>))</code>.</li>
  <li><strong>Formula C (9.3) — Negotiation Expected Value (Polite Real Offer vs Fabricated Bluff):</strong>
    <br /><em>Everyday analogy:</em> Betting on a coin toss where heads wins <code>$10</code> and tails loses <code>$1</code> vs a rigged toss where heads wins <code>$16</code> but tails empties your wallet.
    <br /><em>Small hand calculation (offer upgrade value at stake <code>L = $45,000</code>):</em>
    <br />— Polite Real-Offer request (<code>50%</code> chance of <code>+$10,000</code>, <code>1%</code> rescind risk): <code>E[Δ] = 0.50 × 10,000 − 0.01 × 45,000 = 5,000 − 450 = +$4,550</code>.
    <br />— Bluffing a Fake Offer (<code>35%</code> chance of <code>+$16,000</code>, <code>30%</code> caught/rescind risk): <code>E[Δ] = 0.35 × 16,000 − 0.30 × 45,000 = 5,600 − 13,500 = -$7,900</code>!
    <br /><em>Standard notation:</em> <code>E[Δ] = p<sub>gain</sub> · Gain − p<sub>rescind</sub> · Loss</code>.</li>
  <li><strong>Formula D (9.4) — Safe Sequential Start-Date Timeline (P90 Buffer):</strong>
    <br /><em>Everyday analogy:</em> Planning an international flight connection using the 90th-percentile customs queue instead of the fastest Tuesday afternoon.
    <br /><em>Small hand calculation:</em> Mode sum <code>16 (BG) + 26 (EP) + 30 (Notice) + 7 (Buffer) = 79 days</code>; because background and visa tails skew right (up to <code>28d</code> and <code>52d</code>), 4,000 NumPy runs put P50 at <code>85.0d</code> and P90 at <strong><code>97.5d</code></strong> (missing <code>≤ 60d</code> in <code>100.0%</code> of runs).
    <br /><em>Standard notation:</em> <code>T<sub>safe</sub> = T<sub>bg</sub> + T<sub>ep</sub> + T<sub>notice</sub> + T<sub>buf</sub></code>.</li>
</ul>

<pre><code class="language-python"># chay/pvbt-9-6-lab/03-solution-offer-math.py (core repaired functions)
import numpy as np

def compute_contractor_effective_pretax(
    headline_annual, total_workdays=260, unpaid_days=24, gear_insurance=2400.0, fx_fee_pct=0.02
):
    paid_ratio = (total_workdays - unpaid_days) / float(total_workdays)
    billable_gross = headline_annual * paid_ratio
    fx_fee = billable_gross * fx_fee_pct
    effective_pretax = billable_gross - fx_fee - gear_insurance
    breakeven_headline = (headline_annual + gear_insurance) / (paid_ratio * (1.0 - fx_fee_pct))
    return {
        "paid_ratio": round(paid_ratio, 4),
        "effective_pretax": round(effective_pretax, 2),
        "pct_drop": round((effective_pretax - headline_annual) / headline_annual * 100.0, 2),
        "breakeven_headline": round(breakeven_headline, 2),
    }

def compute_timezone_overlap_hours(
    vn_start=9.0, vn_end=18.0, vn_utc=7.0, target_start=9.0, target_end=18.0, target_utc=8.0
):
    vn_u0, vn_u1 = vn_start - vn_utc, vn_end - vn_utc
    tg_u0, tg_u1 = target_start - target_utc, target_end - target_utc
    return round(float(max(0.0, min(vn_u1, tg_u1) - max(vn_u0, tg_u0))), 2)

def compute_negotiation_ev(p_gain, gain_amt, p_rescind, rescind_loss):
    return round(float(p_gain * gain_amt - p_rescind * rescind_loss), 2)

# Monte Carlo (seed=42, N=4,000): log-normal stock multiplier (mu=0.05, sigma=0.35)
# + triangular BG(10,16,28) + triangular EP(14,26,52) + notice(30) + buffer(7)
# Full runnable file: chay/pvbt-9-6-lab/03-solution-offer-math.py</code></pre>
<p>Real execution output of <code>.venv/bin/python chay/pvbt-9-6-lab/03-solution-offer-math.py</code> (single run on macOS arm64, Python 3.14.6, NumPy 2.5.2 — your machine's runtime will differ):</p>
<div class="out">=== SOLUTION OFFER, RSU, EV &amp; TIMELINE MATH (HYPOTHETICAL NUMBERS) ===
9.1/9.2 VN-PROD-A 4-yr net savings:      $116,736.00 (Y1=$29,184/yr, stable 0.0% cash drop)
9.1/9.2 SG-RELOC-B 4-yr net savings:     $285,968.00 (Y1 cash=$115,400 -&gt; Y2 cash=$92,400, drop=-19.93%)
9.2     SG-RELOC-B Bear (-40% stock):    $252,176.00 (RSU+refresher Y1=$7,200, Y4=$37,200 at flat)
9.1/9.2 Tax/Clawback Traps:              RSU Y1 withhold gap=$720 | Reloc early-exit pocket loss=-$1,800
9.5     EU-CONTRACT-C Effective PreTax:  $61,646.77 (-14.38% vs $72k) | Breakeven headline=$83,638.88 | 4-yr net savings=$161,599.00
9.5     Timezone Overlap (VN UTC+7):     SG=8.0h | Berlin Winter=3.0h | Berlin Summer=4.0h
9.3     Negotiation EV (Exact vs Sim):   Polite Real=+$4,550 (sim +$4,459, rescinds=41/4000) | Bluff Fake=-$7,900 (sim -$7,494, rescinds=1165/4000)
9.4     SG Start-Date Safe Timeline:     P50=85.0d | P90=97.5d | Miss &lt;=60d=100.0% | Fit &lt;=100d=93.8%
--- 4-Year Net Savings Comparison (ASCII Chart, Hypothetical USD, N=4,000 seed=42) ---
  VN-PROD-A (Fixed)      | ##########                   | $116,736
  EU-CONTRACT-C (Adj)    | ##############               | $161,599
  SG-RELOC-B (P10 Bear)  | ######################       | $254,106
  SG-RELOC-B (P50 Med)   | ########################     | $284,998
  SG-RELOC-B (P90 Bull)  | ############################ | $330,864
SG-RELOC-B beats EU-CONTRACT-C in 100.0% of 4,000 runs.
Unit tests: OK 10/10 assertions passed in 18.70 ms (macOS arm64, Python 3.14.6, NumPy 2.5.2)</div>

<p>Optional chart snippet for your own laptop with <code>matplotlib</code> (this snippet is not executed here because the authoring machine does not have <code>matplotlib</code> installed; on your machine run <code>uv add matplotlib</code> or <code>pip install matplotlib</code> and plot the exact P10/P50/P90 numbers verified in the NumPy output above):</p>
<pre><code class="language-python"># Optional local chart (run on your machine after: uv add matplotlib)
import matplotlib.pyplot as plt

labels = ["VN-PROD-A", "EU-CONTRACT-C", "SG P10 Bear", "SG P50 Med", "SG P90 Bull"]
values = [116736, 161599, 254106, 284998, 330864]  # Hypothetical USD from NumPy demo
plt.figure(figsize=(8, 4))
plt.barh(labels, values)
plt.xlabel("Hypothetical 4-Year Net Savings (USD)")
plt.title("Chapter 9 Lab — Risk-Adjusted 4-Year Net Savings Comparison")
plt.tight_layout()
plt.savefig("milestone9-offer-comparison.png", dpi=150)</code></pre>

<h4>Part 2 — Fixed Node.js Offer, Email, Post-Sign &amp; International Compliance Auditor</h4>
<pre><code class="language-javascript">// chay/pvbt-9-6-lab/04-solution-offer-compliance-auditor.mjs (core repaired rules)
const OFFICIAL_GOV_DOMAINS = [
  'mom.gov.sg', 'isa.go.jp', 'make-it-in-germany.com', 'uscis.gov',
  'iras.gov.sg', 'irs.gov', 'gdt.gov.vn', 'nta.go.jp',
];
const SECRET_LEAK_RE =
  /&#92;b(sk-(?:live|proj)-[a-z0-9_-]+|ghp_[a-z0-9]{10,}|password&#92;s*[:=]&#92;s*&#92;S+|api_key&#92;s*[:=]&#92;s*&#92;S+|10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/i;

// Fix A: flags Y2_CASH_DROP(&lt;=-10%), BACK_LOADED_RSU_Y1(&lt;=15%), FULL_GROSS_RELOC_CLAWBACK_NO_GROSSUP, RSU_UNDERWITHHOLDING_GAP(&gt;=5%)
// Fix B: blocks CRITICAL_COMPETING_OFFER_BLUFF &amp; HOSTILE_ULTIMATUM; rewards warm opening + concrete ask
// Fix C: blocks CRITICAL_RESIGNED_BEFORE_WRITTEN_CLEARANCE, PERSONAL_PROJECT_MISCLASSIFIED_AS_EMPLOYER, CRITICAL_SECRET_LEAK_IN_HANDOVER
// Fix D: stops NO_OFFICIAL_GOVERNMENT_SOURCE, CRITICAL_ILLEGAL_TOURIST_VISA_WORK, MISSING_PRIOR_INVENTIONS_CARVEOUT, CRITICAL_UNTRUSTED_REPO_ON_PERSONAL_MACHINE
// Full runnable file: chay/pvbt-9-6-lab/04-solution-offer-compliance-auditor.mjs</code></pre>
<p>Real execution output of <code>node chay/pvbt-9-6-lab/04-solution-offer-compliance-auditor.mjs</code> (single run on macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== SOLUTION OFFER &amp; POST-SIGN COMPLIANCE AUDITOR — Chapter 9 (9.1–9.5) ===
Fix A1 (SG-RELOC-B):   status=CLARIFY_AND_NEGOTIATE | flags=Y2_CASH_DROP(-19.9%), BACK_LOADED_RSU_Y1(10%), FULL_GROSS_RELOC_CLAWBACK_NO_GROSSUP, RSU_UNDERWITHHOLDING_GAP(10%)
Fix A2 (Clean Offer):  status=STANDARD_CLEAN | flags=0
Fix B1 (Bluff Email):  score=0/100 status=BLOCKED_BLUFF_AND_ULTIMATUM | flags=VAGUE_REQUEST, CRITICAL_COMPETING_OFFER_BLUFF, HOSTILE_ULTIMATUM
Fix B2 (Polite Email): score=100/100 status=READY_TO_SEND | flags=0
Fix C1 (Risky Exit):   status=BLOCKED_POST_SIGN_RISK | flags=5 (CRITICAL_RESIGNED_BEFORE_WRITTEN_CLEARANCE, PERSONAL_PROJECT_MISCLASSIFIED_AS_EMPLOYER, UNCONSENTED_REFERENCES)
Fix C2 (Clean Exit):   status=READY_FOR_CLEAN_EXIT | flags=0
Fix D1 (Risky Intl):   status=STOP_DO_NOT_SIGN | officialHits=0 | flags=NO_OFFICIAL_GOVERNMENT_SOURCE, CRITICAL_ILLEGAL_TOURIST_VISA_WORK, MISSING_PRIOR_INVENTIONS_CARVEOUT, CRITICAL_UNTRUSTED_REPO_ON_PERSONAL_MACHINE, MISSING_DEVICE_SEPARATION
Fix D2 (Clean Intl):   status=GREEN_VERIFIED | officialHits=2 | flags=0
Stress test: 5,000 full offer/email/exit/intl audits completed (blocked=5000/5000) in 6.51 ms (macOS arm64, Node v26.8.1)
Unit tests: OK 10/10 assertions passed</div>

<h4>Part 3 — 1-Page English Offer Negotiation Pack &amp; Clean-Exit Handover Sheet</h4>
<p>Keep this ready-to-adapt plain-text kit in your Milestone 9 folder so you never have to improvise high-stakes English messages under pressure:</p>
<pre><code class="language-text">=== EMAIL 1: POLITE DEADLINE EXTENSION (9.3) ===
Subject: Question regarding offer timeline — [Your Name]

Hi [Recruiter Name],
Thank you again for the offer and for the warm conversations with the team.
I am genuinely excited about the [Role] role. I am wrapping up one final loop
that I committed to earlier, and I want to make a thoughtful long-term decision.
Would it be possible to extend the decision deadline by [5 business days] to [Date]?
Thank you very much for your flexibility!
Best regards,
[Your Name]

=== EMAIL 2: HONEST DATA-BACKED NEGOTIATION (9.1 + 9.2 + 9.3) ===
Subject: Follow-up on offer details — [Your Name]

Hi [Recruiter Name],
Thank you so much for sharing the written offer for [Role]. I really enjoyed
meeting the team and am very excited about joining.
As I reviewed the four-year breakdown alongside another written offer I hold,
I noticed two items that affect Year-1 and Year-2 cash flow: the relocation
lump sum is not tax grossed-up with an 18-month full-gross clawback, and equity
vests 10% in Year 1. Would there be flexibility on a relocation tax gross-up or
a Year-2 sign-on bridge so I can commit and sign right away?
Thank you for checking with the compensation team!
Best regards,
[Your Name]

=== EMAIL 3: POLITE DECLINE WITHOUT BURNING BRIDGES (9.3) ===
Subject: Decision regarding [Role] offer — [Your Name]

Hi [Recruiter Name],
Thank you very much for the offer and for the time you and the team invested
throughout the interview process. After careful thought, I have decided to accept
another role that aligns more closely with my current career focus.
I truly appreciate everyone's kindness and hope our paths cross again in the future.
Best regards,
[Your Name]

=== 4-GATE POST-SIGN &amp; HANDOVER CHECKLIST (9.4 + 9.5) ===
[ ] Gate 1: Written Background Check CLEAR + Written Work Pass APPROVED before resigning.
[ ] Gate 2: Career Vault matches CV dates/titles; notes.example &amp; LabFlow listed under Personal Projects.
[ ] Gate 3: 1-page Handover Runbook has architecture, deploy steps, vault secret NAMES (zero raw keys).
[ ] Gate 4: Prior Inventions annex signed; personal machine &amp; SSH/API tokens cleanly separated/rotated.</code></pre>

<h3>🚀 Extra challenges</h3>
<ul>
  <li><strong>Challenge 1 (FX Currency Shock Sensitivity):</strong> Extend <code>03-solution-offer-math.py</code> with a second random variable modeling <code>±10%</code> SGD/USD or EUR/USD exchange-rate fluctuation across 4,000 runs, and measure how much wider the P10–P90 savings interval becomes.</li>
  <li><strong>Challenge 2 (Multi-Country Tax-Year Boundary):</strong> Add a parameter to <code>03-solution-offer-math.py</code> checking what happens when a Year-1 relocation lump sum arrives in December vs January, and list the exact questions you would ask a qualified tax advisor or official portal (<code>iras.gov.sg</code> / <code>gdt.gov.vn</code>).</li>
  <li><strong>Challenge 3 (Automated Prior Inventions &amp; Resume Diff Check):</strong> Extend <code>04-solution-offer-compliance-auditor.mjs</code> to take a JSON resume + a JSON background-check form and automatically flag any date discrepancy exceeding 30 days or any missing <em>Prior Inventions</em> project entry.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>.venv/bin/python chay/pvbt-9-6-lab/01-starter-offer-math.py</code> and <code>node chay/pvbt-9-6-lab/02-starter-offer-compliance-auditor.mjs</code> to observe all 8 buggy mirages.</li>
    <li>Duplicate <code>03-solution-offer-math.py</code> with two <em>hypothetical</em> offers matching your own Track (e.g., Vietnam local product vs Singapore or Japan/Germany target), run it, and record your 4-year net savings and P90 start-date estimate.</li>
    <li>Paste your own English negotiation email draft into <code>auditNegotiationEmail()</code> inside <code>04-solution-offer-compliance-auditor.mjs</code> and revise until it scores <code>100/100 READY_TO_SEND</code>.</li>
    <li>Copy the JSON skeleton from <code>validSample</code> inside <code>chay/pvbt-9-6-lab/05-milestone9-validator.mjs</code> to create your personal <code>milestone9-pack.json</code> (with explicit <code>isHypothetical: true</code> flags and official government portal URLs), then run <code>node chay/pvbt-9-6-lab/05-milestone9-validator.mjs milestone9-pack.json</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your modified Python script passes <code>OK 10/10</code> assertions, your personal English negotiation email scores <code>100/100 READY_TO_SEND</code>, and <code>05-milestone9-validator.mjs</code> prints <code>PASS: 7/7 checks passed</code> on your own Milestone 9 pack.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Total Compensation (4-Year TC)</span><span class="v">The sum of Base Salary, Target Bonus, Sign-on, and vested Equity evaluated year by year rather than as a misleading headline figure.</span></div>
  <div class="kv"><span class="k">Back-Loaded Vesting &amp; Cliff</span><span class="v">An equity schedule where a small share unlocks in Year 1 (often after a 1-year cliff) and most shares unlock in Years 3–4.</span></div>
  <div class="kv"><span class="k">Sell-to-Cover Under-Withholding</span><span class="v">The tax shortfall that occurs when default RSU share withholding (e.g., 22%) is lower than your actual marginal tax rate.</span></div>
  <div class="kv"><span class="k">Full-Gross Clawback</span><span class="v">A repayment clause requiring you to return 100% of pre-tax sign-on or relocation money if you leave early—even if tax was already withheld.</span></div>
  <div class="kv"><span class="k">Negotiation Expected Value (EV)</span><span class="v">Probability-weighted gain minus probability-weighted rescind loss; explains mathematically why polite honesty beats bluffing.</span></div>
  <div class="kv"><span class="k">P90 Sequential Start Date</span><span class="v">A start date planned using the 90th-percentile duration of background check + work pass + full contractual notice + buffer.</span></div>
  <div class="kv"><span class="k">EOR vs Independent Contractor</span><span class="v">Hiring through a local Employer of Record (with statutory leave/benefits) versus invoicing cross-border while absorbing unpaid leave, gear, insurance, and FX overhead yourself.</span></div>
  <div class="kv"><span class="k">Prior Inventions Annex</span><span class="v">A signed contract schedule declaring pre-existing personal projects (such as <code>notes.example</code> and <code>TaskHub</code>) so your employer cannot claim ownership of them.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always unpack offers across all four years and subtract local taxes, living costs, unpaid contractor leave, and overhead—headline Year-1 totals hide Year-2 cash cliffs and back-loaded RSU risk.</li>
  <li>Check two silent cash traps before signing: un-grossed-up full-gross relocation clawbacks and RSU sell-to-cover tax under-withholding gaps—always verify tax rules on official government portals.</li>
  <li>Negotiate politely in English using genuine written offers and data; Expected Value math proves bluffing a fake offer destroys value through high rescind risk.</li>
  <li>Treat a signed offer as conditional: resign only after written background-check and work-pass clearance, plan start dates with P90 sequential buffers, and leave a secret-free handover runbook.</li>
  <li>For international work, verify visa paths strictly on official government websites (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>), declare Prior Inventions, separate devices, and isolate untrusted recruiter repos in a VM.</li>
  <li>Complete all 7 gates of <strong>Course Project Milestone 9</strong> before taking the Chapter 9 Quiz (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-7-quiz">Lesson 9.7</a>) and mapping your multi-year ladder in <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chapter 10</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire</span><span class="lc-sub">Official overview of Amazon's hiring process from application through interview loop and final offer.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire</span><span class="lc-sub">Official guide to Google's standardized review, hiring committee, team matching, and offer process.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Process</span><span class="lc-sub">Official walkthrough of Microsoft's interview, offer conversation, and pre-start onboarding steps.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore (Official)</span><span class="lc-sub">Official regional hiring portal to verify authentic roles, domains, and Singapore relocation openings.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Official)</span><span class="lc-sub">Official engineering career portal across Southeast Asia for regional career-ladder roles.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Singapore MOM — Employment Pass (Official)</span><span class="lc-sub">Official Singapore Ministry of Manpower page for Employment Pass eligibility and application rules.</span></span>
</a>
<a class="link-card" href="https://www.isa.go.jp/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Immigration Services Agency of Japan (Official)</span><span class="lc-sub">Official English government portal for Japanese work-visa statuses and residence procedures.</span></span>
</a>
<a class="link-card" href="https://www.make-it-in-germany.com/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Make it in Germany (Official)</span><span class="lc-sub">Official German federal government portal for skilled international IT professionals and EU Blue Card rules.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Blog — Ultralytics Supply-Chain Attack Analysis (Dec 2024)</span><span class="lc-sub">Official incident postmortem illustrating why untrusted repos and unrevoked tokens threaten developer machines.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Open-source software engineering interview handbook with practical guides on offer evaluation and negotiation.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.6 · Lab thực hành &amp; Mốc dự án 9</span>
<h2>Kiểm toán ngã ba 3 Offer qua toán RSU 4 năm, thương lượng tiếng Anh lịch sự, bàn giao sau ký &amp; bảng kiểm quốc tế — và chốt Mốc dự án 9</h2>
<p class="lead">Cầm trên tay nhiều thư mời nhận việc (offer) từ công ty trong nước, khu vực và nước ngoài nghe như đã về đích — cho tới khi cả năm cái bẫy của Chương 9 dồn lại cùng một lúc: cộng thẳng cả gói cổ phiếu 4 năm (RSU — cổ phiếu thưởng hạn chế) vào Năm 1 làm che mất cú tụt tiền mặt <code>-19,9%</code> ở Năm 2 và điều khoản đòi lại gói chuyển vùng trước thuế (clawback), so sánh ngang giá hợp đồng nhà thầu độc lập (Independent Contractor) với lương trong nước mà bỏ quên <code>-14,4%</code> ngày nghỉ không lương và chi phí ẩn, nói dối một offer giả biến giá trị kỳ vọng thương lượng từ dương <code>+$4.550</code> thành âm <code>-$7.900</code> vì nguy cơ bị rút offer, nộp đơn nghỉ việc cũ trước khi có email xác nhận đạt kiểm tra lý lịch (background check) và duyệt giấy phép lao động, và chạy repo bài test từ người lạ ngay trên máy cá nhân chứa khoá thật. Trong bài lab này, bạn sẽ chạy, lật tẩy và sửa trọn hai bộ kiểm toán Chương 9 bị lỗi — Python/NumPy và Node.js — trên một ngã ba 3 offer mới tinh, rồi chốt <strong>Mốc dự án 9</strong> qua bộ kiểm tự động 7 chốt.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 (Đọc và thương lượng offer VN)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-5-lab-email-offer">9.5 (Lab email &amp; chọn offer)</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Tiếng Anh kỹ thuật đi làm 4.1 (Cấu trúc email công việc)</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-2-desc">Nâng cấp bản thân 4.2 (Kịch bản DESC)</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-10-1-nda">Agile Teamwork 10.1 (NDA)</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">8.1 (Onboarding)</a>: bạn đã nắm rõ gross/net, bảo hiểm, giới hạn thử việc ở Việt Nam, cấu trúc email cơ bản và ranh giới bảo mật NDA. Bài lab này không giảng lại nền đó; nó ghép trọn năm bài của Chương 9 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">9.1</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">9.2</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">9.3</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">9.4</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">9.5</a>) thành một quy trình kiểm toán và chốt quyết định khép kín.</p></div>

<div class="callout warn"><p><strong>Kỷ luật nguồn chính thức &amp; SỐ GIẢ ĐỊNH 100%:</strong> Toàn bộ con số lương cơ bản, thưởng, RSU, thuế suất, chi phí sống, xác suất và số ngày làm visa trong bài lab này là <strong>SỐ GIẢ ĐỊNH 100%</strong> — chỉ tạo ra để bạn học phương pháp tính toán và kiểm toán, <strong>không phải</strong> mức lương thật của bất kỳ công ty nào hay quy định thuế/visa cố định của quốc gia nào. Các trang như <code>levels.fyi</code> chỉ là trang tổng hợp do người dùng tự khai, không chính thức. Bài lab <strong>không</strong> phải tư vấn thuế, pháp lý hay di trú cá nhân; khi gặp offer thật hãy luôn đối chiếu hợp đồng bằng văn bản, trang chính phủ chính thức (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>, hoặc tự mở trang chính thức USCIS trên trình duyệt), hãng luật di trú của công ty bảo lãnh và cơ quan thuế có thẩm quyền.</p></div>

<p class="note-ct">Mọi công thức định lượng trong bài (tiết kiệm ròng 4 năm theo sức mua, giá trị thực trước thuế của nhà thầu độc lập, giá trị kỳ vọng thương lượng và lịch ngày bắt đầu phân vị P90) đều được giải thích từ số 0 bằng liên tưởng đời thường, ví dụ số nhỏ tính tay rồi kiểm bằng NumPy — không cần nền toán đại học. Xác suất thống kê bài bản và luật dữ liệu sẽ học kỹ ở hai khoá sắp tới <a href="/courses/statistics-data-science">Statistics &amp; Data Science</a> và <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>.</p>

<h3>1. Bối cảnh &amp; đề bài thực chiến: vì sao chỉ nhìn con số tổng ngoài bìa dễ mất hàng chục nghìn đô — hoặc bị rút offer</h3>
<p>Hãy hình dung việc so sánh ba offer xuyên biên giới giống như so sánh ba hợp đồng thuê căn hộ dài hạn ở ba thành phố khác nhau. Chủ nhà thứ nhất tặng một phiếu khuyến mãi rất to cho Năm 1 nhưng biến mất ở Năm 2 và bắt đền trọn tiền khuyến mãi nếu bạn chuyển đi trước Tháng 18; chủ nhà thứ hai báo giá thuê ngoài bìa nghe rất hấp dẫn nhưng chưa tính tiền điện, mạng, bảo hiểm và tự sửa đồ hỏng; chủ nhà thứ ba nhìn khiêm tốn hơn nhưng chi phí sống quanh đó rẻ hơn nhiều nên tiền dư bỏ ống heo mỗi tháng lại chắc chắn. Ký hợp đồng chỉ vì con số to nhất in ở trang 1 — hay bịa với Chủ nhà B rằng Chủ nhà C cho giá thấp hơn — là cách nhanh nhất để vừa hụt tiền vừa mất uy tín.</p>
<p>Để bài lab hoàn toàn tươi mới và không dùng lại bộ số đã tính ở các bài 9.1–9.5, hãy đặt mình vào cột mốc 2–3 năm sau kỳ thực tập OJT — đứng trước một ngã ba thực tế với <strong>ba offer bằng văn bản giả định 100%</strong> (quy đổi về USD cho dễ đối chiếu):</p>
<ul>
  <li><strong>Offer Alpha (<code>VN-PROD-A</code> — Công ty sản phẩm tại TP.HCM, <code>UTC+7</code>):</strong> Hợp đồng lao động qua pháp nhân tại Việt Nam (Local Entity); Lương cơ bản (Base) <code>$48.000/năm</code> (đã gồm tháng 13), Thưởng mục tiêu (Target Bonus) <code>10%</code> (<code>$4.800</code>), Thưởng ký hợp đồng (Sign-on) <code>$0</code>, RSU <code>$0</code>, Gói chuyển vùng <code>$0</code>; thuế + bảo hiểm hiệu dụng giả định <code>22%</code>; chi phí sống giả định <code>$12.000/năm</code>.</li>
  <li><strong>Offer Beta (<code>SG-RELOC-B</code> — Công ty công nghệ khu vực tại Singapore, <code>UTC+8</code>, cần công ty bảo lãnh Employment Pass qua MOM):</strong> Base <code>$84.000/năm</code>, Target Bonus <code>10%</code> (<code>$8.400</code>), Sign-on Năm 1 <code>$14.000</code>, Gói chuyển vùng trả một cục (Relocation lump sum) <code>$9.000</code> (<strong>KHÔNG bù thuế — no tax gross-up</strong>, <strong>đòi lại toàn bộ số trước thuế trong 18 tháng — full-gross clawback</strong>, giả định thuế/khấu trừ trên gói chuyển vùng là <code>20%</code> ở bài kiểm clawback), RSU <code>$72.000</code> trong 4 năm theo lịch <strong>dồn về sau <code>10/20/35/35</code></strong> có cửa ải 1 năm (1-year cliff), Cấp thêm cổ phiếu hằng năm (Refresher) <code>$16.000/4 năm</code> bắt đầu từ Năm 2, tỷ lệ bán cổ phiếu đóng thuế mặc định (sell-to-cover withholding) <code>22%</code> so với bậc thuế biên giả định <code>32%</code> ở bài kiểm thuế cổ phiếu; thuế hiệu dụng tổng thể giả định <code>12%</code> (cho mô hình tiết kiệm bình quân 4 năm); chi phí sống Singapore giả định <code>$36.000/năm</code>.</li>
  <li><strong>Offer Gamma (<code>EU-CONTRACT-C</code> — Startup châu Âu tại Berlin <code>CET UTC+1 / CEST UTC+2</code>, Nhà thầu độc lập — Independent Contractor từ Việt Nam <code>UTC+7</code>):</strong> Giá ngoài bìa <code>$72.000/năm</code> tính trên 260 ngày công/năm, <strong>24 ngày nghỉ lễ/phép không lương</strong>, tự mua máy móc &amp; bảo hiểm y tế <code>$2.400/năm</code>, phí chuyển tiền/tỷ giá (FX fee) <code>2,0%</code>, quỹ dự phòng thuế/tuân thủ giả định <code>15%</code>, chi phí sống <code>$12.000/năm</code>. Hợp đồng nháp bỏ sót phụ lục <em>Tài sản trí tuệ có trước (Prior Inventions)</em> cho <code>notes.example</code> và <code>TaskHub</code>, còn một link recruiter chưa xác minh yêu cầu chạy repo bài test ngay trên máy cá nhân.</li>
</ul>
<p>Một kỹ sư vội vàng viết hai script kiểm toán — một bằng Python/NumPy và một bằng Node.js — liên tục báo kết quả xanh mượt (<code>SG-RELOC-B=$187,400</code>, <code>bluff_fake_offer_EV=+$5,600</code>, <code>promised=42 days</code>, <code>GREAT_OFFER</code>, <code>READY_TO_SEND</code>, <code>CLEAN_EXIT</code>, <code>READY_TO_SIGN</code>) trong khi che giấu <strong>8 điểm mù chí mạng của Chương 9</strong>. Nhiệm vụ của bạn là chạy cả hai tệp khởi đầu bị lỗi, phơi bày từng ảo ảnh bằng con số chạy thật, vá trọn năm trụ cột Chương 9 và đưa <strong>Mốc dự án 9</strong> của chính bạn vượt qua bộ kiểm tự động 7 chốt.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ 9.1–9.2</span><span class="lz-t">TC 4 năm, RSU &amp; Sức mua</span><span class="lz-d">Tách đủ 4 ngăn qua từng năm, vạch trần cú tụt tiền mặt Năm 2, mô phỏng biến động RSU &amp; hố khấu trừ thuế, rồi so tiết kiệm ròng sau chi phí sống.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ 9.3</span><span class="lz-t">Thương lượng tiếng Anh trung thực</span><span class="lz-d">Chứng minh bằng Giá trị kỳ vọng vì sao dùng offer thật lịch sự thắng đứt việc "nổ" offer giả, đồng bộ hạn chót và quét lỗi email trước khi gửi.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ 9.4</span><span class="lz-t">Sau khi ký &amp; Nghỉ việc đẹp</span><span class="lz-d">Lập ngày bắt đầu nối tiếp theo P90, tách dự án cá nhân khỏi công ty trả lương, chỉ báo nghỉ sau khi có email đạt và bàn giao không mật khẩu trần.</span></div>
  <div class="lz-step"><span class="lz-k">Trụ 9.5</span><span class="lz-t">Nguồn chính phủ &amp; An toàn remote</span><span class="lz-d">Chỉ đối chiếu trang chính phủ, tính giờ giao nhau UTC và chi phí ẩn nhà thầu, khai báo Prior Inventions và cách ly repo lạ trong máy ảo (VM).</span></div>
</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Toán tiền mặt &amp; RSU 4 năm (9.1–9.2)</span><span class="lz-v">Tách tiền mặt chắc chắn khỏi cổ phiếu biến động; soi cửa ải 1 năm, chồng tầng refresher, hố thuế sell-to-cover và bẫy clawback trước thuế.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Sức mua &amp; Thực tế Nhà thầu (9.1, 9.5)</span><span class="lz-v">Trừ thuế, chi phí sống địa phương, ngày nghỉ không lương, máy/bảo hiểm tự mua và phí FX để mọi offer đứng trên cùng một thước đo tiết kiệm ròng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Giá trị kỳ vọng &amp; Quét Email (9.3)</span><span class="lz-v">Dùng offer văn bản có thật để hỏi lịch sự bằng tiếng Anh; chặn đứng chiêu bịa offer, tối hậu thư và neo giá sớm thiếu cơ sở.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Chốt kiểm sau ký &amp; Bàn giao (9.4)</span><span class="lz-v">Đợi văn bản đạt kiểm tra lý lịch + giấy phép lao động rồi mới nộp đơn nghỉ; tách <code>notes.example</code>/<code>LabFlow</code> khỏi mục việc làm trả lương; sạch khoá bí mật trong runbook.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Cổng chính phủ, IP &amp; Chuỗi cung ứng (9.5)</span><span class="lz-v">Tra trực tiếp <code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>, khai báo <em>Prior Inventions</em>, tách thiết bị và tuyệt đối không chạy repo người lạ trên máy chính.</span></div>
</div>

<h3>2. Yêu cầu bắt buộc (5 việc phải hoàn thành)</h3>
<ol>
  <li><strong>Việc 1 — Vá bộ mô hình Toán Offer, RSU, Giá trị kỳ vọng &amp; Lịch P90 (Python + NumPy):</strong> Sửa đủ 4 lỗi toán học từ <code>01-starter-offer-math.py</code> sang <code>03-solution-offer-math.py</code>:
    <ul>
      <li><em>Sửa 1 (9.1 + 9.2 — Tách 4 năm, tụt tiền mặt Năm 2, RSU &amp; Clawback):</em> Tách từng năm cho <code>VN-PROD-A</code>, <code>SG-RELOC-B</code> và <code>EU-CONTRACT-C</code>, vạch trần cú tụt tiền mặt Năm 2 <code>-19,93%</code> của <code>SG-RELOC-B</code>, hố thiếu thuế RSU Năm 1 <code>$720</code> và khoản lỗ tiền túi <code>-$1.800</code> nếu nghỉ sớm dưới điều khoản đòi lại trước thuế không gross-up.</li>
      <li><em>Sửa 2 (9.5 — Giá trị thực Nhà thầu &amp; Giờ giao nhau UTC):</em> Khấu trừ 24 ngày nghỉ không lương, <code>$2.400</code> máy/bảo hiểm và <code>2,0%</code> phí FX cho <code>EU-CONTRACT-C</code> (chứng minh <code>$72.000</code> tụt <code>-14,38%</code> xuống <code>$61.646,77</code>, cần <code>$83.638,88</code> mới hoà vốn trước thuế), đồng thời tính chính xác giờ làm chung từ Việt Nam (<code>UTC+7</code>) với Singapore (<code>8,0h</code>), Berlin mùa đông (<code>3,0h</code>) và Berlin mùa hè (<code>4,0h</code>).</li>
      <li><em>Sửa 3 (9.3 — Giá trị kỳ vọng thương lượng chính xác &amp; mô phỏng):</em> Thay công thức chỉ nhìn lợi nhuận bằng <code>E[Δ] = p_gain · Gain − p_rescind · Loss</code>, chứng minh Thương lượng lịch sự bằng offer thật đạt <code>+$4.550</code> còn Bịa offer giả rơi xuống <code>-$7.900</code> ở cả công thức chính xác lẫn 4.000 lượt chạy NumPy (<code>seed=42</code>).</li>
      <li><em>Sửa 4 (9.2 + 9.4 — Mô phỏng Monte Carlo 4.000 lượt biến động cổ phiếu &amp; Ngày bắt đầu P90 + Biểu đồ chữ):</em> Mô phỏng 4.000 kịch bản giá cổ phiếu log-normal (<code>σ = 35%</code>) in biểu đồ thanh ASCII cho tiết kiệm ròng 4 năm (P10/P50/P90) và 4.000 lịch ngày bắt đầu nối tiếp chứng minh hứa <code>≤ 60</code> ngày cho <code>SG-RELOC-B</code> trượt <code>100,0%</code> lượt trong khi P90 cần <code>97,5</code> ngày — kiểm chứng với <code>OK 10/10</code> assert.</li>
    </ul>
  </li>
  <li><strong>Việc 2 — Vá động cơ Kiểm toán Điều khoản, Email, Sau khi ký &amp; Quốc tế (Node.js):</strong> Sửa các lỗi A–D từ <code>02-starter-offer-compliance-auditor.mjs</code> sang <code>04-solution-offer-compliance-auditor.mjs</code>:
    <ul>
      <li><em>Sửa A (9.1 + 9.2):</em> Bắt đủ 4 cờ rủi ro trên <code>SG-RELOC-B</code> (<code>Y2_CASH_DROP(-19.9%)</code>, <code>BACK_LOADED_RSU_Y1(10%)</code>, <code>FULL_GROSS_RELOC_CLAWBACK_NO_GROSSUP</code>, <code>RSU_UNDERWITHHOLDING_GAP(10%)</code>) và duyệt bản offer đã thương lượng gọn (<code>STANDARD_CLEAN</code>).</li>
      <li><em>Sửa B (9.3):</em> Chặn email bịa offer kèm tối hậu thư (<code>0/100 BLOCKED_BLUFF_AND_ULTIMATUM</code>) và duyệt email lịch sự dựa trên offer thật (<code>100/100 READY_TO_SEND</code>).</li>
      <li><em>Sửa C (9.4):</em> Chặn hồ sơ nghỉ việc vội khi chưa có email đạt BG/EP, ghi dự án cá nhân thành công ty trả lương và để lộ chuỗi khoá giả lập <code>sk-live-demo9944</code> / IP <code>10.44.0.9</code> trong tài liệu bàn giao (<code>BLOCKED_POST_SIGN_RISK</code>), đồng thời duyệt bản bàn giao sạch (<code>READY_FOR_CLEAN_EXIT</code>).</li>
      <li><em>Sửa D (9.5):</em> Báo <code>STOP_DO_NOT_SIGN</code> với lời đồn diễn đàn, làm việc trên visa du lịch, thiếu phụ lục Prior Inventions và chạy repo bài test trên máy cá nhân, còn hồ sơ chuẩn nguồn chính phủ + máy ảo trả về <code>GREEN_VERIFIED</code> — qua bài kiểm tải 5.000 lượt và <code>OK 10/10</code> assert.</li>
    </ul>
  </li>
  <li><strong>Việc 3 — Tuỳ biến Tờ 1 trang Bộ Email Tiếng Anh &amp; Bảng kiểm Bàn giao:</strong> Chỉnh sửa bộ 3 email mẫu (xin gia hạn hạn chót, thương lượng lịch sự dựa trên số liệu, từ chối không đốt cầu) và bảng kiểm bàn giao 4 cổng ở Phần 3 cho đúng lộ trình của bạn.</li>
  <li><strong>Việc 4 — Luyện tình huống "Nếu… thì sao?" &amp; Phòng thủ trước kẻ xấu:</strong> Chuẩn bị câu trả lời bình tĩnh, trung thực cho offer ép ký 36 giờ, cổ phiếu giảm mạnh trước Day 1, môi giới hứa "bao đậu visa" và repo bài test khả nghi.</li>
  <li><strong>Việc 5 — Đóng gói &amp; Kiểm chứng Mốc dự án 9:</strong> Hoàn thiện tệp <code>milestone9-pack.json</code> (sao chép khung JSON từ <code>validSample</code> trong tệp validator) cùng thư mục hồ sơ offer giả định cho đúng Track đã đăng ký (A–E) và chạy <code>node chay/pvbt-9-6-lab/05-milestone9-validator.mjs milestone9-pack.json</code> tới khi in ra <code>PASS: 7/7 checks passed</code>.</li>
</ol>

<h3>3. Mã khởi đầu — chạy cả hai tệp lỗi trước để thấy tận mắt từng ảo ảnh</h3>
<p>Trước khi sửa bất kỳ dòng nào, hãy chạy cả hai tệp khởi đầu trên máy bạn. Hãy quan sát cách từng chỉ số ngây thơ đều phát tín hiệu xanh đầy đánh lừa — thổi phồng <code>SG-RELOC-B</code> lên <code>$187.400</code>, tưởng bịa offer giả lời hơn nói thật (<code>+$5.600 &gt; +$5.000</code>), hứa ngày bắt đầu ở Singapore chỉ <code>42 ngày</code> và cho qua một tài liệu bàn giao đang lộ khoá bí mật.</p>
<pre><code class="language-python"># chay/pvbt-9-6-lab/01-starter-offer-math.py (CỐ Ý CÀI LỖI)
import numpy as np

def buggy_headline_y1_tc(offer):
    # LỖI 1 (9.1 + 9.2): Cộng trọn gói RSU 4 năm vào Năm 1 và bỏ qua
    # chi phí sống, thuế, cú tụt tiền mặt Năm 2 và ngày nghỉ không lương của nhà thầu!
    return round(float(
        offer["base"] + offer["base"] * offer["bonus_pct"]
        + offer["signon_y1"] + offer["reloc_lump"] + offer["rsu_4yr"]
    ), 2)

def buggy_contractor_annual(gross_rate):
    # LỖI 2 (9.5): Coi giá nhà thầu ngoài bìa ngang bằng lương nhân viên chính thức (EOR)!
    return round(float(gross_rate), 2)

def buggy_negotiation_score(gain_if_yes, p_gain):
    # LỖI 3 (9.3): Quên sạch xác suất và thiệt hại khi bị phát hiện bịa offer và bị rút offer!
    return round(float(gain_if_yes * p_gain), 2)

def buggy_start_date_days(bg_mean, visa_mean, notice_days):
    # LỖI 4 (9.4): Chạy báo nghỉ song song trước khi đạt kiểm tra lý lịch, dùng trung bình không đệm!
    return int(max(bg_mean + visa_mean, notice_days))</code></pre>
<p>Chạy <code>.venv/bin/python chay/pvbt-9-6-lab/01-starter-offer-math.py</code> (output thật đo trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2):</p>
<div class="out">=== STARTER OFFER &amp; RELOCATION MATH AUDIT (BUGGY) — Chapter 9 (9.1–9.5) ===
Bug 1 (Headline Mirage): SG-RELOC-B=$187,400 vs EU-CONTRACT-C=$72,000 vs VN-PROD-A=$52,800 (WRONG: counts 4-yr RSU in Y1, ignores Y2 drop, cost of living, and RSU cliff!)
Bug 2 (Contractor Parity): EU-CONTRACT-C=$72,000 (WRONG: ignores 24 unpaid days, $2,400 gear/insurance, and 2.0% FX fee!)
Bug 3 (Bluff EV Mirage): bluff_fake_offer_EV=+$5,600 &gt; polite_real_offer_EV=+$5,000 (WRONG: ignores 30% rescind loss when caught bluffing!)
Bug 4 (Parallel Start Date): SG-RELOC-B promised=42 days (WRONG: runs notice before clearance and ignores P90 tail delay!)</div>

<p>Tiếp theo, mở và chạy bộ kiểm toán Node.js bị lỗi <code>02-starter-offer-compliance-auditor.mjs</code> phơi bày các lỗi A–D:</p>
<pre><code class="language-javascript">// chay/pvbt-9-6-lab/02-starter-offer-compliance-auditor.mjs (CỐ Ý CÀI LỖI)
// LỖI A (9.1 + 9.2): Chỉ nhìn tổng ngoài bìa 4 năm &gt;= $150k!
function buggyAuditOfferClauses(offer) {
  const headline = offer.base + offer.signonY1 + offer.relocLump + offer.rsu4Yr;
  return { headline, status: headline &gt;= 150000 ? 'GREAT_OFFER' : 'LOW_OFFER' };
}

// LỖI B (9.3): Duyệt mọi email có chữ "thank you" + ký hiệu $ (lọt cả bịa offer lẫn tối hậu thư!)
function buggyAuditNegotiationEmail(email) {
  const polite = /&#92;bthank you&#92;b/i.test(email);
  const asksMore = /&#92;$&#92;d+/i.test(email);
  return { polite, asksMore, status: polite &amp;&amp; asksMore ? 'READY_TO_SEND' : 'REVISE' };
}

// LỖI C (9.4): Duyệt nghỉ việc miễn đã gửi đơn + có tài liệu (bỏ lọt thiếu giấy đạt BG/EP &amp; lộ khoá!)
// LỖI D (9.5): Duyệt hồ sơ quốc tế miễn có link bất kỳ (bỏ lọt tin đồn diễn đàn, visa du lịch &amp; repo độc!)</code></pre>
<p>Chạy <code>node chay/pvbt-9-6-lab/02-starter-offer-compliance-auditor.mjs</code> (output thật trên máy soạn macOS arm64, Node.js v26.8.1):</p>
<div class="out">=== STARTER OFFER &amp; POST-SIGN COMPLIANCE AUDITOR (BUGGY) — Chapter 9 (9.1–9.5) ===
Bug A (Offer/RSU): headline=$179000 status=GREAT_OFFER (WRONG: hides 10% Y1 RSU, full-gross clawback, and 10% tax withholding gap!)
Bug B (Neg Email): polite=true asksMore=true status=READY_TO_SEND (WRONG: approves fabricated offer bluff + 24h ultimatum!)
Bug C (Post-Sign): resigned=true handover=true status=CLEAN_EXIT (WRONG: resigned before BG/EP clearance + leaked key in handover!)
Bug D (Intl/Visa): hasAdvice=true status=READY_TO_SIGN (WRONG: approves forum rumor, tourist-visa work, no IP carve-out, and risky repo on personal machine!)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cú đấm kép "Tổng gói ngoài bìa + Báo nghỉ song song".</strong> Ứng viên mới rất hay cộng cả bốn năm cổ phiếu chưa mở khoá (unvested RSU) vào tiền Năm 1 rồi nộp đơn xin nghỉ việc cũ ngay buổi chiều vừa bấm ký offer nước ngoài để "vào làm cho sớm". Nếu cổ phiếu dồn về sau (chỉ <code>10%</code> ở Năm 1), giá cổ phiếu giảm 40%, hoặc giấy phép lao động kéo dài 50 ngày thay vì 26 ngày, bạn rơi vào cảnh thất nghiệp lơ lửng giữa hai công ty — hoặc kẹt trong dòng tiền Năm 2 thấp hơn tưởng tượng trong khi rời sớm lại phải móc tiền túi trả clawback trước thuế.</p></div>

<h3>4. Gợi ý theo 3 bậc (tự làm trước; kẹt mới mở từng bậc)</h3>
<p>Hãy tự tay sửa cả hai tệp khởi đầu trước khi xem lời giải. Chỉ mở từng bậc một khi thật sự bị kẹt:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ (câu hỏi cần đặt ra trước)</div><div class="lz-nsub">Ở Phần 1, tự hỏi: (a) tiền mặt thật sự chảy về tài khoản Năm 1 so với Năm 2 là bao nhiêu sau thuế và chi phí sống? (b) một nhà thầu độc lập nghỉ 24 ngày thì còn bao nhiêu ngày được trả tiền, và khoản nào tự móc túi? (c) Giá trị kỳ vọng đổi chiều ra sao khi đưa xác suất 30% mất trắng khoản nâng cấp <code>$45.000</code> vào phép tính? (d) vì sao thời gian báo trước phải chạy <em>nối tiếp sau</em> khi kiểm tra lý lịch và visa đã có văn bản đạt? Ở Phần 2, xác định cụm từ/mẫu nào bắt được chiêu bịa offer, tối hậu thư, khoá bí mật rò rỉ và đường dẫn không phải trang chính phủ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Công thức chính xác &amp; luật kiểm toán</div><div class="lz-nsub"><strong>Nhà thầu trước thuế (9.5):</strong> <code>V_eff = G · ((260 − D_off)/260) · (1 − f_fx) − C_ovh</code>. <strong>Giờ giao nhau UTC (9.5):</strong> đổi cả hai lịch về UTC rồi lấy <code>max(0, min(end_A, end_B) − max(start_A, start_B))</code>. <strong>Giá trị kỳ vọng thương lượng (9.3):</strong> <code>E[Δ] = p_gain · Gain − p_rescind · Loss</code>. <strong>Ngày bắt đầu an toàn (9.4):</strong> <code>T_safe = T_bg + T_ep + T_notice + T_buf</code> dùng phân phối tam giác và phân vị P90. <strong>Cổng kiểm tuân thủ:</strong> gắn cờ <code>y2CashDropPct ≤ -10%</code>, <code>vestPct[0] ≤ 0.15</code>, <code>!relocGrossUp &amp;&amp; FULL_GROSS</code>, <code>marginalTaxPct − rsuWithholdPct ≥ 0.05</code>, regex bịa/tối hậu thư, regex lộ bí mật và danh sách trắng tên miền chính phủ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Khung cài đặt gần lời giải</div><div class="lz-nsub">Trong <code>03-solution-offer-math.py</code>, chồng tầng refresher ở năm <code>y ≥ 2</code> bằng <code>(y − 1) × (refresher / 4)</code>, sinh <code>4.000</code> hệ số cổ phiếu log-normal <code>np.exp((0.05 − 0.5 · 0.35²) + 0.35 · z)</code> với <code>np.random.default_rng(42)</code>, và rút mẫu tam giác <code>(10, 16, 28)</code> + <code>(14, 26, 52)</code> + <code>37</code> ngày cố định. Trong <code>04-solution-offer-compliance-auditor.mjs</code>, đối chiếu URL với <code>OFFICIAL_GOV_DOMAINS</code>, quét tài liệu bàn giao bằng <code>SECRET_LEAK_RE</code>, và kiểm đủ 10 assert cùng vòng kiểm tải 5.000 lượt.</div></div></div>
</div>

<h3>5. Rubric chấm điểm (tổng 10 điểm)</h3>
<p>Tự chấm nghiêm ngặt bằng output chạy thật và bảng kiểm có bằng chứng — tuyệt đối không chấm theo cảm giác:</p>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng bắt buộc để đạt trọn điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Toán TC 4 năm, RSU &amp; Clawback (<code>03</code>)</strong></td><td>2,0</td><td>Tính tay khớp NumPy: <code>VN-PROD-A</code> <code>$116.736</code>, <code>SG-RELOC-B</code> <code>$285.968</code> (giá đi ngang) / <code>$252.176</code> (giảm <code>-40%</code>), tụt tiền mặt Năm 2 <code>-19,93%</code>, thiếu thuế RSU <code>$720</code>, lỗ tiền túi clawback <code>-$1.800</code>.</td></tr>
    <tr><td><strong>2. Thực tế Nhà thầu &amp; Giờ UTC (<code>03</code>)</strong></td><td>2,0</td><td><code>EU-CONTRACT-C</code> giảm <code>-14,38%</code> còn <code>$61.646,77</code> (hoà vốn <code>$83.638,88</code>, tiết kiệm ròng 4 năm <code>$161.599</code>); giờ giao nhau trả đúng <code>SG=8.0h</code>, <code>Berlin Winter=3.0h</code>, <code>Berlin Summer=4.0h</code>.</td></tr>
    <tr><td><strong>3. EV Thương lượng &amp; Mô phỏng P90 (<code>03</code>)</strong></td><td>2,0</td><td>EV Lịch sự dùng offer thật (<code>+$4.550</code>) thắng EV Bịa offer giả (<code>-$7.900</code>) trên cả công thức &amp; 4.000 lượt (<code>41</code> vs <code>1.165</code> lần bị rút); P90 ngày bắt đầu = <code>97,5 ngày</code> (<code>100,0%</code> trễ mốc <code>≤ 60 ngày</code>); có biểu đồ ASCII và <code>OK 10/10</code>.</td></tr>
    <tr><td><strong>4. Bộ kiểm Điều khoản, Email, Bàn giao &amp; Quốc tế (<code>04</code>)</strong></td><td>2,0</td><td>Bắt đủ 4 cờ điều khoản, chặn email bịa/tối hậu thư (<code>0/100</code>), chặn báo nghỉ sớm &amp; lộ khoá bàn giao, chặn nguồn diễn đàn/repo độc, duyệt các mẫu sạch, qua kiểm tải 5.000 lượt + <code>OK 10/10</code>.</td></tr>
    <tr><td><strong>5. Bộ hồ sơ Mốc dự án 9 (<code>05</code>)</strong></td><td>2,0</td><td>Hồ sơ Mốc 9 đúng Track đã chọn (A–E), ghi nhãn giả định đầy đủ, có 3 email tiếng Anh sạch lỗi, bảng kiểm giấy tờ + tham chiếu + bàn giao, trang chính phủ chính thức và in <code>PASS: 7/7 checks passed</code>.</td></tr>
  </tbody>
</table>

<h3>6. Nếu… thì sao? &amp; Góc kẻ xấu (sự cố thật + cách phòng cụ thể)</h3>
<ul>
  <li><strong>Nếu một startup đưa offer ép ký trong 36 giờ (exploding offer) khi Công ty B sắp vào vòng cuối?</strong> Đừng hoảng loạn ký vội và tuyệt đối đừng bịa ra một offer khác. Gửi một email tiếng Anh ngắn 4 câu cảm ơn, giải thích trung thực rằng bạn đang hoàn tất một vòng cuối đã hẹn trước để đưa ra cam kết dài hạn chín chắn, và xin thêm 5 ngày làm việc. Song song đó, báo ngay cho recruiter của Công ty B về hạn chót văn bản có thật để họ đẩy lịch nhanh hơn. Nếu công ty kia từ chối ngay cả 48–72 giờ suy nghĩ dù không có ngày khai giảng khoá thực tập cố định, bản thân áp lực đó đã là một tín hiệu văn hoá đáng suy nghĩ.</li>
  <li><strong>Nếu bạn đã ký một offer có phần RSU lớn nhưng giá cổ phiếu công ty giảm 35% trước ngày đi làm (Day 1)?</strong> Kiểm tra ngay điều khoản quy đổi số lượng cổ phiếu trong thư mời (xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>): nhiều công ty niêm yết quy đổi gói tiền RSU thành số cổ phiếu dựa trên giá trung bình quanh ngày bạn bắt đầu làm việc chứ không phải ngày ký — nghĩa là giá thấp hơn trước Day 1 đôi khi lại cho bạn <em>nhiều</em> cổ phiếu hơn. Nếu số cổ phiếu đã khoá cứng lúc ký, bạn có thể hỏi nhẹ recruiter xem hội đồng đãi ngộ có cơ chế rà soát khi thị trường biến động mạnh hay không, đồng thời bám chắc vào phần lương cơ bản và cơ hội học việc dài hạn.</li>
  <li><strong>Nếu sếp ở công ty hiện tại lập tức đưa đề nghị giữ chân (counter-offer) tăng 25% lương ngay khi bạn nộp đơn nghỉ?</strong> Giữ bình tĩnh và nhớ lại lý do cốt lõi khiến bạn đi phỏng vấn (phạm vi kỹ thuật, người hướng dẫn, văn hoá sản phẩm, bậc thang sang khu vực/big tech). Counter-offer hiếm khi sửa được gốc rễ lý do rời đi và đôi khi để lại nghi ngờ về mức độ gắn bó sau này. Cảm ơn sếp chân thành, giữ vững quyết định gọn gàng và thực hiện bàn giao 4 cổng thật chỉn chu để luôn giữ đồng minh sẵn sàng làm người tham chiếu về sau.</li>
</ul>

<div class="callout danger"><p><strong>🕵️ Góc kẻ xấu — Repo bài test remote gài mã độc, môi giới "bao đậu visa" và rủi ro trộn máy cá nhân (sự cố thật + cách phòng cụ thể):</strong></p>
<ul>
  <li><strong>Mã độc chuỗi cung ứng giấu trong "bài test phỏng vấn remote" (sự cố thật: vụ tấn công chuỗi cung ứng Ultralytics trên PyPI tháng 12/2024 — <code>blog.pypi.org</code>, công bố 11/12/2024):</strong> Tháng 12/2024, kẻ tấn công lợi dụng workflow GitHub Actions và token PyPI của gói phổ biến <code>ultralytics</code> (ảnh hưởng các bản <code>8.3.41</code>, <code>8.3.42</code>, <code>8.3.45</code>, <code>8.3.46</code>), chứng minh chỉ một lệnh <code>npm install</code> hay <code>pip install</code> cũng đủ chạy mã độc tức thì trên máy lập trình viên. Kẻ xấu nhắm vào ứng viên tìm việc remote quốc tế dùng đúng chiêu này: giả làm recruiter trên LinkedIn/Telegram gửi repo GitHub riêng có script <code>postinstall</code> hoặc gói độc hại đánh cắp khoá SSH, cookie trình duyệt, tệp <code>.env</code> và ví tiền điện tử. <em>Cách phòng cụ thể:</em> kiểm tên miền email chính thức của công ty, đọc kỹ <code>package.json</code> / <code>pyproject.toml</code> trước khi cài, và chạy mọi repo bài test chưa xác minh bên trong máy ảo dùng một lần (disposable VM), GitHub Codespace hoặc container cô lập — <strong>tuyệt đối không</strong> chạy trên máy cá nhân đang giữ khoá thật.</li>
  <li><strong>Bài học mẫu từ <code>notes.example</code> (<code>02/05/2026</code>):</strong> Ngay cả khi không có hacker, việc chạy dev/test trên máy cá nhân đang chứa khoá Cloudflare R2 thật từng làm rơi 64 tệp rác lên bucket production và bắn email báo cáo thật ra ngoài khiến hàng chục thư bị trả về — buộc phải dựng "hộp cát" lưu trữ &amp; email bắt buộc. Khi làm remote xuyên biên giới, trộn máy cá nhân (chứa mã nguồn và khoá của <code>notes.example</code> / <code>TaskHub</code>) với dự án công ty vừa dễ rò rỉ dữ liệu vừa dễ gây tranh chấp sở hữu trí tuệ. Luôn yêu cầu máy công ty riêng hoặc tách hẳn hồ sơ hệ điều hành + ký phụ lục <em>Prior Inventions</em> trước khi bắt đầu.</li>
  <li><strong>Cò "bao đậu visa / làm nhanh EP" và lừa đảo thu phí trước:</strong> Không một hãng công nghệ khu vực hay big tech chân chính nào bắt ứng viên chuyển tiền cho đại lý bên thứ ba để lo Employment Pass, kiểm tra lý lịch hay mua laptop — và làm việc trên visa du lịch "trong lúc chờ giấy tờ" vi phạm luật xuất nhập cảnh, có thể bị cấm nhập cảnh nhiều năm. Luôn đối chiếu quy trình bảo lãnh trực tiếp trên trang chính phủ chính thức (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>) và qua hãng luật di trú chính thức của công ty.</li>
</ul></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin số lương truyền miệng trên diễn đàn hoặc "kinh nghiệm làm visa của anh họ bạn" thay vì hợp đồng và trang chính phủ.</strong> Ngưỡng xét duyệt visa, hệ thống điểm, hiệp định tránh đánh thuế hai lần và chính sách cấp thêm cổ phiếu thay đổi hằng năm. Chép lại một bài diễn đàn năm 2023 — hoặc coi một dòng tự khai trên <code>levels.fyi</code> là khung lương chắc chắn — sẽ dẫn tới tính sai offer và vỡ lịch chuyển vùng. Chỉ xem dữ liệu cộng đồng như bối cảnh tham khảo thô, không bao giờ coi là quy định chính thức.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở big tech và các công ty sản phẩm khu vực bài bản (theo trang quy trình tuyển dụng chính thức của Amazon, Google và Microsoft), con số offer không phải do trưởng nhóm tự nghĩ ra ngay trong cuộc gọi:</p>
<ul>
  <li><strong>Khung lương theo cấp bậc &amp; hội đồng đãi ngộ độc lập:</strong> Kết quả các vòng phỏng vấn chốt ra một cấp bậc đề xuất (xem <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-1-8-cap-bac">Bài 1.8</a>). Một bộ phận đãi ngộ riêng ghép Base, Bonus, Sign-on và RSU trong dải của cấp bậc đó. Recruiter là người đứng ra trình hồ sơ giúp bạn với hội đồng — không phải đối thủ — nên họ cần dữ kiện cụ thể và trung thực (offer văn bản cạnh tranh có thật, thưởng/cổ phiếu cũ sắp mất hoặc hố thuế chuyển vùng) để xin ngoại lệ.</li>
  <li><strong>Offer có điều kiện &amp; đơn vị thẩm tra độc lập:</strong> Thư mời đã ký luôn ghi rõ điều kiện đi kèm là đạt kiểm tra lý lịch, xác minh bằng cấp/kinh nghiệm và — với vị trí chuyển vùng — được cơ quan chính phủ duyệt giấy phép lao động thông qua hãng luật di trú bên ngoài. Vì vậy kỹ sư có kinh nghiệm luôn xem bước bấm ký là "Bước 1 của ca chuyển đổi" và chỉ nộp đơn nghỉ sau khi có email xác nhận đạt bằng văn bản.</li>
  <li><strong>Kỷ luật chuyển việc giống hệt kỷ luật vận hành hệ thống:</strong> Trên <code>notes.example</code>, những sự cố mẫu — như dựng nhầm Dockerfile nền Alpine/musl ngày <code>10/03/2026</code> làm API 502 khoảng bảy phút, hay đẩy nhánh <code>HEAD</code> đang chạy ngày <code>15/04/2026</code> làm lọt 19 commit chưa deploy — đã dạy Minh phải chốt đúng mã commit (SHA) và kiểm tra sau deploy (smoke-test). Hãy chuyển việc theo đúng kỷ luật đó: chốt từng điều khoản bằng văn bản, đối chiếu từng mốc ngày lý lịch với giấy tờ thật, và chạy đủ 4 cổng bàn giao trước ngày làm việc cuối cùng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Recruiter, trưởng nhóm và kỹ sư senior thường đặt các câu hỏi xoay quanh đãi ngộ, tiến độ và bàn giao theo từng cấp độ:</p>
<ol>
  <li><strong>Intern / OJT — "Em kỳ vọng mức trợ cấp thế nào, và điều gì quan trọng nhất khi em chọn nơi thực tập?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Với kỳ thực tập, ưu tiên hàng đầu của em là được chạm vào hệ thống chạy thật, nhận review code chặt chẽ và rèn kỹ năng để sẵn sàng cho vị trí chính thức — giống cách em đang tự vận hành web cá nhân và làm đồ án nhóm. Không biết anh/chị có thể chia sẻ khoảng trợ cấp tiêu chuẩn cho vị trí này không ạ?"
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu em có hai offer — một nơi trợ cấp cao hơn nhưng chủ yếu bảo trì việc nhỏ, còn một nơi thấp hơn một chút nhưng làm trực tiếp backend/DevOps cốt lõi — em chọn thế nào?"
    <br /><em>Lỗi hay gặp:</em> đọc đại một con số cao chép từ diễn đàn nước ngoài, hoặc nói "bao nhiêu cũng được" mà không nêu được tiêu chí học việc rõ ràng.</li>
  <li><strong>New Grad / Fresher — "Hiện bạn có đang phỏng vấn nơi nào khác hoặc giữ offer nào không?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Dạ có, em đang ở vòng cuối với một công ty khác và dự kiến có kết quả tuần tới. Đội bên mình là một trong những lựa chọn ưu tiên hàng đầu của em vì bài toán kỹ thuật rất hợp, nên em sẽ cập nhật minh bạch ngay nếu có hạn chót thực tế phát sinh."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu thứ Sáu này bên anh gửi offer, em cần bao lâu để chốt quyết định?"
    <br /><em>Lỗi hay gặp:</em> thổi phồng một buổi sàng lọc CV đầu tiên thành "sắp có offer cuối", hoặc hứa ký trong 24 giờ trong khi vẫn còn lịch vòng cuối nơi khác.</li>
  <li><strong>1–2 năm kinh nghiệm (Khu vực / Chuyển vùng) — "Bạn đề nghị điều chỉnh thêm sign-on hoặc gói chuyển vùng — bạn có thể giải thích cơ sở tính toán không?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Em cảm ơn anh/chị đã lắng nghe. Khi bóc tách dòng tiền 4 năm, gói chuyển vùng Năm 1 chưa bù thuế và có điều khoản hoàn trả toàn bộ số trước thuế trong 18 tháng, còn lịch mở khoá RSU chỉ trả 10% ở Năm 1. Em cũng đang giữ một offer văn bản khác có tiền mặt Năm 1–2 cao hơn. Nếu bên mình hỗ trợ bù thuế chuyển vùng hoặc thêm một khoản sign-on đệm cho Năm 2, em có thể ký xác nhận ngay."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Nếu hội đồng chỉ nhích được một đòn bẩy — nhích nhẹ lương cơ bản hoặc tăng sign-on — bạn ưu tiên cái nào và vì sao?"
    <br /><em>Lỗi hay gặp:</em> nói chung chung "em thấy mình xứng đáng hơn" mà không có bảng dòng tiền 4 năm, hoặc bịa ra một offer cạnh tranh không có thật.</li>
  <li><strong>3+ năm (Xuyên biên giới / Remote) — "Bạn quản lý các dự án cá nhân có sẵn như <code>notes.example</code> thế nào, và bao lâu nữa bạn có thể bắt đầu thực tế?"</strong>
    <br /><em>Câu trả lời mẫu ngắn:</em> "Thứ nhất, em sẽ liệt kê rõ các dự án cá nhân có sẵn — như <code>notes.example</code> và <code>TaskHub</code> — vào phụ lục Prior Inventions chuẩn, chỉ bảo trì ngoài giờ trên máy cá nhân riêng và giữ hoàn toàn tách biệt khỏi tài sản trí tuệ hay thiết bị công ty. Thứ hai, về ngày bắt đầu, em chỉ nộp đơn nghỉ sau khi kiểm tra lý lịch và giấy phép lao động có xác nhận đạt bằng văn bản, rồi đi hết thời gian báo trước theo hợp đồng kèm tài liệu bàn giao chỉn chu — nên mốc khoảng 95–100 ngày sẽ giúp cả hai bên có Day 1 chắc chắn, không trễ hẹn phút chót."
    <br /><em>Câu hỏi đào sâu "vì sao":</em> "Trong hai tuần bàn giao cuối cùng, danh sách kiểm tra của bạn gồm những gì?"
    <br /><em>Lỗi hay gặp:</em> giấu dự án cá nhân đang chạy rồi mới nhắc sau khi ký (gây xung đột IP), hoặc lạc quan hứa 30 ngày vào làm cho một vị trí cần xin giấy phép lao động nước ngoài.</li>
</ol>

<h3>🛠 Mốc dự án 9 — Bảng so sánh Offer giả định, Bộ Email Thương lượng &amp; Bảng kiểm Quốc tế</h3>
<p>Ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-0-8-bat-dau-tai-day">Bài 0.8</a>, bạn đã đăng ký Track mục tiêu (A, B, C, D hoặc E) cho dự án xuyên suốt <strong>Bộ hồ sơ big tech của bạn</strong>, và ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-8-4-lab">Mốc 8</a> bạn đã hoàn thiện bộ bản ghi âm tiếng Anh. <strong>Mốc 9</strong> xây dựng trọn lớp năng lực tài chính, thương lượng, thủ tục sau khi ký và làm việc xuyên biên giới — nối thẳng sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chương 10 (Bậc thang nhiều năm)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-1-ho-so">Chương 12 (Bộ hồ sơ hoàn chỉnh)</a>.</p>

<table>
  <thead>
    <tr><th>Track đã đăng ký (từ Bài 0.8)</th><th>Cặp Offer giả định cần mô hình hoá (100% giả định)</th><th>Trọng tâm của Mốc 9</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — Backend / Fullstack New Grad</strong></td><td>Công ty sản phẩm VN (Local Entity) vs SDE Khu vực Singapore (RSU dồn về sau + EP)</td><td>Tiết kiệm ròng 4 năm, toán cliff RSU, email thương lượng tiếng Anh lịch sự, tách <code>LabFlow</code>/<code>notes.example</code> khỏi mục việc trả lương</td></tr>
    <tr><td><strong>Track B — DevOps / SRE / Cloud</strong></td><td>Vị trí Cloud/Ops VN vs SRE Khu vực chuyển vùng (có clawback chuyển vùng)</td><td>Đệm ngày bắt đầu P90, runbook bàn giao 4 cổng sạch bí mật (không lộ token/IP), Prior Inventions cho hạ tầng cá nhân</td></tr>
    <tr><td><strong>Track C — Product AI / ML Engineer</strong></td><td>AI sản phẩm VN vs Offer AI/ML Khu vực (nhiều RSU) vs Nhà thầu EU</td><td>Biến động RSU P10–P90, chi phí ẩn nhà thầu &amp; giờ UTC, phụ lục Prior Inventions cho cổng LLM <code>notes.example</code> &amp; <code>TaskHub</code></td></tr>
    <tr><td><strong>Track D — Remote Quốc tế / Chuyển vùng</strong></td><td>Cả 3 mô hình: Nội địa VN vs Chuyển vùng SG/JP/DE vs Nhà thầu/EOR nước ngoài</td><td>Cổng chính phủ chính thức (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>), điểm hoà vốn EOR vs Contractor, quy tắc máy ảo VM</td></tr>
    <tr><td><strong>Track E — Tự chọn</strong></td><td>Tối thiểu 2 offer giả định khớp đúng khu vực và cấp bậc mục tiêu của bạn</td><td>Đạt đủ 7 chốt Mốc 9 với nhãn giả định rõ ràng, không bịa mức lương thật của bất kỳ hãng nào</td></tr>
  </tbody>
</table>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Chốt 1–2</span><span class="lz-t">Kiểm toán 4 năm giả định</span><span class="lz-d">Track hợp lệ (A–E), ≥2 offer ghi rõ <code>isHypothetical=true</code> đủ 4 ngăn TC, kèm tiết kiệm ròng theo sức mua, cliff/biến động RSU, hố thuế và ghi chú cổng thuế chính phủ.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 3</span><span class="lz-t">Bộ Email Tiếng Anh trung thực</span><span class="lz-d">Đủ 3 email gia hạn hạn chót, thương lượng dựa trên số liệu và từ chối lịch sự với <code>bluffFree=true</code>, <code>honestCompetingOnly=true</code> và vượt qua bộ quét lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 4–5</span><span class="lz-t">Kho hồ sơ, P90 &amp; Nghỉ việc sạch</span><span class="lz-d">Kho giấy tờ nghề nghiệp đầy đủ, tách dự án cá nhân khỏi việc trả lương, ≥2 người tham chiếu đã xin phép, lịch P90, chỉ nghỉ sau khi có văn bản đạt và runbook sạch khoá.</span></div>
  <div class="lz-step"><span class="lz-k">Chốt 6–7</span><span class="lz-t">Cổng chính phủ, IP &amp; An toàn</span><span class="lz-d">≥2 URL trang chính phủ chính thức (không tin diễn đàn), tính giờ UTC, so EOR vs Nhà thầu, danh sách Prior Inventions, tách máy làm việc và cô lập repo lạ trong VM.</span></div>
</div>

<p>Chạy bộ kiểm tự động 7 chốt <code>chay/pvbt-9-6-lab/05-milestone9-validator.mjs</code> với tệp JSON Mốc 9 của bạn (sao chép khung JSON từ <code>validSample</code> trong tệp validator, lưu thành <code>milestone9-pack.json</code> rồi truyền làm tham số CLI; chạy không tham số sẽ chấm 2 mẫu demo có sẵn):</p>
<pre><code class="language-javascript">// chay/pvbt-9-6-lab/05-milestone9-validator.mjs (trích đoạn 7 chốt kiểm + nhận tham số CLI)
import fs from 'node:fs';

const VALID_TRACKS = new Set(['A', 'B', 'C', 'D', 'E']);
const OFFICIAL_PORTALS = ['mom.gov.sg', 'isa.go.jp', 'make-it-in-germany.com'];
const SECRET_LEAK_RE =
  /&#92;b(sk-(?:live|proj)-[a-z0-9_-]+|ghp_[a-z0-9]{10,}|password&#92;s*[:=]&#92;s*&#92;S+|api_key&#92;s*[:=]&#92;s*&#92;S+|10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/i;

export function validateMilestone9(pack) {
  const issues = [];
  let passedChecks = 0;
  // Chốt 1: Track hợp lệ (A-E) + &gt;=2 offer 4 năm ghi rõ isHypothetical=true
  // Chốt 2 (9.1+9.2): Sức mua, cliff/biến động RSU, hố khấu trừ thuế, ghi chú cổng thuế chính phủ
  // Chốt 3 (9.3): Đủ 3 email DEADLINE_EXT + POLITE_NEGOTIATE + POLITE_DECLINE, bluffFree=true, linterPassed=true
  // Chốt 4 (9.4): Kho giấy tờ + tách dự án cá nhân + &gt;=2 người tham chiếu đã đồng ý
  // Chốt 5 (9.4): Lịch ngày bắt đầu P90 + resignOnlyAfterWrittenClearance=true + bàn giao sạch bí mật
  // Chốt 6 (9.5): &gt;=2 cổng chính phủ + noForumVisaAdvice=true + giờ giao nhau UTC + so EOR vs Nhà thầu
  // Chốt 7 (9.5): &gt;=1 dự án Prior Inventions + separateWorkDevicePolicy=true + untrustedTestRepoIsolatedInVm=true
  return { passedChecks, totalChecks: 7, ok: passedChecks === 7 &amp;&amp; issues.length === 0, issues };
}

// CLI: truyền milestone9-pack.json để chấm hồ sơ của bạn; bỏ trống để chạy brokenSample &amp; validSample
const inputPath = process.argv[2];
if (inputPath) {
  const pack = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const res = validateMilestone9(pack);
  // In PASS: 7/7 checks passed hoặc FAIL kèm từng chốt còn thiếu (exitCode = 1)
}</code></pre>
<p>Output chạy thật của <code>node chay/pvbt-9-6-lab/05-milestone9-validator.mjs</code> (chế độ demo không tham số trên macOS arm64, Node.js v26.8.1; truyền thêm <code>milestone9-pack.json</code> để chấm chính tệp của bạn):</p>
<div class="out">BROKEN SAMPLE: FAIL: 8 issue(s) found (0/7 checks passed)
  - Gate 1: track must be one of A, B, C, D, E
  - Gate 1: need &gt;=2 hypothetical 4-year offers with isHypothetical=true and all 4 TC buckets
  - Gate 2: complete purchasing-power savings, RSU cliff/volatility, withholding gap, and official tax portal note
  - Gate 3: include DEADLINE_EXT, POLITE_NEGOTIATE, POLITE_DECLINE emails with bluffFree=true and linterPassed=true
  - Gate 4: verify Career Document Vault, separate personal projects (notes.example/LabFlow), and &gt;=2 consented references
  - Gate 5: plan P90 start date, enforce resignOnlyAfterWrittenClearance=true, and keep handover runbook free of secrets
  - Gate 6: cite &gt;=2 official government portals (mom.gov.sg / isa.go.jp / make-it-in-germany.com), timezone overlap, and EOR vs Contractor math
  - Gate 7: list &gt;=1 prior invention (e.g. notes.example, TaskHub), enforce separate work device, and isolate recruiter test repos in a VM/container
VALID SAMPLE: PASS: 7/7 checks passed — Milestone 9 kit is verified and ready for Chapter 10.</div>

<div class="callout ok"><p><strong>🎯 Mốc dự án 9 Đạt khi:</strong></p>
<ul>
  <li>Thư mục repo <code>milestone-9-offer-kit/</code> chứa bảng so sánh 4 năm giả định, bộ 3 email tiếng Anh đã qua quét lỗi, bảng kiểm Kho giấy tờ nghề nghiệp, mẫu runbook bàn giao 1 trang sạch bí mật, danh sách Prior Inventions và ghi chú cổng chính phủ chính thức.</li>
  <li>Chạy <code>node chay/pvbt-9-6-lab/05-milestone9-validator.mjs milestone9-pack.json</code> trên chính tệp <code>milestone9-pack.json</code> của bạn (sao chép và điền từ khung <code>validSample</code> trong tệp validator) in ra <code>PASS: 7/7 checks passed</code>.</li>
  <li>Tuyệt đối không bịa mức lương thật của bất kỳ hãng nào, không lộ khoá/giấy tờ cá nhân thật và không chép lời hứa visa truyền miệng từ diễn đàn.</li>
</ul>
<p><strong>Nộp bài:</strong> Commit/tag <code>milestone-9</code> vào repo ôn phỏng vấn của bạn, lưu ảnh chụp output bộ kiểm, rồi bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-7-quiz">Bài 9.7 (Kiểm tra Chương 9)</a>, <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chương 10 (Bậc thang nhiều năm)</a> và <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-12-3-ke-hoach">Bài 12.3 (Kế hoạch 90 ngày)</a>. Bạn cũng có thể đối chiếu thêm trên lộ trình <a href="/roadmap/backend">Backend</a>, <a href="/roadmap/devops">DevOps</a> hoặc <a href="/roadmap/ai-engineer">AI Engineer</a>.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ đối chiếu với lời giải tham khảo dưới đây <em>sau khi</em> bạn đã tự tay sửa cả hai tệp khởi đầu.</p>

<h4>Phần 1 — Toán tính tay kiểm chứng + Bộ mô hình Python/NumPy Offer, RSU, EV &amp; Lịch P90 đã vá</h4>
<p>Trước khi đọc code, hãy tự tính tay cả bốn công thức cốt lõi Chương 9 với bộ số nhỏ minh bạch (100% số giả định):</p>
<ul>
  <li><strong>Công thức A (9.1 + 9.2) — Tiết kiệm ròng 4 năm, Cú tụt tiền mặt Năm 2, Hố thuế RSU &amp; Lỗ Clawback:</strong>
    <br /><em>Liên tưởng đời thường:</em> Đếm đúng số tiền còn bỏ vào ống heo mỗi năm sau khi trả tiền nhà và thuế — tuyệt đối không đếm trái cây năm sau chưa hái thành tiền mặt hôm nay.
    <br /><em>Tính tay nhỏ (<code>SG-RELOC-B</code>):</em>
    <br />— Tiền mặt chắc chắn Năm 1 = <code>$84.000 + $8.400 + $14.000 + $9.000 = $115.400</code>; Tiền mặt chắc chắn Năm 2 = <code>$84.000 + $8.400 = $92.400</code> ⇒ cú tụt Năm 2 = <code>(92.400 − 115.400) / 115.400 = -19,93%</code>.
    <br />— Tổng tiền mặt 4 năm = <code>$115.400 + 3 × $92.400 = $392.600</code>. Gói RSU ban đầu = <code>$72.000</code> (10/20/35/35); chồng tầng refresher từ Năm 2 = <code>$0 + $4.000 + $8.000 + $12.000 = $24.000</code> ⇒ tổng cổ phiếu khi giá đi ngang = <code>$96.000</code>. Tổng thu nhập 4 năm trước thuế = <code>$488.600</code>; sau thuế giả định <code>12%</code> (<code>× 0,88</code>) = <code>$429.968</code>; trừ 4 năm sinh hoạt (<code>4 × $36.000 = $144.000</code>) = <strong><code>$285.968</code></strong>. Nếu cổ phiếu giảm <code>-40%</code>, phần cổ phiếu còn <code>$57.600</code> ⇒ tiết kiệm ròng 4 năm tụt còn <strong><code>$252.176</code></strong>.
    <br />— Hố khấu trừ thuế RSU Năm 1 (mặc định giữ <code>22%</code> so với bậc thuế biên <code>32%</code> trên <code>$7.200</code> vest Năm 1): <code>$7.200 × (0,32 − 0,22) = $720</code> phải bù cuối năm. Ở bài kiểm clawback chuyển vùng, gói <code>$9.000</code> không bù thuế bị khấu trừ/đánh thuế theo mức giả định <code>20%</code> trên khoản trả một cục (tách riêng với thuế hiệu dụng bình quân 4 năm <code>12%</code> ở trên) nên chỉ còn <code>$7.200</code> vào tay; nghỉ trước Tháng 18 theo điều khoản hoàn trả trước thuế phải trả đủ <code>$9.000</code> ⇒ lỗ tiền túi <strong><code>-$1.800</code></strong>!
    <br /><em>Ký hiệu chuẩn:</em> <code>S<sub>4yr</sub> = Σ<sub>y=1..4</sub> [ (Cash<sub>y</sub> + Equity<sub>y</sub> · m<sub>stock</sub>) · (1 − τ) − C<sub>live</sub> ]</code> (trong đó <code>τ</code> là thuế suất hiệu dụng giả định, <code>C<sub>live</sub></code> là chi phí sống/năm).</li>
  <li><strong>Công thức B (9.5) — Giá trị thực trước thuế của Nhà thầu &amp; Giờ giao nhau UTC:</strong>
    <br /><em>Liên tưởng đời thường:</em> Tiền cước mỗi ngày của tài xế chạy ngoài nghe cao hơn lương tài xế công ty cho tới khi bạn trừ ngày nghỉ ốm không lương, tiền xăng, bảo hiểm và phí chuyển khoản.
    <br /><em>Tính tay nhỏ (<code>EU-CONTRACT-C</code>):</em>
    <br />— Tỉ lệ ngày có thu nhập = <code>(260 − 24) / 260 = 236 / 260 ≈ 0,9077</code>. Doanh thu thực xuất hoá đơn = <code>$72.000 × (236 / 260) = $65.353,85</code>. Trừ <code>2,0%</code> phí FX (<code>$1.307,08</code>) và <code>$2.400</code> máy móc/bảo hiểm = <strong><code>$61.646,77</code></strong> (giảm <code>-14,38%</code> so với con số ngoài bìa!). Để ngang giá trị trước thuế <code>$72.000</code>, giá hợp đồng nhà thầu cần đạt <code>($72.000 + $2.400) / (0,907692 × 0,98) = $83.638,88</code>.
    <br />— Giờ giao nhau với Berlin mùa đông (<code>UTC+1</code>, 09:00–18:00 = <code>08:00–17:00 UTC</code>) từ Việt Nam (<code>UTC+7</code>, 09:00–18:00 = <code>02:00–11:00 UTC</code>): <code>min(11, 17) − max(2, 8) = 11 − 8 = 3,0 giờ</code> (và <code>4,0 giờ</code> vào mùa hè Berlin <code>UTC+2</code>).
    <br /><em>Ký hiệu chuẩn:</em> <code>V<sub>eff</sub> = G · ((D<sub>tot</sub> − D<sub>off</sub>) / D<sub>tot</sub>) · (1 − f<sub>fx</sub>) − C<sub>ovh</sub></code>; <code>O<sub>sync</sub> = max(0, min(u<sub>1,A</sub>, u<sub>1,B</sub>) − max(u<sub>0,A</sub>, u<sub>0,B</sub>))</code>.</li>
  <li><strong>Công thức C (9.3) — Giá trị kỳ vọng thương lượng (Lịch sự bằng offer thật vs Bịa offer giả):</strong>
    <br /><em>Liên tưởng đời thường:</em> Tung đồng xu sấp ăn <code>$10</code> ngửa mất <code>$1</code> hoàn toàn khác với ván cược ăn <code>$16</code> nhưng thua thì mất trắng cả ví tiền.
    <br /><em>Tính tay nhỏ (giá trị nâng cấp offer đang đặt cược <code>L = $45.000</code>):</em>
    <br />— Hỏi lịch sự có offer thật (<code>50%</code> tăng <code>+$10.000</code>, <code>1%</code> rủi ro rút offer): <code>E[Δ] = 0,50 × 10.000 − 0,01 × 45.000 = 5.000 − 450 = +$4.550</code>.
    <br />— Bịa offer giả (<code>35%</code> tăng <code>+$16.000</code>, <code>30%</code> rủi ro bị phát hiện và rút offer): <code>E[Δ] = 0,35 × 16.000 − 0,30 × 45.000 = 5.600 − 13.500 = -$7.900</code>!
    <br /><em>Ký hiệu chuẩn:</em> <code>E[Δ] = p<sub>gain</sub> · Gain − p<sub>rescind</sub> · Loss</code>.</li>
  <li><strong>Công thức D (9.4) — Ngày bắt đầu nối tiếp an toàn (Đệm phân vị P90):</strong>
    <br /><em>Liên tưởng đời thường:</em> Đặt chuyến bay nối tiếp quốc tế theo hàng chờ hải quan lúc đông nhất (90% số lần đều kịp), không bao giờ tính theo chiều thứ Ba vắng khách.
    <br /><em>Tính tay nhỏ:</em> Tổng mốc phổ biến = <code>16 (BG) + 26 (EP) + 30 (Báo trước) + 7 (Đệm) = 79 ngày</code>; vì đuôi trễ của kiểm tra lý lịch và giấy phép lao động lệch phải (tới <code>28</code> và <code>52</code> ngày), 4.000 lượt chạy NumPy đẩy P50 lên <code>85,0 ngày</code> và P90 lên <strong><code>97,5 ngày</code></strong> (trễ mốc <code>≤ 60 ngày</code> trong <code>100,0%</code> lượt chạy).
    <br /><em>Ký hiệu chuẩn:</em> <code>T<sub>safe</sub> = T<sub>bg</sub> + T<sub>ep</sub> + T<sub>notice</sub> + T<sub>buf</sub></code>.</li>
</ul>

<pre><code class="language-python"># chay/pvbt-9-6-lab/03-solution-offer-math.py (các hàm cốt lõi đã vá)
import numpy as np

def compute_contractor_effective_pretax(
    headline_annual, total_workdays=260, unpaid_days=24, gear_insurance=2400.0, fx_fee_pct=0.02
):
    paid_ratio = (total_workdays - unpaid_days) / float(total_workdays)
    billable_gross = headline_annual * paid_ratio
    fx_fee = billable_gross * fx_fee_pct
    effective_pretax = billable_gross - fx_fee - gear_insurance
    breakeven_headline = (headline_annual + gear_insurance) / (paid_ratio * (1.0 - fx_fee_pct))
    return {
        "paid_ratio": round(paid_ratio, 4),
        "effective_pretax": round(effective_pretax, 2),
        "pct_drop": round((effective_pretax - headline_annual) / headline_annual * 100.0, 2),
        "breakeven_headline": round(breakeven_headline, 2),
    }

def compute_timezone_overlap_hours(
    vn_start=9.0, vn_end=18.0, vn_utc=7.0, target_start=9.0, target_end=18.0, target_utc=8.0
):
    vn_u0, vn_u1 = vn_start - vn_utc, vn_end - vn_utc
    tg_u0, tg_u1 = target_start - target_utc, target_end - target_utc
    return round(float(max(0.0, min(vn_u1, tg_u1) - max(vn_u0, tg_u0))), 2)

def compute_negotiation_ev(p_gain, gain_amt, p_rescind, rescind_loss):
    return round(float(p_gain * gain_amt - p_rescind * rescind_loss), 2)

# Monte Carlo (seed=42, N=4.000): hệ số cổ phiếu log-normal (mu=0.05, sigma=0.35)
# + tam giác BG(10,16,28) + tam giác EP(14,26,52) + báo trước(30) + đệm(7)
# Tệp đầy đủ chạy thật: chay/pvbt-9-6-lab/03-solution-offer-math.py</code></pre>
<p>Output chạy thật của <code>.venv/bin/python chay/pvbt-9-6-lab/03-solution-offer-math.py</code> (đo trên máy soạn macOS arm64, Python 3.14.6, NumPy 2.5.2, một lần chạy — máy bạn sẽ khác):</p>
<div class="out">=== SOLUTION OFFER, RSU, EV &amp; TIMELINE MATH (HYPOTHETICAL NUMBERS) ===
9.1/9.2 VN-PROD-A 4-yr net savings:      $116,736.00 (Y1=$29,184/yr, stable 0.0% cash drop)
9.1/9.2 SG-RELOC-B 4-yr net savings:     $285,968.00 (Y1 cash=$115,400 -&gt; Y2 cash=$92,400, drop=-19.93%)
9.2     SG-RELOC-B Bear (-40% stock):    $252,176.00 (RSU+refresher Y1=$7,200, Y4=$37,200 at flat)
9.1/9.2 Tax/Clawback Traps:              RSU Y1 withhold gap=$720 | Reloc early-exit pocket loss=-$1,800
9.5     EU-CONTRACT-C Effective PreTax:  $61,646.77 (-14.38% vs $72k) | Breakeven headline=$83,638.88 | 4-yr net savings=$161,599.00
9.5     Timezone Overlap (VN UTC+7):     SG=8.0h | Berlin Winter=3.0h | Berlin Summer=4.0h
9.3     Negotiation EV (Exact vs Sim):   Polite Real=+$4,550 (sim +$4,459, rescinds=41/4000) | Bluff Fake=-$7,900 (sim -$7,494, rescinds=1165/4000)
9.4     SG Start-Date Safe Timeline:     P50=85.0d | P90=97.5d | Miss &lt;=60d=100.0% | Fit &lt;=100d=93.8%
--- 4-Year Net Savings Comparison (ASCII Chart, Hypothetical USD, N=4,000 seed=42) ---
  VN-PROD-A (Fixed)      | ##########                   | $116,736
  EU-CONTRACT-C (Adj)    | ##############               | $161,599
  SG-RELOC-B (P10 Bear)  | ######################       | $254,106
  SG-RELOC-B (P50 Med)   | ########################     | $284,998
  SG-RELOC-B (P90 Bull)  | ############################ | $330,864
SG-RELOC-B beats EU-CONTRACT-C in 100.0% of 4,000 runs.
Unit tests: OK 10/10 assertions passed in 18.70 ms (macOS arm64, Python 3.14.6, NumPy 2.5.2)</div>

<p>Đoạn mã vẽ biểu đồ tuỳ chọn bằng <code>matplotlib</code> cho máy cá nhân (đoạn này không chạy trong bài — máy soạn không có <code>matplotlib</code>; trên máy bạn chạy <code>uv add matplotlib</code> hoặc <code>pip install matplotlib</code> rồi chạy để vẽ ảnh từ đúng bộ số P10/P50/P90 đã kiểm ở demo NumPy phía trên):</p>
<pre><code class="language-python"># Biểu đồ tuỳ chọn chạy trên máy cá nhân (cài trước: uv add matplotlib)
import matplotlib.pyplot as plt

labels = ["VN-PROD-A", "EU-CONTRACT-C", "SG P10 Bear", "SG P50 Med", "SG P90 Bull"]
values = [116736, 161599, 254106, 284998, 330864]  # USD giả định từ demo NumPy
plt.figure(figsize=(8, 4))
plt.barh(labels, values)
plt.xlabel("Tiết kiệm ròng 4 năm giả định (USD)")
plt.title("Lab Chương 9 — So sánh tiết kiệm ròng 4 năm có tính rủi ro")
plt.tight_layout()
plt.savefig("milestone9-offer-comparison.png", dpi=150)</code></pre>

<h4>Phần 2 — Động cơ Node.js Kiểm toán Điều khoản, Email, Sau khi ký &amp; Quốc tế đã vá</h4>
<pre><code class="language-javascript">// chay/pvbt-9-6-lab/04-solution-offer-compliance-auditor.mjs (các luật cốt lõi đã vá)
const OFFICIAL_GOV_DOMAINS = [
  'mom.gov.sg', 'isa.go.jp', 'make-it-in-germany.com', 'uscis.gov',
  'iras.gov.sg', 'irs.gov', 'gdt.gov.vn', 'nta.go.jp',
];
const SECRET_LEAK_RE =
  /&#92;b(sk-(?:live|proj)-[a-z0-9_-]+|ghp_[a-z0-9]{10,}|password&#92;s*[:=]&#92;s*&#92;S+|api_key&#92;s*[:=]&#92;s*&#92;S+|10&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}&#92;.&#92;d{1,3}|192&#92;.168&#92;.&#92;d{1,3}&#92;.&#92;d{1,3})&#92;b/i;

// Sửa A: gắn cờ Y2_CASH_DROP(&lt;=-10%), BACK_LOADED_RSU_Y1(&lt;=15%), FULL_GROSS_RELOC_CLAWBACK_NO_GROSSUP, RSU_UNDERWITHHOLDING_GAP(&gt;=5%)
// Sửa B: chặn CRITICAL_COMPETING_OFFER_BLUFF &amp; HOSTILE_ULTIMATUM; thưởng mở lời ấm áp + đề nghị cụ thể
// Sửa C: chặn CRITICAL_RESIGNED_BEFORE_WRITTEN_CLEARANCE, PERSONAL_PROJECT_MISCLASSIFIED_AS_EMPLOYER, CRITICAL_SECRET_LEAK_IN_HANDOVER
// Sửa D: dừng NO_OFFICIAL_GOVERNMENT_SOURCE, CRITICAL_ILLEGAL_TOURIST_VISA_WORK, MISSING_PRIOR_INVENTIONS_CARVEOUT, CRITICAL_UNTRUSTED_REPO_ON_PERSONAL_MACHINE
// Tệp đầy đủ chạy thật: chay/pvbt-9-6-lab/04-solution-offer-compliance-auditor.mjs</code></pre>
<p>Output chạy thật của <code>node chay/pvbt-9-6-lab/04-solution-offer-compliance-auditor.mjs</code> (đo trên máy soạn macOS arm64, Node.js v26.8.1, một lần chạy):</p>
<div class="out">=== SOLUTION OFFER &amp; POST-SIGN COMPLIANCE AUDITOR — Chapter 9 (9.1–9.5) ===
Fix A1 (SG-RELOC-B):   status=CLARIFY_AND_NEGOTIATE | flags=Y2_CASH_DROP(-19.9%), BACK_LOADED_RSU_Y1(10%), FULL_GROSS_RELOC_CLAWBACK_NO_GROSSUP, RSU_UNDERWITHHOLDING_GAP(10%)
Fix A2 (Clean Offer):  status=STANDARD_CLEAN | flags=0
Fix B1 (Bluff Email):  score=0/100 status=BLOCKED_BLUFF_AND_ULTIMATUM | flags=VAGUE_REQUEST, CRITICAL_COMPETING_OFFER_BLUFF, HOSTILE_ULTIMATUM
Fix B2 (Polite Email): score=100/100 status=READY_TO_SEND | flags=0
Fix C1 (Risky Exit):   status=BLOCKED_POST_SIGN_RISK | flags=5 (CRITICAL_RESIGNED_BEFORE_WRITTEN_CLEARANCE, PERSONAL_PROJECT_MISCLASSIFIED_AS_EMPLOYER, UNCONSENTED_REFERENCES)
Fix C2 (Clean Exit):   status=READY_FOR_CLEAN_EXIT | flags=0
Fix D1 (Risky Intl):   status=STOP_DO_NOT_SIGN | officialHits=0 | flags=NO_OFFICIAL_GOVERNMENT_SOURCE, CRITICAL_ILLEGAL_TOURIST_VISA_WORK, MISSING_PRIOR_INVENTIONS_CARVEOUT, CRITICAL_UNTRUSTED_REPO_ON_PERSONAL_MACHINE, MISSING_DEVICE_SEPARATION
Fix D2 (Clean Intl):   status=GREEN_VERIFIED | officialHits=2 | flags=0
Stress test: 5,000 full offer/email/exit/intl audits completed (blocked=5000/5000) in 6.51 ms (macOS arm64, Node v26.8.1)
Unit tests: OK 10/10 assertions passed</div>

<h4>Phần 3 — Tờ 1 trang Bộ Email Thương lượng Tiếng Anh &amp; Bảng kiểm Bàn giao Sạch</h4>
<p>Lưu sẵn bộ mẫu chữ gọn gàng này trong thư mục Mốc 9 để bạn không bao giờ phải ứng biến vội vàng những email quan trọng bằng tiếng Anh dưới áp lực thời gian:</p>
<pre><code class="language-text">=== EMAIL 1: XIN GIA HẠN HẠN CHÓT LỊCH SỰ (9.3) ===
Subject: Question regarding offer timeline — [Your Name]

Hi [Recruiter Name],
Thank you again for the offer and for the warm conversations with the team.
I am genuinely excited about the [Role] role. I am wrapping up one final loop
that I committed to earlier, and I want to make a thoughtful long-term decision.
Would it be possible to extend the decision deadline by [5 business days] to [Date]?
Thank you very much for your flexibility!
Best regards,
[Your Name]

=== EMAIL 2: THƯƠNG LƯỢNG TRUNG THỰC DỰA TRÊN SỐ LIỆU (9.1 + 9.2 + 9.3) ===
Subject: Follow-up on offer details — [Your Name]

Hi [Recruiter Name],
Thank you so much for sharing the written offer for [Role]. I really enjoyed
meeting the team and am very excited about joining.
As I reviewed the four-year breakdown alongside another written offer I hold,
I noticed two items that affect Year-1 and Year-2 cash flow: the relocation
lump sum is not tax grossed-up with an 18-month full-gross clawback, and equity
vests 10% in Year 1. Would there be flexibility on a relocation tax gross-up or
a Year-2 sign-on bridge so I can commit and sign right away?
Thank you for checking with the compensation team!
Best regards,
[Your Name]

=== EMAIL 3: TỪ CHỐI LỊCH SỰ KHÔNG ĐỐT CẦU (9.3) ===
Subject: Decision regarding [Role] offer — [Your Name]

Hi [Recruiter Name],
Thank you very much for the offer and for the time you and the team invested
throughout the interview process. After careful thought, I have decided to accept
another role that aligns more closely with my current career focus.
I truly appreciate everyone's kindness and hope our paths cross again in the future.
Best regards,
[Your Name]

=== BẢNG KIỂM SAU KÝ &amp; BÀN GIAO 4 CỔNG (9.4 + 9.5) ===
[ ] Cổng 1: Có văn bản ĐẠT kiểm tra lý lịch + ĐƯỢC DUYỆT giấy phép lao động rồi mới nộp đơn nghỉ.
[ ] Cổng 2: Kho giấy tờ khớp ngày/chức danh CV; notes.example &amp; LabFlow đặt trong mục Dự án cá nhân.
[ ] Cổng 3: Runbook bàn giao 1 trang có kiến trúc, bước deploy, TÊN biến bí mật (không mật khẩu trần).
[ ] Cổng 4: Đã ký phụ lục Prior Inventions; tách hẳn máy cá nhân &amp; xoay/thu hồi khoá SSH/API cũ.</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 (Độ nhạy biến động tỷ giá FX):</strong> Mở rộng <code>03-solution-offer-math.py</code> thêm biến ngẫu nhiên thứ hai mô phỏng tỷ giá SGD/USD hoặc EUR/USD dao động <code>±10%</code> qua 4.000 lượt chạy, rồi đo xem biên độ tiết kiệm P10–P90 mở rộng thêm bao nhiêu.</li>
  <li><strong>Thử thách 2 (Mốc chuyển giao năm tài chính):</strong> Thêm tham số vào <code>03-solution-offer-math.py</code> so sánh kịch bản gói chuyển vùng Năm 1 trả vào tháng 12 so với tháng 1, đồng thời liệt kê câu hỏi cần kiểm với chuyên gia thuế hoặc cổng chính phủ (<code>iras.gov.sg</code> / <code>gdt.gov.vn</code>).</li>
  <li><strong>Thử thách 3 (Bộ đối chiếu tự động CV vs Tờ khai lý lịch):</strong> Mở rộng <code>04-solution-offer-compliance-auditor.mjs</code> nhận vào JSON CV + JSON tờ khai background check và tự động gắn cờ mọi sai lệch ngày quá 30 ngày hoặc dự án cá nhân chưa đưa vào phụ lục <em>Prior Inventions</em>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>.venv/bin/python chay/pvbt-9-6-lab/01-starter-offer-math.py</code> và <code>node chay/pvbt-9-6-lab/02-starter-offer-compliance-auditor.mjs</code> để nhìn tận mắt cả 8 ảo ảnh lỗi.</li>
    <li>Nhân bản <code>03-solution-offer-math.py</code> với hai offer <em>giả định</em> đúng theo Track mục tiêu của bạn (ví dụ công ty sản phẩm VN so với Singapore hoặc Nhật/Đức), chạy thật và ghi lại tiết kiệm ròng 4 năm cùng mốc ngày bắt đầu P90.</li>
    <li>Dán bản nháp email thương lượng tiếng Anh của chính bạn vào hàm <code>auditNegotiationEmail()</code> trong <code>04-solution-offer-compliance-auditor.mjs</code> và sửa tới khi đạt <code>100/100 READY_TO_SEND</code>.</li>
    <li>Sao chép khung JSON từ <code>validSample</code> trong <code>chay/pvbt-9-6-lab/05-milestone9-validator.mjs</code> để tạo tệp <code>milestone9-pack.json</code> cá nhân (ghi rõ cờ <code>isHypothetical: true</code> và URL trang chính phủ chính thức), rồi chạy <code>node chay/pvbt-9-6-lab/05-milestone9-validator.mjs milestone9-pack.json</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Script Python bạn sửa qua trọn <code>OK 10/10</code> assert, email thương lượng tiếng Anh của bạn đạt <code>100/100 READY_TO_SEND</code>, và <code>05-milestone9-validator.mjs</code> in ra <code>PASS: 7/7 checks passed</code> cho bộ hồ sơ Mốc 9 của bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Total Compensation (Tổng đãi ngộ 4 năm)</span><span class="v">Tổng Lương cơ bản, Thưởng mục tiêu, Thưởng ký hợp đồng và Cổ phiếu mở khoá được tách theo từng năm thay vì gộp con số ngoài bìa gây hiểu nhầm.</span></div>
  <div class="kv"><span class="k">Back-Loaded Vesting &amp; Cliff (Mở khoá dồn về sau &amp; cửa ải năm đầu)</span><span class="v">Lịch mở khoá cổ phiếu trả tỷ lệ nhỏ ở Năm 1 (thường phải qua đủ 12 tháng đầu) và dồn phần lớn sang Năm 3–4.</span></div>
  <div class="kv"><span class="k">Sell-to-Cover Under-Withholding (Thiếu thuế khi bán cổ phiếu giữ lại)</span><span class="v">Khoản thuế còn thiếu cuối năm khi tỷ lệ khấu trừ mặc định lúc vest (vd 22%) thấp hơn bậc thuế biên thực tế của bạn.</span></div>
  <div class="kv"><span class="k">Full-Gross Clawback (Đòi lại toàn bộ số trước thuế)</span><span class="v">Điều khoản buộc bạn hoàn lại 100% tiền thưởng ký/chuyển vùng trước thuế nếu nghỉ sớm, dù tiền thuế đã bị khấu trừ từ trước.</span></div>
  <div class="kv"><span class="k">Negotiation Expected Value (Giá trị kỳ vọng thương lượng)</span><span class="v">Mức tăng nhân xác suất thành công trừ đi tổn thất rút offer nhân xác suất rủi ro — chứng minh toán học vì sao trung thực thắng bịa đặt.</span></div>
  <div class="kv"><span class="k">P90 Sequential Start Date (Ngày bắt đầu nối tiếp theo phân vị P90)</span><span class="v">Ngày nhận việc tính ngược bằng phân vị 90% thời gian kiểm tra lý lịch + giấy phép lao động + đủ ngày báo trước + ngày đệm.</span></div>
  <div class="kv"><span class="k">EOR vs Independent Contractor (Đơn vị đại diện thuê lao động vs Nhà thầu độc lập)</span><span class="v">Ký hợp đồng lao động có phép/bảo hiểm qua pháp nhân trung gian so với tự xuất hoá đơn xuyên biên giới và tự gánh ngày nghỉ không lương, máy móc, bảo hiểm, phí FX.</span></div>
  <div class="kv"><span class="k">Prior Inventions Annex (Phụ lục tài sản trí tuệ có trước)</span><span class="v">Bản kê khai dự án cá nhân sẵn có ký kèm hợp đồng để bảo vệ quyền sở hữu cá nhân.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn bóc tách offer theo từng năm suốt 4 năm rồi trừ thuế, chi phí sống, ngày nghỉ không lương và chi phí ẩn nhà thầu — con số tổng Năm 1 rất dễ che khuất cú tụt tiền mặt Năm 2 và rủi ro cổ phiếu dồn về sau.</li>
  <li>Soi kỹ hai bẫy tiền mặt âm thầm trước khi ký: điều khoản đòi lại gói chuyển vùng trước thuế không bù thuế và hố thiếu thuế RSU lúc vest — luôn đối chiếu luật thuế trên trang cơ quan thuế chính phủ.</li>
  <li>Thương lượng lịch sự bằng tiếng Anh dựa trên offer văn bản thật và số liệu; phép tính Giá trị kỳ vọng cho thấy bịa offer giả phá huỷ giá trị vì rủi ro bị rút offer rất cao.</li>
  <li>Xem offer đã ký là có điều kiện: chỉ nộp đơn nghỉ cũ sau khi có văn bản đạt kiểm tra lý lịch và giấy phép lao động, đặt ngày bắt đầu theo P90 nối tiếp và để lại runbook bàn giao sạch khoá bí mật.</li>
  <li>Với việc làm quốc tế, chỉ đối chiếu visa trên cổng chính phủ chính thức (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>), khai báo Prior Inventions, tách máy làm việc và cô lập repo bài test lạ trong máy ảo.</li>
  <li>Hoàn thành đủ 7 chốt của <strong>Mốc dự án 9</strong> trước khi làm bài Kiểm tra Chương 9 (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-7-quiz">Bài 9.7</a>) và vẽ bậc thang nhiều năm ở <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chương 10</a>.</li>
</ul>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs — How We Hire (Chính thức)</span><span class="lc-sub">Trang chính thức mô tả quy trình tuyển dụng của Amazon từ nộp hồ sơ, phỏng vấn tới bước offer.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Google Careers — How We Hire (Chính thức)</span><span class="lc-sub">Tài liệu chính thức về đánh giá chuẩn hoá, hội đồng tuyển dụng, ghép đội và đưa offer của Google.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers — Hiring Process (Chính thức)</span><span class="lc-sub">Hướng dẫn chính thức về quy trình phỏng vấn, trao đổi offer và chuẩn bị trước Day 1 tại Microsoft.</span></span>
</a>
<a class="link-card" href="https://careers.shopee.sg/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Shopee Careers Singapore (Chính thức)</span><span class="lc-sub">Cổng tuyển dụng chính thức để đối chiếu vị trí, tên miền email và cơ hội chuyển vùng Singapore.</span></span>
</a>
<a class="link-card" href="https://www.grab.careers/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Grab Careers (Chính thức)</span><span class="lc-sub">Cổng tuyển dụng kỹ sư chính thức của Grab tại Đông Nam Á cho bậc thang khu vực.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Bộ Nhân lực Singapore (MOM) — Employment Pass</span><span class="lc-sub">Trang chính phủ chính thức của Singapore về điều kiện và thủ tục giấy phép lao động Employment Pass.</span></span>
</a>
<a class="link-card" href="https://www.isa.go.jp/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Cơ quan Dịch vụ Xuất nhập cảnh Nhật Bản (ISA)</span><span class="lc-sub">Cổng thông tin tiếng Anh chính thức của chính phủ Nhật về thị thực lao động và cư trú.</span></span>
</a>
<a class="link-card" href="https://www.make-it-in-germany.com/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Make it in Germany (Chính thức)</span><span class="lc-sub">Cổng thông tin chính thức của Chính phủ Liên bang Đức cho nhân lực IT quốc tế và EU Blue Card.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">PyPI Blog — Phân tích vụ tấn công chuỗi cung ứng Ultralytics (12/2024)</span><span class="lc-sub">Báo cáo sự cố chính thức cho thấy vì sao repo chưa kiểm chứng và token chưa thu hồi gây nguy hiểm cho máy dev.</span></span>
</a>
<a class="link-card" href="https://www.techinterviewhandbook.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tech Interview Handbook</span><span class="lc-sub">Cẩm nang mã nguồn mở về phỏng vấn kỹ sư phần mềm, gồm mục đọc offer và thương lượng lịch sự.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.7 — Chapter 9 quiz|||9.7 — Kiểm tra Chương 9",
      slug: "pvbt-9-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 9: tách 4 ngăn Tổng đãi ngộ, sức mua thực tế và điều khoản đòi lại gói chuyển vùng clawback (9.1); RSU, cửa ải năm đầu cliff, vòng lặp refresher, rủi ro tập trung cổ phiếu và hai mốc thuế sell-to-cover (9.2); đòn bẩy nhiều offer, đồng bộ lịch, giá trị kỳ vọng EV và email thương lượng tiếng Anh lịch sự không nói dối (9.3); kiểm tra lý lịch, tính ngược ngày bắt đầu P90 và bàn giao 4 cổng khi nghỉ việc cũ (9.4); nguồn chính phủ cho visa và làm remote EOR vs Contractor từ Việt Nam (9.5).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.7 · Chapter 9 Quiz</span>
<h2>Check whether you can audit an international offer, negotiate calmly in English, and transition across borders without costly traps</h2>
<p class="lead">Eight scenario-based questions covering all five teaching lessons of Chapter 9 in exact order: unpacking four-bucket Total Compensation, real savings across borders, and relocation clawback terms (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">9.1</a>); reading RSU vesting cliffs, annual refreshers, stock concentration risk, and the two tax moments of equity with official tax portals (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">9.2</a>); synchronizing competing timelines, evaluating Expected Value honestly, buying 24 hours on phone calls, and writing polite English counter emails without bluffing (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">9.3</a>); passing independent background checks cleanly, planning start dates backward to P90, and executing a four-gate handover without secret or IP leaks (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">9.4</a>); and navigating official government visa portals alongside cross-border remote contracts (<code>Local Entity</code> vs <code>EOR</code> vs <code>Contractor</code>) from Vietnam (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">9.5</a>). Take this 12-minute check from memory before finishing <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lab 9</a> and stepping onto <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chapter 10</a>.</p>

<div class="callout warn"><p><strong>About the examples in this lesson.</strong> Minh, the site <code>notes.example</code>, the app TaskHub, and the LabFlow capstone are invented. Their dates, numbers, and outages exist only for teaching. Where a sample answer says "I" or "my site", you are reading Minh&#39;s part. In a real application or interview, tell only what you did yourself, with numbers you can show.</p></div>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 &mdash; Reading and Negotiating Offers in Vietnam</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-5-lab-email-offer">9.5 &mdash; Lab: Four Emails and Choosing Between Two Offers</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Technical English at Work 4.1 &mdash; Work Email Structure</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-5-chat">4.5 &mdash; Async Slack/Teams Etiquette</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-2-desc">Self-Upgrade 4.2 &mdash; DESC Communication Script</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Agile Teamwork 8.1 &mdash; Onboarding a Large Codebase</a>, and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-4-phat-trien">8.4 &mdash; Feedback, 1:1s &amp; Career Growth</a>: domestic Vietnamese gross-to-net math, probation rules, OJT scoring tables, basic work email structure, and first-month onboarding habits. This quiz does not re-test those domestic basics &mdash; it tests strictly the regional and global big-tech layer from Chapter 9. Note that every salary, equity grant, tax rate, and probability used in these scenarios is <strong>strictly hypothetical for learning math and judgment</strong>, never an official company pay rate or personal tax/visa advice. Aim for at least <strong>7/8</strong>; revisit any linked lesson where you hesitate.</p></div>

<h3>Self-check before you start</h3>
<p>Run this six-point pre-flight check from memory before clicking Start &mdash; just like inspecting every line of a multi-year construction contract before signing:</p>
<ul>
  <li><strong>I can unpack 4-bucket Total Compensation, real savings, and relocation clawbacks (9.1):</strong> separate recurring pay (Base, Target Bonus, RSU) from one-time spikes (Sign-on, Relocation) to catch <code>Y2_CASH_DROP</code> (<code>OFFER-REG</code> falling <code>&minus;15.8%</code> in Year 2) and <code>BACK_LOADED_VESTING</code> (<code>OFFER-BT</code> with <code>21.7%</code> Year-1 one-time share); compare annual savings rather than raw VND conversion (<code>$30,000/yr</code> shared housing with <code>1.17 mo</code> break-even vs <code>$9,600/yr</code> solo studio with <code>11.14 mo</code> break-even on the exact same hypothetical <code>$60,000</code> net pay); and spot un-grossed full GROSS clawbacks (<code>REL-1</code> leaving you <code>&minus;$2,000</code> out of pocket at Month 9).</li>
  <li><strong>I can trace RSU vesting cliffs, refresher stacks, and concentration risk (9.2):</strong> calculate the 1-year cliff shock (<code>EVEN-CLIFF</code> jumping from <code>0/800 = $0</code> at Month 11 to <code>200/800 = $20,000</code> at Month 12 on a hypothetical <code>$80,000</code> grant), explain the Year-4 refresher peak (<code>$38,000</code>) vs Year-5 cliff (<code>$0</code> without refreshers vs <code>$24,000</code> steady state), and compare same-headline offers under volatility (<code>Offer X</code> spread <code>$26,965</code> vs <code>Offer Y</code> spread <code>$74,153</code> across 10,000 seeded runs &mdash; the same single-point-of-failure risk lesson as <code>notes.example</code>&#39;s <code>10/03/2026</code> VPS disk incident).</li>
  <li><strong>I can separate the two RSU tax events and avoid the double-whammy trap (9.2):</strong> explain Event 1 at vest (<code>sell-to-cover</code> withholding <code>22%</code> = <code>44 shares / $4,400</code> leaves a hypothetical <code>$2,000</code> year-end gap at a <code>32%</code> marginal bracket, setting cost basis at vest FMV <code>$100/sh</code>) and Event 2 at sale (holding through a <code>&minus;50%</code> crash leaves <code>$5,800</code> vs <code>$13,600</code> for immediate sale while still owing <code>$6,400</code> ordinary income tax), and verify real country rules strictly on official tax portals (<code>irs.gov</code>, <code>iras.gov.sg</code>, <code>gdt.gov.vn</code>, <code>nta.go.jp</code>).</li>
  <li><strong>I can synchronize competing offers, evaluate negotiation EV, and write polite English emails without bluffing (9.3):</strong> identify which levers move (sign-on and RSU before base within band; intern packages usually standardized), sync Offer A (<code>5 business days</code>) against Company B (<code>9 business days</code> &rarr; ask A politely for <code>+6</code> days and expedite B), explain why polite honest countering (<code>S2_POLITE</code> EV <code>+$6,250</code>) crushes fabricating a fake offer (<code>S4_BLUFF</code> EV <code>&minus;$3,500</code>, <code>596/2000</code> simulated rescinds), buy 24 hours on surprise phone calls, and fix ultimatum/bluff (<code>DRAFT-1</code> <code>0/100</code>) or vague/over-apologetic (<code>DRAFT-3</code> <code>65/100</code>) drafts into a clean <code>100/100</code> collaborative email.</li>
  <li><strong>I can pass background checks, plan start dates to P90, and close out a job through all four exit gates (9.4):</strong> keep personal/capstone projects like <code>LabFlow</code> and <code>notes.example</code> under Projects (never paid employment), match exact contract titles, dates, and degree status, check <code>"Do not contact current employer yet"</code>, calculate safe sequential start dates (<code>T_safe = 14 + 0 + 30 + 7 = 51d</code> domestic; <code>RELOC-REGIONAL P90 = 105.5d</code>), never resign before written background check and work pass clearance (<code>GATE-1</code>), honor contractual notice (<code>GATE-2</code>), write a complete deploy/cron runbook (<code>GATE-3</code>), and block raw tokens or proprietary exports (<code>GATE-4</code>).</li>
  <li><strong>I can verify relocation paths on official government portals and audit cross-border remote contracts from Vietnam (9.5):</strong> replace forum hearsay with official portals (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>, and qualitatively USCIS), refuse illegal tourist-visa work (<code>CRITICAL_ILLEGAL_WORK</code>), compare <code>Local Entity</code> / <code>EOR</code> vs <code>Independent Contractor</code> (<code>&minus;19.68%</code> pre-tax after 26 unpaid days off and self-funded costs, needing <code>+22.2%</code> headline to break even), check UTC working-hour overlap (Singapore <code>8h</code>, Tokyo <code>7&ndash;9h</code>, Berlin <code>3&ndash;4h</code>, US West <code>0&ndash;2h</code>), declare <code>Prior Inventions</code> (<code>notes.example</code>, <code>TaskHub</code>), isolate work hardware (<code>02/05/2026</code> R2 lesson), and reject untrusted remote test repositories (Ultralytics PyPI <code>12/2024</code> lesson).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap &mdash; the two mistakes learners make most often across Chapter 9 questions.</strong> First, chasing the biggest headline number without auditing hidden conditions: comparing Year-1 Total Compensation when <code>21.7%</code> is one-time cash, converting foreign salary straight to VND without housing or tax reality, assuming <code>22%</code> RSU default withholding settles your full tax bill, or comparing a <code>$36,000</code> Contractor invoice 1:1 against a <code>$36,000</code> EOR salary that includes paid leave and benefits. Second, cutting corners on honesty, sequencing, or legal compliance under deadline pressure: fabricating a fake competing offer (which flips Expected Value negative and risks immediate rescind), resigning from your current job before written background check and work pass approval arrive, pasting raw access tokens into handover notes, or agreeing to "fly in on a tourist visa first" while waiting for a work pass. In international hiring, verifiable math, written discipline, and clean compliance always protect your career.</p></div>

<h3>Chapter 9 map &mdash; what these 8 questions test</h3>
<p>The eight questions follow Chapter 9 in exact lesson order &mdash; one comprehensive audit question for Lesson 9.1, two for Lesson 9.2, two for Lesson 9.3, one end-to-end transition question for Lesson 9.4, and two for Lesson 9.5:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Q1 · 9.1 Audit</span><span class="lz-t">4-Bucket TC, Savings &amp; Clawback</span><span class="lz-d">Spotting <code>Y2_CASH_DROP</code> (<code>&minus;15.8%</code>), <code>BACK_LOADED_VESTING</code>, housing impact (<code>$30k</code> vs <code>$9.6k</code>), and <code>REL-1</code> full GROSS clawback (<code>&minus;$2,000</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Q2 · 9.2 (Part 1)</span><span class="lz-t">Vesting Cliff, Refreshers &amp; Risk</span><span class="lz-d"><code>EVEN-CLIFF</code> M11 (<code>$0</code>) vs M12 (<code>$20k</code>), Year-5 cliff (<code>$0</code> vs <code>$24k</code>), and Offer X vs Offer Y concentration spread (<code>$26.9k</code> vs <code>$74.2k</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Q3 · 9.2 (Part 2)</span><span class="lz-t">RSU Tax &amp; Double-Whammy Trap</span><span class="lz-d"><code>sell-to-cover</code> <code>22%</code> vs <code>32%</code> (<code>$2,000</code> gap), holding through a <code>&minus;50%</code> crash (<code>$5,800</code> vs <code>$13,600</code>), and official tax portals.</span></div>
  <div class="lz-step"><span class="lz-k">Q4 · 9.3 (Part 1)</span><span class="lz-t">Leverage, Sync &amp; EV Math</span><span class="lz-d">Moving sign-on/RSU on real gap, syncing <code>5d</code> vs <code>9d</code> timelines (<code>+6d</code> ask), and why <code>S2_POLITE</code> (<code>+$6,250</code>) crushes <code>S4_BLUFF</code> (<code>&minus;$3,500</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Q5 · 9.3 (Part 2)</span><span class="lz-t">English Emails &amp; Anti-Bluffing</span><span class="lz-d">Buying 24h on calls, fixing <code>DRAFT-1</code> (<code>0/100</code>) &amp; <code>DRAFT-3</code> (<code>65/100</code>) into <code>DRAFT-2</code> (<code>100/100</code>), exploding offers, and <em>Earn Trust</em>.</span></div>
  <div class="lz-step"><span class="lz-k">Q6 · 9.4 Transition</span><span class="lz-t">BG Check, P90 Dates &amp; 4-Gate Exit</span><span class="lz-d">Keeping <code>LabFlow</code> under Projects, <code>T_safe = 51d</code> / <code>P90 = 105.5d</code>, clearing <code>GATE-1..4</code> before resigning, and zero raw tokens/exports.</span></div>
  <div class="lz-step"><span class="lz-k">Q7 · 9.5 (Part 1)</span><span class="lz-t">Official Visa Sources &amp; Legality</span><span class="lz-d">Checking <code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code> (USCIS qualitatively), passport buffer, and refusing tourist-visa work.</span></div>
  <div class="lz-step"><span class="lz-k">Q8 · 9.5 (Part 2)</span><span class="lz-t">Remote from VN, IP &amp; Safety</span><span class="lz-d"><code>EOR</code> vs <code>Contractor</code> (<code>&minus;19.68%</code> / <code>+22.2%</code>), UTC overlap, <code>Prior Inventions</code> (<code>notes.example</code>), isolated laptop, and repo scams.</span></div>
</div>

<p>Quick visual recap of the five Chapter 9 pillars:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Offer Structure &amp; Relocation (9.1)</span><span class="lz-v">Break pay into 4 annual buckets, measure real savings after housing, and audit relocation gross-up and clawback clauses in writing.</span></div>
  <div class="lz-layer"><span class="lz-k">Equity &amp; Two Tax Events (9.2)</span><span class="lz-v">Model vesting cliffs, refresher stacking, and stock volatility; prepare for vest-day withholding gaps and verify tax laws on official portals.</span></div>
  <div class="lz-layer"><span class="lz-k">Honest Negotiation in English (9.3)</span><span class="lz-v">Sync competing loops, target sign-on and RSU levers politely in writing, buy 24 hours on calls, and never fabricate offers.</span></div>
  <div class="lz-layer"><span class="lz-k">Post-Signing &amp; Clean Exit (9.4)</span><span class="lz-v">Align every CV record with documents, wait for written BG and work-pass clearance before resigning, plan to P90, and hand over cleanly.</span></div>
  <div class="lz-layer"><span class="lz-k">Moving Abroad &amp; Remote (9.5)</span><span class="lz-v">Rely solely on government portals and employer counsel for visas; compare EOR vs Contractor honestly, declare prior projects, and guard hardware security.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs &mdash; How We Hire (Official)</span><span class="lc-sub">Official hiring guide covering offer stages, communication with recruiters, and core principles such as Earn Trust.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">How Google Hires &mdash; Official Hiring Process</span><span class="lc-sub">Official overview of structured review, compensation approval, offer review, and onboarding steps.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers &mdash; Official Hiring Process</span><span class="lc-sub">Official guide on post-interview offer discussions, pre-employment verification, and preparing for Day 1.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🇸🇬</span>
  <span class="lc-body"><span class="lc-title">Singapore Ministry of Manpower (MOM) &mdash; Employment Pass</span><span class="lc-sub">Official government portal for checking current Singapore work pass eligibility, employer sponsorship, and rules.</span></span>
</a>
<a class="link-card" href="https://www.isa.go.jp/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🇯🇵</span>
  <span class="lc-body"><span class="lc-title">Immigration Services Agency of Japan (ISA) &mdash; Official English Portal</span><span class="lc-sub">Official Japanese government source for status of residence categories, procedures, and current immigration updates.</span></span>
</a>
<a class="link-card" href="https://www.make-it-in-germany.com/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🇩🇪</span>
  <span class="lc-body"><span class="lc-title">Make it in Germany &mdash; Official Federal Government Portal</span><span class="lc-sub">Official German government guide for international tech professionals verifying work visa pathways and degree recognition.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.7 · Kiểm tra Chương 9</span>
<h2>Kiểm tra xem bạn đã đọc chuẩn offer quốc tế, thương lượng lịch sự bằng tiếng Anh và chuyển việc xuyên biên giới không dính bẫy chưa</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn cả năm bài dạy của Chương 9 theo đúng thứ tự: bóc tách bốn ngăn Tổng đãi ngộ, sức mua thực tế xuyên biên giới và điều khoản đòi lại gói chuyển vùng clawback (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-1-neu-da-hoc-offer">Bài 9.1</a>); đọc lịch mở khoá RSU và cửa ải năm đầu, vòng lặp cấp thêm cổ phiếu refresher, rủi ro tập trung cổ phiếu cùng hai mốc thuế đối chiếu cổng chính phủ (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-2-co-phieu">Bài 9.2</a>); đồng bộ lịch nhiều công ty, phép toán Giá trị kỳ vọng EV, câu thoại mua 24 giờ và email thương lượng tiếng Anh lịch sự không nói dối (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-3-thuong-luong">Bài 9.3</a>); vượt qua kiểm tra lý lịch không lệch dòng, tính ngược ngày bắt đầu theo phân vị P90 và bàn giao nghỉ việc qua đủ bốn cổng an toàn (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-4-sau-offer">Bài 9.4</a>); và kiểm chứng visa trên cổng chính phủ chính thức song song kiểm toán hợp đồng làm remote (<code>Local Entity</code> vs <code>EOR</code> vs <code>Contractor</code>) từ Việt Nam (<a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-5-ra-nuoc-ngoai">Bài 9.5</a>). Hãy tự làm bằng trí nhớ trong 12 phút trước khi hoàn tất <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-9-6-lab">Lab 9</a> và bước sang <a href="/courses/phong-van-big-tech/learn?lessonSlug=pvbt-10-1-fpt">Chương 10</a>.</p>

<div class="callout warn"><p><strong>Về các ví dụ trong bài.</strong> Minh, website <code>notes.example</code>, app TaskHub và đồ án LabFlow đều là tưởng tượng. Ngày tháng, con số và sự cố của họ chỉ dùng để dạy. Chỗ nào câu trả lời mẫu xưng "em" hay "tôi", đó là lời của Minh. Khi nộp hồ sơ hay phỏng vấn thật, bạn chỉ kể việc chính mình đã làm, kèm con số mình chứng minh được.</p></div>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-9-3-offer">IT Interview Prep 9.3 &mdash; Đọc và thương lượng offer tại Việt Nam</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-9-5-lab-email-offer">9.5 &mdash; Lab: Viết bốn email và chọn giữa hai offer</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-1-cau-truc">Tiếng Anh kỹ thuật đi làm 4.1 &mdash; Cấu trúc email công việc</a>, <a href="/courses/tieng-anh-ky-thuat-di-lam/learn?lessonSlug=tak-4-5-chat">4.5 &mdash; Nhắn tin Slack/Teams bất đồng bộ</a>, <a href="/courses/nang-cap-ban-than/learn?lessonSlug=ncbt-4-2-desc">Nâng cấp bản thân 4.2 &mdash; Kịch bản giao tiếp DESC</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-1-onboarding">Agile Teamwork 8.1 &mdash; Làm quen codebase lớn</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-8-4-phat-trien">8.4 &mdash; Phản hồi, 1:1 và phát triển sự nghiệp</a>: phép tính gross&ndash;net nội địa, quy định thử việc cơ bản, bảng chấm điểm OJT, cấu trúc email nền và nếp làm quen tháng đầu. Bài kiểm tra này không hỏi lại phần nội địa đó mà kiểm tra trọn phần riêng của offer khu vực và big tech toàn cầu trong Chương 9. Lưu ý mọi mức lương, gói cổ phiếu, thuế suất và xác suất trong các tình huống đều là <strong>số giả định để luyện phương pháp tính và phán đoán</strong>, không phải mức đãi ngộ chính thức của công ty nào và không phải tư vấn thuế/visa cá nhân. Hãy nhắm tối thiểu <strong>7/8</strong>; phân vân câu nào thì mở đúng bài đã gắn link ôn lại.</p></div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm Bắt đầu, tự rà nhanh sáu gạch đầu dòng dưới đây &mdash; giống kiểm từng điều khoản hợp đồng nhiều năm trước khi đặt bút ký:</p>
<ul>
  <li><strong>Tôi làm được &mdash; bóc tách 4 ngăn Tổng đãi ngộ, sức mua thật và điều khoản clawback chuyển vùng (9.1):</strong> tách thu nhập lặp lại (Lương cơ bản, Thưởng mục tiêu, RSU) khỏi tiền một lần (Sign-on, Chuyển vùng) để bắt cờ <code>Y2_CASH_DROP</code> (<code>OFFER-REG</code> tụt <code>&minus;15,8%</code> ở Năm 2) và <code>BACK_LOADED_VESTING</code> (<code>OFFER-BT</code> có <code>21,7%</code> Năm 1 là tiền một lần); so sánh tiền tiết kiệm thật thay vì nhân thẳng tỷ giá sang VND (<code>$30.000/năm</code> ở ghép hoà vốn <code>1,17 tháng</code> so với <code>$9.600/năm</code> thuê studio riêng hoà vốn <code>11,14 tháng</code> trên cùng mức thực nhận giả định <code>$60.000</code>); và phát hiện bẫy đòi lại toàn bộ trên số GROSS không gross-up (<code>REL-1</code> khiến bạn âm tiền túi <code>&minus;$2.000</code> khi nghỉ Tháng 9).</li>
  <li><strong>Tôi làm được &mdash; đọc cửa ải năm đầu (cliff), chồng tầng refresher và rủi ro tập trung cổ phiếu (9.2):</strong> tính cú sốc cửa ải 1 năm (<code>EVEN-CLIFF</code> nhảy từ <code>0/800 = $0</code> ở Tháng 11 lên <code>200/800 = $20.000</code> ở Tháng 12 trên gói giả định <code>$80.000</code>), giải thích đỉnh refresher Năm 4 (<code>$38.000</code>) so với vực thẳm Năm 5 (<code>$0</code> nếu không có refresher vs <code>$24.000</code> ổn định), và so sánh hai offer cùng tổng bìa dưới biến động giá (biên độ <code>Offer X</code> <code>$26.965</code> vs <code>Offer Y</code> <code>$74.153</code> qua 10.000 lượt mô phỏng có seed &mdash; cùng bài học điểm lỗi đơn SPOF như sự cố đầy đĩa VPS ngày <code>10/03/2026</code> trên <code>notes.example</code>).</li>
  <li><strong>Tôi làm được &mdash; tách hai mốc thuế RSU và tránh bẫy "cú đấm kép" (9.2):</strong> giải thích Mốc 1 lúc vest (<code>sell-to-cover</code> khấu trừ mặc định <code>22%</code> = <code>44 cp / $4.400</code> tạo hố thiếu giả định <code>$2.000</code> cuối năm ở bậc biên <code>32%</code>, đồng thời chốt giá vốn tại giá mở khoá <code>$100/cp</code>) và Mốc 2 lúc bán (ôm cổ phiếu xuyên cú giảm <code>&minus;50%</code> chỉ còn <code>$5.800</code> so với <code>$13.600</code> khi bán ngay mà vẫn nợ đủ <code>$6.400</code> thuế thu nhập), và chỉ tra cứu luật thuế thật trên cổng cơ quan chính phủ (<code>irs.gov</code>, <code>iras.gov.sg</code>, <code>gdt.gov.vn</code>, <code>nta.go.jp</code>).</li>
  <li><strong>Tôi làm được &mdash; đồng bộ nhiều offer, tính Giá trị kỳ vọng EV và viết email thương lượng tiếng Anh không nói dối (9.3):</strong> biết đòn bẩy nào dịch chuyển được (sign-on và RSU trước lương cơ bản trong dải; gói intern thường cố định), đồng bộ Offer A (<code>5 ngày làm việc</code>) với Công ty B (<code>9 ngày làm việc</code> &rarr; xin A thêm <code>+6</code> ngày lịch sự và nhờ B đẩy nhanh), hiểu vì sao thương lượng lịch sự có offer thật (<code>S2_POLITE</code> EV <code>+$6.250</code>) thắng áp đảo trò bịa offer giả (<code>S4_BLUFF</code> EV <code>&minus;$3.500</code>, <code>596/2000</code> lượt bị rút offer), mua 24 giờ khi recruiter gọi bất ngờ, và sửa bản nháp tối hậu thư/nổ (<code>DRAFT-1</code> <code>0/100</code>) hoặc quá mơ hồ/khép nép (<code>DRAFT-3</code> <code>65/100</code>) thành email hợp tác <code>100/100</code>.</li>
  <li><strong>Tôi làm được &mdash; qua kiểm tra lý lịch sạch, tính ngược ngày bắt đầu theo P90 và nghỉ việc qua đủ bốn cổng (9.4):</strong> xếp dự án cá nhân/đồ án như <code>LabFlow</code> và <code>notes.example</code> đúng mục Dự án (không khai là việc trả lương), khớp 100% chức danh, ngày tháng và trạng thái tốt nghiệp, tích ô <code>"Do not contact current employer yet"</code>, tính ngày bắt đầu tuần tự an toàn (<code>T_safe = 14 + 0 + 30 + 7 = 51 ngày</code> trong nước; <code>RELOC-REGIONAL P90 = 105,5 ngày</code>), tuyệt đối không báo nghỉ trước khi có xác nhận đạt kiểm tra lý lịch và duyệt giấy phép lao động bằng văn bản (<code>GATE-1</code>), giữ đủ ngày báo trước theo hợp đồng (<code>GATE-2</code>), bàn giao đủ runbook deploy/cron (<code>GATE-3</code>) và chặn sạch token trần hay dữ liệu công ty (<code>GATE-4</code>).</li>
  <li><strong>Tôi làm được &mdash; đối chiếu cổng chính phủ cho visa và kiểm toán hợp đồng remote từ Việt Nam (9.5):</strong> thay lời truyền miệng trên diễn đàn bằng trang chính phủ chính thức (<code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code>, còn Mỹ tự kiểm định tính trên USCIS), từ chối làm việc trái phép trên visa du lịch (<code>CRITICAL_ILLEGAL_WORK</code>), so sánh <code>Local Entity</code> / <code>EOR</code> với <code>Independent Contractor</code> (hụt <code>&minus;19,68%</code> trước thuế khi nghỉ 26 ngày không lương và tự lo chi phí, cần cộng thêm <code>+22,2%</code> mới hoà vốn), kiểm giờ giao nhau UTC (Singapore <code>8h</code>, Tokyo <code>7&ndash;9h</code>, Berlin <code>3&ndash;4h</code>, Bờ Tây Mỹ <code>0&ndash;2h</code>), khai báo <code>Prior Inventions</code> (<code>notes.example</code>, <code>TaskHub</code>), tách laptop công ty/cá nhân (nhớ sự cố R2 ngày <code>02/05/2026</code>) và cảnh giác repo bài test remote gài mã độc (nhớ sự cố Ultralytics PyPI <code>12/2024</code>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy &mdash; hai lỗi học viên hay chọn nhầm nhất trong bài kiểm tra Chương 9.</strong> Thứ nhất là bị con số tổng ngoài bìa hút mắt mà quên kiểm điều kiện đi kèm: so sánh Tổng đãi ngộ Năm 1 khi tới <code>21,7%</code> là tiền nhận một lần, quy đổi thẳng lương nước ngoài sang tiền Việt bỏ qua chi phí nhà ở và thuế, tưởng khấu trừ mặc định <code>22%</code> lúc vest RSU đã xong nghĩa vụ thuế cả năm, hoặc đặt hoá đơn <code>$36.000</code> dạng Contractor ngang hàng với lương <code>$36.000</code> dạng EOR có ngày phép hưởng lương và bảo hiểm. Thứ hai là đi đường tắt về trung thực, trình tự hoặc tuân thủ pháp lý dưới áp lực hạn chót: bịa ra một offer cạnh tranh không có thật (làm Giá trị kỳ vọng tụt âm và dễ bị rút offer), nộp đơn nghỉ việc cũ trước khi nhận email đạt kiểm tra lý lịch và giấy phép lao động, dán token trần vào tài liệu bàn giao, hoặc gật đầu "bay sang làm trước bằng visa du lịch" trong lúc chờ giấy phép. Ở sân chơi quốc tế, phép tính kiểm chứng được, kỷ luật văn bản và tuân thủ sạch luôn bảo vệ sự nghiệp của bạn.</p></div>

<h3>Mạch Chương 9 &mdash; tám câu hỏi kiểm tra những gì</h3>
<p>Tám câu hỏi đi đúng theo thứ tự các bài dạy Chương 9 &mdash; một câu kiểm toán tổng hợp cho Bài 9.1, hai câu cho Bài 9.2, hai câu cho Bài 9.3, một câu chuyển tiếp trọn quy trình cho Bài 9.4 và hai câu cho Bài 9.5:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1 · Kiểm toán 9.1</span><span class="lz-t">4 ngăn TC, Sức mua &amp; Clawback</span><span class="lz-d">Bắt cờ <code>Y2_CASH_DROP</code> (<code>&minus;15,8%</code>), <code>BACK_LOADED_VESTING</code>, chênh lệch nhà ở (<code>$30k</code> vs <code>$9,6k</code>) và bẫy <code>REL-1</code> GROSS (<code>&minus;$2.000</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2 · 9.2 (Phần 1)</span><span class="lz-t">Cliff, Refresher &amp; Rủi ro giá</span><span class="lz-d"><code>EVEN-CLIFF</code> Th11 (<code>$0</code>) vs Th12 (<code>$20k</code>), vực Năm 5 (<code>$0</code> vs <code>$24k</code>) và biên độ Offer X vs Offer Y (<code>$26,9k</code> vs <code>$74,2k</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3 · 9.2 (Phần 2)</span><span class="lz-t">Thuế RSU &amp; Bẫy cú đấm kép</span><span class="lz-d"><code>sell-to-cover</code> <code>22%</code> vs <code>32%</code> (thiếu <code>$2.000</code>), ôm qua cú giảm <code>&minus;50%</code> (<code>$5.800</code> vs <code>$13.600</code>) và cổng thuế chính phủ.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4 · 9.3 (Phần 1)</span><span class="lz-t">Đòn bẩy, Đồng bộ &amp; Toán EV</span><span class="lz-d">Nhắm sign-on/RSU theo chênh lệch thật, đồng bộ <code>5 ngày</code> vs <code>9 ngày</code> (xin <code>+6 ngày</code>), và <code>S2_POLITE</code> (<code>+$6.250</code>) thắng <code>S4_BLUFF</code> (<code>&minus;$3.500</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Câu 5 · 9.3 (Phần 2)</span><span class="lz-t">Email tiếng Anh &amp; Không nói dối</span><span class="lz-d">Mua 24h qua điện thoại, sửa <code>DRAFT-1</code> (<code>0/100</code>) &amp; <code>DRAFT-3</code> (<code>65/100</code>) thành <code>DRAFT-2</code> (<code>100/100</code>), exploding offer và <em>Earn Trust</em>.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 6 · Chuyển tiếp 9.4</span><span class="lz-t">BG Check, Ngày P90 &amp; 4 Cổng nghỉ</span><span class="lz-d">Xếp <code>LabFlow</code> mục Dự án, <code>T_safe = 51 ngày</code> / <code>P90 = 105,5 ngày</code>, qua đủ <code>GATE-1..4</code> mới nghỉ và sạch token/dữ liệu.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 7 · 9.5 (Phần 1)</span><span class="lz-t">Cổng Visa chính phủ &amp; Pháp lý</span><span class="lz-d">Tra <code>mom.gov.sg</code>, <code>isa.go.jp</code>, <code>make-it-in-germany.com</code> (USCIS định tính), hộ chiếu &gt;12 tháng và cấm làm trên visa du lịch.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 8 · 9.5 (Phần 2)</span><span class="lz-t">Remote từ VN, IP &amp; An toàn</span><span class="lz-d"><code>EOR</code> vs <code>Contractor</code> (<code>&minus;19,68%</code> / <code>+22,2%</code>), giờ giao UTC, <code>Prior Inventions</code> (<code>notes.example</code>), tách máy và bẫy repo độc hại.</span></div>
</div>

<p>Nhìn nhanh năm trụ cột của Chương 9:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cấu trúc Offer &amp; Chuyển vùng (9.1)</span><span class="lz-v">Tách đãi ngộ thành 4 ngăn theo từng năm, đo tiền tiết kiệm thật sau nhà ở, và kiểm toán gross-up cùng clawback bằng văn bản.</span></div>
  <div class="lz-layer"><span class="lz-k">Cổ phiếu &amp; Hai mốc thuế (9.2)</span><span class="lz-v">Mô phỏng cửa ải cliff, chồng tầng refresher và biến động giá; lường hố khấu trừ ngày vest và kiểm luật thuế trên trang chính phủ.</span></div>
  <div class="lz-layer"><span class="lz-k">Thương lượng lịch sự bằng tiếng Anh (9.3)</span><span class="lz-v">Đồng bộ lịch các vòng cạnh tranh, nhắm đòn bẩy sign-on/RSU bằng văn bản, mua 24 giờ khi nghe gọi, và tuyệt đối không bịa offer.</span></div>
  <div class="lz-layer"><span class="lz-k">Sau khi ký &amp; Nghỉ việc cũ đẹp (9.4)</span><span class="lz-v">Khớp 100% CV với chứng từ, chờ văn bản đạt kiểm tra lý lịch và giấy phép rồi mới báo nghỉ, tính ngày theo P90 và bàn giao sạch.</span></div>
  <div class="lz-layer"><span class="lz-k">Ra nước ngoài &amp; Remote (9.5)</span><span class="lz-v">Chỉ tin cổng chính phủ và luật sư di trú của công ty cho visa; so sánh công bằng EOR vs Contractor, khai dự án cũ và giữ an toàn máy.</span></div>
</div>

<a class="link-card" href="https://www.amazon.jobs/content/en/how-we-hire" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Amazon Jobs &mdash; Quy trình tuyển dụng chính thức (How We Hire)</span><span class="lc-sub">Trang chính thức về quy trình từ phỏng vấn tới giai đoạn offer, phối hợp với recruiter và nguyên tắc như Earn Trust.</span></span>
</a>
<a class="link-card" href="https://www.google.com/about/careers/applications/how-we-hire/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">How Google Hires &mdash; Quy trình tuyển dụng chính thức</span><span class="lc-sub">Tổng quan chính thức về hội đồng đánh giá chuẩn hoá, quy trình duyệt đãi ngộ, gửi offer và các bước nhập môn.</span></span>
</a>
<a class="link-card" href="https://jobs.careers.microsoft.com/global/en/hiring-process" target="_blank" rel="noopener">
  <span class="lc-ico">🌱</span>
  <span class="lc-body"><span class="lc-title">Microsoft Careers &mdash; Quy trình tuyển dụng chính thức</span><span class="lc-sub">Hướng dẫn chính thức về trao đổi offer sau phỏng vấn, thẩm tra trước khi nhận việc và chuẩn bị cho ngày làm đầu tiên.</span></span>
</a>
<a class="link-card" href="https://www.mom.gov.sg/passes-and-permits/employment-pass" target="_blank" rel="noopener">
  <span class="lc-ico">🇸🇬</span>
  <span class="lc-body"><span class="lc-title">Bộ Nhân lực Singapore (MOM) &mdash; Trang chính thức Employment Pass</span><span class="lc-sub">Cổng chính phủ chính thức để kiểm tra điều kiện hiện hành, bảo lãnh doanh nghiệp và quy trình giấy phép lao động Singapore.</span></span>
</a>
<a class="link-card" href="https://www.isa.go.jp/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🇯🇵</span>
  <span class="lc-body"><span class="lc-title">Cơ quan Dịch vụ Xuất nhập cảnh Nhật Bản (ISA) &mdash; Cổng tiếng Anh chính thức</span><span class="lc-sub">Nguồn chính phủ Nhật Bản chính thức về các diện tư cách lưu trú, thủ tục hồ sơ và cập nhật quy định xuất nhập cảnh.</span></span>
</a>
<a class="link-card" href="https://www.make-it-in-germany.com/en/" target="_blank" rel="noopener">
  <span class="lc-ico">🇩🇪</span>
  <span class="lc-body"><span class="lc-title">Make it in Germany &mdash; Cổng thông tin chính thức Chính phủ Liên bang Đức</span><span class="lc-sub">Hướng dẫn chính thức của chính phủ Đức dành cho nhân lực kỹ thuật quốc tế tra cứu diện visa lao động và công nhận bằng cấp.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In Lesson 9.1, you run three hypothetical offer audits (illustrative numbers only, not real company pay). Demo 1 unpacks OFFER-REG (114,000 SGD in Year 1 -> 96,000 SGD in Year 2, a -15.8% Y2_CASH_DROP once one-time sign-on/relocation ends) and OFFER-BT (161,000 USD Year 1 with 21.7% one-time payments and only $6,000 Year-1 RSU -> Y1_ONE_TIME_SPIKE and BACK_LOADED_VESTING). Demo 2 shows that on the exact same hypothetical $60,000/yr net pay abroad, shared housing saves $30,000/yr (1.17-month moving break-even) whereas a solo studio saves only $9,600/yr (11.14-month break-even — a $20,400/yr difference). Demo 3 audits REL-1 ($10,000 lump sum, NO tax gross-up at an assumed 20% tax -> $8,000 net received, 12-month FULL GROSS clawback): leaving at Month 9 forces a $10,000 repayment, leaving -$2,000 out of pocket. How should you evaluate a regional or big-tech relocation offer before signing?|||Trong Bài 9.1, bạn chạy ba phép kiểm toán offer giả định (chỉ là số minh hoạ, không phải lương thật của công ty nào). Demo 1 tách OFFER-REG (114.000 SGD Năm 1 -> 96.000 SGD Năm 2, cờ Y2_CASH_DROP giảm -15,8% khi tiền sign-on/chuyển vùng một lần kết thúc) và OFFER-BT (161.000 USD Năm 1 với 21,7% tiền một lần và chỉ $6.000 RSU Năm 1 -> Y1_ONE_TIME_SPIKE và BACK_LOADED_VESTING). Demo 2 chỉ ra trên cùng mức thực nhận giả định $60.000/năm ở nước ngoài, ở ghép tiết kiệm $30.000/năm (hoà vốn chuyển đi sau 1,17 tháng) còn thuê studio riêng chỉ tiết kiệm $9.600/năm (hoà vốn sau 11,14 tháng — chênh $20.400/năm). Demo 3 kiểm REL-1 ($10.000 tiền mặt, KHÔNG có tax gross-up ở thuế giả định 20% -> thực nhận $8.000, clawback 12 tháng đòi toàn bộ GROSS): nghỉ Tháng 9 phải trả $10.000, âm -$2.000 tiền túi. Bạn nên đánh giá một offer chuyển vùng khu vực hoặc big tech thế nào trước khi ký?",
            "options": [
              "Multiply the Year-1 headline total straight into VND at today's exchange rate and pick the largest VND figure, because one-time relocation cash and back-loaded RSU schedules always smooth out automatically by Year 2|||Nhân thẳng tổng con số ngoài bìa Năm 1 sang tiền Việt theo tỷ giá hôm nay rồi chọn con số VND lớn nhất, vì tiền chuyển vùng một lần và lịch RSU dồn về sau luôn tự cân bằng vào Năm 2",
              "Accept any lump-sum relocation offer immediately without asking about tax gross-up or clawback wording, assuming that if you leave at Month 9 you only ever repay the pro-rated after-tax amount you actually received|||Ký ngay mọi gói tiền mặt chuyển vùng mà không cần hỏi về tax gross-up hay câu chữ clawback, vì cho rằng nếu nghỉ ở Tháng 9 thì bạn chỉ phải hoàn lại phần tiền sau thuế tỷ lệ theo tháng còn lại",
              "Unpack all 4 buckets across Years 1-4 (separating recurring pay from one-time spikes), model real annual savings after local housing, and verify relocation tax gross-up and gross-vs-net pro-rated clawback in writing|||Tách đủ 4 ngăn đãi ngộ suốt Năm 1-4 (tách thu nhập lặp lại khỏi tiền một lần), tính tiền tiết kiệm thật sau chi phí nhà ở địa phương, và xác nhận bằng văn bản về tax gross-up cùng clawback theo tỷ lệ hay toàn bộ gross",
              "Pay any upfront visa or relocation processing fee requested by an external recruiting agent first so your offer stays reserved, then treat user-submitted numbers on levels.fyi as an official contractual guarantee|||Đóng trước khoản phí xử lý visa hoặc chuyển vùng do một bên môi giới ngoài yêu cầu để giữ chỗ offer, rồi coi các con số người dùng tự khai trên levels.fyi như cam kết hợp đồng chính thức"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 9.1 teaches a three-part audit before signing any regional or big-tech offer: (1) unpack all four buckets across Years 1-4 so a one-time Year-1 spike (OFFER-REG -15.8% drop in Y2; OFFER-BT 21.7% one-time cash) does not disguise lower recurring cash or back-loaded equity; (2) compare real annual savings after local housing and moving gaps ($30,000 vs $9,600 on the same $60,000 net pay) instead of multiplying gross salary straight into VND; and (3) get written answers on relocation tax gross-up and whether clawback is pro-rated net (REL-2 keeping $7,500) or full gross (REL-1 losing -$2,000 out of pocket at Month 9). A is the most tempting trap because students naturally convert foreign headline numbers straight into VND and compare Year-1 totals — hiding both the Year-2 cash cliff and local housing costs.|||C đúng: Bài 9.1 dạy quy trình kiểm toán ba lớp trước khi ký offer khu vực hoặc big tech: (1) tách đủ bốn ngăn suốt Năm 1-4 để khoản thưởng một lần Năm 1 (OFFER-REG tụt -15,8% ở Năm 2; OFFER-BT có 21,7% tiền một lần) không che khuất thu nhập lặp lại hay lịch cổ phiếu dồn về sau; (2) tính tiền tiết kiệm ròng sau chi phí nhà ở và khoảng hụt chuyển đi ($30.000 so với $9.600 trên cùng mức thực nhận $60.000) thay vì nhân thẳng tỷ giá sang tiền Việt; và (3) xác nhận bằng văn bản về tax gross-up cùng điều khoản clawback theo tỷ lệ ròng (REL-2 giữ $7.500) hay toàn bộ số gross (REL-1 âm -$2.000 tiền túi khi nghỉ Tháng 9). A là bẫy hấp dẫn nhất vì sinh viên rất dễ nhân thẳng tổng Năm 1 ra tiền Việt để so sánh — bỏ sót cả hố tụt tiền Năm 2 lẫn chi phí thuê nhà tại nước sở tại."
          },
          {
            "question": "In Lesson 9.2, you simulate hypothetical RSU schedules and stock volatility (illustrative numbers only). On an $80,000 grant (800 shares at $100/sh) with $120,000/yr base, EVEN-CLIFF (25%/yr with a 1-year cliff) pays $0 vested RSU if you leave at Month 11 (0/800) versus $20,000 at Month 12 (200/800 — a +$20,000 jump in 30 days), while BACK-SIGNON (5/15/40/40) vests only 20% (160/800) by Month 24. Over 6 years, zero annual refreshers cause Year-5 equity to drop from $20,000 to $0 (the Year-5 cliff), whereas $24,000/4yr annual refreshers peak at $38,000 in Year 4 and stabilize at $24,000 from Year 5 onward. Finally, comparing two identical hypothetical $170,000 headline offers across 10,000 seeded NumPy runs (seed=42, mu=5%, sigma=35%), Offer X ($150k base + $20k RSU) has a P90-P10 spread of $26,965 ($161,083 to $188,048), whereas Offer Y ($115k base + $55k RSU) swings $74,153 ($145,478 to $219,631) and trails Offer X by -$14,000 in a -40% bear scenario. What is the sound engineering takeaway when comparing equity-heavy offers?|||Trong Bài 9.2, bạn mô phỏng lịch vest RSU và biến động giá cổ phiếu giả định (chỉ là số minh hoạ). Với gói $80.000 (800 cổ phiếu ở giá $100/cp) và lương cơ bản $120.000/năm, EVEN-CLIFF (25%/năm kèm cửa ải 1 năm) trả $0 RSU nếu nghỉ Tháng 11 (0/800) so với $20.000 ở Tháng 12 (200/800 — nhảy +$20.000 chỉ sau 30 ngày), còn BACK-SIGNON (5/15/40/40) mới mở khoá 20% (160/800) sau 24 tháng. Qua 6 năm, nếu không có refresher hằng năm thì cổ phiếu Năm 5 rơi từ $20.000 xuống $0 (vực thẳm Năm 5), còn có refresher $24.000/4 năm sẽ đạt đỉnh $38.000 ở Năm 4 rồi ổn định $24.000 từ Năm 5. Cuối cùng, so sánh hai offer giả định cùng tổng bìa $170.000 qua 10.000 lượt mô phỏng NumPy có seed (seed=42, mu=5%, sigma=35%), Offer X ($150k base + $20k RSU) có biên độ P90-P10 là $26.965 ($161.083 tới $188.048), còn Offer Y ($115k base + $55k RSU) dao động tới $74.153 ($145.478 tới $219.631) và kém Offer X -$14.000 ở kịch bản giảm -40%. Rút ra kết luận kỹ thuật nào khi so sánh offer nặng cổ phiếu?",
            "options": [
              "Treat unvested RSUs as locked until each vest date (guarding the 1-year cliff), stress-test Offer X vs Y at -40% for concentration risk, and never count unguaranteed refreshers or unlisted paper equity as cash|||Coi RSU chưa vest là bị khoá tới ngày mở khoá (chú ý cửa ải 1 năm), thử kịch bản -40% giữa Offer X và Y để đo rủi ro tập trung, và không tính refresher chưa cam kết hay cổ phiếu giấy startup như tiền mặt",
              "Always choose Offer Y over Offer X whenever both show $170,000 headline TC, because public company stock prices reliably rise +40% every year and refreshers are contractually guaranteed in every initial offer letter|||Luôn chọn Offer Y thay vì Offer X hễ cả hai đều ghi tổng bìa $170.000, vì giá cổ phiếu công ty niêm yết luôn tăng chắc chắn +40% mỗi năm và khoản cấp thêm refresher luôn được cam kết cố định trong mọi thư mời ban đầu",
              "Ignore whether an offer has a 1-year cliff or a 5/15/40/40 back-loaded schedule, because if you resign at Month 11 the company must legally pay out 11/12 of your Year-1 RSU grant in cash on your final paycheck|||Không cần để ý offer có cửa ải 1 năm hay lịch dồn sau 5/15/40/40, vì nếu bạn nghỉ ở Tháng 11 thì công ty bắt buộc phải quy đổi 11/12 số RSU Năm 1 thành tiền mặt trả vào kỳ lương cuối",
              "Value double-trigger RSUs at an unlisted private startup at 100% of their headline grant price right away, since private equity grants can be sold freely on public exchanges the day after the 1-year time cliff passes|||Định giá RSU hai điều kiện (double-trigger) ở một startup chưa lên sàn bằng đúng 100% con số tổng ngoài bìa ngay lập tức, vì cổ phiếu công ty tư nhân có thể bán tự do trên sàn công khai ngay sau khi qua mốc thời gian 1 năm"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 9.2 emphasizes three core mechanics of equity: (1) unvested shares are forfeited if you leave before a cliff or vest date (EVEN-CLIFF pays $0 at M11 vs $20,000 at M12); (2) tying both your salary and a huge share of net worth to one employer's stock creates concentration risk (like running Docker builds on the same VPS disk as PostgreSQL in notes.example's 10/03/2026 incident), so Offer X ($26,965 spread) and Offer Y ($74,153 spread, -$14k in a -40% bear case) carry completely different risk profiles despite identical $170k headlines; and (3) refreshers are performance-dependent rather than guaranteed, while private startup double-trigger RSUs cannot be sold until a liquidity event. B is the most tempting trap because candidates look only at upside scenarios (+40% -> $192k) while forgetting that in the seeded simulation Offer Y beat Offer X in only 49.8% of runs while exposing cash flow to severe downside risk.|||A đúng: Bài 9.2 nhấn mạnh ba cơ chế cốt lõi của cổ phiếu: (1) cổ phiếu chưa vest sẽ mất trắng nếu nghỉ trước cửa ải cliff hoặc ngày mở khoá (EVEN-CLIFF trả $0 ở Th11 so với $20.000 ở Th12); (2) buộc cả lương lẫn phần lớn tài sản vào cổ phiếu một công ty duy nhất tạo rủi ro tập trung (giống chạy build Docker chung ổ đĩa VPS với PostgreSQL trong sự cố ngày 10/03/2026 của notes.example), nên Offer X (biên độ $26.965) và Offer Y (biên độ $74.153, kém -$14k ở kịch bản giảm -40%) có độ rủi ro hoàn toàn khác nhau dù cùng tổng bìa $170k; và (3) refresher phụ thuộc đánh giá hiệu suất chứ không cam kết sẵn, còn RSU hai điều kiện ở startup tư nhân chưa bán ra tiền mặt được cho tới khi có sự kiện thanh khoản. B là bẫy hấp dẫn nhất vì ứng viên thường chỉ nhìn kịch bản tăng (+40% -> $192k) mà quên rằng trong mô phỏng có seed Offer Y chỉ thắng Offer X ở 49,8% lượt chạy nhưng đẩy thu nhập vào biên độ sụt giảm rất mạnh."
          },
          {
            "question": "In Lesson 9.2 (Demo 3, strictly hypothetical tax rates for learning mechanics — not tax advice), 200 RSUs vest at a Fair Market Value (FMV) of $100/share, creating $20,000 of taxable ordinary income at Event 1 (Vest). Your broker executes sell-to-cover at a hypothetical 22% default withholding rate, keeping 44 shares ($4,400) and delivering 156 shares with a $100/share cost basis. However, your hypothetical marginal income tax bracket is 32% ($6,400 owed on the vest), creating a $2,000 year-end under-withholding cash gap. At Event 2 (Sale), Path A (selling immediately at $100) leaves $13,600 net cash after covering the $2,000 gap; Path B (holding to $140) leaves $18,904 after $936 hypothetical capital gains tax; and Path C (holding into a -50% crash to $50) yields only $7,800 from the sale, leaving $5,800 net cash (-$7,800 worse than Path A) while you STILL owe the full $6,400 ordinary income tax based on the $100 vest price. What is the safest habit for handling RSU taxes?|||Trong Bài 9.2 (Demo 3, thuế suất hoàn toàn giả định để hiểu cơ chế — không phải tư vấn thuế), 200 cổ phiếu RSU mở khoá ở giá thị trường (FMV) $100/cp, tạo ra $20.000 thu nhập chịu thuế tại Mốc 1 (Lúc Vest). Công ty chứng khoán chạy sell-to-cover ở mức khấu trừ mặc định giả định 22%, giữ lại 44 cổ phiếu ($4.400) và giao 156 cổ phiếu với giá vốn $100/cp. Tuy nhiên, bậc thuế biên giả định của bạn là 32% (phải nộp $6.400 lúc vest), tạo ra hố thiếu khấu trừ $2.000 phải bù tiền mặt cuối năm. Tại Mốc 2 (Lúc Bán), Đường A (bán ngay ở $100) giữ ròng $13.600 sau khi bù $2.000; Đường B (giữ lên $140) giữ ròng $18.904 sau $936 thuế lãi vốn giả định; còn Đường C (ôm xuyên cú sập -50% xuống $50) chỉ bán thu về $7.800, còn ròng $5.800 (kém Đường A -$7.800) trong khi bạn VẪN nợ đủ $6.400 thuế thu nhập tính theo giá $100 lúc vest. Thói quen nào an toàn nhất khi xử lý thuế RSU?",
            "options": [
              "Assume that because the broker already ran 22% sell-to-cover on vest day, your tax obligation is 100% settled forever, so you never need to check your marginal bracket or set aside cash for year-end filing|||Cho rằng vì công ty chứng khoán đã tự chạy sell-to-cover 22% ngay ngày vest nên nghĩa vụ thuế đã hoàn tất 100% mãi mãi, không cần kiểm bậc thuế biên hay để riêng tiền mặt cho kỳ quyết toán cuối năm",
              "Hold 100% of delivered shares even if the stock starts sliding toward -50%, because ordinary income tax is retroactively recalculated downward to the lower sale price if you lose money after vest day|||Giữ nguyên 100% số cổ phiếu đã nhận ngay cả khi giá bắt đầu trượt về -50%, vì thuế thu nhập lúc vest sẽ tự động được tính giảm ngược lại theo giá bán thấp hơn nếu bạn lỗ sau ngày vest",
              "Copy tax percentages from anonymous forum threads and click any urgent 'verify your RSU tax form now' email link from an unfamiliar domain so your shares do not get frozen|||Chép nguyên phần trăm thuế từ các bài đăng ẩn danh trên diễn đàn và bấm ngay vào đường link email khẩn cấp 'xác minh biểu mẫu thuế RSU ngay' từ một tên miền lạ để cổ phiếu không bị đóng băng",
              "Verify real rules on official tax portals (irs.gov, iras.gov.sg, gdt.gov.vn, nta.go.jp) or with a tax advisor, budget for default sell-to-cover gaps, and avoid holding concentrated shares into a double-whammy trap|||Kiểm luật thật trên cổng thuế chính phủ (irs.gov, iras.gov.sg, gdt.gov.vn, nta.go.jp) hoặc chuyên gia thuế, dự phòng hố thiếu sell-to-cover mặc định, và tránh ôm cổ phiếu tập trung rơi vào bẫy cú đấm kép"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 9.2 teaches two crucial RSU tax truths: (1) Event 1 (Vest) triggers ordinary income tax at vest-day FMV, and default sell-to-cover withholding (e.g., hypothetical 22% vs 32% bracket) can leave an under-withholding bill ($2,000 here) that you must plan for; (2) Event 2 (Sale) taxes only gain/loss relative to vest-day cost basis — holding through a -50% crash triggers the double-whammy trap (losing -$7,800 in share value while still owing $6,400 ordinary income tax on the $100 vest price). Because real tax rules differ sharply by country (e.g., IRS in the US, IRAS in Singapore, GDT in Vietnam, NTA in Japan), you must always verify on official government portals (and watch for phishing equity-portal emails). A is the most tempting trap because seeing 44 shares automatically withheld on vest day creates a false sense of security that no further tax cash will ever be owed.|||D đúng: Bài 9.2 chỉ rõ hai sự thật thuế RSU tối quan trọng: (1) Mốc 1 (Lúc Vest) phát sinh thuế thu nhập theo giá FMV ngày vest, và mức sell-to-cover mặc định (ví dụ giả định 22% so với bậc biên 32%) có thể để lại khoản thiếu ($2.000) phải tự bù cuối năm; (2) Mốc 2 (Lúc Bán) chỉ tính lãi/lỗ so với giá vốn ngày vest — ôm xuyên cú sập -50% dính ngay bẫy cú đấm kép (mất -$7.800 giá trị cổ phiếu mà vẫn nợ đủ $6.400 thuế thu nhập trên giá $100 lúc vest). Vì luật thuế thực tế khác nhau lớn giữa các nước (IRS Mỹ, IRAS Singapore, Tổng cục Thuế VN, NTA Nhật), bạn luôn phải kiểm trên cổng cơ quan chính phủ (và tránh email phishing cổng cổ phiếu). A là bẫy hấp dẫn nhất vì thấy 44 cổ phiếu bị giữ lại tự động ngày vest dễ tạo ảo giác rằng mọi nghĩa vụ thuế đã khép lại hoàn toàn."
          },
          {
            "question": "In Lesson 9.3, you run Demo 1 (Competing Offer Leverage Evaluator) and Demo 2 (Timeline Sync & Expected Value Simulator — strictly illustrative hypothetical probabilities and payouts). Demo 1 compares TARGET-A (95,250 SGD/yr 4-yr avg TC) against a real written competing offer COMP-B (108,500 SGD/yr — gap of 13,250 SGD/yr avg TC and 12,000 SGD Year-1 cash), recommending sign-on bonus and RSU top-up before pushing base salary, while noting OJT/intern allowances (INTERN-E) are usually standardized. Demo 2 shows Offer A expiring in 5 business days while Company B still needs 9 business days (2d final HM call + 4d committee + 3d written approval -> gap +4 days, status SYNCABLE), and computes Expected Value across N=2,000 seeded runs (seed=42, assumed -$25,000 rescind penalty): S1_ACCEPT = $0 (0 rescinds), S2_POLITE with a REAL competing offer = +$6,250 exact / +$6,355 sim (20/2000 rescinds), S3_SINGLE polite exploratory ask = +$1,250 exact (27/2000 rescinds), and S4_BLUFF fabricating a fake offer = -$3,500 exact / -$3,415 sim (596/2000 rescinds). You hold Offer A (5 business days left) and are in Company B's final stage (9 business days left). What is your best move?|||Trong Bài 9.3, bạn chạy Demo 1 (Đánh giá đòn bẩy offer cạnh tranh) và Demo 2 (Đồng bộ lịch & Mô phỏng Giá trị kỳ vọng — xác suất và mức tiền hoàn toàn giả định minh hoạ). Demo 1 so TARGET-A (TB 4 năm 95.250 SGD/năm) với offer văn bản thật COMP-B (108.500 SGD/năm — chênh 13.250 SGD/năm TB và 12.000 SGD tiền mặt Năm 1), ưu tiên kéo thưởng gia nhập (sign-on) và RSU trước lương cơ bản, đồng thời lưu ý gói OJT/intern (INTERN-E) thường theo khung chuẩn. Demo 2 cho thấy Offer A hết hạn sau 5 ngày làm việc trong khi Công ty B còn cần 9 ngày làm việc (2 ngày gọi HM + 4 ngày hội đồng + 3 ngày duyệt thư -> lệch +4 ngày, trạng thái SYNCABLE), và tính Giá trị kỳ vọng trên N=2.000 lượt có seed (seed=42, giả định phạt rút offer -$25.000): S1_ACCEPT = $0 (0 lần rút), S2_POLITE có offer cạnh tranh THẬT = +$6.250 đúng / +$6.355 mô phỏng (20/2000 lần rút), S3_SINGLE hỏi nhẹ 1 offer = +$1.250 (27/2000 lần rút), còn S4_BLUFF bịa offer giả = -$3.500 đúng / -$3.415 mô phỏng (596/2000 lần rút). Bạn đang cầm Offer A (còn 5 ngày làm việc) và ở vòng cuối Công ty B (còn 9 ngày làm việc). Nước đi nào tốt nhất?",
            "options": [
              "Counter Company A immediately today by claiming you already have a written 120,000 SGD offer from Company B, hoping to force a quick raise before Company B's committee even finishes meeting|||Phản hồi đề nghị tăng ngay hôm nay với Công ty A bằng cách tuyên bố bạn đã có offer văn bản 120.000 SGD từ Công ty B, hy vọng ép tăng nhanh trước cả khi hội đồng Công ty B họp xong",
              "Synchronize both timelines honestly: email Company A for a polite ~6-business-day deadline extension while asking Company B to expedite its final steps, then use real written numbers (sign-on and RSU first) if both land|||Đồng bộ lịch hai bên trung thực: gửi email lịch sự xin Công ty A gia hạn khoảng +6 ngày làm việc đồng thời nhờ Công ty B đẩy nhanh các bước cuối, rồi dùng con số văn bản thật (ưu tiên sign-on và RSU trước) khi cả hai về tay",
              "Sign Offer A today without asking for any extension, keep interviewing secretly with Company B, and plan to cancel your signed Offer A contract a week later if Company B pays more|||Ký ngay Offer A hôm nay mà không xin gia hạn, âm thầm phỏng vấn tiếp với Công ty B, và định bụng huỷ hợp đồng đã ký với Công ty A một tuần sau nếu Công ty B trả cao hơn",
              "Never negotiate any full-time offer at all because asking politely for a deadline extension or a review of sign-on/RSU almost always gets your offer rescinded immediately|||Không bao giờ thương lượng bất kỳ offer toàn thời gian nào vì chỉ cần hỏi lịch sự xin gia hạn hạn chót hay rà soát sign-on/RSU là offer gần như chắc chắn bị rút ngay lập tức"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 9.3 treats multi-offer scheduling like concurrency synchronization (similar to preventing the deploy/release races on notes.example): when Offer A has 5 business days and Company B needs 9 (+4 gap = SYNCABLE), politely asking A for ~6 extra business days while informing B of your deadline aligns both offers without lying. Once real written numbers exist, focusing on flexible levers (sign-on bonus + RSU top-up) gives the highest expected value (S2_POLITE +$6,250 vs S1_ACCEPT $0 and S4_BLUFF -$3,500). A is the most tempting trap because candidates fear losing time and fabricate 'already having' Company B's offer — which flips Expected Value negative (-$3,500; 596/2000 simulated rescinds) if Company A asks for breakdown details or verifies structures.|||B đúng: Bài 9.3 coi việc sắp lịch nhiều offer giống đồng bộ luồng song song (như tránh đua tiến trình deploy/phát hành trên notes.example): khi Offer A còn 5 ngày làm việc còn Công ty B cần 9 ngày (lệch +4 = SYNCABLE), gửi email lịch sự xin A gia hạn ~6 ngày làm việc đồng thời báo hạn chót để B đẩy nhanh sẽ giúp hai offer gặp nhau trung thực. Khi có con số văn bản thật, nhắm vào đòn bẩy dễ dịch chuyển (sign-on + RSU) mang lại Giá trị kỳ vọng cao nhất (S2_POLITE +$6.250 so với S1_ACCEPT $0 và S4_BLUFF -$3.500). A là bẫy hấp dẫn nhất vì ứng viên sợ lỡ nhịp nên nói quá thành 'đã có sẵn offer văn bản của B' — đẩy Giá trị kỳ vọng xuống âm (-$3.500; 596/2000 lượt mô phỏng bị rút) ngay khi A hỏi chi tiết cấu trúc gói."
          },
          {
            "question": "In Lesson 9.3 (Demo 3 — Negotiation Email Linter), you audit four English drafts before sending them to an overseas recruiter. DRAFT-1 (38 words, Score 0/100 -> REVISE_BEFORE_SENDING) fails five checks: missing appreciation, CRITICAL NO_ULTIMATUM, CRITICAL NO_BLUFF_RISK, missing concrete lever, and non-collaborative tone. DRAFT-3 (36 words, Score 65/100 -> REVISE_BEFORE_SENDING) fails CONCRETE_LEVER_OR_DECISION and sounds overly apologetic ('sorry to bother'). By contrast, DRAFT-2 (117 words, Score 100/100 -> READY_TO_SEND) and DRAFT-4 (graceful decline, 100/100) pass cleanly. Now imagine a foreign recruiter calls you unexpectedly on the phone with a verbal offer and asks on the spot: 'If we send this today, can you accept by tomorrow?' English is not your first language, and you have a real written competing offer. How should you respond?|||Trong Bài 9.3 (Demo 3 — Bộ kiểm email thương lượng), bạn chấm bốn bản nháp tiếng Anh trước khi gửi cho recruiter nước ngoài. DRAFT-1 (38 từ, 0/100 -> REVISE_BEFORE_SENDING) trượt năm lỗi: thiếu lời cảm ơn, cờ đỏ NO_ULTIMATUM (tối hậu thư), cờ đỏ NO_BLUFF_RISK (dấu hiệu nổ), thiếu đòn bẩy cụ thể và giọng thiếu hợp tác. DRAFT-3 (36 từ, 65/100 -> REVISE_BEFORE_SENDING) thiếu đòn bẩy cụ thể và quá khép nép ('sorry to bother'). Ngược lại, DRAFT-2 (117 từ, 100/100 -> READY_TO_SEND) và DRAFT-4 (từ chối lịch sự, 100/100) đạt tuyệt đối. Giả sử một recruiter nước ngoài gọi điện bất ngờ báo offer bằng lời và hỏi ngay: 'Nếu bên anh gửi hôm nay, em chốt trước ngày mai được không?' Tiếng Anh không phải tiếng mẹ đẻ của bạn, và bạn đang có một offer cạnh tranh bằng văn bản thật. Bạn nên ứng xử thế nào?",
            "options": [
              "Argue the exact base, sign-on, and RSU numbers live over the phone immediately using an ultimatum ('match my offer or I walk away'), because asking to reply by email tomorrow makes you look unprepared|||Tranh luận ngay các con số base, sign-on và RSU trực tiếp qua điện thoại kèm tối hậu thư ('không khớp mức này thì em bỏ'), vì xin trả lời qua email ngày mai sẽ trông thiếu chuẩn bị",
              "Send a short apologetic email saying 'Sorry to bother you, I don't want to be difficult, could you maybe look at the package if possible?' without naming any concrete lever or real comparison data|||Gửi một email ngắn đầy vẻ xin lỗi 'Sorry to bother you, I don't want to be difficult, could you maybe look at the package if possible?' mà không nêu bất kỳ đòn bẩy cụ thể hay dữ kiện so sánh thật nào",
              "Buy 24 hours warmly on the call (requesting the written breakdown and reasonable review time), then send a clear, appreciative email sharing your real competing numbers and asking to bridge the gap via sign-on or RSU|||Mua 24 giờ lịch sự trên cuộc gọi (xin bảng chi tiết bằng văn bản và thời gian xem xét hợp lý), rồi gửi email rõ ràng, thiện chí chia sẻ con số cạnh tranh thật và đề nghị thu hẹp chênh lệch qua sign-on hoặc RSU",
              "Hire a third-party coaching agency that offers to edit a PDF offer letter with higher numbers so your counter-email looks stronger, trusting that recruiters never cross-check compensation structures|||Thuê một dịch vụ môi giới nhận chỉnh sửa tệp PDF offer thành con số cao hơn cho email phản hồi thêm sức nặng, vì tin rằng recruiter không bao giờ đối chiếu cấu trúc đãi ngộ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Lesson 9.3 specifically recommends 'buying 24 hours' on surprise phone calls ('Thank you so much — I'm really excited about the team. Could you send the full breakdown in writing so I can review it carefully and get back to you within 24 hours?'), especially when English is your second language. Writing a DRAFT-2-style email (appreciation + genuine interest + verified real competing breakdown + concrete sign-on/RSU lever + collaborative close) avoids live language slips, cools down exploding-offer pressure calmly, and upholds Earn Trust. B is the most tempting trap for polite Vietnamese candidates (like DRAFT-3 scoring 65/100): saying 'sorry to bother' without a concrete number or lever gives the recruiter zero actionable data to take back to the compensation committee.|||C đúng: Bài 9.3 đặc biệt khuyên chiến thuật 'mua 24 giờ' khi recruiter gọi bất ngờ ('Thank you so much — I'm really excited about the team. Could you send the full breakdown in writing so I can review it carefully and get back to you within 24 hours?'), nhất là khi bạn yếu tiếng Anh. Soạn email chuẩn DRAFT-2 (cảm ơn + thiện chí + số liệu cạnh tranh thật + gọi đúng đòn bẩy sign-on/RSU + kết hợp tác) vừa tránh vấp từ khi ứng biến, vừa hạ nhiệt áp lực exploding offer một cách điềm tĩnh và giữ trọn uy tín Earn Trust. B là bẫy hấp dẫn nhất với sinh viên Việt Nam lịch sự (giống DRAFT-3 chỉ đạt 65/100): mở đầu 'sorry to bother' mà không nêu con số hay đòn bẩy cụ thể khiến recruiter không có dữ liệu rõ ràng để trình hội đồng đãi ngộ."
          },
          {
            "question": "In Lesson 9.4, you audit every step between signing a conditional offer and Day 1. Demo 1 flags CANDIDATE-B-SLOPPY (HIGH_RISK_DISCREPANCY, 5 flags: missing school doc, CV claiming GRADUATED while school record is IN_PROGRESS, 3-month date mismatch, inflating 'Backend Intern' to 'Backend Tech Lead', and listing capstone 'LabFlow' under paid employment instead of Projects) and flags CANDIDATE-C-CONTACT-LEAK for forgetting to tick 'Do not contact current employer yet'. Demo 2 computes backward start dates (hand-check domestic safe sequential total: 14d BG + 0d visa + 30d notice + 7d buffer = 51 days vs risky parallel overlap 37 days; seeded Monte Carlo N=5,000 gives RELOC-REGIONAL P90 = 105.5 days, <=75d only 2.5% on-time). Demo 3 blocks PROFILE-1-RUSHED-EXIT (8 issues across GATE-1 to GATE-4: resigning before BG & work pass clear, 20d notice vs 30d contract, missing deploy/cron/ownership/revocation runbooks, raw token 'ghp_DEMO_FAKE_TOKEN_NOT_REAL_999' in notes, and copying 'customer_export.csv' to a personal drive). Which post-signing sequence is clean and safe?|||Trong Bài 9.4, bạn kiểm toán trọn chặng từ lúc ký offer có điều kiện tới Day 1. Demo 1 gắn cờ CANDIDATE-B-SLOPPY (HIGH_RISK_DISCREPANCY, 5 lỗi: thiếu giấy tờ trường, CV ghi GRADUATED trong khi hồ sơ trường là IN_PROGRESS, lệch ngày bắt đầu 3 tháng, thổi phồng 'Backend Intern' thành 'Backend Tech Lead', và xếp đồ án 'LabFlow' vào việc làm trả lương thay vì mục Dự án) cùng CANDIDATE-C-CONTACT-LEAK do quên chọn 'Do not contact current employer yet'. Demo 2 tính ngược ngày bắt đầu (tính tay trong nước an toàn tuần tự: 14 ngày BG + 0 ngày visa + 30 ngày báo trước + 7 ngày đệm = 51 ngày so với song song rủi ro 37 ngày; Monte Carlo N=5.000 có seed cho RELOC-REGIONAL P90 = 105,5 ngày, chọn <=75 ngày chỉ kịp 2,5%). Demo 3 chặn PROFILE-1-RUSHED-EXIT (8 lỗi phủ GATE-1 tới GATE-4: báo nghỉ trước khi BG & giấy phép đạt, báo trước 20 ngày vs hợp đồng 30 ngày, thiếu runbook deploy/cron/chuyển quyền/thu hồi truy cập, dán token trần 'ghp_DEMO_FAKE_TOKEN_NOT_REAL_999' trong ghi chú và chép 'customer_export.csv' ra ổ cá nhân). Trình tự sau khi ký nào là sạch và an toàn?",
            "options": [
              "Match forms 100% to official records (LabFlow under Projects, tick 'Do not contact current employer'), plan start dates to P90, resign only after written BG + work-pass clearance, and hand over a clean secret-free runbook|||Khớp 100% biểu mẫu với chứng từ thật (xếp LabFlow mục Dự án, tích 'Do not contact current employer'), tính ngày bắt đầu theo P90, chờ văn bản đạt BG + giấy phép rồi mới báo nghỉ, và bàn giao runbook sạch token lẫn dữ liệu",
              "Resign from your current job the morning after signing the conditional offer so your start date shrinks from 51 to 37 days (or 75 days for relocation), trusting that background checks and work passes are mere formalities that never hit delays|||Nộp đơn nghỉ việc cũ ngay sáng hôm sau khi ký offer có điều kiện để rút ngày bắt đầu từ 51 xuống 37 ngày (hoặc 75 ngày khi chuyển vùng), vì tin rằng kiểm tra lý lịch và giấy phép lao động chỉ là thủ tục hình thức không bao giờ trễ",
              "List notes.example and LabFlow under paid employment with 'Tech Lead' titles so the screening vendor sees more work history, and save a copy of your old team's customer_export.csv plus deploy tokens in a shared handover doc so teammates can run deployments smoothly|||Khai notes.example và LabFlow vào mục việc làm trả lương với chức danh 'Tech Lead' để đơn vị thẩm tra thấy hồ sơ dày hơn, đồng thời lưu bản sao customer_export.csv cùng token deploy trong tài liệu bàn giao để đồng nghiệp chạy deploy cho tiện",
              "Skip asking your chosen references for permission beforehand so their feedback sounds spontaneous, and send your resignation email to all-staff Slack before meeting your manager 1:1 to guarantee complete transparency|||Không cần xin phép người tham chiếu trước để lời nhận xét nghe tự nhiên hơn, và gửi thông báo nghỉ việc lên kênh Slack chung của công ty trước khi gặp 1:1 quản lý để đảm bảo minh bạch tuyệt đối"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: Lesson 9.4 maps the exact four-gate sequence after signing a conditional offer: (1) Zero-mismatch background check (keep personal/capstone work like LabFlow & notes.example under Projects because vendors verify payroll, match exact contract titles/dates/degree status, tick 'Do not contact current employer yet', and brief consenting references); (2) Backward start-date planning to P90 (51d safe domestic, 105.5d P90 regional) and NEVER resigning until written BG + work-pass clearance arrives (GATE-1); (3) Meeting your manager 1:1 before emailing resignation and honoring contractual notice (GATE-2); and (4) Writing a clean deploy/cron/ownership/revocation runbook with ZERO raw tokens (echoing the Ultralytics PyPI 12/2024 token-hygiene lesson) and ZERO proprietary files copied to personal storage (GATE-3 & GATE-4). B is the most tempting trap because eager candidates want to start fast and overlap notice with background checks — which risks unemployment if screening hits a discrepancy or visa processing runs past 75 days (97.5% of simulated regional runs).|||A đúng: Bài 9.4 chỉ rõ trình tự bốn cổng sau khi ký offer có điều kiện: (1) Thẩm tra lý lịch không lệch dòng (xếp dự án cá nhân/đồ án như LabFlow & notes.example vào mục Dự án vì đơn vị thẩm tra đối chiếu bảng lương, khớp đúng chức danh/ngày tháng/trạng thái bằng cấp, tích 'Do not contact current employer yet' và xin phép trước người tham chiếu); (2) Tính ngược ngày bắt đầu theo phân vị P90 (51 ngày an toàn trong nước, 105,5 ngày P90 chuyển vùng) và TUYỆT ĐỐI không báo nghỉ trước khi có văn bản đạt BG + giấy phép lao động (GATE-1); (3) Gặp 1:1 quản lý trước khi gửi email nghỉ việc và tuân thủ ngày báo trước theo hợp đồng (GATE-2); và (4) Viết runbook bàn giao deploy/cron/chuyển quyền/thu hồi truy cập sạch hoàn toàn token trần (gắn bài học bảo mật token từ sự cố Ultralytics PyPI 12/2024) và không sao chép tệp dữ liệu công ty ra ổ cá nhân (GATE-3 & GATE-4). B là bẫy hấp dẫn nhất vì ứng viên hào hứng muốn đi làm sớm nên cho báo nghỉ chạy song song với thẩm tra lý lịch — dễ rơi vào cảnh mất cả hai việc nếu hồ sơ trễ hoặc giấy phép vượt 75 ngày (97,5% lượt mô phỏng chuyển vùng)."
          },
          {
            "question": "In Lesson 9.5 (Demo 1 & Demo 3 — preparation audit only, NOT legal visa advice), you compare four relocation readiness profiles against official government portals: P1-OJT (Year 3-4 student aiming Singapore later -> 20/100, 3 blockers: DEGREE_OR_EXP_CHECK, NO_SPONSOR_YET, UNVERIFIED_SOURCE_RISK from forum posts), P2-SG (1.5 yrs VN product co + degree -> 100/100 via Singapore MOM Employment Pass), P3-JP (2 yrs Japan client project + degree -> 80/100, 1 blocker PASSPORT_GAP < 12 months via Japan ISA), and P4-DE (3 yrs exp + degree -> 100/100 via Make it in Germany). Meanwhile Demo 3 issues STOP_DO_NOT_SIGN on CASE-3-RISKY-REMOTE with the red flag CRITICAL_ILLEGAL_WORK when an overseas startup suggests: 'Fly in on a tourist visa first and work from our office while we sort out your work pass later.' How should you research and execute a relocation path abroad?|||Trong Bài 9.5 (Demo 1 & Demo 3 — chỉ kiểm toán chuẩn bị, KHÔNG phải tư vấn pháp lý visa), bạn đối chiếu bốn hồ sơ chuyển ra nước ngoài theo cổng chính phủ chính thức: P1-OJT (sinh viên năm 3-4 nhắm Singapore về sau -> 20/100, 3 chặn: DEGREE_OR_EXP_CHECK, NO_SPONSOR_YET, UNVERIFIED_SOURCE_RISK do tin bài diễn đàn), P2-SG (1,5 năm công ty sản phẩm VN + bằng đại học -> 100/100 qua MOM Employment Pass Singapore), P3-JP (2 năm dự án khách Nhật + bằng đại học -> 80/100, 1 chặn PASSPORT_GAP hộ chiếu còn dưới 12 tháng qua ISA Nhật) và P4-DE (3 năm kinh nghiệm + bằng đại học -> 100/100 qua Make it in Germany). Cùng lúc, Demo 3 phát lệnh STOP_DO_NOT_SIGN cho CASE-3-RISKY-REMOTE với cờ đỏ CRITICAL_ILLEGAL_WORK khi một startup nước ngoài gợi ý: 'Cứ bay sang bằng visa du lịch làm ở văn phòng trước rồi công ty lo giấy phép lao động sau.' Bạn nên tìm hiểu và thực hiện lộ trình ra nước ngoài thế nào?",
            "options": [
              "Rely on salary thresholds and visa-point screenshots shared two years ago on social media groups, because government immigration rules in Singapore, Japan, Germany, and the US rarely change|||Tin vào mức lương tối thiểu và ảnh chụp bảng điểm visa chia sẻ từ hai năm trước trên các nhóm mạng xã hội, vì quy định nhập cư của Singapore, Nhật Bản, Đức và Mỹ hiếm khi thay đổi",
              "Accept the startup's suggestion to fly in on a tourist visa for the first two months while waiting for your work pass so you show strong Bias for Action and start onboarding faster|||Đồng ý với gợi ý của startup bay sang bằng visa du lịch làm hai tháng đầu trong lúc chờ giấy phép lao động để thể hiện tinh thần chủ động Bias for Action và vào việc nhanh hơn",
              "Pay a private 'guaranteed work-visa broker' upfront to file paperwork without a sponsoring employer, and keep using a passport with 5 months remaining validity to save renewal time|||Trả tiền trước cho một bên môi giới 'bao đậu visa lao động' tự nộp hồ sơ không cần doanh nghiệp bảo lãnh, và cứ dùng hộ chiếu còn hạn 5 tháng cho đỡ mất công đổi mới",
              "Verify current rules on official portals (mom.gov.sg, isa.go.jp, make-it-in-germany.com, and USCIS directly), work with employer counsel, keep >12m passport validity, and refuse tourist-visa work|||Kiểm luật mới nhất trên cổng chính phủ (mom.gov.sg, isa.go.jp, make-it-in-germany.com và trang USCIS), làm qua luật sư công ty bảo lãnh, giữ hộ chiếu >12 tháng và từ chối làm trên visa du lịch"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Lesson 9.5 sets a strict official-source rule for international relocation: (1) immigration criteria, salary floors, and point frameworks change regularly, so forum hearsay (UNVERIFIED_SOURCE_RISK) must be replaced by current official government portals — MOM Singapore (mom.gov.sg), ISA Japan (isa.go.jp), Make it in Germany (make-it-in-germany.com), and checking USCIS directly in your browser for US roles — alongside the sponsoring employer's Global Mobility / immigration counsel; (2) fix basic blockers early (like renewing a passport comfortably past 12 months in P3-JP); and (3) NEVER work on a tourist or business-visitor visa (CRITICAL_ILLEGAL_WORK), which violates immigration law and can cause deportation or long-term entry bans. B is the most tempting trap because eager junior engineers want to be helpful when a small overseas startup waves off visa formalities as 'temporary' — exposing the employee, not the startup, to severe legal consequences.|||D đúng: Bài 9.5 đặt kỷ luật nguồn chính thức tuyệt đối khi ra nước ngoài: (1) tiêu chí di trú, sàn lương và khung điểm thay đổi thường xuyên nên phải bỏ hẳn lời truyền miệng diễn đàn (UNVERIFIED_SOURCE_RISK) để kiểm thẳng cổng chính phủ hiện hành — MOM Singapore (mom.gov.sg), ISA Nhật Bản (isa.go.jp), Make it in Germany (make-it-in-germany.com), còn Mỹ tự kiểm trực tiếp trên trang USCIS — kết hợp luật sư di trú (Global Mobility) của công ty bảo lãnh; (2) gỡ sớm các chặn kỹ thuật như gia hạn hộ chiếu thoải mái trên 12 tháng (P3-JP); và (3) TUYỆT ĐỐI không làm việc trên visa du lịch hay công tác ngắn hạn (CRITICAL_ILLEGAL_WORK), hành vi vi phạm pháp luật di trú có thể dẫn tới trục xuất hoặc cấm nhập cảnh dài hạn. B là bẫy hấp dẫn nhất vì kỹ sư trẻ muốn tỏ ra nhiệt tình khi startup nhỏ gạt nhẹ thủ tục visa là 'tạm thời' — trong khi người chịu rủi ro pháp lý nặng nhất chính là người lao động."
          },
          {
            "question": "In Lesson 9.5 (Demo 2 & Demo 3 — strictly hypothetical pre-tax model, not personal tax advice), you evaluate working remotely from Vietnam (UTC+7) for an overseas tech team. Part 1 computes daily working-hour overlap (assuming team local hours 09:00-18:00): from VN 09:00-18:00, Singapore has 8.0h overlap, Tokyo 7.0h (9.0h on VN 07:00-16:00), Berlin 3.0h winter / 4.0h summer, and US West PST 0.0h (2.0h on VN 07:00-16:00). Part 2 compares a hypothetical $36,000/yr headline across contract modes BEFORE personal income tax: EOR / Local Entity with 26 paid days off keeps $36,000 ($19.23/hr), whereas an Independent Contractor self-funding equipment/insurance/FX fees keeps $32,460 with 0 days off (-9.83%) and only $28,914 with 26 unpaid days off (-19.68%, $15.45/hr — needing ~$43,993/yr or +22.2% headline just to match $36,000 EOR pre-tax). Meanwhile Demo 3 reminds you to declare Prior Inventions (notes.example, TaskHub) before signing, isolate a dedicated work laptop (remembering notes.example's 02/05/2026 incident where dev/test with real R2 keys polluted production with 64 test files), and stay alert to remote coding-test repo scams (echoing the real Dec 2024 Ultralytics PyPI supply-chain attack). Which remote-work practice is right?|||Trong Bài 9.5 (Demo 2 & Demo 3 — mô hình trước thuế hoàn toàn giả định, không phải tư vấn thuế cá nhân), bạn đánh giá việc làm remote từ Việt Nam (UTC+7) cho một đội kỹ thuật nước ngoài. Phần 1 tính giờ giao nhau hằng ngày (giả định giờ đội bạn 09:00-18:00 giờ địa phương): theo khung VN 09:00-18:00, Singapore giao 8,0h, Tokyo 7,0h (9,0h nếu làm VN 07:00-16:00), Berlin 3,0h mùa đông / 4,0h mùa hè, còn Bờ Tây Mỹ PST giao 0,0h (2,0h nếu làm VN 07:00-16:00). Phần 2 so sánh mức bìa giả định $36.000/năm giữa các dạng hợp đồng TRƯỚC thuế thu nhập cá nhân: EOR / Local Entity có 26 ngày nghỉ hưởng lương giữ $36.000 ($19,23/giờ), còn Independent Contractor tự lo thiết bị/bảo hiểm/phí FX chỉ giữ $32.460 nếu làm không nghỉ (-9,83%) và còn $28.914 nếu nghỉ 26 ngày không lương (-19,68%, $15,45/giờ — cần mức bìa ~$43.993/năm tức +22,2% mới ngang $36.000 EOR trước thuế). Đồng thời Demo 3 nhắc khai báo Prior Inventions (notes.example, TaskHub) trước khi ký, tách riêng laptop công việc (nhớ sự cố ngày 02/05/2026 trên notes.example khi chạy dev/test bằng khoá R2 thật làm sót 64 tệp rác trên production), và cảnh giác bẫy repo bài test remote gài mã độc (nhắc vụ tấn công chuỗi cung ứng Ultralytics PyPI tháng 12/2024). Thực hành làm remote nào dưới đây là đúng?",
            "options": [
              "Treat a $36,000 Independent Contractor invoice as financially identical to a $36,000 EOR salary, work full midnight-to-8am US shifts permanently, and keep Minh's notes.example/TaskHub projects unlisted so HR does not ask questions|||Coi hoá đơn $36.000 dạng Independent Contractor ngang giá trị với lương $36.000 dạng EOR, nhận làm hẳn ca đêm 0h-8h sáng theo giờ Mỹ dài hạn, và không khai báo các dự án cá nhân notes.example/TaskHub để HR đỡ hỏi nhiều",
              "Price Contractor rates higher (+22.2% pre-tax model) for unpaid leave, costs, and own tax filings; pick sustainable overlap over night shifts; declare Prior Inventions; isolate work hardware; and sandbox untrusted test repos|||Cộng bù mức Contractor (+22,2% mô hình trước thuế) cho ngày nghỉ không lương, chi phí và tự khai thuế; chọn giờ giao bền vững thay ca đêm; khai Prior Inventions; tách laptop công việc; và cô lập repo test lạ",
              "Use one shared personal MacBook holding Minh's production R2/SSH keys for both notes.example and your overseas client, and immediately run 'npm install' on any zip/repo sent by an unverified Telegram recruiter so you submit the take-home test fastest|||Dùng chung một chiếc MacBook cá nhân chứa sẵn khoá R2/SSH production cho cả notes.example lẫn khách hàng nước ngoài, và chạy ngay 'npm install' trên bất kỳ tệp zip/repo nào từ một recruiter Telegram chưa xác minh để nộp bài test sớm nhất",
              "Sign a Contractor agreement with 3-day termination notice without checking Net-15/Net-30 invoicing terms or local tax obligations, assuming the overseas startup automatically withholds your Vietnam personal income tax and social insurance|||Ký hợp đồng Contractor có điều khoản chấm dứt báo trước 3 ngày mà không kiểm hạn thanh toán Net-15/Net-30 hay nghĩa vụ thuế nội địa, vì cho rằng startup nước ngoài tự động khấu trừ thuế thu nhập cá nhân và bảo hiểm tại Việt Nam cho bạn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Lesson 9.5 highlights five realities of cross-border remote work from Vietnam: (1) a $36,000 Contractor invoice is NOT equal to a $36,000 EOR/Local Entity salary — unpaid leave (26 days), hardware/insurance, FX fees, shorter termination notice, and self-managed local tax/compliance shrink pre-tax retention by -19.68% (needing ~+22.2% headline just to match pre-tax, while real tax obligations must be verified with local authorities); (2) pick sustainable timezone overlap (SG 8h, Tokyo 7-9h, EU 3-4h, or async-first with US West) rather than health-destroying permanent night shifts (HEALTH_TIMEZONE_RISK); (3) attach a written Prior Inventions schedule listing notes.example and TaskHub before signing; (4) separate work and personal machines so production keys never cross-contaminate (like the 02/05/2026 R2 incident); and (5) inspect or sandbox untrusted remote coding-test repos rather than running unverified code on a key-bearing machine (Ultralytics PyPI Dec 2024 supply-chain lesson). A is the most tempting trap because 'earning USD from home in Vietnam' looks huge on paper until unpaid leave, self-funded costs, night-shift burnout, and undeclared IP ownership quietly eat the upside.|||B đúng: Bài 9.5 chỉ rõ năm thực tế của việc làm remote xuyên biên giới từ Việt Nam: (1) hoá đơn $36.000 dạng Contractor KHÔNG ngang lương $36.000 dạng EOR/Local Entity — nghỉ không lương (26 ngày), tự lo thiết bị/bảo hiểm, phí FX, thời hạn chấm dứt ngắn và tự chịu trách nhiệm kê khai thuế địa phương làm hụt -19,68% trước thuế (cần mức bìa ~+22,2% mới hoà vốn trước thuế, còn thuế thật phải kiểm theo cơ quan thuế địa phương); (2) chọn khung giờ giao bền vững (SG 8h, Tokyo 7-9h, EU 3-4h hoặc làm bất đồng bộ với Bờ Tây Mỹ) thay cho ca đêm bào mòn sức khoẻ (HEALTH_TIMEZONE_RISK); (3) đính kèm danh mục Prior Inventions khai rõ notes.example và TaskHub trước khi ký; (4) tách hẳn máy công việc với máy cá nhân để khoá production không bao giờ lẫn vào nhau (như sự cố R2 ngày 02/05/2026); và (5) kiểm tra hoặc chạy trong hộp cát cô lập đối với repo bài test từ nguồn lạ thay vì chạy trên máy chứa khoá thật (bài học chuỗi cung ứng Ultralytics PyPI 12/2024). A là bẫy hấp dẫn nhất vì viễn cảnh 'nhận lương đô ở Việt Nam' nghe rất hấp dẫn cho tới khi ngày nghỉ không lương, chi phí tự gánh, kiệt sức ca đêm và tranh chấp sở hữu trí tuệ dự án cá nhân âm thầm bào mòn hết lợi thế."
          }
        ]
      },
    },
  ],
};
