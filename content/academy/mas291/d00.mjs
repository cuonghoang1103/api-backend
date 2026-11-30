/**
 * MAS291 — chương 0 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-11-29T23:24.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 0,
  lessons: [
    {
      title: "0.3 — Start here: what probability & statistics are for, how MAS291 works & study plan|||0.3 — Bắt đầu tại đây: xác suất thống kê để làm gì, cách học MAS291 và lộ trình",
      slug: "mas291-d0-3-bat-dau-tai-day",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Bức tranh toàn cảnh MAS291: xác suất thống kê là gì, lịch sử, ứng dụng thật, cách học 60 buổi, cấu trúc điểm, chạy Python đầu tiên và chọn đề tài Computer Project.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Section 0 · Lesson 0.3 · Start here</span>
<h2>Before your first formula: what probability and statistics are for, how MAS291 works, and your study plan</h2>
<p class="lead">Welcome to MAS291 — Statistics &amp; Probability. If you are taking this subject for the first time, feel uneasy around Greek symbols, or worry about 50 English multiple-choice questions in 60 minutes, you are in the right place. Lessons <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-gioi-thieu">0.1</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-dieu-kien-qua-mon">0.2</a> gave you the quick overview; this guide goes deeper so you know <em>what</em> probability and statistics really are, <em>why</em> software engineers and data teams rely on them every day, <em>how</em> to study across 60 class sessions, and <em>how</em> to verify every single calculation with Python from day one.</p>

<h3>1. What probability is, what statistics is — and how a 1654 gambling letter started it all</h3>
<p>Forget dry textbook wording for a minute. Almost every question you will meet in MAS291 travels along a single two-way road between two worlds: the <strong>population</strong> (the complete group or underlying mechanism — every request your server will ever handle, every resistor a factory produces, or the true fairness of a coin) and the <strong>sample</strong> (the smaller slice of data you actually observe — 50 logged requests, 20 tested resistors, or 100 coin flips).</p>
<ul>
  <li><strong>Probability</strong> walks <em>forward</em>, from the known mechanism to the data (deductive reasoning). Example: you <em>know</em> a coin is fair (50% Heads), and you ask, "If I flip it 10 times, what is the chance of seeing at least 7 Heads?"</li>
  <li><strong>Statistics</strong> walks <em>backward</em>, from observed data to the unknown mechanism (inductive reasoning). Example: you flip a coin 100 times and see 68 Heads, and you ask, "Is this strong enough evidence to conclude the coin is biased, or could a fair coin do this by luck?"</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">World 1</span><span class="lz-t">Population &amp; rules</span><span class="lz-d">The full system with unknown true parameters (μ, σ, p) or known probability laws.</span></div>
  <div class="lz-step"><span class="lz-k">Probability →</span><span class="lz-t">Deductive step</span><span class="lz-d">Assume the rules are known; predict how likely each sample outcome is (Web Ch 2–4 = Montgomery Ch 2–4).</span></div>
  <div class="lz-step"><span class="lz-k">World 2</span><span class="lz-t">Observed sample</span><span class="lz-d">The real numbers you actually collect and summarise with sample statistics (x̄, s, p̂) (Web Ch 5–6 = Montgomery Ch 6–7).</span></div>
  <div class="lz-step"><span class="lz-k">← Statistics</span><span class="lz-t">Inductive inference</span><span class="lz-d">Use the sample to estimate parameters, test claims, and fit models about the population (Web Ch 7–10 = Montgomery Ch 8–11).</span></div>
</div>
<p>Think of an everyday campus picture: suppose the canteen makes a huge pot of soup. Tasting one spoonful and guessing whether the whole pot is salty enough is <strong>statistics</strong> (sample → population). Knowing the chef poured exactly two spoons of salt into a small pot and predicting whether a random spoonful will taste salty is <strong>probability</strong> (population → sample). Notice how the two directions depend on each other: you cannot judge whether 68 Heads out of 100 is surprising (statistics) until you can compute how often a fair coin produces 68 or more Heads (probability). That is why MAS291 teaches probability in the first half and statistical inference in the second half.</p>
<p>These ideas did not drop out of the sky as exam formulas. Every chapter in your textbook carries the fingerprints of real people solving real puzzles over nearly four centuries:</p>
<table>
  <thead>
    <tr><th>Year</th><th>Who</th><th>What happened (verified milestone)</th><th>Where you meet it in MAS291</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1654</strong></td><td>Blaise Pascal &amp; Pierre de Fermat</td><td>Exchanged letters solving the <em>"problem of points"</em> — how to divide the stakes fairly when a gambling game is interrupted mid-play. Widely marked as the birth of modern probability theory.</td><td>Web Ch 2 / Montgomery Ch 2 (Probability &amp; counting)</td></tr>
    <tr><td><strong>1713</strong></td><td>Jacob Bernoulli</td><td><em>Ars Conjectandi</em> published posthumously, proving the first <strong>Law of Large Numbers</strong>: as repetitions grow, relative frequency settles toward true probability.</td><td>Web Ch 2 / Montgomery Ch 2 &amp; Python demo below</td></tr>
    <tr><td><strong>1733</strong></td><td>Abraham de Moivre</td><td>Showed that binomial probabilities for large sample sizes can be approximated by a smooth bell-shaped curve.</td><td>Web Ch 4 / Montgomery Ch 4 (Normal approximation)</td></tr>
    <tr><td><strong>1763</strong></td><td>Thomas Bayes (published by Richard Price)</td><td>Presented the essay laying the foundation for updating probabilities when new evidence arrives.</td><td>Web Ch 2 / Montgomery Ch 2 (Bayes&#39; theorem)</td></tr>
    <tr><td><strong>1805 / 1809</strong></td><td>Adrien-Marie Legendre &amp; Carl Friedrich Gauss</td><td>Legendre published the method of <strong>least squares</strong> (1805); Gauss (1809) linked least squares to the <strong>normal (Gaussian) distribution</strong> while analysing measurement errors.</td><td>Web Ch 4 (Montgomery Ch 4) &amp; Web Ch 10 (Montgomery Ch 11)</td></tr>
    <tr><td><strong>1886</strong></td><td>Francis Galton</td><td>Studied heights of parents and children and coined the phrase <em>"regression towards mediocrity"</em> — the origin of the term <strong>regression</strong>.</td><td>Web Ch 10 / Montgomery Ch 11 (Regression &amp; correlation)</td></tr>
    <tr><td><strong>1908</strong></td><td>William Sealy Gosset ("Student")</td><td>Working at the Guinness brewery, he published the <strong>t-distribution</strong> under the pen name <em>Student</em> to handle small samples when σ is unknown.</td><td>Web Ch 7–9 / Montgomery Ch 8–10 (t-intervals &amp; t-tests)</td></tr>
    <tr><td><strong>1925</strong></td><td>Ronald A. Fisher</td><td>Published <em>Statistical Methods for Research Workers</em>, shaping experimental design, significance testing, and modern statistical practice.</td><td>Web Ch 1, 8 &amp; 10 (Montgomery Ch 1, 9 &amp; 11)</td></tr>
    <tr><td><strong>1933</strong></td><td>Jerzy Neyman &amp; Egon Pearson</td><td>Published the formal theory of <strong>hypothesis testing</strong> (Neyman–Pearson lemma), defining Type I error, Type II error, and statistical power.</td><td>Web Ch 8 / Montgomery Ch 9 (Hypothesis testing)</td></tr>
    <tr><td><strong>1973 / 1977</strong></td><td>Francis Anscombe &amp; John Tukey</td><td>Anscombe (1973) published <em>Anscombe&#39;s quartet</em> (four very different datasets with nearly identical summary stats); Tukey (1977) popularised the <strong>box plot</strong> in <em>Exploratory Data Analysis</em>.</td><td>Web Ch 5 (Montgomery Ch 6) &amp; Web Ch 10 (Montgomery Ch 11)</td></tr>
  </tbody>
</table>

<h3>2. How Probability, Statistics, MAD101, and Data Science / ML fit together — and what background you need</h3>
<p>Students often confuse four closely related subjects because they share vocabulary. Picture them as a four-layer stack rather than four competing topics:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Data Science &amp; ML</span><span class="lz-v">Applies probability and statistics at scale with code: online A/B experiments, predictive models, anomaly detection, and dashboards.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Statistics (Web Ch 1, 5–10 / Montgomery Ch 1, 6–11)</span><span class="lz-v">Collects real data, summarises variation, builds confidence intervals, runs hypothesis tests, and fits regression lines.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Probability (Web Ch 2–4 / Montgomery Ch 2–4)</span><span class="lz-v">Models randomness mathematically: events, conditional probability, Bayes&#39; rule, discrete and continuous distributions.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Math tools (MAE101 &amp; MAD101)</span><span class="lz-v">Calculus (integrals for continuous areas, derivatives for optimisation) and discrete math (sets, logic, permutations, combinations).</span></div>
</div>
<table>
  <thead>
    <tr><th>Area</th><th>Core question</th><th>Signature tools</th><th>Where on this site</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>MAD101</strong> (Discrete Math)</td><td>How many valid ways or states exist?</td><td>Sets, logic, permutations, combinations C(n, k)</td><td><a href="/academy/courses/discrete-mathematics">Academy MAD101</a></td></tr>
    <tr><td><strong>Probability</strong></td><td>Given a random rule, how likely is event A?</td><td>Axioms, Bayes, Binomial, Poisson, Normal, Exponential</td><td>MAS291 Web Ch 2–4 (Montgomery Ch 2–4)</td></tr>
    <tr><td><strong>Statistics</strong></td><td>Given observed data, what can we conclude about the population?</td><td>Mean, variance, CLT, confidence intervals, z/t-tests, OLS regression</td><td>MAS291 Web Ch 1, 5–10 (Montgomery Ch 1, 6–11)</td></tr>
    <tr><td><strong>Data Science &amp; ML</strong></td><td>How do we test products, explain patterns, or predict outcomes in software?</td><td>Python, pandas, A/B testing, causal inference, scikit-learn</td><td><a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-0-8-bat-dau-tai-day">Statistics &amp; Data Science</a> · <a href="/courses/machine-learning/learn?lessonSlug=ml-0-8-bat-dau-tai-day">Machine Learning</a></td></tr>
  </tbody>
</table>
<p><em>Preview terms — no need to master these today:</em> <strong>p̂</strong> ("p-hat") = sample proportion, <strong>CLT</strong> = Central Limit Theorem, <strong>OLS</strong> = Ordinary Least Squares, <strong>P-value</strong> = probability measure used to judge evidence in a hypothesis test, and <strong>box plot</strong> = compact chart displaying spread and outliers. Every one of them is taught from scratch in later chapters.</p>
<p><strong>What prerequisites do you actually need before Web Ch 1 (Montgomery Ch 1)?</strong></p>
<ul>
  <li><strong>MAE101 (or MAC101) — official FLM prerequisite:</strong> you mainly need basic <strong>single-variable integration</strong> (for Web Ch 4 / Montgomery Ch 4, where continuous probabilities equal areas under a density curve f(x)) and basic <strong>derivatives</strong> (to see why f(x) = F&#39;(x) and how least squares minimises squared error). Review if needed at <a href="/academy/courses/mathematics-for-engineering">MAE101 Mathematics for Engineering</a>.</li>
  <li><strong>Basic counting:</strong> multiplication rule, permutations, and combinations C(n, k) = n! / (k!(n − k)!) — from high school and <a href="/academy/courses/discrete-mathematics">MAD101</a>. Even if you are rusty, Lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">2.3</a> rebuilds every counting rule from scratch.</li>
  <li><strong>Basic Python (helpful, not a barrier):</strong> every lesson uses short standard-library Python scripts (no numpy or pandas required) so you can check hand calculations immediately. If you are brand new to Python, skim <a href="/courses/python/learn?lessonSlug=py-0-8-bat-dau-tai-day">Python — Start here</a>.</li>
  <li><strong>Reading math symbols &amp; English exam cues:</strong> Greek letters are just shorthand labels. Read them aloud in plain words from day one: <strong>Σ</strong> ("sigma" — add everything up), <strong>μ</strong> ("mu" — true population mean), <strong>σ</strong> ("sigma" — true population standard deviation), <strong>x̄</strong> ("x-bar" — sample mean), <strong>s²</strong> (sample variance), <strong>α</strong> ("alpha" — significance level / tail area), and <strong>Φ(z)</strong> ("phi of z" — cumulative area to the left of z on the standard normal curve).</li>
</ul>
<p>Because FPTU Progress Tests and Final Exams are written in English, learn to spot <strong>signal phrases</strong> right away — they tell you which formula to pick:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">"at least one" / "at most k"</span><span class="v">Usually signals the complement rule P(A&#39;) = 1 − P(A) or cumulative probability P(X ≤ k).</span></div>
  <div class="kv"><span class="k">"without replacement"</span><span class="v">Probabilities change after each draw: conditional probability or the hypergeometric distribution (Web Ch 2–3 / Montgomery Ch 2–3).</span></div>
  <div class="kv"><span class="k">"mutually exclusive" vs "independent"</span><span class="v">Two completely different ideas! Mutually exclusive means P(A ∩ B) = 0; independent means P(A ∩ B) = P(A)·P(B).</span></div>
  <div class="kv"><span class="k">"is it reasonable to conclude…?" / "significant evidence"</span><span class="v">Signals a hypothesis test (Web Ch 8–9 / Montgomery Ch 9–10): set H<sub>0</sub> and H<sub>1</sub>, compute test statistic or P-value, compare with α.</span></div>
</div>

<h3>3. What you can do after MAS291 — and where real large-scale systems use statistics</h3>
<p>MAS291 is not a box to tick before graduation. As a Software Engineering student building Node.js/Java backends, preparing for SWP391, and heading into OJT, statistical thinking shows up directly in engineering work:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Evaluating A/B tests</span><span class="v">When a product team changes a checkout button and sees conversion move from 4.1% to 4.6% (hypothetical), a two-proportion test (Web Ch 9 / Montgomery Ch 10) tells you whether the lift is real or random noise.</span></div>
  <div class="kv"><span class="k">Measuring API latency &amp; SLA</span><span class="v">On a live backend like cuongthai.com (hypothetical data), one slow 218 ms query pulls up the average while the median and percentiles show what typical users experience.</span></div>
  <div class="kv"><span class="k">QA, load testing &amp; log analysis</span><span class="v">Modelling hourly 5xx server errors with a Poisson distribution (Web Ch 3 / Montgomery Ch 3), spotting outlier response times with box plots (Web Ch 5 / Montgomery Ch 6), and planning load tests (<a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</span></div>
  <div class="kv"><span class="k">System reliability</span><span class="v">Computing uptime of series and parallel redundant servers using independence rules (Web Ch 2 / Montgomery Ch 2), and monitoring trends over time (<a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>).</span></div>
  <div class="kv"><span class="k">Data Analyst, Data Science &amp; ML</span><span class="v">Every ML loss function, cross-validation score, confidence interval, and regression model stands directly on MAS291 foundations.</span></div>
  <div class="kv"><span class="k">Passing PT &amp; FE with real understanding</span><span class="v">Instead of memorising 40 formulas blindly, you recognise the pattern in the wording, pick the right model, and sanity-check every answer.</span></div>
</div>
<p><strong>Where do real large-scale organisations depend on this?</strong></p>
<ul>
  <li><strong>Online Controlled Experiments (A/B testing) at major tech platforms:</strong> Large engineering organisations including Microsoft, Google, Amazon, Netflix, and LinkedIn run continuous controlled experiments to evaluate UI changes, search ranking tweaks, and backend optimisations before rolling them out to everyone. The engineering and statistical foundations of these systems are documented in Ron Kohavi, Diane Tang, and Ya Xu&#39;s <em>Trustworthy Online Controlled Experiments</em> (Cambridge University Press, 2020) — and explored deeply after MAS291 in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">Statistics &amp; Data Science Lesson 8.1</a>.</li>
  <li><strong>Small-sample inference in practice:</strong> William Sealy Gosset worked at the Guinness brewery and published the <strong>t-distribution</strong> (1908) under the pen name <em>Student</em> to handle small samples when σ is unknown — a method still relied on in engineering experiments, hardware tests, and software benchmarks whenever collecting large samples is costly.</li>
  <li><strong>Statistical Process Control (SPC) and quality engineering in manufacturing:</strong> Across semiconductor fabrication, automotive assembly, and pharmaceutical manufacturing, engineers use control charts, acceptance sampling, confidence intervals, and hypothesis testing to monitor production processes and keep defect rates within limits. The U.S. National Institute of Standards and Technology documents these industrial methods publicly in the <strong>NIST/SEMATECH e-Handbook of Statistical Methods</strong> (linked at the bottom of this lesson), and your textbook by Montgomery &amp; Runger is built around real engineering quality problems.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — how statistics gets weaponised in misleading reports (the adversarial angle).</strong> Bad actors — or careless teams chasing a KPI bonus — can make weak results look impressive without inventing a single raw number. Common tricks include <em>cherry-picking</em> only a favourable week of traffic, <em>p-hacking</em> (running dozens of hypothesis tests and reporting only the one that happened to dip below 0.05), cutting off the y-axis on a chart to exaggerate a tiny difference, or quoting only the <em>mean</em> when a few extreme outliers distort it. Learning MAS291 is your bullshit detector: whenever someone flashes a single headline average or a dramatic bar chart in a meeting, you will immediately ask for the sample size n, the spread (standard deviation or IQR), and whether the difference is statistically significant.</p></div>

<h3>4. Your learning map, the 60-session FLM schedule, and the Montgomery chapter mapping</h3>
<p>Here is where MAS291 sits in your full university and career journey:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Prerequisites &amp; companions</div><div class="lz-nsub"><a href="/academy/courses/mathematics-for-engineering">MAE101</a> (integrals &amp; derivatives) · <a href="/academy/courses/discrete-mathematics">MAD101</a> (counting &amp; sets) · <a href="/academy/courses/introduction-to-databases">DBI202</a> (structured data)</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">MAS291 Stage 1 (Sessions 1–18 → PT1)</div><div class="lz-nsub">Montgomery Ch 1–3 (Web Ch 1–3): statistical thinking, probability, Bayes, discrete distributions · Assignment 1 · Progress Test 1 at Session 18.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">MAS291 Stage 2 (Sessions 19–34 → PT2)</div><div class="lz-nsub">Montgomery Ch 4, 6, 7 (Web Ch 4–6): continuous distributions, Normal &amp; Exponential, descriptive statistics, sampling distributions &amp; CLT · Assignment 2 · Progress Test 2 at Session 34.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">MAS291 Stage 3 (Sessions 35–60 → Project, PT3 &amp; FE)</div><div class="lz-nsub">Montgomery Ch 8–11 (Web Ch 7–10): confidence intervals, hypothesis tests, two-sample inference, simple linear regression &amp; correlation · Computer Project defence (Sessions 57–59) · PT3 (Session 60) · Final Exam.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">After MAS291 — go deeper for work</div><div class="lz-nsub"><a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-0-8-bat-dau-tai-day">Statistics &amp; Data Science</a> · <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien">Math for ML</a> · <a href="/courses/machine-learning/learn?lessonSlug=ml-0-8-bat-dau-tai-day">Machine Learning</a></div></div></div>
</div>
<p><strong>Important book-to-website chapter mapping:</strong> Montgomery &amp; Runger&#39;s Chapter 5 (joint probability distributions) is skipped in FPTU&#39;s FLM syllabus (sylID 13136). Because of that, <strong>from Web Ch 5 onward, the website chapter number is shifted by 1 compared to Montgomery Ch 6–11</strong>. Bookmark this table so you never open the wrong chapter in Montgomery:</p>
<table>
  <thead>
    <tr><th>Website chapter</th><th>Montgomery &amp; Runger (FLM sections)</th><th>FLM sessions</th><th>CLO &amp; Exam</th></tr>
  </thead>
  <tbody>
    <tr><td>Web Ch 1 · Role of statistics &amp; data</td><td>Montgomery Ch 1 (1.1–1.4)</td><td>Sessions 1–2</td><td>CLO1 · PT1</td></tr>
    <tr><td>Web Ch 2 · Probability</td><td>Montgomery Ch 2 (2.1–2.8)</td><td>Sessions 3–8</td><td>CLO2 · PT1</td></tr>
    <tr><td>Web Ch 3 · Discrete distributions</td><td>Montgomery Ch 3 (3.1–3.9)</td><td>Sessions 9–16 (+ review 17, PT1 18)</td><td>CLO3 · PT1</td></tr>
    <tr><td>Web Ch 4 · Continuous distributions</td><td>Montgomery Ch 4 (4.1–4.8)</td><td>Sessions 19–26</td><td>CLO4 · PT2</td></tr>
    <tr><td><strong>Web Ch 5</strong> · Descriptive statistics</td><td><strong>Montgomery Ch 6</strong> (6.1–6.5)</td><td>Sessions 27–30</td><td>CLO5 · PT2</td></tr>
    <tr><td><strong>Web Ch 6</strong> · Sampling distributions &amp; CLT</td><td><strong>Montgomery Ch 7</strong> (7.1–7.2)</td><td>Sessions 31–32 (+ review 33, PT2 34)</td><td>CLO6 · PT2</td></tr>
    <tr><td><strong>Web Ch 7</strong> · Confidence intervals</td><td><strong>Montgomery Ch 8</strong> (8.1, 8.2, 8.4)</td><td>Sessions 35–40</td><td>CLO7 · PT3</td></tr>
    <tr><td><strong>Web Ch 8</strong> · Hypothesis testing</td><td><strong>Montgomery Ch 9</strong> (9.1, 9.2, 9.3, 9.5)</td><td>Sessions 41–46</td><td>CLO8 · PT3</td></tr>
    <tr><td><strong>Web Ch 9</strong> · Two-sample inference</td><td><strong>Montgomery Ch 10</strong> (10.1, 10.2, 10.6)</td><td>Sessions 47–50</td><td>CLO7–8 · PT3</td></tr>
    <tr><td><strong>Web Ch 10</strong> · Regression &amp; correlation</td><td><strong>Montgomery Ch 11</strong> (11.1–11.4, 11.8)</td><td>Sessions 51–56</td><td>CLO9 · PT3</td></tr>
    <tr><td>Computer Project &amp; PT3</td><td>Software analysis (LO7–LO9)</td><td>Sessions 57–60</td><td>Project (15%) · PT3</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Sections NOT in the FLM syllabus:</strong> Montgomery <strong>8.3</strong> (CI for variance), <strong>9.4</strong> (hypothesis test for variance), <strong>10.3–10.5</strong> (nonparametric / paired / two-variance tests — note that Lesson <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">9.3 on paired samples</a> is kept on this site as extra reference), and <strong>11.5–11.7</strong>. Focus your exam preparation on the listed FLM sections first.</div>
<p><strong>How to study 60 sessions effectively (150 total hours = 45h in class + 1h FE + 104h self-study):</strong></p>
<ol>
  <li><strong>Before class (15 minutes):</strong> read the matching lesson on this site (starting from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">Lesson 1.2</a>) to get the intuition and English vocabulary first.</li>
  <li><strong>In class:</strong> attend at least 80% of sessions, note how your lecturer sets up word problems, and ask right away whenever a symbol or rounding convention looks unclear.</li>
  <li><strong>After class (30–45 minutes):</strong> read the matching numbered section in Montgomery &amp; Runger, solve 3–5 end-of-section problems <em>by hand on paper</em>, and verify every answer with Python.</li>
  <li><strong>Before each PT and FE:</strong> complete the chapter lab + 8-question quiz, then practise under timed conditions in the <a href="/exam?course=MAS291">MAS291 Exam Room</a> (and use our strategy guides in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-5-cach-lam-pt">Lesson R.5</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">Lesson R.6</a>).</li>
</ol>

<h3>5. Grading structure, passing rules — and checking them with Python</h3>
<p>According to the official FPTU FLM syllabus (sylID 13136, Decision 932/QĐ-ĐHFPT dated 22/08/2025), MAS291 is a 3-credit course graded on a 10-point scale across four components <em>(chapter numbers in the syllabus follow Montgomery &amp; Runger; equivalent website chapters are shown alongside)</em>:</p>
<table>
  <thead>
    <tr><th>Component</th><th>Weight</th><th>Format &amp; coverage</th><th>Passing floor</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>3 Progress Tests</strong></td><td><strong>30%</strong></td><td>15 questions / 30 min each (MC or suitable format). PT1: Montgomery Ch 1–3 (= Web Ch 1–3, Session 18) · PT2: Montgomery Ch 4, 6, 7 (= Web Ch 4–6, Session 34) · PT3: Montgomery Ch 8–11 (= Web Ch 7–10, Session 60).</td><td>&gt; 0</td></tr>
    <tr><td><strong>2 Assignments</strong></td><td><strong>20%</strong></td><td>Ass 1: Montgomery Ch 1–3 (= Web Ch 1–3) · Ass 2: Montgomery Ch 4, 6, 7 (= Web Ch 4–6). Take-home work ≤ 50% of score; in-class component (presentation / written / problem-solving) ≥ 50%.</td><td>&gt; 0</td></tr>
    <tr><td><strong>1 Computer Project</strong></td><td><strong>15%</strong></td><td>Group project covering Montgomery Ch 8–11 (= Web Ch 7–10, LO7–LO9): collect secondary data, form questions, run statistical inference with software, defend in Sessions 57–59. Product ≤ 50%; presentation &amp; Q&amp;A ≥ 50%.</td><td>&gt; 0</td></tr>
    <tr><td><strong>Final Exam (FE)</strong></td><td><strong>35%</strong></td><td>60 minutes, 50 computer-gradable questions across all chapters (3–10 Qs/chapter), &gt; 70% new questions each term, ~10% ABET a2 application questions.</td><td><strong>≥ 4.0</strong></td></tr>
  </tbody>
</table>
<div class="formula"><span class="lbl">MAS291 Final Result (10-point scale)</span>Total = 0.30 · PT + 0.20 · Ass + 0.15 · Proj + 0.35 · FE</div>
<div class="callout ok"><strong>All four passing conditions (must satisfy EVERY ONE):</strong> (1) Attendance <strong>≥ 80%</strong> of class hours to be eligible for FE · (2) Every assessment component <strong>&gt; 0</strong> · (3) Final Exam <strong>≥ 4.0</strong> · (4) Final Result (Total) <strong>≥ 5.0</strong>.</div>
<p>Let us run a small Python script to test four realistic student scenarios so you see how unforgiving a single missed rule can be:</p>
<pre><code class="language-python">def eval_mas291(name, pt, ass, proj, fe, attendance):
    total = 0.30 * pt + 0.20 * ass + 0.15 * proj + 0.35 * fe
    if attendance &lt; 80:
        status = "FAIL (attendance &lt; 80%)"
    elif min(pt, ass, proj, fe) &lt;= 0:
        status = "FAIL (component = 0)"
    elif fe &lt; 4.0:
        status = "FAIL (FE &lt; 4.0)"
    elif total &lt; 5.0:
        status = "FAIL (Total &lt; 5.0)"
    else:
        status = "PASS"
    print(f"{name:&lt;14s} | Total = {total:.2f} | FE = {fe:.1f} | Att = {attendance}% -&gt; {status}")

cases = [
    ("Case A steady", 7.5, 8.0, 8.4, 6.8, 92),
    ("Case B low FE", 9.0, 9.0, 9.0, 3.8, 95),
    ("Case C zero",   8.0, 0.0, 8.0, 7.0, 90),
    ("Case D absent", 8.0, 8.0, 8.0, 7.0, 75),
]

for row in cases:
    eval_mas291(*row)</code></pre>
<div class="out">Case A steady  | Total = 7.49 | FE = 6.8 | Att = 92% -&gt; PASS
Case B low FE  | Total = 7.18 | FE = 3.8 | Att = 95% -&gt; FAIL (FE &lt; 4.0)
Case C zero    | Total = 6.05 | FE = 7.0 | Att = 90% -&gt; FAIL (component = 0)
Case D absent  | Total = 7.65 | FE = 7.0 | Att = 75% -&gt; FAIL (attendance &lt; 80%)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking "my coursework is 9.0 so I can coast on the Final Exam."</strong> Look at Case B above: 9.0 on every coursework component still gives a 7.18 total, yet a 3.8 on FE fails the entire course. Likewise, Case C gets 6.05 overall but fails because one component is 0, and Case D gets banned from sitting FE due to attendance below 80%. Keep every column alive and aim for at least 6.0+ on timed FE mocks.</p></div>

<h3>6. Your MAS291 toolkit: handheld calculator, z/t tables, and Python&#39;s built-in <code>statistics</code></h3>
<p>Throughout this course you will use three tools for three different jobs:</p>
<ul>
  <li><strong>Handheld scientific calculator (for exams):</strong> Learn three features early: <strong>STAT mode</strong> (enter a small list of numbers to read x̄, sample standard deviation s, Σx, and Σx² directly without tedious arithmetic), the <strong>combination key</strong> (<code>nCr</code>), and <strong>memory registers</strong> (storing intermediate decimals so you do not round too early). Always ask your lecturer which calculator models and printed tables are permitted in your specific PT and FE room — the FLM syllabus leaves exam-room materials to the lecturer/exam board.</li>
  <li><strong>Statistical tables (z-table and t-table, Montgomery convention):</strong> In Montgomery &amp; Runger&#39;s appendix, the standard normal table gives the <em>left-tail cumulative area</em> <strong>Φ(z) = P(Z ≤ z)</strong> (for instance, Φ(1.96) = 0.9750). Meanwhile, critical-value symbols <strong>z<sub>α</sub></strong> and <strong>t<sub>α,ν</sub></strong> mark the point with area <strong>α in the right tail</strong> (for example, z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960, z<sub>0.005</sub> = 2.576, and t<sub>0.025, 9</sub> = 2.262 with degrees of freedom ν = n − 1 = 10 − 1 = 9 — meaning that for a sample of size n = 10, once the sample mean x̄ is fixed, only 9 observations are free to vary; you will study this in detail in Web Ch 7 / Montgomery Ch 8).</li>
  <li><strong>Python 3 standard library (for self-study, verification &amp; Computer Project):</strong> You do <em>not</em> need to install numpy, scipy, or pandas to learn MAS291. Python 3 ships with <code>statistics</code> (<code>mean</code>, <code>median</code>, <code>variance</code>, <code>stdev</code>, <code>NormalDist</code>), <code>math</code> (<code>comb</code>, <code>factorial</code>, <code>exp</code>, <code>sqrt</code>), and <code>random</code>. For Student&#39;s t and χ² distributions, this course also provides a tiny pure-Python helper <code>tk.py</code> verified to match Montgomery&#39;s tables to 3 decimal places.</li>
</ul>
<p>Before running the demo, preview one formula you will meet again in Web Ch 5 (Montgomery Ch 6) — the <strong>sample variance</strong> — because it hides the single most common software trap:</p>
<div class="formula"><span class="lbl">Sample variance (Montgomery 6.1 — divides by n − 1)</span>s² = Σ (x<sub>i</sub> − x̄)² / (n − 1)</div>
<p>Suppose we inspect a <strong>hypothetical sample</strong> of 10 API response times (in milliseconds) from <code>cuongthai.com</code>, where 9 requests sit around 118–135 ms and 1 slow outlier spikes to 218 ms. Run this script to see what <code>statistics</code> and <code>tk.py</code> compute:</p>
<pre><code class="language-python">import statistics
from tk import z_cdf, z_ppf, t_ppf

# Hypothetical sample of 10 API response times in ms (one outlier = 218)
times = [118, 124, 130, 127, 135, 122, 129, 131, 126, 218]

n = len(times)
x_bar = statistics.mean(times)
med = statistics.median(times)
s2 = statistics.variance(times)      # sample variance: divides by (n - 1)
s = statistics.stdev(times)          # sample std dev
pop_v = statistics.pvariance(times)  # population variance: divides by n

print(f"n = {n}")
print(f"mean (x_bar)              = {x_bar:.4f} ms")
print(f"median                    = {med:.4f} ms")
print(f"sample variance s^2 (n-1) = {s2:.4f} ms^2")
print(f"sample stdev s            = {s:.4f} ms")
print(f"pop variance (div by n)   = {pop_v:.4f} ms^2")
print("---")
print(f"Phi(1.96) = P(Z &lt;= 1.96)  = {z_cdf(1.96):.4f}")
print(f"z_0.05  = z_ppf(0.95)     = {z_ppf(0.95):.3f}")
print(f"z_0.025 = z_ppf(0.975)    = {z_ppf(0.975):.3f}")
print(f"z_0.005 = z_ppf(0.995)    = {z_ppf(0.995):.3f}")
print(f"t_0.025, df=9             = {t_ppf(0.975, 9):.3f}")</code></pre>
<div class="out">n = 10
mean (x_bar)              = 136.0000 ms
median                    = 128.0000 ms
sample variance s^2 (n-1) = 853.3333 ms^2
sample stdev s            = 29.2119 ms
pop variance (div by n)   = 768.0000 ms^2
---
Phi(1.96) = P(Z &lt;= 1.96)  = 0.9750
z_0.05  = z_ppf(0.95)     = 1.645
z_0.025 = z_ppf(0.975)    = 1.960
z_0.005 = z_ppf(0.995)    = 2.576
t_0.025, df=9             = 2.262</div>
<p>Notice two immediate insights from those numbers: first, that single 218 ms spike dragged the mean up to <strong>136.0000 ms</strong> (higher than 9 out of 10 actual requests!), whereas the median stayed calm at <strong>128.0000 ms</strong>. Second, dividing by n − 1 = 9 gives <code>853.3333</code>, whereas dividing by n = 10 gives <code>768.0000</code> — a completely different number!</p>
<p><strong>Why does sample variance divide by n − 1 instead of n?</strong> In real data we do not know the true population mean μ, so we plug in the sample mean x̄ instead. Because x̄ is computed from those same observations, it sits slightly closer to the sample than the true μ does, making the squared deviations Σ(x<sub>i</sub> − x̄)² slightly smaller on average than Σ(x<sub>i</sub> − μ)². Dividing by the smaller denominator <strong>n − 1</strong> compensates for that underestimation — just as dividing by n − 1 = 9 here lifts the variance from <code>768.0000</code> up to <code>853.3333</code>. As an intuitive check, a sample of <strong>n = 1</strong> data point gives you zero information about spread, and dividing by n − 1 = 0 properly tells you the spread is undefined rather than misleadingly returning 0.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — dividing by n instead of n − 1, or reading the wrong tail in a table.</strong> On a calculator, <code>σx</code> divides by n while <code>sx</code> divides by n − 1; in Python, <code>pvariance</code> divides by n while <code>variance</code> divides by n − 1. Exam problems asking for <em>sample</em> variance or <em>sample</em> standard deviation always use n − 1 (and often put the divide-by-n value as a distractor choice!). Similarly, when looking up a two-sided 95% confidence interval, α = 0.05 is split into two tails of 0.025 each, so you need z<sub>0.025</sub> = 1.960 (at cumulative area 0.975), not z<sub>0.05</sub> = 1.645.</p></div>

<h3>7. Your first intuitive simulation in Python: flipping a coin 100,000 times</h3>
<p>When someone says "a fair coin has probability 1/2 = 0.5 of landing Heads", what does that mean in real life? It does <em>not</em> mean that 10 flips must give exactly 5 Heads. It means that as you repeat the experiment more and more times, the <strong>relative frequency</strong> of Heads settles closer and closer to 0.5 — Jacob Bernoulli&#39;s <strong>Law of Large Numbers</strong> (1713):</p>
<div class="formula"><span class="lbl">Relative frequency intuition (Law of Large Numbers)</span>f<sub>n</sub>(A) = k / n  →  P(A)   as   n → ∞</div>
<p>Here <code>n</code> is the total number of independent flips, and <code>k</code> is how many times event A (Heads) occurs. Save the code below as <code>coin_flip.py</code> and run it in your terminal:</p>
<pre><code class="language-bash"># macOS / Linux
python3 coin_flip.py

# Windows
py coin_flip.py</code></pre>
<pre><code class="language-python">import random

random.seed(42)

p = 0.5  # probability of Heads (try changing to 0.3 or 0.25)
checkpoints = [10, 50, 200, 1000, 10000, 100000]
heads = 0

print(f"n       | heads  | freq   | |freq - p| | bar (target = {p:.2f})")
print("--------+--------+--------+------------+--------------------")

for i in range(1, max(checkpoints) + 1):
    if random.random() &lt; p:
        heads += 1
    if i in checkpoints:
        freq = heads / i
        err = abs(freq - p)
        bar = "#" * round(freq * 40)
        print(f"{i:&lt;7d} | {heads:&lt;6d} | {freq:.4f} | {err:.4f}     | {bar}")</code></pre>
<div class="out">n       | heads  | freq   | |freq - p| | bar (target = 0.50)
--------+--------+--------+------------+--------------------
10      | 6      | 0.6000 | 0.1000     | ########################
50      | 25     | 0.5000 | 0.0000     | ####################
200     | 103    | 0.5150 | 0.0150     | #####################
1000    | 480    | 0.4800 | 0.0200     | ###################
10000   | 4990   | 0.4990 | 0.0010     | ####################
100000  | 49934  | 0.4993 | 0.0007     | ####################</div>
<p>Read every row carefully — this tiny table teaches two deep lessons at once:</p>
<ol>
  <li><strong>Small samples wobble wildly:</strong> at n = 10, a completely fair coin landed 60% Heads (error 0.1000). Even at n = 1,000, it drifted down to 0.4800. That is why concluding "this button is better" from 20 users is dangerous.</li>
  <li><strong>Large samples stabilise:</strong> by n = 10,000 and n = 100,000, the frequency locks tightly onto 0.4990 and 0.4993 — deviating by around 0.001 or less from the true 0.5000 (0.0010 at n = 10,000 and 0.0007 at n = 100,000), and the bar stays steady at 20 <code>#</code> characters.</li>
</ol>
<p><strong>What if…</strong> you remove <code>random.seed(42)</code> and run the script twice? The early rows (n = 10, 50) will change noticeably every run, yet n = 100,000 will always hover near 0.500. And what if you change <code>p = 0.5</code> to <code>p = 0.3</code> (modelling a 30% click rate)? Because the error column <code>|freq - p|</code> and header <code>target = {p:.2f}</code> both read from <code>p</code>, the table updates automatically: the frequency wobbles early and settles near 0.3000 with error shrinking toward 0 and the bar settling at 12 <code>#</code> characters. Setting a fixed <code>random.seed(42)</code> is a habit you should keep in every simulation so your results are reproducible.</p>

<h3>8. Your course-long Computer Project (15% of MAS291) — pick your topic now</h3>
<p>Remember from the FLM syllabus: the <strong>Computer Project</strong> is worth <strong>15%</strong> of your grade (presented and defended in Sessions 57–59, where presentation and Q&amp;A account for at least 50% of the project score). You collect <strong>secondary data</strong> (real pre-existing data from a public dataset, official report, or open data portal with a clear source citation), ask meaningful questions, and apply statistical inference from Web Ch 7–10 (Montgomery Ch 8–11: confidence intervals, hypothesis tests, two-sample comparisons, and simple linear regression) using statistical software (Excel + DDXL / Python / Maxima).</p>
<p>Instead of cramming the entire project in week 10, this course breaks it into <strong>Project Milestones</strong> at the end of every chapter — starting at <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-9-lab">Lesson 2.9 (Milestone 1)</a> through <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-7-lab">Lesson 10.7 (Milestone 9)</a>, plus the complete A–Z handbook in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Lesson A.2</a>. Choose one of the six suggested public datasets below — or propose your own:</p>
<table>
  <thead>
    <tr><th>#</th><th>Suggested secondary dataset topic</th><th>Key variables</th><th>Example statistical questions (Web Ch 5–10 / Montgomery Ch 6–11)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Web API response times</strong> (public benchmark or open server-log dataset with a cited source; if you want to use self-collected logs from your own app, ask your lecturer whether it is accepted)</td><td>Latency (ms), payload size (KB), endpoint version (v1 vs v2)</td><td>What is the 95% CI for mean latency? Does v2 reduce mean response time significantly? Does payload size linearly predict latency?</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Class or public exam scores</strong> (anonymised public dataset with a cited source)</td><td>Score (0–10), study hours, attendance %, cohort group</td><td>Is the average score significantly above 6.5? Do two cohorts differ in pass rate? How strongly do study hours correlate with score?</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Rental room prices / bus ticket fares</strong> (published public listings or official transport tables)</td><td>Monthly rent or fare (VND), floor area (m²) or distance (km), district/type</td><td>Compare mean rent between two areas near campus; build a regression line predicting rent from floor area.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Public educational video views</strong> (YouTube/platform public metadata dataset)</td><td>Views, video duration (min), likes, topic category</td><td>Detect outlier viral videos with box plots; test whether shorter videos have different average engagement; regress likes on views.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Monthly dormitory / household electricity usage</strong> (public utility or open energy dataset)</td><td>Monthly kWh, average monthly temperature (°C), season (hot vs cool)</td><td>Plot the time sequence for seasonality; test whether hot-season mean usage exceeds cool-season usage; model kWh vs temperature.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Public transit / bus waiting times</strong> (published open transit schedule/delay dataset with a cited source — do not time buses by hand as primary data unless you ask your lecturer whether it is accepted)</td><td>Waiting time (min), route number, time window (peak vs off-peak)</td><td>Estimate the 95% CI for average wait time; test if peak-hour waits are significantly longer than off-peak waits.</td></tr>
  </tbody>
</table>
<div class="callout ok"><strong>Custom topic option (bring your own secondary dataset):</strong> Have a public dataset you care about from Kaggle, national statistics portals, or GitHub open datasets? You can use it as long as it passes 4 checks: (1) real pre-existing secondary data with a clear public source citation (if you want to use self-collected logs from your own project, ask your lecturer first whether it is accepted), (2) at least 30 rows (observations), (3) at least 2 numeric variables plus 1 grouping category (e.g., before/after or Group A/B), and (4) at least 2 questions about a population that you can test with confidence intervals, hypothesis tests, and regression.<br><strong>Ready to commit? Register your capstone Computer Project topic today</strong> — pick one of the six topics above or write down your custom topic and public dataset source before you start Web Ch 1 (Montgomery Ch 1).</div>

<h3>🎯 What the exam asks</h3>
<p>MAS291 Progress Tests (15 Qs / 30 min) and Final Exams (50 Qs / 60 min) mix conceptual items with numerical problems rounded to <strong>4 decimal places</strong> (or 3 decimal places for z/t table values). Even from day one, two classic FE traps already show up repeatedly across the course — test yourself on both right now:</p>
<ol>
  <li><strong>FE-style Question 1 (Sample variance — n − 1 vs n trap):</strong> Find the <em>sample variance</em> s² of the sample <code>{4, 7, 5, 8, 6, 12}</code> (round to 4 decimal places).<br>
  A. 6.6667 &nbsp;&nbsp; B. <strong>8.0000</strong> &nbsp;&nbsp; C. 2.8284 &nbsp;&nbsp; D. 7.0000<br>
  <em>Answer:</em> <strong>B (8.0000)</strong>. Compute x̄ = 42 / 6 = 7, squared deviations = 9 + 0 + 4 + 1 + 1 + 25 = 40, then divide by n − 1 = 5 to get s² = 40 / 5 = <strong>8.0000</strong>. <em>Why distractors are tempting:</em> A (<code>6.6667 = 40 / 6</code>) is the classic trap of dividing by n instead of n − 1; C (<code>2.8284 = √8</code>) is the sample standard deviation s rather than variance s²; D (<code>7.0000</code>) is the sample mean x̄.</li>
  <li><strong>FE-style Question 2 (Critical value z<sub>α/2</sub> — one-tail vs two-tail trap):</strong> For a two-sided 95% confidence interval for a population mean with known σ (Montgomery convention), which standard normal critical value z<sub>α/2</sub> do you use?<br>
  A. 1.645 &nbsp;&nbsp; B. 2.262 &nbsp;&nbsp; C. <strong>1.960</strong> &nbsp;&nbsp; D. 2.576<br>
  <em>Answer:</em> <strong>C (1.960)</strong>. A 95% two-sided interval has total α = 1 − 0.95 = 0.05 split equally into two tails of α/2 = 0.025 each, so you look up z<sub>0.025</sub> (cumulative left-tail area Φ(z) = 0.975) = <strong>1.960</strong>. <em>Why distractors are tempting:</em> A (<code>1.645</code> = z<sub>0.05</sub>) is the #1 exam mistake — forgetting to divide α = 0.05 by 2; B (<code>2.262</code> = t<sub>0.025, 9</sub>) mixes up the t-table with the z-table; D (<code>2.576</code> = z<sub>0.005</sub>) is for 99%, not 95%.</li>
</ol>
<p>Verify both answers and every distractor in Python (<code>05-de-thi.py</code>):</p>
<pre><code class="language-python">import statistics
from tk import z_ppf, t_ppf

# Q1: Sample variance of {4, 7, 5, 8, 6, 12} vs divide-by-n distractor
sample = [4, 7, 5, 8, 6, 12]
x_bar = statistics.mean(sample)
ss = sum((x - x_bar) ** 2 for x in sample)
s2 = statistics.variance(sample)
s = statistics.stdev(sample)
pop_v = statistics.pvariance(sample)

print(f"Q1: x_bar = {x_bar:.4f}, sum_sq = {ss:.4f}")
print(f"Q1: s^2 (div n-1=5) = {s2:.4f}  |  distractor pop_var (div n=6) = {pop_v:.4f}  |  s = {s:.4f}")

# Q2: Two-sided 95% CI critical value z_{0.025} vs distractors
z_025 = z_ppf(0.975)
z_05 = z_ppf(0.95)
z_005 = z_ppf(0.995)
t_025_9 = t_ppf(0.975, 9)

print(f"Q2: z_0.025 (95% two-sided) = {z_025:.3f}  |  distractor z_0.05 = {z_05:.3f}")
print(f"Q2: other distractors: z_0.005 = {z_005:.3f}, t_0.025,9 = {t_025_9:.3f}")</code></pre>
<div class="out">Q1: x_bar = 7.0000, sum_sq = 40.0000
Q1: s^2 (div n-1=5) = 8.0000  |  distractor pop_var (div n=6) = 6.6667  |  s = 2.8284
Q2: z_0.025 (95% two-sided) = 1.960  |  distractor z_0.05 = 1.645
Q2: other distractors: z_0.005 = 2.576, t_0.025,9 = 2.262</div>
<div class="callout warn"><strong>Quick FE sanity checks:</strong> (1) Variance s² is always ≥ 0, and for any non-constant sample s² (divide by n − 1) is strictly larger than the divide-by-n value. (2) Memorise the three two-sided z-values early: 90% → <strong>1.645</strong>, 95% → <strong>1.960</strong>, 99% → <strong>2.576</strong>. Practise full timed drills in the <a href="/exam?course=MAS291">MAS291 Exam Room</a>.</div>

<h3>What interviewers will ask</h3>
<p>Even in Software Engineering, Backend, QA, and Data Analyst interviews (including OJT technical screens), interviewers love short statistical reasoning questions:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">"Should you report mean or median when data has outliers?"</span><span class="v"><strong>Short answer:</strong> Report the <strong>median</strong> to describe the typical case because outliers pull the mean heavily — as seen in our 10-request <code>cuongthai.com</code> (hypothetical) sample, one 218 ms spike pushed the mean to 136.0 ms (higher than 9 of 10 requests) while the median stayed at 128.0 ms. In production monitoring, pair median (p50) with upper percentiles (p95/p99) or mean so tail latency issues are never hidden.</span></div>
  <div class="kv"><span class="k">"Why does sample variance divide by n − 1 instead of n?"</span><span class="v"><strong>Short answer:</strong> Because we replace the unknown population mean μ with the sample mean x̄ calculated from the same data, squared deviations around x̄ are systematically smaller than around μ (1 degree of freedom is spent estimating x̄). Dividing by n − 1 corrects that downward bias so s² is an unbiased estimator of σ², and for n = 1 it cleanly flags that spread cannot be measured from a single point.</span></div>
</div>

<h3>★ Beyond the syllabus: Frequentist vs Bayesian statistics &amp; Bootstrap</h3>
<p><em>Note: This short section is outside the MAS291 syllabus and is not tested on PT or FE.</em></p>
<p>Everything in Montgomery &amp; Runger follows the <strong>Frequentist</strong> school of statistics: true parameters like μ or p are treated as fixed unknown constants, and probability describes long-run frequencies over repeated samples. In modern data science and AI, you will also meet two complementary approaches: <strong>Bayesian statistics</strong> (which starts from a prior probability distribution over parameters and updates it into a posterior distribution using Bayes&#39; theorem as data arrives) and the <strong>Bootstrap</strong> (which resamples your observed dataset thousands of times on a computer to estimate confidence intervals even when textbook formulas do not apply). Once you finish MAS291, you can explore both directly in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-7-4-tan-suat-vs-bayes">Statistics &amp; Data Science Lesson 7.4 (Frequentist vs Bayesian)</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Lesson 4.3 (Bootstrap)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Calculate by hand first (on paper):</strong> Suppose a student logs 6 hypothetical bus waiting times (in minutes): <code>[4, 7, 5, 8, 6, 12]</code>. Compute by hand: (a) the sample mean x̄, (b) the median, (c) the sample variance s² = Σ(x<sub>i</sub> − x̄)² / (n − 1) and sample standard deviation s, (d) the combination C(6, 3) = 6! / (3! · 3!), and (e) if a student has PT = 6.0, Ass = 7.0, Proj = 7.0, what FE score makes Total = 5.0 — and is that FE score enough to pass MAS291?</li>
  <li><strong>Verify with Python:</strong> Save the script below as <code>warmup_check.py</code>, run <code>python3 warmup_check.py</code> (Mac/Linux) or <code>py warmup_check.py</code> (Windows), and compare every number against your hand calculations.</li>
  <li><strong>Experiment with the coin simulation:</strong> Save <code>coin_flip.py</code> from Section 7, run it once as written, then change <code>p = 0.5</code> to <code>p = 0.25</code> and re-run to watch the frequency converge toward <code>0.2500</code>, <code>|freq - p|</code> shrink toward 0, and the header update to <code>target = 0.25</code>.</li>
  <li><strong>Lock in your Computer Project topic:</strong> Choose 1 of the 6 secondary-data topics in Section 8 (or define your custom topic with a public source) and write a 3-line note stating your dataset source and 2 questions you plan to test.</li>
</ol>
<p><strong>Worked step-by-step solution for (c) (check after doing it on paper):</strong><br>
Step 1 — Sample mean: x̄ = (4 + 7 + 5 + 8 + 6 + 12) / 6 = 42 / 6 = <strong>7</strong>.<br>
Step 2 — Deviations (x<sub>i</sub> − x̄): 4 − 7 = −3, 7 − 7 = 0, 5 − 7 = −2, 8 − 7 = 1, 6 − 7 = −1, 12 − 7 = 5 (sum = 0).<br>
Step 3 — Squared deviations (x<sub>i</sub> − x̄)²: 9, 0, 4, 1, 1, 25 → total Σ(x<sub>i</sub> − x̄)² = 9 + 0 + 4 + 1 + 1 + 25 = <strong>40</strong>.<br>
Step 4 — Divide by n − 1 = 6 − 1 = 5: s² = 40 / 5 = <strong>8.0000</strong> min², and s = √8 ≈ <strong>2.8284</strong> min.<br>
<em>Compare with dividing by n = 6 (the wrong-divisor trap):</em> 40 / 6 ≈ <code>6.6667</code> min² — smaller than 8.0000 and a favourite FE distractor.</p>
<pre><code class="language-python">import math
import statistics

# Mini warm-up check: 6 waiting times (minutes) at a campus bus stop (hypothetical)
wait_min = [4, 7, 5, 8, 6, 12]

n = len(wait_min)
mean_w = statistics.mean(wait_min)
med_w = statistics.median(wait_min)
var_w = statistics.variance(wait_min)
sd_w = statistics.stdev(wait_min)

# Basic counting check (preview of Web Ch 2 / Montgomery Ch 2 &amp; MAD101 link)
ways_choose_3_from_6 = math.comb(6, 3)

# Minimum FE score needed to reach Total = 5.0 if PT=6.0, Ass=7.0, Proj=7.0
coursework = 0.30 * 6.0 + 0.20 * 7.0 + 0.15 * 7.0
fe_for_5 = (5.0 - coursework) / 0.35

print(f"wait_min mean   = {mean_w:.4f} min")
print(f"wait_min median = {med_w:.4f} min")
print(f"wait_min s^2    = {var_w:.4f} min^2")
print(f"wait_min s      = {sd_w:.4f} min")
print(f"C(6, 3)         = {ways_choose_3_from_6}")
print(f"coursework pts  = {coursework:.4f}")
print(f"FE for Total 5  = {fe_for_5:.4f} (still must satisfy FE &gt;= 4.0)")</code></pre>
<div class="out">wait_min mean   = 7.0000 min
wait_min median = 6.5000 min
wait_min s^2    = 8.0000 min^2
wait_min s      = 2.8284 min
C(6, 3)         = 20
coursework pts  = 4.2500
FE for Total 5  = 2.1429 (still must satisfy FE &gt;= 4.0)</div>
<p><strong>Done when:</strong> your hand calculations match Python (mean = 7.0000, median = 6.5000, s² = 8.0000, s = 2.8284, C(6, 3) = 20, coursework = 4.2500, and you spotted that FE = 2.1429 reaches Total = 5.0 yet STILL fails because FE ≥ 4.0 is mandatory), you ran both Python scripts successfully on your machine, and you wrote down your Computer Project topic.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Probability</span><span class="v">The mathematical study of uncertainty, reasoning forward from a known population or random rule to possible sample outcomes.</span></div>
  <div class="kv"><span class="k">Statistics</span><span class="v">The science of collecting, summarising, and drawing inductive conclusions about an unknown population from sample data.</span></div>
  <div class="kv"><span class="k">Population &amp; Parameter</span><span class="v">The complete group of interest and its fixed (usually unknown) numerical characteristic, such as μ, σ, or p.</span></div>
  <div class="kv"><span class="k">Sample &amp; Statistic</span><span class="v">A subset actually observed from the population and a number computed from that sample, such as x̄, s, or p̂.</span></div>
  <div class="kv"><span class="k">Law of Large Numbers</span><span class="v">Theorem (Jacob Bernoulli, 1713) stating that as independent trials increase, relative frequency converges to true probability.</span></div>
  <div class="kv"><span class="k">Sample variance (s²)</span><span class="v">Average squared deviation from the sample mean dividing by n − 1; computed by <code>statistics.variance()</code> in Python.</span></div>
  <div class="kv"><span class="k">Critical value (z<sub>α</sub>, t<sub>α,ν</sub>)</span><span class="v">In Montgomery&#39;s convention, the cutoff value with area α in the right tail of the standard normal or t distribution.</span></div>
  <div class="kv"><span class="k">Secondary data</span><span class="v">Existing data collected by another organisation, system, or public source, required as the input for the MAS291 Computer Project.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Probability reasons forward (known rules → sample outcomes); statistics reasons backward (observed sample → conclusions about the unknown population).</li>
  <li>Every major chapter in MAS291 comes from a real historical milestone — from Pascal–Fermat (1654) and Bernoulli (1713) to Gauss (1809), Gosset (1908), Fisher (1925), and Neyman–Pearson (1933).</li>
  <li>MAS291 builds on MAE101 (integrals) and basic counting (MAD101), and feeds directly into A/B testing, backend performance analysis, QA, Data Science, and Machine Learning.</li>
  <li>Remember the chapter shift from Web Ch 5 onward (Web Ch 5 = Montgomery Ch 6 through Web Ch 10 = Montgomery Ch 11) and verify all four passing rules (attendance ≥ 80%, every component &gt; 0, FE ≥ 4.0, Total ≥ 5.0).</li>
  <li>Python 3&#39;s standard library (<code>statistics</code>, <code>math</code>, <code>random</code>) plus <code>tk.py</code> lets you double-check every formula and simulate concepts like the Law of Large Numbers without installing external packages.</li>
  <li>Pick your Computer Project secondary-data topic now so each chapter&#39;s Project Milestone builds your final report step by step.</li>
</ul>

<h3>📚 Full references</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Primary textbook (FLM)</span><span class="v">Douglas C. Montgomery &amp; George C. Runger, <em>Applied Statistics and Probability for Engineers</em>, John Wiley &amp; Sons (Editions 4–7; 7th ed. ISBN 9781119718871). All section numbers and table conventions in MAS291 follow this book.</span></div>
  <div class="kv"><span class="k">Supplementary &amp; software (FLM)</span><span class="v">Mario F. Triola, <em>Elementary Statistics Using Excel</em> (3rd ed., Addison-Wesley); statistical tools listed in FLM: Excel (+ DDXL add-in) and Maxima, paired with Python 3 standard library on this site.</span></div>
</div>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Free authoritative engineering statistics handbook from the U.S. National Institute of Standards and Technology (SPC, distributions, hypothesis testing, regression).</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics 2e</span><span class="lc-sub">Free peer-reviewed introductory statistics textbook with clear worked examples and extra practice problems.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 documentation — statistics module</span><span class="lc-sub">Official reference for mean, median, variance (n − 1), pvariance (n), stdev, quantiles, and NormalDist.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Problem_of_points" target="_blank" rel="noopener">
  <span class="lc-ico">🎲</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Problem of points (Pascal &amp; Fermat, 1654)</span><span class="lc-sub">The 1654 correspondence that launched modern probability theory.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/History_of_statistics" target="_blank" rel="noopener">
  <span class="lc-ico">🕰️</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — History of statistics</span><span class="lc-sub">Historical overview of Bernoulli, Bayes, Gauss, Galton, Gosset, Fisher, and Neyman–Pearson.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAS291 Exam Room — PT &amp; FE practice</span><span class="lc-sub">Drill real-format Progress Test and Final Exam questions under timed conditions.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.2 — Statistical thinking &amp; collecting data</span><span class="lc-sub">Dive into Montgomery Chapter 1 (FLM Sessions 1–2): variability, parameters vs statistics, and study designs.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">A.2 — Computer Project from A to Z</span><span class="lc-sub">Step-by-step guide to choosing secondary data, running Excel/Python analysis, writing the report, and defending in Sessions 57–59.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-0-8-bat-dau-tai-day">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">After MAS291: Statistics &amp; Data Science (/courses)</span><span class="lc-sub">Go deeper into EDA, bootstrap, Bayesian statistics, A/B testing, and causal inference for industry work.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">MAS291 · Mục 0 · Bài 0.3 · Bắt đầu tại đây</span>
<h2>Trước công thức đầu tiên: xác suất thống kê để làm gì, MAS291 học thế nào, và lộ trình của bạn</h2>
<p class="lead">Chào mừng bạn đến với MAS291 — Statistics &amp; Probability (Xác suất thống kê). Nếu đây là lần đầu bạn học môn này, thấy ngại mấy ký hiệu Hy Lạp như Σ, μ, σ, hay lo cảnh ngồi làm 50 câu trắc nghiệm tiếng Anh trong 60 phút, thì bài này viết cho chính bạn. Bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-gioi-thieu">0.1</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-dieu-kien-qua-mon">0.2</a> đã giới thiệu nhanh tổng quan; bài 0.3 này đi sâu thành cuốn sổ tay mở đầu đầy đủ để bạn hiểu rõ <em>xác suất thống kê thật ra là gì</em>, <em>kỹ sư phần mềm đi làm dùng nó ở đâu</em>, <em>học 60 buổi trên lớp thế nào để vừa qua môn chắc tay vừa hiểu thật</em>, và tự tay chạy chương trình Python kiểm chứng đầu tiên ngay hôm nay.</p>

<h3>1. Xác suất là gì, thống kê là gì — và lịch sử gần 370 năm bắt đầu từ một ván bài dang dở</h3>
<p>Tạm gác định nghĩa khô khan sang một bên. Gần như mọi bài toán trong MAS291 đều đi trên cùng một con đường hai chiều nối giữa hai thế giới: <strong>tổng thể</strong> (<em>population</em> — toàn bộ đối tượng hay quy luật gốc: mọi request đổ về máy chủ, toàn bộ lô linh kiện nhà máy sản xuất, hay độ cân đối thật của một đồng xu) và <strong>mẫu</strong> (<em>sample</em> — phần dữ liệu nhỏ hơn mà bạn thật sự đo được: 50 request trong log, 20 linh kiện rút ra kiểm tra, hay 100 lần tung đồng xu).</p>
<ul>
  <li><strong>Xác suất (Probability)</strong> đi theo chiều <em>xuôi</em>, từ quy luật đã biết → dự đoán kết quả của mẫu (suy diễn — <em>deductive reasoning</em>). Ví dụ: bạn <em>biết chắc</em> đồng xu cân đối (50% ngửa), rồi hỏi: "Nếu tung 10 lần, khả năng ra ít nhất 7 mặt ngửa là bao nhiêu?"</li>
  <li><strong>Thống kê (Statistics)</strong> đi theo chiều <em>ngược</em>, từ dữ liệu mẫu quan sát được → suy luận ngược về tổng thể chưa biết (quy nạp — <em>inductive reasoning</em>). Ví dụ: bạn tung đồng xu 100 lần thấy 68 mặt ngửa, rồi hỏi: "Bằng chứng này có đủ mạnh để kết luận đồng xu bị lệch không, hay đồng xu cân đối vẫn có thể ngẫu nhiên ra như vậy?"</li>
</ul>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Thế giới 1</span><span class="lz-t">Tổng thể &amp; quy luật</span><span class="lz-d">Toàn bộ hệ thống với các tham số thật (μ, σ, p) chưa biết hoặc quy luật ngẫu nhiên đã biết.</span></div>
  <div class="lz-step"><span class="lz-k">Xác suất →</span><span class="lz-t">Chiều suy diễn</span><span class="lz-d">Giả sử biết quy luật gốc; tính khả năng xảy ra từng kết cục của mẫu (Web Ch 2–4 = Montgomery Ch 2–4).</span></div>
  <div class="lz-step"><span class="lz-k">Thế giới 2</span><span class="lz-t">Mẫu quan sát được</span><span class="lz-d">Các con số đo thật và tóm tắt bằng các thống kê mẫu (x̄, s, p̂) (Web Ch 5–6 = Montgomery Ch 6–7).</span></div>
  <div class="lz-step"><span class="lz-k">← Thống kê</span><span class="lz-t">Chiều suy luận quy nạp</span><span class="lz-d">Từ mẫu để ước lượng tham số, kiểm định giả thuyết và lập mô hình cho tổng thể (Web Ch 7–10 = Montgomery Ch 8–11).</span></div>
</div>
<p>Hãy liên tưởng ngay ở căn-tin trường: có một nồi canh lớn đang nấu. Bạn múc <em>một muỗng</em> nếm thử rồi đoán cả nồi mặn hay nhạt — đó là <strong>thống kê</strong> (từ mẫu suy ra tổng thể). Ngược lại, biết trước đầu bếp đã đổ đúng hai thìa muối vào một nồi nhỏ và đoán xác suất một muỗng múc ngẫu nhiên có vị mặn — đó là <strong>xác suất</strong> (từ tổng thể suy ra mẫu). Hai chiều này gắn chặt với nhau: bạn không thể phán xét "68 mặt ngửa trong 100 lần tung có bất thường không" (thống kê) nếu chưa biết cách tính "một đồng xu công bằng dễ hay khó ra từ 68 mặt ngửa trở lên" (xác suất). Đó là lý do MAS291 dạy xác suất ở nửa đầu và suy luận thống kê ở nửa sau.</p>
<p>Những công thức bạn sắp học không phải do ai ngồi nghĩ ra để đánh đố sinh viên. Mỗi chương trong giáo trình Montgomery &amp; Runger đều gắn với một mốc lịch sử có thật:</p>
<table>
  <thead>
    <tr><th>Năm</th><th>Nhân vật</th><th>Sự kiện lịch sử (có nguồn)</th><th>Bạn sẽ gặp ở đâu trong MAS291</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1654</strong></td><td>Blaise Pascal &amp; Pierre de Fermat</td><td>Trao đổi thư giải <em>"bài toán chia tiền cược"</em> (<em>problem of points</em> — một ván chơi đang dang dở thì buộc dừng, chia tiền thưởng thế nào cho công bằng). Được xem là mốc khai sinh lý thuyết xác suất hiện đại.</td><td>Web Ch 2 / Montgomery Ch 2 (Xác suất &amp; phép đếm)</td></tr>
    <tr><td><strong>1713</strong></td><td>Jacob Bernoulli</td><td>Tác phẩm <em>Ars Conjectandi</em> (Nghệ thuật phỏng đoán) xuất bản sau khi ông mất, chứng minh phiên bản đầu tiên của <strong>Luật số lớn</strong> (<em>Law of Large Numbers</em>): lặp lại càng nhiều thì tần suất càng tiến sát xác suất thật.</td><td>Web Ch 2 / Montgomery Ch 2 &amp; mô phỏng Python bên dưới</td></tr>
    <tr><td><strong>1733</strong></td><td>Abraham de Moivre</td><td>Chỉ ra cách xấp xỉ phân phối nhị thức cỡ mẫu lớn bằng một đường cong hình chuông mượt.</td><td>Web Ch 4 / Montgomery Ch 4 (Xấp xỉ chuẩn)</td></tr>
    <tr><td><strong>1763</strong></td><td>Thomas Bayes (Richard Price công bố)</td><td>Công bố bài luận đặt nền móng cho cách cập nhật xác suất khi xuất hiện bằng chứng mới.</td><td>Web Ch 2 / Montgomery Ch 2 (Định lý Bayes)</td></tr>
    <tr><td><strong>1805 / 1809</strong></td><td>Adrien-Marie Legendre &amp; Carl Friedrich Gauss</td><td>Legendre công bố phương pháp <strong>bình phương tối thiểu</strong> (1805); Gauss (1809) gắn phương pháp này với <strong>phân phối chuẩn</strong> (<em>normal / Gaussian distribution</em>) khi xử lý sai số đo đạc đầu thế kỷ 19.</td><td>Web Ch 4 (Montgomery Ch 4) &amp; Web Ch 10 (Montgomery Ch 11)</td></tr>
    <tr><td><strong>1886</strong></td><td>Francis Galton</td><td>Nghiên cứu chiều cao cha con và đặt tên hiện tượng <em>"regression towards mediocrity"</em> — nguồn gốc của từ <strong>hồi quy</strong> (<em>regression</em>).</td><td>Web Ch 10 / Montgomery Ch 11 (Hồi quy &amp; tương quan)</td></tr>
    <tr><td><strong>1908</strong></td><td>William Sealy Gosset ("Student")</td><td>Làm việc tại nhà máy bia Guinness, ông công bố <strong>phân phối t</strong> năm 1908 dưới bút danh <em>Student</em> để xử lý cỡ mẫu nhỏ khi chưa biết σ.</td><td>Web Ch 7–9 / Montgomery Ch 8–10 (Khoảng tin cậy &amp; kiểm định t)</td></tr>
    <tr><td><strong>1925</strong></td><td>Ronald A. Fisher</td><td>Xuất bản <em>Statistical Methods for Research Workers</em>, đặt nền móng cho thiết kế thí nghiệm và suy luận thống kê hiện đại.</td><td>Web Ch 1, 8 &amp; 10 (Montgomery Ch 1, 9 &amp; 11)</td></tr>
    <tr><td><strong>1933</strong></td><td>Jerzy Neyman &amp; Egon Pearson</td><td>Công bố lý thuyết hình thức về <strong>kiểm định giả thuyết</strong> (bổ đề Neyman–Pearson), định nghĩa sai lầm loại I, loại II và lực kiểm định.</td><td>Web Ch 8 / Montgomery Ch 9 (Kiểm định giả thuyết)</td></tr>
    <tr><td><strong>1973 / 1977</strong></td><td>Francis Anscombe &amp; John Tukey</td><td>Anscombe (1973) công bố <em>bộ 4 tập dữ liệu Anscombe</em> (những bộ dữ liệu khác hẳn nhau nhưng chung số tóm tắt); Tukey (1977) phổ biến <strong>box plot</strong> trong cuốn <em>Exploratory Data Analysis</em>.</td><td>Web Ch 5 (Montgomery Ch 6) &amp; Web Ch 10 (Montgomery Ch 11)</td></tr>
  </tbody>
</table>

<h3>2. Quan hệ Xác suất ↔ Thống kê ↔ Khoa học dữ liệu / ML ↔ MAD101 — và bạn cần nền gì trước?</h3>
<p>Người mới rất hay lẫn bốn mảnh kiến thức này vì chúng dùng chung nhiều từ vựng. Hãy hình dung chúng như một chồng 4 tầng nâng đỡ nhau:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Khoa học dữ liệu &amp; ML</span><span class="lz-v">Đưa xác suất và thống kê vào phần mềm với dữ liệu lớn: A/B test trực tuyến, mô hình dự đoán, phát hiện bất thường và báo cáo dữ liệu.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Thống kê (Web Ch 1, 5–10 / Montgomery Ch 1, 6–11)</span><span class="lz-v">Thu thập dữ liệu thật, tóm tắt biến thiên, xây khoảng tin cậy, kiểm định giả thuyết và lập đường hồi quy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Xác suất (Web Ch 2–4 / Montgomery Ch 2–4)</span><span class="lz-v">Mô hình hoá sự ngẫu nhiên bằng toán: biến cố, xác suất điều kiện, định lý Bayes, các phân phối rời rạc và liên tục.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Nền toán (MAE101 &amp; MAD101)</span><span class="lz-v">Giải tích (tích phân tính diện tích cho phần liên tục, đạo hàm cho tối ưu) và toán rời rạc (tập hợp, logic, hoán vị, tổ hợp).</span></div>
</div>
<table>
  <thead>
    <tr><th>Mảng kiến thức</th><th>Câu hỏi cốt lõi</th><th>Công cụ đặc trưng</th><th>Học ở đâu trên web</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>MAD101</strong> (Toán rời rạc)</td><td>Có bao nhiêu cách chọn hay trạng thái hợp lệ?</td><td>Tập hợp, logic, hoán vị, tổ hợp C(n, k)</td><td><a href="/academy/courses/discrete-mathematics">Academy MAD101</a></td></tr>
    <tr><td><strong>Xác suất (Probability)</strong></td><td>Biết quy luật ngẫu nhiên, khả năng xảy ra biến cố A là mấy?</td><td>Tiên đề, Bayes, Nhị thức, Poisson, Chuẩn, Mũ</td><td>MAS291 Web Ch 2–4 (Montgomery Ch 2–4)</td></tr>
    <tr><td><strong>Thống kê (Statistics)</strong></td><td>Từ dữ liệu mẫu đo được, kết luận gì về tổng thể?</td><td>Trung bình, phương sai, CLT, khoảng tin cậy, z/t-test, hồi quy OLS</td><td>MAS291 Web Ch 1, 5–10 (Montgomery Ch 1, 6–11)</td></tr>
    <tr><td><strong>Data Science &amp; ML</strong></td><td>Làm sao thử nghiệm tính năng, giải thích dữ liệu hay dự báo trong sản phẩm thật?</td><td>Python, pandas, A/B test, suy luận nhân quả, scikit-learn</td><td><a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-0-8-bat-dau-tai-day">Statistics &amp; Data Science</a> · <a href="/courses/machine-learning/learn?lessonSlug=ml-0-8-bat-dau-tai-day">Machine Learning</a></td></tr>
  </tbody>
</table>
<p><em>Ghi chú nhanh về các từ viết tắt xuất hiện sớm ở trên:</em> <strong>p̂</strong> (<em>pê-mũ</em>) = tỉ lệ mẫu, <strong>CLT</strong> = Định lý giới hạn trung tâm (<em>Central Limit Theorem</em>), <strong>OLS</strong> = phương pháp bình phương tối thiểu (<em>Ordinary Least Squares</em>), <strong>P-value</strong> = xác suất dùng để đánh giá độ mạnh bằng chứng kiểm định, và <strong>box plot</strong> = biểu đồ hộp tóm tắt phân bố và điểm ngoại lai — tất cả sẽ được học từ đầu ở các chương sau, bạn chưa cần hiểu ngay hôm nay.</p>
<p><strong>Trước khi vào Web Ch 1 (Montgomery Ch 1), bạn thật sự cần kiến thức nền nào?</strong></p>
<ul>
  <li><strong>MAE101 (hoặc MAC101) — môn tiên quyết trong FLM:</strong> bạn chủ yếu cần <strong>tích phân cơ bản</strong> (dùng ở Web Ch 4 / Montgomery Ch 4, nơi xác suất của biến liên tục chính là diện tích dưới đường mật độ f(x)) và <strong>đạo hàm cơ bản</strong> (để hiểu mối liên hệ f(x) = F&#39;(x) và cách bình phương tối thiểu tìm cực tiểu). Cần ôn nhanh thì xem <a href="/academy/courses/mathematics-for-engineering">MAE101 Mathematics for Engineering</a>.</li>
  <li><strong>Phép đếm cơ bản:</strong> quy tắc cộng/nhân, hoán vị và tổ hợp C(n, k) = n! / (k!(n − k)!) từ Toán phổ thông và <a href="/academy/courses/discrete-mathematics">MAD101</a>. Nếu lỡ quên cũng đừng lo — Bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-3-khong-gian-mau-bien-co">2.3</a> sẽ dạy lại phép đếm từ con số 0.</li>
  <li><strong>Python cơ bản (rất nhẹ, không cần giỏi trước):</strong> mọi bài trong môn chỉ dùng đoạn script ngắn bằng thư viện chuẩn Python 3 (không phải cài numpy hay pandas) để bạn tự kiểm lại đáp số tính tay. Nếu chưa đụng Python bao giờ, bạn xem qua <a href="/courses/python/learn?lessonSlug=py-0-8-bat-dau-tai-day">Python — Bắt đầu tại đây</a>.</li>
  <li><strong>Đọc ký hiệu toán thành lời &amp; từ khoá tiếng Anh trong đề:</strong> ký hiệu Hy Lạp chỉ là cách viết tắt cho gọn. Tập đọc thành lời ngay từ buổi đầu để khỏi "ngợp": <strong>Σ</strong> (đọc là <em>xích-ma hoa</em> — cộng hết lại), <strong>μ</strong> (đọc là <em>muy</em> — trung bình thật của tổng thể), <strong>σ</strong> (đọc là <em>xích-ma thường</em> — độ lệch chuẩn thật của tổng thể), <strong>x̄</strong> (đọc là <em>ích-gạch-ngang</em> — trung bình mẫu), <strong>s²</strong> (phương sai mẫu), <strong>α</strong> (<em>an-pha</em> — mức ý nghĩa / diện tích đuôi), và <strong>Φ(z)</strong> (<em>phi của z</em> — diện tích tích luỹ bên trái z trên đường cong chuẩn tắc).</li>
</ul>
<p>Vì đề Progress Test và Final Exam ở FPTU viết bằng tiếng Anh, hãy làm quen ngay với nhóm <strong>từ khoá báo hiệu dạng bài</strong> xuất hiện liên tục trong đề thật:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">"at least one" (ít nhất một) / "at most k" (nhiều nhất k)</span><span class="v">Thường báo hiệu mẹo biến cố bù P(A&#39;) = 1 − P(A) hoặc xác suất tích luỹ P(X ≤ k).</span></div>
  <div class="kv"><span class="k">"without replacement" (không hoàn lại)</span><span class="v">Xác suất đổi sau mỗi lần rút: dùng xác suất có điều kiện hoặc phân phối siêu bội (Web Ch 2–3 / Montgomery Ch 2–3).</span></div>
  <div class="kv"><span class="k">"mutually exclusive" (xung khắc) vs "independent" (độc lập)</span><span class="v">Hai khái niệm hoàn toàn khác nhau! Xung khắc là P(A ∩ B) = 0; độc lập là P(A ∩ B) = P(A)·P(B).</span></div>
  <div class="kv"><span class="k">"is it reasonable to conclude…?" / "significant evidence"</span><span class="v">Dấu hiệu chắc chắn của bài kiểm định giả thuyết (Web Ch 8–9 / Montgomery Ch 9–10): đặt H<sub>0</sub>, H<sub>1</sub>, tính thống kê kiểm định hoặc P-value rồi so với α.</span></div>
</div>

<h3>3. Học xong MAS291 làm được gì — và các hệ thống lớn ngoài đời dùng thống kê thế nào?</h3>
<p>MAS291 không chỉ là một môn toán cần qua để ra trường. Với sinh viên Kỹ thuật phần mềm làm Node.js/Java, làm đồ án SWP391 và sắp đi OJT ở FPT Software, tư duy thống kê giúp bạn làm việc chắc tay hơn hẳn:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Đọc &amp; đánh giá A/B test</span><span class="v">Khi nhóm sản phẩm đổi màu nút thanh toán và thấy tỉ lệ bấm tăng từ 4.1% lên 4.6% (số giả định), kiểm định hai tỷ lệ (Web Ch 9 / Montgomery Ch 10) giúp bạn kết luận đó là cải thiện thật hay chỉ là nhiễu ngẫu nhiên.</span></div>
  <div class="kv"><span class="k">Đo hiệu năng API &amp; SLA</span><span class="v">Trên một backend thật như cuongthai.com (số giả định), chỉ một request chậm 218 ms có thể kéo vọt thời gian phản hồi trung bình, trong khi trung vị và phân vị mới phản ánh đúng trải nghiệm số đông người dùng.</span></div>
  <div class="kv"><span class="k">Kiểm thử (QA) &amp; phân tích log</span><span class="v">Mô hình hoá số lỗi 5xx mỗi giờ bằng phân phối Poisson (Web Ch 3 / Montgomery Ch 3), bắt request chậm bất thường bằng box plot (Web Ch 5 / Montgomery Ch 6), và đo chịu tải hệ thống (<a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>).</span></div>
  <div class="kv"><span class="k">Độ tin cậy hệ thống &amp; vận hành</span><span class="v">Tính xác suất hệ thống chạy thông suốt khi nối tiếp hoặc dự phòng song song nhiều máy chủ (Web Ch 2 / Montgomery Ch 2), và theo dõi biểu đồ chuỗi thời gian (<a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>).</span></div>
  <div class="kv"><span class="k">Nền tảng Data Analyst &amp; ML/AI</span><span class="v">Mọi hàm mất mát, đánh giá mô hình, khoảng tin cậy và hồi quy trong Machine Learning đều đứng trực tiếp trên nền MAS291.</span></div>
  <div class="kv"><span class="k">Qua PT &amp; FE bằng hiểu thật</span><span class="v">Thay vì học vẹt hàng chục công thức dễ nhầm, bạn đọc đề biết ngay dạng nào, chọn đúng công thức và tự ước lượng kiểm tra được đáp số.</span></div>
</div>
<p><strong>Hệ thống lớn ngoài đời thật đang dùng thống kê ở đâu?</strong></p>
<ul>
  <li><strong>Thử nghiệm A/B trực tuyến (Online Controlled Experiments) ở các công ty công nghệ lớn:</strong> Microsoft, Google, Amazon, Netflix, LinkedIn đều vận hành nền tảng thử nghiệm có kiểm soát quy mô lớn để kiểm định mọi thay đổi giao diện, thuật toán xếp hạng tìm kiếm hay tối ưu backend trước khi phát hành toàn bộ. Cơ sở kỹ thuật và thống kê của các nền tảng này được ghi nhận có hệ thống trong cuốn <em>Trustworthy Online Controlled Experiments</em> của Ron Kohavi, Diane Tang và Ya Xu (Cambridge University Press, 2020) — và bạn có thể đọc sâu hơn sau MAS291 tại <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">khoá Statistics &amp; Data Science bài 8.1</a>.</li>
  <li><strong>Suy luận thống kê với cỡ mẫu nhỏ trong thực tiễn:</strong> William Sealy Gosset làm ở nhà máy bia Guinness và công bố <strong>phân phối t</strong> (1908) dưới bút danh <em>Student</em> để xử lý mẫu nhỏ khi chưa biết σ — phương pháp vẫn được dùng thường xuyên trong thí nghiệm kỹ thuật, kiểm thử phần cứng và đo hiệu năng phần mềm khi việc thu thập mẫu lớn tốn kém.</li>
  <li><strong>Kiểm soát chất lượng sản xuất (Statistical Process Control — SPC):</strong> Trong các dây chuyền bán dẫn, lắp ráp ô tô và dược phẩm hiện đại, kỹ sư dùng biểu đồ kiểm soát, lấy mẫu kiểm tra lô hàng, khoảng tin cậy và kiểm định giả thuyết để giám sát quy trình và giữ tỉ lệ lỗi trong ngưỡng cho phép. Viện Tiêu chuẩn và Công nghệ Quốc gia Hoa Kỳ chuẩn hoá mảng này trong <strong>NIST/SEMATECH e-Handbook of Statistical Methods</strong> (đính kèm ở cuối bài), và chính giáo trình Montgomery &amp; Runger được viết xoay quanh các bài toán kỹ thuật chất lượng sản xuất đó.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — góc kẻ xấu: thống kê bị bóp méo thế nào trong các báo cáo "đẹp mã".</strong> Kẻ xấu — hoặc một báo cáo thiếu trung thực muốn làm đẹp KPI — có thể biến kết quả tầm thường thành câu chuyện ấn tượng mà không cần bịa ra con số thô nào. Các chiêu kinh điển gồm: <em>cherry-picking</em> (chỉ cắt đúng một tuần có lợi để báo cáo), <em>p-hacking</em> (chạy hàng chục phép kiểm định rồi chỉ khoe đúng phép nào tình cờ có P &lt; 0.05), cắt bớt gốc trục tung trên biểu đồ cột để phóng đại chênh lệch nhỏ xíu, hoặc chỉ báo mỗi <em>trung bình</em> dù có vài giá trị ngoại lai kéo lệch toàn bộ. Học chắc MAS291 chính là "bộ lọc" bảo vệ bạn: gặp ai giơ một con số trung bình đẹp hay biểu đồ ấn tượng trong cuộc họp, bạn biết ngay phải hỏi cỡ mẫu n là bao nhiêu, độ phân tán thế nào, và sự khác biệt có ý nghĩa thống kê hay không.</p></div>

<h3>4. Bản đồ học, lịch trình 60 buổi FLM và bảng ánh xạ chương giáo trình Montgomery</h3>
<p>Bức tranh nối liền các môn trước, trong và sau MAS291 trên web của bạn:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Nền tảng trước &amp; song hành</div><div class="lz-nsub"><a href="/academy/courses/mathematics-for-engineering">MAE101</a> (tích phân &amp; đạo hàm) · <a href="/academy/courses/discrete-mathematics">MAD101</a> (phép đếm &amp; tập hợp) · <a href="/academy/courses/introduction-to-databases">DBI202</a> (dữ liệu có cấu trúc)</div></div></div>
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">MAS291 Chặng 1 (Buổi 1–18 → PT1)</div><div class="lz-nsub">Montgomery Ch 1–3 (Web Ch 1–3): tư duy thống kê, xác suất, Bayes, phân phối rời rạc · Assignment 1 · Progress Test 1 ở buổi 18.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">MAS291 Chặng 2 (Buổi 19–34 → PT2)</div><div class="lz-nsub">Montgomery Ch 4, 6, 7 (Web Ch 4–6): phân phối liên tục (Chuẩn, Mũ), thống kê mô tả, phân phối mẫu &amp; CLT · Assignment 2 · Progress Test 2 ở buổi 34.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">MAS291 Chặng 3 (Buổi 35–60 → Project, PT3 &amp; FE)</div><div class="lz-nsub">Montgomery Ch 8–11 (Web Ch 7–10): khoảng tin cậy, kiểm định giả thuyết, suy luận hai mẫu, hồi quy &amp; tương quan · Bảo vệ Computer Project (buổi 57–59) · PT3 (buổi 60) · Final Exam.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sau MAS291 — học chuyên sâu để đi làm</div><div class="lz-nsub"><a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-0-8-bat-dau-tai-day">Statistics &amp; Data Science</a> · <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-8-2-xac-suat-dieu-kien">Math for ML</a> · <a href="/courses/machine-learning/learn?lessonSlug=ml-0-8-bat-dau-tai-day">Machine Learning</a></div></div></div>
</div>
<p><strong>Lưu ý cực kỳ quan trọng về ánh xạ số chương Web ↔ sách Montgomery:</strong> Syllabus FLM của FPTU (sylID 13136) bỏ qua Chương 5 của sách Montgomery (phân phối đồng thời nhiều biến). Vì thế, <strong>từ Web Ch 5 trở đi, số chương trên web lệch 1 đơn vị so với Montgomery Ch 6–11</strong>. Lưu lại bảng này để mỗi lần mở sách làm bài tập cuối mục bạn không tìm nhầm chương:</p>
<table>
  <thead>
    <tr><th>Chương trên web</th><th>Giáo trình Montgomery &amp; Runger (các mục FLM)</th><th>Buổi học FLM</th><th>CLO &amp; Kỳ kiểm tra</th></tr>
  </thead>
  <tbody>
    <tr><td>Web Ch 1 · Vai trò thống kê &amp; dữ liệu</td><td>Montgomery Ch 1 (1.1–1.4)</td><td>Buổi 1–2</td><td>CLO1 · PT1</td></tr>
    <tr><td>Web Ch 2 · Xác suất</td><td>Montgomery Ch 2 (2.1–2.8)</td><td>Buổi 3–8</td><td>CLO2 · PT1</td></tr>
    <tr><td>Web Ch 3 · Phân phối rời rạc</td><td>Montgomery Ch 3 (3.1–3.9)</td><td>Buổi 9–16 (+ chữa bài 17, PT1 buổi 18)</td><td>CLO3 · PT1</td></tr>
    <tr><td>Web Ch 4 · Phân phối liên tục</td><td>Montgomery Ch 4 (4.1–4.8)</td><td>Buổi 19–26</td><td>CLO4 · PT2</td></tr>
    <tr><td><strong>Web Ch 5</strong> · Thống kê mô tả</td><td><strong>Montgomery Ch 6</strong> (6.1–6.5)</td><td>Buổi 27–30</td><td>CLO5 · PT2</td></tr>
    <tr><td><strong>Web Ch 6</strong> · Phân phối mẫu &amp; CLT</td><td><strong>Montgomery Ch 7</strong> (7.1–7.2)</td><td>Buổi 31–32 (+ chữa bài 33, PT2 buổi 34)</td><td>CLO6 · PT2</td></tr>
    <tr><td><strong>Web Ch 7</strong> · Khoảng tin cậy</td><td><strong>Montgomery Ch 8</strong> (8.1, 8.2, 8.4)</td><td>Buổi 35–40</td><td>CLO7 · PT3</td></tr>
    <tr><td><strong>Web Ch 8</strong> · Kiểm định giả thuyết</td><td><strong>Montgomery Ch 9</strong> (9.1, 9.2, 9.3, 9.5)</td><td>Buổi 41–46</td><td>CLO8 · PT3</td></tr>
    <tr><td><strong>Web Ch 9</strong> · Suy luận hai mẫu</td><td><strong>Montgomery Ch 10</strong> (10.1, 10.2, 10.6)</td><td>Buổi 47–50</td><td>CLO7–8 · PT3</td></tr>
    <tr><td><strong>Web Ch 10</strong> · Hồi quy &amp; tương quan</td><td><strong>Montgomery Ch 11</strong> (11.1–11.4, 11.8)</td><td>Buổi 51–56</td><td>CLO9 · PT3</td></tr>
    <tr><td>Computer Project &amp; PT3</td><td>Phân tích bằng phần mềm (LO7–LO9)</td><td>Buổi 57–60</td><td>Project (15%) · PT3</td></tr>
  </tbody>
</table>
<div class="callout warn"><strong>Các mục KHÔNG có trong syllabus FLM:</strong> Montgomery mục <strong>8.3</strong> (khoảng tin cậy phương sai), <strong>9.4</strong> (kiểm định phương sai), <strong>10.3–10.5</strong> (kiểm định phi tham số / mẫu cặp / hai phương sai — riêng bài <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">9.3 mẫu cặp</a> vẫn giữ trên web để tham khảo thêm), và <strong>11.5–11.7</strong>. Khi ôn thi, ưu tiên làm chắc toàn bộ các mục nằm trong FLM trước.</div>
<p><strong>Cách học 60 buổi hiệu quả (tổng 150 giờ = 45 giờ trên lớp + 1 giờ FE + 104 giờ tự học):</strong></p>
<ol>
  <li><strong>Trước buổi học (15 phút):</strong> đọc trước bài tương ứng trên web (bắt đầu từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">Bài 1.2</a>) để nắm trực giác và từ vựng tiếng Anh trước khi lên lớp.</li>
  <li><strong>Trên lớp:</strong> đi học đều (đạt ít nhất 80% giờ), chú ý cách giảng viên dịch câu chữ đề sang công thức và hỏi ngay chỗ ký hiệu hay quy ước làm tròn chưa rõ.</li>
  <li><strong>Sau buổi học (30–45 phút):</strong> mở đúng mục tương ứng trong giáo trình Montgomery &amp; Runger, tự làm 3–5 bài tập cuối mục <em>bằng tay ra giấy trước</em>, sau đó chạy Python kiểm lại từng con số.</li>
  <li><strong>Trước mỗi kỳ PT và FE:</strong> làm hết bài Lab + Quiz 8 câu cuối chương, rồi bấm giờ luyện trong <a href="/exam?course=MAS291">Phòng thi MAS291</a> (kết hợp chiến lược làm bài ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-5-cach-lam-pt">Bài R.5</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-6-cach-lam-fe">Bài R.6</a>).</li>
</ol>

<h3>5. Cách tính điểm, điều kiện qua môn — và kiểm chứng bằng Python</h3>
<p>Theo syllabus FLM chính thức của FPTU (sylID 13136, Quyết định 932/QĐ-ĐHFPT ngày 22/08/2025), MAS291 có 3 tín chỉ, chấm thang điểm 10 qua 4 cột đánh giá <em>(số chương trong syllabus đánh theo sách Montgomery; số chương tương ứng trên web được ghi kèm ngay bên cạnh)</em>:</p>
<table>
  <thead>
    <tr><th>Cột điểm</th><th>Trọng số</th><th>Hình thức &amp; phạm vi</th><th>Mức sàn</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>3 Progress Test (PT)</strong></td><td><strong>30%</strong></td><td>15 câu / 30 phút mỗi bài (trắc nghiệm hoặc hình thức phù hợp). PT1: Montgomery Ch 1–3 (= Web Ch 1–3, buổi 18) · PT2: Montgomery Ch 4, 6, 7 (= Web Ch 4–6, buổi 34) · PT3: Montgomery Ch 8–11 (= Web Ch 7–10, buổi 60).</td><td>&gt; 0</td></tr>
    <tr><td><strong>2 Assignment</strong></td><td><strong>20%</strong></td><td>Ass 1: Montgomery Ch 1–3 (= Web Ch 1–3) · Ass 2: Montgomery Ch 4, 6, 7 (= Web Ch 4–6). Phần làm ở nhà ≤ 50% điểm; phần trên lớp (thuyết trình / viết / giải bài) ≥ 50% điểm.</td><td>&gt; 0</td></tr>
    <tr><td><strong>1 Computer Project</strong></td><td><strong>15%</strong></td><td>Dự án nhóm cho Montgomery Ch 8–11 (= Web Ch 7–10, LO7–LO9): thu thập dữ liệu thứ cấp, tự đặt câu hỏi, suy luận thống kê bằng phần mềm, trình bày ở buổi 57–59. Sản phẩm ≤ 50%; trình bày &amp; hỏi đáp ≥ 50%.</td><td>&gt; 0</td></tr>
    <tr><td><strong>Final Exam (FE)</strong></td><td><strong>35%</strong></td><td>60 phút, 50 câu chấm bằng máy, phủ mọi chương (3–10 câu/chương), hơn 70% câu mới mỗi kỳ, khoảng 10% câu vận dụng hướng mục tiêu ABET a2.</td><td><strong>≥ 4.0</strong></td></tr>
  </tbody>
</table>
<div class="formula"><span class="lbl">Điểm tổng kết MAS291 (thang 10)</span>Total = 0.30 · PT + 0.20 · Ass + 0.15 · Proj + 0.35 · FE</div>
<div class="callout ok"><strong>Đủ cả 4 điều kiện qua môn (thiếu một điều kiện là trượt):</strong> (1) Dự <strong>≥ 80%</strong> giờ trên lớp mới đủ điều kiện dự thi FE · (2) Mọi thành phần đánh giá đều <strong>&gt; 0</strong> · (3) Điểm Final Exam <strong>≥ 4.0</strong> · (4) Điểm tổng kết (Final Result) <strong>≥ 5.0</strong>.</div>
<p>Chạy thử một chương trình Python nhỏ với 4 kịch bản sinh viên để thấy rõ từng điều kiện chặn hoạt động thế nào:</p>
<pre><code class="language-python">def eval_mas291(name, pt, ass, proj, fe, attendance):
    total = 0.30 * pt + 0.20 * ass + 0.15 * proj + 0.35 * fe
    if attendance &lt; 80:
        status = "FAIL (attendance &lt; 80%)"
    elif min(pt, ass, proj, fe) &lt;= 0:
        status = "FAIL (component = 0)"
    elif fe &lt; 4.0:
        status = "FAIL (FE &lt; 4.0)"
    elif total &lt; 5.0:
        status = "FAIL (Total &lt; 5.0)"
    else:
        status = "PASS"
    print(f"{name:&lt;14s} | Total = {total:.2f} | FE = {fe:.1f} | Att = {attendance}% -&gt; {status}")

cases = [
    ("Case A steady", 7.5, 8.0, 8.4, 6.8, 92),
    ("Case B low FE", 9.0, 9.0, 9.0, 3.8, 95),
    ("Case C zero",   8.0, 0.0, 8.0, 7.0, 90),
    ("Case D absent", 8.0, 8.0, 8.0, 7.0, 75),
]

for row in cases:
    eval_mas291(*row)</code></pre>
<div class="out">Case A steady  | Total = 7.49 | FE = 6.8 | Att = 92% -&gt; PASS
Case B low FE  | Total = 7.18 | FE = 3.8 | Att = 95% -&gt; FAIL (FE &lt; 4.0)
Case C zero    | Total = 6.05 | FE = 7.0 | Att = 90% -&gt; FAIL (component = 0)
Case D absent  | Total = 7.65 | FE = 7.0 | Att = 75% -&gt; FAIL (attendance &lt; 80%)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chủ quan "điểm quá trình 9.0 rồi, thi cuối kỳ điền đại cũng qua".</strong> Nhìn Case B ở trên: mọi cột quá trình đều 9.0 cho tổng 7.18, nhưng FE = 3.8 vẫn trượt cả môn. Tương tự, Case C tổng 6.05 nhưng dính 1 cột 0 điểm vẫn trượt, còn Case D chuyên cần 75% là bị cấm thi FE. Hãy giữ mọi cột điểm đều sạch sẽ và luyện đề FE bấm giờ tới khi ổn định từ 6.0 trở lên.</p></div>

<h3>6. Bộ đồ nghề học MAS291: máy tính cầm tay, bảng tra (z, t), và thư viện chuẩn Python <code>statistics</code></h3>
<p>Suốt học kỳ, bạn sẽ dùng ba công cụ cho ba việc khác nhau:</p>
<ul>
  <li><strong>Máy tính cầm tay (dùng trong phòng thi):</strong> làm quen sớm ba chức năng: <strong>chế độ thống kê STAT</strong> (nhập nhanh một dãy số để đọc thẳng x̄, độ lệch chuẩn mẫu s, Σx, Σx² thay vì cộng trừ dễ sai), <strong>phím tổ hợp</strong> (<code>nCr</code>), và <strong>phím nhớ biến</strong> (lưu số trung gian nhiều chữ số thập phân để không bị lệch do làm tròn sớm). Nhớ hỏi trực tiếp giảng viên quy định model máy và bảng công thức/bảng tra được mang vào từng bài thi vì syllabus FLM không cố định danh sách model máy.</li>
  <li><strong>Bảng tra phân phối (z và t, theo quy ước Montgomery):</strong> trong phụ lục giáo trình Montgomery &amp; Runger, bảng chuẩn tắc cho <em>diện tích tích luỹ đuôi trái</em> <strong>Φ(z) = P(Z ≤ z)</strong> (ví dụ Φ(1.96) = 0.9750). Trong khi đó, ký hiệu giá trị tới hạn <strong>z<sub>α</sub></strong> và <strong>t<sub>α,ν</sub></strong> là điểm có diện tích <strong>α ở đuôi phải</strong> (ví dụ z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960, z<sub>0.005</sub> = 2.576, và t<sub>0.025, 9</sub> = 2.262 với bậc tự do ν = n − 1 = 10 − 1 = 9 — hiểu ngắn gọn là với mẫu cỡ n = 10, khi đã cố định trung bình mẫu x̄ thì chỉ còn 9 giá trị được tự do thay đổi; phần này sẽ học kỹ ở Web Ch 7 / Montgomery Ch 8).</li>
  <li><strong>Thư viện chuẩn Python 3 (để tự học, kiểm đáp số &amp; làm Computer Project):</strong> bạn <em>không</em> cần cài thêm numpy, scipy hay pandas. Python 3 có sẵn mô-đun <code>statistics</code> (<code>mean</code>, <code>median</code>, <code>variance</code>, <code>stdev</code>, <code>NormalDist</code>), <code>math</code> (<code>comb</code>, <code>factorial</code>, <code>exp</code>, <code>sqrt</code>) và <code>random</code>. Riêng phân phối t và χ², khoá học có tệp phụ trợ thuần Python <code>tk.py</code> đã kiểm khớp bảng tra Montgomery tới 3 chữ số thập phân.</li>
</ul>
<p>Trước khi chạy code, làm quen sớm với một công thức bạn sẽ gặp lại ở Web Ch 5 (Montgomery Ch 6) — <strong>phương sai mẫu</strong> — vì đây là nơi ẩn chứa chiếc bẫy phần mềm hay gặp nhất:</p>
<div class="formula"><span class="lbl">Phương sai mẫu (Montgomery 6.1 — chia cho n − 1)</span>s² = Σ (x<sub>i</sub> − x̄)² / (n − 1)</div>
<p>Giả sử ta lấy một <strong>mẫu giả định</strong> gồm 10 giá trị thời gian phản hồi API (đơn vị mili-giây) của <code>cuongthai.com</code>, trong đó 9 request chạy đều 118–135 ms còn 1 request bị nghẽn vọt lên 218 ms. Chạy đoạn mã dưới đây để xem <code>statistics</code> và <code>tk.py</code> tính gì:</p>
<pre><code class="language-python">import statistics
from tk import z_cdf, z_ppf, t_ppf

# Mẫu giả định 10 thời gian phản hồi API tính bằng ms (có 1 ngoại lai = 218)
times = [118, 124, 130, 127, 135, 122, 129, 131, 126, 218]

n = len(times)
x_bar = statistics.mean(times)
med = statistics.median(times)
s2 = statistics.variance(times)      # phương sai mẫu: chia cho (n - 1)
s = statistics.stdev(times)          # độ lệch chuẩn mẫu
pop_v = statistics.pvariance(times)  # phương sai tổng thể: chia cho n

print(f"n = {n}")
print(f"mean (x_bar)              = {x_bar:.4f} ms")
print(f"median                    = {med:.4f} ms")
print(f"sample variance s^2 (n-1) = {s2:.4f} ms^2")
print(f"sample stdev s            = {s:.4f} ms")
print(f"pop variance (div by n)   = {pop_v:.4f} ms^2")
print("---")
print(f"Phi(1.96) = P(Z &lt;= 1.96)  = {z_cdf(1.96):.4f}")
print(f"z_0.05  = z_ppf(0.95)     = {z_ppf(0.95):.3f}")
print(f"z_0.025 = z_ppf(0.975)    = {z_ppf(0.975):.3f}")
print(f"z_0.005 = z_ppf(0.995)    = {z_ppf(0.995):.3f}")
print(f"t_0.025, df=9             = {t_ppf(0.975, 9):.3f}")</code></pre>
<div class="out">n = 10
mean (x_bar)              = 136.0000 ms
median                    = 128.0000 ms
sample variance s^2 (n-1) = 853.3333 ms^2
sample stdev s            = 29.2119 ms
pop variance (div by n)   = 768.0000 ms^2
---
Phi(1.96) = P(Z &lt;= 1.96)  = 0.9750
z_0.05  = z_ppf(0.95)     = 1.645
z_0.025 = z_ppf(0.975)    = 1.960
z_0.005 = z_ppf(0.995)    = 2.576
t_0.025, df=9             = 2.262</div>
<p>Nhìn output là thấy ngay hai bài học rất đáng nhớ: thứ nhất, chỉ 1 request chậm 218 ms đã kéo trung bình vọt lên <strong>136.0000 ms</strong> (cao hơn tới 9/10 request thật!), trong khi trung vị đứng vững ở <strong>128.0000 ms</strong>. Thứ hai, chia cho n − 1 = 9 ra <code>853.3333</code>, còn chia cho n = 10 ra <code>768.0000</code> — lệch hẳn nhau!</p>
<p><strong>Vì sao phương sai mẫu lại chia cho n − 1 chứ không phải n?</strong> Trong thực tế ta không biết trung bình tổng thể thật μ nên buộc phải thay bằng trung bình mẫu x̄. Vì x̄ được tính từ chính các điểm dữ liệu đó nên nó nằm sát mẫu hơn μ thật, khiến các độ lệch (x<sub>i</sub> − x̄) và tổng bình phương Σ(x<sub>i</sub> − x̄)² bị nhỏ đi một chút so với Σ(x<sub>i</sub> − μ)². Chia cho mẫu số nhỏ hơn là <strong>n − 1</strong> giúp bù lại phần thiếu hụt này — như ở mẫu 10 request trên, chia cho n − 1 = 9 nâng phương sai từ <code>768.0000</code> lên <code>853.3333</code>. Một kiểm tra trực giác nữa: nếu mẫu chỉ có <strong>n = 1</strong> phần tử thì ta không thể đo độ phân tán, và mẫu số n − 1 = 0 tự động báo không xác định thay vì trả ra 0 gây hiểu nhầm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chia nhầm cho n thay vì n − 1, hoặc đọc nhầm đuôi trái/đuôi phải trên bảng tra.</strong> Trên máy tính cầm tay, phím <code>σx</code> chia cho n còn phím <code>sx</code> chia cho n − 1; trong Python, <code>pvariance</code> chia cho n còn <code>variance</code> chia cho n − 1. Đề thi hỏi phương sai <em>mẫu</em> (sample variance) hay độ lệch chuẩn <em>mẫu</em> luôn chia cho n − 1 — và người ra đề rất hay để đáp số chia n làm phương án nhiễu! Tương tự, với khoảng tin cậy hai phía 95%, α = 0.05 chia đôi ra mỗi đuôi 0.025 nên phải tra z<sub>0.025</sub> = 1.960 (tại diện tích tích luỹ 0.975), đừng nhầm sang z<sub>0.05</sub> = 1.645.</p></div>

<h3>7. Ví dụ trực giác đầu tiên chạy Python: tung đồng xu 100,000 lần để THẤY Luật số lớn</h3>
<p>Khi nói "một đồng xu cân đối có xác suất ra mặt ngửa là 1/2 = 0.5", điều đó nghĩa là gì ngoài đời thật? Nó <em>không</em> có nghĩa là tung 10 lần chắc chắn ra đúng 5 ngửa. Nó có nghĩa là khi lặp lại thí nghiệm càng nhiều lần, <strong>tần suất tương đối</strong> (<em>relative frequency</em>) của mặt ngửa sẽ càng tiến sát và bám chặt quanh 0.5 — chính là <strong>Luật số lớn</strong> của Jacob Bernoulli (1713):</p>
<div class="formula"><span class="lbl">Trực giác tần suất tương đối (Luật số lớn)</span>f<sub>n</sub>(A) = k / n  →  P(A)   khi   n → ∞</div>
<p>Trong đó <code>n</code> là tổng số lần tung độc lập, còn <code>k</code> là số lần biến cố A (ra mặt ngửa) xuất hiện. Hãy lưu đoạn code dưới đây thành tệp <code>coin_flip.py</code> rồi chạy trong terminal:</p>
<pre><code class="language-bash"># macOS / Linux
python3 coin_flip.py

# Windows
py coin_flip.py</code></pre>
<pre><code class="language-python">import random

random.seed(42)

p = 0.5  # xác suất ra mặt ngửa (thử đổi thành 0.3 hoặc 0.25)
checkpoints = [10, 50, 200, 1000, 10000, 100000]
heads = 0

print(f"n       | heads  | freq   | |freq - p| | bar (target = {p:.2f})")
print("--------+--------+--------+------------+--------------------")

for i in range(1, max(checkpoints) + 1):
    if random.random() &lt; p:
        heads += 1
    if i in checkpoints:
        freq = heads / i
        err = abs(freq - p)
        bar = "#" * round(freq * 40)
        print(f"{i:&lt;7d} | {heads:&lt;6d} | {freq:.4f} | {err:.4f}     | {bar}")</code></pre>
<div class="out">n       | heads  | freq   | |freq - p| | bar (target = 0.50)
--------+--------+--------+------------+--------------------
10      | 6      | 0.6000 | 0.1000     | ########################
50      | 25     | 0.5000 | 0.0000     | ####################
200     | 103    | 0.5150 | 0.0150     | #####################
1000    | 480    | 0.4800 | 0.0200     | ###################
10000   | 4990   | 0.4990 | 0.0010     | ####################
100000  | 49934  | 0.4993 | 0.0007     | ####################</div>
<p>Đọc kỹ từng dòng output — bảng nhỏ này cho thấy ngay hai sự thật cốt lõi:</p>
<ol>
  <li><strong>Cỡ mẫu nhỏ dao động rất mạnh:</strong> ở n = 10, một đồng xu hoàn toàn cân đối vẫn dễ dàng ra tới 60% mặt ngửa (lệch 0.1000). Ngay cả ở n = 1,000, nó vẫn chệch xuống 0.4800. Đó là lý do kết luận "nút bấm mới tốt hơn" chỉ từ 20 người dùng rất dễ sai.</li>
  <li><strong>Cỡ mẫu lớn ổn định dần:</strong> tới n = 10,000 và n = 100,000, tần suất bám chặt vào 0.4990 và 0.4993 — chỉ lệch khoảng 0.001 hoặc ít hơn so với 0.5000 (0.0010 ở n = 10,000 và 0.0007 ở n = 100,000), thanh ký tự <code>#</code> đứng yên ở đúng 20 ký tự.</li>
</ol>
<p><strong>Nếu… thì sao?</strong> Nếu bạn xoá dòng <code>random.seed(42)</code> rồi chạy lại hai lần liên tiếp, các dòng đầu (n = 10, 50) sẽ nhảy số khác hẳn nhau ở mỗi lần chạy, nhưng n = 100,000 vẫn luôn quanh 0.500. Còn nếu bạn đổi <code>p = 0.5</code> thành <code>p = 0.3</code> (mô phỏng tỉ lệ bấm quảng cáo 30%), cả cột sai số <code>|freq - p|</code> lẫn tiêu đề <code>target = {p:.2f}</code> đều tự cập nhật theo biến <code>p</code>: tần suất dao động lúc đầu rồi hội tụ về 0.3000 với sai số thu hẹp về 0 và thanh <code>#</code> ổn định ở 12 ký tự. Luôn đặt <code>random.seed(42)</code> cố định khi viết mô phỏng là thói quen tốt để kết quả lặp lại được nguyên vẹn.</p>

<h3>8. Dự án xuyên suốt — Computer Project (15% điểm môn): chọn đề tài ngay từ hôm nay</h3>
<p>Theo syllabus FLM, <strong>Computer Project</strong> chiếm <strong>15%</strong> tổng điểm môn (bảo vệ trước lớp vào buổi 57–59, trong đó phần trình bày và trả lời câu hỏi chiếm ≥ 50% điểm dự án). Nhóm hoặc cá nhân sẽ dùng <strong>dữ liệu thứ cấp</strong> (<em>secondary data</em> — dữ liệu có sẵn từ nguồn công khai, báo cáo chính thức hay cổng dữ liệu mở, có trích dẫn nguồn rõ ràng), tự đặt câu hỏi, rồi áp dụng các phương pháp suy luận thống kê của Web Ch 7–10 (Montgomery Ch 8–11: khoảng tin cậy, kiểm định giả thuyết, so sánh hai mẫu và hồi quy tuyến tính đơn) bằng phần mềm thống kê (Excel + DDXL / Python / Maxima).</p>
<p>Thay vì nước đến chân mới nhảy ở tuần cuối, khoá học chia nhỏ dự án thành các <strong>Mốc dự án</strong> ở cuối mỗi chương — từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d2-9-lab">Bài 2.9 (Mốc 1)</a> cho tới <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-7-lab">Bài 10.7 (Mốc 9)</a>, kèm sổ tay hướng dẫn trọn gói tại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Bài A.2</a>. Dưới đây là 6 đề tài dữ liệu thứ cấp gợi ý — hoặc bạn có thể tự đề xuất đề tài của riêng mình:</p>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài dữ liệu thứ cấp gợi ý</th><th>Biến đo chính</th><th>Câu hỏi thống kê mẫu (áp Web Ch 5–10 / Montgomery Ch 6–11)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Thời gian phản hồi API của một web</strong> (bộ benchmark công khai hoặc bộ log máy chủ mở có nguồn trích dẫn; nếu muốn dùng log tự thu thập từ dự án cá nhân, hãy hỏi giảng viên xem có được chấp nhận không)</td><td>Độ trễ (ms), kích thước payload (KB), phiên bản endpoint (v1 vs v2)</td><td>Khoảng tin cậy 95% cho độ trễ trung bình là bao nhiêu? Bản v2 có giảm độ trễ có ý nghĩa không? Payload có dự báo tuyến tính được độ trễ không?</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Điểm thi một lớp / bộ điểm công khai</strong> (dữ liệu đã ẩn danh có nguồn trích dẫn)</td><td>Điểm số (0–10), số giờ tự học, tỉ lệ chuyên cần, nhóm lớp</td><td>Điểm trung bình có lớn hơn 6.5 không? Hai lớp có khác nhau về tỉ lệ đạt không? Giờ tự học tương quan thế nào với điểm thi?</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Giá phòng trọ quanh khu vực học / giá vé xe</strong> (dữ liệu niêm yết công khai hoặc bảng giá vận tải chính thức)</td><td>Giá thuê tháng hoặc giá vé (VND), diện tích (m²) hoặc quãng đường (km), khu vực</td><td>So sánh giá phòng trung bình giữa hai khu gần campus; dựng đường hồi quy dự báo giá theo diện tích.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Lượt xem và thời lượng video</strong> (bộ metadata công khai của một kênh học tập)</td><td>Lượt xem, độ dài video (phút), lượt thích, chủ đề</td><td>Phát hiện video viral ngoại lai bằng box plot; kiểm định xem video ngắn có trung bình tương tác khác video dài không; hồi quy lượt thích theo lượt xem.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Tiêu thụ điện hằng tháng ở ký túc xá / hộ gia đình</strong> (bộ dữ liệu công khai có nguồn trích dẫn)</td><td>Sản lượng điện (kWh/tháng), nhiệt độ trung bình tháng (°C), mùa (nóng vs mát)</td><td>Vẽ biểu đồ chuỗi thời gian nhìn tính mùa vụ; kiểm định điện mùa nóng có cao hơn mùa mát không; mô hình kWh theo nhiệt độ.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Thời gian chờ xe buýt / giao thông công cộng</strong> (bộ dữ liệu lịch trình và độ trễ công khai có nguồn trích dẫn — tránh tự bấm giờ đo tay vì có thể bị tính là dữ liệu sơ cấp; nếu muốn dùng số liệu tự thu thập, hãy hỏi giảng viên xem có được chấp nhận không)</td><td>Thời gian chờ (phút), tuyến xe, khung giờ (cao điểm vs giờ thường)</td><td>Ước lượng khoảng tin cậy 95% cho thời gian chờ trung bình; kiểm định xem giờ cao điểm có chờ lâu hơn giờ thường có ý nghĩa không.</td></tr>
  </tbody>
</table>
<div class="callout ok"><strong>Ô tự chọn đề tài dữ liệu thứ cấp của riêng bạn:</strong> Nếu bạn có một bộ dữ liệu công khai yêu thích từ Kaggle, cổng số liệu thống kê hay GitHub open datasets, hãy chọn nó miễn đáp ứng đủ 4 tiêu chí: (1) dữ liệu thứ cấp có sẵn từ nguồn công khai và có trích dẫn nguồn rõ ràng (nếu muốn dùng log tự thu thập từ dự án của chính bạn, hãy hỏi giảng viên xem có được chấp nhận không), (2) tối thiểu 30 dòng quan sát, (3) có ít nhất 2 biến định lượng và 1 biến phân nhóm (ví dụ trước/sau hoặc nhóm A/B), và (4) đặt được tối thiểu 2 câu hỏi suy luận về tổng thể để chạy khoảng tin cậy, kiểm định và hồi quy.<br><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ngay hôm nay</strong> — chọn 1 trong 6 đề tài gợi ý trên hoặc ghi rõ tên đề tài tự chọn + nguồn dữ liệu công khai của bạn trước khi bước sang Web Ch 1 (Montgomery Ch 1)!</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Đề Progress Test (15 câu / 30 phút) và Final Exam (50 câu / 60 phút) của MAS291 kết hợp câu hỏi khái niệm với bài toán có số làm tròn <strong>4 chữ số thập phân</strong> (hoặc 3 chữ số với giá trị tra bảng z/t). Ngay từ bài mở đầu, có hai cái bẫy kinh điển lặp đi lặp lại trong đề FE — hãy thử sức ngay:</p>
<ol>
  <li><strong>Câu dạng FE số 1 (Phương sai mẫu — bẫy chia n − 1 vs chia n):</strong> Tìm <em>sample variance</em> (phương sai mẫu) s² của mẫu <code>{4, 7, 5, 8, 6, 12}</code> (làm tròn 4 chữ số thập phân).<br>
  A. 6.6667 &nbsp;&nbsp; B. <strong>8.0000</strong> &nbsp;&nbsp; C. 2.8284 &nbsp;&nbsp; D. 7.0000<br>
  <em>Đáp án:</em> <strong>B (8.0000)</strong>. Tính x̄ = 42 / 6 = 7, tổng bình phương độ lệch = 9 + 0 + 4 + 1 + 1 + 25 = 40, rồi chia cho n − 1 = 5 được s² = 40 / 5 = <strong>8.0000</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>6.6667 = 40 / 6</code>) là bẫy chia nhầm cho n thay vì n − 1; C (<code>2.8284 = √8</code>) là độ lệch chuẩn mẫu s chứ không phải phương sai s²; D (<code>7.0000</code>) là trung bình mẫu x̄.</li>
  <li><strong>Câu dạng FE số 2 (Giá trị tới hạn z<sub>α/2</sub> — bẫy một phía vs hai phía):</strong> Với khoảng tin cậy 95% hai phía cho trung bình tổng thể khi biết σ (theo quy ước Montgomery), giá trị tới hạn chuẩn tắc z<sub>α/2</sub> cần dùng là bao nhiêu?<br>
  A. 1.645 &nbsp;&nbsp; B. 2.262 &nbsp;&nbsp; C. <strong>1.960</strong> &nbsp;&nbsp; D. 2.576<br>
  <em>Đáp án:</em> <strong>C (1.960)</strong>. Khoảng tin cậy 95% hai phía có α = 1 − 0.95 = 0.05 chia đều ra hai đuôi, mỗi đuôi α/2 = 0.025, nên phải tra z<sub>0.025</sub> (ứng với diện tích tích luỹ đuôi trái Φ(z) = 0.975) = <strong>1.960</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>1.645</code> = z<sub>0.05</sub>) là lỗi quên chia đôi α = 0.05; B (<code>2.262</code> = t<sub>0.025, 9</sub>) nhầm sang bảng t; D (<code>2.576</code> = z<sub>0.005</sub>) là giá trị của mức tin cậy 99% chứ không phải 95%.</li>
</ol>
<p>Kiểm lại cả hai đáp án và mọi phương án nhiễu bằng Python (<code>05-de-thi.py</code>):</p>
<pre><code class="language-python">import statistics
from tk import z_ppf, t_ppf

# Câu 1: Phương sai mẫu của {4, 7, 5, 8, 6, 12} so với phương án nhiễu chia n
sample = [4, 7, 5, 8, 6, 12]
x_bar = statistics.mean(sample)
ss = sum((x - x_bar) ** 2 for x in sample)
s2 = statistics.variance(sample)
s = statistics.stdev(sample)
pop_v = statistics.pvariance(sample)

print(f"Q1: x_bar = {x_bar:.4f}, sum_sq = {ss:.4f}")
print(f"Q1: s^2 (div n-1=5) = {s2:.4f}  |  distractor pop_var (div n=6) = {pop_v:.4f}  |  s = {s:.4f}")

# Câu 2: Giá trị tới hạn z_{0.025} cho CI 95% hai phía so với các phương án nhiễu
z_025 = z_ppf(0.975)
z_05 = z_ppf(0.95)
z_005 = z_ppf(0.995)
t_025_9 = t_ppf(0.975, 9)

print(f"Q2: z_0.025 (95% two-sided) = {z_025:.3f}  |  distractor z_0.05 = {z_05:.3f}")
print(f"Q2: other distractors: z_0.005 = {z_005:.3f}, t_0.025,9 = {t_025_9:.3f}")</code></pre>
<div class="out">Q1: x_bar = 7.0000, sum_sq = 40.0000
Q1: s^2 (div n-1=5) = 8.0000  |  distractor pop_var (div n=6) = 6.6667  |  s = 2.8284
Q2: z_0.025 (95% two-sided) = 1.960  |  distractor z_0.05 = 1.645
Q2: other distractors: z_0.005 = 2.576, t_0.025,9 = 2.262</div>
<div class="callout warn"><strong>Mẹo tự kiểm nhanh khi làm FE:</strong> (1) Phương sai s² luôn ≥ 0, và với mọi mẫu không hằng thì s² (chia n − 1) luôn lớn hơn hẳn giá trị chia n. (2) Nhớ sớm bộ ba giá trị z hai phía kinh điển: 90% → <strong>1.645</strong>, 95% → <strong>1.960</strong>, 99% → <strong>2.576</strong>. Bạn có thể bấm giờ luyện thêm ở <a href="/exam?course=MAS291">Phòng thi MAS291</a>.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ngay cả trong phỏng vấn Kỹ thuật phần mềm, Backend, QA hay Data Analyst (kể cả vòng phỏng vấn OJT), nhà tuyển dụng rất hay hỏi những câu trực giác thống kê ngắn như sau:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">"Khi dữ liệu có outlier (giá trị ngoại lai), nên dùng mean hay median?"</span><span class="v"><strong>Cách trả lời ngắn:</strong> Dùng <strong>median</strong> (trung vị) để phản ánh trường hợp điển hình vì mean (trung bình) bị outlier kéo lệch mạnh — như mẫu giả định 10 request của <code>cuongthai.com</code> ở mục 6, chỉ 1 request 218 ms kéo mean lên 136.0 ms (cao hơn 9/10 request) trong khi median vẫn là 128.0 ms. Khi giám sát hệ thống thật, nên báo cáo cả hai: median (p50) cho trải nghiệm số đông và p95/p99 (hoặc mean) để không giấu mất sự cố đuôi chậm.</span></div>
  <div class="kv"><span class="k">"Vì sao phương sai mẫu lại chia cho n − 1 thay vì chia cho n?"</span><span class="v"><strong>Cách trả lời ngắn:</strong> Vì ta thay trung bình tổng thể chưa biết μ bằng trung bình mẫu x̄ tính từ chính mẫu đó, khiến bình phương độ lệch quanh x̄ bị thu nhỏ hệ thống so với quanh μ (mất 1 bậc tự do để ước lượng x̄). Chia cho n − 1 (hiệu chỉnh Bessel) bù lại độ lệch thiếu này để s² là ước lượng không chệch của σ²; đồng thời khi n = 1, chia n − 1 = 0 phản ánh đúng rằng 1 điểm dữ liệu không đo được độ phân tán.</span></div>
</div>

<h3>★ Nâng cao / ngoài giáo trình: Hai trường phái thống kê (Frequentist vs Bayesian) &amp; Bootstrap</h3>
<p><em>Lưu ý: Phần ngắn này nằm ngoài giáo trình MAS291, không ra trong đề PT hay FE — đọc để mở rộng góc nhìn khi đi làm.</em></p>
<p>Toàn bộ giáo trình Montgomery &amp; Runger đi theo trường phái <strong>Thống kê tần suất (Frequentist)</strong>: tham số thật như μ hay p được coi là hằng số cố định chưa biết, còn xác suất là tần suất dài hạn khi lặp lại phép lấy mẫu. Khi bước vào khoa học dữ liệu và AI, bạn sẽ gặp thêm hai công cụ bổ trợ rất mạnh: <strong>Thống kê Bayes (Bayesian)</strong> — gắn một phân phối tiên nghiệm lên tham số rồi dùng định lý Bayes cập nhật thành phân phối hậu nghiệm mỗi khi có dữ liệu mới — và phương pháp <strong>Bootstrap</strong> — dùng máy tính lấy mẫu lặp lại hàng nghìn lần từ chính bộ dữ liệu đang có để ước lượng khoảng tin cậy kể cả khi không dùng được công thức chuẩn. Học xong MAS291, bạn có thể khám phá sâu cả hai tại <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-7-4-tan-suat-vs-bayes">Statistics &amp; Data Science Bài 7.4 (Tần suất vs Bayes)</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Bài 4.3 (Bootstrap)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tính tay ra giấy trước:</strong> Giả sử một sinh viên ghi lại 6 lần chờ xe buýt (số giả định, đơn vị phút): <code>[4, 7, 5, 8, 6, 12]</code>. Hãy tính bằng tay: (a) trung bình mẫu x̄, (b) trung vị (median), (c) phương sai mẫu s² = Σ(x<sub>i</sub> − x̄)² / (n − 1) và độ lệch chuẩn mẫu s, (d) tổ hợp C(6, 3) = 6! / (3! · 3!), và (e) nếu một sinh viên có PT = 6.0, Ass = 7.0, Proj = 7.0 thì cần FE mấy điểm để Total = 5.0 — và mức FE đó đã đủ qua môn MAS291 chưa?</li>
  <li><strong>Chạy Python kiểm lại:</strong> Lưu đoạn mã dưới đây thành <code>warmup_check.py</code>, chạy <code>python3 warmup_check.py</code> (Mac/Linux) hoặc <code>py warmup_check.py</code> (Windows), rồi đối chiếu từng con số với bài tính tay của bạn.</li>
  <li><strong>Thử đổi tham số mô phỏng đồng xu:</strong> Lưu tệp <code>coin_flip.py</code> ở mục 7, chạy một lần nguyên bản, sau đó sửa <code>p = 0.5</code> thành <code>p = 0.25</code> rồi chạy lại để tận mắt thấy tần suất hội tụ về <code>0.2500</code>, cột <code>|freq - p|</code> giảm dần về 0, và tiêu đề tự đổi sang <code>target = 0.25</code>.</li>
  <li><strong>Chốt đề tài Computer Project:</strong> Chọn 1 trong 6 đề tài dữ liệu thứ cấp ở mục 8 (hoặc tự đề xuất với nguồn công khai) và viết ghi chú 3 dòng gồm: tên đề tài, nguồn dữ liệu dự kiến, và 2 câu hỏi bạn muốn trả lời bằng thống kê.</li>
</ol>
<p><strong>Đáp án mẫu từng bước cho câu (c) (tính tay xong mới đối chiếu):</strong><br>
Bước 1 — Trung bình mẫu: x̄ = (4 + 7 + 5 + 8 + 6 + 12) / 6 = 42 / 6 = <strong>7</strong>.<br>
Bước 2 — Độ lệch (x<sub>i</sub> − x̄): 4 − 7 = −3, 7 − 7 = 0, 5 − 7 = −2, 8 − 7 = 1, 6 − 7 = −1, 12 − 7 = 5 (tổng bằng 0).<br>
Bước 3 — Bình phương độ lệch (x<sub>i</sub> − x̄)²: 9, 0, 4, 1, 1, 25 → tổng Σ(x<sub>i</sub> − x̄)² = 9 + 0 + 4 + 1 + 1 + 25 = <strong>40</strong>.<br>
Bước 4 — Chia cho n − 1 = 6 − 1 = 5: s² = 40 / 5 = <strong>8.0000</strong> phút², và s = √8 ≈ <strong>2.8284</strong> phút.<br>
<em>So sánh nếu chia nhầm cho n = 6:</em> 40 / 6 ≈ <code>6.6667</code> phút² — nhỏ hơn 8.0000 và chính là phương án nhiễu quen thuộc trong đề FE.</p>
<pre><code class="language-python">import math
import statistics

# Kiểm tra nhanh: 6 thời gian chờ xe buýt (phút, số giả định)
wait_min = [4, 7, 5, 8, 6, 12]

n = len(wait_min)
mean_w = statistics.mean(wait_min)
med_w = statistics.median(wait_min)
var_w = statistics.variance(wait_min)
sd_w = statistics.stdev(wait_min)

# Kiểm nhanh phép đếm (nối Web Ch 2 / Montgomery Ch 2 &amp; MAD101)
ways_choose_3_from_6 = math.comb(6, 3)

# Điểm FE cần để Total = 5.0 khi PT=6.0, Ass=7.0, Proj=7.0
coursework = 0.30 * 6.0 + 0.20 * 7.0 + 0.15 * 7.0
fe_for_5 = (5.0 - coursework) / 0.35

print(f"wait_min mean   = {mean_w:.4f} min")
print(f"wait_min median = {med_w:.4f} min")
print(f"wait_min s^2    = {var_w:.4f} min^2")
print(f"wait_min s      = {sd_w:.4f} min")
print(f"C(6, 3)         = {ways_choose_3_from_6}")
print(f"coursework pts  = {coursework:.4f}")
print(f"FE for Total 5  = {fe_for_5:.4f} (still must satisfy FE &gt;= 4.0)")</code></pre>
<div class="out">wait_min mean   = 7.0000 min
wait_min median = 6.5000 min
wait_min s^2    = 8.0000 min^2
wait_min s      = 2.8284 min
C(6, 3)         = 20
coursework pts  = 4.2500
FE for Total 5  = 2.1429 (still must satisfy FE &gt;= 4.0)</div>
<p><strong>Đạt khi:</strong> bài tính tay của bạn khớp từng số với Python (mean = 7.0000, median = 6.5000, s² = 8.0000, s = 2.8284, C(6, 3) = 20, điểm quá trình = 4.2500, và bạn nhận ra FE = 2.1429 tuy đủ Total = 5.0 nhưng VẪN TRƯỢT vì bắt buộc FE ≥ 4.0), bạn chạy thành công cả hai script Python trên máy, và đã chốt được đề tài Computer Project của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Probability (Xác suất)</span><span class="v">Ngành toán nghiên cứu sự bất định, đi chiều xuôi từ quy luật/tổng thể đã biết sang khả năng xảy ra kết cục của mẫu.</span></div>
  <div class="kv"><span class="k">Statistics (Thống kê)</span><span class="v">Khoa học thu thập, tóm tắt dữ liệu và suy luận quy nạp từ mẫu quan sát được về tổng thể chưa biết.</span></div>
  <div class="kv"><span class="k">Population (Tổng thể) &amp; Parameter (Tham số)</span><span class="v">Toàn bộ nhóm đối tượng quan tâm và đại lượng đặc trưng cố định (thường chưa biết) của nó, như μ, σ, p.</span></div>
  <div class="kv"><span class="k">Sample (Mẫu) &amp; Statistic (Thống kê mẫu)</span><span class="v">Tập con dữ liệu thật sự thu thập được và con số tính ra từ tập con đó, như x̄, s, p̂.</span></div>
  <div class="kv"><span class="k">Law of Large Numbers (Luật số lớn)</span><span class="v">Định lý (Jacob Bernoulli, 1713) khẳng định khi số phép thử độc lập tăng lên, tần suất tương đối tiến sát xác suất thật.</span></div>
  <div class="kv"><span class="k">Sample variance s² (Phương sai mẫu)</span><span class="v">Trung bình bình phương độ lệch so với trung bình mẫu có chia cho n − 1; trong Python tính bằng <code>statistics.variance()</code>.</span></div>
  <div class="kv"><span class="k">Critical value z<sub>α</sub>, t<sub>α,ν</sub> (Giá trị tới hạn)</span><span class="v">Theo quy ước Montgomery, điểm cắt có diện tích phần đuôi phải bằng α trên phân phối chuẩn tắc hoặc phân phối t.</span></div>
  <div class="kv"><span class="k">Secondary data (Dữ liệu thứ cấp)</span><span class="v">Dữ liệu có sẵn do tổ chức, hệ thống hay nguồn công khai thu thập, là đầu vào bắt buộc cho Computer Project MAS291.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Xác suất đi chiều xuôi (biết quy luật → đoán kết cục mẫu); thống kê đi chiều ngược (từ dữ liệu mẫu → suy luận về tổng thể chưa biết).</li>
  <li>Mỗi chương của MAS291 đều xuất phát từ một mốc lịch sử có thật — từ thư Pascal–Fermat (1654), Bernoulli (1713) tới Gauss (1809), Gosset (1908), Fisher (1925) và Neyman–Pearson (1933).</li>
  <li>MAS291 đứng trên nền MAE101 (tích phân) và phép đếm (MAD101), mở thẳng sang A/B test, đo hiệu năng backend, kiểm thử, phân tích log, Data Science và Machine Learning.</li>
  <li>Nhớ bảng lệch chương từ Web Ch 5 trở đi (Web Ch 5 = Montgomery Ch 6 cho tới Web Ch 10 = Montgomery Ch 11) và đủ cả 4 điều kiện qua môn (chuyên cần ≥ 80%, mọi cột &gt; 0, FE ≥ 4.0, Total ≥ 5.0).</li>
  <li>Thư viện chuẩn Python 3 (<code>statistics</code>, <code>math</code>, <code>random</code>) cùng <code>tk.py</code> giúp bạn tự kiểm mọi phép tính và nhìn tận mắt Luật số lớn mà không cần cài thêm thư viện ngoài.</li>
  <li>Đăng ký đề tài Computer Project ngay từ hôm nay để mỗi Mốc dự án cuối chương góp dần thành bài báo cáo và bảo vệ hoàn chỉnh ở buổi 57–59.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Giáo trình chính (FLM)</span><span class="v">Douglas C. Montgomery &amp; George C. Runger, <em>Applied Statistics and Probability for Engineers</em>, John Wiley &amp; Sons (bản 4–7; bản 7 ISBN 9781119718871). Mọi ký hiệu, định nghĩa và bảng tra trong MAS291 bám sát sách này.</span></div>
  <div class="kv"><span class="k">Tài liệu phụ &amp; phần mềm (FLM)</span><span class="v">Mario F. Triola, <em>Elementary Statistics Using Excel</em> (3rd ed., Addison-Wesley); phần mềm thống kê ghi trong FLM: Excel (+ add-on DDXL) và Maxima, kết hợp Python 3 thư viện chuẩn trên web này.</span></div>
</div>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thống miễn phí của Viện Tiêu chuẩn và Công nghệ Hoa Kỳ (kiểm soát chất lượng SPC, phân phối, kiểm định, hồi quy).</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics 2e</span><span class="lc-sub">Giáo trình thống kê nhập môn miễn phí, giải thích dễ hiểu với nhiều ví dụ tính tay và bài tập luyện thêm.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Python 3 — thư viện chuẩn statistics</span><span class="lc-sub">Tài liệu gốc cho mean, median, variance (chia n − 1), pvariance (chia n), stdev, quantiles và NormalDist.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Problem_of_points" target="_blank" rel="noopener">
  <span class="lc-ico">🎲</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — Problem of points (Pascal &amp; Fermat, 1654)</span><span class="lc-sub">Nguồn gốc lịch sử chuỗi thư năm 1654 khởi đầu lý thuyết xác suất hiện đại.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/History_of_statistics" target="_blank" rel="noopener">
  <span class="lc-ico">🕰️</span>
  <span class="lc-body"><span class="lc-title">Wikipedia — History of statistics</span><span class="lc-sub">Tổng quan lịch sử thống kê qua các mốc Bernoulli, Bayes, Gauss, Galton, Gosset, Fisher và Neyman–Pearson.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291 — Luyện đề PT &amp; FE</span><span class="lc-sub">Luyện tập đề Progress Test và Final Exam đúng cấu trúc bấm giờ thật.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.2 — Tư duy thống kê &amp; thu thập dữ liệu</span><span class="lc-sub">Bước vào Montgomery Chương 1 (FLM buổi 1–2): biến thiên, tham số vs thống kê và các kiểu thu thập dữ liệu.</span></span>
</a>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">A.2 — Computer Project từ A đến Z</span><span class="lc-sub">Hướng dẫn trọn gói chọn dữ liệu thứ cấp, phân tích bằng Excel/Python, viết báo cáo và bảo vệ ở buổi 57–59.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-0-8-bat-dau-tai-day">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Học sâu sau MAS291: Statistics &amp; Data Science (/courses)</span><span class="lc-sub">Đi sâu vào EDA, bootstrap, thống kê Bayes, A/B test và suy luận nhân quả cho công việc thực tế.</span></span>
</a>
</div>
`,
    },
  ],
};
