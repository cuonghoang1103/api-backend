/**
 * MAS291 — chương 10 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-12-01T11:53.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 10,
  lessons: [
    {
      title: "10.3 — Empirical models and least squares: Sxx, Sxy and the fitted line by hand|||10.3 — Mô hình thực nghiệm và bình phương tối thiểu: Sxx, Sxy và đường hồi quy bằng tay",
      slug: "mas291-d10-3-binh-phuong-toi-thieu",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Mô hình hồi quy tuyến tính đơn Y = β₀ + β₁x + ε (Montgomery 11.1–11.2): bình phương tối thiểu, công thức tính nhanh Sxx/Sxy/Syy, β̂₁, β̂₀, phần dư, ngoại suy và Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 10 · Lesson 10.3 · Montgomery sections 11.1–11.2 — Empirical Models &amp; Simple Linear Regression · FLM sessions 51–52</span>
<h2>Fitting the best straight line by hand: empirical models, least squares, S<sub>xx</sub>, S<sub>xy</sub>, residuals, and the extrapolation trap</h2>
<p class="lead">Across Chapters 7–9, we estimated and tested a single population mean or compared two groups. Now we take the next big leap in engineering statistics: modeling how one numerical variable <strong>Y</strong> changes as a function of another variable <strong>x</strong>. How many extra quiz points come with each extra hour of study? How many milliseconds of API latency does every additional concurrent user add? This lesson builds <strong>simple linear regression</strong> from zero (Montgomery sections 11.1–11.2): why empirical models need a random error term ε, why <strong>ordinary least squares (OLS)</strong> minimizes squared vertical residuals, how to compute <strong>S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></strong>, the slope <strong>β̂₁</strong>, and intercept <strong>β̂₀</strong> cleanly by hand, how to verify every answer using built-in residual identities and Python, and why predicting outside your observed data range (<strong>extrapolation</strong>) breaks real systems.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger sections <strong>11.1 Empirical Models</strong> and <strong>11.2 Simple Linear Regression</strong> (FLM <strong>sessions 51–52</strong>, the opening two sessions of the Chapter 11 block B51–56, CLO9; Chapter 10 on the website). Prerequisites already covered: mechanistic vs. empirical models in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">lesson 1.2</a>, and sample mean / sum-of-squares shortcut in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a>. You can glance at the short summary video in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hoi-quy">lesson 10.1</a> — this lesson goes much deeper with geometric intuition, calculus derivation, full column-by-column hand tables, live Python scripts, and real PT3/FE exam traps. Next: estimator variance σ̂², standard errors, and R² ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">lesson 10.4</a>.</div>

<h3>0. Read the symbols and exam keywords before the lesson</h3>
<p>Regression introduces several accented letters (hats, bars, and subscripts). Read each symbol aloud once so none of them look intimidating when they appear on an exam sheet.</p>
<div class="kv-grid">
<div class="kv"><span class="k">x (independent / regressor variable)</span><span class="v">the input or predictor variable you control or observe (e.g., study hours, ambient temperature, concurrent users). Assumed measured with negligible error.</span></div>
<div class="kv"><span class="k">Y (dependent / response variable)</span><span class="v">the random output variable you want to explain or predict (e.g., exam score, electricity kWh, API latency). Need NOT have the same units as x!</span></div>
<div class="kv"><span class="k">β₀, β₁ (read "beta-naught, beta-one")</span><span class="v">the unknown <strong>true population parameters</strong>: β₀ is the true y-intercept and β₁ is the true slope of the regression line.</span></div>
<div class="kv"><span class="k">ε (read "epsilon")</span><span class="v">the random error term capturing everything other than x that causes Y to scatter above or below the true straight line.</span></div>
<div class="kv"><span class="k">β̂₀, β̂₁ (read "beta-hat-naught, beta-hat-one")</span><span class="v">the <strong>least-squares estimates</strong> of β₀ and β₁ computed from your sample of n pairs (xᵢ, yᵢ). Notice the hat "^" always means "estimated from sample data".</span></div>
<div class="kv"><span class="k">ŷᵢ (read "y-hat sub i") and eᵢ = yᵢ − ŷᵢ</span><span class="v">ŷᵢ = β̂₀ + β̂₁xᵢ is the <strong>fitted (predicted) value</strong> on the line; eᵢ = yᵢ − ŷᵢ is the <strong>residual</strong> (actual minus predicted!).</span></div>
<div class="kv"><span class="k">Σ (read "sigma") and x̄, ȳ (read "x-bar, y-bar")</span><span class="v">Σ means "add them all up" from i = 1 to n; x̄ = (Σxᵢ)/n and ȳ = (Σyᵢ)/n are the sample means of x and y.</span></div>
<div class="kv"><span class="k">S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></span><span class="v">corrected sums of squares and cross-products: S<sub>xx</sub> = Σ(xᵢ − x̄)², S<sub>xy</sub> = Σ(xᵢ − x̄)(yᵢ − ȳ), S<sub>yy</sub> = Σ(yᵢ − ȳ)².</span></div>
</div>
<p>English phrases in real PT3 and FE exam prompts that immediately signal Montgomery sections 11.1–11.2:</p>
<table>
<thead><tr><th>Keyword in the exam prompt</th><th>Meaning</th><th>Exact formula / action</th></tr></thead>
<tbody>
<tr><td>"estimated regression line of y on x" / "fitted line"</td><td>find ŷ = β̂₀ + β̂₁x</td><td>Compute S<sub>xx</sub>, S<sub>xy</sub> ⇒ β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> ⇒ β̂₀ = ȳ − β̂₁x̄</td></tr>
<tr><td>"y-intercept of the estimated regression line"</td><td>asks specifically for β̂₀</td><td>Do NOT stop at β̂₁! Compute β̂₀ = ȳ − β̂₁x̄</td></tr>
<tr><td>"slope coefficient measures …"</td><td>conceptual meaning of β₁</td><td>Predicted change in Y for a <strong>1-unit increase in x</strong></td></tr>
<tr><td>"least squares estimates of slope and intercept are a, b"</td><td>order trap! Slope is FIRST</td><td>Match carefully: β̂₁ = first number, β̂₀ = second ⇒ ŷ = β̂₀ + β̂₁x</td></tr>
<tr><td>"residuals represent …"</td><td>definition of eᵢ</td><td>Actual Y minus predicted Y: <strong>eᵢ = yᵢ − ŷᵢ</strong> (NOT yᵢ − ȳ!)</td></tr>
<tr><td>"sum of squares minimized by least squares"</td><td>objective function L</td><td><strong>Error sum of squares</strong> SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)²</td></tr>
</tbody>
</table>

<h3>1. Empirical models and the simple linear regression model Y = β₀ + β₁x + ε</h3>
<p>In <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">lesson 1.2</a>, we distinguished two ways engineers build equations:</p>
<ul>
<li><strong>Mechanistic model:</strong> derived directly from exact physical laws — for example, Ohm's law <strong>I = V / R</strong>. Knowing the exact physics tells you the exact formula before collecting a single measurement.</li>
<li><strong>Empirical model (Montgomery 11.1):</strong> built from <strong>observed data</strong> when the underlying system is too complex for a pure physics formula — such as how a student's exam score depends on study hours, how monthly cooling electricity depends on outdoor temperature, or how a Node.js API's p95 latency grows with concurrent users.</li>
</ul>
<p><strong>A brief look at history (verified milestones).</strong> The core calculation you are about to learn — the <strong>method of least squares</strong> — was first published by <strong>Adrien-Marie Legendre in 1805</strong> and independently developed and tied to the normal error distribution by <strong>Carl Friedrich Gauss in 1809</strong> while tracking planetary orbits. Eight decades later, <strong>Francis Galton (1886)</strong> studied the heights of parents and adult children and noticed that unusually tall parents tended to have slightly shorter children — a phenomenon he called <em>"regression towards mediocrity"</em>. That biological term stuck, which is why fitting a line through data is still called <strong>regression</strong> today!</p>
<p>When a scatter plot of (xᵢ, yᵢ) points roughly clusters around a straight line, Montgomery section 11.2 writes the <strong>simple linear regression model</strong> ("simple" means only ONE predictor x; "linear" means linear in the parameters β₀ and β₁):</p>
<div class="formula"><span class="lbl">Simple linear regression model (Montgomery, section 11.2)</span>Y = β₀ + β₁·x + ε<br>True regression line (conditional mean): E(Y | x) = μ<sub>Y|x</sub> = β₀ + β₁·x<br>Conditional variance: V(Y | x) = V(ε) = σ²</div>
<p><strong>Intuition — why is there a "+ ε" tacked onto the high-school line y = ax + b?</strong> In high-school algebra, every point lies dead-on the line. In real life, two FPTU students who both study 6 hours for MAS291 will NOT get the exact same score — one slept well, the other caught a cold, one practiced harder problems. That unavoidable scatter around the average trend is the random error term <strong>ε</strong>. For any fixed x, the average of all possible Y values sits on the true line β₀ + β₁x, and individual observations bounce randomly above and below it.</p>
<p><strong>The four core assumptions on the error term ε (Montgomery 11.2):</strong></p>
<ul>
<li><strong>Zero mean:</strong> E(ε) = 0 at every x — errors do not systematically push Y upward or downward (meaning the true mean really follows the straight line β₀ + β₁x).</li>
<li><strong>Constant variance (homoscedasticity):</strong> V(ε) = σ² is the same at every x — the vertical spread of points around the line stays roughly constant instead of fanning out like a megaphone.</li>
<li><strong>Uncorrelated (independent) errors:</strong> the error εᵢ on observation i carries no information about the error ε<sub>j</sub> on another observation j (crucial when data are collected over time!).</li>
<li><strong>Normality (needed for inference in lessons 10.4–10.5):</strong> ε ~ N(0, σ²), which implies Y | x ~ N(β₀ + β₁x, σ²). Notice you do <em>not</em> need normality just to compute the least-squares line β̂₀ and β̂₁ — you need it when building t-tests and confidence intervals in the next two lessons!</li>
</ul>
<p><strong>Units rule (a favorite PT/FE conceptual question!).</strong> The independent variable x and dependent variable Y can be measured in <strong>completely different units</strong> — if x is in kilometers, Y can be in liters, minutes, VND, or kilograms! The intercept β₀ automatically takes the units of Y, and the slope β₁ takes the compound units <strong>(units of Y) / (units of x)</strong> (for instance, points per hour, or ms per concurrent user).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">True line</span><span class="lz-v"><strong>E(Y | x) = β₀ + β₁x</strong> — the unknown population trend we want to discover (β₀, β₁ are fixed unknown parameters).</span></div>
<div class="lz-layer"><span class="lz-k">Random error ε</span><span class="lz-v">Unobservable noise around the true line with E(ε) = 0 and constant variance V(ε) = σ².</span></div>
<div class="lz-layer"><span class="lz-k">Observed data yᵢ</span><span class="lz-v">What you actually measure at xᵢ: <strong>yᵢ = β₀ + β₁xᵢ + εᵢ</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Fitted line ŷᵢ</span><span class="lz-v">Our sample estimate using least squares: <strong>ŷᵢ = β̂₀ + β̂₁xᵢ</strong> (always passes through (x̄, ȳ)).</span></div>
<div class="lz-layer"><span class="lz-k">Residual eᵢ</span><span class="lz-v">The observable gap <strong>eᵢ = yᵢ − ŷᵢ</strong> — our empirical stand-in for the unobservable error εᵢ.</span></div>
</div>
<p><strong>What if…?</strong> (a) What if β₁ = 0? Then E(Y | x) = β₀ is a flat horizontal line — changing x does not change the mean of Y at all (no linear relationship; we will formally test H₀: β₁ = 0 in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">lesson 10.5</a>). (b) What if σ² is huge compared to the slope? Then the true line still exists, but the cloud of points is so wide that predicting any single Y is very noisy. (c) What if the true relation is curved (like Y = x²)? Fitting a straight line forces the curve into ε, violating E(ε) = 0 and creating obvious U-shaped residuals!</p>

<h3>2. Why "least squares"? S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>, and deriving β̂₁, β̂₀</h3>
<p>Suppose you plot n pairs of points (x₁, y₁), …, (x<sub>n</sub>, y<sub>n</sub>) on paper and lay a ruler across them. Infinitely many straight lines can pass through the cloud — which ONE line is objectively "best"?</p>
<p>First, why measure errors <strong>vertically</strong> (yᵢ − ŷᵢ) rather than horizontally? Because our job is to predict <strong>Y from a given x</strong> — vertical distance is literally the prediction error in Y! Second, why not minimize the plain sum of vertical errors Σ(yᵢ − ŷᵢ)? Because positive errors (points above the line) and negative errors (points below the line) <strong>cancel each other out</strong>! In fact, as you will watch Python prove in section 🐍, <em>every</em> line passing through the average point (x̄, ȳ) — even a totally useless flat horizontal line! — has Σ(yᵢ − ŷᵢ) = 0.</p>
<p>To stop pluses and minuses from cancelling, Legendre and Gauss proposed squaring every vertical error and minimizing the <strong>sum of squared residuals</strong> (called the <strong>error sum of squares</strong>, SS<sub>E</sub>):</p>
<div class="formula"><span class="lbl">Least-squares objective function (Montgomery, section 11.2)</span>L(β₀, β₁) = SS<sub>E</sub> = Σ<sub>i=1..n</sub> (yᵢ − β₀ − β₁·xᵢ)²</div>
<p><strong>Why square instead of taking absolute values |yᵢ − ŷᵢ|?</strong> Two huge reasons: (1) squaring turns L(β₀, β₁) into a smooth, bowl-shaped parabola with NO sharp corners, so setting its two partial derivatives to zero (∂L/∂β₀ = 0 and ∂L/∂β₁ = 0) yields a <strong>unique, exact closed-form formula</strong>; (2) squaring penalizes large misses harder than tiny misses (an error of 4 hurts 16 times as much as an error of 1).</p>
<p>Differentiating L with respect to β₀ and β₁ and setting both partial derivatives to 0 produces Montgomery's two <strong>least-squares normal equations</strong>:</p>
<div class="formula"><span class="lbl">Least-squares normal equations (Montgomery, section 11.2)</span>n·β̂₀ + β̂₁·Σxᵢ = Σyᵢ<br>β̂₀·Σxᵢ + β̂₁·Σxᵢ² = Σxᵢyᵢ</div>
<p>Look at the first equation: divide both sides by n and you instantly get <strong>β̂₀ + β̂₁x̄ = ȳ</strong>, which rearranges to <strong>β̂₀ = ȳ − β̂₁x̄</strong>! That proves a famous geometric theorem: <strong>the least-squares regression line ALWAYS passes through the centroid (x̄, ȳ)</strong>. Substitute β̂₀ = ȳ − β̂₁x̄ into the second normal equation, simplify, and out pop the cleanest formulas in the entire chapter — written in terms of the three corrected sums <strong>S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></strong>:</p>
<div class="formula"><span class="lbl">Corrected sums of squares &amp; cross-products — definition and fast shortcut formulas (Montgomery 11.2)</span>S<sub>xx</sub> = Σ(xᵢ − x̄)² = Σxᵢ² − (Σxᵢ)² / n<br>S<sub>xy</sub> = Σ(xᵢ − x̄)(yᵢ − ȳ) = Σxᵢyᵢ − (Σxᵢ)(Σyᵢ) / n<br>S<sub>yy</sub> = Σ(yᵢ − ȳ)² = Σyᵢ² − (Σyᵢ)² / n</div>
<div class="formula"><span class="lbl">Least-squares estimators of slope and intercept (Montgomery, section 11.2)</span>β̂₁ = S<sub>xy</sub> / S<sub>xx</sub><br>β̂₀ = ȳ − β̂₁·x̄<br>Fitted (estimated) regression line: ŷ = β̂₀ + β̂₁·x</div>
<p><strong>Why are the shortcut formulas worth gold on exams?</strong></p>
<ul>
<li><strong>When x̄ or ȳ is an ugly repeating decimal</strong> (like x̄ = 61.5 or ȳ = 47.375 in real FE2 Q47!), computing (xᵢ − x̄)² by hand invites rounding errors at every single row. The shortcut formulas only need five integer totals — <strong>Σxᵢ, Σyᵢ, Σxᵢ², Σyᵢ², Σxᵢyᵢ</strong> — and do ONE division by n at the very end!</li>
<li><strong>Even better:</strong> many FE exam questions hand you those exact five totals directly without even giving you the raw data! Knowing the shortcut formulas turns a scary problem into 30 seconds of arithmetic.</li>
<li><strong>Note on S<sub>yy</sub>:</strong> you do not need S<sub>yy</sub> just to compute β̂₁ and β̂₀, so why learn it now? Because S<sub>yy</sub> = SS<sub>T</sub> (total sum of squares) is the exact bridge into <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">lesson 10.4</a> (SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub>, σ̂², R²) and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">lesson 10.6</a> (r = S<sub>xy</sub> / √(S<sub>xx</sub>S<sub>yy</sub>)).</li>
<li><strong>Instant sign checks:</strong>
  <ul>
    <li><strong>S<sub>xx</sub> &gt; 0</strong> always (assuming x is not constant — if all xᵢ are identical, S<sub>xx</sub> = 0 and you CANNOT fit a line because dividing by 0 is impossible!).</li>
    <li><strong>S<sub>yy</sub> ≥ 0</strong> always (a sum of squares can never be negative!).</li>
    <li><strong>S<sub>xy</sub> can be positive, negative, or zero</strong> — and <strong>β̂₁ ALWAYS has the exact same sign as S<sub>xy</sub></strong>! Positive S<sub>xy</sub> means y tends to rise when x rises (upward slope); negative S<sub>xy</sub> means y tends to drop when x rises (downward slope).</li>
  </ul>
</li>
</ul>
<p><strong>Interpreting β̂₁ and β̂₀ in plain words (always checked on exams!):</strong></p>
<ul>
<li><strong>Slope β̂₁:</strong> the predicted average change in Y when x increases by <strong>1 unit</strong>. (If β̂₁ = −4.9873 for phone screen time vs. quiz score, each extra hour of phone scrolling is associated with a predicted drop of 4.9873 quiz points.)</li>
<li><strong>Intercept β̂₀:</strong> the predicted value of Y when <strong>x = 0</strong>. Be careful: if x = 0 lies far outside your observed data (say x = ambient temperature 18–32 °C, or adult height 150–190 cm), β̂₀ has <strong>no physical interpretation</strong> — it is simply the anchor keeping the line positioned correctly inside your data range!</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Collect the 5 totals</span><span class="lz-d">From raw data (table of x, y, x², y², xy) OR straight from the prompt: n, Σx, Σy, Σx², Σy², Σxy.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute x̄ and ȳ</span><span class="lz-d">x̄ = Σx / n and ȳ = Σy / n. Sanity check: both must lie between min and max!</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compute S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></span><span class="lz-d">Apply shortcuts: subtract (Σx)²/n, (Σx)(Σy)/n, (Σy)²/n. Check S<sub>xx</sub> &gt; 0 and S<sub>yy</sub> ≥ 0!</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Slope β̂₁, then β̂₀</span><span class="lz-d">β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> (keep full precision!), then β̂₀ = ȳ − β̂₁·x̄.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Predict ŷ &amp; residuals eᵢ</span><span class="lz-d">Plug x into ŷ = β̂₀ + β̂₁x (check interpolation!), compute eᵢ = yᵢ − ŷᵢ, verify Σeᵢ = 0.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — four classic algebra mistakes that fill the exam's decoy choices.</strong> (1) Writing β̂₁ = S<sub>xy</sub> / S<sub>yy</sub> instead of <strong>S<sub>xy</sub> / S<sub>xx</sub></strong> — remember "regression of Y on x" always divides by the spread of the predictor <strong>S<sub>xx</sub></strong>! (2) Forgetting to divide by n in the shortcut: writing Σx² − (Σx)² instead of Σx² − (Σx)² / n (which makes S<sub>xx</sub> wildly negative — an instant red flag!). (3) Computing β̂₀ = x̄ − β̂₁ȳ instead of <strong>ȳ − β̂₁x̄</strong> (swapping x̄ and ȳ!). (4) Dropping the correction terms completely and computing Σ(xᵢyᵢ) / Σ(xᵢ²), which forces the line through the origin (0, 0) instead of letting β₀ be free!</p></div>

<h3>3. Predictions ŷ, residuals e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>, and the danger of extrapolation</h3>
<p>Once you have ŷ = β̂₀ + β̂₁x, plugging any input x<sub>i</sub> gives the <strong>fitted (predicted) value ŷ<sub>i</sub></strong>, and subtracting it from the actual observation gives the <strong>residual</strong>:</p>
<div class="formula"><span class="lbl">Fitted value, residual, and two built-in OLS self-checks (Montgomery, section 11.2)</span>ŷᵢ = β̂₀ + β̂₁·xᵢ<br>eᵢ = yᵢ − ŷᵢ &nbsp;&nbsp;(actual minus predicted!)<br>Built-in OLS checks: Σ<sub>i=1..n</sub> eᵢ = 0 &nbsp;&nbsp;and&nbsp;&nbsp; Σ<sub>i=1..n</sub> xᵢ·eᵢ = 0</div>
<p><strong>Read the sign of a residual like a detective:</strong></p>
<ul>
<li><strong>eᵢ &gt; 0 (positive residual):</strong> actual yᵢ is <em>higher</em> than the line predicted (the point sits ABOVE the line — the model under-predicted).</li>
<li><strong>eᵢ &lt; 0 (negative residual):</strong> actual yᵢ is <em>lower</em> than the line predicted (the point sits BELOW the line — the model over-predicted).</li>
<li><strong>Why do Σeᵢ = 0 and Σxᵢeᵢ = 0 ALWAYS hold?</strong> Look back at the two normal equations! Rewriting nβ̂₀ + β̂₁Σxᵢ = Σyᵢ gives Σ(yᵢ − β̂₀ − β̂₁xᵢ) = Σeᵢ = 0. Rewriting the second normal equation gives Σxᵢ(yᵢ − β̂₀ − β̂₁xᵢ) = Σxᵢeᵢ = 0! Whenever you build a hand table, checking Σeᵢ = 0 catches arithmetic slips immediately.</li>
</ul>
<p><strong>Interpolation vs. Extrapolation — why your straight line has an expiration border!</strong></p>
<p>An empirical linear model is only an approximation valid <strong>inside the observed range [x<sub>min</sub>, x<sub>max</sub>]</strong> of your data. Predicting for a new x inside [x<sub>min</sub>, x<sub>max</sub>] is called <strong>interpolation</strong> — generally safe if the scatter looks linear. Predicting for an x outside [x<sub>min</sub>, x<sub>max</sub>] is called <strong>extrapolation</strong> — and it is notoriously dangerous because real-world relationships almost always bend, saturate, or hit physical walls outside the tested window:</p>
<ul>
<li><strong>Everyday analogy (FPTU exam score):</strong> Our study-hours line in Example 1 fits x ∈ [2, 10] hours beautifully: ŷ = 42.4 + 4.6x. Plug in x = 7 hours (interpolation) ⇒ 74.6 points (totally realistic). Plug in x = 20 hours (extrapolation) ⇒ <strong>134.4 points</strong> on a 100-point exam!</li>
<li><strong>Everyday analogy (FPTU dorm / café):</strong> Selling iced coffee between 24 °C and 34 °C rises linearly with temperature. Extrapolate down to 10 °C and the line predicts <em>negative cups sold</em>!</li>
<li><strong>Software engineering reality:</strong> A web API's p95 response time grows nearly linearly from 50 to 300 concurrent users. Extrapolate that straight line to 600 users and you predict a calm 316 ms — while in production your PostgreSQL connection pool saturates around 400 users and real latency rockets past 1,400 ms (hockey-stick curve), crashing your service!</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — exam "slope-first" wording AND real-world extrapolation / outlier manipulation.</strong> (1) <strong>On the FE exam:</strong> watch out for prompts phrased like <em>"Assume that the least-squares estimates of the slope and intercept are 14.8520 and −125.4300"</em> — notice <strong>slope comes FIRST, intercept comes SECOND</strong>! Rushing and writing 14.8520 + (−125.4300)·x flips β̂₀ and β̂₁ and lands directly on a decoy answer. Likewise, never flip the residual to ŷ − y! (2) <strong>Adversarial / misuse angle:</strong> bad actors and hype-driven pitch decks abuse OLS in two ways: <em>extrapolating</em> 3 months of early user growth linearly out to 5 years to fake hockey-stick revenue, or leaving an unflagged <strong>high-leverage outlier</strong> at the extreme edge of x (because OLS squares residuals, a single wild point at large x acts like a long wrench and tilts the whole line — you will watch one GC pause hike a slope by +167.7% in the Company section!). Always check the scatter plot and stay inside [x<sub>min</sub>, x<sub>max</sub>].</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Work every step on paper before scrolling to the Python check beneath each example. Difficulty steps up from a full column-by-column hand table (Example 1), to an FE-style five-sums negative-slope problem (Example 2), to an FE-style slope-first prediction, residual, and extrapolation trap (Example 3).</p>

<h4>Example 1 (Full column-by-column hand table — study hours vs. quiz score, n = 5)</h4>
<p><strong>Problem.</strong> Five FPTU students preparing for MAS291 report their study hours x and quiz score y (out of 100, synthetic data): (2, 52), (4, 60), (6, 71), (8, 78), (10, 89). (a) Build the complete hand-calculation table and compute S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>. (b) Find the least-squares regression line ŷ = β̂₀ + β̂₁x. (c) Compute every fitted value ŷᵢ, residual eᵢ, and SS<sub>E</sub>, and verify Σeᵢ = 0 and Σxᵢeᵢ = 0. (d) Predict the score for x = 7 hours (interpolation) and x = 20 hours (extrapolation).</p>
<ul>
<li><strong>Recognize the pattern:</strong> raw (xᵢ, yᵢ) table, asked for S<sub>xx</sub>, S<sub>xy</sub>, fitted line, residuals, and predictions ⇒ full 5-step Montgomery 11.2 hand table.</li>
<li><strong>Step 1 — Column-by-column table for the 5 totals (plus fitted values and residuals):</strong></li>
</ul>
<table>
<thead><tr><th>i</th><th>xᵢ</th><th>yᵢ</th><th>xᵢ²</th><th>yᵢ²</th><th>xᵢyᵢ</th><th>ŷᵢ = 42.4 + 4.6xᵢ</th><th>eᵢ = yᵢ − ŷᵢ</th><th>eᵢ²</th></tr></thead>
<tbody>
<tr><td>1</td><td>2</td><td>52</td><td>4</td><td>2,704</td><td>104</td><td>51.60</td><td>+0.40</td><td>0.16</td></tr>
<tr><td>2</td><td>4</td><td>60</td><td>16</td><td>3,600</td><td>240</td><td>60.80</td><td>−0.80</td><td>0.64</td></tr>
<tr><td>3</td><td>6</td><td>71</td><td>36</td><td>5,041</td><td>426</td><td>70.00</td><td>+1.00</td><td>1.00</td></tr>
<tr><td>4</td><td>8</td><td>78</td><td>64</td><td>6,084</td><td>624</td><td>79.20</td><td>−1.20</td><td>1.44</td></tr>
<tr><td>5</td><td>10</td><td>89</td><td>100</td><td>7,921</td><td>890</td><td>88.40</td><td>+0.60</td><td>0.36</td></tr>
<tr><td><strong>Total (Σ)</strong></td><td><strong>30</strong></td><td><strong>350</strong></td><td><strong>220</strong></td><td><strong>25,350</strong></td><td><strong>2,284</strong></td><td><strong>350.00</strong></td><td><strong>0.00</strong></td><td><strong>3.60</strong></td></tr>
</tbody>
</table>
<ul>
<li><strong>Step 2 — Sample means:</strong><br>
x̄ = 30 / 5 = <strong>6.0000</strong>; &nbsp; ȳ = 350 / 5 = <strong>70.0000</strong>.</li>
<li><strong>Step 3 — Corrected sums S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> (Part a):</strong><br>
S<sub>xx</sub> = Σxᵢ² − (Σxᵢ)² / n = 220 − 30² / 5 = 220 − 180 = <strong>40.0000</strong> (&gt; 0 ✓).<br>
S<sub>xy</sub> = Σxᵢyᵢ − (Σxᵢ)(Σyᵢ) / n = 2284 − (30 · 350) / 5 = 2284 − 2100 = <strong>184.0000</strong>.<br>
S<sub>yy</sub> = Σyᵢ² − (Σyᵢ)² / n = 25350 − 350² / 5 = 25350 − 24500 = <strong>850.0000</strong> (≥ 0 ✓).</li>
<li><strong>Step 4 — Slope β̂₁ and intercept β̂₀ (Part b):</strong><br>
β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = 184 / 40 = <strong>4.6000</strong> points per hour.<br>
β̂₀ = ȳ − β̂₁·x̄ = 70.0 − 4.6 · 6.0 = 70.0 − 27.6 = <strong>42.4000</strong> points.<br>
Fitted line: <strong>ŷ = 42.4000 + 4.6000·x</strong>. (Check centroid: at x = 6, ŷ = 42.4 + 4.6(6) = 70.0 = ȳ ✓!)</li>
<li><strong>Step 5 — Residuals &amp; built-in checks (Part c):</strong><br>
From the right three columns: Σeᵢ = (+0.40) + (−0.80) + (+1.00) + (−1.20) + (+0.60) = <strong>0.0000</strong> ✓.<br>
Check Σxᵢeᵢ = 2(0.4) + 4(−0.8) + 6(1.0) + 8(−1.2) + 10(0.6) = 0.8 − 3.2 + 6.0 − 9.6 + 6.0 = <strong>0.0000</strong> ✓.<br>
Error sum of squares: SS<sub>E</sub> = Σeᵢ² = 0.16 + 0.64 + 1.00 + 1.44 + 0.36 = <strong>3.6000</strong>.</li>
<li><strong>Step 6 — Interpolation vs. extrapolation (Part d):</strong><br>
At x = 7 hours (inside [2, 10] — interpolation): ŷ = 42.4 + 4.6(7) = <strong>74.6000</strong> points.<br>
At x = 20 hours (far outside [2, 10] — extrapolation): ŷ = 42.4 + 4.6(20) = <strong>134.4000</strong> points — impossible on a 100-point test!</li>
</ul>
<pre><code class="language-python">import statistics

# Example 1: Study hours (x) vs. quiz score (y) for n = 5 students (synthetic data)
xs = [2, 4, 6, 8, 10]
ys = [52, 60, 71, 78, 89]
n = len(xs)

sum_x = sum(xs)
sum_y = sum(ys)
sum_x2 = sum(x * x for x in xs)
sum_y2 = sum(y * y for y in ys)
sum_xy = sum(x * y for x, y in zip(xs, ys))

x_bar = sum_x / n
y_bar = sum_y / n

# Shortcut formulas for Sxx, Sxy, Syy
s_xx = sum_x2 - (sum_x ** 2) / n
s_xy = sum_xy - (sum_x * sum_y) / n
s_yy = sum_y2 - (sum_y ** 2) / n

# Least-squares estimates
b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar

print(f"n = {n}, sum_x = {sum_x}, sum_y = {sum_y}")
print(f"sum_x2 = {sum_x2}, sum_y2 = {sum_y2}, sum_xy = {sum_xy}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 (slope) = {b1:.4f}, b0 (intercept) = {b0:.4f}")
print(f"Fitted line: y_hat = {b0:.4f} + {b1:.4f}*x")

# Residuals and built-in self-checks
print("i |  x |  y |  y_hat  |    e    |  e**2")
sum_e = 0.0
sum_xe = 0.0
sse = 0.0
for i, (x, y) in enumerate(zip(xs, ys), start=1):
    y_hat = b0 + b1 * x
    e = y - y_hat
    sum_e += e
    sum_xe += x * e
    sse += e * e
    print(f"{i} | {x:2d} | {y:2d} | {y_hat:7.2f} | {e:+7.2f} | {e*e:6.2f}")

sum_e = round(sum_e, 10) + 0.0
sum_xe = round(sum_xe, 10) + 0.0
print(f"Check sum(e) = {sum_e:.6f}, sum(x*e) = {sum_xe:.6f}, SSE = {sse:.4f}")
print(f"Interpolation at x = 7:  y_hat = {b0 + b1 * 7:.4f}")
print(f"Extrapolation at x = 20: y_hat = {b0 + b1 * 20:.4f} (impossible &gt; 100!)")

# Cross-check with Python standard library (Python 3.10+)
res = statistics.linear_regression(xs, ys)
print(f"statistics.linear_regression: slope = {res.slope:.4f}, intercept = {res.intercept:.4f}")</code></pre>
<div class="out">n = 5, sum_x = 30, sum_y = 350
sum_x2 = 220, sum_y2 = 25350, sum_xy = 2284
x_bar = 6.0000, y_bar = 70.0000
Sxx = 40.0000, Sxy = 184.0000, Syy = 850.0000
b1 (slope) = 4.6000, b0 (intercept) = 42.4000
Fitted line: y_hat = 42.4000 + 4.6000*x
i |  x |  y |  y_hat  |    e    |  e**2
1 |  2 | 52 |   51.60 |   +0.40 |   0.16
2 |  4 | 60 |   60.80 |   -0.80 |   0.64
3 |  6 | 71 |   70.00 |   +1.00 |   1.00
4 |  8 | 78 |   79.20 |   -1.20 |   1.44
5 | 10 | 89 |   88.40 |   +0.60 |   0.36
Check sum(e) = 0.000000, sum(x*e) = 0.000000, SSE = 3.6000
Interpolation at x = 7:  y_hat = 74.6000
Extrapolation at x = 20: y_hat = 134.4000 (impossible &gt; 100!)
statistics.linear_regression: slope = 4.6000, intercept = 42.4000</div>

<h4>Example 2 (FE-style five summary totals — negative slope!)</h4>
<p><strong>Problem.</strong> Eight university students (n = 8) track their daily recreational phone time x (hours, ranging from 2 to 9) and weekly quiz score y (points, synthetic data). You are given ONLY the summary totals: Σxᵢ = 42, Σyᵢ = 556, Σxᵢ² = 260, Σyᵢ² = 39642, Σxᵢyᵢ = 2722. (a) Compute S<sub>xx</sub>, S<sub>xy</sub>, and S<sub>yy</sub>. (b) Find the slope β̂₁ and y-intercept β̂₀ of the estimated regression line of y on x. (c) Predict the quiz score for a student averaging x = 4.5 hours/day, and interpret β̂₁.</p>
<ul>
<li><strong>Recognize the pattern:</strong> five summary sums given directly (identical structure to real FE exams!) ⇒ plug straight into shortcut formulas.</li>
<li><strong>Step 1 — Means:</strong><br>
x̄ = 42 / 8 = <strong>5.2500</strong> hours; &nbsp; ȳ = 556 / 8 = <strong>69.5000</strong> points.</li>
<li><strong>Step 2 — Shortcut formulas (Part a):</strong><br>
S<sub>xx</sub> = 260 − 42² / 8 = 260 − 1764 / 8 = 260 − 220.5 = <strong>39.5000</strong> (&gt; 0 ✓).<br>
S<sub>xy</sub> = 2722 − (42 · 556) / 8 = 2722 − 23352 / 8 = 2722 − 2919 = <strong>−197.0000</strong> (negative ⇒ downward trend!).<br>
S<sub>yy</sub> = 39642 − 556² / 8 = 39642 − 309136 / 8 = 39642 − 38642 = <strong>1000.0000</strong> (≥ 0 ✓).</li>
<li><strong>Step 3 — Slope β̂₁ and y-intercept β̂₀ (Part b):</strong><br>
β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = −197 / 39.5 = −4.98734177… ≈ <strong>−4.9873</strong>.<br>
Keep full precision in your calculator when finding β̂₀:<br>
β̂₀ = ȳ − β̂₁·x̄ = 69.5 − (−197 / 39.5) · 5.25 = 69.5 + 26.183544… ≈ <strong>95.6835</strong>.<br>
<em>Rounding note:</em> If you rounded β̂₁ early to −4.9873 before multiplying by 5.25, you would get 95.6833 (off by 0.0002 in the 4th decimal place). Always keep the exact fraction or ≥ 6 digits until the very last line!</li>
<li><strong>Step 4 — Prediction &amp; interpretation (Part c):</strong><br>
At x = 4.5 hours (interpolation inside [2, 9]): ŷ = 95.683544 + (−4.987342)(4.5) ≈ <strong>73.2405</strong> points.<br>
<em>Interpretation:</em> Each additional hour of daily phone screen time is associated with a predicted drop of <strong>4.9873 quiz points</strong> on average.</li>
<li><strong>Watch the three exam traps fail:</strong> dividing by S<sub>yy</sub> gives −0.1970 (wrong!); swapping x̄ − β̂₁ȳ gives 351.8703 (absurd!); forgetting correction terms gives Σxy/Σx² = +10.4692 (even gets the SIGN backward!).</li>
</ul>
<pre><code class="language-python"># Example 2: FE-style summary totals (negative slope!)
# Underlying sample of n = 8 students: daily phone hours (x) vs. quiz score (y)
xs = [2, 3, 4, 5, 5, 6, 8, 9]
ys = [86, 82, 75, 72, 68, 65, 58, 50]
n = len(xs)

sum_x = sum(xs)
sum_y = sum(ys)
sum_x2 = sum(x * x for x in xs)
sum_y2 = sum(y * y for y in ys)
sum_xy = sum(x * y for x, y in zip(xs, ys))

x_bar = sum_x / n
y_bar = sum_y / n

s_xx = sum_x2 - (sum_x ** 2) / n
s_xy = sum_xy - (sum_x * sum_y) / n
s_yy = sum_y2 - (sum_y ** 2) / n

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
y_hat_45 = b0 + b1 * 4.5

# Classic exam traps for comparison
b1_wrong_syy = s_xy / s_yy
b0_wrong_swap = x_bar - b1 * y_bar
b1_wrong_nocorr = sum_xy / sum_x2

print(f"Given sums (n = {n}): sum_x = {sum_x}, sum_y = {sum_y}")
print(f"sum_x2 = {sum_x2}, sum_y2 = {sum_y2}, sum_xy = {sum_xy}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"Prediction at x = 4.5: y_hat = {y_hat_45:.4f}")
print(f"Trap check: Sxy/Syy = {b1_wrong_syy:.4f}, x_bar - b1*y_bar = {b0_wrong_swap:.4f}, sum_xy/sum_x2 = {b1_wrong_nocorr:.4f}")</code></pre>
<div class="out">Given sums (n = 8): sum_x = 42, sum_y = 556
sum_x2 = 260, sum_y2 = 39642, sum_xy = 2722
x_bar = 5.2500, y_bar = 69.5000
Sxx = 39.5000, Sxy = -197.0000, Syy = 1000.0000
b1 = -4.9873, b0 = 95.6835
Prediction at x = 4.5: y_hat = 73.2405
Trap check: Sxy/Syy = -0.1970, x_bar - b1*y_bar = 351.8703, sum_xy/sum_x2 = 10.4692</div>

<h4>Example 3 (FE-level — "slope first, intercept second" + residual + extrapolation trap)</h4>
<p><strong>Problem.</strong> A data-center study analyzes the linear relationship between daily cooling electricity usage y (kWh) and average ambient server-room temperature x (°C), measured over the range x ∈ [18, 32] °C. <em>Assume that the least-squares estimates of the <strong>slope</strong> and <strong>intercept</strong> are 14.8520 and −125.4300, respectively.</em> (a) Write the fitted regression equation carefully. (b) Estimate the expected cooling electricity usage when average temperature is x = 26 °C. (c) If the actual measured electricity on a 26 °C day is y = 252.00 kWh, compute the residual e and interpret its sign. (d) What happens if you extrapolate to a cold winter day at x = 5 °C?</p>
<ul>
<li><strong>Recognize the pattern:</strong> exact real FE trap wording ("slope and intercept are …" — slope FIRST, intercept SECOND!) + residual + extrapolation check.</li>
<li><strong>Step 1 — Match parameters in the RIGHT order (Part a):</strong><br>
Slope β̂₁ = <strong>14.8520</strong> kWh/°C; &nbsp; Intercept β̂₀ = <strong>−125.4300</strong> kWh.<br>
Fitted equation: <strong>ŷ = −125.4300 + 14.8520·x</strong>. (Notice β̂₀ = −125.4300 has NO physical meaning on its own because x = 0 °C is far outside [18, 32] °C!)</li>
<li><strong>Step 2 — Interpolation at x = 26 °C (Part b):</strong><br>
Since 26 ∈ [18, 32], interpolation is valid:<br>
ŷ = −125.4300 + 14.8520 · 26 = −125.4300 + 386.1520 = <strong>260.7220 kWh</strong>.<br>
<em>Watch the trap:</em> blindly plugging the first number as intercept gives 14.8520 + (−125.4300)(26) = −3246.3280 kWh — completely wrong!</li>
<li><strong>Step 3 — Residual at x = 26 °C (Part c):</strong><br>
e = y − ŷ = 252.00 − 260.7220 = <strong>−8.7220 kWh</strong>.<br>
<em>Interpretation:</em> The negative residual means actual cooling electricity was <strong>8.7220 kWh lower</strong> than the regression line predicted (the model over-predicted by 8.7220 kWh). Reversing the subtraction to ŷ − y flips the sign to +8.7220 — wrong!</li>
<li><strong>Step 4 — Extrapolation at x = 5 °C (Part d):</strong><br>
Plugging x = 5 (far below 18 °C) yields ŷ = −125.4300 + 14.8520 · 5 = <strong>−51.1700 kWh</strong>. A cooling unit cannot generate negative electricity — at low temperatures, the AC shuts off and usage flattens near 0, breaking the linear trend!</li>
</ul>
<pre><code class="language-python"># Example 3: FE-style "slope first, intercept second" + residual + extrapolation
# Cooling electricity usage y (kWh) vs. server-room temperature x (deg C), observed x in [18, 32]
b1 = 14.8520     # slope (given FIRST in the prompt!)
b0 = -125.4300   # intercept (given SECOND in the prompt!)

x_interp = 26.0
y_actual = 252.0
y_hat_interp = b0 + b1 * x_interp
residual = y_actual - y_hat_interp

# Trap: blindly plugging slope as intercept and intercept as slope
y_hat_swapped = b1 + b0 * x_interp
# Trap: reversing residual sign (predicted - actual)
residual_wrong = y_hat_interp - y_actual

# Dangerous extrapolation far below [18, 32]
x_extrap = 5.0
y_hat_extrap = b0 + b1 * x_extrap

print(f"Fitted line: y_hat = {b0:.4f} + {b1:.4f}*x")
print(f"At x = {x_interp:.0f} C (interpolation): y_hat = {y_hat_interp:.4f} kWh")
print(f"Trap (swapped slope &amp; intercept):    y_hat = {y_hat_swapped:.4f} kWh (WRONG!)")
print(f"Observed y = {y_actual:.2f} kWh -&gt; residual e = y - y_hat = {residual:+.4f} kWh")
print(f"Trap (reversed sign y_hat - y):      e_wrong = {residual_wrong:+.4f} kWh (WRONG!)")
print(f"At x = {x_extrap:.0f} C (extrapolation): y_hat = {y_hat_extrap:.4f} kWh (negative energy -&gt; nonsense!)")</code></pre>
<div class="out">Fitted line: y_hat = -125.4300 + 14.8520*x
At x = 26 C (interpolation): y_hat = 260.7220 kWh
Trap (swapped slope &amp; intercept):    y_hat = -3246.3280 kWh (WRONG!)
Observed y = 252.00 kWh -&gt; residual e = y - y_hat = -8.7220 kWh
Trap (reversed sign y_hat - y):      e_wrong = +8.7220 kWh (WRONG!)
At x = 5 C (extrapolation): y_hat = -51.1700 kWh (negative energy -&gt; nonsense!)</div>

<h3>🐍 Check it with Python</h3>
<p>To truly <strong>see</strong> why least squares works — not just trust calculus — save the program below as <code>ols_demo.py</code> and run it in your terminal: <code>python3 ols_demo.py</code> (Mac/Linux) or <code>py ols_demo.py</code> (Windows). It uses ONLY the Python 3 standard library and demonstrates four things at once: (1) sweeping candidate slopes around β̂₁ = 4.6 to reveal the symmetric U-shaped SS<sub>E</sub> bowl hitting its unique bottom at 3.60; (2) proving that a flat line and a tilted wrong line both have Σeᵢ = 0 yet terrible SS<sub>E</sub>; (3) drawing an ASCII scatter plot (*) with the OLS line (o); and (4) verifying our hand shortcuts against Python's built-in <code>statistics.linear_regression</code>.</p>
<pre><code class="language-python">import statistics

# Comprehensive OLS demo: why least squares is the unique minimum + ASCII plot + stdlib check
xs = [2, 4, 6, 8, 10]
ys = [52, 60, 71, 78, 89]
n = len(xs)
x_bar = sum(xs) / n
y_bar = sum(ys) / n
s_xx = sum((x - x_bar) ** 2 for x in xs)
s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
b1_ols = s_xy / s_xx
b0_ols = y_bar - b1_ols * x_bar

def sse_for(b0, b1):
    return sum((y - (b0 + b1 * x)) ** 2 for x, y in zip(xs, ys))

print("=== 1) Sweeping slope b1 around OLS (keeping line through (x_bar, y_bar)) ===")
for slope in [3.6, 4.1, 4.4, 4.6, 4.8, 5.1, 5.6]:
    intercept = y_bar - slope * x_bar
    val = sse_for(intercept, slope)
    bar = "#" * int(round(val / 2))
    tag = "  &lt;-- OLS MINIMUM!" if abs(slope - b1_ols) &lt; 1e-9 else ""
    print(f"b1 = {slope:4.1f}, b0 = {intercept:5.1f} | SSE = {val:6.2f} | {bar}{tag}")

print("=== 2) Why raw sum of residuals sum(e) = 0 fails as a criterion ===")
for name, b0, b1 in [
    ("Flat line (b1=0)", y_bar, 0.0),
    ("Wrong tilt (b1=2)", y_bar - 2 * x_bar, 2.0),
    ("OLS line (b1=4.6)", b0_ols, b1_ols),
]:
    sum_e = round(sum(y - (b0 + b1 * x) for x, y in zip(xs, ys)), 10) + 0.0
    sse = sse_for(b0, b1)
    print(f"{name:19s} -&gt; sum(e) = {sum_e:6.2f}, SSE = {sse:7.2f}")

print("=== 3) ASCII scatter (*) and OLS fitted line (o) ===")
data_grid = {(x, round(y / 4) * 4) for x, y in zip(xs, ys)}
line_grid = {(x_col, round((b0_ols + b1_ols * x_col) / 4) * 4) for x_col in range(1, 12)}
for row_y in range(92, 44, -4):
    chars = []
    for x_col in range(1, 12):
        if (x_col, row_y) in data_grid:
            chars.append("*")
        elif (x_col, row_y) in line_grid:
            chars.append("o")
        else:
            chars.append(" ")
    print(f"{row_y:3d} | " + " ".join(chars))
print("    +----------------------")
print("      1 2 3 4 5 6 7 8 9 10 11 (hours)")

print("=== 4) Verify shortcut formula equals definition formula &amp; Python stdlib ===")
s_xx_short = sum(x * x for x in xs) - (sum(xs) ** 2) / n
s_xy_short = sum(x * y for x, y in zip(xs, ys)) - (sum(xs) * sum(ys)) / n
lr = statistics.linear_regression(xs, ys)
print(f"Sxx: def={s_xx:.4f}, shortcut={s_xx_short:.4f}")
print(f"Sxy: def={s_xy:.4f}, shortcut={s_xy_short:.4f}")
print(f"OLS: b1={b1_ols:.4f} (stdlib={lr.slope:.4f}), b0={b0_ols:.4f} (stdlib={lr.intercept:.4f})")</code></pre>
<div class="out">=== 1) Sweeping slope b1 around OLS (keeping line through (x_bar, y_bar)) ===
b1 =  3.6, b0 =  48.4 | SSE =  43.60 | ######################
b1 =  4.1, b0 =  45.4 | SSE =  13.60 | #######
b1 =  4.4, b0 =  43.6 | SSE =   5.20 | ###
b1 =  4.6, b0 =  42.4 | SSE =   3.60 | ##  &lt;-- OLS MINIMUM!
b1 =  4.8, b0 =  41.2 | SSE =   5.20 | ###
b1 =  5.1, b0 =  39.4 | SSE =  13.60 | #######
b1 =  5.6, b0 =  36.4 | SSE =  43.60 | ######################
=== 2) Why raw sum of residuals sum(e) = 0 fails as a criterion ===
Flat line (b1=0)    -&gt; sum(e) =   0.00, SSE =  850.00
Wrong tilt (b1=2)   -&gt; sum(e) =   0.00, SSE =  274.00
OLS line (b1=4.6)   -&gt; sum(e) =   0.00, SSE =    3.60
=== 3) ASCII scatter (*) and OLS fitted line (o) ===
 92 |                     o
 88 |                   *  
 84 |                 o    
 80 |               *      
 76 |             o        
 72 |           *          
 68 |                      
 64 |         o            
 60 |       *              
 56 |     o                
 52 |   *                  
 48 | o                    
    +----------------------
      1 2 3 4 5 6 7 8 9 10 11 (hours)
=== 4) Verify shortcut formula equals definition formula &amp; Python stdlib ===
Sxx: def=40.0000, shortcut=40.0000
Sxy: def=184.0000, shortcut=184.0000
OLS: b1=4.6000 (stdlib=4.6000), b0=42.4000 (stdlib=42.4000)</div>

<h3>🎯 What the exam asks</h3>
<p>In real MAS291 Progress Test 3 and Final Exam papers (typically Questions 47–50 on FE), sections 11.1–11.2 show up consistently in five crisp patterns: (1) computing β̂₀ or β̂₁ from five pre-computed summary totals (Σx, Σy, Σx², Σy², Σxy); (2) computing S<sub>xx</sub> and β̂₁ from a small raw table of 5 pairs; (3) predicting expected Y given the least-squares estimates of <strong>slope and intercept</strong> (watch the order!); (4) conceptual definitions of <strong>residuals</strong> and what <strong>least squares minimizes</strong> (error sum of squares SS<sub>E</sub>); and (5) conceptual meaning of the <strong>slope</strong> and allowed <strong>units</strong> of X and Y.</p>
<p>Try these 5 exam-style questions (fresh numbers, real PT3/FE structure and decoy traps — every number verified by Python below):</p>
<ol>
<li><strong>Find the y-intercept β̂₀ from five summary sums:</strong> A regression study of n = 6 observations yields Σxᵢ = 36, Σyᵢ = 304, Σxᵢ² = 258, Σyᵢ² = 16454, and Σxᵢyᵢ = 2034. Find the y-intercept β̂₀ of the estimated regression line of y on x.<br>
A. 5.0000 &nbsp;|&nbsp; B. <strong>20.6667</strong> &nbsp;|&nbsp; C. 49.4682 &nbsp;|&nbsp; D. −247.3333<br>
<em>Solution:</em> <strong>B</strong>. x̄ = 36/6 = 6, ȳ = 304/6 ≈ 50.6667, S<sub>xx</sub> = 258 − 36²/6 = 42, S<sub>xy</sub> = 2034 − (36·304)/6 = 210 ⇒ β̂₁ = 210/42 = 5.0000 ⇒ β̂₀ = 50.6667 − 5.0000·6 = <strong>20.6667</strong>. <em>Why decoys tempt:</em> A stopped at the slope β̂₁; C used S<sub>xy</sub>/S<sub>yy</sub> instead of S<sub>xy</sub>/S<sub>xx</sub>; D swapped x̄ − β̂₁ȳ!</li>
<li><strong>Compute the slope β̂₁ from raw data:</strong> Five pairs (x, y) are (1, 4), (2, 7), (4, 11), (5, 13), (8, 20). Compute the least-squares slope estimate β̂₁.<br>
A. 0.4467 &nbsp;|&nbsp; B. 2.0667 &nbsp;|&nbsp; C. <strong>2.2333</strong> &nbsp;|&nbsp; D. 2.6091<br>
<em>Solution:</em> <strong>C</strong>. Σx = 20, Σy = 55, Σx² = 110, Σxy = 287 ⇒ S<sub>xx</sub> = 110 − 400/5 = 30, S<sub>xy</sub> = 287 − (20·55)/5 = 67 ⇒ β̂₁ = 67/30 ≈ <strong>2.2333</strong>. <em>Why decoys tempt:</em> A divided by S<sub>yy</sub> (67/150); B is the y-intercept β̂₀; D forgot the correction terms (Σxy/Σx² = 287/110).</li>
<li><strong>Slope-first prediction + residual sign:</strong> Assume that the least-squares estimates of the <em>slope and intercept</em> are 3.4250 and 12.8000, respectively. Predict ŷ when x = 20, and if the actual observation is y = 78.50, find the residual e.<br>
A. ŷ = 259.4250, e = −180.9250 &nbsp;|&nbsp; B. ŷ = 81.3000, e = +2.8000 &nbsp;|&nbsp; C. <strong>ŷ = 81.3000, e = −2.8000</strong> &nbsp;|&nbsp; D. ŷ = 68.5000, e = +10.0000<br>
<em>Solution:</em> <strong>C</strong>. β̂₁ = 3.4250, β̂₀ = 12.8000 ⇒ ŷ = 12.8000 + 3.4250·20 = <strong>81.3000</strong>; residual e = y − ŷ = 78.50 − 81.3000 = <strong>−2.8000</strong>. <em>Why decoys tempt:</em> A swapped slope and intercept; B flipped the residual to ŷ − y; D dropped the intercept β̂₀!</li>
<li><strong>Meaning of slope &amp; units:</strong> In a simple linear regression relating RAM x (measured in GB) to server throughput Y (measured in requests/second), what does the slope β₁ measure, and what units can Y have?<br>
A. Change in X per unit change in Y; Y must also be in GB.<br>
B. <strong>Predicted change in Y for a 1-unit (1 GB) increase in X; Y can be in any units.</strong><br>
C. The ratio Y / X; Y cannot be in GB.<br>
D. The value of Y when X = 0; Y must be dimensionless.<br>
<em>Solution:</em> <strong>B</strong>. <em>Why decoys tempt:</em> A reverses X and Y and imposes a fake unit-matching rule; C confuses slope with ratio through the origin; D describes the y-intercept β₀, not the slope!</li>
<li><strong>What least squares minimizes &amp; what residuals are:</strong> Which sum of squares is minimized by the method of least squares, and what does each residual eᵢ represent?<br>
A. Total sum of squares SS<sub>T</sub>; eᵢ = yᵢ − ȳ.<br>
B. Regression sum of squares SS<sub>R</sub>; eᵢ = ŷᵢ − ȳ.<br>
C. Plain sum of errors Σ(yᵢ − ŷᵢ); eᵢ = ŷᵢ − yᵢ.<br>
D. <strong>Error sum of squares SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)²; eᵢ = yᵢ − ŷᵢ (actual minus predicted Y).</strong><br>
<em>Solution:</em> <strong>D</strong>. <em>Why decoys tempt:</em> A and B name the other two sums of squares from ANOVA (lesson 10.4); C confuses the sum of raw residuals (which is always 0 for any line through (x̄, ȳ)!) with the sum of squared residuals.</li>
</ol>
<pre><code class="language-python"># Verification of all 5 exam-style questions and their decoys

# Q1: Given summary sums (n = 6), find y-intercept b0
q1_xs = [2, 4, 5, 7, 8, 10]
q1_ys = [30, 41, 46, 56, 61, 70]
q1_n = len(q1_xs)
q1_sx, q1_sy = sum(q1_xs), sum(q1_ys)
q1_sx2 = sum(x * x for x in q1_xs)
q1_sy2 = sum(y * y for y in q1_ys)
q1_sxy_raw = sum(x * y for x, y in zip(q1_xs, q1_ys))
q1_sxx = q1_sx2 - (q1_sx ** 2) / q1_n
q1_sxy = q1_sxy_raw - (q1_sx * q1_sy) / q1_n
q1_syy = q1_sy2 - (q1_sy ** 2) / q1_n
q1_xbar, q1_ybar = q1_sx / q1_n, q1_sy / q1_n
q1_b1 = q1_sxy / q1_sxx
q1_b0 = q1_ybar - q1_b1 * q1_xbar
q1_decoy_swap = q1_xbar - q1_b1 * q1_ybar
q1_decoy_syy_b0 = q1_ybar - (q1_sxy / q1_syy) * q1_xbar
print(f"Q1 sums: n={q1_n}, sx={q1_sx}, sy={q1_sy}, sx2={q1_sx2}, sy2={q1_sy2}, sxy={q1_sxy_raw}")
print(f"Q1: Sxx={q1_sxx:.4f}, Sxy={q1_sxy:.4f}, Syy={q1_syy:.4f}, b1={q1_b1:.4f}, b0={q1_b0:.4f}")
print(f"    Decoys: slope={q1_b1:.4f}, xbar-b1*ybar={q1_decoy_swap:.4f}, using Sxy/Syy -&gt; b0={q1_decoy_syy_b0:.4f}")

# Q2: Raw 5 data pairs -&gt; compute Sxx and slope b1
q2_xs = [1, 2, 4, 5, 8]
q2_ys = [4, 7, 11, 13, 20]
q2_n = len(q2_xs)
q2_sx, q2_sy = sum(q2_xs), sum(q2_ys)
q2_sx2 = sum(x * x for x in q2_xs)
q2_sy2 = sum(y * y for y in q2_ys)
q2_sxy_raw = sum(x * y for x, y in zip(q2_xs, q2_ys))
q2_sxx = q2_sx2 - (q2_sx ** 2) / q2_n
q2_sxy = q2_sxy_raw - (q2_sx * q2_sy) / q2_n
q2_syy = q2_sy2 - (q2_sy ** 2) / q2_n
q2_b1 = q2_sxy / q2_sxx
q2_b0 = (q2_sy / q2_n) - q2_b1 * (q2_sx / q2_n)
q2_decoy_syy = q2_sxy / q2_syy
q2_decoy_nocorr = q2_sxy_raw / q2_sx2
print(f"Q2: sx={q2_sx}, sy={q2_sy}, sx2={q2_sx2}, sy2={q2_sy2}, sxy={q2_sxy_raw}")
print(f"Q2: Sxx={q2_sxx:.4f}, Sxy={q2_sxy:.4f}, b1={q2_b1:.4f}, b0={q2_b0:.4f}")
print(f"    Decoys: Sxy/Syy={q2_decoy_syy:.4f}, sum_xy/sum_x2={q2_decoy_nocorr:.4f}, b0={q2_b0:.4f}")

# Q3: Slope first (3.4250), intercept second (12.8000); predict at x = 20, actual y = 78.50 -&gt; residual
q3_b1, q3_b0 = 3.4250, 12.8000
q3_x, q3_y = 20.0, 78.50
q3_yhat = q3_b0 + q3_b1 * q3_x
q3_e = q3_y - q3_yhat
q3_yhat_swap = q3_b1 + q3_b0 * q3_x
q3_e_wrong_sign = q3_yhat - q3_y
print(f"Q3: y_hat={q3_yhat:.4f}, e={q3_e:+.4f}")
print(f"    Decoys: swapped_yhat={q3_yhat_swap:.4f}, wrong_sign_e={q3_e_wrong_sign:+.4f}")</code></pre>
<div class="out">Q1 sums: n=6, sx=36, sy=304, sx2=258, sy2=16454, sxy=2034
Q1: Sxx=42.0000, Sxy=210.0000, Syy=1051.3333, b1=5.0000, b0=20.6667
    Decoys: slope=5.0000, xbar-b1*ybar=-247.3333, using Sxy/Syy -&gt; b0=49.4682
Q2: sx=20, sy=55, sx2=110, sy2=755, sxy=287
Q2: Sxx=30.0000, Sxy=67.0000, b1=2.2333, b0=2.0667
    Decoys: Sxy/Syy=0.4467, sum_xy/sum_x2=2.6091, b0=2.0667
Q3: y_hat=81.3000, e=-2.8000
    Decoys: swapped_yhat=259.4250, wrong_sign_e=+2.8000</div>
<p><strong>4 quick exam checks before clicking Next:</strong> (1) Are S<sub>xx</sub> &gt; 0 and S<sub>yy</sub> ≥ 0? (If either is negative, you dropped <code>/ n</code> in the shortcut!) (2) Does β̂₁ have the exact same sign as S<sub>xy</sub>? (3) Does your fitted line pass through (x̄, ȳ), i.e. does β̂₀ + β̂₁x̄ equal ȳ? (4) Did you check the order of "slope and intercept" in the prompt, and compute e = y − ŷ (actual minus predicted)?</p>

<h3>How it works at a company</h3>
<p>At backend and cloud teams (and when load-testing your own site like cuongthai.com), simple linear regression is the quickest tool for <strong>capacity planning</strong>, <strong>SLA latency modeling</strong>, and <strong>cloud cost estimation</strong>. Real teams rarely fit OLS blindly — they follow a strict 5-step workflow:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Plot the scatter FIRST</div><div class="lz-nsub">Never compute β̂₀ and β̂₁ before visually checking whether the relationship is roughly linear and free of obvious clusters or bends.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fit OLS in SQL, Excel, or Python</div><div class="lz-nsub">PostgreSQL has built-in <code>REGR_SLOPE(y, x)</code> and <code>REGR_INTERCEPT(y, x)</code>; Excel has <code>SLOPE()</code>, <code>INTERCEPT()</code>, and Data Analysis ToolPak; Python has <code>statistics.linear_regression()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Inspect residuals &amp; high-leverage points</div><div class="lz-nsub">Check whether one extreme x point (like a single garbage-collection pause during a load test) is pulling the slope wildly off track.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Enforce domain bounds [x<sub>min</sub>, x<sub>max</sub>]</div><div class="lz-nsub">Tag predictions outside the tested load window as extrapolations — never guarantee an SLA at 600 users from a 50–300 user benchmark!</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Quantify uncertainty (lessons 10.4–10.5)</div><div class="lz-nsub">Move from point estimates to standard errors, R², residual diagnostics, and hypothesis tests before making infrastructure decisions.</div></div></div>
</div>
<div class="note-ct"><strong>Real-world stack &amp; deeper tracks:</strong> After mastering simple linear regression here, go deeper into reading full regression tables and diagnosing residual plots in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">Statistics &amp; Data Science 6.2 (OLS in statsmodels)</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">6.3 (Assumptions &amp; residual diagnostics)</a>. For machine learning pipelines and multi-feature linear regression, see <a href="/courses/machine-learning/learn?lessonSlug=ml-6-1-linear-regression">Machine Learning 6.1 (Linear regression)</a> and <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-10-1-hoi-quy-tuyen-tinh">Math for ML 10.1 (Normal equations, gradient descent &amp; SVD)</a>.</div>
<p>The script below simulates a real capacity-planning load test on cuongthai.com (assumed numbers) measuring concurrent users x vs. API p95 latency y (ms), demonstrating BOTH the extrapolation cliff at 600 users AND how a single high-leverage garbage-collection pause at x = 300 hikes the OLS slope by +167.7%:</p>
<pre><code class="language-python"># Company capacity planning on cuongthai.com (assumed data):
# Concurrent users x vs. API p95 latency y (ms) in linear zone [50, 300]
xs = [50, 100, 150, 200, 250, 300]
ys = [62, 84, 109, 130, 154, 178]

def fit_ols(x_list, y_list):
    n = len(x_list)
    xb = sum(x_list) / n
    yb = sum(y_list) / n
    sxx = sum((x - xb) ** 2 for x in x_list)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(x_list, y_list))
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    sse = sum((y - (b0 + b1 * x)) ** 2 for x, y in zip(x_list, y_list))
    return b0, b1, sse

b0, b1, sse = fit_ols(xs, ys)
print("=== 1) Clean load test on cuongthai.com (x in [50, 300], assumed data) ===")
print(f"OLS line: latency_hat = {b0:.4f} + {b1:.4f} * users  (SSE = {sse:.4f})")
print(f"Interpolation at 220 users: {b0 + b1 * 220:.2f} ms (safe, inside tested range)")

# Extrapolation trap: real server latency explodes nonlinearly past ~400 users (queue saturation)
x_surge = 600
y_pred_linear = b0 + b1 * x_surge
y_true_saturated = 1480.0  # assumed real saturation latency under DB connection-pool exhaustion
print(f"Extrapolation at {x_surge} users: linear predicts {y_pred_linear:.2f} ms, true saturated = {y_true_saturated:.2f} ms!")
print(f"Under-estimation error = {y_true_saturated - y_pred_linear:+.2f} ms (causes SLA outage!)")

# Adversarial / data-poisoning trap: ONE high-leverage bad measurement at x = 300 (GC pause -&gt; 450 ms)
ys_poisoned = [62, 84, 109, 130, 154, 450]
b0_p, b1_p, sse_p = fit_ols(xs, ys_poisoned)
print("=== 2) High-leverage outlier trap (one GC pause at x = 300: 178 -&gt; 450 ms) ===")
print(f"Poisoned OLS: latency_hat = {b0_p:.4f} + {b1_p:.4f} * users  (SSE = {sse_p:.2f})")
print(f"Slope jumped from {b1:.4f} to {b1_p:.4f} ms/user (+{(b1_p - b1) / b1 * 100:.1f}%)!")</code></pre>
<div class="out">=== 1) Clean load test on cuongthai.com (x in [50, 300], assumed data) ===
OLS line: latency_hat = 38.4000 + 0.4634 * users  (SSE = 3.4857)
Interpolation at 220 users: 140.35 ms (safe, inside tested range)
Extrapolation at 600 users: linear predicts 316.46 ms, true saturated = 1480.00 ms!
Under-estimation error = +1163.54 ms (causes SLA outage!)
=== 2) High-leverage outlier trap (one GC pause at x = 300: 178 -&gt; 450 ms) ===
Poisoned OLS: latency_hat = -52.2667 + 1.2406 * users  (SSE = 35544.82)
Slope jumped from 0.4634 to 1.2406 ms/user (+167.7%)!</div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Why does linear regression minimize the sum of SQUARED residuals instead of the plain sum of residuals or the sum of absolute residuals?"</strong><br>
<em>Strong answer:</em> Minimizing the plain sum Σeᵢ fails because positive and negative errors cancel out — infinitely many terrible lines through (x̄, ȳ) give Σeᵢ = 0. Squaring makes every term non-negative, creates a smooth differentiable bowl with a unique closed-form solution (β̂₁ = S<sub>xy</sub>/S<sub>xx</sub>, β̂₀ = ȳ − β̂₁x̄), and under Gaussian noise ε ~ N(0, σ²) matches the maximum likelihood estimator. Absolute residuals (L1 / LAD regression) are more robust to outliers, but have a sharp corner at 0 and require iterative optimization rather than a closed-form formula.</li>
<li><strong>"We fit a linear regression to load-test data from 50 to 300 users with tiny residuals. Can we trust its latency prediction at 600 users?"</strong><br>
<em>Strong answer:</em> No — that is dangerous extrapolation outside [50, 300]. An empirical linear model only summarizes behavior inside the observed range. Real server systems exhibit nonlinear queueing saturation once CPU or database connection pools fill up, so linear extrapolation can drastically underestimate latency and trigger an SLA outage.</li>
<li><strong>"Our fitted regression gave a negative y-intercept β̂₀ = −125 kWh for cooling electricity vs. temperature. Does that mean our regression is broken?"</strong><br>
<em>Strong answer:</em> Not at all! If the observed data only cover 18–32 °C, then x = 0 °C is far outside the data range, so β̂₀ is simply the mathematical anchor that makes the line pass through (x̄, ȳ) inside [18, 32] °C. You should NOT interpret β̂₀ physically, and you should NOT force the line through (0, 0) unless domain physics genuinely requires E(Y | x = 0) = 0 across the entire range.</li>
</ol>

<h3>★ Advanced / beyond the syllabus</h3>
<p><em>Note: the items below are <strong>outside the MAS291 FLM exam syllabus</strong> — read them to see how section 11.2 scales into real-world statistics and machine learning!</em></p>
<ul>
<li><strong>Matrix normal equations for multiple predictors:</strong> When you have p predictors x₁, …, x<sub>p</sub> (e.g., users, payload size, and cache hit rate), the exact same least-squares principle writes the solution in one compact linear-algebra formula: <strong>β̂ = (X<sup>T</sup>X)<sup>−1</sup>X<sup>T</sup>y</strong> — explored in full with pure NumPy in <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-10-1-hoi-quy-tuyen-tinh">Math for ML 10.1</a>.</li>
<li><strong>Gauss–Markov theorem (BLUE):</strong> Under just the first three assumptions (zero mean, constant variance σ², and uncorrelated errors — <em>even without normality!</em>), the OLS estimators β̂₀ and β̂₁ are <strong>BLUE</strong>: the <em>Best Linear Unbiased Estimators</em> (smallest variance among all linear unbiased estimators).</li>
<li><strong>Outlier-resistant alternatives (L1 &amp; Huber regression):</strong> Because OLS squares residuals, a single outlier at extreme x exerts huge leverage (as we saw with the 450 ms GC pause!). In production analytics with noisy telemetry, teams often compare OLS against <strong>LAD (L1) regression</strong> (minimizing Σ|eᵢ|) or <strong>Huber regression</strong> (quadratic for small residuals, linear for huge outliers).</li>
<li><strong>Bridge to lesson 10.4:</strong> Right now we know how to compute β̂₀, β̂₁, and SS<sub>E</sub>. Next in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">lesson 10.4</a>, we use SS<sub>E</sub> / (n − 2) to estimate σ², derive standard errors se(β̂₁) and se(β̂₀), and compute R²!</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Solve by hand first (no Python yet!):</strong> A student coffee stand near FPTU records afternoon temperature x (°C) and iced-coffee cups sold y across n = 6 days (assumed data): (24, 42), (26, 48), (28, 53), (30, 61), (32, 66), (34, 72).</li>
<li><strong>Build the 6-row column table on paper:</strong> Compute Σx, Σy, Σx², Σy², Σxy, then x̄, ȳ, S<sub>xx</sub>, S<sub>xy</sub>, and S<sub>yy</sub> using the shortcut formulas.</li>
<li><strong>Fit and verify:</strong> Compute β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> and β̂₀ = ȳ − β̂₁x̄. Then compute all 6 fitted values ŷᵢ, residuals eᵢ = yᵢ − ŷᵢ, verify Σeᵢ = 0, and compute SS<sub>E</sub> = Σeᵢ².</li>
<li><strong>Interpolate, extrapolate, and verify with Python:</strong> Predict cups sold on a 31 °C afternoon (interpolation) and on a 10 °C cold front (extrapolation). Save and run the script below (<code>python3 practice_10_3.py</code>) to check every single digit!</li>
</ol>
<p><strong>Done when:</strong> Your paper calculations match Python: x̄ = 29.0000, ȳ = 57.0000, S<sub>xx</sub> = 70.0000, S<sub>xy</sub> = 212.0000, S<sub>yy</sub> = 644.0000, β̂₁ = 3.0286, β̂₀ = −30.8286, Σeᵢ = 0.000000, SS<sub>E</sub> = 1.9429, ŷ(31) = 63.0571 cups (realistic!), and ŷ(10) = −0.5429 cups (impossible negative cups — textbook extrapolation failure!).</p>
</div>
<pre><code class="language-python">import statistics

# Practice exercise (15-20 min): Afternoon temperature x (deg C) vs. iced-coffee cups sold y (assumed data)
xs = [24, 26, 28, 30, 32, 34]
ys = [42, 48, 53, 61, 66, 72]
n = len(xs)

sum_x = sum(xs)
sum_y = sum(ys)
sum_x2 = sum(x * x for x in xs)
sum_y2 = sum(y * y for y in ys)
sum_xy = sum(x * y for x, y in zip(xs, ys))

x_bar = sum_x / n
y_bar = sum_y / n
s_xx = sum_x2 - (sum_x ** 2) / n
s_xy = sum_xy - (sum_x * sum_y) / n
s_yy = sum_y2 - (sum_y ** 2) / n

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar

residuals = [y - (b0 + b1 * x) for x, y in zip(xs, ys)]
sum_e = round(sum(residuals), 10) + 0.0
sse = sum(e * e for e in residuals)
y_hat_31 = b0 + b1 * 31
y_hat_10 = b0 + b1 * 10  # extrapolation outside [24, 34]

print(f"n = {n}, sum_x = {sum_x}, sum_y = {sum_y}, sum_x2 = {sum_x2}, sum_y2 = {sum_y2}, sum_xy = {sum_xy}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"Fitted line: y_hat = {b0:.4f} + {b1:.4f}*x")
print(f"sum(e) = {sum_e:.6f}, SSE = {sse:.4f}")
print(f"Prediction at x = 31 C (interpolation): y_hat = {y_hat_31:.4f} cups")
print(f"Prediction at x = 10 C (extrapolation): y_hat = {y_hat_10:.4f} cups (negative cups!)")
lr = statistics.linear_regression(xs, ys)
print(f"stdlib check: slope = {lr.slope:.4f}, intercept = {lr.intercept:.4f}")</code></pre>
<div class="out">n = 6, sum_x = 174, sum_y = 342, sum_x2 = 5116, sum_y2 = 20138, sum_xy = 10130
x_bar = 29.0000, y_bar = 57.0000
Sxx = 70.0000, Sxy = 212.0000, Syy = 644.0000
b1 = 3.0286, b0 = -30.8286
Fitted line: y_hat = -30.8286 + 3.0286*x
sum(e) = 0.000000, SSE = 1.9429
Prediction at x = 31 C (interpolation): y_hat = 63.0571 cups
Prediction at x = 10 C (extrapolation): y_hat = -0.5429 cups (negative cups!)
stdlib check: slope = 3.0286, intercept = -30.8286</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Empirical model</span><span class="v">A mathematical relationship fitted from observed data (rather than exact physical laws), valid within the observed predictor range.</span></div>
<div class="kv"><span class="k">Simple linear regression</span><span class="v">Model Y = β₀ + β₁x + ε relating one response Y linearly to one predictor x plus zero-mean, constant-variance random error ε.</span></div>
<div class="kv"><span class="k">Method of least squares (OLS)</span><span class="v">Chooses β̂₀ and β̂₁ to minimize the error sum of squares SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)².</span></div>
<div class="kv"><span class="k">Corrected sums S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></span><span class="v">Shortcut building blocks: Σx² − (Σx)²/n, Σxy − (Σx)(Σy)/n, and Σy² − (Σy)²/n.</span></div>
<div class="kv"><span class="k">Slope (β̂₁) &amp; y-intercept (β̂₀)</span><span class="v">β̂₁ = S<sub>xy</sub>/S<sub>xx</sub> (predicted change in Y per +1 unit of x); β̂₀ = ȳ − β̂₁x̄ (line always passes through (x̄, ȳ)).</span></div>
<div class="kv"><span class="k">Fitted value (ŷᵢ)</span><span class="v">The model's predicted mean response at xᵢ: ŷᵢ = β̂₀ + β̂₁xᵢ.</span></div>
<div class="kv"><span class="k">Residual (eᵢ)</span><span class="v">Observed minus predicted value: eᵢ = yᵢ − ŷᵢ. Always satisfies Σeᵢ = 0 and Σxᵢeᵢ = 0 under OLS.</span></div>
<div class="kv"><span class="k">Interpolation vs. Extrapolation</span><span class="v">Predicting inside [x<sub>min</sub>, x<sub>max</sub>] (safe if linear) vs. outside [x<sub>min</sub>, x<sub>max</sub>] (dangerous — trends bend or saturate!).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Empirical model (Montgomery 11.1–11.2):</strong> Y = β₀ + β₁x + ε models a linear mean trend E(Y | x) = β₀ + β₁x plus random error ε (zero mean, constant variance σ², uncorrelated; normality added for inference); x and Y can have completely different units.</li>
<li><strong>Why least squares:</strong> plain errors Σeᵢ cancel to 0 for infinitely many bad lines; minimizing the <strong>error sum of squares</strong> SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² creates a smooth bowl with a unique closed-form solution from the two normal equations.</li>
<li><strong>Fast hand formulas:</strong> compute S<sub>xx</sub> = Σxᵢ² − (Σxᵢ)²/n (&gt; 0), S<sub>xy</sub> = Σxᵢyᵢ − (Σxᵢ)(Σyᵢ)/n (any sign), S<sub>yy</sub> = Σyᵢ² − (Σyᵢ)²/n (≥ 0) ⇒ <strong>β̂₁ = S<sub>xy</sub> / S<sub>xx</sub></strong> and <strong>β̂₀ = ȳ − β̂₁x̄</strong> (never divide by S<sub>yy</sub> or swap x̄ and ȳ!).</li>
<li><strong>Geometric &amp; residual self-checks:</strong> the OLS line ALWAYS passes through (x̄, ȳ), and its residuals eᵢ = yᵢ − ŷᵢ (actual minus predicted!) ALWAYS satisfy <strong>Σeᵢ = 0</strong> and <strong>Σxᵢeᵢ = 0</strong>.</li>
<li><strong>Slope &amp; intercept meaning:</strong> β̂₁ is the predicted change in Y for a 1-unit increase in x; β̂₀ is predicted Y at x = 0 (often physically meaningless when 0 is outside the data — still keep it in the equation!).</li>
<li><strong>Respect the data range:</strong> interpolate inside [x<sub>min</sub>, x<sub>max</sub>], never blindly extrapolate outside it, and always watch out for high-leverage outliers and the exam's "slope first, intercept second" wording!</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Official engineering statistics handbook covering empirical modeling, least-squares fitting, and residual checks.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Free open textbook — Chapter 12 walks through linear equations, scatter plots, least-squares lines, and extrapolation.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 standard library — statistics.linear_regression</span><span class="lc-sub">Official docs for Python's built-in ordinary least-squares slope and intercept calculator (Python 3.10+).</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Regression assumptions &amp; residual diagnostics (Statistics &amp; Data Science 6.3)</span><span class="lc-sub">Learn how data scientists diagnose nonlinearity, heteroscedasticity, and high-leverage outliers in real datasets.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice real MAS291 PT &amp; FE exams</span><span class="lc-sub">Timed mock tests covering Sxx/Sxy calculations, fitted lines, residuals, slope interpretation, and least-squares traps.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 10 · Bài 10.3 · Montgomery mục 11.1–11.2 — Mô hình thực nghiệm &amp; Hồi quy tuyến tính đơn · FLM buổi 51–52</span>
<h2>Khớp đường thẳng tốt nhất bằng tay: mô hình thực nghiệm, bình phương tối thiểu, S<sub>xx</sub>, S<sub>xy</sub>, phần dư và cái bẫy ngoại suy</h2>
<p class="lead">Suốt các Chương 7–9, ta chỉ ước lượng và kiểm định trung bình hay tỷ lệ của một hoặc hai nhóm riêng lẻ. Bây giờ ta bước sang bước nhảy vọt lớn tiếp theo của thống kê kỹ thuật: mô hình hoá cách một biến số <strong>Y</strong> thay đổi theo một biến số khác <strong>x</strong>. Học thêm mỗi giờ thì điểm thi tăng trung bình bao nhiêu? Mỗi người dùng truy cập đồng thời tăng thêm làm độ trễ (latency) API nhích thêm bao nhiêu mili-giây? Bài học này xây dựng <strong>hồi quy tuyến tính đơn (simple linear regression)</strong> từ con số 0 (Montgomery mục 11.1–11.2): vì sao mô hình thực nghiệm cần số hạng sai số ngẫu nhiên ε, vì sao <strong>bình phương tối thiểu (least squares)</strong> cực tiểu hoá tổng bình phương phần dư theo chiều dọc, cách tính tay gọn gàng <strong>S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></strong>, hệ số góc <strong>β̂₁</strong> và tung độ gốc <strong>β̂₀</strong>, cách tự kiểm đáp số nhờ các đẳng thức phần dư và Python, và vì sao dự báo ngoài miền dữ liệu đã đo (<strong>ngoại suy — extrapolation</strong>) có thể đánh sập hệ thống thật.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>11.1 Empirical Models (Mô hình thực nghiệm)</strong> và <strong>11.2 Simple Linear Regression (Hồi quy tuyến tính đơn)</strong> — FLM <strong>buổi 51–52</strong> (hai buổi đầu của cụm Chương 11 buổi 51–56, CLO9; trên web là Chương 10). Kiến thức nền đã học: mô hình cơ học vs thực nghiệm ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">bài 1.2</a>, trung bình mẫu và công thức tính nhanh tổng bình phương ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a>. Bạn có thể xem lướt video tóm tắt ngắn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hoi-quy">bài 10.1</a> — bài 10.3 này đi sâu hơn hẳn với trực giác hình học, chứng minh suy ra công thức, bảng tính tay từng cột, chương trình Python chạy thật và đầy đủ bẫy đề PT3/FE. Bài tiếp theo: ước lượng phương sai σ̂², sai số chuẩn và R² ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">bài 10.4</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá đề thi trước khi vào bài</h3>
<p>Chương hồi quy xuất hiện nhiều chữ cái có dấu mũ, gạch ngang và chỉ số dưới. Bạn hãy đọc thành lời từng ký hiệu một lần để lúc gặp trong đề thi tiếng Anh không hề bị rối mắt.</p>
<div class="kv-grid">
<div class="kv"><span class="k">x (independent / regressor variable — biến độc lập / biến dự báo)</span><span class="v">đầu vào ta chủ động chọn hoặc đo được (ví dụ: số giờ học, nhiệt độ phòng, số người dùng đồng thời). Giả sử đo gần như không có sai số.</span></div>
<div class="kv"><span class="k">Y (dependent / response variable — biến phụ thuộc / biến đáp ứng)</span><span class="v">đầu ra ngẫu nhiên ta muốn giải thích hoặc dự báo (ví dụ: điểm thi, điện năng kWh, độ trễ API). KHÔNG cần cùng đơn vị với x!</span></div>
<div class="kv"><span class="k">β₀, β₁ (đọc "bê-ta không, bê-ta một")</span><span class="v">hai <strong>tham số tổng thể thật (population parameters)</strong> chưa biết: β₀ là tung độ gốc thật (true y-intercept), β₁ là hệ số góc thật (true slope) của đường hồi quy.</span></div>
<div class="kv"><span class="k">ε (đọc "ép-xi-lon")</span><span class="v"><strong>sai số ngẫu nhiên (random error term)</strong> gom mọi yếu tố khác ngoài x làm giá trị Y thật rải lên trên hoặc xuống dưới đường thẳng chuẩn.</span></div>
<div class="kv"><span class="k">β̂₀, β̂₁ (đọc "bê-ta mũ không, bê-ta mũ một")</span><span class="v">hai <strong>ước lượng bình phương tối thiểu (least-squares estimates)</strong> của β₀ và β₁ tính ra từ n cặp dữ liệu mẫu (xᵢ, yᵢ). Dấu mũ luôn có nghĩa là "ước lượng từ mẫu".</span></div>
<div class="kv"><span class="k">ŷᵢ (đọc "y mũ i") và eᵢ = yᵢ − ŷᵢ</span><span class="v">ŷᵢ = β̂₀ + β̂₁xᵢ là <strong>giá trị dự báo / giá trị khớp (fitted value)</strong> nằm trên đường thẳng; eᵢ = yᵢ − ŷᵢ là <strong>phần dư (residual)</strong> (thực tế trừ dự báo!).</span></div>
<div class="kv"><span class="k">Σ (đọc "xích-ma") và x̄, ȳ (đọc "x gạch, y gạch")</span><span class="v">Σ nghĩa là "cộng hết lại" từ i = 1 tới n; x̄ = (Σxᵢ)/n và ȳ = (Σyᵢ)/n là hai giá trị trung bình mẫu của x và y.</span></div>
<div class="kv"><span class="k">S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> (đọc "ét ích-ích, ét ích-y, ét y-y")</span><span class="v">các tổng bình phương và tích chéo hiệu chỉnh (corrected sums): S<sub>xx</sub> = Σ(xᵢ − x̄)², S<sub>xy</sub> = Σ(xᵢ − x̄)(yᵢ − ȳ), S<sub>yy</sub> = Σ(yᵢ − ȳ)².</span></div>
</div>
<p>Những cụm từ khoá tiếng Anh trong đề PT3 và FE thật báo hiệu ngay lập tức phần Montgomery 11.1–11.2:</p>
<table>
<thead><tr><th>Từ khoá trong đề thi tiếng Anh</th><th>Nghĩa tiếng Việt</th><th>Công thức / hành động đúng</th></tr></thead>
<tbody>
<tr><td>"estimated regression line of y on x" / "fitted line"</td><td>đường hồi quy ước lượng của y theo x</td><td>Tính S<sub>xx</sub>, S<sub>xy</sub> ⇒ β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> ⇒ β̂₀ = ȳ − β̂₁x̄</td></tr>
<tr><td>"y-intercept of the estimated regression line"</td><td>hỏi riêng tung độ gốc β̂₀</td><td>KHÔNG dừng ở β̂₁! Phải tính tiếp β̂₀ = ȳ − β̂₁x̄</td></tr>
<tr><td>"slope coefficient measures …"</td><td>ý nghĩa khái niệm của hệ số góc β₁</td><td>Mức thay đổi dự báo của Y khi <strong>x tăng thêm 1 đơn vị</strong></td></tr>
<tr><td>"least squares estimates of slope and intercept are a, b"</td><td>bẫy thứ tự! Hệ số góc ghi TRƯỚC</td><td>Gán cẩn thận: β̂₁ = số đầu, β̂₀ = số sau ⇒ ŷ = β̂₀ + β̂₁x</td></tr>
<tr><td>"residuals represent …"</td><td>định nghĩa phần dư eᵢ</td><td>Y thực tế trừ Y dự báo: <strong>eᵢ = yᵢ − ŷᵢ</strong> (KHÔNG phải yᵢ − ȳ!)</td></tr>
<tr><td>"sum of squares minimized by least squares"</td><td>hàm mục tiêu L cần cực tiểu</td><td><strong>Tổng bình phương sai số (Error sum of squares)</strong> SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)²</td></tr>
</tbody>
</table>

<h3>1. Mô hình thực nghiệm và mô hình hồi quy tuyến tính đơn Y = β₀ + β₁x + ε</h3>
<p>Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d1-2-tu-duy-thong-ke">bài 1.2</a>, ta đã phân biệt hai cách người kỹ sư dựng phương trình mô tả thế giới:</p>
<ul>
<li><strong>Mô hình cơ học (mechanistic model):</strong> suy trực tiếp từ định luật vật lý chính xác — ví dụ định luật Ohm <strong>I = V / R</strong>. Biết bản chất vật lý là viết ra ngay công thức trước cả khi đo một con số nào.</li>
<li><strong>Mô hình thực nghiệm (empirical model — Montgomery 11.1):</strong> xây dựng trực tiếp từ <strong>dữ liệu quan sát</strong> khi hệ thống quá phức tạp để có một định luật vật lý thuần tuý — như điểm thi của sinh viên phụ thuộc số giờ tự học thế nào, tiền điện điều hoà phòng máy phụ thuộc nhiệt độ môi trường ra sao, hay độ trễ p95 của API Node.js tăng thế nào theo số người dùng đồng thời.</li>
</ul>
<p><strong>Một thoáng lịch sử (các mốc đã kiểm chứng).</strong> Phép tính cốt lõi bạn sắp học — <strong>phương pháp bình phương tối thiểu (method of least squares)</strong> — được nhà toán học Pháp <strong>Adrien-Marie Legendre công bố lần đầu năm 1805</strong>, và được <strong>Carl Friedrich Gauss phát triển độc lập rồi gắn chặt với phân phối chuẩn của sai số năm 1809</strong> khi tính quỹ đạo các hành tinh. Tám thập kỷ sau, <strong>Francis Galton (1886)</strong> nghiên cứu chiều cao cha mẹ và con cái trưởng thành, nhận thấy cha mẹ rất cao thường sinh con hơi thấp hơn một chút về phía mức trung bình — ông đặt tên hiện tượng đó là <em>"regression towards mediocrity"</em> (hồi quy về mức trung bình). Cái tên sinh học ấy dính chặt luôn từ đó, nên ngày nay việc khớp đường thẳng qua dữ liệu vẫn gọi là <strong>hồi quy (regression)</strong>!</p>
<p>Khi vẽ biểu đồ phân tán (scatter plot) của các cặp (xᵢ, yᵢ) và thấy đám mây điểm tụ dọc theo một đường thẳng, Montgomery mục 11.2 viết <strong>mô hình hồi quy tuyến tính đơn (simple linear regression model)</strong> ("đơn / simple" nghĩa là chỉ có MỘT biến đầu vào x; "tuyến tính / linear" nghĩa là bậc nhất theo các tham số β₀, β₁):</p>
<div class="formula"><span class="lbl">Mô hình hồi quy tuyến tính đơn (Montgomery, mục 11.2)</span>Y = β₀ + β₁·x + ε<br>Đường hồi quy thật (trung bình có điều kiện): E(Y | x) = μ<sub>Y|x</sub> = β₀ + β₁·x<br>Phương sai có điều kiện: V(Y | x) = V(ε) = σ²</div>
<p><strong>Trực giác — vì sao phải cộng thêm "+ ε" vào đường thẳng cấp 3 y = ax + b?</strong> Ở toán phổ thông, mọi điểm nằm khít 100% trên đường thẳng. Ngoài đời thì khác: hai sinh viên FPTU cùng ôn MAS291 đúng 6 tiếng KHÔNG bao giờ ra y hệt cùng một điểm số — một bạn ngủ đủ giấc, bạn kia cảm nhẹ, một bạn trúng tủ dạng bài. Phần dao động không tránh khỏi quanh xu hướng trung bình đó chính là số hạng sai số ngẫu nhiên <strong>ε</strong>. Với mỗi giá trị x cố định, trung bình của mọi giá trị Y có thể xảy ra nằm trên đường thẳng thật β₀ + β₁x, còn từng quan sát cụ thể sẽ nảy ngẫu nhiên lên trên hoặc xuống dưới đường đó.</p>
<p><strong>Bốn giả định cốt lõi về sai số ε (Montgomery 11.2):</strong></p>
<ul>
<li><strong>Kỳ vọng bằng 0 (zero mean):</strong> E(ε) = 0 tại mọi x — sai số không hệ thống đẩy Y lệch hẳn lên hay xuống (tức là xu hướng trung bình thật sự là đường thẳng β₀ + β₁x).</li>
<li><strong>Phương sai không đổi (constant variance / homoscedasticity):</strong> V(ε) = σ² giống nhau ở mọi mức x — độ rộng dải điểm quanh đường thẳng đều đặn, không loe to dần như cái loa.</li>
<li><strong>Không tương quan / độc lập (uncorrelated / independent errors):</strong> sai số εᵢ của quan sát thứ i không dính dáng gì tới sai số ε<sub>j</sub> của quan sát thứ j (cực quan trọng khi dữ liệu thu theo chuỗi thời gian!).</li>
<li><strong>Phân phối chuẩn (normality — cần cho suy luận ở bài 10.4–10.5):</strong> ε ~ N(0, σ²), kéo theo Y | x ~ N(β₀ + β₁x, σ²). Lưu ý: chỉ để <em>tính</em> đường bình phương tối thiểu β̂₀, β̂₁ ta <em>chưa</em> cần giả định chuẩn — ta cần nó khi làm kiểm định t và khoảng tin cậy ở hai bài kế tiếp!</li>
</ul>
<p><strong>Quy tắc đơn vị (câu khái niệm rất hay xuất hiện trong PT/FE!).</strong> Biến độc lập x và biến phụ thuộc Y có thể đo bằng <strong>bất kỳ đơn vị nào, hoàn toàn khác nhau</strong> — x đo bằng km thì Y đo bằng lít, phút, đồng hay kg đều được! Tung độ gốc β₀ tự mang đơn vị của Y, còn hệ số góc β₁ mang đơn vị ghép <strong>(đơn vị của Y) / (đơn vị của x)</strong> (ví dụ: điểm trên mỗi giờ học, hoặc ms trên mỗi người dùng).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đường thật</span><span class="lz-v"><strong>E(Y | x) = β₀ + β₁x</strong> — xu hướng tổng thể chưa biết mà ta muốn khám phá (β₀, β₁ là tham số cố định).</span></div>
<div class="lz-layer"><span class="lz-k">Sai số ε</span><span class="lz-v">Nhiễu ngẫu nhiên không quan sát trực tiếp được quanh đường thật, với E(ε) = 0 và phương sai đều V(ε) = σ².</span></div>
<div class="lz-layer"><span class="lz-k">Dữ liệu đo yᵢ</span><span class="lz-v">Con số bạn đo thật tại xᵢ: <strong>yᵢ = β₀ + β₁xᵢ + εᵢ</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Đường khớp ŷᵢ</span><span class="lz-v">Đường ước lượng từ mẫu bằng bình phương tối thiểu: <strong>ŷᵢ = β̂₀ + β̂₁xᵢ</strong> (luôn đi qua tâm (x̄, ȳ)).</span></div>
<div class="lz-layer"><span class="lz-k">Phần dư eᵢ</span><span class="lz-v">Khoảng chênh quan sát được <strong>eᵢ = yᵢ − ŷᵢ</strong> — bản đại diện thực nghiệm cho sai số ẩn εᵢ.</span></div>
</div>
<p><strong>Nếu… thì sao?</strong> (a) Nếu β₁ = 0? Khi đó E(Y | x) = β₀ là một đường nằm ngang — đổi x chẳng làm trung bình của Y nhúc nhích gì (không có quan hệ tuyến tính; ta sẽ kiểm định H₀: β₁ = 0 ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">bài 10.5</a>). (b) Nếu σ² rất lớn so với độ dốc? Đường thật vẫn tồn tại, nhưng đám mây điểm quá loãng nên dự báo từng điểm Y riêng lẻ rất kém chính xác. (c) Nếu quan hệ thật là đường cong (như Y = x²)? Ép đường thẳng vào sẽ đẩy độ cong vào ε, phá vỡ giả định E(ε) = 0 và làm phần dư tạo thành hình chữ U rõ mồn một!</p>

<h3>2. Vì sao gọi là "bình phương tối thiểu"? S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> và cách suy ra β̂₁, β̂₀</h3>
<p>Giả sử bạn chấm n cặp điểm (x₁, y₁), …, (x<sub>n</sub>, y<sub>n</sub>) lên giấy rồi đặt cây thước kẻ qua đám điểm đó. Có vô số đường thẳng khác nhau đi qua đám mây điểm — đường NÀO mới là đường "tốt nhất" một cách khách quan?</p>
<p>Trước hết, vì sao ta đo sai lệch theo <strong>chiều dọc</strong> (yᵢ − ŷᵢ) chứ không đo theo chiều ngang? Vì mục tiêu của ta là <strong>dự báo Y từ một giá trị x cho trước</strong> — khoảng cách dọc chính là sai số dự báo Y! Thứ hai, vì sao không chọn đường làm nhỏ nhất tổng sai lệch thô Σ(yᵢ − ŷᵢ)? Bởi vì điểm nằm trên đường mang dấu dương (+), điểm nằm dưới đường mang dấu âm (−) — chúng <strong>triệt tiêu nhau về 0</strong>! Thực tế, như Python sẽ chứng minh tận mắt ở mục 🐍, <em>MỌI</em> đường thẳng đi qua tâm (x̄, ȳ) — kể cả một đường nằm ngang vô dụng! — đều có Σ(yᵢ − ŷᵢ) = 0.</p>
<p>Để chặn dấu cộng trừ triệt tiêu nhau, Legendre và Gauss đề xuất bình phương mọi sai lệch dọc rồi tìm đường làm nhỏ nhất <strong>tổng bình phương phần dư</strong> — gọi là <strong>tổng bình phương sai số (error sum of squares, SS<sub>E</sub>)</strong>:</p>
<div class="formula"><span class="lbl">Hàm mục tiêu bình phương tối thiểu (Montgomery, mục 11.2)</span>L(β₀, β₁) = SS<sub>E</sub> = Σ<sub>i=1..n</sub> (yᵢ − β₀ − β₁·xᵢ)²</div>
<p><strong>Vì sao lại bình phương thay vì lấy trị tuyệt đối |yᵢ − ŷᵢ|?</strong> Hai lý do then chốt: (1) bình phương biến L(β₀, β₁) thành một cái bát parabol trơn láng không có góc nhọn, nên chỉ cần cho hai đạo hàm riêng bằng 0 (∂L/∂β₀ = 0 và ∂L/∂β₁ = 0) là ra ngay <strong>một công thức đóng duy nhất, chính xác tuyệt đối</strong>; (2) bình phương phạt các cú đoán hụt lớn nặng tay hơn hẳn các sai lệch nhỏ (sai lệch 4 bị phạt gấp 16 lần sai lệch 1).</p>
<p>Lấy đạo hàm riêng của L theo β₀ và β₁ rồi cho cả hai bằng 0, ta thu được hai <strong>phương trình chuẩn (least-squares normal equations)</strong> của Montgomery:</p>
<div class="formula"><span class="lbl">Hệ phương trình chuẩn bình phương tối thiểu (Montgomery, mục 11.2)</span>n·β̂₀ + β̂₁·Σxᵢ = Σyᵢ<br>β̂₀·Σxᵢ + β̂₁·Σxᵢ² = Σxᵢyᵢ</div>
<p>Nhìn phương trình thứ nhất: chia cả hai vế cho n là thấy ngay <strong>β̂₀ + β̂₁x̄ = ȳ</strong>, chuyển vế được <strong>β̂₀ = ȳ − β̂₁x̄</strong>! Chỉ một dòng đại số đã chứng minh tính chất hình học kinh điển: <strong>đường hồi quy bình phương tối thiểu LUÔN đi qua điểm trọng tâm (x̄, ȳ)</strong>. Thế β̂₀ = ȳ − β̂₁x̄ vào phương trình thứ hai rồi rút gọn, ta nhận được bộ công thức gọn đẹp nhất chương — viết qua ba tổng hiệu chỉnh <strong>S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></strong>:</p>
<div class="formula"><span class="lbl">Các tổng hiệu chỉnh — dạng định nghĩa và công thức tính nhanh (Montgomery 11.2)</span>S<sub>xx</sub> = Σ(xᵢ − x̄)² = Σxᵢ² − (Σxᵢ)² / n<br>S<sub>xy</sub> = Σ(xᵢ − x̄)(yᵢ − ȳ) = Σxᵢyᵢ − (Σxᵢ)(Σyᵢ) / n<br>S<sub>yy</sub> = Σ(yᵢ − ȳ)² = Σyᵢ² − (Σyᵢ)² / n</div>
<div class="formula"><span class="lbl">Ước lượng bình phương tối thiểu cho hệ số góc và tung độ gốc (Montgomery, mục 11.2)</span>β̂₁ = S<sub>xy</sub> / S<sub>xx</sub><br>β̂₀ = ȳ − β̂₁·x̄<br>Đường hồi quy khớp (ước lượng): ŷ = β̂₀ + β̂₁·x</div>
<p><strong>Vì sao công thức tính nhanh đáng giá ngàn vàng trong phòng thi?</strong></p>
<ul>
<li><strong>Khi x̄ hoặc ȳ là số thập phân lẻ</strong> (như x̄ = 61.5, ȳ = 47.375 trong đề FE thật!), tính tay từng hiệu (xᵢ − x̄)² rất dễ cộng dồn sai số làm tròn ở mỗi dòng. Công thức tính nhanh chỉ cần đúng 5 tổng số nguyên — <strong>Σxᵢ, Σyᵢ, Σxᵢ², Σyᵢ², Σxᵢyᵢ</strong> — và chỉ chia cho n đúng MỘT lần ở cuối!</li>
<li><strong>Càng sướng hơn:</strong> rất nhiều câu FE thật cho sẵn luôn 5 cái tổng đó mà không thèm đưa bảng dữ liệu gốc! Thuộc công thức tính nhanh là bạn xử gọn trong 30 giây.</li>
<li><strong>Vai trò của S<sub>yy</sub>:</strong> riêng để tìm β̂₁ và β̂₀ thì chưa cần S<sub>yy</sub>, vậy vì sao vẫn học ngay ở đây? Vì S<sub>yy</sub> = SS<sub>T</sub> (tổng bình phương toàn phần) là cầu nối trực tiếp sang <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">bài 10.4</a> (SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub>, σ̂², R²) và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">bài 10.6</a> (r = S<sub>xy</sub> / √(S<sub>xx</sub>S<sub>yy</sub>)).</li>
<li><strong>Quy tắc tự kiểm dấu trong 2 giây:</strong>
  <ul>
    <li><strong>S<sub>xx</sub> &gt; 0</strong> luôn luôn (với điều kiện x không cố định một giá trị — nếu mọi xᵢ bằng nhau thì S<sub>xx</sub> = 0, chia 0 vô nghĩa nên không khớp được đường thẳng!).</li>
    <li><strong>S<sub>yy</sub> ≥ 0</strong> luôn luôn (tổng các bình phương không bao giờ âm!).</li>
    <li><strong>S<sub>xy</sub> có thể dương, âm hoặc bằng 0</strong> — và <strong>β̂₁ LUÔN cùng dấu với S<sub>xy</sub></strong>! S<sub>xy</sub> &gt; 0 nghĩa là x tăng thì y có xu hướng tăng (đường dốc lên); S<sub>xy</sub> &lt; 0 nghĩa là x tăng thì y có xu hướng giảm (đường dốc xuống).</li>
  </ul>
</li>
</ul>
<p><strong>Diễn giải β̂₁ và β̂₀ bằng lời đời thường (đề thi hỏi cực đều!):</strong></p>
<ul>
<li><strong>Hệ số góc β̂₁ (slope):</strong> mức thay đổi trung bình dự báo của Y khi x tăng thêm <strong>1 đơn vị</strong>. (Nếu β̂₁ = −4.9873 trong bài thời gian dùng điện thoại vs điểm quiz, mỗi giờ lướt điện thoại thêm mỗi ngày gắn với mức giảm dự báo 4.9873 điểm quiz.)</li>
<li><strong>Tung độ gốc β̂₀ (y-intercept):</strong> giá trị dự báo của Y khi <strong>x = 0</strong>. Cẩn thận: nếu x = 0 nằm tít ngoài khoảng dữ liệu đo (ví dụ x = nhiệt độ phòng máy 18–32 °C, hay chiều cao sinh viên 150–190 cm), thì β̂₀ <strong>không có ý nghĩa thực tế</strong> — nó chỉ là cái neo toán học giữ đường thẳng nằm đúng vị trí trong miền dữ liệu!</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lấy 5 tổng cơ bản</span><span class="lz-d">Từ bảng dữ liệu (lập cột x, y, x², y², xy) HOẶC đọc thẳng từ đề: n, Σx, Σy, Σx², Σy², Σxy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính x̄ và ȳ</span><span class="lz-d">x̄ = Σx / n và ȳ = Σy / n. Tự kiểm nhanh: cả hai phải nằm giữa min và max!</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tính S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></span><span class="lz-d">Dùng công thức nhanh: trừ đi (Σx)²/n, (Σx)(Σy)/n, (Σy)²/n. Kiểm ngay S<sub>xx</sub> &gt; 0 và S<sub>yy</sub> ≥ 0!</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tính β̂₁ rồi β̂₀</span><span class="lz-d">β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> (giữ đủ chữ số trong máy tính!), rồi β̂₀ = ȳ − β̂₁·x̄.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Dự báo ŷ &amp; phần dư eᵢ</span><span class="lz-d">Thay x vào ŷ = β̂₀ + β̂₁x (nhớ kiểm nội suy!), tính eᵢ = yᵢ − ŷᵢ và kiểm Σeᵢ = 0.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bốn lỗi đại số kinh điển chuyên tạo ra phương án nhiễu trong đề thi.</strong> (1) Viết nhầm β̂₁ = S<sub>xy</sub> / S<sub>yy</sub> thay vì <strong>S<sub>xy</sub> / S<sub>xx</sub></strong> — nhớ "hồi quy Y theo x" LUÔN chia cho độ trải của biến đầu vào <strong>S<sub>xx</sub></strong>! (2) Quên chia cho n trong công thức nhanh: bấm Σx² − (Σx)² thay vì Σx² − (Σx)² / n (làm S<sub>xx</sub> âm to đùng — thấy âm là biết sai ngay!). (3) Đảo công thức tung độ gốc thành β̂₀ = x̄ − β̂₁ȳ thay vì <strong>ȳ − β̂₁x̄</strong>! (4) Bỏ luôn số hạng hiệu chỉnh rồi lấy Σ(xᵢyᵢ) / Σ(xᵢ²), vô tình ép đường thẳng phải đi qua gốc toạ độ (0, 0) thay vì để β₀ tự do!</p></div>

<h3>3. Dự báo ŷ, phần dư e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub> và cái bẫy ngoại suy</h3>
<p>Khi đã có đường hồi quy ŷ = β̂₀ + β̂₁x, thay bất kỳ đầu vào x<sub>i</sub> nào vào ta nhận được <strong>giá trị khớp / dự báo (fitted value) ŷ<sub>i</sub></strong>, rồi lấy số đo thật trừ đi số dự báo là ra <strong>phần dư (residual)</strong>:</p>
<div class="formula"><span class="lbl">Giá trị dự báo, phần dư và hai phép tự kiểm của bình phương tối thiểu (Montgomery, mục 11.2)</span>ŷᵢ = β̂₀ + β̂₁·xᵢ<br>eᵢ = yᵢ − ŷᵢ &nbsp;&nbsp;(THỰC TẾ trừ DỰ BÁO!)<br>Hai đẳng thức tự kiểm luôn đúng: Σ<sub>i=1..n</sub> eᵢ = 0 &nbsp;&nbsp;và&nbsp;&nbsp; Σ<sub>i=1..n</sub> xᵢ·eᵢ = 0</div>
<p><strong>Đọc dấu của phần dư như một thám tử:</strong></p>
<ul>
<li><strong>eᵢ &gt; 0 (phần dư dương):</strong> giá trị thực tế yᵢ <em>cao hơn</em> đường dự báo (điểm nằm TRÊN đường — mô hình đoán thấp hơn thực tế).</li>
<li><strong>eᵢ &lt; 0 (phần dư âm):</strong> giá trị thực tế yᵢ <em>thấp hơn</em> đường dự báo (điểm nằm DƯỚI đường — mô hình đoán cao hơn thực tế).</li>
<li><strong>Vì sao Σeᵢ = 0 và Σxᵢeᵢ = 0 LUÔN đúng?</strong> Quay lại nhìn hệ phương trình chuẩn ở mục 2! Chuyển vế nβ̂₀ + β̂₁Σxᵢ = Σyᵢ chính là Σ(yᵢ − β̂₀ − β̂₁xᵢ) = Σeᵢ = 0. Chuyển vế phương trình thứ hai chính là Σxᵢ(yᵢ − β̂₀ − β̂₁xᵢ) = Σxᵢeᵢ = 0! Mỗi lần tính bảng tay, cộng cột eᵢ ra khác 0 là bạn bắt ngay lỗi cộng trừ.</li>
</ul>
<p><strong>Nội suy (interpolation) vs Ngoại suy (extrapolation) — vì sao đường thẳng có "biên giới hết hạn"!</strong></p>
<p>Một mô hình tuyến tính thực nghiệm chỉ là phép xấp xỉ đáng tin <strong>bên trong khoảng [x<sub>min</sub>, x<sub>max</sub>] đã quan sát</strong>. Dự báo tại một x mới nằm TRONG [x<sub>min</sub>, x<sub>max</sub>] gọi là <strong>nội suy (interpolation)</strong> — tương đối an toàn nếu đám điểm có dạng thẳng. Dự báo tại x nằm NGOÀI [x<sub>min</sub>, x<sub>max</sub>] gọi là <strong>ngoại suy (extrapolation)</strong> — cực kỳ nguy hiểm vì quan hệ ngoài đời gần như luôn bị uốn cong, bão hoà hoặc đụng trần vật lý ở ngoài khoảng đo:</p>
<ul>
<li><strong>Liên tưởng đời thường (điểm thi FPTU):</strong> Đường hồi quy giờ học ở Ví dụ 1 khớp cực đẹp trên đoạn x ∈ [2, 10] giờ: ŷ = 42.4 + 4.6x. Thay x = 7 giờ (nội suy) ⇒ 74.6 điểm (rất hợp lý). Thay x = 20 giờ (ngoại suy) ⇒ <strong>134.4 điểm</strong> trên thang 100 — vô lý hoàn toàn!</li>
<li><strong>Liên tưởng đời thường (quán cà phê gần ký túc xá):</strong> Số ly cà phê đá bán ra tăng khá thẳng theo nhiệt độ từ 24 °C tới 34 °C. Ngoại suy xuống ngày lạnh 10 °C thì công thức đoán ra <em>số ly âm</em>!</li>
<li><strong>Thực tế kỹ thuật phần mềm:</strong> Độ trễ p95 của API web tăng gần tuyến tính từ 50 tới 300 người dùng đồng thời. Ngoại suy đường thẳng đó lên 600 người dùng sẽ đoán ra con số rất êm là 316 ms — trong khi chạy thật thì connection pool của PostgreSQL nghẽn cứng từ mốc ~400 người dùng làm độ trễ dựng đứng vọt qua 1,400 ms (đường cong hình gậy khúc côn cầu), gây sập SLA!</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — câu chữ "hệ số góc trước, tung độ gốc sau" trong đề FE VÀ trò thao túng bằng ngoại suy / ngoại lai.</strong> (1) <strong>Trong đề thi FE thật:</strong> cực kỳ cẩn thận với kiểu câu <em>"Assume that the least-squares estimates of the slope and intercept are 14.8520 and −125.4300"</em> — đề ghi <strong>slope (β̂₁) TRƯỚC, intercept (β̂₀) SAU</strong>! Quen tay viết 14.8520 + (−125.4300)·x là đảo ngược β̂₀ với β̂₁ và rơi trúng phương án nhiễu. Tương tự, đừng bao giờ đảo phần dư thành ŷ − y! (2) <strong>Góc kẻ xấu / lạm dụng:</strong> các báo cáo "thổi phồng" rất hay lợi dụng OLS theo hai kiểu: <em>ngoại suy</em> 3 tháng tăng trưởng người dùng ban đầu thành đường thẳng 5 năm để vẽ doanh thu ảo, hoặc cố tình để lọt một <strong>điểm ngoại lai có đòn bẩy cao (high-leverage outlier)</strong> ở rìa xa của trục x (vì OLS bình phương phần dư, một điểm lệch ở x lớn như cái cờ-lê cán dài kéo nghiêng cả đường thẳng — ở mục "Ở công ty" bạn sẽ thấy chỉ 1 lần GC pause đẩy hệ số góc tăng vọt +167.7%!). Luôn xem đồ thị phân tán và giữ dự báo trong [x<sub>min</sub>, x<sub>max</sub>].</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Hãy tự tính tay ra nháp cả 3 ví dụ tăng dần độ khó trước khi đọc khối Python kiểm lại ngay bên dưới: từ bảng tính tay đầy đủ từng cột (Ví dụ 1), sang dạng đề FE cho sẵn 5 tổng với hệ số góc âm (Ví dụ 2), tới dạng đề FE ghi hệ số góc trước + tính phần dư + bẫy ngoại suy (Ví dụ 3).</p>

<h4>Ví dụ 1 (Bảng tính tay đầy đủ từng cột — số giờ học vs điểm quiz, n = 5)</h4>
<p><strong>Đề bài.</strong> Năm sinh viên FPTU ôn MAS291 ghi lại số giờ học x và điểm quiz y (thang 100, ví dụ giả định): (2, 52), (4, 60), (6, 71), (8, 78), (10, 89). (a) Lập bảng tính tay đầy đủ từng cột và tính S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>. (b) Tìm phương trình đường hồi quy bình phương tối thiểu ŷ = β̂₀ + β̂₁x. (c) Tính mọi giá trị khớp ŷᵢ, phần dư eᵢ và SS<sub>E</sub>, kiểm chứng Σeᵢ = 0 và Σxᵢeᵢ = 0. (d) Dự báo điểm khi học x = 7 giờ (nội suy) và x = 20 giờ (ngoại suy).</p>
<ul>
<li><strong>Nhận diện dạng bài:</strong> cho bảng dữ liệu thô (xᵢ, yᵢ), hỏi S<sub>xx</sub>, S<sub>xy</sub>, đường hồi quy, phần dư và dự báo ⇒ áp trọn quy trình 5 bước của Montgomery 11.2.</li>
<li><strong>Bước 1 — Bảng tính tay từng cột cho 5 tổng (kèm cột ŷᵢ, eᵢ, eᵢ² sau khi có đường khớp):</strong></li>
</ul>
<table>
<thead><tr><th>i</th><th>xᵢ</th><th>yᵢ</th><th>xᵢ²</th><th>yᵢ²</th><th>xᵢyᵢ</th><th>ŷᵢ = 42.4 + 4.6xᵢ</th><th>eᵢ = yᵢ − ŷᵢ</th><th>eᵢ²</th></tr></thead>
<tbody>
<tr><td>1</td><td>2</td><td>52</td><td>4</td><td>2,704</td><td>104</td><td>51.60</td><td>+0.40</td><td>0.16</td></tr>
<tr><td>2</td><td>4</td><td>60</td><td>16</td><td>3,600</td><td>240</td><td>60.80</td><td>−0.80</td><td>0.64</td></tr>
<tr><td>3</td><td>6</td><td>71</td><td>36</td><td>5,041</td><td>426</td><td>70.00</td><td>+1.00</td><td>1.00</td></tr>
<tr><td>4</td><td>8</td><td>78</td><td>64</td><td>6,084</td><td>624</td><td>79.20</td><td>−1.20</td><td>1.44</td></tr>
<tr><td>5</td><td>10</td><td>89</td><td>100</td><td>7,921</td><td>890</td><td>88.40</td><td>+0.60</td><td>0.36</td></tr>
<tr><td><strong>Tổng (Σ)</strong></td><td><strong>30</strong></td><td><strong>350</strong></td><td><strong>220</strong></td><td><strong>25,350</strong></td><td><strong>2,284</strong></td><td><strong>350.00</strong></td><td><strong>0.00</strong></td><td><strong>3.60</strong></td></tr>
</tbody>
</table>
<ul>
<li><strong>Bước 2 — Trung bình mẫu:</strong><br>
x̄ = 30 / 5 = <strong>6.0000</strong>; &nbsp; ȳ = 350 / 5 = <strong>70.0000</strong>.</li>
<li><strong>Bước 3 — Các tổng hiệu chỉnh S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> (Câu a):</strong><br>
S<sub>xx</sub> = Σxᵢ² − (Σxᵢ)² / n = 220 − 30² / 5 = 220 − 180 = <strong>40.0000</strong> (&gt; 0 ✓).<br>
S<sub>xy</sub> = Σxᵢyᵢ − (Σxᵢ)(Σyᵢ) / n = 2284 − (30 · 350) / 5 = 2284 − 2100 = <strong>184.0000</strong>.<br>
S<sub>yy</sub> = Σyᵢ² − (Σyᵢ)² / n = 25350 − 350² / 5 = 25350 − 24500 = <strong>850.0000</strong> (≥ 0 ✓).</li>
<li><strong>Bước 4 — Hệ số góc β̂₁ và tung độ gốc β̂₀ (Câu b):</strong><br>
β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = 184 / 40 = <strong>4.6000</strong> điểm / giờ.<br>
β̂₀ = ȳ − β̂₁·x̄ = 70.0 − 4.6 · 6.0 = 70.0 − 27.6 = <strong>42.4000</strong> điểm.<br>
Đường hồi quy: <strong>ŷ = 42.4000 + 4.6000·x</strong>. (Tự kiểm trọng tâm: tại x = 6, ŷ = 42.4 + 4.6(6) = 70.0 = ȳ ✓!)</li>
<li><strong>Bước 5 — Phần dư &amp; tự kiểm (Câu c):</strong><br>
Từ ba cột bên phải: Σeᵢ = (+0.40) + (−0.80) + (+1.00) + (−1.20) + (+0.60) = <strong>0.0000</strong> ✓.<br>
Kiểm Σxᵢeᵢ = 2(0.4) + 4(−0.8) + 6(1.0) + 8(−1.2) + 10(0.6) = 0.8 − 3.2 + 6.0 − 9.6 + 6.0 = <strong>0.0000</strong> ✓.<br>
Tổng bình phương sai số: SS<sub>E</sub> = Σeᵢ² = 0.16 + 0.64 + 1.00 + 1.44 + 0.36 = <strong>3.6000</strong>.</li>
<li><strong>Bước 6 — Nội suy vs Ngoại suy (Câu d):</strong><br>
Tại x = 7 giờ (nằm trong [2, 10] — nội suy): ŷ = 42.4 + 4.6(7) = <strong>74.6000</strong> điểm.<br>
Tại x = 20 giờ (ngoài [2, 10] — ngoại suy): ŷ = 42.4 + 4.6(20) = <strong>134.4000</strong> điểm — không thể xảy ra trên thang 100!</li>
</ul>
<pre><code class="language-python">import statistics

# Ví dụ 1: Số giờ học (x) vs điểm quiz (y) của n = 5 sinh viên (dữ liệu giả định)
xs = [2, 4, 6, 8, 10]
ys = [52, 60, 71, 78, 89]
n = len(xs)

sum_x = sum(xs)
sum_y = sum(ys)
sum_x2 = sum(x * x for x in xs)
sum_y2 = sum(y * y for y in ys)
sum_xy = sum(x * y for x, y in zip(xs, ys))

x_bar = sum_x / n
y_bar = sum_y / n

# Công thức tính nhanh Sxx, Sxy, Syy
s_xx = sum_x2 - (sum_x ** 2) / n
s_xy = sum_xy - (sum_x * sum_y) / n
s_yy = sum_y2 - (sum_y ** 2) / n

# Ước lượng bình phương tối thiểu
b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar

print(f"n = {n}, sum_x = {sum_x}, sum_y = {sum_y}")
print(f"sum_x2 = {sum_x2}, sum_y2 = {sum_y2}, sum_xy = {sum_xy}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 (slope) = {b1:.4f}, b0 (intercept) = {b0:.4f}")
print(f"Fitted line: y_hat = {b0:.4f} + {b1:.4f}*x")

# Phần dư và hai đẳng thức tự kiểm
print("i |  x |  y |  y_hat  |    e    |  e**2")
sum_e = 0.0
sum_xe = 0.0
sse = 0.0
for i, (x, y) in enumerate(zip(xs, ys), start=1):
    y_hat = b0 + b1 * x
    e = y - y_hat
    sum_e += e
    sum_xe += x * e
    sse += e * e
    print(f"{i} | {x:2d} | {y:2d} | {y_hat:7.2f} | {e:+7.2f} | {e*e:6.2f}")

sum_e = round(sum_e, 10) + 0.0
sum_xe = round(sum_xe, 10) + 0.0
print(f"Check sum(e) = {sum_e:.6f}, sum(x*e) = {sum_xe:.6f}, SSE = {sse:.4f}")
print(f"Interpolation at x = 7:  y_hat = {b0 + b1 * 7:.4f}")
print(f"Extrapolation at x = 20: y_hat = {b0 + b1 * 20:.4f} (impossible &gt; 100!)")

# Đối chiếu thư viện chuẩn Python (Python 3.10+)
res = statistics.linear_regression(xs, ys)
print(f"statistics.linear_regression: slope = {res.slope:.4f}, intercept = {res.intercept:.4f}")</code></pre>
<div class="out">n = 5, sum_x = 30, sum_y = 350
sum_x2 = 220, sum_y2 = 25350, sum_xy = 2284
x_bar = 6.0000, y_bar = 70.0000
Sxx = 40.0000, Sxy = 184.0000, Syy = 850.0000
b1 (slope) = 4.6000, b0 (intercept) = 42.4000
Fitted line: y_hat = 42.4000 + 4.6000*x
i |  x |  y |  y_hat  |    e    |  e**2
1 |  2 | 52 |   51.60 |   +0.40 |   0.16
2 |  4 | 60 |   60.80 |   -0.80 |   0.64
3 |  6 | 71 |   70.00 |   +1.00 |   1.00
4 |  8 | 78 |   79.20 |   -1.20 |   1.44
5 | 10 | 89 |   88.40 |   +0.60 |   0.36
Check sum(e) = 0.000000, sum(x*e) = 0.000000, SSE = 3.6000
Interpolation at x = 7:  y_hat = 74.6000
Extrapolation at x = 20: y_hat = 134.4000 (impossible &gt; 100!)
statistics.linear_regression: slope = 4.6000, intercept = 42.4000</div>

<h4>Ví dụ 2 (Kiểu đề FE cho sẵn 5 tổng — hệ số góc âm!)</h4>
<p><strong>Đề bài.</strong> Tám sinh viên (n = 8) theo dõi thời gian lướt điện thoại giải trí mỗi ngày x (giờ, trong khoảng 2 đến 9) và điểm quiz tuần y (điểm, dữ liệu giả định). Đề CHỈ cho 5 tổng: Σxᵢ = 42, Σyᵢ = 556, Σxᵢ² = 260, Σyᵢ² = 39642, Σxᵢyᵢ = 2722. (a) Tính S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>. (b) Tìm hệ số góc β̂₁ và tung độ gốc β̂₀ của đường hồi quy ước lượng y theo x. (c) Dự báo điểm quiz cho sinh viên dùng x = 4.5 giờ/ngày và diễn giải β̂₁.</p>
<ul>
<li><strong>Nhận diện dạng bài:</strong> cho sẵn 5 tổng y như câu FE thật ⇒ thay thẳng vào công thức tính nhanh.</li>
<li><strong>Bước 1 — Trung bình mẫu:</strong><br>
x̄ = 42 / 8 = <strong>5.2500</strong> giờ; &nbsp; ȳ = 556 / 8 = <strong>69.5000</strong> điểm.</li>
<li><strong>Bước 2 — Công thức tính nhanh (Câu a):</strong><br>
S<sub>xx</sub> = 260 − 42² / 8 = 260 − 1764 / 8 = 260 − 220.5 = <strong>39.5000</strong> (&gt; 0 ✓).<br>
S<sub>xy</sub> = 2722 − (42 · 556) / 8 = 2722 − 23352 / 8 = 2722 − 2919 = <strong>−197.0000</strong> (âm ⇒ đường dốc xuống!).<br>
S<sub>yy</sub> = 39642 − 556² / 8 = 39642 − 309136 / 8 = 39642 − 38642 = <strong>1000.0000</strong> (≥ 0 ✓).</li>
<li><strong>Bước 3 — Hệ số góc β̂₁ và tung độ gốc β̂₀ (Câu b):</strong><br>
β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = −197 / 39.5 = −4.98734177… ≈ <strong>−4.9873</strong>.<br>
Giữ nguyên phân số hoặc đủ chữ số trong bộ nhớ máy tính khi tính β̂₀:<br>
β̂₀ = ȳ − β̂₁·x̄ = 69.5 − (−197 / 39.5) · 5.25 = 69.5 + 26.183544… ≈ <strong>95.6835</strong>.<br>
<em>Lưu ý làm tròn:</em> Nếu bạn làm tròn sớm β̂₁ = −4.9873 rồi mới nhân 5.25 thì sẽ ra 95.6833 (lệch 0.0002 ở chữ số thứ 4). Khi làm bài hãy giữ phân số chính xác hoặc ≥ 6 chữ số tới bước cuối!</li>
<li><strong>Bước 4 — Dự báo &amp; diễn giải (Câu c):</strong><br>
Tại x = 4.5 giờ (nội suy trong [2, 9]): ŷ = 95.683544 + (−4.987342)(4.5) ≈ <strong>73.2405</strong> điểm.<br>
<em>Diễn giải:</em> Mỗi giờ lướt điện thoại thêm mỗi ngày gắn với mức giảm dự báo trung bình <strong>4.9873 điểm quiz</strong>.</li>
<li><strong>Nhìn 3 bẫy đề thi sai thế nào:</strong> chia nhầm S<sub>yy</sub> ra −0.1970 (sai!); đảo x̄ − β̂₁ȳ ra 351.8703 (vô lý!); quên số hạng hiệu chỉnh lấy Σxy/Σx² ra +10.4692 (ngược cả DẤU!).</li>
</ul>
<pre><code class="language-python"># Ví dụ 2: Kiểu đề FE cho sẵn 5 tổng (hệ số góc âm!)
# Mẫu gốc n = 8 sinh viên: số giờ dùng điện thoại (x) vs điểm quiz (y)
xs = [2, 3, 4, 5, 5, 6, 8, 9]
ys = [86, 82, 75, 72, 68, 65, 58, 50]
n = len(xs)

sum_x = sum(xs)
sum_y = sum(ys)
sum_x2 = sum(x * x for x in xs)
sum_y2 = sum(y * y for y in ys)
sum_xy = sum(x * y for x, y in zip(xs, ys))

x_bar = sum_x / n
y_bar = sum_y / n

s_xx = sum_x2 - (sum_x ** 2) / n
s_xy = sum_xy - (sum_x * sum_y) / n
s_yy = sum_y2 - (sum_y ** 2) / n

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
y_hat_45 = b0 + b1 * 4.5

# Kiểm tra các lỗi bẫy kinh điển trong đề thi
b1_wrong_syy = s_xy / s_yy
b0_wrong_swap = x_bar - b1 * y_bar
b1_wrong_nocorr = sum_xy / sum_x2

print(f"Given sums (n = {n}): sum_x = {sum_x}, sum_y = {sum_y}")
print(f"sum_x2 = {sum_x2}, sum_y2 = {sum_y2}, sum_xy = {sum_xy}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"Prediction at x = 4.5: y_hat = {y_hat_45:.4f}")
print(f"Trap check: Sxy/Syy = {b1_wrong_syy:.4f}, x_bar - b1*y_bar = {b0_wrong_swap:.4f}, sum_xy/sum_x2 = {b1_wrong_nocorr:.4f}")</code></pre>
<div class="out">Given sums (n = 8): sum_x = 42, sum_y = 556
sum_x2 = 260, sum_y2 = 39642, sum_xy = 2722
x_bar = 5.2500, y_bar = 69.5000
Sxx = 39.5000, Sxy = -197.0000, Syy = 1000.0000
b1 = -4.9873, b0 = 95.6835
Prediction at x = 4.5: y_hat = 73.2405
Trap check: Sxy/Syy = -0.1970, x_bar - b1*y_bar = 351.8703, sum_xy/sum_x2 = 10.4692</div>

<h4>Ví dụ 3 (Ngang đề FE — bẫy "slope trước, intercept sau" + phần dư + ngoại suy)</h4>
<p><strong>Đề bài.</strong> Một nghiên cứu trung tâm dữ liệu phân tích quan hệ tuyến tính giữa lượng điện làm mát mỗi ngày y (kWh) và nhiệt độ môi trường trung bình x (°C), đo trên khoảng x ∈ [18, 32] °C. <em>Giả sử ước lượng bình phương tối thiểu của <strong>hệ số góc (slope)</strong> và <strong>tung độ gốc (intercept)</strong> lần lượt là 14.8520 và −125.4300.</em> (a) Viết chính xác phương trình hồi quy khớp. (b) Ước lượng lượng điện làm mát kỳ vọng khi nhiệt độ trung bình là x = 26 °C. (c) Nếu ngày 26 °C đó đo thật được y = 252.00 kWh, tính phần dư e và giải thích dấu của nó. (d) Điều gì xảy ra nếu ta ngoại suy sang ngày mùa đông lạnh x = 5 °C?</p>
<ul>
<li><strong>Nhận diện dạng bài:</strong> đúng giọng gài bẫy của đề FE thật ("slope and intercept are …" — hệ số góc ghi TRƯỚC, tung độ gốc ghi SAU!) + phần dư + kiểm tra ngoại suy.</li>
<li><strong>Bước 1 — Gán ĐÚNG thứ tự tham số (Câu a):</strong><br>
Hệ số góc β̂₁ = <strong>14.8520</strong> kWh/°C; &nbsp; Tung độ gốc β̂₀ = <strong>−125.4300</strong> kWh.<br>
Phương trình khớp: <strong>ŷ = −125.4300 + 14.8520·x</strong>. (Lưu ý β̂₀ = −125.4300 không có nghĩa vật lý vì x = 0 °C nằm tít ngoài [18, 32] °C!)</li>
<li><strong>Bước 2 — Nội suy tại x = 26 °C (Câu b):</strong><br>
Vì 26 ∈ [18, 32], nội suy hợp lệ:<br>
ŷ = −125.4300 + 14.8520 · 26 = −125.4300 + 386.1520 = <strong>260.7220 kWh</strong>.<br>
<em>Coi chừng bẫy:</em> cắm vội số đầu làm tung độ gốc sẽ ra 14.8520 + (−125.4300)(26) = −3246.3280 kWh — sai thảm hại!</li>
<li><strong>Bước 3 — Phần dư tại x = 26 °C (Câu c):</strong><br>
e = y − ŷ = 252.00 − 260.7220 = <strong>−8.7220 kWh</strong>.<br>
<em>Diễn giải:</em> Phần dư âm nghĩa là lượng điện đo thật <strong>thấp hơn 8.7220 kWh</strong> so với đường hồi quy dự báo (mô hình đã dự báo dư 8.7220 kWh). Đảo phép trừ thành ŷ − y sẽ lật dấu thành +8.7220 — sai!</li>
<li><strong>Bước 4 — Ngoại suy tại x = 5 °C (Câu d):</strong><br>
Thay x = 5 (thấp xa dưới 18 °C) ra ŷ = −125.4300 + 14.8520 · 5 = <strong>−51.1700 kWh</strong>. Điều hoà không thể tự phát ra điện âm — khi trời quá lạnh máy nén tắt hẳn và điện năng đi ngang gần 0, đường thẳng vỡ hoàn toàn!</li>
</ul>
<pre><code class="language-python"># Ví dụ 3: Kiểu đề FE "slope trước, intercept sau" + phần dư + ngoại suy
# Điện năng làm mát y (kWh) vs nhiệt độ phòng máy x (độ C), miền đo x trong [18, 32]
b1 = 14.8520     # hệ số góc (đề ghi TRƯỚC!)
b0 = -125.4300   # tung độ gốc (đề ghi SAU!)

x_interp = 26.0
y_actual = 252.0
y_hat_interp = b0 + b1 * x_interp
residual = y_actual - y_hat_interp

# Bẫy: cắm nhầm slope làm intercept và ngược lại
y_hat_swapped = b1 + b0 * x_interp
# Bẫy: đảo dấu phần dư (dự báo - thực tế)
residual_wrong = y_hat_interp - y_actual

# Ngoại suy nguy hiểm xa dưới [18, 32]
x_extrap = 5.0
y_hat_extrap = b0 + b1 * x_extrap

print(f"Fitted line: y_hat = {b0:.4f} + {b1:.4f}*x")
print(f"At x = {x_interp:.0f} C (interpolation): y_hat = {y_hat_interp:.4f} kWh")
print(f"Trap (swapped slope &amp; intercept):    y_hat = {y_hat_swapped:.4f} kWh (WRONG!)")
print(f"Observed y = {y_actual:.2f} kWh -&gt; residual e = y - y_hat = {residual:+.4f} kWh")
print(f"Trap (reversed sign y_hat - y):      e_wrong = {residual_wrong:+.4f} kWh (WRONG!)")
print(f"At x = {x_extrap:.0f} C (extrapolation): y_hat = {y_hat_extrap:.4f} kWh (negative energy -&gt; nonsense!)")</code></pre>
<div class="out">Fitted line: y_hat = -125.4300 + 14.8520*x
At x = 26 C (interpolation): y_hat = 260.7220 kWh
Trap (swapped slope &amp; intercept):    y_hat = -3246.3280 kWh (WRONG!)
Observed y = 252.00 kWh -&gt; residual e = y - y_hat = -8.7220 kWh
Trap (reversed sign y_hat - y):      e_wrong = +8.7220 kWh (WRONG!)
At x = 5 C (extrapolation): y_hat = -51.1700 kWh (negative energy -&gt; nonsense!)</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Để <strong>nhìn tận mắt</strong> vì sao bình phương tối thiểu tìm đúng đáy duy nhất — thay vì chỉ tin đạo hàm — bạn lưu đoạn mã dưới đây thành tệp <code>ols_demo.py</code> rồi chạy trong terminal: <code>python3 ols_demo.py</code> (Mac/Linux) hoặc <code>py ols_demo.py</code> (Windows). Chương trình CHỈ dùng thư viện chuẩn Python 3 và cho bạn thấy cùng lúc 4 điều: (1) quét thử nhiều hệ số góc quanh β̂₁ = 4.6 để thấy biểu đồ SS<sub>E</sub> tạo đáy parabol đối xứng tại đúng 3.60; (2) chứng minh đường nằm ngang và đường nghiêng sai vẫn có Σeᵢ = 0 nhưng SS<sub>E</sub> khổng lồ; (3) vẽ biểu đồ phân tán (*) và đường hồi quy (o) bằng ký tự; và (4) đối chiếu công thức tính nhanh với công thức định nghĩa và hàm có sẵn <code>statistics.linear_regression</code>.</p>
<pre><code class="language-python">import statistics

# Chương trình tổng hợp OLS: thấy đáy parabol SSE + chứng minh sum(e)=0 vô dụng + biểu đồ ASCII
xs = [2, 4, 6, 8, 10]
ys = [52, 60, 71, 78, 89]
n = len(xs)
x_bar = sum(xs) / n
y_bar = sum(ys) / n
s_xx = sum((x - x_bar) ** 2 for x in xs)
s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
b1_ols = s_xy / s_xx
b0_ols = y_bar - b1_ols * x_bar

def sse_for(b0, b1):
    return sum((y - (b0 + b1 * x)) ** 2 for x, y in zip(xs, ys))

print("=== 1) Sweeping slope b1 around OLS (keeping line through (x_bar, y_bar)) ===")
for slope in [3.6, 4.1, 4.4, 4.6, 4.8, 5.1, 5.6]:
    intercept = y_bar - slope * x_bar
    val = sse_for(intercept, slope)
    bar = "#" * int(round(val / 2))
    tag = "  &lt;-- OLS MINIMUM!" if abs(slope - b1_ols) &lt; 1e-9 else ""
    print(f"b1 = {slope:4.1f}, b0 = {intercept:5.1f} | SSE = {val:6.2f} | {bar}{tag}")

print("=== 2) Why raw sum of residuals sum(e) = 0 fails as a criterion ===")
for name, b0, b1 in [
    ("Flat line (b1=0)", y_bar, 0.0),
    ("Wrong tilt (b1=2)", y_bar - 2 * x_bar, 2.0),
    ("OLS line (b1=4.6)", b0_ols, b1_ols),
]:
    sum_e = round(sum(y - (b0 + b1 * x) for x, y in zip(xs, ys)), 10) + 0.0
    sse = sse_for(b0, b1)
    print(f"{name:19s} -&gt; sum(e) = {sum_e:6.2f}, SSE = {sse:7.2f}")

print("=== 3) ASCII scatter (*) and OLS fitted line (o) ===")
data_grid = {(x, round(y / 4) * 4) for x, y in zip(xs, ys)}
line_grid = {(x_col, round((b0_ols + b1_ols * x_col) / 4) * 4) for x_col in range(1, 12)}
for row_y in range(92, 44, -4):
    chars = []
    for x_col in range(1, 12):
        if (x_col, row_y) in data_grid:
            chars.append("*")
        elif (x_col, row_y) in line_grid:
            chars.append("o")
        else:
            chars.append(" ")
    print(f"{row_y:3d} | " + " ".join(chars))
print("    +----------------------")
print("      1 2 3 4 5 6 7 8 9 10 11 (hours)")

print("=== 4) Verify shortcut formula equals definition formula &amp; Python stdlib ===")
s_xx_short = sum(x * x for x in xs) - (sum(xs) ** 2) / n
s_xy_short = sum(x * y for x, y in zip(xs, ys)) - (sum(xs) * sum(ys)) / n
lr = statistics.linear_regression(xs, ys)
print(f"Sxx: def={s_xx:.4f}, shortcut={s_xx_short:.4f}")
print(f"Sxy: def={s_xy:.4f}, shortcut={s_xy_short:.4f}")
print(f"OLS: b1={b1_ols:.4f} (stdlib={lr.slope:.4f}), b0={b0_ols:.4f} (stdlib={lr.intercept:.4f})")</code></pre>
<div class="out">=== 1) Sweeping slope b1 around OLS (keeping line through (x_bar, y_bar)) ===
b1 =  3.6, b0 =  48.4 | SSE =  43.60 | ######################
b1 =  4.1, b0 =  45.4 | SSE =  13.60 | #######
b1 =  4.4, b0 =  43.6 | SSE =   5.20 | ###
b1 =  4.6, b0 =  42.4 | SSE =   3.60 | ##  &lt;-- OLS MINIMUM!
b1 =  4.8, b0 =  41.2 | SSE =   5.20 | ###
b1 =  5.1, b0 =  39.4 | SSE =  13.60 | #######
b1 =  5.6, b0 =  36.4 | SSE =  43.60 | ######################
=== 2) Why raw sum of residuals sum(e) = 0 fails as a criterion ===
Flat line (b1=0)    -&gt; sum(e) =   0.00, SSE =  850.00
Wrong tilt (b1=2)   -&gt; sum(e) =   0.00, SSE =  274.00
OLS line (b1=4.6)   -&gt; sum(e) =   0.00, SSE =    3.60
=== 3) ASCII scatter (*) and OLS fitted line (o) ===
 92 |                     o
 88 |                   *  
 84 |                 o    
 80 |               *      
 76 |             o        
 72 |           *          
 68 |                      
 64 |         o            
 60 |       *              
 56 |     o                
 52 |   *                  
 48 | o                    
    +----------------------
      1 2 3 4 5 6 7 8 9 10 11 (hours)
=== 4) Verify shortcut formula equals definition formula &amp; Python stdlib ===
Sxx: def=40.0000, shortcut=40.0000
Sxy: def=184.0000, shortcut=184.0000
OLS: b1=4.6000 (stdlib=4.6000), b0=42.4000 (stdlib=42.4000)</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong đề Progress Test 3 và Final Exam thật của MAS291 (thường nằm ở cụm câu 47–50 của FE), phần Montgomery 11.1–11.2 xoay đều quanh 5 dạng rất rõ nét: (1) cho sẵn 5 tổng (Σx, Σy, Σx², Σy², Σxy) rồi hỏi tung độ gốc β̂₀ hoặc hệ số góc β̂₁; (2) cho bảng nhỏ 5 cặp điểm thô rồi yêu cầu tính S<sub>xx</sub> và β̂₁; (3) cho sẵn ước lượng <strong>slope và intercept</strong> (gài bẫy thứ tự!) rồi hỏi giá trị dự báo ŷ tại một x cụ thể; (4) câu khái niệm về định nghĩa <strong>phần dư (residuals)</strong> và tổng bình phương nào được bình phương tối thiểu cực tiểu hoá (<strong>Error sum of squares SS<sub>E</sub></strong>); và (5) ý nghĩa của <strong>hệ số góc (slope)</strong> cùng quy tắc <strong>đơn vị</strong> của X và Y.</p>
<p>Thử sức ngay với 5 câu trắc nghiệm chuẩn kiểu đề thật (số mới hoàn toàn, phương án nhiễu là đáp số của đúng các lỗi hay mắc — mọi con số đã chạy kiểm Python ngay bên dưới):</p>
<ol>
<li><strong>Tìm tung độ gốc β̂₀ từ 5 tổng cho sẵn:</strong> Một nghiên cứu hồi quy với n = 6 quan sát cho Σxᵢ = 36, Σyᵢ = 304, Σxᵢ² = 258, Σyᵢ² = 16454 và Σxᵢyᵢ = 2034. Tìm tung độ gốc β̂₀ của đường hồi quy ước lượng y theo x.<br>
A. 5.0000 &nbsp;|&nbsp; B. <strong>20.6667</strong> &nbsp;|&nbsp; C. 49.4682 &nbsp;|&nbsp; D. −247.3333<br>
<em>Lời giải:</em> <strong>B</strong>. x̄ = 36/6 = 6, ȳ = 304/6 ≈ 50.6667, S<sub>xx</sub> = 258 − 36²/6 = 42, S<sub>xy</sub> = 2034 − (36·304)/6 = 210 ⇒ β̂₁ = 210/42 = 5.0000 ⇒ β̂₀ = 50.6667 − 5.0000·6 = <strong>20.6667</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A dừng sớm ở hệ số góc β̂₁; C chia nhầm S<sub>xy</sub>/S<sub>yy</sub> thay vì S<sub>xy</sub>/S<sub>xx</sub>; D đảo công thức thành x̄ − β̂₁ȳ!</li>
<li><strong>Tính hệ số góc β̂₁ từ bảng dữ liệu thô:</strong> Cho 5 cặp (x, y) là (1, 4), (2, 7), (4, 11), (5, 13), (8, 20). Tính ước lượng bình phương tối thiểu của hệ số góc β̂₁.<br>
A. 0.4467 &nbsp;|&nbsp; B. 2.0667 &nbsp;|&nbsp; C. <strong>2.2333</strong> &nbsp;|&nbsp; D. 2.6091<br>
<em>Lời giải:</em> <strong>C</strong>. Σx = 20, Σy = 55, Σx² = 110, Σxy = 287 ⇒ S<sub>xx</sub> = 110 − 400/5 = 30, S<sub>xy</sub> = 287 − (20·55)/5 = 67 ⇒ β̂₁ = 67/30 ≈ <strong>2.2333</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A chia cho S<sub>yy</sub> (67/150); B là tung độ gốc β̂₀; D quên trừ số hạng hiệu chỉnh (lấy thẳng Σxy/Σx² = 287/110).</li>
<li><strong>Bẫy ghi hệ số góc trước + dấu phần dư:</strong> Giả sử ước lượng bình phương tối thiểu của <em>hệ số góc và tung độ gốc (slope and intercept)</em> lần lượt là 3.4250 và 12.8000. Dự báo ŷ khi x = 20, và nếu giá trị quan sát thật là y = 78.50 thì phần dư e bằng bao nhiêu?<br>
A. ŷ = 259.4250, e = −180.9250 &nbsp;|&nbsp; B. ŷ = 81.3000, e = +2.8000 &nbsp;|&nbsp; C. <strong>ŷ = 81.3000, e = −2.8000</strong> &nbsp;|&nbsp; D. ŷ = 68.5000, e = +10.0000<br>
<em>Lời giải:</em> <strong>C</strong>. β̂₁ = 3.4250, β̂₀ = 12.8000 ⇒ ŷ = 12.8000 + 3.4250·20 = <strong>81.3000</strong>; phần dư e = y − ŷ = 78.50 − 81.3000 = <strong>−2.8000</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A đảo ngược slope và intercept; B lấy nhầm ŷ − y thay vì y − ŷ; D quên cộng tung độ gốc β̂₀!</li>
<li><strong>Ý nghĩa hệ số góc &amp; quy tắc đơn vị:</strong> Trong mô hình hồi quy tuyến tính đơn giữa dung lượng RAM x (đơn vị GB) và thông lượng máy chủ Y (đơn vị request/giây), hệ số góc β₁ đo điều gì và Y phải có đơn vị gì?<br>
A. Mức thay đổi của X khi Y tăng 1 đơn vị; Y cũng phải đo bằng GB.<br>
B. <strong>Mức thay đổi dự báo của Y khi X tăng thêm 1 đơn vị (1 GB); Y có thể dùng bất kỳ đơn vị nào.</strong><br>
C. Tỉ số Y / X; Y không được đo bằng GB.<br>
D. Giá trị của Y khi X = 0; Y không có đơn vị.<br>
<em>Lời giải:</em> <strong>B</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A đảo ngược X với Y và bịa ra luật trùng đơn vị; C nhầm độ dốc với tỉ số đi qua gốc toạ độ; D mô tả tung độ gốc β₀ chứ không phải hệ số góc!</li>
<li><strong>Bình phương tối thiểu cực tiểu hoá đại lượng nào &amp; phần dư là gì:</strong> Phương pháp bình phương tối thiểu cực tiểu hoá tổng bình phương nào, và mỗi phần dư eᵢ biểu diễn điều gì?<br>
A. Tổng bình phương toàn phần SS<sub>T</sub>; eᵢ = yᵢ − ȳ.<br>
B. Tổng bình phương hồi quy SS<sub>R</sub>; eᵢ = ŷᵢ − ȳ.<br>
C. Tổng sai số thô Σ(yᵢ − ŷᵢ); eᵢ = ŷᵢ − yᵢ.<br>
D. <strong>Tổng bình phương sai số SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)²; eᵢ = yᵢ − ŷᵢ (Y thực tế trừ Y dự báo).</strong><br>
<em>Lời giải:</em> <strong>D</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A và B gọi tên hai tổng bình phương còn lại của bảng ANOVA (bài 10.4); C nhầm tổng phần dư thô (vốn luôn bằng 0 với mọi đường qua (x̄, ȳ)!) với tổng bình phương phần dư.</li>
</ol>
<pre><code class="language-python"># Kiểm chứng toàn bộ 5 câu trắc nghiệm kiểu đề thi và các phương án nhiễu

# Câu 1: Cho 5 tổng (n = 6), tìm tung độ gốc b0
q1_xs = [2, 4, 5, 7, 8, 10]
q1_ys = [30, 41, 46, 56, 61, 70]
q1_n = len(q1_xs)
q1_sx, q1_sy = sum(q1_xs), sum(q1_ys)
q1_sx2 = sum(x * x for x in q1_xs)
q1_sy2 = sum(y * y for y in q1_ys)
q1_sxy_raw = sum(x * y for x, y in zip(q1_xs, q1_ys))
q1_sxx = q1_sx2 - (q1_sx ** 2) / q1_n
q1_sxy = q1_sxy_raw - (q1_sx * q1_sy) / q1_n
q1_syy = q1_sy2 - (q1_sy ** 2) / q1_n
q1_xbar, q1_ybar = q1_sx / q1_n, q1_sy / q1_n
q1_b1 = q1_sxy / q1_sxx
q1_b0 = q1_ybar - q1_b1 * q1_xbar
q1_decoy_swap = q1_xbar - q1_b1 * q1_ybar
q1_decoy_syy_b0 = q1_ybar - (q1_sxy / q1_syy) * q1_xbar
print(f"Q1 sums: n={q1_n}, sx={q1_sx}, sy={q1_sy}, sx2={q1_sx2}, sy2={q1_sy2}, sxy={q1_sxy_raw}")
print(f"Q1: Sxx={q1_sxx:.4f}, Sxy={q1_sxy:.4f}, Syy={q1_syy:.4f}, b1={q1_b1:.4f}, b0={q1_b0:.4f}")
print(f"    Decoys: slope={q1_b1:.4f}, xbar-b1*ybar={q1_decoy_swap:.4f}, using Sxy/Syy -&gt; b0={q1_decoy_syy_b0:.4f}")

# Câu 2: Bảng 5 cặp dữ liệu thô -&gt; tính Sxx và hệ số góc b1
q2_xs = [1, 2, 4, 5, 8]
q2_ys = [4, 7, 11, 13, 20]
q2_n = len(q2_xs)
q2_sx, q2_sy = sum(q2_xs), sum(q2_ys)
q2_sx2 = sum(x * x for x in q2_xs)
q2_sy2 = sum(y * y for y in q2_ys)
q2_sxy_raw = sum(x * y for x, y in zip(q2_xs, q2_ys))
q2_sxx = q2_sx2 - (q2_sx ** 2) / q2_n
q2_sxy = q2_sxy_raw - (q2_sx * q2_sy) / q2_n
q2_syy = q2_sy2 - (q2_sy ** 2) / q2_n
q2_b1 = q2_sxy / q2_sxx
q2_b0 = (q2_sy / q2_n) - q2_b1 * (q2_sx / q2_n)
q2_decoy_syy = q2_sxy / q2_syy
q2_decoy_nocorr = q2_sxy_raw / q2_sx2
print(f"Q2: sx={q2_sx}, sy={q2_sy}, sx2={q2_sx2}, sy2={q2_sy2}, sxy={q2_sxy_raw}")
print(f"Q2: Sxx={q2_sxx:.4f}, Sxy={q2_sxy:.4f}, b1={q2_b1:.4f}, b0={q2_b0:.4f}")
print(f"    Decoys: Sxy/Syy={q2_decoy_syy:.4f}, sum_xy/sum_x2={q2_decoy_nocorr:.4f}, b0={q2_b0:.4f}")

# Câu 3: Hệ số góc trước (3.4250), tung độ gốc sau (12.8000); dự báo tại x = 20, y thật = 78.50 -&gt; phần dư
q3_b1, q3_b0 = 3.4250, 12.8000
q3_x, q3_y = 20.0, 78.50
q3_yhat = q3_b0 + q3_b1 * q3_x
q3_e = q3_y - q3_yhat
q3_yhat_swap = q3_b1 + q3_b0 * q3_x
q3_e_wrong_sign = q3_yhat - q3_y
print(f"Q3: y_hat={q3_yhat:.4f}, e={q3_e:+.4f}")
print(f"    Decoys: swapped_yhat={q3_yhat_swap:.4f}, wrong_sign_e={q3_e_wrong_sign:+.4f}")</code></pre>
<div class="out">Q1 sums: n=6, sx=36, sy=304, sx2=258, sy2=16454, sxy=2034
Q1: Sxx=42.0000, Sxy=210.0000, Syy=1051.3333, b1=5.0000, b0=20.6667
    Decoys: slope=5.0000, xbar-b1*ybar=-247.3333, using Sxy/Syy -&gt; b0=49.4682
Q2: sx=20, sy=55, sx2=110, sy2=755, sxy=287
Q2: Sxx=30.0000, Sxy=67.0000, b1=2.2333, b0=2.0667
    Decoys: Sxy/Syy=0.4467, sum_xy/sum_x2=2.6091, b0=2.0667
Q3: y_hat=81.3000, e=-2.8000
    Decoys: swapped_yhat=259.4250, wrong_sign_e=+2.8000</div>
<p><strong>4 phép tự kiểm trong 5 giây trước khi bấm Next:</strong> (1) S<sub>xx</sub> &gt; 0 và S<sub>yy</sub> ≥ 0 chưa? (Hễ thấy âm là chắc chắn quên chia <code>/ n</code> ở công thức nhanh!) (2) β̂₁ có cùng dấu với S<sub>xy</sub> không? (3) Thay x̄ vào đường khớp β̂₀ + β̂₁x̄ có ra đúng ȳ không? (4) Đã soi kỹ thứ tự "slope and intercept" trong đề và bấm phần dư đúng chiều e = y − ŷ (thực tế trừ dự báo) chưa?</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội backend và hạ tầng cloud (và khi load-test chính trang web của bạn như cuongthai.com), hồi quy tuyến tính đơn là công cụ nhanh nhất để <strong>ước lượng dung lượng (capacity planning)</strong>, <strong>mô hình hoá độ trễ SLA</strong> và <strong>ước tính chi phí cloud</strong>. Tuy nhiên đội kỹ thuật thật KHÔNG bao giờ bấm OLS một cách mù quáng — họ chạy theo quy trình 5 bước kỷ luật:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vẽ scatter plot TRƯỚC TIÊN</div><div class="lz-nsub">Không bao giờ tính β̂₀, β̂₁ trước khi nhìn bằng mắt xem dữ liệu có thật sự gần thẳng hay đang cong/chia cụm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Khớp OLS ngay bằng SQL, Excel hoặc Python</div><div class="lz-nsub">PostgreSQL có sẵn hàm <code>REGR_SLOPE(y, x)</code> và <code>REGR_INTERCEPT(y, x)</code>; Excel có <code>SLOPE()</code>, <code>INTERCEPT()</code> và Data Analysis ToolPak; Python có <code>statistics.linear_regression()</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Soi phần dư &amp; điểm có đòn bẩy cao</div><div class="lz-nsub">Kiểm tra xem có điểm đo dị thường nào ở rìa xa của x (như một cú GC pause lúc load-test) đang kéo lệch hẳn hệ số góc không.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Khoá biên miền đo [x<sub>min</sub>, x<sub>max</sub>]</div><div class="lz-nsub">Gắn cảnh báo cho mọi dự báo ngoài khoảng đã đo — tuyệt đối không cam kết SLA ở 600 người dùng chỉ từ bài test 50–300 người dùng!</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đo độ bất định (bài 10.4–10.5)</div><div class="lz-nsub">Chuyển từ ước lượng điểm sang sai số chuẩn, R², chẩn đoán phần dư và kiểm định giả thuyết trước khi ký duyệt ngân sách máy chủ.</div></div></div>
</div>
<div class="note-ct"><strong>Công cụ thực chiến &amp; học sâu hơn:</strong> Sau khi nắm vững nền tảng hồi quy đơn ở đây, muốn học sâu cách đọc trọn bảng OLS và chẩn đoán phần dư bằng Python thực chiến, xem tiếp <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">Statistics &amp; Data Science bài 6.2 (Đọc bảng OLS trong statsmodels)</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">bài 6.3 (Giả định và chẩn đoán phần dư)</a>. Muốn mở rộng sang hồi quy nhiều biến trong học máy và giải bằng đại số tuyến tính / gradient descent, xem <a href="/courses/machine-learning/learn?lessonSlug=ml-6-1-linear-regression">Machine Learning bài 6.1 (Hồi quy tuyến tính)</a> và <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-10-1-hoi-quy-tuyen-tinh">Math for ML bài 10.1 (Phương trình chuẩn, gradient descent &amp; SVD)</a>.</div>
<p>Đoạn mã dưới đây mô phỏng một buổi load-test ước lượng tải cho cuongthai.com (số giả định), đo số người dùng đồng thời x vs độ trễ API p95 y (ms), cho thấy CẢ hai cú bẫy thực chiến: (1) ngoại suy lên 600 người dùng đoán hụt hơn 1,160 ms khi connection pool bão hoà, và (2) chỉ MỘT điểm GC pause ở x = 300 làm hệ số góc nhảy vọt +167.7%:</p>
<pre><code class="language-python"># Ước lượng dung lượng trên cuongthai.com (số giả định):
# Số người dùng đồng thời x vs độ trễ API p95 y (ms) trong vùng tuyến tính [50, 300]
xs = [50, 100, 150, 200, 250, 300]
ys = [62, 84, 109, 130, 154, 178]

def fit_ols(x_list, y_list):
    n = len(x_list)
    xb = sum(x_list) / n
    yb = sum(y_list) / n
    sxx = sum((x - xb) ** 2 for x in x_list)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(x_list, y_list))
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    sse = sum((y - (b0 + b1 * x)) ** 2 for x, y in zip(x_list, y_list))
    return b0, b1, sse

b0, b1, sse = fit_ols(xs, ys)
print("=== 1) Clean load test on cuongthai.com (x in [50, 300], assumed data) ===")
print(f"OLS line: latency_hat = {b0:.4f} + {b1:.4f} * users  (SSE = {sse:.4f})")
print(f"Interpolation at 220 users: {b0 + b1 * 220:.2f} ms (safe, inside tested range)")

# Bẫy ngoại suy: độ trễ thật bùng nổ phi tuyến qua mốc ~400 người dùng (nghẽn hàng đợi)
x_surge = 600
y_pred_linear = b0 + b1 * x_surge
y_true_saturated = 1480.0  # độ trễ bão hoà giả định khi cạn DB connection pool
print(f"Extrapolation at {x_surge} users: linear predicts {y_pred_linear:.2f} ms, true saturated = {y_true_saturated:.2f} ms!")
print(f"Under-estimation error = {y_true_saturated - y_pred_linear:+.2f} ms (causes SLA outage!)")

# Bẫy điểm ngoại lai đòn bẩy cao: MỘT lần GC pause tại x = 300 (178 -&gt; 450 ms)
ys_poisoned = [62, 84, 109, 130, 154, 450]
b0_p, b1_p, sse_p = fit_ols(xs, ys_poisoned)
print("=== 2) High-leverage outlier trap (one GC pause at x = 300: 178 -&gt; 450 ms) ===")
print(f"Poisoned OLS: latency_hat = {b0_p:.4f} + {b1_p:.4f} * users  (SSE = {sse_p:.2f})")
print(f"Slope jumped from {b1:.4f} to {b1_p:.4f} ms/user (+{(b1_p - b1) / b1 * 100:.1f}%)!")</code></pre>
<div class="out">=== 1) Clean load test on cuongthai.com (x in [50, 300], assumed data) ===
OLS line: latency_hat = 38.4000 + 0.4634 * users  (SSE = 3.4857)
Interpolation at 220 users: 140.35 ms (safe, inside tested range)
Extrapolation at 600 users: linear predicts 316.46 ms, true saturated = 1480.00 ms!
Under-estimation error = +1163.54 ms (causes SLA outage!)
=== 2) High-leverage outlier trap (one GC pause at x = 300: 178 -&gt; 450 ms) ===
Poisoned OLS: latency_hat = -52.2667 + 1.2406 * users  (SSE = 35544.82)
Slope jumped from 0.4634 to 1.2406 ms/user (+167.7%)!</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vì sao hồi quy tuyến tính lại cực tiểu hoá tổng BÌNH PHƯƠNG phần dư thay vì tổng phần dư thô hoặc tổng trị tuyệt đối?"</strong><br>
<em>Trả lời ngắn gọn, ăn điểm:</em> Tổng phần dư thô Σeᵢ không dùng được vì sai lệch âm dương triệt tiêu nhau — vô số đường thẳng tệ đi qua (x̄, ȳ) đều cho Σeᵢ = 0. Bình phương làm mọi hạng tử không âm, tạo thành hàm lồi trơn khả vi có nghiệm đóng duy nhất (β̂₁ = S<sub>xy</sub>/S<sub>xx</sub>, β̂₀ = ȳ − β̂₁x̄), và dưới nhiễu chuẩn ε ~ N(0, σ²) còn trùng đúng ước lượng hợp lý cực đại (MLE). Còn tổng trị tuyệt đối (L1 / LAD) chống ngoại lai tốt hơn, nhưng có góc nhọn tại 0 nên không có công thức đóng đơn giản và phải giải lặp.</li>
<li><strong>"Đội mình vừa khớp hồi quy dữ liệu load-test từ 50 tới 300 người dùng, phần dư nhỏ xíu. Mình dùng đường đó cam kết độ trễ ở 600 người dùng được không?"</strong><br>
<em>Trả lời ngắn gọn, ăn điểm:</em> Không — đó là ngoại suy nguy hiểm ngoài miền [50, 300]. Mô hình tuyến tính thực nghiệm chỉ mô tả hành vi trong khoảng đã đo. Hệ thống máy chủ thực tế sẽ bão hoà phi tuyến (đường cong gậy khúc côn cầu) ngay khi CPU hoặc DB connection pool chạm trần, nên ngoại suy tuyến tính dễ ước lượng thấp nghiêm trọng và làm vỡ SLA.</li>
<li><strong>"Hồi quy điện làm mát theo nhiệt độ phòng máy ra tung độ gốc âm β̂₀ = −125 kWh. Có phải công thức tính sai không?"</strong><br>
<em>Trả lời ngắn gọn, ăn điểm:</em> Hoàn toàn không sai! Vì dữ liệu đo chỉ nằm trong 18–32 °C nên x = 0 °C nằm ngoài miền quan sát; β̂₀ đơn thuần là cái neo toán học giữ cho đường thẳng đi qua tâm (x̄, ȳ) trên khoảng 18–32 °C. Ta không diễn giải β̂₀ theo nghĩa vật lý, nhưng vẫn PHẢI giữ nguyên nó trong phương trình thay vì ép đường thẳng đi qua gốc (0, 0).</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình</h3>
<p><em>Lưu ý: các mục dưới đây <strong>nằm ngoài đề cương thi FLM MAS291 (không thi)</strong> — đọc để nối thẳng kiến thức hôm nay với thống kê thực chiến và học máy!</em></p>
<ul>
<li><strong>Phương trình chuẩn dạng ma trận cho nhiều biến đầu vào:</strong> Khi có p biến dự báo x₁, …, x<sub>p</sub> (ví dụ số user, kích thước payload, tỉ lệ trúng cache), cùng nguyên lý bình phương tối thiểu viết gọn thành một dòng đại số tuyến tính: <strong>β̂ = (X<sup>T</sup>X)<sup>−1</sup>X<sup>T</sup>y</strong> — xem trọn cách tự lập trình bằng NumPy thuần ở <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-10-1-hoi-quy-tuyen-tinh">Math for ML bài 10.1</a>.</li>
<li><strong>Định lý Gauss–Markov (tính chất BLUE):</strong> Chỉ cần 3 giả định đầu của ε (kỳ vọng 0, phương sai đều σ², không tương quan — <em>thậm chí CHƯA cần phân phối chuẩn!</em>), các ước lượng OLS β̂₀, β̂₁ đã là <strong>BLUE</strong> — <em>Best Linear Unbiased Estimators</em> (ước lượng tuyến tính không chệch có phương sai nhỏ nhất).</li>
<li><strong>Phương án chống ngoại lai (L1 &amp; Huber regression):</strong> Do OLS bình phương phần dư nên một ngoại lai ở rìa x có đòn bẩy cực mạnh (như cú GC pause 450 ms ở trên!). Trong phân tích telemetry thực tế nhiều nhiễu, kỹ sư thường đối chiếu OLS với <strong>hồi quy LAD / L1</strong> (cực tiểu hoá Σ|eᵢ|) hoặc <strong>Huber regression</strong> (bình phương cho lỗi nhỏ, tuyến tính cho lỗi quá lớn).</li>
<li><strong>Cầu nối sang bài 10.4:</strong> Hôm nay ta đã nắm chắc cách tính β̂₀, β̂₁ và SS<sub>E</sub>. Sang <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">bài 10.4</a>, ta sẽ lấy SS<sub>E</sub> / (n − 2) để ước lượng σ², tính sai số chuẩn se(β̂₁), se(β̂₀) và hệ số xác định R²!</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Tính tay trên giấy TRƯỚC (chưa mở Python!):</strong> Một quầy cà phê sinh viên gần FPTU ghi lại nhiệt độ buổi chiều x (°C) và số ly cà phê đá bán được y trong n = 6 ngày (dữ liệu giả định): (24, 42), (26, 48), (28, 53), (30, 61), (32, 66), (34, 72).</li>
<li><strong>Lập bảng 6 dòng từng cột trên giấy:</strong> Tính Σx, Σy, Σx², Σy², Σxy, sau đó tính x̄, ȳ và dùng công thức tính nhanh tìm S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>.</li>
<li><strong>Khớp đường và tự kiểm:</strong> Tính β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> và β̂₀ = ȳ − β̂₁x̄. Tiếp tục tính đủ 6 giá trị dự báo ŷᵢ, 6 phần dư eᵢ = yᵢ − ŷᵢ, tự kiểm Σeᵢ = 0 và tính SS<sub>E</sub> = Σeᵢ².</li>
<li><strong>Nội suy, ngoại suy và chạy Python đối chiếu:</strong> Dự báo số ly bán được vào chiều 31 °C (nội suy) và ngày lạnh 10 °C (ngoại suy). Lưu đoạn mã bên dưới thành <code>practice_10_3.py</code> rồi chạy <code>python3 practice_10_3.py</code> (Mac) / <code>py practice_10_3.py</code> (Windows) để đối chiếu từng chữ số!</li>
</ol>
<p><strong>Đạt khi:</strong> Con số tính tay trên giấy khớp Python: x̄ = 29.0000, ȳ = 57.0000, S<sub>xx</sub> = 70.0000, S<sub>xy</sub> = 212.0000, S<sub>yy</sub> = 644.0000, β̂₁ = 3.0286, β̂₀ = −30.8286, Σeᵢ = 0.000000, SS<sub>E</sub> = 1.9429, ŷ(31) = 63.0571 ly (hợp lý!), và ŷ(10) = −0.5429 ly (số ly âm — minh hoạ sách giáo khoa về lỗi ngoại suy!).</p>
</div>
<pre><code class="language-python">import statistics

# Bài tập thực hành (15-20 phút): Nhiệt độ buổi chiều x (độ C) vs số ly cà phê đá y (dữ liệu giả định)
xs = [24, 26, 28, 30, 32, 34]
ys = [42, 48, 53, 61, 66, 72]
n = len(xs)

sum_x = sum(xs)
sum_y = sum(ys)
sum_x2 = sum(x * x for x in xs)
sum_y2 = sum(y * y for y in ys)
sum_xy = sum(x * y for x, y in zip(xs, ys))

x_bar = sum_x / n
y_bar = sum_y / n
s_xx = sum_x2 - (sum_x ** 2) / n
s_xy = sum_xy - (sum_x * sum_y) / n
s_yy = sum_y2 - (sum_y ** 2) / n

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar

residuals = [y - (b0 + b1 * x) for x, y in zip(xs, ys)]
sum_e = round(sum(residuals), 10) + 0.0
sse = sum(e * e for e in residuals)
y_hat_31 = b0 + b1 * 31
y_hat_10 = b0 + b1 * 10  # ngoại suy ngoài khoảng [24, 34]

print(f"n = {n}, sum_x = {sum_x}, sum_y = {sum_y}, sum_x2 = {sum_x2}, sum_y2 = {sum_y2}, sum_xy = {sum_xy}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"Fitted line: y_hat = {b0:.4f} + {b1:.4f}*x")
print(f"sum(e) = {sum_e:.6f}, SSE = {sse:.4f}")
print(f"Prediction at x = 31 C (interpolation): y_hat = {y_hat_31:.4f} cups")
print(f"Prediction at x = 10 C (extrapolation): y_hat = {y_hat_10:.4f} cups (negative cups!)")
lr = statistics.linear_regression(xs, ys)
print(f"stdlib check: slope = {lr.slope:.4f}, intercept = {lr.intercept:.4f}")</code></pre>
<div class="out">n = 6, sum_x = 174, sum_y = 342, sum_x2 = 5116, sum_y2 = 20138, sum_xy = 10130
x_bar = 29.0000, y_bar = 57.0000
Sxx = 70.0000, Sxy = 212.0000, Syy = 644.0000
b1 = 3.0286, b0 = -30.8286
Fitted line: y_hat = -30.8286 + 3.0286*x
sum(e) = 0.000000, SSE = 1.9429
Prediction at x = 31 C (interpolation): y_hat = 63.0571 cups
Prediction at x = 10 C (extrapolation): y_hat = -0.5429 cups (negative cups!)
stdlib check: slope = 3.0286, intercept = -30.8286</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Empirical model (mô hình thực nghiệm)</span><span class="v">Phương trình xây dựng từ dữ liệu quan sát (không phải định luật vật lý thuần), có giá trị trong khoảng dữ liệu đã đo.</span></div>
<div class="kv"><span class="k">Simple linear regression (hồi quy tuyến tính đơn)</span><span class="v">Mô hình Y = β₀ + β₁x + ε biểu diễn một biến đáp ứng Y tuyến tính theo một biến dự báo x cộng sai số ngẫu nhiên ε.</span></div>
<div class="kv"><span class="k">Method of least squares (phương pháp bình phương tối thiểu — OLS)</span><span class="v">Chọn β̂₀, β̂₁ sao cho tổng bình phương sai số SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² đạt giá trị nhỏ nhất.</span></div>
<div class="kv"><span class="k">Corrected sums S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> (tổng hiệu chỉnh)</span><span class="v">Ba viên gạch tính nhanh: Σx² − (Σx)²/n, Σxy − (Σx)(Σy)/n và Σy² − (Σy)²/n.</span></div>
<div class="kv"><span class="k">Slope (β̂₁) &amp; y-intercept (β̂₀) (hệ số góc &amp; tung độ gốc)</span><span class="v">β̂₁ = S<sub>xy</sub>/S<sub>xx</sub> (mức đổi dự báo của Y khi x tăng 1 đơn vị); β̂₀ = ȳ − β̂₁x̄ (đường luôn đi qua (x̄, ȳ)).</span></div>
<div class="kv"><span class="k">Fitted value (ŷᵢ — giá trị khớp / dự báo)</span><span class="v">Giá trị trung bình dự báo trên đường hồi quy tại xᵢ: ŷᵢ = β̂₀ + β̂₁xᵢ.</span></div>
<div class="kv"><span class="k">Residual (eᵢ — phần dư)</span><span class="v">Chênh lệch thực tế trừ dự báo: eᵢ = yᵢ − ŷᵢ. Dưới OLS luôn thoả Σeᵢ = 0 và Σxᵢeᵢ = 0.</span></div>
<div class="kv"><span class="k">Interpolation vs. Extrapolation (nội suy vs ngoại suy)</span><span class="v">Dự báo trong [x<sub>min</sub>, x<sub>max</sub>] (an toàn nếu thẳng) đối lập dự báo ngoài [x<sub>min</sub>, x<sub>max</sub>] (nguy hiểm — xu hướng hay cong/bão hoà!).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Mô hình thực nghiệm (Montgomery 11.1–11.2):</strong> Y = β₀ + β₁x + ε gồm đường trung bình thật E(Y | x) = β₀ + β₁x cộng sai số ngẫu nhiên ε (kỳ vọng 0, phương sai đều σ², không tương quan; thêm phân phối chuẩn cho suy luận); x và Y dùng đơn vị khác nhau thoải mái.</li>
<li><strong>Vì sao bình phương tối thiểu:</strong> tổng sai lệch thô Σeᵢ tự triệt tiêu về 0 ở vô số đường sai; cực tiểu hoá <strong>tổng bình phương sai số</strong> SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² tạo đáy parabol trơn cho nghiệm đóng duy nhất từ hai phương trình chuẩn.</li>
<li><strong>Công thức tính nhanh bằng tay:</strong> tính S<sub>xx</sub> = Σxᵢ² − (Σxᵢ)²/n (&gt; 0), S<sub>xy</sub> = Σxᵢyᵢ − (Σxᵢ)(Σyᵢ)/n (âm dương đều được), S<sub>yy</sub> = Σyᵢ² − (Σyᵢ)²/n (≥ 0) ⇒ <strong>β̂₁ = S<sub>xy</sub> / S<sub>xx</sub></strong> và <strong>β̂₀ = ȳ − β̂₁x̄</strong> (tuyệt đối không chia S<sub>yy</sub> hay đảo x̄, ȳ!).</li>
<li><strong>Hai phép tự kiểm mạnh nhất:</strong> đường OLS LUÔN đi qua điểm trọng tâm (x̄, ȳ), và các phần dư eᵢ = yᵢ − ŷᵢ (thực tế trừ dự báo!) LUÔN thoả <strong>Σeᵢ = 0</strong> và <strong>Σxᵢeᵢ = 0</strong>.</li>
<li><strong>Diễn giải hệ số:</strong> β̂₁ là mức thay đổi dự báo của Y khi x tăng 1 đơn vị; β̂₀ là Y dự báo tại x = 0 (thường không có nghĩa vật lý khi 0 nằm ngoài miền dữ liệu — nhưng vẫn phải giữ trong phương trình!).</li>
<li><strong>Tôn trọng miền dữ liệu:</strong> nội suy trong [x<sub>min</sub>, x<sub>max</sub>], cảnh giác ngoại suy ngoài miền đo, cẩn thận điểm ngoại lai đòn bẩy cao và bẫy ghi "slope trước, intercept sau" của đề FE!</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thống về mô hình thực nghiệm, khớp bình phương tối thiểu và kiểm tra phần dư.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Giáo trình mở miễn phí — Chương 12 giải thích kỹ phương trình tuyến tính, scatter plot, đường bình phương tối thiểu và ngoại suy.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chuẩn Python 3 — statistics.linear_regression</span><span class="lc-sub">Tài liệu chính thức của hàm tính hệ số góc và tung độ gốc bình phương tối thiểu có sẵn từ Python 3.10+.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Học sâu: Giả định và chẩn đoán phần dư (Statistics &amp; Data Science 6.3)</span><span class="lc-sub">Cách nhà khoa học dữ liệu phát hiện phi tuyến, phương sai không đều và điểm đòn bẩy cao trên dữ liệu thật.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thi MAS291 PT &amp; FE thật</span><span class="lc-sub">Đề trắc nghiệm bấm giờ phủ các dạng tính Sxx/Sxy, tìm đường hồi quy, phần dư, diễn giải hệ số góc và bẫy bình phương tối thiểu.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — Properties of the least-squares estimators: σ̂², standard errors and R²|||10.4 — Tính chất các ước lượng bình phương tối thiểu: σ̂², sai số chuẩn và R²",
      slug: "mas291-d10-4-tinh-chat-uoc-luong",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Ước lượng phương sai sai số σ̂² = SS_E/(n − 2), tính chất không chệch và sai số chuẩn se(β̂₁), se(β̂₀), hệ số xác định R² và cách đọc bảng hồi quy SUMMARY OUTPUT của Excel.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 10 · Lesson 10.4 · Montgomery section 11.3 (+ 11.2, 11.4, 11.7–11.8) — Properties of Least-Squares Estimators, σ̂², Standard Errors &amp; R² · FLM session 53</span>
<h2>How trustworthy is your fitted line? Error variance σ̂², standard errors se(β̂₁) &amp; se(β̂₀), R², and reading Excel SUMMARY OUTPUT</h2>
<p class="lead">In <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">lesson 10.3</a>, you learned how to fit one least-squares straight line <strong>ŷ = β̂₀ + β̂₁x</strong> from a sample of n data pairs. Now comes the crucial engineering question: <strong>how much can you trust that slope and intercept?</strong> If you repeated the experiment tomorrow with fresh random noise, β̂₁ and β̂₀ would wiggle! This lesson unpacks the statistical properties of least-squares estimators (Montgomery section 11.3, plus error variance σ̂² from 11.2 and R² from 11.4/11.7–11.8): how to compute the shortcut error sum of squares <strong>SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub></strong>, why <strong>σ̂² = SS<sub>E</sub> / (n − 2)</strong> divides by <strong>n − 2</strong> instead of n − 1, how <strong>se(β̂₁)</strong> and <strong>se(β̂₀)</strong> measure estimator precision and guide experiment design, what the <strong>coefficient of determination R² = 1 − SS<sub>E</sub> / SS<sub>T</sub></strong> truly tells you (and how it gets abused), and how to read — and reconstruct missing cells in — <strong>Excel's Regression SUMMARY OUTPUT</strong>.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>11.3 Properties of the Least-Squares Estimators</strong>, together with error variance estimation <strong>σ̂²</strong> (end of section <strong>11.2</strong>) and sum-of-squares decomposition / <strong>R²</strong> (sections <strong>11.4 &amp; 11.7–11.8</strong>) — FLM <strong>session 53</strong> (within the Chapter 11 block B51–56, CLO9; Chapter 10 on the website). Prerequisites already covered: sample variance with n − 1 in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a>, unbiasedness and standard error in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">lesson 6.3</a>, and S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>, β̂₁, β̂₀, eᵢ in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">lesson 10.3</a>. You can glance at the short summary video in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-suy-luan-hoi-quy">lesson 10.2</a> — this lesson dives much deeper with Monte Carlo proofs, full hand derivations, Excel output dissection, and real PT3/FE traps. Next: t-tests, ANOVA F-test, and confidence intervals on β₁ ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">lesson 10.5</a>; correlation r ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">lesson 10.6</a>.</div>

<h3>0. Read the symbols and exam keywords before the lesson</h3>
<p>Every formula in this lesson connects straight back to S<sub>xx</sub>, S<sub>xy</sub>, and S<sub>yy</sub> from lesson 10.3. Read each new symbol aloud once so it clicks instantly when you see it on an exam sheet or inside an Excel printout.</p>
<div class="kv-grid">
<div class="kv"><span class="k">SS<sub>T</sub> (Total Sum of Squares)</span><span class="v">SS<sub>T</sub> = S<sub>yy</sub> = Σ(yᵢ − ȳ)² — the total variation of Y around its flat mean ȳ before using x at all.</span></div>
<div class="kv"><span class="k">SS<sub>R</sub> (Regression Sum of Squares)</span><span class="v">SS<sub>R</sub> = Σ(ŷᵢ − ȳ)² = β̂₁·S<sub>xy</sub> — the part of Y's variation <strong>explained</strong> by the straight line.</span></div>
<div class="kv"><span class="k">SS<sub>E</sub> (Error / Residual Sum of Squares)</span><span class="v">SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² = Σeᵢ² = S<sub>yy</sub> − β̂₁·S<sub>xy</sub> — the leftover <strong>unexplained</strong> variation around the line.</span></div>
<div class="kv"><span class="k">σ̂² = MS<sub>E</sub> (read "sigma-hat squared")</span><span class="v">Unbiased estimate of the error variance σ²: <strong>σ̂² = SS<sub>E</sub> / (n − 2)</strong>. Called <em>Residual MS</em> in Excel's ANOVA table.</span></div>
<div class="kv"><span class="k">σ̂ (read "sigma-hat", also written s)</span><span class="v"><strong>Standard error of the estimate</strong> (residual standard error): <strong>σ̂ = √σ̂²</strong>, in the exact units of Y. Called <em>Standard Error</em> in Excel's top box!</span></div>
<div class="kv"><span class="k">se(β̂₁), se(β̂₀) (estimated standard errors)</span><span class="v">Estimated sampling standard deviations of the slope and intercept: <strong>se(β̂₁) = √(σ̂² / S<sub>xx</sub>)</strong> and <strong>se(β̂₀) = √(σ̂²·(1/n + x̄²/S<sub>xx</sub>))</strong>.</span></div>
<div class="kv"><span class="k">R² (Coefficient of Determination)</span><span class="v"><strong>R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub></strong> — fraction of Y's total variation explained by linear regression on x (always between 0 and 1).</span></div>
<div class="kv"><span class="k">df = n − 2 (degrees of freedom)</span><span class="v">Degrees of freedom for σ̂² and for all t-distributions in simple linear regression — 2 lost because we estimated both β̂₀ and β̂₁.</span></div>
</div>
<p>English phrases in real PT3 and FE exam prompts that immediately signal this lesson:</p>
<table>
<thead><tr><th>Keyword in the exam prompt</th><th>Meaning</th><th>Exact formula / action</th></tr></thead>
<tbody>
<tr><td>"error sum of squares" / "residual sum of squares"</td><td>find SS<sub>E</sub></td><td>SS<sub>E</sub> = S<sub>yy</sub> − β̂₁·S<sub>xy</sub> (or Σeᵢ²)</td></tr>
<tr><td>"estimated error variance" / "residual mean square MS<sub>E</sub>"</td><td>find σ̂²</td><td>σ̂² = SS<sub>E</sub> / (n − 2) — ALWAYS divide by <strong>n − 2</strong>!</td></tr>
<tr><td>"standard error of estimate" / Excel top "Standard Error"</td><td>find σ̂ (not σ̂², not se(β̂₁)!)</td><td>σ̂ = √(SS<sub>E</sub> / (n − 2)) = √MS<sub>E</sub></td></tr>
<tr><td>"standard error of the slope se(β̂₁)"</td><td>precision of β̂₁</td><td>se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub></td></tr>
<tr><td>"standard error of the intercept se(β̂₀)"</td><td>precision of β̂₀</td><td>se(β̂₀) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>))</td></tr>
<tr><td>"total corrected sum of squares" + "correlation coefficient r"</td><td>find SS<sub>R</sub> or SS<sub>E</sub> from R² = r²</td><td>R² = r² ⇒ SS<sub>R</sub> = R²·SS<sub>T</sub> and SS<sub>E</sub> = (1 − R²)·SS<sub>T</sub></td></tr>
<tr><td>"unbiased estimator" / "degrees of freedom" of β̂₀, β̂₁</td><td>Montgomery 11.3 theory check</td><td>Both unbiased; t-distribution after scaling by se has <strong>df = n − 2</strong></td></tr>
<tr><td>"SUMMARY OUTPUT" with missing entries</td><td>Excel regression printout</td><td>Use df, SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>, MS = SS/df, σ̂ = √MS<sub>E</sub>, R² = SS<sub>R</sub>/SS<sub>T</sub></td></tr>
</tbody>
</table>

<h3>1. Estimating error variance σ̂² from SS<sub>E</sub> — and why we divide by n − 2</h3>
<p>Recall our regression model from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">lesson 10.3</a>: <strong>Y = β₀ + β₁x + ε</strong>, where the random noise ε has mean 0 and unknown constant variance <strong>σ²</strong>. Before we can measure how uncertain our fitted slope β̂₁ and intercept β̂₀ are, we first need an estimate of how noisy the data scatter around the line — that is, an estimate of <strong>σ²</strong>.</p>
<p>In lesson 10.3, we computed the error sum of squares by squaring every single residual one by one: <strong>SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² = Σeᵢ²</strong>. That works great for n = 5, but when n = 25 or when the exam only hands you S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> without raw data, computing residuals one by one is slow or impossible! Algebra gives us a lightning-fast shortcut (Montgomery section 11.2):</p>
<div class="formula"><span class="lbl">Error sum of squares — shortcut formula (Montgomery, section 11.2)</span>SS<sub>E</sub> = Σ<sub>i=1..n</sub> (yᵢ − ŷᵢ)² = S<sub>yy</sub> − β̂₁·S<sub>xy</sub> = S<sub>yy</sub> − (S<sub>xy</sub>)² / S<sub>xx</sub></div>
<p><strong>Intuition — why does S<sub>yy</sub> − β̂₁·S<sub>xy</sub> equal Σeᵢ²?</strong> S<sub>yy</sub> is the total squared vertical spread of yᵢ around the flat mean ȳ. When you tilt the line to slope β̂₁ = S<sub>xy</sub> / S<sub>xx</sub>, the amount of variation captured by the line is β̂₁·S<sub>xy</sub> = (S<sub>xy</sub>)² / S<sub>xx</sub> (which is always ≥ 0 because S<sub>xx</sub> &gt; 0 and (S<sub>xy</sub>)² ≥ 0!). Subtracting what the line captured from the total leaves <em>precisely</em> the leftover squared residuals SS<sub>E</sub>! Bonus tip: using <strong>S<sub>yy</sub> − (S<sub>xy</sub>)² / S<sub>xx</sub></strong> prevents intermediate rounding error if β̂₁ is a repeating decimal.</p>
<p>Now, how do we turn the sum of squared residuals SS<sub>E</sub> into an <strong>unbiased estimator of σ²</strong>? Divide by <strong>n − 2</strong>:</p>
<div class="formula"><span class="lbl">Unbiased estimator of error variance σ² &amp; residual standard error (Montgomery 11.2–11.3)</span>σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) &nbsp;&nbsp;(requires n ≥ 3)<br>Residual standard error (standard error of estimate): σ̂ = √σ̂² = √(SS<sub>E</sub> / (n − 2))</div>
<p><strong>Intuition — WHY divide by n − 2 instead of n or n − 1?</strong></p>
<ul>
<li><strong>Remember single-sample variance (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">lesson 5.3</a>):</strong> When estimating one mean x̄ from n numbers, the deviations satisfy 1 constraint Σ(xᵢ − x̄) = 0, so s² = Σ(xᵢ − x̄)² / (n − 1) loses <strong>1 degree of freedom</strong>. If n = 1, one point sits right on its own mean ⇒ deviation is 0 and you have 1 − 1 = 0 information about spread!</li>
<li><strong>Now step up to a straight line (2 parameters):</strong> To fit ŷ = β̂₀ + β̂₁x, we used the data to estimate <strong>TWO parameters</strong> (β̂₀ and β̂₁). That imposes <strong>TWO exact linear constraints</strong> on the residuals (proved in lesson 10.3): <strong>Σeᵢ = 0</strong> and <strong>Σxᵢeᵢ = 0</strong>. Once n − 2 residuals are chosen, the last 2 residuals are mathematically locked!</li>
<li><strong>Everyday picture (two nails on a board):</strong> Plot any <strong>n = 2</strong> points on graph paper. A straight ruler connects ANY two points with <em>zero</em> error — e₁ = 0, e₂ = 0, SS<sub>E</sub> = 0, even if the true noise σ² is massive! Two points give you <strong>2 − 2 = 0 degrees of freedom</strong> to judge scatter around a line. Only from the <strong>3rd point onward (n ≥ 3)</strong> can points even begin to miss the line!</li>
<li><strong>Exact math fact (Montgomery 11.2):</strong> It can be proved that <strong>E(SS<sub>E</sub>) = (n − 2)·σ²</strong>. Therefore <strong>E(σ̂²) = E(SS<sub>E</sub> / (n − 2)) = σ²</strong> — unbiased! If you mistakenly divide by n − 1 or n, your average estimate is biased low by a factor of (n − 2)/(n − 1) or (n − 2)/n. You will watch our Python Monte Carlo simulation in section 🐍 prove this visually across 4,000 samples!</li>
</ul>
<p><strong>What does σ̂ mean in plain words?</strong> σ̂ has the <strong>exact same units as Y</strong> (points, MB, milliseconds, USD). It measures the <strong>typical vertical distance</strong> between observed data points yᵢ and the fitted line ŷᵢ. Roughly speaking, under normal errors, most observations lie within about ±2σ̂ vertically of the line. Smaller σ̂ ⇒ tighter cloud around the line ⇒ sharper predictions!</p>
<p><strong>What if…?</strong> (a) What if all n points fall dead-on a straight line? Then eᵢ = 0 for every point ⇒ SS<sub>E</sub> = 0 ⇒ σ̂² = 0 and σ̂ = 0 (zero noise!). (b) What if you collect 4× more data (say n = 10 → n = 40) from the same noisy process with true σ = 5 ms? Does σ̂ shrink toward 0? <strong>NO!</strong> Both SS<sub>E</sub> and (n − 2) grow roughly 4×, so σ̂ stays near the true σ = 5 ms — taking more data does not erase real-world noise, it only stabilizes your estimate of σ and shrinks the standard errors se(β̂₁) and se(β̂₀) in Section 2!</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — dividing SS<sub>E</sub> by n − 1 instead of n − 2, or mixing up σ̂² and σ̂!</strong> After five chapters of dividing by n − 1 for single-sample variance s², muscle memory will tempt you to compute SS<sub>E</sub> / (n − 1). In simple linear regression, the denominator is ALWAYS <strong>n − 2</strong> (two parameters β̂₀ and β̂₁ estimated!). Second, read the question's exact words: <em>"estimated error variance"</em> or <em>"MS<sub>E</sub>"</em> asks for <strong>σ̂²</strong> (squared units), whereas <em>"standard error of the estimate"</em> or Excel's top <em>"Standard Error"</em> asks for <strong>σ̂ = √σ̂²</strong> (original units of Y). Exam decoys almost always include BOTH numbers!</p></div>

<h3>2. Properties of β̂₁ and β̂₀ — unbiasedness, variances, and standard errors</h3>
<p>Remember a big idea from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">lesson 6.3</a>: any formula computed from random sample data is itself a <strong>random variable</strong> with its own sampling distribution. In simple linear regression, the xᵢ values are treated as fixed inputs while Yᵢ = β₀ + β₁xᵢ + εᵢ is random. Because β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = Σ[(xᵢ − x̄) / S<sub>xx</sub>]·Yᵢ and β̂₀ = ȳ − β̂₁x̄ are <strong>linear combinations of the random variables Y₁, …, Y<sub>n</sub></strong>, Montgomery section 11.3 derives their exact mean, variance, covariance, and distribution:</p>
<div class="formula"><span class="lbl">Exact properties of least-squares estimators (Montgomery, section 11.3)</span>Unbiasedness (needs E(ε) = 0): &nbsp; E(β̂₁) = β₁ &nbsp;&nbsp;and&nbsp;&nbsp; E(β̂₀) = β₀<br>True variances (needs constant V(ε) = σ² &amp; uncorrelated errors):<br>V(β̂₁) = σ² / S<sub>xx</sub> &nbsp;&nbsp;&nbsp;&nbsp; V(β̂₀) = σ² · (1/n + x̄² / S<sub>xx</sub>)<br>Covariance: &nbsp; Cov(β̂₀, β̂₁) = −x̄ · σ² / S<sub>xx</sub></div>
<p>In real life, the true noise variance σ² is unknown, so we plug in our unbiased estimate <strong>σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2)</strong> and take the square root to get the <strong>estimated standard errors</strong>:</p>
<div class="formula"><span class="lbl">Estimated standard errors of β̂₁ and β̂₀ (Montgomery, section 11.3)</span>se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub><br>se(β̂₀) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>)) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>)</div>
<p><strong>Sampling distributions when errors are normal (ε ~ N(0, σ²)):</strong></p>
<ul>
<li>Because a linear combination of independent normal variables is still normal, <strong>β̂₁ ~ N(β₁, σ² / S<sub>xx</sub>)</strong> and <strong>β̂₀ ~ N(β₀, σ²·(1/n + x̄² / S<sub>xx</sub>))</strong>.</li>
<li>When we replace unknown σ by σ̂ (which has df = n − 2), the standardized ratios <strong>(β̂₁ − β₁) / se(β̂₁)</strong> and <strong>(β̂₀ − β₀) / se(β̂₀)</strong> follow <strong>Student's t-distribution with df = n − 2</strong>! (We will put this directly to work for hypothesis tests and confidence intervals in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">lesson 10.5</a>. Note for FE exams: some FE conceptual questions abbreviate this statement as "the estimated intercept/slope follows a t-distribution with df = n − 2" — the trap option says <strong>df = n − 1</strong>!)</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Unbiased</span><span class="lz-v">E(β̂₁) = β₁, E(β̂₀) = β₀, and E(σ̂²) = σ². Across repeated experiments, the estimates center right on the true parameters with zero systematic drift.</span></div>
<div class="lz-layer"><span class="lz-k">Slope SE</span><span class="lz-v"><strong>se(β̂₁) = σ̂ / √S<sub>xx</sub></strong> — shrinks when noise σ̂ is small OR when the predictor values xᵢ are spread widely (large S<sub>xx</sub>).</span></div>
<div class="lz-layer"><span class="lz-k">Intercept SE</span><span class="lz-v"><strong>se(β̂₀) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>)</strong> — smallest when x̄ = 0 (equals σ̂ / √n); grows larger as x̄ moves farther from 0!</span></div>
<div class="lz-layer"><span class="lz-k">Covariance</span><span class="lz-v"><strong>Cov(β̂₀, β̂₁) = −x̄·σ² / S<sub>xx</sub></strong> — because every fitted line pivots through (x̄, ȳ), when x̄ &gt; 0 tilting the slope UP automatically pushes the y-intercept DOWN!</span></div>
<div class="lz-layer"><span class="lz-k">Distribution</span><span class="lz-v">Under normal errors ε ~ N(0, σ²), both (β̂₁ − β₁)/se(β̂₁) and (β̂₀ − β₀)/se(β̂₀) follow <strong>t<sub>n−2</sub></strong> — the exact engine behind lesson 10.5.</span></div>
</div>
<p><strong>Intuition &amp; a hidden engineering-design superpower!</strong> Look closely at the two standard-error formulas — they are not just formulas to memorize; they tell you how to design better experiments:</p>
<ul>
<li><strong>Everyday analogy for se(β̂₁) = σ̂ / √S<sub>xx</sub> (balancing a ruler on two pins):</strong> Imagine pinning a 1-meter wooden ruler onto a corkboard using two thumbtacks placed only 2 cm apart (<strong>S<sub>xx</sub> tiny</strong>). Even a 1 mm jiggle in one pin swings the far end of the ruler wildly — you can barely tell what angle (slope) the ruler has (<strong>se(β̂₁) huge</strong>)! Now move the two thumbtacks 80 cm apart (<strong>S<sub>xx</sub> huge</strong>). The same 1 mm jiggle barely changes the ruler's angle at all (<strong>se(β̂₁) tiny</strong>)!</li>
<li><strong>Engineering takeaway:</strong> If your team only has budget for n = 10 load tests on an API (or 10 lab measurements) and you want the most accurate estimate of slope β₁, <strong>spread your test inputs xᵢ across the full safe linear operating range</strong> rather than clustering them in a narrow band! (Keep some points in the middle too so you can check whether the trend really stays straight.)</li>
<li><strong>Everyday analogy for se(β̂₀) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>) (the lever arm back to x = 0):</strong> Remember the line always pivots around (x̄, ȳ). If your data are centered at x̄ = 0, then x̄² / S<sub>xx</sub> = 0 and se(β̂₀) = σ̂ / √n — pure average precision. But if your data sit far away from 0 (say x̄ = 150 concurrent users with narrow spread S<sub>xx</sub>), even a tiny wobble in slope gets multiplied by a lever arm of 150 units all the way back to x = 0, inflating se(β̂₀)!</li>
</ul>
<p><strong>What if…?</strong> (a) What if you double the spacing of every xᵢ around x̄ (keeping n and σ̂ identical)? Then S<sub>xx</sub> increases by <strong>2² = 4×</strong>, so se(β̂₁) = σ̂ / √S<sub>xx</sub> gets cut cleanly in <strong>half</strong> (you will watch Python verify 1.2649 → 0.6325 → 0.3162 in section 🐍!). (b) What if you shift all x values by subtracting x̄ (centering x so new x̄ = 0)? The slope β̂₁ and se(β̂₁) do NOT change at all, Cov(β̂₀, β̂₁) becomes 0, and the new intercept is simply ȳ with minimal standard error σ̂ / √n!</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — three algebraic slips inside se(β̂₁) and se(β̂₀) that create exam decoys!</strong> (1) <strong>Forgetting the square root on S<sub>xx</sub>:</strong> writing σ̂ / S<sub>xx</sub> instead of <strong>σ̂ / √S<sub>xx</sub></strong> (if S<sub>xx</sub> = 58, that makes your answer 7.6× too small!). (2) <strong>Mixing up σ̂ and σ̂²:</strong> putting σ̂ (already square-rooted) inside √(σ̂ / S<sub>xx</sub>), OR putting σ̂² outside the root! Memorize BOTH clean forms so they never clash: <strong>√(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub></strong>. (3) <strong>Forgetting to square x̄</strong> inside se(β̂₀) — writing (1/n + x̄ / S<sub>xx</sub>) instead of <strong>(1/n + x̄² / S<sub>xx</sub>)</strong>, or forgetting the outer square root (which gives V̂(β̂₀) instead of se(β̂₀)!).</p></div>

<h3>3. Variance decomposition (SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>) and the coefficient of determination R²</h3>
<p>Suppose you have to predict an FPTU student's MAS291 quiz score yᵢ <em>blindfolded</em> — without knowing how many hours xᵢ they studied. Your safest constant guess for every student is the sample mean <strong>ȳ</strong>. How bad is that blind guess? The total squared prediction error of the flat line y = ȳ is <strong>SS<sub>T</sub> = Σ(yᵢ − ȳ)² = S<sub>yy</sub></strong> (the <strong>Total Sum of Squares</strong>).</p>
<p>Now take off the blindfold and use the regression line <strong>ŷᵢ = β̂₀ + β̂₁xᵢ</strong>. For every single data point i, the total vertical gap from the flat mean (yᵢ − ȳ) splits into two intuitive pieces:</p>
<p><strong>(yᵢ − ȳ) = (ŷᵢ − ȳ) + (yᵢ − ŷᵢ)</strong> &nbsp;— i.e., <em>Total deviation = Deviation explained by moving from ȳ to the line + Leftover unexplained residual eᵢ</em>.</p>
<p>Square both sides and sum over i = 1..n. Thanks to the two OLS identities Σeᵢ = 0 and Σxᵢeᵢ = 0 from lesson 10.3, the cross-product term 2·Σ(ŷᵢ − ȳ)(yᵢ − ŷᵢ) vanishes identically to <strong>0</strong>! What survives is one of the cleanest equations in all of statistics (Montgomery section 11.4):</p>
<div class="formula"><span class="lbl">Sum-of-squares (ANOVA) decomposition (Montgomery, section 11.4)</span>SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub><br>SS<sub>T</sub> = S<sub>yy</sub> = Σ(yᵢ − ȳ)² &nbsp;&nbsp;(Total variation, df = n − 1)<br>SS<sub>R</sub> = Σ(ŷᵢ − ȳ)² = β̂₁·S<sub>xy</sub> &nbsp;&nbsp;(Explained by regression, df = 1)<br>SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² = S<sub>yy</sub> − β̂₁·S<sub>xy</sub> &nbsp;&nbsp;(Unexplained error, df = n − 2)</div>
<p>Think of <strong>SS<sub>T</sub></strong> as a 100% pie representing all the variation in Y. The regression line slices that pie into two positive chunks: <strong>SS<sub>R</sub></strong> (the slice our linear model explains) and <strong>SS<sub>E</sub></strong> (the slice still left unexplained as noise). Naturally, the next question is: <strong>what fraction of the pie did our line explain?</strong> That fraction is the <strong>coefficient of determination R²</strong> (Montgomery sections 11.7–11.8):</p>
<div class="formula"><span class="lbl">Coefficient of determination R² (Montgomery, sections 11.7–11.8)</span>R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub><br>Always satisfies: 0 ≤ R² ≤ 1 &nbsp;&nbsp;(and in simple linear regression, R² = r²)</div>
<p><strong>Plain-English interpretation (exact phrasing used on exams!):</strong> If <strong>R² = 0.8929</strong>, we say: <em>"89.29% of the total variation in Y is explained by the simple linear regression model on x (and the remaining 10.71% is due to other factors and random variation)."</em></p>
<ul>
<li><strong>R² = 1 (100%):</strong> SS<sub>E</sub> = 0 — every single point sits perfectly on the straight line (zero residuals).</li>
<li><strong>R² = 0 (0%):</strong> SS<sub>R</sub> = 0 (meaning β̂₁ = 0) — the regression line is completely flat at ȳ; knowing x explains 0% of Y's linear variability.</li>
<li><strong>Quick bridge to correlation r (covered in full in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">lesson 10.6</a>):</strong> In <em>simple</em> linear regression (one predictor x), <strong>R² equals r²</strong> — the square of the sample correlation coefficient r! Because r is squared, R² is ALWAYS non-negative even when the slope is negative (for instance, r = −0.8 ⇒ R² = (−0.8)² = +0.64). Watch for FE exams that give you SS<sub>T</sub> and r and ask for SS<sub>R</sub>: you MUST square r first (<strong>SS<sub>R</sub> = r²·SS<sub>T</sub></strong>, NOT r·SS<sub>T</sub>)!</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Start from 10.3</span><span class="lz-d">Grab n, x̄, S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> and β̂₁ = S<sub>xy</sub> / S<sub>xx</sub>. Note SS<sub>T</sub> = S<sub>yy</sub>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Split SS<sub>T</sub></span><span class="lz-d">SS<sub>R</sub> = β̂₁·S<sub>xy</sub> (≥ 0) and SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> (≥ 0). Check SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub>!</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Find σ̂² &amp; σ̂</span><span class="lz-d">Divide by <strong>n − 2</strong>: σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2), then σ̂ = √σ̂².</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Slope &amp; Int. SE</span><span class="lz-d">se(β̂₁) = σ̂ / √S<sub>xx</sub>; &nbsp; se(β̂₀) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>).</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Compute R²</span><span class="lz-d">R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub>. Sanity check: 0 ≤ R² ≤ 1!</span></div>
</div>
<p><strong>Adversarial / Misuse angle — four ways R² gets weaponized or misread in reports and slide decks:</strong></p>
<ul>
<li><strong>High R² does NOT mean a straight line is the right shape!</strong> A smooth curved relationship (say y = x² over x = 1..10) can score R² ≈ 0.95 with a straight line while having blatantly curved residuals — and Francis Anscombe proved in 1973 (Anscombe's quartet, explored in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">lesson 10.6</a>) that four wildly different datasets can share the exact same line and R²! Always plot the residuals.</li>
<li><strong>High R² does NOT prove causation!</strong> Two variables that both trend upward over time (like annual global internet traffic and global coffee consumption) can produce R² &gt; 0.90 purely from a shared time trend.</li>
<li><strong>"Range stretching" inflates R² without improving accuracy:</strong> Widening the range of x increases SS<sub>T</sub> while leaving the noise σ̂ unchanged — so R² shoots upward even though your actual prediction error ±σ̂ did NOT shrink by a single unit! That is why engineers ALWAYS inspect <strong>σ̂ (in real units)</strong> alongside R².</li>
<li><strong>Adding junk predictors in multiple regression:</strong> In multi-variable models (outside MAS291, previewed in ★), throwing in completely random noise columns NEVER decreases R² — it only pushes R² artificially up toward 1! That is why Excel prints <strong>Adjusted R Square</strong> right underneath R Square.</li>
</ul>

<h3>4. Reading Excel's Regression SUMMARY OUTPUT — every box, every cell</h3>
<p>Both the MAS291 Final Exam (which routinely gives a partial Excel <code>SUMMARY OUTPUT</code> with missing blanks!) and your MAS291 <strong>Computer Project</strong> (Excel Data Analysis ToolPak → Regression) use the exact three-block layout below. Once you see how the three blocks wire into each other, you can read any Excel printout in 15 seconds — and fill in any blank cell an exam hides!</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Block 1 — Regression Statistics (Overall fit &amp; noise size)</div><div class="lz-nsub">Gives <code>Multiple R</code> (= |r| = √R²), <code>R Square</code> (= R²), <code>Adjusted R Square</code>, <code>Standard Error</code> (= <strong>σ̂ = √MS<sub>E</sub></strong>, NOT se(β̂₁)!), and <code>Observations</code> (= n).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Block 2 — ANOVA Table (Decomposition of variance &amp; df)</div><div class="lz-nsub">Rows <code>Regression</code> (df = 1, SS<sub>R</sub>, MS<sub>R</sub>, F), <code>Residual</code> (df = n − 2, SS<sub>E</sub>, <strong>MS<sub>E</sub> = σ̂²</strong>), and <code>Total</code> (df = n − 1, SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>). Every cell in Block 1 comes straight from Block 2!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Block 3 — Coefficients Table (Line equation &amp; estimator precision)</div><div class="lz-nsub">Row <code>Intercept</code> gives β̂₀ and <strong>se(β̂₀)</strong>; Row <code>X Variable 1</code> gives β̂₁ and <strong>se(β̂₁)</strong>. The columns <code>t Stat</code> (= Coeff / SE), <code>P-value</code>, and <code>Lower/Upper 95%</code> test H₀: β = 0 (covered in full in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">lesson 10.5</a>).</div></div></div>
</div>
<p>Here is the complete cell-by-cell cheat sheet translating Excel's labels into Montgomery's exact notation:</p>
<table>
<thead><tr><th>Excel block &amp; label</th><th>Montgomery symbol</th><th>Formula / relationship to other cells</th></tr></thead>
<tbody>
<tr><td><strong>Regression Statistics → Multiple R</strong></td><td>|r| = √R²</td><td>Always ≥ 0! To get the sign of r, check the sign of slope β̂₁ in Block 3!</td></tr>
<tr><td><strong>Regression Statistics → R Square</strong></td><td>R²</td><td>SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub></td></tr>
<tr><td><strong>Regression Statistics → Adjusted R Square</strong></td><td>R²<sub>adj</sub></td><td>1 − (1 − R²)·(n − 1)/(n − 2) (brief note in ★; not core MAS291 exam)</td></tr>
<tr><td><strong>Regression Statistics → Standard Error</strong></td><td>σ̂ (or s)</td><td>√(Residual MS) = √(SS<sub>E</sub> / (n − 2)) — vertical spread of residuals!</td></tr>
<tr><td><strong>Regression Statistics → Observations</strong></td><td>n</td><td>Sample size = Total df + 1 = Residual df + 2</td></tr>
<tr><td><strong>ANOVA → Regression (df, SS, MS)</strong></td><td>1, SS<sub>R</sub>, MS<sub>R</sub></td><td>df = 1 (simple regression); SS<sub>R</sub> = SS<sub>T</sub> − SS<sub>E</sub>; MS<sub>R</sub> = SS<sub>R</sub> / 1 = SS<sub>R</sub></td></tr>
<tr><td><strong>ANOVA → Residual (df, SS, MS)</strong></td><td>n − 2, SS<sub>E</sub>, MS<sub>E</sub></td><td>df = n − 2; SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub>; <strong>MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²</strong></td></tr>
<tr><td><strong>ANOVA → Total (df, SS)</strong></td><td>n − 1, SS<sub>T</sub></td><td>df = n − 1; SS<sub>T</sub> = S<sub>yy</sub> = SS<sub>R</sub> + SS<sub>E</sub></td></tr>
<tr><td><strong>ANOVA → F</strong> (preview of 10.5)</td><td>F₀</td><td>F₀ = MS<sub>R</sub> / MS<sub>E</sub> = (t Stat of slope)²</td></tr>
<tr><td><strong>Coefficients → Intercept (Coeff, SE)</strong></td><td>β̂₀, se(β̂₀)</td><td>β̂₀ = ȳ − β̂₁x̄; &nbsp; se(β̂₀) = √(MS<sub>E</sub>·(1/n + x̄²/S<sub>xx</sub>))</td></tr>
<tr><td><strong>Coefficients → X Variable 1 (Coeff, SE)</strong></td><td>β̂₁, se(β̂₁)</td><td>β̂₁ = S<sub>xy</sub> / S<sub>xx</sub>; &nbsp; se(β̂₁) = √(MS<sub>E</sub> / S<sub>xx</sub>); &nbsp; also t Stat = β̂₁ / se(β̂₁)</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — THREE different cells are labeled "Standard Error" in ONE Excel printout!</strong> This single wording quirk costs students points every semester: (1) <strong>Regression Statistics → Standard Error</strong> is <strong>σ̂ = √MS<sub>E</sub></strong> (noise around the line); (2) <strong>Coefficients → Intercept → Standard Error</strong> is <strong>se(β̂₀)</strong>; (3) <strong>Coefficients → X Variable 1 → Standard Error</strong> is <strong>se(β̂₁)</strong>. Always check WHICH block and WHICH row you are reading! Also watch out for <code>Multiple R</code>: Excel always prints a positive number even when the slope is negative (for example, if β̂₁ = −2.45 and Multiple R = 0.8944, then the correlation coefficient is r = <strong>−0.8944</strong>, NOT +0.8944!).</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Solve each step on paper first, then verify against the live Python script and real output right below it. Difficulty rises from continuing lesson 10.3's small dataset (Example 1), to an FE-style summary-statistics problem (Example 2), to reconstructing an entire Excel SUMMARY OUTPUT with missing cells (Example 3).</p>

<h4>Example 1 (Full chain from raw data — continuing lesson 10.3's study-hours dataset, n = 5)</h4>
<p><strong>Problem.</strong> Recall the five FPTU students from lesson 10.3 Example 1 (study hours x vs. quiz score y, synthetic data): (2, 52), (4, 60), (6, 71), (8, 78), (10, 89). From lesson 10.3 we already know n = 5, x̄ = 6, ȳ = 70, S<sub>xx</sub> = 40, S<sub>xy</sub> = 184, S<sub>yy</sub> = 850, β̂₁ = 4.6, and β̂₀ = 42.4. Compute: (a) SS<sub>R</sub> and SS<sub>E</sub> via the shortcut formula, and verify SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub>; (b) σ̂² and σ̂; (c) se(β̂₁) and se(β̂₀); (d) R² and interpret it in one sentence.</p>
<ul>
<li><strong>Recognize the pattern:</strong> given S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>, β̂₁, x̄, n ⇒ apply the 5-step Montgomery 11.2–11.4 pipeline.</li>
<li><strong>Step 1 — Sums of squares SS<sub>T</sub>, SS<sub>R</sub>, SS<sub>E</sub> (Part a):</strong><br>
SS<sub>T</sub> = S<sub>yy</sub> = <strong>850.0000</strong>.<br>
SS<sub>R</sub> = β̂₁ · S<sub>xy</sub> = 4.6 · 184 = <strong>846.4000</strong>.<br>
SS<sub>E</sub> = S<sub>yy</sub> − β̂₁ · S<sub>xy</sub> = 850 − 846.4 = <strong>3.6000</strong> (matches Σeᵢ² = 3.60 from lesson 10.3!).<br>
Check: SS<sub>R</sub> + SS<sub>E</sub> = 846.4 + 3.6 = 850.0 = SS<sub>T</sub> ✓.</li>
<li><strong>Step 2 — Error variance σ̂² and residual standard error σ̂ (Part b):</strong><br>
Degrees of freedom: df = n − 2 = 5 − 2 = <strong>3</strong>.<br>
σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = 3.6 / 3 = <strong>1.2000</strong> points².<br>
σ̂ = √1.2000 ≈ <strong>1.0954</strong> points.</li>
<li><strong>Step 3 — Estimated standard errors of slope and intercept (Part c):</strong><br>
se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = √(1.2 / 40) = √0.0300 ≈ <strong>0.1732</strong> points per hour.<br>
se(β̂₀) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>)) = √(1.2 · (1/5 + 6² / 40)) = √(1.2 · (0.2 + 0.9)) = √(1.2 · 1.1) = √1.3200 ≈ <strong>1.1489</strong> points.</li>
<li><strong>Step 4 — Coefficient of determination R² (Part d):</strong><br>
R² = SS<sub>R</sub> / SS<sub>T</sub> = 846.4 / 850 = 1 − 3.6 / 850 ≈ <strong>0.9958</strong> (99.58%).</li>
<li><strong>Conclusion in words:</strong> 99.58% of the variation in quiz scores is explained by the linear regression on study hours, with a typical residual scatter of only σ̂ ≈ 1.10 points around the line and a very tight slope precision of se(β̂₁) ≈ 0.1732 points/hour.</li>
</ul>
<pre><code class="language-python">import math
import statistics

# Example 1: Continuing the study-hours dataset from Lesson 10.3 (n = 5, synthetic data)
xs = [2, 4, 6, 8, 10]
ys = [52, 60, 71, 78, 89]
n = len(xs)

x_bar = statistics.mean(xs)
y_bar = statistics.mean(ys)

s_xx = sum((x - x_bar) ** 2 for x in xs)
s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
s_yy = sum((y - y_bar) ** 2 for y in ys)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar

# Sums of squares
ss_t = s_yy
ss_r = b1 * s_xy
ss_e_fast = s_yy - b1 * s_xy
ss_e_direct = sum((y - (b0 + b1 * x)) ** 2 for x, y in zip(xs, ys))

# Error variance estimate sigma_hat^2 and residual standard error sigma_hat
df = n - 2
sigma2_hat = ss_e_fast / df
sigma_hat = math.sqrt(sigma2_hat)

# Estimated standard errors of slope and intercept
se_b1 = math.sqrt(sigma2_hat / s_xx)
se_b0 = math.sqrt(sigma2_hat * (1 / n + (x_bar ** 2) / s_xx))

# Coefficient of determination R^2 and Adjusted R^2
r2 = ss_r / ss_t
r2_check = 1.0 - ss_e_fast / ss_t
adj_r2 = 1.0 - (1.0 - r2) * (n - 1) / (n - 2)
multiple_r = math.sqrt(r2)

print(f"n = {n}, df = n - 2 = {df}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = SST = {ss_t:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"SSR = {ss_r:.4f}, SSE (fast) = {ss_e_fast:.4f}, SSE (direct) = {ss_e_direct:.4f}")
print(f"Check SSR + SSE = {ss_r + ss_e_fast:.4f} == SST ({ss_t:.4f})")
print(f"sigma2_hat = MSE = {sigma2_hat:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"se(b1) = {se_b1:.4f}")
print(f"se(b0) = {se_b0:.4f}")
print(f"R^2 = {r2:.4f} (check 1 - SSE/SST = {r2_check:.4f}), Multiple R = {multiple_r:.4f}, Adj R^2 = {adj_r2:.4f}")</code></pre>
<div class="out">n = 5, df = n - 2 = 3
x_bar = 6.0000, y_bar = 70.0000
Sxx = 40.0000, Sxy = 184.0000, Syy = SST = 850.0000
b1 = 4.6000, b0 = 42.4000
SSR = 846.4000, SSE (fast) = 3.6000, SSE (direct) = 3.6000
Check SSR + SSE = 850.0000 == SST (850.0000)
sigma2_hat = MSE = 1.2000, sigma_hat = 1.0954
se(b1) = 0.1732
se(b0) = 1.1489
R^2 = 0.9958 (check 1 - SSE/SST = 0.9958), Multiple R = 0.9979, Adj R^2 = 0.9944</div>

<h4>Example 2 (FE-style summary-statistics problem — server RAM vs. active WebSocket rooms, n = 10)</h4>
<p><strong>Problem.</strong> A backend team tests how Node.js server memory usage y (MB) grows with active WebSocket rooms x across n = 10 runs (synthetic data). Summary statistics give: <strong>n = 10, x̄ = 8.0, S<sub>xx</sub> = 160.0, S<sub>xy</sub> = 400.0, S<sub>yy</sub> = 1120.0</strong>. Find: (a) the estimated slope β̂₁ and error sum of squares SS<sub>E</sub>; (b) the estimated error variance σ̂² and standard error of estimate σ̂; (c) the standard errors se(β̂₁) and se(β̂₀); (d) R².</p>
<ul>
<li><strong>Recognize the pattern:</strong> no raw table — only n, x̄, S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> (classic FE style!). Notice we do not even need ȳ to find β̂₁, SS<sub>E</sub>, σ̂², se(β̂₁), se(β̂₀), or R²!</li>
<li><strong>Step 1 — Slope β̂₁ and SS<sub>E</sub> (Part a):</strong><br>
β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = 400.0 / 160.0 = <strong>2.5000</strong> MB per room.<br>
SS<sub>R</sub> = β̂₁ · S<sub>xy</sub> = 2.5 · 400.0 = <strong>1000.0000</strong>.<br>
SS<sub>E</sub> = S<sub>yy</sub> − β̂₁ · S<sub>xy</sub> = 1120.0 − 1000.0 = <strong>120.0000</strong>.</li>
<li><strong>Step 2 — Error variance σ̂² and σ̂ (Part b):</strong><br>
df = n − 2 = 10 − 2 = <strong>8</strong> (NOT 9!).<br>
σ̂² = SS<sub>E</sub> / (n − 2) = 120.0 / 8 = <strong>15.0000</strong> MB².<br>
σ̂ = √15.0000 ≈ <strong>3.8730</strong> MB.</li>
<li><strong>Step 3 — Standard errors se(β̂₁) and se(β̂₀) (Part c):</strong><br>
se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = √(15.0 / 160.0) = √0.09375 ≈ <strong>0.3062</strong> MB per room.<br>
se(β̂₀) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>)) = √(15.0 · (1/10 + 8² / 160.0)) = √(15.0 · (0.1 + 0.4)) = √(15.0 · 0.5) = √7.5 ≈ <strong>2.7386</strong> MB.</li>
<li><strong>Step 4 — Coefficient of determination R² (Part d):</strong><br>
R² = 1 − SS<sub>E</sub> / SS<sub>T</sub> = 1 − 120.0 / 1120.0 = 1000.0 / 1120.0 ≈ <strong>0.8929</strong> (89.29%).</li>
<li><strong>Conclusion in words:</strong> Each additional active WebSocket room adds an estimated 2.5000 MB of memory (se = 0.3062 MB/room), typical residual scatter is 3.8730 MB, and active room count linearly accounts for 89.29% of the memory variation across the 10 test runs.</li>
</ul>
<pre><code class="language-python">import math

# Example 2: FE-style summary statistics problem (WebSocket rooms vs. server RAM, synthetic data)
n = 10
x_bar = 8.0
s_xx = 160.0
s_xy = 400.0
s_yy = 1120.0

df = n - 2
b1 = s_xy / s_xx

ss_t = s_yy
ss_r = b1 * s_xy
ss_e = s_yy - b1 * s_xy

sigma2_hat = ss_e / df
sigma_hat = math.sqrt(sigma2_hat)

se_b1 = math.sqrt(sigma2_hat / s_xx)
se_b0 = math.sqrt(sigma2_hat * (1 / n + (x_bar ** 2) / s_xx))
r2 = 1.0 - ss_e / ss_t

# Common exam traps for comparison
trap_df_n1 = ss_e / (n - 1)
trap_se_b1_nosqrt = sigma_hat / s_xx

print(f"n = {n}, df = n - 2 = {df}")
print(f"b1 = Sxy / Sxx = {b1:.4f} MB per room")
print(f"SST = {ss_t:.4f}, SSR = {ss_r:.4f}, SSE = {ss_e:.4f}")
print(f"sigma2_hat = SSE / (n - 2) = {sigma2_hat:.4f} MB^2")
print(f"sigma_hat = {sigma_hat:.4f} MB")
print(f"se(b1) = {se_b1:.4f} MB per room")
print(f"se(b0) = {se_b0:.4f} MB")
print(f"R^2 = {r2:.4f} ({r2 * 100:.2f}%)")
print(f"Trap check (dividing SSE by n - 1 = 9): {trap_df_n1:.4f} (WRONG)")
print(f"Trap check (forgetting sqrt on Sxx): {trap_se_b1_nosqrt:.4f} (WRONG)")</code></pre>
<div class="out">n = 10, df = n - 2 = 8
b1 = Sxy / Sxx = 2.5000 MB per room
SST = 1120.0000, SSR = 1000.0000, SSE = 120.0000
sigma2_hat = SSE / (n - 2) = 15.0000 MB^2
sigma_hat = 3.8730 MB
se(b1) = 0.3062 MB per room
se(b0) = 2.7386 MB
R^2 = 0.8929 (89.29%)
Trap check (dividing SSE by n - 1 = 9): 13.3333 (WRONG)
Trap check (forgetting sqrt on Sxx): 0.0242 (WRONG)</div>

<h4>Example 3 (FE-level — reconstructing missing entries in an Excel SUMMARY OUTPUT, n = 8)</h4>
<p><strong>Problem.</strong> A cloud-ops engineer regresses monthly bandwidth bill y (USD) on monthly egress traffic x (TB) across 8 months (synthetic data: x = 2, 4, 6, 8, 10, 12, 14, 16; y = 24, 35, 42, 54, 58, 70, 79, 86, with x̄ = 9.0 and S<sub>xx</sub> = 168.0). Part of Excel's <code>SUMMARY OUTPUT</code> got smudged out — fill in the 8 missing entries <strong>[A]</strong> through <strong>[H]</strong>:</p>
<table>
<thead><tr><th colspan="2">Regression Statistics</th><th colspan="4">ANOVA</th></tr></thead>
<tbody>
<tr><td>Multiple R</td><td><strong>[A]</strong></td><td><em>Source</em></td><td><em>df</em></td><td><em>SS</em></td><td><em>MS</em></td></tr>
<tr><td>R Square</td><td><strong>[B]</strong></td><td>Regression</td><td><strong>[D]</strong></td><td><strong>[E]</strong></td><td>3277.1667</td></tr>
<tr><td>Adjusted R Square</td><td>0.9940</td><td>Residual</td><td><strong>[F]</strong></td><td>16.8333</td><td><strong>[G]</strong></td></tr>
<tr><td>Standard Error</td><td><strong>[C]</strong></td><td>Total</td><td>7</td><td>3294.0000</td><td>—</td></tr>
<tr><td>Observations</td><td>8</td><td colspan="4"><strong>Coefficients:</strong> Intercept = 16.2500 (SE = 1.3051) · Traffic_TB = 4.4167 (SE = <strong>[H]</strong>, t Stat = 34.1775)</td></tr>
</tbody>
</table>
<ul>
<li><strong>Recognize the pattern:</strong> partial Excel <code>SUMMARY OUTPUT</code> (exact FE exam style!) ⇒ start from the ANOVA df and SS rows, then flow upward to Block 1 and downward to Block 3.</li>
<li><strong>Step 1 — Fill the ANOVA degrees of freedom [D] and [F]:</strong><br>
In simple linear regression (1 predictor): Regression df = <strong>[D] = 1</strong>.<br>
Observations n = 8 (matches Total df = n − 1 = 7 ✓) ⇒ Residual df = n − 2 = 8 − 2 = <strong>[F] = 6</strong>. (Check: 1 + 6 = 7 ✓.)</li>
<li><strong>Step 2 — Fill SS<sub>R</sub> [E] and MS<sub>E</sub> [G]:</strong><br>
SS<sub>R</sub> = SS<sub>T</sub> − SS<sub>E</sub> = 3294.0000 − 16.8333 = <strong>[E] = 3277.1667</strong> (matches Regression MS = SS<sub>R</sub> / 1 = 3277.1667 ✓!).<br>
MS<sub>E</sub> = σ̂² = SS<sub>E</sub> / df<sub>Res</sub> = 16.8333 / 6 = <strong>[G] = 2.8056</strong> (keeping full precision 16.833333 / 6 = 2.805556).</li>
<li><strong>Step 3 — Flow upward to Regression Statistics [C], [B], [A]:</strong><br>
Standard Error (of regression) = σ̂ = √MS<sub>E</sub> = √2.805556 ≈ <strong>[C] = 1.6750</strong> USD.<br>
R Square = SS<sub>R</sub> / SS<sub>T</sub> = 3277.1667 / 3294.0000 = 1 − 16.8333 / 3294.0000 ≈ <strong>[B] = 0.9949</strong>.<br>
Multiple R = √(R Square) = √0.994890 ≈ <strong>[A] = 0.9974</strong>. (And since slope +4.4167 &gt; 0, r = +0.9974.)</li>
<li><strong>Step 4 — Find slope standard error [H] TWO independent ways!</strong><br>
<em>Way 1 (from formula + S<sub>xx</sub>):</em> se(β̂₁) = √(MS<sub>E</sub> / S<sub>xx</sub>) = √(2.805556 / 168.0) = √0.016700 ≈ <strong>[H] = 0.1292</strong> USD/TB.<br>
<em>Way 2 (from Coefficients row when S<sub>xx</sub> is NOT given!):</em> Because t Stat = Coeff / SE, we get se(β̂₁) = 4.4167 / 34.1775 ≈ <strong>0.1292</strong> USD/TB! Both paths match to 4 decimal places!</li>
<li><strong>Bonus cross-check:</strong> Notice ANOVA F = MS<sub>R</sub> / MS<sub>E</sub> = 3277.1667 / 2.805556 = 1168.0990, which equals (t Stat)² = (34.1775)² = 1168.0990 — a famous identity you will prove in lesson 10.5!</li>
</ul>
<pre><code class="language-python">import math
import statistics

# Example 3: Reconstructing a full Excel SUMMARY OUTPUT from 8 synthetic cloud bandwidth records
# x = monthly traffic (TB), y = monthly bandwidth bill (USD)
xs = [2, 4, 6, 8, 10, 12, 14, 16]
ys = [24, 35, 42, 54, 58, 70, 79, 86]
n = len(xs)

x_bar = statistics.mean(xs)
y_bar = statistics.mean(ys)
s_xx = sum((x - x_bar) ** 2 for x in xs)
s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
s_yy = sum((y - y_bar) ** 2 for y in ys)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar

ss_t = s_yy
ss_r = b1 * s_xy
ss_e = s_yy - b1 * s_xy

df_reg = 1
df_res = n - 2
df_tot = n - 1

ms_r = ss_r / df_reg
ms_e = ss_e / df_res
sigma_hat = math.sqrt(ms_e)

r2 = ss_r / ss_t
multiple_r = math.sqrt(r2)
adj_r2 = 1.0 - (1.0 - r2) * (n - 1) / (n - 2)
f_stat = ms_r / ms_e

se_b0 = math.sqrt(ms_e * (1 / n + (x_bar ** 2) / s_xx))
se_b1 = math.sqrt(ms_e / s_xx)
t_b0 = b0 / se_b0
t_b1 = b1 / se_b1

print("=== SUMMARY OUTPUT (Reconstructed from n = 8 records) ===")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}, Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print("Regression Statistics:")
print(f"  Multiple R        = {multiple_r:.6f}  (4dp: {multiple_r:.4f})")
print(f"  R Square          = {r2:.6f}  (4dp: {r2:.4f})")
print(f"  Adjusted R Square = {adj_r2:.6f}  (4dp: {adj_r2:.4f})")
print(f"  Standard Error    = {sigma_hat:.6f}  (4dp: {sigma_hat:.4f})")
print(f"  Observations      = {n}")
print("ANOVA:")
print(f"  Regression : df = {df_reg}, SS = {ss_r:.4f}, MS = {ms_r:.4f}, F = {f_stat:.4f}")
print(f"  Residual   : df = {df_res}, SS = {ss_e:.4f}, MS = {ms_e:.4f}")
print(f"  Total      : df = {df_tot}, SS = {ss_t:.4f}")
print("Coefficients:")
print(f"  Intercept  : Coeff = {b0:.4f}, SE = {se_b0:.4f}, t Stat = {t_b0:.4f}")
print(f"  Traffic_TB : Coeff = {b1:.4f}, SE = {se_b1:.4f}, t Stat = {t_b1:.4f}")
print(f"Cross-check F == (t_b1)^2: {f_stat:.4f} == {t_b1 ** 2:.4f}")</code></pre>
<div class="out">=== SUMMARY OUTPUT (Reconstructed from n = 8 records) ===
x_bar = 9.0000, y_bar = 56.0000, Sxx = 168.0000, Sxy = 742.0000, Syy = 3294.0000
Regression Statistics:
  Multiple R        = 0.997442  (4dp: 0.9974)
  R Square          = 0.994890  (4dp: 0.9949)
  Adjusted R Square = 0.994038  (4dp: 0.9940)
  Standard Error    = 1.674979  (4dp: 1.6750)
  Observations      = 8
ANOVA:
  Regression : df = 1, SS = 3277.1667, MS = 3277.1667, F = 1168.0990
  Residual   : df = 6, SS = 16.8333, MS = 2.8056
  Total      : df = 7, SS = 3294.0000
Coefficients:
  Intercept  : Coeff = 16.2500, SE = 1.3051, t Stat = 12.4508
  Traffic_TB : Coeff = 4.4167, SE = 0.1292, t Stat = 34.1775
Cross-check F == (t_b1)^2: 1168.0990 == 1168.0990</div>

<h3>🐍 Check it with Python</h3>
<p>Instead of taking Montgomery's theorems on faith, let's <strong>watch them come alive in 1 second of Python</strong>! This script runs two experiments using only Python's standard library:</p>
<ol>
<li><strong>Monte Carlo proof (4,000 repeated samples of size n = 6 from Y = 10 + 3x + ε, σ² = 4):</strong> checks that β̂₁ averages 3.0, β̂₀ averages 10.0, their simulated spreads match the exact formulas √(σ²/S<sub>xx</sub>) and √(σ²(1/n + x̄²/S<sub>xx</sub>)), and <strong>only SS<sub>E</sub> / (n − 2)</strong> hits the true σ² = 4.0 while dividing by n − 1 or n visibly underestimates it!</li>
<li><strong>Experiment design visual bar chart:</strong> compares se(β̂₁) for three layouts of 5 x-values (clustered vs. medium vs. wide) at fixed σ = 2.0, showing how doubling the x-spread cuts se(β̂₁) cleanly in half.</li>
</ol>
<p>Save the script below as <code>ols_properties_sim.py</code> and run it in your terminal:</p>
<pre><code class="language-bash"># macOS / Linux
python3 ols_properties_sim.py

# Windows
py ols_properties_sim.py</code></pre>
<pre><code class="language-python">import math
import random
import statistics

# Part 1: Monte Carlo proof of unbiasedness (b0, b1, sigma2_hat) and why df = n - 2
random.seed(291)
true_b0 = 10.0
true_b1 = 3.0
true_sigma = 2.0
true_sigma2 = true_sigma ** 2

xs = [1.0, 3.0, 5.0, 7.0, 9.0, 11.0]
n = len(xs)
x_bar = statistics.mean(xs)
s_xx = sum((x - x_bar) ** 2 for x in xs)

theo_se_b1 = math.sqrt(true_sigma2 / s_xx)
theo_se_b0 = math.sqrt(true_sigma2 * (1 / n + (x_bar ** 2) / s_xx))

trials = 4000
b0_list = []
b1_list = []
s2_n2_list = []
s2_n1_list = []
s2_n_list = []

for _ in range(trials):
    ys = [true_b0 + true_b1 * x + random.gauss(0, true_sigma) for x in xs]
    y_bar = statistics.mean(ys)
    s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
    s_yy = sum((y - y_bar) ** 2 for y in ys)
    b1 = s_xy / s_xx
    b0 = y_bar - b1 * x_bar
    sse = s_yy - b1 * s_xy

    b0_list.append(b0)
    b1_list.append(b1)
    s2_n2_list.append(sse / (n - 2))
    s2_n1_list.append(sse / (n - 1))
    s2_n_list.append(sse / n)

print("=== PART 1: MONTE CARLO SIMULATION (4,000 SAMPLES, n = 6, true sigma^2 = 4.0) ===")
print(f"True b1 = {true_b1:.4f}  | Mean(b1_hat) = {statistics.mean(b1_list):.4f}  (unbiased!)")
print(f"True b0 = {true_b0:.4f} | Mean(b0_hat) = {statistics.mean(b0_list):.4f} (unbiased!)")
print(f"Theoretical SD(b1_hat) = {theo_se_b1:.4f} | Simulated SD(b1_hat) = {statistics.stdev(b1_list):.4f}")
print(f"Theoretical SD(b0_hat) = {theo_se_b0:.4f} | Simulated SD(b0_hat) = {statistics.stdev(b0_list):.4f}")
print("Estimating true sigma^2 = 4.0000 with different denominators:")
print(f"  SSE / (n - 2) [df = 4]: mean = {statistics.mean(s2_n2_list):.4f}  &lt;-- UNBIASED!")
print(f"  SSE / (n - 1) [df = 5]: mean = {statistics.mean(s2_n1_list):.4f}  &lt;-- biased low by ~20%")
print(f"  SSE / n       [df = 6]: mean = {statistics.mean(s2_n_list):.4f}  &lt;-- biased low by ~33%")

# Part 2: Experiment design -- effect of spreading x (Sxx) on se(b1)
print("")
print("=== PART 2: SPREADING x (LARGER Sxx) SHRINKS se(b1) AT FIXED sigma = 2.0 ===")
designs = [
    ("Clustered x [4.0..6.0]", [4.0, 4.5, 5.0, 5.5, 6.0]),
    ("Medium    x [3.0..7.0]", [3.0, 4.0, 5.0, 6.0, 7.0]),
    ("Wide      x [1.0..9.0]", [1.0, 3.0, 5.0, 7.0, 9.0]),
]
for label, d_xs in designs:
    mx = statistics.mean(d_xs)
    d_sxx = sum((x - mx) ** 2 for x in d_xs)
    d_se_b1 = true_sigma / math.sqrt(d_sxx)
    bar = "#" * int(round(d_se_b1 * 20))
    print(f"  {label} | Sxx = {d_sxx:5.2f} | se(b1) = {d_se_b1:.4f} | {bar}")</code></pre>
<div class="out">=== PART 1: MONTE CARLO SIMULATION (4,000 SAMPLES, n = 6, true sigma^2 = 4.0) ===
True b1 = 3.0000  | Mean(b1_hat) = 2.9949  (unbiased!)
True b0 = 10.0000 | Mean(b0_hat) = 10.0295 (unbiased!)
Theoretical SD(b1_hat) = 0.2390 | Simulated SD(b1_hat) = 0.2446
Theoretical SD(b0_hat) = 1.6504 | Simulated SD(b0_hat) = 1.6744
Estimating true sigma^2 = 4.0000 with different denominators:
  SSE / (n - 2) [df = 4]: mean = 4.0084  &lt;-- UNBIASED!
  SSE / (n - 1) [df = 5]: mean = 3.2067  &lt;-- biased low by ~20%
  SSE / n       [df = 6]: mean = 2.6723  &lt;-- biased low by ~33%

=== PART 2: SPREADING x (LARGER Sxx) SHRINKS se(b1) AT FIXED sigma = 2.0 ===
  Clustered x [4.0..6.0] | Sxx =  2.50 | se(b1) = 1.2649 | #########################
  Medium    x [3.0..7.0] | Sxx = 10.00 | se(b1) = 0.6325 | #############
  Wide      x [1.0..9.0] | Sxx = 40.00 | se(b1) = 0.3162 | ######</div>
<p>Look at those numbers: across 4,000 random samples, <code>SSE / (n - 2)</code> lands at <strong>4.0084</strong> right on top of the true σ² = 4.0000, while <code>SSE / (n - 1)</code> undershoots at 3.2067 (about 20% too low — exactly (6−2)/(6−1) = 4/5 = 0.80!) and <code>SSE / n</code> undershoots at 2.6723 (exactly 4/6 = 2/3!). And in Part 2, spreading the same 5 points from [4..6] out to [1..9] multiplies S<sub>xx</sub> by 16× and slashes se(β̂₁) by a clean factor of 4 (from 1.2649 down to 0.3162)!</p>

<h3>🎯 What the exam asks</h3>
<p>Reviewing real MAS291 PT3 and Final Exam papers reveals four recurring question types directly targeting this lesson:</p>
<ul>
<li><strong>Type 1 — Estimator properties &amp; degrees of freedom (concept):</strong> asking which statement about β̂₀ or β̂₁ is TRUE/FALSE (unbiasedness, and Student's t-distribution with <strong>df = n − 2</strong> vs. decoy <strong>n − 1</strong>).</li>
<li><strong>Type 2 — SS<sub>T</sub>, SS<sub>R</sub>, SS<sub>E</sub> &amp; R² = r²:</strong> giving total corrected sum of squares SS<sub>T</sub> and correlation coefficient r (sometimes negative!) and asking for SS<sub>R</sub> or SS<sub>E</sub>.</li>
<li><strong>Type 3 — Computing se(β̂₁) or se(β̂₀):</strong> either giving 5 raw data pairs + σ̂ to find se(β̂₁), or giving n, SS<sub>E</sub>, x̄, S<sub>xx</sub> to find se(β̂₀).</li>
<li><strong>Type 4 — Reading / completing Excel SUMMARY OUTPUT:</strong> showing a partial Excel regression printout with missing cells and asking for R², Standard Error (σ̂), MS<sub>E</sub>, Residual df, or using Coefficients &amp; Standard Error to run a test (test mechanics follow in lesson 10.5).</li>
</ul>
<p>Practice these 5 exam-style questions (fresh numbers, every decoy built from a real mistake — all verified by Python right below):</p>
<ol>
<li><strong>Q1 (Concept — unbiasedness &amp; df).</strong> Which of the following statements about the simple linear regression estimators β̂₀, β̂₁, and σ̂² (under normal errors ε ~ N(0, σ²)) is <strong>FALSE</strong>?<br>
A. Both β̂₀ and β̂₁ are unbiased estimators of β₀ and β₁.<br>
B. σ̂² = SS<sub>E</sub> / (n − 2) is an unbiased estimator of the error variance σ².<br>
C. The standardized intercept (β̂₀ − β₀) / se(β̂₀) follows a Student's t-distribution with <strong>n − 1</strong> degrees of freedom.<br>
D. Increasing S<sub>xx</sub> while keeping σ² fixed reduces the variance V(β̂₁).<br>
<em>Answer:</em> <strong>C</strong>. Under simple linear regression, TWO parameters (β₀ and β₁) are estimated, so the t-distribution has <strong>df = n − 2</strong>, NOT n − 1! (<em>Why A/B/D tempt you:</em> students who forget σ̂² is unbiased pick B, or confuse single-sample df = n − 1 with regression df = n − 2!)</li>

<li><strong>Q2 (SS<sub>R</sub> and SS<sub>E</sub> from SS<sub>T</sub> and r).</strong> In a simple linear regression analysis, the total corrected sum of squares is SS<sub>T</sub> = 250,000 and the sample correlation coefficient is r = −0.80. What are the regression sum of squares SS<sub>R</sub> and the error sum of squares SS<sub>E</sub>?<br>
A. SS<sub>R</sub> = 200,000; SS<sub>E</sub> = 50,000<br>
B. SS<sub>R</sub> = 160,000; SS<sub>E</sub> = 90,000<br>
C. SS<sub>R</sub> = −160,000; SS<sub>E</sub> = 410,000<br>
D. SS<sub>R</sub> = 90,000; SS<sub>E</sub> = 160,000<br>
<em>Answer:</em> <strong>B</strong>. R² = r² = (−0.80)² = <strong>0.6400</strong> ⇒ SS<sub>R</sub> = 0.64 × 250,000 = <strong>160,000</strong> and SS<sub>E</sub> = 250,000 − 160,000 = <strong>90,000</strong>. (<em>Why decoys trap you:</em> A forgets to square r and computes 0.80 × 250,000 = 200,000; C keeps the minus sign on R² — impossible since sums of squares are never negative!; D swaps SS<sub>R</sub> and SS<sub>E</sub>.)</li>

<li><strong>Q3 (Computing se(β̂₁) from raw x values + σ̂).</strong> A sample of n = 5 pairs has predictor values x = 3, 5, 6, 8, 13. Given the standard error of the estimate σ̂ = 2.40, calculate the estimated standard error of the slope se(β̂₁).<br>
A. 0.0414 &nbsp;&nbsp; B. 0.0993 &nbsp;&nbsp; C. 0.2034 &nbsp;&nbsp; D. 0.3151<br>
<em>Answer:</em> <strong>D</strong>. x̄ = (3 + 5 + 6 + 8 + 13) / 5 = 35 / 5 = 7.0. S<sub>xx</sub> = (−4)² + (−2)² + (−1)² + 1² + 6² = 16 + 4 + 1 + 1 + 36 = <strong>58.0</strong>. Thus se(β̂₁) = √(2.40² / 58) = 2.40 / √58 ≈ <strong>0.3151</strong>. (<em>Why decoys trap you:</em> A computes 2.40 / 58 — forgot √ on S<sub>xx</sub>!; B computes 2.40² / 58 — forgot the outer square root, giving V̂(β̂₁)!; C computes √(2.40 / 58) — forgot to square σ̂ inside the root!)</li>

<li><strong>Q4 (Computing se(β̂₀) from summary stats).</strong> A simple linear regression yields n = 7, SS<sub>E</sub> = 18.0, x̄ = 5.0, and S<sub>xx</sub> = 40.0. What is the estimated standard error of the intercept se(β̂₀)?<br>
A. 1.6626 &nbsp;&nbsp; B. 1.5178 &nbsp;&nbsp; C. 0.9820 &nbsp;&nbsp; D. 2.7643<br>
<em>Answer:</em> <strong>A</strong>. First, σ̂² = SS<sub>E</sub> / (n − 2) = 18.0 / 5 = <strong>3.6000</strong>. Then se(β̂₀) = √(3.6 · (1/7 + 5² / 40)) = √(3.6 · (0.142857 + 0.625)) = √(3.6 · 0.767857) = √2.764286 ≈ <strong>1.6626</strong>. (Note: rounding 1/7 early to 0.1429 gives 1.6627 — keep full fractions in calculator memory!) (<em>Why decoys trap you:</em> B divides SS<sub>E</sub> by n − 1 = 6; C forgets to square x̄ and writes 5/40 instead of 25/40; D forgets the square root at the end!)</li>

<li><strong>Q5 (Reading partial Excel SUMMARY OUTPUT).</strong> In an Excel simple linear regression printout, <code>Observations = 12</code>, ANOVA shows <code>Residual SS = 85.0</code> and <code>Total SS = 425.0</code>, and the slope row shows <code>Coefficient = −2.45</code> and <code>Standard Error = 0.35</code>. What are <strong>R Square</strong> and the <strong>Standard Error</strong> printed in the top <em>Regression Statistics</em> block?<br>
A. R Square = 0.2000; Standard Error = 2.9155<br>
B. R Square = 0.8000; Standard Error = 0.3500<br>
C. R Square = 0.8000; Standard Error = 2.7798<br>
D. R Square = 0.8000; Standard Error = 2.9155<br>
<em>Answer:</em> <strong>D</strong>. SS<sub>R</sub> = 425.0 − 85.0 = 340.0 ⇒ R² = 340.0 / 425.0 = <strong>0.8000</strong>. Residual df = n − 2 = 12 − 2 = 10 ⇒ MS<sub>E</sub> = 85.0 / 10 = 8.5000 ⇒ top Standard Error = σ̂ = √8.5000 ≈ <strong>2.9155</strong>. (<em>Why decoys trap you:</em> A computes SS<sub>E</sub>/SS<sub>T</sub> = 0.20 instead of 1 − SS<sub>E</sub>/SS<sub>T</sub>; B grabs se(β̂₁) = 0.35 from the Coefficients table instead of σ̂!; C divides SS<sub>E</sub> by n − 1 = 11 ⇒ √(85/11) = 2.7798!)</li>
</ol>
<pre><code class="language-python">import math
import statistics

# Verification script for the 5 exam-style questions in section 🎯

# Q1: Conceptual (unbiasedness and df = n - 2)
print("Q1: False statement is df = n - 1 (correct df is n - 2)")

# Q2: Given SST = 250000 and r = -0.8, find SSR and SSE
sst_q2 = 250000.0
r_q2 = -0.8
r2_q2 = r_q2 ** 2
ssr_q2 = r2_q2 * sst_q2
sse_q2 = sst_q2 - ssr_q2
trap_q2_nosq = abs(r_q2) * sst_q2
print(f"Q2: R^2 = {r2_q2:.4f}, SSR = {ssr_q2:.2f}, SSE = {sse_q2:.2f} | trap (|r|*SST) = {trap_q2_nosq:.2f}")

# Q3: Raw x = [3, 5, 6, 8, 13], given sigma_hat = 2.40, find se(b1)
xs_q3 = [3, 5, 6, 8, 13]
x_bar_q3 = statistics.mean(xs_q3)
sxx_q3 = sum((x - x_bar_q3) ** 2 for x in xs_q3)
sigma_q3 = 2.40
se_b1_q3 = math.sqrt((sigma_q3 ** 2) / sxx_q3)
trap_q3_nosqrt = sigma_q3 / sxx_q3
trap_q3_var = (sigma_q3 ** 2) / sxx_q3
trap_q3_sqrt_sigma = math.sqrt(sigma_q3 / sxx_q3)
print(f"Q3: x_bar = {x_bar_q3:.4f}, Sxx = {sxx_q3:.4f}, se(b1) = {se_b1_q3:.4f}")
print(f"    traps: sigma/Sxx = {trap_q3_nosqrt:.4f}, sigma^2/Sxx = {trap_q3_var:.4f}, sqrt(sigma/Sxx) = {trap_q3_sqrt_sigma:.4f}")

# Q4: Given n = 7, SSE = 18.0, x_bar = 5.0, Sxx = 40.0, find se(b0)
n_q4 = 7
sse_q4 = 18.0
x_bar_q4 = 5.0
sxx_q4 = 40.0
s2_q4 = sse_q4 / (n_q4 - 2)
se_b0_q4 = math.sqrt(s2_q4 * (1 / n_q4 + (x_bar_q4 ** 2) / sxx_q4))
trap_q4_n1 = math.sqrt((sse_q4 / (n_q4 - 1)) * (1 / n_q4 + (x_bar_q4 ** 2) / sxx_q4))
trap_q4_nox2 = math.sqrt(s2_q4 * (1 / n_q4 + x_bar_q4 / sxx_q4))
trap_q4_var = s2_q4 * (1 / n_q4 + (x_bar_q4 ** 2) / sxx_q4)
print(f"Q4: sigma2_hat = {s2_q4:.4f}, se(b0) = {se_b0_q4:.4f}")
print(f"    traps: df=n-1 -&gt; {trap_q4_n1:.4f}, forgot x_bar^2 -&gt; {trap_q4_nox2:.4f}, forgot sqrt -&gt; {trap_q4_var:.4f}")

# Q5: Excel SUMMARY OUTPUT reconstruction: n = 12, Residual SS = 85.0, Total SS = 425.0
n_q5 = 12
sse_q5 = 85.0
sst_q5 = 425.0
ssr_q5 = sst_q5 - sse_q5
df_res_q5 = n_q5 - 2
mse_q5 = sse_q5 / df_res_q5
se_reg_q5 = math.sqrt(mse_q5)
r2_q5 = ssr_q5 / sst_q5
trap_q5_df11 = math.sqrt(sse_q5 / (n_q5 - 1))
trap_q5_1minus = sse_q5 / sst_q5
print(f"Q5: df_res = {df_res_q5}, SSR = {ssr_q5:.2f}, R^2 = {r2_q5:.4f}, MSE = {mse_q5:.4f}, Standard Error = {se_reg_q5:.4f}")
print(f"    traps: df=11 -&gt; {trap_q5_df11:.4f}, SSE/SST = {trap_q5_1minus:.4f}")</code></pre>
<div class="out">Q1: False statement is df = n - 1 (correct df is n - 2)
Q2: R^2 = 0.6400, SSR = 160000.00, SSE = 90000.00 | trap (|r|*SST) = 200000.00
Q3: x_bar = 7.0000, Sxx = 58.0000, se(b1) = 0.3151
    traps: sigma/Sxx = 0.0414, sigma^2/Sxx = 0.0993, sqrt(sigma/Sxx) = 0.2034
Q4: sigma2_hat = 3.6000, se(b0) = 1.6626
    traps: df=n-1 -&gt; 1.5178, forgot x_bar^2 -&gt; 0.9820, forgot sqrt -&gt; 2.7643
Q5: df_res = 10, SSR = 340.00, R^2 = 0.8000, MSE = 8.5000, Standard Error = 2.9155
    traps: df=11 -&gt; 2.7798, SSE/SST = 0.2000</div>
<div class="callout warn"><strong>5-second exam self-checks:</strong> (1) SS<sub>T</sub>, SS<sub>R</sub>, SS<sub>E</sub>, σ̂², se(β̂₁), se(β̂₀) can NEVER be negative; (2) SS<sub>R</sub> + SS<sub>E</sub> MUST equal SS<sub>T</sub>, so both SS<sub>R</sub> ≤ SS<sub>T</sub> and SS<sub>E</sub> ≤ SS<sub>T</sub>; (3) R² MUST lie in [0, 1]; (4) Regression df is ALWAYS 1, Residual df is ALWAYS n − 2, Total df is ALWAYS n − 1; (5) Check units: se(β̂₁) is in (units of Y)/(units of x), while σ̂ and se(β̂₀) are in (units of Y)!</div>

<h3>How companies use this</h3>
<p>Imagine you are interning as a backend developer working on <strong>cuongthai.com (synthetic data)</strong> — Node.js + Express API backed by PostgreSQL. Before a big mock-exam rush, you benchmark p95 response time y (ms) across n = 10 concurrency levels (40 to 220 concurrent users) on <strong>two different endpoints</strong>:</p>
<ul>
<li><strong>Endpoint A (indexed &amp; cached lesson feed):</strong> clean, predictable scaling.</li>
<li><strong>Endpoint B (unindexed search endpoint):</strong> roughly the same average latency growth per user, <em>but</em> plagued by erratic database lock spikes.</li>
</ul>
<p>If you only looked at the fitted slope β̂₁ from lesson 10.3, BOTH endpoints look almost identical (+0.44 ms/user!). Look what happens the moment you compute <strong>σ̂, se(β̂₁), se(β̂₀), and R²</strong>:</p>
<pre><code class="language-python">import math
import statistics

# Company scenario: API p95 latency (ms) vs concurrent users (synthetic cuongthai.com data)
# Comparing two endpoints across the same n = 10 concurrency levels
users = [40, 60, 80, 100, 120, 140, 160, 180, 200, 220]
endpoint_a_ms = [44, 53, 62, 69, 80, 87, 98, 105, 114, 123]   # cached / indexed endpoint
endpoint_b_ms = [48, 76, 55, 92, 68, 115, 84, 136, 95, 148]  # unindexed search with lock spikes

def summarize_ols(name, xs, ys):
    n = len(xs)
    mx = statistics.mean(xs)
    my = statistics.mean(ys)
    sxx = sum((x - mx) ** 2 for x in xs)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    syy = sum((y - my) ** 2 for y in ys)
    b1 = sxy / sxx
    b0 = my - b1 * mx
    ssr = b1 * sxy
    sse = syy - ssr
    mse = sse / (n - 2)
    sigma_hat = math.sqrt(mse)
    se_b1 = math.sqrt(mse / sxx)
    se_b0 = math.sqrt(mse * (1 / n + (mx ** 2) / sxx))
    r2 = ssr / syy
    print(f"--- {name} ---")
    print(f"  Fitted line : y_hat = {b0:.4f} + {b1:.4f}*users")
    print(f"  SST = {syy:.2f}, SSR = {ssr:.2f}, SSE = {sse:.2f}")
    print(f"  sigma2_hat (MSE) = {mse:.4f}, sigma_hat = {sigma_hat:.4f} ms")
    print(f"  se(b1) = {se_b1:.4f} ms/user, se(b0) = {se_b0:.4f} ms")
    print(f"  R^2 = {r2:.4f} ({r2 * 100:.2f}% explained)")

print("Synthetic cuongthai.com load-test comparison (n = 10 runs, users 40..220):")
summarize_ols("Endpoint A (Indexed &amp; Cached)", users, endpoint_a_ms)
summarize_ols("Endpoint B (Unindexed Search)", users, endpoint_b_ms)</code></pre>
<div class="out">Synthetic cuongthai.com load-test comparison (n = 10 runs, users 40..220):
--- Endpoint A (Indexed &amp; Cached) ---
  Fitted line : y_hat = 26.4970 + 0.4385*users
  SST = 6350.50, SSR = 6344.88, SSE = 5.62
  sigma2_hat (MSE) = 0.7030, sigma_hat = 0.8385 ms
  se(b1) = 0.0046 ms/user, se(b0) = 0.6560 ms
  R^2 = 0.9991 (99.91% explained)
--- Endpoint B (Unindexed Search) ---
  Fitted line : y_hat = 34.1455 + 0.4427*users
  SST = 9810.10, SSR = 6468.25, SSE = 3341.85
  sigma2_hat (MSE) = 417.7318, sigma_hat = 20.4385 ms
  se(b1) = 0.1125 ms/user, se(b0) = 15.9907 ms
  R^2 = 0.6593 (65.93% explained)</div>
<div class="note-ct"><strong>Why every senior engineer reads σ̂ and R² before approving a capacity plan:</strong> Both endpoints share nearly the exact same slope (0.4385 vs. 0.4427 ms/user), yet Endpoint A's residual scatter is under <strong>0.84 ms</strong> (R² = 99.91%, rock-solid se(β̂₁) = 0.0046), whereas Endpoint B has <strong>σ̂ = 20.44 ms</strong> — 24× noisier — with 34.07% of latency variance completely unexplained by user count! That huge SS<sub>E</sub> immediately warns you to inspect PostgreSQL slow-query logs and add an index instead of blindly scaling CPU. In real teams, engineers pull these exact metrics from <strong>Excel Data Analysis ToolPak</strong>, <strong>PostgreSQL's built-in <code>REGR_R2(y, x)</code> and <code>REGR_SLOPE(y, x)</code></strong>, or Python's <code>statsmodels</code> (to go deeper into reading full OLS printouts in Python, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">Statistics &amp; Data Science lesson 6.2</a>; for how R², MSE, and RMSE are used to evaluate ML models, see <a href="/courses/machine-learning/learn?lessonSlug=ml-6-2-metric-hoi-quy">Machine Learning lesson 6.2</a>).</div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Why does simple linear regression divide SS<sub>E</sub> by n − 2 instead of n or n − 1?"</strong><br>
<em>Short answer:</em> Because fitting the line already estimated <strong>two</strong> parameters (β̂₀ and β̂₁) from the data, imposing two constraints on the residuals (Σeᵢ = 0 and Σxᵢeᵢ = 0). That leaves n − 2 independent degrees of freedom — for example, with n = 2 points, any line fits with SS<sub>E</sub> = 0 regardless of how noisy the population is. Dividing by n − 2 makes σ̂² an unbiased estimator of σ² (E(σ̂²) = σ²), whereas n − 1 or n systematically underestimates noise variance.</li>
<li><strong>"Model A has R² = 0.92 and Model B has R² = 0.65. Should we automatically deploy Model A?"</strong><br>
<em>Short answer:</em> No! R² only measures the fraction of <em>in-sample</em> linear variance explained. Model A might be fitting a curved relationship with a straight line, might be stretched across a wider x-range, might be memorizing noise with extra predictors (overfitting — check Adjusted R² and out-of-sample RMSE/σ̂), or might be capturing a spurious time trend. Always inspect residual plots and σ̂ in real business units before deciding.</li>
<li><strong>"You only have time for 10 load-test runs to estimate a service's latency slope β₁ (ms/user). How should you pick the 10 user-count levels x?"</strong><br>
<em>Short answer:</em> From <strong>se(β̂₁) = σ̂ / √S<sub>xx</sub></strong>, precision improves directly as S<sub>xx</sub> grows. So spread the 10 x-values across the entire safe linear operating range instead of clustering them near one number — while keeping middle points so we can still detect if the latency curve starts bending into saturation!</li>
</ol>

<h3>★ Going further (beyond the MAS291 syllabus — not on the exam)</h3>
<div class="callout warn"><strong>Note:</strong> The items below go beyond the FPTU FLM MAS291 syllabus (not tested on PT3 or FE), but they explain the remaining lines you see in Excel and real data science work.</div>
<ul>
<li><strong>Adjusted R² (printed right under R Square in Excel):</strong> In multiple linear regression with k predictors, adding a completely random junk column can NEVER shrink R² — it only pushes R² upward. <strong>Adjusted R² = 1 − MS<sub>E</sub> / (SS<sub>T</sub> / (n − 1)) = 1 − (1 − R²)·(n − 1)/(n − k − 1)</strong> penalizes every extra predictor by shrinking the denominator n − k − 1, so it drops if a new variable does not genuinely pull its weight.</li>
<li><strong>The Gauss–Markov Theorem (BLUE):</strong> Even if ε is <em>not</em> normal — as long as E(ε) = 0, V(ε) = σ² is constant, and errors are uncorrelated — the least-squares estimators β̂₀ and β̂₁ are <strong>BLUE (Best Linear Unbiased Estimators)</strong>: among ALL linear unbiased estimators, none can achieve a smaller variance than V(β̂₁) = σ² / S<sub>xx</sub> and V(β̂₀) = σ²(1/n + x̄² / S<sub>xx</sub>)!</li>
<li><strong>When constant variance fails (heteroscedasticity):</strong> If residuals fan out like a megaphone at large x, β̂₀ and β̂₁ stay unbiased, <em>but</em> the textbook formulas se(β̂₁) = √(σ̂² / S<sub>xx</sub>) and se(β̂₀) become invalid — causing misleading t-tests and confidence intervals! In practice, data scientists check residual plots and apply Huber–White heteroscedasticity-consistent (HC) robust standard errors (see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">Statistics &amp; Data Science lesson 6.3</a>).</li>
<li><strong>Bridge to lesson 10.5:</strong> Now that you can compute β̂₁, se(β̂₁), σ̂², and df = n − 2, dividing (β̂₁ − 0) / se(β̂₁) immediately tests whether the true slope β₁ is genuinely nonzero — head straight to <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">lesson 10.5</a>!</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>Task — Frontend build-time audit (synthetic data).</strong> A team measures TypeScript build time y (seconds) against the number of compiled modules x across n = 6 builds: <strong>(10, 14), (20, 21), (30, 27), (40, 36), (50, 41), (60, 50)</strong>. Compute on paper FIRST, then run Python to check every digit:</p>
<ol>
<li>Compute x̄, ȳ, S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>, and the fitted line β̂₁, β̂₀ (keep full precision on β̂₁ = 1245 / 1750!).</li>
<li>Compute SS<sub>R</sub> = β̂₁·S<sub>xy</sub> and SS<sub>E</sub> = S<sub>yy</sub> − β̂₁·S<sub>xy</sub>, and confirm SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub> = S<sub>yy</sub>.</li>
<li>Compute σ̂² = SS<sub>E</sub> / (n − 2) (using df = 4!) and the residual standard error σ̂.</li>
<li>Compute se(β̂₁) and se(β̂₀), plus the coefficient of determination R².</li>
<li>Run the Python script below (save as <code>practice_10_4.py</code>) and compare every line with your hand calculations.</li>
</ol>
<p><strong>Done when:</strong> Your hand calculations match Python to 4 decimal places: S<sub>xx</sub> = <strong>1750.0000</strong>, β̂₁ = <strong>0.7114</strong> s/module, β̂₀ = <strong>6.6000</strong> s, SS<sub>E</sub> = <strong>3.7714</strong>, σ̂² = <strong>0.9429</strong>, σ̂ = <strong>0.9710</strong> s, se(β̂₁) = <strong>0.0232</strong>, se(β̂₀) = <strong>0.9040</strong>, and R² = <strong>0.9958</strong> (99.58%).</p>
</div>
<pre><code class="language-python">import math
import statistics

# Practice exercise: Build time y (seconds) vs. number of TypeScript modules x (n = 6, synthetic)
xs = [10, 20, 30, 40, 50, 60]
ys = [14, 21, 27, 36, 41, 50]
n = len(xs)

x_bar = statistics.mean(xs)
y_bar = statistics.mean(ys)
s_xx = sum((x - x_bar) ** 2 for x in xs)
s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
s_yy = sum((y - y_bar) ** 2 for y in ys)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
ss_r = b1 * s_xy
ss_e = s_yy - ss_r
sigma2_hat = ss_e / (n - 2)
sigma_hat = math.sqrt(sigma2_hat)
se_b1 = math.sqrt(sigma2_hat / s_xx)
se_b0 = math.sqrt(sigma2_hat * (1 / n + (x_bar ** 2) / s_xx))
r2 = ss_r / s_yy

print(f"n = {n}, df = n - 2 = {n - 2}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f} s/module, b0 = {b0:.4f} s")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}, SST = {s_yy:.4f}")
print(f"sigma2_hat = {sigma2_hat:.4f}, sigma_hat = {sigma_hat:.4f} s")
print(f"se(b1) = {se_b1:.4f}, se(b0) = {se_b0:.4f}")
print(f"R^2 = {r2:.4f} ({r2 * 100:.2f}%)")</code></pre>
<div class="out">n = 6, df = n - 2 = 4
x_bar = 35.0000, y_bar = 31.5000
Sxx = 1750.0000, Sxy = 1245.0000, Syy = 889.5000
b1 = 0.7114 s/module, b0 = 6.6000 s
SSR = 885.7286, SSE = 3.7714, SST = 889.5000
sigma2_hat = 0.9429, sigma_hat = 0.9710 s
se(b1) = 0.0232, se(b0) = 0.9040
R^2 = 0.9958 (99.58%)</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Error sum of squares (SS<sub>E</sub>)</span><span class="v">Unexplained squared variation around the fitted line: SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² = S<sub>yy</sub> − β̂₁·S<sub>xy</sub>.</span></div>
<div class="kv"><span class="k">Estimated error variance (σ̂² = MS<sub>E</sub>)</span><span class="v">Unbiased estimate of noise variance σ²: σ̂² = SS<sub>E</sub> / (n − 2), with n − 2 degrees of freedom.</span></div>
<div class="kv"><span class="k">Residual standard error (σ̂)</span><span class="v">Square root of σ̂² (same units as Y); typical vertical scatter around the line. Printed as "Standard Error" in Excel's top box.</span></div>
<div class="kv"><span class="k">Unbiased estimators (β̂₀, β̂₁, σ̂²)</span><span class="v">E(β̂₀) = β₀, E(β̂₁) = β₁, and E(σ̂²) = σ² — centered on the true population parameters across repeated samples.</span></div>
<div class="kv"><span class="k">Standard error of slope se(β̂₁)</span><span class="v">Estimated sampling SD of β̂₁: se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub>; shrinks as S<sub>xx</sub> widens.</span></div>
<div class="kv"><span class="k">Standard error of intercept se(β̂₀)</span><span class="v">Estimated sampling SD of β̂₀: se(β̂₀) = √(σ̂²·(1/n + x̄² / S<sub>xx</sub>)); grows when x̄ sits far from 0.</span></div>
<div class="kv"><span class="k">ANOVA identity (SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>)</span><span class="v">Splits total variation S<sub>yy</sub> cleanly into regression-explained variation SS<sub>R</sub> = β̂₁S<sub>xy</sub> plus error SS<sub>E</sub>.</span></div>
<div class="kv"><span class="k">Coefficient of determination (R²)</span><span class="v">R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub> ∈ [0, 1] — proportion of Y's variation explained linearly by x (= r² in simple regression).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Fast SS<sub>E</sub> &amp; unbiased σ̂² (Montgomery 11.2–11.3):</strong> Compute SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub> and divide by <strong>n − 2</strong> to get <strong>σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2)</strong> — we lose 2 degrees of freedom because β̂₀ and β̂₁ impose Σeᵢ = 0 and Σxᵢeᵢ = 0 (dividing by n − 1 or n underestimates σ²!).</li>
<li><strong>Unbiasedness &amp; t-distribution:</strong> Both β̂₀ and β̂₁ are unbiased estimators; under normal errors ε ~ N(0, σ²), scaling by their estimated standard errors yields Student's t-distribution with <strong>df = n − 2</strong>.</li>
<li><strong>Standard errors &amp; experiment design:</strong> <strong>se(β̂₁) = σ̂ / √S<sub>xx</sub></strong> and <strong>se(β̂₀) = σ̂·√(1/n + x̄² / S<sub>xx</sub>)</strong>. Spreading x wider (larger S<sub>xx</sub>) pins down the slope more tightly; centering x near 0 shrinks intercept uncertainty.</li>
<li><strong>Variance split &amp; R²:</strong> SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> gives <strong>R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub></strong> (and R² = r² in simple regression). Remember: high R² never proves linearity or causation — always pair R² with residual plots and σ̂!</li>
<li><strong>Excel SUMMARY OUTPUT fluency:</strong> Know all three blocks — top <code>Standard Error</code> is <strong>σ̂ = √MS<sub>E</sub></strong>, ANOVA <code>Residual MS</code> is <strong>σ̂²</strong> (with df = n − 2), Coefficients <code>Standard Error</code> gives <strong>se(β̂₀)</strong> and <strong>se(β̂₁)</strong>, and <code>Multiple R = |r| ≥ 0</code> (check slope sign for r!).</li>
<li><strong>Ready for lesson 10.5:</strong> You now hold every ingredient — β̂₁, se(β̂₁), MS<sub>R</sub>, MS<sub>E</sub>, df = n − 2 — to run formal hypothesis tests and confidence intervals on the regression line!</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Official engineering statistics reference covering least-squares estimator properties, residual variance, R², and model diagnostics.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Free open textbook — Chapter 12 explains R², regression variation, and interpreting computer regression outputs.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 standard library — statistics module</span><span class="lc-sub">Official documentation for built-in mean, stdev, and linear_regression used to verify every script in this lesson.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Reading OLS summary tables in statsmodels (Statistics &amp; Data Science 6.2)</span><span class="lc-sub">See how Python's statsmodels regression report maps cell-for-cell to Excel's SUMMARY OUTPUT on real datasets.</span></span>
</a>
<a class="link-card" href="/courses/machine-learning/learn?lessonSlug=ml-6-2-metric-hoi-quy">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Regression metrics MAE, MSE, RMSE &amp; R² (Machine Learning 6.2)</span><span class="lc-sub">See how σ̂ (RMSE) and R² from MAS291 become the standard evaluation metrics for machine learning regression models.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice real MAS291 PT &amp; FE exams</span><span class="lc-sub">Timed mock tests covering σ̂², se(β̂₁), se(β̂₀), R², SS<sub>R</sub>/SS<sub>E</sub>/SS<sub>T</sub>, and Excel SUMMARY OUTPUT questions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 10 · Bài 10.4 · Montgomery mục 11.3 (+ 11.2, 11.4, 11.7–11.8) — Tính chất ước lượng bình phương tối thiểu, σ̂², sai số chuẩn &amp; R² · FLM buổi 53</span>
<h2>Đường hồi quy vừa khớp đáng tin tới đâu? Phương sai sai số σ̂², sai số chuẩn se(β̂₁) &amp; se(β̂₀), R² và cách đọc bảng SUMMARY OUTPUT của Excel</h2>
<p class="lead">Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">bài 10.3</a>, bạn đã biết cách khớp một đường thẳng bình phương tối thiểu <strong>ŷ = β̂₀ + β̂₁x</strong> từ một mẫu gồm n cặp dữ liệu. Giờ tới câu hỏi sống còn của dân kỹ thuật: <strong>hệ số góc và tung độ gốc vừa tính ra đáng tin tới mức nào?</strong> Nếu ngày mai bạn chạy lại phép đo với nhiễu ngẫu nhiên mới, β̂₁ và β̂₀ chắc chắn sẽ hơi rung lắc! Bài học này giải mã toàn bộ tính chất thống kê của các ước lượng bình phương tối thiểu (Montgomery mục 11.3, cộng phần ước lượng σ̂² cuối mục 11.2 và R² ở mục 11.4/11.7–11.8): cách tính nhanh tổng bình phương sai số <strong>SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub></strong>, vì sao <strong>σ̂² = SS<sub>E</sub> / (n − 2)</strong> lại chia cho <strong>n − 2</strong> chứ không phải n − 1, cách <strong>se(β̂₁)</strong> và <strong>se(β̂₀)</strong> đo độ chính xác của ước lượng và chỉ ta cách thiết kế thí nghiệm khôn ngoan, <strong>hệ số xác định R² = 1 − SS<sub>E</sub> / SS<sub>T</sub></strong> thực sự nói lên điều gì (và hay bị lạm dụng ra sao), và cách đọc — cũng như điền lại mọi ô bị che trong — <strong>bảng kết quả hồi quy SUMMARY OUTPUT của Excel</strong>.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>11.3 Properties of the Least-Squares Estimators (Tính chất các ước lượng bình phương tối thiểu)</strong>, kèm ước lượng phương sai sai số <strong>σ̂²</strong> (cuối mục <strong>11.2</strong>) và phân rã tổng bình phương / <strong>R²</strong> (mục <strong>11.4 &amp; 11.7–11.8</strong>) — FLM <strong>buổi 53</strong> (trong cụm Chương 11 buổi 51–56, CLO9; trên web là Chương 10). Kiến thức nền đã học: phương sai mẫu chia n − 1 ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a>, tính không chệch và sai số chuẩn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">bài 6.3</a>, và S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>, β̂₁, β̂₀, eᵢ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">bài 10.3</a>. Bạn có thể xem lướt video tóm tắt ngắn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-suy-luan-hoi-quy">bài 10.2</a> — bài 10.4 này đi sâu hơn hẳn với mô phỏng Monte Carlo chứng minh trực tiếp, tính tay từng bước, giải phẫu từng ô Excel và đủ mọi bẫy PT3/FE. Bài tiếp theo: kiểm định t, bảng ANOVA kiểm định F và khoảng tin cậy cho β₁ ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">bài 10.5</a>; hệ số tương quan r ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">bài 10.6</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá đề thi trước khi vào bài</h3>
<p>Mọi công thức trong bài này đều nối thẳng từ bộ ba S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> của bài 10.3. Bạn đọc to từng ký hiệu mới một lần để lúc gặp trong đề thi tiếng Anh hay bảng Excel là nhận ra ngay, không bị ngợp.</p>
<div class="kv-grid">
<div class="kv"><span class="k">SS<sub>T</sub> (Total Sum of Squares — tổng bình phương toàn phần)</span><span class="v">Đọc "ét-ét Tê": SS<sub>T</sub> = S<sub>yy</sub> = Σ(yᵢ − ȳ)² — toàn bộ độ biến thiên của Y quanh trung bình ngang ȳ khi chưa dùng tới x.</span></div>
<div class="kv"><span class="k">SS<sub>R</sub> (Regression Sum of Squares — tổng bình phương hồi quy)</span><span class="v">Đọc "ét-ét E-rờ": SS<sub>R</sub> = Σ(ŷᵢ − ȳ)² = β̂₁·S<sub>xy</sub> — phần biến thiên của Y mà đường thẳng <strong>giải thích được</strong>.</span></div>
<div class="kv"><span class="k">SS<sub>E</sub> (Error / Residual Sum of Squares — tổng bình phương sai số)</span><span class="v">Đọc "ét-ét E": SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² = Σeᵢ² = S<sub>yy</sub> − β̂₁·S<sub>xy</sub> — phần biến thiên <strong>chưa giải thích được</strong> còn rải quanh đường thẳng.</span></div>
<div class="kv"><span class="k">σ̂² = MS<sub>E</sub> (đọc "xích-ma mũ bình" = Mean Square Error)</span><span class="v">Ước lượng không chệch của phương sai sai số σ²: <strong>σ̂² = SS<sub>E</sub> / (n − 2)</strong>. Trong bảng ANOVA của Excel là ô <em>Residual MS</em>.</span></div>
<div class="kv"><span class="k">σ̂ (đọc "xích-ma mũ", cũng hay viết là s)</span><span class="v"><strong>Sai số chuẩn của ước lượng (standard error of the estimate)</strong>: <strong>σ̂ = √σ̂²</strong>, có đúng đơn vị của Y. Trong ô trên cùng của Excel ghi là <em>Standard Error</em>!</span></div>
<div class="kv"><span class="k">se(β̂₁), se(β̂₀) (estimated standard errors — sai số chuẩn ước lượng)</span><span class="v">Độ lệch chuẩn mẫu ước lượng của hệ số góc và tung độ gốc: <strong>se(β̂₁) = √(σ̂² / S<sub>xx</sub>)</strong> và <strong>se(β̂₀) = √(σ̂²·(1/n + x̄²/S<sub>xx</sub>))</strong>.</span></div>
<div class="kv"><span class="k">R² (Coefficient of Determination — hệ số xác định)</span><span class="v">Đọc "E-rờ bình": <strong>R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub></strong> — tỷ lệ biến thiên của Y được đường hồi quy tuyến tính giải thích (luôn nằm trong [0, 1]).</span></div>
<div class="kv"><span class="k">df = n − 2 (degrees of freedom — bậc tự do)</span><span class="v">Bậc tự do của σ̂² và mọi phân phối t trong hồi quy tuyến tính đơn — trừ 2 vì ta đã ước lượng hai tham số β̂₀ và β̂₁ từ dữ liệu.</span></div>
</div>
<p>Những cụm từ khoá tiếng Anh trong đề PT3 và FE thật báo hiệu ngay bài 10.4:</p>
<table>
<thead><tr><th>Từ khoá trong đề thi tiếng Anh</th><th>Nghĩa tiếng Việt</th><th>Công thức / hành động đúng</th></tr></thead>
<tbody>
<tr><td>"error sum of squares" / "residual sum of squares"</td><td>tổng bình phương sai số / phần dư SS<sub>E</sub></td><td>SS<sub>E</sub> = S<sub>yy</sub> − β̂₁·S<sub>xy</sub> (hoặc Σeᵢ²)</td></tr>
<tr><td>"estimated error variance" / "residual mean square MS<sub>E</sub>"</td><td>ước lượng phương sai sai số σ̂²</td><td>σ̂² = SS<sub>E</sub> / (n − 2) — LUÔN chia cho <strong>n − 2</strong>!</td></tr>
<tr><td>"standard error of estimate" / ô trên cùng "Standard Error" (Excel)</td><td>sai số chuẩn của ước lượng σ̂ (KHÔNG phải σ̂² hay se(β̂₁)!)</td><td>σ̂ = √(SS<sub>E</sub> / (n − 2)) = √MS<sub>E</sub></td></tr>
<tr><td>"standard error of the slope se(β̂₁)"</td><td>sai số chuẩn của hệ số góc</td><td>se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub></td></tr>
<tr><td>"standard error of the intercept se(β̂₀)"</td><td>sai số chuẩn của tung độ gốc</td><td>se(β̂₀) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>))</td></tr>
<tr><td>"total corrected sum of squares" + "correlation coefficient r"</td><td>cho SS<sub>T</sub> và r, tìm SS<sub>R</sub> hoặc SS<sub>E</sub></td><td>R² = r² ⇒ SS<sub>R</sub> = R²·SS<sub>T</sub> và SS<sub>E</sub> = (1 − R²)·SS<sub>T</sub></td></tr>
<tr><td>"unbiased estimator" / "degrees of freedom" của β̂₀, β̂₁</td><td>câu lý thuyết Montgomery 11.3</td><td>Cả hai không chệch; chuẩn hoá theo se có phân phối t với <strong>df = n − 2</strong></td></tr>
<tr><td>"SUMMARY OUTPUT" có ô để trống</td><td>bảng kết quả hồi quy của Excel</td><td>Dùng df, SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>, MS = SS/df, σ̂ = √MS<sub>E</sub>, R² = SS<sub>R</sub>/SS<sub>T</sub></td></tr>
</tbody>
</table>

<h3>1. Ước lượng phương sai sai số σ̂² từ SS<sub>E</sub> — và vì sao chia cho n − 2</h3>
<p>Nhắc lại mô hình hồi quy từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">bài 10.3</a>: <strong>Y = β₀ + β₁x + ε</strong>, trong đó nhiễu ngẫu nhiên ε có kỳ vọng 0 và phương sai không đổi chưa biết <strong>σ²</strong>. Muốn biết hệ số góc β̂₁ và tung độ gốc β̂₀ mình ước lượng ra bị rung lắc nhiều hay ít, trước hết ta phải đo xem các điểm dữ liệu rải loe quanh đường thẳng nhiều hay ít — tức là ước lượng <strong>σ²</strong>.</p>
<p>Ở bài 10.3, ta tính tổng bình phương sai số bằng cách bình phương từng phần dư một: <strong>SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² = Σeᵢ²</strong>. Cách này ổn khi n = 5, nhưng khi n = 25 hoặc khi đề thi chỉ đưa S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> mà không cho bảng dữ liệu thô, tính từng eᵢ vừa chậm vừa bất khả thi! Biến đổi đại số cho ta công thức tính nhanh cực gọn (Montgomery mục 11.2):</p>
<div class="formula"><span class="lbl">Công thức tính nhanh tổng bình phương sai số (Montgomery, mục 11.2)</span>SS<sub>E</sub> = Σ<sub>i=1..n</sub> (yᵢ − ŷᵢ)² = S<sub>yy</sub> − β̂₁·S<sub>xy</sub> = S<sub>yy</sub> − (S<sub>xy</sub>)² / S<sub>xx</sub></div>
<p><strong>Trực giác — vì sao S<sub>yy</sub> − β̂₁·S<sub>xy</sub> lại bằng đúng Σeᵢ²?</strong> S<sub>yy</sub> là tổng bình phương độ lệch theo chiều dọc của các điểm yᵢ quanh đường ngang ȳ. Khi bạn nghiêng đường thẳng tới đúng độ dốc β̂₁ = S<sub>xy</sub> / S<sub>xx</sub>, phần biến thiên mà đường thẳng "hút" được là β̂₁·S<sub>xy</sub> = (S<sub>xy</sub>)² / S<sub>xx</sub> (luôn ≥ 0 vì S<sub>xx</sub> &gt; 0 và (S<sub>xy</sub>)² ≥ 0!). Lấy tổng ban đầu trừ đi phần đường thẳng đã hút được sẽ còn lại <em>đúng y chang</em> phần dư bình phương SS<sub>E</sub>! Mẹo thêm: viết dạng <strong>S<sub>yy</sub> − (S<sub>xy</sub>)² / S<sub>xx</sub></strong> giúp bạn tránh sai số làm tròn trung gian nếu β̂₁ là số thập phân vô hạn tuần hoàn.</p>
<p>Bây giờ, làm sao đổi tổng bình phương phần dư SS<sub>E</sub> thành một <strong>ước lượng không chệch (unbiased estimator) của σ²</strong>? Ta chia cho <strong>n − 2</strong>:</p>
<div class="formula"><span class="lbl">Ước lượng không chệch của phương sai sai số σ² &amp; sai số chuẩn phần dư (Montgomery 11.2–11.3)</span>σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) &nbsp;&nbsp;(điều kiện: n ≥ 3)<br>Sai số chuẩn của ước lượng (residual standard error): σ̂ = √σ̂² = √(SS<sub>E</sub> / (n − 2))</div>
<p><strong>Trực giác — VÌ SAO chia cho n − 2 chứ không phải n hay n − 1?</strong></p>
<ul>
<li><strong>Nhớ lại phương sai mẫu một biến (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">bài 5.3</a>):</strong> Khi ước lượng 1 trung bình x̄ từ n số, các độ lệch bị ràng buộc bởi 1 phương trình Σ(xᵢ − x̄) = 0 nên s² = Σ(xᵢ − x̄)² / (n − 1) mất <strong>1 bậc tự do</strong>. Nếu chỉ có n = 1 điểm, nó nằm ngay trên trung bình của chính nó ⇒ độ lệch bằng 0 và bạn còn 1 − 1 = 0 thông tin để đo độ phân tán!</li>
<li><strong>Bây giờ lên đường thẳng (2 tham số):</strong> Để dựng ŷ = β̂₀ + β̂₁x, ta đã dùng dữ liệu để ước lượng <strong>HAI tham số</strong> (β̂₀ và β̂₁). Điều đó ép lên các phần dư <strong>HAI ràng buộc tuyến tính chính xác</strong> (đã chứng minh ở bài 10.3): <strong>Σeᵢ = 0</strong> và <strong>Σxᵢeᵢ = 0</strong>. Hễ chọn xong n − 2 phần dư là 2 phần dư cuối bị khoá cứng!</li>
<li><strong>Hình dung đời thường (hai cây đinh trên bảng):</strong> Chấm bất kỳ <strong>n = 2</strong> điểm nào lên giấy ô ly. Đặt thước nối qua HAI điểm đó thì đường thẳng luôn đi <em>chính xác tuyệt đối</em> qua cả hai — e₁ = 0, e₂ = 0, SS<sub>E</sub> = 0 dù nhiễu thật σ² ngoài đời có lớn cỡ nào! Hai điểm cho bạn đúng <strong>2 − 2 = 0 bậc tự do</strong> để đánh giá độ rải quanh đường thẳng. Phải từ <strong>điểm thứ 3 trở đi (n ≥ 3)</strong> thì điểm mới có cơ hội nằm lệch khỏi đường!</li>
<li><strong>Chứng minh toán học (Montgomery 11.2):</strong> Người ta chứng minh được <strong>E(SS<sub>E</sub>) = (n − 2)·σ²</strong>. Do đó <strong>E(σ̂²) = E(SS<sub>E</sub> / (n − 2)) = σ²</strong> — không chệch! Nếu bạn lỡ chia cho n − 1 hoặc n thì trung bình ước lượng sẽ bị lệch THẤP xuống theo hệ số (n − 2)/(n − 1) hoặc (n − 2)/n. Mục 🐍 bên dưới sẽ chạy mô phỏng Monte Carlo 4,000 mẫu để bạn nhìn tận mắt điều này!</li>
</ul>
<p><strong>σ̂ hiểu bằng lời đời thường là gì?</strong> σ̂ có <strong>đúng đơn vị của Y</strong> (điểm thi, MB, mili-giây, USD). Nó cho biết <strong>khoảng cách dọc điển hình</strong> từ các điểm đo thực tế yᵢ tới đường dự báo ŷᵢ. Nói nôm na, khi sai số phân phối chuẩn, phần lớn dữ liệu thật nằm gọn trong dải khoảng ±2σ̂ quanh đường thẳng. σ̂ càng nhỏ ⇒ đám mây điểm càng ôm sát đường ⇒ dự báo càng sắc nét!</p>
<p><strong>Nếu… thì sao?</strong> (a) Nếu tất cả n điểm nằm thẳng tắp trên cùng một đường thẳng thì sao? Khi đó mọi eᵢ = 0 ⇒ SS<sub>E</sub> = 0 ⇒ σ̂² = 0 và σ̂ = 0 (không có nhiễu!). (b) Nếu bạn thu thập gấp 4 lần số liệu (từ n = 10 lên n = 40) từ cùng một hệ thống có nhiễu thật σ = 5 ms, σ̂ có co về 0 không? <strong>KHÔNG!</strong> Cả SS<sub>E</sub> lẫn (n − 2) đều tăng gần 4 lần nên σ̂ vẫn quanh mốc σ = 5 ms — đo thêm dữ liệu không làm biến mất nhiễu tự nhiên của thế giới thật, mà chỉ giúp ta ước lượng σ ổn định hơn và làm co nhỏ sai số chuẩn se(β̂₁), se(β̂₀) ở Mục 2!</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chia SS<sub>E</sub> cho n − 1 thay vì n − 2, hoặc lẫn lộn giữa σ̂² và σ̂!</strong> Sau 5 chương quen tay chia cho n − 1 khi tính s², phản xạ cơ bắp rất dễ xui bạn bấm SS<sub>E</sub> / (n − 1). Trong hồi quy tuyến tính đơn, mẫu số LUÔN là <strong>n − 2</strong> (ước lượng hai tham số β̂₀ và β̂₁!). Thứ hai, đọc cực kỹ câu hỏi: <em>"estimated error variance"</em> hay <em>"MS<sub>E</sub>"</em> hỏi <strong>σ̂²</strong> (đơn vị bình phương), còn <em>"standard error of the estimate"</em> hay dòng <em>"Standard Error"</em> ở hộp trên cùng của Excel hỏi <strong>σ̂ = √σ̂²</strong> (đơn vị gốc của Y). Đáp án nhiễu trong đề thi gần như lúc nào cũng bày sẵn CẢ HAI số!</p></div>

<h3>2. Tính chất của β̂₁ và β̂₀ — không chệch, phương sai và sai số chuẩn</h3>
<p>Nhớ lại một ý cốt lõi từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-3-uoc-luong-diem">bài 6.3</a>: bất kỳ công thức nào tính ra từ dữ liệu mẫu ngẫu nhiên thì bản thân nó cũng là một <strong>biến ngẫu nhiên (random variable)</strong> có phân phối mẫu riêng. Trong hồi quy tuyến tính đơn, các giá trị xᵢ được xem là đầu vào cố định còn Yᵢ = β₀ + β₁xᵢ + εᵢ là ngẫu nhiên. Vì β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = Σ[(xᵢ − x̄) / S<sub>xx</sub>]·Yᵢ và β̂₀ = ȳ − β̂₁x̄ đều là <strong>tổ hợp tuyến tính của các biến ngẫu nhiên Y₁, …, Y<sub>n</sub></strong>, Montgomery mục 11.3 suy ra chính xác kỳ vọng, phương sai, hiệp phương sai và phân phối của chúng:</p>
<div class="formula"><span class="lbl">Tính chất chính xác của ước lượng bình phương tối thiểu (Montgomery, mục 11.3)</span>Tính không chệch (chỉ cần E(ε) = 0): &nbsp; E(β̂₁) = β₁ &nbsp;&nbsp;và&nbsp;&nbsp; E(β̂₀) = β₀<br>Phương sai lý thuyết (cần V(ε) = σ² không đổi &amp; sai số không tương quan):<br>V(β̂₁) = σ² / S<sub>xx</sub> &nbsp;&nbsp;&nbsp;&nbsp; V(β̂₀) = σ² · (1/n + x̄² / S<sub>xx</sub>)<br>Hiệp phương sai (covariance): &nbsp; Cov(β̂₀, β̂₁) = −x̄ · σ² / S<sub>xx</sub></div>
<p>Ngoài đời thật, phương sai nhiễu σ² chưa biết, nên ta thay σ² bằng ước lượng không chệch <strong>σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2)</strong> rồi lấy căn bậc hai để ra <strong>sai số chuẩn ước lượng (estimated standard errors)</strong>:</p>
<div class="formula"><span class="lbl">Sai số chuẩn ước lượng của β̂₁ và β̂₀ (Montgomery, mục 11.3)</span>se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub><br>se(β̂₀) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>)) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>)</div>
<p><strong>Phân phối mẫu khi sai số có phân phối chuẩn (ε ~ N(0, σ²)):</strong></p>
<ul>
<li>Vì tổ hợp tuyến tính của các biến chuẩn độc lập vẫn là biến chuẩn, ta có <strong>β̂₁ ~ N(β₁, σ² / S<sub>xx</sub>)</strong> và <strong>β̂₀ ~ N(β₀, σ²·(1/n + x̄² / S<sub>xx</sub>))</strong>.</li>
<li>Khi thay σ chưa biết bằng σ̂ (có bậc tự do n − 2), hai tỷ số chuẩn hoá <strong>(β̂₁ − β₁) / se(β̂₁)</strong> và <strong>(β̂₀ − β₀) / se(β̂₀)</strong> tuân theo <strong>phân phối Student t với bậc tự do df = n − 2</strong>! (Đây chính là nền móng cho mọi kiểm định t và khoảng tin cậy ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">bài 10.5</a>. Lưu ý đi thi FE: một số câu lý thuyết FE viết rút gọn là "tung độ gốc/hệ số góc ước lượng có phân phối Student t với bậc tự do n − 2" — đáp án bẫy sẽ ghi <strong>df = n − 1</strong>!)</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Không chệch</span><span class="lz-v">E(β̂₁) = β₁, E(β̂₀) = β₀ và E(σ̂²) = σ². Lặp lại thí nghiệm nhiều lần thì trung bình các ước lượng nhắm trúng phóc tham số thật, không bị lệch hệ thống.</span></div>
<div class="lz-layer"><span class="lz-k">SE hệ số góc</span><span class="lz-v"><strong>se(β̂₁) = σ̂ / √S<sub>xx</sub></strong> — nhỏ đi khi nhiễu σ̂ nhỏ HOẶC khi các giá trị đầu vào xᵢ được trải rộng ra (S<sub>xx</sub> lớn).</span></div>
<div class="lz-layer"><span class="lz-k">SE tung độ gốc</span><span class="lz-v"><strong>se(β̂₀) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>)</strong> — nhỏ nhất khi x̄ = 0 (bằng σ̂ / √n); càng phình to khi x̄ nằm càng xa gốc 0!</span></div>
<div class="lz-layer"><span class="lz-k">Hiệp phương sai</span><span class="lz-v"><strong>Cov(β̂₀, β̂₁) = −x̄·σ² / S<sub>xx</sub></strong> — vì đường hồi quy luôn xoay quanh điểm chốt (x̄, ȳ), nên khi x̄ &gt; 0 mà dốc β̂₁ nhích LÊN thì tung độ gốc β̂₀ tự động bị đè XUỐNG!</span></div>
<div class="lz-layer"><span class="lz-k">Phân phối t</span><span class="lz-v">Khi ε ~ N(0, σ²), cả (β̂₁ − β₁)/se(β̂₁) lẫn (β̂₀ − β₀)/se(β̂₀) đều theo <strong>t<sub>n−2</sub></strong> — động cơ chạy toàn bộ bài 10.5.</span></div>
</div>
<p><strong>Trực giác &amp; bí kíp thiết kế thí nghiệm ẩn trong hai công thức sai số chuẩn!</strong> Đừng chỉ học thuộc mặt chữ — hãy nhìn xem công thức đang mách nước gì cho dân làm thực nghiệm và lập trình:</p>
<ul>
<li><strong>Liên tưởng đời thường cho se(β̂₁) = σ̂ / √S<sub>xx</sub> (ghim thước gỗ bằng hai cây đinh):</strong> Tưởng tượng bạn ghim một cây thước dài 1 mét lên bảng bằng hai cái đinh chỉ cách nhau 2 cm (<strong>S<sub>xx</sub> rất bé</strong>). Một cây đinh chỉ cần nhúc nhích 1 mm là đầu thước đằng kia vung vẩy điên cuồng — bạn chẳng thể xác định chính xác độ nghiêng của thước (<strong>se(β̂₁) rất lớn</strong>)! Bây giờ cắm hai cái đinh cách nhau 80 cm (<strong>S<sub>xx</sub> rất lớn</strong>). Cũng độ rung 1 mm đó nhưng góc nghiêng của cây thước hầu như bất động (<strong>se(β̂₁) siêu nhỏ</strong>)!</li>
<li><strong>Bài học thực chiến khi đi OJT / làm đồ án:</strong> Nếu team chỉ có ngân sách chạy đúng n = 10 đợt load test API (hoặc đo 10 mẫu phòng lab) và muốn ước lượng hệ số góc β₁ chính xác nhất, hãy <strong>trải rộng các mức xᵢ phủ đều miền tuyến tính an toàn</strong> thay vì đo dồn cục quanh một con số! (Nhớ vẫn đặt vài điểm ở giữa để kiểm tra xem xu hướng có bị cong không.)</li>
<li><strong>Liên tưởng đời thường cho se(β̂₀) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>) (cánh tay đòn về x = 0):</strong> Nhớ rằng đường thẳng luôn xoay quanh điểm chốt (x̄, ȳ). Nếu dữ liệu có tâm ngay tại x̄ = 0 thì x̄² / S<sub>xx</sub> = 0 và se(β̂₀) = σ̂ / √n — đạt độ gọn tối đa. Nhưng nếu dữ liệu nằm tít xa 0 (ví dụ x̄ = 150 người dùng đồng thời mà trải hẹp S<sub>xx</sub> nhỏ), chỉ một chút rung ở độ dốc cũng bị khuếch đại qua cánh tay đòn dài 150 đơn vị khi chiếu ngược về trục x = 0, làm se(β̂₀) phình to!</li>
</ul>
<p><strong>Nếu… thì sao?</strong> (a) Nếu bạn kéo giãn khoảng cách mọi xᵢ quanh x̄ lên gấp đôi (giữ nguyên n và σ̂)? Khi đó S<sub>xx</sub> tăng gấp <strong>2² = 4 lần</strong>, nên se(β̂₁) = σ̂ / √S<sub>xx</sub> giảm gọn còn đúng <strong>một nửa</strong> (mục 🐍 bên dưới sẽ cho bạn thấy 1.2649 → 0.6325 → 0.3162!). (b) Nếu bạn dịch toàn bộ cột x về tâm bằng cách lấy xᵢ − x̄ (để x̄ mới = 0)? Hệ số góc β̂₁ và se(β̂₁) KHÔNG đổi, Cov(β̂₀, β̂₁) = 0, và tung độ gốc mới bằng đúng ȳ với sai số chuẩn nhỏ nhất σ̂ / √n!</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba lỗi đại số kinh điển trong se(β̂₁) và se(β̂₀) chuyên tạo ra đáp án nhiễu!</strong> (1) <strong>Quên dấu căn ở S<sub>xx</sub>:</strong> bấm σ̂ / S<sub>xx</sub> thay vì <strong>σ̂ / √S<sub>xx</sub></strong> (nếu S<sub>xx</sub> = 58 thì kết quả bị nhỏ đi tới 7.6 lần!). (2) <strong>Nhầm lẫn giữa σ̂ và σ̂²:</strong> nhét σ̂ (đã lấy căn rồi) vào trong √(σ̂ / S<sub>xx</sub>), HOẶC bê nguyên σ̂² ra ngoài dấu căn! Nhớ song song hai dạng tương đương để không bao giờ đánh nhau: <strong>√(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub></strong>. (3) <strong>Quên bình phương x̄</strong> trong se(β̂₀) — viết nhầm (1/n + x̄ / S<sub>xx</sub>) thay vì <strong>(1/n + x̄² / S<sub>xx</sub>)</strong>, hoặc bấm xong quên lấy căn bậc hai ngoài cùng (ra phương sai V̂(β̂₀) chứ không phải sai số chuẩn se(β̂₀)!).</p></div>

<h3>3. Phân rã biến thiên (SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>) và hệ số xác định R²</h3>
<p>Giả sử bạn phải đoán điểm kiểm tra MAS291 yᵢ của một sinh viên FPTU trong tình trạng <em>bịt mắt</em> — không hề biết bạn đó đã ôn mấy tiếng xᵢ. Cách đoán an toàn nhất cho mọi người là đoán đúng bằng điểm trung bình lớp <strong>ȳ</strong>. Mức sai lệch bình phương tổng cộng của kiểu đoán đường ngang ngây thơ y = ȳ này là <strong>SS<sub>T</sub> = Σ(yᵢ − ȳ)² = S<sub>yy</sub></strong> (<strong>Tổng bình phương toàn phần — Total Sum of Squares</strong>).</p>
<p>Giờ mở bịt mắt ra và dùng đường hồi quy <strong>ŷᵢ = β̂₀ + β̂₁xᵢ</strong>. Ở từng điểm dữ liệu i, toàn bộ độ lệch theo chiều dọc so với trung bình ngang (yᵢ − ȳ) tách đôi cực kỳ gọn gàng thành hai khúc:</p>
<p><strong>(yᵢ − ȳ) = (ŷᵢ − ȳ) + (yᵢ − ŷᵢ)</strong> &nbsp;— tức là: <em>Độ lệch toàn phần = Khúc đường thẳng giải thích được (từ ȳ lên ŷᵢ) + Khúc phần dư eᵢ còn sót lại</em>.</p>
<p>Bình phương hai vế rồi cộng từ i = 1 tới n. Nhờ hai đẳng thức bình phương tối thiểu Σeᵢ = 0 và Σxᵢeᵢ = 0 từ bài 10.3, số hạng tích chéo 2·Σ(ŷᵢ − ȳ)(yᵢ − ŷᵢ) tự triệt tiêu về đúng <strong>0</strong>! Thứ còn lại là một trong những đẳng thức đẹp nhất của thống kê (Montgomery mục 11.4):</p>
<div class="formula"><span class="lbl">Đẳng thức phân rã tổng bình phương ANOVA (Montgomery, mục 11.4)</span>SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub><br>SS<sub>T</sub> = S<sub>yy</sub> = Σ(yᵢ − ȳ)² &nbsp;&nbsp;(Biến thiên toàn phần, df = n − 1)<br>SS<sub>R</sub> = Σ(ŷᵢ − ȳ)² = β̂₁·S<sub>xy</sub> &nbsp;&nbsp;(Phần hồi quy giải thích được, df = 1)<br>SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² = S<sub>yy</sub> − β̂₁·S<sub>xy</sub> &nbsp;&nbsp;(Phần sai số chưa giải thích được, df = n − 2)</div>
<p>Hãy coi <strong>SS<sub>T</sub></strong> là một chiếc bánh 100% đại diện cho toàn bộ sự dao động của Y. Đường hồi quy cắt chiếc bánh đó thành hai miếng không âm: <strong>SS<sub>R</sub></strong> (miếng mô hình tuyến tính giải thích được) và <strong>SS<sub>E</sub></strong> (miếng nhiễu chưa giải thích được). Câu hỏi tự nhiên tiếp theo: <strong>đường thẳng của mình đã giải thích được bao nhiêu phần của chiếc bánh?</strong> Tỷ lệ đó chính là <strong>hệ số xác định R² (coefficient of determination)</strong> (Montgomery mục 11.7–11.8):</p>
<div class="formula"><span class="lbl">Hệ số xác định R² (Montgomery, mục 11.7–11.8)</span>R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub><br>Luôn thoả mãn: 0 ≤ R² ≤ 1 &nbsp;&nbsp;(và trong hồi quy tuyến tính đơn, R² = r²)</div>
<p><strong>Cách diễn giải chuẩn (đúng câu chữ đề thi hay hỏi!):</strong> Nếu <strong>R² = 0.8929</strong>, ta kết luận: <em>"89.29% tổng biến thiên của Y được giải thích bởi mô hình hồi quy tuyến tính đơn theo x (và 10.71% còn lại do các yếu tố khác và biến thiên ngẫu nhiên)."</em></p>
<ul>
<li><strong>R² = 1 (100%):</strong> SS<sub>E</sub> = 0 — mọi điểm dữ liệu nằm khít hoàn toàn trên đường thẳng (phần dư bằng 0 hết).</li>
<li><strong>R² = 0 (0%):</strong> SS<sub>R</sub> = 0 (tức β̂₁ = 0) — đường hồi quy nằm ngang bằng ȳ; biết x chẳng giúp giải thích được chút nào biến thiên tuyến tính của Y.</li>
<li><strong>Cầu nối nhanh sang hệ số tương quan r (dạy trọn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">bài 10.6</a>):</strong> Trong hồi quy tuyến tính <em>đơn</em> (1 biến x), <strong>R² bằng đúng r²</strong> — bình phương của hệ số tương quan mẫu r! Vì đã bình phương nên R² LUÔN không âm ngay cả khi dốc âm (ví dụ r = −0.8 ⇒ R² = (−0.8)² = +0.64). Cực kỳ cảnh giác với dạng đề FE cho SS<sub>T</sub> và r rồi hỏi SS<sub>R</sub>: bạn PHẢI bình phương r trước (<strong>SS<sub>R</sub> = r²·SS<sub>T</sub></strong>, TUYỆT ĐỐI không lấy r·SS<sub>T</sub>)!</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nối từ bài 10.3</span><span class="lz-d">Lấy n, x̄, S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> và β̂₁ = S<sub>xy</sub> / S<sub>xx</sub>. Nhớ SS<sub>T</sub> = S<sub>yy</sub>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tách SS<sub>T</sub></span><span class="lz-d">SS<sub>R</sub> = β̂₁·S<sub>xy</sub> (≥ 0) và SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> (≥ 0). Kiểm SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub>!</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tìm σ̂² &amp; σ̂</span><span class="lz-d">Chia cho <strong>n − 2</strong>: σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2), rồi σ̂ = √σ̂².</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">SE góc &amp; chặn</span><span class="lz-d">se(β̂₁) = σ̂ / √S<sub>xx</sub>; &nbsp; se(β̂₀) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tính R²</span><span class="lz-d">R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub>. Kiểm nhanh: 0 ≤ R² ≤ 1!</span></div>
</div>
<p><strong>Góc kẻ xấu / lạm dụng — bốn cách R² hay bị thổi phồng hoặc hiểu sai trong báo cáo và slide gọi vốn:</strong></p>
<ul>
<li><strong>R² cao KHÔNG chứng minh quan hệ là đường thẳng!</strong> Một đường cong mượt (như y = x² trên đoạn x = 1..10) vẫn có thể đạt R² ≈ 0.95 khi ép đường thẳng qua, nhưng phần dư cong hình chữ U lộ rõ mô hình sai — và năm 1973 Francis Anscombe đã chứng minh qua bộ tứ Anscombe (Anscombe's quartet, xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">bài 10.6</a>) rằng 4 tập dữ liệu hình dạng khác hẳn nhau có thể chung y hệt đường hồi quy và R²! Luôn vẽ đồ thị phần dư.</li>
<li><strong>R² cao KHÔNG chứng minh quan hệ nhân quả (causation)!</strong> Hai chuỗi số cùng tăng dần theo thời gian (ví dụ lưu lượng internet toàn cầu và lượng cà phê tiêu thụ hằng năm) dễ dàng cho R² &gt; 0.90 chỉ vì cùng tăng theo năm.</li>
<li><strong>Kéo giãn khoảng x để "bơm" R² giả tạo:</strong> Mở rộng khoảng đo của x làm SS<sub>T</sub> phình to trong khi nhiễu σ̂ giữ nguyên — thế là R² nhảy vọt lên sát 1 dù sai số dự báo thực tế ±σ̂ chẳng cải thiện nổi một đơn vị nào! Vì vậy kỹ sư LUÔN đọc <strong>σ̂ (theo đơn vị thật)</strong> song song với R².</li>
<li><strong>Nhồi thêm biến rác trong hồi quy đa biến:</strong> Ở mô hình nhiều biến (ngoài chương trình MAS291, giới thiệu ở mục ★), ném thêm cột số ngẫu nhiên vô nghĩa vào KHÔNG BAO GIỜ làm R² giảm — chỉ đẩy R² tiến giả tạo về 1! Đó là lý do Excel in thêm dòng <strong>Adjusted R Square</strong> ngay dưới R Square.</li>
</ul>

<h3>4. Đọc bảng kết quả hồi quy SUMMARY OUTPUT của Excel — từng hộp, từng ô</h3>
<p>Cả đề thi Final Exam MAS291 (hay cắt bảng <code>SUMMARY OUTPUT</code> của Excel rồi xoá vài ô bắt tính lại!) lẫn bài <strong>Computer Project</strong> của môn (dùng Excel Data Analysis ToolPak → Regression) đều xài đúng cấu trúc 3 bảng dưới đây. Hiểu đường nối giữa 3 bảng là bạn đọc gọn bất kỳ bảng Excel nào trong 15 giây — và tự khôi phục được mọi ô đề cố tình che!</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bảng 1 — Regression Statistics (Độ khớp tổng thể &amp; cỡ nhiễu)</div><div class="lz-nsub">Cho <code>Multiple R</code> (= |r| = √R²), <code>R Square</code> (= R²), <code>Adjusted R Square</code>, <code>Standard Error</code> (= <strong>σ̂ = √MS<sub>E</sub></strong>, KHÔNG phải se(β̂₁)!), và <code>Observations</code> (= n).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bảng 2 — ANOVA (Phân rã biến thiên &amp; bậc tự do)</div><div class="lz-nsub">Gồm dòng <code>Regression</code> (df = 1, SS<sub>R</sub>, MS<sub>R</sub>, F), <code>Residual</code> (df = n − 2, SS<sub>E</sub>, <strong>MS<sub>E</sub> = σ̂²</strong>), và <code>Total</code> (df = n − 1, SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>). Mọi con số ở Bảng 1 đều suy trực tiếp từ Bảng 2!</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bảng 3 — Coefficients (Phương trình đường thẳng &amp; độ chính xác từng hệ số)</div><div class="lz-nsub">Dòng <code>Intercept</code> cho β̂₀ và <strong>se(β̂₀)</strong>; dòng <code>X Variable 1</code> cho β̂₁ và <strong>se(β̂₁)</strong>. Các cột <code>t Stat</code> (= Coeff / SE), <code>P-value</code> và <code>Lower/Upper 95%</code> phục vụ kiểm định H₀: β = 0 (học kỹ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">bài 10.5</a>).</div></div></div>
</div>
<p>Đây là bảng tra từng ô dịch nhãn tiếng Anh của Excel sang đúng ký hiệu giáo trình Montgomery:</p>
<table>
<thead><tr><th>Bảng &amp; nhãn trong Excel</th><th>Ký hiệu Montgomery</th><th>Công thức / liên hệ giữa các ô</th></tr></thead>
<tbody>
<tr><td><strong>Regression Statistics → Multiple R</strong></td><td>|r| = √R²</td><td>Luôn ≥ 0! Muốn biết dấu của r, phải nhìn dấu của hệ số góc β̂₁ ở Bảng 3!</td></tr>
<tr><td><strong>Regression Statistics → R Square</strong></td><td>R²</td><td>SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub></td></tr>
<tr><td><strong>Regression Statistics → Adjusted R Square</strong></td><td>R²<sub>adj</sub></td><td>1 − (1 − R²)·(n − 1)/(n − 2) (xem thêm ở mục ★; không phải trọng tâm thi MAS291)</td></tr>
<tr><td><strong>Regression Statistics → Standard Error</strong></td><td>σ̂ (hoặc s)</td><td>√(Residual MS) = √(SS<sub>E</sub> / (n − 2)) — độ rải dọc của phần dư quanh đường!</td></tr>
<tr><td><strong>Regression Statistics → Observations</strong></td><td>n</td><td>Cỡ mẫu = Total df + 1 = Residual df + 2</td></tr>
<tr><td><strong>ANOVA → Regression (df, SS, MS)</strong></td><td>1, SS<sub>R</sub>, MS<sub>R</sub></td><td>df = 1 (hồi quy đơn); SS<sub>R</sub> = SS<sub>T</sub> − SS<sub>E</sub>; MS<sub>R</sub> = SS<sub>R</sub> / 1 = SS<sub>R</sub></td></tr>
<tr><td><strong>ANOVA → Residual (df, SS, MS)</strong></td><td>n − 2, SS<sub>E</sub>, MS<sub>E</sub></td><td>df = n − 2; SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub>; <strong>MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²</strong></td></tr>
<tr><td><strong>ANOVA → Total (df, SS)</strong></td><td>n − 1, SS<sub>T</sub></td><td>df = n − 1; SS<sub>T</sub> = S<sub>yy</sub> = SS<sub>R</sub> + SS<sub>E</sub></td></tr>
<tr><td><strong>ANOVA → F</strong> (nhắc trước bài 10.5)</td><td>F₀</td><td>F₀ = MS<sub>R</sub> / MS<sub>E</sub> = (t Stat của hệ số góc)²</td></tr>
<tr><td><strong>Coefficients → Intercept (Coeff, SE)</strong></td><td>β̂₀, se(β̂₀)</td><td>β̂₀ = ȳ − β̂₁x̄; &nbsp; se(β̂₀) = √(MS<sub>E</sub>·(1/n + x̄²/S<sub>xx</sub>))</td></tr>
<tr><td><strong>Coefficients → X Variable 1 (Coeff, SE)</strong></td><td>β̂₁, se(β̂₁)</td><td>β̂₁ = S<sub>xy</sub> / S<sub>xx</sub>; &nbsp; se(β̂₁) = √(MS<sub>E</sub> / S<sub>xx</sub>); &nbsp; ngoài ra t Stat = β̂₁ / se(β̂₁)</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — CÙNG MỘT bảng Excel nhưng có tới BA ô đều mang nhãn "Standard Error"!</strong> Chính cái tên trùng nhau này làm sinh viên mất điểm oan mỗi kỳ thi: (1) <strong>Regression Statistics → Standard Error</strong> là <strong>σ̂ = √MS<sub>E</sub></strong> (độ nhiễu quanh đường thẳng); (2) <strong>Coefficients → Intercept → Standard Error</strong> là <strong>se(β̂₀)</strong>; (3) <strong>Coefficients → X Variable 1 → Standard Error</strong> là <strong>se(β̂₁)</strong>. Luôn kiểm tra kỹ bạn đang đọc ở BẢNG nào và DÒNG nào! Ngoài ra nhớ để ý <code>Multiple R</code>: Excel luôn in số dương kể cả khi hệ số góc âm (ví dụ nếu β̂₁ = −2.45 và Multiple R = 0.8944 thì hệ số tương quan là r = <strong>−0.8944</strong>, KHÔNG phải +0.8944!).</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Bạn hãy tự tính từng bước trên giấy trước rồi mới đối chiếu khối Python và output thật ngay bên dưới. Độ khó tăng dần từ việc nối tiếp bộ dữ liệu nhỏ của bài 10.3 (Ví dụ 1), sang bài toán cho sẵn tổng tóm tắt kiểu FE (Ví dụ 2), tới bài khôi phục 8 ô bị che trong bảng Excel SUMMARY OUTPUT ngang tầm đề FE (Ví dụ 3).</p>

<h4>Ví dụ 1 (Trọn chuỗi từ dữ liệu thô — nối tiếp ví dụ số giờ học của bài 10.3, n = 5)</h4>
<p><strong>Đề bài.</strong> Xét lại 5 sinh viên FPTU ở Ví dụ 1 bài 10.3 (số giờ học x và điểm kiểm tra y, số liệu giả định): (2, 52), (4, 60), (6, 71), (8, 78), (10, 89). Từ bài 10.3 ta đã có sẵn n = 5, x̄ = 6, ȳ = 70, S<sub>xx</sub> = 40, S<sub>xy</sub> = 184, S<sub>yy</sub> = 850, β̂₁ = 4.6 và β̂₀ = 42.4. Hãy tính: (a) SS<sub>R</sub> và SS<sub>E</sub> bằng công thức tính nhanh, rồi kiểm chứng SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub>; (b) σ̂² và σ̂; (c) se(β̂₁) và se(β̂₀); (d) R² và diễn giải bằng một câu.</p>
<ul>
<li><strong>Nhận diện dạng:</strong> đã có S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>, β̂₁, x̄, n ⇒ chạy đúng chuỗi 5 bước của Montgomery 11.2–11.4.</li>
<li><strong>Bước 1 — Ba tổng bình phương SS<sub>T</sub>, SS<sub>R</sub>, SS<sub>E</sub> (Câu a):</strong><br>
SS<sub>T</sub> = S<sub>yy</sub> = <strong>850.0000</strong>.<br>
SS<sub>R</sub> = β̂₁ · S<sub>xy</sub> = 4.6 · 184 = <strong>846.4000</strong>.<br>
SS<sub>E</sub> = S<sub>yy</sub> − β̂₁ · S<sub>xy</sub> = 850 − 846.4 = <strong>3.6000</strong> (khớp y hệt Σeᵢ² = 3.60 đã tính tay từng dòng ở bài 10.3!).<br>
Kiểm: SS<sub>R</sub> + SS<sub>E</sub> = 846.4 + 3.6 = 850.0 = SS<sub>T</sub> ✓.</li>
<li><strong>Bước 2 — Phương sai sai số σ̂² và sai số chuẩn phần dư σ̂ (Câu b):</strong><br>
Bậc tự do: df = n − 2 = 5 − 2 = <strong>3</strong>.<br>
σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = 3.6 / 3 = <strong>1.2000</strong> điểm².<br>
σ̂ = √1.2000 ≈ <strong>1.0954</strong> điểm.</li>
<li><strong>Bước 3 — Sai số chuẩn ước lượng của hệ số góc và tung độ gốc (Câu c):</strong><br>
se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = √(1.2 / 40) = √0.0300 ≈ <strong>0.1732</strong> điểm/giờ.<br>
se(β̂₀) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>)) = √(1.2 · (1/5 + 6² / 40)) = √(1.2 · (0.2 + 0.9)) = √(1.2 · 1.1) = √1.3200 ≈ <strong>1.1489</strong> điểm.</li>
<li><strong>Bước 4 — Hệ số xác định R² (Câu d):</strong><br>
R² = SS<sub>R</sub> / SS<sub>T</sub> = 846.4 / 850 = 1 − 3.6 / 850 ≈ <strong>0.9958</strong> (99.58%).</li>
<li><strong>Kết luận bằng lời:</strong> 99.58% biến thiên của điểm kiểm tra được giải thích bởi quan hệ hồi quy tuyến tính theo số giờ học, với độ rải phần dư điển hình quanh đường chỉ σ̂ ≈ 1.10 điểm và sai số chuẩn hệ số góc rất gọn se(β̂₁) ≈ 0.1732 điểm/giờ.</li>
</ul>
<pre><code class="language-python">import math
import statistics

# Ví dụ 1: Nối tiếp bộ dữ liệu giờ học của bài 10.3 (n = 5, số liệu giả định)
xs = [2, 4, 6, 8, 10]
ys = [52, 60, 71, 78, 89]
n = len(xs)

x_bar = statistics.mean(xs)
y_bar = statistics.mean(ys)

s_xx = sum((x - x_bar) ** 2 for x in xs)
s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
s_yy = sum((y - y_bar) ** 2 for y in ys)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar

# Các tổng bình phương
ss_t = s_yy
ss_r = b1 * s_xy
ss_e_fast = s_yy - b1 * s_xy
ss_e_direct = sum((y - (b0 + b1 * x)) ** 2 for x, y in zip(xs, ys))

# Ước lượng phương sai sai số sigma_hat^2 và sai số chuẩn phần dư sigma_hat
df = n - 2
sigma2_hat = ss_e_fast / df
sigma_hat = math.sqrt(sigma2_hat)

# Sai số chuẩn ước lượng của hệ số góc và tung độ gốc
se_b1 = math.sqrt(sigma2_hat / s_xx)
se_b0 = math.sqrt(sigma2_hat * (1 / n + (x_bar ** 2) / s_xx))

# Hệ số xác định R^2 và Adjusted R^2
r2 = ss_r / ss_t
r2_check = 1.0 - ss_e_fast / ss_t
adj_r2 = 1.0 - (1.0 - r2) * (n - 1) / (n - 2)
multiple_r = math.sqrt(r2)

print(f"n = {n}, df = n - 2 = {df}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = SST = {ss_t:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"SSR = {ss_r:.4f}, SSE (fast) = {ss_e_fast:.4f}, SSE (direct) = {ss_e_direct:.4f}")
print(f"Check SSR + SSE = {ss_r + ss_e_fast:.4f} == SST ({ss_t:.4f})")
print(f"sigma2_hat = MSE = {sigma2_hat:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"se(b1) = {se_b1:.4f}")
print(f"se(b0) = {se_b0:.4f}")
print(f"R^2 = {r2:.4f} (check 1 - SSE/SST = {r2_check:.4f}), Multiple R = {multiple_r:.4f}, Adj R^2 = {adj_r2:.4f}")</code></pre>
<div class="out">n = 5, df = n - 2 = 3
x_bar = 6.0000, y_bar = 70.0000
Sxx = 40.0000, Sxy = 184.0000, Syy = SST = 850.0000
b1 = 4.6000, b0 = 42.4000
SSR = 846.4000, SSE (fast) = 3.6000, SSE (direct) = 3.6000
Check SSR + SSE = 850.0000 == SST (850.0000)
sigma2_hat = MSE = 1.2000, sigma_hat = 1.0954
se(b1) = 0.1732
se(b0) = 1.1489
R^2 = 0.9958 (check 1 - SSE/SST = 0.9958), Multiple R = 0.9979, Adj R^2 = 0.9944</div>

<h4>Ví dụ 2 (Kiểu đề FE cho số tóm tắt — RAM máy chủ Node.js theo số phòng WebSocket, n = 10)</h4>
<p><strong>Đề bài.</strong> Một nhóm làm đồ án SWP391 đo lượng RAM tiêu thụ y (MB) của máy chủ Node.js theo số phòng WebSocket đang hoạt động x qua n = 10 lần chạy (số liệu giả định). Số liệu tóm tắt cho biết: <strong>n = 10, x̄ = 8.0, S<sub>xx</sub> = 160.0, S<sub>xy</sub> = 400.0, S<sub>yy</sub> = 1120.0</strong>. Tính: (a) hệ số góc β̂₁ và tổng bình phương sai số SS<sub>E</sub>; (b) ước lượng phương sai sai số σ̂² và sai số chuẩn ước lượng σ̂; (c) se(β̂₁) và se(β̂₀); (d) R².</p>
<ul>
<li><strong>Nhận diện dạng:</strong> không có bảng dữ liệu thô — chỉ cho sẵn n, x̄, S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> (đúng kiểu đề FE!). Để ý ta thậm chí không cần ȳ vẫn tính gọn được β̂₁, SS<sub>E</sub>, σ̂², se(β̂₁), se(β̂₀) và R²!</li>
<li><strong>Bước 1 — Hệ số góc β̂₁ và SS<sub>E</sub> (Câu a):</strong><br>
β̂₁ = S<sub>xy</sub> / S<sub>xx</sub> = 400.0 / 160.0 = <strong>2.5000</strong> MB mỗi phòng.<br>
SS<sub>R</sub> = β̂₁ · S<sub>xy</sub> = 2.5 · 400.0 = <strong>1000.0000</strong>.<br>
SS<sub>E</sub> = S<sub>yy</sub> − β̂₁ · S<sub>xy</sub> = 1120.0 − 1000.0 = <strong>120.0000</strong>.</li>
<li><strong>Bước 2 — Phương sai sai số σ̂² và σ̂ (Câu b):</strong><br>
Bậc tự do: df = n − 2 = 10 − 2 = <strong>8</strong> (KHÔNG phải 9!).<br>
σ̂² = SS<sub>E</sub> / (n − 2) = 120.0 / 8 = <strong>15.0000</strong> MB².<br>
σ̂ = √15.0000 ≈ <strong>3.8730</strong> MB.</li>
<li><strong>Bước 3 — Sai số chuẩn se(β̂₁) và se(β̂₀) (Câu c):</strong><br>
se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = √(15.0 / 160.0) = √0.09375 ≈ <strong>0.3062</strong> MB mỗi phòng.<br>
se(β̂₀) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>)) = √(15.0 · (1/10 + 8² / 160.0)) = √(15.0 · (0.1 + 0.4)) = √(15.0 · 0.5) = √7.5 ≈ <strong>2.7386</strong> MB.</li>
<li><strong>Bước 4 — Hệ số xác định R² (Câu d):</strong><br>
R² = 1 − SS<sub>E</sub> / SS<sub>T</sub> = 1 − 120.0 / 1120.0 = 1000.0 / 1120.0 ≈ <strong>0.8929</strong> (89.29%).</li>
<li><strong>Kết luận bằng lời:</strong> Mỗi phòng WebSocket mở thêm kéo lượng RAM tăng ước lượng 2.5000 MB (sai số chuẩn 0.3062 MB/phòng), độ rải nhiễu điển hình quanh đường là 3.8730 MB, và số phòng đang hoạt động giải thích tuyến tính được 89.29% biến thiên bộ nhớ trong 10 đợt đo.</li>
</ul>
<pre><code class="language-python">import math

# Ví dụ 2: Kiểu đề FE cho sẵn thống kê tóm tắt (phòng WebSocket vs. RAM, số giả định)
n = 10
x_bar = 8.0
s_xx = 160.0
s_xy = 400.0
s_yy = 1120.0

df = n - 2
b1 = s_xy / s_xx

ss_t = s_yy
ss_r = b1 * s_xy
ss_e = s_yy - b1 * s_xy

sigma2_hat = ss_e / df
sigma_hat = math.sqrt(sigma2_hat)

se_b1 = math.sqrt(sigma2_hat / s_xx)
se_b0 = math.sqrt(sigma2_hat * (1 / n + (x_bar ** 2) / s_xx))
r2 = 1.0 - ss_e / ss_t

# Đối chiếu 2 bẫy đề hay gặp
trap_df_n1 = ss_e / (n - 1)
trap_se_b1_nosqrt = sigma_hat / s_xx

print(f"n = {n}, df = n - 2 = {df}")
print(f"b1 = Sxy / Sxx = {b1:.4f} MB per room")
print(f"SST = {ss_t:.4f}, SSR = {ss_r:.4f}, SSE = {ss_e:.4f}")
print(f"sigma2_hat = SSE / (n - 2) = {sigma2_hat:.4f} MB^2")
print(f"sigma_hat = {sigma_hat:.4f} MB")
print(f"se(b1) = {se_b1:.4f} MB per room")
print(f"se(b0) = {se_b0:.4f} MB")
print(f"R^2 = {r2:.4f} ({r2 * 100:.2f}%)")
print(f"Trap check (dividing SSE by n - 1 = 9): {trap_df_n1:.4f} (WRONG)")
print(f"Trap check (forgetting sqrt on Sxx): {trap_se_b1_nosqrt:.4f} (WRONG)")</code></pre>
<div class="out">n = 10, df = n - 2 = 8
b1 = Sxy / Sxx = 2.5000 MB per room
SST = 1120.0000, SSR = 1000.0000, SSE = 120.0000
sigma2_hat = SSE / (n - 2) = 15.0000 MB^2
sigma_hat = 3.8730 MB
se(b1) = 0.3062 MB per room
se(b0) = 2.7386 MB
R^2 = 0.8929 (89.29%)
Trap check (dividing SSE by n - 1 = 9): 13.3333 (WRONG)
Trap check (forgetting sqrt on Sxx): 0.0242 (WRONG)</div>

<h4>Ví dụ 3 (Ngang đề FE — khôi phục 8 ô bị mờ trong bảng Excel SUMMARY OUTPUT, n = 8)</h4>
<p><strong>Đề bài.</strong> Một kỹ sư vận hành cloud chạy hồi quy chi phí băng thông hằng tháng y (USD) theo lưu lượng truyền tải x (TB) trong 8 tháng (số liệu giả định: x = 2, 4, 6, 8, 10, 12, 14, 16; y = 24, 35, 42, 54, 58, 70, 79, 86, với x̄ = 9.0 và S<sub>xx</sub> = 168.0). Một phần bảng <code>SUMMARY OUTPUT</code> của Excel bị mờ mất — hãy điền đủ 8 ô còn thiếu từ <strong>[A]</strong> tới <strong>[H]</strong>:</p>
<table>
<thead><tr><th colspan="2">Regression Statistics</th><th colspan="4">ANOVA</th></tr></thead>
<tbody>
<tr><td>Multiple R</td><td><strong>[A]</strong></td><td><em>Source</em></td><td><em>df</em></td><td><em>SS</em></td><td><em>MS</em></td></tr>
<tr><td>R Square</td><td><strong>[B]</strong></td><td>Regression</td><td><strong>[D]</strong></td><td><strong>[E]</strong></td><td>3277.1667</td></tr>
<tr><td>Adjusted R Square</td><td>0.9940</td><td>Residual</td><td><strong>[F]</strong></td><td>16.8333</td><td><strong>[G]</strong></td></tr>
<tr><td>Standard Error</td><td><strong>[C]</strong></td><td>Total</td><td>7</td><td>3294.0000</td><td>—</td></tr>
<tr><td>Observations</td><td>8</td><td colspan="4"><strong>Coefficients:</strong> Intercept = 16.2500 (SE = 1.3051) · Traffic_TB = 4.4167 (SE = <strong>[H]</strong>, t Stat = 34.1775)</td></tr>
</tbody>
</table>
<ul>
<li><strong>Nhận diện dạng:</strong> bảng <code>SUMMARY OUTPUT</code> bị khuyết ô (đúng kiểu đề FE!) ⇒ luôn gỡ từ bảng ANOVA (cột df và SS) trước, rồi đi ngược lên Bảng 1 và đi xuống Bảng 3.</li>
<li><strong>Bước 1 — Điền bậc tự do ANOVA [D] và [F]:</strong><br>
Hồi quy tuyến tính đơn (1 biến x): Regression df = <strong>[D] = 1</strong>.<br>
Observations n = 8 (khớp Total df = n − 1 = 7 ✓) ⇒ Residual df = n − 2 = 8 − 2 = <strong>[F] = 6</strong>. (Kiểm: 1 + 6 = 7 ✓.)</li>
<li><strong>Bước 2 — Điền SS<sub>R</sub> [E] và MS<sub>E</sub> [G]:</strong><br>
SS<sub>R</sub> = SS<sub>T</sub> − SS<sub>E</sub> = 3294.0000 − 16.8333 = <strong>[E] = 3277.1667</strong> (khớp Regression MS = SS<sub>R</sub> / 1 = 3277.1667 ✓!).<br>
MS<sub>E</sub> = σ̂² = SS<sub>E</sub> / df<sub>Res</sub> = 16.8333 / 6 = <strong>[G] = 2.8056</strong> (giữ đủ chữ số 16.833333 / 6 = 2.805556).</li>
<li><strong>Bước 3 — Đi ngược lên Regression Statistics [C], [B], [A]:</strong><br>
Standard Error (của hồi quy) = σ̂ = √MS<sub>E</sub> = √2.805556 ≈ <strong>[C] = 1.6750</strong> USD.<br>
R Square = SS<sub>R</sub> / SS<sub>T</sub> = 3277.1667 / 3294.0000 = 1 − 16.8333 / 3294.0000 ≈ <strong>[B] = 0.9949</strong>.<br>
Multiple R = √(R Square) = √0.994890 ≈ <strong>[A] = 0.9974</strong>. (Và vì hệ số góc +4.4167 &gt; 0 nên r = +0.9974.)</li>
<li><strong>Bước 4 — Tìm sai số chuẩn hệ số góc [H] bằng HAI cách độc lập!</strong><br>
<em>Cách 1 (từ công thức + S<sub>xx</sub>):</em> se(β̂₁) = √(MS<sub>E</sub> / S<sub>xx</sub>) = √(2.805556 / 168.0) = √0.016700 ≈ <strong>[H] = 0.1292</strong> USD/TB.<br>
<em>Cách 2 (từ chính bảng Coefficients khi đề KHÔNG cho S<sub>xx</sub>!):</em> Vì t Stat = Coeff / SE nên se(β̂₁) = 4.4167 / 34.1775 ≈ <strong>0.1292</strong> USD/TB! Hai đường cho ra kết quả giống hệt nhau tới 4 chữ số thập phân!</li>
<li><strong>Điểm cộng tự kiểm:</strong> Để ý ANOVA F = MS<sub>R</sub> / MS<sub>E</sub> = 3277.1667 / 2.805556 = 1168.0990, bằng đúng (t Stat)² = (34.1775)² = 1168.0990 — một đẳng thức cực hay bạn sẽ chứng minh ở bài 10.5!</li>
</ul>
<pre><code class="language-python">import math
import statistics

# Ví dụ 3: Tái dựng trọn bảng Excel SUMMARY OUTPUT từ 8 tháng băng thông cloud (số giả định)
# x = lưu lượng hằng tháng (TB), y = hoá đơn băng thông hằng tháng (USD)
xs = [2, 4, 6, 8, 10, 12, 14, 16]
ys = [24, 35, 42, 54, 58, 70, 79, 86]
n = len(xs)

x_bar = statistics.mean(xs)
y_bar = statistics.mean(ys)
s_xx = sum((x - x_bar) ** 2 for x in xs)
s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
s_yy = sum((y - y_bar) ** 2 for y in ys)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar

ss_t = s_yy
ss_r = b1 * s_xy
ss_e = s_yy - b1 * s_xy

df_reg = 1
df_res = n - 2
df_tot = n - 1

ms_r = ss_r / df_reg
ms_e = ss_e / df_res
sigma_hat = math.sqrt(ms_e)

r2 = ss_r / ss_t
multiple_r = math.sqrt(r2)
adj_r2 = 1.0 - (1.0 - r2) * (n - 1) / (n - 2)
f_stat = ms_r / ms_e

se_b0 = math.sqrt(ms_e * (1 / n + (x_bar ** 2) / s_xx))
se_b1 = math.sqrt(ms_e / s_xx)
t_b0 = b0 / se_b0
t_b1 = b1 / se_b1

print("=== SUMMARY OUTPUT (Reconstructed from n = 8 records) ===")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}, Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print("Regression Statistics:")
print(f"  Multiple R        = {multiple_r:.6f}  (4dp: {multiple_r:.4f})")
print(f"  R Square          = {r2:.6f}  (4dp: {r2:.4f})")
print(f"  Adjusted R Square = {adj_r2:.6f}  (4dp: {adj_r2:.4f})")
print(f"  Standard Error    = {sigma_hat:.6f}  (4dp: {sigma_hat:.4f})")
print(f"  Observations      = {n}")
print("ANOVA:")
print(f"  Regression : df = {df_reg}, SS = {ss_r:.4f}, MS = {ms_r:.4f}, F = {f_stat:.4f}")
print(f"  Residual   : df = {df_res}, SS = {ss_e:.4f}, MS = {ms_e:.4f}")
print(f"  Total      : df = {df_tot}, SS = {ss_t:.4f}")
print("Coefficients:")
print(f"  Intercept  : Coeff = {b0:.4f}, SE = {se_b0:.4f}, t Stat = {t_b0:.4f}")
print(f"  Traffic_TB : Coeff = {b1:.4f}, SE = {se_b1:.4f}, t Stat = {t_b1:.4f}")
print(f"Cross-check F == (t_b1)^2: {f_stat:.4f} == {t_b1 ** 2:.4f}")</code></pre>
<div class="out">=== SUMMARY OUTPUT (Reconstructed from n = 8 records) ===
x_bar = 9.0000, y_bar = 56.0000, Sxx = 168.0000, Sxy = 742.0000, Syy = 3294.0000
Regression Statistics:
  Multiple R        = 0.997442  (4dp: 0.9974)
  R Square          = 0.994890  (4dp: 0.9949)
  Adjusted R Square = 0.994038  (4dp: 0.9940)
  Standard Error    = 1.674979  (4dp: 1.6750)
  Observations      = 8
ANOVA:
  Regression : df = 1, SS = 3277.1667, MS = 3277.1667, F = 1168.0990
  Residual   : df = 6, SS = 16.8333, MS = 2.8056
  Total      : df = 7, SS = 3294.0000
Coefficients:
  Intercept  : Coeff = 16.2500, SE = 1.3051, t Stat = 12.4508
  Traffic_TB : Coeff = 4.4167, SE = 0.1292, t Stat = 34.1775
Cross-check F == (t_b1)^2: 1168.0990 == 1168.0990</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Thay vì tin suông các định lý của Montgomery, ta hãy <strong>tự chạy Python trong 1 giây để chứng kiến tận mắt</strong>! Chương trình dưới đây chỉ dùng thư viện chuẩn Python và chạy hai thí nghiệm:</p>
<ol>
<li><strong>Chứng minh bằng mô phỏng Monte Carlo (4,000 mẫu ngẫu nhiên cỡ n = 6 từ mô hình thật Y = 10 + 3x + ε, σ² = 4):</strong> kiểm chứng rằng trung bình của β̂₁ bám sát 3.0, trung bình β̂₀ bám sát 10.0, độ lệch chuẩn mô phỏng khớp công thức lý thuyết √(σ²/S<sub>xx</sub>) và √(σ²(1/n + x̄²/S<sub>xx</sub>)), và <strong>chỉ duy nhất SS<sub>E</sub> / (n − 2)</strong> đánh trúng σ² = 4.0 còn chia n − 1 hay n đều bị lệch thấp rõ rệt!</li>
<li><strong>Biểu đồ thanh trực quan về thiết kế thí nghiệm:</strong> so sánh se(β̂₁) giữa 3 cách rải 5 giá trị x (dồn cục vs vừa vs trải rộng) ở cùng σ = 2.0, cho thấy kéo rộng x gấp đôi thì se(β̂₁) giảm gọn một nửa.</li>
</ol>
<p>Lưu đoạn mã bên dưới thành tệp <code>ols_properties_sim.py</code> rồi chạy trong terminal:</p>
<pre><code class="language-bash"># macOS / Linux
python3 ols_properties_sim.py

# Windows
py ols_properties_sim.py</code></pre>
<pre><code class="language-python">import math
import random
import statistics

# Phần 1: Mô phỏng Monte Carlo kiểm tính không chệch (b0, b1, sigma2_hat) và vì sao df = n - 2
random.seed(291)
true_b0 = 10.0
true_b1 = 3.0
true_sigma = 2.0
true_sigma2 = true_sigma ** 2

xs = [1.0, 3.0, 5.0, 7.0, 9.0, 11.0]
n = len(xs)
x_bar = statistics.mean(xs)
s_xx = sum((x - x_bar) ** 2 for x in xs)

theo_se_b1 = math.sqrt(true_sigma2 / s_xx)
theo_se_b0 = math.sqrt(true_sigma2 * (1 / n + (x_bar ** 2) / s_xx))

trials = 4000
b0_list = []
b1_list = []
s2_n2_list = []
s2_n1_list = []
s2_n_list = []

for _ in range(trials):
    ys = [true_b0 + true_b1 * x + random.gauss(0, true_sigma) for x in xs]
    y_bar = statistics.mean(ys)
    s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
    s_yy = sum((y - y_bar) ** 2 for y in ys)
    b1 = s_xy / s_xx
    b0 = y_bar - b1 * x_bar
    sse = s_yy - b1 * s_xy

    b0_list.append(b0)
    b1_list.append(b1)
    s2_n2_list.append(sse / (n - 2))
    s2_n1_list.append(sse / (n - 1))
    s2_n_list.append(sse / n)

print("=== PART 1: MONTE CARLO SIMULATION (4,000 SAMPLES, n = 6, true sigma^2 = 4.0) ===")
print(f"True b1 = {true_b1:.4f}  | Mean(b1_hat) = {statistics.mean(b1_list):.4f}  (unbiased!)")
print(f"True b0 = {true_b0:.4f} | Mean(b0_hat) = {statistics.mean(b0_list):.4f} (unbiased!)")
print(f"Theoretical SD(b1_hat) = {theo_se_b1:.4f} | Simulated SD(b1_hat) = {statistics.stdev(b1_list):.4f}")
print(f"Theoretical SD(b0_hat) = {theo_se_b0:.4f} | Simulated SD(b0_hat) = {statistics.stdev(b0_list):.4f}")
print("Estimating true sigma^2 = 4.0000 with different denominators:")
print(f"  SSE / (n - 2) [df = 4]: mean = {statistics.mean(s2_n2_list):.4f}  &lt;-- UNBIASED!")
print(f"  SSE / (n - 1) [df = 5]: mean = {statistics.mean(s2_n1_list):.4f}  &lt;-- biased low by ~20%")
print(f"  SSE / n       [df = 6]: mean = {statistics.mean(s2_n_list):.4f}  &lt;-- biased low by ~33%")

# Phần 2: Thiết kế thí nghiệm -- trải rộng x (tăng Sxx) làm co nhỏ se(b1)
print("")
print("=== PART 2: SPREADING x (LARGER Sxx) SHRINKS se(b1) AT FIXED sigma = 2.0 ===")
designs = [
    ("Clustered x [4.0..6.0]", [4.0, 4.5, 5.0, 5.5, 6.0]),
    ("Medium    x [3.0..7.0]", [3.0, 4.0, 5.0, 6.0, 7.0]),
    ("Wide      x [1.0..9.0]", [1.0, 3.0, 5.0, 7.0, 9.0]),
]
for label, d_xs in designs:
    mx = statistics.mean(d_xs)
    d_sxx = sum((x - mx) ** 2 for x in d_xs)
    d_se_b1 = true_sigma / math.sqrt(d_sxx)
    bar = "#" * int(round(d_se_b1 * 20))
    print(f"  {label} | Sxx = {d_sxx:5.2f} | se(b1) = {d_se_b1:.4f} | {bar}")</code></pre>
<div class="out">=== PART 1: MONTE CARLO SIMULATION (4,000 SAMPLES, n = 6, true sigma^2 = 4.0) ===
True b1 = 3.0000  | Mean(b1_hat) = 2.9949  (unbiased!)
True b0 = 10.0000 | Mean(b0_hat) = 10.0295 (unbiased!)
Theoretical SD(b1_hat) = 0.2390 | Simulated SD(b1_hat) = 0.2446
Theoretical SD(b0_hat) = 1.6504 | Simulated SD(b0_hat) = 1.6744
Estimating true sigma^2 = 4.0000 with different denominators:
  SSE / (n - 2) [df = 4]: mean = 4.0084  &lt;-- UNBIASED!
  SSE / (n - 1) [df = 5]: mean = 3.2067  &lt;-- biased low by ~20%
  SSE / n       [df = 6]: mean = 2.6723  &lt;-- biased low by ~33%

=== PART 2: SPREADING x (LARGER Sxx) SHRINKS se(b1) AT FIXED sigma = 2.0 ===
  Clustered x [4.0..6.0] | Sxx =  2.50 | se(b1) = 1.2649 | #########################
  Medium    x [3.0..7.0] | Sxx = 10.00 | se(b1) = 0.6325 | #############
  Wide      x [1.0..9.0] | Sxx = 40.00 | se(b1) = 0.3162 | ######</div>
<p>Nhìn những con số vừa chạy ra kìa: qua 4,000 mẫu ngẫu nhiên, <code>SSE / (n - 2)</code> đáp ngay <strong>4.0084</strong> sát rạt σ² thật = 4.0000, còn <code>SSE / (n - 1)</code> hụt xuống 3.2067 (lệch thấp đúng tỷ lệ (6−2)/(6−1) = 4/5 = 80%, tức hụt ~20%!) và <code>SSE / n</code> hụt xuống 2.6723 (đúng 4/6 = 2/3, hụt ~33%!). Còn ở Phần 2, chỉ cần trải rộng 5 điểm đo từ [4..6] ra [1..9] là S<sub>xx</sub> tăng gấp 16 lần và se(β̂₁) giảm gọn đúng 4 lần (từ 1.2649 xuống 0.3162)!</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Soi lại các đề PT3 và Final Exam MAS291 thật cho thấy có bốn dạng câu hỏi xuất hiện đều đặn cho đúng phần bài 10.4:</p>
<ul>
<li><strong>Dạng 1 — Lý thuyết tính chất ước lượng &amp; bậc tự do:</strong> hỏi phát biểu nào ĐÚNG/SAI về β̂₀ hoặc β̂₁ (tính không chệch, và phân phối Student t với bậc tự do <strong>n − 2</strong> đấu với bẫy <strong>n − 1</strong>).</li>
<li><strong>Dạng 2 — Tìm SS<sub>R</sub>, SS<sub>E</sub> từ SS<sub>T</sub> và r (dùng R² = r²):</strong> đề cho tổng bình phương toàn phần hiệu chỉnh SS<sub>T</sub> và hệ số tương quan r (đôi khi mang dấu âm!) rồi hỏi SS<sub>R</sub> hoặc SS<sub>E</sub>.</li>
<li><strong>Dạng 3 — Tính se(β̂₁) hoặc se(β̂₀):</strong> hoặc cho 5 cặp dữ liệu thô + σ̂ để tìm se(β̂₁), hoặc cho sẵn n, SS<sub>E</sub>, x̄, S<sub>xx</sub> để tìm se(β̂₀).</li>
<li><strong>Dạng 4 — Đọc / điền ô trống bảng Excel SUMMARY OUTPUT:</strong> cắt một bảng hồi quy Excel thiếu vài số rồi hỏi R², Standard Error (σ̂), MS<sub>E</sub>, Residual df, hoặc rút Coeff và Standard Error ra để tính tiếp thống kê kiểm định (phần kiểm định học kỹ ở bài 10.5).</li>
</ul>
<p>Luyện ngay 5 câu trắc nghiệm kiểu đề thật (số liệu mới, mỗi phương án nhiễu là đáp số của đúng một lỗi sai hay gặp — toàn bộ đã kiểm bằng Python bên dưới):</p>
<ol>
<li><strong>Câu 1 (Lý thuyết — không chệch &amp; bậc tự do).</strong> Phát biểu nào sau đây về các ước lượng hồi quy tuyến tính đơn β̂₀, β̂₁ và σ̂² (dưới giả định sai số chuẩn ε ~ N(0, σ²)) là <strong>SAI</strong>?<br>
A. Cả β̂₀ và β̂₁ đều là các ước lượng không chệch của β₀ và β₁.<br>
B. σ̂² = SS<sub>E</sub> / (n − 2) là ước lượng không chệch của phương sai sai số σ².<br>
C. Tung độ gốc chuẩn hoá (β̂₀ − β₀) / se(β̂₀) có phân phối Student t với <strong>n − 1</strong> bậc tự do.<br>
D. Tăng S<sub>xx</sub> khi giữ nguyên σ² sẽ làm giảm phương sai V(β̂₁).<br>
<em>Đáp án:</em> <strong>C</strong>. Trong hồi quy tuyến tính đơn ta ước lượng HAI tham số (β₀ và β₁) nên phân phối t có <strong>df = n − 2</strong>, KHÔNG phải n − 1! (<em>Vì sao phương án khác dễ gây phân vân:</em> bạn nào quên σ̂² không chệch dễ chọn nhầm B, hoặc quen tay với bậc tự do n − 1 của kiểm định t một mẫu mà tưởng C đúng!)</li>

<li><strong>Câu 2 (Tính SS<sub>R</sub> và SS<sub>E</sub> từ SS<sub>T</sub> và r).</strong> Trong một phân tích hồi quy tuyến tính đơn, tổng bình phương hiệu chỉnh toàn phần là SS<sub>T</sub> = 250,000 và hệ số tương quan mẫu là r = −0.80. Giá trị SS<sub>R</sub> và SS<sub>E</sub> lần lượt là bao nhiêu?<br>
A. SS<sub>R</sub> = 200,000; SS<sub>E</sub> = 50,000<br>
B. SS<sub>R</sub> = 160,000; SS<sub>E</sub> = 90,000<br>
C. SS<sub>R</sub> = −160,000; SS<sub>E</sub> = 410,000<br>
D. SS<sub>R</sub> = 90,000; SS<sub>E</sub> = 160,000<br>
<em>Đáp án:</em> <strong>B</strong>. R² = r² = (−0.80)² = <strong>0.6400</strong> ⇒ SS<sub>R</sub> = 0.64 × 250,000 = <strong>160,000</strong> và SS<sub>E</sub> = 250,000 − 160,000 = <strong>90,000</strong>. (<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A quên bình phương r nên bấm 0.80 × 250,000 = 200,000; C giữ dấu trừ cho R² — vô lý vì tổng bình phương không bao giờ âm!; D tráo ngược SS<sub>R</sub> với SS<sub>E</sub>.)</li>

<li><strong>Câu 3 (Tính se(β̂₁) từ dãy x thô + σ̂).</strong> Một mẫu gồm n = 5 cặp dữ liệu có các giá trị biến độc lập x = 3, 5, 6, 8, 13. Biết sai số chuẩn của ước lượng là σ̂ = 2.40, hãy tính sai số chuẩn ước lượng của hệ số góc se(β̂₁).<br>
A. 0.0414 &nbsp;&nbsp; B. 0.0993 &nbsp;&nbsp; C. 0.2034 &nbsp;&nbsp; D. 0.3151<br>
<em>Đáp án:</em> <strong>D</strong>. x̄ = (3 + 5 + 6 + 8 + 13) / 5 = 35 / 5 = 7.0. S<sub>xx</sub> = (−4)² + (−2)² + (−1)² + 1² + 6² = 16 + 4 + 1 + 1 + 36 = <strong>58.0</strong>. Suy ra se(β̂₁) = √(2.40² / 58) = 2.40 / √58 ≈ <strong>0.3151</strong>. (<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A bấm 2.40 / 58 — quên lấy căn ở S<sub>xx</sub>!; B bấm 2.40² / 58 — quên lấy căn ngoài cùng nên ra phương sai V̂(β̂₁)!; C bấm √(2.40 / 58) — quên bình phương σ̂ trong căn!)</li>

<li><strong>Câu 4 (Tính se(β̂₀) từ số tóm tắt).</strong> Một hồi quy tuyến tính đơn cho n = 7, SS<sub>E</sub> = 18.0, x̄ = 5.0 và S<sub>xx</sub> = 40.0. Sai số chuẩn ước lượng của tung độ gốc se(β̂₀) bằng bao nhiêu?<br>
A. 1.6626 &nbsp;&nbsp; B. 1.5178 &nbsp;&nbsp; C. 0.9820 &nbsp;&nbsp; D. 2.7643<br>
<em>Đáp án:</em> <strong>A</strong>. Trước hết σ̂² = SS<sub>E</sub> / (n − 2) = 18.0 / 5 = <strong>3.6000</strong>. Sau đó se(β̂₀) = √(3.6 · (1/7 + 5² / 40)) = √(3.6 · (0.142857 + 0.625)) = √(3.6 · 0.767857) = √2.764286 ≈ <strong>1.6626</strong>. (Lưu ý: nếu làm tròn sớm 1/7 ≈ 0.1429 sẽ ra 1.6627, lệch 0.0001 — nhớ giữ nguyên phân số trong máy tính!) (<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> B chia SS<sub>E</sub> cho n − 1 = 6; C quên bình phương x̄ thành 5/40 thay vì 25/40; D quên lấy căn bậc hai ở bước cuối!)</li>

<li><strong>Câu 5 (Đọc bảng Excel SUMMARY OUTPUT bị khuyết).</strong> Trong bảng hồi quy tuyến tính đơn của Excel, <code>Observations = 12</code>, bảng ANOVA ghi <code>Residual SS = 85.0</code> và <code>Total SS = 425.0</code>, còn dòng hệ số góc ghi <code>Coefficient = −2.45</code> và <code>Standard Error = 0.35</code>. Giá trị <strong>R Square</strong> và <strong>Standard Error</strong> ở hộp trên cùng (<em>Regression Statistics</em>) lần lượt là bao nhiêu?<br>
A. R Square = 0.2000; Standard Error = 2.9155<br>
B. R Square = 0.8000; Standard Error = 0.3500<br>
C. R Square = 0.8000; Standard Error = 2.7798<br>
D. R Square = 0.8000; Standard Error = 2.9155<br>
<em>Đáp án:</em> <strong>D</strong>. SS<sub>R</sub> = 425.0 − 85.0 = 340.0 ⇒ R² = 340.0 / 425.0 = <strong>0.8000</strong>. Bậc tự do phần dư df = n − 2 = 12 − 2 = 10 ⇒ MS<sub>E</sub> = 85.0 / 10 = 8.5000 ⇒ Standard Error hộp trên cùng = σ̂ = √8.5000 ≈ <strong>2.9155</strong>. (<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A tính SS<sub>E</sub>/SS<sub>T</sub> = 0.20 thay vì 1 − SS<sub>E</sub>/SS<sub>T</sub>; B bốc nhầm se(β̂₁) = 0.35 ở bảng Coefficients lên làm σ̂!; C chia SS<sub>E</sub> cho n − 1 = 11 nên ra √(85/11) = 2.7798!)</li>
</ol>
<pre><code class="language-python">import math
import statistics

# Chương trình kiểm đáp số cho 5 câu trắc nghiệm kiểu đề thật ở mục 🎯

# Câu 1: Lý thuyết (không chệch và df = n - 2)
print("Q1: False statement is df = n - 1 (correct df is n - 2)")

# Câu 2: Cho SST = 250000 và r = -0.8, tìm SSR và SSE
sst_q2 = 250000.0
r_q2 = -0.8
r2_q2 = r_q2 ** 2
ssr_q2 = r2_q2 * sst_q2
sse_q2 = sst_q2 - ssr_q2
trap_q2_nosq = abs(r_q2) * sst_q2
print(f"Q2: R^2 = {r2_q2:.4f}, SSR = {ssr_q2:.2f}, SSE = {sse_q2:.2f} | trap (|r|*SST) = {trap_q2_nosq:.2f}")

# Câu 3: Cho x = [3, 5, 6, 8, 13] và sigma_hat = 2.40, tìm se(b1)
xs_q3 = [3, 5, 6, 8, 13]
x_bar_q3 = statistics.mean(xs_q3)
sxx_q3 = sum((x - x_bar_q3) ** 2 for x in xs_q3)
sigma_q3 = 2.40
se_b1_q3 = math.sqrt((sigma_q3 ** 2) / sxx_q3)
trap_q3_nosqrt = sigma_q3 / sxx_q3
trap_q3_var = (sigma_q3 ** 2) / sxx_q3
trap_q3_sqrt_sigma = math.sqrt(sigma_q3 / sxx_q3)
print(f"Q3: x_bar = {x_bar_q3:.4f}, Sxx = {sxx_q3:.4f}, se(b1) = {se_b1_q3:.4f}")
print(f"    traps: sigma/Sxx = {trap_q3_nosqrt:.4f}, sigma^2/Sxx = {trap_q3_var:.4f}, sqrt(sigma/Sxx) = {trap_q3_sqrt_sigma:.4f}")

# Câu 4: Cho n = 7, SSE = 18.0, x_bar = 5.0, Sxx = 40.0, tìm se(b0)
n_q4 = 7
sse_q4 = 18.0
x_bar_q4 = 5.0
sxx_q4 = 40.0
s2_q4 = sse_q4 / (n_q4 - 2)
se_b0_q4 = math.sqrt(s2_q4 * (1 / n_q4 + (x_bar_q4 ** 2) / sxx_q4))
trap_q4_n1 = math.sqrt((sse_q4 / (n_q4 - 1)) * (1 / n_q4 + (x_bar_q4 ** 2) / sxx_q4))
trap_q4_nox2 = math.sqrt(s2_q4 * (1 / n_q4 + x_bar_q4 / sxx_q4))
trap_q4_var = s2_q4 * (1 / n_q4 + (x_bar_q4 ** 2) / sxx_q4)
print(f"Q4: sigma2_hat = {s2_q4:.4f}, se(b0) = {se_b0_q4:.4f}")
print(f"    traps: df=n-1 -&gt; {trap_q4_n1:.4f}, forgot x_bar^2 -&gt; {trap_q4_nox2:.4f}, forgot sqrt -&gt; {trap_q4_var:.4f}")

# Câu 5: Khôi phục bảng Excel SUMMARY OUTPUT: n = 12, Residual SS = 85.0, Total SS = 425.0
n_q5 = 12
sse_q5 = 85.0
sst_q5 = 425.0
ssr_q5 = sst_q5 - sse_q5
df_res_q5 = n_q5 - 2
mse_q5 = sse_q5 / df_res_q5
se_reg_q5 = math.sqrt(mse_q5)
r2_q5 = ssr_q5 / sst_q5
trap_q5_df11 = math.sqrt(sse_q5 / (n_q5 - 1))
trap_q5_1minus = sse_q5 / sst_q5
print(f"Q5: df_res = {df_res_q5}, SSR = {ssr_q5:.2f}, R^2 = {r2_q5:.4f}, MSE = {mse_q5:.4f}, Standard Error = {se_reg_q5:.4f}")
print(f"    traps: df=11 -&gt; {trap_q5_df11:.4f}, SSE/SST = {trap_q5_1minus:.4f}")</code></pre>
<div class="out">Q1: False statement is df = n - 1 (correct df is n - 2)
Q2: R^2 = 0.6400, SSR = 160000.00, SSE = 90000.00 | trap (|r|*SST) = 200000.00
Q3: x_bar = 7.0000, Sxx = 58.0000, se(b1) = 0.3151
    traps: sigma/Sxx = 0.0414, sigma^2/Sxx = 0.0993, sqrt(sigma/Sxx) = 0.2034
Q4: sigma2_hat = 3.6000, se(b0) = 1.6626
    traps: df=n-1 -&gt; 1.5178, forgot x_bar^2 -&gt; 0.9820, forgot sqrt -&gt; 2.7643
Q5: df_res = 10, SSR = 340.00, R^2 = 0.8000, MSE = 8.5000, Standard Error = 2.9155
    traps: df=11 -&gt; 2.7798, SSE/SST = 0.2000</div>
<div class="callout warn"><strong>Mẹo tự kiểm 5 giây trong phòng thi:</strong> (1) SS<sub>T</sub>, SS<sub>R</sub>, SS<sub>E</sub>, σ̂², se(β̂₁), se(β̂₀) KHÔNG BAO GIỜ âm; (2) SS<sub>R</sub> + SS<sub>E</sub> PHẢI bằng SS<sub>T</sub>, nên cả SS<sub>R</sub> ≤ SS<sub>T</sub> và SS<sub>E</sub> ≤ SS<sub>T</sub>; (3) R² PHẢI nằm trong [0, 1]; (4) Regression df LUÔN bằng 1, Residual df LUÔN bằng n − 2, Total df LUÔN bằng n − 1; (5) Kiểm đơn vị: se(β̂₁) mang đơn vị (Y)/(x), còn σ̂ và se(β̂₀) mang đơn vị của Y!</div>

<h3>Ở công ty làm thế nào</h3>
<p>Hình dung bạn đang thực tập OJT làm backend developer cho dự án kiểu <strong>cuongthai.com (số giả định)</strong> — API Node.js + Express chạy sau PostgreSQL. Trước đợt sinh viên đổ vào luyện thi cuối kỳ, bạn benchmark thời gian phản hồi p95 y (ms) qua n = 10 mức tải đồng thời (từ 40 tới 220 người dùng) trên <strong>hai endpoint khác nhau</strong>:</p>
<ul>
<li><strong>Endpoint A (feed bài học có index &amp; cache):</strong> tải tăng đến đâu độ trễ tăng đều đặn tới đó.</li>
<li><strong>Endpoint B (tìm kiếm chưa đánh index):</strong> tốc độ tăng độ trễ trung bình theo mỗi người dùng gần như y hệt, <em>nhưng</em> hay giật cục thất thường vì xung đột khoá cơ sở dữ liệu.</li>
</ul>
<p>Nếu chỉ nhìn mỗi hệ số góc β̂₁ của bài 10.3, CẢ HAI endpoint trông gần giống hệt nhau (+0.44 ms/người dùng!). Hãy xem chuyện gì lộ ra ngay khi bạn tính thêm <strong>σ̂, se(β̂₁), se(β̂₀) và R²</strong>:</p>
<pre><code class="language-python">import math
import statistics

# Tình huống công ty: Độ trễ API p95 (ms) theo số người dùng đồng thời (số giả định cuongthai.com)
# So sánh 2 endpoint trên cùng n = 10 mức tải
users = [40, 60, 80, 100, 120, 140, 160, 180, 200, 220]
endpoint_a_ms = [44, 53, 62, 69, 80, 87, 98, 105, 114, 123]   # endpoint có index &amp; cache
endpoint_b_ms = [48, 76, 55, 92, 68, 115, 84, 136, 95, 148]  # tìm kiếm chưa index, bị giật khoá

def summarize_ols(name, xs, ys):
    n = len(xs)
    mx = statistics.mean(xs)
    my = statistics.mean(ys)
    sxx = sum((x - mx) ** 2 for x in xs)
    sxy = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    syy = sum((y - my) ** 2 for y in ys)
    b1 = sxy / sxx
    b0 = my - b1 * mx
    ssr = b1 * sxy
    sse = syy - ssr
    mse = sse / (n - 2)
    sigma_hat = math.sqrt(mse)
    se_b1 = math.sqrt(mse / sxx)
    se_b0 = math.sqrt(mse * (1 / n + (mx ** 2) / sxx))
    r2 = ssr / syy
    print(f"--- {name} ---")
    print(f"  Fitted line : y_hat = {b0:.4f} + {b1:.4f}*users")
    print(f"  SST = {syy:.2f}, SSR = {ssr:.2f}, SSE = {sse:.2f}")
    print(f"  sigma2_hat (MSE) = {mse:.4f}, sigma_hat = {sigma_hat:.4f} ms")
    print(f"  se(b1) = {se_b1:.4f} ms/user, se(b0) = {se_b0:.4f} ms")
    print(f"  R^2 = {r2:.4f} ({r2 * 100:.2f}% explained)")

print("Synthetic cuongthai.com load-test comparison (n = 10 runs, users 40..220):")
summarize_ols("Endpoint A (Indexed &amp; Cached)", users, endpoint_a_ms)
summarize_ols("Endpoint B (Unindexed Search)", users, endpoint_b_ms)</code></pre>
<div class="out">Synthetic cuongthai.com load-test comparison (n = 10 runs, users 40..220):
--- Endpoint A (Indexed &amp; Cached) ---
  Fitted line : y_hat = 26.4970 + 0.4385*users
  SST = 6350.50, SSR = 6344.88, SSE = 5.62
  sigma2_hat (MSE) = 0.7030, sigma_hat = 0.8385 ms
  se(b1) = 0.0046 ms/user, se(b0) = 0.6560 ms
  R^2 = 0.9991 (99.91% explained)
--- Endpoint B (Unindexed Search) ---
  Fitted line : y_hat = 34.1455 + 0.4427*users
  SST = 9810.10, SSR = 6468.25, SSE = 3341.85
  sigma2_hat (MSE) = 417.7318, sigma_hat = 20.4385 ms
  se(b1) = 0.1125 ms/user, se(b0) = 15.9907 ms
  R^2 = 0.6593 (65.93% explained)</div>
<div class="note-ct"><strong>Vì sao kỹ sư senior luôn soi σ̂ và R² trước khi ký duyệt kế hoạch tăng tải:</strong> Hai endpoint có hệ số góc gần y hệt nhau (0.4385 vs 0.4427 ms/người dùng), nhưng Endpoint A có độ rải phần dư chưa tới <strong>0.84 ms</strong> (R² = 99.91%, se(β̂₁) = 0.0046 cực chắc tay), còn Endpoint B có <strong>σ̂ = 20.44 ms</strong> — nhiễu gấp 24 lần — với tới 34.07% biến thiên độ trễ không hề do số người dùng giải thích! Cột SS<sub>E</sub> phình to đó báo ngay cho bạn biết phải mở slow-query log PostgreSQL ra thêm index, thay vì đốt tiền nâng CPU một cách mù quáng. Ở công ty, kỹ sư tính ngay các chỉ số này bằng <strong>Excel Data Analysis ToolPak</strong>, hàm SQL dựng sẵn của <strong>PostgreSQL (<code>REGR_R2(y, x)</code>, <code>REGR_SLOPE(y, x)</code>)</strong>, hoặc thư viện <code>statsmodels</code> của Python (muốn học sâu cách đọc trọn bảng OLS trong Python, xem tiếp khoá Statistics &amp; Data Science <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">bài 6.2</a>; muốn học sâu cách R², MSE và RMSE dùng để chấm điểm mô hình ML, xem khoá Machine Learning <a href="/courses/machine-learning/learn?lessonSlug=ml-6-2-metric-hoi-quy">bài 6.2</a>).</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vì sao hồi quy tuyến tính đơn lại chia SS<sub>E</sub> cho n − 2 chứ không chia cho n hay n − 1?"</strong><br>
<em>Cách trả lời ngắn:</em> Vì khi khớp đường thẳng, ta đã dùng dữ liệu để ước lượng <strong>hai</strong> tham số (β̂₀ và β̂₁), tạo ra hai ràng buộc tuyến tính lên phần dư (Σeᵢ = 0 và Σxᵢeᵢ = 0). Do đó chỉ còn n − 2 bậc tự do độc lập — ví dụ với n = 2 điểm, đường thẳng luôn khớp khít với SS<sub>E</sub> = 0 dù nhiễu thật lớn cỡ nào. Chia cho n − 2 giúp σ̂² không chệch (E(σ̂²) = σ²), còn chia n − 1 hay n sẽ ước lượng thấp phương sai nhiễu một cách hệ thống.</li>
<li><strong>"Mô hình A có R² = 0.92, mô hình B có R² = 0.65. Có chắc chắn chọn triển khai mô hình A không?"</strong><br>
<em>Cách trả lời ngắn:</em> Không! R² chỉ đo tỷ lệ biến thiên tuyến tính giải thích được <em>trên chính tập huấn luyện</em>. Mô hình A có thể đang ép đường thẳng lên dữ liệu cong, kéo giãn khoảng x giả tạo, nhồi quá nhiều biến gây học vẹt (overfitting — cần kiểm Adjusted R² và sai số trên tập kiểm thử RMSE/σ̂), hoặc dính tương quan giả theo thời gian. Phải luôn kiểm đồ thị phần dư và σ̂ theo đơn vị nghiệp vụ thực tế trước khi chốt.</li>
<li><strong>"Bạn chỉ đủ thời gian chạy đúng 10 đợt load test để ước lượng độ dốc độ trễ β₁ (ms/người dùng). Bạn sẽ chọn 10 mức số lượng người dùng x thế nào để se(β̂₁) nhỏ nhất?"</strong><br>
<em>Cách trả lời ngắn:</em> Nhìn công thức <strong>se(β̂₁) = σ̂ / √S<sub>xx</sub></strong>, muốn sai số chuẩn nhỏ thì phải làm S<sub>xx</sub> lớn. Do đó ta trải rộng 10 mức x phủ đều toàn bộ vùng tải tuyến tính an toàn thay vì đo dồn cục gần một mức — đồng thời vẫn rải các điểm ở khoảng giữa để phát hiện sớm nếu đường cong độ trễ bắt đầu uốn lên do bão hoà!</li>
</ol>

<h3>★ Nâng cao ngoài giáo trình (không thi MAS291)</h3>
<div class="callout warn"><strong>Lưu ý:</strong> Bốn ý dưới đây nằm ngoài chương trình thi FLM MAS291 (không ra trong PT3 hay FE), nhưng giúp bạn hiểu nốt những dòng còn lại trên bảng Excel và khi đi làm khoa học dữ liệu.</div>
<ul>
<li><strong>Adjusted R² (in ngay dưới R Square trong Excel):</strong> Trong hồi quy đa biến có k biến độc lập, thêm một cột số ngẫu nhiên vô nghĩa KHÔNG BAO GIỜ làm giảm R² — nó chỉ đẩy R² tăng giả tạo. <strong>Adjusted R² = 1 − MS<sub>E</sub> / (SS<sub>T</sub> / (n − 1)) = 1 − (1 − R²)·(n − 1)/(n − k − 1)</strong> phạt mỗi biến thêm vào bằng cách co mẫu số n − k − 1, nên sẽ tự giảm nếu biến mới không thật sự có ích.</li>
<li><strong>Định lý Gauss–Markov (BLUE — Best Linear Unbiased Estimator):</strong> Ngay cả khi ε <em>không</em> phân phối chuẩn — miễn là E(ε) = 0, phương sai σ² đồng nhất và sai số không tương quan — hai ước lượng bình phương tối thiểu β̂₀ và β̂₁ đạt chuẩn <strong>BLUE (ước lượng tuyến tính không chệch tốt nhất)</strong>: trong MỌI ước lượng tuyến tính không chệch khác, không cái nào có phương sai nhỏ hơn V(β̂₁) = σ² / S<sub>xx</sub> và V(β̂₀) = σ²(1/n + x̄² / S<sub>xx</sub>)!</li>
<li><strong>Khi phương sai không đồng nhất (heteroscedasticity):</strong> Nếu phần dư loe rộng hình cái phễu khi x lớn, β̂₀ và β̂₁ vẫn không chệch, <em>nhưng</em> hai công thức chuẩn se(β̂₁) = √(σ̂² / S<sub>xx</sub>) và se(β̂₀) sẽ bị SAI — làm các kiểm định t và khoảng tin cậy mất chuẩn! Khi đi làm, nhà khoa học dữ liệu luôn kiểm biểu đồ phần dư và dùng sai số chuẩn bền vững Huber–White (HC robust standard errors) — học sâu ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">Statistics &amp; Data Science bài 6.3</a>.</li>
<li><strong>Cầu nối sang bài 10.5:</strong> Giờ bạn đã cầm đủ bộ công cụ — β̂₁, se(β̂₁), σ̂² và df = n − 2 — chỉ cần lấy (β̂₁ − 0) / se(β̂₁) là kiểm định được ngay xem hệ số góc thật β₁ có khác 0 có ý nghĩa thống kê không ⇒ bước thẳng sang <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">bài 10.5</a>!</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Đề bài — Kiểm toán thời gian build frontend (số liệu giả định).</strong> Một nhóm đo thời gian build TypeScript y (giây) theo số lượng module biên dịch x qua n = 6 lần build: <strong>(10, 14), (20, 21), (30, 27), (40, 36), (50, 41), (60, 50)</strong>. Tính tay trên giấy TRƯỚC rồi chạy Python đối chiếu từng chữ số:</p>
<ol>
<li>Tính x̄, ȳ, S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> và đường khớp β̂₁, β̂₀ (giữ đủ độ chính xác của phân số β̂₁ = 1245 / 1750!).</li>
<li>Tính SS<sub>R</sub> = β̂₁·S<sub>xy</sub> và SS<sub>E</sub> = S<sub>yy</sub> − β̂₁·S<sub>xy</sub>, kiểm tra SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub> = S<sub>yy</sub>.</li>
<li>Tính σ̂² = SS<sub>E</sub> / (n − 2) (nhớ df = 4!) và sai số chuẩn phần dư σ̂.</li>
<li>Tính se(β̂₁), se(β̂₀) và hệ số xác định R².</li>
<li>Lưu đoạn mã bên dưới thành <code>practice_10_4.py</code>, chạy bằng Python và so từng dòng với bài làm trên giấy.</li>
</ol>
<p><strong>Đạt khi:</strong> Bài tính tay khớp Python tới 4 chữ số thập phân: S<sub>xx</sub> = <strong>1750.0000</strong>, β̂₁ = <strong>0.7114</strong> s/module, β̂₀ = <strong>6.6000</strong> s, SS<sub>E</sub> = <strong>3.7714</strong>, σ̂² = <strong>0.9429</strong>, σ̂ = <strong>0.9710</strong> s, se(β̂₁) = <strong>0.0232</strong>, se(β̂₀) = <strong>0.9040</strong>, và R² = <strong>0.9958</strong> (99.58%).</p>
</div>
<pre><code class="language-python">import math
import statistics

# Thực hành: Thời gian build y (giây) theo số module TypeScript x (n = 6, số giả định)
xs = [10, 20, 30, 40, 50, 60]
ys = [14, 21, 27, 36, 41, 50]
n = len(xs)

x_bar = statistics.mean(xs)
y_bar = statistics.mean(ys)
s_xx = sum((x - x_bar) ** 2 for x in xs)
s_xy = sum((x - x_bar) * (y - y_bar) for x, y in zip(xs, ys))
s_yy = sum((y - y_bar) ** 2 for y in ys)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
ss_r = b1 * s_xy
ss_e = s_yy - ss_r
sigma2_hat = ss_e / (n - 2)
sigma_hat = math.sqrt(sigma2_hat)
se_b1 = math.sqrt(sigma2_hat / s_xx)
se_b0 = math.sqrt(sigma2_hat * (1 / n + (x_bar ** 2) / s_xx))
r2 = ss_r / s_yy

print(f"n = {n}, df = n - 2 = {n - 2}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f} s/module, b0 = {b0:.4f} s")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}, SST = {s_yy:.4f}")
print(f"sigma2_hat = {sigma2_hat:.4f}, sigma_hat = {sigma_hat:.4f} s")
print(f"se(b1) = {se_b1:.4f}, se(b0) = {se_b0:.4f}")
print(f"R^2 = {r2:.4f} ({r2 * 100:.2f}%)")</code></pre>
<div class="out">n = 6, df = n - 2 = 4
x_bar = 35.0000, y_bar = 31.5000
Sxx = 1750.0000, Sxy = 1245.0000, Syy = 889.5000
b1 = 0.7114 s/module, b0 = 6.6000 s
SSR = 885.7286, SSE = 3.7714, SST = 889.5000
sigma2_hat = 0.9429, sigma_hat = 0.9710 s
se(b1) = 0.0232, se(b0) = 0.9040
R^2 = 0.9958 (99.58%)</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Error sum of squares — SS<sub>E</sub> (tổng bình phương sai số)</span><span class="v">Phần biến thiên bình phương chưa giải thích được quanh đường khớp: SS<sub>E</sub> = Σ(yᵢ − ŷᵢ)² = S<sub>yy</sub> − β̂₁·S<sub>xy</sub>.</span></div>
<div class="kv"><span class="k">Estimated error variance — σ̂² = MS<sub>E</sub> (ước lượng phương sai sai số)</span><span class="v">Ước lượng không chệch của σ²: σ̂² = SS<sub>E</sub> / (n − 2), có n − 2 bậc tự do.</span></div>
<div class="kv"><span class="k">Standard error of estimate — σ̂ (sai số chuẩn của ước lượng)</span><span class="v">Căn bậc hai của σ̂² (cùng đơn vị với Y); đo độ rải dọc điển hình quanh đường. Excel in là "Standard Error" ở hộp trên cùng.</span></div>
<div class="kv"><span class="k">Unbiased estimators — β̂₀, β̂₁, σ̂² (ước lượng không chệch)</span><span class="v">E(β̂₀) = β₀, E(β̂₁) = β₁ và E(σ̂²) = σ² — kỳ vọng trúng đúng tham số tổng thể qua nhiều lần lấy mẫu.</span></div>
<div class="kv"><span class="k">Standard error of slope — se(β̂₁) (sai số chuẩn hệ số góc)</span><span class="v">se(β̂₁) = √(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub>; nhỏ đi khi S<sub>xx</sub> được trải rộng.</span></div>
<div class="kv"><span class="k">Standard error of intercept — se(β̂₀) (sai số chuẩn tung độ gốc)</span><span class="v">se(β̂₀) = √(σ̂²·(1/n + x̄² / S<sub>xx</sub>)); tăng mạnh khi x̄ nằm xa 0.</span></div>
<div class="kv"><span class="k">ANOVA identity — SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> (phân rã tổng bình phương)</span><span class="v">Tách biến thiên toàn phần S<sub>yy</sub> thành phần hồi quy giải thích được SS<sub>R</sub> = β̂₁S<sub>xy</sub> cộng phần sai số SS<sub>E</sub>.</span></div>
<div class="kv"><span class="k">Coefficient of determination — R² (hệ số xác định)</span><span class="v">R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub> ∈ [0, 1] — tỷ lệ biến thiên của Y được giải thích tuyến tính bởi x (= r² trong hồi quy đơn).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>SS<sub>E</sub> tính nhanh &amp; σ̂² không chệch (Montgomery 11.2–11.3):</strong> Tính SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub> rồi chia cho <strong>n − 2</strong> để ra <strong>σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2)</strong> — mất 2 bậc tự do vì β̂₀ và β̂₁ tạo 2 ràng buộc Σeᵢ = 0 và Σxᵢeᵢ = 0 (chia cho n − 1 hay n đều bị lệch thấp!).</li>
<li><strong>Tính không chệch &amp; phân phối t:</strong> Cả β̂₀ lẫn β̂₁ đều không chệch; khi sai số chuẩn ε ~ N(0, σ²), chuẩn hoá theo sai số chuẩn ước lượng sẽ ra phân phối Student t với bậc tự do <strong>df = n − 2</strong>.</li>
<li><strong>Sai số chuẩn &amp; thiết kế thí nghiệm:</strong> <strong>se(β̂₁) = σ̂ / √S<sub>xx</sub></strong> và <strong>se(β̂₀) = σ̂·√(1/n + x̄² / S<sub>xx</sub>)</strong>. Trải rộng x (S<sub>xx</sub> lớn) khoá chặt hệ số góc; đặt x quanh 0 làm gọn sai số chuẩn tung độ gốc.</li>
<li><strong>Phân rã biến thiên &amp; R²:</strong> SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> dẫn ra <strong>R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub></strong> (và R² = r² trong hồi quy đơn). Nhớ: R² cao không bao giờ chứng minh tuyến tính hay nhân quả — luôn đọc kèm đồ thị phần dư và σ̂!</li>
<li><strong>Đọc vanh vách bảng Excel SUMMARY OUTPUT:</strong> Phân biệt đủ 3 hộp — <code>Standard Error</code> trên cùng là <strong>σ̂ = √MS<sub>E</sub></strong>, ANOVA <code>Residual MS</code> là <strong>σ̂²</strong> (df = n − 2), Coefficients <code>Standard Error</code> là <strong>se(β̂₀)</strong> và <strong>se(β̂₁)</strong>, còn <code>Multiple R = |r| ≥ 0</code> (nhìn dấu hệ số góc để biết dấu của r!).</li>
<li><strong>Sẵn sàng cho bài 10.5:</strong> Bạn đã nắm đủ mọi nguyên liệu — β̂₁, se(β̂₁), MS<sub>R</sub>, MS<sub>E</sub>, df = n − 2 — để thực hiện kiểm định giả thuyết và dựng khoảng tin cậy cho đường hồi quy!</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thống giải thích tính chất ước lượng bình phương tối thiểu, phương sai phần dư, R² và chẩn đoán mô hình.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Giáo trình mở miễn phí — Chương 12 giải thích R², phân rã biến thiên và cách đọc bảng kết quả hồi quy từ máy tính.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu thư viện chuẩn Python 3 — mô-đun statistics</span><span class="lc-sub">Tài liệu chính thức cho các hàm mean, stdev và linear_regression dùng để kiểm chứng mọi ví dụ trong bài.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Học sâu thêm: Đọc bảng tóm tắt OLS trong statsmodels (Statistics &amp; Data Science 6.2)</span><span class="lc-sub">Xem bảng báo cáo hồi quy Python ánh xạ từng ô sang Excel SUMMARY OUTPUT trên bộ dữ liệu thực tế.</span></span>
</a>
<a class="link-card" href="/courses/machine-learning/learn?lessonSlug=ml-6-2-metric-hoi-quy">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Học sâu thêm: Chỉ số đánh giá hồi quy MAE, MSE, RMSE &amp; R² (Machine Learning 6.2)</span><span class="lc-sub">Xem cách σ̂ (RMSE) và R² từ MAS291 trở thành thước đo chuẩn khi huấn luyện mô hình hồi quy trong Machine Learning.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thi thật MAS291 PT &amp; FE</span><span class="lc-sub">Thi thử bấm giờ với các câu hỏi về σ̂², se(β̂₁), se(β̂₀), R², SS<sub>R</sub>/SS<sub>E</sub>/SS<sub>T</sub> và bảng Excel SUMMARY OUTPUT.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — Hypothesis tests in simple linear regression: is the slope significant?|||10.5 — Kiểm định trong hồi quy tuyến tính đơn: hệ số góc có ý nghĩa không?",
      slug: "mas291-d10-5-kiem-dinh-hoi-quy",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Kiểm định t cho hệ số góc β₁ và tung độ gốc β₀ với n − 2 bậc tự do, kiểm định ý nghĩa hồi quy H₀: β₁ = 0, bảng ANOVA F₀ = MS_R/MS_E = t₀² và khoảng tin cậy cho β₁.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 10 · Lesson 10.5 · Montgomery section 11.4 (11.5 extra reading) — Hypothesis Tests &amp; Confidence Intervals in Regression</span>
<h2>Is the slope real or just random noise? The t-test, ANOVA F<sub>0</sub> = t<sub>0</sub><sup>2</sup>, and confidence intervals for β<sub>1</sub></h2>
<p class="lead">In <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Lesson 10.3</a> you fitted a straight line, and in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Lesson 10.4</a> you measured its uncertainty through σ̂², se(β̂<sub>1</sub>), and se(β̂<sub>0</sub>). Here comes the decisive question of statistical inference: <strong>could that nonzero slope β̂<sub>1</sub> have happened purely by chance from noisy data when the true slope β<sub>1</sub> is zero?</strong> This lesson corresponds to <strong>Montgomery &amp; Runger section 11.4</strong> — <strong>FLM session 54 (CLO9)</strong> (with confidence intervals for the slope and intercept from the start of <strong>section 11.5 as extra reading</strong>: outside the FLM section list, included as the natural counterpart to two-sided testing and unlikely to appear directly on the exam). For a quick video summary before or after reading, see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-suy-luan-hoi-quy">Lesson 10.2</a>.</p>

<h3>0. Read the symbols and exam keywords before the lesson</h3>
<p>Regression inference reuses the exact hypothesis-testing logic from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">Lesson 8.4 (one-sample t-test)</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">Lesson 7.4 (t confidence intervals)</a>, except the parameter is now a regression coefficient (β<sub>1</sub> or β<sub>0</sub>) and the degrees of freedom are <strong>n − 2</strong> instead of n − 1. Memorise how each symbol is pronounced and what each exam phrase signals:</p>
<table>
  <thead>
    <tr><th>Symbol / Exam phrase</th><th>How to read it</th><th>What it signals in MAS291 PT / FE</th></tr>
  </thead>
  <tbody>
    <tr><td><code>β<sub>1,0</sub></code>, <code>β<sub>0,0</sub></code></td><td>"beta-one-naught", "beta-zero-naught"</td><td>The <strong>hypothesised value</strong> in H<sub>0</sub>. Most often β<sub>1,0</sub> = 0 (significance of regression), <em>but</em> exams frequently ask nonzero values like H<sub>0</sub>: β<sub>1</sub> = 1 or H<sub>0</sub>: β<sub>0</sub> = 6.5!</td></tr>
    <tr><td><code>t<sub>0</sub></code></td><td>"t-naught" (observed test statistic)</td><td><code>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>)</code> or <code>(β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>)</code>, following Student's t with <strong>df = n − 2</strong> under H<sub>0</sub>.</td></tr>
    <tr><td><code>MS<sub>R</sub></code>, <code>MS<sub>E</sub></code>, <code>F<sub>0</sub></code></td><td>"mean square regression / error", "F-naught"</td><td>ANOVA table ratios: <code>MS<sub>R</sub> = SS<sub>R</sub> / 1</code>, <code>MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²</code>, and <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code>. In simple linear regression, <strong>F<sub>0</sub> = t<sub>0</sub>²</strong> always holds for H<sub>0</sub>: β<sub>1</sub> = 0.</td></tr>
    <tr><td><code>"test for significance of regression"</code></td><td>Checking whether x linearly helps predict Y</td><td>Always means the two-sided test <strong>H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0</strong>, using either <code>t<sub>0</sub> = β̂<sub>1</sub> / se(β̂<sub>1</sub>)</code> or ANOVA <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code>.</td></tr>
    <tr><td><code>"find the test statistic for testing … is c"</code></td><td>Compute t<sub>0</sub> against hypothesised value c</td><td><strong>Classic exam trap:</strong> if the question gives an Excel table with a <code>t Stat</code> column, Excel's <code>t Stat</code> ALWAYS tests against 0. When <code>c ≠ 0</code>, ignore Excel's <code>t Stat</code> and compute <code>(Coef − c) / SE</code> yourself!</td></tr>
    <tr><td><code>"construct a 95% confidence interval for the slope"</code></td><td>Two-sided CI for β<sub>1</sub> (extra reading)</td><td><code>β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)</code>. Double-check: use <strong>α/2</strong> (not α) and <strong>df = n − 2</strong> (not n − 1). <em>(Montgomery 11.5 is outside the FLM section list — natural counterpart to two-sided tests, unlikely to appear directly on the exam.)</em></td></tr>
  </tbody>
</table>

<h3>1. Why test the slope? The t-test for β<sub>1</sub> (Montgomery 11.4)</h3>
<p>Suppose you record the shoe size <code>x</code> and final exam score <code>y</code> of 10 randomly picked students. Truly, shoe size has nothing to do with MAS291 scores, so the population slope is <strong>β<sub>1</sub> = 0</strong>. Yet if you run least squares on those 10 noisy pairs, will your sample slope β̂<sub>1</sub> come out to be <em>exact</em> 0.0000? Almost never — random variation might give β̂<sub>1</sub> = +0.18 or −0.24 purely by luck. A fitted line can always be tilted a bit by noise.</p>
<p><strong>Intuition (signal-to-noise ratio):</strong> How do you tell a <em>real</em> tilt from random wobble? You measure how many standard errors the estimated slope β̂<sub>1</sub> sits away from the hypothesised value β<sub>1,0</sub>. Exactly like the one-sample t-test <code>(x̄ − μ<sub>0</sub>) / (s / √n)</code> from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">Lesson 8.4</a>, you divide the gap <code>(β̂<sub>1</sub> − β<sub>1,0</sub>)</code> by its estimated standard error <code>se(β̂<sub>1</sub>)</code>:</p>

<div class="formula">
  <span class="lbl">Test statistic for the slope β<sub>1</sub> (Montgomery 11.4)</span>
  H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub><br>
  t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>) = (β̂<sub>1</sub> − β<sub>1,0</sub>) / √(σ̂² / S<sub>xx</sub>)<br>
  Degrees of freedom: df = n − 2 (when ε<sub>i</sub> ~ N(0, σ²) independently)
</div>

<div class="kv-grid">
  <div class="kv"><span class="k">β̂<sub>1</sub></span><span class="v">Least-squares slope estimate from the sample: S<sub>xy</sub> / S<sub>xx</sub>.</span></div>
  <div class="kv"><span class="k">β<sub>1,0</sub></span><span class="v">Hypothesised slope stated in H<sub>0</sub> (equals 0 when testing significance of regression, or a target threshold like an SLA slope).</span></div>
  <div class="kv"><span class="k">se(β̂<sub>1</sub>)</span><span class="v">Estimated standard error of the slope: √(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub>, where σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2).</span></div>
  <div class="kv"><span class="k">df = n − 2</span><span class="v">Two degrees of freedom are used up because both β̂<sub>0</sub> and β̂<sub>1</sub> were estimated from the sample (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Lesson 10.4</a>).</span></div>
</div>

<p><strong>Conditions required (check before trusting the test):</strong></p>
<ol>
  <li><strong>Linearity:</strong> the true mean relationship is linear, E(Y | x) = β<sub>0</sub> + β<sub>1</sub>x.</li>
  <li><strong>Independence:</strong> the random errors ε<sub>1</sub>, …, ε<sub>n</sub> are independent of one another.</li>
  <li><strong>Normality &amp; constant variance:</strong> ε<sub>i</sub> ~ N(0, σ²) with the same σ² at every x. (Under this normality assumption, replacing the unknown σ by σ̂ turns a Z-statistic into a Student t-statistic with <strong>n − 2</strong> degrees of freedom — the same mechanism William Sealy Gosset published under the pseudonym "Student" in 1908 for one-sample means.)</li>
</ol>

<p><strong>The special case you see most often — Test for Significance of Regression (β<sub>1,0</sub> = 0):</strong></p>
<div class="formula">
  <span class="lbl">Test for significance of regression (H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0)</span>
  t<sub>0</sub> = β̂<sub>1</sub> / se(β̂<sub>1</sub>)     with df = n − 2<br>
  Reject H<sub>0</sub> at level α if |t<sub>0</sub>| &gt; t<sub>α/2, n−2</sub> (equivalently, P-value &lt; α)
</div>

<p><strong>Rejection criteria for all three forms of H<sub>1</sub> (Montgomery convention: t<sub>α, ν</sub> is the upper-tail critical point with right-tail area α):</strong></p>
<table>
  <thead>
    <tr><th>Alternative hypothesis H<sub>1</sub></th><th>Rejection region at level α</th><th>Exact P-value (with T ~ t<sub>n−2</sub>)</th></tr>
  </thead>
  <tbody>
    <tr><td>Two-sided: <code>H<sub>1</sub>: β<sub>1</sub> ≠ β<sub>1,0</sub></code></td><td><code>|t<sub>0</sub>| &gt; t<sub>α/2, n−2</sub></code> (either <code>t<sub>0</sub> &gt; t<sub>α/2, n−2</sub></code> or <code>t<sub>0</sub> &lt; −t<sub>α/2, n−2</sub></code>)</td><td><code>2 · P(T ≥ |t<sub>0</sub>|)</code></td></tr>
    <tr><td>Right-tailed: <code>H<sub>1</sub>: β<sub>1</sub> &gt; β<sub>1,0</sub></code></td><td><code>t<sub>0</sub> &gt; t<sub>α, n−2</sub></code></td><td><code>P(T ≥ t<sub>0</sub>)</code></td></tr>
    <tr><td>Left-tailed: <code>H<sub>1</sub>: β<sub>1</sub> &lt; β<sub>1,0</sub></code></td><td><code>t<sub>0</sub> &lt; −t<sub>α, n−2</sub></code></td><td><code>P(T ≤ t<sub>0</sub>)</code></td></tr>
  </tbody>
</table>

<p><strong>What does the P-value mean in regression, and how do you handle it with a paper t-table?</strong> The <strong>P-value</strong> is the probability — <em>assuming H<sub>0</sub> is true</em> — of obtaining a test statistic at least as extreme as the observed value (for a two-sided test, <code>P(|T| ≥ |t<sub>0</sub>|)</code>); it is <strong>NOT</strong> the probability that H<sub>0</sub> is true. For instance, in Example 1 below, <code>P = 0.000227</code> means that if the true slope were really 0, random noise alone would produce <code>|t<sub>0</sub>| ≥ 6.3246</code> only about 2 times in 10,000 samples. On an exam where you only have a printed t-table, you <strong>do not need to compute an exact P-value</strong> — simply compare <code>|t<sub>0</sub>|</code> against <code>t<sub>α/2, n−2</sub></code> (or <code>t<sub>α, n−2</sub></code> for a one-sided test) to decide. If a question asks to <strong>estimate a P-value range from the t-table</strong>, scan across the row <code>df = n − 2</code> to bracket <code>|t<sub>0</sub>|</code> between two adjacent critical values: for example, with <code>df = 8</code>, if <code>|t<sub>0</sub>| = 2.60</code> sits between <code>t<sub>0.025, 8</sub> = 2.3060</code> and <code>t<sub>0.01, 8</sub> = 2.8965</code>, then the one-sided P-value lies in <code>(0.01, 0.025)</code> and the two-sided P-value lies in <code>(0.02, 0.05)</code>.</p>

<p><strong>Everyday analogy (cuongthai.com load test — hypothetical data):</strong> Imagine you deploy a new API endpoint on cuongthai.com and run 10 load tests with increasing concurrent users. Your fitted line rises by +0.73 ms per user. Is the server genuinely slowing down with load, or did Wi-Fi jitter happen to tilt those 10 points upward? The t-test divides that +0.73 ms/user signal by its noise bar se(β̂<sub>1</sub>). If the ratio lands far past ±t<sub>α/2, n−2</sub>, random jitter is no longer a plausible excuse.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Parameter of interest</span><span class="lz-d">Identify whether the question asks about the slope β<sub>1</sub> (most common) or the intercept β<sub>0</sub>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Null hypothesis H<sub>0</sub></span><span class="lz-d">Write H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub> (usually 0, or a specific benchmark value like 0.5 or 2.0).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Alternative H<sub>1</sub></span><span class="lz-d">Read keywords: "significant / differs" → ≠; "exceeds / greater" → &gt;; "less than / below" → &lt;.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Significance level α</span><span class="lz-d">Note α (commonly 0.05, 0.01, or 0.10) and degrees of freedom df = n − 2.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Test statistic t<sub>0</sub></span><span class="lz-d">Compute t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>) using exact intermediate values.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Critical value or P-value</span><span class="lz-d">Compare t<sub>0</sub> against ±t<sub>α/2, n−2</sub> (two-sided) or ±t<sub>α, n−2</sub> (one-sided), or check P-value &lt; α.</span></div>
  <div class="lz-step"><span class="lz-k">Step 7</span><span class="lz-t">Plain-language conclusion</span><span class="lz-d">State whether there is sufficient evidence at level α to support H<sub>1</sub> in the problem's real-world context.</span></div>
</div>

<p><strong>What if… (building intuition by tweaking one piece at a time):</strong></p>
<ul>
  <li><strong>What if you spread x over a wider range (larger S<sub>xx</sub>)?</strong> Because <code>se(β̂<sub>1</sub>) = σ̂ / √S<sub>xx</sub></code> shrinks, <code>|t<sub>0</sub>|</code> grows larger — your test gains higher <strong>power</strong> (easier to detect a real nonzero slope).</li>
  <li><strong>What if measurement noise σ̂ doubles?</strong> Then <code>se(β̂<sub>1</sub>)</code> doubles, cutting <code>|t<sub>0</sub>|</code> in half — a real trend gets drowned out by noise.</li>
  <li><strong>What if you collect more data (larger n)?</strong> Both S<sub>xx</sub> grows (shrinking <code>se(β̂<sub>1</sub>)</code>) and <code>df = n − 2</code> increases (pulling the critical threshold <code>t<sub>α/2, n−2</sub></code> down toward z<sub>α/2</sub>), making real effects much easier to prove.</li>
  <li><strong>What if you switch from a two-sided test to a one-sided test at the same α?</strong> The test statistic <code>t<sub>0</sub></code> stays identical, but the rejection threshold drops from <code>t<sub>α/2, n−2</sub></code> to <code>t<sub>α, n−2</sub></code> (and the P-value is cut in half if <code>t<sub>0</sub></code> is in the predicted direction).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying Excel's <code>t Stat</code> column when H<sub>0</sub> has β<sub>1,0</sub> ≠ 0 or β<sub>0,0</sub> ≠ 0.</strong> Every software package (Excel, statsmodels, R) prints <code>t Stat = Coefficient / Standard Error</code>, which ALWAYS assumes the null value is <strong>zero</strong>. On MAS291 Final Exams, a favourite question shows a full Excel SUMMARY OUTPUT table and then asks for the test statistic for <code>H<sub>1</sub>: β<sub>1</sub> &lt; 1</code> or <code>H<sub>0</sub>: β<sub>0</sub> = 6.5</code>. Students who read Excel's <code>t Stat</code> straight off the table pick the exact distractor the exam author planted! Always check the null value first: if it is not 0, compute <code>(Coef − null_value) / SE</code> by hand.</p></div>

<h3>2. Testing the y-intercept β<sub>0</sub> — when it matters, and when it is meaningless</h3>
<p>The exact same t-test framework applies to the y-intercept β<sub>0</sub> (the expected value of Y when x = 0):</p>

<div class="formula">
  <span class="lbl">Test statistic for the y-intercept β<sub>0</sub> (Montgomery 11.4)</span>
  H<sub>0</sub>: β<sub>0</sub> = β<sub>0,0</sub><br>
  t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>)<br>
  where se(β̂<sub>0</sub>) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>))     and     df = n − 2
</div>

<p><strong>When does testing β<sub>0</sub> make practical sense?</strong> Only when <strong>x = 0 is physically meaningful and lies inside (or right next to) the observed range of x</strong>. Good examples:</p>
<ul>
  <li><strong>Server baseline latency:</strong> x = concurrent extra requests, y = response time (ms). Testing <code>H<sub>0</sub>: β<sub>0</sub> = 40</code> checks whether the zero-load baseline matches a 40 ms budget.</li>
  <li><strong>Sensor zero-calibration:</strong> x = known chemical concentration (mg/L), y = meter reading. Testing <code>H<sub>0</sub>: β<sub>0</sub> = 0</code> verifies whether the sensor has zero offset error when concentration is zero.</li>
  <li><strong>Fixed operating cost:</strong> x = units produced, y = weekly cost. Testing <code>H<sub>0</sub>: β<sub>0</sub> = 12</code> checks whether fixed overhead matches 12 million VND.</li>
</ul>
<p><strong>When is testing β<sub>0</sub> meaningless?</strong> Suppose x = height of university students (155–185 cm) and y = weight (kg). Here x = 0 cm is impossible and lies far outside the data — β̂<sub>0</sub> is pure extrapolation, so testing <code>H<sub>0</sub>: β<sub>0</sub> = 0</code> tells you nothing useful about humans. Also notice a subtle fact from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Lesson 10.4</a>: both β̂<sub>0</sub> and β̂<sub>1</sub> use <strong>df = n − 2</strong> (never n − 1 — an actual FE True/False question tests whether you remember that!).</p>

<h3>3. Analysis of Variance (ANOVA) and the F-test in regression (F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>²)</h3>
<p>Montgomery section 11.4 presents a second, equivalent way to test significance of regression (<code>H<sub>0</sub>: β<sub>1</sub> = 0</code> vs <code>H<sub>1</sub>: β<sub>1</sub> ≠ 0</code>): <strong>Analysis of Variance (ANOVA)</strong>. Recall the variance decomposition identity from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Lesson 10.4</a>:</p>
<div class="formula">
  <span class="lbl">ANOVA sum-of-squares decomposition &amp; F-statistic (Montgomery 11.4)</span>
  SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>     (with df: n − 1 = 1 + (n − 2))<br>
  MS<sub>R</sub> = SS<sub>R</sub> / 1 = SS<sub>R</sub>     ·     MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²<br>
  F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub>     ~ F<sub>1, n−2</sub> under H<sub>0</sub>: β<sub>1</sub> = 0<br>
  Reject H<sub>0</sub> if F<sub>0</sub> &gt; F<sub>α, 1, n−2</sub>
</div>

<p><strong>Intuition (explained variance per degree of freedom vs noise per degree of freedom):</strong> The regression line spends just <strong>1 degree of freedom</strong> (estimating the slope β̂<sub>1</sub> beyond the flat mean ȳ) to explain <code>SS<sub>R</sub></code> units of squared variation, giving <code>MS<sub>R</sub> = SS<sub>R</sub> / 1</code>. Meanwhile, the remaining unexplained scatter <code>SS<sub>E</sub></code> is spread across <strong>n − 2 degrees of freedom</strong>, giving average noise per degree of freedom <code>MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²</code>. Under <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>, both <code>MS<sub>R</sub></code> and <code>MS<sub>E</sub></code> estimate σ², so their ratio <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code> hovers around 1. When <code>β<sub>1</sub> ≠ 0</code>, <code>E(MS<sub>R</sub>) = σ² + β<sub>1</sub>²·S<sub>xx</sub></code> jumps far above <code>σ²</code>, making <code>F<sub>0</sub></code> large — which is why the ANOVA F-test is <strong>always upper-tailed</strong> (reject only when <code>F<sub>0</sub> &gt; F<sub>α, 1, n−2</sub></code>).</p>

<p><strong>What is the F-distribution, and how do you read an F-table?</strong> An <strong>F-distribution</strong> with degrees of freedom <code>(ν<sub>1</sub>, ν<sub>2</sub>)</code> is the distribution of the ratio of two independent chi-square (χ²) random variables each divided by its degrees of freedom — equivalently, a <strong>ratio of two independent sample variances</strong>. Because variances are squared quantities, F is <strong>always non-negative (≥ 0)</strong> and <strong>right-skewed</strong> (upper-tailed). Unlike the t-table (one df), an F-table requires <strong>two degrees of freedom in strict order</strong>: first pick the table/page for right-tail area <code>α</code> (e.g. α = 0.05), then locate <strong>numerator df</strong> (column) <code>ν<sub>1</sub> = df<sub>R</sub> = 1</code> and <strong>denominator df</strong> (row) <code>ν<sub>2</sub> = df<sub>E</sub> = n − 2</code> — never swap them! <em>Table lookup example:</em> for <code>n = 10</code> and <code>α = 0.05</code>, open the α = 0.05 F-table, intersect column <code>df<sub>num</sub> = 1</code> with row <code>df<sub>den</sub> = 10 − 2 = 8</code>, and read <strong>F<sub>0.05, 1, 8</sub> = 5.3177</strong> (matching <code>t<sub>0.025, 8</sub>² ≈ 2.3060²</code>; Montgomery's 2-decimal F-table prints <code>5.32</code>).</p>

<table>
  <thead>
    <tr><th>Source of Variation</th><th>Sum of Squares (SS)</th><th>Degrees of Freedom (df)</th><th>Mean Square (MS)</th><th>F<sub>0</sub></th></tr>
  </thead>
  <tbody>
    <tr><td>Regression</td><td><code>SS<sub>R</sub> = β̂<sub>1</sub> · S<sub>xy</sub></code></td><td><code>1</code></td><td><code>MS<sub>R</sub> = SS<sub>R</sub> / 1</code></td><td><code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code></td></tr>
    <tr><td>Error (Residual)</td><td><code>SS<sub>E</sub> = S<sub>yy</sub> − β̂<sub>1</sub> · S<sub>xy</sub></code></td><td><code>n − 2</code></td><td><code>MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²</code></td><td></td></tr>
    <tr><td>Total</td><td><code>SS<sub>T</sub> = S<sub>yy</sub></code></td><td><code>n − 1</code></td><td></td><td></td></tr>
  </tbody>
</table>

<p><strong>The golden identity in simple linear regression — why F<sub>0</sub> = t<sub>0</sub>² ALWAYS:</strong> Let us prove it in three clean lines of algebra! From <code>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub></code> we have <code>S<sub>xy</sub> = β̂<sub>1</sub> · S<sub>xx</sub></code>, so <code>SS<sub>R</sub> = β̂<sub>1</sub> · S<sub>xy</sub> = β̂<sub>1</sub>² · S<sub>xx</sub></code>. Now plug into <code>F<sub>0</sub></code>:</p>
<div class="formula">
  <span class="lbl">Exact equivalence of ANOVA F-test and two-sided t-test for H<sub>0</sub>: β<sub>1</sub> = 0</span>
  F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = (β̂<sub>1</sub>² · S<sub>xx</sub>) / σ̂² = [ β̂<sub>1</sub> / √(σ̂² / S<sub>xx</sub>) ]² = [ β̂<sub>1</sub> / se(β̂<sub>1</sub>) ]² = t<sub>0</sub>²<br>
  And for the critical values:     F<sub>α, 1, n−2</sub> = (t<sub>α/2, n−2</sub>)²
</div>

<p>Notice how powerful this check is during an exam: if you compute <code>t<sub>0</sub></code> from a regression problem and someone asks for <code>F<sub>0</sub></code> (or vice versa), squaring <code>t<sub>0</sub></code> gives <code>F<sub>0</sub></code> immediately — and if an ANOVA table has missing cells, you can cross-check <code>F<sub>0</sub></code> against <code>(t Stat)²</code> to catch arithmetic slips! (And in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">Lesson 10.6</a>, you will see that testing zero population correlation <code>H<sub>0</sub>: ρ = 0</code> yields the exact same <code>t<sub>0</sub></code>.)</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Two-sided H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0</span><span class="lz-v">Both t-test and ANOVA F-test give the <strong>exact same P-value and decision</strong> because F<sub>0</sub> = t<sub>0</sub>² and F<sub>α, 1, n−2</sub> = (t<sub>α/2, n−2</sub>)².</span></div>
  <div class="lz-layer"><span class="lz-k">One-sided H<sub>1</sub>: β<sub>1</sub> &gt; 0 or β<sub>1</sub> &lt; 0</span><span class="lz-v"><strong>Must use t-test!</strong> F<sub>0</sub> = t<sub>0</sub>² erases the sign of β̂<sub>1</sub>, so ANOVA F cannot tell a positive slope from a negative slope.</span></div>
  <div class="lz-layer"><span class="lz-k">Nonzero null H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub> ≠ 0</span><span class="lz-v"><strong>Must use t-test!</strong> Standard ANOVA F only tests β<sub>1</sub> = 0 (whether x explains any linear variance at all).</span></div>
  <div class="lz-layer"><span class="lz-k">Testing intercept H<sub>0</sub>: β<sub>0</sub> = β<sub>0,0</sub></span><span class="lz-v"><strong>Must use t-test!</strong> ANOVA F is strictly about the slope(s), never about β<sub>0</sub>.</span></div>
  <div class="lz-layer"><span class="lz-k">Multiple regression (beyond MAS291)</span><span class="lz-v">With k predictors x<sub>1</sub>, …, x<sub>k</sub>, ANOVA F tests all slopes together (β<sub>1</sub> = … = β<sub>k</sub> = 0), while each t-test tests one individual slope β<sub>j</sub> = 0.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "fail to reject H<sub>0</sub>: β<sub>1</sub> = 0" does NOT mean X and Y are unrelated!</strong> Failing to reject H<sub>0</sub>: β<sub>1</sub> = 0 only tells you that a <em>straight line</em> shows no statistically significant linear trend. There are two completely different reasons this can happen: (1) X truly has no effect on Y, OR (2) X and Y follow a <strong>curved (nonlinear)</strong> relationship such as a parabola Y = X² or an inverted U-shape (see Worked Example 4 below!), OR your sample size n was too small to detect a real slope. Always look at a scatter plot before declaring "X does not affect Y".</p></div>

<h3>4. Confidence interval for the slope β<sub>1</sub> (and β<sub>0</sub>) — extra reading (Montgomery 11.5), the 1-to-1 bridge with two-sided tests</h3>
<p><em>Exam-scope note:</em> Confidence intervals for β<sub>1</sub> (<strong>Montgomery section 11.5</strong>) are outside the official FLM section list; we include them as the natural continuation of two-sided hypothesis testing (unlikely to appear directly on the MAS291 exam, yet indispensable in real engineering work). A hypothesis test answers a yes/no question ("is β<sub>1</sub> different from 0?"), whereas a <strong>confidence interval</strong> answers the richer engineering question ("what range of plausible values could the true slope β<sub>1</sub> take?"). Because <code>(β̂<sub>1</sub> − β<sub>1</sub>) / se(β̂<sub>1</sub>) ~ t<sub>n−2</sub></code>, inverting the pivot gives the exact <code>100(1 − α)%</code> two-sided confidence interval for the slope and the intercept:</p>

<div class="formula">
  <span class="lbl">100(1 − α)% confidence intervals for β<sub>1</sub> and β<sub>0</sub> (Montgomery 11.5 — extra reading)</span>
  Slope β<sub>1</sub>:     β̂<sub>1</sub> − t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)  ≤  β<sub>1</sub>  ≤  β̂<sub>1</sub> + t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)<br>
  Intercept β<sub>0</sub>:     β̂<sub>0</sub> − t<sub>α/2, n−2</sub> · se(β̂<sub>0</sub>)  ≤  β<sub>0</sub>  ≤  β̂<sub>0</sub> + t<sub>α/2, n−2</sub> · se(β̂<sub>0</sub>)
</div>

<p><strong>The 1-to-1 duality between CI and two-sided test:</strong> At significance level α, you <strong>reject H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub></strong> against <code>H<sub>1</sub>: β<sub>1</sub> ≠ β<sub>1,0</sub></code> <strong>if and only if</strong> the value <code>β<sub>1,0</sub></code> lies <strong>outside</strong> the <code>100(1 − α)%</code> two-sided confidence interval for β<sub>1</sub>. In particular, if the 95% CI for β<sub>1</sub> is <code>(0.9531, 2.0469)</code>, then 0 is NOT inside the interval ⇒ you immediately know H<sub>0</sub>: β<sub>1</sub> = 0 is rejected at α = 0.05! Conversely, if the 95% CI is <code>(−0.12, 0.85)</code>, then 0 IS inside ⇒ fail to reject H<sub>0</sub>: β<sub>1</sub> = 0 at α = 0.05.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Exam asks: "Is the regression significant?" / "Is there a linear relationship?"</div><div class="lz-nsub">Two-sided test H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0. Use t<sub>0</sub> = β̂<sub>1</sub> / se(β̂<sub>1</sub>) (df = n − 2) OR ANOVA F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>².</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Exam asks: "Test H<sub>1</sub>: β<sub>1</sub> &gt; c" or "H<sub>1</sub>: β<sub>1</sub> &lt; c" or "H<sub>0</sub>: β<sub>1</sub> = c" (c ≠ 0)</div><div class="lz-nsub">Use t-test ONLY: t<sub>0</sub> = (β̂<sub>1</sub> − c) / se(β̂<sub>1</sub>) with df = n − 2. Ignore Excel's pre-printed t Stat!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Exam asks: "Test that the population y-intercept is c"</div><div class="lz-nsub">Use t-test ONLY: t<sub>0</sub> = (β̂<sub>0</sub> − c) / se(β̂<sub>0</sub>) with df = n − 2. Ignore Excel's pre-printed t Stat when c ≠ 0!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Extra practice asks: "Construct a 100(1 − α)% confidence interval for β<sub>1</sub>" (Montgomery 11.5 — outside FLM)</div><div class="lz-nsub">Compute β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>). Always check α/2 (not α) and df = n − 2 (not n − 1).</div></div></div>
</div>

<div class="callout warn">
  <strong>Adversary's angle — how dishonest reports abuse regression p-values (and how to spot them):</strong>
  <ul>
    <li><strong>P-hacking &amp; cherry-picking data points:</strong> A marketing team wants to claim "ad spend significantly boosts sales (p &lt; 0.05)." If the full quarter gives p = 0.14, an unscrupulous analyst drops two "inconvenient" weeks or tries 15 different date windows until one subset hits p = 0.03, then publishes only that subset. For a deeper look at p-hacking and the ASA statement on p-values, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">Statistics &amp; Data Science Lesson 5.2</a>.</li>
    <li><strong>Confusing statistical significance with practical importance:</strong> With n = 50,000 log rows, even a tiny slope of +0.002 ms per user can produce t<sub>0</sub> = 6.0 and p &lt; 0.0001 ("highly significant!"). Yet adding 100 users adds only 0.2 ms — totally negligible in production. <strong>Defence:</strong> never report a p-value alone; always demand the <strong>95% confidence interval for β<sub>1</sub></strong> (effect size in real units) plus a residual check!</li>
  </ul>
</div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Basic — summary statistics): Significance of regression, ANOVA table, and 95% CI for β<sub>1</sub></h4>
<p><strong>Problem (hypothetical data):</strong> An instructor records weekly self-study hours <code>x</code> and quiz score <code>y</code> for <code>n = 10</code> students, obtaining <code>S<sub>xx</sub> = 80</code>, <code>S<sub>xy</sub> = 120</code>, and <code>S<sub>yy</sub> = 216</code>. At significance level <code>α = 0.05</code>: (a) test for significance of regression using a t-test, (b) build the ANOVA table and verify <code>F<sub>0</sub> = t<sub>0</sub>²</code>, and (c) construct a 95% confidence interval for β<sub>1</sub>.</p>
<p><strong>Identify the type:</strong> Keyword <em>"significance of regression"</em> ⇒ two-sided test <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> vs <code>H<sub>1</sub>: β<sub>1</sub> ≠ 0</code> with <code>df = n − 2 = 8</code>.</p>
<ol>
  <li><strong>Slope estimate:</strong> β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = 120 / 80 = <strong>1.5000</strong> (points per study hour).</li>
  <li><strong>Sums of squares:</strong> SS<sub>R</sub> = β̂<sub>1</sub> · S<sub>xy</sub> = 1.5 × 120 = <strong>180.0000</strong> · SS<sub>T</sub> = S<sub>yy</sub> = <strong>216.0000</strong> · SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> = 216 − 180 = <strong>36.0000</strong>.</li>
  <li><strong>Error variance and standard error of slope:</strong> df = n − 2 = 10 − 2 = 8. MS<sub>E</sub> = σ̂² = SS<sub>E</sub> / 8 = 36 / 8 = <strong>4.5000</strong> (so σ̂ = √4.5 ≈ 2.1213). Then se(β̂<sub>1</sub>) = √(σ̂² / S<sub>xx</sub>) = √(4.5 / 80) = √0.05625 ≈ <strong>0.2372</strong> (keep exact 0.2371708… in your calculator).</li>
  <li><strong>Part (a) — t-test:</strong> t<sub>0</sub> = (1.5 − 0) / √0.05625 = √40 ≈ <strong>6.3246</strong>. From the t-table with df = 8 and α/2 = 0.025, <code>t<sub>0.025, 8</sub> = 2.3060</code>. Since <code>|t<sub>0</sub>| = 6.3246 &gt; 2.3060</code> (P-value = 0.000227 &lt; 0.05), we <strong>reject H<sub>0</sub></strong>.</li>
  <li><strong>Part (b) — ANOVA F-test:</strong> MS<sub>R</sub> = SS<sub>R</sub> / 1 = 180.0000, MS<sub>E</sub> = 4.5000 ⇒ F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = 180 / 4.5 = <strong>40.0000</strong>. Cross-check: t<sub>0</sub>² = (√40)² = <strong>40.0000</strong> ✓ and F<sub>0.05, 1, 8</sub> = (2.3060)² = <strong>5.3177</strong>. Since 40.0000 &gt; 5.3177, we reach the exact same decision: reject H<sub>0</sub>.</li>
  <li><strong>Part (c) — 95% CI for β<sub>1</sub>:</strong> 1.5000 ± 2.3060 × 0.2371708… = 1.5000 ± 0.5469 = <strong>(0.9531, 2.0469)</strong>. Because 0 lies outside (0.9531, 2.0469), this agrees 100% with rejecting H<sub>0</sub>: β<sub>1</sub> = 0 at α = 0.05!</li>
</ol>
<p><strong>Conclusion:</strong> At α = 0.05, there is strong evidence of a positive linear relationship between weekly study hours and quiz scores; each extra hour is estimated to raise the score by between 0.9531 and 2.0469 points (95% confidence).</p>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Example 1: Test for significance of regression from summary statistics
n = 10
s_xx = 80.0
s_xy = 120.0
s_yy = 216.0
alpha = 0.05

b1 = s_xy / s_xx
ss_r = b1 * s_xy
ss_t = s_yy
ss_e = ss_t - ss_r

df_reg = 1
df_res = n - 2
df_tot = n - 1

ms_r = ss_r / df_reg
ms_e = ss_e / df_res
sigma_hat = math.sqrt(ms_e)
se_b1 = math.sqrt(ms_e / s_xx)

# Test H0: beta_1 = 0 vs H1: beta_1 != 0
t0 = (b1 - 0.0) / se_b1
t_crit = t_ppf(1.0 - alpha / 2.0, df_res)
p_val = 2.0 * (1.0 - t_cdf(abs(t0), df_res))

# ANOVA F-test
f0 = ms_r / ms_e
f_crit = t_crit ** 2

# 95% confidence interval for beta_1
margin = t_crit * se_b1
ci_lo = b1 - margin
ci_hi = b1 + margin

print(f"n = {n}, df = n - 2 = {df_res}")
print(f"b1 = {b1:.4f}")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}, SST = {ss_t:.4f}")
print(f"MSR = {ms_r:.4f}, MSE = sigma2_hat = {ms_e:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"se(b1) = {se_b1:.4f}")
print(f"t0 = {t0:.4f}, t_crit(0.025, {df_res}) = {t_crit:.4f}, P-value = {p_val:.6f}")
print(f"F0 = MSR / MSE = {f0:.4f}, t0^2 = {t0**2:.4f}, F_crit = t_crit^2 = {f_crit:.4f}")
print(f"95% CI for beta_1: ({ci_lo:.4f}, {ci_hi:.4f})")
print("Decision:", "Reject H0" if abs(t0) &gt; t_crit else "Fail to reject H0")</code></pre>
<div class="out">n = 10, df = n - 2 = 8
b1 = 1.5000
SSR = 180.0000, SSE = 36.0000, SST = 216.0000
MSR = 180.0000, MSE = sigma2_hat = 4.5000, sigma_hat = 2.1213
se(b1) = 0.2372
t0 = 6.3246, t_crit(0.025, 8) = 2.3060, P-value = 0.000227
F0 = MSR / MSE = 40.0000, t0^2 = 40.0000, F_crit = t_crit^2 = 5.3177
95% CI for beta_1: (0.9531, 2.0469)
Decision: Reject H0</div>

<h4>Example 2 (Intermediate — raw data, one-sided test with β<sub>1,0</sub> ≠ 0)</h4>
<p><strong>Problem (hypothetical data):</strong> A backend engineer measures background queue completion time <code>y</code> (seconds) against the number of parallel jobs <code>x</code> across <code>n = 8</code> runs: <code>x = [2, 4, 6, 8, 10, 12, 14, 16]</code> and <code>y = [3.1, 4.4, 5.8, 7.6, 8.5, 10.2, 11.4, 13.0]</code>. The service contract (SLA) permits at most <code>0.50</code> extra seconds per job. Does the data provide strong evidence at <code>α = 0.05</code> that the true slope exceeds <code>0.50</code> s/job?</p>
<p><strong>Identify the type:</strong> Keyword <em>"exceeds 0.50"</em> ⇒ right-tailed t-test <code>H<sub>0</sub>: β<sub>1</sub> = 0.50</code> vs <code>H<sub>1</sub>: β<sub>1</sub> &gt; 0.50</code> with <code>df = 8 − 2 = 6</code>. (ANOVA F CANNOT be used here because it is one-sided AND β<sub>1,0</sub> ≠ 0!)</p>
<ol>
  <li><strong>Means:</strong> x̄ = 72 / 8 = <strong>9.0000</strong> · ȳ = 64.0 / 8 = <strong>8.0000</strong>.</li>
  <li><strong>Corrected sums of squares and products:</strong>
    S<sub>xx</sub> = (−7)² + (−5)² + (−3)² + (−1)² + 1² + 3² + 5² + 7² = <strong>168.0000</strong><br>
    S<sub>xy</sub> = (−7)(−4.9) + (−5)(−3.6) + (−3)(−2.2) + (−1)(−0.4) + 1(0.5) + 3(2.2) + 5(3.4) + 7(5.0) = 34.3 + 18.0 + 6.6 + 0.4 + 0.5 + 6.6 + 17.0 + 35.0 = <strong>118.4000</strong><br>
    S<sub>yy</sub> = (−4.9)² + (−3.6)² + (−2.2)² + (−0.4)² + 0.5² + 2.2² + 3.4² + 5.0² = <strong>83.6200</strong>.</li>
  <li><strong>Fitted slope and intercept:</strong> β̂<sub>1</sub> = 118.4 / 168 = 0.7047619… ≈ <strong>0.7048</strong> s/job · β̂<sub>0</sub> = 8.0 − (118.4 / 168) × 9.0 ≈ <strong>1.6571</strong> s.</li>
  <li><strong>Error variance and SE:</strong> SS<sub>R</sub> = (118.4)² / 168 ≈ 83.4438 · SS<sub>E</sub> = 83.62 − 83.4438 = 0.1761905… ≈ <strong>0.1762</strong> · MS<sub>E</sub> = σ̂² = 0.1761905 / 6 ≈ <strong>0.0294</strong> (σ̂ ≈ 0.1714) · se(β̂<sub>1</sub>) = √(0.02936508 / 168) = 0.0132209… ≈ <strong>0.0132</strong>.</li>
  <li><strong>Test statistic:</strong> t<sub>0</sub> = (0.7047619 − 0.50) / 0.0132209 = <strong>15.4877</strong>. (<em>Rounding note:</em> if you plugged in the pre-rounded values (0.7048 − 0.50) / 0.0132, you would get 15.5152 — slightly off due to early rounding. Always keep full precision in calculator memory until the final step!)</li>
  <li><strong>Decision:</strong> One-sided critical value <code>t<sub>0.05, 6</sub> = 1.9432</code>. Since <code>t<sub>0</sub> = 15.4877 &gt; 1.9432</code> (one-sided P-value = 0.000002 &lt; 0.05), we <strong>reject H<sub>0</sub></strong>.</li>
</ol>
<p><strong>Conclusion:</strong> At α = 0.05, the data proves that each additional parallel job adds significantly more than 0.50 s of queue time — the service violates its SLA slope budget.</p>
<pre><code class="language-python">import math
from statistics import mean
from tk import t_cdf, t_ppf

# Example 2: One-sided test with beta_{1,0} != 0 from raw data
x = [2, 4, 6, 8, 10, 12, 14, 16]
y = [3.1, 4.4, 5.8, 7.6, 8.5, 10.2, 11.4, 13.0]
n = len(x)
beta1_0 = 0.50
alpha = 0.05

x_bar = mean(x)
y_bar = mean(y)
s_xx = sum((xi - x_bar) ** 2 for xi in x)
s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
s_yy = sum((yi - y_bar) ** 2 for yi in y)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
ss_r = b1 * s_xy
ss_e = s_yy - ss_r
df = n - 2
mse = ss_e / df
sigma_hat = math.sqrt(mse)
se_b1 = math.sqrt(mse / s_xx)

# H0: beta_1 = 0.50 vs H1: beta_1 &gt; 0.50 (right-tailed)
t0 = (b1 - beta1_0) / se_b1
t_crit = t_ppf(1.0 - alpha, df)
p_val_right = 1.0 - t_cdf(t0, df)

print(f"n = {n}, df = {df}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}, MSE = {mse:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"se(b1) = {se_b1:.4f}")
print(f"t0 (H0: beta_1 = {beta1_0}) = {t0:.4f}")
print(f"t_crit(0.05, {df}) = {t_crit:.4f}, one-sided P-value = {p_val_right:.6f}")
print("Decision:", "Reject H0 (slope &gt; 0.50)" if t0 &gt; t_crit else "Fail to reject H0")</code></pre>
<div class="out">n = 8, df = 6
x_bar = 9.0000, y_bar = 8.0000
Sxx = 168.0000, Sxy = 118.4000, Syy = 83.6200
b1 = 0.7048, b0 = 1.6571
SSR = 83.4438, SSE = 0.1762, MSE = 0.0294, sigma_hat = 0.1714
se(b1) = 0.0132
t0 (H0: beta_1 = 0.5) = 15.4877
t_crit(0.05, 6) = 1.9432, one-sided P-value = 0.000002
Decision: Reject H0 (slope &gt; 0.50)</div>

<h4>Example 3 (Final Exam level — Excel SUMMARY OUTPUT with nonzero null tests for β<sub>0</sub> and β<sub>1</sub>)</h4>
<p><strong>Problem (hypothetical data):</strong> A retail chain regresses weekly store revenue <code>y</code> (million VND) on weekly ad spend <code>x</code> (million VND) across <code>n = 20</code> stores and obtains the following Excel <code>SUMMARY OUTPUT</code>:</p>
<table>
  <thead>
    <tr><th>Coefficients Table</th><th>Coefficients</th><th>Standard Error</th><th>t Stat (Excel default: H<sub>0</sub>: β = 0)</th></tr>
  </thead>
  <tbody>
    <tr><td>Intercept</td><td><code>14.20</code></td><td><code>1.60</code></td><td><code>8.8750</code></td></tr>
    <tr><td>X Variable 1 (Ad Spend)</td><td><code>1.72</code></td><td><code>0.20</code></td><td><code>8.6000</code></td></tr>
  </tbody>
</table>
<p>Also given from the ANOVA box: <code>Residual df = 18</code>, <code>Residual SS = 72.00</code>, <code>Residual MS = 4.00</code>, <code>Standard Error (σ̂) = 2.00</code>.</p>
<p>At <code>α = 0.05</code>: (a) test whether the population y-intercept differs from 12.0 million VND (<code>H<sub>0</sub>: β<sub>0</sub> = 12.0</code> vs <code>H<sub>1</sub>: β<sub>0</sub> ≠ 12.0</code>); (b) test whether the marginal return per million VND of ads is <em>less than</em> 2.0 million VND (<code>H<sub>0</sub>: β<sub>1</sub> = 2.0</code> vs <code>H<sub>1</sub>: β<sub>1</sub> &lt; 2.0</code>); (c) construct a 99% confidence interval for β<sub>1</sub> and verify the ANOVA F<sub>0</sub> value.</p>
<p><strong>Identify the type:</strong> Direct FE format! Both (a) and (b) test <strong>nonzero</strong> null hypotheses, so Excel's pre-printed <code>t Stat</code> values (8.8750 and 8.6000) are <strong>traps</strong> — ignore them for (a) and (b)!</p>
<ol>
  <li><strong>Degrees of freedom:</strong> df = n − 2 = 20 − 2 = <strong>18</strong> (also printed directly in the ANOVA Residual df cell).</li>
  <li><strong>Part (a) — Intercept test (H<sub>0</sub>: β<sub>0</sub> = 12.0 vs H<sub>1</sub>: β<sub>0</sub> ≠ 12.0):</strong><br>
    t<sub>0</sub> = (β̂<sub>0</sub> − 12.0) / se(β̂<sub>0</sub>) = (14.20 − 12.0) / 1.60 = 2.20 / 1.60 = <strong>1.3750</strong>.<br>
    Two-sided critical value <code>t<sub>0.025, 18</sub> = 2.1009</code>. Since <code>|1.3750| &lt; 2.1009</code> (P = 0.1860 &gt; 0.05), we <strong>fail to reject H<sub>0</sub></strong> — baseline revenue without ads is consistent with 12.0 million VND.</li>
  <li><strong>Part (b) — Left-tailed slope test (H<sub>0</sub>: β<sub>1</sub> = 2.0 vs H<sub>1</sub>: β<sub>1</sub> &lt; 2.0):</strong><br>
    t<sub>0</sub> = (β̂<sub>1</sub> − 2.0) / se(β̂<sub>1</sub>) = (1.72 − 2.0) / 0.20 = −0.28 / 0.20 = <strong>−1.4000</strong>.<br>
    Left-tailed critical value <code>−t<sub>0.05, 18</sub> = −1.7341</code>. Since <code>t<sub>0</sub> = −1.4000 &gt; −1.7341</code> (it does NOT fall to the left of −1.7341; one-sided P = 0.0893 &gt; 0.05), we <strong>fail to reject H<sub>0</sub></strong> — not enough evidence at α = 0.05 to claim the marginal return is below 2.0.</li>
  <li><strong>Part (c) — 99% CI for β<sub>1</sub> &amp; ANOVA check:</strong><br>
    For 99% CI, α/2 = 0.005 ⇒ <code>t<sub>0.005, 18</sub> = 2.8784</code>.<br>
    99% CI = 1.72 ± 2.8784 × 0.20 = 1.72 ± 0.5757 = <strong>(1.1443, 2.2957)</strong>.<br>
    ANOVA check for H<sub>0</sub>: β<sub>1</sub> = 0: from <code>se(β̂<sub>1</sub>) = √(MS<sub>E</sub> / S<sub>xx</sub>)</code> ⇒ <code>S<sub>xx</sub> = 4.00 / 0.20² = 100.00</code> ⇒ <code>SS<sub>R</sub> = 1.72² × 100 = 295.84</code> ⇒ <code>F<sub>0</sub> = 295.84 / 4.00 = 73.9600</code>, which equals Excel's default <code>(8.6000)² = 73.9600</code> ✓!</li>
</ol>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Example 3: Reading Excel SUMMARY OUTPUT — testing beta_0 = 12 and beta_1 = 2.0 (left-tailed)
n = 20
df = n - 2
b0 = 14.20
se_b0 = 1.60
b1 = 1.72
se_b1 = 0.20
ss_e = 72.00
ms_e = ss_e / df
sigma_hat = math.sqrt(ms_e)

# Recover ANOVA cells from the table
s_xx = ms_e / (se_b1 ** 2)
ss_r = (b1 ** 2) * s_xx
ss_t = ss_r + ss_e
ms_r = ss_r / 1.0
f0 = ms_r / ms_e
r2 = ss_r / ss_t
mult_r = math.sqrt(r2)

t_excel_b0 = b0 / se_b0
t_excel_b1 = b1 / se_b1

# (a) H0: beta_0 = 12.0 vs H1: beta_0 != 12.0, alpha = 0.05
t0_b0 = (b0 - 12.0) / se_b0
t_crit_a = t_ppf(0.975, df)
p_val_a = 2.0 * (1.0 - t_cdf(abs(t0_b0), df))

# (b) H0: beta_1 = 2.0 vs H1: beta_1 &lt; 2.0, alpha = 0.05
t0_b1 = (b1 - 2.0) / se_b1
t_crit_b = -t_ppf(0.95, df)
p_val_b = t_cdf(t0_b1, df)

# (c) 99% confidence interval for beta_1
t_crit_99 = t_ppf(0.995, df)
ci99_lo = b1 - t_crit_99 * se_b1
ci99_hi = b1 + t_crit_99 * se_b1

print(f"n = {n}, df = {df}, sigma_hat = {sigma_hat:.4f}, MSE = {ms_e:.4f}")
print(f"Sxx = {s_xx:.4f}, SSR = {ss_r:.4f}, SST = {ss_t:.4f}, R^2 = {r2:.4f}, Multiple R = {mult_r:.4f}")
print(f"Excel default t Stat: intercept = {t_excel_b0:.4f}, slope = {t_excel_b1:.4f}")
print(f"ANOVA F0 = {f0:.4f}, (slope t Stat)^2 = {t_excel_b1**2:.4f}")
print(f"(a) H0: beta_0 = 12 -&gt; t0 = {t0_b0:.4f}, t_crit(0.025, 18) = {t_crit_a:.4f}, P = {p_val_a:.4f} -&gt; Fail to reject H0")
print(f"(b) H0: beta_1 = 2.0 (H1: &lt; 2.0) -&gt; t0 = {t0_b1:.4f}, -t_crit(0.05, 18) = {t_crit_b:.4f}, P = {p_val_b:.4f} -&gt; Fail to reject H0")
print(f"(c) 99% CI for beta_1: t_crit(0.005, 18) = {t_crit_99:.4f} -&gt; ({ci99_lo:.4f}, {ci99_hi:.4f})")</code></pre>
<div class="out">n = 20, df = 18, sigma_hat = 2.0000, MSE = 4.0000
Sxx = 100.0000, SSR = 295.8400, SST = 367.8400, R^2 = 0.8043, Multiple R = 0.8968
Excel default t Stat: intercept = 8.8750, slope = 8.6000
ANOVA F0 = 73.9600, (slope t Stat)^2 = 73.9600
(a) H0: beta_0 = 12 -&gt; t0 = 1.3750, t_crit(0.025, 18) = 2.1009, P = 0.1860 -&gt; Fail to reject H0
(b) H0: beta_1 = 2.0 (H1: &lt; 2.0) -&gt; t0 = -1.4000, -t_crit(0.05, 18) = -1.7341, P = 0.0893 -&gt; Fail to reject H0
(c) 99% CI for beta_1: t_crit(0.005, 18) = 2.8784 -&gt; (1.1443, 2.2957)</div>

<h4>Example 4 (Conceptual trap): Exact nonlinear relation Y = X² still gives t<sub>0</sub> = 0 and F<sub>0</sub> = 0</h4>
<p><strong>Problem:</strong> Consider the 7 exact points <code>x = [−3, −2, −1, 0, 1, 2, 3]</code> and <code>y = [9, 4, 1, 0, 1, 4, 9]</code> (literally <code>y = x²</code>). Run the test for significance of regression <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>.</p>
<ol>
  <li>By symmetry, x̄ = 0 and ȳ = 28 / 7 = 4.</li>
  <li>S<sub>xy</sub> = (−3)(5) + (−2)(0) + (−1)(−3) + 0(−4) + 1(−3) + 2(0) + 3(5) = <strong>0.0000</strong>!</li>
  <li>Therefore β̂<sub>1</sub> = <strong>0.0000</strong>, SS<sub>R</sub> = <strong>0.0000</strong>, t<sub>0</sub> = <strong>0.0000</strong>, F<sub>0</sub> = <strong>0.0000</strong>, P-value = <strong>1.0000</strong>, and R² = <strong>0.0000</strong>.</li>
</ol>
<p><strong>Lesson:</strong> You fail to reject H<sub>0</sub>: β<sub>1</sub> = 0 as strongly as mathematically possible (P = 1.0000!), yet Y is 100% determined by X via a parabola! The t-test and F-test ONLY test for a <em>linear</em> trend — never skip plotting the data.</p>
<pre><code class="language-python">import math
from statistics import mean
from tk import t_cdf

# Example 4: Nonlinear trap Y = X^2 -&gt; fail to reject H0: beta_1 = 0 even though Y depends 100% on X
x = [-3, -2, -1, 0, 1, 2, 3]
y = [xi ** 2 for xi in x]
n = len(x)

x_bar = mean(x)
y_bar = mean(y)
s_xx = sum((xi - x_bar) ** 2 for xi in x)
s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
s_yy = sum((yi - y_bar) ** 2 for yi in y)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
ss_r = b1 * s_xy
ss_e = s_yy - ss_r
df = n - 2
mse = ss_e / df
se_b1 = math.sqrt(mse / s_xx)
t0 = b1 / se_b1
f0 = (ss_r / 1.0) / mse
p_val = 2.0 * (1.0 - t_cdf(abs(t0), df))
r2 = ss_r / s_yy

print(f"x = {x}")
print(f"y = {y}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}, se(b1) = {se_b1:.4f}")
print(f"t0 = {t0:.4f}, F0 = {f0:.4f}, P-value = {p_val:.4f}, R^2 = {r2:.4f}")
print("Conclusion: Fail to reject H0: beta_1 = 0, yet y = x^2 is exact (nonlinear)!")</code></pre>
<div class="out">x = [-3, -2, -1, 0, 1, 2, 3]
y = [9, 4, 1, 0, 1, 4, 9]
Sxx = 28.0000, Sxy = 0.0000, Syy = 84.0000
b1 = 0.0000, b0 = 4.0000, se(b1) = 0.7746
t0 = 0.0000, F0 = 0.0000, P-value = 1.0000, R^2 = 0.0000
Conclusion: Fail to reject H0: beta_1 = 0, yet y = x^2 is exact (nonlinear)!</div>

<h3>🐍 Check it with Python</h3>
<p>Why do we insist on Student's t with <strong>df = n − 2</strong> instead of df = n − 1 or the normal z = 1.96? Let us SEE it with a 5,000-trial Monte Carlo simulation using only Python's standard library and our pure-Python <code>tk.py</code> helper. In every trial we generate <code>n = 10</code> noisy points from a truly flat line <code>Y = 5 + 0·x + ε</code> (so H<sub>0</sub>: β<sub>1</sub> = 0 is <strong>TRUE</strong>), run the regression test at α = 0.05, check how often each critical value makes a false-alarm Type I error, check the 95% CI coverage, verify <code>|F<sub>0</sub> − t<sub>0</sub>²|</code> across all 5,000 fits, and draw a text histogram of <code>t<sub>0</sub></code>.</p>
<p>Save <code>tk.py</code> and the code below as <code>reg_test_sim.py</code> in the same folder, then run:</p>
<pre><code class="language-bash"># macOS / Linux
python3 reg_test_sim.py

# Windows
py reg_test_sim.py</code></pre>
<pre><code class="language-python">import math
import random
from statistics import mean
from tk import t_ppf, z_ppf

# Monte Carlo simulation: what happens when H0: beta_1 = 0 is ACTUALLY true?
random.seed(291105)
x = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0]
n = len(x)
df = n - 2
x_bar = mean(x)
s_xx = sum((xi - x_bar) ** 2 for xi in x)

beta0_true = 5.0
beta1_true = 0.0
sigma_true = 2.0
alpha = 0.05
trials = 5000

t_crit_df2 = t_ppf(1.0 - alpha / 2.0, n - 2)
t_crit_df1 = t_ppf(1.0 - alpha / 2.0, n - 1)
z_crit = z_ppf(1.0 - alpha / 2.0)

rej_df2 = 0
rej_df1 = 0
rej_z = 0
ci_covers = 0
max_f_diff = 0.0
t_values = []

for _ in range(trials):
    y = [beta0_true + beta1_true * xi + random.gauss(0.0, sigma_true) for xi in x]
    y_bar = mean(y)
    s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
    s_yy = sum((yi - y_bar) ** 2 for yi in y)
    b1 = s_xy / s_xx
    ss_r = b1 * s_xy
    ss_e = s_yy - ss_r
    mse = ss_e / df
    se_b1 = math.sqrt(mse / s_xx)
    t0 = b1 / se_b1
    f0 = ss_r / mse
    max_f_diff = max(max_f_diff, abs(f0 - t0 * t0))
    t_values.append(t0)

    if abs(t0) &gt; t_crit_df2:
        rej_df2 += 1
    if abs(t0) &gt; t_crit_df1:
        rej_df1 += 1
    if abs(t0) &gt; z_crit:
        rej_z += 1
    lo = b1 - t_crit_df2 * se_b1
    hi = b1 + t_crit_df2 * se_b1
    if lo &lt;= beta1_true &lt;= hi:
        ci_covers += 1

print(f"Trials = {trials}, n = {n}, df = n - 2 = {df}, true beta_1 = 0, alpha = {alpha}")
print(f"Critical values: t(0.025, 8) = {t_crit_df2:.4f}, t(0.025, 9) = {t_crit_df1:.4f}, z(0.025) = {z_crit:.4f}")
print(f"False rejection rate (Type I error) with df = n - 2: {rej_df2 / trials:.4f} (target 0.0500)")
print(f"False rejection rate if mistakenly using df = n - 1: {rej_df1 / trials:.4f}")
print(f"False rejection rate if mistakenly using z = 1.96  : {rej_z / trials:.4f}")
print(f"95% CI coverage of true beta_1 = 0                 : {ci_covers / trials:.4f} (target 0.9500)")
print(f"Max |F0 - t0^2| across {trials} fits                : {max_f_diff:.2e}")
print("Histogram of t0 under H0 (each # = 40 trials):")

bins = [(-4.0, -3.0), (-3.0, -2.0), (-2.0, -1.0), (-1.0, 0.0),
        (0.0, 1.0), (1.0, 2.0), (2.0, 3.0), (3.0, 4.0)]
for lo, hi in bins:
    cnt = sum(1 for v in t_values if lo &lt;= v &lt; hi)
    bar = "#" * (cnt // 40)
    print(f"  [{lo:+4.1f}, {hi:+4.1f}): {cnt:4d} | {bar}")</code></pre>
<div class="out">Trials = 5000, n = 10, df = n - 2 = 8, true beta_1 = 0, alpha = 0.05
Critical values: t(0.025, 8) = 2.3060, t(0.025, 9) = 2.2622, z(0.025) = 1.9600
False rejection rate (Type I error) with df = n - 2: 0.0516 (target 0.0500)
False rejection rate if mistakenly using df = n - 1: 0.0562
False rejection rate if mistakenly using z = 1.96  : 0.0886
95% CI coverage of true beta_1 = 0                 : 0.9484 (target 0.9500)
Max |F0 - t0^2| across 5000 fits                : 7.11e-15
Histogram of t0 under H0 (each # = 40 trials):
  [-4.0, -3.0):   30 |
  [-3.0, -2.0):  168 | ####
  [-2.0, -1.0):  715 | #################
  [-1.0, +0.0): 1672 | #########################################
  [+0.0, +1.0): 1523 | ######################################
  [+1.0, +2.0):  672 | ################
  [+2.0, +3.0):  168 | ####
  [+3.0, +4.0):   37 |</div>

<p><strong>Look at what the output proves before your eyes:</strong></p>
<ul>
  <li>Using the correct <code>t<sub>0.025, 8</sub> = 2.3060</code> keeps the false alarm rate right on target at <strong>5.16%</strong> (and 95% CI coverage at <strong>94.84%</strong>).</li>
  <li>Mistakenly using <code>df = n − 1 = 9</code> (<code>t<sub>0.025, 9</sub> = 2.2622</code>) gives a false alarm rate of <strong>5.62%</strong> — a smaller drift than z, yet still systematically wrong because it forgets the second estimated parameter.</li>
  <li>Using <code>z = 1.96</code> on <code>n = 10</code> inflates the false alarm rate to <strong>8.86%</strong> — nearly <strong>1.8 times</strong> the promised 5%! That is why small-sample regression MUST use the heavier-tailed Student's t distribution with <code>df = n − 2</code>.</li>
  <li>Across all 5,000 independent datasets, <code>|F<sub>0</sub> − t<sub>0</sub>²|</code> never exceeds <code>7.11 × 10<sup>−15</sup></code> (pure floating-point rounding dust) — confirming the exact algebraic identity!</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p>For MAS291 Progress Test 3 and Final Exam preparation, regression inference practice falls into <strong>five formats — Types A, B, and E closely follow real exam papers, while Types C and D are extra practice</strong>:</p>
<ul>
  <li><strong>Type A (Real exam format) — Nonzero null test from computer / Excel output:</strong> Given Intercept and X-Variable coefficients and standard errors (often with Excel's default <code>t Stat</code> column shown as bait), find <code>t<sub>0</sub></code> for testing <code>H<sub>0</sub>: β<sub>0</sub> = c</code> or <code>H<sub>1</sub>: β<sub>1</sub> &lt; c</code> where <code>c ≠ 0</code>.</li>
  <li><strong>Type B (Real exam format) — Significance of regression &amp; ANOVA F<sub>0</sub>:</strong> Given summary quantities (<code>n, β̂<sub>1</sub>, S<sub>xx</sub>, SS<sub>E</sub></code> or an incomplete ANOVA table), compute <code>t<sub>0</sub></code> or <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>²</code>.</li>
  <li><strong>Type C (Extra practice — outside FLM section list) — Confidence interval for the slope β<sub>1</sub>:</strong> Confidence intervals for β<sub>1</sub> (Montgomery section 11.5) are outside the official FLM section list and serve only as the natural continuation of the two-sided test (unlikely to appear directly on the exam). Given <code>n, β̂<sub>1</sub>, se(β̂<sub>1</sub>)</code> and a mini-table of 4 critical values (mixing <code>t<sub>α/2, n−2</sub></code>, <code>t<sub>α, n−2</sub></code>, <code>t<sub>α/2, n−1</sub></code>, and <code>z<sub>α/2</sub></code>), pick the right 95% / 90% / 99% interval.</li>
  <li><strong>Type D (Extra practice) — Critical values and decision:</strong> Given <code>n</code> and <code>α</code> (one-sided vs two-sided), identify the critical value(s) and conclude whether to reject H<sub>0</sub>. (Real FE questions mostly stop at finding <code>t<sub>0</sub></code> or <code>F<sub>0</sub></code>; practising the decision step completes the workflow.)</li>
  <li><strong>Type E (Real exam format) — True / False conceptual statements:</strong> Testing whether you know <code>df = n − 2</code> (for BOTH β̂<sub>0</sub> and β̂<sub>1</sub>), that β̂<sub>0</sub> and β̂<sub>1</sub> are unbiased, and what "fail to reject H<sub>0</sub>: β<sub>1</sub> = 0" does and does not mean.</li>
</ul>

<h4>5 practice multiple-choice questions (Q1–Q3 &amp; Q5 follow real exam formats; Q4 is extra practice — every option verified by Python below)</h4>

<p><strong>Question 1 (Intercept t-test from computer output):</strong> A regression on <code>n = 30</code> observations yields: Intercept — Coefficient = <code>11.45</code>, Standard Error = <code>2.50</code>; X Variable 1 — Coefficient = <code>0.84</code>, Standard Error = <code>0.16</code>. Find the test statistic <code>t<sub>0</sub></code> for testing the null hypothesis that the population y-intercept equals <code>10.0</code>.<br>
A. 4.5800 &nbsp; B. <strong>0.5800</strong> &nbsp; C. −0.5800 &nbsp; D. 5.2500<br>
<strong>Answer: B.</strong> <code>t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>) = (11.45 − 10.0) / 2.50 = 1.45 / 2.50 = 0.5800</code>.<br>
<em>Why the traps are tempting:</em> A (<code>4.5800 = 11.45 / 2.50</code>) tests H<sub>0</sub>: β<sub>0</sub> = 0 instead of 10.0; C (<code>−0.5800</code>) reverses the numerator to <code>10.0 − 11.45</code>; D (<code>5.2500 = 0.84 / 0.16</code>) accidentally uses the slope row.</p>

<p><strong>Question 2 (Slope t-test from Excel SUMMARY OUTPUT with β<sub>1,0</sub> ≠ 0):</strong> An Excel SUMMARY OUTPUT for <code>n = 12</code> observations reports for X Variable 1: <code>Coefficient = 1.08</code>, <code>Standard Error = 0.24</code>, <code>t Stat = 4.50</code>. What is the test statistic <code>t<sub>0</sub></code> for testing <code>H<sub>0</sub>: β<sub>1</sub> = 1.50</code> against <code>H<sub>1</sub>: β<sub>1</sub> &lt; 1.50</code>?<br>
A. 4.5000 &nbsp; B. 1.7500 &nbsp; C. <strong>−1.7500</strong> &nbsp; D. −7.2917<br>
<strong>Answer: C.</strong> <code>t<sub>0</sub> = (1.08 − 1.50) / 0.24 = −0.42 / 0.24 = −1.7500</code>.<br>
<em>Why the traps are tempting:</em> A (<code>4.5000</code>) is the number literally printed in Excel's <code>t Stat</code> column (which tests β<sub>1</sub> = 0, NOT 1.50!); B (<code>+1.7500</code>) drops the minus sign (deadly for a left-tailed test!); D (<code>−7.2917</code>) divides by <code>0.24²</code> instead of <code>0.24</code>.</p>

<p><strong>Question 3 (ANOVA F<sub>0</sub> from summary quantities):</strong> In a simple linear regression with <code>n = 14</code> observations, <code>β̂<sub>1</sub> = 2.40</code>, <code>S<sub>xx</sub> = 50</code>, and <code>SS<sub>E</sub> = 108</code>. Find the ANOVA test statistic <code>F<sub>0</sub></code> for testing significance of regression.<br>
A. 5.6569 &nbsp; B. <strong>32.0000</strong> &nbsp; C. 34.6667 &nbsp; D. 2.6667<br>
<strong>Answer: B.</strong> <code>SS<sub>R</sub> = β̂<sub>1</sub>² · S<sub>xx</sub> = 2.40² × 50 = 288</code>, so <code>MS<sub>R</sub> = 288 / 1 = 288</code>. With <code>df = 14 − 2 = 12</code>, <code>MS<sub>E</sub> = 108 / 12 = 9</code>. Hence <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = 288 / 9 = 32.0000</code> (cross-check: <code>t<sub>0</sub> = 2.40 / √(9/50) = 5.6569</code>, and <code>t<sub>0</sub>² = 32.0000</code>!).<br>
<em>Why the traps are tempting:</em> A (<code>5.6569</code>) is <code>t<sub>0</sub></code> — you forgot to square it for <code>F<sub>0</sub></code>; C (<code>34.6667</code>) divides <code>SS<sub>E</sub></code> by <code>n − 1 = 13</code> instead of <code>n − 2 = 12</code>; D (<code>2.6667 = 288 / 108</code>) takes <code>SS<sub>R</sub> / SS<sub>E</sub></code> without dividing <code>SS<sub>E</sub></code> by 12.</p>

<p><strong>Question 4 (Extra practice — 95% confidence interval for β<sub>1</sub>, Montgomery 11.5, outside FLM):</strong> A simple linear regression on <code>n = 18</code> data pairs yields <code>β̂<sub>1</sub> = 1.85</code> and <code>se(β̂<sub>1</sub>) = 0.32</code>. Construct a 95% two-sided confidence interval for the population slope β<sub>1</sub>. Given: <code>t<sub>0.025, 16</sub> = 2.120</code>, <code>t<sub>0.05, 16</sub> = 1.746</code>, <code>t<sub>0.025, 17</sub> = 2.110</code>, <code>z<sub>0.025</sub> = 1.960</code>.<br>
A. (1.2913, 2.4087) &nbsp; B. (1.1748, 2.5252) &nbsp; C. (1.2228, 2.4772) &nbsp; D. <strong>(1.1716, 2.5284)</strong><br>
<strong>Answer: D.</strong> Two-sided 95% ⇒ α/2 = 0.025 and <code>df = n − 2 = 16</code> ⇒ use <code>t<sub>0.025, 16</sub> = 2.120</code>. Margin of error = <code>2.120 × 0.32 = 0.6784</code> ⇒ CI = <code>(1.85 − 0.6784, 1.85 + 0.6784) = (1.1716, 2.5284)</code>.<br>
<em>Why the traps are tempting:</em> A uses one-sided <code>t<sub>0.05, 16</sub> = 1.746</code>; B uses wrong degrees of freedom <code>df = n − 1 = 17</code> (<code>2.110</code>); C uses normal <code>z<sub>0.025</sub> = 1.960</code>.</p>

<p><strong>Question 5 (Conceptual True/False):</strong> Which of the following statements about inference in simple linear regression (n observations) is <strong>FALSE</strong>?<br>
A. The standardised y-intercept <code>(β̂<sub>0</sub> − β<sub>0</sub>) / se(β̂<sub>0</sub>)</code> follows a Student's t distribution with <code>n − 1</code> degrees of freedom.<br>
B. For testing <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> against <code>H<sub>1</sub>: β<sub>1</sub> ≠ 0</code>, the ANOVA statistic satisfies <code>F<sub>0</sub> = t<sub>0</sub>²</code>.<br>
C. The 95% confidence interval for β<sub>1</sub> excludes 0 if and only if <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> is rejected at α = 0.05 (two-sided).<br>
D. The ANOVA F-test cannot directly test the one-sided alternative <code>H<sub>1</sub>: β<sub>1</sub> &gt; 0</code>.<br>
<strong>Answer: A.</strong> BOTH <code>(β̂<sub>0</sub> − β<sub>0</sub>) / se(β̂<sub>0</sub>)</code> and <code>(β̂<sub>1</sub> − β<sub>1</sub>) / se(β̂<sub>1</sub>)</code> have <strong>df = n − 2</strong>, NEVER n − 1! Statements B, C, and D are all true.</p>

<pre><code class="language-python">import math
from tk import t_cdf, t_ppf, z_ppf

# Verify all 5 exam questions and every distractor
q1_ans = (11.45 - 10.0) / 2.50
q1_trap_excel = 11.45 / 2.50
q1_trap_sign = (10.0 - 11.45) / 2.50
q1_trap_b1_t = 0.84 / 0.16
print(f"Q1 correct t0 = {q1_ans:.4f} | traps: excel_t0={q1_trap_excel:.4f}, sign={q1_trap_sign:.4f}, slope_t={q1_trap_b1_t:.4f}")

q2_ans = (1.08 - 1.50) / 0.24
q2_trap_excel = 1.08 / 0.24
q2_trap_pos = (1.50 - 1.08) / 0.24
q2_trap_se2 = (1.08 - 1.50) / (0.24 ** 2)
print(f"Q2 correct t0 = {q2_ans:.4f} | traps: excel_t={q2_trap_excel:.4f}, pos={q2_trap_pos:.4f}, div_se2={q2_trap_se2:.4f}")

n3 = 14
df3 = n3 - 2
b1_3 = 2.40
sxx_3 = 50.0
sse_3 = 108.0
ssr_3 = (b1_3 ** 2) * sxx_3
mse_3 = sse_3 / df3
msr_3 = ssr_3 / 1.0
f0_3 = msr_3 / mse_3
t0_3 = b1_3 / math.sqrt(mse_3 / sxx_3)
q3_trap_t = t0_3
q3_trap_df1 = msr_3 / (sse_3 / (n3 - 1))
q3_trap_nodf = ssr_3 / sse_3
print(f"Q3 correct F0 = {f0_3:.4f} (t0 = {t0_3:.4f}, t0^2 = {t0_3**2:.4f}) | traps: t0={q3_trap_t:.4f}, df_n1={q3_trap_df1:.4f}, ssr/sse={q3_trap_nodf:.4f}")

t_025_16 = round(t_ppf(0.975, 16), 3)
t_05_16 = round(t_ppf(0.95, 16), 3)
t_025_17 = round(t_ppf(0.975, 17), 3)
z_025 = round(z_ppf(0.975), 3)

q4_lo = 1.85 - t_025_16 * 0.32
q4_hi = 1.85 + t_025_16 * 0.32
q4_lo_exact = 1.85 - t_ppf(0.975, 16) * 0.32
q4_hi_exact = 1.85 + t_ppf(0.975, 16) * 0.32
q4_trap_1side = (1.85 - t_05_16 * 0.32, 1.85 + t_05_16 * 0.32)
q4_trap_df17 = (1.85 - t_025_17 * 0.32, 1.85 + t_025_17 * 0.32)
q4_trap_z = (1.85 - z_025 * 0.32, 1.85 + z_025 * 0.32)

print(f"Q4 criticals: t(0.025,16)={t_025_16:.3f}, t(0.05,16)={t_05_16:.3f}, t(0.025,17)={t_025_17:.3f}, z(0.025)={z_025:.3f}")
print(f"Q4 correct CI (table 3dp): ({q4_lo:.4f}, {q4_hi:.4f}) | exact: ({q4_lo_exact:.4f}, {q4_hi_exact:.4f})")
print(f"Q4 traps: 1-sided=({q4_trap_1side[0]:.4f}, {q4_trap_1side[1]:.4f}), df=17=({q4_trap_df17[0]:.4f}, {q4_trap_df17[1]:.4f}), z=({q4_trap_z[0]:.4f}, {q4_trap_z[1]:.4f})")
print(f"Q5 check: (t(0.025, 16))^2 = {t_ppf(0.975, 16)**2:.4f}, df = n - 2 = 16 -&gt; statement about df = n - 1 is FALSE")</code></pre>
<div class="out">Q1 correct t0 = 0.5800 | traps: excel_t0=4.5800, sign=-0.5800, slope_t=5.2500
Q2 correct t0 = -1.7500 | traps: excel_t=4.5000, pos=1.7500, div_se2=-7.2917
Q3 correct F0 = 32.0000 (t0 = 5.6569, t0^2 = 32.0000) | traps: t0=5.6569, df_n1=34.6667, ssr/sse=2.6667
Q4 criticals: t(0.025,16)=2.120, t(0.05,16)=1.746, t(0.025,17)=2.110, z(0.025)=1.960
Q4 correct CI (table 3dp): (1.1716, 2.5284) | exact: (1.1716, 2.5284)
Q4 traps: 1-sided=(1.2913, 2.4087), df=17=(1.1748, 2.5252), z=(1.2228, 2.4772)
Q5 check: (t(0.025, 16))^2 = 4.4940, df = n - 2 = 16 -&gt; statement about df = n - 1 is FALSE</div>

<div class="callout ok">
  <strong>Exam fast-check &amp; sanity checks:</strong>
  <ul>
    <li><strong>Sign sanity check:</strong> In <code>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>)</code>, since <code>se(β̂<sub>1</sub>) &gt; 0</code> always, <code>t<sub>0</sub></code> MUST be negative whenever <code>β̂<sub>1</sub> &lt; β<sub>1,0</sub></code>, and positive whenever <code>β̂<sub>1</sub> &gt; β<sub>1,0</sub></code>.</li>
    <li><strong>ANOVA sanity check:</strong> <code>F<sub>0</sub></code> is NEVER negative! And for <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>, check <code>F<sub>0</sub> = t<sub>0</sub>²</code> to catch missing roots or wrong degrees of freedom instantly.</li>
    <li><strong>CI sanity check:</strong> The midpoint of the CI must equal <code>β̂<sub>1</sub></code> exactly: <code>(lo + hi) / 2 = β̂<sub>1</sub></code>.</li>
    <li><strong>Top 4 point-losing traps:</strong> (1) using <code>df = n − 1</code> instead of <code>n − 2</code>; (2) copying Excel's <code>t Stat</code> when testing <code>β<sub>1,0</sub> ≠ 0</code> or <code>β<sub>0,0</sub> ≠ 0</code>; (3) using <code>t<sub>α, n−2</sub></code> for a two-sided CI or test instead of <code>t<sub>α/2, n−2</sub></code>; (4) dividing by <code>se(β̂<sub>1</sub>)²</code> instead of <code>se(β̂<sub>1</sub>)</code>.</li>
  </ul>
</div>

<h3>How companies use this</h3>
<p>In software engineering and data analytics, regression hypothesis tests are used to verify <strong>scaling laws</strong> and <strong>SLA compliance</strong> rather than guessing from eyeball plots. Consider a realistic backend scenario on <strong>cuongthai.com (hypothetical data)</strong>: you load-test a course-listing API endpoint across 10 concurrency levels (20 to 200 concurrent users) before (<code>v1</code>) and after (<code>v2</code>) adding a composite PostgreSQL index. The team's SLA states that latency must grow by no more than <code>0.50 ms</code> per extra concurrent user.</p>
<p>In production, analysts inspect the exact same quantities in <strong>Excel Data Analysis ToolPak</strong>, <strong>Python <code>statsmodels</code></strong> (see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">Statistics &amp; Data Science Lesson 6.2</a>), or pull raw aggregates directly from PostgreSQL using <code>REGR_SLOPE(y, x)</code> and <code>REGR_SXX(y, x)</code>. Let us run our pure-Python analysis on both versions:</p>
<pre><code class="language-python">import math
from statistics import mean
from tk import t_cdf, t_ppf

# Real-world cuongthai.com scenario (hypothetical data): API latency (ms) vs concurrent users
# Comparing before PostgreSQL index (v1) vs after PostgreSQL index (v2)
users = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200]
lat_v1 = [58, 72, 86, 98, 114, 130, 142, 160, 174, 190]
lat_v2 = [42, 46, 44, 49, 47, 51, 48, 52, 50, 54]

def analyze(label, x, y, sla_slope=0.50):
    n = len(x)
    df = n - 2
    x_bar = mean(x)
    y_bar = mean(y)
    s_xx = sum((xi - x_bar) ** 2 for xi in x)
    s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
    s_yy = sum((yi - y_bar) ** 2 for yi in y)
    b1 = s_xy / s_xx
    b0 = y_bar - b1 * x_bar
    ss_r = b1 * s_xy
    ss_e = s_yy - ss_r
    mse = ss_e / df
    se_b1 = math.sqrt(mse / s_xx)
    t_zero = b1 / se_b1
    p_zero = 2.0 * (1.0 - t_cdf(abs(t_zero), df))
    f0 = ss_r / mse
    t_sla = (b1 - sla_slope) / se_b1
    p_sla_right = 1.0 - t_cdf(t_sla, df)
    t_crit = t_ppf(0.975, df)
    ci_lo = b1 - t_crit * se_b1
    ci_hi = b1 + t_crit * se_b1
    print(f"=== {label} ===")
    print(f"b0 = {b0:.4f} ms, b1 = {b1:.4f} ms/user, se(b1) = {se_b1:.4f}")
    print(f"Test H0: beta_1 = 0 -&gt; t0 = {t_zero:.4f}, F0 = {f0:.4f}, P = {p_zero:.6f}")
    print(f"Test H0: beta_1 = {sla_slope:.2f} (H1: &gt; {sla_slope:.2f}) -&gt; t0 = {t_sla:.4f}, one-sided P = {p_sla_right:.6f}")
    print(f"95% CI for beta_1: ({ci_lo:.4f}, {ci_hi:.4f}) ms/user")

analyze("Before PostgreSQL index (v1)", users, lat_v1)
analyze("After PostgreSQL index (v2)", users, lat_v2)</code></pre>
<div class="out">=== Before PostgreSQL index (v1) ===
b0 = 41.7333 ms, b1 = 0.7333 ms/user, se(b1) = 0.0086
Test H0: beta_1 = 0 -&gt; t0 = 84.8210, F0 = 7194.5946, P = 0.000000
Test H0: beta_1 = 0.50 (H1: &gt; 0.50) -&gt; t0 = 26.9885, one-sided P = 0.000000
95% CI for beta_1: (0.7134, 0.7533) ms/user
=== After PostgreSQL index (v2) ===
b0 = 42.4000 ms, b1 = 0.0536 ms/user, se(b1) = 0.0101
Test H0: beta_1 = 0 -&gt; t0 = 5.2877, F0 = 27.9598, P = 0.000739
Test H0: beta_1 = 0.50 (H1: &gt; 0.50) -&gt; t0 = -44.0045, one-sided P = 1.000000
95% CI for beta_1: (0.0302, 0.0770) ms/user</div>
<p>Look how revealing that comparison is! Even after indexing (<code>v2</code>), testing <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> STILL rejects (<code>t<sub>0</sub> = 5.2877, P = 0.000739</code>) because load truly adds a tiny bit of latency. If you stopped at "P &lt; 0.001, latency still depends on users!", you would miss the whole story. The <strong>95% CI for β<sub>1</sub></strong> shows the real engineering victory: the slope dropped from <code>(0.7134, 0.7533)</code> ms/user (violating the 0.50 SLA) down to <code>(0.0302, 0.0770)</code> ms/user — more than 6× safer than the SLA!</p>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"In simple linear regression, how are the t-test and ANOVA F-test related, and when do you need one over the other?"</strong><br>
  <em>Short strong answer:</em> For two-sided significance of regression (<code>H<sub>0</sub>: β<sub>1</sub> = 0</code> vs <code>H<sub>1</sub>: β<sub>1</sub> ≠ 0</code>), they are mathematically identical because <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>²</code> and <code>F<sub>α, 1, n−2</sub> = (t<sub>α/2, n−2</sub>)²</code>. However, for one-sided tests (<code>β<sub>1</sub> &gt; 0</code> or <code>&lt; 0</code>), nonzero null values (<code>β<sub>1</sub> = c</code>), or testing the intercept <code>β<sub>0</sub></code>, you MUST use the t-test.</li>
  <li><strong>"Your regression slope has P-value = 0.0001. Does that mean the predictor is practically important?"</strong><br>
  <em>Short strong answer:</em> Not necessarily. With a huge sample size <code>n</code>, <code>se(β̂<sub>1</sub>)</code> becomes tiny so even a trivially small slope looks "statistically significant." I always inspect the <strong>95% confidence interval for β<sub>1</sub></strong> in domain units (ms/user, VND/click) and R² alongside residual diagnostics before making a business decision.</li>
  <li><strong>"If we fail to reject H<sub>0</sub>: β<sub>1</sub> = 0, can we safely drop feature X as useless?"</strong><br>
  <em>Short strong answer:</em> No — failing to reject <code>β<sub>1</sub> = 0</code> only says there is insufficient evidence of a <em>linear</em> trend. X could have a strong nonlinear relationship with Y (like a parabola), or the sample size might simply lack statistical power. I would check a scatter plot and residual plot before dropping X.</li>
</ol>

<h3>★ Going further (beyond the MAS291 syllabus — not on the exam)</h3>
<p><em>Note: The topics below are outside the FLM MAS291 exam scope — read them to connect this lesson with real-world Data Science and Machine Learning.</em></p>
<ul>
  <li><strong>Confidence interval for the mean response vs Prediction interval (Montgomery 11.5–11.6):</strong> Beyond putting a CI on β<sub>1</sub>, you can put a 95% CI on the <em>average</em> response <code>E(Y | x<sub>0</sub>)</code> at a specific <code>x<sub>0</sub></code>: <code>ŷ<sub>0</sub> ± t<sub>α/2, n−2</sub> · σ̂ · √(1/n + (x<sub>0</sub> − x̄)² / S<sub>xx</sub>)</code>. To bound a <em>single new future observation</em> <code>Y<sub>0</sub></code>, you add <code>+ 1</code> inside the square root — <code>ŷ<sub>0</sub> ± t<sub>α/2, n−2</sub> · σ̂ · √(1 + 1/n + (x<sub>0</sub> − x̄)² / S<sub>xx</sub>)</code> — making the <strong>prediction interval</strong> strictly wider because one new point carries its own irreducible random error ε<sub>0</sub>.</li>
  <li><strong>What happens when residual variance is not constant (heteroscedasticity)?</strong> If residuals fan out as x grows, classical <code>se(β̂<sub>1</sub>)</code> and p-values become unreliable. In practice, data scientists diagnose residuals and use heteroscedasticity-consistent (HC / White) robust standard errors — explored in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">Statistics &amp; Data Science Lesson 6.3</a>.</li>
  <li><strong>From inference to prediction in Machine Learning:</strong> In ML pipelines, linear regression scales to hundreds of features (regularised with Ridge/Lasso) where cross-validated out-of-sample error replaces single-slope t-tests — see <a href="/courses/machine-learning/learn?lessonSlug=ml-6-1-linear-regression">Machine Learning Lesson 6.1</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Scenario (hypothetical data):</strong> You run <code>n = 9</code> load tests on a Node.js API endpoint, recording request rate <code>x</code> (req/s) and mean latency <code>y</code> (ms):</p>
  <p><code>x = [10, 20, 30, 40, 50, 60, 70, 80, 90]</code><br>
  <code>y = [45, 68, 92, 118, 140, 168, 191, 215, 241]</code></p>
  <ol>
    <li><strong>By hand first (paper + calculator):</strong> Compute <code>x̄, ȳ, S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></code>, then find <code>β̂<sub>1</sub>, β̂<sub>0</sub>, SS<sub>R</sub>, SS<sub>E</sub>, MS<sub>E</sub> = σ̂², se(β̂<sub>1</sub>), se(β̂<sub>0</sub>)</code>.</li>
    <li><strong>Significance of regression (α = 0.05):</strong> Compute <code>t<sub>0</sub></code> for <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> and <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code>; verify that <code>F<sub>0</sub> = t<sub>0</sub>²</code>.</li>
    <li><strong>One-sided SLA test (α = 0.05):</strong> The team claims latency rises faster than <code>2.40 ms</code> per req/s (<code>H<sub>0</sub>: β<sub>1</sub> = 2.40</code> vs <code>H<sub>1</sub>: β<sub>1</sub> &gt; 2.40</code>). Compute <code>t<sub>0</sub></code> and compare with <code>t<sub>0.05, 7</sub> = 1.8946</code>.</li>
    <li><strong>95% confidence interval for β<sub>1</sub>:</strong> Use <code>t<sub>0.025, 7</sub> = 2.3646</code> to build the CI, and check whether <code>2.40</code> lies inside or outside it.</li>
    <li><strong>Check with Python:</strong> Save and run the script below and confirm every hand-calculated number matches the output!</li>
  </ol>
  <p><strong>Done when:</strong> Your hand calculations match <code>b1 = 2.4550</code>, <code>se(b1) = 0.0153</code>, <code>F0 = t0^2 = 25698.9898</code>, one-sided SLA <code>t0 = 3.5914 &gt; 1.8946</code> (reject H<sub>0</sub>), and 95% CI <code>(2.4188, 2.4912)</code>.</p>
</div>
<pre><code class="language-python">import math
from statistics import mean
from tk import t_cdf, t_ppf

# Practice (15-20 min): 9 Node.js API load tests (hypothetical data)
x = [10, 20, 30, 40, 50, 60, 70, 80, 90]
y = [45, 68, 92, 118, 140, 168, 191, 215, 241]
n = len(x)
df = n - 2

x_bar = mean(x)
y_bar = mean(y)
s_xx = sum((xi - x_bar) ** 2 for xi in x)
s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
s_yy = sum((yi - y_bar) ** 2 for yi in y)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
ss_r = b1 * s_xy
ss_e = s_yy - ss_r
mse = ss_e / df
sigma_hat = math.sqrt(mse)
se_b1 = math.sqrt(mse / s_xx)
se_b0 = math.sqrt(mse * (1.0 / n + (x_bar ** 2) / s_xx))

# (1) H0: beta_1 = 0 vs H1: beta_1 != 0
t0_zero = b1 / se_b1
f0 = ss_r / mse
p_zero = 2.0 * (1.0 - t_cdf(abs(t0_zero), df))

# (2) H0: beta_1 = 2.40 vs H1: beta_1 &gt; 2.40, alpha = 0.05
t0_sla = (b1 - 2.40) / se_b1
t_crit_1side = t_ppf(0.95, df)
p_sla = 1.0 - t_cdf(t0_sla, df)

# (3) 95% CI for beta_1
t_crit_95 = t_ppf(0.975, df)
ci_lo = b1 - t_crit_95 * se_b1
ci_hi = b1 + t_crit_95 * se_b1

print(f"n = {n}, df = {df}, x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f} ms/(req/s), b0 = {b0:.4f} ms")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}, MSE = {mse:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"se(b1) = {se_b1:.4f}, se(b0) = {se_b0:.4f}")
print(f"(1) H0: beta_1 = 0 -&gt; t0 = {t0_zero:.4f}, F0 = {f0:.4f}, t0^2 = {t0_zero**2:.4f}, P = {p_zero:.8f}")
print(f"(2) H0: beta_1 = 2.40 (H1: &gt; 2.40) -&gt; t0 = {t0_sla:.4f}, t_crit(0.05, 7) = {t_crit_1side:.4f}, P = {p_sla:.4f}")
print(f"(3) 95% CI for beta_1: t_crit(0.025, 7) = {t_crit_95:.4f} -&gt; ({ci_lo:.4f}, {ci_hi:.4f})")</code></pre>
<div class="out">n = 9, df = 7, x_bar = 50.0000, y_bar = 142.0000
Sxx = 6000.0000, Sxy = 14730.0000, Syy = 36172.0000
b1 = 2.4550 ms/(req/s), b0 = 19.2500 ms
SSR = 36162.1500, SSE = 9.8500, MSE = 1.4071, sigma_hat = 1.1862
se(b1) = 0.0153, se(b0) = 0.8618
(1) H0: beta_1 = 0 -&gt; t0 = 160.3090, F0 = 25698.9898, t0^2 = 25698.9898, P = 0.00000000
(2) H0: beta_1 = 2.40 (H1: &gt; 2.40) -&gt; t0 = 3.5914, t_crit(0.05, 7) = 1.8946, P = 0.0044
(3) 95% CI for beta_1: t_crit(0.025, 7) = 2.3646 -&gt; (2.4188, 2.4912)</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Slope t-statistic — t<sub>0</sub></span><span class="v">t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>), following Student's t with df = n − 2 under H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub>.</span></div>
  <div class="kv"><span class="k">Significance of regression</span><span class="v">The two-sided test H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0 asking whether a linear relationship with x exists.</span></div>
  <div class="kv"><span class="k">Intercept t-statistic</span><span class="v">t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>), also with df = n − 2; meaningful mainly when x = 0 lies near the observed data.</span></div>
  <div class="kv"><span class="k">ANOVA table (regression)</span><span class="v">Table partitioning SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> with df 1 and n − 2 to form MS<sub>R</sub>, MS<sub>E</sub> = σ̂², and F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub>.</span></div>
  <div class="kv"><span class="k">Equivalence F<sub>0</sub> = t<sub>0</sub>²</span><span class="v">Exact identity in simple linear regression linking the upper-tailed ANOVA F-test and the two-sided t-test for H<sub>0</sub>: β<sub>1</sub> = 0.</span></div>
  <div class="kv"><span class="k">Confidence interval for β<sub>1</sub></span><span class="v">β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>); excludes β<sub>1,0</sub> if and only if the two-sided α-level test rejects H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub>.</span></div>
  <div class="kv"><span class="k">Degrees of freedom — n − 2</span><span class="v">Two parameters (β̂<sub>0</sub>, β̂<sub>1</sub>) are estimated from n pairs, so EVERY t-test, CI, and MS<sub>E</sub> in simple linear regression uses df = n − 2.</span></div>
  <div class="kv"><span class="k">Statistical vs practical significance</span><span class="v">A tiny P-value only shows β<sub>1</sub> ≠ 0; the CI for β<sub>1</sub> reveals whether the slope is large enough to matter in real units.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Slope t-test (Montgomery 11.4):</strong> Use <code>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>)</code> with <strong>df = n − 2</strong>. It handles two-sided, one-sided, AND nonzero null values (<code>β<sub>1,0</sub> ≠ 0</code>).</li>
  <li><strong>Intercept t-test:</strong> Use <code>t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>)</code>, ALSO with <strong>df = n − 2</strong> (never n − 1!). Whenever an exam gives Excel's table and tests a nonzero null, compute <code>(Coef − null) / SE</code> yourself — never copy Excel's <code>t Stat</code>!</li>
  <li><strong>ANOVA F-test &amp; golden identity:</strong> <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>²</code> with <code>df = (1, n − 2)</code>. Identical to the two-sided t-test for <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>, but cannot do one-sided tests or <code>β<sub>1,0</sub> ≠ 0</code>.</li>
  <li><strong>Confidence interval for β<sub>1</sub> (Montgomery 11.5 — extra reading, outside FLM):</strong> <code>β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)</code>. Natural counterpart with a 1-to-1 match to two-sided tests; unlikely to appear directly on the exam, yet reports real-world effect size.</li>
  <li><strong>Do not over-interpret non-rejection:</strong> Failing to reject <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> only means no proven <em>linear</em> trend — nonlinear patterns like Y = X² still give t<sub>0</sub> = 0!</li>
  <li><strong>Next step:</strong> In <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">Lesson 10.6</a>, you will connect this exact slope test to the sample correlation coefficient <code>r</code> and testing <code>H<sub>0</sub>: ρ = 0</code>.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Authoritative engineering statistics handbook covering regression t-tests, ANOVA F-tests, and confidence intervals.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Free textbook — Chapter 12 walks through testing the significance of a regression slope and interpreting computer outputs.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Student%27s_t-distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Student's t-distribution (Wikipedia)</span><span class="lc-sub">Background on Gosset's 1908 distribution and why replacing unknown σ by σ̂ produces heavier tails at small df.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Reading OLS summary tables in statsmodels (Statistics &amp; Data Science 6.2)</span><span class="lc-sub">See how every t-statistic, p-value, F-statistic, and 95% CI from this lesson appears in real Python data science reports.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Regression assumptions &amp; residual diagnostics (Statistics &amp; Data Science 6.3)</span><span class="lc-sub">Check normality, nonlinearity, and heteroscedasticity before trusting any regression p-value.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practise real MAS291 PT &amp; FE papers</span><span class="lc-sub">Timed practice with actual exam questions on regression t-tests, ANOVA F<sub>0</sub>, Excel outputs, and conceptual True/False checks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 10 · Bài 10.5 · Montgomery mục 11.4 (11.5 đọc thêm) — Kiểm định giả thuyết &amp; khoảng tin cậy trong hồi quy</span>
<h2>Hệ số góc có thật không hay chỉ là nhiễu? Kiểm định t, bảng ANOVA F<sub>0</sub> = t<sub>0</sub><sup>2</sup> và khoảng tin cậy cho β<sub>1</sub></h2>
<p class="lead">Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Bài 10.3</a> bạn đã khớp được một đường thẳng, còn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Bài 10.4</a> bạn đã đo độ bất định của nó qua σ̂², se(β̂<sub>1</sub>) và se(β̂<sub>0</sub>). Giờ là câu hỏi quyết định của suy luận thống kê: <strong>hệ số góc khác 0 mà ta vừa tính (β̂<sub>1</sub>) có thật sự phản ánh quan hệ tuyến tính hay chỉ vô tình nghiêng lên do nhiễu ngẫu nhiên khi hệ số góc thật β<sub>1</sub> = 0?</strong> Bài này ứng với <strong>Montgomery &amp; Runger mục 11.4</strong> — <strong>FLM buổi 54 (CLO9)</strong> (kèm phần khoảng tin cậy cho hệ số góc và tung độ gốc ở đầu <strong>mục 11.5 — đọc thêm</strong>: nằm ngoài danh sách mục FLM, chỉ là nối tiếp tự nhiên của kiểm định hai phía nên ít khả năng vào đề). Muốn xem tóm tắt video nhanh trước hoặc sau khi đọc, bạn có thể ghé lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-suy-luan-hoi-quy">Bài 10.2</a>.</p>

<h3>0. Đọc ký hiệu và từ khoá đề thi trước khi vào bài</h3>
<p>Kiểm định trong hồi quy dùng lại <strong>y hệt</strong> logic kiểm định giả thuyết ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">Bài 8.4 (kiểm định t một mẫu)</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">Bài 7.4 (khoảng tin cậy t)</a>, chỉ khác là tham số giờ là hệ số hồi quy (β<sub>1</sub> hoặc β<sub>0</sub>) và số bậc tự do là <strong>n − 2</strong> chứ không phải n − 1. Nắm chắc cách đọc ký hiệu và từ khoá tiếng Anh trong đề thi:</p>
<table>
  <thead>
    <tr><th>Ký hiệu / Từ khoá đề tiếng Anh</th><th>Cách đọc thành lời</th><th>Báo hiệu dạng bài nào trong PT / FE MAS291</th></tr>
  </thead>
  <tbody>
    <tr><td><code>β<sub>1,0</sub></code>, <code>β<sub>0,0</sub></code></td><td>"bê-ta một không", "bê-ta không không"</td><td><strong>Giá trị giả định</strong> đặt trong giả thuyết không H<sub>0</sub>. Thường gặp nhất là β<sub>1,0</sub> = 0 (kiểm định ý nghĩa hồi quy), <em>nhưng</em> đề thi rất hay cho số khác 0 như H<sub>0</sub>: β<sub>1</sub> = 1 hay H<sub>0</sub>: β<sub>0</sub> = 6.5!</td></tr>
    <tr><td><code>t<sub>0</sub></code></td><td>"tê không" (thống kê kiểm định quan sát)</td><td><code>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>)</code> hoặc <code>(β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>)</code>, tuân theo phân phối Student t với <strong>df = n − 2</strong> khi H<sub>0</sub> đúng.</td></tr>
    <tr><td><code>MS<sub>R</sub></code>, <code>MS<sub>E</sub></code>, <code>F<sub>0</sub></code></td><td>"bình phương trung bình hồi quy / sai số", "ép không"</td><td>Các cột trong bảng ANOVA: <code>MS<sub>R</sub> = SS<sub>R</sub> / 1</code>, <code>MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²</code> và <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code>. Trong hồi quy đơn, luôn có <strong>F<sub>0</sub> = t<sub>0</sub>²</strong> khi kiểm định H<sub>0</sub>: β<sub>1</sub> = 0.</td></tr>
    <tr><td><code>"test for significance of regression"</code> (kiểm định ý nghĩa hồi quy)</td><td>Hỏi xem x có giúp dự đoán tuyến tính Y không</td><td>Luôn là kiểm định hai phía <strong>H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0</strong>, dùng <code>t<sub>0</sub> = β̂<sub>1</sub> / se(β̂<sub>1</sub>)</code> hoặc bảng ANOVA <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code>.</td></tr>
    <tr><td><code>"find the test statistic for testing … is c"</code> (tìm thống kê kiểm định cho giả thuyết bằng c)</td><td>Tính t<sub>0</sub> so với mốc c</td><td><strong>Bẫy kinh điển của đề FE:</strong> khi đề cho bảng Excel có sẵn cột <code>t Stat</code>, cột đó LUÔN kiểm định với mốc 0. Nếu đề hỏi mốc <code>c ≠ 0</code>, bỏ qua cột <code>t Stat</code> của Excel và tự bấm <code>(Coef − c) / SE</code>!</td></tr>
    <tr><td><code>"construct a 95% confidence interval for the slope"</code> (dựng khoảng tin cậy 95% cho hệ số góc)</td><td>Khoảng tin cậy hai phía cho β<sub>1</sub> (đọc thêm)</td><td><code>β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)</code>. Kiểm tra kỹ hai chỗ: dùng <strong>α/2</strong> (không phải α) và <strong>df = n − 2</strong> (không phải n − 1). <em>(Mục 11.5 nằm ngoài danh sách mục FLM — nối tiếp tự nhiên của kiểm định hai phía, ít khả năng vào đề.)</em></td></tr>
  </tbody>
</table>

<h3>1. Vì sao phải kiểm định hệ số góc? Kiểm định t cho β<sub>1</sub> (Montgomery 11.4)</h3>
<p>Thử tưởng tượng bạn đi ghi lại cỡ giày <code>x</code> và điểm cuối kỳ MAS291 <code>y</code> của 10 sinh viên chọn ngẫu nhiên ở ký túc xá FPTU. Ngoài đời thật, cỡ giày chẳng liên quan gì tới điểm thi nên hệ số góc tổng thể chắc chắn bằng <strong>β<sub>1</sub> = 0</strong>. Ấy vậy mà khi bạn bấm bình phương tối thiểu trên 10 cặp số đó, hệ số góc mẫu β̂<sub>1</sub> có ra <em>đúng bằng</em> 0.0000 không? Gần như không bao giờ — nhiễu ngẫu nhiên có thể làm đường thẳng hơi nghiêng lên β̂<sub>1</sub> = +0.18 hoặc chúi xuống −0.24 hoàn toàn do ăn may.</p>
<p><strong>Trực giác (tỉ số tín hiệu / nhiễu):</strong> Làm sao phân biệt độ dốc <em>thật</em> với độ nghiêng do nhiễu? Ta đo xem hệ số góc ước lượng β̂<sub>1</sub> cách xa giá trị giả định β<sub>1,0</sub> <strong>bao nhiêu lần sai số chuẩn</strong> <code>se(β̂<sub>1</sub>)</code>. Y hệt kiểm định t một mẫu <code>(x̄ − μ<sub>0</sub>) / (s / √n)</code> ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">Bài 8.4</a>, ta lấy hiệu <code>(β̂<sub>1</sub> − β<sub>1,0</sub>)</code> chia cho sai số chuẩn ước lượng <code>se(β̂<sub>1</sub>)</code>:</p>

<div class="formula">
  <span class="lbl">Thống kê kiểm định t cho hệ số góc β<sub>1</sub> (Montgomery 11.4)</span>
  H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub><br>
  t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>) = (β̂<sub>1</sub> − β<sub>1,0</sub>) / √(σ̂² / S<sub>xx</sub>)<br>
  Bậc tự do: df = n − 2 (khi sai số ε<sub>i</sub> ~ N(0, σ²) độc lập)
</div>

<div class="kv-grid">
  <div class="kv"><span class="k">β̂<sub>1</sub> (bê-ta một mũ)</span><span class="v">Hệ số góc ước lượng bình phương tối thiểu từ mẫu: S<sub>xy</sub> / S<sub>xx</sub>.</span></div>
  <div class="kv"><span class="k">β<sub>1,0</sub> (bê-ta một không)</span><span class="v">Giá trị giả định đặt trong H<sub>0</sub> (bằng 0 khi kiểm định ý nghĩa hồi quy, hoặc một ngưỡng mục tiêu như SLA).</span></div>
  <div class="kv"><span class="k">se(β̂<sub>1</sub>) (sai số chuẩn của β̂<sub>1</sub>)</span><span class="v">Độ bất định ước lượng của hệ số góc: √(σ̂² / S<sub>xx</sub>) = σ̂ / √S<sub>xx</sub>, với σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2).</span></div>
  <div class="kv"><span class="k">df = n − 2 (bậc tự do)</span><span class="v">Mất 2 bậc tự do vì ta đã ước lượng 2 tham số β̂<sub>0</sub> và β̂<sub>1</sub> từ dữ liệu (xem lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Bài 10.4</a>).</span></div>
</div>

<p><strong>Điều kiện áp dụng (phải kiểm trước khi tin kết quả kiểm định):</strong></p>
<ol>
  <li><strong>Tuyến tính (linearity):</strong> giá trị trung bình thật nằm trên đường thẳng E(Y | x) = β<sub>0</sub> + β<sub>1</sub>x.</li>
  <li><strong>Độc lập (independence):</strong> các sai số ngẫu nhiên ε<sub>1</sub>, …, ε<sub>n</sub> độc lập với nhau.</li>
  <li><strong>Chuẩn và phương sai đồng nhất (normality &amp; constant variance):</strong> ε<sub>i</sub> ~ N(0, σ²) với cùng σ² ở mọi x. (Nhờ giả định chuẩn này, khi thay σ chưa biết bằng σ̂, thống kê từ phân phối chuẩn Z chuyển sang phân phối Student t với <strong>n − 2</strong> bậc tự do — cùng cơ chế William Sealy Gosset công bố năm 1908 dưới bút danh "Student" cho trung bình một mẫu.)</li>
</ol>

<p><strong>Trường hợp đặc biệt hay gặp nhất — Kiểm định ý nghĩa hồi quy (Test for Significance of Regression, β<sub>1,0</sub> = 0):</strong></p>
<div class="formula">
  <span class="lbl">Kiểm định ý nghĩa hồi quy (H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0)</span>
  t<sub>0</sub> = β̂<sub>1</sub> / se(β̂<sub>1</sub>)     với df = n − 2<br>
  Bác bỏ H<sub>0</sub> ở mức α nếu |t<sub>0</sub>| &gt; t<sub>α/2, n−2</sub> (tương đương P-value &lt; α)
</div>

<p><strong>Miền bác bỏ cho đủ cả 3 dạng đối thuyết H<sub>1</sub> (theo quy ước Montgomery: t<sub>α, ν</sub> là điểm có diện tích α ở đuôi phải):</strong></p>
<table>
  <thead>
    <tr><th>Đối thuyết H<sub>1</sub> (alternative hypothesis)</th><th>Miền bác bỏ ở mức α (rejection region)</th><th>P-value chính xác (với T ~ t<sub>n−2</sub>)</th></tr>
  </thead>
  <tbody>
    <tr><td>Hai phía (two-sided): <code>H<sub>1</sub>: β<sub>1</sub> ≠ β<sub>1,0</sub></code></td><td><code>|t<sub>0</sub>| &gt; t<sub>α/2, n−2</sub></code> (tức <code>t<sub>0</sub> &gt; t<sub>α/2, n−2</sub></code> hoặc <code>t<sub>0</sub> &lt; −t<sub>α/2, n−2</sub></code>)</td><td><code>2 · P(T ≥ |t<sub>0</sub>|)</code></td></tr>
    <tr><td>Một phía phải (right-tailed): <code>H<sub>1</sub>: β<sub>1</sub> &gt; β<sub>1,0</sub></code></td><td><code>t<sub>0</sub> &gt; t<sub>α, n−2</sub></code></td><td><code>P(T ≥ t<sub>0</sub>)</code></td></tr>
    <tr><td>Một phía trái (left-tailed): <code>H<sub>1</sub>: β<sub>1</sub> &lt; β<sub>1,0</sub></code></td><td><code>t<sub>0</sub> &lt; −t<sub>α, n−2</sub></code></td><td><code>P(T ≤ t<sub>0</sub>)</code></td></tr>
  </tbody>
</table>

<p><strong>P-value trong hồi quy nghĩa là gì, và khi đi thi chỉ có bảng t thì làm sao?</strong> <strong>P-value</strong> là xác suất — <em>nếu H<sub>0</sub> đúng</em> — thu được thống kê kiểm định cực đoan ít nhất bằng giá trị quan sát (với kiểm định hai phía là <code>P(|T| ≥ |t<sub>0</sub>|)</code>); nó <strong>KHÔNG PHẢI</strong> là xác suất để H<sub>0</sub> đúng! Chẳng hạn ở Ví dụ 1 bên dưới, <code>P = 0.000227</code> nghĩa là nếu hệ số góc thật bằng 0 thì chỉ khoảng 2 lần trong 10,000 mẫu ngẫu nhiên mới vô tình tạo ra <code>|t<sub>0</sub>| ≥ 6.3246</code>. Đi thi chỉ có bảng t thì bạn <strong>không cần tính P-value chính xác</strong> — cứ so thẳng <code>|t<sub>0</sub>|</code> với <code>t<sub>α/2, n−2</sub></code> (hoặc <code>t<sub>α, n−2</sub></code> cho một phía) để ra quyết định. Còn nếu đề yêu cầu <strong>ước lượng khoảng P-value từ bảng t</strong>, hãy dò trên dòng <code>df = n − 2</code> để kẹp <code>|t<sub>0</sub>|</code> giữa hai giá trị tới hạn kề nhau: ví dụ với <code>df = 8</code>, nếu <code>|t<sub>0</sub>| = 2.60</code> nằm giữa <code>t<sub>0.025, 8</sub> = 2.3060</code> và <code>t<sub>0.01, 8</sub> = 2.8965</code> thì P-value một phía nằm trong khoảng <code>(0.01, 0.025)</code>, còn P-value hai phía nằm trong khoảng <code>(0.02, 0.05)</code>.</p>

<p><strong>Liên tưởng đời thường (load test trên cuongthai.com — số giả định):</strong> Giả sử bạn vừa deploy một endpoint API mới lên cuongthai.com và chạy 10 mức tải tăng dần số người dùng đồng thời. Đường hồi quy khớp được cho thấy độ trễ tăng +0.73 ms mỗi người dùng. Câu hỏi là: máy chủ thật sự chậm đi theo tải, hay chỉ vì mạng Wi-Fi phòng trọ chập chờn làm 10 điểm đo tình cờ nghiêng lên? Kiểm định t chia tín hiệu +0.73 ms/user cho thanh nhiễu se(β̂<sub>1</sub>). Nếu tỉ số đó văng xa khỏi ±t<sub>α/2, n−2</sub>, bạn không thể đổ lỗi cho may rủi nữa.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác định tham số</span><span class="lz-d">Xem đề hỏi về hệ số góc β<sub>1</sub> (hay gặp nhất) hay tung độ gốc β<sub>0</sub>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đặt giả thuyết H<sub>0</sub></span><span class="lz-d">Viết H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub> (thường là 0, hoặc một ngưỡng cụ thể như 0.5 hay 2.0).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đặt đối thuyết H<sub>1</sub></span><span class="lz-d">Đọc từ khoá: "significant / differs" → ≠; "exceeds / greater" → &gt;; "less than / below" → &lt;.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn mức ý nghĩa α</span><span class="lz-d">Ghi rõ α (hay gặp 0.05, 0.01, 0.10) và bậc tự do df = n − 2.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tính thống kê t<sub>0</sub></span><span class="lz-d">Tính t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>), giữ đủ chữ số trung gian trong máy tính.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">So ngưỡng hoặc P-value</span><span class="lz-d">So t<sub>0</sub> với ±t<sub>α/2, n−2</sub> (hai phía) hay ±t<sub>α, n−2</sub> (một phía), hoặc kiểm P-value &lt; α.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 7</span><span class="lz-t">Kết luận bằng lời</span><span class="lz-d">Nói rõ có đủ hay chưa đủ bằng chứng ở mức α để ủng hộ H<sub>1</sub> trong ngữ cảnh bài toán.</span></div>
</div>

<p><strong>Nếu… thì sao (tăng trực giác bằng cách xoay từng núm vặn):</strong></p>
<ul>
  <li><strong>Nếu bạn trải rộng giá trị x hơn (S<sub>xx</sub> tăng)?</strong> Vì <code>se(β̂<sub>1</sub>) = σ̂ / √S<sub>xx</sub></code> co nhỏ lại, <code>|t<sub>0</sub>|</code> lớn hẳn lên — kiểm định có <strong>lực kiểm định (power)</strong> cao hơn, dễ phát hiện hệ số góc thật hơn.</li>
  <li><strong>Nếu nhiễu đo đạc σ̂ tăng gấp đôi?</strong> Khi đó <code>se(β̂<sub>1</sub>)</code> tăng gấp đôi, kéo <code>|t<sub>0</sub>|</code> giảm một nửa — xu hướng thật bị nhiễu nhấn chìm.</li>
  <li><strong>Nếu bạn thu thập thêm nhiều điểm (tăng n)?</strong> Vừa làm S<sub>xx</sub> tăng (giảm <code>se(β̂<sub>1</sub>)</code>), vừa làm <code>df = n − 2</code> tăng (kéo ngưỡng tới hạn <code>t<sub>α/2, n−2</sub></code> hạ dần về z<sub>α/2</sub>), giúp chứng minh xu hướng thật dễ hơn nhiều.</li>
  <li><strong>Nếu đổi từ kiểm định hai phía sang một phía cùng mức α?</strong> Giá trị <code>t<sub>0</sub></code> giữ nguyên, nhưng ngưỡng bác bỏ giảm từ <code>t<sub>α/2, n−2</sub></code> xuống <code>t<sub>α, n−2</sub></code> (và P-value giảm một nửa nếu <code>t<sub>0</sub></code> đi đúng chiều dự đoán).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép thẳng cột <code>t Stat</code> trong bảng Excel khi H<sub>0</sub> có β<sub>1,0</sub> ≠ 0 hoặc β<sub>0,0</sub> ≠ 0.</strong> Mọi phần mềm thống kê (Excel, statsmodels, R) đều tính cột <code>t Stat = Coefficient / Standard Error</code>, tức LUÔN mặc định kiểm định với mốc <strong>bằng 0</strong>. Trong đề FE MAS291, một câu "tủ" của thầy cô là đưa nguyên bảng <code>SUMMARY OUTPUT</code> của Excel rồi hỏi thống kê kiểm định cho <code>H<sub>1</sub>: β<sub>1</sub> &lt; 1</code> hoặc <code>H<sub>0</sub>: β<sub>0</sub> = 6.5</code>. Ai nhìn nhanh cột <code>t Stat</code> có sẵn rồi khoanh là dính ngay phương án nhiễu mà người ra đề gài sẵn! Luôn kiểm tra mốc giả định trước: nếu khác 0, PHẢI tự bấm <code>(Coef − mốc) / SE</code>.</p></div>

<h3>2. Kiểm định tung độ gốc β<sub>0</sub> — khi nào cần, khi nào vô nghĩa?</h3>
<p>Khung kiểm định t y hệt cũng áp dụng cho tung độ gốc β<sub>0</sub> (giá trị kỳ vọng của Y tại x = 0):</p>

<div class="formula">
  <span class="lbl">Thống kê kiểm định t cho tung độ gốc β<sub>0</sub> (Montgomery 11.4)</span>
  H<sub>0</sub>: β<sub>0</sub> = β<sub>0,0</sub><br>
  t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>)<br>
  với se(β̂<sub>0</sub>) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>))     và     df = n − 2
</div>

<p><strong>Khi nào kiểm định β<sub>0</sub> có ý nghĩa thực tế?</strong> Chỉ khi <strong>x = 0 có nghĩa vật lý và nằm trong (hoặc sát cạnh) miền x đã quan sát</strong>. Ví dụ hợp lý:</p>
<ul>
  <li><strong>Độ trễ nền của máy chủ:</strong> x = số request đồng thời tăng thêm, y = thời gian phản hồi (ms). Kiểm định <code>H<sub>0</sub>: β<sub>0</sub> = 40</code> xem độ trễ khi không tải có đúng ngân sách 40 ms hay không.</li>
  <li><strong>Hiệu chuẩn điểm 0 của cảm biến:</strong> x = nồng độ hoá chất chuẩn (mg/L), y = số đo trên máy. Kiểm định <code>H<sub>0</sub>: β<sub>0</sub> = 0</code> kiểm tra cảm biến có bị lệch điểm 0 khi nồng độ bằng 0 không.</li>
  <li><strong>Chi phí cố định hàng tuần:</strong> x = số sản phẩm sản xuất, y = tổng chi phí. Kiểm định <code>H<sub>0</sub>: β<sub>0</sub> = 12</code> xem định phí mặt bằng/nhân sự có đúng 12 triệu đồng không.</li>
</ul>
<p><strong>Khi nào kiểm định β<sub>0</sub> vô nghĩa?</strong> Giả sử x = chiều cao sinh viên (155–185 cm) và y = cân nặng (kg). Lúc này x = 0 cm không tồn tại ngoài đời và nằm quá xa miền dữ liệu — β̂<sub>0</sub> chỉ là ngoại suy thuần tuý, nên kiểm định <code>H<sub>0</sub>: β<sub>0</sub> = 0</code> chẳng nói lên điều gì về con người. Cũng nhớ một chi tiết hay bị hỏi trong đề FE (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Bài 10.4</a>): cả β̂<sub>0</sub> lẫn β̂<sub>1</sub> đều dùng bậc tự do <strong>df = n − 2</strong> (KHÔNG BAO GIỜ là n − 1!).</p>

<h3>3. Phân tích phương sai ANOVA và kiểm định F trong hồi quy (F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>²)</h3>
<p>Montgomery mục 11.4 giới thiệu cách thứ hai, tương đương hoàn toàn để kiểm định ý nghĩa hồi quy (<code>H<sub>0</sub>: β<sub>1</sub> = 0</code> vs <code>H<sub>1</sub>: β<sub>1</sub> ≠ 0</code>): <strong>Phân tích phương sai (Analysis of Variance — ANOVA)</strong>. Nhớ lại đẳng thức phân rã tổng bình phương ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Bài 10.4</a>:</p>
<div class="formula">
  <span class="lbl">Phân rã tổng bình phương ANOVA &amp; thống kê F (Montgomery 11.4)</span>
  SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>     (bậc tự do: n − 1 = 1 + (n − 2))<br>
  MS<sub>R</sub> = SS<sub>R</sub> / 1 = SS<sub>R</sub>     ·     MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²<br>
  F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub>     ~ F<sub>1, n−2</sub> khi H<sub>0</sub>: β<sub>1</sub> = 0 đúng<br>
  Bác bỏ H<sub>0</sub> nếu F<sub>0</sub> &gt; F<sub>α, 1, n−2</sub>
</div>

<p><strong>Trực giác (tín hiệu trên mỗi bậc tự do chia cho nhiễu trên mỗi bậc tự do):</strong> Đường hồi quy chỉ tốn đúng <strong>1 bậc tự do</strong> (ước lượng thêm hệ số góc β̂<sub>1</sub> ngoài trung bình ngang ȳ) mà giải thích được lượng biến thiên <code>SS<sub>R</sub></code>, cho bình phương trung bình <code>MS<sub>R</sub> = SS<sub>R</sub> / 1</code>. Trong khi đó, phần nhiễu còn sót lại <code>SS<sub>E</sub></code> trải trên <strong>n − 2 bậc tự do</strong>, cho mức nhiễu bình quân mỗi bậc tự do là <code>MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²</code>. Khi <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> đúng, cả <code>MS<sub>R</sub></code> lẫn <code>MS<sub>E</sub></code> đều ước lượng σ², nên tỉ số <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code> chỉ loanh quanh gần 1. Khi <code>β<sub>1</sub> ≠ 0</code>, kỳ vọng <code>E(MS<sub>R</sub>) = σ² + β<sub>1</sub>²·S<sub>xx</sub></code> phình to vượt trội so với <code>σ²</code>, đẩy <code>F<sub>0</sub></code> vọt lên rất lớn — đó là lý do kiểm định F trong ANOVA <strong>luôn là kiểm định đuôi phải</strong> (chỉ bác bỏ khi <code>F<sub>0</sub> &gt; F<sub>α, 1, n−2</sub></code>).</p>

<p><strong>Phân phối F là gì và cách tra bảng F?</strong> <strong>Phân phối F</strong> với cặp bậc tự do <code>(ν<sub>1</sub>, ν<sub>2</sub>)</code> là phân phối của <strong>tỉ số hai biến ngẫu nhiên chi-bình phương (χ²) độc lập đã chia cho bậc tự do tương ứng</strong> — nói nôm na là <strong>tỉ số của hai phương sai mẫu độc lập</strong>. Vì phương sai là bình phương nên giá trị F <strong>luôn không âm (≥ 0)</strong> và có đồ thị <strong>lệch phải</strong> (đuôi phải). Khác với phân phối t chỉ cần 1 bậc tự do, khi tra bảng F bạn phải đi đúng <strong>thứ tự hai bậc tự do</strong>: trước hết chọn đúng trang bảng ứng với diện tích đuôi phải <code>α</code> (ví dụ α = 0.05), rồi gióng theo <strong>cột bậc tự do tử số</strong> <code>df tử = 1</code> và <strong>dòng bậc tự do mẫu số</strong> <code>df mẫu = n − 2</code> — tuyệt đối không đảo ngược tử và mẫu! <em>Ví dụ tra bảng:</em> với <code>n = 10</code> và <code>α = 0.05</code>, mở bảng F mức α = 0.05, gióng cột <code>df tử = 1</code> và dòng <code>df mẫu = 10 − 2 = 8</code>, ta đọc được <strong>F<sub>0.05, 1, 8</sub> = 5.3177</strong> (khớp đúng <code>(t<sub>0.025, 8</sub>)² ≈ 2.3060²</code>; bảng F in 2 chữ số của Montgomery ghi <code>5.32</code>).</p>

<table>
  <thead>
    <tr><th>Nguồn biến thiên (Source)</th><th>Tổng bình phương (SS)</th><th>Bậc tự do (df)</th><th>Bình phương trung bình (MS)</th><th>Thống kê F<sub>0</sub></th></tr>
  </thead>
  <tbody>
    <tr><td>Hồi quy (Regression)</td><td><code>SS<sub>R</sub> = β̂<sub>1</sub> · S<sub>xy</sub></code></td><td><code>1</code></td><td><code>MS<sub>R</sub> = SS<sub>R</sub> / 1</code></td><td><code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code></td></tr>
    <tr><td>Sai số / Phần dư (Error / Residual)</td><td><code>SS<sub>E</sub> = S<sub>yy</sub> − β̂<sub>1</sub> · S<sub>xy</sub></code></td><td><code>n − 2</code></td><td><code>MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) = σ̂²</code></td><td></td></tr>
    <tr><td>Toàn phần (Total)</td><td><code>SS<sub>T</sub> = S<sub>yy</sub></code></td><td><code>n − 1</code></td><td></td><td></td></tr>
  </tbody>
</table>

<p><strong>Đẳng thức vàng trong hồi quy tuyến tính đơn — vì sao F<sub>0</sub> = t<sub>0</sub>² LUÔN ĐÚNG:</strong> Ta chứng minh gọn trong 3 bước đại số! Từ <code>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub></code> suy ra <code>S<sub>xy</sub> = β̂<sub>1</sub> · S<sub>xx</sub></code>, do đó <code>SS<sub>R</sub> = β̂<sub>1</sub> · S<sub>xy</sub> = β̂<sub>1</sub>² · S<sub>xx</sub></code>. Thay thẳng vào <code>F<sub>0</sub></code>:</p>
<div class="formula">
  <span class="lbl">Tương đương tuyệt đối giữa kiểm định F và kiểm định t hai phía cho H<sub>0</sub>: β<sub>1</sub> = 0</span>
  F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = (β̂<sub>1</sub>² · S<sub>xx</sub>) / σ̂² = [ β̂<sub>1</sub> / √(σ̂² / S<sub>xx</sub>) ]² = [ β̂<sub>1</sub> / se(β̂<sub>1</sub>) ]² = t<sub>0</sub>²<br>
  Và giá trị tới hạn cũng khớp:     F<sub>α, 1, n−2</sub> = (t<sub>α/2, n−2</sub>)²
</div>

<p>Mẹo cực mạnh trong phòng thi: nếu đề đã cho hoặc bạn đã tính ra <code>t<sub>0</sub></code> (cho <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>) mà đề hỏi <code>F<sub>0</sub></code> (hoặc ngược lại), chỉ cần bình phương <code>t<sub>0</sub></code> là ra ngay <code>F<sub>0</sub></code> — còn nếu gặp bảng ANOVA khuyết ô, kiểm chéo <code>F<sub>0</sub> = (t Stat)²</code> giúp bạn phát hiện lỗi bấm máy ngay lập tức! (Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">Bài 10.6</a> ngay sau đây, bạn sẽ thấy kiểm định hệ số tương quan <code>H<sub>0</sub>: ρ = 0</code> cũng ra đúng con số <code>t<sub>0</sub></code> này.)</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Hai phía H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0</span><span class="lz-v">Kiểm định t và kiểm định F cho <strong>cùng một P-value và cùng một kết luận</strong> vì F<sub>0</sub> = t<sub>0</sub>² và F<sub>α, 1, n−2</sub> = (t<sub>α/2, n−2</sub>)².</span></div>
  <div class="lz-layer"><span class="lz-k">Một phía H<sub>1</sub>: β<sub>1</sub> &gt; 0 hoặc β<sub>1</sub> &lt; 0</span><span class="lz-v"><strong>Bắt buộc dùng kiểm định t!</strong> F<sub>0</sub> = t<sub>0</sub>² bình phương lên nên xoá mất dấu dương/âm của β̂<sub>1</sub>, không phân biệt được dốc lên hay dốc xuống.</span></div>
  <div class="lz-layer"><span class="lz-k">Mốc khác 0: H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub> ≠ 0</span><span class="lz-v"><strong>Bắt buộc dùng kiểm định t!</strong> Bảng ANOVA chuẩn chỉ kiểm định mốc β<sub>1</sub> = 0.</span></div>
  <div class="lz-layer"><span class="lz-k">Kiểm định tung độ gốc H<sub>0</sub>: β<sub>0</sub> = β<sub>0,0</sub></span><span class="lz-v"><strong>Bắt buộc dùng kiểm định t!</strong> Kiểm định F trong ANOVA chỉ dành cho hệ số góc, không áp cho β<sub>0</sub>.</span></div>
  <div class="lz-layer"><span class="lz-k">Hồi quy bội (ngoài MAS291)</span><span class="lz-v">Khi có nhiều biến x<sub>1</sub>, …, x<sub>k</sub>, kiểm định F kiểm tra đồng thời tất cả hệ số góc (β<sub>1</sub> = … = β<sub>k</sub> = 0), còn từng kiểm định t kiểm tra riêng lẻ từng biến β<sub>j</sub> = 0.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "không bác bỏ H<sub>0</sub>: β<sub>1</sub> = 0" KHÔNG có nghĩa là X và Y không liên quan gì tới nhau!</strong> Không bác bỏ H<sub>0</sub>: β<sub>1</sub> = 0 chỉ nói rằng một <em>đường thẳng</em> chưa thấy xu hướng tuyến tính có ý nghĩa. Có thể xảy ra hai tình huống hoàn toàn khác nhau: (1) X thật sự không ảnh hưởng đến Y, HOẶC (2) X và Y có quan hệ <strong>phi tuyến (đường cong)</strong> như hình parabol Y = X² hoặc chữ U ngược (xem Ví dụ 4 bên dưới!), hoặc cỡ mẫu n quá nhỏ chưa đủ lực kiểm định. Luôn vẽ đồ thị phân tán (scatter plot) trước khi kết luận "X không tác động đến Y".</p></div>

<h3>4. Khoảng tin cậy cho hệ số góc β<sub>1</sub> (và β<sub>0</sub>) — đọc thêm (Montgomery 11.5), mối nối 1-1 với kiểm định hai phía</h3>
<p><em>Lưu ý phạm vi thi:</em> Khoảng tin cậy (CI) cho β<sub>1</sub> (<strong>Montgomery mục 11.5</strong>) nằm ngoài danh sách mục FLM, chỉ là nối tiếp tự nhiên của kiểm định hai phía nên ít khả năng vào đề thi MAS291 — nhưng lại cực kỳ cần khi phân tích dữ liệu thật. Kiểm định giả thuyết chỉ trả lời có/không ("β<sub>1</sub> có khác 0 không?"), trong khi <strong>khoảng tin cậy (confidence interval — CI)</strong> trả lời câu hỏi sâu hơn nhiều cho kỹ sư ("hệ số góc thật β<sub>1</sub> hợp lý nằm trong khoảng nào?"). Vì <code>(β̂<sub>1</sub> − β<sub>1</sub>) / se(β̂<sub>1</sub>) ~ t<sub>n−2</sub></code>, ta suy ra ngay công thức khoảng tin cậy hai phía <code>100(1 − α)%</code> cho hệ số góc và tung độ gốc:</p>

<div class="formula">
  <span class="lbl">Khoảng tin cậy 100(1 − α)% cho β<sub>1</sub> và β<sub>0</sub> (Montgomery 11.5 — đọc thêm)</span>
  Hệ số góc β<sub>1</sub>:     β̂<sub>1</sub> − t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)  ≤  β<sub>1</sub>  ≤  β̂<sub>1</sub> + t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)<br>
  Tung độ gốc β<sub>0</sub>:     β̂<sub>0</sub> − t<sub>α/2, n−2</sub> · se(β̂<sub>0</sub>)  ≤  β<sub>0</sub>  ≤  β̂<sub>0</sub> + t<sub>α/2, n−2</sub> · se(β̂<sub>0</sub>)
</div>

<p><strong>Mối liên hệ 1-1 giữa khoảng tin cậy và kiểm định hai phía:</strong> Ở mức ý nghĩa α, ta <strong>bác bỏ H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub></strong> (đối thuyết hai phía <code>H<sub>1</sub>: β<sub>1</sub> ≠ β<sub>1,0</sub></code>) <strong>khi và chỉ khi</strong> giá trị <code>β<sub>1,0</sub></code> nằm <strong>ngoài</strong> khoảng tin cậy hai phía <code>100(1 − α)%</code> của β<sub>1</sub>. Cụ thể, nếu CI 95% cho β<sub>1</sub> là <code>(0.9531, 2.0469)</code> thì số 0 nằm NGOÀI khoảng ⇒ lập tức biết H<sub>0</sub>: β<sub>1</sub> = 0 bị bác bỏ ở α = 0.05! Ngược lại, nếu CI 95% là <code>(−0.12, 0.85)</code> thì số 0 nằm TRONG khoảng ⇒ không bác bỏ H<sub>0</sub>: β<sub>1</sub> = 0 ở α = 0.05.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đề hỏi: "Is the regression significant?" / "Hệ số góc có ý nghĩa không?"</div><div class="lz-nsub">Kiểm định hai phía H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0. Dùng t<sub>0</sub> = β̂<sub>1</sub> / se(β̂<sub>1</sub>) (df = n − 2) HOẶC ANOVA F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>².</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đề hỏi: "Test H<sub>1</sub>: β<sub>1</sub> &gt; c" hoặc "H<sub>1</sub>: β<sub>1</sub> &lt; c" hoặc "H<sub>0</sub>: β<sub>1</sub> = c" (c ≠ 0)</div><div class="lz-nsub">CHỈ dùng kiểm định t: t<sub>0</sub> = (β̂<sub>1</sub> − c) / se(β̂<sub>1</sub>) với df = n − 2. Tuyệt đối bỏ qua cột t Stat có sẵn trong bảng Excel!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đề hỏi: "Test that the population y-intercept is c" (kiểm định tung độ gốc bằng c)</div><div class="lz-nsub">CHỈ dùng kiểm định t: t<sub>0</sub> = (β̂<sub>0</sub> − c) / se(β̂<sub>0</sub>) với df = n − 2. Bỏ qua cột t Stat của Excel khi c ≠ 0!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bài luyện thêm hỏi: "Construct a 100(1 − α)% confidence interval for β<sub>1</sub>" (mục 11.5 — ngoài FLM)</div><div class="lz-nsub">Tính β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>). Luôn kiểm hai chi tiết: α/2 (không phải α) và df = n − 2 (không phải n − 1).</div></div></div>
</div>

<div class="callout warn">
  <strong>Góc kẻ xấu — báo cáo gian dối lạm dụng P-value hồi quy như thế nào (và cách bắt bài):</strong>
  <ul>
    <li><strong>Săn p-value (p-hacking) &amp; chọn lọc dữ liệu (cherry-picking):</strong> Một đội marketing muốn công bố "chi quảng cáo tăng doanh thu có ý nghĩa thống kê (p &lt; 0.05)". Nếu dữ liệu cả quý cho p = 0.14, kẻ làm báo cáo thiếu trung thực lẳng lặng xoá hai tuần "bất lợi" hoặc thử 15 khung ngày khác nhau tới khi một đoạn rơi xuống p = 0.03 rồi chỉ công bố đúng đoạn đó. Muốn học sâu về bẫy p-hacking và tuyên bố của Hiệp hội Thống kê Hoa Kỳ (ASA), xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-2-p-value-dung-sai">Statistics &amp; Data Science Bài 5.2</a>.</li>
    <li><strong>Đánh tráo "ý nghĩa thống kê" thành "ý nghĩa thực tế":</strong> Với n = 50,000 dòng log, ngay cả một độ dốc bé xíu +0.002 ms/user cũng có thể cho t<sub>0</sub> = 6.0 và p &lt; 0.0001 ("rất có ý nghĩa!"). Nhưng thêm 100 user cũng chỉ chậm thêm 0.2 ms — vô nghĩa trong vận hành. <strong>Cách phòng:</strong> không bao giờ chỉ đọc mỗi P-value; luôn đòi <strong>khoảng tin cậy 95% cho β<sub>1</sub></strong> (biết độ lớn thật theo đơn vị nghiệp vụ) kèm đồ thị phần dư!</li>
  </ul>
</div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Cơ bản — từ số liệu tóm tắt): Kiểm định ý nghĩa hồi quy, bảng ANOVA và CI 95% cho β<sub>1</sub></h4>
<p><strong>Đề bài (số ví dụ giả định):</strong> Giảng viên ghi lại số giờ tự học trong tuần <code>x</code> và điểm bài kiểm tra <code>y</code> của <code>n = 10</code> sinh viên, thu được <code>S<sub>xx</sub> = 80</code>, <code>S<sub>xy</sub> = 120</code> và <code>S<sub>yy</sub> = 216</code>. Với mức ý nghĩa <code>α = 0.05</code>: (a) kiểm định ý nghĩa hồi quy bằng kiểm định t, (b) lập bảng ANOVA kiểm chứng <code>F<sub>0</sub> = t<sub>0</sub>²</code>, và (c) dựng khoảng tin cậy 95% cho hệ số góc β<sub>1</sub>.</p>
<p><strong>Nhận diện dạng bài:</strong> Từ khoá <em>"kiểm định ý nghĩa hồi quy" (significance of regression)</em> ⇒ kiểm định hai phía <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> vs <code>H<sub>1</sub>: β<sub>1</sub> ≠ 0</code> với <code>df = n − 2 = 8</code>.</p>
<ol>
  <li><strong>Hệ số góc ước lượng:</strong> β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = 120 / 80 = <strong>1.5000</strong> (điểm / giờ học).</li>
  <li><strong>Các tổng bình phương:</strong> SS<sub>R</sub> = β̂<sub>1</sub> · S<sub>xy</sub> = 1.5 × 120 = <strong>180.0000</strong> · SS<sub>T</sub> = S<sub>yy</sub> = <strong>216.0000</strong> · SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> = 216 − 180 = <strong>36.0000</strong>.</li>
  <li><strong>Phương sai sai số và sai số chuẩn của β̂<sub>1</sub>:</strong> df = n − 2 = 10 − 2 = 8. MS<sub>E</sub> = σ̂² = SS<sub>E</sub> / 8 = 36 / 8 = <strong>4.5000</strong> (nên σ̂ = √4.5 ≈ 2.1213). Suy ra se(β̂<sub>1</sub>) = √(σ̂² / S<sub>xx</sub>) = √(4.5 / 80) = √0.05625 ≈ <strong>0.2372</strong> (giữ nguyên 0.2371708… trong máy tính).</li>
  <li><strong>Câu (a) — Kiểm định t:</strong> t<sub>0</sub> = (1.5 − 0) / √0.05625 = √40 ≈ <strong>6.3246</strong>. Tra bảng t với df = 8 và α/2 = 0.025 được <code>t<sub>0.025, 8</sub> = 2.3060</code>. Vì <code>|t<sub>0</sub>| = 6.3246 &gt; 2.3060</code> (P-value = 0.000227 &lt; 0.05) ⇒ <strong>bác bỏ H<sub>0</sub></strong>.</li>
  <li><strong>Câu (b) — Kiểm định F trong bảng ANOVA:</strong> MS<sub>R</sub> = SS<sub>R</sub> / 1 = 180.0000, MS<sub>E</sub> = 4.5000 ⇒ F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = 180 / 4.5 = <strong>40.0000</strong>. Kiểm chéo: t<sub>0</sub>² = (√40)² = <strong>40.0000</strong> ✓ và F<sub>0.05, 1, 8</sub> = (2.3060)² = <strong>5.3177</strong>. Vì 40.0000 &gt; 5.3177 ⇒ cùng kết luận bác bỏ H<sub>0</sub>.</li>
  <li><strong>Câu (c) — Khoảng tin cậy 95% cho β<sub>1</sub>:</strong> 1.5000 ± 2.3060 × 0.2371708… = 1.5000 ± 0.5469 = <strong>(0.9531, 2.0469)</strong>. Số 0 nằm ngoài (0.9531, 2.0469), khớp 100% với kết luận bác bỏ H<sub>0</sub>: β<sub>1</sub> = 0 ở α = 0.05!</li>
</ol>
<p><strong>Kết luận bằng lời:</strong> Ở mức ý nghĩa α = 0.05, có bằng chứng mạnh cho thấy tồn tại quan hệ tuyến tính dương giữa số giờ tự học và điểm kiểm tra; mỗi giờ học thêm ước tính làm tăng điểm trung bình trong khoảng 0.9531 đến 2.0469 điểm (độ tin cậy 95%).</p>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Ví dụ 1: Kiểm định ý nghĩa hồi quy từ số liệu tóm tắt
n = 10
s_xx = 80.0
s_xy = 120.0
s_yy = 216.0
alpha = 0.05

b1 = s_xy / s_xx
ss_r = b1 * s_xy
ss_t = s_yy
ss_e = ss_t - ss_r

df_reg = 1
df_res = n - 2
df_tot = n - 1

ms_r = ss_r / df_reg
ms_e = ss_e / df_res
sigma_hat = math.sqrt(ms_e)
se_b1 = math.sqrt(ms_e / s_xx)

# Kiểm định H0: beta_1 = 0 vs H1: beta_1 != 0
t0 = (b1 - 0.0) / se_b1
t_crit = t_ppf(1.0 - alpha / 2.0, df_res)
p_val = 2.0 * (1.0 - t_cdf(abs(t0), df_res))

# Kiểm định F trong bảng ANOVA
f0 = ms_r / ms_e
f_crit = t_crit ** 2

# Khoảng tin cậy 95% cho beta_1
margin = t_crit * se_b1
ci_lo = b1 - margin
ci_hi = b1 + margin

print(f"n = {n}, df = n - 2 = {df_res}")
print(f"b1 = {b1:.4f}")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}, SST = {ss_t:.4f}")
print(f"MSR = {ms_r:.4f}, MSE = sigma2_hat = {ms_e:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"se(b1) = {se_b1:.4f}")
print(f"t0 = {t0:.4f}, t_crit(0.025, {df_res}) = {t_crit:.4f}, P-value = {p_val:.6f}")
print(f"F0 = MSR / MSE = {f0:.4f}, t0^2 = {t0**2:.4f}, F_crit = t_crit^2 = {f_crit:.4f}")
print(f"95% CI for beta_1: ({ci_lo:.4f}, {ci_hi:.4f})")
print("Decision:", "Reject H0" if abs(t0) &gt; t_crit else "Fail to reject H0")</code></pre>
<div class="out">n = 10, df = n - 2 = 8
b1 = 1.5000
SSR = 180.0000, SSE = 36.0000, SST = 216.0000
MSR = 180.0000, MSE = sigma2_hat = 4.5000, sigma_hat = 2.1213
se(b1) = 0.2372
t0 = 6.3246, t_crit(0.025, 8) = 2.3060, P-value = 0.000227
F0 = MSR / MSE = 40.0000, t0^2 = 40.0000, F_crit = t_crit^2 = 5.3177
95% CI for beta_1: (0.9531, 2.0469)
Decision: Reject H0</div>

<h4>Ví dụ 2 (Trung bình — dữ liệu thô, kiểm định một phía với mốc β<sub>1,0</sub> ≠ 0)</h4>
<p><strong>Đề bài (số ví dụ giả định):</strong> Kỹ sư backend đo thời gian xử lý hàng đợi tác vụ nền <code>y</code> (giây) theo số tác vụ chạy song song <code>x</code> qua <code>n = 8</code> lần đo: <code>x = [2, 4, 6, 8, 10, 12, 14, 16]</code> và <code>y = [3.1, 4.4, 5.8, 7.6, 8.5, 10.2, 11.4, 13.0]</code>. Cam kết hiệu năng (SLA) cho phép mỗi tác vụ tăng thêm tối đa <code>0.50</code> giây. Ở mức <code>α = 0.05</code>, dữ liệu có chứng minh được tốc độ tăng thực tế <em>vượt quá</em> <code>0.50</code> giây/tác vụ không?</p>
<p><strong>Nhận diện dạng bài:</strong> Từ khoá <em>"vượt quá 0.50" (exceeds 0.50)</em> ⇒ kiểm định t một phía phải <code>H<sub>0</sub>: β<sub>1</sub> = 0.50</code> vs <code>H<sub>1</sub>: β<sub>1</sub> &gt; 0.50</code> với <code>df = 8 − 2 = 6</code>. (KHÔNG dùng được bảng ANOVA F vì vừa một phía vừa có mốc β<sub>1,0</sub> ≠ 0!)</p>
<ol>
  <li><strong>Trung bình mẫu:</strong> x̄ = 72 / 8 = <strong>9.0000</strong> · ȳ = 64.0 / 8 = <strong>8.0000</strong>.</li>
  <li><strong>Các tổng độ lệch hiệu chỉnh:</strong>
    S<sub>xx</sub> = (−7)² + (−5)² + (−3)² + (−1)² + 1² + 3² + 5² + 7² = <strong>168.0000</strong><br>
    S<sub>xy</sub> = (−7)(−4.9) + (−5)(−3.6) + (−3)(−2.2) + (−1)(−0.4) + 1(0.5) + 3(2.2) + 5(3.4) + 7(5.0) = 34.3 + 18.0 + 6.6 + 0.4 + 0.5 + 6.6 + 17.0 + 35.0 = <strong>118.4000</strong><br>
    S<sub>yy</sub> = (−4.9)² + (−3.6)² + (−2.2)² + (−0.4)² + 0.5² + 2.2² + 3.4² + 5.0² = <strong>83.6200</strong>.</li>
  <li><strong>Hệ số ước lượng:</strong> β̂<sub>1</sub> = 118.4 / 168 = 0.7047619… ≈ <strong>0.7048</strong> s/tác vụ · β̂<sub>0</sub> = 8.0 − (118.4 / 168) × 9.0 ≈ <strong>1.6571</strong> s.</li>
  <li><strong>Phương sai phần dư và sai số chuẩn:</strong> SS<sub>R</sub> = (118.4)² / 168 ≈ 83.4438 · SS<sub>E</sub> = 83.62 − 83.4438 = 0.1761905… ≈ <strong>0.1762</strong> · MS<sub>E</sub> = σ̂² = 0.1761905 / 6 ≈ <strong>0.0294</strong> (σ̂ ≈ 0.1714) · se(β̂<sub>1</sub>) = √(0.02936508 / 168) = 0.0132209… ≈ <strong>0.0132</strong>.</li>
  <li><strong>Thống kê kiểm định:</strong> t<sub>0</sub> = (0.7047619 − 0.50) / 0.0132209 = <strong>15.4877</strong>. (<em>Lưu ý làm tròn trung gian:</em> nếu thay số đã làm tròn sớm (0.7048 − 0.50) / 0.0132 sẽ ra 15.5152, lệch nhẹ ở phần thập phân — khi bấm máy hãy lưu biến nhớ hoặc giữ nguyên phân số cho tới bước cuối!)</li>
  <li><strong>Quyết định:</strong> Giá trị tới hạn một phía <code>t<sub>0.05, 6</sub> = 1.9432</code>. Vì <code>t<sub>0</sub> = 15.4877 &gt; 1.9432</code> (P-value một phía = 0.000002 &lt; 0.05) ⇒ <strong>bác bỏ H<sub>0</sub></strong>.</li>
</ol>
<p><strong>Kết luận bằng lời:</strong> Ở mức α = 0.05, có bằng chứng rất mạnh rằng mỗi tác vụ song song làm thời gian xử lý tăng vượt quá 0.50 giây — hệ thống đã vi phạm ngưỡng SLA.</p>
<pre><code class="language-python">import math
from statistics import mean
from tk import t_cdf, t_ppf

# Ví dụ 2: Kiểm định một phía với beta_{1,0} != 0 từ dữ liệu thô
x = [2, 4, 6, 8, 10, 12, 14, 16]
y = [3.1, 4.4, 5.8, 7.6, 8.5, 10.2, 11.4, 13.0]
n = len(x)
beta1_0 = 0.50
alpha = 0.05

x_bar = mean(x)
y_bar = mean(y)
s_xx = sum((xi - x_bar) ** 2 for xi in x)
s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
s_yy = sum((yi - y_bar) ** 2 for yi in y)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
ss_r = b1 * s_xy
ss_e = s_yy - ss_r
df = n - 2
mse = ss_e / df
sigma_hat = math.sqrt(mse)
se_b1 = math.sqrt(mse / s_xx)

# H0: beta_1 = 0.50 vs H1: beta_1 &gt; 0.50 (một phía phải)
t0 = (b1 - beta1_0) / se_b1
t_crit = t_ppf(1.0 - alpha, df)
p_val_right = 1.0 - t_cdf(t0, df)

print(f"n = {n}, df = {df}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}, MSE = {mse:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"se(b1) = {se_b1:.4f}")
print(f"t0 (H0: beta_1 = {beta1_0}) = {t0:.4f}")
print(f"t_crit(0.05, {df}) = {t_crit:.4f}, one-sided P-value = {p_val_right:.6f}")
print("Decision:", "Reject H0 (slope &gt; 0.50)" if t0 &gt; t_crit else "Fail to reject H0")</code></pre>
<div class="out">n = 8, df = 6
x_bar = 9.0000, y_bar = 8.0000
Sxx = 168.0000, Sxy = 118.4000, Syy = 83.6200
b1 = 0.7048, b0 = 1.6571
SSR = 83.4438, SSE = 0.1762, MSE = 0.0294, sigma_hat = 0.1714
se(b1) = 0.0132
t0 (H0: beta_1 = 0.5) = 15.4877
t_crit(0.05, 6) = 1.9432, one-sided P-value = 0.000002
Decision: Reject H0 (slope &gt; 0.50)</div>

<h4>Ví dụ 3 (Ngang đề FE — đọc bảng Excel SUMMARY OUTPUT với kiểm định mốc khác 0 cho β<sub>0</sub> và β<sub>1</sub>)</h4>
<p><strong>Đề bài (số ví dụ giả định):</strong> Một chuỗi cửa hàng hồi quy doanh thu tuần <code>y</code> (triệu đồng) theo chi phí quảng cáo tuần <code>x</code> (triệu đồng) của <code>n = 20</code> chi nhánh và thu được bảng <code>SUMMARY OUTPUT</code> của Excel:</p>
<table>
  <thead>
    <tr><th>Bảng Coefficients</th><th>Coefficients (Hệ số)</th><th>Standard Error (Sai số chuẩn)</th><th>t Stat (mặc định Excel: H<sub>0</sub>: β = 0)</th></tr>
  </thead>
  <tbody>
    <tr><td>Intercept (β̂<sub>0</sub>)</td><td><code>14.20</code></td><td><code>1.60</code></td><td><code>8.8750</code></td></tr>
    <tr><td>X Variable 1 (β̂<sub>1</sub>)</td><td><code>1.72</code></td><td><code>0.20</code></td><td><code>8.6000</code></td></tr>
  </tbody>
</table>
<p>Ngoài ra hộp ANOVA ghi: <code>Residual df = 18</code>, <code>Residual SS = 72.00</code>, <code>Residual MS = 4.00</code>, <code>Standard Error (σ̂) = 2.00</code>.</p>
<p>Với <code>α = 0.05</code>: (a) kiểm định xem tung độ gốc tổng thể có khác 12.0 triệu đồng không (<code>H<sub>0</sub>: β<sub>0</sub> = 12.0</code> vs <code>H<sub>1</sub>: β<sub>0</sub> ≠ 12.0</code>); (b) kiểm định xem mỗi triệu quảng cáo mang lại <em>ít hơn</em> 2.0 triệu doanh thu không (<code>H<sub>0</sub>: β<sub>1</sub> = 2.0</code> vs <code>H<sub>1</sub>: β<sub>1</sub> &lt; 2.0</code>); (c) dựng khoảng tin cậy 99% cho β<sub>1</sub> và kiểm chứng giá trị ANOVA F<sub>0</sub>.</p>
<p><strong>Nhận diện dạng bài:</strong> Đúng chuẩn câu ăn điểm của đề FE! Cả (a) và (b) đều kiểm định với mốc <strong>khác 0</strong>, nên hai con số <code>t Stat</code> có sẵn trong bảng Excel (8.8750 và 8.6000) là <strong>mồi nhử</strong> — tuyệt đối không dùng cho (a) và (b)!</p>
<ol>
  <li><strong>Bậc tự do:</strong> df = n − 2 = 20 − 2 = <strong>18</strong> (được in sẵn ngay ô Residual df).</li>
  <li><strong>Câu (a) — Kiểm định tung độ gốc (H<sub>0</sub>: β<sub>0</sub> = 12.0 vs H<sub>1</sub>: β<sub>0</sub> ≠ 12.0):</strong><br>
    t<sub>0</sub> = (β̂<sub>0</sub> − 12.0) / se(β̂<sub>0</sub>) = (14.20 − 12.0) / 1.60 = 2.20 / 1.60 = <strong>1.3750</strong>.<br>
    Giá trị tới hạn hai phía <code>t<sub>0.025, 18</sub> = 2.1009</code>. Vì <code>|1.3750| &lt; 2.1009</code> (P = 0.1860 &gt; 0.05) ⇒ <strong>không bác bỏ H<sub>0</sub></strong> — doanh thu nền khi không chạy quảng cáo vẫn phù hợp với mốc 12.0 triệu đồng.</li>
  <li><strong>Câu (b) — Kiểm định hệ số góc một phía trái (H<sub>0</sub>: β<sub>1</sub> = 2.0 vs H<sub>1</sub>: β<sub>1</sub> &lt; 2.0):</strong><br>
    t<sub>0</sub> = (β̂<sub>1</sub> − 2.0) / se(β̂<sub>1</sub>) = (1.72 − 2.0) / 0.20 = −0.28 / 0.20 = <strong>−1.4000</strong>.<br>
    Ngưỡng bác bỏ đuôi trái là <code>−t<sub>0.05, 18</sub> = −1.7341</code>. Vì <code>t<sub>0</sub> = −1.4000 &gt; −1.7341</code> (không rơi về bên trái ngưỡng −1.7341; P-value một phía = 0.0893 &gt; 0.05) ⇒ <strong>không bác bỏ H<sub>0</sub></strong> — chưa đủ bằng chứng ở α = 0.05 để kết luận hiệu suất quảng cáo dưới 2.0.</li>
  <li><strong>Câu (c) — Khoảng tin cậy 99% cho β<sub>1</sub> &amp; kiểm chéo ANOVA:</strong><br>
    Với CI 99%, α/2 = 0.005 ⇒ <code>t<sub>0.005, 18</sub> = 2.8784</code>.<br>
    CI 99% = 1.72 ± 2.8784 × 0.20 = 1.72 ± 0.5757 = <strong>(1.1443, 2.2957)</strong>.<br>
    Kiểm chéo ANOVA cho H<sub>0</sub>: β<sub>1</sub> = 0: từ <code>se(β̂<sub>1</sub>) = √(MS<sub>E</sub> / S<sub>xx</sub>)</code> ⇒ <code>S<sub>xx</sub> = 4.00 / 0.20² = 100.00</code> ⇒ <code>SS<sub>R</sub> = 1.72² × 100 = 295.84</code> ⇒ <code>F<sub>0</sub> = 295.84 / 4.00 = 73.9600</code>, bằng CHÍNH XÁC <code>(8.6000)² = 73.9600</code> của cột <code>t Stat</code> Excel ✓!</li>
</ol>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Ví dụ 3: Đọc bảng Excel SUMMARY OUTPUT — kiểm định beta_0 = 12 và beta_1 = 2.0 (một phía trái)
n = 20
df = n - 2
b0 = 14.20
se_b0 = 1.60
b1 = 1.72
se_b1 = 0.20
ss_e = 72.00
ms_e = ss_e / df
sigma_hat = math.sqrt(ms_e)

# Khôi phục các ô ANOVA từ bảng
s_xx = ms_e / (se_b1 ** 2)
ss_r = (b1 ** 2) * s_xx
ss_t = ss_r + ss_e
ms_r = ss_r / 1.0
f0 = ms_r / ms_e
r2 = ss_r / ss_t
mult_r = math.sqrt(r2)

t_excel_b0 = b0 / se_b0
t_excel_b1 = b1 / se_b1

# (a) H0: beta_0 = 12.0 vs H1: beta_0 != 12.0, alpha = 0.05
t0_b0 = (b0 - 12.0) / se_b0
t_crit_a = t_ppf(0.975, df)
p_val_a = 2.0 * (1.0 - t_cdf(abs(t0_b0), df))

# (b) H0: beta_1 = 2.0 vs H1: beta_1 &lt; 2.0, alpha = 0.05
t0_b1 = (b1 - 2.0) / se_b1
t_crit_b = -t_ppf(0.95, df)
p_val_b = t_cdf(t0_b1, df)

# (c) Khoảng tin cậy 99% cho beta_1
t_crit_99 = t_ppf(0.995, df)
ci99_lo = b1 - t_crit_99 * se_b1
ci99_hi = b1 + t_crit_99 * se_b1

print(f"n = {n}, df = {df}, sigma_hat = {sigma_hat:.4f}, MSE = {ms_e:.4f}")
print(f"Sxx = {s_xx:.4f}, SSR = {ss_r:.4f}, SST = {ss_t:.4f}, R^2 = {r2:.4f}, Multiple R = {mult_r:.4f}")
print(f"Excel default t Stat: intercept = {t_excel_b0:.4f}, slope = {t_excel_b1:.4f}")
print(f"ANOVA F0 = {f0:.4f}, (slope t Stat)^2 = {t_excel_b1**2:.4f}")
print(f"(a) H0: beta_0 = 12 -&gt; t0 = {t0_b0:.4f}, t_crit(0.025, 18) = {t_crit_a:.4f}, P = {p_val_a:.4f} -&gt; Fail to reject H0")
print(f"(b) H0: beta_1 = 2.0 (H1: &lt; 2.0) -&gt; t0 = {t0_b1:.4f}, -t_crit(0.05, 18) = {t_crit_b:.4f}, P = {p_val_b:.4f} -&gt; Fail to reject H0")
print(f"(c) 99% CI for beta_1: t_crit(0.005, 18) = {t_crit_99:.4f} -&gt; ({ci99_lo:.4f}, {ci99_hi:.4f})")</code></pre>
<div class="out">n = 20, df = 18, sigma_hat = 2.0000, MSE = 4.0000
Sxx = 100.0000, SSR = 295.8400, SST = 367.8400, R^2 = 0.8043, Multiple R = 0.8968
Excel default t Stat: intercept = 8.8750, slope = 8.6000
ANOVA F0 = 73.9600, (slope t Stat)^2 = 73.9600
(a) H0: beta_0 = 12 -&gt; t0 = 1.3750, t_crit(0.025, 18) = 2.1009, P = 0.1860 -&gt; Fail to reject H0
(b) H0: beta_1 = 2.0 (H1: &lt; 2.0) -&gt; t0 = -1.4000, -t_crit(0.05, 18) = -1.7341, P = 0.0893 -&gt; Fail to reject H0
(c) 99% CI for beta_1: t_crit(0.005, 18) = 2.8784 -&gt; (1.1443, 2.2957)</div>

<h4>Ví dụ 4 (Bẫy khái niệm): Quan hệ phi tuyến chính xác Y = X² vẫn cho t<sub>0</sub> = 0 và F<sub>0</sub> = 0</h4>
<p><strong>Đề bài:</strong> Xét 7 điểm chính xác <code>x = [−3, −2, −1, 0, 1, 2, 3]</code> và <code>y = [9, 4, 1, 0, 1, 4, 9]</code> (tức là <code>y = x²</code> không có chút nhiễu nào). Hãy chạy kiểm định ý nghĩa hồi quy <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>.</p>
<ol>
  <li>Do đối xứng quanh 0 nên x̄ = 0 và ȳ = 28 / 7 = 4.</li>
  <li>S<sub>xy</sub> = (−3)(5) + (−2)(0) + (−1)(−3) + 0(−4) + 1(−3) + 2(0) + 3(5) = <strong>0.0000</strong>!</li>
  <li>Hệ quả: β̂<sub>1</sub> = <strong>0.0000</strong>, SS<sub>R</sub> = <strong>0.0000</strong>, t<sub>0</sub> = <strong>0.0000</strong>, F<sub>0</sub> = <strong>0.0000</strong>, P-value = <strong>1.0000</strong> và R² = <strong>0.0000</strong>.</li>
</ol>
<p><strong>Bài học đắt giá:</strong> Bạn không bác bỏ được H<sub>0</sub>: β<sub>1</sub> = 0 một cách tuyệt đối (P = 1.0000!), thế nhưng Y phụ thuộc 100% vào X theo parabol! Kiểm định t và ANOVA F CHỈ kiểm tra xu hướng <em>đường thẳng</em> — đừng bao giờ bỏ qua bước nhìn đồ thị dữ liệu.</p>
<pre><code class="language-python">import math
from statistics import mean
from tk import t_cdf

# Ví dụ 4: Bẫy phi tuyến Y = X^2 -&gt; không bác bỏ H0: beta_1 = 0 dù Y phụ thuộc 100% vào X
x = [-3, -2, -1, 0, 1, 2, 3]
y = [xi ** 2 for xi in x]
n = len(x)

x_bar = mean(x)
y_bar = mean(y)
s_xx = sum((xi - x_bar) ** 2 for xi in x)
s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
s_yy = sum((yi - y_bar) ** 2 for yi in y)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
ss_r = b1 * s_xy
ss_e = s_yy - ss_r
df = n - 2
mse = ss_e / df
se_b1 = math.sqrt(mse / s_xx)
t0 = b1 / se_b1
f0 = (ss_r / 1.0) / mse
p_val = 2.0 * (1.0 - t_cdf(abs(t0), df))
r2 = ss_r / s_yy

print(f"x = {x}")
print(f"y = {y}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}, se(b1) = {se_b1:.4f}")
print(f"t0 = {t0:.4f}, F0 = {f0:.4f}, P-value = {p_val:.4f}, R^2 = {r2:.4f}")
print("Conclusion: Fail to reject H0: beta_1 = 0, yet y = x^2 is exact (nonlinear)!")</code></pre>
<div class="out">x = [-3, -2, -1, 0, 1, 2, 3]
y = [9, 4, 1, 0, 1, 4, 9]
Sxx = 28.0000, Sxy = 0.0000, Syy = 84.0000
b1 = 0.0000, b0 = 4.0000, se(b1) = 0.7746
t0 = 0.0000, F0 = 0.0000, P-value = 1.0000, R^2 = 0.0000
Conclusion: Fail to reject H0: beta_1 = 0, yet y = x^2 is exact (nonlinear)!</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Vì sao ta nhất quyết phải dùng phân phối Student t với <strong>df = n − 2</strong> chứ không dùng df = n − 1 hay chuẩn tắc z = 1.96? Hãy <strong>nhìn tận mắt</strong> qua mô phỏng Monte Carlo 5,000 vòng chỉ bằng thư viện chuẩn Python và tệp <code>tk.py</code>. Ở mỗi vòng, ta sinh <code>n = 10</code> điểm nhiễu từ một đường nằm ngang hoàn toàn <code>Y = 5 + 0·x + ε</code> (tức H<sub>0</sub>: β<sub>1</sub> = 0 <strong>ĐÚNG THẬT</strong>), chạy kiểm định ở α = 0.05, đếm tỉ lệ báo động giả (sai lầm loại I) của từng ngưỡng tới hạn, đo tỉ lệ phủ của CI 95%, kiểm sai lệch <code>|F<sub>0</sub> − t<sub>0</sub>²|</code> trên cả 5,000 lần khớp, và vẽ biểu đồ phân bố <code>t<sub>0</sub></code> bằng ký tự.</p>
<p>Lưu <code>tk.py</code> cùng tệp <code>mo_phong_kiem_dinh.py</code> trong cùng thư mục rồi chạy:</p>
<pre><code class="language-bash"># macOS / Linux
python3 mo_phong_kiem_dinh.py

# Windows
py mo_phong_kiem_dinh.py</code></pre>
<pre><code class="language-python">import math
import random
from statistics import mean
from tk import t_ppf, z_ppf

# Mô phỏng Monte Carlo: điều gì xảy ra khi H0: beta_1 = 0 THẬT sự đúng?
random.seed(291105)
x = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0]
n = len(x)
df = n - 2
x_bar = mean(x)
s_xx = sum((xi - x_bar) ** 2 for xi in x)

beta0_true = 5.0
beta1_true = 0.0
sigma_true = 2.0
alpha = 0.05
trials = 5000

t_crit_df2 = t_ppf(1.0 - alpha / 2.0, n - 2)
t_crit_df1 = t_ppf(1.0 - alpha / 2.0, n - 1)
z_crit = z_ppf(1.0 - alpha / 2.0)

rej_df2 = 0
rej_df1 = 0
rej_z = 0
ci_covers = 0
max_f_diff = 0.0
t_values = []

for _ in range(trials):
    y = [beta0_true + beta1_true * xi + random.gauss(0.0, sigma_true) for xi in x]
    y_bar = mean(y)
    s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
    s_yy = sum((yi - y_bar) ** 2 for yi in y)
    b1 = s_xy / s_xx
    ss_r = b1 * s_xy
    ss_e = s_yy - ss_r
    mse = ss_e / df
    se_b1 = math.sqrt(mse / s_xx)
    t0 = b1 / se_b1
    f0 = ss_r / mse
    max_f_diff = max(max_f_diff, abs(f0 - t0 * t0))
    t_values.append(t0)

    if abs(t0) &gt; t_crit_df2:
        rej_df2 += 1
    if abs(t0) &gt; t_crit_df1:
        rej_df1 += 1
    if abs(t0) &gt; z_crit:
        rej_z += 1
    lo = b1 - t_crit_df2 * se_b1
    hi = b1 + t_crit_df2 * se_b1
    if lo &lt;= beta1_true &lt;= hi:
        ci_covers += 1

print(f"Trials = {trials}, n = {n}, df = n - 2 = {df}, true beta_1 = 0, alpha = {alpha}")
print(f"Critical values: t(0.025, 8) = {t_crit_df2:.4f}, t(0.025, 9) = {t_crit_df1:.4f}, z(0.025) = {z_crit:.4f}")
print(f"False rejection rate (Type I error) with df = n - 2: {rej_df2 / trials:.4f} (target 0.0500)")
print(f"False rejection rate if mistakenly using df = n - 1: {rej_df1 / trials:.4f}")
print(f"False rejection rate if mistakenly using z = 1.96  : {rej_z / trials:.4f}")
print(f"95% CI coverage of true beta_1 = 0                 : {ci_covers / trials:.4f} (target 0.9500)")
print(f"Max |F0 - t0^2| across {trials} fits                : {max_f_diff:.2e}")
print("Histogram of t0 under H0 (each # = 40 trials):")

bins = [(-4.0, -3.0), (-3.0, -2.0), (-2.0, -1.0), (-1.0, 0.0),
        (0.0, 1.0), (1.0, 2.0), (2.0, 3.0), (3.0, 4.0)]
for lo, hi in bins:
    cnt = sum(1 for v in t_values if lo &lt;= v &lt; hi)
    bar = "#" * (cnt // 40)
    print(f"  [{lo:+4.1f}, {hi:+4.1f}): {cnt:4d} | {bar}")</code></pre>
<div class="out">Trials = 5000, n = 10, df = n - 2 = 8, true beta_1 = 0, alpha = 0.05
Critical values: t(0.025, 8) = 2.3060, t(0.025, 9) = 2.2622, z(0.025) = 1.9600
False rejection rate (Type I error) with df = n - 2: 0.0516 (target 0.0500)
False rejection rate if mistakenly using df = n - 1: 0.0562
False rejection rate if mistakenly using z = 1.96  : 0.0886
95% CI coverage of true beta_1 = 0                 : 0.9484 (target 0.9500)
Max |F0 - t0^2| across 5000 fits                : 7.11e-15
Histogram of t0 under H0 (each # = 40 trials):
  [-4.0, -3.0):   30 |
  [-3.0, -2.0):  168 | ####
  [-2.0, -1.0):  715 | #################
  [-1.0, +0.0): 1672 | #########################################
  [+0.0, +1.0): 1523 | ######################################
  [+1.0, +2.0):  672 | ################
  [+2.0, +3.0):  168 | ####
  [+3.0, +4.0):   37 |</div>

<p><strong>Nhìn output chạy thật để thấy lý thuyết sống dậy:</strong></p>
<ul>
  <li>Dùng đúng <code>t<sub>0.025, 8</sub> = 2.3060</code> giữ tỉ lệ báo động giả chuẩn mục tiêu ở <strong>5.16%</strong> (và tỉ lệ CI 95% phủ đúng β<sub>1</sub> = 0 là <strong>94.84%</strong>).</li>
  <li>Dùng nhầm <code>df = n − 1 = 9</code> (<code>t<sub>0.025, 9</sub> = 2.2622</code>) cho tỉ lệ báo động giả <strong>5.62%</strong> — lệch ít hơn so với z nhưng vẫn sai hệ thống vì quên trừ đủ 2 tham số đã ước lượng.</li>
  <li>Nếu tiện tay lấy <code>z = 1.96</code> cho mẫu nhỏ <code>n = 10</code>, tỉ lệ bác bỏ sai vọt lên <strong>8.86%</strong> — <strong>gần 1.8 lần</strong> mức 5% đã cam kết! Đó là lý do mẫu nhỏ trong hồi quy BẮT BUỘC dùng phân phối t đuôi dày hơn với <code>df = n − 2</code>.</li>
  <li>Trên toàn bộ 5,000 lần khớp ngẫu nhiên, sai lệch <code>|F<sub>0</sub> − t<sub>0</sub>²|</code> tối đa chỉ là <code>7.11 × 10<sup>−15</sup></code> (thuần sai số dấu phẩy động của máy tính) — kiểm chứng tuyệt đối đẳng thức vàng!</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Để ôn chắc phần kiểm định và khoảng tin cậy trong hồi quy tuyến tính đơn cho Progress Test 3 và Final Exam MAS291, ta chia thành <strong>5 dạng — trong đó Dạng A, B, E bám sát đề thật; Dạng C, D là luyện thêm</strong>:</p>
<ul>
  <li><strong>Dạng A (Bám sát đề thật) — Tìm thống kê kiểm định <code>t<sub>0</sub></code> từ bảng máy tính / Excel với mốc khác 0:</strong> Cho hệ số và sai số chuẩn của Intercept và X Variable 1 (kèm cột <code>t Stat</code> của Excel làm mồi nhử), hỏi <code>t<sub>0</sub></code> cho <code>H<sub>0</sub>: β<sub>0</sub> = c</code> hoặc <code>H<sub>1</sub>: β<sub>1</sub> &lt; c</code> với <code>c ≠ 0</code>.</li>
  <li><strong>Dạng B (Bám sát đề thật) — Kiểm định ý nghĩa hồi quy &amp; tính <code>F<sub>0</sub></code> bảng ANOVA:</strong> Cho các đại lượng tóm tắt (<code>n, β̂<sub>1</sub>, S<sub>xx</sub>, SS<sub>E</sub></code> hoặc bảng ANOVA khuyết ô), tính <code>t<sub>0</sub></code> hoặc <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>²</code>.</li>
  <li><strong>Dạng C (Luyện thêm — ngoài danh sách mục FLM) — Dựng khoảng tin cậy cho hệ số góc β<sub>1</sub>:</strong> CI cho β<sub>1</sub> (mục 11.5) nằm ngoài danh sách mục FLM, chỉ là nối tiếp tự nhiên của kiểm định hai phía nên ít khả năng vào đề. Cho <code>n, β̂<sub>1</sub>, se(β̂<sub>1</sub>)</code> cùng 4 giá trị tới hạn nhiễu (trộn lẫn <code>t<sub>α/2, n−2</sub></code>, <code>t<sub>α, n−2</sub></code>, <code>t<sub>α/2, n−1</sub></code>, <code>z<sub>α/2</sub></code>), chọn đúng CI 95% / 90% / 99%.</li>
  <li><strong>Dạng D (Luyện thêm) — Tìm giá trị tới hạn &amp; ra quyết định:</strong> Cho <code>n</code>, <code>α</code> (một phía hay hai phía), chọn đúng giá trị tới hạn và kết luận bác bỏ / không bác bỏ H<sub>0</sub>. (Đề FE thật thường dừng ở bước tính <code>t<sub>0</sub></code> hoặc <code>F<sub>0</sub></code>; luyện thêm bước ra quyết định giúp nắm trọn quy trình.)</li>
  <li><strong>Dạng E (Bám sát đề thật) — Câu lý thuyết Đúng / Sai:</strong> Kiểm tra bạn có nắm chắc <code>df = n − 2</code> (cho CẢ β̂<sub>0</sub> lẫn β̂<sub>1</sub>), tính không chệch, đẳng thức <code>F<sub>0</sub> = t<sub>0</sub>²</code>, và hiểu đúng ý nghĩa của "không bác bỏ H<sub>0</sub>: β<sub>1</sub> = 0" hay không.</li>
</ul>

<h4>5 câu trắc nghiệm luyện thi (Câu 1–3, 5 bám sát đề thật; Câu 4 luyện thêm — mọi đáp án &amp; phương án nhiễu kiểm bằng Python ngay dưới)</h4>

<p><strong>Câu 1 (Kiểm định tung độ gốc β<sub>0</sub> từ kết quả máy tính):</strong> Một phân tích hồi quy trên <code>n = 30</code> quan sát cho: Intercept — Coefficient = <code>11.45</code>, Standard Error = <code>2.50</code>; X Variable 1 — Coefficient = <code>0.84</code>, Standard Error = <code>0.16</code>. Giá trị thống kê kiểm định <code>t<sub>0</sub></code> cho giả thuyết không "tung độ gốc tổng thể bằng <code>10.0</code>" là:<br>
A. 4.5800 &nbsp; B. <strong>0.5800</strong> &nbsp; C. −0.5800 &nbsp; D. 5.2500<br>
<strong>Đáp án: B.</strong> <code>t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>) = (11.45 − 10.0) / 2.50 = 1.45 / 2.50 = 0.5800</code>.<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>4.5800 = 11.45 / 2.50</code>) kiểm định nhầm với mốc 0 thay vì 10.0; C (<code>−0.5800</code>) đảo ngược tử số thành <code>10.0 − 11.45</code>; D (<code>5.2500 = 0.84 / 0.16</code>) lấy nhầm dòng hệ số góc.</p>

<p><strong>Câu 2 (Kiểm định hệ số góc β<sub>1</sub> từ bảng Excel SUMMARY OUTPUT với mốc khác 0):</strong> Bảng Excel SUMMARY OUTPUT cho <code>n = 12</code> quan sát ghi ở dòng X Variable 1: <code>Coefficient = 1.08</code>, <code>Standard Error = 0.24</code>, <code>t Stat = 4.50</code>. Giá trị thống kê kiểm định <code>t<sub>0</sub></code> cho cặp giả thuyết <code>H<sub>0</sub>: β<sub>1</sub> = 1.50</code> đối lập <code>H<sub>1</sub>: β<sub>1</sub> &lt; 1.50</code> là:<br>
A. 4.5000 &nbsp; B. 1.7500 &nbsp; C. <strong>−1.7500</strong> &nbsp; D. −7.2917<br>
<strong>Đáp án: C.</strong> <code>t<sub>0</sub> = (1.08 − 1.50) / 0.24 = −0.42 / 0.24 = −1.7500</code>.<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>4.5000</code>) là con số in sẵn ngay cột <code>t Stat</code> của Excel (chỉ dùng cho H<sub>0</sub>: β<sub>1</sub> = 0, KHÔNG phải 1.50!); B (<code>+1.7500</code>) làm mất dấu âm (chết người trong kiểm định đuôi trái!); D (<code>−7.2917</code>) chia nhầm cho <code>0.24²</code> thay vì <code>0.24</code>.</p>

<p><strong>Câu 3 (Tính thống kê <code>F<sub>0</sub></code> bảng ANOVA từ số liệu tóm tắt):</strong> Trong hồi quy tuyến tính đơn với <code>n = 14</code> quan sát, biết <code>β̂<sub>1</sub> = 2.40</code>, <code>S<sub>xx</sub> = 50</code> và <code>SS<sub>E</sub> = 108</code>. Giá trị thống kê <code>F<sub>0</sub></code> trong bảng ANOVA kiểm định ý nghĩa hồi quy là:<br>
A. 5.6569 &nbsp; B. <strong>32.0000</strong> &nbsp; C. 34.6667 &nbsp; D. 2.6667<br>
<strong>Đáp án: B.</strong> <code>SS<sub>R</sub> = β̂<sub>1</sub>² · S<sub>xx</sub> = 2.40² × 50 = 288</code> nên <code>MS<sub>R</sub> = 288 / 1 = 288</code>. Với <code>df = 14 − 2 = 12</code>, <code>MS<sub>E</sub> = 108 / 12 = 9</code>. Do đó <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = 288 / 9 = 32.0000</code> (kiểm chéo: <code>t<sub>0</sub> = 2.40 / √(9/50) = 5.6569</code> và <code>t<sub>0</sub>² = 32.0000</code>!).<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>5.6569</code>) là <code>t<sub>0</sub></code> — bạn quên bình phương lên để ra <code>F<sub>0</sub></code>; C (<code>34.6667</code>) chia nhầm <code>SS<sub>E</sub></code> cho <code>n − 1 = 13</code> thay vì <code>n − 2 = 12</code>; D (<code>2.6667 = 288 / 108</code>) lấy thẳng <code>SS<sub>R</sub> / SS<sub>E</sub></code> quên chia <code>SS<sub>E</sub></code> cho 12.</p>

<p><strong>Câu 4 (Luyện thêm — Khoảng tin cậy 95% cho β<sub>1</sub>, mục 11.5 ngoài danh sách mục FLM):</strong> Một hồi quy tuyến tính đơn trên <code>n = 18</code> cặp số liệu cho <code>β̂<sub>1</sub> = 1.85</code> và <code>se(β̂<sub>1</sub>) = 0.32</code>. Dựng khoảng tin cậy 95% hai phía cho hệ số góc tổng thể β<sub>1</sub>. Biết: <code>t<sub>0.025, 16</sub> = 2.120</code>, <code>t<sub>0.05, 16</sub> = 1.746</code>, <code>t<sub>0.025, 17</sub> = 2.110</code>, <code>z<sub>0.025</sub> = 1.960</code>.<br>
A. (1.2913, 2.4087) &nbsp; B. (1.1748, 2.5252) &nbsp; C. (1.2228, 2.4772) &nbsp; D. <strong>(1.1716, 2.5284)</strong><br>
<strong>Đáp án: D.</strong> CI 95% hai phía ⇒ α/2 = 0.025 và <code>df = n − 2 = 16</code> ⇒ chọn đúng <code>t<sub>0.025, 16</sub> = 2.120</code>. Biên sai số = <code>2.120 × 0.32 = 0.6784</code> ⇒ CI = <code>(1.85 − 0.6784, 1.85 + 0.6784) = (1.1716, 2.5284)</code>.<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A dùng nhầm một phía <code>t<sub>0.05, 16</sub> = 1.746</code>; B dùng nhầm bậc tự do <code>df = n − 1 = 17</code> (<code>2.110</code>); C dùng nhầm phân phối chuẩn <code>z<sub>0.025</sub> = 1.960</code>.</p>

<p><strong>Câu 5 (Lý thuyết Đúng / Sai):</strong> Phát biểu nào sau đây về suy luận trong hồi quy tuyến tính đơn (n quan sát) là <strong>SAI</strong>?<br>
A. Đại lượng chuẩn hoá của tung độ gốc <code>(β̂<sub>0</sub> − β<sub>0</sub>) / se(β̂<sub>0</sub>)</code> tuân theo phân phối Student t với <code>n − 1</code> bậc tự do.<br>
B. Khi kiểm định <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> đối lập <code>H<sub>1</sub>: β<sub>1</sub> ≠ 0</code>, thống kê ANOVA thoả mãn <code>F<sub>0</sub> = t<sub>0</sub>²</code>.<br>
C. Khoảng tin cậy 95% cho β<sub>1</sub> không chứa 0 khi và chỉ khi bác bỏ <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> ở mức α = 0.05 (hai phía).<br>
D. Kiểm định F trong bảng ANOVA không thể kiểm định trực tiếp đối thuyết một phía <code>H<sub>1</sub>: β<sub>1</sub> &gt; 0</code>.<br>
<strong>Đáp án: A.</strong> CẢ <code>(β̂<sub>0</sub> − β<sub>0</sub>) / se(β̂<sub>0</sub>)</code> lẫn <code>(β̂<sub>1</sub> − β<sub>1</sub>) / se(β̂<sub>1</sub>)</code> đều có bậc tự do <strong>df = n − 2</strong>, KHÔNG BAO GIỜ là n − 1! Các phát biểu B, C, D đều đúng.</p>

<pre><code class="language-python">import math
from tk import t_cdf, t_ppf, z_ppf

# Kiểm chứng toàn bộ 5 câu trắc nghiệm và mọi phương án nhiễu
q1_ans = (11.45 - 10.0) / 2.50
q1_trap_excel = 11.45 / 2.50
q1_trap_sign = (10.0 - 11.45) / 2.50
q1_trap_b1_t = 0.84 / 0.16
print(f"Q1 correct t0 = {q1_ans:.4f} | traps: excel_t0={q1_trap_excel:.4f}, sign={q1_trap_sign:.4f}, slope_t={q1_trap_b1_t:.4f}")

q2_ans = (1.08 - 1.50) / 0.24
q2_trap_excel = 1.08 / 0.24
q2_trap_pos = (1.50 - 1.08) / 0.24
q2_trap_se2 = (1.08 - 1.50) / (0.24 ** 2)
print(f"Q2 correct t0 = {q2_ans:.4f} | traps: excel_t={q2_trap_excel:.4f}, pos={q2_trap_pos:.4f}, div_se2={q2_trap_se2:.4f}")

n3 = 14
df3 = n3 - 2
b1_3 = 2.40
sxx_3 = 50.0
sse_3 = 108.0
ssr_3 = (b1_3 ** 2) * sxx_3
mse_3 = sse_3 / df3
msr_3 = ssr_3 / 1.0
f0_3 = msr_3 / mse_3
t0_3 = b1_3 / math.sqrt(mse_3 / sxx_3)
q3_trap_t = t0_3
q3_trap_df1 = msr_3 / (sse_3 / (n3 - 1))
q3_trap_nodf = ssr_3 / sse_3
print(f"Q3 correct F0 = {f0_3:.4f} (t0 = {t0_3:.4f}, t0^2 = {t0_3**2:.4f}) | traps: t0={q3_trap_t:.4f}, df_n1={q3_trap_df1:.4f}, ssr/sse={q3_trap_nodf:.4f}")

t_025_16 = round(t_ppf(0.975, 16), 3)
t_05_16 = round(t_ppf(0.95, 16), 3)
t_025_17 = round(t_ppf(0.975, 17), 3)
z_025 = round(z_ppf(0.975), 3)

q4_lo = 1.85 - t_025_16 * 0.32
q4_hi = 1.85 + t_025_16 * 0.32
q4_lo_exact = 1.85 - t_ppf(0.975, 16) * 0.32
q4_hi_exact = 1.85 + t_ppf(0.975, 16) * 0.32
q4_trap_1side = (1.85 - t_05_16 * 0.32, 1.85 + t_05_16 * 0.32)
q4_trap_df17 = (1.85 - t_025_17 * 0.32, 1.85 + t_025_17 * 0.32)
q4_trap_z = (1.85 - z_025 * 0.32, 1.85 + z_025 * 0.32)

print(f"Q4 criticals: t(0.025,16)={t_025_16:.3f}, t(0.05,16)={t_05_16:.3f}, t(0.025,17)={t_025_17:.3f}, z(0.025)={z_025:.3f}")
print(f"Q4 correct CI (table 3dp): ({q4_lo:.4f}, {q4_hi:.4f}) | exact: ({q4_lo_exact:.4f}, {q4_hi_exact:.4f})")
print(f"Q4 traps: 1-sided=({q4_trap_1side[0]:.4f}, {q4_trap_1side[1]:.4f}), df=17=({q4_trap_df17[0]:.4f}, {q4_trap_df17[1]:.4f}), z=({q4_trap_z[0]:.4f}, {q4_trap_z[1]:.4f})")
print(f"Q5 check: (t(0.025, 16))^2 = {t_ppf(0.975, 16)**2:.4f}, df = n - 2 = 16 -&gt; statement about df = n - 1 is FALSE")</code></pre>
<div class="out">Q1 correct t0 = 0.5800 | traps: excel_t0=4.5800, sign=-0.5800, slope_t=5.2500
Q2 correct t0 = -1.7500 | traps: excel_t=4.5000, pos=1.7500, div_se2=-7.2917
Q3 correct F0 = 32.0000 (t0 = 5.6569, t0^2 = 32.0000) | traps: t0=5.6569, df_n1=34.6667, ssr/sse=2.6667
Q4 criticals: t(0.025,16)=2.120, t(0.05,16)=1.746, t(0.025,17)=2.110, z(0.025)=1.960
Q4 correct CI (table 3dp): (1.1716, 2.5284) | exact: (1.1716, 2.5284)
Q4 traps: 1-sided=(1.2913, 2.4087), df=17=(1.1748, 2.5252), z=(1.2228, 2.4772)
Q5 check: (t(0.025, 16))^2 = 4.4940, df = n - 2 = 16 -&gt; statement about df = n - 1 is FALSE</div>

<div class="callout ok">
  <strong>Mẹo làm nhanh &amp; tự kiểm đáp số trong phòng thi:</strong>
  <ul>
    <li><strong>Kiểm dấu <code>t<sub>0</sub></code>:</strong> Vì <code>se(β̂<sub>1</sub>) &gt; 0</code> luôn dương, nên hễ <code>β̂<sub>1</sub> &lt; β<sub>1,0</sub></code> thì <code>t<sub>0</sub></code> BẮT BUỘC âm, còn <code>β̂<sub>1</sub> &gt; β<sub>1,0</sub></code> thì <code>t<sub>0</sub></code> BẮT BUỘC dương.</li>
    <li><strong>Kiểm bảng ANOVA:</strong> <code>F<sub>0</sub></code> KHÔNG BAO GIỜ âm! Và với <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>, cứ kiểm <code>F<sub>0</sub> = t<sub>0</sub>²</code> là phát hiện ngay lỗi quên căn hay sai bậc tự do.</li>
    <li><strong>Kiểm khoảng tin cậy:</strong> Trung điểm của khoảng tin cậy phải bằng đúng <code>β̂<sub>1</sub></code>: <code>(cận dưới + cận trên) / 2 = β̂<sub>1</sub></code>.</li>
    <li><strong>4 bẫy mất điểm nhiều nhất:</strong> (1) dùng <code>df = n − 1</code> thay vì <code>n − 2</code>; (2) chép cột <code>t Stat</code> của Excel khi mốc kiểm định khác 0; (3) lấy <code>t<sub>α, n−2</sub></code> cho CI hai phía thay vì <code>t<sub>α/2, n−2</sub></code>; (4) chia cho <code>se(β̂<sub>1</sub>)²</code> thay vì <code>se(β̂<sub>1</sub>)</code>.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi làm kỹ sư phần mềm hay phân tích dữ liệu, kiểm định hồi quy giúp kiểm chứng <strong>quy luật chịu tải (scaling law)</strong> và <strong>cam kết SLA</strong> bằng số liệu thay vì nhìn biểu đồ đoán mò. Xét kịch bản thực tế trên <strong>cuongthai.com (số giả định)</strong>: bạn chạy load test endpoint danh sách khoá học qua 10 mức tải (20 đến 200 người dùng đồng thời) trước (<code>v1</code>) và sau (<code>v2</code>) khi đánh thêm một composite index trong PostgreSQL. Ngưỡng SLA của đội đặt ra là độ trễ không được tăng quá <code>0.50 ms</code> cho mỗi người dùng tăng thêm.</p>
<p>Ở công ty, kỹ sư đọc đúng các chỉ số này qua <strong>Excel Data Analysis ToolPak</strong>, <strong>Python <code>statsmodels</code></strong> (xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">Statistics &amp; Data Science Bài 6.2</a>), hoặc kéo thẳng thống kê từ PostgreSQL bằng hàm <code>REGR_SLOPE(y, x)</code> và <code>REGR_SXX(y, x)</code>. Cùng chạy phân tích thuần Python trên cả hai phiên bản:</p>
<pre><code class="language-python">import math
from statistics import mean
from tk import t_cdf, t_ppf

# Thực chiến cuongthai.com (số giả định): đo độ trễ API (ms) theo số người dùng đồng thời
# So sánh phiên bản trước khi đánh index (v1) và sau khi đánh index PostgreSQL (v2)
users = [20, 40, 60, 80, 100, 120, 140, 160, 180, 200]
lat_v1 = [58, 72, 86, 98, 114, 130, 142, 160, 174, 190]
lat_v2 = [42, 46, 44, 49, 47, 51, 48, 52, 50, 54]

def analyze(label, x, y, sla_slope=0.50):
    n = len(x)
    df = n - 2
    x_bar = mean(x)
    y_bar = mean(y)
    s_xx = sum((xi - x_bar) ** 2 for xi in x)
    s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
    s_yy = sum((yi - y_bar) ** 2 for yi in y)
    b1 = s_xy / s_xx
    b0 = y_bar - b1 * x_bar
    ss_r = b1 * s_xy
    ss_e = s_yy - ss_r
    mse = ss_e / df
    se_b1 = math.sqrt(mse / s_xx)
    t_zero = b1 / se_b1
    p_zero = 2.0 * (1.0 - t_cdf(abs(t_zero), df))
    f0 = ss_r / mse
    t_sla = (b1 - sla_slope) / se_b1
    p_sla_right = 1.0 - t_cdf(t_sla, df)
    t_crit = t_ppf(0.975, df)
    ci_lo = b1 - t_crit * se_b1
    ci_hi = b1 + t_crit * se_b1
    print(f"=== {label} ===")
    print(f"b0 = {b0:.4f} ms, b1 = {b1:.4f} ms/user, se(b1) = {se_b1:.4f}")
    print(f"Test H0: beta_1 = 0 -&gt; t0 = {t_zero:.4f}, F0 = {f0:.4f}, P = {p_zero:.6f}")
    print(f"Test H0: beta_1 = {sla_slope:.2f} (H1: &gt; {sla_slope:.2f}) -&gt; t0 = {t_sla:.4f}, one-sided P = {p_sla_right:.6f}")
    print(f"95% CI for beta_1: ({ci_lo:.4f}, {ci_hi:.4f}) ms/user")

analyze("Before PostgreSQL index (v1)", users, lat_v1)
analyze("After PostgreSQL index (v2)", users, lat_v2)</code></pre>
<div class="out">=== Before PostgreSQL index (v1) ===
b0 = 41.7333 ms, b1 = 0.7333 ms/user, se(b1) = 0.0086
Test H0: beta_1 = 0 -&gt; t0 = 84.8210, F0 = 7194.5946, P = 0.000000
Test H0: beta_1 = 0.50 (H1: &gt; 0.50) -&gt; t0 = 26.9885, one-sided P = 0.000000
95% CI for beta_1: (0.7134, 0.7533) ms/user
=== After PostgreSQL index (v2) ===
b0 = 42.4000 ms, b1 = 0.0536 ms/user, se(b1) = 0.0101
Test H0: beta_1 = 0 -&gt; t0 = 5.2877, F0 = 27.9598, P = 0.000739
Test H0: beta_1 = 0.50 (H1: &gt; 0.50) -&gt; t0 = -44.0045, one-sided P = 1.000000
95% CI for beta_1: (0.0302, 0.0770) ms/user</div>
<p>Kết quả này cho thấy một bài học cực đắt giá: ngay cả sau khi đánh index (<code>v2</code>), kiểm định <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> VẪN bác bỏ (<code>t<sub>0</sub> = 5.2877, P = 0.000739</code>) vì tải tăng vẫn làm độ trễ nhích lên một chút. Nếu bạn chỉ nhìn P &lt; 0.001 rồi hốt hoảng bảo "đánh index vẫn chưa hết chậm theo tải!", bạn đã hiểu nhầm hoàn toàn. Chính <strong>CI 95% cho β<sub>1</sub></strong> mới cho thấy chiến thắng thực sự: độ dốc tụt từ <code>(0.7134, 0.7533)</code> ms/user (phá vỡ SLA 0.50) xuống chỉ còn <code>(0.0302, 0.0770)</code> ms/user — an toàn hơn ngưỡng SLA hơn 6 lần!</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trong hồi quy tuyến tính đơn, kiểm định t và kiểm định F trong bảng ANOVA liên hệ với nhau thế nào, và khi nào bắt buộc dùng cái nào?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Với kiểm định hai phía <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> đối lập <code>H<sub>1</sub>: β<sub>1</sub> ≠ 0</code>, hai kiểm định tương đương tuyệt đối vì <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>²</code> và <code>F<sub>α, 1, n−2</sub> = (t<sub>α/2, n−2</sub>)²</code>. Nhưng khi cần kiểm định một phía (<code>β<sub>1</sub> &gt; 0</code> hoặc <code>&lt; 0</code>), kiểm định mốc khác 0 (<code>β<sub>1</sub> = c</code>), hay kiểm định tung độ gốc <code>β<sub>0</sub></code> thì BẮT BUỘC phải dùng kiểm định t.</li>
  <li><strong>"Hệ số góc trong mô hình hồi quy có P-value = 0.0001 — như vậy biến đầu vào đó có thực sự quan trọng về mặt kinh doanh không?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Chưa chắc! Khi cỡ mẫu <code>n</code> rất lớn, <code>se(β̂<sub>1</sub>)</code> cực nhỏ nên ngay cả một độ dốc bé xíu cũng ra P-value nhỏ. Em sẽ luôn đọc kèm <strong>khoảng tin cậy 95% của β<sub>1</sub></strong> theo đúng đơn vị nghiệp vụ (ms/user, đồng/click), giá trị R² và đồ thị phần dư trước khi ra quyết định.</li>
  <li><strong>"Nếu không bác bỏ được H<sub>0</sub>: β<sub>1</sub> = 0, ta có thể loại bỏ biến X vì vô dụng không?"</strong><br>
  <em>Trả lời ngắn gọn:</em> Không vội loại! Không bác bỏ <code>β<sub>1</sub> = 0</code> chỉ chứng tỏ chưa thấy quan hệ <em>tuyến tính</em>. X vẫn có thể ảnh hưởng rất mạnh theo đường cong phi tuyến (như parabol Y = X²), hoặc cỡ mẫu hiện tại quá nhỏ chưa đủ lực kiểm định. Cần vẽ scatter plot và đồ thị phần dư để kiểm tra trước.</li>
</ol>

<h3>★ Nâng cao ngoài giáo trình (không thi MAS291)</h3>
<p><em>Lưu ý: Những ý dưới đây nằm ngoài đề cương thi FLM MAS291 — đọc thêm để nối liền sang Data Science và Machine Learning khi đi làm.</em></p>
<ul>
  <li><strong>Khoảng tin cậy cho trung bình E(Y | x<sub>0</sub>) vs Khoảng dự đoán cho một điểm mới Y<sub>0</sub> (Montgomery 11.5–11.6):</strong> Ngoài CI cho β<sub>1</sub>, ta có thể dựng CI 95% cho giá trị <em>trung bình</em> <code>E(Y | x<sub>0</sub>)</code> tại điểm <code>x<sub>0</sub></code>: <code>ŷ<sub>0</sub> ± t<sub>α/2, n−2</sub> · σ̂ · √(1/n + (x<sub>0</sub> − x̄)² / S<sub>xx</sub>)</code>. Còn nếu muốn chặn một <em>quan sát mới đơn lẻ</em> <code>Y<sub>0</sub></code> trong tương lai, phải cộng thêm <code>+ 1</code> trong căn — <code>ŷ<sub>0</sub> ± t<sub>α/2, n−2</sub> · σ̂ · √(1 + 1/n + (x<sub>0</sub> − x̄)² / S<sub>xx</sub>)</code> — khiến <strong>khoảng dự đoán (prediction interval)</strong> luôn rộng hơn hẳn vì bản thân điểm mới mang thêm nhiễu ngẫu nhiên ε<sub>0</sub>.</li>
  <li><strong>Khi phương sai phần dư không đồng nhất (heteroscedasticity):</strong> Nếu phần dư loe rộng dần hình cái phễu khi x tăng, công thức <code>se(β̂<sub>1</sub>)</code> và P-value cổ điển không còn đáng tin. Trong thực tế phân tích dữ liệu, người ta dùng sai số chuẩn vững (HC / White robust standard errors) — học sâu ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">Statistics &amp; Data Science Bài 6.3</a>.</li>
  <li><strong>Từ suy luận sang dự đoán trong Machine Learning:</strong> Trong các pipeline ML, hồi quy tuyến tính mở rộng lên hàng trăm đặc trưng (kèm chính quy hoá Ridge/Lasso), đánh giá bằng sai số cross-validation thay vì chỉ nhìn t-test từng hệ số — xem tiếp <a href="/courses/machine-learning/learn?lessonSlug=ml-6-1-linear-regression">Machine Learning Bài 6.1</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Tình huống (số giả định):</strong> Bạn chạy <code>n = 9</code> lần load test một API Node.js, ghi lại lưu lượng <code>x</code> (req/s) và độ trễ trung bình <code>y</code> (ms):</p>
  <p><code>x = [10, 20, 30, 40, 50, 60, 70, 80, 90]</code><br>
  <code>y = [45, 68, 92, 118, 140, 168, 191, 215, 241]</code></p>
  <ol>
    <li><strong>Tính tay trên giấy trước:</strong> Tính <code>x̄, ȳ, S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></code>, rồi tính <code>β̂<sub>1</sub>, β̂<sub>0</sub>, SS<sub>R</sub>, SS<sub>E</sub>, MS<sub>E</sub> = σ̂², se(β̂<sub>1</sub>), se(β̂<sub>0</sub>)</code>.</li>
    <li><strong>Kiểm định ý nghĩa hồi quy (α = 0.05):</strong> Tính <code>t<sub>0</sub></code> cho <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> và <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub></code>; kiểm chứng <code>F<sub>0</sub> = t<sub>0</sub>²</code>.</li>
    <li><strong>Kiểm định một phía theo SLA (α = 0.05):</strong> Đội backend nghi ngờ độ trễ tăng nhanh hơn <code>2.40 ms</code> mỗi req/s (<code>H<sub>0</sub>: β<sub>1</sub> = 2.40</code> vs <code>H<sub>1</sub>: β<sub>1</sub> &gt; 2.40</code>). Tính <code>t<sub>0</sub></code> và so với <code>t<sub>0.05, 7</sub> = 1.8946</code>.</li>
    <li><strong>Khoảng tin cậy 95% cho β<sub>1</sub>:</strong> Dùng <code>t<sub>0.025, 7</sub> = 2.3646</code> dựng CI, rồi kiểm tra xem <code>2.40</code> nằm trong hay ngoài khoảng.</li>
    <li><strong>Kiểm lại bằng Python:</strong> Lưu và chạy đoạn mã dưới đây để đối chiếu từng con số!</li>
  </ol>
  <p><strong>Đạt khi:</strong> Phép tính tay của bạn khớp <code>b1 = 2.4550</code>, <code>se(b1) = 0.0153</code>, <code>F0 = t0^2 = 25698.9898</code>, kiểm định SLA một phía <code>t0 = 3.5914 &gt; 1.8946</code> (bác bỏ H<sub>0</sub>) và CI 95% <code>(2.4188, 2.4912)</code>.</p>
</div>
<pre><code class="language-python">import math
from statistics import mean
from tk import t_cdf, t_ppf

# Thực hành (15-20 phút): 9 lần chạy load test API Node.js (số giả định)
x = [10, 20, 30, 40, 50, 60, 70, 80, 90]
y = [45, 68, 92, 118, 140, 168, 191, 215, 241]
n = len(x)
df = n - 2

x_bar = mean(x)
y_bar = mean(y)
s_xx = sum((xi - x_bar) ** 2 for xi in x)
s_xy = sum((xi - x_bar) * (yi - y_bar) for xi, yi in zip(x, y))
s_yy = sum((yi - y_bar) ** 2 for yi in y)

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
ss_r = b1 * s_xy
ss_e = s_yy - ss_r
mse = ss_e / df
sigma_hat = math.sqrt(mse)
se_b1 = math.sqrt(mse / s_xx)
se_b0 = math.sqrt(mse * (1.0 / n + (x_bar ** 2) / s_xx))

# (1) H0: beta_1 = 0 vs H1: beta_1 != 0
t0_zero = b1 / se_b1
f0 = ss_r / mse
p_zero = 2.0 * (1.0 - t_cdf(abs(t0_zero), df))

# (2) H0: beta_1 = 2.40 vs H1: beta_1 &gt; 2.40, alpha = 0.05
t0_sla = (b1 - 2.40) / se_b1
t_crit_1side = t_ppf(0.95, df)
p_sla = 1.0 - t_cdf(t0_sla, df)

# (3) 95% CI cho beta_1
t_crit_95 = t_ppf(0.975, df)
ci_lo = b1 - t_crit_95 * se_b1
ci_hi = b1 + t_crit_95 * se_b1

print(f"n = {n}, df = {df}, x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"Sxx = {s_xx:.4f}, Sxy = {s_xy:.4f}, Syy = {s_yy:.4f}")
print(f"b1 = {b1:.4f} ms/(req/s), b0 = {b0:.4f} ms")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}, MSE = {mse:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"se(b1) = {se_b1:.4f}, se(b0) = {se_b0:.4f}")
print(f"(1) H0: beta_1 = 0 -&gt; t0 = {t0_zero:.4f}, F0 = {f0:.4f}, t0^2 = {t0_zero**2:.4f}, P = {p_zero:.8f}")
print(f"(2) H0: beta_1 = 2.40 (H1: &gt; 2.40) -&gt; t0 = {t0_sla:.4f}, t_crit(0.05, 7) = {t_crit_1side:.4f}, P = {p_sla:.4f}")
print(f"(3) 95% CI for beta_1: t_crit(0.025, 7) = {t_crit_95:.4f} -&gt; ({ci_lo:.4f}, {ci_hi:.4f})")</code></pre>
<div class="out">n = 9, df = 7, x_bar = 50.0000, y_bar = 142.0000
Sxx = 6000.0000, Sxy = 14730.0000, Syy = 36172.0000
b1 = 2.4550 ms/(req/s), b0 = 19.2500 ms
SSR = 36162.1500, SSE = 9.8500, MSE = 1.4071, sigma_hat = 1.1862
se(b1) = 0.0153, se(b0) = 0.8618
(1) H0: beta_1 = 0 -&gt; t0 = 160.3090, F0 = 25698.9898, t0^2 = 25698.9898, P = 0.00000000
(2) H0: beta_1 = 2.40 (H1: &gt; 2.40) -&gt; t0 = 3.5914, t_crit(0.05, 7) = 1.8946, P = 0.0044
(3) 95% CI for beta_1: t_crit(0.025, 7) = 2.3646 -&gt; (2.4188, 2.4912)</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Slope t-statistic — t<sub>0</sub> (thống kê t của hệ số góc)</span><span class="v">t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>), tuân theo phân phối Student t với df = n − 2 khi H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub> đúng.</span></div>
  <div class="kv"><span class="k">Significance of regression (kiểm định ý nghĩa hồi quy)</span><span class="v">Kiểm định hai phía H<sub>0</sub>: β<sub>1</sub> = 0 đối lập H<sub>1</sub>: β<sub>1</sub> ≠ 0 nhằm kiểm tra xem x có quan hệ tuyến tính thật với Y không.</span></div>
  <div class="kv"><span class="k">Intercept t-statistic (thống kê t của tung độ gốc)</span><span class="v">t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>), cũng có df = n − 2; chỉ nên diễn giải khi x = 0 nằm gần miền dữ liệu quan sát.</span></div>
  <div class="kv"><span class="k">ANOVA table (bảng phân tích phương sai hồi quy)</span><span class="v">Bảng tách SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> với df = 1 và n − 2 để tính MS<sub>R</sub>, MS<sub>E</sub> = σ̂² và tỉ số F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub>.</span></div>
  <div class="kv"><span class="k">Equivalence F<sub>0</sub> = t<sub>0</sub>² (đẳng thức F và t)</span><span class="v">Đẳng thức chính xác trong hồi quy tuyến tính đơn nối kiểm định F đuôi phải với kiểm định t hai phía cho H<sub>0</sub>: β<sub>1</sub> = 0.</span></div>
  <div class="kv"><span class="k">Confidence interval for β<sub>1</sub> (khoảng tin cậy cho hệ số góc)</span><span class="v">β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>); không chứa β<sub>1,0</sub> khi và chỉ khi kiểm định hai phía mức α bác bỏ H<sub>0</sub>: β<sub>1</sub> = β<sub>1,0</sub>.</span></div>
  <div class="kv"><span class="k">Degrees of freedom — n − 2 (bậc tự do hồi quy)</span><span class="v">Do ước lượng 2 tham số (β̂<sub>0</sub>, β̂<sub>1</sub>) từ n điểm, MỌI kiểm định t, CI và MS<sub>E</sub> trong hồi quy đơn đều dùng df = n − 2.</span></div>
  <div class="kv"><span class="k">Statistical vs practical significance (ý nghĩa thống kê vs thực tế)</span><span class="v">P-value nhỏ chỉ nói β<sub>1</sub> ≠ 0; phải nhìn thêm CI cho β<sub>1</sub> mới biết mức thay đổi có đáng kể trong thực tế hay không.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Kiểm định t cho hệ số góc (Montgomery 11.4):</strong> Dùng <code>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>)</code> với <strong>df = n − 2</strong>. Xử lý trọn vẹn cả hai phía, một phía và mốc khác 0 (<code>β<sub>1,0</sub> ≠ 0</code>).</li>
  <li><strong>Kiểm định tung độ gốc β<sub>0</sub>:</strong> Dùng <code>t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>)</code>, CŨNG với <strong>df = n − 2</strong> (không bao giờ là n − 1!). Khi đề đưa bảng Excel và kiểm định mốc khác 0, PHẢI tự tính <code>(Coef − mốc) / SE</code>, không chép cột <code>t Stat</code> của Excel!</li>
  <li><strong>Bảng ANOVA &amp; đẳng thức vàng:</strong> <code>F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>²</code> với <code>df = (1, n − 2)</code>. Tương đương tuyệt đối với kiểm định t hai phía cho <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>, nhưng không làm được kiểm định một phía hay mốc khác 0.</li>
  <li><strong>Khoảng tin cậy cho β<sub>1</sub> (Montgomery 11.5 — đọc thêm, ngoài danh sách mục FLM):</strong> <code>β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)</code> — nối tiếp tự nhiên khớp 1-1 với kiểm định hai phía, ít khả năng vào đề nhưng cho biết độ lớn hiệu ứng theo đơn vị thật.</li>
  <li><strong>Đừng diễn giải quá đà khi không bác bỏ:</strong> Không bác bỏ <code>H<sub>0</sub>: β<sub>1</sub> = 0</code> chỉ nói chưa thấy quan hệ <em>tuyến tính</em> — đường cong phi tuyến như Y = X² vẫn cho t<sub>0</sub> = 0!</li>
  <li><strong>Bước tiếp theo:</strong> Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">Bài 10.6</a>, bạn sẽ nối chính kiểm định hệ số góc này với hệ số tương quan mẫu <code>r</code> và kiểm định <code>H<sub>0</sub>: ρ = 0</code>.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thống về kiểm định t cho hệ số hồi quy, bảng ANOVA F và khoảng tin cậy.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Giáo trình mở miễn phí — Chương 12 hướng dẫn kiểm định ý nghĩa hệ số góc và cách đọc bảng kết quả máy tính.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Student%27s_t-distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Phân phối Student t (Wikipedia)</span><span class="lc-sub">Bối cảnh lịch sử công bố năm 1908 của William Sealy Gosset và vì sao mẫu nhỏ cần phân phối t đuôi dày hơn chuẩn Z.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Học sâu thêm: Đọc bảng tóm tắt OLS trong statsmodels (Statistics &amp; Data Science 6.2)</span><span class="lc-sub">Xem mọi giá trị t-stat, p-value, F-statistic và khoảng tin cậy 95% của bài này hiện lên trong báo cáo Python thực tế.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Học sâu thêm: Giả định và chẩn đoán phần dư hồi quy (Statistics &amp; Data Science 6.3)</span><span class="lc-sub">Cách kiểm tra tính chuẩn, phi tuyến và phương sai thay đổi trước khi tin vào bất kỳ P-value hồi quy nào.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thi thật MAS291 PT &amp; FE</span><span class="lc-sub">Thi thử bấm giờ với các câu hỏi thật về kiểm định t trong hồi quy, bảng ANOVA F<sub>0</sub>, bảng Excel và câu lý thuyết Đúng/Sai.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — Correlation: r, R², and testing ρ = 0|||10.6 — Tương quan: r, R² và kiểm định ρ = 0",
      slug: "mas291-d10-6-tuong-quan",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Hệ số tương quan Pearson r = Sxy/√(SxxSyy), liên hệ dấu β̂₁ và r² = R², tương quan ≠ nhân quả, bộ tứ Anscombe (1973), kiểm định H₀: ρ = 0 với df = n − 2 và tự tính bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 10 · Lesson 10.6 · Montgomery section 11.8 — Correlation, R², and Testing ρ = 0</span>
<h2>How tightly do two variables move in a straight line? Pearson's r, R² = r², Anscombe's Quartet, and testing ρ = 0</h2>
<p class="lead">In <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Lesson 10.3</a> you fitted a line, in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Lesson 10.4</a> you measured its fit with R², and in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">Lesson 10.5</a> you tested whether the slope β<sub>1</sub> is truly nonzero. This lesson completes Chapter 10 by answering the symmetric companion question: <strong>how strong and in what direction is the linear association between two random variables X and Y, when can that number fool you, and is the sample correlation r genuinely different from zero?</strong> This lesson corresponds to <strong>Montgomery &amp; Runger section 11.8</strong> — <strong>FLM sessions 55–56 (CLO9)</strong>. For quick video recaps before or after reading, see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hoi-quy">Lesson 10.1</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-suy-luan-hoi-quy">Lesson 10.2</a>.</p>

<h3>0. Read the symbols and exam keywords before the lesson</h3>
<p>Correlation reuses the exact sums <code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, and <code>S<sub>xy</sub></code> you already know from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Lesson 10.3</a>, and plugs straight into the Student's t-test with <strong>df = n − 2</strong> from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">Lesson 10.5</a>. Memorise how each symbol sounds and what each English exam phrase signals:</p>
<table>
  <thead>
    <tr><th>Symbol / Exam phrase</th><th>How to read it</th><th>What it signals in MAS291 PT / FE</th></tr>
  </thead>
  <tbody>
    <tr><td><code>r</code></td><td>"sample correlation coefficient" (Pearson's r)</td><td>Dimensionless number in <strong>[−1, +1]</strong> measuring the direction and strength of a <em>linear</em> relationship in a sample: <code>r = S<sub>xy</sub> / √(S<sub>xx</sub> · S<sub>yy</sub>)</code>.</td></tr>
    <tr><td><code>ρ</code></td><td>"rho" (Greek letter — population correlation)</td><td>The unknown <strong>true</strong> linear correlation between random variables X and Y in the entire population. You estimate ρ with sample <code>r</code>.</td></tr>
    <tr><td><code>R² = r²</code></td><td>"R-squared equals r-squared" (coefficient of determination)</td><td>In simple linear regression, squaring r gives R² = SS<sub>R</sub> / SS<sub>T</sub>, the proportion of Y's total variation explained by the straight line. Always in <strong>[0, 1]</strong>.</td></tr>
    <tr><td><code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, <code>S<sub>xy</sub></code></td><td>"S-x-x", "S-y-y", "S-x-y" (corrected sums of squares / products)</td><td><code>S<sub>xx</sub> = Σx<sub>i</sub>² − (Σx<sub>i</sub>)²/n</code>, <code>S<sub>yy</sub> = Σy<sub>i</sub>² − (Σy<sub>i</sub>)²/n</code>, <code>S<sub>xy</sub> = Σx<sub>i</sub>y<sub>i</sub> − (Σx<sub>i</sub>)(Σy<sub>i</sub>)/n</code>. Notice <code>S<sub>xx</sub> ≥ 0</code> and <code>S<sub>yy</sub> ≥ 0</code> always, while <code>S<sub>xy</sub></code> can be negative!</td></tr>
    <tr><td><code>"strength of a linear dependence"</code></td><td>Conceptual keyword for correlation</td><td>Directly points to <strong>the correlation (r or ρ)</strong> — NOT the slope β̂<sub>1</sub> (which depends on units) and NOT the intercept β̂<sub>0</sub>.</td></tr>
    <tr><td><code>"total corrected sum of squares"</code> &amp; <code>"regression sum of squares"</code></td><td><code>SS<sub>T</sub></code> (= S<sub>yy</sub>) and <code>SS<sub>R</sub></code></td><td>Given SS<sub>T</sub> and r, immediately square r first: <strong>SS<sub>R</sub> = r² · SS<sub>T</sub></strong> and <strong>SS<sub>E</sub> = (1 − r²) · SS<sub>T</sub></strong>. Never multiply by r without squaring!</td></tr>
    <tr><td><code>"test H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0"</code></td><td>Testing whether population correlation is zero</td><td>Use <code>t<sub>0</sub> = r · √(n − 2) / √(1 − r²)</code> with <strong>df = n − 2</strong>. Critical values are <code>±t<sub>α/2, n−2</sub></code> (never n − 1, never α without halving!).</td></tr>
  </tbody>
</table>

<h3>1. The correlation coefficient r: intuition, formula, and its exact link to β̂<sub>1</sub> and R² (Montgomery 11.8)</h3>
<p>Suppose you record study hours <code>x</code> and mock exam scores <code>y</code> for 6 students. The slope <code>β̂<sub>1</sub></code> tells you "points gained per extra study hour" — useful, <em>but</em> its numerical size changes completely if you measure study time in minutes instead of hours (β̂<sub>1</sub> shrinks 60×!). You cannot look at <code>β̂<sub>1</sub> = 0.009</code> alone and tell whether the points hug the line tightly or scatter wildly.</p>
<p><strong>Intuition (multiplying z-scores):</strong> How do you measure how tightly X and Y move together on a <em>unit-free</em> scale from −1 to +1? Standardise both variables into z-scores (from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">Lesson 4.7</a>): <code>z<sub>x,i</sub> = (x<sub>i</sub> − x̄) / s<sub>x</sub></code> and <code>z<sub>y,i</sub> = (y<sub>i</sub> − ȳ) / s<sub>y</sub></code>. Now multiply <code>z<sub>x,i</sub> · z<sub>y,i</sub></code> for every point:</p>
<ul>
  <li>If a point is <strong>above average on both</strong> (+ times + = +) or <strong>below average on both</strong> (− times − = +), its product is <strong>positive</strong>.</li>
  <li>If a point is <strong>above average on one and below on the other</strong> (+ times − = −), its product is <strong>negative</strong>.</li>
  <li>Average those products (dividing by n − 1 just like sample variance in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">Lesson 5.3</a>): <code>r = (1 / (n − 1)) · Σ z<sub>x,i</sub> · z<sub>y,i</sub></code>.</li>
</ul>
<p>Because dividing by <code>s<sub>x</sub></code> and <code>s<sub>y</sub></code> strips away every unit (hours, ms, VND, kg), <code>r</code> is purely dimensionless. Algebraically, the <code>(n − 1)</code> factors cancel out cleanly, giving Montgomery's computational formula:</p>

<div class="formula">
  <span class="lbl">Sample correlation coefficient — Pearson's r (Montgomery 11.8)</span>
  r = S<sub>xy</sub> / √(S<sub>xx</sub> · S<sub>yy</sub>) = Σ(x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ) / √[ Σ(x<sub>i</sub> − x̄)² · Σ(y<sub>i</sub> − ȳ)² ]<br>
  where S<sub>xx</sub> = Σx<sub>i</sub>² − (Σx<sub>i</sub>)²/n     ·     S<sub>yy</sub> = Σy<sub>i</sub>² − (Σy<sub>i</sub>)²/n     ·     S<sub>xy</sub> = Σx<sub>i</sub>y<sub>i</sub> − (Σx<sub>i</sub>)(Σy<sub>i</sub>)/n
</div>

<div class="kv-grid">
  <div class="kv"><span class="k">r</span><span class="v">Sample Pearson correlation coefficient; always satisfies −1 ≤ r ≤ +1.</span></div>
  <div class="kv"><span class="k">S<sub>xy</sub></span><span class="v">Sum of cross-products of deviations. Determines the <strong>sign</strong> of r (and of β̂<sub>1</sub>).</span></div>
  <div class="kv"><span class="k">S<sub>xx</sub>, S<sub>yy</sub></span><span class="v">Corrected sums of squares for x and y (both strictly positive whenever x and y are not constant).</span></div>
  <div class="kv"><span class="k">n</span><span class="v">Number of paired observations (x<sub>i</sub>, y<sub>i</sub>). Requires n ≥ 2 to compute r, and n ≥ 3 to test ρ = 0.</span></div>
</div>

<p><strong>Conditions &amp; core properties of r:</strong></p>
<ol>
  <li><strong>Bounds (−1 ≤ r ≤ +1):</strong> Guaranteed by the Cauchy–Schwarz inequality. Geometrically, if you treat the centred lists <code>(x<sub>i</sub> − x̄)</code> and <code>(y<sub>i</sub> − ȳ)</code> as two vectors, <code>r</code> is literally <code>cos(θ)</code> — the cosine of the angle between them! (To explore that vector geometry deeply, see <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-2-3-tich-vo-huong">Math for ML — Lesson 2.3: Dot product, norm and angle</a>.)</li>
  <li><strong>Symmetry:</strong> <code>r(x, y) = r(y, x)</code>. Swapping X and Y gives the exact same r (whereas swapping X and Y changes the regression line!).</li>
  <li><strong>Unit &amp; shift invariance:</strong> Replacing <code>x</code> by <code>a·x + b</code> and <code>y</code> by <code>c·y + d</code> (with <code>a &gt; 0, c &gt; 0</code>) leaves <code>r</code> <strong>100% unchanged</strong>. Converting °C to °F or milliseconds to seconds never changes r. (If exactly one of <code>a</code> or <code>c</code> is negative, r flips sign.)</li>
  <li><strong>Exact extremes:</strong> <code>r = +1.0</code> means EVERY point lies <em>exactly</em> on an upward-sloping straight line (perfect positive linear relationship); <code>r = −1.0</code> means EVERY point lies <em>exactly</em> on a downward-sloping straight line (perfect negative linear relationship). Note a classic FE trap: <strong>r = +1.0 does NOT mean the line is horizontal</strong> — a horizontal line has slope 0 and <code>S<sub>yy</sub> = 0</code> (constant y, so r is undefined!).</li>
  <li><strong>Only for quantitative pairs &amp; linear trends:</strong> Both X and Y must be numerical variables, and r ONLY measures straight-line tightness.</li>
</ol>

<table>
  <thead>
    <tr><th>Value of r</th><th>Visual scatter pattern</th><th>Plain-English meaning</th></tr>
  </thead>
  <tbody>
    <tr><td><code>r = +1.0</code></td><td>All points fall exactly on an upward line (β̂<sub>1</sub> &gt; 0)</td><td>Perfect positive linear relationship (zero residuals, R² = 1).</td></tr>
    <tr><td><code>0.7 ≤ r &lt; 1.0</code></td><td>Tight upward cloud</td><td>Strong positive linear association (as x rises, y tends to rise).</td></tr>
    <tr><td><code>r ≈ 0</code></td><td>Round cloud — OR a symmetric curve like a U-shape!</td><td>No <em>linear</em> relationship (still check the scatter plot for curves!).</td></tr>
    <tr><td><code>−1.0 &lt; r ≤ −0.7</code></td><td>Tight downward cloud</td><td>Strong negative linear association (as x rises, y tends to fall).</td></tr>
    <tr><td><code>r = −1.0</code></td><td>All points fall exactly on a downward line (β̂<sub>1</sub> &lt; 0)</td><td>Perfect negative linear relationship (zero residuals, R² = 1).</td></tr>
  </tbody>
</table>

<p><strong>The two golden algebraic bridges connecting r, β̂<sub>1</sub>, and R²:</strong></p>
<div class="formula">
  <span class="lbl">Bridge 1 — Sign &amp; scale link between slope β̂<sub>1</sub> and r (Montgomery 11.8)</span>
  β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = r · √(S<sub>yy</sub> / S<sub>xx</sub>) = r · (s<sub>y</sub> / s<sub>x</sub>)<br>
  Therefore: sign(r) = sign(β̂<sub>1</sub>) = sign(S<sub>xy</sub>)     (always identical!)
</div>
<div class="formula">
  <span class="lbl">Bridge 2 — Exact identity R² = r² in simple linear regression (Montgomery 11.8)</span>
  R² = SS<sub>R</sub> / SS<sub>T</sub> = (β̂<sub>1</sub> · S<sub>xy</sub>) / S<sub>yy</sub> = (S<sub>xy</sub>² / S<sub>xx</sub>) / S<sub>yy</sub> = [ S<sub>xy</sub> / √(S<sub>xx</sub> · S<sub>yy</sub>) ]² = r²<br>
  Consequently: SS<sub>R</sub> = r² · SS<sub>T</sub>     and     SS<sub>E</sub> = (1 − r²) · SS<sub>T</sub>
</div>

<p>Pause and appreciate how clean Bridge 2 is: in simple linear regression (one predictor x), the coefficient of determination <code>R²</code> from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Lesson 10.4</a> is literally the square of Pearson's <code>r</code>. If <code>r = −0.80</code>, then <code>R² = (−0.80)² = 0.64</code>, meaning the straight line explains <strong>64%</strong> of the total variation in Y (<code>SS<sub>R</sub> = 0.64 · SS<sub>T</sub></code>) and leaves <strong>36%</strong> unexplained (<code>SS<sub>E</sub> = 0.36 · SS<sub>T</sub></code>). <em>Important scope note:</em> <code>R² = r²</code> holds strictly in <strong>simple</strong> linear regression (1 predictor); in multiple regression (several predictors, outside MAS291), <code>R²</code> is the squared correlation between <code>y</code> and <code>ŷ</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">β̂<sub>1</sub> (Slope)</span><span class="lz-v">Measures <strong>rate of change</strong> (units of y per 1 unit of x). Range: (−∞, +∞). Changes if you rescale x or y. Sign = sign(S<sub>xy</sub>).</span></div>
  <div class="lz-layer"><span class="lz-k">r (Correlation)</span><span class="lz-v">Measures <strong>direction + tightness</strong> around a straight line. Unitless. Range: [−1, +1]. Invariant to positive rescaling. Sign = sign(β̂<sub>1</sub>).</span></div>
  <div class="lz-layer"><span class="lz-k">R² = r² (Det.)</span><span class="lz-v">Measures <strong>proportion of Y variance explained</strong> by the straight line. Unitless. Range: [0, 1]. Always ≥ 0 — loses the +/− direction!</span></div>
</div>

<p><strong>Everyday analogy (FPTU dorm &amp; cuongthai.com — hypothetical):</strong> Think of measuring how a backend endpoint's response time responds to request payload size. Whether your team logs payload in <strong>bytes</strong> or <strong>kilobytes</strong>, the slope <code>β̂<sub>1</sub></code> jumps by a factor of 1,024 — yet the tightness of the dots around the straight line has not changed one bit, so <code>r</code> and <code>R²</code> stay frozen to the last decimal digit.</p>

<p><strong>What if… (building intuition by tweaking one piece):</strong></p>
<ul>
  <li><strong>What if you convert x from kilometres to metres (multiply x by 1,000)?</strong> <code>β̂<sub>1</sub></code> divides by 1,000, while <code>r</code> and <code>R²</code> stay <strong>completely unchanged</strong>.</li>
  <li><strong>What if you replace y by −y (flip the score direction, e.g., errors instead of passes)?</strong> Both <code>β̂<sub>1</sub></code> and <code>r</code> flip sign, while <code>R² = r²</code> stays <strong>completely unchanged</strong>.</li>
  <li><strong>What if you double the random scatter ε around the exact same true line?</strong> <code>S<sub>yy</sub></code> increases while <code>S<sub>xy</sub></code> stays roughly similar, so <code>|r|</code> and <code>R²</code> both drop toward 0.</li>
  <li><strong>What if you add one single extreme outlier far off the line?</strong> Because Pearson's <code>r</code> squares deviations, a single outlier can crush a near-perfect <code>r = 0.99</code> down to <code>0.81</code> — or invent a fake <code>r = 0.82</code> out of a vertical cloud (you will see both live in Anscombe's Quartet below!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — losing the minus sign when going from R² (or Excel's <code>Multiple R</code>) back to r, OR forgetting to square r to find SS<sub>R</sub>.</strong> Two exam-killer errors live right here: (1) If Excel prints <code>Multiple R = 0.80</code> and <code>R Square = 0.64</code>, Excel ALWAYS displays <code>Multiple R = |r| ≥ 0</code>! You MUST check the sign of the slope <code>X Variable 1 Coefficient</code>: if <code>β̂<sub>1</sub> &lt; 0</code>, then <code>r = −0.80</code>, NOT <code>+0.80</code>. (2) If an exam gives <code>SS<sub>T</sub></code> and <code>r = 0.90</code> and asks for <code>SS<sub>R</sub></code>, remember <code>SS<sub>R</sub> = r² · SS<sub>T</sub> = 0.81 · SS<sub>T</sub></code> — multiplying by <code>0.90</code> directly is the #1 distractor planted on real MAS291 Final Exams!</p></div>

<h3>2. The two biggest correlation traps: Correlation ≠ Causation, and r only sees STRAIGHT lines (Anscombe 1973)</h3>
<p>Pearson's <code>r</code> is one of the most quoted numbers in science, news, and tech dashboards — and also one of the most abused. Before you ever run a hypothesis test on <code>r</code>, engrave these two rules into memory:</p>

<p><strong>Trap A — Correlation does NOT imply causation:</strong> Even if <code>r = 0.98</code> and the P-value is tiny (<code>0.00001</code>), correlation alone NEVER proves that X causes Y. Three non-causal mechanisms routinely create huge correlations:</p>
<ol>
  <li><strong>Confounding / lurking variable (Z):</strong> A hidden third variable Z drives BOTH X and Y together. <em>Classic illustrative example:</em> monthly ice-cream sales (X) and drowning incidents (Y) show a strong positive correlation — not because ice cream causes drowning, but because summer temperature (Z) increases both swimming and ice-cream eating.</li>
  <li><strong>Reverse causation (Y → X):</strong> Maybe Y drives X, not X → Y. <em>Hypothetical cuongthai.com example:</em> students who open the <code>/exam</code> page frequently have higher MAS291 scores. Does clicking <code>/exam</code> automatically raise scores, or do already-motivated students both study harder AND click <code>/exam</code> more? Observational correlation cannot separate the two.</li>
  <li><strong>Spurious correlation &amp; multiple testing:</strong> Any two quantities that happen to grow over time (e.g., global cloud storage volume and worldwide avocado consumption over 10 years) will show high <code>r</code> simply because both trend upward with time. Worse, if you test 100 unrelated metric pairs at α = 0.05, about 5 pairs will look "statistically significant" purely by chance!</li>
</ol>

<p><strong>Bad-actor / manipulation angle (how misleading charts &amp; dashboards weaponise r):</strong> Marketing claims, clickbait articles, and sloppy internal reports love pairing a dramatic correlation with a causal headline ("Users who enabled Feature X stayed 3× longer — ship it to everyone!"). Without a randomised controlled experiment (like an A/B test) or careful causal adjustment for confounders, a bad actor can cherry-pick two trending metrics or hide a third variable (even reversing the apparent direction — known as <strong>Simpson's Paradox</strong>) to justify wasteful spending or a broken product change. To learn how real data scientists move beyond correlation to causal inference, continue in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-4-hai-bien">Statistics &amp; Data Science 2.4 (Two variables &amp; Simpson's Paradox)</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">Lesson 9.1 (Beyond correlation ≠ causation)</a>, and <a href="/courses/machine-learning/learn?lessonSlug=ml-2-3-tuong-quan">Machine Learning 2.3 (Correlation vs causation)</a>.</p>

<p><strong>Trap B — r ONLY measures LINEAR association (Anscombe's Quartet, 1973):</strong></p>
<p>In 1973, statistician <strong>Francis Anscombe</strong> published a famous paper containing four small 11-point datasets — now known worldwide as <strong>Anscombe's Quartet</strong> — designed specifically to prove one unforgettable lesson: <em>always graph your data before trusting summary statistics</em>. All four datasets have virtually identical <code>x̄ = 9.00</code>, <code>ȳ ≈ 7.50</code>, regression line <code>ŷ ≈ 3.00 + 0.50x</code>, <code>r ≈ 0.816</code>, <code>R² ≈ 0.666</code>, and even identical <code>t<sub>0</sub> ≈ 4.24</code> (<code>P ≈ 0.0022</code>)! Yet when you plot them (as we do in Example 4 below), they are four completely different worlds:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">I</span><div class="lz-nbody"><div class="lz-ntitle">Dataset I — Genuine noisy linear trend</div><div class="lz-nsub">Points scatter evenly around a straight upward line. Here r = 0.8164 and the regression line actually describe the data honestly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">II</span><div class="lz-nbody"><div class="lz-ntitle">Dataset II — Smooth curve (exact parabola)</div><div class="lz-nsub">Y follows a clean quadratic arc, NOT a line! Pearson r = 0.8162 hides the curvature; a linear model will extrapolate catastrophically.</div></div></div>
  <div class="lz-node"><span class="lz-badge">III</span><div class="lz-nbody"><div class="lz-ntitle">Dataset III — Near-perfect line + 1 vertical outlier</div><div class="lz-nsub">Ten points sit on a crisp straight line (r ≈ 1), while ONE single outlier at (13, 12.74) yanks the slope upward and drags r down to 0.8163.</div></div></div>
  <div class="lz-node"><span class="lz-badge">IV</span><div class="lz-nbody"><div class="lz-ntitle">Dataset IV — Vertical stack + 1 high-leverage point</div><div class="lz-nsub">Ten points sit vertically at x = 8 (zero trend!), while ONE far-off point at (19, 12.50) fabricates r = 0.8165 and P = 0.0022 out of thin air.</div></div></div>
</div>

<p>The flip side is equally lethal: if <code>Y = X²</code> on symmetric values <code>X ∈ {−3, −2, −1, 0, 1, 2, 3}</code>, knowing X predicts Y with <strong>100% certainty</strong> — yet the negative slope on the left cancels the positive slope on the right, giving <strong>S<sub>xy</sub> = 0</strong> and <strong>r = 0.0000</strong>! Therefore: <strong>independent ⇒ ρ = 0, but ρ = 0 does NOT imply independent</strong> (except in the special case where (X, Y) is jointly bivariate normal).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — saying "r = 0 means X and Y have no relationship" or "r = 0.90 means X causes Y".</strong> Both statements are FALSE on exams and in job interviews. Say precisely: <code>r ≈ 0</code> means <strong>no LINEAR relationship</strong> (there could still be a strong U-shape or quadratic relationship); high <code>|r|</code> means <strong>strong LINEAR association</strong> (never causation without experimental control).</p></div>

<h3>3. Hypothesis testing for H<sub>0</sub>: ρ = 0 — Is the sample correlation real or just luck? (Montgomery 11.8)</h3>
<p>Suppose you collect only <code>n = 6</code> random pairs from two completely unrelated variables (true <code>ρ = 0</code>). Could your sample correlation still turn out to be <code>r = 0.65</code> purely by luck? Yes — quite easily! (In the Python simulation below, <code>|r| ≥ 0.60</code> happens more than 1 in 5 times at <code>n = 6</code>!) Conversely, if you have <code>n = 60</code> observations, even <code>r = 0.35</code> is very unlikely to occur by chance. To separate genuine linear correlation from small-sample luck, Montgomery section 11.8 gives an exact t-test for <code>H<sub>0</sub>: ρ = 0</code>.</p>

<p><strong>Model assumption (how correlation differs subtly from regression):</strong> In regression (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Lessons 10.3–10.5</a>), <code>x</code> can be fixed constants chosen by the engineer and only <code>Y | x</code> is normal. In correlation analysis (Montgomery 11.8), <strong>both X and Y are random variables</strong>, and the test assumes <code>(X, Y)</code> follows a <strong>bivariate normal distribution</strong>: both X and Y are individually normal, their conditional mean is linear, and their scatter cloud has an elliptical shape with constant spread.</p>

<div class="formula">
  <span class="lbl">Test statistic for H<sub>0</sub>: ρ = 0 (Montgomery 11.8)</span>
  H<sub>0</sub>: ρ = 0<br>
  t<sub>0</sub> = r · √(n − 2) / √(1 − r²)<br>
  Distribution under H<sub>0</sub>: Student's t with df = n − 2     (requires n ≥ 3 and |r| &lt; 1)
</div>

<div class="kv-grid">
  <div class="kv"><span class="k">ρ</span><span class="v">True population Pearson correlation coefficient.</span></div>
  <div class="kv"><span class="k">r</span><span class="v">Sample correlation coefficient computed from n observed pairs. Keep its +/− sign!</span></div>
  <div class="kv"><span class="k">n − 2</span><span class="v">Degrees of freedom (df = n − 2). Used BOTH inside √(n − 2) AND when looking up the t-table!</span></div>
  <div class="kv"><span class="k">√(1 − r²)</span><span class="v">Square root of the unexplained variance proportion (1 − R²). As |r| → 1, this shrinks to 0 and |t<sub>0</sub>| explodes.</span></div>
</div>

<p><strong>Rejection regions and exact P-values (Montgomery right-tail convention t<sub>α, ν</sub>):</strong></p>
<table>
  <thead>
    <tr><th>Alternative hypothesis H<sub>1</sub></th><th>Exam wording clue</th><th>Rejection region at level α</th><th>Exact P-value (T ~ t<sub>n−2</sub>)</th></tr>
  </thead>
  <tbody>
    <tr><td>Two-sided: <code>H<sub>1</sub>: ρ ≠ 0</code></td><td>"correlated", "significant correlation", "linear relationship exists"</td><td><code>|t<sub>0</sub>| &gt; t<sub>α/2, n−2</sub></code> (critical values: <code>±t<sub>α/2, n−2</sub></code>)</td><td><code>2 · P(T ≥ |t<sub>0</sub>|)</code></td></tr>
    <tr><td>Right-tailed: <code>H<sub>1</sub>: ρ &gt; 0</code></td><td>"positively correlated", "positive linear relationship"</td><td><code>t<sub>0</sub> &gt; t<sub>α, n−2</sub></code></td><td><code>P(T ≥ t<sub>0</sub>)</code></td></tr>
    <tr><td>Left-tailed: <code>H<sub>1</sub>: ρ &lt; 0</code></td><td>"negatively correlated", "negative linear relationship"</td><td><code>t<sub>0</sub> &lt; −t<sub>α, n−2</sub></code></td><td><code>P(T ≤ t<sub>0</sub>)</code></td></tr>
  </tbody>
</table>

<p><strong>Why is this t<sub>0</sub> IDENTICAL to the slope t-test in Lesson 10.5?</strong> Look at this 3-line algebraic proof — it ties the whole of Chapter 10 into one unified picture:</p>
<div class="formula">
  <span class="lbl">Unifying identity of Chapter 10 (Montgomery 11.4 &amp; 11.8)</span>
  t<sub>0</sub>(slope) = β̂<sub>1</sub> / √(σ̂² / S<sub>xx</sub>) = [ r · √(S<sub>yy</sub> / S<sub>xx</sub>) ] / √[ ((1 − r²)·S<sub>yy</sub> / (n − 2)) / S<sub>xx</sub> ]<br>
  Cancel √S<sub>yy</sub> and √S<sub>xx</sub>  ⇒  t<sub>0</sub>(slope) = r · √(n − 2) / √(1 − r²) = t<sub>0</sub>(correlation)<br>
  And for two-sided tests:  F<sub>0</sub>(ANOVA) = t<sub>0</sub>² = (n − 2) · r² / (1 − r²)
</div>
<p>In simple linear regression, testing <code>H<sub>0</sub>: ρ = 0</code>, testing <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>, and running the ANOVA F-test are <strong>three faces of the exact same mathematical test</strong> — they ALWAYS produce the identical <code>t<sub>0</sub></code>, identical <code>df = n − 2</code>, identical P-value, and identical decision! (Only remember: the simple formula <code>t<sub>0</sub> = r√(n − 2)/√(1 − r²)</code> works strictly for <strong>ρ = 0</strong>; for a nonzero null like <code>H<sub>0</sub>: ρ = 0.5</code>, Montgomery 11.8 uses Fisher's Z-transformation, shown in the ★ Beyond the syllabus section below.)</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Check what is given</span><span class="lz-d">Raw (x, y) pairs → compute S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub>. Given SS<sub>T</sub> &amp; r → use SS<sub>R</sub> = r²·SS<sub>T</sub>. Given n &amp; r → jump to t<sub>0</sub>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute r &amp; verify bounds</span><span class="lz-d">r = S<sub>xy</sub> / √(S<sub>xx</sub>·S<sub>yy</sub>). Sanity check: −1 ≤ r ≤ +1 and sign(r) = sign(S<sub>xy</sub>) = sign(β̂<sub>1</sub>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Set H<sub>0</sub> and H<sub>1</sub></span><span class="lz-d">H<sub>0</sub>: ρ = 0. Choose H<sub>1</sub>: ≠ 0 (two-sided), &gt; 0 (right-tailed), or &lt; 0 (left-tailed).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Get df and critical value</span><span class="lz-d">Always df = n − 2. Halve α for two-sided (±t<sub>α/2, n−2</sub>); keep α for one-sided (±t<sub>α, n−2</sub>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Compute t<sub>0</sub></span><span class="lz-d">t<sub>0</sub> = r·√(n − 2) / √(1 − r²). Keep full precision on r so 1 − r² does not suffer rounding drift.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Conclude carefully</span><span class="lz-d">Decide Reject / Fail to reject H<sub>0</sub> in plain English — describe LINEAR association, never causation!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — picking df = n − 1 OR forgetting to divide α by 2 for two-sided H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0.</strong> On real MAS291 Progress Tests, a classic question gives <code>n = 20</code>, <code>r = 0.75</code>, <code>α = 0.02</code>, and asks for the critical values of <code>H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0</code> — then supplies ALL FOUR distractors <code>t<sub>0.01, 19</sub></code>, <code>t<sub>0.01, 18</sub></code>, <code>t<sub>0.02, 19</sub></code>, and <code>t<sub>0.02, 18</sub></code>! The only right pick is <strong>±t<sub>0.01, 18</sub></strong> (both <code>α/2 = 0.01</code> AND <code>df = n − 2 = 18</code>).</p></div>

<h3>✍ Worked examples by hand</h3>

<h4>Example 1 (Basic — computing r and R² from raw data, verifying sign(r) = sign(β̂<sub>1</sub>))</h4>
<p><strong>Problem:</strong> Six FPTU students record their hours spent practising timed tests on <code>/exam</code> (<code>x</code>) and their mock MAS291 score out of 10 (<code>y</code>, hypothetical data): <code>x = [2, 4, 5, 6, 8, 11]</code> and <code>y = [4.0, 5.5, 6.0, 7.0, 7.5, 9.0]</code>. (a) Compute Pearson's correlation coefficient <code>r</code> and coefficient of determination <code>R²</code>. (b) Verify that <code>β̂<sub>1</sub> = r · (s<sub>y</sub> / s<sub>x</sub>)</code> and both share the same sign.</p>
<p><strong>Identify the type:</strong> Keyword <em>"compute correlation coefficient"</em> from raw paired data → compute <code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, <code>S<sub>xy</sub></code>, then <code>r = S<sub>xy</sub> / √(S<sub>xx</sub>·S<sub>yy</sub>)</code> and <code>R² = r²</code>.</p>
<p><strong>Step-by-step calculation:</strong></p>
<table>
  <thead>
    <tr><th>i</th><th>x<sub>i</sub></th><th>y<sub>i</sub></th><th>x<sub>i</sub>²</th><th>y<sub>i</sub>²</th><th>x<sub>i</sub>y<sub>i</sub></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>2</td><td>4.0</td><td>4</td><td>16.00</td><td>8.0</td></tr>
    <tr><td>2</td><td>4</td><td>5.5</td><td>16</td><td>30.25</td><td>22.0</td></tr>
    <tr><td>3</td><td>5</td><td>6.0</td><td>25</td><td>36.00</td><td>30.0</td></tr>
    <tr><td>4</td><td>6</td><td>7.0</td><td>36</td><td>49.00</td><td>42.0</td></tr>
    <tr><td>5</td><td>8</td><td>7.5</td><td>64</td><td>56.25</td><td>60.0</td></tr>
    <tr><td>6</td><td>11</td><td>9.0</td><td>121</td><td>81.00</td><td>99.0</td></tr>
    <tr><td><strong>Sum</strong></td><td><strong>36</strong></td><td><strong>39.0</strong></td><td><strong>266</strong></td><td><strong>268.50</strong></td><td><strong>261.0</strong></td></tr>
  </tbody>
</table>
<ul>
  <li>Step 1 — Means: <code>x̄ = 36 / 6 = 6.0000</code>, <code>ȳ = 39.0 / 6 = 6.5000</code>.</li>
  <li>Step 2 — Corrected sums:
    <br><code>S<sub>xx</sub> = 266 − 36² / 6 = 266 − 216 = 50.0000</code>
    <br><code>S<sub>yy</sub> = 268.50 − 39.0² / 6 = 268.50 − 253.50 = 15.0000</code>
    <br><code>S<sub>xy</sub> = 261.0 − (36 × 39.0) / 6 = 261.0 − 234.0 = 27.0000</code></li>
  <li>Step 3 — Correlation <code>r</code>:
    <br><code>r = 27.0000 / √(50.0000 × 15.0000) = 27 / √750 ≈ 27 / 27.386128 = </code><strong>0.9859</strong>.</li>
  <li>Step 4 — Coefficient of determination <code>R²</code>:
    <br><code>R² = r² = 27² / 750 = 729 / 750 = </code><strong>0.9720</strong> (97.20% of the score variation in this sample is linearly explained by practice hours).</li>
  <li>Step 5 — Bridge check with slope:
    <br><code>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = 27 / 50 = </code><strong>0.5400</strong>, <code>β̂<sub>0</sub> = 6.5 − 0.54(6) = 3.2600</code>.
    <br>Sample SDs: <code>s<sub>x</sub> = √(50 / 5) = √10</code>, <code>s<sub>y</sub> = √(15 / 5) = √3</code> ⇒ <code>r · (s<sub>y</sub> / s<sub>x</sub>) = (27 / √750) · √(3/10) = 27 / √2500 = 27 / 50 = </code><strong>0.5400</strong> ✓ (exact match, both positive!).</li>
</ul>
<p><strong>Conclusion:</strong> There is a very strong positive linear association (<code>r = 0.9859</code>) between practice hours and mock scores in this sample, with <code>R² = 97.20%</code>.</p>
<pre><code class="language-python"><span class="tok-comment"># 01-vd1-tuong-quan-tu-du-lieu.py — Example 1: compute r and R^2 from raw data</span>
import math
import statistics

x = [2, 4, 5, 6, 8, 11]
y = [4.0, 5.5, 6.0, 7.0, 7.5, 9.0]
n = len(x)

sum_x = sum(x)
sum_y = sum(y)
sum_x2 = sum(v * v for v in x)
sum_y2 = sum(v * v for v in y)
sum_xy = sum(a * b for a, b in zip(x, y))

x_bar = sum_x / n
y_bar = sum_y / n

s_xx = sum_x2 - (sum_x ** 2) / n
s_yy = sum_y2 - (sum_y ** 2) / n
s_xy = sum_xy - (sum_x * sum_y) / n

r_manual = s_xy / math.sqrt(s_xx * s_yy)
r_stdlib = statistics.correlation(x, y)
r_sq = r_manual ** 2

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
s_x = statistics.stdev(x)
s_y = statistics.stdev(y)
b1_from_r = r_manual * (s_y / s_x)

print(f"n = {n}, sum_x = {sum_x}, sum_y = {sum_y:.1f}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"sum_x2 = {sum_x2}, sum_y2 = {sum_y2:.2f}, sum_xy = {sum_xy:.1f}")
print(f"Sxx = {s_xx:.4f}, Syy = {s_yy:.4f}, Sxy = {s_xy:.4f}")
print(f"r (manual) = {r_manual:.4f}")
print(f"r (statistics.correlation) = {r_stdlib:.4f}")
print(f"R^2 = r^2 = {r_sq:.4f} ({r_sq * 100:.2f}%)")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"Check b1 = r * (s_y / s_x) = {b1_from_r:.4f} (same sign: both positive)")</code></pre>
<div class="out">n = 6, sum_x = 36, sum_y = 39.0
x_bar = 6.0000, y_bar = 6.5000
sum_x2 = 266, sum_y2 = 268.50, sum_xy = 261.0
Sxx = 50.0000, Syy = 15.0000, Sxy = 27.0000
r (manual) = 0.9859
r (statistics.correlation) = 0.9859
R^2 = r^2 = 0.9720 (97.20%)
b1 = 0.5400, b0 = 3.2600
Check b1 = r * (s_y / s_x) = 0.5400 (same sign: both positive)</div>

<h4>Example 2 (Intermediate — recovering SS<sub>R</sub> and SS<sub>E</sub> from SS<sub>T</sub> and r, reversing Excel's R², and rescaling units)</h4>
<p><strong>Problem:</strong> (a) A regression analysis of <code>n = 18</code> backend cache benchmarks (hypothetical) has total corrected sum of squares <code>SS<sub>T</sub> = 240000</code> and sample correlation <code>r = −0.85</code> (higher cache hit rate → lower latency). Find <code>R²</code>, <code>SS<sub>R</sub></code>, <code>SS<sub>E</sub></code>, and <code>σ̂² = MS<sub>E</sub></code>. (b) In another study, Excel prints <code>R Square = 0.64</code> and slope <code>β̂<sub>1</sub> = −2.35</code>. What is <code>r</code>? (c) For a 5-point dataset <code>x<sub>ms</sub> = [100, 200, 300, 400, 500]</code>, <code>y = [1.2, 2.5, 3.1, 4.4, 5.3]</code>, what happens to <code>β̂<sub>1</sub></code> and <code>r</code> when <code>x</code> is converted from milliseconds to seconds?</p>
<p><strong>Identify the type:</strong> Keywords <em>"total corrected sum of squares"</em> (<code>SS<sub>T</sub></code>) and <em>"correlation coefficient"</em> (<code>r</code>) → use <code>R² = r²</code>, <code>SS<sub>R</sub> = r² · SS<sub>T</sub></code>, <code>SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub></code>.</p>
<p><strong>Step-by-step calculation:</strong></p>
<ul>
  <li><strong>Part (a):</strong>
    <br>Step 1 — Square r (minus sign disappears!): <code>R² = (−0.85)² = </code><strong>0.7225</strong>.
    <br>Step 2 — Regression sum of squares: <code>SS<sub>R</sub> = R² · SS<sub>T</sub> = 0.7225 × 240000 = </code><strong>173400.0000</strong>. <em>(Watch out: forgetting to square r gives <code>0.85 × 240000 = 204000</code> — wrong!)</em>
    <br>Step 3 — Error sum of squares: <code>SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> = 240000 − 173400 = </code><strong>66600.0000</strong>.
    <br>Step 4 — Error variance with <code>df = n − 2 = 16</code>: <code>MS<sub>E</sub> = σ̂² = 66600 / 16 = </code><strong>4162.5000</strong>, so <code>σ̂ = √4162.5 = </code><strong>64.5174</strong>.</li>
  <li><strong>Part (b):</strong> <code>|r| = √0.64 = 0.8000</code>. Because <code>β̂<sub>1</sub> = −2.35 &lt; 0</code>, the sign of r must be negative ⇒ <code>r = </code><strong>−0.8000</strong>.</li>
  <li><strong>Part (c):</strong> Dividing <code>x</code> by 1,000 multiplies the slope <code>β̂<sub>1</sub></code> by 1,000 (from <code>0.0101</code> to <code>10.1000</code>), while Pearson's <code>r = </code><strong>0.9952</strong> stays strictly identical!</li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># 02-vd2-tu-r-ra-ssr-sse.py — Example 2: r^2 = R^2, SSR/SSE recovery, sign trap, unit invariance</span>
import math
import statistics

n = 18
ss_t = 240000.0
r_a = -0.85

r_sq_a = r_a ** 2
ss_r = r_sq_a * ss_t
ss_e = ss_t - ss_r
ms_e = ss_e / (n - 2)
sigma_hat = math.sqrt(ms_e)
wrong_ssr = abs(r_a) * ss_t

print("=== Part (a): From SST and r to R^2, SSR, SSE ===")
print(f"R^2 = r^2 = ({r_a})^2 = {r_sq_a:.4f}")
print(f"SSR = R^2 * SST = {ss_r:.4f}")
print(f"SSE = (1 - R^2) * SST = {ss_e:.4f}")
print(f"MSE = sigma_hat^2 = SSE / (n - 2) = {ms_e:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"Distractor (forgetting to square r): |r| * SST = {wrong_ssr:.4f}")

r_sq_b = 0.64
b1_b = -2.35
r_b = -math.sqrt(r_sq_b) if b1_b &lt; 0 else math.sqrt(r_sq_b)
print("=== Part (b): Recovering r from Excel R Square and slope sign ===")
print(f"R Square = {r_sq_b:.4f}, b1 = {b1_b:.4f} &lt; 0 -&gt; r = {r_b:.4f}")

x_ms = [100, 200, 300, 400, 500]
y_err = [1.2, 2.5, 3.1, 4.4, 5.3]
x_sec = [v / 1000.0 for v in x_ms]

def slope_and_r(xs, ys):
    mx, my = statistics.mean(xs), statistics.mean(ys)
    sxx = sum((a - mx) ** 2 for a in xs)
    syy = sum((b - my) ** 2 for b in ys)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    return sxy / sxx, sxy / math.sqrt(sxx * syy)

b1_ms, r_ms = slope_and_r(x_ms, y_err)
b1_sec, r_sec = slope_and_r(x_sec, y_err)
print("=== Part (c): Rescaling x from ms to seconds ===")
print(f"In ms:      b1 = {b1_ms:.4f}, r = {r_ms:.4f}")
print(f"In seconds: b1 = {b1_sec:.4f}, r = {r_sec:.4f} (r unchanged!)")</code></pre>
<div class="out">=== Part (a): From SST and r to R^2, SSR, SSE ===
R^2 = r^2 = (-0.85)^2 = 0.7225
SSR = R^2 * SST = 173400.0000
SSE = (1 - R^2) * SST = 66600.0000
MSE = sigma_hat^2 = SSE / (n - 2) = 4162.5000, sigma_hat = 64.5174
Distractor (forgetting to square r): |r| * SST = 204000.0000
=== Part (b): Recovering r from Excel R Square and slope sign ===
R Square = 0.6400, b1 = -2.3500 &lt; 0 -&gt; r = -0.8000
=== Part (c): Rescaling x from ms to seconds ===
In ms:      b1 = 0.0101, r = 0.9952
In seconds: b1 = 10.1000, r = 0.9952 (r unchanged!)</div>

<h4>Example 3 (FE level — testing H<sub>0</sub>: ρ = 0 two-sided &amp; one-sided, and verifying equivalence with slope t<sub>0</sub>)</h4>
<p><strong>Problem:</strong> (a) A random sample of <code>n = 22</code> microservice benchmarks (hypothetical) measures JSON payload size <code>X</code> and serialization time <code>Y</code>, yielding <code>r = 0.62</code>. Test <code>H<sub>0</sub>: ρ = 0</code> vs <code>H<sub>1</sub>: ρ ≠ 0</code> at <code>α = 0.01</code>. (b) Across <code>n = 14</code> days of server monitoring (hypothetical), the correlation between free RAM and garbage-collection pause time is <code>r = −0.52</code>. Test whether there is a <em>negative</em> correlation (<code>H<sub>1</sub>: ρ &lt; 0</code>) at <code>α = 0.05</code>. (c) Using Example 1's 6-point data, verify that <code>t<sub>0</sub></code> from Pearson's <code>r</code> equals <code>t<sub>0</sub> = β̂<sub>1</sub> / se(β̂<sub>1</sub>)</code> and <code>t<sub>0</sub>² = F<sub>0</sub></code>.</p>
<p><strong>Identify the type:</strong> Keyword <em>"test H<sub>0</sub>: ρ = 0"</em> → use <code>t<sub>0</sub> = r · √(n − 2) / √(1 − r²)</code> with <code>df = n − 2</code>. Check two-sided (<code>α/2</code>) vs one-sided (<code>α</code>).</p>
<p><strong>Step-by-step calculation:</strong></p>
<ul>
  <li><strong>Part (a) — Two-sided test:</strong>
    <br>Step 1 — Hypotheses: <code>H<sub>0</sub>: ρ = 0</code> vs <code>H<sub>1</sub>: ρ ≠ 0</code>, <code>α = 0.01</code>, <code>df = 22 − 2 = 20</code>.
    <br>Step 2 — Critical values (halve α!): <code>±t<sub>0.005, 20</sub> = </code><strong>±2.8453</strong> (Montgomery's 3-decimal table prints <code>2.845</code>).
    <br>Step 3 — Test statistic: <code>1 − r² = 1 − 0.62² = 1 − 0.3844 = 0.6156</code>, so
    <br><code>t<sub>0</sub> = 0.62 × √20 / √0.6156 ≈ 0.62 × 4.472136 / 0.784602 = </code><strong>3.5339</strong>.
    <br>Step 4 — Decision: <code>|3.5339| = 3.5339 &gt; 2.8453</code> (exact two-sided <code>P = 0.0021 &lt; 0.01</code>) ⇒ <strong>Reject H<sub>0</sub></strong>. There is strong evidence at α = 0.01 that payload size and serialization time are linearly correlated.</li>
  <li><strong>Part (b) — Left-tailed test:</strong>
    <br>Step 1 — Hypotheses: <code>H<sub>0</sub>: ρ = 0</code> vs <code>H<sub>1</sub>: ρ &lt; 0</code>, <code>α = 0.05</code>, <code>df = 14 − 2 = 12</code>.
    <br>Step 2 — Critical value (one-sided, do NOT halve α!): <code>−t<sub>0.05, 12</sub> = </code><strong>−1.7823</strong>.
    <br>Step 3 — Test statistic: <code>1 − (−0.52)² = 1 − 0.2704 = 0.7296</code>, so
    <br><code>t<sub>0</sub> = −0.52 × √12 / √0.7296 ≈ −0.52 × 3.464102 / 0.854166 = </code><strong>−2.1089</strong>. <em>(Rounding note: if you round intermediate roots to 4 decimals, <code>−0.52 × 3.4641 / 0.8542 = −2.1088</code> — off by 0.0001; always keep full calculator precision.)</em>
    <br>Step 4 — Decision: <code>−2.1089 &lt; −1.7823</code> (exact left-tailed <code>P = 0.0283 &lt; 0.05</code>) ⇒ <strong>Reject H<sub>0</sub></strong>. There is sufficient evidence at α = 0.05 of a negative linear correlation between free RAM and GC pause time.</li>
  <li><strong>Part (c) — Exact equivalence check on Example 1:</strong> Both formulas produce <strong>t<sub>0</sub> = 11.7838</strong> (difference <code>3.20e-14</code> from floating-point rounding only), and <code>F<sub>0</sub> = t<sub>0</sub>² = 138.8571</code>.</li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># 03-vd3-kiem-dinh-rho-bang-0.py — Example 3: testing H0: rho = 0 (two-sided, one-sided, equivalence)</span>
import math
from tk import t_cdf, t_ppf

<span class="tok-comment"># Part (a): Two-sided test — n = 22, r = 0.62, alpha = 0.01</span>
n_a, r_a, alpha_a = 22, 0.62, 0.01
df_a = n_a - 2
t0_a = r_a * math.sqrt(df_a) / math.sqrt(1.0 - r_a ** 2)
t_crit_a = t_ppf(1.0 - alpha_a / 2.0, df_a)
p_val_a = 2.0 * (1.0 - t_cdf(abs(t0_a), df_a))

print("=== Part (a): Two-sided test H0: rho = 0 vs H1: rho != 0 ===")
print(f"n = {n_a}, df = {df_a}, r = {r_a:.4f}, alpha = {alpha_a}")
print(f"t0 = {t0_a:.4f}")
print(f"Critical values: +/- t_(0.005, 20) = +/- {t_crit_a:.4f}")
print(f"Two-sided P-value = {p_val_a:.4f}")
print(f"Decision: {'Reject H0' if abs(t0_a) &gt; t_crit_a else 'Fail to reject H0'}")

<span class="tok-comment"># Part (b): Left-tailed test — n = 14, r = -0.52, alpha = 0.05</span>
n_b, r_b, alpha_b = 14, -0.52, 0.05
df_b = n_b - 2
t0_b = r_b * math.sqrt(df_b) / math.sqrt(1.0 - r_b ** 2)
t_crit_b = -t_ppf(1.0 - alpha_b, df_b)
p_val_b = t_cdf(t0_b, df_b)

print("=== Part (b): Left-tailed test H0: rho = 0 vs H1: rho &lt; 0 ===")
print(f"n = {n_b}, df = {df_b}, r = {r_b:.4f}, alpha = {alpha_b}")
print(f"t0 = {t0_b:.4f}")
print(f"Critical value: -t_(0.05, 12) = {t_crit_b:.4f}")
print(f"Left-tailed P-value = {p_val_b:.4f}")
print(f"Decision: {'Reject H0' if t0_b &lt; t_crit_b else 'Fail to reject H0'}")

<span class="tok-comment"># Part (c): Exact equivalence check on Example 1 data (n = 6)</span>
x = [2, 4, 5, 6, 8, 11]
y = [4.0, 5.5, 6.0, 7.0, 7.5, 9.0]
n_c, df_c = len(x), len(x) - 2
mx, my = sum(x) / n_c, sum(y) / n_c
sxx = sum((a - mx) ** 2 for a in x)
syy = sum((b - my) ** 2 for b in y)
sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))
b1 = sxy / sxx
ss_r = b1 * sxy
ms_e = (syy - ss_r) / df_c
se_b1 = math.sqrt(ms_e / sxx)
r_c = sxy / math.sqrt(sxx * syy)

t0_slope = b1 / se_b1
t0_corr = r_c * math.sqrt(df_c) / math.sqrt(1.0 - r_c ** 2)
f0_anova = ss_r / ms_e
print("=== Part (c): Equivalence t0(slope) == t0(corr) and F0 == t0^2 ===")
print(f"t0 from slope = {t0_slope:.6f}")
print(f"t0 from corr  = {t0_corr:.6f}")
print(f"Diff |t0_slope - t0_corr| = {abs(t0_slope - t0_corr):.2e}")
print(f"ANOVA F0 = {f0_anova:.6f}, t0^2 = {t0_corr ** 2:.6f}")</code></pre>
<div class="out">=== Part (a): Two-sided test H0: rho = 0 vs H1: rho != 0 ===
n = 22, df = 20, r = 0.6200, alpha = 0.01
t0 = 3.5339
Critical values: +/- t_(0.005, 20) = +/- 2.8453
Two-sided P-value = 0.0021
Decision: Reject H0
=== Part (b): Left-tailed test H0: rho = 0 vs H1: rho &lt; 0 ===
n = 14, df = 12, r = -0.5200, alpha = 0.05
t0 = -2.1089
Critical value: -t_(0.05, 12) = -1.7823
Left-tailed P-value = 0.0283
Decision: Reject H0
=== Part (c): Equivalence t0(slope) == t0(corr) and F0 == t0^2 ===
t0 from slope = 11.783766
t0 from corr  = 11.783766
Diff |t0_slope - t0_corr| = 3.20e-14
ANOVA F0 = 138.857143, t0^2 = 138.857143</div>

<h4>Example 4 (Classic diagnostic — Anscombe's Quartet 1973 &amp; exact parabola y = x² with r = 0)</h4>
<p><strong>Problem:</strong> Compute <code>x̄</code>, <code>ȳ</code>, <code>β̂<sub>0</sub></code>, <code>β̂<sub>1</sub></code>, <code>r</code>, <code>R²</code>, <code>t<sub>0</sub></code>, and <code>P-value</code> for all four datasets in <strong>Anscombe's Quartet (1973)</strong>, draw their scatter plots in the terminal, and check Pearson's <code>r</code> for the exact deterministic quadratic <code>y = x²</code> on <code>x ∈ {−3, −2, −1, 0, 1, 2, 3}</code>.</p>
<p><strong>Hand check on y = x²:</strong> By symmetry, <code>Σx<sub>i</sub> = −3 − 2 − 1 + 0 + 1 + 2 + 3 = 0</code> (so <code>x̄ = 0</code>), and <code>Σx<sub>i</sub>y<sub>i</sub> = Σx<sub>i</sub>³ = −27 − 8 − 1 + 0 + 1 + 8 + 27 = 0</code>. Therefore <code>S<sub>xy</sub> = 0 − 0 = 0</code>, forcing <strong>r = 0.0000</strong> and <strong>R² = 0.0000</strong> — even though knowing <code>x</code> determines <code>y</code> with zero error!</p>
<pre><code class="language-python"><span class="tok-comment"># 04-vd4-anscombe-va-phi-tuyen.py — Example 4: Anscombe's Quartet (1973) + quadratic y = x^2</span>
import math
from tk import t_cdf

anscombe = {
    "I (Linear)": (
        [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
        [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68],
    ),
    "II (Parabola)": (
        [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
        [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74],
    ),
    "III (Outlier)": (
        [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
        [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73],
    ),
    "IV (Leverage)": (
        [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8],
        [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89],
    ),
}

def summarize(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((a - mx) ** 2 for a in xs)
    syy = sum((b - my) ** 2 for b in ys)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    b1 = sxy / sxx
    b0 = my - b1 * mx
    r = sxy / math.sqrt(sxx * syy)
    t0 = r * math.sqrt(n - 2) / math.sqrt(1.0 - r * r)
    p = 2.0 * (1.0 - t_cdf(abs(t0), n - 2))
    return mx, my, b0, b1, r, r * r, t0, p

print("Dataset        | x_bar | y_bar  |   b0   |   b1   |    r   |   R^2  |   t0   | P-value")
print("---------------+-------+--------+--------+--------+--------+--------+--------+--------")
for name, (xs, ys) in anscombe.items():
    mx, my, b0, b1, r, r2, t0, p = summarize(xs, ys)
    print(f"{name:&lt;14} | {mx:5.2f} | {my:6.3f} | {b0:6.3f} | {b1:6.4f} | {r:6.4f} | {r2:6.4f} | {t0:6.3f} | {p:.4f}")

def ascii_scatter(title, xs, ys, width=28, height=7):
    grid = [[" " for _ in range(width)] for _ in range(height)]
    xmin, xmax, ymin, ymax = 3.0, 20.0, 2.0, 13.5
    for a, b in zip(xs, ys):
        col = min(width - 1, max(0, int((a - xmin) / (xmax - xmin) * (width - 1))))
        row = min(height - 1, max(0, int((ymax - b) / (ymax - ymin) * (height - 1))))
        grid[row][col] = "*"
    print(f"--- {title} ---")
    for r_idx, row in enumerate(grid):
        y_lbl = ymax - r_idx * (ymax - ymin) / (height - 1)
        print(f"{y_lbl:4.1f} |{''.join(row)}|")
    print("     +" + "-" * width + "+ (x: 3..20)")

for name, (xs, ys) in anscombe.items():
    ascii_scatter(name, xs, ys)

x_q = [-3, -2, -1, 0, 1, 2, 3]
y_q = [v * v for v in x_q]
mx, my = sum(x_q) / len(x_q), sum(y_q) / len(y_q)
sxx = sum((a - mx) ** 2 for a in x_q)
syy = sum((b - my) ** 2 for b in y_q)
sxy = sum((a - mx) * (b - my) for a, b in zip(x_q, y_q))
r_q = sxy / math.sqrt(sxx * syy)
print(f"Exact parabola y = x^2 on [-3..3]: Sxy = {sxy:.4f}, r = {r_q:.4f}, R^2 = {r_q**2:.4f}")</code></pre>
<div class="out">Dataset        | x_bar | y_bar  |   b0   |   b1   |    r   |   R^2  |   t0   | P-value
---------------+-------+--------+--------+--------+--------+--------+--------+--------
I (Linear)     |  9.00 |  7.501 |  3.000 | 0.5001 | 0.8164 | 0.6665 |  4.241 | 0.0022
II (Parabola)  |  9.00 |  7.501 |  3.001 | 0.5000 | 0.8162 | 0.6662 |  4.239 | 0.0022
III (Outlier)  |  9.00 |  7.500 |  3.002 | 0.4997 | 0.8163 | 0.6663 |  4.239 | 0.0022
IV (Leverage)  |  9.00 |  7.501 |  3.002 | 0.4999 | 0.8165 | 0.6667 |  4.243 | 0.0022
--- I (Linear) ---
13.5 |                            |
11.6 |              *  *          |
 9.7 |         * **               |
 7.8 |    *  *       *            |
 5.8 | * *  *                     |
 3.9 |                            |
 2.0 |                            |
     +----------------------------+ (x: 3..20)
--- II (Parabola) ---
13.5 |                            |
11.6 |                            |
 9.7 |       * * ** ** *          |
 7.8 |    * *                     |
 5.8 |   *                        |
 3.9 | *                          |
 2.0 |                            |
     +----------------------------+ (x: 3..20)
--- III (Outlier) ---
13.5 |               *            |
11.6 |                            |
 9.7 |            * *  *          |
 7.8 |    * ** * *                |
 5.8 | * *                        |
 3.9 |                            |
 2.0 |                            |
     +----------------------------+ (x: 3..20)
--- IV (Leverage) ---
13.5 |                         *  |
11.6 |                            |
 9.7 |       *                    |
 7.8 |       *                    |
 5.8 |       *                    |
 3.9 |                            |
 2.0 |                            |
     +----------------------------+ (x: 3..20)
Exact parabola y = x^2 on [-3..3]: Sxy = 0.0000, r = 0.0000, R^2 = 0.0000</div>

<p>Stare at those four ASCII plots side by side: identical table row (<code>r = 0.816</code>, <code>R² = 0.666</code>, <code>t<sub>0</sub> = 4.24</code>, <code>P = 0.0022</code>), four wildly different realities! That single visual is why plotting your data is non-negotiable in both your MAS291 Computer Project and real-world engineering.</p>

<h3>🐍 Check it with Python</h3>
<p>Save the program below as <code>mo_phong_tuong_quan.py</code> (in the same folder as <code>tk.py</code>) and run <code>python3 mo_phong_tuong_quan.py</code> on Mac/Linux or <code>py mo_phong_tuong_quan.py</code> on Windows. It does three things: (1) writes a clean pure-Python <code>pearson_r()</code> function and verifies it against Python 3's standard library <code>statistics.correlation()</code>; (2) runs a <strong>5,000-trial Monte Carlo simulation</strong> when X and Y are completely independent (<code>ρ = 0</code>) so you can <em>see</em> how shockingly often small samples (<code>n = 6</code>) produce a scary-looking <code>|r| ≥ 0.60</code> purely by luck (<strong>21.04%</strong> of the time vs just <strong>0.06%</strong> at <code>n = 30</code>!); and (3) proves why <code>df = n − 2</code> keeps the Type I error right at 5% while using wrong <code>df = n − 1</code> or wrong <code>z = 1.96</code> inflates false alarms up to 11.88%!</p>
<pre><code class="language-python"><span class="tok-comment"># 05-mo-phong-tuong-quan.py — Pure Python pearson_r + Monte Carlo under H0: rho = 0</span>
import math
import random
import statistics
from tk import t_cdf, t_ppf

def pearson_r(xs, ys):
    n = len(xs)
    mx = sum(xs) / n
    my = sum(ys) / n
    sxx = sum((a - mx) ** 2 for a in xs)
    syy = sum((b - my) ** 2 for b in ys)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    return sxy / math.sqrt(sxx * syy)

def corr_test_two_sided(xs, ys):
    n = len(xs)
    r = pearson_r(xs, ys)
    df = n - 2
    t0 = r * math.sqrt(df) / math.sqrt(1.0 - r * r)
    p_val = 2.0 * (1.0 - t_cdf(abs(t0), df))
    return r, t0, df, p_val

<span class="tok-comment"># Part 1: Verify against Python standard library statistics.correlation</span>
sample_x = [10, 15, 20, 25, 30, 35, 40]
sample_y = [21, 29, 34, 48, 52, 65, 71]
r_own, t0_own, df_own, p_own = corr_test_two_sided(sample_x, sample_y)
r_std = statistics.correlation(sample_x, sample_y)
print("=== Part 1: Pure Python pearson_r vs statistics.correlation ===")
print(f"pearson_r(x, y)            = {r_own:.6f}")
print(f"statistics.correlation     = {r_std:.6f}")
print(f"t0 = {t0_own:.4f}, df = {df_own}, two-sided P = {p_own:.6f}")

<span class="tok-comment"># Part 2: Monte Carlo under TRUE rho = 0 (independent N(0, 1) pairs)</span>
random.seed(291106)
TRIALS = 5000
print("=== Part 2: Monte Carlo (5,000 trials) when TRUE rho = 0 ===")
for n in (6, 30):
    df = n - 2
    t_crit_ok = t_ppf(0.975, df)
    t_crit_wrong_df = t_ppf(0.975, n - 1)
    z_crit_wrong = 1.96

    big_r = rej_ok = rej_wrong_df = rej_wrong_z = 0
    rs = []
    for _ in range(TRIALS):
        xs = [random.gauss(0.0, 1.0) for _ in range(n)]
        ys = [random.gauss(0.0, 1.0) for _ in range(n)]
        r = pearson_r(xs, ys)
        rs.append(r)
        if abs(r) &gt;= 0.60:
            big_r += 1
        t0 = r * math.sqrt(df) / math.sqrt(1.0 - r * r)
        if abs(t0) &gt; t_crit_ok:
            rej_ok += 1
        if abs(t0) &gt; t_crit_wrong_df:
            rej_wrong_df += 1
        if abs(t0) &gt; z_crit_wrong:
            rej_wrong_z += 1

    print(f"n = {n:2d} (df = {df:2d}): P(|r| &gt;= 0.60 by luck) = {big_r / TRIALS * 100:5.2f}%")
    print(f"   Type I error (alpha=5%): correct t_(df=n-2) = {rej_ok / TRIALS * 100:.2f}% | wrong df=n-1 = {rej_wrong_df / TRIALS * 100:.2f}% | wrong z=1.96 = {rej_wrong_z / TRIALS * 100:.2f}%")
    if n == 6:
        rs_n6 = rs

<span class="tok-comment"># Part 3: ASCII histogram of simulated r at n = 6 when true rho = 0</span>
print("=== Part 3: Distribution of sample r at n = 6 when true rho = 0 ===")
bins = [(-1.0, -0.8), (-0.8, -0.6), (-0.6, -0.4), (-0.4, -0.2), (-0.2, 0.0),
        (0.0, 0.2), (0.2, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.01)]
for lo, hi in bins:
    cnt = sum(1 for v in rs_n6 if lo &lt;= v &lt; hi)
    bar = "#" * int(cnt / TRIALS * 120)
    hi_lbl = 1.0 if hi &gt; 1.0 else hi
    print(f"[{lo:5.1f}, {hi_lbl:4.1f}) : {cnt:4d} ({cnt / TRIALS * 100:5.2f}%) {bar}")</code></pre>
<div class="out">=== Part 1: Pure Python pearson_r vs statistics.correlation ===
pearson_r(x, y)            = 0.993672
statistics.correlation     = 0.993672
t0 = 19.7814, df = 5, two-sided P = 0.000006
=== Part 2: Monte Carlo (5,000 trials) when TRUE rho = 0 ===
n =  6 (df =  4): P(|r| &gt;= 0.60 by luck) = 21.04%
   Type I error (alpha=5%): correct t_(df=n-2) = 4.88% | wrong df=n-1 = 6.12% | wrong z=1.96 = 11.88%
n = 30 (df = 28): P(|r| &gt;= 0.60 by luck) =  0.06%
   Type I error (alpha=5%): correct t_(df=n-2) = 4.72% | wrong df=n-1 = 4.78% | wrong z=1.96 = 5.68%
=== Part 3: Distribution of sample r at n = 6 when true rho = 0 ===
[ -1.0, -0.8) :  137 ( 2.74%) ###
[ -0.8, -0.6) :  392 ( 7.84%) #########
[ -0.6, -0.4) :  540 (10.80%) ############
[ -0.4, -0.2) :  683 (13.66%) ################
[ -0.2,  0.0) :  775 (15.50%) ##################
[  0.0,  0.2) :  708 (14.16%) ################
[  0.2,  0.4) :  704 (14.08%) ################
[  0.4,  0.6) :  538 (10.76%) ############
[  0.6,  0.8) :  384 ( 7.68%) #########
[  0.8,  1.0) :  139 ( 2.78%) ###</div>
<p>Look at that histogram for <code>n = 6</code>: even when X and Y are 100% pure random noise, the distribution of sample <code>r</code> is super wide — over 5.5% of random draws hit <code>|r| ≥ 0.80</code>! That is exactly why you NEVER judge correlation by <code>r</code> alone without checking sample size <code>n</code> and running the <code>t<sub>0</sub></code> test.</p>

<h3>🎯 What the exam asks</h3>
<p>Reviewing actual MAS291 Progress Test and Final Exam papers, correlation questions cluster cleanly into five recurring patterns:</p>
<ul>
  <li><strong>Type A — Finding SS<sub>R</sub> or SS<sub>E</sub> from SS<sub>T</sub> and r:</strong> Gives total corrected sum of squares <code>SS<sub>T</sub></code> and correlation <code>r</code>, asks for <code>SS<sub>R</sub></code> (or <code>SS<sub>E</sub></code>). Always square <code>r</code> first!</li>
  <li><strong>Type B — Computing r directly from a small table of 4–6 pairs (x, y):</strong> Use the computational formulas for <code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, <code>S<sub>xy</sub></code> (or calculator STAT mode) and watch the sign of <code>S<sub>xy</sub></code>.</li>
  <li><strong>Type C — Finding critical values for testing H<sub>0</sub>: ρ = 0:</strong> Gives <code>n</code>, <code>r</code>, <code>α</code>, and four candidate t-table values; tests whether you remember BOTH <code>df = n − 2</code> AND <code>α/2</code> (for two-sided <code>H<sub>1</sub>: ρ ≠ 0</code>).</li>
  <li><strong>Type D — Computing test statistic t<sub>0</sub> for H<sub>0</sub>: ρ = 0:</strong> Gives <code>n</code> and <code>r</code>, asks for <code>t<sub>0</sub> = r·√(n − 2) / √(1 − r²)</code>.</li>
  <li><strong>Type E — Fast conceptual checks:</strong> What measures the strength of linear dependence (correlation), what <code>r = 1.0</code> or <code>r = −1.0</code> means, whether unit changes affect <code>r</code>, and why <code>r = 0</code> ≠ independence.</li>
</ul>

<p><strong>5 exam-style practice questions (all numbers verified by Python below):</strong></p>
<ol>
  <li><strong>Question 1 (Type A — SS<sub>R</sub> from SS<sub>T</sub> and r):</strong> In a simple linear regression study, the total corrected sum of squares is <code>SS<sub>T</sub> = 180,000</code> and the sample correlation coefficient is <code>r = −0.80</code>. What is the regression sum of squares <code>SS<sub>R</sub></code>?
    <br>A. 144,000 &nbsp;|&nbsp; B. 64,800 &nbsp;|&nbsp; <strong>C. 115,200</strong> &nbsp;|&nbsp; D. 36,000
    <br><em>Solution:</em> <code>R² = r² = (−0.80)² = 0.64</code> ⇒ <code>SS<sub>R</sub> = 0.64 × 180,000 = </code><strong>115,200</strong>.
    <br><em>Why the distractors are tempting:</em> A (<code>144,000</code>) forgets to square r (<code>0.80 × 180,000</code> — the #1 FE mistake!); B (<code>64,800</code>) computes <code>SS<sub>E</sub> = (1 − 0.64) × 180,000</code> instead of <code>SS<sub>R</sub></code>; D (<code>36,000</code>) computes <code>(1 − 0.80) × 180,000</code>.</li>
  <li><strong>Question 2 (Type B — Computing r from 5 pairs):</strong> Five measurements of <code>x</code> and <code>y</code> are: <code>x = [1, 2, 4, 5, 8]</code>, <code>y = [27, 22, 20, 14, 7]</code>. Compute the sample correlation coefficient <code>r</code> (to 4 decimal places).
    <br>A. 0.9823 &nbsp;|&nbsp; <strong>B. −0.9823</strong> &nbsp;|&nbsp; C. 0.9648 &nbsp;|&nbsp; D. −2.7667
    <br><em>Solution:</em> <code>Σx = 20</code>, <code>Σy = 90</code>, <code>Σx² = 110</code>, <code>Σy² = 1858</code>, <code>Σxy = 277</code>. Thus <code>S<sub>xx</sub> = 110 − 400/5 = 30</code>, <code>S<sub>yy</sub> = 1858 − 8100/5 = 238</code>, <code>S<sub>xy</sub> = 277 − 1800/5 = −83</code>. Hence <code>r = −83 / √(30 × 238) = −83 / √7140 = </code><strong>−0.9823</strong>.
    <br><em>Why the distractors are tempting:</em> A drops the minus sign; C gives <code>R² = r² = 0.9648</code> instead of <code>r</code>; D computes the slope <code>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = −2.7667</code> (impossible for <code>r</code> because <code>|r| ≤ 1</code>!).</li>
  <li><strong>Question 3 (Type C — Critical values for testing H<sub>0</sub>: ρ = 0):</strong> A random sample of <code>n = 25</code> observations yields <code>r = 0.58</code>. What are the critical values for testing <code>H<sub>0</sub>: ρ = 0</code> vs <code>H<sub>1</sub>: ρ ≠ 0</code> at <code>α = 0.02</code>? Given: <code>t<sub>0.01, 23</sub> = 2.500</code>, <code>t<sub>0.01, 24</sub> = 2.492</code>, <code>t<sub>0.02, 23</sub> = 2.177</code>, <code>t<sub>0.02, 24</sub> = 2.172</code>.
    <br>A. −2.492; 2.492 &nbsp;|&nbsp; B. −2.177; 2.177 &nbsp;|&nbsp; C. −2.172; 2.172 &nbsp;|&nbsp; <strong>D. −2.500; 2.500</strong>
    <br><em>Solution:</em> Two-sided test ⇒ halve α: <code>α/2 = 0.01</code>. Correlation test ⇒ <code>df = n − 2 = 25 − 2 = 23</code>. Critical values are <code>±t<sub>0.01, 23</sub> = </code><strong>−2.500; 2.500</strong>.
    <br><em>Why the distractors are tempting:</em> A uses <code>df = n − 1 = 24</code>; B forgets to divide α by 2; C makes BOTH errors at once!</li>
  <li><strong>Question 4 (Type D — Test statistic t<sub>0</sub>):</strong> A random sample of <code>n = 18</code> pairs gives <code>r = −0.60</code>. Find the test statistic <code>t<sub>0</sub></code> for testing <code>H<sub>0</sub>: ρ = 0</code>.
    <br><strong>A. −3.0000</strong> &nbsp;|&nbsp; B. 3.0000 &nbsp;|&nbsp; C. −3.0923 &nbsp;|&nbsp; D. −3.7500
    <br><em>Solution:</em> <code>df = 18 − 2 = 16</code>, <code>1 − r² = 1 − 0.36 = 0.64</code>, <code>√0.64 = 0.80</code>, <code>√16 = 4</code> ⇒ <code>t<sub>0</sub> = (−0.60 × 4) / 0.80 = </code><strong>−3.0000</strong>.
    <br><em>Why the distractors are tempting:</em> B drops the negative sign of r; C mistakenly plugs <code>√(n − 1) = √17</code> instead of <code>√(n − 2)</code>; D forgets the square root in the denominator (<code>−2.40 / 0.64 = −3.7500</code>).</li>
  <li><strong>Question 5 (Type E — Conceptual):</strong> Suppose two quantitative variables X and Y have sample correlation <code>r = −1.0</code>. Which statement is TRUE?
    <br>A. The best-fitting straight line is horizontal. &nbsp;|&nbsp; B. Changing X from hours to minutes will change r to −60.0. &nbsp;|&nbsp; <strong>C. All observed points fall exactly on a downward-sloping straight line.</strong> &nbsp;|&nbsp; D. X must be the direct physical cause of Y.
    <br><em>Solution:</em> <strong>C</strong> is exact. A is false (a horizontal line has slope 0 and constant y, not r = −1); B is false (r is unitless and always in [−1, 1]); D is false (correlation never proves causation).</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># 06-de-thi.py — Verify all 5 exam-style questions and every distractor</span>
import math
from tk import t_ppf

<span class="tok-comment"># Q1: SST = 180000, r = -0.80 -&gt; find SSR</span>
sst1, r1 = 180000.0, -0.80
ssr1 = (r1 ** 2) * sst1
sse1 = (1.0 - r1 ** 2) * sst1
print("=== Q1 (SSR from SST and r) ===")
print(f"Correct SSR = r^2 * SST = {ssr1:.2f}")
print(f"Distractors: |r|*SST = {abs(r1) * sst1:.2f} | SSE = {sse1:.2f} | (1-|r|)*SST = {(1.0 - abs(r1)) * sst1:.2f}")

<span class="tok-comment"># Q2: 5 data pairs with negative correlation</span>
x2 = [1, 2, 4, 5, 8]
y2 = [27, 22, 20, 14, 7]
n2 = len(x2)
sx2, sy2 = sum(x2), sum(y2)
sxx2 = sum(v * v for v in x2) - sx2 * sx2 / n2
syy2 = sum(v * v for v in y2) - sy2 * sy2 / n2
sxy2 = sum(a * b for a, b in zip(x2, y2)) - sx2 * sy2 / n2
r2 = sxy2 / math.sqrt(sxx2 * syy2)
print("=== Q2 (Compute r from 5 pairs) ===")
print(f"sum_x = {sx2}, sum_y = {sy2}, Sxx = {sxx2:.4f}, Syy = {syy2:.4f}, Sxy = {sxy2:.4f}")
print(f"Correct r = {r2:.4f}")
print(f"Distractors: +|r| = {abs(r2):.4f} | r^2 = {r2**2:.4f} | Sxy/Sxx (slope b1) = {sxy2 / sxx2:.4f}")

<span class="tok-comment"># Q3: Critical values for n = 25, alpha = 0.02, two-sided</span>
n3, alpha3 = 25, 0.02
t_ok = t_ppf(1.0 - alpha3 / 2.0, n3 - 2)
t_wrong_df = t_ppf(1.0 - alpha3 / 2.0, n3 - 1)
t_wrong_1side = t_ppf(1.0 - alpha3, n3 - 2)
t_wrong_both = t_ppf(1.0 - alpha3, n3 - 1)
print("=== Q3 (Critical values for H0: rho = 0 vs H1: rho != 0, n=25, alpha=0.02) ===")
print(f"Correct +/- t_(0.01, 23) = +/- {t_ok:.3f}")
print(f"Distractors: +/- t_(0.01, 24) = +/- {t_wrong_df:.3f} | +/- t_(0.02, 23) = +/- {t_wrong_1side:.3f} | +/- t_(0.02, 24) = +/- {t_wrong_both:.3f}")

<span class="tok-comment"># Q4: t0 for n = 18, r = -0.60</span>
n4, r4 = 18, -0.60
t0_4 = r4 * math.sqrt(n4 - 2) / math.sqrt(1.0 - r4 * r4)
print("=== Q4 (Test statistic t0 for H0: rho = 0, n=18, r=-0.60) ===")
print(f"Correct t0 = {t0_4:.4f}")
print(f"Distractors: +3.0000 = {abs(t0_4):.4f} | df=n-1 = {r4 * math.sqrt(n4 - 1) / math.sqrt(1.0 - r4 * r4):.4f} | no sqrt on (1-r^2) = {r4 * math.sqrt(n4 - 2) / (1.0 - r4 * r4):.4f}")

<span class="tok-comment"># Q5: Exact perfect negative linear relation</span>
x5 = [2, 4, 6, 8, 10]
y5 = [25 - 3 * v for v in x5]
mx5, my5 = sum(x5) / 5, sum(y5) / 5
sxx5 = sum((a - mx5) ** 2 for a in x5)
syy5 = sum((b - my5) ** 2 for b in y5)
sxy5 = sum((a - mx5) * (b - my5) for a, b in zip(x5, y5))
r5 = sxy5 / math.sqrt(sxx5 * syy5)
print("=== Q5 (Conceptual: perfect negative linear r = -1.0) ===")
print(f"y = 25 - 3x -&gt; r = {r5:.4f}")</code></pre>
<div class="out">=== Q1 (SSR from SST and r) ===
Correct SSR = r^2 * SST = 115200.00
Distractors: |r|*SST = 144000.00 | SSE = 64800.00 | (1-|r|)*SST = 36000.00
=== Q2 (Compute r from 5 pairs) ===
sum_x = 20, sum_y = 90, Sxx = 30.0000, Syy = 238.0000, Sxy = -83.0000
Correct r = -0.9823
Distractors: +|r| = 0.9823 | r^2 = 0.9648 | Sxy/Sxx (slope b1) = -2.7667
=== Q3 (Critical values for H0: rho = 0 vs H1: rho != 0, n=25, alpha=0.02) ===
Correct +/- t_(0.01, 23) = +/- 2.500
Distractors: +/- t_(0.01, 24) = +/- 2.492 | +/- t_(0.02, 23) = +/- 2.177 | +/- t_(0.02, 24) = +/- 2.172
=== Q4 (Test statistic t0 for H0: rho = 0, n=18, r=-0.60) ===
Correct t0 = -3.0000
Distractors: +3.0000 = 3.0000 | df=n-1 = -3.0923 | no sqrt on (1-r^2) = -3.7500
=== Q5 (Conceptual: perfect negative linear r = -1.0) ===
y = 25 - 3x -&gt; r = -1.0000</div>

<p><strong>Exam speed tricks &amp; instant sanity checks:</strong></p>
<ul>
  <li><strong>Range check:</strong> If your computed <code>r</code> is outside <code>[−1, +1]</code> (e.g., <code>1.24</code> or <code>−2.77</code>), you made an arithmetic slip — usually forgetting <code>√</code> or swapping <code>S<sub>xx</sub></code> into the denominator alone (giving slope <code>β̂<sub>1</sub></code> instead of <code>r</code>!).</li>
  <li><strong>Sign check:</strong> Eyeball the table first: as <code>x</code> goes up, does <code>y</code> go down? Immediately cross out all positive options for <code>r</code> and <code>t<sub>0</sub></code>!</li>
  <li><strong>Sum-of-squares check:</strong> <code>0 ≤ SS<sub>R</sub> ≤ SS<sub>T</sub></code> and <code>SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub></code>. And remember <code>r² &lt; |r|</code> whenever <code>0 &lt; |r| &lt; 1</code>, so <code>SS<sub>R</sub></code> is ALWAYS smaller than <code>|r| · SS<sub>T</sub></code>!</li>
  <li><strong>Degrees-of-freedom reflex:</strong> Every test in Chapter 10 (β<sub>1</sub>, β<sub>0</sub>, ANOVA residual, and ρ = 0) uses <strong>df = n − 2</strong>. Never pick <code>n − 1</code>!</li>
</ul>

<h3>How it is used at work</h3>
<p>When you monitor a Node.js + PostgreSQL backend in production — for example, on <strong>cuongthai.com (hypothetical 12-hour monitoring logs)</strong> — engineers routinely run quick correlation scans using PostgreSQL's built-in <code>SELECT CORR(active_users, cpu_pct) FROM hourly_metrics;</code>, Excel's <code>=CORREL(A2:A13, B2:B13)</code>, or Python's <code>statistics.correlation()</code>. Look at what happens across three realistic metric pairs in the same monitoring dashboard:</p>
<ul>
  <li><strong>Case A (Genuine linear load — Active users vs CPU %):</strong> <code>r = +0.9917</code>, <code>R² = 98.35%</code>, <code>t<sub>0</sub> = +24.42</code> (<code>P ≈ 0</code>). Clean linear scaling — safe for capacity planning within the observed load range.</li>
  <li><strong>Case B (Confounder trap — Dark-mode users vs raw 5xx errors):</strong> Raw counts give a shocking <code>r = +0.9985</code> (<code>t<sub>0</sub> = +57.33</code>, <code>P ≈ 0</code>)! A junior developer might panic and blame the Dark Mode CSS theme for crashing the server! Why did that happen? Because <strong>total traffic</strong> surges every evening — pulling BOTH dark-mode user counts AND raw 5xx counts up together! Once you normalise by traffic (<strong>dark-mode share vs 5xx error rate %</strong>), the correlation collapses to <code>r = +0.4837</code>, <code>P = 0.1111</code> (not statistically significant at α = 0.05). Dark Mode was completely innocent.</li>
  <li><strong>Case C (Nonlinear U-curve trap — Cache TTL vs p95 latency):</strong> Too short a cache TTL (5 min) causes constant cache misses (142 ms); 30 min hits the sweet spot (48 ms); too long (60 min) causes memory eviction and stale rebuild storms (146 ms). Yet Pearson's <code>r = +0.0634</code> (<code>P = 0.8449</code>) blindly reports "no linear correlation"! Anyone relying on <code>r</code> without plotting would miss a 3× latency win.</li>
</ul>
<div class="note-ct">Takeaway for your OJT and real backend work on cuongthai.com: compute <code>CORR()</code> in SQL or Python to flag leads fast, then ALWAYS (1) plot the scatter chart to check for curves/outliers and (2) ask "what hidden traffic/time confounder could be moving both numbers?" before touching production code.</div>
<pre><code class="language-python"><span class="tok-comment"># 07-cong-ty-cuongthai.py — Hypothetical cuongthai.com monitoring logs: linear vs confounder vs U-curve</span>
import math
from tk import t_cdf

def corr_stats(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((a - mx) ** 2 for a in xs)
    syy = sum((b - my) ** 2 for b in ys)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    r = sxy / math.sqrt(sxx * syy)
    t0 = r * math.sqrt(n - 2) / math.sqrt(1.0 - r * r)
    p = 2.0 * (1.0 - t_cdf(abs(t0), n - 2))
    return r, r * r, t0, p

active_users =    [40, 55, 70, 95, 110, 85, 90, 125, 145, 170, 195, 220]
cpu_pct =         [19, 21, 29, 32,  41, 30, 35,  42,  52,  54,  66,  69]

total_req =       [400, 550, 700, 950, 1100, 850, 900, 1250, 1450, 1700, 1950, 2200]
dark_mode_users = [ 24,  34,  41,  58,   64,  52,  55,   74,   88,  102,  119,  132]
raw_5xx_errors =  [  4,   6,   7,   9,   11,   9,   9,   12,   15,   17,   20,   22]
dark_mode_share = [d / u for d, u in zip(dark_mode_users, active_users)]
err_rate_pct =    [e / q * 100.0 for e, q in zip(raw_5xx_errors, total_req)]

cache_ttl = [  5,  10,  15,  20,  25,  30,  35,  40,  45,  50,  55,  60]
p95_ms =    [142, 110,  84,  65,  52,  48,  49,  56,  70,  90, 116, 146]

r_a, r2_a, t_a, p_a = corr_stats(active_users, cpu_pct)
r_b_raw, r2_b_raw, t_b_raw, p_b_raw = corr_stats(dark_mode_users, raw_5xx_errors)
r_b_rate, r2_b_rate, t_b_rate, p_b_rate = corr_stats(dark_mode_share, err_rate_pct)
r_c, r2_c, t_c, p_c = corr_stats(cache_ttl, p95_ms)

print("=== Hypothetical cuongthai.com monitoring logs (n = 12) ===")
print(f"Case A (Users vs CPU %):             r = {r_a:+.4f}, R^2 = {r2_a:.4f}, t0 = {t_a:+.4f}, P = {p_a:.6f}")
print(f"Case B1 (Dark users vs raw 5xx):     r = {r_b_raw:+.4f}, R^2 = {r2_b_raw:.4f}, t0 = {t_b_raw:+.4f}, P = {p_b_raw:.6f}")
print(f"Case B2 (Dark share vs 5xx rate %):  r = {r_b_rate:+.4f}, R^2 = {r2_b_rate:.4f}, t0 = {t_b_rate:+.4f}, P = {p_b_rate:.4f}")
print(f"Case C (Cache TTL vs p95 U-curve):   r = {r_c:+.4f}, R^2 = {r2_c:.4f}, t0 = {t_c:+.4f}, P = {p_c:.4f}")</code></pre>
<div class="out">=== Hypothetical cuongthai.com monitoring logs (n = 12) ===
Case A (Users vs CPU %):             r = +0.9917, R^2 = 0.9835, t0 = +24.4248, P = 0.000000
Case B1 (Dark users vs raw 5xx):     r = +0.9985, R^2 = 0.9970, t0 = +57.3334, P = 0.000000
Case B2 (Dark share vs 5xx rate %):  r = +0.4837, R^2 = 0.2340, t0 = +1.7477, P = 0.1111
Case C (Cache TTL vs p95 U-curve):   r = +0.0634, R^2 = 0.0040, t0 = +0.2008, P = 0.8449</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Our analytics dashboard shows r = 0.92 between using Feature X and customer retention. Should we make Feature X mandatory?"</strong>
    <br><em>Crisp answer:</em> Not yet! Correlation does not prove causation. Two checks come first: (a) inspect the scatter plot for outliers or nonlinearity (Anscombe's Quartet), and (b) look for confounders or selection bias (e.g., power users who are already loyal are the ones discovering Feature X). To confirm causation, run a randomised A/B test (or causal analysis controlling for confounders).</li>
  <li><strong>"If the Pearson correlation between X and Y is r = 0, does that mean X and Y are independent?"</strong>
    <br><em>Crisp answer:</em> No. Pearson's <code>r</code> only detects <em>linear</em> trends. A strong symmetric nonlinear relationship — such as <code>Y = X²</code> on symmetric <code>X</code> or a U-shaped cache TTL vs latency curve — yields <code>r ≈ 0</code> even though X strongly determines Y. Independence implies <code>ρ = 0</code>, not the reverse (unless (X, Y) is bivariate normal).</li>
  <li><strong>"How are Pearson's r, regression slope β̂<sub>1</sub>, and R² related — and what changes if we convert X from seconds to milliseconds?"</strong>
    <br><em>Crisp answer:</em> <code>β̂<sub>1</sub> = r · (s<sub>y</sub> / s<sub>x</sub>)</code> and in simple linear regression <code>R² = r²</code>. Multiplying X by 1,000 divides <code>β̂<sub>1</sub></code> by 1,000 (because slope carries units of y/x), while <code>r</code> and <code>R²</code> are unitless and remain completely unchanged.</li>
</ol>

<h3>★ Beyond the syllabus (not tested in MAS291)</h3>
<p><em>Note: The three topics below are outside the core MAS291 exam scope (item 1 appears as an advanced sub-section in Montgomery 11.8 for nonzero ρ<sub>0</sub>, while items 2–3 are beyond Montgomery Ch11). Read them to deepen intuition for projects and interviews.</em></p>
<ul>
  <li><strong>Testing H<sub>0</sub>: ρ = ρ<sub>0</sub> (when ρ<sub>0</sub> ≠ 0) and Confidence Interval for ρ (Fisher's Z-transformation, Montgomery 11.8):</strong> When <code>ρ ≠ 0</code>, the distribution of sample <code>r</code> becomes skewed (squeezed against ±1), so the simple t-formula no longer applies. R. A. Fisher showed that transforming <code>r</code> via <code>arctanh(r) = (1/2) · ln((1 + r) / (1 − r))</code> produces an approximately normal variable with mean <code>arctanh(ρ)</code> and variance <code>1 / (n − 3)</code>, giving test statistic <code>Z<sub>0</sub> = [arctanh(r) − arctanh(ρ<sub>0</sub>)] · √(n − 3)</code> (for large n).</li>
  <li><strong>Spearman rank correlation (r<sub>s</sub>):</strong> Instead of raw values, replace every x<sub>i</sub> and y<sub>i</sub> by its rank (1, 2, …, n) and compute Pearson's r on the ranks. Spearman's <code>r<sub>s</sub></code> captures any <em>monotone</em> relationship (even exponential or logarithmic curves) and shrugs off extreme outliers like Anscombe Dataset III! In Python 3.12+, run <code>statistics.correlation(x, y, method='ranked')</code>.</li>
  <li><strong>Geometric view — Cosine similarity in ML:</strong> Centring X and Y into zero-mean vectors turns Pearson's <code>r</code> into the exact cosine similarity between those vectors — the same dot-product geometry powering vector search and embeddings in <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-2-3-tich-vo-huong">Math for ML 2.3</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Scenario (hypothetical cuongthai.com data):</strong> Seven students report the number of timed quizzes taken on <code>/exam</code> (<code>x = [1, 2, 3, 4, 5, 6, 7]</code>) and their MAS291 final exam score out of 10 (<code>y = [4.0, 5.2, 5.0, 6.4, 6.6, 8.0, 8.2]</code>).</p>
  <ol>
    <li><strong>By hand first:</strong> Compute <code>x̄</code>, <code>ȳ</code>, <code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, and <code>S<sub>xy</sub></code> (hint: <code>x̄ = 4</code> makes deviations <code>x<sub>i</sub> − x̄</code> super clean: <code>−3, −2, −1, 0, 1, 2, 3</code>!).</li>
    <li>Compute Pearson's <code>r</code>, <code>R²</code>, <code>SS<sub>R</sub></code>, and <code>SS<sub>E</sub></code> to 4 decimal places.</li>
    <li>Test <code>H<sub>0</sub>: ρ = 0</code> vs <code>H<sub>1</sub>: ρ &gt; 0</code> (right-tailed!) at <code>α = 0.05</code>: state <code>df = n − 2</code>, look up <code>t<sub>0.05, 5</sub></code>, compute <code>t<sub>0</sub></code>, and write a plain-English conclusion (remember: do NOT claim causation!).</li>
    <li>Save and run the verification script below to check every intermediate value and notice the rounding tip when <code>|r|</code> is close to 1.</li>
  </ol>
  <p><strong>Done when:</strong> Your hand calculations match <code>S<sub>xx</sub> = 28.0000</code>, <code>S<sub>yy</sub> = 14.7200</code>, <code>S<sub>xy</sub> = 19.8000</code>, <code>r = 0.9753</code>, <code>R² = 0.9512</code>, <code>SS<sub>R</sub> = 14.0014</code>, <code>SS<sub>E</sub> = 0.7186</code>, <code>t<sub>0</sub> = 9.8704</code> (if you plug rounded <code>r = 0.9753</code> directly into <code>1 − r²</code>, you will get <code>9.8732</code> — a good reminder to keep full calculator precision whenever <code>|r|</code> is close to 1!), <code>t<sub>0.05, 5</sub> = 2.0150</code>, and decision <strong>Reject H<sub>0</sub></strong>.</p>
</div>
<pre><code class="language-python"><span class="tok-comment"># 08-thuc-hanh.py — Practice verification script (n = 7)</span>
import math
import statistics
from tk import t_cdf, t_ppf

x = [1, 2, 3, 4, 5, 6, 7]
y = [4.0, 5.2, 5.0, 6.4, 6.6, 8.0, 8.2]
n = len(x)
df = n - 2

mx, my = sum(x) / n, sum(y) / n
sxx = sum((a - mx) ** 2 for a in x)
syy = sum((b - my) ** 2 for b in y)
sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))

r = sxy / math.sqrt(sxx * syy)
r_std = statistics.correlation(x, y)
r_sq = r ** 2
ss_r = r_sq * syy
ss_e = syy - ss_r
t0 = r * math.sqrt(df) / math.sqrt(1.0 - r_sq)
t_crit_1side = t_ppf(0.95, df)
p_1side = 1.0 - t_cdf(t0, df)

print(f"n = {n}, df = {df}, x_bar = {mx:.4f}, y_bar = {my:.4f}")
print(f"Sxx = {sxx:.4f}, Syy = {syy:.4f}, Sxy = {sxy:.4f}")
print(f"r (manual) = {r:.4f}, r (stdlib) = {r_std:.4f}")
print(f"R^2 = {r_sq:.4f} ({r_sq * 100:.2f}%)")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}")
print(f"H0: rho = 0 vs H1: rho &gt; 0 (alpha = 0.05): t0 = {t0:.4f}, t_(0.05, 5) = {t_crit_1side:.4f}, P = {p_1side:.4f}")
print(f"Decision: {'Reject H0' if t0 &gt; t_crit_1side else 'Fail to reject H0'}")</code></pre>
<div class="out">n = 7, df = 5, x_bar = 4.0000, y_bar = 6.2000
Sxx = 28.0000, Syy = 14.7200, Sxy = 19.8000
r (manual) = 0.9753, r (stdlib) = 0.9753
R^2 = 0.9512 (95.12%)
SSR = 14.0014, SSE = 0.7186
H0: rho = 0 vs H1: rho &gt; 0 (alpha = 0.05): t0 = 9.8704, t_(0.05, 5) = 2.0150, P = 0.0001
Decision: Reject H0</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pearson correlation coefficient — r</span><span class="v">Unitless sample measure in [−1, +1] of linear strength and direction: r = S<sub>xy</sub> / √(S<sub>xx</sub>·S<sub>yy</sub>).</span></div>
  <div class="kv"><span class="k">Population correlation — ρ</span><span class="v">Unknown true linear correlation between random variables X and Y in the population, estimated by r.</span></div>
  <div class="kv"><span class="k">Coefficient of determination — R² = r²</span><span class="v">Proportion of Y's total variation explained by the simple linear regression line: R² = SS<sub>R</sub> / SS<sub>T</sub> = r².</span></div>
  <div class="kv"><span class="k">Bivariate normal distribution</span><span class="v">Joint normal model for (X, Y) assumed when running the t-test for H<sub>0</sub>: ρ = 0.</span></div>
  <div class="kv"><span class="k">Correlation t-test — t<sub>0</sub></span><span class="v">t<sub>0</sub> = r·√(n − 2) / √(1 − r²) with df = n − 2; algebraically identical to the regression slope test H<sub>0</sub>: β<sub>1</sub> = 0.</span></div>
  <div class="kv"><span class="k">Confounding / lurking variable</span><span class="v">Hidden third variable driving both X and Y, creating a strong correlation without any causal link between X and Y.</span></div>
  <div class="kv"><span class="k">Anscombe's Quartet (1973)</span><span class="v">Four classic 11-point datasets sharing identical r ≈ 0.816 and regression line despite completely different scatter shapes.</span></div>
  <div class="kv"><span class="k">Spurious correlation</span><span class="v">Misleadingly high r caused by coincidence, small sample size, or shared time trends rather than a genuine link.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Pearson's r (Montgomery 11.8):</strong> <code>r = S<sub>xy</sub> / √(S<sub>xx</sub>·S<sub>yy</sub>) ∈ [−1, +1]</code> is unitless, symmetric (<code>r(x, y) = r(y, x)</code>), and invariant to positive unit rescaling.</li>
  <li><strong>Exact links to regression:</strong> <code>β̂<sub>1</sub> = r · (s<sub>y</sub> / s<sub>x</sub>)</code> (so <strong>sign(r) = sign(β̂<sub>1</sub>)</strong> always) and <strong>R² = r²</strong> (so <code>SS<sub>R</sub> = r²·SS<sub>T</sub></code> and <code>SS<sub>E</sub> = (1 − r²)·SS<sub>T</sub></code>). When converting R² back to r, always copy the sign of <code>β̂<sub>1</sub></code>!</li>
  <li><strong>Correlation ≠ Causation:</strong> High <code>|r|</code> can come from a hidden confounder, reverse causation, or shared time trends — never claim X causes Y from observational correlation alone.</li>
  <li><strong>r only sees straight lines (Anscombe 1973):</strong> Always plot a scatter chart first — four wildly different patterns can share <code>r = 0.816</code>, while exact curves like <code>y = x²</code> give <code>r = 0</code>!</li>
  <li><strong>Testing H<sub>0</sub>: ρ = 0:</strong> Compute <code>t<sub>0</sub> = r·√(n − 2) / √(1 − r²)</code> with <strong>df = n − 2</strong> (never n − 1!) and halve α for two-sided <code>H<sub>1</sub>: ρ ≠ 0</code>. It matches the slope t-test from Lesson 10.5 to the last digit.</li>
  <li><strong>Next step:</strong> Put all of Chapter 10 together — least squares, σ̂², ANOVA, t-tests, and correlation — in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-7-lab">Lesson 10.7 (Chapter 10 Exercises &amp; Project Milestone 9)</a>.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Engineering reference covering correlation analysis, scatter-plot diagnostics, and linear regression equivalence.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Free textbook — Chapter 12 walks through computing Pearson's r, R², and testing the significance of the correlation coefficient.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 standard library — statistics.correlation</span><span class="lc-sub">Official documentation for built-in Pearson (and ranked Spearman) correlation in Python's standard library.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Anscombe%27s_quartet" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Anscombe's quartet (1973) — Wikipedia</span><span class="lc-sub">Full background and plots of Francis Anscombe's four famous datasets proving why you must visualise data before trusting r.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-4-hai-bien">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Two variables &amp; Simpson's Paradox (Statistics &amp; Data Science 2.4)</span><span class="lc-sub">See how confounders can even flip the sign of a correlation when groups are combined.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Beyond "correlation ≠ causation" (Statistics &amp; Data Science 9.1)</span><span class="lc-sub">Learn the potential-outcomes framework and how data scientists actually estimate causal effects.</span></span>
</a>
<a class="link-card" href="/courses/machine-learning/learn?lessonSlug=ml-2-3-tuong-quan">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Related: Correlation vs causation in ML (Machine Learning 2.3)</span><span class="lc-sub">Why predictive models still fail when deployed if they rely on spurious correlations.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practise real MAS291 PT &amp; FE papers</span><span class="lc-sub">Timed practice with real exam questions on computing r, SS<sub>R</sub> = r²·SS<sub>T</sub>, and critical values for H<sub>0</sub>: ρ = 0.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 10 · Bài 10.6 · Montgomery mục 11.8 — Tương quan, R² và kiểm định ρ = 0</span>
<h2>Hai biến bám sát đường thẳng tới mức nào? Hệ số tương quan r, R² = r², bộ tứ Anscombe và kiểm định ρ = 0</h2>
<p class="lead">Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Bài 10.3</a> bạn đã khớp một đường thẳng, ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Bài 10.4</a> bạn đã đo độ khớp bằng R², và ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">Bài 10.5</a> bạn đã kiểm định xem hệ số góc β<sub>1</sub> có thật sự khác 0 không. Bài này khép lại Chương 10 bằng câu hỏi song hành đối xứng: <strong>mối liên hệ tuyến tính giữa hai biến ngẫu nhiên X và Y mạnh đến đâu và theo chiều nào, khi nào con số đó đánh lừa bạn, và hệ số tương quan mẫu r có thật sự khác 0 hay chỉ do ăn may?</strong> Bài này ứng với <strong>Montgomery &amp; Runger mục 11.8</strong> — <strong>FLM buổi 55–56 (CLO9)</strong>. Muốn xem nhanh video tóm tắt trước hoặc sau khi đọc, bạn có thể ghé lại <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hoi-quy">Bài 10.1</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-suy-luan-hoi-quy">Bài 10.2</a>.</p>

<h3>0. Đọc ký hiệu và từ khoá đề thi trước khi vào bài</h3>
<p>Phần tương quan dùng lại <strong>y hệt</strong> ba tổng <code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, <code>S<sub>xy</sub></code> bạn đã quen tay ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Bài 10.3</a> và cắm thẳng vào kiểm định Student t với <strong>df = n − 2</strong> ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">Bài 10.5</a>. Nắm chắc cách đọc từng ký hiệu và từ khoá tiếng Anh báo hiệu dạng đề:</p>
<table>
  <thead>
    <tr><th>Ký hiệu / Từ khoá đề tiếng Anh</th><th>Cách đọc thành lời</th><th>Báo hiệu dạng bài nào trong PT / FE MAS291</th></tr>
  </thead>
  <tbody>
    <tr><td><code>r</code></td><td>"e-rờ" — sample correlation coefficient (hệ số tương quan mẫu Pearson)</td><td>Con số không đơn vị nằm trong <strong>[−1, +1]</strong> đo chiều và độ chặt của quan hệ <em>tuyến tính</em> trong mẫu: <code>r = S<sub>xy</sub> / √(S<sub>xx</sub> · S<sub>yy</sub>)</code>.</td></tr>
    <tr><td><code>ρ</code></td><td>"rô" (chữ Hy Lạp — population correlation, tương quan tổng thể)</td><td>Hệ số tương quan tuyến tính <strong>thật</strong> chưa biết giữa hai biến ngẫu nhiên X và Y trên toàn tổng thể. Ta dùng <code>r</code> từ mẫu để ước lượng <code>ρ</code>.</td></tr>
    <tr><td><code>R² = r²</code></td><td>"e-rờ lớn bình phương bằng e-rờ nhỏ bình phương" (coefficient of determination — hệ số xác định)</td><td>Trong hồi quy tuyến tính đơn, bình phương <code>r</code> ra đúng <code>R² = SS<sub>R</sub> / SS<sub>T</sub></code>, tỷ lệ biến thiên của Y được đường thẳng giải thích. Luôn nằm trong <strong>[0, 1]</strong>.</td></tr>
    <tr><td><code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, <code>S<sub>xy</sub></code></td><td>"ét ích-ích", "ét y-y", "ét ích-y" (tổng bình phương / tích hiệu chỉnh; Σ đọc là xích-ma, nghĩa là cộng hết lại)</td><td><code>S<sub>xx</sub> = Σx<sub>i</sub>² − (Σx<sub>i</sub>)²/n</code>, <code>S<sub>yy</sub> = Σy<sub>i</sub>² − (Σy<sub>i</sub>)²/n</code>, <code>S<sub>xy</sub> = Σx<sub>i</sub>y<sub>i</sub> − (Σx<sub>i</sub>)(Σy<sub>i</sub>)/n</code>. Luôn có <code>S<sub>xx</sub> ≥ 0</code> và <code>S<sub>yy</sub> ≥ 0</code>, còn <code>S<sub>xy</sub></code> có thể âm!</td></tr>
    <tr><td><code>"strength of a linear dependence"</code> (độ mạnh của phụ thuộc tuyến tính)</td><td>Từ khoá câu hỏi khái niệm</td><td>Đáp án thẳng là <strong>the correlation (tương quan r hoặc ρ)</strong> — KHÔNG phải slope β̂<sub>1</sub> (phụ thuộc đơn vị) và KHÔNG phải intercept β̂<sub>0</sub>.</td></tr>
    <tr><td><code>"total corrected sum of squares"</code> &amp; <code>"regression sum of squares"</code></td><td><code>SS<sub>T</sub></code> (= S<sub>yy</sub>) và <code>SS<sub>R</sub></code></td><td>Đề cho <code>SS<sub>T</sub></code> và <code>r</code>: nhớ BÌNH PHƯƠNG r trước rồi mới nhân: <strong>SS<sub>R</sub> = r² · SS<sub>T</sub></strong> và <strong>SS<sub>E</sub> = (1 − r²) · SS<sub>T</sub></strong>. Tuyệt đối không nhân thẳng với r!</td></tr>
    <tr><td><code>"test H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0"</code> (kiểm định tương quan bằng 0)</td><td>Kiểm định xem tương quan tổng thể có khác 0 không</td><td>Dùng <code>t<sub>0</sub> = r · √(n − 2) / √(1 − r²)</code> với <strong>df = n − 2</strong>. Giá trị tới hạn hai phía là <code>±t<sub>α/2, n−2</sub></code> (không dùng n − 1, không quên chia đôi α!).</td></tr>
  </tbody>
</table>

<h3>1. Hệ số tương quan r: trực giác, công thức và mối nối chặt với β̂<sub>1</sub> và R² (Montgomery 11.8)</h3>
<p>Giả sử bạn ghi lại số giờ luyện đề <code>x</code> và điểm thi thử <code>y</code> của 6 sinh viên. Hệ số góc <code>β̂<sub>1</sub></code> cho biết "tăng thêm bao nhiêu điểm cho mỗi giờ học thêm" — rất có ích, <em>nhưng</em> độ lớn của nó thay đổi xoành xoạch nếu bạn đổi đơn vị giờ sang phút (<code>β̂<sub>1</sub></code> tụt đi 60 lần!). Chỉ nhìn con số <code>β̂<sub>1</sub> = 0.009</code>, bạn không thể biết các điểm dữ liệu bám chặt vào đường thẳng hay tản mác lung tung.</p>
<p><strong>Trực giác (nhân hai điểm chuẩn hoá z-score):</strong> Làm sao đo độ bám sát đường thẳng trên một thang đo <em>không phụ thuộc đơn vị</em> từ −1 tới +1? Hãy chuẩn hoá cả hai biến về z-score (từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d4-7-chuan-di-sau">Bài 4.7</a>): <code>z<sub>x,i</sub> = (x<sub>i</sub> − x̄) / s<sub>x</sub></code> và <code>z<sub>y,i</sub> = (y<sub>i</sub> − ȳ) / s<sub>y</sub></code>. Giờ nhân từng cặp <code>z<sub>x,i</sub> · z<sub>y,i</sub></code>:</p>
<ul>
  <li>Nếu một điểm <strong>cao hơn trung bình ở cả hai biến</strong> (+ nhân + = +) hoặc <strong>thấp hơn trung bình ở cả hai</strong> (− nhân − = +), tích mang dấu <strong>dương</strong>.</li>
  <li>Nếu một điểm <strong>cao ở biến này mà thấp ở biến kia</strong> (+ nhân − = −), tích mang dấu <strong>âm</strong>.</li>
  <li>Lấy trung bình các tích đó (chia cho n − 1 giống phương sai mẫu ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d5-3-tom-tat-so">Bài 5.3</a>): <code>r = (1 / (n − 1)) · Σ z<sub>x,i</sub> · z<sub>y,i</sub></code>.</li>
</ul>
<p>Vì chia cho <code>s<sub>x</sub></code> và <code>s<sub>y</sub></code> đã triệt tiêu mọi đơn vị đo (giờ, ms, VNĐ, kg), <code>r</code> hoàn toàn không có đơn vị. Rút gọn đại số, thừa số <code>(n − 1)</code> ở tử và mẫu triệt tiêu gọn gàng, ra đúng công thức tính tay trong Montgomery:</p>

<div class="formula">
  <span class="lbl">Hệ số tương quan mẫu — Pearson's r (Montgomery 11.8)</span>
  r = S<sub>xy</sub> / √(S<sub>xx</sub> · S<sub>yy</sub>) = Σ(x<sub>i</sub> − x̄)(y<sub>i</sub> − ȳ) / √[ Σ(x<sub>i</sub> − x̄)² · Σ(y<sub>i</sub> − ȳ)² ]<br>
  với S<sub>xx</sub> = Σx<sub>i</sub>² − (Σx<sub>i</sub>)²/n     ·     S<sub>yy</sub> = Σy<sub>i</sub>² − (Σy<sub>i</sub>)²/n     ·     S<sub>xy</sub> = Σx<sub>i</sub>y<sub>i</sub> − (Σx<sub>i</sub>)(Σy<sub>i</sub>)/n
</div>

<div class="kv-grid">
  <div class="kv"><span class="k">r</span><span class="v">Hệ số tương quan mẫu Pearson; luôn thoả mãn −1 ≤ r ≤ +1.</span></div>
  <div class="kv"><span class="k">S<sub>xy</sub></span><span class="v">Tổng tích chéo độ lệch. Quyết định hoàn toàn <strong>dấu</strong> của r (và của β̂<sub>1</sub>).</span></div>
  <div class="kv"><span class="k">S<sub>xx</sub>, S<sub>yy</sub></span><span class="v">Tổng bình phương hiệu chỉnh của x và y (luôn dương chặt khi x và y không phải hằng số).</span></div>
  <div class="kv"><span class="k">n</span><span class="v">Số cặp quan sát (x<sub>i</sub>, y<sub>i</sub>). Cần n ≥ 2 để tính r, và n ≥ 3 để kiểm định ρ = 0.</span></div>
</div>

<p><strong>Điều kiện áp dụng và 5 tính chất cốt lõi của r:</strong></p>
<ol>
  <li><strong>Bị chặn trong [−1, +1]:</strong> Đảm bảo bởi bất đẳng thức Cauchy–Schwarz. Về mặt hình học, nếu xem hai danh sách độ lệch <code>(x<sub>i</sub> − x̄)</code> và <code>(y<sub>i</sub> − ȳ)</code> như hai vector, thì <code>r</code> chính là <code>cos(θ)</code> — cosin góc giữa hai vector đó! (Muốn đào sâu hình học vector này, xem <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-2-3-tich-vo-huong">Math for ML — Bài 2.3: Tích vô hướng, độ dài và góc</a>.)</li>
  <li><strong>Đối xứng:</strong> <code>r(x, y) = r(y, x)</code>. Đổi vai trò X và Y cho nhau thì <code>r</code> giữ nguyên (trong khi đổi X và Y sẽ làm thay đổi phương trình đường hồi quy!).</li>
  <li><strong>Bất biến khi đổi đơn vị dương:</strong> Thay <code>x</code> bằng <code>a·x + b</code> và <code>y</code> bằng <code>c·y + d</code> (với <code>a &gt; 0, c &gt; 0</code>) thì <code>r</code> <strong>KHÔNG ĐỔI 100%</strong>. Đổi °C sang °F hay mili-giây sang giây không làm r nhúc nhích một chữ số nào. (Nếu đúng một trong hai hệ số <code>a</code> hoặc <code>c</code> âm, <code>r</code> chỉ đổi dấu.)</li>
  <li><strong>Hai giá trị biên cực hạn:</strong> <code>r = +1.0</code> nghĩa là MỌI điểm nằm <em>khít tuyệt đối</em> trên một đường thẳng dốc lên (quan hệ tuyến tính dương hoàn hảo); <code>r = −1.0</code> nghĩa là MỌI điểm nằm <em>khít tuyệt đối</em> trên một đường thẳng dốc xuống (quan hệ tuyến tính âm hoàn hảo). Chú ý một câu bẫy thật trong đề FE: <strong>r = +1.0 KHÔNG có nghĩa đường thẳng nằm ngang</strong> — đường nằm ngang có hệ số góc 0 và <code>S<sub>yy</sub> = 0</code> (y là hằng số nên r không xác định!).</li>
  <li><strong>Chỉ dùng cho cặp biến số định lượng &amp; quan hệ tuyến tính:</strong> Cả X và Y phải là biến số, và r CHỈ đo độ bám theo đường thẳng.</li>
</ol>

<table>
  <thead>
    <tr><th>Giá trị của r</th><th>Hình dạng đám mây điểm (scatter plot)</th><th>Ý nghĩa bằng lời</th></tr>
  </thead>
  <tbody>
    <tr><td><code>r = +1.0</code></td><td>Mọi điểm nằm khít trên một đường dốc lên (β̂<sub>1</sub> &gt; 0)</td><td>Quan hệ tuyến tính dương hoàn hảo (phần dư = 0, R² = 1).</td></tr>
    <tr><td><code>0.7 ≤ r &lt; 1.0</code></td><td>Đám mây gọn, hướng lên rõ</td><td>Tương quan tuyến tính dương mạnh (x tăng thì y có xu hướng tăng).</td></tr>
    <tr><td><code>r ≈ 0</code></td><td>Đám mây tròn loang lổ — HOẶC đường cong đối xứng kiểu chữ U!</td><td>Không có quan hệ <em>tuyến tính</em> (vẫn phải vẽ biểu đồ kiểm đường cong!).</td></tr>
    <tr><td><code>−1.0 &lt; r ≤ −0.7</code></td><td>Đám mây gọn, hướng xuống rõ</td><td>Tương quan tuyến tính âm mạnh (x tăng thì y có xu hướng giảm).</td></tr>
    <tr><td><code>r = −1.0</code></td><td>Mọi điểm nằm khít trên một đường dốc xuống (β̂<sub>1</sub> &lt; 0)</td><td>Quan hệ tuyến tính âm hoàn hảo (phần dư = 0, R² = 1).</td></tr>
  </tbody>
</table>

<p><strong>Hai cây cầu đại số vàng nối r, β̂<sub>1</sub> và R²:</strong></p>
<div class="formula">
  <span class="lbl">Cầu nối 1 — Dấu và tỉ lệ giữa hệ số góc β̂<sub>1</sub> và r (Montgomery 11.8)</span>
  β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = r · √(S<sub>yy</sub> / S<sub>xx</sub>) = r · (s<sub>y</sub> / s<sub>x</sub>)<br>
  Suy ra: dấu(r) = dấu(β̂<sub>1</sub>) = dấu(S<sub>xy</sub>)     (luôn trùng nhau 100%!)
</div>
<div class="formula">
  <span class="lbl">Cầu nối 2 — Đẳng thức chính xác R² = r² trong hồi quy tuyến tính đơn (Montgomery 11.8)</span>
  R² = SS<sub>R</sub> / SS<sub>T</sub> = (β̂<sub>1</sub> · S<sub>xy</sub>) / S<sub>yy</sub> = (S<sub>xy</sub>² / S<sub>xx</sub>) / S<sub>yy</sub> = [ S<sub>xy</sub> / √(S<sub>xx</sub> · S<sub>yy</sub>) ]² = r²<br>
  Hệ quả cực hay vào đề: SS<sub>R</sub> = r² · SS<sub>T</sub>     và     SS<sub>E</sub> = (1 − r²) · SS<sub>T</sub>
</div>

<p>Dừng lại 5 giây nhìn Cầu nối 2: trong hồi quy tuyến tính đơn (1 biến giải thích x), hệ số xác định <code>R²</code> bạn học ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">Bài 10.4</a> đúng bằng bình phương hệ số tương quan <code>r</code>. Nếu <code>r = −0.80</code> thì <code>R² = (−0.80)² = 0.64</code>, tức đường thẳng giải thích được <strong>64%</strong> biến thiên của Y (<code>SS<sub>R</sub> = 0.64 · SS<sub>T</sub></code>) và còn lại <strong>36%</strong> chưa giải thích được (<code>SS<sub>E</sub> = 0.36 · SS<sub>T</sub></code>). <em>Lưu ý phạm vi:</em> <code>R² = r²</code> chỉ đúng trong hồi quy tuyến tính <strong>đơn</strong> (1 biến x); sang hồi quy bội (nhiều biến x, ngoài MAS291), <code>R²</code> là bình phương tương quan giữa <code>y</code> và <code>ŷ</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">β̂<sub>1</sub> (Hệ số góc)</span><span class="lz-v">Đo <strong>tốc độ thay đổi</strong> (đơn vị y trên 1 đơn vị x). Miền: (−∞, +∞). Đổi khi đổi đơn vị x hoặc y. Dấu = dấu(S<sub>xy</sub>).</span></div>
  <div class="lz-layer"><span class="lz-k">r (Tương quan)</span><span class="lz-v">Đo <strong>chiều + độ bám</strong> quanh đường thẳng. Không đơn vị. Miền: [−1, +1]. Bất biến khi đổi đơn vị dương. Dấu = dấu(β̂<sub>1</sub>).</span></div>
  <div class="lz-layer"><span class="lz-k">R² = r² (Xác định)</span><span class="lz-v">Đo <strong>tỷ lệ biến thiên của Y được giải thích</strong> bởi đường thẳng. Không đơn vị. Miền: [0, 1]. Luôn ≥ 0 — mất dấu +/−!</span></div>
</div>

<p><strong>Liên tưởng đời thường (ký túc xá FPTU &amp; cuongthai.com — số giả định):</strong> Hình dung bạn đo xem thời gian phản hồi API tăng thế nào theo kích thước gói dữ liệu gửi lên. Dù team bạn ghi kích thước bằng <strong>byte</strong> hay <strong>kilobyte</strong>, hệ số góc <code>β̂<sub>1</sub></code> nhảy vọt 1,024 lần — nhưng độ bám sát đường thẳng của các điểm đo chẳng hề thay đổi chút nào, nên <code>r</code> và <code>R²</code> đứng yên tới từng chữ số thập phân.</p>

<p><strong>Nếu… thì sao? (tập đổi một điều kiện để hiểu sâu):</strong></p>
<ul>
  <li><strong>Nếu đổi x từ kilômét sang mét (nhân x với 1,000)?</strong> <code>β̂<sub>1</sub></code> bị chia 1,000, còn <code>r</code> và <code>R²</code> <strong>giữ nguyên hoàn toàn</strong>.</li>
  <li><strong>Nếu đổi dấu y thành −y (ví dụ đổi điểm thành số câu sai)?</strong> Cả <code>β̂<sub>1</sub></code> và <code>r</code> đổi dấu, còn <code>R² = r²</code> <strong>giữ nguyên hoàn toàn</strong>.</li>
  <li><strong>Nếu nhiễu ngẫu nhiên ε quanh cùng một đường thẳng tăng gấp đôi?</strong> <code>S<sub>yy</sub></code> phình to trong khi <code>S<sub>xy</sub></code> gần như giữ nguyên, làm <code>|r|</code> và <code>R²</code> cùng tụt về 0.</li>
  <li><strong>Nếu thêm duy nhất 1 điểm ngoại lai (outlier) nằm lệch hẳn ra ngoài?</strong> Vì Pearson <code>r</code> bình phương các độ lệch, chỉ 1 điểm lạc loài cũng đủ kéo tụt <code>r = 0.99</code> xuống <code>0.81</code> — hoặc "bịa" ra <code>r = 0.82</code> từ một đám điểm dựng đứng (bạn sẽ tận mắt thấy cả hai trong Bộ tứ Anscombe ở dưới!).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm mất dấu âm khi đi ngược từ R² (hoặc cột <code>Multiple R</code> của Excel) về r, HOẶC quên bình phương r khi tính SS<sub>R</sub>.</strong> Hai lỗi mất điểm kinh điển nằm ngay đây: (1) Excel in <code>Multiple R = 0.80</code> và <code>R Square = 0.64</code>, nhưng Excel LUÔN in <code>Multiple R = |r| ≥ 0</code>! Bạn BẮT BUỘC phải nhìn dấu của hệ số góc <code>X Variable 1 Coefficient</code>: nếu <code>β̂<sub>1</sub> &lt; 0</code> thì <code>r = −0.80</code>, KHÔNG phải <code>+0.80</code>. (2) Nếu đề cho <code>SS<sub>T</sub></code> và <code>r = 0.90</code> rồi hỏi <code>SS<sub>R</sub></code>, nhớ <code>SS<sub>R</sub> = r² · SS<sub>T</sub> = 0.81 · SS<sub>T</sub></code> — nhân thẳng <code>0.90 × SS<sub>T</sub></code> chính là phương án nhiễu số 1 trong đề FE thật của MAS291!</p></div>

<h3>2. Hai cái bẫy lớn nhất của tương quan: Tương quan ≠ Nhân quả, và r chỉ đo đường THẲNG (Anscombe 1973)</h3>
<p>Hệ số tương quan <code>r</code> là một trong những con số được trích dẫn nhiều nhất trên báo chí, khoa học và dashboard công ty — nhưng cũng bị lạm dụng nhiều nhất. Trước khi chạy kiểm định <code>r</code>, hãy khắc sâu hai nguyên tắc sống còn sau:</p>

<p><strong>Bẫy A — Tương quan KHÔNG phải nhân quả (Correlation ≠ Causation):</strong> Kể cả khi <code>r = 0.98</code> và P-value nhỏ xíu (<code>0.00001</code>), bản thân con số tương quan KHÔNG BAO GIỜ chứng minh X gây ra Y. Có 3 cơ chế phi nhân quả liên tục tạo ra <code>r</code> cao chót vót:</p>
<ol>
  <li><strong>Biến gây nhiễu / biến ẩn (confounding / lurking variable Z):</strong> Một biến thứ ba Z giấu mặt kéo CẢ X lẫn Y đi lên cùng lúc. <em>Ví dụ kinh điển (minh hoạ):</em> doanh số bán kem (X) và số ca đuối nước theo tháng (Y) tương quan dương rất mạnh — không phải ăn kem gây đuối nước, mà vì nhiệt độ mùa hè (Z) làm người ta vừa đi bơi nhiều hơn vừa ăn kem nhiều hơn.</li>
  <li><strong>Nhân quả ngược (reverse causation, Y → X):</strong> Có khi chính Y mới kéo X, chứ không phải X → Y. <em>Ví dụ giả định trên cuongthai.com:</em> sinh viên vào trang <code>/exam</code> nhiều lần có điểm thi MAS291 cao hơn. Liệu cứ bấm vào <code>/exam</code> là điểm tự tăng, hay chính những bạn vốn đã chăm học (biến ẩn) vừa học kỹ hơn vừa chủ động luyện trên <code>/exam</code> nhiều hơn? Dữ liệu quan sát chỉ tính <code>r</code> không bao giờ tách nổi hai điều đó.</li>
  <li><strong>Tương quan giả &amp; kiểm định bội (spurious correlation &amp; multiple testing):</strong> Bất kỳ hai đại lượng nào cùng tăng theo thời gian (ví dụ tổng dung lượng cloud toàn cầu và sản lượng một loại nông sản qua 10 năm) đều sẽ cho <code>r</code> rất cao chỉ vì cùng đi lên theo trục thời gian. Nguy hiểm hơn: nếu bạn quét 100 cặp chỉ số hoàn toàn không liên quan ở mức α = 0.05, trung bình sẽ có ~5 cặp "có ý nghĩa thống kê" hoàn toàn do ngẫu nhiên!</li>
</ol>

<p><strong>Góc kẻ xấu / thao túng số liệu (cách quảng cáo và dashboard đánh tráo khái niệm bằng r):</strong> Các bài quảng cáo giật tít hay báo cáo nội bộ cẩu thả rất hay ghép một con số tương quan ấn tượng với kết luận nhân quả ("Người dùng bật Tính năng X ở lại lâu gấp 3 lần — bật mặc định cho tất cả thôi!"). Khi không có thí nghiệm ngẫu nhiên có đối chứng (như A/B test) hoặc kiểm soát biến gây nhiễu, kẻ xấu có thể cố tình chọn lọc (cherry-pick) hai chuỗi cùng xu hướng tăng hoặc giấu đi biến thứ ba (thậm chí đảo ngược hoàn toàn dấu tương quan — gọi là <strong>Nghịch lý Simpson / Simpson's Paradox</strong>) để bán giải pháp vô ích hoặc bảo vệ quyết định kỹ thuật sai lầm. Muốn học sâu cách giới Data Science vượt qua bẫy tương quan sang suy luận nhân quả, bạn có thể học tiếp <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-4-hai-bien">Statistics &amp; Data Science 2.4 (Quan hệ hai biến &amp; nghịch lý Simpson)</a>, <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">Bài 9.1 (Vượt qua câu tương quan ≠ nhân quả)</a> và <a href="/courses/machine-learning/learn?lessonSlug=ml-2-3-tuong-quan">Machine Learning 2.3 (Tương quan khác nhân quả)</a>.</p>

<p><strong>Bẫy B — r CHỈ đo quan hệ TUYẾN TÍNH (Bộ tứ Anscombe, 1973):</strong></p>
<p>Năm 1973, nhà thống kê <strong>Francis Anscombe</strong> công bố một bài báo kinh điển gồm 4 bộ dữ liệu nhỏ (mỗi bộ 11 điểm) — nổi tiếng khắp thế giới với tên gọi <strong>Bộ tứ Anscombe (Anscombe's Quartet)</strong> — để chứng minh một bài học không thể quên: <em>luôn vẽ đồ thị dữ liệu trước khi tin các con số tóm tắt</em>. Cả 4 bộ dữ liệu có gần như Y HỆT <code>x̄ = 9.00</code>, <code>ȳ ≈ 7.50</code>, đường hồi quy <code>ŷ ≈ 3.00 + 0.50x</code>, <code>r ≈ 0.816</code>, <code>R² ≈ 0.666</code>, và thậm chí giống hệt cả <code>t<sub>0</sub> ≈ 4.24</code> (<code>P ≈ 0.0022</code>)! Nhưng khi vẽ ra (như ở Ví dụ 4 bên dưới), đó là 4 thế giới hoàn toàn khác nhau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">I</span><div class="lz-nbody"><div class="lz-ntitle">Bộ I — Quan hệ tuyến tính có nhiễu thật</div><div class="lz-nsub">Các điểm rải đều quanh đường thẳng đi lên. Ở đây r = 0.8164 và đường hồi quy mô tả dữ liệu một cách trung thực.</div></div></div>
  <div class="lz-node"><span class="lz-badge">II</span><div class="lz-nbody"><div class="lz-ntitle">Bộ II — Đường cong mượt (parabol chuẩn)</div><div class="lz-nsub">Y đi theo một vòng cung bậc hai hoàn hảo, KHÔNG phải đường thẳng! Hệ số r = 0.8162 che mất độ cong; dùng mô hình tuyến tính sẽ dự đoán sai thảm hại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">III</span><div class="lz-nbody"><div class="lz-ntitle">Bộ III — Đường thẳng gần hoàn hảo + 1 ngoại lai</div><div class="lz-nsub">Mười điểm nằm thẳng tắp (r ≈ 1), nhưng DUY NHẤT 1 điểm ngoại lai ở (13, 12.74) giật nghiêng đường hồi quy và kéo r tụt xuống 0.8163.</div></div></div>
  <div class="lz-node"><span class="lz-badge">IV</span><div class="lz-nbody"><div class="lz-ntitle">Bộ IV — Cột dọc + 1 điểm đòn bẩy (high-leverage)</div><div class="lz-nsub">Mười điểm xếp dọc ở cùng x = 8 (chẳng có xu hướng gì!), nhưng DUY NHẤT 1 điểm xa tít ở (19, 12.50) "nặn" ra r = 0.8165 và P = 0.0022 từ hư không.</div></div></div>
</div>

<p>Chiều ngược lại cũng nguy hiểm không kém: xét hàm <code>Y = X²</code> trên tập đối xứng <code>X ∈ {−3, −2, −1, 0, 1, 2, 3}</code>. Biết X là biết chính xác <strong>100%</strong> giá trị Y — nhưng nhánh đi xuống bên trái triệt tiêu nhánh đi lên bên phải, cho ra <strong>S<sub>xy</sub> = 0</strong> và <strong>r = 0.0000</strong>! Do đó: <strong>độc lập ⇒ ρ = 0, nhưng ρ = 0 KHÔNG suy ra độc lập</strong> (trừ trường hợp đặc biệt (X, Y) có phân phối chuẩn hai chiều).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — phát biểu "r = 0 nghĩa là X và Y không liên hệ gì nhau" hoặc "r = 0.90 nghĩa là X gây ra Y".</strong> Cả hai câu đều SAI khi đi thi và khi phỏng vấn. Hãy nói chuẩn xác: <code>r ≈ 0</code> nghĩa là <strong>không có quan hệ TUYẾN TÍNH</strong> (vẫn có thể có quan hệ chữ U hay parabol rất chặt); <code>|r|</code> cao nghĩa là <strong>liên hệ TUYẾN TÍNH mạnh</strong> (tuyệt đối không tự suy ra nhân quả nếu thiếu thí nghiệm đối chứng).</p></div>

<h3>3. Kiểm định giả thuyết H<sub>0</sub>: ρ = 0 — Tương quan mẫu có thật hay chỉ do ăn may? (Montgomery 11.8)</h3>
<p>Giả sử bạn chỉ thu được <code>n = 6</code> cặp dữ liệu từ hai biến hoàn toàn chẳng liên quan gì nhau (<code>ρ = 0</code> thật). Liệu hệ số tương quan mẫu có thể vô tình nhảy lên tới <code>r = 0.65</code> chỉ nhờ may rủi không? Có — và xảy ra cực thường xuyên! (Ở mô phỏng Python bên dưới, với <code>n = 6</code>, xác suất ăn may ra <code>|r| ≥ 0.60</code> vượt quá 1 phần 5!) Ngược lại, nếu có tới <code>n = 60</code> điểm mà <code>r = 0.35</code>, khả năng do ăn may lại cực nhỏ. Để phân biệt tương quan thật với nhiễu mẫu nhỏ, Montgomery mục 11.8 đưa ra kiểm định t chính xác cho <code>H<sub>0</sub>: ρ = 0</code>.</p>

<p><strong>Giả định mô hình (khác biệt tinh tế giữa tương quan và hồi quy):</strong> Trong hồi quy (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">Bài 10.3–10.5</a>), giá trị <code>x</code> có thể do kỹ sư chủ động chọn cố định, chỉ có <code>Y | x</code> là biến ngẫu nhiên chuẩn. Trong phân tích tương quan (Montgomery 11.8), <strong>cả X và Y đều là biến ngẫu nhiên</strong>, và kiểm định giả định cặp <code>(X, Y)</code> tuân theo <strong>phân phối chuẩn hai chiều (bivariate normal distribution)</strong>: từng biến X, Y đều chuẩn, trung bình có điều kiện là đường thẳng, và đám mây điểm có hình elip với độ tán xạ đều.</p>

<div class="formula">
  <span class="lbl">Thống kê kiểm định H<sub>0</sub>: ρ = 0 (Montgomery 11.8)</span>
  H<sub>0</sub>: ρ = 0<br>
  t<sub>0</sub> = r · √(n − 2) / √(1 − r²)<br>
  Phân phối dưới H<sub>0</sub>: Student t với bậc tự do df = n − 2     (cần n ≥ 3 và |r| &lt; 1)
</div>

<div class="kv-grid">
  <div class="kv"><span class="k">ρ</span><span class="v">Hệ số tương quan tuyến tính thật của tổng thể.</span></div>
  <div class="kv"><span class="k">r</span><span class="v">Hệ số tương quan mẫu tính từ n cặp quan sát. Nhớ giữ nguyên dấu +/−!</span></div>
  <div class="kv"><span class="k">n − 2</span><span class="v">Số bậc tự do (df = n − 2). Dùng CẢ ở trong căn √(n − 2) LẪN khi tra hàng của bảng t!</span></div>
  <div class="kv"><span class="k">√(1 − r²)</span><span class="v">Căn bậc hai của phần biến thiên chưa giải thích (1 − R²). Khi |r| tiến gần 1, mẫu số thu nhỏ và |t<sub>0</sub>| tăng vọt.</span></div>
</div>

<p><strong>Miền bác bỏ và P-value chính xác (quy ước đuôi phải t<sub>α, ν</sub> của Montgomery):</strong></p>
<table>
  <thead>
    <tr><th>Đối thuyết H<sub>1</sub></th><th>Từ khoá nhận diện trong đề tiếng Anh</th><th>Miền bác bỏ ở mức α</th><th>P-value chính xác (T ~ t<sub>n−2</sub>)</th></tr>
  </thead>
  <tbody>
    <tr><td>Hai phía: <code>H<sub>1</sub>: ρ ≠ 0</code></td><td>"correlated", "significant correlation", "linear relationship exists"</td><td><code>|t<sub>0</sub>| &gt; t<sub>α/2, n−2</sub></code> (giá trị tới hạn: <code>±t<sub>α/2, n−2</sub></code>)</td><td><code>2 · P(T ≥ |t<sub>0</sub>|)</code></td></tr>
    <tr><td>Một phía phải: <code>H<sub>1</sub>: ρ &gt; 0</code></td><td>"positively correlated", "positive linear relationship"</td><td><code>t<sub>0</sub> &gt; t<sub>α, n−2</sub></code></td><td><code>P(T ≥ t<sub>0</sub>)</code></td></tr>
    <tr><td>Một phía trái: <code>H<sub>1</sub>: ρ &lt; 0</code></td><td>"negatively correlated", "negative linear relationship"</td><td><code>t<sub>0</sub> &lt; −t<sub>α, n−2</sub></code></td><td><code>P(T ≤ t<sub>0</sub>)</code></td></tr>
  </tbody>
</table>

<p><strong>Vì sao t<sub>0</sub> này BẰNG Y HỆT t<sub>0</sub> kiểm định hệ số góc ở Bài 10.5?</strong> Xem chứng minh đại số chỉ 3 dòng này — nó hợp nhất trọn vẹn cả Chương 10 thành một bức tranh:</p>
<div class="formula">
  <span class="lbl">Đẳng thức hợp nhất Chương 10 (Montgomery 11.4 &amp; 11.8)</span>
  t<sub>0</sub>(hệ số góc) = β̂<sub>1</sub> / √(σ̂² / S<sub>xx</sub>) = [ r · √(S<sub>yy</sub> / S<sub>xx</sub>) ] / √[ ((1 − r²)·S<sub>yy</sub> / (n − 2)) / S<sub>xx</sub> ]<br>
  Triệt tiêu √S<sub>yy</sub> và √S<sub>xx</sub>  ⇒  t<sub>0</sub>(hệ số góc) = r · √(n − 2) / √(1 − r²) = t<sub>0</sub>(tương quan)<br>
  Và với kiểm định hai phía:  F<sub>0</sub>(ANOVA) = t<sub>0</sub>² = (n − 2) · r² / (1 − r²)
</div>
<p>Trong hồi quy tuyến tính đơn, kiểm định <code>H<sub>0</sub>: ρ = 0</code>, kiểm định <code>H<sub>0</sub>: β<sub>1</sub> = 0</code>, và kiểm định F trong bảng ANOVA là <strong>ba gương mặt của đúng một phép kiểm định toán học duy nhất</strong> — luôn cho ra cùng một <code>t<sub>0</sub></code>, cùng <code>df = n − 2</code>, cùng P-value và cùng kết luận! (Chỉ lưu ý: công thức gọn <code>t<sub>0</sub> = r√(n − 2)/√(1 − r²)</code> chỉ áp dụng đúng cho mốc <strong>ρ = 0</strong>; nếu kiểm định mốc khác 0 như <code>H<sub>0</sub>: ρ = 0.5</code>, Montgomery 11.8 dùng phép biến đổi Z của Fisher ở mục ★ Nâng cao bên dưới.)</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhìn đề cho gì</span><span class="lz-d">Cho bảng (x, y) → tính S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub>. Cho SS<sub>T</sub> &amp; r → dùng SS<sub>R</sub> = r²·SS<sub>T</sub>. Cho sẵn n &amp; r → nhảy thẳng tới t<sub>0</sub>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính r &amp; kiểm biên</span><span class="lz-d">r = S<sub>xy</sub> / √(S<sub>xx</sub>·S<sub>yy</sub>). Kiểm nhanh: −1 ≤ r ≤ +1 và dấu(r) = dấu(S<sub>xy</sub>) = dấu(β̂<sub>1</sub>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đặt H<sub>0</sub> và H<sub>1</sub></span><span class="lz-d">H<sub>0</sub>: ρ = 0. Chọn H<sub>1</sub>: ≠ 0 (hai phía), &gt; 0 (phải), hoặc &lt; 0 (trái) theo câu chữ đề.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tìm df &amp; giá trị tới hạn</span><span class="lz-d">Luôn dùng df = n − 2. Chia đôi α nếu hai phía (±t<sub>α/2, n−2</sub>); giữ nguyên α nếu một phía (±t<sub>α, n−2</sub>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Tính t<sub>0</sub></span><span class="lz-d">t<sub>0</sub> = r·√(n − 2) / √(1 − r²). Giữ đủ chữ số thập phân của r trong máy tính để 1 − r² không bị lệch làm tròn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Kết luận chuẩn xác</span><span class="lz-d">Bác bỏ / Không bác bỏ H<sub>0</sub> bằng lời — chỉ nói về tương quan TUYẾN TÍNH, tuyệt đối không kết luận nhân quả!</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn nhầm df = n − 1 HOẶC quên chia đôi α cho kiểm định hai phía H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0.</strong> Trong đề Progress Test thật của MAS291, có câu cho <code>n = 20</code>, <code>r = 0.75</code>, <code>α = 0.02</code>, hỏi giá trị tới hạn của <code>H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0</code> — rồi bày sẵn CẢ BỐN số <code>t<sub>0.01, 19</sub></code>, <code>t<sub>0.01, 18</sub></code>, <code>t<sub>0.02, 19</sub></code> và <code>t<sub>0.02, 18</sub></code>! Đáp án đúng duy nhất là <strong>±t<sub>0.01, 18</sub></strong> (vừa chia đôi <code>α/2 = 0.01</code>, vừa lấy <code>df = n − 2 = 18</code>).</p></div>

<h3>✍ Ví dụ tính tay</h3>

<h4>Ví dụ 1 (Cơ bản — tính r và R² từ dữ liệu gốc, kiểm chứng dấu(r) = dấu(β̂<sub>1</sub>))</h4>
<p><strong>Đề bài:</strong> Sáu sinh viên FPTU ghi lại số giờ luyện đề có bấm giờ trên <code>/exam</code> (<code>x</code>) và điểm thi thử MAS291 thang 10 (<code>y</code>, số liệu giả định): <code>x = [2, 4, 5, 6, 8, 11]</code> và <code>y = [4.0, 5.5, 6.0, 7.0, 7.5, 9.0]</code>. (a) Tính hệ số tương quan Pearson <code>r</code> và hệ số xác định <code>R²</code>. (b) Kiểm chứng đẳng thức <code>β̂<sub>1</sub> = r · (s<sub>y</sub> / s<sub>x</sub>)</code> và dấu của hai đại lượng.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"compute correlation coefficient"</em> từ bảng số liệu cặp → lập bảng tính <code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, <code>S<sub>xy</sub></code>, rồi tính <code>r = S<sub>xy</sub> / √(S<sub>xx</sub>·S<sub>yy</sub>)</code> và <code>R² = r²</code>.</p>
<p><strong>Tính tay từng bước:</strong></p>
<table>
  <thead>
    <tr><th>i</th><th>x<sub>i</sub></th><th>y<sub>i</sub></th><th>x<sub>i</sub>²</th><th>y<sub>i</sub>²</th><th>x<sub>i</sub>y<sub>i</sub></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>2</td><td>4.0</td><td>4</td><td>16.00</td><td>8.0</td></tr>
    <tr><td>2</td><td>4</td><td>5.5</td><td>16</td><td>30.25</td><td>22.0</td></tr>
    <tr><td>3</td><td>5</td><td>6.0</td><td>25</td><td>36.00</td><td>30.0</td></tr>
    <tr><td>4</td><td>6</td><td>7.0</td><td>36</td><td>49.00</td><td>42.0</td></tr>
    <tr><td>5</td><td>8</td><td>7.5</td><td>64</td><td>56.25</td><td>60.0</td></tr>
    <tr><td>6</td><td>11</td><td>9.0</td><td>121</td><td>81.00</td><td>99.0</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>36</strong></td><td><strong>39.0</strong></td><td><strong>266</strong></td><td><strong>268.50</strong></td><td><strong>261.0</strong></td></tr>
  </tbody>
</table>
<ul>
  <li>Bước 1 — Trung bình mẫu: <code>x̄ = 36 / 6 = 6.0000</code>, <code>ȳ = 39.0 / 6 = 6.5000</code>.</li>
  <li>Bước 2 — Các tổng hiệu chỉnh:
    <br><code>S<sub>xx</sub> = 266 − 36² / 6 = 266 − 216 = 50.0000</code>
    <br><code>S<sub>yy</sub> = 268.50 − 39.0² / 6 = 268.50 − 253.50 = 15.0000</code>
    <br><code>S<sub>xy</sub> = 261.0 − (36 × 39.0) / 6 = 261.0 − 234.0 = 27.0000</code></li>
  <li>Bước 3 — Hệ số tương quan <code>r</code>:
    <br><code>r = 27.0000 / √(50.0000 × 15.0000) = 27 / √750 ≈ 27 / 27.386128 = </code><strong>0.9859</strong>.</li>
  <li>Bước 4 — Hệ số xác định <code>R²</code>:
    <br><code>R² = r² = 27² / 750 = 729 / 750 = </code><strong>0.9720</strong> (97.20% biến thiên điểm thi thử trong mẫu này được giải thích tuyến tính bởi số giờ luyện đề).</li>
  <li>Bước 5 — Kiểm chứng cầu nối với hệ số góc:
    <br><code>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = 27 / 50 = </code><strong>0.5400</strong>, <code>β̂<sub>0</sub> = 6.5 − 0.54(6) = 3.2600</code>.
    <br>Độ lệch chuẩn mẫu: <code>s<sub>x</sub> = √(50 / 5) = √10</code>, <code>s<sub>y</sub> = √(15 / 5) = √3</code> ⇒ <code>r · (s<sub>y</sub> / s<sub>x</sub>) = (27 / √750) · √(3/10) = 27 / √2500 = 27 / 50 = </code><strong>0.5400</strong> ✓ (khớp tuyệt đối, cả hai cùng dương!).</li>
</ul>
<p><strong>Kết luận:</strong> Giữa số giờ luyện đề và điểm thi thử trong mẫu giả định này có mối tương quan tuyến tính dương rất mạnh (<code>r = 0.9859</code>, <code>R² = 97.20%</code>).</p>
<pre><code class="language-python"><span class="tok-comment"># 01-vd1-tuong-quan-tu-du-lieu.py — Ví dụ 1: tính r và R^2 từ dữ liệu gốc</span>
import math
import statistics

x = [2, 4, 5, 6, 8, 11]
y = [4.0, 5.5, 6.0, 7.0, 7.5, 9.0]
n = len(x)

sum_x = sum(x)
sum_y = sum(y)
sum_x2 = sum(v * v for v in x)
sum_y2 = sum(v * v for v in y)
sum_xy = sum(a * b for a, b in zip(x, y))

x_bar = sum_x / n
y_bar = sum_y / n

s_xx = sum_x2 - (sum_x ** 2) / n
s_yy = sum_y2 - (sum_y ** 2) / n
s_xy = sum_xy - (sum_x * sum_y) / n

r_manual = s_xy / math.sqrt(s_xx * s_yy)
r_stdlib = statistics.correlation(x, y)
r_sq = r_manual ** 2

b1 = s_xy / s_xx
b0 = y_bar - b1 * x_bar
s_x = statistics.stdev(x)
s_y = statistics.stdev(y)
b1_from_r = r_manual * (s_y / s_x)

print(f"n = {n}, sum_x = {sum_x}, sum_y = {sum_y:.1f}")
print(f"x_bar = {x_bar:.4f}, y_bar = {y_bar:.4f}")
print(f"sum_x2 = {sum_x2}, sum_y2 = {sum_y2:.2f}, sum_xy = {sum_xy:.1f}")
print(f"Sxx = {s_xx:.4f}, Syy = {s_yy:.4f}, Sxy = {s_xy:.4f}")
print(f"r (manual) = {r_manual:.4f}")
print(f"r (statistics.correlation) = {r_stdlib:.4f}")
print(f"R^2 = r^2 = {r_sq:.4f} ({r_sq * 100:.2f}%)")
print(f"b1 = {b1:.4f}, b0 = {b0:.4f}")
print(f"Check b1 = r * (s_y / s_x) = {b1_from_r:.4f} (same sign: both positive)")</code></pre>
<div class="out">n = 6, sum_x = 36, sum_y = 39.0
x_bar = 6.0000, y_bar = 6.5000
sum_x2 = 266, sum_y2 = 268.50, sum_xy = 261.0
Sxx = 50.0000, Syy = 15.0000, Sxy = 27.0000
r (manual) = 0.9859
r (statistics.correlation) = 0.9859
R^2 = r^2 = 0.9720 (97.20%)
b1 = 0.5400, b0 = 3.2600
Check b1 = r * (s_y / s_x) = 0.5400 (same sign: both positive)</div>

<h4>Ví dụ 2 (Trung bình — suy ngược SS<sub>R</sub>, SS<sub>E</sub> từ SS<sub>T</sub> và r, bẫy dấu Excel và đổi đơn vị)</h4>
<p><strong>Đề bài:</strong> (a) Một phân tích hồi quy trên <code>n = 18</code> lần đo bộ nhớ đệm backend (số giả định) có tổng bình phương toàn phần hiệu chỉnh <code>SS<sub>T</sub> = 240000</code> và hệ số tương quan <code>r = −0.85</code> (tỷ lệ trúng cache càng cao thì độ trễ càng giảm). Tính <code>R²</code>, <code>SS<sub>R</sub></code>, <code>SS<sub>E</sub></code> và <code>σ̂² = MS<sub>E</sub></code>. (b) Ở một bảng Excel khác, phần mềm in <code>R Square = 0.64</code> và hệ số góc <code>β̂<sub>1</sub> = −2.35</code>. Hệ số tương quan <code>r</code> bằng bao nhiêu? (c) Với 5 điểm <code>x<sub>ms</sub> = [100, 200, 300, 400, 500]</code>, <code>y = [1.2, 2.5, 3.1, 4.4, 5.3]</code>, điều gì xảy ra với <code>β̂<sub>1</sub></code> và <code>r</code> khi đổi <code>x</code> từ mili-giây sang giây?</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"total corrected sum of squares"</em> (<code>SS<sub>T</sub></code>) và <em>"correlation coefficient"</em> (<code>r</code>) → dùng ngay <code>R² = r²</code>, <code>SS<sub>R</sub> = r² · SS<sub>T</sub></code>, <code>SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub></code>.</p>
<p><strong>Tính tay từng bước:</strong></p>
<ul>
  <li><strong>Câu (a):</strong>
    <br>Bước 1 — Bình phương r (dấu trừ biến mất!): <code>R² = (−0.85)² = </code><strong>0.7225</strong>.
    <br>Bước 2 — Tổng bình phương hồi quy: <code>SS<sub>R</sub> = R² · SS<sub>T</sub> = 0.7225 × 240000 = </code><strong>173400.0000</strong>. <em>(Cẩn thận: quên bình phương sẽ ra <code>0.85 × 240000 = 204000</code> — sai ngay vào bẫy đề!)</em>
    <br>Bước 3 — Tổng bình phương sai số: <code>SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> = 240000 − 173400 = </code><strong>66600.0000</strong>.
    <br>Bước 4 — Phương sai sai số với <code>df = n − 2 = 16</code>: <code>MS<sub>E</sub> = σ̂² = 66600 / 16 = </code><strong>4162.5000</strong>, nên <code>σ̂ = √4162.5 = </code><strong>64.5174</strong>.</li>
  <li><strong>Câu (b):</strong> <code>|r| = √0.64 = 0.8000</code>. Do hệ số góc <code>β̂<sub>1</sub> = −2.35 &lt; 0</code> nên <code>r</code> phải âm ⇒ <code>r = </code><strong>−0.8000</strong>.</li>
  <li><strong>Câu (c):</strong> Chia <code>x</code> cho 1,000 làm hệ số góc <code>β̂<sub>1</sub></code> tăng đúng 1,000 lần (từ <code>0.0101</code> thành <code>10.1000</code>), còn hệ số tương quan <code>r = </code><strong>0.9952</strong> đứng yên không đổi!</li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># 02-vd2-tu-r-ra-ssr-sse.py — Ví dụ 2: r^2 = R^2, tính SSR/SSE, bẫy dấu và đổi đơn vị</span>
import math
import statistics

n = 18
ss_t = 240000.0
r_a = -0.85

r_sq_a = r_a ** 2
ss_r = r_sq_a * ss_t
ss_e = ss_t - ss_r
ms_e = ss_e / (n - 2)
sigma_hat = math.sqrt(ms_e)
wrong_ssr = abs(r_a) * ss_t

print("=== Part (a): From SST and r to R^2, SSR, SSE ===")
print(f"R^2 = r^2 = ({r_a})^2 = {r_sq_a:.4f}")
print(f"SSR = R^2 * SST = {ss_r:.4f}")
print(f"SSE = (1 - R^2) * SST = {ss_e:.4f}")
print(f"MSE = sigma_hat^2 = SSE / (n - 2) = {ms_e:.4f}, sigma_hat = {sigma_hat:.4f}")
print(f"Distractor (forgetting to square r): |r| * SST = {wrong_ssr:.4f}")

r_sq_b = 0.64
b1_b = -2.35
r_b = -math.sqrt(r_sq_b) if b1_b &lt; 0 else math.sqrt(r_sq_b)
print("=== Part (b): Recovering r from Excel R Square and slope sign ===")
print(f"R Square = {r_sq_b:.4f}, b1 = {b1_b:.4f} &lt; 0 -&gt; r = {r_b:.4f}")

x_ms = [100, 200, 300, 400, 500]
y_err = [1.2, 2.5, 3.1, 4.4, 5.3]
x_sec = [v / 1000.0 for v in x_ms]

def slope_and_r(xs, ys):
    mx, my = statistics.mean(xs), statistics.mean(ys)
    sxx = sum((a - mx) ** 2 for a in xs)
    syy = sum((b - my) ** 2 for b in ys)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    return sxy / sxx, sxy / math.sqrt(sxx * syy)

b1_ms, r_ms = slope_and_r(x_ms, y_err)
b1_sec, r_sec = slope_and_r(x_sec, y_err)
print("=== Part (c): Rescaling x from ms to seconds ===")
print(f"In ms:      b1 = {b1_ms:.4f}, r = {r_ms:.4f}")
print(f"In seconds: b1 = {b1_sec:.4f}, r = {r_sec:.4f} (r unchanged!)")</code></pre>
<div class="out">=== Part (a): From SST and r to R^2, SSR, SSE ===
R^2 = r^2 = (-0.85)^2 = 0.7225
SSR = R^2 * SST = 173400.0000
SSE = (1 - R^2) * SST = 66600.0000
MSE = sigma_hat^2 = SSE / (n - 2) = 4162.5000, sigma_hat = 64.5174
Distractor (forgetting to square r): |r| * SST = 204000.0000
=== Part (b): Recovering r from Excel R Square and slope sign ===
R Square = 0.6400, b1 = -2.3500 &lt; 0 -&gt; r = -0.8000
=== Part (c): Rescaling x from ms to seconds ===
In ms:      b1 = 0.0101, r = 0.9952
In seconds: b1 = 10.1000, r = 0.9952 (r unchanged!)</div>

<h4>Ví dụ 3 (Ngang đề FE — kiểm định H<sub>0</sub>: ρ = 0 hai phía &amp; một phía, và đối chiếu trùng khớp t<sub>0</sub> với hồi quy)</h4>
<p><strong>Đề bài:</strong> (a) Một mẫu ngẫu nhiên gồm <code>n = 22</code> phép đo benchmark microservice (số giả định) giữa kích thước JSON <code>X</code> và thời gian tuần tự hoá <code>Y</code> cho <code>r = 0.62</code>. Kiểm định <code>H<sub>0</sub>: ρ = 0</code> với đối thuyết <code>H<sub>1</sub>: ρ ≠ 0</code> ở mức ý nghĩa <code>α = 0.01</code>. (b) Qua <code>n = 14</code> ngày theo dõi server (số giả định), tương quan giữa RAM trống và thời gian dừng dọn rác (GC pause) là <code>r = −0.52</code>. Kiểm định xem có tương quan <em>âm</em> không (<code>H<sub>1</sub>: ρ &lt; 0</code>) ở <code>α = 0.05</code>. (c) Dùng dữ liệu 6 điểm ở Ví dụ 1, kiểm tra xem <code>t<sub>0</sub></code> tính từ <code>r</code> có trùng khớp <code>t<sub>0</sub> = β̂<sub>1</sub> / se(β̂<sub>1</sub>)</code> và <code>t<sub>0</sub>² = F<sub>0</sub></code> không.</p>
<p><strong>Nhận diện dạng:</strong> Từ khoá <em>"test H<sub>0</sub>: ρ = 0"</em> → dùng <code>t<sub>0</sub> = r · √(n − 2) / √(1 − r²)</code> với <code>df = n − 2</code>. Nhớ phân biệt hai phía (chia đôi <code>α/2</code>) và một phía (giữ nguyên <code>α</code>).</p>
<p><strong>Tính tay từng bước:</strong></p>
<ul>
  <li><strong>Câu (a) — Kiểm định hai phía:</strong>
    <br>Bước 1 — Giả thuyết: <code>H<sub>0</sub>: ρ = 0</code> vs <code>H<sub>1</sub>: ρ ≠ 0</code>, <code>α = 0.01</code>, <code>df = 22 − 2 = 20</code>.
    <br>Bước 2 — Giá trị tới hạn (chia đôi α!): <code>±t<sub>0.005, 20</sub> = </code><strong>±2.8453</strong> (bảng tra 3 chữ số Montgomery ghi <code>2.845</code>).
    <br>Bước 3 — Thống kê kiểm định: <code>1 − r² = 1 − 0.62² = 1 − 0.3844 = 0.6156</code>, suy ra
    <br><code>t<sub>0</sub> = 0.62 × √20 / √0.6156 ≈ 0.62 × 4.472136 / 0.784602 = </code><strong>3.5339</strong>.
    <br>Bước 4 — Kết luận: <code>|3.5339| = 3.5339 &gt; 2.8453</code> (P-value hai phía chính xác <code>P = 0.0021 &lt; 0.01</code>) ⇒ <strong>Bác bỏ H<sub>0</sub></strong>. Ở mức ý nghĩa α = 0.01, có đủ bằng chứng kết luận kích thước JSON và thời gian tuần tự hoá có tương quan tuyến tính khác 0.</li>
  <li><strong>Câu (b) — Kiểm định một phía trái:</strong>
    <br>Bước 1 — Giả thuyết: <code>H<sub>0</sub>: ρ = 0</code> vs <code>H<sub>1</sub>: ρ &lt; 0</code>, <code>α = 0.05</code>, <code>df = 14 − 2 = 12</code>.
    <br>Bước 2 — Giá trị tới hạn (một phía, KHÔNG chia đôi α!): <code>−t<sub>0.05, 12</sub> = </code><strong>−1.7823</strong>.
    <br>Bước 3 — Thống kê kiểm định: <code>1 − (−0.52)² = 1 − 0.2704 = 0.7296</code>, suy ra
    <br><code>t<sub>0</sub> = −0.52 × √12 / √0.7296 ≈ −0.52 × 3.464102 / 0.854166 = </code><strong>−2.1089</strong>. <em>(Lưu ý làm tròn: nếu làm tròn sớm hai căn ở bước giữa về 4 chữ số thì <code>−0.52 × 3.4641 / 0.8542 = −2.1088</code> — lệch 0.0001; nên giữ nguyên biểu thức trong máy tính tới bước cuối.)</em>
    <br>Bước 4 — Kết luận: <code>−2.1089 &lt; −1.7823</code> (P-value một phía trái <code>P = 0.0283 &lt; 0.05</code>) ⇒ <strong>Bác bỏ H<sub>0</sub></strong>. Ở mức α = 0.05, có đủ bằng chứng kết luận RAM trống và thời gian dừng GC có tương quan tuyến tính âm.</li>
  <li><strong>Câu (c) — Kiểm chứng đẳng thức trên Ví dụ 1:</strong> Cả hai công thức đều cho <strong>t<sub>0</sub> = 11.7838</strong> (độ lệch <code>3.20e-14</code> thuần do làm tròn số thực dấu phẩy động) và <code>F<sub>0</sub> = t<sub>0</sub>² = 138.8571</code>.</li>
</ul>
<pre><code class="language-python"><span class="tok-comment"># 03-vd3-kiem-dinh-rho-bang-0.py — Ví dụ 3: kiểm định H0: rho = 0 (hai phía, một phía, đối chiếu t0)</span>
import math
from tk import t_cdf, t_ppf

<span class="tok-comment"># Câu (a): Hai phía — n = 22, r = 0.62, alpha = 0.01</span>
n_a, r_a, alpha_a = 22, 0.62, 0.01
df_a = n_a - 2
t0_a = r_a * math.sqrt(df_a) / math.sqrt(1.0 - r_a ** 2)
t_crit_a = t_ppf(1.0 - alpha_a / 2.0, df_a)
p_val_a = 2.0 * (1.0 - t_cdf(abs(t0_a), df_a))

print("=== Part (a): Two-sided test H0: rho = 0 vs H1: rho != 0 ===")
print(f"n = {n_a}, df = {df_a}, r = {r_a:.4f}, alpha = {alpha_a}")
print(f"t0 = {t0_a:.4f}")
print(f"Critical values: +/- t_(0.005, 20) = +/- {t_crit_a:.4f}")
print(f"Two-sided P-value = {p_val_a:.4f}")
print(f"Decision: {'Reject H0' if abs(t0_a) &gt; t_crit_a else 'Fail to reject H0'}")

<span class="tok-comment"># Câu (b): Một phía trái — n = 14, r = -0.52, alpha = 0.05</span>
n_b, r_b, alpha_b = 14, -0.52, 0.05
df_b = n_b - 2
t0_b = r_b * math.sqrt(df_b) / math.sqrt(1.0 - r_b ** 2)
t_crit_b = -t_ppf(1.0 - alpha_b, df_b)
p_val_b = t_cdf(t0_b, df_b)

print("=== Part (b): Left-tailed test H0: rho = 0 vs H1: rho &lt; 0 ===")
print(f"n = {n_b}, df = {df_b}, r = {r_b:.4f}, alpha = {alpha_b}")
print(f"t0 = {t0_b:.4f}")
print(f"Critical value: -t_(0.05, 12) = {t_crit_b:.4f}")
print(f"Left-tailed P-value = {p_val_b:.4f}")
print(f"Decision: {'Reject H0' if t0_b &lt; t_crit_b else 'Fail to reject H0'}")

<span class="tok-comment"># Câu (c): Đối chiếu t0(slope) == t0(corr) trên dữ liệu Ví dụ 1 (n = 6)</span>
x = [2, 4, 5, 6, 8, 11]
y = [4.0, 5.5, 6.0, 7.0, 7.5, 9.0]
n_c, df_c = len(x), len(x) - 2
mx, my = sum(x) / n_c, sum(y) / n_c
sxx = sum((a - mx) ** 2 for a in x)
syy = sum((b - my) ** 2 for b in y)
sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))
b1 = sxy / sxx
ss_r = b1 * sxy
ms_e = (syy - ss_r) / df_c
se_b1 = math.sqrt(ms_e / sxx)
r_c = sxy / math.sqrt(sxx * syy)

t0_slope = b1 / se_b1
t0_corr = r_c * math.sqrt(df_c) / math.sqrt(1.0 - r_c ** 2)
f0_anova = ss_r / ms_e
print("=== Part (c): Equivalence t0(slope) == t0(corr) and F0 == t0^2 ===")
print(f"t0 from slope = {t0_slope:.6f}")
print(f"t0 from corr  = {t0_corr:.6f}")
print(f"Diff |t0_slope - t0_corr| = {abs(t0_slope - t0_corr):.2e}")
print(f"ANOVA F0 = {f0_anova:.6f}, t0^2 = {t0_corr ** 2:.6f}")</code></pre>
<div class="out">=== Part (a): Two-sided test H0: rho = 0 vs H1: rho != 0 ===
n = 22, df = 20, r = 0.6200, alpha = 0.01
t0 = 3.5339
Critical values: +/- t_(0.005, 20) = +/- 2.8453
Two-sided P-value = 0.0021
Decision: Reject H0
=== Part (b): Left-tailed test H0: rho = 0 vs H1: rho &lt; 0 ===
n = 14, df = 12, r = -0.5200, alpha = 0.05
t0 = -2.1089
Critical value: -t_(0.05, 12) = -1.7823
Left-tailed P-value = 0.0283
Decision: Reject H0
=== Part (c): Equivalence t0(slope) == t0(corr) and F0 == t0^2 ===
t0 from slope = 11.783766
t0 from corr  = 11.783766
Diff |t0_slope - t0_corr| = 3.20e-14
ANOVA F0 = 138.857143, t0^2 = 138.857143</div>

<h4>Ví dụ 4 (Kinh điển — Bộ tứ Anscombe 1973 &amp; parabol chuẩn y = x² có r = 0)</h4>
<p><strong>Đề bài:</strong> Tính <code>x̄</code>, <code>ȳ</code>, <code>β̂<sub>0</sub></code>, <code>β̂<sub>1</sub></code>, <code>r</code>, <code>R²</code>, <code>t<sub>0</sub></code> và <code>P-value</code> cho cả 4 bộ dữ liệu của <strong>Anscombe (1973)</strong>, vẽ đồ thị phân tán bằng ký tự ngay trong terminal, và tính tay <code>r</code> cho hàm parabol <code>y = x²</code> trên <code>x ∈ {−3, −2, −1, 0, 1, 2, 3}</code>.</p>
<p><strong>Kiểm tay trên y = x²:</strong> Nhờ tính đối xứng, <code>Σx<sub>i</sub> = −3 − 2 − 1 + 0 + 1 + 2 + 3 = 0</code> (suy ra <code>x̄ = 0</code>), và <code>Σx<sub>i</sub>y<sub>i</sub> = Σx<sub>i</sub>³ = −27 − 8 − 1 + 0 + 1 + 8 + 27 = 0</code>. Vậy <code>S<sub>xy</sub> = 0 − 0 = 0</code>, ép chặt <strong>r = 0.0000</strong> và <strong>R² = 0.0000</strong> — dù chỉ cần biết <code>x</code> là tính ra <code>y</code> chính xác tuyệt đối không sai số!</p>
<pre><code class="language-python"><span class="tok-comment"># 04-vd4-anscombe-va-phi-tuyen.py — Ví dụ 4: Bộ tứ Anscombe (1973) + parabol y = x^2</span>
import math
from tk import t_cdf

anscombe = {
    "I (Linear)": (
        [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
        [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68],
    ),
    "II (Parabola)": (
        [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
        [9.14, 8.14, 8.74, 8.77, 9.26, 8.10, 6.13, 3.10, 9.13, 7.26, 4.74],
    ),
    "III (Outlier)": (
        [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5],
        [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73],
    ),
    "IV (Leverage)": (
        [8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8],
        [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.50, 5.56, 7.91, 6.89],
    ),
}

def summarize(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((a - mx) ** 2 for a in xs)
    syy = sum((b - my) ** 2 for b in ys)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    b1 = sxy / sxx
    b0 = my - b1 * mx
    r = sxy / math.sqrt(sxx * syy)
    t0 = r * math.sqrt(n - 2) / math.sqrt(1.0 - r * r)
    p = 2.0 * (1.0 - t_cdf(abs(t0), n - 2))
    return mx, my, b0, b1, r, r * r, t0, p

print("Dataset        | x_bar | y_bar  |   b0   |   b1   |    r   |   R^2  |   t0   | P-value")
print("---------------+-------+--------+--------+--------+--------+--------+--------+--------")
for name, (xs, ys) in anscombe.items():
    mx, my, b0, b1, r, r2, t0, p = summarize(xs, ys)
    print(f"{name:&lt;14} | {mx:5.2f} | {my:6.3f} | {b0:6.3f} | {b1:6.4f} | {r:6.4f} | {r2:6.4f} | {t0:6.3f} | {p:.4f}")

def ascii_scatter(title, xs, ys, width=28, height=7):
    grid = [[" " for _ in range(width)] for _ in range(height)]
    xmin, xmax, ymin, ymax = 3.0, 20.0, 2.0, 13.5
    for a, b in zip(xs, ys):
        col = min(width - 1, max(0, int((a - xmin) / (xmax - xmin) * (width - 1))))
        row = min(height - 1, max(0, int((ymax - b) / (ymax - ymin) * (height - 1))))
        grid[row][col] = "*"
    print(f"--- {title} ---")
    for r_idx, row in enumerate(grid):
        y_lbl = ymax - r_idx * (ymax - ymin) / (height - 1)
        print(f"{y_lbl:4.1f} |{''.join(row)}|")
    print("     +" + "-" * width + "+ (x: 3..20)")

for name, (xs, ys) in anscombe.items():
    ascii_scatter(name, xs, ys)

x_q = [-3, -2, -1, 0, 1, 2, 3]
y_q = [v * v for v in x_q]
mx, my = sum(x_q) / len(x_q), sum(y_q) / len(y_q)
sxx = sum((a - mx) ** 2 for a in x_q)
syy = sum((b - my) ** 2 for b in y_q)
sxy = sum((a - mx) * (b - my) for a, b in zip(x_q, y_q))
r_q = sxy / math.sqrt(sxx * syy)
print(f"Exact parabola y = x^2 on [-3..3]: Sxy = {sxy:.4f}, r = {r_q:.4f}, R^2 = {r_q**2:.4f}")</code></pre>
<div class="out">Dataset        | x_bar | y_bar  |   b0   |   b1   |    r   |   R^2  |   t0   | P-value
---------------+-------+--------+--------+--------+--------+--------+--------+--------
I (Linear)     |  9.00 |  7.501 |  3.000 | 0.5001 | 0.8164 | 0.6665 |  4.241 | 0.0022
II (Parabola)  |  9.00 |  7.501 |  3.001 | 0.5000 | 0.8162 | 0.6662 |  4.239 | 0.0022
III (Outlier)  |  9.00 |  7.500 |  3.002 | 0.4997 | 0.8163 | 0.6663 |  4.239 | 0.0022
IV (Leverage)  |  9.00 |  7.501 |  3.002 | 0.4999 | 0.8165 | 0.6667 |  4.243 | 0.0022
--- I (Linear) ---
13.5 |                            |
11.6 |              *  *          |
 9.7 |         * **               |
 7.8 |    *  *       *            |
 5.8 | * *  *                     |
 3.9 |                            |
 2.0 |                            |
     +----------------------------+ (x: 3..20)
--- II (Parabola) ---
13.5 |                            |
11.6 |                            |
 9.7 |       * * ** ** *          |
 7.8 |    * *                     |
 5.8 |   *                        |
 3.9 | *                          |
 2.0 |                            |
     +----------------------------+ (x: 3..20)
--- III (Outlier) ---
13.5 |               *            |
11.6 |                            |
 9.7 |            * *  *          |
 7.8 |    * ** * *                |
 5.8 | * *                        |
 3.9 |                            |
 2.0 |                            |
     +----------------------------+ (x: 3..20)
--- IV (Leverage) ---
13.5 |                         *  |
11.6 |                            |
 9.7 |       *                    |
 7.8 |       *                    |
 5.8 |       *                    |
 3.9 |                            |
 2.0 |                            |
     +----------------------------+ (x: 3..20)
Exact parabola y = x^2 on [-3..3]: Sxy = 0.0000, r = 0.0000, R^2 = 0.0000</div>

<p>Hãy nhìn kỹ bốn đồ thị bằng ký tự xếp cạnh nhau ở trên: cùng một dòng số liệu (<code>r = 0.816</code>, <code>R² = 0.666</code>, <code>t<sub>0</sub> = 4.24</code>, <code>P = 0.0022</code>), nhưng là bốn thực tại khác nhau một trời một vực! Đó chính là lý do vẽ đồ thị phân tán là bước bắt buộc trong cả Computer Project MAS291 lẫn công việc kỹ sư thực tế.</p>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình dưới đây thành tệp <code>mo_phong_tuong_quan.py</code> (đặt cùng thư mục với <code>tk.py</code>) rồi chạy <code>python3 mo_phong_tuong_quan.py</code> trên Mac/Linux hoặc <code>py mo_phong_tuong_quan.py</code> trên Windows. Chương trình làm ba việc: (1) tự viết hàm <code>pearson_r()</code> thuần Python và đối chiếu với hàm có sẵn <code>statistics.correlation()</code> của Python 3; (2) chạy <strong>mô phỏng Monte Carlo 5,000 lần</strong> khi X và Y hoàn toàn độc lập (<code>ρ = 0</code>) để bạn tận mắt thấy ở mẫu nhỏ (<code>n = 6</code>), ta ăn may ra <code>|r| ≥ 0.60</code> tới <strong>21.04%</strong> số lần (so với chỉ <strong>0.06%</strong> ở <code>n = 30</code>!); và (3) chứng minh dùng đúng <code>df = n − 2</code> giữ tỷ lệ sai lầm loại I chuẩn ~5%, còn dùng nhầm <code>df = n − 1</code> hoặc nhầm <code>z = 1.96</code> sẽ đẩy báo động giả lên tới 11.88%!</p>
<pre><code class="language-python"><span class="tok-comment"># 05-mo-phong-tuong-quan.py — Tự viết pearson_r + mô phỏng Monte Carlo khi H0: rho = 0 đúng</span>
import math
import random
import statistics
from tk import t_cdf, t_ppf

def pearson_r(xs, ys):
    n = len(xs)
    mx = sum(xs) / n
    my = sum(ys) / n
    sxx = sum((a - mx) ** 2 for a in xs)
    syy = sum((b - my) ** 2 for b in ys)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    return sxy / math.sqrt(sxx * syy)

def corr_test_two_sided(xs, ys):
    n = len(xs)
    r = pearson_r(xs, ys)
    df = n - 2
    t0 = r * math.sqrt(df) / math.sqrt(1.0 - r * r)
    p_val = 2.0 * (1.0 - t_cdf(abs(t0), df))
    return r, t0, df, p_val

<span class="tok-comment"># Phần 1: Đối chiếu với thư viện chuẩn statistics.correlation</span>
sample_x = [10, 15, 20, 25, 30, 35, 40]
sample_y = [21, 29, 34, 48, 52, 65, 71]
r_own, t0_own, df_own, p_own = corr_test_two_sided(sample_x, sample_y)
r_std = statistics.correlation(sample_x, sample_y)
print("=== Part 1: Pure Python pearson_r vs statistics.correlation ===")
print(f"pearson_r(x, y)            = {r_own:.6f}")
print(f"statistics.correlation     = {r_std:.6f}")
print(f"t0 = {t0_own:.4f}, df = {df_own}, two-sided P = {p_own:.6f}")

<span class="tok-comment"># Phần 2: Mô phỏng Monte Carlo khi rho thật = 0 (cặp N(0, 1) độc lập)</span>
random.seed(291106)
TRIALS = 5000
print("=== Part 2: Monte Carlo (5,000 trials) when TRUE rho = 0 ===")
for n in (6, 30):
    df = n - 2
    t_crit_ok = t_ppf(0.975, df)
    t_crit_wrong_df = t_ppf(0.975, n - 1)
    z_crit_wrong = 1.96

    big_r = rej_ok = rej_wrong_df = rej_wrong_z = 0
    rs = []
    for _ in range(TRIALS):
        xs = [random.gauss(0.0, 1.0) for _ in range(n)]
        ys = [random.gauss(0.0, 1.0) for _ in range(n)]
        r = pearson_r(xs, ys)
        rs.append(r)
        if abs(r) &gt;= 0.60:
            big_r += 1
        t0 = r * math.sqrt(df) / math.sqrt(1.0 - r * r)
        if abs(t0) &gt; t_crit_ok:
            rej_ok += 1
        if abs(t0) &gt; t_crit_wrong_df:
            rej_wrong_df += 1
        if abs(t0) &gt; z_crit_wrong:
            rej_wrong_z += 1

    print(f"n = {n:2d} (df = {df:2d}): P(|r| &gt;= 0.60 by luck) = {big_r / TRIALS * 100:5.2f}%")
    print(f"   Type I error (alpha=5%): correct t_(df=n-2) = {rej_ok / TRIALS * 100:.2f}% | wrong df=n-1 = {rej_wrong_df / TRIALS * 100:.2f}% | wrong z=1.96 = {rej_wrong_z / TRIALS * 100:.2f}%")
    if n == 6:
        rs_n6 = rs

<span class="tok-comment"># Phần 3: Biểu đồ phân phối của r mẫu khi n = 6, rho thật = 0</span>
print("=== Part 3: Distribution of sample r at n = 6 when true rho = 0 ===")
bins = [(-1.0, -0.8), (-0.8, -0.6), (-0.6, -0.4), (-0.4, -0.2), (-0.2, 0.0),
        (0.0, 0.2), (0.2, 0.4), (0.4, 0.6), (0.6, 0.8), (0.8, 1.01)]
for lo, hi in bins:
    cnt = sum(1 for v in rs_n6 if lo &lt;= v &lt; hi)
    bar = "#" * int(cnt / TRIALS * 120)
    hi_lbl = 1.0 if hi &gt; 1.0 else hi
    print(f"[{lo:5.1f}, {hi_lbl:4.1f}) : {cnt:4d} ({cnt / TRIALS * 100:5.2f}%) {bar}")</code></pre>
<div class="out">=== Part 1: Pure Python pearson_r vs statistics.correlation ===
pearson_r(x, y)            = 0.993672
statistics.correlation     = 0.993672
t0 = 19.7814, df = 5, two-sided P = 0.000006
=== Part 2: Monte Carlo (5,000 trials) when TRUE rho = 0 ===
n =  6 (df =  4): P(|r| &gt;= 0.60 by luck) = 21.04%
   Type I error (alpha=5%): correct t_(df=n-2) = 4.88% | wrong df=n-1 = 6.12% | wrong z=1.96 = 11.88%
n = 30 (df = 28): P(|r| &gt;= 0.60 by luck) =  0.06%
   Type I error (alpha=5%): correct t_(df=n-2) = 4.72% | wrong df=n-1 = 4.78% | wrong z=1.96 = 5.68%
=== Part 3: Distribution of sample r at n = 6 when true rho = 0 ===
[ -1.0, -0.8) :  137 ( 2.74%) ###
[ -0.8, -0.6) :  392 ( 7.84%) #########
[ -0.6, -0.4) :  540 (10.80%) ############
[ -0.4, -0.2) :  683 (13.66%) ################
[ -0.2,  0.0) :  775 (15.50%) ##################
[  0.0,  0.2) :  708 (14.16%) ################
[  0.2,  0.4) :  704 (14.08%) ################
[  0.4,  0.6) :  538 (10.76%) ############
[  0.6,  0.8) :  384 ( 7.68%) #########
[  0.8,  1.0) :  139 ( 2.78%) ###</div>
<p>Nhìn biểu đồ histogram của <code>n = 6</code> kìa: dù X và Y là 100% nhiễu ngẫu nhiên không dính dáng gì nhau, phân phối của <code>r</code> mẫu vẫn bè rộng ra tận hai đầu — hơn 5.5% số lần rút ngẫu nhiên rơi vào tận <code>|r| ≥ 0.80</code>! Đó chính là lý do bạn KHÔNG BAO GIỜ chỉ nhìn mỗi con số <code>r</code> mà bỏ qua cỡ mẫu <code>n</code> và phép kiểm định <code>t<sub>0</sub></code>.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Soi lại các đề Progress Test và Final Exam thật của MAS291, câu hỏi phần tương quan rơi gọn vào năm dạng quen thuộc:</p>
<ul>
  <li><strong>Dạng A — Tìm SS<sub>R</sub> hoặc SS<sub>E</sub> khi biết SS<sub>T</sub> và r:</strong> Đề cho tổng bình phương toàn phần hiệu chỉnh <code>SS<sub>T</sub></code> và <code>r</code>, hỏi <code>SS<sub>R</sub></code> (hoặc <code>SS<sub>E</sub></code>). Nhớ BÌNH PHƯƠNG <code>r</code> trước!</li>
  <li><strong>Dạng B — Tính trực tiếp r từ bảng 4–6 cặp (x, y):</strong> Dùng công thức nhanh tính <code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code>, <code>S<sub>xy</sub></code> (hoặc chế độ STAT của máy tính cầm tay) và canh kỹ dấu của <code>S<sub>xy</sub></code>.</li>
  <li><strong>Dạng C — Tìm giá trị tới hạn khi kiểm định H<sub>0</sub>: ρ = 0:</strong> Đề cho <code>n</code>, <code>r</code>, <code>α</code> kèm 4 giá trị tra bảng t; kiểm tra xem bạn có nhớ ĐỒNG THỜI <code>df = n − 2</code> và <code>α/2</code> (khi hai phía <code>H<sub>1</sub>: ρ ≠ 0</code>) không.</li>
  <li><strong>Dạng D — Tính thống kê kiểm định t<sub>0</sub> cho H<sub>0</sub>: ρ = 0:</strong> Đề cho sẵn <code>n</code> và <code>r</code>, yêu cầu bấm <code>t<sub>0</sub> = r·√(n − 2) / √(1 − r²)</code>.</li>
  <li><strong>Dạng E — Câu khái niệm ăn điểm nhanh:</strong> Đại lượng nào đo độ mạnh phụ thuộc tuyến tính (tương quan), <code>r = 1.0</code> hay <code>r = −1.0</code> có ý nghĩa gì, đổi đơn vị có đổi <code>r</code> không, và vì sao <code>r = 0</code> không đồng nghĩa độc lập.</li>
</ul>

<p><strong>5 câu trắc nghiệm kiểu đề PT/FE (mọi đáp số và phương án nhiễu đã kiểm bằng Python bên dưới):</strong></p>
<ol>
  <li><strong>Câu 1 (Dạng A — Tìm SS<sub>R</sub> từ SS<sub>T</sub> và r):</strong> Trong một phân tích hồi quy tuyến tính đơn, tổng bình phương toàn phần hiệu chỉnh là <code>SS<sub>T</sub> = 180,000</code> và hệ số tương quan mẫu là <code>r = −0.80</code>. Tổng bình phương hồi quy <code>SS<sub>R</sub></code> bằng bao nhiêu?
    <br>A. 144,000 &nbsp;|&nbsp; B. 64,800 &nbsp;|&nbsp; <strong>C. 115,200</strong> &nbsp;|&nbsp; D. 36,000
    <br><em>Lời giải:</em> <code>R² = r² = (−0.80)² = 0.64</code> ⇒ <code>SS<sub>R</sub> = 0.64 × 180,000 = </code><strong>115,200</strong>.
    <br><em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (<code>144,000</code>) quên bình phương r (nhân thẳng <code>0.80 × 180,000</code> — bẫy số 1 đề FE!); B (<code>64,800</code>) tính nhầm sang <code>SS<sub>E</sub> = (1 − 0.64) × 180,000</code>; D (<code>36,000</code>) tính <code>(1 − 0.80) × 180,000</code>.</li>
  <li><strong>Câu 2 (Dạng B — Tính r từ bảng 5 cặp số):</strong> Năm cặp giá trị đo <code>x</code> và <code>y</code> là: <code>x = [1, 2, 4, 5, 8]</code>, <code>y = [27, 22, 20, 14, 7]</code>. Tính hệ số tương quan mẫu <code>r</code> (làm tròn 4 chữ số thập phân).
    <br>A. 0.9823 &nbsp;|&nbsp; <strong>B. −0.9823</strong> &nbsp;|&nbsp; C. 0.9648 &nbsp;|&nbsp; D. −2.7667
    <br><em>Lời giải:</em> <code>Σx = 20</code>, <code>Σy = 90</code>, <code>Σx² = 110</code>, <code>Σy² = 1858</code>, <code>Σxy = 277</code>. Suy ra <code>S<sub>xx</sub> = 110 − 400/5 = 30</code>, <code>S<sub>yy</sub> = 1858 − 8100/5 = 238</code>, <code>S<sub>xy</sub> = 277 − 1800/5 = −83</code>. Vậy <code>r = −83 / √(30 × 238) = −83 / √7140 = </code><strong>−0.9823</strong>.
    <br><em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A làm rơi dấu âm; C là <code>R² = r² = 0.9648</code> chứ không phải <code>r</code>; D tính nhầm hệ số góc <code>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = −2.7667</code> (vô lý vì <code>|r|</code> không bao giờ vượt 1!).</li>
  <li><strong>Câu 3 (Dạng C — Giá trị tới hạn kiểm định H<sub>0</sub>: ρ = 0):</strong> Một mẫu ngẫu nhiên <code>n = 25</code> quan sát cho <code>r = 0.58</code>. Giá trị tới hạn cho kiểm định <code>H<sub>0</sub>: ρ = 0</code> vs <code>H<sub>1</sub>: ρ ≠ 0</code> ở mức <code>α = 0.02</code> là bao nhiêu? Biết <code>t<sub>0.01, 23</sub> = 2.500</code>, <code>t<sub>0.01, 24</sub> = 2.492</code>, <code>t<sub>0.02, 23</sub> = 2.177</code>, <code>t<sub>0.02, 24</sub> = 2.172</code>.
    <br>A. −2.492; 2.492 &nbsp;|&nbsp; B. −2.177; 2.177 &nbsp;|&nbsp; C. −2.172; 2.172 &nbsp;|&nbsp; <strong>D. −2.500; 2.500</strong>
    <br><em>Lời giải:</em> Hai phía ⇒ chia đôi α: <code>α/2 = 0.01</code>. Kiểm định tương quan ⇒ <code>df = n − 2 = 25 − 2 = 23</code>. Giá trị tới hạn là <code>±t<sub>0.01, 23</sub> = </code><strong>−2.500; 2.500</strong>.
    <br><em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A dùng nhầm <code>df = n − 1 = 24</code>; B quên chia đôi α; C mắc CẢ HAI lỗi cùng lúc!</li>
  <li><strong>Câu 4 (Dạng D — Thống kê kiểm định t<sub>0</sub>):</strong> Một mẫu ngẫu nhiên <code>n = 18</code> cặp cho <code>r = −0.60</code>. Tính thống kê kiểm định <code>t<sub>0</sub></code> cho <code>H<sub>0</sub>: ρ = 0</code>.
    <br><strong>A. −3.0000</strong> &nbsp;|&nbsp; B. 3.0000 &nbsp;|&nbsp; C. −3.0923 &nbsp;|&nbsp; D. −3.7500
    <br><em>Lời giải:</em> <code>df = 18 − 2 = 16</code>, <code>1 − r² = 1 − 0.36 = 0.64</code>, <code>√0.64 = 0.80</code>, <code>√16 = 4</code> ⇒ <code>t<sub>0</sub> = (−0.60 × 4) / 0.80 = </code><strong>−3.0000</strong>.
    <br><em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> B đánh rơi dấu âm của r; C thay nhầm <code>√(n − 1) = √17</code> thay vì <code>√(n − 2)</code>; D quên dấu căn ở mẫu số (<code>−2.40 / 0.64 = −3.7500</code>).</li>
  <li><strong>Câu 5 (Dạng E — Khái niệm):</strong> Giả sử hai biến định lượng X và Y có hệ số tương quan mẫu <code>r = −1.0</code>. Phát biểu nào sau đây ĐÚNG?
    <br>A. Đường thẳng khớp tốt nhất là đường nằm ngang. &nbsp;|&nbsp; B. Đổi X từ giờ sang phút sẽ làm r đổi thành −60.0. &nbsp;|&nbsp; <strong>C. Mọi điểm quan sát đều nằm chính xác trên một đường thẳng dốc xuống.</strong> &nbsp;|&nbsp; D. X chắc chắn là nguyên nhân vật lý trực tiếp gây ra Y.
    <br><em>Lời giải:</em> <strong>C</strong> đúng tuyệt đối. A sai (đường nằm ngang có độ dốc 0, y không đổi, không phải r = −1); B sai (r không đơn vị và luôn nằm trong [−1, 1]); D sai (tương quan không chứng minh nhân quả).</li>
</ol>

<pre><code class="language-python"><span class="tok-comment"># 06-de-thi.py — Kiểm đáp án và mọi phương án nhiễu của 5 câu trắc nghiệm</span>
import math
from tk import t_ppf

<span class="tok-comment"># Câu 1: SST = 180000, r = -0.80 -&gt; tìm SSR</span>
sst1, r1 = 180000.0, -0.80
ssr1 = (r1 ** 2) * sst1
sse1 = (1.0 - r1 ** 2) * sst1
print("=== Q1 (SSR from SST and r) ===")
print(f"Correct SSR = r^2 * SST = {ssr1:.2f}")
print(f"Distractors: |r|*SST = {abs(r1) * sst1:.2f} | SSE = {sse1:.2f} | (1-|r|)*SST = {(1.0 - abs(r1)) * sst1:.2f}")

<span class="tok-comment"># Câu 2: 5 cặp số liệu có tương quan âm</span>
x2 = [1, 2, 4, 5, 8]
y2 = [27, 22, 20, 14, 7]
n2 = len(x2)
sx2, sy2 = sum(x2), sum(y2)
sxx2 = sum(v * v for v in x2) - sx2 * sx2 / n2
syy2 = sum(v * v for v in y2) - sy2 * sy2 / n2
sxy2 = sum(a * b for a, b in zip(x2, y2)) - sx2 * sy2 / n2
r2 = sxy2 / math.sqrt(sxx2 * syy2)
print("=== Q2 (Compute r from 5 pairs) ===")
print(f"sum_x = {sx2}, sum_y = {sy2}, Sxx = {sxx2:.4f}, Syy = {syy2:.4f}, Sxy = {sxy2:.4f}")
print(f"Correct r = {r2:.4f}")
print(f"Distractors: +|r| = {abs(r2):.4f} | r^2 = {r2**2:.4f} | Sxy/Sxx (slope b1) = {sxy2 / sxx2:.4f}")

<span class="tok-comment"># Câu 3: Giá trị tới hạn cho n = 25, alpha = 0.02, hai phía</span>
n3, alpha3 = 25, 0.02
t_ok = t_ppf(1.0 - alpha3 / 2.0, n3 - 2)
t_wrong_df = t_ppf(1.0 - alpha3 / 2.0, n3 - 1)
t_wrong_1side = t_ppf(1.0 - alpha3, n3 - 2)
t_wrong_both = t_ppf(1.0 - alpha3, n3 - 1)
print("=== Q3 (Critical values for H0: rho = 0 vs H1: rho != 0, n=25, alpha=0.02) ===")
print(f"Correct +/- t_(0.01, 23) = +/- {t_ok:.3f}")
print(f"Distractors: +/- t_(0.01, 24) = +/- {t_wrong_df:.3f} | +/- t_(0.02, 23) = +/- {t_wrong_1side:.3f} | +/- t_(0.02, 24) = +/- {t_wrong_both:.3f}")

<span class="tok-comment"># Câu 4: t0 cho n = 18, r = -0.60</span>
n4, r4 = 18, -0.60
t0_4 = r4 * math.sqrt(n4 - 2) / math.sqrt(1.0 - r4 * r4)
print("=== Q4 (Test statistic t0 for H0: rho = 0, n=18, r=-0.60) ===")
print(f"Correct t0 = {t0_4:.4f}")
print(f"Distractors: +3.0000 = {abs(t0_4):.4f} | df=n-1 = {r4 * math.sqrt(n4 - 1) / math.sqrt(1.0 - r4 * r4):.4f} | no sqrt on (1-r^2) = {r4 * math.sqrt(n4 - 2) / (1.0 - r4 * r4):.4f}")

<span class="tok-comment"># Câu 5: Kiểm tra r = -1.0 trên đường thẳng dốc xuống</span>
x5 = [2, 4, 6, 8, 10]
y5 = [25 - 3 * v for v in x5]
mx5, my5 = sum(x5) / 5, sum(y5) / 5
sxx5 = sum((a - mx5) ** 2 for a in x5)
syy5 = sum((b - my5) ** 2 for b in y5)
sxy5 = sum((a - mx5) * (b - my5) for a, b in zip(x5, y5))
r5 = sxy5 / math.sqrt(sxx5 * syy5)
print("=== Q5 (Conceptual: perfect negative linear r = -1.0) ===")
print(f"y = 25 - 3x -&gt; r = {r5:.4f}")</code></pre>
<div class="out">=== Q1 (SSR from SST and r) ===
Correct SSR = r^2 * SST = 115200.00
Distractors: |r|*SST = 144000.00 | SSE = 64800.00 | (1-|r|)*SST = 36000.00
=== Q2 (Compute r from 5 pairs) ===
sum_x = 20, sum_y = 90, Sxx = 30.0000, Syy = 238.0000, Sxy = -83.0000
Correct r = -0.9823
Distractors: +|r| = 0.9823 | r^2 = 0.9648 | Sxy/Sxx (slope b1) = -2.7667
=== Q3 (Critical values for H0: rho = 0 vs H1: rho != 0, n=25, alpha=0.02) ===
Correct +/- t_(0.01, 23) = +/- 2.500
Distractors: +/- t_(0.01, 24) = +/- 2.492 | +/- t_(0.02, 23) = +/- 2.177 | +/- t_(0.02, 24) = +/- 2.172
=== Q4 (Test statistic t0 for H0: rho = 0, n=18, r=-0.60) ===
Correct t0 = -3.0000
Distractors: +3.0000 = 3.0000 | df=n-1 = -3.0923 | no sqrt on (1-r^2) = -3.7500
=== Q5 (Conceptual: perfect negative linear r = -1.0) ===
y = 25 - 3x -&gt; r = -1.0000</div>

<p><strong>Mẹo làm nhanh &amp; tự kiểm đáp số trong phòng thi:</strong></p>
<ul>
  <li><strong>Kiểm biên [−1, +1]:</strong> Nếu bấm ra <code>r</code> ngoài <code>[−1, +1]</code> (vd <code>1.24</code> hay <code>−2.77</code>), chắc chắn bạn bấm nhầm — thường do quên dấu căn <code>√</code> hoặc chỉ chia cho <code>S<sub>xx</sub></code> (ra hệ số góc <code>β̂<sub>1</sub></code> thay vì <code>r</code>!).</li>
  <li><strong>Kiểm dấu bằng mắt:</strong> Liếc nhanh bảng số: khi <code>x</code> tăng mà <code>y</code> giảm thì gạch ngay mọi đáp án dương cho <code>r</code> và <code>t<sub>0</sub></code>!</li>
  <li><strong>Kiểm tổng bình phương:</strong> Luôn có <code>0 ≤ SS<sub>R</sub> ≤ SS<sub>T</sub></code> và <code>SS<sub>R</sub> + SS<sub>E</sub> = SS<sub>T</sub></code>. Nhớ <code>r² &lt; |r|</code> khi <code>0 &lt; |r| &lt; 1</code>, nên <code>SS<sub>R</sub></code> LUÔN nhỏ hơn <code>|r| · SS<sub>T</sub></code>!</li>
  <li><strong>Phản xạ bậc tự do:</strong> Mọi kiểm định trong Chương 10 (β<sub>1</sub>, β<sub>0</sub>, phần dư ANOVA và ρ = 0) đều dùng <strong>df = n − 2</strong>. Không bao giờ chọn <code>n − 1</code>!</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Khi bạn theo dõi một hệ thống backend Node.js + PostgreSQL chạy thật — chẳng hạn trên <strong>cuongthai.com (nhật ký giám sát 12 giờ — số giả định)</strong> — kỹ sư thường quét nhanh tương quan bằng hàm tích hợp sẵn của PostgreSQL <code>SELECT CORR(active_users, cpu_pct) FROM hourly_metrics;</code>, hàm Excel <code>=CORREL(A2:A13, B2:B13)</code> hoặc Python <code>statistics.correlation()</code>. Xem chuyện gì xảy ra với ba cặp chỉ số thật hay gặp trên cùng một dashboard:</p>
<ul>
  <li><strong>Ca A (Tải tuyến tính thật — Người dùng online vs CPU %):</strong> <code>r = +0.9917</code>, <code>R² = 98.35%</code>, <code>t<sub>0</sub> = +24.42</code> (<code>P ≈ 0</code>). Mối quan hệ tuyến tính rất sạch — dùng tốt cho lập kế hoạch nâng cấp cấu hình trong khoảng tải đã đo.</li>
  <li><strong>Ca B (Bẫy biến gây nhiễu — Số người dùng Dark Mode vs số lỗi 5xx thô):</strong> Nhìn số đếm thô ra con số gây sốc <code>r = +0.9985</code> (<code>t<sub>0</sub> = +57.33</code>, <code>P ≈ 0</code>)! Một dev mới dễ hoảng hốt tưởng giao diện Dark Mode làm sập server! Tại sao ra vậy? Vì <strong>tổng lưu lượng (total traffic)</strong> tăng vọt vào buổi tối — kéo CẢ số người bật Dark Mode LẪN số lỗi 5xx tăng cùng lúc! Chỉ cần chuẩn hoá theo lưu lượng (<strong>tỷ lệ bật Dark Mode vs tỷ lệ lỗi 5xx %</strong>), tương quan lập tức tụt xuống <code>r = +0.4837</code>, <code>P = 0.1111</code> (không có ý nghĩa thống kê ở α = 0.05). Dark Mode hoàn toàn vô tội.</li>
  <li><strong>Ca C (Bẫy phi tuyến chữ U — Thời gian lưu cache TTL vs độ trễ p95):</strong> Đặt TTL quá ngắn (5 phút) thì liên tục hụt cache (142 ms); đặt 30 phút đạt điểm ngọt (48 ms); đặt quá dài (60 phút) gây đầy RAM và bão tính lại cache cũ (146 ms). Thế nhưng Pearson <code>r = +0.0634</code> (<code>P = 0.8449</code>) lại báo "không có tương quan tuyến tính"! Ai tin mù vào <code>r</code> mà không vẽ biểu đồ sẽ bỏ lỡ cơ hội giảm độ trễ gấp 3 lần.</li>
</ul>
<div class="note-ct">Kinh nghiệm cho kỳ OJT và vận hành thật cuongthai.com: chạy <code>CORR()</code> trong SQL hoặc Python để sàng lọc nhanh manh mối, rồi LUÔN (1) vẽ đồ thị phân tán xem có đường cong/ngoại lai không và (2) tự hỏi "có biến ẩn nào như lưu lượng hay khung giờ đang kéo cả hai số lên cùng lúc không?" trước khi sửa code production.</div>
<pre><code class="language-python"><span class="tok-comment"># 07-cong-ty-cuongthai.py — Nhật ký giám sát giả định cuongthai.com: tuyến tính vs biến gây nhiễu vs chữ U</span>
import math
from tk import t_cdf

def corr_stats(xs, ys):
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((a - mx) ** 2 for a in xs)
    syy = sum((b - my) ** 2 for b in ys)
    sxy = sum((a - mx) * (b - my) for a, b in zip(xs, ys))
    r = sxy / math.sqrt(sxx * syy)
    t0 = r * math.sqrt(n - 2) / math.sqrt(1.0 - r * r)
    p = 2.0 * (1.0 - t_cdf(abs(t0), n - 2))
    return r, r * r, t0, p

active_users =    [40, 55, 70, 95, 110, 85, 90, 125, 145, 170, 195, 220]
cpu_pct =         [19, 21, 29, 32,  41, 30, 35,  42,  52,  54,  66,  69]

total_req =       [400, 550, 700, 950, 1100, 850, 900, 1250, 1450, 1700, 1950, 2200]
dark_mode_users = [ 24,  34,  41,  58,   64,  52,  55,   74,   88,  102,  119,  132]
raw_5xx_errors =  [  4,   6,   7,   9,   11,   9,   9,   12,   15,   17,   20,   22]
dark_mode_share = [d / u for d, u in zip(dark_mode_users, active_users)]
err_rate_pct =    [e / q * 100.0 for e, q in zip(raw_5xx_errors, total_req)]

cache_ttl = [  5,  10,  15,  20,  25,  30,  35,  40,  45,  50,  55,  60]
p95_ms =    [142, 110,  84,  65,  52,  48,  49,  56,  70,  90, 116, 146]

r_a, r2_a, t_a, p_a = corr_stats(active_users, cpu_pct)
r_b_raw, r2_b_raw, t_b_raw, p_b_raw = corr_stats(dark_mode_users, raw_5xx_errors)
r_b_rate, r2_b_rate, t_b_rate, p_b_rate = corr_stats(dark_mode_share, err_rate_pct)
r_c, r2_c, t_c, p_c = corr_stats(cache_ttl, p95_ms)

print("=== Hypothetical cuongthai.com monitoring logs (n = 12) ===")
print(f"Case A (Users vs CPU %):             r = {r_a:+.4f}, R^2 = {r2_a:.4f}, t0 = {t_a:+.4f}, P = {p_a:.6f}")
print(f"Case B1 (Dark users vs raw 5xx):     r = {r_b_raw:+.4f}, R^2 = {r2_b_raw:.4f}, t0 = {t_b_raw:+.4f}, P = {p_b_raw:.6f}")
print(f"Case B2 (Dark share vs 5xx rate %):  r = {r_b_rate:+.4f}, R^2 = {r2_b_rate:.4f}, t0 = {t_b_rate:+.4f}, P = {p_b_rate:.4f}")
print(f"Case C (Cache TTL vs p95 U-curve):   r = {r_c:+.4f}, R^2 = {r2_c:.4f}, t0 = {t_c:+.4f}, P = {p_c:.4f}")</code></pre>
<div class="out">=== Hypothetical cuongthai.com monitoring logs (n = 12) ===
Case A (Users vs CPU %):             r = +0.9917, R^2 = 0.9835, t0 = +24.4248, P = 0.000000
Case B1 (Dark users vs raw 5xx):     r = +0.9985, R^2 = 0.9970, t0 = +57.3334, P = 0.000000
Case B2 (Dark share vs 5xx rate %):  r = +0.4837, R^2 = 0.2340, t0 = +1.7477, P = 0.1111
Case C (Cache TTL vs p95 U-curve):   r = +0.0634, R^2 = 0.0040, t0 = +0.2008, P = 0.8449</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Dashboard phân tích của công ty cho thấy r = 0.92 giữa việc dùng Tính năng X và tỷ lệ quay lại của khách hàng. Ta có nên ép tất cả người dùng dùng Tính năng X ngay không?"</strong>
    <br><em>Cách trả lời gọn:</em> Chưa vội! Tương quan không chứng minh nhân quả. Cần làm hai việc trước: (a) vẽ đồ thị phân tán xem có ngoại lai hay đường cong ẩn không (kiểu bộ tứ Anscombe), và (b) kiểm tra biến gây nhiễu hoặc thiên lệch chọn mẫu (ví dụ chính những người dùng vốn đã trung thành mới mày mò mở Tính năng X). Để chứng minh nhân quả, cần chạy A/B test ngẫu nhiên (hoặc phân tích nhân quả kiểm soát biến gây nhiễu).</li>
  <li><strong>"Nếu hệ số tương quan Pearson giữa X và Y bằng r = 0, hai biến đó có độc lập không? Cho một phản ví dụ cụ thể."</strong>
    <br><em>Cách trả lời gọn:</em> Không. Pearson <code>r</code> chỉ đo xu hướng <em>tuyến tính</em>. Một quan hệ phi tuyến đối xứng rất chặt — như <code>Y = X²</code> trên <code>X</code> đối xứng quanh 0 hay đường cong chữ U giữa cache TTL và độ trễ — vẫn cho <code>r ≈ 0</code> dù X quyết định mạnh Y. Độc lập suy ra <code>ρ = 0</code>, nhưng chiều ngược lại sai (trừ khi (X, Y) có phân phối chuẩn hai chiều).</li>
  <li><strong>"Hệ số tương quan r, hệ số góc β̂<sub>1</sub> và R² liên hệ nhau thế nào — và điều gì thay đổi nếu đổi X từ giây sang mili-giây?"</strong>
    <br><em>Cách trả lời gọn:</em> <code>β̂<sub>1</sub> = r · (s<sub>y</sub> / s<sub>x</sub>)</code> và trong hồi quy tuyến tính đơn <code>R² = r²</code>. Nhân X với 1,000 sẽ làm <code>β̂<sub>1</sub></code> bị chia 1,000 (vì hệ số góc mang đơn vị y/x), còn <code>r</code> và <code>R²</code> không có đơn vị nên giữ nguyên hoàn toàn.</li>
</ol>

<h3>★ Nâng cao ngoài giáo trình (không thi MAS291)</h3>
<p><em>Ghi chú: Ba nội dung dưới đây nằm ngoài trọng tâm đề thi MAS291 (ý 1 có xuất hiện như phần mở rộng trong Montgomery 11.8 cho mốc ρ<sub>0</sub> ≠ 0, còn ý 2–3 nằm ngoài Montgomery Chương 11). Đọc thêm để hiểu sâu hơn khi làm dự án và phỏng vấn.</em></p>
<ul>
  <li><strong>Kiểm định H<sub>0</sub>: ρ = ρ<sub>0</sub> (khi ρ<sub>0</sub> ≠ 0) và Khoảng tin cậy cho ρ (phép biến đổi Z của Fisher, Montgomery 11.8):</strong> Khi <code>ρ ≠ 0</code>, phân phối của <code>r</code> mẫu bị lệch (bị ép sát biên ±1) nên công thức t gọn không còn đúng. R. A. Fisher chứng minh rằng biến đổi <code>arctanh(r) = (1/2) · ln((1 + r) / (1 − r))</code> xấp xỉ phân phối chuẩn với trung bình <code>arctanh(ρ)</code> và phương sai <code>1 / (n − 3)</code>, cho thống kê kiểm định <code>Z<sub>0</sub> = [arctanh(r) − arctanh(ρ<sub>0</sub>)] · √(n − 3)</code> (khi n đủ lớn).</li>
  <li><strong>Hệ số tương quan hạng Spearman (r<sub>s</sub>):</strong> Thay vì dùng giá trị gốc, ta thay mỗi x<sub>i</sub>, y<sub>i</sub> bằng thứ hạng (1, 2, …, n) rồi tính Pearson <code>r</code> trên thứ hạng. Spearman <code>r<sub>s</sub></code> bắt được mọi quan hệ <em>đơn điệu</em> (kể cả đường cong mũ, logarit) và cực bền trước ngoại lai kiểu Bộ III của Anscombe! Trong Python 3.12+, chỉ cần gọi <code>statistics.correlation(x, y, method='ranked')</code>.</li>
  <li><strong>Góc nhìn hình học — Độ tương đồng cosin (cosine similarity) trong ML:</strong> Khi trừ đi trung bình của X và Y để tạo hai vector tâm hoá, Pearson <code>r</code> chính xác là cosine similarity giữa hai vector — đúng nền tảng tích vô hướng dùng trong tìm kiếm vector và embedding ở <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-2-3-tich-vo-huong">Math for ML 2.3</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Tình huống (số liệu giả định cuongthai.com):</strong> Bảy sinh viên ghi lại số bài quiz bấm giờ đã làm trên <code>/exam</code> (<code>x = [1, 2, 3, 4, 5, 6, 7]</code>) và điểm thi cuối kỳ MAS291 thang 10 (<code>y = [4.0, 5.2, 5.0, 6.4, 6.6, 8.0, 8.2]</code>).</p>
  <ol>
    <li><strong>Tính tay trên giấy trước:</strong> Tính <code>x̄</code>, <code>ȳ</code>, <code>S<sub>xx</sub></code>, <code>S<sub>yy</sub></code> và <code>S<sub>xy</sub></code> (gợi ý: <code>x̄ = 4</code> làm độ lệch <code>x<sub>i</sub> − x̄</code> cực đẹp: <code>−3, −2, −1, 0, 1, 2, 3</code>!).</li>
    <li>Tính hệ số tương quan <code>r</code>, <code>R²</code>, <code>SS<sub>R</sub></code> và <code>SS<sub>E</sub></code> tới 4 chữ số thập phân.</li>
    <li>Kiểm định <code>H<sub>0</sub>: ρ = 0</code> với đối thuyết <code>H<sub>1</sub>: ρ &gt; 0</code> (một phía phải!) ở <code>α = 0.05</code>: ghi rõ <code>df = n − 2</code>, tra <code>t<sub>0.05, 5</sub></code>, tính <code>t<sub>0</sub></code> và viết câu kết luận bằng lời (nhớ KHÔNG kết luận nhân quả!).</li>
    <li>Lưu và chạy chương trình Python kiểm chứng bên dưới để đối chiếu từng con số trung gian và lưu ý độ nhạy làm tròn khi <code>|r|</code> gần 1.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bài tính tay khớp <code>S<sub>xx</sub> = 28.0000</code>, <code>S<sub>yy</sub> = 14.7200</code>, <code>S<sub>xy</sub> = 19.8000</code>, <code>r = 0.9753</code>, <code>R² = 0.9512</code>, <code>SS<sub>R</sub> = 14.0014</code>, <code>SS<sub>E</sub> = 0.7186</code>, <code>t<sub>0</sub> = 9.8704</code> (nếu bạn thay số đã làm tròn sớm <code>r = 0.9753</code> vào <code>1 − r²</code> sẽ ra <code>9.8732</code> — lời nhắc hữu ích hãy giữ đủ chữ số trong máy tính khi <code>|r|</code> sát 1!), <code>t<sub>0.05, 5</sub> = 2.0150</code> và kết luận <strong>Bác bỏ H<sub>0</sub></strong>.</p>
</div>
<pre><code class="language-python"><span class="tok-comment"># 08-thuc-hanh.py — Script kiểm chứng phần thực hành (n = 7)</span>
import math
import statistics
from tk import t_cdf, t_ppf

x = [1, 2, 3, 4, 5, 6, 7]
y = [4.0, 5.2, 5.0, 6.4, 6.6, 8.0, 8.2]
n = len(x)
df = n - 2

mx, my = sum(x) / n, sum(y) / n
sxx = sum((a - mx) ** 2 for a in x)
syy = sum((b - my) ** 2 for b in y)
sxy = sum((a - mx) * (b - my) for a, b in zip(x, y))

r = sxy / math.sqrt(sxx * syy)
r_std = statistics.correlation(x, y)
r_sq = r ** 2
ss_r = r_sq * syy
ss_e = syy - ss_r
t0 = r * math.sqrt(df) / math.sqrt(1.0 - r_sq)
t_crit_1side = t_ppf(0.95, df)
p_1side = 1.0 - t_cdf(t0, df)

print(f"n = {n}, df = {df}, x_bar = {mx:.4f}, y_bar = {my:.4f}")
print(f"Sxx = {sxx:.4f}, Syy = {syy:.4f}, Sxy = {sxy:.4f}")
print(f"r (manual) = {r:.4f}, r (stdlib) = {r_std:.4f}")
print(f"R^2 = {r_sq:.4f} ({r_sq * 100:.2f}%)")
print(f"SSR = {ss_r:.4f}, SSE = {ss_e:.4f}")
print(f"H0: rho = 0 vs H1: rho &gt; 0 (alpha = 0.05): t0 = {t0:.4f}, t_(0.05, 5) = {t_crit_1side:.4f}, P = {p_1side:.4f}")
print(f"Decision: {'Reject H0' if t0 &gt; t_crit_1side else 'Fail to reject H0'}")</code></pre>
<div class="out">n = 7, df = 5, x_bar = 4.0000, y_bar = 6.2000
Sxx = 28.0000, Syy = 14.7200, Sxy = 19.8000
r (manual) = 0.9753, r (stdlib) = 0.9753
R^2 = 0.9512 (95.12%)
SSR = 14.0014, SSE = 0.7186
H0: rho = 0 vs H1: rho &gt; 0 (alpha = 0.05): t0 = 9.8704, t_(0.05, 5) = 2.0150, P = 0.0001
Decision: Reject H0</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pearson correlation coefficient — r (Hệ số tương quan mẫu Pearson)</span><span class="v">Đại lượng không đơn vị trong [−1, +1] đo chiều và độ chặt của quan hệ tuyến tính: r = S<sub>xy</sub> / √(S<sub>xx</sub>·S<sub>yy</sub>).</span></div>
  <div class="kv"><span class="k">Population correlation — ρ (Hệ số tương quan tổng thể)</span><span class="v">Hệ số tương quan tuyến tính thật chưa biết giữa X và Y trên toàn tổng thể, được ước lượng bằng r.</span></div>
  <div class="kv"><span class="k">Coefficient of determination — R² = r² (Hệ số xác định)</span><span class="v">Tỷ lệ biến thiên toàn phần của Y được đường hồi quy tuyến tính đơn giải thích: R² = SS<sub>R</sub> / SS<sub>T</sub> = r².</span></div>
  <div class="kv"><span class="k">Bivariate normal distribution (Phân phối chuẩn hai chiều)</span><span class="v">Mô hình phân phối chuẩn đồng thời cho cặp (X, Y) làm giả định cho kiểm định t của H<sub>0</sub>: ρ = 0.</span></div>
  <div class="kv"><span class="k">Correlation t-test — t<sub>0</sub> (Kiểm định t cho tương quan)</span><span class="v">t<sub>0</sub> = r·√(n − 2) / √(1 − r²) với df = n − 2; trùng khớp đại số với kiểm định hệ số góc H<sub>0</sub>: β<sub>1</sub> = 0.</span></div>
  <div class="kv"><span class="k">Confounding / lurking variable (Biến gây nhiễu / biến ẩn)</span><span class="v">Biến thứ ba giấu mặt kéo cả X và Y biến thiên cùng chiều, tạo r cao mà không có quan hệ nhân quả giữa X và Y.</span></div>
  <div class="kv"><span class="k">Anscombe's Quartet (Bộ tứ Anscombe, 1973)</span><span class="v">Bốn bộ dữ liệu 11 điểm kinh điển có cùng r ≈ 0.816 và đường hồi quy nhưng hình dạng đồ thị hoàn toàn khác nhau.</span></div>
  <div class="kv"><span class="k">Spurious correlation (Tương quan giả)</span><span class="v">Hệ số r cao đánh lừa do trùng hợp mẫu nhỏ hoặc hai chuỗi cùng tăng theo thời gian chứ không có liên hệ thực chất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Hệ số tương quan r (Montgomery 11.8):</strong> <code>r = S<sub>xy</sub> / √(S<sub>xx</sub>·S<sub>yy</sub>) ∈ [−1, +1]</code> không có đơn vị, đối xứng (<code>r(x, y) = r(y, x)</code>), và bất biến khi đổi đơn vị dương.</li>
  <li><strong>Mối nối chặt với hồi quy:</strong> <code>β̂<sub>1</sub> = r · (s<sub>y</sub> / s<sub>x</sub>)</code> (nên <strong>dấu(r) = dấu(β̂<sub>1</sub>)</strong> luôn đúng) và <strong>R² = r²</strong> (nên <code>SS<sub>R</sub> = r²·SS<sub>T</sub></code> và <code>SS<sub>E</sub> = (1 − r²)·SS<sub>T</sub></code>). Khi lấy căn từ R² về r, luôn nhớ xem dấu của <code>β̂<sub>1</sub></code>!</li>
  <li><strong>Tương quan ≠ Nhân quả:</strong> Giá trị <code>|r|</code> cao có thể đến từ biến gây nhiễu, nhân quả ngược hoặc xu hướng thời gian — không bao giờ kết luận X gây ra Y chỉ từ tương quan quan sát.</li>
  <li><strong>r chỉ đo quan hệ TUYẾN TÍNH (Anscombe 1973):</strong> Luôn vẽ biểu đồ phân tán trước — bốn hình dạng dữ liệu khác hẳn nhau có thể có cùng <code>r = 0.816</code>, còn đường cong chuẩn <code>y = x²</code> lại cho <code>r = 0</code>!</li>
  <li><strong>Kiểm định H<sub>0</sub>: ρ = 0:</strong> Dùng <code>t<sub>0</sub> = r·√(n − 2) / √(1 − r²)</code> với <strong>df = n − 2</strong> (không bao giờ dùng n − 1!) và chia đôi α cho kiểm định hai phía <code>H<sub>1</sub>: ρ ≠ 0</code>. Giá trị t<sub>0</sub> này trùng khớp tới từng chữ số với kiểm định hệ số góc Bài 10.5.</li>
  <li><strong>Bước tiếp theo:</strong> Tổng hợp toàn bộ Chương 10 — bình phương tối thiểu, σ̂², ANOVA, kiểm định t và tương quan — trong <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-7-lab">Bài 10.7 (🧪 Bài tập Chương 10 &amp; 🛠 Mốc dự án 9)</a>.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chuẩn mực về phân tích tương quan, chẩn đoán đồ thị phân tán và liên hệ với hồi quy tuyến tính.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Giáo trình miễn phí — Chương 12 hướng dẫn chi tiết cách tính Pearson r, R² và kiểm định ý nghĩa hệ số tương quan.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chuẩn Python 3 — statistics.correlation</span><span class="lc-sub">Tài liệu chính thức cho hàm tính tương quan Pearson (và Spearman theo hạng) ngay trong thư viện chuẩn Python.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Anscombe%27s_quartet" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Anscombe's quartet (1973) — Wikipedia</span><span class="lc-sub">Bối cảnh và hình vẽ của bốn bộ dữ liệu kinh điển do Francis Anscombe công bố để chứng minh vì sao phải luôn vẽ dữ liệu trước khi tin r.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-2-4-hai-bien">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Học sâu: Quan hệ hai biến &amp; Nghịch lý Simpson (Statistics &amp; Data Science 2.4)</span><span class="lc-sub">Xem biến gây nhiễu có thể đảo ngược hoàn toàn dấu tương quan khi gộp nhóm dữ liệu như thế nào.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Học sâu: Vượt qua câu "tương quan ≠ nhân quả" (Statistics &amp; Data Science 9.1)</span><span class="lc-sub">Tìm hiểu khung kết cục tiềm năng và cách nhà khoa học dữ liệu thực sự ước lượng tác động nhân quả.</span></span>
</a>
<a class="link-card" href="/courses/machine-learning/learn?lessonSlug=ml-2-3-tuong-quan">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">Liên quan: Tương quan khác nhân quả trong ML (Machine Learning 2.3)</span><span class="lc-sub">Vì sao mô hình dự đoán vẫn sụp đổ ngoài thực tế nếu học nhầm tương quan giả.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thi thật MAS291 PT &amp; FE</span><span class="lc-sub">Thực chiến bấm giờ với câu hỏi thật về tính r, SS<sub>R</sub> = r²·SS<sub>T</sub> và giá trị tới hạn kiểm định H<sub>0</sub>: ρ = 0.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.7 — 🧪 Exercises 10: regression & correlation + 🛠 Project milestone 9|||10.7 — 🧪 Bài tập chương 10: hồi quy & tương quan + 🛠 Mốc dự án 9",
      slug: "mas291-d10-7-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp hồi quy tuyến tính đơn và tương quan (Sxx, Sxy, σ̂², se, R², kiểm định t/ANOVA, đọc bảng Excel, r và ρ = 0), lời giải kiểm bằng Python thật, và Mốc dự án 9.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 10 · Lesson 10.7 · Lab &amp; Project Milestone 9 (Montgomery 11.1–11.4, 11.8 · FLM sessions 51–56)</span>
<h2>Master simple linear regression and correlation end to end — eight real-exam exercises and Project Milestone 9</h2>
<p class="lead">Across lessons 10.3 to 10.6 you learned how to fit a least-squares line, measure its noise and R², test its slope and intercept with t and ANOVA F, and measure linear association with r. This lab combines every piece into one six-step workflow, eight exam-grade exercises (all verified with real Python runs), and Milestone 9 of your Computer Project.</p>
<p>This lab synthesises <strong>Montgomery &amp; Runger sections 11.1–11.4 and 11.8</strong> (plus 11.5 CI for β<sub>1</sub> as read-more), corresponding to <strong>FLM sessions 51–56 (CLO9)</strong>. Before starting, you can review the four concept lessons (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">10.3 Least squares</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">10.4 Properties &amp; R²</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">10.5 Hypothesis tests</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">10.6 Correlation</a>) or the quick summary videos (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hoi-quy">10.1</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-suy-luan-hoi-quy">10.2</a>).</p>

<h3>0. How to solve any Chapter 10 problem — six steps from raw data to inference</h3>
<p>Every regression and correlation problem on MAS291 Progress Test 3 and the Final Exam enters this pipeline at one of four doors (raw pairs, five sums, an Excel <code>SUMMARY OUTPUT</code> table, or given r and SS<sub>T</sub>) and follows the exact same six steps.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Identify the input door</span><span class="lz-d">Check what is given: raw (x<sub>i</sub>, y<sub>i</sub>) pairs, 5 summary sums (Σx, Σy, Σx², Σy², Σxy), an Excel SUMMARY OUTPUT table, or summary stats (SS<sub>T</sub>, r, n).</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Compute S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></span><span class="lz-d">Subtract the correction term (Σx)²/n, (Σx)(Σy)/n, (Σy)²/n. Check signs immediately: S<sub>xx</sub> &gt; 0 and S<sub>yy</sub> ≥ 0 always; S<sub>xy</sub> carries the sign of the slope and r.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fit β̂<sub>1</sub>, β̂<sub>0</sub> &amp; predict</span><span class="lz-d">Compute β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> and β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄. Predict ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x only inside the observed x-range; flag any extrapolation.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Split SS<sub>T</sub> &amp; get σ̂², se, R²</span><span class="lz-d">Compute SS<sub>R</sub> = β̂<sub>1</sub>S<sub>xy</sub>, SS<sub>E</sub> = S<sub>yy</sub> − SS<sub>R</sub>, σ̂² = SS<sub>E</sub> / (n − 2), se(β̂<sub>1</sub>), se(β̂<sub>0</sub>), and R² = SS<sub>R</sub> / SS<sub>T</sub> = r².</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Run t-test / ANOVA F / ρ-test</span><span class="lz-d">Always use df = n − 2. For non-zero null values β<sub>1,0</sub> or β<sub>0,0</sub>, compute t<sub>0</sub> = (estimate − null) / se yourself — never copy Excel's t Stat!</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">State conclusion &amp; guardrails</span><span class="lz-d">Write "reject / fail to reject H<sub>0</sub> at α", check residuals for curves or outliers, and never claim causation from observational correlation.</span></div></div>

<h3>English keywords in the problem — spot the exact formula at once</h3>
<table><thead><tr><th>English phrase in the exam</th><th>Meaning</th><th>Formula / rule triggered</th></tr></thead><tbody>
<tr><td><code>estimated regression line of y on x</code></td><td>Fitted least-squares line</td><td>ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x, with β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> and β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄</td></tr>
<tr><td><code>slope</code> / <code>y-intercept</code></td><td>Change in ŷ per +1 unit of x / predicted ŷ at x = 0</td><td>Watch the order in the prompt! Sometimes the question prints slope first, intercept second</td></tr>
<tr><td><code>residuals</code></td><td>Vertical error: actual minus predicted</td><td>e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub> (never ŷ<sub>i</sub> − y<sub>i</sub>); OLS minimizes SS<sub>E</sub> = Σe<sub>i</sub>²</td></tr>
<tr><td><code>total corrected sum of squares</code> (SS<sub>T</sub>)</td><td>Total variation of y around ȳ</td><td>SS<sub>T</sub> = S<sub>yy</sub> = SS<sub>R</sub> + SS<sub>E</sub>; given r, SS<sub>R</sub> = r²·SS<sub>T</sub> (must square r!)</td></tr>
<tr><td><code>standard error of estimate</code> (σ̂ or s)</td><td>Estimated noise SD around the line</td><td>σ̂ = √(SS<sub>E</sub> / (n − 2)) — divide by n − 2, never n − 1</td></tr>
<tr><td><code>se(β̂<sub>1</sub>)</code> / <code>se(β̂<sub>0</sub>)</code></td><td>Standard error of slope / y-intercept</td><td>se(β̂<sub>1</sub>) = √(σ̂² / S<sub>xx</sub>); se(β̂<sub>0</sub>) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>))</td></tr>
<tr><td><code>SUMMARY OUTPUT</code> / <code>t Stat</code></td><td>Excel regression output table</td><td><code>Multiple R</code> = |r| ≥ 0 (sign comes from slope); <code>t Stat</code> tests "= 0" only</td></tr>
<tr><td><code>test H<sub>0</sub>: β<sub>0</sub> = c</code> or <code>H<sub>0</sub>: β<sub>1</sub> = c</code></td><td>Hypothesis test with non-zero benchmark c</td><td>t<sub>0</sub> = (Coeff − c) / SE, df = n − 2 (do NOT read <code>t Stat</code>)</td></tr>
<tr><td><code>correlation coefficient r</code> / <code>test H<sub>0</sub>: ρ = 0</code></td><td>Linear strength &amp; significance test</td><td>r = S<sub>xy</sub> / √(S<sub>xx</sub>S<sub>yy</sub>); t<sub>0</sub> = r√(n − 2) / √(1 − r²), df = n − 2</td></tr>
<tr><td><code>predict outside the range of x</code></td><td>Extrapolation warning</td><td>Formula gives a number, but the linear assumption is unverified outside [x<sub>min</sub>, x<sub>max</sub>]</td></tr>
</tbody></table>

<h3>Decision map: look at the givens and walk straight to the right branch</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Raw data (x<sub>i</sub>, y<sub>i</sub>) or 5 sums (Σx, Σy, Σx², Σy², Σxy)</div><div class="lz-nsub">Compute S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> using the shortcut formulas (never drop the / n term) → β̂<sub>1</sub>, β̂<sub>0</sub>, SS<sub>E</sub> = S<sub>yy</sub> − β̂<sub>1</sub>S<sub>xy</sub>, r, R².</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Summary regression stats (n, SS<sub>E</sub>, x̄, S<sub>xx</sub> or σ̂)</div><div class="lz-nsub">Go straight to σ̂² = SS<sub>E</sub> / (n − 2), then se(β̂<sub>1</sub>) = σ̂ / √S<sub>xx</sub> or se(β̂<sub>0</sub>) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>). Remember to square x̄!</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Given SS<sub>T</sub> and correlation r (or R²)</div><div class="lz-nsub">In simple linear regression R² = r², so SS<sub>R</sub> = r² · SS<sub>T</sub> and SS<sub>E</sub> = (1 − r²) · SS<sub>T</sub>. Never multiply SS<sub>T</sub> by |r| without squaring.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Excel SUMMARY OUTPUT (blank cells or non-zero null)</div><div class="lz-nsub">Recover missing cells via df<sub>E</sub> = n − 2, SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>, MS = SS / df, F = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>slope</sub>². Recompute t<sub>0</sub> manually whenever the null value ≠ 0.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Given n and r, asked to test H<sub>0</sub>: ρ = 0 or find critical values</div><div class="lz-nsub">Use t<sub>0</sub> = r√(n − 2) / √(1 − r²) with df = n − 2. Check one-sided (α) vs two-sided (α/2) before reading the t-table.</div></div></div></div>

<h3>The chapter's formulas — every formula with its conditions</h3>
<div class="formula"><span class="lbl">11.2 — Least squares &amp; corrected sums (n ≥ 3, S<sub>xx</sub> &gt; 0)</span>S<sub>xx</sub> = Σx<sub>i</sub>² − (Σx<sub>i</sub>)² / n &nbsp;·&nbsp; S<sub>yy</sub> = Σy<sub>i</sub>² − (Σy<sub>i</sub>)² / n &nbsp;·&nbsp; S<sub>xy</sub> = Σx<sub>i</sub>y<sub>i</sub> − (Σx<sub>i</sub>)(Σy<sub>i</sub>) / n<br>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> &nbsp;·&nbsp; β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄ &nbsp;·&nbsp; ŷ<sub>i</sub> = β̂<sub>0</sub> + β̂<sub>1</sub>x<sub>i</sub> &nbsp;·&nbsp; e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub></div>
<div class="formula"><span class="lbl">11.3 — Variance estimate, standard errors &amp; R² (errors ε<sub>i</sub> independent, mean 0, constant variance σ²)</span>SS<sub>T</sub> = S<sub>yy</sub> = SS<sub>R</sub> + SS<sub>E</sub> &nbsp;·&nbsp; SS<sub>R</sub> = β̂<sub>1</sub>S<sub>xy</sub> &nbsp;·&nbsp; SS<sub>E</sub> = S<sub>yy</sub> − β̂<sub>1</sub>S<sub>xy</sub> &nbsp;·&nbsp; R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub><br>σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) &nbsp;·&nbsp; se(β̂<sub>1</sub>) = √(σ̂² / S<sub>xx</sub>) &nbsp;·&nbsp; se(β̂<sub>0</sub>) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>))</div>
<div class="formula"><span class="lbl">11.4 (+ 11.5 read-more) — Hypothesis tests, ANOVA F &amp; CI (normal errors ε<sub>i</sub> ~ N(0, σ²), df = n − 2)</span>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>) &nbsp;·&nbsp; t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>) &nbsp;·&nbsp; F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>(β<sub>1</sub> = 0)²<br>100(1 − α)% CI for β<sub>1</sub> (11.5 read-more): β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)</div>
<div class="formula"><span class="lbl">11.8 — Pearson correlation &amp; test H<sub>0</sub>: ρ = 0 (bivariate normal (X, Y) for inference, df = n − 2)</span>r = S<sub>xy</sub> / √(S<sub>xx</sub> · S<sub>yy</sub>) ∈ [−1, +1] &nbsp;·&nbsp; R² = r² &nbsp;·&nbsp; β̂<sub>1</sub> = r · (s<sub>y</sub> / s<sub>x</sub>)<br>t<sub>0</sub> = r · √(n − 2) / √(1 − r²) &nbsp;(= exact same t<sub>0</sub> as testing H<sub>0</sub>: β<sub>1</sub> = 0)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The four fastest ways to lose marks in Chapter 10.</strong> (1) Using <strong>df = n − 1</strong> instead of <strong>df = n − 2</strong> in σ̂², t-tests, or t-table lookups — estimating two parameters (β̂<sub>0</sub> and β̂<sub>1</sub>) consumes <em>two</em> degrees of freedom. (2) Multiplying SS<sub>T</sub> by r instead of <strong>r²</strong> to get SS<sub>R</sub>. (3) Copying Excel's <code>t Stat</code> when the exam tests a <em>non-zero</em> null value like H<sub>0</sub>: β<sub>0</sub> = 46 or H<sub>0</sub>: β<sub>1</sub> = 5.0. (4) Forgetting that Excel's <code>Multiple R</code> is always <strong>non-negative</strong> (|r|) — if the slope is negative, r is negative!</p></div>

<h3>1. Map: which exercise trains which section</h3>
<table><thead><tr><th>Ex.</th><th>Core skills trained</th><th>Montgomery &amp; Lesson</th><th>Level</th><th>Main trap guarded</th></tr></thead><tbody>
<tr><td>1</td><td>Units, OLS objective, residuals, df = n − 2, r = ±1/0, SS<sub>R</sub> = r²SS<sub>T</sub></td><td>11.1–11.3, 11.8 · 10.3–10.6</td><td>Warm-up</td><td>Forgetting to square r; df = n − 1</td></tr>
<tr><td>2</td><td>Full hand table from raw (x, y), prediction, extrapolation, Σe<sub>i</sub> = 0 &amp; Σx<sub>i</sub>e<sub>i</sub> = 0</td><td>11.2 · 10.3</td><td>Core</td><td>Extrapolating far past x<sub>max</sub>; flipping e<sub>i</sub> = ŷ − y</td></tr>
<tr><td>3</td><td>Five summary sums with negative slope, σ̂², se(β̂<sub>1</sub>), se(β̂<sub>0</sub>), R²</td><td>11.2–11.3 · 10.3, 10.4</td><td>Core</td><td>Dropping / n; forgetting x̄² inside se(β̂<sub>0</sub>)</td></tr>
<tr><td>4</td><td>Two-sided &amp; one-sided t-tests on β<sub>1</sub> (β<sub>1,0</sub> = 0 and 5.0), ANOVA F<sub>0</sub> = t<sub>0</sub>², 95% CI</td><td>11.4 (+ 11.5) · 10.5</td><td>Core+</td><td>Confusing two-sided vs one-sided critical value</td></tr>
<tr><td>5</td><td>Reverse-engineering blank Excel SUMMARY OUTPUT &amp; non-zero null tests on β<sub>0</sub>, β<sub>1</sub></td><td>11.3–11.4 · 10.4, 10.5</td><td>Exam</td><td>Copying <code>t Stat</code> when null ≠ 0; sign of <code>Multiple R</code></td></tr>
<tr><td>6</td><td>Pearson r by hand, unit invariance, testing H<sub>0</sub>: ρ = 0, exact t<sub>0</sub>(ρ) = t<sub>0</sub>(β<sub>1</sub>)</td><td>11.8 · 10.6</td><td>Exam</td><td>Wrong df = n − 1 in critical value; early rounding near |r| ≈ 1</td></tr>
<tr><td>7</td><td>Numerical counter-examples: parabola y = x² + 2, leverage outlier, confounding growth</td><td>11.1, 11.8 · 10.3, 10.6</td><td>Synthesis</td><td>Claiming r = 0 means independent or high r means causation</td></tr>
<tr><td>8</td><td>Long English FE-style problem integrating all 4 lessons (a)–(d)</td><td>11.2–11.4, 11.8 · 10.3–10.6</td><td>FE-level</td><td>Reading long English stems cleanly &amp; checking every identity</td></tr>
</tbody></table>

<h3>2. Starter code: the Chapter 10 Python toolbox (standard library only)</h3>
<p>Copy <code>tk.py</code> from the course folder into your working directory, save the script below as <code>01-khoi-dau.py</code>, and run <code>python3 01-khoi-dau.py</code> (Mac/Linux) or <code>py 01-khoi-dau.py</code> (Windows). Always solve every exercise <strong>on paper first</strong>, then use this toolbox to verify every intermediate number.</p>
<pre><code class="language-python">import math
from statistics import mean, linear_regression, correlation
from tk import *


def ols_from_pairs(xs, ys):
    n = len(xs)
    xb, yb = mean(xs), mean(ys)
    sxx = sum((x - xb) ** 2 for x in xs)
    syy = sum((y - yb) ** 2 for y in ys)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    return _ols_summary(n, xb, yb, sxx, syy, sxy)


def ols_from_sums(n, sx, sy, sxx_raw, syy_raw, sxy_raw):
    xb, yb = sx / n, sy / n
    sxx = sxx_raw - (sx ** 2) / n
    syy = syy_raw - (sy ** 2) / n
    sxy = sxy_raw - (sx * sy) / n
    return _ols_summary(n, xb, yb, sxx, syy, sxy)


def _ols_summary(n, xb, yb, sxx, syy, sxy):
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    ssr = b1 * sxy
    sse = syy - ssr
    df = n - 2
    s2 = sse / df
    s = math.sqrt(s2)
    se_b1 = math.sqrt(s2 / sxx)
    se_b0 = math.sqrt(s2 * (1 / n + (xb ** 2) / sxx))
    r2 = ssr / syy if syy &gt; 0 else 0.0
    r = sxy / math.sqrt(sxx * syy) if syy &gt; 0 else 0.0
    t_b1 = b1 / se_b1 if se_b1 &gt; 0 else 0.0
    p_b1 = 2 * (1 - t_cdf(abs(t_b1), df))
    f0 = ssr / s2 if s2 &gt; 0 else 0.0
    return {
        "n": n, "xb": xb, "yb": yb, "sxx": sxx, "syy": syy, "sxy": sxy,
        "b1": b1, "b0": b0, "ssr": ssr, "sse": sse, "sst": syy, "df": df,
        "s2": s2, "s": s, "se_b1": se_b1, "se_b0": se_b0,
        "r2": r2, "r": r, "t_b1": t_b1, "p_b1": p_b1, "f0": f0,
    }


def corr_test(r, n):
    df = n - 2
    t0 = r * math.sqrt(df) / math.sqrt(1 - r ** 2)
    p_two = 2 * (1 - t_cdf(abs(t0), df))
    return t0, df, p_two


if __name__ == "__main__":
    xs = [1, 2, 3, 4, 5, 6]
    ys = [12, 17, 20, 26, 29, 34]
    res = ols_from_pairs(xs, ys)
    lr = linear_regression(xs, ys)
    r_std = correlation(xs, ys)
    t_r, df_r, p_r = corr_test(res["r"], res["n"])

    print("=== Demo bo do nghe Chuong 10 (n = 6) ===")
    print("Sxx =", round(res["sxx"], 4), " Sxy =", round(res["sxy"], 4), " Syy =", round(res["syy"], 4))
    print("b1 =", round(res["b1"], 4), " b0 =", round(res["b0"], 4), " | stdlib:", round(lr.slope, 4), round(lr.intercept, 4))
    print("SSE =", round(res["sse"], 4), " s^2 =", round(res["s2"], 4), " s =", round(res["s"], 4))
    print("se(b1) =", round(res["se_b1"], 4), " se(b0) =", round(res["se_b0"], 4))
    print("R^2 =", round(res["r2"], 4), " r =", round(res["r"], 4), " | stdlib r =", round(r_std, 4))
    print("t0(b1=0) =", round(res["t_b1"], 4), " t0(rho=0) =", round(t_r, 4), " F0 =", round(res["f0"], 4), " t0^2 =", round(res["t_b1"] ** 2, 4))
    print("df =", res["df"], " P-value (2-sided) =", round(res["p_b1"], 6))</code></pre>
<div class="out">=== Demo bo do nghe Chuong 10 (n = 6) ===
Sxx = 17.5  Sxy = 76.0  Syy = 332
b1 = 4.3429  b0 = 7.8  | stdlib: 4.3429 7.8
SSE = 1.9429  s^2 = 0.4857  s = 0.6969
se(b1) = 0.1666  se(b0) = 0.6488
R^2 = 0.9941  r = 0.9971  | stdlib r = 0.9971
t0(b1=0) = 26.0678  t0(rho=0) = 26.0678  F0 = 679.5294  t0^2 = 679.5294
df = 4  P-value (2-sided) = 1.3e-05</div>

<h3>3. The eight exercises</h3>
<p>Work through all eight exercises on paper before scrolling to the Reference Solutions. Every dataset below is a fresh illustrative example designed to match MAS291 exam patterns without copying any real exam item.</p>

<h3>Exercise 1 — Concepts, assumptions, and quick identities (Montgomery 11.1–11.3, 11.8 · see lessons 10.3–10.6)</h3>
<p>Answer each short diagnostic item clearly and state the exact reason:</p>
<ol>
<li>In a simple linear regression, if the independent variable x is measured in <em>milliseconds</em>, what unit must the dependent variable y have?</li>
<li>Which sum of squares does the method of least squares minimize: SS<sub>T</sub>, SS<sub>R</sub>, or SS<sub>E</sub>? Write its formula in terms of y<sub>i</sub> and ŷ<sub>i</sub>.</li>
<li>Define a <em>residual</em> e<sub>i</sub> and explain in one sentence what the slope β̂<sub>1</sub> measures.</li>
<li>Under the standard normal-error model, is β̂<sub>0</sub> an unbiased estimator of β<sub>0</sub>? What is the exact distribution and degrees of freedom of (β̂<sub>0</sub> − β<sub>0</sub>) / se(β̂<sub>0</sub>)?</li>
<li>Compare two datasets: Dataset A has r = −1.0 and Dataset B has r = 0.0. Does Dataset A mean all points lie on a horizontal line? Does Dataset B guarantee that X and Y have no relationship at all?</li>
<li>Suppose a simple linear regression analysis yields total corrected sum of squares SS<sub>T</sub> = 240,000 and sample correlation r = −0.85. Compute R², the regression sum of squares SS<sub>R</sub>, and the error sum of squares SS<sub>E</sub>.</li>
</ol>

<h3>Exercise 2 — Fitting by hand from raw data, residuals, and extrapolation (Montgomery 11.2 · see lesson 10.3)</h3>
<p>An engineering student load-tests a simulated Node.js API endpoint at n = 6 concurrency levels x (in tens of concurrent users) and records p95 latency y (in ms):</p>
<table><thead><tr><th>Run i</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead><tbody>
<tr><td>Concurrent users x<sub>i</sub> (×10)</td><td>1</td><td>4</td><td>5</td><td>7</td><td>8</td><td>11</td></tr>
<tr><td>p95 latency y<sub>i</sub> (ms)</td><td>39</td><td>64</td><td>72</td><td>86</td><td>96</td><td>123</td></tr>
</tbody></table>
<ol>
<li>Compute Σx<sub>i</sub>, Σy<sub>i</sub>, Σx<sub>i</sub>², Σy<sub>i</sub>², Σx<sub>i</sub>y<sub>i</sub>, and then S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>.</li>
<li>Find the least-squares estimates β̂<sub>1</sub> and β̂<sub>0</sub> and write the fitted regression line ŷ.</li>
<li>Predict p95 latency at x = 6 (60 users) and at x = 25 (250 users). Which prediction is safe interpolation and which is dangerous extrapolation? Why?</li>
<li>Compute all six fitted values ŷ<sub>i</sub> and residuals e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>. Verify directly that Σe<sub>i</sub> = 0, Σx<sub>i</sub>e<sub>i</sub> = 0, and Σe<sub>i</sub>² = S<sub>yy</sub> − β̂<sub>1</sub>S<sub>xy</sub>.</li>
</ol>

<h3>Exercise 3 — From five summary sums to σ̂², se(β̂<sub>1</sub>), se(β̂<sub>0</sub>), and R² (Montgomery 11.2–11.3 · see lessons 10.3, 10.4)</h3>
<p>In a simulated study of n = 10 students preparing for a programming quiz, x is daily hours spent scrolling short videos during exam week and y is the quiz score (out of 100). The summary sums are:</p>
<p>Σx<sub>i</sub> = 50, &nbsp; Σy<sub>i</sub> = 680, &nbsp; Σx<sub>i</sub>² = 310, &nbsp; Σy<sub>i</sub>² = 48,320, &nbsp; Σx<sub>i</sub>y<sub>i</sub> = 3,070.</p>
<ol>
<li>Compute S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> and find the fitted regression line ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x. Explain the sign of β̂<sub>1</sub>.</li>
<li>Compute SS<sub>R</sub>, SS<sub>E</sub>, the unbiased error variance estimate σ̂², and the standard error of estimate σ̂ (state the degrees of freedom explicitly).</li>
<li>Compute the estimated standard errors se(β̂<sub>1</sub>) and se(β̂<sub>0</sub>).</li>
<li>Compute R² and r (with its proper sign), and interpret R² in one plain sentence.</li>
</ol>

<h3>Exercise 4 — Hypothesis testing on the slope, ANOVA F<sub>0</sub> = t<sub>0</sub>², and 95% CI (Montgomery 11.4, 11.5 read-more · see lesson 10.5)</h3>
<p>A data-engineering team runs n = 14 batch ETL jobs (simulated data), recording input size x (GB) and runtime y (seconds). Summary statistics are:</p>
<p>n = 14, &nbsp; x̄ = 12, &nbsp; ȳ = 85, &nbsp; S<sub>xx</sub> = 180, &nbsp; S<sub>xy</sub> = 990, &nbsp; S<sub>yy</sub> = 5,697.</p>
<ol>
<li>Compute β̂<sub>1</sub>, β̂<sub>0</sub>, SS<sub>R</sub>, SS<sub>E</sub>, σ̂², and se(β̂<sub>1</sub>).</li>
<li>Test significance of regression H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0 at α = 0.05 (use t<sub>0.025, 12</sub> = 2.179).</li>
<li>Construct the complete ANOVA table (Source, df, SS, MS, F<sub>0</sub>) and verify that F<sub>0</sub> = t<sub>0</sub>².</li>
<li>The team's SLA states that runtime should not grow faster than 5.0 seconds per GB. Test H<sub>0</sub>: β<sub>1</sub> = 5.0 vs H<sub>1</sub>: β<sub>1</sub> &gt; 5.0 at α = 0.05 (use t<sub>0.05, 12</sub> = 1.782). Contrast this conclusion with part (2).</li>
<li><em>(Read-more, Montgomery 11.5)</em> Construct a 95% two-sided confidence interval for β<sub>1</sub> and verify its duality with part (2).</li>
</ol>

<h3>Exercise 5 — Decoding a blank Excel SUMMARY OUTPUT table and testing non-zero nulls (Montgomery 11.3–11.4 · see lessons 10.4, 10.5)</h3>
<p>An engineer regresses microservice response time y (ms) on cache size x (GB) across n = 12 configurations (simulated data). Six cells <code>[A]</code>–<code>[F]</code> in Excel's <code>SUMMARY OUTPUT</code> are missing:</p>
<table><thead><tr><th>Regression Statistics</th><th>Value</th><th>ANOVA</th><th>df</th><th>SS</th><th>MS</th><th>F</th></tr></thead><tbody>
<tr><td>Multiple R</td><td>0.816497</td><td>Regression</td><td>1</td><td><strong>[C]</strong></td><td>90.0000</td><td><strong>[E]</strong></td></tr>
<tr><td>R Square</td><td><strong>[A]</strong></td><td>Residual</td><td><strong>[B]</strong></td><td>45.0000</td><td><strong>[D]</strong></td><td>—</td></tr>
<tr><td>Standard Error</td><td>2.121320</td><td>Total</td><td>11</td><td>135.0000</td><td>—</td><td>—</td></tr>
<tr><td>Observations</td><td>12</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>
</tbody></table>
<table><thead><tr><th>Coefficients Table</th><th>Coefficients</th><th>Standard Error</th><th>t Stat</th></tr></thead><tbody>
<tr><td>Intercept</td><td>55.0000</td><td>3.409545</td><td>16.1312</td></tr>
<tr><td>Cache Size (X Variable 1)</td><td>−0.7500</td><td>0.167705</td><td><strong>[F]</strong></td></tr>
</tbody></table>
<ol>
<li>Recover all six missing cells <code>[A]</code>, <code>[B]</code>, <code>[C]</code>, <code>[D]</code>, <code>[E]</code>, and <code>[F]</code>, and check that <code>[E] = [F]²</code>.</li>
<li>What is the sample correlation coefficient r (with sign)? Why would copying <code>Multiple R</code> directly lose marks?</li>
<li>Test H<sub>0</sub>: β<sub>0</sub> = 46 vs H<sub>1</sub>: β<sub>0</sub> ≠ 46 at α = 0.05 (t<sub>0.025, 10</sub> = 2.228).</li>
<li>Test H<sub>0</sub>: β<sub>1</sub> = −0.50 vs H<sub>1</sub>: β<sub>1</sub> &lt; −0.50 at α = 0.05 (t<sub>0.05, 10</sub> = 1.812).</li>
</ol>

<h3>Exercise 6 — Pearson r by hand, unit invariance, and testing H<sub>0</sub>: ρ = 0 (Montgomery 11.8 · see lesson 10.6)</h3>
<p><strong>Part A.</strong> For n = 7 coding practice sessions (simulated data), x is practice duration (hours) and y is automated unit-test score (out of 100):</p>
<table><thead><tr><th>Session i</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr></thead><tbody>
<tr><td>Hours x<sub>i</sub></td><td>1</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>9</td></tr>
<tr><td>Score y<sub>i</sub></td><td>52</td><td>62</td><td>68</td><td>70</td><td>78</td><td>82</td><td>92</td></tr>
</tbody></table>
<ol>
<li>Compute S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub>, and Pearson correlation r.</li>
<li>If we convert x from hours to minutes (x' = 60x) and rescale y to a 10-point grade (y' = y / 10), what happens to r? What happens to β̂<sub>1</sub>?</li>
<li>Test H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0 at α = 0.05 (t<sub>0.025, 5</sub> = 2.571) and verify that t<sub>0</sub>(ρ = 0) equals t<sub>0</sub>(β<sub>1</sub> = 0) from Exercise 4's slope formula.</li>
</ol>
<p><strong>Part B.</strong> In a separate mechanical study of n = 22 spot welds, the sample correlation between weld diameter and shear strength is r = 0.48.</p>
<ol>
<li>Test H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ &gt; 0 at α = 0.01 (t<sub>0.01, 20</sub> = 2.528, t<sub>0.01, 21</sub> = 2.518).</li>
<li>If instead we wanted a two-sided test H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0 at α = 0.02, what are the exact critical values?</li>
</ol>

<h3>Exercise 7 — Three numerical counter-examples for correlation traps (Montgomery 11.1, 11.8 · see lessons 10.3, 10.6)</h3>
<p>Compute r and the two-sided P-value for H<sub>0</sub>: ρ = 0 in each mini-case (all simulated data) and explain the lesson in one sentence:</p>
<ol>
<li><strong>(a) Exact nonlinear curve:</strong> x = [−3, −2, −1, 0, 1, 2, 3], y = x² + 2 = [11, 6, 3, 2, 3, 6, 11].</li>
<li><strong>(b) One high-leverage outlier:</strong> start with 6 flat noisy points x = [1, 2, 3, 4, 5, 6], y = [10, 11, 9, 10, 11, 9]; then append a single extreme point (20, 45). Compare r and P before vs after.</li>
<li><strong>(c) Confounding growth variable:</strong> over 8 months, site traffic grows from 10k to 65k requests (<code>[10, 15, 20, 28, 35, 44, 52, 65]</code> thousand), raw Dark-Mode user counts are <code>[3100, 4620, 6100, 8680, 10550, 13400, 15800, 19600]</code>, and raw 5xx errors are <code>[21, 28, 42, 53, 72, 85, 106, 128]</code>. Compare r on raw counts vs r on rates (divided by total traffic).</li>
</ol>

<h3>Exercise 8 — Long English Final-Exam-style problem integrating all of Chapter 10 (Montgomery 11.2–11.4, 11.8 · see lessons 10.3–10.6)</h3>
<p><strong>Cloud Infrastructure Telemetry Study.</strong> A cloud systems engineer collects telemetry from a random sample of n = 16 application servers operating under normal load (active connections ranging from 40 to 200). Let x denote the number of active TCP connections and y denote the observed CPU utilization (%). The summary sums are:</p>
<p>Σx<sub>i</sub> = 1,920, &nbsp; Σy<sub>i</sub> = 960, &nbsp; Σx<sub>i</sub>² = 262,400, &nbsp; Σy<sub>i</sub>² = 62,846, &nbsp; Σx<sub>i</sub>y<sub>i</sub> = 128,000.</p>
<p>Assume the standard simple linear regression assumptions hold. Given critical values: t<sub>0.05, 14</sub> = 1.761, t<sub>0.025, 14</sub> = 2.145, t<sub>0.005, 14</sub> = 2.977.</p>
<ol>
<li><strong>(a)</strong> Find the least-squares regression line of CPU utilization (y) on active connections (x). Predict expected CPU utilization at x = 140 connections and at x = 400 connections; explain why one answer is trustworthy and the other is physically impossible.</li>
<li><strong>(b)</strong> Compute SS<sub>R</sub>, SS<sub>E</sub>, σ̂², σ̂, se(β̂<sub>1</sub>), se(β̂<sub>0</sub>), and the coefficient of determination R².</li>
<li><strong>(c)</strong> Capacity guidelines trigger an alert if each additional connection adds more than 0.35 percentage points of CPU. Test H<sub>0</sub>: β<sub>1</sub> = 0.35 vs H<sub>1</sub>: β<sub>1</sub> &gt; 0.35 at α = 0.05. Also build the ANOVA table for testing H<sub>0</sub>: β<sub>1</sub> = 0 and verify F<sub>0</sub> = t<sub>0</sub>(β<sub>1</sub> = 0)².</li>
<li><strong>(d)</strong> Compute the Pearson correlation coefficient r, test H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0 at α = 0.01, and verify that t<sub>0</sub>(ρ = 0)² equals the ANOVA F<sub>0</sub> from part (c).</li>
</ol>

<h3>Hints — three levels, try first and open later</h3>
<p>Attempt every problem on paper first. Peek at Level 1 only when stuck, then Level 2, then Level 3.</p>
<table><thead><tr><th>Ex.</th><th>Level 1 — direction</th><th>Level 2 — tool</th><th>Level 3 — close to the solution</th></tr></thead><tbody>
<tr><td>1</td><td>Check definitions carefully; watch df and squaring r</td><td>SS<sub>E</sub> = Σ(y − ŷ)²; (β̂<sub>0</sub> − β<sub>0</sub>)/se(β̂<sub>0</sub>) ~ t<sub>n−2</sub>; SS<sub>R</sub> = r²SS<sub>T</sub></td><td>(a) any unit; (d) unbiased, t<sub>n−2</sub>; (f) R² = 0.7225, SS<sub>R</sub> = 173,400</td></tr>
<tr><td>2</td><td>Compute the 5 sums first; x̄ and ȳ are exact integers</td><td>S<sub>xx</sub> = 276 − 36²/6; β̂<sub>1</sub> = S<sub>xy</sub>/S<sub>xx</sub>; check x = 25 vs [1, 11]</td><td>S<sub>xx</sub> = 60, S<sub>xy</sub> = 498, β̂<sub>1</sub> = 8.3, β̂<sub>0</sub> = 30.2, SS<sub>E</sub> = 8.6</td></tr>
<tr><td>3</td><td>Shortcut sums first; watch the negative sign of S<sub>xy</sub></td><td>df = 10 − 2 = 8; se(β̂<sub>0</sub>) = √(σ̂²(1/10 + 5²/60))</td><td>S<sub>xx</sub> = 60, S<sub>xy</sub> = −330, β̂<sub>1</sub> = −5.5, σ̂² = 33.125, R² = 0.8726</td></tr>
<tr><td>4</td><td>S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> are already given — skip shortcut step</td><td>t<sub>0</sub>(0) = β̂<sub>1</sub>/se(β̂<sub>1</sub>); t<sub>0</sub>(5) = (β̂<sub>1</sub> − 5)/se(β̂<sub>1</sub>); F<sub>0</sub> = MS<sub>R</sub>/MS<sub>E</sub></td><td>β̂<sub>1</sub> = 5.5, MS<sub>E</sub> = 21.0, se(β̂<sub>1</sub>) = 0.3416, t<sub>0</sub>(5) = 1.4639</td></tr>
<tr><td>5</td><td>Fill ANOVA from df<sub>Tot</sub> = 11 and SS<sub>Tot</sub> = 135 first</td><td>R² = (Multiple R)²; MS<sub>E</sub> = SS<sub>E</sub>/df<sub>E</sub>; recompute t<sub>0</sub> for null ≠ 0</td><td>[A] 0.6667, [B] 10, [C] 90, [D] 4.5, [E] 20, [F] −4.4721; r = −0.8165</td></tr>
<tr><td>6</td><td>Part A: x̄ = 5, ȳ = 72 exact! Part B: df = 22 − 2 = 20</td><td>r is dimensionless; t<sub>0</sub> = r√(n − 2)/√(1 − r²)</td><td>Part A: S<sub>xx</sub> = 42, S<sub>xy</sub> = 210, S<sub>yy</sub> = 1056, r = 0.9972; Part B: t<sub>0</sub> = 2.4469</td></tr>
<tr><td>7</td><td>Symmetric x makes Σx<sub>i</sub>y<sub>i</sub> = 0 in (a); normalize by traffic in (c)</td><td>Use <code>correlation()</code> and t<sub>0</sub> = r√(n − 2)/√(1 − r²)</td><td>(a) r = 0; (b) r jumps −0.239 → +0.9588; (c) r drops 0.9977 → −0.2357</td></tr>
<tr><td>8</td><td>Treat (a)–(d) as one clean chain reusing S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></td><td>x̄ = 120, ȳ = 60, df = 14, σ̂ = 3.0 exact!</td><td>β̂<sub>1</sub> = 0.40, β̂<sub>0</sub> = 12, SS<sub>E</sub> = 126, t<sub>0</sub>(0.35) = 2.9814, F<sub>0</sub> = 568.8889</td></tr>
</tbody></table>

<h3>4. Marking: home part + in-class presentation (total 10 points)</h3>
<p>Following the MAS291 syllabus, the take-home portion counts for at most 50% and the in-class board solution / defence counts for at least 50%. Use this rubric to self-grade your Chapter 10 work.</p>
<table><thead><tr><th>Criterion</th><th>Detail</th><th>Points</th></tr></thead><tbody>
<tr><td><strong>Home</strong> — answers to the 8 exercises</td><td>0.5 each: exact S<sub>xx</sub>/S<sub>xy</sub>/S<sub>yy</sub>, df = n − 2, right signs (including r from Excel), clean 4-decimal rounding</td><td>4.0</td></tr>
<tr><td><strong>Home</strong> — checks &amp; Python verification</td><td>residual identities checked (Σe<sub>i</sub> = 0, F<sub>0</sub> = t<sub>0</sub>²), extrapolation flagged, Python reproduces every hand answer</td><td>1.0</td></tr>
<tr><td><strong>In class</strong> — board solution of one drawn problem</td><td>spot English keywords (0.5), pick exact formula without mixing df = n − 1 or copying <code>t Stat</code> (1.0), accurate arithmetic (1.0)</td><td>2.5</td></tr>
<tr><td><strong>In class</strong> — plain-English interpretation &amp; guardrails</td><td>state slope/R² in domain units, write proper reject/fail-to-reject wording, avoid extrapolation and causal claims</td><td>1.0</td></tr>
<tr><td><strong>In class</strong> — two oral follow-up questions</td><td>e.g. "why divide SS<sub>E</sub> by n − 2?", "why is t<sub>0</sub>(β<sub>1</sub> = 0) identical to t<sub>0</sub>(ρ = 0)?", "why can r = 0 still hide an exact relationship?"</td><td>1.5</td></tr>
<tr><td>Total</td><td>Home 5.0 + In class 5.0 (Project Milestone 9 is graded separately under the Computer Project)</td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>🛠 Project milestone 9 — fit a regression model, test significance, and diagnose residuals on your own dataset</h3>
<p>This milestone builds directly on the Computer Project topic you registered in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">lesson 0.3</a> and analysed through Milestones 1–8 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-7-lab">Milestone 8 is in lesson 9.7</a>), and completes the final statistical toolkit you need before the full Computer Project defence in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">lesson A.2</a>. In Milestone 9 you pick a meaningful numeric pair (x, y) from your dataset, fit a simple linear regression, verify every Excel-style ANOVA/t identity, diagnose residuals for curves or outliers, and stress-test both high-leverage outliers and the df = n − 2 rule.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pick numeric pair (x, y)</span><span class="lz-d">Choose an explanatory variable x and response y from your dataset (N ≥ 40 pairs). State clearly why a linear trend is plausible and what range [x<sub>min</sub>, x<sub>max</sub>] is valid for interpolation.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fit OLS &amp; verify identities</span><span class="lz-d">Compute β̂<sub>0</sub>, β̂<sub>1</sub>, R², r, σ̂, se(β̂<sub>0</sub>), se(β̂<sub>1</sub>), ANOVA F<sub>0</sub>, and t<sub>0</sub> in Python (and optionally Excel Data Analysis). Confirm t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) and F<sub>0</sub> = t<sub>0</sub>².</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Diagnose residuals</span><span class="lz-d">Compute e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>, check Σe<sub>i</sub> ≈ 0, count points with |e<sub>i</sub>| &gt; 2σ̂, and check residual mean &amp; SD across 4 bins of x to spot curves or funnels.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run two stress tests</span><span class="lz-d">(a) Inject one extreme high-leverage outlier (x far above x<sub>max</sub>) and record how β̂<sub>1</sub>, se(β̂<sub>1</sub>), and R² move. (b) Simulate M = 2,000 null samples (n = 8, β<sub>1</sub> = 0) to compare false alarms of df = n − 2 vs n − 1 vs z = 1.96.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Write docs/milestone-9.md</span><span class="lz-d">Present your summary table, residual diagnostic check, stress-test numbers, and an honest conclusion warning against extrapolation and causal over-claiming.</span></div></div>

<h3>✅ Required</h3>
<ol>
<li>Select one meaningful numeric pair (x, y) from your Computer Project dataset (N ≥ 40; if smaller, explain why). Record x<sub>min</sub>, x<sub>max</sub>, x̄, ȳ, S<sub>xx</sub>, S<sub>xy</sub>, and S<sub>yy</sub>.</li>
<li>Fit the least-squares line ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x and print a complete Excel-style summary (Multiple R, signed r, R², σ̂, ANOVA table with SS/df/MS/F, Coefficients with SE, t<sub>0</sub>, and two-sided P-value). Verify numerically that t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) and F<sub>0</sub> = t<sub>0</sub>².</li>
<li>Perform residual diagnostics: verify Σe<sub>i</sub> ≈ 0, list any observations with |e<sub>i</sub>| &gt; 2σ̂, and split x into 4 ordered quartiles to inspect residual mean (curve check) and residual SD (funnel/heteroscedasticity check).</li>
<li>Run the two stress tests in Python with a fixed <code>random.seed</code>: (a) append one synthetic high-leverage point far outside x<sub>max</sub> and quantify the shift in β̂<sub>1</sub>, se(β̂<sub>1</sub>), and R²; (b) run M = 2,000 Monte Carlo null draws (n = 8, true β<sub>1</sub> = 0) comparing α = 0.05 false-alarm rates for df = n − 2, df = n − 1, and z = 1.96.</li>
<li>Write <code>docs/milestone-9.md</code> (1–2 pages) interpreting β̂<sub>1</sub> and R² in domain units, making one valid interpolation prediction, explicitly refusing one out-of-range extrapolation, and explaining why your observational regression proves association rather than causation.</li>
</ol>

<h3>⭐ Stretch (optional)</h3>
<ul>
<li>Run the same dataset through Excel's <strong>Data Analysis → Regression</strong> tool and confirm every single cell matches your pure-Python script to 4 decimal places.</li>
<li>If your residual bins reveal a curve, fit a quadratic model (using the 3×3 solver from Extra Challenge 2 below) and compare SSE and R² against the linear fit.</li>
</ul>

<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>Explanatory variable x → Response y</th><th>Extrapolation / confounder to watch</th></tr></thead><tbody>
<tr><td>API response time</td><td>Concurrent requests (x) → p95 latency in ms (y)</td><td>Extrapolating past DB pool saturation; GC spikes as outliers</td></tr>
<tr><td>Exam scores of a class</td><td>Practice hours or assignment score (x) → Final score (y)</td><td>Predicted score &gt; 100 or &lt; 0; prior GPA as confounder</td></tr>
<tr><td>Room rent / ticket price</td><td>Floor area m² or distance to campus km (x) → Monthly rent (y)</td><td>Negative slope for distance; new vs old building confounder</td></tr>
<tr><td>Video views</td><td>Video duration or thumbnail CTR (x) → Total views (y)</td><td>Viral outliers with massive leverage; channel age confounder</td></tr>
<tr><td>Dormitory electricity</td><td>Daily max temperature °C (x) → Daily kWh per room (y)</td><td>Winter vs summer nonlinearity; number of occupants confounder</td></tr>
<tr><td>Bus waiting time</td><td>Vehicles per hour on route (x) → Average wait minutes (y)</td><td>Nonlinear traffic jam threshold during heavy rain</td></tr>
<tr><td>Self-chosen topic</td><td>Any plausible numeric predictor x → numeric outcome y (N ≥ 40)</td><td>Identify one out-of-range x and one plausible confounder</td></tr>
</tbody></table>

<h3>▶️ A runnable example — sample topic "Electricity use vs outdoor temperature at a coffee roastery" (simulated data)</h3>
<p>This sample topic is deliberately outside the suggested list so you see the exact workflow without copying answers. All 60 daily observations are simulated with <code>random.seed(1079)</code>; the output below is copied verbatim from running <code>10-du-an-moc-9.py</code>.</p>
<pre><code class="language-python">import math
import random
from statistics import mean
from tk import *

random.seed(1079)

# Simulated data: coffee roastery (N = 60 days)
# x = mean outdoor temperature (deg C, 18..36), y = cooling &amp; roasting electricity (kWh)
xs = [round(18.0 + 18.0 * i / 59.0, 2) for i in range(60)]
ys = [round(42.0 + 2.45 * x + random.gauss(0.0, 3.2), 2) for x in xs]


def fit_ols(x_list, y_list):
    n = len(x_list)
    xb, yb = mean(x_list), mean(y_list)
    sxx = sum((x - xb) ** 2 for x in x_list)
    syy = sum((y - yb) ** 2 for y in y_list)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(x_list, y_list))
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    ssr = b1 * sxy
    sse = syy - ssr
    df = n - 2
    mse = sse / df
    s = math.sqrt(mse)
    se_b1 = math.sqrt(mse / sxx)
    se_b0 = math.sqrt(mse * (1 / n + (xb ** 2) / sxx))
    r2 = ssr / syy
    r = sxy / math.sqrt(sxx * syy)
    t_b1 = b1 / se_b1
    t_r = r * math.sqrt(df) / math.sqrt(1 - r ** 2)
    f0 = ssr / mse
    p_b1 = 2 * (1 - t_cdf(abs(t_b1), df))
    resids = [y - (b0 + b1 * x) for x, y in zip(x_list, y_list)]
    return {
        "n": n, "b0": b0, "b1": b1, "ssr": ssr, "sse": sse, "sst": syy,
        "df": df, "mse": mse, "s": s, "se_b1": se_b1, "se_b0": se_b0,
        "r2": r2, "r": r, "t_b1": t_b1, "t_r": t_r, "f0": f0, "p_b1": p_b1,
        "resids": resids,
    }


m = fit_ols(xs, ys)
print("=== Moc du an 9 (Mau: Xuong rang ca phe, mo phong N = 60 ngay) ===")
print("Phuong trinh khop: yhat =", round(m["b0"], 4), "+", round(m["b1"], 4), "* x")
print("Multiple R =", round(abs(m["r"]), 4), " | r =", round(m["r"], 4), " | R^2 =", round(m["r2"], 4))
print("ANOVA: SSR =", round(m["ssr"], 2), " SSE =", round(m["sse"], 2), " SST =", round(m["sst"], 2))
print("df_Res =", m["df"], " MSE =", round(m["mse"], 4), " s =", round(m["s"], 4), " F0 =", round(m["f0"], 4))
print("se(b0) =", round(m["se_b0"], 4), " se(b1) =", round(m["se_b1"], 4))
print("Kiem dong nhat: t0(b1=0) =", round(m["t_b1"], 4), " | t0(rho=0) =", round(m["t_r"], 4), " | t0^2 =", round(m["t_b1"] ** 2, 4))
print("P-value (2 phia) =", round(m["p_b1"], 8))

# Residual diagnostics across 4 temperature quartiles
res = m["resids"]
max_abs_e = max(abs(e) for e in res)
n_over_2s = sum(1 for e in res if abs(e) &gt; 2 * m["s"])
print("--- Buoc 2: Chan doan phan du (Residual diagnostics) ---")
print("sum(e) =", round(sum(res), 8), " | max |e| =", round(max_abs_e, 4), " | so diem |e| &gt; 2s:", n_over_2s)
print("Trung binh &amp; SD phan du theo 4 khoang nhiet do (kiem cong / hinh pheu):")
for q in range(4):
    chunk = res[q * 15:(q + 1) * 15]
    c_mean = mean(chunk)
    c_sd = math.sqrt(sum((v - c_mean) ** 2 for v in chunk) / (len(chunk) - 1))
    lo_x, hi_x = xs[q * 15], xs[(q + 1) * 15 - 1]
    print(f"  x in [{lo_x:5.2f}, {hi_x:5.2f}]: mean(e) = {c_mean:+6.3f}, sd(e) = {c_sd:5.3f}")

# Stress test 1: inject 1 high-leverage faulty-meter day
xs_bad = xs + [44.0]
ys_bad = ys + [85.0]
m_bad = fit_ols(xs_bad, ys_bad)
print("--- Buoc 3: Them 1 diem don bay ngoai lai (x = 44.0, y = 85.0) ---")
print("Truoc: b1 =", round(m["b1"], 4), " se(b1) =", round(m["se_b1"], 4), " R^2 =", round(m["r2"], 4))
print("Sau:   b1 =", round(m_bad["b1"], 4), " se(b1) =", round(m_bad["se_b1"], 4), " R^2 =", round(m_bad["r2"], 4))

# Stress test 2: null simulation H0: b1 = 0 true (n = 8, M = 2000)
print("--- Buoc 4: Mo phong H0: b1 = 0 DUNG (n = 8, M = 2000, alpha = 0.05) ---")
M = 2000
n_sim = 8
x_fix = [18.0, 21.0, 24.0, 26.0, 28.0, 30.0, 33.0, 36.0]
crit_n2 = t_ppf(0.975, n_sim - 2)
crit_n1 = t_ppf(0.975, n_sim - 1)
crit_z = z_ppf(0.975)
fa_n2 = fa_n1 = fa_z = 0
for _ in range(M):
    y_null = [random.gauss(90.0, 3.2) for _ in range(n_sim)]
    t0 = abs(fit_ols(x_fix, y_null)["t_b1"])
    if t0 &gt; crit_n2:
        fa_n2 += 1
    if t0 &gt; crit_n1:
        fa_n1 += 1
    if t0 &gt; crit_z:
        fa_z += 1
print("Ti le bao dong gia (ly thuyet 0.0500):")
print("  df = n - 2 (DUNG):", round(fa_n2 / M, 4), " | df = n - 1 (SAI):", round(fa_n1 / M, 4), " | z = 1.96 (SAI):", round(fa_z / M, 4))</code></pre>
<div class="out">=== Moc du an 9 (Mau: Xuong rang ca phe, mo phong N = 60 ngay) ===
Phuong trinh khop: yhat = 40.2712 + 2.497 * x
Multiple R = 0.9674  | r = 0.9674  | R^2 = 0.9359
ANOVA: SSR = 10437.58  SSE = 715.19  SST = 11152.78
df_Res = 58  MSE = 12.3309  s = 3.5115  F0 = 846.4551
se(b0) = 2.3612  se(b1) = 0.0858
Kiem dong nhat: t0(b1=0) = 29.0939  | t0(rho=0) = 29.0939  | t0^2 = 846.4551
P-value (2 phia) = 0.0
--- Buoc 2: Chan doan phan du (Residual diagnostics) ---
sum(e) = 0.0  | max |e| = 9.5796  | so diem |e| &gt; 2s: 3
Trung binh &amp; SD phan du theo 4 khoang nhiet do (kiem cong / hinh pheu):
  x in [18.00, 22.27]: mean(e) = -0.406, sd(e) = 3.352
  x in [22.58, 26.85]: mean(e) = +0.223, sd(e) = 3.847
  x in [27.15, 31.42]: mean(e) = +1.044, sd(e) = 3.159
  x in [31.73, 36.00]: mean(e) = -0.860, sd(e) = 3.589
--- Buoc 3: Them 1 diem don bay ngoai lai (x = 44.0, y = 85.0) ---
Truoc: b1 = 2.497  se(b1) = 0.0858  R^2 = 0.9359
Sau:   b1 = 1.9408  se(b1) = 0.1925  R^2 = 0.6327
--- Buoc 4: Mo phong H0: b1 = 0 DUNG (n = 8, M = 2000, alpha = 0.05) ---
Ti le bao dong gia (ly thuyet 0.0500):
  df = n - 2 (DUNG): 0.0565  | df = n - 1 (SAI): 0.0605  | z = 1.96 (SAI): 0.104</div>
<p>Look closely at Steps 2–4. Across all 4 temperature quartiles, residual means stay close to 0 and SDs stay steady between 3.16 and 3.85 kWh (no curve, no funnel), and only 3 of 60 days exceed 2s (consistent with normal noise). Yet adding a <strong>single</strong> faulty-meter extreme day (44 °C, 85 kWh) drags β̂<sub>1</sub> down from 2.4970 to 1.9408, more than doubles se(β̂<sub>1</sub>) from 0.0858 to 0.1925, and collapses R² from 93.59% to 63.27%! Meanwhile, Step 4 shows why df = n − 2 matters at small n: using z = 1.96 doubles the false-alarm rate to <strong>10.40%</strong> instead of 5%.</p>

<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>Your script fits OLS on your dataset's (x, y) pair and verifies t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) and F<sub>0</sub> = t<sub>0</sub>².</li><li>Residual diagnostics report Σe<sub>i</sub> ≈ 0, outliers |e<sub>i</sub>| &gt; 2σ̂, and 4-bin mean/SD checks.</li><li>Both stress tests (high-leverage outlier + M = 2,000 null simulation) run cleanly with a fixed seed.</li><li><code>docs/milestone-9.md</code> gives one safe interpolation, refuses one extrapolation, and separates association from causation.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag of Milestone 9 (Python script + <code>docs/milestone-9.md</code>)</li><li>pasted console output or screenshot of your summary table, residual checks, and stress tests</li></ul>
<p>Paste your repo link and commit/tag into the submission box below this lesson, tick every "Done when" box, and mark Milestone 9 complete.</p>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Every solution follows our six-step workflow, highlights final answers in <strong>bold</strong>, and verifies every number with a real Python run immediately below. Where 3-decimal t-table values differ by 0.0001 from exact Python, both are noted explicitly.</p>

<h3>Solution to Exercise 1</h3>
<ol>
<li><strong>(a) Any units at all.</strong> Regression never requires x and y to share units — x can be milliseconds while y is dollars, CPU %, or error count; the unit of β̂<sub>1</sub> automatically becomes (unit of y) / (unit of x).</li>
<li><strong>(b) Error sum of squares SS<sub>E</sub> = Σ(y<sub>i</sub> − ŷ<sub>i</sub>)².</strong> Least squares chooses (β̂<sub>0</sub>, β̂<sub>1</sub>) to minimize the sum of squared vertical residuals, not SS<sub>T</sub> (fixed by the data) and not SS<sub>R</sub> (which is maximized as a consequence).</li>
<li><strong>(c)</strong> Residual <strong>e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub></strong> is the actual y minus the predicted ŷ. Slope <strong>β̂<sub>1</sub></strong> measures the predicted change in y for a one-unit increase in x.</li>
<li><strong>(d)</strong> Yes, <strong>β̂<sub>0</sub> is an unbiased estimator of β<sub>0</sub></strong> (E(β̂<sub>0</sub>) = β<sub>0</sub>). Under normal errors, <strong>(β̂<sub>0</sub> − β<sub>0</sub>) / se(β̂<sub>0</sub>) follows Student's t-distribution with df = n − 2</strong> (a famous FE trap says df = n − 1 — false!).</li>
<li><strong>(e)</strong> Dataset A (r = −1.0) means all points lie <em>exactly on a downward-sloping straight line</em> (perfect negative linear relationship — NOT horizontal; a horizontal line has slope 0 and undefined r). Dataset B (r = 0.0) only means <em>zero linear correlation</em> — X and Y can still follow an exact curve like y = x².</li>
<li><strong>(f)</strong> Because R² = r² in simple linear regression:
<br>R² = (−0.85)² = <strong>0.7225</strong>
<br>SS<sub>R</sub> = R² · SS<sub>T</sub> = 0.7225 × 240,000 = <strong>173,400</strong>
<br>SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> = 240,000 − 173,400 = <strong>66,600</strong>.
<br><em>Trap check:</em> forgetting to square r gives 0.85 × 240,000 = 204,000 — the #1 distractor on FE exams!</li>
</ol>
<pre><code class="language-python"># Exercise 1(f) verification: SST = 240000, r = -0.85
sst = 240000.0
r = -0.85
r2 = r ** 2
ssr = r2 * sst
sse = sst - ssr
trap_no_square = abs(r) * sst

print("=== Bai 1(f): Tu SST va r suy ra R^2, SSR, SSE ===")
print("SST =", sst, " r =", r)
print("R^2 = r^2 =", round(r2, 4))
print("SSR = R^2 * SST =", round(ssr, 4))
print("SSE = SST - SSR =", round(sse, 4))
print("Bay quen binh phuong (|r| * SST) =", round(trap_no_square, 4), "(SAI)")</code></pre>
<div class="out">=== Bai 1(f): Tu SST va r suy ra R^2, SSR, SSE ===
SST = 240000.0  r = -0.85
R^2 = r^2 = 0.7225
SSR = R^2 * SST = 173400.0
SSE = SST - SSR = 66600.0
Bay quen binh phuong (|r| * SST) = 204000.0 (SAI)</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Step 1 — Sums and corrected sums (n = 6):</strong></p>
<p>Σx<sub>i</sub> = 1 + 4 + 5 + 7 + 8 + 11 = 36 ⇒ x̄ = 36 / 6 = <strong>6.0</strong><br>
Σy<sub>i</sub> = 39 + 64 + 72 + 86 + 96 + 123 = 480 ⇒ ȳ = 480 / 6 = <strong>80.0</strong><br>
Σx<sub>i</sub>² = 1 + 16 + 25 + 49 + 64 + 121 = 276 ⇒ S<sub>xx</sub> = 276 − 36² / 6 = 276 − 216 = <strong>60.0</strong><br>
Σy<sub>i</sub>² = 1,521 + 4,096 + 5,184 + 7,396 + 9,216 + 15,129 = 42,542 ⇒ S<sub>yy</sub> = 42,542 − 480² / 6 = 42,542 − 38,400 = <strong>4,142.0</strong><br>
Σx<sub>i</sub>y<sub>i</sub> = 39 + 256 + 360 + 602 + 768 + 1,353 = 3,378 ⇒ S<sub>xy</sub> = 3,378 − (36 × 480) / 6 = 3,378 − 2,880 = <strong>498.0</strong></p>
<p><strong>Step 2 — Fitted line:</strong><br>
β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = 498 / 60 = <strong>8.3000</strong> ms per 10 concurrent users<br>
β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄ = 80 − 8.3 × 6 = 80 − 49.8 = <strong>30.2000</strong> ms<br>
Fitted line: <strong>ŷ = 30.2 + 8.3x</strong>.</p>
<p><strong>Step 3 — Predictions:</strong><br>
At x = 6 (inside [1, 11] — safe <em>interpolation</em>): ŷ = 30.2 + 8.3(6) = <strong>80.0000 ms</strong> (notice x = x̄ always gives ŷ = ȳ!).<br>
At x = 25 (far outside [1, 11] — dangerous <em>extrapolation</em>): ŷ = 30.2 + 8.3(25) = <strong>237.7000 ms</strong>. Do NOT trust this number: at 250 concurrent users a Node.js/DB server may hit connection-pool saturation and latency spikes nonlinearly.</p>
<p><strong>Step 4 — Residuals &amp; self-check identities:</strong><br>
Residuals e = [+0.50, +0.60, +0.30, −2.30, −0.60, +1.50].<br>
Σe<sub>i</sub> = 0.50 + 0.60 + 0.30 − 2.30 − 0.60 + 1.50 = <strong>0.0000</strong> ✓<br>
Σx<sub>i</sub>e<sub>i</sub> = 1(0.5) + 4(0.6) + 5(0.3) + 7(−2.3) + 8(−0.6) + 11(1.5) = 0.5 + 2.4 + 1.5 − 16.1 − 4.8 + 16.5 = <strong>0.0000</strong> ✓<br>
Direct SS<sub>E</sub> = Σe<sub>i</sub>² = 0.25 + 0.36 + 0.09 + 5.29 + 0.36 + 2.25 = <strong>8.6000</strong>; shortcut SS<sub>E</sub> = 4,142 − 8.3(498) = 4,142 − 4,133.4 = <strong>8.6000</strong> ✓ exact match!</p>
<pre><code class="language-python">import math
from statistics import mean, linear_regression

xs = [1, 4, 5, 7, 8, 11]
ys = [39, 64, 72, 86, 96, 123]
n = len(xs)

sx = sum(xs)
sy = sum(ys)
sxx_raw = sum(x * x for x in xs)
syy_raw = sum(y * y for y in ys)
sxy_raw = sum(x * y for x, y in zip(xs, ys))

xb, yb = sx / n, sy / n
sxx = sxx_raw - sx ** 2 / n
syy = syy_raw - sy ** 2 / n
sxy = sxy_raw - sx * sy / n

b1 = sxy / sxx
b0 = yb - b1 * xb
lr = linear_regression(xs, ys)

yhats = [b0 + b1 * x for x in xs]
resids = [y - yh for y, yh in zip(ys, yhats)]
sse_direct = sum(e * e for e in resids)
sse_fast = syy - b1 * sxy

print("=== Bai 2: Hoi quy tu du lieu tho (n = 6) ===")
print("sum(x) =", sx, " sum(y) =", sy, " xbar =", xb, " ybar =", yb)
print("sum(x^2) =", sxx_raw, " sum(y^2) =", syy_raw, " sum(xy) =", sxy_raw)
print("Sxx =", round(sxx, 4), " Sxy =", round(sxy, 4), " Syy =", round(syy, 4))
print("b1 =", round(b1, 4), " b0 =", round(b0, 4), " | stdlib:", round(lr.slope, 4), round(lr.intercept, 4))
print("Du bao noi suy x = 6: yhat =", round(b0 + b1 * 6, 4), "ms")
print("Ngoai suy x = 25 (CANH BAO): yhat =", round(b0 + b1 * 25, 4), "ms")
print("Bang phan du (i, x, y, yhat, e, e^2):")
for i, (x, y, yh, e) in enumerate(zip(xs, ys, yhats, resids), 1):
    print(f"  {i}: x={x:2d}, y={y:3d}, yhat={yh:6.2f}, e={e:+6.2f}, e^2={e*e:6.4f}")
print("Kiem sum(e) =", round(sum(resids), 10))
print("Kiem sum(x*e) =", round(sum(x * e for x, e in zip(xs, resids)), 10))
print("SSE (truc tiep) =", round(sse_direct, 4), " | SSE (tinh nhanh) =", round(sse_fast, 4))</code></pre>
<div class="out">=== Bai 2: Hoi quy tu du lieu tho (n = 6) ===
sum(x) = 36  sum(y) = 480  xbar = 6.0  ybar = 80.0
sum(x^2) = 276  sum(y^2) = 42542  sum(xy) = 3378
Sxx = 60.0  Sxy = 498.0  Syy = 4142.0
b1 = 8.3  b0 = 30.2  | stdlib: 8.3 30.2
Du bao noi suy x = 6: yhat = 80.0 ms
Ngoai suy x = 25 (CANH BAO): yhat = 237.7 ms
Bang phan du (i, x, y, yhat, e, e^2):
  1: x= 1, y= 39, yhat= 38.50, e= +0.50, e^2=0.2500
  2: x= 4, y= 64, yhat= 63.40, e= +0.60, e^2=0.3600
  3: x= 5, y= 72, yhat= 71.70, e= +0.30, e^2=0.0900
  4: x= 7, y= 86, yhat= 88.30, e= -2.30, e^2=5.2900
  5: x= 8, y= 96, yhat= 96.60, e= -0.60, e^2=0.3600
  6: x=11, y=123, yhat=121.50, e= +1.50, e^2=2.2500
Kiem sum(e) = 0.0
Kiem sum(x*e) = 0.0
SSE (truc tiep) = 8.6  | SSE (tinh nhanh) = 8.6</div>

<h3>Solution to Exercise 3</h3>
<p><strong>(1) Corrected sums &amp; fitted line (n = 10):</strong><br>
x̄ = 50 / 10 = 5.0, &nbsp; ȳ = 680 / 10 = 68.0.<br>
S<sub>xx</sub> = 310 − 50² / 10 = 310 − 250 = <strong>60.0</strong><br>
S<sub>xy</sub> = 3,070 − (50 × 680) / 10 = 3,070 − 3,400 = <strong>−330.0</strong><br>
S<sub>yy</sub> = 48,320 − 680² / 10 = 48,320 − 46,240 = <strong>2,080.0</strong><br>
β̂<sub>1</sub> = −330 / 60 = <strong>−5.5000</strong> &nbsp;·&nbsp; β̂<sub>0</sub> = 68 − (−5.5)(5) = 68 + 27.5 = <strong>95.5000</strong>.<br>
Fitted line: <strong>ŷ = 95.5 − 5.5x</strong>. The negative slope means each extra daily hour of short-video scrolling is associated with a 5.5-point drop in predicted quiz score.</p>
<p><strong>(2) Error variance &amp; standard error of estimate (df = n − 2 = 8):</strong><br>
SS<sub>R</sub> = β̂<sub>1</sub>S<sub>xy</sub> = (−5.5)(−330) = <strong>1,815.0</strong> &nbsp;·&nbsp; SS<sub>E</sub> = 2,080 − 1,815 = <strong>265.0</strong>.<br>
σ̂² = SS<sub>E</sub> / (n − 2) = 265 / 8 = <strong>33.1250</strong> &nbsp;·&nbsp; σ̂ = √33.125 = <strong>5.7554</strong> points. (Dividing by n − 1 = 9 wrongly gives 29.4444!)</p>
<p><strong>(3) Standard errors of coefficients:</strong><br>
se(β̂<sub>1</sub>) = √(σ̂² / S<sub>xx</sub>) = √(33.125 / 60) = √0.552083 = <strong>0.7430</strong><br>
se(β̂<sub>0</sub>) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>)) = √(33.125 × (1/10 + 25/60)) = √(33.125 × 0.516667) = √17.114583 = <strong>4.1370</strong>.</p>
<p><strong>(4) R² and r:</strong><br>
R² = SS<sub>R</sub> / SS<sub>T</sub> = 1,815 / 2,080 = <strong>0.8726</strong> (87.26% of the variation in quiz scores is linearly explained by daily short-video hours).<br>
Since β̂<sub>1</sub> &lt; 0, r = −√0.8726 = <strong>−0.9341</strong>.</p>
<pre><code class="language-python">import math

n = 10
sx = 50.0
sy = 680.0
sxx_raw = 310.0
syy_raw = 48320.0
sxy_raw = 3070.0

xb = sx / n
yb = sy / n
sxx = sxx_raw - sx ** 2 / n
syy = syy_raw - sy ** 2 / n
sxy = sxy_raw - sx * sy / n

b1 = sxy / sxx
b0 = yb - b1 * xb
ssr = b1 * sxy
sse = syy - ssr
df = n - 2
s2 = sse / df
s = math.sqrt(s2)
se_b1 = math.sqrt(s2 / sxx)
se_b0 = math.sqrt(s2 * (1 / n + (xb ** 2) / sxx))
r2 = ssr / syy
r = sxy / math.sqrt(sxx * syy)

print("=== Bai 3: Tu 5 tong co san (n = 10, doc am) ===")
print("xbar =", xb, " ybar =", yb)
print("Sxx =", round(sxx, 4), " Sxy =", round(sxy, 4), " Syy =", round(syy, 4))
print("b1 =", round(b1, 4), " b0 =", round(b0, 4))
print("SSR =", round(ssr, 4), " SSE =", round(sse, 4), " df = n - 2 =", df)
print("sigma_hat^2 =", round(s2, 4), " sigma_hat =", round(s, 4))
print("se(b1) =", round(se_b1, 4), " se(b0) =", round(se_b0, 4))
print("R^2 =", round(r2, 4), " (", round(r2 * 100, 2), "% ) | r =", round(r, 4))
print("Bay chia n - 1: s2_sai =", round(sse / (n - 1), 4), " (SAI)")</code></pre>
<div class="out">=== Bai 3: Tu 5 tong co san (n = 10, doc am) ===
xbar = 5.0  ybar = 68.0
Sxx = 60.0  Sxy = -330.0  Syy = 2080.0
b1 = -5.5  b0 = 95.5
SSR = 1815.0  SSE = 265.0  df = n - 2 = 8
sigma_hat^2 = 33.125  sigma_hat = 5.7554
se(b1) = 0.743  se(b0) = 4.137
R^2 = 0.8726  ( 87.26 % ) | r = -0.9341
Bay chia n - 1: s2_sai = 29.4444  (SAI)</div>

<h3>Solution to Exercise 4</h3>
<p><strong>(1) Estimates (n = 14, df = n − 2 = 12):</strong><br>
β̂<sub>1</sub> = 990 / 180 = <strong>5.5000</strong> s/GB &nbsp;·&nbsp; β̂<sub>0</sub> = 85 − 5.5(12) = <strong>19.0000</strong> s.<br>
SS<sub>R</sub> = 5.5 × 990 = <strong>5,445.0</strong> &nbsp;·&nbsp; SS<sub>E</sub> = 5,697 − 5,445 = <strong>252.0</strong>.<br>
σ̂² = MS<sub>E</sub> = 252 / 12 = <strong>21.0000</strong> &nbsp;·&nbsp; σ̂ = √21 = <strong>4.5826</strong>.<br>
se(β̂<sub>1</sub>) = √(21 / 180) = √0.116667 = <strong>0.3416</strong>.</p>
<p><strong>(2) Test H<sub>0</sub>: β<sub>1</sub> = 0 vs H<sub>1</sub>: β<sub>1</sub> ≠ 0 at α = 0.05:</strong><br>
t<sub>0</sub> = 5.5 / 0.341565 = <strong>16.1024</strong>. Since |t<sub>0</sub>| = 16.1024 &gt; t<sub>0.025, 12</sub> = 2.179 (P ≈ 0.0000 &lt; 0.05), <strong>reject H<sub>0</sub></strong>: input size has a highly significant linear effect on ETL runtime.</p>
<p><strong>(3) ANOVA table:</strong></p>
<table><thead><tr><th>Source</th><th>df</th><th>SS</th><th>MS</th><th>F<sub>0</sub></th></tr></thead><tbody>
<tr><td>Regression</td><td>1</td><td>5,445.0</td><td>5,445.0</td><td><strong>259.2857</strong></td></tr>
<tr><td>Residual (Error)</td><td>12</td><td>252.0</td><td>21.0</td><td>—</td></tr>
<tr><td>Total</td><td>13</td><td>5,697.0</td><td>—</td><td>—</td></tr>
</tbody></table>
<p>Identity check: t<sub>0</sub>² = 16.1024² = <strong>259.2857 = F<sub>0</sub></strong> ✓.</p>
<p><strong>(4) One-sided benchmark test H<sub>0</sub>: β<sub>1</sub> = 5.0 vs H<sub>1</sub>: β<sub>1</sub> &gt; 5.0 at α = 0.05:</strong><br>
t<sub>0</sub> = (5.5 − 5.0) / 0.341565 = <strong>1.4639</strong>. Compare with right-tailed critical value t<sub>0.05, 12</sub> = 1.782 (P = 0.0845 &gt; 0.05). Since 1.4639 &lt; 1.782, <strong>fail to reject H<sub>0</sub></strong>: even though runtime clearly grows with size (part 2), there is not enough evidence at α = 0.05 that the growth rate exceeds the 5.0 s/GB SLA.</p>
<p><strong>(5) 95% CI for β<sub>1</sub> (read-more 11.5):</strong><br>
Using exact Python t<sub>0.025, 12</sub> = 2.1788: 5.5 ± 2.1788(0.341565) = <strong>(4.7558, 6.2442)</strong> (using 3-decimal table 2.179 gives <strong>(4.7557, 6.2443)</strong> — differs by 0.0001 from table rounding). Notice 0 is far outside the interval (matching part 2), while 5.0 sits comfortably inside!</p>
<pre><code class="language-python">import math
from tk import *

n = 14
xb = 12.0
yb = 85.0
sxx = 180.0
sxy = 990.0
syy = 5697.0

b1 = sxy / sxx
b0 = yb - b1 * xb
ssr = b1 * sxy
sse = syy - ssr
df = n - 2
mse = sse / df
s = math.sqrt(mse)
se_b1 = math.sqrt(mse / sxx)

t0_zero = b1 / se_b1
p_two = 2 * (1 - t_cdf(abs(t0_zero), df))
t_crit_two = t_ppf(0.975, df)

f0 = ssr / mse

t0_five = (b1 - 5.0) / se_b1
p_right = 1 - t_cdf(t0_five, df)
t_crit_one = t_ppf(0.95, df)

ci_lo = b1 - t_crit_two * se_b1
ci_hi = b1 + t_crit_two * se_b1
ci_lo_tbl = b1 - 2.179 * se_b1
ci_hi_tbl = b1 + 2.179 * se_b1

print("=== Bai 4: Kiem dinh b1, ANOVA va KTC 95% (n = 14) ===")
print("b1 =", round(b1, 4), " b0 =", round(b0, 4))
print("SSR =", round(ssr, 4), " SSE =", round(sse, 4), " SST =", round(syy, 4))
print("df = n - 2 =", df, " MSE = sigma_hat^2 =", round(mse, 4), " sigma_hat =", round(s, 4))
print("se(b1) =", round(se_b1, 4))
print("(2) H0: b1 = 0 vs b1 != 0: t0 =", round(t0_zero, 4), " t_0.025,12 =", round(t_crit_two, 4), " P(2p) =", round(p_two, 8))
print("(3) ANOVA: MSR =", round(ssr, 4), " MSE =", round(mse, 4), " F0 =", round(f0, 4), " t0^2 =", round(t0_zero ** 2, 4))
print("(4) H0: b1 = 5.0 vs b1 &gt; 5.0: t0 =", round(t0_five, 4), " t_0.05,12 =", round(t_crit_one, 4), " P(1p) =", round(p_right, 4))
print("(5) KTC 95% (Python t=2.1788): (", round(ci_lo, 4), ",", round(ci_hi, 4), ")")
print("(5) KTC 95% (Bang t=2.179):    (", round(ci_lo_tbl, 4), ",", round(ci_hi_tbl, 4), ")")</code></pre>
<div class="out">=== Bai 4: Kiem dinh b1, ANOVA va KTC 95% (n = 14) ===
b1 = 5.5  b0 = 19.0
SSR = 5445.0  SSE = 252.0  SST = 5697.0
df = n - 2 = 12  MSE = sigma_hat^2 = 21.0  sigma_hat = 4.5826
se(b1) = 0.3416
(2) H0: b1 = 0 vs b1 != 0: t0 = 16.1024  t_0.025,12 = 2.1788  P(2p) = 0.0
(3) ANOVA: MSR = 5445.0  MSE = 21.0  F0 = 259.2857  t0^2 = 259.2857
(4) H0: b1 = 5.0 vs b1 &gt; 5.0: t0 = 1.4639  t_0.05,12 = 1.7823  P(1p) = 0.0845
(5) KTC 95% (Python t=2.1788): ( 4.7558 , 6.2442 )
(5) KTC 95% (Bang t=2.179):    ( 4.7557 , 6.2443 )</div>

<h3>Solution to Exercise 5</h3>
<p><strong>(1) Recovering the six blank cells (n = 12):</strong><br>
<code>[A]</code> R Square = (Multiple R)² = 0.816497² = <strong>0.6667</strong> (also = 90 / 135).<br>
<code>[B]</code> df<sub>Res</sub> = n − 2 = 12 − 2 = <strong>10</strong> (also = df<sub>Tot</sub> − df<sub>Reg</sub> = 11 − 1).<br>
<code>[C]</code> SS<sub>Reg</sub> = SS<sub>Tot</sub> − SS<sub>Res</sub> = 135 − 45 = <strong>90.0000</strong>.<br>
<code>[D]</code> MS<sub>Res</sub> = SS<sub>Res</sub> / df<sub>Res</sub> = 45 / 10 = <strong>4.5000</strong> (cross-check: √4.5 = 2.121320 = Standard Error ✓).<br>
<code>[E]</code> F = MS<sub>Reg</sub> / MS<sub>Res</sub> = 90 / 4.5 = <strong>20.0000</strong>.<br>
<code>[F]</code> t Stat (slope) = −0.75 / 0.167705 = <strong>−4.4721</strong>. Cross-check: (−4.4721)² = <strong>20.0000 = [E]</strong> ✓.</p>
<p><strong>(2) Signed correlation r:</strong><br>
Because β̂<sub>1</sub> = −0.75 &lt; 0, r must be negative: <strong>r = −0.8165</strong>. Excel prints <code>Multiple R = |r| = +0.816497</code> without sign; copying it blindly drops the minus sign!</p>
<p><strong>(3) Test H<sub>0</sub>: β<sub>0</sub> = 46 vs H<sub>1</sub>: β<sub>0</sub> ≠ 46 at α = 0.05 (df = 10):</strong><br>
Do NOT copy <code>t Stat = 16.1312</code> (that tests β<sub>0</sub> = 0!). Recompute:<br>
t<sub>0</sub> = (55.0 − 46.0) / 3.409545 = 9.0 / 3.409545 = <strong>2.6396</strong>.<br>
Since |2.6396| &gt; t<sub>0.025, 10</sub> = 2.228 (P = 0.0247 &lt; 0.05), <strong>reject H<sub>0</sub></strong>: the baseline response time differs significantly from 46 ms.</p>
<p><strong>(4) Test H<sub>0</sub>: β<sub>1</sub> = −0.50 vs H<sub>1</sub>: β<sub>1</sub> &lt; −0.50 at α = 0.05 (df = 10):</strong><br>
t<sub>0</sub> = (−0.75 − (−0.50)) / 0.167705 = −0.25 / 0.167705 = <strong>−1.4907</strong>.<br>
Left-tailed critical value is −t<sub>0.05, 10</sub> = −1.812 (P = 0.0834 &gt; 0.05). Since −1.4907 &gt; −1.812, <strong>fail to reject H<sub>0</sub></strong>.</p>
<pre><code class="language-python">import math
from tk import *

# Underlying exact values for Excel SUMMARY OUTPUT (n = 12, negative slope)
n = 12
sxx = 160.0
sxy = -120.0
syy = 135.0
xb = 20.0
yb = 40.0

b1 = sxy / sxx
b0 = yb - b1 * xb
ssr = b1 * sxy
sse = syy - ssr
df_reg = 1
df_res = n - 2
df_tot = n - 1
ms_reg = ssr / df_reg
ms_res = sse / df_res
s = math.sqrt(ms_res)
f0 = ms_reg / ms_res
r2 = ssr / syy
mult_r = math.sqrt(r2)
r_signed = -mult_r  # sign matches b1 &lt; 0

se_b1 = math.sqrt(ms_res / sxx)
se_b0 = math.sqrt(ms_res * (1 / n + (xb ** 2) / sxx))
t_stat_b0 = b0 / se_b0
t_stat_b1 = b1 / se_b1

# (3) Test H0: b0 = 46 vs H1: b0 != 46 (alpha = 0.05)
t0_b0_46 = (b0 - 46.0) / se_b0
p_b0_46 = 2 * (1 - t_cdf(abs(t0_b0_46), df_res))
t_crit_two = t_ppf(0.975, df_res)

# (4) Test H0: b1 = -0.50 vs H1: b1 &lt; -0.50 (alpha = 0.05)
t0_b1_m05 = (b1 - (-0.50)) / se_b1
p_b1_left = t_cdf(t0_b1_m05, df_res)
t_crit_one = t_ppf(0.95, df_res)

print("=== Bai 5: Giai ma bang Excel SUMMARY OUTPUT (n = 12) ===")
print("Multiple R =", round(mult_r, 6), " | [A] R Square =", round(r2, 4), " | s =", round(s, 6))
print("[B] df_Res =", df_res, " | [C] SS_Reg =", round(ssr, 4), " | [D] MS_Res =", round(ms_res, 4))
print("[E] F =", round(f0, 4), " | [F] t Stat(X) =", round(t_stat_b1, 4), " | t^2 =", round(t_stat_b1 ** 2, 4))
print("Intercept: Coeff =", round(b0, 4), " SE =", round(se_b0, 6), " t Stat =", round(t_stat_b0, 4))
print("X Var 1:   Coeff =", round(b1, 4), " SE =", round(se_b1, 6), " t Stat =", round(t_stat_b1, 4))
print("(2) Tuong quan co dau r =", round(r_signed, 4), "(am vi b1 = -0.75 &lt; 0)")
print("(3) H0: b0 = 46 vs != 46: t0 =", round(t0_b0_46, 4), " t_0.025,10 =", round(t_crit_two, 4), " P(2p) =", round(p_b0_46, 4))
print("(4) H0: b1 = -0.50 vs &lt; -0.50: t0 =", round(t0_b1_m05, 4), " -t_0.05,10 =", round(-t_crit_one, 4), " P(1p) =", round(p_b1_left, 4))</code></pre>
<div class="out">=== Bai 5: Giai ma bang Excel SUMMARY OUTPUT (n = 12) ===
Multiple R = 0.816497  | [A] R Square = 0.6667  | s = 2.12132
[B] df_Res = 10  | [C] SS_Reg = 90.0  | [D] MS_Res = 4.5
[E] F = 20.0  | [F] t Stat(X) = -4.4721  | t^2 = 20.0
Intercept: Coeff = 55.0  SE = 3.409545  t Stat = 16.1312
X Var 1:   Coeff = -0.75  SE = 0.167705  t Stat = -4.4721
(2) Tuong quan co dau r = -0.8165 (am vi b1 = -0.75 &lt; 0)
(3) H0: b0 = 46 vs != 46: t0 = 2.6396  t_0.025,10 = 2.2281  P(2p) = 0.0247
(4) H0: b1 = -0.50 vs &lt; -0.50: t0 = -1.4907  -t_0.05,10 = -1.8125  P(1p) = 0.0834</div>

<h3>Solution to Exercise 6</h3>
<p><strong>Part A (n = 7, df = 5):</strong><br>
x̄ = 35 / 7 = 5, &nbsp; ȳ = 504 / 7 = 72.<br>
Deviations (x − x̄) = [−4, −2, −1, 0, +1, +2, +4] ⇒ S<sub>xx</sub> = 16 + 4 + 1 + 0 + 1 + 4 + 16 = <strong>42</strong>.<br>
Deviations (y − ȳ) = [−20, −10, −4, −2, +6, +10, +20] ⇒ S<sub>yy</sub> = 400 + 100 + 16 + 4 + 36 + 100 + 400 = <strong>1,056</strong>.<br>
S<sub>xy</sub> = (−4)(−20) + (−2)(−10) + (−1)(−4) + 0(−2) + 1(6) + 2(10) + 4(20) = 80 + 20 + 4 + 0 + 6 + 20 + 80 = <strong>210</strong>.<br>
<strong>(1)</strong> r = 210 / √(42 × 1,056) = 210 / √44,352 = <strong>0.9972</strong>.<br>
<strong>(2)</strong> After converting x' = 60x and y' = y / 10, <strong>r stays 0.9972 unchanged</strong> (r is dimensionless and invariant to positive linear rescaling). In contrast, the slope scales by (1/10) / 60 = 1/600: β̂<sub>1</sub> drops from 210/42 = 5.0 points/hour to 5.0 / 600 ≈ 0.0083 grade-points/minute.<br>
<strong>(3)</strong> Keep full precision for r² = 210² / 44,352 = 44,100 / 44,352 = 175 / 176, so 1 − r² = 1 / 176:<br>
t<sub>0</sub> = √(175/176) × √5 / √(1/176) = √(175 × 5) = √875 = <strong>29.5804</strong>. (<em>Rounding alert:</em> plugging rounded r = 0.9972 early into √(1 − r²) gives ~29.82 because 1 − r² is tiny near |r| = 1 — always store full precision in your calculator!)<br>
Since 29.5804 &gt; t<sub>0.025, 5</sub> = 2.571 (P = 0.000001), <strong>reject H<sub>0</sub></strong>. Using the slope test gives the exact same t<sub>0</sub> = <strong>29.5804</strong> (difference 1.60e-13).</p>
<p><strong>Part B (n = 22, r = 0.48, df = 22 − 2 = 20):</strong><br>
<strong>(1)</strong> t<sub>0</sub> = 0.48 × √20 / √(1 − 0.48²) = (0.48 × 4.472136) / √0.7696 = 2.146625 / 0.877268 = <strong>2.4469</strong>.<br>
Compare with right-tailed t<sub>0.01, 20</sub> = 2.528 (P = 0.0119 &gt; 0.01). Since 2.4469 &lt; 2.528, <strong>fail to reject H<sub>0</sub></strong> at α = 0.01.<br>
<strong>(2)</strong> Two-sided α = 0.02 puts α/2 = 0.01 in each tail with df = 20, so the critical values are <strong>−2.528 and +2.528</strong> (NOT ±2.518, which is the df = 21 trap!).</p>
<pre><code class="language-python">import math
from statistics import mean, correlation
from tk import *

# Part A: n = 7 coding sessions
xs = [1, 3, 4, 5, 6, 7, 9]
ys = [52, 62, 68, 70, 78, 82, 92]
n = len(xs)
xb, yb = mean(xs), mean(ys)
sxx = sum((x - xb) ** 2 for x in xs)
syy = sum((y - yb) ** 2 for y in ys)
sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))

r = sxy / math.sqrt(sxx * syy)
r_std = correlation(xs, ys)
xs_min = [60 * x for x in xs]
ys_ten = [y / 10.0 for y in ys]
r_scaled = correlation(xs_min, ys_ten)

df = n - 2
t0_corr = r * math.sqrt(df) / math.sqrt(1 - r ** 2)
p_two = 2 * (1 - t_cdf(abs(t0_corr), df))
t_crit_05 = t_ppf(0.975, df)

b1 = sxy / sxx
sse = syy - b1 * sxy
se_b1 = math.sqrt((sse / df) / sxx)
t0_slope = b1 / se_b1

# Part B: n = 22, r = 0.48
n_b = 22
r_b = 0.48
df_b = n_b - 2
t0_b = r_b * math.sqrt(df_b) / math.sqrt(1 - r_b ** 2)
t_crit_b_right = t_ppf(0.99, df_b)
p_b_right = 1 - t_cdf(t0_b, df_b)
t_crit_b_two_02 = t_ppf(0.99, df_b)
t_crit_b_wrong_df = t_ppf(0.99, n_b - 1)

print("=== Bai 6 Phan A: Tinh tay r, doi don vi va kiem dinh rho = 0 (n = 7) ===")
print("xbar =", xb, " ybar =", yb)
print("Sxx =", round(sxx, 4), " Syy =", round(syy, 4), " Sxy =", round(sxy, 4))
print("r =", round(r, 4), " | stdlib r =", round(r_std, 4), " | sau doi don vi r =", round(r_scaled, 4))
print("t0(rho=0) =", round(t0_corr, 4), " | t0(b1=0) =", round(t0_slope, 4), " | |hieu| =", f"{abs(t0_corr - t0_slope):.2e}")
print("df = n - 2 =", df, " t_0.025,5 =", round(t_crit_05, 4), " P(2p) =", round(p_two, 6))
print("=== Bai 6 Phan B: Kiem dinh mot phia va gia tri toi han (n = 22, r = 0.48) ===")
print("df =", df_b, " t0 =", round(t0_b, 4), " t_0.01,20 =", round(t_crit_b_right, 4), " P(1p phai) =", round(p_b_right, 4))
print("Gia tri toi han hai phia alpha = 0.02: +/-", round(t_crit_b_two_02, 3), "(bay df = 21 la +/-", round(t_crit_b_wrong_df, 3), ")")</code></pre>
<div class="out">=== Bai 6 Phan A: Tinh tay r, doi don vi va kiem dinh rho = 0 (n = 7) ===
xbar = 5  ybar = 72
Sxx = 42  Syy = 1056  Sxy = 210
r = 0.9972  | stdlib r = 0.9972  | sau doi don vi r = 0.9972
t0(rho=0) = 29.5804  | t0(b1=0) = 29.5804  | |hieu| = 1.60e-13
df = n - 2 = 5  t_0.025,5 = 2.5706  P(2p) = 1e-06
=== Bai 6 Phan B: Kiem dinh mot phia va gia tri toi han (n = 22, r = 0.48) ===
df = 20  t0 = 2.4469  t_0.01,20 = 2.528  P(1p phai) = 0.0119
Gia tri toi han hai phia alpha = 0.02: +/- 2.528 (bay df = 21 la +/- 2.518 )</div>

<h3>Solution to Exercise 7</h3>
<ul>
<li><strong>(a) Parabola y = x² + 2:</strong> Because x is symmetric around 0 while y is identical at −x and +x, every negative term cancels its positive mirror: S<sub>xy</sub> = 0 ⇒ <strong>r = 0.0000, t<sub>0</sub> = 0.0000, P = 1.0000</strong>. Lesson: r only sees <em>straight-line</em> trends; r = 0 never proves independence.</li>
<li><strong>(b) High-leverage outlier:</strong> On the 6 flat noisy points, <strong>r = −0.2390 (P = 0.6483)</strong> — pure noise. Appending a single point (20, 45) catapults correlation to <strong>r = +0.9588 (t<sub>0</sub> = 7.5438, P = 0.000648)</strong>! Lesson: always plot a scatter chart before trusting a huge r or tiny P-value.</li>
<li><strong>(c) Confounding traffic growth:</strong> On raw counts, Dark-Mode users and 5xx errors correlate at <strong>r = +0.9977 (P ≈ 0.0000)</strong> simply because both grow alongside total site traffic. Dividing both by total traffic collapses correlation to <strong>r = −0.2357 (P = 0.5742)</strong>. Lesson: correlation ≠ causation; always check for lurking variables like scale or time.</li>
</ul>
<pre><code class="language-python">import math
from statistics import mean, correlation
from tk import *


def quick_corr(xs, ys):
    n = len(xs)
    r = correlation(xs, ys)
    df = n - 2
    t0 = r * math.sqrt(df) / math.sqrt(max(1e-15, 1 - r ** 2))
    p = 2 * (1 - t_cdf(abs(t0), df))
    return r, t0, p


# (a) Exact nonlinear parabola y = x^2 + 2
xa = [-3, -2, -1, 0, 1, 2, 3]
ya = [x * x + 2 for x in xa]
ra, ta, pa = quick_corr(xa, ya)

# (b) 6 flat noise points + 1 high-leverage outlier
xb_base = [1, 2, 3, 4, 5, 6]
yb_base = [10, 11, 9, 10, 11, 9]
rb0, tb0, pb0 = quick_corr(xb_base, yb_base)
xb_out = xb_base + [20]
yb_out = yb_base + [45]
rb1, tb1, pb1 = quick_corr(xb_out, yb_out)

# (c) Spurious correlation driven by traffic growth (8 months, simulated)
traffic_k = [10, 15, 20, 28, 35, 44, 52, 65]
dark_users = [3100, 4620, 6100, 8680, 10550, 13400, 15800, 19600]
err_5xx = [21, 28, 42, 53, 72, 85, 106, 128]
rc_raw, tc_raw, pc_raw = quick_corr(dark_users, err_5xx)
dark_rate = [d / (t * 1000.0) for d, t in zip(dark_users, traffic_k)]
err_rate = [e / (t * 1000.0) for e, t in zip(err_5xx, traffic_k)]
rc_norm, tc_norm, pc_norm = quick_corr(dark_rate, err_rate)

print("=== Bai 7: Ba phan vi du so cho 3 bay lon cua tuong quan ===")
print("(a) Parabol y = x^2 + 2 (n=7): r =", round(ra, 4), " t0 =", round(ta, 4), " P =", round(pa, 4))
print("(b) 6 diem nhieu phang:        r =", round(rb0, 4), " t0 =", round(tb0, 4), " P =", round(pb0, 4))
print("(b) Them 1 diem (20, 45):      r =", round(rb1, 4), " t0 =", round(tb1, 4), " P =", round(pb1, 6))
print("(c) Dem tho (DarkMode vs 5xx): r =", round(rc_raw, 4), " t0 =", round(tc_raw, 4), " P =", round(pc_raw, 6))
print("(c) Sau chia tong traffic:     r =", round(rc_norm, 4), " t0 =", round(tc_norm, 4), " P =", round(pc_norm, 4))</code></pre>
<div class="out">=== Bai 7: Ba phan vi du so cho 3 bay lon cua tuong quan ===
(a) Parabol y = x^2 + 2 (n=7): r = 0.0  t0 = 0.0  P = 1.0
(b) 6 diem nhieu phang:        r = -0.239  t0 = -0.4924  P = 0.6483
(b) Them 1 diem (20, 45):      r = 0.9588  t0 = 7.5438  P = 0.000648
(c) Dem tho (DarkMode vs 5xx): r = 0.9977  t0 = 35.8395  P = 0.0
(c) Sau chia tong traffic:     r = -0.2357  t0 = -0.594  P = 0.5742</div>

<h3>Solution to Exercise 8</h3>
<p><strong>(a) Fitted line &amp; predictions (n = 16):</strong><br>
x̄ = 1,920 / 16 = 120.0, &nbsp; ȳ = 960 / 16 = 60.0.<br>
S<sub>xx</sub> = 262,400 − 1,920² / 16 = 262,400 − 230,400 = <strong>32,000</strong><br>
S<sub>xy</sub> = 128,000 − (1,920 × 960) / 16 = 128,000 − 115,200 = <strong>12,800</strong><br>
S<sub>yy</sub> = 62,846 − 960² / 16 = 62,846 − 57,600 = <strong>5,246</strong><br>
β̂<sub>1</sub> = 12,800 / 32,000 = <strong>0.4000</strong> %/connection &nbsp;·&nbsp; β̂<sub>0</sub> = 60 − 0.40(120) = <strong>12.0000</strong> %.<br>
Fitted line: <strong>ŷ = 12 + 0.40x</strong>.<br>
At x = 140 (inside [40, 200] — valid interpolation): ŷ = 12 + 0.40(140) = <strong>68.0%</strong>.<br>
At x = 400 (far outside [40, 200] — extrapolation): ŷ = 12 + 0.40(400) = <strong>172.0%</strong>, which is physically impossible because CPU utilization cannot exceed 100%!</p>
<p><strong>(b) Variance, standard errors, and R² (df = 16 − 2 = 14):</strong><br>
SS<sub>R</sub> = 0.40 × 12,800 = <strong>5,120.0</strong> &nbsp;·&nbsp; SS<sub>E</sub> = 5,246 − 5,120 = <strong>126.0</strong>.<br>
σ̂² = 126 / 14 = <strong>9.0000</strong> &nbsp;·&nbsp; σ̂ = √9 = <strong>3.0000%</strong>.<br>
se(β̂<sub>1</sub>) = √(9 / 32,000) = 3 / 178.8854 = <strong>0.0168</strong>.<br>
se(β̂<sub>0</sub>) = √(9 × (1/16 + 120² / 32,000)) = √(9 × (0.0625 + 0.45)) = √4.6125 = <strong>2.1477</strong>.<br>
R² = 5,120 / 5,246 = <strong>0.9760</strong> (97.60% of CPU variation is explained by active connections).</p>
<p><strong>(c) One-sided slope test &amp; ANOVA table:</strong><br>
For H<sub>0</sub>: β<sub>1</sub> = 0.35 vs H<sub>1</sub>: β<sub>1</sub> &gt; 0.35 at α = 0.05:<br>
t<sub>0</sub> = (0.40 − 0.35) / 0.0167705 = <strong>2.9814</strong> &gt; t<sub>0.05, 14</sub> = 1.761 (P = 0.0050 &lt; 0.05) ⇒ <strong>reject H<sub>0</sub></strong>: the capacity alert is triggered.<br>
ANOVA for H<sub>0</sub>: β<sub>1</sub> = 0: MS<sub>R</sub> = 5,120 / 1 = 5,120, MS<sub>E</sub> = 126 / 14 = 9.0, <strong>F<sub>0</sub> = 5,120 / 9 = 568.8889</strong>. Meanwhile t<sub>0</sub>(β<sub>1</sub> = 0) = 0.40 / 0.0167705 = 23.8514, and 23.8514² = <strong>568.8889 = F<sub>0</sub></strong> ✓.</p>
<p><strong>(d) Correlation &amp; test H<sub>0</sub>: ρ = 0 at α = 0.01:</strong><br>
r = 12,800 / √(32,000 × 5,246) = <strong>0.9879</strong>.<br>
t<sub>0</sub>(ρ = 0) = 23.8514 (keeping full precision of r). Since |23.8514| &gt; t<sub>0.005, 14</sub> = 2.977 (P ≈ 0.0000), <strong>reject H<sub>0</sub></strong>. And t<sub>0</sub>(ρ = 0)² = <strong>568.8889 = F<sub>0</sub></strong> ✓.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 8: Cloud Infrastructure Telemetry Study (n = 16)
n = 16
sx = 1920.0
sy = 960.0
sxx_raw = 262400.0
syy_raw = 62846.0
sxy_raw = 128000.0

xb = sx / n
yb = sy / n
sxx = sxx_raw - sx ** 2 / n
syy = syy_raw - sy ** 2 / n
sxy = sxy_raw - sx * sy / n

b1 = sxy / sxx
b0 = yb - b1 * xb
yhat_140 = b0 + b1 * 140.0
yhat_400 = b0 + b1 * 400.0

ssr = b1 * sxy
sse = syy - ssr
df = n - 2
s2 = sse / df
s = math.sqrt(s2)
se_b1 = math.sqrt(s2 / sxx)
se_b0 = math.sqrt(s2 * (1 / n + (xb ** 2) / sxx))
r2 = ssr / syy

t0_035 = (b1 - 0.35) / se_b1
p_right_035 = 1 - t_cdf(t0_035, df)
t_crit_05_one = t_ppf(0.95, df)

t0_zero = b1 / se_b1
f0 = ssr / s2

r = sxy / math.sqrt(sxx * syy)
t0_corr = r * math.sqrt(df) / math.sqrt(1 - r ** 2)
t_crit_01_two = t_ppf(0.995, df)
p_corr_two = 2 * (1 - t_cdf(abs(t0_corr), df))

print("=== Bai 8: Cloud Infrastructure Telemetry Study (n = 16) ===")
print("(a) xbar =", xb, " ybar =", yb, " Sxx =", sxx, " Sxy =", sxy, " Syy =", syy)
print("(a) b1 =", round(b1, 4), " b0 =", round(b0, 4))
print("(a) Du bao noi suy x = 140: yhat =", round(yhat_140, 4), "% | Ngoai suy x = 400: yhat =", round(yhat_400, 4), "% (vo ly &gt; 100%)")
print("(b) SSR =", round(ssr, 4), " SSE =", round(sse, 4), " df =", df, " sigma_hat^2 =", round(s2, 4), " sigma_hat =", round(s, 4))
print("(b) se(b1) =", round(se_b1, 4), " se(b0) =", round(se_b0, 4), " R^2 =", round(r2, 4))
print("(c) H0: b1 = 0.35 vs &gt; 0.35: t0 =", round(t0_035, 4), " t_0.05,14 =", round(t_crit_05_one, 4), " P(1p) =", round(p_right_035, 4))
print("(c) ANOVA (H0: b1 = 0): MSR =", round(ssr, 4), " MSE =", round(s2, 4), " F0 =", round(f0, 4), " t0(b1=0)^2 =", round(t0_zero ** 2, 4))
print("(d) r =", round(r, 4), " t0(rho=0) =", round(t0_corr, 4), " t_0.005,14 =", round(t_crit_01_two, 4), " P(2p) =", round(p_corr_two, 8))
print("(d) Kiem t0(rho=0)^2 =", round(t0_corr ** 2, 4), " == F0 =", round(f0, 4))</code></pre>
<div class="out">=== Bai 8: Cloud Infrastructure Telemetry Study (n = 16) ===
(a) xbar = 120.0  ybar = 60.0  Sxx = 32000.0  Sxy = 12800.0  Syy = 5246.0
(a) b1 = 0.4  b0 = 12.0
(a) Du bao noi suy x = 140: yhat = 68.0 % | Ngoai suy x = 400: yhat = 172.0 % (vo ly &gt; 100%)
(b) SSR = 5120.0  SSE = 126.0  df = 14  sigma_hat^2 = 9.0  sigma_hat = 3.0
(b) se(b1) = 0.0168  se(b0) = 2.1477  R^2 = 0.976
(c) H0: b1 = 0.35 vs &gt; 0.35: t0 = 2.9814  t_0.05,14 = 1.7613  P(1p) = 0.005
(c) ANOVA (H0: b1 = 0): MSR = 5120.0  MSE = 9.0  F0 = 568.8889  t0(b1=0)^2 = 568.8889
(d) r = 0.9879  t0(rho=0) = 23.8514  t_0.005,14 = 2.9768  P(2p) = 0.0
(d) Kiem t0(rho=0)^2 = 568.8889  == F0 = 568.8889</div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>Don't take three core Chapter 10 theorems on faith — watch them happen live across M = 4,000 simulated worlds (<code>11-mo-phong.py</code>): (A) why dividing SS<sub>E</sub> by n − 2 hits the true variance σ² = 9.0 dead-on while n − 1 and n under-estimate it, why df = n − 2 holds the false-alarm rate at 5% while z = 1.96 nearly doubles it, and why t<sub>0</sub>(β<sub>1</sub>) = t<sub>0</sub>(ρ) and F<sub>0</sub> = t<sub>0</sub>² to machine precision; (B) why pure independent noise (ρ = 0) still produces |r| ≥ 0.60 over <strong>20%</strong> of the time when n = 6, versus almost never when n = 30.</p>
<pre><code class="language-python">import math
import random
from statistics import mean
from tk import *

random.seed(10711)

# Simulation A: H0: beta1 = 0 TRUE, sigma^2 = 9.0, n = 8, M = 4000
M = 4000
n = 8
xs = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0]
xb = mean(xs)
sxx = sum((x - xb) ** 2 for x in xs)
crit_n2 = t_ppf(0.975, n - 2)
crit_n1 = t_ppf(0.975, n - 1)
crit_z = z_ppf(0.975)

sum_s2_n2 = sum_s2_n1 = sum_s2_n = 0.0
rej_n2 = rej_n1 = rej_z = 0
max_diff_t = 0.0
max_diff_f = 0.0

for _ in range(M):
    ys = [20.0 + random.gauss(0.0, 3.0) for _ in range(n)]
    yb = mean(ys)
    syy = sum((y - yb) ** 2 for y in ys)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    b1 = sxy / sxx
    ssr = b1 * sxy
    sse = syy - ssr
    s2_n2 = sse / (n - 2)
    sum_s2_n2 += s2_n2
    sum_s2_n1 += sse / (n - 1)
    sum_s2_n += sse / n
    se_b1 = math.sqrt(s2_n2 / sxx)
    t_b1 = b1 / se_b1
    r = sxy / math.sqrt(sxx * syy)
    t_r = r * math.sqrt(n - 2) / math.sqrt(1 - r ** 2)
    f0 = ssr / s2_n2
    max_diff_t = max(max_diff_t, abs(t_b1 - t_r))
    max_diff_f = max(max_diff_f, abs(f0 - t_b1 ** 2))
    if abs(t_b1) &gt; crit_n2:
        rej_n2 += 1
    if abs(t_b1) &gt; crit_n1:
        rej_n1 += 1
    if abs(t_b1) &gt; crit_z:
        rej_z += 1

print("=== Mo phong A (H0: b1 = 0 DUNG, sigma^2 = 9.0, n = 8, M = 4000) ===")
print("Trung binh SSE/(n - 2) =", round(sum_s2_n2 / M, 4), "(khong chech -&gt; 9.0)")
print("Trung binh SSE/(n - 1) =", round(sum_s2_n1 / M, 4), "(chech thap)")
print("Trung binh SSE/n       =", round(sum_s2_n / M, 4), "(chech thap nang)")
print("Bao dong gia alpha=0.05: df=n-2:", round(rej_n2 / M, 4), "| df=n-1:", round(rej_n1 / M, 4), "| z=1.96:", round(rej_z / M, 4))
print("Kiem dong nhat: max |t(b1) - t(rho)| =", f"{max_diff_t:.2e}", "| max |F0 - t^2| =", f"{max_diff_f:.2e}")

# Simulation B: Pure independent noise (rho = 0), luck rate of |r| &gt;= 0.60 at n = 6 vs n = 30
print("=== Mo phong B (rho = 0, nhieu doc lap, M = 4000) ===")
bins = [0] * 10
for n_s in (6, 30):
    big_r = 0
    for _ in range(M):
        ux = [random.gauss(0.0, 1.0) for _ in range(n_s)]
        uy = [random.gauss(0.0, 1.0) for _ in range(n_s)]
        mx, my = mean(ux), mean(uy)
        vx = sum((a - mx) ** 2 for a in ux)
        vy = sum((b - my) ** 2 for b in uy)
        vxy = sum((a - mx) * (b - my) for a, b in zip(ux, uy))
        rv = vxy / math.sqrt(vx * vy)
        if abs(rv) &gt;= 0.60:
            big_r += 1
        if n_s == 6:
            idx = min(9, max(0, int((rv + 1.0) * 5)))
            bins[idx] += 1
    print(f"n = {n_s:2d}: ti le an may |r| &gt;= 0.60 la {big_r / M:.4f} ({big_r}/{M})")

print("Phan bo r khi rho = 0, n = 6 (moi '#' ~ 40 mau):")
for i, cnt in enumerate(bins):
    lo = -1.0 + i * 0.2
    hi = lo + 0.2
    bar = "#" * (cnt // 40)
    print(f"  [{lo:+4.1f}, {hi:+4.1f}): {cnt:4d} {bar}")</code></pre>
<div class="out">=== Mo phong A (H0: b1 = 0 DUNG, sigma^2 = 9.0, n = 8, M = 4000) ===
Trung binh SSE/(n - 2) = 9.0011 (khong chech -&gt; 9.0)
Trung binh SSE/(n - 1) = 7.7153 (chech thap)
Trung binh SSE/n       = 6.7509 (chech thap nang)
Bao dong gia alpha=0.05: df=n-2: 0.047 | df=n-1: 0.0525 | z=1.96: 0.0922
Kiem dong nhat: max |t(b1) - t(rho)| = 6.04e-14 | max |F0 - t^2| = 2.84e-14
=== Mo phong B (rho = 0, nhieu doc lap, M = 4000) ===
n =  6: ti le an may |r| &gt;= 0.60 la 0.2065 (826/4000)
n = 30: ti le an may |r| &gt;= 0.60 la 0.0005 (2/4000)
Phan bo r khi rho = 0, n = 6 (moi '#' ~ 40 mau):
  [-1.0, -0.8):  100 ##
  [-0.8, -0.6):  298 #######
  [-0.6, -0.4):  451 ###########
  [-0.4, -0.2):  576 ##############
  [-0.2, +0.0):  583 ##############
  [+0.0, +0.2):  578 ##############
  [+0.2, +0.4):  554 #############
  [+0.4, +0.6):  432 ##########
  [+0.6, +0.8):  314 #######
  [+0.8, +1.0):  114 ##</div>

<h3>🚀 Extra challenge</h3>
<p>For students who want to go deeper before starting Machine Learning or Data Science, try these two short experiments (<code>12-thu-thach.py</code>):</p>
<ol>
<li><strong>Center outlier vs edge leverage point:</strong> Starting from 6 exact points on y = 10 + 2x (x = 1..6), compare adding an outlier of +20 right at the center x = x̄ = 3.5 against adding a −20 outlier at the far edge x = 15. Why does the center outlier leave β̂<sub>1</sub> = 2.0 <em>completely untouched</em> while the edge point yanks β̂<sub>1</sub> down to 0.4934?</li>
<li><strong>Escaping a curved dataset:</strong> On 8 points following a parabola y ≈ 4 + 12x − 1.5x², simple linear regression gives R² = 0.1958 and huge SS<sub>E</sub> = 379.47. Add a quadratic column x² and solve the 3×3 normal equations in pure Python — watch SS<sub>E</sub> collapse to 0.2674 and R² jump to 0.9994!</li>
</ol>
<pre><code class="language-python">import math
from statistics import mean

# Challenge 1: Center outlier (x = xbar) vs high-leverage edge outlier
x_base = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0]
y_base = [12.0, 14.0, 16.0, 18.0, 20.0, 22.0]  # exact y = 10 + 2x


def fit_simple(xs, ys):
    xb, yb = mean(xs), mean(ys)
    sxx = sum((x - xb) ** 2 for x in xs)
    syy = sum((y - yb) ** 2 for y in ys)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    r2 = (b1 * sxy) / syy
    sse = syy - b1 * sxy
    return b0, b1, r2, sse


b0_0, b1_0, r2_0, _ = fit_simple(x_base, y_base)
b0_mid, b1_mid, r2_mid, _ = fit_simple(x_base + [3.5], y_base + [37.0])
b0_edge, b1_edge, r2_edge, _ = fit_simple(x_base + [15.0], y_base + [20.0])

print("=== Thu thach 1: Diem ngoai lai o giua (x = xbar) vs o bien (high leverage) ===")
print("Goc (y = 10 + 2x):        b0 =", round(b0_0, 4), " b1 =", round(b1_0, 4), " R^2 =", round(r2_0, 4))
print("Them (3.5, 37) [o giua]:  b0 =", round(b0_mid, 4), " b1 =", round(b1_mid, 4), " R^2 =", round(r2_mid, 4))
print("Them (15, 20)  [o bien]:  b0 =", round(b0_edge, 4), " b1 =", round(b1_edge, 4), " R^2 =", round(r2_edge, 4))

# Challenge 2: Curved data — linear vs quadratic regression (pure-Python 3x3 solver)
xs2 = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0]
ys2 = [14.2, 22.1, 26.8, 28.0, 26.4, 21.8, 14.5, 4.2]
b0_l, b1_l, r2_l, sse_l = fit_simple(xs2, ys2)


def solve_3x3(A, b):
    M = [row[:] + [rhs] for row, rhs in zip(A, b)]
    for col in range(3):
        piv = max(range(col, 3), key=lambda r: abs(M[r][col]))
        M[col], M[piv] = M[piv], M[col]
        for r in range(col + 1, 3):
            fac = M[r][col] / M[col][col]
            for c in range(col, 4):
                M[r][c] -= fac * M[col][c]
    sol = [0.0] * 3
    for r in range(2, -1, -1):
        sol[r] = (M[r][3] - sum(M[r][c] * sol[c] for c in range(r + 1, 3))) / M[r][r]
    return sol


s0 = float(len(xs2))
s1 = sum(xs2)
s2 = sum(x ** 2 for x in xs2)
s3 = sum(x ** 3 for x in xs2)
s4 = sum(x ** 4 for x in xs2)
ty0 = sum(ys2)
ty1 = sum(x * y for x, y in zip(xs2, ys2))
ty2 = sum((x ** 2) * y for x, y in zip(xs2, ys2))
c0, c1, c2 = solve_3x3([[s0, s1, s2], [s1, s2, s3], [s2, s3, s4]], [ty0, ty1, ty2])
yb2 = mean(ys2)
sst2 = sum((y - yb2) ** 2 for y in ys2)
sse_q = sum((y - (c0 + c1 * x + c2 * x * x)) ** 2 for x, y in zip(xs2, ys2))
r2_q = 1.0 - sse_q / sst2

print("=== Thu thach 2: Du lieu cong — Bac 1 vs Bac 2 ===")
print("Hoi quy tuyen tinh don: yhat =", round(b0_l, 4), "+", round(b1_l, 4), "* x | SSE =", round(sse_l, 4), "| R^2 =", round(r2_l, 4))
print("Hoi quy bac 2:          yhat =", round(c0, 4), "+", round(c1, 4), "* x +", round(c2, 4), "* x^2 | SSE =", round(sse_q, 4), "| R^2 =", round(r2_q, 4))</code></pre>
<div class="out">=== Thu thach 1: Diem ngoai lai o giua (x = xbar) vs o bien (high leverage) ===
Goc (y = 10 + 2x):        b0 = 10.0  b1 = 2.0  R^2 = 1.0
Them (3.5, 37) [o giua]:  b0 = 12.8571  b1 = 2.0  R^2 = 0.1696
Them (15, 20)  [o bien]:  b0 = 14.8908  b1 = 0.4934  R^2 = 0.41
=== Thu thach 2: Du lieu cong — Bac 1 vs Bac 2 ===
Hoi quy tuyen tinh don: yhat = 26.425 + -1.4833 * x | SSE = 379.4683 | R^2 = 0.1958
Hoi quy bac 2:          yhat = 3.8893 + 12.0381 * x + -1.5024 * x^2 | SSE = 0.2674 | R^2 = 0.9994</div>

<h3>🎯 What the exam asks</h3>
<p>On real MAS291 Final Exams and Progress Test 3, Chapter 10 (Montgomery Ch11) consistently appears near the end of the paper with a predictable mix of conceptual checks (residuals, units, df = n − 2, meaning of slope and r = ±1) and fast numerical calculations (y-intercept from 5 sums, prediction from given slope/intercept, se(β̂<sub>0</sub>) or se(β̂<sub>1</sub>), SS<sub>R</sub> from SS<sub>T</sub> and r, non-zero null t<sub>0</sub> from computer/Excel output, and critical values for testing ρ = 0). Try these five fresh FE-style multiple-choice questions before checking the solutions (all verified by <code>13-de-thi.py</code>):</p>
<ol>
<li><strong>Q1.</strong> For n = 8 pairs (x, y), Σx<sub>i</sub> = 40, Σy<sub>i</sub> = 520, Σx<sub>i</sub>² = 264, and Σx<sub>i</sub>y<sub>i</sub> = 2,312. What is the y-intercept β̂<sub>0</sub> of the estimated regression line of y on x?<br>
A. 42.5000 &nbsp;·&nbsp; B. 21.2121 &nbsp;·&nbsp; <strong>C. 87.5000</strong> &nbsp;·&nbsp; D. 297.5000<br>
<em>Solution:</em> x̄ = 5, ȳ = 65, S<sub>xx</sub> = 264 − 40²/8 = 64, S<sub>xy</sub> = 2,312 − (40 × 520)/8 = −288 ⇒ β̂<sub>1</sub> = −288 / 64 = −4.5 ⇒ β̂<sub>0</sub> = 65 − (−4.5)(5) = <strong>87.5000 (C)</strong>. <em>Why A (42.5) tempts:</em> adding 65 + (−4.5)(5) instead of subtracting! <em>Why D (297.5) tempts:</em> swapping x̄ − β̂<sub>1</sub>ȳ.</li>
<li><strong>Q2.</strong> A simple linear regression on n = 7 observations gives SS<sub>E</sub> = 18.0, x̄ = 5, and S<sub>xx</sub> = 30.0. What is se(β̂<sub>0</sub>)?<br>
A. 1.7113 &nbsp;·&nbsp; <strong>B. 1.8746</strong> &nbsp;·&nbsp; C. 1.0556 &nbsp;·&nbsp; D. 1.7321<br>
<em>Solution:</em> σ̂² = 18.0 / (7 − 2) = 3.6 ⇒ se(β̂<sub>0</sub>) = √(3.6 × (1/7 + 25/30)) = √(3.6 × 0.976190) = <strong>1.8746 (B)</strong>. <em>Why A (1.7113) tempts:</em> dividing SS<sub>E</sub> by n − 1 = 6 instead of n − 2 = 5! <em>Why C (1.0556) tempts:</em> forgetting to square x̄.</li>
<li><strong>Q3.</strong> Computer output from a simple regression of n = 25 observations reports: Intercept Coeff = 8.40 (SE = 2.80), X Variable Coeff = 1.15 (SE = 0.25). What is the test statistic t<sub>0</sub> for testing H<sub>0</sub>: β<sub>0</sub> = 5.60?<br>
<strong>A. 1.0000</strong> &nbsp;·&nbsp; B. 3.0000 &nbsp;·&nbsp; C. 4.6000 &nbsp;·&nbsp; D. 11.2000<br>
<em>Solution:</em> t<sub>0</sub> = (8.40 − 5.60) / 2.80 = 2.80 / 2.80 = <strong>1.0000 (A)</strong>. <em>Why B (3.0000) tempts:</em> computing 8.40 / 2.80 (Excel's default <code>t Stat</code> for H<sub>0</sub>: β<sub>0</sub> = 0!).</li>
<li><strong>Q4.</strong> A simple linear regression has SS<sub>T</sub> = 420,000 and sample correlation r = −0.80. What is the regression sum of squares SS<sub>R</sub>?<br>
A. 336,000 &nbsp;·&nbsp; B. 151,200 &nbsp;·&nbsp; C. −336,000 &nbsp;·&nbsp; <strong>D. 268,800</strong><br>
<em>Solution:</em> R² = (−0.80)² = 0.64 ⇒ SS<sub>R</sub> = 0.64 × 420,000 = <strong>268,800 (D)</strong>. <em>Why A (336,000) tempts:</em> multiplying 0.80 × 420,000 without squaring r! <em>Why B (151,200) tempts:</em> computing SS<sub>E</sub> = (1 − 0.64) × 420,000 instead of SS<sub>R</sub>.</li>
<li><strong>Q5.</strong> A sample of n = 18 pairs yields r = 0.60. For testing H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ ≠ 0 at α = 0.05, what are t<sub>0</sub> and the positive critical value?<br>
A. t<sub>0</sub> = 3.0000, crit = 2.110 &nbsp;·&nbsp; B. t<sub>0</sub> = 3.0000, crit = 1.746 &nbsp;·&nbsp; <strong>C. t<sub>0</sub> = 3.0000, crit = 2.120</strong> &nbsp;·&nbsp; D. t<sub>0</sub> = 3.0923, crit = 2.110<br>
<em>Solution:</em> df = 18 − 2 = 16; t<sub>0</sub> = 0.60 × √16 / √(1 − 0.36) = 2.40 / 0.80 = <strong>3.0000</strong>; two-sided critical value t<sub>0.025, 16</sub> = <strong>2.120 (C)</strong>. <em>Why A (2.110) and D (3.0923) tempt:</em> using df = n − 1 = 17! <em>Why B (1.746) tempts:</em> reading the one-sided column t<sub>0.05, 16</sub>.</li>
</ol>
<pre><code class="language-python">import math
from tk import *

print("=== Kiem 5 cau trac nghiem muc De thi hay hoi ===")

# Q1: n = 8, sum(x)=40, sum(y)=520, sum(x^2)=264, sum(xy)=2312 -&gt; find b0
n1, sx1, sy1, sxx1_raw, sxy1_raw = 8, 40.0, 520.0, 264.0, 2312.0
xb1, yb1 = sx1 / n1, sy1 / n1
sxx1 = sxx1_raw - sx1 ** 2 / n1
sxy1 = sxy1_raw - sx1 * sy1 / n1
b1_1 = sxy1 / sxx1
b0_1 = yb1 - b1_1 * xb1
trap1_swap = xb1 - b1_1 * yb1
trap1_raw = yb1 - (sxy1_raw / sxx1_raw) * xb1
trap1_sign = yb1 + b1_1 * xb1
print("Cau 1: Sxx =", sxx1, " Sxy =", sxy1, " b1 =", round(b1_1, 4), " b0 =", round(b0_1, 4),
      "| bay:", round(trap1_sign, 4), round(trap1_raw, 4), round(trap1_swap, 4))

# Q2: n = 7, SSE = 18.0, xbar = 5, Sxx = 30.0 -&gt; find se(b0)
n2, sse2, xb2, sxx2 = 7, 18.0, 5.0, 30.0
s2_2 = sse2 / (n2 - 2)
se_b0_2 = math.sqrt(s2_2 * (1 / n2 + (xb2 ** 2) / sxx2))
trap2_n1 = math.sqrt((sse2 / (n2 - 1)) * (1 / n2 + (xb2 ** 2) / sxx2))
trap2_no_sq = math.sqrt(s2_2 * (1 / n2 + xb2 / sxx2))
trap2_no_invn = math.sqrt(s2_2 * ((xb2 ** 2) / sxx2))
print("Cau 2: s^2 =", round(s2_2, 4), " se(b0) =", round(se_b0_2, 4),
      "| bay:", round(trap2_n1, 4), round(trap2_no_sq, 4), round(trap2_no_invn, 4))

# Q3: Intercept Coeff = 8.40, SE = 2.80; Slope Coeff = 1.15, SE = 0.25 -&gt; H0: b0 = 5.60
t0_3 = (8.40 - 5.60) / 2.80
trap3_tstat = 8.40 / 2.80
trap3_slope_se = (8.40 - 5.60) / 0.25
trap3_slope_t = 1.15 / 0.25
print("Cau 3: t0(b0=5.60) =", round(t0_3, 4),
      "| bay:", round(trap3_tstat, 4), round(trap3_slope_t, 4), round(trap3_slope_se, 4))

# Q4: SST = 420000, r = -0.80 -&gt; find SSR
sst4, r4 = 420000.0, -0.80
ssr4 = (r4 ** 2) * sst4
trap4_nosq = abs(r4) * sst4
trap4_sse = (1 - r4 ** 2) * sst4
trap4_neg = r4 * sst4
print("Cau 4: SSR =", round(ssr4, 4),
      "| bay:", round(trap4_nosq, 4), round(trap4_sse, 4), round(trap4_neg, 4))

# Q5: n = 18, r = 0.60, H0: rho = 0 vs H1: rho != 0, alpha = 0.05
n5, r5 = 18, 0.60
df5 = n5 - 2
t0_5 = r5 * math.sqrt(df5) / math.sqrt(1 - r5 ** 2)
tcrit_5 = t_ppf(0.975, df5)
trap5_df17 = t_ppf(0.975, n5 - 1)
trap5_one = t_ppf(0.95, df5)
trap5_t_n1 = r5 * math.sqrt(n5 - 1) / math.sqrt(1 - r5 ** 2)
print("Cau 5: df =", df5, " t0 =", round(t0_5, 4), " t_0.025,16 =", round(tcrit_5, 3),
      "| bay df=17:", round(trap5_df17, 3), "| 1-sided:", round(trap5_one, 3), "| t0(n-1):", round(trap5_t_n1, 4))</code></pre>
<div class="out">=== Kiem 5 cau trac nghiem muc De thi hay hoi ===
Cau 1: Sxx = 64.0  Sxy = -288.0  b1 = -4.5  b0 = 87.5 | bay: 42.5 21.2121 297.5
Cau 2: s^2 = 3.6  se(b0) = 1.8746 | bay: 1.7113 1.0556 1.7321
Cau 3: t0(b0=5.60) = 1.0 | bay: 3.0 4.6 11.2
Cau 4: SSR = 268800.0 | bay: 336000.0 151200.0 -336000.0
Cau 5: df = 16  t0 = 3.0  t_0.025,16 = 2.12 | bay df=17: 2.11 | 1-sided: 1.746 | t0(n-1): 3.0923</div>
<p><strong>Fast sanity checks in the exam room:</strong> (1) S<sub>xx</sub>, S<sub>yy</sub>, SS<sub>R</sub>, SS<sub>E</sub>, σ̂², se, F<sub>0</sub>, and R² can <em>never</em> be negative; (2) r must lie in [−1, +1] and share the sign of β̂<sub>1</sub> and S<sub>xy</sub>; (3) SS<sub>R</sub> ≤ SS<sub>T</sub> and R² ≤ 1; (4) whenever x̄ and ȳ are easy numbers, check that ŷ(x̄) = β̂<sub>0</sub> + β̂<sub>1</sub>x̄ = ȳ immediately!</p>

<h3>How it works at a company</h3>
<p>On a real web platform like <code>cuongthai.com</code> (Node.js/Express + PostgreSQL — <em>all numbers below are simulated for illustration</em>), backend engineers run simple linear regression inside PostgreSQL (<code>REGR_SLOPE</code>, <code>REGR_INTERCEPT</code>, <code>REGR_R2</code>, <code>CORR</code>) or Python to forecast p95 API latency under growing traffic — and rely on residual checks to catch two production hazards: (1) a single Garbage-Collection (GC) pause spike at x = 150 users that inflates σ̂ from 0.39 ms to 20.40 ms, and (2) extrapolating a clean linear fit past the DB connection-pool saturation knee (predicting 155.75 ms at 400 users when real latency explodes to 520 ms!). Run <code>14-cong-ty.py</code> to see both traps in action:</p>
<pre><code class="language-python">import math
from statistics import mean, linear_regression, correlation

# Simulated data for cuongthai.com: concurrent users (x) vs p95 API latency (y, ms)
# Normal operating range: 50..250 users (with 1 GC pause spike at x = 150)
x_norm = [50, 75, 100, 125, 150, 175, 200, 225, 250]
y_norm = [42, 51, 58, 67, 132, 83, 91, 99, 107]
# Adding 3 overload points past DB connection-pool saturation (300..400 users)
x_over = x_norm + [300, 350, 400]
y_over = y_norm + [185, 310, 520]


def analyze(label, xs, ys):
    n = len(xs)
    lr = linear_regression(xs, ys)
    r = correlation(xs, ys)
    r2 = r ** 2
    resids = [y - (lr.intercept + lr.slope * x) for x, y in zip(xs, ys)]
    sse = sum(e * e for e in resids)
    s = math.sqrt(sse / (n - 2))
    flags = [(x, y, round(e, 2)) for x, y, e in zip(xs, ys, resids) if abs(e) &gt; 2 * s]
    print(f"[{label}] n={n}: yhat = {lr.intercept:.2f} + {lr.slope:.4f}*x | r={r:.4f} | R^2={r2:.4f} | s={s:.2f} ms")
    print("  Diem nghi ngo |e| &gt; 2s:", flags)
    return lr, s


print("=== O cong ty: Du bao tai API p95 cuongthai.com (so gia dinh) ===")
lr_all, _ = analyze("Vung thuong (co GC spike x=150)", x_norm, y_norm)
x_clean = [x for x in x_norm if x != 150]
y_clean = [y for x, y in zip(x_norm, y_norm) if x != 150]
lr_clean, _ = analyze("Vung thuong (sau khi tach GC spike)", x_clean, y_clean)
print("  Du bao noi suy x = 240 (mo hinh sach):", round(lr_clean.intercept + lr_clean.slope * 240, 2), "ms")
print("  Ngoai suy sai tai x = 400 (tu mo hinh sach):", round(lr_clean.intercept + lr_clean.slope * 400, 2), "ms vs thuc te 520 ms!")
analyze("Ca vung qua tai (50..400, phi tuyen)", x_over, y_over)</code></pre>
<div class="out">=== O cong ty: Du bao tai API p95 cuongthai.com (so gia dinh) ===
[Vung thuong (co GC spike x=150)] n=9: yhat = 32.51 + 0.3240*x | r=0.7580 | R^2=0.5746 | s=20.40 ms
  Diem nghi ngo |e| &gt; 2s: [(150, 132, 50.89)]
[Vung thuong (sau khi tach GC spike)] n=8: yhat = 26.15 + 0.3240*x | r=0.9999 | R^2=0.9998 | s=0.39 ms
  Diem nghi ngo |e| &gt; 2s: []
  Du bao noi suy x = 240 (mo hinh sach): 103.91 ms
  Ngoai suy sai tai x = 400 (tu mo hinh sach): 155.75 ms vs thuc te 520 ms!
[Ca vung qua tai (50..400, phi tuyen)] n=12: yhat = -72.92 + 1.0917*x | r=0.8610 | R^2=0.7413 | s=74.24 ms
  Diem nghi ngo |e| &gt; 2s: [(400, 520, 156.24)]</div>

<h3>The interviewer will ask</h3>
<ul>
<li><strong>Q1: "Your linear regression achieved R² = 0.91 and P &lt; 0.001. Can we ship this model to predict at 3× current traffic and claim x causes y?"</strong><br>
<em>Concise answer:</em> No on both counts. High R² can still hide a curve or a single leverage outlier (Anscombe 1973), so I must inspect the residual plot first; predicting at 3× traffic is extrapolation past saturation limits; and observational regression only proves linear association, never causation without an experiment or causal design.</li>
<li><strong>Q2: "What is the difference between the standard error of estimate σ̂ and the standard error of the slope se(β̂<sub>1</sub>), and how can we shrink se(β̂<sub>1</sub>) during an experiment?"</strong><br>
<em>Concise answer:</em> σ̂ = √(SS<sub>E</sub>/(n − 2)) measures the typical vertical scatter of individual y observations around the line, whereas se(β̂<sub>1</sub>) = σ̂ / √S<sub>xx</sub> measures uncertainty in the estimated slope. We shrink se(β̂<sub>1</sub>) by collecting more data (larger n) or spreading our x test points wider (larger S<sub>xx</sub>).</li>
<li><strong>Q3: "Why does the t-test on H<sub>0</sub>: β<sub>1</sub> = 0 always give the exact same P-value as ANOVA F<sub>0</sub> and the correlation test H<sub>0</sub>: ρ = 0?"</strong><br>
<em>Concise answer:</em> Because in simple linear regression β̂<sub>1</sub> = r(s<sub>y</sub>/s<sub>x</sub>), so β<sub>1</sub> = 0 if and only if ρ = 0, and algebraically t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) while F<sub>0</sub> = MS<sub>R</sub>/MS<sub>E</sub> = t<sub>0</sub>² with F<sub>α, 1, n−2</sub> = (t<sub>α/2, n−2</sub>)².</li>
</ul>

<h3>★ Advanced / beyond the textbook (not examined in MAS291)</h3>
<p><em>Note: everything in this section is outside the MAS291 exam syllabus — read it as your bridge to real data science and ML.</em></p>
<ul>
<li><strong>Mean CI vs Prediction Interval (Montgomery 11.5–11.6):</strong> Predicting the <em>average</em> E(Y | x<sub>0</sub>) has width proportional to √(1/n + (x<sub>0</sub> − x̄)²/S<sub>xx</sub>), whereas predicting a <em>single new observation</em> Y<sub>0</sub> adds an extra "+1" under the square root — √(1 + 1/n + (x<sub>0</sub> − x̄)²/S<sub>xx</sub>) — because an individual point also carries its own random noise ε<sub>0</sub>.</li>
<li><strong>Multiple linear regression, Adjusted R², and regularization:</strong> When you add k predictors, ordinary R² never decreases even for pure junk variables; analysts use Adjusted R² and residual diagnostics. To go deeper into OLS tables and residual checks, continue to <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">Statistics &amp; Data Science 6.2 (OLS in statsmodels)</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">6.3 (Residual diagnostics)</a>; for causal inference beyond correlation, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">9.1 (Potential outcomes)</a>; for matrix OLS and Ridge/Lasso, see <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-10-1-hoi-quy-tuyen-tinh">Math for ML 10.1</a> and <a href="/courses/machine-learning/learn?lessonSlug=ml-6-1-linear-regression">Machine Learning 6.1</a>–<a href="/courses/machine-learning/learn?lessonSlug=ml-6-3-regularization">6.3</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Drill 1 (by hand, then Python):</strong> Given 5 pairs x = [1, 2, 3, 4, 5], y = [9, 13, 15, 20, 23], compute S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>, β̂<sub>1</sub>, β̂<sub>0</sub>, SS<sub>E</sub>, and R² on paper first.</li>
<li><strong>Drill 2 (by hand, then Python):</strong> Given n = 10, SS<sub>E</sub> = 32, S<sub>xx</sub> = 50, and x̄ = 6, compute σ̂², se(β̂<sub>1</sub>), and se(β̂<sub>0</sub>) without forgetting df = n − 2 = 8.</li>
<li><strong>Drill 3 (by hand, then Python):</strong> Given n = 18 and r = −0.55, run the left-tailed test H<sub>0</sub>: ρ = 0 vs H<sub>1</sub>: ρ &lt; 0 at α = 0.05 (−t<sub>0.05, 16</sub> = −1.746).</li>
<li>Save the verification script below as <code>15-thuc-hanh.py</code> and run <code>python3 15-thuc-hanh.py</code> to confirm every digit.</li>
</ol>
<p><strong>Done when:</strong> Your paper calculations match all three Python lines: Drill 1 (β̂<sub>1</sub> = 3.5, β̂<sub>0</sub> = 5.5, SS<sub>E</sub> = 1.5, R² = 0.9879), Drill 2 (σ̂² = 4.0, se(β̂<sub>1</sub>) = 0.2828, se(β̂<sub>0</sub>) = 1.8111), and Drill 3 (t<sub>0</sub> = −2.6342 &lt; −1.746, P = 0.0090 ⇒ reject H<sub>0</sub>).</p>
</div>
<pre><code class="language-python">import math
from statistics import mean
from tk import *

print("=== Thuc hanh (15-20 phut): 3 bai kiem nhanh ===")

# Drill 1: n = 5 pairs (x, y)
xs = [1, 2, 3, 4, 5]
ys = [9, 13, 15, 20, 23]
n1 = len(xs)
xb, yb = mean(xs), mean(ys)
sxx = sum((x - xb) ** 2 for x in xs)
syy = sum((y - yb) ** 2 for y in ys)
sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
b1 = sxy / sxx
b0 = yb - b1 * xb
ssr = b1 * sxy
sse = syy - ssr
r2 = ssr / syy
print("Bai 1: Sxx =", sxx, " Sxy =", sxy, " Syy =", syy, " b1 =", round(b1, 4), " b0 =", round(b0, 4),
      " SSE =", round(sse, 4), " R^2 =", round(r2, 4))

# Drill 2: n = 10, SSE = 32, Sxx = 50, xbar = 6
n2, sse2, sxx2, xb2 = 10, 32.0, 50.0, 6.0
s2 = sse2 / (n2 - 2)
se_b1 = math.sqrt(s2 / sxx2)
se_b0 = math.sqrt(s2 * (1 / n2 + (xb2 ** 2) / sxx2))
print("Bai 2: df =", n2 - 2, " sigma_hat^2 =", round(s2, 4), " se(b1) =", round(se_b1, 4), " se(b0) =", round(se_b0, 4))

# Drill 3: n = 18, r = -0.55, test H0: rho = 0 vs H1: rho &lt; 0, alpha = 0.05
n3, r3 = 18, -0.55
df3 = n3 - 2
t0_3 = r3 * math.sqrt(df3) / math.sqrt(1 - r3 ** 2)
tcrit_3 = -t_ppf(0.95, df3)
p_left_3 = t_cdf(t0_3, df3)
print("Bai 3: df =", df3, " t0 =", round(t0_3, 4), " -t_0.05,16 =", round(tcrit_3, 3), " P(1p trai) =", round(p_left_3, 4))</code></pre>
<div class="out">=== Thuc hanh (15-20 phut): 3 bai kiem nhanh ===
Bai 1: Sxx = 10  Sxy = 35  Syy = 124  b1 = 3.5  b0 = 5.5  SSE = 1.5  R^2 = 0.9879
Bai 2: df = 8  sigma_hat^2 = 4.0  se(b1) = 0.2828  se(b0) = 1.8111
Bai 3: df = 16  t0 = -2.6342  -t_0.05,16 = -1.746  P(1p trai) = 0.009</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ordinary Least Squares (OLS)</span><span class="v">Estimation method that picks β̂<sub>0</sub>, β̂<sub>1</sub> to minimize SS<sub>E</sub> = Σ(y<sub>i</sub> − ŷ<sub>i</sub>)².</span></div>
<div class="kv"><span class="k">Residual (e<sub>i</sub>)</span><span class="v">Observed minus predicted value (y<sub>i</sub> − ŷ<sub>i</sub>); always sums to 0 for OLS with an intercept.</span></div>
<div class="kv"><span class="k">Standard error of estimate (σ̂)</span><span class="v">Square root of MS<sub>E</sub> = SS<sub>E</sub> / (n − 2), measuring typical noise around the fitted line.</span></div>
<div class="kv"><span class="k">Coefficient of determination (R²)</span><span class="v">Fraction of total y-variation explained by the line: SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub> = r².</span></div>
<div class="kv"><span class="k">ANOVA F-statistic (F<sub>0</sub>)</span><span class="v">Ratio MS<sub>R</sub> / MS<sub>E</sub> testing H<sub>0</sub>: β<sub>1</sub> = 0; equals t<sub>0</sub>² identically in simple linear regression.</span></div>
<div class="kv"><span class="k">Pearson correlation (r)</span><span class="v">Dimensionless linear-strength score in [−1, +1] whose sign matches β̂<sub>1</sub>.</span></div>
<div class="kv"><span class="k">Extrapolation</span><span class="v">Predicting ŷ outside the observed x-range [x<sub>min</sub>, x<sub>max</sub>], where linearity is unverified.</span></div>
<div class="kv"><span class="k">High-leverage point</span><span class="v">An observation with an extreme x-value far from x̄ that can heavily pull the fitted slope.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Every Chapter 10 problem flows through one pipeline: S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> → β̂<sub>1</sub>, β̂<sub>0</sub> → SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> → σ̂² = SS<sub>E</sub>/(n − 2) → se, R², t<sub>0</sub>, F<sub>0</sub>, and r.</li>
<li>Degrees of freedom are always <strong>df = n − 2</strong> across σ̂², slope/intercept t-tests, ANOVA residuals, and testing H<sub>0</sub>: ρ = 0.</li>
<li>In simple linear regression, three tests are algebraically one: <strong>t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0)</strong> and <strong>F<sub>0</sub> = t<sub>0</sub>²</strong>, while <strong>R² = r²</strong> gives SS<sub>R</sub> = r² · SS<sub>T</sub>.</li>
<li>When reading Excel <code>SUMMARY OUTPUT</code>, attach the slope's sign to <code>Multiple R</code> to get r, and recompute t<sub>0</sub> = (Coeff − null) / SE whenever the null value is not zero.</li>
<li>Never trust r or R² without checking residuals: curves (y = x²), single high-leverage outliers, and confounding scale variables all fool summary numbers.</li>
<li>Next step: test your Chapter 10 mastery in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-8-quiz">Lesson 10.8 (Chapter 10 Quiz)</a>, then assemble your final Computer Project report in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Lesson A.2</a>.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 standard library — statistics</span><span class="lc-sub">Official documentation for linear_regression() and correlation() used to cross-check every hand calculation.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Authoritative engineering reference on least squares, residual plots, ANOVA regression tables, and model diagnostics.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Anscombe%27s_quartet" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Anscombe's quartet (1973)</span><span class="lc-sub">The classic four datasets with identical r, R², and fitted lines that prove why residual plots are mandatory.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">MAS291 Exam Room — practise real FE &amp; PT3 papers</span><span class="lc-sub">Drill timed Final Exam papers (Chapter 10 regression and correlation typically appear in the closing questions Q47–50).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 10 · Bài 10.7 · Lab &amp; Mốc dự án 9 (Montgomery 11.1–11.4, 11.8 · FLM buổi 51–56)</span>
<h2>Làm chủ hồi quy tuyến tính đơn &amp; tương quan từ A đến Z — tám bài tập thực chiến và Mốc dự án 9</h2>
<p class="lead">Qua các bài 10.3 đến 10.6, bạn đã học cách khớp đường bình phương tối thiểu, đo nhiễu σ̂² và độ khớp R², kiểm định hệ số góc/tung độ gốc bằng t và ANOVA F, cùng đo quan hệ tuyến tính bằng r. Bài lab này gom trọn cả chương vào một quy trình sáu bước, tám bài tập chuẩn đề thi (mọi đáp số kiểm bằng Python chạy thật) và Mốc dự án 9 của Computer Project.</p>
<p>Bài tổng hợp <strong>Montgomery &amp; Runger mục 11.1–11.4 và 11.8</strong> (kèm mục 11.5 khoảng tin cậy cho β<sub>1</sub> đọc thêm), ứng với <strong>FLM buổi 51–56 (CLO9)</strong>. Trước khi làm, bạn có thể ôn lại bốn bài dạy sâu (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-3-binh-phuong-toi-thieu">10.3 Bình phương tối thiểu</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-4-tinh-chat-uoc-luong">10.4 Tính chất ước lượng &amp; R²</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-5-kiem-dinh-hoi-quy">10.5 Kiểm định hồi quy</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-6-tuong-quan">10.6 Tương quan</a>) hoặc hai bài tóm tắt nhanh (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hoi-quy">10.1</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-suy-luan-hoi-quy">10.2</a>).</p>

<h3>0. Cách làm một bài chương 10 — sáu bước nối từ dữ liệu thô tới kết luận suy luận</h3>
<p>Mọi câu hồi quy và tương quan trong Progress Test 3 và Final Exam MAS291 đều đi vào đường ống này qua một trong bốn cửa dữ kiện (bảng cặp số thô, năm tổng có sẵn, bảng Excel <code>SUMMARY OUTPUT</code>, hoặc cho sẵn r và SS<sub>T</sub>) rồi chạy đúng sáu bước giống hệt nhau.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhận diện cửa dữ kiện</span><span class="lz-d">Xem đề cho gì: cặp (x<sub>i</sub>, y<sub>i</sub>) thô, 5 tổng (Σx, Σy, Σx², Σy², Σxy — Σ đọc là xích-ma, nghĩa là cộng hết lại), bảng Excel SUMMARY OUTPUT, hay các số tóm tắt (SS<sub>T</sub>, r, n).</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tính S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></span><span class="lz-d">Trừ đủ số hạng hiệu chỉnh (Σx)²/n, (Σx)(Σy)/n, (Σy)²/n. Soi dấu ngay: S<sub>xx</sub> &gt; 0 và S<sub>yy</sub> ≥ 0 luôn không âm; dấu của S<sub>xy</sub> chính là dấu của hệ số góc β̂<sub>1</sub> và r.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khớp β̂<sub>1</sub>, β̂<sub>0</sub> &amp; dự báo</span><span class="lz-d">Tính β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> (bê-ta một mũ) và β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄. Chỉ tin dự báo ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x trong khoảng [x<sub>min</sub>, x<sub>max</sub>]; ngoài khoảng phải cảnh báo ngoại suy.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tách SS<sub>T</sub> &amp; tính σ̂², se, R²</span><span class="lz-d">Tính SS<sub>R</sub> = β̂<sub>1</sub>S<sub>xy</sub>, SS<sub>E</sub> = S<sub>yy</sub> − SS<sub>R</sub>, σ̂² = SS<sub>E</sub> / (n − 2) (xích-ma mũ bình phương), sai số chuẩn se(β̂<sub>1</sub>), se(β̂<sub>0</sub>) và R² = SS<sub>R</sub> / SS<sub>T</sub> = r².</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm định t / ANOVA F / ρ</span><span class="lz-d">Luôn dùng bậc tự do df = n − 2. Nếu mốc kiểm định β<sub>1,0</sub> hoặc β<sub>0,0</sub> khác 0, TỰ TÍNH t<sub>0</sub> = (ước lượng − mốc) / se — tuyệt đối không chép cột t Stat của Excel!</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Kết luận &amp; rào chắn an toàn</span><span class="lz-d">Ghi rõ "bác bỏ / không bác bỏ H<sub>0</sub> ở mức α", kiểm phần dư xem có đường cong hay ngoại lai không, và không bao giờ suy ra nhân quả từ dữ liệu quan sát.</span></div></div>

<h3>Từ khoá tiếng Anh trong đề — gặp là biết ngay cần công thức nào</h3>
<table><thead><tr><th>Cụm từ tiếng Anh trong đề thi</th><th>Nghĩa tiếng Việt</th><th>Công thức / quy tắc phải dùng</th></tr></thead><tbody>
<tr><td><code>estimated regression line of y on x</code></td><td>Đường hồi quy ước lượng của y theo x</td><td>ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x, với β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> và β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄</td></tr>
<tr><td><code>slope</code> / <code>y-intercept</code></td><td>Hệ số góc / tung độ gốc (giao trục y)</td><td>Soi kỹ THỨ TỰ trong đề! Có đề ghi slope trước, intercept sau</td></tr>
<tr><td><code>residuals</code></td><td>Phần dư (giá trị thật trừ dự báo)</td><td>e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub> (không đảo thành ŷ<sub>i</sub> − y<sub>i</sub>); OLS tối thiểu hoá SS<sub>E</sub> = Σe<sub>i</sub>²</td></tr>
<tr><td><code>total corrected sum of squares</code> (SS<sub>T</sub>)</td><td>Tổng bình phương toàn phần hiệu chỉnh</td><td>SS<sub>T</sub> = S<sub>yy</sub> = SS<sub>R</sub> + SS<sub>E</sub>; biết r thì SS<sub>R</sub> = r²·SS<sub>T</sub> (nhớ BÌNH PHƯƠNG r!)</td></tr>
<tr><td><code>standard error of estimate</code> (σ̂ hay s)</td><td>Sai số chuẩn của ước lượng (độ lệch nhiễu)</td><td>σ̂ = √(SS<sub>E</sub> / (n − 2)) — chia n − 2, không chia n − 1</td></tr>
<tr><td><code>se(β̂<sub>1</sub>)</code> / <code>se(β̂<sub>0</sub>)</code></td><td>Sai số chuẩn của hệ số góc / tung độ gốc</td><td>se(β̂<sub>1</sub>) = √(σ̂² / S<sub>xx</sub>); se(β̂<sub>0</sub>) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>))</td></tr>
<tr><td><code>SUMMARY OUTPUT</code> / <code>t Stat</code></td><td>Bảng kết quả hồi quy của Excel</td><td><code>Multiple R</code> = |r| ≥ 0 (lấy dấu theo slope); <code>t Stat</code> chỉ kiểm "= 0"</td></tr>
<tr><td><code>test H<sub>0</sub>: β<sub>0</sub> = c</code> hoặc <code>H<sub>0</sub>: β<sub>1</sub> = c</code></td><td>Kiểm định mốc khác 0</td><td>t<sub>0</sub> = (Coeff − c) / SE, df = n − 2 (KHÔNG chép <code>t Stat</code>)</td></tr>
<tr><td><code>correlation coefficient r</code> / <code>test H<sub>0</sub>: ρ = 0</code></td><td>Hệ số tương quan r / kiểm định ρ (rô) = 0</td><td>r = S<sub>xy</sub> / √(S<sub>xx</sub>S<sub>yy</sub>); t<sub>0</sub> = r√(n − 2) / √(1 − r²), df = n − 2</td></tr>
<tr><td><code>predict outside the range of x</code></td><td>Ngoại suy (extrapolation) ngoài vùng đo</td><td>Thay số vẫn ra kết quả, nhưng giả định tuyến tính không còn bằng chứng ngoài [x<sub>min</sub>, x<sub>max</sub>]</td></tr>
</tbody></table>

<h3>Cây chọn công thức chương 10: đề cho kiểu dữ kiện nào thì đi nhánh đó</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cho dữ liệu thô (x<sub>i</sub>, y<sub>i</sub>) hoặc 5 tổng (Σx, Σy, Σx², Σy², Σxy)</div><div class="lz-nsub">Tính S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> bằng công thức tính nhanh (không bao giờ quên số hạng / n) → β̂<sub>1</sub>, β̂<sub>0</sub>, SS<sub>E</sub> = S<sub>yy</sub> − β̂<sub>1</sub>S<sub>xy</sub>, r, R².</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cho sẵn thống kê tóm tắt (n, SS<sub>E</sub>, x̄, S<sub>xx</sub> hoặc σ̂)</div><div class="lz-nsub">Đi thẳng tới σ̂² = SS<sub>E</sub> / (n − 2), rồi se(β̂<sub>1</sub>) = σ̂ / √S<sub>xx</sub> hoặc se(β̂<sub>0</sub>) = σ̂ · √(1/n + x̄² / S<sub>xx</sub>). Nhớ bình phương x̄!</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cho SS<sub>T</sub> và hệ số tương quan r (hoặc R²)</div><div class="lz-nsub">Trong hồi quy tuyến tính đơn R² = r², nên SS<sub>R</sub> = r² · SS<sub>T</sub> và SS<sub>E</sub> = (1 − r²) · SS<sub>T</sub>. Không bao giờ lấy |r| · SS<sub>T</sub> mà quên bình phương.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bảng Excel SUMMARY OUTPUT (khuyết ô hoặc kiểm định mốc ≠ 0)</div><div class="lz-nsub">Khôi phục ô khuyết qua df<sub>E</sub> = n − 2, SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>, MS = SS / df, F = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>slope</sub>². Tự tính lại t<sub>0</sub> khi mốc giả thuyết ≠ 0.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cho n và r, hỏi kiểm định H<sub>0</sub>: ρ = 0 hoặc giá trị tới hạn</div><div class="lz-nsub">Dùng t<sub>0</sub> = r√(n − 2) / √(1 − r²) với df = n − 2. Soi kỹ một phía (α) hay hai phía (α/2) trước khi tra bảng t.</div></div></div></div>

<h3>Bảng công thức cả chương 10 — mọi công thức kèm điều kiện dùng</h3>
<div class="formula"><span class="lbl">11.2 — Bình phương tối thiểu &amp; tổng hiệu chỉnh (n ≥ 3, S<sub>xx</sub> &gt; 0)</span>S<sub>xx</sub> = Σx<sub>i</sub>² − (Σx<sub>i</sub>)² / n &nbsp;·&nbsp; S<sub>yy</sub> = Σy<sub>i</sub>² − (Σy<sub>i</sub>)² / n &nbsp;·&nbsp; S<sub>xy</sub> = Σx<sub>i</sub>y<sub>i</sub> − (Σx<sub>i</sub>)(Σy<sub>i</sub>) / n<br>β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> &nbsp;·&nbsp; β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄ &nbsp;·&nbsp; ŷ<sub>i</sub> = β̂<sub>0</sub> + β̂<sub>1</sub>x<sub>i</sub> &nbsp;·&nbsp; e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub></div>
<div class="formula"><span class="lbl">11.3 — Ước lượng phương sai nhiễu, sai số chuẩn &amp; R² (nhiễu ε<sub>i</sub> độc lập, trung bình 0, phương sai đều σ²)</span>SS<sub>T</sub> = S<sub>yy</sub> = SS<sub>R</sub> + SS<sub>E</sub> &nbsp;·&nbsp; SS<sub>R</sub> = β̂<sub>1</sub>S<sub>xy</sub> &nbsp;·&nbsp; SS<sub>E</sub> = S<sub>yy</sub> − β̂<sub>1</sub>S<sub>xy</sub> &nbsp;·&nbsp; R² = SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub><br>σ̂² = MS<sub>E</sub> = SS<sub>E</sub> / (n − 2) &nbsp;·&nbsp; se(β̂<sub>1</sub>) = √(σ̂² / S<sub>xx</sub>) &nbsp;·&nbsp; se(β̂<sub>0</sub>) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>))</div>
<div class="formula"><span class="lbl">11.4 (+ 11.5 đọc thêm) — Kiểm định giả thuyết, ANOVA F &amp; KTC (nhiễu chuẩn ε<sub>i</sub> ~ N(0, σ²), df = n − 2)</span>t<sub>0</sub> = (β̂<sub>1</sub> − β<sub>1,0</sub>) / se(β̂<sub>1</sub>) &nbsp;·&nbsp; t<sub>0</sub> = (β̂<sub>0</sub> − β<sub>0,0</sub>) / se(β̂<sub>0</sub>) &nbsp;·&nbsp; F<sub>0</sub> = MS<sub>R</sub> / MS<sub>E</sub> = t<sub>0</sub>(β<sub>1</sub> = 0)²<br>KTC 100(1 − α)% cho β<sub>1</sub> (11.5 đọc thêm): β̂<sub>1</sub> ± t<sub>α/2, n−2</sub> · se(β̂<sub>1</sub>)</div>
<div class="formula"><span class="lbl">11.8 — Tương quan Pearson &amp; kiểm định H<sub>0</sub>: ρ = 0 ((X, Y) chuẩn hai chiều cho suy luận, df = n − 2)</span>r = S<sub>xy</sub> / √(S<sub>xx</sub> · S<sub>yy</sub>) ∈ [−1, +1] &nbsp;·&nbsp; R² = r² &nbsp;·&nbsp; β̂<sub>1</sub> = r · (s<sub>y</sub> / s<sub>x</sub>)<br>t<sub>0</sub> = r · √(n − 2) / √(1 − r²) &nbsp;(= bằng hệt t<sub>0</sub> khi kiểm định H<sub>0</sub>: β<sub>1</sub> = 0)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn cách mất điểm nhanh nhất ở Chương 10.</strong> (1) Dùng nhầm <strong>df = n − 1</strong> thay vì <strong>df = n − 2</strong> khi tính σ̂², kiểm định t hoặc tra bảng t — vì ta đã ước lượng <em>hai</em> tham số (β̂<sub>0</sub> và β̂<sub>1</sub>) nên mất 2 bậc tự do. (2) Nhân SS<sub>T</sub> với r thay vì <strong>r²</strong> để tính SS<sub>R</sub>. (3) Chép nguyên cột <code>t Stat</code> của Excel khi đề kiểm định mốc <em>khác 0</em> như H<sub>0</sub>: β<sub>0</sub> = 46 hay H<sub>0</sub>: β<sub>1</sub> = 5.0. (4) Quên rằng <code>Multiple R</code> của Excel luôn <strong>không âm</strong> (|r|) — nếu hệ số góc âm thì r phải mang dấu âm!</p></div>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<table><thead><tr><th>Bài</th><th>Kỹ năng cốt lõi được luyện</th><th>Montgomery &amp; Bài dạy</th><th>Độ khó</th><th>Bẫy chính cần né</th></tr></thead><tbody>
<tr><td>1</td><td>Đơn vị, mục tiêu OLS, phần dư, df = n − 2, r = ±1/0, SS<sub>R</sub> = r²SS<sub>T</sub></td><td>11.1–11.3, 11.8 · 10.3–10.6</td><td>Khởi động</td><td>Quên bình phương r; nhầm df = n − 1</td></tr>
<tr><td>2</td><td>Tính tay từ dữ liệu thô, dự báo, ngoại suy, tự kiểm Σe<sub>i</sub> = 0 &amp; Σx<sub>i</sub>e<sub>i</sub> = 0</td><td>11.2 · 10.3</td><td>Cơ bản</td><td>Ngoại suy xa ngoài x<sub>max</sub>; đảo dấu e<sub>i</sub> = ŷ − y</td></tr>
<tr><td>3</td><td>Từ 5 tổng có sẵn (hệ số góc âm), σ̂², se(β̂<sub>1</sub>), se(β̂<sub>0</sub>), R²</td><td>11.2–11.3 · 10.3, 10.4</td><td>Cơ bản</td><td>Quên chia n; quên bình phương x̄ trong se(β̂<sub>0</sub>)</td></tr>
<tr><td>4</td><td>Kiểm định t hai phía &amp; một phía (β<sub>1,0</sub> = 0 và 5.0), ANOVA F<sub>0</sub> = t<sub>0</sub>², KTC 95%</td><td>11.4 (+ 11.5) · 10.5</td><td>Trung bình</td><td>Nhầm cột t một phía với hai phía</td></tr>
<tr><td>5</td><td>Giải mã bảng Excel SUMMARY OUTPUT khuyết ô &amp; kiểm định mốc ≠ 0 cho β<sub>0</sub>, β<sub>1</sub></td><td>11.3–11.4 · 10.4, 10.5</td><td>Chuẩn đề</td><td>Chép <code>t Stat</code> khi mốc ≠ 0; quên dấu âm của r</td></tr>
<tr><td>6</td><td>Tính tay Pearson r, bất biến đơn vị, kiểm định H<sub>0</sub>: ρ = 0, đẳng thức t<sub>0</sub>(ρ) = t<sub>0</sub>(β<sub>1</sub>)</td><td>11.8 · 10.6</td><td>Chuẩn đề</td><td>Nhầm df = n − 1 khi tra bảng; làm tròn sớm gần |r| ≈ 1</td></tr>
<tr><td>7</td><td>Ba phản ví dụ số: parabol y = x² + 2, điểm đòn bẩy ngoại lai, biến ẩn lưu lượng</td><td>11.1, 11.8 · 10.3, 10.6</td><td>Tổng hợp</td><td>Kết luận r = 0 ⇒ độc lập hoặc r cao ⇒ nhân quả</td></tr>
<tr><td>8</td><td>Đề tiếng Anh dài chuẩn FE tích hợp đủ cả 4 bài 10.3–10.6</td><td>11.2–11.4, 11.8 · 10.3–10.6</td><td>Ngang FE</td><td>Đọc lướt đề tiếng Anh &amp; nối xuyên suốt 4 câu</td></tr>
</tbody></table>

<h3>2. Mã khởi đầu: bộ đồ nghề chương 10 bằng Python thuần</h3>
<p>Chép tệp <code>tk.py</code> của khoá vào thư mục làm việc, lưu đoạn mã dưới đây thành <code>01-khoi-dau.py</code>, rồi chạy <code>python3 01-khoi-dau.py</code> (Mac/Linux) hoặc <code>py 01-khoi-dau.py</code> (Windows). Luôn tính tay trên giấy <strong>trước</strong>, sau đó mới gọi bộ đồ nghề này để kiểm từng bước trung gian.</p>
<pre><code class="language-python">import math
from statistics import mean, linear_regression, correlation
from tk import *


def ols_from_pairs(xs, ys):
    n = len(xs)
    xb, yb = mean(xs), mean(ys)
    sxx = sum((x - xb) ** 2 for x in xs)
    syy = sum((y - yb) ** 2 for y in ys)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    return _ols_summary(n, xb, yb, sxx, syy, sxy)


def ols_from_sums(n, sx, sy, sxx_raw, syy_raw, sxy_raw):
    xb, yb = sx / n, sy / n
    sxx = sxx_raw - (sx ** 2) / n
    syy = syy_raw - (sy ** 2) / n
    sxy = sxy_raw - (sx * sy) / n
    return _ols_summary(n, xb, yb, sxx, syy, sxy)


def _ols_summary(n, xb, yb, sxx, syy, sxy):
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    ssr = b1 * sxy
    sse = syy - ssr
    df = n - 2
    s2 = sse / df
    s = math.sqrt(s2)
    se_b1 = math.sqrt(s2 / sxx)
    se_b0 = math.sqrt(s2 * (1 / n + (xb ** 2) / sxx))
    r2 = ssr / syy if syy &gt; 0 else 0.0
    r = sxy / math.sqrt(sxx * syy) if syy &gt; 0 else 0.0
    t_b1 = b1 / se_b1 if se_b1 &gt; 0 else 0.0
    p_b1 = 2 * (1 - t_cdf(abs(t_b1), df))
    f0 = ssr / s2 if s2 &gt; 0 else 0.0
    return {
        "n": n, "xb": xb, "yb": yb, "sxx": sxx, "syy": syy, "sxy": sxy,
        "b1": b1, "b0": b0, "ssr": ssr, "sse": sse, "sst": syy, "df": df,
        "s2": s2, "s": s, "se_b1": se_b1, "se_b0": se_b0,
        "r2": r2, "r": r, "t_b1": t_b1, "p_b1": p_b1, "f0": f0,
    }


def corr_test(r, n):
    df = n - 2
    t0 = r * math.sqrt(df) / math.sqrt(1 - r ** 2)
    p_two = 2 * (1 - t_cdf(abs(t0), df))
    return t0, df, p_two


if __name__ == "__main__":
    xs = [1, 2, 3, 4, 5, 6]
    ys = [12, 17, 20, 26, 29, 34]
    res = ols_from_pairs(xs, ys)
    lr = linear_regression(xs, ys)
    r_std = correlation(xs, ys)
    t_r, df_r, p_r = corr_test(res["r"], res["n"])

    print("=== Demo bo do nghe Chuong 10 (n = 6) ===")
    print("Sxx =", round(res["sxx"], 4), " Sxy =", round(res["sxy"], 4), " Syy =", round(res["syy"], 4))
    print("b1 =", round(res["b1"], 4), " b0 =", round(res["b0"], 4), " | stdlib:", round(lr.slope, 4), round(lr.intercept, 4))
    print("SSE =", round(res["sse"], 4), " s^2 =", round(res["s2"], 4), " s =", round(res["s"], 4))
    print("se(b1) =", round(res["se_b1"], 4), " se(b0) =", round(res["se_b0"], 4))
    print("R^2 =", round(res["r2"], 4), " r =", round(res["r"], 4), " | stdlib r =", round(r_std, 4))
    print("t0(b1=0) =", round(res["t_b1"], 4), " t0(rho=0) =", round(t_r, 4), " F0 =", round(res["f0"], 4), " t0^2 =", round(res["t_b1"] ** 2, 4))
    print("df =", res["df"], " P-value (2-sided) =", round(res["p_b1"], 6))</code></pre>
<div class="out">=== Demo bo do nghe Chuong 10 (n = 6) ===
Sxx = 17.5  Sxy = 76.0  Syy = 332
b1 = 4.3429  b0 = 7.8  | stdlib: 4.3429 7.8
SSE = 1.9429  s^2 = 0.4857  s = 0.6969
se(b1) = 0.1666  se(b0) = 0.6488
R^2 = 0.9941  r = 0.9971  | stdlib r = 0.9971
t0(b1=0) = 26.0678  t0(rho=0) = 26.0678  F0 = 679.5294  t0^2 = 679.5294
df = 4  P-value (2-sided) = 1.3e-05</div>

<h3>3. Tám bài tập</h3>
<p>Tự giải cả tám bài trên giấy trước khi kéo xuống xem Lời giải tham khảo. Toàn bộ bộ số liệu bên dưới đều là ví dụ mới thiết kế sát dạng đề thi thật MAS291 (không chép nguyên câu đề thật).</p>

<h3>Bài 1 — Khái niệm, giả định và các đẳng thức nhanh (Montgomery 11.1–11.3, 11.8 · xem bài 10.3–10.6)</h3>
<p>Trả lời ngắn gọn và nêu đúng lý do cho từng câu hỏi chẩn đoán sau:</p>
<ol>
<li>Trong hồi quy tuyến tính đơn, nếu biến độc lập x đo bằng <em>mili-giây</em> thì biến phụ thuộc y bắt buộc phải có đơn vị gì?</li>
<li>Phương pháp bình phương tối thiểu (least squares) tối thiểu hoá tổng bình phương nào: SS<sub>T</sub>, SS<sub>R</sub> hay SS<sub>E</sub>? Viết công thức của nó theo y<sub>i</sub> và ŷ<sub>i</sub>.</li>
<li>Định nghĩa <em>phần dư</em> (residual) e<sub>i</sub> và giải thích trong một câu hệ số góc β̂<sub>1</sub> đo đại lượng gì.</li>
<li>Dưới mô hình nhiễu chuẩn tiêu chuẩn, β̂<sub>0</sub> có phải ước lượng không chệch (unbiased estimator) của β<sub>0</sub> không? Phân phối chính xác và số bậc tự do của (β̂<sub>0</sub> − β<sub>0</sub>) / se(β̂<sub>0</sub>) là gì?</li>
<li>So sánh hai bộ dữ liệu: Bộ A có r = −1.0 và Bộ B có r = 0.0. Bộ A có nghĩa là mọi điểm nằm trên một đường nằm ngang không? Bộ B có đảm bảo X và Y hoàn toàn không liên hệ gì với nhau không?</li>
<li>Giả sử một phân tích hồi quy tuyến tính đơn cho tổng bình phương toàn phần hiệu chỉnh SS<sub>T</sub> = 240,000 và hệ số tương quan mẫu r = −0.85. Tính R², tổng bình phương hồi quy SS<sub>R</sub> và tổng bình phương sai số SS<sub>E</sub>.</li>
</ol>

<h3>Bài 2 — Tính tay đường hồi quy từ dữ liệu thô, phần dư và cảnh báo ngoại suy (Montgomery 11.2 · xem bài 10.3)</h3>
<p>Một sinh viên Kỹ thuật phần mềm chạy load test (số giả định) một endpoint API Node.js ở n = 6 mức tải x (chục người dùng đồng thời) và đo độ trễ p95 là y (ms):</p>
<table><thead><tr><th>Lần đo i</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr></thead><tbody>
<tr><td>Người dùng đồng thời x<sub>i</sub> (×10)</td><td>1</td><td>4</td><td>5</td><td>7</td><td>8</td><td>11</td></tr>
<tr><td>Độ trễ p95 y<sub>i</sub> (ms)</td><td>39</td><td>64</td><td>72</td><td>86</td><td>96</td><td>123</td></tr>
</tbody></table>
<ol>
<li>Tính Σx<sub>i</sub>, Σy<sub>i</sub>, Σx<sub>i</sub>², Σy<sub>i</sub>², Σx<sub>i</sub>y<sub>i</sub>, rồi suy ra S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>.</li>
<li>Tìm ước lượng bình phương tối thiểu β̂<sub>1</sub>, β̂<sub>0</sub> và viết phương trình đường hồi quy khớp ŷ.</li>
<li>Dự báo độ trễ p95 tại x = 6 (60 người dùng) và tại x = 25 (250 người dùng). Con số nào là nội suy an toàn, con số nào là ngoại suy nguy hiểm? Vì sao?</li>
<li>Tính đủ 6 giá trị khớp ŷ<sub>i</sub> và phần dư e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>. Tự kiểm trực tiếp Σe<sub>i</sub> = 0, Σx<sub>i</sub>e<sub>i</sub> = 0 và Σe<sub>i</sub>² = S<sub>yy</sub> − β̂<sub>1</sub>S<sub>xy</sub>.</li>
</ol>

<h3>Bài 3 — Từ năm tổng có sẵn tới σ̂², se(β̂<sub>1</sub>), se(β̂<sub>0</sub>) và R² (Montgomery 11.2–11.3 · xem bài 10.3, 10.4)</h3>
<p>Trong một khảo sát giả định trên n = 10 sinh viên ôn thi lập trình, x là số giờ lướt video ngắn mỗi ngày trong tuần thi và y là điểm bài kiểm tra (thang 100). Đề cho sẵn năm tổng:</p>
<p>Σx<sub>i</sub> = 50, &nbsp; Σy<sub>i</sub> = 680, &nbsp; Σx<sub>i</sub>² = 310, &nbsp; Σy<sub>i</sub>² = 48,320, &nbsp; Σx<sub>i</sub>y<sub>i</sub> = 3,070.</p>
<ol>
<li>Tính S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> và tìm đường hồi quy ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x. Giải thích ý nghĩa dấu của β̂<sub>1</sub>.</li>
<li>Tính SS<sub>R</sub>, SS<sub>E</sub>, ước lượng không chệch phương sai nhiễu σ̂² và sai số chuẩn của ước lượng σ̂ (ghi rõ số bậc tự do).</li>
<li>Tính sai số chuẩn ước lượng se(β̂<sub>1</sub>) và se(β̂<sub>0</sub>).</li>
<li>Tính R² và r (nhớ giữ đúng dấu), rồi diễn giải R² bằng một câu tiếng Việt dễ hiểu.</li>
</ol>

<h3>Bài 4 — Kiểm định hệ số góc β<sub>1</sub>, bảng ANOVA F<sub>0</sub> = t<sub>0</sub>² và KTC 95% (Montgomery 11.4, 11.5 đọc thêm · xem bài 10.5)</h3>
<p>Một nhóm kỹ sư dữ liệu chạy n = 14 tác vụ ETL theo lô (số giả định), ghi lại dung lượng dữ liệu đầu vào x (GB) và thời gian chạy y (giây). Thống kê tóm tắt:</p>
<p>n = 14, &nbsp; x̄ = 12, &nbsp; ȳ = 85, &nbsp; S<sub>xx</sub> = 180, &nbsp; S<sub>xy</sub> = 990, &nbsp; S<sub>yy</sub> = 5,697.</p>
<ol>
<li>Tính β̂<sub>1</sub>, β̂<sub>0</sub>, SS<sub>R</sub>, SS<sub>E</sub>, σ̂² và se(β̂<sub>1</sub>).</li>
<li>Kiểm định ý nghĩa hồi quy H<sub>0</sub>: β<sub>1</sub> = 0 đối đầu H<sub>1</sub>: β<sub>1</sub> ≠ 0 ở mức α = 0.05 (cho t<sub>0.025, 12</sub> = 2.179).</li>
<li>Lập bảng ANOVA đầy đủ (Nguồn, df, SS, MS, F<sub>0</sub>) và kiểm tra đẳng thức F<sub>0</sub> = t<sub>0</sub>².</li>
<li>Cam kết SLA của nhóm quy định thời gian chạy không được tăng nhanh hơn 5.0 giây mỗi GB. Kiểm định H<sub>0</sub>: β<sub>1</sub> = 5.0 đối đầu H<sub>1</sub>: β<sub>1</sub> &gt; 5.0 ở mức α = 0.05 (cho t<sub>0.05, 12</sub> = 1.782). So sánh kết luận này với câu (2).</li>
<li><em>(Đọc thêm, Montgomery 11.5)</em> Dựng khoảng tin cậy 95% hai phía cho β<sub>1</sub> và kiểm đối ngẫu với câu (2).</li>
</ol>

<h3>Bài 5 — Giải mã bảng Excel SUMMARY OUTPUT khuyết ô và kiểm định mốc khác 0 (Montgomery 11.3–11.4 · xem bài 10.4, 10.5)</h3>
<p>Một kỹ sư hồi quy thời gian phản hồi microservice y (ms) theo dung lượng bộ nhớ đệm cache x (GB) trên n = 12 cấu hình (số giả định). Sáu ô <code>[A]</code>–<code>[F]</code> trong bảng <code>SUMMARY OUTPUT</code> của Excel bị xoá trống:</p>
<table><thead><tr><th>Regression Statistics</th><th>Giá trị</th><th>ANOVA</th><th>df</th><th>SS</th><th>MS</th><th>F</th></tr></thead><tbody>
<tr><td>Multiple R</td><td>0.816497</td><td>Regression</td><td>1</td><td><strong>[C]</strong></td><td>90.0000</td><td><strong>[E]</strong></td></tr>
<tr><td>R Square</td><td><strong>[A]</strong></td><td>Residual</td><td><strong>[B]</strong></td><td>45.0000</td><td><strong>[D]</strong></td><td>—</td></tr>
<tr><td>Standard Error</td><td>2.121320</td><td>Total</td><td>11</td><td>135.0000</td><td>—</td><td>—</td></tr>
<tr><td>Observations</td><td>12</td><td>—</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>
</tbody></table>
<table><thead><tr><th>Bảng Coefficients</th><th>Coefficients</th><th>Standard Error</th><th>t Stat</th></tr></thead><tbody>
<tr><td>Intercept</td><td>55.0000</td><td>3.409545</td><td>16.1312</td></tr>
<tr><td>Cache Size (X Variable 1)</td><td>−0.7500</td><td>0.167705</td><td><strong>[F]</strong></td></tr>
</tbody></table>
<ol>
<li>Khôi phục cả sáu ô khuyết <code>[A]</code>, <code>[B]</code>, <code>[C]</code>, <code>[D]</code>, <code>[E]</code> và <code>[F]</code>, rồi kiểm tra <code>[E] = [F]²</code>.</li>
<li>Hệ số tương quan mẫu r (có dấu) bằng bao nhiêu? Vì sao chép thẳng <code>Multiple R</code> sẽ bị sai?</li>
<li>Kiểm định H<sub>0</sub>: β<sub>0</sub> = 46 đối đầu H<sub>1</sub>: β<sub>0</sub> ≠ 46 ở mức α = 0.05 (cho t<sub>0.025, 10</sub> = 2.228).</li>
<li>Kiểm định H<sub>0</sub>: β<sub>1</sub> = −0.50 đối đầu H<sub>1</sub>: β<sub>1</sub> &lt; −0.50 ở mức α = 0.05 (cho t<sub>0.05, 10</sub> = 1.812).</li>
</ol>

<h3>Bài 6 — Tính tay tương quan r, bất biến đơn vị và kiểm định H<sub>0</sub>: ρ = 0 (Montgomery 11.8 · xem bài 10.6)</h3>
<p><strong>Phần A.</strong> Trên n = 7 buổi luyện lập trình (số giả định), x là thời lượng luyện (giờ) và y là điểm chấm unit-test tự động (thang 100):</p>
<table><thead><tr><th>Buổi i</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th></tr></thead><tbody>
<tr><td>Số giờ x<sub>i</sub></td><td>1</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>9</td></tr>
<tr><td>Điểm test y<sub>i</sub></td><td>52</td><td>62</td><td>68</td><td>70</td><td>78</td><td>82</td><td>92</td></tr>
</tbody></table>
<ol>
<li>Tính S<sub>xx</sub>, S<sub>yy</sub>, S<sub>xy</sub> và hệ số tương quan Pearson r.</li>
<li>Nếu đổi x từ giờ sang phút (x' = 60x) và quy đổi điểm y về thang 10 (y' = y / 10) thì r đổi thế nào? Còn hệ số góc β̂<sub>1</sub> đổi thế nào?</li>
<li>Kiểm định H<sub>0</sub>: ρ = 0 đối đầu H<sub>1</sub>: ρ ≠ 0 ở mức α = 0.05 (cho t<sub>0.025, 5</sub> = 2.571) và đối chiếu t<sub>0</sub>(ρ = 0) với t<sub>0</sub>(β<sub>1</sub> = 0) từ công thức hệ số góc.</li>
</ol>
<p><strong>Phần B.</strong> Trong một nghiên cứu cơ khí trên n = 22 mối hàn điểm, hệ số tương quan mẫu giữa đường kính mối hàn và độ bền cắt là r = 0.48.</p>
<ol>
<li>Kiểm định H<sub>0</sub>: ρ = 0 đối đầu H<sub>1</sub>: ρ &gt; 0 ở mức α = 0.01 (cho t<sub>0.01, 20</sub> = 2.528, t<sub>0.01, 21</sub> = 2.518).</li>
<li>Nếu thay bằng kiểm định hai phía H<sub>0</sub>: ρ = 0 đối đầu H<sub>1</sub>: ρ ≠ 0 ở mức α = 0.02 thì hai giá trị tới hạn chính xác là bao nhiêu?</li>
</ol>

<h3>Bài 7 — Ba phản ví dụ số lật tẩy ba bẫy lớn của tương quan (Montgomery 11.1, 11.8 · xem bài 10.3, 10.6)</h3>
<p>Tính r và P-value hai phía cho H<sub>0</sub>: ρ = 0 ở từng tình huống nhỏ (đều là số giả định) rồi rút ra bài học trong một câu:</p>
<ol>
<li><strong>(a) Đường cong phi tuyến chính xác:</strong> x = [−3, −2, −1, 0, 1, 2, 3], y = x² + 2 = [11, 6, 3, 2, 3, 6, 11].</li>
<li><strong>(b) Một điểm đòn bẩy ngoại lai (high-leverage outlier):</strong> bắt đầu bằng 6 điểm nhiễu phẳng x = [1, 2, 3, 4, 5, 6], y = [10, 11, 9, 10, 11, 9]; sau đó thêm đúng một điểm cực trị (20, 45). So sánh r và P trước vs sau.</li>
<li><strong>(c) Biến ẩn gây nhiễu (confounder):</strong> qua 8 tháng, tổng lưu lượng web tăng từ 10 nghìn lên 65 nghìn lượt (<code>[10, 15, 20, 28, 35, 44, 52, 65]</code> nghìn), số người bật Dark Mode thô là <code>[3100, 4620, 6100, 8680, 10550, 13400, 15800, 19600]</code>, còn số lỗi 5xx thô là <code>[21, 28, 42, 53, 72, 85, 106, 128]</code>. So sánh r trên số đếm thô với r sau khi chia cho tổng lưu lượng.</li>
</ol>

<h3>Bài 8 — Đề tiếng Anh dài kiểu Final Exam tích hợp trọn Chương 10 (Montgomery 11.2–11.4, 11.8 · xem bài 10.3–10.6)</h3>
<p><em>Đọc đề gốc tiếng Anh như trong phòng thi FE (từ khoá đã được tổng hợp ở mục 0):</em></p>
<p><strong>Cloud Infrastructure Telemetry Study.</strong> A cloud systems engineer collects telemetry from a random sample of n = 16 application servers operating under normal load (active connections ranging from 40 to 200). Let x denote the number of active TCP connections and y denote the observed CPU utilization (%). The summary sums are:</p>
<p>Σx<sub>i</sub> = 1,920, &nbsp; Σy<sub>i</sub> = 960, &nbsp; Σx<sub>i</sub>² = 262,400, &nbsp; Σy<sub>i</sub>² = 62,846, &nbsp; Σx<sub>i</sub>y<sub>i</sub> = 128,000.</p>
<p>Assume the standard simple linear regression assumptions hold. Given critical values: t<sub>0.05, 14</sub> = 1.761, t<sub>0.025, 14</sub> = 2.145, t<sub>0.005, 14</sub> = 2.977.</p>
<ol>
<li><strong>(a)</strong> Tìm đường hồi quy bình phương tối thiểu của tải CPU (y) theo số kết nối đang hoạt động (x). Dự báo mức tải CPU kỳ vọng tại x = 140 kết nối và tại x = 400 kết nối; giải thích vì sao một số đáng tin còn một số vô lý về mặt vật lý.</li>
<li><strong>(b)</strong> Tính SS<sub>R</sub>, SS<sub>E</sub>, σ̂², σ̂, se(β̂<sub>1</sub>), se(β̂<sub>0</sub>) và hệ số xác định R².</li>
<li><strong>(c)</strong> Quy chuẩn dung lượng phát cảnh báo nếu mỗi kết nối tăng thêm làm CPU tăng quá 0.35 điểm phần trăm. Kiểm định H<sub>0</sub>: β<sub>1</sub> = 0.35 đối đầu H<sub>1</sub>: β<sub>1</sub> &gt; 0.35 ở mức α = 0.05. Đồng thời lập bảng ANOVA cho H<sub>0</sub>: β<sub>1</sub> = 0 và kiểm tra F<sub>0</sub> = t<sub>0</sub>(β<sub>1</sub> = 0)².</li>
<li><strong>(d)</strong> Tính hệ số tương quan Pearson r, kiểm định H<sub>0</sub>: ρ = 0 đối đầu H<sub>1</sub>: ρ ≠ 0 ở mức α = 0.01, và kiểm tra t<sub>0</sub>(ρ = 0)² bằng đúng F<sub>0</sub> trong bảng ANOVA ở câu (c).</li>
</ol>

<h3>Gợi ý — ba bậc, thử trước rồi mới mở</h3>
<p>Hãy tự giải trên giấy trước. Kẹt mới nhìn Bậc 1, rồi Bậc 2, rồi Bậc 3.</p>
<table><thead><tr><th>Bài</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công cụ</th><th>Bậc 3 — sát lời giải</th></tr></thead><tbody>
<tr><td>1</td><td>Soi kỹ định nghĩa; cảnh giác df và phép bình phương r</td><td>SS<sub>E</sub> = Σ(y − ŷ)²; (β̂<sub>0</sub> − β<sub>0</sub>)/se(β̂<sub>0</sub>) ~ t<sub>n−2</sub>; SS<sub>R</sub> = r²SS<sub>T</sub></td><td>(a) đơn vị bất kỳ; (d) không chệch, t<sub>n−2</sub>; (f) R² = 0.7225, SS<sub>R</sub> = 173,400</td></tr>
<tr><td>2</td><td>Tính 5 tổng trước; x̄ và ȳ đều là số nguyên tròn</td><td>S<sub>xx</sub> = 276 − 36²/6; β̂<sub>1</sub> = S<sub>xy</sub>/S<sub>xx</sub>; so x = 25 với [1, 11]</td><td>S<sub>xx</sub> = 60, S<sub>xy</sub> = 498, β̂<sub>1</sub> = 8.3, β̂<sub>0</sub> = 30.2, SS<sub>E</sub> = 8.6</td></tr>
<tr><td>3</td><td>Tính nhanh S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>; giữ kỹ dấu âm của S<sub>xy</sub></td><td>df = 10 − 2 = 8; se(β̂<sub>0</sub>) = √(σ̂²(1/10 + 5²/60))</td><td>S<sub>xx</sub> = 60, S<sub>xy</sub> = −330, β̂<sub>1</sub> = −5.5, σ̂² = 33.125, R² = 0.8726</td></tr>
<tr><td>4</td><td>Đề cho thẳng S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> — không cần bước tính nhanh</td><td>t<sub>0</sub>(0) = β̂<sub>1</sub>/se(β̂<sub>1</sub>); t<sub>0</sub>(5) = (β̂<sub>1</sub> − 5)/se(β̂<sub>1</sub>); F<sub>0</sub> = MS<sub>R</sub>/MS<sub>E</sub></td><td>β̂<sub>1</sub> = 5.5, MS<sub>E</sub> = 21.0, se(β̂<sub>1</sub>) = 0.3416, t<sub>0</sub>(5) = 1.4639</td></tr>
<tr><td>5</td><td>Điền bảng ANOVA từ df<sub>Tot</sub> = 11 và SS<sub>Tot</sub> = 135 trước</td><td>R² = (Multiple R)²; MS<sub>E</sub> = SS<sub>E</sub>/df<sub>E</sub>; tự tính lại t<sub>0</sub> khi mốc ≠ 0</td><td>[A] 0.6667, [B] 10, [C] 90, [D] 4.5, [E] 20, [F] −4.4721; r = −0.8165</td></tr>
<tr><td>6</td><td>Phần A: x̄ = 5, ȳ = 72 tròn! Phần B: df = 22 − 2 = 20</td><td>r không đơn vị; t<sub>0</sub> = r√(n − 2)/√(1 − r²)</td><td>Phần A: S<sub>xx</sub> = 42, S<sub>xy</sub> = 210, S<sub>yy</sub> = 1056, r = 0.9972; Phần B: t<sub>0</sub> = 2.4469</td></tr>
<tr><td>7</td><td>x đối xứng quanh 0 nên Σx<sub>i</sub>y<sub>i</sub> = 0 ở (a); chia lưu lượng ở (c)</td><td>Dùng <code>correlation()</code> và t<sub>0</sub> = r√(n − 2)/√(1 − r²)</td><td>(a) r = 0; (b) r nhảy −0.239 → +0.9588; (c) r tụt 0.9977 → −0.2357</td></tr>
<tr><td>8</td><td>Nối liền mạch (a)–(d), dùng lại S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub></td><td>x̄ = 120, ȳ = 60, df = 14, σ̂ = 3.0 tròn!</td><td>β̂<sub>1</sub> = 0.40, β̂<sub>0</sub> = 12, SS<sub>E</sub> = 126, t<sub>0</sub>(0.35) = 2.9814, F<sub>0</sub> = 568.8889</td></tr>
</tbody></table>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo syllabus MAS291, phần làm ở nhà chiếm tối đa 50% điểm và phần trình bày/giải bài trên lớp chiếm tối thiểu 50%. Bảng dưới là thang tự chấm cho bộ bài tập chương 10.</p>
<table><thead><tr><th>Tiêu chí</th><th>Chi tiết</th><th>Điểm</th></tr></thead><tbody>
<tr><td><strong>Ở nhà</strong> — đáp số 8 bài tập</td><td>0.5 điểm/bài: tính chuẩn S<sub>xx</sub>/S<sub>xy</sub>/S<sub>yy</sub>, đúng df = n − 2, giữ đúng dấu (kể cả r từ Excel), làm tròn 4 chữ số sạch</td><td>4.0</td></tr>
<tr><td><strong>Ở nhà</strong> — tự kiểm &amp; Python đối chiếu</td><td>kiểm đủ đẳng thức (Σe<sub>i</sub> = 0, F<sub>0</sub> = t<sub>0</sub>²), cảnh báo ngoại suy, mã Python khớp mọi phép tính tay</td><td>1.0</td></tr>
<tr><td><strong>Trên lớp</strong> — giải một bài bốc thăm lên bảng</td><td>chỉ ra từ khoá tiếng Anh (0.5), chọn đúng công thức không nhầm df = n − 1 hay chép <code>t Stat</code> (1.0), tính đúng từng bước (1.0)</td><td>2.5</td></tr>
<tr><td><strong>Trên lớp</strong> — diễn giải bằng lời &amp; rào chắn</td><td>đọc slope/R² theo đúng đơn vị bài toán, viết đúng câu bác bỏ/không bác bỏ H<sub>0</sub>, tránh ngoại suy và quy nhân quả</td><td>1.0</td></tr>
<tr><td><strong>Trên lớp</strong> — hai câu hỏi vấn đáp</td><td>vd "vì sao chia SS<sub>E</sub> cho n − 2?", "vì sao t<sub>0</sub>(β<sub>1</sub> = 0) bằng hệt t<sub>0</sub>(ρ = 0)?", "vì sao r = 0 vẫn ẩn quan hệ chính xác?"</td><td>1.5</td></tr>
<tr><td>Tổng</td><td>Ở nhà 5.0 + Trên lớp 5.0 (Mốc dự án 9 chấm riêng trong Computer Project)</td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 9 — dựng mô hình hồi quy, kiểm định ý nghĩa và chẩn đoán phần dư trên chính bộ dữ liệu của bạn</h3>
<p>Mốc này nối tiếp đề tài Computer Project bạn đã đăng ký ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">bài 0.3</a> và đi qua Mốc 1–8 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-7-lab">Mốc 8 ở bài 9.7</a>), đồng thời hoàn thiện mảnh ghép thống kê cuối cùng trước khi ghép toàn bộ báo cáo và bảo vệ Computer Project ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">bài A.2</a>. Ở Mốc 9, bạn chọn một cặp biến số (x, y) có nghĩa nghiệp vụ từ chính bộ dữ liệu của mình, khớp đường hồi quy tuyến tính đơn, kiểm đủ các đẳng thức kiểu Excel ANOVA/t, chẩn đoán phần dư xem có đường cong hay ngoại lai không, rồi chạy hai phép thử áp lực: tiêm 1 điểm đòn bẩy ngoại lai và mô phỏng quy tắc df = n − 2.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chọn cặp số (x, y)</span><span class="lz-d">Chọn biến giải thích x và biến mục tiêu y từ bộ dữ liệu (N ≥ 40 cặp). Nêu rõ vì sao xu hướng tuyến tính hợp lý và ghi khoảng nội suy hợp lệ [x<sub>min</sub>, x<sub>max</sub>].</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Khớp OLS &amp; kiểm đẳng thức</span><span class="lz-d">Tính β̂<sub>0</sub>, β̂<sub>1</sub>, R², r, σ̂, se(β̂<sub>0</sub>), se(β̂<sub>1</sub>), ANOVA F<sub>0</sub> và t<sub>0</sub> bằng Python (có thể đối chiếu thêm Excel Data Analysis). Kiểm t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) và F<sub>0</sub> = t<sub>0</sub>².</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chẩn đoán phần dư</span><span class="lz-d">Tính e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>, kiểm Σe<sub>i</sub> ≈ 0, đếm điểm |e<sub>i</sub>| &gt; 2σ̂, rồi chia x thành 4 khoảng đều xem trung bình &amp; độ lệch chuẩn phần dư để phát hiện đường cong hoặc hình phễu.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy hai phép thử áp lực</span><span class="lz-d">(a) Tiêm 1 điểm đòn bẩy ngoại lai (x vượt xa x<sub>max</sub>) xem β̂<sub>1</sub>, se(β̂<sub>1</sub>), R² trượt bao nhiêu. (b) Mô phỏng M = 2,000 mẫu khi H<sub>0</sub>: β<sub>1</sub> = 0 đúng (n = 8) so tỉ lệ báo động giả của df = n − 2 vs n − 1 vs z = 1.96.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Viết docs/milestone-9.md</span><span class="lz-d">Tổng hợp bảng kết quả, kiểm phần dư, hai phép thử áp lực và một đoạn kết luận trung thực cảnh báo ngoại suy và không quy nhân quả.</span></div></div>

<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Chọn một cặp biến số (x, y) có ý nghĩa từ bộ dữ liệu Computer Project của bạn (N ≥ 40; nếu nhỏ hơn thì giải thích lý do). Ghi rõ x<sub>min</sub>, x<sub>max</sub>, x̄, ȳ, S<sub>xx</sub>, S<sub>xy</sub> và S<sub>yy</sub>.</li>
<li>Khớp đường bình phương tối thiểu ŷ = β̂<sub>0</sub> + β̂<sub>1</sub>x và in đầy đủ bảng tóm tắt kiểu Excel (Multiple R, r có dấu, R², σ̂, bảng ANOVA gồm SS/df/MS/F, bảng Coefficients gồm SE, t<sub>0</sub> và P-value hai phía). Kiểm bằng số t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) và F<sub>0</sub> = t<sub>0</sub>².</li>
<li>Chẩn đoán phần dư: kiểm Σe<sub>i</sub> ≈ 0, liệt kê các quan sát có |e<sub>i</sub>| &gt; 2σ̂, và chia x thành 4 nhóm thứ tự tăng dần để soi trung bình phần dư (kiểm đường cong) cùng độ lệch chuẩn phần dư (kiểm hình phễu / phương sai không đều).</li>
<li>Chạy hai phép thử áp lực bằng Python với <code>random.seed</code> cố định: (a) thêm một điểm đòn bẩy ngoại lai nằm xa ngoài x<sub>max</sub> và đo mức dịch chuyển của β̂<sub>1</sub>, se(β̂<sub>1</sub>) và R²; (b) mô phỏng Monte Carlo M = 2,000 lần (n = 8, β<sub>1</sub> thật = 0) so tỉ lệ báo động giả ở α = 0.05 của df = n − 2, df = n − 1 và z = 1.96.</li>
<li>Viết <code>docs/milestone-9.md</code> (1–2 trang) diễn giải β̂<sub>1</sub> và R² đúng đơn vị bài toán, đưa một dự báo nội suy hợp lệ, chủ động từ chối một dự báo ngoại suy ngoài khoảng đo, và giải thích vì sao hồi quy từ dữ liệu quan sát chỉ chứng minh liên hệ chứ không chứng minh nhân quả.</li>
</ol>

<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul>
<li>Chạy cùng bộ dữ liệu qua công cụ <strong>Data Analysis → Regression</strong> của Excel và kiểm từng ô khớp mã Python thuần tới 4 chữ số thập phân.</li>
<li>Nếu bảng 4 nhóm phần dư lộ ra đường cong, thử khớp thêm mô hình bậc 2 (dùng bộ giải hệ 3×3 ở mục Thử thách thêm bên dưới) rồi so SS<sub>E</sub> và R² với đường thẳng.</li>
</ul>

<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>Biến giải thích x → Biến mục tiêu y</th><th>Ngoại suy / biến ẩn cần cảnh giác</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>Số request đồng thời (x) → độ trễ p95 tính bằng ms (y)</td><td>Ngoại suy qua ngưỡng bão hoà DB pool; cú GC spike làm ngoại lai</td></tr>
<tr><td>Điểm thi một lớp</td><td>Số giờ luyện tập hoặc điểm Assignment (x) → điểm Final (y)</td><td>Dự báo vượt 100 hoặc âm; năng lực nền (GPA) làm biến ẩn</td></tr>
<tr><td>Giá phòng trọ / vé xe</td><td>Diện tích m² hoặc khoảng cách tới trường km (x) → giá thuê tháng (y)</td><td>Hệ số góc âm theo khoảng cách; nhà mới/cũ làm biến ẩn</td></tr>
<tr><td>Lượt xem video</td><td>Thời lượng video hoặc tỉ lệ bấm CTR (x) → tổng lượt xem (y)</td><td>Video viral tạo điểm đòn bẩy cực lớn; tuổi kênh làm biến ẩn</td></tr>
<tr><td>Tiêu thụ điện ký túc xá</td><td>Nhiệt độ cao nhất trong ngày °C (x) → kWh điện/phòng/ngày (y)</td><td>Đường cong mùa đông vs mùa hè; số người ở làm biến ẩn</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>Số chuyến xe/giờ trên tuyến (x) → phút chờ trung bình (y)</td><td>Tắc đường phi tuyến khi mưa lớn giờ cao điểm</td></tr>
<tr><td>Đề tài tự chọn</td><td>Một cặp biến số hợp lý x → y (N ≥ 40)</td><td>Chỉ rõ một mốc x ngoại suy và một biến ẩn hợp lý</td></tr>
</tbody></table>

<h3>▶️ Ví dụ chạy được — đề tài mẫu "Điện năng tiêu thụ theo nhiệt độ ở một xưởng rang cà phê" (dữ liệu mô phỏng)</h3>
<p>Đề tài mẫu cố ý nằm ngoài danh sách gợi ý để minh hoạ đủ các bước mà không lộ đáp án đề tài của bạn. Cả 60 ngày dữ liệu được mô phỏng với <code>random.seed(1079)</code>; output bên dưới dán nguyên văn từ lần chạy thật <code>10-du-an-moc-9.py</code>.</p>
<pre><code class="language-python">import math
import random
from statistics import mean
from tk import *

random.seed(1079)

# Du lieu MO PHONG: xuong rang ca phe (N = 60 ngay)
# x = nhiet do ngoai troi trung binh (do C, 18..36), y = dien nang lam mat &amp; rang (kWh)
xs = [round(18.0 + 18.0 * i / 59.0, 2) for i in range(60)]
ys = [round(42.0 + 2.45 * x + random.gauss(0.0, 3.2), 2) for x in xs]


def fit_ols(x_list, y_list):
    n = len(x_list)
    xb, yb = mean(x_list), mean(y_list)
    sxx = sum((x - xb) ** 2 for x in x_list)
    syy = sum((y - yb) ** 2 for y in y_list)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(x_list, y_list))
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    ssr = b1 * sxy
    sse = syy - ssr
    df = n - 2
    mse = sse / df
    s = math.sqrt(mse)
    se_b1 = math.sqrt(mse / sxx)
    se_b0 = math.sqrt(mse * (1 / n + (xb ** 2) / sxx))
    r2 = ssr / syy
    r = sxy / math.sqrt(sxx * syy)
    t_b1 = b1 / se_b1
    t_r = r * math.sqrt(df) / math.sqrt(1 - r ** 2)
    f0 = ssr / mse
    p_b1 = 2 * (1 - t_cdf(abs(t_b1), df))
    resids = [y - (b0 + b1 * x) for x, y in zip(x_list, y_list)]
    return {
        "n": n, "b0": b0, "b1": b1, "ssr": ssr, "sse": sse, "sst": syy,
        "df": df, "mse": mse, "s": s, "se_b1": se_b1, "se_b0": se_b0,
        "r2": r2, "r": r, "t_b1": t_b1, "t_r": t_r, "f0": f0, "p_b1": p_b1,
        "resids": resids,
    }


m = fit_ols(xs, ys)
print("=== Moc du an 9 (Mau: Xuong rang ca phe, mo phong N = 60 ngay) ===")
print("Phuong trinh khop: yhat =", round(m["b0"], 4), "+", round(m["b1"], 4), "* x")
print("Multiple R =", round(abs(m["r"]), 4), " | r =", round(m["r"], 4), " | R^2 =", round(m["r2"], 4))
print("ANOVA: SSR =", round(m["ssr"], 2), " SSE =", round(m["sse"], 2), " SST =", round(m["sst"], 2))
print("df_Res =", m["df"], " MSE =", round(m["mse"], 4), " s =", round(m["s"], 4), " F0 =", round(m["f0"], 4))
print("se(b0) =", round(m["se_b0"], 4), " se(b1) =", round(m["se_b1"], 4))
print("Kiem dong nhat: t0(b1=0) =", round(m["t_b1"], 4), " | t0(rho=0) =", round(m["t_r"], 4), " | t0^2 =", round(m["t_b1"] ** 2, 4))
print("P-value (2 phia) =", round(m["p_b1"], 8))

# Chan doan phan du: kiem tong, phan du lon nhat, va 4 khoang nhiet do
res = m["resids"]
max_abs_e = max(abs(e) for e in res)
n_over_2s = sum(1 for e in res if abs(e) &gt; 2 * m["s"])
print("--- Buoc 2: Chan doan phan du (Residual diagnostics) ---")
print("sum(e) =", round(sum(res), 8), " | max |e| =", round(max_abs_e, 4), " | so diem |e| &gt; 2s:", n_over_2s)
print("Trung binh &amp; SD phan du theo 4 khoang nhiet do (kiem cong / hinh pheu):")
for q in range(4):
    chunk = res[q * 15:(q + 1) * 15]
    c_mean = mean(chunk)
    c_sd = math.sqrt(sum((v - c_mean) ** 2 for v in chunk) / (len(chunk) - 1))
    lo_x, hi_x = xs[q * 15], xs[(q + 1) * 15 - 1]
    print(f"  x in [{lo_x:5.2f}, {hi_x:5.2f}]: mean(e) = {c_mean:+6.3f}, sd(e) = {c_sd:5.3f}")

# Buoc 3: Thu ap luc voi 1 diem don bay ngoai lai (su co dong ho dien o ngay nong)
xs_bad = xs + [44.0]
ys_bad = ys + [85.0]
m_bad = fit_ols(xs_bad, ys_bad)
print("--- Buoc 3: Them 1 diem don bay ngoai lai (x = 44.0, y = 85.0) ---")
print("Truoc: b1 =", round(m["b1"], 4), " se(b1) =", round(m["se_b1"], 4), " R^2 =", round(m["r2"], 4))
print("Sau:   b1 =", round(m_bad["b1"], 4), " se(b1) =", round(m_bad["se_b1"], 4), " R^2 =", round(m_bad["r2"], 4))

# Buoc 4: Mo phong ep H0: b1 = 0 dung voi n = 8 (M = 2000), so df = n-2 vs n-1 vs z
print("--- Buoc 4: Mo phong H0: b1 = 0 DUNG (n = 8, M = 2000, alpha = 0.05) ---")
M = 2000
n_sim = 8
x_fix = [18.0, 21.0, 24.0, 26.0, 28.0, 30.0, 33.0, 36.0]
crit_n2 = t_ppf(0.975, n_sim - 2)
crit_n1 = t_ppf(0.975, n_sim - 1)
crit_z = z_ppf(0.975)
fa_n2 = fa_n1 = fa_z = 0
for _ in range(M):
    y_null = [random.gauss(90.0, 3.2) for _ in range(n_sim)]
    t0 = abs(fit_ols(x_fix, y_null)["t_b1"])
    if t0 &gt; crit_n2:
        fa_n2 += 1
    if t0 &gt; crit_n1:
        fa_n1 += 1
    if t0 &gt; crit_z:
        fa_z += 1
print("Ti le bao dong gia (ly thuyet 0.0500):")
print("  df = n - 2 (DUNG):", round(fa_n2 / M, 4), " | df = n - 1 (SAI):", round(fa_n1 / M, 4), " | z = 1.96 (SAI):", round(fa_z / M, 4))</code></pre>
<div class="out">=== Moc du an 9 (Mau: Xuong rang ca phe, mo phong N = 60 ngay) ===
Phuong trinh khop: yhat = 40.2712 + 2.497 * x
Multiple R = 0.9674  | r = 0.9674  | R^2 = 0.9359
ANOVA: SSR = 10437.58  SSE = 715.19  SST = 11152.78
df_Res = 58  MSE = 12.3309  s = 3.5115  F0 = 846.4551
se(b0) = 2.3612  se(b1) = 0.0858
Kiem dong nhat: t0(b1=0) = 29.0939  | t0(rho=0) = 29.0939  | t0^2 = 846.4551
P-value (2 phia) = 0.0
--- Buoc 2: Chan doan phan du (Residual diagnostics) ---
sum(e) = 0.0  | max |e| = 9.5796  | so diem |e| &gt; 2s: 3
Trung binh &amp; SD phan du theo 4 khoang nhiet do (kiem cong / hinh pheu):
  x in [18.00, 22.27]: mean(e) = -0.406, sd(e) = 3.352
  x in [22.58, 26.85]: mean(e) = +0.223, sd(e) = 3.847
  x in [27.15, 31.42]: mean(e) = +1.044, sd(e) = 3.159
  x in [31.73, 36.00]: mean(e) = -0.860, sd(e) = 3.589
--- Buoc 3: Them 1 diem don bay ngoai lai (x = 44.0, y = 85.0) ---
Truoc: b1 = 2.497  se(b1) = 0.0858  R^2 = 0.9359
Sau:   b1 = 1.9408  se(b1) = 0.1925  R^2 = 0.6327
--- Buoc 4: Mo phong H0: b1 = 0 DUNG (n = 8, M = 2000, alpha = 0.05) ---
Ti le bao dong gia (ly thuyet 0.0500):
  df = n - 2 (DUNG): 0.0565  | df = n - 1 (SAI): 0.0605  | z = 1.96 (SAI): 0.104</div>
<p>Hãy nhìn kỹ Bước 2–4. Ở cả 4 khoảng nhiệt độ, trung bình phần dư bám sát 0 và độ lệch chuẩn giữ đều quanh 3.16–3.85 kWh (không cong, không loe hình phễu), chỉ có 3/60 ngày vượt 2s (đúng kỳ vọng nhiễu chuẩn). Vậy mà chỉ cần thêm <strong>một</strong> ngày lỗi đồng hồ ở biên nóng (44 °C, 85 kWh), hệ số góc β̂<sub>1</sub> bị kéo tụt từ 2.4970 xuống 1.9408, sai số chuẩn se(β̂<sub>1</sub>) phình hơn gấp đôi từ 0.0858 lên 0.1925 và R² lao dốc từ 93.59% xuống còn 63.27%! Sang Bước 4, dùng nhầm z = 1.96 ở cỡ mẫu nhỏ n = 8 đẩy tỉ lệ báo động giả lên <strong>10.40%</strong> — hơn gấp đôi mức 5% cam kết.</p>

<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Chương trình khớp OLS cho cặp biến (x, y) của đề tài và kiểm khớp t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) cùng F<sub>0</sub> = t<sub>0</sub>².</li><li>Phần chẩn đoán phần dư báo cáo đủ Σe<sub>i</sub> ≈ 0, số điểm |e<sub>i</sub>| &gt; 2σ̂ và bảng trung bình/SD theo 4 khoảng x.</li><li>Cả hai phép thử áp lực (điểm đòn bẩy ngoại lai + mô phỏng H<sub>0</sub> đúng M = 2,000) chạy sạch với seed cố định.</li><li><code>docs/milestone-9.md</code> có một dự báo nội suy hợp lệ, từ chối một dự báo ngoại suy và tách bạch liên hệ khỏi nhân quả.</li></ul></div>
<h3>📤 Nộp</h3>
<ul><li>link repo + commit/tag của Mốc 9 (tệp Python và <code>docs/milestone-9.md</code>)</li><li>ảnh chụp hoặc dán output bảng tóm tắt, chẩn đoán phần dư và hai phép thử áp lực</li></ul>
<p>Dán link repo (và commit/tag hoàn thành mốc này) vào khung nộp bên dưới bài, tick đủ các mục "Đạt khi", rồi đánh dấu Mốc 9 đã xong.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải đi đúng quy trình sáu bước, kết quả cuối <strong>in đậm</strong> và đi kèm ngay khối Python kiểm thật. Chỗ nào tra bảng t làm tròn 3 chữ số lệch 0.0001 ở chữ số cuối so với Python đều được ghi rõ cả hai số.</p>

<h3>Lời giải Bài 1</h3>
<ol>
<li><strong>(a) Bất kỳ đơn vị nào.</strong> Hồi quy không bao giờ ép x và y cùng đơn vị — x có thể là mili-giây còn y là đồng, % CPU hay số lỗi; đơn vị của β̂<sub>1</sub> tự động thành (đơn vị y) / (đơn vị x).</li>
<li><strong>(b) Tổng bình phương sai số SS<sub>E</sub> = Σ(y<sub>i</sub> − ŷ<sub>i</sub>)².</strong> Bình phương tối thiểu chọn (β̂<sub>0</sub>, β̂<sub>1</sub>) để làm nhỏ nhất tổng bình phương các sai lệch dọc, không phải SS<sub>T</sub> (cố định theo dữ liệu) hay SS<sub>R</sub> (lớn nhất như hệ quả).</li>
<li><strong>(c)</strong> Phần dư <strong>e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub></strong> là giá trị thực tế trừ giá trị dự báo. Hệ số góc <strong>β̂<sub>1</sub></strong> đo mức thay đổi dự báo của y khi x tăng thêm đúng 1 đơn vị.</li>
<li><strong>(d)</strong> Có, <strong>β̂<sub>0</sub> là ước lượng không chệch của β<sub>0</sub></strong> (E(β̂<sub>0</sub>) = β<sub>0</sub>). Dưới giả định nhiễu chuẩn, <strong>(β̂<sub>0</sub> − β<sub>0</sub>) / se(β̂<sub>0</sub>) tuân theo phân phối t của Student với df = n − 2</strong> (bẫy kinh điển ở đề FE viết df = n − 1 — sai!).</li>
<li><strong>(e)</strong> Bộ A (r = −1.0) nghĩa là mọi điểm nằm <em>khít trên một đường thẳng dốc xuống</em> (tương quan âm hoàn hảo — KHÔNG phải đường nằm ngang, vì đường nằm ngang có độ dốc 0 và r không xác định). Bộ B (r = 0.0) chỉ nói <em>không có tương quan tuyến tính</em> — X và Y vẫn có thể theo đường cong chính xác như y = x².</li>
<li><strong>(f)</strong> Vì R² = r² trong hồi quy tuyến tính đơn:
<br>R² = (−0.85)² = <strong>0.7225</strong>
<br>SS<sub>R</sub> = R² · SS<sub>T</sub> = 0.7225 × 240,000 = <strong>173,400</strong>
<br>SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub> = 240,000 − 173,400 = <strong>66,600</strong>.
<br><em>Kiểm bẫy:</em> quên bình phương r sẽ lấy 0.85 × 240,000 = 204,000 — phương án nhiễu số 1 trong đề FE!</li>
</ol>
<pre><code class="language-python"># Bai 1 — Kiem tra phan tinh toan cua cau (f): SST = 240000, r = -0.85
sst = 240000.0
r = -0.85
r2 = r ** 2
ssr = r2 * sst
sse = sst - ssr
trap_no_square = abs(r) * sst

print("=== Bai 1(f): Tu SST va r suy ra R^2, SSR, SSE ===")
print("SST =", sst, " r =", r)
print("R^2 = r^2 =", round(r2, 4))
print("SSR = R^2 * SST =", round(ssr, 4))
print("SSE = SST - SSR =", round(sse, 4))
print("Bay quen binh phuong (|r| * SST) =", round(trap_no_square, 4), "(SAI)")</code></pre>
<div class="out">=== Bai 1(f): Tu SST va r suy ra R^2, SSR, SSE ===
SST = 240000.0  r = -0.85
R^2 = r^2 = 0.7225
SSR = R^2 * SST = 173400.0
SSE = SST - SSR = 66600.0
Bay quen binh phuong (|r| * SST) = 204000.0 (SAI)</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Bước 1 — Các tổng và tổng hiệu chỉnh (n = 6):</strong></p>
<p>Σx<sub>i</sub> = 1 + 4 + 5 + 7 + 8 + 11 = 36 ⇒ x̄ = 36 / 6 = <strong>6.0</strong><br>
Σy<sub>i</sub> = 39 + 64 + 72 + 86 + 96 + 123 = 480 ⇒ ȳ = 480 / 6 = <strong>80.0</strong><br>
Σx<sub>i</sub>² = 1 + 16 + 25 + 49 + 64 + 121 = 276 ⇒ S<sub>xx</sub> = 276 − 36² / 6 = 276 − 216 = <strong>60.0</strong><br>
Σy<sub>i</sub>² = 1,521 + 4,096 + 5,184 + 7,396 + 9,216 + 15,129 = 42,542 ⇒ S<sub>yy</sub> = 42,542 − 480² / 6 = 42,542 − 38,400 = <strong>4,142.0</strong><br>
Σx<sub>i</sub>y<sub>i</sub> = 39 + 256 + 360 + 602 + 768 + 1,353 = 3,378 ⇒ S<sub>xy</sub> = 3,378 − (36 × 480) / 6 = 3,378 − 2,880 = <strong>498.0</strong></p>
<p><strong>Bước 2 — Đường hồi quy:</strong><br>
β̂<sub>1</sub> = S<sub>xy</sub> / S<sub>xx</sub> = 498 / 60 = <strong>8.3000</strong> ms cho mỗi 10 người dùng đồng thời<br>
β̂<sub>0</sub> = ȳ − β̂<sub>1</sub>x̄ = 80 − 8.3 × 6 = 80 − 49.8 = <strong>30.2000</strong> ms<br>
Phương trình khớp: <strong>ŷ = 30.2 + 8.3x</strong>.</p>
<p><strong>Bước 3 — Dự báo:</strong><br>
Tại x = 6 (nằm trong [1, 11] — <em>nội suy</em> an toàn): ŷ = 30.2 + 8.3(6) = <strong>80.0000 ms</strong> (để ý thay x = x̄ luôn ra đúng ȳ!).<br>
Tại x = 25 (vượt xa ngoài [1, 11] — <em>ngoại suy</em> nguy hiểm): ŷ = 30.2 + 8.3(25) = <strong>237.7000 ms</strong>. Không được tin con số này vì ở 250 người dùng đồng thời, máy chủ Node.js/CSDL rất dễ chạm trần connection pool khiến độ trễ tăng vọt phi tuyến.</p>
<p><strong>Bước 4 — Phần dư &amp; đẳng thức tự kiểm:</strong><br>
Phần dư e = [+0.50, +0.60, +0.30, −2.30, −0.60, +1.50].<br>
Σe<sub>i</sub> = 0.50 + 0.60 + 0.30 − 2.30 − 0.60 + 1.50 = <strong>0.0000</strong> ✓<br>
Σx<sub>i</sub>e<sub>i</sub> = 1(0.5) + 4(0.6) + 5(0.3) + 7(−2.3) + 8(−0.6) + 11(1.5) = 0.5 + 2.4 + 1.5 − 16.1 − 4.8 + 16.5 = <strong>0.0000</strong> ✓<br>
SS<sub>E</sub> tính trực tiếp = Σe<sub>i</sub>² = 0.25 + 0.36 + 0.09 + 5.29 + 0.36 + 2.25 = <strong>8.6000</strong>; tính nhanh SS<sub>E</sub> = 4,142 − 8.3(498) = 4,142 − 4,133.4 = <strong>8.6000</strong> ✓ khớp tuyệt đối!</p>
<pre><code class="language-python">import math
from statistics import mean, linear_regression

xs = [1, 4, 5, 7, 8, 11]
ys = [39, 64, 72, 86, 96, 123]
n = len(xs)

sx = sum(xs)
sy = sum(ys)
sxx_raw = sum(x * x for x in xs)
syy_raw = sum(y * y for y in ys)
sxy_raw = sum(x * y for x, y in zip(xs, ys))

xb, yb = sx / n, sy / n
sxx = sxx_raw - sx ** 2 / n
syy = syy_raw - sy ** 2 / n
sxy = sxy_raw - sx * sy / n

b1 = sxy / sxx
b0 = yb - b1 * xb
lr = linear_regression(xs, ys)

yhats = [b0 + b1 * x for x in xs]
resids = [y - yh for y, yh in zip(ys, yhats)]
sse_direct = sum(e * e for e in resids)
sse_fast = syy - b1 * sxy

print("=== Bai 2: Hoi quy tu du lieu tho (n = 6) ===")
print("sum(x) =", sx, " sum(y) =", sy, " xbar =", xb, " ybar =", yb)
print("sum(x^2) =", sxx_raw, " sum(y^2) =", syy_raw, " sum(xy) =", sxy_raw)
print("Sxx =", round(sxx, 4), " Sxy =", round(sxy, 4), " Syy =", round(syy, 4))
print("b1 =", round(b1, 4), " b0 =", round(b0, 4), " | stdlib:", round(lr.slope, 4), round(lr.intercept, 4))
print("Du bao noi suy x = 6: yhat =", round(b0 + b1 * 6, 4), "ms")
print("Ngoai suy x = 25 (CANH BAO): yhat =", round(b0 + b1 * 25, 4), "ms")
print("Bang phan du (i, x, y, yhat, e, e^2):")
for i, (x, y, yh, e) in enumerate(zip(xs, ys, yhats, resids), 1):
    print(f"  {i}: x={x:2d}, y={y:3d}, yhat={yh:6.2f}, e={e:+6.2f}, e^2={e*e:6.4f}")
print("Kiem sum(e) =", round(sum(resids), 10))
print("Kiem sum(x*e) =", round(sum(x * e for x, e in zip(xs, resids)), 10))
print("SSE (truc tiep) =", round(sse_direct, 4), " | SSE (tinh nhanh) =", round(sse_fast, 4))</code></pre>
<div class="out">=== Bai 2: Hoi quy tu du lieu tho (n = 6) ===
sum(x) = 36  sum(y) = 480  xbar = 6.0  ybar = 80.0
sum(x^2) = 276  sum(y^2) = 42542  sum(xy) = 3378
Sxx = 60.0  Sxy = 498.0  Syy = 4142.0
b1 = 8.3  b0 = 30.2  | stdlib: 8.3 30.2
Du bao noi suy x = 6: yhat = 80.0 ms
Ngoai suy x = 25 (CANH BAO): yhat = 237.7 ms
Bang phan du (i, x, y, yhat, e, e^2):
  1: x= 1, y= 39, yhat= 38.50, e= +0.50, e^2=0.2500
  2: x= 4, y= 64, yhat= 63.40, e= +0.60, e^2=0.3600
  3: x= 5, y= 72, yhat= 71.70, e= +0.30, e^2=0.0900
  4: x= 7, y= 86, yhat= 88.30, e= -2.30, e^2=5.2900
  5: x= 8, y= 96, yhat= 96.60, e= -0.60, e^2=0.3600
  6: x=11, y=123, yhat=121.50, e= +1.50, e^2=2.2500
Kiem sum(e) = 0.0
Kiem sum(x*e) = 0.0
SSE (truc tiep) = 8.6  | SSE (tinh nhanh) = 8.6</div>

<h3>Lời giải Bài 3</h3>
<p><strong>(1) Tổng hiệu chỉnh &amp; đường hồi quy (n = 10):</strong><br>
x̄ = 50 / 10 = 5.0, &nbsp; ȳ = 680 / 10 = 68.0.<br>
S<sub>xx</sub> = 310 − 50² / 10 = 310 − 250 = <strong>60.0</strong><br>
S<sub>xy</sub> = 3,070 − (50 × 680) / 10 = 3,070 − 3,400 = <strong>−330.0</strong><br>
S<sub>yy</sub> = 48,320 − 680² / 10 = 48,320 − 46,240 = <strong>2,080.0</strong><br>
β̂<sub>1</sub> = −330 / 60 = <strong>−5.5000</strong> &nbsp;·&nbsp; β̂<sub>0</sub> = 68 − (−5.5)(5) = 68 + 27.5 = <strong>95.5000</strong>.<br>
Đường hồi quy: <strong>ŷ = 95.5 − 5.5x</strong>. Dấu âm của β̂<sub>1</sub> cho biết cứ thêm 1 giờ lướt video ngắn mỗi ngày gắn với mức giảm dự báo 5.5 điểm bài kiểm tra.</p>
<p><strong>(2) Phương sai nhiễu &amp; sai số chuẩn của ước lượng (df = n − 2 = 8):</strong><br>
SS<sub>R</sub> = β̂<sub>1</sub>S<sub>xy</sub> = (−5.5)(−330) = <strong>1,815.0</strong> &nbsp;·&nbsp; SS<sub>E</sub> = 2,080 − 1,815 = <strong>265.0</strong>.<br>
σ̂² = SS<sub>E</sub> / (n − 2) = 265 / 8 = <strong>33.1250</strong> &nbsp;·&nbsp; σ̂ = √33.125 = <strong>5.7554</strong> điểm. (Chia nhầm cho n − 1 = 9 sẽ ra 29.4444 — sai!)</p>
<p><strong>(3) Sai số chuẩn của các hệ số:</strong><br>
se(β̂<sub>1</sub>) = √(σ̂² / S<sub>xx</sub>) = √(33.125 / 60) = √0.552083 = <strong>0.7430</strong><br>
se(β̂<sub>0</sub>) = √(σ̂² · (1/n + x̄² / S<sub>xx</sub>)) = √(33.125 × (1/10 + 25/60)) = √(33.125 × 0.516667) = √17.114583 = <strong>4.1370</strong>.</p>
<p><strong>(4) R² và r:</strong><br>
R² = SS<sub>R</sub> / SS<sub>T</sub> = 1,815 / 2,080 = <strong>0.8726</strong> (87.26% biến thiên điểm bài kiểm tra được giải thích tuyến tính bởi số giờ lướt video ngắn mỗi ngày).<br>
Vì β̂<sub>1</sub> &lt; 0 nên r = −√0.8726 = <strong>−0.9341</strong>.</p>
<pre><code class="language-python">import math

n = 10
sx = 50.0
sy = 680.0
sxx_raw = 310.0
syy_raw = 48320.0
sxy_raw = 3070.0

xb = sx / n
yb = sy / n
sxx = sxx_raw - sx ** 2 / n
syy = syy_raw - sy ** 2 / n
sxy = sxy_raw - sx * sy / n

b1 = sxy / sxx
b0 = yb - b1 * xb
ssr = b1 * sxy
sse = syy - ssr
df = n - 2
s2 = sse / df
s = math.sqrt(s2)
se_b1 = math.sqrt(s2 / sxx)
se_b0 = math.sqrt(s2 * (1 / n + (xb ** 2) / sxx))
r2 = ssr / syy
r = sxy / math.sqrt(sxx * syy)

print("=== Bai 3: Tu 5 tong co san (n = 10, doc am) ===")
print("xbar =", xb, " ybar =", yb)
print("Sxx =", round(sxx, 4), " Sxy =", round(sxy, 4), " Syy =", round(syy, 4))
print("b1 =", round(b1, 4), " b0 =", round(b0, 4))
print("SSR =", round(ssr, 4), " SSE =", round(sse, 4), " df = n - 2 =", df)
print("sigma_hat^2 =", round(s2, 4), " sigma_hat =", round(s, 4))
print("se(b1) =", round(se_b1, 4), " se(b0) =", round(se_b0, 4))
print("R^2 =", round(r2, 4), " (", round(r2 * 100, 2), "% ) | r =", round(r, 4))
print("Bay chia n - 1: s2_sai =", round(sse / (n - 1), 4), " (SAI)")</code></pre>
<div class="out">=== Bai 3: Tu 5 tong co san (n = 10, doc am) ===
xbar = 5.0  ybar = 68.0
Sxx = 60.0  Sxy = -330.0  Syy = 2080.0
b1 = -5.5  b0 = 95.5
SSR = 1815.0  SSE = 265.0  df = n - 2 = 8
sigma_hat^2 = 33.125  sigma_hat = 5.7554
se(b1) = 0.743  se(b0) = 4.137
R^2 = 0.8726  ( 87.26 % ) | r = -0.9341
Bay chia n - 1: s2_sai = 29.4444  (SAI)</div>

<h3>Lời giải Bài 4</h3>
<p><strong>(1) Các ước lượng (n = 14, df = n − 2 = 12):</strong><br>
β̂<sub>1</sub> = 990 / 180 = <strong>5.5000</strong> giây/GB &nbsp;·&nbsp; β̂<sub>0</sub> = 85 − 5.5(12) = <strong>19.0000</strong> giây.<br>
SS<sub>R</sub> = 5.5 × 990 = <strong>5,445.0</strong> &nbsp;·&nbsp; SS<sub>E</sub> = 5,697 − 5,445 = <strong>252.0</strong>.<br>
σ̂² = MS<sub>E</sub> = 252 / 12 = <strong>21.0000</strong> &nbsp;·&nbsp; σ̂ = √21 = <strong>4.5826</strong>.<br>
se(β̂<sub>1</sub>) = √(21 / 180) = √0.116667 = <strong>0.3416</strong>.</p>
<p><strong>(2) Kiểm định H<sub>0</sub>: β<sub>1</sub> = 0 đối đầu H<sub>1</sub>: β<sub>1</sub> ≠ 0 ở α = 0.05:</strong><br>
t<sub>0</sub> = 5.5 / 0.341565 = <strong>16.1024</strong>. Vì |t<sub>0</sub>| = 16.1024 &gt; t<sub>0.025, 12</sub> = 2.179 (P ≈ 0.0000 &lt; 0.05) nên <strong>bác bỏ H<sub>0</sub></strong>: dung lượng đầu vào có ảnh hưởng tuyến tính rất có ý nghĩa lên thời gian chạy ETL.</p>
<p><strong>(3) Bảng ANOVA:</strong></p>
<table><thead><tr><th>Nguồn biến thiên</th><th>df</th><th>SS</th><th>MS</th><th>F<sub>0</sub></th></tr></thead><tbody>
<tr><td>Hồi quy (Regression)</td><td>1</td><td>5,445.0</td><td>5,445.0</td><td><strong>259.2857</strong></td></tr>
<tr><td>Sai số (Residual / Error)</td><td>12</td><td>252.0</td><td>21.0</td><td>—</td></tr>
<tr><td>Tổng (Total)</td><td>13</td><td>5,697.0</td><td>—</td><td>—</td></tr>
</tbody></table>
<p>Kiểm đẳng thức: t<sub>0</sub>² = 16.1024² = <strong>259.2857 = F<sub>0</sub></strong> ✓.</p>
<p><strong>(4) Kiểm định một phía theo mốc SLA H<sub>0</sub>: β<sub>1</sub> = 5.0 đối đầu H<sub>1</sub>: β<sub>1</sub> &gt; 5.0 ở α = 0.05:</strong><br>
t<sub>0</sub> = (5.5 − 5.0) / 0.341565 = <strong>1.4639</strong>. So với giá trị tới hạn đuôi phải t<sub>0.05, 12</sub> = 1.782 (P = 0.0845 &gt; 0.05). Vì 1.4639 &lt; 1.782 nên <strong>không bác bỏ H<sub>0</sub></strong>: dù thời gian chạy rõ ràng tăng theo dung lượng (câu 2), ta chưa đủ bằng chứng ở mức 5% để kết luận tốc độ tăng vượt quá 5.0 giây/GB.</p>
<p><strong>(5) KTC 95% cho β<sub>1</sub> (đọc thêm 11.5):</strong><br>
Dùng Python chính xác t<sub>0.025, 12</sub> = 2.1788: 5.5 ± 2.1788(0.341565) = <strong>(4.7558, 6.2442)</strong> (dùng bảng 3 chữ số 2.179 ra <strong>(4.7557, 6.2443)</strong> — lệch 0.0001 do làm tròn bảng). Để ý số 0 nằm rất xa ngoài khoảng (khớp câu 2), còn mốc 5.0 nằm gọn bên trong!</p>
<pre><code class="language-python">import math
from tk import *

n = 14
xb = 12.0
yb = 85.0
sxx = 180.0
sxy = 990.0
syy = 5697.0

b1 = sxy / sxx
b0 = yb - b1 * xb
ssr = b1 * sxy
sse = syy - ssr
df = n - 2
mse = sse / df
s = math.sqrt(mse)
se_b1 = math.sqrt(mse / sxx)

t0_zero = b1 / se_b1
p_two = 2 * (1 - t_cdf(abs(t0_zero), df))
t_crit_two = t_ppf(0.975, df)

f0 = ssr / mse

t0_five = (b1 - 5.0) / se_b1
p_right = 1 - t_cdf(t0_five, df)
t_crit_one = t_ppf(0.95, df)

ci_lo = b1 - t_crit_two * se_b1
ci_hi = b1 + t_crit_two * se_b1
ci_lo_tbl = b1 - 2.179 * se_b1
ci_hi_tbl = b1 + 2.179 * se_b1

print("=== Bai 4: Kiem dinh b1, ANOVA va KTC 95% (n = 14) ===")
print("b1 =", round(b1, 4), " b0 =", round(b0, 4))
print("SSR =", round(ssr, 4), " SSE =", round(sse, 4), " SST =", round(syy, 4))
print("df = n - 2 =", df, " MSE = sigma_hat^2 =", round(mse, 4), " sigma_hat =", round(s, 4))
print("se(b1) =", round(se_b1, 4))
print("(2) H0: b1 = 0 vs b1 != 0: t0 =", round(t0_zero, 4), " t_0.025,12 =", round(t_crit_two, 4), " P(2p) =", round(p_two, 8))
print("(3) ANOVA: MSR =", round(ssr, 4), " MSE =", round(mse, 4), " F0 =", round(f0, 4), " t0^2 =", round(t0_zero ** 2, 4))
print("(4) H0: b1 = 5.0 vs b1 &gt; 5.0: t0 =", round(t0_five, 4), " t_0.05,12 =", round(t_crit_one, 4), " P(1p) =", round(p_right, 4))
print("(5) KTC 95% (Python t=2.1788): (", round(ci_lo, 4), ",", round(ci_hi, 4), ")")
print("(5) KTC 95% (Bang t=2.179):    (", round(ci_lo_tbl, 4), ",", round(ci_hi_tbl, 4), ")")</code></pre>
<div class="out">=== Bai 4: Kiem dinh b1, ANOVA va KTC 95% (n = 14) ===
b1 = 5.5  b0 = 19.0
SSR = 5445.0  SSE = 252.0  SST = 5697.0
df = n - 2 = 12  MSE = sigma_hat^2 = 21.0  sigma_hat = 4.5826
se(b1) = 0.3416
(2) H0: b1 = 0 vs b1 != 0: t0 = 16.1024  t_0.025,12 = 2.1788  P(2p) = 0.0
(3) ANOVA: MSR = 5445.0  MSE = 21.0  F0 = 259.2857  t0^2 = 259.2857
(4) H0: b1 = 5.0 vs b1 &gt; 5.0: t0 = 1.4639  t_0.05,12 = 1.7823  P(1p) = 0.0845
(5) KTC 95% (Python t=2.1788): ( 4.7558 , 6.2442 )
(5) KTC 95% (Bang t=2.179):    ( 4.7557 , 6.2443 )</div>

<h3>Lời giải Bài 5</h3>
<p><strong>(1) Khôi phục sáu ô khuyết (n = 12):</strong><br>
<code>[A]</code> R Square = (Multiple R)² = 0.816497² = <strong>0.6667</strong> (cũng bằng 90 / 135).<br>
<code>[B]</code> df<sub>Res</sub> = n − 2 = 12 − 2 = <strong>10</strong> (cũng bằng df<sub>Tot</sub> − df<sub>Reg</sub> = 11 − 1).<br>
<code>[C]</code> SS<sub>Reg</sub> = SS<sub>Tot</sub> − SS<sub>Res</sub> = 135 − 45 = <strong>90.0000</strong>.<br>
<code>[D]</code> MS<sub>Res</sub> = SS<sub>Res</sub> / df<sub>Res</sub> = 45 / 10 = <strong>4.5000</strong> (kiểm chéo: √4.5 = 2.121320 = Standard Error ✓).<br>
<code>[E]</code> F = MS<sub>Reg</sub> / MS<sub>Res</sub> = 90 / 4.5 = <strong>20.0000</strong>.<br>
<code>[F]</code> t Stat (hệ số góc) = −0.75 / 0.167705 = <strong>−4.4721</strong>. Kiểm chéo: (−4.4721)² = <strong>20.0000 = [E]</strong> ✓.</p>
<p><strong>(2) Hệ số tương quan r có dấu:</strong><br>
Vì hệ số góc β̂<sub>1</sub> = −0.75 &lt; 0 nên r bắt buộc phải mang dấu âm: <strong>r = −0.8165</strong>. Excel luôn in <code>Multiple R = |r| = +0.816497</code> không dấu — chép thẳng sẽ mất dấu trừ!</p>
<p><strong>(3) Kiểm định H<sub>0</sub>: β<sub>0</sub> = 46 đối đầu H<sub>1</sub>: β<sub>0</sub> ≠ 46 ở α = 0.05 (df = 10):</strong><br>
Không chép <code>t Stat = 16.1312</code> (đó là kiểm định β<sub>0</sub> = 0!). Tính lại:<br>
t<sub>0</sub> = (55.0 − 46.0) / 3.409545 = 9.0 / 3.409545 = <strong>2.6396</strong>.<br>
Vì |2.6396| &gt; t<sub>0.025, 10</sub> = 2.228 (P = 0.0247 &lt; 0.05) nên <strong>bác bỏ H<sub>0</sub></strong>: thời gian phản hồi nền khác 46 ms một cách có ý nghĩa thống kê.</p>
<p><strong>(4) Kiểm định H<sub>0</sub>: β<sub>1</sub> = −0.50 đối đầu H<sub>1</sub>: β<sub>1</sub> &lt; −0.50 ở α = 0.05 (df = 10):</strong><br>
t<sub>0</sub> = (−0.75 − (−0.50)) / 0.167705 = −0.25 / 0.167705 = <strong>−1.4907</strong>.<br>
Giá trị tới hạn đuôi trái là −t<sub>0.05, 10</sub> = −1.812 (P = 0.0834 &gt; 0.05). Vì −1.4907 &gt; −1.812 nên <strong>không bác bỏ H<sub>0</sub></strong>.</p>
<pre><code class="language-python">import math
from tk import *

# Khoi tao so lieu goc tao ra bang Excel SUMMARY OUTPUT cho n = 12, doc am
n = 12
sxx = 160.0
sxy = -120.0
syy = 135.0
xb = 20.0
yb = 40.0

b1 = sxy / sxx
b0 = yb - b1 * xb
ssr = b1 * sxy
sse = syy - ssr
df_reg = 1
df_res = n - 2
df_tot = n - 1
ms_reg = ssr / df_reg
ms_res = sse / df_res
s = math.sqrt(ms_res)
f0 = ms_reg / ms_res
r2 = ssr / syy
mult_r = math.sqrt(r2)
r_signed = -mult_r  # dau theo b1 &lt; 0

se_b1 = math.sqrt(ms_res / sxx)
se_b0 = math.sqrt(ms_res * (1 / n + (xb ** 2) / sxx))
t_stat_b0 = b0 / se_b0
t_stat_b1 = b1 / se_b1

# (3) Kiem dinh H0: b0 = 46 vs H1: b0 != 46 (alpha = 0.05)
t0_b0_46 = (b0 - 46.0) / se_b0
p_b0_46 = 2 * (1 - t_cdf(abs(t0_b0_46), df_res))
t_crit_two = t_ppf(0.975, df_res)

# (4) Kiem dinh H0: b1 = -0.50 vs H1: b1 &lt; -0.50 (alpha = 0.05)
t0_b1_m05 = (b1 - (-0.50)) / se_b1
p_b1_left = t_cdf(t0_b1_m05, df_res)
t_crit_one = t_ppf(0.95, df_res)

print("=== Bai 5: Giai ma bang Excel SUMMARY OUTPUT (n = 12) ===")
print("Multiple R =", round(mult_r, 6), " | [A] R Square =", round(r2, 4), " | s =", round(s, 6))
print("[B] df_Res =", df_res, " | [C] SS_Reg =", round(ssr, 4), " | [D] MS_Res =", round(ms_res, 4))
print("[E] F =", round(f0, 4), " | [F] t Stat(X) =", round(t_stat_b1, 4), " | t^2 =", round(t_stat_b1 ** 2, 4))
print("Intercept: Coeff =", round(b0, 4), " SE =", round(se_b0, 6), " t Stat =", round(t_stat_b0, 4))
print("X Var 1:   Coeff =", round(b1, 4), " SE =", round(se_b1, 6), " t Stat =", round(t_stat_b1, 4))
print("(2) Tuong quan co dau r =", round(r_signed, 4), "(am vi b1 = -0.75 &lt; 0)")
print("(3) H0: b0 = 46 vs != 46: t0 =", round(t0_b0_46, 4), " t_0.025,10 =", round(t_crit_two, 4), " P(2p) =", round(p_b0_46, 4))
print("(4) H0: b1 = -0.50 vs &lt; -0.50: t0 =", round(t0_b1_m05, 4), " -t_0.05,10 =", round(-t_crit_one, 4), " P(1p) =", round(p_b1_left, 4))</code></pre>
<div class="out">=== Bai 5: Giai ma bang Excel SUMMARY OUTPUT (n = 12) ===
Multiple R = 0.816497  | [A] R Square = 0.6667  | s = 2.12132
[B] df_Res = 10  | [C] SS_Reg = 90.0  | [D] MS_Res = 4.5
[E] F = 20.0  | [F] t Stat(X) = -4.4721  | t^2 = 20.0
Intercept: Coeff = 55.0  SE = 3.409545  t Stat = 16.1312
X Var 1:   Coeff = -0.75  SE = 0.167705  t Stat = -4.4721
(2) Tuong quan co dau r = -0.8165 (am vi b1 = -0.75 &lt; 0)
(3) H0: b0 = 46 vs != 46: t0 = 2.6396  t_0.025,10 = 2.2281  P(2p) = 0.0247
(4) H0: b1 = -0.50 vs &lt; -0.50: t0 = -1.4907  -t_0.05,10 = -1.8125  P(1p) = 0.0834</div>

<h3>Lời giải Bài 6</h3>
<p><strong>Phần A (n = 7, df = 5):</strong><br>
x̄ = 35 / 7 = 5, &nbsp; ȳ = 504 / 7 = 72.<br>
Độ lệch (x − x̄) = [−4, −2, −1, 0, +1, +2, +4] ⇒ S<sub>xx</sub> = 16 + 4 + 1 + 0 + 1 + 4 + 16 = <strong>42</strong>.<br>
Độ lệch (y − ȳ) = [−20, −10, −4, −2, +6, +10, +20] ⇒ S<sub>yy</sub> = 400 + 100 + 16 + 4 + 36 + 100 + 400 = <strong>1,056</strong>.<br>
S<sub>xy</sub> = (−4)(−20) + (−2)(−10) + (−1)(−4) + 0(−2) + 1(6) + 2(10) + 4(20) = 80 + 20 + 4 + 0 + 6 + 20 + 80 = <strong>210</strong>.<br>
<strong>(1)</strong> r = 210 / √(42 × 1,056) = 210 / √44,352 = <strong>0.9972</strong>.<br>
<strong>(2)</strong> Sau khi đổi x' = 60x và y' = y / 10, <strong>r giữ nguyên 0.9972 không đổi</strong> (r không có đơn vị, bất biến với mọi phép đổi tỉ lệ dương). Ngược lại, hệ số góc nhân thêm (1/10) / 60 = 1/600: β̂<sub>1</sub> giảm từ 210/42 = 5.0 điểm/giờ xuống 5.0 / 600 ≈ 0.0083 điểm-thang-10/phút.<br>
<strong>(3)</strong> Giữ nguyên phân số r² = 210² / 44,352 = 44,100 / 44,352 = 175 / 176 ⇒ 1 − r² = 1 / 176:<br>
t<sub>0</sub> = √(175/176) × √5 / √(1/176) = √(175 × 5) = √875 = <strong>29.5804</strong>. (<em>Lưu ý làm tròn:</em> nếu thay sớm số làm tròn r = 0.9972 vào √(1 − r²) sẽ vọt lên ~29.82 vì 1 − r² rất nhỏ khi |r| sát 1 — hãy giữ đủ chữ số trong bộ nhớ máy tính!)<br>
Vì 29.5804 &gt; t<sub>0.025, 5</sub> = 2.571 (P = 0.000001) nên <strong>bác bỏ H<sub>0</sub></strong>. Tính bằng công thức kiểm định hệ số góc ra đúng hệt t<sub>0</sub> = <strong>29.5804</strong> (sai khác chỉ 1.60e-13).</p>
<p><strong>Phần B (n = 22, r = 0.48, df = 22 − 2 = 20):</strong><br>
<strong>(1)</strong> t<sub>0</sub> = 0.48 × √20 / √(1 − 0.48²) = (0.48 × 4.472136) / √0.7696 = 2.146625 / 0.877268 = <strong>2.4469</strong>.<br>
So với giá trị tới hạn đuôi phải t<sub>0.01, 20</sub> = 2.528 (P = 0.0119 &gt; 0.01). Vì 2.4469 &lt; 2.528 nên <strong>không bác bỏ H<sub>0</sub></strong> ở mức α = 0.01.<br>
<strong>(2)</strong> Kiểm định hai phía mức α = 0.02 chia α/2 = 0.01 vào mỗi đuôi với df = 20, nên hai giá trị tới hạn là <strong>−2.528 và +2.528</strong> (KHÔNG phải ±2.518 — đó là bẫy df = 21!).</p>
<pre><code class="language-python">import math
from statistics import mean, correlation
from tk import *

# Phan A: n = 7 buoi luyen code (x = gio, y = diem test tren thang 100)
xs = [1, 3, 4, 5, 6, 7, 9]
ys = [52, 62, 68, 70, 78, 82, 92]
n = len(xs)
xb, yb = mean(xs), mean(ys)
sxx = sum((x - xb) ** 2 for x in xs)
syy = sum((y - yb) ** 2 for y in ys)
sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))

r = sxy / math.sqrt(sxx * syy)
r_std = correlation(xs, ys)
xs_min = [60 * x for x in xs]
ys_ten = [y / 10.0 for y in ys]
r_scaled = correlation(xs_min, ys_ten)

df = n - 2
t0_corr = r * math.sqrt(df) / math.sqrt(1 - r ** 2)
p_two = 2 * (1 - t_cdf(abs(t0_corr), df))
t_crit_05 = t_ppf(0.975, df)

b1 = sxy / sxx
sse = syy - b1 * sxy
se_b1 = math.sqrt((sse / df) / sxx)
t0_slope = b1 / se_b1

# Phan B: n = 22, r = 0.48
n_b = 22
r_b = 0.48
df_b = n_b - 2
t0_b = r_b * math.sqrt(df_b) / math.sqrt(1 - r_b ** 2)
t_crit_b_right = t_ppf(0.99, df_b)
p_b_right = 1 - t_cdf(t0_b, df_b)
t_crit_b_two_02 = t_ppf(0.99, df_b)
t_crit_b_wrong_df = t_ppf(0.99, n_b - 1)

print("=== Bai 6 Phan A: Tinh tay r, doi don vi va kiem dinh rho = 0 (n = 7) ===")
print("xbar =", xb, " ybar =", yb)
print("Sxx =", round(sxx, 4), " Syy =", round(syy, 4), " Sxy =", round(sxy, 4))
print("r =", round(r, 4), " | stdlib r =", round(r_std, 4), " | sau doi don vi r =", round(r_scaled, 4))
print("t0(rho=0) =", round(t0_corr, 4), " | t0(b1=0) =", round(t0_slope, 4), " | |hieu| =", f"{abs(t0_corr - t0_slope):.2e}")
print("df = n - 2 =", df, " t_0.025,5 =", round(t_crit_05, 4), " P(2p) =", round(p_two, 6))
print("=== Bai 6 Phan B: Kiem dinh mot phia va gia tri toi han (n = 22, r = 0.48) ===")
print("df =", df_b, " t0 =", round(t0_b, 4), " t_0.01,20 =", round(t_crit_b_right, 4), " P(1p phai) =", round(p_b_right, 4))
print("Gia tri toi han hai phia alpha = 0.02: +/-", round(t_crit_b_two_02, 3), "(bay df = 21 la +/-", round(t_crit_b_wrong_df, 3), ")")</code></pre>
<div class="out">=== Bai 6 Phan A: Tinh tay r, doi don vi va kiem dinh rho = 0 (n = 7) ===
xbar = 5  ybar = 72
Sxx = 42  Syy = 1056  Sxy = 210
r = 0.9972  | stdlib r = 0.9972  | sau doi don vi r = 0.9972
t0(rho=0) = 29.5804  | t0(b1=0) = 29.5804  | |hieu| = 1.60e-13
df = n - 2 = 5  t_0.025,5 = 2.5706  P(2p) = 1e-06
=== Bai 6 Phan B: Kiem dinh mot phia va gia tri toi han (n = 22, r = 0.48) ===
df = 20  t0 = 2.4469  t_0.01,20 = 2.528  P(1p phai) = 0.0119
Gia tri toi han hai phia alpha = 0.02: +/- 2.528 (bay df = 21 la +/- 2.518 )</div>

<h3>Lời giải Bài 7</h3>
<ul>
<li><strong>(a) Parabol y = x² + 2:</strong> Vì x đối xứng quanh 0 còn y bằng nhau tại −x và +x nên các tích âm/dương triệt tiêu sạch: S<sub>xy</sub> = 0 ⇒ <strong>r = 0.0000, t<sub>0</sub> = 0.0000, P = 1.0000</strong>. Bài học: r chỉ thấy xu hướng <em>đường thẳng</em>; r = 0 không bao giờ chứng minh hai biến độc lập.</li>
<li><strong>(b) Một điểm đòn bẩy ngoại lai:</strong> Với 6 điểm nhiễu phẳng, <strong>r = −0.2390 (P = 0.6483)</strong> — thuần nhiễu. Thêm duy nhất điểm (20, 45) lập tức phóng tương quan lên <strong>r = +0.9588 (t<sub>0</sub> = 7.5438, P = 0.000648)</strong>! Bài học: luôn vẽ biểu đồ phân tán trước khi tin một giá trị r lớn hay P-value bé.</li>
<li><strong>(c) Biến ẩn lưu lượng tăng theo tháng:</strong> Trên số đếm thô, số người dùng Dark Mode và lỗi 5xx tương quan tới <strong>r = +0.9977 (P ≈ 0.0000)</strong> chỉ vì cả hai đều tăng theo tổng lượt truy cập. Chia cả hai cho tổng lưu lượng thì tương quan sụp về <strong>r = −0.2357 (P = 0.5742)</strong>. Bài học: tương quan ≠ nhân quả; luôn soi biến ẩn về quy mô hay thời gian.</li>
</ul>
<pre><code class="language-python">import math
from statistics import mean, correlation
from tk import *


def quick_corr(xs, ys):
    n = len(xs)
    r = correlation(xs, ys)
    df = n - 2
    t0 = r * math.sqrt(df) / math.sqrt(max(1e-15, 1 - r ** 2))
    p = 2 * (1 - t_cdf(abs(t0), df))
    return r, t0, p


# (a) Phi tuyen hoan hao y = x^2 + 2
xa = [-3, -2, -1, 0, 1, 2, 3]
ya = [x * x + 2 for x in xa]
ra, ta, pa = quick_corr(xa, ya)

# (b) 6 diem phang + 1 diem don bay ngoai lai
xb_base = [1, 2, 3, 4, 5, 6]
yb_base = [10, 11, 9, 10, 11, 9]
rb0, tb0, pb0 = quick_corr(xb_base, yb_base)
xb_out = xb_base + [20]
yb_out = yb_base + [45]
rb1, tb1, pb1 = quick_corr(xb_out, yb_out)

# (c) Tuong quan gia do bien an "tong luu luong tang theo thang" (8 thang, so gia dinh)
traffic_k = [10, 15, 20, 28, 35, 44, 52, 65]
dark_users = [3100, 4620, 6100, 8680, 10550, 13400, 15800, 19600]
err_5xx = [21, 28, 42, 53, 72, 85, 106, 128]
rc_raw, tc_raw, pc_raw = quick_corr(dark_users, err_5xx)
dark_rate = [d / (t * 1000.0) for d, t in zip(dark_users, traffic_k)]
err_rate = [e / (t * 1000.0) for e, t in zip(err_5xx, traffic_k)]
rc_norm, tc_norm, pc_norm = quick_corr(dark_rate, err_rate)

print("=== Bai 7: Ba phan vi du so cho 3 bay lon cua tuong quan ===")
print("(a) Parabol y = x^2 + 2 (n=7): r =", round(ra, 4), " t0 =", round(ta, 4), " P =", round(pa, 4))
print("(b) 6 diem nhieu phang:        r =", round(rb0, 4), " t0 =", round(tb0, 4), " P =", round(pb0, 4))
print("(b) Them 1 diem (20, 45):      r =", round(rb1, 4), " t0 =", round(tb1, 4), " P =", round(pb1, 6))
print("(c) Dem tho (DarkMode vs 5xx): r =", round(rc_raw, 4), " t0 =", round(tc_raw, 4), " P =", round(pc_raw, 6))
print("(c) Sau chia tong traffic:     r =", round(rc_norm, 4), " t0 =", round(tc_norm, 4), " P =", round(pc_norm, 4))</code></pre>
<div class="out">=== Bai 7: Ba phan vi du so cho 3 bay lon cua tuong quan ===
(a) Parabol y = x^2 + 2 (n=7): r = 0.0  t0 = 0.0  P = 1.0
(b) 6 diem nhieu phang:        r = -0.239  t0 = -0.4924  P = 0.6483
(b) Them 1 diem (20, 45):      r = 0.9588  t0 = 7.5438  P = 0.000648
(c) Dem tho (DarkMode vs 5xx): r = 0.9977  t0 = 35.8395  P = 0.0
(c) Sau chia tong traffic:     r = -0.2357  t0 = -0.594  P = 0.5742</div>

<h3>Lời giải Bài 8</h3>
<p><strong>(a) Đường hồi quy &amp; dự báo (n = 16):</strong><br>
x̄ = 1,920 / 16 = 120.0, &nbsp; ȳ = 960 / 16 = 60.0.<br>
S<sub>xx</sub> = 262,400 − 1,920² / 16 = 262,400 − 230,400 = <strong>32,000</strong><br>
S<sub>xy</sub> = 128,000 − (1,920 × 960) / 16 = 128,000 − 115,200 = <strong>12,800</strong><br>
S<sub>yy</sub> = 62,846 − 960² / 16 = 62,846 − 57,600 = <strong>5,246</strong><br>
β̂<sub>1</sub> = 12,800 / 32,000 = <strong>0.4000</strong> %/kết nối &nbsp;·&nbsp; β̂<sub>0</sub> = 60 − 0.40(120) = <strong>12.0000</strong> %.<br>
Phương trình hồi quy: <strong>ŷ = 12 + 0.40x</strong>.<br>
Tại x = 140 (trong [40, 200] — nội suy hợp lệ): ŷ = 12 + 0.40(140) = <strong>68.0%</strong>.<br>
Tại x = 400 (xa ngoài [40, 200] — ngoại suy): ŷ = 12 + 0.40(400) = <strong>172.0%</strong>, vô lý về mặt vật lý vì tải CPU không thể vượt quá 100%!</p>
<p><strong>(b) Phương sai nhiễu, sai số chuẩn và R² (df = 16 − 2 = 14):</strong><br>
SS<sub>R</sub> = 0.40 × 12,800 = <strong>5,120.0</strong> &nbsp;·&nbsp; SS<sub>E</sub> = 5,246 − 5,120 = <strong>126.0</strong>.<br>
σ̂² = 126 / 14 = <strong>9.0000</strong> &nbsp;·&nbsp; σ̂ = √9 = <strong>3.0000%</strong>.<br>
se(β̂<sub>1</sub>) = √(9 / 32,000) = 3 / 178.8854 = <strong>0.0168</strong>.<br>
se(β̂<sub>0</sub>) = √(9 × (1/16 + 120² / 32,000)) = √(9 × (0.0625 + 0.45)) = √4.6125 = <strong>2.1477</strong>.<br>
R² = 5,120 / 5,246 = <strong>0.9760</strong> (97.60% biến thiên tải CPU được giải thích bởi số kết nối đang hoạt động).</p>
<p><strong>(c) Kiểm định một phía hệ số góc &amp; bảng ANOVA:</strong><br>
Cho H<sub>0</sub>: β<sub>1</sub> = 0.35 đối đầu H<sub>1</sub>: β<sub>1</sub> &gt; 0.35 ở α = 0.05:<br>
t<sub>0</sub> = (0.40 − 0.35) / 0.0167705 = <strong>2.9814</strong> &gt; t<sub>0.05, 14</sub> = 1.761 (P = 0.0050 &lt; 0.05) ⇒ <strong>bác bỏ H<sub>0</sub></strong>: hệ thống cần phát cảnh báo dung lượng.<br>
Bảng ANOVA cho H<sub>0</sub>: β<sub>1</sub> = 0: MS<sub>R</sub> = 5,120 / 1 = 5,120, MS<sub>E</sub> = 126 / 14 = 9.0, <strong>F<sub>0</sub> = 5,120 / 9 = 568.8889</strong>. Còn t<sub>0</sub>(β<sub>1</sub> = 0) = 0.40 / 0.0167705 = 23.8514, và 23.8514² = <strong>568.8889 = F<sub>0</sub></strong> ✓.</p>
<p><strong>(d) Tương quan &amp; kiểm định H<sub>0</sub>: ρ = 0 ở α = 0.01:</strong><br>
r = 12,800 / √(32,000 × 5,246) = <strong>0.9879</strong>.<br>
t<sub>0</sub>(ρ = 0) = 23.8514 (giữ đủ độ chính xác của r). Vì |23.8514| &gt; t<sub>0.005, 14</sub> = 2.977 (P ≈ 0.0000) nên <strong>bác bỏ H<sub>0</sub></strong>. Và t<sub>0</sub>(ρ = 0)² = <strong>568.8889 = F<sub>0</sub></strong> ✓.</p>
<pre><code class="language-python">import math
from tk import *

# Bai 8: De tieng Anh dai — Cloud Infrastructure Telemetry Study (n = 16)
n = 16
sx = 1920.0
sy = 960.0
sxx_raw = 262400.0
syy_raw = 62846.0
sxy_raw = 128000.0

xb = sx / n
yb = sy / n
sxx = sxx_raw - sx ** 2 / n
syy = syy_raw - sy ** 2 / n
sxy = sxy_raw - sx * sy / n

b1 = sxy / sxx
b0 = yb - b1 * xb
yhat_140 = b0 + b1 * 140.0
yhat_400 = b0 + b1 * 400.0

ssr = b1 * sxy
sse = syy - ssr
df = n - 2
s2 = sse / df
s = math.sqrt(s2)
se_b1 = math.sqrt(s2 / sxx)
se_b0 = math.sqrt(s2 * (1 / n + (xb ** 2) / sxx))
r2 = ssr / syy

t0_035 = (b1 - 0.35) / se_b1
p_right_035 = 1 - t_cdf(t0_035, df)
t_crit_05_one = t_ppf(0.95, df)

t0_zero = b1 / se_b1
f0 = ssr / s2

r = sxy / math.sqrt(sxx * syy)
t0_corr = r * math.sqrt(df) / math.sqrt(1 - r ** 2)
t_crit_01_two = t_ppf(0.995, df)
p_corr_two = 2 * (1 - t_cdf(abs(t0_corr), df))

print("=== Bai 8: Cloud Infrastructure Telemetry Study (n = 16) ===")
print("(a) xbar =", xb, " ybar =", yb, " Sxx =", sxx, " Sxy =", sxy, " Syy =", syy)
print("(a) b1 =", round(b1, 4), " b0 =", round(b0, 4))
print("(a) Du bao noi suy x = 140: yhat =", round(yhat_140, 4), "% | Ngoai suy x = 400: yhat =", round(yhat_400, 4), "% (vo ly &gt; 100%)")
print("(b) SSR =", round(ssr, 4), " SSE =", round(sse, 4), " df =", df, " sigma_hat^2 =", round(s2, 4), " sigma_hat =", round(s, 4))
print("(b) se(b1) =", round(se_b1, 4), " se(b0) =", round(se_b0, 4), " R^2 =", round(r2, 4))
print("(c) H0: b1 = 0.35 vs &gt; 0.35: t0 =", round(t0_035, 4), " t_0.05,14 =", round(t_crit_05_one, 4), " P(1p) =", round(p_right_035, 4))
print("(c) ANOVA (H0: b1 = 0): MSR =", round(ssr, 4), " MSE =", round(s2, 4), " F0 =", round(f0, 4), " t0(b1=0)^2 =", round(t0_zero ** 2, 4))
print("(d) r =", round(r, 4), " t0(rho=0) =", round(t0_corr, 4), " t_0.005,14 =", round(t_crit_01_two, 4), " P(2p) =", round(p_corr_two, 8))
print("(d) Kiem t0(rho=0)^2 =", round(t0_corr ** 2, 4), " == F0 =", round(f0, 4))</code></pre>
<div class="out">=== Bai 8: Cloud Infrastructure Telemetry Study (n = 16) ===
(a) xbar = 120.0  ybar = 60.0  Sxx = 32000.0  Sxy = 12800.0  Syy = 5246.0
(a) b1 = 0.4  b0 = 12.0
(a) Du bao noi suy x = 140: yhat = 68.0 % | Ngoai suy x = 400: yhat = 172.0 % (vo ly &gt; 100%)
(b) SSR = 5120.0  SSE = 126.0  df = 14  sigma_hat^2 = 9.0  sigma_hat = 3.0
(b) se(b1) = 0.0168  se(b0) = 2.1477  R^2 = 0.976
(c) H0: b1 = 0.35 vs &gt; 0.35: t0 = 2.9814  t_0.05,14 = 1.7613  P(1p) = 0.005
(c) ANOVA (H0: b1 = 0): MSR = 5120.0  MSE = 9.0  F0 = 568.8889  t0(b1=0)^2 = 568.8889
(d) r = 0.9879  t0(rho=0) = 23.8514  t_0.005,14 = 2.9768  P(2p) = 0.0
(d) Kiem t0(rho=0)^2 = 568.8889  == F0 = 568.8889</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Đừng học thuộc vẹt ba định lý quan trọng nhất Chương 10 — hãy tự tay chạy <code>11-mo-phong.py</code> qua M = 4,000 thế giới mô phỏng để THẤY TẬN MẮT: (A) vì sao chia SS<sub>E</sub> cho n − 2 bắn trúng phương sai thật σ² = 9.0 (9.0011) còn chia n − 1 hay n đều lệch thấp, vì sao df = n − 2 giữ báo động giả đúng 5% còn z = 1.96 đẩy vọt gần gấp đôi, và vì sao t<sub>0</sub>(β<sub>1</sub>) = t<sub>0</sub>(ρ), F<sub>0</sub> = t<sub>0</sub>² khớp tới 14 chữ số thập phân; (B) vì sao nhiễu độc lập thuần (ρ = 0) với mẫu nhỏ n = 6 vẫn ăn may |r| ≥ 0.60 tới hơn <strong>20%</strong> số lần, còn lên n = 30 thì gần như biến mất.</p>
<pre><code class="language-python">import math
import random
from statistics import mean
from tk import *

random.seed(10711)

# Mo phong A: H0: beta1 = 0 DUNG, sigma^2 = 9.0, n = 8, M = 4000
M = 4000
n = 8
xs = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0]
xb = mean(xs)
sxx = sum((x - xb) ** 2 for x in xs)
crit_n2 = t_ppf(0.975, n - 2)
crit_n1 = t_ppf(0.975, n - 1)
crit_z = z_ppf(0.975)

sum_s2_n2 = sum_s2_n1 = sum_s2_n = 0.0
rej_n2 = rej_n1 = rej_z = 0
max_diff_t = 0.0
max_diff_f = 0.0

for _ in range(M):
    ys = [20.0 + random.gauss(0.0, 3.0) for _ in range(n)]
    yb = mean(ys)
    syy = sum((y - yb) ** 2 for y in ys)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    b1 = sxy / sxx
    ssr = b1 * sxy
    sse = syy - ssr
    s2_n2 = sse / (n - 2)
    sum_s2_n2 += s2_n2
    sum_s2_n1 += sse / (n - 1)
    sum_s2_n += sse / n
    se_b1 = math.sqrt(s2_n2 / sxx)
    t_b1 = b1 / se_b1
    r = sxy / math.sqrt(sxx * syy)
    t_r = r * math.sqrt(n - 2) / math.sqrt(1 - r ** 2)
    f0 = ssr / s2_n2
    max_diff_t = max(max_diff_t, abs(t_b1 - t_r))
    max_diff_f = max(max_diff_f, abs(f0 - t_b1 ** 2))
    if abs(t_b1) &gt; crit_n2:
        rej_n2 += 1
    if abs(t_b1) &gt; crit_n1:
        rej_n1 += 1
    if abs(t_b1) &gt; crit_z:
        rej_z += 1

print("=== Mo phong A (H0: b1 = 0 DUNG, sigma^2 = 9.0, n = 8, M = 4000) ===")
print("Trung binh SSE/(n - 2) =", round(sum_s2_n2 / M, 4), "(khong chech -&gt; 9.0)")
print("Trung binh SSE/(n - 1) =", round(sum_s2_n1 / M, 4), "(chech thap)")
print("Trung binh SSE/n       =", round(sum_s2_n / M, 4), "(chech thap nang)")
print("Bao dong gia alpha=0.05: df=n-2:", round(rej_n2 / M, 4), "| df=n-1:", round(rej_n1 / M, 4), "| z=1.96:", round(rej_z / M, 4))
print("Kiem dong nhat: max |t(b1) - t(rho)| =", f"{max_diff_t:.2e}", "| max |F0 - t^2| =", f"{max_diff_f:.2e}")

# Mo phong B: Nhieu thuan (rho = 0), so tan suat an may |r| &gt;= 0.60 khi n = 6 vs n = 30
print("=== Mo phong B (rho = 0, nhieu doc lap, M = 4000) ===")
bins = [0] * 10
for n_s in (6, 30):
    big_r = 0
    for _ in range(M):
        ux = [random.gauss(0.0, 1.0) for _ in range(n_s)]
        uy = [random.gauss(0.0, 1.0) for _ in range(n_s)]
        mx, my = mean(ux), mean(uy)
        vx = sum((a - mx) ** 2 for a in ux)
        vy = sum((b - my) ** 2 for b in uy)
        vxy = sum((a - mx) * (b - my) for a, b in zip(ux, uy))
        rv = vxy / math.sqrt(vx * vy)
        if abs(rv) &gt;= 0.60:
            big_r += 1
        if n_s == 6:
            idx = min(9, max(0, int((rv + 1.0) * 5)))
            bins[idx] += 1
    print(f"n = {n_s:2d}: ti le an may |r| &gt;= 0.60 la {big_r / M:.4f} ({big_r}/{M})")

print("Phan bo r khi rho = 0, n = 6 (moi '#' ~ 40 mau):")
for i, cnt in enumerate(bins):
    lo = -1.0 + i * 0.2
    hi = lo + 0.2
    bar = "#" * (cnt // 40)
    print(f"  [{lo:+4.1f}, {hi:+4.1f}): {cnt:4d} {bar}")</code></pre>
<div class="out">=== Mo phong A (H0: b1 = 0 DUNG, sigma^2 = 9.0, n = 8, M = 4000) ===
Trung binh SSE/(n - 2) = 9.0011 (khong chech -&gt; 9.0)
Trung binh SSE/(n - 1) = 7.7153 (chech thap)
Trung binh SSE/n       = 6.7509 (chech thap nang)
Bao dong gia alpha=0.05: df=n-2: 0.047 | df=n-1: 0.0525 | z=1.96: 0.0922
Kiem dong nhat: max |t(b1) - t(rho)| = 6.04e-14 | max |F0 - t^2| = 2.84e-14
=== Mo phong B (rho = 0, nhieu doc lap, M = 4000) ===
n =  6: ti le an may |r| &gt;= 0.60 la 0.2065 (826/4000)
n = 30: ti le an may |r| &gt;= 0.60 la 0.0005 (2/4000)
Phan bo r khi rho = 0, n = 6 (moi '#' ~ 40 mau):
  [-1.0, -0.8):  100 ##
  [-0.8, -0.6):  298 #######
  [-0.6, -0.4):  451 ###########
  [-0.4, -0.2):  576 ##############
  [-0.2, +0.0):  583 ##############
  [+0.0, +0.2):  578 ##############
  [+0.2, +0.4):  554 #############
  [+0.4, +0.6):  432 ##########
  [+0.6, +0.8):  314 #######
  [+0.8, +1.0):  114 ##</div>

<h3>🚀 Thử thách thêm</h3>
<p>Dành cho bạn muốn đào sâu trước khi học sang Machine Learning hay Khoa học dữ liệu — thử hai thí nghiệm gọn sau (<code>12-thu-thach.py</code>):</p>
<ol>
<li><strong>Ngoại lai ở tâm vs điểm đòn bẩy ở biên:</strong> Bắt đầu từ 6 điểm nằm khít trên y = 10 + 2x (x = 1..6), so sánh khi thêm một điểm vọt lên +20 ngay giữa tâm x = x̄ = 3.5 với khi thêm một điểm lệch −20 ở biên xa x = 15. Vì sao điểm ngoại lai ngay giữa tâm giữ nguyên <strong>β̂<sub>1</sub> = 2.0 không nhúc nhích</strong>, còn điểm ở biên lại bẻ gãy β̂<sub>1</sub> xuống 0.4934?</li>
<li><strong>Thoát bẫy dữ liệu cong:</strong> Trên 8 điểm chạy theo parabol y ≈ 4 + 12x − 1.5x², hồi quy tuyến tính đơn chỉ đạt R² = 0.1958 và SS<sub>E</sub> khổng lồ 379.47. Thêm cột bậc hai x² và giải hệ phương trình chuẩn 3×3 bằng Python thuần — nhìn SS<sub>E</sub> rơi xuống 0.2674 và R² vọt lên 0.9994!</li>
</ol>
<pre><code class="language-python">import math
from statistics import mean

# Thu thach 1: Diem don bay o bien x vs diem ngoai lai o giua xbar
x_base = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0]
y_base = [12.0, 14.0, 16.0, 18.0, 20.0, 22.0]  # dung y = 10 + 2x


def fit_simple(xs, ys):
    xb, yb = mean(xs), mean(ys)
    sxx = sum((x - xb) ** 2 for x in xs)
    syy = sum((y - yb) ** 2 for y in ys)
    sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
    b1 = sxy / sxx
    b0 = yb - b1 * xb
    r2 = (b1 * sxy) / syy
    sse = syy - b1 * sxy
    return b0, b1, r2, sse


b0_0, b1_0, r2_0, _ = fit_simple(x_base, y_base)
b0_mid, b1_mid, r2_mid, _ = fit_simple(x_base + [3.5], y_base + [37.0])
b0_edge, b1_edge, r2_edge, _ = fit_simple(x_base + [15.0], y_base + [20.0])

print("=== Thu thach 1: Diem ngoai lai o giua (x = xbar) vs o bien (high leverage) ===")
print("Goc (y = 10 + 2x):        b0 =", round(b0_0, 4), " b1 =", round(b1_0, 4), " R^2 =", round(r2_0, 4))
print("Them (3.5, 37) [o giua]:  b0 =", round(b0_mid, 4), " b1 =", round(b1_mid, 4), " R^2 =", round(r2_mid, 4))
print("Them (15, 20)  [o bien]:  b0 =", round(b0_edge, 4), " b1 =", round(b1_edge, 4), " R^2 =", round(r2_edge, 4))

# Thu thach 2: Du lieu cong bac hai — hoi quy tuyen tinh don vs hoi quy bac 2 (giai he 3x3 thuan Python)
xs2 = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0]
ys2 = [14.2, 22.1, 26.8, 28.0, 26.4, 21.8, 14.5, 4.2]
b0_l, b1_l, r2_l, sse_l = fit_simple(xs2, ys2)


def solve_3x3(A, b):
    M = [row[:] + [rhs] for row, rhs in zip(A, b)]
    for col in range(3):
        piv = max(range(col, 3), key=lambda r: abs(M[r][col]))
        M[col], M[piv] = M[piv], M[col]
        for r in range(col + 1, 3):
            fac = M[r][col] / M[col][col]
            for c in range(col, 4):
                M[r][c] -= fac * M[col][c]
    sol = [0.0] * 3
    for r in range(2, -1, -1):
        sol[r] = (M[r][3] - sum(M[r][c] * sol[c] for c in range(r + 1, 3))) / M[r][r]
    return sol


s0 = float(len(xs2))
s1 = sum(xs2)
s2 = sum(x ** 2 for x in xs2)
s3 = sum(x ** 3 for x in xs2)
s4 = sum(x ** 4 for x in xs2)
ty0 = sum(ys2)
ty1 = sum(x * y for x, y in zip(xs2, ys2))
ty2 = sum((x ** 2) * y for x, y in zip(xs2, ys2))
c0, c1, c2 = solve_3x3([[s0, s1, s2], [s1, s2, s3], [s2, s3, s4]], [ty0, ty1, ty2])
yb2 = mean(ys2)
sst2 = sum((y - yb2) ** 2 for y in ys2)
sse_q = sum((y - (c0 + c1 * x + c2 * x * x)) ** 2 for x, y in zip(xs2, ys2))
r2_q = 1.0 - sse_q / sst2

print("=== Thu thach 2: Du lieu cong — Bac 1 vs Bac 2 ===")
print("Hoi quy tuyen tinh don: yhat =", round(b0_l, 4), "+", round(b1_l, 4), "* x | SSE =", round(sse_l, 4), "| R^2 =", round(r2_l, 4))
print("Hoi quy bac 2:          yhat =", round(c0, 4), "+", round(c1, 4), "* x +", round(c2, 4), "* x^2 | SSE =", round(sse_q, 4), "| R^2 =", round(r2_q, 4))</code></pre>
<div class="out">=== Thu thach 1: Diem ngoai lai o giua (x = xbar) vs o bien (high leverage) ===
Goc (y = 10 + 2x):        b0 = 10.0  b1 = 2.0  R^2 = 1.0
Them (3.5, 37) [o giua]:  b0 = 12.8571  b1 = 2.0  R^2 = 0.1696
Them (15, 20)  [o bien]:  b0 = 14.8908  b1 = 0.4934  R^2 = 0.41
=== Thu thach 2: Du lieu cong — Bac 1 vs Bac 2 ===
Hoi quy tuyen tinh don: yhat = 26.425 + -1.4833 * x | SSE = 379.4683 | R^2 = 0.1958
Hoi quy bac 2:          yhat = 3.8893 + 12.0381 * x + -1.5024 * x^2 | SSE = 0.2674 | R^2 = 0.9994</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong đề thi thật MAS291 (Final Exam và Progress Test 3), Chương 10 (Montgomery Ch11) luôn xuất hiện ở cụm câu cuối với cấu trúc rất rõ: vài câu lý thuyết nhanh (định nghĩa phần dư, đơn vị, df = n − 2, ý nghĩa hệ số góc và r = ±1) kèm các bài tính nhanh (tìm tung độ gốc từ 5 tổng, dự báo từ slope/intercept cho sẵn, tính se(β̂<sub>0</sub>) hoặc se(β̂<sub>1</sub>), suy SS<sub>R</sub> từ SS<sub>T</sub> và r, tính t<sub>0</sub> với mốc khác 0 từ bảng kết quả máy tính/Excel, và tra giá trị tới hạn cho kiểm định ρ = 0). Thử sức năm câu trắc nghiệm kiểu FE dưới đây trước khi xem lời giải (mọi đáp số kiểm bằng <code>13-de-thi.py</code>):</p>
<ol>
<li><strong>Câu 1.</strong> Cho n = 8 cặp (x, y) với Σx<sub>i</sub> = 40, Σy<sub>i</sub> = 520, Σx<sub>i</sub>² = 264 và Σx<sub>i</sub>y<sub>i</sub> = 2,312. Tung độ gốc β̂<sub>0</sub> của đường hồi quy ước lượng y theo x là bao nhiêu?<br>
A. 42.5000 &nbsp;·&nbsp; B. 21.2121 &nbsp;·&nbsp; <strong>C. 87.5000</strong> &nbsp;·&nbsp; D. 297.5000<br>
<em>Lời giải:</em> x̄ = 5, ȳ = 65, S<sub>xx</sub> = 264 − 40²/8 = 64, S<sub>xy</sub> = 2,312 − (40 × 520)/8 = −288 ⇒ β̂<sub>1</sub> = −288 / 64 = −4.5 ⇒ β̂<sub>0</sub> = 65 − (−4.5)(5) = <strong>87.5000 (C)</strong>. <em>Vì sao A (42.5) hấp dẫn mà sai:</em> cộng nhầm 65 + (−4.5)(5) thay vì trừ! <em>Vì sao D (297.5) sai:</em> đảo nhầm thành x̄ − β̂<sub>1</sub>ȳ.</li>
<li><strong>Câu 2.</strong> Một hồi quy tuyến tính đơn trên n = 7 quan sát cho SS<sub>E</sub> = 18.0, x̄ = 5 và S<sub>xx</sub> = 30.0. Giá trị se(β̂<sub>0</sub>) là bao nhiêu?<br>
A. 1.7113 &nbsp;·&nbsp; <strong>B. 1.8746</strong> &nbsp;·&nbsp; C. 1.0556 &nbsp;·&nbsp; D. 1.7321<br>
<em>Lời giải:</em> σ̂² = 18.0 / (7 − 2) = 3.6 ⇒ se(β̂<sub>0</sub>) = √(3.6 × (1/7 + 25/30)) = √(3.6 × 0.976190) = <strong>1.8746 (B)</strong>. <em>Vì sao A (1.7113) hấp dẫn mà sai:</em> chia nhầm SS<sub>E</sub> cho n − 1 = 6 thay vì n − 2 = 5! <em>Vì sao C (1.0556) sai:</em> quên bình phương x̄.</li>
<li><strong>Câu 3.</strong> Kết quả máy tính của một hồi quy đơn với n = 25 quan sát ghi: Intercept Coeff = 8.40 (SE = 2.80), X Variable Coeff = 1.15 (SE = 0.25). Thống kê kiểm định t<sub>0</sub> cho giả thuyết không H<sub>0</sub>: β<sub>0</sub> = 5.60 là bao nhiêu?<br>
<strong>A. 1.0000</strong> &nbsp;·&nbsp; B. 3.0000 &nbsp;·&nbsp; C. 4.6000 &nbsp;·&nbsp; D. 11.2000<br>
<em>Lời giải:</em> t<sub>0</sub> = (8.40 − 5.60) / 2.80 = 2.80 / 2.80 = <strong>1.0000 (A)</strong>. <em>Vì sao B (3.0000) hấp dẫn mà sai:</em> lấy 8.40 / 2.80 — đó là <code>t Stat</code> mặc định của Excel để kiểm định H<sub>0</sub>: β<sub>0</sub> = 0!</li>
<li><strong>Câu 4.</strong> Một hồi quy tuyến tính đơn có SS<sub>T</sub> = 420,000 và hệ số tương quan mẫu r = −0.80. Tổng bình phương hồi quy SS<sub>R</sub> bằng bao nhiêu?<br>
A. 336,000 &nbsp;·&nbsp; B. 151,200 &nbsp;·&nbsp; C. −336,000 &nbsp;·&nbsp; <strong>D. 268,800</strong><br>
<em>Lời giải:</em> R² = (−0.80)² = 0.64 ⇒ SS<sub>R</sub> = 0.64 × 420,000 = <strong>268,800 (D)</strong>. <em>Vì sao A (336,000) hấp dẫn mà sai:</em> nhân 0.80 × 420,000 mà quên bình phương r! <em>Vì sao B (151,200) sai:</em> đó là SS<sub>E</sub> = (1 − 0.64) × 420,000.</li>
<li><strong>Câu 5.</strong> Một mẫu n = 18 cặp cho r = 0.60. Khi kiểm định H<sub>0</sub>: ρ = 0 đối đầu H<sub>1</sub>: ρ ≠ 0 ở mức α = 0.05, thống kê kiểm định t<sub>0</sub> và giá trị tới hạn dương là bao nhiêu?<br>
A. t<sub>0</sub> = 3.0000, tới hạn = 2.110 &nbsp;·&nbsp; B. t<sub>0</sub> = 3.0000, tới hạn = 1.746 &nbsp;·&nbsp; <strong>C. t<sub>0</sub> = 3.0000, tới hạn = 2.120</strong> &nbsp;·&nbsp; D. t<sub>0</sub> = 3.0923, tới hạn = 2.110<br>
<em>Lời giải:</em> df = 18 − 2 = 16; t<sub>0</sub> = 0.60 × √16 / √(1 − 0.36) = 2.40 / 0.80 = <strong>3.0000</strong>; giá trị tới hạn hai phía t<sub>0.025, 16</sub> = <strong>2.120 (C)</strong>. <em>Vì sao A (2.110) và D (3.0923) hấp dẫn mà sai:</em> dùng nhầm df = n − 1 = 17! <em>Vì sao B (1.746) sai:</em> tra nhầm cột một phía t<sub>0.05, 16</sub>.</li>
</ol>
<pre><code class="language-python">import math
from tk import *

print("=== Kiem 5 cau trac nghiem muc De thi hay hoi ===")

# Cau 1: n = 8, sum(x) = 40, sum(y) = 520, sum(x^2) = 264, sum(xy) = 2312 -&gt; tim b0
n1, sx1, sy1, sxx1_raw, sxy1_raw = 8, 40.0, 520.0, 264.0, 2312.0
xb1, yb1 = sx1 / n1, sy1 / n1
sxx1 = sxx1_raw - sx1 ** 2 / n1
sxy1 = sxy1_raw - sx1 * sy1 / n1
b1_1 = sxy1 / sxx1
b0_1 = yb1 - b1_1 * xb1
trap1_swap = xb1 - b1_1 * yb1
trap1_raw = yb1 - (sxy1_raw / sxx1_raw) * xb1
trap1_sign = yb1 + b1_1 * xb1
print("Cau 1: Sxx =", sxx1, " Sxy =", sxy1, " b1 =", round(b1_1, 4), " b0 =", round(b0_1, 4),
      "| bay:", round(trap1_sign, 4), round(trap1_raw, 4), round(trap1_swap, 4))

# Cau 2: n = 7, SSE = 18.0, xbar = 5, Sxx = 30.0 -&gt; tim se(b0)
n2, sse2, xb2, sxx2 = 7, 18.0, 5.0, 30.0
s2_2 = sse2 / (n2 - 2)
se_b0_2 = math.sqrt(s2_2 * (1 / n2 + (xb2 ** 2) / sxx2))
trap2_n1 = math.sqrt((sse2 / (n2 - 1)) * (1 / n2 + (xb2 ** 2) / sxx2))
trap2_no_sq = math.sqrt(s2_2 * (1 / n2 + xb2 / sxx2))
trap2_no_invn = math.sqrt(s2_2 * ((xb2 ** 2) / sxx2))
print("Cau 2: s^2 =", round(s2_2, 4), " se(b0) =", round(se_b0_2, 4),
      "| bay:", round(trap2_n1, 4), round(trap2_no_sq, 4), round(trap2_no_invn, 4))

# Cau 3: n = 25, Intercept Coeff = 8.40, SE = 2.80; Slope Coeff = 1.15, SE = 0.25 -&gt; H0: b0 = 5.60
t0_3 = (8.40 - 5.60) / 2.80
trap3_tstat = 8.40 / 2.80
trap3_slope_se = (8.40 - 5.60) / 0.25
trap3_slope_t = 1.15 / 0.25
print("Cau 3: t0(b0=5.60) =", round(t0_3, 4),
      "| bay:", round(trap3_tstat, 4), round(trap3_slope_t, 4), round(trap3_slope_se, 4))

# Cau 4: SST = 420000, r = -0.80 -&gt; tim SSR
sst4, r4 = 420000.0, -0.80
ssr4 = (r4 ** 2) * sst4
trap4_nosq = abs(r4) * sst4
trap4_sse = (1 - r4 ** 2) * sst4
trap4_neg = r4 * sst4
print("Cau 4: SSR =", round(ssr4, 4),
      "| bay:", round(trap4_nosq, 4), round(trap4_sse, 4), round(trap4_neg, 4))

# Cau 5: n = 18, r = 0.60, kiem dinh H0: rho = 0 vs H1: rho != 0, alpha = 0.05
n5, r5 = 18, 0.60
df5 = n5 - 2
t0_5 = r5 * math.sqrt(df5) / math.sqrt(1 - r5 ** 2)
tcrit_5 = t_ppf(0.975, df5)
trap5_df17 = t_ppf(0.975, n5 - 1)
trap5_one = t_ppf(0.95, df5)
trap5_t_n1 = r5 * math.sqrt(n5 - 1) / math.sqrt(1 - r5 ** 2)
print("Cau 5: df =", df5, " t0 =", round(t0_5, 4), " t_0.025,16 =", round(tcrit_5, 3),
      "| bay df=17:", round(trap5_df17, 3), "| 1-sided:", round(trap5_one, 3), "| t0(n-1):", round(trap5_t_n1, 4))</code></pre>
<div class="out">=== Kiem 5 cau trac nghiem muc De thi hay hoi ===
Cau 1: Sxx = 64.0  Sxy = -288.0  b1 = -4.5  b0 = 87.5 | bay: 42.5 21.2121 297.5
Cau 2: s^2 = 3.6  se(b0) = 1.8746 | bay: 1.7113 1.0556 1.7321
Cau 3: t0(b0=5.60) = 1.0 | bay: 3.0 4.6 11.2
Cau 4: SSR = 268800.0 | bay: 336000.0 151200.0 -336000.0
Cau 5: df = 16  t0 = 3.0  t_0.025,16 = 2.12 | bay df=17: 2.11 | 1-sided: 1.746 | t0(n-1): 3.0923</div>
<p><strong>Mẹo tự kiểm nhanh trong phòng thi:</strong> (1) S<sub>xx</sub>, S<sub>yy</sub>, SS<sub>R</sub>, SS<sub>E</sub>, σ̂², se, F<sub>0</sub> và R² không bao giờ được âm; (2) r luôn nằm trong [−1, +1] và cùng dấu với β̂<sub>1</sub>, S<sub>xy</sub>; (3) luôn có SS<sub>R</sub> ≤ SS<sub>T</sub> và R² ≤ 1; (4) mỗi khi tìm xong đường hồi quy, bấm nhanh β̂<sub>0</sub> + β̂<sub>1</sub>x̄ xem có ra đúng ȳ không!</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trên một nền tảng web thật như <code>cuongthai.com</code> (Node.js/Express + PostgreSQL — <em>toàn bộ số liệu bên dưới là số giả định để minh hoạ</em>), kỹ sư backend dùng hồi quy tuyến tính ngay trong PostgreSQL (<code>REGR_SLOPE</code>, <code>REGR_INTERCEPT</code>, <code>REGR_R2</code>, <code>CORR</code>) hoặc Python để dự báo độ trễ API p95 khi lưu lượng tăng — và dựa vào chẩn đoán phần dư để chặn hai rủi ro thực chiến: (1) một cú tạm dừng thu gom rác (GC pause) ở x = 150 người dùng thổi phồng σ̂ từ 0.39 ms lên 20.40 ms, và (2) ngoại suy đường thẳng sạch vượt qua điểm bão hoà DB connection pool (dự báo 155.75 ms ở 400 người dùng trong khi thực tế nhảy vọt lên 520 ms!). Chạy <code>14-cong-ty.py</code> để thấy rõ cả hai tình huống:</p>
<pre><code class="language-python">import math
from statistics import mean, linear_regression, correlation

# So lieu GIA DINH cua cuongthai.com: so nguoi dung dong thoi (x) vs do tre p95 API (y, ms)
# Giai doan van hanh binh thuong: 50..250 users (co 1 cu GC pause tai x = 150)
x_norm = [50, 75, 100, 125, 150, 175, 200, 225, 250]
y_norm = [42, 51, 58, 67, 132, 83, 91, 99, 107]
# Them 3 diem qua tai bao hoa DB connection pool (300..400 users)
x_over = x_norm + [300, 350, 400]
y_over = y_norm + [185, 310, 520]


def analyze(label, xs, ys):
    n = len(xs)
    lr = linear_regression(xs, ys)
    r = correlation(xs, ys)
    r2 = r ** 2
    resids = [y - (lr.intercept + lr.slope * x) for x, y in zip(xs, ys)]
    sse = sum(e * e for e in resids)
    s = math.sqrt(sse / (n - 2))
    flags = [(x, y, round(e, 2)) for x, y, e in zip(xs, ys, resids) if abs(e) &gt; 2 * s]
    print(f"[{label}] n={n}: yhat = {lr.intercept:.2f} + {lr.slope:.4f}*x | r={r:.4f} | R^2={r2:.4f} | s={s:.2f} ms")
    print("  Diem nghi ngo |e| &gt; 2s:", flags)
    return lr, s


print("=== O cong ty: Du bao tai API p95 cuongthai.com (so gia dinh) ===")
lr_all, _ = analyze("Vung thuong (co GC spike x=150)", x_norm, y_norm)
x_clean = [x for x in x_norm if x != 150]
y_clean = [y for x, y in zip(x_norm, y_norm) if x != 150]
lr_clean, _ = analyze("Vung thuong (sau khi tach GC spike)", x_clean, y_clean)
print("  Du bao noi suy x = 240 (mo hinh sach):", round(lr_clean.intercept + lr_clean.slope * 240, 2), "ms")
print("  Ngoai suy sai tai x = 400 (tu mo hinh sach):", round(lr_clean.intercept + lr_clean.slope * 400, 2), "ms vs thuc te 520 ms!")
analyze("Ca vung qua tai (50..400, phi tuyen)", x_over, y_over)</code></pre>
<div class="out">=== O cong ty: Du bao tai API p95 cuongthai.com (so gia dinh) ===
[Vung thuong (co GC spike x=150)] n=9: yhat = 32.51 + 0.3240*x | r=0.7580 | R^2=0.5746 | s=20.40 ms
  Diem nghi ngo |e| &gt; 2s: [(150, 132, 50.89)]
[Vung thuong (sau khi tach GC spike)] n=8: yhat = 26.15 + 0.3240*x | r=0.9999 | R^2=0.9998 | s=0.39 ms
  Diem nghi ngo |e| &gt; 2s: []
  Du bao noi suy x = 240 (mo hinh sach): 103.91 ms
  Ngoai suy sai tai x = 400 (tu mo hinh sach): 155.75 ms vs thuc te 520 ms!
[Ca vung qua tai (50..400, phi tuyen)] n=12: yhat = -72.92 + 1.0917*x | r=0.8610 | R^2=0.7413 | s=74.24 ms
  Diem nghi ngo |e| &gt; 2s: [(400, 520, 156.24)]</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Câu 1: "Mô hình hồi quy tuyến tính của em đạt R² = 0.91 và P &lt; 0.001. Vậy mang lên production dự báo lúc tải tăng gấp 3 và kết luận x gây ra y được chưa?"</strong><br>
<em>Trả lời gọn:</em> Chưa được ở cả hai ý. Thứ nhất, R² cao vẫn có thể che giấu đường cong hoặc một điểm đòn bẩy ngoại lai (Anscombe 1973), nên phải soi đồ thị phần dư trước; thứ hai, dự báo ở mức tải gấp 3 là ngoại suy vượt ngưỡng bão hoà hệ thống; thứ ba, dữ liệu quan sát chỉ cho thấy tương quan tuyến tính, muốn kết luận nhân quả cần thí nghiệm có kiểm soát (A/B test) hoặc thiết kế nhân quả.</li>
<li><strong>Câu 2: "Sai số chuẩn của ước lượng σ̂ khác gì với sai số chuẩn của hệ số góc se(β̂<sub>1</sub>), và khi thiết kế thí nghiệm ta làm cách nào thu nhỏ se(β̂<sub>1</sub>)?"</strong><br>
<em>Trả lời gọn:</em> σ̂ = √(SS<sub>E</sub>/(n − 2)) đo độ phân tán điển hình của từng điểm y quanh đường thẳng, còn se(β̂<sub>1</sub>) = σ̂ / √S<sub>xx</sub> đo độ bất định của riêng hệ số góc ước lượng. Ta giảm se(β̂<sub>1</sub>) bằng cách lấy thêm mẫu (tăng n) hoặc trải rộng các mốc x khi đo (tăng S<sub>xx</sub>).</li>
<li><strong>Câu 3: "Vì sao kiểm định t cho H<sub>0</sub>: β<sub>1</sub> = 0 luôn ra đúng P-value với ANOVA F<sub>0</sub> và kiểm định tương quan H<sub>0</sub>: ρ = 0?"</strong><br>
<em>Trả lời gọn:</em> Vì trong hồi quy tuyến tính đơn, β̂<sub>1</sub> = r(s<sub>y</sub>/s<sub>x</sub>) nên β<sub>1</sub> = 0 tương đương hoàn toàn với ρ = 0; về mặt đại số, t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0) và F<sub>0</sub> = MS<sub>R</sub>/MS<sub>E</sub> = t<sub>0</sub>² với F<sub>α, 1, n−2</sub> = (t<sub>α/2, n−2</sub>)².</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><em>Lưu ý: phần này nằm ngoài đề cương thi MAS291 — đọc thêm để nối thẳng sang Khoa học dữ liệu và Machine Learning.</em></p>
<ul>
<li><strong>KTC cho trung bình E(Y | x<sub>0</sub>) vs Khoảng dự đoán cho quan sát mới Y<sub>0</sub> (Montgomery 11.5–11.6):</strong> Ước lượng <em>trung bình</em> E(Y | x<sub>0</sub>) có bề rộng tỉ lệ với √(1/n + (x<sub>0</sub> − x̄)²/S<sub>xx</sub>), còn dự đoán <em>một điểm mới riêng lẻ</em> Y<sub>0</sub> luôn rộng hơn vì phải cộng thêm "+1" dưới dấu căn — √(1 + 1/n + (x<sub>0</sub> − x̄)²/S<sub>xx</sub>) — để gánh thêm nhiễu ngẫu nhiên ε<sub>0</sub> của riêng điểm đó.</li>
<li><strong>Hồi quy bội, Adjusted R² và chính quy hoá (Regularization):</strong> Khi thêm k biến giải thích, R² thường không bao giờ giảm kể cả khi nhồi biến rác; người làm dữ liệu phải dùng Adjusted R² và chẩn đoán phần dư. Muốn học sâu cách đọc bảng OLS thực chiến và chẩn đoán phần dư, xem tiếp <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels">Statistics &amp; Data Science bài 6.2 (OLS trong statsmodels)</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-3-gia-dinh-phan-du">bài 6.3 (Giả định &amp; phần dư)</a>; muốn vượt qua câu "tương quan ≠ nhân quả", xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-9-1-neu-da-hoc-tuong-quan">bài 9.1 (Suy luận nhân quả)</a>; muốn học dạng ma trận và Ridge/Lasso, xem <a href="/courses/math-for-ml/learn?lessonSlug=math-ml-10-1-hoi-quy-tuyen-tinh">Math for ML bài 10.1</a> và <a href="/courses/machine-learning/learn?lessonSlug=ml-6-1-linear-regression">Machine Learning bài 6.1</a>–<a href="/courses/machine-learning/learn?lessonSlug=ml-6-3-regularization">6.3</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Bài nhanh 1 (tính tay trước, Python sau):</strong> Cho 5 cặp số x = [1, 2, 3, 4, 5], y = [9, 13, 15, 20, 23]. Tự tính trên giấy S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub>, β̂<sub>1</sub>, β̂<sub>0</sub>, SS<sub>E</sub> và R².</li>
<li><strong>Bài nhanh 2 (tính tay trước, Python sau):</strong> Cho n = 10, SS<sub>E</sub> = 32, S<sub>xx</sub> = 50 và x̄ = 6. Tính σ̂², se(β̂<sub>1</sub>) và se(β̂<sub>0</sub>), nhớ chia đúng df = n − 2 = 8.</li>
<li><strong>Bài nhanh 3 (tính tay trước, Python sau):</strong> Cho n = 18 và r = −0.55. Thực hiện kiểm định một phía trái H<sub>0</sub>: ρ = 0 đối đầu H<sub>1</sub>: ρ &lt; 0 ở α = 0.05 (−t<sub>0.05, 16</sub> = −1.746).</li>
<li>Lưu đoạn mã kiểm chứng bên dưới thành <code>15-thuc-hanh.py</code> và chạy <code>python3 15-thuc-hanh.py</code> (Mac) / <code>py 15-thuc-hanh.py</code> (Windows) để đối chiếu từng chữ số.</li>
</ol>
<p><strong>Đạt khi:</strong> Đáp số tính tay khớp cả ba dòng output Python: Bài 1 (β̂<sub>1</sub> = 3.5, β̂<sub>0</sub> = 5.5, SS<sub>E</sub> = 1.5, R² = 0.9879), Bài 2 (σ̂² = 4.0, se(β̂<sub>1</sub>) = 0.2828, se(β̂<sub>0</sub>) = 1.8111) và Bài 3 (t<sub>0</sub> = −2.6342 &lt; −1.746, P = 0.0090 ⇒ bác bỏ H<sub>0</sub>).</p>
</div>
<pre><code class="language-python">import math
from statistics import mean
from tk import *

print("=== Thuc hanh (15-20 phut): 3 bai kiem nhanh ===")

# Bai thuc hanh 1: n = 5 cap (x, y)
xs = [1, 2, 3, 4, 5]
ys = [9, 13, 15, 20, 23]
n1 = len(xs)
xb, yb = mean(xs), mean(ys)
sxx = sum((x - xb) ** 2 for x in xs)
syy = sum((y - yb) ** 2 for y in ys)
sxy = sum((x - xb) * (y - yb) for x, y in zip(xs, ys))
b1 = sxy / sxx
b0 = yb - b1 * xb
ssr = b1 * sxy
sse = syy - ssr
r2 = ssr / syy
print("Bai 1: Sxx =", sxx, " Sxy =", sxy, " Syy =", syy, " b1 =", round(b1, 4), " b0 =", round(b0, 4),
      " SSE =", round(sse, 4), " R^2 =", round(r2, 4))

# Bai thuc hanh 2: n = 10, SSE = 32, Sxx = 50, xbar = 6
n2, sse2, sxx2, xb2 = 10, 32.0, 50.0, 6.0
s2 = sse2 / (n2 - 2)
se_b1 = math.sqrt(s2 / sxx2)
se_b0 = math.sqrt(s2 * (1 / n2 + (xb2 ** 2) / sxx2))
print("Bai 2: df =", n2 - 2, " sigma_hat^2 =", round(s2, 4), " se(b1) =", round(se_b1, 4), " se(b0) =", round(se_b0, 4))

# Bai thuc hanh 3: n = 18, r = -0.55, kiem dinh H0: rho = 0 vs H1: rho &lt; 0, alpha = 0.05
n3, r3 = 18, -0.55
df3 = n3 - 2
t0_3 = r3 * math.sqrt(df3) / math.sqrt(1 - r3 ** 2)
tcrit_3 = -t_ppf(0.95, df3)
p_left_3 = t_cdf(t0_3, df3)
print("Bai 3: df =", df3, " t0 =", round(t0_3, 4), " -t_0.05,16 =", round(tcrit_3, 3), " P(1p trai) =", round(p_left_3, 4))</code></pre>
<div class="out">=== Thuc hanh (15-20 phut): 3 bai kiem nhanh ===
Bai 1: Sxx = 10  Sxy = 35  Syy = 124  b1 = 3.5  b0 = 5.5  SSE = 1.5  R^2 = 0.9879
Bai 2: df = 8  sigma_hat^2 = 4.0  se(b1) = 0.2828  se(b0) = 1.8111
Bai 3: df = 16  t0 = -2.6342  -t_0.05,16 = -1.746  P(1p trai) = 0.009</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Ordinary Least Squares — OLS (Bình phương tối thiểu)</span><span class="v">Phương pháp chọn β̂<sub>0</sub>, β̂<sub>1</sub> để tối thiểu hoá tổng bình phương phần dư SS<sub>E</sub> = Σ(y<sub>i</sub> − ŷ<sub>i</sub>)².</span></div>
<div class="kv"><span class="k">Residual (Phần dư e<sub>i</sub>)</span><span class="v">Hiệu giá trị thực trừ dự báo (y<sub>i</sub> − ŷ<sub>i</sub>); tổng luôn bằng 0 ở mô hình OLS có hệ số chặn.</span></div>
<div class="kv"><span class="k">Standard error of estimate (Sai số chuẩn ước lượng σ̂)</span><span class="v">Căn bậc hai của MS<sub>E</sub> = SS<sub>E</sub> / (n − 2), đo độ phân tán nhiễu điển hình quanh đường khớp.</span></div>
<div class="kv"><span class="k">Coefficient of determination (Hệ số xác định R²)</span><span class="v">Tỉ lệ biến thiên của y được đường thẳng giải thích: SS<sub>R</sub> / SS<sub>T</sub> = 1 − SS<sub>E</sub> / SS<sub>T</sub> = r².</span></div>
<div class="kv"><span class="k">ANOVA F-statistic (Thống kê F<sub>0</sub>)</span><span class="v">Tỉ số MS<sub>R</sub> / MS<sub>E</sub> kiểm định H<sub>0</sub>: β<sub>1</sub> = 0; luôn bằng đúng t<sub>0</sub>² trong hồi quy tuyến tính đơn.</span></div>
<div class="kv"><span class="k">Pearson correlation (Hệ số tương quan r)</span><span class="v">Thước đo độ mạnh tuyến tính không đơn vị trong [−1, +1], luôn cùng dấu với β̂<sub>1</sub>.</span></div>
<div class="kv"><span class="k">Extrapolation (Ngoại suy)</span><span class="v">Dự báo ŷ cho giá trị x nằm ngoài phạm vi quan sát [x<sub>min</sub>, x<sub>max</sub>], rất dễ sai lệch nặng.</span></div>
<div class="kv"><span class="k">High-leverage point (Điểm đòn bẩy cao)</span><span class="v">Quan sát có giá trị x lệch xa x̄, đủ sức kéo xoay mạnh hệ số góc β̂<sub>1</sub> và làm lệch R².</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mọi bài Chương 10 đi theo đúng một đường ống: S<sub>xx</sub>, S<sub>xy</sub>, S<sub>yy</sub> → β̂<sub>1</sub>, β̂<sub>0</sub> → SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> → σ̂² = SS<sub>E</sub>/(n − 2) → se, R², t<sub>0</sub>, F<sub>0</sub> và r.</li>
<li>Số bậc tự do luôn là <strong>df = n − 2</strong> ở mọi công thức suy luận: σ̂², kiểm định t cho β<sub>1</sub>/β<sub>0</sub>, hàng Residual bảng ANOVA và kiểm định H<sub>0</sub>: ρ = 0.</li>
<li>Trong hồi quy tuyến tính đơn, ba phép kiểm là một: <strong>t<sub>0</sub>(β<sub>1</sub> = 0) = t<sub>0</sub>(ρ = 0)</strong> và <strong>F<sub>0</sub> = t<sub>0</sub>²</strong>, còn <strong>R² = r²</strong> suy ngay SS<sub>R</sub> = r² · SS<sub>T</sub>.</li>
<li>Khi đọc bảng Excel <code>SUMMARY OUTPUT</code>, gắn dấu của hệ số góc vào <code>Multiple R</code> để lấy r, và tự tính t<sub>0</sub> = (Coeff − mốc) / SE mỗi khi mốc kiểm định khác 0.</li>
<li>Không bao giờ tin mù quáng vào r hay R² khi chưa soi phần dư: đường cong (y = x²), một điểm đòn bẩy ngoại lai hay biến ẩn quy mô đều dễ đánh lừa chỉ số tóm tắt.</li>
<li>Bước tiếp theo: tự kiểm tra kiến thức Chương 10 qua <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-8-quiz">Bài 10.8 (Kiểm tra Chương 10)</a>, rồi hoàn thiện toàn bộ báo cáo Computer Project ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d11-2-computer-project-a-z">Bài A.2</a>.</li>
</ul>

<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — thư viện statistics</span><span class="lc-sub">Tra cứu hàm linear_regression() và correlation() dùng để đối chiếu mọi bài tính tay Chương 10.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Sổ tay kỹ thuật uy tín về bình phương tối thiểu, đồ thị phần dư, bảng ANOVA hồi quy và chẩn đoán mô hình.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Anscombe%27s_quartet" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Bộ tứ Anscombe (1973)</span><span class="lc-sub">Bốn bộ dữ liệu kinh điển có cùng r, R² và đường hồi quy nhưng hình dạng khác hẳn — lý do bắt buộc phải soi phần dư.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291 — luyện đề FE &amp; PT3 thật</span><span class="lc-sub">Luyện đề Final Exam bấm giờ (các câu Chương 10 hồi quy &amp; tương quan thường rơi vào cụm câu cuối Q47–50).</span></span>
</a>
</div>
`,
    },
    {
      title: "10.8 — Chapter 10 quiz|||10.8 — Kiểm tra Chương 10",
      slug: "mas291-d10-8-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu kiểm tra Chương 10: bình phương tối thiểu (Sxx, Sxy, β̂₁, β̂₀), dự báo và phần dư, σ̂² và se(β̂₀), R² và phân rã SST, kiểm định t/ANOVA và tương quan r.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 10 · Lesson 10.8 · Quiz — Montgomery Ch11: regression &amp; correlation (FLM sessions 51–56)</span>
<h2>Eight questions that show whether regression and correlation really stuck</h2>
<p class="lead">Questions 1–2 follow lesson 10.3 (least squares S<sub>xx</sub>, S<sub>xy</sub>, β̂₁, β̂₀, predictions ŷ, and residuals e = y − ŷ), questions 3–4 follow lesson 10.4 (error variance σ̂², intercept standard error se(β̂₀), R² = r², and SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>), questions 5–6 follow lesson 10.5 (reading Excel output for a non-zero null test on β₁ and ANOVA F₀ = t₀²), and questions 7–8 follow lesson 10.6 (Pearson r, testing H₀: ρ = 0, nonlinearity, confounding, and extrapolation). Work every calculation on paper first, then choose an option.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I compute the corrected sums S<sub>xx</sub> = Σx<sub>i</sub>² − (Σx<sub>i</sub>)²/n and S<sub>xy</sub> = Σx<sub>i</sub>y<sub>i</sub> − (Σx<sub>i</sub>)(Σy<sub>i</sub>)/n first, divide S<sub>xy</sub> by S<sub>xx</sub> (never by S<sub>yy</sub>) to get β̂₁, and watch the double negative in β̂₀ = ȳ − β̂₁x̄ when β̂₁ &lt; 0.</li>
<li>I read the wording carefully for "slope and intercept" versus "intercept and slope", plug x inside the observed range (no extrapolation), and always define a residual as actual minus fitted: e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>.</li>
<li>I divide SS<sub>E</sub> by n − 2 (never n − 1) to obtain the unbiased error variance σ̂² = MS<sub>E</sub>, take the square root when computing se(β̂₁) = √(σ̂²/S<sub>xx</sub>) or se(β̂₀) = √[σ̂²(1/n + x̄²/S<sub>xx</sub>)], and remember to square x̄.</li>
<li>I split total variation via SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> and always square r to obtain R² = r² = SS<sub>R</sub>/SS<sub>T</sub> (so SS<sub>R</sub> = r²·SS<sub>T</sub>, never |r|·SS<sub>T</sub>).</li>
<li>I never copy Excel's <code>t Stat</code> column blindly when H₀ tests a non-zero benchmark (β₁,₀ ≠ 0 or β₀,₀ ≠ 0): I recompute t₀ = (estimate − benchmark) / SE with df = n − 2, and I know that for H₀: β₁ = 0 the ANOVA statistic satisfies F₀ = MS<sub>R</sub>/MS<sub>E</sub> = t₀² with df = (1, n − 2).</li>
<li>I keep the sign of S<sub>xy</sub> when computing r = S<sub>xy</sub>/√(S<sub>xx</sub>·S<sub>yy</sub>), test H₀: ρ = 0 with t₀ = r·√(n − 2)/√(1 − r²), and remember that r measures ONLY linear trend (r = 0 does not imply independence, and high r does not prove causation).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the three most-missed mistakes in Chapter 10: dividing by n − 1 instead of n − 2 (questions 3, 5, 6, 7), copying Excel's <code>t Stat</code> when the null value is not zero (question 5), and forgetting to square r in SS<sub>R</sub> = r²·SS<sub>T</sub> (question 4).</strong> Because simple linear regression estimates TWO parameters (β₀ and β₁), two degrees of freedom are spent — every σ̂², t-test, and ANOVA MS<sub>E</sub> uses df = n − 2. Likewise, Excel's <code>t Stat</code> always tests against 0, so whenever an exam asks "test that the slope is 2.00" or "test that the y-intercept is 6.5", you must subtract that benchmark in the numerator yourself.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Fit the line (OLS)</span><span class="lz-d">S<sub>xx</sub>, S<sub>xy</sub> → β̂₁ = S<sub>xy</sub>/S<sub>xx</sub>, β̂₀ = ȳ − β̂₁x̄; predict ŷ inside range; e = y − ŷ.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Noise, SE &amp; R²</span><span class="lz-d">SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub>; σ̂² = SS<sub>E</sub>/(n − 2); se(β̂₁), se(β̂₀); R² = SS<sub>R</sub>/SS<sub>T</sub> = 1 − SS<sub>E</sub>/SS<sub>T</sub>.</span></div>
<div class="lz-step"><span class="lz-k">10.5</span><span class="lz-t">t-test &amp; ANOVA</span><span class="lz-d">t₀ = (β̂₁ − β₁,₀)/se(β̂₁) with df = n − 2; for H₀: β₁ = 0, F₀ = MS<sub>R</sub>/MS<sub>E</sub> = t₀².</span></div>
<div class="lz-step"><span class="lz-k">10.6</span><span class="lz-t">Correlation r</span><span class="lz-d">r = S<sub>xy</sub>/√(S<sub>xx</sub>S<sub>yy</sub>), sign(r) = sign(β̂₁), r² = R²; t₀ = r√(n − 2)/√(1 − r²); plot before trusting r.</span></div>
<div class="lz-step"><span class="lz-k">Next</span><span class="lz-t">Computer Project &amp; Revision</span><span class="lz-d">Pull Chapters 1–10 together for the Computer Project (A.2) and Progress Test 3 / Final Exam prep.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Questions 1–2</span><span class="lz-v">Lesson 10.3 (Montgomery 11.1–11.2) — β̂₁ and β̂₀ from five summary sums (negative slope); slope-first wording, fitted value ŷ, and residual e = y − ŷ.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 3–4</span><span class="lz-v">Lesson 10.4 (Montgomery 11.2–11.4, 11.7–11.8) — σ̂² with df = n − 2 and se(β̂₀); splitting SS<sub>T</sub> into SS<sub>R</sub> = r²·SS<sub>T</sub> and SS<sub>E</sub> when r &lt; 0.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 5–6</span><span class="lz-v">Lesson 10.5 (Montgomery 11.4) — Excel Coefficients table with H₀: β₁ = 2.00 (non-zero null); ANOVA F₀ = MS<sub>R</sub>/MS<sub>E</sub> and exact identity |t₀| = √F₀.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 7–8</span><span class="lz-v">Lesson 10.6 (Montgomery 11.8) — negative Pearson r and t₀ for H₀: ρ = 0; conceptual synthesis on quadratic r = 0, confounders, unit invariance, and extrapolation.</span></div>
</div>
<h3>Keywords that tell you which method</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>Σx<sub>i</sub>, Σy<sub>i</sub>, Σx<sub>i</sub>², Σx<sub>i</sub>y<sub>i</sub> — find slope / y-intercept</td><td>Least squares (Lesson 10.3): form S<sub>xx</sub> and S<sub>xy</sub> first; β̂₁ = S<sub>xy</sub>/S<sub>xx</sub>; β̂₀ = ȳ − β̂₁x̄.</td></tr><tr><td>estimates of the slope and intercept are a, b</td><td>Order trap (Lesson 10.3): a = β̂₁ (slope), b = β̂₀ (intercept), so ŷ = b + a·x.</td></tr><tr><td>residuals represent / find the residual</td><td>Always actual minus fitted (Lesson 10.3): e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>, never ŷ<sub>i</sub> − y<sub>i</sub>.</td></tr><tr><td>standard error of the intercept se(β̂₀)</td><td>Lesson 10.4: σ̂² = SS<sub>E</sub>/(n − 2), then se(β̂₀) = √[σ̂²(1/n + x̄²/S<sub>xx</sub>)]; remember n − 2 and x̄².</td></tr><tr><td>total corrected sum of squares … correlation r</td><td>Lesson 10.4 &amp; 10.6: square r first (R² = r²), then SS<sub>R</sub> = r²·SS<sub>T</sub> and SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub>.</td></tr><tr><td>SUMMARY OUTPUT … test that β₁ (or β₀) equals c ≠ 0</td><td>Lesson 10.5: ignore Excel's <code>t Stat</code> (which tests 0); compute t₀ = (Coef − c) / SE with df = n − 2.</td></tr><tr><td>ANOVA / significance of regression / F₀</td><td>Lesson 10.5: df = (1, n − 2), MS<sub>R</sub> = SS<sub>R</sub>/1, MS<sub>E</sub> = SS<sub>E</sub>/(n − 2), F₀ = MS<sub>R</sub>/MS<sub>E</sub> = t₀².</td></tr><tr><td>test H₀: ρ = 0 / r = 0 / causation / change of units</td><td>Lesson 10.6: t₀ = r√(n − 2)/√(1 − r²); r is unit-invariant, measures ONLY linear trend, and never proves causation.</td></tr></tbody></table>
<p>Every calculation — both the right answers and the trap distractors — was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Missed a question? Review the matching lesson in the flow above, or go deeper on reading real regression output in the Statistics &amp; Data Science course below.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-7-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 10.7 — Chapter 10 exercises &amp; Project Milestone 9</span><span class="lc-sub">Full worked problems across Montgomery 11.1–11.4 and 11.8 (including Excel output and nonlinear traps) if the quiz exposed a weak spot.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Lesson 6.2: Reading OLS summary tables in statsmodels</span><span class="lc-sub">Go deeper: every coefficient, standard error, t-statistic, F-statistic, and R² you just practised shows up directly in Python's statsmodels report.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More Progress Test 3 and Final Exam questions (regression and correlation items typically appear at the end of FE, Q47–50).</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 10 · Bài 10.8 · Kiểm tra — Montgomery Ch11: hồi quy &amp; tương quan (FLM buổi 51–56)</span>
<h2>Tám câu cho thấy hồi quy và tương quan đã thật sự đọng lại chưa</h2>
<p class="lead">Câu 1–2 theo bài 10.3 (bình phương tối thiểu S<sub>xx</sub>, S<sub>xy</sub>, β̂₁, β̂₀, dự báo ŷ và phần dư e = y − ŷ), câu 3–4 theo bài 10.4 (phương sai sai số σ̂², sai số chuẩn tung độ gốc se(β̂₀), R² = r² và SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub>), câu 5–6 theo bài 10.5 (đọc bảng Excel để kiểm định mốc khác 0 trên β₁ và bảng ANOVA với F₀ = t₀²), và câu 7–8 theo bài 10.6 (tương quan Pearson r, kiểm định H₀: ρ = 0, quan hệ phi tuyến, biến gây nhiễu và ngoại suy). Hãy bấm máy tính tay từng câu trước rồi mới chọn phương án.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tính các tổng hiệu chỉnh S<sub>xx</sub> = Σx<sub>i</sub>² − (Σx<sub>i</sub>)²/n và S<sub>xy</sub> = Σx<sub>i</sub>y<sub>i</sub> − (Σx<sub>i</sub>)(Σy<sub>i</sub>)/n (Σ đọc là xích-ma, nghĩa là cộng hết lại) trước, chia S<sub>xy</sub> cho S<sub>xx</sub> (không bao giờ chia cho S<sub>yy</sub>) để ra hệ số góc (slope) β̂₁ (β̂ đọc là bê-ta-mũ), và để ý dấu trừ-trừ trong tung độ gốc (y-intercept) β̂₀ = ȳ − β̂₁x̄ khi β̂₁ &lt; 0.</li>
<li>Tôi đọc kỹ thứ tự câu chữ "slope and intercept" (hệ số góc trước, tung độ gốc sau) với "intercept and slope", chỉ nội suy (interpolate) với x nằm trong miền quan sát thay vì ngoại suy (extrapolate), và luôn tính phần dư (residual) là thực tế trừ dự báo: e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>.</li>
<li>Tôi chia SS<sub>E</sub> cho n − 2 (không bao giờ chia n − 1) để ra ước lượng không chệch của phương sai sai số σ̂² = MS<sub>E</sub> (σ̂² đọc là xích-ma-mũ bình phương), nhớ lấy căn khi tính sai số chuẩn (standard error) se(β̂₁) = √(σ̂²/S<sub>xx</sub>) hoặc se(β̂₀) = √[σ̂²(1/n + x̄²/S<sub>xx</sub>)], và không quên bình phương x̄.</li>
<li>Tôi phân rã tổng biến thiên theo SS<sub>T</sub> = SS<sub>R</sub> + SS<sub>E</sub> và luôn bình phương hệ số tương quan r để lấy hệ số xác định (coefficient of determination) R² = r² = SS<sub>R</sub>/SS<sub>T</sub> (do đó SS<sub>R</sub> = r²·SS<sub>T</sub>, không phải |r|·SS<sub>T</sub>).</li>
<li>Tôi không bao giờ chép nguyên cột <code>t Stat</code> của Excel khi H₀ kiểm định một mốc khác 0 (β₁,₀ ≠ 0 hay β₀,₀ ≠ 0): tôi tự tính lại t₀ = (ước lượng − mốc) / SE với bậc tự do (degrees of freedom) df = n − 2, và biết rằng với H₀: β₁ = 0 thì thống kê ANOVA thoả mãn F₀ = MS<sub>R</sub>/MS<sub>E</sub> = t₀² với df = (1, n − 2).</li>
<li>Tôi giữ đúng dấu của S<sub>xy</sub> khi tính r = S<sub>xy</sub>/√(S<sub>xx</sub>·S<sub>yy</sub>), kiểm định H₀: ρ = 0 (ρ đọc là rô — tương quan tổng thể) bằng t₀ = r·√(n − 2)/√(1 − r²), và luôn nhớ r CHỈ đo xu hướng tuyến tính (r = 0 không suy ra độc lập, còn |r| cao không chứng minh nhân quả).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba lỗi mất điểm nhiều nhất Chương 10: chia cho n − 1 thay vì n − 2 (câu 3, 5, 6, 7), chép nguyên cột <code>t Stat</code> của Excel khi mốc kiểm định khác 0 (câu 5), và quên bình phương r trong SS<sub>R</sub> = r²·SS<sub>T</sub> (câu 4).</strong> Vì hồi quy tuyến tính đơn ước lượng HAI tham số (β₀ và β₁) nên tiêu tốn hai bậc tự do — mọi công thức σ̂², kiểm định t và MS<sub>E</sub> của ANOVA đều dùng df = n − 2. Tương tự, cột <code>t Stat</code> trong Excel luôn kiểm định so với mốc 0, nên hễ đề hỏi "kiểm định hệ số góc bằng 2.00" hay "tung độ gốc bằng 6.5", bạn bắt buộc phải tự trừ mốc đó trên tử số.</p></div>
<h3>Mạch chương 10 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Khớp đường (OLS)</span><span class="lz-d">S<sub>xx</sub>, S<sub>xy</sub> → β̂₁ = S<sub>xy</sub>/S<sub>xx</sub>, β̂₀ = ȳ − β̂₁x̄; dự báo ŷ trong miền x; e = y − ŷ.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Nhiễu, SE &amp; R²</span><span class="lz-d">SS<sub>E</sub> = S<sub>yy</sub> − β̂₁S<sub>xy</sub>; σ̂² = SS<sub>E</sub>/(n − 2); se(β̂₁), se(β̂₀); R² = SS<sub>R</sub>/SS<sub>T</sub> = 1 − SS<sub>E</sub>/SS<sub>T</sub>.</span></div>
<div class="lz-step"><span class="lz-k">10.5</span><span class="lz-t">Kiểm định t &amp; ANOVA</span><span class="lz-d">t₀ = (β̂₁ − β₁,₀)/se(β̂₁) với df = n − 2; khi H₀: β₁ = 0 thì F₀ = MS<sub>R</sub>/MS<sub>E</sub> = t₀².</span></div>
<div class="lz-step"><span class="lz-k">10.6</span><span class="lz-t">Tương quan r</span><span class="lz-d">r = S<sub>xy</sub>/√(S<sub>xx</sub>S<sub>yy</sub>), dấu(r) = dấu(β̂₁), r² = R²; t₀ = r√(n − 2)/√(1 − r²); vẽ đồ thị trước khi tin r.</span></div>
<div class="lz-step"><span class="lz-k">Tiếp</span><span class="lz-t">Computer Project &amp; Ôn thi</span><span class="lz-d">Ghép trọn Chương 1–10 vào Computer Project (Bài A.2) và luyện Progress Test 3 / Final Exam.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1–2</span><span class="lz-v">Bài 10.3 (Montgomery 11.1–11.2) — tìm β̂₁ và β̂₀ từ năm tổng cho sẵn (hệ số góc âm); bẫy thứ tự slope trước / intercept sau, dự báo ŷ và phần dư e = y − ŷ.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3–4</span><span class="lz-v">Bài 10.4 (Montgomery 11.2–11.4, 11.7–11.8) — tính σ̂² với df = n − 2 và se(β̂₀); phân rã SS<sub>T</sub> thành SS<sub>R</sub> = r²·SS<sub>T</sub> và SS<sub>E</sub> khi r &lt; 0.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 5–6</span><span class="lz-v">Bài 10.5 (Montgomery 11.4) — đọc bảng Coefficients của Excel để kiểm định H₀: β₁ = 2.00 (mốc khác 0); bảng ANOVA F₀ = MS<sub>R</sub>/MS<sub>E</sub> và đẳng thức |t₀| = √F₀.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 7–8</span><span class="lz-v">Bài 10.6 (Montgomery 11.8) — tính r âm và thống kê t₀ kiểm định H₀: ρ = 0; câu tình huống tổng hợp về đường cong có r = 0, biến gây nhiễu, bất biến đơn vị và ngoại suy.</span></div>
</div>
<h3>Từ khoá báo hiệu phương pháp</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>Σx<sub>i</sub>, Σy<sub>i</sub>, Σx<sub>i</sub>², Σx<sub>i</sub>y<sub>i</sub> — find slope / y-intercept</td><td>tìm hệ số góc / tung độ gốc (Bài 10.3): lập S<sub>xx</sub> và S<sub>xy</sub> trước; β̂₁ = S<sub>xy</sub>/S<sub>xx</sub>; β̂₀ = ȳ − β̂₁x̄.</td></tr><tr><td>estimates of the slope and intercept are a, b</td><td>bẫy thứ tự (Bài 10.3): a = β̂₁ (hệ số góc), b = β̂₀ (tung độ gốc), suy ra ŷ = b + a·x.</td></tr><tr><td>residuals represent / find the residual</td><td>phần dư (Bài 10.3): luôn là thực tế trừ dự báo e<sub>i</sub> = y<sub>i</sub> − ŷ<sub>i</sub>, không đảo thành ŷ<sub>i</sub> − y<sub>i</sub>.</td></tr><tr><td>standard error of the intercept se(β̂₀)</td><td>sai số chuẩn tung độ gốc (Bài 10.4): σ̂² = SS<sub>E</sub>/(n − 2), rồi se(β̂₀) = √[σ̂²(1/n + x̄²/S<sub>xx</sub>)]; nhớ n − 2 và x̄².</td></tr><tr><td>total corrected sum of squares … correlation r</td><td>tổng bình phương toàn phần và tương quan r (Bài 10.4 &amp; 10.6): bình phương r trước (R² = r²), rồi SS<sub>R</sub> = r²·SS<sub>T</sub> và SS<sub>E</sub> = SS<sub>T</sub> − SS<sub>R</sub>.</td></tr><tr><td>SUMMARY OUTPUT … test that β₁ (or β₀) equals c ≠ 0</td><td>đọc bảng Excel kiểm định mốc khác 0 (Bài 10.5): bỏ qua cột <code>t Stat</code> của Excel (chỉ kiểm 0); tính t₀ = (Coef − c) / SE với df = n − 2.</td></tr><tr><td>ANOVA / significance of regression / F₀</td><td>kiểm định ý nghĩa hồi quy bằng ANOVA (Bài 10.5): df = (1, n − 2), MS<sub>R</sub> = SS<sub>R</sub>/1, MS<sub>E</sub> = SS<sub>E</sub>/(n − 2), F₀ = MS<sub>R</sub>/MS<sub>E</sub> = t₀².</td></tr><tr><td>test H₀: ρ = 0 / r = 0 / causation / change of units</td><td>tương quan và bẫy (Bài 10.6): t₀ = r√(n − 2)/√(1 − r²); r bất biến theo đơn vị, CHỈ đo tuyến tính và không bao giờ chứng minh nhân quả.</td></tr></tbody></table>
<p>Mọi phép tính — cả đáp án đúng lẫn các phương án nhiễu — đều đã được kiểm chạy thật bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Sai câu nào hãy xem lại bài tương ứng trong mạch trên; muốn học sâu cách đọc bảng hồi quy thật khi làm khoa học dữ liệu bằng Python, xem tiếp khoá Statistics &amp; Data Science bên dưới.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d10-7-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 10.7 — Bài tập chương 10 &amp; Mốc dự án 9</span><span class="lc-sub">Bộ bài tập tổng hợp đủ Montgomery 11.1–11.4 và 11.8 (kèm bảng Excel và phản ví dụ phi tuyến) có lời giải từng bước nếu quiz lộ chỗ yếu.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-6-2-ols-statsmodels"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Bài 6.2: Đọc bảng tóm tắt OLS trong statsmodels</span><span class="lc-sub">Muốn học sâu: mọi hệ số, sai số chuẩn, thống kê t, thống kê F và R² vừa làm trong bài này đều hiện trực tiếp trên báo cáo statsmodels của Python.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test 3 và Final Exam kiểu đề thật (các câu hồi quy và tương quan thường nằm ở cuối đề FE, Q47–50).</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "A software team collects n = 10 sprints of hypothetical data on code-review hours (x) and post-release bugs found (y): Σxᵢ = 60, Σyᵢ = 140, Σxᵢ² = 440, Σyᵢ² = 2210, and Σxᵢyᵢ = 720. Find the least-squares estimates of the slope β̂₁ and y-intercept β̂₀ for the regression line of y on x.|||Một nhóm phần mềm thu thập n = 10 sprint (số giả định) về số giờ duyệt mã (x) và số lỗi phát sinh sau khi phát hành (y): Σxᵢ = 60, Σyᵢ = 140, Σxᵢ² = 440, Σyᵢ² = 2210 và Σxᵢyᵢ = 720. Tìm ước lượng bình phương tối thiểu của hệ số góc (slope) β̂₁ và tung độ gốc (y-intercept) β̂₀ cho đường hồi quy của y theo x.",
            "options": [
              "β̂₁ = 1.6364, β̂₀ = 4.1818|||β̂₁ = 1.6364, β̂₀ = 4.1818",
              "β̂₁ = −1.5000, β̂₀ = 5.0000|||β̂₁ = −1.5000, β̂₀ = 5.0000",
              "β̂₁ = −1.5000, β̂₀ = 23.0000|||β̂₁ = −1.5000, β̂₀ = 23.0000",
              "β̂₁ = −0.4800, β̂₀ = 16.8800|||β̂₁ = −0.4800, β̂₀ = 16.8800"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Under Montgomery 11.2, first compute the means x̄ = 60/10 = 6.0 and ȳ = 140/10 = 14.0, then the corrected sums: S_xx = 440 − 60²/10 = 80.0 and S_xy = 720 − (60 × 140)/10 = 720 − 840 = −120.0. Thus β̂₁ = S_xy / S_xx = −120.0 / 80.0 = −1.5000, and β̂₀ = ȳ − β̂₁x̄ = 14.0 − (−1.5000)(6.0) = 14.0 + 9.0 = 23.0000. Option B is the most tempting trap: forgetting the double negative when β̂₁ < 0 gives 14.0 − 9.0 = 5.0000; option A divides raw Σxᵢyᵢ by raw Σxᵢ² without subtracting the mean-product terms; option D divides S_xy by S_yy = 250 instead of S_xx = 80.|||VI: Theo Montgomery 11.2, trước hết tính trung bình x̄ = 60/10 = 6.0 và ȳ = 140/10 = 14.0, rồi các tổng hiệu chỉnh: S_xx = 440 − 60²/10 = 80.0 và S_xy = 720 − (60 × 140)/10 = 720 − 840 = −120.0. Suy ra β̂₁ = S_xy / S_xx = −120.0 / 80.0 = −1.5000 và β̂₀ = ȳ − β̂₁x̄ = 14.0 − (−1.5000)(6.0) = 14.0 + 9.0 = 23.0000. Phương án B là bẫy hấp dẫn nhất: quên dấu trừ-trừ khi β̂₁ âm nên ra 14.0 − 9.0 = 5.0000; phương án A chia thẳng tổng thô Σxᵢyᵢ cho Σxᵢ² mà không hiệu chỉnh; phương án D chia nhầm S_xy cho S_yy = 250 thay vì S_xx = 80."
          },
          {
            "question": "A simple linear regression models API throughput y (hundreds of requests/second) from concurrent workers x across observed values x ∈ [2, 10] (hypothetical data). The least-squares estimates of the slope and intercept are 4.20 and 6.50, respectively. When x = 5 workers are running, the observed throughput is y = 25.80. Find the fitted value ŷ and the residual e.|||Một mô hình hồi quy tuyến tính đơn mô hình hoá thông lượng API y (trăm yêu cầu/giây) theo số worker chạy đồng thời x trên miền quan sát x ∈ [2, 10] (số giả định). Ước lượng bình phương tối thiểu của hệ số góc (slope) và tung độ gốc (intercept) lần lượt là 4.20 và 6.50. Khi chạy x = 5 worker, thông lượng đo thực tế là y = 25.80. Tìm giá trị dự báo (fitted value) ŷ và phần dư (residual) e.",
            "options": [
              "ŷ = 27.50, e = −1.70|||ŷ = 27.50, e = −1.70",
              "ŷ = 27.50, e = +1.70|||ŷ = 27.50, e = +1.70",
              "ŷ = 36.70, e = −10.90|||ŷ = 36.70, e = −10.90",
              "ŷ = 21.00, e = +4.80|||ŷ = 21.00, e = +4.80"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Watch the wording order (a frequent Final Exam trap): 'slope and intercept are 4.20 and 6.50' means β̂₁ = 4.20 and β̂₀ = 6.50, so ŷ = 6.50 + 4.20x. Because x = 5 lies inside [2, 10], interpolation is valid: ŷ = 6.50 + 4.20(5) = 27.50. By Montgomery 11.2, the residual is always actual minus fitted: e = y − ŷ = 25.80 − 27.50 = −1.70 (the model overpredicted by 1.70). Option B reverses the residual sign as ŷ − y; option C swaps intercept and slope (4.20 + 6.50 × 5 = 36.70); option D drops the intercept completely (4.20 × 5 = 21.00).|||VI: Chú ý thứ tự câu chữ (bẫy rất hay gặp ở Final Exam): 'hệ số góc và tung độ gốc lần lượt là 4.20 và 6.50' nghĩa là β̂₁ = 4.20 và β̂₀ = 6.50, nên ŷ = 6.50 + 4.20x. Vì x = 5 nằm trong [2, 10] nên nội suy hợp lệ: ŷ = 6.50 + 4.20(5) = 27.50. Theo Montgomery 11.2, phần dư luôn là thực tế trừ dự báo: e = y − ŷ = 25.80 − 27.50 = −1.70 (mô hình dự báo cao hơn thực tế 1.70). Phương án B đảo ngược dấu phần dư thành ŷ − y; phương án C đánh tráo tung độ gốc với hệ số góc (4.20 + 6.50 × 5 = 36.70); phương án D quên cộng tung độ gốc (4.20 × 5 = 21.00)."
          },
          {
            "question": "In a simple linear regression with n = 8 observations, the error sum of squares is SS_E = 36.0, the sample mean of x is x̄ = 5.0, and S_xx = 100.0. Find the unbiased estimate of the error variance σ̂² and the estimated standard error of the y-intercept se(β̂₀).|||Trong một hồi quy tuyến tính đơn với n = 8 quan sát, tổng bình phương sai số (error sum of squares) là SS_E = 36.0, trung bình mẫu của x là x̄ = 5.0 và S_xx = 100.0. Tìm ước lượng không chệch của phương sai sai số σ̂² và sai số chuẩn ước lượng của tung độ gốc (standard error of the intercept) se(β̂₀).",
            "options": [
              "σ̂² = 5.1429, se(β̂₀) = 1.3887|||σ̂² = 5.1429, se(β̂₀) = 1.3887",
              "σ̂² = 6.0000, se(β̂₀) = 1.0247|||σ̂² = 6.0000, se(β̂₀) = 1.0247",
              "σ̂² = 6.0000, se(β̂₀) = 2.2500|||σ̂² = 6.0000, se(β̂₀) = 2.2500",
              "σ̂² = 6.0000, se(β̂₀) = 1.5000|||σ̂² = 6.0000, se(β̂₀) = 1.5000"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Under Montgomery 11.2–11.3, simple linear regression estimates two parameters (β₀ and β₁), so residual degrees of freedom are df = n − 2 = 8 − 2 = 6. Thus σ̂² = SS_E / (n − 2) = 36.0 / 6 = 6.0000. Then se(β̂₀) = √[σ̂² · (1/n + x̄²/S_xx)] = √[6.0 · (1/8 + 25/100)] = √(6.0 × 0.375) = √2.25 = 1.5000. Option A is the #1 Chapter 10 trap: dividing SS_E by n − 1 = 7 instead of n − 2 = 6; option B forgets to square x̄ in x̄²/S_xx (using 5/100 instead of 25/100); option C forgets to take the square root and reports the estimated variance V̂(β̂₀) = 2.2500 instead of the standard error.|||VI: Theo Montgomery 11.2–11.3, hồi quy tuyến tính đơn ước lượng hai tham số (β₀ và β₁) nên bậc tự do phần dư là df = n − 2 = 8 − 2 = 6. Do đó σ̂² = SS_E / (n − 2) = 36.0 / 6 = 6.0000. Tiếp theo se(β̂₀) = √[σ̂² · (1/n + x̄²/S_xx)] = √[6.0 · (1/8 + 25/100)] = √(6.0 × 0.375) = √2.25 = 1.5000. Phương án A là bẫy số 1 của Chương 10: chia SS_E cho n − 1 = 7 thay vì n − 2 = 6; phương án B quên bình phương x̄ trong x̄²/S_xx (dùng 5/100 thay vì 25/100); phương án C quên lấy căn bậc hai nên trả về phương sai ước lượng V̂(β̂₀) = 2.2500 thay vì sai số chuẩn."
          },
          {
            "question": "In a simple linear regression analysis, the total corrected sum of squares is SS_T = 4000 and the sample correlation coefficient is r = −0.85. Find the regression sum of squares SS_R and the error sum of squares SS_E.|||Trong một phân tích hồi quy tuyến tính đơn, tổng bình phương toàn phần hiệu chỉnh (total corrected sum of squares) là SS_T = 4000 và hệ số tương quan mẫu (sample correlation coefficient) là r = −0.85. Tìm tổng bình phương hồi quy SS_R và tổng bình phương sai số SS_E.",
            "options": [
              "SS_R = 3400, SS_E = 600|||SS_R = 3400, SS_E = 600",
              "SS_R = 2890, SS_E = 1110|||SS_R = 2890, SS_E = 1110",
              "SS_R = 1110, SS_E = 2890|||SS_R = 1110, SS_E = 2890",
              "SS_R = 600, SS_E = 3400|||SS_R = 600, SS_E = 3400"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: In simple linear regression (Montgomery 11.4, 11.7–11.8), the coefficient of determination is R² = r² = (−0.85)² = 0.7225 (the minus sign vanishes upon squaring). Since R² = SS_R / SS_T and SS_T = SS_R + SS_E, we get SS_R = 0.7225 × 4000 = 2890 and SS_E = 4000 − 2890 = 1110. Option A is the classic Final Exam trap of forgetting to square r (computing |r| · SS_T = 0.85 × 4000 = 3400); option C swaps the explained part SS_R with the unexplained part SS_E; option D both forgets to square r and swaps SS_R with SS_E.|||VI: Trong hồi quy tuyến tính đơn (Montgomery 11.4, 11.7–11.8), hệ số xác định là R² = r² = (−0.85)² = 0.7225 (dấu trừ biến mất khi bình phương). Vì R² = SS_R / SS_T và SS_T = SS_R + SS_E, ta có SS_R = 0.7225 × 4000 = 2890 và SS_E = 4000 − 2890 = 1110. Phương án A là bẫy kinh điển ở Final Exam do quên bình phương r (lấy |r| · SS_T = 0.85 × 4000 = 3400); phương án C đánh tráo phần giải thích được SS_R với phần sai số SS_E; phương án D vừa quên bình phương r vừa đảo chỗ SS_R và SS_E."
          },
          {
            "question": "A regression of server response time y (ms) on active database connections x from n = 26 load-test runs (hypothetical data) produces this Excel Coefficients table: Intercept — Coefficient = 18.40, Standard Error = 4.00, t Stat = 4.60; X Variable 1 — Coefficient = 2.60, Standard Error = 0.40, t Stat = 6.50. To test H₀: β₁ = 2.00 against H₁: β₁ > 2.00 at α = 0.05, find the test statistic t₀, degrees of freedom df, and decision. Given t(0.05, 24) = 1.711, t(0.025, 24) = 2.064, and t(0.05, 25) = 1.708.|||Một hồi quy thời gian phản hồi máy chủ y (ms) theo số kết nối cơ sở dữ liệu hoạt động x từ n = 26 lần đo tải (số giả định) cho bảng Coefficients của Excel: Intercept — Coefficient = 18.40, Standard Error = 4.00, t Stat = 4.60; X Variable 1 — Coefficient = 2.60, Standard Error = 0.40, t Stat = 6.50. Để kiểm định H₀: β₁ = 2.00 đối với H₁: β₁ > 2.00 ở mức α = 0.05, hãy tìm thống kê kiểm định t₀, bậc tự do df và kết luận. Cho t(0.05, 24) = 1.711, t(0.025, 24) = 2.064 và t(0.05, 25) = 1.708.",
            "options": [
              "t₀ = 1.5000, df = 24; fail to reject H₀|||t₀ = 1.5000, df = 24; không bác bỏ H₀ (fail to reject H₀)",
              "t₀ = 6.5000, df = 24; reject H₀|||t₀ = 6.5000, df = 24; bác bỏ H₀ (reject H₀)",
              "t₀ = 1.5000, df = 25; fail to reject H₀|||t₀ = 1.5000, df = 25; không bác bỏ H₀ (fail to reject H₀)",
              "t₀ = 7.6485, df = 24; reject H₀|||t₀ = 7.6485, df = 24; bác bỏ H₀ (reject H₀)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Under Montgomery 11.4, when testing H₀: β₁ = β₁,₀ with a non-zero hypothesized value β₁,₀ = 2.00, compute t₀ = (β̂₁ − β₁,₀) / se(β̂₁) = (2.60 − 2.00) / 0.40 = 1.5000 with df = n − 2 = 26 − 2 = 24. For a right-tailed test at α = 0.05, the critical value is t(0.05, 24) = 1.711; because 1.5000 < 1.711, we fail to reject H₀. Option B is the #1 exam trap: blindly copying Excel's t Stat = 6.50, which only tests H₀: β₁ = 0; option C uses the wrong degrees of freedom df = n − 1 = 25; option D mistakes se(β̂₁) = 0.40 for a raw standard deviation and divides by √26 a second time.|||VI: Theo Montgomery 11.4, khi kiểm định H₀: β₁ = β₁,₀ với mốc khác không β₁,₀ = 2.00, ta tính t₀ = (β̂₁ − β₁,₀) / se(β̂₁) = (2.60 − 2.00) / 0.40 = 1.5000 với bậc tự do df = n − 2 = 26 − 2 = 24. Kiểm định một phía phải ở α = 0.05 có giá trị tới hạn t(0.05, 24) = 1.711; vì 1.5000 < 1.711 nên không bác bỏ H₀. Phương án B là bẫy số 1 ở đề thi: chép nguyên cột t Stat = 6.50 của Excel (chỉ dùng cho H₀: β₁ = 0); phương án C lấy nhầm bậc tự do df = n − 1 = 25; phương án D nhầm se(β̂₁) = 0.40 với độ lệch chuẩn mẫu nên chia thêm √26 một lần nữa."
          },
          {
            "question": "A simple linear regression based on n = 18 observations yields SS_T = 250 and SS_R = 90. Find the ANOVA F-statistic F₀ for testing significance of regression (H₀: β₁ = 0 vs H₁: β₁ ≠ 0), its degrees of freedom (df₁, df₂), and the magnitude |t₀| of the equivalent slope t-test.|||Một hồi quy tuyến tính đơn dựa trên n = 18 quan sát cho SS_T = 250 và SS_R = 90. Tìm thống kê ANOVA F₀ để kiểm định ý nghĩa hồi quy (H₀: β₁ = 0 đối với H₁: β₁ ≠ 0), cặp bậc tự do (df₁, df₂) và độ lớn |t₀| của kiểm định t tương đương cho hệ số góc.",
            "options": [
              "F₀ = 9.5625, df = (1, 17), |t₀| = 3.0923|||F₀ = 9.5625, df = (1, 17), |t₀| = 3.0923",
              "F₀ = 0.5625, df = (1, 16), |t₀| = 0.7500|||F₀ = 0.5625, df = (1, 16), |t₀| = 0.7500",
              "F₀ = 5.7600, df = (1, 16), |t₀| = 2.4000|||F₀ = 5.7600, df = (1, 16), |t₀| = 2.4000",
              "F₀ = 9.0000, df = (1, 16), |t₀| = 3.0000|||F₀ = 9.0000, df = (1, 16), |t₀| = 3.0000"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Under Montgomery 11.4, SS_E = SS_T − SS_R = 250 − 90 = 160, df₁ = 1, and df₂ = n − 2 = 18 − 2 = 16. Thus MS_R = SS_R / 1 = 90, MS_E = SS_E / 16 = 160 / 16 = 10, and F₀ = MS_R / MS_E = 90 / 10 = 9.0000. In simple linear regression, F₀ = t₀² holds exactly for testing H₀: β₁ = 0, so |t₀| = √9.0000 = 3.0000. Option A divides SS_E by n − 1 = 17 instead of n − 2 = 16; option B takes the raw ratio SS_R / SS_E = 90 / 160 without dividing SS_E by its degrees of freedom; option C wrongly divides SS_T = 250 instead of SS_E = 160 by 16.|||VI: Theo Montgomery 11.4, ta có SS_E = SS_T − SS_R = 250 − 90 = 160, df₁ = 1 và df₂ = n − 2 = 18 − 2 = 16. Do đó MS_R = SS_R / 1 = 90, MS_E = SS_E / 16 = 160 / 16 = 10 và F₀ = MS_R / MS_E = 90 / 10 = 9.0000. Trong hồi quy tuyến tính đơn, đẳng thức F₀ = t₀² đúng tuyệt đối khi kiểm định H₀: β₁ = 0 nên |t₀| = √9.0000 = 3.0000. Phương án A chia SS_E cho n − 1 = 17 thay vì n − 2 = 16; phương án B lấy thẳng tỉ số SS_R / SS_E = 90 / 160 mà quên chia bậc tự do; phương án C chia nhầm SS_T = 250 thay vì SS_E = 160 cho 16."
          },
          {
            "question": "A random sample of n = 11 bivariate normal pairs (X, Y) yields S_xx = 50, S_yy = 200, and S_xy = −80. Compute the sample Pearson correlation coefficient r and the test statistic t₀ for testing H₀: ρ = 0 versus H₁: ρ ≠ 0 under Montgomery 11.8.|||Một mẫu ngẫu nhiên gồm n = 11 cặp chuẩn hai chiều (X, Y) cho S_xx = 50, S_yy = 200 và S_xy = −80. Tính hệ số tương quan mẫu Pearson r và thống kê kiểm định t₀ để kiểm định H₀: ρ = 0 đối với H₁: ρ ≠ 0 theo Montgomery 11.8.",
            "options": [
              "r = +0.8000, t₀ = +4.0000|||r = +0.8000, t₀ = +4.0000",
              "r = −0.8000, t₀ = −4.0000|||r = −0.8000, t₀ = −4.0000",
              "r = −0.8000, t₀ = −6.6667|||r = −0.8000, t₀ = −6.6667",
              "r = −0.8000, t₀ = −4.2164|||r = −0.8000, t₀ = −4.2164"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Under Montgomery 11.8, r = S_xy / √(S_xx · S_yy) = −80 / √(50 × 200) = −80 / 100 = −0.8000 (the sign of r always equals the sign of S_xy and of the slope β̂₁). Then with df = n − 2 = 9, t₀ = r · √(n − 2) / √(1 − r²) = (−0.8000) · √9 / √(1 − 0.64) = −2.4 / 0.6 = −4.0000 (which also equals β̂₁ / se(β̂₁) = −1.6 / 0.4). Option A drops the minus sign (confusing r with Excel's non-negative Multiple R = |r|); option C forgets the square root on (1 − r²) in the denominator; option D uses √(n − 1) = √10 instead of √(n − 2) = √9.|||VI: Theo Montgomery 11.8, r = S_xy / √(S_xx · S_yy) = −80 / √(50 × 200) = −80 / 100 = −0.8000 (dấu của r luôn trùng dấu S_xy và dấu hệ số góc β̂₁). Tiếp theo với df = n − 2 = 9, t₀ = r · √(n − 2) / √(1 − r²) = (−0.8000) · √9 / √(1 − 0.64) = −2.4 / 0.6 = −4.0000 (và bằng hệt β̂₁ / se(β̂₁) = −1.6 / 0.4). Phương án A đánh mất dấu âm (nhầm r với Multiple R = |r| không âm của Excel); phương án C quên dấu căn ở mẫu số (1 − r²); phương án D dùng nhầm √(n − 1) = √10 thay vì √(n − 2) = √9."
          },
          {
            "question": "A web engineer inspects two hypothetical datasets. Dataset 1 measures cache TTL x (minutes: 2, 3, 4, 5, 6, 7, 8) and p95 latency y = (x − 5)² + 40 (ms), giving r = 0.0000. Dataset 2 tracks daily Dark Mode users x and daily HTTP 5xx errors y over 30 days while overall site traffic grows steadily, giving r = +0.94 (P-value < 0.0001). Which conclusion is CORRECT?|||Một kỹ sư web phân tích hai tập dữ liệu giả định. Tập 1 đo thời gian lưu cache TTL x (phút: 2, 3, 4, 5, 6, 7, 8) và độ trễ p95 y = (x − 5)² + 40 (ms), thu được r = 0.0000. Tập 2 theo dõi số người dùng Dark Mode hằng ngày x và số lỗi HTTP 5xx hằng ngày y trong 30 ngày khi tổng lưu lượng truy cập trang tăng đều, thu được r = +0.94 (P-value < 0.0001). Kết luận nào ĐÚNG?",
            "options": [
              "In Dataset 1, r = 0.0000 proves latency and TTL are independent; in Dataset 2, r = +0.94 with P < 0.0001 proves Dark Mode causes 5xx errors.|||Ở Tập 1, r = 0.0000 chứng minh độ trễ và TTL độc lập; ở Tập 2, r = +0.94 kèm P < 0.0001 chứng minh Dark Mode gây ra lỗi 5xx.",
              "Converting x in Dataset 1 from minutes to seconds changes r, and Dataset 2's regression line safely extrapolates 5xx errors to 10 times the observed traffic.|||Đổi đơn vị x ở Tập 1 từ phút sang giây sẽ làm thay đổi r, và đường hồi quy của Tập 2 ngoại suy an toàn số lỗi 5xx ở mức lưu lượng gấp 10 lần dữ liệu đã đo.",
              "In Dataset 1, r = 0.0000 only means no LINEAR trend — a strong quadratic relationship still exists; in Dataset 2, r = +0.94 does NOT prove causation because rising total traffic confounds both x and y.|||Ở Tập 1, r = 0.0000 chỉ có nghĩa không có xu hướng TUYẾN TÍNH — quan hệ cong bậc hai vẫn rất chặt; ở Tập 2, r = +0.94 KHÔNG chứng minh nhân quả vì tổng lưu lượng tăng là biến gây nhiễu (confounder) kéo cả x và y tăng theo.",
              "In Dataset 1, r = 0.0000 means all y values are constant with zero variance; in Dataset 2, R² = 0.94 means Dark Mode explains 94% of the variation in 5xx errors.|||Ở Tập 1, r = 0.0000 nghĩa là mọi giá trị y bằng nhau với phương sai bằng 0; ở Tập 2, R² = 0.94 nghĩa là Dark Mode giải thích 94% biến thiên của lỗi 5xx."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Pearson r measures ONLY linear association (Montgomery 11.8): a symmetric parabola y = (x − 5)² + 40 has r = 0.0000 despite exact functional dependence (variance s_y² = 14.0 > 0), just like Anscombe's quartet warns us to plot the data. Moreover, correlation does not imply causation — total traffic is a classic confounding variable driving both Dark Mode user counts and 5xx errors upward. Option A falls into both classic fallacies (r = 0 ⇒ independence and correlation ⇒ causation); option B is wrong because r is unit-invariant (minutes vs seconds gives identical r = 0.0000) and far extrapolation is dangerous; option D wrongly claims y is constant and forgets to square r (R² = 0.94² = 0.8836, not 0.94).|||VI: Hệ số Pearson r CHỈ đo liên hệ tuyến tính (Montgomery 11.8): đường parabol đối xứng y = (x − 5)² + 40 cho r = 0.0000 dù y phụ thuộc hàm số chặt chẽ vào x (phương sai s_y² = 14.0 > 0), đúng như bài học bộ tứ Anscombe nhắc ta luôn vẽ biểu đồ dữ liệu. Hơn nữa, tương quan không suy ra nhân quả — tổng lưu lượng truy cập là biến gây nhiễu kinh điển cùng kéo cả số người dùng Dark Mode lẫn số lỗi 5xx đi lên. Phương án A dính cả hai ngộ nhận kinh điển (r = 0 ⇒ độc lập và tương quan ⇒ nhân quả); phương án B sai vì r bất biến theo đơn vị (đổi phút sang giây r vẫn bằng 0.0000) và ngoại suy xa rất nguy hiểm; phương án D sai khi nói y không đổi và quên bình phương r (R² = 0.94² = 0.8836 chứ không phải 0.94)."
          }
        ]
      },
    },
  ],
};
