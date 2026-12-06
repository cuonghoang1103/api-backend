/**
 * MAS291 — chương 11 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-12-01T12:13.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 11,
  lessons: [
    {
      title: "A.2 — The computer project from A to Z: data, questions, analysis, report and defence|||A.2 — Computer project từ A đến Z: dữ liệu, câu hỏi, phân tích, báo cáo và bảo vệ",
      slug: "mas291-d11-2-computer-project-a-z",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hướng dẫn trọn gói Computer Project MAS291 (15%, buổi 57–59): chọn dữ liệu thứ cấp, đặt câu hỏi kiểm định, chạy Excel ToolPak & Python chuẩn, cấu trúc slide/báo cáo, bảo vệ và tránh bẫy nhân quả, p-hacking.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 11 · Lesson A.2 · Computer Project (15%) · Montgomery Ch 1, 6, 8–11 · FLM sessions 57–59</span>
<h2>Running the MAS291 Computer Project from A to Z: secondary data, testable questions, Excel &amp; Python analysis, report, and defence</h2>
<p class="lead">The Computer Project accounts for <strong>15% of your MAS291 final grade</strong> (presented in <strong>FLM sessions 57–59</strong>, aligned with <strong>CLO7–CLO9</strong> across Montgomery Chapters 8–11). This guide walks you through the entire workflow: picking valid secondary data, turning vague ideas into testable statistical hypotheses, running every step simultaneously in <strong>Excel (Data Analysis ToolPak)</strong> and <strong>standard-library Python 3</strong>, structuring your slides and report, answering the toughest defence questions, and avoiding the two deadliest traps — <em>claiming causation from observational data</em> and <em>p-hacking</em>.</p>

<div class="callout warn"><strong>Syllabus reminder (check with your lecturer first):</strong> According to the MAS291 FLM syllabus, the project is graded with <strong>deliverables (slides, report, data &amp; source files) ≤ 50%</strong> and <strong>in-class presentation &amp; Q&amp;A ≥ 50%</strong>. The syllabus explicitly names <strong>Excel (+ DDXL add-on)</strong> and <strong>Maxima</strong> as statistical software (see also <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-mem-thong-ke">Lesson A.1</a>). Using Python alongside Excel is a huge advantage for reproducibility and your future software/data career, but if you want to submit Python code as your primary software, ask your lecturer beforehand or include an Excel workbook matching every number.</div>

<h3>0. Read the symbols, syllabus rules, and key phrases first</h3>
<p>Unlike single-topic chapters, the Computer Project ties together every inference tool from Web Chapters 1, 5, 7, 8, 9, and 10 (Montgomery Chapters 1, 6, 8, 9, 10, and 11). Before opening Excel or Python, lock in the symbols and English terms that appear in both defence questions and Final Exam questions:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Secondary data</span><span class="v">Existing data collected by a public agency, research organisation, or documented repository that you cite properly — required input for the MAS291 Computer Project.</span></div>
  <div class="kv"><span class="k">x̄, s, s², p̂</span><span class="v">Sample statistics ("x-bar", sample standard deviation, sample variance dividing by n − 1, sample proportion) computed from your dataset to estimate population parameters μ, σ, σ², p.</span></div>
  <div class="kv"><span class="k">H₀ and H₁</span><span class="v">Null hypothesis ("H-zero", status quo with = sign) and alternative hypothesis ("H-one", the research claim you test using data).</span></div>
  <div class="kv"><span class="k">α and P-value</span><span class="v">Significance level α ("alpha", typically 0.05) vs. P-value (probability of seeing a test statistic at least as extreme as yours IF H₀ were true). Reject H₀ when P-value &lt; α.</span></div>
  <div class="kv"><span class="k">β̂₀, β̂₁, R², r</span><span class="v">Estimated intercept and slope ("beta-hat"), coefficient of determination R² (share of variance in Y explained by X), and linear correlation coefficient r.</span></div>
  <div class="kv"><span class="k">FWER = 1 − (1 − α)<sup>m</sup></span><span class="v">Family-Wise Error Rate: probability of making at least one Type I error (false positive) when running m independent tests at level α.</span></div>
</div>

<table>
  <thead><tr><th>Syllabus requirement</th><th>Exact rule (FLM sylID 13136)</th><th>What happens if you ignore it</th></tr></thead>
  <tbody>
    <tr><td>Weight &amp; passing gate</td><td>15% of final grade; must be strictly &gt; 0 to pass MAS291</td><td>Score 0 on the project = automatic fail even if Final Exam is 10/10</td></tr>
    <tr><td>Data source</td><td>Group collects <strong>secondary data</strong> (topic may be suggested by lecturer) with clear citation</td><td>Fabricated numbers or uncited screenshots get rejected or heavily penalised</td></tr>
    <tr><td>Scope (CLO7–CLO9)</td><td>Self-formulated questions + statistical inference about a <strong>population</strong> (Montgomery Ch 8–11)</td><td>Stopping at bar charts and averages (descriptive stats only) misses the core CLOs</td></tr>
    <tr><td>Software</td><td>At least one statistical software (Excel + DDXL / Maxima; Python as verifiable companion)</td><td>Manual calculator numbers with no auditable spreadsheet or script lose deliverable marks</td></tr>
    <tr><td>Grading split</td><td>Deliverables (slides, report, source files) <strong>≤ 50%</strong> · Presentation &amp; Q&amp;A <strong>≥ 50%</strong></td><td>Letting one teammate do Excel while others read slides loses the majority of your grade</td></tr>
  </tbody>
</table>

<h3>1. Finding valid secondary data and formulating testable questions</h3>
<p><strong>Secondary data</strong> is data already collected and published by someone else (a government bureau, an international agency, a benchmark suite, or a public repository), as opposed to <strong>primary data</strong> that you collect yourself via surveys or experiments. In MAS291, using documented secondary data lets your group focus on <em>statistical thinking and inference</em> rather than spending weeks distributing Google Forms with 15 biased replies from friends.</p>

<p><strong>Where to find trustworthy public datasets:</strong></p>
<ul>
  <li><strong>Official statistical portals:</strong> General Statistics Office of Vietnam (GSO), World Bank Open Data, WHO Global Health Observatory, UN Data, or national open-data portals (clean definitions, clear sampling methodology).</li>
  <li><strong>Academic &amp; engineering repositories:</strong> UCI Machine Learning Repository, NIST engineering datasets, or documented benchmark datasets on Kaggle/GitHub <em>that link back to the original collecting institution</em> (avoid anonymous CSVs with no metadata or units).</li>
  <li><strong>Everyday IT/engineering topics from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">Lesson 0.3</a>:</strong> public web/API latency benchmarks, open student-score datasets, rental housing listings, electricity consumption records, or bus waiting-time logs. If you want to use self-collected logs from your own web app, ask your lecturer first whether they accept primary logs.</li>
</ul>

<p><strong>Four-point checklist before locking your dataset:</strong> (1) verifiable public source with exact units for every column, (2) at least <strong>n ≥ 30 valid rows</strong> after cleaning (or ≥ 15 per group when comparing two groups, checking approximate normality), (3) at least <strong>two quantitative variables</strong> (for regression and correlation) plus <strong>one binary grouping variable</strong> (for two-sample comparison), and (4) clear citation recorded immediately: <em>Author/Organisation (Year), Dataset Title (Version), URL, Access Date</em>.</p>

<p><strong>Turning vague curiosity into testable statistical questions:</strong> A defence panel will immediately challenge questions like "Is version v2 better?" or "Does payload affect speed?" because "better" and "affect" are not population parameters. Every project question must name (a) the <strong>population parameter</strong> (μ, μ₁ − μ₂, p₁ − p₂, β₁, or ρ), (b) the <strong>exact hypotheses H₀ and H₁</strong>, and (c) the <strong>matching Montgomery method</strong>:</p>

<table>
  <thead><tr><th>Vague question (weak)</th><th>Testable statistical question (strong)</th><th>Hypotheses &amp; Montgomery section</th></tr></thead>
  <tbody>
    <tr><td>"How fast is API v2?"</td><td>"What is the 95% confidence interval for the population mean latency μ of API v2, and is μ below the 180 ms SLA?"</td><td>CI for μ (8.2) &amp; one-sample t-test H₀: μ = 180 vs. H₁: μ &lt; 180 (9.3)</td></tr>
    <tr><td>"Is v2 faster than v1?"</td><td>"Is the population mean latency of v1 strictly higher than v2 (μ₁ − μ₂ &gt; 0) without assuming equal variances?"</td><td>Two-sample Welch t-test H₀: μ₁ − μ₂ = 0 vs. H₁: μ₁ − μ₂ &gt; 0 (10.2)</td></tr>
    <tr><td>"Does v2 meet SLA more often?"</td><td>"Is the population SLA pass proportion (&lt; 200 ms) higher in v2 than in v1?"</td><td>Pooled two-proportion z-test H₀: p₁ = p₂ vs. H₁: p₂ &gt; p₁ &amp; unpooled CI (10.6)</td></tr>
    <tr><td>"Does payload size affect latency?"</td><td>"Is there a significant linear relationship between payload size X (KB) and latency Y (ms), and how much does Y change per extra KB?"</td><td>Simple linear regression &amp; t-test H₀: β₁ = 0 vs. H₁: β₁ ≠ 0 (11.2, 11.4, 11.8)</td></tr>
  </tbody>
</table>

<h3>2. The 5-step analysis pipeline — side by side in Excel and standard-library Python</h3>
<p>Treat your Computer Project as a deterministic data pipeline: anyone who opens your folder should be able to reproduce every table and P-value from the raw CSV in one minute.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Clean</span><span class="lz-t">Audit &amp; clean raw data</span><span class="lz-d">Remove exact duplicates, log missing values (NA), catch impossible values (e.g., negative latency), and flag 1.5·IQR outliers without silently deleting valid records.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Describe</span><span class="lz-t">Numerical &amp; visual EDA</span><span class="lz-d">Compute x̄, median, s, Q₁, Q₃, IQR; draw histogram, box plot, and scatter plot to check skewness, outliers, and linear trends (Montgomery Ch 6).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Estimate</span><span class="lz-t">Confidence intervals</span><span class="lz-d">Build 95% CIs for μ, μ₁ − μ₂, and p₂ − p₁ to quantify precision and practical effect size (Montgomery Ch 8 &amp; 10).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Test</span><span class="lz-t">Hypothesis testing</span><span class="lz-d">Run one-sample t, two-sample Welch/pooled t, and two-proportion z tests; report test statistic, df, critical value, P-value, and conclusion in context (Ch 9–10).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Model</span><span class="lz-t">Regression &amp; correlation</span><span class="lz-d">Fit ŷ = β̂₀ + β̂₁x, inspect R², r, ANOVA F₀, t-test for β₁, residual pattern, and state limits on extrapolation &amp; causation (Montgomery Ch 11).</span></div>
</div>

<p><strong>Turning on Excel Data Analysis ToolPak (takes 30 seconds):</strong> In Excel on Windows, go to <code>File → Options → Add-ins → Manage: Excel Add-ins → Go… → check Analysis ToolPak → OK</code>. On macOS, go to <code>Tools → Excel Add-ins… → check Analysis ToolPak → OK</code>. A <strong>Data Analysis</strong> button appears on the <strong>Data</strong> ribbon tab, giving you one-click <em>Descriptive Statistics</em>, <em>t-Test: Two-Sample Assuming Equal / Unequal Variances</em>, and <em>Regression</em>.</p>

<p><strong>Core formulas you must understand (never treat Excel as a black box):</strong></p>

<div class="formula"><span class="lbl">1 · Outlier fences (Montgomery 6.4) &amp; One-sample t CI / test (Montgomery 8.2, 9.3)</span>IQR = Q₃ − Q₁ · Fences: [Q₁ − 1.5 · IQR , Q₃ + 1.5 · IQR]<br>100(1 − α)% CI for μ: x̄ ± t<sub>α/2, n−1</sub> · (s / √n) · Test statistic: t₀ = (x̄ − μ₀) / (s / √n)</div>

<div class="formula"><span class="lbl">2 · Two-sample Welch t (Montgomery 10.2) &amp; Two-proportion test / CI (Montgomery 10.6)</span>t₀ = (x̄₁ − x̄₂ − Δ₀) / √(s₁² / n₁ + s₂² / n₂) · ν = ⌊ (s₁²/n₁ + s₂²/n₂)² / ( (s₁²/n₁)²/(n₁ − 1) + (s₂²/n₂)²/(n₂ − 1) ) ⌋<br>Pooled test (H₀: p₁ = p₂): p̂ = (X₁ + X₂) / (n₁ + n₂) · z₀ = (p̂₁ − p̂₂) / √( p̂(1 − p̂)(1/n₁ + 1/n₂) )<br>Unpooled CI for p₁ − p₂: (p̂₁ − p̂₂) ± z<sub>α/2</sub> · √( p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ )</div>

<div class="formula"><span class="lbl">3 · Simple linear regression, R², and slope test (Montgomery 11.2, 11.4, 11.8)</span>β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> · β̂₀ = ȳ − β̂₁x̄ · SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub> · σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2)<br>R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub> = r² · se(β̂₁) = √(σ̂² / S<sub>xx</sub>) · t₀ = β̂₁ / se(β̂₁) (df = n − 2) · F₀ = MS<sub>R</sub> / MS<sub>E</sub> = t₀²</div>

<p><strong>Conditions to verify before trusting these formulas:</strong> (a) random/independent observations, (b) for t-based CI/tests, the underlying population is approximately normal (especially critical when n &lt; 30 — inspect a histogram or box plot for severe skew/outliers), (c) for large-sample proportion tests, expected counts n₁p̂, n₁(1 − p̂), n₂p̂, n₂(1 − p̂) are all ≥ 5, and (d) for regression, the scatter plot shows a roughly linear trend and residuals have constant spread without strong curvature.</p>

<p><strong>Side-by-side mapping: Montgomery formula ↔ Excel ↔ Python standard library + <code>tk.py</code></strong> (unlike <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-mem-thong-ke">Lesson A.1</a> which showed third-party numpy/scipy, every Python function below runs with zero extra installs):</p>

<table>
  <thead><tr><th>Task</th><th>Excel formula / ToolPak</th><th>Python 3 stdlib + <code>tk.py</code></th><th>Subtle mismatch to watch</th></tr></thead>
  <tbody>
    <tr><td>Mean, sample SD, variance</td><td><code>AVERAGE</code>, <code>STDEV.S</code>, <code>VAR.S</code></td><td><code>mean</code>, <code>stdev</code>, <code>variance</code></td><td>Never use <code>STDEV.P</code> or <code>pstdev</code> for sample data (divides by n instead of n − 1)</td></tr>
    <tr><td>Quartiles (Montgomery)</td><td><code>QUARTILE.EXC(range, 1)</code></td><td><code>quantiles(x, n=4, method="exclusive")</code></td><td><code>QUARTILE.INC</code> uses a different formula; Montgomery (n + 1)/4 matches <code>EXC</code></td></tr>
    <tr><td>95% t margin of error</td><td><code>CONFIDENCE.T(0.05, s, n)</code></td><td><code>t_ppf(0.975, n - 1) * s / sqrt(n)</code></td><td><code>CONFIDENCE.NORM</code> uses z (known σ); use <code>CONFIDENCE.T</code> when σ is unknown</td></tr>
    <tr><td>One-sample t P-value</td><td><code>T.DIST(t0, df, TRUE)</code> (left)<br><code>T.DIST.2T(ABS(t0), df)</code> (2-sided)</td><td><code>t_cdf(t0, df)</code> (left)<br><code>2 * (1 - t_cdf(abs(t0), df))</code></td><td>Check 1-sided vs. 2-sided carefully; never feed a negative t into <code>T.DIST.2T</code></td></tr>
    <tr><td>Two-sample t-test</td><td>ToolPak: <em>t-Test: Two-Sample Assuming Unequal Variances</em></td><td>Welch formula + <code>math.floor(nu)</code> + <code>t_cdf</code></td><td>Excel rounds Welch df to the <em>nearest</em> integer, while Montgomery 10.2 rounds <em>down</em> (<code>floor</code>) — note this if df differs by 1</td></tr>
    <tr><td>Simple linear regression</td><td>ToolPak: <em>Regression</em> (or <code>SLOPE</code>, <code>INTERCEPT</code>, <code>RSQ</code>, <code>CORREL</code>)</td><td>S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> + <code>t_cdf(abs(t0), n - 2)</code></td><td>Excel prints <code>Multiple R = |r|</code> (always non-negative!); take the sign of r from β̂₁</td></tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Goal: estimate or test ONE population mean μ?</div><div class="lz-nsub">σ almost never known in real project data → use <strong>one-sample t</strong> (df = n − 1; Excel <code>CONFIDENCE.T</code>, <code>T.DIST</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Goal: compare TWO group means μ₁ vs. μ₂?</div><div class="lz-nsub">Independent groups → default to <strong>Welch t-test</strong> (Unequal Variances) unless equal variance is justified (then pooled t, df = n₁ + n₂ − 2). Before/after on the SAME subjects → paired t-test (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">Lesson 9.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Goal: compare TWO pass/conversion rates p₁ vs. p₂?</div><div class="lz-nsub">Check all four counts ≥ 5 → use <strong>pooled z-test</strong> for H₀: p₁ = p₂, and <strong>unpooled SE</strong> for the confidence interval (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">Lesson 9.6</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Goal: model how quantitative Y changes with quantitative X?</div><div class="lz-nsub">Draw scatter plot first → if roughly linear, run <strong>Simple Linear Regression</strong> (Excel ToolPak Regression), test H₀: β₁ = 0 (df = n − 2), and inspect residuals.</div></div></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p>To show how a full Computer Project flows from raw data to defence-ready conclusions, all four worked examples below follow one cohesive case study: an engineering group analysing a <strong>hypothetical secondary benchmark dataset</strong> of API latency comparing version <code>v1</code> and version <code>v2</code> (same domain as cuongthai.com, <em>hypothetical numbers</em>).</p>

<h4>Example 1 (Easy — Cleaning, EDA &amp; 1.5·IQR outlier audit; Montgomery 6.1 &amp; 6.4)</h4>
<p><strong>Problem:</strong> A raw extract contains 15 rows of API <code>v2</code> response times (ms, hypothetical data): <code>(101, 142), (102, 148), (103, 151), (104, 155), (104, 155), (105, NA), (106, −12), (107, 158), (108, 160), (109, 162), (110, 166), (111, 170), (112, 174), (113, 178), (114, 252)</code>. Clean the dataset, compute x̄, median, s², s, Q₁, Q₃, IQR, and check for outliers using Montgomery's 1.5·IQR fence. Then run a sensitivity check without the outlier.</p>
<p><strong>Step 1 — Audit &amp; clean:</strong> Remove 1 duplicate (<code>id = 104</code> appears twice), 1 missing value (<code>id = 105: NA</code>), and 1 physically impossible negative latency (<code>id = 106: −12 ms</code>, clock error). That leaves <strong>n = 12</strong> sorted valid values: <code>142, 148, 151, 155, 158, 160, 162, 166, 170, 174, 178, 252</code>.</p>
<p><strong>Step 2 — Mean, sample variance, and standard deviation:</strong><br>
Σx<sub>i</sub> = 142 + 148 + 151 + 155 + 158 + 160 + 162 + 166 + 170 + 174 + 178 + 252 = 2016.<br>
x̄ = 2016 / 12 = <strong>168.0000 ms</strong>.<br>
Σ(x<sub>i</sub> − 168)² = (−26)² + (−20)² + (−17)² + (−13)² + (−10)² + (−8)² + (−6)² + (−2)² + 2² + 6² + 10² + 84² = 8934.<br>
s² = 8934 / (12 − 1) = 8934 / 11 ≈ <strong>812.1818 ms²</strong> · s = √812.1818 ≈ <strong>28.4988 ms</strong>.</p>
<p><strong>Step 3 — Quartiles (Montgomery (n + 1)/4 rule) &amp; outlier fences:</strong><br>
Position of Q₁ = (12 + 1) / 4 = 3.25 → between x₃ = 151 and x₄ = 155: Q₁ = 151 + 0.25 · (155 − 151) = <strong>152.0000</strong>.<br>
Median Q₂ = (x₆ + x₇) / 2 = (160 + 162) / 2 = <strong>161.0000</strong>.<br>
Position of Q₃ = 3(12 + 1) / 4 = 9.75 → between x₉ = 170 and x₁₀ = 174: Q₃ = 170 + 0.75 · (174 − 170) = <strong>173.0000</strong>.<br>
IQR = Q₃ − Q₁ = 173.0 − 152.0 = <strong>21.0000 ms</strong>.<br>
Lower fence = 152.0 − 1.5(21.0) = 120.5000 · Upper fence = 173.0 + 1.5(21.0) = <strong>204.5000 ms</strong> · Extreme upper fence = 173.0 + 3(21.0) = <strong>236.0000 ms</strong>.</p>
<p><strong>Step 4 — Conclusion &amp; sensitivity check:</strong> Since <strong>252.0 &gt; 236.0</strong>, request 114 is an <strong>extreme outlier</strong> (e.g., cold start or GC pause). If we temporarily exclude 252.0 (n = 11, sum = 1764): x̄ drops from 168.0000 to <strong>160.3636 ms</strong> and s plunges from 28.4988 to <strong>11.1200 ms</strong>, whereas the median barely moves (161.0 → 160.0 ms). In your project report, <em>never silently delete 252.0</em> — report both results and explain its engineering cause.</p>
<pre><code class="language-python"><span class="tok-comment"># 01-clean-eda.py — Example 1: Data cleaning, EDA &amp; 1.5*IQR outlier check</span>
from statistics import mean, median, variance, stdev, quantiles

raw_rows = [
    (101, 142.0), (102, 148.0), (103, 151.0), (104, 155.0),
    (104, 155.0),  <span class="tok-comment"># duplicate request_id</span>
    (105, None),   <span class="tok-comment"># missing value (NA)</span>
    (106, -12.0),  <span class="tok-comment"># clock error (negative latency)</span>
    (107, 158.0), (108, 160.0), (109, 162.0), (110, 166.0),
    (111, 170.0), (112, 174.0), (113, 178.0), (114, 252.0),
]

seen_ids = set()
clean = []
removed = {"duplicate": 0, "missing": 0, "invalid": 0}

for req_id, val in raw_rows:
    if req_id in seen_ids:
        removed["duplicate"] += 1
        continue
    seen_ids.add(req_id)
    if val is None:
        removed["missing"] += 1
        continue
    if val &lt;= 0:
        removed["invalid"] += 1
        continue
    clean.append(val)

clean.sort()
n = len(clean)
q1, q2, q3 = quantiles(clean, n=4, method="exclusive")  <span class="tok-comment"># matches Montgomery &amp; Excel QUARTILE.EXC</span>
iqr = q3 - q1
lower_fence = q1 - 1.5 * iqr
upper_fence = q3 + 1.5 * iqr
extreme_upper = q3 + 3.0 * iqr
outliers = [x for x in clean if x &lt; lower_fence or x &gt; upper_fence]
no_outliers = [x for x in clean if lower_fence &lt;= x &lt;= upper_fence]

print(f"Tong dong tho = {len(raw_rows)} | Bi loai: {removed}")
print(f"Tap sach (n = {n}): {clean}")
print(f"Sum(x) = {sum(clean):.4f}")
print(f"x_bar = {mean(clean):.4f} | median = {median(clean):.4f}")
print(f"s^2 = {variance(clean):.4f} | s = {stdev(clean):.4f}")
print(f"Q1 = {q1:.4f} | Q2 = {q2:.4f} | Q3 = {q3:.4f} | IQR = {iqr:.4f}")
print(f"Rao 1.5*IQR: [{lower_fence:.4f}, {upper_fence:.4f}] | Rao cuc tren 3*IQR = {extreme_upper:.4f}")
print(f"Ngoai lai phat hien: {outliers}")
print("--- Phan tich do nhay (khi tam tach ngoai lai) ---")
print(f"n_no_out = {len(no_outliers)} | x_bar_no_out = {mean(no_outliers):.4f} | median_no_out = {median(no_outliers):.4f}")
print(f"s_no_out = {stdev(no_outliers):.4f}")</code></pre>
<div class="out">Tong dong tho = 15 | Bi loai: {'duplicate': 1, 'missing': 1, 'invalid': 1}
Tap sach (n = 12): [142.0, 148.0, 151.0, 155.0, 158.0, 160.0, 162.0, 166.0, 170.0, 174.0, 178.0, 252.0]
Sum(x) = 2016.0000
x_bar = 168.0000 | median = 161.0000
s^2 = 812.1818 | s = 28.4988
Q1 = 152.0000 | Q2 = 161.0000 | Q3 = 173.0000 | IQR = 21.0000
Rao 1.5*IQR: [120.5000, 204.5000] | Rao cuc tren 3*IQR = 236.0000
Ngoai lai phat hien: [252.0]
--- Phan tich do nhay (khi tam tach ngoai lai) ---
n_no_out = 11 | x_bar_no_out = 160.3636 | median_no_out = 160.0000
s_no_out = 11.1200</div>

<h4>Example 2 (Medium — 95% CI &amp; one-sample t-test against an SLA target; Montgomery 8.2 &amp; 9.3)</h4>
<p><strong>Problem:</strong> On a clean random sample of <strong>n = 16</strong> requests from API <code>v2</code> (ms, hypothetical data): <code>146, 152, 156, 160, 162, 164, 166, 168, 170, 172, 174, 176, 178, 182, 186, 192</code>, assume latency is approximately normal and σ is unknown. (a) Construct a 95% two-sided confidence interval for the population mean latency μ. (b) Test at α = 0.05 whether the true mean latency of <code>v2</code> is <em>strictly less than</em> the 180 ms SLA target.</p>
<p><strong>Identify the method:</strong> Keywords "unknown σ", "approximately normal", and "strictly less than 180" → <strong>one-sample t</strong> with <strong>df = n − 1 = 15</strong>, left-tailed test H₀: μ = 180 vs. H₁: μ &lt; 180.</p>
<p><strong>Step-by-step calculation:</strong><br>
x̄ = 2704 / 16 = <strong>169.0000 ms</strong> · s = <strong>12.3935 ms</strong> · SE = s / √16 = 12.3935 / 4 = <strong>3.0984 ms</strong>.<br>
(a) 95% CI: t<sub>0.025, 15</sub> = 2.1314 (Montgomery table prints 2.131; using 2.131 gives margin 6.6027 vs. exact 6.6041 — tiny 0.0014 table rounding difference).<br>
Margin of error (Excel <code>CONFIDENCE.T(0.05, 12.3935, 16)</code>) = 2.1314 × 3.0984 = <strong>6.6041 ms</strong>.<br>
95% CI for μ = 169.0000 ± 6.6041 = <strong>(162.3959, 175.6041) ms</strong>.<br>
(b) Hypothesis test: t₀ = (169.0000 − 180) / 3.0984 = −11 / 3.0984 = <strong>−3.5502</strong>.<br>
Left-tail critical cutoff: −t<sub>0.05, 15</sub> = <strong>−1.7531</strong>. Exact P-value (Excel <code>T.DIST(-3.5502, 15, TRUE)</code>) = <strong>0.0015</strong>.<br>
<strong>Conclusion:</strong> Since t₀ = −3.5502 &lt; −1.7531 (equivalently P-value = 0.0015 &lt; 0.05), we <strong>reject H₀</strong>. There is strong statistical evidence at α = 0.05 that the population mean latency of API <code>v2</code> is below 180 ms. For the 95% CI, we are 95% confident that the interval (162.40, 175.60) ms contains the fixed unknown μ — meaning that if we repeated the sampling procedure many times, about 95% of the intervals constructed this way would contain μ.</p>
<pre><code class="language-python"><span class="tok-comment"># 02-ci-ttest.py — Example 2: 95% CI &amp; one-sample t-test (Montgomery 8.2 &amp; 9.3)</span>
import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

v2 = [146, 152, 156, 160, 162, 164, 166, 168, 170, 172, 174, 176, 178, 182, 186, 192]
n = len(v2)
df = n - 1
x_bar = mean(v2)
s = stdev(v2)
se = s / math.sqrt(n)

t_crit_ci = t_ppf(0.975, df)  <span class="tok-comment"># t_{0.025, 15}</span>
me = t_crit_ci * se           <span class="tok-comment"># matches Excel CONFIDENCE.T(0.05, s, n)</span>
ci_lo = x_bar - me
ci_hi = x_bar + me

mu0 = 180.0
t0 = (x_bar - mu0) / se
t_crit_test = t_ppf(0.95, df)
p_val_left = t_cdf(t0, df)    <span class="tok-comment"># matches Excel T.DIST(t0, df, TRUE)</span>

print(f"n = {n} | df = {df}")
print(f"x_bar = {x_bar:.4f} ms | s = {s:.4f} ms | SE = {se:.4f} ms")
print(f"t_(0.025, 15) = {t_crit_ci:.4f} | Margin of error (CONFIDENCE.T) = {me:.4f}")
print(f"95% CI cho mu = ({ci_lo:.4f}, {ci_hi:.4f}) ms")
print(f"Kiem dinh H0: mu = 180 vs H1: mu &lt; 180 (alpha = 0.05):")
print(f"t0 = {t0:.4f} | -t_(0.05, 15) = {-t_crit_test:.4f}")
print(f"P-value (duoi trai) = {p_val_left:.4f}")
print("Ket luan:", "Bac bo H0 (du bang chung mu &lt; 180 ms)" if p_val_left &lt; 0.05 else "Khong bac bo H0")</code></pre>
<div class="out">n = 16 | df = 15
x_bar = 169.0000 ms | s = 12.3935 ms | SE = 3.0984 ms
t_(0.025, 15) = 2.1314 | Margin of error (CONFIDENCE.T) = 6.6041
95% CI cho mu = (162.3959, 175.6041) ms
Kiem dinh H0: mu = 180 vs H1: mu &lt; 180 (alpha = 0.05):
t0 = -3.5502 | -t_(0.05, 15) = -1.7531
P-value (duoi trai) = 0.0015
Ket luan: Bac bo H0 (du bang chung mu &lt; 180 ms)</div>

<h4>Example 3 (Upper-medium — Two-group comparison: Welch t-test &amp; two-proportion test; Montgomery 10.2 &amp; 10.6)</h4>
<p><strong>Problem:</strong> (A) Compare API <code>v1</code> (n₁ = 16, hypothetical latencies: <code>152, 160, 166, 170, 174, 178, 180, 184, 188, 192, 196, 200, 204, 210, 216, 222</code>) against <code>v2</code> (n₂ = 16 from Example 2). Without assuming equal variances, test H₀: μ₁ − μ₂ = 0 vs. H₁: μ₁ − μ₂ &gt; 0 at α = 0.05 and build a 95% CI for μ₁ − μ₂. (B) In a larger log sample, 114 of 150 requests on <code>v1</code> met the &lt; 200 ms SLA versus 132 of 150 on <code>v2</code>. Test H₀: p₁ = p₂ vs. H₁: p₂ &gt; p₁ at α = 0.05 and construct a 95% CI for p₂ − p₁.</p>
<p><strong>Part A — Welch two-sample t-test (Montgomery 10.2):</strong><br>
<code>v1</code>: x̄₁ = 187.0000, s₁ = 20.2517, s₁² = 410.1333 · <code>v2</code>: x̄₂ = 169.0000, s₂ = 12.3935, s₂² = 153.6000.<br>
Difference = 187.0000 − 169.0000 = <strong>18.0000 ms</strong> · SE = √(410.1333/16 + 153.6000/16) = √(25.6333 + 9.6000) = √35.2333 = <strong>5.9358 ms</strong>.<br>
Welch–Satterthwaite df: ν = (35.2333)² / (25.6333² / 15 + 9.6000² / 15) = 1241.3878 / 49.9485 = 24.8533 → round <strong>down</strong> (Montgomery 10.2) to <strong>ν = 24</strong> (note: Excel's Unequal Variances tool rounds 24.85 to 25 — mention this rounding rule if asked at defence!).<br>
t₀ = 18.0000 / 5.9358 = <strong>3.0325</strong> &gt; t<sub>0.05, 24</sub> = <strong>1.7109</strong> · One-sided P-value = <strong>0.0029</strong> &lt; 0.05 → <strong>Reject H₀</strong>.<br>
95% CI for μ₁ − μ₂: 18.0000 ± t<sub>0.025, 24</sub> · 5.9358 = 18.0000 ± 2.0639 × 5.9358 = <strong>(5.7492, 30.2508) ms</strong>.<br>
<em>Note on sidedness:</em> A two-sided 95% CI puts α/2 = 0.025 in each tail, so it is <strong>not</strong> directly equivalent to a one-sided test at α = 0.05 (which matches a two-sided 90% CI or a 95% one-sided lower confidence bound — here 18.0000 − 1.7109 × 5.9358 = <strong>7.8446 ms</strong>). Here the stricter two-sided 95% CI gives the same conclusion because its lower bound 5.75 &gt; 0, but exams typically require matching the CI's sidedness with α (and the same applies to Part B below).</p>
<p><strong>Part B — Two proportions (Montgomery 10.6 — pooled for test, UNPOOLED for CI):</strong><br>
p̂₁ = 114 / 150 = 0.7600 · p̂₂ = 132 / 150 = 0.8800 · Pooled p̂ = (114 + 132) / (150 + 150) = 246 / 300 = <strong>0.8200</strong>.<br>
Check large-sample counts: 150(0.82) = 123 ≥ 5 and 150(0.18) = 27 ≥ 5 (satisfied).<br>
SE<sub>pooled</sub> = √(0.82 × 0.18 × (1/150 + 1/150)) = <strong>0.0444</strong> · z₀ = (0.88 − 0.76) / 0.044362 = <strong>2.7050</strong> &gt; z<sub>0.05</sub> = 1.6449 · P-value = <strong>0.0034</strong> &lt; 0.05 → <strong>Reject H₀</strong>.<br>
95% CI (UNPOOLED!): SE<sub>unpooled</sub> = √(0.88 × 0.12 / 150 + 0.76 × 0.24 / 150) = <strong>0.0438</strong> → 0.1200 ± 1.9600 × 0.0438 = <strong>(0.0341, 0.2059)</strong> (i.e., <code>v2</code> improves SLA compliance by an estimated 3.4 to 20.6 percentage points).</p>
<pre><code class="language-python"><span class="tok-comment"># 03-two-sample.py — Example 3: Welch t-test (10.2) &amp; Two proportions (10.6)</span>
import math
from statistics import mean, variance, stdev
from tk import t_cdf, t_ppf, z_cdf, z_ppf

v1 = [152, 160, 166, 170, 174, 178, 180, 184, 188, 192, 196, 200, 204, 210, 216, 222]
v2 = [146, 152, 156, 160, 162, 164, 166, 168, 170, 172, 174, 176, 178, 182, 186, 192]

n1, n2 = len(v1), len(v2)
x1, x2 = mean(v1), mean(v2)
v_1, v_2 = variance(v1), variance(v2)
s1, s2 = stdev(v1), stdev(v2)
se_diff = math.sqrt(v_1 / n1 + v_2 / n2)

nu_exact = (v_1 / n1 + v_2 / n2) ** 2 / (
    (v_1 / n1) ** 2 / (n1 - 1) + (v_2 / n2) ** 2 / (n2 - 1)
)
nu = math.floor(nu_exact)  <span class="tok-comment"># Montgomery 10.2 rounds down</span>

t0 = (x1 - x2) / se_diff
t_crit_one = t_ppf(0.95, nu)
p_val_one = 1.0 - t_cdf(t0, nu)
t_crit_ci = t_ppf(0.975, nu)
ci_lo = (x1 - x2) - t_crit_ci * se_diff
ci_hi = (x1 - x2) + t_crit_ci * se_diff

print("=== PHAN A: WELCH T-TEST (v1 vs v2) ===")
print(f"v1: n1 = {n1}, x1_bar = {x1:.4f}, s1 = {s1:.4f}, s1^2 = {v_1:.4f}")
print(f"v2: n2 = {n2}, x2_bar = {x2:.4f}, s2 = {s2:.4f}, s2^2 = {v_2:.4f}")
print(f"Hieu x1_bar - x2_bar = {x1 - x2:.4f} ms | SE = {se_diff:.4f} ms")
print(f"df Welch chinh xac = {nu_exact:.4f} -&gt; lam tron xuong nu = {nu}")
print(f"t0 = {t0:.4f} | t_(0.05, {nu}) = {t_crit_one:.4f} | P-value (1-sided) = {p_val_one:.4f}")
print(f"95% CI cho (mu1 - mu2): ({ci_lo:.4f}, {ci_hi:.4f}) ms")

N1, X1 = 150, 114
N2, X2 = 150, 132
p1, p2 = X1 / N1, X2 / N2
p_pool = (X1 + X2) / (N1 + N2)
se_pool = math.sqrt(p_pool * (1 - p_pool) * (1 / N1 + 1 / N2))
z0 = (p2 - p1) / se_pool
z_crit = z_ppf(0.95)
p_val_prop = 1.0 - z_cdf(z0)
se_unpool = math.sqrt(p2 * (1 - p2) / N2 + p1 * (1 - p1) / N1)
z_ci = z_ppf(0.975)
ci_p_lo = (p2 - p1) - z_ci * se_unpool
ci_p_hi = (p2 - p1) + z_ci * se_unpool

print("=== PHAN B: HAI TY LE DAT SLA (v2 vs v1) ===")
print(f"p1_hat = {p1:.4f} ({X1}/{N1}) | p2_hat = {p2:.4f} ({X2}/{N2}) | p_pool = {p_pool:.4f}")
print(f"SE_pooled = {se_pool:.4f} | z0 = {z0:.4f} | z_0.05 = {z_crit:.4f} | P-value (1-sided) = {p_val_prop:.4f}")
print(f"SE_unpooled = {se_unpool:.4f} | 95% CI cho (p2 - p1) = ({ci_p_lo:.4f}, {ci_p_hi:.4f})")</code></pre>
<div class="out">=== PHAN A: WELCH T-TEST (v1 vs v2) ===
v1: n1 = 16, x1_bar = 187.0000, s1 = 20.2517, s1^2 = 410.1333
v2: n2 = 16, x2_bar = 169.0000, s2 = 12.3935, s2^2 = 153.6000
Hieu x1_bar - x2_bar = 18.0000 ms | SE = 5.9358 ms
df Welch chinh xac = 24.8533 -&gt; lam tron xuong nu = 24
t0 = 3.0325 | t_(0.05, 24) = 1.7109 | P-value (1-sided) = 0.0029
95% CI cho (mu1 - mu2): (5.7492, 30.2508) ms
=== PHAN B: HAI TY LE DAT SLA (v2 vs v1) ===
p1_hat = 0.7600 (114/150) | p2_hat = 0.8800 (132/150) | p_pool = 0.8200
SE_pooled = 0.0444 | z0 = 2.7050 | z_0.05 = 1.6449 | P-value (1-sided) = 0.0034
SE_unpooled = 0.0438 | 95% CI cho (p2 - p1) = (0.0341, 0.2059)</div>

<h4>Example 4 (FE-level — Simple linear regression &amp; decoding every cell of Excel Regression Output; Montgomery 11.2, 11.4, 11.8)</h4>
<p><strong>Problem:</strong> Ten benchmark runs (hypothetical data) record response payload size x (KB) and latency y (ms): <code>x = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]</code> and <code>y = [126, 130, 149, 148, 168, 165, 188, 185, 210, 211]</code>. Fit the least-squares line ŷ = β̂₀ + β̂₁x, compute R², r, σ̂², se(β̂₁), test H₀: β₁ = 0 vs. H₁: β₁ ≠ 0 at α = 0.05, build a 95% CI for β₁, predict ŷ at x = 75 KB, and verify every cell of Excel's <em>SUMMARY OUTPUT</em> and <em>ANOVA</em> table.</p>
<p><strong>Step-by-step calculation:</strong><br>
n = 10, df<sub>error</sub> = n − 2 = 8 · x̄ = 55.0000 KB · ȳ = 168.0000 ms.<br>
S<sub>xx</sub> = Σ(x<sub>i</sub> − 55)² = 2·(45² + 35² + 25² + 15² + 5²) = <strong>8250.0000</strong>.<br>
S<sub>yy</sub> = Σ(y<sub>i</sub> − 168)² = <strong>8280.0000</strong> · S<sub>xy</sub> = Σ(x<sub>i</sub> − 55)(y<sub>i</sub> − 168) = <strong>8110.0000</strong>.<br>
Slope: β̂₁ = 8110 / 8250 = <strong>0.9830 ms/KB</strong> · Intercept: β̂₀ = 168 − 0.983030 × 55 = <strong>113.9333 ms</strong>.<br>
Sum of squares: SS<sub>T</sub> = 8280.0000 · SS<sub>R</sub> = β̂₁ · S<sub>xy</sub> = (8110/8250) × 8110 = <strong>7972.3758</strong> · SS<sub>E</sub> = 8280 − 7972.3758 = <strong>307.6242</strong>.<br>
Residual variance: σ̂² = MS<sub>E</sub> = 307.6242 / 8 = <strong>38.4530</strong> · Standard Error (Excel cell) = √38.4530 = <strong>6.2011 ms</strong>.<br>
Goodness of fit: R² = 7972.3758 / 8280 = <strong>0.9628</strong> (96.28% of latency variation is linearly explained by payload size) · r = 8110 / √(8250 × 8280) = <strong>0.9812</strong> (Excel prints <code>Multiple R = 0.9812</code>).<br>
Slope significance test: se(β̂₁) = √(38.4530 / 8250) = <strong>0.0683</strong> · t₀ = 0.983030 / 0.068272 = <strong>14.3989</strong> (check: F₀ = MS<sub>R</sub> / MS<sub>E</sub> = 7972.3758 / 38.4530 = <strong>207.3276 = 14.3989²</strong>!) · P-value = <strong>0.000001</strong> &lt; 0.05 → <strong>Reject H₀</strong>.<br>
95% CI for β₁ (t<sub>0.025, 8</sub> = 2.3060): 0.9830 ± 2.3060 × 0.0683 = <strong>(0.8256, 1.1405) ms/KB</strong>.<br>
Interpolation at x = 75 KB (safe because 75 lies inside [10, 100]): ŷ = 113.9333 + 0.983030 × 75 = <strong>187.6606 ms</strong>. (Do <em>not</em> extrapolate to x = 500 KB — payload compression or TCP buffering may break linearity outside the observed range!)</p>
<pre><code class="language-python"><span class="tok-comment"># 04-regression-excel.py — Example 4: Simple linear regression &amp; Excel Regression Output</span>
import math
from statistics import mean
from tk import t_cdf, t_ppf

x = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
y = [126, 130, 149, 148, 168, 165, 188, 185, 210, 211]
n = len(x)
df_err = n - 2

x_bar, y_bar = mean(x), mean(y)
S_xx = sum((xi - x_bar) ** 2 for xi in x)
S_yy = sum((yi - y_bar) ** 2 for yi in y)
S_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))

b1 = S_xy / S_xx
b0 = y_bar - b1 * x_bar
SS_T = S_yy
SS_R = b1 * S_xy
SS_E = SS_T - SS_R
MS_R, MS_E = SS_R / 1.0, SS_E / df_err
se_reg = math.sqrt(MS_E)
R2 = SS_R / SS_T
R2_adj = 1.0 - (1.0 - R2) * (n - 1) / df_err
r = S_xy / math.sqrt(S_xx * S_yy)

se_b1 = math.sqrt(MS_E / S_xx)
se_b0 = math.sqrt(MS_E * (1.0 / n + (x_bar ** 2) / S_xx))
t_b1, t_b0 = b1 / se_b1, b0 / se_b0
p_b1 = 2.0 * (1.0 - t_cdf(abs(t_b1), df_err))
p_b0 = 2.0 * (1.0 - t_cdf(abs(t_b0), df_err))
F0 = MS_R / MS_E

t_crit = t_ppf(0.975, df_err)
b1_lo, b1_hi = b1 - t_crit * se_b1, b1 + t_crit * se_b1
y_pred_75 = b0 + b1 * 75.0

print(f"n = {n} | x_bar = {x_bar:.4f} | y_bar = {y_bar:.4f}")
print(f"S_xx = {S_xx:.4f} | S_yy = {S_yy:.4f} | S_xy = {S_xy:.4f}")
print("=== SUMMARY OUTPUT (khop Excel Data Analysis -&gt; Regression) ===")
print(f"Multiple R      = {abs(r):.4f} (r = {r:.4f})")
print(f"R Square        = {R2:.4f}")
print(f"Adjusted R Sq   = {R2_adj:.4f}")
print(f"Standard Error  = {se_reg:.4f} (sigma_hat^2 = MS_E = {MS_E:.4f})")
print(f"Observations    = {n}")
print("=== ANOVA ===")
print(f"Regression: df = 1 | SS = {SS_R:.4f} | MS = {MS_R:.4f} | F = {F0:.4f}")
print(f"Residual  : df = {df_err} | SS = {SS_E:.4f} | MS = {MS_E:.4f}")
print(f"Total     : df = {n - 1} | SS = {SS_T:.4f}")
print(f"Kiem tra F0 == t_b1^2: {F0:.4f} vs {t_b1**2:.4f}")
print("=== COEFFICIENTS ===")
print(f"Intercept : Coef = {b0:.4f} | SE = {se_b0:.4f} | t Stat = {t_b0:.4f} | P-value = {p_b0:.6f}")
print(f"Payload_KB: Coef = {b1:.4f} | SE = {se_b1:.4f} | t Stat = {t_b1:.4f} | P-value = {p_b1:.6f}")
print(f"95% CI cho beta1 (t_(0.025,8) = {t_crit:.4f}): ({b1_lo:.4f}, {b1_hi:.4f})")
print(f"Du bao y_hat tai x = 75 KB: {y_pred_75:.4f} ms")</code></pre>
<div class="out">n = 10 | x_bar = 55.0000 | y_bar = 168.0000
S_xx = 8250.0000 | S_yy = 8280.0000 | S_xy = 8110.0000
=== SUMMARY OUTPUT (khop Excel Data Analysis -&gt; Regression) ===
Multiple R      = 0.9812 (r = 0.9812)
R Square        = 0.9628
Adjusted R Sq   = 0.9582
Standard Error  = 6.2011 (sigma_hat^2 = MS_E = 38.4530)
Observations    = 10
=== ANOVA ===
Regression: df = 1 | SS = 7972.3758 | MS = 7972.3758 | F = 207.3276
Residual  : df = 8 | SS = 307.6242 | MS = 38.4530
Total     : df = 9 | SS = 8280.0000
Kiem tra F0 == t_b1^2: 207.3276 vs 207.3276
=== COEFFICIENTS ===
Intercept : Coef = 113.9333 | SE = 4.2361 | t Stat = 26.8957 | P-value = 0.000000
Payload_KB: Coef = 0.9830 | SE = 0.0683 | t Stat = 14.3989 | P-value = 0.000001
95% CI cho beta1 (t_(0.025,8) = 2.3060): (0.8256, 1.1405)
Du bao y_hat tai x = 75 KB: 187.6606 ms</div>

<h3>3. Two deadly project traps: claiming causation and p-hacking</h3>
<p>Every semester, two conceptual mistakes turn an otherwise clean Excel workbook into a low defence score — and in the real world, they cause bad product decisions and misleading marketing claims.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Claiming causation from observational secondary data ("X causes Y").</strong> Almost all secondary datasets (public health tables, city rent listings, historical web logs) come from <strong>observational or retrospective studies</strong>, NOT randomised <strong>designed experiments</strong> (review <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">Lesson 1.2</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">Lesson 10.6</a>). Suppose your dataset shows strong correlation between ice-cream sales and drowning incidents, or between number of database queries and user churn. A lurking <strong>confounding variable</strong> (summer heat, or complex enterprise accounts) can drive both! <strong>Fix:</strong> In your report and slides, write <em>"X is linearly associated with Y"</em> or <em>"X predicts Y"</em> — NEVER <em>"X causes Y"</em> unless units were randomly assigned to treatments. Also remember Anscombe's quartet (1973): four completely different scatter plots can share the same x̄, ȳ, r, and regression line — always plot your data first!</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — p-hacking (fishing for P-value &lt; 0.05).</strong> Suppose a student downloads a dataset with 20 numeric columns, has no plan, runs 20 hypothesis tests in Excel until one column happens to give P-value = 0.032, and then builds the entire slide deck around that single "significant discovery" while hiding the other 19 tests. Even when <em>every single H₀ is 100% true</em> (pure random noise!), the probability of getting at least one false positive across m = 20 independent tests at α = 0.05 is <strong>1 − (1 − 0.05)<sup>20</sup> = 0.6415 (64.15%)</strong>! Another sneaky form of p-hacking is deleting outliers one by one until P drops from 0.061 to 0.044. <strong>Fix:</strong> Write down your 2–4 hypotheses and cleaning rules <em>before</em> running tests, report non-significant results honestly (a "no significant difference" finding is completely valid in statistics!), and mention Bonferroni adjustment (α* = α / m) if testing multiple hypotheses simultaneously.</p></div>

<p><strong>Bad-actor angle (how these traps are abused in real life):</strong> Dishonest vendors and clickbait blogs routinely run dozens of subgroup cuts on observational data ("users aged 25–30 on Tuesdays clicked 18% more, p = 0.04!") and headline it as a causal breakthrough. Learning to ask <em>"Was this an observational dataset? How many tests did you run before picking this one? What is the confidence interval, not just the P-value?"</em> protects you both at your MAS291 defence and on the job.</p>

<h3>4. Report &amp; slide structure, plus the defence Q&amp;A playbook</h3>
<p>Remember the FLM syllabus split: <strong>deliverables ≤ 50%, presentation &amp; Q&amp;A ≥ 50%</strong>. Organise your submission folder cleanly so the lecturer can verify any number in seconds, and rehearse defence answers as a whole team.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Folder &amp; Raw Data</span><span class="lz-v"><code>data_raw.csv</code> (untouched original), <code>data_clean.csv</code>, <code>analysis.xlsx</code> (with live formulas, NOT pasted values), and optional <code>analysis.py</code> + <code>tk.py</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Written Report (6–10 pages)</span><span class="lz-v">1. Problem &amp; cited secondary source · 2. Cleaning log &amp; EDA charts · 3. Testable questions (H₀/H₁) · 4. CI, Hypothesis Tests &amp; Regression (assumptions + results) · 5. Practical meaning &amp; limitations (observational caveat) · 6. Conclusion &amp; references.</span></div>
  <div class="lz-layer"><span class="lz-k">Slide Deck (8–10 slides, 10–12 min)</span><span class="lz-v">1 title + team roles · 1 dataset &amp; citation · 1 cleaning + EDA visual · 4–5 slides for key inference findings (one takeaway + one clean chart/summary table per slide — NEVER paste a tiny full-screen Excel dump!) · 1 limitations &amp; conclusion.</span></div>
  <div class="lz-layer"><span class="lz-k">Live Defence (≥ 50% weight)</span><span class="lz-v">Every member explains at least one statistical method AND can open Excel/Python live to point out where t₀, df, P-value, and R² come from.</span></div>
</div>

<p><strong>Six questions defence panels love to ask — and how to answer sharply:</strong></p>
<table>
  <thead><tr><th>Panel question</th><th>Weak answer (loses marks)</th><th>Strong answer (full marks)</th></tr></thead>
  <tbody>
    <tr><td>"Why did you use a t-test instead of a z-test?"</td><td>"Because Excel has a t-test button."</td><td>"Because the population standard deviation σ is unknown and estimated by sample s; replacing σ with s adds uncertainty, which follows Student's t distribution with df = n − 1 (Montgomery 8.2/9.3)."</td></tr>
    <tr><td>"What does P-value = 0.0029 actually mean?"</td><td>"There is a 0.29% chance that H₀ is true." (WRONG!)</td><td>"Assuming H₀ (no difference) were true, the probability of observing a test statistic at least as extreme as t₀ = 3.0325 purely by sampling chance is 0.29%. Since 0.0029 &lt; α = 0.05, we reject H₀."</td></tr>
    <tr><td>"Why Equal vs. Unequal Variances (pooled vs. Welch)?"</td><td>"We just clicked the first one."</td><td>"Our two sample variances differed noticeably (410.13 vs. 153.60), so we did not assume σ₁² = σ₂² and chose Welch's t-test (Unequal Variances) as the safer default."</td></tr>
    <tr><td>"Why did you keep (or remove) that outlier?"</td><td>"Removing it made our P-value smaller." (p-hacking!)</td><td>"We only deleted provable logging errors (duplicates, negative latency). For valid extreme value 252 ms (&gt; Q₃ + 1.5·IQR), we kept it and also ran a sensitivity check showing our main conclusion holds either way."</td></tr>
    <tr><td>"R² = 0.96 means X causes Y, right?"</td><td>"Yes, 96% caused by X." (WRONG!)</td><td>"No. R² = 0.9628 means 96.28% of the variance in Y is linearly explained by X in this sample. Because this is observational secondary data, we conclude strong linear association, not causation."</td></tr>
    <tr><td>"Your result was 'fail to reject H₀' — did your project fail?"</td><td>"Yes, our data didn't work."</td><td>"No! Failing to reject H₀ simply means the sample did not provide sufficient evidence against H₀ at α = 0.05 (not that H₀ is proven true). We also report the 95% CI to show the plausible range of the effect."</td></tr>
  </tbody>
</table>

<h3>🐍 Check it with Python</h3>
<p>Save the script below alongside <code>tk.py</code> as <code>project_demo.py</code> and run it from your terminal with <code>python3 project_demo.py</code> (macOS/Linux) or <code>py project_demo.py</code> (Windows). Part A demonstrates a one-click reproducible pipeline from raw CSV text (cleaning → grouped summary → ASCII scatter plot), and Part B runs a 5,000-project Monte Carlo simulation proving how p-hacking inflates the false-positive rate from 5% to ~64% — and how Bonferroni brings it back down.</p>
<pre><code class="language-python"><span class="tok-comment"># 05-full-pipeline-and-phacking.py — Reproducible pipeline + Monte Carlo p-hacking proof</span>
import csv
import io
import math
import random
from statistics import mean, stdev, quantiles
from tk import t_ppf

<span class="tok-comment"># --- PART A: REPRODUCIBLE PIPELINE FROM CSV (100% stdlib) ---</span>
CSV_DATA = """id,group,payload_kb,latency_ms
1,v1,20,164
2,v1,35,178
3,v1,50,192
4,v1,65,204
5,v1,80,218
6,v1,45,186
7,v2,20,148
8,v2,35,160
9,v2,50,170
10,v2,65,182
11,v2,80,194
12,v2,45,166
13,v2,50,NA
14,v1,30,-5
"""

rows = []
for r in csv.DictReader(io.StringIO(CSV_DATA.strip())):
    if r["latency_ms"] in ("", "NA"):
        continue
    lat = float(r["latency_ms"])
    pay = float(r["payload_kb"])
    if lat &lt;= 0 or pay &lt;= 0:
        continue
    rows.append((r["group"], pay, lat))

print("=== PHAN A: PIPELINE TAI LAP (CSV -&gt; BIEU DO ASCII -&gt; SUY LUAN) ===")
print(f"So dong hop le sau lam sach: {len(rows)}")
for g in ("v1", "v2"):
    vals = [r[2] for r in rows if r[0] == g]
    q1, q2, q3 = quantiles(vals, n=4, method="exclusive")
    bar = "#" * round(mean(vals) / 10)
    print(f"Nhom {g}: n={len(vals)} | mean={mean(vals):.2f} | sd={stdev(vals):.2f} | IQR={q3-q1:.2f} | {bar}")

v2_pts = sorted((r[1], r[2]) for r in rows if r[0] == "v2")
print("Scatter ASCII nhom v2 (payload_kb -&gt; latency_ms):")
for pay, lat in v2_pts:
    dots = "." * int((lat - 140) / 2)
    print(f"  x={pay:4.0f} KB | {dots}* ({lat:.0f} ms)")

<span class="tok-comment"># --- PART B: MONTE CARLO SIMULATION OF P-HACKING ---</span>
random.seed(291)
TRIALS = 5000
M_TESTS = 20
N_SAMPLE = 25
SQRT_N = math.sqrt(N_SAMPLE)
ALPHA = 0.05
ALPHA_BONF = ALPHA / M_TESTS
T_CRIT_RAW = t_ppf(1.0 - ALPHA / 2.0, N_SAMPLE - 1)
T_CRIT_BONF = t_ppf(1.0 - ALPHA_BONF / 2.0, N_SAMPLE - 1)

false_pos_single = 0
false_pos_hacked = 0
false_pos_bonf = 0

for _ in range(TRIALS):
    hit_raw = False
    hit_bonf = False
    for m in range(M_TESTS):
        <span class="tok-comment"># Pure white noise: H0 (mu = 0) is 100% TRUE!</span>
        sample = [random.gauss(0.0, 1.0) for _ in range(N_SAMPLE)]
        m_val = sum(sample) / N_SAMPLE
        s_val = math.sqrt(sum((v - m_val) ** 2 for v in sample) / (N_SAMPLE - 1))
        t_stat = abs(m_val / (s_val / SQRT_N))
        if m == 0 and t_stat &gt; T_CRIT_RAW:
            false_pos_single += 1
        if t_stat &gt; T_CRIT_RAW:
            hit_raw = True
        if t_stat &gt; T_CRIT_BONF:
            hit_bonf = True
    if hit_raw:
        false_pos_hacked += 1
    if hit_bonf:
        false_pos_bonf += 1

theory_fwer = 1.0 - (1.0 - ALPHA) ** M_TESTS
theory_bonf = 1.0 - (1.0 - ALPHA_BONF) ** M_TESTS
print(f"=== PHAN B: MO PHONG BAY P-HACKING ({TRIALS} DU AN, H0 DUNG 100%) ===")
print(f"1 kiem dinh duy nhat (alpha=0.05): ty le sai lam loai I = {false_pos_single / TRIALS:.4f} (ly thuyet 0.0500)")
print(f"Thu {M_TESTS} bien roi chon cai dep nhat: ty le phat hien GIA = {false_pos_hacked / TRIALS:.4f} (ly thuyet {theory_fwer:.4f})")
print(f"Dung hieu chinh Bonferroni (alpha* = {ALPHA_BONF:.4f}): ty le sai = {false_pos_bonf / TRIALS:.4f} (ly thuyet {theory_bonf:.4f})")</code></pre>
<div class="out">=== PHAN A: PIPELINE TAI LAP (CSV -&gt; BIEU DO ASCII -&gt; SUY LUAN) ===
So dong hop le sau lam sach: 12
Nhom v1: n=6 | mean=190.33 | sd=19.08 | IQR=33.00 | ###################
Nhom v2: n=6 | mean=170.00 | sd=16.25 | IQR=28.00 | #################
Scatter ASCII nhom v2 (payload_kb -&gt; latency_ms):
  x=  20 KB | ....* (148 ms)
  x=  35 KB | ..........* (160 ms)
  x=  45 KB | .............* (166 ms)
  x=  50 KB | ...............* (170 ms)
  x=  65 KB | .....................* (182 ms)
  x=  80 KB | ...........................* (194 ms)
=== PHAN B: MO PHONG BAY P-HACKING (5000 DU AN, H0 DUNG 100%) ===
1 kiem dinh duy nhat (alpha=0.05): ty le sai lam loai I = 0.0526 (ly thuyet 0.0500)
Thu 20 bien roi chon cai dep nhat: ty le phat hien GIA = 0.6446 (ly thuyet 0.6415)
Dung hieu chinh Bonferroni (alpha* = 0.0025): ty le sai = 0.0546 (ly thuyet 0.0488)</div>
<p>Look at those numbers: when H₀ is 100% true, running 1 pre-planned test produces a false alarm about 5% of the time (simulated 5.26%). Fishing through 20 tests and cherry-picking the best one produces a <strong>fake "statistically significant" finding 64.46% of the time</strong> (theoretical 64.15%)! Tightening each test's threshold via Bonferroni (α* = 0.05 / 20 = 0.0025) slashes the family-wise false alarm rate right back near 5% (simulated 5.46% vs. theoretical 4.88%, differing slightly due to finite Monte Carlo runs).</p>

<h3>🎯 What the exam asks</h3>
<p>Even though the Computer Project itself is graded separately (15%), the exact concepts you practise here — distinguishing observational studies from designed experiments, reading regression ANOVA/summary outputs, choosing pooled vs. Welch t-tests, computing Type I error across multiple tests, and interpreting P-values correctly — appear regularly in <strong>PT3 and Final Exam</strong> papers.</p>

<p><strong>5 exam-style practice questions (all numbers verified by Python):</strong></p>
<ol>
  <li><strong>(Concept — Study design &amp; causation)</strong> A student group downloads five years of public hospital records and finds a strong negative correlation (r = −0.78) between daily walking steps and resting heart rate. Which statement is most accurate?<br>
  A. This is a designed experiment proving that walking lowers heart rate.<br>
  B. This is an observational/retrospective study showing linear association; causation cannot be concluded without controlling confounders or random assignment.<br>
  C. Because r is negative, walking has no useful relationship with heart rate.<br>
  D. Increasing sample size will convert this correlation into causation.<br>
  <strong>Answer: B.</strong> <em>Why A is a tempting trap:</em> A strong |r| feels convincing, but secondary historical records have no random treatment assignment (Montgomery 1.2).</li>

  <li><strong>(Regression output — reading SS<sub>T</sub> and r)</strong> In a simple linear regression output, the total corrected sum of squares is SS<sub>T</sub> = 240,000 and the sample correlation coefficient is r = −0.85. What are SS<sub>R</sub> and SS<sub>E</sub>?<br>
  A. SS<sub>R</sub> = 204,000 and SS<sub>E</sub> = 36,000<br>
  B. SS<sub>R</sub> = 173,400 and SS<sub>E</sub> = 66,600<br>
  C. SS<sub>R</sub> = 66,600 and SS<sub>E</sub> = 173,400<br>
  D. SS<sub>R</sub> = 120,000 and SS<sub>E</sub> = 120,000<br>
  <strong>Answer: B.</strong> R² = r² = (−0.85)² = 0.7225 → SS<sub>R</sub> = R² · SS<sub>T</sub> = 0.7225 × 240,000 = <strong>173,400</strong>, and SS<sub>E</sub> = 240,000 − 173,400 = <strong>66,600</strong>. <em>Trap A:</em> forgets to square r and multiplies by |r| = 0.85 (204,000).</li>

  <li><strong>(Multiple testing / p-hacking)</strong> An analyst runs m = 10 independent hypothesis tests, each at significance level α = 0.05, when all 10 null hypotheses are actually true. What is the probability of committing <em>at least one</em> Type I error?<br>
  A. 0.0500 · B. 0.5000 · C. 0.4013 · D. 0.0005<br>
  <strong>Answer: C.</strong> By the complement rule, P(at least one error) = 1 − (1 − 0.05)<sup>10</sup> = 1 − 0.95<sup>10</sup> ≈ <strong>0.4013</strong>. <em>Trap B:</em> naively adds 10 × 0.05 = 0.5000 (ignores overlap between independent events).</li>

  <li><strong>(Reading one-sample t-test output &amp; P-value)</strong> Software tests H₀: μ = 50 vs. H₁: μ ≠ 50 on n = 20 observations (x̄ = 52.4, s = 8.0) and reports t₀ = 1.3416, two-sided P-value = 0.1955. At α = 0.05, which conclusion is correct?<br>
  A. Reject H₀ because x̄ = 52.4 is greater than 50.<br>
  B. Reject H₀ because one-sided P-value = 0.0978 is close to 0.05.<br>
  C. Fail to reject H₀; there is insufficient evidence at α = 0.05 that μ differs from 50.<br>
  D. There is a 19.55% probability that H₀ is true.<br>
  <strong>Answer: C.</strong> Here |t₀| = 1.3416 &lt; t<sub>0.025, 19</sub> = 2.0930 and P = 0.1955 ≥ 0.05 → fail to reject H₀. <em>Trap D:</em> classic P-value misinterpretation — P-value is P(data as extreme | H₀ true), NEVER P(H₀ true | data).</li>

  <li><strong>(Pooled two-sample t-test from summary table)</strong> Two independent random samples come from normal populations with <em>assumed equal variances</em>: n₁ = 12, x̄₁ = 42.5, s₁ = 4.0 and n₂ = 15, x̄₂ = 38.5, s₂ = 5.0. What are the degrees of freedom and pooled test statistic t₀ for H₀: μ₁ = μ₂?<br>
  A. df = 25, t₀ = 2.2516 · B. df = 27, t₀ = 2.2516 · C. df = 25, t₀ = 2.3094 · D. df = 26, t₀ = 2.3094<br>
  <strong>Answer: A.</strong> df = 12 + 15 − 2 = 25 · s<sub>p</sub>² = (11·16 + 14·25) / 25 = 526 / 25 = 21.04 → s<sub>p</sub> = 4.5869 · t₀ = (42.5 − 38.5) / (4.5869 · √(1/12 + 1/15)) = <strong>2.2516</strong>. <em>Trap C:</em> uses the unpooled (Welch) SE instead of pooled s<sub>p</sub>, yielding 2.3094; <em>Trap B:</em> forgets to subtract 2 for df.</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># 06-de.py — Verify all 5 exam-style questions</span>
import math
from tk import t_cdf, t_ppf

print("Cau 1: Dap an B (Nghien cuu quan sat chi cho thay tuong quan, khong tu ket luan nhan qua)")

ss_t, r = 240000.0, -0.85
r2 = r ** 2
ss_r, ss_e = ss_t * r2, ss_t * (1.0 - r2)
print(f"Cau 2: R^2 = {r2:.4f} | SS_R = {ss_r:.4f} | SS_E = {ss_e:.4f} | Nhieu (dung |r|) = {ss_t * abs(r):.4f}")

m, alpha = 10, 0.05
print(f"Cau 3: P(&gt;=1 sai lam loai I) = {1.0 - (1.0 - alpha) ** m:.4f} | Nhieu (m*alpha) = {m * alpha:.4f} | Nhieu (alpha^m) = {alpha ** m:.6f}")

n4, xbar4, mu4, s4 = 20, 52.4, 50.0, 8.0
t0_4 = (xbar4 - mu4) / (s4 / math.sqrt(n4))
p_two_4 = 2.0 * (1.0 - t_cdf(abs(t0_4), n4 - 1))
p_one_4 = 1.0 - t_cdf(abs(t0_4), n4 - 1)
print(f"Cau 4: t0 = {t0_4:.4f} | t_(0.025,19) = {t_ppf(0.975, n4 - 1):.4f} | P_2sided = {p_two_4:.4f} | Nhieu (P_1sided) = {p_one_4:.4f}")

n1, x1, s1, n2, x2, s2 = 12, 42.5, 4.0, 15, 38.5, 5.0
df_pool = n1 + n2 - 2
sp2 = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / df_pool
sp = math.sqrt(sp2)
t0_5 = (x1 - x2) / (sp * math.sqrt(1.0 / n1 + 1.0 / n2))
t0_welch = (x1 - x2) / math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)
print(f"Cau 5: df = {df_pool} | sp^2 = {sp2:.4f} | sp = {sp:.4f} | t0_pooled = {t0_5:.4f} | Nhieu (Welch t0) = {t0_welch:.4f}")</code></pre>
<div class="out">Cau 1: Dap an B (Nghien cuu quan sat chi cho thay tuong quan, khong tu ket luan nhan qua)
Cau 2: R^2 = 0.7225 | SS_R = 173400.0000 | SS_E = 66600.0000 | Nhieu (dung |r|) = 204000.0000
Cau 3: P(&gt;=1 sai lam loai I) = 0.4013 | Nhieu (m*alpha) = 0.5000 | Nhieu (alpha^m) = 0.000000
Cau 4: t0 = 1.3416 | t_(0.025,19) = 2.0930 | P_2sided = 0.1955 | Nhieu (P_1sided) = 0.0978
Cau 5: df = 25 | sp^2 = 21.0400 | sp = 4.5869 | t0_pooled = 2.2516 | Nhieu (Welch t0) = 2.3094</div>

<p><strong>Quick exam self-checks:</strong> (1) R² is always in [0, 1] and equals r² (never negative, always ≤ |r|), (2) SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub>, (3) F₀ = t₀² in simple linear regression, (4) in Excel output, <code>Multiple R</code> is always ≥ 0 so check the sign of the slope before reporting r, and (5) probability of at least one error in m tests is always strictly less than m·α when m ≥ 2.</p>

<h3>How it works at a company</h3>
<p>During your OJT or as a backend/QA engineer (e.g., evaluating a new Node.js/PostgreSQL endpoint on cuongthai.com, <em>hypothetical data</em>), you run the exact same Computer Project workflow — except your "secondary data" comes from production SQL queries or load-test logs, and your "defence panel" is your Tech Lead and Product Manager:</p>
<div class="note-ct"><strong>Pre-registered release evaluation (cuongthai.com <code>/api/lessons</code>, hypothetical data):</strong> Before deploying release <code>v2</code>, the team locks the pass gate upfront to avoid moving the goalposts: instead of only checking whether the point drop reaches 20 ms alongside a test against zero, lock the strict criterion on the <strong>lower bound of the 95% CI ≥ 20 ms</strong> (or explicitly test H₁: μ₁ − μ₂ &gt; 20 at a pre-specified α), while monitoring tail latency <code>p95</code> as a guardrail.</div>
<pre><code class="language-python"><span class="tok-comment"># 07-company-sla-report.py — Release v2 performance sign-off report (hypothetical data)</span>
import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

lat_v1 = [172, 176, 180, 184, 188, 190, 194, 196, 198, 202, 204, 208, 210, 214, 218, 222, 226, 232, 240, 250]
lat_v2 = [148, 152, 156, 158, 160, 162, 164, 166, 168, 170, 172, 174, 176, 178, 180, 184, 188, 192, 198, 214]

def p95_approx(vals):
    s = sorted(vals)
    idx = math.ceil(0.95 * len(s)) - 1
    return s[idx]

n1, n2 = len(lat_v1), len(lat_v2)
m1, m2 = mean(lat_v1), mean(lat_v2)
sd1, sd2 = stdev(lat_v1), stdev(lat_v2)
se = math.sqrt(sd1 ** 2 / n1 + sd2 ** 2 / n2)
nu = math.floor(((sd1 ** 2 / n1 + sd2 ** 2 / n2) ** 2) / ((sd1 ** 2 / n1) ** 2 / (n1 - 1) + (sd2 ** 2 / n2) ** 2 / (n2 - 1)))
diff = m1 - m2

<span class="tok-comment"># Test H1: mu1 - mu2 &gt; 0 and H1: mu1 - mu2 &gt; 20</span>
t0 = diff / se
p_val = 1.0 - t_cdf(t0, nu)
t0_20 = (diff - 20.0) / se
p_val_20 = 1.0 - t_cdf(t0_20, nu)

<span class="tok-comment"># Two-sided 95% CI for (mu1 - mu2)</span>
t_ci = t_ppf(0.975, nu)
ci_lo, ci_hi = diff - t_ci * se, diff + t_ci * se

if ci_lo &gt;= 20 and p_val &lt; 0.05:
    verdict = "PASS - DUOC DEPLOY"
elif diff &gt;= 20 and p_val &lt; 0.05:
    verdict = "PASS CO DIEU KIEN - CAN DUOI KTC 95% &lt; 20 ms, NEN DO THEM MAU"
else:
    verdict = "FAIL"

print("=== BAO CAO DANH GIA RELEASE v2 (SO GIA DINH) ===")
print(f"v1: mean = {m1:.2f} ms | sd = {sd1:.2f} | p95 = {p95_approx(lat_v1)} ms")
print(f"v2: mean = {m2:.2f} ms | sd = {sd2:.2f} | p95 = {p95_approx(lat_v2)} ms")
print(f"Muc giam trung binh (v1 - v2) = {diff:.2f} ms | 95% CI = ({ci_lo:.2f}, {ci_hi:.2f}) ms")
print(f"Welch t0 (H1: mu1 - mu2 &gt; 0) = {t0:.4f} (df = {nu}) | P-value (1-sided) = {p_val:.6f}")
print(f"Welch t0 (H1: mu1 - mu2 &gt; 20) = {t0_20:.4f} (df = {nu}) | P-value (1-sided) = {p_val_20:.6f}")
print("Quyet dinh (tieu chi chat: can duoi KTC 95% &gt;= 20 ms):", verdict)</code></pre>
<div class="out">=== BAO CAO DANH GIA RELEASE v2 (SO GIA DINH) ===
v1: mean = 205.20 ms | sd = 21.48 | p95 = 240 ms
v2: mean = 173.00 ms | sd = 16.43 | p95 = 198 ms
Muc giam trung binh (v1 - v2) = 32.20 ms | 95% CI = (19.92, 44.48) ms
Welch t0 (H1: mu1 - mu2 &gt; 0) = 5.3249 (df = 35) | P-value (1-sided) = 0.000003
Welch t0 (H1: mu1 - mu2 &gt; 20) = 2.0175 (df = 35) | P-value (1-sided) = 0.025680
Quyet dinh (tieu chi chat: can duoi KTC 95% &gt;= 20 ms): PASS CO DIEU KIEN - CAN DUOI KTC 95% &lt; 20 ms, NEN DO THEM MAU</div>
<p>Look closely at what the 95% CI catches here: although the point reduction is 32.20 ms (≥ 20 ms), <code>p95</code> drops from 240 ms to 198 ms, and Welch t₀ = 5.3249 (df = 35, p = 0.000003) clearly rules out zero improvement, the <strong>lower bound of the two-sided 95% CI is 19.92 ms &lt; 20 ms</strong>. At the two-sided 95% confidence level, we have <strong>not yet ruled out</strong> a true reduction below 20 ms. Notice also that testing H₁: μ₁ − μ₂ &gt; 20 directly yields t₀ = 2.0175 (one-sided P-value = 0.0257 &lt; 0.05, matching the 95% one-sided lower bound 21.98 ms &gt; 20 ms, whereas the two-sided 95% CI uses α/2 = 0.025 per tail). Under the strict gate on the 95% CI lower bound, the right engineering call is <strong>conditional PASS — collect more samples</strong> to narrow the interval before an unconditional sign-off, rather than over-claiming from the point estimate alone.</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Your dashboard shows feature X correlates strongly (r = 0.82) with user retention. Should we force every user to use feature X?"</strong><br>
  <em>Short answer:</em> Not yet. Observational correlation is vulnerable to self-selection bias (power users both adopt feature X and stay longer). Run a randomised A/B test first to estimate the true causal lift before changing the product for everyone.</li>
  <li><strong>"Your teammate tested 15 metrics in an A/B test, one had p = 0.03, and wants to ship. What do you say?"</strong><br>
  <em>Short answer:</em> Flag the multiple-testing problem (p-hacking risk): across 15 tests at α = 0.05, there is over a 50% chance of seeing at least one false positive purely by chance. Ask whether that metric was the pre-registered primary metric, apply a multiple-testing correction (Bonferroni/Holm), or replicate on fresh traffic.</li>
  <li><strong>"You see 3 extreme outliers in API latency logs before running a t-test. Do you delete them?"</strong><br>
  <em>Short answer:</em> Never blindly delete. First verify whether they are instrumentation bugs (negative time, corrupted rows → remove and log) or real system events (cold starts, DB lock spikes → keep!). Run a sensitivity analysis with and without them, and also report robust summaries like median and p95.</li>
</ol>

<h3>★ Advanced / beyond the syllabus</h3>
<p><em>Note: The techniques below are <strong>outside the MAS291 syllabus</strong> and are NOT tested on PT or FE, but they make your Computer Project stand out and prepare you for real data work.</em></p>
<ul>
  <li><strong>Checking normality formally &amp; Q–Q plots:</strong> Beyond visual histograms, practitioners check normality via Q–Q plots or the Shapiro–Wilk test, and switch to non-parametric tests (Mann–Whitney U) or bootstrap intervals when data is heavily skewed.</li>
  <li><strong>Multiple-testing corrections:</strong> Besides Bonferroni (α* = α / m, strict), modern teams use Holm–Bonferroni or Benjamini–Hochberg (controlling False Discovery Rate). Learn the full details in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">Statistics &amp; Data Science — Lesson 5.5</a>.</li>
  <li><strong>Reproducible reports &amp; causal inference:</strong> To go beyond Excel into production data science (pandas, tidy data, Quarto notebooks, DAGs, and causal inference from observational data), continue with <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-1-4-tidy-data">Statistics &amp; Data Science 1.4</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">Lesson 5.2</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">Lesson 9.1</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-11-2-bao-cao-tai-lap">Lesson 11.2</a>, and <a href="/courses/python/learn?lessonSlug=py-10-2-pandas-doc-du-lieu">Python for Backend &amp; AI — Lesson 10.2</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Work by hand first:</strong> Take this clean 8-row mini-dataset (hypothetical data) of database rows returned <code>x = [1, 2, 3, 4, 5, 6, 7, 8]</code> (thousands) and response time <code>y = [94, 102, 100, 114, 112, 124, 122, 136]</code> (ms). Compute ȳ, s, and SE for y.</li>
    <li>Construct the <strong>95% confidence interval</strong> for μ<sub>y</sub> (use t<sub>0.025, 7</sub> = 2.3646) and test <strong>H₀: μ = 100 vs. H₁: μ &gt; 100</strong> at α = 0.05.</li>
    <li>Fit the simple linear regression line ŷ = β̂₀ + β̂₁x and compute r and R².</li>
    <li>Reproduce all numbers in Excel (<code>AVERAGE</code>, <code>STDEV.S</code>, <code>CONFIDENCE.T</code>, <code>SLOPE</code>, <code>INTERCEPT</code>, <code>CORREL</code>) and verify with the Python script below.</li>
    <li>Draft a 3-sentence defence conclusion that avoids claiming causation from observational logs.</li>
  </ol>
  <p><strong>Done when:</strong> Your hand calculation, Excel sheet, and Python output all match: <strong>ȳ = 113.0000 ms, s = 14.0611 ms, 95% CI = (101.2446, 124.7554) ms, t₀ = 2.6150 (P-value = 0.0173 &lt; 0.05 → reject H₀), ŷ = 88.1429 + 5.5238·x, r = 0.9623, R² = 0.9260</strong>.</p>
</div>
<pre><code class="language-python"><span class="tok-comment"># 08-practice.py — Practice: 8-row mini Computer Project verification</span>
import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

x = [1, 2, 3, 4, 5, 6, 7, 8]
y = [94, 102, 100, 114, 112, 124, 122, 136]
n = len(y)
df = n - 1

y_bar = mean(y)
s_y = stdev(y)
se_y = s_y / math.sqrt(n)
t_ci = t_ppf(0.975, df)
ci_lo = y_bar - t_ci * se_y
ci_hi = y_bar + t_ci * se_y

t0 = (y_bar - 100.0) / se_y
p_val = 1.0 - t_cdf(t0, df)

x_bar = mean(x)
S_xx = sum((xi - x_bar) ** 2 for xi in x)
S_yy = sum((yi - y_bar) ** 2 for yi in y)
S_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
b1 = S_xy / S_xx
b0 = y_bar - b1 * x_bar
r = S_xy / math.sqrt(S_xx * S_yy)
R2 = r ** 2

print(f"n = {n} | y_bar = {y_bar:.4f} ms | s = {s_y:.4f} ms | SE = {se_y:.4f} ms")
print(f"t_(0.025, 7) = {t_ci:.4f} | 95% CI cho mu = ({ci_lo:.4f}, {ci_hi:.4f}) ms")
print(f"Kiem dinh H0: mu = 100 vs H1: mu &gt; 100: t0 = {t0:.4f} | P-value = {p_val:.4f}")
print(f"Hoi quy: y_hat = {b0:.4f} + {b1:.4f}*x | r = {r:.4f} | R^2 = {R2:.4f}")</code></pre>
<div class="out">n = 8 | y_bar = 113.0000 ms | s = 14.0611 ms | SE = 4.9713 ms
t_(0.025, 7) = 2.3646 | 95% CI cho mu = (101.2446, 124.7554) ms
Kiem dinh H0: mu = 100 vs H1: mu &gt; 100: t0 = 2.6150 | P-value = 0.0173
Hoi quy: y_hat = 88.1429 + 5.5238*x | r = 0.9623 | R^2 = 0.9260</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Secondary data</span><span class="v">Pre-existing data collected by another source, cited clearly and analysed in your Computer Project.</span></div>
  <div class="kv"><span class="k">Statistical inference</span><span class="v">Drawing conclusions about population parameters (μ, p, β₁) from a sample using CIs, tests, and regression.</span></div>
  <div class="kv"><span class="k">Data Analysis ToolPak</span><span class="v">Built-in Excel add-in providing one-click Descriptive Statistics, two-sample t-tests, and Regression output.</span></div>
  <div class="kv"><span class="k">Sensitivity analysis</span><span class="v">Re-running an analysis with and without flagged outliers to check whether conclusions stay stable.</span></div>
  <div class="kv"><span class="k">Confounding variable</span><span class="v">A third hidden factor linked to both X and Y that creates spurious correlation in observational data.</span></div>
  <div class="kv"><span class="k">p-hacking</span><span class="v">Running many tests or tweaking cleaning rules until P &lt; 0.05 and reporting only the "lucky" result.</span></div>
  <div class="kv"><span class="k">Reproducibility</span><span class="v">Organising raw data, live Excel formulas, and clean Python scripts so anyone gets identical numbers.</span></div>
  <div class="kv"><span class="k">Practical vs. statistical significance</span><span class="v">Distinguishing whether an effect is unlikely by chance (P &lt; α) from whether its size (CI) actually matters.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>The MAS291 Computer Project is worth <strong>15%</strong> (must be &gt; 0 to pass), covers <strong>CLO7–CLO9</strong> (Montgomery Ch 8–11), uses cited <strong>secondary data</strong>, and grades <strong>live presentation &amp; Q&amp;A at ≥ 50%</strong>.</li>
  <li>Turn vague questions into <strong>testable hypotheses</strong> tied to population parameters (μ, μ₁ − μ₂, p₁ − p₂, β₁) before running software.</li>
  <li>Follow the 5-step pipeline: <strong>Clean → Describe (EDA) → Confidence Intervals → Hypothesis Tests → Regression</strong>, auditing outliers with 1.5·IQR and sensitivity checks rather than deleting them blindly.</li>
  <li>Cross-check Excel Data Analysis ToolPak against standard-library Python + <code>tk.py</code> — and know subtle differences like <code>QUARTILE.EXC</code>, <code>STDEV.S</code>, Welch df rounding, and <code>Multiple R = |r|</code>.</li>
  <li>Never claim <strong>causation</strong> from observational secondary data, and never <strong>p-hack</strong> by fishing across dozens of tests without reporting them or adjusting α.</li>
  <li>Use your final capstone lab (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-7-lab">Lesson R.7</a>) to polish your group's slides, report, and defence answers before sessions 57–59.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Official reference on exploratory data analysis, t-tests, outlier checks, and regression diagnostics.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 Official Documentation — statistics module</span><span class="lc-sub">Exact definitions of mean, stdev, variance, quantiles (exclusive vs. inclusive), and NormalDist.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics 2e</span><span class="lc-sub">Free peer-reviewed textbook with clear worked examples of confidence intervals, hypothesis tests, and linear regression.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-11-1-ke-chuyen">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Statistics &amp; Data Science — Storytelling with Data (Lesson 11.1)</span><span class="lc-sub">Learn how to turn statistical results into clear executive reports and honest visualisations at work.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAS291 Exam Practice Room</span><span class="lc-sub">Practise real PT and Final Exam questions on study design, confidence intervals, t-tests, and regression outputs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 11 · Bài A.2 · Computer Project (15%) · Montgomery Ch 1, 6, 8–11 · FLM buổi 57–59</span>
<h2>Làm Computer Project MAS291 từ A đến Z: dữ liệu thứ cấp, câu hỏi kiểm định, phân tích bằng Excel &amp; Python, báo cáo và bảo vệ</h2>
<p class="lead"><strong>Computer Project</strong> (<em>dự án thống kê bằng phần mềm</em>) chiếm <strong>15% tổng điểm môn MAS291</strong> (trình bày trước lớp vào <strong>FLM buổi 57–59</strong>, đánh giá trực tiếp <strong>CLO7–CLO9</strong> của Montgomery Chương 8–11 = Web Chương 7–10). Bài này dẫn bạn đi trọn vẹn từ con số 0 đến lúc đứng bảo vệ: chọn <em>dữ liệu thứ cấp</em> hợp lệ, biến câu hỏi mơ hồ thành giả thuyết kiểm định được, làm song song từng bước trên <strong>Excel (Data Analysis ToolPak)</strong> và <strong>Python 3 thư viện chuẩn</strong>, dựng báo cáo + slide gọn sạch, trả lời các câu hỏi xoáy của hội đồng, và né hai cái bẫy chết người — <em>kết luận nhân quả từ dữ liệu quan sát</em> và <em>p-hacking</em>.</p>

<div class="callout warn"><strong>Nhắc chuẩn syllabus (nhớ hỏi giảng viên lớp bạn trước):</strong> Theo syllabus FLM của MAS291, cơ cấu điểm dự án quy định <strong>sản phẩm nộp (slide, báo cáo, tệp dữ liệu và tệp nguồn) ≤ 50% điểm</strong>, còn <strong>trình bày và trả lời câu hỏi trên lớp ≥ 50% điểm</strong>. Syllabus nêu rõ công cụ thống kê là <strong>Excel (kèm add-on DDXL)</strong> và <strong>Maxima</strong> (xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-mem-thong-ke">Bài A.1</a>). Làm thêm Python song song với Excel giúp bạn tự kiểm chứng 100% đáp số và có ngay kỹ năng đi làm, nhưng nếu muốn nộp mã Python làm công cụ chính thì hãy hỏi giảng viên trước hoặc nộp kèm tệp Excel khớp từng con số.</div>

<h3>0. Đọc ký hiệu, luật syllabus và từ khoá tiếng Anh trước khi vào bài</h3>
<p>Khác với các chương học riêng từng công thức, Computer Project ghép toàn bộ công cụ từ Web Chương 1, 5, 7, 8, 9 và 10 (Montgomery Chương 1, 6, 8, 9, 10 và 11) thành một mạch phân tích hoàn chỉnh. Trước khi mở Excel hay viết Python, hãy nắm chắc cách đọc từng ký hiệu và thuật ngữ tiếng Anh hay gặp khi bảo vệ cũng như trong đề thi:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Secondary data (Dữ liệu thứ cấp)</span><span class="v">Dữ liệu có sẵn do cơ quan, tổ chức hay kho dữ liệu công khai thu thập và công bố, có trích dẫn nguồn rõ ràng — đầu vào bắt buộc của Computer Project MAS291.</span></div>
  <div class="kv"><span class="k">x̄, s, s², p̂</span><span class="v">Các thống kê mẫu ("ích-ngang", độ lệch chuẩn mẫu, phương sai mẫu chia cho n − 1, tỷ lệ mẫu "pê-mũ") tính từ tập dữ liệu để ước lượng tham số tổng thể μ ("muy"), σ ("xích-ma"), σ², p.</span></div>
  <div class="kv"><span class="k">H₀ và H₁</span><span class="v">Giả thuyết không ("Hát-không", luôn chứa dấu =, trạng thái mặc định) và giả thuyết đối ("Hát-một", điều bạn muốn dùng dữ liệu để kiểm chứng).</span></div>
  <div class="kv"><span class="k">α và P-value</span><span class="v">Mức ý nghĩa α ("an-pha", thường 0.05) và trị số P (xác suất thu được kết quả cực đoan ít nhất bằng mẫu của bạn NẾU H₀ đúng). Bác bỏ H₀ khi P-value &lt; α.</span></div>
  <div class="kv"><span class="k">β̂₀, β̂₁, R², r</span><span class="v">Hệ số chặn và hệ số góc ước lượng ("bê-ta-mũ"), hệ số xác định R² (tỉ lệ biến thiên của Y được giải thích tuyến tính bởi X), và hệ số tương quan tuyến tính r.</span></div>
  <div class="kv"><span class="k">FWER = 1 − (1 − α)<sup>m</sup></span><span class="v">Tỉ lệ sai lầm toàn họ (<em>Family-Wise Error Rate</em>): xác suất mắc ít nhất một sai lầm loại I (dương tính giả) khi chạy m phép kiểm định độc lập ở mức α.</span></div>
</div>

<table>
  <thead><tr><th>Yêu cầu của syllabus</th><th>Quy định chính xác (FLM sylID 13136)</th><th>Hậu quả nếu làm sai / bỏ qua</th></tr></thead>
  <tbody>
    <tr><td>Trọng số &amp; điều kiện qua</td><td>15% điểm tổng kết môn; bắt buộc &gt; 0 mới đủ điều kiện qua MAS291</td><td>0 điểm dự án = trượt môn ngay cả khi Final Exam 10/10</td></tr>
    <tr><td>Nguồn dữ liệu</td><td>Nhóm thu thập <strong>dữ liệu thứ cấp</strong> (đề tài có thể do giảng viên gợi ý), có trích nguồn</td><td>Tự bịa số liệu hoặc chụp ảnh bảng không rõ nguồn sẽ bị từ chối hoặc trừ nặng</td></tr>
    <tr><td>Phạm vi (CLO7–CLO9)</td><td>Tự đặt câu hỏi + <strong>suy luận thống kê về tổng thể</strong> (Montgomery Ch 8–11)</td><td>Chỉ vẽ biểu đồ cột và tính trung bình (dừng ở mô tả) sẽ mất điểm phần cốt lõi</td></tr>
    <tr><td>Phần mềm</td><td>Dùng ít nhất một phần mềm thống kê (Excel + DDXL / Maxima; Python kiểm chéo)</td><td>Chỉ ghi kết quả bấm máy cầm tay mà không có tệp Excel/code kiểm chứng sẽ bị trừ điểm sản phẩm</td></tr>
    <tr><td>Cơ cấu chấm điểm</td><td>Sản phẩm (slide, báo cáo, tệp nguồn) <strong>≤ 50%</strong> · Trình bày &amp; hỏi đáp <strong>≥ 50%</strong></td><td>Để 1 người gánh hết Excel còn các bạn khác chỉ đọc slide sẽ mất quá nửa số điểm</td></tr>
  </tbody>
</table>

<h3>1. Tìm dữ liệu thứ cấp hợp lệ và đặt câu hỏi kiểm định được</h3>
<p><strong>Dữ liệu thứ cấp</strong> (<em>secondary data</em>) là dữ liệu đã được cơ quan thống kê, tổ chức nghiên cứu hoặc hệ thống công khai thu thập sẵn — khác với <strong>dữ liệu sơ cấp</strong> (<em>primary data</em>) do bạn tự đi phát bảng khảo sát hay tự đo đạc. Ví dụ đời thường ở FPTU: thay vì bạn vội tạo Google Form gửi vào 3 nhóm chat ký túc xá rồi gom được 18 câu trả lời thiên lệch (toàn bạn thân chọn bừa), bạn tải bảng số liệu công khai có phương pháp thu thập rõ ràng để tập trung sức vào <em>tư duy suy luận thống kê</em>.</p>

<p><strong>Các nguồn dữ liệu thứ cấp công khai uy tín nên tìm:</strong></p>
<ul>
  <li><strong>Cổng dữ liệu chính thức:</strong> Tổng cục Thống kê Việt Nam (GSO), World Bank Open Data (Ngân hàng Thế giới), WHO Global Health Observatory (Tổ chức Y tế Thế giới), UN Data, hoặc các cổng dữ liệu mở cấp quốc gia (định nghĩa cột rõ ràng, đơn vị chuẩn, dễ trích dẫn).</li>
  <li><strong>Kho học thuật &amp; kỹ thuật:</strong> UCI Machine Learning Repository, kho dữ liệu kỹ thuật của NIST, hoặc tập dữ liệu trên Kaggle/GitHub <em>có dẫn nguồn tổ chức thu thập gốc</em> (tránh dùng tệp CSV vô danh không ghi đơn vị đo, không rõ ai thu thập năm nào).</li>
  <li><strong>Đề tài gần ngành Kỹ thuật phần mềm từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">Bài 0.3</a>:</strong> bộ benchmark độ trễ API công khai, điểm thi công khai, giá phòng trọ/vé xe niêm yết công khai, tiêu thụ điện ký túc xá, thời gian chờ xe buýt. Nếu bạn muốn dùng log tự thu thập từ đồ án SWP391 hay web riêng, hãy hỏi giảng viên trước xem có chấp nhận dữ liệu sơ cấp hay bắt buộc thứ cấp.</li>
</ul>

<p><strong>Bộ kiểm 4 tiêu chí trước khi chốt tập dữ liệu:</strong> (1) nguồn công khai kiểm chứng được và rõ đơn vị từng cột; (2) tối thiểu <strong>n ≥ 30 dòng hợp lệ</strong> sau làm sạch (hoặc mỗi nhóm ≥ 15 dòng khi so sánh hai nhóm, có kiểm tra phân phối gần chuẩn); (3) có tối thiểu <strong>2 biến định lượng</strong> (<em>quantitative variables</em> — để chạy hồi quy &amp; tương quan) kèm <strong>1 biến phân nhóm 2 mức</strong> (để so sánh hai mẫu); và (4) ghi ngay trích dẫn nguồn đầy đủ theo mẫu: <em>Tác giả/Tổ chức (Năm), Tên bộ dữ liệu (Phiên bản), Đường dẫn, Ngày truy cập</em>.</p>

<p><strong>Biến câu hỏi mơ hồ thành câu hỏi kiểm định được (<em>testable research questions</em>):</strong> Khi bảo vệ, câu hỏi kiểu "Bản v2 có ngon hơn không?" hay "Payload có ảnh hưởng tốc độ không?" sẽ bị hội đồng vặn ngay vì "ngon hơn" hay "ảnh hưởng" không đo được bằng tham số tổng thể. Mọi câu hỏi trong Computer Project phải gọi rõ: (a) <strong>tham số tổng thể</strong> cần suy luận (μ, μ₁ − μ₂, p₁ − p₂, β₁ hoặc ρ), (b) <strong>cặp giả thuyết H₀ / H₁</strong>, và (c) <strong>công cụ tương ứng trong Montgomery</strong>:</p>

<table>
  <thead><tr><th>Câu hỏi mơ hồ (yếu)</th><th>Câu hỏi kiểm định được (mạnh)</th><th>Giả thuyết &amp; mục Montgomery</th></tr></thead>
  <tbody>
    <tr><td>"API v2 chạy nhanh không?"</td><td>"Khoảng tin cậy 95% cho độ trễ trung bình tổng thể μ của API v2 là bao nhiêu, và μ có thực sự nhỏ hơn mức cam kết SLA 180 ms không?"</td><td>KTC cho μ (8.2) &amp; kiểm định t một mẫu H₀: μ = 180 vs. H₁: μ &lt; 180 (9.3)</td></tr>
    <tr><td>"Bản v2 có nhanh hơn v1 không?"</td><td>"Độ trễ trung bình tổng thể của v1 có cao hơn v2 (μ₁ − μ₂ &gt; 0) khi không giả định hai phương sai bằng nhau không?"</td><td>Kiểm định t hai mẫu Welch H₀: μ₁ − μ₂ = 0 vs. H₁: μ₁ − μ₂ &gt; 0 (10.2)</td></tr>
    <tr><td>"Bản v2 đạt SLA nhiều hơn không?"</td><td>"Tỷ lệ tổng thể request đạt SLA (&lt; 200 ms) của v2 có cao hơn v1 không?"</td><td>Kiểm định z gộp hai tỷ lệ H₀: p₁ = p₂ vs. H₁: p₂ &gt; p₁ &amp; KTC không gộp (10.6)</td></tr>
    <tr><td>"Payload có làm chậm API không?"</td><td>"Có tồn tại quan hệ tuyến tính có ý nghĩa giữa kích thước payload X (KB) và độ trễ Y (ms) không, và tăng thêm 1 KB thì Y tăng trung bình bao nhiêu ms?"</td><td>Hồi quy tuyến tính đơn &amp; kiểm định t cho H₀: β₁ = 0 vs. H₁: β₁ ≠ 0 (11.2, 11.4, 11.8)</td></tr>
  </tbody>
</table>

<h3>2. Quy trình 5 bước phân tích — làm song song bằng Excel và Python thư viện chuẩn</h3>
<p>Hãy coi Computer Project như một đường ống dữ liệu tái lập được (<em>reproducible pipeline</em>): bất kỳ ai mở thư mục nộp của bạn cũng có thể đi từ tệp CSV thô tới đúng từng bảng số liệu và P-value chỉ trong một phút.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Làm sạch</span><span class="lz-t">Soát lỗi &amp; làm sạch dữ liệu</span><span class="lz-d">Loại dòng trùng lặp, ghi nhận ô thiếu (NA), bắt giá trị vô lý (như độ trễ âm), và gắn cờ ngoại lai 1.5·IQR (tuyệt đối không xoá lén dữ liệu thật).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Mô tả</span><span class="lz-t">Thống kê mô tả &amp; EDA</span><span class="lz-d">Tính x̄, trung vị, s, Q₁, Q₃, IQR; vẽ histogram, box plot và biểu đồ phân tán (scatter plot) để nhìn độ lệch, ngoại lai và xu hướng tuyến tính (Montgomery Ch 6).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Ước lượng</span><span class="lz-t">Khoảng tin cậy (CI)</span><span class="lz-d">Dựng khoảng tin cậy 95% cho μ, μ₁ − μ₂ và p₂ − p₁ để đo độ chính xác ước lượng và độ lớn hiệu ứng thực tế (Montgomery Ch 8 &amp; 10).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Kiểm định</span><span class="lz-t">Kiểm định giả thuyết</span><span class="lz-d">Chạy kiểm định t một mẫu, t hai mẫu (Welch/pooled) và z hai tỷ lệ; ghi rõ thống kê kiểm định, bậc tự do, giá trị tới hạn, P-value và kết luận theo ngữ cảnh (Ch 9–10).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Hồi quy</span><span class="lz-t">Hồi quy &amp; tương quan</span><span class="lz-d">Ước lượng ŷ = β̂₀ + β̂₁x, đọc R², r, bảng ANOVA F₀, kiểm định t cho β₁, kiểm tra phần dư và nêu rõ giới hạn ngoại suy &amp; nhân quả (Montgomery Ch 11).</span></div>
</div>

<p><strong>Cách bật Excel Data Analysis ToolPak (mất đúng 30 giây):</strong> Trên Windows, vào <code>File → Options → Add-ins → Manage: Excel Add-ins → Go… → tích chọn Analysis ToolPak → OK</code>. Trên macOS, vào <code>Tools → Excel Add-ins… → tích Analysis ToolPak → OK</code>. Nút <strong>Data Analysis</strong> sẽ xuất hiện ngay trong thẻ <strong>Data</strong>, cho phép chạy chỉ bằng vài cú click các công cụ <em>Descriptive Statistics</em>, <em>t-Test: Two-Sample Assuming Equal / Unequal Variances</em> và <em>Regression</em>.</p>

<p><strong>Các công thức cốt lõi bạn PHẢI hiểu bản chất (không bao giờ bấm Excel như hộp đen):</strong></p>

<div class="formula"><span class="lbl">1 · Rào ngoại lai (Montgomery 6.4) &amp; KTC / kiểm định t một mẫu (Montgomery 8.2, 9.3)</span>IQR = Q₃ − Q₁ · Rào 1.5·IQR: [Q₁ − 1.5 · IQR , Q₃ + 1.5 · IQR]<br>KTC 100(1 − α)% cho μ: x̄ ± t<sub>α/2, n−1</sub> · (s / √n) · Thống kê kiểm định: t₀ = (x̄ − μ₀) / (s / √n)</div>

<div class="formula"><span class="lbl">2 · Kiểm định t hai mẫu Welch (Montgomery 10.2) &amp; Suy luận hai tỷ lệ (Montgomery 10.6)</span>t₀ = (x̄₁ − x̄₂ − Δ₀) / √(s₁² / n₁ + s₂² / n₂) · ν = ⌊ (s₁²/n₁ + s₂²/n₂)² / ( (s₁²/n₁)²/(n₁ − 1) + (s₂²/n₂)²/(n₂ − 1) ) ⌋<br>Kiểm định gộp (H₀: p₁ = p₂): p̂ = (X₁ + X₂) / (n₁ + n₂) · z₀ = (p̂₁ − p̂₂) / √( p̂(1 − p̂)(1/n₁ + 1/n₂) )<br>KTC KHÔNG gộp cho p₁ − p₂: (p̂₁ − p̂₂) ± z<sub>α/2</sub> · √( p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ )</div>

<div class="formula"><span class="lbl">3 · Hồi quy tuyến tính đơn, R² và kiểm định hệ số góc (Montgomery 11.2, 11.4, 11.8)</span>β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> · β̂₀ = ȳ − β̂₁x̄ · SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub> · σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2)<br>R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub> = r² · se(β̂₁) = √(σ̂² / S<sub>xx</sub>) · t₀ = β̂₁ / se(β̂₁) (df = n − 2) · F₀ = MS<sub>R</sub> / MS<sub>E</sub> = t₀²</div>

<p><strong>Điều kiện áp dụng phải kiểm trước khi kết luận:</strong> (a) các quan sát độc lập và đại diện cho tổng thể; (b) với KTC và kiểm định t, tổng thể gần phân phối chuẩn (rất quan trọng khi n &lt; 30 — kiểm bằng histogram và box plot xem có lệch nặng hay ngoại lai cực không); (c) với kiểm định hai tỷ lệ mẫu lớn, cả bốn số đếm kỳ vọng n₁p̂, n₁(1 − p̂), n₂p̂, n₂(1 − p̂) đều ≥ 5; (d) với hồi quy, biểu đồ scatter phải có xu hướng gần thẳng và phần dư rải đều quanh 0.</p>

<p><strong>Bảng đối chiếu trực tiếp: Công thức Montgomery ↔ Excel ToolPak ↔ Python 3 thư viện chuẩn + <code>tk.py</code></strong> (khác với <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-mem-thong-ke">Bài A.1</a> minh hoạ bằng numpy/scipy cần cài thêm, mọi lệnh Python dưới đây chạy ngay bằng thư viện chuẩn có sẵn trên mọi máy):</p>

<table>
  <thead><tr><th>Phép tính</th><th>Hàm / ToolPak Excel</th><th>Python 3 chuẩn + <code>tk.py</code></th><th>Điểm lệch tinh vi cần để ý</th></tr></thead>
  <tbody>
    <tr><td>Trung bình, độ lệch chuẩn, phương sai mẫu</td><td><code>AVERAGE</code>, <code>STDEV.S</code>, <code>VAR.S</code></td><td><code>mean</code>, <code>stdev</code>, <code>variance</code></td><td>Cấm dùng nhầm <code>STDEV.P</code> / <code>pstdev</code> cho dữ liệu mẫu (chia n thay vì n − 1)</td></tr>
    <tr><td>Tứ phân vị (theo Montgomery)</td><td><code>QUARTILE.EXC(vùng, 1)</code></td><td><code>quantiles(x, n=4, method="exclusive")</code></td><td><code>QUARTILE.INC</code> cho số hơi khác; công thức (n + 1)/4 của Montgomery khớp <code>EXC</code></td></tr>
    <tr><td>Biên sai số KTC 95% (t)</td><td><code>CONFIDENCE.T(0.05, s, n)</code></td><td><code>t_ppf(0.975, n - 1) * s / sqrt(n)</code></td><td><code>CONFIDENCE.NORM</code> dùng z (khi biết σ); chưa biết σ phải dùng <code>CONFIDENCE.T</code></td></tr>
    <tr><td>P-value kiểm định t một mẫu</td><td><code>T.DIST(t0, df, TRUE)</code> (trái)<br><code>T.DIST.2T(ABS(t0), df)</code> (2 phía)</td><td><code>t_cdf(t0, df)</code> (trái)<br><code>2 * (1 - t_cdf(abs(t0), df))</code></td><td>Soi kỹ một phía hay hai phía; không đưa số âm trực tiếp vào <code>T.DIST.2T</code></td></tr>
    <tr><td>Kiểm định t hai mẫu</td><td>ToolPak: <em>t-Test: Two-Sample Assuming Unequal Variances</em></td><td>Công thức Welch + <code>math.floor(nu)</code> + <code>t_cdf</code></td><td>Excel làm tròn bậc tự do Welch tới số nguyên <em>gần nhất</em>, còn Montgomery 10.2 làm tròn <em>xuống</em> (<code>floor</code>) — chú thích rõ nếu lệch 1 df</td></tr>
    <tr><td>Hồi quy tuyến tính đơn</td><td>ToolPak: <em>Regression</em> (hoặc <code>SLOPE</code>, <code>INTERCEPT</code>, <code>RSQ</code>, <code>CORREL</code>)</td><td>S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> + <code>t_cdf(abs(t0), n - 2)</code></td><td>Ô <code>Multiple R</code> trong Excel luôn không âm (= |r|); phải nhìn dấu của β̂₁ để lấy dấu của r</td></tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mục tiêu: ước lượng hoặc kiểm định MỘT trung bình μ?</div><div class="lz-nsub">Dữ liệu dự án thật gần như không bao giờ biết σ → dùng <strong>kiểm định / KTC t một mẫu</strong> (df = n − 1; xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">Bài 7.4</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">Bài 8.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mục tiêu: so sánh trung bình HAI nhóm μ₁ vs. μ₂?</div><div class="lz-nsub">Hai nhóm độc lập → ưu tiên <strong>Welch t-test</strong> (Unequal Variances) trừ khi có cơ sở σ₁² = σ₂² (dùng pooled t, df = n₁ + n₂ − 2; xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">Bài 9.5</a>). Đo trước/sau trên CÙNG một đối tượng → mẫu cặp (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">Bài 9.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mục tiêu: so sánh HAI tỷ lệ đạt chuẩn p₁ vs. p₂?</div><div class="lz-nsub">Kiểm đủ 4 số đếm ≥ 5 → dùng <strong>z gộp</strong> khi kiểm định H₀: p₁ = p₂, nhưng dùng <strong>SE không gộp</strong> khi lập KTC cho p₁ − p₂ (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">Bài 9.6</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mục tiêu: mô hình hoá biến định lượng Y theo biến định lượng X?</div><div class="lz-nsub">Vẽ biểu đồ scatter trước → nếu gần tuyến tính, chạy <strong>Hồi quy tuyến tính đơn</strong> (Excel Regression), kiểm định H₀: β₁ = 0 (df = n − 2; xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">Bài 10.5</a>) và kiểm phần dư.</div></div></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p>Để bạn nhìn thấy trọn vẹn một Computer Project mẫu chạy mượt từ dữ liệu thô tới kết luận bảo vệ, cả bốn ví dụ dưới đây nối liền thành cùng một dự án giả định: phân tích một <strong>bộ benchmark thứ cấp giả định</strong> về độ trễ API giữa phiên bản <code>v1</code> và <code>v2</code> của một hệ thống web kiểu cuongthai.com (<em>số giả định</em>).</p>

<h4>Ví dụ 1 (Cơ bản — Làm sạch dữ liệu, thống kê mô tả &amp; kiểm tra ngoại lai 1.5·IQR; Montgomery 6.1 &amp; 6.4)</h4>
<p><strong>Đề bài:</strong> Một tệp trích xuất thô gồm 15 dòng log độ trễ API <code>v2</code> (đơn vị ms, số giả định): <code>(101, 142), (102, 148), (103, 151), (104, 155), (104, 155), (105, NA), (106, −12), (107, 158), (108, 160), (109, 162), (110, 166), (111, 170), (112, 174), (113, 178), (114, 252)</code>. Hãy làm sạch dữ liệu, tính x̄, trung vị, s², s, Q₁, Q₃, IQR, xác định ngoại lai theo rào 1.5·IQR của Montgomery và làm phân tích độ nhạy khi tạm tách ngoại lai.</p>
<p><strong>Bước 1 — Soát lỗi &amp; làm sạch:</strong> Loại 1 dòng trùng ID (<code>id = 104</code> xuất hiện 2 lần), 1 dòng thiếu dữ liệu (<code>id = 105: NA</code>), và 1 giá trị âm vô lý (<code>id = 106: −12 ms</code>, lỗi đồng hồ hệ thống). Còn lại <strong>n = 12</strong> quan sát hợp lệ sắp tăng dần: <code>142, 148, 151, 155, 158, 160, 162, 166, 170, 174, 178, 252</code>.</p>
<p><strong>Bước 2 — Trung bình, phương sai mẫu và độ lệch chuẩn mẫu:</strong><br>
Σx<sub>i</sub> (xích-ma ích-i, tổng 12 số) = 142 + 148 + 151 + 155 + 158 + 160 + 162 + 166 + 170 + 174 + 178 + 252 = 2016.<br>
x̄ = 2016 / 12 = <strong>168.0000 ms</strong>.<br>
Σ(x<sub>i</sub> − 168)² = (−26)² + (−20)² + (−17)² + (−13)² + (−10)² + (−8)² + (−6)² + (−2)² + 2² + 6² + 10² + 84² = 8934.<br>
s² = 8934 / (12 − 1) = 8934 / 11 ≈ <strong>812.1818 ms²</strong> · s = √812.1818 ≈ <strong>28.4988 ms</strong>.</p>
<p><strong>Bước 3 — Tứ phân vị theo Montgomery (vị trí (n + 1)/4; xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-5-tu-phan-vi-box-plot">Bài 5.5</a>) &amp; rào ngoại lai:</strong><br>
Vị trí Q₁ = (12 + 1) / 4 = 3.25 → nội suy giữa x₃ = 151 và x₄ = 155: Q₁ = 151 + 0.25 · (155 − 151) = <strong>152.0000</strong>.<br>
Trung vị Q₂ = (x₆ + x₇) / 2 = (160 + 162) / 2 = <strong>161.0000</strong>.<br>
Vị trí Q₃ = 3(12 + 1) / 4 = 9.75 → nội suy giữa x₉ = 170 và x₁₀ = 174: Q₃ = 170 + 0.75 · (174 − 170) = <strong>173.0000</strong>.<br>
IQR = Q₃ − Q₁ = 173.0 − 152.0 = <strong>21.0000 ms</strong>.<br>
Rào dưới = 152.0 − 1.5(21.0) = 120.5000 · Rào trên = 173.0 + 1.5(21.0) = <strong>204.5000 ms</strong> · Rào cực trên = 173.0 + 3(21.0) = <strong>236.0000 ms</strong>.</p>
<p><strong>Bước 4 — Kết luận &amp; phân tích độ nhạy:</strong> Vì <strong>252.0 &gt; 236.0</strong>, request 114 là một <strong>ngoại lai cực</strong> (<em>extreme outlier</em>, có thể do cold-start hoặc dừng gom rác GC). Nếu tạm tách 252.0 ra (còn n = 11, tổng 1764): x̄ giảm mạnh từ 168.0000 xuống <strong>160.3636 ms</strong> và s rơi hơn một nửa từ 28.4988 xuống <strong>11.1200 ms</strong>, còn trung vị gần như bất động (161.0 → 160.0 ms). Trong báo cáo, <em>không bao giờ âm thầm xoá 252.0</em> — hãy báo cáo cả hai con số và nêu nguyên nhân kỹ thuật.</p>
<pre><code class="language-python"><span class="tok-comment"># 01-clean-eda.py — Vi du 1: Lam sach du lieu &amp; Thong ke mo ta + Rao ngoai lai 1.5*IQR</span>
from statistics import mean, median, variance, stdev, quantiles

raw_rows = [
    (101, 142.0), (102, 148.0), (103, 151.0), (104, 155.0),
    (104, 155.0),  <span class="tok-comment"># trung lap request_id</span>
    (105, None),   <span class="tok-comment"># gia tri thieu (NA)</span>
    (106, -12.0),  <span class="tok-comment"># loi dong ho (do tre am)</span>
    (107, 158.0), (108, 160.0), (109, 162.0), (110, 166.0),
    (111, 170.0), (112, 174.0), (113, 178.0), (114, 252.0),
]

seen_ids = set()
clean = []
removed = {"duplicate": 0, "missing": 0, "invalid": 0}

for req_id, val in raw_rows:
    if req_id in seen_ids:
        removed["duplicate"] += 1
        continue
    seen_ids.add(req_id)
    if val is None:
        removed["missing"] += 1
        continue
    if val &lt;= 0:
        removed["invalid"] += 1
        continue
    clean.append(val)

clean.sort()
n = len(clean)
q1, q2, q3 = quantiles(clean, n=4, method="exclusive")  <span class="tok-comment"># khop Montgomery (n+1)/4 &amp; Excel QUARTILE.EXC</span>
iqr = q3 - q1
lower_fence = q1 - 1.5 * iqr
upper_fence = q3 + 1.5 * iqr
extreme_upper = q3 + 3.0 * iqr
outliers = [x for x in clean if x &lt; lower_fence or x &gt; upper_fence]
no_outliers = [x for x in clean if lower_fence &lt;= x &lt;= upper_fence]

print(f"Tong dong tho = {len(raw_rows)} | Bi loai: {removed}")
print(f"Tap sach (n = {n}): {clean}")
print(f"Sum(x) = {sum(clean):.4f}")
print(f"x_bar = {mean(clean):.4f} | median = {median(clean):.4f}")
print(f"s^2 = {variance(clean):.4f} | s = {stdev(clean):.4f}")
print(f"Q1 = {q1:.4f} | Q2 = {q2:.4f} | Q3 = {q3:.4f} | IQR = {iqr:.4f}")
print(f"Rao 1.5*IQR: [{lower_fence:.4f}, {upper_fence:.4f}] | Rao cuc tren 3*IQR = {extreme_upper:.4f}")
print(f"Ngoai lai phat hien: {outliers}")
print("--- Phan tich do nhay (khi tam tach ngoai lai) ---")
print(f"n_no_out = {len(no_outliers)} | x_bar_no_out = {mean(no_outliers):.4f} | median_no_out = {median(no_outliers):.4f}")
print(f"s_no_out = {stdev(no_outliers):.4f}")</code></pre>
<div class="out">Tong dong tho = 15 | Bi loai: {'duplicate': 1, 'missing': 1, 'invalid': 1}
Tap sach (n = 12): [142.0, 148.0, 151.0, 155.0, 158.0, 160.0, 162.0, 166.0, 170.0, 174.0, 178.0, 252.0]
Sum(x) = 2016.0000
x_bar = 168.0000 | median = 161.0000
s^2 = 812.1818 | s = 28.4988
Q1 = 152.0000 | Q2 = 161.0000 | Q3 = 173.0000 | IQR = 21.0000
Rao 1.5*IQR: [120.5000, 204.5000] | Rao cuc tren 3*IQR = 236.0000
Ngoai lai phat hien: [252.0]
--- Phan tich do nhay (khi tam tach ngoai lai) ---
n_no_out = 11 | x_bar_no_out = 160.3636 | median_no_out = 160.0000
s_no_out = 11.1200</div>

<h4>Ví dụ 2 (Trung bình — Khoảng tin cậy 95% &amp; kiểm định t một mẫu với ngưỡng SLA; Montgomery 8.2 &amp; 9.3)</h4>
<p><strong>Đề bài:</strong> Trên một mẫu ngẫu nhiên sạch gồm <strong>n = 16</strong> request từ API <code>v2</code> (ms, số giả định): <code>146, 152, 156, 160, 162, 164, 166, 168, 170, 172, 174, 176, 178, 182, 186, 192</code>, giả sử độ trễ gần phân phối chuẩn và chưa biết σ. (a) Lập khoảng tin cậy hai phía 95% cho độ trễ trung bình tổng thể μ. (b) Ở mức ý nghĩa α = 0.05, kiểm định xem độ trễ trung bình của <code>v2</code> có <em>nhỏ hơn hẳn</em> mức cam kết SLA 180 ms không.</p>
<p><strong>Nhận diện dạng bài:</strong> Từ khoá "chưa biết σ" (<em>unknown σ</em>), "gần chuẩn" (<em>approximately normal</em>) và "nhỏ hơn hẳn 180" (<em>less than 180</em>) → dùng <strong>phân phối t một mẫu</strong> với <strong>df = n − 1 = 15</strong>, kiểm định một phía đuôi trái H₀: μ = 180 vs. H₁: μ &lt; 180.</p>
<p><strong>Thay số từng bước:</strong><br>
x̄ = 2704 / 16 = <strong>169.0000 ms</strong> · s = <strong>12.3935 ms</strong> · SE = s / √16 = 12.3935 / 4 = <strong>3.0984 ms</strong>.<br>
(a) KTC 95%: t<sub>0.025, 15</sub> = 2.1314 (bảng Montgomery in 2.131; nếu nhân bằng 2.131 sẽ ra biên 6.6027 thay vì 6.6041 — lệch 0.0014 do làm tròn bảng tra, khi đi thi lấy đúng giá trị đề in sẵn).<br>
Biên sai số (khớp Excel <code>CONFIDENCE.T(0.05, 12.3935, 16)</code>) = 2.1314 × 3.0984 = <strong>6.6041 ms</strong>.<br>
KTC 95% cho μ = 169.0000 ± 6.6041 = <strong>(162.3959, 175.6041) ms</strong>.<br>
(b) Kiểm định giả thuyết: t₀ = (169.0000 − 180) / 3.0984 = −11 / 3.0984 = <strong>−3.5502</strong>.<br>
Giá trị tới hạn đuôi trái: −t<sub>0.05, 15</sub> = <strong>−1.7531</strong>. P-value chính xác (khớp Excel <code>T.DIST(-3.5502, 15, TRUE)</code>) = <strong>0.0015</strong>.<br>
<strong>Kết luận:</strong> Vì t₀ = −3.5502 &lt; −1.7531 (tương đương P-value = 0.0015 &lt; 0.05), ta <strong>bác bỏ H₀</strong>. Có đủ bằng chứng thống kê ở mức α = 0.05 để kết luận độ trễ trung bình tổng thể của API <code>v2</code> nhỏ hơn 180 ms. Về khoảng tin cậy, ta tin cậy 95% rằng khoảng (162.40, 175.60) ms chứa hằng số chưa biết μ; nếu lặp lại việc lấy mẫu nhiều lần thì khoảng 95% số KTC dựng như vậy sẽ chứa μ.</p>
<pre><code class="language-python"><span class="tok-comment"># 02-ci-ttest.py — Vi du 2: Khoang tin cay 95% &amp; Kiem dinh t mot mau (Montgomery 8.2 &amp; 9.3)</span>
import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

v2 = [146, 152, 156, 160, 162, 164, 166, 168, 170, 172, 174, 176, 178, 182, 186, 192]
n = len(v2)
df = n - 1
x_bar = mean(v2)
s = stdev(v2)
se = s / math.sqrt(n)

t_crit_ci = t_ppf(0.975, df)  <span class="tok-comment"># t_{0.025, 15}</span>
me = t_crit_ci * se           <span class="tok-comment"># tuong duong Excel CONFIDENCE.T(0.05, s, n)</span>
ci_lo = x_bar - me
ci_hi = x_bar + me

mu0 = 180.0
t0 = (x_bar - mu0) / se
t_crit_test = t_ppf(0.95, df)
p_val_left = t_cdf(t0, df)    <span class="tok-comment"># tuong duong Excel T.DIST(t0, df, TRUE)</span>

print(f"n = {n} | df = {df}")
print(f"x_bar = {x_bar:.4f} ms | s = {s:.4f} ms | SE = {se:.4f} ms")
print(f"t_(0.025, 15) = {t_crit_ci:.4f} | Margin of error (CONFIDENCE.T) = {me:.4f}")
print(f"95% CI cho mu = ({ci_lo:.4f}, {ci_hi:.4f}) ms")
print(f"Kiem dinh H0: mu = 180 vs H1: mu &lt; 180 (alpha = 0.05):")
print(f"t0 = {t0:.4f} | -t_(0.05, 15) = {-t_crit_test:.4f}")
print(f"P-value (duoi trai) = {p_val_left:.4f}")
print("Ket luan:", "Bac bo H0 (du bang chung mu &lt; 180 ms)" if p_val_left &lt; 0.05 else "Khong bac bo H0")</code></pre>
<div class="out">n = 16 | df = 15
x_bar = 169.0000 ms | s = 12.3935 ms | SE = 3.0984 ms
t_(0.025, 15) = 2.1314 | Margin of error (CONFIDENCE.T) = 6.6041
95% CI cho mu = (162.3959, 175.6041) ms
Kiem dinh H0: mu = 180 vs H1: mu &lt; 180 (alpha = 0.05):
t0 = -3.5502 | -t_(0.05, 15) = -1.7531
P-value (duoi trai) = 0.0015
Ket luan: Bac bo H0 (du bang chung mu &lt; 180 ms)</div>

<h4>Ví dụ 3 (Khá — So sánh hai nhóm: Welch t-test &amp; hai tỷ lệ; Montgomery 10.2 &amp; 10.6)</h4>
<p><strong>Đề bài:</strong> (A) So sánh API <code>v1</code> (n₁ = 16, số giả định: <code>152, 160, 166, 170, 174, 178, 180, 184, 188, 192, 196, 200, 204, 210, 216, 222</code>) với <code>v2</code> (n₂ = 16 ở Ví dụ 2). Không giả định hai phương sai bằng nhau, kiểm định H₀: μ₁ − μ₂ = 0 vs. H₁: μ₁ − μ₂ &gt; 0 ở α = 0.05 và lập KTC 95% cho μ₁ − μ₂. (B) Trên một tập log lớn hơn, 114/150 request <code>v1</code> đạt SLA &lt; 200 ms so với 132/150 request <code>v2</code>. Kiểm định H₀: p₁ = p₂ vs. H₁: p₂ &gt; p₁ ở α = 0.05 và lập KTC 95% cho p₂ − p₁.</p>
<p><strong>Phần A — Kiểm định t hai mẫu Welch (Montgomery 10.2):</strong><br>
<code>v1</code>: x̄₁ = 187.0000, s₁ = 20.2517, s₁² = 410.1333 · <code>v2</code>: x̄₂ = 169.0000, s₂ = 12.3935, s₂² = 153.6000.<br>
Hiệu trung bình = 187.0000 − 169.0000 = <strong>18.0000 ms</strong> · SE = √(410.1333/16 + 153.6000/16) = √(25.6333 + 9.6000) = √35.2333 = <strong>5.9358 ms</strong>.<br>
Bậc tự do Welch–Satterthwaite: ν = (35.2333)² / (25.6333² / 15 + 9.6000² / 15) = 1241.3878 / 49.9485 = 24.8533 → làm tròn <strong>XUỐNG</strong> theo Montgomery 10.2 thành <strong>ν = 24</strong> (lưu ý: Excel Unequal Variances làm tròn 24.85 thành 25 — nhớ ghi chú điều này nếu hội đồng hỏi vì sao df chênh 1 giữa Excel và tay!).<br>
t₀ = 18.0000 / 5.9358 = <strong>3.0325</strong> &gt; t<sub>0.05, 24</sub> = <strong>1.7109</strong> · P-value một phía = <strong>0.0029</strong> &lt; 0.05 → <strong>Bác bỏ H₀</strong>.<br>
KTC 95% cho μ₁ − μ₂: 18.0000 ± t<sub>0.025, 24</sub> · 5.9358 = 18.0000 ± 2.0639 × 5.9358 = <strong>(5.7492, 30.2508) ms</strong>.<br>
<em>Lưu ý về một phía / hai phía:</em> KTC hai phía 95% dồn α/2 = 0.025 vào mỗi đuôi nên <strong>không</strong> tương đương trực tiếp với kiểm định một phía ở α = 0.05 (kiểm định một phía ở 0.05 ứng với KTC hai phía 90% hoặc cận tin cậy dưới một phía 95% — ở đây là 18.0000 − 1.7109 × 5.9358 = <strong>7.8446 ms</strong>). Ở ví dụ này KTC hai phía 95% cho cùng kết luận vì cận dưới chặt hơn 5.75 &gt; 0, nhưng đề thi thường yêu cầu khớp đúng dạng một phía/hai phía (<em>sidedness</em>) với α (lưu ý tương tự cho Phần B bên dưới).</p>
<p><strong>Phần B — Hai tỷ lệ (Montgomery 10.6 — gộp p̂ khi kiểm định, KHÔNG gộp khi lập KTC):</strong><br>
p̂₁ = 114 / 150 = 0.7600 · p̂₂ = 132 / 150 = 0.8800 · Tỷ lệ gộp p̂ = (114 + 132) / (150 + 150) = 246 / 300 = <strong>0.8200</strong>.<br>
Kiểm điều kiện mẫu lớn: 150(0.82) = 123 ≥ 5 và 150(0.18) = 27 ≥ 5 (thoả).<br>
SE<sub>pooled</sub> = √(0.82 × 0.18 × (1/150 + 1/150)) = <strong>0.0444</strong> · z₀ = (0.88 − 0.76) / 0.044362 = <strong>2.7050</strong> &gt; z<sub>0.05</sub> = 1.6449 · P-value = <strong>0.0034</strong> &lt; 0.05 → <strong>Bác bỏ H₀</strong>.<br>
KTC 95% (KHÔNG gộp!): SE<sub>unpooled</sub> = √(0.88 × 0.12 / 150 + 0.76 × 0.24 / 150) = <strong>0.0438</strong> → 0.1200 ± 1.9600 × 0.0438 = <strong>(0.0341, 0.2059)</strong> (tức tỷ lệ đạt SLA của <code>v2</code> cao hơn <code>v1</code> ước tính từ 3.4 đến 20.6 điểm phần trăm).</p>
<pre><code class="language-python"><span class="tok-comment"># 03-two-sample.py — Vi du 3: So sanh hai nhom (Welch t-test &amp; Hai ty le)</span>
import math
from statistics import mean, variance, stdev
from tk import t_cdf, t_ppf, z_cdf, z_ppf

v1 = [152, 160, 166, 170, 174, 178, 180, 184, 188, 192, 196, 200, 204, 210, 216, 222]
v2 = [146, 152, 156, 160, 162, 164, 166, 168, 170, 172, 174, 176, 178, 182, 186, 192]

n1, n2 = len(v1), len(v2)
x1, x2 = mean(v1), mean(v2)
v_1, v_2 = variance(v1), variance(v2)
s1, s2 = stdev(v1), stdev(v2)
se_diff = math.sqrt(v_1 / n1 + v_2 / n2)

nu_exact = (v_1 / n1 + v_2 / n2) ** 2 / (
    (v_1 / n1) ** 2 / (n1 - 1) + (v_2 / n2) ** 2 / (n2 - 1)
)
nu = math.floor(nu_exact)  <span class="tok-comment"># lam tron xuong theo Montgomery 10.2</span>

t0 = (x1 - x2) / se_diff
t_crit_one = t_ppf(0.95, nu)
p_val_one = 1.0 - t_cdf(t0, nu)
t_crit_ci = t_ppf(0.975, nu)
ci_lo = (x1 - x2) - t_crit_ci * se_diff
ci_hi = (x1 - x2) + t_crit_ci * se_diff

print("=== PHAN A: WELCH T-TEST (v1 vs v2) ===")
print(f"v1: n1 = {n1}, x1_bar = {x1:.4f}, s1 = {s1:.4f}, s1^2 = {v_1:.4f}")
print(f"v2: n2 = {n2}, x2_bar = {x2:.4f}, s2 = {s2:.4f}, s2^2 = {v_2:.4f}")
print(f"Hieu x1_bar - x2_bar = {x1 - x2:.4f} ms | SE = {se_diff:.4f} ms")
print(f"df Welch chinh xac = {nu_exact:.4f} -&gt; lam tron xuong nu = {nu}")
print(f"t0 = {t0:.4f} | t_(0.05, {nu}) = {t_crit_one:.4f} | P-value (1-sided) = {p_val_one:.4f}")
print(f"95% CI cho (mu1 - mu2): ({ci_lo:.4f}, {ci_hi:.4f}) ms")

N1, X1 = 150, 114
N2, X2 = 150, 132
p1, p2 = X1 / N1, X2 / N2
p_pool = (X1 + X2) / (N1 + N2)
se_pool = math.sqrt(p_pool * (1 - p_pool) * (1 / N1 + 1 / N2))
z0 = (p2 - p1) / se_pool
z_crit = z_ppf(0.95)
p_val_prop = 1.0 - z_cdf(z0)
se_unpool = math.sqrt(p2 * (1 - p2) / N2 + p1 * (1 - p1) / N1)
z_ci = z_ppf(0.975)
ci_p_lo = (p2 - p1) - z_ci * se_unpool
ci_p_hi = (p2 - p1) + z_ci * se_unpool

print("=== PHAN B: HAI TY LE DAT SLA (v2 vs v1) ===")
print(f"p1_hat = {p1:.4f} ({X1}/{N1}) | p2_hat = {p2:.4f} ({X2}/{N2}) | p_pool = {p_pool:.4f}")
print(f"SE_pooled = {se_pool:.4f} | z0 = {z0:.4f} | z_0.05 = {z_crit:.4f} | P-value (1-sided) = {p_val_prop:.4f}")
print(f"SE_unpooled = {se_unpool:.4f} | 95% CI cho (p2 - p1) = ({ci_p_lo:.4f}, {ci_p_hi:.4f})")</code></pre>
<div class="out">=== PHAN A: WELCH T-TEST (v1 vs v2) ===
v1: n1 = 16, x1_bar = 187.0000, s1 = 20.2517, s1^2 = 410.1333
v2: n2 = 16, x2_bar = 169.0000, s2 = 12.3935, s2^2 = 153.6000
Hieu x1_bar - x2_bar = 18.0000 ms | SE = 5.9358 ms
df Welch chinh xac = 24.8533 -&gt; lam tron xuong nu = 24
t0 = 3.0325 | t_(0.05, 24) = 1.7109 | P-value (1-sided) = 0.0029
95% CI cho (mu1 - mu2): (5.7492, 30.2508) ms
=== PHAN B: HAI TY LE DAT SLA (v2 vs v1) ===
p1_hat = 0.7600 (114/150) | p2_hat = 0.8800 (132/150) | p_pool = 0.8200
SE_pooled = 0.0444 | z0 = 2.7050 | z_0.05 = 1.6449 | P-value (1-sided) = 0.0034
SE_unpooled = 0.0438 | 95% CI cho (p2 - p1) = (0.0341, 0.2059)</div>

<h4>Ví dụ 4 (Ngang đề FE — Hồi quy tuyến tính đơn &amp; giải mã từng ô bảng Excel Regression Output; Montgomery 11.2, 11.4, 11.8)</h4>
<p><strong>Đề bài:</strong> Mười lượt đo benchmark (số giả định) ghi nhận kích thước payload x (KB) và độ trễ y (ms): <code>x = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]</code> và <code>y = [126, 130, 149, 148, 168, 165, 188, 185, 210, 211]</code>. Hãy tìm đường hồi quy bình phương tối thiểu ŷ = β̂₀ + β̂₁x, tính R², r, σ̂², se(β̂₁), kiểm định H₀: β₁ = 0 vs. H₁: β₁ ≠ 0 ở α = 0.05, lập KTC 95% cho β₁, dự báo ŷ tại x = 75 KB, và đối chiếu từng ô trong bảng <em>SUMMARY OUTPUT</em> + <em>ANOVA</em> của Excel.</p>
<p><strong>Thay số từng bước:</strong><br>
n = 10, df<sub>sai số</sub> = n − 2 = 8 · x̄ = 55.0000 KB · ȳ = 168.0000 ms.<br>
S<sub>xx</sub> = Σ(x<sub>i</sub> − 55)² = 2·(45² + 35² + 25² + 15² + 5²) = <strong>8250.0000</strong>.<br>
S<sub>yy</sub> = Σ(y<sub>i</sub> − 168)² = <strong>8280.0000</strong> · S<sub>xy</sub> = Σ(x<sub>i</sub> − 55)(y<sub>i</sub> − 168) = <strong>8110.0000</strong>.<br>
Hệ số góc: β̂₁ = 8110 / 8250 = <strong>0.9830 ms/KB</strong> · Hệ số chặn: β̂₀ = 168 − 0.983030 × 55 = <strong>113.9333 ms</strong>.<br>
Các tổng bình phương: SS<sub>T</sub> = 8280.0000 · SS<sub>R</sub> = β̂₁ · S<sub>xy</sub> = (8110/8250) × 8110 = <strong>7972.3758</strong> · SS<sub>E</sub> = 8280 − 7972.3758 = <strong>307.6242</strong>.<br>
Phương sai phần dư: σ̂² = MS<sub>E</sub> = 307.6242 / 8 = <strong>38.4530</strong> · Ô <code>Standard Error</code> trong Excel = √38.4530 = <strong>6.2011 ms</strong>.<br>
Độ khớp mô hình: R² = 7972.3758 / 8280 = <strong>0.9628</strong> (96.28% biến thiên của độ trễ được giải thích tuyến tính bởi kích thước payload) · r = 8110 / √(8250 × 8280) = <strong>0.9812</strong> (ô <code>Multiple R</code> trong Excel in <code>0.9812</code>).<br>
Kiểm định ý nghĩa hệ số góc: se(β̂₁) = √(38.4530 / 8250) = <strong>0.0683</strong> · t₀ = 0.983030 / 0.068272 = <strong>14.3989</strong> (kiểm chéo: F₀ = MS<sub>R</sub> / MS<sub>E</sub> = 7972.3758 / 38.4530 = <strong>207.3276 = 14.3989²</strong>!) · P-value = <strong>0.000001</strong> &lt; 0.05 → <strong>Bác bỏ H₀</strong>.<br>
KTC 95% cho β₁ (t<sub>0.025, 8</sub> = 2.3060): 0.9830 ± 2.3060 × 0.0683 = <strong>(0.8256, 1.1405) ms/KB</strong>.<br>
Dự báo nội suy tại x = 75 KB (hợp lệ vì 75 nằm trong đoạn đo [10, 100]): ŷ = 113.9333 + 0.983030 × 75 = <strong>187.6606 ms</strong>. (<em>Không</em> ngoại suy sang x = 500 KB vì cơ chế nén hay bộ đệm mạng có thể làm đường cong gãy ngoài miền quan sát!)</p>
<pre><code class="language-python"><span class="tok-comment"># 04-regression-excel.py — Vi du 4: Hoi quy tuyen tinh don &amp; Tai dung bang Excel Regression</span>
import math
from statistics import mean
from tk import t_cdf, t_ppf

x = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
y = [126, 130, 149, 148, 168, 165, 188, 185, 210, 211]
n = len(x)
df_err = n - 2

x_bar, y_bar = mean(x), mean(y)
S_xx = sum((xi - x_bar) ** 2 for xi in x)
S_yy = sum((yi - y_bar) ** 2 for yi in y)
S_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))

b1 = S_xy / S_xx
b0 = y_bar - b1 * x_bar
SS_T = S_yy
SS_R = b1 * S_xy
SS_E = SS_T - SS_R
MS_R, MS_E = SS_R / 1.0, SS_E / df_err
se_reg = math.sqrt(MS_E)
R2 = SS_R / SS_T
R2_adj = 1.0 - (1.0 - R2) * (n - 1) / df_err
r = S_xy / math.sqrt(S_xx * S_yy)

se_b1 = math.sqrt(MS_E / S_xx)
se_b0 = math.sqrt(MS_E * (1.0 / n + (x_bar ** 2) / S_xx))
t_b1, t_b0 = b1 / se_b1, b0 / se_b0
p_b1 = 2.0 * (1.0 - t_cdf(abs(t_b1), df_err))
p_b0 = 2.0 * (1.0 - t_cdf(abs(t_b0), df_err))
F0 = MS_R / MS_E

t_crit = t_ppf(0.975, df_err)
b1_lo, b1_hi = b1 - t_crit * se_b1, b1 + t_crit * se_b1
y_pred_75 = b0 + b1 * 75.0

print(f"n = {n} | x_bar = {x_bar:.4f} | y_bar = {y_bar:.4f}")
print(f"S_xx = {S_xx:.4f} | S_yy = {S_yy:.4f} | S_xy = {S_xy:.4f}")
print("=== SUMMARY OUTPUT (khop Excel Data Analysis -&gt; Regression) ===")
print(f"Multiple R      = {abs(r):.4f} (r = {r:.4f})")
print(f"R Square        = {R2:.4f}")
print(f"Adjusted R Sq   = {R2_adj:.4f}")
print(f"Standard Error  = {se_reg:.4f} (sigma_hat^2 = MS_E = {MS_E:.4f})")
print(f"Observations    = {n}")
print("=== ANOVA ===")
print(f"Regression: df = 1 | SS = {SS_R:.4f} | MS = {MS_R:.4f} | F = {F0:.4f}")
print(f"Residual  : df = {df_err} | SS = {SS_E:.4f} | MS = {MS_E:.4f}")
print(f"Total     : df = {n - 1} | SS = {SS_T:.4f}")
print(f"Kiem tra F0 == t_b1^2: {F0:.4f} vs {t_b1**2:.4f}")
print("=== COEFFICIENTS ===")
print(f"Intercept : Coef = {b0:.4f} | SE = {se_b0:.4f} | t Stat = {t_b0:.4f} | P-value = {p_b0:.6f}")
print(f"Payload_KB: Coef = {b1:.4f} | SE = {se_b1:.4f} | t Stat = {t_b1:.4f} | P-value = {p_b1:.6f}")
print(f"95% CI cho beta1 (t_(0.025,8) = {t_crit:.4f}): ({b1_lo:.4f}, {b1_hi:.4f})")
print(f"Du bao y_hat tai x = 75 KB: {y_pred_75:.4f} ms")</code></pre>
<div class="out">n = 10 | x_bar = 55.0000 | y_bar = 168.0000
S_xx = 8250.0000 | S_yy = 8280.0000 | S_xy = 8110.0000
=== SUMMARY OUTPUT (khop Excel Data Analysis -&gt; Regression) ===
Multiple R      = 0.9812 (r = 0.9812)
R Square        = 0.9628
Adjusted R Sq   = 0.9582
Standard Error  = 6.2011 (sigma_hat^2 = MS_E = 38.4530)
Observations    = 10
=== ANOVA ===
Regression: df = 1 | SS = 7972.3758 | MS = 7972.3758 | F = 207.3276
Residual  : df = 8 | SS = 307.6242 | MS = 38.4530
Total     : df = 9 | SS = 8280.0000
Kiem tra F0 == t_b1^2: 207.3276 vs 207.3276
=== COEFFICIENTS ===
Intercept : Coef = 113.9333 | SE = 4.2361 | t Stat = 26.8957 | P-value = 0.000000
Payload_KB: Coef = 0.9830 | SE = 0.0683 | t Stat = 14.3989 | P-value = 0.000001
95% CI cho beta1 (t_(0.025,8) = 2.3060): (0.8256, 1.1405)
Du bao y_hat tai x = 75 KB: 187.6606 ms</div>

<h3>3. Hai cái bẫy chết người trong dự án: kết luận nhân quả và p-hacking</h3>
<p>Kỳ nào cũng có nhóm làm bảng Excel rất đẹp nhưng vẫn bị điểm thấp khi bảo vệ vì vướng một trong hai lỗi tư duy nghiêm trọng nhất của thống kê ứng dụng — ngoài đời chúng còn là nguồn gốc của hàng loạt quyết định sản phẩm sai lầm và chiêu trò quảng cáo lừa người dùng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Kết luận nhân quả từ dữ liệu quan sát ("X gây ra Y").</strong> Gần như mọi tập dữ liệu thứ cấp (số liệu bệnh viện, giá phòng trọ, log lịch sử hệ thống) đều là <strong>nghiên cứu quan sát / hồi cứu</strong> (<em>observational / retrospective study</em>), KHÔNG phải <strong>thí nghiệm có thiết kế phân bổ ngẫu nhiên</strong> (<em>designed experiment</em> — xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">Bài 1.2</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">Bài 10.6</a>). Ví dụ kinh điển: doanh số bán kem và số vụ đuối nước tương quan dương rất mạnh, hay số lượt truy vấn SQL và tỉ lệ rời bỏ app đi cùng nhau — vì có <strong>biến gây nhiễu ẩn</strong> (<em>confounding variable</em>: mùa hè nắng nóng, hay nhóm khách hàng doanh nghiệp phức tạp) kéo cả hai cùng tăng! <strong>Cách tránh:</strong> Trong báo cáo và slide, hãy viết <em>"X có liên hệ tuyến tính với Y"</em> hoặc <em>"X giúp dự báo Y"</em> — TUYỆT ĐỐI KHÔNG viết <em>"X gây ra Y"</em> nếu không có chia nhóm ngẫu nhiên. Đồng thời nhớ bộ 4 tập dữ liệu của Anscombe (1973): bốn đồ thị hoàn toàn khác nhau vẫn có thể cho cùng x̄, ȳ, r và đường hồi quy — luôn vẽ biểu đồ phân tán trước!</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — p-hacking (săn lùng P-value &lt; 0.05).</strong> Giả sử nhóm tải về một bảng có 20 cột số, không đặt câu hỏi trước mà chạy lần lượt 20 phép kiểm định trong Excel cho tới khi thấy một cột tình cờ ra P-value = 0.032, rồi làm cả bộ slide xoay quanh "phát hiện có ý nghĩa thống kê" đó trong khi giấu nhẹm 19 phép thử kia. Ngay cả khi <em>toàn bộ 20 giả thuyết H₀ đều ĐÚNG 100%</em> (dữ liệu hoàn toàn nhiễu ngẫu nhiên!), xác suất xuất hiện ít nhất một dương tính giả khi chạy m = 20 kiểm định độc lập ở α = 0.05 lên tới <strong>1 − (1 − 0.05)<sup>20</sup> = 0.6415 (64.15%)</strong>! Một kiểu p-hacking tinh vi khác là thử xoá dần từng ngoại lai cho đến khi P tụt từ 0.061 xuống 0.044. <strong>Cách tránh:</strong> Chốt trước 2–4 câu hỏi nghiên cứu và quy tắc làm sạch TRƯỚC khi bấm chạy kiểm định, báo cáo trung thực cả kết quả không bác bỏ được H₀ (kết quả "chưa thấy khác biệt có ý nghĩa" hoàn toàn có giá trị khoa học!), và nhắc hiệu chỉnh Bonferroni (α* = α / m) nếu chạy nhiều kiểm định cùng lúc.</p></div>

<p><strong>Góc kẻ xấu / lạm dụng ngoài đời thực:</strong> Nhiều quảng cáo "nghiên cứu chứng minh" hay bài giật tít cố tình chia nhỏ dữ liệu quan sát thành hàng chục nhóm tuổi/khung giờ, chọn đúng nhóm duy nhất tình cờ có p = 0.04 rồi hô biến thành quan hệ nhân quả. Biết hỏi ngược lại 3 câu — <em>"Đây là dữ liệu quan sát hay thí nghiệm ngẫu nhiên? Họ đã thử bao nhiêu phép kiểm định trước khi chọn ra con số này? Khoảng tin cậy rộng cỡ nào?"</em> — giúp bạn miễn nhiễm cả ở phòng bảo vệ lẫn khi đi làm.</p>

<h3>4. Cấu trúc báo cáo, slide chuẩn và kịch bản hỏi đáp bảo vệ</h3>
<p>Hãy nhớ lại tỷ trọng của syllabus: <strong>sản phẩm nộp ≤ 50%, trình bày &amp; hỏi đáp trực tiếp ≥ 50%</strong>. Tổ chức gói nộp thật gọn để giảng viên mở lên kiểm được ngay mọi công thức, và cả nhóm phải cùng luyện phản xạ hỏi đáp thay vì chia kiểu "một bạn làm Excel, ba bạn đứng đọc chữ".</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Thư mục &amp; Dữ liệu gốc</span><span class="lz-v"><code>data_raw.csv</code> (giữ nguyên bản gốc), <code>data_clean.csv</code>, <code>analysis.xlsx</code> (còn NGUYÊN công thức động, không paste-values chết), và kèm <code>analysis.py</code> + <code>tk.py</code> (nếu đối chiếu bằng Python).</span></div>
  <div class="lz-layer"><span class="lz-k">Báo cáo chữ (6–10 trang)</span><span class="lz-v">1. Bối cảnh &amp; trích nguồn dữ liệu thứ cấp · 2. Nhật ký làm sạch &amp; biểu đồ EDA · 3. Các câu hỏi &amp; cặp giả thuyết H₀/H₁ · 4. KTC, Kiểm định &amp; Hồi quy (nêu rõ giả định + kết quả) · 5. Ý nghĩa thực tế &amp; giới hạn (nhấn mạnh dữ liệu quan sát) · 6. Kết luận &amp; tài liệu tham khảo.</span></div>
  <div class="lz-layer"><span class="lz-k">Slide trình bày (8–10 trang, 10–12 phút)</span><span class="lz-v">1 trang bìa + phân công · 1 trang nguồn dữ liệu · 1 trang làm sạch + EDA · 4–5 trang cho các kết quả suy luận chính (mỗi trang 1 thông điệp + 1 biểu đồ hoặc bảng tóm tắt gọn — CẤM chụp nguyên màn hình bảng Excel bé xíu!) · 1 trang giới hạn &amp; kết luận.</span></div>
  <div class="lz-layer"><span class="lz-k">Bảo vệ trực tiếp (≥ 50% điểm)</span><span class="lz-v">Mọi thành viên đều trình bày được ít nhất 1 phép suy luận VÀ mở trực tiếp tệp Excel/Python chỉ rõ t₀, df, P-value, R² lấy từ đâu.</span></div>
</div>

<p><strong>Sáu câu hội đồng chấm Computer Project hay hỏi nhất — và cách trả lời ăn trọn điểm:</strong></p>
<table>
  <thead><tr><th>Câu hỏi của hội đồng</th><th>Câu trả lời yếu (mất điểm)</th><th>Câu trả lời chuẩn (ăn điểm tối đa)</th></tr></thead>
  <tbody>
    <tr><td>"Tại sao nhóm dùng kiểm định t mà không dùng z?"</td><td>"Vì trong Excel có sẵn nút t-Test ạ."</td><td>"Vì độ lệch chuẩn tổng thể σ chưa biết và phải ước lượng bằng độ lệch chuẩn mẫu s; thay σ bằng s làm tăng bất định nên thống kê tuân theo phân phối t với df = n − 1 (Montgomery 8.2/9.3)."</td></tr>
    <tr><td>"P-value = 0.0029 nghĩa là gì?"</td><td>"Nghĩa là có 0.29% xác suất H₀ đúng ạ." (SAI BÉT!)</td><td>"Nghĩa là NẾU H₀ (không có khác biệt) đúng, xác suất lấy ngẫu nhiên ra mẫu có thống kê cực đoan ít nhất bằng t₀ = 3.0325 chỉ là 0.29%. Vì 0.0029 &lt; α = 0.05 nên ta bác bỏ H₀."</td></tr>
    <tr><td>"Sao lại chọn Unequal Variances (Welch) thay vì Equal (pooled)?"</td><td>"Nhóm bấm đại cái đầu tiên ạ."</td><td>"Hai phương sai mẫu chênh lệch rõ (410.13 so với 153.60), nhóm không có cơ sở giả định σ₁² = σ₂² nên chọn Welch t-test để an toàn hơn."</td></tr>
    <tr><td>"Tại sao nhóm giữ (hoặc xoá) điểm ngoại lai này?"</td><td>"Tại xoá đi thì P-value đẹp hơn ạ." (tự thú p-hacking!)</td><td>"Nhóm chỉ xoá lỗi ghi nhận rõ ràng (trùng ID, độ trễ âm). Điểm 252 ms vượt rào 1.5·IQR nhưng là dữ liệu thật nên nhóm giữ lại và chạy thêm phân tích độ nhạy chứng minh kết luận chính không đổi."</td></tr>
    <tr><td>"R² = 0.96 chứng tỏ X gây ra Y đúng không?"</td><td>"Dạ đúng, 96% do X gây ra ạ." (SAI!)</td><td>"Không ạ. R² = 0.9628 nghĩa là 96.28% biến thiên của Y được giải thích tuyến tính bởi X trong mẫu. Vì đây là dữ liệu quan sát thứ cấp nên nhóm chỉ kết luận liên hệ tuyến tính mạnh, không khẳng định nhân quả."</td></tr>
    <tr><td>"Kết quả 'không bác bỏ H₀' nghĩa là dự án thất bại à?"</td><td>"Dạ vâng, dữ liệu không ra kết quả đẹp."</td><td>"Không ạ! Không bác bỏ H₀ chỉ nghĩa là mẫu chưa đủ bằng chứng chống lại H₀ ở mức α = 0.05 (chứ không chứng minh H₀ đúng). Nhóm vẫn báo cáo kèm KTC 95% để thấy biên độ thực tế có thể có."</td></tr>
  </tbody>
</table>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình dưới đây cùng thư mục với tệp <code>tk.py</code> đặt tên là <code>project_demo.py</code>, rồi chạy từ terminal bằng lệnh <code>python3 project_demo.py</code> (macOS/Linux) hoặc <code>py project_demo.py</code> (Windows). Phần A minh hoạ đường ống tái lập 1 nút bấm từ dữ liệu CSV thô (làm sạch → tóm tắt nhóm → vẽ biểu đồ phân tán bằng ký tự ASCII), còn Phần B mô phỏng Monte Carlo 5,000 dự án chứng minh tận mắt bẫy p-hacking đẩy tỉ lệ dương tính giả từ 5% vọt lên ~64% — và hiệu chỉnh Bonferroni kéo nó về lại quanh 5%.</p>
<pre><code class="language-python"><span class="tok-comment"># 05-full-pipeline-and-phacking.py — Pipeline tai lap + Mo phong Monte Carlo bay p-hacking</span>
import csv
import io
import math
import random
from statistics import mean, stdev, quantiles
from tk import t_ppf

<span class="tok-comment"># --- PHAN A: PIPELINE TAI LAP TU DU LIEU CSV (100% thu vien chuan) ---</span>
CSV_DATA = """id,group,payload_kb,latency_ms
1,v1,20,164
2,v1,35,178
3,v1,50,192
4,v1,65,204
5,v1,80,218
6,v1,45,186
7,v2,20,148
8,v2,35,160
9,v2,50,170
10,v2,65,182
11,v2,80,194
12,v2,45,166
13,v2,50,NA
14,v1,30,-5
"""

rows = []
for r in csv.DictReader(io.StringIO(CSV_DATA.strip())):
    if r["latency_ms"] in ("", "NA"):
        continue
    lat = float(r["latency_ms"])
    pay = float(r["payload_kb"])
    if lat &lt;= 0 or pay &lt;= 0:
        continue
    rows.append((r["group"], pay, lat))

print("=== PHAN A: PIPELINE TAI LAP (CSV -&gt; BIEU DO ASCII -&gt; SUY LUAN) ===")
print(f"So dong hop le sau lam sach: {len(rows)}")
for g in ("v1", "v2"):
    vals = [r[2] for r in rows if r[0] == g]
    q1, q2, q3 = quantiles(vals, n=4, method="exclusive")
    bar = "#" * round(mean(vals) / 10)
    print(f"Nhom {g}: n={len(vals)} | mean={mean(vals):.2f} | sd={stdev(vals):.2f} | IQR={q3-q1:.2f} | {bar}")

v2_pts = sorted((r[1], r[2]) for r in rows if r[0] == "v2")
print("Scatter ASCII nhom v2 (payload_kb -&gt; latency_ms):")
for pay, lat in v2_pts:
    dots = "." * int((lat - 140) / 2)
    print(f"  x={pay:4.0f} KB | {dots}* ({lat:.0f} ms)")

<span class="tok-comment"># --- PHAN B: MO PHONG MONTE CARLO BAY P-HACKING ---</span>
random.seed(291)
TRIALS = 5000
M_TESTS = 20
N_SAMPLE = 25
SQRT_N = math.sqrt(N_SAMPLE)
ALPHA = 0.05
ALPHA_BONF = ALPHA / M_TESTS
T_CRIT_RAW = t_ppf(1.0 - ALPHA / 2.0, N_SAMPLE - 1)
T_CRIT_BONF = t_ppf(1.0 - ALPHA_BONF / 2.0, N_SAMPLE - 1)

false_pos_single = 0
false_pos_hacked = 0
false_pos_bonf = 0

for _ in range(TRIALS):
    hit_raw = False
    hit_bonf = False
    for m in range(M_TESTS):
        <span class="tok-comment"># Du lieu nhieu trang hoan toan (H0: mu = 0 DUNG 100%)</span>
        sample = [random.gauss(0.0, 1.0) for _ in range(N_SAMPLE)]
        m_val = sum(sample) / N_SAMPLE
        s_val = math.sqrt(sum((v - m_val) ** 2 for v in sample) / (N_SAMPLE - 1))
        t_stat = abs(m_val / (s_val / SQRT_N))
        if m == 0 and t_stat &gt; T_CRIT_RAW:
            false_pos_single += 1
        if t_stat &gt; T_CRIT_RAW:
            hit_raw = True
        if t_stat &gt; T_CRIT_BONF:
            hit_bonf = True
    if hit_raw:
        false_pos_hacked += 1
    if hit_bonf:
        false_pos_bonf += 1

theory_fwer = 1.0 - (1.0 - ALPHA) ** M_TESTS
theory_bonf = 1.0 - (1.0 - ALPHA_BONF) ** M_TESTS
print(f"=== PHAN B: MO PHONG BAY P-HACKING ({TRIALS} DU AN, H0 DUNG 100%) ===")
print(f"1 kiem dinh duy nhat (alpha=0.05): ty le sai lam loai I = {false_pos_single / TRIALS:.4f} (ly thuyet 0.0500)")
print(f"Thu {M_TESTS} bien roi chon cai dep nhat: ty le phat hien GIA = {false_pos_hacked / TRIALS:.4f} (ly thuyet {theory_fwer:.4f})")
print(f"Dung hieu chinh Bonferroni (alpha* = {ALPHA_BONF:.4f}): ty le sai = {false_pos_bonf / TRIALS:.4f} (ly thuyet {theory_bonf:.4f})")</code></pre>
<div class="out">=== PHAN A: PIPELINE TAI LAP (CSV -&gt; BIEU DO ASCII -&gt; SUY LUAN) ===
So dong hop le sau lam sach: 12
Nhom v1: n=6 | mean=190.33 | sd=19.08 | IQR=33.00 | ###################
Nhom v2: n=6 | mean=170.00 | sd=16.25 | IQR=28.00 | #################
Scatter ASCII nhom v2 (payload_kb -&gt; latency_ms):
  x=  20 KB | ....* (148 ms)
  x=  35 KB | ..........* (160 ms)
  x=  45 KB | .............* (166 ms)
  x=  50 KB | ...............* (170 ms)
  x=  65 KB | .....................* (182 ms)
  x=  80 KB | ...........................* (194 ms)
=== PHAN B: MO PHONG BAY P-HACKING (5000 DU AN, H0 DUNG 100%) ===
1 kiem dinh duy nhat (alpha=0.05): ty le sai lam loai I = 0.0526 (ly thuyet 0.0500)
Thu 20 bien roi chon cai dep nhat: ty le phat hien GIA = 0.6446 (ly thuyet 0.6415)
Dung hieu chinh Bonferroni (alpha* = 0.0025): ty le sai = 0.0546 (ly thuyet 0.0488)</div>
<p>Hãy nhìn thẳng vào 3 dòng cuối: khi H₀ đúng 100% (chẳng có hiệu ứng nào thật cả!), chạy 1 phép kiểm định đã chốt trước chỉ báo động giả khoảng 5% (mô phỏng 5.26%). Nhưng nếu thử 20 biến rồi nhặt ra biến đẹp nhất, bạn tạo ra <strong>kết quả "có ý nghĩa thống kê" GIẢ tới 64.46% số dự án</strong> (lý thuyết 64.15%)! Khi siết ngưỡng bằng Bonferroni (α* = 0.05 / 20 = 0.0025), tỉ lệ báo động giả rớt ngay về sát mức 5% (mô phỏng 5.46% so với lý thuyết 4.88%, lệch nhẹ do số vòng lặp Monte Carlo hữu hạn).</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Tuy Computer Project là đầu điểm riêng (15%), đúng những kỹ năng cốt lõi bạn dùng trong dự án — phân biệt nghiên cứu quan sát với thí nghiệm thiết kế, đọc bảng kết quả hồi quy/ANOVA của phần mềm, chọn t gộp hay Welch, tính xác suất sai lầm loại I khi kiểm định nhiều lần, và diễn giải P-value chuẩn xác — lại xuất hiện dày đặc trong <strong>PT3 và Final Exam</strong>.</p>

<p><strong>5 câu trắc nghiệm kiểu đề thật (mọi đáp số đã kiểm bằng Python):</strong></p>
<ol>
  <li><strong>(Khái niệm — Loại nghiên cứu &amp; nhân quả)</strong> Một nhóm sinh viên tải dữ liệu hồ sơ bệnh viện công khai trong 5 năm và thấy tương quan âm mạnh (r = −0.78) giữa số bước đi bộ mỗi ngày và nhịp tim lúc nghỉ. Phát biểu nào chính xác nhất?<br>
  A. Đây là thí nghiệm thiết kế chứng minh đi bộ làm giảm nhịp tim.<br>
  B. Đây là nghiên cứu quan sát / hồi cứu cho thấy liên hệ tuyến tính; chưa thể kết luận nhân quả nếu chưa kiểm soát biến gây nhiễu hoặc phân bổ ngẫu nhiên.<br>
  C. Vì r mang dấu âm nên đi bộ không có liên hệ hữu ích nào với nhịp tim.<br>
  D. Chỉ cần tăng cỡ mẫu đủ lớn thì tương quan này sẽ tự thành quan hệ nhân quả.<br>
  <strong>Đáp án: B.</strong> <em>Vì sao A là bẫy hấp dẫn:</em> |r| lớn tạo cảm giác thuyết phục, nhưng dữ liệu hồ sơ lịch sử thứ cấp không có phân bổ ngẫu nhiên vào nhóm điều trị (Montgomery 1.2).</li>

  <li><strong>(Đọc bảng hồi quy — từ SS<sub>T</sub> và r tìm SS<sub>R</sub>, SS<sub>E</sub>)</strong> Trong kết quả hồi quy tuyến tính đơn, tổng bình phương toàn phần là SS<sub>T</sub> = 240,000 và hệ số tương quan mẫu là r = −0.85. Giá trị của SS<sub>R</sub> và SS<sub>E</sub> lần lượt là bao nhiêu?<br>
  A. SS<sub>R</sub> = 204,000 và SS<sub>E</sub> = 36,000<br>
  B. SS<sub>R</sub> = 173,400 và SS<sub>E</sub> = 66,600<br>
  C. SS<sub>R</sub> = 66,600 và SS<sub>E</sub> = 173,400<br>
  D. SS<sub>R</sub> = 120,000 và SS<sub>E</sub> = 120,000<br>
  <strong>Đáp án: B.</strong> R² = r² = (−0.85)² = 0.7225 → SS<sub>R</sub> = R² · SS<sub>T</sub> = 0.7225 × 240,000 = <strong>173,400</strong>, và SS<sub>E</sub> = 240,000 − 173,400 = <strong>66,600</strong>. <em>Bẫy A:</em> quên bình phương r mà nhân thẳng |r| = 0.85 (ra 204,000).</li>

  <li><strong>(Kiểm định bội / p-hacking)</strong> Một nhà phân tích chạy m = 10 phép kiểm định giả thuyết độc lập, mỗi phép ở mức ý nghĩa α = 0.05, trong khi cả 10 giả thuyết H₀ đều thực sự đúng. Xác suất mắc <em>ít nhất một</em> sai lầm loại I là bao nhiêu?<br>
  A. 0.0500 · B. 0.5000 · C. 0.4013 · D. 0.0005<br>
  <strong>Đáp án: C.</strong> Dùng quy tắc biến cố bù: P(ít nhất 1 sai lầm) = 1 − (1 − 0.05)<sup>10</sup> = 1 − 0.95<sup>10</sup> ≈ <strong>0.4013</strong>. <em>Bẫy B:</em> cộng ngây thơ 10 × 0.05 = 0.5000 (quên phần giao giữa các biến cố độc lập).</li>

  <li><strong>(Đọc output kiểm định t một mẫu &amp; P-value)</strong> Phần mềm kiểm định H₀: μ = 50 vs. H₁: μ ≠ 50 trên n = 20 quan sát (x̄ = 52.4, s = 8.0) và trả về t₀ = 1.3416, P-value hai phía = 0.1955. Ở mức α = 0.05, kết luận nào đúng?<br>
  A. Bác bỏ H₀ vì x̄ = 52.4 lớn hơn 50.<br>
  B. Bác bỏ H₀ vì P-value một phía = 0.0978 khá gần 0.05.<br>
  C. Không bác bỏ H₀; chưa đủ bằng chứng ở mức α = 0.05 để nói μ khác 50.<br>
  D. Có 19.55% xác suất giả thuyết H₀ là đúng.<br>
  <strong>Đáp án: C.</strong> Ta có |t₀| = 1.3416 &lt; t<sub>0.025, 19</sub> = 2.0930 và P = 0.1955 ≥ 0.05 → không bác bỏ H₀. <em>Bẫy D:</em> hiểu sai kinh điển về P-value — P-value là P(dữ liệu cực đoan như vậy | H₀ đúng), KHÔNG PHẢI P(H₀ đúng | dữ liệu).</li>

  <li><strong>(Kiểm định t gộp hai mẫu từ bảng tóm tắt)</strong> Hai mẫu ngẫu nhiên độc lập lấy từ hai tổng thể chuẩn <em>giả sử có phương sai bằng nhau</em>: n₁ = 12, x̄₁ = 42.5, s₁ = 4.0 và n₂ = 15, x̄₂ = 38.5, s₂ = 5.0. Bậc tự do và thống kê kiểm định t₀ gộp cho H₀: μ₁ = μ₂ là bao nhiêu?<br>
  A. df = 25, t₀ = 2.2516 · B. df = 27, t₀ = 2.2516 · C. df = 25, t₀ = 2.3094 · D. df = 26, t₀ = 2.3094<br>
  <strong>Đáp án: A.</strong> df = 12 + 15 − 2 = 25 · s<sub>p</sub>² = (11·16 + 14·25) / 25 = 526 / 25 = 21.04 → s<sub>p</sub> = 4.5869 · t₀ = (42.5 − 38.5) / (4.5869 · √(1/12 + 1/15)) = <strong>2.2516</strong>. <em>Bẫy C:</em> dùng nhầm SE không gộp (Welch) nên ra 2.3094; <em>Bẫy B:</em> quên trừ 2 khi tính df.</li>
</ol>
<pre><code class="language-python"><span class="tok-comment"># 06-de.py — Kiem toan bo 5 cau trac nghiem muc De thi hay hoi</span>
import math
from tk import t_cdf, t_ppf

print("Cau 1: Dap an B (Nghien cuu quan sat chi cho thay tuong quan, khong tu ket luan nhan qua)")

ss_t, r = 240000.0, -0.85
r2 = r ** 2
ss_r, ss_e = ss_t * r2, ss_t * (1.0 - r2)
print(f"Cau 2: R^2 = {r2:.4f} | SS_R = {ss_r:.4f} | SS_E = {ss_e:.4f} | Nhieu (dung |r|) = {ss_t * abs(r):.4f}")

m, alpha = 10, 0.05
print(f"Cau 3: P(&gt;=1 sai lam loai I) = {1.0 - (1.0 - alpha) ** m:.4f} | Nhieu (m*alpha) = {m * alpha:.4f} | Nhieu (alpha^m) = {alpha ** m:.6f}")

n4, xbar4, mu4, s4 = 20, 52.4, 50.0, 8.0
t0_4 = (xbar4 - mu4) / (s4 / math.sqrt(n4))
p_two_4 = 2.0 * (1.0 - t_cdf(abs(t0_4), n4 - 1))
p_one_4 = 1.0 - t_cdf(abs(t0_4), n4 - 1)
print(f"Cau 4: t0 = {t0_4:.4f} | t_(0.025,19) = {t_ppf(0.975, n4 - 1):.4f} | P_2sided = {p_two_4:.4f} | Nhieu (P_1sided) = {p_one_4:.4f}")

n1, x1, s1, n2, x2, s2 = 12, 42.5, 4.0, 15, 38.5, 5.0
df_pool = n1 + n2 - 2
sp2 = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / df_pool
sp = math.sqrt(sp2)
t0_5 = (x1 - x2) / (sp * math.sqrt(1.0 / n1 + 1.0 / n2))
t0_welch = (x1 - x2) / math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)
print(f"Cau 5: df = {df_pool} | sp^2 = {sp2:.4f} | sp = {sp:.4f} | t0_pooled = {t0_5:.4f} | Nhieu (Welch t0) = {t0_welch:.4f}")</code></pre>
<div class="out">Cau 1: Dap an B (Nghien cuu quan sat chi cho thay tuong quan, khong tu ket luan nhan qua)
Cau 2: R^2 = 0.7225 | SS_R = 173400.0000 | SS_E = 66600.0000 | Nhieu (dung |r|) = 204000.0000
Cau 3: P(&gt;=1 sai lam loai I) = 0.4013 | Nhieu (m*alpha) = 0.5000 | Nhieu (alpha^m) = 0.000000
Cau 4: t0 = 1.3416 | t_(0.025,19) = 2.0930 | P_2sided = 0.1955 | Nhieu (P_1sided) = 0.0978
Cau 5: df = 25 | sp^2 = 21.0400 | sp = 4.5869 | t0_pooled = 2.2516 | Nhieu (Welch t0) = 2.3094</div>

<p><strong>Mẹo tự kiểm nhanh trong phòng thi:</strong> (1) R² luôn nằm trong [0, 1], không âm và luôn ≤ |r|; (2) luôn kiểm tra SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub>; (3) trong hồi quy tuyến tính đơn, luôn có F₀ = t₀²; (4) ô <code>Multiple R</code> trong bảng Excel luôn ≥ 0 nên phải soi dấu của hệ số góc β̂₁ trước khi chọn r âm hay dương; và (5) xác suất mắc ít nhất một lỗi loại I trong m phép thử luôn nhỏ hơn hẳn m·α khi m ≥ 2.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi OJT ở FPT Software hoặc làm kỹ sư backend/QA (ví dụ đánh giá một endpoint Node.js + PostgreSQL mới trên cuongthai.com, <em>số giả định</em>), bạn chạy y hệt quy trình Computer Project này — chỉ khác là "dữ liệu thứ cấp" lấy từ log hiệu năng hoặc truy vấn SQL, còn "hội đồng" chính là Tech Lead và Product Manager:</p>
<div class="note-ct"><strong>Báo cáo duyệt bản phát hành (cuongthai.com <code>/api/lessons</code>, số giả định):</strong> Trước khi cho bản <code>v2</code> lên production, nhóm chốt trước tiêu chí đạt (<em>pre-registration</em>) để không tự lừa mình: thay vì chỉ kiểm tra mức giảm điểm ≥ 20 ms kèm kiểm định khác 0, hãy chốt tiêu chí chặt theo <strong>cận dưới KTC 95% ≥ 20 ms</strong> (hoặc kiểm định trực tiếp H₁: μ₁ − μ₂ &gt; 20 ở mức α chốt trước), đồng thời theo dõi chỉ số đuôi <code>p95</code> làm hàng rào bảo vệ.</div>
<pre><code class="language-python"><span class="tok-comment"># 07-company-sla-report.py — O cong ty: Bao cao hieu nang ban phat hanh v2 (cuongthai.com, so gia dinh)</span>
import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

lat_v1 = [172, 176, 180, 184, 188, 190, 194, 196, 198, 202, 204, 208, 210, 214, 218, 222, 226, 232, 240, 250]
lat_v2 = [148, 152, 156, 158, 160, 162, 164, 166, 168, 170, 172, 174, 176, 178, 180, 184, 188, 192, 198, 214]

def p95_approx(vals):
    s = sorted(vals)
    idx = math.ceil(0.95 * len(s)) - 1
    return s[idx]

n1, n2 = len(lat_v1), len(lat_v2)
m1, m2 = mean(lat_v1), mean(lat_v2)
sd1, sd2 = stdev(lat_v1), stdev(lat_v2)
se = math.sqrt(sd1 ** 2 / n1 + sd2 ** 2 / n2)
nu = math.floor(((sd1 ** 2 / n1 + sd2 ** 2 / n2) ** 2) / ((sd1 ** 2 / n1) ** 2 / (n1 - 1) + (sd2 ** 2 / n2) ** 2 / (n2 - 1)))
diff = m1 - m2

<span class="tok-comment"># Kiem dinh H1: mu1 - mu2 &gt; 0 va H1: mu1 - mu2 &gt; 20</span>
t0 = diff / se
p_val = 1.0 - t_cdf(t0, nu)
t0_20 = (diff - 20.0) / se
p_val_20 = 1.0 - t_cdf(t0_20, nu)

<span class="tok-comment"># KTC 95% hai phia cho (mu1 - mu2)</span>
t_ci = t_ppf(0.975, nu)
ci_lo, ci_hi = diff - t_ci * se, diff + t_ci * se

if ci_lo &gt;= 20 and p_val &lt; 0.05:
    verdict = "PASS - DUOC DEPLOY"
elif diff &gt;= 20 and p_val &lt; 0.05:
    verdict = "PASS CO DIEU KIEN - CAN DUOI KTC 95% &lt; 20 ms, NEN DO THEM MAU"
else:
    verdict = "FAIL"

print("=== BAO CAO DANH GIA RELEASE v2 (SO GIA DINH) ===")
print(f"v1: mean = {m1:.2f} ms | sd = {sd1:.2f} | p95 = {p95_approx(lat_v1)} ms")
print(f"v2: mean = {m2:.2f} ms | sd = {sd2:.2f} | p95 = {p95_approx(lat_v2)} ms")
print(f"Muc giam trung binh (v1 - v2) = {diff:.2f} ms | 95% CI = ({ci_lo:.2f}, {ci_hi:.2f}) ms")
print(f"Welch t0 (H1: mu1 - mu2 &gt; 0) = {t0:.4f} (df = {nu}) | P-value (1-sided) = {p_val:.6f}")
print(f"Welch t0 (H1: mu1 - mu2 &gt; 20) = {t0_20:.4f} (df = {nu}) | P-value (1-sided) = {p_val_20:.6f}")
print("Quyet dinh (tieu chi chat: can duoi KTC 95% &gt;= 20 ms):", verdict)</code></pre>
<div class="out">=== BAO CAO DANH GIA RELEASE v2 (SO GIA DINH) ===
v1: mean = 205.20 ms | sd = 21.48 | p95 = 240 ms
v2: mean = 173.00 ms | sd = 16.43 | p95 = 198 ms
Muc giam trung binh (v1 - v2) = 32.20 ms | 95% CI = (19.92, 44.48) ms
Welch t0 (H1: mu1 - mu2 &gt; 0) = 5.3249 (df = 35) | P-value (1-sided) = 0.000003
Welch t0 (H1: mu1 - mu2 &gt; 20) = 2.0175 (df = 35) | P-value (1-sided) = 0.025680
Quyet dinh (tieu chi chat: can duoi KTC 95% &gt;= 20 ms): PASS CO DIEU KIEN - CAN DUOI KTC 95% &lt; 20 ms, NEN DO THEM MAU</div>
<p>Hãy chú ý điều mà KTC 95% vừa bắt được ở đây: tuy mức giảm điểm là 32.20 ms (≥ 20 ms), <code>p95</code> giảm từ 240 ms xuống 198 ms và Welch t₀ = 5.3249 (df = 35, p = 0.000003) chứng minh mức giảm thật lớn hơn 0, nhưng <strong>cận dưới KTC hai phía 95% là 19.92 ms &lt; 20 ms</strong>. Ở mức tin cậy hai phía 95%, ta <strong>chưa loại được khả năng</strong> mức giảm thật nhỏ hơn 20 ms. Lưu ý thêm: nếu kiểm định trực tiếp một phía H₁: μ₁ − μ₂ &gt; 20 thì t₀ = 2.0175 (P-value một phía = 0.0257 &lt; 0.05, ứng với cận dưới một phía 95% là 21.98 ms &gt; 20 ms, trong khi KTC hai phía 95% dùng α/2 = 0.025 mỗi đuôi). Theo cổng kiểm soát chặt đặt trên cận dưới KTC 95%, kết luận kỹ thuật chuẩn mực là <strong>PASS có điều kiện — nên đo thêm mẫu</strong> để thu hẹp khoảng tin cậy trước khi duyệt rộng rãi, thay vì vội kết luận chỉ từ ước lượng điểm.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Dashboard cho thấy tính năng X tương quan mạnh (r = 0.82) với tỉ lệ giữ chân người dùng. Có nên bắt buộc mọi người dùng bật tính năng X không?"</strong><br>
  <em>Cách trả lời ngắn:</em> Chưa nên. Dữ liệu quan sát dễ dính thiên lệch tự chọn (những người dùng vốn gắn bó mới chủ động bấm thử tính năng X). Cần chạy một A/B test phân bổ ngẫu nhiên trước để đo tác động nhân quả thật sự.</li>
  <li><strong>"Đồng nghiệp chạy A/B test đo 15 chỉ số, thấy 1 chỉ số có p = 0.03 nên đòi bật tính năng lên luôn. Bạn phản hồi sao?"</strong><br>
  <em>Cách trả lời ngắn:</em> Chỉ ra ngay rủi ro kiểm định bội (p-hacking): thử 15 chỉ số ở α = 0.05 thì xác suất dính ít nhất 1 báo động giả vượt quá 50%. Hỏi lại xem đó có phải chỉ số chính đã chốt trước không, áp hiệu chỉnh Bonferroni/Holm, hoặc chạy lặp lại trên tập traffic mới.</li>
  <li><strong>"Trước khi chạy t-test trên log độ trễ API, bạn thấy 3 điểm ngoại lai cực lớn. Có nên xoá đi cho đẹp không?"</strong><br>
  <em>Cách trả lời ngắn:</em> Không bao giờ xoá mù. Kiểm tra nguồn gốc trước: nếu là lỗi đo đạc (thời gian âm, dòng hỏng → loại và ghi nhật ký), còn nếu là sự cố thật của hệ thống (cold-start, khoá DB → phải giữ!). Làm phân tích độ nhạy cả hai bản (có/không ngoại lai) và báo cáo kèm trung vị, p95.</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình</h3>
<p><em>Lưu ý: Các kỹ thuật dưới đây <strong>nằm ngoài syllabus MAS291</strong> (không ra trong PT/FE), nhưng giúp Computer Project của bạn nổi bật và nối thẳng sang đi làm phân tích dữ liệu.</em></p>
<ul>
  <li><strong>Kiểm định tính chuẩn chính thức &amp; biểu đồ Q–Q:</strong> Ngoài nhìn histogram bằng mắt, thực tế thường dùng biểu đồ Q–Q hoặc kiểm định Shapiro–Wilk; khi dữ liệu lệch quá mạnh thì chuyển sang kiểm định phi tham số (Mann–Whitney U) hoặc khoảng tin cậy Bootstrap.</li>
  <li><strong>Hiệu chỉnh kiểm định bội:</strong> Ngoài Bonferroni (α* = α / m, khá chặt), các nhóm dữ liệu hiện đại hay dùng Holm–Bonferroni hoặc Benjamini–Hochberg (kiểm soát tỉ lệ phát hiện sai FDR). Muốn học sâu, xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-5-kiem-dinh-boi">Statistics &amp; Data Science — Bài 5.5</a>.</li>
  <li><strong>Báo cáo tái lập &amp; suy luận nhân quả:</strong> Muốn đi tiếp từ Excel sang quy trình khoa học dữ liệu chuyên nghiệp (pandas, tidy data, báo cáo Quarto, sơ đồ nhân quả DAG), học tiếp <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-1-4-tidy-data">Statistics &amp; Data Science 1.4</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">Bài 5.2</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">Bài 9.1</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-11-2-bao-cao-tai-lap">Bài 11.2</a> và <a href="/courses/python/learn?lessonSlug=py-10-2-pandas-doc-du-lieu">Python cho Backend &amp; AI — Bài 10.2</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tính tay trên giấy trước:</strong> Xét tập mini-project sạch gồm 8 dòng (số giả định) đo số bản ghi DB trả về <code>x = [1, 2, 3, 4, 5, 6, 7, 8]</code> (nghìn dòng) và thời gian phản hồi <code>y = [94, 102, 100, 114, 112, 124, 122, 136]</code> (ms). Tính tay ȳ, s và SE cho y.</li>
    <li>Lập <strong>khoảng tin cậy 95%</strong> cho μ<sub>y</sub> (dùng t<sub>0.025, 7</sub> = 2.3646) và kiểm định <strong>H₀: μ = 100 vs. H₁: μ &gt; 100</strong> ở α = 0.05.</li>
    <li>Tìm phương trình hồi quy tuyến tính đơn ŷ = β̂₀ + β̂₁x cùng hệ số tương quan r và R².</li>
    <li>Gõ 8 dòng đó vào Excel (<code>AVERAGE</code>, <code>STDEV.S</code>, <code>CONFIDENCE.T</code>, <code>SLOPE</code>, <code>INTERCEPT</code>, <code>CORREL</code>) rồi chạy script Python dưới đây để đối chiếu từng con số.</li>
    <li>Tự viết một đoạn kết luận bảo vệ dài 3 câu mà không rơi vào bẫy kết luận nhân quả từ log quan sát.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả bài tính tay, bảng Excel và output Python của bạn khớp từng số: <strong>ȳ = 113.0000 ms, s = 14.0611 ms, KTC 95% = (101.2446, 124.7554) ms, t₀ = 2.6150 (P-value = 0.0173 &lt; 0.05 → bác bỏ H₀), ŷ = 88.1429 + 5.5238·x, r = 0.9623, R² = 0.9260</strong>.</p>
</div>
<pre><code class="language-python"><span class="tok-comment"># 08-practice.py — Thuc hanh (15-20 phut): Mini Computer Project 8 dong du lieu sach</span>
import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

x = [1, 2, 3, 4, 5, 6, 7, 8]
y = [94, 102, 100, 114, 112, 124, 122, 136]
n = len(y)
df = n - 1

y_bar = mean(y)
s_y = stdev(y)
se_y = s_y / math.sqrt(n)
t_ci = t_ppf(0.975, df)
ci_lo = y_bar - t_ci * se_y
ci_hi = y_bar + t_ci * se_y

t0 = (y_bar - 100.0) / se_y
p_val = 1.0 - t_cdf(t0, df)

x_bar = mean(x)
S_xx = sum((xi - x_bar) ** 2 for xi in x)
S_yy = sum((yi - y_bar) ** 2 for yi in y)
S_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
b1 = S_xy / S_xx
b0 = y_bar - b1 * x_bar
r = S_xy / math.sqrt(S_xx * S_yy)
R2 = r ** 2

print(f"n = {n} | y_bar = {y_bar:.4f} ms | s = {s_y:.4f} ms | SE = {se_y:.4f} ms")
print(f"t_(0.025, 7) = {t_ci:.4f} | 95% CI cho mu = ({ci_lo:.4f}, {ci_hi:.4f}) ms")
print(f"Kiem dinh H0: mu = 100 vs H1: mu &gt; 100: t0 = {t0:.4f} | P-value = {p_val:.4f}")
print(f"Hoi quy: y_hat = {b0:.4f} + {b1:.4f}*x | r = {r:.4f} | R^2 = {R2:.4f}")</code></pre>
<div class="out">n = 8 | y_bar = 113.0000 ms | s = 14.0611 ms | SE = 4.9713 ms
t_(0.025, 7) = 2.3646 | 95% CI cho mu = (101.2446, 124.7554) ms
Kiem dinh H0: mu = 100 vs H1: mu &gt; 100: t0 = 2.6150 | P-value = 0.0173
Hoi quy: y_hat = 88.1429 + 5.5238*x | r = 0.9623 | R^2 = 0.9260</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Secondary data (Dữ liệu thứ cấp)</span><span class="v">Dữ liệu có sẵn do tổ chức/nguồn công khai thu thập, trích dẫn rõ và dùng làm đầu vào Computer Project.</span></div>
  <div class="kv"><span class="k">Statistical inference (Suy luận thống kê)</span><span class="v">Suy rộng từ mẫu sang tham số tổng thể (μ, p, β₁) qua khoảng tin cậy, kiểm định và hồi quy.</span></div>
  <div class="kv"><span class="k">Data Analysis ToolPak (Bộ công cụ phân tích Excel)</span><span class="v">Add-in có sẵn của Excel cho phép chạy nhanh Descriptive Statistics, hai mẫu t-test và Regression.</span></div>
  <div class="kv"><span class="k">Sensitivity analysis (Phân tích độ nhạy)</span><span class="v">Chạy phân tích cả khi giữ lẫn khi tách ngoại lai để kiểm xem kết luận chính có vững không.</span></div>
  <div class="kv"><span class="k">Confounding variable (Biến gây nhiễu)</span><span class="v">Yếu tố thứ ba ẩn liên hệ với cả X và Y, tạo ra tương quan giả trong dữ liệu quan sát.</span></div>
  <div class="kv"><span class="k">p-hacking (Săn p-value)</span><span class="v">Chạy hàng loạt kiểm định hoặc sửa quy tắc lọc cho tới khi P &lt; 0.05 rồi chỉ công bố kết quả "đẹp".</span></div>
  <div class="kv"><span class="k">Reproducibility (Tính tái lập)</span><span class="v">Tổ chức dữ liệu gốc, công thức Excel động và script Python sạch sao cho ai chạy lại cũng ra đúng một kết quả.</span></div>
  <div class="kv"><span class="k">Practical vs. statistical significance (Ý nghĩa thực tế vs. thống kê)</span><span class="v">Phân biệt việc khác biệt khó do ngẫu nhiên (P &lt; α) với việc độ lớn chênh lệch (KTC) có đáng giá ngoài đời không.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Computer Project MAS291 chiếm <strong>15%</strong> điểm (phải &gt; 0 để qua môn), đánh giá <strong>CLO7–CLO9</strong> (Montgomery Ch 8–11), dùng <strong>dữ liệu thứ cấp</strong> có trích nguồn, và phần <strong>trình bày + hỏi đáp chiếm ≥ 50% điểm</strong>.</li>
  <li>Luôn chuyển câu hỏi mơ hồ thành <strong>câu hỏi kiểm định được</strong> gắn tham số tổng thể (μ, μ₁ − μ₂, p₁ − p₂, β₁) trước khi chạy phần mềm.</li>
  <li>Đi trọn quy trình 5 bước: <strong>Làm sạch → Mô tả (EDA) → Khoảng tin cậy → Kiểm định giả thuyết → Hồi quy</strong>; xử lý ngoại lai bằng rào 1.5·IQR và phân tích độ nhạy, không tự ý xoá lén.</li>
  <li>Chạy song song Excel Data Analysis ToolPak và Python chuẩn + <code>tk.py</code> — nhớ 4 điểm dễ lệch: <code>QUARTILE.EXC</code>, <code>STDEV.S</code>, quy tắc làm tròn bậc tự do Welch và ô <code>Multiple R = |r|</code>.</li>
  <li>Tránh tuyệt đối hai bẫy chết người: <strong>kết luận nhân quả từ dữ liệu quan sát</strong> và <strong>p-hacking</strong> (chạy nhiều kiểm định mà không báo cáo đủ hoặc không hiệu chỉnh α).</li>
  <li>Dùng bài Mốc dự án cuối (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d12-7-lab">Bài R.7</a>) để hoàn thiện bản báo cáo, slide và tập dượt bảo vệ trước buổi 57–59.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang chính thống về phân tích khám phá dữ liệu, kiểm định t, xử lý ngoại lai và chẩn đoán hồi quy.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — mô-đun statistics</span><span class="lc-sub">Định nghĩa chính xác của mean, stdev, variance, quantiles (exclusive vs. inclusive) và NormalDist.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">OpenStax — Introductory Statistics 2e</span><span class="lc-sub">Giáo trình mở miễn phí có nhiều ví dụ dễ hiểu về khoảng tin cậy, kiểm định giả thuyết và hồi quy tuyến tính.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-11-1-ke-chuyen">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn: Statistics &amp; Data Science — Kể chuyện bằng dữ liệu (Bài 11.1)</span><span class="lc-sub">Cách biến kết quả thống kê thành báo cáo thuyết phục và biểu đồ trung thực khi đi làm.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291 — Luyện đề PT &amp; Final Exam</span><span class="lc-sub">Luyện các câu hỏi trắc nghiệm thật về thiết kế nghiên cứu, khoảng tin cậy, kiểm định t và bảng kết quả hồi quy.</span></span>
</a>
</div>
`,
    },
  ],
};
