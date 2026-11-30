/**
 * MAS291 — chương 1 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-11-30T03:25.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 1,
  lessons: [
    {
      title: "1.2 — Statistical thinking: variability, collecting data, and mechanistic vs empirical models|||1.2 — Tư duy thống kê: biến thiên, thu thập dữ liệu và mô hình cơ học vs thực nghiệm",
      slug: "mas291-d1-2-tu-duy-thong-ke",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Học phương pháp kỹ thuật, biến thiên, tham số vs thống kê, 3 cách thu thập dữ liệu, mô hình cơ học vs thực nghiệm, mô hình xác suất và lấy mẫu SRS bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 1 · Lesson 1.2 · Montgomery 1.1–1.4 (FLM Sessions 1–2)</span>
<h2>Measuring twice gives two different numbers — and that is why engineers need statistical thinking</h2>
<p class="lead">If every measurement came out identical and every system behaved like a clean textbook equation, statistics would not exist. This lesson covers all of <strong>Montgomery &amp; Runger Chapter 1 (Sections 1.1–1.4, FLM Sessions 1–2, CLO1)</strong>: where statistics sits inside the engineering method, why variability is unavoidable, how to separate <em>population vs sample</em> and <em>parameter vs statistic</em> on exams, how data are collected (retrospective, observational, designed experiments), enumerative vs analytic studies, mechanistic vs empirical models, probability models, and how to draw a simple random sample with Python <code>random.sample</code>. If you want a quick five-minute refresher on Σ notation first, revisit <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-tong-the-mau">Lesson 1.1</a>; here we go much deeper into intuition, hand calculations, real Python verification, and actual FPTU exam traps.</p>

<h3>1. The engineering method and where statistics sits (Montgomery 1.1 — FLM Session 1)</h3>
<p>When a Node.js backend starts timing out during peak hours or a circuit board fails quality checks on a factory line, an engineer does not guess at random. Montgomery &amp; Runger describe a structured problem-solving loop called the <strong>engineering method</strong> (<em>the scientific method applied to engineering</em>). Notice how it is a <em>loop</em> rather than a one-way line: real data force you to refine your model before shipping a fix.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Define the problem</span><span class="lz-d">State a clear, measurable problem (e.g., API latency spikes on <code>/api/lessons</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Identify key factors</span><span class="lz-d">List inputs that likely affect the outcome: payload size, database index, cache policy, CPU load.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Propose a model</span><span class="lz-d">Build an initial mechanistic or empirical model linking the key factors to the output.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Collect data &amp; test</span><span class="lz-d"><strong>Statistics core #1:</strong> design an experiment or collect data to check and refine the model.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Solve on the model</span><span class="lz-d">Use the validated model to choose parameter settings or architectural fixes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Confirm &amp; recommend</span><span class="lz-d"><strong>Statistics core #2:</strong> run a confirmation test under real variability before declaring victory.</span></div>
</div>
<p>Where does statistics stand inside this workflow? Everywhere data meet uncertainty — especially in <strong>Step 4</strong> (collecting informative data and checking whether a model fits) and <strong>Step 6</strong> (verifying that an observed improvement is real and not lucky random noise). Statistics is the discipline of <em>collecting, summarizing, analyzing, and drawing conclusions from data in the presence of variability</em>.</p>

<h3>2. What is variability — and why do two measurements give two different numbers?</h3>
<p><strong>Variability</strong> (variation) means that successive observations of the exact same system or phenomenon almost never produce the exact same number. Measure the length of two machined aluminum pins cut by the same CNC machine: one reads <code>10.012 mm</code>, the next reads <code>9.994 mm</code>. Send two identical HTTP <code>GET</code> requests one second apart to a hypothetical <code>cuongthai.com</code> endpoint (hypothetical numbers): the first responds in <code>42.3 ms</code>, the second in <code>48.7 ms</code>.</p>
<p>Why does that happen? Because every real process sits inside dozens of tiny, constantly shifting influences: microscopic differences in raw materials, ambient temperature, power-supply jitter, network routing queues, OS thread scheduling, CPU cache hits/misses, Node.js garbage collection pauses, and measurement-instrument resolution.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Observed value (y)</span><span class="lz-v">The actual number your sensor, stopwatch, or benchmark tool prints out.</span></div>
  <div class="lz-layer"><span class="lz-k">= Signal (structure)</span><span class="lz-v">The underlying true level or relationship caused by controllable factors (mean level μ, Ohm&#39;s law E/R, or regression trend β<sub>0</sub> + β<sub>1</sub>x).</span></div>
  <div class="lz-layer"><span class="lz-k">+ Noise (variability ε)</span><span class="lz-v">Unavoidable random variation from dozens of tiny unmeasured disturbances — read ε as <em>epsilon</em>.</span></div>
</div>
<p><strong>What if you ignore variability?</strong> Suppose your SWP391 capstone team refactors a SQL query and benchmarks it <em>once</em>: the old query took <code>54 ms</code> and the new query took <code>49 ms</code>. You celebrate a "10% speedup" and merge the pull request. In reality, single-request latency bounces by ±15 ms from run to run — your new query might actually be slower on average! Statistical thinking protects you from confusing <em>noise</em> with <em>signal</em> by asking two habits-of-mind questions: <em>"How many observations did we take?"</em> and <em>"How spread out are they?"</em></p>

<h3>3. Population vs sample, parameter vs statistic — and deductive vs inductive reasoning</h3>
<p>In almost every FPTU Final Exam paper, the very first question tests whether you truly understand four terms from Montgomery 1.1–1.2:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Population (size N)</span><span class="v">The <em>entire</em> collection of objects, items, or measurements of interest (e.g., all microwave ovens produced by one manufacturer, or every API request served this month).</span></div>
  <div class="kv"><span class="k">Sample (size n)</span><span class="v">A <em>subset</em> of measurements actually selected and observed from the population (e.g., the 42 microwave ovens tested in the lab).</span></div>
  <div class="kv"><span class="k">Parameter (Greek / p)</span><span class="v">A numerical characteristic describing a <strong>population</strong>: population mean <strong>μ</strong> (read <em>mu</em>), population standard deviation <strong>σ</strong> (read <em>sigma</em>), population variance <strong>σ²</strong>, population proportion <strong>p</strong>. Usually fixed and <em>unknown</em>.</span></div>
  <div class="kv"><span class="k">Statistic (Latin / hat)</span><span class="v">A numerical characteristic computed from a <strong>sample</strong>: sample mean <strong>x̄</strong> (read <em>x-bar</em>), sample standard deviation <strong>s</strong>, sample variance <strong>s²</strong>, sample proportion <strong>p̂</strong> (read <em>p-hat</em>). Changes from sample to sample!</span></div>
</div>
<p>Memory trick that never fails in the exam room: <strong>P</strong>opulation → <strong>P</strong>arameter; <strong>S</strong>ample → <strong>S</strong>tatistic. And notice the Greek-vs-Latin convention used throughout Montgomery &amp; Runger:</p>
<div class="formula"><span class="lbl">Finite population parameters vs sample statistics (Montgomery 1.1 &amp; 6.1)</span>Population mean: μ = (Σ x<sub>i</sub>) / N   (i = 1 → N) &nbsp;&nbsp;|&nbsp;&nbsp; Sample mean: x̄ = (Σ x<sub>i</sub>) / n   (i = 1 → n)<br>Population proportion: p = K / N &nbsp;&nbsp;|&nbsp;&nbsp; Sample proportion: p̂ = x / n</div>
<ul>
  <li><strong>Σ</strong> (read <em>capital sigma</em>): means "add them all up". So Σ x<sub>i</sub> from i = 1 to n is x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>.</li>
  <li><strong>N</strong> vs <strong>n</strong>: total count in the population (N) vs count in the sample (n).</li>
  <li><strong>K</strong> vs <strong>x</strong>: number of items having the property of interest in the population (K) vs in the sample (x).</li>
  <li><strong>Applicability:</strong> these exact formulas apply to a <em>finite</em> population (N items that you could list in principle) and a numerical sample of size n ≥ 1. For conceptual/infinite populations (all future products from a process), μ and p are defined through probability distributions (Chapters 3–4). Note also that population standard deviation <strong>σ</strong> divides squared deviations by N, whereas sample standard deviation <strong>s</strong> divides by <strong>n − 1</strong> (you will prove why n − 1 removes bias in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">Lesson 5.3</a>).</li>
</ul>
<p><strong>Descriptive vs inferential statistics, and deductive vs inductive reasoning:</strong></p>
<ul>
  <li><strong>Descriptive statistics</strong> only collects, organizes, and summarizes the data you already have (tables, histograms, mean, median — Chapter 5 on web / Montgomery Chapter 6). It makes <em>no</em> leap beyond the observed dataset.</li>
  <li><strong>Inferential statistics</strong> uses a sample to draw conclusions (estimates, confidence intervals, hypothesis tests) about an unknown population — this is <strong>inductive reasoning</strong> (going from specific sample → general population).</li>
  <li><strong>Probability</strong> works in the exact opposite direction — <strong>deductive reasoning</strong> (going from known population/rules → predicting the likelihood of sample outcomes).</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Population</span><span class="lz-t">Parameters μ, σ, p</span><span class="lz-d">The full group or data-generating process (usually unknown in real life).</span></div>
  <div class="lz-step"><span class="lz-k">Deductive →</span><span class="lz-t">Probability (Ch 2–4)</span><span class="lz-d">Assume parameters are known → compute probabilities of sample outcomes.</span></div>
  <div class="lz-step"><span class="lz-k">Sample</span><span class="lz-t">Statistics x̄, s, p̂</span><span class="lz-d">The subset you actually measure; varies from sample to sample.</span></div>
  <div class="lz-step"><span class="lz-k">← Inductive</span><span class="lz-t">Inferential Statistics (Ch 6–10)</span><span class="lz-d">Use observed sample statistics to estimate or test population parameters.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — over-broadening or shrinking the population on exam questions.</strong> Suppose an exam says: "One manufacturer measured radiation emitted by 42 microwave ovens. What is the population?" Many students wrongly pick either "the 42 measured ovens" (that is the <em>sample</em>!) or "microwave ovens made by ALL manufacturers" (too broad — the sample only came from <em>that one manufacturer</em>). The correct population is <em>all microwave ovens produced by that manufacturer</em>. Always match the population boundary to the group from which the sample was actually drawn.</p></div>

<h3>4. Three ways to collect engineering data (Montgomery 1.2 — FLM Sessions 1–2)</h3>
<p>Not all data are created equal. How you gather data determines what conclusions you are allowed to make — especially whether you can claim <strong>cause and effect</strong> (causation). Montgomery 1.2 defines three primary data-collection methods, and FPTU exams test these definitions constantly:</p>
<table>
  <thead>
    <tr><th>Method</th><th>How data are gathered</th><th>Main strengths</th><th>Main weaknesses</th><th>Concrete example</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Retrospective study</strong> (historical data)</td><td>Pull existing records already collected in the past for another purpose.</td><td>Fast, inexpensive, no extra disruption to the system.</td><td>Missing/inconsistent records; key factors often unrecorded; cannot reliably prove causation.</td><td>Analyzing last quarter&#39;s nginx error logs or 1918 flu casualty records to spot outage patterns.</td></tr>
    <tr><td><strong>2. Observational study</strong></td><td>Observe and record the process or subjects in their <em>natural environment</em> right now, <strong>without actively changing</strong> any inputs.</td><td>Captures cleaner current data than historical files; does not interfere with users or production.</td><td>No active control over inputs → hidden confounding variables make cause-and-effect claims unsafe.</td><td>Recording student study habits in the library without telling them, or logging live API latency across peak/off-peak hours without changing server settings.</td></tr>
    <tr><td><strong>3. Designed experiment</strong></td><td>Engineer <strong>deliberately manipulates</strong> controllable input factors (exposes subjects/units to <em>treatments</em>), usually with randomization, and measures the response.</td><td>Strongest evidence for <strong>cause-and-effect</strong> relationships; separates factor effects cleanly (e.g., factorial designs).</td><td>Costs time and engineering effort; sometimes impossible ethically or practically.</td><td>Running a 2×3 benchmark changing cache policy (LRU/LFU) and batch size (16/32/64), or an online A/B test randomly assigning users to checkout v1 vs v2.</td></tr>
  </tbody>
</table>
<p>In the exam room, you can classify almost any data-collection question in five seconds using this decision map:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Did the researcher pull old / archived / historical records from the past?</div><div class="lz-nsub">Keywords: <em>"historical data", "past records", "epidemic of 1918", "previous logs"</em> → <strong>Retrospective study</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Otherwise, did the researcher actively intervene or apply treatments?</div><div class="lz-nsub">Keywords: <em>"exposed to treatments", "deliberately changed", "randomly assigned to groups", "controlled settings"</em> → <strong>Designed experiment</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Watching live in natural conditions with NO intervention?</div><div class="lz-nsub">Keywords: <em>"natural environment", "unaware they are being watched", "observes without interfering"</em> → <strong>Observational study</strong>.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — bad-actor / misleading-report angle: claiming causation from observational or retrospective data.</strong> A classic way reports (or dishonest marketing pitches) mislead decision-makers is showing an observational correlation as if it were an experiment. Example: a dashboard shows that users who enabled "Dark Mode" spend more time on a web app, and someone concludes "Dark Mode causes higher engagement." In reality, power users are simply more likely to explore settings and enable Dark Mode — user engagement level is a hidden <em>confounding variable</em>. Similarly, looking only at accounts that stayed active while ignoring users who churned creates <em>survivorship bias</em>. Whenever someone makes a causal claim ("X causes Y"), ask immediately: <em>"Was this a randomized designed experiment, or just observational/retrospective data?"</em> You can explore causal inference deeply after MAS291 in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">Statistics &amp; Data Science Lesson 9.1</a>.</p></div>

<h3>5. Enumerative vs analytic studies (Montgomery 1.2 — FLM Session 2)</h3>
<p>Montgomery 1.2 also highlights a subtle distinction introduced by quality pioneer W. Edwards Deming that catches engineers off guard:</p>
<ul>
  <li><strong>Enumerative study:</strong> focuses on a <em>specific, finite, existing population right now</em>. The goal is to make a decision about <strong>that exact batch</strong> — for example, inspecting 50 SSDs drawn from a warehouse pallet of 2,000 SSDs to decide whether to accept or return <em>this pallet</em>.</li>
  <li><strong>Analytic study:</strong> focuses on the <em>process that generates the units</em> so you can take action to <strong>improve future output</strong> — for example, studying defects in today&#39;s SSD production run to adjust soldering temperature so <em>next month&#39;s</em> pallets have fewer failures.</li>
</ul>
<p><strong>What if you confuse the two?</strong> Formal random-sampling formulas guarantee clean mathematical inference for an <em>enumerative</em> study (because you can list and randomly sample the existing batch). In an <em>analytic</em> study, you are extrapolating into the <strong>future</strong> — you cannot randomly sample tomorrow&#39;s items! So analytic conclusions also require engineering judgment that the underlying process remains reasonably stable over time.</p>

<h3>6. Mechanistic vs empirical models — and probability models (Montgomery 1.3–1.4 — FLM Session 2)</h3>
<p>Engineers build mathematical models to predict and optimize systems. Montgomery 1.3 divides them into two broad families:</p>
<div class="formula"><span class="lbl">Mechanistic model — Ohm&#39;s Law with measurement noise (Montgomery 1.3)</span>Ideal law: I = E / R &nbsp;&nbsp;→&nbsp;&nbsp; With real-world variability: I = E / R + ε</div>
<ul>
  <li><strong>I</strong>: electric current (amperes, A) · <strong>E</strong>: voltage / electromotive force (volts, V) · <strong>R</strong>: resistance (ohms, Ω) · <strong>ε</strong> (read <em>epsilon</em>): random error from temperature drift, resistor tolerance, and ammeter noise.</li>
  <li><strong>When mechanistic models apply:</strong> built directly from known physical, chemical, or engineering laws. Because the mechanism is understood, they generalize well across the entire physical range where the law holds (e.g., Ohm&#39;s law works for metallic resistors at constant temperature, though it breaks down for non-ohmic diodes or extreme overheating).</li>
</ul>
<div class="formula"><span class="lbl">Empirical model — Simple linear regression (Montgomery 1.3 &amp; 11.1)</span>y = β<sub>0</sub> + β<sub>1</sub> · x + ε &nbsp;&nbsp;|&nbsp;&nbsp; Fitted prediction line: ŷ = β̂<sub>0</sub> + β̂<sub>1</sub> · x</div>
<ul>
  <li><strong>y</strong>: response (output) variable · <strong>x</strong>: regressor / predictor (input) variable.</li>
  <li><strong>β<sub>0</sub></strong> (read <em>beta-zero</em>): true intercept · <strong>β<sub>1</sub></strong> (read <em>beta-one</em>): true slope (expected change in y per 1-unit increase in x) · <strong>ε</strong>: random error.</li>
  <li><strong>β̂<sub>0</sub>, β̂<sub>1</sub></strong> (with hats): numbers <em>estimated from sample data</em>; <strong>ŷ</strong> (<em>y-hat</em>): predicted value; <strong>residual</strong> <code>e = y − ŷ</code> is the gap between observed and predicted values.</li>
  <li><strong>When empirical models apply:</strong> used when no exact first-principles equation exists (e.g., predicting API latency from payload size, or predicting student exam score from study hours). <strong>Crucial limit:</strong> empirical models are only trustworthy <em>inside the range of x values observed in the data</em> — extrapolating far outside that range can fail badly (covered in depth in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Lesson 10.3</a>).</li>
</ul>
<p><strong>Where do probability models fit (Montgomery 1.4)?</strong> Notice that <em>both</em> mechanistic and empirical models end with <strong>+ ε</strong>. A <strong>probability model</strong> is the mathematical framework that quantifies that random part — assigning probabilities to possible outcomes so we can move deductively from population parameters to sample behavior, and then inductively back from sample data to population conclusions. In Chapters 2, 3, and 4 (starting in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">Lesson 2.3</a>), you will build concrete probability models (Binomial, Hypergeometric, Poisson, Normal, Exponential) for the random variability we introduced today.</p>

<h3>7. Simple random sampling (SRS) and Python <code>random.sample</code></h3>
<p>To prevent cherry-picking and hidden bias when drawing a sample from a finite population of size <code>N</code>, the foundational method is a <strong>simple random sample (SRS)</strong> of size <code>n</code>: a sampling procedure in which <strong>every distinct subset of size n has the exact same probability of being chosen</strong> (sampling <em>without replacement</em>).</p>
<div class="formula"><span class="lbl">Simple Random Sample (SRS) probability</span>Number of distinct samples: C(N, n) = N! / (n! · (N − n)!)<br>P(any specific sample of size n) = 1 / C(N, n)</div>
<ul>
  <li><strong>C(N, n)</strong> (also written <sub>N</sub>C<sub>n</sub>, "N choose n"): number of unordered subsets of size n chosen from N distinct items without replacement.</li>
  <li><strong>Condition:</strong> integers 0 ≤ n ≤ N, sampling without replacement where order of selection does not matter.</li>
  <li>In Python&#39;s standard library, <code>random.sample(population, k=n)</code> implements SRS <strong>without replacement</strong> (never picks the same index twice).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing <code>random.sample</code> with <code>random.choices</code> in Python.</strong> <code>random.sample(pop, k=n)</code> draws <em>without replacement</em> (true SRS — raises a <code>ValueError</code> if n &gt; N). By contrast, <code>random.choices(pop, k=n)</code> draws <em>with replacement</em>, so the same item can appear twice in your sample! In exams, pay attention to the English keywords <strong>"without replacement"</strong> vs <strong>"with replacement"</strong> — they completely change the probability formula.</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Work through these four numerical examples with pen and paper first, then verify every single digit with the real Python output right underneath.</p>

<h4>Example 1 (Basic) — Population parameters vs sample statistics and SRS probability</h4>
<p><strong>Problem:</strong> A hardware lab produces a small finite batch (population) of <code>N = 8</code> temperature sensors. Measuring the entire batch yields calibration errors (in °C): <code>{1.2, 1.5, 1.1, 1.8, 1.4, 1.6, 1.3, 1.7}</code>. (a) Compute the population mean <code>μ</code>, population standard deviation <code>σ</code>, and population proportion <code>p</code> of sensors with error strictly greater than 1.5 °C. (b) A simple random sample of size <code>n = 4</code> is selected: <code>{1.2, 1.8, 1.4, 1.6}</code>. Compute the sample mean <code>x̄</code>, sample standard deviation <code>s</code>, sample proportion <code>p̂</code> (&gt; 1.5 °C), and sampling error <code>x̄ − μ</code>. (c) How many distinct SRS samples of size 4 exist, and what is the probability of drawing this exact sample?</p>
<p><strong>Identify the pattern:</strong> "entire batch" → population parameters (μ, σ, p, dividing by N); "sample of size n = 4" → sample statistics (x̄, s, p̂, with s dividing by n − 1); "simple random sample" → C(N, n) and 1 / C(N, n).</p>
<p><strong>Step-by-step solution:</strong></p>
<ol>
  <li><strong>Part (a) — Population parameters (N = 8):</strong><br>
  Σ x<sub>i</sub> = 1.2 + 1.5 + 1.1 + 1.8 + 1.4 + 1.6 + 1.3 + 1.7 = 11.6<br>
  μ = 11.6 / 8 = <strong>1.4500 °C</strong>.<br>
  Squared deviations from 1.45: (−0.25)² + (0.05)² + (−0.35)² + (0.35)² + (−0.05)² + (0.15)² + (−0.15)² + (0.25)² = 0.0625 + 0.0025 + 0.1225 + 0.1225 + 0.0025 + 0.0225 + 0.0225 + 0.0625 = 0.4200.<br>
  σ² = 0.4200 / 8 = 0.0525 → σ = √0.0525 ≈ <strong>0.2291 °C</strong>.<br>
  Values strictly &gt; 1.5 are {1.8, 1.6, 1.7} (note: 1.5 is <em>not</em> strictly greater than 1.5) → K = 3 → p = 3 / 8 = <strong>0.3750</strong>.</li>
  <li><strong>Part (b) — Sample statistics (n = 4):</strong><br>
  x̄ = (1.2 + 1.8 + 1.4 + 1.6) / 4 = 6.0 / 4 = <strong>1.5000 °C</strong>.<br>
  Squared deviations from 1.50: (−0.30)² + (0.30)² + (−0.10)² + (0.10)² = 0.09 + 0.09 + 0.01 + 0.01 = 0.2000.<br>
  Divide by n − 1 = 3: s² = 0.2000 / 3 ≈ 0.0667 → s = √(0.2000 / 3) ≈ <strong>0.2582 °C</strong>.<br>
  Values strictly &gt; 1.5 in sample are {1.8, 1.6} → x = 2 → p̂ = 2 / 4 = <strong>0.5000</strong>.<br>
  Sampling error: x̄ − μ = 1.5000 − 1.4500 = <strong>+0.0500 °C</strong>.</li>
  <li><strong>Part (c) — SRS count &amp; probability:</strong><br>
  C(8, 4) = 8! / (4! · 4!) = (8 · 7 · 6 · 5) / (4 · 3 · 2 · 1) = <strong>70</strong>.<br>
  P(selecting this exact sample) = 1 / 70 ≈ <strong>0.0143</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> Even a completely unbiased SRS yields <code>x̄ = 1.5000 °C</code> (off by +0.0500 °C from μ) and <code>p̂ = 0.5000</code> (above p = 0.3750) purely due to sampling variability.</p>
<pre><code class="language-python">import math
import statistics

# Example 1: Finite population of N = 8 temperature sensors (calibration error, C)
population = [1.2, 1.5, 1.1, 1.8, 1.4, 1.6, 1.3, 1.7]
N = len(population)
mu = statistics.mean(population)
sigma = statistics.pstdev(population)  # population stdev (divide by N)
K = sum(1 for x in population if x &gt; 1.5)
p = K / N

# Simple random sample of size n = 4
sample = [1.2, 1.8, 1.4, 1.6]
n = len(sample)
x_bar = statistics.mean(sample)
s = statistics.stdev(sample)  # sample stdev (divide by n - 1)
x_over = sum(1 for x in sample if x &gt; 1.5)
p_hat = x_over / n

num_samples = math.comb(N, n)
prob_one_sample = 1 / num_samples

print(f"Population N = {N}")
print(f"Population mean mu = {mu:.4f} C")
print(f"Population stdev sigma = {sigma:.4f} C")
print(f"Population proportion p (x &gt; 1.5) = {K}/{N} = {p:.4f}")
print("---")
print(f"Sample n = {n}, data = {sample}")
print(f"Sample mean x_bar = {x_bar:.4f} C")
print(f"Sample stdev s = {s:.4f} C")
print(f"Sample proportion p_hat (x &gt; 1.5) = {x_over}/{n} = {p_hat:.4f}")
print(f"Sampling error (x_bar - mu) = {x_bar - mu:+.4f} C")
print("---")
print(f"Total SRS of size {n} from {N}: C({N}, {n}) = {num_samples}")
print(f"P(selecting this exact sample) = 1/{num_samples} = {prob_one_sample:.4f}")</code></pre>
<div class="out">Population N = 8
Population mean mu = 1.4500 C
Population stdev sigma = 0.2291 C
Population proportion p (x &gt; 1.5) = 3/8 = 0.3750
---
Sample n = 4, data = [1.2, 1.8, 1.4, 1.6]
Sample mean x_bar = 1.5000 C
Sample stdev s = 0.2582 C
Sample proportion p_hat (x &gt; 1.5) = 2/4 = 0.5000
Sampling error (x_bar - mu) = +0.0500 C
---
Total SRS of size 4 from 8: C(8, 4) = 70
P(selecting this exact sample) = 1/70 = 0.0143</div>

<h4>Example 2 (Intermediate) — Mechanistic model (Ohm&#39;s Law) vs empirical model &amp; residuals</h4>
<p><strong>Problem:</strong> (A) An electrical circuit has nominal resistance <code>R = 250 Ω</code> under voltage <code>E = 12.0 V</code>. Compute the theoretical current <code>I</code> (in A and mA) from Ohm&#39;s law. If an ammeter actually reads <code>I<sub>obs</sub> = 46.8 mA</code>, compute the random deviation <code>ε = I<sub>obs</sub> − I</code>. (B) A backend team monitoring <code>cuongthai.com</code> (hypothetical numbers) fits an empirical linear model predicting API response time <code>ŷ</code> (ms) from JSON payload size <code>x</code> (KB, measured between 10 KB and 150 KB): <code>ŷ = 24.5 + 0.85 · x</code>. Predict latency at <code>x = 40 KB</code> and <code>x = 120 KB</code>. If an actual request of 40 KB takes <code>61.2 ms</code>, find the residual <code>e = y − ŷ</code>. Why is predicting at <code>x = 5000 KB</code> unsafe?</p>
<p><strong>Identify the pattern:</strong> Part A uses a physical law (mechanistic model <code>I = E / R</code>); Part B uses a data-fitted regression line (empirical model <code>ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x</code>) and checks the range of applicability.</p>
<p><strong>Step-by-step solution:</strong></p>
<ol>
  <li><strong>Part A (Mechanistic):</strong><br>
  I = E / R = 12.0 / 250.0 = <strong>0.0480 A</strong> = 0.0480 · 1000 = <strong>48.0000 mA</strong>.<br>
  Random error: ε = I<sub>obs</sub> − I = 46.8 − 48.0 = <strong>−1.2000 mA</strong> (reflecting resistor tolerance, wire resistance, and meter noise).</li>
  <li><strong>Part B (Empirical):</strong><br>
  At x = 40 KB: ŷ = 24.5 + 0.85 · 40 = 24.5 + 34.0 = <strong>58.5000 ms</strong>.<br>
  At x = 120 KB: ŷ = 24.5 + 0.85 · 120 = 24.5 + 102.0 = <strong>126.5000 ms</strong>.<br>
  Residual at x = 40 KB: e = y − ŷ = 61.2 − 58.5 = <strong>+2.7000 ms</strong>.<br>
  At x = 5000 KB: this is far outside the training range [10, 150] KB (<em>extrapolation</em>). A 5 MB JSON response can trigger memory pressure, TCP congestion, or reverse-proxy timeouts, so the straight-line approximation can break completely.</li>
</ol>
<pre><code class="language-python"># Example 2: Mechanistic model (Ohm's law) vs Empirical model (linear regression)

# Part A: Mechanistic model I = E / R
E = 12.0       # Volts (V)
R = 250.0      # Ohms (Ohm)
I_amp = E / R
I_mA = I_amp * 1000
I_obs_mA = 46.8
eps_mA = I_obs_mA - I_mA

print("Part A — Mechanistic model (Ohm's law):")
print(f"Theoretical current I = {E}/{R} = {I_amp:.4f} A = {I_mA:.4f} mA")
print(f"Observed current I_obs = {I_obs_mA:.4f} mA")
print(f"Random error epsilon = I_obs - I = {eps_mA:+.4f} mA")
print("---")

# Part B: Empirical model y_hat = 24.5 + 0.85 * x (hypothetical API latency)
b0, b1 = 24.5, 0.85
for x_kb in [40, 120]:
    y_hat = b0 + b1 * x_kb
    print(f"Predicted latency at x = {x_kb:3d} KB: y_hat = {b0} + {b1}*{x_kb} = {y_hat:.4f} ms")

y_obs_40 = 61.2
y_hat_40 = b0 + b1 * 40
residual = y_obs_40 - y_hat_40
print(f"Observed latency at x = 40 KB: y = {y_obs_40:.4f} ms")
print(f"Residual e = y - y_hat = {residual:+.4f} ms")</code></pre>
<div class="out">Part A — Mechanistic model (Ohm's law):
Theoretical current I = 12.0/250.0 = 0.0480 A = 48.0000 mA
Observed current I_obs = 46.8000 mA
Random error epsilon = I_obs - I = -1.2000 mA
---
Predicted latency at x =  40 KB: y_hat = 24.5 + 0.85*40 = 58.5000 ms
Predicted latency at x = 120 KB: y_hat = 24.5 + 0.85*120 = 126.5000 ms
Observed latency at x = 40 KB: y = 61.2000 ms
Residual e = y - y_hat = +2.7000 ms</div>

<h4>Example 3 (Intermediate–Advanced) — Classifying study designs &amp; counting a 2×3 factorial experiment</h4>
<p><strong>Problem:</strong> Classify each scenario and solve the design count: (a) A hospital pulls archived medical charts from 2019–2021 to study factors linked to readmission. (b) A UX researcher sits quietly in a campus cafe watching how students interact with a kiosk without instructing them. (c) A backend engineer tests <code>2</code> cache eviction policies (LRU, LFU) crossed with <code>3</code> batch sizes (16, 32, 64), running <code>5</code> independent replicates for each combination, and also randomly splits 12 test requests into 6 Treatment and 6 Control requests. How many total benchmark runs are required? (d) Is inspecting a finished shipment of 1,000 routers to accept/reject that shipment an enumerative or analytic study?</p>
<p><strong>Step-by-step solution:</strong></p>
<ol>
  <li><strong>(a)</strong> Uses archived past records ("from 2019–2021") → <strong>Retrospective study</strong>.</li>
  <li><strong>(b)</strong> Observes subjects in their natural environment with no active intervention → <strong>Observational study</strong>.</li>
  <li><strong>(c)</strong> Engineer actively sets controllable factors (cache policy, batch size) and randomizes assignments → <strong>Designed experiment</strong> (specifically a 2×3 factorial experiment). Total treatments = 2 × 3 = <strong>6</strong>; with 5 replicates each, total runs = 6 × 5 = <strong>30 runs</strong>.</li>
  <li><strong>(d)</strong> Decision targets a specific, existing, finite batch of 1,000 routers right now → <strong>Enumerative study</strong>. (If instead you used the test results to redesign next year&#39;s manufacturing line, that would be an <em>analytic</em> study.)</li>
</ol>
<pre><code class="language-python">import random

# Example 3: 2 x 3 factorial designed experiment and random assignment
algorithms = ["LRU", "LFU"]
batch_sizes = [16, 32, 64]
replicates = 5

treatments = [(a, b) for a in algorithms for b in batch_sizes]
total_runs = len(treatments) * replicates

print(f"Factors: {len(algorithms)} cache policies x {len(batch_sizes)} batch sizes = {len(treatments)} treatments")
print(f"With {replicates} replicates each -&gt; total runs = {total_runs}")

# Randomly assign 6 of 12 test requests to Treatment and 6 to Control
random.seed(101)
request_ids = [f"REQ-{i:02d}" for i in range(1, 13)]
treatment_group = sorted(random.sample(request_ids, k=6))
control_group = sorted(r for r in request_ids if r not in treatment_group)

print(f"Randomly assigned Treatment (6): {treatment_group}")
print(f"Remaining Control (6):           {control_group}")</code></pre>
<div class="out">Factors: 2 cache policies x 3 batch sizes = 6 treatments
With 5 replicates each -&gt; total runs = 30
Randomly assigned Treatment (6): ['REQ-01', 'REQ-04', 'REQ-06', 'REQ-08', 'REQ-09', 'REQ-10']
Remaining Control (6):           ['REQ-02', 'REQ-03', 'REQ-05', 'REQ-07', 'REQ-11', 'REQ-12']</div>

<h4>Example 4 (FE-level synthesis) — Population vs sample + SRS + probability model</h4>
<p><strong>Problem:</strong> A batch of <code>N = 20</code> RAM modules actually contains <code>K = 4</code> defective modules (unknown to the buyer). A QA engineer takes a simple random sample of <code>n = 5</code> modules <em>without replacement</em>. (a) Identify the population, sample, and true defect proportion parameter <code>p</code>. (b) Suppose the 5 tested modules contain <code>x = 2</code> defective modules: compute the sample statistic <code>p̂</code> and sampling error <code>p̂ − p</code>. (c) Using an equally-likely probability model (Montgomery 1.4 — the seed of the Hypergeometric distribution in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">Lesson 3.7</a>), compute the exact probability of finding <em>exactly 2</em> defective modules in the sample of 5 (round to 4 decimal places).</p>
<p><strong>Identify the pattern:</strong> "batch of 20" = population N; "sample of 5 without replacement" = SRS of size n; "probability of exactly 2 defectives" = counting favorable subsets divided by total subsets.</p>
<p><strong>Step-by-step solution:</strong></p>
<ol>
  <li><strong>Part (a):</strong> Population = all 20 RAM modules in the batch; Sample = the 5 selected modules; true parameter p = K / N = 4 / 20 = <strong>0.2000</strong>.</li>
  <li><strong>Part (b):</strong> Sample statistic p̂ = x / n = 2 / 5 = <strong>0.4000</strong>; sampling error = p̂ − p = 0.4000 − 0.2000 = <strong>+0.2000</strong>.</li>
  <li><strong>Part (c):</strong><br>
  Total equally likely samples of size 5 from 20: C(20, 5) = (20 · 19 · 18 · 17 · 16) / (5 · 4 · 3 · 2 · 1) = <strong>15504</strong>.<br>
  Ways to pick 2 from the 4 defective modules: C(4, 2) = (4 · 3) / 2 = <strong>6</strong>.<br>
  Ways to pick the remaining 3 from the 20 − 4 = 16 good modules: C(16, 3) = (16 · 15 · 14) / 6 = <strong>560</strong>.<br>
  Favorable samples: 6 · 560 = <strong>3360</strong>.<br>
  Probability: P(X = 2) = 3360 / 15504 ≈ <strong>0.2167</strong>.</li>
</ol>
<p><strong>Conclusion:</strong> Even when the true defect rate is only 20%, there is a 21.67% chance that a small sample of 5 looks twice as bad (40% defective). That is why a probability model is indispensable before jumping to conclusions from a small sample.</p>
<pre><code class="language-python">import math

# Example 4 (FE-level): Batch of N = 20 RAM modules with K = 4 defective, SRS n = 5
N = 20
K = 4
n = 5
x = 2

p_pop = K / N
p_hat = x / n
total_samples = math.comb(N, n)
favorable = math.comb(K, x) * math.comb(N - K, n - x)
prob_x_eq_2 = favorable / total_samples

print(f"Population parameter p = {K}/{N} = {p_pop:.4f}")
print(f"Sample statistic p_hat = {x}/{n} = {p_hat:.4f}")
print(f"Sampling error (p_hat - p) = {p_hat - p_pop:+.4f}")
print(f"Total possible samples C({N}, {n}) = {total_samples}")
print(f"Favorable samples C({K}, {x}) * C({N - K}, {n - x}) = {math.comb(K, x)} * {math.comb(N - K, n - x)} = {favorable}")
print(f"P(X = {x}) = {favorable}/{total_samples} = {prob_x_eq_2:.4f}")</code></pre>
<div class="out">Population parameter p = 4/20 = 0.2000
Sample statistic p_hat = 2/5 = 0.4000
Sampling error (p_hat - p) = +0.2000
Total possible samples C(20, 5) = 15504
Favorable samples C(4, 2) * C(16, 3) = 6 * 560 = 3360
P(X = 2) = 3360/15504 = 0.2167</div>

<h3>🐍 Check it with Python</h3>
<p>Reading about "sampling variability" is one thing; <em>watching</em> it shrink on your own screen makes it click forever. Save the script below as <code>srs_variability.py</code> and run it in your terminal:</p>
<pre><code class="language-bash"># macOS / Linux
python3 srs_variability.py

# Windows
py srs_variability.py</code></pre>
<p>The program builds a hypothetical population of <code>N = 200</code> API response times (ms), computes the exact population parameters (<code>μ</code>, <code>σ</code>, <code>p</code>), draws one simple random sample with <code>random.sample</code>, and then repeats SRS <strong>1,000 times</strong> for sample sizes <code>n = 5</code>, <code>n = 20</code>, and <code>n = 50</code> to draw an ASCII bar of how much <code>x̄</code> bounces around <code>μ</code>:</p>
<pre><code class="language-python">import random
import statistics

# Build a hypothetical population of N = 200 API response times (ms)
random.seed(2026)
population = [round(random.gauss(120.0, 22.0), 1) for _ in range(200)]

N = len(population)
mu = statistics.mean(population)
sigma = statistics.pstdev(population)
p_slow = sum(1 for t in population if t &gt; 150.0) / N

print(f"Hypothetical API population (N = {N}):")
print(f"True parameter mu     = {mu:.4f} ms")
print(f"True parameter sigma  = {sigma:.4f} ms")
print(f"True parameter p(&gt;150)= {p_slow:.4f}")
print("---")

# Draw one simple random sample (SRS, without replacement) via random.sample
one_srs = random.sample(population, k=8)
print(f"One SRS (n = 8, without replacement): {one_srs}")
print(f"Sample mean x_bar = {statistics.mean(one_srs):.4f} ms, s = {statistics.stdev(one_srs):.4f} ms")
print("---")

# Compare sampling variability of x_bar across 1000 SRS runs for n = 5, 20, 50
trials = 1000
print("Sampling variability across 1000 simple random samples:")
print("n  | avg(x_bar) | sd(x_bar) | min(x_bar) | max(x_bar) | spread bar (sd)")
print("---+------------+-----------+------------+------------+----------------")
for n in [5, 20, 50]:
    means = [statistics.mean(random.sample(population, k=n)) for _ in range(trials)]
    avg_m = statistics.mean(means)
    sd_m = statistics.stdev(means)
    bar = "#" * round(sd_m * 2)
    print(f"{n:&lt;2d} | {avg_m:10.4f} | {sd_m:9.4f} | {min(means):10.4f} | {max(means):10.4f} | {bar}")</code></pre>
<div class="out">Hypothetical API population (N = 200):
True parameter mu     = 118.2045 ms
True parameter sigma  = 22.9910 ms
True parameter p(&gt;150)= 0.0700
---
One SRS (n = 8, without replacement): [145.7, 161.4, 112.0, 95.2, 137.5, 125.7, 144.3, 150.6]
Sample mean x_bar = 134.0500 ms, s = 21.8431 ms
---
Sampling variability across 1000 simple random samples:
n  | avg(x_bar) | sd(x_bar) | min(x_bar) | max(x_bar) | spread bar (sd)
---+------------+-----------+------------+------------+----------------
5  |   117.2153 |   10.0126 |    83.7800 |   145.7400 | ####################
20 |   117.9951 |    4.8772 |   102.3850 |   131.9900 | ##########
50 |   118.2654 |    2.9252 |   107.6120 |   128.5780 | ######</div>
<p>Look at that shrinking bar of <code>#</code> symbols — it previews almost the entire second half of MAS291! Notice two remarkable facts: (1) across 1,000 samples, <code>avg(x_bar)</code> hovers right on top of the true parameter <code>μ = 118.2045 ms</code> (meaning <code>x̄</code> is an <em>unbiased</em> estimator), and (2) increasing sample size from <code>n = 5</code> to <code>n = 50</code> cuts the spread <code>sd(x_bar)</code> from <code>10.0126 ms</code> down to <code>2.9252 ms</code> (more than 3× tighter, previewing the Central Limit Theorem in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">Lesson 6.4</a>). <strong>What if you change <code>n = 50</code> to <code>n = 200</code>?</strong> Because <code>random.sample</code> samples without replacement, every sample grabs the entire population, so <code>sd(x_bar)</code> collapses to <code>0.0000</code>!</p>

<h3>🎯 What the exam asks</h3>
<p>Based on real MAS291 Progress Test 1 and Final Exam papers, Chapter 1 questions appear right at the beginning of the test as fast-scoring conceptual items (and occasionally light numerical items). The recurring question types are: (1) telling <strong>parameter</strong> vs <strong>statistic</strong> and <strong>population</strong> vs <strong>sample</strong> apart from a short story, (2) distinguishing <strong>descriptive</strong> vs <strong>inferential</strong> statistics, (3) classifying <strong>retrospective</strong>, <strong>observational</strong>, and <strong>designed experiment</strong> from English cue words, and (4) distinguishing <strong>mechanistic</strong> vs <strong>empirical</strong> models or counting simple random samples.</p>
<p>Try these 5 FE-style multiple-choice questions (fresh scenarios and numbers; all numerical parts verified by Python right below):</p>
<ol>
  <li><strong>Q1 (Parameter vs Statistic):</strong> A university surveys 36 randomly chosen students out of 1,200 sophomores and computes their average GPA as 7.45 (on a 10-point scale). The value 7.45 is best described as a ______.<br>
  A. parameter &nbsp;&nbsp; B. <strong>statistic</strong> &nbsp;&nbsp; C. population &nbsp;&nbsp; D. designed experiment<br>
  <em>Answer:</em> <strong>B (statistic)</strong>. It summarizes a <em>sample</em> of 36 students (x̄ = 7.45). <em>Why the tempting distractor fails:</em> A (<em>parameter</em>) describes the entire population of all 1,200 sophomores (μ), which was never measured.</li>
  <li><strong>Q2 (Population mean vs Sample mean &amp; Sampling error):</strong> A tiny cluster consists of <code>N = 5</code> servers whose CPU loads (%) are <code>{40, 50, 55, 65, 90}</code>. An engineer samples <code>n = 3</code> servers <code>{40, 55, 65}</code>. What is the difference <code>x̄ − μ</code> (rounded to 4 decimal places)?<br>
  A. +6.6667 &nbsp;&nbsp; B. <strong>−6.6667</strong> &nbsp;&nbsp; C. 0.0000 &nbsp;&nbsp; D. −5.0000<br>
  <em>Answer:</em> <strong>B (−6.6667)</strong>. μ = (40 + 50 + 55 + 65 + 90) / 5 = 300 / 5 = 60.0000; x̄ = (40 + 55 + 65) / 3 = 160 / 3 ≈ 53.3333; x̄ − μ = 53.3333 − 60.0000 = <strong>−6.6667</strong>. <em>Why the tempting distractor fails:</em> A (<code>+6.6667</code>) reverses the subtraction order (μ − x̄); D (<code>−5.0000</code>) mistakenly uses the sample median (55) instead of the sample mean (53.3333) when subtracting μ = 60.</li>
  <li><strong>Q3 (Simple Random Sample count &amp; probability):</strong> A batch has <code>N = 12</code> circuit boards. If a simple random sample of <code>n = 3</code> boards is chosen without replacement, what is the probability that a specific set of 3 boards is selected (rounded to 4 decimal places)?<br>
  A. 0.2500 &nbsp;&nbsp; B. 0.0008 &nbsp;&nbsp; C. <strong>0.0045</strong> &nbsp;&nbsp; D. 0.0833<br>
  <em>Answer:</em> <strong>C (0.0045)</strong>. C(12, 3) = (12 · 11 · 10) / 6 = 220, so P = 1 / 220 ≈ <strong>0.0045</strong>. <em>Why the tempting distractor fails:</em> A (<code>0.2500 = 3/12</code>) is the probability that <em>one specific board</em> is included, not one specific set of 3; B (<code>0.0008 = 1/1320</code>) uses permutations P(12, 3) = 1320 instead of combinations.</li>
  <li><strong>Q4 (Mechanistic model &amp; random error):</strong> Using Ohm&#39;s law <code>I = E / R</code> with <code>E = 9.0 V</code> and <code>R = 180 Ω</code>, an engineer predicts the current and then measures <code>51.4 mA</code> on a real board. What type of model is Ohm&#39;s law, and what is the observed error <code>I<sub>obs</sub> − I</code>?<br>
  A. Empirical model; +1.4000 mA &nbsp;&nbsp; B. <strong>Mechanistic model; +1.4000 mA</strong> &nbsp;&nbsp; C. Mechanistic model; −1.4000 mA &nbsp;&nbsp; D. Empirical model; −1.4000 mA<br>
  <em>Answer:</em> <strong>B (Mechanistic model; +1.4000 mA)</strong>. Ohm&#39;s law comes from physics (mechanistic), and I = 9 / 180 = 0.0500 A = 50.0000 mA → I<sub>obs</sub> − I = 51.4 − 50.0 = <strong>+1.4000 mA</strong>. <em>Why the tempting distractor fails:</em> C reverses the sign; A mislabels a physical law as empirical.</li>
  <li><strong>Q5 (Data collection method &amp; factorial runs):</strong> To test how temperature (3 levels) and pressure (4 levels) affect solder strength, an engineer deliberately sets each combination, runs 2 replicates per combination, and records pull strength. What type of study is this, and how many total runs are made?<br>
  A. Observational study; 24 runs &nbsp;&nbsp; B. Retrospective study; 12 runs &nbsp;&nbsp; C. <strong>Designed experiment; 24 runs</strong> &nbsp;&nbsp; D. Designed experiment; 12 runs<br>
  <em>Answer:</em> <strong>C (Designed experiment; 24 runs)</strong>. Because factors are deliberately manipulated, it is a designed experiment; 3 × 4 × 2 = <strong>24 runs</strong>. <em>Why the tempting distractor fails:</em> D forgets to multiply by the 2 replicates; A confuses active control with passive observation.</li>
</ol>
<pre><code class="language-python">import math
import statistics

# Verify all numerical exam questions in "What the exam asks"

print("Q1: Sample mean 7.45 from n=36 out of N=1200 -&gt; Statistic (B)")

pop_cpu = [40, 50, 55, 65, 90]
samp_cpu = [40, 55, 65]
mu_cpu = statistics.mean(pop_cpu)
xbar_cpu = statistics.mean(samp_cpu)
diff_cpu = xbar_cpu - mu_cpu
print(f"Q2: mu = {mu_cpu:.4f}, x_bar = {xbar_cpu:.4f}, x_bar - mu = {diff_cpu:+.4f}, |diff| = {abs(diff_cpu):.4f}")

c_12_3 = math.comb(12, 3)
p_12_3 = 1 / c_12_3
perm_12_3 = math.perm(12, 3)
print(f"Q3: C(12, 3) = {c_12_3}, 1/C(12,3) = {p_12_3:.4f} | distractor P(12,3) = {perm_12_3}, 3/12 = {3/12:.4f}")

I_theory = 9.0 / 180.0
I_theory_mA = I_theory * 1000
err_mA = 51.4 - I_theory_mA
print(f"Q4: I = {I_theory:.4f} A = {I_theory_mA:.4f} mA, error = {err_mA:+.4f} mA")

runs = 3 * 4 * 2
print(f"Q5: 3 x 4 x 2 = {runs} experimental runs (Designed experiment)")</code></pre>
<div class="out">Q1: Sample mean 7.45 from n=36 out of N=1200 -&gt; Statistic (B)
Q2: mu = 60.0000, x_bar = 53.3333, x_bar - mu = -6.6667, |diff| = 6.6667
Q3: C(12, 3) = 220, 1/C(12,3) = 0.0045 | distractor P(12,3) = 1320, 3/12 = 0.2500
Q4: I = 0.0500 A = 50.0000 mA, error = +1.4000 mA
Q5: 3 x 4 x 2 = 24 experimental runs (Designed experiment)</div>
<div class="callout ok"><strong>Quick exam checks (10-second sanity rules):</strong> (1) Any probability or proportion <code>p, p̂</code> must lie in <code>[0, 1]</code>. (2) A mean <code>μ</code> or <code>x̄</code> must lie strictly between the smallest and largest data values. (3) Match English cue words fast: <em>past/historical</em> → retrospective · <em>natural environment / watching</em> → observational · <em>treatments / deliberately changed</em> → designed experiment · <em>summarize existing data only</em> → descriptive statistics · <em>conclude about population from sample</em> → inferential statistics. Practice timed papers in the <a href="/exam?course=MAS291">MAS291 Exam Room</a>.</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up "descriptive statistics" with "a statistic".</strong> Look carefully at what the question asks: "The <em>collection and summarization</em> of employee characteristics is an example of ___" → <strong>descriptive statistics</strong> (the <em>activity/branch</em>). By contrast, "The average salary <em>of 50 sampled employees</em> is ___" → <strong>a statistic</strong> (the <em>number</em>). Read the subject of the sentence before clicking!</p></div>

<h3>How teams do this at work</h3>
<p>In real software engineering — whether you are doing OJT at FPT Software or maintaining a backend like <code>cuongthai.com</code> (hypothetical numbers below) — you constantly combine all three data-collection modes:</p>
<ul>
  <li><strong>Retrospective study (post-mortem log forensics):</strong> After a Friday night slowdown, you query PostgreSQL slow-query logs and nginx access logs with SQL or Python. Great for generating hypotheses ("maybe the new join caused CPU spikes"), <em>never</em> enough by itself to guarantee causation because traffic mix also changed on Friday night.</li>
  <li><strong>Observational study (live production telemetry):</strong> You attach dashboards (Grafana/Prometheus) to watch real traffic in its natural environment without modifying the app — letting you spot daily cycles and measure baseline variability (median vs p95 latency).</li>
  <li><strong>Designed experiment (load tests &amp; A/B tests):</strong> To prove that adding a Redis cache cuts latency or that a cleaner checkout flow boosts signups, you run a controlled benchmark (<a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>) or a randomized A/B test splitting users 50/50 (<a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">Statistics &amp; Data Science Lesson 8.1</a> &amp; <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">Lesson 8.2</a>), then analyze the result with Python, SQL, or Excel.</li>
</ul>
<div class="note-ct"><strong>Computer Project connection:</strong> Remember from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">Lesson 0.3</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Lesson A.2</a> that your MAS291 Computer Project uses <em>secondary data</em> — which is typically retrospective or observational. In your defence (Sessions 57–59), never over-claim "X causes Y" if your dataset was observational; state clearly that you found a statistically significant <em>association</em>!</div>

<h3>What interviewers will ask</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">"Why is an A/B test better than just comparing this month&#39;s conversion rate to last month&#39;s?"</span><span class="v"><strong>Short answer:</strong> Comparing this month vs last month is a retrospective/observational comparison — holidays, marketing campaigns, or traffic shifts act as confounding variables. A randomized A/B test is a <em>designed experiment</em> that runs both versions simultaneously on randomly split users, balancing confounders so we can make a causal claim.</span></div>
  <div class="kv"><span class="k">"Explain the difference between a parameter and a statistic in one sentence."</span><span class="v"><strong>Short answer:</strong> A parameter (μ, σ, p) is a fixed, usually unknown numerical summary of the entire population, whereas a statistic (x̄, s, p̂) is a number computed from a sample that varies from sample to sample and is used to estimate the parameter.</span></div>
  <div class="kv"><span class="k">"You ran a benchmark once and the new API was 10 ms faster. Ready to ship?"</span><span class="v"><strong>Short answer:</strong> No — single runs suffer from high variability (network jitter, GC pauses, cache warmth). I would run multiple randomized replicates under controlled load, inspect both central tendency and spread (mean, median, p95, standard deviation), and check whether the improvement clearly exceeds measurement noise.</span></div>
</div>

<h3>★ Going further (beyond the syllabus)</h3>
<p><em>Note: This short section is outside the MAS291 syllabus and is not tested on Progress Tests or the Final Exam — read it to sharpen your real-world intuition.</em></p>
<p>Why do statisticians insist so fiercely on <strong>randomization</strong> in designed experiments? Because of <strong>confounding variables</strong> and a famous phenomenon called <strong>Simpson&#39;s Paradox</strong>: an observational trend that looks positive inside <em>every single subgroup</em> can actually <em>reverse direction</em> when subgroups are pooled together without controlling for group sizes! Randomly assigning units to treatments (as we did with <code>random.sample</code> in Example 3) breaks the link between hidden confounders and treatment assignment. When you finish MAS291, explore both Simpson&#39;s Paradox and causal diagrams (DAGs) in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-4-hai-bien">Statistics &amp; Data Science Lesson 2.4</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-2-dag">Lesson 9.2</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Work by hand on paper first:</strong> A hypothetical batch (population) of <code>N = 10</code> smartphone batteries has measured capacities (mAh): <code>[4920, 5010, 4980, 5040, 4890, 5000, 4960, 5030, 4950, 5020]</code>. Compute by hand: (a) population mean <code>μ</code> and population proportion <code>p</code> of batteries with capacity ≥ 5000 mAh; (b) for the sample <code>[4920, 5010, 4890, 5020]</code> of size <code>n = 4</code>, compute sample mean <code>x̄</code>, sample standard deviation <code>s</code> (dividing by n − 1 = 3), and sampling error <code>x̄ − μ</code>; (c) total distinct simple random samples <code>C(10, 4)</code> and the probability of selecting one specific sample.</li>
  <li><strong>Empirical model check by hand:</strong> Given an empirical model <code>ŷ = 18.0 + 1.2 · x</code> (ms), predict latency at <code>x = 25</code> and compute the residual if the actual measurement is <code>50.4 ms</code>.</li>
  <li><strong>Classify 3 mini-cases:</strong> (i) Analyzing 2024 support tickets to see which bug category occurred most; (ii) Watching users fill a form in a coffee shop without interfering; (iii) Randomly assigning 200 visitors to Layout A or Layout B to compare click rates.</li>
  <li><strong>Verify with Python:</strong> Save the script below as <code>ch1_practice.py</code>, run <code>python3 ch1_practice.py</code> (Mac/Linux) or <code>py ch1_practice.py</code> (Windows), and compare every number against your hand calculations.</li>
</ol>
<pre><code class="language-python">import math
import random
import statistics

# Practice: finite batch of N = 10 smartphone batteries (mAh, hypothetical)
batteries = [4920, 5010, 4980, 5040, 4890, 5000, 4960, 5030, 4950, 5020]
N = len(batteries)
mu = statistics.mean(batteries)
p_ge_5000 = sum(1 for b in batteries if b &gt;= 5000) / N

# Fixed sample of size n = 4 for hand verification
hand_sample = [4920, 5010, 4890, 5020]
x_bar = statistics.mean(hand_sample)
s = statistics.stdev(hand_sample)
total_srs = math.comb(N, 4)

# Empirical model: y_hat = 18.0 + 1.2 * x at x = 25, observed = 50.4 ms
y_hat = 18.0 + 1.2 * 25
res = 50.4 - y_hat

# Draw an SRS with fixed seed for reproducible comparison
random.seed(7)
rand_sample = random.sample(batteries, k=4)
rand_mean = statistics.mean(rand_sample)

print(f"Population mu = {mu:.4f} mAh, p(&gt;=5000) = {p_ge_5000:.4f}")
print(f"Hand sample x_bar = {x_bar:.4f} mAh, s = {s:.4f} mAh, error = {x_bar - mu:+.4f} mAh")
print(f"Number of SRS C(10, 4) = {total_srs}, P(one SRS) = {1/total_srs:.4f}")
print(f"Empirical model at x=25: y_hat = {y_hat:.4f} ms, residual = {res:+.4f} ms")
print(f"Python random.sample(seed=7, k=4) = {rand_sample}, mean = {rand_mean:.4f} mAh")</code></pre>
<div class="out">Population mu = 4980.0000 mAh, p(&gt;=5000) = 0.5000
Hand sample x_bar = 4960.0000 mAh, s = 64.8074 mAh, error = -20.0000 mAh
Number of SRS C(10, 4) = 210, P(one SRS) = 0.0048
Empirical model at x=25: y_hat = 48.0000 ms, residual = +2.4000 ms
Python random.sample(seed=7, k=4) = [5000, 4980, 4960, 5020], mean = 4990.0000 mAh</div>
<p><strong>Done when:</strong> your hand answers match every Python value (<code>μ = 4980.0000</code>, <code>p = 0.5000</code>, <code>x̄ = 4960.0000</code>, <code>s = 64.8074</code>, <code>error = -20.0000</code>, <code>C(10, 4) = 210</code>, <code>P = 0.0048</code>, <code>ŷ = 48.0000</code>, <code>residual = +2.4000</code>), and you correctly classify the 3 mini-cases as (i) Retrospective, (ii) Observational, (iii) Designed experiment.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Variability</span><span class="v">The natural tendency of repeated observations of the same process to differ from one another.</span></div>
  <div class="kv"><span class="k">Population &amp; Parameter</span><span class="v">The entire set of items of interest (size N) and its fixed numerical summary (μ, σ, p).</span></div>
  <div class="kv"><span class="k">Sample &amp; Statistic</span><span class="v">An observed subset drawn from the population (size n) and a numerical summary computed from it (x̄, s, p̂).</span></div>
  <div class="kv"><span class="k">Retrospective / Observational / Designed experiment</span><span class="v">The three data-collection modes: past records, passive live observation, and active controlled manipulation of factors.</span></div>
  <div class="kv"><span class="k">Enumerative vs Analytic study</span><span class="v">Deciding about an existing finite batch right now (enumerative) vs improving a process for future output (analytic).</span></div>
  <div class="kv"><span class="k">Mechanistic model</span><span class="v">A mathematical model derived from known physical or scientific laws (e.g., Ohm&#39;s law I = E / R).</span></div>
  <div class="kv"><span class="k">Empirical model</span><span class="v">A mathematical model built from observed data when first-principles equations are unknown or too complex (e.g., y = β<sub>0</sub> + β<sub>1</sub>x + ε).</span></div>
  <div class="kv"><span class="k">Simple Random Sample (SRS)</span><span class="v">A sample of size n chosen without replacement such that every subset of size n has equal selection probability 1 / C(N, n).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Statistics sits inside the engineering method wherever real data meet unavoidable <strong>variability</strong> — separating underlying signal from random noise ε.</li>
  <li>Lock in the exam pair: <strong>Population → Parameter</strong> (μ, σ, p) vs <strong>Sample → Statistic</strong> (x̄, s, p̂); probability reasons <em>deductively</em> (population → sample), while inferential statistics reasons <em>inductively</em> (sample → population).</li>
  <li>Classify data collection cleanly: past records = <strong>retrospective</strong>, live watching without intervention = <strong>observational</strong>, deliberately applying treatments = <strong>designed experiment</strong> (the gold standard for cause and effect).</li>
  <li>Distinguish <strong>enumerative</strong> studies (action on an existing finite batch) from <strong>analytic</strong> studies (improving a process for the future).</li>
  <li><strong>Mechanistic models</strong> (Ohm&#39;s law I = E / R) come from physics; <strong>empirical models</strong> (y = β<sub>0</sub> + β<sub>1</sub>x + ε) are fitted to data and must not be blindly extrapolated; <strong>probability models</strong> quantify the random error ε.</li>
  <li>In Python, <code>random.sample(pop, k=n)</code> draws a true simple random sample without replacement, and repeating it shows directly why larger samples shrink sampling variability.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Official engineering statistics reference covering variability, experimental design (Process Improvement), and empirical modeling.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Docs — random module</span><span class="lc-sub">Official documentation for random.sample (without replacement), random.choices (with replacement), and random.seed.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics 2e (Chapter 1)</span><span class="lc-sub">Free textbook chapter with extra drills on population vs sample, sampling methods, and experimental design.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAS291 Exam Room — Timed PT &amp; FE practice</span><span class="lc-sub">Practice real FPTU Progress Test and Final Exam questions covering Chapter 1 and beyond.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.3 — Sample spaces, events, and counting outcomes</span><span class="lc-sub">Step into Montgomery Chapter 2 (FLM Session 3): building probability models from sample spaces and counting rules.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-1-3-sinh-du-lieu">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Statistics &amp; Data Science — Lesson 1.3 (Data generation &amp; sampling bias)</span><span class="lc-sub">Deep dive into sampling bias, survivorship bias, and how real-world datasets are generated.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 1 · Bài 1.2 · Montgomery 1.1–1.4 (FLM buổi 1–2)</span>
<h2>Đo hai lần ra hai con số khác nhau — và đó là lý do kỹ sư cần tư duy thống kê</h2>
<p class="lead">Nếu mọi phép đo đều ra kết quả giống hệt nhau và mọi hệ thống đều ngoan ngoãn chạy theo một phương trình vật lý sạch bóng, môn thống kê đã không tồn tại. Bài học này phủ trọn <strong>Chương 1 giáo trình Montgomery &amp; Runger (mục 1.1–1.4 — FLM buổi 1–2, CLO1)</strong>: phương pháp kỹ thuật và chỗ thống kê đứng, biến thiên là gì, cách phân biệt chắc tay <em>tổng thể vs mẫu</em> và <em>tham số vs thống kê</em> khi làm đề thi tiếng Anh, 3 cách thu thập dữ liệu (hồi cứu, quan sát, thí nghiệm thiết kế), nghiên cứu liệt kê vs phân tích, mô hình cơ học vs thực nghiệm, mô hình xác suất, và lấy mẫu ngẫu nhiên đơn giản bằng Python <code>random.sample</code>. Nếu cần ôn nhanh ký hiệu tổng Σ trong 3 phút, bạn xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-tong-the-mau">Bài 1.1</a>; ở bài 1.2 này ta đi sâu vào trực giác, ví dụ tính tay từng bước, kiểm chứng bằng Python chạy thật và các bẫy hay gặp trong đề PT/FE.</p>

<h3>1. Phương pháp kỹ thuật và chỗ thống kê đứng (Montgomery 1.1 — FLM buổi 1)</h3>
<p>Khi một backend Node.js bỗng bị chậm lúc giờ cao điểm hoặc một dây chuyền bo mạch bỗng tăng tỉ lệ lỗi, người kỹ sư không sửa mò theo cảm tính. Giáo trình Montgomery &amp; Runger mô tả một quy trình giải quyết vấn đề bài bản gọi là <strong>phương pháp kỹ thuật</strong> (<em>engineering method</em> — chính là phương pháp khoa học áp vào kỹ thuật). Điểm quan trọng nhất: đây là một <em>vòng lặp</em> chứ không phải đường thẳng một chiều — dữ liệu thật luôn buộc ta kiểm tra và chỉnh lại mô hình trước khi chốt giải pháp.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mô tả rõ vấn đề</span><span class="lz-d">Phát biểu bài toán cụ thể, đo được (vd: độ trễ API <code>/api/lessons</code> tăng vọt giờ cao điểm).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xác định yếu tố chính</span><span class="lz-d">Liệt kê các đầu vào có khả năng ảnh hưởng: kích thước dữ liệu, chỉ mục SQL, cơ chế cache, tải CPU.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đề xuất mô hình</span><span class="lz-d">Xây mô hình cơ học hoặc thực nghiệm ban đầu nối các yếu tố đầu vào với kết quả đầu ra.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thu dữ liệu &amp; kiểm chứng</span><span class="lz-d"><strong>Trọng tâm thống kê #1:</strong> thu thập dữ liệu / chạy thí nghiệm để kiểm định và tinh chỉnh mô hình.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tìm giải pháp trên mô hình</span><span class="lz-d">Dùng mô hình đã kiểm chứng để chọn cấu hình hoặc phương án tối ưu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Xác nhận &amp; khuyến nghị</span><span class="lz-d"><strong>Trọng tâm thống kê #2:</strong> chạy thí nghiệm khẳng định giữa biến thiên thật trước khi chốt phát hành.</span></div>
</div>
<p>Vậy thống kê đứng ở đâu trong vòng lặp này? Ở mọi nơi dữ liệu chạm mặt với sự bất định — đặc biệt là <strong>Bước 4</strong> (thu thập dữ liệu đủ thông tin để dựng và kiểm mô hình) và <strong>Bước 6</strong> (xác nhận cải thiện là thật chứ không phải ăn may do nhiễu). Nói ngắn gọn: <strong>thống kê</strong> (<em>statistics</em>) là ngành khoa học về <em>thu thập, tóm tắt, phân tích dữ liệu và rút ra kết luận khi có mặt biến thiên</em>.</p>

<h3>2. Biến thiên là gì — và vì sao đo hai lần lại ra hai con số khác nhau?</h3>
<p><strong>Biến thiên</strong> (<em>variability</em>) là hiện tượng các lần quan sát liên tiếp của cùng một hệ thống hay cùng một quy trình gần như không bao giờ cho ra con số giống hệt nhau. Lấy hai chốt nhôm cắt ra từ cùng một máy CNC: chiếc thứ nhất đo được <code>10.012 mm</code>, chiếc kế tiếp ra <code>9.994 mm</code>. Gửi hai request HTTP <code>GET</code> giống hệt nhau cách nhau 1 giây tới cùng một endpoint trên <code>cuongthai.com</code> (số giả định): lần đầu phản hồi <code>42.3 ms</code>, lần sau lại ra <code>48.7 ms</code>.</p>
<p>Vì sao đo cùng một thứ mà vẫn ra hai số khác nhau? Bởi mọi hệ thống ngoài đời thật đều chịu hàng chục tác động nhỏ thay đổi từng mili-giây: sai khác vi mô của vật liệu, nhiệt độ phòng, độ ổn định nguồn điện, hàng đợi gói tin mạng, lịch cấp CPU của hệ điều hành, cache hit/miss, lúc bộ dọn rác (garbage collection) của Node.js chợt chạy, và độ phân giải của dụng cụ đo.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Giá trị đo được (y)</span><span class="lz-v">Con số thực tế hiện trên cảm biến, đồng hồ bấm giờ hay công cụ benchmark.</span></div>
  <div class="lz-layer"><span class="lz-k">= Tín hiệu (Signal)</span><span class="lz-v">Mức thật hoặc quy luật nền do các yếu tố chính tạo ra (như trung bình μ, định luật Ohm E/R, hay đường xu hướng β<sub>0</sub> + β<sub>1</sub>x).</span></div>
  <div class="lz-layer"><span class="lz-k">+ Nhiễu (Biến thiên ε)</span><span class="lz-v">Phần dao động ngẫu nhiên không tránh khỏi từ hàng chục tác động nhỏ chưa đo được — chữ ε đọc là <em>ép-xi-lon</em>.</span></div>
</div>
<p><strong>Nếu bỏ qua biến thiên thì sao?</strong> Tưởng tượng nhóm đồ án SWP391 của bạn vừa sửa lại một câu truy vấn SQL và chỉ đo thử <em>đúng một lần</em>: câu cũ hết <code>54 ms</code>, câu mới hết <code>49 ms</code>. Cả nhóm vội ăn mừng "nhanh hơn gần 10%" rồi merge code. Nhưng nếu bản thân thời gian phản hồi mỗi lần chạy tự dao động ±15 ms, câu mới có khi còn <em>chậm hơn</em> trung bình câu cũ! Tư duy thống kê cứu bạn khỏi nhầm <em>nhiễu</em> thành <em>tín hiệu</em> bằng hai câu hỏi phản xạ: <em>"Mình đã đo bao nhiêu lần?"</em> và <em>"Các lần đo dao động rộng cỡ nào?"</em></p>

<h3>3. Tổng thể vs mẫu, tham số vs thống kê — và suy luận diễn dịch vs quy nạp</h3>
<p>Gần như đề thi cuối kỳ (FE) nào của FPTU cũng mở màn bằng 1–2 câu hỏi kiểm tra xem bạn có nắm chắc bốn khái niệm nền tảng ở Montgomery mục 1.1–1.2 hay không:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Tổng thể — Population (cỡ N)</span><span class="v"><em>Toàn bộ</em> tập hợp đối tượng hoặc phép đo ta quan tâm (vd: mọi lò vi sóng do một hãng sản xuất ra, hoặc toàn bộ request đổ về máy chủ trong tháng).</span></div>
  <div class="kv"><span class="k">Mẫu — Sample (cỡ n)</span><span class="v">Một <em>tập con</em> được chọn ra và đo đạc thực tế từ tổng thể (vd: đúng 42 chiếc lò vi sóng được đem vào phòng thí nghiệm đo).</span></div>
  <div class="kv"><span class="k">Tham số — Parameter (chữ Hy Lạp / p)</span><span class="v">Con số đặc trưng mô tả <strong>tổng thể</strong>: trung bình tổng thể <strong>μ</strong> (đọc là <em>muy</em>), độ lệch chuẩn tổng thể <strong>σ</strong> (đọc là <em>xích-ma thường</em>), phương sai tổng thể <strong>σ²</strong>, tỷ lệ tổng thể <strong>p</strong>. Thường cố định nhưng <em>chưa biết</em>.</span></div>
  <div class="kv"><span class="k">Thống kê — Statistic (chữ Latinh / mũ)</span><span class="v">Con số tính trực tiếp từ <strong>mẫu</strong>: trung bình mẫu <strong>x̄</strong> (đọc là <em>ích-gạch-ngang</em>), độ lệch chuẩn mẫu <strong>s</strong>, phương sai mẫu <strong>s²</strong>, tỷ lệ mẫu <strong>p̂</strong> (đọc là <em>pê-mũ</em>). Thay đổi mỗi khi rút mẫu khác!</span></div>
</div>
<p>Mẹo nhớ 1 giây không bao giờ nhầm trong phòng thi: chữ cái đầu tiếng Anh khớp đôi <strong>P</strong>opulation → <strong>P</strong>arameter; <strong>S</strong>ample → <strong>S</strong>tatistic. Giáo trình Montgomery &amp; Runger cũng tách rạch ròi chữ Hy Lạp cho tham số và chữ Latinh cho thống kê:</p>
<div class="formula"><span class="lbl">Tham số tổng thể hữu hạn vs Thống kê mẫu (Montgomery 1.1 &amp; 6.1)</span>Trung bình tổng thể: μ = (Σ x<sub>i</sub>) / N   (i = 1 → N) &nbsp;&nbsp;|&nbsp;&nbsp; Trung bình mẫu: x̄ = (Σ x<sub>i</sub>) / n   (i = 1 → n)<br>Tỷ lệ tổng thể: p = K / N &nbsp;&nbsp;|&nbsp;&nbsp; Tỷ lệ mẫu: p̂ = x / n</div>
<ul>
  <li><strong>Σ</strong> (đọc là <em>xích-ma hoa</em>): nghĩa là "cộng hết lại". Do đó Σ x<sub>i</sub> với i chạy từ 1 đến n chính là x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>.</li>
  <li><strong>N</strong> vs <strong>n</strong>: số phần tử của toàn bộ tổng thể (N) so với số phần tử trong mẫu (n).</li>
  <li><strong>K</strong> vs <strong>x</strong>: số phần tử có tính chất đang xét trong tổng thể (K) so với trong mẫu (x).</li>
  <li><strong>Điều kiện áp dụng:</strong> công thức trung bình và tỷ lệ tổng thể trên dùng trực tiếp cho <em>tổng thể hữu hạn</em> (N phần tử đếm được) và mẫu cỡ n ≥ 1. Với tổng thể khái niệm/vô hạn (mọi sản phẩm tương lai của một dây chuyền), μ và p được định nghĩa thông qua phân phối xác suất (Chương 3–4). Lưu ý thêm: độ lệch chuẩn tổng thể <strong>σ</strong> chia tổng bình phương độ lệch cho N, còn độ lệch chuẩn mẫu <strong>s</strong> chia cho <strong>n − 1</strong> (bạn sẽ hiểu và chứng minh bằng mô phỏng ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">Bài 5.3</a>).</li>
</ul>
<p><strong>Thống kê mô tả vs thống kê suy diễn — và suy luận diễn dịch vs quy nạp:</strong></p>
<ul>
  <li><strong>Thống kê mô tả (Descriptive statistics):</strong> chỉ thu thập, sắp xếp và tóm tắt chính tập dữ liệu đang có trong tay (bảng tần số, histogram, trung bình, trung vị — Web Chương 5 / Montgomery Chương 6). Nó <em>không</em> kết luận vượt ra ngoài bộ dữ liệu đó.</li>
  <li><strong>Thống kê suy diễn (Inferential statistics):</strong> dùng dữ liệu từ <em>mẫu</em> để ước lượng hoặc kiểm định về <em>tổng thể</em> chưa biết — đây là <strong>suy luận quy nạp</strong> (<em>inductive reasoning</em>: đi từ cái riêng là mẫu → suy ra cái chung là tổng thể).</li>
  <li><strong>Xác suất (Probability):</strong> đi theo chiều ngược lại — <strong>suy luận diễn dịch</strong> (<em>deductive reasoning</em>: giả sử đã biết cấu trúc tổng thể/quy luật → tính khả năng xuất hiện từng kết quả của mẫu).</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tổng thể</span><span class="lz-t">Tham số μ, σ, p</span><span class="lz-d">Toàn bộ nhóm hay quy luật sinh dữ liệu (ngoài đời thường chưa biết).</span></div>
  <div class="lz-step"><span class="lz-k">Diễn dịch →</span><span class="lz-t">Xác suất (Ch 2–4)</span><span class="lz-d">Biết quy luật/tham số tổng thể → tính xác suất xảy ra kết cục mẫu.</span></div>
  <div class="lz-step"><span class="lz-k">Mẫu</span><span class="lz-t">Thống kê x̄, s, p̂</span><span class="lz-d">Phần dữ liệu ta đo thật; thay đổi mỗi khi lấy mẫu khác.</span></div>
  <div class="lz-step"><span class="lz-k">← Quy nạp</span><span class="lz-t">Thống kê suy diễn (Ch 6–10)</span><span class="lz-d">Từ thống kê mẫu suy ngược để ước lượng hoặc kiểm định tham số tổng thể.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khoanh sai ranh giới tổng thể (quá hẹp hoặc quá rộng) trong đề thi.</strong> Đề thật hay hỏi kiểu: "Một nhà sản xuất đo mức bức xạ của 42 chiếc lò vi sóng. Tổng thể là gì?" Rất nhiều bạn chọn nhầm "42 chiếc lò vi sóng đã đo" (đó là <em>mẫu</em>!) hoặc chọn "lò vi sóng của TẤT CẢ các hãng" (quá rộng — vì mẫu chỉ rút ra từ <em>riêng hãng đó</em>). Đáp án đúng phải khớp ranh giới lấy mẫu: <em>toàn bộ lò vi sóng do nhà sản xuất đó làm ra</em>.</p></div>

<h3>4. Ba cách thu thập dữ liệu kỹ thuật (Montgomery 1.2 — FLM buổi 1–2)</h3>
<p>Không phải dữ liệu nào cũng có giá trị suy luận như nhau. <em>Cách</em> bạn thu thập dữ liệu quyết định bạn được phép rút ra kết luận mạnh tới đâu — nhất là có được kết luận quan hệ <strong>nhân quả</strong> (<em>cause-and-effect</em>) hay không. Montgomery mục 1.2 phân chia ba phương pháp thu thập dữ liệu chính — phần này xuất hiện cực đều trong đề PT1 và FE:</p>
<table>
  <thead>
    <tr><th>Phương pháp</th><th>Cách thực hiện</th><th>Ưu điểm</th><th>Nhược điểm</th><th>Ví dụ cụ thể</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Nghiên cứu hồi cứu</strong> (<em>Retrospective study</em>)</td><td>Lấy lại <em>dữ liệu lịch sử</em> (historical data) đã lưu từ trước cho mục đích khác.</td><td>Nhanh, rẻ, không tốn công thu mới hay làm gián đoạn hệ thống.</td><td>Dữ liệu hay thiếu/lỗi, nhiều yếu tố quan trọng lúc đó không được ghi lại; khó khẳng định nhân quả.</td><td>Đào lại log lỗi nginx của quý trước, hoặc phân tích số liệu thương vong dịch cúm năm 1918 đã lưu trong hồ sơ.</td></tr>
    <tr><td><strong>2. Nghiên cứu quan sát</strong> (<em>Observational study</em>)</td><td>Quan sát và ghi nhận đối tượng/quy trình trong <em>môi trường tự nhiên</em> ngay lúc này, <strong>không can thiệp</strong> vào yếu tố đầu vào.</td><td>Dữ liệu hiện tại sạch và đầy đủ hơn hồi cứu; không ảnh hưởng trải nghiệm người dùng thật.</td><td>Không chủ động thay đổi đầu vào → dễ bị <em>biến gây nhiễu</em> (confounding) che lấp, không đủ để chốt nhân quả.</td><td>Ngồi quan sát cách sinh viên dùng máy tra cứu thư viện mà họ không hay biết, hoặc ghi nhận độ trễ API giờ cao điểm vs giờ thấp điểm mà không chỉnh server.</td></tr>
    <tr><td><strong>3. Thí nghiệm thiết kế</strong> (<em>Designed experiment</em>)</td><td>Kỹ sư <strong>chủ động can thiệp</strong> (thay đổi có chủ đích các yếu tố đầu vào / áp <em>nghiệm thức — treatments</em>), thường kèm chia nhóm ngẫu nhiên, rồi đo kết quả đầu ra.</td><td>"Tiêu chuẩn vàng" để chứng minh quan hệ <strong>nhân quả</strong>; tách bạch tác động từng yếu tố (vd thí nghiệm giai thừa).</td><td>Tốn thời gian, chi phí kỹ thuật; đôi khi bất khả thi về đạo đức hoặc vận hành.</td><td>Chạy benchmark 2×3 chủ động đổi chính sách cache (LRU/LFU) và kích thước batch (16/32/64), hoặc chạy A/B test chia ngẫu nhiên người dùng vào bản thanh toán v1 và v2.</td></tr>
  </tbody>
</table>
<p>Trong phòng thi tiếng Anh, bạn chỉ cần 5 giây để phân loại đúng nhờ sơ đồ đọc từ khoá sau:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đề có nói lấy dữ liệu cũ / lịch sử từ quá khứ không?</div><div class="lz-nsub">Từ khoá: <em>"historical data", "past records", "epidemic of 1918", "archived logs"</em> → <strong>Retrospective study</strong> (Hồi cứu).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu không phải hồi cứu: nhà nghiên cứu có chủ động tác động / áp nghiệm thức không?</div><div class="lz-nsub">Từ khoá: <em>"exposed to treatments", "deliberately changed", "randomly assigned", "controlled settings"</em> → <strong>Designed experiment</strong> (Thí nghiệm thiết kế).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ theo dõi tự nhiên mà KHÔNG can thiệp?</div><div class="lz-nsub">Từ khoá: <em>"natural environment", "unaware they are being watched", "observes without interfering"</em> → <strong>Observational study</strong> (Quan sát).</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — góc kẻ xấu / báo cáo lừa mắt: kết luận nhân quả ẩu từ dữ liệu quan sát hoặc hồi cứu.</strong> Một chiêu rất hay gặp trong báo cáo tô hồng KPI (hoặc bài quảng cáo mập mờ) là lấy dữ liệu quan sát rồi viết câu như thể đã làm thí nghiệm. Ví dụ: log ứng dụng cho thấy nhóm người dùng bật "Chế độ tối (Dark Mode)" ở lại app lâu hơn, thế là báo cáo kết luận "Dark Mode <em>làm tăng</em> thời gian sử dụng". Thật ra những người vốn nghiện app hay mày mò cài đặt mới hay bật Dark Mode — mức độ gắn bó ban đầu là một <em>biến gây nhiễu</em> (confounding variable) ẩn phía sau. Tương tự, chỉ phân tích các tài khoản còn hoạt động mà bỏ qua người đã xoá app gây ra <em>thiên lệch sống sót</em> (survivorship bias). Gặp ai khẳng định "X gây ra Y", hãy hỏi ngay: <em>"Số này từ thí nghiệm chia nhóm ngẫu nhiên hay chỉ từ log quan sát/hồi cứu?"</em> Sau MAS291, bạn có thể học sâu mảng suy luận nhân quả tại <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">Statistics &amp; Data Science Bài 9.1</a>.</p></div>

<h3>5. Nghiên cứu liệt kê (Enumerative) vs phân tích (Analytic) (Montgomery 1.2 — FLM buổi 2)</h3>
<p>Ở cuối mục 1.2, Montgomery giới thiệu cặp khái niệm rất thực tế của chuyên gia chất lượng W. Edwards Deming mà nhiều người mới dễ bỏ sót:</p>
<ul>
  <li><strong>Nghiên cứu liệt kê (Enumerative study):</strong> tập trung vào một <em>tổng thể hữu hạn, cố định đang tồn tại ngay lúc này</em> để ra quyết định cho <strong>chính lô hiện tại đó</strong>. Ví dụ: lấy 50 ổ SSD từ một kiện hàng 2,000 chiếc đang nằm trong kho để quyết định <em>nhận hay trả lại đúng kiện hàng này</em>.</li>
  <li><strong>Nghiên cứu phân tích (Analytic study):</strong> tập trung vào <em>quy trình sinh ra sản phẩm</em> để hành động nhằm <strong>cải thiện kết quả trong tương lai</strong>. Ví dụ: phân tích lỗi hàn trên lô SSD tuần này để chỉnh lại nhiệt độ máy hàn nhằm giảm lỗi cho các lô <em>tháng sau</em>.</li>
</ul>
<p><strong>Nếu nhầm lẫn hai loại này thì sao?</strong> Với nghiên cứu <em>liệt kê</em>, ta có danh sách lô hiện hữu nên các công thức lấy mẫu ngẫu nhiên bảo đảm suy luận toán học chặt chẽ. Nhưng với nghiên cứu <em>phân tích</em>, ta đang nói về các sản phẩm <strong>chưa hề được sản xuất</strong> — không thể lấy mẫu ngẫu nhiên từ tương lai! Vì thế, ngoài thống kê, kỹ sư còn phải đánh giá xem quy trình có đủ ổn định theo thời gian để bài học hôm nay còn đúng cho ngày mai hay không.</p>

<h3>6. Mô hình cơ học vs mô hình thực nghiệm — và mô hình xác suất (Montgomery 1.3–1.4 — FLM buổi 2)</h3>
<p>Kỹ sư luôn cần mô hình toán để dự đoán và tối ưu hệ thống. Montgomery mục 1.3 chia mô hình thành hai nhóm lớn:</p>
<div class="formula"><span class="lbl">Mô hình cơ học — Định luật Ohm kèm nhiễu đo (Montgomery 1.3)</span>Quy luật lý tưởng: I = E / R &nbsp;&nbsp;→&nbsp;&nbsp; Kèm biến thiên thực tế: I = E / R + ε</div>
<ul>
  <li><strong>I</strong>: cường độ dòng điện (ampe, A) · <strong>E</strong>: hiệu điện thế (vôn, V) · <strong>R</strong>: điện trở (ôm, Ω) · <strong>ε</strong> (đọc là <em>ép-xi-lon</em>): sai số ngẫu nhiên do dao động nhiệt độ, dung sai điện trở và sai số ampe kế.</li>
  <li><strong>Điều kiện áp dụng mô hình cơ học (Mechanistic model):</strong> suy ra trực tiếp từ định luật vật lý, hoá học hay cơ chế kỹ thuật đã biết. Nhờ hiểu gốc rễ cơ chế, mô hình cơ học dự đoán đáng tin trên cả miền vật lý mà định luật còn đúng (nhưng vẫn có giới hạn: định luật Ohm đúng cho điện trở kim loại ở nhiệt độ ổn định, không đúng cho linh kiện phi tuyến như diode).</li>
</ul>
<div class="formula"><span class="lbl">Mô hình thực nghiệm — Hồi quy tuyến tính đơn (Montgomery 1.3 &amp; 11.1)</span>y = β<sub>0</sub> + β<sub>1</sub> · x + ε &nbsp;&nbsp;|&nbsp;&nbsp; Đường dự báo ước lượng: ŷ = β̂<sub>0</sub> + β̂<sub>1</sub> · x</div>
<ul>
  <li><strong>y</strong>: biến phản hồi / đầu ra (<em>response</em>) · <strong>x</strong>: biến giải thích / đầu vào (<em>predictor / regressor</em>).</li>
  <li><strong>β<sub>0</sub></strong> (đọc là <em>bê-ta không</em>): tung độ gốc thật (<em>intercept</em>) · <strong>β<sub>1</sub></strong> (đọc là <em>bê-ta một</em>): độ dốc thật (<em>slope</em> — mức thay đổi kỳ vọng của y khi x tăng 1 đơn vị) · <strong>ε</strong>: sai số ngẫu nhiên.</li>
  <li><strong>β̂<sub>0</sub>, β̂<sub>1</sub></strong> (có dấu mũ): hệ số <em>ước lượng từ dữ liệu mẫu</em>; <strong>ŷ</strong> (<em>y-mũ</em>): giá trị dự báo; <strong>phần dư</strong> (<em>residual</em>) <code>e = y − ŷ</code> là độ lệch giữa số đo thật và số dự báo.</li>
  <li><strong>Điều kiện áp dụng mô hình thực nghiệm (Empirical model):</strong> xây trực tiếp từ <em>dữ liệu quan sát</em> khi chưa biết phương trình vật lý chính xác hoặc hệ thống quá phức tạp (vd: dự báo độ trễ API theo kích thước gói JSON, hay dự báo điểm thi theo số giờ tự học). <strong>Giới hạn sống còn:</strong> mô hình thực nghiệm chỉ đáng tin <em>trong khoảng giá trị x đã đo</em> — kéo dài ra ngoài khoảng đó (<em>ngoại suy — extrapolation</em>) rất dễ sai nặng (sẽ học kỹ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Bài 10.3</a>).</li>
</ul>
<p><strong>Mô hình xác suất đứng ở đâu (Montgomery 1.4)?</strong> Bạn có thấy cả mô hình cơ học lẫn thực nghiệm đều kết thúc bằng <strong>+ ε</strong> không? <strong>Mô hình xác suất</strong> (<em>probability model</em>) chính là công cụ toán học để <em>định lượng</em> phần biến thiên ngẫu nhiên đó — gán xác suất cho các kết cục có thể xảy ra, giúp ta đi chiều diễn dịch từ tổng thể xuống mẫu, rồi làm điểm tựa cho chiều quy nạp từ mẫu quay ngược về tổng thể. Từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">Bài 2.3</a> trở đi (Chương 2, 3, 4), bạn sẽ xây dựng từng mô hình xác suất cụ thể (Nhị thức, Siêu bội, Poisson, Chuẩn, Mũ) cho chính sự biến thiên ta vừa làm quen hôm nay.</p>

<h3>7. Lấy mẫu ngẫu nhiên đơn giản (SRS) và Python <code>random.sample</code></h3>
<p>Để tránh chọn mẫu thiên vị ("chỉ hỏi mấy bạn ngồi bàn đầu" hay "chỉ chọn vài request đẹp"), cách lấy mẫu nền tảng nhất từ một tổng thể hữu hạn cỡ <code>N</code> là <strong>lấy mẫu ngẫu nhiên đơn giản</strong> (<em>Simple Random Sample — SRS</em>) cỡ <code>n</code>: mọi tập con khác nhau gồm <code>n</code> phần tử đều có <strong>cơ hội được chọn hoàn toàn bằng nhau</strong> (lấy mẫu <em>không hoàn lại</em> — <em>without replacement</em>).</p>
<div class="formula"><span class="lbl">Xác suất trong Lấy mẫu ngẫu nhiên đơn giản (SRS)</span>Số mẫu khác nhau cỡ n: C(N, n) = N! / (n! · (N − n)!)<br>P(chọn đúng một mẫu cụ thể cỡ n) = 1 / C(N, n)</div>
<ul>
  <li><strong>C(N, n)</strong> (còn viết <sub>N</sub>C<sub>n</sub>, đọc là <em>tổ hợp chập n của N</em>): số cách chọn n phần tử từ N phần tử phân biệt, không tính thứ tự và không hoàn lại.</li>
  <li><strong>Điều kiện áp dụng:</strong> số nguyên 0 ≤ n ≤ N, lấy mẫu không hoàn lại, không xét thứ tự chọn.</li>
  <li>Trong thư viện chuẩn Python 3, hàm <code>random.sample(population, k=n)</code> thực hiện đúng SRS <strong>không hoàn lại</strong> (không bao giờ chọn trùng một phần tử hai lần).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm <code>random.sample</code> với <code>random.choices</code> trong Python.</strong> Hàm <code>random.sample(pop, k=n)</code> lấy mẫu <em>không hoàn lại</em> (đúng chuẩn SRS — sẽ báo lỗi <code>ValueError</code> nếu n &gt; N). Ngược lại, <code>random.choices(pop, k=n)</code> lấy mẫu <em>có hoàn lại</em> (<em>with replacement</em>), nên một phần tử có thể bị chọn lặp hai lần! Trong đề thi tiếng Anh, hãy khoanh tròn ngay cụm từ <strong>"without replacement"</strong> (không hoàn lại) hay <strong>"with replacement"</strong> (có hoàn lại) vì công thức tính sẽ khác hẳn nhau.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Hãy tự cầm bút tính từng bước 4 ví dụ tăng dần độ khó dưới đây trước, rồi đối chiếu từng chữ số với đoạn mã Python chạy thật ngay bên dưới mỗi ví dụ.</p>

<h4>Ví dụ 1 (Cơ bản) — Tham số tổng thể vs thống kê mẫu và xác suất SRS</h4>
<p><strong>Đề bài:</strong> Một phòng lab phần cứng sản xuất một lô nhỏ (tổng thể hữu hạn) gồm <code>N = 8</code> cảm biến nhiệt độ. Đo toàn bộ 8 chiếc thu được sai số hiệu chuẩn (đơn vị °C): <code>{1.2, 1.5, 1.1, 1.8, 1.4, 1.6, 1.3, 1.7}</code>. (a) Tính tham số trung bình tổng thể <code>μ</code>, độ lệch chuẩn tổng thể <code>σ</code> và tỷ lệ tổng thể <code>p</code> các cảm biến có sai số lớn hơn hẳn 1.5 °C. (b) Rút một mẫu ngẫu nhiên đơn giản cỡ <code>n = 4</code> gồm <code>{1.2, 1.8, 1.4, 1.6}</code>: tính trung bình mẫu <code>x̄</code>, độ lệch chuẩn mẫu <code>s</code>, tỷ lệ mẫu <code>p̂</code> (&gt; 1.5 °C) và sai số lấy mẫu <code>x̄ − μ</code>. (c) Có tất cả bao nhiêu mẫu SRS cỡ 4 khác nhau từ lô 8 chiếc, và xác suất chọn đúng mẫu trên là bao nhiêu?</p>
<p><strong>Nhận diện dạng:</strong> "toàn bộ lô" → tham số tổng thể (μ, σ, p, chia N); "mẫu cỡ n = 4" → thống kê mẫu (x̄, s, p̂, với s chia n − 1); "mẫu ngẫu nhiên đơn giản" → C(N, n) và 1 / C(N, n).</p>
<p><strong>Giải từng bước:</strong></p>
<ol>
  <li><strong>Câu (a) — Tham số tổng thể (N = 8):</strong><br>
  Σ x<sub>i</sub> = 1.2 + 1.5 + 1.1 + 1.8 + 1.4 + 1.6 + 1.3 + 1.7 = 11.6<br>
  μ = 11.6 / 8 = <strong>1.4500 °C</strong>.<br>
  Bình phương độ lệch quanh 1.45: (−0.25)² + (0.05)² + (−0.35)² + (0.35)² + (−0.05)² + (0.15)² + (−0.15)² + (0.25)² = 0.0625 + 0.0025 + 0.1225 + 0.1225 + 0.0025 + 0.0225 + 0.0225 + 0.0625 = 0.4200.<br>
  σ² = 0.4200 / 8 = 0.0525 → σ = √0.0525 ≈ <strong>0.2291 °C</strong>.<br>
  Các giá trị lớn hơn hẳn 1.5 là {1.8, 1.6, 1.7} (lưu ý 1.5 <em>không</em> lớn hơn hẳn 1.5) → K = 3 → p = 3 / 8 = <strong>0.3750</strong>.</li>
  <li><strong>Câu (b) — Thống kê mẫu (n = 4):</strong><br>
  x̄ = (1.2 + 1.8 + 1.4 + 1.6) / 4 = 6.0 / 4 = <strong>1.5000 °C</strong>.<br>
  Bình phương độ lệch quanh 1.50: (−0.30)² + (0.30)² + (−0.10)² + (0.10)² = 0.09 + 0.09 + 0.01 + 0.01 = 0.2000.<br>
  Chia cho n − 1 = 3: s² = 0.2000 / 3 ≈ 0.0667 → s = √(0.2000 / 3) ≈ <strong>0.2582 °C</strong>.<br>
  Giá trị &gt; 1.5 trong mẫu là {1.8, 1.6} → x = 2 → p̂ = 2 / 4 = <strong>0.5000</strong>.<br>
  Sai số lấy mẫu: x̄ − μ = 1.5000 − 1.4500 = <strong>+0.0500 °C</strong>.</li>
  <li><strong>Câu (c) — Số mẫu SRS &amp; xác suất:</strong><br>
  C(8, 4) = 8! / (4! · 4!) = (8 · 7 · 6 · 5) / (4 · 3 · 2 · 1) = <strong>70</strong>.<br>
  P(chọn đúng mẫu này) = 1 / 70 ≈ <strong>0.0143</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> Dù lấy mẫu hoàn toàn công bằng, thống kê mẫu vẫn ra <code>x̄ = 1.5000 °C</code> (chênh +0.0500 °C so với μ) và <code>p̂ = 0.5000</code> (cao hơn p = 0.3750) đơn thuần do biến thiên lấy mẫu.</p>
<pre><code class="language-python">import math
import statistics

# Ví dụ 1: Tổng thể hữu hạn N = 8 cảm biến nhiệt độ (sai số hiệu chuẩn, °C)
population = [1.2, 1.5, 1.1, 1.8, 1.4, 1.6, 1.3, 1.7]
N = len(population)
mu = statistics.mean(population)
sigma = statistics.pstdev(population)  # độ lệch chuẩn tổng thể (chia N)
K = sum(1 for x in population if x &gt; 1.5)
p = K / N

# Mẫu ngẫu nhiên đơn giản cỡ n = 4
sample = [1.2, 1.8, 1.4, 1.6]
n = len(sample)
x_bar = statistics.mean(sample)
s = statistics.stdev(sample)  # độ lệch chuẩn mẫu (chia n - 1)
x_over = sum(1 for x in sample if x &gt; 1.5)
p_hat = x_over / n

num_samples = math.comb(N, n)
prob_one_sample = 1 / num_samples

print(f"Population N = {N}")
print(f"Population mean mu = {mu:.4f} C")
print(f"Population stdev sigma = {sigma:.4f} C")
print(f"Population proportion p (x &gt; 1.5) = {K}/{N} = {p:.4f}")
print("---")
print(f"Sample n = {n}, data = {sample}")
print(f"Sample mean x_bar = {x_bar:.4f} C")
print(f"Sample stdev s = {s:.4f} C")
print(f"Sample proportion p_hat (x &gt; 1.5) = {x_over}/{n} = {p_hat:.4f}")
print(f"Sampling error (x_bar - mu) = {x_bar - mu:+.4f} C")
print("---")
print(f"Total SRS of size {n} from {N}: C({N}, {n}) = {num_samples}")
print(f"P(selecting this exact sample) = 1/{num_samples} = {prob_one_sample:.4f}")</code></pre>
<div class="out">Population N = 8
Population mean mu = 1.4500 C
Population stdev sigma = 0.2291 C
Population proportion p (x &gt; 1.5) = 3/8 = 0.3750
---
Sample n = 4, data = [1.2, 1.8, 1.4, 1.6]
Sample mean x_bar = 1.5000 C
Sample stdev s = 0.2582 C
Sample proportion p_hat (x &gt; 1.5) = 2/4 = 0.5000
Sampling error (x_bar - mu) = +0.0500 C
---
Total SRS of size 4 from 8: C(8, 4) = 70
P(selecting this exact sample) = 1/70 = 0.0143</div>

<h4>Ví dụ 2 (Trung bình) — Mô hình cơ học (Định luật Ohm) vs mô hình thực nghiệm &amp; phần dư</h4>
<p><strong>Đề bài:</strong> (A) Một mạch điện có điện trở danh định <code>R = 250 Ω</code> đặt dưới hiệu điện thế <code>E = 12.0 V</code>. Tính cường độ dòng điện lý thuyết <code>I</code> (ra A và mA) theo định luật Ohm. Nếu ampe kế đo thực tế ra <code>I<sub>obs</sub> = 46.8 mA</code>, tính sai số ngẫu nhiên <code>ε = I<sub>obs</sub> − I</code>. (B) Giả sử nhóm backend theo dõi <code>cuongthai.com</code> (số giả định) khớp được mô hình thực nghiệm tuyến tính dự báo thời gian phản hồi API <code>ŷ</code> (ms) theo kích thước gói JSON <code>x</code> (KB, đo trong khoảng 10 KB đến 150 KB): <code>ŷ = 24.5 + 0.85 · x</code>. Tính độ trễ dự báo tại <code>x = 40 KB</code> và <code>x = 120 KB</code>. Nếu request thật cỡ 40 KB mất <code>61.2 ms</code>, tính phần dư <code>e = y − ŷ</code>. Vì sao dùng mô hình này để dự báo ở <code>x = 5000 KB</code> là không an toàn?</p>
<p><strong>Nhận diện dạng:</strong> Phần A dùng định luật vật lý (mô hình cơ học <code>I = E / R</code>); Phần B dùng đường hồi quy khớp từ dữ liệu (mô hình thực nghiệm <code>ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x</code>) và kiểm tra miền áp dụng.</p>
<p><strong>Giải từng bước:</strong></p>
<ol>
  <li><strong>Phần A (Mô hình cơ học):</strong><br>
  I = E / R = 12.0 / 250.0 = <strong>0.0480 A</strong> = 0.0480 · 1000 = <strong>48.0000 mA</strong>.<br>
  Sai số ngẫu nhiên: ε = I<sub>obs</sub> − I = 46.8 − 48.0 = <strong>−1.2000 mA</strong> (phản ánh dung sai điện trở, điện trở dây dẫn và nhiễu thiết bị đo).</li>
  <li><strong>Phần B (Mô hình thực nghiệm):</strong><br>
  Tại x = 40 KB: ŷ = 24.5 + 0.85 · 40 = 24.5 + 34.0 = <strong>58.5000 ms</strong>.<br>
  Tại x = 120 KB: ŷ = 24.5 + 0.85 · 120 = 24.5 + 102.0 = <strong>126.5000 ms</strong>.<br>
  Phần dư tại x = 40 KB: e = y − ŷ = 61.2 − 58.5 = <strong>+2.7000 ms</strong>.<br>
  Tại x = 5000 KB: điểm này nằm rất xa miền dữ liệu đã đo [10, 150] KB (<em>ngoại suy — extrapolation</em>). Một gói JSON 5 MB có thể gây nghẽn RAM, tắc nghẽn TCP hoặc vượt timeout của nginx nên quan hệ đường thẳng không còn bảo đảm đúng nữa.</li>
</ol>
<pre><code class="language-python"># Ví dụ 2: Mô hình cơ học (Định luật Ohm) vs Mô hình thực nghiệm (hồi quy tuyến tính)

# Phần A: Mô hình cơ học I = E / R
E = 12.0       # Vôn (V)
R = 250.0      # Ôm (Ohm)
I_amp = E / R
I_mA = I_amp * 1000
I_obs_mA = 46.8
eps_mA = I_obs_mA - I_mA

print("Part A — Mechanistic model (Ohm's law):")
print(f"Theoretical current I = {E}/{R} = {I_amp:.4f} A = {I_mA:.4f} mA")
print(f"Observed current I_obs = {I_obs_mA:.4f} mA")
print(f"Random error epsilon = I_obs - I = {eps_mA:+.4f} mA")
print("---")

# Phần B: Mô hình thực nghiệm y_hat = 24.5 + 0.85 * x (số giả định cho API latency)
b0, b1 = 24.5, 0.85
for x_kb in [40, 120]:
    y_hat = b0 + b1 * x_kb
    print(f"Predicted latency at x = {x_kb:3d} KB: y_hat = {b0} + {b1}*{x_kb} = {y_hat:.4f} ms")

y_obs_40 = 61.2
y_hat_40 = b0 + b1 * 40
residual = y_obs_40 - y_hat_40
print(f"Observed latency at x = 40 KB: y = {y_obs_40:.4f} ms")
print(f"Residual e = y - y_hat = {residual:+.4f} ms")</code></pre>
<div class="out">Part A — Mechanistic model (Ohm's law):
Theoretical current I = 12.0/250.0 = 0.0480 A = 48.0000 mA
Observed current I_obs = 46.8000 mA
Random error epsilon = I_obs - I = -1.2000 mA
---
Predicted latency at x =  40 KB: y_hat = 24.5 + 0.85*40 = 58.5000 ms
Predicted latency at x = 120 KB: y_hat = 24.5 + 0.85*120 = 126.5000 ms
Observed latency at x = 40 KB: y = 61.2000 ms
Residual e = y - y_hat = +2.7000 ms</div>

<h4>Ví dụ 3 (Trung bình–Khá) — Phân loại kiểu nghiên cứu &amp; đếm số lượt thí nghiệm giai thừa 2×3</h4>
<p><strong>Đề bài:</strong> Phân loại từng tình huống và tính số lượt chạy: (a) Một bệnh viện trích xuất hồ sơ bệnh án lưu trữ giai đoạn 2019–2021 để tìm yếu tố liên quan tới tỉ lệ tái nhập viện. (b) Một chuyên viên UX ngồi lặng lẽ ở quán cà phê gần trường quan sát sinh viên bấm ki-ốt tự động mà không hướng dẫn hay can thiệp. (c) Một kỹ sư backend chủ động thử <code>2</code> chính sách cache (LRU, LFU) kết hợp với <code>3</code> kích thước batch (16, 32, 64), chạy lặp lại <code>5</code> lần độc lập cho mỗi tổ hợp, đồng thời chia ngẫu nhiên 12 request thử nghiệm thành 6 nhóm Treatment và 6 nhóm Control. Tổng cộng cần chạy bao nhiêu lượt đo? (d) Kiểm tra một lô hàng 1,000 router vừa sản xuất xong để quyết định nhận hay trả lô đó là nghiên cứu liệt kê hay phân tích?</p>
<p><strong>Giải từng bước:</strong></p>
<ol>
  <li><strong>(a)</strong> Dùng hồ sơ đã lưu sẵn từ quá khứ ("2019–2021") → <strong>Nghiên cứu hồi cứu (Retrospective study)</strong>.</li>
  <li><strong>(b)</strong> Theo dõi đối tượng trong môi trường tự nhiên, không tác động gì → <strong>Nghiên cứu quan sát (Observational study)</strong>.</li>
  <li><strong>(c)</strong> Kỹ sư chủ động chỉnh các yếu tố đầu vào (chính sách cache, kích thước batch) và chia nhóm ngẫu nhiên → <strong>Thí nghiệm thiết kế (Designed experiment</strong> — cụ thể là thí nghiệm giai thừa 2×3). Số tổ hợp nghiệm thức = 2 × 3 = <strong>6</strong>; lặp 5 lần mỗi tổ hợp → tổng số lượt chạy = 6 × 5 = <strong>30 lượt</strong>.</li>
  <li><strong>(d)</strong> Quyết định nhằm vào đúng lô hữu hạn 1,000 router đang tồn tại → <strong>Nghiên cứu liệt kê (Enumerative study)</strong>. (Nếu dùng dữ liệu đó để chỉnh dây chuyền cho năm sau thì mới là nghiên cứu <em>phân tích</em>.)</li>
</ol>
<pre><code class="language-python">import random

# Ví dụ 3: Thiết kế thí nghiệm giai thừa (2 x 3) và phân nhóm ngẫu nhiên
algorithms = ["LRU", "LFU"]
batch_sizes = [16, 32, 64]
replicates = 5

treatments = [(a, b) for a in algorithms for b in batch_sizes]
total_runs = len(treatments) * replicates

print(f"Factors: {len(algorithms)} cache policies x {len(batch_sizes)} batch sizes = {len(treatments)} treatments")
print(f"With {replicates} replicates each -&gt; total runs = {total_runs}")

# Ngẫu nhiên hoá thứ tự 12 request thử nghiệm (6 vào nhóm Control, 6 vào nhóm Treatment)
random.seed(101)
request_ids = [f"REQ-{i:02d}" for i in range(1, 13)]
treatment_group = sorted(random.sample(request_ids, k=6))
control_group = sorted(r for r in request_ids if r not in treatment_group)

print(f"Randomly assigned Treatment (6): {treatment_group}")
print(f"Remaining Control (6):           {control_group}")</code></pre>
<div class="out">Factors: 2 cache policies x 3 batch sizes = 6 treatments
With 5 replicates each -&gt; total runs = 30
Randomly assigned Treatment (6): ['REQ-01', 'REQ-04', 'REQ-06', 'REQ-08', 'REQ-09', 'REQ-10']
Remaining Control (6):           ['REQ-02', 'REQ-03', 'REQ-05', 'REQ-07', 'REQ-11', 'REQ-12']</div>

<h4>Ví dụ 4 (Ngang đề FE) — Tổng hợp tổng thể/mẫu + SRS + mô hình xác suất</h4>
<p><strong>Đề bài:</strong> Một lô hàng gồm <code>N = 20</code> thanh RAM thực tế chứa <code>K = 4</code> thanh bị lỗi (người mua chưa biết). Kỹ sư QA rút một mẫu ngẫu nhiên đơn giản cỡ <code>n = 5</code> thanh <em>không hoàn lại</em> (<em>without replacement</em>). (a) Xác định tổng thể, mẫu và tham số tỷ lệ lỗi thật <code>p</code>. (b) Giả sử trong 5 thanh kiểm tra thấy <code>x = 2</code> thanh lỗi: tính thống kê mẫu <code>p̂</code> và sai số lấy mẫu <code>p̂ − p</code>. (c) Dùng mô hình xác suất đồng khả năng (Montgomery 1.4 — mầm mống của phân phối siêu bội ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">Bài 3.7</a>), tính xác suất để mẫu 5 thanh chứa <em>đúng 2</em> thanh lỗi (làm tròn 4 chữ số thập phân).</p>
<p><strong>Nhận diện dạng:</strong> "lô 20 thanh" = tổng thể N; "rút mẫu 5 không hoàn lại" = SRS cỡ n; "xác suất đúng 2 thanh lỗi" = số mẫu thuận lợi chia cho tổng số mẫu đồng khả năng.</p>
<p><strong>Giải từng bước:</strong></p>
<ol>
  <li><strong>Câu (a):</strong> Tổng thể = toàn bộ 20 thanh RAM trong lô; Mẫu = 5 thanh được chọn kiểm tra; tham số thật p = K / N = 4 / 20 = <strong>0.2000</strong>.</li>
  <li><strong>Câu (b):</strong> Thống kê mẫu p̂ = x / n = 2 / 5 = <strong>0.4000</strong>; sai số lấy mẫu = p̂ − p = 0.4000 − 0.2000 = <strong>+0.2000</strong>.</li>
  <li><strong>Câu (c):</strong><br>
  Tổng số mẫu đồng khả năng cỡ 5 từ 20 thanh: C(20, 5) = (20 · 19 · 18 · 17 · 16) / (5 · 4 · 3 · 2 · 1) = <strong>15504</strong>.<br>
  Số cách chọn 2 thanh từ 4 thanh lỗi: C(4, 2) = (4 · 3) / 2 = <strong>6</strong>.<br>
  Số cách chọn 3 thanh còn lại từ 20 − 4 = 16 thanh tốt: C(16, 3) = (16 · 15 · 14) / 6 = <strong>560</strong>.<br>
  Số mẫu thuận lợi: 6 · 560 = <strong>3360</strong>.<br>
  Xác suất: P(X = 2) = 3360 / 15504 ≈ <strong>0.2167</strong>.</li>
</ol>
<p><strong>Kết luận:</strong> Dù tỷ lệ lỗi thật của cả lô chỉ là 20%, vẫn có tới 21.67% khả năng một mẫu nhỏ 5 thanh trông xấu gấp đôi (40% lỗi). Chính vì vậy ta buộc phải có mô hình xác suất trước khi kết luận vội vàng từ một mẫu nhỏ.</p>
<pre><code class="language-python">import math

# Ví dụ 4 (Ngang đề FE): Tổng thể lô N = 20 thanh RAM có K = 4 thanh lỗi, rút SRS cỡ n = 5
N = 20
K = 4
n = 5
x = 2

p_pop = K / N
p_hat = x / n
total_samples = math.comb(N, n)
favorable = math.comb(K, x) * math.comb(N - K, n - x)
prob_x_eq_2 = favorable / total_samples

print(f"Population parameter p = {K}/{N} = {p_pop:.4f}")
print(f"Sample statistic p_hat = {x}/{n} = {p_hat:.4f}")
print(f"Sampling error (p_hat - p) = {p_hat - p_pop:+.4f}")
print(f"Total possible samples C({N}, {n}) = {total_samples}")
print(f"Favorable samples C({K}, {x}) * C({N - K}, {n - x}) = {math.comb(K, x)} * {math.comb(N - K, n - x)} = {favorable}")
print(f"P(X = {x}) = {favorable}/{total_samples} = {prob_x_eq_2:.4f}")</code></pre>
<div class="out">Population parameter p = 4/20 = 0.2000
Sample statistic p_hat = 2/5 = 0.4000
Sampling error (p_hat - p) = +0.2000
Total possible samples C(20, 5) = 15504
Favorable samples C(4, 2) * C(16, 3) = 6 * 560 = 3360
P(X = 2) = 3360/15504 = 0.2167</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Nghe nói "biến thiên lấy mẫu giảm khi tăng cỡ mẫu" chỉ là lời suông — tự tay chạy để <em>nhìn tận mắt</em> độ dao động co lại trên màn hình sẽ giúp bạn nhớ suốt đời. Lưu đoạn mã sau thành tệp <code>srs_variability.py</code> rồi chạy trong terminal:</p>
<pre><code class="language-bash"># macOS / Linux
python3 srs_variability.py

# Windows
py srs_variability.py</code></pre>
<p>Chương trình tạo ra một tổng thể giả định gồm <code>N = 200</code> giá trị thời gian phản hồi API (ms), tính chính xác các tham số thật (<code>μ</code>, <code>σ</code>, <code>p</code>), rút thử 1 mẫu SRS bằng <code>random.sample</code>, rồi lặp lại việc lấy mẫu <strong>1,000 lần</strong> với các cỡ mẫu <code>n = 5</code>, <code>n = 20</code> và <code>n = 50</code> để vẽ thanh ký tự cho thấy độ dao động của <code>x̄</code> quanh <code>μ</code>:</p>
<pre><code class="language-python">import random
import statistics

# Tạo tổng thể giả định N = 200 thời gian phản hồi API (ms)
random.seed(2026)
population = [round(random.gauss(120.0, 22.0), 1) for _ in range(200)]

N = len(population)
mu = statistics.mean(population)
sigma = statistics.pstdev(population)
p_slow = sum(1 for t in population if t &gt; 150.0) / N

print(f"Hypothetical API population (N = {N}):")
print(f"True parameter mu     = {mu:.4f} ms")
print(f"True parameter sigma  = {sigma:.4f} ms")
print(f"True parameter p(&gt;150)= {p_slow:.4f}")
print("---")

# Minh hoạ 1 lần lấy mẫu ngẫu nhiên đơn giản (SRS, không hoàn lại) bằng random.sample
one_srs = random.sample(population, k=8)
print(f"One SRS (n = 8, without replacement): {one_srs}")
print(f"Sample mean x_bar = {statistics.mean(one_srs):.4f} ms, s = {statistics.stdev(one_srs):.4f} ms")
print("---")

# So sánh biến thiên của x_bar qua 1000 lần lấy mẫu SRS với n = 5, 20, 50
trials = 1000
print("Sampling variability across 1000 simple random samples:")
print("n  | avg(x_bar) | sd(x_bar) | min(x_bar) | max(x_bar) | spread bar (sd)")
print("---+------------+-----------+------------+------------+----------------")
for n in [5, 20, 50]:
    means = [statistics.mean(random.sample(population, k=n)) for _ in range(trials)]
    avg_m = statistics.mean(means)
    sd_m = statistics.stdev(means)
    bar = "#" * round(sd_m * 2)
    print(f"{n:&lt;2d} | {avg_m:10.4f} | {sd_m:9.4f} | {min(means):10.4f} | {max(means):10.4f} | {bar}")</code></pre>
<div class="out">Hypothetical API population (N = 200):
True parameter mu     = 118.2045 ms
True parameter sigma  = 22.9910 ms
True parameter p(&gt;150)= 0.0700
---
One SRS (n = 8, without replacement): [145.7, 161.4, 112.0, 95.2, 137.5, 125.7, 144.3, 150.6]
Sample mean x_bar = 134.0500 ms, s = 21.8431 ms
---
Sampling variability across 1000 simple random samples:
n  | avg(x_bar) | sd(x_bar) | min(x_bar) | max(x_bar) | spread bar (sd)
---+------------+-----------+------------+------------+----------------
5  |   117.2153 |   10.0126 |    83.7800 |   145.7400 | ####################
20 |   117.9951 |    4.8772 |   102.3850 |   131.9900 | ##########
50 |   118.2654 |    2.9252 |   107.6120 |   128.5780 | ######</div>
<p>Nhìn hàng dấu <code>#</code> co ngắn dần kia — nó hé lộ luôn nửa sau của cả môn MAS291! Hai điều cực đáng chú ý: (1) qua 1,000 mẫu, trung bình của các <code>x̄</code> bám sát tham số thật <code>μ = 118.2045 ms</code> (tức <code>x̄</code> là ước lượng <em>không chệch</em>), và (2) tăng cỡ mẫu từ <code>n = 5</code> lên <code>n = 50</code> làm độ phân tán <code>sd(x_bar)</code> giảm từ <code>10.0126 ms</code> xuống chỉ còn <code>2.9252 ms</code> (thu hẹp hơn 3 lần — tiền đề của Định lý giới hạn trung tâm ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">Bài 6.4</a>). <strong>Nếu bạn đổi <code>n = 50</code> thành <code>n = 200</code> thì sao?</strong> Vì <code>random.sample</code> lấy không hoàn lại, mỗi mẫu ôm trọn cả tổng thể nên <code>sd(x_bar)</code> về đúng <code>0.0000</code>!</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong đề Progress Test 1 và Final Exam thật của MAS291, câu hỏi Chương 1 thường đứng ngay những câu đầu tiên — là "mỏ điểm nhanh" nếu nắm chắc từ vựng tiếng Anh. Các dạng lặp lại gồm: (1) phân biệt <strong>parameter</strong> vs <strong>statistic</strong> và <strong>population</strong> vs <strong>sample</strong> trong một tình huống ngắn, (2) phân biệt <strong>descriptive statistics</strong> vs <strong>inferential statistics</strong>, (3) phân loại <strong>retrospective</strong>, <strong>observational</strong> và <strong>designed experiment</strong> qua từ khoá tiếng Anh, và (4) phân biệt <strong>mechanistic</strong> vs <strong>empirical model</strong> hoặc tính đếm mẫu SRS cơ bản.</p>
<p>Thử sức ngay với 5 câu trắc nghiệm chuẩn kiểu đề FE (tình huống và số mới hoàn toàn; mọi phép tính được kiểm bằng Python ngay bên dưới):</p>
<ol>
  <li><strong>Câu 1 (Tham số vs Thống kê):</strong> Một trường đại học khảo sát ngẫu nhiên 36 sinh viên trong tổng số 1,200 sinh viên năm hai và tính được điểm trung bình của 36 bạn này là 7.45 (thang 10). Con số 7.45 được gọi là gì?<br>
  A. parameter &nbsp;&nbsp; B. <strong>statistic</strong> &nbsp;&nbsp; C. population &nbsp;&nbsp; D. designed experiment<br>
  <em>Đáp án:</em> <strong>B (statistic)</strong>. Con số 7.45 được tính từ <em>mẫu</em> 36 sinh viên (x̄ = 7.45). <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<em>parameter</em>) chỉ dùng cho đại lượng của toàn bộ 1,200 sinh viên (μ) mà ta chưa đo hết.</li>
  <li><strong>Câu 2 (Trung bình tổng thể vs mẫu &amp; sai số lấy mẫu):</strong> Một cụm nhỏ gồm <code>N = 5</code> máy chủ có mức tải CPU (%) là <code>{40, 50, 55, 65, 90}</code>. Kỹ sư lấy mẫu <code>n = 3</code> máy <code>{40, 55, 65}</code>. Hiệu <code>x̄ − μ</code> bằng bao nhiêu (làm tròn 4 chữ số thập phân)?<br>
  A. +6.6667 &nbsp;&nbsp; B. <strong>−6.6667</strong> &nbsp;&nbsp; C. 0.0000 &nbsp;&nbsp; D. −5.0000<br>
  <em>Đáp án:</em> <strong>B (−6.6667)</strong>. μ = (40 + 50 + 55 + 65 + 90) / 5 = 300 / 5 = 60.0000; x̄ = (40 + 55 + 65) / 3 = 160 / 3 ≈ 53.3333; x̄ − μ = 53.3333 − 60.0000 = <strong>−6.6667</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>+6.6667</code>) trừ ngược thứ tự (μ − x̄); D (<code>−5.0000</code>) lấy nhầm trung vị mẫu (55) thay vì trung bình mẫu (53.3333) rồi trừ đi μ = 60.</li>
  <li><strong>Câu 3 (Đếm mẫu SRS &amp; xác suất chọn mẫu):</strong> Một lô có <code>N = 12</code> bo mạch. Nếu chọn một mẫu ngẫu nhiên đơn giản cỡ <code>n = 3</code> không hoàn lại, xác suất để chọn trúng một bộ 3 bo mạch cụ thể là bao nhiêu (làm tròn 4 chữ số thập phân)?<br>
  A. 0.2500 &nbsp;&nbsp; B. 0.0008 &nbsp;&nbsp; C. <strong>0.0045</strong> &nbsp;&nbsp; D. 0.0833<br>
  <em>Đáp án:</em> <strong>C (0.0045)</strong>. C(12, 3) = (12 · 11 · 10) / 6 = 220, nên P = 1 / 220 ≈ <strong>0.0045</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>0.2500 = 3/12</code>) là xác suất một bo mạch cụ thể <em>nằm trong mẫu</em>, không phải chọn trúng cả bộ 3; B (<code>0.0008 = 1/1320</code>) dùng nhầm chỉnh hợp P(12, 3) = 1320 (có tính thứ tự) thay vì tổ hợp.</li>
  <li><strong>Câu 4 (Mô hình cơ học &amp; sai số đo):</strong> Dùng định luật Ohm <code>I = E / R</code> với <code>E = 9.0 V</code> và <code>R = 180 Ω</code>, kỹ sư tính dòng lý thuyết rồi đo thực tế trên mạch ra <code>51.4 mA</code>. Định luật Ohm thuộc loại mô hình nào, và sai số quan sát <code>I<sub>obs</sub> − I</code> bằng bao nhiêu?<br>
  A. Mô hình thực nghiệm; +1.4000 mA &nbsp;&nbsp; B. <strong>Mô hình cơ học; +1.4000 mA</strong> &nbsp;&nbsp; C. Mô hình cơ học; −1.4000 mA &nbsp;&nbsp; D. Mô hình thực nghiệm; −1.4000 mA<br>
  <em>Đáp án:</em> <strong>B (Mô hình cơ học; +1.4000 mA)</strong>. Định luật Ohm xuất phát từ vật lý nên là mô hình cơ học (mechanistic); I = 9 / 180 = 0.0500 A = 50.0000 mA → I<sub>obs</sub> − I = 51.4 − 50.0 = <strong>+1.4000 mA</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> C bị ngược dấu; A gán nhầm định luật vật lý sang mô hình thực nghiệm.</li>
  <li><strong>Câu 5 (Kiểu thu thập dữ liệu &amp; số lượt thí nghiệm):</strong> Để kiểm tra ảnh hưởng của nhiệt độ (3 mức) và áp suất (4 mức) lên độ bền mối hàn, kỹ sư chủ động thiết lập từng cặp nhiệt độ–áp suất, chạy lặp lại 2 lần mỗi cặp rồi ghi lại lực kéo. Đây là kiểu nghiên cứu nào và cần chạy tổng cộng bao nhiêu lượt?<br>
  A. Nghiên cứu quan sát; 24 lượt &nbsp;&nbsp; B. Nghiên cứu hồi cứu; 12 lượt &nbsp;&nbsp; C. <strong>Thí nghiệm thiết kế; 24 lượt</strong> &nbsp;&nbsp; D. Thí nghiệm thiết kế; 12 lượt<br>
  <em>Đáp án:</em> <strong>C (Thí nghiệm thiết kế; 24 lượt)</strong>. Vì kỹ sư chủ động thay đổi yếu tố đầu vào nên là <em>designed experiment</em>; 3 × 4 × 2 = <strong>24 lượt</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> D quên nhân 2 lần lặp; A nhầm can thiệp chủ động với quan sát thụ động.</li>
</ol>
<pre><code class="language-python">import math
import statistics

# Kiểm chứng mọi phép tính của mục 🎯 Đề thi hay hỏi

print("Q1: Sample mean 7.45 from n=36 out of N=1200 -&gt; Statistic (B)")

pop_cpu = [40, 50, 55, 65, 90]
samp_cpu = [40, 55, 65]
mu_cpu = statistics.mean(pop_cpu)
xbar_cpu = statistics.mean(samp_cpu)
diff_cpu = xbar_cpu - mu_cpu
print(f"Q2: mu = {mu_cpu:.4f}, x_bar = {xbar_cpu:.4f}, x_bar - mu = {diff_cpu:+.4f}, |diff| = {abs(diff_cpu):.4f}")

c_12_3 = math.comb(12, 3)
p_12_3 = 1 / c_12_3
perm_12_3 = math.perm(12, 3)
print(f"Q3: C(12, 3) = {c_12_3}, 1/C(12,3) = {p_12_3:.4f} | distractor P(12,3) = {perm_12_3}, 3/12 = {3/12:.4f}")

I_theory = 9.0 / 180.0
I_theory_mA = I_theory * 1000
err_mA = 51.4 - I_theory_mA
print(f"Q4: I = {I_theory:.4f} A = {I_theory_mA:.4f} mA, error = {err_mA:+.4f} mA")

runs = 3 * 4 * 2
print(f"Q5: 3 x 4 x 2 = {runs} experimental runs (Designed experiment)")</code></pre>
<div class="out">Q1: Sample mean 7.45 from n=36 out of N=1200 -&gt; Statistic (B)
Q2: mu = 60.0000, x_bar = 53.3333, x_bar - mu = -6.6667, |diff| = 6.6667
Q3: C(12, 3) = 220, 1/C(12,3) = 0.0045 | distractor P(12,3) = 1320, 3/12 = 0.2500
Q4: I = 0.0500 A = 50.0000 mA, error = +1.4000 mA
Q5: 3 x 4 x 2 = 24 experimental runs (Designed experiment)</div>
<div class="callout ok"><strong>Mẹo làm nhanh &amp; tự kiểm 10 giây:</strong> (1) Mọi xác suất và tỷ lệ <code>p, p̂</code> phải nằm trong <code>[0, 1]</code>. (2) Trung bình <code>μ</code> hay <code>x̄</code> luôn nằm giữa giá trị nhỏ nhất và lớn nhất của tập dữ liệu. (3) Bắt từ khoá tiếng Anh siêu tốc: <em>past / historical</em> → retrospective · <em>natural environment / watching</em> → observational · <em>treatments / deliberately changed</em> → designed experiment · <em>collection and summarization only</em> → descriptive statistics · <em>conclude about population from sample</em> → inferential statistics. Luyện bấm giờ thật ngay tại <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm "descriptive statistics" (thống kê mô tả) với "a statistic" (một thống kê mẫu).</strong> Đọc kỹ chủ ngữ của câu đề: "The <em>collection and summarization</em> of employee characteristics is an example of ___" → <strong>descriptive statistics</strong> (chỉ <em>hoạt động / nhánh ngành</em>). Còn "The average salary <em>of 50 sampled employees</em> is ___" → <strong>a statistic</strong> (chỉ <em>một con số</em> tính từ mẫu). Đọc đúng chủ ngữ là không mất điểm oan!</p></div>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi OJT ở FPT Software hoặc tự vận hành hệ thống như <code>cuongthai.com</code> (số liệu giả định), kỹ sư phần mềm dùng cả ba kiểu thu thập dữ liệu hằng ngày — nhưng cho ba việc hoàn toàn khác nhau:</p>
<ul>
  <li><strong>Hồi cứu (điều tra sự cố sau khi xảy ra):</strong> Sau một tối thứ Sáu web bị chậm, bạn dùng SQL hoặc Python lọc slow-query log của PostgreSQL và access log của nginx. Rất tốt để tìm giả thuyết nghi phạm ("có khi do câu JOIN mới thêm"), nhưng <em>không đủ</em> để chốt nhân quả vì lưu lượng tối thứ Sáu cũng đổi kiểu truy cập.</li>
  <li><strong>Quan sát (giám sát vận hành trực tiếp):</strong> Gắn dashboard Grafana/Prometheus theo dõi lưu lượng thật trong môi trường tự nhiên mà không chạm vào app — giúp thấy chu kỳ theo giờ và mức biến thiên nền (median vs p95 latency).</li>
  <li><strong>Thí nghiệm thiết kế (load test &amp; A/B test):</strong> Muốn chứng minh thêm Redis cache thật sự giảm độ trễ hoặc giao diện mới thật sự tăng tỉ lệ đăng ký, đội ngũ chạy kiểm thử chịu tải có kiểm soát (<a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>) hoặc A/B test chia ngẫu nhiên 50/50 người dùng (<a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">Statistics &amp; Data Science Bài 8.1</a> &amp; <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">Bài 8.2</a>), rồi phân tích bằng Python, SQL hoặc Excel.</li>
</ul>
<div class="note-ct"><strong>Nối trực tiếp sang Computer Project:</strong> Như đã chốt ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">Bài 0.3</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Bài A.2</a>, Computer Project MAS291 dùng <em>dữ liệu thứ cấp</em> — phần lớn thuộc dạng hồi cứu hoặc quan sát. Lúc bảo vệ ở buổi 57–59, tuyệt đối đừng tuyên bố quá đà "X gây ra Y" nếu dữ liệu không phải thí nghiệm thiết kế; hãy nói chính xác rằng hai biến có <em>mối liên hệ có ý nghĩa thống kê</em>!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">"Vì sao phải tốn công làm A/B test thay vì so tỉ lệ chuyển đổi tháng này với tháng trước?"</span><span class="v"><strong>Cách trả lời ngắn:</strong> So tháng này với tháng trước là dữ liệu hồi cứu/quan sát — lễ Tết, chiến dịch marketing hay thay đổi tệp người dùng đều là biến gây nhiễu. A/B test chia nhóm ngẫu nhiên là <em>thí nghiệm thiết kế</em> chạy song song hai phiên bản trên cùng thời điểm, cân bằng các yếu tố nhiễu nên mới kết luận được quan hệ nhân quả.</span></div>
  <div class="kv"><span class="k">"Phân biệt parameter (tham số) và statistic (thống kê mẫu) trong một câu?"</span><span class="v"><strong>Cách trả lời ngắn:</strong> Parameter (μ, σ, p) là đại lượng cố định, thường chưa biết, mô tả toàn bộ tổng thể; còn statistic (x̄, s, p̂) là con số tính từ một mẫu, dao động theo từng mẫu và dùng để ước lượng cho parameter.</span></div>
  <div class="kv"><span class="k">"Em benchmark thử 1 lần thấy API mới nhanh hơn 10 ms rồi, deploy luôn được chưa?"</span><span class="v"><strong>Cách trả lời ngắn:</strong> Chưa ạ — chạy 1 lần chịu biến thiên rất lớn (nhiễu mạng, GC, warm-up cache). Cần chạy nhiều lượt lặp lại có kiểm soát tải, xem cả trung tâm lẫn độ phân tán (mean, median, p95, độ lệch chuẩn) để chắc rằng mức cải thiện vượt xa nhiễu đo.</span></div>
</div>

<h3>★ Nâng cao / ngoài giáo trình</h3>
<p><em>Lưu ý: Phần ngắn này nằm ngoài syllabus MAS291, không ra trong đề PT hay FE — đọc để hiểu sâu khi đi làm.</em></p>
<p>Vì sao các nhà thống kê coi trọng <strong>ngẫu nhiên hoá</strong> (<em>randomization</em>) trong thí nghiệm thiết kế đến vậy? Bởi trong dữ liệu quan sát luôn rình rập <strong>biến gây nhiễu</strong> (<em>confounding variables</em>) và hiện tượng nổi tiếng <strong>Nghịch lý Simpson (Simpson&#39;s Paradox)</strong>: một xu hướng trông dương trong <em>từng nhóm con</em> lại có thể <em>đảo ngược thành âm</em> khi gộp chung các nhóm mà không kiểm soát kích thước nhóm! Việc phân bổ ngẫu nhiên đối tượng vào các nghiệm thức (như ta vừa làm bằng <code>random.sample</code> ở Ví dụ 3) cắt đứt mối liên hệ giữa biến gây nhiễu ẩn với việc nhận nghiệm thức. Học xong MAS291, bạn có thể khám phá sâu Nghịch lý Simpson và sơ đồ nhân quả DAG ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-4-hai-bien">Statistics &amp; Data Science Bài 2.4</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-2-dag">Bài 9.2</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tính tay ra giấy trước:</strong> Giả sử một lô (tổng thể hữu hạn) gồm <code>N = 10</code> viên pin điện thoại có dung lượng đo thật (mAh, số giả định): <code>[4920, 5010, 4980, 5040, 4890, 5000, 4960, 5030, 4950, 5020]</code>. Tính bằng tay: (a) trung bình tổng thể <code>μ</code> và tỷ lệ tổng thể <code>p</code> các viên pin có dung lượng ≥ 5000 mAh; (b) với mẫu <code>[4920, 5010, 4890, 5020]</code> cỡ <code>n = 4</code>, tính trung bình mẫu <code>x̄</code>, độ lệch chuẩn mẫu <code>s</code> (chia cho n − 1 = 3) và sai số lấy mẫu <code>x̄ − μ</code>; (c) tổng số mẫu SRS khác nhau <code>C(10, 4)</code> và xác suất chọn trúng đúng một mẫu cụ thể.</li>
  <li><strong>Kiểm mô hình thực nghiệm bằng tay:</strong> Cho mô hình thực nghiệm <code>ŷ = 18.0 + 1.2 · x</code> (ms), dự báo độ trễ tại <code>x = 25</code> và tính phần dư nếu đo thực tế ra <code>50.4 ms</code>.</li>
  <li><strong>Phân loại 3 tình huống mini:</strong> (i) Phân tích ticket hỗ trợ năm 2024 để xem loại lỗi nào xuất hiện nhiều nhất; (ii) Ngồi quan sát người dùng điền biểu mẫu ở quán cà phê mà không can thiệp; (iii) Chia ngẫu nhiên 200 khách truy cập vào Giao diện A hoặc Giao diện B để so tỉ lệ bấm.</li>
  <li><strong>Chạy Python kiểm lại:</strong> Lưu đoạn mã sau thành <code>ch1_practice.py</code>, chạy <code>python3 ch1_practice.py</code> (Mac/Linux) hoặc <code>py ch1_practice.py</code> (Windows) và đối chiếu từng con số với bài tính tay của bạn.</li>
</ol>
<pre><code class="language-python">import math
import random
import statistics

# Thực hành cuối bài: lô N = 10 viên pin (dung lượng thực tế, mAh, số giả định)
batteries = [4920, 5010, 4980, 5040, 4890, 5000, 4960, 5030, 4950, 5020]
N = len(batteries)
mu = statistics.mean(batteries)
p_ge_5000 = sum(1 for b in batteries if b &gt;= 5000) / N

# Mẫu cố định cỡ n = 4 cho phần tính tay
hand_sample = [4920, 5010, 4890, 5020]
x_bar = statistics.mean(hand_sample)
s = statistics.stdev(hand_sample)
total_srs = math.comb(N, 4)

# Phần mô hình thực nghiệm: y_hat = 18.0 + 1.2 * x tại x = 25 -> 48.0 ms; đo thật 50.4 ms
y_hat = 18.0 + 1.2 * 25
res = 50.4 - y_hat

# Lấy mẫu ngẫu nhiên bằng random.sample với seed cố định để đối chiếu
random.seed(7)
rand_sample = random.sample(batteries, k=4)
rand_mean = statistics.mean(rand_sample)

print(f"Population mu = {mu:.4f} mAh, p(&gt;=5000) = {p_ge_5000:.4f}")
print(f"Hand sample x_bar = {x_bar:.4f} mAh, s = {s:.4f} mAh, error = {x_bar - mu:+.4f} mAh")
print(f"Number of SRS C(10, 4) = {total_srs}, P(one SRS) = {1/total_srs:.4f}")
print(f"Empirical model at x=25: y_hat = {y_hat:.4f} ms, residual = {res:+.4f} ms")
print(f"Python random.sample(seed=7, k=4) = {rand_sample}, mean = {rand_mean:.4f} mAh")</code></pre>
<div class="out">Population mu = 4980.0000 mAh, p(&gt;=5000) = 0.5000
Hand sample x_bar = 4960.0000 mAh, s = 64.8074 mAh, error = -20.0000 mAh
Number of SRS C(10, 4) = 210, P(one SRS) = 0.0048
Empirical model at x=25: y_hat = 48.0000 ms, residual = +2.4000 ms
Python random.sample(seed=7, k=4) = [5000, 4980, 4960, 5020], mean = 4990.0000 mAh</div>
<p><strong>Đạt khi:</strong> bài tính tay của bạn khớp từng chữ số với output Python (<code>μ = 4980.0000</code>, <code>p = 0.5000</code>, <code>x̄ = 4960.0000</code>, <code>s = 64.8074</code>, <code>error = -20.0000</code>, <code>C(10, 4) = 210</code>, <code>P = 0.0048</code>, <code>ŷ = 48.0000</code>, <code>residual = +2.4000</code>), và bạn phân loại đúng 3 tình huống là (i) Hồi cứu, (ii) Quan sát, (iii) Thí nghiệm thiết kế.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Variability (Biến thiên)</span><span class="v">Đặc tính tự nhiên khiến các phép đo lặp lại trên cùng một hệ thống không cho kết quả giống hệt nhau.</span></div>
  <div class="kv"><span class="k">Population &amp; Parameter (Tổng thể &amp; Tham số)</span><span class="v">Toàn bộ tập đối tượng quan tâm (cỡ N) và con số đặc trưng cố định của nó (μ, σ, p).</span></div>
  <div class="kv"><span class="k">Sample &amp; Statistic (Mẫu &amp; Thống kê mẫu)</span><span class="v">Tập con đo đạc thực tế từ tổng thể (cỡ n) và con số tính ra từ mẫu đó (x̄, s, p̂).</span></div>
  <div class="kv"><span class="k">Retrospective / Observational / Designed experiment (Hồi cứu / Quan sát / Thí nghiệm thiết kế)</span><span class="v">Ba cách thu thập dữ liệu: hồ sơ quá khứ, quan sát tự nhiên không can thiệp, và chủ động thay đổi yếu tố đầu vào.</span></div>
  <div class="kv"><span class="k">Enumerative vs Analytic study (Nghiên cứu liệt kê vs phân tích)</span><span class="v">Ra quyết định cho đúng lô hàng hiện hữu (liệt kê) so với cải tiến quy trình cho sản phẩm tương lai (phân tích).</span></div>
  <div class="kv"><span class="k">Mechanistic model (Mô hình cơ học)</span><span class="v">Mô hình toán xây từ định luật khoa học/vật lý đã biết (như định luật Ohm I = E / R).</span></div>
  <div class="kv"><span class="k">Empirical model (Mô hình thực nghiệm)</span><span class="v">Mô hình toán khớp từ dữ liệu quan sát khi chưa có phương trình vật lý chính xác (như hồi quy y = β<sub>0</sub> + β<sub>1</sub>x + ε).</span></div>
  <div class="kv"><span class="k">Simple Random Sample — SRS (Lấy mẫu ngẫu nhiên đơn giản)</span><span class="v">Chọn mẫu cỡ n không hoàn lại sao cho mọi tập con cỡ n đều có xác suất được chọn bằng nhau 1 / C(N, n).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thống kê đứng ngay trong phương pháp kỹ thuật ở những bước dữ liệu đối mặt với <strong>biến thiên</strong> — giúp tách tín hiệu thật khỏi nhiễu ngẫu nhiên ε.</li>
  <li>Khắc cốt cặp đôi đề thi: <strong>Tổng thể → Tham số</strong> (μ, σ, p) vs <strong>Mẫu → Thống kê</strong> (x̄, s, p̂); xác suất đi chiều <em>diễn dịch</em> (tổng thể → mẫu), còn thống kê suy diễn đi chiều <em>quy nạp</em> (mẫu → tổng thể).</li>
  <li>Phân loại dữ liệu siêu nhanh: hồ sơ quá khứ = <strong>hồi cứu</strong>, theo dõi tự nhiên không can thiệp = <strong>quan sát</strong>, chủ động áp nghiệm thức = <strong>thí nghiệm thiết kế</strong> (tiêu chuẩn vàng để kết luận nhân quả).</li>
  <li>Phân biệt <strong>nghiên cứu liệt kê</strong> (hành động trên lô hữu hạn đang có) với <strong>nghiên cứu phân tích</strong> (cải tiến quy trình cho tương lai).</li>
  <li><strong>Mô hình cơ học</strong> (định luật Ohm I = E / R) đi từ vật lý; <strong>mô hình thực nghiệm</strong> (y = β<sub>0</sub> + β<sub>1</sub>x + ε) đi từ dữ liệu và không được ngoại suy mù quáng; <strong>mô hình xác suất</strong> định lượng phần nhiễu ε.</li>
  <li>Trong Python, <code>random.sample(pop, k=n)</code> lấy mẫu SRS không hoàn lại, và lặp lại nó cho thấy tận mắt cỡ mẫu càng lớn thì biến thiên lấy mẫu càng thu hẹp.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thống miễn phí về biến thiên, thiết kế thí nghiệm và mô hình thực nghiệm.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/random.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python 3 — mô-đun random</span><span class="lc-sub">Tài liệu gốc cho random.sample (không hoàn lại), random.choices (có hoàn lại) và random.seed.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics 2e (Chương 1)</span><span class="lc-sub">Giáo trình miễn phí có thêm nhiều bài tập ngắn về tổng thể vs mẫu, lấy mẫu và thiết kế thí nghiệm.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291 — Luyện đề PT &amp; FE bấm giờ</span><span class="lc-sub">Làm đề Progress Test và Final Exam thật có các câu hỏi Chương 1 và toàn môn.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.3 — Không gian mẫu, biến cố và đếm kết cục</span><span class="lc-sub">Bước sang Montgomery Chương 2 (FLM buổi 3): dựng mô hình xác suất từ không gian mẫu và quy tắc đếm.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-1-3-sinh-du-lieu">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Học sâu sau MAS291: Statistics &amp; Data Science — Bài 1.3 (Sinh dữ liệu &amp; thiên lệch lấy mẫu)</span><span class="lc-sub">Đi sâu vào cách dữ liệu được sinh ra, thiên lệch chọn mẫu và thiên lệch sống sót trong thực tế.</span></span>
</a>
</div>
`,
    },
  ],
};
