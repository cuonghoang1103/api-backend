/**
 * MAS291 — chương 12 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-12-01T14:06.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 12,
  lessons: [
    {
      title: "R.5 — How to take a progress test: 15 questions in 30 minutes|||R.5 — Cách làm bài Progress Test: 15 câu trong 30 phút",
      slug: "mas291-d12-5-cach-lam-pt",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Chiến lược làm 3 bài Progress Test MAS291 (15 câu/30 phút): phạm vi PT1–PT3, chia giờ 2 phút/câu, nhận diện dạng→công thức, dùng máy tính, 10 bẫy và kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Revision · Lesson R.5 · Progress Tests (30%) · Montgomery Ch 1–4, 6–11 · FLM sessions 18, 34, 60</span>
<h2>How to take a MAS291 Progress Test: 15 questions in 30 minutes without losing points to avoidable traps</h2>
<p class="lead">The three Progress Tests make up <strong>30% of your MAS291 final grade</strong> (10% each, taken at FLM sessions 18, 34, and 60). Each test gives you <strong>15 questions in 30 minutes</strong> — an average of just <strong>2 minutes per question</strong>. Most students do not lose marks because they cannot do arithmetic; they lose marks because they get stuck on one heavy calculation early, pick the wrong formula from an English word prompt, or fall into a sign, unit, or rounding trap. This lesson gives you the exact scope of PT1, PT2, and PT3, a proven 3-pass time strategy, a keyword-to-formula toolkit for every PT, general scientific calculator habits, the 10 deadliest PT traps with side-by-side numbers, and Python-verified drills.</p>

<div class="callout ok"><strong>Where this lesson sits in MAS291:</strong> Covers all three Progress Tests across <strong>Montgomery &amp; Runger Chapters 1–4 and 6–11</strong> (<strong>FLM sessions 18, 34, and 60</strong>; CLO1–CLO9). Use this alongside the one-page formula sheet in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bo-cong-thuc">Lesson R.1</a>, word-problem translation in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bai-toan-loi-van">Lesson R.4</a>, and the worked PT practice sheets (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pt1-luyen-de">PT1</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pt2-luyen-de">PT2</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pt3-luyen-de">PT3</a>). Next: for the 50-question, 60-minute Final Exam strategy, continue to <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">Lesson R.6</a>.</div>

<h3>0. Read the syllabus rules, chapter map, and symbols first</h3>
<p>Before practicing speed, make sure you are revising the <strong>exact chapters</strong> tested on each Progress Test. A common source of confusion in MAS291 is that the website numbers chapters 1–10 sequentially, while the textbook (Montgomery &amp; Runger) skips Chapter 5 in the FLM syllabus — so from descriptive statistics onward, the textbook chapter number is <strong>1 higher</strong> than the website chapter number.</p>

<table>
  <thead><tr><th>Progress Test</th><th>FLM session &amp; CLOs</th><th>Montgomery chapters</th><th>Website chapters</th><th>Core focus</th></tr></thead>
  <tbody>
    <tr><td><strong>PT1</strong></td><td>Session 18 · CLO1–CLO3</td><td>Ch 1, 2, 3</td><td>Ch 1, 2, 3</td><td>Statistical thinking, probability, Bayes, discrete random variables &amp; distributions</td></tr>
    <tr><td><strong>PT2</strong></td><td>Session 34 · CLO4–CLO6</td><td>Ch 4, 6, 7 (7.1–7.2)</td><td>Ch 4, 5, 6</td><td>Continuous distributions, normal approx, descriptive statistics &amp; plots, sampling distributions &amp; CLT</td></tr>
    <tr><td><strong>PT3</strong></td><td>Session 60 · CLO7–CLO9</td><td>Ch 8 (8.1–8.2, 8.4), Ch 9 (9.1–9.3, 9.5), Ch 10 (10.1–10.2, 10.6), Ch 11 (11.1–11.4, 11.8)</td><td>Ch 7, 8, 9, 10</td><td>Confidence intervals, hypothesis testing (1-sample &amp; 2-sample), simple linear regression &amp; correlation</td></tr>
  </tbody>
</table>

<div class="callout warn"><strong>Important syllabus notes (FLM sylID 13136):</strong> (1) To pass MAS291, <strong>every</strong> grading component must be strictly <strong>&gt; 0</strong> (all 3 PTs, 2 Assignments, Computer Project, and Final Exam), with Final Exam ≥ 4 and total grade ≥ 5. Missing one PT (0/10) fails the entire course regardless of your FE score! (2) Some older practice sets (such as <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pt2-luyen-de">the PT2 sheet</a>) include confidence intervals from Montgomery Ch 8, and some archived online PT tests run 25 minutes instead of 30 minutes — always confirm the exact cut-off chapter and time limit with your lecturer before test day. (3) Montgomery sections 8.3 (CI for variance), 9.4 (test for variance), 10.3–10.5 (nonparametric / paired / two-variance tests), and 11.5–11.7 are <strong>not</strong> in the FLM session list.</div>

<p>Quick pronunciation and meaning refresher for the symbols you will read under time pressure:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Σ (sigma, capital)</span><span class="v">Sum all terms; e.g., Σ x<sub>i</sub> means add every observation in the sample.</span></div>
  <div class="kv"><span class="k">μ, σ, σ², p, β₁, ρ</span><span class="v">Population <strong>parameters</strong> ("mu", "sigma", "sigma-squared", "p", "beta-one", "rho") — fixed unknown truths about the whole population.</span></div>
  <div class="kv"><span class="k">x̄, s, s², p̂, β̂₁, r</span><span class="v">Sample <strong>statistics</strong> ("x-bar", "s", "s-squared", "p-hat", "beta-one-hat", "r") — computed from sample data to estimate parameters.</span></div>
  <div class="kv"><span class="k">λ (lambda)</span><span class="v">Average event rate per unit interval in Poisson (mean = λ) and Exponential (mean = 1/λ — watch the reciprocal!).</span></div>
  <div class="kv"><span class="k">z<sub>α</sub>, z<sub>α/2</sub>, t<sub>α,ν</sub></span><span class="v">Montgomery right-tail critical values: area α (one-sided) or α/2 (two-sided) lies to the <strong>right</strong>; ν ("nu") = degrees of freedom (df).</span></div>
  <div class="kv"><span class="k">H₀ and H₁</span><span class="v">Null hypothesis ("H-naught", always carries = sign) and alternative hypothesis ("H-one", carries ≠, &gt;, or &lt;).</span></div>
</div>

<h3>1. What each Progress Test actually asks (mapped to real exam banks)</h3>
<p>Looking across real MAS291 Progress Test and Final Exam papers in the exam bank (<code>/exam?course=MAS291</code>), each PT mixes fast conceptual questions with short 1–2 step calculations and a handful of multi-step problems. Notice how predictable the question archetypes are once you group them by PT:</p>

<table>
  <thead><tr><th>PT</th><th>Fast conceptual &amp; reading questions (20–45 sec)</th><th>Standard 1–2 step calculations (1–2 min)</th><th>Heavy multi-step problems (3–5 min)</th></tr></thead>
  <tbody>
    <tr>
      <td><strong>PT1</strong><br>(Ch 1–3)</td>
      <td>Parameter vs. statistic; retrospective vs. observational vs. designed experiment; discrete vs. continuous RV; range of RV (without replacement or until first success); event set operations (A ∩ B&#39;, A ∪ B)</td>
      <td>Classical probability (coins/dice); addition rule &amp; complement; independence check P(A ∩ B) = P(A)P(B); conditional probability from a 2×2 table; missing PMF value; E(aX + b) &amp; V(aX + b); discrete uniform, binomial, geometric, Poisson single value</td>
      <td>Law of total probability &amp; Bayes&#39; theorem (2–3 branches); full E(X) &amp; SD table calculation; hypergeometric C(K,x)C(N−K,n−x)/C(N,n); negative binomial; cumulative "at least / at most" sums</td>
    </tr>
    <tr>
      <td><strong>PT2</strong><br>(M-Ch 4, 6, 7)</td>
      <td>Properties of PDF (f(x) ≠ P(X = x)); reading mode, range, or leaves of a stem-and-leaf plot; distinguishing frequency vs. relative vs. cumulative tables; true/false statements on box plots; conceptual CLT statements (E(X̄) = μ, shape for large n)</td>
      <td>Continuous uniform probability (length ratio) &amp; mean/SD; exponential survival e<sup>−λx</sup> or inverse percentile; F(x) → f(x) derivative or F(b) − F(a); standardizing normal Z &amp; inverse normal; sample mean, median, mode; SE(X̄) = σ/√n or solving for n</td>
      <td>Normal approximation to binomial/Poisson with ±0.5 continuity correction; sample variance s² from raw data; matching 5-number summary (min, Q₁, med, Q₃, max) on large datasets; P(X̄₁ − X̄₂ &gt; d) for two sample means</td>
    </tr>
    <tr>
      <td><strong>PT3</strong><br>(M-Ch 8–11)</td>
      <td>Interpreting a CI ("believable value" vs. "90% sure"); choosing critical value z vs. t &amp; tail sign; translating English claims into H₀ and H₁; meaning of residuals, slope, correlation r = 1, SSE minimized by OLS, units of Y vs. X</td>
      <td>1-sample z-CI or t-CI; proportion CI &amp; sample size n (round UP); 1-sample z₀, t₀, or P-value; reading Excel regression Summary Output to compute t₀ for β₀ or β₁; SS<sub>R</sub> = r²·SS<sub>T</sub>; correlation critical values ±t<sub>α/2,n−2</sub></td>
      <td>2-sample pooled standard deviation s<sub>p</sub>, t₀, and CI width; 2-sample z₀ and CI for μ₁ − μ₂; 2-proportion pooled z₀ and unpooled CI; computing β̂₁, β̂₀, r, se(β̂₁), or se(β̂₀) from raw data or Σx, Σy, Σx², Σy², Σxy</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">PT1 · Session 18</span><span class="lz-v">Builds the probability engine (Ch 1–3): set rules, Bayes, and discrete models. Master reading "without replacement", "given that", and "at least" here.</span></div>
  <div class="lz-layer"><span class="lz-k">PT2 · Session 34</span><span class="lz-v">Bridges to continuous curves &amp; data (M-Ch 4, 6, 7): areas under Normal/Exp/Uniform, data summaries, and the crucial shift from X (SD = σ) to X̄ (SE = σ/√n).</span></div>
  <div class="lz-layer"><span class="lz-k">PT3 · Session 60</span><span class="lz-v">Applies inference &amp; modeling (M-Ch 8–11): CIs, hypothesis tests, two-sample comparisons, and regression — the heaviest formula selection test.</span></div>
  <div class="lz-layer"><span class="lz-k">FE · 60 min</span><span class="lz-v">Combines all three PTs into 50 questions (1.2 min/question). If you master 2-minute triage in PT1–PT3, the FE becomes a speed upgrade rather than a shock (see Lesson R.6).</span></div>
</div>

<h3>2. The 30-minute time strategy: 2 minutes per question, conceptual first</h3>
<p>Every question on a Progress Test carries the <strong>exact same weight</strong> (1/15 of the test). Yet a conceptual question ("Which sum of squares is minimized by least squares?") takes <strong>25 seconds</strong>, whereas a pooled two-sample t-test or a 40-number box-plot check can take <strong>5 minutes</strong>. Treating all 15 questions in rigid numerical order (Q1 → Q2 → … → Q15) is the fastest way to run out of time.</p>

<p><strong>Intuition &amp; everyday analogy.</strong> Think of a 30-minute sprint bug-triage session before a release at FPT Software — or a barista facing 15 coffee orders during rush hour. If you spend 7 minutes hand-grinding one complicated specialty drink first while 5 plain iced coffees sit untouched, you miss your SLA on half the queue. Clearing the five 30-second orders first immediately banks a third of your score in under 4 minutes, calms your nerves, and leaves a clean 24-minute runway for calculations.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pass 1 · 0–6 min</span><span class="lz-t">Sweep conceptual &amp; instant reads</span><span class="lz-d">Scan Q1–Q15 once. Immediately answer every definition, H₀/H₁ setup, critical-value pick, and quick chart/table read (≤ 45 sec each). Flag medium/heavy math questions without starting them yet.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 2 · 6–22 min</span><span class="lz-t">Knock out 1–2 step calculations</span><span class="lz-d">Solve every flagged standard formula question (Poisson, Normal z, SE, sample size, 1-sample CI/test, SS<sub>R</sub> = r²·SS<sub>T</sub>). Enforce the <strong>2-minute kill switch</strong>: if you have not locked the formula within 90 seconds, skip and move on.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 3 · 22–28 min</span><span class="lz-t">Tackle the 2–3 heavy multi-step questions</span><span class="lz-d">Use your remaining calm minutes on Bayes trees, pooled s<sub>p</sub>, or Σx/Σy regression. Use calculator memory variables (STO) so you never retype intermediate decimals.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 4 · 28–30 min</span><span class="lz-t">Sanity-check &amp; zero blanks</span><span class="lz-d">Check bounds (probability in [0, 1], variance ≥ 0, sample size rounded UP, left-tail negative sign). Never leave any multiple-choice question blank — eliminate impossible options and pick the best remaining choice.</span></div>
</div>

<p><strong>What if you ignore the 2-minute switch?</strong> Suppose Q3 is a messy 40-observation box plot or a 3-branch Bayes problem that eats 7 minutes. Even if you eventually solve Q3, you just sacrificed 3 easy questions at Q13–Q15 that would have taken 2 minutes combined. In section 🐍 below, a 5,000-exam Monte Carlo simulation illustrates — under a chosen time-pressure assumption (5 easy, 7 medium, and 3 heavy questions whose raw time averages 35.75 min &gt; 30 min) — how switching from rigid sequential order to 3-Pass Triage cuts the chance of leaving ≥ 3 questions unfinished from <strong>33.2% down to 0.0%</strong> and avoids leaving easy points behind, using the exact same math skill.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — the "sunk-cost grind" on one ugly question.</strong> After spending 3 minutes on a calculation whose answer does not match options A–D, your brain whispers: "I already invested 3 minutes, let me redo it one more time!" That single decision often burns 6–7 minutes and triggers panic across the rest of the test. <strong>Rule:</strong> if your first calculation does not match any choice, take 20 seconds to check the top 3 quick bugs (sign, √n, ×2 for two-sided/width). If it still does not match, mark your best guess, flag the question, and immediately move on — only return in Pass 3 if time remains.</p></div>

<h3>3. Pattern-recognition to formula toolkit for PT1, PT2, and PT3</h3>
<p>In an English-language exam, you do not need to translate every word into Vietnamese. Train your eye to hunt for <strong>trigger phrases</strong> that lock the exact Montgomery formula in 10 seconds:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hunt the English trigger phrase</div><div class="lz-nsub">Underline words like "without replacement", "until the first", "per hour", "sample mean", "σ known / sample SD s", "assume equal variances", "does not exceed".</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lock the distribution or parameter</div><div class="lz-nsub">Discrete vs. continuous? Single item X vs. mean X̄? One sample vs. two? Mean μ vs. proportion p vs. slope β₁?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Check the hidden condition &amp; tail</div><div class="lz-nsub">Unit match for λ? Continuity correction ±0.5? df = n − 1 vs. n₁ + n₂ − 2 vs. n − 2? One-sided (α) vs. two-sided (α/2)?</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Compute &amp; run a 5-second bound check</div><div class="lz-nsub">Keep full precision in calculator memory; verify bounds, signs, and magnitude before clicking your answer.</div></div></div>
</div>

<h4>A. PT1 toolkit — Chapters 1, 2, 3 (Probability &amp; Discrete Distributions)</h4>
<table>
  <thead><tr><th>English trigger phrase in PT1</th><th>Pattern / Model</th><th>Montgomery formula to grab immediately</th></tr></thead>
  <tbody>
    <tr><td>"at least one" / "neither A nor B"</td><td>Complement &amp; De Morgan (2.3)</td><td>P(at least 1) = 1 − P(none); &nbsp; P(A&#39; ∩ B&#39;) = 1 − P(A ∪ B)</td></tr>
    <tr><td>"either A or B" / "mutually exclusive"</td><td>Addition rule (2.3)</td><td>P(A ∪ B) = P(A) + P(B) − P(A ∩ B); &nbsp; if mutually exclusive, P(A ∩ B) = 0</td></tr>
    <tr><td>"given that" / "if … what is P(…)"</td><td>Conditional &amp; Bayes (2.4, 2.7)</td><td>P(A | B) = P(A ∩ B) / P(B); &nbsp; Bayes: P(B<sub>j</sub> | A) = P(B<sub>j</sub>)P(A | B<sub>j</sub>) / Σ P(B<sub>i</sub>)P(A | B<sub>i</sub>)</td></tr>
    <tr><td>"independent" / "if and only if"</td><td>Independence (2.6)</td><td>Independent ⇔ P(A ∩ B) = P(A)·P(B) (never confuse with mutually exclusive!)</td></tr>
    <tr><td>"n trials, fixed p, independent"</td><td>Binomial B(n, p) (3.6)</td><td>f(x) = C(n, x)·p<sup>x</sup>·(1 − p)<sup>n−x</sup>; &nbsp; μ = np; &nbsp; σ² = np(1 − p)</td></tr>
    <tr><td>"until the first success" / "k-th trial is the first"</td><td>Geometric (3.7, Montgomery)</td><td>f(x) = (1 − p)<sup>x−1</sup>·p &nbsp;(x = 1, 2, …); &nbsp; μ = 1/p; &nbsp; σ² = (1 − p)/p²</td></tr>
    <tr><td>"until the r-th success"</td><td>Negative Binomial (3.7)</td><td>f(x) = C(x − 1, r − 1)·(1 − p)<sup>x−r</sup>·p<sup>r</sup> &nbsp;(x = r, r + 1, …); &nbsp; μ = r/p</td></tr>
    <tr><td>"without replacement" from N with K successes</td><td>Hypergeometric (3.8)</td><td>f(x) = C(K, x)·C(N − K, n − x) / C(N, n); &nbsp; μ = n·(K/N)</td></tr>
    <tr><td>"per hour / per page / per day" (rare counts)</td><td>Poisson (3.9)</td><td>f(x) = e<sup>−λ</sup>·λ<sup>x</sup> / x!; &nbsp; μ = σ² = λ &nbsp;(<strong>scale λ to target interval first!</strong>)</td></tr>
    <tr><td>"E(aX + b)" / "V(aX + b)" / "SD from PMF"</td><td>Linear transform &amp; moments (3.4)</td><td>E(aX + b) = aE(X) + b; &nbsp; V(aX + b) = a²V(X); &nbsp; V(X) = E(X²) − [E(X)]²</td></tr>
  </tbody>
</table>

<div class="formula"><span class="lbl">PT1 High-Frequency Trio (Montgomery Ch 2–3)</span>Bayes: P(B<sub>j</sub> | A) = [P(B<sub>j</sub>)·P(A | B<sub>j</sub>)] / [Σ<sub>i</sub> P(B<sub>i</sub>)·P(A | B<sub>i</sub>)]<br>Variance shortcut: V(X) = Σ x²·f(x) − [E(X)]² &nbsp;|&nbsp; V(aX + b) = a²·V(X)<br>Poisson (scaled λ): P(X = x) = (e<sup>−λ</sup> · λ<sup>x</sup>) / x! &nbsp;&nbsp;(check interval unit first!)</div>
<ul>
  <li><strong>Conditions:</strong> Bayes requires {B<sub>i</sub>} to be mutually exclusive and exhaustive (probabilities sum to 1); Binomial requires independent trials with constant p; Hypergeometric applies when sampling <em>without</em> replacement from finite N; Poisson requires independent events at constant rate λ per unit interval.</li>
</ul>

<h4>B. PT2 toolkit — Montgomery Chapters 4, 6, 7 (Website Ch 4, 5, 6)</h4>
<table>
  <thead><tr><th>English trigger phrase in PT2</th><th>Pattern / Model</th><th>Montgomery formula to grab immediately</th></tr></thead>
  <tbody>
    <tr><td>"PDF f(x)" / "CDF F(x)" (continuous)</td><td>Continuous RV (4.2–4.3)</td><td>f(x) = F&#39;(x); &nbsp; P(a &lt; X &lt; b) = F(b) − F(a); &nbsp; P(X = a) = 0 (&lt; and ≤ are identical)</td></tr>
    <tr><td>"uniformly distributed over [a, b]"</td><td>Continuous Uniform (4.5)</td><td>P(c &lt; X &lt; d) = (d − c)/(b − a); &nbsp; μ = (a + b)/2; &nbsp; σ = (b − a)/√12</td></tr>
    <tr><td>"exponential with mean μ" / "still functioning after x"</td><td>Exponential (4.8)</td><td>λ = 1/μ; &nbsp; P(X ≤ x) = 1 − e<sup>−λx</sup>; &nbsp; <strong>P(X &gt; x) = e<sup>−λx</sup></strong>; &nbsp; inverse: x = −ln(1 − q)/λ</td></tr>
    <tr><td>"normally distributed" / "k-th percentile / exceeds %"</td><td>Normal N(μ, σ²) (4.6)</td><td>Z = (X − μ)/σ; &nbsp; inverse: X = μ + z·σ (watch left vs. right tail!)</td></tr>
    <tr><td>"use normal to approximate binomial / Poisson"</td><td>Normal approx + CC (4.6)</td><td>Binomial: μ = np, σ = √(np(1 − p)) (np &gt; 5, n(1 − p) &gt; 5); Poisson: μ = λ, σ = √λ (λ &gt; 5); <strong>apply ±0.5 continuity correction!</strong></td></tr>
    <tr><td>"sample variance s²" / "IQR / outlier"</td><td>Descriptive stats (M-6.1, 6.4)</td><td>s² = [Σ x<sub>i</sub>² − (Σ x<sub>i</sub>)²/n] / (n − 1); &nbsp; IQR = Q₃ − Q₁; &nbsp; outlier if outside [Q₁ − 1.5·IQR, Q₃ + 1.5·IQR]</td></tr>
    <tr><td>"standard error of sample mean" / "probability sample mean X̄"</td><td>Sampling dist &amp; CLT (M-7.2)</td><td>SE(X̄) = σ/√n; &nbsp; Z = (X̄ − μ)/(σ/√n); &nbsp; two means: Z = [(X̄₁ − X̄₂) − (μ₁ − μ₂)] / √(σ₁²/n₁ + σ₂²/n₂)</td></tr>
  </tbody>
</table>

<div class="formula"><span class="lbl">PT2 High-Frequency Trio (Montgomery Ch 4, 6, 7)</span>Exponential survival: P(X &gt; x) = e<sup>−λx</sup> = e<sup>−x/μ</sup> &nbsp;&nbsp;(λ = 1/μ, x ≥ 0)<br>Normal approx with continuity correction: P(a &lt; X ≤ b) ≈ Φ( (b + 0.5 − μ)/σ ) − Φ( (a + 0.5 − μ)/σ )<br>CLT for sample mean X̄: Z = (X̄ − μ) / (σ / √n) &nbsp;&nbsp;|&nbsp;&nbsp; Sample variance: s² = [Σ x<sub>i</sub>² − (Σ x<sub>i</sub>)²/n] / (n − 1)</div>
<ul>
  <li><strong>Conditions:</strong> Normal approximation to Binomial requires np &gt; 5 and n(1 − p) &gt; 5 (Poisson requires λ &gt; 5); CLT for X̄ holds exactly for any n if the population is normal, and approximately for large n (conventionally n ≥ 30) regardless of population shape.</li>
</ul>

<h4>C. PT3 toolkit — Montgomery Chapters 8, 9, 10, 11 (Website Ch 7, 8, 9, 10)</h4>
<table>
  <thead><tr><th>English trigger phrase in PT3</th><th>Pattern / Model</th><th>Montgomery formula to grab immediately</th></tr></thead>
  <tbody>
    <tr><td>"CI for mean", σ known vs. σ unknown (sample SD s)</td><td>1-sample CI (M-8.1, 8.2)</td><td>Known σ: x̄ ± z<sub>α/2</sub>·(σ/√n); &nbsp; Unknown σ: x̄ ± t<sub>α/2,n−1</sub>·(s/√n); &nbsp; Width W = 2·ME</td></tr>
    <tr><td>"CI for proportion" / "how large a sample is needed"</td><td>Proportion CI &amp; n (M-8.1, 8.4)</td><td>p̂ ± z<sub>α/2</sub>·√(p̂(1 − p̂)/n); &nbsp; Mean n = ⌈(z<sub>α/2</sub>·σ/E)²⌉; &nbsp; Prop n = ⌈(z<sub>α/2</sub>/E)²·p(1 − p)⌉ (use p = 0.5 if unknown)</td></tr>
    <tr><td>"test claim / does not exceed / fewer than / differs"</td><td>1-sample test (M-9.1–9.3, 9.5)</td><td>Known σ: z₀ = (x̄ − μ₀)/(σ/√n); &nbsp; Unknown σ: t₀ = (x̄ − μ₀)/(s/√n), df = n − 1; &nbsp; Prop: <strong>z₀ = (p̂ − p₀)/√(p₀(1 − p₀)/n)</strong></td></tr>
    <tr><td>"two means", σ₁, σ₂ known</td><td>2-sample z (M-10.1)</td><td>z₀ = (x̄₁ − x̄₂ − Δ₀)/√(σ₁²/n₁ + σ₂²/n₂); &nbsp; CI: (x̄₁ − x̄₂) ± z<sub>α/2</sub>·√(σ₁²/n₁ + σ₂²/n₂)</td></tr>
    <tr><td>"two means, assume equal variances" / "pooled SD"</td><td>Pooled 2-sample t (M-10.2)</td><td>s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²]/(n₁ + n₂ − 2); &nbsp; t₀ = (x̄₁ − x̄₂ − Δ₀)/[s<sub>p</sub>·√(1/n₁ + 1/n₂)], <strong>df = n₁ + n₂ − 2</strong></td></tr>
    <tr><td>"two proportions" — test vs. CI</td><td>2-proportion z (M-10.6)</td><td>Test H₀: p₁ = p₂ ⇒ <strong>pooled</strong> p̂ = (X₁ + X₂)/(n₁ + n₂), SE = √(p̂(1 − p̂)(1/n₁ + 1/n₂)); &nbsp; CI ⇒ <strong>unpooled</strong> SE = √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂)</td></tr>
    <tr><td>"regression line", "residuals", "SS<sub>R</sub>", "test slope / ρ = 0"</td><td>Simple linear regression (M-11)</td><td>β̂₁ = S<sub>xy</sub>/S<sub>xx</sub>; &nbsp; β̂₀ = ȳ − β̂₁x̄; &nbsp; r = S<sub>xy</sub>/√(S<sub>xx</sub>S<sub>yy</sub>); &nbsp; SS<sub>R</sub> = r²·SS<sub>T</sub>; &nbsp; σ̂² = SS<sub>E</sub>/(n − 2); &nbsp; t₀ = (β̂₁ − β₁,₀)/se(β̂₁) = r√(n − 2)/√(1 − r²), <strong>df = n − 2</strong></td></tr>
  </tbody>
</table>

<div class="formula"><span class="lbl">PT3 High-Frequency Quartet (Montgomery Ch 8–11)</span>Sample size (ALWAYS round UP ⌈ ⌉): n = ⌈ (z<sub>α/2</sub> · σ / E)² ⌉ &nbsp;|&nbsp; n = ⌈ (z<sub>α/2</sub> / E)² · p(1 − p) ⌉ (worst case p = 0.5)<br>1-prop test (uses p₀, NOT p̂): z₀ = (p̂ − p₀) / √( p₀(1 − p₀) / n )<br>Pooled 2-sample t (equal var, df = n₁ + n₂ − 2): s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²] / (n₁ + n₂ − 2)<br>Simple regression (df = n − 2): β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> &nbsp;|&nbsp; β̂₀ = ȳ − β̂₁x̄ &nbsp;|&nbsp; SS<sub>R</sub> = r² · SS<sub>T</sub> &nbsp;|&nbsp; t₀ = r·√(n − 2) / √(1 − r²)</div>
<ul>
  <li><strong>Conditions:</strong> t-procedures assume approximately normal population(s) (or large n); proportion z-procedures require large samples (expected counts ≥ 5); pooled t requires independent normal samples with equal variances σ₁² = σ₂²; linear regression inference assumes independent normal errors with constant variance and df = n − 2.</li>
</ul>

<h3>4. Using a scientific calculator efficiently (general workflow only)</h3>
<div class="callout warn"><strong>Exam-rule disclaimer:</strong> This section gives <strong>general scientific calculator habits</strong> only. We do <strong>not</strong> claim which specific calculator brands or models are allowed in your exam room — always check your campus exam notice and ask your proctor before bringing any calculator to a Progress Test or Final Exam.</div>

<p>On any standard non-programmable scientific calculator with statistical modes, four habits can save you <strong>4 to 6 minutes</strong> across a 15-question Progress Test while eliminating most arithmetic typos:</p>
<ol>
  <li><strong>1-Variable Statistics mode (<code>STAT 1-VAR</code>) for PT2 &amp; PT3:</strong> Instead of computing x̄, subtracting x<sub>i</sub> − x̄, squaring each term, and dividing by n − 1 manually, enter the raw list once into <code>1-VAR</code> mode and read off <code>n</code>, <code>Σx</code>, <code>Σx²</code>, <code>x̄</code>, and <strong><code>s<sub>x</sub></code></strong> (sample SD dividing by n − 1). <em>Bonus trick for PT1 discrete PMF tables:</em> if your calculator supports a Frequency column (<code>FREQ</code>) in <code>1-VAR</code> mode, entering X values and probabilities P(X) lets you check E(X) = x̄ and population SD σ<sub>x</sub> = √V(X) directly (here you DO want σ<sub>x</sub> because the probabilities already sum to 1 — verify on a tiny 2-value PMF first!).</li>
  <li><strong>2-Variable Linear Regression mode (<code>STAT A+BX</code>) for PT3 Ch 11:</strong> Enter each (x<sub>i</sub>, y<sub>i</sub>) pair once to read <code>Σx</code>, <code>Σy</code>, <code>Σx²</code>, <code>Σy²</code>, <code>Σxy</code>, intercept <code>β̂₀</code>, slope <code>β̂₁</code>, and correlation <code>r</code> in 40 seconds. <strong>Verify before exam day</strong> whether your calculator displays <code>y = A + Bx</code> (where B is the slope) or <code>y = Ax + B</code> (where A is the slope) — mixing up A and B is a classic lost point!</li>
  <li><strong>Store intermediate values in memory variables (<code>STO A, B, C</code> &amp; <code>Ans</code>):</strong> Never write down a rounded 2-decimal number like <code>s<sub>p</sub> = 4.47</code> and retype it into the next step. Store <code>s<sub>p</sub></code> in memory <code>A</code>, store <code>SE</code> in memory <code>B</code>, and divide <code>(x̄₁ − x̄₂) / B</code> at full internal precision. That avoids cascading rounding drift that pushes your answer off the 4-decimal exam choice.</li>
  <li><strong>Use built-in <code>nCr</code>, <code>nPr</code>, <code>x!</code>, <code>e<sup>x</sup></code>, <code>ln</code> keys cleanly:</strong> For hypergeometric probabilities like C(17, 2)·C(13, 4)/C(30, 6), type it as one expression using <code>nCr</code> rather than expanding <code>30!</code> (which is ~2.65 × 10<sup>32</sup> and loses precision or overflows on some calculators).</li>
</ol>

<p><strong>30-second pre-exam calculator self-check (do this before the clock starts):</strong> (1) Clear old <code>STAT</code> memory so leftover numbers from your previous problem do not contaminate your next question; (2) check that your display is in normal decimal mode (not stuck in <code>FIX 2</code>, which hides the 3rd and 4th decimal places); (3) test <code>1-VAR</code> on the tiny sample <code>{2, 4, 6}</code>: you MUST see <strong><code>x̄ = 4</code></strong> and sample SD <strong><code>s<sub>x</sub> = 2</code></strong> (whereas population SD <code>σ<sub>x</sub> ≈ 1.6330</code> — know which button is which!). For more on why sample variance divides by n − 1, review <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">Lesson 5.3</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — reading <code>σ<sub>x</sub></code> instead of <code>s<sub>x</sub></code> (or leaving old rows in STAT mode).</strong> Nearly every scientific calculator displays BOTH <code>σ<sub>x</sub></code> (divides by n) and <code>s<sub>x</sub></code> (divides by n − 1) right next to each other. On a small sample like n = 4 (<code>{10, 14, 16, 20}</code>), <code>σ<sub>x</sub>² = 13.0000</code> whereas the true sample variance is <code>s<sub>x</sub>² = 17.3333</code> — a 25% error! And if you enter 5 numbers for Question 6 after entering 8 numbers for Question 2 without clearing STAT mode, rows 6–8 stay silently in memory and ruin x̄ and s<sub>x</sub>.</p></div>

<h3>5. The 10 deadliest PT traps — with side-by-side numbers</h3>
<p>Every trap below appears repeatedly as an intentional distractor option in real MAS291 PT and FE papers. All numerical pairs are verified in Python in section 🐍 below:</p>

<table>
  <thead><tr><th>#</th><th>PT &amp; Topic</th><th>The deadly mistake</th><th>Concrete numerical example</th><th>Correct vs. Trap</th><th>5-second defense</th></tr></thead>
  <tbody>
    <tr><td><strong>1</strong></td><td>PT1 · Ch 2</td><td>Swapping P(B | A) with P(A | B) in Bayes</td><td>P(B) = 0.20, P(A | B) = 0.90, P(A | B&#39;) = 0.10; find P(B | A)</td><td><strong>0.6923</strong> vs. 0.9000</td><td>"Given A" means A goes on the <strong>right</strong> of | and P(A) goes in the denominator.</td></tr>
    <tr><td><strong>2</strong></td><td>PT1 · Ch 3</td><td>Confusing &lt; with ≤ on discrete RVs</td><td>X ~ B(10, 0.30); find P(X &lt; 3)</td><td><strong>0.3828</strong> vs. 0.6496</td><td>Rewrite discrete strict inequalities as integers first: X &lt; 3 means X ≤ 2.</td></tr>
    <tr><td><strong>3</strong></td><td>PT1 · Ch 3</td><td>Forgetting to rescale Poisson λ to the target time/space unit</td><td>λ = 8 calls/hour; find P(X = 1) in <strong>15 min</strong></td><td><strong>0.2707</strong> vs. 0.0027</td><td>Circle the unit of λ and the unit of the question; scale λ = 8 × (15/60) = 2 first.</td></tr>
    <tr><td><strong>4</strong></td><td>PT2 · M-Ch 4</td><td>Plugging mean μ directly as λ in Exponential (or flipping P(X &gt; x) and P(X ≤ x))</td><td>Exponential with mean μ = 4 min; find P(X &gt; 6)</td><td><strong>0.2231</strong> vs. 0.7769 (or 0.0000)</td><td>Write λ = 1/μ = 0.25 immediately; "still works / exceeds" = e<sup>−x/μ</sup> (no "1 −").</td></tr>
    <tr><td><strong>5</strong></td><td>PT2 · M-Ch 4</td><td>Omitting ±0.5 continuity correction in Normal approximation</td><td>X ~ B(100, 0.40); approximate P(X ≤ 45)</td><td><strong>0.8692</strong> vs. 0.8463 (Exact 0.8689)</td><td>Draw the bar for 45: it stretches from 44.5 to 45.5, so ≤ 45 ends at 45.5.</td></tr>
    <tr><td><strong>6</strong></td><td>PT2 · M-Ch 6–7</td><td>Dividing s² by n instead of n − 1; using σ instead of σ/√n for X̄</td><td>s² of {10, 14, 16, 20}; SE(X̄) when σ = 12, n = 16</td><td><strong>17.3333</strong> vs. 13.0000; <strong>3.0000</strong> vs. 12.0000</td><td>Ask: "sample or population?" (n − 1) and "one item X or mean X̄?" (÷ √n).</td></tr>
    <tr><td><strong>7</strong></td><td>PT3 · M-Ch 8</td><td>Rounding sample size n DOWN instead of UP (or writing E = 4 instead of 0.04)</td><td>95% CI for μ, σ = 10, E = 2.5 → raw n = 61.4656</td><td><strong>62</strong> vs. 61</td><td>Sample size n is the ONE formula you ALWAYS round <strong>UP</strong> (even 61.01 → 62).</td></tr>
    <tr><td><strong>8</strong></td><td>PT3 · M-Ch 8–9</td><td>Using α instead of α/2 for two-sided tests/CIs, or forgetting ×2 on P-value / CI width</td><td>Two-sided test H₁: μ ≠ μ₀ with z₀ = 2.10; find P-value</td><td><strong>0.0357</strong> vs. 0.0179</td><td>Two-sided = two tails (×2 on P-value; z<sub>α/2</sub> in CI); Width = 2 × ME.</td></tr>
    <tr><td><strong>9</strong></td><td>PT3 · M-Ch 9–10</td><td>Using p̂ instead of p₀ in 1-prop test SE (or pooling in 2-prop CI)</td><td>Test H₀: p = 0.20 vs. <strong>H₁: p ≠ 0.20, α = 0.05 (two-sided)</strong>, n = 100, X = 28 (p̂ = 0.28)</td><td><strong>z₀ = 2.0000</strong> (Reject, ≥ 1.96) vs. 1.7817 (Fail to reject since 1.7817 &lt; 1.96!)</td><td>Hypothesis test lives inside H₀ ⇒ use p₀ (1-prop) or pooled p̂ (2-prop). CI uses p̂<sub>i</sub>!</td></tr>
    <tr><td><strong>10</strong></td><td>PT3 · M-Ch 11</td><td>Computing SS<sub>R</sub> = r·SS<sub>T</sub> instead of r²·SS<sub>T</sub>, or using df = n − 1 instead of n − 2</td><td>SS<sub>T</sub> = 200, r = 0.80; t<sub>0.025,df</sub> when n = 12</td><td><strong>128.00</strong> vs. 160.00; <strong>2.2281</strong> vs. 2.2010</td><td>Proportion explained is <strong>R² = r²</strong>; simple regression estimates 2 parameters (β₀, β₁) ⇒ df = n − 2.</td></tr>
  </tbody>
</table>

<h3>✍ Worked examples by hand</h3>
<p>Solve all four worked examples on paper with your calculator before inspecting the Python verification blocks. Together they cover every major archetype across PT1, PT2, and PT3, finishing at full PT3/FE difficulty.</p>

<h4>Example 1 (PT1 speed drill — Bayes&#39; theorem + Poisson with unit conversion, Montgomery Ch 2.7 &amp; 3.9)</h4>
<p><strong>Problem.</strong> (a) A print shop near FPTU routes 65% of student print jobs to Printer A (paper-jam rate 2%) and 35% to Printer B (paper-jam rate 6%). A randomly chosen job jams. Find the probability it was routed to Printer B. (b) On a demo backend server (hypothetical), HTTP 5xx errors follow a Poisson process with an average of 6 errors per hour. Find the probability of observing <strong>at least 2</strong> errors during a <strong>20-minute</strong> deployment window.</p>
<ul>
  <li><strong>Recognize the patterns &amp; English triggers:</strong> (a) "a job jams, find probability it was Printer B" = backward conditional probability P(B | Jam) ⇒ <strong>Bayes&#39; theorem</strong> (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">Lesson 2.7</a>). (b) "errors per hour" + "at least 2 in 20 minutes" ⇒ <strong>Poisson</strong> with unit conversion + complement rule (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">Lesson 3.8</a>).</li>
  <li><strong>Part (a) — Step by step:</strong><br>
  Step 1 (Total probability of a jam): P(Jam) = P(A)·P(Jam | A) + P(B)·P(Jam | B) = 0.65 × 0.02 + 0.35 × 0.06 = 0.0130 + 0.0210 = <strong>0.0340</strong>.<br>
  Step 2 (Bayes&#39; theorem): P(B | Jam) = [P(B)·P(Jam | B)] / P(Jam) = 0.0210 / 0.0340 = 21 / 34 ≈ <strong>0.6176</strong>.<br>
  <em>Sanity check:</em> P(A | Jam) = 0.0130 / 0.0340 ≈ 0.3824, and 0.6176 + 0.3824 = 1.0000 ✓. Even though Printer B handles only 35% of jobs, its higher jam rate makes it responsible for over 61% of jams!</li>
  <li><strong>Part (b) — Step by step:</strong><br>
  Step 1 (Scale λ to 20 minutes): 20 minutes = 20 / 60 = 1/3 hour ⇒ λ<sub>20</sub> = 6 × (1/3) = <strong>2.0</strong> errors per 20 minutes.<br>
  Step 2 (Use complement for "at least 2"): P(X ≥ 2) = 1 − P(X ≤ 1) = 1 − [P(X = 0) + P(X = 1)].<br>
  Step 3 (Evaluate Poisson PMF): P(X = 0) = e<sup>−2</sup> · 2<sup>0</sup> / 0! = e<sup>−2</sup> ≈ 0.1353; &nbsp; P(X = 1) = e<sup>−2</sup> · 2<sup>1</sup> / 1! = 2e<sup>−2</sup> ≈ 0.2707.<br>
  Step 4 (Subtract): P(X ≥ 2) = 1 − (0.1353 + 0.2707) = 1 − 0.4060 = <strong>0.5940</strong>.</li>
  <li><strong>Conclusion:</strong> Given a jammed job, the probability it came from Printer B is <strong>0.6176</strong>; the probability of at least 2 errors in 20 minutes is <strong>0.5940</strong> (forgetting to scale λ would falsely give 0.9826!).</li>
</ul>
<pre><code class="language-python">import math
from tk import poisson_pmf, poisson_cdf

# Part (a): PT1 - Bayes theorem (Ch2, Montgomery 2.7)
p_a, p_b = 0.65, 0.35
p_jam_a, p_jam_b = 0.02, 0.06
p_jam = p_a * p_jam_a + p_b * p_jam_b
p_b_given_jam = (p_b * p_jam_b) / p_jam
p_a_given_jam = (p_a * p_jam_a) / p_jam

print("=== Example 1a: Bayes (PT1 - Ch2) ===")
print(f"P(Jam) = {p_jam:.4f}")
print(f"P(B | Jam) = {p_b_given_jam:.4f}")
print(f"Check P(A | Jam) + P(B | Jam) = {p_a_given_jam + p_b_given_jam:.4f}")
print(f"Trap P(B and Jam) only = {p_b * p_jam_b:.4f}")

# Part (b): PT1 - Poisson with unit conversion (Ch3, Montgomery 3.9)
lam_hour = 6.0
lam_20min = lam_hour * (20 / 60)
p_at_least_2 = 1.0 - poisson_cdf(1, lam_20min)
p_trap_wrong_unit = 1.0 - poisson_cdf(1, lam_hour)
p_trap_strict_gt2 = 1.0 - poisson_cdf(2, lam_20min)

print("=== Example 1b: Poisson unit change (PT1 - Ch3) ===")
print(f"lambda (20 min) = {lam_20min:.4f}")
print(f"P(X &lt;= 1) = {poisson_cdf(1, lam_20min):.4f}")
print(f"P(X &gt;= 2) = {p_at_least_2:.4f}")
print(f"Trap forgot unit conversion (lambda = 6): {p_trap_wrong_unit:.4f}")
print(f"Trap P(X &gt; 2) instead of P(X &gt;= 2): {p_trap_strict_gt2:.4f}")</code></pre>
<div class="out">=== Example 1a: Bayes (PT1 - Ch2) ===
P(Jam) = 0.0340
P(B | Jam) = 0.6176
Check P(A | Jam) + P(B | Jam) = 1.0000
Trap P(B and Jam) only = 0.0210
=== Example 1b: Poisson unit change (PT1 - Ch3) ===
lambda (20 min) = 2.0000
P(X &lt;= 1) = 0.4060
P(X &gt;= 2) = 0.5940
Trap forgot unit conversion (lambda = 6): 0.9826
Trap P(X &gt; 2) instead of P(X &gt;= 2): 0.3233</div>

<h4>Example 2 (PT2 speed drill — Normal approximation with continuity correction + Sampling distribution of X̄, Montgomery Ch 4.6 &amp; 7.2)</h4>
<p><strong>Problem.</strong> (a) An automated PCB tester flags 20% of boards for rework (p = 0.20). In a random batch of n = 250 boards, use the normal approximation with continuity correction to approximate P(42 &lt; X ≤ 56). (b) API response time on a web endpoint (hypothetical) has mean μ = 180 ms and standard deviation σ = 24 ms. For a random sample of n = 36 requests, find P(X̄ &gt; 186).</p>
<ul>
  <li><strong>Recognize the patterns &amp; English triggers:</strong> (a) "normal approximation" to binomial counts with strict "&lt;" on the left and "≤" on the right ⇒ apply ±0.5 continuity correction carefully (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">Lesson 4.8</a>). (b) "sample mean X̄" of n = 36 ≥ 30 ⇒ CLT with SE = σ/√n (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">Lesson 6.4</a>).</li>
  <li><strong>Part (a) — Step by step:</strong><br>
  Step 1 (Check conditions &amp; parameters): np = 250 × 0.20 = 50 &gt; 5; &nbsp; n(1 − p) = 250 × 0.80 = 200 &gt; 5 ✓.<br>
  μ = 50; &nbsp; σ = √(250 × 0.20 × 0.80) = √40 ≈ 6.3246.<br>
  Step 2 (Continuity correction): Because X is an integer, 42 &lt; X ≤ 56 means <strong>43 ≤ X ≤ 56</strong>. Expanding by 0.5 on each side gives the continuous interval <strong>[42.5, 56.5]</strong>.<br>
  Step 3 (Standardize): z₁ = (42.5 − 50) / 6.3246 ≈ −1.1859 (table: −1.19); &nbsp; z₂ = (56.5 − 50) / 6.3246 ≈ +1.0277 (table: +1.03).<br>
  Step 4 (Subtract Φ): Using Python exact z: Φ(1.0277) − Φ(−1.1859) ≈ 0.8480 − 0.1178 = <strong>0.7301</strong>. <em>Rounding note:</em> rounding z to 2 decimal places as in Montgomery&#39;s z-table gives Φ(1.03) − Φ(−1.19) = 0.8485 − 0.1170 = <strong>0.7315</strong> (difference of 0.0014 from intermediate rounding). On a multiple-choice exam that uses a z-table (or printed Φ values), pick the option closest to the 2-decimal-rounded z result (0.7315 here). The fact that 0.7315 matches the exact Binomial sum to 4 decimal places is purely coincidental.</li>
  <li><strong>Part (b) — Step by step:</strong><br>
  Step 1 (Standard error of X̄): SE(X̄) = σ / √n = 24 / √36 = 24 / 6 = <strong>4.0000 ms</strong>.<br>
  Step 2 (Standardize): z = (186 − 180) / 4 = <strong>1.5000</strong>.<br>
  Step 3 (Right tail): P(X̄ &gt; 186) = 1 − Φ(1.50) = 1 − 0.9332 = <strong>0.0668</strong>.<br>
  <em>Contrast with trap:</em> forgetting /√36 uses σ = 24, giving z = 0.25 and P = 0.4013 — six times too large!</li>
  <li><strong>Conclusion:</strong> The probability that a batch of 250 boards has between 43 and 56 boards needing rework is approximately <strong>0.7301</strong> (0.7315 if z is rounded to 2 decimal places per the z-table; the exact Binomial probability is 0.7315); the probability that a 36-request mean latency exceeds 186 ms is <strong>0.0668</strong>.</li>
</ul>
<pre><code class="language-python">import math
from tk import z_cdf, binom_pmf

# Part (a): PT2 - Normal approx to Binomial with continuity correction (M-Ch4.6)
n, p = 250, 0.20
mu = n * p
sigma = math.sqrt(n * p * (1 - p))
# 42 &lt; X &lt;= 56 means discrete 43 &lt;= X &lt;= 56 -&gt; continuous [42.5, 56.5]
z1 = (42.5 - mu) / sigma
z2 = (56.5 - mu) / sigma
p_approx_exact_z = z_cdf(z2) - z_cdf(z1)
p_approx_table_z = z_cdf(round(z2, 2)) - z_cdf(round(z1, 2))
p_exact_binom = sum(binom_pmf(k, n, p) for k in range(43, 57))
# Trap: no continuity correction (42 and 56)
p_trap_no_cc = z_cdf((56 - mu) / sigma) - z_cdf((42 - mu) / sigma)

print("=== Example 2a: Normal approx with CC (PT2 - M-Ch4) ===")
print(f"mu = {mu:.4f}, sigma = {sigma:.4f}")
print(f"z1 = {z1:.4f} (table {round(z1, 2):.2f}), z2 = {z2:.4f} (table {round(z2, 2):.2f})")
print(f"Normal approx (exact z) = {p_approx_exact_z:.4f}")
print(f"Normal approx (2-dec z) = {p_approx_table_z:.4f}")
print(f"Exact Binomial sum      = {p_exact_binom:.4f}")
print(f"Trap no continuity corr = {p_trap_no_cc:.4f}")

# Part (b): PT2 - Sampling distribution of X-bar (M-Ch7.2)
mu_api, sigma_api, n_req = 180.0, 24.0, 36
se = sigma_api / math.sqrt(n_req)
z_bar = (186.0 - mu_api) / se
p_xbar_gt_186 = 1.0 - z_cdf(z_bar)
# Trap: using sigma instead of sigma/sqrt(n)
z_trap_single = (186.0 - mu_api) / sigma_api
p_trap_single = 1.0 - z_cdf(z_trap_single)

print("=== Example 2b: Sampling distribution of X-bar (PT2 - M-Ch7) ===")
print(f"SE(X-bar) = {se:.4f}, z = {z_bar:.4f}")
print(f"P(X-bar &gt; 186) = {p_xbar_gt_186:.4f}")
print(f"Trap forgot /sqrt(n): z = {z_trap_single:.4f}, P(X &gt; 186) = {p_trap_single:.4f}")</code></pre>
<div class="out">=== Example 2a: Normal approx with CC (PT2 - M-Ch4) ===
mu = 50.0000, sigma = 6.3246
z1 = -1.1859 (table -1.19), z2 = 1.0277 (table 1.03)
Normal approx (exact z) = 0.7301
Normal approx (2-dec z) = 0.7315
Exact Binomial sum      = 0.7315
Trap no continuity corr = 0.7257
=== Example 2b: Sampling distribution of X-bar (PT2 - M-Ch7) ===
SE(X-bar) = 4.0000, z = 1.5000
P(X-bar &gt; 186) = 0.0668
Trap forgot /sqrt(n): z = 0.2500, P(X &gt; 186) = 0.4013</div>

<h4>Example 3 (PT3 speed drill — Proportion sample size + Pooled two-sample t-test &amp; CI width, Montgomery Ch 8.4 &amp; 10.2)</h4>
<p><strong>Problem.</strong> (a) How large a random sample is required to be 95% confident that the sample proportion of students using dark mode will not differ from the true proportion by more than 3% (no prior estimate of p available; let z<sub>0.025</sub> = 1.96)? (b) Two PostgreSQL index configurations are benchmarked on independent normal samples (latency in ms, hypothetical) with equal variances assumed: Config 1 has n₁ = 15, x̄₁ = 42.6, s₁ = 4.2; Config 2 has n₂ = 12, x̄₂ = 46.8, s₂ = 4.8. At α = 0.05 (t<sub>0.025,25</sub> = 2.060), compute the pooled SD s<sub>p</sub>, the test statistic t₀ for H₀: μ₁ = μ₂ vs. H₁: μ₁ ≠ μ₂, your decision, and the <strong>width</strong> of the 95% two-sided CI for μ₁ − μ₂.</p>
<ul>
  <li><strong>Recognize the patterns &amp; English triggers:</strong> (a) "how large a sample", "proportion", "not differ by more than 3%" ⇒ E = 0.03, worst-case p = 0.5, round UP. (b) "two independent samples", "equal variances assumed", "width of 95% CI" ⇒ pooled t with df = n₁ + n₂ − 2 = 25 and W = 2·t<sub>0.025,25</sub>·SE (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">Lesson 9.5</a>).</li>
  <li><strong>Part (a) — Step by step:</strong><br>
  Step 1 (Convert percentage): E = 3% = 0.03; &nbsp; worst-case p(1 − p) = 0.5 × 0.5 = 0.25.<br>
  Step 2 (Substitute): n ≥ (1.96 / 0.03)² × 0.25 = 4268.4444 × 0.25 = 1067.1111.<br>
  Step 3 (Round UP): n = <strong>1068</strong> (never 1067!).</li>
  <li><strong>Part (b) — Step by step:</strong><br>
  Step 1 (Degrees of freedom &amp; pooled variance): df = 15 + 12 − 2 = 25.<br>
  s<sub>p</sub>² = [14 × 4.2² + 11 × 4.8²] / 25 = [14 × 17.64 + 11 × 23.04] / 25 = (246.96 + 253.44) / 25 = 500.40 / 25 = 20.0160.<br>
  s<sub>p</sub> = √20.0160 ≈ <strong>4.4739</strong> (sanity check: lies between 4.2 and 4.8 ✓!).<br>
  Step 2 (Standard error &amp; t₀): SE = 4.4739 × √(1/15 + 1/12) = 4.4739 × √0.15 ≈ <strong>1.7327</strong>.<br>
  t₀ = (42.6 − 46.8) / 1.7327 = −4.2 / 1.7327 ≈ <strong>−2.4239</strong>.<br>
  Step 3 (Decision at α = 0.05): |−2.4239| = 2.4239 &gt; t<sub>0.025,25</sub> = 2.060 (exact P-value = 0.0229 &lt; 0.05) ⇒ <strong>Reject H₀</strong>.<br>
  Step 4 (95% CI width): W = 2 × 2.060 × 1.7327 ≈ <strong>7.1389 ms</strong> (using exact Python t<sub>0.025,25</sub> = 2.0595 gives <strong>7.1373 ms</strong> — slight 0.0016 gap from 3-decimal table rounding; in the exam always use the printed t-value!).</li>
  <li><strong>Conclusion:</strong> At least <strong>1068</strong> students are required; there is significant evidence at α = 0.05 that Config 1 and Config 2 differ in mean latency (t₀ = <strong>−2.4239</strong>), and the 95% CI width is <strong>7.1389 ms</strong> (7.1373 ms exact).</li>
</ul>
<pre><code class="language-python">import math
from tk import z_ppf, t_cdf, t_ppf

# Part (a): PT3 - Sample size for 95% CI of proportion (M-Ch8.4)
E = 0.03
z_tbl = 1.96
z_exact = z_ppf(0.975)
n_raw_tbl = (z_tbl / E) ** 2 * 0.25
n_raw_exact = (z_exact / E) ** 2 * 0.25
n_needed = math.ceil(n_raw_tbl)
n_trap_1sided = math.ceil((1.645 / E) ** 2 * 0.25)

print("=== Example 3a: Sample size for proportion CI (PT3 - M-Ch8) ===")
print(f"Raw n (z=1.96) = {n_raw_tbl:.4f} -&gt; round UP: n = {n_needed}")
print(f"Raw n (exact z) = {n_raw_exact:.4f} -&gt; round UP: n = {math.ceil(n_raw_exact)}")
print(f"Trap round down: n = {math.floor(n_raw_tbl)}")
print(f"Trap one-sided z=1.645: n = {n_trap_1sided}")

# Part (b): PT3 - Pooled two-sample t-test &amp; 95% CI width (M-Ch10.2)
n1, x1, s1 = 15, 42.6, 4.2
n2, x2, s2 = 12, 46.8, 4.8
df = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
sp = math.sqrt(sp2)
se = sp * math.sqrt(1 / n1 + 1 / n2)
t0 = (x1 - x2) / se
t_crit_exact = t_ppf(0.975, df)
t_crit_tbl = 2.060
pval_2sided = 2 * (1 - t_cdf(abs(t0), df))
width_exact = 2 * t_crit_exact * se
width_tbl = 2 * t_crit_tbl * se
me_only = t_crit_tbl * se

print("=== Example 3b: Pooled two-sample t-test &amp; CI width (PT3 - M-Ch10) ===")
print(f"df = {df}, sp_sq = {sp2:.4f}, sp = {sp:.4f}")
print(f"SE = {se:.4f}, t0 = {t0:.4f}")
print(f"t(0.025, 25) = {t_crit_exact:.4f} (table {t_crit_tbl:.3f}), P-value = {pval_2sided:.4f}")
print(f"95% CI width (exact t) = {width_exact:.4f}, (table t=2.060) = {width_tbl:.4f}")
print(f"Trap half-width (forgot x2) = {me_only:.4f}")</code></pre>
<div class="out">=== Example 3a: Sample size for proportion CI (PT3 - M-Ch8) ===
Raw n (z=1.96) = 1067.1111 -&gt; round UP: n = 1068
Raw n (exact z) = 1067.0719 -&gt; round UP: n = 1068
Trap round down: n = 1067
Trap one-sided z=1.645: n = 752
=== Example 3b: Pooled two-sample t-test &amp; CI width (PT3 - M-Ch10) ===
df = 25, sp_sq = 20.0160, sp = 4.4739
SE = 1.7327, t0 = -2.4239
t(0.025, 25) = 2.0595 (table 2.060), P-value = 0.0229
95% CI width (exact t) = 7.1373, (table t=2.060) = 7.1389
Trap half-width (forgot x2) = 3.5695</div>

<h4>Example 4 (PT3 / FE-level — Simple linear regression &amp; correlation from summary sums, Montgomery Ch 11.2–11.4, 11.8)</h4>
<p><strong>Problem.</strong> A web engineer records n = 10 pages (hypothetical), measuring the number of active widgets x = (1, 2, 3, 4, 5, 6, 7, 8, 9, 10) and page load time y in tenths of a second = (14, 15, 20, 19, 25, 24, 31, 29, 36, 37). From these data (or summary sums given directly in an exam: Σx = 55, Σy = 250, Σx² = 385, Σy² = 6850, Σxy = 1592), find: (a) the least-squares line ŷ = β̂₀ + β̂₁x and predicted load time at x = 7, (b) r, R², and SS<sub>E</sub>, and (c) the test statistic t₀ and critical value at α = 0.05 for testing H₀: β₁ = 0 vs. H₁: β₁ ≠ 0.</p>
<ul>
  <li><strong>Recognize the pattern:</strong> Summary sums Σx, Σy, Σx², Σy², Σxy ⇒ compute S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub> first, store them in calculator memory, then everything flows in 5 clean lines (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">Lesson 10.5</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">Lesson 10.6</a>).</li>
  <li><strong>Step 1 — Means and corrected sums of squares:</strong><br>
  x̄ = 55 / 10 = 5.5000; &nbsp; ȳ = 250 / 10 = 25.0000.<br>
  S<sub>xx</sub> = 385 − 55² / 10 = 385 − 302.5 = <strong>82.5000</strong>.<br>
  S<sub>yy</sub> = 6850 − 250² / 10 = 6850 − 6250 = <strong>600.0000</strong>.<br>
  S<sub>xy</sub> = 1592 − (55 × 250) / 10 = 1592 − 1375 = <strong>217.0000</strong>.</li>
  <li><strong>Step 2 — Fitted line &amp; prediction at x = 7 (Part a):</strong><br>
  β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = 217 / 82.5 ≈ <strong>2.6303</strong>.<br>
  β̂₀ = ȳ − β̂₁x̄ = 25 − 2.630303 × 5.5 ≈ <strong>10.5333</strong>.<br>
  Fitted line: <strong>ŷ = 10.5333 + 2.6303x</strong>.<br>
  At x = 7 (inside observed range 1–10, valid interpolation): ŷ(7) = 10.5333 + 2.630303 × 7 ≈ <strong>28.9455</strong> (tenths of a second).</li>
  <li><strong>Step 3 — Correlation r, R², SS<sub>R</sub>, and SS<sub>E</sub> (Part b):</strong><br>
  r = 217 / √(82.5 × 600) = 217 / √49500 ≈ <strong>0.9753</strong>.<br>
  R² = r² ≈ <strong>0.9513</strong> (95.13% of variance in load time is explained by widget count).<br>
  SS<sub>R</sub> = β̂₁·S<sub>xy</sub> = (217 / 82.5) × 217 ≈ 570.7758; &nbsp; SS<sub>E</sub> = S<sub>yy</sub> − SS<sub>R</sub> = 600 − 570.7758 ≈ <strong>29.2242</strong>.</li>
  <li><strong>Step 4 — Testing H₀: β₁ = 0 at α = 0.05 (Part c):</strong><br>
  Degrees of freedom: <strong>df = n − 2 = 10 − 2 = 8</strong> (NOT n − 1 = 9!).<br>
  σ̂² = SS<sub>E</sub> / (n − 2) = 29.2242 / 8 ≈ 3.6530; &nbsp; se(β̂₁) = √(3.6530 / 82.5) ≈ 0.2104.<br>
  t₀ = 2.6303 / 0.2104 ≈ <strong>12.4999</strong>. (Cross-check via correlation shortcut: r√(n − 2)/√(1 − r²) = 0.9753 × √8 / √0.0487 = <strong>12.4999</strong> ✓!)<br>
  Critical value: t<sub>0.025,8</sub> ≈ <strong>2.3060</strong>. Since |12.4999| &gt; 2.3060 (P ≈ 0.000002 &lt; 0.05) ⇒ <strong>Reject H₀</strong>.</li>
  <li><strong>Conclusion:</strong> There is overwhelming statistical evidence of a positive linear relationship between widget count and page load time (β̂₁ = <strong>2.6303</strong>, r = <strong>0.9753</strong>, t₀ = <strong>12.4999</strong> with df = 8).</li>
</ul>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Example 4: PT3 - Simple Linear Regression &amp; Correlation (M-Ch11)
xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
ys = [14, 15, 20, 19, 25, 24, 31, 29, 36, 37]
n = len(xs)
sum_x = sum(xs)
sum_y = sum(ys)
sum_x2 = sum(x * x for x in xs)
sum_y2 = sum(y * y for y in ys)
sum_xy = sum(x * y for x, y in zip(xs, ys))
xbar = sum_x / n
ybar = sum_y / n

sxx = sum_x2 - (sum_x**2) / n
syy = sum_y2 - (sum_y**2) / n
sxy = sum_xy - (sum_x * sum_y) / n

b1 = sxy / sxx
b0 = ybar - b1 * xbar
yhat_7 = b0 + b1 * 7

r = sxy / math.sqrt(sxx * syy)
r2 = r**2
ssr = b1 * sxy
sse = syy - ssr
df = n - 2
sigma2_hat = sse / df
se_b1 = math.sqrt(sigma2_hat / sxx)
t0_slope = b1 / se_b1
t0_corr = r * math.sqrt(n - 2) / math.sqrt(1 - r2)
t_crit = t_ppf(0.975, df)
t_crit_trap_df9 = t_ppf(0.975, n - 1)
pval = 2 * (1 - t_cdf(abs(t0_slope), df))

print("=== Example 4: Regression &amp; Correlation (PT3 - M-Ch11) ===")
print(f"n = {n}, sum_x = {sum_x}, sum_y = {sum_y}, sum_x2 = {sum_x2}, sum_y2 = {sum_y2}, sum_xy = {sum_xy}")
print(f"xbar = {xbar:.4f}, ybar = {ybar:.4f}")
print(f"Sxx = {sxx:.4f}, Syy = {syy:.4f}, Sxy = {sxy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}, y_hat(7) = {yhat_7:.4f}")
print(f"r = {r:.4f}, R_sq = {r2:.4f}, SSR = {ssr:.4f}, SSE = {sse:.4f}")
print(f"sigma_hat_sq = {sigma2_hat:.4f}, se(b1) = {se_b1:.4f}")
print(f"t0 (slope) = {t0_slope:.4f}, t0 (corr) = {t0_corr:.4f}")
print(f"df = {df}, t(0.025, 8) = {t_crit:.4f}, P-value = {pval:.6f}")
print(f"Trap wrong df = n-1 = 9 -&gt; t(0.025, 9) = {t_crit_trap_df9:.4f}")</code></pre>
<div class="out">=== Example 4: Regression &amp; Correlation (PT3 - M-Ch11) ===
n = 10, sum_x = 55, sum_y = 250, sum_x2 = 385, sum_y2 = 6850, sum_xy = 1592
xbar = 5.5000, ybar = 25.0000
Sxx = 82.5000, Syy = 600.0000, Sxy = 217.0000
b1 = 2.6303, b0 = 10.5333, y_hat(7) = 28.9455
r = 0.9753, R_sq = 0.9513, SSR = 570.7758, SSE = 29.2242
sigma_hat_sq = 3.6530, se(b1) = 0.2104
t0 (slope) = 12.4999, t0 (corr) = 12.4999
df = 8, t(0.025, 8) = 2.3060, P-value = 0.000002
Trap wrong df = n-1 = 9 -&gt; t(0.025, 9) = 2.2622</div>

<h3>🐍 Check it with Python</h3>
<p>This combined script does two things at once: (1) it computes the exact side-by-side numbers for <strong>all 10 deadliest PT traps</strong> in section 5 so you can see how far each mistake pulls your answer off target (including Trap 9, where using p̂ instead of p₀ in the two-sided α = 0.05 test H₁: p ≠ 0.20 drops z₀ from 2.0000 to 1.7817 &lt; 1.96 and flips Reject to Fail-to-reject!), and (2) it runs a <strong>5,000-exam Monte Carlo simulation</strong> to illustrate — under the explicit chosen assumptions of 5 easy questions (0.5–1.0 min, accuracy 92%), 7 medium questions (1.5–2.5 min, accuracy 82%), and 3 heavy questions (4.5–7.5 min, accuracy 72%), giving an average raw time of 35.75 min &gt; 30 min, plus 1.5 min scan overhead and 25% random guessing when time runs out — how <em>Sequential Order (Q1 → Q15)</em> compares against <em>3-Pass Triage</em> under a 30-minute clock.</p>
<p><strong>Run it on your own machine:</strong> place <code>tk.py</code> (from your course helper file) and the code below saved as <code>pt_coach.py</code> in the same folder, then run <code>python3 pt_coach.py</code> (macOS/Linux) or <code>py pt_coach.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random
from statistics import variance, pvariance
from tk import binom_cdf, poisson_pmf, z_cdf, t_ppf

print("=== PART 1: 10 DEADLIEST PT TRAPS (CORRECT vs TRAP) ===")
# Trap 1 (PT1 Ch2): P(B|A) vs P(A|B)
p_b, p_a_b, p_a_nb = 0.20, 0.90, 0.10
t1_ok = (p_b * p_a_b) / (p_b * p_a_b + (1 - p_b) * p_a_nb)
t1_bad = p_a_b
print(f"Trap 01 (Bayes P(B|A) vs P(A|B))        : OK = {t1_ok:.4f} | Trap = {t1_bad:.4f}")

# Trap 2 (PT1 Ch3): P(X &lt; 3) vs P(X &lt;= 3) for B(10, 0.30)
t2_ok = binom_cdf(2, 10, 0.30)
t2_bad = binom_cdf(3, 10, 0.30)
print(f"Trap 02 (Discrete P(X&lt;3) vs P(X&lt;=3))    : OK = {t2_ok:.4f} | Trap = {t2_bad:.4f}")

# Trap 3 (PT1 Ch3): Poisson unit mismatch (8/hr -&gt; 2 per 15 min), P(X=1)
t3_ok = poisson_pmf(1, 2.0)
t3_bad = poisson_pmf(1, 8.0)
print(f"Trap 03 (Poisson lambda unit 15m vs 1h) : OK = {t3_ok:.4f} | Trap = {t3_bad:.4f}")

# Trap 4 (PT2 M-Ch4): Exponential mean=4 -&gt; lambda=0.25, P(X &gt; 6)
t4_ok = math.exp(-6.0 / 4.0)
t4_bad_flip = 1.0 - math.exp(-6.0 / 4.0)
t4_bad_lam = math.exp(-4.0 * 6.0)
print(f"Trap 04 (Exp P(X&gt;6), mu=4)              : OK = {t4_ok:.4f} | Trap(1-e) = {t4_bad_flip:.4f} | Trap(lam=4) = {t4_bad_lam:.4f}")

# Trap 5 (PT2 M-Ch4): Normal approx to B(100, 0.40), P(X &lt;= 45)
mu5, sd5 = 40.0, math.sqrt(100 * 0.40 * 0.60)
t5_ok = z_cdf((45.5 - mu5) / sd5)
t5_bad = z_cdf((45.0 - mu5) / sd5)
t5_exact = binom_cdf(45, 100, 0.40)
print(f"Trap 05 (Normal approx CC vs no-CC)     : OK = {t5_ok:.4f} | Trap = {t5_bad:.4f} | Exact = {t5_exact:.4f}")

# Trap 6 (PT2 M-Ch6 &amp; 7): s_sq (n-1 vs n) and SE (sigma/sqrt(n) vs sigma)
sample6 = [10, 14, 16, 20]
t6a_ok, t6a_bad = variance(sample6), pvariance(sample6)
t6b_ok, t6b_bad = 12.0 / math.sqrt(16), 12.0
print(f"Trap 06a (Sample var n-1 vs n)          : OK = {t6a_ok:.4f} | Trap = {t6a_bad:.4f}")
print(f"Trap 06b (SE sigma/sqrt(n) vs sigma)    : OK = {t6b_ok:.4f} | Trap = {t6b_bad:.4f}")

# Trap 7 (PT3 M-Ch8): Sample size n always rounds UP (sigma=10, E=2.5, 95%)
n7_raw = (1.96 * 10.0 / 2.5) ** 2
print(f"Trap 07 (Sample size round UP vs DOWN)  : OK = {math.ceil(n7_raw)}      | Trap = {math.floor(n7_raw)} (raw {n7_raw:.4f})")

# Trap 8 (PT3 M-Ch9): Two-sided P-value when z0 = 2.10
t8_ok = 2.0 * (1.0 - z_cdf(2.10))
t8_bad = 1.0 - z_cdf(2.10)
print(f"Trap 08 (Two-sided P-val vs one-sided)  : OK = {t8_ok:.4f} | Trap = {t8_bad:.4f}")

# Trap 9 (PT3 M-Ch9): 1-prop two-sided test H0: p=0.20 vs H1: p!=0.20, alpha=0.05 (z_crit=1.96), n=100, X=28
p0_9, phat_9, n9 = 0.20, 0.28, 100
t9_ok = (phat_9 - p0_9) / math.sqrt(p0_9 * (1 - p0_9) / n9)
t9_bad = (phat_9 - p0_9) / math.sqrt(phat_9 * (1 - phat_9) / n9)
print(f"Trap 09 (1-prop 2-sided a=0.05, p0/phat): OK = {t9_ok:.4f} | Trap = {t9_bad:.4f} (&lt; 1.96: Fail to reject!)")

# Trap 10 (PT3 M-Ch11): Regression SSR = r_sq * SST (not r * SST) and df = n-2 (not n-1)
t10a_ok, t10a_bad = (0.80 ** 2) * 200.0, 0.80 * 200.0
t10b_ok, t10b_bad = t_ppf(0.975, 10), t_ppf(0.975, 11)
print(f"Trap 10a (Regression SSR = r_sq*SST)    : OK = {t10a_ok:.4f} | Trap = {t10a_bad:.4f}")
print(f"Trap 10b (Regression df=n-2 vs n-1,n=12): OK = {t10b_ok:.4f} | Trap = {t10b_bad:.4f}")

print("")
print("=== PART 2: MONTE CARLO - 30-MIN PT PACING (5,000 SIMULATIONS) ===")
# Assumed scenario: 5 easy (0.5-1.0m, 92%), 7 med (1.5-2.5m, 82%), 3 heavy (4.5-7.5m, 72%)
# Chosen assumptions yield avg raw time = 35.75 min &gt; 30 min (illustrative time pressure)
random.seed(291)
N_SIM = 5000
LIMIT = 30.0
GUESS_P = 0.25

def make_exam():
    qs = [("easy", 0.5, 1.0, 0.92)] * 5 + [("med", 1.5, 2.5, 0.82)] * 7 + [("heavy", 4.5, 7.5, 0.72)] * 3
    random.shuffle(qs)
    return [(kind, random.uniform(lo, hi), p_ok) for kind, lo, hi, p_ok in qs]

def run_sequential(exam):
    t_left = LIMIT
    score = 0
    rushed = 0
    for kind, need, p_ok in exam:
        if t_left &gt;= need:
            t_left -= need
            score += 1 if random.random() &lt; p_ok else 0
        else:
            rushed += 1
            score += 1 if random.random() &lt; GUESS_P else 0
    return score, rushed

def run_three_pass(exam):
    # 1.5 min total overhead to scan &amp; flag questions, then easy -&gt; medium -&gt; heavy
    t_left = LIMIT - 1.5
    score = 0
    rushed = 0
    order = {"easy": 0, "med": 1, "heavy": 2}
    ordered = sorted(exam, key=lambda q: order[q[0]])
    for kind, need, p_ok in ordered:
        if t_left &gt;= need:
            t_left -= need
            score += 1 if random.random() &lt; p_ok else 0
        else:
            rushed += 1
            score += 1 if random.random() &lt; GUESS_P else 0
    return score, rushed

seq_scores, seq_rushed = [], []
tri_scores, tri_rushed = [], []
for _ in range(N_SIM):
    ex = make_exam()
    s1, r1 = run_sequential(ex)
    s2, r2 = run_three_pass(ex)
    seq_scores.append(s1); seq_rushed.append(r1)
    tri_scores.append(s2); tri_rushed.append(r2)

def summarize(name, scores, rushed):
    avg = sum(scores) / len(scores)
    pct_12 = 100.0 * sum(1 for s in scores if s &gt;= 12) / len(scores)
    pct_rush3 = 100.0 * sum(1 for r in rushed if r &gt;= 3) / len(rushed)
    print(f"{name:18s} | mean = {avg:.2f}/15 ({avg/15*10:.2f}/10) | &gt;=12/15: {pct_12:5.1f}% | &gt;=3 unfinished: {pct_rush3:5.1f}%")

summarize("Sequential Q1-&gt;Q15", seq_scores, seq_rushed)
summarize("3-Pass Triage", tri_scores, tri_rushed)

print("")
print("Score distribution (ASCII chart, each # = 1% of exams):")
print("Score | Sequential                 | 3-Pass Triage")
for sc in range(6, 16):
    p_seq = 100.0 * sum(1 for s in seq_scores if s == sc) / N_SIM
    p_tri = 100.0 * sum(1 for s in tri_scores if s == sc) / N_SIM
    bar_seq = "#" * int(round(p_seq))
    bar_tri = "#" * int(round(p_tri))
    print(f"  {sc:2d}  | {bar_seq:&lt;26s} | {bar_tri}")</code></pre>
<div class="out">=== PART 1: 10 DEADLIEST PT TRAPS (CORRECT vs TRAP) ===
Trap 01 (Bayes P(B|A) vs P(A|B))        : OK = 0.6923 | Trap = 0.9000
Trap 02 (Discrete P(X&lt;3) vs P(X&lt;=3))    : OK = 0.3828 | Trap = 0.6496
Trap 03 (Poisson lambda unit 15m vs 1h) : OK = 0.2707 | Trap = 0.0027
Trap 04 (Exp P(X&gt;6), mu=4)              : OK = 0.2231 | Trap(1-e) = 0.7769 | Trap(lam=4) = 0.0000
Trap 05 (Normal approx CC vs no-CC)     : OK = 0.8692 | Trap = 0.8463 | Exact = 0.8689
Trap 06a (Sample var n-1 vs n)          : OK = 17.3333 | Trap = 13.0000
Trap 06b (SE sigma/sqrt(n) vs sigma)    : OK = 3.0000 | Trap = 12.0000
Trap 07 (Sample size round UP vs DOWN)  : OK = 62      | Trap = 61 (raw 61.4656)
Trap 08 (Two-sided P-val vs one-sided)  : OK = 0.0357 | Trap = 0.0179
Trap 09 (1-prop 2-sided a=0.05, p0/phat): OK = 2.0000 | Trap = 1.7817 (&lt; 1.96: Fail to reject!)
Trap 10a (Regression SSR = r_sq*SST)    : OK = 128.0000 | Trap = 160.0000
Trap 10b (Regression df=n-2 vs n-1,n=12): OK = 2.2281 | Trap = 2.2010

=== PART 2: MONTE CARLO - 30-MIN PT PACING (5,000 SIMULATIONS) ===
Sequential Q1-&gt;Q15 | mean = 11.25/15 (7.50/10) | &gt;=12/15:  46.6% | &gt;=3 unfinished:  33.2%
3-Pass Triage      | mean = 11.70/15 (7.80/10) | &gt;=12/15:  58.0% | &gt;=3 unfinished:   0.0%

Score distribution (ASCII chart, each # = 1% of exams):
Score | Sequential                 | 3-Pass Triage
   6  |                            | 
   7  | #                          | 
   8  | ####                       | #
   9  | #########                  | #####
  10  | ################           | #############
  11  | #######################    | ######################
  12  | #######################    | ############################
  13  | ################           | #####################
  14  | ######                     | ########
  15  | #                          | #</div>
<p>Read that simulation carefully — and remember it is an <strong>illustration under the chosen assumptions</strong> above (5 easy, 7 medium, 3 heavy questions; chosen times and accuracies; 35.75 min average raw time &gt; 30 min), not a universal proof. Under those assumptions, even after paying a 1.5-minute scan overhead, the expected score gain is modest — from <strong>11.25 to 11.70 out of 15 (+0.45 questions, or +0.30/10)</strong> — and the share scoring ≥ 12/15 shifts from 46.6% to 58.0%. The <strong>main benefit</strong> is risk control: avoiding leaving easy questions blank or rushed (in this assumed scenario, the "≥ 3 questions unfinished" rate drops from <strong>33.2% to 0.0%</strong> because any unfinished items are pushed to the slowest heavy problems rather than quick conceptual points).</p>

<h3>🎯 What the exam asks</h3>
<p>Real MAS291 Progress Tests (and the matching sections of the Final Exam) are designed so that every major conceptual trap corresponds directly to a wrong option — and many prompts print multiple candidate z or t values (both one-sided and two-sided, or both df = n − 1 and df = n − 2) precisely to test whether you pick the right one. Try all 6 PT-style multiple-choice questions below (two per PT), then check the Python verification:</p>

<ol>
  <li><strong>[PT1 · Ch 3 Hypergeometric]</strong> A QA tray holds 20 RAM sticks, of which 6 are defective. Four sticks are chosen randomly <em>without replacement</em>. What is the probability that <strong>exactly 2</strong> are defective?<br>
  A. 0.2646 &nbsp;|&nbsp; B. <strong>0.2817</strong> &nbsp;|&nbsp; C. 0.4508 &nbsp;|&nbsp; D. 0.3426<br>
  <em>Solution:</em> <strong>B (0.2817).</strong> Without replacement ⇒ Hypergeometric (N = 20, K = 6, n = 4): P(X = 2) = C(6, 2)·C(14, 2) / C(20, 4) = (15 × 91) / 4845 = 1365 / 4845 ≈ <strong>0.2817</strong>. <em>Why distractors tempt you:</em> A (0.2646) mistakenly uses Binomial with replacement (p = 0.30); C (0.4508) computes P(X = 1); D (0.3426) computes P(X ≥ 2).</li>

  <li><strong>[PT1 · Ch 3 Geometric]</strong> Each independent internship application has probability p = 0.25 of landing an interview. What is the probability that the <strong>4th</strong> application is the <strong>first</strong> one to land an interview?<br>
  A. 0.0791 &nbsp;|&nbsp; B. 0.4219 &nbsp;|&nbsp; C. <strong>0.1055</strong> &nbsp;|&nbsp; D. 0.0117<br>
  <em>Solution:</em> <strong>C (0.1055).</strong> Montgomery Geometric (X = trials until first success): f(4) = (1 − 0.25)<sup>4−1</sup> · 0.25 = 0.75³ × 0.25 ≈ <strong>0.1055</strong>. <em>Why distractors tempt you:</em> A (0.0791) uses exponent 4 instead of 4 − 1 = 3 (different textbook convention); B (0.4219) multiplies by C(4, 1) as if Binomial; D (0.0117) swaps p and 1 − p.</li>

  <li><strong>[PT2 · M-Ch 4 Exponential]</strong> The time between restarts of a lab server (hypothetical) is exponentially distributed with a <strong>mean of 8 hours</strong>. What is the probability that the server runs <strong>more than 12 hours</strong> without a restart?<br>
  A. 0.7769 &nbsp;|&nbsp; B. 0.5134 &nbsp;|&nbsp; C. 0.4866 &nbsp;|&nbsp; D. <strong>0.2231</strong><br>
  <em>Solution:</em> <strong>D (0.2231).</strong> Mean μ = 8 ⇒ λ = 1/8 = 0.125; P(X &gt; 12) = e<sup>−12/8</sup> = e<sup>−1.5</sup> ≈ <strong>0.2231</strong>. <em>Why distractors tempt you:</em> A (0.7769) is P(X ≤ 12) = 1 − e<sup>−1.5</sup>; B (0.5134) flips the exponent to −8/12; C (0.4866) computes 1 − e<sup>−8/12</sup>.</li>

  <li><strong>[PT2 · M-Ch 7 Sampling distribution of X̄]</strong> Coffee bag weights follow N(μ = 250 g, σ = 12 g). A random sample of n = 16 bags is taken. Above what weight do the <strong>top 5%</strong> of sample means X̄ fall? (Let z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960.)<br>
  A. <strong>254.94 g</strong> &nbsp;|&nbsp; B. 255.88 g &nbsp;|&nbsp; C. 269.74 g &nbsp;|&nbsp; D. 245.07 g<br>
  <em>Solution:</em> <strong>A (254.94 g).</strong> SE(X̄) = 12 / √16 = 3 g; top 5% is one-sided right tail ⇒ z<sub>0.05</sub> = 1.645 ⇒ x̄ = 250 + 1.645 × 3 = <strong>254.9350 ≈ 254.94 g</strong>. <em>Why distractors tempt you:</em> B (255.88) wrongly uses two-sided z<sub>0.025</sub> = 1.960; C (269.74) forgets /√16 and uses σ = 12; D (245.07) subtracts instead of adding (bottom 5%).</li>

  <li><strong>[PT3 · M-Ch 9 Critical value]</strong> A QA engineer tests H₀: p = 0.85 against H₁: p &lt; 0.85 at α = 0.02 using a large sample of n = 150 builds. Given z<sub>0.01</sub> = 2.326, z<sub>0.02</sub> = 2.054, z<sub>0.05</sub> = 1.645, what is the critical value for this test?<br>
  A. +2.054 &nbsp;|&nbsp; B. −2.326 &nbsp;|&nbsp; C. <strong>−2.054</strong> &nbsp;|&nbsp; D. −1.645<br>
  <em>Solution:</em> <strong>C (−2.054).</strong> H₁ has "&lt;" ⇒ lower-tailed (left tail, negative sign!) at full α = 0.02 ⇒ −z<sub>0.02</sub> = <strong>−2.054</strong>. <em>Why distractors tempt you:</em> A drops the minus sign; B splits α in half to 0.01 as if two-sided; D grabs the memorized 0.05 value without reading α = 0.02.</li>

  <li><strong>[PT3 · M-Ch 11 Regression &amp; Correlation]</strong> A simple linear regression on n = 14 observations yields total corrected sum of squares SS<sub>T</sub> = 500 and correlation r = −0.80. Find SS<sub>R</sub> and the test statistic t₀ for H₀: ρ = 0.<br>
  A. SS<sub>R</sub> = 400, t₀ = −4.6188 &nbsp;|&nbsp; B. SS<sub>R</sub> = 320, t₀ = +4.6188 &nbsp;|&nbsp; C. SS<sub>R</sub> = 320, t₀ = −4.8074 &nbsp;|&nbsp; D. <strong>SS<sub>R</sub> = 320, t₀ = −4.6188</strong><br>
  <em>Solution:</em> <strong>D (SS<sub>R</sub> = 320, t₀ = −4.6188).</strong> R² = (−0.80)² = 0.64 ⇒ SS<sub>R</sub> = 0.64 × 500 = <strong>320</strong>; with df = n − 2 = 12, t₀ = r·√(n − 2) / √(1 − r²) = −0.80 × √12 / 0.60 ≈ <strong>−4.6188</strong>. <em>Why distractors tempt you:</em> A forgets to square r (uses 0.80 × 500 = 400); B drops the negative sign of r; C uses df = n − 1 = 13 instead of n − 2 = 12!</li>
</ol>

<pre><code class="language-python">import math
from tk import hypergeom_pmf, binom_pmf, geom_pmf, z_ppf

print("=== EXAM SECTION (6 PT-STYLE MCQs) ===")

# Q1 (PT1 - Ch3 Hypergeometric): N=20, K=6, n=4, P(X=2)
q1_ans = hypergeom_pmf(2, 20, 6, 4)
q1_d_binom = binom_pmf(2, 4, 6 / 20)
q1_d_x1 = hypergeom_pmf(1, 20, 6, 4)
q1_d_ge2 = 1.0 - hypergeom_pmf(0, 20, 6, 4) - hypergeom_pmf(1, 20, 6, 4)
print(f"Q1 (Hypergeom P(X=2))  : Ans={q1_ans:.4f} | D_binom={q1_d_binom:.4f} | D_x1={q1_d_x1:.4f} | D_ge2={q1_d_ge2:.4f}")

# Q2 (PT1 - Ch3 Geometric): p=0.25, first success on 4th trial
q2_ans = geom_pmf(4, 0.25)
q2_d_fail4 = (0.75 ** 4) * 0.25
q2_d_binom = binom_pmf(1, 4, 0.25)
q2_d_swap = (0.25 ** 3) * 0.75
print(f"Q2 (Geom P(X=4))       : Ans={q2_ans:.4f} | D_pow4={q2_d_fail4:.4f} | D_binom={q2_d_binom:.4f} | D_swap={q2_d_swap:.4f}")

# Q3 (PT2 - M-Ch4 Exponential): mean=8 -&gt; lambda=1/8, P(X &gt; 12)
q3_ans = math.exp(-12.0 / 8.0)
q3_d_le = 1.0 - q3_ans
q3_d_flip = math.exp(-8.0 / 12.0)
q3_d_1mflip = 1.0 - q3_d_flip
print(f"Q3 (Exp P(X&gt;12))       : Ans={q3_ans:.4f} | D_le={q3_d_le:.4f} | D_flip={q3_d_flip:.4f} | D_1mflip={q3_d_1mflip:.4f}")

# Q4 (PT2 - M-Ch7 Inverse sampling dist of X-bar): mu=250, sigma=12, n=16, top 5%
se4 = 12.0 / math.sqrt(16)
q4_ans_tbl = 250.0 + 1.645 * se4
q4_ans_exact = 250.0 + z_ppf(0.95) * se4
q4_d_2sided = 250.0 + 1.960 * se4
q4_d_no_sqrtn = 250.0 + 1.645 * 12.0
q4_d_bot5 = 250.0 - 1.645 * se4
print(f"Q4 (Inv X-bar top 5%)  : Ans(tbl)={q4_ans_tbl:.4f}, (exact)={q4_ans_exact:.4f} | D_2s={q4_d_2sided:.4f} | D_nosqrt={q4_d_no_sqrtn:.4f} | D_bot={q4_d_bot5:.4f}")

# Q5 (PT3 - M-Ch9 Left-tailed critical value): H1: p &lt; 0.85, alpha = 0.02
q5_ans = -z_ppf(1.0 - 0.02)
q5_d_pos = z_ppf(1.0 - 0.02)
q5_d_half = -z_ppf(1.0 - 0.01)
q5_d_05 = -z_ppf(1.0 - 0.05)
print(f"Q5 (Crit z left 0.02)  : Ans={q5_ans:.4f} | D_pos={q5_d_pos:.4f} | D_half={q5_d_half:.4f} | D_05={q5_d_05:.4f}")

# Q6 (PT3 - M-Ch11 Regression SSR &amp; t0): n=14, SST=500, r=-0.80
n6, sst6, r6 = 14, 500.0, -0.80
ssr6 = (r6 ** 2) * sst6
t0_6 = r6 * math.sqrt(n6 - 2) / math.sqrt(1.0 - r6 ** 2)
ssr6_trap = abs(r6) * sst6
t0_6_trap_pos = abs(t0_6)
t0_6_trap_df13 = r6 * math.sqrt(n6 - 1) / math.sqrt(1.0 - r6 ** 2)
print(f"Q6 (SSR &amp; t0 for rho=0): SSR={ssr6:.4f}, t0={t0_6:.4f} | D_rSST={ssr6_trap:.4f} | D_pos={t0_6_trap_pos:.4f} | D_df13={t0_6_trap_df13:.4f}")</code></pre>
<div class="out">=== EXAM SECTION (6 PT-STYLE MCQs) ===
Q1 (Hypergeom P(X=2))  : Ans=0.2817 | D_binom=0.2646 | D_x1=0.4508 | D_ge2=0.3426
Q2 (Geom P(X=4))       : Ans=0.1055 | D_pow4=0.0791 | D_binom=0.4219 | D_swap=0.0117
Q3 (Exp P(X&gt;12))       : Ans=0.2231 | D_le=0.7769 | D_flip=0.5134 | D_1mflip=0.4866
Q4 (Inv X-bar top 5%)  : Ans(tbl)=254.9350, (exact)=254.9346 | D_2s=255.8800 | D_nosqrt=269.7400 | D_bot=245.0650
Q5 (Crit z left 0.02)  : Ans=-2.0537 | D_pos=2.0537 | D_half=-2.3263 | D_05=-1.6449
Q6 (SSR &amp; t0 for rho=0): SSR=320.0000, t0=-4.6188 | D_rSST=400.0000 | D_pos=4.6188 | D_df13=-4.8074</div>

<p><strong>Six 5-second sanity checks that rescue points in Pass 4:</strong></p>
<ul>
  <li>Any probability or R² MUST lie inside <strong>[0, 1]</strong>; any correlation r MUST lie inside <strong>[−1, 1]</strong>; any variance or SD MUST be <strong>≥ 0</strong>.</li>
  <li>E(X) and x̄ MUST sit strictly between min(x) and max(x); pooled s<sub>p</sub> MUST sit between min(s₁, s₂) and max(s₁, s₂); pooled p̂ MUST sit between min(p̂₁, p̂₂) and max(p̂₁, p̂₂).</li>
  <li>The sign of z₀ / t₀ MUST match the sign of the numerator (x̄ − μ₀ or p̂₁ − p̂₂ or r).</li>
  <li>A 99% CI is always WIDER than a 95% CI, which is wider than a 90% CI; a t-CI is always wider than a z-CI at the same confidence level.</li>
  <li>"Width" of a two-sided CI = Upper − Lower = <strong>2 × ME</strong> (if your number equals half the gap between endpoints, multiply by 2!).</li>
  <li>Sample size n ALWAYS rounds <strong>UP</strong> to the next integer.</li>
</ul>

<h3>How it works at a company</h3>
<p>Timed formula-selection and trap-spotting are not just exam tricks — they are the exact reflexes you use during an engineering incident or product review at FPT Software or while operating a live site like <strong>cuongthai.com</strong>:</p>
<div class="note-ct"><strong>Hypothetical scenario on cuongthai.com (all numbers hypothetical):</strong> Suppose after shipping a Node.js API change, a 30-minute incident review asks whether mean checkout latency rose above the 180 ms SLA. Your monitoring query pulls n = 36 requests with x̄ = 186 ms and historical σ = 24 ms (Example 2b). A junior engineer compares 186 against 180 ± 24 and declares "well inside 1 standard deviation, nothing wrong!" — falling straight into <strong>Trap 6</strong> (confusing single-request σ = 24 with sample-mean SE = 24/√36 = 4 ms). In real work, you run a quick PostgreSQL aggregation (<code>AVG()</code>, <code>STDDEV_SAMP()</code> — notice SQL also distinguishes <code>STDDEV_SAMP</code> dividing by n − 1 from <code>STDDEV_POP</code> dividing by n!) or a 10-line Python script, check both statistical significance and practical impact, and decide calmly in minutes.</div>
<p><strong>Adversarial / bad-reporting angle:</strong> In vendor pitch decks or rushed internal reports, people frequently exploit the exact same traps to manipulate decisions — for example, plotting <em>error bars of SE = σ/√n</em> instead of SD σ to make a wildly unstable service look smooth, or running a one-sided test <em>after</em> seeing the direction of the data (halving the P-value, Trap 8) to claim a "significant" win. Whenever you read a performance report or A/B test summary, check: (1) is it SD or SE, (2) was the test one-sided or two-sided, and (3) what is the 95% confidence interval? To go deeper into choosing the right statistical test in industry, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">Statistics &amp; Data Science — Lesson 5.3</a>.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"When analyzing an API benchmark with n = 20 runs and unknown σ, why do you use a t-distribution instead of z, and why does sample variance divide by n − 1?"</strong><br>
  <em>Concise answer:</em> Replacing unknown σ with sample standard deviation s adds extra estimation uncertainty, so the standardized statistic has heavier tails — modeled by Student&#39;s t with df = n − 1. Dividing by n − 1 corrects the downward bias caused by measuring deviations around the sample mean x̄ instead of the true μ, making s² an unbiased estimator of σ².</li>
  <li><strong>"In a 1-proportion hypothesis test vs. a 1-proportion confidence interval, why do the standard error formulas look different?"</strong><br>
  <em>Concise answer:</em> A hypothesis test starts by assuming H₀ (p = p₀) is true, so the exact null variance is p₀(1 − p₀)/n. A confidence interval makes no assumption about p₀, so we must plug in the observed sample proportion p̂(1 − p̂)/n instead.</li>
  <li><strong>"You have 25 minutes to investigate a spike in 5xx errors and report to the tech lead — how do you avoid getting trapped by a misleading metric?"</strong><br>
  <em>Concise answer:</em> Triage quick sanity checks first: verify the time-window unit (events/min vs. events/hour), separate single-request outliers from sample averages (SE = σ/√n), confirm sample size before trusting a proportion jump, and report a confidence interval alongside any P-value so the team sees both statistical and practical impact.</li>
</ol>
<p>For more real-world statistics interview questions and product cases, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-12-1-cau-hoi-thong-ke">Statistics &amp; Data Science — Lesson 12.1</a>.</p>

<h3>★ Going further (beyond the syllabus — not tested)</h3>
<p><em>Everything in this section is strictly outside the MAS291 FLM syllabus and will NOT appear on PT1–PT3 or the Final Exam — read it to connect exam strategy with computer science and numerical computing.</em></p>
<ul>
  <li><strong>Why 3-Pass Triage works mathematically (SPT &amp; Smith&#39;s rule):</strong> In a simplified scheduling model that ignores differences in accuracy across questions, when every question carries the same weight (1 point each) and takes time t<sub>i</sub>, doing the <strong>shortest question first (SPT — Shortest Processing Time / greedy)</strong> maximizes the number of questions completed before a hard deadline. The related <strong>Smith&#39;s rule</strong> (sorting by decreasing w<sub>i</sub> / t<sub>i</sub>) is the classic generalization for minimizing the weighted sum of completion times (Σ w<sub>i</sub> C<sub>i</sub>), rather than maximizing count before a deadline when weights differ. Clearing 30-second conceptual questions before 5-minute calculations directly applies this SPT greedy intuition.</li>
  <li><strong>Chained calculator rounding vs. floating-point drift in software:</strong> Losing 0.01 in a 3-step pooled-t calculation because you retyped a 2-decimal intermediate number is a miniature version of catastrophic cancellation and rounding error in numerical software. If you plan to work in AI/ML or financial backends, see <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-11-2-tran-so">Math for ML — Lesson 11.2 (Overflow, underflow, and catastrophic cancellation)</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Timed 12-Minute Mini-PT (6 questions across PT1, PT2, PT3):</strong> Set a 12-minute timer on your phone. Solve all 6 questions on paper with your calculator using the <strong>3-Pass strategy</strong> (do quick ones first, enforce a 2-minute switch), THEN run the Python script below to check every answer:</p>
  <ol>
    <li><strong>[PT1 · Ch 2]</strong> Events A and B satisfy P(A) = 0.48, P(B) = 0.37, and P(A ∩ B) = 0.15. Compute P(A&#39; ∩ B&#39;).</li>
    <li><strong>[PT1 · Ch 3]</strong> Let X ~ B(n = 12, p = 0.25). Compute P(X ≥ 1) and V(2X − 5).</li>
    <li><strong>[PT2 · M-Ch 6]</strong> Using <code>STAT 1-VAR</code> mode (or by hand), find the sample mean x̄ and sample standard deviation s (dividing by n − 1) of {14, 18, 20, 22, 26}.</li>
    <li><strong>[PT2 · M-Ch 7]</strong> A normal population has μ = 50 and σ = 8. For a random sample of n = 16, compute P(47 &lt; X̄ &lt; 53).</li>
    <li><strong>[PT3 · M-Ch 8]</strong> A normal sample of n = 16 gives x̄ = 74.0 and s = 6.0 (σ unknown). Construct the 95% two-sided confidence interval for μ (use t<sub>0.025,15</sub> ≈ 2.1314).</li>
    <li><strong>[PT3 · M-Ch 10]</strong> Two independent samples yield X₁ = 54 out of n₁ = 150 and X₂ = 42 out of n₂ = 150. Compute the pooled proportion p̂ and test statistic z₀ for H₀: p₁ = p₂.</li>
  </ol>
  <p><strong>Done when:</strong> You finish all 6 questions on paper within 12 minutes, run <code>python3 mini_pt_check.py</code> (or <code>py mini_pt_check.py</code>), and match all 6 outputs below (M1 = <code>0.3000</code>, M2 = <code>0.9683, 9.0000</code>, M3 = <code>20.0000, 4.4721</code>, M4 = <code>0.8664</code>, M5 = <code>(70.8028, 77.1972)</code>, M6 = <code>0.3200, 1.4852</code>) with zero trap errors.</p>
</div>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import binom_pmf, z_cdf, t_ppf

print("=== TIMED 12-MIN MINI-PT (6 PRACTICE PROBLEMS) ===")

# M1 (PT1 - Ch2): P(A)=0.48, P(B)=0.37, P(A and B)=0.15 -&gt; P(A' and B')
p_a_or_b = 0.48 + 0.37 - 0.15
m1 = 1.0 - p_a_or_b
print(f"M1 (PT1 Ch2, P(A' and B'))       = {m1:.4f}")

# M2 (PT1 - Ch3): X ~ B(12, 0.25) -&gt; P(X &gt;= 1) and V(2X - 5)
m2_prob = 1.0 - binom_pmf(0, 12, 0.25)
m2_var = (2 ** 2) * (12 * 0.25 * 0.75)
print(f"M2 (PT1 Ch3, P(X&gt;=1), V(2X-5))   = {m2_prob:.4f}, {m2_var:.4f}")

# M3 (PT2 - M-Ch6): sample {14, 18, 20, 22, 26} -&gt; xbar and s (n-1)
data3 = [14, 18, 20, 22, 26]
print(f"M3 (PT2 Ch6, xbar, s)            = {mean(data3):.4f}, {stdev(data3):.4f}")

# M4 (PT2 - M-Ch7): X ~ N(50, sigma=8), n=16 -&gt; P(47 &lt; Xbar &lt; 53)
se4 = 8.0 / math.sqrt(16)
z_lo, z_hi = (47.0 - 50.0) / se4, (53.0 - 50.0) / se4
m4 = z_cdf(z_hi) - z_cdf(z_lo)
print(f"M4 (PT2 Ch7, P(47 &lt; Xbar &lt; 53))  = {m4:.4f} (z from {z_lo:.2f} to {z_hi:.2f})")

# M5 (PT3 - M-Ch8): n=16, xbar=74.0, s=6.0 -&gt; 95% CI for mu (df=15)
t_crit = t_ppf(0.975, 15)
me5 = t_crit * (6.0 / math.sqrt(16))
print(f"M5 (PT3 Ch8, 95% t-CI, df=15)    = ({74.0 - me5:.4f}, {74.0 + me5:.4f}) (t={t_crit:.4f})")

# M6 (PT3 - M-Ch10): 2-prop test X1=54/150, X2=42/150 -&gt; pooled p_hat and z0
p1, p2 = 54 / 150, 42 / 150
p_pool = (54 + 42) / (150 + 150)
se_pool = math.sqrt(p_pool * (1 - p_pool) * (1 / 150 + 1 / 150))
z0_6 = (p1 - p2) / se_pool
print(f"M6 (PT3 Ch10, pooled p_hat, z0)  = {p_pool:.4f}, {z0_6:.4f}")</code></pre>
<div class="out">=== TIMED 12-MIN MINI-PT (6 PRACTICE PROBLEMS) ===
M1 (PT1 Ch2, P(A' and B'))       = 0.3000
M2 (PT1 Ch3, P(X&gt;=1), V(2X-5))   = 0.9683, 9.0000
M3 (PT2 Ch6, xbar, s)            = 20.0000, 4.4721
M4 (PT2 Ch7, P(47 &lt; Xbar &lt; 53))  = 0.8664 (z from -1.50 to 1.50)
M5 (PT3 Ch8, 95% t-CI, df=15)    = (70.8028, 77.1972) (t=2.1314)
M6 (PT3 Ch10, pooled p_hat, z0)  = 0.3200, 1.4852</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">3-Pass Triage</span><span class="v">Solving conceptual/instant questions first, 1–2 step calculations second, heavy multi-step problems third, and bounds checks last.</span></div>
  <div class="kv"><span class="k">2-Minute Kill Switch</span><span class="v">Hard pacing rule: if you have not locked the formula within 90 seconds, flag and skip so one question never costs you three easy ones.</span></div>
  <div class="kv"><span class="k">Continuity Correction (±0.5)</span><span class="v">Expanding or shrinking integer bounds by 0.5 when approximating a discrete Binomial or Poisson distribution with a continuous Normal curve.</span></div>
  <div class="kv"><span class="k">Standard Error (SE)</span><span class="v">Standard deviation of a sample statistic (e.g., SE(X̄) = σ/√n), measuring how tightly sample averages cluster around the population parameter.</span></div>
  <div class="kv"><span class="k">Degrees of Freedom (df / ν)</span><span class="v">Number of independent pieces of information left for variance estimation: n − 1 (1-sample t), n₁ + n₂ − 2 (pooled 2-sample t), and n − 2 (simple regression).</span></div>
  <div class="kv"><span class="k">STAT 1-VAR / 2-VAR Mode</span><span class="v">Standard scientific calculator modes that compute x̄, s<sub>x</sub>, regression slope/intercept, and r directly from raw data (always check s<sub>x</sub> vs. σ<sub>x</sub>!).</span></div>
  <div class="kv"><span class="k">Sanity-Check Bounds</span><span class="v">Fast mathematical guardrails (P ∈ [0, 1], r ∈ [−1, 1], s² ≥ 0, n rounded UP, sign matches numerator) used to eliminate wrong choices in seconds.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Know your exact PT scope (FLM sylID 13136):</strong> PT1 (session 18) = Ch 1–3; PT2 (session 34) = Montgomery Ch 4, 6, 7 (= Website Ch 4–6); PT3 (session 60) = Montgomery Ch 8–11 (= Website Ch 7–10). Every PT is worth 10% and must be strictly &gt; 0 to pass MAS291.</li>
  <li><strong>Use 3-Pass Triage for 15 questions / 30 minutes:</strong> Clear conceptual &amp; instant reads in minutes 0–6, standard calculations in minutes 6–22 (enforcing the 2-minute switch), heavy problems in minutes 22–28, and bounds checks + zero blanks in minutes 28–30.</li>
  <li><strong>Let English trigger phrases lock the formula:</strong> Underline "without replacement", "until the first", "per hour", "sample mean", "σ known vs. s", "equal variances", "width", and tail wording before touching your calculator.</li>
  <li><strong>Use general calculator habits safely:</strong> Leverage <code>1-VAR</code>, <code>2-VAR</code> regression, and variable memory (<code>STO/Ans</code>) for full precision, always clear old STAT entries, verify <code>s<sub>x</sub></code> vs. <code>σ<sub>x</sub></code>, and confirm allowed calculator rules with your proctor.</li>
  <li><strong>Defend against the 10 deadliest traps:</strong> Bayes reversal, discrete &lt; vs. ≤, Poisson unit mismatch, Exponential μ vs. λ, continuity correction ±0.5, n − 1 &amp; √n, rounding n UP, one-sided vs. two-sided (×2), p₀ vs. p̂ in tests, and df = n − 2 &amp; SS<sub>R</sub> = r²·SS<sub>T</sub> in regression.</li>
  <li><strong>Never leave a question unchecked or blank:</strong> Five seconds of bound checks (probability in [0, 1], pooled value between components, sign matching numerator) catch the mistakes that turn an 8.5/10 PT into a 6.5/10.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice real timed MAS291 Progress Tests in the Exam Room</span><span class="lc-sub">Take 15-question timed PT papers with automatic grading to drill 3-Pass Triage under a real clock.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Next lesson: R.6 — How to take the Final Exam (50 questions in 60 minutes)</span><span class="lc-sub">Scale your PT strategy up to the 35% Final Exam covering all chapters at 1.2 minutes per question.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Authoritative engineering statistics reference covering distributions, confidence intervals, hypothesis tests, and regression formulas.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Free open textbook with extra worked practice problems and formula reviews across probability, CLT, CIs, and tests.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Standard Library — statistics module</span><span class="lc-sub">Official documentation for mean, stdev (n − 1), pstdev (n), quantiles, and NormalDist used to verify your hand calculations.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAS291 · Ôn tập · Bài R.5 · Progress Test (30%) · Montgomery Ch 1–4, 6–11 · FLM buổi 18, 34, 60</span>
<h2>Cách làm bài Progress Test MAS291: 15 câu trong 30 phút mà không mất điểm vì những cái bẫy tránh được</h2>
<p class="lead">Ba bài Progress Test (kiểm tra tiến độ) chiếm tới <strong>30% tổng điểm môn MAS291</strong> (mỗi bài 10%, làm vào buổi 18, 34 và 60 theo FLM). Mỗi đề chỉ cho <strong>15 câu trong 30 phút</strong> — trung bình đúng <strong>2 phút mỗi câu</strong>. Phần lớn sinh viên không mất điểm vì bấm cộng trừ sai; họ mất điểm vì sa lầy quá lâu vào một câu tính dài ngay đầu đề, chọn nhầm công thức do đọc sót từ khoá tiếng Anh, hoặc dính bẫy đổi đơn vị, dấu âm, hay làm tròn. Bài này tổng hợp đúng phạm vi PT1–PT3, chiến lược chia giờ 3 lượt, bộ "nhận diện dạng → công thức" cho từng PT, cách dùng máy tính cầm tay hiệu quả (hướng dẫn chung), 10 bẫy hay mất điểm nhất kèm ví dụ số và các bài luyện có Python kiểm thật.</p>

<div class="callout ok"><strong>Phần này ứng với:</strong> Cả 3 bài Progress Test phủ trọn <strong>Montgomery &amp; Runger Chương 1–4 và 6–11</strong> (<strong>FLM buổi 18, 34 và 60</strong>; CLO1–CLO9). Bạn nên dùng bài này song song với bảng công thức một trang ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bo-cong-thuc">bài R.1</a>, kỹ năng dịch đề lời văn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bai-toan-loi-van">bài R.4</a> và các tờ luyện đề có lời giải (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pt1-luyen-de">PT1</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pt2-luyen-de">PT2</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pt3-luyen-de">PT3</a>). Tiếp theo: chiến lược cho bài thi cuối kỳ 50 câu trong 60 phút ⇒ xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">bài R.6</a>.</div>

<h3>0. Đọc quy chế thi, bản đồ chương và ký hiệu trước tiên</h3>
<p>Trước khi luyện tốc độ, hãy chắc chắn bạn đang ôn <strong>đúng chương</strong> của từng bài Progress Test. Một chỗ rất dễ nhầm ở MAS291 là trên web các chương được đánh số liên tiếp từ 1 đến 10, còn trong giáo trình Montgomery &amp; Runger thì syllabus FLM bỏ qua Chương 5 — nên từ phần thống kê mô tả trở đi, số chương giáo trình luôn <strong>lớn hơn số chương trên web đúng 1 đơn vị</strong>.</p>

<table>
  <thead><tr><th>Progress Test</th><th>Buổi FLM &amp; CLO</th><th>Chương Montgomery</th><th>Chương trên web</th><th>Trọng tâm kiến thức</th></tr></thead>
  <tbody>
    <tr><td><strong>PT1</strong></td><td>Buổi 18 · CLO1–CLO3</td><td>Ch 1, 2, 3</td><td>Ch 1, 2, 3</td><td>Tư duy thống kê, xác suất, Bayes, biến ngẫu nhiên rời rạc &amp; các phân phối rời rạc</td></tr>
    <tr><td><strong>PT2</strong></td><td>Buổi 34 · CLO4–CLO6</td><td>Ch 4, 6, 7 (7.1–7.2)</td><td>Ch 4, 5, 6</td><td>Phân phối liên tục, xấp xỉ chuẩn, thống kê mô tả &amp; biểu đồ, phân phối mẫu &amp; CLT</td></tr>
    <tr><td><strong>PT3</strong></td><td>Buổi 60 · CLO7–CLO9</td><td>Ch 8 (8.1–8.2, 8.4), Ch 9 (9.1–9.3, 9.5), Ch 10 (10.1–10.2, 10.6), Ch 11 (11.1–11.4, 11.8)</td><td>Ch 7, 8, 9, 10</td><td>Khoảng tin cậy, kiểm định giả thuyết (1 mẫu &amp; 2 mẫu), hồi quy tuyến tính đơn &amp; tương quan</td></tr>
  </tbody>
</table>

<div class="callout warn"><strong>Lưu ý quy chế quan trọng (FLM sylID 13136):</strong> (1) Để qua môn MAS291, <strong>mọi</strong> đầu điểm thành phần đều phải <strong>&gt; 0</strong> (cả 3 PT, 2 Assignment, Computer Project và Final Exam), đồng thời FE ≥ 4 và tổng điểm ≥ 5. Bỏ thi 1 bài PT (0 điểm) là trượt thẳng cả môn dù FE bạn có làm được 10! (2) Một số bộ đề luyện cũ (như <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-pt2-luyen-de">bài luyện PT2</a>) có chạm sang khoảng tin cậy Chương 8 Montgomery, và một vài đề lưu trữ online bấm giờ 25 phút thay vì 30 phút — hãy luôn xác nhận giới hạn chương và thời gian thi trực tiếp với giảng viên lớp bạn trước giờ G. (3) Các mục Montgomery 8.3 (KTC phương sai), 9.4 (kiểm định phương sai), 10.3–10.5 (phi tham số / mẫu cặp / hai phương sai) và 11.5–11.7 <strong>không</strong> nằm trong danh sách buổi học FLM.</div>

<p>Đọc nhanh lại cách đọc thành lời và nghĩa của các ký hiệu bạn sẽ gặp liên tục dưới áp lực thời gian:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Σ (đọc là "xích-ma" hoa)</span><span class="v">Ký hiệu cộng hết lại; ví dụ Σ x<sub>i</sub> nghĩa là cộng toàn bộ các giá trị quan sát trong mẫu.</span></div>
  <div class="kv"><span class="k">μ, σ, σ², p, β₁, ρ</span><span class="v">Các <strong>tham số tổng thể</strong> (parameter): đọc lần lượt là "muy", "xích-ma nhỏ", "xích-ma bình", "pê", "bê-ta một", "rô" — con số thật (cố định, chưa biết) của cả tổng thể.</span></div>
  <div class="kv"><span class="k">x̄, s, s², p̂, β̂₁, r</span><span class="v">Các <strong>thống kê mẫu</strong> (statistic): đọc là "ích-ngang", "ét", "ét bình", "pê-mũ", "bê-ta một mũ", "rờ" — tính từ dữ liệu mẫu để ước lượng tham số.</span></div>
  <div class="kv"><span class="k">λ (đọc là "lam-đa")</span><span class="v">Tốc độ sự kiện trung bình trên một đơn vị khoảng trong phân phối Poisson (kỳ vọng = λ) và phân phối Mũ (kỳ vọng = 1/λ — cẩn thận đảo ngược!).</span></div>
  <div class="kv"><span class="k">z<sub>α</sub>, z<sub>α/2</sub>, t<sub>α,ν</sub></span><span class="v">Giá trị tới hạn đuôi phải theo quy ước Montgomery: diện tích α (một phía) hoặc α/2 (hai phía) nằm ở <strong>đuôi phải</strong>; ν (đọc là "nuy") = bậc tự do (df — degrees of freedom).</span></div>
  <div class="kv"><span class="k">H₀ và H₁</span><span class="v">Giả thuyết không ("Hát-không", luôn mang dấu =) và giả thuyết đối ("Hát-một", mang dấu ≠, &gt;, hoặc &lt;).</span></div>
</div>

<h3>1. Từng bài Progress Test thật sự hỏi gì (đối chiếu ngân hàng đề thật)</h3>
<p>Đối chiếu các đề Progress Test và phần tương ứng trong đề Final Exam thật ở Phòng thi (<code>/exam?course=MAS291</code>), mỗi bài PT luôn pha trộn ba nhóm câu hỏi: câu khái niệm/đọc nhanh, câu tính chuẩn 1–2 bước, và một ít câu tính nhiều bước. Khi xếp gọn theo từng PT, bạn sẽ thấy dạng đề cực kỳ rõ ràng:</p>

<table>
  <thead><tr><th>PT</th><th>Câu khái niệm &amp; đọc nhanh (20–45 giây)</th><th>Câu tính chuẩn 1–2 bước (1–2 phút)</th><th>Câu nhiều bước nặng tính toán (3–5 phút)</th></tr></thead>
  <tbody>
    <tr>
      <td><strong>PT1</strong><br>(Ch 1–3)</td>
      <td>Tham số (parameter) vs thống kê (statistic); nghiên cứu hồi cứu (retrospective) vs quan sát (observational) vs thí nghiệm thiết kế (designed experiment); BNN rời rạc vs liên tục; miền giá trị (range) của BNN (không hoàn lại hoặc chờ thành công đầu); phép toán tập hợp biến cố (A ∩ B&#39;, A ∪ B)</td>
      <td>Xác suất cổ điển (xu/xúc xắc); quy tắc cộng &amp; biến cố bù; kiểm tra độc lập P(A ∩ B) = P(A)P(B); xác suất có điều kiện từ bảng 2×2; tìm xác suất thiếu trong bảng PMF; E(aX + b) &amp; V(aX + b); đều rời rạc, nhị thức, hình học, Poisson tính một giá trị</td>
      <td>Xác suất toàn phần &amp; định lý Bayes (2–3 nhánh); tính trọn bảng E(X) &amp; độ lệch chuẩn SD; siêu bội C(K,x)C(N−K,n−x)/C(N,n); nhị thức âm; tổng tích luỹ "ít nhất / nhiều nhất"</td>
    </tr>
    <tr>
      <td><strong>PT2</strong><br>(M-Ch 4, 6, 7)</td>
      <td>Tính chất hàm mật độ PDF (f(x) ≠ P(X = x)); đọc mốt, khoảng biến thiên (range) hoặc lá của biểu đồ thân-lá (stem-and-leaf); phân biệt bảng tần số vs tần số tương đối vs tích luỹ; nhận định đúng/sai về box plot; câu khái niệm về phân phối mẫu &amp; CLT (E(X̄) = μ, dáng chuông khi n lớn)</td>
      <td>Đều liên tục (tỉ lệ độ dài) &amp; trung bình/SD; xác suất sống sót của mũ e<sup>−λx</sup> hoặc tính ngược phân vị; đạo hàm F(x) → f(x) hoặc F(b) − F(a); chuẩn hoá Z &amp; chuẩn ngược; trung bình, trung vị, mốt mẫu; SE(X̄) = σ/√n hoặc giải tìm cỡ mẫu n</td>
      <td>Xấp xỉ chuẩn cho nhị thức/Poisson có hiệu chỉnh liên tục ±0.5; tính phương sai mẫu s² từ dữ liệu thô; khớp tóm tắt 5 số (min, Q₁, trung vị, Q₃, max) trên tập nhiều số; P(X̄₁ − X̄₂ &gt; d) cho hiệu hai trung bình mẫu</td>
    </tr>
    <tr>
      <td><strong>PT3</strong><br>(M-Ch 8–11)</td>
      <td>Diễn giải KTC ("giá trị hợp lý / believable value" vs "chắc chắn 90%"); chọn giá trị tới hạn z hay t &amp; dấu đuôi trái/phải; dịch câu chữ tiếng Anh sang H₀ và H₁; ý nghĩa phần dư (residuals), hệ số góc (slope), r = 1, tổng bình phương SS<sub>E</sub> nhỏ nhất, đơn vị của Y độc lập X</td>
      <td>KTC 1 mẫu z hoặc t; KTC tỷ lệ &amp; cỡ mẫu n (làm tròn LÊN); thống kê z₀, t₀ hoặc P-value 1 mẫu; đọc bảng Excel Summary Output để tính t₀ cho β₀ hoặc β₁; SS<sub>R</sub> = r²·SS<sub>T</sub>; giá trị tới hạn tương quan ±t<sub>α/2,n−2</sub></td>
      <td>Độ lệch chuẩn gộp s<sub>p</sub>, t₀ và độ rộng KTC 2 mẫu; z₀ và KTC cho μ₁ − μ₂ biết σ₁, σ₂; kiểm định gộp z₀ và KTC không gộp cho 2 tỷ lệ; tính β̂₁, β̂₀, r, se(β̂₁) hoặc se(β̂₀) từ dữ liệu thô hay từ Σx, Σy, Σx², Σy², Σxy</td>
    </tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">PT1 · Buổi 18</span><span class="lz-v">Xây bộ máy xác suất (Ch 1–3): quy tắc tập hợp, Bayes và mô hình rời rạc. Hãy rèn phản xạ bắt từ "without replacement", "given that", "at least" ngay từ bài này.</span></div>
  <div class="lz-layer"><span class="lz-k">PT2 · Buổi 34</span><span class="lz-v">Bắc cầu sang đường cong liên tục &amp; dữ liệu (M-Ch 4, 6, 7): diện tích dưới Chuẩn/Mũ/Đều, tóm tắt số và bước nhảy cốt lõi từ một cá thể X (SD = σ) sang trung bình mẫu X̄ (SE = σ/√n).</span></div>
  <div class="lz-layer"><span class="lz-k">PT3 · Buổi 60</span><span class="lz-v">Ứng dụng suy luận &amp; mô hình hoá (M-Ch 8–11): KTC, kiểm định giả thuyết, so sánh hai mẫu và hồi quy — bài PT đòi hỏi chọn công thức sắc bén nhất.</span></div>
  <div class="lz-layer"><span class="lz-k">FE · 60 phút</span><span class="lz-v">Gộp cả ba bài PT vào 50 câu (1.2 phút/câu). Nếu bạn thuần thục chiến lược 2 phút/câu ở PT1–PT3, thi FE sẽ chỉ là nâng cấp tốc độ chứ không bị sốc (xem bài R.6).</span></div>
</div>

<h3>2. Chiến lược 30 phút: trung bình 2 phút/câu, làm câu khái niệm trước</h3>
<p>Mọi câu hỏi trong Progress Test đều có <strong>điểm bằng nhau tuyệt đối</strong> (1/15 tổng điểm). Thế nhưng một câu khái niệm ("Phương pháp bình phương tối thiểu tối thiểu hoá tổng bình phương nào?") chỉ tốn <strong>25 giây</strong>, trong khi một câu kiểm định t gộp hai mẫu hay kiểm tra box plot 40 số có thể ngốn <strong>5 phút</strong>. Làm tuần tự từ câu 1 đến câu 15 không bỏ qua câu nào là cách nhanh nhất để hết giờ khi những câu dễ nhất nằm ở cuối đề.</p>

<p><strong>Trực giác &amp; liên tưởng đời thường.</strong> Hãy hình dung buổi phân loại lỗi (bug triage) 30 phút trước giờ release khi đi OJT ở FPT Software — hoặc quán cà phê gần FPTU nhận 15 đơn cùng lúc giờ cao điểm. Nếu bạn dành 7 phút pha bằng tay một ly cầu kỳ ngay đầu ca trong khi 5 ly cà phê đá có sẵn đứng chờ, bạn sẽ trễ hẹn cả loạt đơn dễ. Dọn sạch 5 câu 30 giây trước giúp bạn "bỏ túi" ngay một phần ba số điểm chỉ trong chưa đầy 4 phút, tâm lý vững hẳn và còn nguyên 24 phút bình tĩnh cho phần tính toán.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lượt 1 · Phút 0–6</span><span class="lz-t">Quét sạch câu khái niệm &amp; đọc bảng nhanh</span><span class="lz-d">Lướt Q1–Q15 một vòng. Chốt ngay mọi câu định nghĩa, lập H₀/H₁, chọn giá trị tới hạn, và đọc thân-lá/bảng tần số (≤ 45 giây/câu). Đánh dấu câu tính trung bình/nặng, chưa bấm máy vội.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 2 · Phút 6–22</span><span class="lz-t">Hạ gọn câu tính chuẩn 1–2 bước</span><span class="lz-d">Giải các câu thay công thức thẳng (Poisson, chuẩn Z, SE, cỡ mẫu n, KTC/kiểm định 1 mẫu, SS<sub>R</sub> = r²·SS<sub>T</sub>). Áp <strong>công tắc 2 phút</strong>: quá 90 giây chưa chốt được công thức ⇒ đánh dấu và đi tiếp ngay.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 3 · Phút 22–28</span><span class="lz-t">Xử lý 2–3 câu nặng nhiều bước</span><span class="lz-d">Dồn phần thời gian thong thả còn lại cho sơ đồ cây Bayes, độ lệch chuẩn gộp s<sub>p</sub>, hoặc hồi quy từ Σx/Σy. Nhớ lưu số trung gian vào biến nhớ máy tính (STO) để khỏi bấm lại số làm tròn.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 4 · Phút 28–30</span><span class="lz-t">Soát cận &amp; tuyệt đối không bỏ trống</span><span class="lz-d">Kiểm tra cận (xác suất trong [0, 1], phương sai ≥ 0, cỡ mẫu n làm tròn LÊN, đuôi trái có dấu trừ). Không bao giờ nộp bài còn câu trống — loại phương án vô lý rồi chọn phương án hợp lý nhất.</span></div>
</div>

<p><strong>Nếu bạn cố đấm ăn xôi bỏ qua công tắc 2 phút thì sao?</strong> Giả sử câu 3 là một câu box plot 40 số hoặc Bayes 3 nhánh ngốn 7 phút. Dù cuối cùng bạn bấm ra câu 3, bạn vừa hy sinh 3 câu dễ ở Q13–Q15 vốn chỉ tốn 2 phút cộng lại. Ở mục 🐍 phía dưới, mô phỏng Monte Carlo 5.000 bài thi minh hoạ — trong một kịch bản giả định có áp lực thời gian (5 câu dễ, 7 câu vừa, 3 câu nặng có tổng thời gian trung bình 35.75 phút &gt; 30 phút) — cách chuyển từ làm tuần tự Q1→Q15 sang Chia 3 lượt hạ tỉ lệ "hết giờ khi còn ≥ 3 câu chưa làm" từ <strong>33.2% xuống 0.0%</strong> và tránh bỏ trống câu dễ, với cùng trình độ toán y hệt.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hiệu ứng "tiếc công" (sunk-cost grind) trên một câu khó chịu.</strong> Sau khi bấm 3 phút mà đáp số không khớp phương án A–D nào, trong đầu bạn sẽ vang lên: "Mất công 3 phút rồi, bấm lại phát nữa xem sao!" Quyết định đó thường đốt sạch 6–7 phút và khiến bạn cuống suốt nửa đề còn lại. <strong>Quy tắc cứng:</strong> nếu bấm lần đầu không ra đáp án, chỉ dành 20 giây rà 3 lỗi nhanh nhất (dấu âm, chia √n, nhân 2 cho hai phía/độ rộng). Vẫn lệch ⇒ chọn tạm phương án gần lý nhất, gắn cờ câu đó, chuyển sang câu kế ngay — chỉ quay lại ở Lượt 3 nếu còn giờ.</p></div>

<h3>3. Bộ "nhận diện dạng → công thức" cho từng PT (PT1, PT2, PT3)</h3>
<p>Đề thi hoàn toàn bằng tiếng Anh, nhưng bạn KHÔNG cần dịch từng chữ sang tiếng Việt. Hãy luyện mắt săn <strong>cụm từ khoá kích hoạt (trigger phrases)</strong> để chốt đúng công thức Montgomery trong 10 giây:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Săn từ khoá tiếng Anh trong đề</div><div class="lz-nsub">Gạch chân ngay: "without replacement", "until the first", "per hour", "sample mean", "σ known / sample SD s", "assume equal variances", "does not exceed".</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Khoá đúng phân phối hoặc tham số</div><div class="lz-nsub">Rời rạc hay liên tục? Một cá thể X hay trung bình X̄? Một mẫu hay hai mẫu? Trung bình μ, tỷ lệ p, hay hệ số góc β₁?</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm điều kiện ẩn &amp; số đuôi</div><div class="lz-nsub">Đã đổi đơn vị λ chưa? Có cần hiệu chỉnh liên tục ±0.5 không? Bậc tự do df = n − 1, n₁ + n₂ − 2 hay n − 2? Một phía (α) hay hai phía (α/2)?</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bấm máy &amp; tự kiểm cận 5 giây</div><div class="lz-nsub">Giữ đủ chữ số trong bộ nhớ máy tính; soát cận, dấu và độ lớn trước khi chốt đáp án.</div></div></div>
</div>

<h4>A. Bộ nhận diện PT1 — Chương 1, 2, 3 (Xác suất &amp; Phân phối rời rạc)</h4>
<table>
  <thead><tr><th>Từ khoá tiếng Anh trong đề PT1 (nghĩa Việt)</th><th>Nhận diện dạng</th><th>Công thức Montgomery chốt ngay</th></tr></thead>
  <tbody>
    <tr><td>"at least one" (ít nhất một) / "neither A nor B" (không A cũng không B)</td><td>Biến cố bù &amp; De Morgan (2.3)</td><td>P(ít nhất 1) = 1 − P(không cái nào); &nbsp; P(A&#39; ∩ B&#39;) = 1 − P(A ∪ B)</td></tr>
    <tr><td>"either A or B" (A hoặc B) / "mutually exclusive" (xung khắc)</td><td>Quy tắc cộng (2.3)</td><td>P(A ∪ B) = P(A) + P(B) − P(A ∩ B); &nbsp; xung khắc ⇒ P(A ∩ B) = 0</td></tr>
    <tr><td>"given that" / "if … what is P(…)" (biết rằng … tính xác suất)</td><td>Điều kiện &amp; Bayes (2.4, 2.7)</td><td>P(A | B) = P(A ∩ B) / P(B); &nbsp; Bayes: P(B<sub>j</sub> | A) = P(B<sub>j</sub>)P(A | B<sub>j</sub>) / Σ P(B<sub>i</sub>)P(A | B<sub>i</sub>)</td></tr>
    <tr><td>"independent" (độc lập) / "if and only if" (khi và chỉ khi)</td><td>Độc lập (2.6)</td><td>Độc lập ⇔ P(A ∩ B) = P(A)·P(B) (tuyệt đối không nhầm với xung khắc!)</td></tr>
    <tr><td>"n trials, fixed p, independent" (n phép thử độc lập, p cố định)</td><td>Nhị thức B(n, p) (3.6)</td><td>f(x) = C(n, x)·p<sup>x</sup>·(1 − p)<sup>n−x</sup>; &nbsp; μ = np; &nbsp; σ² = np(1 − p)</td></tr>
    <tr><td>"until the first success" / "k-th trial is the first" (lần thứ k mới thành công đầu)</td><td>Hình học (3.7, theo Montgomery)</td><td>f(x) = (1 − p)<sup>x−1</sup>·p &nbsp;(x = 1, 2, …); &nbsp; μ = 1/p; &nbsp; σ² = (1 − p)/p²</td></tr>
    <tr><td>"until the r-th success" (tới lần thành công thứ r)</td><td>Nhị thức âm (3.7)</td><td>f(x) = C(x − 1, r − 1)·(1 − p)<sup>x−r</sup>·p<sup>r</sup> &nbsp;(x = r, r + 1, …); &nbsp; μ = r/p</td></tr>
    <tr><td>"without replacement" (không hoàn lại) từ N có K tốt</td><td>Siêu bội (3.8)</td><td>f(x) = C(K, x)·C(N − K, n − x) / C(N, n); &nbsp; μ = n·(K/N)</td></tr>
    <tr><td>"per hour / per page / per day" (mỗi giờ / mỗi trang — sự kiện hiếm)</td><td>Poisson (3.9)</td><td>f(x) = e<sup>−λ</sup>·λ<sup>x</sup> / x!; &nbsp; μ = σ² = λ &nbsp;(<strong>đổi λ theo khoảng hỏi trước!</strong>)</td></tr>
    <tr><td>"E(aX + b)" / "V(aX + b)" / "SD from PMF" (độ lệch chuẩn từ bảng)</td><td>Biến đổi tuyến tính &amp; mô-men (3.4)</td><td>E(aX + b) = aE(X) + b; &nbsp; V(aX + b) = a²V(X); &nbsp; V(X) = E(X²) − [E(X)]²</td></tr>
  </tbody>
</table>

<div class="formula"><span class="lbl">Bộ ba công thức tần suất cao PT1 (Montgomery Ch 2–3)</span>Bayes: P(B<sub>j</sub> | A) = [P(B<sub>j</sub>)·P(A | B<sub>j</sub>)] / [Σ<sub>i</sub> P(B<sub>i</sub>)·P(A | B<sub>i</sub>)]<br>Tính nhanh phương sai: V(X) = Σ x²·f(x) − [E(X)]² &nbsp;|&nbsp; V(aX + b) = a²·V(X)<br>Poisson (đã quy đổi λ): P(X = x) = (e<sup>−λ</sup> · λ<sup>x</sup>) / x! &nbsp;&nbsp;(kiểm đơn vị khoảng trước!)</div>
<ul>
  <li><strong>Điều kiện áp dụng:</strong> Bayes yêu cầu họ {B<sub>i</sub>} đôi một xung khắc và tổng xác suất bằng 1 (phân hoạch); Nhị thức yêu cầu các phép thử độc lập cùng xác suất p; Siêu bội dùng khi rút <em>không</em> hoàn lại từ tổng thể hữu hạn N; Poisson dùng khi các sự kiện xảy ra độc lập với tốc độ trung bình λ không đổi trên mỗi đơn vị khoảng.</li>
</ul>

<h4>B. Bộ nhận diện PT2 — Montgomery Chương 4, 6, 7 (Chương 4, 5, 6 trên web)</h4>
<table>
  <thead><tr><th>Từ khoá tiếng Anh trong đề PT2 (nghĩa Việt)</th><th>Nhận diện dạng</th><th>Công thức Montgomery chốt ngay</th></tr></thead>
  <tbody>
    <tr><td>"PDF f(x)" (hàm mật độ) / "CDF F(x)" (hàm tích luỹ, liên tục)</td><td>BNN liên tục (4.2–4.3)</td><td>f(x) = F&#39;(x); &nbsp; P(a &lt; X &lt; b) = F(b) − F(a); &nbsp; P(X = a) = 0 (&lt; hay ≤ như nhau)</td></tr>
    <tr><td>"uniformly distributed over [a, b]" (phân phối đều trên [a, b])</td><td>Đều liên tục (4.5)</td><td>P(c &lt; X &lt; d) = (d − c)/(b − a); &nbsp; μ = (a + b)/2; &nbsp; σ = (b − a)/√12</td></tr>
    <tr><td>"exponential with mean μ" / "still functioning after x" (còn chạy sau x)</td><td>Phân phối mũ (4.8)</td><td>λ = 1/μ; &nbsp; P(X ≤ x) = 1 − e<sup>−λx</sup>; &nbsp; <strong>P(X &gt; x) = e<sup>−λx</sup></strong>; &nbsp; tính ngược: x = −ln(1 − q)/λ</td></tr>
    <tr><td>"normally distributed" / "k-th percentile / exceeds %" (phân vị / vượt quá)</td><td>Phân phối chuẩn N(μ, σ²) (4.6)</td><td>Z = (X − μ)/σ; &nbsp; tính ngược: X = μ + z·σ (đọc kỹ đuôi trái hay phải!)</td></tr>
    <tr><td>"use normal to approximate binomial / Poisson" (xấp xỉ chuẩn)</td><td>Xấp xỉ chuẩn + hiệu chỉnh (4.6)</td><td>Nhị thức: μ = np, σ = √(np(1 − p)) (np &gt; 5, n(1 − p) &gt; 5); Poisson: μ = λ, σ = √λ (λ &gt; 5); <strong>luôn cộng/trừ ±0.5!</strong></td></tr>
    <tr><td>"sample variance s²" (phương sai mẫu) / "IQR / outlier" (ngoại lai)</td><td>Thống kê mô tả (M-6.1, 6.4)</td><td>s² = [Σ x<sub>i</sub>² − (Σ x<sub>i</sub>)²/n] / (n − 1); &nbsp; IQR = Q₃ − Q₁; &nbsp; ngoại lai nếu ngoài [Q₁ − 1.5·IQR, Q₃ + 1.5·IQR]</td></tr>
    <tr><td>"standard error of sample mean" / "probability sample mean X̄"</td><td>Phân phối mẫu &amp; CLT (M-7.2)</td><td>SE(X̄) = σ/√n; &nbsp; Z = (X̄ − μ)/(σ/√n); &nbsp; hai trung bình: Z = [(X̄₁ − X̄₂) − (μ₁ − μ₂)] / √(σ₁²/n₁ + σ₂²/n₂)</td></tr>
  </tbody>
</table>

<div class="formula"><span class="lbl">Bộ ba công thức tần suất cao PT2 (Montgomery Ch 4, 6, 7)</span>Đuôi phải phân phối mũ: P(X &gt; x) = e<sup>−λx</sup> = e<sup>−x/μ</sup> &nbsp;&nbsp;(λ = 1/μ, x ≥ 0)<br>Xấp xỉ chuẩn có hiệu chỉnh liên tục: P(a &lt; X ≤ b) ≈ Φ( (b + 0.5 − μ)/σ ) − Φ( (a + 0.5 − μ)/σ )<br>CLT cho trung bình mẫu X̄: Z = (X̄ − μ) / (σ / √n) &nbsp;&nbsp;|&nbsp;&nbsp; Phương sai mẫu: s² = [Σ x<sub>i</sub>² − (Σ x<sub>i</sub>)²/n] / (n − 1)</div>
<ul>
  <li><strong>Điều kiện áp dụng:</strong> Xấp xỉ chuẩn cho nhị thức cần np &gt; 5 và n(1 − p) &gt; 5 (cho Poisson cần λ &gt; 5); CLT cho X̄ đúng tuyệt đối với mọi n nếu tổng thể chuẩn, và xấp xỉ tốt với n lớn (quy ước n ≥ 30) bất kể hình dạng tổng thể.</li>
</ul>

<h4>C. Bộ nhận diện PT3 — Montgomery Chương 8, 9, 10, 11 (Chương 7, 8, 9, 10 trên web)</h4>
<table>
  <thead><tr><th>Từ khoá tiếng Anh trong đề PT3 (nghĩa Việt)</th><th>Nhận diện dạng</th><th>Công thức Montgomery chốt ngay</th></tr></thead>
  <tbody>
    <tr><td>"CI for mean", biết σ vs chưa biết σ ("sample SD s")</td><td>KTC 1 trung bình (M-8.1, 8.2)</td><td>Biết σ: x̄ ± z<sub>α/2</sub>·(σ/√n); &nbsp; Chưa biết σ: x̄ ± t<sub>α/2,n−1</sub>·(s/√n); &nbsp; Độ rộng W = 2·ME</td></tr>
    <tr><td>"CI for proportion" / "how large a sample is needed" (cần cỡ mẫu bao nhiêu)</td><td>KTC tỷ lệ &amp; cỡ mẫu n (M-8.1, 8.4)</td><td>p̂ ± z<sub>α/2</sub>·√(p̂(1 − p̂)/n); &nbsp; Trung bình n = ⌈(z<sub>α/2</sub>·σ/E)²⌉; &nbsp; Tỷ lệ n = ⌈(z<sub>α/2</sub>/E)²·p(1 − p)⌉ (chưa biết p ⇒ dùng 0.5)</td></tr>
    <tr><td>"test claim / does not exceed / fewer than / differs" (kiểm định tuyên bố)</td><td>Kiểm định 1 mẫu (M-9.1–9.3, 9.5)</td><td>Biết σ: z₀ = (x̄ − μ₀)/(σ/√n); &nbsp; Chưa biết σ: t₀ = (x̄ − μ₀)/(s/√n), df = n − 1; &nbsp; Tỷ lệ: <strong>z₀ = (p̂ − p₀)/√(p₀(1 − p₀)/n)</strong></td></tr>
    <tr><td>"two means", biết σ₁, σ₂</td><td>Hai trung bình z (M-10.1)</td><td>z₀ = (x̄₁ − x̄₂ − Δ₀)/√(σ₁²/n₁ + σ₂²/n₂); &nbsp; KTC: (x̄₁ − x̄₂) ± z<sub>α/2</sub>·√(σ₁²/n₁ + σ₂²/n₂)</td></tr>
    <tr><td>"two means, assume equal variances" / "pooled SD" (giả sử phương sai bằng nhau)</td><td>Hai trung bình t gộp (M-10.2)</td><td>s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²]/(n₁ + n₂ − 2); &nbsp; t₀ = (x̄₁ − x̄₂ − Δ₀)/[s<sub>p</sub>·√(1/n₁ + 1/n₂)], <strong>df = n₁ + n₂ − 2</strong></td></tr>
    <tr><td>"two proportions" (hai tỷ lệ) — kiểm định vs KTC</td><td>Hai tỷ lệ z (M-10.6)</td><td>Kiểm định H₀: p₁ = p₂ ⇒ <strong>gộp</strong> p̂ = (X₁ + X₂)/(n₁ + n₂), SE = √(p̂(1 − p̂)(1/n₁ + 1/n₂)); &nbsp; KTC ⇒ <strong>không gộp</strong> SE = √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂)</td></tr>
    <tr><td>"regression line", "residuals", "SS<sub>R</sub>", "test slope / ρ = 0"</td><td>Hồi quy tuyến tính đơn (M-11)</td><td>β̂₁ = S<sub>xy</sub>/S<sub>xx</sub>; &nbsp; β̂₀ = ȳ − β̂₁x̄; &nbsp; r = S<sub>xy</sub>/√(S<sub>xx</sub>S<sub>yy</sub>); &nbsp; SS<sub>R</sub> = r²·SS<sub>T</sub>; &nbsp; σ̂² = SS<sub>E</sub>/(n − 2); &nbsp; t₀ = (β̂₁ − β₁,₀)/se(β̂₁) = r√(n − 2)/√(1 − r²), <strong>df = n − 2</strong></td></tr>
  </tbody>
</table>

<div class="formula"><span class="lbl">Bộ tứ công thức tần suất cao PT3 (Montgomery Ch 8–11)</span>Cỡ mẫu (LUÔN làm tròn LÊN ⌈ ⌉): n = ⌈ (z<sub>α/2</sub> · σ / E)² ⌉ &nbsp;|&nbsp; n = ⌈ (z<sub>α/2</sub> / E)² · p(1 − p) ⌉ (xấu nhất p = 0.5)<br>Kiểm định 1 tỷ lệ (mẫu số dùng p₀, KHÔNG dùng p̂): z₀ = (p̂ − p₀) / √( p₀(1 − p₀) / n )<br>Hai trung bình t gộp (σ₁² = σ₂², df = n₁ + n₂ − 2): s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²] / (n₁ + n₂ − 2)<br>Hồi quy đơn (df = n − 2): β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> &nbsp;|&nbsp; β̂₀ = ȳ − β̂₁x̄ &nbsp;|&nbsp; SS<sub>R</sub> = r² · SS<sub>T</sub> &nbsp;|&nbsp; t₀ = r·√(n − 2) / √(1 − r²)</div>
<ul>
  <li><strong>Điều kiện áp dụng:</strong> Các phép suy luận t giả định tổng thể (các tổng thể) xấp xỉ chuẩn (hoặc mẫu lớn); suy luận tỷ lệ dùng z cần mẫu lớn (các số đếm kỳ vọng ≥ 5); t gộp yêu cầu hai mẫu độc lập từ tổng thể chuẩn có phương sai bằng nhau σ₁² = σ₂²; suy luận hồi quy giả định sai số độc lập, chuẩn, phương sai không đổi và bậc tự do df = n − 2.</li>
</ul>

<h3>4. Dùng máy tính cầm tay hiệu quả (chỉ hướng dẫn chung)</h3>
<div class="callout warn"><strong>Lưu ý về quy định phòng thi:</strong> Mục này chỉ nêu <strong>kỹ năng thao tác chung</strong> trên máy tính khoa học thông thường. Chúng tôi <strong>không khẳng định</strong> hãng hay dòng máy cụ thể nào được phép mang vào phòng thi — bạn hãy luôn kiểm tra thông báo thi của cơ sở/kỳ học và hỏi trực tiếp giám thị trước giờ làm bài Progress Test hoặc Final Exam.</div>

<p>Trên mọi máy tính khoa học tiêu chuẩn có chế độ thống kê, chỉ cần thành thạo bốn thói quen sau là bạn tiết kiệm được <strong>4 đến 6 phút</strong> mỗi bài Progress Test và chặn đứng hầu hết lỗi gõ tay:</p>
<ol>
  <li><strong>Chế độ thống kê 1 biến (<code>STAT 1-VAR</code>) cho PT2 &amp; PT3:</strong> Thay vì tự tính x̄, lấy từng x<sub>i</sub> − x̄, bình phương rồi chia n − 1 trên nháp, hãy nhập danh sách số một lần vào <code>1-VAR</code> rồi đọc thẳng <code>n</code>, <code>Σx</code>, <code>Σx²</code>, <code>x̄</code> và <strong><code>s<sub>x</sub></code></strong> (độ lệch chuẩn mẫu chia cho n − 1). <em>Mẹo thêm cho bảng PMF rời rạc PT1:</em> nếu máy có cột tần số (<code>FREQ</code>) trong <code>1-VAR</code>, nhập cột X và cột xác suất P(X) giúp bạn đọc nhanh E(X) = x̄ và độ lệch chuẩn tổng thể σ<sub>x</sub> = √V(X) (ở bảng xác suất thì bạn CẦN σ<sub>x</sub> vì tổng xác suất đã bằng 1 — hãy thử kiểm trên bảng 2 giá trị trước!).</li>
  <li><strong>Chế độ hồi quy tuyến tính 2 biến (<code>STAT A+BX</code>) cho PT3 Ch 11:</strong> Nhập từng cặp (x<sub>i</sub>, y<sub>i</sub>) một lần là đọc ngay <code>Σx</code>, <code>Σy</code>, <code>Σx²</code>, <code>Σy²</code>, <code>Σxy</code>, hệ số chặn <code>β̂₀</code>, hệ số góc <code>β̂₁</code> và hệ số tương quan <code>r</code> trong 40 giây. <strong>Bắt buộc kiểm trước ngày thi</strong> xem máy của bạn định nghĩa đường hồi quy là <code>y = A + Bx</code> (B là hệ số góc) hay <code>y = Ax + B</code> (A là hệ số góc) — đảo ngược A và B là lỗi mất điểm oan cực phổ biến!</li>
  <li><strong>Nhớ biến trung gian (<code>STO A, B, C</code> &amp; phím <code>Ans</code>):</strong> Đừng ghi ra giấy một số đã làm tròn 2 chữ số như <code>s<sub>p</sub> = 4.47</code> rồi gõ lại ở bước tiếp theo. Hãy lưu <code>s<sub>p</sub></code> vào biến nhớ <code>A</code>, lưu <code>SE</code> vào biến nhớ <code>B</code>, rồi lấy <code>(x̄₁ − x̄₂) / B</code> với độ chính xác đầy đủ. Thói quen này chặn đứng sai số làm tròn dây chuyền làm lệch đáp số 4 chữ số thập phân.</li>
  <li><strong>Gom cụm bằng phím <code>nCr</code>, <code>nPr</code>, <code>x!</code>, <code>e<sup>x</sup></code>, <code>ln</code>:</strong> Khi tính siêu bội như C(17, 2)·C(13, 4)/C(30, 6), hãy nhập gọn một biểu thức dùng <code>nCr</code> thay vì khai triển <code>30!</code> (xấp xỉ 2.65 × 10<sup>32</sup>, dễ tràn số hoặc mất chữ số trên nhiều máy).</li>
</ol>

<p><strong>30 giây tự kiểm máy tính trước khi bấm giờ thi:</strong> (1) Xoá sạch bảng <code>STAT</code> cũ để dữ liệu câu trước không làm hỏng câu sau; (2) chắc chắn màn hình ở chế độ số thập phân bình thường (không kẹt ở <code>FIX 2</code> làm mất chữ số thập phân thứ 3 và 4); (3) thử nhập mẫu bé <code>{2, 4, 6}</code> vào <code>1-VAR</code>: bạn PHẢI thấy <strong><code>x̄ = 4</code></strong> và độ lệch chuẩn mẫu <strong><code>s<sub>x</sub> = 2</code></strong> (còn độ lệch chuẩn tổng thể là <code>σ<sub>x</sub> ≈ 1.6330</code> — nhìn rõ nút nào là nút nào!). Xem lại lý do chia n − 1 ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc nhầm <code>σ<sub>x</sub></code> thay vì <code>s<sub>x</sub></code> (hoặc quên xoá dòng cũ trong bảng STAT).</strong> Hầu hết máy tính khoa học hiện CẢ HAI ký hiệu <code>σ<sub>x</sub></code> (chia n) và <code>s<sub>x</sub></code> (chia n − 1) sát cạnh nhau. Trên mẫu nhỏ n = 4 (<code>{10, 14, 16, 20}</code>), <code>σ<sub>x</sub>² = 13.0000</code> trong khi phương sai mẫu đúng là <code>s<sub>x</sub>² = 17.3333</code> — lệch tới 25%! Và nếu bạn nhập 5 số cho Câu 6 sau khi đã nhập 8 số ở Câu 2 mà quên xoá bảng STAT, các dòng 6–8 vẫn âm thầm nằm lại và phá nát cả x̄ lẫn s<sub>x</sub>.</p></div>

<h3>5. 10 bẫy hay mất điểm nhất trong Progress Test — kèm ví dụ số</h3>
<p>Cả 10 cái bẫy dưới đây đều lặp đi lặp lại dưới dạng <strong>phương án nhiễu có chủ đích</strong> trong đề PT và FE thật. Toàn bộ cặp số "Đúng vs Bẫy" đều được chạy kiểm thật bằng Python ở mục 🐍 ngay sau phần ví dụ:</p>

<table>
  <thead><tr><th>#</th><th>PT &amp; Chương</th><th>Lỗi chí mạng</th><th>Ví dụ số cụ thể</th><th>Đúng vs Bẫy</th><th>Cách chặn trong 5 giây</th></tr></thead>
  <tbody>
    <tr><td><strong>1</strong></td><td>PT1 · Ch 2</td><td>Tráo ngược P(B | A) thành P(A | B) trong Bayes</td><td>P(B) = 0.20, P(A | B) = 0.90, P(A | B&#39;) = 0.10; tìm P(B | A)</td><td><strong>0.6923</strong> vs 0.9000</td><td>"Biết rằng A" (given A) ⇒ A nằm bên <strong>phải</strong> dấu | và P(A) nằm dưới mẫu.</td></tr>
    <tr><td><strong>2</strong></td><td>PT1 · Ch 3</td><td>Nhầm &lt; với ≤ trên biến rời rạc</td><td>X ~ B(10, 0.30); tìm P(X &lt; 3)</td><td><strong>0.3828</strong> vs 0.6496</td><td>Với biến rời rạc, đổi dấu ngặt sang số nguyên trước: X &lt; 3 nghĩa là X ≤ 2.</td></tr>
    <tr><td><strong>3</strong></td><td>PT1 · Ch 3</td><td>Quên quy đổi λ Poisson sang đơn vị thời gian/không gian của câu hỏi</td><td>λ = 8 cuộc/giờ; tìm P(X = 1) trong <strong>15 phút</strong></td><td><strong>0.2707</strong> vs 0.0027</td><td>Khoanh tròn đơn vị của λ và đơn vị câu hỏi; quy đổi λ = 8 × (15/60) = 2 trước.</td></tr>
    <tr><td><strong>4</strong></td><td>PT2 · M-Ch 4</td><td>Thay thẳng trung bình μ vào chỗ của λ trong phân phối mũ (hoặc lộn P(X &gt; x) và P(X ≤ x))</td><td>Phân phối mũ trung bình μ = 4 phút; tìm P(X &gt; 6)</td><td><strong>0.2231</strong> vs 0.7769 (hoặc 0.0000)</td><td>Viết ngay λ = 1/μ = 0.25; "vẫn chạy / lớn hơn" = e<sup>−x/μ</sup> (không có "1 −").</td></tr>
    <tr><td><strong>5</strong></td><td>PT2 · M-Ch 4</td><td>Quên hiệu chỉnh liên tục ±0.5 khi xấp xỉ chuẩn</td><td>X ~ B(100, 0.40); xấp xỉ P(X ≤ 45)</td><td><strong>0.8692</strong> vs 0.8463 (Chính xác 0.8689)</td><td>Vẽ cột số 45: cột trải từ 44.5 tới 45.5 nên ≤ 45 phải lấy tới 45.5.</td></tr>
    <tr><td><strong>6</strong></td><td>PT2 · M-Ch 6–7</td><td>Chia n thay vì n − 1 cho s²; dùng σ thay vì σ/√n cho X̄</td><td>s² của {10, 14, 16, 20}; SE(X̄) khi σ = 12, n = 16</td><td><strong>17.3333</strong> vs 13.0000; <strong>3.0000</strong> vs 12.0000</td><td>Tự hỏi: "mẫu hay tổng thể?" (n − 1) và "một cá thể X hay trung bình X̄?" (÷ √n).</td></tr>
    <tr><td><strong>7</strong></td><td>PT3 · M-Ch 8</td><td>Làm tròn cỡ mẫu n XUỐNG thay vì LÊN (hoặc gõ E = 4 thay vì 0.04)</td><td>KTC 95% cho μ, σ = 10, E = 2.5 → n thô = 61.4656</td><td><strong>62</strong> vs 61</td><td>Cỡ mẫu n là chỗ DUY NHẤT luôn làm tròn <strong>LÊN</strong> (kể cả 61.01 → 62).</td></tr>
    <tr><td><strong>8</strong></td><td>PT3 · M-Ch 8–9</td><td>Dùng α thay vì α/2 cho hai phía, hoặc quên ×2 ở P-value / độ rộng KTC</td><td>Kiểm định 2 phía H₁: μ ≠ μ₀ có z₀ = 2.10; tìm P-value</td><td><strong>0.0357</strong> vs 0.0179</td><td>Hai phía = hai đuôi (P-value nhân 2; KTC dùng z<sub>α/2</sub>); Độ rộng W = 2 × ME.</td></tr>
    <tr><td><strong>9</strong></td><td>PT3 · M-Ch 9–10</td><td>Dùng p̂ thay vì p₀ ở mẫu số kiểm định 1 tỷ lệ (hoặc gộp p̂ trong KTC 2 tỷ lệ)</td><td>Kiểm định H₀: p = 0.20 với <strong>H₁: p ≠ 0.20, α = 0.05 (hai phía)</strong>, n = 100, X = 28 (p̂ = 0.28)</td><td><strong>z₀ = 2.0000</strong> (Bác bỏ, ≥ 1.96) vs 1.7817 (Không bác bỏ vì 1.7817 &lt; 1.96!)</td><td>Kiểm định sống trong thế giới H₀ ⇒ dùng p₀ (1 tỷ lệ) hay p̂ gộp (2 tỷ lệ). KTC dùng p̂<sub>i</sub>!</td></tr>
    <tr><td><strong>10</strong></td><td>PT3 · M-Ch 11</td><td>Tính SS<sub>R</sub> = r·SS<sub>T</sub> thay vì r²·SS<sub>T</sub>, hoặc tra df = n − 1 thay vì n − 2</td><td>SS<sub>T</sub> = 200, r = 0.80; t<sub>0.025,df</sub> khi n = 12</td><td><strong>128.00</strong> vs 160.00; <strong>2.2281</strong> vs 2.2010</td><td>Tỷ lệ giải thích là <strong>R² = r²</strong>; hồi quy đơn ước lượng 2 tham số (β₀, β₁) ⇒ df = n − 2.</td></tr>
  </tbody>
</table>

<h3>✍ Ví dụ tính tay</h3>
<p>Hãy tự tính cả bốn ví dụ trên giấy cùng máy tính trước khi xem khối Python kiểm chứng bên dưới. Bốn ví dụ phủ trọn các dạng cốt lõi của PT1, PT2 và PT3, tăng dần độ khó tới ngang đề PT3/FE thật.</p>

<h4>Ví dụ 1 (Luyện tốc độ PT1 — Định lý Bayes + Poisson đổi đơn vị, Montgomery Ch 2.7 &amp; 3.9)</h4>
<p><strong>Đề bài.</strong> (a) Một tiệm in gần FPTU chuyển 65% đơn in sang Máy A (tỉ lệ kẹt giấy 2%) và 35% sang Máy B (tỉ lệ kẹt giấy 6%). Chọn ngẫu nhiên một đơn thì thấy bị kẹt giấy. Tính xác suất đơn đó được in bằng Máy B. (b) Trên một máy chủ backend demo (số giả định), lỗi HTTP 5xx xuất hiện theo quá trình Poisson với tốc độ trung bình 6 lỗi mỗi giờ. Tính xác suất xảy ra <strong>ít nhất 2</strong> lỗi trong cửa sổ triển khai kéo dài <strong>20 phút</strong>.</p>
<ul>
  <li><strong>Nhận diện dạng &amp; từ khoá tiếng Anh:</strong> (a) "biết kẹt giấy, hỏi xác suất từ Máy B" = xác suất điều kiện ngược P(B | Kẹt) ⇒ <strong>Định lý Bayes</strong> (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-7-bayes-di-sau">bài 2.7</a>). (b) "lỗi mỗi giờ" + "ít nhất 2 trong 20 phút" ⇒ <strong>Poisson</strong> có đổi đơn vị khoảng + quy tắc bù (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-8-poisson">bài 3.8</a>).</li>
  <li><strong>Phần (a) — Thay số từng bước:</strong><br>
  Bước 1 (Xác suất toàn phần bị kẹt): P(Kẹt) = P(A)·P(Kẹt | A) + P(B)·P(Kẹt | B) = 0.65 × 0.02 + 0.35 × 0.06 = 0.0130 + 0.0210 = <strong>0.0340</strong>.<br>
  Bước 2 (Định lý Bayes): P(B | Kẹt) = [P(B)·P(Kẹt | B)] / P(Kẹt) = 0.0210 / 0.0340 = 21 / 34 ≈ <strong>0.6176</strong>.<br>
  <em>Tự kiểm nhanh:</em> P(A | Kẹt) = 0.0130 / 0.0340 ≈ 0.3824, và 0.6176 + 0.3824 = 1.0000 ✓. Dù Máy B chỉ nhận 35% đơn, tỉ lệ kẹt cao gấp ba khiến nó gánh hơn 61% tổng số ca kẹt!</li>
  <li><strong>Phần (b) — Thay số từng bước:</strong><br>
  Bước 1 (Quy đổi λ sang 20 phút): 20 phút = 20 / 60 = 1/3 giờ ⇒ λ<sub>20</sub> = 6 × (1/3) = <strong>2.0</strong> lỗi trong 20 phút.<br>
  Bước 2 (Dùng biến cố bù cho "ít nhất 2"): P(X ≥ 2) = 1 − P(X ≤ 1) = 1 − [P(X = 0) + P(X = 1)].<br>
  Bước 3 (Thay vào PMF Poisson): P(X = 0) = e<sup>−2</sup> · 2<sup>0</sup> / 0! = e<sup>−2</sup> ≈ 0.1353; &nbsp; P(X = 1) = e<sup>−2</sup> · 2<sup>1</sup> / 1! = 2e<sup>−2</sup> ≈ 0.2707.<br>
  Bước 4 (Trừ): P(X ≥ 2) = 1 − (0.1353 + 0.2707) = 1 − 0.4060 = <strong>0.5940</strong>.</li>
  <li><strong>Kết luận:</strong> Biết đơn bị kẹt giấy, xác suất do Máy B là <strong>0.6176</strong>; xác suất có ít nhất 2 lỗi 5xx trong 20 phút là <strong>0.5940</strong> (nếu quên đổi đơn vị λ sẽ ra sai tận 0.9826!).</li>
</ul>
<pre><code class="language-python">import math
from tk import poisson_pmf, poisson_cdf

# Phan (a): PT1 - Dinh ly Bayes (Ch2, Montgomery 2.7)
p_a, p_b = 0.65, 0.35
p_jam_a, p_jam_b = 0.02, 0.06
p_jam = p_a * p_jam_a + p_b * p_jam_b
p_b_given_jam = (p_b * p_jam_b) / p_jam
p_a_given_jam = (p_a * p_jam_a) / p_jam

print("=== Example 1a: Bayes (PT1 - Ch2) ===")
print(f"P(Jam) = {p_jam:.4f}")
print(f"P(B | Jam) = {p_b_given_jam:.4f}")
print(f"Check P(A | Jam) + P(B | Jam) = {p_a_given_jam + p_b_given_jam:.4f}")
print(f"Trap P(B and Jam) only = {p_b * p_jam_b:.4f}")

# Phan (b): PT1 - Poisson doi don vi khoang (Ch3, Montgomery 3.9)
lam_hour = 6.0
lam_20min = lam_hour * (20 / 60)
p_at_least_2 = 1.0 - poisson_cdf(1, lam_20min)
p_trap_wrong_unit = 1.0 - poisson_cdf(1, lam_hour)
p_trap_strict_gt2 = 1.0 - poisson_cdf(2, lam_20min)

print("=== Example 1b: Poisson unit change (PT1 - Ch3) ===")
print(f"lambda (20 min) = {lam_20min:.4f}")
print(f"P(X &lt;= 1) = {poisson_cdf(1, lam_20min):.4f}")
print(f"P(X &gt;= 2) = {p_at_least_2:.4f}")
print(f"Trap forgot unit conversion (lambda = 6): {p_trap_wrong_unit:.4f}")
print(f"Trap P(X &gt; 2) instead of P(X &gt;= 2): {p_trap_strict_gt2:.4f}")</code></pre>
<div class="out">=== Example 1a: Bayes (PT1 - Ch2) ===
P(Jam) = 0.0340
P(B | Jam) = 0.6176
Check P(A | Jam) + P(B | Jam) = 1.0000
Trap P(B and Jam) only = 0.0210
=== Example 1b: Poisson unit change (PT1 - Ch3) ===
lambda (20 min) = 2.0000
P(X &lt;= 1) = 0.4060
P(X &gt;= 2) = 0.5940
Trap forgot unit conversion (lambda = 6): 0.9826
Trap P(X &gt; 2) instead of P(X &gt;= 2): 0.3233</div>

<h4>Ví dụ 2 (Luyện tốc độ PT2 — Xấp xỉ chuẩn có hiệu chỉnh liên tục + Phân phối mẫu X̄, Montgomery Ch 4.6 &amp; 7.2)</h4>
<p><strong>Đề bài.</strong> (a) Một máy kiểm thử mạch PCB tự động đánh dấu 20% bo mạch cần sửa lại (p = 0.20). Trong lô ngẫu nhiên n = 250 bo mạch, hãy dùng xấp xỉ chuẩn có hiệu chỉnh liên tục để tính P(42 &lt; X ≤ 56). (b) Thời gian phản hồi API của một endpoint web (số giả định) có trung bình μ = 180 ms và độ lệch chuẩn σ = 24 ms. Lấy mẫu ngẫu nhiên n = 36 request, tính P(X̄ &gt; 186).</p>
<ul>
  <li><strong>Nhận diện dạng &amp; từ khoá tiếng Anh:</strong> (a) "normal approximation" cho biến nhị thức, vế trái là dấu ngặt "&lt;" còn vế phải là "≤" ⇒ áp dụng hiệu chỉnh liên tục ±0.5 cẩn thận (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-8-xap-xi-chuan-di-sau">bài 4.8</a>). (b) "sample mean X̄" với n = 36 ≥ 30 ⇒ CLT dùng sai số chuẩn SE = σ/√n (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>).</li>
  <li><strong>Phần (a) — Thay số từng bước:</strong><br>
  Bước 1 (Kiểm điều kiện &amp; tham số): np = 250 × 0.20 = 50 &gt; 5; &nbsp; n(1 − p) = 250 × 0.80 = 200 &gt; 5 ✓.<br>
  μ = 50; &nbsp; σ = √(250 × 0.20 × 0.80) = √40 ≈ 6.3246.<br>
  Bước 2 (Hiệu chỉnh liên tục): Vì X là số nguyên, 42 &lt; X ≤ 56 nghĩa là <strong>43 ≤ X ≤ 56</strong>. Nới 0.5 về hai đầu ta được khoảng liên tục <strong>[42.5, 56.5]</strong>.<br>
  Bước 3 (Chuẩn hoá): z₁ = (42.5 − 50) / 6.3246 ≈ −1.1859 (tra bảng 2 chữ số: −1.19); &nbsp; z₂ = (56.5 − 50) / 6.3246 ≈ +1.0277 (tra bảng: +1.03).<br>
  Bước 4 (Trừ hai giá trị Φ): Tính bằng Python với z chính xác: Φ(1.0277) − Φ(−1.1859) ≈ 0.8480 − 0.1178 = <strong>0.7301</strong>. <em>Lưu ý lệch làm tròn khi tra bảng:</em> nếu làm tròn z 2 chữ số theo bảng Montgomery thì Φ(1.03) − Φ(−1.19) = 0.8485 − 0.1170 = <strong>0.7315</strong> (lệch 0.0014 do làm tròn trung gian). Trong đề trắc nghiệm, chọn phương án gần nhất với kết quả dùng z làm tròn 2 chữ số khi đề dùng bảng (hoặc đúng theo giá trị Φ đề in sẵn). Việc 0.7315 trùng với giá trị nhị thức chính xác ở 4 chữ số thập phân chỉ là trùng hợp ngẫu nhiên.</li>
  <li><strong>Phần (b) — Thay số từng bước:</strong><br>
  Bước 1 (Sai số chuẩn của X̄): SE(X̄) = σ / √n = 24 / √36 = 24 / 6 = <strong>4.0000 ms</strong>.<br>
  Bước 2 (Chuẩn hoá): z = (186 − 180) / 4 = <strong>1.5000</strong>.<br>
  Bước 3 (Đuôi phải): P(X̄ &gt; 186) = 1 − Φ(1.50) = 1 − 0.9332 = <strong>0.0668</strong>.<br>
  <em>So với bẫy:</em> quên chia √36 (dùng σ = 24) sẽ ra z = 0.25 và P = 0.4013 — lớn gấp sáu lần đáp số đúng!</li>
  <li><strong>Kết luận:</strong> Xác suất lô 250 bo mạch có từ 43 đến 56 bo cần sửa lại xấp xỉ <strong>0.7301</strong> (0.7315 nếu làm tròn z theo bảng 2 chữ số; số chính xác theo nhị thức là 0.7315); xác suất thời gian phản hồi trung bình của 36 request vượt 186 ms là <strong>0.0668</strong>.</li>
</ul>
<pre><code class="language-python">import math
from tk import z_cdf, binom_pmf

# Phan (a): PT2 - Xap xi chuan cho nhi thuc co hieu chinh lien tuc (M-Ch4.6)
n, p = 250, 0.20
mu = n * p
sigma = math.sqrt(n * p * (1 - p))
# 42 &lt; X &lt;= 56 la 43 &lt;= X &lt;= 56 -&gt; khoang lien tuc [42.5, 56.5]
z1 = (42.5 - mu) / sigma
z2 = (56.5 - mu) / sigma
p_approx_exact_z = z_cdf(z2) - z_cdf(z1)
p_approx_table_z = z_cdf(round(z2, 2)) - z_cdf(round(z1, 2))
p_exact_binom = sum(binom_pmf(k, n, p) for k in range(43, 57))
# Bay: quen hieu chinh lien tuc (giu nguyen 42 va 56)
p_trap_no_cc = z_cdf((56 - mu) / sigma) - z_cdf((42 - mu) / sigma)

print("=== Example 2a: Normal approx with CC (PT2 - M-Ch4) ===")
print(f"mu = {mu:.4f}, sigma = {sigma:.4f}")
print(f"z1 = {z1:.4f} (table {round(z1, 2):.2f}), z2 = {z2:.4f} (table {round(z2, 2):.2f})")
print(f"Normal approx (exact z) = {p_approx_exact_z:.4f}")
print(f"Normal approx (2-dec z) = {p_approx_table_z:.4f}")
print(f"Exact Binomial sum      = {p_exact_binom:.4f}")
print(f"Trap no continuity corr = {p_trap_no_cc:.4f}")

# Phan (b): PT2 - Phan phoi mau cua X-ngang (M-Ch7.2)
mu_api, sigma_api, n_req = 180.0, 24.0, 36
se = sigma_api / math.sqrt(n_req)
z_bar = (186.0 - mu_api) / se
p_xbar_gt_186 = 1.0 - z_cdf(z_bar)
# Bay: dung sigma thay vi sigma/sqrt(n)
z_trap_single = (186.0 - mu_api) / sigma_api
p_trap_single = 1.0 - z_cdf(z_trap_single)

print("=== Example 2b: Sampling distribution of X-bar (PT2 - M-Ch7) ===")
print(f"SE(X-bar) = {se:.4f}, z = {z_bar:.4f}")
print(f"P(X-bar &gt; 186) = {p_xbar_gt_186:.4f}")
print(f"Trap forgot /sqrt(n): z = {z_trap_single:.4f}, P(X &gt; 186) = {p_trap_single:.4f}")</code></pre>
<div class="out">=== Example 2a: Normal approx with CC (PT2 - M-Ch4) ===
mu = 50.0000, sigma = 6.3246
z1 = -1.1859 (table -1.19), z2 = 1.0277 (table 1.03)
Normal approx (exact z) = 0.7301
Normal approx (2-dec z) = 0.7315
Exact Binomial sum      = 0.7315
Trap no continuity corr = 0.7257
=== Example 2b: Sampling distribution of X-bar (PT2 - M-Ch7) ===
SE(X-bar) = 4.0000, z = 1.5000
P(X-bar &gt; 186) = 0.0668
Trap forgot /sqrt(n): z = 0.2500, P(X &gt; 186) = 0.4013</div>

<h4>Ví dụ 3 (Luyện tốc độ PT3 — Cỡ mẫu cho tỷ lệ + Kiểm định t gộp hai mẫu &amp; độ rộng KTC, Montgomery Ch 8.4 &amp; 10.2)</h4>
<p><strong>Đề bài.</strong> (a) Cần khảo sát tối thiểu bao nhiêu sinh viên để đạt độ tin cậy 95% rằng tỷ lệ mẫu người dùng chế độ tối (dark mode) không lệch quá 3% so với tỷ lệ thật (chưa có ước lượng trước về p; cho z<sub>0.025</sub> = 1.96)? (b) Đo độ trễ truy vấn (ms, số giả định) của hai cấu hình chỉ mục PostgreSQL trên hai mẫu chuẩn độc lập, giả sử hai phương sai bằng nhau: Cấu hình 1 có n₁ = 15, x̄₁ = 42.6, s₁ = 4.2; Cấu hình 2 có n₂ = 12, x̄₂ = 46.8, s₂ = 4.8. Ở mức α = 0.05 (t<sub>0.025,25</sub> = 2.060), tính độ lệch chuẩn gộp s<sub>p</sub>, thống kê kiểm định t₀ cho H₀: μ₁ = μ₂ đối với H₁: μ₁ ≠ μ₂, kết luận kiểm định, và <strong>độ rộng</strong> của khoảng tin cậy 95% hai phía cho μ₁ − μ₂.</p>
<ul>
  <li><strong>Nhận diện dạng &amp; từ khoá tiếng Anh:</strong> (a) "how large a sample", "proportion", "not differ by more than 3%" ⇒ E = 0.03, trường hợp xấu nhất p = 0.5, làm tròn LÊN. (b) "two independent samples", "equal variances assumed", "width of 95% CI" ⇒ t gộp với df = n₁ + n₂ − 2 = 25 và độ rộng W = 2·t<sub>0.025,25</sub>·SE (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5</a>).</li>
  <li><strong>Phần (a) — Thay số từng bước:</strong><br>
  Bước 1 (Đổi phần trăm sang thập phân): E = 3% = 0.03; &nbsp; p(1 − p) xấu nhất = 0.5 × 0.5 = 0.25.<br>
  Bước 2 (Thay số): n ≥ (1.96 / 0.03)² × 0.25 = 4268.4444 × 0.25 = 1067.1111.<br>
  Bước 3 (Làm tròn LÊN): n = <strong>1068</strong> (tuyệt đối không ghi 1067!).</li>
  <li><strong>Phần (b) — Thay số từng bước:</strong><br>
  Bước 1 (Bậc tự do &amp; phương sai gộp): df = 15 + 12 − 2 = 25.<br>
  s<sub>p</sub>² = [14 × 4.2² + 11 × 4.8²] / 25 = [14 × 17.64 + 11 × 23.04] / 25 = (246.96 + 253.44) / 25 = 500.40 / 25 = 20.0160.<br>
  s<sub>p</sub> = √20.0160 ≈ <strong>4.4739</strong> (tự kiểm: nằm gọn giữa 4.2 và 4.8 ✓!).<br>
  Bước 2 (Sai số chuẩn &amp; t₀): SE = 4.4739 × √(1/15 + 1/12) = 4.4739 × √0.15 ≈ <strong>1.7327</strong>.<br>
  t₀ = (42.6 − 46.8) / 1.7327 = −4.2 / 1.7327 ≈ <strong>−2.4239</strong>.<br>
  Bước 3 (Quyết định ở α = 0.05): |−2.4239| = 2.4239 &gt; t<sub>0.025,25</sub> = 2.060 (P-value chính xác = 0.0229 &lt; 0.05) ⇒ <strong>Bác bỏ H₀</strong>.<br>
  Bước 4 (Độ rộng KTC 95%): W = 2 × 2.060 × 1.7327 ≈ <strong>7.1389 ms</strong> (nếu dùng t chính xác trong Python 2.0595 thì ra <strong>7.1373 ms</strong> — lệch 0.0016 do làm tròn bảng 3 chữ số; khi thi dùng đúng con số t đề in sẵn!).</li>
  <li><strong>Kết luận:</strong> Cần tối thiểu <strong>1068</strong> sinh viên; ở mức α = 0.05 có đủ bằng chứng cho thấy độ trễ trung bình của hai cấu hình khác nhau (t₀ = <strong>−2.4239</strong>), và độ rộng KTC 95% là <strong>7.1389 ms</strong> (7.1373 ms chính xác).</li>
</ul>
<pre><code class="language-python">import math
from tk import z_ppf, t_cdf, t_ppf

# Phan (a): PT3 - Co mau cho KTC 95% ty le (M-Ch8.4)
E = 0.03
z_tbl = 1.96
z_exact = z_ppf(0.975)
n_raw_tbl = (z_tbl / E) ** 2 * 0.25
n_raw_exact = (z_exact / E) ** 2 * 0.25
n_needed = math.ceil(n_raw_tbl)
n_trap_1sided = math.ceil((1.645 / E) ** 2 * 0.25)

print("=== Example 3a: Sample size for proportion CI (PT3 - M-Ch8) ===")
print(f"Raw n (z=1.96) = {n_raw_tbl:.4f} -&gt; round UP: n = {n_needed}")
print(f"Raw n (exact z) = {n_raw_exact:.4f} -&gt; round UP: n = {math.ceil(n_raw_exact)}")
print(f"Trap round down: n = {math.floor(n_raw_tbl)}")
print(f"Trap one-sided z=1.645: n = {n_trap_1sided}")

# Phan (b): PT3 - Kiem dinh t gop hai mau &amp; do rong KTC 95% (M-Ch10.2)
n1, x1, s1 = 15, 42.6, 4.2
n2, x2, s2 = 12, 46.8, 4.8
df = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
sp = math.sqrt(sp2)
se = sp * math.sqrt(1 / n1 + 1 / n2)
t0 = (x1 - x2) / se
t_crit_exact = t_ppf(0.975, df)
t_crit_tbl = 2.060
pval_2sided = 2 * (1 - t_cdf(abs(t0), df))
width_exact = 2 * t_crit_exact * se
width_tbl = 2 * t_crit_tbl * se
me_only = t_crit_tbl * se

print("=== Example 3b: Pooled two-sample t-test &amp; CI width (PT3 - M-Ch10) ===")
print(f"df = {df}, sp_sq = {sp2:.4f}, sp = {sp:.4f}")
print(f"SE = {se:.4f}, t0 = {t0:.4f}")
print(f"t(0.025, 25) = {t_crit_exact:.4f} (table {t_crit_tbl:.3f}), P-value = {pval_2sided:.4f}")
print(f"95% CI width (exact t) = {width_exact:.4f}, (table t=2.060) = {width_tbl:.4f}")
print(f"Trap half-width (forgot x2) = {me_only:.4f}")</code></pre>
<div class="out">=== Example 3a: Sample size for proportion CI (PT3 - M-Ch8) ===
Raw n (z=1.96) = 1067.1111 -&gt; round UP: n = 1068
Raw n (exact z) = 1067.0719 -&gt; round UP: n = 1068
Trap round down: n = 1067
Trap one-sided z=1.645: n = 752
=== Example 3b: Pooled two-sample t-test &amp; CI width (PT3 - M-Ch10) ===
df = 25, sp_sq = 20.0160, sp = 4.4739
SE = 1.7327, t0 = -2.4239
t(0.025, 25) = 2.0595 (table 2.060), P-value = 0.0229
95% CI width (exact t) = 7.1373, (table t=2.060) = 7.1389
Trap half-width (forgot x2) = 3.5695</div>

<h4>Ví dụ 4 (Ngang đề PT3 / FE — Hồi quy tuyến tính đơn &amp; tương quan từ các tổng cho sẵn, Montgomery Ch 11.2–11.4, 11.8)</h4>
<p><strong>Đề bài.</strong> Một kỹ sư hiệu năng đo n = 10 trang web (số giả định), ghi nhận số widget đang chạy x = (1, 2, 3, 4, 5, 6, 7, 8, 9, 10) và thời gian tải trang y tính theo phần mười giây = (14, 15, 20, 19, 25, 24, 31, 29, 36, 37). Từ dữ liệu này (hoặc bộ tổng đề cho sẵn: Σx = 55, Σy = 250, Σx² = 385, Σy² = 6850, Σxy = 1592), hãy tìm: (a) đường hồi quy bình phương tối thiểu ŷ = β̂₀ + β̂₁x và dự báo tại x = 7, (b) r, R² và SS<sub>E</sub>, và (c) thống kê kiểm định t₀ cùng giá trị tới hạn ở α = 0.05 cho kiểm định H₀: β₁ = 0 đối với H₁: β₁ ≠ 0.</p>
<ul>
  <li><strong>Nhận diện dạng:</strong> Đề cho các tổng Σx, Σy, Σx², Σy², Σxy ⇒ tính ngay bộ ba S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub>, lưu vào bộ nhớ máy tính, rồi mọi câu hỏi còn lại rơi ra trong 5 dòng gọn gàng (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">bài 10.5</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">bài 10.6</a>).</li>
  <li><strong>Bước 1 — Trung bình và các tổng bình phương hiệu chỉnh:</strong><br>
  x̄ = 55 / 10 = 5.5000; &nbsp; ȳ = 250 / 10 = 25.0000.<br>
  S<sub>xx</sub> = 385 − 55² / 10 = 385 − 302.5 = <strong>82.5000</strong>.<br>
  S<sub>yy</sub> = 6850 − 250² / 10 = 6850 − 6250 = <strong>600.0000</strong>.<br>
  S<sub>xy</sub> = 1592 − (55 × 250) / 10 = 1592 − 1375 = <strong>217.0000</strong>.</li>
  <li><strong>Bước 2 — Đường hồi quy &amp; dự báo tại x = 7 (Phần a):</strong><br>
  β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = 217 / 82.5 ≈ <strong>2.6303</strong>.<br>
  β̂₀ = ȳ − β̂₁x̄ = 25 − 2.630303 × 5.5 ≈ <strong>10.5333</strong>.<br>
  Đường hồi quy ước lượng: <strong>ŷ = 10.5333 + 2.6303x</strong>.<br>
  Tại x = 7 (nằm trong miền quan sát 1–10 nên nội suy hợp lệ): ŷ(7) = 10.5333 + 2.630303 × 7 ≈ <strong>28.9455</strong> (phần mười giây).</li>
  <li><strong>Bước 3 — Hệ số tương quan r, R², SS<sub>R</sub> và SS<sub>E</sub> (Phần b):</strong><br>
  r = 217 / √(82.5 × 600) = 217 / √49500 ≈ <strong>0.9753</strong>.<br>
  R² = r² ≈ <strong>0.9513</strong> (95.13% biến thiên thời gian tải trang được giải thích bởi số widget).<br>
  SS<sub>R</sub> = β̂₁·S<sub>xy</sub> = (217 / 82.5) × 217 ≈ 570.7758; &nbsp; SS<sub>E</sub> = S<sub>yy</sub> − SS<sub>R</sub> = 600 − 570.7758 ≈ <strong>29.2242</strong>.</li>
  <li><strong>Bước 4 — Kiểm định H₀: β₁ = 0 ở α = 0.05 (Phần c):</strong><br>
  Bậc tự do: <strong>df = n − 2 = 10 − 2 = 8</strong> (KHÔNG phải n − 1 = 9!).<br>
  σ̂² = SS<sub>E</sub> / (n − 2) = 29.2242 / 8 ≈ 3.6530; &nbsp; se(β̂₁) = √(3.6530 / 82.5) ≈ 0.2104.<br>
  t₀ = 2.6303 / 0.2104 ≈ <strong>12.4999</strong>. (Kiểm chéo bằng công thức tương quan: r√(n − 2)/√(1 − r²) = 0.9753 × √8 / √0.0487 = <strong>12.4999</strong> ✓!)<br>
  Giá trị tới hạn: t<sub>0.025,8</sub> ≈ <strong>2.3060</strong>. Vì |12.4999| &gt; 2.3060 (P ≈ 0.000002 &lt; 0.05) ⇒ <strong>Bác bỏ H₀</strong>.</li>
  <li><strong>Kết luận:</strong> Có bằng chứng thống kê cực mạnh về mối quan hệ tuyến tính dương giữa số widget và thời gian tải trang (β̂₁ = <strong>2.6303</strong>, r = <strong>0.9753</strong>, t₀ = <strong>12.4999</strong> với df = 8).</li>
</ul>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Vi du 4: PT3 - Hoi quy tuyen tinh don &amp; tuong quan (M-Ch11)
xs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
ys = [14, 15, 20, 19, 25, 24, 31, 29, 36, 37]
n = len(xs)
sum_x = sum(xs)
sum_y = sum(ys)
sum_x2 = sum(x * x for x in xs)
sum_y2 = sum(y * y for y in ys)
sum_xy = sum(x * y for x, y in zip(xs, ys))
xbar = sum_x / n
ybar = sum_y / n

sxx = sum_x2 - (sum_x**2) / n
syy = sum_y2 - (sum_y**2) / n
sxy = sum_xy - (sum_x * sum_y) / n

b1 = sxy / sxx
b0 = ybar - b1 * xbar
yhat_7 = b0 + b1 * 7

r = sxy / math.sqrt(sxx * syy)
r2 = r**2
ssr = b1 * sxy
sse = syy - ssr
df = n - 2
sigma2_hat = sse / df
se_b1 = math.sqrt(sigma2_hat / sxx)
t0_slope = b1 / se_b1
t0_corr = r * math.sqrt(n - 2) / math.sqrt(1 - r2)
t_crit = t_ppf(0.975, df)
t_crit_trap_df9 = t_ppf(0.975, n - 1)
pval = 2 * (1 - t_cdf(abs(t0_slope), df))

print("=== Example 4: Regression &amp; Correlation (PT3 - M-Ch11) ===")
print(f"n = {n}, sum_x = {sum_x}, sum_y = {sum_y}, sum_x2 = {sum_x2}, sum_y2 = {sum_y2}, sum_xy = {sum_xy}")
print(f"xbar = {xbar:.4f}, ybar = {ybar:.4f}")
print(f"Sxx = {sxx:.4f}, Syy = {syy:.4f}, Sxy = {sxy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}, y_hat(7) = {yhat_7:.4f}")
print(f"r = {r:.4f}, R_sq = {r2:.4f}, SSR = {ssr:.4f}, SSE = {sse:.4f}")
print(f"sigma_hat_sq = {sigma2_hat:.4f}, se(b1) = {se_b1:.4f}")
print(f"t0 (slope) = {t0_slope:.4f}, t0 (corr) = {t0_corr:.4f}")
print(f"df = {df}, t(0.025, 8) = {t_crit:.4f}, P-value = {pval:.6f}")
print(f"Trap wrong df = n-1 = 9 -&gt; t(0.025, 9) = {t_crit_trap_df9:.4f}")</code></pre>
<div class="out">=== Example 4: Regression &amp; Correlation (PT3 - M-Ch11) ===
n = 10, sum_x = 55, sum_y = 250, sum_x2 = 385, sum_y2 = 6850, sum_xy = 1592
xbar = 5.5000, ybar = 25.0000
Sxx = 82.5000, Syy = 600.0000, Sxy = 217.0000
b1 = 2.6303, b0 = 10.5333, y_hat(7) = 28.9455
r = 0.9753, R_sq = 0.9513, SSR = 570.7758, SSE = 29.2242
sigma_hat_sq = 3.6530, se(b1) = 0.2104
t0 (slope) = 12.4999, t0 (corr) = 12.4999
df = 8, t(0.025, 8) = 2.3060, P-value = 0.000002
Trap wrong df = n-1 = 9 -&gt; t(0.025, 9) = 2.2622</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình tổng hợp dưới đây làm hai việc cùng lúc: (1) kiểm lại toàn bộ cặp số <strong>Đúng vs Bẫy</strong> của <strong>10 bẫy PT chí mạng</strong> ở mục 5 (hãy nhìn Bẫy 09: trong kiểm định hai phía H₁: p ≠ 0.20 ở mức α = 0.05, chỉ cần thay p̂ vào chỗ p₀ là z₀ tụt từ 2.0000 xuống 1.7817 &lt; 1.96 và lật ngược phán quyết Bác bỏ thành Không bác bỏ!), và (2) chạy <strong>mô phỏng Monte Carlo 5.000 bài thi PT 30 phút</strong> nhằm minh hoạ với các giả định tự đặt: 5 câu dễ (0.5–1.0 phút, xác suất đúng 92%), 7 câu vừa (1.5–2.5 phút, đúng 82%) và 3 câu nặng (4.5–7.5 phút, đúng 72%) — tổng thời gian thô trung bình 35.75 phút &gt; 30 phút, cộng 1.5 phút lướt đề và xác suất đoán mò 25% khi hết giờ — để so sánh <em>Làm tuần tự Q1 → Q15</em> với <em>Chiến lược 3 lượt (khái niệm trước → tính chuẩn → câu nặng)</em>.</p>
<p><strong>Tự chạy trên máy của bạn:</strong> đặt tệp hỗ trợ <code>tk.py</code> cùng thư mục với tệp mã lưu tên <code>pt_coach.py</code>, mở terminal rồi chạy <code>python3 pt_coach.py</code> (Mac/Linux) hoặc <code>py pt_coach.py</code> (Windows).</p>
<pre><code class="language-python">import math
import random
from statistics import variance, pvariance
from tk import binom_cdf, poisson_pmf, z_cdf, t_ppf

print("=== PART 1: 10 DEADLIEST PT TRAPS (CORRECT vs TRAP) ===")
# Bay 1 (PT1 Ch2): P(B|A) vs P(A|B)
p_b, p_a_b, p_a_nb = 0.20, 0.90, 0.10
t1_ok = (p_b * p_a_b) / (p_b * p_a_b + (1 - p_b) * p_a_nb)
t1_bad = p_a_b
print(f"Trap 01 (Bayes P(B|A) vs P(A|B))        : OK = {t1_ok:.4f} | Trap = {t1_bad:.4f}")

# Bay 2 (PT1 Ch3): P(X &lt; 3) vs P(X &lt;= 3) cho B(10, 0.30)
t2_ok = binom_cdf(2, 10, 0.30)
t2_bad = binom_cdf(3, 10, 0.30)
print(f"Trap 02 (Discrete P(X&lt;3) vs P(X&lt;=3))    : OK = {t2_ok:.4f} | Trap = {t2_bad:.4f}")

# Bay 3 (PT1 Ch3): Doi don vi Poisson (8/gio -&gt; 2 moi 15 phut), P(X=1)
t3_ok = poisson_pmf(1, 2.0)
t3_bad = poisson_pmf(1, 8.0)
print(f"Trap 03 (Poisson lambda unit 15m vs 1h) : OK = {t3_ok:.4f} | Trap = {t3_bad:.4f}")

# Bay 4 (PT2 M-Ch4): Phan phoi mu mu=4 -&gt; lambda=0.25, P(X &gt; 6)
t4_ok = math.exp(-6.0 / 4.0)
t4_bad_flip = 1.0 - math.exp(-6.0 / 4.0)
t4_bad_lam = math.exp(-4.0 * 6.0)
print(f"Trap 04 (Exp P(X&gt;6), mu=4)              : OK = {t4_ok:.4f} | Trap(1-e) = {t4_bad_flip:.4f} | Trap(lam=4) = {t4_bad_lam:.4f}")

# Bay 5 (PT2 M-Ch4): Xap xi chuan B(100, 0.40), P(X &lt;= 45)
mu5, sd5 = 40.0, math.sqrt(100 * 0.40 * 0.60)
t5_ok = z_cdf((45.5 - mu5) / sd5)
t5_bad = z_cdf((45.0 - mu5) / sd5)
t5_exact = binom_cdf(45, 100, 0.40)
print(f"Trap 05 (Normal approx CC vs no-CC)     : OK = {t5_ok:.4f} | Trap = {t5_bad:.4f} | Exact = {t5_exact:.4f}")

# Bay 6 (PT2 M-Ch6 &amp; 7): s_sq (n-1 vs n) va SE (sigma/sqrt(n) vs sigma)
sample6 = [10, 14, 16, 20]
t6a_ok, t6a_bad = variance(sample6), pvariance(sample6)
t6b_ok, t6b_bad = 12.0 / math.sqrt(16), 12.0
print(f"Trap 06a (Sample var n-1 vs n)          : OK = {t6a_ok:.4f} | Trap = {t6a_bad:.4f}")
print(f"Trap 06b (SE sigma/sqrt(n) vs sigma)    : OK = {t6b_ok:.4f} | Trap = {t6b_bad:.4f}")

# Bay 7 (PT3 M-Ch8): Co mau n luon lam tron LEN (sigma=10, E=2.5, 95%)
n7_raw = (1.96 * 10.0 / 2.5) ** 2
print(f"Trap 07 (Sample size round UP vs DOWN)  : OK = {math.ceil(n7_raw)}      | Trap = {math.floor(n7_raw)} (raw {n7_raw:.4f})")

# Bay 8 (PT3 M-Ch9): P-value hai phia khi z0 = 2.10
t8_ok = 2.0 * (1.0 - z_cdf(2.10))
t8_bad = 1.0 - z_cdf(2.10)
print(f"Trap 08 (Two-sided P-val vs one-sided)  : OK = {t8_ok:.4f} | Trap = {t8_bad:.4f}")

# Bay 9 (PT3 M-Ch9): Kiem dinh 1 ty le hai phia H0: p=0.20 vs H1: p!=0.20, alpha=0.05 (z=1.96), n=100, X=28
p0_9, phat_9, n9 = 0.20, 0.28, 100
t9_ok = (phat_9 - p0_9) / math.sqrt(p0_9 * (1 - p0_9) / n9)
t9_bad = (phat_9 - p0_9) / math.sqrt(phat_9 * (1 - phat_9) / n9)
print(f"Trap 09 (1-prop 2-sided a=0.05, p0/phat): OK = {t9_ok:.4f} | Trap = {t9_bad:.4f} (&lt; 1.96: Fail to reject!)")

# Bay 10 (PT3 M-Ch11): Hoi quy SSR = r_sq*SST va df = n-2 (khong phai n-1)
t10a_ok, t10a_bad = (0.80 ** 2) * 200.0, 0.80 * 200.0
t10b_ok, t10b_bad = t_ppf(0.975, 10), t_ppf(0.975, 11)
print(f"Trap 10a (Regression SSR = r_sq*SST)    : OK = {t10a_ok:.4f} | Trap = {t10a_bad:.4f}")
print(f"Trap 10b (Regression df=n-2 vs n-1,n=12): OK = {t10b_ok:.4f} | Trap = {t10b_bad:.4f}")

print("")
print("=== PART 2: MONTE CARLO - 30-MIN PT PACING (5,000 SIMULATIONS) ===")
# Kich ban gia dinh: 5 de (0.5-1.0p, 92%), 7 vua (1.5-2.5p, 82%), 3 nang (4.5-7.5p, 72%)
# Gia dinh tu dat cho tong thoi gian trung binh = 35.75 phut &gt; 30 phut (minh hoa ap luc gio)
random.seed(291)
N_SIM = 5000
LIMIT = 30.0
GUESS_P = 0.25

def make_exam():
    qs = [("easy", 0.5, 1.0, 0.92)] * 5 + [("med", 1.5, 2.5, 0.82)] * 7 + [("heavy", 4.5, 7.5, 0.72)] * 3
    random.shuffle(qs)
    return [(kind, random.uniform(lo, hi), p_ok) for kind, lo, hi, p_ok in qs]

def run_sequential(exam):
    t_left = LIMIT
    score = 0
    rushed = 0
    for kind, need, p_ok in exam:
        if t_left &gt;= need:
            t_left -= need
            score += 1 if random.random() &lt; p_ok else 0
        else:
            rushed += 1
            score += 1 if random.random() &lt; GUESS_P else 0
    return score, rushed

def run_three_pass(exam):
    # Mat 1.5 phut quet de &amp; danh dau, roi lam de -&gt; trung binh -&gt; nang
    t_left = LIMIT - 1.5
    score = 0
    rushed = 0
    order = {"easy": 0, "med": 1, "heavy": 2}
    ordered = sorted(exam, key=lambda q: order[q[0]])
    for kind, need, p_ok in ordered:
        if t_left &gt;= need:
            t_left -= need
            score += 1 if random.random() &lt; p_ok else 0
        else:
            rushed += 1
            score += 1 if random.random() &lt; GUESS_P else 0
    return score, rushed

seq_scores, seq_rushed = [], []
tri_scores, tri_rushed = [], []
for _ in range(N_SIM):
    ex = make_exam()
    s1, r1 = run_sequential(ex)
    s2, r2 = run_three_pass(ex)
    seq_scores.append(s1); seq_rushed.append(r1)
    tri_scores.append(s2); tri_rushed.append(r2)

def summarize(name, scores, rushed):
    avg = sum(scores) / len(scores)
    pct_12 = 100.0 * sum(1 for s in scores if s &gt;= 12) / len(scores)
    pct_rush3 = 100.0 * sum(1 for r in rushed if r &gt;= 3) / len(rushed)
    print(f"{name:18s} | mean = {avg:.2f}/15 ({avg/15*10:.2f}/10) | &gt;=12/15: {pct_12:5.1f}% | &gt;=3 unfinished: {pct_rush3:5.1f}%")

summarize("Sequential Q1-&gt;Q15", seq_scores, seq_rushed)
summarize("3-Pass Triage", tri_scores, tri_rushed)

print("")
print("Score distribution (ASCII chart, each # = 1% of exams):")
print("Score | Sequential                 | 3-Pass Triage")
for sc in range(6, 16):
    p_seq = 100.0 * sum(1 for s in seq_scores if s == sc) / N_SIM
    p_tri = 100.0 * sum(1 for s in tri_scores if s == sc) / N_SIM
    bar_seq = "#" * int(round(p_seq))
    bar_tri = "#" * int(round(p_tri))
    print(f"  {sc:2d}  | {bar_seq:&lt;26s} | {bar_tri}")</code></pre>
<div class="out">=== PART 1: 10 DEADLIEST PT TRAPS (CORRECT vs TRAP) ===
Trap 01 (Bayes P(B|A) vs P(A|B))        : OK = 0.6923 | Trap = 0.9000
Trap 02 (Discrete P(X&lt;3) vs P(X&lt;=3))    : OK = 0.3828 | Trap = 0.6496
Trap 03 (Poisson lambda unit 15m vs 1h) : OK = 0.2707 | Trap = 0.0027
Trap 04 (Exp P(X&gt;6), mu=4)              : OK = 0.2231 | Trap(1-e) = 0.7769 | Trap(lam=4) = 0.0000
Trap 05 (Normal approx CC vs no-CC)     : OK = 0.8692 | Trap = 0.8463 | Exact = 0.8689
Trap 06a (Sample var n-1 vs n)          : OK = 17.3333 | Trap = 13.0000
Trap 06b (SE sigma/sqrt(n) vs sigma)    : OK = 3.0000 | Trap = 12.0000
Trap 07 (Sample size round UP vs DOWN)  : OK = 62      | Trap = 61 (raw 61.4656)
Trap 08 (Two-sided P-val vs one-sided)  : OK = 0.0357 | Trap = 0.0179
Trap 09 (1-prop 2-sided a=0.05, p0/phat): OK = 2.0000 | Trap = 1.7817 (&lt; 1.96: Fail to reject!)
Trap 10a (Regression SSR = r_sq*SST)    : OK = 128.0000 | Trap = 160.0000
Trap 10b (Regression df=n-2 vs n-1,n=12): OK = 2.2281 | Trap = 2.2010

=== PART 2: MONTE CARLO - 30-MIN PT PACING (5,000 SIMULATIONS) ===
Sequential Q1-&gt;Q15 | mean = 11.25/15 (7.50/10) | &gt;=12/15:  46.6% | &gt;=3 unfinished:  33.2%
3-Pass Triage      | mean = 11.70/15 (7.80/10) | &gt;=12/15:  58.0% | &gt;=3 unfinished:   0.0%

Score distribution (ASCII chart, each # = 1% of exams):
Score | Sequential                 | 3-Pass Triage
   6  |                            | 
   7  | #                          | 
   8  | ####                       | #
   9  | #########                  | #####
  10  | ################           | #############
  11  | #######################    | ######################
  12  | #######################    | ############################
  13  | ################           | #####################
  14  | ######                     | ########
  15  | #                          | #</div>
<p>Đọc kỹ kết quả mô phỏng đó — và lưu ý đây chỉ là <strong>minh hoạ với các giả định tự đặt</strong> nêu trên (5 câu dễ, 7 câu vừa, 3 câu nặng; thời gian và xác suất đúng tự chọn khiến tổng thời gian trung bình 35.75 phút &gt; 30 phút), không phải chứng minh cho mọi đề thi. Dưới giả định đó, ngay cả sau khi trừ 1.5 phút lướt đề, mức tăng điểm kỳ vọng khá nhỏ — từ <strong>11.25 lên 11.70 trên 15 câu (+0.45 câu, tức +0.30/10 điểm)</strong> — còn tỉ lệ đạt ≥ 12/15 nhích từ 46.6% lên 58.0%. <strong>Lợi ích chính</strong> của Chiến lược 3 lượt là tránh bỏ trống hoặc khoanh vội các câu dễ ở cuối đề (trong kịch bản giả định này, tỉ lệ "còn ≥ 3 câu chưa kịp làm" giảm từ <strong>33.2% xuống 0.0%</strong> vì phần thiếu giờ chỉ rơi vào câu nặng cuối cùng chứ không cướp mất điểm câu dễ).</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đề Progress Test thật (và các cụm tương ứng trong Final Exam) được thiết kế sao cho mỗi lỗi nhầm khái niệm đều ứng đúng với một phương án nhiễu — và nhiều câu cố tình in sẵn nhiều giá trị tra bảng z hoặc t (cả một phía lẫn hai phía, hoặc cả df = n − 1 lẫn df = n − 2) để kiểm tra xem bạn có chọn đúng con số không. Hãy tự giải 6 câu trắc nghiệm chuẩn kiểu đề PT dưới đây (mỗi PT 2 câu), rồi đối chiếu khối Python kiểm:</p>

<ol>
  <li><strong>[PT1 · Ch 3 Siêu bội]</strong> Một khay QA có 20 thanh RAM, trong đó 6 thanh bị lỗi. Chọn ngẫu nhiên 4 thanh <em>không hoàn lại</em> (without replacement). Xác suất có <strong>đúng 2</strong> thanh bị lỗi là bao nhiêu?<br>
  A. 0.2646 &nbsp;|&nbsp; B. <strong>0.2817</strong> &nbsp;|&nbsp; C. 0.4508 &nbsp;|&nbsp; D. 0.3426<br>
  <em>Lời giải:</em> <strong>B (0.2817).</strong> Không hoàn lại ⇒ Siêu bội (N = 20, K = 6, n = 4): P(X = 2) = C(6, 2)·C(14, 2) / C(20, 4) = (15 × 91) / 4845 = 1365 / 4845 ≈ <strong>0.2817</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (0.2646) bấm nhầm sang Nhị thức có hoàn lại (p = 0.30); C (0.4508) là P(X = 1); D (0.3426) là P(X ≥ 2).</li>

  <li><strong>[PT1 · Ch 3 Hình học]</strong> Mỗi hồ sơ xin thực tập gửi đi độc lập đều có xác suất p = 0.25 được gọi phỏng vấn. Tính xác suất hồ sơ <strong>thứ 4</strong> là hồ sơ <strong>đầu tiên</strong> được gọi phỏng vấn.<br>
  A. 0.0791 &nbsp;|&nbsp; B. 0.4219 &nbsp;|&nbsp; C. <strong>0.1055</strong> &nbsp;|&nbsp; D. 0.0117<br>
  <em>Lời giải:</em> <strong>C (0.1055).</strong> Phân phối hình học theo Montgomery (X = số lần thử tới thành công đầu): f(4) = (1 − 0.25)<sup>4−1</sup> · 0.25 = 0.75³ × 0.25 ≈ <strong>0.1055</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (0.0791) bấm số mũ 4 thay vì 4 − 1 = 3 (định nghĩa sách khác); B (0.4219) nhân thêm C(4, 1) như Nhị thức; D (0.0117) đổi chỗ p và 1 − p.</li>

  <li><strong>[PT2 · M-Ch 4 Phân phối mũ]</strong> Thời gian giữa hai lần khởi động lại của một máy chủ lab (số giả định) tuân theo phân phối mũ với <strong>trung bình 8 giờ</strong>. Tính xác suất máy chủ chạy <strong>hơn 12 giờ</strong> mà không phải khởi động lại.<br>
  A. 0.7769 &nbsp;|&nbsp; B. 0.5134 &nbsp;|&nbsp; C. 0.4866 &nbsp;|&nbsp; D. <strong>0.2231</strong><br>
  <em>Lời giải:</em> <strong>D (0.2231).</strong> Trung bình μ = 8 ⇒ λ = 1/8 = 0.125; P(X &gt; 12) = e<sup>−12/8</sup> = e<sup>−1.5</sup> ≈ <strong>0.2231</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (0.7769) tính nhầm P(X ≤ 12) = 1 − e<sup>−1.5</sup>; B (0.5134) lộn ngược mũ thành −8/12; C (0.4866) lấy 1 − e<sup>−8/12</sup>.</li>

  <li><strong>[PT2 · M-Ch 7 Phân phối mẫu X̄ ngược]</strong> Khối lượng túi cà phê tuân theo N(μ = 250 g, σ = 12 g). Lấy mẫu ngẫu nhiên n = 16 túi. Phía trên mức khối lượng nào thì có <strong>5% cao nhất</strong> các trung bình mẫu X̄ rơi vào? (Cho z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960.)<br>
  A. <strong>254.94 g</strong> &nbsp;|&nbsp; B. 255.88 g &nbsp;|&nbsp; C. 269.74 g &nbsp;|&nbsp; D. 245.07 g<br>
  <em>Lời giải:</em> <strong>A (254.94 g).</strong> SE(X̄) = 12 / √16 = 3 g; 5% phía trên là đuôi phải một phía ⇒ z<sub>0.05</sub> = 1.645 ⇒ x̄ = 250 + 1.645 × 3 = <strong>254.9350 ≈ 254.94 g</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> B (255.88) lấy nhầm z hai phía 1.960; C (269.74) quên chia √16 mà dùng σ = 12; D (245.07) trừ thay vì cộng (đáy 5%).</li>

  <li><strong>[PT3 · M-Ch 9 Giá trị tới hạn]</strong> Một kỹ sư QA kiểm định H₀: p = 0.85 đối với H₁: p &lt; 0.85 ở mức α = 0.02 trên mẫu lớn n = 150 bản build. Cho z<sub>0.01</sub> = 2.326, z<sub>0.02</sub> = 2.054, z<sub>0.05</sub> = 1.645. Giá trị tới hạn (critical value) của phép kiểm định này là gì?<br>
  A. +2.054 &nbsp;|&nbsp; B. −2.326 &nbsp;|&nbsp; C. <strong>−2.054</strong> &nbsp;|&nbsp; D. −1.645<br>
  <em>Lời giải:</em> <strong>C (−2.054).</strong> H₁ mang dấu "&lt;" ⇒ kiểm định đuôi trái (có dấu trừ!) ở nguyên mức α = 0.02 ⇒ −z<sub>0.02</sub> = <strong>−2.054</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A quên dấu trừ; B chia đôi α thành 0.01 như hai phía; D vơ đại mốc quen 0.05 mà không đọc α = 0.02.</li>

  <li><strong>[PT3 · M-Ch 11 Hồi quy &amp; Tương quan]</strong> Một mô hình hồi quy tuyến tính đơn trên n = 14 quan sát có tổng bình phương hiệu chỉnh toàn phần SS<sub>T</sub> = 500 và hệ số tương quan r = −0.80. Tìm SS<sub>R</sub> và thống kê kiểm định t₀ cho H₀: ρ = 0.<br>
  A. SS<sub>R</sub> = 400, t₀ = −4.6188 &nbsp;|&nbsp; B. SS<sub>R</sub> = 320, t₀ = +4.6188 &nbsp;|&nbsp; C. SS<sub>R</sub> = 320, t₀ = −4.8074 &nbsp;|&nbsp; D. <strong>SS<sub>R</sub> = 320, t₀ = −4.6188</strong><br>
  <em>Lời giải:</em> <strong>D (SS<sub>R</sub> = 320, t₀ = −4.6188).</strong> R² = (−0.80)² = 0.64 ⇒ SS<sub>R</sub> = 0.64 × 500 = <strong>320</strong>; bậc tự do df = n − 2 = 12 ⇒ t₀ = r·√(n − 2) / √(1 − r²) = −0.80 × √12 / 0.60 ≈ <strong>−4.6188</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A quên bình phương r (bấm 0.80 × 500 = 400); B đánh rơi dấu âm của r; C bấm nhầm df = n − 1 = 13 thay vì n − 2 = 12!</li>
</ol>

<pre><code class="language-python">import math
from tk import hypergeom_pmf, binom_pmf, geom_pmf, z_ppf

print("=== EXAM SECTION (6 PT-STYLE MCQs) ===")

# Cau 1 (PT1 - Ch3 Sieu boi): N=20, K=6, n=4, P(X=2)
q1_ans = hypergeom_pmf(2, 20, 6, 4)
q1_d_binom = binom_pmf(2, 4, 6 / 20)
q1_d_x1 = hypergeom_pmf(1, 20, 6, 4)
q1_d_ge2 = 1.0 - hypergeom_pmf(0, 20, 6, 4) - hypergeom_pmf(1, 20, 6, 4)
print(f"Q1 (Hypergeom P(X=2))  : Ans={q1_ans:.4f} | D_binom={q1_d_binom:.4f} | D_x1={q1_d_x1:.4f} | D_ge2={q1_d_ge2:.4f}")

# Cau 2 (PT1 - Ch3 Hinh hoc): p=0.25, lan thu 4 thanh cong dau
q2_ans = geom_pmf(4, 0.25)
q2_d_fail4 = (0.75 ** 4) * 0.25
q2_d_binom = binom_pmf(1, 4, 0.25)
q2_d_swap = (0.25 ** 3) * 0.75
print(f"Q2 (Geom P(X=4))       : Ans={q2_ans:.4f} | D_pow4={q2_d_fail4:.4f} | D_binom={q2_d_binom:.4f} | D_swap={q2_d_swap:.4f}")

# Cau 3 (PT2 - M-Ch4 Mu): trung binh=8 -&gt; lambda=1/8, P(X &gt; 12)
q3_ans = math.exp(-12.0 / 8.0)
q3_d_le = 1.0 - q3_ans
q3_d_flip = math.exp(-8.0 / 12.0)
q3_d_1mflip = 1.0 - q3_d_flip
print(f"Q3 (Exp P(X&gt;12))       : Ans={q3_ans:.4f} | D_le={q3_d_le:.4f} | D_flip={q3_d_flip:.4f} | D_1mflip={q3_d_1mflip:.4f}")

# Cau 4 (PT2 - M-Ch7 Phan phoi mau X-ngang nguoc): mu=250, sigma=12, n=16, top 5%
se4 = 12.0 / math.sqrt(16)
q4_ans_tbl = 250.0 + 1.645 * se4
q4_ans_exact = 250.0 + z_ppf(0.95) * se4
q4_d_2sided = 250.0 + 1.960 * se4
q4_d_no_sqrtn = 250.0 + 1.645 * 12.0
q4_d_bot5 = 250.0 - 1.645 * se4
print(f"Q4 (Inv X-bar top 5%)  : Ans(tbl)={q4_ans_tbl:.4f}, (exact)={q4_ans_exact:.4f} | D_2s={q4_d_2sided:.4f} | D_nosqrt={q4_d_no_sqrtn:.4f} | D_bot={q4_d_bot5:.4f}")

# Cau 5 (PT3 - M-Ch9 Gia tri toi han duoi trai): H1: p &lt; 0.85, alpha = 0.02
q5_ans = -z_ppf(1.0 - 0.02)
q5_d_pos = z_ppf(1.0 - 0.02)
q5_d_half = -z_ppf(1.0 - 0.01)
q5_d_05 = -z_ppf(1.0 - 0.05)
print(f"Q5 (Crit z left 0.02)  : Ans={q5_ans:.4f} | D_pos={q5_d_pos:.4f} | D_half={q5_d_half:.4f} | D_05={q5_d_05:.4f}")

# Cau 6 (PT3 - M-Ch11 Hoi quy SSR &amp; t0): n=14, SST=500, r=-0.80
n6, sst6, r6 = 14, 500.0, -0.80
ssr6 = (r6 ** 2) * sst6
t0_6 = r6 * math.sqrt(n6 - 2) / math.sqrt(1.0 - r6 ** 2)
ssr6_trap = abs(r6) * sst6
t0_6_trap_pos = abs(t0_6)
t0_6_trap_df13 = r6 * math.sqrt(n6 - 1) / math.sqrt(1.0 - r6 ** 2)
print(f"Q6 (SSR &amp; t0 for rho=0): SSR={ssr6:.4f}, t0={t0_6:.4f} | D_rSST={ssr6_trap:.4f} | D_pos={t0_6_trap_pos:.4f} | D_df13={t0_6_trap_df13:.4f}")</code></pre>
<div class="out">=== EXAM SECTION (6 PT-STYLE MCQs) ===
Q1 (Hypergeom P(X=2))  : Ans=0.2817 | D_binom=0.2646 | D_x1=0.4508 | D_ge2=0.3426
Q2 (Geom P(X=4))       : Ans=0.1055 | D_pow4=0.0791 | D_binom=0.4219 | D_swap=0.0117
Q3 (Exp P(X&gt;12))       : Ans=0.2231 | D_le=0.7769 | D_flip=0.5134 | D_1mflip=0.4866
Q4 (Inv X-bar top 5%)  : Ans(tbl)=254.9350, (exact)=254.9346 | D_2s=255.8800 | D_nosqrt=269.7400 | D_bot=245.0650
Q5 (Crit z left 0.02)  : Ans=-2.0537 | D_pos=2.0537 | D_half=-2.3263 | D_05=-1.6449
Q6 (SSR &amp; t0 for rho=0): SSR=320.0000, t0=-4.6188 | D_rSST=400.0000 | D_pos=4.6188 | D_df13=-4.8074</div>

<p><strong>Sáu phép tự kiểm 5 giây cứu điểm ở Lượt 4:</strong></p>
<ul>
  <li>Mọi xác suất hoặc R² PHẢI nằm trong <strong>[0, 1]</strong>; mọi tương quan r PHẢI nằm trong <strong>[−1, 1]</strong>; mọi phương sai hay độ lệch chuẩn PHẢI <strong>≥ 0</strong>.</li>
  <li>E(X) và x̄ PHẢI nằm giữa min(x) và max(x); độ lệch chuẩn gộp s<sub>p</sub> PHẢI nằm giữa min(s₁, s₂) và max(s₁, s₂); tỷ lệ gộp p̂ PHẢI nằm giữa min(p̂₁, p̂₂) và max(p̂₁, p̂₂).</li>
  <li>Dấu của z₀ / t₀ PHẢI trùng dấu với tử số (x̄ − μ₀ hoặc p̂₁ − p̂₂ hoặc r).</li>
  <li>KTC 99% luôn RỘNG HƠN KTC 95%, và rộng hơn KTC 90%; KTC dùng t luôn rộng hơn KTC dùng z ở cùng độ tin cậy.</li>
  <li>"Độ rộng" (width) của KTC hai phía = Cận trên − Cận dưới = <strong>2 × ME</strong> (nếu đáp số của bạn bằng một nửa hiệu hai đầu mút, nhớ nhân 2!).</li>
  <li>Cỡ mẫu n LUÔN làm tròn <strong>LÊN</strong> số nguyên kế tiếp.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Phản xạ chọn đúng công thức và né bẫy dưới áp lực thời gian không chỉ để qua PT — đó chính là phản xạ bạn dùng khi họp xử lý sự cố (incident review) hoặc duyệt báo cáo sản phẩm lúc đi OJT ở FPT Software hay vận hành một trang thật như <strong>cuongthai.com</strong>:</p>
<div class="note-ct"><strong>Tình huống giả định trên cuongthai.com (toàn bộ con số là số giả định):</strong> Giả sử sau khi triển khai một bản cập nhật API Node.js, buổi rà soát 30 phút đặt câu hỏi liệu độ trễ trung bình trang thanh toán có vượt cam kết SLA 180 ms hay không. Truy vấn log kéo về n = 36 request với x̄ = 186 ms và độ lệch chuẩn lịch sử σ = 24 ms (Ví dụ 2b). Một lập trình viên mới so 186 với 180 ± 24 rồi kết luận "nằm gọn trong 1 độ lệch chuẩn, chẳng sao cả!" — dính trọn <strong>Bẫy 6</strong> (nhầm σ của một request đơn lẻ = 24 ms với SE của trung bình mẫu = 24/√36 = 4 ms). Đi làm thật, bạn chạy nhanh một câu SQL PostgreSQL (<code>AVG()</code>, <code>STDDEV_SAMP()</code> — để ý SQL cũng tách rạch ròi <code>STDDEV_SAMP</code> chia n − 1 với <code>STDDEV_POP</code> chia n!) hoặc đoạn script Python 10 dòng, đọc cả ý nghĩa thống kê lẫn ý nghĩa thực tế rồi ra quyết định gọn gàng trong vài phút.</div>
<p><strong>Góc kẻ xấu / báo cáo đánh lận con đen:</strong> Trong tài liệu quảng cáo của nhà cung cấp hay báo cáo nội bộ vội vàng, người ta rất hay lợi dụng đúng các bẫy PT để làm đẹp số liệu — ví dụ vẽ thanh sai số bằng <em>SE = σ/√n</em> thay vì SD σ để hệ thống giật lag trông có vẻ êm mượt, hoặc chạy kiểm định một phía <em>sau khi</em> đã nhìn thấy chiều dữ liệu (cắt đôi P-value, Bẫy 8) để khoe "cải thiện có ý nghĩa thống kê". Mỗi khi đọc báo cáo hiệu năng hay A/B test, hãy hỏi 3 câu: (1) đang vẽ SD hay SE, (2) kiểm định một phía hay hai phía, và (3) khoảng tin cậy 95% rộng tới đâu? Muốn học sâu cách chọn kiểm định khi đi làm, xem tiếp <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">Statistics &amp; Data Science — Bài 5.3</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Khi phân tích benchmark API gồm n = 20 lần chạy mà chưa biết σ, vì sao dùng phân phối t thay vì z, và vì sao phương sai mẫu chia cho n − 1?"</strong><br>
  <em>Cách trả lời ngắn gọn:</em> Thay σ chưa biết bằng độ lệch chuẩn mẫu s làm tăng thêm độ bất định, nên thống kê chuẩn hoá có đuôi dày hơn — mô tả bởi phân phối t với df = n − 1. Chia cho n − 1 bù lại độ chệch thấp do đo độ lệch quanh trung bình mẫu x̄ thay vì μ thật, giúp s² trở thành ước lượng không chệch (unbiased estimator) của σ².</li>
  <li><strong>"Vì sao công thức sai số chuẩn trong kiểm định 1 tỷ lệ lại khác với trong khoảng tin cậy 1 tỷ lệ?"</strong><br>
  <em>Cách trả lời ngắn gọn:</em> Kiểm định giả thuyết bắt đầu bằng việc giả sử H₀ (p = p₀) đúng, nên phương sai chính xác dưới H₀ là p₀(1 − p₀)/n. Còn khoảng tin cậy không giả định giá trị p₀ nào cả, nên phải thay bằng tỷ lệ mẫu p̂(1 − p̂)/n.</li>
  <li><strong>"Bạn có 25 phút điều tra một đợt tăng lỗi 5xx và báo cáo cho tech lead — bạn làm gì để không bị một chỉ số đánh lừa?"</strong><br>
  <em>Cách trả lời ngắn gọn:</em> Phân loại kiểm tra nhanh trước: kiểm đơn vị khung thời gian (lỗi/phút vs lỗi/giờ), phân biệt ngoại lai đơn lẻ với trung bình mẫu (SE = σ/√n), kiểm cỡ mẫu n trước khi tin một cú nhảy tỷ lệ, và luôn báo khoảng tin cậy đi kèm P-value để cả nhóm thấy cả ý nghĩa thống kê lẫn mức độ ảnh hưởng thực tế.</li>
</ol>
<p>Muốn luyện thêm bộ câu hỏi phỏng vấn thống kê và tình huống sản phẩm, xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-12-1-cau-hoi-thong-ke">Statistics &amp; Data Science — Bài 12.1</a>.</p>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><em>Toàn bộ mục này nằm ngoài syllabus FLM MAS291 và KHÔNG ra thi PT hay FE — đọc để nối kỹ năng làm bài thi với khoa học máy tính và tính toán số.</em></p>
<ul>
  <li><strong>Cơ sở toán học của Chiến lược 3 lượt (SPT &amp; Quy tắc Smith — Smith&#39;s rule):</strong> Trong mô hình lập lịch giản lược bỏ qua sự khác nhau về xác suất làm đúng giữa các câu, khi mọi câu có cùng điểm (mỗi câu 1 điểm) và tốn thời gian t<sub>i</sub>, việc <strong>làm câu ngắn nhất trước (SPT — Shortest Processing Time / thuật toán tham lam)</strong> sẽ tối đa hoá số câu hoàn thành trước hạn chót cứng. Còn <strong>Quy tắc Smith</strong> (sắp xếp theo w<sub>i</sub> / t<sub>i</sub> giảm dần) là bản tổng quát kinh điển cho bài toán tối thiểu hoá tổng thời gian hoàn thành có trọng số (Σ w<sub>i</sub> C<sub>i</sub>), chứ không phải tối đa hoá số câu trước hạn chót khi trọng số khác nhau. Quét câu khái niệm 30 giây trước câu tính 5 phút chính là ứng dụng trực giác tham lam SPT đó.</li>
  <li><strong>Làm tròn nối tiếp trên máy tính cầm tay và trôi sai số dấu phẩy động trong phần mềm:</strong> Lệch 0.01 trong bài t gộp 3 bước vì bạn gõ lại số làm tròn 2 chữ số là phiên bản thu nhỏ của hiện tượng triệt tiêu thảm hoạ và sai số làm tròn trong lập trình số. Nếu bạn dự định làm AI/ML hoặc backend tài chính, đọc thêm <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-11-2-tran-so">Math for ML — Bài 11.2 (Tràn số trên, tràn số dưới và triệt tiêu thảm hoạ)</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Mini-PT bấm giờ 12 phút (6 câu phủ PT1, PT2, PT3):</strong> Đặt đồng hồ đếm ngược 12 phút trên điện thoại. Giải cả 6 câu trên giấy bằng máy tính cầm tay theo <strong>Chiến lược 3 lượt</strong> (làm câu nhanh trước, giữ công tắc 2 phút), SAU ĐÓ mới chạy chương trình Python bên dưới để tự chấm từng đáp số:</p>
  <ol>
    <li><strong>[PT1 · Ch 2]</strong> Hai biến cố A và B có P(A) = 0.48, P(B) = 0.37 và P(A ∩ B) = 0.15. Tính P(A&#39; ∩ B&#39;).</li>
    <li><strong>[PT1 · Ch 3]</strong> Cho X ~ B(n = 12, p = 0.25). Tính P(X ≥ 1) và V(2X − 5).</li>
    <li><strong>[PT2 · M-Ch 6]</strong> Dùng chế độ <code>STAT 1-VAR</code> (hoặc tính tay), tìm trung bình mẫu x̄ và độ lệch chuẩn mẫu s (chia cho n − 1) của {14, 18, 20, 22, 26}.</li>
    <li><strong>[PT2 · M-Ch 7]</strong> Tổng thể chuẩn có μ = 50 và σ = 8. Lấy mẫu ngẫu nhiên n = 16, tính P(47 &lt; X̄ &lt; 53).</li>
    <li><strong>[PT3 · M-Ch 8]</strong> Mẫu chuẩn gồm n = 16 quan sát cho x̄ = 74.0 và s = 6.0 (chưa biết σ). Lập khoảng tin cậy 95% hai phía cho μ (dùng t<sub>0.025,15</sub> ≈ 2.1314).</li>
    <li><strong>[PT3 · M-Ch 10]</strong> Hai mẫu độc lập có X₁ = 54 trên n₁ = 150 và X₂ = 42 trên n₂ = 150. Tính tỷ lệ gộp p̂ và thống kê kiểm định z₀ cho H₀: p₁ = p₂.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn giải xong cả 6 câu trên giấy trong vòng 12 phút, chạy <code>python3 mini_pt_check.py</code> (hoặc <code>py mini_pt_check.py</code>) và khớp đủ cả 6 dòng kết quả bên dưới (M1 = <code>0.3000</code>, M2 = <code>0.9683, 9.0000</code>, M3 = <code>20.0000, 4.4721</code>, M4 = <code>0.8664</code>, M5 = <code>(70.8028, 77.1972)</code>, M6 = <code>0.3200, 1.4852</code>) mà không dính bẫy nào.</p>
</div>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import binom_pmf, z_cdf, t_ppf

print("=== TIMED 12-MIN MINI-PT (6 PRACTICE PROBLEMS) ===")

# M1 (PT1 - Ch2): P(A)=0.48, P(B)=0.37, P(A and B)=0.15 -&gt; P(A' and B')
p_a_or_b = 0.48 + 0.37 - 0.15
m1 = 1.0 - p_a_or_b
print(f"M1 (PT1 Ch2, P(A' and B'))       = {m1:.4f}")

# M2 (PT1 - Ch3): X ~ B(12, 0.25) -&gt; P(X &gt;= 1) va V(2X - 5)
m2_prob = 1.0 - binom_pmf(0, 12, 0.25)
m2_var = (2 ** 2) * (12 * 0.25 * 0.75)
print(f"M2 (PT1 Ch3, P(X&gt;=1), V(2X-5))   = {m2_prob:.4f}, {m2_var:.4f}")

# M3 (PT2 - M-Ch6): mau {14, 18, 20, 22, 26} -&gt; xbar va s (n-1)
data3 = [14, 18, 20, 22, 26]
print(f"M3 (PT2 Ch6, xbar, s)            = {mean(data3):.4f}, {stdev(data3):.4f}")

# M4 (PT2 - M-Ch7): X ~ N(50, sigma=8), n=16 -&gt; P(47 &lt; Xbar &lt; 53)
se4 = 8.0 / math.sqrt(16)
z_lo, z_hi = (47.0 - 50.0) / se4, (53.0 - 50.0) / se4
m4 = z_cdf(z_hi) - z_cdf(z_lo)
print(f"M4 (PT2 Ch7, P(47 &lt; Xbar &lt; 53))  = {m4:.4f} (z from {z_lo:.2f} to {z_hi:.2f})")

# M5 (PT3 - M-Ch8): n=16, xbar=74.0, s=6.0 -&gt; KTC 95% cho mu (df=15)
t_crit = t_ppf(0.975, 15)
me5 = t_crit * (6.0 / math.sqrt(16))
print(f"M5 (PT3 Ch8, 95% t-CI, df=15)    = ({74.0 - me5:.4f}, {74.0 + me5:.4f}) (t={t_crit:.4f})")

# M6 (PT3 - M-Ch10): kiem dinh 2 ty le X1=54/150, X2=42/150 -&gt; p_hat gop va z0
p1, p2 = 54 / 150, 42 / 150
p_pool = (54 + 42) / (150 + 150)
se_pool = math.sqrt(p_pool * (1 - p_pool) * (1 / 150 + 1 / 150))
z0_6 = (p1 - p2) / se_pool
print(f"M6 (PT3 Ch10, pooled p_hat, z0)  = {p_pool:.4f}, {z0_6:.4f}")</code></pre>
<div class="out">=== TIMED 12-MIN MINI-PT (6 PRACTICE PROBLEMS) ===
M1 (PT1 Ch2, P(A' and B'))       = 0.3000
M2 (PT1 Ch3, P(X&gt;=1), V(2X-5))   = 0.9683, 9.0000
M3 (PT2 Ch6, xbar, s)            = 20.0000, 4.4721
M4 (PT2 Ch7, P(47 &lt; Xbar &lt; 53))  = 0.8664 (z from -1.50 to 1.50)
M5 (PT3 Ch8, 95% t-CI, df=15)    = (70.8028, 77.1972) (t=2.1314)
M6 (PT3 Ch10, pooled p_hat, z0)  = 0.3200, 1.4852</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">3-Pass Triage (chiến lược chia 3 lượt)</span><span class="v">Làm sạch câu khái niệm/đọc nhanh trước, câu tính 1–2 bước thứ hai, câu nặng nhiều bước thứ ba, và soát cận ở cuối.</span></div>
  <div class="kv"><span class="k">2-Minute Kill Switch (công tắc 2 phút)</span><span class="v">Kỷ luật thời gian: quá 90 giây chưa chốt được công thức thì gắn cờ bỏ qua ngay để một câu không làm mất điểm ba câu dễ.</span></div>
  <div class="kv"><span class="k">Continuity Correction (hiệu chỉnh liên tục ±0.5)</span><span class="v">Cộng hoặc trừ 0.5 ở đầu mút số nguyên khi dùng đường cong chuẩn liên tục để xấp xỉ phân phối rời rạc Nhị thức hoặc Poisson.</span></div>
  <div class="kv"><span class="k">Standard Error — SE (sai số chuẩn)</span><span class="v">Độ lệch chuẩn của một thống kê mẫu (như SE(X̄) = σ/√n), đo mức độ co cụm của trung bình mẫu quanh tham số thật.</span></div>
  <div class="kv"><span class="k">Degrees of Freedom — df / ν (bậc tự do)</span><span class="v">Số bậc thông tin độc lập còn lại để ước lượng phương sai: n − 1 (t 1 mẫu), n₁ + n₂ − 2 (t gộp 2 mẫu), và n − 2 (hồi quy đơn).</span></div>
  <div class="kv"><span class="k">STAT 1-VAR / 2-VAR Mode (chế độ thống kê máy tính)</span><span class="v">Chế độ tính nhanh x̄, s<sub>x</sub>, hệ số hồi quy và r trực tiếp từ dữ liệu thô (luôn phân biệt s<sub>x</sub> chia n − 1 với σ<sub>x</sub> chia n!).</span></div>
  <div class="kv"><span class="k">Sanity-Check Bounds (kiểm cận nhanh)</span><span class="v">Các rào chắn toán học (P ∈ [0, 1], r ∈ [−1, 1], s² ≥ 0, n làm tròn LÊN, dấu trùng tử số) giúp loại phương án sai trong vài giây.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Nắm chắc phạm vi từng PT (FLM sylID 13136):</strong> PT1 (buổi 18) = Ch 1–3; PT2 (buổi 34) = Montgomery Ch 4, 6, 7 (= Web Ch 4–6); PT3 (buổi 60) = Montgomery Ch 8–11 (= Web Ch 7–10). Mỗi PT chiếm 10% và bắt buộc &gt; 0 mới được qua môn MAS291.</li>
  <li><strong>Áp chiến lược 3 lượt cho 15 câu / 30 phút:</strong> Quét câu khái niệm &amp; đọc bảng ở phút 0–6, câu tính chuẩn ở phút 6–22 (giữ công tắc 2 phút), câu nặng ở phút 22–28, và kiểm cận + tô kín ở phút 28–30.</li>
  <li><strong>Bắt từ khoá tiếng Anh để chốt công thức:</strong> Gạch chân "without replacement", "until the first", "per hour", "sample mean", "σ known vs s", "equal variances", "width" và từ chỉ chiều kiểm định trước khi chạm vào máy tính.</li>
  <li><strong>Dùng máy tính cầm tay an toàn và hiệu quả:</strong> Tận dụng <code>1-VAR</code>, hồi quy <code>2-VAR</code> và nhớ biến (<code>STO/Ans</code>) giữ đủ chữ số, luôn xoá bảng STAT cũ, kiểm <code>s<sub>x</sub></code> vs <code>σ<sub>x</sub></code> và hỏi rõ quy định dòng máy được phép với giám thị.</li>
  <li><strong>Chặn đứng 10 bẫy mất điểm kinh điển:</strong> Đảo Bayes, &lt; vs ≤ rời rạc, quên đổi đơn vị λ Poisson, nhầm μ với λ của Mũ, quên ±0.5 hiệu chỉnh liên tục, n − 1 &amp; √n, làm tròn n LÊN, một phía vs hai phía (×2), p₀ vs p̂ trong kiểm định, và df = n − 2 &amp; SS<sub>R</sub> = r²·SS<sub>T</sub> trong hồi quy.</li>
  <li><strong>Không bao giờ nộp bài khi chưa soát cận hoặc còn câu trống:</strong> Năm giây kiểm cận (xác suất trong [0, 1], giá trị gộp nằm giữa hai nhóm, dấu khớp tử số) cứu trọn những lỗi biến bài PT 8.5 điểm thành 6.5 điểm.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thật MAS291 Progress Test bấm giờ trong Phòng thi</span><span class="lc-sub">Làm đề PT 15 câu chấm máy tự động để luyện phản xạ Chiến lược 3 lượt dưới đồng hồ đếm ngược thật.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">
  <span class="lc-ico">🏁</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: R.6 — Cách làm bài thi cuối kỳ (50 câu trong 60 phút)</span><span class="lc-sub">Mở rộng chiến lược PT lên bài Final Exam 35% phủ mọi chương với nhịp 1.2 phút mỗi câu.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thống của NIST, tra cứu chuẩn xác các công thức phân phối, KTC, kiểm định và hồi quy.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Giáo trình mở miễn phí kèm nhiều bài tập tự luyện có lời giải cho xác suất, CLT, khoảng tin cậy và kiểm định.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu thư viện chuẩn Python 3 — mô-đun statistics</span><span class="lc-sub">Hướng dẫn chính thức hàm mean, stdev (n − 1), pstdev (n), quantiles và NormalDist để tự kiểm mọi phép tính tay.</span></span>
</a>
</div>
`,
    },
    {
      title: "R.6 — How to take the final exam: 50 questions in 60 minutes, traps and checks|||R.6 — Cách làm bài thi cuối kỳ: 50 câu trong 60 phút, bẫy và cách tự kiểm",
      slug: "mas291-d12-6-cach-lam-fe",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Chiến lược làm bài thi cuối kỳ MAS291 (50 câu/60 phút): phân bố câu theo chương, chia lượt làm bài, loại trừ phương án bằng ước lượng, đọc nhanh bảng z/t và 6 cặp công thức hay nhầm.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Revision · Lesson R.6 · Final Exam (35%) · Montgomery Ch 1–4, 6–11 · FLM sylID 13136</span>
<h2>How to take the MAS291 Final Exam: 50 questions in 60 minutes without losing marks to speed or traps</h2>
<p class="lead">The MAS291 Final Exam carries <strong>35% of your course grade</strong> and acts as a hard passing gate: you must score <strong>at least 4.0/10 on the FE</strong> (along with total grade ≥ 5.0 and every component strictly &gt; 0) to pass the course. With <strong>50 computer-graded questions in 60 minutes</strong> — an average of just <strong>72 seconds per question</strong> — covering every single chapter and more than <strong>70% brand-new questions every semester</strong>, memorizing old answers fails immediately. This lesson turns your entire semester into a repeatable 60-minute exam system: chapter-by-chapter question mapping, a 4-stage pass strategy, 5-second estimation filters to eliminate wrong choices, rapid z/t table reading, the six deadliest confusion pairs, fast conceptual anchors, and Python-verified worked problems.</p>

<div class="callout ok"><strong>Where this lesson sits in MAS291:</strong> Covers the comprehensive <strong>Final Exam</strong> spanning <strong>Montgomery &amp; Runger Chapters 1–4 and 6–11</strong> (all <strong>60 FLM sessions</strong>; CLO1–CLO9). Build on the 15-question Progress Test workflow in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-5-cach-lam-pt">Lesson R.5</a>, keep the one-page formula sheet in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bo-cong-thuc">Lesson R.1</a> and word-problem guide in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bai-toan-loi-van">Lesson R.4</a> handy while revising, and test yourself next on the full capstone mock set in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-7-lab">Lesson R.7</a>.</div>

<h3>0. Final Exam rules, passing gate, and how FE differs from PT</h3>
<p>According to the official FPT University syllabus (<strong>FLM sylID 13136</strong>, Decision 932/QĐ-ĐHFPT), the Final Exam is not just a longer Progress Test — it changes both your <strong>time budget</strong> and your <strong>context-switching load</strong>. In a Progress Test (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-5-cach-lam-pt">Lesson R.5</a>), you have 2 minutes per question and only 3–4 chapters in scope. On the Final Exam, you drop to <strong>1.2 minutes (72 seconds) per question</strong> while jumping across probability trees, discrete distributions, continuous integrals, descriptive plots, CLT, confidence intervals, hypothesis tests, two-sample comparisons, and linear regression in the same sitting.</p>

<table>
  <thead><tr><th>Dimension</th><th>Progress Tests (PT1–PT3)</th><th>Final Exam (FE)</th><th>Practical consequence for exam day</th></tr></thead>
  <tbody>
    <tr><td><strong>Weight &amp; gate</strong></td><td>30% total (10% each), each must be &gt; 0</td><td><strong>35%</strong>, must be <strong>≥ 4.0/10</strong> (plus total ≥ 5.0 and attendance ≥ 80%)</td><td>Scoring 3.8 on the FE fails the course even with 9.0 on coursework; getting ≥ 20/50 questions right is your survival floor.</td></tr>
    <tr><td><strong>Length &amp; pace</strong></td><td>15 questions / 30 min (<strong>2.0 min/Q</strong>)</td><td><strong>50 questions / 60 min</strong> (<strong>1.2 min/Q</strong>)</td><td>You cannot afford 5 minutes on an early question; aggressive triage is mandatory.</td></tr>
    <tr><td><strong>Scope</strong></td><td>3–4 chapters per test</td><td><strong>All chapters</strong> (Montgomery Ch 1–4, 6–11; <strong>3–10 questions per chapter</strong>)</td><td>Every question needs a 5-second "chapter &amp; formula tag" before you touch the calculator.</td></tr>
    <tr><td><strong>Question freshness</strong></td><td>Standard class quiz bank</td><td><strong>&gt; 70% new questions each semester</strong>; ~10% applied (ABET a2)</td><td>Rote memorization of old FE screenshots fails; you must recognize English keywords and underlying formulas.</td></tr>
    <tr><td><strong>Format &amp; choices</strong></td><td>Multiple choice</td><td>Computer-graded MC (typically 4–5 choices, often including <em>"None of the other choices is correct"</em>)</td><td>Zero penalty for guessing — leaving any blank throws away free expected marks; verify rounding before picking "None".</td></tr>
  </tbody>
</table>

<p>Remember the <strong>chapter-numbering offset</strong> between the website and the textbook: Montgomery skips Chapter 5 in the FLM session plan, so Website Chapters 5–10 correspond to Montgomery Chapters 6–11. Also remember that Montgomery sections <strong>8.3</strong> (CI for variance), <strong>9.4</strong> (test for variance), <strong>10.3–10.5</strong> (paired/two-variance/nonparametric — though paired t is reviewed as optional enrichment in Lesson 9.3), and <strong>11.5–11.7</strong> are <strong>not</strong> in the FLM syllabus list.</p>

<h3>1. Qualitative question distribution across all 10 chapters</h3>
<p>The syllabus states that the FE covers every chapter with <strong>3–10 questions per chapter</strong>. Inspecting real archived FE papers in the MAS291 exam bank (<code>/exam?course=MAS291</code>) reveals a clear qualitative pattern: <strong>Probability (Ch 2)</strong>, <strong>Discrete Distributions (Ch 3)</strong>, and <strong>Continuous Distributions (Ch 4)</strong> form the heaviest block of the exam, while <strong>Descriptive Statistics</strong>, <strong>Confidence Intervals</strong>, <strong>Hypothesis Testing</strong>, and <strong>Regression</strong> form steady mid-sized blocks, and <strong>Statistical Thinking (Ch 1)</strong>, <strong>Sampling Distributions (M-Ch 7)</strong>, and <strong>Two-Sample Inference (M-Ch 10)</strong> contribute smaller but high-leverage sets of questions.</p>

<div class="callout warn"><strong>Do not rely on question order.</strong> Although archived papers often march from Ch 1 to Ch 11, the live computer-based exam can shuffle question order and choice order. Use the table below to recognize <em>what a question is testing</em> within 5 seconds, regardless of whether it appears at Q1 or Q48.</div>

<table>
  <thead><tr><th>Web Ch (Montgomery)</th><th>FLM sessions</th><th>Qualitative weight in FE papers</th><th>Recurring FE question archetypes</th><th>Typical speed</th></tr></thead>
  <tbody>
    <tr><td><strong>Ch 1</strong> (M-Ch 1)</td><td>1–2</td><td>Light (quick opener)</td><td>Population vs. sample; parameter vs. statistic; descriptive vs. inferential; retrospective vs. observational vs. designed experiment</td><td>20–30 sec</td></tr>
    <tr><td><strong>Ch 2</strong> (M-Ch 2)</td><td>3–8</td><td><strong>Heavy</strong></td><td>Sample space &amp; set operations (A ∪ B, A ∩ B&#39;); classical probability; addition rule &amp; complement; 2×2 table conditional probability; independence check; total probability &amp; Bayes&#39; theorem</td><td>30 sec – 2.5 min</td></tr>
    <tr><td><strong>Ch 3</strong> (M-Ch 3)</td><td>9–16</td><td><strong>Heavy</strong></td><td>Discrete vs. continuous RV; range without replacement; missing PMF value; CDF step jump; E(X), SD, E(aX + b), V(aX + b); discrete uniform, binomial, geometric/negative binomial, hypergeometric, Poisson</td><td>30 sec – 2.5 min</td></tr>
    <tr><td><strong>Ch 4</strong> (M-Ch 4)</td><td>19–26</td><td><strong>Heavy</strong></td><td>PDF/CDF properties (f(x) ≠ P(X = x), f = F&#39;); E(X) &amp; V(X) = E(X²) − μ²; continuous uniform; exponential survival &amp; inverse percentile; normal forward &amp; inverse; normal approximation to binomial/Poisson (±0.5)</td><td>45 sec – 2.5 min</td></tr>
    <tr><td><strong>Ch 5</strong> (M-Ch 6)</td><td>27–30</td><td>Medium</td><td>Mean, median, mode, range, sample variance (n − 1); reading stem-and-leaf plots; distinguishing frequency vs. relative vs. cumulative tables; quartiles &amp; 5-number box-plot checks</td><td>30 sec – 2 min</td></tr>
    <tr><td><strong>Ch 6</strong> (M-Ch 7)</td><td>31–32</td><td>Light–Medium</td><td>Conceptual CLT statements; SE(X̄) = σ/√n or solving for n; P(X̄ &lt; a) and inverse percentile for X̄; P(X̄₁ − X̄₂ &gt; d)</td><td>45 sec – 1.5 min</td></tr>
    <tr><td><strong>Ch 7</strong> (M-Ch 8)</td><td>35–40</td><td>Medium</td><td>Interpreting a CI ("believable value"); picking z vs. t critical value; 1-sample z-CI &amp; t-CI; proportion CI; required sample size n (always round UP)</td><td>45 sec – 2 min</td></tr>
    <tr><td><strong>Ch 8</strong> (M-Ch 9)</td><td>41–46</td><td>Medium</td><td>Translating English claims into H₀/H₁; critical value concepts; computing z₀, t₀, or P-value (1-sided vs. 2-sided); reject vs. fail-to-reject decision for mean or proportion</td><td>30 sec – 1.5 min</td></tr>
    <tr><td><strong>Ch 9</strong> (M-Ch 10)</td><td>47–50</td><td>Light–Medium</td><td>2-sample z₀ or P-value (known σ₁, σ₂); pooled standard deviation s<sub>p</sub>, pooled t₀, or CI width (equal variances); 2-proportion pooled z₀ or unpooled CI</td><td>2 – 3.5 min</td></tr>
    <tr><td><strong>Ch 10</strong> (M-Ch 11)</td><td>51–56</td><td>Medium</td><td>Concepts (residuals, slope meaning, OLS minimizes SS<sub>E</sub>, r = ±1, df = n − 2); predicting ŷ; β̂₀ or r from Σx, Σy, Σx², Σy², Σxy; se(β̂₁), se(β̂₀); reading Excel Summary Output for t₀; SS<sub>R</sub> = r²·SS<sub>T</sub></td><td>30 sec – 3 min</td></tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 · Instant wins</span><span class="lz-v">Conceptual definitions (Ch 1, 4, 6, 8, 10), H₀/H₁ setup, critical-value selection, stem-and-leaf/mode/range reads. Takes 20–45 seconds each and banks safe points immediately.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Core formulas</span><span class="lz-v">Single-formula math: addition/complement, Poisson, Exponential, Normal z, SE(X̄), sample size n, 1-sample CI/test, SS<sub>R</sub> = r²·SS<sub>T</sub>, Excel Summary Output t₀. Takes 1–1.5 minutes.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · Heavy lifts</span><span class="lz-v">Multi-step calculations: 3-branch Bayes, full E(X)/SD table, normal approximation with ±0.5, 40-item box plot, pooled s<sub>p</sub> + CI width, regression from raw sums. Save for Pass 3!</span></div>
</div>

<h3>2. The 60-minute strategy: Pass 1 fast reads, Pass 2 standard math, Pass 3 heavy problems</h3>
<p>Every single question on the 50-question FE is worth <strong>exactly 0.2 points</strong>. A 20-second definition question ("Data describing a population is a…") pays the exact same 0.2 points as a 4-minute pooled two-sample variance calculation. If you grind through Q1 to Q50 in strict numerical order, three heavy calculations in the middle can easily eat 12 minutes — causing you to run out of time before ever seeing five easy conceptual questions waiting at Q41–Q50.</p>

<p><strong>Intuition &amp; everyday analogy.</strong> Imagine an on-call engineer at FPT Software facing 50 incident tickets during a 60-minute SLA window, or a café cashier facing 50 orders in one rush hour. If you spend 8 minutes crafting one custom multi-layer drink while 15 bottled-water orders wait in line, your throughput collapses. Clearing every 30-second order first locks in nearly half your passing score in the first 18 minutes, kills exam anxiety, and reveals exactly how much time remains for heavy algebra.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pass 1 · 0–18 min</span><span class="lz-t">Sweep all 50 Qs: harvest fast wins</span><span class="lz-d">Scan Q1 → Q50 once. Answer every conceptual question, H₀/H₁ setup, critical-value pick, table/plot read, and 1-step calculation (≤ 45 sec). Flag everything else without touching the calculator yet. Target: 18–22 questions locked cleanly.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 2 · 18–45 min</span><span class="lz-t">Solve standard 1–2 step problems</span><span class="lz-d">Work through flagged standard calculations (Poisson, Exp, Normal z, CLT, 1-sample CI/test, sample size, regression Summary Output). Enforce the <strong>90-second kill switch</strong>: if the formula is not set up within 60–90 seconds, skip and keep moving.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 3 · 45–56 min</span><span class="lz-t">Attack the heavy multi-step questions</span><span class="lz-d">Spend calm, focused minutes on 3-branch Bayes trees, pooled s<sub>p</sub>, 2-proportion CIs, normal approximation ±0.5, and raw-sum regression. Keep intermediate decimals in calculator memory.</span></div>
  <div class="lz-step"><span class="lz-k">Pass 4 · 56–60 min</span><span class="lz-t">Sanity-check &amp; eliminate to zero blanks</span><span class="lz-d">Run 5-second bound/sign checks on flagged items. For any unsolved question left, use estimation filters to eliminate impossible choices and pick the strongest survivor. <strong>Never submit with any blank answer.</strong></span></div>
</div>

<p><strong>What if you ignore the 90-second kill switch and solve linearly?</strong> Suppose Q19 (hypergeometric), Q28 (normal approximation), and Q32 (50-number frequency table) each drag to 4 minutes. You just burned 12 minutes for 0.6 points, and you now have under 45 seconds left per remaining question. In section 🐍 below, a 5,000-exam Monte Carlo simulation (under an explicit tight-time assumption of 65.6 average raw minutes for 50 questions) shows that switching from sequential order with blanks to 3-Pass Triage + Elimination raises the average score from <strong>7.28 to 7.97 / 10</strong> and more than triples the chance of scoring ≥ 8.0 (from <strong>16.6% to 56.5%</strong>) with the exact same math ability.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — panicking into "blind random clicking" or leaving blanks at minute 59.</strong> Two opposite mistakes destroy borderline FE scores: (1) getting stuck on Q24 for 6 minutes and leaving Q45–Q50 completely blank (guaranteed 0 points), and (2) rushing calculations without checking signs or bounds so you pick the exact distractor built for a common error. Guard the final 4 minutes strictly for Pass 4: zero blanks, and eliminate impossible options before guessing.</p></div>

<h3>3. Eliminating options by estimation: magnitude, sign, and [0, 1] bounds</h3>
<p>Multiple-choice answers on MAS291 FE papers are not random numbers — exam writers construct distractors from predictable student mistakes (forgetting √n, flipping the tail <code>1 − p</code>, forgetting to square <code>r</code>, or shifting the confidence interval off-center). Before and after every calculation, run these <strong>six 5-second estimation filters</strong>. Often they kill 2 or 3 choices before you even finish typing.</p>

<div class="formula"><span class="lbl">FAST SYMMETRY &amp; MAGNITUDE CHECKS FOR FE</span>CI midpoint: (L + U) / 2 = point estimate (x̄, p̂, x̄₁ − x̄₂, or p̂₁ − p̂₂)<br>CI width: W = U − L = 2 · ME &nbsp;·&nbsp; 95% z-CI rough rule: ME ≈ 2 · SE<br>Probability bounds: 0 ≤ P(A ∩ B) ≤ min(P(A), P(B)) ≤ max(P(A), P(B)) ≤ P(A ∪ B) ≤ 1</div>

<p>Where <code>L</code> and <code>U</code> are the lower and upper endpoints of a two-sided confidence interval, <code>ME</code> is the margin of error, and <code>SE</code> is the standard error. Conditions: midpoint symmetry applies to symmetric z- and t-intervals (for means, proportions, and differences of means/proportions), NOT to asymmetric variance intervals (which are outside the FLM syllabus anyway).</p>

<table>
  <thead><tr><th>Filter</th><th>Mathematical rule</th><th>How it eliminates choices in 5 seconds</th></tr></thead>
  <tbody>
    <tr><td><strong>1. Range [0, 1] &amp; set bounds</strong></td><td>Every probability lies in [0, 1]; P(A ∩ B) ≤ min(P(A), P(B)); P(A ∪ B) ≥ max(P(A), P(B)); R² ∈ [0, 1]; r ∈ [−1, 1]</td><td>In real FE banks, choices like <code>−0.29</code> or <code>2.25</code> for a probability (or <code>r = 1.4</code>) appear regularly — cross them out instantly.</td></tr>
    <tr><td><strong>2. Sign check (+ / −)</strong></td><td>z₀ and t₀ share the exact sign of (x̄ − μ₀), (p̂ − p₀), or (x̄₁ − x̄₂); left-tail critical values are negative; β̂₁ and r share the exact sign; s², SS<sub>R</sub>, SS<sub>E</sub>, W ≥ 0</td><td>If x̄ = 14.6 and μ₀ = 15.4, then t₀ MUST be negative — instantly kills both positive choices in a 4-option list (like FE2 Q42!).</td></tr>
    <tr><td><strong>3. CI midpoint &amp; rough width</strong></td><td>(L + U) / 2 = x̄ (or p̂); for 95% z-CI, half-width ME ≈ 2 · SE</td><td>Given x̄ = 4.7, any CI option whose midpoint is not 4.7 (e.g., (4.81, 6.31) or (1.35, 2.85)) is mathematically impossible — no calculator needed!</td></tr>
    <tr><td><strong>4. 68–95–99.7 &amp; magnitude</strong></td><td>For Z ~ N(0, 1): P(|Z| ≤ 1) ≈ 0.68, P(|Z| ≤ 2) ≈ 0.95; right tail P(Z &gt; 1) ≈ 0.16, P(Z &gt; 2) ≈ 0.023</td><td>If z = 1.50 and you want P(Z &gt; 1.50), the answer MUST sit strictly between 0.023 and 0.16 (≈ 0.067). Instantly eliminates 0.9332 (wrong tail) and 0.4013 (forgot √n).</td></tr>
    <tr><td><strong>5. Weighted-average bounds</strong></td><td>Pooled s<sub>p</sub> ALWAYS lies strictly between min(s₁, s₂) and max(s₁, s₂); pooled p̂ ALWAYS lies strictly between p̂₁ and p̂₂</td><td>If s₁ = 1.26 and s₂ = 1.76, any choice outside (1.26, 1.76) — such as 2.294 (which is s<sub>p</sub>², forgot √!) or 1.896 — is dead on sight!</td></tr>
    <tr><td><strong>6. Direction of change ("what if")</strong></td><td>Higher confidence (95% → 99%) ⇒ wider CI; larger n ⇒ smaller SE, narrower CI, larger |z₀|; sample size n ALWAYS rounds UP</td><td>If raw n = 600.25, answer is 601 (never 600). If n quadruples (×4), SE cuts exactly in half (÷2).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — guessing "E. None of the other choices is correct" too eagerly (or fearing it too much).</strong> Many FPTU FE questions include Option E (<em>"None of the other choices is correct"</em>). Two pitfalls happen here: (1) Students get <code>0.6683</code> while Option A says <code>0.667</code> (because the question rounded intermediate z differently) and wrongly pick E! (2) Students assume E is always a dummy choice, even when their exact check proves all A–D are far off (as in FE2 Q47 and FE4 Q30). <strong>Rule:</strong> If your result differs from an option by only <code>0.001–0.003</code>, check whether the problem gave rounded <code>z</code>/<code>t</code> values at the end of the prompt — use the exact numbers printed in the prompt! Pick E only when you have double-checked the formula and every A–D option is genuinely far away.</p></div>

<h3>4. Fast z and t table reading under exam pressure</h3>
<p>On the MAS291 FE, you usually do not flip through a 20-page appendix for every question — most numerical prompts print a mini hint at the bottom, such as <em>"Let z<sub>0.025</sub> = 1.960, z<sub>0.05</sub> = 1.645, t<sub>0.025,24</sub> = 2.064, t<sub>0.05,24</sub> = 1.711"</em> or <em>"Let P(Z &lt; 1.25) = 0.8944"</em>. Notice the trap: <strong>the prompt deliberately gives you both the right critical value AND 1–3 decoy values</strong> (wrong tail α vs α/2, wrong distribution z vs t, or wrong df n vs n − 1). Knowing Montgomery's notation cold lets you pick the right value in 3 seconds.</p>

<p><strong>Montgomery table conventions (check <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bieu-do-bang-tra">Lesson 5.2</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">Lesson 4.7</a>, and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">Lesson 7.4</a> for full derivations):</strong></p>
<ul>
  <li><strong>Cumulative z-table Φ(z) = P(Z ≤ z)</strong> (area to the <strong>LEFT</strong> of z). For right-tail probability: <code>P(Z &gt; z) = 1 − Φ(z)</code>. For negative z: <code>Φ(−z) = 1 − Φ(z)</code>. For intervals: <code>P(a &lt; Z &lt; b) = Φ(b) − Φ(a)</code>.</li>
  <li><strong>Critical value notation z<sub>α</sub> and t<sub>α,ν</sub></strong> (area α to the <strong>RIGHT</strong>!). So <code>z<sub>0.025</sub> = 1.960</code> means <code>P(Z &gt; 1.960) = 0.025</code>, which matches <code>Φ(1.960) = 0.9750</code>.</li>
  <li><strong>Two-sided vs. one-sided subscript rule:</strong> For a <code>(1 − α)</code> two-sided CI or two-sided test (<code>H₁: ≠</code>), split α in half ⇒ use <code>z<sub>α/2</sub></code> or <code>t<sub>α/2,ν</sub></code>. For a one-sided test (<code>H₁: &gt;</code> or <code>&lt;</code>) or one-sided bound, keep full α ⇒ use <code>z<sub>α</sub></code> or <code>t<sub>α,ν</sub></code> (and attach a minus sign for a left-tail test!).</li>
  <li><strong>Bounding a P-value from the t-table:</strong> Find row <code>df = ν</code>, locate where <code>|t₀|</code> falls between two adjacent columns <code>t<sub>α₁,ν</sub> &lt; |t₀| &lt; t<sub>α₂,ν</sub></code>. Then one-sided <code>P-value ∈ (α₂, α₁)</code>; for a two-sided test, <strong>double both ends</strong> ⇒ <code>P-value ∈ (2α₂, 2α₁)</code>!</li>
</ul>

<table>
  <thead><tr><th>Confidence (2-sided CI) / Test α</th><th>Right-tail subscript</th><th>z<sub>sub</sub> (df = ∞)</th><th>t (df = 9)</th><th>t (df = 15)</th><th>t (df = 19)</th><th>t (df = 24)</th><th>t (df = 30)</th></tr></thead>
  <tbody>
    <tr><td>80% CI · 1-sided α = 0.10 · 2-sided α = 0.20</td><td><code>0.10</code></td><td>1.282</td><td>1.383</td><td>1.341</td><td>1.328</td><td>1.318</td><td>1.310</td></tr>
    <tr><td>90% CI · 1-sided α = 0.05 · 2-sided α = 0.10</td><td><code>0.05</code></td><td><strong>1.645</strong></td><td>1.833</td><td>1.753</td><td>1.729</td><td>1.711</td><td>1.697</td></tr>
    <tr><td>95% CI · 1-sided α = 0.025 · 2-sided α = 0.05</td><td><code>0.025</code></td><td><strong>1.960</strong></td><td>2.262</td><td>2.131</td><td>2.093</td><td>2.064</td><td>2.042</td></tr>
    <tr><td>98% CI · 1-sided α = 0.01 · 2-sided α = 0.02</td><td><code>0.01</code></td><td><strong>2.326</strong></td><td>2.821</td><td>2.602</td><td>2.539</td><td>2.492</td><td>2.457</td></tr>
    <tr><td>99% CI · 1-sided α = 0.005 · 2-sided α = 0.01</td><td><code>0.005</code></td><td><strong>2.576</strong></td><td>3.250</td><td>2.947</td><td>2.861</td><td>2.797</td><td>2.750</td></tr>
  </tbody>
</table>

<p><strong>What if the prompt prints a slightly rounded z like <code>z<sub>0.05</sub> = 1.65</code> or <code>z<sub>0.005</sub> = 2.575</code>?</strong> Always plug in the exact constant printed in the prompt (for instance, FE4 Q46 prints <code>z<sub>0.05</sub> = 1.65</code> and FE2 Q39 prints <code>z<sub>0.005</sub> = 2.575</code>) — the answer key was generated with that exact constant.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — grabbing <code>z<sub>0.05</sub> = 1.645</code> for a 95% two-sided CI, or grabbing <code>t<sub>0.025</sub></code> for a 5% one-sided test.</strong> Because "95%" and "0.05" look visually identical, tired students grab column <code>0.05</code> for a 95% CI (which actually gives a 90% CI!). Mental anchor: <strong>95% two-sided ALWAYS splits 5% into 2.5% per tail ⇒ column <code>0.025</code> (<code>z = 1.960</code>)</strong>. And for every finite <code>df</code>, <code>t<sub>α,ν</sub></code> is ALWAYS strictly larger than <code>z<sub>α</sub></code> — if you only know sample <code>s</code> (unknown <code>σ</code>), never pick the smaller <code>z</code> value when the prompt supplies <code>t</code>.</p></div>

<h3>5. The six deadliest confusion pairs on the Final Exam</h3>
<p>Across the entire MAS291 curriculum, almost every numerical mistake on the FE boils down to mixing up one of <strong>six twin pairs</strong>. Learn each pair side-by-side with its English trigger keywords so your brain switches cleanly in under 10 seconds.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">z vs. t (Mean inference)</div><div class="lz-nsub">Known population σ ⇒ <strong>z</strong>. Only sample s (unknown σ) ⇒ <strong>t</strong> with df = n − 1 (or z only if prompt explicitly invokes large-sample n ≥ 30 and provides only z).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pooled vs. Unpooled (Two samples)</div><div class="lz-nsub"><strong>Two means:</strong> "equal variances" ⇒ pooled s<sub>p</sub> (df = n₁ + n₂ − 2); unequal ⇒ Welch (df rounded DOWN). <strong>Two proportions:</strong> Hypothesis test H₀: p₁ = p₂ ⇒ <strong>POOLED p̂</strong>; Confidence Interval for p₁ − p₂ ⇒ <strong>UNPOOLED</strong>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">One-sided vs. Two-sided (Tails &amp; ×2)</div><div class="lz-nsub">"exceeds / greater / increases" ⇒ H₁: &gt; (z<sub>α</sub>, 1 tail). "less / fewer / drops" ⇒ H₁: &lt; (−z<sub>α</sub>, 1 tail). "differs / not equal / changes" ⇒ H₁: ≠ (±z<sub>α/2</sub>, <strong>P-value × 2</strong>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">n vs. n − 1 (and n − 2, √n)</div><div class="lz-nsub">Sample variance s² divides by <strong>n − 1</strong>; 1-sample t has df = <strong>n − 1</strong>; 2-sample pooled t has df = <strong>n₁ + n₂ − 2</strong>; simple linear regression has df = <strong>n − 2</strong>; SE(X̄) divides by <strong>√n</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">P(X &lt; k) vs. P(X ≤ k) (Discrete vs. Continuous)</div><div class="lz-nsub"><strong>Discrete:</strong> P(X &lt; k) = P(X ≤ k − 1) ≠ P(X ≤ k); normal approx shifts ±0.5 carefully. <strong>Continuous:</strong> P(X = k) = 0, so &lt; and ≤ give the exact same probability.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">λ unit conversion (Poisson) vs. μ = 1/λ (Exponential)</div><div class="lz-nsub"><strong>Poisson:</strong> rescale λ linearly to the asked window (12/hr → 3 per 15 min). <strong>Exponential:</strong> if prompt states <em>mean</em> μ = 5 min, rate is <strong>λ = 1/μ = 0.2/min</strong>, so P(T &gt; t) = e<sup>−t/μ</sup>.</div></div></div>
</div>

<h4>Core formulas for the six pairs (Montgomery &amp; Runger)</h4>

<div class="formula"><span class="lbl">PAIR 1 · 1-SAMPLE z vs. t (MONTGOMERY 8.1–8.2, 9.2–9.3)</span>σ known (z): z₀ = (x̄ − μ₀) / (σ / √n) &nbsp;·&nbsp; CI: x̄ ± z<sub>α/2</sub> · (σ / √n)<br>σ unknown (t): t₀ = (x̄ − μ₀) / (s / √n) &nbsp;·&nbsp; CI: x̄ ± t<sub>α/2, n−1</sub> · (s / √n), &nbsp; df = n − 1</div>

<div class="formula"><span class="lbl">PAIR 2 · TWO-SAMPLE POOLED vs. UNPOOLED (MONTGOMERY 10.2, 10.6)</span>2 means equal σ² (pooled): s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²] / (n₁ + n₂ − 2), &nbsp; df = n₁ + n₂ − 2<br>t₀ = (x̄₁ − x̄₂ − Δ₀) / [s<sub>p</sub> · √(1/n₁ + 1/n₂)]<br>2 proportions TEST (pooled): p̂ = (X₁ + X₂) / (n₁ + n₂), &nbsp; z₀ = (p̂₁ − p̂₂) / √[p̂(1 − p̂)(1/n₁ + 1/n₂)]<br>2 proportions CI (UNPOOLED): (p̂₁ − p̂₂) ± z<sub>α/2</sub> · √[p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂]</div>

<div class="formula"><span class="lbl">PAIR 3 &amp; PAIR 5 · CONTINUITY CORRECTION (±0.5) &amp; TWO-SIDED P-VALUE (MONTGOMERY 4.6, 9.2)</span>Binomial → Normal (when np &gt; 5 and n(1 − p) &gt; 5): μ = np, &nbsp; σ = √[np(1 − p)]<br>P(X ≤ k) ≈ Φ((k + 0.5 − μ)/σ) &nbsp;·&nbsp; P(X &lt; k) = P(X ≤ k − 1) ≈ Φ((k − 0.5 − μ)/σ)<br>P(X ≥ k) ≈ 1 − Φ((k − 0.5 − μ)/σ) &nbsp;·&nbsp; P(X &gt; k) = P(X ≥ k + 1) ≈ 1 − Φ((k + 0.5 − μ)/σ)<br>Two-sided P-value (H₁: ≠): P-value = 2 · P(Z &gt; |z₀|) &nbsp;or&nbsp; 2 · P(T<sub>ν</sub> &gt; |t₀|)</div>

<div class="formula"><span class="lbl">PAIR 4 &amp; PAIR 6 · POISSON UNIT SCALING, EXPONENTIAL RATE &amp; REGRESSION df (MONTGOMERY 3.9, 4.8, 11.4, 11.8)</span>Poisson (new window t): λ<sub>new</sub> = λ<sub>base</sub> · (t<sub>new</sub> / t<sub>base</sub>), &nbsp; P(X = k) = e<sup>−λ</sup> · λ<sup>k</sup> / k!<br>Exponential (given mean μ): λ = 1 / μ, &nbsp; P(T &gt; t) = e<sup>−λt</sup> = e<sup>−t/μ</sup>, &nbsp; P(T ≤ t) = 1 − e<sup>−λt</sup><br>Simple linear regression (df = n − 2): t₀ = (β̂₁ − β₁,₀) / se(β̂₁), &nbsp; SS<sub>R</sub> = r² · SS<sub>T</sub>, &nbsp; σ̂² = SS<sub>E</sub> / (n − 2)</div>

<ul>
  <li><strong>Conditions to check before plugging in:</strong> Normal approximation requires <code>np &gt; 5</code> and <code>n(1 − p) &gt; 5</code> (for Poisson → Normal: <code>λ &gt; 5</code>). Two-proportion normal formulas require large samples (<code>n₁p̂₁, n₁(1 − p̂₁), n₂p̂₂, n₂(1 − p̂₂) ≥ 5</code>). Pooled 2-sample t requires independent normal samples with <em>equal population variances</em> (<code>σ₁² = σ₂²</code>); when variances are unequal, use Welch's SE <code>√(s₁²/n₁ + s₂²/n₂)</code> and round Welch degrees of freedom <code>ν</code> <strong>DOWN</strong> to the nearest integer per Montgomery 10.2 (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">Lesson 9.5</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">Lesson 9.6</a>).</li>
</ul>

<table>
  <thead><tr><th>Pair</th><th>English cue in FE prompt</th><th>Right choice</th><th>Classic wrong distractor</th></tr></thead>
  <tbody>
    <tr><td><strong>1. z vs. t</strong></td><td>"known standard deviation σ = …" vs. "sample standard deviation s = …"</td><td>z if σ known; t (df = n − 1) if only s</td><td>Using z<sub>0.025</sub> = 1.96 when n = 20 and only s is given</td></tr>
    <tr><td><strong>2. Pooled vs. unpooled</strong></td><td>"assume equal variances" / "test H₀: p₁ = p₂" vs. "construct CI for p₁ − p₂"</td><td>Pool s<sub>p</sub> (equal var); pool p̂ (test); <strong>do NOT pool</strong> (CI for p₁ − p₂)</td><td>Pooling p̂ inside a 2-proportion CI, or forgetting √ on s<sub>p</sub>²</td></tr>
    <tr><td><strong>3. 1-sided vs. 2-sided</strong></td><td>"exceeds / less than / at least" vs. "differs / not equal / same"</td><td>1-sided uses α (no ×2); 2-sided uses α/2 and P-value × 2</td><td>Forgetting ×2 on a two-sided P-value (literally option B in FE4 Q40/41!)</td></tr>
    <tr><td><strong>4. n vs. n − 1 / n − 2</strong></td><td>"sample variance", "1-sample t", "regression slope/intercept/ρ"</td><td>n − 1 (sample s², 1-sample t); n − 2 (regression β̂₀, β̂₁, ρ)</td><td>Using df = n − 1 for regression intercept or correlation test (FE4 Q48, PT3 Q14)</td></tr>
    <tr><td><strong>5. &lt; vs. ≤</strong></td><td>"fewer than k / less than k" vs. "at most k / no more than k"</td><td>Discrete: &lt; k stops at k − 1 (CC: k − 0.5); ≤ k includes k (CC: k + 0.5)</td><td>Treating "greater than 25 and smaller than 35" as [25, 35] or [24.5, 35.5]</td></tr>
    <tr><td><strong>6. λ unit / Exp μ</strong></td><td>"per hour … in 15 minutes" / "exponential with mean 5 minutes"</td><td>Scale λ to 15 min; set λ = 1/5 = 0.2 for Exponential</td><td>Leaving λ = 12/hr for 15 min, or writing e<sup>−5t</sup> instead of e<sup>−t/5</sup></td></tr>
  </tbody>
</table>

<h3>6. Fast conceptual questions: parameters vs statistics, study types, and Type I/II errors</h3>
<p>Every FE contains a rich cluster of pure conceptual questions that take <strong>20–30 seconds</strong> each — zero calculator required — yet students still lose easy points by confusing two English words. Master these four conceptual anchors for Pass 1:</p>

<h4>Anchor A — Parameter vs. Statistic &amp; Population vs. Sample (Montgomery 1.2)</h4>
<ul>
  <li><strong>Memory hook P–P and S–S:</strong> <strong>P</strong>opulation → <strong>P</strong>arameter (fixed truth about the entire group: <code>μ, σ, σ², p, β₀, β₁, ρ</code>). <strong>S</strong>ample → <strong>S</strong>tatistic (computed from the observed subset: <code>x̄, s, s², p̂, β̂₀, β̂₁, r</code>).</li>
  <li><strong>English cues:</strong> "all ovens produced by the manufacturer" = <strong>population</strong>; "the 42 ovens measured" = <strong>sample</strong>; "summarizing employee characteristics of one firm" = <strong>descriptive statistics</strong> (just describing the collected group); "using a sample of 42 ovens to conclude about all ovens" = <strong>inferential statistics</strong>.</li>
</ul>

<h4>Anchor B — Three data-collection study types (Montgomery 1.2; <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">Lesson 1.2</a>)</h4>
<ul>
  <li><strong>Retrospective study (nghiên cứu hồi cứu):</strong> Looks backward at <em>historical records</em> already collected in the past (e.g., 1918 flu casualty archives, last year's server logs). Fast and cheap, but prone to missing data and confounding.</li>
  <li><strong>Observational study (nghiên cứu quan sát):</strong> Observes subjects in their <em>natural environment</em> right now <em>without</em> assigning treatments or interfering (e.g., watching how shoppers choose aisles). Cannot cleanly prove cause-and-effect.</li>
  <li><strong>Designed experiment (thí nghiệm thiết kế):</strong> Actively exposes subjects to controlled <em>treatments</em> (e.g., random A/B split of users to checkout UI A vs. UI B) and records outcomes. The gold standard for establishing <strong>causation</strong>.</li>
</ul>

<h4>Anchor C — Type I error (α), Type II error (β), Power (1 − β), and P-value / CI wording (Montgomery 8.1, 9.1; <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">Lesson 8.2</a>)</h4>
<table>
  <thead><tr><th>Your decision / Reality</th><th>H₀ is TRUE (innocent / no effect)</th><th>H₀ is FALSE (guilty / real effect)</th></tr></thead>
  <tbody>
    <tr><td><strong>Reject H₀</strong></td><td><strong>Type I error</strong> (false positive) · Probability = <strong>α</strong> (significance level)</td><td><strong>Correct decision!</strong> · Probability = <strong>1 − β (Power)</strong></td></tr>
    <tr><td><strong>Fail to reject H₀</strong></td><td><strong>Correct decision!</strong> · Probability = <strong>1 − α</strong></td><td><strong>Type II error</strong> (false negative) · Probability = <strong>β</strong></td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Wording traps the FE loves:</strong>
    (1) Never say <em>"accept H₀"</em> — always say <em>"fail to reject H₀"</em> (insufficient evidence).
    (2) <strong>P-value</strong> is the probability of seeing a test statistic at least as extreme as yours <em>assuming H₀ is true</em> — it is <strong>NOT</strong> the probability that H₀ is true!
    (3) If a 95% CI is <code>(0.438, 0.642)</code> and the prompt asks "Is p = 0.60?", the correct wording is <em>"Maybe — 0.60 is a believable/plausible value"</em>, NOT "Yes, we are 90%/95% sure p = 0.60".
    (4) For fixed <code>n</code>, lowering <code>α</code> increases <code>β</code>; increasing sample size <code>n</code> reduces <strong>both</strong> errors (increases power <code>1 − β</code>).</li>
</ul>

<h4>Anchor D — Quick-fire conceptual checklist for Ch 2–11</h4>
<ul>
  <li><strong>Mutually exclusive vs. Independent:</strong> If <code>P(A) &gt; 0</code> and <code>P(B) &gt; 0</code>, mutually exclusive (<code>P(A ∩ B) = 0</code>) implies <strong>dependent</strong> — they can NEVER be both!</li>
  <li><strong>Continuous RV:</strong> Measurement (height, time, weight) takes uncountably infinite values; <code>P(X = c) = 0</code>; <code>f(x)</code> is a density (can exceed 1!) and <strong>does NOT equal</strong> <code>P(X = x)</code>.</li>
  <li><strong>Box plot &amp; quartiles:</strong> <code>Q₂</code> = 50th percentile = median; <code>Q₁</code> has ~75% of data <em>above</em> it (not 25% above!); neither median nor quartiles must appear literally in the raw dataset (e.g., average of two middle values when <code>n</code> is even).</li>
  <li><strong>CLT:</strong> <code>E(X̄) = μ</code> always; <code>SD(X̄) = σ/√n</code> (NOT <code>σ</code>!); shape is approximately normal for large <code>n</code> regardless of population shape (or exact normal for any <code>n</code> if the population is normal).</li>
  <li><strong>Simple linear regression:</strong> Residuals are <code>e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub></code>; OLS minimizes <strong>SS<sub>E</sub></strong> (Error sum of squares); slope <code>β̂₁</code> = predicted change in Y per 1-unit increase in X; Y and X can have completely different units; <code>r</code> measures <em>linear</em> strength only and does not prove causation.</li>
</ul>

<h3>✍ Worked examples by hand</h3>
<p>Work through these four exam-grade problems in increasing Pass 1 → Pass 3 difficulty. On every single one, practice the full FE habit: <strong>read keywords → estimate/bound → compute step by step → verify with Python</strong>.</p>

<h4>Example 1 (Pass 1/2 — Ch 3 &amp; Ch 4: Poisson unit conversion, &lt; vs. ≤, and Exponential μ vs. λ)</h4>
<p><strong>Problem:</strong> On <code>cuongthai.com</code> <em>(synthetic illustrative numbers)</em>, backend timeout errors follow a Poisson process at an average rate of <strong>12 errors per hour</strong>.<br>
(a) Find the probability that <strong>at most 2</strong> timeout errors occur during a randomly chosen <strong>15-minute</strong> window.<br>
(b) The waiting time <code>T</code> (in minutes) between two consecutive timeout errors follows an exponential distribution with mean <strong>μ = 5 minutes</strong>. Find the probability that you wait <strong>more than 8 minutes</strong> for the next error.</p>

<p><strong>Step 1 — Keywords &amp; fast estimation:</strong><br>
- Part (a): "Poisson", "12 per hour", "15-minute window" ⇒ <strong>MUST convert λ</strong>! "at most 2" ⇒ <code>P(X ≤ 2)</code> (includes 0, 1, 2 — NOT <code>&lt; 2</code>). With mean 3, seeing ≤ 2 is slightly under half ⇒ expect roughly 0.40–0.45.<br>
- Part (b): "exponential", "mean μ = 5 minutes" ⇒ <strong>λ = 1/5 = 0.2 per minute</strong> (NOT λ = 5!). "more than 8 minutes" ⇒ <code>P(T &gt; 8) = e<sup>−λ·8</sup></code>. Since 8 &gt; 5, survival must be below <code>e<sup>−1</sup> ≈ 0.37</code> ⇒ expect roughly 0.20.</p>

<p><strong>Step 2 — Calculation by hand:</strong><br>
- Part (a): Convert rate to 15 minutes (= 0.25 hour): <code>λ<sub>15</sub> = 12 · (15 / 60) = 3.0</code>.<br>
- <code>P(X ≤ 2) = P(X = 0) + P(X = 1) + P(X = 2) = e<sup>−3</sup> · (3<sup>0</sup>/0! + 3<sup>1</sup>/1! + 3<sup>2</sup>/2!)</code><br>
- <code>= e<sup>−3</sup> · (1 + 3 + 4.5) = 8.5 · e<sup>−3</sup> ≈ 8.5 · 0.049787 ≈ <strong>0.4232</strong></code>.<br>
- <em>Distractor check:</em> Misreading "at most 2" as <code>P(X &lt; 2) = P(X ≤ 1)</code> gives <code>4·e<sup>−3</sup> = 0.1991</code>; forgetting to convert λ (using λ = 12) gives <code>0.0005</code>!<br>
- Part (b): <code>λ = 1 / μ = 1 / 5 = 0.2</code> errors/min.<br>
- <code>P(T &gt; 8) = e<sup>−0.2 · 8</sup> = e<sup>−1.6</sup> ≈ <strong>0.2019</strong></code>.<br>
- <em>Distractor check:</em> Computing <code>1 − e<sup>−1.6</sup> = 0.7981</code> answers <code>P(T ≤ 8)</code> (opposite tail); plugging <code>λ = 5</code> gives <code>e<sup>−40</sup> ≈ 0.0000</code>.</p>

<p><strong>Conclusion:</strong> There is a <strong>42.32%</strong> chance of seeing at most 2 timeouts in 15 minutes, and a <strong>20.19%</strong> chance of waiting longer than 8 minutes for the next timeout.</p>

<pre><code class="language-python">import math
from tk import poisson_pmf, poisson_cdf

print("=== EXAMPLE 1: POISSON UNIT CONVERSION &amp; EXPONENTIAL MEAN vs LAMBDA ===")

# Part (a): 12 timeout errors per hour -&gt; 15-minute window (0.25 hour)
lam_hour = 12.0
lam_15min = lam_hour * (15.0 / 60.0)
p_le_2 = poisson_cdf(2, lam_15min)
p_lt_2 = poisson_cdf(1, lam_15min)          # Trap 1: P(X &lt; 2) = P(X &lt;= 1)
p_wrong_unit = poisson_cdf(2, lam_hour)     # Trap 2: forgot to convert lambda

print(f"(a) Converted lambda (15 min)        = {lam_15min:.4f}")
print(f"(a) P(X &lt;= 2) [correct]              = {p_le_2:.4f}")
print(f"(a) P(X &lt; 2) = P(X &lt;= 1) [trap &lt;]    = {p_lt_2:.4f}")
print(f"(a) P(X &lt;= 2) with lam=12 [trap unit]= {p_wrong_unit:.4f}")

# Part (b): Exponential inter-arrival time, mean mu = 5 min -&gt; lambda = 1/5 = 0.2/min
mu_exp = 5.0
lam_exp = 1.0 / mu_exp
p_gt_8 = math.exp(-lam_exp * 8.0)
p_le_8 = 1.0 - p_gt_8                       # Trap 1: computed P(T &lt;= 8) instead of &gt; 8
p_wrong_lam = math.exp(-mu_exp * 8.0)       # Trap 2: used mu=5 as lambda

print(f"(b) Exponential rate lambda = 1/mu   = {lam_exp:.4f} per min")
print(f"(b) P(T &gt; 8) [correct]               = {p_gt_8:.4f}")
print(f"(b) P(T &lt;= 8) [trap direction]       = {p_le_8:.4f}")
print(f"(b) exp(-5 * 8) [trap mu as lambda]  = {p_wrong_lam:.4f}")</code></pre>
<div class="out">=== EXAMPLE 1: POISSON UNIT CONVERSION &amp; EXPONENTIAL MEAN vs LAMBDA ===
(a) Converted lambda (15 min)        = 3.0000
(a) P(X &lt;= 2) [correct]              = 0.4232
(a) P(X &lt; 2) = P(X &lt;= 1) [trap &lt;]    = 0.1991
(a) P(X &lt;= 2) with lam=12 [trap unit]= 0.0005
(b) Exponential rate lambda = 1/mu   = 0.2000 per min
(b) P(T &gt; 8) [correct]               = 0.2019
(b) P(T &lt;= 8) [trap direction]       = 0.7981
(b) exp(-5 * 8) [trap mu as lambda]  = 0.0000</div>

<h4>Example 2 (Pass 2 — Ch 4 &amp; Ch 6: Normal approximation ±0.5 with strict &lt; and sampling distribution of X̄)</h4>
<p><strong>Problem:</strong><br>
(a) A packet-testing pipeline has a defective rate of <strong>p = 0.12</strong>. If <strong>n = 250</strong> packets are inspected independently, use the normal approximation with continuity correction to find the probability that the number of defective packets <code>X</code> is <strong>greater than 25 and less than 35</strong> (i.e., <code>P(25 &lt; X &lt; 35)</code>).<br>
(b) API response latency is normally distributed with <strong>μ = 180 ms</strong> and <strong>σ = 24 ms</strong>. A random sample of <strong>n = 36</strong> requests is measured. Find <code>P(X̄ &gt; 186)</code>.</p>

<p><strong>Step 1 — Keywords &amp; fast estimation:</strong><br>
- Part (a): Discrete binomial <code>X ~ B(250, 0.12)</code>; check <code>np = 30 &gt; 5</code> and <code>n(1 − p) = 220 &gt; 5</code> ✓. Strict inequalities <code>25 &lt; X &lt; 35</code> mean integer values <strong>26 to 34</strong> ⇒ continuity correction covers <strong>[25.5, 34.5]</strong> (symmetric around μ = 30, distance 4.5 ≈ 0.88σ ⇒ expect slightly less than 68%, around 0.62).<br>
- Part (b): Asks about the <strong>sample mean X̄</strong> (NOT a single request!) ⇒ divide σ by <code>√36 = 6</code> ⇒ <code>SE = 4</code> ms. Distance is <code>+6 ms = +1.5σ</code> ⇒ by the 68–95–99.7 rule, right tail MUST lie between 0.023 and 0.16 (≈ 0.067).</p>

<p><strong>Step 2 — Calculation by hand:</strong><br>
- Part (a): <code>μ = np = 250 · 0.12 = 30.0</code>, <code>σ = √(250 · 0.12 · 0.88) = √26.4 ≈ 5.1381</code>.<br>
- <code>z<sub>lo</sub> = (25.5 − 30) / 5.1381 = −4.5 / 5.1381 ≈ −0.8758</code> (table 2-dec: <code>−0.88</code>).<br>
- <code>z<sub>hi</sub> = (34.5 − 30) / 5.1381 = +4.5 / 5.1381 ≈ +0.8758</code> (table 2-dec: <code>+0.88</code>).<br>
- Using exact Python z: <code>Φ(0.8758) − Φ(−0.8758) ≈ <strong>0.6189</strong></code> (matches exact binomial <code>0.6191</code> to within 0.0002!).<br>
- <em>Table-rounding note:</em> Rounding <code>z</code> to 2 decimals per Montgomery's z-table (<code>±0.88</code>) gives <code>Φ(0.88) − Φ(−0.88) = 0.8106 − 0.1894 = 0.6212</code> (Python on ±0.88 gives <code>0.6211</code>). On an FE question that supplies <code>P(Z &lt; 0.88) = 0.8106</code>, pick the choice matching the table-rounded value (<code>0.621</code>) — do NOT wrongly pick "None of the other choices" over a 0.002 table-rounding difference!<br>
- <em>Distractor check:</em> Skipping continuity correction (using 25 to 35) jumps to <code>0.6695</code> (error &gt; 0.05); misreading <code>&lt;</code> as <code>≤</code> (24.5 to 35.5) jumps to <code>0.7156</code> (error ~0.10).<br>
- Part (b): <code>SE(X̄) = σ / √n = 24 / √36 = 24 / 6 = 4.0</code>.<br>
- <code>z = (186 − 180) / 4.0 = 1.50</code>.<br>
- <code>P(X̄ &gt; 186) = 1 − Φ(1.50) = 1 − 0.9332 = <strong>0.0668</strong></code>.<br>
- <em>Distractor check:</em> Forgetting <code>√n</code> gives <code>z = 6/24 = 0.25</code> ⇒ <code>0.4013</code> (instantly ruled out by our 68–95–99.7 estimate!).</p>

<p><strong>Conclusion:</strong> The normal approximation with continuity correction gives <strong>0.6189</strong> (or <strong>0.6211</strong> using 2-decimal z-table), and the probability that the 36-request mean latency exceeds 186 ms is <strong>0.0668</strong>.</p>

<pre><code class="language-python">import math
from tk import binom_pmf, z_cdf

print("=== EXAMPLE 2: NORMAL APPROXIMATION (+/-0.5) &amp; SAMPLING DISTRIBUTION OF Xbar ===")

# Part (a): X ~ Binomial(n=250, p=0.12), find P(25 &lt; X &lt; 35) = P(26 &lt;= X &lt;= 34)
n, p = 250, 0.12
mu = n * p
sigma = math.sqrt(n * p * (1.0 - p))

# Exact binomial sum for k = 26..34
p_exact = sum(binom_pmf(k, n, p) for k in range(26, 35))

# Normal approximation WITH continuity correction: 25.5 to 34.5
z_lo_exact = (25.5 - mu) / sigma
z_hi_exact = (34.5 - mu) / sigma
p_cc_exact = z_cdf(z_hi_exact) - z_cdf(z_lo_exact)

# Table-rounded z to 2 decimal places (Montgomery z-table: -0.88 and +0.88)
z_lo_tab = round(z_lo_exact, 2)
z_hi_tab = round(z_hi_exact, 2)
p_cc_tab = z_cdf(z_hi_tab) - z_cdf(z_lo_tab)

# Traps: (1) no continuity correction (25 to 35); (2) treated &lt; as &lt;= (24.5 to 35.5)
p_no_cc = z_cdf((35.0 - mu) / sigma) - z_cdf((25.0 - mu) / sigma)
p_wrong_ineq = z_cdf((35.5 - mu) / sigma) - z_cdf((24.5 - mu) / sigma)

print(f"(a) mu = {mu:.4f}, sigma = {sigma:.4f}")
print(f"(a) Exact Binomial P(26 &lt;= X &lt;= 34)       = {p_exact:.4f}")
print(f"(a) z_lo = {z_lo_exact:.4f} (tab {z_lo_tab:.2f}), z_hi = {z_hi_exact:.4f} (tab {z_hi_tab:.2f})")
print(f"(a) Normal approx + CC (Python exact)     = {p_cc_exact:.4f}")
print(f"(a) Normal approx + CC (2-dec z-table)    = {p_cc_tab:.4f}")
print(f"(a) Trap 1: no continuity correction      = {p_no_cc:.4f}")
print(f"(a) Trap 2: misread &lt; as &lt;= (24.5..35.5)  = {p_wrong_ineq:.4f}")

# Part (b): API latency ~ N(180, sigma=24), sample n=36 -&gt; P(Xbar &gt; 186)
mu_b, sigma_b, n_b = 180.0, 24.0, 36
se_b = sigma_b / math.sqrt(n_b)
z_b = (186.0 - mu_b) / se_b
p_gt_186 = 1.0 - z_cdf(z_b)

# Trap: forgot sqrt(n)
z_b_trap = (186.0 - mu_b) / sigma_b
p_b_trap = 1.0 - z_cdf(z_b_trap)

print(f"(b) SE(Xbar) = {se_b:.4f}, z = {z_b:.4f}")
print(f"(b) P(Xbar &gt; 186) [correct]               = {p_gt_186:.4f}")
print(f"(b) P(X &gt; 186) [trap forgot sqrt(n)]      = {p_b_trap:.4f} (z={z_b_trap:.4f})")</code></pre>
<div class="out">=== EXAMPLE 2: NORMAL APPROXIMATION (+/-0.5) &amp; SAMPLING DISTRIBUTION OF Xbar ===
(a) mu = 30.0000, sigma = 5.1381
(a) Exact Binomial P(26 &lt;= X &lt;= 34)       = 0.6191
(a) z_lo = -0.8758 (tab -0.88), z_hi = 0.8758 (tab 0.88)
(a) Normal approx + CC (Python exact)     = 0.6189
(a) Normal approx + CC (2-dec z-table)    = 0.6211
(a) Trap 1: no continuity correction      = 0.6695
(a) Trap 2: misread &lt; as &lt;= (24.5..35.5)  = 0.7156
(b) SE(Xbar) = 4.0000, z = 1.5000
(b) P(Xbar &gt; 186) [correct]               = 0.0668
(b) P(X &gt; 186) [trap forgot sqrt(n)]      = 0.4013 (z=0.2500)</div>

<h4>Example 3 (Pass 2/3 — Ch 8 &amp; Ch 9: Two proportions — POOLED test vs. UNPOOLED CI + midpoint check)</h4>
<p><strong>Problem:</strong> In a signup-button A/B test on <code>cuongthai.com</code> <em>(synthetic illustrative numbers)</em>, Version A gets <strong>X₁ = 52</strong> signups out of <strong>n₁ = 200</strong> visitors, and Version B gets <strong>X₂ = 45</strong> signups out of <strong>n₂ = 250</strong> visitors.<br>
(a) Test <code>H₀: p₁ = p₂</code> vs. <code>H₁: p₁ ≠ p₂</code> at <code>α = 0.05</code>: compute the test statistic <code>z₀</code> and the two-sided P-value.<br>
(b) Construct a <strong>95% two-sided confidence interval</strong> for <code>p₁ − p₂</code> (let <code>z<sub>0.025</sub> = 1.96</code>).</p>

<p><strong>Step 1 — Keywords &amp; fast estimation:</strong><br>
- <code>p̂₁ = 52 / 200 = 0.2600</code>, <code>p̂₂ = 45 / 250 = 0.1800</code>, difference <code>p̂₁ − p̂₂ = +0.0800</code> (positive ⇒ <code>z₀</code> MUST be positive, and the CI midpoint MUST be <code>0.0800</code>!).<br>
- Part (a) is a <strong>hypothesis test of H₀: p₁ = p₂</strong> ⇒ <strong>MUST POOL p̂</strong> (between 0.18 and 0.26), and <code>H₁: ≠</code> ⇒ <strong>multiply tail probability by 2</strong>.<br>
- Part (b) is a <strong>confidence interval for p₁ − p₂</strong> ⇒ <strong>MUST NOT POOL</strong>!</p>

<p><strong>Step 2 — Calculation by hand:</strong><br>
- Part (a) Pooled test:<br>
  - <code>p̂ = (52 + 45) / (200 + 250) = 97 / 450 ≈ 0.2156</code> (sanity check: strictly between 0.18 and 0.26 ✓).<br>
  - <code>SE<sub>pool</sub> = √[0.21556 · 0.78444 · (1/200 + 1/250)] = √(0.16909 · 0.009) ≈ 0.0390</code>.<br>
  - <code>z₀ = (0.26 − 0.18) / 0.03901 ≈ <strong>+2.0507</strong></code>.<br>
  - Two-sided P-value = <code>2 · P(Z &gt; 2.0507) ≈ 2 · 0.02015 = <strong>0.0403</strong></code>.<br>
  - Since <code>P-value = 0.0403 &lt; 0.05</code> (equivalently <code>|2.0507| &gt; 1.96</code>), <strong>reject H₀</strong>.<br>
  - <em>Distractor check:</em> Forgetting ×2 yields <code>0.0201</code>; using unpooled SE inside the test yields <code>z₀ = 2.0304</code>.<br>
- Part (b) Unpooled 95% CI:<br>
  - <code>SE<sub>unpool</sub> = √[0.26(0.74)/200 + 0.18(0.82)/250] = √(0.000962 + 0.0005904) = √0.0015524 ≈ 0.0394</code>.<br>
  - <code>ME = 1.96 · 0.03940 ≈ 0.0772</code>.<br>
  - 95% CI = <code>0.0800 ± 0.0772 = <strong>(0.0028, 0.1572)</strong></code>.<br>
  - <em>Sanity checks:</em> Midpoint <code>(0.0028 + 0.1572) / 2 = 0.0800 = p̂₁ − p̂₂</code> ✓. Moreover, <code>0</code> lies <strong>outside</strong> <code>(0.0028, 0.1572)</code>, agreeing 100% with rejecting <code>H₀</code> at <code>α = 0.05</code>!</p>

<p><strong>Conclusion:</strong> At <code>α = 0.05</code>, there is statistically significant evidence that the two signup proportions differ (<code>z₀ = 2.0507</code>, <code>P = 0.0403</code>), and the 95% CI for <code>p₁ − p₂</code> is <strong>(0.0028, 0.1572)</strong>.</p>

<pre><code class="language-python">import math
from tk import z_cdf, z_ppf

print("=== EXAMPLE 3: TWO PROPORTIONS (POOLED TEST vs UNPOOLED CI) ===")

n1, x1 = 200, 52
n2, x2 = 250, 45
p1 = x1 / n1
p2 = x2 / n2
diff = p1 - p2

# Part (a): Two-sided hypothesis test H0: p1 = p2 (MUST POOL)
p_pool = (x1 + x2) / (n1 + n2)
se_pool = math.sqrt(p_pool * (1.0 - p_pool) * (1.0 / n1 + 1.0 / n2))
z0 = diff / se_pool
pval_two = 2.0 * (1.0 - z_cdf(abs(z0)))
pval_one_trap = 1.0 - z_cdf(abs(z0))

# Trap: unpooled SE used inside hypothesis test
se_unpool = math.sqrt(p1 * (1.0 - p1) / n1 + p2 * (1.0 - p2) / n2)
z0_unpool_trap = diff / se_unpool

print(f"(a) p1_hat = {p1:.4f}, p2_hat = {p2:.4f}, diff = {diff:.4f}")
print(f"(a) Pooled p_hat = {p_pool:.4f}, SE_pool = {se_pool:.4f}")
print(f"(a) z0 (pooled, correct)              = {z0:.4f}")
print(f"(a) Two-sided P-value (x2, correct)   = {pval_two:.4f}")
print(f"(a) One-sided P-value [trap no x2]    = {pval_one_trap:.4f}")
print(f"(a) z0 (unpooled) [trap wrong SE]     = {z0_unpool_trap:.4f}")

# Part (b): 95% two-sided CI for p1 - p2 (MUST NOT POOL)
z_crit_exact = z_ppf(0.975)
z_crit_tab = 1.96
lo_exact = diff - z_crit_exact * se_unpool
hi_exact = diff + z_crit_exact * se_unpool
lo_tab = diff - z_crit_tab * se_unpool
hi_tab = diff + z_crit_tab * se_unpool

# Trap: used pooled SE for CI
lo_pool_trap = diff - z_crit_tab * se_pool
hi_pool_trap = diff + z_crit_tab * se_pool

print(f"(b) Unpooled SE = {se_unpool:.4f}")
print(f"(b) 95% CI (z=1.96 table)             = ({lo_tab:.4f}, {hi_tab:.4f})")
print(f"(b) 95% CI (z=1.9600 exact)           = ({lo_exact:.4f}, {hi_exact:.4f})")
print(f"(b) Midpoint check (L+U)/2            = {(lo_tab + hi_tab) / 2.0:.4f}")
print(f"(b) Trap: pooled SE CI                = ({lo_pool_trap:.4f}, {hi_pool_trap:.4f})")</code></pre>
<div class="out">=== EXAMPLE 3: TWO PROPORTIONS (POOLED TEST vs UNPOOLED CI) ===
(a) p1_hat = 0.2600, p2_hat = 0.1800, diff = 0.0800
(a) Pooled p_hat = 0.2156, SE_pool = 0.0390
(a) z0 (pooled, correct)              = 2.0507
(a) Two-sided P-value (x2, correct)   = 0.0403
(a) One-sided P-value [trap no x2]    = 0.0201
(a) z0 (unpooled) [trap wrong SE]     = 2.0304
(b) Unpooled SE = 0.0394
(b) 95% CI (z=1.96 table)             = (0.0028, 0.1572)
(b) 95% CI (z=1.9600 exact)           = (0.0028, 0.1572)
(b) Midpoint check (L+U)/2            = 0.0800
(b) Trap: pooled SE CI                = (0.0035, 0.1565)</div>

<h4>Example 4 (Pass 3 heavy FE — Ch 9 &amp; Ch 10: Pooled vs. Welch t-test &amp; Regression Summary Output)</h4>
<p><strong>Problem:</strong><br>
(a) Two server clusters handle independent batches of requests: Cluster 1 has <code>n₁ = 16, x̄₁ = 42.5 ms, s₁ = 4.8 ms</code>; Cluster 2 has <code>n₂ = 20, x̄₂ = 46.2 ms, s₂ = 5.4 ms</code>. Assume normal populations with <strong>equal variances</strong>. Find the pooled standard deviation <code>s<sub>p</sub></code>, test statistic <code>t₀</code> for <code>H₀: μ₁ = μ₂</code> vs. <code>H₁: μ₁ ≠ μ₂</code>, and bound the two-sided P-value from the t-table (then compare with Welch's t if variances were unequal).<br>
(b) A simple linear regression on <strong>n = 18</strong> observations gives computer summary output: slope <code>β̂₁ = 1.42</code>, <code>se(β̂₁) = 0.40</code>, total sum of squares <code>SS<sub>T</sub> = 840</code>, and correlation <code>r = 0.65</code>. Find the test statistic <code>t₀</code> and degrees of freedom for testing <code>H₀: β₁ = 0.5</code> vs. <code>H₁: β₁ &gt; 0.5</code> (at <code>α = 0.05</code>), and compute <code>SS<sub>R</sub></code>, <code>SS<sub>E</sub></code>, and <code>σ̂²</code>.</p>

<p><strong>Step 1 — Keywords &amp; fast estimation:</strong><br>
- Part (a): "equal variances" ⇒ pooled t with <code>df = 16 + 20 − 2 = 34</code>; <code>s<sub>p</sub></code> MUST sit between <code>4.8</code> and <code>5.4</code> (closer to 5.4 since <code>n₂ &gt; n₁</code>); since <code>x̄₁ − x̄₂ = −3.7 &lt; 0</code>, <code>t₀</code> MUST be negative!<br>
- Part (b): Notice <code>H₀: β₁ = 0.5</code> (<strong>NOT 0!</strong>) — you CANNOT copy the default <code>t Stat = 1.42/0.40 = 3.55</code> from Excel! Also <code>df = n − 2 = 16</code> (NOT 17!), and <code>SS<sub>R</sub> = r² · SS<sub>T</sub></code> (square <code>r</code> first ⇒ <code>0.65² ≈ 0.42</code>, so <code>SS<sub>R</sub></code> must be around 355, NOT <code>0.65 × 840 = 546</code>!).</p>

<p><strong>Step 2 — Calculation by hand:</strong><br>
- Part (a) Pooled t:<br>
  - <code>df = 16 + 20 − 2 = 34</code>.<br>
  - <code>s<sub>p</sub>² = [15 · (4.8)² + 19 · (5.4)²] / 34 = [15 · 23.04 + 19 · 29.16] / 34 = (345.6 + 554.04) / 34 = 899.64 / 34 = 26.4600</code>.<br>
  - <code>s<sub>p</sub> = √26.4600 ≈ <strong>5.1439</strong></code> (sanity check: strictly between 4.8 and 5.4 ✓).<br>
  - <code>SE = 5.1439 · √(1/16 + 1/20) = 5.1439 · √0.1125 ≈ 1.7253</code>.<br>
  - <code>t₀ = (42.5 − 46.2) / 1.7253 = −3.7 / 1.7253 ≈ <strong>−2.1445</strong></code>.<br>
  - Table bound at <code>df = 34</code>: <code>t<sub>0.025,34</sub> = 2.0322 &lt; |−2.1445| &lt; t<sub>0.01,34</sub> = 2.4411</code> ⇒ one-tail area ∈ (0.01, 0.025) ⇒ two-sided <strong>P-value ∈ (0.02, 0.05)</strong> (exact Python: <code>0.0392</code>) ⇒ <strong>reject H₀</strong> at α = 0.05.<br>
  - <em>Comparison if variances unequal (Welch):</em> <code>ν = (4.8²/16 + 5.4²/20)² / [(4.8²/16)²/15 + (5.4²/20)²/19] = 33.5772 → df = 33</code> (rounded DOWN per Montgomery), <code>t₀ = −2.1735</code>, <code>P = 0.0370</code>.<br>
- Part (b) Regression summary:<br>
  - <code>df = n − 2 = 18 − 2 = <strong>16</strong></code>.<br>
  - <code>t₀ = (1.42 − 0.50) / 0.40 = 0.92 / 0.40 = <strong>2.3000</strong></code>.<br>
  - Compare with one-sided critical value <code>t<sub>0.05,16</sub> = 1.7459</code>: <code>2.3000 &gt; 1.7459</code> (exact one-sided <code>P = 0.0176 &lt; 0.05</code>) ⇒ <strong>reject H₀</strong>.<br>
  - <code>R² = r² = 0.65² = 0.4225</code> ⇒ <code>SS<sub>R</sub> = 0.4225 · 840 = <strong>354.9000</strong></code>.<br>
  - <code>SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> = 840 − 354.9 = <strong>485.1000</strong></code> ⇒ <code>σ̂² = SS<sub>E</sub> / (n − 2) = 485.1 / 16 ≈ <strong>30.3187</strong></code> (exact fraction 30.31875; floating-point display rounds to 30.3187).</p>

<p><strong>Conclusion:</strong> Cluster 1 and Cluster 2 differ significantly (pooled <code>s<sub>p</sub> = 5.1439</code>, <code>t₀ = −2.1445</code>, <code>P = 0.0392</code>). In the regression, the slope significantly exceeds 0.5 (<code>t₀ = 2.3000</code>, <code>df = 16</code>), and 42.25% of total variation (<code>SS<sub>R</sub> = 354.9</code>) is explained by the linear model.</p>

<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

print("=== EXAMPLE 4: TWO-SAMPLE t (POOLED vs WELCH) &amp; REGRESSION SUMMARY ===")

# Part (a): Two server clusters
n1, x1, s1 = 16, 42.5, 4.8
n2, x2, s2 = 20, 46.2, 5.4

# Case 1: Equal variances assumed (pooled t)
df_pool = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_pool
sp = math.sqrt(sp2)
se_pool = sp * math.sqrt(1.0 / n1 + 1.0 / n2)
t0_pool = (x1 - x2) / se_pool
p_pool = 2.0 * (1.0 - t_cdf(abs(t0_pool), df_pool))
t_crit_025 = t_ppf(0.975, df_pool)
t_crit_01 = t_ppf(0.99, df_pool)

# Case 2: Unequal variances (Welch t, Montgomery rounds df DOWN)
se_welch = math.sqrt(s1**2 / n1 + s2**2 / n2)
t0_welch = (x1 - x2) / se_welch
num_v = (s1**2 / n1 + s2**2 / n2) ** 2
den_v = (s1**2 / n1) ** 2 / (n1 - 1) + (s2**2 / n2) ** 2 / (n2 - 1)
v_exact = num_v / den_v
df_welch = math.floor(v_exact)
p_welch = 2.0 * (1.0 - t_cdf(abs(t0_welch), df_welch))

print(f"(a) Pooled: df = {df_pool}, sp2 = {sp2:.4f}, sp = {sp:.4f}")
print(f"(a) Pooled: SE = {se_pool:.4f}, t0 = {t0_pool:.4f}, P-val (2-sided) = {p_pool:.4f}")
print(f"(a) Table bounds (df=34): t_0.025 = {t_crit_025:.4f}, t_0.01 = {t_crit_01:.4f}")
print(f"(a) Welch:  v_exact = {v_exact:.4f} -&gt; df = {df_welch}, t0 = {t0_welch:.4f}, P-val = {p_welch:.4f}")

# Part (b): Simple linear regression summary output
n_reg = 18
b1_hat = 1.42
se_b1 = 0.40
b1_0 = 0.50
sst = 840.0
r = 0.65

df_reg = n_reg - 2
t0_reg = (b1_hat - b1_0) / se_b1
t_crit_reg = t_ppf(0.95, df_reg)
p_reg_one = 1.0 - t_cdf(t0_reg, df_reg)
t0_default_trap = b1_hat / se_b1             # Trap: used default H0: beta1 = 0

r2 = r ** 2
ssr = r2 * sst
sse = sst - ssr
sigma2_hat = sse / df_reg
ssr_trap_no_sq = r * sst                     # Trap: forgot to square r

print(f"(b) Regression df = n - 2 = {df_reg}")
print(f"(b) t0 for H0: beta1 = 0.5            = {t0_reg:.4f} (crit t_0.05,16 = {t_crit_reg:.4f})")
print(f"(b) One-sided P-value                 = {p_reg_one:.4f}")
print(f"(b) Trap: default t Stat (beta1 = 0)  = {t0_default_trap:.4f}")
print(f"(b) R2 = {r2:.4f}, SSR = {ssr:.4f}, SSE = {sse:.4f}, sigma2_hat = {sigma2_hat:.4f}")
print(f"(b) Trap: r * SST (forgot square)     = {ssr_trap_no_sq:.4f}")</code></pre>
<div class="out">=== EXAMPLE 4: TWO-SAMPLE t (POOLED vs WELCH) &amp; REGRESSION SUMMARY ===
(a) Pooled: df = 34, sp2 = 26.4600, sp = 5.1439
(a) Pooled: SE = 1.7253, t0 = -2.1445, P-val (2-sided) = 0.0392
(a) Table bounds (df=34): t_0.025 = 2.0322, t_0.01 = 2.4411
(a) Welch:  v_exact = 33.5772 -&gt; df = 33, t0 = -2.1735, P-val = 0.0370
(b) Regression df = n - 2 = 16
(b) t0 for H0: beta1 = 0.5            = 2.3000 (crit t_0.05,16 = 1.7459)
(b) One-sided P-value                 = 0.0176
(b) Trap: default t Stat (beta1 = 0)  = 3.5500
(b) R2 = 0.4225, SSR = 354.9000, SSE = 485.1000, sigma2_hat = 30.3187
(b) Trap: r * SST (forgot square)     = 546.0000</div>

<h3>🐍 Check it with Python</h3>
<p>This standalone Python script (standard library + helper <code>tk.py</code>) does three things at once: (1) runs a <strong>5,000-exam Monte Carlo simulation</strong> (under explicit synthetic time-pressure assumptions: 18 fast, 22 standard, and 10 heavy questions totaling ~65.6 average minutes &gt; 60 min) comparing rigid sequential order against 3-Pass Triage + Elimination, complete with an ASCII score distribution chart; (2) generates your exact <strong>Montgomery z/t quick-reference table</strong>; and (3) verifies the 20-test false-positive rate used in the Going Further section below.</p>
<p>To run it on your machine, save <code>tk.py</code> and <code>fe_sim.py</code> in the same folder and execute:</p>
<pre><code class="language-bash"># macOS / Linux
python3 fe_sim.py

# Windows
py fe_sim.py</code></pre>

<pre><code class="language-python">import math
import random
from statistics import mean
from tk import z_cdf, z_ppf, t_ppf, binom_cdf, poisson_cdf

print("=== PART 1: MONTE CARLO SIMULATION — 5,000 FINAL EXAMS (50 Q / 60 MIN) ===")
# Illustrative synthetic model (chosen assumptions to visualize time pressure):
# 18 fast conceptual/reading Q (~0.55 min, P(correct)=0.90)
# 22 standard 1-2 step Q      (~1.35 min, P(correct)=0.80)
# 10 heavy multi-step Q       (~2.60 min, P(correct)=0.65)
# Expected raw time ~ 65.6 min &gt; 60 min (tight exam).

random.seed(2026)
TRIALS = 5000
TIME_LIMIT = 60.0

def sample_time(mu_t, sd_t):
    return max(0.25, random.gauss(mu_t, sd_t))

scores_seq_blank = []
scores_seq_guess = []
scores_triage = []
attempted_seq = []
attempted_triage = []

for _ in range(TRIALS):
    # Generate 50 questions with (tier, time_needed, solved_ok)
    qs = []
    for _ in range(18):
        qs.append((1, sample_time(0.55, 0.15), random.random() &lt; 0.90))
    for _ in range(22):
        qs.append((2, sample_time(1.35, 0.35), random.random() &lt; 0.80))
    for _ in range(10):
        qs.append((3, sample_time(2.60, 0.65), random.random() &lt; 0.65))
    random.shuffle(qs)

    # Strategy S1 &amp; S2: Rigid sequential Q1 -&gt; Q50
    t_used = 0.0
    corr_s1 = 0
    done_s1 = 0
    for tier, dur, ok in qs:
        if t_used + dur &lt;= TIME_LIMIT:
            t_used += dur
            done_s1 += 1
            if ok:
                corr_s1 += 1
        else:
            break
    rem_s1 = 50 - done_s1
    # S2 guesses randomly (1/4) on unfinished questions in the last minute
    guess_s2 = sum(1 for _ in range(rem_s1) if random.random() &lt; 0.25)
    scores_seq_blank.append(corr_s1 * 0.2)
    scores_seq_guess.append((corr_s1 + guess_s2) * 0.2)
    attempted_seq.append(done_s1)

    # Strategy S3: 2-3 Pass Triage (tier 1 -&gt; tier 2 -&gt; tier 3, + 2 min reserved for checks/elim)
    # Unfinished heavy questions get educated elimination (2 choices left -&gt; P=0.50)
    t_used = 0.0
    corr_s3 = 0
    done_s3 = 0
    ordered = sorted(qs, key=lambda item: item[0])
    for tier, dur, ok in ordered:
        if t_used + dur &lt;= TIME_LIMIT - 2.0:
            t_used += dur
            done_s3 += 1
            if ok:
                corr_s3 += 1
    rem_s3 = 50 - done_s3
    elim_s3 = sum(1 for _ in range(rem_s3) if random.random() &lt; 0.50)
    scores_triage.append((corr_s3 + elim_s3) * 0.2)
    attempted_triage.append(done_s3)

def summarize(name, sc, att):
    avg_sc = mean(sc)
    pass_4 = 100.0 * sum(1 for x in sc if x &gt;= 4.0) / TRIALS
    ge_8 = 100.0 * sum(1 for x in sc if x &gt;= 8.0) / TRIALS
    avg_att = mean(att)
    print(f"{name:26s} | Avg={avg_sc:.2f}/10 | &gt;=4: {pass_4:5.1f}% | &gt;=8: {ge_8:5.1f}% | Solved={avg_att:4.1f}/50")

summarize("S1 Sequential (blanks)", scores_seq_blank, attempted_seq)
summarize("S2 Sequential (1/4 guess)", scores_seq_guess, attempted_seq)
summarize("S3 3-Pass Triage + Elim", scores_triage, attempted_triage)

print("ASCII Score Distribution (S1 Sequential vs S3 3-Pass Triage):")
bins = [(0.0, 5.0), (5.0, 6.0), (6.0, 7.0), (7.0, 8.0), (8.0, 9.0), (9.0, 10.1)]
labels = ["&lt;5.0 ", "5-6  ", "6-7  ", "7-8  ", "8-9  ", "9-10 "]
for lbl, (lo, hi) in zip(labels, bins):
    c1 = sum(1 for x in scores_seq_blank if lo &lt;= x &lt; hi)
    c3 = sum(1 for x in scores_triage if lo &lt;= x &lt; hi)
    b1 = "#" * int(round(c1 / TRIALS * 40))
    b3 = "*" * int(round(c3 / TRIALS * 40))
    print(f"  {lbl} | S1({100*c1/TRIALS:4.1f}%): {b1}")
    print(f"        | S3({100*c3/TRIALS:4.1f}%): {b3}")

print("=== PART 2: QUICK REFERENCE z &amp; t CRITICAL VALUES (MONTGOMERY) ===")
print("z_alpha: z_0.10=%.3f | z_0.05=%.3f | z_0.025=%.3f | z_0.01=%.3f | z_0.005=%.3f" % (
    z_ppf(0.90), z_ppf(0.95), z_ppf(0.975), z_ppf(0.99), z_ppf(0.995)))
for df in [5, 9, 15, 19, 24, 29, 30]:
    print(f"df={df:2d}  : t_0.05={t_ppf(0.95, df):.3f} | t_0.025={t_ppf(0.975, df):.3f} | t_0.01={t_ppf(0.99, df):.3f} | t_0.005={t_ppf(0.995, df):.3f}")

print("=== PART 3: BEYOND SYLLABUS — MULTIPLE TESTING FWER ===")
fwer_20 = 1.0 - (1.0 - 0.05) ** 20
print(f"P(&gt;= 1 false positive in 20 independent tests at alpha=0.05) = {fwer_20:.4f}")</code></pre>
<div class="out">=== PART 1: MONTE CARLO SIMULATION — 5,000 FINAL EXAMS (50 Q / 60 MIN) ===
S1 Sequential (blanks)     | Avg=7.28/10 | &gt;=4: 100.0% | &gt;=8:  16.6% | Solved=45.1/50
S2 Sequential (1/4 guess)  | Avg=7.52/10 | &gt;=4: 100.0% | &gt;=8:  27.4% | Solved=45.1/50
S3 3-Pass Triage + Elim    | Avg=7.97/10 | &gt;=4: 100.0% | &gt;=8:  56.5% | Solved=46.9/50
ASCII Score Distribution (S1 Sequential vs S3 3-Pass Triage):
  &lt;5.0  | S1( 0.0%): 
        | S3( 0.0%): 
  5-6   | S1( 2.1%): #
        | S3( 0.1%): 
  6-7   | S1(24.8%): ##########
        | S3( 3.2%): *
  7-8   | S1(56.5%): #######################
        | S3(40.3%): ****************
  8-9   | S1(16.1%): ######
        | S3(52.9%): *********************
  9-10  | S1( 0.4%): 
        | S3( 3.5%): *
=== PART 2: QUICK REFERENCE z &amp; t CRITICAL VALUES (MONTGOMERY) ===
z_alpha: z_0.10=1.282 | z_0.05=1.645 | z_0.025=1.960 | z_0.01=2.326 | z_0.005=2.576
df= 5  : t_0.05=2.015 | t_0.025=2.571 | t_0.01=3.365 | t_0.005=4.032
df= 9  : t_0.05=1.833 | t_0.025=2.262 | t_0.01=2.821 | t_0.005=3.250
df=15  : t_0.05=1.753 | t_0.025=2.131 | t_0.01=2.602 | t_0.005=2.947
df=19  : t_0.05=1.729 | t_0.025=2.093 | t_0.01=2.539 | t_0.005=2.861
df=24  : t_0.05=1.711 | t_0.025=2.064 | t_0.01=2.492 | t_0.005=2.797
df=29  : t_0.05=1.699 | t_0.025=2.045 | t_0.01=2.462 | t_0.005=2.756
df=30  : t_0.05=1.697 | t_0.025=2.042 | t_0.01=2.457 | t_0.005=2.750
=== PART 3: BEYOND SYLLABUS — MULTIPLE TESTING FWER ===
P(&gt;= 1 false positive in 20 independent tests at alpha=0.05) = 0.6415</div>

<p>Read the ASCII histogram carefully: with the exact same knowledge, shifting from rigid sequential solving (<code>S1</code>) to 3-Pass Triage + Elimination (<code>S3</code>) slides the entire distribution one full grade band to the right — <strong>nearly +0.7 points on average</strong> simply by never letting three heavy calculations crowd out fast wins and never leaving blanks.</p>

<h3>🎯 What the exam asks</h3>
<p><strong>Recurring FE patterns (qualitative summary from real FE banks):</strong> Expect an opening mix of conceptual terms (parameter vs. statistic, study type), dense calculation blocks in Ch 2–4 (Bayes, discrete distributions, normal/exponential/continuity correction), fast reading checks in Ch 5–6 (median, mode, stem-and-leaf, CLT), and formula-selection tests in Ch 7–10 (z vs. t, 1-sided vs. 2-sided, pooled vs. unpooled, regression Summary Output &amp; <code>SS<sub>R</sub></code>). Every numerical answer below is verified by Python.</p>

<h4>Six FE-style drill questions (with 5-second elimination &amp; distractor anatomy)</h4>
<ol>
  <li><strong>[Ch 1 — Conceptual]</strong> A UX researcher quietly watches 60 students using the campus cafeteria kiosk without changing the interface, and computes the average checkout time of those 60 students as 48 seconds. The value 48 seconds and this data-collection method are, respectively:<br>
  A. Parameter; designed experiment · <strong>B. Statistic; observational study</strong> · C. Statistic; retrospective study · D. Parameter; observational study.<br>
  <em>Solution:</em> Computed from a <em>sample</em> of 60 students ⇒ <strong>statistic</strong> (kills A &amp; D). Watching live without applying a treatment ⇒ <strong>observational study</strong>. <em>Why C tempts:</em> Confuses live observation with digging into past archives (retrospective).</li>

  <li><strong>[Ch 3 — Pair 5: &lt; vs. ≤]</strong> Let <code>X ~ Binomial(n = 10, p = 0.20)</code>. Find <code>P(X &lt; 2)</code>.<br>
  <strong>A. 0.3758</strong> · B. 0.6778 · C. 0.3020 · D. 0.6242.<br>
  <em>Solution:</em> Discrete strict inequality <code>X &lt; 2</code> means <code>X ∈ {0, 1}</code>: <code>P(X = 0) + P(X = 1) = (0.8)<sup>10</sup> + 10(0.2)(0.8)<sup>9</sup> = 0.1074 + 0.2684 = <strong>0.3758</strong></code>. <em>Why B tempts:</em> B (<code>0.6778</code>) is <code>P(X ≤ 2)</code> — the exact answer if you accidentally include <code>X = 2</code>! C is just <code>P(X = 2)</code>; D is <code>P(X ≥ 2)</code>.</li>

  <li><strong>[Ch 3 — Pair 6: Poisson unit conversion]</strong> A web gateway logs HTTP 502 errors as a Poisson process at an average rate of <strong>18 errors per hour</strong>. What is the probability of observing <strong>exactly 2</strong> errors during a <strong>10-minute</strong> interval?<br>
  A. 0.4232 · B. 0.4481 · <strong>C. 0.2240</strong> · D. 0.2678.<br>
  <em>Solution:</em> Rescale λ to 10 minutes (= 1/6 hour): <code>λ = 18 / 6 = 3.0</code>. Then <code>P(X = 2) = e<sup>−3</sup> · 3² / 2! = 4.5 · e<sup>−3</sup> ≈ <strong>0.2240</strong></code>. <em>Why A &amp; B tempt:</em> A (<code>0.4232</code>) is <code>P(X ≤ 2)</code> instead of <code>P(X = 2)</code>; B (<code>0.4481</code>) forgets to divide by <code>2!</code>; D uses wrong <code>λ = 1.8</code> (dividing by 10 instead of 6).</li>

  <li><strong>[Ch 6 — Pair 4: CLT &amp; √n + 5-sec bound]</strong> Battery capacity is normally distributed with <code>μ = 500 mAh</code> and <code>σ = 20 mAh</code>. For a random sample of <strong>n = 25</strong> batteries, find <code>P(X̄ &lt; 494)</code>. <em>(Let Φ(1.50) = 0.9332, Φ(0.30) = 0.6179.)</em><br>
  A. 0.9332 · B. 0.3821 · C. 0.1336 · <strong>D. 0.0668</strong>.<br>
  <em>Solution:</em> <code>SE(X̄) = 20 / √25 = 4</code>; <code>z = (494 − 500) / 4 = −1.50</code> ⇒ <code>Φ(−1.50) = 1 − 0.9332 = <strong>0.0668</strong></code>. <em>5-sec elimination:</em> 494 &lt; 500 so probability MUST be &lt; 0.50 (kills A immediately!), and <code>z = −1.50</code> puts the tail strictly in (0.023, 0.16) (kills B!). <em>Why B &amp; C tempt:</em> B (<code>0.3821</code>) forgets <code>√25</code>; C doubles the tail by mistake.</li>

  <li><strong>[Ch 8 — Pair 1 &amp; Pair 3: z vs. t knife-edge!]</strong> A random sample of <strong>n = 16</strong> observations from a normal population yields <code>x̄ = 82.55</code> and <code>s = 6.0</code>. Test <code>H₀: μ = 80</code> vs. <code>H₁: μ &gt; 80</code> at <code>α = 0.05</code>. <em>(Let z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960, t<sub>0.05,15</sub> = 1.753, t<sub>0.025,15</sub> = 2.131.)</em><br>
  A. t₀ = 1.7000; reject H₀ · <strong>B. t₀ = 1.7000; fail to reject H₀</strong> · C. t₀ = −1.7000; fail to reject H₀ · D. t₀ = 1.7000; reject H₀ because 1.7000 &gt; 1.645.<br>
  <em>Solution:</em> Since only sample <code>s</code> is known (<code>σ</code> unknown) and <code>n = 16</code>, use a <strong>one-sided t-test</strong> with <code>df = 15</code>: <code>t₀ = (82.55 − 80) / (6.0 / √16) = 2.55 / 1.5 = <strong>+1.7000</strong></code> (kills C by sign!). Compare with <code>t<sub>0.05,15</sub> = 1.753</code>: since <code>1.7000 &lt; 1.753</code> (exact one-sided <code>P = 0.0549 &gt; 0.05</code>), <strong>fail to reject H₀</strong>. <em>Why A &amp; D tempt:</em> If you mistakenly use <code>z<sub>0.05</sub> = 1.645</code>, <code>1.7000 &gt; 1.645</code> flips the decision to the wrong answer!</li>

  <li><strong>[Ch 10 — Pair 4: Regression SS<sub>R</sub> = r²·SS<sub>T</sub> &amp; df = n − 2]</strong> In a simple linear regression with <strong>n = 20</strong> pairs, <code>SS<sub>T</sub> = 1250</code> and the sample correlation is <code>r = −0.80</code>. Find the regression sum of squares <code>SS<sub>R</sub></code> and the degrees of freedom for testing <code>H₀: ρ = 0</code>.<br>
  A. SS<sub>R</sub> = 1000; df = 18 · B. SS<sub>R</sub> = 800; df = 19 · <strong>C. SS<sub>R</sub> = 800; df = 18</strong> · D. SS<sub>R</sub> = −800; df = 18.<br>
  <em>Solution:</em> <code>R² = r² = (−0.80)² = 0.64</code> ⇒ <code>SS<sub>R</sub> = 0.64 · 1250 = <strong>800</strong></code> (kills D instantly since sum of squares ≥ 0!). Degrees of freedom for simple regression/correlation is <code>df = n − 2 = 20 − 2 = <strong>18</strong></code>. <em>Why A &amp; B tempt:</em> A forgets to square <code>|r|</code> (<code>0.80 × 1250 = 1000</code>); B uses 1-sample <code>df = n − 1 = 19</code>.</li>
</ol>

<pre><code class="language-python">import math
from tk import binom_cdf, binom_pmf, poisson_pmf, poisson_cdf, z_cdf, t_ppf, t_cdf

print("=== EXAM DRILL VERIFICATION (6 FE-STYLE QUESTIONS) ===")

# Q1: Conceptual (parameter vs statistic, observational study)
print("Q1 (Ch 1 Conceptual): Statistic &amp; Observational study -&gt; Option B")

# Q2: X ~ B(10, 0.20), find P(X &lt; 2)
q2_ans = binom_cdf(1, 10, 0.20)
q2_le2 = binom_cdf(2, 10, 0.20)
q2_eq2 = binom_pmf(2, 10, 0.20)
q2_ge2 = 1.0 - q2_ans
print(f"Q2 (Ch 3 &lt; vs &lt;=): P(X &lt; 2) = {q2_ans:.4f} | traps: &lt;=2:{q2_le2:.4f}, =2:{q2_eq2:.4f}, &gt;=2:{q2_ge2:.4f}")

# Q3: Poisson 18/hour -&gt; 10 min (lambda = 3), find P(X = 2)
lam3 = 18.0 * (10.0 / 60.0)
q3_ans = poisson_pmf(2, lam3)
q3_le2 = poisson_cdf(2, lam3)
q3_no_fact = math.exp(-lam3) * (lam3 ** 2)
q3_wrong_lam = poisson_pmf(2, 1.8)
print(f"Q3 (Ch 3 Poisson unit): lam={lam3:.1f}, P(X=2) = {q3_ans:.4f} | traps: &lt;=2:{q3_le2:.4f}, no2!:{q3_no_fact:.4f}, lam1.8:{q3_wrong_lam:.4f}")

# Q4: X ~ N(500, sigma=20), n=25, find P(Xbar &lt; 494)
se4 = 20.0 / math.sqrt(25)
z4 = (494.0 - 500.0) / se4
q4_ans = z_cdf(z4)
q4_right = 1.0 - q4_ans
q4_no_sqrtn = z_cdf((494.0 - 500.0) / 20.0)
q4_two = 2.0 * q4_ans
print(f"Q4 (Ch 6 CLT): z={z4:.2f}, P(Xbar&lt;494) = {q4_ans:.4f} | traps: right:{q4_right:.4f}, no_sqrtn:{q4_no_sqrtn:.4f}, 2tail:{q4_two:.4f}")

# Q5: n=16, xbar=82.55, s=6.0, H0: mu=80 vs H1: mu&gt;80 at alpha=0.05
se5 = 6.0 / math.sqrt(16)
t0_5 = (82.55 - 80.0) / se5
t_crit_05_15 = t_ppf(0.95, 15)
t_crit_025_15 = t_ppf(0.975, 15)
p_one_5 = 1.0 - t_cdf(t0_5, 15)
print(f"Q5 (Ch 8 t vs z): t0 = {t0_5:.4f}, t_0.05,15 = {t_crit_05_15:.3f}, t_0.025,15 = {t_crit_025_15:.3f}, P = {p_one_5:.4f} -&gt; Fail to reject H0")

# Q6: Regression n=20, SST=1250, r=-0.80 -&gt; SSR and df for testing rho=0
ssr6 = ((-0.80) ** 2) * 1250.0
df6 = 20 - 2
ssr6_trap = 0.80 * 1250.0
print(f"Q6 (Ch 10 Reg): SSR = {ssr6:.1f}, df = {df6} | trap |r|*SST = {ssr6_trap:.1f}, df_trap = 19")</code></pre>
<div class="out">=== EXAM DRILL VERIFICATION (6 FE-STYLE QUESTIONS) ===
Q1 (Ch 1 Conceptual): Statistic &amp; Observational study -&gt; Option B
Q2 (Ch 3 &lt; vs &lt;=): P(X &lt; 2) = 0.3758 | traps: &lt;=2:0.6778, =2:0.3020, &gt;=2:0.6242
Q3 (Ch 3 Poisson unit): lam=3.0, P(X=2) = 0.2240 | traps: &lt;=2:0.4232, no2!:0.4481, lam1.8:0.2678
Q4 (Ch 6 CLT): z=-1.50, P(Xbar&lt;494) = 0.0668 | traps: right:0.9332, no_sqrtn:0.3821, 2tail:0.1336
Q5 (Ch 8 t vs z): t0 = 1.7000, t_0.05,15 = 1.753, t_0.025,15 = 2.131, P = 0.0549 -&gt; Fail to reject H0
Q6 (Ch 10 Reg): SSR = 800.0, df = 18 | trap |r|*SST = 1000.0, df_trap = 19</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to check "what the question actually asked for" at the very last step.</strong> On FE papers, you often compute <code>s<sub>p</sub>² = 26.46</code> when the question asks for <code>s<sub>p</sub> = 5.14</code>; compute the <em>half-width</em> <code>ME</code> when the question asks for the <em>width</em> <code>W = 2·ME</code>; or compute <code>P(A)</code> when the question asks for <code>P(A&#39;) = 1 − P(A)</code>. Re-read the final sentence of every prompt for 3 seconds before clicking your choice.</p></div>

<h3>How it works on the job</h3>
<p>The exact same sanity checks and trap detectors you drill for the MAS291 FE show up every week when you work as a backend/full-stack engineer (Node.js, Spring Boot, PostgreSQL) or during OJT at FPT Software:</p>
<ul>
  <li><strong>API latency dashboards &amp; SQL aggregations:</strong> Suppose you monitor checkout API latency on <code>cuongthai.com</code> <em>(synthetic illustrative scenario)</em>. In PostgreSQL, <code>STDDEV_SAMP(latency_ms)</code> divides by <code>n − 1</code> whereas <code>STDDEV_POP(latency_ms)</code> divides by <code>n</code>. On a small canary deployment of <code>n = 12</code> requests, confusing the two understates spread and triggers premature confidence. Likewise, checking whether a 95% confidence interval for latency change crosses <code>0 ms</code> immediately tells your team whether an optimization is real or noise.</li>
  <li><strong>A/B testing without peeking or pooling bugs:</strong> In real product experiments (comparing two landing-page signup rates), engineers compute pooled z-tests in Python/SQL for the P-value and unpooled CIs for the uplift range — and lock the sample size <code>n</code> upfront using the formula from Ch 7 so they do not inflate Type I error by peeking every hour.</li>
  <li><strong>Adversarial angle — how bad actors (or sloppy reports) abuse statistics:</strong> A vendor or biased report can make a useless change look "statistically significant" by: (1) switching from a two-sided test to a <strong>one-sided test</strong> <em>after</em> seeing the direction (halving the P-value from 0.08 to 0.04!), (2) running 20 metrics and cherry-picking the single one with <code>P &lt; 0.05</code> (p-hacking), or (3) quoting a high correlation <code>r</code> from an observational log as proof of causation. Your 3-question defense: <em>"Was the sample size and tail fixed upfront? Does the CI exclude zero by a practically meaningful margin? Was this a designed experiment or just an observational query?"</em></li>
</ul>
<div class="note-ct"><strong>Go deeper in Courses:</strong> Once you pass MAS291 and want production-grade skills for OJT and data/backend roles, continue to <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">Statistics &amp; Data Science 5.2 (P-value misuse &amp; p-hacking)</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">8.3 (Real-world A/B test traps)</a>, and <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes">Math for ML 8.3 (Bayes &amp; base-rate fallacy)</a>.</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Explain a P-value of 0.03 and a Type I error to a non-technical product manager."</strong><br>
  <em>Strong short answer:</em> "Assuming the new feature actually has zero real effect (H₀ is true), there is only a 3% chance we would see a difference this extreme purely from random traffic noise. A Type I error (α) is a false alarm — shipping a feature that does nothing because we got unlucky at that 5% threshold. Note that P = 0.03 does <em>not</em> mean there is a 3% chance H₀ is true."</li>
  <li><strong>"When testing two signup rates in an A/B test, why do we pool p̂ for the hypothesis test but NOT for the confidence interval?"</strong><br>
  <em>Strong short answer:</em> "The hypothesis test evaluates data <em>under the assumption H₀: p₁ = p₂</em>, so both groups share one common true proportion estimated best by pooling <code>(X₁ + X₂)/(n₁ + n₂)</code>. The confidence interval makes no equality assumption — it estimates the actual difference <code>p₁ − p₂</code> wherever it sits, so each group keeps its own variance estimate <code>p̂<sub>i</sub>(1 − p̂<sub>i</sub>)/n<sub>i</sub></code>."</li>
  <li><strong>"You see a dashboard showing strong correlation r = 0.85 between cache size and crash count. Would you shrink the cache?"</strong><br>
  <em>Strong short answer:</em> "Not before checking confounding variables! Observational correlation does not prove causation — high traffic could be driving <em>both</em> larger cache usage and more crashes. I would inspect time-series logs and run a controlled experiment (designed experiment) before changing production config."</li>
</ol>
<p>Want more interview drills? See <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-12-1-cau-hoi-thong-ke">Statistics &amp; Data Science 12.1 — Statistics interview questions</a>.</p>

<h3>★ Going further (beyond the syllabus)</h3>
<p><em>Note: The two ideas below are <strong>beyond the MAS291 syllabus</strong> and are <strong>not tested</strong> on the FE — they explain the math behind smart test-taking and real-world testing pitfalls.</em></p>
<ul>
  <li><strong>The expected value of elimination on multiple-choice exams:</strong> On a 50-question FE (0.2 exam points per question) with 5 choices and zero guessing penalty, blind random guessing has success probability <code>p = 1/5 = 0.20</code>, giving an expected score of <code>E = 0.2 × 1/5 = 0.04</code> exam points/question (+0.24 points across 6 questions). Eliminating 2 impossible options via sign/bound checks lifts success probability to <code>p = 1/3 ≈ 0.333</code> (+67% relative gain) and expected score to <code>E = 0.2 × 1/3 ≈ 0.067</code> points/question (+0.4 exam points across 6 questions over leaving blanks); eliminating 3 lifts it to <code>p = 0.50</code> (2.5× higher!) and <code>E = 0.2 × 0.50 = 0.10</code> points/question (+0.6 exam points across 6 unfinished heavy questions at minute 57 over leaving blanks).</li>
  <li><strong>Multiple testing &amp; Family-Wise Error Rate (FWER):</strong> Suppose a team runs 20 independent A/B tests at <code>α = 0.05</code> when every single new feature is actually useless (all 20 null hypotheses are true). The probability that <strong>at least one</strong> test falsely flashes "significant" is <code>1 − (1 − 0.05)<sup>20</sup> = 0.6415</code> (verified in Part 3 of our Python script!) — over 64%! That is why production analytics uses multiple-testing corrections like Bonferroni or Holm (explore in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">Statistics &amp; Data Science 5.5</a>).</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Timed 10-minute Mini-FE (8 questions across 8 chapters — exact FE pace of 1.25 min/Q!):</strong> Grab a blank sheet, a calculator, and set a 10-minute timer. Use Pass 1 → Pass 2 triage, write your 5-second estimate before computing, and ONLY run Python afterwards to grade yourself.</p>
  <ol>
    <li><strong>F1 [Ch 2 — Complement/De Morgan]:</strong> Given <code>P(A) = 0.45</code>, <code>P(B) = 0.35</code>, <code>P(A ∩ B) = 0.15</code>, find <code>P(A&#39; ∩ B&#39;)</code>.</li>
    <li><strong>F2 [Ch 3 — Hypergeometric]:</strong> A batch of <code>N = 12</code> routers has <code>K = 4</code> defective units. Pick <code>n = 3</code> without replacement. Find <code>P(X = 1)</code>.</li>
    <li><strong>F3 [Ch 4 — Exponential inverse]:</strong> Waiting time follows an exponential distribution with mean <code>μ = 4</code> minutes. Find <code>t</code> such that only 20% of customers wait longer than <code>t</code>.</li>
    <li><strong>F4 [Ch 5 — Sample variance]:</strong> Compute the sample mean <code>x̄</code>, sample variance <code>s²</code> (divide by <code>n − 1</code>!), and <code>s</code> for <code>{12, 15, 18, 21, 24}</code>.</li>
    <li><strong>F5 [Ch 6 — SE of difference]:</strong> Independent populations have <code>σ₁ = 6, n₁ = 36</code> and <code>σ₂ = 8, n₂ = 64</code>. Find <code>SE(X̄₁ − X̄₂)</code>.</li>
    <li><strong>F6 [Ch 7 — Proportion sample size]:</strong> Find the minimum sample size <code>n</code> for a 95% CI (<code>z<sub>0.025</sub> = 1.96</code>) on a proportion with margin of error <code>E = 0.04</code> and no prior estimate of <code>p</code> (remember to round UP!).</li>
    <li><strong>F7 [Ch 9 — Two-proportion pooled test]:</strong> Sample 1 has <code>48/120</code> successes; Sample 2 has <code>30/120</code> successes. Compute pooled <code>p̂</code> and test statistic <code>z₀</code> for <code>H₀: p₁ = p₂</code>.</li>
    <li><strong>F8 [Ch 10 — Regression slope test]:</strong> From <code>n = 15</code> points, <code>β̂₁ = 2.40</code> and <code>se(β̂₁) = 0.60</code>. Find <code>t₀</code> and <code>df</code> for testing <code>H₀: β₁ = 1.0</code>.</li>
  </ol>
  <p><strong>Done when:</strong> You finish all 8 questions within 10 minutes on paper AND verify at least <strong>7/8</strong> exact matches against the Python checker output below (<code>0.3500</code>, <code>0.5091</code>, <code>6.4378</code>, <code>18.0000 / 22.5000 / 4.7434</code>, <code>1.4142</code>, <code>601</code>, <code>0.3250 / 2.4807</code>, <code>2.3333 / df = 13</code>).</p>
</div>

<pre><code class="language-python">import math
from statistics import mean, variance, stdev
from tk import hypergeom_pmf

print("=== PRACTICE: TIMED 10-MINUTE MINI-FE (8 QUESTIONS ACROSS 8 CHAPTERS) ===")

# F1 (Ch 2): P(A)=0.45, P(B)=0.35, P(A and B)=0.15 -&gt; P(A' and B')
f1 = 1.0 - (0.45 + 0.35 - 0.15)
print(f"F1 (Ch 2 De Morgan)         = {f1:.4f}")

# F2 (Ch 3): Hypergeometric N=12, K=4, n=3 -&gt; P(X = 1)
f2 = hypergeom_pmf(1, 12, 4, 3)
print(f"F2 (Ch 3 Hypergeometric)    = {f2:.4f}")

# F3 (Ch 4): Exponential mean mu=4 min -&gt; t where P(T &gt; t) = 0.20
f3 = -4.0 * math.log(0.20)
print(f"F3 (Ch 4 Exp inverse)       = {f3:.4f} min")

# F4 (Ch 5): Sample [12, 15, 18, 21, 24] -&gt; xbar, s^2, s (n-1)
d4 = [12, 15, 18, 21, 24]
print(f"F4 (Ch 5 Sample stats)      = mean {mean(d4):.4f}, s2 {variance(d4):.4f}, s {stdev(d4):.4f}")

# F5 (Ch 6): SE(Xbar1 - Xbar2), sigma1=6, n1=36, sigma2=8, n2=64
f5 = math.sqrt((6.0**2) / 36.0 + (8.0**2) / 64.0)
print(f"F5 (Ch 6 SE of diff)        = {f5:.4f}")

# F6 (Ch 7): 95% proportion CI sample size, E=0.04, unknown p (use 0.5), z=1.96
n6_raw = ((1.96 / 0.04) ** 2) * 0.25
f6 = math.ceil(n6_raw)
print(f"F6 (Ch 7 Sample size)       = raw {n6_raw:.2f} -&gt; n = {f6}")

# F7 (Ch 9): Two-proportion pooled test X1=48/120, X2=30/120
p1_7, p2_7 = 48.0 / 120.0, 30.0 / 120.0
p_pool7 = (48.0 + 30.0) / 240.0
se7 = math.sqrt(p_pool7 * (1.0 - p_pool7) * (1.0 / 120.0 + 1.0 / 120.0))
z0_7 = (p1_7 - p2_7) / se7
print(f"F7 (Ch 9 Pooled z0)         = p_hat {p_pool7:.4f}, z0 = {z0_7:.4f}")

# F8 (Ch 10): Regression n=15, b1_hat=2.40, se=0.60, H0: beta1=1.0 -&gt; t0, df
t0_8 = (2.40 - 1.0) / 0.60
df_8 = 15 - 2
print(f"F8 (Ch 10 Slope t0 &amp; df)    = t0 {t0_8:.4f}, df = {df_8}")</code></pre>
<div class="out">=== PRACTICE: TIMED 10-MINUTE MINI-FE (8 QUESTIONS ACROSS 8 CHAPTERS) ===
F1 (Ch 2 De Morgan)         = 0.3500
F2 (Ch 3 Hypergeometric)    = 0.5091
F3 (Ch 4 Exp inverse)       = 6.4378 min
F4 (Ch 5 Sample stats)      = mean 18.0000, s2 22.5000, s 4.7434
F5 (Ch 6 SE of diff)        = 1.4142
F6 (Ch 7 Sample size)       = raw 600.25 -&gt; n = 601
F7 (Ch 9 Pooled z0)         = p_hat 0.3250, z0 = 2.4807
F8 (Ch 10 Slope t0 &amp; df)    = t0 2.3333, df = 13</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Final Exam Passing Gate</span><span class="v">The mandatory MAS291 rule: FE ≥ 4.0/10, total grade ≥ 5.0, every component &gt; 0, and ≥ 80% attendance.</span></div>
  <div class="kv"><span class="k">3-Pass Triage + 90-Second Switch</span><span class="v">Sweeping fast conceptual questions first, standard 1–2 step math second, and heavy multi-step problems third to maximize score in 60 minutes.</span></div>
  <div class="kv"><span class="k">Estimation &amp; Sanity Filters</span><span class="v">Five-second checks on [0, 1] range, sign, CI midpoint, pooled bounds, and 68–95–99.7 magnitude to eliminate distractors.</span></div>
  <div class="kv"><span class="k">Pooled vs. Unpooled SE</span><span class="v">Combining variance/proportion across two samples (equal-variance t, 2-proportion test) versus keeping separate estimates (Welch t, 2-proportion CI).</span></div>
  <div class="kv"><span class="k">Continuity Correction (±0.5)</span><span class="v">Adjusting integer bounds by 0.5 when approximating discrete Binomial or Poisson probabilities with a continuous Normal curve.</span></div>
  <div class="kv"><span class="k">Parameter vs. Statistic</span><span class="v">A fixed population characteristic (μ, σ, p, ρ) versus a value calculated from a sample (x̄, s, p̂, r).</span></div>
  <div class="kv"><span class="k">Type I (α) vs. Type II (β) Error</span><span class="v">Rejecting a true H₀ (false positive, prob α) versus failing to reject a false H₀ (false negative, prob β; power = 1 − β).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Respect the FE structure (FLM sylID 13136):</strong> 50 questions in 60 minutes (1.2 min/Q), 35% of grade, hard gate FE ≥ 4.0, covering every chapter (3–10 questions/chapter) with &gt; 70% fresh questions each semester.</li>
  <li><strong>Run the 4-stage pass workflow:</strong> Harvest fast conceptual &amp; table reads in minutes 0–18, solve standard 1–2 step problems in minutes 18–45 with a strict 90-second switch, tackle heavy multi-step questions in minutes 45–56, and spend minutes 56–60 checking bounds and eliminating to zero blanks.</li>
  <li><strong>Eliminate before and after computing:</strong> Check [0, 1] bounds, signs matching the numerator, CI midpoint = point estimate, pooled values sitting strictly between group values, and 68–95–99.7 magnitude.</li>
  <li><strong>Read Montgomery z/t tables cold:</strong> Φ(z) is left-tail area; z<sub>α</sub> and t<sub>α,ν</sub> are right-tail critical values; 95% two-sided ALWAYS uses column <code>0.025</code> (1.960), and always plug in the rounded constants printed at the end of the prompt.</li>
  <li><strong>Guard the six deadliest confusion pairs:</strong> z vs. t, pooled vs. unpooled (test vs. CI for two proportions!), one-sided vs. two-sided (×2 P-value), n vs. n − 1 vs. n − 2 &amp; √n, discrete &lt; vs. ≤ (±0.5), and Poisson unit scaling vs. Exponential <code>λ = 1/μ</code>.</li>
  <li><strong>Lock in Pass 1 conceptual wins:</strong> Parameter vs. statistic (P–P / S–S), retrospective vs. observational vs. designed experiment, Type I/II errors, and proper wording for P-values and confidence intervals.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice timed 50-question MAS291 Final Exams in the Exam Room</span><span class="lc-sub">Take real 60-minute FE simulations to drill your 3-Pass Triage pace and 5-second elimination reflexes under a live clock.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-7-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Next lesson: R.7 — Comprehensive mock exam with full solutions &amp; Final Project Milestone</span><span class="lc-sub">Apply every strategy from R.6 to a full worked multi-chapter exam paper and finalize your Computer Project report.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bo-cong-thuc">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Review: R.1 — Complete MAS291 formula sheet &amp; decision tree</span><span class="lc-sub">Keep all chapters' formulas side by side while doing timed FE drills.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Authoritative engineering statistics reference covering distributions, confidence intervals, hypothesis testing, and regression.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Free peer-reviewed textbook with extra worked conceptual and numerical practice across all core MAS291 topics.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 standard library — statistics module</span><span class="lc-sub">Official reference for mean, stdev (n − 1), pstdev (n), quantiles, and NormalDist used to double-check every hand calculation.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Ôn tập tổng hợp · Bài R.6 · Thi cuối kỳ FE (35%) · Montgomery Ch 1–4, 6–11 · FLM sylID 13136</span>
<h2>Cách làm bài thi cuối kỳ MAS291: 50 câu trong 60 phút không mất điểm vì tốc độ hay bẫy</h2>
<p class="lead">Bài thi cuối kỳ — <strong>Final Exam (FE)</strong> — chiếm <strong>35% tổng điểm môn MAS291</strong> và là "cổng cứng" quyết định qua môn: bạn bắt buộc phải đạt <strong>từ 4.0/10 trở lên ở FE</strong> (đồng thời tổng điểm ≥ 5.0 và mọi thành phần đánh giá đều &gt; 0) mới được tính qua môn. Với <strong>50 câu trắc nghiệm chấm máy trong 60 phút</strong> — trung bình chỉ <strong>72 giây mỗi câu</strong> — phủ toàn bộ mọi chương và có hơn <strong>70% câu mới mỗi học kỳ</strong>, việc học tủ đáp án cũ chắc chắn thất bại. Bài này gom toàn bộ 60 buổi học thành một quy trình thi 60 phút rõ ràng: bản đồ phân bố câu theo chương, chiến lược chia 4 chặng, 6 bộ lọc loại trừ phương án trong 5 giây bằng ước lượng, cách đọc nhanh bảng tra z/t, 6 cặp công thức hay nhầm nhất, bộ câu khái niệm ăn điểm nhanh và loạt ví dụ tính tay kiểm thật bằng Python.</p>

<div class="callout ok"><strong>Vị trí bài này trong MAS291:</strong> Phủ toàn bộ <strong>Final Exam</strong> xuyên suốt <strong>Montgomery &amp; Runger Chương 1–4 và 6–11</strong> (trọn <strong>60 buổi FLM</strong>; CLO1–CLO9). Bài này nối trực tiếp từ chiến lược Progress Test 15 câu ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-5-cach-lam-pt">Bài R.5</a>; khi ôn hãy mở kèm tờ công thức một trang ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bo-cong-thuc">Bài R.1</a> và cách dịch đề lời văn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bai-toan-loi-van">Bài R.4</a>. Học xong bài này, hãy chuyển ngay sang đề luyện tổng hợp có lời giải đầy đủ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-7-lab">Bài R.7</a>.</div>

<h3>0. Quy chế thi cuối kỳ (FE), cổng qua môn và điểm khác biệt so với PT</h3>
<p>Theo đúng đề cương chính thức của Đại học FPT (<strong>FLM sylID 13136</strong>, quyết định 932/QĐ-ĐHFPT ngày 22/08/2025), bài thi cuối kỳ không đơn thuần là một bài Progress Test dài hơn — nó thay đổi hoàn toàn cả <strong>nhịp thời gian</strong> lẫn <strong>tải chuyển ngữ cảnh</strong> trong đầu bạn. Ở Progress Test (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-5-cach-lam-pt">Bài R.5</a>), bạn có 2 phút cho mỗi câu và chỉ xoay quanh 3–4 chương. Lên đến FE, tốc độ bị siết còn <strong>1.2 phút (72 giây) mỗi câu</strong> trong khi đề nhảy liên tục giữa sơ đồ xác suất, phân phối rời rạc, phân phối liên tục, biểu đồ mô tả, Định lý giới hạn trung tâm (CLT), khoảng tin cậy, kiểm định giả thuyết, hai mẫu và hồi quy tuyến tính.</p>

<table>
  <thead><tr><th>Tiêu chí</th><th>Progress Test (PT1–PT3)</th><th>Final Exam (FE)</th><th>Ý nghĩa thực chiến trong phòng thi</th></tr></thead>
  <tbody>
    <tr><td><strong>Trọng số &amp; cổng qua môn</strong></td><td>Tổng 30% (10%/bài), mỗi bài phải &gt; 0</td><td><strong>35%</strong>, bắt buộc <strong>≥ 4.0/10</strong> (kèm tổng ≥ 5.0 và dự ≥ 80% giờ trên lớp)</td><td>FE đạt 3.8 vẫn trượt dù điểm quá trình 9.0; chốt đúng ≥ 20/50 câu là sàn sống còn bắt buộc.</td></tr>
    <tr><td><strong>Độ dài &amp; nhịp</strong></td><td>15 câu / 30 phút (<strong>2.0 phút/câu</strong>)</td><td><strong>50 câu / 60 phút</strong> (<strong>1.2 phút/câu</strong>)</td><td>Không được phép kẹt 5 phút ở một câu giữa đề; phải biết bỏ qua đúng lúc.</td></tr>
    <tr><td><strong>Phạm vi kiến thức</strong></td><td>3–4 chương mỗi bài</td><td><strong>Phủ mọi chương</strong> (Montgomery Ch 1–4, 6–11; <strong>3–10 câu mỗi chương</strong>)</td><td>Mỗi câu cần dán nhãn "chương nào → công thức nào" trong 5 giây trước khi bấm máy tính.</td></tr>
    <tr><td><strong>Độ mới của đề</strong></td><td>Ngân hàng câu ôn lớp</td><td><strong>Hơn 70% câu mới mỗi kỳ</strong>; khoảng 10% câu vận dụng (ABET a2)</td><td>Học vẹt ảnh chụp đề cũ sẽ sập bẫy ngay; phải nắm từ khoá tiếng Anh và bản chất công thức.</td></tr>
    <tr><td><strong>Hình thức &amp; lựa chọn</strong></td><td>Trắc nghiệm</td><td>Trắc nghiệm chấm máy (thường 4–5 phương án, hay có câu <em>"None of the other choices is correct"</em> — không phương án nào đúng)</td><td>Không trừ điểm câu sai — bỏ trống là tự vứt điểm miễn phí; kiểm tra làm tròn thật kỹ trước khi chọn "None".</td></tr>
  </tbody>
</table>

<p><strong>Nhắc nhanh quy ước đọc ký hiệu &amp; lệch số chương:</strong> Trong FLM, sách Montgomery bỏ qua Chương 5, nên Chương 5–10 trên web ứng với Chương 6–11 trong giáo trình Montgomery. Các mục <strong>8.3</strong> (KTC phương sai), <strong>9.4</strong> (kiểm định phương sai), <strong>10.3–10.5</strong> (kiểm định phi tham số / phương sai hai mẫu — riêng mẫu cặp có bài đọc thêm 9.3 trên web) và <strong>11.5–11.7</strong> <strong>không</strong> nằm trong lịch 60 buổi FLM. Nếu bạn còn ngại ký hiệu, đọc nhẩm lại một lượt trước khi vào phần tiếp theo: <code>Σ</code> đọc là <em>xích-ma lớn</em> (cộng hết lại), <code>μ</code> đọc là <em>muy</em> (trung bình tổng thể), <code>σ</code> đọc là <em>xích-ma nhỏ</em> (độ lệch chuẩn tổng thể), <code>x̄</code> đọc là <em>ích-ngang</em> (trung bình mẫu), <code>p̂</code> đọc là <em>pê-mũ</em> (tỷ lệ mẫu), <code>λ</code> đọc là <em>lam-đa</em> (tốc độ sự kiện), <code>ν</code> đọc là <em>nuy</em> (bậc tự do <code>df</code>), <code>α</code> đọc là <em>an-pha</em> (mức ý nghĩa), <code>β</code> đọc là <em>bê-ta</em> (sai lầm loại II hoặc hệ số hồi quy), <code>ρ</code> đọc là <em>rô</em> (hệ số tương quan tổng thể).</p>

<h3>1. Phân bố dạng câu định tính trên cả 10 chương</h3>
<p>Theo syllabus FLM, đề FE phủ mọi chương với <strong>3–10 câu mỗi chương</strong>. Khi đối chiếu các đề FE thật lưu trong ngân hàng Phòng thi (<code>/exam?course=MAS291</code>), có thể thấy rất rõ quy luật định tính: ba chương nền tảng là <strong>Xác suất (Ch 2)</strong>, <strong>Phân phối rời rạc (Ch 3)</strong> và <strong>Phân phối liên tục (Ch 4)</strong> chiếm khối lượng dày nhất; các chương <strong>Thống kê mô tả</strong>, <strong>Khoảng tin cậy</strong>, <strong>Kiểm định giả thuyết</strong> và <strong>Hồi quy</strong> xuất hiện ổn định ở mức vừa; còn <strong>Tư duy thống kê (Ch 1)</strong>, <strong>Phân phối mẫu (M-Ch 7)</strong> và <strong>Suy luận hai mẫu (M-Ch 10)</strong> ít câu hơn nhưng mỗi câu có sức nặng lớn (đặc biệt Ch 1 ăn điểm cực nhanh, còn Ch 9 thường chứa các phép tính dài nhất đề).</p>

<div class="callout warn"><strong>Đừng ỷ lại vào thứ tự câu hỏi.</strong> Dù các đề lưu trữ thường đi lần lượt từ Ch 1 đến Ch 11, hệ thống thi chấm máy trên trường hoàn toàn có thể xáo trộn thứ tự câu và thứ tự phương án A–E. Hãy dùng bảng dưới đây để nhận diện <em>câu hỏi đang kiểm tra chương nào</em> trong 5 giây, bất kể nó đứng ở câu 1 hay câu 48.</div>

<table>
  <thead><tr><th>Chương web (Montgomery)</th><th>Buổi FLM</th><th>Mật độ định tính trong đề FE</th><th>Dạng câu lặp lại nhiều nhất</th><th>Tốc độ làm điển hình</th></tr></thead>
  <tbody>
    <tr><td><strong>Ch 1</strong> (M-Ch 1)</td><td>1–2</td><td>Ít (mở màn cực nhanh)</td><td>Tổng thể vs mẫu (population vs sample); tham số vs thống kê (parameter vs statistic); mô tả vs suy luận; nghiên cứu hồi cứu / quan sát / thí nghiệm thiết kế</td><td>20–30 giây</td></tr>
    <tr><td><strong>Ch 2</strong> (M-Ch 2)</td><td>3–8</td><td><strong>Dày</strong></td><td>Không gian mẫu &amp; tập hợp (A ∪ B, A ∩ B&#39;); xác suất cổ điển; quy tắc cộng &amp; phần bù; bảng hai chiều xác suất có điều kiện; kiểm tra độc lập; xác suất toàn phần &amp; định lý Bayes</td><td>30 giây – 2.5 phút</td></tr>
    <tr><td><strong>Ch 3</strong> (M-Ch 3)</td><td>9–16</td><td><strong>Dày</strong></td><td>Phân biệt biến rời rạc vs liên tục; miền giá trị khi rút không hoàn lại; tìm ô trống bảng PMF; đọc bước nhảy CDF; E(X), độ lệch chuẩn, E(aX + b), V(aX + b); đều rời rạc, nhị thức, hình học/nhị thức âm, siêu bội, Poisson</td><td>30 giây – 2.5 phút</td></tr>
    <tr><td><strong>Ch 4</strong> (M-Ch 4)</td><td>19–26</td><td><strong>Dày</strong></td><td>Tính chất PDF/CDF (f(x) ≠ P(X = x), f = F&#39;); tính E(X) &amp; V(X) = E(X²) − μ²; đều liên tục; phân phối mũ (xuôi &amp; tính ngược phân vị); phân phối chuẩn (xuôi &amp; ngược); xấp xỉ chuẩn cho nhị thức/Poisson có ±0.5</td><td>45 giây – 2.5 phút</td></tr>
    <tr><td><strong>Ch 5</strong> (M-Ch 6)</td><td>27–30</td><td>Vừa</td><td>Trung bình, trung vị, mode, khoảng biến thiên (range), phương sai mẫu chia (n − 1); đọc biểu đồ thân-lá (stem-and-leaf); phân biệt bảng tần số / tần suất / tích luỹ; tứ phân vị &amp; tóm tắt 5 số của box plot</td><td>30 giây – 2 phút</td></tr>
    <tr><td><strong>Ch 6</strong> (M-Ch 7)</td><td>31–32</td><td>Ít–Vừa</td><td>Câu khái niệm CLT; sai số chuẩn SE(X̄) = σ/√n hoặc giải tìm n; xác suất P(X̄ &lt; a) &amp; tính ngược phân vị của X̄; xác suất hiệu hai trung bình mẫu P(X̄₁ − X̄₂ &gt; d)</td><td>45 giây – 1.5 phút</td></tr>
    <tr><td><strong>Ch 7</strong> (M-Ch 8)</td><td>35–40</td><td>Vừa</td><td>Diễn giải KTC ("giá trị hợp lý / believable value"); chọn giá trị tới hạn z hay t; KTC 1 mẫu biết σ (z) và chưa biết σ (t); KTC tỷ lệ; cỡ mẫu n (luôn làm tròn LÊN)</td><td>45 giây – 2 phút</td></tr>
    <tr><td><strong>Ch 8</strong> (M-Ch 9)</td><td>41–46</td><td>Vừa</td><td>Dịch câu tuyên bố tiếng Anh sang H₀/H₁; khái niệm giá trị tới hạn; tính z₀, t₀ hoặc P-value (1 phía vs 2 phía); quyết định bác bỏ hay không bác bỏ H₀ cho trung bình hoặc tỷ lệ</td><td>30 giây – 1.5 phút</td></tr>
    <tr><td><strong>Ch 9</strong> (M-Ch 10)</td><td>47–50</td><td>Ít–Vừa</td><td>Kiểm định z hoặc P-value cho 2 trung bình (biết σ₁, σ₂); độ lệch chuẩn gộp s<sub>p</sub>, thống kê t₀ hoặc độ rộng KTC (phương sai bằng nhau); 2 tỷ lệ (kiểm định z₀ gộp hoặc KTC không gộp)</td><td>2 – 3.5 phút</td></tr>
    <tr><td><strong>Ch 10</strong> (M-Ch 11)</td><td>51–56</td><td>Vừa</td><td>Khái niệm (phần dư, ý nghĩa hệ số góc, bình phương tối thiểu tối thiểu hoá SS<sub>E</sub>, r = ±1, df = n − 2); dự báo ŷ; tìm β̂₀ hoặc r từ Σx, Σy, Σx², Σy², Σxy; se(β̂₁), se(β̂₀); đọc bảng Summary Output Excel tính t₀; SS<sub>R</sub> = r²·SS<sub>T</sub></td><td>30 giây – 3 phút</td></tr>
  </tbody>
</table>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Câu hốt điểm nhanh</span><span class="lz-v">Định nghĩa khái niệm (Ch 1, 4, 6, 8, 10), đặt H₀/H₁, chọn giá trị tới hạn, đọc biểu đồ thân-lá/mode/range. Mất 20–45 giây mỗi câu, tích ngay điểm chắc chắn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Câu 1–2 công thức</span><span class="lz-v">Tính toán gọn: quy tắc cộng/bù, Poisson, Mũ, chuẩn z, SE(X̄), cỡ mẫu n, KTC/kiểm định 1 mẫu, SS<sub>R</sub> = r²·SS<sub>T</sub>, đọc bảng Summary Output Excel tính t₀. Mất 1–1.5 phút.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Câu tính dài nhiều bước</span><span class="lz-v">Cây Bayes 3 nhánh, bảng E(X)/SD đầy đủ, xấp xỉ chuẩn có ±0.5, box plot dữ liệu dài, độ lệch chuẩn gộp s<sub>p</sub> + độ rộng KTC, hồi quy từ bảng tổng Σ. Để dành cho Lượt 3!</span></div>
</div>

<h3>2. Chiến lược 60 phút: Lượt 1 câu nhanh, Lượt 2 câu chuẩn, Lượt 3 câu tính dài</h3>
<p>Mọi câu trong đề FE 50 câu đều mang giá trị <strong>đúng bằng 0.2 điểm</strong>. Một câu định nghĩa 20 giây ("Dữ liệu mô tả đặc trưng của tổng thể gọi là…") cho đúng 0.2 điểm y hệt một câu tính phương sai gộp hai mẫu tốn 4 phút. Nếu bạn cày tuần tự từ câu 1 đến câu 50 không chịu nhảy cóc, chỉ cần 3 câu tính dài ở giữa đề ngốn mất 12 phút là bạn sẽ hết giờ trước khi kịp nhìn thấy 5 câu khái niệm dễ ăn đang nằm chờ ở câu 41–50.</p>

<p><strong>Trực giác &amp; liên tưởng đời thường.</strong> Hãy tưởng tượng một kỹ sư trực hệ thống (on-call engineer) ở FPT Software tiếp nhận 50 ticket sự cố trong khung SLA 60 phút, hoặc một nhân viên quán cà phê đối mặt 50 đơn hàng giờ cao điểm. Nếu bạn dành 8 phút pha chế một ly đặc biệt cầu kỳ trong khi 15 khách chỉ mua chai nước suối đang chờ xếp hàng, năng suất cả ca sụp đổ ngay lập tức. Giải quyết sạch mọi đơn 30 giây ở Lượt 1 giúp bạn bỏ túi gần nửa số điểm qua môn ngay trong 18 phút đầu, tâm lý bình tĩnh hẳn và nhìn rõ còn bao nhiêu phút sạch cho các câu tính dài.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lượt 1 · Phút 0–18</span><span class="lz-t">Quét trọn 50 câu: hốt sạch câu nhanh</span><span class="lz-d">Đi một vòng từ câu 1 → 50. Chọn ngay mọi câu khái niệm, đặt H₀/H₁, chọn z/t tới hạn, đọc bảng/đồ thị và tính 1 bước (≤ 45 giây). Câu nào phải bấm nhiều phép tính thì gắn cờ (flag) bỏ qua ngay. Mục tiêu: chốt gọn 18–22 câu.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 2 · Phút 18–45</span><span class="lz-t">Giải câu tính tiêu chuẩn 1–2 bước</span><span class="lz-d">Quay lại giải các câu gắn cờ dạng chuẩn (Poisson, Mũ, chuẩn z, CLT, KTC/kiểm định 1 mẫu, cỡ mẫu, đọc bảng Excel hồi quy). Giữ kỷ luật <strong>công tắc 90 giây</strong>: quá 60–90 giây chưa chốt được công thức thì nhảy tiếp, không cố chấp.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 3 · Phút 45–56</span><span class="lz-t">Xử lý các câu tính dài nhiều bước</span><span class="lz-d">Dùng hơn 10 phút bình tĩnh còn lại cho cây Bayes 3 nhánh, s<sub>p</sub> gộp hai mẫu, KTC hai tỷ lệ, xấp xỉ chuẩn ±0.5 và hồi quy từ bảng tổng Σ. Lưu số trung gian vào bộ nhớ máy tính để khỏi bấm lại.</span></div>
  <div class="lz-step"><span class="lz-k">Lượt 4 · Phút 56–60</span><span class="lz-t">Kiểm cận &amp; loại trừ kín 50/50 câu</span><span class="lz-d">Soát nhanh dấu và cận [0, 1] ở những câu từng phân vân. Với các câu nặng chưa kịp giải xong, dùng bộ lọc ước lượng để loại phương án vô lý rồi chọn phương án hợp lý nhất. <strong>Tuyệt đối không nộp bài khi còn câu bỏ trống.</strong></span></div>
</div>

<p><strong>Nếu bạn phớt lờ công tắc 90 giây và làm tuần tự từ câu 1 đến câu 50 thì sao?</strong> Chỉ cần câu 19 (siêu bội), câu 28 (xấp xỉ chuẩn) và câu 32 (bảng tần số 50 số) mỗi câu kéo dài 4 phút, bạn đã tiêu 12 phút cho 0.6 điểm và tự đẩy mình vào cảnh còn chưa đầy 45 giây/câu cho phần sau. Ở mục 🐍 phía dưới, một mô phỏng Monte Carlo 5.000 đề FE (với giả định thời gian tự đặt để minh hoạ áp lực giờ: trung bình 65.6 phút cho 50 câu &gt; 60 phút) cho thấy đổi từ cách làm tuần tự bỏ trống sang Chiến lược 3 lượt + Loại trừ nâng điểm trung bình từ <strong>7.28 lên 7.97 / 10</strong> và tăng hơn gấp ba tỉ lệ đạt ≥ 8.0 (từ <strong>16.6% lên 56.5%</strong>) trên CÙNG một năng lực giải toán.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — hoảng loạn "bấm bừa" hoặc bỏ trống câu ở phút 59.</strong> Hai thái cực cùng làm rớt điểm sát nút: (1) ôm cứng câu 24 suốt 6 phút khiến câu 45–50 trắng trơn (chắc chắn 0 điểm), và (2) bấm máy vội vàng không soát dấu/cận nên chọn trúng ngay phương án nhiễu của lỗi hay gặp. Hãy khoá cứng 4 phút cuối (phút 56–60) cho Lượt 4: điền kín 50/50 câu và loại trừ phương án vô lý trước khi khoanh.</p></div>

<h3>3. Loại trừ phương án bằng ước lượng: kiểm độ lớn, dấu và khoảng [0, 1]</h3>
<p>Phương án sai (distractor) trong đề FE MAS291 không phải số ngẫu nhiên — người ra đề tạo phương án nhiễu từ chính các lỗi kinh điển của sinh viên (quên chia √n, lấy nhầm đuôi đối <code>1 − p</code>, quên bình phương <code>r</code>, hay lệch tâm khoảng tin cậy). Trước và sau mỗi phép tính, hãy chạy <strong>6 bộ lọc ước lượng 5 giây</strong> dưới đây — rất nhiều câu bạn sẽ gạch bỏ được ngay 2–3 phương án thậm chí trước khi bấm xong máy tính.</p>

<div class="formula"><span class="lbl">CÔNG THỨC KIỂM ĐỐI XỨNG &amp; ĐỘ LỚN TRONG 5 GIÂY</span>Tâm KTC hai phía: (L + U) / 2 = ước lượng điểm (x̄, p̂, x̄₁ − x̄₂, hoặc p̂₁ − p̂₂)<br>Độ rộng KTC: W = U − L = 2 · ME &nbsp;·&nbsp; Quy tắc nhẩm KTC z 95%: ME ≈ 2 · SE<br>Cận xác suất: 0 ≤ P(A ∩ B) ≤ min(P(A), P(B)) ≤ max(P(A), P(B)) ≤ P(A ∪ B) ≤ 1</div>

<p>Trong đó <code>L</code> là cận dưới (lower bound), <code>U</code> là cận trên (upper bound) của khoảng tin cậy hai phía, <code>ME</code> là biên sai số (margin of error) và <code>SE</code> là sai số chuẩn (standard error). Điều kiện áp dụng: tính đối xứng tâm áp dụng cho mọi KTC z và KTC t (trung bình, tỷ lệ, hiệu hai trung bình, hiệu hai tỷ lệ), KHÔNG áp dụng cho KTC phương sai (vốn cũng nằm ngoài FLM).</p>

<table>
  <thead><tr><th>Bộ lọc</th><th>Quy luật toán học bất biến</th><th>Cách gạch bỏ phương án trong 5 giây</th></tr></thead>
  <tbody>
    <tr><td><strong>1. Khoảng [0, 1] &amp; cận tập hợp</strong></td><td>Mọi xác suất nằm trong [0, 1]; P(A ∩ B) ≤ min(P(A), P(B)); P(A ∪ B) ≥ max(P(A), P(B)); R² ∈ [0, 1]; r ∈ [−1, 1]</td><td>Đề FE thật có không ít phương án kiểu xác suất <code>−0.29</code> hay <code>2.25</code> (hoặc <code>r = 1.4</code>) — gạch thẳng tay ngay lập tức.</td></tr>
    <tr><td><strong>2. Kiểm dấu (+ / −)</strong></td><td>z₀ và t₀ LUÔN cùng dấu với (x̄ − μ₀), (p̂ − p₀) hoặc (x̄₁ − x̄₂); giá trị tới hạn đuôi trái mang dấu âm; β̂₁ và r luôn cùng dấu; s², SS<sub>R</sub>, SS<sub>E</sub>, W ≥ 0</td><td>Nếu x̄ = 14.6 và μ₀ = 15.4 thì t₀ CHẮC CHẮN âm — loại ngay 2 phương án dương trong đề 4 lựa chọn (gặp y hệt ở FE2 Q42!).</td></tr>
    <tr><td><strong>3. Tâm KTC &amp; độ rộng nhẩm</strong></td><td>(L + U) / 2 = x̄ (hoặc p̂); với KTC z 95%, nửa độ rộng ME ≈ 2 · SE</td><td>Biết x̄ = 4.7, mọi phương án KTC có trung điểm khác 4.7 (như (4.81, 6.31) hay (1.35, 2.85)) chắc chắn SAI — khỏi cần bấm máy!</td></tr>
    <tr><td><strong>4. Quy tắc 68–95–99.7 &amp; độ lớn</strong></td><td>Với Z ~ N(0, 1): P(|Z| ≤ 1) ≈ 0.68, P(|Z| ≤ 2) ≈ 0.95; đuôi phải P(Z &gt; 1) ≈ 0.16, P(Z &gt; 2) ≈ 0.023</td><td>Với z = 1.50 và cần tính P(Z &gt; 1.50), đáp số BẮT BUỘC nằm giữa 0.023 và 0.16 (≈ 0.067). Loại sạch 0.9332 (nhầm đuôi) và 0.4013 (quên √n).</td></tr>
    <tr><td><strong>5. Cận trung bình trọng số</strong></td><td>Độ lệch chuẩn gộp s<sub>p</sub> LUÔN nằm giữa min(s₁, s₂) và max(s₁, s₂); tỷ lệ gộp p̂ LUÔN nằm giữa p̂₁ và p̂₂</td><td>Cho s₁ = 1.26, s₂ = 1.76 thì mọi phương án nằm ngoài (1.26, 1.76) — như 2.294 (chính là s<sub>p</sub>², quên căn!) hay 1.896 — đều sai chắc!</td></tr>
    <tr><td><strong>6. Chiều biến thiên ("nếu… thì sao")</strong></td><td>Tăng độ tin cậy (95% → 99%) ⇒ KTC rộng hơn; tăng n ⇒ SE giảm, KTC hẹp hơn, |z₀| tăng; cỡ mẫu n LUÔN làm tròn LÊN</td><td>Tính ra n = 600.25 thì đáp án là 601 (không bao giờ là 600). Tăng n gấp 4 lần ⇒ SE giảm đúng một nửa (÷2).</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn vội "E. None of the other choices is correct" (hoặc sợ không dám chọn E).</strong> Nhiều câu FE FPTU có lựa chọn E (<em>không phương án nào đúng</em>). Hai lỗi trái ngược hay gặp: (1) Bạn tính ra <code>0.6683</code> còn phương án A ghi <code>0.667</code> (vì làm tròn bảng z khác chữ số cuối) rồi vội chọn E ⇒ SAI! (2) Bạn mặc định E chỉ là lựa chọn phụ cho đủ bộ, dù tính kỹ cả 4 phương án A–D đều lệch hẳn (như ở FE2 Q47 và FE4 Q30). <strong>Quy tắc:</strong> Nếu đáp số chỉ lệch <code>0.001–0.003</code>, hãy kiểm tra xem cuối đề có in sẵn giá trị <code>z</code>/<code>t</code> đã làm tròn không — luôn thay ĐÚNG con số in ở cuối đề! Chỉ chọn E khi đã kiểm lại công thức mà A–D đều lệch xa hẳn.</p></div>

<h3>4. Bảng tra z và t đọc nhanh trong phòng thi</h3>
<p>Trong đề FE MAS291, bạn hầu như không phải giở bảng phụ lục dài cho từng câu — phần lớn câu tính đều in sẵn vài con số gợi ý ở cuối câu, ví dụ <em>"Let z<sub>0.025</sub> = 1.960, z<sub>0.05</sub> = 1.645, t<sub>0.025,24</sub> = 2.064, t<sub>0.05,24</sub> = 1.711"</em> hoặc <em>"Let P(Z &lt; 1.25) = 0.8944"</em>. Điểm nguy hiểm nằm ở chỗ: <strong>đề cố tình in kèm 1–3 giá trị nhiễu</strong> (nhầm đuôi α với α/2, nhầm z với t, hoặc nhầm bậc tự do n với n − 1). Nắm chắc quy ước ký hiệu của Montgomery giúp bạn nhặt đúng con số trong 3 giây.</p>

<p><strong>Quy ước bảng tra Montgomery (xem lại chi tiết cách dựng ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bieu-do-bang-tra">Bài 5.2</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">Bài 4.7</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">Bài 7.4</a>):</strong></p>
<ul>
  <li><strong>Bảng chuẩn tích luỹ Φ(z) = P(Z ≤ z)</strong> (diện tích bên <strong>TRÁI</strong> điểm z). Muốn lấy đuôi phải: <code>P(Z &gt; z) = 1 − Φ(z)</code>. Với z âm: <code>Φ(−z) = 1 − Φ(z)</code>. Với khoảng: <code>P(a &lt; Z &lt; b) = Φ(b) − Φ(a)</code>.</li>
  <li><strong>Ký hiệu giá trị tới hạn z<sub>α</sub> và t<sub>α,ν</sub></strong> (diện tích α nằm ở <strong>ĐUÔI PHẢI</strong>!). Vì thế <code>z<sub>0.025</sub> = 1.960</code> nghĩa là <code>P(Z &gt; 1.960) = 0.025</code>, tương ứng <code>Φ(1.960) = 0.9750</code>.</li>
  <li><strong>Quy tắc chỉ số hai phía vs một phía:</strong> Với KTC hai phía mức <code>(1 − α)</code> hoặc kiểm định hai phía (<code>H₁: ≠</code>), chia đôi α ⇒ lấy cột <code>z<sub>α/2</sub></code> hoặc <code>t<sub>α/2,ν</sub></code>. Với kiểm định một phía (<code>H₁: &gt;</code> hoặc <code>&lt;</code>) hoặc cận một phía, giữ nguyên α ⇒ lấy cột <code>z<sub>α</sub></code> hoặc <code>t<sub>α,ν</sub></code> (và nhớ thêm dấu trừ cho kiểm định đuôi trái!).</li>
  <li><strong>Chặn khoảng P-value từ bảng t:</strong> Tra hàng <code>df = ν</code>, xem <code>|t₀|</code> kẹp giữa hai cột liền nhau <code>t<sub>α₁,ν</sub> &lt; |t₀| &lt; t<sub>α₂,ν</sub></code>. Khi đó P-value một phía nằm trong <code>(α₂, α₁)</code>; nếu là kiểm định hai phía thì <strong>nhân đôi cả hai đầu</strong> ⇒ <code>P-value ∈ (2α₂, 2α₁)</code>!</li>
</ul>

<table>
  <thead><tr><th>Mức tin cậy (KTC 2 phía) / Mức α kiểm định</th><th>Chỉ số đuôi phải</th><th>z<sub>chỉ số</sub> (df = ∞)</th><th>t (df = 9)</th><th>t (df = 15)</th><th>t (df = 19)</th><th>t (df = 24)</th><th>t (df = 30)</th></tr></thead>
  <tbody>
    <tr><td>KTC 80% · 1 phía α = 0.10 · 2 phía α = 0.20</td><td><code>0.10</code></td><td>1.282</td><td>1.383</td><td>1.341</td><td>1.328</td><td>1.318</td><td>1.310</td></tr>
    <tr><td>KTC 90% · 1 phía α = 0.05 · 2 phía α = 0.10</td><td><code>0.05</code></td><td><strong>1.645</strong></td><td>1.833</td><td>1.753</td><td>1.729</td><td>1.711</td><td>1.697</td></tr>
    <tr><td>KTC 95% · 1 phía α = 0.025 · 2 phía α = 0.05</td><td><code>0.025</code></td><td><strong>1.960</strong></td><td>2.262</td><td>2.131</td><td>2.093</td><td>2.064</td><td>2.042</td></tr>
    <tr><td>KTC 98% · 1 phía α = 0.01 · 2 phía α = 0.02</td><td><code>0.01</code></td><td><strong>2.326</strong></td><td>2.821</td><td>2.602</td><td>2.539</td><td>2.492</td><td>2.457</td></tr>
    <tr><td>KTC 99% · 1 phía α = 0.005 · 2 phía α = 0.01</td><td><code>0.005</code></td><td><strong>2.576</strong></td><td>3.250</td><td>2.947</td><td>2.861</td><td>2.797</td><td>2.750</td></tr>
  </tbody>
</table>

<p><strong>Nếu cuối đề in con số làm tròn nhẹ như <code>z<sub>0.05</sub> = 1.65</code> hay <code>z<sub>0.005</sub> = 2.575</code> thì sao?</strong> Hãy thay ĐÚNG hằng số in trong đề (ví dụ FE4 Q46 in <code>z<sub>0.05</sub> = 1.65</code>, FE2 Q39 in <code>z<sub>0.005</sub> = 2.575</code>), vì đáp án chấm máy được sinh ra từ chính con số đó.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy nhầm <code>z<sub>0.05</sub> = 1.645</code> cho KTC 95% hai phía, hoặc lấy <code>t<sub>0.025</sub></code> cho kiểm định một phía mức 5%.</strong> Vì "95%" và "0.05" rất dễ làm mắt hoa khi mệt, nhiều bạn chọn cột <code>0.05</code> cho KTC 95% (thực chất ra KTC 90%!). Câu thần chú chốt cứng: <strong>KTC 95% hai phía LUÔN chia đôi 5% thành 2.5% mỗi đuôi ⇒ cột <code>0.025</code> (<code>z = 1.960</code>)</strong>. Ngoài ra, với mọi bậc tự do hữu hạn <code>df</code>, <code>t<sub>α,ν</sub></code> LUÔN lớn hơn hẳn <code>z<sub>α</sub></code> — hễ chỉ biết độ lệch chuẩn mẫu <code>s</code> (chưa biết <code>σ</code>) và đề có cho <code>t</code> thì không bao giờ nhặt <code>z</code>.</p></div>

<h3>5. Sáu cặp hay nhầm nhất trong đề thi cuối kỳ</h3>
<p>Gần như mọi lỗi tính sai trong đề FE MAS291 đều rơi vào đúng <strong>6 cặp song sinh dễ nhầm</strong> dưới đây. Hãy học từng cặp đặt cạnh nhau cùng từ khoá tiếng Anh nhận diện để rẽ đúng nhánh trong chưa tới 10 giây.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">z vs t (Suy luận cho trung bình)</div><div class="lz-nsub">Biết σ tổng thể ⇒ <strong>z</strong>. Chỉ biết s của mẫu (chưa biết σ) ⇒ <strong>t</strong> với df = n − 1 (chỉ dùng z khi đề nêu rõ mẫu lớn n ≥ 30 và chỉ cung cấp bảng z).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gộp (pooled) vs Không gộp (unpooled) ở hai mẫu</div><div class="lz-nsub"><strong>Hai trung bình:</strong> "equal variances" (phương sai bằng nhau) ⇒ gộp s<sub>p</sub> (df = n₁ + n₂ − 2); khác nhau ⇒ Welch (df làm tròn XUỐNG). <strong>Hai tỷ lệ:</strong> Kiểm định H₀: p₁ = p₂ ⇒ <strong>BẮT BUỘC GỘP p̂</strong>; KTC cho p₁ − p₂ ⇒ <strong>KHÔNG GỘP</strong>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Một phía (one-sided) vs Hai phía (two-sided)</div><div class="lz-nsub">"exceeds / greater / increases" (vượt/lớn hơn/tăng) ⇒ H₁: &gt; (z<sub>α</sub>, 1 đuôi). "less / fewer / drops" (ít hơn/giảm) ⇒ H₁: &lt; (−z<sub>α</sub>, 1 đuôi). "differs / not equal / changes" (khác/thay đổi) ⇒ H₁: ≠ (±z<sub>α/2</sub>, <strong>P-value × 2</strong>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">n vs n − 1 (và n − 2, √n)</div><div class="lz-nsub">Phương sai mẫu s² chia <strong>n − 1</strong>; kiểm định/KTC t 1 mẫu dùng df = <strong>n − 1</strong>; t gộp 2 mẫu dùng df = <strong>n₁ + n₂ − 2</strong>; hồi quy tuyến tính đơn dùng df = <strong>n − 2</strong>; SE(X̄) chia cho <strong>√n</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">P(X &lt; k) vs P(X ≤ k) (Rời rạc vs Liên tục)</div><div class="lz-nsub"><strong>Biến rời rạc:</strong> P(X &lt; k) = P(X ≤ k − 1) khác hẳn P(X ≤ k); khi xấp xỉ chuẩn phải dịch ±0.5 đúng chiều. <strong>Biến liên tục:</strong> P(X = k) = 0 nên &lt; và ≤ cho đúng một kết quả.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">λ đổi đơn vị (Poisson) vs μ = 1/λ (Phân phối Mũ)</div><div class="lz-nsub"><strong>Poisson:</strong> đổi λ tỷ lệ thuận theo độ dài khoảng hỏi (12 lỗi/giờ → 3 lỗi/15 phút). <strong>Phân phối Mũ:</strong> đề hay cho <em>trung bình</em> μ = 5 phút ⇒ tốc độ là <strong>λ = 1/μ = 0.2/phút</strong>, nên P(T &gt; t) = e<sup>−t/μ</sup>.</div></div></div>
</div>

<h4>Bộ công thức cốt lõi cho 6 cặp hay nhầm (theo Montgomery &amp; Runger)</h4>

<div class="formula"><span class="lbl">CẶP 1 · z vs t MỘT MẪU (MONTGOMERY 8.1–8.2, 9.2–9.3)</span>Biết σ (z): z₀ = (x̄ − μ₀) / (σ / √n) &nbsp;·&nbsp; KTC: x̄ ± z<sub>α/2</sub> · (σ / √n)<br>Chưa biết σ (t): t₀ = (x̄ − μ₀) / (s / √n) &nbsp;·&nbsp; KTC: x̄ ± t<sub>α/2, n−1</sub> · (s / √n), &nbsp; df = n − 1</div>

<div class="formula"><span class="lbl">CẶP 2 · HAI MẪU GỘP vs KHÔNG GỘP (MONTGOMERY 10.2, 10.6)</span>2 trung bình σ₁² = σ₂² (gộp): s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²] / (n₁ + n₂ − 2), &nbsp; df = n₁ + n₂ − 2<br>t₀ = (x̄₁ − x̄₂ − Δ₀) / [s<sub>p</sub> · √(1/n₁ + 1/n₂)]<br>KIỂM ĐỊNH 2 tỷ lệ (GỘP): p̂ = (X₁ + X₂) / (n₁ + n₂), &nbsp; z₀ = (p̂₁ − p̂₂) / √[p̂(1 − p̂)(1/n₁ + 1/n₂)]<br>KTC 2 tỷ lệ (KHÔNG GỘP): (p̂₁ − p̂₂) ± z<sub>α/2</sub> · √[p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂]</div>

<div class="formula"><span class="lbl">CẶP 3 &amp; CẶP 5 · HIỆU CHỈNH LIÊN TỤC (±0.5) &amp; P-VALUE HAI PHÍA (MONTGOMERY 4.6, 9.2)</span>Nhị thức → Chuẩn (khi np &gt; 5 và n(1 − p) &gt; 5): μ = np, &nbsp; σ = √[np(1 − p)]<br>P(X ≤ k) ≈ Φ((k + 0.5 − μ)/σ) &nbsp;·&nbsp; P(X &lt; k) = P(X ≤ k − 1) ≈ Φ((k − 0.5 − μ)/σ)<br>P(X ≥ k) ≈ 1 − Φ((k − 0.5 − μ)/σ) &nbsp;·&nbsp; P(X &gt; k) = P(X ≥ k + 1) ≈ 1 − Φ((k + 0.5 − μ)/σ)<br>P-value hai phía (H₁: ≠): P-value = 2 · P(Z &gt; |z₀|) &nbsp;hoặc&nbsp; 2 · P(T<sub>ν</sub> &gt; |t₀|)</div>

<div class="formula"><span class="lbl">CẶP 4 &amp; CẶP 6 · ĐỔI ĐƠN VỊ POISSON, TỐC ĐỘ MŨ &amp; BẬC TỰ DO HỒI QUY (MONTGOMERY 3.9, 4.8, 11.4, 11.8)</span>Poisson (khoảng mới t): λ<sub>mới</sub> = λ<sub>gốc</sub> · (t<sub>mới</sub> / t<sub>gốc</sub>), &nbsp; P(X = k) = e<sup>−λ</sup> · λ<sup>k</sup> / k!<br>Phân phối Mũ (cho trung bình μ): λ = 1 / μ, &nbsp; P(T &gt; t) = e<sup>−λt</sup> = e<sup>−t/μ</sup>, &nbsp; P(T ≤ t) = 1 − e<sup>−λt</sup><br>Hồi quy tuyến tính đơn (df = n − 2): t₀ = (β̂₁ − β₁,₀) / se(β̂₁), &nbsp; SS<sub>R</sub> = r² · SS<sub>T</sub>, &nbsp; σ̂² = SS<sub>E</sub> / (n − 2)</div>

<ul>
  <li><strong>Điều kiện áp dụng cần kiểm trước khi thay số:</strong> Xấp xỉ chuẩn cho Nhị thức cần <code>np &gt; 5</code> và <code>n(1 − p) &gt; 5</code> (cho Poisson cần <code>λ &gt; 5</code>). Công thức chuẩn cho hai tỷ lệ cần mẫu lớn (<code>n₁p̂₁, n₁(1 − p̂₁), n₂p̂₂, n₂(1 − p̂₂) ≥ 5</code>). Kiểm định t gộp hai trung bình cần hai mẫu độc lập từ tổng thể chuẩn có <em>phương sai bằng nhau</em> (<code>σ₁² = σ₂²</code>); nếu phương sai khác nhau thì dùng sai số chuẩn Welch <code>√(s₁²/n₁ + s₂²/n₂)</code> và làm tròn <strong>XUỐNG</strong> bậc tự do Welch <code>ν</code> thành số nguyên theo đúng Montgomery 10.2 (xem lại chi tiết ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">Bài 9.5</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">Bài 9.6</a>).</li>
</ul>

<table>
  <thead><tr><th>Cặp hay nhầm</th><th>Từ khoá tiếng Anh trong đề FE</th><th>Lựa chọn ĐÚNG</th><th>Phương án nhiễu kinh điển</th></tr></thead>
  <tbody>
    <tr><td><strong>1. z vs t</strong></td><td>"known standard deviation σ = …" vs "sample standard deviation s = …"</td><td>z khi biết σ; t (df = n − 1) khi chỉ có s</td><td>Dùng z<sub>0.025</sub> = 1.96 khi n = 20 và chỉ biết s</td></tr>
    <tr><td><strong>2. Gộp vs không gộp</strong></td><td>"assume equal variances" / "test H₀: p₁ = p₂" vs "construct CI for p₁ − p₂"</td><td>Gộp s<sub>p</sub> (phương sai bằng); gộp p̂ (kiểm định); <strong>KHÔNG gộp</strong> (KTC p₁ − p₂)</td><td>Gộp p̂ trong KTC 2 tỷ lệ, hoặc quên lấy căn √ của s<sub>p</sub>²</td></tr>
    <tr><td><strong>3. 1 phía vs 2 phía</strong></td><td>"exceeds / less than / at least" vs "differs / not equal / same"</td><td>1 phía dùng α (không ×2); 2 phía dùng α/2 và P-value × 2</td><td>Quên nhân 2 cho P-value hai phía (chính là bẫy đáp án ở FE4 Q40/41!)</td></tr>
    <tr><td><strong>4. n vs n − 1 / n − 2</strong></td><td>"sample variance", "1-sample t", "regression slope/intercept/ρ"</td><td>n − 1 (s² mẫu, t 1 mẫu); n − 2 (hồi quy β̂₀, β̂₁, tương quan ρ)</td><td>Dùng df = n − 1 cho hệ số chặn hoặc kiểm định tương quan (FE4 Q48, PT3 Q14)</td></tr>
    <tr><td><strong>5. &lt; vs ≤</strong></td><td>"fewer than k / less than k" vs "at most k / no more than k"</td><td>Rời rạc: &lt; k dừng ở k − 1 (CC: k − 0.5); ≤ k gồm k (CC: k + 0.5)</td><td>Đọc "greater than 25 and smaller than 35" thành [25, 35] hoặc [24.5, 35.5]</td></tr>
    <tr><td><strong>6. Đổi λ / Mũ μ</strong></td><td>"per hour … in 15 minutes" / "exponential with mean 5 minutes"</td><td>Đổi λ sang 15 phút; đặt λ = 1/5 = 0.2 cho phân phối Mũ</td><td>Giữ nguyên λ = 12/giờ cho 15 phút, hoặc viết e<sup>−5t</sup> thay vì e<sup>−t/5</sup></td></tr>
  </tbody>
</table>

<h3>6. Câu khái niệm ăn điểm nhanh: tham số/thống kê, loại nghiên cứu và sai lầm loại I/II</h3>
<p>Đề FE nào cũng có một cụm câu khái niệm thuần chỉ mất <strong>20–30 giây/câu</strong> — không cần bấm máy tính — nhưng sinh viên vẫn hay mất điểm oan vì nhầm hai từ tiếng Anh gần giống nhau. Hãy thuộc lòng 4 trụ cột khái niệm này cho Lượt 1:</p>

<h4>Trụ cột A — Tham số (Parameter) vs Thống kê (Statistic) &amp; Tổng thể vs Mẫu (Montgomery 1.2)</h4>
<ul>
  <li><strong>Mẹo nhớ P–P và S–S:</strong> <strong>P</strong>opulation (tổng thể) → <strong>P</strong>arameter (tham số — con số cố định chưa biết của cả tổng thể: <code>μ, σ, σ², p, β₀, β₁, ρ</code>). <strong>S</strong>ample (mẫu) → <strong>S</strong>tatistic (thống kê — con số tính từ tập mẫu lấy ra: <code>x̄, s, s², p̂, β̂₀, β̂₁, r</code>).</li>
  <li><strong>Từ khoá tiếng Anh:</strong> "all ovens produced by the manufacturer" (toàn bộ lò do hãng sản xuất) = <strong>population</strong>; "the 42 ovens measured" (42 chiếc đem đo) = <strong>sample</strong>; "summarizing characteristics of employees of a firm" (thu thập &amp; tóm tắt dữ liệu của chính nhóm đó) = <strong>descriptive statistics</strong> (thống kê mô tả); "using 42 ovens to draw conclusions about all ovens" = <strong>inferential statistics</strong> (thống kê suy luận).</li>
</ul>

<h4>Trụ cột B — Ba loại thu thập dữ liệu / nghiên cứu (Montgomery 1.2; xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">Bài 1.2</a>)</h4>
<ul>
  <li><strong>Retrospective study (nghiên cứu hồi cứu):</strong> Lục lại <em>dữ liệu lịch sử</em> đã được ghi nhận trong quá khứ (vd số liệu dịch cúm 1918, log máy chủ năm ngoái). Nhanh, rẻ nhưng dễ thiếu biến và nhiễu.</li>
  <li><strong>Observational study (nghiên cứu quan sát):</strong> Quan sát đối tượng trong <em>môi trường tự nhiên</em> ngay lúc đó mà <em>không</em> can thiệp hay gán tác động (treatment) nào (vd ngồi quan sát khách chọn quầy hàng). Không chứng minh chặt được nhân quả.</li>
  <li><strong>Designed experiment (thí nghiệm thiết kế):</strong> Chủ động áp các <em>treatment</em> (phương án tác động) có kiểm soát lên đối tượng (vd chia ngẫu nhiên người dùng vào giao diện A vs B) rồi ghi kết quả. Đây là chuẩn vàng để kết luận <strong>nhân quả</strong>.</li>
</ul>

<h4>Trụ cột C — Sai lầm loại I (α), Sai lầm loại II (β), Lực kiểm định (1 − β) &amp; Câu chữ P-value / KTC (Montgomery 8.1, 9.1; <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">Bài 8.2</a>)</h4>
<table>
  <thead><tr><th>Quyết định của bạn / Sự thật ngoài đời</th><th>H₀ ĐÚNG (vô tội / không có hiệu ứng)</th><th>H₀ SAI (có tội / có hiệu ứng thật)</th></tr></thead>
  <tbody>
    <tr><td><strong>Bác bỏ H₀ (Reject H₀)</strong></td><td><strong>Sai lầm loại I (Type I error)</strong> — báo động giả · Xác suất = <strong>α</strong> (mức ý nghĩa)</td><td><strong>Quyết định ĐÚNG!</strong> · Xác suất = <strong>1 − β (Power — lực kiểm định)</strong></td></tr>
    <tr><td><strong>Không bác bỏ H₀ (Fail to reject H₀)</strong></td><td><strong>Quyết định ĐÚNG!</strong> · Xác suất = <strong>1 − α</strong></td><td><strong>Sai lầm loại II (Type II error)</strong> — bỏ lọt · Xác suất = <strong>β</strong></td></tr>
  </tbody>
</table>
<ul>
  <li><strong>Các bẫy câu chữ đề FE cực thích hỏi:</strong>
    (1) Không bao giờ nói <em>"accept H₀"</em> (chấp nhận H₀) — luôn chọn <em>"fail to reject H₀"</em> / <em>"do not reject H₀"</em> (chưa đủ bằng chứng bác bỏ H₀).
    (2) <strong>P-value</strong> là xác suất gặp dữ liệu cực đoan từ mức này trở lên <em>nếu H₀ đúng</em> — nó <strong>KHÔNG</strong> phải xác suất để H₀ đúng!
    (3) Nếu KTC 95% là <code>(0.438, 0.642)</code> và đề hỏi "Có phải p = 0.60 không?", đáp án đúng là <em>"Maybe — 0.60 là một giá trị hợp lý (believable value)"</em>, KHÔNG phải "Đúng, chắc 90%/95% rằng p = 0.60".
    (4) Với cỡ mẫu <code>n</code> cố định, giảm <code>α</code> làm tăng <code>β</code>; tăng cỡ mẫu <code>n</code> giúp giảm <strong>cả hai</strong> sai lầm (tăng lực kiểm định <code>1 − β</code>).</li>
</ul>

<h4>Trụ cột D — Danh mục chốt điểm khái niệm nhanh Ch 2–11</h4>
<ul>
  <li><strong>Xung khắc (mutually exclusive) ≠ Độc lập (independent):</strong> Khi <code>P(A) &gt; 0</code> và <code>P(B) &gt; 0</code>, hai biến cố xung khắc (<code>P(A ∩ B) = 0</code>) LUÔN <strong>phụ thuộc</strong> — không thể vừa xung khắc vừa độc lập!</li>
  <li><strong>Biến ngẫu nhiên liên tục (continuous RV):</strong> Gắn với phép đo (cân nặng, thời gian, chiều dài), miền giá trị vô hạn không đếm được (<em>uncountable</em> — chú ý câu hỏi "countable infinite" là SAI!); <code>P(X = c) = 0</code>; hàm mật độ <code>f(x)</code> có thể &gt; 1 và <strong>không bằng</strong> <code>P(X = x)</code>.</li>
  <li><strong>Box plot &amp; tứ phân vị:</strong> <code>Q₂</code> = phân vị 50 = trung vị (median); phía trên <code>Q₁</code> chứa ~75% dữ liệu (không phải 25%!); trung vị hay tứ phân vị <em>không bắt buộc</em> phải là một số có mặt nguyên văn trong tập dữ liệu (vd trung bình hai số giữa khi <code>n</code> chẵn).</li>
  <li><strong>CLT (Định lý giới hạn trung tâm):</strong> <code>E(X̄) = μ</code> luôn đúng; độ lệch chuẩn của <code>X̄</code> là <code>σ/√n</code> (KHÔNG phải <code>σ</code>!); khi <code>n</code> lớn, phân phối của <code>X̄</code> xấp xỉ chuẩn bất kể hình dạng tổng thể (nếu tổng thể đã chuẩn thì đúng với mọi <code>n</code>).</li>
  <li><strong>Hồi quy tuyến tính đơn:</strong> Phần dư (residual) là <code>e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub></code>; phương pháp bình phương tối thiểu tối thiểu hoá <strong>SS<sub>E</sub></strong> (Error sum of squares); hệ số góc <code>β̂₁</code> = mức thay đổi dự báo của Y khi X tăng 1 đơn vị; đơn vị của Y và X có thể hoàn toàn khác nhau; <code>r</code> chỉ đo độ mạnh quan hệ <em>tuyến tính</em> và không chứng minh nhân quả.</li>
</ul>

<h3>✍ Ví dụ tính tay</h3>
<p>Hãy luyện 4 ví dụ chuẩn tầm đề FE theo độ khó tăng dần từ Lượt 1 tới Lượt 3. Ở mỗi ví dụ, tập đúng thói quen phòng thi: <strong>bắt từ khoá tiếng Anh → ước lượng chặn khoảng → thay số từng bước → kiểm lại bằng Python</strong>.</p>

<h4>Ví dụ 1 (Lượt 1/2 — Ch 3 &amp; Ch 4: Poisson đổi đơn vị, &lt; vs ≤, và Phân phối Mũ μ vs λ)</h4>
<p><strong>Đề bài:</strong> Trên hệ thống <code>cuongthai.com</code> <em>(số giả định minh hoạ)</em>, lỗi timeout ở backend xảy ra theo quá trình Poisson với tốc độ trung bình <strong>12 lỗi mỗi giờ</strong>.<br>
(a) Tìm xác suất trong một khung <strong>15 phút</strong> chọn ngẫu nhiên có <strong>nhiều nhất 2 lỗi</strong> (<em>at most 2 errors</em>).<br>
(b) Thời gian chờ <code>T</code> (tính bằng phút) giữa hai lỗi liên tiếp tuân theo phân phối Mũ (exponential) với trung bình <strong>μ = 5 phút</strong>. Tìm xác suất phải chờ <strong>hơn 8 phút</strong> (<em>more than 8 minutes</em>) mới gặp lỗi kế tiếp.</p>

<p><strong>Bước 1 — Nhận diện dạng &amp; ước lượng nhanh:</strong><br>
- Ý (a): Từ khoá "Poisson", "12 per hour", "15-minute" ⇒ <strong>BẮT BUỘC đổi đơn vị λ</strong>! "at most 2" ⇒ <code>P(X ≤ 2)</code> (gồm 0, 1, 2 — KHÔNG phải <code>&lt; 2</code>). Trung bình là 3 lỗi nên xác suất ≤ 2 hơi nhỏ hơn một nửa ⇒ ước lượng tầm 0.40–0.45.<br>
- Ý (b): "exponential", "mean μ = 5 minutes" ⇒ <strong>λ = 1/5 = 0.2 lỗi/phút</strong> (KHÔNG dùng λ = 5!). "more than 8 minutes" ⇒ <code>P(T &gt; 8) = e<sup>−λ·8</sup></code>. Vì 8 &gt; 5 nên xác suất sống sót phải nhỏ hơn <code>e<sup>−1</sup> ≈ 0.37</code> ⇒ ước lượng quanh 0.20.</p>

<p><strong>Bước 2 — Tính tay từng bước:</strong><br>
- Ý (a): Đổi tốc độ về khung 15 phút (= 0.25 giờ): <code>λ<sub>15</sub> = 12 · (15 / 60) = 3.0</code>.<br>
- <code>P(X ≤ 2) = P(X = 0) + P(X = 1) + P(X = 2) = e<sup>−3</sup> · (3<sup>0</sup>/0! + 3<sup>1</sup>/1! + 3<sup>2</sup>/2!)</code><br>
- <code>= e<sup>−3</sup> · (1 + 3 + 4.5) = 8.5 · e<sup>−3</sup> ≈ 8.5 · 0.049787 ≈ <strong>0.4232</strong></code>.<br>
- <em>Soát bẫy nhiễu:</em> Đọc nhầm "at most 2" thành <code>P(X &lt; 2) = P(X ≤ 1)</code> ra <code>4·e<sup>−3</sup> = 0.1991</code>; quên đổi đơn vị (để nguyên λ = 12) ra <code>0.0005</code>!<br>
- Ý (b): <code>λ = 1 / μ = 1 / 5 = 0.2</code> lỗi/phút.<br>
- <code>P(T &gt; 8) = e<sup>−0.2 · 8</sup> = e<sup>−1.6</sup> ≈ <strong>0.2019</strong></code>.<br>
- <em>Soát bẫy nhiễu:</em> Tính <code>1 − e<sup>−1.6</sup> = 0.7981</code> là tính nhầm <code>P(T ≤ 8)</code> (ngược chiều); lấy <code>λ = 5</code> thay vào ra <code>e<sup>−40</sup> ≈ 0.0000</code>.</p>

<p><strong>Kết luận:</strong> Xác suất gặp nhiều nhất 2 lỗi timeout trong 15 phút là <strong>0.4232</strong> (42.32%), và xác suất chờ quá 8 phút mới có lỗi kế tiếp là <strong>0.2019</strong> (20.19%).</p>

<pre><code class="language-python">import math
from tk import poisson_pmf, poisson_cdf

print("=== EXAMPLE 1: POISSON UNIT CONVERSION &amp; EXPONENTIAL MEAN vs LAMBDA ===")

# Part (a): 12 timeout errors per hour -&gt; 15-minute window (0.25 hour)
lam_hour = 12.0
lam_15min = lam_hour * (15.0 / 60.0)
p_le_2 = poisson_cdf(2, lam_15min)
p_lt_2 = poisson_cdf(1, lam_15min)          # Trap 1: P(X &lt; 2) = P(X &lt;= 1)
p_wrong_unit = poisson_cdf(2, lam_hour)     # Trap 2: forgot to convert lambda

print(f"(a) Converted lambda (15 min)        = {lam_15min:.4f}")
print(f"(a) P(X &lt;= 2) [correct]              = {p_le_2:.4f}")
print(f"(a) P(X &lt; 2) = P(X &lt;= 1) [trap &lt;]    = {p_lt_2:.4f}")
print(f"(a) P(X &lt;= 2) with lam=12 [trap unit]= {p_wrong_unit:.4f}")

# Part (b): Exponential inter-arrival time, mean mu = 5 min -&gt; lambda = 1/5 = 0.2/min
mu_exp = 5.0
lam_exp = 1.0 / mu_exp
p_gt_8 = math.exp(-lam_exp * 8.0)
p_le_8 = 1.0 - p_gt_8                       # Trap 1: computed P(T &lt;= 8) instead of &gt; 8
p_wrong_lam = math.exp(-mu_exp * 8.0)       # Trap 2: used mu=5 as lambda

print(f"(b) Exponential rate lambda = 1/mu   = {lam_exp:.4f} per min")
print(f"(b) P(T &gt; 8) [correct]               = {p_gt_8:.4f}")
print(f"(b) P(T &lt;= 8) [trap direction]       = {p_le_8:.4f}")
print(f"(b) exp(-5 * 8) [trap mu as lambda]  = {p_wrong_lam:.4f}")</code></pre>
<div class="out">=== EXAMPLE 1: POISSON UNIT CONVERSION &amp; EXPONENTIAL MEAN vs LAMBDA ===
(a) Converted lambda (15 min)        = 3.0000
(a) P(X &lt;= 2) [correct]              = 0.4232
(a) P(X &lt; 2) = P(X &lt;= 1) [trap &lt;]    = 0.1991
(a) P(X &lt;= 2) with lam=12 [trap unit]= 0.0005
(b) Exponential rate lambda = 1/mu   = 0.2000 per min
(b) P(T &gt; 8) [correct]               = 0.2019
(b) P(T &lt;= 8) [trap direction]       = 0.7981
(b) exp(-5 * 8) [trap mu as lambda]  = 0.0000</div>

<h4>Ví dụ 2 (Lượt 2 — Ch 4 &amp; Ch 6: Xấp xỉ chuẩn ±0.5 với dấu &lt; chặt và phân phối mẫu X̄)</h4>
<p><strong>Đề bài:</strong><br>
(a) Một dây chuyền kiểm thử gói tin có tỷ lệ lỗi <strong>p = 0.12</strong>. Chọn ngẫu nhiên độc lập <strong>n = 250</strong> gói tin. Dùng xấp xỉ chuẩn có hiệu chỉnh liên tục để tính xác suất số gói tin lỗi <code>X</code> <strong>lớn hơn 25 và nhỏ hơn 35</strong> (<em>greater than 25 and less than 35</em>, tức <code>P(25 &lt; X &lt; 35)</code>).<br>
(b) Độ trễ phản hồi API tuân theo phân phối chuẩn với <strong>μ = 180 ms</strong> và <strong>σ = 24 ms</strong>. Lấy mẫu ngẫu nhiên <strong>n = 36</strong> yêu cầu. Tính <code>P(X̄ &gt; 186)</code>.</p>

<p><strong>Bước 1 — Nhận diện dạng &amp; ước lượng nhanh:</strong><br>
- Ý (a): Biến rời rạc Nhị thức <code>X ~ B(250, 0.12)</code>; kiểm điều kiện <code>np = 30 &gt; 5</code> và <code>n(1 − p) = 220 &gt; 5</code> ✓. Bất đẳng thức chặt <code>25 &lt; X &lt; 35</code> là các số nguyên <strong>từ 26 đến 34</strong> ⇒ hiệu chỉnh liên tục phủ đúng đoạn <strong>[25.5, 34.5]</strong> (đối xứng quanh μ = 30, khoảng cách 4.5 ≈ 0.88σ ⇒ hơi nhỏ hơn 68%, ước lượng quanh 0.62).<br>
- Ý (b): Đề hỏi về <strong>trung bình mẫu X̄</strong> (KHÔNG phải một yêu cầu đơn lẻ!) ⇒ chia σ cho <code>√36 = 6</code> ⇒ <code>SE = 4</code> ms. Cách tâm <code>+6 ms = +1.5σ</code> ⇒ theo quy tắc 68–95–99.7, đuôi phải CHẮC CHẮN nằm giữa 0.023 và 0.16 (≈ 0.067).</p>

<p><strong>Bước 2 — Tính tay từng bước:</strong><br>
- Ý (a): <code>μ = np = 250 · 0.12 = 30.0</code>, <code>σ = √(250 · 0.12 · 0.88) = √26.4 ≈ 5.1381</code>.<br>
- <code>z<sub>lo</sub> = (25.5 − 30) / 5.1381 = −4.5 / 5.1381 ≈ −0.8758</code> (làm tròn bảng z 2 chữ số: <code>−0.88</code>).<br>
- <code>z<sub>hi</sub> = (34.5 − 30) / 5.1381 = +4.5 / 5.1381 ≈ +0.8758</code> (làm tròn bảng z 2 chữ số: <code>+0.88</code>).<br>
- Dùng z chính xác bằng Python: <code>Φ(0.8758) − Φ(−0.8758) ≈ <strong>0.6189</strong></code> (khớp Nhị thức chính xác <code>0.6191</code> chỉ lệch 0.0002!).<br>
- <em>Lưu ý lệch do làm tròn khi tra bảng:</em> Nếu làm tròn <code>z</code> 2 chữ số theo bảng Montgomery (<code>±0.88</code>), ta được <code>Φ(0.88) − Φ(−0.88) = 0.8106 − 0.1894 = 0.6212</code> (Python trên ±0.88 cho <code>0.6211</code>). Khi đề FE in sẵn <code>P(Z &lt; 0.88) = 0.8106</code>, hãy chọn phương án khớp với giá trị tra bảng (<code>0.621</code>) — đừng tưởng lệch 0.002 là chọn "None of the other choices"!<br>
- <em>Soát bẫy nhiễu:</em> Quên hiệu chỉnh liên tục (dùng 25 đến 35) nhảy vọt lên <code>0.6695</code> (lệch &gt; 0.05); đọc nhầm <code>&lt;</code> thành <code>≤</code> (dùng 24.5 đến 35.5) vọt lên <code>0.7156</code> (lệch gần 0.10).<br>
- Ý (b): <code>SE(X̄) = σ / √n = 24 / √36 = 24 / 6 = 4.0</code>.<br>
- <code>z = (186 − 180) / 4.0 = 1.50</code>.<br>
- <code>P(X̄ &gt; 186) = 1 − Φ(1.50) = 1 − 0.9332 = <strong>0.0668</strong></code>.<br>
- <em>Soát bẫy nhiễu:</em> Quên chia <code>√n</code> ra <code>z = 6/24 = 0.25</code> ⇒ <code>0.4013</code> (bị bộ lọc 68–95–99.7 loại ngay từ đầu!).</p>

<p><strong>Kết luận:</strong> Xấp xỉ chuẩn có hiệu chỉnh liên tục cho <strong>0.6189</strong> (hoặc <strong>0.6211</strong> khi làm tròn bảng z 2 chữ số), và xác suất độ trễ trung bình của 36 yêu cầu vượt 186 ms là <strong>0.0668</strong>.</p>

<pre><code class="language-python">import math
from tk import binom_pmf, z_cdf

print("=== EXAMPLE 2: NORMAL APPROXIMATION (+/-0.5) &amp; SAMPLING DISTRIBUTION OF Xbar ===")

# Part (a): X ~ Binomial(n=250, p=0.12), find P(25 &lt; X &lt; 35) = P(26 &lt;= X &lt;= 34)
n, p = 250, 0.12
mu = n * p
sigma = math.sqrt(n * p * (1.0 - p))

# Exact binomial sum for k = 26..34
p_exact = sum(binom_pmf(k, n, p) for k in range(26, 35))

# Normal approximation WITH continuity correction: 25.5 to 34.5
z_lo_exact = (25.5 - mu) / sigma
z_hi_exact = (34.5 - mu) / sigma
p_cc_exact = z_cdf(z_hi_exact) - z_cdf(z_lo_exact)

# Table-rounded z to 2 decimal places (Montgomery z-table: -0.88 and +0.88)
z_lo_tab = round(z_lo_exact, 2)
z_hi_tab = round(z_hi_exact, 2)
p_cc_tab = z_cdf(z_hi_tab) - z_cdf(z_lo_tab)

# Traps: (1) no continuity correction (25 to 35); (2) treated &lt; as &lt;= (24.5 to 35.5)
p_no_cc = z_cdf((35.0 - mu) / sigma) - z_cdf((25.0 - mu) / sigma)
p_wrong_ineq = z_cdf((35.5 - mu) / sigma) - z_cdf((24.5 - mu) / sigma)

print(f"(a) mu = {mu:.4f}, sigma = {sigma:.4f}")
print(f"(a) Exact Binomial P(26 &lt;= X &lt;= 34)       = {p_exact:.4f}")
print(f"(a) z_lo = {z_lo_exact:.4f} (tab {z_lo_tab:.2f}), z_hi = {z_hi_exact:.4f} (tab {z_hi_tab:.2f})")
print(f"(a) Normal approx + CC (Python exact)     = {p_cc_exact:.4f}")
print(f"(a) Normal approx + CC (2-dec z-table)    = {p_cc_tab:.4f}")
print(f"(a) Trap 1: no continuity correction      = {p_no_cc:.4f}")
print(f"(a) Trap 2: misread &lt; as &lt;= (24.5..35.5)  = {p_wrong_ineq:.4f}")

# Part (b): API latency ~ N(180, sigma=24), sample n=36 -&gt; P(Xbar &gt; 186)
mu_b, sigma_b, n_b = 180.0, 24.0, 36
se_b = sigma_b / math.sqrt(n_b)
z_b = (186.0 - mu_b) / se_b
p_gt_186 = 1.0 - z_cdf(z_b)

# Trap: forgot sqrt(n)
z_b_trap = (186.0 - mu_b) / sigma_b
p_b_trap = 1.0 - z_cdf(z_b_trap)

print(f"(b) SE(Xbar) = {se_b:.4f}, z = {z_b:.4f}")
print(f"(b) P(Xbar &gt; 186) [correct]               = {p_gt_186:.4f}")
print(f"(b) P(X &gt; 186) [trap forgot sqrt(n)]      = {p_b_trap:.4f} (z={z_b_trap:.4f})")</code></pre>
<div class="out">=== EXAMPLE 2: NORMAL APPROXIMATION (+/-0.5) &amp; SAMPLING DISTRIBUTION OF Xbar ===
(a) mu = 30.0000, sigma = 5.1381
(a) Exact Binomial P(26 &lt;= X &lt;= 34)       = 0.6191
(a) z_lo = -0.8758 (tab -0.88), z_hi = 0.8758 (tab 0.88)
(a) Normal approx + CC (Python exact)     = 0.6189
(a) Normal approx + CC (2-dec z-table)    = 0.6211
(a) Trap 1: no continuity correction      = 0.6695
(a) Trap 2: misread &lt; as &lt;= (24.5..35.5)  = 0.7156
(b) SE(Xbar) = 4.0000, z = 1.5000
(b) P(Xbar &gt; 186) [correct]               = 0.0668
(b) P(X &gt; 186) [trap forgot sqrt(n)]      = 0.4013 (z=0.2500)</div>

<h4>Ví dụ 3 (Lượt 2/3 — Ch 8 &amp; Ch 9: Hai tỷ lệ — Kiểm định GỘP vs KTC KHÔNG GỘP + kiểm trung điểm)</h4>
<p><strong>Đề bài:</strong> Trong thử nghiệm A/B nút đăng ký trên <code>cuongthai.com</code> <em>(số giả định minh hoạ)</em>, bản A đạt <strong>X₁ = 52</strong> lượt đăng ký trên <strong>n₁ = 200</strong> lượt ghé thăm, còn bản B đạt <strong>X₂ = 45</strong> lượt đăng ký trên <strong>n₂ = 250</strong> lượt ghé thăm.<br>
(a) Kiểm định <code>H₀: p₁ = p₂</code> đối lập <code>H₁: p₁ ≠ p₂</code> ở mức <code>α = 0.05</code>: tính thống kê kiểm định <code>z₀</code> và P-value hai phía.<br>
(b) Xây dựng <strong>khoảng tin cậy 95% hai phía</strong> cho <code>p₁ − p₂</code> (cho <code>z<sub>0.025</sub> = 1.96</code>).</p>

<p><strong>Bước 1 — Nhận diện dạng &amp; ước lượng nhanh:</strong><br>
- <code>p̂₁ = 52 / 200 = 0.2600</code>, <code>p̂₂ = 45 / 250 = 0.1800</code>, hiệu <code>p̂₁ − p̂₂ = +0.0800</code> (số dương ⇒ <code>z₀</code> BẮT BUỘC dương, và trung điểm KTC BẮT BUỘC bằng <code>0.0800</code>!).<br>
- Ý (a) là <strong>kiểm định H₀: p₁ = p₂</strong> ⇒ <strong>BẮT BUỘC GỘP p̂</strong> (nằm giữa 0.18 và 0.26), và vì <code>H₁: ≠</code> nên P-value <strong>PHẢI × 2</strong>.<br>
- Ý (b) là <strong>khoảng tin cậy cho p₁ − p₂</strong> ⇒ <strong>KHÔNG ĐƯỢC GỘP</strong>!</p>

<p><strong>Bước 2 — Tính tay từng bước:</strong><br>
- Ý (a) Kiểm định gộp:<br>
  - <code>p̂ = (52 + 45) / (200 + 250) = 97 / 450 ≈ 0.2156</code> (kiểm cận: nằm giữa 0.18 và 0.26 ✓).<br>
  - <code>SE<sub>pool</sub> = √[0.21556 · 0.78444 · (1/200 + 1/250)] = √(0.16909 · 0.009) ≈ 0.0390</code>.<br>
  - <code>z₀ = (0.26 − 0.18) / 0.03901 ≈ <strong>+2.0507</strong></code>.<br>
  - P-value hai phía = <code>2 · P(Z &gt; 2.0507) ≈ 2 · 0.02015 = <strong>0.0403</strong></code>.<br>
  - Vì <code>P-value = 0.0403 &lt; 0.05</code> (tương đương <code>|2.0507| &gt; 1.96</code>) ⇒ <strong>Bác bỏ H₀</strong>.<br>
  - <em>Soát bẫy nhiễu:</em> Quên nhân 2 ra <code>0.0201</code>; dùng SE không gộp trong kiểm định ra <code>z₀ = 2.0304</code>.<br>
- Ý (b) KTC 95% không gộp:<br>
  - <code>SE<sub>unpool</sub> = √[0.26(0.74)/200 + 0.18(0.82)/250] = √(0.000962 + 0.0005904) = √0.0015524 ≈ 0.0394</code>.<br>
  - <code>ME = 1.96 · 0.03940 ≈ 0.0772</code>.<br>
  - KTC 95% = <code>0.0800 ± 0.0772 = <strong>(0.0028, 0.1572)</strong></code>.<br>
  - <em>Tự kiểm nhanh:</em> Trung điểm <code>(0.0028 + 0.1572) / 2 = 0.0800 = p̂₁ − p̂₂</code> ✓. Ngoài ra, số <code>0</code> nằm <strong>ngoài</strong> <code>(0.0028, 0.1572)</code>, hoàn toàn thống nhất với quyết định bác bỏ <code>H₀</code> ở mức <code>α = 0.05</code>!</p>

<p><strong>Kết luận:</strong> Ở mức <code>α = 0.05</code>, có đủ bằng chứng thống kê cho thấy hai tỷ lệ đăng ký khác nhau (<code>z₀ = 2.0507</code>, <code>P = 0.0403</code>), và KTC 95% cho <code>p₁ − p₂</code> là <strong>(0.0028, 0.1572)</strong>.</p>

<pre><code class="language-python">import math
from tk import z_cdf, z_ppf

print("=== EXAMPLE 3: TWO PROPORTIONS (POOLED TEST vs UNPOOLED CI) ===")

n1, x1 = 200, 52
n2, x2 = 250, 45
p1 = x1 / n1
p2 = x2 / n2
diff = p1 - p2

# Part (a): Two-sided hypothesis test H0: p1 = p2 (MUST POOL)
p_pool = (x1 + x2) / (n1 + n2)
se_pool = math.sqrt(p_pool * (1.0 - p_pool) * (1.0 / n1 + 1.0 / n2))
z0 = diff / se_pool
pval_two = 2.0 * (1.0 - z_cdf(abs(z0)))
pval_one_trap = 1.0 - z_cdf(abs(z0))

# Trap: unpooled SE used inside hypothesis test
se_unpool = math.sqrt(p1 * (1.0 - p1) / n1 + p2 * (1.0 - p2) / n2)
z0_unpool_trap = diff / se_unpool

print(f"(a) p1_hat = {p1:.4f}, p2_hat = {p2:.4f}, diff = {diff:.4f}")
print(f"(a) Pooled p_hat = {p_pool:.4f}, SE_pool = {se_pool:.4f}")
print(f"(a) z0 (pooled, correct)              = {z0:.4f}")
print(f"(a) Two-sided P-value (x2, correct)   = {pval_two:.4f}")
print(f"(a) One-sided P-value [trap no x2]    = {pval_one_trap:.4f}")
print(f"(a) z0 (unpooled) [trap wrong SE]     = {z0_unpool_trap:.4f}")

# Part (b): 95% two-sided CI for p1 - p2 (MUST NOT POOL)
z_crit_exact = z_ppf(0.975)
z_crit_tab = 1.96
lo_exact = diff - z_crit_exact * se_unpool
hi_exact = diff + z_crit_exact * se_unpool
lo_tab = diff - z_crit_tab * se_unpool
hi_tab = diff + z_crit_tab * se_unpool

# Trap: used pooled SE for CI
lo_pool_trap = diff - z_crit_tab * se_pool
hi_pool_trap = diff + z_crit_tab * se_pool

print(f"(b) Unpooled SE = {se_unpool:.4f}")
print(f"(b) 95% CI (z=1.96 table)             = ({lo_tab:.4f}, {hi_tab:.4f})")
print(f"(b) 95% CI (z=1.9600 exact)           = ({lo_exact:.4f}, {hi_exact:.4f})")
print(f"(b) Midpoint check (L+U)/2            = {(lo_tab + hi_tab) / 2.0:.4f}")
print(f"(b) Trap: pooled SE CI                = ({lo_pool_trap:.4f}, {hi_pool_trap:.4f})")</code></pre>
<div class="out">=== EXAMPLE 3: TWO PROPORTIONS (POOLED TEST vs UNPOOLED CI) ===
(a) p1_hat = 0.2600, p2_hat = 0.1800, diff = 0.0800
(a) Pooled p_hat = 0.2156, SE_pool = 0.0390
(a) z0 (pooled, correct)              = 2.0507
(a) Two-sided P-value (x2, correct)   = 0.0403
(a) One-sided P-value [trap no x2]    = 0.0201
(a) z0 (unpooled) [trap wrong SE]     = 2.0304
(b) Unpooled SE = 0.0394
(b) 95% CI (z=1.96 table)             = (0.0028, 0.1572)
(b) 95% CI (z=1.9600 exact)           = (0.0028, 0.1572)
(b) Midpoint check (L+U)/2            = 0.0800
(b) Trap: pooled SE CI                = (0.0035, 0.1565)</div>

<h4>Ví dụ 4 (Lượt 3 ngang FE nặng — Ch 9 &amp; Ch 10: Hai trung bình t gộp vs Welch &amp; Đọc bảng hồi quy)</h4>
<p><strong>Đề bài:</strong><br>
(a) Hai cụm máy chủ xử lý hai lô yêu cầu độc lập: Cụm 1 có <code>n₁ = 16, x̄₁ = 42.5 ms, s₁ = 4.8 ms</code>; Cụm 2 có <code>n₂ = 20, x̄₂ = 46.2 ms, s₂ = 5.4 ms</code>. Giả sử hai tổng thể chuẩn có <strong>phương sai bằng nhau</strong> (<em>equal variances</em>). Tìm độ lệch chuẩn gộp <code>s<sub>p</sub></code>, thống kê kiểm định <code>t₀</code> cho <code>H₀: μ₁ = μ₂</code> vs <code>H₁: μ₁ ≠ μ₂</code>, chặn khoảng P-value hai phía từ bảng t (rồi đối chiếu với trường hợp Welch nếu phương sai không bằng nhau).<br>
(b) Kết quả hồi quy tuyến tính đơn trên <strong>n = 18</strong> quan sát cho bảng tóm tắt: hệ số góc <code>β̂₁ = 1.42</code>, <code>se(β̂₁) = 0.40</code>, tổng bình phương toàn phần <code>SS<sub>T</sub> = 840</code>, hệ số tương quan <code>r = 0.65</code>. Tìm thống kê <code>t₀</code> và bậc tự do khi kiểm định <code>H₀: β₁ = 0.5</code> vs <code>H₁: β₁ &gt; 0.5</code> (mức <code>α = 0.05</code>), đồng thời tính <code>SS<sub>R</sub></code>, <code>SS<sub>E</sub></code> và <code>σ̂²</code>.</p>

<p><strong>Bước 1 — Nhận diện dạng &amp; ước lượng nhanh:</strong><br>
- Ý (a): Từ khoá "equal variances" ⇒ kiểm định t gộp với <code>df = 16 + 20 − 2 = 34</code>; <code>s<sub>p</sub></code> BẮT BUỘC nằm giữa <code>4.8</code> và <code>5.4</code> (nghiêng về 5.4 vì <code>n₂ &gt; n₁</code>); do <code>x̄₁ − x̄₂ = −3.7 &lt; 0</code> nên <code>t₀</code> BẮT BUỘC mang dấu âm!<br>
- Ý (b): Nhìn thật kỹ <code>H₀: β₁ = 0.5</code> (<strong>KHÁC 0!</strong>) — tuyệt đối KHÔNG chép cột <code>t Stat</code> mặc định <code>1.42/0.40 = 3.55</code> của Excel! Bậc tự do hồi quy đơn là <code>df = n − 2 = 16</code> (KHÔNG phải 17!), và <code>SS<sub>R</sub> = r² · SS<sub>T</sub></code> (phải bình phương <code>r</code> trước ⇒ <code>0.65² ≈ 0.42</code>, nên <code>SS<sub>R</sub></code> tầm 355 chứ KHÔNG phải <code>0.65 × 840 = 546</code>!).</p>

<p><strong>Bước 2 — Tính tay từng bước:</strong><br>
- Ý (a) Kiểm định t gộp:<br>
  - <code>df = 16 + 20 − 2 = 34</code>.<br>
  - <code>s<sub>p</sub>² = [15 · (4.8)² + 19 · (5.4)²] / 34 = [15 · 23.04 + 19 · 29.16] / 34 = (345.6 + 554.04) / 34 = 899.64 / 34 = 26.4600</code>.<br>
  - <code>s<sub>p</sub> = √26.4600 ≈ <strong>5.1439</strong></code> (kiểm cận: nằm gọn giữa 4.8 và 5.4 ✓).<br>
  - <code>SE = 5.1439 · √(1/16 + 1/20) = 5.1439 · √0.1125 ≈ 1.7253</code>.<br>
  - <code>t₀ = (42.5 − 46.2) / 1.7253 = −3.7 / 1.7253 ≈ <strong>−2.1445</strong></code>.<br>
  - Chặn khoảng bảng t tại <code>df = 34</code>: <code>t<sub>0.025,34</sub> = 2.0322 &lt; |−2.1445| &lt; t<sub>0.01,34</sub> = 2.4411</code> ⇒ diện tích 1 đuôi ∈ (0.01, 0.025) ⇒ P-value hai phía <strong>∈ (0.02, 0.05)</strong> (Python chính xác: <code>0.0392</code>) ⇒ <strong>Bác bỏ H₀</strong> ở α = 0.05.<br>
  - <em>So sánh nếu phương sai khác nhau (Welch):</em> <code>ν = (4.8²/16 + 5.4²/20)² / [(4.8²/16)²/15 + (5.4²/20)²/19] = 33.5772 → df = 33</code> (làm tròn XUỐNG theo Montgomery), <code>t₀ = −2.1735</code>, <code>P = 0.0370</code>.<br>
- Ý (b) Bảng tóm tắt hồi quy:<br>
  - <code>df = n − 2 = 18 − 2 = <strong>16</strong></code>.<br>
  - <code>t₀ = (1.42 − 0.50) / 0.40 = 0.92 / 0.40 = <strong>2.3000</strong></code>.<br>
  - So với giá trị tới hạn 1 phía <code>t<sub>0.05,16</sub> = 1.7459</code>: <code>2.3000 &gt; 1.7459</code> (P-value 1 phía = <code>0.0176 &lt; 0.05</code>) ⇒ <strong>Bác bỏ H₀</strong>.<br>
  - <code>R² = r² = 0.65² = 0.4225</code> ⇒ <code>SS<sub>R</sub> = 0.4225 · 840 = <strong>354.9000</strong></code>.<br>
  - <code>SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> = 840 − 354.9 = <strong>485.1000</strong></code> ⇒ <code>σ̂² = SS<sub>E</sub> / (n − 2) = 485.1 / 16 ≈ <strong>30.3187</strong></code> (giá trị phân số đúng là 30.31875; số thực dấu phẩy động hiển thị làm tròn thành 30.3187).</p>

<p><strong>Kết luận:</strong> Hai cụm máy chủ có độ trễ trung bình khác nhau có ý nghĩa thống kê (<code>s<sub>p</sub> = 5.1439</code>, <code>t₀ = −2.1445</code>, <code>P = 0.0392</code>). Ở mô hình hồi quy, có bằng chứng hệ số góc vượt 0.5 (<code>t₀ = 2.3000</code>, <code>df = 16</code>), và mô hình tuyến tính giải thích được 42.25% biến thiên (<code>SS<sub>R</sub> = 354.9</code>).</p>

<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

print("=== EXAMPLE 4: TWO-SAMPLE t (POOLED vs WELCH) &amp; REGRESSION SUMMARY ===")

# Part (a): Two server clusters
n1, x1, s1 = 16, 42.5, 4.8
n2, x2, s2 = 20, 46.2, 5.4

# Case 1: Equal variances assumed (pooled t)
df_pool = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_pool
sp = math.sqrt(sp2)
se_pool = sp * math.sqrt(1.0 / n1 + 1.0 / n2)
t0_pool = (x1 - x2) / se_pool
p_pool = 2.0 * (1.0 - t_cdf(abs(t0_pool), df_pool))
t_crit_025 = t_ppf(0.975, df_pool)
t_crit_01 = t_ppf(0.99, df_pool)

# Case 2: Unequal variances (Welch t, Montgomery rounds df DOWN)
se_welch = math.sqrt(s1**2 / n1 + s2**2 / n2)
t0_welch = (x1 - x2) / se_welch
num_v = (s1**2 / n1 + s2**2 / n2) ** 2
den_v = (s1**2 / n1) ** 2 / (n1 - 1) + (s2**2 / n2) ** 2 / (n2 - 1)
v_exact = num_v / den_v
df_welch = math.floor(v_exact)
p_welch = 2.0 * (1.0 - t_cdf(abs(t0_welch), df_welch))

print(f"(a) Pooled: df = {df_pool}, sp2 = {sp2:.4f}, sp = {sp:.4f}")
print(f"(a) Pooled: SE = {se_pool:.4f}, t0 = {t0_pool:.4f}, P-val (2-sided) = {p_pool:.4f}")
print(f"(a) Table bounds (df=34): t_0.025 = {t_crit_025:.4f}, t_0.01 = {t_crit_01:.4f}")
print(f"(a) Welch:  v_exact = {v_exact:.4f} -&gt; df = {df_welch}, t0 = {t0_welch:.4f}, P-val = {p_welch:.4f}")

# Part (b): Simple linear regression summary output
n_reg = 18
b1_hat = 1.42
se_b1 = 0.40
b1_0 = 0.50
sst = 840.0
r = 0.65

df_reg = n_reg - 2
t0_reg = (b1_hat - b1_0) / se_b1
t_crit_reg = t_ppf(0.95, df_reg)
p_reg_one = 1.0 - t_cdf(t0_reg, df_reg)
t0_default_trap = b1_hat / se_b1             # Trap: used default H0: beta1 = 0

r2 = r ** 2
ssr = r2 * sst
sse = sst - ssr
sigma2_hat = sse / df_reg
ssr_trap_no_sq = r * sst                     # Trap: forgot to square r

print(f"(b) Regression df = n - 2 = {df_reg}")
print(f"(b) t0 for H0: beta1 = 0.5            = {t0_reg:.4f} (crit t_0.05,16 = {t_crit_reg:.4f})")
print(f"(b) One-sided P-value                 = {p_reg_one:.4f}")
print(f"(b) Trap: default t Stat (beta1 = 0)  = {t0_default_trap:.4f}")
print(f"(b) R2 = {r2:.4f}, SSR = {ssr:.4f}, SSE = {sse:.4f}, sigma2_hat = {sigma2_hat:.4f}")
print(f"(b) Trap: r * SST (forgot square)     = {ssr_trap_no_sq:.4f}")</code></pre>
<div class="out">=== EXAMPLE 4: TWO-SAMPLE t (POOLED vs WELCH) &amp; REGRESSION SUMMARY ===
(a) Pooled: df = 34, sp2 = 26.4600, sp = 5.1439
(a) Pooled: SE = 1.7253, t0 = -2.1445, P-val (2-sided) = 0.0392
(a) Table bounds (df=34): t_0.025 = 2.0322, t_0.01 = 2.4411
(a) Welch:  v_exact = 33.5772 -&gt; df = 33, t0 = -2.1735, P-val = 0.0370
(b) Regression df = n - 2 = 16
(b) t0 for H0: beta1 = 0.5            = 2.3000 (crit t_0.05,16 = 1.7459)
(b) One-sided P-value                 = 0.0176
(b) Trap: default t Stat (beta1 = 0)  = 3.5500
(b) R2 = 0.4225, SSR = 354.9000, SSE = 485.1000, sigma2_hat = 30.3187
(b) Trap: r * SST (forgot square)     = 546.0000</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Chương trình Python thuần thư viện chuẩn (dùng kèm tệp hỗ trợ <code>tk.py</code>) làm đồng thời 3 việc: (1) chạy <strong>mô phỏng Monte Carlo 5.000 kỳ thi FE</strong> (dưới giả định tự đặt để thấy áp lực thời gian: 18 câu nhanh, 22 câu chuẩn, 10 câu nặng, tổng thời gian trung bình ~65.6 phút &gt; 60 phút) so sánh cách làm tuần tự với Chiến lược 3 lượt + Loại trừ kèm biểu đồ cột phân phối điểm bằng ký tự ASCII; (2) tự sinh đúng <strong>bảng tra nhanh z/t theo Montgomery</strong>; và (3) tính xác suất báo động giả khi kiểm định bội 20 lần ở mục ★ Nâng cao.</p>
<p>Để tự chạy trên máy bạn, lưu <code>tk.py</code> và <code>fe_sim.py</code> trong cùng một thư mục rồi gõ:</p>
<pre><code class="language-bash"># macOS / Linux
python3 fe_sim.py

# Windows
py fe_sim.py</code></pre>

<pre><code class="language-python">import math
import random
from statistics import mean
from tk import z_cdf, z_ppf, t_ppf, binom_cdf, poisson_cdf

print("=== PART 1: MONTE CARLO SIMULATION — 5,000 FINAL EXAMS (50 Q / 60 MIN) ===")
# Illustrative synthetic model (chosen assumptions to visualize time pressure):
# 18 fast conceptual/reading Q (~0.55 min, P(correct)=0.90)
# 22 standard 1-2 step Q      (~1.35 min, P(correct)=0.80)
# 10 heavy multi-step Q       (~2.60 min, P(correct)=0.65)
# Expected raw time ~ 65.6 min &gt; 60 min (tight exam).

random.seed(2026)
TRIALS = 5000
TIME_LIMIT = 60.0

def sample_time(mu_t, sd_t):
    return max(0.25, random.gauss(mu_t, sd_t))

scores_seq_blank = []
scores_seq_guess = []
scores_triage = []
attempted_seq = []
attempted_triage = []

for _ in range(TRIALS):
    # Generate 50 questions with (tier, time_needed, solved_ok)
    qs = []
    for _ in range(18):
        qs.append((1, sample_time(0.55, 0.15), random.random() &lt; 0.90))
    for _ in range(22):
        qs.append((2, sample_time(1.35, 0.35), random.random() &lt; 0.80))
    for _ in range(10):
        qs.append((3, sample_time(2.60, 0.65), random.random() &lt; 0.65))
    random.shuffle(qs)

    # Strategy S1 &amp; S2: Rigid sequential Q1 -&gt; Q50
    t_used = 0.0
    corr_s1 = 0
    done_s1 = 0
    for tier, dur, ok in qs:
        if t_used + dur &lt;= TIME_LIMIT:
            t_used += dur
            done_s1 += 1
            if ok:
                corr_s1 += 1
        else:
            break
    rem_s1 = 50 - done_s1
    # S2 guesses randomly (1/4) on unfinished questions in the last minute
    guess_s2 = sum(1 for _ in range(rem_s1) if random.random() &lt; 0.25)
    scores_seq_blank.append(corr_s1 * 0.2)
    scores_seq_guess.append((corr_s1 + guess_s2) * 0.2)
    attempted_seq.append(done_s1)

    # Strategy S3: 2-3 Pass Triage (tier 1 -&gt; tier 2 -&gt; tier 3, + 2 min reserved for checks/elim)
    # Unfinished heavy questions get educated elimination (2 choices left -&gt; P=0.50)
    t_used = 0.0
    corr_s3 = 0
    done_s3 = 0
    ordered = sorted(qs, key=lambda item: item[0])
    for tier, dur, ok in ordered:
        if t_used + dur &lt;= TIME_LIMIT - 2.0:
            t_used += dur
            done_s3 += 1
            if ok:
                corr_s3 += 1
    rem_s3 = 50 - done_s3
    elim_s3 = sum(1 for _ in range(rem_s3) if random.random() &lt; 0.50)
    scores_triage.append((corr_s3 + elim_s3) * 0.2)
    attempted_triage.append(done_s3)

def summarize(name, sc, att):
    avg_sc = mean(sc)
    pass_4 = 100.0 * sum(1 for x in sc if x &gt;= 4.0) / TRIALS
    ge_8 = 100.0 * sum(1 for x in sc if x &gt;= 8.0) / TRIALS
    avg_att = mean(att)
    print(f"{name:26s} | Avg={avg_sc:.2f}/10 | &gt;=4: {pass_4:5.1f}% | &gt;=8: {ge_8:5.1f}% | Solved={avg_att:4.1f}/50")

summarize("S1 Sequential (blanks)", scores_seq_blank, attempted_seq)
summarize("S2 Sequential (1/4 guess)", scores_seq_guess, attempted_seq)
summarize("S3 3-Pass Triage + Elim", scores_triage, attempted_triage)

print("ASCII Score Distribution (S1 Sequential vs S3 3-Pass Triage):")
bins = [(0.0, 5.0), (5.0, 6.0), (6.0, 7.0), (7.0, 8.0), (8.0, 9.0), (9.0, 10.1)]
labels = ["&lt;5.0 ", "5-6  ", "6-7  ", "7-8  ", "8-9  ", "9-10 "]
for lbl, (lo, hi) in zip(labels, bins):
    c1 = sum(1 for x in scores_seq_blank if lo &lt;= x &lt; hi)
    c3 = sum(1 for x in scores_triage if lo &lt;= x &lt; hi)
    b1 = "#" * int(round(c1 / TRIALS * 40))
    b3 = "*" * int(round(c3 / TRIALS * 40))
    print(f"  {lbl} | S1({100*c1/TRIALS:4.1f}%): {b1}")
    print(f"        | S3({100*c3/TRIALS:4.1f}%): {b3}")

print("=== PART 2: QUICK REFERENCE z &amp; t CRITICAL VALUES (MONTGOMERY) ===")
print("z_alpha: z_0.10=%.3f | z_0.05=%.3f | z_0.025=%.3f | z_0.01=%.3f | z_0.005=%.3f" % (
    z_ppf(0.90), z_ppf(0.95), z_ppf(0.975), z_ppf(0.99), z_ppf(0.995)))
for df in [5, 9, 15, 19, 24, 29, 30]:
    print(f"df={df:2d}  : t_0.05={t_ppf(0.95, df):.3f} | t_0.025={t_ppf(0.975, df):.3f} | t_0.01={t_ppf(0.99, df):.3f} | t_0.005={t_ppf(0.995, df):.3f}")

print("=== PART 3: BEYOND SYLLABUS — MULTIPLE TESTING FWER ===")
fwer_20 = 1.0 - (1.0 - 0.05) ** 20
print(f"P(&gt;= 1 false positive in 20 independent tests at alpha=0.05) = {fwer_20:.4f}")</code></pre>
<div class="out">=== PART 1: MONTE CARLO SIMULATION — 5,000 FINAL EXAMS (50 Q / 60 MIN) ===
S1 Sequential (blanks)     | Avg=7.28/10 | &gt;=4: 100.0% | &gt;=8:  16.6% | Solved=45.1/50
S2 Sequential (1/4 guess)  | Avg=7.52/10 | &gt;=4: 100.0% | &gt;=8:  27.4% | Solved=45.1/50
S3 3-Pass Triage + Elim    | Avg=7.97/10 | &gt;=4: 100.0% | &gt;=8:  56.5% | Solved=46.9/50
ASCII Score Distribution (S1 Sequential vs S3 3-Pass Triage):
  &lt;5.0  | S1( 0.0%): 
        | S3( 0.0%): 
  5-6   | S1( 2.1%): #
        | S3( 0.1%): 
  6-7   | S1(24.8%): ##########
        | S3( 3.2%): *
  7-8   | S1(56.5%): #######################
        | S3(40.3%): ****************
  8-9   | S1(16.1%): ######
        | S3(52.9%): *********************
  9-10  | S1( 0.4%): 
        | S3( 3.5%): *
=== PART 2: QUICK REFERENCE z &amp; t CRITICAL VALUES (MONTGOMERY) ===
z_alpha: z_0.10=1.282 | z_0.05=1.645 | z_0.025=1.960 | z_0.01=2.326 | z_0.005=2.576
df= 5  : t_0.05=2.015 | t_0.025=2.571 | t_0.01=3.365 | t_0.005=4.032
df= 9  : t_0.05=1.833 | t_0.025=2.262 | t_0.01=2.821 | t_0.005=3.250
df=15  : t_0.05=1.753 | t_0.025=2.131 | t_0.01=2.602 | t_0.005=2.947
df=19  : t_0.05=1.729 | t_0.025=2.093 | t_0.01=2.539 | t_0.005=2.861
df=24  : t_0.05=1.711 | t_0.025=2.064 | t_0.01=2.492 | t_0.005=2.797
df=29  : t_0.05=1.699 | t_0.025=2.045 | t_0.01=2.462 | t_0.005=2.756
df=30  : t_0.05=1.697 | t_0.025=2.042 | t_0.01=2.457 | t_0.005=2.750
=== PART 3: BEYOND SYLLABUS — MULTIPLE TESTING FWER ===
P(&gt;= 1 false positive in 20 independent tests at alpha=0.05) = 0.6415</div>

<p>Nhìn kỹ biểu đồ phân phối điểm bằng ký tự ASCII ở trên: với CÙNG một năng lực giải toán, chuyển từ cách làm tuần tự bỏ trống (<code>S1</code>) sang Chiến lược 3 lượt + Loại trừ (<code>S3</code>) đẩy cả khối phân phối điểm dịch sang phải gần trọn một nấc thang — <strong>tăng gần +0.7 điểm trung bình</strong> chỉ nhờ không để 3 câu nặng đè mất các câu dễ và không bỏ trống câu nào.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>Các dạng câu trọng tâm trong đề FE (tổng hợp định tính từ đề thật):</strong> Mở màn bằng các câu khái niệm nhận diện nhanh (tham số vs thống kê, loại nghiên cứu), tiếp theo là khối tính dày đặc ở Ch 2–4 (Bayes, phân phối rời rạc, chuẩn/mũ/xấp xỉ chuẩn), cụm đọc nhanh ở Ch 5–6 (trung vị, mode, thân-lá, CLT), và cụm bẫy chọn công thức ở Ch 7–10 (z vs t, 1 phía vs 2 phía, gộp vs không gộp, đọc bảng Summary Output hồi quy và <code>SS<sub>R</sub></code>). Mọi đáp số bên dưới đều được kiểm chạy thật bằng Python.</p>

<h4>6 câu trắc nghiệm kiểu đề FE thật (kèm loại trừ 5 giây &amp; phân tích bẫy nhiễu)</h4>
<ol>
  <li><strong>[Ch 1 — Khái niệm]</strong> Một nhà nghiên cứu UX lặng lẽ quan sát 60 sinh viên thao tác trên máy gọi món ở căng-tin trường mà không thay đổi giao diện, rồi tính thời gian thanh toán trung bình của 60 bạn đó là 48 giây. Con số 48 giây và phương pháp thu dữ liệu này lần lượt là:<br>
  A. Parameter; designed experiment · <strong>B. Statistic; observational study</strong> · C. Statistic; retrospective study · D. Parameter; observational study.<br>
  <em>Lời giải:</em> Tính từ <em>mẫu</em> 60 sinh viên ⇒ <strong>statistic (thống kê)</strong> (loại ngay A &amp; D). Quan sát trực tiếp không can thiệp/gán treatment ⇒ <strong>observational study (nghiên cứu quan sát)</strong>. <em>Vì sao C hấp dẫn mà sai:</em> Nhầm quan sát trực tiếp với lục hồ sơ quá khứ (retrospective).</li>

  <li><strong>[Ch 3 — Cặp 5: &lt; vs ≤]</strong> Cho <code>X ~ Binomial(n = 10, p = 0.20)</code>. Tính <code>P(X &lt; 2)</code>.<br>
  <strong>A. 0.3758</strong> · B. 0.6778 · C. 0.3020 · D. 0.6242.<br>
  <em>Lời giải:</em> Biến rời rạc có dấu chặt <code>X &lt; 2</code> chỉ gồm <code>X ∈ {0, 1}</code>: <code>P(X = 0) + P(X = 1) = (0.8)<sup>10</sup> + 10(0.2)(0.8)<sup>9</sup> = 0.1074 + 0.2684 = <strong>0.3758</strong></code>. <em>Vì sao B hấp dẫn mà sai:</em> B (<code>0.6778</code>) chính là <code>P(X ≤ 2)</code> — đáp số nếu bạn lỡ cộng thêm <code>X = 2</code>! C chỉ là <code>P(X = 2)</code>; D là phần bù <code>P(X ≥ 2)</code>.</li>

  <li><strong>[Ch 3 — Cặp 6: Poisson đổi đơn vị]</strong> Một cổng web ghi nhận lỗi HTTP 502 theo quá trình Poisson với trung bình <strong>18 lỗi mỗi giờ</strong>. Xác suất xuất hiện <strong>đúng 2 lỗi</strong> trong một khoảng <strong>10 phút</strong> là bao nhiêu?<br>
  A. 0.4232 · B. 0.4481 · <strong>C. 0.2240</strong> · D. 0.2678.<br>
  <em>Lời giải:</em> Đổi λ sang 10 phút (= 1/6 giờ): <code>λ = 18 / 6 = 3.0</code>. Khi đó <code>P(X = 2) = e<sup>−3</sup> · 3² / 2! = 4.5 · e<sup>−3</sup> ≈ <strong>0.2240</strong></code>. <em>Vì sao A &amp; B hấp dẫn mà sai:</em> A (<code>0.4232</code>) là <code>P(X ≤ 2)</code> thay vì <code>P(X = 2)</code>; B (<code>0.4481</code>) quên chia cho <code>2!</code>; D đổi nhầm <code>λ = 1.8</code> (chia cho 10 thay vì chia cho 6).</li>

  <li><strong>[Ch 6 — Cặp 4: CLT &amp; √n + lọc cận 5 giây]</strong> Dung lượng pin phân phối chuẩn với <code>μ = 500 mAh</code> và <code>σ = 20 mAh</code>. Chọn ngẫu nhiên <strong>n = 25</strong> viên pin, tính <code>P(X̄ &lt; 494)</code>. <em>(Cho Φ(1.50) = 0.9332, Φ(0.30) = 0.6179.)</em><br>
  A. 0.9332 · B. 0.3821 · C. 0.1336 · <strong>D. 0.0668</strong>.<br>
  <em>Lời giải:</em> <code>SE(X̄) = 20 / √25 = 4</code>; <code>z = (494 − 500) / 4 = −1.50</code> ⇒ <code>Φ(−1.50) = 1 − 0.9332 = <strong>0.0668</strong></code>. <em>Loại trừ 5 giây:</em> 494 &lt; 500 nên xác suất BẮT BUỘC &lt; 0.50 (loại A ngay!), và <code>z = −1.50</code> ép đuôi trái nằm chặt trong (0.023, 0.16) (loại B!). <em>Vì sao B &amp; C hấp dẫn mà sai:</em> B (<code>0.3821</code>) quên chia <code>√25</code>; C nhân đôi đuôi vô cớ.</li>

  <li><strong>[Ch 8 — Cặp 1 &amp; Cặp 3: Lưỡi dao z vs t!]</strong> Lấy mẫu ngẫu nhiên <strong>n = 16</strong> quan sát từ tổng thể chuẩn thu được <code>x̄ = 82.55</code> và <code>s = 6.0</code>. Kiểm định <code>H₀: μ = 80</code> vs <code>H₁: μ &gt; 80</code> ở mức <code>α = 0.05</code>. <em>(Cho z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960, t<sub>0.05,15</sub> = 1.753, t<sub>0.025,15</sub> = 2.131.)</em><br>
  A. t₀ = 1.7000; bác bỏ H₀ · <strong>B. t₀ = 1.7000; không bác bỏ H₀</strong> · C. t₀ = −1.7000; không bác bỏ H₀ · D. t₀ = 1.7000; bác bỏ H₀ vì 1.7000 &gt; 1.645.<br>
  <em>Lời giải:</em> Chỉ biết độ lệch chuẩn mẫu <code>s</code> (chưa biết <code>σ</code>) và <code>n = 16</code> ⇒ dùng <strong>kiểm định t một phía</strong> với <code>df = 15</code>: <code>t₀ = (82.55 − 80) / (6.0 / √16) = 2.55 / 1.5 = <strong>+1.7000</strong></code> (loại C nhờ dấu dương!). So với <code>t<sub>0.05,15</sub> = 1.753</code>: vì <code>1.7000 &lt; 1.753</code> (P-value 1 phía chính xác = <code>0.0549 &gt; 0.05</code>) ⇒ <strong>Không bác bỏ H₀</strong>. <em>Vì sao A &amp; D hấp dẫn mà sai:</em> Ai nhầm sang <code>z<sub>0.05</sub> = 1.645</code> sẽ thấy <code>1.7000 &gt; 1.645</code> và lật ngược kết luận thành Bác bỏ (SAI!).</li>

  <li><strong>[Ch 10 — Cặp 4: Hồi quy SS<sub>R</sub> = r²·SS<sub>T</sub> &amp; df = n − 2]</strong> Trong hồi quy tuyến tính đơn với <strong>n = 20</strong> cặp số liệu, có <code>SS<sub>T</sub> = 1250</code> và hệ số tương quan mẫu <code>r = −0.80</code>. Tìm tổng bình phương hồi quy <code>SS<sub>R</sub></code> và bậc tự do khi kiểm định <code>H₀: ρ = 0</code>.<br>
  A. SS<sub>R</sub> = 1000; df = 18 · B. SS<sub>R</sub> = 800; df = 19 · <strong>C. SS<sub>R</sub> = 800; df = 18</strong> · D. SS<sub>R</sub> = −800; df = 18.<br>
  <em>Lời giải:</em> <code>R² = r² = (−0.80)² = 0.64</code> ⇒ <code>SS<sub>R</sub> = 0.64 · 1250 = <strong>800</strong></code> (loại D lập tức vì tổng bình phương không bao giờ âm!). Bậc tự do của hồi quy đơn/tương quan là <code>df = n − 2 = 20 − 2 = <strong>18</strong></code>. <em>Vì sao A &amp; B hấp dẫn mà sai:</em> A quên bình phương <code>|r|</code> (<code>0.80 × 1250 = 1000</code>); B lấy nhầm <code>df = n − 1 = 19</code> của bài 1 mẫu.</li>
</ol>

<pre><code class="language-python">import math
from tk import binom_cdf, binom_pmf, poisson_pmf, poisson_cdf, z_cdf, t_ppf, t_cdf

print("=== EXAM DRILL VERIFICATION (6 FE-STYLE QUESTIONS) ===")

# Q1: Conceptual (parameter vs statistic, observational study)
print("Q1 (Ch 1 Conceptual): Statistic &amp; Observational study -&gt; Option B")

# Q2: X ~ B(10, 0.20), find P(X &lt; 2)
q2_ans = binom_cdf(1, 10, 0.20)
q2_le2 = binom_cdf(2, 10, 0.20)
q2_eq2 = binom_pmf(2, 10, 0.20)
q2_ge2 = 1.0 - q2_ans
print(f"Q2 (Ch 3 &lt; vs &lt;=): P(X &lt; 2) = {q2_ans:.4f} | traps: &lt;=2:{q2_le2:.4f}, =2:{q2_eq2:.4f}, &gt;=2:{q2_ge2:.4f}")

# Q3: Poisson 18/hour -&gt; 10 min (lambda = 3), find P(X = 2)
lam3 = 18.0 * (10.0 / 60.0)
q3_ans = poisson_pmf(2, lam3)
q3_le2 = poisson_cdf(2, lam3)
q3_no_fact = math.exp(-lam3) * (lam3 ** 2)
q3_wrong_lam = poisson_pmf(2, 1.8)
print(f"Q3 (Ch 3 Poisson unit): lam={lam3:.1f}, P(X=2) = {q3_ans:.4f} | traps: &lt;=2:{q3_le2:.4f}, no2!:{q3_no_fact:.4f}, lam1.8:{q3_wrong_lam:.4f}")

# Q4: X ~ N(500, sigma=20), n=25, find P(Xbar &lt; 494)
se4 = 20.0 / math.sqrt(25)
z4 = (494.0 - 500.0) / se4
q4_ans = z_cdf(z4)
q4_right = 1.0 - q4_ans
q4_no_sqrtn = z_cdf((494.0 - 500.0) / 20.0)
q4_two = 2.0 * q4_ans
print(f"Q4 (Ch 6 CLT): z={z4:.2f}, P(Xbar&lt;494) = {q4_ans:.4f} | traps: right:{q4_right:.4f}, no_sqrtn:{q4_no_sqrtn:.4f}, 2tail:{q4_two:.4f}")

# Q5: n=16, xbar=82.55, s=6.0, H0: mu=80 vs H1: mu&gt;80 at alpha=0.05
se5 = 6.0 / math.sqrt(16)
t0_5 = (82.55 - 80.0) / se5
t_crit_05_15 = t_ppf(0.95, 15)
t_crit_025_15 = t_ppf(0.975, 15)
p_one_5 = 1.0 - t_cdf(t0_5, 15)
print(f"Q5 (Ch 8 t vs z): t0 = {t0_5:.4f}, t_0.05,15 = {t_crit_05_15:.3f}, t_0.025,15 = {t_crit_025_15:.3f}, P = {p_one_5:.4f} -&gt; Fail to reject H0")

# Q6: Regression n=20, SST=1250, r=-0.80 -&gt; SSR and df for testing rho=0
ssr6 = ((-0.80) ** 2) * 1250.0
df6 = 20 - 2
ssr6_trap = 0.80 * 1250.0
print(f"Q6 (Ch 10 Reg): SSR = {ssr6:.1f}, df = {df6} | trap |r|*SST = {ssr6_trap:.1f}, df_trap = 19")</code></pre>
<div class="out">=== EXAM DRILL VERIFICATION (6 FE-STYLE QUESTIONS) ===
Q1 (Ch 1 Conceptual): Statistic &amp; Observational study -&gt; Option B
Q2 (Ch 3 &lt; vs &lt;=): P(X &lt; 2) = 0.3758 | traps: &lt;=2:0.6778, =2:0.3020, &gt;=2:0.6242
Q3 (Ch 3 Poisson unit): lam=3.0, P(X=2) = 0.2240 | traps: &lt;=2:0.4232, no2!:0.4481, lam1.8:0.2678
Q4 (Ch 6 CLT): z=-1.50, P(Xbar&lt;494) = 0.0668 | traps: right:0.9332, no_sqrtn:0.3821, 2tail:0.1336
Q5 (Ch 8 t vs z): t0 = 1.7000, t_0.05,15 = 1.753, t_0.025,15 = 2.131, P = 0.0549 -&gt; Fail to reject H0
Q6 (Ch 10 Reg): SSR = 800.0, df = 18 | trap |r|*SST = 1000.0, df_trap = 19</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên kiểm "đề thực sự hỏi đại lượng nào" ở giây cuối cùng.</strong> Trên đề FE, rất nhiều bạn tính ra phương sai gộp <code>s<sub>p</sub>² = 26.46</code> trong khi đề hỏi độ lệch chuẩn <code>s<sub>p</sub> = 5.14</code>; tính ra <em>biên sai số</em> <code>ME</code> khi đề hỏi <em>độ rộng</em> <code>W = 2·ME</code>; hoặc tính ra <code>P(A)</code> khi đề hỏi phần bù <code>P(A&#39;) = 1 − P(A)</code>. Dành đúng 3 giây đọc lại câu hỏi cuối trước khi bấm chọn đáp án.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Chính những phản xạ kiểm cận và soi bẫy bạn luyện cho đề FE MAS291 lại xuất hiện hằng tuần khi bạn làm kỹ sư backend/full-stack (Node.js, Spring Boot, PostgreSQL) hay đi OJT tại FPT Software:</p>
<ul>
  <li><strong>Dashboard độ trễ API &amp; hàm tổng hợp SQL:</strong> Giả sử bạn theo dõi độ trễ API thanh toán của <code>cuongthai.com</code> <em>(tình huống giả định)</em>. Trong PostgreSQL, hàm <code>STDDEV_SAMP(latency_ms)</code> chia cho <code>n − 1</code> còn <code>STDDEV_POP(latency_ms)</code> chia cho <code>n</code>. Trên đợt canary nhỏ chỉ có <code>n = 12</code> request, chọn nhầm hàm sẽ bóp nhỏ độ biến thiên và báo hiệu tự tin quá sớm. Tương tự, nhìn xem KTC 95% cho mức giảm độ trễ có cắt qua <code>0 ms</code> hay không giúp cả nhóm biết bản tối ưu có cải thiện thật hay chỉ là nhiễu mạng.</li>
  <li><strong>Chạy A/B test chuẩn không nhìn trộm, không nhầm gộp:</strong> Khi so sánh tỷ lệ đăng ký giữa hai giao diện thật, kỹ sư dùng kiểm định z gộp bằng Python/SQL để lấy P-value và KTC không gộp để báo khoảng tăng trưởng (uplift) — đồng thời chốt cỡ mẫu <code>n</code> từ đầu bằng công thức Ch 7 để không làm phình sai lầm loại I do mở xem kết quả mỗi giờ.</li>
  <li><strong>Góc kẻ xấu / báo cáo lạm dụng thống kê:</strong> Một đối tác hoặc báo cáo thiên lệch có thể biến thay đổi vô tác dụng thành "có ý nghĩa thống kê" bằng 3 chiêu: (1) đổi kiểm định hai phía thành <strong>một phía</strong> <em>sau khi</em> đã nhìn thấy chiều dữ liệu (cắt đôi P-value từ 0.08 xuống 0.04!), (2) đo 20 chỉ số rồi chỉ khoe đúng 1 chỉ số tình cờ có <code>P &lt; 0.05</code> (p-hacking), hoặc (3) trích hệ số tương quan <code>r</code> cao từ dữ liệu quan sát để khẳng định quan hệ nhân quả. Bộ 3 câu hỏi tự vệ của bạn: <em>"Cỡ mẫu và hướng kiểm định có chốt trước khi chạy không? KTC có tách khỏi 0 một khoảng đủ ý nghĩa nghiệp vụ không? Đây là thí nghiệm thiết kế hay chỉ là truy vấn quan sát?"</em></li>
</ul>
<div class="note-ct"><strong>Muốn học sâu để đi làm sau khi qua MAS291:</strong> Hãy học tiếp bên <code>/courses</code> tại <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">Statistics &amp; Data Science bài 5.2 (P-value dùng đúng/sai &amp; p-hacking)</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">bài 8.3 (Các bẫy A/B test thực chiến)</a>, và <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes">Math for ML bài 8.3 (Định lý Bayes &amp; bẫy tỉ lệ nền)</a>.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Hãy giải thích P-value = 0.03 và Sai lầm loại I cho một bạn Product Manager không rành toán."</strong><br>
  <em>Trả lời ngắn chuẩn:</em> "Giả sử tính năng mới thực ra không tạo ra khác biệt gì (H₀ đúng), thì chỉ có 3% khả năng ta tình cờ thấy chênh lệch lớn như thế này do nhiễu ngẫu nhiên. Sai lầm loại I (α) là báo động giả — tức là ra mắt một tính năng vô tác dụng chỉ vì rơi đúng vào ngưỡng xui 5% đó. Đặc biệt, P = 0.03 <em>không</em> có nghĩa là có 3% khả năng H₀ đúng."</li>
  <li><strong>"Khi làm A/B test hai tỷ lệ đăng ký, vì sao kiểm định giả thuyết lại gộp p̂ còn khoảng tin cậy thì KHÔNG gộp?"</strong><br>
  <em>Trả lời ngắn chuẩn:</em> "Kiểm định giả thuyết tính xác suất <em>dưới giả định H₀: p₁ = p₂</em>, nên cả hai nhóm có chung một tỷ lệ thật và ước lượng tốt nhất là gộp lại <code>(X₁ + X₂)/(n₁ + n₂)</code>. Ngược lại, khoảng tin cậy không giả định hai tỷ lệ bằng nhau — nó ước lượng hiệu thật <code>p₁ − p₂</code> ở bất kỳ đâu, nên mỗi nhóm phải giữ phương sai mẫu riêng <code>p̂<sub>i</sub>(1 − p̂<sub>i</sub>)/n<sub>i</sub></code>."</li>
  <li><strong>"Dashboard báo tương quan r = 0.85 giữa dung lượng cache và số lần crash. Bạn có giảm dung lượng cache ngay không?"</strong><br>
  <em>Trả lời ngắn chuẩn:</em> "Chưa vội! Tương quan trên dữ liệu quan sát không chứng minh nhân quả — rất có thể lưu lượng truy cập tăng đột biến đang đồng thời đẩy <em>cả</em> dung lượng cache lẫn số lần crash lên cao. Em sẽ soi log theo chuỗi thời gian và thiết kế thử nghiệm có kiểm soát (designed experiment) trước khi đổi cấu hình production."</li>
</ol>
<p>Muốn luyện thêm câu hỏi phỏng vấn dữ liệu? Xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-12-1-cau-hoi-thong-ke">Statistics &amp; Data Science bài 12.1 — Câu hỏi phỏng vấn thống kê</a>.</p>

<h3>★ Nâng cao / ngoài giáo trình</h3>
<p><em>Lưu ý: Hai ý dưới đây thuộc phần <strong>ngoài giáo trình — không thi MAS291</strong>, giúp bạn hiểu sâu toán học đứng sau kỹ thuật loại trừ phương án và bẫy kiểm định nhiều lần ngoài thực tế.</em></p>
<ul>
  <li><strong>Kỳ vọng toán học của kỹ thuật loại trừ phương án:</strong> Trên đề FE 50 câu (mỗi câu 0.2 điểm), với 5 lựa chọn và không trừ điểm sai, đoán mù chỉ có xác suất đúng <code>p = 1/5 = 0.20</code>, tức kỳ vọng <code>E = 0.2 × 1/5 = 0.04</code> điểm/câu (6 câu thêm 0.24 điểm). Dùng kiểm dấu/cận loại được 2 phương án sai nâng xác suất đúng lên <code>p = 1/3 ≈ 0.333</code> (tăng 67%), kỳ vọng <code>E = 0.2 × 1/3 ≈ 0.067</code> điểm/câu (6 câu thêm +0.4 điểm so với bỏ trống); loại được 3 phương án nâng lên <code>p = 0.50</code> (gấp 2.5 lần!), kỳ vọng <code>E = 0.2 × 0.50 = 0.10</code> điểm/câu (6 câu nặng chưa kịp tính ở phút 57 mang về thêm +0.6 điểm thi so với bỏ trống).</li>
  <li><strong>Kiểm định bội &amp; Tỷ lệ sai lầm theo họ (Multiple Testing / FWER):</strong> Giả sử một nhóm chạy 20 phép kiểm định độc lập ở mức <code>α = 0.05</code> dù cả 20 tính năng mới đều vô tác dụng (mọi H₀ đều đúng). Xác suất xuất hiện <strong>ít nhất một</strong> báo động giả là <code>1 − (1 − 0.05)<sup>20</sup> = 0.6415</code> (đã kiểm ở Phần 3 script Python!) — hơn 64%! Vì thế khi đi làm cần hiệu chỉnh kiểm định bội như Bonferroni hoặc Holm (xem sâu ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">Statistics &amp; Data Science bài 5.5</a>).</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Đề Mini-FE bấm giờ 10 phút (8 câu phủ 8 chương — đúng nhịp FE 1.25 phút/câu!):</strong> Lấy giấy nháp, máy tính cầm tay, đặt đồng hồ đếm ngược đúng 10 phút. Áp dụng Lượt 1 → Lượt 2, ghi ước lượng 5 giây trước khi tính, rồi CHỈ chạy Python sau khi hết giờ để tự chấm.</p>
  <ol>
    <li><strong>F1 [Ch 2 — Phần bù &amp; De Morgan]:</strong> Cho <code>P(A) = 0.45</code>, <code>P(B) = 0.35</code>, <code>P(A ∩ B) = 0.15</code>. Tính <code>P(A&#39; ∩ B&#39;)</code>.</li>
    <li><strong>F2 [Ch 3 — Siêu bội không hoàn lại]:</strong> Lô <code>N = 12</code> bộ định tuyến có <code>K = 4</code> chiếc lỗi. Rút <code>n = 3</code> chiếc không hoàn lại. Tính <code>P(X = 1)</code>.</li>
    <li><strong>F3 [Ch 4 — Phân phối Mũ tính ngược]:</strong> Thời gian chờ theo phân phối Mũ với trung bình <code>μ = 4</code> phút. Tìm <code>t</code> sao cho chỉ còn 20% khách chờ lâu hơn <code>t</code>.</li>
    <li><strong>F4 [Ch 5 — Phương sai mẫu]:</strong> Tính trung bình mẫu <code>x̄</code>, phương sai mẫu <code>s²</code> (chia <code>n − 1</code>!) và <code>s</code> của bộ <code>{12, 15, 18, 21, 24}</code>.</li>
    <li><strong>F5 [Ch 6 — SE hiệu hai trung bình mẫu]:</strong> Hai tổng thể độc lập có <code>σ₁ = 6, n₁ = 36</code> và <code>σ₂ = 8, n₂ = 64</code>. Tính <code>SE(X̄₁ − X̄₂)</code>.</li>
    <li><strong>F6 [Ch 7 — Cỡ mẫu KTC tỷ lệ]:</strong> Tìm cỡ mẫu tối thiểu <code>n</code> cho KTC 95% (<code>z<sub>0.025</sub> = 1.96</code>) của tỷ lệ với biên sai số <code>E = 0.04</code> khi chưa biết trước <code>p</code> (nhớ làm tròn LÊN!).</li>
    <li><strong>F7 [Ch 9 — Kiểm định hai tỷ lệ gộp]:</strong> Mẫu 1 có <code>48/120</code> thành công; mẫu 2 có <code>30/120</code> thành công. Tính <code>p̂</code> gộp và thống kê <code>z₀</code> cho <code>H₀: p₁ = p₂</code>.</li>
    <li><strong>F8 [Ch 10 — Kiểm định hệ số góc hồi quy]:</strong> Từ <code>n = 15</code> điểm dữ liệu, có <code>β̂₁ = 2.40</code> và <code>se(β̂₁) = 0.60</code>. Tìm <code>t₀</code> và <code>df</code> cho kiểm định <code>H₀: β₁ = 1.0</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bạn giải xong cả 8 câu trên giấy trong vòng 10 phút VÀ đối chiếu khớp chính xác ít nhất <strong>7/8</strong> đáp số với output Python bên dưới (<code>0.3500</code>, <code>0.5091</code>, <code>6.4378</code>, <code>18.0000 / 22.5000 / 4.7434</code>, <code>1.4142</code>, <code>601</code>, <code>0.3250 / 2.4807</code>, <code>2.3333 / df = 13</code>).</p>
</div>

<pre><code class="language-python">import math
from statistics import mean, variance, stdev
from tk import hypergeom_pmf

print("=== PRACTICE: TIMED 10-MINUTE MINI-FE (8 QUESTIONS ACROSS 8 CHAPTERS) ===")

# F1 (Ch 2): P(A)=0.45, P(B)=0.35, P(A and B)=0.15 -&gt; P(A' and B')
f1 = 1.0 - (0.45 + 0.35 - 0.15)
print(f"F1 (Ch 2 De Morgan)         = {f1:.4f}")

# F2 (Ch 3): Hypergeometric N=12, K=4, n=3 -&gt; P(X = 1)
f2 = hypergeom_pmf(1, 12, 4, 3)
print(f"F2 (Ch 3 Hypergeometric)    = {f2:.4f}")

# F3 (Ch 4): Exponential mean mu=4 min -&gt; t where P(T &gt; t) = 0.20
f3 = -4.0 * math.log(0.20)
print(f"F3 (Ch 4 Exp inverse)       = {f3:.4f} min")

# F4 (Ch 5): Sample [12, 15, 18, 21, 24] -&gt; xbar, s^2, s (n-1)
d4 = [12, 15, 18, 21, 24]
print(f"F4 (Ch 5 Sample stats)      = mean {mean(d4):.4f}, s2 {variance(d4):.4f}, s {stdev(d4):.4f}")

# F5 (Ch 6): SE(Xbar1 - Xbar2), sigma1=6, n1=36, sigma2=8, n2=64
f5 = math.sqrt((6.0**2) / 36.0 + (8.0**2) / 64.0)
print(f"F5 (Ch 6 SE of diff)        = {f5:.4f}")

# F6 (Ch 7): 95% proportion CI sample size, E=0.04, unknown p (use 0.5), z=1.96
n6_raw = ((1.96 / 0.04) ** 2) * 0.25
f6 = math.ceil(n6_raw)
print(f"F6 (Ch 7 Sample size)       = raw {n6_raw:.2f} -&gt; n = {f6}")

# F7 (Ch 9): Two-proportion pooled test X1=48/120, X2=30/120
p1_7, p2_7 = 48.0 / 120.0, 30.0 / 120.0
p_pool7 = (48.0 + 30.0) / 240.0
se7 = math.sqrt(p_pool7 * (1.0 - p_pool7) * (1.0 / 120.0 + 1.0 / 120.0))
z0_7 = (p1_7 - p2_7) / se7
print(f"F7 (Ch 9 Pooled z0)         = p_hat {p_pool7:.4f}, z0 = {z0_7:.4f}")

# F8 (Ch 10): Regression n=15, b1_hat=2.40, se=0.60, H0: beta1=1.0 -&gt; t0, df
t0_8 = (2.40 - 1.0) / 0.60
df_8 = 15 - 2
print(f"F8 (Ch 10 Slope t0 &amp; df)    = t0 {t0_8:.4f}, df = {df_8}")</code></pre>
<div class="out">=== PRACTICE: TIMED 10-MINUTE MINI-FE (8 QUESTIONS ACROSS 8 CHAPTERS) ===
F1 (Ch 2 De Morgan)         = 0.3500
F2 (Ch 3 Hypergeometric)    = 0.5091
F3 (Ch 4 Exp inverse)       = 6.4378 min
F4 (Ch 5 Sample stats)      = mean 18.0000, s2 22.5000, s 4.7434
F5 (Ch 6 SE of diff)        = 1.4142
F6 (Ch 7 Sample size)       = raw 600.25 -&gt; n = 601
F7 (Ch 9 Pooled z0)         = p_hat 0.3250, z0 = 2.4807
F8 (Ch 10 Slope t0 &amp; df)    = t0 2.3333, df = 13</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Final Exam Passing Gate (cổng qua môn FE)</span><span class="v">Luật bắt buộc của MAS291: điểm FE ≥ 4.0/10, tổng kết ≥ 5.0, mọi thành phần &gt; 0 và dự ≥ 80% giờ trên lớp.</span></div>
  <div class="kv"><span class="k">3-Pass Triage + 90-Second Switch (chia 3 lượt + công tắc 90 giây)</span><span class="v">Quét câu khái niệm/nhanh trước, câu 1–2 bước thứ hai, câu nặng nhiều bước thứ ba để tối đa điểm trong 60 phút.</span></div>
  <div class="kv"><span class="k">Estimation &amp; Sanity Filters (bộ lọc ước lượng &amp; kiểm cận)</span><span class="v">Kiểm khoảng [0, 1], dấu, trung điểm KTC, cận gộp và độ lớn 68–95–99.7 trong 5 giây để loại phương án sai.</span></div>
  <div class="kv"><span class="k">Pooled vs. Unpooled SE (sai số chuẩn gộp vs không gộp)</span><span class="v">Gộp phương sai/tỷ lệ hai nhóm (t phương sai bằng nhau, kiểm định 2 tỷ lệ) đối lập giữ riêng từng nhóm (Welch t, KTC 2 tỷ lệ).</span></div>
  <div class="kv"><span class="k">Continuity Correction (hiệu chỉnh liên tục ±0.5)</span><span class="v">Cộng hoặc trừ 0.5 ở đầu mút số nguyên khi xấp xỉ phân phối rời rạc Nhị thức/Poisson bằng đường cong chuẩn liên tục.</span></div>
  <div class="kv"><span class="k">Parameter vs. Statistic (tham số vs thống kê)</span><span class="v">Đặc trưng cố định của cả tổng thể (μ, σ, p, ρ) đối lập giá trị tính ra từ mẫu quan sát (x̄, s, p̂, r).</span></div>
  <div class="kv"><span class="k">Type I (α) vs. Type II (β) Error (sai lầm loại I vs loại II)</span><span class="v">Bác bỏ nhầm H₀ đúng (dương tính giả, xác suất α) đối lập không bác bỏ H₀ sai (âm tính giả, xác suất β; lực = 1 − β).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Nắm chắc luật chơi FE (FLM sylID 13136):</strong> 50 câu trong 60 phút (1.2 phút/câu), chiếm 35% điểm môn, cổng cứng FE ≥ 4.0, phủ mọi chương (3–10 câu/chương) với hơn 70% câu mới mỗi học kỳ.</li>
  <li><strong>Thực thi kỷ luật 4 chặng thời gian:</strong> Quét câu khái niệm &amp; đọc nhanh ở phút 0–18, giải câu 1–2 bước ở phút 18–45 kèm công tắc 90 giây, xử lý câu nặng nhiều bước ở phút 45–56, và dùng phút 56–60 soát cận + loại trừ điền kín 50/50 câu.</li>
  <li><strong>Loại trừ trước và sau khi bấm máy:</strong> Luôn kiểm khoảng [0, 1], dấu trùng tử số, trung điểm KTC bằng ước lượng điểm, giá trị gộp nằm giữa hai nhóm và độ lớn theo quy tắc 68–95–99.7.</li>
  <li><strong>Đọc gọn bảng tra z/t Montgomery:</strong> Φ(z) là diện tích đuôi trái; z<sub>α</sub> và t<sub>α,ν</sub> là giá trị tới hạn đuôi phải; KTC 95% hai phía luôn lấy cột <code>0.025</code> (1.960), và luôn thay đúng hằng số làm tròn in cuối đề.</li>
  <li><strong>Khoá chặt 6 cặp hay nhầm:</strong> z vs t, gộp vs không gộp (kiểm định vs KTC hai tỷ lệ!), một phía vs hai phía (P-value × 2), n vs n − 1 vs n − 2 &amp; √n, rời rạc &lt; vs ≤ (±0.5), và đổi đơn vị λ Poisson vs <code>λ = 1/μ</code> của Mũ.</li>
  <li><strong>Ăn chắc điểm khái niệm ở Lượt 1:</strong> Phân biệt tham số/thống kê (P–P / S–S), ba loại nghiên cứu (hồi cứu / quan sát / thí nghiệm thiết kế), sai lầm loại I/II và câu chữ chuẩn của P-value cùng KTC.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291&amp;kind=FE">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thi cuối kỳ MAS291 (50 câu / 60 phút) trong Phòng thi</span><span class="lc-sub">Làm đề FE chấm máy thật dưới đồng hồ đếm ngược để rèn phản xạ chia 3 lượt và loại trừ phương án 5 giây.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-7-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: R.7 — Đề luyện tổng hợp có lời giải &amp; Mốc dự án cuối</span><span class="lc-sub">Áp dụng trọn chiến lược bài R.6 vào đề tổng hợp đủ chương có lời giải từng bước và hoàn thiện báo cáo Computer Project.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bo-cong-thuc">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Ôn nhanh: R.1 — Bộ công thức đầy đủ MAS291 &amp; cây quyết định</span><span class="lc-sub">Đặt gọn toàn bộ công thức các chương cạnh nhau để tra cứu nhanh khi luyện đề FE bấm giờ.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thống của NIST, tra cứu chuẩn xác phân phối, khoảng tin cậy, kiểm định và hồi quy.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Giáo trình mở miễn phí kèm nhiều câu hỏi khái niệm và bài tập có lời giải phủ đủ các chủ đề cốt lõi của MAS291.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu thư viện chuẩn Python 3 — mô-đun statistics</span><span class="lc-sub">Hướng dẫn chính thức hàm mean, stdev (n − 1), pstdev (n), quantiles và NormalDist để tự kiểm mọi phép tính tay.</span></span>
</a>
</div>
`,
    },
    {
      title: "R.7 — 🧪 Comprehensive practice exam with solutions + 🛠 Final project milestone|||R.7 — 🧪 Đề luyện tổng hợp có lời giải + 🛠 Mốc dự án cuối (hoàn thiện báo cáo)",
      slug: "mas291-d12-7-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Đề luyện tổng hợp 8 bài phủ đủ 10 chương MAS291 (PT1–PT3 và Final Exam) có lời giải từng bước kiểm bằng Python thật, kèm Mốc dự án cuối hoàn thiện báo cáo và bảo vệ Computer Project.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 12 · Lesson R.7 · Comprehensive Exam Lab &amp; Final Project Milestone (10/10)</span>
<h2>Put the whole MAS291 course under exam pressure — eight comprehensive exercises with Python-verified solutions, plus your final Computer Project milestone</h2>
<p class="lead">This capstone lab brings together every skill from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-5-cach-lam-pt">Lesson R.5 (Progress Test strategy)</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">Lesson R.6 (Final Exam strategy)</a>, and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Lesson A.2 (Computer Project from A to Z)</a>. You will work through an eight-problem comprehensive workout spanning all ten course chapters (Montgomery Chapters 1–4 and 6–11, FLM sessions 1–60, CLO1–CLO9) and then assemble, audit, and rehearse your final Computer Project report before the live defence.</p>

<div class="callout ok">
  <p><strong>How to get the most out of this lab:</strong> Treat Exercises 1–8 like a real exam rehearsal — solve on paper with only a calculator and the Montgomery z/t tables first, apply the 3-pass order from Lesson R.6, and open the reference solutions only after you commit to an answer. Then run the 7-gate automated auditor in the Final Project Milestone on your own dataset before submitting your Computer Project.</p>
</div>

<h3>0. How to attack a full-course MAS291 exam — the 4-step workflow and master decision tree</h3>
<p>On a 60-minute, 50-question Final Exam (35% of the grade, hard gate FE ≥ 4.0, overall ≥ 5.0, every assessment component &gt; 0 per FLM sylID 13136) or a 30-minute, 15-question Progress Test (30% total across PT1–PT3), students rarely lose points because of arithmetic. Almost every lost point comes from picking the wrong model in the first ten seconds — using z instead of t, forgetting the continuity correction, using σ instead of σ/√n, or mixing pooled and unpooled standard errors. Remember that web chapter numbers shift by one from Montgomery starting at Descriptive Statistics: web Ch 5 = Montgomery Ch 6, Ch 6 = M-Ch 7, Ch 7 = M-Ch 8, Ch 8 = M-Ch 9, Ch 9 = M-Ch 10, and Ch 10 = M-Ch 11. Topics outside FLM (Montgomery 8.3, 9.4, 10.3–10.5, 11.5–11.7) are not examined on the FE.</p>

<p><strong>Everyday analogy:</strong> Think of a full MAS291 exam like triaging a busy production incident queue during on-call. You never jump straight into a 20-line calculation before classifying the alert type (probability vs. distribution vs. estimation vs. test vs. regression), checking the required preconditions (is σ known? is sampling without replacement? is n large?), and running a 5-second sanity check on the output (is the probability inside [0, 1]? is the CI centered on x̄?).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Classify the question</span><span class="lz-d">Scan English trigger keywords to lock in the chapter: Bayes, discrete PMF, continuous PDF/Normal/Exp, descriptive/IQR, CLT, CI, Hypothesis Test, Two-Sample, or Regression.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Lock preconditions &amp; parameters</span><span class="lz-d">Check known σ vs. sample s, one-sided vs. two-sided, with vs. without replacement, unit scaling of λ, and degrees of freedom (n − 1, n<sub>1</sub> + n<sub>2</sub> − 2, Welch floor, or n − 2).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compute cleanly</span><span class="lz-d">Write the formula once, substitute every number with units, keep 4+ decimals in intermediate steps, and match the exact z or t critical value printed at the end of the exam question.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">5-second sanity check</span><span class="lz-d">Verify probability ∈ [0, 1], variance ≥ 0, CI midpoint = x̄ or p̂, pooled s<sub>p</sub> lies between s<sub>1</sub> and s<sub>2</sub>, and |r| ≤ 1 with sign(r) = sign(β̂<sub>1</sub>).</span></div>
</div>

<h4>Master English keyword radar across all 10 chapters</h4>
<p>Because MAS291 exams are written in English, spotting the exact cue phrase cuts decision time to under ten seconds (see also <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bo-cong-thuc">Lesson R.1</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">Lesson R.6</a>):</p>
<table>
  <thead><tr><th>English phrase in the exam</th><th>Chapter / Montgomery</th><th>Exact model &amp; formula family</th><th>Classic distractor trap</th></tr></thead>
  <tbody>
    <tr><td>"given that … was defective, find probability it came from …"</td><td>Ch 2 (M-2.7)</td><td>Bayes' theorem P(B<sub>j</sub> | A)</td><td>Ignoring base-rate priors P(B<sub>j</sub>) or giving joint P(B<sub>j</sub> ∩ A)</td></tr>
    <tr><td>"without replacement from a batch of N containing K …"</td><td>Ch 3 (M-3.8)</td><td>Hypergeometric C(K,x)C(N−K,n−x)/C(N,n)</td><td>Using Binomial when n/N is not small; forgetting FPC in V(X)</td></tr>
    <tr><td>"average rate λ per hour … in a 10-minute interval"</td><td>Ch 3 (M-3.9)</td><td>Poisson with scaled λ<sub>new</sub> = λ·(t<sub>new</sub>/t<sub>old</sub>)</td><td>Keeping hourly λ, or confusing P(X &lt; 2) with P(X ≤ 2)</td></tr>
    <tr><td>"use normal distribution to approximate …"</td><td>Ch 4 (M-4.6)</td><td>Normal approx to Binomial/Poisson with ±0.5 CC</td><td>Omitting ±0.5 continuity correction or shifting the wrong way</td></tr>
    <tr><td>"exponential with mean μ … still working after t"</td><td>Ch 4 (M-4.8)</td><td>λ = 1/μ, P(T &gt; t) = e<sup>−λt</sup>, memoryless</td><td>Plugging μ directly as λ instead of 1/μ</td></tr>
    <tr><td>"probability that the sample mean X̄ exceeds …"</td><td>Ch 6 (M-7.2)</td><td>CLT: Z = (X̄ − μ) / (σ/√n)</td><td>Dividing by σ instead of σ/√n</td></tr>
    <tr><td>"95% CI … sample standard deviation s …" / "how large n"</td><td>Ch 7 (M-8.1, 8.2, 8.4)</td><td>t<sub>α/2,n−1</sub> when σ unknown; ceil(n) for sample size</td><td>Using z = 1.96 when σ is unknown; rounding n down</td></tr>
    <tr><td>"is it reasonable to conclude … exceeds / differs from"</td><td>Ch 8 (M-9.1–9.5)</td><td>One-sided (&gt;/&lt;) vs. two-sided (≠); 1-prop uses p<sub>0</sub> in SE</td><td>Forgetting ×2 in two-sided P-value; using p̂ in test SE</td></tr>
    <tr><td>"assume equal variances" vs. "do not assume equal variances"</td><td>Ch 9 (M-10.2, 10.6)</td><td>Pooled t (df = n<sub>1</sub>+n<sub>2</sub>−2) vs. Welch t (floor df); 2-prop pooled test / unpooled CI</td><td>Using unpooled SE in 2-prop test or pooled SE in 2-prop CI</td></tr>
    <tr><td>"regression line, R², test slope, correlation r"</td><td>Ch 10 (M-11.2–11.4, 11.8)</td><td>df = n − 2, σ̂² = SS<sub>E</sub>/(n−2), SS<sub>R</sub> = r²·SS<sub>T</sub>, F<sub>0</sub> = t<sub>0</sub>²</td><td>Dividing SS<sub>E</sub> by n − 1; forgetting to square r for R²</td></tr>
  </tbody>
</table>

<h4>Master decision map: five branches covering the whole course</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Probability &amp; Discrete Models (Ch 2–3 · PT1)</div><div class="lz-nsub">Events &amp; Bayes (M-2.3–2.7) → Fixed n with replacement = Binomial (M-3.6) · Without replacement = Hypergeometric (M-3.8) · Trials until 1st/r-th success = Geometric/NegBin (M-3.7) · Rare counts in time/space = Poisson (M-3.9).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Continuous Models &amp; Sampling (Ch 4–6 · PT2)</div><div class="lz-nsub">Density area ∫f(x)dx = 1 (M-4.1) · Normal z = (x−μ)/σ &amp; ±0.5 CC (M-4.6) · Wait time = Exponential λ = 1/μ (M-4.8) · Sample s² divides by n − 1 &amp; outliers outside 1.5·IQR (M-6.1, 6.4) · Averages use SE = σ/√n (M-7.2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">One-Sample Estimation &amp; Testing (Ch 7–8 · PT3)</div><div class="lz-nsub">Mean with known σ → z (M-8.1, 9.2) · Mean with unknown σ → t with df = n − 1 (M-8.2, 9.3) · Large-sample proportion → z with p̂ in CI (M-8.4) but p<sub>0</sub> in H<sub>0</sub> test (M-9.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Two-Sample Inference (Ch 9 · PT3)</div><div class="lz-nsub">Known σ<sub>1</sub>, σ<sub>2</sub> → z (M-10.1) · Unknown equal variances → pooled t, df = n<sub>1</sub>+n<sub>2</sub>−2 · Unknown unequal variances → Welch t, df = floor(ν) (M-10.2) · Two proportions → pooled p̂ for test, unpooled for CI (M-10.6).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Simple Linear Regression &amp; Correlation (Ch 10 · PT3)</div><div class="lz-nsub">β̂<sub>1</sub> = S<sub>xy</sub>/S<sub>xx</sub>, β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄ · σ̂² = SS<sub>E</sub>/(n−2) · R² = r² = SS<sub>R</sub>/SS<sub>T</sub> · t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) and F<sub>0</sub> = t<sub>0</sub>² with df = n − 2 (M-11.2–11.4, 11.8).</div></div></div>
</div>

<h4>Core high-frequency formulas across MAS291 (Montgomery &amp; Runger conventions)</h4>
<div class="formula"><span class="lbl">Bayes' Theorem &amp; Linear Transform (M-2.7, M-3.4)</span>P(B<sub>j</sub> | A) = [P(B<sub>j</sub>) · P(A | B<sub>j</sub>)] / [Σ<sub>i</sub> P(B<sub>i</sub>) · P(A | B<sub>i</sub>)]<br>E(aX + b) = a · E(X) + b &nbsp;·&nbsp; V(aX + b) = a<sup>2</sup> · V(X)</div>
<p><strong>Conditions:</strong> B<sub>1</sub>, …, B<sub>k</sub> must form a mutually exclusive, exhaustive partition with P(A) &gt; 0. For linear transforms, a and b are constants — adding b shifts the mean by b but leaves variance untouched, while scaling by a multiplies variance by a<sup>2</sup>.</p>

<div class="formula"><span class="lbl">CLT, t-Interval &amp; Proportion Sample Size (M-7.2, M-8.2, M-8.4)</span>Z = (X̄ − μ) / (σ / √n) &nbsp;·&nbsp; CI (σ unknown): x̄ ± t<sub>α/2, n−1</sub> · (s / √n)<br>Sample size for proportion: n = ⌈ (z<sub>α/2</sub> / E)<sup>2</sup> · p(1 − p) ⌉ &nbsp;(use p = 0.5 if unknown)</div>
<p><strong>Conditions:</strong> CLT holds exactly for any n if the population is normal, or approximately for n ≥ 30. The t-interval assumes a normal population (or large n) with σ unknown. Sample size n is <em>always rounded up</em> (ceiling ⌈·⌉) so the margin of error never exceeds E.</p>

<div class="formula"><span class="lbl">Hypothesis Tests: 1-Proportion &amp; Two-Sample t / Proportions (M-9.5, M-10.2, M-10.6)</span>1-Prop test: z<sub>0</sub> = (p̂ − p<sub>0</sub>) / √(p<sub>0</sub>(1 − p<sub>0</sub>) / n)<br>Pooled 2-Mean t: s<sub>p</sub><sup>2</sup> = [(n<sub>1</sub> − 1)s<sub>1</sub><sup>2</sup> + (n<sub>2</sub> − 1)s<sub>2</sub><sup>2</sup>] / (n<sub>1</sub> + n<sub>2</sub> − 2), &nbsp;df = n<sub>1</sub> + n<sub>2</sub> − 2<br>2-Prop test (H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>): z<sub>0</sub> = (p̂<sub>1</sub> − p̂<sub>2</sub>) / √(p̂(1 − p̂)(1/n<sub>1</sub> + 1/n<sub>2</sub>)), &nbsp;p̂ = (X<sub>1</sub> + X<sub>2</sub>) / (n<sub>1</sub> + n<sub>2</sub>)</div>
<p><strong>Conditions:</strong> Proportion z-tests require large samples (np<sub>0</sub> ≥ 5 and n(1 − p<sub>0</sub>) ≥ 5, or n<sub>i</sub>p̂ ≥ 5 and n<sub>i</sub>(1 − p̂) ≥ 5). Pooled two-sample t requires independent normal samples with equal variances σ<sub>1</sub><sup>2</sup> = σ<sub>2</sub><sup>2</sup>; without that assumption, use Welch t and round df <em>down</em> (floor) per Montgomery 10.2.</p>

<div class="formula"><span class="lbl">Simple Linear Regression &amp; Correlation (M-11.2, M-11.3, M-11.4, M-11.8)</span>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub>, &nbsp;β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄ &nbsp;·&nbsp; σ̂<sup>2</sup> = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) &nbsp;·&nbsp; R<sup>2</sup> = r<sup>2</sup> = SS<sub>R</sub> / SS<sub>T</sub><br>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>) with se(β̂<sub>1</sub>) = √(σ̂<sup>2</sup> / S<sub>xx</sub>), &nbsp;df = n − 2 &nbsp;·&nbsp; F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = [t<sub>0</sub>(β<sub>1</sub> = 0)]<sup>2</sup></div>
<p><strong>Conditions:</strong> Errors ε<sub>i</sub> are independent, identically distributed N(0, σ<sup>2</sup>) around a linear mean β<sub>0</sub> + β<sub>1</sub>x. Always check interpolation range [x<sub>min</sub>, x<sub>max</sub>] before predicting ŷ.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating Montgomery's table notation z<sub>α</sub> and t<sub>α,ν</sub> as left-tail probabilities.</strong> In Montgomery &amp; Runger, Φ(z) in the standard normal table gives the LEFT-tail area P(Z ≤ z), whereas the critical value symbols z<sub>α</sub> and t<sub>α,ν</sub> always mean the RIGHT-tail area α: P(Z &gt; z<sub>α</sub>) = α. Therefore, a two-sided 95% CI or test at α = 0.05 splits 0.05 into two tails of 0.025 and uses z<sub>0.025</sub> = 1.960 or t<sub>0.025,df</sub> — never z<sub>0.05</sub> = 1.645!</p></div>

<h3>1. Map of the 8 comprehensive exercises</h3>
<p>The workout below covers every chapter and every CLO in the syllabus, progressing from PT1 foundations through PT2/PT3 calculations to a full-length English Final Exam integrative case (matching the ~10% ABET a2 applied problems on the FE):</p>
<table>
  <thead><tr><th>Ex</th><th>Chapters &amp; Montgomery</th><th>Exam</th><th>Target time</th><th>Core skills tested</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Ch 1–2 (M-1.2, 2.3–2.7)</td><td>PT1 / FE</td><td>6 min</td><td>Parameter vs. statistic, study type, addition/De Morgan, independence, total probability &amp; Bayes</td></tr>
    <tr><td>2</td><td>Ch 3 (M-3.3, 3.4, 3.8, 3.9)</td><td>PT1 / FE</td><td>7 min</td><td>PMF constant c, E(aX+b)/V(aX+b), Hypergeometric vs. Binomial, Poisson unit scaling &amp; &lt; vs. ≤</td></tr>
    <tr><td>3</td><td>Ch 4 (M-4.1–4.3, 4.6, 4.8)</td><td>PT2 / FE</td><td>9 min</td><td>Continuous PDF/CDF/median, Normal forward &amp; inverse, Binomial normal approx ±0.5 CC, Exponential</td></tr>
    <tr><td>4</td><td>Ch 5–6 (M-6.1, 6.4, 7.2)</td><td>PT2 / FE</td><td>8 min</td><td>Sample s² (n−1), Montgomery quartiles &amp; 1.5·IQR outliers, CLT for X̄ and X̄<sub>1</sub> − X̄<sub>2</sub></td></tr>
    <tr><td>5</td><td>Ch 7 (M-8.1, 8.2, 8.4)</td><td>PT3 / FE</td><td>8 min</td><td>z-CI, t-CI (two-sided &amp; one-sided upper bound), 98% proportion CI, ceiling sample size n</td></tr>
    <tr><td>6</td><td>Ch 8 (M-9.1–9.3, 9.5)</td><td>PT3 / FE</td><td>9 min</td><td>Setting H<sub>0</sub>/H<sub>1</sub>, Type II error β &amp; Power 1 − β, 1-sample t-test (table P-bracket), 1-prop z-test</td></tr>
    <tr><td>7</td><td>Ch 9–10 (M-10.2, 10.6, 11.2–11.8)</td><td>PT3 / FE</td><td>12 min</td><td>Pooled vs. Welch t (flipping conclusion!), 2-prop pooled test vs. unpooled CI, OLS from 5 sums</td></tr>
    <tr><td>8</td><td>All Ch 2, 4, 6–8, 10 (ABET a2)</td><td>FE Full</td><td>12 min</td><td>Long English manufacturing case linking Bayes → Normal/CLT → t-CI/t-test → Regression</td></tr>
  </tbody>
</table>

<h3>2. Starter toolkit: all-in-one MAS291 verifier in standard Python</h3>
<p>Remember that our verification environment runs <strong>Python 3 standard library only</strong> (<code>math</code>, <code>statistics</code>, <code>random</code>) plus the helper <code>tk.py</code> (already checked against Montgomery's z, t, and χ² tables). Save the script below alongside <code>tk.py</code> as <code>01-khoi-dau.py</code> and run <code>python3 01-khoi-dau.py</code> (macOS/Linux) or <code>py 01-khoi-dau.py</code> (Windows) to verify your environment before tackling the exercises.</p>
<pre><code class="language-python">import math
from statistics import mean, median, stdev, variance, quantiles
from tk import *


def bayes_posterior(priors, likelihoods):
    joints = [p * l for p, l in zip(priors, likelihoods)]
    total = sum(joints)
    return total, [j / total for j in joints]


def montgomery_outliers(data):
    q1, med, q3 = quantiles(data, n=4, method="exclusive")
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    outs = [x for x in data if x &lt; lo or x &gt; hi]
    return q1, med, q3, iqr, lo, hi, outs


def ci_mean_t(xbar, s, n, alpha=0.05):
    df = n - 1
    t_crit = t_ppf(1 - alpha / 2, df)
    me = t_crit * s / math.sqrt(n)
    return df, t_crit, me, xbar - me, xbar + me


def ols_fit(xs, ys):
    n = len(xs)
    xb, yb = mean(xs), mean(ys)
    sxx = sum((x - xb) ** 2 for x in xs)
    syy = sum((y - yb) ** 2 for y in ys)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    ssr = b1 * sxy
    sse = syy - ssr
    mse = sse / (n - 2)
    r = sxy / math.sqrt(sxx * syy)
    se_b1 = math.sqrt(mse / sxx)
    t0 = b1 / se_b1
    p_val = 2 * (1 - t_cdf(abs(t0), n - 2))
    return {
        "n": n, "b0": b0, "b1": b1, "r": r, "r2": r ** 2,
        "mse": mse, "se_b1": se_b1, "t0": t0, "f0": t0 ** 2, "p_val": p_val,
    }


print("=== MAS291 Starter Toolkit Self-Check ===")
tot, posts = bayes_posterior([0.5, 0.3, 0.2], [0.012, 0.025, 0.040])
print(f"Bayes P(E) = {tot:.4f}, P(S3|E) = {posts[2]:.4f}")

sample = [42, 48, 51, 53, 55, 58, 60, 64, 96]
q1, med, q3, iqr, lo, hi, outs = montgomery_outliers(sample)
print(f"Q1 = {q1:.2f}, Median = {med:.2f}, Q3 = {q3:.2f}, IQR = {iqr:.2f}, Outliers = {outs}")

df, tc, me, l, u = ci_mean_t(48.5, 6.4, 16, 0.05)
print(f"95% t-CI (df={df}, t={tc:.4f}): ({l:.4f}, {u:.4f}), width = {2*me:.4f}")

fit = ols_fit([2, 4, 6, 8, 10], [5.1, 8.9, 13.2, 16.8, 21.0])
print(f"OLS: y_hat = {fit['b0']:.4f} + {fit['b1']:.4f}x, R^2 = {fit['r2']:.4f}, t0 = {fit['t0']:.4f}, p = {fit['p_val']:.6f}")</code></pre>
<div class="out">=== MAS291 Starter Toolkit Self-Check ===
Bayes P(E) = 0.0215, P(S3|E) = 0.3721
Q1 = 49.50, Median = 55.00, Q3 = 62.00, IQR = 12.50, Outliers = [96]
95% t-CI (df=15, t=2.1314): (45.0897, 51.9103), width = 6.8206
OLS: y_hat = 1.0900 + 1.9850x, R^2 = 0.9994, t0 = 72.0826, p = 0.000006</div>

<h3>3. The eight comprehensive exam exercises</h3>

<h3>Exercise 1 — Foundations, event algebra, independence and Bayes' theorem (Montgomery 1.2, 2.3–2.7 · see Lessons 1.2, 2.4–2.7)</h3>
<p><strong>Part A (Concepts):</strong> A software team wants to evaluate whether a new search index lowers page-load time across all 120,000 daily visitors. (1) They randomly assign 4,000 incoming visitors to the new index and 4,000 to the old index, recording each visitor's load time. Is this a <em>retrospective study</em>, an <em>observational study</em>, or a <em>designed experiment</em>? (2) The mean load time computed from the 4,000 visitors in the new-index group is 184 ms. Is 184 ms a <em>parameter</em> or a <em>statistic</em>?</p>
<p><strong>Part B (Event rules):</strong> On a monitoring dashboard (assumed probabilities), alert A fires on 42% of deployments, alert B fires on 35%, and both fire together on 14%. Compute (1) P(A ∪ B), (2) P(A' ∩ B'), (3) P(A | B), and (4) determine whether A and B are independent.</p>
<p><strong>Part C (Total probability &amp; Bayes):</strong> A backend gateway routes API traffic across three microservices (assumed numbers): S1 handles 50% of requests with an error rate of 1.2%; S2 handles 30% with an error rate of 2.5%; S3 handles 20% with an error rate of 4.0%. (1) Find the overall probability that a randomly selected request fails, P(Error). (2) Given that a request failed, find the probability it was routed to S3, P(S3 | Error). (3) Given that a request succeeded (OK), find P(S1 | OK).</p>

<h3>Exercise 2 — Discrete distributions: PMF/CDF, linear transforms, hypergeometric vs. binomial, and Poisson unit scaling (Montgomery 3.3–3.4, 3.8–3.9 · see Lessons 3.3–3.8)</h3>
<p><strong>Part A:</strong> A discrete random variable X has PMF f(x) = c(x + 1) for x ∈ {0, 1, 2, 3}. (1) Find the constant c. (2) Compute P(1 ≤ X &lt; 3). (3) Find E(X) and V(X). (4) Compute E(4X − 3) and V(4X − 3).</p>
<p><strong>Part B:</strong> A shipment of N = 25 server SSDs contains K = 6 defective drives. A technician selects n = 5 drives <em>without replacement</em>. (1) Find the exact probability that exactly 2 selected drives are defective, plus E(X) and V(X). (2) Compare your answers with the Binomial approximation B(5, 6/25) and explain why the two disagree noticeably here.</p>
<p><strong>Part C:</strong> An API gateway logs timeout errors according to a Poisson process at an average rate of 18 timeouts per hour (assumed). For a randomly selected <strong>10-minute</strong> window, find (1) the scaled parameter λ, (2) P(X &lt; 2), and (3) P(X ≥ 2).</p>

<h3>Exercise 3 — Continuous distributions: PDF/CDF, Normal forward &amp; inverse, Binomial approximation ±0.5, and Exponential (Montgomery 4.1–4.3, 4.6, 4.8 · see Lessons 4.4–4.9)</h3>
<p><strong>Part A:</strong> Let X be a continuous random variable with PDF f(x) = c·x for 0 ≤ x ≤ 4 (and 0 otherwise). Find (1) c, (2) the CDF F(x) and P(1 &lt; X ≤ 3), (3) E(X) and V(X), and (4) the median m satisfying F(m) = 0.5.</p>
<p><strong>Part B:</strong> Laptop battery runtime follows a Normal distribution with μ = 640 minutes and σ = 40 minutes. (1) Find P(600 &lt; X &lt; 700). (2) Find the 90th percentile (only 10% of batteries last longer) and the 15th percentile. (Use Φ(1.50) = 0.9332, Φ(−1.00) = 0.1587, z<sub>0.10</sub> ≈ 1.2816, z<sub>0.15</sub> ≈ 1.0364; note any rounding difference if using 2-decimal table z = 1.28 and −1.04.)</p>
<p><strong>Part C:</strong> In a quality audit, 20% of support tickets require Tier-2 escalation. Out of n = 200 independent tickets, check the rule-of-thumb conditions and use the Normal approximation <em>with continuity correction</em> to approximate P(35 &lt; X ≤ 48). Compare with the exact Binomial value and the trap value obtained without continuity correction.</p>
<p><strong>Part D:</strong> Time between incoming webhook alerts follows an Exponential distribution with a <em>mean</em> of 12 minutes. Find (1) the rate parameter λ, (2) P(T &gt; 15), and (3) P(T &gt; 25 | T &gt; 10).</p>

<h3>Exercise 4 — Descriptive statistics, 1.5·IQR outliers, and sampling distributions / CLT (Montgomery 6.1, 6.4, 7.2 · see Lessons 5.3, 5.5, 6.4)</h3>
<p><strong>Part A:</strong> Nine CI/CD build durations (in seconds, assumed) are recorded in sorted order: <code>42, 48, 51, 53, 55, 58, 60, 64, 96</code>. (1) Compute the sample mean x̄, sample variance s<sup>2</sup> (dividing by n − 1), and sample standard deviation s. (2) Find Q<sub>1</sub>, median, Q<sub>3</sub>, and IQR using Montgomery's (n + 1)/4 position convention. (3) Compute the 1.5·IQR fences and the 3·IQR extreme upper fence, identify any outlier, and compare x̄ vs. median before and after removing the outlier.</p>
<p><strong>Part B:</strong> (1) Response times for a service have μ = 180 ms and σ = 24 ms. For a random sample of n = 36 requests, find SE(X̄), compute P(X̄ &gt; 187), and find the cutoff c exceeded by only 5% of sample means (z<sub>0.05</sub> = 1.645). (2) Two independent machines produce rods with normal lengths: Machine A has μ<sub>1</sub> = 52.0 mm, σ<sub>1</sub> = 4.0 mm (n<sub>1</sub> = 16); Machine B has μ<sub>2</sub> = 50.0 mm, σ<sub>2</sub> = 3.0 mm (n<sub>2</sub> = 9). Find P(X̄<sub>1</sub> − X̄<sub>2</sub> &gt; 4.5).</p>

<h3>Exercise 5 — Confidence intervals (z, t, proportion) and ceiling sample sizes (Montgomery 8.1, 8.2, 8.4 · see Lessons 7.3–7.5)</h3>
<p><strong>Part A (Known σ):</strong> A random sample of n = 25 concrete cylinders yields x̄ = 82.4 MPa from a normal population with known σ = 6.0 MPa. Construct (1) the 95% two-sided CI and verify its midpoint and width, and (2) the 99% two-sided CI.</p>
<p><strong>Part B (Unknown σ):</strong> A random sample of n = 16 sensor readings from a normal population yields x̄ = 48.5 units and s = 6.4 units. Construct (1) the 95% two-sided t-CI (df = 15, t<sub>0.025,15</sub> = 2.131) and show how using z = 1.96 produces a deceptively narrow trap interval, and (2) the 95% <em>one-sided upper confidence bound</em> for μ (t<sub>0.05,15</sub> = 1.753).</p>
<p><strong>Part C (Proportion &amp; sample size):</strong> In a survey of n = 400 students, x = 148 prefer dark mode in the course portal. (1) Construct a 98% two-sided CI for p (z<sub>0.01</sub> = 2.326). (2) How many students must be surveyed to estimate p within a margin of error E = 0.03 at 95% confidence (z<sub>0.025</sub> = 1.96), both (i) with no prior estimate (worst case p = 0.5) and (ii) using the pilot p̂ = 0.37?</p>

<h3>Exercise 6 — Hypothesis testing: Type II error β &amp; Power, 1-sample t-test, and 1-proportion z-test (Montgomery 9.1–9.3, 9.5 · see Lessons 8.2–8.5)</h3>
<p><strong>Part A (β and Power):</strong> A packaging line is tested for H<sub>0</sub>: μ = 500 g vs. H<sub>1</sub>: μ &gt; 500 g with known σ = 15 g, n = 25, and α = 0.05 (z<sub>0.05</sub> = 1.645). (1) Find the critical rejection cutoff x̄<sub>c</sub>. (2) If the true mean drifts to μ<sub>1</sub> = 507 g, compute the Type II error probability β and the statistical Power (1 − β).</p>
<p><strong>Part B (1-sample t-test):</strong> An API SLA promises mean checkout latency at most 250 ms. A sample of n = 20 transactions gives x̄ = 264.0 ms and s = 28.0 ms. Test H<sub>0</sub>: μ = 250 vs. H<sub>1</sub>: μ &gt; 250 at α = 0.05 (df = 19; table values t<sub>0.05,19</sub> = 1.729, t<sub>0.025,19</sub> = 2.093, t<sub>0.01,19</sub> = 2.539). Give the test statistic t<sub>0</sub>, the table P-value bracket, the exact Python P-value, and your decision.</p>
<p><strong>Part C (1-proportion z-test):</strong> Management believes monthly subscription churn is 12%. Out of n = 250 randomly sampled accounts, x = 42 churned. Test H<sub>0</sub>: p = 0.12 vs. H<sub>1</sub>: p ≠ 0.12 at α = 0.05. Compute z<sub>0</sub> and the two-sided P-value using the correct null standard error, and contrast with the common trap of plugging p̂ into the denominator.</p>

<h3>Exercise 7 — Two-sample inference (pooled vs. Welch t, two proportions) and simple linear regression (Montgomery 10.2, 10.6, 11.2–11.4, 11.8 · see Lessons 9.5–9.6, 10.3–10.6)</h3>
<p><strong>Part A (Two means — watch how the variance assumption flips the verdict!):</strong> Latency (ms, assumed) is measured on two independent server clusters: Cluster A has n<sub>1</sub> = 15, x̄<sub>1</sub> = 42.4, s<sub>1</sub> = 5.2; Cluster B has n<sub>2</sub> = 12, x̄<sub>2</sub> = 37.8, s<sub>2</sub> = 6.1. Test H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> vs. H<sub>1</sub>: μ<sub>1</sub> ≠ μ<sub>2</sub> at α = 0.05 under BOTH: (1) assuming equal variances (pooled s<sub>p</sub>, df = 25, t<sub>0.025,25</sub> = 2.060, plus 95% CI width), and (2) not assuming equal variances (Welch t with Montgomery floor df). Compare the two P-values at α = 0.05!</p>
<p><strong>Part B (Two proportions):</strong> In an A/B onboarding experiment (assumed), Variant A converts 56 of 200 visitors while Variant B converts 40 of 200 visitors. (1) Test H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs. H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> at α = 0.05 using the <em>pooled</em> proportion p̂. (2) Construct the 95% two-sided CI for p<sub>1</sub> − p<sub>2</sub> using the <em>unpooled</em> standard error and check whether 0 lies inside the interval.</p>
<p><strong>Part C (Regression &amp; correlation from 5 sums):</strong> For n = 12 production batches, you are given Σx<sub>i</sub> = 180, Σy<sub>i</sub> = 540, Σx<sub>i</sub><sup>2</sup> = 2900, Σy<sub>i</sub><sup>2</sup> = 25800, and Σx<sub>i</sub>y<sub>i</sub> = 8560. Compute: (1) S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub>, β̂<sub>1</sub>, β̂<sub>0</sub>; (2) SS<sub>R</sub>, SS<sub>E</sub>, σ̂<sup>2</sup>, R<sup>2</sup>, r; (3) se(β̂<sub>1</sub>), t<sub>0</sub> for H<sub>0</sub>: β<sub>1</sub> = 0, ANOVA F<sub>0</sub>, and verify t<sub>0</sub>(ρ = 0) = t<sub>0</sub>(β<sub>1</sub> = 0); (4) test the non-zero benchmark H<sub>0</sub>: β<sub>1</sub> = 1.5 vs. H<sub>1</sub>: β<sub>1</sub> ≠ 1.5 at α = 0.05 (t<sub>0.025,10</sub> = 2.228).</p>

<h3>Exercise 8 — Long English Final-Exam integrative case (ABET a2 style, linking Ch 2, 4, 6, 7, 8 &amp; 10)</h3>
<div class="callout warn">
  <p><strong>Exam-style English prompt (read every keyword before touching the calculator):</strong><br>
  NovaCircuit Electronics operates two printed-circuit-board (PCB) assembly lines and is auditing quality before signing a new supply contract.<br>
  <strong>(a)</strong> Line 1 manufactures 65% of total output with a 2% defect rate, while Line 2 manufactures 35% of total output with a 5% defect rate. An inspector selects a board at random and finds it is defective. What is the probability that this defective board came from Line 2?<br>
  <strong>(b)</strong> Board thickness X (in mm) is normally distributed with mean μ = 1.60 mm and standard deviation σ = 0.04 mm. Specification limits are [1.52 mm, 1.68 mm]. Find (i) the proportion of individual boards that fall outside specification limits, and (ii) the probability that the sample mean thickness X̄ of n = 16 randomly selected boards exceeds 1.62 mm.<br>
  <strong>(c)</strong> After recalibrating Line 2, engineers test solder-joint shear strength on a random sample of n = 25 boards and obtain x̄ = 46.8 N and s = 4.5 N (assume normality). Construct a 95% two-sided confidence interval for the true mean shear strength μ (t<sub>0.025,24</sub> = 2.064), and test at α = 0.05 whether there is sufficient evidence that the true mean exceeds the contract minimum of 45.0 N (t<sub>0.05,24</sub> = 1.711).<br>
  <strong>(d)</strong> Finally, to study how reflow-oven temperature x (°C, tested across [200, 240]) relates to daily defect count y, engineers collect n = 10 runs yielding Σx<sub>i</sub> = 2200, Σy<sub>i</sub> = 140, S<sub>xx</sub> = 1600, S<sub>yy</sub> = 196, and S<sub>xy</sub> = −480. Find the least-squares regression line ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x, compute r, R<sup>2</sup>, and σ̂<sup>2</sup>, test H<sub>0</sub>: β<sub>1</sub> = 0 at α = 0.05 (t<sub>0.025,8</sub> = 2.306), and predict the expected defect count at x = 225 °C (state whether this is interpolation or extrapolation).</p>
</div>

<h3>Hints — three layers, try on paper before reading</h3>
<p>Attempt every problem on paper first. If stuck, peek at Layer 1, then Layer 2, and use Layer 3 only to check your intermediate milestones.</p>
<table>
  <thead><tr><th>Ex</th><th>Layer 1 — direction</th><th>Layer 2 — key formula / trap alert</th><th>Layer 3 — intermediate checkpoints</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Keep base rates in Bayes; check P(A)P(B) vs. P(A ∩ B)</td><td>P(A'∩B') = 1 − P(A∪B); P(Error) = Σ P(S<sub>i</sub>)P(E|S<sub>i</sub>)</td><td>P(A∪B) = 0.63; P(Error) = 0.0215; P(S3|Error) = 0.3721</td></tr>
    <tr><td>2</td><td>Watch strict &lt; vs. ≤, and scale λ by 10/60</td><td>V(aX+b) = a²V(X); Hypergeom FPC = (N−n)/(N−1)</td><td>c = 0.1; V(4X−3) = 16; Hypergeom P(2) = 0.2736; λ<sub>10m</sub> = 3.0</td></tr>
    <tr><td>3</td><td>Integrate x/8; shift 35 &lt; X ≤ 48 to [35.5, 48.5]</td><td>F(m) = m²/16 = 0.5; λ = 1/12 (not 12!)</td><td>E(X) = 2.6667, m = 2.8284; μ<sub>B</sub> = 40, σ<sub>B</sub> = 5.6569; P(T&gt;15) = 0.2865</td></tr>
    <tr><td>4</td><td>Divide s² by 8 (not 9); use SE = σ/√n in CLT</td><td>Q<sub>1</sub> at pos 2.5, Q<sub>3</sub> at pos 7.5; SE<sub>diff</sub> = √(σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>)</td><td>s² = 240.0278, IQR = 12.5, upper fence = 80.75; SE<sub>1</sub> = 4.0, SE<sub>diff</sub> = 1.4142</td></tr>
    <tr><td>5</td><td>Pick z when σ known, t<sub>n−1</sub> when only s given</td><td>One-sided bound uses t<sub>α</sub>, not t<sub>α/2</sub>; always ceil(n)</td><td>95% z-CI width = 4.7039; df = 15, UB = 51.3049; n = 1068 and 995</td></tr>
    <tr><td>6</td><td>Draw two normal curves (μ<sub>0</sub> and μ<sub>1</sub>) for β</td><td>1-prop test SE uses p<sub>0</sub> = 0.12 (not p̂ = 0.168)</td><td>x̄<sub>c</sub> = 504.935, β = 0.2456; t<sub>0</sub> = 2.2361 (0.01 &lt; P &lt; 0.025); z<sub>0</sub> = 2.3355</td></tr>
    <tr><td>7</td><td>Compute pooled &amp; Welch separately; check 5 sums</td><td>2-prop test pools p̂ = 0.24; CI uses unpooled SE; df<sub>reg</sub> = 10</td><td>Pooled p = 0.0445 vs. Welch p = 0.0502 (df=21); b<sub>1</sub> = 2.30, t<sub>0</sub> = 4.8925</td></tr>
    <tr><td>8</td><td>Link four independent sub-problems cleanly</td><td>Keep negative sign on S<sub>xy</sub> = −480 → negative b<sub>1</sub> and r</td><td>(a) 0.5738; (b) 0.0455 &amp; 0.0228; (c) t<sub>0</sub> = 2.0000; (d) b<sub>1</sub> = −0.30, ŷ(225) = 12.5</td></tr>
  </tbody>
</table>

<h3>4. Grading rubric: homework work + in-class walkthrough (total 10 points)</h3>
<p>Per MAS291 syllabus rules (FLM sylID 13136), take-home work accounts for at most 50% of the assignment score and in-class presentation / defence accounts for at least 50%:</p>
<table>
  <thead><tr><th>Component</th><th>Criteria</th><th>Max pts</th></tr></thead>
  <tbody>
    <tr><td>Home work (≤ 50%)</td><td>Complete hand solutions for Exercises 1–8: correct model selection, explicit preconditions, clean step-by-step substitution, 4-decimal rounding</td><td>3.0</td></tr>
    <tr><td>Home work (≤ 50%)</td><td>Reproducible Python scripts verifying every answer + clear notes on any table-vs-Python rounding difference</td><td>2.0</td></tr>
    <tr><td>In-class (≥ 50%)</td><td>Live walkthrough of 1 assigned exercise on the board without notes: explain <em>why</em> the formula fits (e.g., t vs. z, pooled vs. Welch, ±0.5 CC)</td><td>3.0</td></tr>
    <tr><td>In-class (≥ 50%)</td><td>Answer 2 rapid-fire follow-up "what-if" questions from the instructor (change tail direction, double n, or drop an assumption)</td><td>2.0</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>Homework 5.0 pts (50%) + In-class 5.0 pts (50%)</strong></td><td><strong>10.0</strong></td></tr>
  </tbody>
</table>

<h3>🛠 Final Project Milestone (10/10) — Finalize your Computer Project report, run the 7-gate consistency audit, and rehearse your live defence</h3>
<p>This final milestone completes the journey you started in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">Lesson 0.3</a>, built step by step across Milestones 1–9 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-7-lab">Milestone 9 in Lesson 10.7</a>), and structured in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Lesson A.2</a>. Under FLM sylID 13136, the Computer Project is worth <strong>15% of your final course grade</strong> (must be &gt; 0 to pass), covers <strong>CLO7–CLO9 (Montgomery Ch 8–11)</strong> using <strong>secondary data</strong>, is presented in <strong>sessions 57–59</strong>, and splits scoring into <strong>product ≤ 50%</strong> (report, slides, live-formula Excel/Python files) and <strong>presentation + Q&amp;A ≥ 50%</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Freeze clean data &amp; citation</span><span class="lz-d">Keep <code>data_raw.csv</code> untouched, document every cleaned row in <code>data_clean.csv</code>, and verify full secondary-source citation (URL, author, date).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Assemble all 4 inference pillars</span><span class="lz-d">Merge EDA/outliers (Ch 5), 1-sample CI &amp; test (Ch 7–8), 2-sample comparison (Ch 9), and OLS regression/residuals (Ch 10) into one coherent narrative.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run the 7-gate auditor</span><span class="lz-d">Verify automatically that every number in your report, slides, Excel workbook, and Python script satisfies all 7 mathematical consistency identities.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Polish report &amp; 8–10 slides</span><span class="lz-d">One claim + one crisp chart/table per slide (no tiny Excel screenshots!), explicitly state observational limits (correlation ≠ causation) and practical vs. statistical significance.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Dry-run Q&amp;A defence</span><span class="lz-d">Every group member rehearses explaining one test + opening live Excel/Python to trace t<sub>0</sub>, df, P-value, and R² under 2-minute Q&amp;A pressure.</span></div>
</div>

<h3>✅ Required deliverables</h3>
<ol>
  <li><strong>Clean submission folder:</strong> <code>data_raw.csv</code> (original untouched), <code>data_clean.csv</code>, <code>analysis.xlsx</code> (all formulas live — never pasted static values!), <code>capstone_audit.py</code> + <code>tk.py</code> (reproducible Python cross-check), <code>report.pdf</code> (6–10 pages), and <code>slides.pdf</code> (8–10 slides for a 10–12 minute talk).</li>
  <li><strong>Complete 4-pillar statistical analysis (CLO7–CLO9):</strong> (a) EDA + Montgomery 1.5·IQR outlier audit; (b) one-sample 95% t-CI + one-sample t-test against a meaningful benchmark; (c) two-sample comparison (Welch or pooled t-test + two-proportion z-test &amp; unpooled CI, verifying n·p̂ ≥ 5); (d) simple linear regression (OLS line, Excel-equivalent ANOVA/Coefficients, R², r, residual sum check, valid interpolation vs. refused extrapolation).</li>
  <li><strong>Zero-contradiction audit log:</strong> Run the 7-gate consistency script below on your own dataset and paste all seven <code>[PASS]</code> lines into the appendix of your report.</li>
  <li><strong>Honest limitations &amp; ethics paragraph:</strong> Explicitly state why secondary observational data cannot prove causation, list at least two plausible confounding variables, and confirm you did not p-hack (no dropping outliers solely to shrink a P-value).</li>
  <li><strong>Live defence readiness sheet:</strong> A 1-page team mapping showing which member presents which slide and owns which live Excel/Python sheet during sessions 57–59.</li>
</ol>

<h3>⭐ Stretch (optional)</h3>
<ul>
  <li>Cross-check every Excel Data Analysis ToolPak cell against your pure-Python script (noting any 1-df rounding difference on Welch–Satterthwaite: Excel rounds to nearest integer while Montgomery 10.2 uses <code>floor</code>).</li>
  <li>Add a sensitivity appendix showing how your main conclusion behaves with and without any detected 1.5·IQR outlier.</li>
</ul>

<h3>🧭 What the final milestone means for each suggested topic</h3>
<table>
  <thead><tr><th>Topic (from Lesson 0.3)</th><th>Final integrated story (Ch 5 → Ch 7–10)</th><th>Must-have limitation in defence</th></tr></thead>
  <tbody>
    <tr><td>API response times</td><td>EDA/outliers → 95% t-CI vs. SLA → Welch t (peak vs. off-peak) + 2-prop SLA-breach rate → OLS concurrency → p95</td><td>Observational traffic logs cannot isolate DB lock vs. GC pauses without controlled load testing</td></tr>
    <tr><td>Class exam scores</td><td>EDA/IQR → 95% t-CI for mean → 2-sample t across sections + 2-prop pass rate → OLS assignment → final</td><td>Prior GPA / study habits act as confounders; cannot extrapolate beyond 0–10 score bounds</td></tr>
    <tr><td>Room rent / bus fares</td><td>EDA/outliers → 95% t-CI by district → Welch t (near vs. far campus) + 2-prop AC rate → OLS area m² → rent</td><td>Building age and furnishings confound area–price correlation</td></tr>
    <tr><td>Video views</td><td>Right-skewed EDA → 95% t-CI → Welch t (short vs. long) + 2-prop high-CTR share → OLS CTR → views</td><td>Viral outliers create extreme leverage; algorithm push is an unobserved confounder</td></tr>
    <tr><td>Dormitory electricity</td><td>EDA/IQR → 95% t-CI → Welch t (summer vs. spring) + 2-prop overload days → OLS temp °C → kWh</td><td>Room occupancy and exam-week stay-in hours confound temperature effect</td></tr>
    <tr><td>Bus waiting times</td><td>EDA/IQR → 95% t-CI vs. schedule → Welch t (rush vs. normal) + 2-prop late rate → OLS headway → wait</td><td>Rain/traffic congestion produces non-linear delays at peak hours</td></tr>
    <tr><td>Self-chosen topic</td><td>Secondary public source → EDA → 1-sample CI/test → 2-sample comparison → OLS + 7-gate audit</td><td>Cite exact source URL, state sampling bias &amp; confounders honestly</td></tr>
  </tbody>
</table>

<h3>▶️ Complete working example — sample topic “Coffee Roastery” (simulated data, 7-gate auditor)</h3>
<p class="note-ct">Our sample topic sits outside the suggested list so it demonstrates every engineering move without spoiling your own project. The script <code>10-du-an-moc-cuoi.py</code> simulates 122 raw roasting batch logs (injecting 2 invalid records to clean down to N = 120: 60 Morning, 60 Afternoon, fixed <code>random.seed(12710)</code>), runs all four statistical pillars, and executes the automated 7-gate auditor. Output below is copied verbatim from a real run.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, median, stdev, variance, quantiles
from tk import *

# Final Project Milestone (10/10): Coffee Roastery Capstone Report &amp; 7-Gate Consistency Auditor
random.seed(12710)

# Simulate raw dataset of 122 daily roasting batches (2 corrupted rows to clean -&gt; 120 clean rows: 60 Morning, 60 Afternoon)
raw_rows = []
for i in range(1, 121):
    shift = "Morning" if i &lt;= 60 else "Afternoon"
    temp_c = round(random.uniform(22.0, 34.0), 1)
    base_kwh = 38.5 if shift == "Morning" else 41.8
    energy_kwh = round(base_kwh + 1.15 * (temp_c - 22.0) + random.gauss(0.0, 2.5), 2)
    moisture_loss = round(random.gauss(12.30, 0.75), 2)
    defect_p = 0.14 if shift == "Morning" else 0.30
    defect = 1 if random.random() &lt; defect_p else 0
    raw_rows.append({"id": i, "shift": shift, "temp_c": temp_c, "energy_kwh": energy_kwh,
                     "moisture_loss": moisture_loss, "defect": defect})

# Inject 2 invalid raw records (missing energy, impossible negative temp)
raw_rows.append({"id": 121, "shift": "Morning", "temp_c": 26.0, "energy_kwh": None, "moisture_loss": 12.1, "defect": 0})
raw_rows.append({"id": 122, "shift": "Afternoon", "temp_c": -5.0, "energy_kwh": 45.0, "moisture_loss": 12.4, "defect": 0})

# Step 1: Data Cleaning
clean = [r for r in raw_rows if r["energy_kwh"] is not None and 10.0 &lt;= r["temp_c"] &lt;= 45.0]
n_all = len(clean)

# Step 2: EDA &amp; Montgomery Outliers on energy_kwh
energies = [r["energy_kwh"] for r in clean]
moistures = [r["moisture_loss"] for r in clean]
q1, med_e, q3 = quantiles(energies, n=4, method="exclusive")
iqr = q3 - q1
lo_f, hi_f = q1 - 1.5 * iqr, q3 + 1.5 * iqr
outs_e = [e for e in energies if e &lt; lo_f or e &gt; hi_f]

# Step 3: 1-sample t-CI &amp; t-test on moisture_loss vs target mu0 = 12.0%
xb_m, s_m = mean(moistures), stdev(moistures)
se_m = s_m / math.sqrt(n_all)
df_m = n_all - 1
t_crit_m = t_ppf(0.975, df_m)
ci_m = (xb_m - t_crit_m * se_m, xb_m + t_crit_m * se_m)
t0_m = (xb_m - 12.0) / se_m
p_m = 2.0 * (1.0 - t_cdf(abs(t0_m), df_m))

# Step 4: Two-sample Welch t-test (Afternoon vs Morning energy_kwh) &amp; 2-proportion test (defects)
morn_e = [r["energy_kwh"] for r in clean if r["shift"] == "Morning"]
aft_e = [r["energy_kwh"] for r in clean if r["shift"] == "Afternoon"]
n1, n2 = len(aft_e), len(morn_e)
x1, x2 = mean(aft_e), mean(morn_e)
v1, v2 = variance(aft_e) / n1, variance(morn_e) / n2
se_w = math.sqrt(v1 + v2)
t0_w = (x1 - x2) / se_w
df_w_raw = ((v1 + v2) ** 2) / ((v1 ** 2) / (n1 - 1) + (v2 ** 2) / (n2 - 1))
df_w = math.floor(df_w_raw)
p_w = 2.0 * (1.0 - t_cdf(abs(t0_w), df_w))

d_aft = sum(r["defect"] for r in clean if r["shift"] == "Afternoon")
d_morn = sum(r["defect"] for r in clean if r["shift"] == "Morning")
p1_hat, p2_hat = d_aft / n1, d_morn / n2
p_pool = (d_aft + d_morn) / (n1 + n2)
z0_prop = (p1_hat - p2_hat) / math.sqrt(p_pool * (1 - p_pool) * (1.0 / n1 + 1.0 / n2))
p_prop = 2.0 * (1.0 - z_cdf(abs(z0_prop)))
se_prop_ci = math.sqrt(p1_hat * (1 - p1_hat) / n1 + p2_hat * (1 - p2_hat) / n2)
ci_prop = ((p1_hat - p2_hat) - z_ppf(0.975) * se_prop_ci, (p1_hat - p2_hat) + z_ppf(0.975) * se_prop_ci)

# Step 5: OLS Regression (temp_c -&gt; energy_kwh)
xs = [r["temp_c"] for r in clean]
ys = energies
xb_x, yb_y = mean(xs), mean(ys)
Sxx = sum((x - xb_x) ** 2 for x in xs)
Syy = sum((y - yb_y) ** 2 for y in ys)
Sxy = sum((x - xb_x) * (y - yb_y) for x, y in zip(xs, ys))
b1 = Sxy / Sxx
b0 = yb_y - b1 * xb_x
SSR = b1 * Sxy
SSE = Syy - SSR
df_reg = n_all - 2
mse = SSE / df_reg
R2 = SSR / Syy
r_val = Sxy / math.sqrt(Sxx * Syy)
se_b1 = math.sqrt(mse / Sxx)
t0_b1 = b1 / se_b1
t0_rho = r_val * math.sqrt(df_reg) / math.sqrt(1 - r_val ** 2)
F0 = SSR / mse
p_b1 = 2.0 * (1.0 - t_cdf(abs(t0_b1), df_reg))
resids = [y - (b0 + b1 * x) for x, y in zip(xs, ys)]
sum_res = sum(resids)

print("=== CAPSTONE REPORT SUMMARY: COFFEE ROASTERY (SIMULATED) ===")
print(f"1. Cleaning: raw={len(raw_rows)}, removed={len(raw_rows)-n_all}, clean N={n_all}")
print(f"2. EDA Energy (kWh): mean={yb_y:.4f}, median={med_e:.4f}, s={stdev(energies):.4f}, Q1={q1:.4f}, Q3={q3:.4f}, IQR={iqr:.4f}, outliers={outs_e}")
print(f"3. Moisture Loss (%): x_bar={xb_m:.4f}, s={s_m:.4f}, 95% t-CI (df={df_m})=({ci_m[0]:.4f}, {ci_m[1]:.4f}), t0(mu=12)={t0_m:.4f}, p={p_m:.4f}")
print(f"4a. Welch Energy (Aft - Morn): diff={x1-x2:.4f} kWh, t0={t0_w:.4f}, df=floor({df_w_raw:.2f})={df_w}, p={p_w:.4f}")
print(f"4b. Defect Rate (Aft {d_aft}/{n1}={p1_hat:.4f} vs Morn {d_morn}/{n2}={p2_hat:.4f}): pooled z0={z0_prop:.4f}, p={p_prop:.4f}, 95% unpooled CI=({ci_prop[0]:.4f}, {ci_prop[1]:.4f})")
print(f"5. OLS (Temp -&gt; Energy): y_hat = {b0:.4f} + {b1:.4f}*x, R^2={R2:.4f}, r={r_val:.4f}, MSE={mse:.4f}, t0={t0_b1:.4f}, F0={F0:.4f}, p={p_b1:.6f}")

# Step 6: 7-Gate Consistency Auditor
prop_cond = min(n1 * p_pool, n1 * (1 - p_pool), n2 * p_pool, n2 * (1 - p_pool)) &gt;= 5
gates = [
    ("Gate 1: CI midpoint equals x_bar", abs((ci_m[0] + ci_m[1]) / 2 - xb_m) &lt; 1e-9),
    ("Gate 2: 2-sided t-test matches 95% CI excluding 12.0", (p_m &lt; 0.05) == (12.0 &lt; ci_m[0] or 12.0 &gt; ci_m[1])),
    ("Gate 3: Welch df follows Montgomery floor rule", df_w == math.floor(df_w_raw) and df_w &lt;= n1 + n2 - 2),
    ("Gate 4: 2-proportion large-sample condition (n*p_pool &gt;= 5)", prop_cond),
    ("Gate 5: Sum of OLS residuals equals zero &amp; R^2 == r^2", abs(sum_res) &lt; 1e-9 and abs(R2 - r_val ** 2) &lt; 1e-12),
    ("Gate 6: ANOVA F0 equals t0(b1=0)^2", abs(F0 - t0_b1 ** 2) &lt; 1e-9),
    ("Gate 7: t0(b1=0) equals t0(rho=0)", abs(t0_b1 - t0_rho) &lt; 1e-9),
]
print("=== 7-GATE CONSISTENCY AUDITOR ===")
for name, ok in gates:
    print(f"[{'PASS' if ok else 'FAIL'}] {name}")</code></pre>
<div class="out">=== CAPSTONE REPORT SUMMARY: COFFEE ROASTERY (SIMULATED) ===
1. Cleaning: raw=122, removed=2, clean N=120
2. EDA Energy (kWh): mean=47.3620, median=47.2600, s=5.2620, Q1=43.6375, Q3=51.9900, IQR=8.3525, outliers=[]
3. Moisture Loss (%): x_bar=12.4976, s=0.7184, 95% t-CI (df=119)=(12.3677, 12.6274), t0(mu=12)=7.5868, p=0.0000
4a. Welch Energy (Aft - Morn): diff=4.4557 kWh, t0=5.1026, df=floor(117.78)=117, p=0.0000
4b. Defect Rate (Aft 15/60=0.2500 vs Morn 4/60=0.0667): pooled z0=2.7507, p=0.0059, 95% unpooled CI=(0.0569, 0.3098)
5. OLS (Temp -&gt; Energy): y_hat = 12.7912 + 1.2254*x, R^2=0.6487, r=0.8054, MSE=9.8105, t0=14.7599, F0=217.8534, p=0.000000
=== 7-GATE CONSISTENCY AUDITOR ===
[PASS] Gate 1: CI midpoint equals x_bar
[PASS] Gate 2: 2-sided t-test matches 95% CI excluding 12.0
[PASS] Gate 3: Welch df follows Montgomery floor rule
[PASS] Gate 4: 2-proportion large-sample condition (n*p_pool &gt;= 5)
[PASS] Gate 5: Sum of OLS residuals equals zero &amp; R^2 == r^2
[PASS] Gate 6: ANOVA F0 equals t0(b1=0)^2
[PASS] Gate 7: t0(b1=0) equals t0(rho=0)</div>

<h4>Computer Project defence readiness rubric (total 10 points, matching FLM sylID 13136)</h4>
<table>
  <thead><tr><th>Weight</th><th>Area</th><th>What earns full marks</th><th>Pts</th></tr></thead>
  <tbody>
    <tr><td>Product ≤ 50%</td><td>Data, cleaning &amp; live workbook</td><td>Valid cited secondary data, transparent cleaning log, live Excel formulas + Python cross-check passing all 7 gates</td><td>2.5</td></tr>
    <tr><td>Product ≤ 50%</td><td>Report &amp; slide quality</td><td>Clear H<sub>0</sub>/H<sub>1</sub>, readable charts, honest limitations (no causal claim from observational data), zero contradictions</td><td>2.5</td></tr>
    <tr><td>Defence ≥ 50%</td><td>Presentation clarity</td><td>10–12 min well-paced story, every member presents cleanly without reading slides word-for-word</td><td>2.5</td></tr>
    <tr><td>Defence ≥ 50%</td><td>Live Q&amp;A &amp; software trace</td><td>Correctly interprets P-value, CI, df, and assumptions; opens live Excel/Python on request to trace any figure</td><td>2.5</td></tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>🎯 Done when (Final Project Milestone):</strong></p><ul><li>All 7 consistency gates print <code>[PASS]</code> on your own clean dataset with zero discrepancy between your report, slides, Excel workbook, and Python script</li><li>Every team member has rehearsed answering at least 2 tough defence questions (P-value meaning, t vs. z, Welch vs. pooled, observational limits) while pointing to live cells/code</li></ul></div>

<h3>📤 Submit</h3>
<ul>
  <li>Git repository link (or zipped project folder) containing <code>data_raw.csv</code>, <code>data_clean.csv</code>, <code>analysis.xlsx</code>, <code>capstone_audit.py</code>, <code>report.pdf</code>, and <code>slides.pdf</code></li>
  <li>Paste your 7-gate <code>[PASS]</code> terminal output and team defence role table into the submission box, then mark the final milestone complete.</li>
</ul>

<h3>✅ Reference solutions (attempt first, then read)</h3>

<h3>Solution to Exercise 1</h3>
<p><strong>Part A (Concepts — Montgomery 1.2):</strong><br>
(1) Visitors are <em>actively and randomly assigned</em> to a treatment (new index vs. old index), so this is a <strong>designed experiment</strong> (not an observational study, where subjects self-select, and not a retrospective study using historical logs).<br>
(2) The value 184 ms is computed from a <em>sample</em> of 4,000 visitors out of 120,000, so it is a <strong>statistic</strong> (the true unknown mean across all 120,000 visitors would be a <em>parameter</em>).</p>
<p><strong>Part B (Event rules — Montgomery 2.3–2.6):</strong><br>
(1) Addition rule: P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = 0.42 + 0.35 − 0.14 = <strong>0.6300</strong>.<br>
(2) De Morgan + complement: P(A' ∩ B') = 1 − P(A ∪ B) = 1 − 0.63 = <strong>0.3700</strong>.<br>
(3) Conditional probability: P(A | B) = P(A ∩ B) / P(B) = 0.14 / 0.35 = <strong>0.4000</strong>.<br>
(4) Independence check: P(A) · P(B) = 0.42 × 0.35 = 0.1470 ≠ 0.1400 = P(A ∩ B) (equivalently P(A | B) = 0.40 ≠ 0.42 = P(A)) ⇒ A and B are <strong>dependent (not independent)</strong>.</p>
<p><strong>Part C (Total probability &amp; Bayes — Montgomery 2.5, 2.7):</strong><br>
Joint error probabilities:<br>
P(S1 ∩ Error) = 0.50 × 0.012 = 0.0060<br>
P(S2 ∩ Error) = 0.30 × 0.025 = 0.0075<br>
P(S3 ∩ Error) = 0.20 × 0.040 = 0.0080<br>
(1) Total probability: P(Error) = 0.0060 + 0.0075 + 0.0080 = <strong>0.0215</strong> (2.15%).<br>
(2) Bayes' theorem: P(S3 | Error) = 0.0080 / 0.0215 = <strong>0.3721</strong> (note the classic trap of ignoring traffic shares: 0.040 / (0.012 + 0.025 + 0.040) = 0.5195 — wildly wrong because S3 carries only 20% of requests!).<br>
(3) P(OK) = 1 − 0.0215 = 0.9785; P(S1 ∩ OK) = 0.50 × (1 − 0.012) = 0.4940 ⇒ P(S1 | OK) = 0.4940 / 0.9785 = <strong>0.5049</strong>.</p>
<pre><code class="language-python"># Exercise 1: Ch 1-2 — Events, Addition/De Morgan, Independence, Total Probability &amp; Bayes

# Part B: Two alert monitors A and B
pA = 0.42
pB = 0.35
pAB = 0.14

pA_or_B = pA + pB - pAB
p_neither = 1.0 - pA_or_B
pA_given_B = pAB / pB
pA_times_pB = pA * pB

print("=== Part B: Addition, De Morgan &amp; Independence ===")
print(f"P(A U B) = {pA_or_B:.4f}")
print(f"P(A' n B') = {p_neither:.4f}")
print(f"P(A | B) = {pA_given_B:.4f}")
print(f"P(A) * P(B) = {pA_times_pB:.4f} vs P(A n B) = {pAB:.4f} -&gt; Independent? {abs(pA_times_pB - pAB) &lt; 1e-12}")

# Part C: 3 microservices S1, S2, S3 (assumed traffic &amp; error rates)
priors = {"S1": 0.50, "S2": 0.30, "S3": 0.20}
err_rate = {"S1": 0.012, "S2": 0.025, "S3": 0.040}

p_err = sum(priors[s] * err_rate[s] for s in priors)
p_s3_given_err = (priors["S3"] * err_rate["S3"]) / p_err
p_ok = 1.0 - p_err
p_s1_given_ok = (priors["S1"] * (1.0 - err_rate["S1"])) / p_ok

# Trap: forgetting prior weights (naive average)
trap_no_prior = err_rate["S3"] / sum(err_rate.values())

print("=== Part C: Total Probability &amp; Bayes ===")
for s in priors:
    print(f"P({s} n Error) = {priors[s] * err_rate[s]:.6f}")
print(f"P(Error) = {p_err:.6f} (4 dec: {p_err:.4f})")
print(f"P(S3 | Error) = {p_s3_given_err:.4f}")
print(f"P(OK) = {p_ok:.6f}")
print(f"P(S1 | OK) = {p_s1_given_ok:.4f}")
print(f"Trap (ignoring priors for S3|Error) = {trap_no_prior:.4f}")</code></pre>
<div class="out">=== Part B: Addition, De Morgan &amp; Independence ===
P(A U B) = 0.6300
P(A' n B') = 0.3700
P(A | B) = 0.4000
P(A) * P(B) = 0.1470 vs P(A n B) = 0.1400 -&gt; Independent? False
=== Part C: Total Probability &amp; Bayes ===
P(S1 n Error) = 0.006000
P(S2 n Error) = 0.007500
P(S3 n Error) = 0.008000
P(Error) = 0.021500 (4 dec: 0.0215)
P(S3 | Error) = 0.3721
P(OK) = 0.978500
P(S1 | OK) = 0.5049
Trap (ignoring priors for S3|Error) = 0.5195</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Part A (PMF &amp; linear transform — Montgomery 3.3–3.4):</strong><br>
(1) Normalization Σ f(x) = c(1 + 2 + 3 + 4) = 10c = 1 ⇒ c = <strong>0.1000</strong>. So f(0) = 0.1, f(1) = 0.2, f(2) = 0.3, f(3) = 0.4.<br>
(2) Strict upper bound &lt; 3 excludes x = 3: P(1 ≤ X &lt; 3) = f(1) + f(2) = 0.2 + 0.3 = <strong>0.5000</strong>.<br>
(3) E(X) = 0(0.1) + 1(0.2) + 2(0.3) + 3(0.4) = <strong>2.0000</strong>; E(X<sup>2</sup>) = 0(0.1) + 1(0.2) + 4(0.3) + 9(0.4) = 5.0000; V(X) = 5.0 − 2.0<sup>2</sup> = <strong>1.0000</strong>.<br>
(4) E(4X − 3) = 4(2.0) − 3 = <strong>5.0000</strong>; V(4X − 3) = 4<sup>2</sup> · V(X) = 16(1.0) = <strong>16.0000</strong> (classic trap: computing 4 · V(X) − 3 = 1.0000).</p>
<p><strong>Part B (Hypergeometric vs. Binomial — Montgomery 3.8):</strong><br>
(1) Without replacement with N = 25, K = 6, n = 5 ⇒ Hypergeometric:<br>
P(X = 2) = C(6, 2) · C(19, 3) / C(25, 5) = (15 × 969) / 53130 = 14535 / 53130 = <strong>0.2736</strong>.<br>
With p = K/N = 6/25 = 0.24: E(X) = np = 5(0.24) = <strong>1.2000</strong>; V(X) = np(1 − p)(N − n)/(N − 1) = 5(0.24)(0.76)(20/24) = 0.9120 × 0.8333 = <strong>0.7600</strong>.<br>
(2) Binomial B(5, 0.24) gives P(X = 2) = C(5, 2)(0.24)<sup>2</sup>(0.76)<sup>3</sup> = <strong>0.2529</strong> and V<sub>binom</sub> = <strong>0.9120</strong>. Because the sampling fraction n/N = 5/25 = 0.20 is NOT small (exceeds the 0.05/0.10 rule of thumb), drawing without replacement meaningfully changes the remaining defect ratio and shrinks the variance by the finite-population correction factor 20/24 = 0.8333.</p>
<p><strong>Part C (Poisson unit scaling — Montgomery 3.9):</strong><br>
(1) Scale rate from 60 minutes to 10 minutes: λ = 18 × (10 / 60) = <strong>3.0000</strong> timeouts per 10-minute window.<br>
(2) Strict inequality X &lt; 2 means X ∈ {0, 1}: P(X &lt; 2) = e<sup>−3</sup>(3<sup>0</sup>/0! + 3<sup>1</sup>/1!) = 4e<sup>−3</sup> = <strong>0.1991</strong> (trap: including X = 2 gives 0.4232).<br>
(3) Complement: P(X ≥ 2) = 1 − P(X ≤ 1) = 1 − 0.1991 = <strong>0.8009</strong>.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 2: Ch 3 — PMF/CDF, E(aX+b)/V(aX+b), Hypergeometric vs Binomial, Poisson unit scaling

# Part A: f(x) = c*(x + 1) for x in {0, 1, 2, 3}
xs = [0, 1, 2, 3]
c = 1.0 / sum(x + 1 for x in xs)
pmf = {x: c * (x + 1) for x in xs}
p_1_to_3_excl = pmf[1] + pmf[2]
ex = sum(x * pmf[x] for x in xs)
ex2 = sum((x ** 2) * pmf[x] for x in xs)
vx = ex2 - ex ** 2
e_lin = 4 * ex - 3
v_lin = (4 ** 2) * vx
trap_v_lin = 4 * vx - 3

print("=== Part A: PMF &amp; Linear Transformation ===")
print(f"c = {c:.4f}")
print(f"P(1 &lt;= X &lt; 3) = f(1) + f(2) = {p_1_to_3_excl:.4f}")
print(f"E(X) = {ex:.4f}, E(X^2) = {ex2:.4f}, V(X) = {vx:.4f}")
print(f"E(4X - 3) = {e_lin:.4f}")
print(f"V(4X - 3) = {v_lin:.4f} (Trap 4*V(X)-3 = {trap_v_lin:.4f})")

# Part B: Hypergeometric N=25, K=6, n=5
N, K, n = 25, 6, 5
p_hyper_2 = hypergeom_pmf(2, N, K, n)
p_hat = K / N
mu_h = n * p_hat
var_h = n * p_hat * (1 - p_hat) * (N - n) / (N - 1)
p_binom_2 = binom_pmf(2, n, p_hat)
var_b = n * p_hat * (1 - p_hat)

print("=== Part B: Hypergeometric vs Binomial ===")
print(f"Hypergeometric P(X = 2) = {p_hyper_2:.4f}")
print(f"Hypergeometric E(X) = {mu_h:.4f}, V(X) = {var_h:.4f}")
print(f"Binomial approx P(X = 2) = {p_binom_2:.4f}, V_binom = {var_b:.4f}")
print(f"Sampling fraction n/N = {n/N:.2f} (not small -&gt; FPC = {(N-n)/(N-1):.4f})")

# Part C: Poisson unit scaling: 18 timeouts/hour -&gt; 10-minute window
lam_hour = 18.0
lam_10m = lam_hour * (10.0 / 60.0)
p_lt_2 = poisson_cdf(1, lam_10m)
p_le_2_trap = poisson_cdf(2, lam_10m)
p_ge_2 = 1.0 - p_lt_2

print("=== Part C: Poisson Unit Scaling ===")
print(f"lambda (10 min) = {lam_10m:.4f}")
print(f"P(X &lt; 2) = P(X &lt;= 1) = {p_lt_2:.4f}")
print(f"Trap P(X &lt;= 2) = {p_le_2_trap:.4f}")
print(f"P(X &gt;= 2) = 1 - P(X &lt;= 1) = {p_ge_2:.4f}")</code></pre>
<div class="out">=== Part A: PMF &amp; Linear Transformation ===
c = 0.1000
P(1 &lt;= X &lt; 3) = f(1) + f(2) = 0.5000
E(X) = 2.0000, E(X^2) = 5.0000, V(X) = 1.0000
E(4X - 3) = 5.0000
V(4X - 3) = 16.0000 (Trap 4*V(X)-3 = 1.0000)
=== Part B: Hypergeometric vs Binomial ===
Hypergeometric P(X = 2) = 0.2736
Hypergeometric E(X) = 1.2000, V(X) = 0.7600
Binomial approx P(X = 2) = 0.2529, V_binom = 0.9120
Sampling fraction n/N = 0.20 (not small -&gt; FPC = 0.8333)
=== Part C: Poisson Unit Scaling ===
lambda (10 min) = 3.0000
P(X &lt; 2) = P(X &lt;= 1) = 0.1991
Trap P(X &lt;= 2) = 0.4232
P(X &gt;= 2) = 1 - P(X &lt;= 1) = 0.8009</div>

<h3>Solution to Exercise 3</h3>
<p><strong>Part A (Continuous PDF/CDF — Montgomery 4.1–4.3):</strong><br>
(1) ∫<sub>0</sub><sup>4</sup> c·x dx = c · [x<sup>2</sup>/2]<sub>0</sub><sup>4</sup> = 8c = 1 ⇒ c = 1/8 = <strong>0.1250</strong>.<br>
(2) For 0 ≤ x ≤ 4, F(x) = ∫<sub>0</sub><sup>x</sup> (t/8) dt = x<sup>2</sup>/16. Thus P(1 &lt; X ≤ 3) = F(3) − F(1) = 9/16 − 1/16 = 8/16 = <strong>0.5000</strong>.<br>
(3) E(X) = ∫<sub>0</sub><sup>4</sup> (x<sup>2</sup>/8) dx = [x<sup>3</sup>/24]<sub>0</sub><sup>4</sup> = 64/24 = 8/3 ≈ <strong>2.6667</strong>; E(X<sup>2</sup>) = ∫<sub>0</sub><sup>4</sup> (x<sup>3</sup>/8) dx = [x<sup>4</sup>/32]<sub>0</sub><sup>4</sup> = 256/32 = 8.0000; V(X) = 8 − (8/3)<sup>2</sup> = 8/9 ≈ <strong>0.8889</strong>.<br>
(4) Median m satisfies m<sup>2</sup>/16 = 0.5 ⇒ m = √8 ≈ <strong>2.8284</strong>.</p>
<p><strong>Part B (Normal forward &amp; inverse — Montgomery 4.6):</strong><br>
(1) Standardize: z<sub>1</sub> = (600 − 640)/40 = −1.00; z<sub>2</sub> = (700 − 640)/40 = +1.50. P(600 &lt; X &lt; 700) = Φ(1.50) − Φ(−1.00) = 0.9332 − 0.1587 = <strong>0.7745</strong>.<br>
(2) 90th percentile: x<sub>0.90</sub> = 640 + 1.2816(40) = <strong>691.2621 min</strong> (using 2-decimal table z = 1.28 gives 691.20 min — minor table rounding shift). 15th percentile: x<sub>0.15</sub> = 640 + (−1.0364)(40) = <strong>598.5427 min</strong> (2-decimal table z = −1.04 gives 598.40 min).</p>
<p><strong>Part C (Normal approximation to Binomial with ±0.5 CC — Montgomery 4.6):</strong><br>
Check conditions: np = 200(0.20) = 40 &gt; 5 and n(1 − p) = 160 &gt; 5 ✓. Mean μ = 40.0, standard deviation σ = √(200 × 0.20 × 0.80) = √32 ≈ 5.6569.<br>
Rewrite discrete event 35 &lt; X ≤ 48 as 36 ≤ X ≤ 48, then widen by 0.5 on each end to [35.5, 48.5]:<br>
z<sub>lo</sub> = (35.5 − 40) / 5.6569 = −0.7955; z<sub>hi</sub> = (48.5 − 40) / 5.6569 = +1.5026.<br>
Exact-z approximation: Φ(1.5026) − Φ(−0.7955) = <strong>0.7204</strong> (using 2-decimal Montgomery table z = −0.80 and 1.50 gives <strong>0.7213</strong> — slight table rounding difference; both sit very close to exact Binomial <strong>0.7159</strong>, whereas omitting ±0.5 jumps to the trap <strong>0.7330</strong>!).</p>
<p><strong>Part D (Exponential — Montgomery 4.8):</strong><br>
(1) Rate λ = 1 / μ = 1 / 12 ≈ <strong>0.083333 per min</strong> (never plug μ = 12 as λ!).<br>
(2) P(T &gt; 15) = e<sup>−15/12</sup> = e<sup>−1.25</sup> = <strong>0.2865</strong>.<br>
(3) By the memoryless property of the Exponential distribution, P(T &gt; 25 | T &gt; 10) = P(T &gt; 10 + 15 | T &gt; 10) = P(T &gt; 15) = <strong>0.2865</strong>.</p>
<pre><code class="language-python">import math
from tk import *


def simpson(f, a, b, n=1000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 == 1 else 2) * f(a + i * h)
    return s * h / 3.0


# Part A: f(x) = c*x on [0, 4]
c = 1.0 / 8.0
f_pdf = lambda x: c * x
area_total = simpson(f_pdf, 0.0, 4.0)
p_1_to_3 = simpson(f_pdf, 1.0, 3.0)
ex = simpson(lambda x: x * f_pdf(x), 0.0, 4.0)
ex2 = simpson(lambda x: (x ** 2) * f_pdf(x), 0.0, 4.0)
vx = ex2 - ex ** 2
med_exact = math.sqrt(8.0)

print("=== Part A: Continuous PDF f(x) = x/8 on [0, 4] ===")
print(f"c = {c:.4f}, integral check = {area_total:.6f}")
print(f"P(1 &lt; X &lt;= 3) = {p_1_to_3:.4f}")
print(f"E(X) = {ex:.4f}, E(X^2) = {ex2:.4f}, V(X) = {vx:.4f}")
print(f"Median m = sqrt(8) = {med_exact:.4f}")

# Part B: Normal X ~ N(640, 40^2)
mu, sigma = 640.0, 40.0
z1 = (600.0 - mu) / sigma
z2 = (700.0 - mu) / sigma
p_600_700 = z_cdf(z2) - z_cdf(z1)
z_90 = z_ppf(0.90)
x_90 = mu + z_90 * sigma
z_15 = z_ppf(0.15)
x_15 = mu + z_15 * sigma

print("=== Part B: Normal Forward &amp; Inverse ===")
print(f"z1 = {z1:.4f}, z2 = {z2:.4f}, P(600 &lt; X &lt; 700) = {p_600_700:.4f}")
print(f"90th percentile: z = {z_90:.4f}, x = {x_90:.4f} (table z=1.28 -&gt; {mu + 1.28*sigma:.2f})")
print(f"15th percentile: z = {z_15:.4f}, x = {x_15:.4f} (table z=-1.04 -&gt; {mu - 1.04*sigma:.2f})")

# Part C: Normal approximation to Binomial B(200, 0.20) for P(35 &lt; X &lt;= 48)
n_b, p_b = 200, 0.20
mu_b = n_b * p_b
sd_b = math.sqrt(n_b * p_b * (1 - p_b))
exact_b = binom_cdf(48, n_b, p_b) - binom_cdf(35, n_b, p_b)

# With continuity correction: 35 &lt; X &lt;= 48 &lt;=&gt; 36 &lt;= X &lt;= 48 -&gt; [35.5, 48.5]
z_lo_cc = (35.5 - mu_b) / sd_b
z_hi_cc = (48.5 - mu_b) / sd_b
approx_cc_exact = z_cdf(z_hi_cc) - z_cdf(z_lo_cc)
approx_cc_tab2 = z_cdf(round(z_hi_cc, 2)) - z_cdf(round(z_lo_cc, 2))

# Trap: without continuity correction [35, 48]
approx_no_cc = z_cdf((48.0 - mu_b) / sd_b) - z_cdf((35.0 - mu_b) / sd_b)

print("=== Part C: Normal Approx to Binomial B(200, 0.20) ===")
print(f"mu = {mu_b:.4f}, sigma = {sd_b:.4f}")
print(f"Exact Binomial P(35 &lt; X &lt;= 48) = {exact_b:.4f}")
print(f"CC bounds [35.5, 48.5]: z_lo = {z_lo_cc:.4f}, z_hi = {z_hi_cc:.4f}")
print(f"Normal approx (CC, exact z) = {approx_cc_exact:.4f}")
print(f"Normal approx (CC, 2-dec table z={round(z_lo_cc,2):.2f}, {round(z_hi_cc,2):.2f}) = {approx_cc_tab2:.4f}")
print(f"Trap (no CC, [35, 48]) = {approx_no_cc:.4f}")

# Part D: Exponential with mean = 12 min (lambda = 1/12)
mu_exp = 12.0
lam_exp = 1.0 / mu_exp
p_gt_15 = math.exp(-lam_exp * 15.0)
p_cond = math.exp(-lam_exp * 25.0) / math.exp(-lam_exp * 10.0)
print("=== Part D: Exponential (mean = 12 min) ===")
print(f"lambda = {lam_exp:.6f}")
print(f"P(T &gt; 15) = {p_gt_15:.4f}")
print(f"P(T &gt; 25 | T &gt; 10) = {p_cond:.4f} (equals P(T &gt; 15) by memorylessness)")</code></pre>
<div class="out">=== Part A: Continuous PDF f(x) = x/8 on [0, 4] ===
c = 0.1250, integral check = 1.000000
P(1 &lt; X &lt;= 3) = 0.5000
E(X) = 2.6667, E(X^2) = 8.0000, V(X) = 0.8889
Median m = sqrt(8) = 2.8284
=== Part B: Normal Forward &amp; Inverse ===
z1 = -1.0000, z2 = 1.5000, P(600 &lt; X &lt; 700) = 0.7745
90th percentile: z = 1.2816, x = 691.2621 (table z=1.28 -&gt; 691.20)
15th percentile: z = -1.0364, x = 598.5427 (table z=-1.04 -&gt; 598.40)
=== Part C: Normal Approx to Binomial B(200, 0.20) ===
mu = 40.0000, sigma = 5.6569
Exact Binomial P(35 &lt; X &lt;= 48) = 0.7159
CC bounds [35.5, 48.5]: z_lo = -0.7955, z_hi = 1.5026
Normal approx (CC, exact z) = 0.7204
Normal approx (CC, 2-dec table z=-0.80, 1.50) = 0.7213
Trap (no CC, [35, 48]) = 0.7330
=== Part D: Exponential (mean = 12 min) ===
lambda = 0.083333
P(T &gt; 15) = 0.2865
P(T &gt; 25 | T &gt; 10) = 0.2865 (equals P(T &gt; 15) by memorylessness)</div>

<h3>Solution to Exercise 4</h3>
<p><strong>Part A (Descriptive stats &amp; outliers — Montgomery 6.1, 6.4):</strong><br>
(1) Sum = 527, n = 9 ⇒ x̄ = 527 / 9 = <strong>58.5556 s</strong>. Dividing Σ(x<sub>i</sub> − x̄)<sup>2</sup> by n − 1 = 8 gives s<sup>2</sup> = <strong>240.0278</strong> and s = <strong>15.4928 s</strong> (dividing by n = 9 gives the downward-biased trap 213.3580).<br>
(2) Under Montgomery's (n + 1)/4 convention (matching Python <code>quantiles(..., method="exclusive")</code>): Q<sub>1</sub> position = 10/4 = 2.5 → (48 + 51)/2 = <strong>49.5000</strong>; Median position = 5 → <strong>55.0000</strong>; Q<sub>3</sub> position = 30/4 = 7.5 → (60 + 64)/2 = <strong>62.0000</strong>; IQR = 62.0 − 49.5 = <strong>12.5000</strong>.<br>
(3) Fences: [49.5 − 18.75, 62.0 + 18.75] = <strong>[30.7500, 80.7500]</strong>; extreme upper fence = 62.0 + 37.5 = 99.5000. Thus <strong>96 is a mild outlier</strong> (above 80.75, below 99.50). Removing 96 drops the mean sharply from 58.5556 to <strong>53.8750</strong> (−4.68 s), while the median barely moves from 55.0 to <strong>54.0000</strong> (−1.0 s) — demonstrating why the median resists outliers.</p>
<p><strong>Part B (CLT for X̄ and X̄<sub>1</sub> − X̄<sub>2</sub> — Montgomery 7.2):</strong><br>
(1) SE(X̄) = 24 / √36 = <strong>4.0000 ms</strong>. Standardize: z = (187 − 180) / 4 = 1.7500 ⇒ P(X̄ &gt; 187) = 1 − Φ(1.75) = <strong>0.0401</strong> (trap using σ = 24 gives 0.3853 — off by nearly 10×!). Top 5% cutoff: c = 180 + 1.6449(4) = <strong>186.5794 ms</strong> (using table z<sub>0.05</sub> = 1.645 gives <strong>186.5800 ms</strong>).<br>
(2) Difference of two independent sample means: μ<sub>diff</sub> = 52.0 − 50.0 = <strong>2.0000 mm</strong>; SE<sub>diff</sub> = √(4<sup>2</sup>/16 + 3<sup>2</sup>/9) = √(1 + 1) = √2 ≈ <strong>1.4142 mm</strong>. Standardize: z = (4.5 − 2.0) / √2 = 1.7678 ⇒ P(X̄<sub>1</sub> − X̄<sub>2</sub> &gt; 4.5) = <strong>0.0385</strong> (2-decimal table z = 1.77 gives <strong>0.0384</strong> — difference of 0.0001 due to table rounding).</p>
<pre><code class="language-python">import math
from statistics import mean, median, variance, pvariance, stdev, quantiles
from tk import *

# Exercise 4: Ch 5-6 — Descriptive stats, Montgomery quartiles/outliers, CLT Xbar &amp; Xbar1 - Xbar2

data = [42, 48, 51, 53, 55, 58, 60, 64, 96]
n = len(data)
xb = mean(data)
s2 = variance(data)
s = stdev(data)
pvar_trap = pvariance(data)
q1, med, q3 = quantiles(data, n=4, method="exclusive")
iqr = q3 - q1
lo_fence = q1 - 1.5 * iqr
hi_fence = q3 + 1.5 * iqr
ext_hi = q3 + 3.0 * iqr
clean = [x for x in data if x &lt;= hi_fence]

print("=== Part A: Descriptive Stats &amp; Outliers (n = 9) ===")
print(f"Sum = {sum(data)}, Mean x_bar = {xb:.4f}, Median = {med:.4f}")
print(f"Sample variance s^2 (n-1) = {s2:.4f}, s = {s:.4f}")
print(f"Trap pop variance (div n) = {pvar_trap:.4f}")
print(f"Q1 = {q1:.4f}, Q3 = {q3:.4f}, IQR = {iqr:.4f}")
print(f"Fences [Q1-1.5*IQR, Q3+1.5*IQR] = [{lo_fence:.4f}, {hi_fence:.4f}]")
print(f"Extreme upper fence Q3+3*IQR = {ext_hi:.4f}")
print(f"Outliers = {[x for x in data if x &lt; lo_fence or x &gt; hi_fence]}")
print(f"After removing 96: Mean = {mean(clean):.4f}, Median = {median(clean):.4f}")

# Part B(i): CLT for X_bar: mu=180, sigma=24, n=36
mu1, sig1, n1 = 180.0, 24.0, 36
se1 = sig1 / math.sqrt(n1)
z_xbar = (187.0 - mu1) / se1
p_gt_187 = 1.0 - z_cdf(z_xbar)
p_trap_sigma = 1.0 - z_cdf((187.0 - mu1) / sig1)
c_top5 = mu1 + z_ppf(0.95) * se1
c_top5_tab = mu1 + 1.645 * se1

print("=== Part B(i): CLT for X_bar ===")
print(f"SE(X_bar) = {se1:.4f}, z = {z_xbar:.4f}")
print(f"P(X_bar &gt; 187) = {p_gt_187:.4f}")
print(f"Trap (using sigma instead of SE): P = {p_trap_sigma:.4f}")
print(f"Top 5% cutoff c = {c_top5:.4f} (using z_0.05=1.645 -&gt; {c_top5_tab:.4f})")

# Part B(ii): Sampling distribution of X_bar1 - X_bar2
mu_a, sig_a, na = 52.0, 4.0, 16
mu_b, sig_b, nb = 50.0, 3.0, 9
mu_diff = mu_a - mu_b
se_diff = math.sqrt((sig_a ** 2) / na + (sig_b ** 2) / nb)
z_diff = (4.5 - mu_diff) / se_diff
p_diff_gt = 1.0 - z_cdf(z_diff)
p_diff_tab2 = 1.0 - z_cdf(round(z_diff, 2))

print("=== Part B(ii): Sampling Distribution of X_bar1 - X_bar2 ===")
print(f"mu_diff = {mu_diff:.4f}, SE_diff = {se_diff:.4f}, z = {z_diff:.4f}")
print(f"P(X_bar1 - X_bar2 &gt; 4.5) exact z = {p_diff_gt:.4f}")
print(f"With 2-dec table z = {round(z_diff, 2):.2f}: P = {p_diff_tab2:.4f}")</code></pre>
<div class="out">=== Part A: Descriptive Stats &amp; Outliers (n = 9) ===
Sum = 527, Mean x_bar = 58.5556, Median = 55.0000
Sample variance s^2 (n-1) = 240.0278, s = 15.4928
Trap pop variance (div n) = 213.3580
Q1 = 49.5000, Q3 = 62.0000, IQR = 12.5000
Fences [Q1-1.5*IQR, Q3+1.5*IQR] = [30.7500, 80.7500]
Extreme upper fence Q3+3*IQR = 99.5000
Outliers = [96]
After removing 96: Mean = 53.8750, Median = 54.0000
=== Part B(i): CLT for X_bar ===
SE(X_bar) = 4.0000, z = 1.7500
P(X_bar &gt; 187) = 0.0401
Trap (using sigma instead of SE): P = 0.3853
Top 5% cutoff c = 186.5794 (using z_0.05=1.645 -&gt; 186.5800)
=== Part B(ii): Sampling Distribution of X_bar1 - X_bar2 ===
mu_diff = 2.0000, SE_diff = 1.4142, z = 1.7678
P(X_bar1 - X_bar2 &gt; 4.5) exact z = 0.0385
With 2-dec table z = 1.77: P = 0.0384</div>

<h3>Solution to Exercise 5</h3>
<p><strong>Part A (Known σ — Montgomery 8.1):</strong><br>
SE = 6.0 / √25 = 1.2000.<br>
(1) 95% CI: 82.4 ± 1.9600(1.2) = <strong>(80.0480, 84.7520) MPa</strong>; midpoint = (80.0480 + 84.7520)/2 = 82.4000 = x̄ ✓; width = <strong>4.7039</strong>.<br>
(2) 99% CI: 82.4 ± 2.5758(1.2) = <strong>(79.3090, 85.4910) MPa</strong>; width = <strong>6.1820</strong> (higher confidence always costs a wider interval).</p>
<p><strong>Part B (Unknown σ, t-distribution — Montgomery 8.2):</strong><br>
SE = 6.4 / √16 = 1.6000; df = 16 − 1 = 15.<br>
(1) 95% two-sided t-CI: 48.5 ± 2.1314(1.6) = <strong>(45.0897, 51.9103)</strong> (using 3-decimal table t<sub>0.025,15</sub> = 2.131 gives <strong>(45.0904, 51.9096)</strong> — difference of 0.0007 from table rounding). Using z = 1.96 gives the deceptively narrow trap (45.3640, 51.6360).<br>
(2) 95% one-sided upper confidence bound puts all α = 0.05 in one tail (t<sub>0.05,15</sub> = 1.7531): μ ≤ 48.5 + 1.7531(1.6) = <strong>51.3049</strong> (table 1.753 gives 51.3048).</p>
<p><strong>Part C (Proportion CI &amp; sample size — Montgomery 8.4):</strong><br>
(1) p̂ = 148/400 = 0.3700; SE = √(0.37 × 0.63 / 400) = 0.0241. For 98% CI, α/2 = 0.01 ⇒ z<sub>0.01</sub> = 2.3263: 0.37 ± 2.3263(0.02414) = <strong>(0.3138, 0.4262)</strong> (matches 3-decimal table z = 2.326 identically to 4 decimals!).<br>
(2) 95% CI with E = 0.03 (z<sub>0.025</sub> = 1.96):<br>
(i) Worst case p = 0.5: n = (1.96 / 0.03)<sup>2</sup> × 0.25 = 1067.11 ⇒ round UP to <strong>1068 students</strong>.<br>
(ii) Pilot p̂ = 0.37: n = (1.96 / 0.03)<sup>2</sup> × 0.37 × 0.63 = 994.97 ⇒ round UP to <strong>995 students</strong>.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 5: Ch 7 — Confidence Intervals (z, t, proportion) &amp; Sample Size

# Part A: Known sigma: n=25, x_bar=82.4, sigma=6.0
n_a, xb_a, sig_a = 25, 82.4, 6.0
se_a = sig_a / math.sqrt(n_a)
z95 = z_ppf(0.975)
z99 = z_ppf(0.995)
me95 = z95 * se_a
me99 = z99 * se_a
ci95 = (xb_a - me95, xb_a + me95)
ci99 = (xb_a - me99, xb_a + me99)
ci95_tab = (xb_a - 1.96 * se_a, xb_a + 1.96 * se_a)

print("=== Part A: CI for Mean (sigma known) ===")
print(f"SE = {se_a:.4f}")
print(f"95% CI (exact z={z95:.4f}): ({ci95[0]:.4f}, {ci95[1]:.4f}), width = {2*me95:.4f}")
print(f"95% CI (table z=1.960):   ({ci95_tab[0]:.4f}, {ci95_tab[1]:.4f}), midpoint = {(ci95_tab[0]+ci95_tab[1])/2:.4f}")
print(f"99% CI (exact z={z99:.4f}): ({ci99[0]:.4f}, {ci99[1]:.4f}), width = {2*me99:.4f}")

# Part B: Unknown sigma: n=16, x_bar=48.5, s=6.4
n_b, xb_b, s_b = 16, 48.5, 6.4
df_b = n_b - 1
se_b = s_b / math.sqrt(n_b)
t_025_15 = t_ppf(0.975, df_b)
t_05_15 = t_ppf(0.95, df_b)
me_t = t_025_15 * se_b
ci_t = (xb_b - me_t, xb_b + me_t)
ci_t_tab = (xb_b - 2.131 * se_b, xb_b + 2.131 * se_b)
ub_95 = xb_b + t_05_15 * se_b
ub_95_tab = xb_b + 1.753 * se_b
trap_z_ci = (xb_b - 1.96 * se_b, xb_b + 1.96 * se_b)

print("=== Part B: CI for Mean (sigma unknown, t) ===")
print(f"df = {df_b}, SE = {se_b:.4f}")
print(f"95% two-sided t-CI (t={t_025_15:.4f}): ({ci_t[0]:.4f}, {ci_t[1]:.4f})")
print(f"95% two-sided t-CI (table t=2.131):   ({ci_t_tab[0]:.4f}, {ci_t_tab[1]:.4f})")
print(f"95% one-sided upper bound (t={t_05_15:.4f}): {ub_95:.4f} (table t=1.753 -&gt; {ub_95_tab:.4f})")
print(f"Trap (using z=1.96 instead of t): ({trap_z_ci[0]:.4f}, {trap_z_ci[1]:.4f})")

# Part C: Proportion CI (98%) &amp; Sample Size (95%, E=0.03)
n_c, x_c = 400, 148
phat = x_c / n_c
se_p = math.sqrt(phat * (1 - phat) / n_c)
z_01 = z_ppf(0.99)
me_p = z_01 * se_p
ci_p = (phat - me_p, phat + me_p)
ci_p_tab = (phat - 2.326 * se_p, phat + 2.326 * se_p)

E = 0.03
n_worst_exact = ((z95 / E) ** 2) * 0.25
n_worst_tab = ((1.96 / E) ** 2) * 0.25
n_pilot_exact = ((z95 / E) ** 2) * phat * (1 - phat)
n_pilot_tab = ((1.96 / E) ** 2) * phat * (1 - phat)

print("=== Part C: Proportion CI &amp; Sample Size ===")
print(f"p_hat = {phat:.4f}, SE(p_hat) = {se_p:.4f}")
print(f"98% CI (exact z={z_01:.4f}): ({ci_p[0]:.4f}, {ci_p[1]:.4f})")
print(f"98% CI (table z=2.326):   ({ci_p_tab[0]:.4f}, {ci_p_tab[1]:.4f})")
print(f"Sample size worst-case p=0.5: raw={n_worst_exact:.2f} (tab 1.96 -&gt; {n_worst_tab:.2f}) -&gt; ceil = {math.ceil(n_worst_tab)}")
print(f"Sample size pilot p=0.37:     raw={n_pilot_exact:.2f} (tab 1.96 -&gt; {n_pilot_tab:.2f}) -&gt; ceil = {math.ceil(n_pilot_tab)}")</code></pre>
<div class="out">=== Part A: CI for Mean (sigma known) ===
SE = 1.2000
95% CI (exact z=1.9600): (80.0480, 84.7520), width = 4.7039
95% CI (table z=1.960):   (80.0480, 84.7520), midpoint = 82.4000
99% CI (exact z=2.5758): (79.3090, 85.4910), width = 6.1820
=== Part B: CI for Mean (sigma unknown, t) ===
df = 15, SE = 1.6000
95% two-sided t-CI (t=2.1314): (45.0897, 51.9103)
95% two-sided t-CI (table t=2.131):   (45.0904, 51.9096)
95% one-sided upper bound (t=1.7531): 51.3049 (table t=1.753 -&gt; 51.3048)
Trap (using z=1.96 instead of t): (45.3640, 51.6360)
=== Part C: Proportion CI &amp; Sample Size ===
p_hat = 0.3700, SE(p_hat) = 0.0241
98% CI (exact z=2.3263): (0.3138, 0.4262)
98% CI (table z=2.326):   (0.3138, 0.4262)
Sample size worst-case p=0.5: raw=1067.07 (tab 1.96 -&gt; 1067.11) -&gt; ceil = 1068
Sample size pilot p=0.37:     raw=994.94 (tab 1.96 -&gt; 994.97) -&gt; ceil = 995</div>

<h3>Solution to Exercise 6</h3>
<p><strong>Part A (Type II error β &amp; Power — Montgomery 9.1–9.2):</strong><br>
(1) SE = 15 / √25 = 3.0 g. Reject H<sub>0</sub> when X̄ &gt; x̄<sub>c</sub> = 500 + 1.6449(3) = <strong>504.9346 g</strong> (table 1.645 gives 504.9350 g).<br>
(2) Under true μ<sub>1</sub> = 507 g, failing to reject means X̄ ≤ 504.9346:<br>
z<sub>β</sub> = (504.9346 − 507) / 3.0 = −0.6885 ⇒ β = Φ(−0.6885) = <strong>0.2456</strong> (2-decimal table z = −0.69 gives 0.2451), so Power = 1 − β = <strong>0.7544</strong> (table: 0.7549). Increasing n shrinks SE and increases Power.</p>
<p><strong>Part B (1-sample t-test — Montgomery 9.3):</strong><br>
df = 20 − 1 = 19; SE = 28 / √20 = 6.2610 ms.<br>
t<sub>0</sub> = (264 − 250) / 6.2610 = <strong>2.2361</strong>.<br>
Because t<sub>0.025,19</sub> = 2.093 &lt; 2.2361 &lt; 2.539 = t<sub>0.01,19</sub>, the one-sided table bracket is <strong>0.01 &lt; P-value &lt; 0.025</strong> (exact Python P-value = <strong>0.0188</strong>). Since t<sub>0</sub> = 2.2361 &gt; t<sub>0.05,19</sub> = 1.7291 (and P = 0.0188 &lt; 0.05), we <strong>reject H<sub>0</sub></strong>: there is statistically significant evidence at α = 0.05 that mean checkout latency exceeds the 250 ms SLA.</p>
<p><strong>Part C (1-proportion z-test — Montgomery 9.5):</strong><br>
Check conditions: np<sub>0</sub> = 250(0.12) = 30 ≥ 5 and n(1 − p<sub>0</sub>) = 220 ≥ 5 ✓. Sample p̂ = 42/250 = 0.1680.<br>
Under H<sub>0</sub>: p = 0.12, SE<sub>0</sub> = √(0.12 × 0.88 / 250) = 0.0206 ⇒ z<sub>0</sub> = (0.1680 − 0.1200) / 0.02055 = <strong>2.3355</strong>.<br>
Two-sided P-value = 2 · (1 − Φ(2.3355)) = <strong>0.0195</strong> &lt; 0.05 ⇒ <strong>reject H<sub>0</sub></strong>: churn differs significantly from 12%. Notice the trap of using p̂ = 0.168 in SE gives z<sub>0</sub> = 2.0300 and P = 0.0424 (inflated SE weakens the test statistic!).</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 6: Ch 8 — Type II Error (beta) &amp; Power, 1-sample t-test, 1-proportion z-test

# Part A: Z-test H0: mu=500 vs H1: mu&gt;500, sigma=15, n=25, alpha=0.05; true mu1=507
mu0, sig, n_a, alpha = 500.0, 15.0, 25, 0.05
se_a = sig / math.sqrt(n_a)
z_crit = z_ppf(1 - alpha)
x_crit_exact = mu0 + z_crit * se_a
x_crit_tab = mu0 + 1.645 * se_a

mu1 = 507.0
z_beta_exact = (x_crit_exact - mu1) / se_a
beta_exact = z_cdf(z_beta_exact)
power_exact = 1.0 - beta_exact

z_beta_tab = (x_crit_tab - mu1) / se_a
beta_tab2 = z_cdf(round(z_beta_tab, 2))
power_tab2 = 1.0 - beta_tab2

print("=== Part A: Type II Error (beta) &amp; Power ===")
print(f"SE = {se_a:.4f}, z_0.05 = {z_crit:.4f}")
print(f"Cutoff x_bar_c (exact) = {x_crit_exact:.4f}, (tab 1.645) = {x_crit_tab:.4f}")
print(f"Under mu1 = 507: z_beta = {z_beta_exact:.4f}")
print(f"beta (exact) = {beta_exact:.4f}, Power = 1 - beta = {power_exact:.4f}")
print(f"beta (2-dec z={round(z_beta_tab,2):.2f}) = {beta_tab2:.4f}, Power = {power_tab2:.4f}")

# Part B: 1-sample t-test: H0: mu=250 vs H1: mu&gt;250, n=20, x_bar=264, s=28, alpha=0.05
n_b, xb_b, s_b, mu0_b = 20, 264.0, 28.0, 250.0
df_b = n_b - 1
se_b = s_b / math.sqrt(n_b)
t0_b = (xb_b - mu0_b) / se_b
t_crit_1tail = t_ppf(0.95, df_b)
t_crit_2tail = t_ppf(0.975, df_b)
p_1tail = 1.0 - t_cdf(t0_b, df_b)
p_2tail = 2.0 * p_1tail

print("=== Part B: 1-Sample t-test (One-Sided Upper) ===")
print(f"df = {df_b}, SE = {se_b:.4f}, t0 = {t0_b:.4f}")
print(f"t_0.05,19 = {t_crit_1tail:.4f}, t_0.025,19 = {t_crit_2tail:.4f}, t_0.01,19 = {t_ppf(0.99, df_b):.4f}")
print(f"One-sided P-value = {p_1tail:.4f} (Table bracket: 0.01 &lt; P &lt; 0.025)")
print(f"Two-sided P-value (trap if misread) = {p_2tail:.4f}")
print(f"Decision at alpha=0.05: {'Reject H0' if p_1tail &lt; 0.05 else 'Fail to reject H0'}")

# Part C: 1-proportion z-test: H0: p=0.12 vs H1: p!=0.12, n=250, x=42, alpha=0.05
n_c, x_c, p0 = 250, 42, 0.12
phat = x_c / n_c
se_null = math.sqrt(p0 * (1 - p0) / n_c)
z0_c = (phat - p0) / se_null
p_val_c = 2.0 * (1.0 - z_cdf(abs(z0_c)))

# Trap: using p_hat in denominator
se_trap = math.sqrt(phat * (1 - phat) / n_c)
z0_trap = (phat - p0) / se_trap
p_val_trap = 2.0 * (1.0 - z_cdf(abs(z0_trap)))

print("=== Part C: 1-Proportion z-test (Two-Sided) ===")
print(f"p_hat = {phat:.4f}, np0 = {n_c*p0:.1f}, n(1-p0) = {n_c*(1-p0):.1f}")
print(f"SE under H0 (using p0=0.12) = {se_null:.4f}, z0 = {z0_c:.4f}, P-value = {p_val_c:.4f}")
print(f"Trap (using p_hat=0.168 in SE): SE = {se_trap:.4f}, z0 = {z0_trap:.4f}, P-value = {p_val_trap:.4f}")
print(f"Decision at alpha=0.05: {'Reject H0' if p_val_c &lt; 0.05 else 'Fail to reject H0'}")</code></pre>
<div class="out">=== Part A: Type II Error (beta) &amp; Power ===
SE = 3.0000, z_0.05 = 1.6449
Cutoff x_bar_c (exact) = 504.9346, (tab 1.645) = 504.9350
Under mu1 = 507: z_beta = -0.6885
beta (exact) = 0.2456, Power = 1 - beta = 0.7544
beta (2-dec z=-0.69) = 0.2451, Power = 0.7549
=== Part B: 1-Sample t-test (One-Sided Upper) ===
df = 19, SE = 6.2610, t0 = 2.2361
t_0.05,19 = 1.7291, t_0.025,19 = 2.0930, t_0.01,19 = 2.5395
One-sided P-value = 0.0188 (Table bracket: 0.01 &lt; P &lt; 0.025)
Two-sided P-value (trap if misread) = 0.0375
Decision at alpha=0.05: Reject H0
=== Part C: 1-Proportion z-test (Two-Sided) ===
p_hat = 0.1680, np0 = 30.0, n(1-p0) = 220.0
SE under H0 (using p0=0.12) = 0.0206, z0 = 2.3355, P-value = 0.0195
Trap (using p_hat=0.168 in SE): SE = 0.0236, z0 = 2.0300, P-value = 0.0424
Decision at alpha=0.05: Reject H0</div>

<h3>Solution to Exercise 7</h3>
<p><strong>Part A (Pooled vs. Welch t — Montgomery 10.2):</strong><br>
(1) <em>Assuming equal variances (Pooled t):</em> df = 15 + 12 − 2 = <strong>25</strong>; s<sub>p</sub><sup>2</sup> = (14 × 5.2<sup>2</sup> + 11 × 6.1<sup>2</sup>) / 25 = <strong>31.5148</strong> ⇒ s<sub>p</sub> = <strong>5.6138</strong> (lies cleanly between 5.2 and 6.1 ✓); SE = 5.6138 · √(1/15 + 1/12) = 2.1742; t<sub>0</sub> = (42.4 − 37.8) / 2.1742 = <strong>2.1157</strong>. Since 2.1157 &gt; t<sub>0.025,25</sub> = 2.0595 (P = <strong>0.0445</strong> &lt; 0.05), <strong>Pooled t rejects H<sub>0</sub></strong>! 95% CI = (0.1221, 9.0779), width W = <strong>8.9558</strong>.<br>
(2) <em>Not assuming equal variances (Welch t):</em> SE<sub>W</sub> = √(5.2<sup>2</sup>/15 + 6.1<sup>2</sup>/12) = 2.2144; t<sub>0</sub> = 4.6 / 2.2144 = <strong>2.0773</strong>; Welch–Satterthwaite ν = 21.7355 → floor df = <strong>21</strong> (Montgomery 10.2). Here t<sub>0.025,21</sub> = 2.0796 &gt; 2.0773 (P = <strong>0.0502</strong> &gt; 0.05), so <strong>Welch t fails to reject H<sub>0</sub>!</strong> This is why reading "assume equal variances" vs. "do not assume equal variances" on an FE question is non-negotiable.</p>
<p><strong>Part B (Two proportions — Montgomery 10.6):</strong><br>
p̂<sub>1</sub> = 56/200 = 0.2800; p̂<sub>2</sub> = 40/200 = 0.2000; difference = 0.0800.<br>
(1) <em>Test H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> (POOLED):</em> p̂ = (56 + 40) / 400 = 0.2400; SE<sub>pool</sub> = √(0.24 × 0.76 × (1/200 + 1/200)) = 0.0427; z<sub>0</sub> = 0.0800 / 0.04271 = <strong>1.8732</strong>; two-sided P-value = <strong>0.0610</strong> &gt; 0.05 ⇒ <strong>fail to reject H<sub>0</sub></strong>.<br>
(2) <em>95% CI (UNPOOLED):</em> SE<sub>unpool</sub> = √(0.28(0.72)/200 + 0.20(0.80)/200) = 0.0425; 95% CI = 0.0800 ± 1.96(0.04252) = <strong>(−0.0033, 0.1633)</strong>. Because 0 lies inside (−0.0033, 0.1633), the CI agrees with failing to reject H<sub>0</sub> at α = 0.05!</p>
<p><strong>Part C (Simple linear regression — Montgomery 11.2–11.4, 11.8):</strong><br>
(1) x̄ = 180/12 = 15.0, ȳ = 540/12 = 45.0; S<sub>xx</sub> = 2900 − 180<sup>2</sup>/12 = <strong>200.0</strong>; S<sub>yy</sub> = 25800 − 540<sup>2</sup>/12 = <strong>1500.0</strong>; S<sub>xy</sub> = 8560 − (180 × 540)/12 = <strong>460.0</strong>. Thus β̂<sub>1</sub> = 460/200 = <strong>2.3000</strong> and β̂<sub>0</sub> = 45 − 2.30(15) = <strong>10.5000</strong>.<br>
(2) SS<sub>R</sub> = 2.30 × 460 = <strong>1058.0</strong>; SS<sub>E</sub> = 1500 − 1058 = <strong>442.0</strong>; df = 12 − 2 = 10 ⇒ σ̂<sup>2</sup> = 442/10 = <strong>44.2000</strong> (σ̂ = 6.6483); R<sup>2</sup> = 1058/1500 = <strong>0.7053</strong>; r = 460/√(200 × 1500) = <strong>0.8398</strong> (check: 0.8398<sup>2</sup> = 0.7053 ✓).<br>
(3) se(β̂<sub>1</sub>) = √(44.2/200) = <strong>0.4701</strong>; t<sub>0</sub>(β<sub>1</sub> = 0) = 2.30 / 0.4701 = <strong>4.8925</strong> (P = 0.000630 &lt; 0.05 ⇒ reject H<sub>0</sub>); ANOVA F<sub>0</sub> = 1058 / 44.2 = <strong>23.9367</strong> = 4.8925<sup>2</sup> ✓; and t<sub>0</sub>(ρ = 0) = 0.8398 · √10 / √(1 − 0.7053) = <strong>4.8925</strong> ✓.<br>
(4) Non-zero benchmark H<sub>0</sub>: β<sub>1</sub> = 1.5: t<sub>0</sub> = (2.30 − 1.50) / 0.4701 = <strong>1.7017</strong>. Since |1.7017| &lt; t<sub>0.025,10</sub> = 2.2281 (P = <strong>0.1196</strong> &gt; 0.05), <strong>fail to reject H<sub>0</sub>: β<sub>1</sub> = 1.5</strong>.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 7: Ch 9-10 — Two-Sample Pooled/Welch t, Two Proportions, and Simple Linear Regression

# Part A: Two means (sigma unknown): Cluster A (n1=15, x1=42.4, s1=5.2) vs Cluster B (n2=12, x2=37.8, s2=6.1)
n1, x1, s1 = 15, 42.4, 5.2
n2, x2, s2 = 12, 37.8, 6.1
df_pool = n1 + n2 - 2
sp2 = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / df_pool
sp = math.sqrt(sp2)
se_pool = sp * math.sqrt(1.0 / n1 + 1.0 / n2)
t0_pool = (x1 - x2) / se_pool
t_crit_pool = t_ppf(0.975, df_pool)
p_pool = 2.0 * (1.0 - t_cdf(abs(t0_pool), df_pool))
ci_pool = ((x1 - x2) - t_crit_pool * se_pool, (x1 - x2) + t_crit_pool * se_pool)
w_pool = 2.0 * t_crit_pool * se_pool

# Welch comparison (Montgomery floor df)
v1, v2 = s1 ** 2 / n1, s2 ** 2 / n2
se_welch = math.sqrt(v1 + v2)
t0_welch = (x1 - x2) / se_welch
df_welch_raw = ((v1 + v2) ** 2) / ((v1 ** 2) / (n1 - 1) + (v2 ** 2) / (n2 - 1))
df_welch = math.floor(df_welch_raw)
t_crit_welch = t_ppf(0.975, df_welch)
p_welch = 2.0 * (1.0 - t_cdf(abs(t0_welch), df_welch))

print("=== Part A: Two-Sample Pooled t vs Welch t ===")
print(f"Pooled: s_p^2 = {sp2:.4f}, s_p = {sp:.4f}, SE = {se_pool:.4f}, df = {df_pool}")
print(f"Pooled: t0 = {t0_pool:.4f}, t_0.025,25 = {t_crit_pool:.4f}, P-value = {p_pool:.4f}")
print(f"Pooled 95% CI: ({ci_pool[0]:.4f}, {ci_pool[1]:.4f}), Width = {w_pool:.4f}")
print(f"Welch:  SE = {se_welch:.4f}, t0 = {t0_welch:.4f}, raw_df = {df_welch_raw:.4f} -&gt; floor df = {df_welch}")
print(f"Welch:  t_0.025,{df_welch} = {t_crit_welch:.4f}, P-value = {p_welch:.4f}")

# Part B: Two proportions: A (n=200, x=56) vs B (n=200, x=40)
na, xa = 200, 56
nb, xb = 200, 40
p1, p2 = xa / na, xb / nb
p_pool_prop = (xa + xb) / (na + nb)
se_test = math.sqrt(p_pool_prop * (1 - p_pool_prop) * (1.0 / na + 1.0 / nb))
z0_prop = (p1 - p2) / se_test
p_val_prop = 2.0 * (1.0 - z_cdf(abs(z0_prop)))

se_ci = math.sqrt(p1 * (1 - p1) / na + p2 * (1 - p2) / nb)
z95 = z_ppf(0.975)
ci_prop = ((p1 - p2) - z95 * se_ci, (p1 - p2) + z95 * se_ci)
ci_prop_tab = ((p1 - p2) - 1.96 * se_ci, (p1 - p2) + 1.96 * se_ci)
z0_trap_unpooled = (p1 - p2) / se_ci

print("=== Part B: Two Proportions (Pooled Test vs Unpooled CI) ===")
print(f"p1 = {p1:.4f}, p2 = {p2:.4f}, diff = {p1 - p2:.4f}, p_pooled = {p_pool_prop:.4f}")
print(f"Test (pooled SE={se_test:.4f}): z0 = {z0_prop:.4f}, P-value = {p_val_prop:.4f}")
print(f"Trap (unpooled SE={se_ci:.4f} in test): z0_trap = {z0_trap_unpooled:.4f}")
print(f"95% CI (unpooled, exact z): ({ci_prop[0]:.4f}, {ci_prop[1]:.4f})")
print(f"95% CI (unpooled, z=1.96):  ({ci_prop_tab[0]:.4f}, {ci_prop_tab[1]:.4f})")

# Part C: Regression from 5 sums: n=12, sum_x=180, sum_y=540, sum_x2=2900, sum_y2=25800, sum_xy=8560
n_r = 12
sx, sy, sx2, sy2, sxy_raw = 180.0, 540.0, 2900.0, 25800.0, 8560.0
xb_r, yb_r = sx / n_r, sy / n_r
Sxx = sx2 - (sx ** 2) / n_r
Syy = sy2 - (sy ** 2) / n_r
Sxy = sxy_raw - (sx * sy) / n_r
b1 = Sxy / Sxx
b0 = yb_r - b1 * xb_r
SSR = b1 * Sxy
SSE = Syy - SSR
df_r = n_r - 2
s2_hat = SSE / df_r
s_hat = math.sqrt(s2_hat)
R2 = SSR / Syy
r = Sxy / math.sqrt(Sxx * Syy)
se_b1 = math.sqrt(s2_hat / Sxx)
t0_b1 = b1 / se_b1
t0_rho = r * math.sqrt(df_r) / math.sqrt(1 - r ** 2)
F0 = (SSR / 1.0) / s2_hat
p_b1 = 2.0 * (1.0 - t_cdf(abs(t0_b1), df_r))
t0_b1_15 = (b1 - 1.5) / se_b1
p_b1_15 = 2.0 * (1.0 - t_cdf(abs(t0_b1_15), df_r))

print("=== Part C: Simple Linear Regression &amp; Correlation ===")
print(f"x_bar = {xb_r:.4f}, y_bar = {yb_r:.4f}")
print(f"Sxx = {Sxx:.4f}, Syy = {Syy:.4f}, Sxy = {Sxy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"SSR = {SSR:.4f}, SSE = {SSE:.4f}, sigma_hat^2 = {s2_hat:.4f}, sigma_hat = {s_hat:.4f}")
print(f"R^2 = {R2:.4f}, r = {r:.4f}, r^2 = {r**2:.4f}")
print(f"se(b1) = {se_b1:.4f}, t0(b1=0) = {t0_b1:.4f}, t0(rho=0) = {t0_rho:.4f}")
print(f"F0 = {F0:.4f}, t0^2 = {t0_b1**2:.4f}, P-value(b1=0) = {p_b1:.6f}")
print(f"Test H0: b1 = 1.5 -&gt; t0 = {t0_b1_15:.4f}, t_0.025,10 = {t_ppf(0.975, df_r):.4f}, P-value = {p_b1_15:.4f}")</code></pre>
<div class="out">=== Part A: Two-Sample Pooled t vs Welch t ===
Pooled: s_p^2 = 31.5148, s_p = 5.6138, SE = 2.1742, df = 25
Pooled: t0 = 2.1157, t_0.025,25 = 2.0595, P-value = 0.0445
Pooled 95% CI: (0.1221, 9.0779), Width = 8.9558
Welch:  SE = 2.2144, t0 = 2.0773, raw_df = 21.7355 -&gt; floor df = 21
Welch:  t_0.025,21 = 2.0796, P-value = 0.0502
=== Part B: Two Proportions (Pooled Test vs Unpooled CI) ===
p1 = 0.2800, p2 = 0.2000, diff = 0.0800, p_pooled = 0.2400
Test (pooled SE=0.0427): z0 = 1.8732, P-value = 0.0610
Trap (unpooled SE=0.0425 in test): z0_trap = 1.8814
95% CI (unpooled, exact z): (-0.0033, 0.1633)
95% CI (unpooled, z=1.96):  (-0.0033, 0.1633)
=== Part C: Simple Linear Regression &amp; Correlation ===
x_bar = 15.0000, y_bar = 45.0000
Sxx = 200.0000, Syy = 1500.0000, Sxy = 460.0000
b1 = 2.3000, b0 = 10.5000
SSR = 1058.0000, SSE = 442.0000, sigma_hat^2 = 44.2000, sigma_hat = 6.6483
R^2 = 0.7053, r = 0.8398, r^2 = 0.7053
se(b1) = 0.4701, t0(b1=0) = 4.8925, t0(rho=0) = 4.8925
F0 = 23.9367, t0^2 = 23.9367, P-value(b1=0) = 0.000630
Test H0: b1 = 1.5 -&gt; t0 = 1.7017, t_0.025,10 = 2.2281, P-value = 0.1196</div>

<h3>Solution to Exercise 8</h3>
<p><strong>(a) Bayes (Ch 2, M-2.7):</strong> P(Defective) = 0.65(0.02) + 0.35(0.05) = 0.0130 + 0.0175 = <strong>0.0305</strong> ⇒ P(Line 2 | Defective) = 0.0175 / 0.0305 = <strong>0.5738</strong>. Although Line 2 produces only 35% of boards, it accounts for over 57% of defects.</p>
<p><strong>(b) Normal &amp; CLT (Ch 4 &amp; Ch 6, M-4.6 &amp; M-7.2):</strong><br>
(i) Single board: spec [1.52, 1.68] is exactly ±0.08 mm = ±2.00σ around μ = 1.60 mm ⇒ P(out of spec) = 2 · (1 − Φ(2.00)) = <strong>0.0455</strong> (4.55%).<br>
(ii) Sample mean of n = 16: SE(X̄) = 0.04 / √16 = 0.0100 mm ⇒ z = (1.62 − 1.60) / 0.0100 = +2.0000 ⇒ P(X̄ &gt; 1.62) = 1 − Φ(2.00) = <strong>0.0228</strong>.</p>
<p><strong>(c) t-CI &amp; 1-sample t-test (Ch 7–8, M-8.2 &amp; M-9.3):</strong><br>
df = 25 − 1 = 24; SE = 4.5 / √25 = 0.9000 N.<br>
95% two-sided t-CI: 46.8 ± 2.0639(0.90) = <strong>(44.9425, 48.6575) N</strong> (using table t<sub>0.025,24</sub> = 2.064 gives (44.9424, 48.6576)).<br>
One-sided test H<sub>0</sub>: μ = 45 vs. H<sub>1</sub>: μ &gt; 45: t<sub>0</sub> = (46.8 − 45.0) / 0.90 = <strong>2.0000</strong>. Since 2.0000 &gt; t<sub>0.05,24</sub> = 1.7109 (one-sided P = <strong>0.0285</strong> &lt; 0.05), we <strong>reject H<sub>0</sub></strong>! Notice a subtle gem: the <em>two-sided</em> 95% CI barely includes 45.0 (44.9425 &lt; 45.0), yet the <em>one-sided</em> α = 0.05 test rejects H<sub>0</sub> because all 5% error budget sits in the right tail!</p>
<p><strong>(d) Regression (Ch 10, M-11.2–11.4, 11.8):</strong><br>
x̄ = 2200/10 = 220.0, ȳ = 140/10 = 14.0.<br>
β̂<sub>1</sub> = −480 / 1600 = <strong>−0.3000</strong>; β̂<sub>0</sub> = 14.0 − (−0.30)(220) = <strong>80.0000</strong> ⇒ <strong>ŷ = 80.0 − 0.30x</strong>.<br>
SS<sub>R</sub> = (−0.30)(−480) = 144.0; SS<sub>E</sub> = 196 − 144 = 52.0; df = 10 − 2 = 8 ⇒ σ̂<sup>2</sup> = 52/8 = <strong>6.5000</strong>; R<sup>2</sup> = 144/196 = <strong>0.7347</strong>; r = −480 / √(1600 × 196) = <strong>−0.8571</strong>.<br>
se(β̂<sub>1</sub>) = √(6.5 / 1600) = 0.0637 ⇒ t<sub>0</sub> = −0.30 / 0.06374 = <strong>−4.7068</strong>; |−4.7068| &gt; t<sub>0.025,8</sub> = 2.3060 (P = <strong>0.0015</strong> &lt; 0.05) ⇒ <strong>reject H<sub>0</sub></strong>: higher temperature within [200, 240] °C is strongly associated with fewer defects.<br>
Prediction at x = 225 °C: ŷ = 80.0 − 0.30(225) = <strong>12.5000 defects/day</strong> — valid <strong>interpolation</strong> because 225 lies inside the observed range [200, 240] °C (predicting at 300 °C would give −10 defects, exposing why extrapolation fails!).</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 8: Full-Course English Integrative FE / ABET a2 Case — NovaCircuit Electronics

# (a) Ch 2 Bayes: Line 1 (65%, defect 2%), Line 2 (35%, defect 5%)
p_L1, p_L2 = 0.65, 0.35
p_D_L1, p_D_L2 = 0.02, 0.05
p_D = p_L1 * p_D_L1 + p_L2 * p_D_L2
p_L2_given_D = (p_L2 * p_D_L2) / p_D

print("=== (a) Ch 2 Bayes ===")
print(f"P(Defective) = {p_D:.6f}")
print(f"P(Line 2 | Defective) = {p_L2_given_D:.4f}")

# (b) Ch 4 Normal + Ch 6 CLT: X ~ N(1.60, 0.04^2), spec [1.52, 1.68]; sample n=16, P(X_bar &gt; 1.62)
mu_t, sig_t = 1.60, 0.04
z_spec = (1.68 - mu_t) / sig_t
p_out_of_spec = 2.0 * (1.0 - z_cdf(z_spec))
n_t = 16
se_t = sig_t / math.sqrt(n_t)
z_bar = (1.62 - mu_t) / se_t
p_bar_gt = 1.0 - z_cdf(z_bar)

print("=== (b) Ch 4 Normal &amp; Ch 6 CLT ===")
print(f"Single board z = +/-{z_spec:.2f}, P(out of spec) = {p_out_of_spec:.4f}")
print(f"Sample n=16: SE = {se_t:.4f}, z(X_bar &gt; 1.62) = {z_bar:.4f}, P(X_bar &gt; 1.62) = {p_bar_gt:.4f}")

# (c) Ch 7-8 t-CI &amp; t-test: n=25, x_bar=46.8, s=4.5; 95% CI &amp; test H0: mu=45 vs H1: mu&gt;45
n_s, xb_s, s_s, mu0_s = 25, 46.8, 4.5, 45.0
df_s = n_s - 1
se_s = s_s / math.sqrt(n_s)
t_025_24 = t_ppf(0.975, df_s)
t_05_24 = t_ppf(0.95, df_s)
ci_s = (xb_s - t_025_24 * se_s, xb_s + t_025_24 * se_s)
ci_s_tab = (xb_s - 2.064 * se_s, xb_s + 2.064 * se_s)
t0_s = (xb_s - mu0_s) / se_s
p_s_1tail = 1.0 - t_cdf(t0_s, df_s)

print("=== (c) Ch 7-8 t-CI &amp; t-Test ===")
print(f"df = {df_s}, SE = {se_s:.4f}")
print(f"95% t-CI (exact t={t_025_24:.4f}): ({ci_s[0]:.4f}, {ci_s[1]:.4f})")
print(f"95% t-CI (table t=2.064):   ({ci_s_tab[0]:.4f}, {ci_s_tab[1]:.4f})")
print(f"Test H0: mu=45 vs H1: mu&gt;45: t0 = {t0_s:.4f}, t_0.05,24 = {t_05_24:.4f}, P-value = {p_s_1tail:.4f}")

# (d) Ch 10 Regression: n=10, sum_x=2200, sum_y=140, Sxx=1600, Syy=196, Sxy=-480
n_reg = 10
xb_reg, yb_reg = 2200.0 / n_reg, 140.0 / n_reg
Sxx, Syy, Sxy = 1600.0, 196.0, -480.0
b1 = Sxy / Sxx
b0 = yb_reg - b1 * xb_reg
SSR = b1 * Sxy
SSE = Syy - SSR
df_reg = n_reg - 2
mse = SSE / df_reg
se_b1 = math.sqrt(mse / Sxx)
t0_reg = b1 / se_b1
p_reg = 2.0 * (1.0 - t_cdf(abs(t0_reg), df_reg))
r = Sxy / math.sqrt(Sxx * Syy)
R2 = r ** 2
y_hat_225 = b0 + b1 * 225.0

print("=== (d) Ch 10 Simple Linear Regression ===")
print(f"x_bar = {xb_reg:.2f}, y_bar = {yb_reg:.2f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"SSR = {SSR:.4f}, SSE = {SSE:.4f}, MSE = {mse:.4f}, R^2 = {R2:.4f}, r = {r:.4f}")
print(f"se(b1) = {se_b1:.4f}, t0 = {t0_reg:.4f}, t_0.025,8 = {t_ppf(0.975, df_reg):.4f}, P-value = {p_reg:.4f}")
print(f"Predicted defects at x = 225 C (interpolation in [200, 240]): y_hat = {y_hat_225:.4f}")</code></pre>
<div class="out">=== (a) Ch 2 Bayes ===
P(Defective) = 0.030500
P(Line 2 | Defective) = 0.5738
=== (b) Ch 4 Normal &amp; Ch 6 CLT ===
Single board z = +/-2.00, P(out of spec) = 0.0455
Sample n=16: SE = 0.0100, z(X_bar &gt; 1.62) = 2.0000, P(X_bar &gt; 1.62) = 0.0228
=== (c) Ch 7-8 t-CI &amp; t-Test ===
df = 24, SE = 0.9000
95% t-CI (exact t=2.0639): (44.9425, 48.6575)
95% t-CI (table t=2.064):   (44.9424, 48.6576)
Test H0: mu=45 vs H1: mu&gt;45: t0 = 2.0000, t_0.05,24 = 1.7109, P-value = 0.0285
=== (d) Ch 10 Simple Linear Regression ===
x_bar = 220.00, y_bar = 14.00
b1 = -0.3000, b0 = 80.0000
SSR = 144.0000, SSE = 52.0000, MSE = 6.5000, R^2 = 0.7347, r = -0.8571
se(b1) = 0.0637, t0 = -4.7068, t_0.025,8 = 2.3060, P-value = 0.0015
Predicted defects at x = 225 C (interpolation in [200, 240]): y_hat = 12.5000</div>

<h3>🐍 Cross-course Monte Carlo verification</h3>
<p>Rather than memorizing formulas on faith, run <code>11-mo-phong.py</code> (<code>python3 11-mo-phong.py</code>) to <strong>watch</strong> three core pillars of MAS291 emerge from raw random numbers: (1) 50,000 simulated requests confirming Bayes' posterior from Exercise 1C; (2) 5,000 samples of size n = 16 showing why the t-CI achieves 95.2% true coverage while the trap z-CI (1.96) drops to 93.4%; and (3) 5,000 simulated 60-minute FE exams under a tight 68-minute assumed workload showing how the 3-Pass strategy nearly doubles the chance of scoring ≥ 8.0/10 (from 25.5% to 47.3%)!</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

# Cross-Course Monte Carlo Verification: 3 Pillars of MAS291
random.seed(12711)

# Sim 1: Bayes Base-Rate (Exercise 1C: S1=50%/1.2%, S2=30%/2.5%, S3=20%/4.0%)
M1 = 50000
err_total = 0
err_s3 = 0
for _ in range(M1):
    u = random.random()
    if u &lt; 0.50:
        srv, r = "S1", 0.012
    elif u &lt; 0.80:
        srv, r = "S2", 0.025
    else:
        srv, r = "S3", 0.040
    if random.random() &lt; r:
        err_total += 1
        if srv == "S3":
            err_s3 += 1

p_err_th = 0.50 * 0.012 + 0.30 * 0.025 + 0.20 * 0.040
p_s3_th = (0.20 * 0.040) / p_err_th
print("=== Sim 1: Bayes Base-Rate (50,000 simulated requests) ===")
print(f"Empirical P(Error) = {err_total/M1:.4f} (Theory = {p_err_th:.4f})")
print(f"Empirical P(S3 | Error) = {err_s3/err_total:.4f} (Theory = {p_s3_th:.4f})")

# Sim 2: 95% CI Coverage — t-CI (df=15) vs Trap z-CI (1.96) when n=16, sigma unknown
M2 = 5000
n_ci = 16
mu_true, sig_true = 50.0, 8.0
t_crit = t_ppf(0.975, n_ci - 1)
z_crit = z_ppf(0.975)
cov_t = 0
cov_z = 0
for _ in range(M2):
    samp = [random.gauss(mu_true, sig_true) for _ in range(n_ci)]
    xb = mean(samp)
    se = stdev(samp) / math.sqrt(n_ci)
    if xb - t_crit * se &lt;= mu_true &lt;= xb + t_crit * se:
        cov_t += 1
    if xb - z_crit * se &lt;= mu_true &lt;= xb + z_crit * se:
        cov_z += 1

print("=== Sim 2: 95% CI Coverage (5,000 samples, n=16, sigma unknown) ===")
print(f"Correct t-CI (t_0.025,15 = {t_crit:.3f}): coverage = {cov_t/M2:.4f} (target 0.9500)")
print(f"Trap    z-CI (z_0.025    = {z_crit:.3f}): coverage = {cov_z/M2:.4f} (under-covers!)")

# Sim 3: 50-Question FE Exam (60-min limit, tight workload ~68 min total, assumed params)
# Mix: 20 quick (0.70m, p=0.92), 20 standard (1.40m, p=0.80), 10 heavy (2.60m, p=0.65)
# Total needed = 14 + 28 + 26 = 68.0 min &gt; 60.0 min
M3 = 5000
base_q = [("Q", 0.70, 0.92)] * 20 + [("S", 1.40, 0.80)] * 20 + [("H", 2.60, 0.65)] * 10

def run_exam(order):
    t_used = 0.0
    score = 0.0
    unanswered = 0
    for _, dt, p_ok in order:
        if t_used + dt &lt;= 60.0:
            t_used += dt
            score += 0.2 if random.random() &lt; p_ok else 0.0
        else:
            unanswered += 1
            score += 0.2 if random.random() &lt; 0.25 else 0.0
    return score, unanswered

lin_scores, pass3_scores = [], []
lin_un, pass3_un = [], []
for _ in range(M3):
    q = list(base_q)
    random.shuffle(q)
    sc1, u1 = run_exam(q)
    lin_scores.append(sc1)
    lin_un.append(u1)
    rank = {"Q": 0, "S": 1, "H": 2}
    q_sorted = sorted(q, key=lambda x: rank[x[0]])
    sc2, u2 = run_exam(q_sorted)
    pass3_scores.append(sc2)
    pass3_un.append(u2)

print("=== Sim 3: 50-Question FE Strategy (5,000 runs, 60-min limit, assumed tight workload 68m) ===")
print(f"Linear 1-&gt;50: mean score = {mean(lin_scores):.2f}/10, P(score &gt;= 8.0) = {sum(s&gt;=8.0 for s in lin_scores)/M3:.4f}, avg guessed = {mean(lin_un):.2f}")
print(f"3-Pass Order: mean score = {mean(pass3_scores):.2f}/10, P(score &gt;= 8.0) = {sum(s&gt;=8.0 for s in pass3_scores)/M3:.4f}, avg guessed = {mean(pass3_un):.2f}")
print("ASCII Score Distribution (3-Pass vs Linear):")
for lo, hi in [(5.0, 6.0), (6.0, 7.0), (7.0, 8.0), (8.0, 9.0), (9.0, 10.1)]:
    c_lin = sum(lo &lt;= s &lt; hi for s in lin_scores) / M3
    c_p3 = sum(lo &lt;= s &lt; hi for s in pass3_scores) / M3
    b_lin = "#" * int(round(c_lin * 40))
    b_p3 = "=" * int(round(c_p3 * 40))
    lbl = f"[{lo:.0f},{min(hi,10):.0f})" if hi &lt; 10 else "[9,10]"
    print(f"  {lbl} Linear {c_lin:5.1%} {b_lin}")
    print(f"  {lbl} 3-Pass {c_p3:5.1%} {b_p3}")</code></pre>
<div class="out">=== Sim 1: Bayes Base-Rate (50,000 simulated requests) ===
Empirical P(Error) = 0.0205 (Theory = 0.0215)
Empirical P(S3 | Error) = 0.3763 (Theory = 0.3721)
=== Sim 2: 95% CI Coverage (5,000 samples, n=16, sigma unknown) ===
Correct t-CI (t_0.025,15 = 2.131): coverage = 0.9520 (target 0.9500)
Trap    z-CI (z_0.025    = 1.960): coverage = 0.9336 (under-covers!)
=== Sim 3: 50-Question FE Strategy (5,000 runs, 60-min limit, assumed tight workload 68m) ===
Linear 1-&gt;50: mean score = 7.51/10, P(score &gt;= 8.0) = 0.2552, avg guessed = 5.95
3-Pass Order: mean score = 7.85/10, P(score &gt;= 8.0) = 0.4732, avg guessed = 4.00
ASCII Score Distribution (3-Pass vs Linear):
  [5,6) Linear  0.4% 
  [5,6) 3-Pass  0.0% 
  [6,7) Linear 14.5% ######
  [6,7) 3-Pass  3.9% ==
  [7,8) Linear 59.6% ########################
  [7,8) 3-Pass 48.8% ====================
  [8,9) Linear 24.9% ##########
  [8,9) 3-Pass 45.7% ==================
  [9,10] Linear  0.6% 
  [9,10] 3-Pass  1.6% =</div>

<h3>🚀 Stretch challenge (beyond syllabus — non-parametric cross-check)</h3>
<p>What if your Computer Project dataset is strongly right-skewed (like real API latencies) and n is modest (n = 24)? Classical Montgomery formulas assume approximate normality, whereas modern data science checks them against <strong>resampling methods</strong> (Bootstrap CI and Permutation Test — outside MAS291 syllabus, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Statistics &amp; Data Science Lesson 4.3</a>). Notice below how Bootstrap captures the right skew asymmetrically while the Permutation Test closely confirms Welch's P-value:</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

# Stretch Challenge: Bootstrap 95% CI vs Parametric t-CI &amp; Permutation Test vs Welch t
random.seed(12712)

# Right-skewed API latency samples (ms, assumed): Old v1 vs New v2
v1 = [round(110.0 + random.expovariate(1.0 / 45.0), 1) for _ in range(24)]
v2 = [round(95.0 + random.expovariate(1.0 / 30.0), 1) for _ in range(24)]

# 1) Parametric 95% t-CI vs Bootstrap 95% percentile CI for mean(v1)
n = len(v1)
xb = mean(v1)
se = stdev(v1) / math.sqrt(n)
t_c = t_ppf(0.975, n - 1)
t_ci = (xb - t_c * se, xb + t_c * se)

B = 4000
boot_means = sorted(mean(random.choices(v1, k=n)) for _ in range(B))
boot_ci = (boot_means[int(0.025 * B)], boot_means[int(0.975 * B)])

# 2) Welch t-test vs Permutation test (2,000 shuffles) for mean(v1) - mean(v2)
obs_diff = mean(v1) - mean(v2)
var1, var2 = stdev(v1) ** 2 / n, stdev(v2) ** 2 / n
t0_w = obs_diff / math.sqrt(var1 + var2)
df_w = math.floor(((var1 + var2) ** 2) / ((var1 ** 2) / (n - 1) + (var2 ** 2) / (n - 1)))
p_welch = 2.0 * (1.0 - t_cdf(abs(t0_w), df_w))

combined = v1 + v2
P_RUNS = 2000
extreme = 0
for _ in range(P_RUNS):
    random.shuffle(combined)
    d = mean(combined[:n]) - mean(combined[n:])
    if abs(d) &gt;= abs(obs_diff):
        extreme += 1
p_perm = (extreme + 1) / (P_RUNS + 1)

print("=== Stretch: Bootstrap CI vs Parametric t-CI (Right-Skewed Data, n=24) ===")
print(f"v1: mean = {xb:.4f} ms, s = {stdev(v1):.4f} ms, max = {max(v1):.1f} ms")
print(f"Parametric 95% t-CI (df={n-1}): ({t_ci[0]:.4f}, {t_ci[1]:.4f}) [symmetric around x_bar]")
print(f"Bootstrap  95% CI   (B={B}): ({boot_ci[0]:.4f}, {boot_ci[1]:.4f}) [captures right skew]")
print("=== Stretch: Welch t-Test vs Permutation Test (v1 vs v2) ===")
print(f"Observed diff (v1 - v2) = {obs_diff:.4f} ms")
print(f"Welch t-test: t0 = {t0_w:.4f}, df = {df_w}, P-value = {p_welch:.4f}")
print(f"Permutation test ({P_RUNS} shuffles): P-value = {p_perm:.4f}")</code></pre>
<div class="out">=== Stretch: Bootstrap CI vs Parametric t-CI (Right-Skewed Data, n=24) ===
v1: mean = 140.4375 ms, s = 40.5509 ms, max = 265.5 ms
Parametric 95% t-CI (df=23): (123.3144, 157.5606) [symmetric around x_bar]
Bootstrap  95% CI   (B=4000): (126.1875, 157.6958) [captures right skew]
=== Stretch: Welch t-Test vs Permutation Test (v1 vs v2) ===
Observed diff (v1 - v2) = 8.5833 ms
Welch t-test: t0 = 0.8211, df = 43, P-value = 0.4161
Permutation test (2000 shuffles): P-value = 0.4193</div>

<h3>🎯 What the exam asks</h3>
<p>Across real MAS291 Final Exams (3–10 questions per chapter, over 70% brand-new questions each term per FLM sylID 13136), the most heavily tested calculation families are Bayes' theorem, Poisson unit conversion, CLT for X̄, proportion sample size, pooled s<sub>p</sub>, and regression sums of squares (SS<sub>R</sub>, SS<sub>E</sub>, σ̂²). Below are six fresh FE-style multiple-choice questions — every distractor is engineered from a real student mistake and verified in <code>13-de-thi.py</code>.</p>

<ol>
  <li><strong>(Ch 2 Bayes)</strong> Supplier A provides 70% of resistors (3% defective) and Supplier B provides 30% (8% defective). Given a randomly chosen resistor is defective, what is the probability it came from Supplier B?<br>
  A. 0.0240 &nbsp;·&nbsp; B. <strong>0.5333</strong> &nbsp;·&nbsp; C. 0.7273 &nbsp;·&nbsp; D. 0.4667<br>
  <em>Solution:</em> P(D) = 0.70(0.03) + 0.30(0.08) = 0.0450 ⇒ P(B | D) = 0.0240 / 0.0450 = <strong>0.5333 (B)</strong>. <em>Why distractors tempt:</em> A is the joint probability P(B ∩ D) before dividing by P(D); C ignores base rates (0.08 / 0.11); D is P(A | D).</li>

  <li><strong>(Ch 3 Poisson scaling)</strong> Alerts arrive at a Poisson rate of 6 per hour. What is the probability of observing zero alerts in a 20-minute window?<br>
  A. 0.0025 &nbsp;·&nbsp; B. 0.8647 &nbsp;·&nbsp; C. <strong>0.1353</strong> &nbsp;·&nbsp; D. 0.4060<br>
  <em>Solution:</em> λ<sub>20m</sub> = 6 × (20/60) = 2.0 ⇒ P(X = 0) = e<sup>−2</sup> = <strong>0.1353 (C)</strong>. <em>Why distractors tempt:</em> A forgets to scale λ (e<sup>−6</sup> = 0.0025); B computes the complement P(X ≥ 1); D computes P(X ≤ 1).</li>

  <li><strong>(Ch 4 &amp; Ch 6 CLT)</strong> Scores are N(100, 16<sup>2</sup>). For a random sample of n = 64 students, find P(X̄ &lt; 97).<br>
  A. <strong>0.0668</strong> &nbsp;·&nbsp; B. 0.9332 &nbsp;·&nbsp; C. 0.4256 &nbsp;·&nbsp; D. 0.0000<br>
  <em>Solution:</em> SE = 16 / √64 = 2.0 ⇒ z = (97 − 100) / 2.0 = −1.50 ⇒ Φ(−1.50) = <strong>0.0668 (A)</strong>. <em>Why distractors tempt:</em> B gives the upper tail 1 − Φ(−1.50); C divides by σ = 16 instead of SE = 2; D divides by σ/n = 0.25 instead of σ/√n.</li>

  <li><strong>(Ch 7 Proportion sample size)</strong> Find the minimum sample size needed for a 95% CI on a population proportion with margin of error E = 0.04 when no prior estimate of p is available (use z<sub>0.025</sub> = 1.96).<br>
  A. 600 &nbsp;·&nbsp; B. 423 &nbsp;·&nbsp; C. 1201 &nbsp;·&nbsp; D. <strong>601</strong><br>
  <em>Solution:</em> n = (1.96 / 0.04)<sup>2</sup> × 0.25 = 49<sup>2</sup> × 0.25 = 600.25 ⇒ always round UP to <strong>601 (D)</strong>. <em>Why distractors tempt:</em> A rounds down to 600 (violating E ≤ 0.04!); B uses one-sided z<sub>0.05</sub> = 1.645; C forgets the (1 − p) factor (multiplies by 0.5 instead of 0.25).</li>

  <li><strong>(Ch 9 Two-sample pooled s<sub>p</sub>)</strong> Two independent samples give n<sub>1</sub> = 11, s<sub>1</sub> = 4.0 and n<sub>2</sub> = 15, s<sub>2</sub> = 5.0. Assuming equal variances, find the pooled standard deviation s<sub>p</sub>.<br>
  A. 21.2500 &nbsp;·&nbsp; B. 4.5000 &nbsp;·&nbsp; C. <strong>4.6098</strong> &nbsp;·&nbsp; D. 4.5277<br>
  <em>Solution:</em> s<sub>p</sub><sup>2</sup> = (10 × 16 + 14 × 25) / (11 + 15 − 2) = 510 / 24 = 21.2500 ⇒ s<sub>p</sub> = √21.25 = <strong>4.6098 (C)</strong>. <em>Why distractors tempt:</em> A forgets the square root (gives variance s<sub>p</sub><sup>2</sup>, instantly eliminated because s<sub>p</sub> must lie between 4 and 5!); B takes the naive midpoint (4+5)/2; D takes an unweighted root-mean-square ignoring n<sub>1</sub> ≠ n<sub>2</sub>.</li>

  <li><strong>(Ch 10 Regression variance)</strong> A simple linear regression on n = 18 observations yields total corrected sum of squares SS<sub>T</sub> = 400 and correlation r = −0.80. Find the estimated error variance σ̂<sup>2</sup> = MS<sub>E</sub>.<br>
  A. 8.4706 &nbsp;·&nbsp; B. <strong>9.0000</strong> &nbsp;·&nbsp; C. 5.0000 &nbsp;·&nbsp; D. 16.0000<br>
  <em>Solution:</em> R<sup>2</sup> = (−0.80)<sup>2</sup> = 0.64 ⇒ SS<sub>R</sub> = 0.64 × 400 = 256 ⇒ SS<sub>E</sub> = 400 − 256 = 144 ⇒ σ̂<sup>2</sup> = 144 / (18 − 2) = 144 / 16 = <strong>9.0000 (B)</strong>. <em>Why distractors tempt:</em> A divides by n − 1 = 17 instead of n − 2 = 16; C forgets to square r (uses 1 − 0.80 = 0.20); D divides SS<sub>R</sub> instead of SS<sub>E</sub>.</li>
</ol>
<pre><code class="language-python">import math
from tk import *

# 6 Comprehensive FE-Style MCQs spanning Ch 1-10 (checking exact answers + distractors)

# Q1 (Ch 2 Bayes): Two suppliers A (70%, 3% defect), B (30%, 8% defect). P(B | Defective)?
p_def = 0.70 * 0.03 + 0.30 * 0.08
q1_ans = (0.30 * 0.08) / p_def
q1_d1 = 0.30 * 0.08             # joint P(B n D)
q1_d2 = 0.08 / (0.03 + 0.08)    # ignored priors
q1_d3 = (0.70 * 0.03) / p_def   # P(A | D)

# Q2 (Ch 3 Geometric + Poisson): Poisson mean 6/hour -&gt; P(X = 0) in 20 minutes
lam_20 = 6.0 * (20.0 / 60.0)
q2_ans = poisson_pmf(0, lam_20)
q2_d1 = poisson_pmf(0, 6.0)     # forgot to scale lambda
q2_d2 = 1.0 - q2_ans            # P(X &gt;= 1)
q2_d3 = poisson_cdf(1, lam_20)  # P(X &lt;= 1)

# Q3 (Ch 4 &amp; Ch 6 CLT): X ~ N(100, 16^2), n = 64 -&gt; P(X_bar &lt; 97)
se3 = 16.0 / math.sqrt(64)
z3 = (97.0 - 100.0) / se3
q3_ans = z_cdf(z3)
q3_d1 = 1.0 - q3_ans            # upper tail
q3_d2 = z_cdf((97.0 - 100.0) / 16.0) # used sigma instead of SE
q3_d3 = z_cdf((97.0 - 100.0) / (16.0 / 64.0)) # divided by n instead of sqrt(n)

# Q4 (Ch 7 Sample size proportion): 95% CI, E = 0.04, no prior p (use 0.5), z_0.025 = 1.96
n4_raw = ((1.96 / 0.04) ** 2) * 0.25
q4_ans = math.ceil(n4_raw)
q4_d1 = math.floor(n4_raw)      # rounded down (600)
q4_d2 = math.ceil(((1.645 / 0.04) ** 2) * 0.25) # used z_0.05
q4_d3 = math.ceil(((1.96 / 0.04) ** 2) * 0.5)   # forgot (1-p)

# Q5 (Ch 8-9 Two-sample pooled s_p): n1=11, s1=4.0; n2=15, s2=5.0 -&gt; s_p
sp2_5 = (10 * 16.0 + 14 * 25.0) / (11 + 15 - 2)
q5_ans = math.sqrt(sp2_5)
q5_d1 = sp2_5                   # forgot sqrt (gave variance)
q5_d2 = (4.0 + 5.0) / 2.0       # simple average of s1, s2
q5_d3 = math.sqrt((16.0 + 25.0) / 2.0) # unweighted average of variances

# Q6 (Ch 10 Regression): n=18, SST=400, r=-0.80 -&gt; SSE and sigma_hat^2 (df=16)
R2_6 = (-0.80) ** 2
SSR_6 = R2_6 * 400.0
SSE_6 = 400.0 - SSR_6
q6_ans = SSE_6 / (18 - 2)
q6_d1 = SSE_6 / (18 - 1)        # used n-1 instead of n-2
q6_d2 = (400.0 * (1 - 0.80)) / 16.0 # forgot to square r
q6_d3 = SSR_6 / 16.0            # divided SSR instead of SSE

print(f"Q1: ans={q1_ans:.4f} | distractors: {q1_d1:.4f}, {q1_d2:.4f}, {q1_d3:.4f}")
print(f"Q2: ans={q2_ans:.4f} | distractors: {q2_d1:.4f}, {q2_d2:.4f}, {q2_d3:.4f}")
print(f"Q3: ans={q3_ans:.4f} | distractors: {q3_d1:.4f}, {q3_d2:.4f}, {q3_d3:.4f}")
print(f"Q4: raw={n4_raw:.4f}, ans={q4_ans} | distractors: {q4_d1}, {q4_d2}, {q4_d3}")
print(f"Q5: sp2={sp2_5:.4f}, ans={q5_ans:.4f} | distractors: {q5_d1:.4f}, {q5_d2:.4f}, {q5_d3:.4f}")
print(f"Q6: SSR={SSR_6:.2f}, SSE={SSE_6:.2f}, ans={q6_ans:.4f} | distractors: {q6_d1:.4f}, {q6_d2:.4f}, {q6_d3:.4f}")</code></pre>
<div class="out">Q1: ans=0.5333 | distractors: 0.0240, 0.7273, 0.4667
Q2: ans=0.1353 | distractors: 0.0025, 0.8647, 0.4060
Q3: ans=0.0668 | distractors: 0.9332, 0.4256, 0.0000
Q4: raw=600.2500, ans=601 | distractors: 600, 423, 1201
Q5: sp2=21.2500, ans=4.6098 | distractors: 21.2500, 4.5000, 4.5277
Q6: SSR=256.00, SSE=144.00, ans=9.0000 | distractors: 8.4706, 5.0000, 16.0000</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating "statistically significant (P &lt; 0.05)" as "ship immediately" or "proves causation".</strong> Both in Final Exam conceptual questions and in real product reviews, a tiny P-value only says the observed gap is unlikely under H<sub>0</sub>. It never guarantees practical impact (check the confidence interval width and magnitude!), never rules out a guardrail regression, and never turns observational correlation into causation.</p></div>

<h3>How it works at a company</h3>
<p>Suppose you are running an OJT backend release review on <strong>cuongthai.com</strong> (Node.js + Express + PostgreSQL — <em>all numbers below are assumed for illustration</em>). A new checkout button lifts conversion from 8.0% (96/1200) to 10.5% (126/1200): the pooled 2-proportion test gives z<sub>0</sub> = 2.1136, P = 0.0346 &lt; 0.05, and the unpooled 95% CI is (+0.18%, +4.82%). Looks great — until your <strong>guardrail audit</strong> runs a Welch t-test on API p95 latency (182 ms vs. 194 ms across n = 40 windows each) and discovers a significant +12 ms regression (t<sub>0</sub> = 2.1313, df = 73, P = 0.0364)! Meanwhile, a teammate tested 12 unadjusted dashboard metrics at α = 0.05, inflating the family-wise false-positive chance to 1 − 0.95<sup>12</sup> = <strong>45.96%</strong> (Bonferroni threshold α* = 0.0042). In real engineering teams, you verify both primary metrics and guardrails with SQL/Python before shipping — and watch out for misleading reports that cherry-pick one metric out of twelve! To go deeper into online experiments and reproducible reports, continue to <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">Statistics &amp; Data Science Lesson 8.3 (A/B test traps)</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-11-2-bao-cao-tai-lap">Lesson 11.2 (Reproducible reports)</a>.</p>
<pre><code class="language-python">import math
from tk import *

# At the Company: Release Audit on cuongthai.com (ALL NUMBERS ASSUMED)
# 1) Checkout button A/B test: Control (n1=1200, conv=96) vs New (n2=1200, conv=126)
n1, x1 = 1200, 96
n2, x2 = 1200, 126
p1, p2 = x1 / n1, x2 / n2
p_pool = (x1 + x2) / (n1 + n2)
z0 = (p2 - p1) / math.sqrt(p_pool * (1 - p_pool) * (1.0 / n1 + 1.0 / n2))
p_val = 2.0 * (1.0 - z_cdf(abs(z0)))
se_ci = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
ci_diff = ((p2 - p1) - z_ppf(0.975) * se_ci, (p2 - p1) + z_ppf(0.975) * se_ci)

# 2) Guardrail metric: API p95 latency regression check (n=40 each, assumed summary)
# Control: x_bar=182 ms, s=22 ms; New: x_bar=194 ms, s=28 ms
m1, s1, k1 = 182.0, 22.0, 40
m2, s2, k2 = 194.0, 28.0, 40
v1, v2 = s1 ** 2 / k1, s2 ** 2 / k2
t0_lat = (m2 - m1) / math.sqrt(v1 + v2)
df_lat = math.floor(((v1 + v2) ** 2) / ((v1 ** 2) / (k1 - 1) + (v2 ** 2) / (k2 - 1)))
p_lat = 2.0 * (1.0 - t_cdf(abs(t0_lat), df_lat))

# 3) Multiple testing / p-hacking audit: 12 independent metrics tested at alpha = 0.05
m_tests = 12
fwer = 1.0 - (1.0 - 0.05) ** m_tests
alpha_bonf = 0.05 / m_tests

print("=== cuongthai.com Release Audit (Assumed Data) ===")
print(f"A/B Conversion: Control={p1:.4f}, New={p2:.4f}, lift={p2-p1:+.4f}")
print(f"2-Prop z-test: z0 = {z0:.4f}, two-sided P-value = {p_val:.4f}")
print(f"95% Unpooled CI for (p_new - p_ctrl): ({ci_diff[0]:.4f}, {ci_diff[1]:.4f})")
print(f"Guardrail Latency (Welch): diff = +{m2-m1:.1f} ms, t0 = {t0_lat:.4f}, df = {df_lat}, P-value = {p_lat:.4f}")
print(f"Multiple-testing risk (12 metrics at alpha=0.05): FWER = {fwer:.4f}, Bonferroni alpha* = {alpha_bonf:.4f}")</code></pre>
<div class="out">=== cuongthai.com Release Audit (Assumed Data) ===
A/B Conversion: Control=0.0800, New=0.1050, lift=+0.0250
2-Prop z-test: z0 = 2.1136, two-sided P-value = 0.0346
95% Unpooled CI for (p_new - p_ctrl): (0.0018, 0.0482)
Guardrail Latency (Welch): diff = +12.0 ms, t0 = 2.1313, df = 73, P-value = 0.0364
Multiple-testing risk (12 metrics at alpha=0.05): FWER = 0.4596, Bonferroni alpha* = 0.0042</div>

<h3>What interviewers will ask</h3>
<ul>
  <li><strong>"Explain what a 95% confidence interval and a P-value of 0.03 actually mean — without textbook jargon."</strong><br>
  <em>Crisp answer:</em> A 95% CI means that if we repeated the sampling procedure many times, roughly 95% of constructed intervals would capture the true fixed parameter μ — it does <em>not</em> mean μ moves randomly with a 95% chance inside this single interval. A P-value of 0.03 means that <em>assuming H<sub>0</sub> is true</em>, a result at least this extreme occurs only 3% of the time by random chance — it is <em>not</em> the probability that H<sub>0</sub> is true.</li>
  <li><strong>"In a two-proportion A/B test, why do we pool p̂ for the hypothesis test but NOT pool it for the confidence interval?"</strong><br>
  <em>Crisp answer:</em> A hypothesis test operates <em>under the null assumption H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> = p</em>, so pooling (X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>) gives the best estimate of that shared rate. A confidence interval makes no assumption that p<sub>1</sub> = p<sub>2</sub>, so each group keeps its own variance p̂<sub>i</sub>(1 − p̂<sub>i</sub>)/n<sub>i</sub>.</li>
  <li><strong>"Your regression has R² = 0.82 and P = 0.001. Can we conclude X causes Y?"</strong><br>
  <em>Crisp answer:</em> No — not from observational data. High R² and low P-value only show a strong linear association that is unlikely to be pure sampling noise; a confounding variable (or reverse causality) could drive both X and Y. Causal claims require randomized experiments or dedicated causal-inference designs.</li>
</ul>

<h3>★ Beyond the syllabus (not examined)</h3>
<p><em>Note: everything in this short section sits outside MAS291's FLM syllabus and will NOT appear on the Final Exam.</em></p>
<p>MAS291 gives you the classical frequentist toolkit built by Gosset (1908), Fisher (1925), and Neyman–Pearson (1933). Once you pass the exam and move into production Data Science or Machine Learning, four modern extensions build directly on top of what you just mastered: (1) <strong>Bootstrap &amp; Permutation Tests</strong> replace normality assumptions with fast computer resampling (see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Statistics &amp; Data Science 4.3</a>); (2) <strong>Multiple-Testing Control</strong> (Bonferroni, Holm, Benjamini–Hochberg FDR) stops dashboards from flagging false positives when testing dozens of metrics (<a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">Statistics &amp; Data Science 5.5</a>); (3) <strong>Bayesian Inference</strong> turns Bayes' theorem from Exercise 1 into full posterior distributions for parameters (<a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes">Math for ML 8.3</a>); and (4) <strong>Regularized &amp; Multi-Feature Regression</strong> extends Chapter 10's OLS line to hundreds of features (<a href="/courses/machine-learning/learn?lessonSlug=ml-6-1-linear-regression">Machine Learning 6.1</a>).</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>4-problem timed rapid-fire drill (budget: 15 minutes on paper, then 5 minutes running <code>15-thuc-hanh.py</code>):</strong></p>
  <ol>
    <li><strong>Task 1 (Ch 2 Bayes):</strong> Node A handles 40% of jobs (5% fail rate); Node B handles 60% (2% fail rate). Given a job failed, find P(Fail) and P(Node A | Fail) on paper first.</li>
    <li><strong>Task 2 (Ch 4 Normal approx ±0.5 CC):</strong> For X ~ Binomial(n = 100, p = 0.30), compute P(X ≥ 36) using the Normal approximation with continuity correction (use boundary 35.5, not 36.0!).</li>
    <li><strong>Task 3 (Ch 8 1-Proportion z-test):</strong> Test H<sub>0</sub>: p = 0.20 vs. H<sub>1</sub>: p &gt; 0.20 at α = 0.05 given n = 160 and x = 40. Compute z<sub>0</sub> using p<sub>0</sub> = 0.20 in the denominator, find the one-sided P-value, and state your decision.</li>
    <li><strong>Task 4 (Ch 10 Regression):</strong> Given n = 14, SS<sub>T</sub> = 500, and r = 0.75, compute R<sup>2</sup>, SS<sub>R</sub>, SS<sub>E</sub>, σ̂<sup>2</sup> (df = 12), and t<sub>0</sub> for testing H<sub>0</sub>: ρ = 0.</li>
    <li>Save and run <code>python3 15-thuc-hanh.py</code> (or <code>py 15-thuc-hanh.py</code>) and verify every single figure against the output below.</li>
  </ol>
  <p><strong>Done when:</strong> All four hand-computed answers match the real Python output below to 4 decimal places (Task 1: <code>0.6250</code>; Task 2: <code>0.1150</code> vs. exact <code>0.1161</code>; Task 3: <code>z0 = 1.5811</code>, <code>P = 0.0569</code> → Fail to reject H<sub>0</sub>; Task 4: <code>MSE = 18.2292</code>, <code>t0 = 3.9279</code>) AND your own Computer Project passes all 7 gates of <code>10-du-an-moc-cuoi.py</code>.</p>
</div>
<pre><code class="language-python">import math
from tk import *

# Practice (15-20 min): 4 Timed Self-Check Problems across Ch 2, 4, 8, 10

# Task 1 (Ch 2 Bayes): Node A (40%, fail 5%), Node B (60%, fail 2%). Find P(Node A | Fail)
p_f = 0.40 * 0.05 + 0.60 * 0.02
p_a_given_f = (0.40 * 0.05) / p_f

# Task 2 (Ch 4 Normal approx to Binomial with CC): n=100, p=0.30, find P(X &gt;= 36)
mu2 = 100 * 0.30
sd2 = math.sqrt(100 * 0.30 * 0.70)
z2_cc = (35.5 - mu2) / sd2
p2_cc = 1.0 - z_cdf(z2_cc)
p2_exact = 1.0 - binom_cdf(35, 100, 0.30)

# Task 3 (Ch 8 1-proportion z-test): H0: p=0.20 vs H1: p&gt;0.20, n=160, x=40, alpha=0.05
p0_3 = 0.20
phat_3 = 40 / 160
z0_3 = (phat_3 - p0_3) / math.sqrt(p0_3 * (1 - p0_3) / 160)
p3_1tail = 1.0 - z_cdf(z0_3)

# Task 4 (Ch 10 Regression): n=14, SST=500, r=0.75 -&gt; SSR, SSE, sigma_hat^2 (df=12), t0(rho=0)
r4 = 0.75
R2_4 = r4 ** 2
SSR_4 = R2_4 * 500.0
SSE_4 = 500.0 - SSR_4
mse_4 = SSE_4 / (14 - 2)
t0_4 = r4 * math.sqrt(14 - 2) / math.sqrt(1 - R2_4)
p4_2tail = 2.0 * (1.0 - t_cdf(abs(t0_4), 12))

print("=== Timed Practice Self-Check Answers ===")
print(f"Task 1 (Bayes): P(Fail) = {p_f:.4f}, P(Node A | Fail) = {p_a_given_f:.4f}")
print(f"Task 2 (Normal approx CC): z = {z2_cc:.4f}, P(X &gt;= 36) approx = {p2_cc:.4f} (Exact Binomial = {p2_exact:.4f})")
print(f"Task 3 (1-Prop test): p_hat = {phat_3:.4f}, z0 = {z0_3:.4f}, one-sided P-value = {p3_1tail:.4f} (Reject? {p3_1tail &lt; 0.05})")
print(f"Task 4 (Regression): R^2 = {R2_4:.4f}, SSR = {SSR_4:.4f}, SSE = {SSE_4:.4f}, MSE = {mse_4:.4f}, t0 = {t0_4:.4f}, P-value = {p4_2tail:.4f}")</code></pre>
<div class="out">=== Timed Practice Self-Check Answers ===
Task 1 (Bayes): P(Fail) = 0.0320, P(Node A | Fail) = 0.6250
Task 2 (Normal approx CC): z = 1.2002, P(X &gt;= 36) approx = 0.1150 (Exact Binomial = 0.1161)
Task 3 (1-Prop test): p_hat = 0.2500, z0 = 1.5811, one-sided P-value = 0.0569 (Reject? False)
Task 4 (Regression): R^2 = 0.5625, SSR = 281.2500, SSE = 218.7500, MSE = 18.2292, t0 = 3.9279, P-value = 0.0020</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Posterior probability P(B<sub>j</sub> | A)</span><span class="v">Updated probability of cause B<sub>j</sub> after observing outcome A, weighted by base-rate priors via Bayes' theorem.</span></div>
  <div class="kv"><span class="k">Continuity correction (±0.5)</span><span class="v">Half-unit boundary shift converting discrete integer counts into continuous areas under the Normal curve.</span></div>
  <div class="kv"><span class="k">Standard error (SE)</span><span class="v">Standard deviation of a sampling distribution (e.g., σ/√n for X̄), shrinking as sample size n grows.</span></div>
  <div class="kv"><span class="k">Type II error (β) &amp; Power (1 − β)</span><span class="v">β is failing to reject a false H<sub>0</sub>; Power = 1 − β is the probability of correctly detecting a true shift.</span></div>
  <div class="kv"><span class="k">Pooled vs. Welch t-test</span><span class="v">Two-sample mean tests assuming equal variances (df = n<sub>1</sub> + n<sub>2</sub> − 2) vs. unequal variances (Welch floor df).</span></div>
  <div class="kv"><span class="k">Pooled vs. unpooled SE (2 proportions)</span><span class="v">Two-proportion tests pool p̂ under H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, whereas confidence intervals keep p̂<sub>1</sub> and p̂<sub>2</sub> separate.</span></div>
  <div class="kv"><span class="k">Coefficient of determination (R²)</span><span class="v">Share of total Y variance explained by linear regression (SS<sub>R</sub>/SS<sub>T</sub> = r² in simple linear regression).</span></div>
  <div class="kv"><span class="k">7-Gate Consistency Audit</span><span class="v">Automated verification ensuring CI midpoints, Welch floor df, residual sums, F<sub>0</sub> = t<sub>0</sub>², and Excel/Python figures match 100%.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Classify the statistical model from English keywords first, lock preconditions (σ known vs. s, one-sided vs. two-sided, with vs. without replacement, unit scaling of λ), and always run a 5-second sanity check before committing to an answer.</li>
  <li>Watch the highest-cost exam traps: V(aX + b) = a²V(X), ±0.5 continuity correction, SE = σ/√n vs. σ, ceiling sample size n, p<sub>0</sub> in 1-proportion test SE, pooled vs. unpooled in 2-proportion problems, and df = n − 2 in regression.</li>
  <li>Small assumption changes matter: Exercise 7A proves that pooled t (P = 0.0445) and Welch t (P = 0.0502) can reach opposite verdicts at α = 0.05 on the exact same numbers — always read whether equal variances are assumed.</li>
  <li>Under tight 60-minute FE pacing, the 3-Pass strategy (quick → standard → heavy) nearly doubles the simulated probability of scoring ≥ 8.0/10 compared to grinding linearly from Question 1 to 50.</li>
  <li>For your Computer Project (15%, sessions 57–59), run the 7-gate consistency auditor on your own secondary dataset, keep live Excel formulas, state observational limitations honestly, and rehearse live Q&amp;A (≥ 50% of project marks).</li>
  <li>Ready for the final self-test? Proceed to <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-8-quiz">Lesson R.8 (Final comprehensive quiz)</a> and practice real past papers in the <a href="/exam?course=MAS291&amp;kind=FE">MAS291 Exam Room</a>.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291&amp;kind=FE">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 Exam Room — Timed Final Exam Practice</span><span class="lc-sub">Practice full 50-question, 60-minute MAS291 Final Exam papers to drill your 3-pass pacing before exam day.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Lesson A.2 — Computer Project from A to Z</span><span class="lc-sub">Review secondary-data criteria, Excel Data Analysis ToolPak mapping, slide structure, and defence Q&amp;A scripts.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Docs — statistics module</span><span class="lc-sub">Reference for mean, variance (sample n−1), pvariance, quantiles(method="exclusive"), and NormalDist.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Authoritative engineering statistics reference covering EDA, distributions, intervals, hypothesis testing, and regression.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-12-1-cau-hoi-thong-ke">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Lesson 12.1: Statistical Interview Questions</span><span class="lc-sub">Go deeper after MAS291: turn P-values, A/B testing, and regression diagnostics into strong internship and job interview answers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 12 · Bài R.7 · Đề luyện tổng hợp &amp; Mốc dự án cuối (10/10)</span>
<h2>Đưa toàn bộ kiến thức MAS291 vào áp lực phòng thi — tám bài luyện tổng hợp có lời giải kiểm bằng Python và Mốc dự án cuối hoàn thiện báo cáo</h2>
<p class="lead">Bài lab tổng kết này ghép trọn mọi chiến thuật đã học ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-5-cach-lam-pt">Bài R.5 (Cách làm Progress Test)</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">Bài R.6 (Cách làm Final Exam)</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Bài A.2 (Computer Project từ A đến Z)</a>. Bạn sẽ giải trọn một đề luyện 8 bài phủ đủ 10 chương (Montgomery Chương 1–4 và 6–11, FLM buổi 1–60, CLO1–CLO9) rồi đóng gói, chạy bộ kiểm toán tự động 7 cổng và tổng duyệt bảo vệ cho dự án Computer Project.</p>

<div class="callout ok">
  <p><strong>Cách học để thu được tối đa từ bài lab này:</strong> Hãy coi Bài 1–8 như một buổi tổng duyệt thi thật — tự giải trên giấy trước với máy tính cầm tay và bảng tra z/t Montgomery, áp dụng đúng chiến lược 3 lượt ở Bài R.6, chỉ mở phần Lời giải tham khảo sau khi đã chốt đáp số. Sau đó chạy bộ kiểm toán 7 cổng ở Mốc dự án cuối trên chính bộ dữ liệu của bạn trước khi nộp báo cáo Computer Project.</p>
</div>

<h3>0. Cách giải một đề tổng hợp MAS291 — quy trình 4 bước và cây quyết định xuyên môn</h3>
<p>Ở đề thi cuối kỳ Final Exam 50 câu trong 60 phút (chiếm 35% điểm, cổng cứng FE ≥ 4.0, tổng kết ≥ 5.0 và mọi thành phần đánh giá phải &gt; 0 theo syllabus FLM sylID 13136) hay ba bài Progress Test 15 câu trong 30 phút (tổng 30% qua PT1–PT3), sinh viên hiếm khi mất điểm vì bấm máy sai. Gần như mọi câu mất điểm đều do <strong>chọn nhầm mô hình trong 10 giây đầu</strong>: lấy z thay vì t, quên hiệu chỉnh liên tục ±0.5, dùng σ thay vì σ/√n, hay gộp/không gộp sai số chuẩn ngược nhau. Nhớ quy ước lệch một đơn vị chương giữa web và giáo trình Montgomery từ Thống kê mô tả trở đi: Chương 5 web = Montgomery Ch 6, Ch 6 = M-Ch 7, Ch 7 = M-Ch 8, Ch 8 = M-Ch 9, Ch 9 = M-Ch 10, Ch 10 = M-Ch 11. Các mục ngoài FLM (Montgomery 8.3, 9.4, 10.3–10.5, 11.5–11.7) không ra trong đề FE. Nếu thấy ký hiệu lạ, cứ đọc thành lời: Σ đọc là "xích-ma" (cộng hết lại), μ đọc là "muy" (trung bình tổng thể), σ đọc là "xích-ma nhỏ" (độ lệch chuẩn tổng thể), x̄ đọc là "x ngang" (trung bình mẫu), p̂ đọc là "p mũ" (tỷ lệ mẫu), ν đọc là "nuy" (bậc tự do df).</p>

<p><strong>Liên tưởng đời thường:</strong> Giải một đề tổng hợp MAS291 giống hệt trực on-call xử lý hàng đợi 50 ticket sự cố trên hệ thống backend. Không ai lao vào tính 20 dòng trước khi phân loại sự cố (xác suất, phân phối, ước lượng, kiểm định hay hồi quy), kiểm tra điều kiện tiên quyết (có biết σ không? rút có hoàn lại hay không hoàn lại? cỡ mẫu n đủ lớn chưa?), và chạy kiểm tra nhanh 5 giây trên kết quả (xác suất có nằm trong [0, 1] không? khoảng tin cậy có lấy x̄ làm trung điểm không?).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Phân loại dạng câu</span><span class="lz-d">Quét cụm từ khoá tiếng Anh trong đề để chốt chương ngay trong 10 giây: Bayes, PMF rời rạc, PDF/Chuẩn/Mũ, mô tả/IQR, CLT, KTC, Kiểm định, Hai mẫu hay Hồi quy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khoá điều kiện &amp; tham số</span><span class="lz-d">Kiểm tra: biết σ hay chỉ có s? một phía hay hai phía? rút có hoàn lại hay không? λ có cần đổi đơn vị thời gian? bậc tự do là n − 1, n<sub>1</sub> + n<sub>2</sub> − 2, làm tròn xuống Welch hay n − 2?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thay số sạch sẽ</span><span class="lz-d">Viết công thức một lần, thay từng số kèm đơn vị, giữ từ 4 chữ số thập phân ở bước trung gian và dùng đúng hằng số z hoặc t in sẵn cuối câu đề.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tự kiểm 5 giây</span><span class="lz-d">Kiểm xác suất ∈ [0, 1], phương sai ≥ 0, trung điểm KTC bằng x̄ hoặc p̂, s<sub>p</sub> gộp nằm giữa s<sub>1</sub> và s<sub>2</sub>, và |r| ≤ 1 cùng dấu với β̂<sub>1</sub>.</span></div>
</div>

<h4>Radar từ khoá tiếng Anh xuyên suốt cả 10 chương</h4>
<p>Đề thi MAS291 viết hoàn toàn bằng tiếng Anh; chỉ cần bắt đúng cụm từ báo hiệu là bạn khoá được công thức dưới 10 giây (xem thêm <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-bo-cong-thuc">Bài R.1</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">Bài R.6</a>):</p>
<table>
  <thead><tr><th>Cụm từ tiếng Anh trong đề</th><th>Chương / Montgomery</th><th>Mô hình &amp; họ công thức đúng</th><th>Phương án nhiễu kinh điển</th></tr></thead>
  <tbody>
    <tr><td>"given that … was defective, find probability it came from …" (biết sản phẩm lỗi, xác suất do …)</td><td>Ch 2 (M-2.7)</td><td>Định lý Bayes P(B<sub>j</sub> | A)</td><td>Quên nhân tỉ lệ nền P(B<sub>j</sub>) hoặc chỉ lấy tích P(B<sub>j</sub> ∩ A)</td></tr>
    <tr><td>"without replacement from a batch of N containing K …" (rút không hoàn lại)</td><td>Ch 3 (M-3.8)</td><td>Siêu bội C(K,x)C(N−K,n−x)/C(N,n)</td><td>Dùng Nhị thức khi n/N không nhỏ; quên hệ số hiệu chỉnh trong V(X)</td></tr>
    <tr><td>"average rate λ per hour … in a 10-minute interval" (tốc độ theo giờ, hỏi 10 phút)</td><td>Ch 3 (M-3.9)</td><td>Poisson đổi đơn vị λ<sub>mới</sub> = λ·(t<sub>mới</sub>/t<sub>cũ</sub>)</td><td>Giữ nguyên λ theo giờ, hoặc nhầm P(X &lt; 2) với P(X ≤ 2)</td></tr>
    <tr><td>"use normal distribution to approximate …" (xấp xỉ chuẩn)</td><td>Ch 4 (M-4.6)</td><td>Xấp xỉ chuẩn Nhị thức/Poisson có ±0.5 CC</td><td>Bỏ quên hiệu chỉnh liên tục ±0.5 hoặc dịch nhầm chiều</td></tr>
    <tr><td>"exponential with mean μ … still working after t" (phân phối mũ, trung bình μ)</td><td>Ch 4 (M-4.8)</td><td>λ = 1/μ, P(T &gt; t) = e<sup>−λt</sup>, không nhớ</td><td>Thay thẳng μ làm λ thay vì lấy nghịch đảo 1/μ</td></tr>
    <tr><td>"probability that the sample mean X̄ exceeds …" (xác suất trung bình mẫu vượt …)</td><td>Ch 6 (M-7.2)</td><td>CLT: Z = (X̄ − μ) / (σ/√n)</td><td>Chia cho σ thay vì sai số chuẩn σ/√n</td></tr>
    <tr><td>"95% CI … sample standard deviation s …" / "how large n" (KTC / cỡ mẫu)</td><td>Ch 7 (M-8.1, 8.2, 8.4)</td><td>t<sub>α/2,n−1</sub> khi chưa biết σ; làm tròn LÊN ceil(n)</td><td>Dùng z = 1.96 khi chưa biết σ; làm tròn xuống cỡ mẫu n</td></tr>
    <tr><td>"is it reasonable to conclude … exceeds / differs from" (có đủ bằng chứng vượt / khác)</td><td>Ch 8 (M-9.1–9.5)</td><td>Một phía (&gt;/&lt;) vs hai phía (≠); kiểm định 1 tỷ lệ dùng p<sub>0</sub> ở SE</td><td>Quên nhân 2 cho P-value hai phía; dùng p̂ ở mẫu số kiểm định</td></tr>
    <tr><td>"assume equal variances" vs. "do not assume equal variances" (phương sai bằng nhau hay không)</td><td>Ch 9 (M-10.2, 10.6)</td><td>t gộp (df = n<sub>1</sub>+n<sub>2</sub>−2) vs Welch (làm tròn xuống df); 2 tỷ lệ: kiểm định gộp / KTC không gộp</td><td>Dùng SE không gộp khi kiểm định 2 tỷ lệ, hoặc dùng SE gộp trong KTC</td></tr>
    <tr><td>"regression line, R², test slope, correlation r" (hồi quy, R², kiểm định hệ số góc, r)</td><td>Ch 10 (M-11.2–11.4, 11.8)</td><td>df = n − 2, σ̂² = SS<sub>E</sub>/(n−2), SS<sub>R</sub> = r²·SS<sub>T</sub>, F<sub>0</sub> = t<sub>0</sub>²</td><td>Chia SS<sub>E</sub> cho n − 1; quên bình phương r khi tính R²</td></tr>
  </tbody>
</table>

<h4>Bản đồ chọn công thức 5 nhánh phủ cả môn MAS291</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Xác suất &amp; Phân phối rời rạc (Ch 2–3 · PT1)</div><div class="lz-nsub">Biến cố &amp; Bayes (M-2.3–2.7) → n phép thử cố định có hoàn lại = Nhị thức (M-3.6) · Không hoàn lại = Siêu bội (M-3.8) · Chờ thành công thứ 1/r = Hình học/Nhị thức âm (M-3.7) · Đếm sự kiện hiếm theo khoảng = Poisson (M-3.9).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phân phối liên tục, Mô tả &amp; Phân phối mẫu (Ch 4–6 · PT2)</div><div class="lz-nsub">Diện tích mật độ ∫f(x)dx = 1 (M-4.1) · Chuẩn z = (x−μ)/σ &amp; ±0.5 CC (M-4.6) · Thời gian chờ = Mũ λ = 1/μ (M-4.8) · s² chia n − 1 &amp; ngoại lai rào 1.5·IQR (M-6.1, 6.4) · Trung bình mẫu dùng SE = σ/√n (M-7.2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ước lượng &amp; Kiểm định một mẫu (Ch 7–8 · PT3)</div><div class="lz-nsub">Trung bình biết σ → z (M-8.1, 9.2) · Trung bình chưa biết σ → t với df = n − 1 (M-8.2, 9.3) · Tỷ lệ mẫu lớn → z dùng p̂ ở KTC (M-8.4) nhưng dùng p<sub>0</sub> ở kiểm định H<sub>0</sub> (M-9.5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Suy luận hai mẫu (Ch 9 · PT3)</div><div class="lz-nsub">Biết σ<sub>1</sub>, σ<sub>2</sub> → z (M-10.1) · Chưa biết, bằng nhau → t gộp df = n<sub>1</sub>+n<sub>2</sub>−2 · Chưa biết, không bằng nhau → t Welch làm tròn xuống df (M-10.2) · Hai tỷ lệ → gộp p̂ khi kiểm định, không gộp khi lập KTC (M-10.6).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hồi quy tuyến tính đơn &amp; Tương quan (Ch 10 · PT3)</div><div class="lz-nsub">β̂<sub>1</sub> = S<sub>xy</sub>/S<sub>xx</sub>, β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄ · σ̂² = SS<sub>E</sub>/(n−2) · R² = r² = SS<sub>R</sub>/SS<sub>T</sub> · t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) và F<sub>0</sub> = t<sub>0</sub>² với df = n − 2 (M-11.2–11.4, 11.8).</div></div></div>
</div>

<h4>Bốn khối công thức tần suất cao nhất toàn khoá (đúng quy ước Montgomery &amp; Runger)</h4>
<div class="formula"><span class="lbl">Định lý Bayes &amp; Biến đổi tuyến tính (M-2.7, M-3.4)</span>P(B<sub>j</sub> | A) = [P(B<sub>j</sub>) · P(A | B<sub>j</sub>)] / [Σ<sub>i</sub> P(B<sub>i</sub>) · P(A | B<sub>i</sub>)]<br>E(aX + b) = a · E(X) + b &nbsp;·&nbsp; V(aX + b) = a<sup>2</sup> · V(X)</div>
<p><strong>Điều kiện áp dụng:</strong> B<sub>1</sub>, …, B<sub>k</sub> phải tạo thành một phân hoạch xung khắc đầy đủ với P(A) &gt; 0. Với biến đổi tuyến tính, a và b là hằng số — cộng thêm b chỉ dịch chuyển trung bình mà không đổi độ phân tán, còn nhân a sẽ kéo phương sai theo a<sup>2</sup>.</p>

<div class="formula"><span class="lbl">CLT, Khoảng tin cậy t &amp; Cỡ mẫu tỷ lệ (M-7.2, M-8.2, M-8.4)</span>Z = (X̄ − μ) / (σ / √n) &nbsp;·&nbsp; KTC (chưa biết σ): x̄ ± t<sub>α/2, n−1</sub> · (s / √n)<br>Cỡ mẫu cho tỷ lệ: n = ⌈ (z<sub>α/2</sub> / E)<sup>2</sup> · p(1 − p) ⌉ &nbsp;(không biết p thì lấy p = 0.5)</div>
<p><strong>Điều kiện áp dụng:</strong> CLT đúng tuyệt đối với mọi n nếu tổng thể chuẩn, hoặc xấp xỉ khi n ≥ 30. KTC t cần tổng thể chuẩn (hoặc n lớn) khi chưa biết σ. Cỡ mẫu n <em>luôn làm tròn LÊN</em> (ký hiệu trần ⌈·⌉) để biên sai số không bao giờ vượt quá E.</p>

<div class="formula"><span class="lbl">Kiểm định 1 tỷ lệ &amp; Suy luận hai mẫu t / hai tỷ lệ (M-9.5, M-10.2, M-10.6)</span>Kiểm định 1 tỷ lệ: z<sub>0</sub> = (p̂ − p<sub>0</sub>) / √(p<sub>0</sub>(1 − p<sub>0</sub>) / n)<br>Hai trung bình t gộp: s<sub>p</sub><sup>2</sup> = [(n<sub>1</sub> − 1)s<sub>1</sub><sup>2</sup> + (n<sub>2</sub> − 1)s<sub>2</sub><sup>2</sup>] / (n<sub>1</sub> + n<sub>2</sub> − 2), &nbsp;df = n<sub>1</sub> + n<sub>2</sub> − 2<br>Kiểm định 2 tỷ lệ (H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>): z<sub>0</sub> = (p̂<sub>1</sub> − p̂<sub>2</sub>) / √(p̂(1 − p̂)(1/n<sub>1</sub> + 1/n<sub>2</sub>)), &nbsp;p̂ = (X<sub>1</sub> + X<sub>2</sub>) / (n<sub>1</sub> + n<sub>2</sub>)</div>
<p><strong>Điều kiện áp dụng:</strong> Kiểm định z cho tỷ lệ cần mẫu lớn (np<sub>0</sub> ≥ 5 và n(1 − p<sub>0</sub>) ≥ 5, hoặc n<sub>i</sub>p̂ ≥ 5 và n<sub>i</sub>(1 − p̂) ≥ 5). Kiểm định t gộp cần hai mẫu độc lập từ tổng thể chuẩn có phương sai bằng nhau σ<sub>1</sub><sup>2</sup> = σ<sub>2</sub><sup>2</sup>; không có giả định này thì dùng Welch t và làm tròn <em>xuống</em> bậc tự do (floor) đúng Montgomery 10.2.</p>

<div class="formula"><span class="lbl">Hồi quy tuyến tính đơn &amp; Tương quan (M-11.2, M-11.3, M-11.4, M-11.8)</span>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub>, &nbsp;β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄ &nbsp;·&nbsp; σ̂<sup>2</sup> = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) &nbsp;·&nbsp; R<sup>2</sup> = r<sup>2</sup> = SS<sub>R</sub> / SS<sub>T</sub><br>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>) với se(β̂<sub>1</sub>) = √(σ̂<sup>2</sup> / S<sub>xx</sub>), &nbsp;df = n − 2 &nbsp;·&nbsp; F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = [t<sub>0</sub>(β<sub>1</sub> = 0)]<sup>2</sup></div>
<p><strong>Điều kiện áp dụng:</strong> Sai số ε<sub>i</sub> độc lập, cùng phân phối N(0, σ<sup>2</sup>) quanh đường thẳng β<sub>0</sub> + β<sub>1</sub>x. Luôn kiểm tra miền nội suy [x<sub>min</sub>, x<sub>max</sub>] trước khi dự báo ŷ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm ký hiệu bảng tra Montgomery z<sub>α</sub> và t<sub>α,ν</sub> là diện tích đuôi trái.</strong> Trong sách Montgomery &amp; Runger, bảng chuẩn tắc cho Φ(z) = P(Z ≤ z) là diện tích ĐUÔI TRÁI, nhưng ký hiệu giá trị tới hạn z<sub>α</sub> và t<sub>α,ν</sub> luôn là điểm có diện tích α ở ĐUÔI PHẢI: P(Z &gt; z<sub>α</sub>) = α. Vì vậy KTC 95% hai phía hay kiểm định hai phía mức α = 0.05 phải chia đôi thành hai đuôi 0.025 và dùng z<sub>0.025</sub> = 1.960 hoặc t<sub>0.025,df</sub> — tuyệt đối không lấy z<sub>0.05</sub> = 1.645!</p></div>

<h3>1. Bản đồ 8 bài luyện tổng hợp</h3>
<p>Bộ đề luyện bên dưới phủ kín toàn bộ 10 chương và cả 9 CLO của syllabus, đi từ nền tảng PT1 sang tính toán PT2/PT3 và chốt bằng một bài tiếng Anh dài tổng hợp đúng kiểu ~10% câu vận dụng ABET a2 trong Final Exam:</p>
<table>
  <thead><tr><th>Bài</th><th>Chương &amp; Montgomery</th><th>Kỳ thi</th><th>Mục tiêu giờ</th><th>Kỹ năng cốt lõi được rèn</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Ch 1–2 (M-1.2, 2.3–2.7)</td><td>PT1 / FE</td><td>6 phút</td><td>Tham số vs thống kê, loại nghiên cứu, quy tắc cộng/De Morgan, độc lập, toàn phần &amp; Bayes</td></tr>
    <tr><td>2</td><td>Ch 3 (M-3.3, 3.4, 3.8, 3.9)</td><td>PT1 / FE</td><td>7 phút</td><td>Tìm hằng số c của PMF, E(aX+b)/V(aX+b), Siêu bội vs Nhị thức, Poisson đổi đơn vị &amp; &lt; vs ≤</td></tr>
    <tr><td>3</td><td>Ch 4 (M-4.1–4.3, 4.6, 4.8)</td><td>PT2 / FE</td><td>9 phút</td><td>PDF/CDF/trung vị liên tục, Chuẩn xuôi &amp; ngược, Xấp xỉ chuẩn ±0.5 CC, Phân phối Mũ không nhớ</td></tr>
    <tr><td>4</td><td>Ch 5–6 (M-6.1, 6.4, 7.2)</td><td>PT2 / FE</td><td>8 phút</td><td>Phương sai mẫu s² (n−1), tứ phân vị Montgomery &amp; ngoại lai 1.5·IQR, CLT cho X̄ và X̄<sub>1</sub> − X̄<sub>2</sub></td></tr>
    <tr><td>5</td><td>Ch 7 (M-8.1, 8.2, 8.4)</td><td>PT3 / FE</td><td>8 phút</td><td>KTC z, KTC t (hai phía &amp; cận trên một phía), KTC 98% tỷ lệ, cỡ mẫu làm tròn lên</td></tr>
    <tr><td>6</td><td>Ch 8 (M-9.1–9.3, 9.5)</td><td>PT3 / FE</td><td>9 phút</td><td>Đặt H<sub>0</sub>/H<sub>1</sub>, Sai lầm loại II β &amp; Lực 1 − β, kiểm định t 1 mẫu (chặn khoảng P), kiểm định 1 tỷ lệ</td></tr>
    <tr><td>7</td><td>Ch 9–10 (M-10.2, 10.6, 11.2–11.8)</td><td>PT3 / FE</td><td>12 phút</td><td>t gộp vs Welch (lật ngược kết luận!), 2 tỷ lệ gộp vs không gộp, hồi quy đơn từ 5 tổng</td></tr>
    <tr><td>8</td><td>Cả Ch 2, 4, 6–8, 10 (ABET a2)</td><td>FE Tổng</td><td>12 phút</td><td>Đề tiếng Anh dài nối 4 phần: Bayes → Chuẩn/CLT → KTC &amp; kiểm định t → Hồi quy</td></tr>
  </tbody>
</table>

<h3>2. Mã khởi đầu: bộ đồ nghề kiểm đáp án cả môn bằng Python thuần</h3>
<p>Mọi chương trình trong khoá chỉ dùng <strong>thư viện chuẩn Python 3</strong> (<code>math</code>, <code>statistics</code>, <code>random</code>) kèm tệp hỗ trợ <code>tk.py</code> (đã đối chiếu khớp bảng tra z, t, χ² Montgomery). Hãy lưu đoạn mã sau cạnh tệp <code>tk.py</code> dưới tên <code>01-khoi-dau.py</code> rồi chạy <code>python3 01-khoi-dau.py</code> (Mac/Linux) hoặc <code>py 01-khoi-dau.py</code> (Windows) để kiểm tra máy chạy trơn trước khi làm bài.</p>
<pre><code class="language-python">import math
from statistics import mean, median, stdev, variance, quantiles
from tk import *


def bayes_posterior(priors, likelihoods):
    joints = [p * l for p, l in zip(priors, likelihoods)]
    total = sum(joints)
    return total, [j / total for j in joints]


def montgomery_outliers(data):
    q1, med, q3 = quantiles(data, n=4, method="exclusive")
    iqr = q3 - q1
    lo, hi = q1 - 1.5 * iqr, q3 + 1.5 * iqr
    outs = [x for x in data if x &lt; lo or x &gt; hi]
    return q1, med, q3, iqr, lo, hi, outs


def ci_mean_t(xbar, s, n, alpha=0.05):
    df = n - 1
    t_crit = t_ppf(1 - alpha / 2, df)
    me = t_crit * s / math.sqrt(n)
    return df, t_crit, me, xbar - me, xbar + me


def ols_fit(xs, ys):
    n = len(xs)
    xb, yb = mean(xs), mean(ys)
    sxx = sum((x - xb) ** 2 for x in xs)
    syy = sum((y - yb) ** 2 for y in ys)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    ssr = b1 * sxy
    sse = syy - ssr
    mse = sse / (n - 2)
    r = sxy / math.sqrt(sxx * syy)
    se_b1 = math.sqrt(mse / sxx)
    t0 = b1 / se_b1
    p_val = 2 * (1 - t_cdf(abs(t0), n - 2))
    return {
        "n": n, "b0": b0, "b1": b1, "r": r, "r2": r ** 2,
        "mse": mse, "se_b1": se_b1, "t0": t0, "f0": t0 ** 2, "p_val": p_val,
    }


print("=== MAS291 Starter Toolkit Self-Check ===")
tot, posts = bayes_posterior([0.5, 0.3, 0.2], [0.012, 0.025, 0.040])
print(f"Bayes P(E) = {tot:.4f}, P(S3|E) = {posts[2]:.4f}")

sample = [42, 48, 51, 53, 55, 58, 60, 64, 96]
q1, med, q3, iqr, lo, hi, outs = montgomery_outliers(sample)
print(f"Q1 = {q1:.2f}, Median = {med:.2f}, Q3 = {q3:.2f}, IQR = {iqr:.2f}, Outliers = {outs}")

df, tc, me, l, u = ci_mean_t(48.5, 6.4, 16, 0.05)
print(f"95% t-CI (df={df}, t={tc:.4f}): ({l:.4f}, {u:.4f}), width = {2*me:.4f}")

fit = ols_fit([2, 4, 6, 8, 10], [5.1, 8.9, 13.2, 16.8, 21.0])
print(f"OLS: y_hat = {fit['b0']:.4f} + {fit['b1']:.4f}x, R^2 = {fit['r2']:.4f}, t0 = {fit['t0']:.4f}, p = {fit['p_val']:.6f}")</code></pre>
<div class="out">=== MAS291 Starter Toolkit Self-Check ===
Bayes P(E) = 0.0215, P(S3|E) = 0.3721
Q1 = 49.50, Median = 55.00, Q3 = 62.00, IQR = 12.50, Outliers = [96]
95% t-CI (df=15, t=2.1314): (45.0897, 51.9103), width = 6.8206
OLS: y_hat = 1.0900 + 1.9850x, R^2 = 0.9994, t0 = 72.0826, p = 0.000006</div>

<h3>3. Tám bài luyện tổng hợp</h3>

<h3>Bài 1 — Nền tảng thống kê, đại số biến cố, độc lập và Định lý Bayes (Montgomery 1.2, 2.3–2.7 · xem bài 1.2, 2.4–2.7)</h3>
<p><strong>Phần A (Khái niệm):</strong> Một đội phần mềm muốn đánh giá xem chỉ mục tìm kiếm mới có làm giảm thời gian tải trang trên toàn bộ 120,000 lượt truy cập mỗi ngày hay không. (1) Họ phân ngẫu nhiên 4,000 người dùng vào chỉ mục mới và 4,000 người dùng vào chỉ mục cũ rồi ghi nhận thời gian tải. Đây là <em>nghiên cứu hồi cứu (retrospective study)</em>, <em>nghiên cứu quan sát (observational study)</em> hay <em>thí nghiệm thiết kế (designed experiment)</em>? (2) Thời gian tải trung bình tính từ 4,000 người dùng nhóm chỉ mục mới là 184 ms. Con số 184 ms là <em>tham số (parameter)</em> hay <em>thống kê (statistic)</em>?</p>
<p><strong>Phần B (Quy tắc biến cố):</strong> Trên bảng giám sát triển khai (số giả định), cảnh báo A bật ở 42% lượt deploy, cảnh báo B bật ở 35% lượt deploy, và cả hai cùng bật ở 14%. Tính (1) P(A ∪ B), (2) P(A' ∩ B'), (3) P(A | B), và (4) kết luận A và B có độc lập không.</p>
<p><strong>Phần C (Xác suất toàn phần &amp; Bayes):</strong> Một API gateway điều hướng lưu lượng qua 3 microservice (số giả định): S1 gánh 50% request với tỉ lệ lỗi 1.2%; S2 gánh 30% với tỉ lệ lỗi 2.5%; S3 gánh 20% với tỉ lệ lỗi 4.0%. (1) Tính xác suất chung một request bị lỗi P(Error). (2) Biết một request bị lỗi, tính xác suất nó đi qua S3, tức P(S3 | Error). (3) Biết một request thành công (OK), tính P(S1 | OK).</p>

<h3>Bài 2 — Phân phối rời rạc: PMF/CDF, biến đổi tuyến tính, Siêu bội vs Nhị thức và Poisson đổi đơn vị (Montgomery 3.3–3.4, 3.8–3.9 · xem bài 3.3–3.8)</h3>
<p><strong>Phần A:</strong> Biến ngẫu nhiên rời rạc X có hàm khối xác suất PMF f(x) = c(x + 1) với x ∈ {0, 1, 2, 3}. (1) Tìm hằng số c. (2) Tính P(1 ≤ X &lt; 3). (3) Tính E(X) và V(X). (4) Tính E(4X − 3) và V(4X − 3).</p>
<p><strong>Phần B:</strong> Một lô N = 25 ổ SSD máy chủ có K = 6 ổ lỗi. Kỹ thuật viên rút ngẫu nhiên n = 5 ổ <em>không hoàn lại (without replacement)</em>. (1) Tính xác suất chính xác để có đúng 2 ổ lỗi, cùng E(X) và V(X). (2) So sánh với xấp xỉ Nhị thức B(5, 6/25) và giải thích vì sao hai kết quả lệch nhau rõ ở đây.</p>
<p><strong>Phần C:</strong> Một API gateway ghi nhận lỗi timeout theo quá trình Poisson với tốc độ trung bình 18 lỗi mỗi giờ (số giả định). Trong một cửa sổ <strong>10 phút</strong> chọn ngẫu nhiên, hãy tính (1) tham số λ đã đổi đơn vị, (2) P(X &lt; 2), và (3) P(X ≥ 2).</p>

<h3>Bài 3 — Phân phối liên tục: PDF/CDF, Chuẩn xuôi &amp; ngược, Xấp xỉ chuẩn ±0.5 và Phân phối Mũ (Montgomery 4.1–4.3, 4.6, 4.8 · xem bài 4.4–4.9)</h3>
<p><strong>Phần A:</strong> Biến ngẫu nhiên liên tục X có hàm mật độ PDF f(x) = c·x trên đoạn 0 ≤ x ≤ 4 (và bằng 0 ngoài đoạn đó). Tìm (1) hằng số c, (2) hàm CDF F(x) và P(1 &lt; X ≤ 3), (3) E(X) và V(X), và (4) trung vị m thoả F(m) = 0.5.</p>
<p><strong>Phần B:</strong> Thời lượng pin laptop tuân theo phân phối chuẩn với μ = 640 phút và σ = 40 phút. (1) Tính P(600 &lt; X &lt; 700). (2) Tìm phân vị thứ 90 (chỉ 10% pin bền hơn mốc này) và phân vị thứ 15. (Cho Φ(1.50) = 0.9332, Φ(−1.00) = 0.1587, z<sub>0.10</sub> ≈ 1.2816, z<sub>0.15</sub> ≈ 1.0364; ghi rõ độ lệch nếu tra bảng z 2 chữ số 1.28 và −1.04.)</p>
<p><strong>Phần C:</strong> Trong một đợt kiểm thử hỗ trợ kỹ thuật, 20% ticket phải chuyển lên tuyến 2 (Tier-2). Trong n = 200 ticket độc lập, kiểm tra điều kiện áp dụng rồi dùng xấp xỉ chuẩn <em>có hiệu chỉnh liên tục (continuity correction)</em> để tính P(35 &lt; X ≤ 48). Đối chiếu với đáp số Nhị thức chính xác và đáp số bẫy khi quên ±0.5.</p>
<p><strong>Phần D:</strong> Thời gian giữa hai webhook cảnh báo liên tiếp tuân theo phân phối Mũ với <em>trung bình (mean)</em> bằng 12 phút. Tìm (1) tham số cường độ λ, (2) P(T &gt; 15), và (3) P(T &gt; 25 | T &gt; 10).</p>

<h3>Bài 4 — Thống kê mô tả, ngoại lai 1.5·IQR và Phân phối mẫu / CLT (Montgomery 6.1, 6.4, 7.2 · xem bài 5.3, 5.5, 6.4)</h3>
<p><strong>Phần A:</strong> Ghi nhận thời gian build CI/CD (giây, số giả định) của 9 lần chạy đã xếp tăng dần: <code>42, 48, 51, 53, 55, 58, 60, 64, 96</code>. (1) Tính trung bình mẫu x̄, phương sai mẫu s<sup>2</sup> (chia n − 1) và độ lệch chuẩn mẫu s. (2) Tìm Q<sub>1</sub>, trung vị, Q<sub>3</sub> và IQR theo quy ước vị trí (n + 1)/4 của Montgomery. (3) Tính rào ngoại lai 1.5·IQR và rào cực 3·IQR, chỉ ra giá trị ngoại lai, rồi so sánh x̄ với trung vị trước và sau khi bỏ giá trị ngoại lai.</p>
<p><strong>Phần B:</strong> (1) Thời gian phản hồi một dịch vụ có μ = 180 ms và σ = 24 ms. Với mẫu ngẫu nhiên n = 36 request, tính sai số chuẩn SE(X̄), tính P(X̄ &gt; 187), và tìm ngưỡng c mà chỉ 5% trung bình mẫu vượt qua (z<sub>0.05</sub> = 1.645). (2) Hai máy độc lập sản xuất thanh kim loại chuẩn: Máy A có μ<sub>1</sub> = 52.0 mm, σ<sub>1</sub> = 4.0 mm (n<sub>1</sub> = 16); Máy B có μ<sub>2</sub> = 50.0 mm, σ<sub>2</sub> = 3.0 mm (n<sub>2</sub> = 9). Tính P(X̄<sub>1</sub> − X̄<sub>2</sub> &gt; 4.5).</p>

<h3>Bài 5 — Khoảng tin cậy (z, t, tỷ lệ) và chọn cỡ mẫu làm tròn lên (Montgomery 8.1, 8.2, 8.4 · xem bài 7.3–7.5)</h3>
<p><strong>Phần A (Biết σ):</strong> Mẫu n = 25 mẫu bê tông cho x̄ = 82.4 MPa từ tổng thể chuẩn đã biết σ = 6.0 MPa. Dựng (1) KTC 95% hai phía kèm kiểm tra trung điểm và độ rộng, và (2) KTC 99% hai phía.</p>
<p><strong>Phần B (Chưa biết σ):</strong> Mẫu n = 16 số đo cảm biến từ tổng thể chuẩn cho x̄ = 48.5 đơn vị và s = 6.4 đơn vị. Dựng (1) KTC 95% hai phía theo t (df = 15, t<sub>0.025,15</sub> = 2.131) và chỉ ra khoảng bẫy quá hẹp nếu dùng nhầm z = 1.96, và (2) <em>cận trên tin cậy 95% một phía (one-sided upper confidence bound)</em> cho μ (t<sub>0.05,15</sub> = 1.753).</p>
<p><strong>Phần C (Tỷ lệ &amp; cỡ mẫu):</strong> Khảo sát n = 400 sinh viên thấy x = 148 thích chế độ nền tối (dark mode) trên cổng học tập. (1) Dựng KTC 98% hai phía cho p (z<sub>0.01</sub> = 2.326). (2) Cần khảo sát tối thiểu bao nhiêu sinh viên để ước lượng p với biên sai số E = 0.03 ở độ tin cậy 95% (z<sub>0.025</sub> = 1.96), trong cả hai trường hợp: (i) chưa có ước lượng sơ bộ (trường hợp xấu nhất p = 0.5) và (ii) dùng mẫu thử p̂ = 0.37?</p>

<h3>Bài 6 — Kiểm định giả thuyết: Sai lầm loại II β &amp; Lực 1 − β, kiểm định t 1 mẫu và kiểm định 1 tỷ lệ (Montgomery 9.1–9.3, 9.5 · xem bài 8.2–8.5)</h3>
<p><strong>Phần A (β và Lực kiểm định):</strong> Dây chuyền đóng gói kiểm định H<sub>0</sub>: μ = 500 g đối đầu H<sub>1</sub>: μ &gt; 500 g với σ = 15 g đã biết, n = 25, α = 0.05 (z<sub>0.05</sub> = 1.645). (1) Tìm ngưỡng bác bỏ x̄<sub>c</sub>. (2) Nếu trung bình thật trượt lên μ<sub>1</sub> = 507 g, tính xác suất sai lầm loại II β và lực kiểm định Power = 1 − β.</p>
<p><strong>Phần B (Kiểm định t một mẫu):</strong> Cam kết SLA hứa độ trễ thanh toán trung bình không vượt 250 ms. Mẫu n = 20 giao dịch cho x̄ = 264.0 ms và s = 28.0 ms. Kiểm định H<sub>0</sub>: μ = 250 đối đầu H<sub>1</sub>: μ &gt; 250 ở mức α = 0.05 (df = 19; bảng tra cho t<sub>0.05,19</sub> = 1.729, t<sub>0.025,19</sub> = 2.093, t<sub>0.01,19</sub> = 2.539). Tìm thống kê t<sub>0</sub>, khoảng chặn P-value từ bảng t, P-value chính xác bằng Python và kết luận.</p>
<p><strong>Phần C (Kiểm định 1 tỷ lệ):</strong> Ban quản trị cho rằng tỉ lệ rời bỏ dịch vụ hằng tháng là 12%. Trong n = 250 tài khoản ngẫu nhiên có x = 42 tài khoản rời bỏ. Kiểm định H<sub>0</sub>: p = 0.12 đối đầu H<sub>1</sub>: p ≠ 0.12 ở mức α = 0.05. Tính z<sub>0</sub> và P-value hai phía bằng sai số chuẩn đúng dưới H<sub>0</sub>, đối chiếu với bẫy hay gặp là thay p̂ vào mẫu số.</p>

<h3>Bài 7 — Suy luận hai mẫu (t gộp vs Welch, hai tỷ lệ) và hồi quy tuyến tính đơn (Montgomery 10.2, 10.6, 11.2–11.4, 11.8 · xem bài 9.5–9.6, 10.3–10.6)</h3>
<p><strong>Phần A (Hai trung bình — xem giả định phương sai lật ngược kết luận thế nào!):</strong> Độ trễ (ms, số giả định) đo trên hai cụm máy chủ độc lập: Cụm A có n<sub>1</sub> = 15, x̄<sub>1</sub> = 42.4, s<sub>1</sub> = 5.2; Cụm B có n<sub>2</sub> = 12, x̄<sub>2</sub> = 37.8, s<sub>2</sub> = 6.1. Kiểm định H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> đối đầu H<sub>1</sub>: μ<sub>1</sub> ≠ μ<sub>2</sub> ở α = 0.05 trong CẢ HAI trường hợp: (1) giả sử phương sai bằng nhau (t gộp s<sub>p</sub>, df = 25, t<sub>0.025,25</sub> = 2.060, tính thêm độ rộng KTC 95%), và (2) không giả sử phương sai bằng nhau (t Welch, làm tròn xuống df theo Montgomery). So sánh hai P-value ở ngưỡng α = 0.05!</p>
<p><strong>Phần B (Hai tỷ lệ):</strong> Trong thí nghiệm A/B trang đăng ký (số giả định), Bản A chuyển đổi 56/200 lượt còn Bản B chuyển đổi 40/200 lượt. (1) Kiểm định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> đối đầu H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> ở α = 0.05 bằng tỷ lệ <em>gộp</em> p̂. (2) Dựng KTC 95% hai phía cho p<sub>1</sub> − p<sub>2</sub> bằng sai số chuẩn <em>không gộp</em> và kiểm xem số 0 có nằm trong khoảng không.</p>
<p><strong>Phần C (Hồi quy &amp; tương quan từ 5 tổng cho sẵn):</strong> Với n = 12 mẻ sản xuất, cho trước Σx<sub>i</sub> = 180, Σy<sub>i</sub> = 540, Σx<sub>i</sub><sup>2</sup> = 2900, Σy<sub>i</sub><sup>2</sup> = 25800, Σx<sub>i</sub>y<sub>i</sub> = 8560. Tính: (1) S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub>, β̂<sub>1</sub>, β̂<sub>0</sub>; (2) SS<sub>R</sub>, SS<sub>E</sub>, σ̂<sup>2</sup>, R<sup>2</sup>, r; (3) se(β̂<sub>1</sub>), t<sub>0</sub> cho H<sub>0</sub>: β<sub>1</sub> = 0, ANOVA F<sub>0</sub>, và kiểm đẳng thức t<sub>0</sub>(ρ = 0) = t<sub>0</sub>(β<sub>1</sub> = 0); (4) kiểm định mốc khác 0 là H<sub>0</sub>: β<sub>1</sub> = 1.5 đối đầu H<sub>1</sub>: β<sub>1</sub> ≠ 1.5 ở α = 0.05 (t<sub>0.025,10</sub> = 2.228).</p>

<h3>Bài 8 — Đề tiếng Anh dài tích hợp cả khoá kiểu Final Exam &amp; ABET a2 (nối Ch 2, 4, 6, 7, 8 &amp; 10)</h3>
<div class="callout warn">
  <p><strong>Đề tiếng Anh giữ nguyên văn phong phòng thi (đọc khoanh từ khoá trước khi bấm máy):</strong><br>
  NovaCircuit Electronics operates two printed-circuit-board (PCB) assembly lines and is auditing quality before signing a new supply contract.<br>
  <strong>(a)</strong> Line 1 manufactures 65% of total output with a 2% defect rate, while Line 2 manufactures 35% of total output with a 5% defect rate. An inspector selects a board at random and finds it is defective. What is the probability that this defective board came from Line 2?<br>
  <strong>(b)</strong> Board thickness X (in mm) is normally distributed with mean μ = 1.60 mm and standard deviation σ = 0.04 mm. Specification limits are [1.52 mm, 1.68 mm]. Find (i) the proportion of individual boards that fall outside specification limits, and (ii) the probability that the sample mean thickness X̄ of n = 16 randomly selected boards exceeds 1.62 mm.<br>
  <strong>(c)</strong> After recalibrating Line 2, engineers test solder-joint shear strength on a random sample of n = 25 boards and obtain x̄ = 46.8 N and s = 4.5 N (assume normality). Construct a 95% two-sided confidence interval for the true mean shear strength μ (t<sub>0.025,24</sub> = 2.064), and test at α = 0.05 whether there is sufficient evidence that the true mean exceeds the contract minimum of 45.0 N (t<sub>0.05,24</sub> = 1.711).<br>
  <strong>(d)</strong> Finally, to study how reflow-oven temperature x (°C, tested across [200, 240]) relates to daily defect count y, engineers collect n = 10 runs yielding Σx<sub>i</sub> = 2200, Σy<sub>i</sub> = 140, S<sub>xx</sub> = 1600, S<sub>yy</sub> = 196, and S<sub>xy</sub> = −480. Find the least-squares regression line ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x, compute r, R<sup>2</sup>, and σ̂<sup>2</sup>, test H<sub>0</sub>: β<sub>1</sub> = 0 at α = 0.05 (t<sub>0.025,8</sub> = 2.306), and predict the expected defect count at x = 225 °C (state whether this is interpolation or extrapolation).</p>
</div>

<h3>Gợi ý — ba bậc, thử trên giấy trước rồi mới mở</h3>
<p>Tự giải trên giấy trước. Kẹt mới nhìn Bậc 1, rồi Bậc 2, chỉ dùng Bậc 3 để kiểm mốc trung gian.</p>
<table>
  <thead><tr><th>Bài</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công thức / cảnh báo bẫy</th><th>Bậc 3 — mốc trung gian</th></tr></thead>
  <tbody>
    <tr><td>1</td><td>Giữ tỉ lệ nền khi dùng Bayes; so P(A)P(B) với P(A ∩ B)</td><td>P(A'∩B') = 1 − P(A∪B); P(Error) = Σ P(S<sub>i</sub>)P(E|S<sub>i</sub>)</td><td>P(A∪B) = 0.63; P(Error) = 0.0215; P(S3|Error) = 0.3721</td></tr>
    <tr><td>2</td><td>Để ý dấu &lt; chặt vs ≤, và đổi λ nhân 10/60</td><td>V(aX+b) = a²V(X); hệ số hiệu chỉnh siêu bội (N−n)/(N−1)</td><td>c = 0.1; V(4X−3) = 16; Siêu bội P(2) = 0.2736; λ<sub>10m</sub> = 3.0</td></tr>
    <tr><td>3</td><td>Tích phân x/8; đổi 35 &lt; X ≤ 48 sang [35.5, 48.5]</td><td>F(m) = m²/16 = 0.5; λ = 1/12 (không phải 12!)</td><td>E(X) = 2.6667, m = 2.8284; μ<sub>B</sub> = 40, σ<sub>B</sub> = 5.6569; P(T&gt;15) = 0.2865</td></tr>
    <tr><td>4</td><td>Chia s² cho 8 (không phải 9); dùng SE = σ/√n ở CLT</td><td>Q<sub>1</sub> vị trí 2.5, Q<sub>3</sub> vị trí 7.5; SE<sub>hiệu</sub> = √(σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>)</td><td>s² = 240.0278, IQR = 12.5, rào trên = 80.75; SE<sub>1</sub> = 4.0, SE<sub>hiệu</sub> = 1.4142</td></tr>
    <tr><td>5</td><td>Biết σ dùng z, chỉ có s dùng t<sub>n−1</sub></td><td>Cận một phía dùng t<sub>α</sub> chứ không t<sub>α/2</sub>; luôn làm tròn lên n</td><td>Độ rộng z-CI 95% = 4.7039; df = 15, cận trên = 51.3049; n = 1068 và 995</td></tr>
    <tr><td>6</td><td>Vẽ hai đường chuông (μ<sub>0</sub> và μ<sub>1</sub>) để tính β</td><td>Kiểm định 1 tỷ lệ dùng p<sub>0</sub> = 0.12 (không dùng p̂ = 0.168)</td><td>x̄<sub>c</sub> = 504.935, β = 0.2456; t<sub>0</sub> = 2.2361 (0.01 &lt; P &lt; 0.025); z<sub>0</sub> = 2.3355</td></tr>
    <tr><td>7</td><td>Tính tách biệt gộp &amp; Welch; soi kỹ 5 tổng</td><td>Kiểm định 2 tỷ lệ gộp p̂ = 0.24; KTC không gộp; df<sub>hq</sub> = 10</td><td>Gộp p = 0.0445 vs Welch p = 0.0502 (df=21); b<sub>1</sub> = 2.30, t<sub>0</sub> = 4.8925</td></tr>
    <tr><td>8</td><td>Tách gọn 4 bài con độc lập</td><td>Giữ dấu âm của S<sub>xy</sub> = −480 ⇒ b<sub>1</sub> và r đều âm</td><td>(a) 0.5738; (b) 0.0455 &amp; 0.0228; (c) t<sub>0</sub> = 2.0000; (d) b<sub>1</sub> = −0.30, ŷ(225) = 12.5</td></tr>
  </tbody>
</table>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Đúng quy chế syllabus MAS291 (FLM sylID 13136), phần làm ở nhà chiếm tối đa 50% điểm và phần trình bày / giải thích trên lớp chiếm tối thiểu 50%:</p>
<table>
  <thead><tr><th>Phần</th><th>Tiêu chí chấm</th><th>Điểm tối đa</th></tr></thead>
  <tbody>
    <tr><td>Ở nhà (≤ 50%)</td><td>Giải tay trọn 8 bài: chọn đúng mô hình, nêu rõ điều kiện áp dụng, thay số từng bước sạch, làm tròn 4 chữ số</td><td>3.0</td></tr>
    <tr><td>Ở nhà (≤ 50%)</td><td>Mã Python chạy tái lập kiểm từng đáp số + ghi chú rõ mọi điểm lệch nhỏ giữa bảng tra và Python</td><td>2.0</td></tr>
    <tr><td>Trên lớp (≥ 50%)</td><td>Lên bảng giải trực tiếp 1 bài được gọi không nhìn tài liệu: giải thích <em>vì sao</em> chọn công thức đó (t vs z, gộp vs Welch, ±0.5 CC)</td><td>3.0</td></tr>
    <tr><td>Trên lớp (≥ 50%)</td><td>Trả lời 2 câu hỏi phụ "nếu… thì sao" của giảng viên (đổi chiều đuôi, tăng gấp đôi n, hoặc bỏ một giả định)</td><td>2.0</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>Ở nhà 5.0 điểm (50%) + Trên lớp 5.0 điểm (50%)</strong></td><td><strong>10.0</strong></td></tr>
  </tbody>
</table>

<h3>🛠 Mốc dự án cuối (Mốc 10/10) — Hoàn thiện báo cáo Computer Project, chạy kiểm toán 7 cổng và tổng duyệt bảo vệ</h3>
<p>Mốc cuối này khép lại hành trình dự án xuyên suốt bạn đã đăng ký ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">Bài 0.3</a>, xây dần qua Mốc 1–9 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-7-lab">Mốc 9 ở Bài 10.7</a>) và lên khung chuẩn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Bài A.2</a>. Theo FLM sylID 13136, Computer Project chiếm <strong>15% điểm tổng kết</strong> (bắt buộc &gt; 0 mới qua môn), phủ <strong>CLO7–CLO9 (Montgomery Ch 8–11)</strong> trên <strong>dữ liệu thứ cấp (secondary data)</strong>, trình bày ở <strong>buổi 57–59</strong>, và chia điểm thành <strong>sản phẩm ≤ 50%</strong> (báo cáo, slide, tệp Excel/Python còn nguyên công thức) và <strong>trình bày + hỏi đáp ≥ 50%</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chốt dữ liệu &amp; trích nguồn</span><span class="lz-d">Giữ nguyên <code>data_raw.csv</code>, ghi rõ mọi dòng đã lọc sang <code>data_clean.csv</code>, và kiểm tra trích dẫn đầy đủ nguồn thứ cấp (URL, tác giả, ngày tải).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghép đủ 4 trụ cột suy luận</span><span class="lz-d">Nối mượt EDA/ngoại lai (Ch 5), KTC &amp; kiểm định 1 mẫu (Ch 7–8), so sánh 2 mẫu (Ch 9) và hồi quy OLS/phần dư (Ch 10) thành một câu chuyện liền mạch.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy bộ kiểm toán 7 cổng</span><span class="lz-d">Tự động kiểm tra mọi con số giữa báo cáo, slide, tệp Excel và mã Python đều thoả mãn cả 7 đẳng thức nhất quán toán học.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chỉnh báo cáo &amp; 8–10 slide</span><span class="lz-d">Mỗi slide một thông điệp + một biểu đồ hoặc bảng gọn (cấm chụp nguyên màn hình Excel bé xíu!), nêu trung thực giới hạn quan sát (tương quan ≠ nhân quả) và ý nghĩa thực tế.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tổng duyệt hỏi đáp bảo vệ</span><span class="lz-d">Mọi thành viên tập trình bày ít nhất 1 kiểm định + mở trực tiếp tệp Excel/Python chỉ ra t<sub>0</sub>, df, P-value và R² dưới áp lực hỏi đáp 2 phút.</span></div>
</div>

<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
  <li><strong>Thư mục nộp sạch gọn:</strong> <code>data_raw.csv</code> (bản gốc chưa chạm), <code>data_clean.csv</code>, <code>analysis.xlsx</code> (còn NGUYÊN công thức động — cấm dán giá trị chết!), <code>capstone_audit.py</code> + <code>tk.py</code> (mã Python đối chiếu tái lập), <code>report.pdf</code> (6–10 trang), và <code>slides.pdf</code> (8–10 trang cho 10–12 phút thuyết trình).</li>
  <li><strong>Đủ 4 trụ cột phân tích thống kê (CLO7–CLO9):</strong> (a) EDA + kiểm tra ngoại lai 1.5·IQR theo Montgomery; (b) KTC 95% theo t 1 mẫu + kiểm định t 1 mẫu so với mốc có nghĩa; (c) so sánh 2 mẫu (t Welch hoặc gộp + kiểm định z 2 tỷ lệ &amp; KTC không gộp, kiểm điều kiện n·p̂ ≥ 5); (d) hồi quy tuyến tính đơn (đường OLS, bảng ANOVA/Coefficients tương đương Excel, R², r, kiểm tổng phần dư = 0, một dự báo nội suy hợp lệ và một từ chối ngoại suy).</li>
  <li><strong>Nhật ký kiểm toán 0 mâu thuẫn:</strong> Chạy mã kiểm toán 7 cổng bên dưới trên chính dữ liệu của nhóm và dán đủ bảy dòng <code>[PASS]</code> vào phụ lục báo cáo.</li>
  <li><strong>Đoạn giới hạn &amp; đạo đức dữ liệu trung thực:</strong> Nêu rõ vì sao dữ liệu quan sát thứ cấp không chứng minh quan hệ nhân quả, chỉ ra ít nhất 2 biến gây nhiễu hợp lý, và cam kết không p-hacking (không xoá ngoại lai chỉ để ép P-value nhỏ hơn 0.05).</li>
  <li><strong>Bảng phân vai tổng duyệt bảo vệ:</strong> Một trang liệt kê từng thành viên phụ trách slide nào và mở trực tiếp sheet Excel / đoạn mã nào trong buổi 57–59.</li>
</ol>

<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul>
  <li>Đối chiếu từng ô bảng <strong>Data Analysis ToolPak</strong> của Excel với mã Python thuần (ghi rõ chênh 1 bậc tự do có thể gặp ở Welch–Satterthwaite: Excel làm tròn tới số nguyên gần nhất còn Montgomery 10.2 làm tròn xuống <code>floor</code>).</li>
  <li>Thêm phụ lục phân tích độ nhạy (sensitivity check) chỉ ra kết luận chính có đổi hay không nếu giữ vs bỏ điểm ngoại lai 1.5·IQR (nếu có).</li>
</ul>

<h3>🧭 Mốc dự án cuối nghĩa là gì với từng đề tài gợi ý</h3>
<table>
  <thead><tr><th>Đề tài (từ Bài 0.3)</th><th>Câu chuyện tổng hợp cuối cùng (Ch 5 → Ch 7–10)</th><th>Giới hạn bắt buộc nêu khi bảo vệ</th></tr></thead>
  <tbody>
    <tr><td>Thời gian phản hồi API</td><td>EDA/ngoại lai → KTC 95% vs SLA → Welch t (cao điểm vs thường) + 2 tỷ lệ vượt SLA → OLS đồng thời → p95</td><td>Log quan sát không tách riêng khoá DB với tạm dừng GC nếu không load-test có kiểm soát</td></tr>
    <tr><td>Điểm thi một lớp</td><td>EDA/IQR → KTC 95% điểm TB → t 2 mẫu giữa các lớp + 2 tỷ lệ qua môn → OLS Assignment → Final</td><td>Năng lực nền / GPA là biến ẩn; không ngoại suy vượt khung điểm 0–10</td></tr>
    <tr><td>Giá phòng trọ / vé xe</td><td>EDA/ngoại lai → KTC 95% theo quận → Welch t (gần vs xa trường) + 2 tỷ lệ có điều hoà → OLS m² → giá</td><td>Độ mới nhà và nội thất gây nhiễu cho liên hệ diện tích–giá</td></tr>
    <tr><td>Lượt xem video</td><td>EDA lệch phải → KTC 95% → Welch t (ngắn vs dài) + 2 tỷ lệ CTR cao → OLS CTR → lượt xem</td><td>Video viral tạo điểm đòn bẩy cực mạnh; thuật toán đề xuất là biến ẩn</td></tr>
    <tr><td>Tiêu thụ điện ký túc xá</td><td>EDA/IQR → KTC 95% → Welch t (hè vs xuân) + 2 tỷ lệ ngày quá tải → OLS nhiệt độ °C → kWh</td><td>Số người ở phòng và tuần thi ở phòng cả ngày gây nhiễu cho hiệu ứng nhiệt độ</td></tr>
    <tr><td>Thời gian chờ xe buýt</td><td>EDA/IQR → KTC 95% vs lịch → Welch t (cao điểm vs thường) + 2 tỷ lệ trễ chuyến → OLS giãn cách → chờ</td><td>Mưa và tắc đường tạo trễ phi tuyến giờ cao điểm</td></tr>
    <tr><td>Đề tài tự chọn</td><td>Nguồn thứ cấp công khai → EDA → KTC/kiểm định 1 mẫu → 2 mẫu → OLS + kiểm toán 7 cổng</td><td>Trích đúng URL nguồn, nêu trung thực thiên lệch chọn mẫu &amp; biến ẩn</td></tr>
  </tbody>
</table>

<h3>▶️ Ví dụ chạy được trọn gói — đề tài mẫu “Xưởng rang cà phê” (dữ liệu mô phỏng, kiểm toán 7 cổng)</h3>
<p class="note-ct">Đề tài mẫu cố ý nằm ngoài danh sách gợi ý để minh hoạ trọn đường đi mà không lộ bài làm của bạn. Tệp <code>10-du-an-moc-cuoi.py</code> mô phỏng 122 bản ghi mẻ rang thô (gài sẵn 2 dòng lỗi để làm sạch xuống N = 120: 60 Ca Sáng, 60 Ca Chiều, cố định <code>random.seed(12710)</code>), chạy trọn 4 trụ cột suy luận và kích hoạt bộ kiểm toán 7 cổng tự động. Output bên dưới chép nguyên văn từ lần chạy thật.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, median, stdev, variance, quantiles
from tk import *

# Final Project Milestone (10/10): Coffee Roastery Capstone Report &amp; 7-Gate Consistency Auditor
random.seed(12710)

# Simulate raw dataset of 122 daily roasting batches (2 corrupted rows to clean -&gt; 120 clean rows: 60 Morning, 60 Afternoon)
raw_rows = []
for i in range(1, 121):
    shift = "Morning" if i &lt;= 60 else "Afternoon"
    temp_c = round(random.uniform(22.0, 34.0), 1)
    base_kwh = 38.5 if shift == "Morning" else 41.8
    energy_kwh = round(base_kwh + 1.15 * (temp_c - 22.0) + random.gauss(0.0, 2.5), 2)
    moisture_loss = round(random.gauss(12.30, 0.75), 2)
    defect_p = 0.14 if shift == "Morning" else 0.30
    defect = 1 if random.random() &lt; defect_p else 0
    raw_rows.append({"id": i, "shift": shift, "temp_c": temp_c, "energy_kwh": energy_kwh,
                     "moisture_loss": moisture_loss, "defect": defect})

# Inject 2 invalid raw records (missing energy, impossible negative temp)
raw_rows.append({"id": 121, "shift": "Morning", "temp_c": 26.0, "energy_kwh": None, "moisture_loss": 12.1, "defect": 0})
raw_rows.append({"id": 122, "shift": "Afternoon", "temp_c": -5.0, "energy_kwh": 45.0, "moisture_loss": 12.4, "defect": 0})

# Step 1: Data Cleaning
clean = [r for r in raw_rows if r["energy_kwh"] is not None and 10.0 &lt;= r["temp_c"] &lt;= 45.0]
n_all = len(clean)

# Step 2: EDA &amp; Montgomery Outliers on energy_kwh
energies = [r["energy_kwh"] for r in clean]
moistures = [r["moisture_loss"] for r in clean]
q1, med_e, q3 = quantiles(energies, n=4, method="exclusive")
iqr = q3 - q1
lo_f, hi_f = q1 - 1.5 * iqr, q3 + 1.5 * iqr
outs_e = [e for e in energies if e &lt; lo_f or e &gt; hi_f]

# Step 3: 1-sample t-CI &amp; t-test on moisture_loss vs target mu0 = 12.0%
xb_m, s_m = mean(moistures), stdev(moistures)
se_m = s_m / math.sqrt(n_all)
df_m = n_all - 1
t_crit_m = t_ppf(0.975, df_m)
ci_m = (xb_m - t_crit_m * se_m, xb_m + t_crit_m * se_m)
t0_m = (xb_m - 12.0) / se_m
p_m = 2.0 * (1.0 - t_cdf(abs(t0_m), df_m))

# Step 4: Two-sample Welch t-test (Afternoon vs Morning energy_kwh) &amp; 2-proportion test (defects)
morn_e = [r["energy_kwh"] for r in clean if r["shift"] == "Morning"]
aft_e = [r["energy_kwh"] for r in clean if r["shift"] == "Afternoon"]
n1, n2 = len(aft_e), len(morn_e)
x1, x2 = mean(aft_e), mean(morn_e)
v1, v2 = variance(aft_e) / n1, variance(morn_e) / n2
se_w = math.sqrt(v1 + v2)
t0_w = (x1 - x2) / se_w
df_w_raw = ((v1 + v2) ** 2) / ((v1 ** 2) / (n1 - 1) + (v2 ** 2) / (n2 - 1))
df_w = math.floor(df_w_raw)
p_w = 2.0 * (1.0 - t_cdf(abs(t0_w), df_w))

d_aft = sum(r["defect"] for r in clean if r["shift"] == "Afternoon")
d_morn = sum(r["defect"] for r in clean if r["shift"] == "Morning")
p1_hat, p2_hat = d_aft / n1, d_morn / n2
p_pool = (d_aft + d_morn) / (n1 + n2)
z0_prop = (p1_hat - p2_hat) / math.sqrt(p_pool * (1 - p_pool) * (1.0 / n1 + 1.0 / n2))
p_prop = 2.0 * (1.0 - z_cdf(abs(z0_prop)))
se_prop_ci = math.sqrt(p1_hat * (1 - p1_hat) / n1 + p2_hat * (1 - p2_hat) / n2)
ci_prop = ((p1_hat - p2_hat) - z_ppf(0.975) * se_prop_ci, (p1_hat - p2_hat) + z_ppf(0.975) * se_prop_ci)

# Step 5: OLS Regression (temp_c -&gt; energy_kwh)
xs = [r["temp_c"] for r in clean]
ys = energies
xb_x, yb_y = mean(xs), mean(ys)
Sxx = sum((x - xb_x) ** 2 for x in xs)
Syy = sum((y - yb_y) ** 2 for y in ys)
Sxy = sum((x - xb_x) * (y - yb_y) for x, y in zip(xs, ys))
b1 = Sxy / Sxx
b0 = yb_y - b1 * xb_x
SSR = b1 * Sxy
SSE = Syy - SSR
df_reg = n_all - 2
mse = SSE / df_reg
R2 = SSR / Syy
r_val = Sxy / math.sqrt(Sxx * Syy)
se_b1 = math.sqrt(mse / Sxx)
t0_b1 = b1 / se_b1
t0_rho = r_val * math.sqrt(df_reg) / math.sqrt(1 - r_val ** 2)
F0 = SSR / mse
p_b1 = 2.0 * (1.0 - t_cdf(abs(t0_b1), df_reg))
resids = [y - (b0 + b1 * x) for x, y in zip(xs, ys)]
sum_res = sum(resids)

print("=== CAPSTONE REPORT SUMMARY: COFFEE ROASTERY (SIMULATED) ===")
print(f"1. Cleaning: raw={len(raw_rows)}, removed={len(raw_rows)-n_all}, clean N={n_all}")
print(f"2. EDA Energy (kWh): mean={yb_y:.4f}, median={med_e:.4f}, s={stdev(energies):.4f}, Q1={q1:.4f}, Q3={q3:.4f}, IQR={iqr:.4f}, outliers={outs_e}")
print(f"3. Moisture Loss (%): x_bar={xb_m:.4f}, s={s_m:.4f}, 95% t-CI (df={df_m})=({ci_m[0]:.4f}, {ci_m[1]:.4f}), t0(mu=12)={t0_m:.4f}, p={p_m:.4f}")
print(f"4a. Welch Energy (Aft - Morn): diff={x1-x2:.4f} kWh, t0={t0_w:.4f}, df=floor({df_w_raw:.2f})={df_w}, p={p_w:.4f}")
print(f"4b. Defect Rate (Aft {d_aft}/{n1}={p1_hat:.4f} vs Morn {d_morn}/{n2}={p2_hat:.4f}): pooled z0={z0_prop:.4f}, p={p_prop:.4f}, 95% unpooled CI=({ci_prop[0]:.4f}, {ci_prop[1]:.4f})")
print(f"5. OLS (Temp -&gt; Energy): y_hat = {b0:.4f} + {b1:.4f}*x, R^2={R2:.4f}, r={r_val:.4f}, MSE={mse:.4f}, t0={t0_b1:.4f}, F0={F0:.4f}, p={p_b1:.6f}")

# Step 6: 7-Gate Consistency Auditor
prop_cond = min(n1 * p_pool, n1 * (1 - p_pool), n2 * p_pool, n2 * (1 - p_pool)) &gt;= 5
gates = [
    ("Gate 1: CI midpoint equals x_bar", abs((ci_m[0] + ci_m[1]) / 2 - xb_m) &lt; 1e-9),
    ("Gate 2: 2-sided t-test matches 95% CI excluding 12.0", (p_m &lt; 0.05) == (12.0 &lt; ci_m[0] or 12.0 &gt; ci_m[1])),
    ("Gate 3: Welch df follows Montgomery floor rule", df_w == math.floor(df_w_raw) and df_w &lt;= n1 + n2 - 2),
    ("Gate 4: 2-proportion large-sample condition (n*p_pool &gt;= 5)", prop_cond),
    ("Gate 5: Sum of OLS residuals equals zero &amp; R^2 == r^2", abs(sum_res) &lt; 1e-9 and abs(R2 - r_val ** 2) &lt; 1e-12),
    ("Gate 6: ANOVA F0 equals t0(b1=0)^2", abs(F0 - t0_b1 ** 2) &lt; 1e-9),
    ("Gate 7: t0(b1=0) equals t0(rho=0)", abs(t0_b1 - t0_rho) &lt; 1e-9),
]
print("=== 7-GATE CONSISTENCY AUDITOR ===")
for name, ok in gates:
    print(f"[{'PASS' if ok else 'FAIL'}] {name}")</code></pre>
<div class="out">=== CAPSTONE REPORT SUMMARY: COFFEE ROASTERY (SIMULATED) ===
1. Cleaning: raw=122, removed=2, clean N=120
2. EDA Energy (kWh): mean=47.3620, median=47.2600, s=5.2620, Q1=43.6375, Q3=51.9900, IQR=8.3525, outliers=[]
3. Moisture Loss (%): x_bar=12.4976, s=0.7184, 95% t-CI (df=119)=(12.3677, 12.6274), t0(mu=12)=7.5868, p=0.0000
4a. Welch Energy (Aft - Morn): diff=4.4557 kWh, t0=5.1026, df=floor(117.78)=117, p=0.0000
4b. Defect Rate (Aft 15/60=0.2500 vs Morn 4/60=0.0667): pooled z0=2.7507, p=0.0059, 95% unpooled CI=(0.0569, 0.3098)
5. OLS (Temp -&gt; Energy): y_hat = 12.7912 + 1.2254*x, R^2=0.6487, r=0.8054, MSE=9.8105, t0=14.7599, F0=217.8534, p=0.000000
=== 7-GATE CONSISTENCY AUDITOR ===
[PASS] Gate 1: CI midpoint equals x_bar
[PASS] Gate 2: 2-sided t-test matches 95% CI excluding 12.0
[PASS] Gate 3: Welch df follows Montgomery floor rule
[PASS] Gate 4: 2-proportion large-sample condition (n*p_pool &gt;= 5)
[PASS] Gate 5: Sum of OLS residuals equals zero &amp; R^2 == r^2
[PASS] Gate 6: ANOVA F0 equals t0(b1=0)^2
[PASS] Gate 7: t0(b1=0) equals t0(rho=0)</div>

<h4>Bảng tự chấm sẵn sàng bảo vệ Computer Project (tổng 10 điểm, bám FLM sylID 13136)</h4>
<table>
  <thead><tr><th>Tỷ trọng</th><th>Hạng mục</th><th>Tiêu chí ăn trọn điểm</th><th>Điểm</th></tr></thead>
  <tbody>
    <tr><td>Sản phẩm ≤ 50%</td><td>Dữ liệu, làm sạch &amp; tệp tính sống</td><td>Dữ liệu thứ cấp trích nguồn hợp lệ, nhật ký lọc minh bạch, Excel nguyên công thức + Python qua đủ 7 cổng</td><td>2.5</td></tr>
    <tr><td>Sản phẩm ≤ 50%</td><td>Chất lượng báo cáo &amp; slide</td><td>Đặt H<sub>0</sub>/H<sub>1</sub> chuẩn, biểu đồ dễ đọc, giới hạn trung thực (không quy nhân quả), không mâu thuẫn số liệu</td><td>2.5</td></tr>
    <tr><td>Bảo vệ ≥ 50%</td><td>Trình bày trực tiếp</td><td>Mạch 10–12 phút gọn rõ, từng thành viên nói tự tin không đọc chép chữ trên slide</td><td>2.5</td></tr>
    <tr><td>Bảo vệ ≥ 50%</td><td>Hỏi đáp &amp; truy vết phần mềm</td><td>Giải thích đúng P-value, KTC, df và giả định; mở trực tiếp Excel/Python chỉ rõ mọi con số khi hội đồng hỏi</td><td>2.5</td></tr>
  </tbody>
</table>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án cuối):</strong></p><ul><li>Cả 7 cổng kiểm toán in ra <code>[PASS]</code> trên chính bộ dữ liệu sạch của nhóm với độ khớp 100% giữa báo cáo, slide, tệp Excel và mã Python</li><li>Mọi thành viên đều đã tập trả lời trôi chảy tối thiểu 2 câu hỏi hội đồng (ý nghĩa P-value, t vs z, Welch vs gộp, giới hạn dữ liệu quan sát) kèm mở trực tiếp ô tính/mã nguồn</li></ul></div>

<h3>📤 Nộp bài</h3>
<ul>
  <li>Đường dẫn repo Git (hoặc tệp nén thư mục dự án) chứa đủ <code>data_raw.csv</code>, <code>data_clean.csv</code>, <code>analysis.xlsx</code>, <code>capstone_audit.py</code>, <code>report.pdf</code> và <code>slides.pdf</code></li>
  <li>Dán 7 dòng output <code>[PASS]</code> cùng bảng phân vai bảo vệ vào khung nộp bài rồi đánh dấu hoàn thành mốc dự án cuối.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>

<h3>Lời giải Bài 1</h3>
<p><strong>Phần A (Khái niệm — Montgomery 1.2):</strong><br>
(1) Người dùng được <em>chủ động phân ngẫu nhiên</em> vào hai nhóm xử lý (chỉ mục mới vs chỉ mục cũ), nên đây là <strong>thí nghiệm thiết kế (designed experiment)</strong> — không phải nghiên cứu quan sát (người dùng tự chọn) và không phải nghiên cứu hồi cứu (moi lại log cũ).<br>
(2) Con số 184 ms được tính trên <em>mẫu</em> 4,000 người dùng trong tổng số 120,000 người, nên nó là <strong>thống kê (statistic)</strong> (trung bình thật chưa biết của cả 120,000 người mới là <em>tham số — parameter</em>).</p>
<p><strong>Phần B (Quy tắc biến cố — Montgomery 2.3–2.6):</strong><br>
(1) Quy tắc cộng: P(A ∪ B) = P(A) + P(B) − P(A ∩ B) = 0.42 + 0.35 − 0.14 = <strong>0.6300</strong>.<br>
(2) Luật De Morgan + biến cố bù: P(A' ∩ B') = 1 − P(A ∪ B) = 1 − 0.63 = <strong>0.3700</strong>.<br>
(3) Xác suất có điều kiện: P(A | B) = P(A ∩ B) / P(B) = 0.14 / 0.35 = <strong>0.4000</strong>.<br>
(4) Kiểm tra độc lập: P(A) · P(B) = 0.42 × 0.35 = 0.1470 ≠ 0.1400 = P(A ∩ B) (tương đương P(A | B) = 0.40 ≠ 0.42 = P(A)) ⇒ A và B <strong>phụ thuộc (không độc lập)</strong>.</p>
<p><strong>Phần C (Xác suất toàn phần &amp; Bayes — Montgomery 2.5, 2.7):</strong><br>
Xác suất giao từng nhánh lỗi:<br>
P(S1 ∩ Error) = 0.50 × 0.012 = 0.0060<br>
P(S2 ∩ Error) = 0.30 × 0.025 = 0.0075<br>
P(S3 ∩ Error) = 0.20 × 0.040 = 0.0080<br>
(1) Xác suất toàn phần: P(Error) = 0.0060 + 0.0075 + 0.0080 = <strong>0.0215</strong> (2.15%).<br>
(2) Định lý Bayes: P(S3 | Error) = 0.0080 / 0.0215 = <strong>0.3721</strong> (bẫy kinh điển là quên nhân tỉ lệ lưu lượng nền: lấy 0.040 / (0.012 + 0.025 + 0.040) = 0.5195 — sai hẳn vì S3 chỉ nhận 20% lưu lượng!).<br>
(3) P(OK) = 1 − 0.0215 = 0.9785; P(S1 ∩ OK) = 0.50 × (1 − 0.012) = 0.4940 ⇒ P(S1 | OK) = 0.4940 / 0.9785 = <strong>0.5049</strong>.</p>
<pre><code class="language-python"># Exercise 1: Ch 1-2 — Events, Addition/De Morgan, Independence, Total Probability &amp; Bayes

# Part B: Two alert monitors A and B
pA = 0.42
pB = 0.35
pAB = 0.14

pA_or_B = pA + pB - pAB
p_neither = 1.0 - pA_or_B
pA_given_B = pAB / pB
pA_times_pB = pA * pB

print("=== Part B: Addition, De Morgan &amp; Independence ===")
print(f"P(A U B) = {pA_or_B:.4f}")
print(f"P(A' n B') = {p_neither:.4f}")
print(f"P(A | B) = {pA_given_B:.4f}")
print(f"P(A) * P(B) = {pA_times_pB:.4f} vs P(A n B) = {pAB:.4f} -&gt; Independent? {abs(pA_times_pB - pAB) &lt; 1e-12}")

# Part C: 3 microservices S1, S2, S3 (assumed traffic &amp; error rates)
priors = {"S1": 0.50, "S2": 0.30, "S3": 0.20}
err_rate = {"S1": 0.012, "S2": 0.025, "S3": 0.040}

p_err = sum(priors[s] * err_rate[s] for s in priors)
p_s3_given_err = (priors["S3"] * err_rate["S3"]) / p_err
p_ok = 1.0 - p_err
p_s1_given_ok = (priors["S1"] * (1.0 - err_rate["S1"])) / p_ok

# Trap: forgetting prior weights (naive average)
trap_no_prior = err_rate["S3"] / sum(err_rate.values())

print("=== Part C: Total Probability &amp; Bayes ===")
for s in priors:
    print(f"P({s} n Error) = {priors[s] * err_rate[s]:.6f}")
print(f"P(Error) = {p_err:.6f} (4 dec: {p_err:.4f})")
print(f"P(S3 | Error) = {p_s3_given_err:.4f}")
print(f"P(OK) = {p_ok:.6f}")
print(f"P(S1 | OK) = {p_s1_given_ok:.4f}")
print(f"Trap (ignoring priors for S3|Error) = {trap_no_prior:.4f}")</code></pre>
<div class="out">=== Part B: Addition, De Morgan &amp; Independence ===
P(A U B) = 0.6300
P(A' n B') = 0.3700
P(A | B) = 0.4000
P(A) * P(B) = 0.1470 vs P(A n B) = 0.1400 -&gt; Independent? False
=== Part C: Total Probability &amp; Bayes ===
P(S1 n Error) = 0.006000
P(S2 n Error) = 0.007500
P(S3 n Error) = 0.008000
P(Error) = 0.021500 (4 dec: 0.0215)
P(S3 | Error) = 0.3721
P(OK) = 0.978500
P(S1 | OK) = 0.5049
Trap (ignoring priors for S3|Error) = 0.5195</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Phần A (PMF &amp; biến đổi tuyến tính — Montgomery 3.3–3.4):</strong><br>
(1) Tổng xác suất bằng 1: Σ f(x) = c(1 + 2 + 3 + 4) = 10c = 1 ⇒ c = <strong>0.1000</strong>. Suy ra f(0) = 0.1, f(1) = 0.2, f(2) = 0.3, f(3) = 0.4.<br>
(2) Dấu &lt; 3 chặt loại trừ x = 3: P(1 ≤ X &lt; 3) = f(1) + f(2) = 0.2 + 0.3 = <strong>0.5000</strong>.<br>
(3) E(X) = 0(0.1) + 1(0.2) + 2(0.3) + 3(0.4) = <strong>2.0000</strong>; E(X<sup>2</sup>) = 0(0.1) + 1(0.2) + 4(0.3) + 9(0.4) = 5.0000; V(X) = 5.0 − 2.0<sup>2</sup> = <strong>1.0000</strong>.<br>
(4) E(4X − 3) = 4(2.0) − 3 = <strong>5.0000</strong>; V(4X − 3) = 4<sup>2</sup> · V(X) = 16(1.0) = <strong>16.0000</strong> (bẫy kinh điển: tính 4 · V(X) − 3 = 1.0000).</p>
<p><strong>Phần B (Siêu bội vs Nhị thức — Montgomery 3.8):</strong><br>
(1) Rút không hoàn lại với N = 25, K = 6, n = 5 ⇒ phân phối Siêu bội:<br>
P(X = 2) = C(6, 2) · C(19, 3) / C(25, 5) = (15 × 969) / 53130 = 14535 / 53130 = <strong>0.2736</strong>.<br>
Đặt p = K/N = 6/25 = 0.24: E(X) = np = 5(0.24) = <strong>1.2000</strong>; V(X) = np(1 − p)(N − n)/(N − 1) = 5(0.24)(0.76)(20/24) = 0.9120 × 0.8333 = <strong>0.7600</strong>.<br>
(2) Xấp xỉ Nhị thức B(5, 0.24) cho P(X = 2) = C(5, 2)(0.24)<sup>2</sup>(0.76)<sup>3</sup> = <strong>0.2529</strong> và V<sub>binom</sub> = <strong>0.9120</strong>. Vì tỉ lệ lấy mẫu n/N = 5/25 = 0.20 KHÔNG nhỏ (vượt quy ước 0.05/0.10), mỗi lần rút không hoàn lại làm thay đổi đáng kể tỉ lệ lỗi còn lại và kéo phương sai nhỏ đi theo hệ số hiệu chỉnh tổng thể hữu hạn 20/24 = 0.8333.</p>
<p><strong>Phần C (Poisson đổi đơn vị — Montgomery 3.9):</strong><br>
(1) Đổi cường độ từ 60 phút sang 10 phút: λ = 18 × (10 / 60) = <strong>3.0000</strong> lỗi timeout trong 10 phút.<br>
(2) Dấu X &lt; 2 chặt chỉ gồm X ∈ {0, 1}: P(X &lt; 2) = e<sup>−3</sup>(3<sup>0</sup>/0! + 3<sup>1</sup>/1!) = 4e<sup>−3</sup> = <strong>0.1991</strong> (bẫy: tính nhầm X ≤ 2 sẽ ra 0.4232).<br>
(3) Biến cố bù: P(X ≥ 2) = 1 − P(X ≤ 1) = 1 − 0.1991 = <strong>0.8009</strong>.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 2: Ch 3 — PMF/CDF, E(aX+b)/V(aX+b), Hypergeometric vs Binomial, Poisson unit scaling

# Part A: f(x) = c*(x + 1) for x in {0, 1, 2, 3}
xs = [0, 1, 2, 3]
c = 1.0 / sum(x + 1 for x in xs)
pmf = {x: c * (x + 1) for x in xs}
p_1_to_3_excl = pmf[1] + pmf[2]
ex = sum(x * pmf[x] for x in xs)
ex2 = sum((x ** 2) * pmf[x] for x in xs)
vx = ex2 - ex ** 2
e_lin = 4 * ex - 3
v_lin = (4 ** 2) * vx
trap_v_lin = 4 * vx - 3

print("=== Part A: PMF &amp; Linear Transformation ===")
print(f"c = {c:.4f}")
print(f"P(1 &lt;= X &lt; 3) = f(1) + f(2) = {p_1_to_3_excl:.4f}")
print(f"E(X) = {ex:.4f}, E(X^2) = {ex2:.4f}, V(X) = {vx:.4f}")
print(f"E(4X - 3) = {e_lin:.4f}")
print(f"V(4X - 3) = {v_lin:.4f} (Trap 4*V(X)-3 = {trap_v_lin:.4f})")

# Part B: Hypergeometric N=25, K=6, n=5
N, K, n = 25, 6, 5
p_hyper_2 = hypergeom_pmf(2, N, K, n)
p_hat = K / N
mu_h = n * p_hat
var_h = n * p_hat * (1 - p_hat) * (N - n) / (N - 1)
p_binom_2 = binom_pmf(2, n, p_hat)
var_b = n * p_hat * (1 - p_hat)

print("=== Part B: Hypergeometric vs Binomial ===")
print(f"Hypergeometric P(X = 2) = {p_hyper_2:.4f}")
print(f"Hypergeometric E(X) = {mu_h:.4f}, V(X) = {var_h:.4f}")
print(f"Binomial approx P(X = 2) = {p_binom_2:.4f}, V_binom = {var_b:.4f}")
print(f"Sampling fraction n/N = {n/N:.2f} (not small -&gt; FPC = {(N-n)/(N-1):.4f})")

# Part C: Poisson unit scaling: 18 timeouts/hour -&gt; 10-minute window
lam_hour = 18.0
lam_10m = lam_hour * (10.0 / 60.0)
p_lt_2 = poisson_cdf(1, lam_10m)
p_le_2_trap = poisson_cdf(2, lam_10m)
p_ge_2 = 1.0 - p_lt_2

print("=== Part C: Poisson Unit Scaling ===")
print(f"lambda (10 min) = {lam_10m:.4f}")
print(f"P(X &lt; 2) = P(X &lt;= 1) = {p_lt_2:.4f}")
print(f"Trap P(X &lt;= 2) = {p_le_2_trap:.4f}")
print(f"P(X &gt;= 2) = 1 - P(X &lt;= 1) = {p_ge_2:.4f}")</code></pre>
<div class="out">=== Part A: PMF &amp; Linear Transformation ===
c = 0.1000
P(1 &lt;= X &lt; 3) = f(1) + f(2) = 0.5000
E(X) = 2.0000, E(X^2) = 5.0000, V(X) = 1.0000
E(4X - 3) = 5.0000
V(4X - 3) = 16.0000 (Trap 4*V(X)-3 = 1.0000)
=== Part B: Hypergeometric vs Binomial ===
Hypergeometric P(X = 2) = 0.2736
Hypergeometric E(X) = 1.2000, V(X) = 0.7600
Binomial approx P(X = 2) = 0.2529, V_binom = 0.9120
Sampling fraction n/N = 0.20 (not small -&gt; FPC = 0.8333)
=== Part C: Poisson Unit Scaling ===
lambda (10 min) = 3.0000
P(X &lt; 2) = P(X &lt;= 1) = 0.1991
Trap P(X &lt;= 2) = 0.4232
P(X &gt;= 2) = 1 - P(X &lt;= 1) = 0.8009</div>

<h3>Lời giải Bài 3</h3>
<p><strong>Phần A (PDF/CDF liên tục — Montgomery 4.1–4.3):</strong><br>
(1) ∫<sub>0</sub><sup>4</sup> c·x dx = c · [x<sup>2</sup>/2]<sub>0</sub><sup>4</sup> = 8c = 1 ⇒ c = 1/8 = <strong>0.1250</strong>.<br>
(2) Với 0 ≤ x ≤ 4, F(x) = ∫<sub>0</sub><sup>x</sup> (t/8) dt = x<sup>2</sup>/16. Suy ra P(1 &lt; X ≤ 3) = F(3) − F(1) = 9/16 − 1/16 = 8/16 = <strong>0.5000</strong>.<br>
(3) E(X) = ∫<sub>0</sub><sup>4</sup> (x<sup>2</sup>/8) dx = [x<sup>3</sup>/24]<sub>0</sub><sup>4</sup> = 64/24 = 8/3 ≈ <strong>2.6667</strong>; E(X<sup>2</sup>) = ∫<sub>0</sub><sup>4</sup> (x<sup>3</sup>/8) dx = [x<sup>4</sup>/32]<sub>0</sub><sup>4</sup> = 256/32 = 8.0000; V(X) = 8 − (8/3)<sup>2</sup> = 8/9 ≈ <strong>0.8889</strong>.<br>
(4) Trung vị m thoả m<sup>2</sup>/16 = 0.5 ⇒ m = √8 ≈ <strong>2.8284</strong>.</p>
<p><strong>Phần B (Phân phối chuẩn xuôi &amp; ngược — Montgomery 4.6):</strong><br>
(1) Chuẩn hoá: z<sub>1</sub> = (600 − 640)/40 = −1.00; z<sub>2</sub> = (700 − 640)/40 = +1.50. P(600 &lt; X &lt; 700) = Φ(1.50) − Φ(−1.00) = 0.9332 − 0.1587 = <strong>0.7745</strong>.<br>
(2) Phân vị thứ 90: x<sub>0.90</sub> = 640 + 1.2816(40) = <strong>691.2621 phút</strong> (dùng bảng z 2 chữ số z = 1.28 cho 691.20 phút — lệch nhẹ do làm tròn bảng). Phân vị thứ 15: x<sub>0.15</sub> = 640 + (−1.0364)(40) = <strong>598.5427 phút</strong> (bảng 2 chữ số z = −1.04 cho 598.40 phút).</p>
<p><strong>Phần C (Xấp xỉ chuẩn cho Nhị thức có ±0.5 CC — Montgomery 4.6):</strong><br>
Kiểm điều kiện: np = 200(0.20) = 40 &gt; 5 và n(1 − p) = 160 &gt; 5 ✓. Kỳ vọng μ = 40.0, độ lệch chuẩn σ = √(200 × 0.20 × 0.80) = √32 ≈ 5.6569.<br>
Đổi biến cố rời rạc 35 &lt; X ≤ 48 thành 36 ≤ X ≤ 48, rồi nới 0.5 ra hai đầu thành [35.5, 48.5]:<br>
z<sub>lo</sub> = (35.5 − 40) / 5.6569 = −0.7955; z<sub>hi</sub> = (48.5 − 40) / 5.6569 = +1.5026.<br>
Dùng z chính xác: Φ(1.5026) − Φ(−0.7955) = <strong>0.7204</strong> (tra bảng Montgomery 2 chữ số z = −0.80 và 1.50 cho <strong>0.7213</strong> — lệch 0.0009 do làm tròn bảng; cả hai đều sát đáp số Nhị thức chính xác <strong>0.7159</strong>, còn bỏ quên ±0.5 vọt lên bẫy <strong>0.7330</strong>!).</p>
<p><strong>Phần D (Phân phối Mũ — Montgomery 4.8):</strong><br>
(1) Cường độ λ = 1 / μ = 1 / 12 ≈ <strong>0.083333 mỗi phút</strong> (tuyệt đối không thay μ = 12 làm λ!).<br>
(2) P(T &gt; 15) = e<sup>−15/12</sup> = e<sup>−1.25</sup> = <strong>0.2865</strong>.<br>
(3) Theo tính chất không nhớ (memorylessness) của phân phối Mũ, P(T &gt; 25 | T &gt; 10) = P(T &gt; 10 + 15 | T &gt; 10) = P(T &gt; 15) = <strong>0.2865</strong>.</p>
<pre><code class="language-python">import math
from tk import *


def simpson(f, a, b, n=1000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 == 1 else 2) * f(a + i * h)
    return s * h / 3.0


# Part A: f(x) = c*x on [0, 4]
c = 1.0 / 8.0
f_pdf = lambda x: c * x
area_total = simpson(f_pdf, 0.0, 4.0)
p_1_to_3 = simpson(f_pdf, 1.0, 3.0)
ex = simpson(lambda x: x * f_pdf(x), 0.0, 4.0)
ex2 = simpson(lambda x: (x ** 2) * f_pdf(x), 0.0, 4.0)
vx = ex2 - ex ** 2
med_exact = math.sqrt(8.0)

print("=== Part A: Continuous PDF f(x) = x/8 on [0, 4] ===")
print(f"c = {c:.4f}, integral check = {area_total:.6f}")
print(f"P(1 &lt; X &lt;= 3) = {p_1_to_3:.4f}")
print(f"E(X) = {ex:.4f}, E(X^2) = {ex2:.4f}, V(X) = {vx:.4f}")
print(f"Median m = sqrt(8) = {med_exact:.4f}")

# Part B: Normal X ~ N(640, 40^2)
mu, sigma = 640.0, 40.0
z1 = (600.0 - mu) / sigma
z2 = (700.0 - mu) / sigma
p_600_700 = z_cdf(z2) - z_cdf(z1)
z_90 = z_ppf(0.90)
x_90 = mu + z_90 * sigma
z_15 = z_ppf(0.15)
x_15 = mu + z_15 * sigma

print("=== Part B: Normal Forward &amp; Inverse ===")
print(f"z1 = {z1:.4f}, z2 = {z2:.4f}, P(600 &lt; X &lt; 700) = {p_600_700:.4f}")
print(f"90th percentile: z = {z_90:.4f}, x = {x_90:.4f} (table z=1.28 -&gt; {mu + 1.28*sigma:.2f})")
print(f"15th percentile: z = {z_15:.4f}, x = {x_15:.4f} (table z=-1.04 -&gt; {mu - 1.04*sigma:.2f})")

# Part C: Normal approximation to Binomial B(200, 0.20) for P(35 &lt; X &lt;= 48)
n_b, p_b = 200, 0.20
mu_b = n_b * p_b
sd_b = math.sqrt(n_b * p_b * (1 - p_b))
exact_b = binom_cdf(48, n_b, p_b) - binom_cdf(35, n_b, p_b)

# With continuity correction: 35 &lt; X &lt;= 48 &lt;=&gt; 36 &lt;= X &lt;= 48 -&gt; [35.5, 48.5]
z_lo_cc = (35.5 - mu_b) / sd_b
z_hi_cc = (48.5 - mu_b) / sd_b
approx_cc_exact = z_cdf(z_hi_cc) - z_cdf(z_lo_cc)
approx_cc_tab2 = z_cdf(round(z_hi_cc, 2)) - z_cdf(round(z_lo_cc, 2))

# Trap: without continuity correction [35, 48]
approx_no_cc = z_cdf((48.0 - mu_b) / sd_b) - z_cdf((35.0 - mu_b) / sd_b)

print("=== Part C: Normal Approx to Binomial B(200, 0.20) ===")
print(f"mu = {mu_b:.4f}, sigma = {sd_b:.4f}")
print(f"Exact Binomial P(35 &lt; X &lt;= 48) = {exact_b:.4f}")
print(f"CC bounds [35.5, 48.5]: z_lo = {z_lo_cc:.4f}, z_hi = {z_hi_cc:.4f}")
print(f"Normal approx (CC, exact z) = {approx_cc_exact:.4f}")
print(f"Normal approx (CC, 2-dec table z={round(z_lo_cc,2):.2f}, {round(z_hi_cc,2):.2f}) = {approx_cc_tab2:.4f}")
print(f"Trap (no CC, [35, 48]) = {approx_no_cc:.4f}")

# Part D: Exponential with mean = 12 min (lambda = 1/12)
mu_exp = 12.0
lam_exp = 1.0 / mu_exp
p_gt_15 = math.exp(-lam_exp * 15.0)
p_cond = math.exp(-lam_exp * 25.0) / math.exp(-lam_exp * 10.0)
print("=== Part D: Exponential (mean = 12 min) ===")
print(f"lambda = {lam_exp:.6f}")
print(f"P(T &gt; 15) = {p_gt_15:.4f}")
print(f"P(T &gt; 25 | T &gt; 10) = {p_cond:.4f} (equals P(T &gt; 15) by memorylessness)")</code></pre>
<div class="out">=== Part A: Continuous PDF f(x) = x/8 on [0, 4] ===
c = 0.1250, integral check = 1.000000
P(1 &lt; X &lt;= 3) = 0.5000
E(X) = 2.6667, E(X^2) = 8.0000, V(X) = 0.8889
Median m = sqrt(8) = 2.8284
=== Part B: Normal Forward &amp; Inverse ===
z1 = -1.0000, z2 = 1.5000, P(600 &lt; X &lt; 700) = 0.7745
90th percentile: z = 1.2816, x = 691.2621 (table z=1.28 -&gt; 691.20)
15th percentile: z = -1.0364, x = 598.5427 (table z=-1.04 -&gt; 598.40)
=== Part C: Normal Approx to Binomial B(200, 0.20) ===
mu = 40.0000, sigma = 5.6569
Exact Binomial P(35 &lt; X &lt;= 48) = 0.7159
CC bounds [35.5, 48.5]: z_lo = -0.7955, z_hi = 1.5026
Normal approx (CC, exact z) = 0.7204
Normal approx (CC, 2-dec table z=-0.80, 1.50) = 0.7213
Trap (no CC, [35, 48]) = 0.7330
=== Part D: Exponential (mean = 12 min) ===
lambda = 0.083333
P(T &gt; 15) = 0.2865
P(T &gt; 25 | T &gt; 10) = 0.2865 (equals P(T &gt; 15) by memorylessness)</div>

<h3>Lời giải Bài 4</h3>
<p><strong>Phần A (Thống kê mô tả &amp; ngoại lai — Montgomery 6.1, 6.4):</strong><br>
(1) Tổng = 527, n = 9 ⇒ x̄ = 527 / 9 = <strong>58.5556 s</strong>. Chia Σ(x<sub>i</sub> − x̄)<sup>2</sup> cho n − 1 = 8 được s<sup>2</sup> = <strong>240.0278</strong> và s = <strong>15.4928 s</strong> (bẫy chia n = 9 cho số chệch thấp 213.3580).<br>
(2) Theo quy ước vị trí (n + 1)/4 của Montgomery (khớp Python <code>quantiles(..., method="exclusive")</code>): vị trí Q<sub>1</sub> = 10/4 = 2.5 → (48 + 51)/2 = <strong>49.5000</strong>; Trung vị ở vị trí 5 → <strong>55.0000</strong>; vị trí Q<sub>3</sub> = 30/4 = 7.5 → (60 + 64)/2 = <strong>62.0000</strong>; IQR = 62.0 − 49.5 = <strong>12.5000</strong>.<br>
(3) Rào ngoại lai: [49.5 − 18.75, 62.0 + 18.75] = <strong>[30.7500, 80.7500]</strong>; rào cực trên = 62.0 + 37.5 = 99.5000. Vậy <strong>96 là giá trị ngoại lai thường</strong> (vượt 80.75 nhưng dưới 99.50). Khi bỏ 96, trung bình sụt mạnh từ 58.5556 xuống <strong>53.8750</strong> (−4.68 s), trong khi trung vị chỉ nhích từ 55.0 sang <strong>54.0000</strong> (−1.0 s) — minh hoạ trực tiếp lý do trung vị bền trước ngoại lai.</p>
<p><strong>Phần B (CLT cho X̄ và X̄<sub>1</sub> − X̄<sub>2</sub> — Montgomery 7.2):</strong><br>
(1) SE(X̄) = 24 / √36 = <strong>4.0000 ms</strong>. Chuẩn hoá: z = (187 − 180) / 4 = 1.7500 ⇒ P(X̄ &gt; 187) = 1 − Φ(1.75) = <strong>0.0401</strong> (bẫy dùng σ = 24 ra 0.3853 — lệch gần gấp 10 lần!). Ngưỡng top 5%: c = 180 + 1.6449(4) = <strong>186.5794 ms</strong> (dùng bảng z<sub>0.05</sub> = 1.645 ra <strong>186.5800 ms</strong>).<br>
(2) Hiệu hai trung bình mẫu độc lập: μ<sub>hiệu</sub> = 52.0 − 50.0 = <strong>2.0000 mm</strong>; SE<sub>hiệu</sub> = √(4<sup>2</sup>/16 + 3<sup>2</sup>/9) = √(1 + 1) = √2 ≈ <strong>1.4142 mm</strong>. Chuẩn hoá: z = (4.5 − 2.0) / √2 = 1.7678 ⇒ P(X̄<sub>1</sub> − X̄<sub>2</sub> &gt; 4.5) = <strong>0.0385</strong> (tra bảng 2 chữ số z = 1.77 cho <strong>0.0384</strong> — lệch 0.0001 do làm tròn bảng).</p>
<pre><code class="language-python">import math
from statistics import mean, median, variance, pvariance, stdev, quantiles
from tk import *

# Exercise 4: Ch 5-6 — Descriptive stats, Montgomery quartiles/outliers, CLT Xbar &amp; Xbar1 - Xbar2

data = [42, 48, 51, 53, 55, 58, 60, 64, 96]
n = len(data)
xb = mean(data)
s2 = variance(data)
s = stdev(data)
pvar_trap = pvariance(data)
q1, med, q3 = quantiles(data, n=4, method="exclusive")
iqr = q3 - q1
lo_fence = q1 - 1.5 * iqr
hi_fence = q3 + 1.5 * iqr
ext_hi = q3 + 3.0 * iqr
clean = [x for x in data if x &lt;= hi_fence]

print("=== Part A: Descriptive Stats &amp; Outliers (n = 9) ===")
print(f"Sum = {sum(data)}, Mean x_bar = {xb:.4f}, Median = {med:.4f}")
print(f"Sample variance s^2 (n-1) = {s2:.4f}, s = {s:.4f}")
print(f"Trap pop variance (div n) = {pvar_trap:.4f}")
print(f"Q1 = {q1:.4f}, Q3 = {q3:.4f}, IQR = {iqr:.4f}")
print(f"Fences [Q1-1.5*IQR, Q3+1.5*IQR] = [{lo_fence:.4f}, {hi_fence:.4f}]")
print(f"Extreme upper fence Q3+3*IQR = {ext_hi:.4f}")
print(f"Outliers = {[x for x in data if x &lt; lo_fence or x &gt; hi_fence]}")
print(f"After removing 96: Mean = {mean(clean):.4f}, Median = {median(clean):.4f}")

# Part B(i): CLT for X_bar: mu=180, sigma=24, n=36
mu1, sig1, n1 = 180.0, 24.0, 36
se1 = sig1 / math.sqrt(n1)
z_xbar = (187.0 - mu1) / se1
p_gt_187 = 1.0 - z_cdf(z_xbar)
p_trap_sigma = 1.0 - z_cdf((187.0 - mu1) / sig1)
c_top5 = mu1 + z_ppf(0.95) * se1
c_top5_tab = mu1 + 1.645 * se1

print("=== Part B(i): CLT for X_bar ===")
print(f"SE(X_bar) = {se1:.4f}, z = {z_xbar:.4f}")
print(f"P(X_bar &gt; 187) = {p_gt_187:.4f}")
print(f"Trap (using sigma instead of SE): P = {p_trap_sigma:.4f}")
print(f"Top 5% cutoff c = {c_top5:.4f} (using z_0.05=1.645 -&gt; {c_top5_tab:.4f})")

# Part B(ii): Sampling distribution of X_bar1 - X_bar2
mu_a, sig_a, na = 52.0, 4.0, 16
mu_b, sig_b, nb = 50.0, 3.0, 9
mu_diff = mu_a - mu_b
se_diff = math.sqrt((sig_a ** 2) / na + (sig_b ** 2) / nb)
z_diff = (4.5 - mu_diff) / se_diff
p_diff_gt = 1.0 - z_cdf(z_diff)
p_diff_tab2 = 1.0 - z_cdf(round(z_diff, 2))

print("=== Part B(ii): Sampling Distribution of X_bar1 - X_bar2 ===")
print(f"mu_diff = {mu_diff:.4f}, SE_diff = {se_diff:.4f}, z = {z_diff:.4f}")
print(f"P(X_bar1 - X_bar2 &gt; 4.5) exact z = {p_diff_gt:.4f}")
print(f"With 2-dec table z = {round(z_diff, 2):.2f}: P = {p_diff_tab2:.4f}")</code></pre>
<div class="out">=== Part A: Descriptive Stats &amp; Outliers (n = 9) ===
Sum = 527, Mean x_bar = 58.5556, Median = 55.0000
Sample variance s^2 (n-1) = 240.0278, s = 15.4928
Trap pop variance (div n) = 213.3580
Q1 = 49.5000, Q3 = 62.0000, IQR = 12.5000
Fences [Q1-1.5*IQR, Q3+1.5*IQR] = [30.7500, 80.7500]
Extreme upper fence Q3+3*IQR = 99.5000
Outliers = [96]
After removing 96: Mean = 53.8750, Median = 54.0000
=== Part B(i): CLT for X_bar ===
SE(X_bar) = 4.0000, z = 1.7500
P(X_bar &gt; 187) = 0.0401
Trap (using sigma instead of SE): P = 0.3853
Top 5% cutoff c = 186.5794 (using z_0.05=1.645 -&gt; 186.5800)
=== Part B(ii): Sampling Distribution of X_bar1 - X_bar2 ===
mu_diff = 2.0000, SE_diff = 1.4142, z = 1.7678
P(X_bar1 - X_bar2 &gt; 4.5) exact z = 0.0385
With 2-dec table z = 1.77: P = 0.0384</div>

<h3>Lời giải Bài 5</h3>
<p><strong>Phần A (Biết σ — Montgomery 8.1):</strong><br>
SE = 6.0 / √25 = 1.2000.<br>
(1) KTC 95%: 82.4 ± 1.9600(1.2) = <strong>(80.0480, 84.7520) MPa</strong>; trung điểm = (80.0480 + 84.7520)/2 = 82.4000 = x̄ ✓; độ rộng = <strong>4.7039</strong>.<br>
(2) KTC 99%: 82.4 ± 2.5758(1.2) = <strong>(79.3090, 85.4910) MPa</strong>; độ rộng = <strong>6.1820</strong> (muốn chắc chắn hơn luôn phải trả giá bằng khoảng rộng hơn).</p>
<p><strong>Phần B (Chưa biết σ, phân phối t — Montgomery 8.2):</strong><br>
SE = 6.4 / √16 = 1.6000; df = 16 − 1 = 15.<br>
(1) KTC 95% hai phía theo t: 48.5 ± 2.1314(1.6) = <strong>(45.0897, 51.9103)</strong> (dùng bảng 3 chữ số t<sub>0.025,15</sub> = 2.131 cho <strong>(45.0904, 51.9096)</strong> — lệch 0.0007 do làm tròn bảng). Dùng nhầm z = 1.96 tạo ra khoảng bẫy quá hẹp (45.3640, 51.6360).<br>
(2) Cận trên tin cậy 95% một phía gom toàn bộ α = 0.05 về một đuôi (t<sub>0.05,15</sub> = 1.7531): μ ≤ 48.5 + 1.7531(1.6) = <strong>51.3049</strong> (bảng 1.753 cho 51.3048).</p>
<p><strong>Phần C (KTC tỷ lệ &amp; cỡ mẫu — Montgomery 8.4):</strong><br>
(1) p̂ = 148/400 = 0.3700; SE = √(0.37 × 0.63 / 400) = 0.0241. Với KTC 98%, α/2 = 0.01 ⇒ z<sub>0.01</sub> = 2.3263: 0.37 ± 2.3263(0.02414) = <strong>(0.3138, 0.4262)</strong> (khớp hệt bảng 3 chữ số z = 2.326 tới 4 chữ số thập phân!).<br>
(2) KTC 95% với E = 0.03 (z<sub>0.025</sub> = 1.96):<br>
(i) Trường hợp xấu nhất p = 0.5: n = (1.96 / 0.03)<sup>2</sup> × 0.25 = 1067.11 ⇒ làm tròn LÊN thành <strong>1068 sinh viên</strong>.<br>
(ii) Dùng mẫu thử p̂ = 0.37: n = (1.96 / 0.03)<sup>2</sup> × 0.37 × 0.63 = 994.97 ⇒ làm tròn LÊN thành <strong>995 sinh viên</strong>.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 5: Ch 7 — Confidence Intervals (z, t, proportion) &amp; Sample Size

# Part A: Known sigma: n=25, x_bar=82.4, sigma=6.0
n_a, xb_a, sig_a = 25, 82.4, 6.0
se_a = sig_a / math.sqrt(n_a)
z95 = z_ppf(0.975)
z99 = z_ppf(0.995)
me95 = z95 * se_a
me99 = z99 * se_a
ci95 = (xb_a - me95, xb_a + me95)
ci99 = (xb_a - me99, xb_a + me99)
ci95_tab = (xb_a - 1.96 * se_a, xb_a + 1.96 * se_a)

print("=== Part A: CI for Mean (sigma known) ===")
print(f"SE = {se_a:.4f}")
print(f"95% CI (exact z={z95:.4f}): ({ci95[0]:.4f}, {ci95[1]:.4f}), width = {2*me95:.4f}")
print(f"95% CI (table z=1.960):   ({ci95_tab[0]:.4f}, {ci95_tab[1]:.4f}), midpoint = {(ci95_tab[0]+ci95_tab[1])/2:.4f}")
print(f"99% CI (exact z={z99:.4f}): ({ci99[0]:.4f}, {ci99[1]:.4f}), width = {2*me99:.4f}")

# Part B: Unknown sigma: n=16, x_bar=48.5, s=6.4
n_b, xb_b, s_b = 16, 48.5, 6.4
df_b = n_b - 1
se_b = s_b / math.sqrt(n_b)
t_025_15 = t_ppf(0.975, df_b)
t_05_15 = t_ppf(0.95, df_b)
me_t = t_025_15 * se_b
ci_t = (xb_b - me_t, xb_b + me_t)
ci_t_tab = (xb_b - 2.131 * se_b, xb_b + 2.131 * se_b)
ub_95 = xb_b + t_05_15 * se_b
ub_95_tab = xb_b + 1.753 * se_b
trap_z_ci = (xb_b - 1.96 * se_b, xb_b + 1.96 * se_b)

print("=== Part B: CI for Mean (sigma unknown, t) ===")
print(f"df = {df_b}, SE = {se_b:.4f}")
print(f"95% two-sided t-CI (t={t_025_15:.4f}): ({ci_t[0]:.4f}, {ci_t[1]:.4f})")
print(f"95% two-sided t-CI (table t=2.131):   ({ci_t_tab[0]:.4f}, {ci_t_tab[1]:.4f})")
print(f"95% one-sided upper bound (t={t_05_15:.4f}): {ub_95:.4f} (table t=1.753 -&gt; {ub_95_tab:.4f})")
print(f"Trap (using z=1.96 instead of t): ({trap_z_ci[0]:.4f}, {trap_z_ci[1]:.4f})")

# Part C: Proportion CI (98%) &amp; Sample Size (95%, E=0.03)
n_c, x_c = 400, 148
phat = x_c / n_c
se_p = math.sqrt(phat * (1 - phat) / n_c)
z_01 = z_ppf(0.99)
me_p = z_01 * se_p
ci_p = (phat - me_p, phat + me_p)
ci_p_tab = (phat - 2.326 * se_p, phat + 2.326 * se_p)

E = 0.03
n_worst_exact = ((z95 / E) ** 2) * 0.25
n_worst_tab = ((1.96 / E) ** 2) * 0.25
n_pilot_exact = ((z95 / E) ** 2) * phat * (1 - phat)
n_pilot_tab = ((1.96 / E) ** 2) * phat * (1 - phat)

print("=== Part C: Proportion CI &amp; Sample Size ===")
print(f"p_hat = {phat:.4f}, SE(p_hat) = {se_p:.4f}")
print(f"98% CI (exact z={z_01:.4f}): ({ci_p[0]:.4f}, {ci_p[1]:.4f})")
print(f"98% CI (table z=2.326):   ({ci_p_tab[0]:.4f}, {ci_p_tab[1]:.4f})")
print(f"Sample size worst-case p=0.5: raw={n_worst_exact:.2f} (tab 1.96 -&gt; {n_worst_tab:.2f}) -&gt; ceil = {math.ceil(n_worst_tab)}")
print(f"Sample size pilot p=0.37:     raw={n_pilot_exact:.2f} (tab 1.96 -&gt; {n_pilot_tab:.2f}) -&gt; ceil = {math.ceil(n_pilot_tab)}")</code></pre>
<div class="out">=== Part A: CI for Mean (sigma known) ===
SE = 1.2000
95% CI (exact z=1.9600): (80.0480, 84.7520), width = 4.7039
95% CI (table z=1.960):   (80.0480, 84.7520), midpoint = 82.4000
99% CI (exact z=2.5758): (79.3090, 85.4910), width = 6.1820
=== Part B: CI for Mean (sigma unknown, t) ===
df = 15, SE = 1.6000
95% two-sided t-CI (t=2.1314): (45.0897, 51.9103)
95% two-sided t-CI (table t=2.131):   (45.0904, 51.9096)
95% one-sided upper bound (t=1.7531): 51.3049 (table t=1.753 -&gt; 51.3048)
Trap (using z=1.96 instead of t): (45.3640, 51.6360)
=== Part C: Proportion CI &amp; Sample Size ===
p_hat = 0.3700, SE(p_hat) = 0.0241
98% CI (exact z=2.3263): (0.3138, 0.4262)
98% CI (table z=2.326):   (0.3138, 0.4262)
Sample size worst-case p=0.5: raw=1067.07 (tab 1.96 -&gt; 1067.11) -&gt; ceil = 1068
Sample size pilot p=0.37:     raw=994.94 (tab 1.96 -&gt; 994.97) -&gt; ceil = 995</div>

<h3>Lời giải Bài 6</h3>
<p><strong>Phần A (Sai lầm loại II β &amp; Lực kiểm định — Montgomery 9.1–9.2):</strong><br>
(1) SE = 15 / √25 = 3.0 g. Miền bác bỏ H<sub>0</sub> là X̄ &gt; x̄<sub>c</sub> = 500 + 1.6449(3) = <strong>504.9346 g</strong> (bảng 1.645 cho 504.9350 g).<br>
(2) Khi trung bình thật là μ<sub>1</sub> = 507 g, không bác bỏ H<sub>0</sub> tức X̄ ≤ 504.9346:<br>
z<sub>β</sub> = (504.9346 − 507) / 3.0 = −0.6885 ⇒ β = Φ(−0.6885) = <strong>0.2456</strong> (bảng 2 chữ số z = −0.69 cho 0.2451), suy ra Lực kiểm định Power = 1 − β = <strong>0.7544</strong> (bảng: 0.7549). Tăng cỡ mẫu n sẽ thu nhỏ SE và kéo Lực tăng lên.</p>
<p><strong>Phần B (Kiểm định t một mẫu — Montgomery 9.3):</strong><br>
df = 20 − 1 = 19; SE = 28 / √20 = 6.2610 ms.<br>
t<sub>0</sub> = (264 − 250) / 6.2610 = <strong>2.2361</strong>.<br>
Vì t<sub>0.025,19</sub> = 2.093 &lt; 2.2361 &lt; 2.539 = t<sub>0.01,19</sub>, khoảng chặn P-value một phía đọc từ bảng t là <strong>0.01 &lt; P-value &lt; 0.025</strong> (P-value chính xác Python = <strong>0.0188</strong>). Do t<sub>0</sub> = 2.2361 &gt; t<sub>0.05,19</sub> = 1.7291 (và P = 0.0188 &lt; 0.05), ta <strong>bác bỏ H<sub>0</sub></strong>: ở mức ý nghĩa 5% có đủ bằng chứng độ trễ thanh toán trung bình đã vượt SLA 250 ms.</p>
<p><strong>Phần C (Kiểm định 1 tỷ lệ — Montgomery 9.5):</strong><br>
Kiểm điều kiện mẫu lớn: np<sub>0</sub> = 250(0.12) = 30 ≥ 5 và n(1 − p<sub>0</sub>) = 220 ≥ 5 ✓. Tỷ lệ mẫu p̂ = 42/250 = 0.1680.<br>
Dưới H<sub>0</sub>: p = 0.12, sai số chuẩn là SE<sub>0</sub> = √(0.12 × 0.88 / 250) = 0.0206 ⇒ z<sub>0</sub> = (0.1680 − 0.1200) / 0.02055 = <strong>2.3355</strong>.<br>
P-value hai phía = 2 · (1 − Φ(2.3355)) = <strong>0.0195</strong> &lt; 0.05 ⇒ <strong>bác bỏ H<sub>0</sub></strong>: tỉ lệ rời bỏ khác 12% một cách có ý nghĩa thống kê. Bẫy thay p̂ = 0.168 vào mẫu số làm phình SE, kéo z<sub>0</sub> tụt còn 2.0300 và P-value tăng lên 0.0424.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 6: Ch 8 — Type II Error (beta) &amp; Power, 1-sample t-test, 1-proportion z-test

# Part A: Z-test H0: mu=500 vs H1: mu&gt;500, sigma=15, n=25, alpha=0.05; true mu1=507
mu0, sig, n_a, alpha = 500.0, 15.0, 25, 0.05
se_a = sig / math.sqrt(n_a)
z_crit = z_ppf(1 - alpha)
x_crit_exact = mu0 + z_crit * se_a
x_crit_tab = mu0 + 1.645 * se_a

mu1 = 507.0
z_beta_exact = (x_crit_exact - mu1) / se_a
beta_exact = z_cdf(z_beta_exact)
power_exact = 1.0 - beta_exact

z_beta_tab = (x_crit_tab - mu1) / se_a
beta_tab2 = z_cdf(round(z_beta_tab, 2))
power_tab2 = 1.0 - beta_tab2

print("=== Part A: Type II Error (beta) &amp; Power ===")
print(f"SE = {se_a:.4f}, z_0.05 = {z_crit:.4f}")
print(f"Cutoff x_bar_c (exact) = {x_crit_exact:.4f}, (tab 1.645) = {x_crit_tab:.4f}")
print(f"Under mu1 = 507: z_beta = {z_beta_exact:.4f}")
print(f"beta (exact) = {beta_exact:.4f}, Power = 1 - beta = {power_exact:.4f}")
print(f"beta (2-dec z={round(z_beta_tab,2):.2f}) = {beta_tab2:.4f}, Power = {power_tab2:.4f}")

# Part B: 1-sample t-test: H0: mu=250 vs H1: mu&gt;250, n=20, x_bar=264, s=28, alpha=0.05
n_b, xb_b, s_b, mu0_b = 20, 264.0, 28.0, 250.0
df_b = n_b - 1
se_b = s_b / math.sqrt(n_b)
t0_b = (xb_b - mu0_b) / se_b
t_crit_1tail = t_ppf(0.95, df_b)
t_crit_2tail = t_ppf(0.975, df_b)
p_1tail = 1.0 - t_cdf(t0_b, df_b)
p_2tail = 2.0 * p_1tail

print("=== Part B: 1-Sample t-test (One-Sided Upper) ===")
print(f"df = {df_b}, SE = {se_b:.4f}, t0 = {t0_b:.4f}")
print(f"t_0.05,19 = {t_crit_1tail:.4f}, t_0.025,19 = {t_crit_2tail:.4f}, t_0.01,19 = {t_ppf(0.99, df_b):.4f}")
print(f"One-sided P-value = {p_1tail:.4f} (Table bracket: 0.01 &lt; P &lt; 0.025)")
print(f"Two-sided P-value (trap if misread) = {p_2tail:.4f}")
print(f"Decision at alpha=0.05: {'Reject H0' if p_1tail &lt; 0.05 else 'Fail to reject H0'}")

# Part C: 1-proportion z-test: H0: p=0.12 vs H1: p!=0.12, n=250, x=42, alpha=0.05
n_c, x_c, p0 = 250, 42, 0.12
phat = x_c / n_c
se_null = math.sqrt(p0 * (1 - p0) / n_c)
z0_c = (phat - p0) / se_null
p_val_c = 2.0 * (1.0 - z_cdf(abs(z0_c)))

# Trap: using p_hat in denominator
se_trap = math.sqrt(phat * (1 - phat) / n_c)
z0_trap = (phat - p0) / se_trap
p_val_trap = 2.0 * (1.0 - z_cdf(abs(z0_trap)))

print("=== Part C: 1-Proportion z-test (Two-Sided) ===")
print(f"p_hat = {phat:.4f}, np0 = {n_c*p0:.1f}, n(1-p0) = {n_c*(1-p0):.1f}")
print(f"SE under H0 (using p0=0.12) = {se_null:.4f}, z0 = {z0_c:.4f}, P-value = {p_val_c:.4f}")
print(f"Trap (using p_hat=0.168 in SE): SE = {se_trap:.4f}, z0 = {z0_trap:.4f}, P-value = {p_val_trap:.4f}")
print(f"Decision at alpha=0.05: {'Reject H0' if p_val_c &lt; 0.05 else 'Fail to reject H0'}")</code></pre>
<div class="out">=== Part A: Type II Error (beta) &amp; Power ===
SE = 3.0000, z_0.05 = 1.6449
Cutoff x_bar_c (exact) = 504.9346, (tab 1.645) = 504.9350
Under mu1 = 507: z_beta = -0.6885
beta (exact) = 0.2456, Power = 1 - beta = 0.7544
beta (2-dec z=-0.69) = 0.2451, Power = 0.7549
=== Part B: 1-Sample t-test (One-Sided Upper) ===
df = 19, SE = 6.2610, t0 = 2.2361
t_0.05,19 = 1.7291, t_0.025,19 = 2.0930, t_0.01,19 = 2.5395
One-sided P-value = 0.0188 (Table bracket: 0.01 &lt; P &lt; 0.025)
Two-sided P-value (trap if misread) = 0.0375
Decision at alpha=0.05: Reject H0
=== Part C: 1-Proportion z-test (Two-Sided) ===
p_hat = 0.1680, np0 = 30.0, n(1-p0) = 220.0
SE under H0 (using p0=0.12) = 0.0206, z0 = 2.3355, P-value = 0.0195
Trap (using p_hat=0.168 in SE): SE = 0.0236, z0 = 2.0300, P-value = 0.0424
Decision at alpha=0.05: Reject H0</div>

<h3>Lời giải Bài 7</h3>
<p><strong>Phần A (t gộp vs t Welch — Montgomery 10.2):</strong><br>
(1) <em>Giả sử phương sai bằng nhau (t gộp):</em> df = 15 + 12 − 2 = <strong>25</strong>; s<sub>p</sub><sup>2</sup> = (14 × 5.2<sup>2</sup> + 11 × 6.1<sup>2</sup>) / 25 = <strong>31.5148</strong> ⇒ s<sub>p</sub> = <strong>5.6138</strong> (nằm gọn giữa 5.2 và 6.1 ✓); SE = 5.6138 · √(1/15 + 1/12) = 2.1742; t<sub>0</sub> = (42.4 − 37.8) / 2.1742 = <strong>2.1157</strong>. Vì 2.1157 &gt; t<sub>0.025,25</sub> = 2.0595 (P = <strong>0.0445</strong> &lt; 0.05), <strong>t gộp bác bỏ H<sub>0</sub></strong>! KTC 95% = (0.1221, 9.0779), độ rộng W = <strong>8.9558</strong>.<br>
(2) <em>Không giả sử phương sai bằng nhau (t Welch):</em> SE<sub>W</sub> = √(5.2<sup>2</sup>/15 + 6.1<sup>2</sup>/12) = 2.2144; t<sub>0</sub> = 4.6 / 2.2144 = <strong>2.0773</strong>; bậc tự do Welch–Satterthwaite ν = 21.7355 → làm tròn xuống df = <strong>21</strong> (Montgomery 10.2). Lúc này t<sub>0.025,21</sub> = 2.0796 &gt; 2.0773 (P = <strong>0.0502</strong> &gt; 0.05), nên <strong>t Welch KHÔNG bác bỏ H<sub>0</sub>!</strong> Chính vì thế đọc kỹ cụm "assume equal variances" hay "do not assume equal variances" trong đề FE là sống còn.</p>
<p><strong>Phần B (Hai tỷ lệ — Montgomery 10.6):</strong><br>
p̂<sub>1</sub> = 56/200 = 0.2800; p̂<sub>2</sub> = 40/200 = 0.2000; hiệu = 0.0800.<br>
(1) <em>Kiểm định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> (GỘP):</em> p̂ = (56 + 40) / 400 = 0.2400; SE<sub>gộp</sub> = √(0.24 × 0.76 × (1/200 + 1/200)) = 0.0427; z<sub>0</sub> = 0.0800 / 0.04271 = <strong>1.8732</strong>; P-value hai phía = <strong>0.0610</strong> &gt; 0.05 ⇒ <strong>không bác bỏ H<sub>0</sub></strong>.<br>
(2) <em>KTC 95% (KHÔNG GỘP):</em> SE<sub>không gộp</sub> = √(0.28(0.72)/200 + 0.20(0.80)/200) = 0.0425; KTC 95% = 0.0800 ± 1.96(0.04252) = <strong>(−0.0033, 0.1633)</strong>. Số 0 nằm trong (−0.0033, 0.1633), khớp hoàn toàn kết luận không bác bỏ H<sub>0</sub> ở mức α = 0.05!</p>
<p><strong>Phần C (Hồi quy tuyến tính đơn — Montgomery 11.2–11.4, 11.8):</strong><br>
(1) x̄ = 180/12 = 15.0, ȳ = 540/12 = 45.0; S<sub>xx</sub> = 2900 − 180<sup>2</sup>/12 = <strong>200.0</strong>; S<sub>yy</sub> = 25800 − 540<sup>2</sup>/12 = <strong>1500.0</strong>; S<sub>xy</sub> = 8560 − (180 × 540)/12 = <strong>460.0</strong>. Suy ra β̂<sub>1</sub> = 460/200 = <strong>2.3000</strong> và β̂<sub>0</sub> = 45 − 2.30(15) = <strong>10.5000</strong>.<br>
(2) SS<sub>R</sub> = 2.30 × 460 = <strong>1058.0</strong>; SS<sub>E</sub> = 1500 − 1058 = <strong>442.0</strong>; df = 12 − 2 = 10 ⇒ σ̂<sup>2</sup> = 442/10 = <strong>44.2000</strong> (σ̂ = 6.6483); R<sup>2</sup> = 1058/1500 = <strong>0.7053</strong>; r = 460/√(200 × 1500) = <strong>0.8398</strong> (kiểm: 0.8398<sup>2</sup> = 0.7053 ✓).<br>
(3) se(β̂<sub>1</sub>) = √(44.2/200) = <strong>0.4701</strong>; t<sub>0</sub>(β<sub>1</sub> = 0) = 2.30 / 0.4701 = <strong>4.8925</strong> (P = 0.000630 &lt; 0.05 ⇒ bác bỏ H<sub>0</sub>); ANOVA F<sub>0</sub> = 1058 / 44.2 = <strong>23.9367</strong> = 4.8925<sup>2</sup> ✓; và t<sub>0</sub>(ρ = 0) = 0.8398 · √10 / √(1 − 0.7053) = <strong>4.8925</strong> ✓.<br>
(4) Kiểm định mốc khác 0 là H<sub>0</sub>: β<sub>1</sub> = 1.5: t<sub>0</sub> = (2.30 − 1.50) / 0.4701 = <strong>1.7017</strong>. Vì |1.7017| &lt; t<sub>0.025,10</sub> = 2.2281 (P = <strong>0.1196</strong> &gt; 0.05), <strong>không bác bỏ H<sub>0</sub>: β<sub>1</sub> = 1.5</strong>.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 7: Ch 9-10 — Two-Sample Pooled/Welch t, Two Proportions, and Simple Linear Regression

# Part A: Two means (sigma unknown): Cluster A (n1=15, x1=42.4, s1=5.2) vs Cluster B (n2=12, x2=37.8, s2=6.1)
n1, x1, s1 = 15, 42.4, 5.2
n2, x2, s2 = 12, 37.8, 6.1
df_pool = n1 + n2 - 2
sp2 = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / df_pool
sp = math.sqrt(sp2)
se_pool = sp * math.sqrt(1.0 / n1 + 1.0 / n2)
t0_pool = (x1 - x2) / se_pool
t_crit_pool = t_ppf(0.975, df_pool)
p_pool = 2.0 * (1.0 - t_cdf(abs(t0_pool), df_pool))
ci_pool = ((x1 - x2) - t_crit_pool * se_pool, (x1 - x2) + t_crit_pool * se_pool)
w_pool = 2.0 * t_crit_pool * se_pool

# Welch comparison (Montgomery floor df)
v1, v2 = s1 ** 2 / n1, s2 ** 2 / n2
se_welch = math.sqrt(v1 + v2)
t0_welch = (x1 - x2) / se_welch
df_welch_raw = ((v1 + v2) ** 2) / ((v1 ** 2) / (n1 - 1) + (v2 ** 2) / (n2 - 1))
df_welch = math.floor(df_welch_raw)
t_crit_welch = t_ppf(0.975, df_welch)
p_welch = 2.0 * (1.0 - t_cdf(abs(t0_welch), df_welch))

print("=== Part A: Two-Sample Pooled t vs Welch t ===")
print(f"Pooled: s_p^2 = {sp2:.4f}, s_p = {sp:.4f}, SE = {se_pool:.4f}, df = {df_pool}")
print(f"Pooled: t0 = {t0_pool:.4f}, t_0.025,25 = {t_crit_pool:.4f}, P-value = {p_pool:.4f}")
print(f"Pooled 95% CI: ({ci_pool[0]:.4f}, {ci_pool[1]:.4f}), Width = {w_pool:.4f}")
print(f"Welch:  SE = {se_welch:.4f}, t0 = {t0_welch:.4f}, raw_df = {df_welch_raw:.4f} -&gt; floor df = {df_welch}")
print(f"Welch:  t_0.025,{df_welch} = {t_crit_welch:.4f}, P-value = {p_welch:.4f}")

# Part B: Two proportions: A (n=200, x=56) vs B (n=200, x=40)
na, xa = 200, 56
nb, xb = 200, 40
p1, p2 = xa / na, xb / nb
p_pool_prop = (xa + xb) / (na + nb)
se_test = math.sqrt(p_pool_prop * (1 - p_pool_prop) * (1.0 / na + 1.0 / nb))
z0_prop = (p1 - p2) / se_test
p_val_prop = 2.0 * (1.0 - z_cdf(abs(z0_prop)))

se_ci = math.sqrt(p1 * (1 - p1) / na + p2 * (1 - p2) / nb)
z95 = z_ppf(0.975)
ci_prop = ((p1 - p2) - z95 * se_ci, (p1 - p2) + z95 * se_ci)
ci_prop_tab = ((p1 - p2) - 1.96 * se_ci, (p1 - p2) + 1.96 * se_ci)
z0_trap_unpooled = (p1 - p2) / se_ci

print("=== Part B: Two Proportions (Pooled Test vs Unpooled CI) ===")
print(f"p1 = {p1:.4f}, p2 = {p2:.4f}, diff = {p1 - p2:.4f}, p_pooled = {p_pool_prop:.4f}")
print(f"Test (pooled SE={se_test:.4f}): z0 = {z0_prop:.4f}, P-value = {p_val_prop:.4f}")
print(f"Trap (unpooled SE={se_ci:.4f} in test): z0_trap = {z0_trap_unpooled:.4f}")
print(f"95% CI (unpooled, exact z): ({ci_prop[0]:.4f}, {ci_prop[1]:.4f})")
print(f"95% CI (unpooled, z=1.96):  ({ci_prop_tab[0]:.4f}, {ci_prop_tab[1]:.4f})")

# Part C: Regression from 5 sums: n=12, sum_x=180, sum_y=540, sum_x2=2900, sum_y2=25800, sum_xy=8560
n_r = 12
sx, sy, sx2, sy2, sxy_raw = 180.0, 540.0, 2900.0, 25800.0, 8560.0
xb_r, yb_r = sx / n_r, sy / n_r
Sxx = sx2 - (sx ** 2) / n_r
Syy = sy2 - (sy ** 2) / n_r
Sxy = sxy_raw - (sx * sy) / n_r
b1 = Sxy / Sxx
b0 = yb_r - b1 * xb_r
SSR = b1 * Sxy
SSE = Syy - SSR
df_r = n_r - 2
s2_hat = SSE / df_r
s_hat = math.sqrt(s2_hat)
R2 = SSR / Syy
r = Sxy / math.sqrt(Sxx * Syy)
se_b1 = math.sqrt(s2_hat / Sxx)
t0_b1 = b1 / se_b1
t0_rho = r * math.sqrt(df_r) / math.sqrt(1 - r ** 2)
F0 = (SSR / 1.0) / s2_hat
p_b1 = 2.0 * (1.0 - t_cdf(abs(t0_b1), df_r))
t0_b1_15 = (b1 - 1.5) / se_b1
p_b1_15 = 2.0 * (1.0 - t_cdf(abs(t0_b1_15), df_r))

print("=== Part C: Simple Linear Regression &amp; Correlation ===")
print(f"x_bar = {xb_r:.4f}, y_bar = {yb_r:.4f}")
print(f"Sxx = {Sxx:.4f}, Syy = {Syy:.4f}, Sxy = {Sxy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"SSR = {SSR:.4f}, SSE = {SSE:.4f}, sigma_hat^2 = {s2_hat:.4f}, sigma_hat = {s_hat:.4f}")
print(f"R^2 = {R2:.4f}, r = {r:.4f}, r^2 = {r**2:.4f}")
print(f"se(b1) = {se_b1:.4f}, t0(b1=0) = {t0_b1:.4f}, t0(rho=0) = {t0_rho:.4f}")
print(f"F0 = {F0:.4f}, t0^2 = {t0_b1**2:.4f}, P-value(b1=0) = {p_b1:.6f}")
print(f"Test H0: b1 = 1.5 -&gt; t0 = {t0_b1_15:.4f}, t_0.025,10 = {t_ppf(0.975, df_r):.4f}, P-value = {p_b1_15:.4f}")</code></pre>
<div class="out">=== Part A: Two-Sample Pooled t vs Welch t ===
Pooled: s_p^2 = 31.5148, s_p = 5.6138, SE = 2.1742, df = 25
Pooled: t0 = 2.1157, t_0.025,25 = 2.0595, P-value = 0.0445
Pooled 95% CI: (0.1221, 9.0779), Width = 8.9558
Welch:  SE = 2.2144, t0 = 2.0773, raw_df = 21.7355 -&gt; floor df = 21
Welch:  t_0.025,21 = 2.0796, P-value = 0.0502
=== Part B: Two Proportions (Pooled Test vs Unpooled CI) ===
p1 = 0.2800, p2 = 0.2000, diff = 0.0800, p_pooled = 0.2400
Test (pooled SE=0.0427): z0 = 1.8732, P-value = 0.0610
Trap (unpooled SE=0.0425 in test): z0_trap = 1.8814
95% CI (unpooled, exact z): (-0.0033, 0.1633)
95% CI (unpooled, z=1.96):  (-0.0033, 0.1633)
=== Part C: Simple Linear Regression &amp; Correlation ===
x_bar = 15.0000, y_bar = 45.0000
Sxx = 200.0000, Syy = 1500.0000, Sxy = 460.0000
b1 = 2.3000, b0 = 10.5000
SSR = 1058.0000, SSE = 442.0000, sigma_hat^2 = 44.2000, sigma_hat = 6.6483
R^2 = 0.7053, r = 0.8398, r^2 = 0.7053
se(b1) = 0.4701, t0(b1=0) = 4.8925, t0(rho=0) = 4.8925
F0 = 23.9367, t0^2 = 23.9367, P-value(b1=0) = 0.000630
Test H0: b1 = 1.5 -&gt; t0 = 1.7017, t_0.025,10 = 2.2281, P-value = 0.1196</div>

<h3>Lời giải Bài 8</h3>
<p><strong>(a) Bayes (Ch 2, M-2.7):</strong> P(Defective) = 0.65(0.02) + 0.35(0.05) = 0.0130 + 0.0175 = <strong>0.0305</strong> ⇒ P(Line 2 | Defective) = 0.0175 / 0.0305 = <strong>0.5738</strong>. Dù Dây chuyền 2 chỉ làm 35% sản lượng, nó chiếm hơn 57% số bo mạch lỗi.</p>
<p><strong>(b) Chuẩn &amp; CLT (Ch 4 &amp; Ch 6, M-4.6 &amp; M-7.2):</strong><br>
(i) Một bo mạch đơn lẻ: khoảng chuẩn [1.52, 1.68] đúng bằng ±0.08 mm = ±2.00σ quanh μ = 1.60 mm ⇒ P(ngoài chuẩn) = 2 · (1 − Φ(2.00)) = <strong>0.0455</strong> (4.55%).<br>
(ii) Trung bình mẫu n = 16: SE(X̄) = 0.04 / √16 = 0.0100 mm ⇒ z = (1.62 − 1.60) / 0.0100 = +2.0000 ⇒ P(X̄ &gt; 1.62) = 1 − Φ(2.00) = <strong>0.0228</strong>.</p>
<p><strong>(c) KTC t &amp; kiểm định t một mẫu (Ch 7–8, M-8.2 &amp; M-9.3):</strong><br>
df = 25 − 1 = 24; SE = 4.5 / √25 = 0.9000 N.<br>
KTC 95% hai phía: 46.8 ± 2.0639(0.90) = <strong>(44.9425, 48.6575) N</strong> (dùng bảng t<sub>0.025,24</sub> = 2.064 cho (44.9424, 48.6576)).<br>
Kiểm định một phía H<sub>0</sub>: μ = 45 vs H<sub>1</sub>: μ &gt; 45: t<sub>0</sub> = (46.8 − 45.0) / 0.90 = <strong>2.0000</strong>. Vì 2.0000 &gt; t<sub>0.05,24</sub> = 1.7109 (P-value một phía = <strong>0.0285</strong> &lt; 0.05), ta <strong>bác bỏ H<sub>0</sub></strong>! Chú ý một chi tiết cực tinh tế: KTC 95% <em>hai phía</em> vẫn vừa khít chứa 45.0 (44.9425 &lt; 45.0), nhưng kiểm định <em>một phía</em> α = 0.05 lại bác bỏ H<sub>0</sub> vì toàn bộ ngân sách 5% dồn về đuôi phải!</p>
<p><strong>(d) Hồi quy tuyến tính đơn (Ch 10, M-11.2–11.4, 11.8):</strong><br>
x̄ = 2200/10 = 220.0, ȳ = 140/10 = 14.0.<br>
β̂<sub>1</sub> = −480 / 1600 = <strong>−0.3000</strong>; β̂<sub>0</sub> = 14.0 − (−0.30)(220) = <strong>80.0000</strong> ⇒ <strong>ŷ = 80.0 − 0.30x</strong>.<br>
SS<sub>R</sub> = (−0.30)(−480) = 144.0; SS<sub>E</sub> = 196 − 144 = 52.0; df = 10 − 2 = 8 ⇒ σ̂<sup>2</sup> = 52/8 = <strong>6.5000</strong>; R<sup>2</sup> = 144/196 = <strong>0.7347</strong>; r = −480 / √(1600 × 196) = <strong>−0.8571</strong>.<br>
se(β̂<sub>1</sub>) = √(6.5 / 1600) = 0.0637 ⇒ t<sub>0</sub> = −0.30 / 0.06374 = <strong>−4.7068</strong>; |−4.7068| &gt; t<sub>0.025,8</sub> = 2.3060 (P = <strong>0.0015</strong> &lt; 0.05) ⇒ <strong>bác bỏ H<sub>0</sub></strong>: nhiệt độ lò cao hơn trong khoảng [200, 240] °C gắn chặt với số lỗi ít hơn.<br>
Dự báo tại x = 225 °C: ŷ = 80.0 − 0.30(225) = <strong>12.5000 lỗi/ngày</strong> — đây là <strong>nội suy (interpolation)</strong> hợp lệ vì 225 nằm trong khoảng đo [200, 240] °C (nếu ngoại suy lên 300 °C sẽ ra −10 lỗi, vô lý ngay lập tức!).</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 8: Full-Course English Integrative FE / ABET a2 Case — NovaCircuit Electronics

# (a) Ch 2 Bayes: Line 1 (65%, defect 2%), Line 2 (35%, defect 5%)
p_L1, p_L2 = 0.65, 0.35
p_D_L1, p_D_L2 = 0.02, 0.05
p_D = p_L1 * p_D_L1 + p_L2 * p_D_L2
p_L2_given_D = (p_L2 * p_D_L2) / p_D

print("=== (a) Ch 2 Bayes ===")
print(f"P(Defective) = {p_D:.6f}")
print(f"P(Line 2 | Defective) = {p_L2_given_D:.4f}")

# (b) Ch 4 Normal + Ch 6 CLT: X ~ N(1.60, 0.04^2), spec [1.52, 1.68]; sample n=16, P(X_bar &gt; 1.62)
mu_t, sig_t = 1.60, 0.04
z_spec = (1.68 - mu_t) / sig_t
p_out_of_spec = 2.0 * (1.0 - z_cdf(z_spec))
n_t = 16
se_t = sig_t / math.sqrt(n_t)
z_bar = (1.62 - mu_t) / se_t
p_bar_gt = 1.0 - z_cdf(z_bar)

print("=== (b) Ch 4 Normal &amp; Ch 6 CLT ===")
print(f"Single board z = +/-{z_spec:.2f}, P(out of spec) = {p_out_of_spec:.4f}")
print(f"Sample n=16: SE = {se_t:.4f}, z(X_bar &gt; 1.62) = {z_bar:.4f}, P(X_bar &gt; 1.62) = {p_bar_gt:.4f}")

# (c) Ch 7-8 t-CI &amp; t-test: n=25, x_bar=46.8, s=4.5; 95% CI &amp; test H0: mu=45 vs H1: mu&gt;45
n_s, xb_s, s_s, mu0_s = 25, 46.8, 4.5, 45.0
df_s = n_s - 1
se_s = s_s / math.sqrt(n_s)
t_025_24 = t_ppf(0.975, df_s)
t_05_24 = t_ppf(0.95, df_s)
ci_s = (xb_s - t_025_24 * se_s, xb_s + t_025_24 * se_s)
ci_s_tab = (xb_s - 2.064 * se_s, xb_s + 2.064 * se_s)
t0_s = (xb_s - mu0_s) / se_s
p_s_1tail = 1.0 - t_cdf(t0_s, df_s)

print("=== (c) Ch 7-8 t-CI &amp; t-Test ===")
print(f"df = {df_s}, SE = {se_s:.4f}")
print(f"95% t-CI (exact t={t_025_24:.4f}): ({ci_s[0]:.4f}, {ci_s[1]:.4f})")
print(f"95% t-CI (table t=2.064):   ({ci_s_tab[0]:.4f}, {ci_s_tab[1]:.4f})")
print(f"Test H0: mu=45 vs H1: mu&gt;45: t0 = {t0_s:.4f}, t_0.05,24 = {t_05_24:.4f}, P-value = {p_s_1tail:.4f}")

# (d) Ch 10 Regression: n=10, sum_x=2200, sum_y=140, Sxx=1600, Syy=196, Sxy=-480
n_reg = 10
xb_reg, yb_reg = 2200.0 / n_reg, 140.0 / n_reg
Sxx, Syy, Sxy = 1600.0, 196.0, -480.0
b1 = Sxy / Sxx
b0 = yb_reg - b1 * xb_reg
SSR = b1 * Sxy
SSE = Syy - SSR
df_reg = n_reg - 2
mse = SSE / df_reg
se_b1 = math.sqrt(mse / Sxx)
t0_reg = b1 / se_b1
p_reg = 2.0 * (1.0 - t_cdf(abs(t0_reg), df_reg))
r = Sxy / math.sqrt(Sxx * Syy)
R2 = r ** 2
y_hat_225 = b0 + b1 * 225.0

print("=== (d) Ch 10 Simple Linear Regression ===")
print(f"x_bar = {xb_reg:.2f}, y_bar = {yb_reg:.2f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"SSR = {SSR:.4f}, SSE = {SSE:.4f}, MSE = {mse:.4f}, R^2 = {R2:.4f}, r = {r:.4f}")
print(f"se(b1) = {se_b1:.4f}, t0 = {t0_reg:.4f}, t_0.025,8 = {t_ppf(0.975, df_reg):.4f}, P-value = {p_reg:.4f}")
print(f"Predicted defects at x = 225 C (interpolation in [200, 240]): y_hat = {y_hat_225:.4f}")</code></pre>
<div class="out">=== (a) Ch 2 Bayes ===
P(Defective) = 0.030500
P(Line 2 | Defective) = 0.5738
=== (b) Ch 4 Normal &amp; Ch 6 CLT ===
Single board z = +/-2.00, P(out of spec) = 0.0455
Sample n=16: SE = 0.0100, z(X_bar &gt; 1.62) = 2.0000, P(X_bar &gt; 1.62) = 0.0228
=== (c) Ch 7-8 t-CI &amp; t-Test ===
df = 24, SE = 0.9000
95% t-CI (exact t=2.0639): (44.9425, 48.6575)
95% t-CI (table t=2.064):   (44.9424, 48.6576)
Test H0: mu=45 vs H1: mu&gt;45: t0 = 2.0000, t_0.05,24 = 1.7109, P-value = 0.0285
=== (d) Ch 10 Simple Linear Regression ===
x_bar = 220.00, y_bar = 14.00
b1 = -0.3000, b0 = 80.0000
SSR = 144.0000, SSE = 52.0000, MSE = 6.5000, R^2 = 0.7347, r = -0.8571
se(b1) = 0.0637, t0 = -4.7068, t_0.025,8 = 2.3060, P-value = 0.0015
Predicted defects at x = 225 C (interpolation in [200, 240]): y_hat = 12.5000</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Thay vì học thuộc lòng công thức, hãy lưu và chạy <code>11-mo-phong.py</code> (<code>python3 11-mo-phong.py</code> trên Mac/Linux hoặc <code>py 11-mo-phong.py</code> trên Windows) để <strong>nhìn tận mắt</strong> ba trụ cột lớn nhất của MAS291 hiện lên từ mô phỏng ngẫu nhiên: (1) 50,000 request mô phỏng xác nhận xác suất hậu nghiệm Bayes của Bài 1C; (2) 5,000 mẫu cỡ n = 16 cho thấy KTC t đạt độ phủ thật 95.2% còn bẫy dùng z = 1.96 tụt xuống 93.4%; và (3) 5,000 đề FE 50 câu trong 60 phút với khối lượng căng 68 phút giả định chứng minh chiến lược 3 lượt kéo xác suất đạt ≥ 8.0/10 tăng gần gấp đôi (từ 25.5% lên 47.3%)!</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

# Cross-Course Monte Carlo Verification: 3 Pillars of MAS291
random.seed(12711)

# Sim 1: Bayes Base-Rate (Exercise 1C: S1=50%/1.2%, S2=30%/2.5%, S3=20%/4.0%)
M1 = 50000
err_total = 0
err_s3 = 0
for _ in range(M1):
    u = random.random()
    if u &lt; 0.50:
        srv, r = "S1", 0.012
    elif u &lt; 0.80:
        srv, r = "S2", 0.025
    else:
        srv, r = "S3", 0.040
    if random.random() &lt; r:
        err_total += 1
        if srv == "S3":
            err_s3 += 1

p_err_th = 0.50 * 0.012 + 0.30 * 0.025 + 0.20 * 0.040
p_s3_th = (0.20 * 0.040) / p_err_th
print("=== Sim 1: Bayes Base-Rate (50,000 simulated requests) ===")
print(f"Empirical P(Error) = {err_total/M1:.4f} (Theory = {p_err_th:.4f})")
print(f"Empirical P(S3 | Error) = {err_s3/err_total:.4f} (Theory = {p_s3_th:.4f})")

# Sim 2: 95% CI Coverage — t-CI (df=15) vs Trap z-CI (1.96) when n=16, sigma unknown
M2 = 5000
n_ci = 16
mu_true, sig_true = 50.0, 8.0
t_crit = t_ppf(0.975, n_ci - 1)
z_crit = z_ppf(0.975)
cov_t = 0
cov_z = 0
for _ in range(M2):
    samp = [random.gauss(mu_true, sig_true) for _ in range(n_ci)]
    xb = mean(samp)
    se = stdev(samp) / math.sqrt(n_ci)
    if xb - t_crit * se &lt;= mu_true &lt;= xb + t_crit * se:
        cov_t += 1
    if xb - z_crit * se &lt;= mu_true &lt;= xb + z_crit * se:
        cov_z += 1

print("=== Sim 2: 95% CI Coverage (5,000 samples, n=16, sigma unknown) ===")
print(f"Correct t-CI (t_0.025,15 = {t_crit:.3f}): coverage = {cov_t/M2:.4f} (target 0.9500)")
print(f"Trap    z-CI (z_0.025    = {z_crit:.3f}): coverage = {cov_z/M2:.4f} (under-covers!)")

# Sim 3: 50-Question FE Exam (60-min limit, tight workload ~68 min total, assumed params)
# Mix: 20 quick (0.70m, p=0.92), 20 standard (1.40m, p=0.80), 10 heavy (2.60m, p=0.65)
# Total needed = 14 + 28 + 26 = 68.0 min &gt; 60.0 min
M3 = 5000
base_q = [("Q", 0.70, 0.92)] * 20 + [("S", 1.40, 0.80)] * 20 + [("H", 2.60, 0.65)] * 10

def run_exam(order):
    t_used = 0.0
    score = 0.0
    unanswered = 0
    for _, dt, p_ok in order:
        if t_used + dt &lt;= 60.0:
            t_used += dt
            score += 0.2 if random.random() &lt; p_ok else 0.0
        else:
            unanswered += 1
            score += 0.2 if random.random() &lt; 0.25 else 0.0
    return score, unanswered

lin_scores, pass3_scores = [], []
lin_un, pass3_un = [], []
for _ in range(M3):
    q = list(base_q)
    random.shuffle(q)
    sc1, u1 = run_exam(q)
    lin_scores.append(sc1)
    lin_un.append(u1)
    rank = {"Q": 0, "S": 1, "H": 2}
    q_sorted = sorted(q, key=lambda x: rank[x[0]])
    sc2, u2 = run_exam(q_sorted)
    pass3_scores.append(sc2)
    pass3_un.append(u2)

print("=== Sim 3: 50-Question FE Strategy (5,000 runs, 60-min limit, assumed tight workload 68m) ===")
print(f"Linear 1-&gt;50: mean score = {mean(lin_scores):.2f}/10, P(score &gt;= 8.0) = {sum(s&gt;=8.0 for s in lin_scores)/M3:.4f}, avg guessed = {mean(lin_un):.2f}")
print(f"3-Pass Order: mean score = {mean(pass3_scores):.2f}/10, P(score &gt;= 8.0) = {sum(s&gt;=8.0 for s in pass3_scores)/M3:.4f}, avg guessed = {mean(pass3_un):.2f}")
print("ASCII Score Distribution (3-Pass vs Linear):")
for lo, hi in [(5.0, 6.0), (6.0, 7.0), (7.0, 8.0), (8.0, 9.0), (9.0, 10.1)]:
    c_lin = sum(lo &lt;= s &lt; hi for s in lin_scores) / M3
    c_p3 = sum(lo &lt;= s &lt; hi for s in pass3_scores) / M3
    b_lin = "#" * int(round(c_lin * 40))
    b_p3 = "=" * int(round(c_p3 * 40))
    lbl = f"[{lo:.0f},{min(hi,10):.0f})" if hi &lt; 10 else "[9,10]"
    print(f"  {lbl} Linear {c_lin:5.1%} {b_lin}")
    print(f"  {lbl} 3-Pass {c_p3:5.1%} {b_p3}")</code></pre>
<div class="out">=== Sim 1: Bayes Base-Rate (50,000 simulated requests) ===
Empirical P(Error) = 0.0205 (Theory = 0.0215)
Empirical P(S3 | Error) = 0.3763 (Theory = 0.3721)
=== Sim 2: 95% CI Coverage (5,000 samples, n=16, sigma unknown) ===
Correct t-CI (t_0.025,15 = 2.131): coverage = 0.9520 (target 0.9500)
Trap    z-CI (z_0.025    = 1.960): coverage = 0.9336 (under-covers!)
=== Sim 3: 50-Question FE Strategy (5,000 runs, 60-min limit, assumed tight workload 68m) ===
Linear 1-&gt;50: mean score = 7.51/10, P(score &gt;= 8.0) = 0.2552, avg guessed = 5.95
3-Pass Order: mean score = 7.85/10, P(score &gt;= 8.0) = 0.4732, avg guessed = 4.00
ASCII Score Distribution (3-Pass vs Linear):
  [5,6) Linear  0.4% 
  [5,6) 3-Pass  0.0% 
  [6,7) Linear 14.5% ######
  [6,7) 3-Pass  3.9% ==
  [7,8) Linear 59.6% ########################
  [7,8) 3-Pass 48.8% ====================
  [8,9) Linear 24.9% ##########
  [8,9) 3-Pass 45.7% ==================
  [9,10] Linear  0.6% 
  [9,10] 3-Pass  1.6% =</div>

<h3>🚀 Thử thách thêm (ngoài giáo trình — đối chiếu phi tham số)</h3>
<p>Nếu bộ dữ liệu Computer Project của bạn lệch phải rất mạnh (như độ trễ API ngoài đời) mà cỡ mẫu còn vừa phải (n = 24) thì sao? Công thức cổ điển Montgomery giả định gần chuẩn, còn khoa học dữ liệu hiện đại kiểm chéo bằng <strong>tái lấy mẫu (resampling)</strong>: Bootstrap CI và Kiểm định hoán vị (Permutation Test — ngoài giáo trình MAS291, muốn học sâu xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Statistics &amp; Data Science Bài 4.3</a>). Để ý bên dưới: Bootstrap bắt được độ lệch bất đối xứng của đuôi phải, còn kiểm định hoán vị xác nhận rất sát P-value của Welch:</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

# Stretch Challenge: Bootstrap 95% CI vs Parametric t-CI &amp; Permutation Test vs Welch t
random.seed(12712)

# Right-skewed API latency samples (ms, assumed): Old v1 vs New v2
v1 = [round(110.0 + random.expovariate(1.0 / 45.0), 1) for _ in range(24)]
v2 = [round(95.0 + random.expovariate(1.0 / 30.0), 1) for _ in range(24)]

# 1) Parametric 95% t-CI vs Bootstrap 95% percentile CI for mean(v1)
n = len(v1)
xb = mean(v1)
se = stdev(v1) / math.sqrt(n)
t_c = t_ppf(0.975, n - 1)
t_ci = (xb - t_c * se, xb + t_c * se)

B = 4000
boot_means = sorted(mean(random.choices(v1, k=n)) for _ in range(B))
boot_ci = (boot_means[int(0.025 * B)], boot_means[int(0.975 * B)])

# 2) Welch t-test vs Permutation test (2,000 shuffles) for mean(v1) - mean(v2)
obs_diff = mean(v1) - mean(v2)
var1, var2 = stdev(v1) ** 2 / n, stdev(v2) ** 2 / n
t0_w = obs_diff / math.sqrt(var1 + var2)
df_w = math.floor(((var1 + var2) ** 2) / ((var1 ** 2) / (n - 1) + (var2 ** 2) / (n - 1)))
p_welch = 2.0 * (1.0 - t_cdf(abs(t0_w), df_w))

combined = v1 + v2
P_RUNS = 2000
extreme = 0
for _ in range(P_RUNS):
    random.shuffle(combined)
    d = mean(combined[:n]) - mean(combined[n:])
    if abs(d) &gt;= abs(obs_diff):
        extreme += 1
p_perm = (extreme + 1) / (P_RUNS + 1)

print("=== Stretch: Bootstrap CI vs Parametric t-CI (Right-Skewed Data, n=24) ===")
print(f"v1: mean = {xb:.4f} ms, s = {stdev(v1):.4f} ms, max = {max(v1):.1f} ms")
print(f"Parametric 95% t-CI (df={n-1}): ({t_ci[0]:.4f}, {t_ci[1]:.4f}) [symmetric around x_bar]")
print(f"Bootstrap  95% CI   (B={B}): ({boot_ci[0]:.4f}, {boot_ci[1]:.4f}) [captures right skew]")
print("=== Stretch: Welch t-Test vs Permutation Test (v1 vs v2) ===")
print(f"Observed diff (v1 - v2) = {obs_diff:.4f} ms")
print(f"Welch t-test: t0 = {t0_w:.4f}, df = {df_w}, P-value = {p_welch:.4f}")
print(f"Permutation test ({P_RUNS} shuffles): P-value = {p_perm:.4f}")</code></pre>
<div class="out">=== Stretch: Bootstrap CI vs Parametric t-CI (Right-Skewed Data, n=24) ===
v1: mean = 140.4375 ms, s = 40.5509 ms, max = 265.5 ms
Parametric 95% t-CI (df=23): (123.3144, 157.5606) [symmetric around x_bar]
Bootstrap  95% CI   (B=4000): (126.1875, 157.6958) [captures right skew]
=== Stretch: Welch t-Test vs Permutation Test (v1 vs v2) ===
Observed diff (v1 - v2) = 8.5833 ms
Welch t-test: t0 = 0.8211, df = 43, P-value = 0.4161
Permutation test (2000 shuffles): P-value = 0.4193</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trên các đề Final Exam MAS291 thật (3–10 câu mỗi chương, hơn 70% câu mới mỗi kỳ theo FLM sylID 13136), sáu nhóm câu tính toán xuất hiện dày nhất là: Định lý Bayes, Poisson đổi đơn vị, CLT cho X̄, chọn cỡ mẫu tỷ lệ, tính độ lệch chuẩn gộp s<sub>p</sub>, và các tổng bình phương hồi quy (SS<sub>R</sub>, SS<sub>E</sub>, σ̂²). Dưới đây là 6 câu trắc nghiệm mới chuẩn kiểu FE — mọi phương án nhiễu đều là đáp số của một lỗi thật và đã kiểm bằng <code>13-de-thi.py</code>.</p>

<ol>
  <li><strong>(Ch 2 Bayes)</strong> Nhà cung cấp A giao 70% điện trở (3% lỗi) và Nhà cung cấp B giao 30% (8% lỗi). Chọn ngẫu nhiên một điện trở thấy bị lỗi; xác suất nó do B cung cấp là bao nhiêu?<br>
  A. 0.0240 &nbsp;·&nbsp; B. <strong>0.5333</strong> &nbsp;·&nbsp; C. 0.7273 &nbsp;·&nbsp; D. 0.4667<br>
  <em>Lời giải:</em> P(D) = 0.70(0.03) + 0.30(0.08) = 0.0450 ⇒ P(B | D) = 0.0240 / 0.0450 = <strong>0.5333 (B)</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A là xác suất đồng thời P(B ∩ D) chưa chia cho P(D); C bỏ quên tỉ lệ nền (0.08 / 0.11); D là P(A | D).</li>

  <li><strong>(Ch 3 Poisson đổi đơn vị)</strong> Cảnh báo tới theo quá trình Poisson trung bình 6 lần/giờ. Xác suất không có cảnh báo nào trong một khoảng 20 phút là bao nhiêu?<br>
  A. 0.0025 &nbsp;·&nbsp; B. 0.8647 &nbsp;·&nbsp; C. <strong>0.1353</strong> &nbsp;·&nbsp; D. 0.4060<br>
  <em>Lời giải:</em> λ<sub>20m</sub> = 6 × (20/60) = 2.0 ⇒ P(X = 0) = e<sup>−2</sup> = <strong>0.1353 (C)</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A quên đổi λ (e<sup>−6</sup> = 0.0025); B lấy nhầm biến cố bù P(X ≥ 1); D tính nhầm P(X ≤ 1).</li>

  <li><strong>(Ch 4 &amp; Ch 6 CLT)</strong> Điểm số có phân phối N(100, 16<sup>2</sup>). Lấy mẫu ngẫu nhiên n = 64 sinh viên, tính P(X̄ &lt; 97).<br>
  A. <strong>0.0668</strong> &nbsp;·&nbsp; B. 0.9332 &nbsp;·&nbsp; C. 0.4256 &nbsp;·&nbsp; D. 0.0000<br>
  <em>Lời giải:</em> SE = 16 / √64 = 2.0 ⇒ z = (97 − 100) / 2.0 = −1.50 ⇒ Φ(−1.50) = <strong>0.0668 (A)</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> B lấy nhầm đuôi phải 1 − Φ(−1.50); C chia cho σ = 16 thay vì SE = 2; D chia cho σ/n = 0.25 thay vì σ/√n.</li>

  <li><strong>(Ch 7 Cỡ mẫu tỷ lệ)</strong> Tìm cỡ mẫu tối thiểu cho KTC 95% của tỷ lệ tổng thể với biên sai số E = 0.04 khi chưa biết p sơ bộ (dùng z<sub>0.025</sub> = 1.96).<br>
  A. 600 &nbsp;·&nbsp; B. 423 &nbsp;·&nbsp; C. 1201 &nbsp;·&nbsp; D. <strong>601</strong><br>
  <em>Lời giải:</em> n = (1.96 / 0.04)<sup>2</sup> × 0.25 = 49<sup>2</sup> × 0.25 = 600.25 ⇒ luôn làm tròn LÊN thành <strong>601 (D)</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A làm tròn xuống 600 (làm E vượt quá 0.04!); B dùng nhầm z<sub>0.05</sub> = 1.645 một phía; C quên nhân (1 − p) (nhân 0.5 thay vì 0.25).</li>

  <li><strong>(Ch 9 Độ lệch chuẩn gộp s<sub>p</sub>)</strong> Hai mẫu độc lập có n<sub>1</sub> = 11, s<sub>1</sub> = 4.0 và n<sub>2</sub> = 15, s<sub>2</sub> = 5.0. Giả sử phương sai bằng nhau, tính độ lệch chuẩn gộp s<sub>p</sub>.<br>
  A. 21.2500 &nbsp;·&nbsp; B. 4.5000 &nbsp;·&nbsp; C. <strong>4.6098</strong> &nbsp;·&nbsp; D. 4.5277<br>
  <em>Lời giải:</em> s<sub>p</sub><sup>2</sup> = (10 × 16 + 14 × 25) / (11 + 15 − 2) = 510 / 24 = 21.2500 ⇒ s<sub>p</sub> = √21.25 = <strong>4.6098 (C)</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A quên khai căn (ra phương sai s<sub>p</sub><sup>2</sup>, loại ngay trong 2 giây vì s<sub>p</sub> phải nằm giữa 4 và 5!); B lấy trung bình cộng ngây thơ (4+5)/2; D bỏ quên trọng số n<sub>1</sub> ≠ n<sub>2</sub>.</li>

  <li><strong>(Ch 10 Phương sai sai số hồi quy)</strong> Một mô hình hồi quy tuyến tính đơn trên n = 18 quan sát cho tổng bình phương toàn phần hiệu chỉnh SS<sub>T</sub> = 400 và hệ số tương quan r = −0.80. Tìm ước lượng phương sai sai số σ̂<sup>2</sup> = MS<sub>E</sub>.<br>
  A. 8.4706 &nbsp;·&nbsp; B. <strong>9.0000</strong> &nbsp;·&nbsp; C. 5.0000 &nbsp;·&nbsp; D. 16.0000<br>
  <em>Lời giải:</em> R<sup>2</sup> = (−0.80)<sup>2</sup> = 0.64 ⇒ SS<sub>R</sub> = 0.64 × 400 = 256 ⇒ SS<sub>E</sub> = 400 − 256 = 144 ⇒ σ̂<sup>2</sup> = 144 / (18 − 2) = 144 / 16 = <strong>9.0000 (B)</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A chia n − 1 = 17 thay vì n − 2 = 16; C quên bình phương r (dùng 1 − 0.80 = 0.20); D chia nhầm SS<sub>R</sub> thay vì SS<sub>E</sub>.</li>
</ol>
<pre><code class="language-python">import math
from tk import *

# 6 Comprehensive FE-Style MCQs spanning Ch 1-10 (checking exact answers + distractors)

# Q1 (Ch 2 Bayes): Two suppliers A (70%, 3% defect), B (30%, 8% defect). P(B | Defective)?
p_def = 0.70 * 0.03 + 0.30 * 0.08
q1_ans = (0.30 * 0.08) / p_def
q1_d1 = 0.30 * 0.08             # joint P(B n D)
q1_d2 = 0.08 / (0.03 + 0.08)    # ignored priors
q1_d3 = (0.70 * 0.03) / p_def   # P(A | D)

# Q2 (Ch 3 Geometric + Poisson): Poisson mean 6/hour -&gt; P(X = 0) in 20 minutes
lam_20 = 6.0 * (20.0 / 60.0)
q2_ans = poisson_pmf(0, lam_20)
q2_d1 = poisson_pmf(0, 6.0)     # forgot to scale lambda
q2_d2 = 1.0 - q2_ans            # P(X &gt;= 1)
q2_d3 = poisson_cdf(1, lam_20)  # P(X &lt;= 1)

# Q3 (Ch 4 &amp; Ch 6 CLT): X ~ N(100, 16^2), n = 64 -&gt; P(X_bar &lt; 97)
se3 = 16.0 / math.sqrt(64)
z3 = (97.0 - 100.0) / se3
q3_ans = z_cdf(z3)
q3_d1 = 1.0 - q3_ans            # upper tail
q3_d2 = z_cdf((97.0 - 100.0) / 16.0) # used sigma instead of SE
q3_d3 = z_cdf((97.0 - 100.0) / (16.0 / 64.0)) # divided by n instead of sqrt(n)

# Q4 (Ch 7 Sample size proportion): 95% CI, E = 0.04, no prior p (use 0.5), z_0.025 = 1.96
n4_raw = ((1.96 / 0.04) ** 2) * 0.25
q4_ans = math.ceil(n4_raw)
q4_d1 = math.floor(n4_raw)      # rounded down (600)
q4_d2 = math.ceil(((1.645 / 0.04) ** 2) * 0.25) # used z_0.05
q4_d3 = math.ceil(((1.96 / 0.04) ** 2) * 0.5)   # forgot (1-p)

# Q5 (Ch 8-9 Two-sample pooled s_p): n1=11, s1=4.0; n2=15, s2=5.0 -&gt; s_p
sp2_5 = (10 * 16.0 + 14 * 25.0) / (11 + 15 - 2)
q5_ans = math.sqrt(sp2_5)
q5_d1 = sp2_5                   # forgot sqrt (gave variance)
q5_d2 = (4.0 + 5.0) / 2.0       # simple average of s1, s2
q5_d3 = math.sqrt((16.0 + 25.0) / 2.0) # unweighted average of variances

# Q6 (Ch 10 Regression): n=18, SST=400, r=-0.80 -&gt; SSE and sigma_hat^2 (df=16)
R2_6 = (-0.80) ** 2
SSR_6 = R2_6 * 400.0
SSE_6 = 400.0 - SSR_6
q6_ans = SSE_6 / (18 - 2)
q6_d1 = SSE_6 / (18 - 1)        # used n-1 instead of n-2
q6_d2 = (400.0 * (1 - 0.80)) / 16.0 # forgot to square r
q6_d3 = SSR_6 / 16.0            # divided SSR instead of SSE

print(f"Q1: ans={q1_ans:.4f} | distractors: {q1_d1:.4f}, {q1_d2:.4f}, {q1_d3:.4f}")
print(f"Q2: ans={q2_ans:.4f} | distractors: {q2_d1:.4f}, {q2_d2:.4f}, {q2_d3:.4f}")
print(f"Q3: ans={q3_ans:.4f} | distractors: {q3_d1:.4f}, {q3_d2:.4f}, {q3_d3:.4f}")
print(f"Q4: raw={n4_raw:.4f}, ans={q4_ans} | distractors: {q4_d1}, {q4_d2}, {q4_d3}")
print(f"Q5: sp2={sp2_5:.4f}, ans={q5_ans:.4f} | distractors: {q5_d1:.4f}, {q5_d2:.4f}, {q5_d3:.4f}")
print(f"Q6: SSR={SSR_6:.2f}, SSE={SSE_6:.2f}, ans={q6_ans:.4f} | distractors: {q6_d1:.4f}, {q6_d2:.4f}, {q6_d3:.4f}")</code></pre>
<div class="out">Q1: ans=0.5333 | distractors: 0.0240, 0.7273, 0.4667
Q2: ans=0.1353 | distractors: 0.0025, 0.8647, 0.4060
Q3: ans=0.0668 | distractors: 0.9332, 0.4256, 0.0000
Q4: raw=600.2500, ans=601 | distractors: 600, 423, 1201
Q5: sp2=21.2500, ans=4.6098 | distractors: 21.2500, 4.5000, 4.5277
Q6: SSR=256.00, SSE=144.00, ans=9.0000 | distractors: 8.4706, 5.0000, 16.0000</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đánh đồng "có ý nghĩa thống kê (P &lt; 0.05)" với "triển khai ngay" hoặc "chứng minh nhân quả".</strong> Dù trong câu khái niệm Final Exam hay trong buổi duyệt phát hành thực tế, P-value nhỏ chỉ nói rằng độ lệch quan sát được khó xảy ra ngẫu nhiên dưới H<sub>0</sub>. Nó không bao giờ đảm bảo giá trị thương mại thực tế (phải soi thêm độ lớn và khoảng tin cậy!), không loại trừ rủi ro làm chậm chỉ số hàng rào (guardrail), và không biến tương quan quan sát thành quan hệ nhân quả.</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Giả sử khi đi OJT bạn duyệt một bản phát hành trên <strong>cuongthai.com</strong> (Node.js + Express + PostgreSQL — <em>toàn bộ số liệu sau đây là số giả định minh hoạ</em>). Nút thanh toán mới nâng tỉ lệ chuyển đổi từ 8.0% (96/1200) lên 10.5% (126/1200): kiểm định 2 tỷ lệ gộp cho z<sub>0</sub> = 2.1136, P = 0.0346 &lt; 0.05, và KTC 95% không gộp là (+0.18%, +4.82%). Nghe rất đẹp — cho tới khi bạn chạy <strong>kiểm toán chỉ số hàng rào (guardrail metric)</strong> bằng Welch t-test trên độ trễ API p95 (182 ms so với 194 ms, n = 40 cửa sổ mỗi nhóm) và phát hiện hệ thống bị chậm thêm +12 ms một cách có ý nghĩa thống kê (t<sub>0</sub> = 2.1313, df = 73, P = 0.0364)! Cùng lúc đó, một đồng đội chạy kiểm định 12 chỉ số dashboard cùng lúc ở α = 0.05 mà không hiệu chỉnh, đẩy xác suất dính ít nhất 1 báo động giả lên 1 − 0.95<sup>12</sup> = <strong>45.96%</strong> (ngưỡng Bonferroni α* = 0.0042). Khi đi làm, kỹ sư luôn kiểm cả chỉ số chính lẫn chỉ số hàng rào bằng SQL/Python trước khi bấm deploy — và tỉnh táo phát hiện những báo cáo chọn lọc (cherry-pick) một chỉ số đẹp trong 12 chỉ số! Muốn học sâu hơn về A/B testing và báo cáo tái lập, xem tiếp <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">Statistics &amp; Data Science Bài 8.3 (Các bẫy A/B test)</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-11-2-bao-cao-tai-lap">Bài 11.2 (Báo cáo tái lập)</a>.</p>
<pre><code class="language-python">import math
from tk import *

# At the Company: Release Audit on cuongthai.com (ALL NUMBERS ASSUMED)
# 1) Checkout button A/B test: Control (n1=1200, conv=96) vs New (n2=1200, conv=126)
n1, x1 = 1200, 96
n2, x2 = 1200, 126
p1, p2 = x1 / n1, x2 / n2
p_pool = (x1 + x2) / (n1 + n2)
z0 = (p2 - p1) / math.sqrt(p_pool * (1 - p_pool) * (1.0 / n1 + 1.0 / n2))
p_val = 2.0 * (1.0 - z_cdf(abs(z0)))
se_ci = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
ci_diff = ((p2 - p1) - z_ppf(0.975) * se_ci, (p2 - p1) + z_ppf(0.975) * se_ci)

# 2) Guardrail metric: API p95 latency regression check (n=40 each, assumed summary)
# Control: x_bar=182 ms, s=22 ms; New: x_bar=194 ms, s=28 ms
m1, s1, k1 = 182.0, 22.0, 40
m2, s2, k2 = 194.0, 28.0, 40
v1, v2 = s1 ** 2 / k1, s2 ** 2 / k2
t0_lat = (m2 - m1) / math.sqrt(v1 + v2)
df_lat = math.floor(((v1 + v2) ** 2) / ((v1 ** 2) / (k1 - 1) + (v2 ** 2) / (k2 - 1)))
p_lat = 2.0 * (1.0 - t_cdf(abs(t0_lat), df_lat))

# 3) Multiple testing / p-hacking audit: 12 independent metrics tested at alpha = 0.05
m_tests = 12
fwer = 1.0 - (1.0 - 0.05) ** m_tests
alpha_bonf = 0.05 / m_tests

print("=== cuongthai.com Release Audit (Assumed Data) ===")
print(f"A/B Conversion: Control={p1:.4f}, New={p2:.4f}, lift={p2-p1:+.4f}")
print(f"2-Prop z-test: z0 = {z0:.4f}, two-sided P-value = {p_val:.4f}")
print(f"95% Unpooled CI for (p_new - p_ctrl): ({ci_diff[0]:.4f}, {ci_diff[1]:.4f})")
print(f"Guardrail Latency (Welch): diff = +{m2-m1:.1f} ms, t0 = {t0_lat:.4f}, df = {df_lat}, P-value = {p_lat:.4f}")
print(f"Multiple-testing risk (12 metrics at alpha=0.05): FWER = {fwer:.4f}, Bonferroni alpha* = {alpha_bonf:.4f}")</code></pre>
<div class="out">=== cuongthai.com Release Audit (Assumed Data) ===
A/B Conversion: Control=0.0800, New=0.1050, lift=+0.0250
2-Prop z-test: z0 = 2.1136, two-sided P-value = 0.0346
95% Unpooled CI for (p_new - p_ctrl): (0.0018, 0.0482)
Guardrail Latency (Welch): diff = +12.0 ms, t0 = 2.1313, df = 73, P-value = 0.0364
Multiple-testing risk (12 metrics at alpha=0.05): FWER = 0.4596, Bonferroni alpha* = 0.0042</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
  <li><strong>"Giải thích KTC 95% và P-value = 0.03 bằng lời đời thường cho một PM không học thống kê."</strong><br>
  <em>Trả lời ngắn gọn:</em> KTC 95% nghĩa là nếu lặp lại quy trình lấy mẫu này rất nhiều lần, khoảng 95% số khoảng dựng ra sẽ chứa giá trị thật cố định μ — <em>không</em> phải μ nhảy ngẫu nhiên với xác suất 95% trong khoảng này. P-value = 0.03 nghĩa là <em>nếu H<sub>0</sub> đúng</em> (hai phiên bản như nhau), chỉ có 3% khả năng thấy mức chênh lệch cực đoan tới vậy do ngẫu nhiên — <em>không</em> phải "có 3% khả năng H<sub>0</sub> đúng".</li>
  <li><strong>"Trong A/B test hai tỷ lệ, sao kiểm định lại gộp p̂ mà dựng khoảng tin cậy lại KHÔNG gộp?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Khi kiểm định ta giả định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> = p đang đúng, nên gộp (X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>) cho ước lượng tốt nhất của tỷ lệ chung đó. Còn khi dựng khoảng tin cậy ta không giả định hai tỷ lệ bằng nhau, nên giữ nguyên phương sai riêng p̂<sub>i</sub>(1 − p̂<sub>i</sub>)/n<sub>i</sub> của từng nhóm.</li>
  <li><strong>"Mô hình hồi quy có R² = 0.82 và P = 0.001. Có kết luận được X gây ra Y không?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Không — nếu dữ liệu chỉ là dữ liệu quan sát. R² cao và P nhỏ chỉ cho thấy liên hệ tuyến tính mạnh khó do nhiễu ngẫu nhiên; vẫn có thể tồn tại biến ẩn gây nhiễu (confounder) hoặc quan hệ ngược chiều. Muốn kết luận nhân quả cần thí nghiệm ngẫu nhiên hoá hoặc thiết kế suy luận nhân quả riêng.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><em>Lưu ý: toàn bộ mục ngắn này nằm ngoài giáo trình FLM của MAS291 và KHÔNG ra trong đề thi cuối kỳ.</em></p>
<p>MAS291 trang bị cho bạn nền tảng thống kê tần suất cổ điển do Gosset (1908), Fisher (1925) và Neyman–Pearson (1933) xây dựng. Sau khi qua môn và bước vào Khoa học dữ liệu hay Học máy thực tế, bốn hướng mở rộng hiện đại xây thẳng trên nền bạn vừa nắm vững: (1) <strong>Bootstrap &amp; Kiểm định hoán vị</strong> thay giả định phân phối chuẩn bằng tái lấy mẫu máy tính (<a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Statistics &amp; Data Science 4.3</a>); (2) <strong>Kiểm soát kiểm định bội</strong> (Bonferroni, Holm, FDR Benjamini–Hochberg) chặn báo động giả khi soi hàng chục chỉ số (<a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">Statistics &amp; Data Science 5.5</a>); (3) <strong>Thống kê Bayes</strong> nâng Định lý Bayes ở Bài 1 thành phân phối hậu nghiệm trọn vẹn cho tham số (<a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-3-bayes">Math for ML 8.3</a>); và (4) <strong>Hồi quy đa biến &amp; điều chuẩn (Ridge/Lasso)</strong> mở rộng đường OLS Chương 10 sang hàng trăm đặc trưng (<a href="/courses/machine-learning/learn?lessonSlug=ml-6-1-linear-regression">Machine Learning 6.1</a>).</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Bài luyện bấm giờ 4 câu xuyên môn (15 phút tính tay trên giấy, 5 phút chạy <code>15-thuc-hanh.py</code> kiểm lại):</strong></p>
  <ol>
    <li><strong>Câu 1 (Ch 2 Bayes):</strong> Node A xử lý 40% tác vụ (tỉ lệ lỗi 5%); Node B xử lý 60% (tỉ lệ lỗi 2%). Biết một tác vụ bị lỗi, tính tay P(Fail) và P(Node A | Fail).</li>
    <li><strong>Câu 2 (Ch 4 Xấp xỉ chuẩn ±0.5 CC):</strong> Với X ~ Binomial(n = 100, p = 0.30), tính tay P(X ≥ 36) bằng xấp xỉ chuẩn có hiệu chỉnh liên tục (dùng biên 35.5, không dùng 36.0!).</li>
    <li><strong>Câu 3 (Ch 8 Kiểm định 1 tỷ lệ):</strong> Kiểm định H<sub>0</sub>: p = 0.20 vs H<sub>1</sub>: p &gt; 0.20 ở α = 0.05 với n = 160, x = 40. Tính z<sub>0</sub> dùng p<sub>0</sub> = 0.20 ở mẫu số, tìm P-value một phía và nêu kết luận.</li>
    <li><strong>Câu 4 (Ch 10 Hồi quy):</strong> Cho n = 14, SS<sub>T</sub> = 500 và r = 0.75. Tính tay R<sup>2</sup>, SS<sub>R</sub>, SS<sub>E</sub>, σ̂<sup>2</sup> (df = 12) và thống kê t<sub>0</sub> kiểm định H<sub>0</sub>: ρ = 0.</li>
    <li>Lưu và chạy <code>python3 15-thuc-hanh.py</code> (Mac) / <code>py 15-thuc-hanh.py</code> (Windows) để đối chiếu từng chữ số với output bên dưới.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bốn đáp số tính tay khớp hoàn toàn output Python tới 4 chữ số thập phân (Câu 1: <code>0.6250</code>; Câu 2: <code>0.1150</code> so với Nhị thức thật <code>0.1161</code>; Câu 3: <code>z0 = 1.5811</code>, <code>P = 0.0569</code> → Không bác bỏ H<sub>0</sub>; Câu 4: <code>MSE = 18.2292</code>, <code>t0 = 3.9279</code>) VÀ bộ dữ liệu Computer Project của chính bạn vượt qua cả 7 cổng <code>[PASS]</code> trong <code>10-du-an-moc-cuoi.py</code>.</p>
</div>
<pre><code class="language-python">import math
from tk import *

# Practice (15-20 min): 4 Timed Self-Check Problems across Ch 2, 4, 8, 10

# Task 1 (Ch 2 Bayes): Node A (40%, fail 5%), Node B (60%, fail 2%). Find P(Node A | Fail)
p_f = 0.40 * 0.05 + 0.60 * 0.02
p_a_given_f = (0.40 * 0.05) / p_f

# Task 2 (Ch 4 Normal approx to Binomial with CC): n=100, p=0.30, find P(X &gt;= 36)
mu2 = 100 * 0.30
sd2 = math.sqrt(100 * 0.30 * 0.70)
z2_cc = (35.5 - mu2) / sd2
p2_cc = 1.0 - z_cdf(z2_cc)
p2_exact = 1.0 - binom_cdf(35, 100, 0.30)

# Task 3 (Ch 8 1-proportion z-test): H0: p=0.20 vs H1: p&gt;0.20, n=160, x=40, alpha=0.05
p0_3 = 0.20
phat_3 = 40 / 160
z0_3 = (phat_3 - p0_3) / math.sqrt(p0_3 * (1 - p0_3) / 160)
p3_1tail = 1.0 - z_cdf(z0_3)

# Task 4 (Ch 10 Regression): n=14, SST=500, r=0.75 -&gt; SSR, SSE, sigma_hat^2 (df=12), t0(rho=0)
r4 = 0.75
R2_4 = r4 ** 2
SSR_4 = R2_4 * 500.0
SSE_4 = 500.0 - SSR_4
mse_4 = SSE_4 / (14 - 2)
t0_4 = r4 * math.sqrt(14 - 2) / math.sqrt(1 - R2_4)
p4_2tail = 2.0 * (1.0 - t_cdf(abs(t0_4), 12))

print("=== Timed Practice Self-Check Answers ===")
print(f"Task 1 (Bayes): P(Fail) = {p_f:.4f}, P(Node A | Fail) = {p_a_given_f:.4f}")
print(f"Task 2 (Normal approx CC): z = {z2_cc:.4f}, P(X &gt;= 36) approx = {p2_cc:.4f} (Exact Binomial = {p2_exact:.4f})")
print(f"Task 3 (1-Prop test): p_hat = {phat_3:.4f}, z0 = {z0_3:.4f}, one-sided P-value = {p3_1tail:.4f} (Reject? {p3_1tail &lt; 0.05})")
print(f"Task 4 (Regression): R^2 = {R2_4:.4f}, SSR = {SSR_4:.4f}, SSE = {SSE_4:.4f}, MSE = {mse_4:.4f}, t0 = {t0_4:.4f}, P-value = {p4_2tail:.4f}")</code></pre>
<div class="out">=== Timed Practice Self-Check Answers ===
Task 1 (Bayes): P(Fail) = 0.0320, P(Node A | Fail) = 0.6250
Task 2 (Normal approx CC): z = 1.2002, P(X &gt;= 36) approx = 0.1150 (Exact Binomial = 0.1161)
Task 3 (1-Prop test): p_hat = 0.2500, z0 = 1.5811, one-sided P-value = 0.0569 (Reject? False)
Task 4 (Regression): R^2 = 0.5625, SSR = 281.2500, SSE = 218.7500, MSE = 18.2292, t0 = 3.9279, P-value = 0.0020</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Posterior probability (Xác suất hậu nghiệm P(B<sub>j</sub> | A))</span><span class="v">Xác suất nguyên nhân B<sub>j</sub> sau khi đã quan sát kết quả A, luôn có trọng số tỉ lệ nền theo Định lý Bayes.</span></div>
  <div class="kv"><span class="k">Continuity correction (Hiệu chỉnh liên tục ±0.5)</span><span class="v">Bước dịch nửa đơn vị biến biến đếm nguyên rời rạc thành diện tích liên tục dưới đường cong chuẩn.</span></div>
  <div class="kv"><span class="k">Standard error (Sai số chuẩn SE)</span><span class="v">Độ lệch chuẩn của phân phối mẫu (vd σ/√n cho X̄), giảm dần khi cỡ mẫu n tăng.</span></div>
  <div class="kv"><span class="k">Type II error β &amp; Power (Sai lầm loại II &amp; Lực kiểm định 1 − β)</span><span class="v">β là xác suất không bác bỏ được H<sub>0</sub> sai; Lực 1 − β là xác suất phát hiện đúng sự dịch chuyển thật.</span></div>
  <div class="kv"><span class="k">Pooled vs. Welch t-test (Kiểm định t gộp vs Welch)</span><span class="v">So sánh hai trung bình khi giả sử phương sai bằng nhau (df = n<sub>1</sub> + n<sub>2</sub> − 2) so với không bằng nhau (làm tròn xuống df).</span></div>
  <div class="kv"><span class="k">Pooled vs. unpooled SE (SE gộp vs không gộp 2 tỷ lệ)</span><span class="v">Kiểm định 2 tỷ lệ gộp p̂ dưới H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, còn KTC giữ riêng p̂<sub>1</sub> và p̂<sub>2</sub>.</span></div>
  <div class="kv"><span class="k">Coefficient of determination (Hệ số xác định R²)</span><span class="v">Tỉ lệ biến thiên của Y được giải thích bởi đường hồi quy tuyến tính (SS<sub>R</sub>/SS<sub>T</sub> = r² ở hồi quy đơn).</span></div>
  <div class="kv"><span class="k">7-Gate Consistency Audit (Kiểm toán nhất quán 7 cổng)</span><span class="v">Bộ kiểm tự động bảo đảm trung điểm KTC, df Welch làm tròn xuống, tổng phần dư = 0, F<sub>0</sub> = t<sub>0</sub>² và số Excel/Python khớp 100%.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bắt đúng cụm từ khoá tiếng Anh để khoá mô hình trước khi tính, kiểm đủ điều kiện áp dụng (biết σ hay s, một phía hay hai phía, có hay không hoàn lại, đổi đơn vị λ) và luôn tự kiểm 5 giây trước khi chốt đáp án.</li>
  <li>Thuộc lòng 7 bẫy hay mất điểm nhất: V(aX + b) = a²V(X), hiệu chỉnh liên tục ±0.5, SE = σ/√n vs σ, làm tròn lên cỡ mẫu n, dùng p<sub>0</sub> ở mẫu số kiểm định 1 tỷ lệ, gộp/không gộp ở 2 tỷ lệ, và df = n − 2 ở hồi quy.</li>
  <li>Giả định nhỏ đổi kết quả lớn: Bài 7A chứng minh t gộp (P = 0.0445) và t Welch (P = 0.0502) có thể ra hai phán quyết trái ngược nhau ở α = 0.05 trên cùng một bộ số liệu — luôn đọc kỹ đề có giả sử phương sai bằng nhau không.</li>
  <li>Dưới áp lực 60 phút của đề FE, chiến lược 3 lượt (câu nhanh → câu vừa → câu dài) giúp tăng gần gấp đôi xác suất đạt ≥ 8.0/10 trong mô phỏng so với cày tuần tự từ câu 1 đến 50.</li>
  <li>Với Computer Project (15%, buổi 57–59), hãy chạy đủ 7 cổng kiểm toán trên dữ liệu thứ cấp của nhóm, giữ công thức Excel sống, nêu trung thực giới hạn dữ liệu quan sát và tổng duyệt hỏi đáp trực tiếp (chiếm ≥ 50% điểm).</li>
  <li>Sẵn sàng kiểm tra tổng cuối cùng? Chuyển sang <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-8-quiz">Bài R.8 (Kiểm tra tổng hợp cả môn)</a> và bấm giờ làm đề thật trong <a href="/exam?course=MAS291&amp;kind=FE">Phòng thi MAS291</a>.</li>
</ul>

<a class="link-card" href="/exam?course=MAS291&amp;kind=FE">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291 — Luyện đề Final Exam bấm giờ</span><span class="lc-sub">Làm đề 50 câu / 60 phút thật để rèn nhịp 3 lượt và bộ lọc loại trừ 5 giây trước ngày thi.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Bài A.2 — Computer Project từ A đến Z</span><span class="lc-sub">Xem lại tiêu chí dữ liệu thứ cấp, bảng ánh xạ Excel Data Analysis ToolPak, bố cục slide và câu hỏi hội đồng.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — mô-đun statistics</span><span class="lc-sub">Tra cứu nhanh mean, variance (mẫu chia n−1), pvariance, quantiles(method="exclusive") và NormalDist.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Sổ tay thống kê kỹ thuật chính thống phủ đầy đủ EDA, phân phối, khoảng tin cậy, kiểm định và hồi quy.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-12-1-cau-hoi-thong-ke">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Bài 12.1: Câu hỏi phỏng vấn thống kê</span><span class="lc-sub">Học sâu sau MAS291: biến kiến thức P-value, A/B testing và hồi quy thành câu trả lời phỏng vấn OJT/đi làm sắc bén.</span></span>
</a>
</div>
`,
    },
    {
      title: "R.8 — Course-wide revision quiz|||R.8 — Kiểm tra tổng hợp cả môn",
      slug: "mas291-d12-8-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tổng hợp cả môn MAS291 (Montgomery Ch 1–4, 6–11): Bayes, Poisson đổi đơn vị, xấp xỉ chuẩn hiệu chỉnh liên tục, CLT, KTC t, kiểm định hai tỷ lệ, hồi quy/tương quan và khái niệm FE.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Revision · Lesson R.8 · Course-wide quiz — Montgomery Ch 1–4, 6–11 (FLM sessions 1–60)</span>
<h2>Eight questions that test the entire MAS291 course under exam conditions</h2>
<p class="lead">This capstone quiz pulls together Lessons R.5 (Progress Test tactics), R.6 (Final Exam strategy and the six confused pairs), and R.7 (full-course practice) in Montgomery syllabus order (Ch 1–4, 6–11): Questions 1–2 cover PT1 (Montgomery Ch 1–3; here Ch 2–3: Bayes' theorem and Poisson unit conversion), Questions 3–4 cover PT2 (Montgomery Ch 4, 6, 7; here 4.6 and 7.2: normal approximation with continuity correction and the CLT), Questions 5–7 cover PT3 (Montgomery Ch 8–11; here 8.2, 10.6, and 11.2–11.4, 11.8: two-sided t-CI, pooled two-proportion z-test, and regression/correlation with df = n − 2), and Question 8 is a Final Exam conceptual synthesis (Montgomery 1.2, 2.6, 6.1, 6.4, 9.1, 11.8). Budget 15 minutes (just under 2 minutes per question), work every calculation on paper first, and check every distractor trap before submitting.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I always compute the denominator P(T) = Σ P(B<sub>i</sub>)P(T | B<sub>i</sub>) in Bayes' theorem instead of ignoring base rates, and I never confuse mutually exclusive events (P(A ∩ B) = 0) with independent events (P(A ∩ B) = P(A)P(B)).</li>
<li>I convert the Poisson rate λ to the question's exact time or space interval FIRST, and I separate strict inequalities (&lt;, &gt;) from inclusive ones (≤, ≥) for every discrete random variable.</li>
<li>I check np &gt; 5 and n(1 − p) &gt; 5 before applying the normal approximation to the binomial, shift by ±0.5 in the direction that includes or excludes the endpoint bar (e.g., P(X ≥ k) → k − 0.5), and use standard error σ/√n (never σ) for a sample mean X̄ under the CLT.</li>
<li>I use Student's t with df = n − 1 whenever population σ is unknown for a mean CI or test, and I split α into α/2 for every two-sided confidence interval or two-sided critical value.</li>
<li>I pool p̂ = (X₁ + X₂)/(n₁ + n₂) when testing H₀: p₁ = p₂ (never in the CI for p₁ − p₂), and I ALWAYS multiply a one-tail probability by 2 when computing a two-sided P-value.</li>
<li>I square r to get R² = r² = SS<sub>R</sub>/SS<sub>T</sub>, divide SS<sub>E</sub> by n − 2 (never n − 1) in simple linear regression, and remember that P-value is P(data this extreme | H₀ is true) — never the probability that H₀ is true.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the four course-wide mistakes that turn a pass into a miss across PT and FE: ignoring base rates or unit conversion (Questions 1–2), dropping continuity correction ±0.5 or √n (Questions 3–4), picking the wrong degrees of freedom n vs n − 1 vs n − 2 (Questions 5 and 7), and forgetting to double a two-sided P-value or misreading P-value as P(H₀ true) (Questions 6 and 8).</strong> Every single wrong option in this quiz was engineered from one of those exact errors — if an intermediate number looks suspiciously clean, pause 5 seconds and check which rule you just skipped.</p></div>
<h3>The whole course in one line (Montgomery Ch 1–4, 6–11)</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PT1 · Ch 1–3</span><span class="lz-t">Data, Probability &amp; Discrete</span><span class="lz-d">Observational vs designed; total probability &amp; Bayes; Binomial, Hypergeometric, Poisson (convert λ, watch &lt; vs ≤).</span></div>
<div class="lz-step"><span class="lz-k">PT2 · Ch 4, 6, 7</span><span class="lz-t">Continuous, EDA &amp; CLT</span><span class="lz-d">Normal &amp; ±0.5 continuity correction; Exponential μ = 1/λ; median vs mean &amp; s²/(n − 1); CLT SE(X̄) = σ/√n.</span></div>
<div class="lz-step"><span class="lz-k">PT3 · Ch 8–9</span><span class="lz-t">One-Sample CI &amp; Tests</span><span class="lz-d">σ known → z, σ unknown → t (df = n − 1); two-sided uses α/2 and 2× tail for P-value; 1-prop test uses p₀.</span></div>
<div class="lz-step"><span class="lz-k">PT3 · Ch 10–11</span><span class="lz-t">Two Samples &amp; Regression</span><span class="lz-d">Pooled p̂ for H₀: p₁ = p₂ (unpooled for CI); pooled vs Welch t; OLS with df = n − 2, R² = r², F₀ = t₀².</span></div>
<div class="lz-step"><span class="lz-k">FE · 50 Q / 60′</span><span class="lz-t">3-Pass Exam Execution</span><span class="lz-d">Pass 1 concepts &amp; 1-step items → Pass 2 standard calculations → Pass 3 heavy problems &amp; 5-second sanity checks.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Questions 1–2</span><span class="lz-v">PT1 · Montgomery Ch 2–3 (2.5, 2.7, 3.9) — Bayes' theorem with three clusters (base-rate trap) and Poisson unit conversion (1 hour → 20 minutes) with strict inequality X &lt; 2.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 3–4</span><span class="lz-v">PT2 · Montgomery Ch 4 &amp; 7 (4.6, 7.2) — Normal approximation to Binomial P(X ≥ 140) with −0.5 continuity correction, and CLT probability P(X̄ &gt; 46.8) using SE = σ/√n.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 5–7</span><span class="lz-v">PT3 · Montgomery Ch 8–11 (8.2, 9.1, 10.6, 11.2–11.4, 11.8) — Two-sided 95% t-CI with unknown σ (df = n − 1 vs n, t vs z, α/2 vs α), two-proportion pooled z-test where forgetting ×2 flips the decision at α = 0.01, and error variance σ̂² = SS<sub>E</sub>/(n − 2) plus correlation t₀ from SS<sub>T</sub> and r &lt; 0.</span></div>
<div class="lz-layer"><span class="lz-k">Question 8</span><span class="lz-v">FE synthesis · Montgomery 1.2, 2.6, 6.1, 6.4, 9.1, 11.8 — Four-statement conceptual synthesis on observational studies vs causation, outlier robustness of the median, P-value meaning, and mutually exclusive vs independent events.</span></div>
</div>
<h3>Keywords that tell you which method</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>given that … timed out / defective (multiple sources)</td><td>Bayes' theorem (Montgomery 2.7): compute total probability P(T) = Σ P(B<sub>i</sub>)P(T | B<sub>i</sub>) first, never drop prior weights.</td></tr><tr><td>Poisson … per hour … in 20 minutes / fewer than k</td><td>Poisson unit conversion &amp; strict inequality (Montgomery 3.9): scale λ first, then X &lt; k means X ≤ k − 1.</td></tr><tr><td>normal approximation to binomial … at least k</td><td>Continuity correction (Montgomery 4.6): check np &gt; 5, n(1 − p) &gt; 5, then P(X ≥ k) ≈ P(Z ≥ (k − 0.5 − np)/√(np(1 − p))).</td></tr><tr><td>random sample of n … sample mean X̄ exceeds c</td><td>Central Limit Theorem (Montgomery 7.2): standardize with SE = σ/√n, never raw σ.</td></tr><tr><td>two-sided 95% CI … sample standard deviation s (σ unknown)</td><td>Student t-CI (Montgomery 8.2): use t(α/2, n − 1), never z(α/2), df = n, or one-sided t(α, n − 1).</td></tr><tr><td>test H₀: p₁ = p₂ vs H₁: p₁ ≠ p₂</td><td>Two-proportion pooled z-test (Montgomery 10.6): pool p̂ = (X₁ + X₂)/(n₁ + n₂), SE = √[p̂(1 − p̂)(1/n₁ + 1/n₂)], P-value = 2(1 − Φ(|z₀|)).</td></tr><tr><td>total corrected sum of squares SS<sub>T</sub> … correlation r</td><td>Simple linear regression (Montgomery 11.2–11.4 &amp; 11.8): R² = r², SS<sub>R</sub> = r²·SS<sub>T</sub>, σ̂² = SS<sub>E</sub>/(n − 2), t₀ = r√(n − 2)/√(1 − r²).</td></tr><tr><td>observational / outlier median / P-value = 0.03 / mutually exclusive</td><td>FE Pass 1 concepts (Montgomery 1.2, 2.6, 6.1, 6.4, 9.1, 11.8): no random assignment ⇒ no causation; median resists outliers; P-value ≠ P(H₀ true); mutually exclusive (positive P) ⇒ dependent.</td></tr></tbody></table>
<p>Every right answer, cross-check, and trap distractor was verified in Python (<code>01-quiz.py</code>). Score below 6/8? Revisit the matching lesson in R.6 or work through the full mock exam in R.7, then drill timed 50-question papers in the Exam Room.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-7-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson R.7 — Full-course practice exam &amp; Final Project Milestone</span><span class="lc-sub">Eight worked multi-part problems across the full syllabus (Montgomery Ch 1–4, 6–11, plus the complete Computer Project defence checklist) if any question exposed a gap.</span></span></a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">Lesson R.6 — How to take the Final Exam: 50 questions in 60 minutes</span><span class="lc-sub">Review the 3-pass pacing plan, 5-second elimination checks, z/t quick tables, and the six most-confused formula pairs.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-12-1-cau-hoi-thong-ke"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Lesson 12.1: Statistics interview questions</span><span class="lc-sub">Go deeper after MAS291: see how P-values, A/B testing, Bayes, CLT, and regression show up in real engineering and data interviews.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">MAS291 Exam Room</span><span class="lc-sub">Sit full 50-question / 60-minute Final Exam and 15-question Progress Test simulations under real exam timing.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Ôn tập tổng hợp · Bài R.8 · Kiểm tra tổng hợp cả môn — Montgomery Ch 1–4, 6–11 (FLM buổi 1–60)</span>
<h2>Tám câu kiểm tra trọn cả môn MAS291 theo đúng áp lực phòng thi</h2>
<p class="lead">Bài kiểm tra chốt khoá này tổng hợp trọn bộ phần Ôn tập — Bài R.5 (chiến lược Progress Test), Bài R.6 (chiến lược Final Exam và 6 cặp hay nhầm) và Bài R.7 (đề luyện tổng hợp) — theo đúng thứ tự giáo trình Montgomery (Ch 1–4, 6–11): Câu 1–2 thuộc PT1 (Montgomery Ch 1–3; cụ thể Ch 2–3: định lý Bayes và Poisson đổi đơn vị), Câu 3–4 thuộc PT2 (Montgomery Ch 4, 6, 7; cụ thể 4.6 và 7.2: xấp xỉ chuẩn có hiệu chỉnh liên tục và CLT), Câu 5–7 thuộc PT3 (Montgomery Ch 8–11; cụ thể 8.2, 10.6 và 11.2–11.4, 11.8: khoảng tin cậy t hai phía, kiểm định z hai tỷ lệ gộp và hồi quy/tương quan với bậc tự do df = n − 2), và Câu 8 là câu tổng hợp khái niệm Final Exam (Montgomery 1.2, 2.6, 6.1, 6.4, 9.1, 11.8). Hãy tự đặt mốc 15 phút (dưới 2 phút/câu), bấm máy tính tay từng bước trước khi chọn phương án và tự soi bẫy nhiễu trước khi nộp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi luôn tính mẫu số xác suất toàn phần P(T) = Σ P(B<sub>i</sub>)P(T | B<sub>i</sub>) (Σ đọc là xích-ma, nghĩa là cộng hết lại) trong định lý Bayes thay vì bỏ qua tỉ lệ nền (base rate), và không bao giờ nhầm biến cố xung khắc (mutually exclusive: P(A ∩ B) = 0) với độc lập (independent: P(A ∩ B) = P(A)P(B)).</li>
<li>Tôi luôn đổi tham số tốc độ Poisson λ (đọc là lam-đa) về đúng khoảng thời gian hoặc không gian câu hỏi TRƯỚC, rồi tách rạch ròi bất đẳng thức chặt (&lt;, &gt;) với không chặt (≤, ≥) trên mọi biến ngẫu nhiên rời rạc.</li>
<li>Tôi kiểm điều kiện np &gt; 5 và n(1 − p) &gt; 5 trước khi xấp xỉ chuẩn cho nhị thức, dịch biên ±0.5 đúng chiều để ôm hoặc bỏ cột biên (ví dụ P(X ≥ k) → k − 0.5) rồi tra hàm tích luỹ chuẩn tắc Φ(z) (Φ đọc là phi), và luôn dùng sai số chuẩn (standard error) σ/√n (σ đọc là xích-ma; tuyệt đối không dùng σ trần) cho trung bình mẫu X̄ theo CLT.</li>
<li>Tôi dùng phân phối t Student với bậc tự do (degrees of freedom) df = n − 1 mỗi khi chưa biết σ tổng thể trong khoảng tin cậy hoặc kiểm định trung bình (μ đọc là muy), và luôn chia đôi mức ý nghĩa thành α/2 (α đọc là an-pha) khi dựng khoảng tin cậy hoặc giá trị tới hạn hai phía.</li>
<li>Tôi gộp tỷ lệ chung (pooled proportion) p̂ = (X₁ + X₂)/(n₁ + n₂) (p̂ đọc là pê-mũ) khi kiểm định H₀: p₁ = p₂ (nhưng KHÔNG gộp khi dựng khoảng tin cậy cho p₁ − p₂), và LUÔN nhân 2 xác suất một đuôi khi tính P-value hai phía.</li>
<li>Tôi bình phương r để lấy hệ số xác định R² = r² = SS<sub>R</sub>/SS<sub>T</sub>, chia SS<sub>E</sub> cho n − 2 (không phải n − 1) để ra phương sai sai số σ̂² (đọc là xích-ma-mũ bình phương) và kiểm định H₀: ρ = 0 (ρ đọc là rô) trong hồi quy đơn, đồng thời nhớ P-value là P(dữ liệu cực đoan cỡ này trở lên | H₀ đúng) — không bao giờ là xác suất H₀ đúng.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bốn lỗi xuyên môn khiến thí sinh mất điểm oan nhất ở PT và FE: bỏ quên tỉ lệ nền hoặc quên đổi đơn vị λ (Câu 1–2), bỏ quên hiệu chỉnh liên tục ±0.5 hoặc quên chia √n (Câu 3–4), lấy nhầm bậc tự do n với n − 1 hay n − 2 (Câu 5 và 7), và quên nhân 2 P-value hai phía hoặc hiểu sai P-value thành P(H₀ đúng) (Câu 6 và 8).</strong> Mọi phương án nhiễu trong 8 câu đều được dựng chính xác từ các lỗi này — hễ thấy kết quả trung gian trùng ngay một lựa chọn quá dễ, hãy dừng 5 giây soi xem mình có vừa nhảy qua bước nào không.</p></div>
<h3>Mạch cả môn MAS291 trong một dòng (Montgomery Ch 1–4, 6–11)</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PT1 · Ch 1–3</span><span class="lz-t">Dữ liệu, Xác suất &amp; Rời rạc</span><span class="lz-d">Quan sát vs thí nghiệm thiết kế; xác suất toàn phần &amp; Bayes; Nhị thức, Siêu bội, Poisson (đổi λ, soi &lt; vs ≤).</span></div>
<div class="lz-step"><span class="lz-k">PT2 · Ch 4, 6, 7</span><span class="lz-t">Liên tục, Mô tả &amp; CLT</span><span class="lz-d">Chuẩn &amp; hiệu chỉnh ±0.5; Mũ μ = 1/λ; trung vị vs trung bình &amp; s²/(n − 1); CLT dùng SE(X̄) = σ/√n.</span></div>
<div class="lz-step"><span class="lz-k">PT3 · Ch 8–9</span><span class="lz-t">KTC &amp; Kiểm định 1 mẫu</span><span class="lz-d">Biết σ → z, chưa biết σ → t (df = n − 1); hai phía dùng α/2 và nhân 2 đuôi cho P-value; kiểm định 1 tỷ lệ dùng p₀.</span></div>
<div class="lz-step"><span class="lz-k">PT3 · Ch 10–11</span><span class="lz-t">Hai mẫu &amp; Hồi quy</span><span class="lz-d">Gộp p̂ khi kiểm định H₀: p₁ = p₂ (không gộp cho KTC); t gộp vs Welch; hồi quy đơn dùng df = n − 2, R² = r², F₀ = t₀².</span></div>
<div class="lz-step"><span class="lz-k">FE · 50 câu / 60′</span><span class="lz-t">Chiến thuật 3 lượt</span><span class="lz-d">Lượt 1 khái niệm &amp; câu 1 bước → Lượt 2 tính toán chuẩn → Lượt 3 câu dài &amp; kiểm lọc 5 giây.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1–2</span><span class="lz-v">PT1 · Montgomery Ch 2–3 (2.5, 2.7, 3.9) — Định lý Bayes ba cụm máy chủ (bẫy tỉ lệ nền) và Poisson đổi đơn vị (1 giờ → 20 phút) kèm bất đẳng thức chặt X &lt; 2.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3–4</span><span class="lz-v">PT2 · Montgomery Ch 4 &amp; 7 (4.6, 7.2) — Xấp xỉ chuẩn cho Nhị thức P(X ≥ 140) có hiệu chỉnh liên tục −0.5, và xác suất CLT cho trung bình mẫu P(X̄ &gt; 46.8) dùng SE = σ/√n.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 5–7</span><span class="lz-v">PT3 · Montgomery Ch 8–11 (8.2, 9.1, 10.6, 11.2–11.4, 11.8) — Khoảng tin cậy 95% phân phối t hai phía khi chưa biết σ (bẫy df = n − 1 vs n, t vs z, α/2 vs α), kiểm định z gộp hai tỷ lệ mà quên nhân 2 làm lật ngược kết luận ở α = 0.01, và ước lượng phương sai sai số σ̂² = SS<sub>E</sub>/(n − 2) kèm t₀ kiểm định ρ = 0 từ SS<sub>T</sub> và r &lt; 0.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 8</span><span class="lz-v">Tổng hợp FE · Montgomery 1.2, 2.6, 6.1, 6.4, 9.1, 11.8 — Câu tổng hợp 4 mệnh đề khái niệm về nghiên cứu quan sát vs nhân quả, độ bền của trung vị trước ngoại lai, ý nghĩa P-value và xung khắc vs độc lập.</span></div>
</div>
<h3>Từ khoá tiếng Anh báo hiệu dạng bài</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>given that … timed out / defective (nhiều nguồn)</td><td>Định lý Bayes (Montgomery 2.7): tính xác suất toàn phần P(T) = Σ P(B<sub>i</sub>)P(T | B<sub>i</sub>) trước, không bỏ trọng số tiền nghiệm.</td></tr><tr><td>Poisson … per hour … in 20 minutes / fewer than k</td><td>Poisson đổi đơn vị &amp; bất đẳng thức chặt (Montgomery 3.9): đổi λ theo đúng khung trước, rồi X &lt; k nghĩa là X ≤ k − 1.</td></tr><tr><td>normal approximation to binomial … at least k</td><td>Hiệu chỉnh liên tục (Montgomery 4.6): kiểm np &gt; 5, n(1 − p) &gt; 5, rồi P(X ≥ k) ≈ P(Z ≥ (k − 0.5 − np)/√(np(1 − p))).</td></tr><tr><td>random sample of n … sample mean X̄ exceeds c</td><td>Định lý giới hạn trung tâm (Montgomery 7.2): chuẩn hoá bằng SE = σ/√n, tuyệt đối không dùng σ trần.</td></tr><tr><td>two-sided 95% CI … sample standard deviation s (σ unknown)</td><td>Khoảng tin cậy t Student (Montgomery 8.2): dùng t(α/2, n − 1), không dùng z(α/2), df = n hay t(α, n − 1) một phía.</td></tr><tr><td>test H₀: p₁ = p₂ vs H₁: p₁ ≠ p₂</td><td>Kiểm định z gộp hai tỷ lệ (Montgomery 10.6): gộp p̂ = (X₁ + X₂)/(n₁ + n₂), SE = √[p̂(1 − p̂)(1/n₁ + 1/n₂)], P-value = 2(1 − Φ(|z₀|)).</td></tr><tr><td>total corrected sum of squares SS<sub>T</sub> … correlation r</td><td>Hồi quy tuyến tính đơn (Montgomery 11.2–11.4 &amp; 11.8): R² = r², SS<sub>R</sub> = r²·SS<sub>T</sub>, σ̂² = SS<sub>E</sub>/(n − 2), t₀ = r√(n − 2)/√(1 − r²).</td></tr><tr><td>observational / outlier median / P-value = 0.03 / mutually exclusive</td><td>Khái niệm Lượt 1 FE (Montgomery 1.2, 2.6, 6.1, 6.4, 9.1, 11.8): không phân nhóm ngẫu nhiên ⇒ không chứng minh nhân quả; trung vị bền với ngoại lai; P-value ≠ P(H₀ đúng); xung khắc (P &gt; 0) ⇒ phụ thuộc.</td></tr></tbody></table>
<p>Mọi đáp án đúng, phép kiểm chéo và phương án nhiễu đều đã được chạy kiểm thật bằng Python (tệp <code>01-quiz.py</code>). Đạt dưới 6/8? Hãy ôn lại đúng nhánh còn yếu ở Bài R.6 hoặc giải trọn đề luyện mẫu ở Bài R.7, rồi sang Phòng thi bấm giờ luyện đề FE 50 câu; muốn học sâu thống kê khi đi phỏng vấn và đi làm, xem tiếp khoá Statistics &amp; Data Science bên dưới.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-7-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài R.7 — Đề luyện tổng hợp có lời giải &amp; Mốc dự án cuối</span><span class="lc-sub">Tám bài tự luận tổng hợp phủ trọn chương trình (Montgomery Ch 1–4, 6–11, kèm quy trình chốt báo cáo và bảo vệ Computer Project) nếu quiz lộ lỗ hổng.</span></span></a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">Bài R.6 — Cách làm bài thi cuối kỳ: 50 câu trong 60 phút</span><span class="lc-sub">Xem lại chiến thuật 3 lượt, 6 bộ lọc loại trừ 5 giây, bảng tra nhanh z/t và 6 cặp công thức hay nhầm nhất.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-12-1-cau-hoi-thong-ke"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Bài 12.1: Câu hỏi phỏng vấn thống kê</span><span class="lc-sub">Muốn học sâu sau MAS291: xem P-value, A/B test, Bayes, CLT và hồi quy xuất hiện thế nào trong vòng phỏng vấn kỹ sư và dữ liệu thật.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện trọn bộ đề Final Exam 50 câu / 60 phút và đề Progress Test 15 câu bấm giờ như phòng thi thật.</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "A web platform routes 50% of API requests to Cluster A, 35% to Cluster B, and 15% to Cluster C (hypothetical data). The request timeout rates are 2% on Cluster A, 4% on Cluster B, and 8% on Cluster C. Given that a randomly sampled request timed out, what is the probability that it was handled by Cluster C?|||Một nền tảng web điều hướng 50% yêu cầu API tới Cụm A, 35% tới Cụm B và 15% tới Cụm C (số giả định). Tỉ lệ quá giờ (timeout rate) là 2% ở Cụm A, 4% ở Cụm B và 8% ở Cụm C. Biết rằng một yêu cầu lấy ngẫu nhiên đã bị quá giờ, xác suất yêu cầu đó do Cụm C xử lý là bao nhiêu?",
            "options": [
              "0.0360|||0.0360",
              "0.3333|||0.3333",
              "0.5714|||0.5714",
              "0.6667|||0.6667"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Under Montgomery 2.5 and 2.7, let T be the timeout event. By the law of total probability, P(T) = P(A)P(T | A) + P(B)P(T | B) + P(C)P(T | C) = (0.50)(0.02) + (0.35)(0.04) + (0.15)(0.08) = 0.010 + 0.014 + 0.012 = 0.0360. By Bayes' theorem, P(C | T) = P(C)P(T | C) / P(T) = 0.012 / 0.0360 = 1/3 ≈ 0.3333. Option C is the classic base-rate trap: ignoring traffic shares and computing 0.08 / (0.02 + 0.04 + 0.08) = 0.5714; option A stops early at the total timeout probability P(T) = 0.0360; option D computes the complement 1 − P(C | T) = 0.6667 (not from Cluster C).|||VI: Theo Montgomery 2.5 và 2.7, gọi T là biến cố quá giờ. Theo công thức xác suất toàn phần (law of total probability), P(T) = P(A)P(T | A) + P(B)P(T | B) + P(C)P(T | C) = (0.50)(0.02) + (0.35)(0.04) + (0.15)(0.08) = 0.010 + 0.014 + 0.012 = 0.0360. Theo định lý Bayes, P(C | T) = P(C)P(T | C) / P(T) = 0.012 / 0.0360 = 1/3 ≈ 0.3333. Phương án C là bẫy tỉ lệ nền (base-rate fallacy) kinh điển: bỏ qua tỉ trọng lưu lượng từng cụm mà lấy 0.08 / (0.02 + 0.04 + 0.08) = 0.5714; phương án A dừng sớm ở xác suất toàn phần P(T) = 0.0360; phương án D tính nhầm phần bù 1 − P(C | T) = 0.6667 (không phải từ Cụm C)."
          },
          {
            "question": "A payment gateway logs failed webhook deliveries according to a Poisson process with an average rate of 9 failures per hour (hypothetical data). What is the probability that fewer than 2 failed deliveries occur during a randomly chosen 20-minute window?|||Một cổng thanh toán ghi nhận các lần gửi webhook thất bại theo quá trình Poisson với tốc độ trung bình 9 lỗi mỗi giờ (số giả định). Xác suất xảy ra ít hơn 2 lần gửi thất bại (fewer than 2) trong một khung 20 phút chọn ngẫu nhiên là bao nhiêu?",
            "options": [
              "0.0012|||0.0012",
              "0.2240|||0.2240",
              "0.4232|||0.4232",
              "0.1991|||0.1991"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Under Montgomery 3.9, ALWAYS convert the Poisson mean λ to match the target time window first: 20 minutes is 20/60 = 1/3 hour, so λ = 9 × (20/60) = 3.0. Next, 'fewer than 2' is strict inequality X < 2, meaning X ∈ {0, 1} (NOT X = 2): P(X < 2) = P(X = 0) + P(X = 1) = e⁻³(3⁰/0! + 3¹/1!) = 4·e⁻³ ≈ 0.1991. Option C is the #1 discrete-inequality trap: including X = 2 to compute P(X ≤ 2) = 8.5·e⁻³ ≈ 0.4232; option B computes only P(X = 2) = 4.5·e⁻³ ≈ 0.2240; option A forgets unit conversion and uses λ = 9 per hour (10·e⁻⁹ ≈ 0.0012).|||VI: Theo Montgomery 3.9, LUÔN đổi tham số trung bình Poisson λ (đọc là lam-đa) về đúng khung thời gian câu hỏi trước: 20 phút bằng 20/60 = 1/3 giờ, nên λ = 9 × (20/60) = 3.0. Tiếp theo, 'fewer than 2' (ít hơn 2) là bất đẳng thức chặt X < 2, tức X ∈ {0, 1} (KHÔNG gồm X = 2): P(X < 2) = P(X = 0) + P(X = 1) = e⁻³(3⁰/0! + 3¹/1!) = 4·e⁻³ ≈ 0.1991. Phương án C là bẫy bất đẳng thức rời rạc số 1: tính nhầm P(X ≤ 2) = 8.5·e⁻³ ≈ 0.4232 (gộp cả X = 2); phương án B chỉ tính đúng P(X = 2) = 4.5·e⁻³ ≈ 0.2240; phương án A quên đổi đơn vị thời gian nên giữ nguyên λ = 9 (10·e⁻⁹ ≈ 0.0012)."
          },
          {
            "question": "In an automated test suite, each test case independently triggers a retry with probability p = 0.20 (hypothetical data). Out of n = 625 test cases, use the normal approximation to the binomial distribution with continuity correction to approximate the probability that at least 140 test cases trigger a retry, P(X ≥ 140). Given Φ(1.45) = 0.9265, Φ(1.50) = 0.9332, and Φ(1.55) = 0.9394.|||Trong một bộ kiểm thử tự động, mỗi ca kiểm thử có xác suất độc lập p = 0.20 kích hoạt chạy lại (retry, số giả định). Trong n = 625 ca kiểm thử, dùng xấp xỉ chuẩn cho phân phối nhị thức có hiệu chỉnh liên tục (continuity correction) để tính gần đúng xác suất có ít nhất 140 ca kích hoạt chạy lại, P(X ≥ 140). Cho Φ(1.45) = 0.9265, Φ(1.50) = 0.9332 và Φ(1.55) = 0.9394.",
            "options": [
              "0.0735|||0.0735",
              "0.0668|||0.0668",
              "0.0606|||0.0606",
              "0.9265|||0.9265"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Under Montgomery 4.6, check the condition first: np = 625(0.20) = 125 > 5 and n(1 − p) = 625(0.80) = 500 > 5, so the normal approximation applies with μ = 125 and σ = √(625 × 0.20 × 0.80) = √100 = 10.0. To include the discrete bar at 140 in P(X ≥ 140), expand the cutoff left by 0.5 to 139.5: z = (139.5 − 125) / 10.0 = 1.45, giving P(X ≥ 140) ≈ P(Z ≥ 1.45) = 1 − Φ(1.45) = 1 − 0.9265 = 0.0735 (close to the exact binomial value 0.0750). Option B omits continuity correction (z = 1.50 → 0.0668); option C shifts the wrong way to 140.5, which approximates P(X > 140) instead of P(X ≥ 140) (z = 1.55 → 0.0606); option D reads the left tail Φ(1.45) = 0.9265 directly without subtracting from 1.|||VI: Theo Montgomery 4.6, kiểm điều kiện trước: np = 625(0.20) = 125 > 5 và n(1 − p) = 625(0.80) = 500 > 5 nên dùng được xấp xỉ chuẩn với μ = 125 và σ = √(625 × 0.20 × 0.80) = √100 = 10.0. Để bao trọn cột rời rạc tại 140 trong P(X ≥ 140), phải nới biên sang trái 0.5 thành 139.5: z = (139.5 − 125) / 10.0 = 1.45, suy ra P(X ≥ 140) ≈ P(Z ≥ 1.45) = 1 − Φ(1.45) = 1 − 0.9265 = 0.0735 (khớp sát xác suất nhị thức chính xác 0.0750). Phương án B quên hiệu chỉnh liên tục (z = 1.50 → 0.0668); phương án C dịch sai chiều thành 140.5, biến thành xấp xỉ P(X > 140) thay vì P(X ≥ 140) (z = 1.55 → 0.0606); phương án D lấy thẳng đuôi trái Φ(1.45) = 0.9265 mà quên lấy 1 trừ đi."
          },
          {
            "question": "Individual checkout durations on an online store have population mean μ = 42.0 seconds and population standard deviation σ = 12.0 seconds (hypothetical data). A random sample of n = 36 checkout sessions is observed. Using the Central Limit Theorem (CLT), approximate the probability that the sample mean checkout duration X̄ exceeds 46.8 seconds. Given Φ(2.40) = 0.9918 and Φ(0.40) = 0.6554.|||Thời gian hoàn tất một lượt thanh toán trên một trang bán hàng có trung bình tổng thể μ = 42.0 giây và độ lệch chuẩn tổng thể σ = 12.0 giây (số giả định). Lấy ngẫu nhiên một mẫu n = 36 lượt thanh toán. Dùng Định lý giới hạn trung tâm (Central Limit Theorem — CLT), tính gần đúng xác suất để trung bình mẫu X̄ vượt quá 46.8 giây. Cho Φ(2.40) = 0.9918 và Φ(0.40) = 0.6554.",
            "options": [
              "0.3446|||0.3446",
              "0.0164|||0.0164",
              "0.0082|||0.0082",
              "0.9918|||0.9918"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Under Montgomery 7.2, because n = 36 ≥ 30, the CLT tells us that X̄ is approximately normal with mean μ = 42.0 and standard error SE(X̄) = σ / √n = 12.0 / √36 = 12.0 / 6 = 2.0 seconds. Standardizing: z = (46.8 − 42.0) / 2.0 = 2.40, so P(X̄ > 46.8) ≈ 1 − Φ(2.40) = 1 − 0.9918 = 0.0082. Option A is the #1 CLT trap: dividing by the population standard deviation σ = 12.0 instead of σ / √n = 2.0 (giving z = 0.40 and 1 − Φ(0.40) = 0.3446, which answers the question for a single checkout X, not the sample mean X̄); option B mistakenly doubles the tail probability as if it were a two-sided P-value (2 × 0.0082 = 0.0164); option D reports the left-tail probability P(X̄ < 46.8) = 0.9918.|||VI: Theo Montgomery 7.2, vì n = 36 ≥ 30 nên theo CLT, trung bình mẫu X̄ phân phối xấp xỉ chuẩn với trung bình μ = 42.0 và sai số chuẩn (standard error) SE(X̄) = σ / √n = 12.0 / √36 = 12.0 / 6 = 2.0 giây. Chuẩn hoá: z = (46.8 − 42.0) / 2.0 = 2.40, suy ra P(X̄ > 46.8) ≈ 1 − Φ(2.40) = 1 − 0.9918 = 0.0082. Phương án A là bẫy CLT số 1: chia cho độ lệch chuẩn tổng thể σ = 12.0 thay vì σ / √n = 2.0 (ra z = 0.40 và 1 − Φ(0.40) = 0.3446 — đây là xác suất cho một lượt đơn lẻ X chứ không phải trung bình mẫu X̄); phương án B nhân đôi nhầm thành hai phía như P-value (2 × 0.0082 = 0.0164); phương án D lấy nhầm đuôi trái P(X̄ < 46.8) = 0.9918."
          },
          {
            "question": "A QA engineer measures the page-load time (ms, assumed normally distributed) of a dashboard on n = 16 independent runs and obtains sample mean x̄ = 52.40 ms and sample standard deviation s = 8.00 ms (hypothetical data; population σ is unknown). Construct a two-sided 95% confidence interval for the true mean load time μ (round endpoints to 2 decimal places). Given t(0.025, 15) = 2.131, t(0.025, 16) = 2.120, t(0.05, 15) = 1.753, and z(0.025) = 1.960.|||Một kỹ sư QA đo thời gian tải trang (ms, giả sử phân phối chuẩn) của một bảng điều khiển qua n = 16 lần chạy độc lập, thu được trung bình mẫu x̄ = 52.40 ms và độ lệch chuẩn mẫu s = 8.00 ms (số giả định; chưa biết σ tổng thể). Xây dựng khoảng tin cậy (confidence interval) 95% hai phía cho trung bình thật μ (làm tròn hai đầu mút tới 2 chữ số thập phân). Cho t(0.025, 15) = 2.131, t(0.025, 16) = 2.120, t(0.05, 15) = 1.753 và z(0.025) = 1.960.",
            "options": [
              "(48.14, 56.66)|||(48.14, 56.66)",
              "(48.16, 56.64)|||(48.16, 56.64)",
              "(48.48, 56.32)|||(48.48, 56.32)",
              "(48.89, 55.91)|||(48.89, 55.91)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Under Montgomery 8.2, because the population standard deviation σ is unknown and only sample s = 8.00 is given with a normal population, we MUST use the Student t-distribution with df = n − 1 = 16 − 1 = 15. For a two-sided 95% CI, α = 0.05 so α/2 = 0.025 and t(0.025, 15) = 2.131. With SE = s / √n = 8.00 / √16 = 2.00, the margin of error is ME = 2.131 × 2.00 = 4.262, giving 52.40 ± 4.262 = (48.138, 56.662) → (48.14, 56.66) (exact Python t_ppf gives the identical rounded endpoints 48.14 and 56.66). Option B uses the wrong degrees of freedom df = n = 16 (t = 2.120); option C wrongly uses z(0.025) = 1.960 as if σ were known; option D uses the one-sided critical value t(0.05, 15) = 1.753 instead of α/2 = 0.025.|||VI: Theo Montgomery 8.2, vì chưa biết độ lệch chuẩn tổng thể σ và chỉ có độ lệch chuẩn mẫu s = 8.00 trên tổng thể chuẩn, ta BẮT BUỘC dùng phân phối t Student với bậc tự do (degrees of freedom) df = n − 1 = 16 − 1 = 15. Với khoảng tin cậy 95% hai phía, α = 0.05 nên α/2 = 0.025 và t(0.025, 15) = 2.131. Ta có SE = s / √n = 8.00 / √16 = 2.00, biên sai số ME = 2.131 × 2.00 = 4.262, suy ra 52.40 ± 4.262 = (48.138, 56.662) → (48.14, 56.66) (tính bằng Python chính xác t_ppf cũng làm tròn ra hệt 48.14 và 56.66). Phương án B tra nhầm bậc tự do df = n = 16 (t = 2.120); phương án C dùng nhầm z(0.025) = 1.960 như khi biết σ; phương án D dùng nhầm giá trị tới hạn một phía t(0.05, 15) = 1.753 thay vì chia đôi α/2 = 0.025."
          },
          {
            "question": "In a 50/50 A/B test of a new onboarding flow (hypothetical data), n₁ = 200 users in Group 1 yielded X₁ = 50 sign-ups (p̂₁ = 0.25) and n₂ = 200 users in Group 2 yielded X₂ = 30 sign-ups (p̂₂ = 0.15). Test H₀: p₁ = p₂ versus H₁: p₁ ≠ p₂ at α = 0.01. Find the pooled test statistic z₀, the two-sided P-value, and the decision. Given Φ(2.50) = 0.9938 and z(0.005) = 2.576.|||Trong một thử nghiệm A/B chia 50/50 cho luồng đăng ký mới (số giả định), Nhóm 1 có n₁ = 200 người với X₁ = 50 lượt hoàn tất (p̂₁ = 0.25) và Nhóm 2 có n₂ = 200 người với X₂ = 30 lượt hoàn tất (p̂₂ = 0.15). Kiểm định H₀: p₁ = p₂ đối với H₁: p₁ ≠ p₂ ở mức ý nghĩa α = 0.01. Tìm thống kê kiểm định gộp z₀, P-value hai phía và kết luận. Cho Φ(2.50) = 0.9938 và z(0.005) = 2.576.",
            "options": [
              "z₀ = 2.5000, P-value = 0.0062; reject H₀|||z₀ = 2.5000, P-value = 0.0062; bác bỏ H₀ (reject H₀)",
              "z₀ = 2.5198, P-value = 0.0117; fail to reject H₀|||z₀ = 2.5198, P-value = 0.0117; không bác bỏ H₀ (fail to reject H₀)",
              "z₀ = 2.5000, P-value = 0.0124; fail to reject H₀|||z₀ = 2.5000, P-value = 0.0124; không bác bỏ H₀ (fail to reject H₀)",
              "z₀ = 5.0000, P-value < 0.0001; reject H₀|||z₀ = 5.0000, P-value < 0.0001; bác bỏ H₀ (reject H₀)"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Under Montgomery 10.6, when testing H₀: p₁ = p₂, we pool both samples into a single common proportion estimate: p̂ = (X₁ + X₂) / (n₁ + n₂) = (50 + 30) / (200 + 200) = 80 / 400 = 0.20. The pooled standard error is SE = √[p̂(1 − p̂)(1/n₁ + 1/n₂)] = √[0.20 × 0.80 × (1/200 + 1/200)] = √(0.16 × 0.01) = 0.04, so z₀ = (0.25 − 0.15) / 0.04 = 2.5000. Because H₁: p₁ ≠ p₂ is two-sided, P-value = 2 × (1 − Φ(2.50)) = 2 × 0.0062 = 0.0124. Since 0.0124 > α = 0.01 (equivalently |z₀| = 2.5000 < z(0.005) = 2.576), we fail to reject H₀. Option A is the most dangerous trap: forgetting to multiply the tail probability by 2 gives P = 0.0062 < 0.01 and flips the decision to 'reject H₀'; option B wrongly uses the unpooled confidence-interval standard error √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂); option D mistakenly divides by n₁ + n₂ = 400 instead of multiplying by (1/n₁ + 1/n₂).|||VI: Theo Montgomery 10.6, khi kiểm định H₀: p₁ = p₂ ta phải gộp hai mẫu thành một ước lượng tỷ lệ chung (pooled proportion): p̂ = (X₁ + X₂) / (n₁ + n₂) = (50 + 30) / (200 + 200) = 80 / 400 = 0.20. Sai số chuẩn gộp là SE = √[p̂(1 − p̂)(1/n₁ + 1/n₂)] = √[0.20 × 0.80 × (1/200 + 1/200)] = √(0.16 × 0.01) = 0.04, suy ra z₀ = (0.25 − 0.15) / 0.04 = 2.5000. Vì H₁: p₁ ≠ p₂ là kiểm định hai phía nên P-value = 2 × (1 − Φ(2.50)) = 2 × 0.0062 = 0.0124. Do 0.0124 > α = 0.01 (tương đương |z₀| = 2.5000 < z(0.005) = 2.576), ta không bác bỏ H₀. Phương án A là bẫy nguy hiểm nhất: quên nhân 2 cho kiểm định hai phía nên ra P = 0.0062 < 0.01 và làm LẬT NGƯỢC kết luận sang bác bỏ H₀; phương án B dùng nhầm sai số chuẩn không gộp của khoảng tin cậy; phương án D chia nhầm cho n₁ + n₂ = 400 thay vì nhân với (1/n₁ + 1/n₂)."
          },
          {
            "question": "A simple linear regression based on n = 27 pairs of observations (X, Y) has total corrected sum of squares SS_T = 2500 and sample correlation coefficient r = −0.60 (hypothetical data). Find the unbiased error variance estimate σ̂² and the test statistic t₀ for testing H₀: ρ = 0 versus H₁: ρ ≠ 0.|||Một hồi quy tuyến tính đơn dựa trên n = 27 cặp quan sát (X, Y) có tổng bình phương toàn phần hiệu chỉnh (total corrected sum of squares) SS_T = 2500 và hệ số tương quan mẫu (sample correlation coefficient) r = −0.60 (số giả định). Tìm ước lượng không chệch của phương sai sai số σ̂² và thống kê kiểm định t₀ để kiểm định H₀: ρ = 0 đối với H₁: ρ ≠ 0.",
            "options": [
              "σ̂² = 40.0000, t₀ = −3.7500|||σ̂² = 40.0000, t₀ = −3.7500",
              "σ̂² = 61.5385, t₀ = −3.8243|||σ̂² = 61.5385, t₀ = −3.8243",
              "σ̂² = 64.0000, t₀ = −4.6875|||σ̂² = 64.0000, t₀ = −4.6875",
              "σ̂² = 64.0000, t₀ = −3.7500|||σ̂² = 64.0000, t₀ = −3.7500"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Under Montgomery 11.2–11.4 and 11.8, first square r to get the coefficient of determination R² = r² = (−0.60)² = 0.36. Then SS_R = R²·SS_T = 0.36 × 2500 = 900 and SS_E = SS_T − SS_R = 2500 − 900 = 1600. Because simple linear regression estimates two parameters (β₀ and β₁), df = n − 2 = 27 − 2 = 25, giving σ̂² = SS_E / (n − 2) = 1600 / 25 = 64.0000. For H₀: ρ = 0, t₀ = r·√(n − 2) / √(1 − r²) = (−0.60)·√25 / √(1 − 0.36) = (−0.60 × 5) / 0.8 = −3.7500 (cross-check: ANOVA F₀ = MS_R / MS_E = 900 / 64 = 14.0625 = (−3.7500)² = t₀²). Option A forgets to square r when computing SS_R (using 0.60 × 2500 = 1500); option B uses df = n − 1 = 26 instead of n − 2 = 25 in both σ̂² and t₀; option C forgets the square root on (1 − r²) in the denominator of t₀.|||VI: Theo Montgomery 11.2–11.4 và 11.8, trước hết bình phương r để ra hệ số xác định R² = r² = (−0.60)² = 0.36. Suy ra SS_R = R²·SS_T = 0.36 × 2500 = 900 và SS_E = SS_T − SS_R = 2500 − 900 = 1600. Vì hồi quy tuyến tính đơn ước lượng hai tham số (β₀ và β₁) nên bậc tự do là df = n − 2 = 27 − 2 = 25, cho σ̂² = SS_E / (n − 2) = 1600 / 25 = 64.0000. Với H₀: ρ = 0 (ρ đọc là rô), t₀ = r·√(n − 2) / √(1 − r²) = (−0.60)·√25 / √(1 − 0.36) = (−0.60 × 5) / 0.8 = −3.7500 (kiểm chéo: ANOVA F₀ = MS_R / MS_E = 900 / 64 = 14.0625 = (−3.7500)² = t₀²). Phương án A quên bình phương r khi tính SS_R (lấy 0.60 × 2500 = 1500); phương án B dùng nhầm df = n − 1 = 26 thay vì n − 2 = 25 ở cả σ̂² lẫn t₀; phương án C quên dấu căn ở mẫu số (1 − r²) khi tính t₀."
          },
          {
            "question": "A student reviews four statements while preparing for the MAS291 Final Exam (hypothetical examples): (I) Comparing exam scores of students who chose to watch lecture videos versus those who did not, without random assignment, is an observational study, so a difference alone cannot prove causation. (II) In the sample of 7 API latencies {18, 20, 21, 22, 24, 25, 28} ms, replacing the maximum 28 with an extreme outlier 999 leaves the sample median unchanged at 22 ms while sharply inflating the sample mean and standard deviation. (III) Obtaining P-value = 0.03 at α = 0.05 means there is a 3% probability that the null hypothesis H₀ is true. (IV) Any two mutually exclusive events A and B with P(A) > 0 and P(B) > 0 are automatically independent. Which statements are TRUE?|||Một sinh viên rà lại bốn phát biểu trước kỳ thi Final Exam môn MAS291 (các ví dụ giả định): (I) So sánh điểm thi giữa nhóm sinh viên tự chọn xem video bài giảng và nhóm không xem, không phân nhóm ngẫu nhiên, là nghiên cứu quan sát (observational study), nên khác biệt tự nó không chứng minh quan hệ nhân quả. (II) Trong mẫu 7 độ trễ API {18, 20, 21, 22, 24, 25, 28} ms, thay giá trị lớn nhất 28 bằng ngoại lai cực đại 999 giữ nguyên trung vị mẫu (sample median) ở 22 ms trong khi kéo vọt trung bình mẫu và độ lệch chuẩn mẫu. (III) Thu được P-value = 0.03 ở α = 0.05 nghĩa là có xác suất 3% giả thuyết không H₀ đúng. (IV) Mọi cặp biến cố xung khắc (mutually exclusive) A, B có P(A) > 0 và P(B) > 0 đều tự động độc lập (independent). Những phát biểu nào ĐÚNG?",
            "options": [
              "(I) and (III) only|||Chỉ (I) và (III)",
              "(I) and (II) only|||Chỉ (I) và (II)",
              "(I), (II), and (IV) only|||Chỉ (I), (II) và (IV)",
              "(II) and (III) only|||Chỉ (II) và (III)"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Statement (I) is TRUE (Montgomery 1.2 & 11.8): without random assignment of treatments, self-selection and confounding variables (such as prior motivation) prevent causal claims from an observational study. Statement (II) is TRUE (Montgomery 6.1 & 6.4): the 4th of 7 sorted values stays 22.00 ms, while the mean jumps from 22.57 to 161.29 ms and s jumps from 3.36 to 369.40 ms. Statement (III) is FALSE (Montgomery 9.1): P-value = 0.03 is P(data this extreme or more | H₀ is true), NEVER P(H₀ is true | data). Statement (IV) is FALSE (Montgomery 2.6): if P(A) > 0, P(B) > 0 and A ∩ B = ∅, then P(A ∩ B) = 0 ≠ P(A)P(B) > 0, so mutually exclusive positive-probability events are ALWAYS dependent (for instance P(A) = 0.4, P(B) = 0.3 gives 0 ≠ 0.12). Option A falls for the #1 P-value myth (III); option C falls for the classic 'mutually exclusive = independent' trap (IV); option D accepts the false P-value claim while missing (I).|||VI: Phát biểu (I) ĐÚNG (Montgomery 1.2 & 11.8): khi không phân bổ ngẫu nhiên nghiệm thức, tự chọn nhóm và biến gây nhiễu (như động lực học sẵn có) khiến nghiên cứu quan sát không thể khẳng định nhân quả. Phát biểu (II) ĐÚNG (Montgomery 6.1 & 6.4): giá trị thứ 4 trong 7 số đã sắp vẫn là 22.00 ms, trong khi trung bình mẫu vọt từ 22.57 lên 161.29 ms và độ lệch chuẩn mẫu s vọt từ 3.36 lên 369.40 ms. Phát biểu (III) SAI (Montgomery 9.1): P-value = 0.03 là P(thu được dữ liệu cực đoan cỡ này trở lên | H₀ đúng), KHÔNG BAO GIỜ là P(H₀ đúng | dữ liệu). Phát biểu (IV) SAI (Montgomery 2.6): khi P(A) > 0, P(B) > 0 mà A ∩ B = ∅ thì P(A ∩ B) = 0 ≠ P(A)P(B) > 0, nên hai biến cố xung khắc có xác suất dương LUÔN phụ thuộc nhau (ví dụ P(A) = 0.4, P(B) = 0.3 cho 0 ≠ 0.12). Phương án A sập bẫy ngộ nhận P-value số 1 ở (III); phương án C sập bẫy kinh điển đánh đồng xung khắc với độc lập ở (IV); phương án D chấp nhận phát biểu sai (III) và bỏ sót (I)."
          }
        ]
      },
    },
  ],
};
