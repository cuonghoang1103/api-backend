/**
 * MAS291 — chương 9 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-MAS291) 2026-12-01T10:14.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 9,
  lessons: [
    {
      title: "9.4 — Two means with known variances: z-test and confidence interval|||9.4 — Hai trung bình khi biết phương sai: kiểm định z và khoảng tin cậy",
      slug: "mas291-d9-4-hai-trung-binh-biet-phuong-sai",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Suy luận hai mẫu cho hiệu μ₁ − μ₂ khi biết σ₁², σ₂²: phân phối của X̄₁ − X̄₂, kiểm định z với Δ₀ = 0 và Δ₀ ≠ 0, khoảng tin cậy, độ rộng và bẫy cộng σ.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 9 · Lesson 9.4 · Montgomery section 10.1 — Inference on the Difference in Means of Two Normal Distributions, Variances Known · FLM sessions 47–50</span>
<h2>Comparing two means when both variances are known: add the variances, compute z₀, and read the confidence interval</h2>
<p class="lead">Chapters 7 and 8 taught you how to estimate and test ONE population mean μ when σ is known. In real engineering and software work you almost always compare TWO groups: Machine 1 versus Machine 2, or Version A versus Version B of a web page. Every formula in this lesson follows the exact same skeleton — estimate minus hypothesis divided by SE, and estimate ± critical value × SE — with one vital twist: you subtract the two means, yet you <strong>ADD</strong> their variances.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>10.1 Inference on the Difference in Means of Two Normal Distributions, Variances Known</strong> (hypothesis tests, confidence intervals, and sample-size formulas; sub-section numbering differs slightly across printings). FLM <strong>sessions 47–50</strong> (Montgomery Chapter 10, CLO7–CLO8); on the website this is Chapter 9. Needed from before: sampling distribution of x̄ and of a difference in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a> (older summary: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-mau-ty-le-hieu">lesson 6.2</a>); confidence intervals with known σ in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">lesson 7.3</a> and one-sided bounds in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">lesson 7.2</a>; hypothesis testing logic and the one-sample z-test in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">lesson 8.2</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">lesson 8.3</a>. Next: when σ₁, σ₂ are unknown ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">lesson 9.5 (pooled t and Welch t)</a>; comparing two proportions ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">lesson 9.6</a>; paired data ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">lesson 9.3</a>. Older summary for this chapter: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-trung-binh">lesson 9.1</a>.</div>

<h3>0. Read the symbols and keywords before the lesson</h3>
<p>Two samples simply double the subscripts: index 1 belongs to population 1, index 2 belongs to population 2. Read each symbol aloud once so it never feels foreign.</p>
<div class="kv-grid">
<div class="kv"><span class="k">μ₁, μ₂ (read "mu one, mu two")</span><span class="v">the two unknown TRUE population means. The target parameter of the whole lesson is their difference μ₁ − μ₂.</span></div>
<div class="kv"><span class="k">x̄₁, x̄₂ (read "x-bar one, x-bar two")</span><span class="v">the two sample means computed from independent samples of sizes n₁ and n₂. Their difference x̄₁ − x̄₂ is the unbiased point estimator of μ₁ − μ₂.</span></div>
<div class="kv"><span class="k">σ₁², σ₂² (read "sigma one squared, sigma two squared")</span><span class="v">the two KNOWN population variances; σ₁ and σ₂ are the known population standard deviations. Notice the exam may write N(μ, σ²) — the second number is ALREADY the variance!</span></div>
<div class="kv"><span class="k">Δ₀ (read "capital delta naught")</span><span class="v">the hypothesised value of μ₁ − μ₂ in H₀: μ₁ − μ₂ = Δ₀. Most questions test "equal means" so Δ₀ = 0, but many test a nonzero threshold like Δ₀ = 5 or Δ₀ = 10.</span></div>
<div class="kv"><span class="k">SE(X̄₁ − X̄₂) = √(σ₁²/n₁ + σ₂²/n₂)</span><span class="v">the standard error of the difference of two independent sample means. Always SQUARE each σ, divide by its own n, ADD the two terms, then take ONE square root at the end.</span></div>
<div class="kv"><span class="k">z₀ (read "z naught")</span><span class="v">the two-sample z test statistic: how many standard errors the observed difference x̄₁ − x̄₂ sits away from the hypothesised gap Δ₀.</span></div>
<div class="kv"><span class="k">width (of a confidence interval)</span><span class="v">upper limit minus lower limit = 2 × margin of error = 2 · z<sub>α/2</sub> · SE. A very frequent PT/FE question — twice the margin of error, not once!</span></div>
<div class="kv"><span class="k">independent samples</span><span class="v">observations in sample 1 have no pairing with observations in sample 2. If the same item is measured twice (before/after), use paired t in lesson 9.3, NOT this lesson.</span></div>
</div>
<p>English keywords in exam prompts that tell you exactly what to compute:</p>
<table>
<thead><tr><th>Keyword in the question</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>"with standard deviations σ₁ = … and σ₂ = …" / "variances are known"</td><td>population σ₁, σ₂ are given</td><td>use <strong>z</strong> (this lesson), even if the prompt also prints t-values as distractors</td></tr>
<tr><td>"sample standard deviations s₁ = …, s₂ = …"</td><td>only sample SDs are known</td><td>variances unknown ⇒ use t in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">lesson 9.5</a></td></tr>
<tr><td>"same mean" / "differ" / "different mean"</td><td>test μ₁ = μ₂ vs μ₁ ≠ μ₂</td><td>two-sided test with Δ₀ = 0; halve α ⇒ z<sub>α/2</sub> and double one tail for P-value</td></tr>
<tr><td>"exceeds … by more than 5" / "at least 5 units higher"</td><td>nonzero threshold Δ₀ = 5</td><td>H₀: μ₁ − μ₂ = 5, H₁: μ₁ − μ₂ &gt; 5 (check order of 1 and 2 carefully!)</td></tr>
<tr><td>"width of the 95% confidence interval"</td><td>total length U − L</td><td>compute 2 · z<sub>0.025</sub> · √(σ₁²/n₁ + σ₂²/n₂) — do NOT forget the factor 2</td></tr>
<tr><td>"from N(μ, 48) … from N(μ, 25)"</td><td>second number is variance σ²</td><td>plug 48 and 25 directly as σ₁² and σ₂², do NOT square them again</td></tr>
</tbody>
</table>

<h3>1. Distribution of X̄₁ − X̄₂: why variances ADD even when you subtract means</h3>
<p>Suppose you draw an independent random sample of size n₁ from population 1 (mean μ₁, variance σ₁²) and an independent random sample of size n₂ from population 2 (mean μ₂, variance σ₂²). From <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">lesson 6.4</a>, each sample mean has its own sampling distribution: X̄₁ has mean μ₁ and variance σ₁²/n₁; X̄₂ has mean μ₂ and variance σ₂²/n₂.</p>
<p>Now subtract them to form X̄₁ − X̄₂. Because expectation is linear, the mean of the difference is the difference of the means: E(X̄₁ − X̄₂) = μ₁ − μ₂. What about the variance? Recall the variance rule for independent random variables: V(aX + bY) = a²V(X) + b²V(Y). With a = +1 and b = −1, we get (−1)² = +1, so:</p>
<div class="formula"><span class="lbl">Sampling distribution of X̄₁ − X̄₂ (Montgomery, section 10.1)</span>X̄₁ − X̄₂ ~ N( μ₁ − μ₂ , σ₁²/n₁ + σ₂²/n₂ )<br>SE(X̄₁ − X̄₂) = √( σ₁²/n₁ + σ₂²/n₂ )<br>Standardisation: Z = [ (X̄₁ − X̄₂) − (μ₁ − μ₂) ] / √( σ₁²/n₁ + σ₂²/n₂ ) ~ N(0, 1)</div>
<ul>
<li><strong>Exact condition:</strong> both populations are normally distributed AND the two samples are independent ⇒ exact normal distribution for ANY n₁, n₂ ≥ 1.</li>
<li><strong>Large-sample condition (CLT):</strong> even if the populations are NOT normal (for instance, skewed response times), when both n₁ and n₂ are large (common rule of thumb: n₁ ≥ 30 and n₂ ≥ 30), the Central Limit Theorem makes X̄₁ − X̄₂ approximately normal with the exact same mean and variance.</li>
<li><strong>Direct probability questions:</strong> if the exam asks for P(X̄₁ − X̄₂ &gt; c), standardise using μ₁ − μ₂ and SE = √(σ₁²/n₁ + σ₂²/n₂), then read the standard normal table Φ(z) (see Example 4a).</li>
</ul>
<p><strong>Everyday picture.</strong> Imagine comparing the lunch queue wait time at two canteens on the FPTU campus. Canteen 1's average wait wobbles randomly by a few minutes each day; Canteen 2's average wait also wobbles independently. On a lucky day Canteen 1 is faster while Canteen 2 is slower — the gap widens; on another day the reverse happens. Two independent sources of randomness <em>cannot cancel each other out</em>; they combine to make the gap X̄₁ − X̄₂ MORE variable than either average alone. That is why variances ADD even though you subtract the means.</p>
<p><strong>What if…?</strong> (a) Double both n₁ and n₂ ⇒ both σ₁²/n₁ and σ₂²/n₂ halve ⇒ SE shrinks by a factor of 1/√2 ≈ 0.707. (b) Quadruple both n₁ and n₂ ⇒ SE halves. (c) Make n₁ huge while keeping n₂ tiny (say n₁ = 10000, n₂ = 4) ⇒ σ₁²/n₁ nearly vanishes, yet SE is STILL stuck at σ₂/√4 = σ₂/2! The noisier or smaller sample acts as a bottleneck — an insight we revisit in the Advanced section.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Two independent samples</span><span class="lz-d">X̄₁ has variance σ₁²/n₁; X̄₂ has variance σ₂²/n₂.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Take the difference</span><span class="lz-d">Mean subtracts: μ₁ − μ₂. Variances ADD: σ₁²/n₁ + σ₂²/n₂.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Take ONE square root</span><span class="lz-d">SE = √(σ₁²/n₁ + σ₂²/n₂) is one normal "step" of X̄₁ − X̄₂.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Standardise to Z</span><span class="lz-d">Subtract μ₁ − μ₂ (or Δ₀), divide by SE ⇒ standard normal N(0, 1).</span></div>
</div>

<h3>2. The biggest trap of this lesson: adding σ instead of adding σ²</h3>
<p>Every semester, the single most common calculation mistake in Chapter 9 is mishandling the square root in SE. Students compute the two individual standard errors SE₁ = σ₁/√n₁ and SE₂ = σ₂/√n₂, and then simply ADD them: SE₁ + SE₂. Or they forget to square σ₁ and σ₂ inside the root. Or they see a minus sign in x̄₁ − x̄₂ and write a minus sign between the two variances.</p>
<p>Why is SE₁ + SE₂ ALWAYS wrong? By basic algebra (the Pythagorean theorem!), for any positive numbers a and b, √(a² + b²) is STRICTLY SMALLER than a + b. Think of a right triangle with legs a = 3 and b = 4: the hypotenuse is √(3² + 4²) = 5, NOT 3 + 4 = 7! Independent noises add like perpendicular legs of a right triangle (Pythagoras), NEVER end-to-end in a straight line.</p>
<table>
<thead><tr><th>Formula</th><th>Verdict</th><th>Numerical value for σ₁ = 12, n₁ = 16; σ₂ = 16, n₂ = 25</th><th>Effect on z₀ and CI</th></tr></thead>
<tbody>
<tr><td><strong>√(σ₁²/n₁ + σ₂²/n₂)</strong></td><td><strong>CORRECT</strong></td><td>√(144/16 + 256/25) = √(9 + 10.24) = <strong>4.3863</strong></td><td>Exact z₀; 95% CI covers true μ₁ − μ₂ 95% of the time</td></tr>
<tr><td>σ₁/√n₁ + σ₂/√n₂</td><td>WRONG (adding SEs / σ)</td><td>12/4 + 16/5 = 3 + 3.2 = 6.2000</td><td>SE too BIG ⇒ z₀ too small (misses real effects), CI way too wide</td></tr>
<tr><td>√(σ₁/n₁ + σ₂/n₂)</td><td>WRONG (forgot to square σ)</td><td>√(12/16 + 16/25) = √1.39 = 1.1790</td><td>Wrong units (√unit!) ⇒ SE far too small, z₀ explodes</td></tr>
<tr><td>√(|σ₁²/n₁ − σ₂²/n₂|)</td><td>WRONG (subtracting variances)</td><td>√(|9 − 10.24|) = √1.24 = 1.1136</td><td>Can even give √(negative) or 0! Coverage collapses (~38%)</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding σ (or σ/√n) instead of adding σ²/n.</strong> Remember the Pythagorean slogan: <em>variances add, standard deviations do NOT</em>. In Example 1 below, Machine 1 has σ₁/√n₁ = 0.3 and Machine 2 has σ₂/√n₂ = 0.4. The true SE is √(0.3² + 0.4²) = <strong>0.5</strong>, giving z₀ = 2.40 (reject H₀ at α = 0.05). A student who adds 0.3 + 0.4 = 0.7 gets z₀ = 1.7143 and FAILS to reject — completely flipping the conclusion! Exam writers deliberately put the "added SE" result among the multiple-choice distractors.</p></div>

<h3>3. The two-sample z-test: z₀ and Montgomery's 7-step procedure</h3>
<p>Once you have the distribution of X̄₁ − X̄₂, the hypothesis test is identical in logic to the one-sample z-test in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">lesson 8.3</a>. We test H₀: μ₁ − μ₂ = Δ₀ against one of three alternatives (two-sided ≠, upper-tailed &gt;, or lower-tailed &lt;). Assuming H₀ is true, μ₁ − μ₂ equals Δ₀, so standardising X̄₁ − X̄₂ produces the test statistic:</p>
<div class="formula"><span class="lbl">Two-sample z test statistic (Montgomery, section 10.1)</span>z₀ = ( x̄₁ − x̄₂ − Δ₀ ) / √( σ₁²/n₁ + σ₂²/n₂ )</div>
<ul>
<li><strong>Numerator (x̄₁ − x̄₂) − Δ₀:</strong> how far the observed gap between the two sample means sits from the hypothesised gap Δ₀. When testing H₀: μ₁ = μ₂, Δ₀ = 0, so the numerator is simply x̄₁ − x̄₂.</li>
<li><strong>Denominator √(σ₁²/n₁ + σ₂²/n₂):</strong> one normal step (SE) of X̄₁ − X̄₂.</li>
<li><strong>Distribution under H₀:</strong> z₀ ~ N(0, 1) (exact if both populations are normal; approximate if n₁, n₂ are large).</li>
<li><strong>Conditions:</strong> two INDEPENDENT random samples; BOTH population variances σ₁² and σ₂² are KNOWN; both populations normal (or n₁, n₂ large).</li>
</ul>
<p>Decision rules — both the critical-value method and the P-value method ALWAYS give the exact same conclusion, just as in Chapter 8:</p>
<div class="formula"><span class="lbl">Rejection rules &amp; P-values (Montgomery, section 10.1)</span>H₁: μ₁ − μ₂ ≠ Δ₀ (two-sided): reject if |z₀| &gt; z<sub>α/2</sub> &nbsp;|&nbsp; P = 2 × [1 − Φ(|z₀|)]<br>H₁: μ₁ − μ₂ &gt; Δ₀ (upper-tailed): reject if z₀ &gt; z<sub>α</sub> &nbsp;|&nbsp; P = 1 − Φ(z₀)<br>H₁: μ₁ − μ₂ &lt; Δ₀ (lower-tailed): reject if z₀ &lt; −z<sub>α</sub> &nbsp;|&nbsp; P = Φ(z₀)<br>Equivalent P-value rule: reject H₀ if P ≤ α; fail to reject if P &gt; α</div>
<p>Here is Montgomery's 7-step procedure adapted specifically for two means with known variances:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parameter of interest &amp; labels</div><div class="lz-nsub">Define μ₁ and μ₂ clearly with units, and lock WHICH group is 1 and which is 2. Parameter: μ₁ − μ₂.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Null hypothesis — H₀: μ₁ − μ₂ = Δ₀</div><div class="lz-nsub">Always an equals sign (usually Δ₀ = 0, i.e., μ₁ = μ₂).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alternative hypothesis — H₁</div><div class="lz-nsub">μ₁ − μ₂ ≠ Δ₀, &gt; Δ₀, or &lt; Δ₀, chosen strictly from the wording BEFORE computing x̄₁ − x̄₂.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Significance level α</div><div class="lz-nsub">Given by the question (commonly 0.05, 0.01, or 0.10).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Test statistic</div><div class="lz-nsub">z₀ = (x̄₁ − x̄₂ − Δ₀) / √(σ₁²/n₁ + σ₂²/n₂).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Rejection criterion</div><div class="lz-nsub">Critical value z<sub>α</sub> or z<sub>α/2</sub> (two-sided ⇒ split α in half!), or P-value ≤ α.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Computations &amp; conclusion in words</div><div class="lz-nsub">Compute SE first, then z₀, then P-value/comparison, then state the conclusion in context ("reject" or "fail to reject", never "accept").</div></div></div>
</div>

<h3>4. When Δ₀ ≠ 0 ("exceeds by more than 5 units") and locking the order 1 vs 2</h3>
<p>Why would anyone test Δ₀ ≠ 0 instead of Δ₀ = 0? Because in engineering and business, a tiny difference is often NOT worth the cost of switching! Suppose refactoring a microservice or buying a new packaging machine costs money and risk. Proving that the new version is 0.2 ms faster than the old version (μ₁ − μ₂ &gt; 0) does not justify a migration. You want proof that the new version beats the old one by <strong>more than 10 ms</strong> (or that a new material is stronger by <strong>more than 5 units</strong>). That minimum worthwhile gain is Δ₀.</p>
<p>Watch carefully how English wording translates into H₀, H₁, and the sign of Δ₀:</p>
<table>
<thead><tr><th>Wording in the question</th><th>Label 1 and 2</th><th>Hypotheses</th></tr></thead>
<tbody>
<tr><td>"Both machines have the same mean"</td><td>1 = Machine 1, 2 = Machine 2</td><td>H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0</td></tr>
<tr><td>"Internet sales exceed mail-order sales"</td><td>1 = Internet, 2 = Mail-order</td><td>H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ &gt; 0</td></tr>
<tr><td>"Material A is stronger than B by more than 5 units"</td><td>1 = Material A, 2 = Material B</td><td>H₀: μ₁ − μ₂ = 5, H₁: μ₁ − μ₂ &gt; 5</td></tr>
<tr><td>"New version B is faster than old version A by more than 10 ms" (smaller load time = faster!)</td><td>1 = Version A (old), 2 = Version B (new)</td><td>μ_A − μ_B &gt; 10 ⇒ H₀: μ₁ − μ₂ = 10, H₁: μ₁ − μ₂ &gt; 10</td></tr>
<tr><td>"Claim: Brand 1 lasts at least 5 hours longer than Brand 2" (testing whether the claim is overstated)</td><td>1 = Brand 1, 2 = Brand 2</td><td>H₀: μ₁ − μ₂ = 5, H₁: μ₁ − μ₂ &lt; 5</td></tr>
</tbody>
</table>
<p><strong>Tip for "faster / lower / cheaper" metrics:</strong> when smaller is better (response time, error count, fuel consumption), define 1 = OLD (expected larger) and 2 = NEW (expected smaller). Then "new saves more than 10 ms" becomes μ₁ − μ₂ &gt; 10 — everything stays positive and upper-tailed, which makes mental checks much easier!</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — swapping sample 1 and sample 2 halfway through.</strong> Suppose you write H₁: μ₁ − μ₂ &gt; 5 (with 1 = New, 2 = Old), then accidentally plug x̄_Old − x̄_New into the numerator while still subtracting +5. Your z₀ becomes completely wrong (not even the right magnitude!). Rule: write <strong>"1 = …, 2 = …"</strong> on scratch paper before touching your calculator, and verify that x̄₁, σ₁, n₁ all come from group 1, while x̄₂, σ₂, n₂ all come from group 2. Note that if you swap 1 and 2 consistently everywhere, z₀ simply flips sign and the P-value and final decision remain 100% identical.</p></div>

<h3>5. Confidence interval for μ₁ − μ₂: two-sided, one-sided, width, duality and sample size</h3>
<p>A hypothesis test only answers "reject or not?". A <strong>confidence interval (CI)</strong> tells you BOTH whether the difference is statistically significant AND how large the difference likely is in real units (grams, ms, hours). Just as in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">lesson 7.3</a>, we start from the point estimate x̄₁ − x̄₂ and step outward by a critical value times SE:</p>
<div class="formula"><span class="lbl">100(1 − α)% Confidence Intervals for μ₁ − μ₂, σ₁, σ₂ known (Montgomery, section 10.1)</span>Two-sided CI: (x̄₁ − x̄₂) ± z<sub>α/2</sub> · √( σ₁²/n₁ + σ₂²/n₂ )<br>One-sided lower bound: μ₁ − μ₂ ≥ (x̄₁ − x̄₂) − z<sub>α</sub> · √( σ₁²/n₁ + σ₂²/n₂ )<br>One-sided upper bound: μ₁ − μ₂ ≤ (x̄₁ − x̄₂) + z<sub>α</sub> · √( σ₁²/n₁ + σ₂²/n₂ )</div>
<ul>
<li><strong>Margin of error E:</strong> E = z<sub>α/2</sub> · √(σ₁²/n₁ + σ₂²/n₂) (half the interval's length).</li>
<li><strong>Width W of the two-sided CI:</strong> W = Upper − Lower = <strong>2 · E = 2 · z<sub>α/2</sub> · √(σ₁²/n₁ + σ₂²/n₂)</strong>. Notice that W does NOT depend on x̄₁ or x̄₂ at all!</li>
<li><strong>Duality with the two-sided z-test:</strong> At significance level α, the two-sided test rejects H₀: μ₁ − μ₂ = Δ₀ <strong>if and only if</strong> Δ₀ lies OUTSIDE the 100(1 − α)% two-sided CI for μ₁ − μ₂. In particular, for H₀: μ₁ = μ₂ (Δ₀ = 0):
  <ul>
    <li>If the CI <strong>contains 0</strong> (negative lower limit, positive upper limit) ⇒ 0 is a believable value ⇒ fail to reject H₀.</li>
    <li>If the entire CI is <strong>strictly positive</strong> (L &gt; 0) ⇒ reject H₀ and conclude μ₁ &gt; μ₂.</li>
    <li>If the entire CI is <strong>strictly negative</strong> (U &lt; 0) ⇒ reject H₀ and conclude μ₁ &lt; μ₂.</li>
  </ul>
</li>
<li><strong>One-sided CI ↔ one-sided test:</strong> A 100(1 − α)% lower confidence bound corresponds to an upper-tailed test at level α (reject H₀: μ₁ − μ₂ = Δ₀ in favour of μ₁ − μ₂ &gt; Δ₀ ⇔ the lower bound is strictly greater than Δ₀).</li>
</ul>
<p><strong>Choosing equal sample sizes n₁ = n₂ = n (Montgomery, section 10.1):</strong> If you want a 100(1 − α)% two-sided CI whose margin of error does not exceed E, set z<sub>α/2</sub> · √((σ₁² + σ₂²)/n) ≤ E and solve for n. Similarly, for a one-sided z-test at level α to detect a true difference δ = μ₁ − μ₂ with power 1 − β (type II error β):</p>
<div class="formula"><span class="lbl">Equal sample size n₁ = n₂ = n (Montgomery, section 10.1)</span>For CI with margin of error E: n = (z<sub>α/2</sub> / E)² · (σ₁² + σ₂²)<br>For one-sided z-test (power 1 − β at true gap δ): n = (z<sub>α</sub> + z<sub>β</sub>)² · (σ₁² + σ₂²) / (δ − Δ₀)²<br>For two-sided z-test (approx.): replace z<sub>α</sub> by z<sub>α/2</sub> · Always ROUND UP to an integer</div>
<p>Remember: this formula gives the sample size <strong>per group</strong> (n₁ = n and n₂ = n), so the total number of observations across both groups is 2n.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — using t-values just because the exam printed them.</strong> Real MAS291 exams (PT3 and FE) routinely list FOUR critical values at the end of a known-variance question, such as <code>z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645, t<sub>0.025,43</sub> = 2.017, t<sub>0.05,43</sub> = 1.681</code>. Those t-values are pure decoys! Once the prompt states population standard deviations σ₁ and σ₂ are known, ALWAYS ignore t and pick z<sub>α/2</sub> (two-sided) or z<sub>α</sub> (one-sided).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — confusing CI width with margin of error, or misreading N(μ, σ²).</strong> Two quick traps that cost easy exam points: (1) If the question asks for the <strong>width</strong> of the CI, you MUST multiply by 2: W = 2 · z<sub>α/2</sub> · SE; stopping at z<sub>α/2</sub> · SE gives only half the width. (2) In MAS291 and Montgomery, <code>N(μ, 48)</code> means variance σ² = 48 (NOT σ = 48). Squaring 48 again produces an absurdly huge SE.</p></div>

<h3>6. Decision tree: picking the right two-sample method</h3>
<p>Chapter 9 has four major procedures. Before plugging into any formula, run through this quick 4-layer check so you never mix up lesson 9.4 with 9.3, 9.5, or 9.6:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1: Parameter</span><span class="lz-v">Comparing two <strong>proportions</strong> (p₁ − p₂, counts X₁/n₁ and X₂/n₂) ⇒ jump to <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">lesson 9.6</a>. Comparing two <strong>means</strong> (μ₁ − μ₂) ⇒ go to Layer 2.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2: Pairing</span><span class="lz-v">Same subjects/items measured twice (before vs after, matched pairs) ⇒ <strong>paired t-test</strong> (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">lesson 9.3</a>). Two <strong>independent</strong> samples ⇒ go to Layer 3.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3: σ₁, σ₂ known?</span><span class="lz-v"><strong>YES</strong> (prompt gives population σ₁, σ₂ or variances σ₁², σ₂²) ⇒ <strong>THIS LESSON (9.4): two-sample z-test &amp; z-CI</strong>, SE = √(σ₁²/n₁ + σ₂²/n₂).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4: Only s₁, s₂</span><span class="lz-v"><strong>NO</strong> (unknown σ₁, σ₂; only sample s₁, s₂ given) ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">lesson 9.5</a>: pooled t (df = n₁ + n₂ − 2) if variances assumed equal, or Welch t if unequal.</span></div>
</div>

<h3>✍ Worked examples by hand</h3>
<p>Work through all four examples below with a calculator before looking at the Python output. They progress from clean mechanics (Example 1) to Δ₀ ≠ 0 in an A/B test (Example 2), CI width and sample size (Example 3), and an FE-level probability + power sample-size problem (Example 4).</p>

<p><strong>Example 1 — Comparing two machines (Δ₀ = 0, two-sided z-test, 95% CI, and the adding-SE trap).</strong> Question: "Two automatic machines package 500 g coffee bags. Fill weights are normally distributed with known standard deviations σ₁ = 1.5 g (Machine 1) and σ₂ = 2.4 g (Machine 2). Independent random samples give n₁ = 25, x̄₁ = 501.4 g and n₂ = 36, x̄₂ = 500.2 g. (a) Test whether the two machines have the same mean fill weight at α = 0.05 and α = 0.01 using both critical values and P-value. (b) Construct a 95% two-sided CI for μ₁ − μ₂ and verify duality."</p>
<p><em>Recognise:</em> "two machines", "independent random samples", "known standard deviations σ₁, σ₂" ⇒ two-sample z (lesson 9.4); "same mean" ⇒ two-sided with Δ₀ = 0.</p>
<ol>
<li>Labels: 1 = Machine 1, 2 = Machine 2. Parameter: μ₁ − μ₂ (g).</li>
<li>Hypotheses: H₀: μ₁ − μ₂ = 0; H₁: μ₁ − μ₂ ≠ 0 (two-sided).</li>
<li>Point estimate: x̄₁ − x̄₂ = 501.4 − 500.2 = 1.2 g.</li>
<li>Variance terms: σ₁²/n₁ = 1.5²/25 = 2.25/25 = 0.09; σ₂²/n₂ = 2.4²/36 = 5.76/36 = 0.16.</li>
<li>Standard error: SE = √(0.09 + 0.16) = √0.25 = <strong>0.5 g</strong>.</li>
<li>Test statistic: z₀ = (1.2 − 0) / 0.5 = <strong>2.4</strong>.</li>
<li>P-value (two-sided): Φ(2.40) = 0.9918 ⇒ one tail = 1 − 0.9918 = 0.0082 ⇒ P = 2 × 0.0082 = <strong>0.0164</strong>.</li>
<li>Decision at α = 0.05: z<sub>0.025</sub> = 1.96; |2.4| &gt; 1.96 (and P = 0.0164 ≤ 0.05) ⇒ <strong>reject H₀</strong>.</li>
<li>Decision at α = 0.01: z<sub>0.005</sub> = 2.576; |2.4| &lt; 2.576 (and P = 0.0164 &gt; 0.01) ⇒ <strong>fail to reject H₀</strong>.</li>
<li>95% CI: 1.2 ± 1.96 × 0.5 = 1.2 ± 0.98 = <strong>(0.22, 2.18) g</strong>. Since 0 lies outside (0.22, 2.18), we reject H₀ at α = 0.05 — exact duality!</li>
</ol>
<p><strong>Conclusion:</strong> At α = 0.05, there is sufficient evidence that the two machines fill different mean weights (Machine 1 fills between 0.22 g and 2.18 g more than Machine 2, with 95% confidence). At the stricter level α = 0.01, the evidence is not strong enough. Notice what happens if you fall into the trap and add SEs (0.3 + 0.4 = 0.7): z₀ drops to 1.7143 &lt; 1.96, flipping the conclusion at α = 0.05!</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

Z = NormalDist()

# Example 1: Two coffee-packaging machines (target 500 g)
# Machine 1: n1 = 25, xbar1 = 501.4 g, sigma1 = 1.5 g
# Machine 2: n2 = 36, xbar2 = 500.2 g, sigma2 = 2.4 g
n1, xbar1, sigma1 = 25, 501.4, 1.5
n2, xbar2, sigma2 = 36, 500.2, 2.4
delta0 = 0.0

diff = xbar1 - xbar2
var_diff = (sigma1 ** 2) / n1 + (sigma2 ** 2) / n2
se = sqrt(var_diff)
z0 = (diff - delta0) / se
p_two = 2 * (1 - Z.cdf(abs(z0)))

print("xbar1 - xbar2 =", round(diff, 4))
print("sigma1^2/n1 =", round(sigma1 ** 2 / n1, 4), "| sigma2^2/n2 =", round(sigma2 ** 2 / n2, 4))
print("SE = sqrt(sigma1^2/n1 + sigma2^2/n2) =", round(se, 4))
print("z0 =", round(z0, 4))
print("P-value (hai phía) =", round(p_two, 4))

for alpha in [0.05, 0.01]:
    z_crit = Z.inv_cdf(1 - alpha / 2)
    print("alpha =", alpha, "| z_alpha/2 =", round(z_crit, 4),
          "| bác bỏ (|z0| &gt; z_crit)?", abs(z0) &gt; z_crit,
          "| bác bỏ (P &lt;= alpha)?", p_two &lt;= alpha)

# 95% CI (both Python exact z and table 1.96)
z_025_py = Z.inv_cdf(0.975)
lo_py, hi_py = diff - z_025_py * se, diff + z_025_py * se
lo_tab, hi_tab = diff - 1.96 * se, diff + 1.96 * se
print("KTC 95% (Python):", round(lo_py, 4), "đến", round(hi_py, 4), "| chứa 0?", lo_py &lt;= 0 &lt;= hi_py)
print("KTC 95% (bảng 1.96):", round(lo_tab, 4), "đến", round(hi_tab, 4), "| chứa 0?", lo_tab &lt;= 0 &lt;= hi_tab)

# Trap: adding SEs sigma1/sqrt(n1) + sigma2/sqrt(n2) instead of adding variances
se_sai = sigma1 / sqrt(n1) + sigma2 / sqrt(n2)
z0_sai = diff / se_sai
print("BẪY cộng SE: SE_sai =", round(se_sai, 4), "| z0_sai =", round(z0_sai, 4),
      "| bác bỏ ở 0.05?", abs(z0_sai) &gt; 1.96)</code></pre>
<div class="out">xbar1 - xbar2 = 1.2
sigma1^2/n1 = 0.09 | sigma2^2/n2 = 0.16
SE = sqrt(sigma1^2/n1 + sigma2^2/n2) = 0.5
z0 = 2.4
P-value (hai phía) = 0.0164
alpha = 0.05 | z_alpha/2 = 1.96 | bác bỏ (|z0| &gt; z_crit)? True | bác bỏ (P &lt;= alpha)? True
alpha = 0.01 | z_alpha/2 = 2.5758 | bác bỏ (|z0| &gt; z_crit)? False | bác bỏ (P &lt;= alpha)? False
KTC 95% (Python): 0.22 đến 2.18 | chứa 0? False
KTC 95% (bảng 1.96): 0.22 đến 2.18 | chứa 0? False
BẪY cộng SE: SE_sai = 0.7 | z0_sai = 1.7143 | bác bỏ ở 0.05? False</div>

<p><strong>Example 2 — Comparing two web page versions (A/B test on cuongthai.com, assumed numbers, Δ₀ ≠ 0).</strong> Question (assumed numbers): "You run an A/B test on cuongthai.com comparing the old lesson page (Version A) against a cached rewrite (Version B). From historical logs, page load time has known standard deviations σ₁ = 45 ms (Version A) and σ₂ = 36 ms (Version B). Independent samples of n₁ = 81 visits to A and n₂ = 64 visits to B yield x̄₁ = 248 ms and x̄₂ = 231 ms. Because migrating costs maintenance effort, you will only ship Version B if it is faster than Version A by <strong>more than 10 ms</strong>. (a) Test at α = 0.05. (b) Compute the 95% one-sided lower confidence bound for μ₁ − μ₂. (c) Compare with testing Δ₀ = 0."</p>
<p><em>Recognise:</em> "faster by more than 10 ms" ⇒ μ_A − μ_B &gt; 10 ⇒ upper-tailed test with Δ₀ = 10; n₁ = 81 ≥ 30 and n₂ = 64 ≥ 30 (CLT applies even if load times are slightly skewed), σ₁, σ₂ known ⇒ z-test.</p>
<ol>
<li>Labels: 1 = Version A (old), 2 = Version B (new). Parameter: μ₁ − μ₂ (ms saved by B).</li>
<li>Hypotheses: H₀: μ₁ − μ₂ = 10; H₁: μ₁ − μ₂ &gt; 10 (upper-tailed); α = 0.05.</li>
<li>Point estimate: x̄₁ − x̄₂ = 248 − 231 = 17.0 ms.</li>
<li>Variance terms: 45²/81 = 2025/81 = 25.0; 36²/64 = 1296/64 = 20.25. Sum = 45.25.</li>
<li>Standard error: SE = √45.25 ≈ <strong>6.7268 ms</strong>.</li>
<li>Test statistic (Δ₀ = 10): z₀ = (17.0 − 10.0) / 6.7268 = 7.0 / 6.7268 ≈ <strong>1.0406</strong>.</li>
<li>Way 1: z<sub>0.05</sub> = 1.645; since 1.0406 &lt; 1.645 ⇒ <strong>fail to reject H₀</strong>.</li>
<li>Way 2: P-value = 1 − Φ(1.0406) = <strong>0.1490</strong> (by table at z = 1.04: 1 − 0.8508 = 0.1492 — tiny 0.0002 rounding difference from the 2-decimal table). Since 0.1490 &gt; 0.05 ⇒ <strong>fail to reject H₀</strong>.</li>
<li>95% lower confidence bound: 17.0 − 1.645 × 6.7268 = 17.0 − 11.0656 ≈ <strong>5.9344 ms</strong> (Python with exact z<sub>0.05</sub> = 1.6449 gives 5.9354 ms). We are 95% confident Version B saves at least ~5.94 ms — which does NOT exceed 10 ms, agreeing with the test!</li>
<li>Compare with Δ₀ = 0 ("is B faster than A at all?"): z₀ = 17.0 / 6.7268 = <strong>2.5272</strong>, P = <strong>0.0057</strong> ≤ 0.05 ⇒ reject H₀!</li>
</ol>
<p><strong>Conclusion:</strong> Version B IS statistically faster than Version A (Δ₀ = 0, P = 0.0057), yet at α = 0.05 we do NOT have enough evidence that it beats Version A by <strong>more than 10 ms</strong> (Δ₀ = 10, P = 0.1490). Seeing Δ₀ = 0 and Δ₀ = 10 side by side shows why engineering teams set a practical threshold Δ₀ before shipping.</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

Z = NormalDist()

# Example 2: A/B test page load time on cuongthai.com (ASSUMED NUMBERS)
# Version A (old): n1 = 81, xbar1 = 248 ms, sigma1 = 45 ms
# Version B (new): n2 = 64, xbar2 = 231 ms, sigma2 = 36 ms
# Test if B is faster than A by MORE THAN 10 ms =&gt; H0: mu1 - mu2 = 10, H1: mu1 - mu2 &gt; 10 (alpha = 0.05)
n1, xbar1, sigma1 = 81, 248.0, 45.0
n2, xbar2, sigma2 = 64, 231.0, 36.0
alpha = 0.05

diff = xbar1 - xbar2
v1 = sigma1 ** 2 / n1
v2 = sigma2 ** 2 / n2
se = sqrt(v1 + v2)
z_alpha = Z.inv_cdf(1 - alpha)

print("xbar1 - xbar2 =", round(diff, 4), "ms")
print("sigma1^2/n1 =", round(v1, 4), "| sigma2^2/n2 =", round(v2, 4), "| tổng =", round(v1 + v2, 4))
print("SE =", round(se, 4), "ms")
print("z_0.05 =", round(z_alpha, 4))

# Case 1: Delta0 = 10 ms (practical threshold to clear)
z0_d10 = (diff - 10.0) / se
p_d10 = 1 - Z.cdf(z0_d10)
print("Với Delta0 = 10: z0 =", round(z0_d10, 4), "| P-value (phải) =", round(p_d10, 4),
      "| bác bỏ ở 0.05?", p_d10 &lt;= alpha)

# 95% one-sided lower confidence bound for mu1 - mu2
lcb_py = diff - z_alpha * se
lcb_tab = diff - 1.645 * se
print("Cận dưới KTC 95% một phía (Python):", round(lcb_py, 4), "ms | (bảng 1.645):", round(lcb_tab, 4), "ms")
print("Ngưỡng 10 ms có nằm dưới cận dưới không?", 10.0 &lt; lcb_py)

# Compare with Delta0 = 0 (only asking: is B faster than A at all?)
z0_d0 = (diff - 0.0) / se
p_d0 = 1 - Z.cdf(z0_d0)
print("Với Delta0 = 0:  z0 =", round(z0_d0, 4), "| P-value (phải) =", round(p_d0, 4),
      "| bác bỏ ở 0.05?", p_d0 &lt;= alpha)</code></pre>
<div class="out">xbar1 - xbar2 = 17.0 ms
sigma1^2/n1 = 25.0 | sigma2^2/n2 = 20.25 | tổng = 45.25
SE = 6.7268 ms
z_0.05 = 1.6449
Với Delta0 = 10: z0 = 1.0406 | P-value (phải) = 0.149 | bác bỏ ở 0.05? False
Cận dưới KTC 95% một phía (Python): 5.9354 ms | (bảng 1.645): 5.9344 ms
Ngưỡng 10 ms có nằm dưới cận dưới không? False
Với Delta0 = 0:  z0 = 2.5272 | P-value (phải) = 0.0057 | bác bỏ ở 0.05? True</div>

<p><strong>Example 3 — 95% CI, 99% CI width, duality check, and sample size for E.</strong> Question: "Two brands of IoT sensor batteries have normally distributed lifespans with known standard deviations σ₁ = 12 hours and σ₂ = 15 hours. Independent samples give n₁ = 30, x̄₁ = 420.5 hours and n₂ = 40, x̄₂ = 411.0 hours. (a) Construct a 95% two-sided CI for μ₁ − μ₂ (use z<sub>0.025</sub> = 1.96). (b) Compute the <strong>width</strong> of the 99% CI (use z<sub>0.005</sub> = 2.576). (c) Using the 95% CI, what happens at α = 0.05 (two-sided) for H₀: μ₁ − μ₂ = 0 and for H₀: μ₁ − μ₂ = 5? (d) What equal sample size n₁ = n₂ = n is needed so the 95% CI has margin of error at most E = 4.0 hours?"</p>
<p><em>Recognise:</em> σ₁, σ₂ known ⇒ z-CI; "width" ⇒ 2 · z<sub>α/2</sub> · SE; "margin of error at most E" ⇒ equal sample-size formula rounded UP.</p>
<ol>
<li>Point estimate: x̄₁ − x̄₂ = 420.5 − 411.0 = 9.5 hours.</li>
<li>SE = √(12²/30 + 15²/40) = √(144/30 + 225/40) = √(4.8 + 5.625) = √10.425 ≈ <strong>3.2288 hours</strong>.</li>
<li>(a) Margin of error (95%): E = 1.96 × 3.2288 = 6.3284 hours ⇒ 95% CI: 9.5 ± 6.3284 = <strong>(3.1716, 15.8284) hours</strong> (Python exact z gives (3.1717, 15.8283)).</li>
<li>(b) Width of 99% CI: W = 2 × 2.576 × 3.2288 = <strong>16.6347 hours</strong> (Python exact z<sub>0.005</sub> = 2.5758 gives 16.6336). Do NOT stop at 8.3173 — that is only half-width E!</li>
<li>(c) Duality with 95% CI (3.1716, 15.8284): Δ₀ = 0 lies OUTSIDE ⇒ <strong>reject</strong> H₀: μ₁ = μ₂ (z₀ = 2.9423, P = 0.0033). Δ₀ = 5 lies INSIDE ⇒ <strong>fail to reject</strong> H₀: μ₁ − μ₂ = 5 (z₀ = 1.3937, P = 0.1634).</li>
<li>(d) Sample size: n = (1.96 / 4.0)² × (12² + 15²) = 0.2401 × (144 + 225) = 0.2401 × 369 = 88.5969 ⇒ round UP to <strong>n = 89</strong> batteries per brand (178 total).</li>
</ol>
<p><strong>Conclusion:</strong> Brand 1 lasts longer than Brand 2 by an estimated 3.17 to 15.83 hours (95% CI). Notice how one CI immediately answers ANY two-sided hypothesis test for Δ₀ without redoing z₀.</p>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import NormalDist

Z = NormalDist()

# Example 3: Lifespan of two IoT sensor battery brands (hours)
# Brand 1: n1 = 30, xbar1 = 420.5, sigma1 = 12
# Brand 2: n2 = 40, xbar2 = 411.0, sigma2 = 15
n1, xbar1, sigma1 = 30, 420.5, 12.0
n2, xbar2, sigma2 = 40, 411.0, 15.0

diff = xbar1 - xbar2
v1 = sigma1 ** 2 / n1
v2 = sigma2 ** 2 / n2
se = sqrt(v1 + v2)

print("xbar1 - xbar2 =", round(diff, 4))
print("sigma1^2/n1 =", round(v1, 4), "| sigma2^2/n2 =", round(v2, 4), "| tổng =", round(v1 + v2, 4))
print("SE =", round(se, 4))

# (a) 95% two-sided CI
z95_tab, z95_py = 1.96, Z.inv_cdf(0.975)
me95_tab = z95_tab * se
me95_py = z95_py * se
print("Biên sai số E (95%, bảng 1.96) =", round(me95_tab, 4))
print("KTC 95% (bảng 1.96): (", round(diff - me95_tab, 4), ",", round(diff + me95_tab, 4), ")")
print("KTC 95% (Python):    (", round(diff - me95_py, 4), ",", round(diff + me95_py, 4), ")")

# (b) Width of 99% CI
z99_tab, z99_py = 2.576, Z.inv_cdf(0.995)
w99_tab = 2 * z99_tab * se
w99_py = 2 * z99_py * se
print("Độ rộng KTC 99% (bảng 2.576) = 2 * 2.576 * SE =", round(w99_tab, 4))
print("Độ rộng KTC 99% (Python)     = 2 * z_0.005 * SE =", round(w99_py, 4))
print("BẪY quên nhân 2 (chỉ tính biên sai số E_99) =", round(z99_tab * se, 4))

# (c) Duality of 95% CI with two-sided tests at alpha = 0.05
lo, hi = diff - me95_py, diff + me95_py
for d0 in [0.0, 5.0]:
    z0 = (diff - d0) / se
    p = 2 * (1 - Z.cdf(abs(z0)))
    print("Delta0 =", d0, "| nằm trong KTC 95%?", lo &lt;= d0 &lt;= hi,
          "| z0 =", round(z0, 4), "| P hai phía =", round(p, 4),
          "| bác bỏ?", p &lt;= 0.05)

# (d) Equal sample size n1 = n2 = n for 95% CI margin of error &lt;= E = 4.0 hours
E = 4.0
n_raw_tab = (z95_tab / E) ** 2 * (sigma1 ** 2 + sigma2 ** 2)
n_raw_py = (z95_py / E) ** 2 * (sigma1 ** 2 + sigma2 ** 2)
print("Cỡ mẫu mỗi nhóm (bảng 1.96):", round(n_raw_tab, 4), "-&gt; làm tròn lên:", ceil(n_raw_tab))
print("Cỡ mẫu mỗi nhóm (Python):   ", round(n_raw_py, 4), "-&gt; làm tròn lên:", ceil(n_raw_py))</code></pre>
<div class="out">xbar1 - xbar2 = 9.5
sigma1^2/n1 = 4.8 | sigma2^2/n2 = 5.625 | tổng = 10.425
SE = 3.2288
Biên sai số E (95%, bảng 1.96) = 6.3284
KTC 95% (bảng 1.96): ( 3.1716 , 15.8284 )
KTC 95% (Python):    ( 3.1717 , 15.8283 )
Độ rộng KTC 99% (bảng 2.576) = 2 * 2.576 * SE = 16.6347
Độ rộng KTC 99% (Python)     = 2 * z_0.005 * SE = 16.6336
BẪY quên nhân 2 (chỉ tính biên sai số E_99) = 8.3173
Delta0 = 0.0 | nằm trong KTC 95%? False | z0 = 2.9423 | P hai phía = 0.0033 | bác bỏ? True
Delta0 = 5.0 | nằm trong KTC 95%? True | z0 = 1.3937 | P hai phía = 0.1634 | bác bỏ? False
Cỡ mẫu mỗi nhóm (bảng 1.96): 88.5969 -&gt; làm tròn lên: 89
Cỡ mẫu mỗi nhóm (Python):    88.5936 -&gt; làm tròn lên: 89</div>

<p><strong>Example 4 — FE level: probability P(X̄₁ − X̄₂ &gt; c) with N(μ, σ²) notation, and sample size for power.</strong> Question: "(a) Let X̄₁ be the sample mean of n₁ = 16 independent observations from N(μ, 48), and X̄₂ be the sample mean of n₂ = 25 independent observations from N(μ, 25) (same mean μ, independent samples). Compute P(X̄₁ − X̄₂ &gt; 3.6). (b) For the two battery brands in Example 3 (σ₁ = 12, σ₂ = 15), we want to test H₀: μ₁ − μ₂ = 0 vs H₁: μ₁ − μ₂ &gt; 0 at α = 0.05 and detect a true difference δ = 5 hours with power at least 0.90 (β = 0.10). Find the minimum equal sample size n₁ = n₂ = n."</p>
<p><em>Recognise:</em> Part (a) uses Montgomery's notation N(μ, σ²), so 48 and 25 are ALREADY variances — do NOT square them! Part (b) uses the one-sided power sample-size formula, rounded UP.</p>
<ol>
<li>Part (a): E(X̄₁ − X̄₂) = μ − μ = 0.</li>
<li>V(X̄₁ − X̄₂) = σ₁²/n₁ + σ₂²/n₂ = 48/16 + 25/25 = 3 + 1 = 4 ⇒ SE = √4 = <strong>2.0</strong>.</li>
<li>z = (3.6 − 0) / 2.0 = <strong>1.8</strong>.</li>
<li>P(X̄₁ − X̄₂ &gt; 3.6) = P(Z &gt; 1.8) = 1 − Φ(1.8) = 1 − 0.9641 = <strong>0.0359</strong>.</li>
<li>Part (b): z<sub>0.05</sub> = 1.645, z<sub>0.10</sub> = 1.282, Δ₀ = 0, δ = 5.</li>
<li>n = (1.645 + 1.282)² × (12² + 15²) / 5² = 2.927² × 369 / 25 = 8.5673 × 14.76 = 126.4538 (Python exact z gives 126.4024).</li>
<li>Round UP: <strong>n = 127</strong> per brand (check: n = 126 gives power 0.8992 &lt; 0.90; n = 127 gives power 0.9012 ≥ 0.90).</li>
</ol>
<p><strong>Conclusion:</strong> Part (a) equals <strong>0.0359</strong> (reading 48 and 25 as σ instead of σ² would give a disastrous 0.3909!). Part (b) requires at least <strong>127</strong> observations per group.</p>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import NormalDist

Z = NormalDist()

# Example 4 (FE level):
# Part (a): X1 ~ N(mu, 48) with n1 = 16; X2 ~ N(mu, 25) with n2 = 25 (same mean mu, independent).
# NOTATION NOTE: N(mu, sigma^2) means sigma1^2 = 48 and sigma2^2 = 25!
# Compute P(Xbar1 - Xbar2 &gt; 3.6)
var1, n1 = 48.0, 16
var2, n2 = 25.0, 25
var_diff = var1 / n1 + var2 / n2
se = sqrt(var_diff)
z = (3.6 - 0.0) / se
p = 1 - Z.cdf(z)

print("Phần (a): X1 ~ N(mu, 48), n1 = 16; X2 ~ N(mu, 25), n2 = 25")
print("V(Xbar1 - Xbar2) = 48/16 + 25/25 =", var_diff, "| SE =", round(se, 4))
print("z = (3.6 - 0) / 2 =", round(z, 4))
print("P(Xbar1 - Xbar2 &gt; 3.6) = 1 - Phi(1.8) =", round(p, 4))

# Common traps in this question type:
se_nham_sigma = sqrt((48.0 ** 2) / 16 + (25.0 ** 2) / 25)
z_nham_sigma = 3.6 / se_nham_sigma
print("BẪY đọc nhầm 48, 25 là sigma (rồi bình phương): SE =", round(se_nham_sigma, 4),
      "| z =", round(z_nham_sigma, 4), "| P =", round(1 - Z.cdf(z_nham_sigma), 4))
se_tru = sqrt(48.0 / 16 - 25.0 / 25)
z_tru = 3.6 / se_tru
print("BẪY trừ phương sai: SE =", round(se_tru, 4), "| z =", round(z_tru, 4),
      "| P =", round(1 - Z.cdf(z_tru), 4))

# Part (b): Equal sample size n1 = n2 = n for one-sided test (alpha = 0.05, power 0.90 =&gt; beta = 0.10)
# sigma1 = 12, sigma2 = 15, Delta0 = 0, detect true difference delta = 5
sigma1, sigma2, delta = 12.0, 15.0, 5.0
za_py, zb_py = Z.inv_cdf(0.95), Z.inv_cdf(0.90)
za_tab, zb_tab = 1.645, 1.282
n_py = (za_py + zb_py) ** 2 * (sigma1 ** 2 + sigma2 ** 2) / (delta ** 2)
n_tab = (za_tab + zb_tab) ** 2 * (sigma1 ** 2 + sigma2 ** 2) / (delta ** 2)
print("Phần (b): sigma1 = 12, sigma2 = 15, delta = 5, alpha = 0.05 (một phía), beta = 0.10")
print("n (Python) =", round(n_py, 4), "-&gt; làm tròn lên:", ceil(n_py))
print("n (bảng 1.645, 1.282) =", round(n_tab, 4), "-&gt; làm tròn lên:", ceil(n_tab))
# Check actual power at n = 126 vs n = 127
for n_try in [126, 127]:
    se_try = sqrt((sigma1 ** 2 + sigma2 ** 2) / n_try)
    beta_try = Z.cdf(za_py - delta / se_try)
    print("  n =", n_try, "| beta =", round(beta_try, 4), "| lực 1 - beta =", round(1 - beta_try, 4))</code></pre>
<div class="out">Phần (a): X1 ~ N(mu, 48), n1 = 16; X2 ~ N(mu, 25), n2 = 25
V(Xbar1 - Xbar2) = 48/16 + 25/25 = 4.0 | SE = 2.0
z = (3.6 - 0) / 2 = 1.8
P(Xbar1 - Xbar2 &gt; 3.6) = 1 - Phi(1.8) = 0.0359
BẪY đọc nhầm 48, 25 là sigma (rồi bình phương): SE = 13.0 | z = 0.2769 | P = 0.3909
BẪY trừ phương sai: SE = 1.4142 | z = 2.5456 | P = 0.0055
Phần (b): sigma1 = 12, sigma2 = 15, delta = 5, alpha = 0.05 (một phía), beta = 0.10
n (Python) = 126.4024 -&gt; làm tròn lên: 127
n (bảng 1.645, 1.282) = 126.4538 -&gt; làm tròn lên: 127
  n = 126 | beta = 0.1008 | lực 1 - beta = 0.8992
  n = 127 | beta = 0.0988 | lực 1 - beta = 0.9012</div>

<h3>🐍 Check it with Python</h3>
<p>Save the program below as <code>05-mo-phong-se-bay.py</code> and run it from your terminal with <code>python3 05-mo-phong-se-bay.py</code> (Mac/Linux) or <code>py 05-mo-phong-se-bay.py</code> (Windows) — only the Python 3 standard library is needed. This Monte Carlo simulation draws 40,000 independent pairs of samples so you can SEE with your own eyes: (1) the empirical standard deviation of X̄₁ − X̄₂ matches √(σ₁²/n₁ + σ₂²/n₂) and destroys all three wrong formulas, (2) the 95% CI built with the right SE hits ~95% coverage while adding SEs over-covers at ~99.5% and subtracting variances collapses to ~38%, (3) z₀ forms a textbook bell curve, and (4) even for strongly skewed exponential populations, n₁ = 40 and n₂ = 50 still give ~95% coverage thanks to the CLT.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, stdev, NormalDist

Z = NormalDist()
random.seed(29109)

# Simulation 1: Verify the distribution of Xbar1 - Xbar2 and compare right SE vs 3 TRAP formulas
mu1, sigma1, n1 = 100.0, 12.0, 16
mu2, sigma2, n2 = 95.0, 16.0, 25
true_diff = mu1 - mu2
se_true = sqrt(sigma1 ** 2 / n1 + sigma2 ** 2 / n2)

# Three common WRONG formulas:
se_add_se = sigma1 / sqrt(n1) + sigma2 / sqrt(n2)          # Trap 1: add SEs directly
se_no_sq = sqrt(sigma1 / n1 + sigma2 / n2)                 # Trap 2: forget to square sigma
se_sub_var = sqrt(abs(sigma1 ** 2 / n1 - sigma2 ** 2 / n2)) # Trap 3: subtract variances

N = 40000
diffs = []
z_vals = []
cov_true = 0
cov_add_se = 0
cov_sub_var = 0
z_025 = Z.inv_cdf(0.975)

for _ in range(N):
    # Sample mean of n1, n2 independent normal draws ~ N(mu_i, sigma_i / sqrt(n_i))
    xb1 = random.gauss(mu1, sigma1 / sqrt(n1))
    xb2 = random.gauss(mu2, sigma2 / sqrt(n2))
    d = xb1 - xb2
    diffs.append(d)
    z_vals.append((d - true_diff) / se_true)
    if d - z_025 * se_true &lt;= true_diff &lt;= d + z_025 * se_true:
        cov_true += 1
    if d - z_025 * se_add_se &lt;= true_diff &lt;= d + z_025 * se_add_se:
        cov_add_se += 1
    if d - z_025 * se_sub_var &lt;= true_diff &lt;= d + z_025 * se_sub_var:
        cov_sub_var += 1

print("Số lần mô phỏng:", N, "| hiệu thật mu1 - mu2 =", true_diff)
print("Trung bình mô phỏng của (Xbar1 - Xbar2) =", round(mean(diffs), 4))
print("Độ lệch chuẩn MÔ PHỎNG                  =", round(stdev(diffs), 4))
print("SE ĐÚNG    sqrt(s1^2/n1 + s2^2/n2)      =", round(se_true, 4))
print("SE BẪY 1   s1/sqrt(n1) + s2/sqrt(n2)    =", round(se_add_se, 4), "(quá lớn!)")
print("SE BẪY 2   sqrt(s1/n1 + s2/n2)          =", round(se_no_sq, 4), "(quên bình phương!)")
print("SE BẪY 3   sqrt(|s1^2/n1 - s2^2/n2|)    =", round(se_sub_var, 4), "(trừ phương sai!)")
print("Tỉ lệ KTC 95% chứa mu1 - mu2 (ĐÚNG)     =", round(cov_true / N, 4), "(mục tiêu 0.95)")
print("Tỉ lệ chứa khi dùng BẪY 1 (cộng SE)     =", round(cov_add_se / N, 4), "(rộng thừa)")
print("Tỉ lệ chứa khi dùng BẪY 3 (trừ var)     =", round(cov_sub_var / N, 4), "(hẹp thiếu)")

# Text histogram of z0 showing the standard normal bell curve N(0, 1)
print("Phân bố của z0 = (Xbar1 - Xbar2 - (mu1 - mu2)) / SE:")
bins = [(-3.5, -2.5), (-2.5, -1.5), (-1.5, -0.5), (-0.5, 0.5), (0.5, 1.5), (1.5, 2.5), (2.5, 3.5)]
for lo, hi in bins:
    c = sum(1 for v in z_vals if lo &lt;= v &lt; hi)
    bar = "#" * int(round(c / N * 60))
    print(f"[{lo:4.1f}, {hi:4.1f}) : {c / N:6.4f} {bar}")

# Simulation 2 (CLT): Two RIGHT-SKEWED populations (Exponential), n1 = 40, n2 = 50
lam1, lam2 = 1 / 20.0, 1 / 15.0  # mu1 = 20, sigma1 = 20; mu2 = 15, sigma2 = 15
n1_c, n2_c = 40, 50
se_clt = sqrt(20.0 ** 2 / n1_c + 15.0 ** 2 / n2_c)
M = 10000
cov_clt = 0
diffs_clt = []
for _ in range(M):
    xb1 = sum(random.expovariate(lam1) for _ in range(n1_c)) / n1_c
    xb2 = sum(random.expovariate(lam2) for _ in range(n2_c)) / n2_c
    d = xb1 - xb2
    diffs_clt.append(d)
    if d - z_025 * se_clt &lt;= 5.0 &lt;= d + z_025 * se_clt:
        cov_clt += 1
print("CLT (hai tổng thể phân phối MŨ, n1=40, n2=50):")
print("  Hiệu thật = 5.0 | trung bình mô phỏng =", round(mean(diffs_clt), 4))
print("  SE lý thuyết =", round(se_clt, 4), "| SD mô phỏng =", round(stdev(diffs_clt), 4))
print("  Tỉ lệ KTC 95% chứa 5.0 =", round(cov_clt / M, 4))</code></pre>
<div class="out">Số lần mô phỏng: 40000 | hiệu thật mu1 - mu2 = 5.0
Trung bình mô phỏng của (Xbar1 - Xbar2) = 5.0627
Độ lệch chuẩn MÔ PHỎNG                  = 4.3636
SE ĐÚNG    sqrt(s1^2/n1 + s2^2/n2)      = 4.3863
SE BẪY 1   s1/sqrt(n1) + s2/sqrt(n2)    = 6.2 (quá lớn!)
SE BẪY 2   sqrt(s1/n1 + s2/n2)          = 1.179 (quên bình phương!)
SE BẪY 3   sqrt(|s1^2/n1 - s2^2/n2|)    = 1.1136 (trừ phương sai!)
Tỉ lệ KTC 95% chứa mu1 - mu2 (ĐÚNG)     = 0.9504 (mục tiêu 0.95)
Tỉ lệ chứa khi dùng BẪY 1 (cộng SE)     = 0.995 (rộng thừa)
Tỉ lệ chứa khi dùng BẪY 3 (trừ var)     = 0.3809 (hẹp thiếu)
Phân bố của z0 = (Xbar1 - Xbar2 - (mu1 - mu2)) / SE:
[-3.5, -2.5) : 0.0058 
[-2.5, -1.5) : 0.0579 ###
[-1.5, -0.5) : 0.2404 ##############
[-0.5,  0.5) : 0.3826 #######################
[ 0.5,  1.5) : 0.2444 ###############
[ 1.5,  2.5) : 0.0630 ####
[ 2.5,  3.5) : 0.0054 
CLT (hai tổng thể phân phối MŨ, n1=40, n2=50):
  Hiệu thật = 5.0 | trung bình mô phỏng = 4.9306
  SE lý thuyết = 3.8079 | SD mô phỏng = 3.7704
  Tỉ lệ KTC 95% chứa 5.0 = 0.9514</div>
<p>Look at that output: the simulated SD (4.3636) matches √(σ₁²/n₁ + σ₂²/n₂) = 4.3863 right on the nose, and the 95% CI covers the true difference 95.04% of the time. Even when both populations are heavily skewed exponentials (like wait times), n₁ = 40 and n₂ = 50 produce 95.14% coverage!</p>

<h3>🎯 What the exam asks</h3>
<p><strong>(a) Question types for this topic in recent PT3 and FE papers</strong> (numbers change every semester):</p>
<ul>
<li><strong>State H₀, H₁ and compute z₀:</strong> two normal populations with known σ₁, σ₂ (e.g., two solid-fuel propellants or two machines). Wrong options put ≠ in H₀, pick one-sided instead of two-sided, or compute z₀ with a wrong SE formula.</li>
<li><strong>Compute the P-value for two means with known σ₁, σ₂:</strong> given n₁, x̄₁, σ₁ and n₂, x̄₂, σ₂, test whether both groups have the same mean. Wrong options forget to double the tail area or pick 1 − P.</li>
<li><strong>Construct a 95% (or 90%/99%) two-sided CI for μ₁ − μ₂:</strong> the prompt often gives BOTH z-values AND t-values as decoys to check whether you recognise "σ₁, σ₂ known ⇒ z".</li>
<li><strong>Compute the WIDTH of the CI for μ₁ − μ₂:</strong> asks directly for 2 · z<sub>α/2</sub> · SE; wrong options give the half-width E or use z<sub>α</sub> instead of z<sub>α/2</sub>.</li>
<li><strong>Direct probability P(X̄₁ − X̄₂ &gt; c):</strong> gives X₁ ~ N(μ, σ₁²) and X₂ ~ N(μ, σ₂²), testing both variance addition and reading the second parameter as σ² rather than σ.</li>
<li><strong>Tests with Δ₀ ≠ 0:</strong> "exceeds by more than 5 units" — wrong options forget to subtract Δ₀ or flip its sign.</li>
</ul>
<p><strong>(b) Six exam-style multiple-choice questions</strong> (original numbers, every answer and distractor verified by program 07 below):</p>
<p><strong>Question 1.</strong> Two production lines cut steel shafts with normal lengths and known standard deviations σ₁ = 3.0 mm and σ₂ = 4.0 mm. Random samples of n₁ = 25 and n₂ = 16 give x̄₁ = 62.4 mm and x̄₂ = 60.6 mm. State H₀, H₁ and find z₀ to test whether the two lines have the same mean length. (A) H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0, z₀ = 1.5435 &nbsp; (B) H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0, z₀ = 1.1250 &nbsp; (C) H₀: μ₁ − μ₂ ≠ 0, H₁: μ₁ − μ₂ = 0, z₀ = 1.5435 &nbsp; (D) H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0, z₀ = 2.9592.</p>
<p><em>Answer: A.</em> "Same mean" ⇒ H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0. SE = √(3²/25 + 4²/16) = √(0.36 + 1.0) = √1.36 ≈ 1.1662; z₀ = (62.4 − 60.6) / 1.1662 = <strong>1.5435</strong>. <em>Why distractors tempt:</em> B adds SEs (3/5 + 4/4 = 1.6 ⇒ 1.8/1.6 = 1.1250); C puts ≠ in H₀ (H₀ must contain =); D forgets to square σ₁ and σ₂ inside the square root (√(3/25 + 4/16) ⇒ z₀ = 2.9592).</p>

<p><strong>Question 2.</strong> Two study methods are tested on independent normal groups with known σ₁ = 6.0 and σ₂ = 8.0. Samples of n₁ = 36 and n₂ = 64 give x̄₁ = 78.5 and x̄₂ = 75.7. What is the P-value for testing whether the two methods have the same mean score? (A) 0.0239 &nbsp; (B) 0.0477 &nbsp; (C) 0.1615 &nbsp; (D) 0.9761.</p>
<p><em>Answer: B.</em> Two-sided test (Δ₀ = 0). SE = √(36/36 + 64/64) = √2 ≈ 1.4142; z₀ = 2.8 / 1.4142 ≈ 1.9799. One tail = 1 − Φ(1.9799) = 0.0239; two-sided P = 2 × 0.0239 = <strong>0.0477</strong> (table lookup at z = 1.98 gives 0.0478 — closest option is still B). <em>Why distractors tempt:</em> A forgets to multiply by 2 (one tail only); C adds SEs (6/6 + 8/8 = 2 ⇒ z = 1.4 ⇒ P = 0.1615); D reads the left tail Φ(1.98) = 0.9761.</p>

<p><strong>Question 3.</strong> Two machines fill bottles with known standard deviations σ₁ = 0.24 L and σ₂ = 0.30 L. Random samples of n₁ = 36 and n₂ = 25 give x̄₁ = 250.8 L and x̄₂ = 250.3 L. Construct a 95% two-sided CI for μ₁ − μ₂. Let z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645, t<sub>0.025,59</sub> = 2.001. (A) (0.3814, 0.6186) &nbsp; (B) (0.3557, 0.6443) &nbsp; (C) (0.3587, 0.6413) &nbsp; (D) (0.3040, 0.6960).</p>
<p><em>Answer: C.</em> σ₁, σ₂ are KNOWN ⇒ ignore t<sub>0.025,59</sub> and use z<sub>0.025</sub> = 1.96! SE = √(0.24²/36 + 0.30²/25) = √(0.0016 + 0.0036) = √0.0052 ≈ 0.072111. Margin of error = 1.96 × 0.072111 = 0.1413. CI = 0.5 ± 0.1413 = <strong>(0.3587, 0.6413)</strong>. <em>Why distractors tempt:</em> A uses z<sub>0.05</sub> = 1.645 (forgot to halve α); B falls for the decoy t<sub>0.025,59</sub> = 2.001; D adds SEs (0.24/6 + 0.30/5 = 0.10).</p>

<p><strong>Question 4.</strong> Two normal populations have known standard deviations σ₁ = 0.6 and σ₂ = 0.8. Independent samples give n₁ = 16, x̄₁ = 4.5 and n₂ = 25, x̄₂ = 4.1. What is the <strong>width</strong> of the 95% two-sided CI for μ₁ − μ₂? Let z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645. (A) 0.4299 &nbsp; (B) 0.7216 &nbsp; (C) 1.2152 &nbsp; (D) 0.8597.</p>
<p><em>Answer: D.</em> SE = √(0.36/16 + 0.64/25) = √(0.0225 + 0.0256) = √0.0481 ≈ 0.219317. Width = 2 × 1.96 × 0.219317 = <strong>0.8597</strong>. (Notice x̄₁ and x̄₂ are never needed!) <em>Why distractors tempt:</em> A computes only the margin of error E = 0.4299 (forgot ×2); B uses z<sub>0.05</sub> = 1.645; C adds SEs (0.6/4 + 0.8/5 = 0.31).</p>

<p><strong>Question 5.</strong> An engineer wants to prove that a new alloy (group 1) beats an old alloy (group 2) in mean hardness by <strong>more than 5 units</strong>, at α = 0.05. Known σ₁ = 4.0, σ₂ = 3.0; independent samples give n₁ = 20, x̄₁ = 88.2 and n₂ = 20, x̄₂ = 80.7. Find z₀ and the conclusion. (A) z₀ = 6.7082, reject H₀ &nbsp; (B) z₀ = 2.2361, reject H₀ &nbsp; (C) z₀ = 1.5972, fail to reject H₀ &nbsp; (D) z₀ = 11.1803, reject H₀.</p>
<p><em>Answer: B.</em> H₀: μ₁ − μ₂ = 5, H₁: μ₁ − μ₂ &gt; 5 (upper-tailed, z<sub>0.05</sub> = 1.645). SE = √(16/20 + 9/20) = √(25/20) = √1.25 ≈ 1.1180. z₀ = (88.2 − 80.7 − 5) / 1.1180 = 2.5 / 1.1180 = <strong>2.2361</strong> &gt; 1.645 (P = 0.0127 &lt; 0.05) ⇒ reject H₀. <em>Why distractors tempt:</em> A forgets to subtract Δ₀ = 5; D adds +5 instead of subtracting 5; C adds SEs (4/√20 + 3/√20 = 7/√20 ⇒ z₀ = 1.5972 &lt; 1.645, flipping the conclusion!).</p>

<p><strong>Question 6.</strong> Let X̄₁ be the mean of n₁ = 10 independent draws from N(μ, 40) and X̄₂ be the mean of n₂ = 16 independent draws from N(μ, 80) (same mean μ, independent). Compute P(X̄₁ − X̄₂ &gt; 6). (A) 0.9772 &nbsp; (B) 0.3999 &nbsp; (C) 0.0228 &nbsp; (D) 0.0000.</p>
<p><em>Answer: C.</em> N(μ, σ²) means σ₁² = 40 and σ₂² = 80. V(X̄₁ − X̄₂) = 40/10 + 80/16 = 4 + 5 = 9 ⇒ SE = √9 = 3. z = (6 − 0) / 3 = 2.0 ⇒ P(Z &gt; 2.0) = 1 − Φ(2.0) = <strong>0.0228</strong>. <em>Why distractors tempt:</em> A reads the left tail Φ(2.0) = 0.9772; B misreads 40 and 80 as σ and squares them again (SE = 23.6643 ⇒ P = 0.3999); D subtracts the variances (|4 − 5| = 1 ⇒ z = 6 ⇒ P ≈ 0).</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
from tk import t_ppf

Z = NormalDist()

# Question 1: Two steel-shaft lines, known sigma1 = 3.0, sigma2 = 4.0
# n1 = 25, xbar1 = 62.4; n2 = 16, xbar2 = 60.6. Test H0: mu1 = mu2 vs H1: mu1 != mu2, alpha = 0.05
se1 = sqrt(3.0 ** 2 / 25 + 4.0 ** 2 / 16)
z1 = (62.4 - 60.6) / se1
print("Câu 1: SE =", round(se1, 4), "| z0 =", round(z1, 4))
print("  nhiễu cộng SE (3/5 + 4/4 = 1.6): z0 =", round((62.4 - 60.6) / (3.0 / 5 + 4.0 / 4), 4))
print("  nhiễu quên bình phương sigma: z0 =", round((62.4 - 60.6) / sqrt(3.0 / 25 + 4.0 / 16), 4))
print("  nhiễu trừ phương sai: z0 =", round((62.4 - 60.6) / sqrt(abs(3.0 ** 2 / 25 - 4.0 ** 2 / 16)), 4))

# Question 2: Two study methods, known sigma1 = 6.0, sigma2 = 8.0
# n1 = 36, xbar1 = 78.5; n2 = 64, xbar2 = 75.7. Two-sided test mu1 = mu2, find P-value
se2 = sqrt(6.0 ** 2 / 36 + 8.0 ** 2 / 64)
z2 = (78.5 - 75.7) / se2
p2_one = 1 - Z.cdf(abs(z2))
p2_two = 2 * p2_one
print("Câu 2: SE =", round(se2, 4), "| z0 =", round(z2, 4), "| P hai phía =", round(p2_two, 4))
print("  nhiễu quên nhân 2 (một đuôi):", round(p2_one, 4))
print("  nhiễu lấy nhầm đuôi trái Phi(z0):", round(Z.cdf(z2), 4))
print("  nhiễu cộng SE (6/6 + 8/8 = 2): z =", round(2.8 / 2.0, 4), "| P hai phía =", round(2 * (1 - Z.cdf(1.4)), 4))

# Question 3: 95% two-sided CI for mu1 - mu2 (with decoy t-value in prompt)
se3 = sqrt(0.24 ** 2 / 36 + 0.30 ** 2 / 25)
d3 = 250.8 - 250.3
t_59 = round(t_ppf(0.975, 59), 3)
print("Câu 3: d =", round(d3, 4), "| SE =", round(se3, 6), "| t_0.025,59 =", t_59)
print("  Đúng (z_0.025 = 1.96): (", round(d3 - 1.96 * se3, 4), ",", round(d3 + 1.96 * se3, 4), ")")
print("  nhiễu dùng z_0.05 = 1.645: (", round(d3 - 1.645 * se3, 4), ",", round(d3 + 1.645 * se3, 4), ")")
print("  nhiễu dùng t_0.025,59 = 2.001: (", round(d3 - t_59 * se3, 4), ",", round(d3 + t_59 * se3, 4), ")")
se3_add = 0.24 / 6 + 0.30 / 5
print("  nhiễu cộng SE (0.10): (", round(d3 - 1.96 * se3_add, 4), ",", round(d3 + 1.96 * se3_add, 4), ")")

# Question 4: Width of 95% CI for mu1 - mu2
se4 = sqrt(0.6 ** 2 / 16 + 0.8 ** 2 / 25)
w4 = 2 * 1.96 * se4
print("Câu 4: SE =", round(se4, 6), "| Độ rộng = 2 * 1.96 * SE =", round(w4, 4))
print("  nhiễu quên nhân 2 (chỉ biên sai số E):", round(1.96 * se4, 4))
print("  nhiễu dùng z_0.05 = 1.645:", round(2 * 1.645 * se4, 4))
se4_add = 0.6 / 4 + 0.8 / 5
print("  nhiễu cộng SE (0.31):", round(2 * 1.96 * se4_add, 4))

# Question 5: Test with Delta0 = 5 (exceeds by more than 5 units)
se5 = sqrt(4.0 ** 2 / 20 + 3.0 ** 2 / 20)
z5 = (88.2 - 80.7 - 5.0) / se5
p5 = 1 - Z.cdf(z5)
print("Câu 5: xbar1 - xbar2 =", round(88.2 - 80.7, 4), "| SE =", round(se5, 4),
      "| z0 =", round(z5, 4), "| P (phải) =", round(p5, 4), "| bác bỏ ở 0.05?", z5 &gt; 1.645)
print("  nhiễu quên trừ Delta0 = 5: z0 =", round((88.2 - 80.7) / se5, 4))
print("  nhiễu cộng nhầm +5 thay vì -5: z0 =", round((88.2 - 80.7 + 5.0) / se5, 4))
print("  nhiễu cộng SE (4/sqrt(20) + 3/sqrt(20)): z0 =", round(2.5 / (7.0 / sqrt(20)), 4))

# Question 6: Direct sampling distribution P(Xbar1 - Xbar2 &gt; 6)
se6 = sqrt(40.0 / 10 + 80.0 / 16)
z6 = 6.0 / se6
p6 = 1 - Z.cdf(z6)
print("Câu 6: V =", 40.0 / 10 + 80.0 / 16, "| SE =", round(se6, 4), "| z =", round(z6, 4),
      "| P(Xbar1 - Xbar2 &gt; 6) =", round(p6, 4))
print("  nhiễu lấy đuôi trái Phi(2):", round(Z.cdf(z6), 4))
se6_sub = sqrt(abs(40.0 / 10 - 80.0 / 16))
print("  nhiễu trừ phương sai (SE=1): z =", 6.0 / se6_sub, "| P =", round(1 - Z.cdf(6.0), 6))
se6_sq = sqrt(40.0 ** 2 / 10 + 80.0 ** 2 / 16)
print("  nhiễu đọc nhầm 40, 80 là sigma (bình phương lại): SE =", round(se6_sq, 4),
      "| z =", round(6.0 / se6_sq, 4), "| P =", round(1 - Z.cdf(6.0 / se6_sq), 4))</code></pre>
<div class="out">Câu 1: SE = 1.1662 | z0 = 1.5435
  nhiễu cộng SE (3/5 + 4/4 = 1.6): z0 = 1.125
  nhiễu quên bình phương sigma: z0 = 2.9592
  nhiễu trừ phương sai: z0 = 2.25
Câu 2: SE = 1.4142 | z0 = 1.9799 | P hai phía = 0.0477
  nhiễu quên nhân 2 (một đuôi): 0.0239
  nhiễu lấy nhầm đuôi trái Phi(z0): 0.9761
  nhiễu cộng SE (6/6 + 8/8 = 2): z = 1.4 | P hai phía = 0.1615
Câu 3: d = 0.5 | SE = 0.072111 | t_0.025,59 = 2.001
  Đúng (z_0.025 = 1.96): ( 0.3587 , 0.6413 )
  nhiễu dùng z_0.05 = 1.645: ( 0.3814 , 0.6186 )
  nhiễu dùng t_0.025,59 = 2.001: ( 0.3557 , 0.6443 )
  nhiễu cộng SE (0.10): ( 0.304 , 0.696 )
Câu 4: SE = 0.219317 | Độ rộng = 2 * 1.96 * SE = 0.8597
  nhiễu quên nhân 2 (chỉ biên sai số E): 0.4299
  nhiễu dùng z_0.05 = 1.645: 0.7216
  nhiễu cộng SE (0.31): 1.2152
Câu 5: xbar1 - xbar2 = 7.5 | SE = 1.118 | z0 = 2.2361 | P (phải) = 0.0127 | bác bỏ ở 0.05? True
  nhiễu quên trừ Delta0 = 5: z0 = 6.7082
  nhiễu cộng nhầm +5 thay vì -5: z0 = 11.1803
  nhiễu cộng SE (4/sqrt(20) + 3/sqrt(20)): z0 = 1.5972
Câu 6: V = 9.0 | SE = 3.0 | z = 2.0 | P(Xbar1 - Xbar2 &gt; 6) = 0.0228
  nhiễu lấy đuôi trái Phi(2): 0.9772
  nhiễu trừ phương sai (SE=1): z = 6.0 | P = 0.0
  nhiễu đọc nhầm 40, 80 là sigma (bình phương lại): SE = 23.6643 | z = 0.2535 | P = 0.3999</div>

<p><strong>(c) Speed tips and self-checks.</strong></p>
<ul>
<li><strong>Pythagoras sanity check on SE:</strong> let a = σ₁/√n₁ and b = σ₂/√n₂. Your true SE = √(a² + b²) MUST satisfy <strong>max(a, b) &lt; SE &lt; a + b</strong>. If your SE is smaller than the larger of a, b or equal to a + b, STOP — you made an algebra mistake!</li>
<li><strong>Check whether the prompt gives σ or σ²:</strong> "standard deviation σ = 4" ⇒ square it (16); "variance σ² = 4" or "N(μ, 4)" ⇒ do NOT square it again.</li>
<li><strong>Width questions:</strong> ignore x̄₁ and x̄₂ completely; compute 2 · z<sub>α/2</sub> · SE in 20 seconds.</li>
<li><strong>CI sanity check:</strong> the midpoint (L + U) / 2 MUST equal x̄₁ − x̄₂! If not, you swapped group 1 and group 2 or miscalculated ±E.</li>
<li><strong>P-value bounds:</strong> always in [0, 1]; if x̄₁ − x̄₂ − Δ₀ is on the same side as H₁, a one-sided P-value must be ≤ 0.5.</li>
</ul>
<p><strong>(d) Common traps:</strong> adding SEs instead of variances · forgetting to square σ₁, σ₂ · subtracting variances · using decoy t-values when σ₁, σ₂ are known · forgetting the factor 2 in CI width or two-sided P-value · swapping 1 and 2 mid-calculation · reading N(μ, 40) as σ = 40 instead of σ² = 40.</p>

<h3>How it works at a company</h3>
<p>In software engineering (at FPT Software or any product team), comparing two means is the backbone of <strong>online A/B testing</strong> and <strong>performance benchmarking</strong>: comparing mean API latency, checkout time, or average order value between Control (A) and Treatment (B). Your workflow in practice looks like three lines: (1) query the raw logs in SQL with <code>SELECT variant, COUNT(*), AVG(latency_ms) FROM request_logs GROUP BY variant;</code>, (2) run a two-sample test and CI in Python (or in Excel via <code>Data Analysis → z-Test: Two Sample for Means</code> when historical variances are fixed, or <code>NORM.S.DIST</code>), and (3) check BOTH the P-value and whether the CI clears your practical threshold Δ₀. For a complete deep dive into online experimentation, see the Statistics &amp; Data Science course: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">lesson 8.1 (why A/B testing matters)</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">lesson 8.2 (experiment design)</a>.</p>
<p><strong>The adversary / manipulation angle — how someone can fake a "statistically significant win":</strong> Even with a valid formula, a dishonest vendor or pressured team can manipulate a two-sample z-test so two identical versions look "significantly different":</p>
<ul>
<li><strong>Trick 1 — Post-hoc side switching:</strong> plan a two-sided test (|z₀| &gt; 1.96), see x̄₁ &gt; x̄₂, and silently claim "we only wanted a one-sided test" (cutoff 1.645). When H₀ is true, this DOUBLES the false-alarm rate from 5% to ~10%!</li>
<li><strong>Trick 2 — Cherry-picking a tiny "known" σ:</strong> measure σ₁, σ₂ during quiet 3 AM traffic (when latency barely fluctuates, say half the real daytime σ), then plug that tiny σ into a daytime z-test. SE halves, z₀ doubles, and as program 06 proves below, the false-alarm rate explodes from 5% to <strong>~33%</strong> (one in three identical releases falsely celebrates a "win"!).</li>
<li><strong>How to defend:</strong> pre-register H₁, Δ₀, α, and sample size BEFORE running the test; never trust a "known σ" unless it was measured under the exact same traffic/operating conditions (otherwise use Welch's t-test from <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">lesson 9.5</a>); always inspect the confidence interval alongside the P-value. More A/B pitfalls (peeking, Sample Ratio Mismatch) are covered in <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">lesson 8.3 of Statistics &amp; Data Science</a>.</li>
</ul>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, NormalDist

Z = NormalDist()

def two_mean_z_test(xs1, xs2, sigma1, sigma2, delta0=0.0, tail="hai", alpha=0.05):
    n1, n2 = len(xs1), len(xs2)
    xb1, xb2 = mean(xs1), mean(xs2)
    se = sqrt(sigma1 ** 2 / n1 + sigma2 ** 2 / n2)
    z0 = (xb1 - xb2 - delta0) / se
    if tail == "phai":
        p = 1 - Z.cdf(z0)
    elif tail == "trai":
        p = Z.cdf(z0)
    else:
        p = 2 * (1 - Z.cdf(abs(z0)))
    z_half = Z.inv_cdf(1 - alpha / 2)
    ci = (xb1 - xb2 - z_half * se, xb1 - xb2 + z_half * se)
    return xb1, xb2, se, z0, p, ci

# 1. Simulated A/B test on API response logs (ASSUMED NUMBERS): Version A (old) vs Version B (new)
random.seed(101)
lat_a = [random.gauss(220.0, 35.0) for _ in range(120)]
lat_b = [random.gauss(208.0, 30.0) for _ in range(120)]
xb1, xb2, se, z0, p, ci = two_mean_z_test(lat_a, lat_b, 35.0, 30.0, delta0=0.0, tail="hai")
print("A/B test (số giả định, n1 = n2 = 120):")
print("  xbar_A =", round(xb1, 2), "ms | xbar_B =", round(xb2, 2), "ms | hiệu =", round(xb1 - xb2, 2), "ms")
print("  SE =", round(se, 4), "ms | z0 =", round(z0, 4), "| P hai phía =", round(p, 4))
print("  KTC 95% cho (mu_A - mu_B): (", round(ci[0], 2), ",", round(ci[1], 2), ") ms")

# 2. Adversary demo when H0 is TRUE (mu1 = mu2 = 220, sigma1 = sigma2 = 40, n1 = n2 = 50)
random.seed(202)
N = 10000
sigma_true = 40.0
se_true = sqrt(sigma_true ** 2 / 50 + sigma_true ** 2 / 50)
se_cheat = sqrt((sigma_true / 2) ** 2 / 50 + (sigma_true / 2) ** 2 / 50)  # fake sigma = half of true
z_half = Z.inv_cdf(0.975)  # 1.96
z_one = Z.inv_cdf(0.95)    # 1.645

fa_honest = 0
fa_flip_side = 0
fa_fake_sigma = 0

for _ in range(N):
    xb1 = random.gauss(220.0, sigma_true / sqrt(50))
    xb2 = random.gauss(220.0, sigma_true / sqrt(50))
    z_honest = (xb1 - xb2) / se_true
    z_fake = (xb1 - xb2) / se_cheat
    fa_honest += abs(z_honest) &gt; z_half
    # Trick 1: peek at sign of (xb1 - xb2) then switch to a matching one-sided test
    fa_flip_side += abs(z_honest) &gt; z_one
    # Trick 2: plug a cherry-picked 3 AM sigma (half the real sigma)
    fa_fake_sigma += abs(z_fake) &gt; z_half

print("Khi H0 ĐÚNG (hai bản y hệt nhau, alpha danh nghĩa = 0.05):")
print("  Làm trung thực (hai phía, đúng sigma):     tỉ lệ báo động giả =", round(fa_honest / N, 4))
print("  Chiêu 1 (nhìn dấu rồi mới chọn một phía):  tỉ lệ báo động giả =", round(fa_flip_side / N, 4))
print("  Chiêu 2 (khai gian sigma bằng 1/2 thật):   tỉ lệ báo động giả =", round(fa_fake_sigma / N, 4))</code></pre>
<div class="out">A/B test (số giả định, n1 = n2 = 120):
  xbar_A = 225.61 ms | xbar_B = 208.69 ms | hiệu = 16.93 ms
  SE = 4.2081 ms | z0 = 4.0222 | P hai phía = 0.0001
  KTC 95% cho (mu_A - mu_B): ( 8.68 , 25.17 ) ms
Khi H0 ĐÚNG (hai bản y hệt nhau, alpha danh nghĩa = 0.05):
  Làm trung thực (hai phía, đúng sigma):     tỉ lệ báo động giả = 0.0532
  Chiêu 1 (nhìn dấu rồi mới chọn một phía):  tỉ lệ báo động giả = 0.1058
  Chiêu 2 (khai gian sigma bằng 1/2 thật):   tỉ lệ báo động giả = 0.3333</div>
<div class="note-ct">On cuongthai.com (assumed numbers above), even when Version B wins strongly with P = 0.0001, the 95% CI (8.68, 25.17) ms is what tells the engineering team whether the speedup justifies the deployment complexity.</div>

<h3>What the interviewer will ask</h3>
<ul>
<li><strong>"When computing SE for X̄₁ − X̄₂, why do we ADD the variances instead of subtracting them or adding the standard errors?"</strong> Answer: Two independent samples contribute independent random noise, so their uncertainties cannot cancel; algebraically V(X̄₁ − X̄₂) = (+1)²V(X̄₁) + (−1)²V(X̄₂) = σ₁²/n₁ + σ₂²/n₂. Adding standard errors directly ignores Pythagoras and overestimates SE, wasting statistical power.</li>
<li><strong>"Our A/B test got P = 0.004 showing Version B is faster than Version A. Should we ship immediately?"</strong> Answer: Not yet. P = 0.004 only rejects Δ₀ = 0 (statistical significance). Check the confidence interval for μ_A − μ_B against the minimum practical gain Δ₀ (for example, saving 1 ms may not justify extra infrastructure cost), and verify the experiment had no peeking or traffic-split bugs.</li>
<li><strong>"In a real A/B test, do we actually know σ₁ and σ₂?"</strong> Answer: Almost never strictly — we usually estimate them from the samples and use Welch's t-test (lesson 9.5). However, when sample sizes are large (hundreds or thousands of users per variant), the sample standard deviations closely approximate σ₁, σ₂ and Welch's t-test converges numerically to the z-test you learned here.</li>
</ul>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<p><strong>(1) Optimal sample allocation (Neyman allocation) when σ₁ ≠ σ₂.</strong> Suppose you have a fixed total budget of N = n₁ + n₂ measurements and one group is much noisier than the other (say σ₁ = 30, σ₂ = 10, N = 100). Splitting 50–50 is NOT optimal! By Cauchy–Schwarz, the SE = √(σ₁²/n₁ + σ₂²/n₂) is minimised when you allocate samples proportional to the standard deviations: <strong>n₁ / n₂ = σ₁ / σ₂</strong>. Here n₁ = 75 and n₂ = 25 cut SE from 4.4721 down to 4.0000 (a 10.56% reduction in SE at ZERO extra cost!). To go deeper on power and sample size, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">lesson 5.4 of Statistics &amp; Data Science</a>.</p>
<p><strong>(2) Why production A/B tests use Welch's t-test yet agree closely with z at large n.</strong> Program 08 below compares the known-σ z-test against Welch's t-test (estimating s₁, s₂ from the samples, covered next in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">lesson 9.5</a>) at n₁ = n₂ = 200: both yield very close test statistics (2.96 vs 2.87) and P-values (0.0031 vs 0.0044), with df = 345 where the t-curve is virtually indistinguishable from N(0, 1). For a broader view of confidence intervals and bootstrap alternatives when distributions are wildly non-normal, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">lesson 4.4 of Statistics &amp; Data Science</a>.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, variance, NormalDist
from tk import t_cdf

Z = NormalDist()

# 1. Neyman optimal allocation for fixed total budget N = n1 + n2 = 100, sigma1 = 30, sigma2 = 10
N_total = 100
s1, s2 = 30.0, 10.0
se_equal = sqrt(s1 ** 2 / 50 + s2 ** 2 / 50)
n1_opt = round(N_total * s1 / (s1 + s2))  # 75
n2_opt = N_total - n1_opt                 # 25
se_opt = sqrt(s1 ** 2 / n1_opt + s2 ** 2 / n2_opt)
print("Ngân sách N = 100, sigma1 = 30, sigma2 = 10:")
print("  Chia đều (50, 50):   SE =", round(se_equal, 4))
print("  Neyman   (75, 25):   SE =", round(se_opt, 4), "(nhỏ hơn", round((1 - se_opt / se_equal) * 100, 2), "%)")

# 2. Compare known-sigma z-test vs Welch t-test (using sample s1, s2) at large n = 200
random.seed(904)
x1 = [random.gauss(105.0, 30.0) for _ in range(200)]
x2 = [random.gauss(100.0, 20.0) for _ in range(200)]
xb1, xb2 = mean(x1), mean(x2)
v1_hat, v2_hat = variance(x1), variance(x2)
se_z = sqrt(30.0 ** 2 / 200 + 20.0 ** 2 / 200)
z0 = (xb1 - xb2) / se_z
p_z = 2 * (1 - Z.cdf(abs(z0)))

se_w = sqrt(v1_hat / 200 + v2_hat / 200)
t0 = (xb1 - xb2) / se_w
df_w = (v1_hat / 200 + v2_hat / 200) ** 2 / ((v1_hat / 200) ** 2 / 199 + (v2_hat / 200) ** 2 / 199)
p_w = 2 * (1 - t_cdf(abs(t0), int(df_w)))

print("Mẫu lớn n1 = n2 = 200 (số mô phỏng):")
print("  z-test (biết sigma): SE =", round(se_z, 4), "| z0 =", round(z0, 4), "| P =", round(p_z, 4))
print("  Welch t (dùng s):    SE =", round(se_w, 4), "| t0 =", round(t0, 4), "| df =", int(df_w), "| P =", round(p_w, 4))</code></pre>
<div class="out">Ngân sách N = 100, sigma1 = 30, sigma2 = 10:
  Chia đều (50, 50):   SE = 4.4721
  Neyman   (75, 25):   SE = 4.0 (nhỏ hơn 10.56 %)
Mẫu lớn n1 = n2 = 200 (số mô phỏng):
  z-test (biết sigma): SE = 2.5495 | z0 = 2.9626 | P = 0.0031
  Welch t (dùng s):    SE = 2.6336 | t0 = 2.8681 | df = 345 | P = 0.0044</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Scenario (assumed numbers for your SWP391 capstone): you benchmark two versions of a search API endpoint. Old version (1): n₁ = 25, x̄₁ = 214.0 ms, known σ₁ = 25.0 ms. New version (2): n₂ = 36, x̄₂ = 188.0 ms, known σ₂ = 72.0 ms. Test at α = 0.05.</li>
<li>On paper FIRST: compute σ₁²/n₁, σ₂²/n₂, and SE = √(σ₁²/n₁ + σ₂²/n₂). Verify SE satisfies max(a, b) &lt; SE &lt; a + b.</li>
<li>Compute z₀ and the two-sided P-value for H₀: μ₁ − μ₂ = 0 vs H₁: μ₁ − μ₂ ≠ 0; also construct the 95% CI (using z<sub>0.025</sub> = 1.96) and its width.</li>
<li>Now test whether the new version is faster by <strong>more than 13 ms</strong> (H₀: μ₁ − μ₂ = 13 vs H₁: μ₁ − μ₂ &gt; 13) at α = 0.05.</li>
<li>Finally, compute what z₀ you WOULD get if you fell into the adding-SE trap (σ₁/√n₁ + σ₂/√n₂), then save and run <code>09-thuc-hanh.py</code> with <code>python3 09-thuc-hanh.py</code> to verify every number.</li>
</ol>
<p><strong>Done when:</strong> you get SE = 13.0 ms (between 12 and 17); for Δ₀ = 0: z₀ = 2.0, two-sided P = 0.0455 (reject at 0.05), 95% CI = (0.52, 51.48) ms (does not contain 0), width = 50.96 ms; for Δ₀ = 13: z₀ = 1.0, upper P = 0.1587 (fail to reject); and the adding-SE trap gives SE_wrong = 17.0 ms and z₀_wrong = 1.5294 (wrongly fails to reject!).</p></div>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

Z = NormalDist()

# Practice (15-20 min): Compare two search endpoint versions for SWP391 project (ASSUMED NUMBERS)
# Old (1): n1 = 25, xbar1 = 214.0 ms, sigma1 = 25.0 ms
# New (2): n2 = 36, xbar2 = 188.0 ms, sigma2 = 72.0 ms
# alpha = 0.05
n1, xb1, s1 = 25, 214.0, 25.0
n2, xb2, s2 = 36, 188.0, 72.0

diff = xb1 - xb2
se = sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)
z0_0 = (diff - 0.0) / se
p_two_0 = 2 * (1 - Z.cdf(abs(z0_0)))

# 95% CI (using table z_0.025 = 1.96)
lo, hi = diff - 1.96 * se, diff + 1.96 * se
width = 2 * 1.96 * se

# Test Delta0 = 13 ms: new version faster than old by MORE THAN 13 ms (H1: mu1 - mu2 &gt; 13)
z0_13 = (diff - 13.0) / se
p_right_13 = 1 - Z.cdf(z0_13)

# Trap: adding SEs
se_trap = s1 / sqrt(n1) + s2 / sqrt(n2)
z0_trap = diff / se_trap

print("xbar1 - xbar2 =", round(diff, 4), "ms")
print("sigma1^2/n1 =", round(s1 ** 2 / n1, 4), "| sigma2^2/n2 =", round(s2 ** 2 / n2, 4))
print("SE =", round(se, 4), "ms")
print("Kiểm định Delta0 = 0 (hai phía): z0 =", round(z0_0, 4), "| P =", round(p_two_0, 4),
      "| bác bỏ ở 0.05?", p_two_0 &lt;= 0.05)
print("KTC 95% (1.96): (", round(lo, 4), ",", round(hi, 4), ") ms | độ rộng =", round(width, 4), "ms")
print("Kiểm định Delta0 = 13 (phía phải): z0 =", round(z0_13, 4), "| P =", round(p_right_13, 4),
      "| bác bỏ ở 0.05?", p_right_13 &lt;= 0.05)
print("BẪY cộng SE: SE_sai =", round(se_trap, 4), "| z0_sai =", round(z0_trap, 4),
      "| bác bỏ sai ở 0.05?", abs(z0_trap) &gt; 1.96)</code></pre>
<div class="out">xbar1 - xbar2 = 26.0 ms
sigma1^2/n1 = 25.0 | sigma2^2/n2 = 144.0
SE = 13.0 ms
Kiểm định Delta0 = 0 (hai phía): z0 = 2.0 | P = 0.0455 | bác bỏ ở 0.05? True
KTC 95% (1.96): ( 0.52 , 51.48 ) ms | độ rộng = 50.96 ms
Kiểm định Delta0 = 13 (phía phải): z0 = 1.0 | P = 0.1587 | bác bỏ ở 0.05? False
BẪY cộng SE: SE_sai = 17.0 | z0_sai = 1.5294 | bác bỏ sai ở 0.05? False</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">difference in means (μ₁ − μ₂)</span><span class="v">the target population parameter estimated by x̄₁ − x̄₂ from two independent samples.</span></div>
<div class="kv"><span class="k">standard error SE(X̄₁ − X̄₂)</span><span class="v">√(σ₁²/n₁ + σ₂²/n₂); variances always ADD even when taking a difference.</span></div>
<div class="kv"><span class="k">two-sample z-statistic (z₀)</span><span class="v">(x̄₁ − x̄₂ − Δ₀) / √(σ₁²/n₁ + σ₂²/n₂); standard normal under H₀ when σ₁, σ₂ are known.</span></div>
<div class="kv"><span class="k">hypothesised difference (Δ₀)</span><span class="v">the benchmark gap in H₀: μ₁ − μ₂ = Δ₀ (0 for equal means; nonzero for a practical threshold).</span></div>
<div class="kv"><span class="k">confidence interval width (W)</span><span class="v">2 · z<sub>α/2</sub> · SE; twice the margin of error, independent of x̄₁ and x̄₂.</span></div>
<div class="kv"><span class="k">CI–test duality</span><span class="v">rejecting two-sided H₀: μ₁ − μ₂ = Δ₀ at level α ⇔ Δ₀ lies outside the 100(1 − α)% two-sided CI.</span></div>
<div class="kv"><span class="k">independent samples</span><span class="v">two groups drawn separately with no item-to-item pairing (unlike paired samples in lesson 9.3).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>For two independent samples with known variances σ₁², σ₂², X̄₁ − X̄₂ ~ N(μ₁ − μ₂, σ₁²/n₁ + σ₂²/n₂) (exact for normal populations; approximate by CLT for large n₁, n₂).</li>
<li><strong>Variances ADD, standard deviations do NOT:</strong> SE = √(σ₁²/n₁ + σ₂²/n₂). Always verify max(σ₁/√n₁, σ₂/√n₂) &lt; SE &lt; σ₁/√n₁ + σ₂/√n₂.</li>
<li>Two-sample z-test: z₀ = (x̄₁ − x̄₂ − Δ₀) / SE. Lock group labels 1 and 2 before substituting; both critical-value and P-value rules always agree.</li>
<li>Nonzero Δ₀ tests whether one group beats the other by a practically meaningful margin (e.g. "more than 10 ms" or "more than 5 units").</li>
<li>Two-sided 100(1 − α)% CI is (x̄₁ − x̄₂) ± z<sub>α/2</sub> · SE, with width 2 · z<sub>α/2</sub> · SE; it rejects two-sided H₀: μ₁ − μ₂ = Δ₀ at α if and only if Δ₀ falls outside the interval.</li>
<li>When σ₁, σ₂ are known, ALWAYS use z even if the exam prints decoy t-values; when only s₁, s₂ are given, move to lesson 9.5 (pooled t or Welch t).</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/Z-test" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Z-test (Wikipedia)</span><span class="lc-sub">Reference for one-sample and two-sample z-tests, conditions and standard error formulas.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Confidence_interval" target="_blank" rel="noopener"><span class="lc-ico">📈</span><span class="lc-body"><span class="lc-title">Confidence interval (Wikipedia)</span><span class="lc-sub">Interpretation, margin of error, width, and duality with two-sided hypothesis tests.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python statistics.NormalDist</span><span class="lc-sub">Official documentation for NormalDist.cdf and inv_cdf used in every script in this lesson.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practise MAS291 papers in the Exam room</span><span class="lc-sub">Real PT3 and FE two-sample z-test and confidence interval questions with worked solutions.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 9 · Bài 9.4 · Montgomery mục 10.1 — Inference on the Difference in Means of Two Normal Distributions, Variances Known (suy luận hiệu hai trung bình khi biết phương sai) · FLM buổi 47–50</span>
<h2>So sánh hai trung bình khi biết cả hai phương sai: cộng phương sai, tính z₀ và đọc khoảng tin cậy</h2>
<p class="lead">Chương 7 và Chương 8 đã dạy bạn ước lượng và kiểm định MỘT trung bình tổng thể μ khi biết σ. Ngoài thực tế kỹ thuật và phần mềm, ta gần như luôn so sánh HAI nhóm: Máy 1 với Máy 2, hay Phiên bản A với Phiên bản B của một trang web. Mọi công thức trong bài này đều giữ nguyên đúng một bộ khung — ước lượng trừ giá trị giả thuyết rồi chia SE, và ước lượng ± giá trị tới hạn × SE — chỉ thêm một bước ngoặt cực quan trọng: bạn TRỪ hai trung bình, nhưng lại <strong>CỘNG</strong> hai phương sai.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>10.1 Inference on the Difference in Means of Two Normal Distributions, Variances Known</strong> (kiểm định giả thuyết, khoảng tin cậy và cỡ mẫu cho hiệu hai trung bình khi biết phương sai; số mục con có thể khác chút giữa các bản in). FLM <strong>buổi 47–50</strong> (Chương 10 của Montgomery, CLO7–CLO8); trên web đây là Chương 9. Cần nhớ từ trước: phân phối mẫu của x̄ và của hiệu ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a> (bản tóm tắt cũ: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-mau-ty-le-hieu">bài 6.2</a>); khoảng tin cậy biết σ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">bài 7.3</a> và khoảng tin cậy một phía ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-khoang-tin-cay-mot-phia">bài 7.2</a>; logic kiểm định và kiểm định z một mẫu ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-2-nen-kiem-dinh">bài 8.2</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">bài 8.3</a>. Bài sau: khi chưa biết σ₁, σ₂ ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5 (t gộp và t Welch)</a>; so sánh hai tỷ lệ ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">bài 9.6</a>; dữ liệu ghép cặp ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">bài 9.3</a>. Bản tóm tắt cũ của chương này: <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-trung-binh">bài 9.1</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá trước khi vào bài</h3>
<p>Hai mẫu thực chất chỉ là nhân đôi chỉ số dưới: chỉ số 1 thuộc tổng thể 1, chỉ số 2 thuộc tổng thể 2. Đọc to từng dòng một lần để ký hiệu không còn lạ mắt.</p>
<div class="kv-grid">
<div class="kv"><span class="k">μ₁, μ₂ (đọc "mi một, mi hai")</span><span class="v">hai trung bình tổng thể THẬT chưa biết. Tham số mục tiêu của cả bài là hiệu μ₁ − μ₂.</span></div>
<div class="kv"><span class="k">x̄₁, x̄₂ (đọc "ích gạch một, ích gạch hai")</span><span class="v">hai trung bình mẫu tính từ hai mẫu độc lập cỡ n₁ và n₂. Hiệu x̄₁ − x̄₂ là ước lượng điểm không chệch (unbiased point estimator) của μ₁ − μ₂.</span></div>
<div class="kv"><span class="k">σ₁², σ₂² (đọc "xích-ma một bình, xích-ma hai bình")</span><span class="v">hai phương sai tổng thể ĐÃ BIẾT; σ₁, σ₂ là hai độ lệch chuẩn tổng thể đã biết. Chú ý đề thi hay viết N(μ, σ²) — số đứng sau ĐÃ LÀ phương sai rồi!</span></div>
<div class="kv"><span class="k">Δ₀ (đọc "đen-ta không")</span><span class="v">giá trị giả thuyết của μ₁ − μ₂ trong H₀: μ₁ − μ₂ = Δ₀. Đa số đề kiểm "hai trung bình bằng nhau" nên Δ₀ = 0, nhưng nhiều đề kiểm ngưỡng khác 0 như Δ₀ = 5 hay Δ₀ = 10.</span></div>
<div class="kv"><span class="k">SE(X̄₁ − X̄₂) = √(σ₁²/n₁ + σ₂²/n₂)</span><span class="v">sai số chuẩn (standard error) của hiệu hai trung bình mẫu độc lập. Luôn BÌNH PHƯƠNG từng σ, chia cho đúng n của nó, CỘNG hai số hạng lại, rồi mới lấy MỘT dấu căn ở cuối.</span></div>
<div class="kv"><span class="k">z₀ (đọc "z không")</span><span class="v">thống kê kiểm định z hai mẫu (test statistic): đo hiệu quan sát x̄₁ − x̄₂ cách mốc giả thuyết Δ₀ bao nhiêu bước sai số chuẩn.</span></div>
<div class="kv"><span class="k">width (độ rộng của khoảng tin cậy)</span><span class="v">cận trên trừ cận dưới = 2 × biên sai số (margin of error) = 2 · z<sub>α/2</sub> · SE. Câu rất hay ra ở PT3 và FE — gấp ĐÔI biên sai số, không phải một lần!</span></div>
<div class="kv"><span class="k">independent samples (hai mẫu độc lập)</span><span class="v">các quan sát ở mẫu 1 không ghép cặp với quan sát ở mẫu 2. Nếu cùng một đối tượng được đo hai lần (trước/sau), dùng kiểm định t mẫu cặp ở bài 9.3, KHÔNG dùng bài này.</span></div>
</div>
<p>Từ khoá tiếng Anh trong đề báo hiệu chính xác dạng bài cần làm:</p>
<table>
<thead><tr><th>Từ khoá trong đề</th><th>Nghĩa tiếng Việt</th><th>Việc phải làm</th></tr></thead>
<tbody>
<tr><td>"with standard deviations σ₁ = … and σ₂ = …" / "variances are known"</td><td>đã cho sẵn độ lệch chuẩn / phương sai tổng thể σ₁, σ₂</td><td>dùng <strong>z</strong> (bài này), kể cả khi cuối đề có in thêm giá trị t để đánh lạc hướng</td></tr>
<tr><td>"sample standard deviations s₁ = …, s₂ = …"</td><td>chỉ có độ lệch chuẩn mẫu s₁, s₂</td><td>chưa biết phương sai tổng thể ⇒ dùng t ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5</a></td></tr>
<tr><td>"same mean" / "differ" / "different mean"</td><td>kiểm xem μ₁ = μ₂ hay μ₁ ≠ μ₂</td><td>kiểm định hai phía với Δ₀ = 0; chia đôi α ⇒ z<sub>α/2</sub> và nhân 2 khi tính P-value</td></tr>
<tr><td>"exceeds … by more than 5" / "at least 5 units higher"</td><td>vượt hơn ít nhất / quá 5 đơn vị (Δ₀ = 5)</td><td>H₀: μ₁ − μ₂ = 5, H₁: μ₁ − μ₂ &gt; 5 (soi kỹ nhóm nào là 1, nhóm nào là 2!)</td></tr>
<tr><td>"width of the 95% confidence interval"</td><td>độ rộng của khoảng tin cậy 95%</td><td>tính 2 · z<sub>0.025</sub> · √(σ₁²/n₁ + σ₂²/n₂) — ĐỪNG quên nhân 2</td></tr>
<tr><td>"from N(μ, 48) … from N(μ, 25)"</td><td>số thứ hai là phương sai σ²</td><td>thay thẳng 48 và 25 vào vị trí σ₁², σ₂², KHÔNG bình phương thêm lần nữa</td></tr>
</tbody>
</table>

<h3>1. Phân phối của X̄₁ − X̄₂: vì sao phương sai CỘNG dù ta đang trừ hai trung bình</h3>
<p>Giả sử bạn rút một mẫu ngẫu nhiên cỡ n₁ từ tổng thể 1 (trung bình μ₁, phương sai σ₁²) và một mẫu ngẫu nhiên độc lập cỡ n₂ từ tổng thể 2 (trung bình μ₂, phương sai σ₂²). Từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d6-4-clt-di-sau">bài 6.4</a>, mỗi trung bình mẫu có phân phối mẫu riêng: X̄₁ có trung bình μ₁ và phương sai σ₁²/n₁; X̄₂ có trung bình μ₂ và phương sai σ₂²/n₂.</p>
<p>Giờ ta lấy hiệu X̄₁ − X̄₂. Vì kỳ vọng có tính tuyến tính, trung bình của hiệu đúng bằng hiệu hai trung bình: E(X̄₁ − X̄₂) = μ₁ − μ₂. Còn phương sai thì sao? Nhớ quy tắc phương sai của tổ hợp hai biến độc lập: V(aX + bY) = a²V(X) + b²V(Y). Với a = +1 và b = −1, ta có (−1)² = +1, nên:</p>
<div class="formula"><span class="lbl">Phân phối mẫu của X̄₁ − X̄₂ (Montgomery, mục 10.1)</span>X̄₁ − X̄₂ ~ N( μ₁ − μ₂ , σ₁²/n₁ + σ₂²/n₂ )<br>SE(X̄₁ − X̄₂) = √( σ₁²/n₁ + σ₂²/n₂ )<br>Chuẩn hoá: Z = [ (X̄₁ − X̄₂) − (μ₁ − μ₂) ] / √( σ₁²/n₁ + σ₂²/n₂ ) ~ N(0, 1)</div>
<ul>
<li><strong>Điều kiện đúng chính xác:</strong> cả hai tổng thể đều có phân phối chuẩn VÀ hai mẫu độc lập ⇒ phân phối chuẩn chính xác với MỌI n₁, n₂ ≥ 1.</li>
<li><strong>Điều kiện mẫu lớn (CLT — Định lý giới hạn trung tâm):</strong> ngay cả khi hai tổng thể KHÔNG chuẩn (ví dụ thời gian phản hồi web bị lệch phải), miễn là cả n₁ và n₂ đều lớn (quy ước hay dùng: n₁ ≥ 30 và n₂ ≥ 30), CLT vẫn kéo X̄₁ − X̄₂ về xấp xỉ chuẩn với đúng trung bình và phương sai trên.</li>
<li><strong>Dạng bài tính xác suất trực tiếp:</strong> nếu đề hỏi P(X̄₁ − X̄₂ &gt; c), bạn chỉ cần chuẩn hoá bằng trung bình μ₁ − μ₂ và SE = √(σ₁²/n₁ + σ₂²/n₂), rồi tra bảng chuẩn tắc Φ(z) (xem Ví dụ 4a).</li>
</ul>
<p><strong>Liên tưởng đời thường.</strong> Tưởng tượng bạn so sánh thời gian xếp hàng ăn trưa ở hai căn-tin trong khuôn viên FPTU. Thời gian chờ trung bình của căn-tin 1 mỗi hôm dao động ngẫu nhiên vài phút; căn-tin 2 cũng dao động độc lập như vậy. Có hôm căn-tin 1 nhanh còn căn-tin 2 chậm — hiệu số giãn rộng hẳn ra; hôm khác lại ngược lại. Hai nguồn nhiễu ngẫu nhiên độc lập <em>không bao giờ tự triệt tiêu nhau</em>; chúng cộng dồn làm hiệu X̄₁ − X̄₂ lắc MẠNH HƠN từng trung bình đứng riêng. Đó là lý do bạn trừ hai trung bình nhưng lại CỘNG hai phương sai.</p>
<p><strong>Nếu… thì sao?</strong> (a) Tăng gấp đôi cả n₁ lẫn n₂ ⇒ cả σ₁²/n₁ lẫn σ₂²/n₂ giảm một nửa ⇒ SE giảm đi 1/√2 ≈ 0.707 lần. (b) Tăng gấp 4 cả n₁ lẫn n₂ ⇒ SE giảm một nửa. (c) Tăng n₁ thật lớn nhưng giữ n₂ bé tẹo (vd n₁ = 10000, n₂ = 4) ⇒ số hạng σ₁²/n₁ gần về 0, nhưng SE VẪN bị kẹt ở σ₂/√4 = σ₂/2! Nhóm nhỏ hơn hoặc nhiễu hơn chính là nút cổ chai — phần ★ Nâng cao cuối bài sẽ khai thác đúng ý này.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Hai mẫu độc lập</span><span class="lz-d">X̄₁ có phương sai σ₁²/n₁; X̄₂ có phương sai σ₂²/n₂.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lấy hiệu hai trung bình</span><span class="lz-d">Trung bình trừ nhau: μ₁ − μ₂. Phương sai CỘNG nhau: σ₁²/n₁ + σ₂²/n₂.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lấy MỘT dấu căn</span><span class="lz-d">SE = √(σ₁²/n₁ + σ₂²/n₂) là một "bước chân" bình thường của X̄₁ − X̄₂.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuẩn hoá thành Z</span><span class="lz-d">Trừ μ₁ − μ₂ (hoặc Δ₀) rồi chia SE ⇒ chuẩn tắc N(0, 1).</span></div>
</div>

<h3>2. Bẫy lớn nhất bài này: cộng σ thay vì cộng σ²</h3>
<p>Kỳ nào cũng vậy, lỗi tính sai số 1 ở Chương 9 là xử lý sai dấu căn của SE. Rất nhiều bạn tính riêng hai sai số chuẩn SE₁ = σ₁/√n₁ và SE₂ = σ₂/√n₂, rồi đem CỘNG THẲNG chúng lại: SE₁ + SE₂. Có bạn lại quên bình phương σ₁, σ₂ bên trong dấu căn. Có bạn thấy dấu trừ ở x̄₁ − x̄₂ nên đặt luôn dấu trừ giữa hai phương sai.</p>
<p>Vì sao SE₁ + SE₂ LUÔN SAI? Bằng đúng định lý Py-ta-go hồi cấp 2: với hai số dương a và b bất kỳ, √(a² + b²) LUÔN NHỎ HƠN HẲN a + b. Nghĩ ngay tới tam giác vuông hai cạnh 3 và 4: cạnh huyền là √(3² + 4²) = 5, KHÔNG phải 3 + 4 = 7! Hai nguồn nhiễu độc lập cộng với nhau như hai cạnh vuông góc của tam giác vuông (Py-ta-go), KHÔNG BAO GIỜ nối đuôi trên một đường thẳng.</p>
<table>
<thead><tr><th>Công thức</th><th>Đúng hay sai</th><th>Tính thử với σ₁ = 12, n₁ = 16; σ₂ = 16, n₂ = 25</th><th>Hậu quả lên z₀ và KTC</th></tr></thead>
<tbody>
<tr><td><strong>√(σ₁²/n₁ + σ₂²/n₂)</strong></td><td><strong>ĐÚNG</strong></td><td>√(144/16 + 256/25) = √(9 + 10.24) = <strong>4.3863</strong></td><td>z₀ chính xác; KTC 95% phủ đúng 95% số lần</td></tr>
<tr><td>σ₁/√n₁ + σ₂/√n₂</td><td>SAI (cộng thẳng SE / σ)</td><td>12/4 + 16/5 = 3 + 3.2 = 6.2000</td><td>SE quá LỚN ⇒ z₀ bị co nhỏ (bỏ sót khác biệt thật), KTC rộng thừa</td></tr>
<tr><td>√(σ₁/n₁ + σ₂/n₂)</td><td>SAI (quên bình phương σ)</td><td>√(12/16 + 16/25) = √1.39 = 1.1790</td><td>Sai cả đơn vị (√đơn vị!) ⇒ SE quá nhỏ, z₀ phóng đại sai</td></tr>
<tr><td>√(|σ₁²/n₁ − σ₂²/n₂|)</td><td>SAI (trừ hai phương sai)</td><td>√(|9 − 10.24|) = √1.24 = 1.1136</td><td>Có khi ra căn số âm hoặc 0! Tỉ lệ phủ KTC sập xuống ~38%</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cộng σ (hoặc σ/√n) thay vì cộng σ²/n.</strong> Thuộc lòng câu thần chú Py-ta-go: <em>phương sai cộng được, độ lệch chuẩn thì KHÔNG</em>. Ở Ví dụ 1 bên dưới, Máy 1 có σ₁/√n₁ = 0.3 và Máy 2 có σ₂/√n₂ = 0.4. SE đúng là √(0.3² + 0.4²) = <strong>0.5</strong>, cho z₀ = 2.40 (bác bỏ H₀ ở α = 0.05). Ai cộng thẳng 0.3 + 0.4 = 0.7 sẽ ra z₀ = 1.7143 và KHÔNG bác bỏ — đảo ngược hoàn toàn kết luận! Người ra đề cố tình đặt đúng đáp số của lỗi cộng SE vào các phương án nhiễu.</p></div>

<h3>3. Kiểm định z cho hai trung bình: z₀ và quy trình 7 bước của Montgomery</h3>
<p>Một khi đã có phân phối của X̄₁ − X̄₂, logic kiểm định giống hệt kiểm định z một mẫu ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-3-kiem-dinh-z">bài 8.3</a>. Ta kiểm định giả thuyết không (null hypothesis) H₀: μ₁ − μ₂ = Δ₀ trước một trong ba giả thuyết đối (alternative hypothesis): hai phía ≠, phía phải &gt;, hoặc phía trái &lt;. Giả sử H₀ đúng thì μ₁ − μ₂ = Δ₀, chuẩn hoá X̄₁ − X̄₂ ra ngay thống kê kiểm định:</p>
<div class="formula"><span class="lbl">Thống kê kiểm định z hai mẫu (Montgomery, mục 10.1)</span>z₀ = ( x̄₁ − x̄₂ − Δ₀ ) / √( σ₁²/n₁ + σ₂²/n₂ )</div>
<ul>
<li><strong>Tử số (x̄₁ − x̄₂) − Δ₀:</strong> chênh lệch quan sát giữa hai mẫu cách mốc giả thuyết Δ₀ bao xa. Khi kiểm định H₀: μ₁ = μ₂ thì Δ₀ = 0, tử số chỉ còn x̄₁ − x̄₂.</li>
<li><strong>Mẫu số √(σ₁²/n₁ + σ₂²/n₂):</strong> một bước sai số chuẩn (SE) bình thường của X̄₁ − X̄₂.</li>
<li><strong>Phân phối khi H₀ đúng:</strong> z₀ ~ N(0, 1) (chính xác nếu cả hai tổng thể chuẩn; xấp xỉ nếu n₁, n₂ lớn).</li>
<li><strong>Điều kiện dùng:</strong> hai mẫu ngẫu nhiên ĐỘC LẬP; ĐÃ BIẾT cả hai phương sai tổng thể σ₁², σ₂²; hai tổng thể chuẩn (hoặc n₁, n₂ lớn).</li>
</ul>
<p>Luật quyết định — cả hai cách (giá trị tới hạn và P-value) LUÔN cho cùng một kết luận, y như Chương 8:</p>
<div class="formula"><span class="lbl">Luật bác bỏ &amp; P-value (Montgomery, mục 10.1)</span>H₁: μ₁ − μ₂ ≠ Δ₀ (hai phía): bác bỏ nếu |z₀| &gt; z<sub>α/2</sub> &nbsp;|&nbsp; P = 2 × [1 − Φ(|z₀|)]<br>H₁: μ₁ − μ₂ &gt; Δ₀ (phía phải): bác bỏ nếu z₀ &gt; z<sub>α</sub> &nbsp;|&nbsp; P = 1 − Φ(z₀)<br>H₁: μ₁ − μ₂ &lt; Δ₀ (phía trái): bác bỏ nếu z₀ &lt; −z<sub>α</sub> &nbsp;|&nbsp; P = Φ(z₀)<br>Luật P-value tương đương: P ≤ α ⇒ bác bỏ H₀; P &gt; α ⇒ không bác bỏ được H₀</div>
<p>Quy trình 7 bước của Montgomery áp vào bài toán hai trung bình khi biết phương sai:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tham số quan tâm &amp; gán nhãn</div><div class="lz-nsub">Nói rõ μ₁, μ₂ là gì kèm đơn vị, và CHỐT nhóm nào là 1, nhóm nào là 2. Tham số: μ₁ − μ₂.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giả thuyết không — H₀: μ₁ − μ₂ = Δ₀</div><div class="lz-nsub">Luôn mang dấu = (thường Δ₀ = 0, tức μ₁ = μ₂).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giả thuyết đối — H₁</div><div class="lz-nsub">μ₁ − μ₂ ≠ Δ₀, &gt; Δ₀, hoặc &lt; Δ₀, chọn hoàn toàn từ CÂU CHỮ trước khi tính x̄₁ − x̄₂.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mức ý nghĩa α</div><div class="lz-nsub">Đề bài cho (thường 0.05, 0.01, hoặc 0.10).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thống kê kiểm định</div><div class="lz-nsub">z₀ = (x̄₁ − x̄₂ − Δ₀) / √(σ₁²/n₁ + σ₂²/n₂).</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Luật bác bỏ</div><div class="lz-nsub">Giá trị tới hạn z<sub>α</sub> hoặc z<sub>α/2</sub> (hai phía ⇒ chia đôi α!), hoặc P-value ≤ α.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Tính toán &amp; kết luận bằng lời</div><div class="lz-nsub">Tính SE trước, rồi z₀, rồi P-value/so sánh, cuối cùng viết kết luận theo ngữ cảnh ("bác bỏ" hoặc "không bác bỏ được", không viết "chấp nhận").</div></div></div>
</div>

<h3>4. Khi Δ₀ ≠ 0 ("hơn ít nhất 5 đơn vị") và luật chốt thứ tự 1–2</h3>
<p>Vì sao đôi lúc người ta lại kiểm định Δ₀ ≠ 0 thay vì Δ₀ = 0? Vì trong kỹ thuật và kinh doanh, một chênh lệch bé tẹo thường KHÔNG bõ công đổi! Giả sử viết lại một microservice hay mua máy đóng gói mới tốn tiền và rủi ro. Chứng minh bản mới nhanh hơn bản cũ 0.2 ms (μ₁ − μ₂ &gt; 0) chẳng đủ thuyết phục để chuyển hệ thống. Bạn cần bằng chứng bản mới nhanh hơn bản cũ <strong>quá 10 ms</strong> (hoặc vật liệu mới bền hơn <strong>quá 5 đơn vị</strong>). Ngưỡng lợi ích tối thiểu đáng để đổi đó chính là Δ₀.</p>
<p>Soi kỹ cách dịch câu chữ tiếng Anh trong đề sang H₀, H₁ và dấu của Δ₀:</p>
<table>
<thead><tr><th>Câu chữ trong đề tiếng Anh</th><th>Gán nhãn 1 và 2</th><th>Cặp giả thuyết</th></tr></thead>
<tbody>
<tr><td>"Both machines have the same mean" (hai máy có cùng trung bình)</td><td>1 = Máy 1, 2 = Máy 2</td><td>H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0</td></tr>
<tr><td>"Internet sales exceed mail-order sales" (bán online cao hơn đặt thư)</td><td>1 = Internet, 2 = Mail-order</td><td>H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ &gt; 0</td></tr>
<tr><td>"Material A is stronger than B by more than 5 units" (A bền hơn B quá 5 đơn vị)</td><td>1 = Vật liệu A, 2 = Vật liệu B</td><td>H₀: μ₁ − μ₂ = 5, H₁: μ₁ − μ₂ &gt; 5</td></tr>
<tr><td>"New version B is faster than old version A by more than 10 ms" (tải nhanh hơn = thời gian NHỎ hơn!)</td><td>1 = Bản A (cũ), 2 = Bản B (mới)</td><td>μ_A − μ_B &gt; 10 ⇒ H₀: μ₁ − μ₂ = 10, H₁: μ₁ − μ₂ &gt; 10</td></tr>
<tr><td>"Claim: Brand 1 lasts at least 5 hours longer than Brand 2" (kiểm xem lời quảng cáo có bị thổi phồng không)</td><td>1 = Hãng 1, 2 = Hãng 2</td><td>H₀: μ₁ − μ₂ = 5, H₁: μ₁ − μ₂ &lt; 5</td></tr>
</tbody>
</table>
<p><strong>Mẹo cho chỉ số "càng nhỏ càng tốt" (nhanh hơn / ít lỗi hơn / rẻ hơn):</strong> hãy gán 1 = BẢN CŨ (kỳ vọng số lớn hơn) và 2 = BẢN MỚI (kỳ vọng số nhỏ hơn). Khi đó "bản mới tiết kiệm hơn 10 ms" trở thành μ₁ − μ₂ &gt; 10 — mọi số đều dương và kiểm định phía phải, nhẩm kiểm cực kỳ dễ!</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi thứ tự nhóm 1 và nhóm 2 giữa chừng.</strong> Giả sử bạn đặt H₁: μ₁ − μ₂ &gt; 5 (với 1 = Mới, 2 = Cũ), nhưng lúc bấm máy lại thay x̄_Cũ − x̄_Mới vào tử số trong khi vẫn trừ +5. Kết quả z₀ sẽ sai hoàn toàn (thậm chí sai cả trị tuyệt đối!). Quy tắc: viết rõ <strong>"1 = …, 2 = …"</strong> ra giấy nháp trước khi bấm máy, và kiểm kỹ x̄₁, σ₁, n₁ đều lấy từ nhóm 1 còn x̄₂, σ₂, n₂ đều lấy từ nhóm 2. Lưu ý: nếu bạn đổi 1 ↔ 2 ĐỒNG BỘ ở mọi chỗ (cả giả thuyết, Δ₀ lẫn hiệu mẫu), z₀ chỉ đổi dấu còn P-value và kết luận cuối cùng vẫn y hệt 100%.</p></div>

<h3>5. Khoảng tin cậy (CI) cho μ₁ − μ₂: hai phía, một phía, độ rộng, đối ngẫu và cỡ mẫu</h3>
<p>Kiểm định giả thuyết chỉ trả lời "bác bỏ hay không?". <strong>Khoảng tin cậy (Confidence Interval — CI)</strong> cho bạn biết CẢ hai thứ: khác biệt có ý nghĩa thống kê không VÀ chênh lệch lớn cỡ bao nhiêu theo đúng đơn vị thật (gram, ms, giờ). Giống hệt <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-3-ci-biet-sigma">bài 7.3</a>, ta đứng tại ước lượng điểm x̄₁ − x̄₂ rồi mở rộng sang hai bên bằng giá trị tới hạn nhân SE:</p>
<div class="formula"><span class="lbl">Khoảng tin cậy 100(1 − α)% cho μ₁ − μ₂ khi biết σ₁, σ₂ (Montgomery, mục 10.1)</span>KTC hai phía: (x̄₁ − x̄₂) ± z<sub>α/2</sub> · √( σ₁²/n₁ + σ₂²/n₂ )<br>Cận dưới một phía: μ₁ − μ₂ ≥ (x̄₁ − x̄₂) − z<sub>α</sub> · √( σ₁²/n₁ + σ₂²/n₂ )<br>Cận trên một phía: μ₁ − μ₂ ≤ (x̄₁ − x̄₂) + z<sub>α</sub> · √( σ₁²/n₁ + σ₂²/n₂ )</div>
<ul>
<li><strong>Biên sai số (margin of error) E:</strong> E = z<sub>α/2</sub> · √(σ₁²/n₁ + σ₂²/n₂) (một nửa chiều dài khoảng).</li>
<li><strong>Độ rộng (width) W của KTC hai phía:</strong> W = Cận trên − Cận dưới = <strong>2 · E = 2 · z<sub>α/2</sub> · √(σ₁²/n₁ + σ₂²/n₂)</strong>. Chú ý: độ rộng W KHÔNG hề phụ thuộc vào x̄₁ hay x̄₂!</li>
<li><strong>Tính đối ngẫu với kiểm định z hai phía:</strong> Ở mức ý nghĩa α, kiểm định hai phía bác bỏ H₀: μ₁ − μ₂ = Δ₀ <strong>khi và chỉ khi</strong> Δ₀ nằm NGOÀI KTC 100(1 − α)% hai phía của μ₁ − μ₂. Riêng với H₀: μ₁ = μ₂ (Δ₀ = 0):
  <ul>
    <li>KTC <strong>chứa số 0</strong> (cận dưới âm, cận trên dương) ⇒ 0 là giá trị hợp lý ⇒ không bác bỏ H₀.</li>
    <li>Toàn bộ KTC <strong>dương hẳn</strong> (cận dưới &gt; 0) ⇒ bác bỏ H₀, có bằng chứng μ₁ &gt; μ₂.</li>
    <li>Toàn bộ KTC <strong>âm hẳn</strong> (cận trên &lt; 0) ⇒ bác bỏ H₀, có bằng chứng μ₁ &lt; μ₂.</li>
  </ul>
</li>
<li><strong>KTC một phía ↔ kiểm định một phía:</strong> Cận dưới tin cậy 100(1 − α)% khớp với kiểm định phía phải ở mức α (bác bỏ H₀: μ₁ − μ₂ = Δ₀ theo hướng μ₁ − μ₂ &gt; Δ₀ ⇔ cận dưới lớn hơn hẳn Δ₀).</li>
</ul>
<p><strong>Chọn cỡ mẫu bằng nhau n₁ = n₂ = n (Montgomery, mục 10.1):</strong> Muốn lập KTC 100(1 − α)% hai phía với biên sai số không vượt quá E, giải bất đẳng thức z<sub>α/2</sub> · √((σ₁² + σ₂²)/n) ≤ E ra n. Tương tự, cho kiểm định z một phía ở mức α muốn phát hiện hiệu thật δ = μ₁ − μ₂ với lực kiểm định (power) 1 − β (sai lầm loại II là β):</p>
<div class="formula"><span class="lbl">Cỡ mẫu bằng nhau n₁ = n₂ = n (Montgomery, mục 10.1)</span>Cho KTC với biên sai số E: n = (z<sub>α/2</sub> / E)² · (σ₁² + σ₂²)<br>Cho kiểm định z một phía (lực 1 − β tại hiệu thật δ): n = (z<sub>α</sub> + z<sub>β</sub>)² · (σ₁² + σ₂²) / (δ − Δ₀)²<br>Cho kiểm định hai phía (xấp xỉ): thay z<sub>α</sub> bằng z<sub>α/2</sub> · Luôn LÀM TRÒN LÊN số nguyên</div>
<p>Nhớ kỹ: công thức trên cho cỡ mẫu của <strong>MỖI NHÓM</strong> (n₁ = n và n₂ = n), nên tổng số quan sát cả hai nhóm là 2n.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng giá trị t chỉ vì cuối đề có in nó.</strong> Đề thật MAS291 (PT3 và FE) cực kỳ hay liệt kê liền BỐN giá trị tới hạn ở cuối một câu biết phương sai, ví dụ <code>z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645, t<sub>0.025,43</sub> = 2.017, t<sub>0.05,43</sub> = 1.681</code>. Các số t kia chỉ là mồi nhử! Một khi đề đã cho độ lệch chuẩn tổng thể σ₁, σ₂, LUÔN bỏ qua t và lấy đúng z<sub>α/2</sub> (hai phía) hoặc z<sub>α</sub> (một phía).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm độ rộng (width) với biên sai số E, hoặc đọc sai ký hiệu N(μ, σ²).</strong> Hai lỗi rất dễ mất điểm oan: (1) Đề hỏi <strong>width</strong> của KTC thì BẮT BUỘC nhân 2: W = 2 · z<sub>α/2</sub> · SE; dừng ở z<sub>α/2</sub> · SE mới được một nửa độ rộng. (2) Trong MAS291 và Montgomery, <code>N(μ, 48)</code> nghĩa là phương sai σ² = 48 (KHÔNG phải σ = 48). Bình phương 48 thêm lần nữa sẽ làm SE phình to bất thường.</p></div>

<h3>6. Cây quyết định: chọn đúng phương pháp hai mẫu</h3>
<p>Chương 9 có bốn thủ tục lớn. Trước khi thay số vào bất kỳ công thức nào, chạy nhanh qua 4 tầng kiểm tra này để không bao giờ nhầm bài 9.4 với 9.3, 9.5 hay 9.6:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1: Tham số</span><span class="lz-v">So sánh hai <strong>tỷ lệ</strong> (p₁ − p₂, số đếm X₁/n₁ và X₂/n₂) ⇒ sang <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">bài 9.6</a>. So sánh hai <strong>trung bình</strong> (μ₁ − μ₂) ⇒ xuống Tầng 2.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2: Ghép cặp?</span><span class="lz-v">Cùng một người/đối tượng đo hai lần (trước vs sau, mẫu cặp) ⇒ <strong>kiểm định t mẫu cặp</strong> (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">bài 9.3</a>). Hai mẫu <strong>độc lập</strong> ⇒ xuống Tầng 3.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3: Biết σ₁, σ₂?</span><span class="lz-v"><strong>CÓ</strong> (đề cho độ lệch chuẩn σ₁, σ₂ hoặc phương sai tổng thể σ₁², σ₂²) ⇒ <strong>BÀI NÀY (9.4): kiểm định z &amp; KTC z hai mẫu</strong>, SE = √(σ₁²/n₁ + σ₂²/n₂).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4: Chỉ có s₁, s₂</span><span class="lz-v"><strong>KHÔNG</strong> (chưa biết σ₁, σ₂; chỉ cho s₁, s₂ của mẫu) ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5</a>: t gộp (df = n₁ + n₂ − 2) nếu giả sử phương sai bằng nhau, hoặc t Welch nếu khác nhau.</span></div>
</div>

<h3>✍ Ví dụ tính tay</h3>
<p>Tự bấm máy tính cầm tay qua cả 4 ví dụ dưới đây trước khi nhìn output Python. Độ khó tăng dần: từ thao tác cơ bản thật sạch (Ví dụ 1), tới Δ₀ ≠ 0 trong A/B test web (Ví dụ 2), độ rộng KTC và cỡ mẫu (Ví dụ 3), đến dạng ngang đề FE (Ví dụ 4).</p>

<p><strong>Ví dụ 1 — So sánh hai máy đóng gói (Δ₀ = 0, kiểm định z hai phía, KTC 95% và bẫy cộng SE).</strong> Đề bài: "Hai máy tự động đóng gói túi cà phê 500 g. Khối lượng đóng gói của mỗi máy có phân phối chuẩn với độ lệch chuẩn đã biết σ₁ = 1.5 g (Máy 1) và σ₂ = 2.4 g (Máy 2). Lấy hai mẫu ngẫu nhiên độc lập thu được n₁ = 25, x̄₁ = 501.4 g và n₂ = 36, x̄₂ = 500.2 g. (a) Kiểm định xem hai máy có cùng khối lượng đóng gói trung bình không ở α = 0.05 và α = 0.01 bằng cả giá trị tới hạn lẫn P-value. (b) Lập KTC 95% hai phía cho μ₁ − μ₂ và kiểm chứng tính đối ngẫu."</p>
<p><em>Nhận diện dạng:</em> "hai máy", "độc lập", "độ lệch chuẩn đã biết σ₁, σ₂" ⇒ z hai mẫu (bài 9.4); "cùng trung bình" ("same mean") ⇒ hai phía với Δ₀ = 0.</p>
<ol>
<li>Gán nhãn: 1 = Máy 1, 2 = Máy 2. Tham số: μ₁ − μ₂ (g).</li>
<li>Giả thuyết: H₀: μ₁ − μ₂ = 0; H₁: μ₁ − μ₂ ≠ 0 (hai phía).</li>
<li>Ước lượng điểm: x̄₁ − x̄₂ = 501.4 − 500.2 = 1.2 g.</li>
<li>Hai số hạng phương sai: σ₁²/n₁ = 1.5²/25 = 2.25/25 = 0.09; σ₂²/n₂ = 2.4²/36 = 5.76/36 = 0.16.</li>
<li>Sai số chuẩn: SE = √(0.09 + 0.16) = √0.25 = <strong>0.5 g</strong>.</li>
<li>Thống kê kiểm định: z₀ = (1.2 − 0) / 0.5 = <strong>2.4</strong>.</li>
<li>P-value (hai phía): Φ(2.40) = 0.9918 ⇒ một đuôi = 1 − 0.9918 = 0.0082 ⇒ P = 2 × 0.0082 = <strong>0.0164</strong>.</li>
<li>Quyết định ở α = 0.05: z<sub>0.025</sub> = 1.96; |2.4| &gt; 1.96 (và P = 0.0164 ≤ 0.05) ⇒ <strong>bác bỏ H₀</strong>.</li>
<li>Quyết định ở α = 0.01: z<sub>0.005</sub> = 2.576; |2.4| &lt; 2.576 (và P = 0.0164 &gt; 0.01) ⇒ <strong>không bác bỏ được H₀</strong>.</li>
<li>KTC 95%: 1.2 ± 1.96 × 0.5 = 1.2 ± 0.98 = <strong>(0.22, 2.18) g</strong>. Vì số 0 nằm ngoài khoảng (0.22, 2.18), ta bác bỏ H₀ ở α = 0.05 — khớp chính xác tính đối ngẫu!</li>
</ol>
<p><strong>Kết luận:</strong> Ở mức ý nghĩa α = 0.05, có đủ bằng chứng cho thấy hai máy đóng gói khối lượng trung bình khác nhau (với độ tin cậy 95%, Máy 1 đóng nhiều hơn Máy 2 từ 0.22 g đến 2.18 g). Ở mức chặt hơn α = 0.01 thì bằng chứng chưa đủ. Nhìn thêm bẫy ở dòng cuối Python: nếu cộng thẳng hai SE (0.3 + 0.4 = 0.7), z₀ tụt xuống 1.7143 &lt; 1.96, làm đảo ngược hẳn kết luận ở α = 0.05!</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

Z = NormalDist()

# Ví dụ 1: Hai máy đóng gói cà phê (mục tiêu 500 g)
# Máy 1: n1 = 25, xbar1 = 501.4 g, sigma1 = 1.5 g
# Máy 2: n2 = 36, xbar2 = 500.2 g, sigma2 = 2.4 g
n1, xbar1, sigma1 = 25, 501.4, 1.5
n2, xbar2, sigma2 = 36, 500.2, 2.4
delta0 = 0.0

diff = xbar1 - xbar2
var_diff = (sigma1 ** 2) / n1 + (sigma2 ** 2) / n2
se = sqrt(var_diff)
z0 = (diff - delta0) / se
p_two = 2 * (1 - Z.cdf(abs(z0)))

print("xbar1 - xbar2 =", round(diff, 4))
print("sigma1^2/n1 =", round(sigma1 ** 2 / n1, 4), "| sigma2^2/n2 =", round(sigma2 ** 2 / n2, 4))
print("SE = sqrt(sigma1^2/n1 + sigma2^2/n2) =", round(se, 4))
print("z0 =", round(z0, 4))
print("P-value (hai phía) =", round(p_two, 4))

for alpha in [0.05, 0.01]:
    z_crit = Z.inv_cdf(1 - alpha / 2)
    print("alpha =", alpha, "| z_alpha/2 =", round(z_crit, 4),
          "| bác bỏ (|z0| &gt; z_crit)?", abs(z0) &gt; z_crit,
          "| bác bỏ (P &lt;= alpha)?", p_two &lt;= alpha)

# Khoảng tin cậy 95% (dùng z_0.025 = 1.96 theo bảng và theo Python)
z_025_py = Z.inv_cdf(0.975)
lo_py, hi_py = diff - z_025_py * se, diff + z_025_py * se
lo_tab, hi_tab = diff - 1.96 * se, diff + 1.96 * se
print("KTC 95% (Python):", round(lo_py, 4), "đến", round(hi_py, 4), "| chứa 0?", lo_py &lt;= 0 &lt;= hi_py)
print("KTC 95% (bảng 1.96):", round(lo_tab, 4), "đến", round(hi_tab, 4), "| chứa 0?", lo_tab &lt;= 0 &lt;= hi_tab)

# Bẫy: cộng sai số chuẩn sigma1/sqrt(n1) + sigma2/sqrt(n2) thay vì cộng phương sai
se_sai = sigma1 / sqrt(n1) + sigma2 / sqrt(n2)
z0_sai = diff / se_sai
print("BẪY cộng SE: SE_sai =", round(se_sai, 4), "| z0_sai =", round(z0_sai, 4),
      "| bác bỏ ở 0.05?", abs(z0_sai) &gt; 1.96)</code></pre>
<div class="out">xbar1 - xbar2 = 1.2
sigma1^2/n1 = 0.09 | sigma2^2/n2 = 0.16
SE = sqrt(sigma1^2/n1 + sigma2^2/n2) = 0.5
z0 = 2.4
P-value (hai phía) = 0.0164
alpha = 0.05 | z_alpha/2 = 1.96 | bác bỏ (|z0| &gt; z_crit)? True | bác bỏ (P &lt;= alpha)? True
alpha = 0.01 | z_alpha/2 = 2.5758 | bác bỏ (|z0| &gt; z_crit)? False | bác bỏ (P &lt;= alpha)? False
KTC 95% (Python): 0.22 đến 2.18 | chứa 0? False
KTC 95% (bảng 1.96): 0.22 đến 2.18 | chứa 0? False
BẪY cộng SE: SE_sai = 0.7 | z0_sai = 1.7143 | bác bỏ ở 0.05? False</div>

<p><strong>Ví dụ 2 — So sánh hai phiên bản trang web (A/B test trên cuongthai.com, số giả định, Δ₀ ≠ 0).</strong> Đề bài (số giả định): "Bạn chạy một phép thử A/B trên cuongthai.com để so sánh trang bài học bản cũ (Phiên bản A) với bản mới có cache (Phiên bản B). Từ log nhiều tháng, độ lệch chuẩn thời gian tải trang được biết là σ₁ = 45 ms (Bản A) và σ₂ = 36 ms (Bản B). Lấy hai mẫu độc lập gồm n₁ = 81 lượt truy cập bản A và n₂ = 64 lượt truy cập bản B, thu được x̄₁ = 248 ms và x̄₂ = 231 ms. Vì đổi kiến trúc tốn công bảo trì, nhóm chỉ đưa bản B lên chính thức nếu nó nhanh hơn bản A <strong>quá 10 ms</strong>. (a) Kiểm định ở α = 0.05. (b) Tính cận dưới tin cậy 95% một phía cho μ₁ − μ₂. (c) So sánh với trường hợp kiểm định Δ₀ = 0."</p>
<p><em>Nhận diện dạng:</em> "nhanh hơn quá 10 ms" ⇒ μ_A − μ_B &gt; 10 ⇒ kiểm định phía phải với Δ₀ = 10; n₁ = 81 ≥ 30 và n₂ = 64 ≥ 30 (nhờ CLT dùng tốt ngay cả khi thời gian tải hơi lệch), biết σ₁, σ₂ ⇒ kiểm định z.</p>
<ol>
<li>Gán nhãn: 1 = Phiên bản A (cũ), 2 = Phiên bản B (mới). Tham số: μ₁ − μ₂ (số ms bản B tiết kiệm được).</li>
<li>Giả thuyết: H₀: μ₁ − μ₂ = 10; H₁: μ₁ − μ₂ &gt; 10 (phía phải); α = 0.05.</li>
<li>Ước lượng điểm: x̄₁ − x̄₂ = 248 − 231 = 17.0 ms.</li>
<li>Hai số hạng phương sai: 45²/81 = 2025/81 = 25.0; 36²/64 = 1296/64 = 20.25. Tổng = 45.25.</li>
<li>Sai số chuẩn: SE = √45.25 ≈ <strong>6.7268 ms</strong>.</li>
<li>Thống kê kiểm định (Δ₀ = 10): z₀ = (17.0 − 10.0) / 6.7268 = 7.0 / 6.7268 ≈ <strong>1.0406</strong>.</li>
<li>Cách 1: z<sub>0.05</sub> = 1.645; vì 1.0406 &lt; 1.645 ⇒ <strong>không bác bỏ được H₀</strong>.</li>
<li>Cách 2: P-value = 1 − Φ(1.0406) = <strong>0.1490</strong> (tra bảng tại z = 1.04 ra 1 − 0.8508 = 0.1492 — lệch nhẹ 0.0002 do bảng z làm tròn tới 2 chữ số thập phân). Vì 0.1490 &gt; 0.05 ⇒ <strong>không bác bỏ được H₀</strong>.</li>
<li>Cận dưới tin cậy 95% một phía: 17.0 − 1.645 × 6.7268 = 17.0 − 11.0656 ≈ <strong>5.9344 ms</strong> (Python với z<sub>0.05</sub> = 1.6449 ra 5.9354 ms). Ta tin cậy 95% rằng bản B tiết kiệm ít nhất khoảng 5.94 ms — chưa vượt qua mốc 10 ms, khớp hoàn toàn với kiểm định!</li>
<li>So sánh với Δ₀ = 0 ("bản B có nhanh hơn bản A chút nào không?"): z₀ = 17.0 / 6.7268 = <strong>2.5272</strong>, P = <strong>0.0057</strong> ≤ 0.05 ⇒ bác bỏ H₀!</li>
</ol>
<p><strong>Kết luận:</strong> Bản B ĐÚNG LÀ nhanh hơn bản A có ý nghĩa thống kê (Δ₀ = 0, P = 0.0057), nhưng ở α = 0.05 ta CHƯA đủ bằng chứng để khẳng định nó nhanh hơn <strong>quá 10 ms</strong> (Δ₀ = 10, P = 0.1490). Đặt Δ₀ = 0 cạnh Δ₀ = 10 giúp bạn thấy rõ vì sao kỹ sư phần mềm luôn đặt ngưỡng lợi ích thực tế Δ₀ trước khi quyết định triển khai.</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

Z = NormalDist()

# Ví dụ 2: A/B test tốc độ tải trang trên cuongthai.com (SỐ GIẢ ĐỊNH)
# Phiên bản A (cũ): n1 = 81, xbar1 = 248 ms, sigma1 = 45 ms
# Phiên bản B (mới): n2 = 64, xbar2 = 231 ms, sigma2 = 36 ms
# Muốn kiểm: B nhanh hơn A HƠN 10 ms =&gt; H0: mu1 - mu2 = 10, H1: mu1 - mu2 &gt; 10 (alpha = 0.05)
n1, xbar1, sigma1 = 81, 248.0, 45.0
n2, xbar2, sigma2 = 64, 231.0, 36.0
alpha = 0.05

diff = xbar1 - xbar2
v1 = sigma1 ** 2 / n1
v2 = sigma2 ** 2 / n2
se = sqrt(v1 + v2)
z_alpha = Z.inv_cdf(1 - alpha)

print("xbar1 - xbar2 =", round(diff, 4), "ms")
print("sigma1^2/n1 =", round(v1, 4), "| sigma2^2/n2 =", round(v2, 4), "| tổng =", round(v1 + v2, 4))
print("SE =", round(se, 4), "ms")
print("z_0.05 =", round(z_alpha, 4))

# Trường hợp 1: Delta0 = 10 ms (ngưỡng thực tế cần vượt qua)
z0_d10 = (diff - 10.0) / se
p_d10 = 1 - Z.cdf(z0_d10)
print("Với Delta0 = 10: z0 =", round(z0_d10, 4), "| P-value (phải) =", round(p_d10, 4),
      "| bác bỏ ở 0.05?", p_d10 &lt;= alpha)

# Cận dưới tin cậy 95% một phía cho mu1 - mu2
lcb_py = diff - z_alpha * se
lcb_tab = diff - 1.645 * se
print("Cận dưới KTC 95% một phía (Python):", round(lcb_py, 4), "ms | (bảng 1.645):", round(lcb_tab, 4), "ms")
print("Ngưỡng 10 ms có nằm dưới cận dưới không?", 10.0 &lt; lcb_py)

# So sánh với Delta0 = 0 (chỉ hỏi: B có nhanh hơn A chút nào không?)
z0_d0 = (diff - 0.0) / se
p_d0 = 1 - Z.cdf(z0_d0)
print("Với Delta0 = 0:  z0 =", round(z0_d0, 4), "| P-value (phải) =", round(p_d0, 4),
      "| bác bỏ ở 0.05?", p_d0 &lt;= alpha)</code></pre>
<div class="out">xbar1 - xbar2 = 17.0 ms
sigma1^2/n1 = 25.0 | sigma2^2/n2 = 20.25 | tổng = 45.25
SE = 6.7268 ms
z_0.05 = 1.6449
Với Delta0 = 10: z0 = 1.0406 | P-value (phải) = 0.149 | bác bỏ ở 0.05? False
Cận dưới KTC 95% một phía (Python): 5.9354 ms | (bảng 1.645): 5.9344 ms
Ngưỡng 10 ms có nằm dưới cận dưới không? False
Với Delta0 = 0:  z0 = 2.5272 | P-value (phải) = 0.0057 | bác bỏ ở 0.05? True</div>

<p><strong>Ví dụ 3 — KTC 95%, độ rộng (width) KTC 99%, đối ngẫu và cỡ mẫu cho E.</strong> Đề bài: "Tuổi thọ pin cảm biến IoT của hai hãng có phân phối chuẩn với độ lệch chuẩn đã biết σ₁ = 12 giờ và σ₂ = 15 giờ. Hai mẫu độc lập cho n₁ = 30, x̄₁ = 420.5 giờ và n₂ = 40, x̄₂ = 411.0 giờ. (a) Lập KTC 95% hai phía cho μ₁ − μ₂ (dùng z<sub>0.025</sub> = 1.96). (b) Tính <strong>độ rộng</strong> của KTC 99% (dùng z<sub>0.005</sub> = 2.576). (c) Dựa vào KTC 95%, kết luận gì ở α = 0.05 (hai phía) cho H₀: μ₁ − μ₂ = 0 và H₀: μ₁ − μ₂ = 5? (d) Cần cỡ mẫu bằng nhau n₁ = n₂ = n tối thiểu bao nhiêu để biên sai số KTC 95% không quá E = 4.0 giờ?"</p>
<p><em>Nhận diện dạng:</em> biết σ₁, σ₂ ⇒ KTC z; "độ rộng" ("width") ⇒ 2 · z<sub>α/2</sub> · SE; "biên sai số không quá E" ⇒ công thức cỡ mẫu n₁ = n₂ = n, làm tròn LÊN.</p>
<ol>
<li>Ước lượng điểm: x̄₁ − x̄₂ = 420.5 − 411.0 = 9.5 giờ.</li>
<li>SE = √(12²/30 + 15²/40) = √(144/30 + 225/40) = √(4.8 + 5.625) = √10.425 ≈ <strong>3.2288 giờ</strong>.</li>
<li>(a) Biên sai số (95%): E = 1.96 × 3.2288 = 6.3284 giờ ⇒ KTC 95%: 9.5 ± 6.3284 = <strong>(3.1716, 15.8284) giờ</strong> (Python dùng z chính xác ra (3.1717, 15.8283)).</li>
<li>(b) Độ rộng KTC 99%: W = 2 × 2.576 × 3.2288 = <strong>16.6347 giờ</strong> (Python dùng z<sub>0.005</sub> = 2.5758 ra 16.6336). ĐỪNG dừng ở 8.3173 — đó mới là một nửa độ rộng (biên sai số E)!</li>
<li>(c) Đối ngẫu với KTC 95% (3.1716, 15.8284): Δ₀ = 0 nằm NGOÀI ⇒ <strong>bác bỏ</strong> H₀: μ₁ = μ₂ (z₀ = 2.9423, P = 0.0033). Δ₀ = 5 nằm TRONG ⇒ <strong>không bác bỏ được</strong> H₀: μ₁ − μ₂ = 5 (z₀ = 1.3937, P = 0.1634).</li>
<li>(d) Cỡ mẫu: n = (1.96 / 4.0)² × (12² + 15²) = 0.2401 × (144 + 225) = 0.2401 × 369 = 88.5969 ⇒ làm tròn LÊN: <strong>n = 89</strong> viên pin mỗi hãng (tổng 178 viên).</li>
</ol>
<p><strong>Kết luận:</strong> Pin Hãng 1 bền hơn Hãng 2 ước tính từ 3.17 đến 15.83 giờ (KTC 95%). Chỉ cần một KTC là trả lời ngay được MỌI kiểm định hai phía cho Δ₀ mà không phải tính lại z₀.</p>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import NormalDist

Z = NormalDist()

# Ví dụ 3: So sánh tuổi thọ hai hãng pin cảm biến IoT (giờ)
# Hãng 1: n1 = 30, xbar1 = 420.5, sigma1 = 12
# Hãng 2: n2 = 40, xbar2 = 411.0, sigma2 = 15
n1, xbar1, sigma1 = 30, 420.5, 12.0
n2, xbar2, sigma2 = 40, 411.0, 15.0

diff = xbar1 - xbar2
v1 = sigma1 ** 2 / n1
v2 = sigma2 ** 2 / n2
se = sqrt(v1 + v2)

print("xbar1 - xbar2 =", round(diff, 4))
print("sigma1^2/n1 =", round(v1, 4), "| sigma2^2/n2 =", round(v2, 4), "| tổng =", round(v1 + v2, 4))
print("SE =", round(se, 4))

# (a) KTC 95% hai phía
z95_tab, z95_py = 1.96, Z.inv_cdf(0.975)
me95_tab = z95_tab * se
me95_py = z95_py * se
print("Biên sai số E (95%, bảng 1.96) =", round(me95_tab, 4))
print("KTC 95% (bảng 1.96): (", round(diff - me95_tab, 4), ",", round(diff + me95_tab, 4), ")")
print("KTC 95% (Python):    (", round(diff - me95_py, 4), ",", round(diff + me95_py, 4), ")")

# (b) Độ rộng (width) của KTC 99%
z99_tab, z99_py = 2.576, Z.inv_cdf(0.995)
w99_tab = 2 * z99_tab * se
w99_py = 2 * z99_py * se
print("Độ rộng KTC 99% (bảng 2.576) = 2 * 2.576 * SE =", round(w99_tab, 4))
print("Độ rộng KTC 99% (Python)     = 2 * z_0.005 * SE =", round(w99_py, 4))
print("BẪY quên nhân 2 (chỉ tính biên sai số E_99) =", round(z99_tab * se, 4))

# (c) Đối ngẫu KTC 95% với kiểm định hai phía ở alpha = 0.05
lo, hi = diff - me95_py, diff + me95_py
for d0 in [0.0, 5.0]:
    z0 = (diff - d0) / se
    p = 2 * (1 - Z.cdf(abs(z0)))
    print("Delta0 =", d0, "| nằm trong KTC 95%?", lo &lt;= d0 &lt;= hi,
          "| z0 =", round(z0, 4), "| P hai phía =", round(p, 4),
          "| bác bỏ?", p &lt;= 0.05)

# (d) Cỡ mẫu n1 = n2 = n để biên sai số KTC 95% &lt;= E = 4.0 giờ
E = 4.0
n_raw_tab = (z95_tab / E) ** 2 * (sigma1 ** 2 + sigma2 ** 2)
n_raw_py = (z95_py / E) ** 2 * (sigma1 ** 2 + sigma2 ** 2)
print("Cỡ mẫu mỗi nhóm (bảng 1.96):", round(n_raw_tab, 4), "-&gt; làm tròn lên:", ceil(n_raw_tab))
print("Cỡ mẫu mỗi nhóm (Python):   ", round(n_raw_py, 4), "-&gt; làm tròn lên:", ceil(n_raw_py))</code></pre>
<div class="out">xbar1 - xbar2 = 9.5
sigma1^2/n1 = 4.8 | sigma2^2/n2 = 5.625 | tổng = 10.425
SE = 3.2288
Biên sai số E (95%, bảng 1.96) = 6.3284
KTC 95% (bảng 1.96): ( 3.1716 , 15.8284 )
KTC 95% (Python):    ( 3.1717 , 15.8283 )
Độ rộng KTC 99% (bảng 2.576) = 2 * 2.576 * SE = 16.6347
Độ rộng KTC 99% (Python)     = 2 * z_0.005 * SE = 16.6336
BẪY quên nhân 2 (chỉ tính biên sai số E_99) = 8.3173
Delta0 = 0.0 | nằm trong KTC 95%? False | z0 = 2.9423 | P hai phía = 0.0033 | bác bỏ? True
Delta0 = 5.0 | nằm trong KTC 95%? True | z0 = 1.3937 | P hai phía = 0.1634 | bác bỏ? False
Cỡ mẫu mỗi nhóm (bảng 1.96): 88.5969 -&gt; làm tròn lên: 89
Cỡ mẫu mỗi nhóm (Python):    88.5936 -&gt; làm tròn lên: 89</div>

<p><strong>Ví dụ 4 — Ngang đề FE: xác suất P(X̄₁ − X̄₂ &gt; c) với ký hiệu N(μ, σ²), và cỡ mẫu cho lực kiểm định.</strong> Đề bài: "(a) Gọi X̄₁ là trung bình mẫu của n₁ = 16 quan sát độc lập từ N(μ, 48), và X̄₂ là trung bình mẫu của n₂ = 25 quan sát độc lập từ N(μ, 25) (cùng trung bình μ, hai mẫu độc lập). Tính P(X̄₁ − X̄₂ &gt; 3.6). (b) Với hai hãng pin ở Ví dụ 3 (σ₁ = 12, σ₂ = 15), ta muốn kiểm định H₀: μ₁ − μ₂ = 0 với H₁: μ₁ − μ₂ &gt; 0 ở α = 0.05 và phát hiện chênh lệch thật δ = 5 giờ với lực tối thiểu 0.90 (β = 0.10). Tìm cỡ mẫu bằng nhau n₁ = n₂ = n nhỏ nhất."</p>
<p><em>Nhận diện dạng:</em> Phần (a) dùng ký hiệu N(μ, σ²) của Montgomery nên 48 và 25 ĐÃ LÀ phương sai — KHÔNG bình phương lại! Phần (b) dùng công thức cỡ mẫu một phía cho lực kiểm định, làm tròn LÊN.</p>
<ol>
<li>Phần (a): E(X̄₁ − X̄₂) = μ − μ = 0.</li>
<li>V(X̄₁ − X̄₂) = σ₁²/n₁ + σ₂²/n₂ = 48/16 + 25/25 = 3 + 1 = 4 ⇒ SE = √4 = <strong>2.0</strong>.</li>
<li>z = (3.6 − 0) / 2.0 = <strong>1.8</strong>.</li>
<li>P(X̄₁ − X̄₂ &gt; 3.6) = P(Z &gt; 1.8) = 1 − Φ(1.8) = 1 − 0.9641 = <strong>0.0359</strong>.</li>
<li>Phần (b): z<sub>0.05</sub> = 1.645, z<sub>0.10</sub> = 1.282, Δ₀ = 0, δ = 5.</li>
<li>n = (1.645 + 1.282)² × (12² + 15²) / 5² = 2.927² × 369 / 25 = 8.5673 × 14.76 = 126.4538 (Python dùng z chính xác ra 126.4024).</li>
<li>Làm tròn LÊN: <strong>n = 127</strong> viên mỗi hãng (kiểm lại: n = 126 chỉ đạt lực 0.8992 &lt; 0.90; n = 127 đạt lực 0.9012 ≥ 0.90).</li>
</ol>
<p><strong>Kết luận:</strong> Phần (a) bằng <strong>0.0359</strong> (đọc nhầm 48 và 25 là σ rồi bình phương sẽ ra con số sai thảm hại 0.3909!). Phần (b) cần tối thiểu <strong>127</strong> quan sát mỗi nhóm.</p>
<pre><code class="language-python">from math import sqrt, ceil
from statistics import NormalDist

Z = NormalDist()

# Ví dụ 4 (ngang đề FE):
# Phần (a): X1 ~ N(mu, 48) với n1 = 16; X2 ~ N(mu, 25) với n2 = 25 (cùng trung bình mu, độc lập).
# LƯU Ý KÝ HIỆU: N(mu, sigma^2) nên sigma1^2 = 48 và sigma2^2 = 25!
# Tính P(Xbar1 - Xbar2 &gt; 3.6)
var1, n1 = 48.0, 16
var2, n2 = 25.0, 25
var_diff = var1 / n1 + var2 / n2
se = sqrt(var_diff)
z = (3.6 - 0.0) / se
p = 1 - Z.cdf(z)

print("Phần (a): X1 ~ N(mu, 48), n1 = 16; X2 ~ N(mu, 25), n2 = 25")
print("V(Xbar1 - Xbar2) = 48/16 + 25/25 =", var_diff, "| SE =", round(se, 4))
print("z = (3.6 - 0) / 2 =", round(z, 4))
print("P(Xbar1 - Xbar2 &gt; 3.6) = 1 - Phi(1.8) =", round(p, 4))

# Các bẫy hay gặp ở dạng này:
se_nham_sigma = sqrt((48.0 ** 2) / 16 + (25.0 ** 2) / 25)
z_nham_sigma = 3.6 / se_nham_sigma
print("BẪY đọc nhầm 48, 25 là sigma (rồi bình phương): SE =", round(se_nham_sigma, 4),
      "| z =", round(z_nham_sigma, 4), "| P =", round(1 - Z.cdf(z_nham_sigma), 4))
se_tru = sqrt(48.0 / 16 - 25.0 / 25)
z_tru = 3.6 / se_tru
print("BẪY trừ phương sai: SE =", round(se_tru, 4), "| z =", round(z_tru, 4),
      "| P =", round(1 - Z.cdf(z_tru), 4))

# Phần (b): Cỡ mẫu n1 = n2 = n cho kiểm định một phía (alpha = 0.05, lực 0.90 =&gt; beta = 0.10)
# sigma1 = 12, sigma2 = 15, Delta0 = 0, muốn phát hiện chênh lệch thật delta = 5
sigma1, sigma2, delta = 12.0, 15.0, 5.0
za_py, zb_py = Z.inv_cdf(0.95), Z.inv_cdf(0.90)
za_tab, zb_tab = 1.645, 1.282
n_py = (za_py + zb_py) ** 2 * (sigma1 ** 2 + sigma2 ** 2) / (delta ** 2)
n_tab = (za_tab + zb_tab) ** 2 * (sigma1 ** 2 + sigma2 ** 2) / (delta ** 2)
print("Phần (b): sigma1 = 12, sigma2 = 15, delta = 5, alpha = 0.05 (một phía), beta = 0.10")
print("n (Python) =", round(n_py, 4), "-&gt; làm tròn lên:", ceil(n_py))
print("n (bảng 1.645, 1.282) =", round(n_tab, 4), "-&gt; làm tròn lên:", ceil(n_tab))
# Kiểm lực thật tại n = 126 và n = 127
for n_try in [126, 127]:
    se_try = sqrt((sigma1 ** 2 + sigma2 ** 2) / n_try)
    beta_try = Z.cdf(za_py - delta / se_try)
    print("  n =", n_try, "| beta =", round(beta_try, 4), "| lực 1 - beta =", round(1 - beta_try, 4))</code></pre>
<div class="out">Phần (a): X1 ~ N(mu, 48), n1 = 16; X2 ~ N(mu, 25), n2 = 25
V(Xbar1 - Xbar2) = 48/16 + 25/25 = 4.0 | SE = 2.0
z = (3.6 - 0) / 2 = 1.8
P(Xbar1 - Xbar2 &gt; 3.6) = 1 - Phi(1.8) = 0.0359
BẪY đọc nhầm 48, 25 là sigma (rồi bình phương): SE = 13.0 | z = 0.2769 | P = 0.3909
BẪY trừ phương sai: SE = 1.4142 | z = 2.5456 | P = 0.0055
Phần (b): sigma1 = 12, sigma2 = 15, delta = 5, alpha = 0.05 (một phía), beta = 0.10
n (Python) = 126.4024 -&gt; làm tròn lên: 127
n (bảng 1.645, 1.282) = 126.4538 -&gt; làm tròn lên: 127
  n = 126 | beta = 0.1008 | lực 1 - beta = 0.8992
  n = 127 | beta = 0.0988 | lực 1 - beta = 0.9012</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu chương trình dưới đây thành tệp <code>05-mo-phong-se-bay.py</code> rồi mở terminal chạy <code>python3 05-mo-phong-se-bay.py</code> (Mac/Linux) hoặc <code>py 05-mo-phong-se-bay.py</code> (Windows) — chỉ dùng thư viện chuẩn Python 3, không phải cài thêm gì. Mô phỏng Monte Carlo này rút 40,000 cặp mẫu độc lập để bạn TẬN MẮT THẤY: (1) độ lệch chuẩn mô phỏng của X̄₁ − X̄₂ khớp khít √(σ₁²/n₁ + σ₂²/n₂) và loại sạch cả ba công thức sai, (2) KTC 95% dùng SE đúng phủ đúng ~95%, trong khi cộng thẳng SE phình lên ~99.5% còn trừ phương sai sập xuống ~38%, (3) histogram của z₀ ra đúng hình chuông chuẩn tắc, và (4) ngay cả khi hai tổng thể lệch phải mạnh (phân phối mũ), n₁ = 40 và n₂ = 50 vẫn phủ ~95% nhờ CLT.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, stdev, NormalDist

Z = NormalDist()
random.seed(29109)

# Mô phỏng 1: Kiểm chứng phân phối của Xbar1 - Xbar2 và so sánh SE đúng vs các công thức BẪY
mu1, sigma1, n1 = 100.0, 12.0, 16
mu2, sigma2, n2 = 95.0, 16.0, 25
true_diff = mu1 - mu2
se_true = sqrt(sigma1 ** 2 / n1 + sigma2 ** 2 / n2)

# Ba công thức SAI hay gặp:
se_add_se = sigma1 / sqrt(n1) + sigma2 / sqrt(n2)          # Bẫy 1: cộng thẳng SE (cộng sigma/sqrt(n))
se_no_sq = sqrt(sigma1 / n1 + sigma2 / n2)                 # Bẫy 2: quên bình phương sigma
se_sub_var = sqrt(abs(sigma1 ** 2 / n1 - sigma2 ** 2 / n2)) # Bẫy 3: trừ hai phương sai

N = 40000
diffs = []
z_vals = []
cov_true = 0
cov_add_se = 0
cov_sub_var = 0
z_025 = Z.inv_cdf(0.975)

for _ in range(N):
    # Trung bình mẫu của n1, n2 quan sát chuẩn độc lập ~ N(mu_i, sigma_i / sqrt(n_i))
    xb1 = random.gauss(mu1, sigma1 / sqrt(n1))
    xb2 = random.gauss(mu2, sigma2 / sqrt(n2))
    d = xb1 - xb2
    diffs.append(d)
    z_vals.append((d - true_diff) / se_true)
    if d - z_025 * se_true &lt;= true_diff &lt;= d + z_025 * se_true:
        cov_true += 1
    if d - z_025 * se_add_se &lt;= true_diff &lt;= d + z_025 * se_add_se:
        cov_add_se += 1
    if d - z_025 * se_sub_var &lt;= true_diff &lt;= d + z_025 * se_sub_var:
        cov_sub_var += 1

print("Số lần mô phỏng:", N, "| hiệu thật mu1 - mu2 =", true_diff)
print("Trung bình mô phỏng của (Xbar1 - Xbar2) =", round(mean(diffs), 4))
print("Độ lệch chuẩn MÔ PHỎNG                  =", round(stdev(diffs), 4))
print("SE ĐÚNG    sqrt(s1^2/n1 + s2^2/n2)      =", round(se_true, 4))
print("SE BẪY 1   s1/sqrt(n1) + s2/sqrt(n2)    =", round(se_add_se, 4), "(quá lớn!)")
print("SE BẪY 2   sqrt(s1/n1 + s2/n2)          =", round(se_no_sq, 4), "(quên bình phương!)")
print("SE BẪY 3   sqrt(|s1^2/n1 - s2^2/n2|)    =", round(se_sub_var, 4), "(trừ phương sai!)")
print("Tỉ lệ KTC 95% chứa mu1 - mu2 (ĐÚNG)     =", round(cov_true / N, 4), "(mục tiêu 0.95)")
print("Tỉ lệ chứa khi dùng BẪY 1 (cộng SE)     =", round(cov_add_se / N, 4), "(rộng thừa)")
print("Tỉ lệ chứa khi dùng BẪY 3 (trừ var)     =", round(cov_sub_var / N, 4), "(hẹp thiếu)")

# Biểu đồ histogram bằng ký tự của z0 (khi H0 đúng): thấy hình chuông chuẩn tắc N(0, 1)
print("Phân bố của z0 = (Xbar1 - Xbar2 - (mu1 - mu2)) / SE:")
bins = [(-3.5, -2.5), (-2.5, -1.5), (-1.5, -0.5), (-0.5, 0.5), (0.5, 1.5), (1.5, 2.5), (2.5, 3.5)]
for lo, hi in bins:
    c = sum(1 for v in z_vals if lo &lt;= v &lt; hi)
    bar = "#" * int(round(c / N * 60))
    print(f"[{lo:4.1f}, {hi:4.1f}) : {c / N:6.4f} {bar}")

# Mô phỏng 2 (CLT): Hai tổng thể LỆCH PHẢI (phân phối mũ), n1 = 40, n2 = 50
# Exp(lambda): mu = 1/lambda, sigma = 1/lambda
lam1, lam2 = 1 / 20.0, 1 / 15.0  # mu1 = 20, sigma1 = 20; mu2 = 15, sigma2 = 15
n1_c, n2_c = 40, 50
se_clt = sqrt(20.0 ** 2 / n1_c + 15.0 ** 2 / n2_c)
M = 10000
cov_clt = 0
diffs_clt = []
for _ in range(M):
    xb1 = sum(random.expovariate(lam1) for _ in range(n1_c)) / n1_c
    xb2 = sum(random.expovariate(lam2) for _ in range(n2_c)) / n2_c
    d = xb1 - xb2
    diffs_clt.append(d)
    if d - z_025 * se_clt &lt;= 5.0 &lt;= d + z_025 * se_clt:
        cov_clt += 1
print("CLT (hai tổng thể phân phối MŨ, n1=40, n2=50):")
print("  Hiệu thật = 5.0 | trung bình mô phỏng =", round(mean(diffs_clt), 4))
print("  SE lý thuyết =", round(se_clt, 4), "| SD mô phỏng =", round(stdev(diffs_clt), 4))
print("  Tỉ lệ KTC 95% chứa 5.0 =", round(cov_clt / M, 4))</code></pre>
<div class="out">Số lần mô phỏng: 40000 | hiệu thật mu1 - mu2 = 5.0
Trung bình mô phỏng của (Xbar1 - Xbar2) = 5.0627
Độ lệch chuẩn MÔ PHỎNG                  = 4.3636
SE ĐÚNG    sqrt(s1^2/n1 + s2^2/n2)      = 4.3863
SE BẪY 1   s1/sqrt(n1) + s2/sqrt(n2)    = 6.2 (quá lớn!)
SE BẪY 2   sqrt(s1/n1 + s2/n2)          = 1.179 (quên bình phương!)
SE BẪY 3   sqrt(|s1^2/n1 - s2^2/n2|)    = 1.1136 (trừ phương sai!)
Tỉ lệ KTC 95% chứa mu1 - mu2 (ĐÚNG)     = 0.9504 (mục tiêu 0.95)
Tỉ lệ chứa khi dùng BẪY 1 (cộng SE)     = 0.995 (rộng thừa)
Tỉ lệ chứa khi dùng BẪY 3 (trừ var)     = 0.3809 (hẹp thiếu)
Phân bố của z0 = (Xbar1 - Xbar2 - (mu1 - mu2)) / SE:
[-3.5, -2.5) : 0.0058 
[-2.5, -1.5) : 0.0579 ###
[-1.5, -0.5) : 0.2404 ##############
[-0.5,  0.5) : 0.3826 #######################
[ 0.5,  1.5) : 0.2444 ###############
[ 1.5,  2.5) : 0.0630 ####
[ 2.5,  3.5) : 0.0054 
CLT (hai tổng thể phân phối MŨ, n1=40, n2=50):
  Hiệu thật = 5.0 | trung bình mô phỏng = 4.9306
  SE lý thuyết = 3.8079 | SD mô phỏng = 3.7704
  Tỉ lệ KTC 95% chứa 5.0 = 0.9514</div>
<p>Nhìn kết quả trên: độ lệch chuẩn mô phỏng (4.3636) bám sát √(σ₁²/n₁ + σ₂²/n₂) = 4.3863, và KTC 95% phủ đúng 95.04% số lần. Ngay cả khi cả hai tổng thể đều là phân phối mũ lệch phải mạnh (như thời gian chờ), với n₁ = 40 và n₂ = 50 tỉ lệ phủ vẫn đạt 95.14%!</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p><strong>(a) Các dạng câu của phần này trong PT3 và FE gần đây</strong> (mỗi kỳ đổi số):</p>
<ul>
<li><strong>Đặt H₀, H₁ và tính z₀:</strong> hai tổng thể chuẩn đã biết σ₁, σ₂ (ví dụ tốc độ cháy hai loại nhiên liệu, hay hai máy sản xuất). Phương án nhiễu hay đặt dấu ≠ vào H₀, chọn nhầm một phía thay vì hai phía, hoặc tính z₀ bằng công thức SE sai.</li>
<li><strong>Tính P-value cho kiểm định hai trung bình biết σ₁, σ₂:</strong> cho n₁, x̄₁, σ₁ và n₂, x̄₂, σ₂, kiểm xem hai nhóm có cùng trung bình không. Phương án nhiễu quên nhân 2 cho hai phía hoặc lấy nhầm 1 − P.</li>
<li><strong>Lập KTC 95% (hoặc 90%/99%) hai phía cho μ₁ − μ₂:</strong> đề hay cố tình cho KÈM cả giá trị z lẫn giá trị t để kiểm xem bạn có nhận ra "biết σ₁, σ₂ ⇒ dùng z" không.</li>
<li><strong>Tính ĐỘ RỘNG (width) của KTC cho μ₁ − μ₂:</strong> hỏi thẳng 2 · z<sub>α/2</sub> · SE; phương án nhiễu cho đúng một nửa (biên sai số E) hoặc dùng nhầm z<sub>α</sub> thay vì z<sub>α/2</sub>.</li>
<li><strong>Tính trực tiếp xác suất P(X̄₁ − X̄₂ &gt; c):</strong> cho X₁ ~ N(μ, σ₁²) và X₂ ~ N(μ, σ₂²), kiểm đồng thời quy tắc cộng phương sai và đọc đúng tham số thứ hai là σ² chứ không phải σ.</li>
<li><strong>Kiểm định với Δ₀ ≠ 0:</strong> "vượt quá 5 đơn vị" — phương án nhiễu quên trừ Δ₀ hoặc cộng nhầm dấu.</li>
</ul>
<p><strong>(b) Sáu câu trắc nghiệm kiểu đề thật</strong> (số mới của bài này, mọi đáp án và phương án nhiễu đã kiểm bằng chương trình 07 bên dưới):</p>
<p><strong>Câu 1.</strong> Hai dây chuyền cắt trục thép có chiều dài phân phối chuẩn với độ lệch chuẩn đã biết σ₁ = 3.0 mm và σ₂ = 4.0 mm. Hai mẫu ngẫu nhiên n₁ = 25 và n₂ = 16 cho x̄₁ = 62.4 mm và x̄₂ = 60.6 mm. Nêu H₀, H₁ và tính z₀ để kiểm định xem hai dây chuyền có cùng chiều dài trung bình không. (A) H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0, z₀ = 1.5435 &nbsp; (B) H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0, z₀ = 1.1250 &nbsp; (C) H₀: μ₁ − μ₂ ≠ 0, H₁: μ₁ − μ₂ = 0, z₀ = 1.5435 &nbsp; (D) H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0, z₀ = 2.9592.</p>
<p><em>Đáp án: A.</em> "Cùng trung bình" ⇒ H₀: μ₁ − μ₂ = 0, H₁: μ₁ − μ₂ ≠ 0. SE = √(3²/25 + 4²/16) = √(0.36 + 1.0) = √1.36 ≈ 1.1662; z₀ = (62.4 − 60.6) / 1.1662 = <strong>1.5435</strong>. <em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> B cộng thẳng SE (3/5 + 4/4 = 1.6 ⇒ 1.8/1.6 = 1.1250); C đặt dấu ≠ vào H₀ (H₀ bắt buộc chứa dấu =); D quên bình phương σ₁ và σ₂ bên trong căn (√(3/25 + 4/16) ⇒ z₀ = 2.9592).</p>

<p><strong>Câu 2.</strong> Hai phương pháp học được thử trên hai nhóm độc lập có điểm phân phối chuẩn với σ₁ = 6.0 và σ₂ = 8.0 đã biết. Mẫu n₁ = 36 và n₂ = 64 cho x̄₁ = 78.5 và x̄₂ = 75.7. P-value khi kiểm định hai phương pháp có cùng điểm trung bình là bao nhiêu? (A) 0.0239 &nbsp; (B) 0.0477 &nbsp; (C) 0.1615 &nbsp; (D) 0.9761.</p>
<p><em>Đáp án: B.</em> Kiểm định hai phía (Δ₀ = 0). SE = √(36/36 + 64/64) = √2 ≈ 1.4142; z₀ = 2.8 / 1.4142 ≈ 1.9799. Một đuôi = 1 − Φ(1.9799) = 0.0239; hai phía P = 2 × 0.0239 = <strong>0.0477</strong> (tra bảng tại z = 1.98 ra 0.0478 — phương án gần nhất vẫn là B). <em>Vì sao phương án nhiễu sai:</em> A quên nhân 2 (chỉ một đuôi); C cộng thẳng SE (6/6 + 8/8 = 2 ⇒ z = 1.4 ⇒ P = 0.1615); D đọc nhầm đuôi trái Φ(1.98) = 0.9761.</p>

<p><strong>Câu 3.</strong> Hai máy chiết rót có độ lệch chuẩn đã biết σ₁ = 0.24 L và σ₂ = 0.30 L. Hai mẫu ngẫu nhiên n₁ = 36 và n₂ = 25 cho x̄₁ = 250.8 L và x̄₂ = 250.3 L. Lập KTC 95% hai phía cho μ₁ − μ₂. Cho z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645, t<sub>0.025,59</sub> = 2.001. (A) (0.3814, 0.6186) &nbsp; (B) (0.3557, 0.6443) &nbsp; (C) (0.3587, 0.6413) &nbsp; (D) (0.3040, 0.6960).</p>
<p><em>Đáp án: C.</em> Biết σ₁, σ₂ ⇒ bỏ qua t<sub>0.025,59</sub>, dùng z<sub>0.025</sub> = 1.96! SE = √(0.24²/36 + 0.30²/25) = √(0.0016 + 0.0036) = √0.0052 ≈ 0.072111. Biên sai số = 1.96 × 0.072111 = 0.1413. KTC = 0.5 ± 0.1413 = <strong>(0.3587, 0.6413)</strong>. <em>Vì sao phương án nhiễu sai:</em> A dùng nhầm z<sub>0.05</sub> = 1.645 (quên chia đôi α); B dính bẫy dùng mồi nhử t<sub>0.025,59</sub> = 2.001; D cộng thẳng SE (0.24/6 + 0.30/5 = 0.10).</p>

<p><strong>Câu 4.</strong> Hai tổng thể chuẩn có độ lệch chuẩn đã biết σ₁ = 0.6 và σ₂ = 0.8. Hai mẫu độc lập cho n₁ = 16, x̄₁ = 4.5 và n₂ = 25, x̄₂ = 4.1. <strong>Độ rộng (width)</strong> của KTC 95% hai phía cho μ₁ − μ₂ là bao nhiêu? Cho z<sub>0.025</sub> = 1.96, z<sub>0.05</sub> = 1.645. (A) 0.4299 &nbsp; (B) 0.7216 &nbsp; (C) 1.2152 &nbsp; (D) 0.8597.</p>
<p><em>Đáp án: D.</em> SE = √(0.36/16 + 0.64/25) = √(0.0225 + 0.0256) = √0.0481 ≈ 0.219317. Độ rộng = 2 × 1.96 × 0.219317 = <strong>0.8597</strong>. (Chú ý không cần đụng tới x̄₁, x̄₂!) <em>Vì sao phương án nhiễu sai:</em> A chỉ tính biên sai số E = 0.4299 (quên nhân 2); B dùng nhầm z<sub>0.05</sub> = 1.645; C cộng thẳng SE (0.6/4 + 0.8/5 = 0.31).</p>

<p><strong>Câu 5.</strong> Một kỹ sư muốn chứng minh hợp kim mới (nhóm 1) có độ cứng trung bình cao hơn hợp kim cũ (nhóm 2) <strong>quá 5 đơn vị</strong>, ở α = 0.05. Biết σ₁ = 4.0, σ₂ = 3.0; hai mẫu độc lập cho n₁ = 20, x̄₁ = 88.2 và n₂ = 20, x̄₂ = 80.7. Tìm z₀ và kết luận. (A) z₀ = 6.7082, bác bỏ H₀ &nbsp; (B) z₀ = 2.2361, bác bỏ H₀ &nbsp; (C) z₀ = 1.5972, không bác bỏ H₀ &nbsp; (D) z₀ = 11.1803, bác bỏ H₀.</p>
<p><em>Đáp án: B.</em> H₀: μ₁ − μ₂ = 5, H₁: μ₁ − μ₂ &gt; 5 (phía phải, z<sub>0.05</sub> = 1.645). SE = √(16/20 + 9/20) = √(25/20) = √1.25 ≈ 1.1180. z₀ = (88.2 − 80.7 − 5) / 1.1180 = 2.5 / 1.1180 = <strong>2.2361</strong> &gt; 1.645 (P = 0.0127 &lt; 0.05) ⇒ bác bỏ H₀. <em>Vì sao phương án nhiễu sai:</em> A quên trừ Δ₀ = 5; D cộng nhầm +5 thay vì trừ 5; C cộng thẳng SE (4/√20 + 3/√20 = 7/√20 ⇒ z₀ = 1.5972 &lt; 1.645, đảo ngược kết luận!).</p>

<p><strong>Câu 6.</strong> Gọi X̄₁ là trung bình của n₁ = 10 quan sát độc lập từ N(μ, 40) và X̄₂ là trung bình của n₂ = 16 quan sát độc lập từ N(μ, 80) (cùng trung bình μ, hai mẫu độc lập). Tính P(X̄₁ − X̄₂ &gt; 6). (A) 0.9772 &nbsp; (B) 0.3999 &nbsp; (C) 0.0228 &nbsp; (D) 0.0000.</p>
<p><em>Đáp án: C.</em> N(μ, σ²) nghĩa là σ₁² = 40 và σ₂² = 80. V(X̄₁ − X̄₂) = 40/10 + 80/16 = 4 + 5 = 9 ⇒ SE = √9 = 3. z = (6 − 0) / 3 = 2.0 ⇒ P(Z &gt; 2.0) = 1 − Φ(2.0) = <strong>0.0228</strong>. <em>Vì sao phương án nhiễu sai:</em> A lấy nhầm đuôi trái Φ(2.0) = 0.9772; B đọc nhầm 40 và 80 là σ rồi bình phương lại (SE = 23.6643 ⇒ P = 0.3999); D trừ hai phương sai (|4 − 5| = 1 ⇒ z = 6 ⇒ P ≈ 0).</p>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist
from tk import t_ppf

Z = NormalDist()

# Câu 1: Hai dây chuyền sản xuất trục thép (mm), biết sigma1 = 3.0, sigma2 = 4.0
# n1 = 25, xbar1 = 62.4; n2 = 16, xbar2 = 60.6. Kiểm định H0: mu1 = mu2 vs H1: mu1 != mu2, alpha = 0.05
se1 = sqrt(3.0 ** 2 / 25 + 4.0 ** 2 / 16)
z1 = (62.4 - 60.6) / se1
print("Câu 1: SE =", round(se1, 4), "| z0 =", round(z1, 4))
print("  nhiễu cộng SE (3/5 + 4/4 = 1.6): z0 =", round((62.4 - 60.6) / (3.0 / 5 + 4.0 / 4), 4))
print("  nhiễu quên bình phương sigma: z0 =", round((62.4 - 60.6) / sqrt(3.0 / 25 + 4.0 / 16), 4))
print("  nhiễu trừ phương sai: z0 =", round((62.4 - 60.6) / sqrt(abs(3.0 ** 2 / 25 - 4.0 ** 2 / 16)), 4))

# Câu 2: Hai nhóm sinh viên học bằng hai phương pháp, biết sigma1 = 6.0, sigma2 = 8.0
# n1 = 36, xbar1 = 78.5; n2 = 64, xbar2 = 75.7. Kiểm định hai phía mu1 = mu2, tìm P-value
se2 = sqrt(6.0 ** 2 / 36 + 8.0 ** 2 / 64)
z2 = (78.5 - 75.7) / se2
p2_one = 1 - Z.cdf(abs(z2))
p2_two = 2 * p2_one
print("Câu 2: SE =", round(se2, 4), "| z0 =", round(z2, 4), "| P hai phía =", round(p2_two, 4))
print("  nhiễu quên nhân 2 (một đuôi):", round(p2_one, 4))
print("  nhiễu lấy nhầm đuôi trái Phi(z0):", round(Z.cdf(z2), 4))
print("  nhiễu cộng SE (6/6 + 8/8 = 2): z =", round(2.8 / 2.0, 4), "| P hai phía =", round(2 * (1 - Z.cdf(1.4)), 4))

# Câu 3: Lập KTC 95% hai phía cho mu1 - mu2 (đề cho kèm t để đánh lạc hướng)
se3 = sqrt(0.24 ** 2 / 36 + 0.30 ** 2 / 25)
d3 = 250.8 - 250.3
t_59 = round(t_ppf(0.975, 59), 3)
print("Câu 3: d =", round(d3, 4), "| SE =", round(se3, 6), "| t_0.025,59 =", t_59)
print("  Đúng (z_0.025 = 1.96): (", round(d3 - 1.96 * se3, 4), ",", round(d3 + 1.96 * se3, 4), ")")
print("  nhiễu dùng z_0.05 = 1.645: (", round(d3 - 1.645 * se3, 4), ",", round(d3 + 1.645 * se3, 4), ")")
print("  nhiễu dùng t_0.025,59 = 2.001: (", round(d3 - t_59 * se3, 4), ",", round(d3 + t_59 * se3, 4), ")")
se3_add = 0.24 / 6 + 0.30 / 5
print("  nhiễu cộng SE (0.10): (", round(d3 - 1.96 * se3_add, 4), ",", round(d3 + 1.96 * se3_add, 4), ")")

# Câu 4: Độ rộng (width) của KTC 95% cho mu1 - mu2
se4 = sqrt(0.6 ** 2 / 16 + 0.8 ** 2 / 25)
w4 = 2 * 1.96 * se4
print("Câu 4: SE =", round(se4, 6), "| Độ rộng = 2 * 1.96 * SE =", round(w4, 4))
print("  nhiễu quên nhân 2 (chỉ biên sai số E):", round(1.96 * se4, 4))
print("  nhiễu dùng z_0.05 = 1.645:", round(2 * 1.645 * se4, 4))
se4_add = 0.6 / 4 + 0.8 / 5
print("  nhiễu cộng SE (0.31):", round(2 * 1.96 * se4_add, 4))

# Câu 5: Kiểm định với Delta0 != 0 ("hơn ít nhất / vượt quá 5 đơn vị")
se5 = sqrt(4.0 ** 2 / 20 + 3.0 ** 2 / 20)
z5 = (88.2 - 80.7 - 5.0) / se5
p5 = 1 - Z.cdf(z5)
print("Câu 5: xbar1 - xbar2 =", round(88.2 - 80.7, 4), "| SE =", round(se5, 4),
      "| z0 =", round(z5, 4), "| P (phải) =", round(p5, 4), "| bác bỏ ở 0.05?", z5 &gt; 1.645)
print("  nhiễu quên trừ Delta0 = 5: z0 =", round((88.2 - 80.7) / se5, 4))
print("  nhiễu cộng nhầm +5 thay vì -5: z0 =", round((88.2 - 80.7 + 5.0) / se5, 4))
print("  nhiễu cộng SE (4/sqrt(20) + 3/sqrt(20)): z0 =", round(2.5 / (7.0 / sqrt(20)), 4))

# Câu 6: Phân phối mẫu trực tiếp P(Xbar1 - Xbar2 &gt; 6)
se6 = sqrt(40.0 / 10 + 80.0 / 16)
z6 = 6.0 / se6
p6 = 1 - Z.cdf(z6)
print("Câu 6: V =", 40.0 / 10 + 80.0 / 16, "| SE =", round(se6, 4), "| z =", round(z6, 4),
      "| P(Xbar1 - Xbar2 &gt; 6) =", round(p6, 4))
print("  nhiễu lấy đuôi trái Phi(2):", round(Z.cdf(z6), 4))
se6_sub = sqrt(abs(40.0 / 10 - 80.0 / 16))
print("  nhiễu trừ phương sai (SE=1): z =", 6.0 / se6_sub, "| P =", round(1 - Z.cdf(6.0), 6))
se6_sq = sqrt(40.0 ** 2 / 10 + 80.0 ** 2 / 16)
print("  nhiễu đọc nhầm 40, 80 là sigma (bình phương lại): SE =", round(se6_sq, 4),
      "| z =", round(6.0 / se6_sq, 4), "| P =", round(1 - Z.cdf(6.0 / se6_sq), 4))</code></pre>
<div class="out">Câu 1: SE = 1.1662 | z0 = 1.5435
  nhiễu cộng SE (3/5 + 4/4 = 1.6): z0 = 1.125
  nhiễu quên bình phương sigma: z0 = 2.9592
  nhiễu trừ phương sai: z0 = 2.25
Câu 2: SE = 1.4142 | z0 = 1.9799 | P hai phía = 0.0477
  nhiễu quên nhân 2 (một đuôi): 0.0239
  nhiễu lấy nhầm đuôi trái Phi(z0): 0.9761
  nhiễu cộng SE (6/6 + 8/8 = 2): z = 1.4 | P hai phía = 0.1615
Câu 3: d = 0.5 | SE = 0.072111 | t_0.025,59 = 2.001
  Đúng (z_0.025 = 1.96): ( 0.3587 , 0.6413 )
  nhiễu dùng z_0.05 = 1.645: ( 0.3814 , 0.6186 )
  nhiễu dùng t_0.025,59 = 2.001: ( 0.3557 , 0.6443 )
  nhiễu cộng SE (0.10): ( 0.304 , 0.696 )
Câu 4: SE = 0.219317 | Độ rộng = 2 * 1.96 * SE = 0.8597
  nhiễu quên nhân 2 (chỉ biên sai số E): 0.4299
  nhiễu dùng z_0.05 = 1.645: 0.7216
  nhiễu cộng SE (0.31): 1.2152
Câu 5: xbar1 - xbar2 = 7.5 | SE = 1.118 | z0 = 2.2361 | P (phải) = 0.0127 | bác bỏ ở 0.05? True
  nhiễu quên trừ Delta0 = 5: z0 = 6.7082
  nhiễu cộng nhầm +5 thay vì -5: z0 = 11.1803
  nhiễu cộng SE (4/sqrt(20) + 3/sqrt(20)): z0 = 1.5972
Câu 6: V = 9.0 | SE = 3.0 | z = 2.0 | P(Xbar1 - Xbar2 &gt; 6) = 0.0228
  nhiễu lấy đuôi trái Phi(2): 0.9772
  nhiễu trừ phương sai (SE=1): z = 6.0 | P = 0.0
  nhiễu đọc nhầm 40, 80 là sigma (bình phương lại): SE = 23.6643 | z = 0.2535 | P = 0.3999</div>

<p><strong>(c) Mẹo làm nhanh và tự kiểm đáp số.</strong></p>
<ul>
<li><strong>Kiểm tra nhanh Py-ta-go cho SE:</strong> gọi a = σ₁/√n₁ và b = σ₂/√n₂. SE đúng = √(a² + b²) BẮT BUỘC thoả <strong>max(a, b) &lt; SE &lt; a + b</strong>. Nếu SE nhỏ hơn số lớn trong a, b hoặc đúng bằng a + b ⇒ DỪNG LẠI ngay, bạn vừa bấm sai!</li>
<li><strong>Soi đề cho σ hay σ²:</strong> "standard deviation σ = 4" ⇒ phải bình phương thành 16; "variance σ² = 4" hoặc "N(μ, 4)" ⇒ KHÔNG bình phương thêm.</li>
<li><strong>Câu hỏi độ rộng (width):</strong> bỏ qua hẳn x̄₁, x̄₂; tính 2 · z<sub>α/2</sub> · SE trong 20 giây là xong.</li>
<li><strong>Tự kiểm KTC:</strong> trung điểm (cận dưới + cận trên) / 2 BẮT BUỘC đúng bằng x̄₁ − x̄₂! Lệch là biết ngay bạn lộn thứ tự 1–2 hoặc cộng trừ nhầm E.</li>
<li><strong>Miền giá trị P-value:</strong> luôn nằm trong [0, 1]; nếu x̄₁ − x̄₂ − Δ₀ cùng chiều với H₁ thì P một phía phải ≤ 0.5.</li>
</ul>
<p><strong>(d) Bẫy hay sai:</strong> cộng thẳng SE thay vì cộng phương sai · quên bình phương σ₁, σ₂ · trừ hai phương sai · dính mồi nhử dùng t khi đã biết σ₁, σ₂ · quên nhân 2 ở độ rộng KTC hoặc P-value hai phía · đổi nhóm 1 và 2 giữa chừng · đọc N(μ, 40) thành σ = 40 thay vì σ² = 40.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi OJT ở FPT Software hoặc làm đội sản phẩm web, so sánh hai trung bình là xương sống của <strong>A/B testing trực tuyến</strong> và <strong>đo hiệu năng (benchmarking)</strong>: so sánh độ trễ API trung bình, thời gian hoàn tất thanh toán, hoặc giá trị đơn hàng trung bình giữa nhóm đối chứng (A) và nhóm thử nghiệm (B). Luồng làm thật chỉ gồm ba bước: (1) kéo tổng hợp từ log bằng SQL <code>SELECT variant, COUNT(*), AVG(latency_ms) FROM request_logs GROUP BY variant;</code>, (2) chạy kiểm định hai mẫu và tính KTC bằng Python (hoặc trong Excel dùng <code>Data Analysis → z-Test: Two Sample for Means</code> khi phương sai lịch sử đã cố định, kết hợp <code>NORM.S.DIST</code>), và (3) đối chiếu CẢ P-value lẫn KTC với ngưỡng lợi ích thực tế Δ₀. Muốn học sâu về thí nghiệm trực tuyến, xem tiếp khoá Statistics &amp; Data Science: <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-1-vi-sao-ab">bài 8.1 (vì sao phải A/B test)</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">bài 8.2 (thiết kế thí nghiệm)</a>.</p>
<p><strong>Góc kẻ xấu / thao túng số liệu — cách làm giả một "chiến thắng có ý nghĩa thống kê":</strong> Ngay cả khi dùng đúng công thức, một nhà cung cấp thiếu trung thực hoặc đội chịu áp lực KPI vẫn có thể bẻ cong kiểm định z hai mẫu để hai phiên bản y hệt nhau trông như "khác biệt rõ rệt":</p>
<ul>
<li><strong>Chiêu 1 — Đổi chiều kiểm định sau khi xem số:</strong> ban đầu định kiểm hai phía (|z₀| &gt; 1.96), thấy x̄₁ &gt; x̄₂ liền lẳng lặng đổi sang "chỉ kiểm một phía" (ngưỡng 1.645). Khi H₀ đúng, chiêu này nhân ĐÔI tỉ lệ báo động giả từ 5% lên ~10%!</li>
<li><strong>Chiêu 2 — Cố tình chọn σ "đã biết" bé xíu:</strong> đo σ₁, σ₂ vào lúc 3 giờ sáng ít người dùng (độ trễ ít nhiễu, chỉ bằng một nửa σ ban ngày), rồi lắp σ đó vào kiểm định z chạy trên dữ liệu giờ cao điểm. SE giảm một nửa, z₀ tăng gấp đôi, và như chương trình 06 chứng minh bên dưới, tỉ lệ báo động giả vọt từ 5% lên <strong>~33%</strong> (cứ 3 lần tung bản giống hệt bản cũ lại có 1 lần ăn mừng giả!).</li>
<li><strong>Cách phòng chống:</strong> chốt trước H₁, Δ₀, α và cỡ mẫu TRƯỚC khi thu dữ liệu; không bao giờ tin một con số "biết sẵn σ" nếu nó không đo trong cùng điều kiện tải (khi nghi ngờ, dùng kiểm định t Welch ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5</a>); luôn đọc KTC đi kèm P-value. Các bẫy A/B test khác (nhìn trộm kết quả, lệch tỉ lệ mẫu SRM) được phân tích sâu ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">bài 8.3 khoá Statistics &amp; Data Science</a>.</li>
</ul>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, NormalDist

Z = NormalDist()

def two_mean_z_test(xs1, xs2, sigma1, sigma2, delta0=0.0, tail="hai", alpha=0.05):
    n1, n2 = len(xs1), len(xs2)
    xb1, xb2 = mean(xs1), mean(xs2)
    se = sqrt(sigma1 ** 2 / n1 + sigma2 ** 2 / n2)
    z0 = (xb1 - xb2 - delta0) / se
    if tail == "phai":
        p = 1 - Z.cdf(z0)
    elif tail == "trai":
        p = Z.cdf(z0)
    else:
        p = 2 * (1 - Z.cdf(abs(z0)))
    z_half = Z.inv_cdf(1 - alpha / 2)
    ci = (xb1 - xb2 - z_half * se, xb1 - xb2 + z_half * se)
    return xb1, xb2, se, z0, p, ci

# 1. A/B test log thời gian phản hồi API (SỐ GIẢ ĐỊNH): bản A (cũ) vs bản B (mới)
random.seed(101)
lat_a = [random.gauss(220.0, 35.0) for _ in range(120)]
lat_b = [random.gauss(208.0, 30.0) for _ in range(120)]
xb1, xb2, se, z0, p, ci = two_mean_z_test(lat_a, lat_b, 35.0, 30.0, delta0=0.0, tail="hai")
print("A/B test (số giả định, n1 = n2 = 120):")
print("  xbar_A =", round(xb1, 2), "ms | xbar_B =", round(xb2, 2), "ms | hiệu =", round(xb1 - xb2, 2), "ms")
print("  SE =", round(se, 4), "ms | z0 =", round(z0, 4), "| P hai phía =", round(p, 4))
print("  KTC 95% cho (mu_A - mu_B): (", round(ci[0], 2), ",", round(ci[1], 2), ") ms")

# 2. Góc kẻ xấu / thao túng kết quả khi H0 ĐÚNG (mu1 = mu2 = 220, sigma1 = sigma2 = 40, n1 = n2 = 50)
random.seed(202)
N = 10000
sigma_true = 40.0
se_true = sqrt(sigma_true ** 2 / 50 + sigma_true ** 2 / 50)
se_cheat = sqrt((sigma_true / 2) ** 2 / 50 + (sigma_true / 2) ** 2 / 50)  # khai gian sigma bằng 1/2
z_half = Z.inv_cdf(0.975)  # 1.96
z_one = Z.inv_cdf(0.95)    # 1.645

fa_honest = 0
fa_flip_side = 0
fa_fake_sigma = 0

for _ in range(N):
    xb1 = random.gauss(220.0, sigma_true / sqrt(50))
    xb2 = random.gauss(220.0, sigma_true / sqrt(50))
    z_honest = (xb1 - xb2) / se_true
    z_fake = (xb1 - xb2) / se_cheat
    fa_honest += abs(z_honest) &gt; z_half
    # Chiêu 1: nhìn dấu (xb1 - xb2) rồi mới đổi sang kiểm định một phía cùng chiều
    fa_flip_side += abs(z_honest) &gt; z_one
    # Chiêu 2: lấy sigma đo lúc nửa đêm (nhỏ bằng một nửa sigma thật)
    fa_fake_sigma += abs(z_fake) &gt; z_half

print("Khi H0 ĐÚNG (hai bản y hệt nhau, alpha danh nghĩa = 0.05):")
print("  Làm trung thực (hai phía, đúng sigma):     tỉ lệ báo động giả =", round(fa_honest / N, 4))
print("  Chiêu 1 (nhìn dấu rồi mới chọn một phía):  tỉ lệ báo động giả =", round(fa_flip_side / N, 4))
print("  Chiêu 2 (khai gian sigma bằng 1/2 thật):   tỉ lệ báo động giả =", round(fa_fake_sigma / N, 4))</code></pre>
<div class="out">A/B test (số giả định, n1 = n2 = 120):
  xbar_A = 225.61 ms | xbar_B = 208.69 ms | hiệu = 16.93 ms
  SE = 4.2081 ms | z0 = 4.0222 | P hai phía = 0.0001
  KTC 95% cho (mu_A - mu_B): ( 8.68 , 25.17 ) ms
Khi H0 ĐÚNG (hai bản y hệt nhau, alpha danh nghĩa = 0.05):
  Làm trung thực (hai phía, đúng sigma):     tỉ lệ báo động giả = 0.0532
  Chiêu 1 (nhìn dấu rồi mới chọn một phía):  tỉ lệ báo động giả = 0.1058
  Chiêu 2 (khai gian sigma bằng 1/2 thật):   tỉ lệ báo động giả = 0.3333</div>
<div class="note-ct">Trên cuongthai.com (số giả định ở trên), ngay cả khi Bản B thắng áp đảo với P = 0.0001, chính KTC 95% (8.68, 25.17) ms mới là thứ cho đội kỹ thuật biết mức tăng tốc có xứng đáng với chi phí triển khai hay không.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>"Khi tính sai số chuẩn SE cho X̄₁ − X̄₂, vì sao ta CỘNG hai phương sai chứ không trừ đi hoặc cộng thẳng hai sai số chuẩn?"</strong> Trả lời: Hai mẫu độc lập mang hai nguồn nhiễu ngẫu nhiên riêng nên không thể tự triệt tiêu; về đại số V(X̄₁ − X̄₂) = (+1)²V(X̄₁) + (−1)²V(X̄₂) = σ₁²/n₁ + σ₂²/n₂. Cộng thẳng hai sai số chuẩn trái với quy tắc Py-ta-go nên làm phình SE quá mức và giảm lực kiểm định.</li>
<li><strong>"A/B test của team cho P = 0.004 chứng tỏ Bản B nhanh hơn Bản A. Có nên triển khai ngay không?"</strong> Trả lời: Chưa vội. P = 0.004 chỉ bác bỏ Δ₀ = 0 (ý nghĩa thống kê). Cần xem khoảng tin cậy của μ_A − μ_B có vượt ngưỡng giá trị thực tế Δ₀ hay không (ví dụ nhanh hơn 1 ms có khi không bõ tiền hạ tầng), đồng thời kiểm tra xem thử nghiệm có bị nhìn trộm kết quả hay lệch tỉ lệ chia traffic không.</li>
<li><strong>"Làm A/B test ngoài thực tế có thật sự biết σ₁ và σ₂ không?"</strong> Trả lời: Hầu như không bao giờ biết chính xác tuyệt đối — ta thường ước lượng từ mẫu và dùng kiểm định t Welch (bài 9.5). Tuy nhiên khi cỡ mẫu lớn (hàng trăm đến hàng nghìn người dùng mỗi nhánh), độ lệch chuẩn mẫu rất sát σ₁, σ₂ và kiểm định t Welch hội tụ gần như trùng khớp với kiểm định z ở bài này.</li>
</ul>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<p><strong>(1) Phân bổ cỡ mẫu tối ưu (Neyman allocation) khi σ₁ ≠ σ₂.</strong> Giả sử bạn có ngân sách cố định tổng N = n₁ + n₂ lượt đo, nhưng một nhóm nhiễu hơn nhóm kia nhiều (vd σ₁ = 30, σ₂ = 10, N = 100). Chia đều 50–50 KHÔNG phải tối ưu! Nhờ bất đẳng thức Cauchy–Schwarz, SE = √(σ₁²/n₁ + σ₂²/n₂) đạt nhỏ nhất khi chia cỡ mẫu tỉ lệ thuận với độ lệch chuẩn: <strong>n₁ / n₂ = σ₁ / σ₂</strong>. Ở đây chọn n₁ = 75, n₂ = 25 giảm SE từ 4.4721 xuống 4.0000 (nhỏ hơn 10.56% mà KHÔNG tốn thêm một mẫu nào!). Muốn học sâu về lực kiểm định và cỡ mẫu, xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">bài 5.4 khoá Statistics &amp; Data Science</a>.</p>
<p><strong>(2) Vì sao A/B test sản xuất dùng t Welch nhưng số lại rất sát kiểm định z khi n lớn.</strong> Chương trình 08 bên dưới so sánh trực tiếp z-test (biết σ) với t Welch (ước lượng s₁, s₂ từ mẫu, học ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5</a>) tại n₁ = n₂ = 200: hai cách cho thống kê rất sát nhau (2.96 vs 2.87) và P-value cùng rất nhỏ (0.0031 vs 0.0044), với bậc tự do df = 345 mà đường cong t gần như trùng khít N(0, 1). Muốn xem thêm về khoảng tin cậy và bootstrap khi dữ liệu lệch nặng, xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-4-khoang-tin-cay">bài 4.4 khoá Statistics &amp; Data Science</a>.</p>
<pre><code class="language-python">import random
from math import sqrt
from statistics import mean, variance, NormalDist
from tk import t_cdf

Z = NormalDist()

# 1. Phân bổ tối ưu Neyman khi ngân sách tổng N = n1 + n2 = 100, sigma1 = 30, sigma2 = 10
N_total = 100
s1, s2 = 30.0, 10.0
se_equal = sqrt(s1 ** 2 / 50 + s2 ** 2 / 50)
n1_opt = round(N_total * s1 / (s1 + s2))  # 75
n2_opt = N_total - n1_opt                 # 25
se_opt = sqrt(s1 ** 2 / n1_opt + s2 ** 2 / n2_opt)
print("Ngân sách N = 100, sigma1 = 30, sigma2 = 10:")
print("  Chia đều (50, 50):   SE =", round(se_equal, 4))
print("  Neyman   (75, 25):   SE =", round(se_opt, 4), "(nhỏ hơn", round((1 - se_opt / se_equal) * 100, 2), "%)")

# 2. So sánh z-test (biết sigma) vs Welch t-test (ước lượng s từ mẫu) khi n lớn (n1 = n2 = 200)
random.seed(904)
x1 = [random.gauss(105.0, 30.0) for _ in range(200)]
x2 = [random.gauss(100.0, 20.0) for _ in range(200)]
xb1, xb2 = mean(x1), mean(x2)
v1_hat, v2_hat = variance(x1), variance(x2)
se_z = sqrt(30.0 ** 2 / 200 + 20.0 ** 2 / 200)
z0 = (xb1 - xb2) / se_z
p_z = 2 * (1 - Z.cdf(abs(z0)))

se_w = sqrt(v1_hat / 200 + v2_hat / 200)
t0 = (xb1 - xb2) / se_w
df_w = (v1_hat / 200 + v2_hat / 200) ** 2 / ((v1_hat / 200) ** 2 / 199 + (v2_hat / 200) ** 2 / 199)
p_w = 2 * (1 - t_cdf(abs(t0), int(df_w)))

print("Mẫu lớn n1 = n2 = 200 (số mô phỏng):")
print("  z-test (biết sigma): SE =", round(se_z, 4), "| z0 =", round(z0, 4), "| P =", round(p_z, 4))
print("  Welch t (dùng s):    SE =", round(se_w, 4), "| t0 =", round(t0, 4), "| df =", int(df_w), "| P =", round(p_w, 4))</code></pre>
<div class="out">Ngân sách N = 100, sigma1 = 30, sigma2 = 10:
  Chia đều (50, 50):   SE = 4.4721
  Neyman   (75, 25):   SE = 4.0 (nhỏ hơn 10.56 %)
Mẫu lớn n1 = n2 = 200 (số mô phỏng):
  z-test (biết sigma): SE = 2.5495 | z0 = 2.9626 | P = 0.0031
  Welch t (dùng s):    SE = 2.6336 | t0 = 2.8681 | df = 345 | P = 0.0044</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tình huống (số giả định cho đồ án SWP391): bạn đo hiệu năng hai phiên bản endpoint tìm kiếm. Bản cũ (1): n₁ = 25, x̄₁ = 214.0 ms, biết σ₁ = 25.0 ms. Bản mới (2): n₂ = 36, x̄₂ = 188.0 ms, biết σ₂ = 72.0 ms. Mức ý nghĩa α = 0.05.</li>
<li>Tính tay trên giấy TRƯỚC: tính σ₁²/n₁, σ₂²/n₂ và SE = √(σ₁²/n₁ + σ₂²/n₂). Kiểm nhanh điều kiện max(a, b) &lt; SE &lt; a + b.</li>
<li>Tính z₀ và P-value hai phía cho H₀: μ₁ − μ₂ = 0 với H₁: μ₁ − μ₂ ≠ 0; lập luôn KTC 95% (dùng z<sub>0.025</sub> = 1.96) và độ rộng của khoảng.</li>
<li>Giờ kiểm xem bản mới có nhanh hơn bản cũ <strong>quá 13 ms</strong> không (H₀: μ₁ − μ₂ = 13, H₁: μ₁ − μ₂ &gt; 13) ở α = 0.05.</li>
<li>Cuối cùng, tự tính xem nếu dính bẫy cộng thẳng SE (σ₁/√n₁ + σ₂/√n₂) thì z₀ ra bao nhiêu, rồi lưu và chạy <code>09-thuc-hanh.py</code> bằng <code>python3 09-thuc-hanh.py</code> để đối chiếu từng số.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn ra SE = 13.0 ms (nằm giữa 12 và 17); với Δ₀ = 0: z₀ = 2.0, P hai phía = 0.0455 (bác bỏ ở 0.05), KTC 95% = (0.52, 51.48) ms (không chứa 0), độ rộng = 50.96 ms; với Δ₀ = 13: z₀ = 1.0, P phía phải = 0.1587 (không bác bỏ); và bẫy cộng SE cho SE_sai = 17.0 ms, z₀_sai = 1.5294 (bị đảo ngược thành không bác bỏ!).</p></div>
<pre><code class="language-python">from math import sqrt
from statistics import NormalDist

Z = NormalDist()

# Thực hành (15-20 phút): So sánh hai phiên bản endpoint tìm kiếm cho đồ án SWP391 (SỐ GIẢ ĐỊNH)
# Bản cũ (1): n1 = 25, xbar1 = 214.0 ms, sigma1 = 25.0 ms
# Bản mới (2): n2 = 36, xbar2 = 188.0 ms, sigma2 = 72.0 ms
# alpha = 0.05
n1, xb1, s1 = 25, 214.0, 25.0
n2, xb2, s2 = 36, 188.0, 72.0

diff = xb1 - xb2
se = sqrt(s1 ** 2 / n1 + s2 ** 2 / n2)
z0_0 = (diff - 0.0) / se
p_two_0 = 2 * (1 - Z.cdf(abs(z0_0)))

# KTC 95% (dùng z_0.025 = 1.96)
lo, hi = diff - 1.96 * se, diff + 1.96 * se
width = 2 * 1.96 * se

# Kiểm định Delta0 = 13 ms: bản mới nhanh hơn bản cũ HƠN 13 ms (H1: mu1 - mu2 &gt; 13)
z0_13 = (diff - 13.0) / se
p_right_13 = 1 - Z.cdf(z0_13)

# Bẫy cộng SE
se_trap = s1 / sqrt(n1) + s2 / sqrt(n2)
z0_trap = diff / se_trap

print("xbar1 - xbar2 =", round(diff, 4), "ms")
print("sigma1^2/n1 =", round(s1 ** 2 / n1, 4), "| sigma2^2/n2 =", round(s2 ** 2 / n2, 4))
print("SE =", round(se, 4), "ms")
print("Kiểm định Delta0 = 0 (hai phía): z0 =", round(z0_0, 4), "| P =", round(p_two_0, 4),
      "| bác bỏ ở 0.05?", p_two_0 &lt;= 0.05)
print("KTC 95% (1.96): (", round(lo, 4), ",", round(hi, 4), ") ms | độ rộng =", round(width, 4), "ms")
print("Kiểm định Delta0 = 13 (phía phải): z0 =", round(z0_13, 4), "| P =", round(p_right_13, 4),
      "| bác bỏ ở 0.05?", p_right_13 &lt;= 0.05)
print("BẪY cộng SE: SE_sai =", round(se_trap, 4), "| z0_sai =", round(z0_trap, 4),
      "| bác bỏ sai ở 0.05?", abs(z0_trap) &gt; 1.96)</code></pre>
<div class="out">xbar1 - xbar2 = 26.0 ms
sigma1^2/n1 = 25.0 | sigma2^2/n2 = 144.0
SE = 13.0 ms
Kiểm định Delta0 = 0 (hai phía): z0 = 2.0 | P = 0.0455 | bác bỏ ở 0.05? True
KTC 95% (1.96): ( 0.52 , 51.48 ) ms | độ rộng = 50.96 ms
Kiểm định Delta0 = 13 (phía phải): z0 = 1.0 | P = 0.1587 | bác bỏ ở 0.05? False
BẪY cộng SE: SE_sai = 17.0 | z0_sai = 1.5294 | bác bỏ sai ở 0.05? False</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">difference in means (hiệu hai trung bình, μ₁ − μ₂)</span><span class="v">tham số tổng thể cần suy luận, ước lượng không chệch bởi x̄₁ − x̄₂ từ hai mẫu độc lập.</span></div>
<div class="kv"><span class="k">standard error SE(X̄₁ − X̄₂) (sai số chuẩn của hiệu)</span><span class="v">√(σ₁²/n₁ + σ₂²/n₂); phương sai luôn CỘNG kể cả khi ta trừ hai trung bình.</span></div>
<div class="kv"><span class="k">two-sample z-statistic (thống kê z hai mẫu, z₀)</span><span class="v">(x̄₁ − x̄₂ − Δ₀) / √(σ₁²/n₁ + σ₂²/n₂); tuân theo N(0, 1) dưới H₀ khi biết σ₁, σ₂.</span></div>
<div class="kv"><span class="k">hypothesised difference (hiệu giả thuyết, Δ₀)</span><span class="v">mốc so sánh trong H₀: μ₁ − μ₂ = Δ₀ (bằng 0 khi kiểm bằng nhau; khác 0 khi kiểm ngưỡng lợi ích thực tế).</span></div>
<div class="kv"><span class="k">confidence interval width (độ rộng KTC, W)</span><span class="v">2 · z<sub>α/2</sub> · SE; gấp đôi biên sai số E, không phụ thuộc vào x̄₁ và x̄₂.</span></div>
<div class="kv"><span class="k">CI–test duality (tính đối ngẫu KTC ↔ kiểm định)</span><span class="v">bác bỏ H₀: μ₁ − μ₂ = Δ₀ hai phía ở mức α ⇔ Δ₀ nằm ngoài KTC 100(1 − α)% hai phía.</span></div>
<div class="kv"><span class="k">independent samples (hai mẫu độc lập)</span><span class="v">hai nhóm rút riêng biệt không ghép cặp từng phần tử (khác với mẫu cặp ở bài 9.3).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Với hai mẫu độc lập khi biết phương sai tổng thể σ₁², σ₂², ta có X̄₁ − X̄₂ ~ N(μ₁ − μ₂, σ₁²/n₁ + σ₂²/n₂) (chính xác khi hai tổng thể chuẩn; xấp xỉ theo CLT khi n₁, n₂ lớn).</li>
<li><strong>Phương sai CỘNG, độ lệch chuẩn KHÔNG cộng:</strong> SE = √(σ₁²/n₁ + σ₂²/n₂). Luôn kiểm nhanh max(σ₁/√n₁, σ₂/√n₂) &lt; SE &lt; σ₁/√n₁ + σ₂/√n₂.</li>
<li>Kiểm định z hai mẫu: z₀ = (x̄₁ − x̄₂ − Δ₀) / SE. Chốt nhãn 1–2 trước khi thay số; cách giá trị tới hạn và cách P-value luôn ra cùng kết luận.</li>
<li>Δ₀ ≠ 0 dùng để kiểm xem nhóm 1 có vượt nhóm 2 qua một ngưỡng thực tế đáng kể hay không (ví dụ "nhanh hơn quá 10 ms" hay "hơn quá 5 đơn vị").</li>
<li>KTC 100(1 − α)% hai phía là (x̄₁ − x̄₂) ± z<sub>α/2</sub> · SE, độ rộng 2 · z<sub>α/2</sub> · SE; bác bỏ H₀ hai phía ở mức α khi và chỉ khi Δ₀ nằm ngoài khoảng.</li>
<li>Khi biết σ₁, σ₂ thì LUÔN dùng z dù cuối đề có in thêm giá trị t để đánh lạc hướng; khi chỉ có s₁, s₂ thì chuyển sang bài 9.5 (t gộp hoặc t Welch).</li>
</ul>
<a class="link-card" href="https://en.wikipedia.org/wiki/Z-test" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Z-test (Wikipedia)</span><span class="lc-sub">Tài liệu tham khảo cho kiểm định z một mẫu và hai mẫu, điều kiện áp dụng và công thức SE.</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Confidence_interval" target="_blank" rel="noopener"><span class="lc-ico">📈</span><span class="lc-body"><span class="lc-title">Confidence interval (Wikipedia)</span><span class="lc-sub">Diễn giải khoảng tin cậy, biên sai số, độ rộng và tính đối ngẫu với kiểm định hai phía.</span></span></a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener"><span class="lc-ico">🐍</span><span class="lc-body"><span class="lc-title">Python statistics.NormalDist</span><span class="lc-sub">Tài liệu chính thức cho hai hàm NormalDist.cdf và inv_cdf dùng xuyên suốt các chương trình trong bài.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Luyện đề MAS291 trong Phòng thi</span><span class="lc-sub">Câu hỏi PT3 và FE thật về kiểm định z và khoảng tin cậy hai mẫu có đáp án và lời giải.</span></span></a>
</div>
`,
    },
    {
      title: "9.5 — Two means with unknown variances: pooled t and Welch t|||9.5 — Hai trung bình khi chưa biết phương sai: t gộp và t Welch",
      slug: "mas291-d9-5-hai-trung-binh-t",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Suy luận cho hiệu μ₁ − μ₂ khi chưa biết σ₁², σ₂²: t gộp (s_p², df = n₁ + n₂ − 2), t Welch (bậc tự do Welch–Satterthwaite làm tròn xuống), KTC, phân biệt mẫu cặp và kiểm bằng Python.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 9 · Lesson 9.5 · Montgomery section 10.2 — Inference on the Difference in Means of Two Normal Distributions, Variances Unknown · FLM sessions 47–50</span>
<h2>Comparing two means with unknown variances: pooled t when variances match, Welch t when they do not</h2>
<p class="lead">In <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">lesson 9.4</a>, someone magically handed you both true population standard deviations σ₁ and σ₂. Outside an exam paper, you almost never know σ₁ and σ₂ — you only have two sample standard deviations s₁ and s₂ calculated from your data. Just as unknown σ turned the one-sample z-test into the t-test in Chapters 7 and 8, unknown σ₁ and σ₂ turn two-sample z into two flavors of the two-sample t-test: <strong>pooled t</strong> when both populations share a common variance (σ₁² = σ₂²), and <strong>Welch t</strong> when their variances differ (σ₁² ≠ σ₂²).</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>10.2 Inference on the Difference in Means of Two Normal Distributions, Variances Unknown</strong> (Case 1: σ₁² = σ₂² pooled t; Case 2: σ₁² ≠ σ₂² Welch–Satterthwaite t; and corresponding confidence intervals). FLM <strong>sessions 47–50</strong> (Montgomery Chapter 10, CLO7–CLO8); on the website this is Chapter 9. Needed from before: one-sample t confidence interval in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">lesson 7.4</a>, one-sample t-test in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">lesson 8.4</a>, and two means with known variances in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">lesson 9.4</a>. Also review paired samples in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">lesson 9.3</a> (Montgomery 10.4, outside the FLM session list but critical to tell apart from independent samples) and the short chapter overview in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-trung-binh">lesson 9.1</a>. Next: comparing two proportions ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">lesson 9.6</a>.</div>

<h3>0. Read the symbols and exam keywords before the lesson</h3>
<p>Only four new symbols appear in this lesson. Read each one aloud once so the formulas feel completely transparent rather than intimidating.</p>
<div class="kv-grid">
<div class="kv"><span class="k">s₁², s₂² (read "s one squared, s two squared")</span><span class="v">the two sample variances computed with denominator n₁ − 1 and n₂ − 1; s₁ and s₂ are the sample standard deviations. They replace the unknown σ₁² and σ₂².</span></div>
<div class="kv"><span class="k">s<sub>p</sub>² and s<sub>p</sub> (read "s-p squared" and "s-p")</span><span class="v">the <strong>pooled variance</strong> and <strong>pooled standard deviation</strong> (Case 1 only, when σ₁² = σ₂²). Note that s<sub>p</sub> = √(s<sub>p</sub>²) — exams LOVE putting s<sub>p</sub>² as a decoy when asking for s<sub>p</sub>!</span></div>
<div class="kv"><span class="k">ν (read "nu") and ⌊ν⌋ (floor of nu)</span><span class="v">degrees of freedom (also written df). Case 1 gives exact integer ν = n₁ + n₂ − 2. Case 2 (Welch–Satterthwaite) gives a decimal ν; per Montgomery, ALWAYS round <strong>DOWN</strong> to the nearest integer ⌊ν⌋.</span></div>
<div class="kv"><span class="k">t₀ and t₀* (read "t naught" and "t naught star")</span><span class="v">the two-sample t test statistics. Montgomery writes t₀ for Case 1 (pooled) and t₀* for Case 2 (Welch) so you never mix up which SE and df belong together.</span></div>
<div class="kv"><span class="k">t<sub>α,ν</sub> and t<sub>α/2,ν</sub></span><span class="v">right-tail critical values of the t distribution with ν degrees of freedom (area α or α/2 to the RIGHT), following Montgomery's table convention.</span></div>
<div class="kv"><span class="k">Independent vs. paired samples</span><span class="v">Independent: two separate groups with no 1-to-1 link (this lesson). Paired: the SAME subjects or items measured twice, e.g. before/after (use paired t in lesson 9.3).</span></div>
</div>
<p>English phrases in PT3 and FE exam questions that immediately tell you which formula to pick:</p>
<table>
<thead><tr><th>Keyword in the exam prompt</th><th>Meaning</th><th>Exact formula / action</th></tr></thead>
<tbody>
<tr><td>"assume equal variances" / "same variance" / "common variance"</td><td>Case 1: σ₁² = σ₂² (unknown)</td><td><strong>Pooled t</strong>: compute s<sub>p</sub>², s<sub>p</sub>, SE<sub>p</sub> = s<sub>p</sub>·√(1/n₁ + 1/n₂), df = n₁ + n₂ − 2</td></tr>
<tr><td>"do not assume equal variances" / "unequal variances" / "variances are not equal"</td><td>Case 2: σ₁² ≠ σ₂² (unknown)</td><td><strong>Welch t</strong>: SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂), df = ⌊ν⌋ (round DOWN)</td></tr>
<tr><td>"pooled standard deviation"</td><td>asks for s<sub>p</sub> (NOT s<sub>p</sub>²!)</td><td>Compute s<sub>p</sub>² then TAKE THE SQUARE ROOT; check min(s₁, s₂) ≤ s<sub>p</sub> ≤ max(s₁, s₂)</td></tr>
<tr><td>"width of the 95% confidence interval"</td><td>total length Upper − Lower = 2E</td><td>2 · t<sub>0.025, df</sub> · SE (remember the factor 2 AND α/2!)</td></tr>
<tr><td>"before and after" / "same 8 subjects" / "matched pairs"</td><td>dependent (paired) design</td><td>Subtract pairwise d<sub>i</sub> = x₁<sub>i</sub> − x₂<sub>i</sub> ⇒ <strong>paired t</strong> (df = n − 1, lesson 9.3)</td></tr>
<tr><td>"populations have σ₁ = … and σ₂ = …" / "variances are known"</td><td>σ₁, σ₂ are KNOWN</td><td><strong>Two-sample z</strong> (lesson 9.4), ignore any decoy t-values printed in the prompt</td></tr>
</tbody>
</table>

<h3>1. Case 1 (σ₁² = σ₂²): pooled variance s<sub>p</sub>² and the pooled t-test</h3>
<p>Suppose both populations are normal, the two samples are independent, and we do NOT know σ₁² or σ₂², <strong>but we assume they are equal</strong>: σ₁² = σ₂² = σ². Notice what a nice bonus that gives us: we have TWO independent sample variances — s₁² from sample 1 (with n₁ − 1 degrees of freedom) and s₂² from sample 2 (with n₂ − 1 degrees of freedom) — and BOTH are estimating the exact same unknown number σ²!</p>
<p><strong>Intuition — why weighted average by degrees of freedom?</strong> If we threw away s₂² we would waste half our information. If we took a naive average (s₁² + s₂²)/2, a tiny sample of 5 observations would get the same vote as a reliable sample of 50 observations — unfair! Instead, we combine the two sums of squares first and divide by the total degrees of freedom (n₁ − 1) + (n₂ − 1) = n₁ + n₂ − 2. That produces the <strong>pooled variance</strong> s<sub>p</sub>², a weighted average of s₁² and s₂² weighted by their degrees of freedom. Because we estimated TWO sample means (x̄₁ and x̄₂), we spend 2 degrees of freedom in total, leaving <strong>ν = n₁ + n₂ − 2</strong>.</p>
<p><strong>Everyday analogy.</strong> Imagine two QA squads at FPT Software measuring bug-fix duration on two identical microservices (same underlying variability σ²). Squad 1 logged 30 tickets (29 degrees of freedom) and Squad 2 logged 6 tickets (5 degrees of freedom). When estimating the shared noise level σ², Squad 1's sample variance deserves 29/34 of the weight while Squad 2's gets 5/34 — not 50/50.</p>
<div class="formula"><span class="lbl">Case 1: Pooled variance &amp; pooled t-test (Montgomery, section 10.2)</span>s<sub>p</sub>² = [ (n₁ − 1)·s₁² + (n₂ − 1)·s₂² ] / (n₁ + n₂ − 2)<br>s<sub>p</sub> = √( s<sub>p</sub>² ) &nbsp;&nbsp;|&nbsp;&nbsp; SE<sub>p</sub> = s<sub>p</sub> · √( 1/n₁ + 1/n₂ )<br>t₀ = ( x̄₁ − x̄₂ − Δ₀ ) / [ s<sub>p</sub> · √( 1/n₁ + 1/n₂ ) ] &nbsp;&nbsp;~&nbsp;&nbsp; t<sub>ν</sub> &nbsp;with&nbsp; ν = n₁ + n₂ − 2</div>
<ul>
<li><strong>Instant sanity check for s<sub>p</sub>:</strong> because s<sub>p</sub>² is a weighted average of s₁² and s₂², s<sub>p</sub> ALWAYS sits strictly between s₁ and s₂ (unless s₁ = s₂, in which case s<sub>p</sub> = s₁ = s₂), pulled closer to whichever sample has the larger n. If you get s<sub>p</sub> outside [min(s₁, s₂), max(s₁, s₂)], stop — you forgot a square root or miskeyed the denominator!</li>
<li><strong>Special shortcut when n₁ = n₂:</strong> the weights (n − 1) are equal, so s<sub>p</sub>² = (s₁² + s₂²)/2. Notice it averages the <em>variances</em> s², NEVER the standard deviations s! For example, if s₁ = 3 and s₂ = 5 with equal n, s<sub>p</sub> = √((9 + 25)/2) = √17 ≈ 4.1231, NOT (3 + 5)/2 = 4.</li>
<li><strong>Why s<sub>p</sub>·√(1/n₁ + 1/n₂)?</strong> Replace both σ₁² and σ₂² by s<sub>p</sub>² inside √(σ₁²/n₁ + σ₂²/n₂): √(s<sub>p</sub>²/n₁ + s<sub>p</sub>²/n₂) = s<sub>p</sub>·√(1/n₁ + 1/n₂). Exact same Pythagorean variance-addition skeleton from lesson 9.4!</li>
<li><strong>Conditions:</strong> two independent random samples; both populations approximately normal (robust for moderate/large n₁, n₂ if not heavily skewed); σ₁² = σ₂² (equal unknown variances).</li>
</ul>
<p><strong>Rejection rules and P-value (identical structure to lesson 8.4):</strong></p>
<div class="formula"><span class="lbl">Rejection rules &amp; P-values for pooled t (df = n₁ + n₂ − 2)</span>H₁: μ₁ − μ₂ ≠ Δ₀ (two-sided): reject if |t₀| &gt; t<sub>α/2, ν</sub> &nbsp;|&nbsp; P = 2 · P(T<sub>ν</sub> ≥ |t₀|)<br>H₁: μ₁ − μ₂ &gt; Δ₀ (upper-tailed): reject if t₀ &gt; t<sub>α, ν</sub> &nbsp;|&nbsp; P = P(T<sub>ν</sub> ≥ t₀)<br>H₁: μ₁ − μ₂ &lt; Δ₀ (lower-tailed): reject if t₀ &lt; −t<sub>α, ν</sub> &nbsp;|&nbsp; P = P(T<sub>ν</sub> ≤ t₀)<br>With a printed t-table, bracket |t₀| between two columns to get a P-value RANGE (e.g. 0.02 &lt; P &lt; 0.05); with Python <code>tk.py</code>, compute exact P.</div>
<p><strong>What if…?</strong> (a) Double both sample sizes n₁ and n₂ ⇒ df nearly doubles, SE<sub>p</sub> shrinks by 1/√2 ≈ 0.707, and t<sub>α/2, ν</sub> edges down closer to z<sub>α/2</sub> — both effects sharpen your test. (b) Keep n₁ = 50 and n₂ = 5 ⇒ s<sub>p</sub>² is 92.5% driven by s₁² (weight 49 vs 4). If σ₁² truly equals σ₂², pooling borrows huge stability from sample 1! But if σ₂² is actually much larger than σ₁², pooling hides sample 2's noise and wrecks the test — which brings us directly to Case 2.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Compute s<sub>p</sub>²</span><span class="lz-d">Weight s₁² by (n₁ − 1) and s₂² by (n₂ − 1); divide by df = n₁ + n₂ − 2.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Take √ for s<sub>p</sub></span><span class="lz-d">Verify min(s₁, s₂) ≤ s<sub>p</sub> ≤ max(s₁, s₂) before going any further.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Compute SE<sub>p</sub></span><span class="lz-d">Multiply s<sub>p</sub> by √(1/n₁ + 1/n₂). Never use s<sub>p</sub>² here!</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Compute t₀ &amp; decide</span><span class="lz-d">t₀ = (x̄₁ − x̄₂ − Δ₀) / SE<sub>p</sub>; compare with t at df = n₁ + n₂ − 2.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — stopping at s<sub>p</sub>² when the question asks for pooled standard deviation s<sub>p</sub> (or using df = n₁ + n₂).</strong> Real MAS291 PT3 and FE questions routinely ask "what is the pooled standard deviation?" and put <em>both</em> s<sub>p</sub>² and s<sub>p</sub> in the four choices! Example: if s₁ = 2.4, s₂ = 3.6, then s<sub>p</sub>² = 8.910 while s<sub>p</sub> = 2.985. Use the sanity check: 8.910 is nowhere between 2.4 and 3.6, so it CANNOT be s<sub>p</sub> — it is s<sub>p</sub>²! Likewise, never forget to subtract <strong>2</strong> (not 1, not 0) for df = n₁ + n₂ − 2.</p></div>

<h3>2. Case 2 (σ₁² ≠ σ₂²): Welch's t-test and Welch–Satterthwaite degrees of freedom</h3>
<p>What if the two populations clearly have DIFFERENT spreads — for example, an older uncached server whose latency jumps wildly (s₁ = 16 ms) versus a tuned cached server whose latency is tight (s₂ = 4 ms)? Then there is NO single shared σ² to pool! If you force pooled t anyway, especially when n₁ ≠ n₂, the pooled SE can become severely biased: when the smaller sample has the larger variance, pooled SE is artificially TOO SMALL, pushing your false-positive rate far above α = 0.05 (you will watch it jump to 30% in our Python simulation below!).</p>
<p><strong>Intuition — keep the two variances separate, pay a small df penalty.</strong> Welch's solution is wonderfully clean: do NOT pool! Just plug s₁² and s₂² directly into the known-variance standard error √(s₁²/n₁ + s₂²/n₂). The catch is that the ratio (X̄₁ − X̄₂ − Δ₀) / √(s₁²/n₁ + s₂²/n₂) no longer follows an <em>exact</em> t distribution. Instead, it is very accurately approximated by a t distribution whose effective degrees of freedom ν is given by the <strong>Welch–Satterthwaite formula</strong>.</p>
<div class="formula"><span class="lbl">Case 2: Welch t-test &amp; Welch–Satterthwaite df (Montgomery, section 10.2)</span>SE<sub>W</sub> = √( s₁²/n₁ + s₂²/n₂ )<br>t₀* = ( x̄₁ − x̄₂ − Δ₀ ) / √( s₁²/n₁ + s₂²/n₂ )<br>ν = ( s₁²/n₁ + s₂²/n₂ )² / [ (s₁²/n₁)² / (n₁ − 1) + (s₂²/n₂)² / (n₂ − 1) ]<br><strong>Montgomery convention:</strong> if ν is not an integer, round <strong>DOWN</strong> to ⌊ν⌋</div>
<p><strong>The A-and-B calculator shortcut (saves you from 90% of typos!).</strong> That fraction for ν looks scary only if you type it all at once. Instead, compute TWO intermediate numbers FIRST and store them in memory:</p>
<ul>
<li>Let <strong>A = s₁² / n₁</strong> and <strong>B = s₂² / n₂</strong>.</li>
<li>Then <strong>SE<sub>W</sub> = √(A + B)</strong> — done in one step!</li>
<li>And <strong>ν = (A + B)² / [ A²/(n₁ − 1) + B²/(n₂ − 1) ]</strong> — clean, short, almost impossible to miskey!</li>
<li><strong>Instant sanity bound for ν:</strong> mathematically, ν ALWAYS satisfies <strong>min(n₁ − 1, n₂ − 1) ≤ ν ≤ n₁ + n₂ − 2</strong>. If n₁ = 10 and n₂ = 18, ν MUST lie between 9 and 26. If your calculator says 3.4 or 42, you dropped a square or forgot to divide by n!</li>
</ul>
<p><strong>Why does Montgomery round ν DOWN (⌊ν⌋) instead of up or to the nearest integer?</strong> Smaller degrees of freedom mean slightly heavier t-tails ⇒ slightly LARGER critical value t<sub>α/2, ⌊ν⌋</sub> ⇒ slightly wider CI and slightly harder to reject H₀. That is called being <strong>conservative</strong>: you avoid inflating the Type I error rate above α. Note that software like Python/R often uses the exact non-integer float ν directly (our <code>tk.py</code> also accepts float ν), which gives a P-value differing only in the 3rd or 4th decimal place. <strong>On MAS291 exams, ALWAYS round ν DOWN to ⌊ν⌋ per Montgomery</strong> (unless the exam prints a specific df in the given critical values).</p>
<p><strong>What if…?</strong> (a) One group's variance-over-n dominates completely (A much larger than B) ⇒ B ≈ 0 ⇒ ν ≈ A² / (A²/(n₁ − 1)) = n₁ − 1. The noisier/smaller sample becomes the bottleneck and pulls df down to its own n₁ − 1! (b) Both samples have equal size n₁ = n₂ = n and equal sample variance s₁² = s₂² ⇒ A = B ⇒ ν = (2A)² / (2A²/(n − 1)) = 2(n − 1) = n₁ + n₂ − 2 — Welch smoothly reproduces the exact pooled df!</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Compute A = s₁²/n₁ and B = s₂²/n₂</div><div class="lz-nsub">Write A and B down to at least 4 decimal places (or store in calculator memory).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Compute SE<sub>W</sub> and t₀*</div><div class="lz-nsub">SE<sub>W</sub> = √(A + B); then t₀* = (x̄₁ − x̄₂ − Δ₀) / SE<sub>W</sub>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Compute ν and round DOWN to ⌊ν⌋</div><div class="lz-nsub">ν = (A + B)² / [A²/(n₁ − 1) + B²/(n₂ − 1)]; check min(n₁−1, n₂−1) ≤ ν ≤ n₁+n₂−2; take floor ⌊ν⌋.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Compare t₀* against t at df = ⌊ν⌋</div><div class="lz-nsub">Use the same one-sided / two-sided rejection rules as pooled t, now with df = ⌊ν⌋.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting to divide by n₁ and n₂ inside Welch–Satterthwaite, or rounding ν UP.</strong> Two classic mistakes cost full points on Welch questions: (1) plugging s₁² and s₂² instead of s₁²/n₁ and s₂²/n₂ into the ν formula — that gives the wrong df whenever n₁ ≠ n₂! Always pre-compute A = s₁²/n₁ and B = s₂²/n₂. (2) Rounding ν = 9.81 UP to 10 instead of DOWN to 9. Remember Montgomery's rule: <strong>Welch df always rounds DOWN (floor ⌊ν⌋)</strong> — the opposite of sample-size n formulas (which always round UP)!</p></div>

<h3>3. Matching confidence intervals for both cases — two-sided, one-sided, width, and duality</h3>
<p>Every hypothesis test in section 10.2 has a matching 100(1 − α)% confidence interval for μ₁ − μ₂. The skeleton is always <strong>(x̄₁ − x̄₂) ± (critical t) · SE</strong> — you just plug in the SE and df that match your case:</p>
<div class="formula"><span class="lbl">100(1 − α)% Confidence Intervals for μ₁ − μ₂, variances unknown (Montgomery, section 10.2)</span><strong>Case 1 (Pooled, σ₁² = σ₂², df = n₁ + n₂ − 2):</strong><br>Two-sided CI: (x̄₁ − x̄₂) ± t<sub>α/2, n₁+n₂−2</sub> · s<sub>p</sub> · √( 1/n₁ + 1/n₂ )<br>One-sided lower bound: μ₁ − μ₂ ≥ (x̄₁ − x̄₂) − t<sub>α, n₁+n₂−2</sub> · s<sub>p</sub> · √( 1/n₁ + 1/n₂ )<br>One-sided upper bound: μ₁ − μ₂ ≤ (x̄₁ − x̄₂) + t<sub>α, n₁+n₂−2</sub> · s<sub>p</sub> · √( 1/n₁ + 1/n₂ )<br><br><strong>Case 2 (Welch, σ₁² ≠ σ₂², df = ⌊ν⌋):</strong><br>Two-sided CI: (x̄₁ − x̄₂) ± t<sub>α/2, ⌊ν⌋</sub> · √( s₁²/n₁ + s₂²/n₂ )<br>One-sided bounds: replace t<sub>α/2, ⌊ν⌋</sub> by t<sub>α, ⌊ν⌋</sub> (minus for lower bound, plus for upper bound)</div>
<ul>
<li><strong>Width W of the two-sided CI (frequent FE question!):</strong> W = Upper − Lower = <strong>2 · t<sub>α/2, df</sub> · SE</strong>. Notice that W does NOT depend on x̄₁ or x̄₂ at all — it equals TWICE the margin of error E.</li>
<li><strong>Exact duality with the two-sided t-test:</strong> At level α, the two-sided test rejects H₀: μ₁ − μ₂ = Δ₀ <strong>if and only if</strong> Δ₀ lies OUTSIDE the 100(1 − α)% two-sided CI (using the SAME case: pooled CI ↔ pooled t-test; Welch CI ↔ Welch t-test). Specifically for H₀: μ₁ = μ₂ (Δ₀ = 0):
  <ul>
    <li>CI <strong>contains 0</strong> (negative lower, positive upper) ⇒ fail to reject H₀.</li>
    <li>Entire CI is <strong>positive</strong> (L &gt; 0) ⇒ reject H₀, conclude μ₁ &gt; μ₂.</li>
    <li>Entire CI is <strong>negative</strong> (U &lt; 0) ⇒ reject H₀, conclude μ₁ &lt; μ₂.</li>
  </ul>
</li>
<li><strong>One-sided CI ↔ one-sided test:</strong> A 100(1 − α)% lower confidence bound &gt; Δ₀ is mathematically equivalent to rejecting H₀: μ₁ − μ₂ = Δ₀ in favor of H₁: μ₁ − μ₂ &gt; Δ₀ at level α.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting ×2 when asked for "width", or grabbing t<sub>α, df</sub> instead of t<sub>α/2, df</sub>.</strong> Real FE papers give you BOTH t<sub>0.05, 47</sub> = 1.68 and t<sub>0.025, 47</sub> = 2.00 for a 95% two-sided CI width. A 95% two-sided CI splits α = 0.05 into two tails of 0.025, so you MUST use t<sub>0.025, df</sub> AND multiply the margin of error by <strong>2</strong>! Margin of error E is only HALF the interval.</p></div>

<h3>4. Which test to choose on exams and at work: "assume equal variances", silent prompts, and distinguishing paired samples (lesson 9.3)</h3>
<p>Students rarely fail because they forgot how to add or multiply — they fail because they picked the <strong>wrong test</strong> from the four ways to compare two means! Walk down this 4-layer stack from top to bottom on EVERY two-mean problem:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Design</span><span class="lz-v"><strong>Are the two samples PAIRED?</strong> Same subjects/units measured twice (before &amp; after, two algorithms on the SAME inputs, left vs. right hand)? ⇒ <strong>Paired t-test</strong> (compute d<sub>i</sub> = x₁<sub>i</sub> − x₂<sub>i</sub>, df = n − 1; see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">lesson 9.3</a>). Note: if n₁ ≠ n₂, pairing is IMPOSSIBLE ⇒ go to Layer 2.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · σ known?</span><span class="lz-v"><strong>Independent samples &amp; BOTH population σ₁, σ₂ KNOWN?</strong> ⇒ <strong>Two-sample z</strong> (see <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">lesson 9.4</a>). Ignore any decoy t-values printed in the prompt.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Equal σ²?</span><span class="lz-v"><strong>Independent, σ₁, σ₂ UNKNOWN, prompt says "assume equal variances" / "same variance"?</strong> ⇒ <strong>Pooled t (Case 1)</strong>: compute s<sub>p</sub>², df = n₁ + n₂ − 2.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Unequal / default</span><span class="lz-v"><strong>Independent, σ₁, σ₂ UNKNOWN, prompt says "do not assume equal variances" / "unequal variances" — OR in real work when you do not know?</strong> ⇒ <strong>Welch t (Case 2)</strong>: SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂), df = ⌊ν⌋.</span></div>
</div>
<p>Side-by-side comparison of the three t-tests you will meet across Chapter 9:</p>
<table>
<thead><tr><th>Method</th><th>Data structure</th><th>SE formula</th><th>Degrees of freedom</th><th>When to use</th></tr></thead>
<tbody>
<tr><td><strong>Pooled t</strong> (Case 1, 9.5)</td><td>2 independent groups</td><td>s<sub>p</sub> · √(1/n₁ + 1/n₂)</td><td>n₁ + n₂ − 2</td><td>Exam says "assume equal variances"</td></tr>
<tr><td><strong>Welch t</strong> (Case 2, 9.5)</td><td>2 independent groups</td><td>√(s₁²/n₁ + s₂²/n₂)</td><td>⌊ν⌋ (Welch–Satterthwaite)</td><td>Exam says "unequal / do not assume equal variances", or industry default</td></tr>
<tr><td><strong>Paired t</strong> (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">lesson 9.3</a>)</td><td>n matched pairs (n₁ = n₂ = n)</td><td>s<sub>d</sub> / √n</td><td>n − 1</td><td>Same item/person measured twice (before/after, same benchmark inputs)</td></tr>
</tbody>
</table>
<p><strong>What if the exam prompt does NOT explicitly say whether variances are equal?</strong> First check the printed critical values at the end of the prompt — if the prompt prints t<sub>0.025, n₁+n₂−2</sub>, that immediately confirms Case 1 (pooled)! If neither wording nor df is given, check the sample spread ratio s<sub>larger</sub> / s<sub>smaller</sub>: a classic rule of thumb is that a ratio above 2 strongly signals unequal variances (use Welch). In real software engineering and data science (outside a classroom exam), modern statistical practice is crystal clear: <strong>default to Welch's t-test</strong> unless you have strong physical/domain reasons to believe σ₁² = σ₂².</p>
<p><strong>Why ignoring pairing is disastrous (preview of Example 4b):</strong> Suppose you benchmark SQL Query A versus SQL Query B on the <strong>same 8 API endpoints</strong> in your SWP391 project. Endpoint 3 is a tiny lookup (64 ms) while Endpoint 6 joins five tables (178 ms). Query B beats Query A by 4 to 9 ms on <em>every single endpoint</em>! Yet if you wrongly run an independent two-sample t-test, the huge 64-to-178 ms spread across endpoints inflates s₁ and s₂ to ~38 ms, drowning out the 6.5 ms improvement completely (P = 0.7361 — total miss!). Paired t subtracts within each endpoint first, cancelling endpoint baselines completely, and finds P = 0.000047!</p>
<div class="pitfall co-tieu-de"><p><strong>Misuse / adversarial angle — "test-shopping" (picking whichever t-test gives P &lt; 0.05).</strong> Suppose an analyst runs an A/B test on a new checkout banner. Welch t gives P = 0.062 (not significant), so the analyst silently switches to pooled t and gets P = 0.041, then reports "statistically significant!" to management — or hides the pooled assumption entirely. That is a textbook form of <strong>p-hacking</strong>: choosing the test <em>after</em> peeking at the P-value inflates your real false-positive rate well above α = 0.05. How to guard against it: lock your analysis choice (Welch t for independent groups, paired t for matched units) <strong>before</strong> collecting or inspecting the data, and inspect the CI alongside the P-value.</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Work through all four examples on paper first — difficulty climbs from standard pooled t (Example 1) to nonzero Δ₀ (Example 2), Welch–Satterthwaite floor df (Example 3), and an FE-style combo plus paired-vs-independent trap (Example 4). Every single number is verified immediately by Python.</p>

<h4>Example 1 (Case 1 — Pooled t: s<sub>p</sub>, t₀, P-value range, 95% CI and width)</h4>
<p><strong>Problem.</strong> Two production lines manufacture plastic connectors (length in mm). Random independent samples give: Line 1: n₁ = 16, x̄₁ = 42.4, s₁ = 3.2; Line 2: n₂ = 12, x̄₂ = 39.8, s₂ = 2.8. Assume both populations are normal with <strong>equal variances</strong>. At α = 0.05, (a) test whether the two lines have different mean lengths (H₀: μ₁ = μ₂ vs H₁: μ₁ ≠ μ₂), (b) build a 95% two-sided confidence interval for μ₁ − μ₂, and (c) find the width of this interval.</p>
<ul>
<li><strong>Recognise the pattern:</strong> "independent samples", only sample SDs s₁, s₂ given, "equal variances" ⇒ <strong>Case 1 (Pooled t)</strong>. "different mean" ⇒ two-sided (Δ₀ = 0, α/2 = 0.025).</li>
<li><strong>Step 1 — Degrees of freedom &amp; pooled variance:</strong><br>
df = n₁ + n₂ − 2 = 16 + 12 − 2 = <strong>26</strong>.<br>
s<sub>p</sub>² = [ (16 − 1)(3.2)² + (12 − 1)(2.8)² ] / 26 = [ 15(10.24) + 11(7.84) ] / 26 = (153.60 + 86.24) / 26 = 239.84 / 26 ≈ <strong>9.2246</strong>.</li>
<li><strong>Step 2 — Pooled standard deviation s<sub>p</sub>:</strong><br>
s<sub>p</sub> = √9.2246 ≈ <strong>3.0372</strong> mm. (Quick check: 2.8 ≤ 3.0372 ≤ 3.2, slightly closer to 3.2 because n₁ = 16 &gt; n₂ = 12 — passes!)</li>
<li><strong>Step 3 — Pooled standard error SE<sub>p</sub>:</strong><br>
SE<sub>p</sub> = 3.0372 · √(1/16 + 1/12) = 3.0372 · √(0.145833) = 3.0372 · 0.381881 ≈ <strong>1.1599</strong> mm.</li>
<li><strong>Step 4 — Test statistic t₀:</strong><br>
t₀ = (42.4 − 39.8 − 0) / 1.1599 = 2.6 / 1.1599 ≈ <strong>2.2417</strong>.</li>
<li><strong>Step 5 — Critical value, P-value &amp; decision:</strong><br>
From Montgomery's t-table at df = 26: t<sub>0.025, 26</sub> = 2.056 and t<sub>0.01, 26</sub> = 2.479.<br>
Because |t₀| = 2.2417 &gt; 2.056 ⇒ <strong>Reject H₀</strong> at α = 0.05.<br>
Table P-value range: since 2.056 &lt; 2.2417 &lt; 2.479, one tail lies between 0.01 and 0.025, so the two-sided P-value satisfies <strong>0.02 &lt; P &lt; 0.05</strong> (Python exact: <strong>P = 0.0337</strong>).</li>
<li><strong>Step 6 — 95% two-sided CI and width W:</strong><br>
Using exact Python t<sub>0.025, 26</sub> = 2.0555: E = 2.0555 × 1.1599 = 2.3841 ⇒ 95% CI = 2.6 ± 2.3841 = <strong>(0.2159, 4.9841)</strong> mm; width W = 2 × 2.3841 = <strong>4.7682</strong> mm.<br>
<em>Rounding note:</em> using the 3-decimal table value t<sub>0.025, 26</sub> = 2.056 gives CI = <strong>(0.2153, 4.9847)</strong> and width <strong>4.7693</strong> (tiny 0.0011 table-rounding gap; both choices match standard exam precision).</li>
<li><strong>Conclusion in words:</strong> At α = 0.05, there is sufficient evidence that the two production lines have different mean connector lengths; Line 1 averages between 0.22 mm and 4.98 mm longer than Line 2 (note 0 is NOT inside the 95% CI, confirming our rejection!).</li>
</ul>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Example 1: Two production lines, unknown equal variances (Case 1 - Pooled t)
n1, xbar1, s1 = 16, 42.4, 3.2
n2, xbar2, s2 = 12, 39.8, 2.8
alpha = 0.05
delta0 = 0.0

df = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
sp = math.sqrt(sp2)
se_p = sp * math.sqrt(1 / n1 + 1 / n2)
t0 = (xbar1 - xbar2 - delta0) / se_p

t_crit = t_ppf(1 - alpha / 2, df)
p_val = 2 * (1 - t_cdf(abs(t0), df))

# 95% two-sided CI and width
me = t_crit * se_p
ci_lo = (xbar1 - xbar2) - me
ci_hi = (xbar1 - xbar2) + me
width = 2 * me

# Table critical values around t0 for P-value bracket
t_0025 = t_ppf(0.975, df)
t_001 = t_ppf(0.99, df)

print(f"df = {df}")
print(f"s_p^2 = {sp2:.4f}")
print(f"s_p   = {sp:.4f}  (check: {min(s1, s2)} &lt;= {sp:.4f} &lt;= {max(s1, s2)})")
print(f"SE_p  = {se_p:.4f}")
print(f"t0    = {t0:.4f}")
print(f"t_(0.025, {df}) = {t_crit:.4f}  (table 3 d.p.: {t_0025:.3f})")
print(f"t_(0.01,  {df}) = {t_001:.4f}  (table 3 d.p.: {t_001:.3f})")
print(f"Exact two-sided P-value = {p_val:.4f}")
print(f"Decision at alpha = 0.05: {'Reject H0' if abs(t0) &gt; t_crit else 'Fail to reject H0'}")
print(f"95% CI (Python t_crit)  = ({ci_lo:.4f}, {ci_hi:.4f})")
print(f"Width W (Python t_crit) = {width:.4f}")

# Compare with 3-decimal table value t_(0.025, 26) = 2.056
t_tab = round(t_crit, 3)
me_tab = t_tab * se_p
print(f"95% CI (table t={t_tab:.3f}) = ({(xbar1 - xbar2) - me_tab:.4f}, {(xbar1 - xbar2) + me_tab:.4f})")
print(f"Width W (table t={t_tab:.3f}) = {2 * me_tab:.4f}")</code></pre>
<div class="out">df = 26
s_p^2 = 9.2246
s_p   = 3.0372  (check: 2.8 &lt;= 3.0372 &lt;= 3.2)
SE_p  = 1.1599
t0    = 2.2417
t_(0.025, 26) = 2.0555  (table 3 d.p.: 2.056)
t_(0.01,  26) = 2.4786  (table 3 d.p.: 2.479)
Exact two-sided P-value = 0.0337
Decision at alpha = 0.05: Reject H0
95% CI (Python t_crit)  = (0.2159, 4.9841)
Width W (Python t_crit) = 4.7682
95% CI (table t=2.056) = (0.2153, 4.9847)
Width W (table t=2.056) = 4.7693</div>

<h4>Example 2 (Case 1 — Pooled t, one-sided test with nonzero Δ₀ = 10 ms)</h4>
<p><strong>Problem.</strong> On cuongthai.com (hypothetical data), you add a Redis cache to an article-feed endpoint and measure two independent groups of requests: Group 1 (no cache): n₁ = 20, x̄₁ = 148.5 ms, s₁ = 18.0 ms; Group 2 (Redis cache): n₂ = 25, x̄₂ = 131.0 ms, s₂ = 15.5 ms. Assume normal populations with <strong>equal variances</strong>. Adding Redis is only worth the extra RAM if it cuts mean latency by <strong>more than 10 ms</strong>. Test this claim at α = 0.05 and compute the 95% one-sided lower confidence bound for μ₁ − μ₂.</p>
<ul>
<li><strong>Recognise the pattern:</strong> Lock 1 = no cache (slower), 2 = Redis (faster). "cuts latency by more than 10 ms" ⇒ μ₁ − μ₂ &gt; 10 ⇒ <strong>H₀: μ₁ − μ₂ = 10, H₁: μ₁ − μ₂ &gt; 10</strong> (upper-tailed, Δ₀ = 10). "equal variances" ⇒ <strong>Case 1 (Pooled t)</strong>.</li>
<li><strong>Step 1 — df &amp; pooled variance:</strong><br>
df = 20 + 25 − 2 = <strong>43</strong>.<br>
s<sub>p</sub>² = [ 19(18.0)² + 24(15.5)² ] / 43 = (6156.0 + 5766.0) / 43 = 11922.0 / 43 ≈ <strong>277.2558</strong>.<br>
s<sub>p</sub> = √277.2558 ≈ <strong>16.6510</strong> ms.</li>
<li><strong>Step 2 — SE<sub>p</sub> &amp; t₀:</strong><br>
1/20 + 1/25 = 0.05 + 0.04 = 0.09 ⇒ √0.09 = 0.3 exactly!<br>
SE<sub>p</sub> = 16.6510 × 0.3 ≈ <strong>4.9953</strong> ms.<br>
Observed drop: x̄₁ − x̄₂ = 148.5 − 131.0 = 17.5 ms.<br>
t₀ = (17.5 − 10.0) / 4.9953 = 7.5 / 4.9953 ≈ <strong>1.5014</strong>.</li>
<li><strong>Step 3 — Critical value, P-value &amp; decision:</strong><br>
One-sided critical value at α = 0.05, df = 43: t<sub>0.05, 43</sub> ≈ <strong>1.6811</strong> (table: 1.681).<br>
Since t₀ = 1.5014 &lt; 1.6811 (exact upper-tailed P = <strong>0.0703</strong> &gt; 0.05) ⇒ <strong>Fail to reject H₀</strong>!</li>
<li><strong>Step 4 — 95% one-sided lower confidence bound:</strong><br>
Lower bound = (x̄₁ − x̄₂) − t<sub>0.05, 43</sub> · SE<sub>p</sub> = 17.5 − 1.6811 × 4.9953 ≈ <strong>9.1025 ms</strong> (with table 1.681: <strong>9.1029 ms</strong>). Because the lower bound 9.1025 ms is BELOW 10 ms, 10 ms is still plausible — exact agreement with our test!</li>
<li><strong>Conclusion in words:</strong> Even though the sample average dropped by 17.5 ms, with n₁ = 20 and n₂ = 25 the noise (SE ≈ 5 ms) is still too large to prove at α = 0.05 that the true speedup exceeds 10 ms. You should collect larger samples before paying for Redis!</li>
</ul>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Example 2: Redis cache latency test on cuongthai.com (hypothetical), equal variances, Delta0 = 10 ms
# Group 1 = no cache (old), Group 2 = Redis cache (new)
# H0: mu1 - mu2 = 10, H1: mu1 - mu2 &gt; 10 (upper-tailed)
n1, xbar1, s1 = 20, 148.5, 18.0
n2, xbar2, s2 = 25, 131.0, 15.5
delta0 = 10.0
alpha = 0.05

df = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
sp = math.sqrt(sp2)
se_p = sp * math.sqrt(1 / n1 + 1 / n2)
t0 = (xbar1 - xbar2 - delta0) / se_p

t_crit = t_ppf(1 - alpha, df)
p_val = 1 - t_cdf(t0, df)

# 95% one-sided lower confidence bound for mu1 - mu2
lcb = (xbar1 - xbar2) - t_crit * se_p

# Compare with table value t_(0.05, 43) rounded to 3 d.p.
t_tab = round(t_crit, 3)
lcb_tab = (xbar1 - xbar2) - t_tab * se_p

print(f"df = {df}")
print(f"s_p^2 = {sp2:.4f}")
print(f"s_p   = {sp:.4f}")
print(f"SE_p  = {se_p:.4f}")
print(f"xbar1 - xbar2 = {xbar1 - xbar2:.4f} ms")
print(f"t0    = {t0:.4f}")
print(f"t_(0.05, {df}) = {t_crit:.4f}  (table 3 d.p.: {t_tab:.3f})")
print(f"Exact upper-tailed P-value = {p_val:.4f}")
print(f"Decision at alpha = 0.05: {'Reject H0' if t0 &gt; t_crit else 'Fail to reject H0'}")
print(f"95% Lower Bound (Python) = {lcb:.4f} ms")
print(f"95% Lower Bound (table)  = {lcb_tab:.4f} ms")</code></pre>
<div class="out">df = 43
s_p^2 = 277.2558
s_p   = 16.6510
SE_p  = 4.9953
xbar1 - xbar2 = 17.5000 ms
t0    = 1.5014
t_(0.05, 43) = 1.6811  (table 3 d.p.: 1.681)
Exact upper-tailed P-value = 0.0703
Decision at alpha = 0.05: Fail to reject H0
95% Lower Bound (Python) = 9.1025 ms
95% Lower Bound (table)  = 9.1029 ms</div>

<h4>Example 3 (Case 2 — Welch t with Welch–Satterthwaite ⌊ν⌋, upper-tailed test &amp; 95% CI)</h4>
<p><strong>Problem.</strong> Two battery suppliers for IoT temperature sensors are tested independently (battery life in hours): Supplier 1: n₁ = 10, x̄₁ = 64.2, s₁ = 8.4; Supplier 2: n₂ = 18, x̄₂ = 57.6, s₂ = 3.6. Both populations are approximately normal, and we <strong>do NOT assume equal variances</strong> (notice s₁/s₂ = 8.4/3.6 = 2.33 &gt; 2!). (a) Test H₀: μ₁ = μ₂ vs H₁: μ₁ &gt; μ₂ at α = 0.05 using Montgomery's convention; (b) build a 95% two-sided confidence interval for μ₁ − μ₂.</p>
<ul>
<li><strong>Recognise the pattern:</strong> "do NOT assume equal variances" ⇒ <strong>Case 2 (Welch t)</strong>.</li>
<li><strong>Step 1 — Pre-compute A and B:</strong><br>
A = s₁² / n₁ = 8.4² / 10 = 70.56 / 10 = <strong>7.0560</strong>.<br>
B = s₂² / n₂ = 3.6² / 18 = 12.96 / 18 = <strong>0.7200</strong>.</li>
<li><strong>Step 2 — Welch SE<sub>W</sub> and t₀*:</strong><br>
SE<sub>W</sub> = √(A + B) = √(7.0560 + 0.7200) = √7.7760 ≈ <strong>2.7885</strong> hours.<br>
t₀* = (64.2 − 57.6 − 0) / 2.7885 = 6.6 / 2.7885 ≈ <strong>2.3668</strong>.</li>
<li><strong>Step 3 — Welch–Satterthwaite degrees of freedom ν (round DOWN!):</strong><br>
Numerator: (A + B)² = 7.7760² ≈ 60.4662.<br>
Denominator: A²/(n₁ − 1) + B²/(n₂ − 1) = 7.0560² / 9 + 0.7200² / 17 = 5.5319 + 0.0305 = 5.5624.<br>
ν = 60.4662 / 5.5624 ≈ <strong>10.8705</strong>.<br>
Sanity check: min(9, 17) = 9 ≤ 10.8705 ≤ 26 — passes! Notice how the smaller, noisier group (n₁ = 10, s₁ = 8.4) dragged df all the way down from 26 to ~10.87!<br>
<strong>Montgomery floor:</strong> ⌊10.8705⌋ = <strong>10</strong>.</li>
<li><strong>Step 4 — Decision at α = 0.05 (upper-tailed):</strong><br>
t<sub>0.05, 10</sub> = <strong>1.8125</strong> (table: 1.812). Because t₀* = 2.3668 &gt; 1.812 ⇒ <strong>Reject H₀</strong>.<br>
Exact P-value with df = 10 is <strong>0.0197</strong> (using float df = 10.8705 gives 0.0188 — virtually identical!).</li>
<li><strong>Step 5 — 95% two-sided Welch CI (df = 10):</strong><br>
t<sub>0.025, 10</sub> = 2.2281 (table: 2.228).<br>
CI = 6.6 ± 2.2281 × 2.7885 = 6.6 ± 6.2133 = <strong>(0.3867, 12.8133)</strong> hours (with table 2.228: (0.3871, 12.8129)).</li>
<li><strong>Look what would go wrong if you mistakenly pooled:</strong> Python below shows pooled t gives SE<sub>p</sub> = 2.2622 (too small!), t₀ = 2.9175, and P = 0.0036 — overstating evidence by more than 5× because the larger, quieter group hid Supplier 1's large variance!</li>
</ul>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Example 3: IoT sensor battery life (hours), unequal variances (Case 2 - Welch t)
# H0: mu1 - mu2 = 0, H1: mu1 - mu2 &gt; 0 at alpha = 0.05
n1, xbar1, s1 = 10, 64.2, 8.4
n2, xbar2, s2 = 18, 57.6, 3.6
alpha = 0.05

A = s1**2 / n1
B = s2**2 / n2
se_w = math.sqrt(A + B)
t0_star = (xbar1 - xbar2) / se_w

nu_raw = (A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1))
nu_floor = math.floor(nu_raw)

# Montgomery convention: use floored integer df = nu_floor
t_crit_one = t_ppf(1 - alpha, nu_floor)
p_val_floor = 1 - t_cdf(t0_star, nu_floor)
p_val_raw = 1 - t_cdf(t0_star, nu_raw)

# 95% two-sided CI with floored df
t_crit_two = t_ppf(1 - alpha / 2, nu_floor)
ci_lo = (xbar1 - xbar2) - t_crit_two * se_w
ci_hi = (xbar1 - xbar2) + t_crit_two * se_w

# What if someone mistakenly used pooled t?
df_pool = n1 + n2 - 2
sp = math.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_pool)
se_pool = sp * math.sqrt(1 / n1 + 1 / n2)
t0_pool = (xbar1 - xbar2) / se_pool
p_pool = 1 - t_cdf(t0_pool, df_pool)

print(f"A = s1^2/n1 = {A:.4f}")
print(f"B = s2^2/n2 = {B:.4f}")
print(f"SE_W = sqrt(A + B) = {se_w:.4f}")
print(f"t0*  = {t0_star:.4f}")
print(f"nu (raw Welch-Satterthwaite) = {nu_raw:.4f}")
print(f"nu (Montgomery floor)        = {nu_floor}  (bounds: {min(n1-1, n2-1)} &lt;= {nu_raw:.4f} &lt;= {n1+n2-2})")
print(f"t_(0.05, {nu_floor}) = {t_crit_one:.4f}  (table 3 d.p.: {t_crit_one:.3f})")
print(f"P-value (df={nu_floor} floor) = {p_val_floor:.4f}")
print(f"P-value (df={nu_raw:.4f} raw) = {p_val_raw:.4f}")
print(f"Decision at alpha = 0.05: {'Reject H0' if t0_star &gt; t_crit_one else 'Fail to reject H0'}")
print(f"t_(0.025, {nu_floor}) = {t_crit_two:.4f}  (table 3 d.p.: {t_crit_two:.3f})")
print(f"95% Welch CI (df={nu_floor})  = ({ci_lo:.4f}, {ci_hi:.4f})")
print(f"--- If mistakenly pooled (df={df_pool}) ---")
print(f"s_p = {sp:.4f}, SE_p = {se_pool:.4f}, t0_pool = {t0_pool:.4f}, P_pool = {p_pool:.4f}")</code></pre>
<div class="out">A = s1^2/n1 = 7.0560
B = s2^2/n2 = 0.7200
SE_W = sqrt(A + B) = 2.7885
t0*  = 2.3668
nu (raw Welch-Satterthwaite) = 10.8705
nu (Montgomery floor)        = 10  (bounds: 9 &lt;= 10.8705 &lt;= 26)
t_(0.05, 10) = 1.8125  (table 3 d.p.: 1.812)
P-value (df=10 floor) = 0.0197
P-value (df=10.8705 raw) = 0.0188
Decision at alpha = 0.05: Reject H0
t_(0.025, 10) = 2.2281  (table 3 d.p.: 2.228)
95% Welch CI (df=10)  = (0.3867, 12.8133)
--- If mistakenly pooled (df=26) ---
s_p = 5.7357, SE_p = 2.2622, t0_pool = 2.9175, P_pool = 0.0036</div>

<h4>Example 4 (FE-level combo: pooled CI width + spotting paired vs. independent data)</h4>
<p><strong>Part (a) — FE pooled combo:</strong> Random samples of rod lengths (cm) from two plants give Plant 1: n₁ = 22, x̄₁ = 12.4, s₁ = 1.45; Plant 2: n₂ = 18, x̄₂ = 11.7, s₂ = 1.95. Assume equal variances. Find (i) s<sub>p</sub>, (ii) t₀ for H₀: μ₁ = μ₂, and (iii) the <strong>width</strong> of the 99% two-sided CI for μ₁ − μ₂ (given t<sub>0.005, 38</sub> = 2.712).</p>
<ul>
<li>df = 22 + 18 − 2 = 38.</li>
<li>s<sub>p</sub>² = [ 21(1.45)² + 17(1.95)² ] / 38 = (44.1525 + 64.6425) / 38 = 108.7950 / 38 ≈ 2.8630 ⇒ s<sub>p</sub> = <strong>1.6920</strong> cm.</li>
<li>SE<sub>p</sub> = 1.6920 · √(1/22 + 1/18) = 1.6920 · 0.317821 ≈ <strong>0.5378</strong> cm.</li>
<li>t₀ = (12.4 − 11.7) / 0.5378 = 0.7 / 0.5378 ≈ <strong>1.3017</strong>.</li>
<li>99% CI width: W = 2 · t<sub>0.005, 38</sub> · SE<sub>p</sub> = 2 × 2.712 × 0.5378 ≈ <strong>2.9169</strong> cm (exact Python t = 2.7116 gives <strong>2.9164</strong> cm).</li>
</ul>
<p><strong>Part (b) — Why you MUST NOT run Lesson 9.5 on paired data:</strong> A backend engineer benchmarks Query A and Query B on the <strong>same 8 endpoints</strong> (latency in ms): Query A = [82, 115, 64, 140, 95, 178, 72, 130]; Query B = [76, 108, 60, 131, 90, 169, 68, 122]. Notice that Query B is faster on ALL 8 endpoints by d<sub>i</sub> = [6, 7, 4, 9, 5, 9, 4, 8] ms!</p>
<ul>
<li><strong>Correct (Paired t, lesson 9.3, df = 7):</strong> d̄ = 6.5000 ms, s<sub>d</sub> = 2.0702 ms, SE = 2.0702/√8 = 0.7319 ms, t₀ = 6.5 / 0.7319 = <strong>8.8807</strong>, P = <strong>0.000047</strong> ⇒ overwhelming proof that Query B is faster!</li>
<li><strong>Wrong (Independent pooled t, df = 14):</strong> x̄₁ − x̄₂ = 6.5000 ms, s₁ = 38.7593, s₂ = 36.8355, SE<sub>p</sub> = <strong>18.9048 ms</strong> (26× bigger!), t₀ = <strong>0.3438</strong>, P = <strong>0.7361</strong> ⇒ completely misses the real speedup!</li>
</ul>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

# Example 4a: FE-style pooled problem (s_p, t0, width of 99% CI)
n1, xbar1, s1 = 22, 12.4, 1.45
n2, xbar2, s2 = 18, 11.7, 1.95
df_a = n1 + n2 - 2
sp2_a = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_a
sp_a = math.sqrt(sp2_a)
se_a = sp_a * math.sqrt(1 / n1 + 1 / n2)
t0_a = (xbar1 - xbar2) / se_a
t_crit_99 = t_ppf(0.995, df_a)
width_99 = 2 * t_crit_99 * se_a
t_tab_99 = round(t_crit_99, 3)
width_99_tab = 2 * t_tab_99 * se_a

print("=== Part 4a (FE pooled combo) ===")
print(f"df = {df_a}")
print(f"s_p^2 = {sp2_a:.4f}, s_p = {sp_a:.4f}")
print(f"SE_p  = {se_a:.4f}")
print(f"t0    = {t0_a:.4f}")
print(f"t_(0.005, {df_a}) = {t_crit_99:.4f} (table 3 d.p.: {t_tab_99:.3f})")
print(f"99% CI Width (Python) = {width_99:.4f}")
print(f"99% CI Width (table)  = {width_99_tab:.4f}")

# Example 4b: Same 8 API endpoints tested with Query A vs Query B (paired vs wrong independent)
query_a = [82, 115, 64, 140, 95, 178, 72, 130]
query_b = [76, 108, 60, 131, 90, 169, 68, 122]
diffs = [a - b for a, b in zip(query_a, query_b)]

# Correct: Paired t-test (df = n - 1 = 7)
n_pairs = len(diffs)
d_bar = mean(diffs)
s_d = stdev(diffs)
se_pair = s_d / math.sqrt(n_pairs)
t_pair = d_bar / se_pair
p_pair = 2 * (1 - t_cdf(abs(t_pair), n_pairs - 1))

# Wrong: Treating as two independent samples (pooled t, df = 14)
m1, m2 = mean(query_a), mean(query_b)
sd1, sd2 = stdev(query_a), stdev(query_b)
df_ind = len(query_a) + len(query_b) - 2
sp_ind = math.sqrt(((len(query_a) - 1) * sd1**2 + (len(query_b) - 1) * sd2**2) / df_ind)
se_ind = sp_ind * math.sqrt(1 / len(query_a) + 1 / len(query_b))
t_ind = (m1 - m2) / se_ind
p_ind = 2 * (1 - t_cdf(abs(t_ind), df_ind))

print("=== Part 4b (Paired vs Wrong Independent on 8 endpoints) ===")
print(f"d_i = {diffs}")
print(f"Paired (CORRECT): d_bar = {d_bar:.4f}, s_d = {s_d:.4f}, SE = {se_pair:.4f}, t0 = {t_pair:.4f}, df = {n_pairs-1}, P = {p_pair:.6f}")
print(f"Indep  (WRONG):   m1-m2 = {m1-m2:.4f}, s1 = {sd1:.4f}, s2 = {sd2:.4f}, SE = {se_ind:.4f}, t0 = {t_ind:.4f}, df = {df_ind}, P = {p_ind:.4f}")</code></pre>
<div class="out">=== Part 4a (FE pooled combo) ===
df = 38
s_p^2 = 2.8630, s_p = 1.6920
SE_p  = 0.5378
t0    = 1.3017
t_(0.005, 38) = 2.7116 (table 3 d.p.: 2.712)
99% CI Width (Python) = 2.9164
99% CI Width (table)  = 2.9169
=== Part 4b (Paired vs Wrong Independent on 8 endpoints) ===
d_i = [6, 7, 4, 9, 5, 9, 4, 8]
Paired (CORRECT): d_bar = 6.5000, s_d = 2.0702, SE = 0.7319, t0 = 8.8807, df = 7, P = 0.000047
Indep  (WRONG):   m1-m2 = 6.5000, s1 = 38.7593, s2 = 36.8355, SE = 18.9048, t0 = 0.3438, df = 14, P = 0.7361</div>

<h3>🐍 Check it with Python</h3>
<p>Instead of taking "use Welch when variances differ" on faith, let us <strong>prove it by Monte Carlo simulation</strong>! The script below includes two reusable helper functions (<code>pooled_t_test</code> and <code>welch_t_test</code>) and simulates 4,000 experiments where <strong>H₀ is TRUE (μ₁ = μ₂ = 50)</strong> at target significance level α = 0.05. An honest test should falsely reject H₀ about 5% (0.0500) of the time. Watch what happens across three scenarios:</p>
<p><strong>How to run on your machine:</strong> put <code>tk.py</code> and this script (save as <code>sim_t.py</code>) in the same folder, then run <code>python3 sim_t.py</code> (Mac/Linux) or <code>py sim_t.py</code> (Windows). Uses Python 3 standard library only.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import t_cdf, t_ppf

def pooled_t_test(xbar1, s1, n1, xbar2, s2, n2, delta0=0.0, alpha=0.05):
    df = n1 + n2 - 2
    sp = math.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df)
    se = sp * math.sqrt(1 / n1 + 1 / n2)
    t0 = (xbar1 - xbar2 - delta0) / se
    p_val = 2 * (1 - t_cdf(abs(t0), df))
    t_crit = t_ppf(1 - alpha / 2, df)
    ci = ((xbar1 - xbar2) - t_crit * se, (xbar1 - xbar2) + t_crit * se)
    return {"sp": sp, "se": se, "df": df, "t0": t0, "p": p_val, "ci": ci}

def welch_t_test(xbar1, s1, n1, xbar2, s2, n2, delta0=0.0, alpha=0.05):
    A, B = s1**2 / n1, s2**2 / n2
    se = math.sqrt(A + B)
    t0 = (xbar1 - xbar2 - delta0) / se
    nu_raw = (A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1))
    df = math.floor(nu_raw)
    p_val = 2 * (1 - t_cdf(abs(t0), df))
    t_crit = t_ppf(1 - alpha / 2, df)
    ci = ((xbar1 - xbar2) - t_crit * se, (xbar1 - xbar2) + t_crit * se)
    return {"se": se, "nu_raw": nu_raw, "df": df, "t0": t0, "p": p_val, "ci": ci}

# Monte Carlo: true mu1 = mu2 = 50 (H0 is TRUE), target two-sided alpha = 0.05
# Compare false-positive rate (empirical Type I error) of Pooled t vs Welch t
random.seed(291)
N_SIM = 4000
alpha = 0.05
t_cache = {}

def get_t_crit(df):
    if df not in t_cache:
        t_cache[df] = t_ppf(1 - alpha / 2, df)
    return t_cache[df]

scenarios = [
    ("Equal var (n1=8, s1=10; n2=32, s2=10)", 8, 10.0, 32, 10.0),
    ("Small n, BIG var (n1=8, s1=20; n2=32, s2=5)", 8, 20.0, 32, 5.0),
    ("Large n, BIG var (n1=32, s1=20; n2=8, s2=5)", 32, 20.0, 8, 5.0),
]

print("Monte Carlo Type I Error Rate (H0 true: mu1 = mu2 = 50, target alpha = 0.0500)")
print("Each '#' represents 0.01 (1 percentage point) of false positives:")
print("-" * 76)

for label, n1, sig1, n2, sig2 in scenarios:
    rej_pool = 0
    rej_welch = 0
    df_pool = n1 + n2 - 2
    t_crit_pool = get_t_crit(df_pool)
    for _ in range(N_SIM):
        g1 = [random.gauss(50.0, sig1) for _ in range(n1)]
        g2 = [random.gauss(50.0, sig2) for _ in range(n2)]
        m1, s1 = mean(g1), stdev(g1)
        m2, s2 = mean(g2), stdev(g2)
        # Pooled t
        sp = math.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_pool)
        t_p = (m1 - m2) / (sp * math.sqrt(1 / n1 + 1 / n2))
        if abs(t_p) &gt; t_crit_pool:
            rej_pool += 1
        # Welch t (Montgomery floored df)
        A, B = s1**2 / n1, s2**2 / n2
        t_w = (m1 - m2) / math.sqrt(A + B)
        df_w = math.floor((A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1)))
        if abs(t_w) &gt; get_t_crit(df_w):
            rej_welch += 1
    rate_p = rej_pool / N_SIM
    rate_w = rej_welch / N_SIM
    bar_p = "#" * round(rate_p * 100)
    bar_w = "#" * round(rate_w * 100)
    print(f"Scenario: {label}")
    print(f"  Pooled t : {rate_p:.4f} | {bar_p}")
    print(f"  Welch  t : {rate_w:.4f} | {bar_w}")</code></pre>
<div class="out">Monte Carlo Type I Error Rate (H0 true: mu1 = mu2 = 50, target alpha = 0.0500)
Each '#' represents 0.01 (1 percentage point) of false positives:
----------------------------------------------------------------------------
Scenario: Equal var (n1=8, s1=10; n2=32, s2=10)
  Pooled t : 0.0483 | #####
  Welch  t : 0.0488 | #####
Scenario: Small n, BIG var (n1=8, s1=20; n2=32, s2=5)
  Pooled t : 0.3020 | ##############################
  Welch  t : 0.0430 | ####
Scenario: Large n, BIG var (n1=32, s1=20; n2=8, s2=5)
  Pooled t : 0.0008 | 
  Welch  t : 0.0460 | #####</div>
<p><strong>Stare at that bar chart!</strong> When variances truly match (Scenario 1), Welch matches Pooled almost identically (0.0488 vs 0.0483). When the smaller group has the bigger variance (Scenario 2 — very common in canary deployments!), Pooled t blows up to a <strong>30.20% false-positive rate</strong> (six times your advertised α = 0.05!), while Welch stays safely at 0.0430. When the larger group has the bigger variance (Scenario 3), Pooled t collapses to 0.0008 (almost blind to real differences!), while Welch holds right at 0.0460. One chart explains why Welch is the default across modern data science.</p>

<h3>🎯 What the exam asks</h3>
<p>Across recent MAS291 Progress Test 3 and Final Exam papers, Montgomery section 10.2 consistently appears in five clear question types: (1) compute the <strong>pooled standard deviation s<sub>p</sub></strong> directly from n₁, s₁, n₂, s₂; (2) compute the <strong>pooled test statistic t₀</strong> for H₀: μ₁ = μ₂ (or with nonzero Δ₀); (3) compute a <strong>two-sided CI or its width</strong> when equal variances are assumed (with decoy one-sided t or z critical values printed); (4) compute <strong>Welch–Satterthwaite df ⌊ν⌋</strong> and <strong>t₀*</strong> when variances are unequal; and (5) choose the right procedure (z vs pooled t vs Welch t vs paired t) from the wording.</p>

<p><strong>Practice MCQs (exam style — fresh numbers, every option verified in Python):</strong></p>
<ol>
<li><strong>(Pooled standard deviation s<sub>p</sub>)</strong> Two independent random samples from normal populations with equal variances give n₁ = 19, x̄₁ = 51.2, s₁ = 2.4 and n₂ = 15, x̄₂ = 49.8, s₂ = 3.6. What is the pooled standard deviation s<sub>p</sub>?<br>
A. 8.910 &nbsp;&nbsp; B. 2.985 &nbsp;&nbsp; C. 3.000 &nbsp;&nbsp; D. 3.059<br>
<strong>Answer: B (2.985).</strong> df = 19 + 15 − 2 = 32; s<sub>p</sub>² = [18(2.4)² + 14(3.6)²] / 32 = (103.68 + 181.44)/32 = 285.12/32 = 8.9100 ⇒ s<sub>p</sub> = √8.9100 = <strong>2.9850</strong>.<br>
<em>Why the decoys tempt you:</em> A (8.910) is s<sub>p</sub>² (forgot the square root — fails the sanity bound 2.4 ≤ s<sub>p</sub> ≤ 3.6!). C (3.000) is the plain average (2.4 + 3.6)/2. D (3.059) is the unweighted √((2.4² + 3.6²)/2), ignoring that n₁ ≠ n₂.</li>

<li><strong>(Pooled test statistic t₀)</strong> Two independent samples from normal populations with the same variance yield n₁ = 20, x̄₁ = 74.5, s₁ = 4.0 and n₂ = 25, x̄₂ = 71.2, s₂ = 4.6. Find the test statistic t₀ to test H₀: μ₁ = μ₂.<br>
A. −2.53 &nbsp;&nbsp; B. 1.82 &nbsp;&nbsp; C. 2.53 &nbsp;&nbsp; D. 0.58<br>
<strong>Answer: C (2.53).</strong> df = 43; s<sub>p</sub>² = [19(16) + 24(21.16)] / 43 = 811.84/43 = 18.8800 ⇒ s<sub>p</sub> = 4.3451; SE<sub>p</sub> = 4.3451 · √(1/20 + 1/25) = 4.3451 × 0.3 = 1.3035; t₀ = (74.5 − 71.2) / 1.3035 = <strong>2.5316 ≈ 2.53</strong>.<br>
<em>Why the decoys tempt you:</em> A (−2.53) swapped x̄₂ − x̄₁ instead of x̄₁ − x̄₂. B (1.82) added individual standard errors s₁/√n₁ + s₂/√n₂ instead of pooling. D (0.58) forgot the square root on s<sub>p</sub>² inside SE!</li>

<li><strong>(Width of a 95% pooled CI)</strong> Independent samples from two normal populations with equal variances give n₁ = 18, x̄₁ = 10.5, s₁ = 1.6 and n₂ = 14, x̄₂ = 11.2, s₂ = 2.2. Given t<sub>0.05, 30</sub> = 1.697, t<sub>0.025, 30</sub> = 2.042, z<sub>0.025</sub> = 1.960, what is the <strong>width</strong> of the 95% two-sided confidence interval for μ₁ − μ₂?<br>
A. 1.3706 &nbsp;&nbsp; B. 2.2781 &nbsp;&nbsp; C. 2.6312 &nbsp;&nbsp; D. 2.7413<br>
<strong>Answer: D (2.7413).</strong> df = 18 + 14 − 2 = 30; s<sub>p</sub>² = [17(2.56) + 13(4.84)] / 30 = 106.44/30 = 3.5480 ⇒ s<sub>p</sub> = 1.8836; SE<sub>p</sub> = 1.8836 · √(1/18 + 1/14) = 0.6712; Width = 2 · t<sub>0.025, 30</sub> · SE<sub>p</sub> = 2 × 2.042 × 0.6712 = <strong>2.7413</strong> (exact Python t = 2.0423 gives 2.7416).<br>
<em>Why the decoys tempt you:</em> A (1.3706) is only the margin of error E (forgot ×2!). B (2.2781) used one-sided t<sub>0.05, 30</sub> = 1.697. C (2.6312) used z<sub>0.025</sub> = 1.960 even though σ₁, σ₂ are unknown.</li>

<li><strong>(Welch–Satterthwaite df and t₀*)</strong> Two independent samples from normal populations with <strong>unequal variances</strong> give n₁ = 9, x̄₁ = 88.0, s₁ = 9.0 and n₂ = 16, x̄₂ = 81.5, s₂ = 4.0. Using Montgomery's convention, find the test statistic t₀* and degrees of freedom ν for testing H₀: μ₁ = μ₂.<br>
A. t₀* = 2.0555, df = 9 &nbsp;&nbsp; B. t₀* = 2.0555, df = 10 &nbsp;&nbsp; C. t₀* = 2.0555, df = 23 &nbsp;&nbsp; D. t₀* = 2.0555, df = 11<br>
<strong>Answer: A (t₀* = 2.0555, df = 9).</strong> A = 9²/9 = 9.0, B = 4²/16 = 1.0 ⇒ SE<sub>W</sub> = √(9 + 1) = √10 = 3.1623 ⇒ t₀* = (88.0 − 81.5)/3.1623 = <strong>2.0555</strong>. ν = (9 + 1)² / (9²/8 + 1²/15) = 100 / (10.125 + 0.0667) = 100 / 10.1917 = 9.8119 ⇒ Montgomery rounds <strong>DOWN</strong> to <strong>⌊ν⌋ = 9</strong>.<br>
<em>Why the decoys tempt you:</em> B (df = 10) rounded 9.8119 UP instead of DOWN. C (df = 23) used pooled df = n₁ + n₂ − 2. D (df = 11) forgot to divide by n₁ and n₂ inside the Welch–Satterthwaite formula (giving 11.24 → 11)!</li>

<li><strong>(Nonzero Δ₀ and one-sided critical value)</strong> Independent samples compare compile times (seconds) of an old vs. new compiler: Old (group 1): n₁ = 15, x̄₁ = 34.0, s₁ = 4.2; New (group 2): n₂ = 15, x̄₂ = 28.5, s₂ = 3.8. Assume equal variances. At α = 0.05, test whether the new compiler cuts mean build time by <strong>more than 3 seconds</strong> (H₀: μ₁ − μ₂ = 3 vs H₁: μ₁ − μ₂ &gt; 3). Given t<sub>0.05, 28</sub> = 1.701 and t<sub>0.025, 28</sub> = 2.048.<br>
A. t₀ = 3.7609; reject H₀ &nbsp;&nbsp; B. t₀ = 1.7095; fail to reject H₀ &nbsp;&nbsp; C. t₀ = 1.7095; reject H₀ &nbsp;&nbsp; D. t₀ = −1.7095; fail to reject H₀<br>
<strong>Answer: C (t₀ = 1.7095; reject H₀).</strong> Since n₁ = n₂ = 15, s<sub>p</sub>² = (4.2² + 3.8²)/2 = 16.04 ⇒ s<sub>p</sub> = 4.0050; SE<sub>p</sub> = 4.0050 · √(2/15) = 1.4624; t₀ = (34.0 − 28.5 − 3.0) / 1.4624 = 2.5 / 1.4624 = <strong>1.7095</strong>. Because H₁ is upper-tailed at α = 0.05, compare with t<sub>0.05, 28</sub> = 1.701: 1.7095 &gt; 1.701 (exact P = 0.0492) ⇒ <strong>reject H₀</strong>.<br>
<em>Why the decoys tempt you:</em> A (3.7609) forgot to subtract Δ₀ = 3! B got the right t₀ = 1.7095 but compared against two-sided t<sub>0.025, 28</sub> = 2.048 instead of one-sided 1.701, flipping the decision! D flipped the sign of the numerator.</li>
</ol>
<p><strong>Fast self-checks before locking your exam answer:</strong></p>
<ul>
<li>Check <strong>min(s₁, s₂) ≤ s<sub>p</sub> ≤ max(s₁, s₂)</strong> immediately after computing s<sub>p</sub>.</li>
<li>Check <strong>min(n₁ − 1, n₂ − 1) ≤ ν<sub>Welch</sub> ≤ n₁ + n₂ − 2</strong>, then round <strong>DOWN</strong> to ⌊ν⌋.</li>
<li>Check the <strong>sign</strong> of t₀: if x̄₁ − x̄₂ &gt; Δ₀, t₀ MUST be positive!</li>
<li>Check if the prompt says <strong>"width"</strong> (= 2E, NOT E) and whether the test/CI is <strong>one-sided</strong> (α) or <strong>two-sided</strong> (α/2).</li>
<li>Never pick z just because z<sub>0.025</sub> = 1.96 is printed — check whether σ₁, σ₂ are KNOWN or UNKNOWN first!</li>
</ul>

<h3>How it works at a company</h3>
<p>Suppose you are an OJT backend developer rolling out a rewritten Node.js / Spring Boot checkout endpoint as a <strong>canary release</strong> on cuongthai.com (hypothetical data): 80% of requests still hit the stable old API (n₁ = 24), while 20% hit the new canary API (n₂ = 8). Because the groups are different users/requests, the samples are independent; because canary traffic is smaller and often noisier (cold caches, warm-up jitter), equal variance is NOT guaranteed — you MUST use <strong>Welch's t-test</strong>!</p>
<p>In industry tools: Excel provides <code>T.TEST(range1, range2, tails, 3)</code> (type 3 = two-sample unequal variances / Welch; type 2 = pooled; type 1 = paired) and Data Analysis ToolPak's <em>t-Test: Two-Sample Assuming Unequal Variances</em>; R's <code>t.test(x, y)</code> defaults to Welch (<code>var.equal = FALSE</code>); Python's SciPy uses <code>ttest_ind(a, b, equal_var=False)</code>. Below is how you run the exact same check in pure Python standard library + <code>tk.py</code>:</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

# Company A/B rollout on cuongthai.com (hypothetical checkout API latency in ms)
# Traffic split unevenly (80% old / 20% canary): independent samples, Welch t by default
old_api = [122, 135, 118, 141, 129, 148, 131, 125, 138, 144,
           127, 133, 139, 121, 136, 142, 128, 134, 130, 145,
           126, 137, 132, 140]
canary_api = [108, 119, 102, 149, 115, 98, 127, 112]

n1, m1, s1 = len(old_api), mean(old_api), stdev(old_api)
n2, m2, s2 = len(canary_api), mean(canary_api), stdev(canary_api)

A, B = s1**2 / n1, s2**2 / n2
se_w = math.sqrt(A + B)
t_w = (m1 - m2) / se_w
nu_raw = (A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1))
df_w = math.floor(nu_raw)
p_two = 2 * (1 - t_cdf(abs(t_w), df_w))
t_crit = t_ppf(0.975, df_w)
ci_lo = (m1 - m2) - t_crit * se_w
ci_hi = (m1 - m2) + t_crit * se_w

print(f"Old API    : n1 = {n1}, mean = {m1:.4f} ms, s1 = {s1:.4f} ms")
print(f"Canary API : n2 = {n2}, mean = {m2:.4f} ms, s2 = {s2:.4f} ms")
print(f"Spread ratio s2/s1 = {s2 / s1:.4f} (canary has higher variance + smaller n -&gt; Welch required!)")
print(f"Mean drop (old - canary) = {m1 - m2:.4f} ms")
print(f"Welch SE = {se_w:.4f} ms, t0* = {t_w:.4f}, nu_raw = {nu_raw:.4f}, df_floor = {df_w}")
print(f"Two-sided P-value = {p_two:.4f}")
print(f"95% Welch CI = ({ci_lo:.4f}, {ci_hi:.4f}) ms")
print(f"Decision at alpha = 0.05: {'Reject H0 (statistically significant)' if p_two &lt;= 0.05 else 'Fail to reject H0'}")</code></pre>
<div class="out">Old API    : n1 = 24, mean = 133.3750 ms, s1 = 7.9827 ms
Canary API : n2 = 8, mean = 116.2500 ms, s2 = 16.1223 ms
Spread ratio s2/s1 = 2.0197 (canary has higher variance + smaller n -&gt; Welch required!)
Mean drop (old - canary) = 17.1250 ms
Welch SE = 5.9284 ms, t0* = 2.8886, nu_raw = 8.1742, df_floor = 8
Two-sided P-value = 0.0202
95% Welch CI = (3.4540, 30.7960) ms
Decision at alpha = 0.05: Reject H0 (statistically significant)</div>
<p>Notice the engineering insight in the 95% CI: although P = 0.0202 is statistically significant, the canary's standard deviation doubled (16.12 vs 7.98 ms — notice that 149 ms outlier!) and the true average gain could be as small as 3.45 ms. A sharp engineer investigates that tail spike AND monitors p95 latency before promoting the canary to 100% traffic! Want to go deeper on choosing tests and designing online A/B experiments at work? See <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">Statistics &amp; Data Science — Lesson 5.3</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">Lesson 8.2 (A/B test design)</a>.</p>

<h3>What the interviewer will ask</h3>
<ol>
<li><strong>"When comparing two independent groups with unknown variances, do you choose Student's pooled t-test or Welch's t-test?"</strong><br>
<em>Short answer:</em> Default to <strong>Welch's t-test</strong>. When variances truly are equal, Welch loses virtually no power compared to pooled t; when variances differ and sample sizes are unbalanced (like an 80/20 canary split), pooled t can severely distort the Type I error rate while Welch keeps it close to α.</li>
<li><strong>"Why not run an F-test for equal variances first, and then pick pooled t or Welch t based on the result?"</strong><br>
<em>Short answer:</em> Two-stage pre-testing distorts the overall Type I error rate (conditional decision bias) and the F-test is notoriously fragile when data are non-normal. Using Welch directly avoids both problems cleanly.</li>
<li><strong>"We benchmarked Algorithm A and Algorithm B on the same 50 queries. Should we run Welch's two-sample t-test or a paired t-test?"</strong><br>
<em>Short answer:</em> <strong>Paired t-test</strong>! Each query has its own baseline difficulty; subtracting A<sub>i</sub> − B<sub>i</sub> per query removes query-to-query variability so SE reflects only the true algorithm difference, giving far higher statistical power than an independent t-test.</li>
</ol>

<h3>★ Advanced / beyond the syllabus (not examined)</h3>
<div class="callout warn"><strong>Scope note:</strong> The two notes below are <strong>beyond the MAS291 FLM syllabus</strong> and will NOT appear on Progress Tests or the Final Exam — read them for stronger real-world intuition.</div>
<ul>
<li><strong>Montgomery section 10.5 (F-test for comparing two variances) and why modern practice skips pre-testing:</strong> Montgomery includes an F-test for H₀: σ₁² = σ₂² in section 10.5 (not in the FLM session list). While useful when variance itself is the engineering target (e.g., testing whether a new CNC machine is more consistent), modern applied statistics discourages using an F-test as a gatekeeper before a t-test because the F-test is highly sensitive to non-normality and pre-testing distorts the t-test's real significance level.</li>
<li><strong>What when data are heavily skewed with small n (e.g., latency spikes or user spending)?</strong> Both pooled t and Welch t rely on normal populations (or large n via CLT). When n is small and the distribution has extreme heavy tails, consider a <strong>log-transformation</strong> (comparing geometric means), a rank-based non-parametric test like the <strong>Mann–Whitney U / Wilcoxon rank-sum test</strong>, or a <strong>bootstrap confidence interval</strong> — see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Statistics &amp; Data Science — Lesson 4.3 (Bootstrap)</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Solve by hand first (no Python yet!):</strong> You compare API response times (ms) from two independent cloud regions: Region 1 (Singapore): n₁ = 12, x̄₁ = 92.4 ms, s₁ = 6.0 ms; Region 2 (Tokyo): n₂ = 16, x̄₂ = 86.4 ms, s₂ = 4.8 ms. Assume both populations are normal, α = 0.05, two-sided H₀: μ₁ = μ₂ vs H₁: μ₁ ≠ μ₂.</li>
<li><strong>Part A (Pooled t):</strong> Assuming equal variances, compute df, s<sub>p</sub>², s<sub>p</sub>, SE<sub>p</sub>, t₀, the 95% two-sided CI, and its width W on paper.</li>
<li><strong>Part B (Welch t):</strong> Now do NOT assume equal variances. Compute A = s₁²/n₁, B = s₂²/n₂, SE<sub>W</sub>, raw ν, Montgomery floored ⌊ν⌋, t₀*, and the 95% Welch CI on paper.</li>
<li><strong>Verify with Python:</strong> Write a short script importing <code>t_cdf</code> and <code>t_ppf</code> from <code>tk.py</code> and run it to compare your paper answers against Python (and notice how close Pooled and Welch are here because s₁/s₂ = 1.25 is small!).</li>
</ol>
<p><strong>Done when:</strong> Your paper calculations match Python within rounding: Part A gives df = 26, s<sub>p</sub> = 5.3407, t₀ = 2.9419, P = 0.0068, 95% CI = (1.8077, 10.1923), Width = 8.3846; Part B gives A = 3.0000, B = 1.4400, ν = 20.6118 → ⌊ν⌋ = 20, t₀* = 2.8475, P = 0.0100, 95% CI = (1.6046, 10.3954).</p>
</div>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Practice exercise verification: comparing two server regions (ms)
n1, x1, s1 = 12, 92.4, 6.0
n2, x2, s2 = 16, 86.4, 4.8
alpha = 0.05

# Part A: Pooled t (assume equal variances)
df_p = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_p
sp = math.sqrt(sp2)
se_p = sp * math.sqrt(1 / n1 + 1 / n2)
t0_p = (x1 - x2) / se_p
t_crit_p = t_ppf(1 - alpha / 2, df_p)
p_p = 2 * (1 - t_cdf(abs(t0_p), df_p))
ci_p = ((x1 - x2) - t_crit_p * se_p, (x1 - x2) + t_crit_p * se_p)
w_p = 2 * t_crit_p * se_p

# Part B: Welch t (do NOT assume equal variances)
A, B = s1**2 / n1, s2**2 / n2
se_w = math.sqrt(A + B)
t0_w = (x1 - x2) / se_w
nu_raw = (A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1))
df_w = math.floor(nu_raw)
t_crit_w = t_ppf(1 - alpha / 2, df_w)
p_w = 2 * (1 - t_cdf(abs(t0_w), df_w))
ci_w = ((x1 - x2) - t_crit_w * se_w, (x1 - x2) + t_crit_w * se_w)

print("=== Practice Part A: Pooled t ===")
print(f"df = {df_p}, s_p^2 = {sp2:.4f}, s_p = {sp:.4f}, SE_p = {se_p:.4f}")
print(f"t0 = {t0_p:.4f}, t_(0.025,{df_p}) = {t_crit_p:.4f}, P = {p_p:.4f}")
print(f"95% Pooled CI = ({ci_p[0]:.4f}, {ci_p[1]:.4f}), Width = {w_p:.4f}")
print("=== Practice Part B: Welch t ===")
print(f"A = {A:.4f}, B = {B:.4f}, SE_W = {se_w:.4f}")
print(f"nu_raw = {nu_raw:.4f}, df_floor = {df_w}, t0* = {t0_w:.4f}, t_(0.025,{df_w}) = {t_crit_w:.4f}, P = {p_w:.4f}")
print(f"95% Welch CI  = ({ci_w[0]:.4f}, {ci_w[1]:.4f})")</code></pre>
<div class="out">=== Practice Part A: Pooled t ===
df = 26, s_p^2 = 28.5231, s_p = 5.3407, SE_p = 2.0395
t0 = 2.9419, t_(0.025,26) = 2.0555, P = 0.0068
95% Pooled CI = (1.8077, 10.1923), Width = 8.3846
=== Practice Part B: Welch t ===
A = 3.0000, B = 1.4400, SE_W = 2.1071
nu_raw = 20.6118, df_floor = 20, t0* = 2.8475, t_(0.025,20) = 2.0860, P = 0.0100
95% Welch CI  = (1.6046, 10.3954)</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pooled variance (s<sub>p</sub>²)</span><span class="v">Degrees-of-freedom weighted average of s₁² and s₂² when assuming σ₁² = σ₂²: [(n₁ − 1)s₁² + (n₂ − 1)s₂²] / (n₁ + n₂ − 2).</span></div>
<div class="kv"><span class="k">Pooled standard deviation (s<sub>p</sub>)</span><span class="v">Square root of s<sub>p</sub>²; always lies between s₁ and s₂.</span></div>
<div class="kv"><span class="k">Pooled t-test (Case 1)</span><span class="v">Two-sample t-test assuming equal unknown variances, with SE<sub>p</sub> = s<sub>p</sub>·√(1/n₁ + 1/n₂) and exact df = n₁ + n₂ − 2.</span></div>
<div class="kv"><span class="k">Welch's t-test (Case 2)</span><span class="v">Two-sample t-test allowing σ₁² ≠ σ₂², with SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂) and approximate df from Welch–Satterthwaite.</span></div>
<div class="kv"><span class="k">Welch–Satterthwaite degrees of freedom (ν)</span><span class="v">Effective df for Welch t: (A + B)² / [A²/(n₁ − 1) + B²/(n₂ − 1)] where A = s₁²/n₁, B = s₂²/n₂; rounded DOWN to ⌊ν⌋ per Montgomery.</span></div>
<div class="kv"><span class="k">Independent samples</span><span class="v">Two separate groups with no 1-to-1 pairing between observations (required for pooled t and Welch t).</span></div>
<div class="kv"><span class="k">Paired samples</span><span class="v">Same units measured under two conditions; must use paired t (df = n − 1, lesson 9.3), NOT independent t.</span></div>
<div class="kv"><span class="k">Width of a confidence interval</span><span class="v">Total interval length Upper − Lower = 2 · t<sub>α/2, df</sub> · SE (twice the margin of error).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>When σ₁² and σ₂² are unknown on two independent normal samples (Montgomery 10.2), use <strong>pooled t</strong> if equal variances are assumed and <strong>Welch t</strong> if not.</li>
<li><strong>Case 1 (Pooled, σ₁² = σ₂²):</strong> s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²]/(n₁ + n₂ − 2), s<sub>p</sub> = √(s<sub>p</sub>²) (always between s₁ and s₂), SE<sub>p</sub> = s<sub>p</sub>·√(1/n₁ + 1/n₂), df = n₁ + n₂ − 2.</li>
<li><strong>Case 2 (Welch, σ₁² ≠ σ₂²):</strong> set A = s₁²/n₁ and B = s₂²/n₂; SE<sub>W</sub> = √(A + B); ν = (A + B)² / [A²/(n₁ − 1) + B²/(n₂ − 1)], always between min(n₁ − 1, n₂ − 1) and n₁ + n₂ − 2, and <strong>rounded DOWN to ⌊ν⌋</strong> per Montgomery.</li>
<li><strong>Confidence intervals &amp; duality:</strong> (x̄₁ − x̄₂) ± t<sub>α/2, df</sub> · SE with the matching case's SE and df; width W = 2 · t<sub>α/2, df</sub> · SE; Δ₀ lies outside the CI ⇔ two-sided test rejects H₀ at level α.</li>
<li><strong>Never confuse independent vs. paired samples:</strong> if the same objects/people are measured twice, use paired t (lesson 9.3) — running independent t injects baseline noise into SE and destroys power.</li>
<li><strong>Exam vs. industry rule:</strong> on exams, obey the prompt wording ("assume equal variances" ⇒ pooled; "do not assume" ⇒ Welch); in real engineering work, default to <strong>Welch's t-test</strong> to protect against false positives.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Official engineering reference covering the two-sample t-test for equal and unequal variances (Section 1.3.5.3).</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Free open textbook — Chapter 10 walks through two-sample t-tests and paired vs. independent comparisons with extra exercises.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 standard library — statistics</span><span class="lc-sub">Official docs for mean(), variance(), and stdev() (remember stdev divides by n − 1 for sample standard deviation).</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Go deeper: Choosing statistical tests (Statistics &amp; Data Science 5.3)</span><span class="lc-sub">See how Welch t fits alongside chi-square, ANOVA, and non-parametric tests in real data science work.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice real MAS291 PT &amp; FE exams</span><span class="lc-sub">Timed mock tests covering pooled standard deviation, CI width, Welch df, and hypothesis testing.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 9 · Bài 9.5 · Montgomery mục 10.2 — Suy luận cho hiệu hai trung bình khi chưa biết phương sai · FLM buổi 47–50</span>
<h2>So sánh hai trung bình khi chưa biết phương sai: t gộp khi phương sai bằng nhau, t Welch khi khác nhau</h2>
<p class="lead">Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">bài 9.4</a>, đề bài "ban phép" cho bạn biết sẵn cả hai độ lệch chuẩn tổng thể σ₁ và σ₂. Bước ra khỏi tờ đề, gần như không bao giờ ta biết σ₁ và σ₂ — ta chỉ có hai độ lệch chuẩn mẫu s₁ và s₂ tính từ dữ liệu đo được. Y hệt như việc chưa biết σ biến kiểm định z một mẫu thành kiểm định t ở Chương 7–8, chưa biết σ₁ và σ₂ biến kiểm định z hai mẫu thành hai nhánh kiểm định t hai mẫu: <strong>t gộp (pooled t)</strong> khi hai tổng thể dùng chung một phương sai (σ₁² = σ₂²), và <strong>t Welch (Welch t)</strong> khi hai phương sai khác nhau (σ₁² ≠ σ₂²).</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>10.2 Inference on the Difference in Means of Two Normal Distributions, Variances Unknown</strong> (Trường hợp 1: σ₁² = σ₂² dùng t gộp; Trường hợp 2: σ₁² ≠ σ₂² dùng t Welch–Satterthwaite; cùng các khoảng tin cậy tương ứng). FLM <strong>buổi 47–50</strong> (Montgomery Chương 10, CLO7–CLO8); trên web là Chương 9. Kiến thức nền đã học: khoảng tin cậy t một mẫu ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-4-ci-t">bài 7.4</a>, kiểm định t một mẫu ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-4-kiem-dinh-t">bài 8.4</a>, và hai trung bình khi biết phương sai ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">bài 9.4</a>. Nên xem lại mẫu cặp (paired samples) ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">bài 9.3</a> (Montgomery 10.4 — ngoài danh sách buổi FLM nhưng bắt buộc phải phân biệt được với mẫu độc lập) và bản tóm tắt cũ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-trung-binh">bài 9.1</a>. Bài tiếp theo: so sánh hai tỷ lệ ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">bài 9.6</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá đề thi trước khi vào bài</h3>
<p>Cả bài này chỉ thêm đúng 4 ký hiệu mới. Bạn đọc thành lời từng ký hiệu một lần để công thức nhìn vào là hiểu ngay, không còn cảm giác "toàn chữ Hy Lạp".</p>
<div class="kv-grid">
<div class="kv"><span class="k">s₁², s₂² (đọc "s một bình, s hai bình")</span><span class="v">hai phương sai mẫu (sample variance), tính với mẫu số n₁ − 1 và n₂ − 1; s₁ và s₂ là hai độ lệch chuẩn mẫu (sample standard deviation), thay cho σ₁² và σ₂² chưa biết.</span></div>
<div class="kv"><span class="k">s<sub>p</sub>² và s<sub>p</sub> (đọc "s-p bình" và "s-p")</span><span class="v"><strong>phương sai gộp (pooled variance)</strong> và <strong>độ lệch chuẩn gộp (pooled standard deviation)</strong> — chỉ dùng ở Trường hợp 1 (σ₁² = σ₂²). Nhớ s<sub>p</sub> = √(s<sub>p</sub>²) — đề thi RẤT hay đặt s<sub>p</sub>² làm đáp án bẫy khi hỏi s<sub>p</sub>!</span></div>
<div class="kv"><span class="k">ν (đọc "nuy") và ⌊ν⌋ (làm tròn xuống)</span><span class="v">bậc tự do (degrees of freedom, còn viết df). Trường hợp 1 ra số nguyên đẹp ν = n₁ + n₂ − 2. Trường hợp 2 (Welch–Satterthwaite) ra số thập phân ν; theo Montgomery, LUÔN làm tròn <strong>XUỐNG</strong> số nguyên gần nhất ⌊ν⌋.</span></div>
<div class="kv"><span class="k">t₀ và t₀* (đọc "t không" và "t không sao")</span><span class="v">hai thống kê kiểm định t (test statistic). Montgomery ký hiệu t₀ cho Trường hợp 1 (gộp) và t₀* cho Trường hợp 2 (Welch) để bạn không trộn nhầm SE và df của hai nhánh.</span></div>
<div class="kv"><span class="k">t<sub>α,ν</sub> và t<sub>α/2,ν</sub></span><span class="v">giá trị tới hạn (critical value) đuôi phải của phân phối t với ν bậc tự do (diện tích α hoặc α/2 nằm bên PHẢI), đúng quy ước bảng tra Montgomery.</span></div>
<div class="kv"><span class="k">Independent vs. paired samples (mẫu độc lập vs mẫu cặp)</span><span class="v">Độc lập: hai nhóm tách biệt, không ghép cặp 1–1 (bài này). Mẫu cặp: CÙNG một đối tượng đo hai lần, ví dụ trước–sau (dùng kiểm định t theo cặp ở bài 9.3).</span></div>
</div>
<p>Bảng dịch nhanh các cụm từ tiếng Anh trong đề PT3 và FE — đọc trúng cụm nào là chọn ngay công thức tương ứng:</p>
<table>
<thead><tr><th>Cụm từ tiếng Anh trong đề</th><th>Nghĩa tiếng Việt</th><th>Công thức / hành động tương ứng</th></tr></thead>
<tbody>
<tr><td>"assume equal variances" / "same variance" / "common variance"</td><td>giả sử hai phương sai bằng nhau</td><td><strong>Trường hợp 1 (t gộp)</strong>: tính s<sub>p</sub>², s<sub>p</sub>, SE<sub>p</sub> = s<sub>p</sub>·√(1/n₁ + 1/n₂), df = n₁ + n₂ − 2</td></tr>
<tr><td>"do not assume equal variances" / "unequal variances" / "variances are not equal"</td><td>không giả sử phương sai bằng nhau / phương sai khác nhau</td><td><strong>Trường hợp 2 (t Welch)</strong>: SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂), df = ⌊ν⌋ (làm tròn XUỐNG)</td></tr>
<tr><td>"pooled standard deviation"</td><td>độ lệch chuẩn gộp</td><td>Tính s<sub>p</sub>² rồi LẤY CĂN BẬC HAI ra s<sub>p</sub>; tự kiểm min(s₁, s₂) ≤ s<sub>p</sub> ≤ max(s₁, s₂)</td></tr>
<tr><td>"width of the 95% confidence interval"</td><td>độ rộng của khoảng tin cậy 95%</td><td>W = Cận trên − Cận dưới = 2 · t<sub>0.025, df</sub> · SE (nhớ nhân 2 VÀ chia đôi α!)</td></tr>
<tr><td>"before and after" / "same 8 subjects" / "matched pairs"</td><td>trước và sau / cùng 8 đối tượng / ghép cặp</td><td>Trừ từng cặp d<sub>i</sub> = x₁<sub>i</sub> − x₂<sub>i</sub> ⇒ <strong>t theo cặp</strong> (df = n − 1, bài 9.3)</td></tr>
<tr><td>"populations have σ₁ = … and σ₂ = …" / "variances are known"</td><td>đã biết σ₁, σ₂ của tổng thể</td><td><strong>Kiểm định z hai mẫu</strong> (bài 9.4), bỏ qua các giá trị t nhiễu in cuối đề</td></tr>
</tbody>
</table>

<h3>1. Trường hợp 1 (σ₁² = σ₂²): phương sai gộp s<sub>p</sub>² và kiểm định t gộp</h3>
<p>Giả sử hai tổng thể đều có phân phối chuẩn, hai mẫu rút ra độc lập, ta KHÔNG biết σ₁² và σ₂², <strong>nhưng giả định hai phương sai tổng thể bằng nhau</strong>: σ₁² = σ₂² = σ². Để ý xem giả định đó cho ta lợi thế gì: ta đang có HAI ước lượng độc lập cho CÙNG MỘT con số σ² — đó là s₁² (từ mẫu 1, có n₁ − 1 bậc tự do) và s₂² (từ mẫu 2, có n₂ − 1 bậc tự do).</p>
<p><strong>Trực giác — vì sao lại lấy trung bình có trọng số theo bậc tự do?</strong> Nếu bỏ s₂² thì lãng phí nửa dữ liệu. Nếu lấy trung bình cộng (s₁² + s₂²)/2 một cách ngây thơ thì một mẫu bé xíu n = 5 lại có tiếng nói ngang một mẫu dày dặn n = 50 — quá bất công! Cách hợp lý là cộng gộp tổng bình phương độ lệch của hai mẫu rồi chia cho tổng bậc tự do (n₁ − 1) + (n₂ − 1) = n₁ + n₂ − 2. Đó chính là <strong>phương sai gộp (pooled variance)</strong> s<sub>p</sub>² — trung bình có trọng số của s₁² và s₂², với trọng số là bậc tự do của mỗi mẫu. Do ta đã phải ước lượng HAI trung bình mẫu (x̄₁ và x̄₂), ta mất tổng cộng 2 bậc tự do, còn lại <strong>ν = n₁ + n₂ − 2</strong>.</p>
<p><strong>Liên tưởng đời thường.</strong> Tưởng tượng hai nhóm QA ở FPT Software đo thời gian sửa bug của hai microservice giống nhau về mức độ phức tạp (cùng độ biến động nền σ²). Nhóm 1 ghi nhận 30 ticket (29 bậc tự do), nhóm 2 chỉ có 6 ticket (5 bậc tự do). Khi ước lượng độ nhiễu chung σ², phương sai của nhóm 1 xứng đáng chiếm trọng số 29/34, còn nhóm 2 chiếm 5/34 — không thể chia đôi 50/50.</p>
<div class="formula"><span class="lbl">Trường hợp 1: Phương sai gộp &amp; kiểm định t gộp (Montgomery, mục 10.2)</span>s<sub>p</sub>² = [ (n₁ − 1)·s₁² + (n₂ − 1)·s₂² ] / (n₁ + n₂ − 2)<br>s<sub>p</sub> = √( s<sub>p</sub>² ) &nbsp;&nbsp;|&nbsp;&nbsp; SE<sub>p</sub> = s<sub>p</sub> · √( 1/n₁ + 1/n₂ )<br>t₀ = ( x̄₁ − x̄₂ − Δ₀ ) / [ s<sub>p</sub> · √( 1/n₁ + 1/n₂ ) ] &nbsp;&nbsp;~&nbsp;&nbsp; t<sub>ν</sub> &nbsp;với&nbsp; ν = n₁ + n₂ − 2</div>
<ul>
<li><strong>Mẹo tự kiểm s<sub>p</sub> trong 2 giây:</strong> vì s<sub>p</sub>² là trung bình có trọng số của s₁² và s₂², nên s<sub>p</sub> LUÔN nằm giữa s₁ và s₂ (hoặc bằng cả hai nếu s₁ = s₂), và nghiêng về phía mẫu nào có n lớn hơn. Nếu bấm máy ra s<sub>p</sub> nằm ngoài đoạn [min(s₁, s₂), max(s₁, s₂)] ⇒ dừng ngay, chắc chắn bạn quên lấy căn hoặc bấm nhầm mẫu số!</li>
<li><strong>Trường hợp đặc biệt khi n₁ = n₂:</strong> hai trọng số (n − 1) bằng nhau nên s<sub>p</sub>² = (s₁² + s₂²)/2. Lưu ý là trung bình cộng hai <em>phương sai</em> s², TUYỆT ĐỐI không lấy trung bình cộng hai độ lệch chuẩn s! Ví dụ s₁ = 3, s₂ = 5 với n₁ = n₂ thì s<sub>p</sub> = √((9 + 25)/2) = √17 ≈ 4.1231, KHÔNG phải (3 + 5)/2 = 4.</li>
<li><strong>Vì sao SE<sub>p</sub> = s<sub>p</sub>·√(1/n₁ + 1/n₂)?</strong> Thay cả σ₁² lẫn σ₂² bằng s<sub>p</sub>² vào công thức √(σ₁²/n₁ + σ₂²/n₂) của bài 9.4: √(s<sub>p</sub>²/n₁ + s<sub>p</sub>²/n₂) = s<sub>p</sub>·√(1/n₁ + 1/n₂). Vẫn là bộ khung cộng phương sai kiểu Pytago!</li>
<li><strong>Điều kiện áp dụng:</strong> hai mẫu ngẫu nhiên độc lập; hai tổng thể có phân phối chuẩn (hoặc gần chuẩn khi cỡ mẫu vừa/lớn, không quá lệch); σ₁² = σ₂² (chưa biết nhưng bằng nhau).</li>
</ul>
<p><strong>Quy tắc bác bỏ và P-value (y hệt cấu trúc kiểm định t một mẫu ở bài 8.4):</strong></p>
<div class="formula"><span class="lbl">Luật bác bỏ &amp; P-value cho kiểm định t gộp (df = n₁ + n₂ − 2)</span>H₁: μ₁ − μ₂ ≠ Δ₀ (hai phía): bác bỏ nếu |t₀| &gt; t<sub>α/2, ν</sub> &nbsp;|&nbsp; P = 2 · P(T<sub>ν</sub> ≥ |t₀|)<br>H₁: μ₁ − μ₂ &gt; Δ₀ (phía phải): bác bỏ nếu t₀ &gt; t<sub>α, ν</sub> &nbsp;|&nbsp; P = P(T<sub>ν</sub> ≥ t₀)<br>H₁: μ₁ − μ₂ &lt; Δ₀ (phía trái): bác bỏ nếu t₀ &lt; −t<sub>α, ν</sub> &nbsp;|&nbsp; P = P(T<sub>ν</sub> ≤ t₀)<br>Tra bảng t giấy ta kẹp |t₀| giữa hai cột để ra KHOẢNG P-value (vd 0.02 &lt; P &lt; 0.05); chạy Python <code>tk.py</code> ra P chính xác.</div>
<p><strong>Nếu… thì sao?</strong> (a) Tăng gấp đôi cả n₁ và n₂ ⇒ bậc tự do gần gấp đôi, SE<sub>p</sub> co lại theo hệ số 1/√2 ≈ 0.707, còn t<sub>α/2, ν</sub> giảm nhẹ tiến về z<sub>α/2</sub> — cả hai đều làm kiểm định sắc bén hơn. (b) Nếu một nhóm rất lớn còn nhóm kia rất bé (n₁ = 50, n₂ = 5) ⇒ s<sub>p</sub>² chịu chi phối tới 92.5% bởi s₁² (trọng số 49 so với 4). Nếu σ₁² thật sự bằng σ₂² thì gộp cực kỳ lợi; nhưng nếu σ₂² thực tế lớn hơn σ₁² rất nhiều thì gộp sẽ che giấu độ nhiễu của mẫu 2 và làm hỏng hoàn toàn kiểm định — đó là lý do ta cần Trường hợp 2.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tính s<sub>p</sub>²</span><span class="lz-d">Nhân s₁² với (n₁ − 1), nhân s₂² với (n₂ − 1), cộng lại rồi chia cho df = n₁ + n₂ − 2.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lấy căn ra s<sub>p</sub></span><span class="lz-d">Kiểm nhanh min(s₁, s₂) ≤ s<sub>p</sub> ≤ max(s₁, s₂) trước khi đi tiếp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tính SE<sub>p</sub></span><span class="lz-d">Nhân s<sub>p</sub> với √(1/n₁ + 1/n₂). Tuyệt đối không dùng s<sub>p</sub>² ở đây!</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tính t₀ &amp; kết luận</span><span class="lz-d">t₀ = (x̄₁ − x̄₂ − Δ₀) / SE<sub>p</sub>; so với giá trị tới hạn t ở df = n₁ + n₂ − 2.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dừng ở s<sub>p</sub>² khi đề hỏi độ lệch chuẩn gộp s<sub>p</sub> (hoặc quên trừ 2 ở bậc tự do).</strong> Đề PT3 và FE thật của MAS291 rất hay hỏi thẳng "what is the pooled standard deviation?" rồi đặt <em>cả</em> s<sub>p</sub>² lẫn s<sub>p</sub> vào 4 phương án! Ví dụ s₁ = 2.4, s₂ = 3.6 thì s<sub>p</sub>² = 8.910 còn s<sub>p</sub> = 2.985. Áp mẹo tự kiểm: 8.910 nằm tít ngoài đoạn [2.4, 3.6] nên CHẮC CHẮN đó là s<sub>p</sub>², không thể là s<sub>p</sub>! Tương tự, bậc tự do gộp luôn là n₁ + n₂ − <strong>2</strong> (không phải n₁ + n₂ hay n₁ + n₂ − 1).</p></div>

<h3>2. Trường hợp 2 (σ₁² ≠ σ₂²): kiểm định t Welch và bậc tự do Welch–Satterthwaite</h3>
<p>Điều gì xảy ra nếu hai tổng thể rõ ràng có độ phân tán KHÁC NHAU — chẳng hạn một máy chủ cũ không cache có thời gian phản hồi nhảy loạn xạ (s₁ = 16 ms), so với máy chủ mới có cache chạy đều tăm tắp (s₂ = 4 ms)? Lúc này KHÔNG tồn tại một σ² chung nào để gộp! Nếu bạn cứ cố gộp — đặc biệt khi n₁ ≠ n₂ — thì SE gộp sẽ bị méo nặng: khi mẫu nhỏ hơn lại có phương sai lớn hơn, SE gộp bị kéo tụt xuống quá nhỏ, khiến tỉ lệ báo động giả (sai lầm loại I) vọt lên vượt xa α = 0.05 (ở mục Python bên dưới, bạn sẽ tận mắt thấy nó nhảy lên tận 30%!).</p>
<p><strong>Trực giác — giữ riêng hai phương sai, đổi lại giảm nhẹ bậc tự do.</strong> Giải pháp của <strong>kiểm định t Welch (Welch's t-test)</strong> cực kỳ gọn: KHÔNG gộp! Giữ nguyên cấu trúc sai số chuẩn của bài 9.4, chỉ thay σ₁, σ₂ bằng s₁, s₂: SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂). Cái giá phải trả là tỉ số (X̄₁ − X̄₂ − Δ₀) / √(s₁²/n₁ + s₂²/n₂) không còn tuân theo phân phối t chính xác tuyệt đối nữa, nhưng được xấp xỉ cực tốt bởi một phân phối t có bậc tự do hiệu dụng ν tính theo <strong>công thức Welch–Satterthwaite</strong>.</p>
<div class="formula"><span class="lbl">Trường hợp 2: Kiểm định t Welch &amp; bậc tự do Welch–Satterthwaite (Montgomery, mục 10.2)</span>SE<sub>W</sub> = √( s₁²/n₁ + s₂²/n₂ )<br>t₀* = ( x̄₁ − x̄₂ − Δ₀ ) / √( s₁²/n₁ + s₂²/n₂ )<br>ν = ( s₁²/n₁ + s₂²/n₂ )² / [ (s₁²/n₁)² / (n₁ − 1) + (s₂²/n₂)² / (n₂ − 1) ]<br><strong>Quy ước Montgomery:</strong> nếu ν không nguyên, LUÔN làm tròn <strong>XUỐNG</strong> thành số nguyên ⌊ν⌋</div>
<p><strong>Mẹo đặt biến A và B khi bấm máy (tránh 90% lỗi gõ nhầm!).</strong> Phân số tính ν trông rườm rà chỉ vì bạn bấm dồn một lèo. Hãy tách làm HAI con số phụ trước và lưu vào bộ nhớ máy tính:</p>
<ul>
<li>Đặt <strong>A = s₁² / n₁</strong> và <strong>B = s₂² / n₂</strong>.</li>
<li>Khi đó <strong>SE<sub>W</sub> = √(A + B)</strong> — xong ngay trong 1 dòng!</li>
<li>Còn <strong>ν = (A + B)² / [ A²/(n₁ − 1) + B²/(n₂ − 1) ]</strong> — cực ngắn, gần như không thể bấm sai!</li>
<li><strong>Chặn kiểm nhanh cho ν:</strong> về mặt toán học, ν LUÔN thoả <strong>min(n₁ − 1, n₂ − 1) ≤ ν ≤ n₁ + n₂ − 2</strong>. Ví dụ n₁ = 10, n₂ = 18 thì ν BẮT BUỘC nằm trong đoạn [9, 26]. Nếu máy tính ra 3.4 hay 42 thì bạn bấm thiếu bình phương hoặc quên chia n rồi — bấm lại ngay!</li>
</ul>
<p><strong>Vì sao Montgomery làm tròn ν XUỐNG (⌊ν⌋) thay vì làm tròn lên hay làm tròn gần nhất?</strong> Bậc tự do nhỏ hơn ⇒ hai đuôi của phân phối t dày hơn một chút ⇒ giá trị tới hạn t<sub>α/2, ⌊ν⌋</sub> lớn hơn một chút ⇒ khoảng tin cậy rộng hơn một chút và khó bác bỏ nhầm H₀ hơn. Người ta gọi đó là cách làm <strong>thận trọng (conservative)</strong>: tránh để sai lầm loại I vượt quá α. Lưu ý rằng phần mềm như R hay Python (<code>tk.py</code> cũng nhận ν là số thực) thường dùng thẳng ν chưa làm tròn, cho P-value lệch nhau rất nhỏ ở chữ số thập phân thứ 3–4. <strong>Đi thi MAS291, bạn LUÔN làm tròn XUỐNG thành ⌊ν⌋ đúng theo Montgomery</strong> (trừ khi đề in sẵn một số df cụ thể trong dòng giá trị tra bảng).</p>
<p><strong>Nếu… thì sao?</strong> (a) Nếu một nhóm có s²/n áp đảo hoàn toàn (A lớn hơn B rất nhiều) ⇒ B ≈ 0 ⇒ ν ≈ A² / (A²/(n₁ − 1)) = n₁ − 1. Nhóm nhỏ hơn hoặc nhiễu hơn chính là "nút cổ chai", kéo bậc tự do tụt về sát n₁ − 1! (b) Nếu hai mẫu có cỡ bằng nhau n₁ = n₂ = n và phương sai mẫu bằng nhau s₁² = s₂² ⇒ A = B ⇒ ν = (2A)² / (2A²/(n − 1)) = 2(n − 1) = n₁ + n₂ − 2 — công thức Welch tự khớp hoàn hảo về đúng bậc tự do gộp!</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tính A = s₁²/n₁ và B = s₂²/n₂</div><div class="lz-nsub">Ghi A và B ra nháp ít nhất 4 chữ số thập phân (hoặc gán vào biến nhớ máy tính).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tính SE<sub>W</sub> và t₀*</div><div class="lz-nsub">SE<sub>W</sub> = √(A + B); rồi t₀* = (x̄₁ − x̄₂ − Δ₀) / SE<sub>W</sub>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tính ν và làm tròn XUỐNG thành ⌊ν⌋</div><div class="lz-nsub">ν = (A + B)² / [A²/(n₁ − 1) + B²/(n₂ − 1)]; kiểm min(n₁−1, n₂−1) ≤ ν ≤ n₁+n₂−2; lấy phần nguyên dưới ⌊ν⌋.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">So t₀* với bảng t ở df = ⌊ν⌋</div><div class="lz-nsub">Dùng y hệt luật bác bỏ một phía / hai phía như t gộp, chỉ thay bậc tự do bằng ⌊ν⌋.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên chia cho n₁, n₂ trong công thức Welch–Satterthwaite, hoặc làm tròn ν LÊN.</strong> Hai lỗi kinh điển khiến mất trắng điểm câu Welch: (1) thay thẳng s₁² và s₂² thay vì s₁²/n₁ và s₂²/n₂ vào công thức tính ν — sai ngay lập tức mỗi khi n₁ ≠ n₂! Hãy luôn tính A = s₁²/n₁ và B = s₂²/n₂ trước. (2) Thấy ν = 9.81 liền làm tròn LÊN thành 10. Khắc cốt ghi tâm quy tắc Montgomery: <strong>bậc tự do Welch luôn làm tròn XUỐNG (⌊ν⌋)</strong> — ngược hẳn với công thức chọn cỡ mẫu n (luôn làm tròn LÊN)!</p></div>

<h3>3. Khoảng tin cậy (CI) tương ứng cho cả hai trường hợp — hai phía, một phía, độ rộng và đối ngẫu</h3>
<p>Mỗi kiểm định ở mục 10.2 đều đi kèm một <strong>khoảng tin cậy (confidence interval — CI)</strong> 100(1 − α)% tương ứng cho hiệu μ₁ − μ₂. Bộ khung vẫn y như cũ: <strong>(x̄₁ − x̄₂) ± (t tới hạn) · SE</strong> — chỉ việc cắm đúng SE và bậc tự do của trường hợp đang dùng:</p>
<div class="formula"><span class="lbl">Khoảng tin cậy 100(1 − α)% cho μ₁ − μ₂ khi chưa biết phương sai (Montgomery, mục 10.2)</span><strong>Trường hợp 1 (t gộp, σ₁² = σ₂², df = n₁ + n₂ − 2):</strong><br>KTC hai phía: (x̄₁ − x̄₂) ± t<sub>α/2, n₁+n₂−2</sub> · s<sub>p</sub> · √( 1/n₁ + 1/n₂ )<br>Cận tin cậy dưới (một phía): μ₁ − μ₂ ≥ (x̄₁ − x̄₂) − t<sub>α, n₁+n₂−2</sub> · s<sub>p</sub> · √( 1/n₁ + 1/n₂ )<br>Cận tin cậy trên (một phía): μ₁ − μ₂ ≤ (x̄₁ − x̄₂) + t<sub>α, n₁+n₂−2</sub> · s<sub>p</sub> · √( 1/n₁ + 1/n₂ )<br><br><strong>Trường hợp 2 (t Welch, σ₁² ≠ σ₂², df = ⌊ν⌋):</strong><br>KTC hai phía: (x̄₁ − x̄₂) ± t<sub>α/2, ⌊ν⌋</sub> · √( s₁²/n₁ + s₂²/n₂ )<br>Cận một phía: thay t<sub>α/2, ⌊ν⌋</sub> bằng t<sub>α, ⌊ν⌋</sub> (dấu − cho cận dưới, dấu + cho cận trên)</div>
<ul>
<li><strong>Độ rộng W (width) của KTC hai phía (dạng đề FE rất hay hỏi!):</strong> W = Cận trên − Cận dưới = <strong>2 · t<sub>α/2, df</sub> · SE</strong>. Chú ý W hoàn toàn KHÔNG phụ thuộc vào x̄₁ hay x̄₂ — nó bằng HAI LẦN biên sai số E (margin of error).</li>
<li><strong>Tính đối ngẫu (duality) với kiểm định hai phía:</strong> Ở mức ý nghĩa α, kiểm định t hai phía bác bỏ H₀: μ₁ − μ₂ = Δ₀ <strong>khi và chỉ khi</strong> Δ₀ nằm NGOÀI khoảng tin cậy 100(1 − α)% hai phía (phải cùng một trường hợp: KTC gộp ↔ t gộp; KTC Welch ↔ t Welch). Riêng với H₀: μ₁ = μ₂ (Δ₀ = 0):
  <ul>
    <li>KTC <strong>chứa số 0</strong> (cận dưới âm, cận trên dương) ⇒ 0 là giá trị hợp lý ⇒ không bác bỏ H₀.</li>
    <li>Cả KTC <strong>dương hẳn</strong> (L &gt; 0) ⇒ bác bỏ H₀, kết luận μ₁ &gt; μ₂.</li>
    <li>Cả KTC <strong>âm hẳn</strong> (U &lt; 0) ⇒ bác bỏ H₀, kết luận μ₁ &lt; μ₂.</li>
  </ul>
</li>
<li><strong>KTC một phía ↔ kiểm định một phía:</strong> Cận tin cậy dưới 100(1 − α)% lớn hơn Δ₀ tương đương tuyệt đối với việc bác bỏ H₀: μ₁ − μ₂ = Δ₀ theo đối thuyết H₁: μ₁ − μ₂ &gt; Δ₀ ở mức α.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên nhân 2 khi đề hỏi "width", hoặc lấy nhầm t<sub>α, df</sub> thay vì t<sub>α/2, df</sub>.</strong> Đề FE thật cho cả hai số t<sub>0.05, 47</sub> = 1.68 và t<sub>0.025, 47</sub> = 2.00 khi hỏi độ rộng khoảng tin cậy 95% hai phía. KTC 95% hai phía chia đôi α = 0.05 ra mỗi đuôi 0.025, nên BẮT BUỘC lấy t<sub>0.025, df</sub> VÀ nhân biên sai số E với <strong>2</strong>! Biên sai số E mới chỉ là NỬA độ rộng của khoảng.</p></div>

<h3>4. Chọn gì khi đi thi và khi đi làm: "giả sử phương sai bằng nhau", khi đề im lặng, và phân biệt với mẫu cặp (bài 9.3)</h3>
<p>Sinh viên hiếm khi mất điểm vì cộng trừ sai — mà mất điểm vì <strong>chọn nhầm phép kiểm</strong> trong bốn cách so sánh hai trung bình! Trước mọi bài toán hai trung bình, cứ đi lần lượt từ tầng 1 xuống tầng 4 của cây quyết định sau:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Thiết kế</span><span class="lz-v"><strong>Hai mẫu có GHÉP CẶP không?</strong> Cùng một đối tượng/người/endpoint đo hai lần (trước và sau, hai thuật toán chạy trên CÙNG bộ dữ liệu đầu vào, tay trái vs tay phải)? ⇒ <strong>Kiểm định t theo cặp (paired t)</strong> (tính d<sub>i</sub> = x₁<sub>i</sub> − x₂<sub>i</sub>, df = n − 1; xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">bài 9.3</a>). Lưu ý: nếu n₁ ≠ n₂ thì CHẮC CHẮN không thể ghép cặp ⇒ xuống Tầng 2.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Biết σ?</span><span class="lz-v"><strong>Hai mẫu độc lập VÀ ĐÃ BIẾT cả σ₁, σ₂ của tổng thể?</strong> ⇒ <strong>Kiểm định z hai mẫu</strong> (xem <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">bài 9.4</a>). Bỏ qua mọi giá trị t nhiễu in cuối đề.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · σ² bằng nhau?</span><span class="lz-v"><strong>Độc lập, chưa biết σ₁, σ₂, đề ghi "assume equal variances" / "same variance" (giả sử phương sai bằng nhau)?</strong> ⇒ <strong>Trường hợp 1 — t gộp (pooled t)</strong>: tính s<sub>p</sub>², df = n₁ + n₂ − 2.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Khác nhau / mặc định</span><span class="lz-v"><strong>Độc lập, chưa biết σ₁, σ₂, đề ghi "do not assume equal variances" / "unequal variances" — HOẶC khi đi làm thực tế không biết chắc?</strong> ⇒ <strong>Trường hợp 2 — t Welch</strong>: SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂), df = ⌊ν⌋.</span></div>
</div>
<p>Bảng so sánh trực diện cả ba kiểm định t trong Chương 9 để bạn không bao giờ lẫn lộn:</p>
<table>
<thead><tr><th>Phương pháp</th><th>Cấu trúc dữ liệu</th><th>Công thức SE</th><th>Bậc tự do (df)</th><th>Khi nào chọn</th></tr></thead>
<tbody>
<tr><td><strong>t gộp (Pooled t)</strong> — bài 9.5 (TH1)</td><td>2 nhóm độc lập</td><td>s<sub>p</sub> · √(1/n₁ + 1/n₂)</td><td>n₁ + n₂ − 2</td><td>Đề ghi "assume equal variances" / "same variance"</td></tr>
<tr><td><strong>t Welch (Welch t)</strong> — bài 9.5 (TH2)</td><td>2 nhóm độc lập</td><td>√(s₁²/n₁ + s₂²/n₂)</td><td>⌊ν⌋ (Welch–Satterthwaite)</td><td>Đề ghi "unequal / do not assume equal variances", hoặc mặc định khi đi làm</td></tr>
<tr><td><strong>t theo cặp (Paired t)</strong> — <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">bài 9.3</a></td><td>n cặp khớp nhau (n₁ = n₂ = n)</td><td>s<sub>d</sub> / √n</td><td>n − 1</td><td>Cùng một đối tượng đo hai lần (trước/sau, cùng bộ test đầu vào)</td></tr>
</tbody>
</table>
<p><strong>Nếu đề thi KHÔNG nói rõ phương sai có bằng nhau không thì chọn gì?</strong> Mẹo số 1: nhìn xuống cuối đề chỗ cho giá trị tra bảng — nếu đề cho sẵn t<sub>0.025, n₁+n₂−2</sub> thì đích thị là Trường hợp 1 (t gộp)! Nếu đề không ghi gì cả lẫn không cho df, kiểm nhanh tỉ lệ s<sub>lớn</sub> / s<sub>nhỏ</sub>: theo quy tắc kinh nghiệm, tỉ lệ lớn hơn 2 là dấu hiệu mạnh cho thấy phương sai khác nhau ⇒ chọn Welch. Còn trong công việc thực tế ngoài phòng thi (kỹ sư phần mềm, khoa học dữ liệu), chuẩn mực hiện đại rất dứt khoát: <strong>mặc định dùng t Welch</strong> trừ khi bạn có căn cứ kỹ thuật chắc chắn rằng σ₁² = σ₂².</p>
<p><strong>Vì sao quên ghép cặp là tai hoạ (xem trước Ví dụ 4b):</strong> Giả sử trong đồ án SWP391 bạn đo độ trễ của câu truy vấn SQL A so với SQL B trên <strong>cùng 8 API endpoint</strong>. Endpoint 3 chỉ là tra cứu đơn giản (64 ms), còn Endpoint 6 nối 5 bảng (178 ms). Truy vấn B nhanh hơn Truy vấn A từ 4 đến 9 ms trên <em>mọi endpoint</em>! Thế nhưng nếu bạn dùng nhầm kiểm định t độc lập (bài 9.5), độ chênh lệch khổng lồ 64–178 ms giữa các endpoint làm s₁ và s₂ phình lên tận ~38 ms, nhấn chìm hoàn toàn mức cải thiện 6.5 ms (P = 0.7361 — bỏ lọt hoàn toàn!). Trong khi t theo cặp trừ thẳng trong từng endpoint, triệt tiêu toàn bộ độ khó nền của endpoint, và cho P = 0.000047!</p>
<div class="pitfall co-tieu-de"><p><strong>Góc lạm dụng — "chọn phép kiểm để câu P &lt; 0.05" (test-shopping / p-hacking).</strong> Tưởng tượng một chuyên viên chạy A/B test cho banner thanh toán mới: chạy t Welch ra P = 0.062 (chưa có ý nghĩa), bèn lặng lẽ đổi sang t gộp thấy ra P = 0.041 liền báo cáo sếp "có ý nghĩa thống kê!" — hoặc giấu nhẹm giả định phương sai bằng nhau. Đây là một dạng kinh điển của <strong>p-hacking (chọn lọc phép kiểm sau khi xem số)</strong>: nó âm thầm đẩy tỉ lệ báo động giả thực tế vượt xa mức α = 0.05 đã cam kết. Cách phòng tránh: chốt phương pháp kiểm định (t Welch cho mẫu độc lập, t cặp cho dữ liệu ghép cặp) <strong>trước</strong> khi thu và xem dữ liệu, đồng thời luôn đọc khoảng tin cậy đi kèm P-value.</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Hãy tự cầm bút tính 4 ví dụ dưới đây theo thứ tự độ khó tăng dần — từ t gộp cơ bản (Ví dụ 1), t gộp một phía với Δ₀ ≠ 0 (Ví dụ 2), t Welch tính bậc tự do làm tròn xuống (Ví dụ 3), đến câu tổ hợp kiểu FE kèm màn đối chiếu t cặp vs t độc lập (Ví dụ 4). Ngay sau mỗi ví dụ là mã Python kiểm lại từng chữ số.</p>

<h4>Ví dụ 1 (Trường hợp 1 — t gộp: s<sub>p</sub>, t₀, khoảng P-value, KTC 95% và độ rộng)</h4>
<p><strong>Đề bài.</strong> Hai dây chuyền sản xuất đầu nối nhựa (đơn vị: mm). Hai mẫu ngẫu nhiên độc lập thu được: Dây chuyền 1: n₁ = 16, x̄₁ = 42.4, s₁ = 3.2; Dây chuyền 2: n₂ = 12, x̄₂ = 39.8, s₂ = 2.8. Giả sử hai tổng thể chuẩn và <strong>có phương sai bằng nhau (equal variances)</strong>. Ở α = 0.05: (a) kiểm định xem hai dây chuyền có chiều dài trung bình khác nhau không (H₀: μ₁ = μ₂ đối lập H₁: μ₁ ≠ μ₂), (b) lập khoảng tin cậy 95% hai phía cho μ₁ − μ₂, và (c) tính độ rộng (width) của khoảng này.</p>
<ul>
<li><strong>Nhận diện dạng:</strong> "mẫu độc lập", chỉ cho s₁, s₂, "phương sai bằng nhau" ⇒ <strong>Trường hợp 1 (t gộp)</strong>. "khác nhau" ⇒ kiểm định hai phía (Δ₀ = 0, α/2 = 0.025).</li>
<li><strong>Bước 1 — Bậc tự do &amp; phương sai gộp:</strong><br>
df = n₁ + n₂ − 2 = 16 + 12 − 2 = <strong>26</strong>.<br>
s<sub>p</sub>² = [ (16 − 1)(3.2)² + (12 − 1)(2.8)² ] / 26 = [ 15(10.24) + 11(7.84) ] / 26 = (153.60 + 86.24) / 26 = 239.84 / 26 ≈ <strong>9.2246</strong>.</li>
<li><strong>Bước 2 — Độ lệch chuẩn gộp s<sub>p</sub>:</strong><br>
s<sub>p</sub> = √9.2246 ≈ <strong>3.0372</strong> mm. (Kiểm nhanh: 2.8 ≤ 3.0372 ≤ 3.2 và hơi nghiêng về 3.2 vì n₁ = 16 &gt; n₂ = 12 — chuẩn!)</li>
<li><strong>Bước 3 — Sai số chuẩn gộp SE<sub>p</sub>:</strong><br>
SE<sub>p</sub> = 3.0372 · √(1/16 + 1/12) = 3.0372 · √(0.145833) = 3.0372 · 0.381881 ≈ <strong>1.1599</strong> mm.</li>
<li><strong>Bước 4 — Thống kê kiểm định t₀:</strong><br>
t₀ = (42.4 − 39.8 − 0) / 1.1599 = 2.6 / 1.1599 ≈ <strong>2.2417</strong>.</li>
<li><strong>Bước 5 — Giá trị tới hạn, P-value &amp; quyết định:</strong><br>
Tra bảng t Montgomery tại df = 26: t<sub>0.025, 26</sub> = 2.056 và t<sub>0.01, 26</sub> = 2.479.<br>
Vì |t₀| = 2.2417 &gt; 2.056 ⇒ <strong>Bác bỏ H₀</strong> ở α = 0.05.<br>
Khoảng P-value từ bảng t: vì 2.056 &lt; 2.2417 &lt; 2.479, diện tích một đuôi nằm giữa 0.01 và 0.025 ⇒ P-value hai phía nằm trong <strong>0.02 &lt; P &lt; 0.05</strong> (Python tính chính xác: <strong>P = 0.0337</strong>).</li>
<li><strong>Bước 6 — KTC 95% hai phía và độ rộng W:</strong><br>
Dùng giá trị chính xác Python t<sub>0.025, 26</sub> = 2.0555: E = 2.0555 × 1.1599 = 2.3841 ⇒ KTC 95% = 2.6 ± 2.3841 = <strong>(0.2159, 4.9841)</strong> mm; độ rộng W = 2 × 2.3841 = <strong>4.7682</strong> mm.<br>
<em>Lưu ý lệch làm tròn tra bảng:</em> nếu dùng giá trị bảng 3 chữ số t<sub>0.025, 26</sub> = 2.056 thì KTC là <strong>(0.2153, 4.9847)</strong> và độ rộng là <strong>4.7693</strong> (chênh 0.0011 do làm tròn bảng; đi thi chọn đáp án khớp giá trị bảng mà đề cho).</li>
<li><strong>Kết luận bằng lời:</strong> Ở mức ý nghĩa α = 0.05, có đủ bằng chứng kết luận chiều dài trung bình của hai dây chuyền khác nhau; Dây chuyền 1 dài hơn Dây chuyền 2 trung bình từ 0.22 mm đến 4.98 mm (số 0 KHÔNG nằm trong KTC 95%, khớp tuyệt đối với quyết định bác bỏ H₀!).</li>
</ul>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Ví dụ 1: Hai dây chuyền sản xuất, chưa biết nhưng giả sử phương sai bằng nhau (TH1 - t gộp)
n1, xbar1, s1 = 16, 42.4, 3.2
n2, xbar2, s2 = 12, 39.8, 2.8
alpha = 0.05
delta0 = 0.0

df = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
sp = math.sqrt(sp2)
se_p = sp * math.sqrt(1 / n1 + 1 / n2)
t0 = (xbar1 - xbar2 - delta0) / se_p

t_crit = t_ppf(1 - alpha / 2, df)
p_val = 2 * (1 - t_cdf(abs(t0), df))

# KTC 95% hai phía và độ rộng
me = t_crit * se_p
ci_lo = (xbar1 - xbar2) - me
ci_hi = (xbar1 - xbar2) + me
width = 2 * me

# Giá trị tới hạn kẹp quanh t0 để đọc khoảng P-value từ bảng t
t_0025 = t_ppf(0.975, df)
t_001 = t_ppf(0.99, df)

print(f"df = {df}")
print(f"s_p^2 = {sp2:.4f}")
print(f"s_p   = {sp:.4f}  (check: {min(s1, s2)} &lt;= {sp:.4f} &lt;= {max(s1, s2)})")
print(f"SE_p  = {se_p:.4f}")
print(f"t0    = {t0:.4f}")
print(f"t_(0.025, {df}) = {t_crit:.4f}  (table 3 d.p.: {t_0025:.3f})")
print(f"t_(0.01,  {df}) = {t_001:.4f}  (table 3 d.p.: {t_001:.3f})")
print(f"Exact two-sided P-value = {p_val:.4f}")
print(f"Decision at alpha = 0.05: {'Reject H0' if abs(t0) &gt; t_crit else 'Fail to reject H0'}")
print(f"95% CI (Python t_crit)  = ({ci_lo:.4f}, {ci_hi:.4f})")
print(f"Width W (Python t_crit) = {width:.4f}")

# So với giá trị bảng t làm tròn 3 chữ số t_(0.025, 26) = 2.056
t_tab = round(t_crit, 3)
me_tab = t_tab * se_p
print(f"95% CI (table t={t_tab:.3f}) = ({(xbar1 - xbar2) - me_tab:.4f}, {(xbar1 - xbar2) + me_tab:.4f})")
print(f"Width W (table t={t_tab:.3f}) = {2 * me_tab:.4f}")</code></pre>
<div class="out">df = 26
s_p^2 = 9.2246
s_p   = 3.0372  (check: 2.8 &lt;= 3.0372 &lt;= 3.2)
SE_p  = 1.1599
t0    = 2.2417
t_(0.025, 26) = 2.0555  (table 3 d.p.: 2.056)
t_(0.01,  26) = 2.4786  (table 3 d.p.: 2.479)
Exact two-sided P-value = 0.0337
Decision at alpha = 0.05: Reject H0
95% CI (Python t_crit)  = (0.2159, 4.9841)
Width W (Python t_crit) = 4.7682
95% CI (table t=2.056) = (0.2153, 4.9847)
Width W (table t=2.056) = 4.7693</div>

<h4>Ví dụ 2 (Trường hợp 1 — t gộp một phía với Δ₀ = 10 ms khác 0)</h4>
<p><strong>Đề bài.</strong> Trên cuongthai.com (số giả định), bạn gắn bộ nhớ đệm Redis cho API lấy danh sách bài viết và đo độ trễ của hai nhóm request độc lập: Nhóm 1 (chưa có cache): n₁ = 20, x̄₁ = 148.5 ms, s₁ = 18.0 ms; Nhóm 2 (có Redis cache): n₂ = 25, x̄₂ = 131.0 ms, s₂ = 15.5 ms. Giả sử hai tổng thể chuẩn với <strong>phương sai bằng nhau</strong>. Việc duy trì Redis chỉ đáng tiền RAM nếu nó giảm độ trễ trung bình <strong>hơn 10 ms</strong>. Kiểm định tuyên bố này ở α = 0.05 và tìm cận tin cậy dưới 95% một phía cho μ₁ − μ₂.</p>
<ul>
<li><strong>Nhận diện dạng:</strong> Chốt 1 = chưa cache (chậm hơn), 2 = có Redis (nhanh hơn). "giảm hơn 10 ms" ⇒ μ₁ − μ₂ &gt; 10 ⇒ <strong>H₀: μ₁ − μ₂ = 10, H₁: μ₁ − μ₂ &gt; 10</strong> (kiểm định phía phải, Δ₀ = 10). "phương sai bằng nhau" ⇒ <strong>Trường hợp 1 (t gộp)</strong>.</li>
<li><strong>Bước 1 — Bậc tự do &amp; phương sai gộp:</strong><br>
df = 20 + 25 − 2 = <strong>43</strong>.<br>
s<sub>p</sub>² = [ 19(18.0)² + 24(15.5)² ] / 43 = (6156.0 + 5766.0) / 43 = 11922.0 / 43 ≈ <strong>277.2558</strong>.<br>
s<sub>p</sub> = √277.2558 ≈ <strong>16.6510</strong> ms.</li>
<li><strong>Bước 2 — SE<sub>p</sub> &amp; t₀:</strong><br>
1/20 + 1/25 = 0.05 + 0.04 = 0.09 ⇒ √0.09 = 0.3 tròn trĩnh!<br>
SE<sub>p</sub> = 16.6510 × 0.3 ≈ <strong>4.9953</strong> ms.<br>
Mức giảm quan sát được: x̄₁ − x̄₂ = 148.5 − 131.0 = 17.5 ms.<br>
t₀ = (17.5 − 10.0) / 4.9953 = 7.5 / 4.9953 ≈ <strong>1.5014</strong>.</li>
<li><strong>Bước 3 — Giá trị tới hạn, P-value &amp; quyết định:</strong><br>
Giá trị tới hạn một phía tại α = 0.05, df = 43: t<sub>0.05, 43</sub> ≈ <strong>1.6811</strong> (bảng 3 chữ số: 1.681).<br>
Vì t₀ = 1.5014 &lt; 1.6811 (P-value phía phải chính xác = <strong>0.0703</strong> &gt; 0.05) ⇒ <strong>Không bác bỏ H₀</strong>!</li>
<li><strong>Bước 4 — Cận tin cậy dưới 95% một phía:</strong><br>
Cận dưới = (x̄₁ − x̄₂) − t<sub>0.05, 43</sub> · SE<sub>p</sub> = 17.5 − 1.6811 × 4.9953 ≈ <strong>9.1025 ms</strong> (dùng bảng 1.681: <strong>9.1029 ms</strong>). Vì cận dưới 9.1025 ms NHỎ HƠN 10 ms nên mức giảm thật hoàn toàn có thể ≤ 10 ms — khớp 100% với kiểm định!</li>
<li><strong>Kết luận bằng lời:</strong> Dù trung bình mẫu giảm tới 17.5 ms (nhìn qua tưởng thắng lớn!), với n₁ = 20 và n₂ = 25 thì sai số chuẩn vẫn còn lớn (SE ≈ 5 ms), nên ở α = 0.05 ta CHƯA đủ bằng chứng khẳng định Redis giảm hơn 10 ms. Cần đo thêm mẫu trước khi quyết định tốn thêm chi phí RAM!</li>
</ul>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Ví dụ 2: Độ trễ API trên cuongthai.com (số giả định), phương sai bằng nhau, Delta0 = 10 ms
# Nhóm 1 = không cache (cũ), Nhóm 2 = Redis cache (mới)
# H0: mu1 - mu2 = 10, H1: mu1 - mu2 &gt; 10 (phía phải)
n1, xbar1, s1 = 20, 148.5, 18.0
n2, xbar2, s2 = 25, 131.0, 15.5
delta0 = 10.0
alpha = 0.05

df = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
sp = math.sqrt(sp2)
se_p = sp * math.sqrt(1 / n1 + 1 / n2)
t0 = (xbar1 - xbar2 - delta0) / se_p

t_crit = t_ppf(1 - alpha, df)
p_val = 1 - t_cdf(t0, df)

# Cận tin cậy dưới 95% một phía cho mu1 - mu2
lcb = (xbar1 - xbar2) - t_crit * se_p

# So với giá trị bảng t_(0.05, 43) làm tròn 3 chữ số
t_tab = round(t_crit, 3)
lcb_tab = (xbar1 - xbar2) - t_tab * se_p

print(f"df = {df}")
print(f"s_p^2 = {sp2:.4f}")
print(f"s_p   = {sp:.4f}")
print(f"SE_p  = {se_p:.4f}")
print(f"xbar1 - xbar2 = {xbar1 - xbar2:.4f} ms")
print(f"t0    = {t0:.4f}")
print(f"t_(0.05, {df}) = {t_crit:.4f}  (table 3 d.p.: {t_tab:.3f})")
print(f"Exact upper-tailed P-value = {p_val:.4f}")
print(f"Decision at alpha = 0.05: {'Reject H0' if t0 &gt; t_crit else 'Fail to reject H0'}")
print(f"95% Lower Bound (Python) = {lcb:.4f} ms")
print(f"95% Lower Bound (table)  = {lcb_tab:.4f} ms")</code></pre>
<div class="out">df = 43
s_p^2 = 277.2558
s_p   = 16.6510
SE_p  = 4.9953
xbar1 - xbar2 = 17.5000 ms
t0    = 1.5014
t_(0.05, 43) = 1.6811  (table 3 d.p.: 1.681)
Exact upper-tailed P-value = 0.0703
Decision at alpha = 0.05: Fail to reject H0
95% Lower Bound (Python) = 9.1025 ms
95% Lower Bound (table)  = 9.1029 ms</div>

<h4>Ví dụ 3 (Trường hợp 2 — t Welch với bậc tự do Welch–Satterthwaite ⌊ν⌋, kiểm định phía phải &amp; KTC 95%)</h4>
<p><strong>Đề bài.</strong> Thử nghiệm độc lập thời lượng pin (giờ) cho cảm biến nhiệt độ IoT của hai nhà cung cấp: Hãng 1: n₁ = 10, x̄₁ = 64.2, s₁ = 8.4; Hãng 2: n₂ = 18, x̄₂ = 57.6, s₂ = 3.6. Hai tổng thể xấp xỉ chuẩn và <strong>KHÔNG giả sử phương sai bằng nhau</strong> (để ý tỉ lệ s₁/s₂ = 8.4/3.6 = 2.33 &gt; 2!). (a) Kiểm định H₀: μ₁ = μ₂ đối lập H₁: μ₁ &gt; μ₂ ở α = 0.05 theo quy ước Montgomery; (b) lập khoảng tin cậy 95% hai phía cho μ₁ − μ₂.</p>
<ul>
<li><strong>Nhận diện dạng:</strong> "không giả sử phương sai bằng nhau" ⇒ <strong>Trường hợp 2 (t Welch)</strong>.</li>
<li><strong>Bước 1 — Tính sẵn A và B:</strong><br>
A = s₁² / n₁ = 8.4² / 10 = 70.56 / 10 = <strong>7.0560</strong>.<br>
B = s₂² / n₂ = 3.6² / 18 = 12.96 / 18 = <strong>0.7200</strong>.</li>
<li><strong>Bước 2 — Tính SE<sub>W</sub> và t₀*:</strong><br>
SE<sub>W</sub> = √(A + B) = √(7.0560 + 0.7200) = √7.7760 ≈ <strong>2.7885</strong> giờ.<br>
t₀* = (64.2 − 57.6 − 0) / 2.7885 = 6.6 / 2.7885 ≈ <strong>2.3668</strong>.</li>
<li><strong>Bước 3 — Bậc tự do Welch–Satterthwaite ν (nhớ làm tròn XUỐNG!):</strong><br>
Tử số: (A + B)² = 7.7760² ≈ 60.4662.<br>
Mẫu số: A²/(n₁ − 1) + B²/(n₂ − 1) = 7.0560² / 9 + 0.7200² / 17 = 5.5319 + 0.0305 = 5.5624.<br>
ν = 60.4662 / 5.5624 ≈ <strong>10.8705</strong>.<br>
Tự kiểm nhanh: min(9, 17) = 9 ≤ 10.8705 ≤ 26 — chuẩn! Thấy rõ nhóm nhỏ và nhiễu hơn (n₁ = 10, s₁ = 8.4) đã kéo bậc tự do tụt từ 26 xuống còn ~10.87.<br>
<strong>Làm tròn XUỐNG theo Montgomery:</strong> ⌊10.8705⌋ = <strong>10</strong>.</li>
<li><strong>Bước 4 — Quyết định ở α = 0.05 (phía phải):</strong><br>
t<sub>0.05, 10</sub> = <strong>1.8125</strong> (bảng 3 chữ số: 1.812). Vì t₀* = 2.3668 &gt; 1.812 ⇒ <strong>Bác bỏ H₀</strong>.<br>
P-value chính xác với df = 10 là <strong>0.0197</strong> (nếu dùng số thực df = 10.8705 thì ra 0.0188 — lệch rất nhỏ!).</li>
<li><strong>Bước 5 — KTC 95% hai phía kiểu Welch (df = 10):</strong><br>
t<sub>0.025, 10</sub> = 2.2281 (bảng 3 chữ số: 2.228).<br>
KTC = 6.6 ± 2.2281 × 2.7885 = 6.6 ± 6.2133 = <strong>(0.3867, 12.8133)</strong> giờ (dùng bảng 2.228: (0.3871, 12.8129)).</li>
<li><strong>Nhìn hậu quả nếu gộp nhầm:</strong> Python dưới đây cho thấy nếu cố dùng t gộp thì SE<sub>p</sub> = 2.2622 (bị kéo quá nhỏ!), t₀ = 2.9175 và P = 0.0036 — phóng đại bằng chứng lên hơn 5 lần chỉ vì nhóm lớn, ít nhiễu đã che lấp phương sai to của Hãng 1!</li>
</ul>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Ví dụ 3: Thời lượng pin cảm biến IoT (giờ), phương sai khác nhau (TH2 - t Welch)
# H0: mu1 - mu2 = 0, H1: mu1 - mu2 &gt; 0 ở alpha = 0.05
n1, xbar1, s1 = 10, 64.2, 8.4
n2, xbar2, s2 = 18, 57.6, 3.6
alpha = 0.05

A = s1**2 / n1
B = s2**2 / n2
se_w = math.sqrt(A + B)
t0_star = (xbar1 - xbar2) / se_w

nu_raw = (A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1))
nu_floor = math.floor(nu_raw)

# Quy ước Montgomery: dùng bậc tự do làm tròn xuống nu_floor
t_crit_one = t_ppf(1 - alpha, nu_floor)
p_val_floor = 1 - t_cdf(t0_star, nu_floor)
p_val_raw = 1 - t_cdf(t0_star, nu_raw)

# KTC 95% hai phía với df làm tròn xuống
t_crit_two = t_ppf(1 - alpha / 2, nu_floor)
ci_lo = (xbar1 - xbar2) - t_crit_two * se_w
ci_hi = (xbar1 - xbar2) + t_crit_two * se_w

# Thử xem nếu gộp nhầm thì sai lệch cỡ nào
df_pool = n1 + n2 - 2
sp = math.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_pool)
se_pool = sp * math.sqrt(1 / n1 + 1 / n2)
t0_pool = (xbar1 - xbar2) / se_pool
p_pool = 1 - t_cdf(t0_pool, df_pool)

print(f"A = s1^2/n1 = {A:.4f}")
print(f"B = s2^2/n2 = {B:.4f}")
print(f"SE_W = sqrt(A + B) = {se_w:.4f}")
print(f"t0*  = {t0_star:.4f}")
print(f"nu (raw Welch-Satterthwaite) = {nu_raw:.4f}")
print(f"nu (Montgomery floor)        = {nu_floor}  (bounds: {min(n1-1, n2-1)} &lt;= {nu_raw:.4f} &lt;= {n1+n2-2})")
print(f"t_(0.05, {nu_floor}) = {t_crit_one:.4f}  (table 3 d.p.: {t_crit_one:.3f})")
print(f"P-value (df={nu_floor} floor) = {p_val_floor:.4f}")
print(f"P-value (df={nu_raw:.4f} raw) = {p_val_raw:.4f}")
print(f"Decision at alpha = 0.05: {'Reject H0' if t0_star &gt; t_crit_one else 'Fail to reject H0'}")
print(f"t_(0.025, {nu_floor}) = {t_crit_two:.4f}  (table 3 d.p.: {t_crit_two:.3f})")
print(f"95% Welch CI (df={nu_floor})  = ({ci_lo:.4f}, {ci_hi:.4f})")
print(f"--- If mistakenly pooled (df={df_pool}) ---")
print(f"s_p = {sp:.4f}, SE_p = {se_pool:.4f}, t0_pool = {t0_pool:.4f}, P_pool = {p_pool:.4f}")</code></pre>
<div class="out">A = s1^2/n1 = 7.0560
B = s2^2/n2 = 0.7200
SE_W = sqrt(A + B) = 2.7885
t0*  = 2.3668
nu (raw Welch-Satterthwaite) = 10.8705
nu (Montgomery floor)        = 10  (bounds: 9 &lt;= 10.8705 &lt;= 26)
t_(0.05, 10) = 1.8125  (table 3 d.p.: 1.812)
P-value (df=10 floor) = 0.0197
P-value (df=10.8705 raw) = 0.0188
Decision at alpha = 0.05: Reject H0
t_(0.025, 10) = 2.2281  (table 3 d.p.: 2.228)
95% Welch CI (df=10)  = (0.3867, 12.8133)
--- If mistakenly pooled (df=26) ---
s_p = 5.7357, SE_p = 2.2622, t0_pool = 2.9175, P_pool = 0.0036</div>

<h4>Ví dụ 4 (Ngang đề FE: tổ hợp t gộp tính độ rộng KTC + bẫy mẫu cặp vs mẫu độc lập)</h4>
<p><strong>Phần (a) — Tổ hợp kiểu đề FE:</strong> Đo chiều dài thanh kim loại (cm) lấy ngẫu nhiên từ hai nhà máy: Nhà máy 1: n₁ = 22, x̄₁ = 12.4, s₁ = 1.45; Nhà máy 2: n₂ = 18, x̄₂ = 11.7, s₂ = 1.95. Giả sử phương sai bằng nhau. Tìm (i) s<sub>p</sub>, (ii) thống kê kiểm định t₀ cho H₀: μ₁ = μ₂, và (iii) <strong>độ rộng</strong> của KTC 99% hai phía cho μ₁ − μ₂ (cho t<sub>0.005, 38</sub> = 2.712).</p>
<ul>
<li>df = 22 + 18 − 2 = 38.</li>
<li>s<sub>p</sub>² = [ 21(1.45)² + 17(1.95)² ] / 38 = (44.1525 + 64.6425) / 38 = 108.7950 / 38 ≈ 2.8630 ⇒ s<sub>p</sub> = <strong>1.6920</strong> cm.</li>
<li>SE<sub>p</sub> = 1.6920 · √(1/22 + 1/18) = 1.6920 · 0.317821 ≈ <strong>0.5378</strong> cm.</li>
<li>t₀ = (12.4 − 11.7) / 0.5378 = 0.7 / 0.5378 ≈ <strong>1.3017</strong>.</li>
<li>Độ rộng KTC 99%: W = 2 · t<sub>0.005, 38</sub> · SE<sub>p</sub> = 2 × 2.712 × 0.5378 ≈ <strong>2.9169</strong> cm (dùng t chính xác của Python 2.7116 cho <strong>2.9164</strong> cm).</li>
</ul>
<p><strong>Phần (b) — Tận mắt thấy vì sao KHÔNG ĐƯỢC dùng Bài 9.5 cho dữ liệu ghép cặp:</strong> Một lập trình viên backend đo thời gian chạy (ms) của Truy vấn A và Truy vấn B trên <strong>cùng 8 API endpoint</strong>: Truy vấn A = [82, 115, 64, 140, 95, 178, 72, 130]; Truy vấn B = [76, 108, 60, 131, 90, 169, 68, 122]. Để ý Truy vấn B nhanh hơn Truy vấn A trên CẢ 8 endpoint với hiệu từng cặp d<sub>i</sub> = [6, 7, 4, 9, 5, 9, 4, 8] ms!</p>
<ul>
<li><strong>Cách ĐÚNG (t theo cặp — bài 9.3, df = 7):</strong> d̄ = 6.5000 ms, s<sub>d</sub> = 2.0702 ms, SE = 2.0702/√8 = 0.7319 ms, t₀ = 6.5 / 0.7319 = <strong>8.8807</strong>, P = <strong>0.000047</strong> ⇒ bằng chứng áp đảo rằng Truy vấn B nhanh hơn!</li>
<li><strong>Cách SAI (ép dùng t gộp độc lập, df = 14):</strong> x̄₁ − x̄₂ = 6.5000 ms, s₁ = 38.7593, s₂ = 36.8355, SE<sub>p</sub> = <strong>18.9048 ms</strong> (phình to gấp 26 lần!), t₀ = <strong>0.3438</strong>, P = <strong>0.7361</strong> ⇒ mù hoàn toàn trước sự cải thiện có thật!</li>
</ul>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

# Ví dụ 4a: Tổ hợp t gộp kiểu đề FE (s_p, t0, độ rộng KTC 99%)
n1, xbar1, s1 = 22, 12.4, 1.45
n2, xbar2, s2 = 18, 11.7, 1.95
df_a = n1 + n2 - 2
sp2_a = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_a
sp_a = math.sqrt(sp2_a)
se_a = sp_a * math.sqrt(1 / n1 + 1 / n2)
t0_a = (xbar1 - xbar2) / se_a
t_crit_99 = t_ppf(0.995, df_a)
width_99 = 2 * t_crit_99 * se_a
t_tab_99 = round(t_crit_99, 3)
width_99_tab = 2 * t_tab_99 * se_a

print("=== Part 4a (FE pooled combo) ===")
print(f"df = {df_a}")
print(f"s_p^2 = {sp2_a:.4f}, s_p = {sp_a:.4f}")
print(f"SE_p  = {se_a:.4f}")
print(f"t0    = {t0_a:.4f}")
print(f"t_(0.005, {df_a}) = {t_crit_99:.4f} (table 3 d.p.: {t_tab_99:.3f})")
print(f"99% CI Width (Python) = {width_99:.4f}")
print(f"99% CI Width (table)  = {width_99_tab:.4f}")

# Ví dụ 4b: Cùng 8 API endpoint chạy Query A vs Query B (so sánh t cặp vs t độc lập sai)
query_a = [82, 115, 64, 140, 95, 178, 72, 130]
query_b = [76, 108, 60, 131, 90, 169, 68, 122]
diffs = [a - b for a, b in zip(query_a, query_b)]

# ĐÚNG: Kiểm định t theo cặp (df = n - 1 = 7)
n_pairs = len(diffs)
d_bar = mean(diffs)
s_d = stdev(diffs)
se_pair = s_d / math.sqrt(n_pairs)
t_pair = d_bar / se_pair
p_pair = 2 * (1 - t_cdf(abs(t_pair), n_pairs - 1))

# SAI: Coi như hai mẫu độc lập (t gộp, df = 14)
m1, m2 = mean(query_a), mean(query_b)
sd1, sd2 = stdev(query_a), stdev(query_b)
df_ind = len(query_a) + len(query_b) - 2
sp_ind = math.sqrt(((len(query_a) - 1) * sd1**2 + (len(query_b) - 1) * sd2**2) / df_ind)
se_ind = sp_ind * math.sqrt(1 / len(query_a) + 1 / len(query_b))
t_ind = (m1 - m2) / se_ind
p_ind = 2 * (1 - t_cdf(abs(t_ind), df_ind))

print("=== Part 4b (Paired vs Wrong Independent on 8 endpoints) ===")
print(f"d_i = {diffs}")
print(f"Paired (CORRECT): d_bar = {d_bar:.4f}, s_d = {s_d:.4f}, SE = {se_pair:.4f}, t0 = {t_pair:.4f}, df = {n_pairs-1}, P = {p_pair:.6f}")
print(f"Indep  (WRONG):   m1-m2 = {m1-m2:.4f}, s1 = {sd1:.4f}, s2 = {sd2:.4f}, SE = {se_ind:.4f}, t0 = {t_ind:.4f}, df = {df_ind}, P = {p_ind:.4f}")</code></pre>
<div class="out">=== Part 4a (FE pooled combo) ===
df = 38
s_p^2 = 2.8630, s_p = 1.6920
SE_p  = 0.5378
t0    = 1.3017
t_(0.005, 38) = 2.7116 (table 3 d.p.: 2.712)
99% CI Width (Python) = 2.9164
99% CI Width (table)  = 2.9169
=== Part 4b (Paired vs Wrong Independent on 8 endpoints) ===
d_i = [6, 7, 4, 9, 5, 9, 4, 8]
Paired (CORRECT): d_bar = 6.5000, s_d = 2.0702, SE = 0.7319, t0 = 8.8807, df = 7, P = 0.000047
Indep  (WRONG):   m1-m2 = 6.5000, s1 = 38.7593, s2 = 36.8355, SE = 18.9048, t0 = 0.3438, df = 14, P = 0.7361</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Thay vì học thuộc lòng câu "phương sai khác nhau thì dùng Welch", ta hãy <strong>tự chứng minh bằng mô phỏng Monte Carlo</strong>! Chương trình dưới đây cài sẵn hai hàm dùng lại được (<code>pooled_t_test</code> và <code>welch_t_test</code>) rồi mô phỏng 4,000 thí nghiệm trong đó <strong>H₀ ĐÚNG (μ₁ = μ₂ = 50)</strong> ở mức ý nghĩa mục tiêu α = 0.05. Một kiểm định trung thực chỉ được phép báo động giả khoảng 5% (0.0500). Xem biểu đồ chữ vẽ ra trong 3 kịch bản:</p>
<p><strong>Cách tự chạy trên máy bạn:</strong> đặt <code>tk.py</code> cùng thư mục với tệp này (lưu thành <code>mophong_t.py</code>), rồi gõ <code>python3 mophong_t.py</code> (Mac/Linux) hoặc <code>py mophong_t.py</code> (Windows). Chỉ dùng thư viện chuẩn Python 3.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import t_cdf, t_ppf

def pooled_t_test(xbar1, s1, n1, xbar2, s2, n2, delta0=0.0, alpha=0.05):
    df = n1 + n2 - 2
    sp = math.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df)
    se = sp * math.sqrt(1 / n1 + 1 / n2)
    t0 = (xbar1 - xbar2 - delta0) / se
    p_val = 2 * (1 - t_cdf(abs(t0), df))
    t_crit = t_ppf(1 - alpha / 2, df)
    ci = ((xbar1 - xbar2) - t_crit * se, (xbar1 - xbar2) + t_crit * se)
    return {"sp": sp, "se": se, "df": df, "t0": t0, "p": p_val, "ci": ci}

def welch_t_test(xbar1, s1, n1, xbar2, s2, n2, delta0=0.0, alpha=0.05):
    A, B = s1**2 / n1, s2**2 / n2
    se = math.sqrt(A + B)
    t0 = (xbar1 - xbar2 - delta0) / se
    nu_raw = (A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1))
    df = math.floor(nu_raw)
    p_val = 2 * (1 - t_cdf(abs(t0), df))
    t_crit = t_ppf(1 - alpha / 2, df)
    ci = ((xbar1 - xbar2) - t_crit * se, (xbar1 - xbar2) + t_crit * se)
    return {"se": se, "nu_raw": nu_raw, "df": df, "t0": t0, "p": p_val, "ci": ci}

# Mô phỏng Monte Carlo: mu1 = mu2 = 50 (H0 ĐÚNG), mức mục tiêu hai phía alpha = 0.05
# So sánh tỉ lệ báo động giả (sai lầm loại I thực nghiệm) của t gộp vs t Welch
random.seed(291)
N_SIM = 4000
alpha = 0.05
t_cache = {}

def get_t_crit(df):
    if df not in t_cache:
        t_cache[df] = t_ppf(1 - alpha / 2, df)
    return t_cache[df]

scenarios = [
    ("Equal var (n1=8, s1=10; n2=32, s2=10)", 8, 10.0, 32, 10.0),
    ("Small n, BIG var (n1=8, s1=20; n2=32, s2=5)", 8, 20.0, 32, 5.0),
    ("Large n, BIG var (n1=32, s1=20; n2=8, s2=5)", 32, 20.0, 8, 5.0),
]

print("Monte Carlo Type I Error Rate (H0 true: mu1 = mu2 = 50, target alpha = 0.0500)")
print("Each '#' represents 0.01 (1 percentage point) of false positives:")
print("-" * 76)

for label, n1, sig1, n2, sig2 in scenarios:
    rej_pool = 0
    rej_welch = 0
    df_pool = n1 + n2 - 2
    t_crit_pool = get_t_crit(df_pool)
    for _ in range(N_SIM):
        g1 = [random.gauss(50.0, sig1) for _ in range(n1)]
        g2 = [random.gauss(50.0, sig2) for _ in range(n2)]
        m1, s1 = mean(g1), stdev(g1)
        m2, s2 = mean(g2), stdev(g2)
        # Kiểm định t gộp
        sp = math.sqrt(((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_pool)
        t_p = (m1 - m2) / (sp * math.sqrt(1 / n1 + 1 / n2))
        if abs(t_p) &gt; t_crit_pool:
            rej_pool += 1
        # Kiểm định t Welch (làm tròn xuống theo Montgomery)
        A, B = s1**2 / n1, s2**2 / n2
        t_w = (m1 - m2) / math.sqrt(A + B)
        df_w = math.floor((A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1)))
        if abs(t_w) &gt; get_t_crit(df_w):
            rej_welch += 1
    rate_p = rej_pool / N_SIM
    rate_w = rej_welch / N_SIM
    bar_p = "#" * round(rate_p * 100)
    bar_w = "#" * round(rate_w * 100)
    print(f"Scenario: {label}")
    print(f"  Pooled t : {rate_p:.4f} | {bar_p}")
    print(f"  Welch  t : {rate_w:.4f} | {bar_w}")</code></pre>
<div class="out">Monte Carlo Type I Error Rate (H0 true: mu1 = mu2 = 50, target alpha = 0.0500)
Each '#' represents 0.01 (1 percentage point) of false positives:
----------------------------------------------------------------------------
Scenario: Equal var (n1=8, s1=10; n2=32, s2=10)
  Pooled t : 0.0483 | #####
  Welch  t : 0.0488 | #####
Scenario: Small n, BIG var (n1=8, s1=20; n2=32, s2=5)
  Pooled t : 0.3020 | ##############################
  Welch  t : 0.0430 | ####
Scenario: Large n, BIG var (n1=32, s1=20; n2=8, s2=5)
  Pooled t : 0.0008 | 
  Welch  t : 0.0460 | #####</div>
<p><strong>Nhìn kỹ biểu đồ cột đó!</strong> Khi phương sai thật bằng nhau (Kịch bản 1), Welch cho kết quả gần như y hệt t gộp (0.0488 so với 0.0483). Khi mẫu nhỏ lại có phương sai lớn (Kịch bản 2 — cực kỳ hay gặp khi chạy canary release!), t gộp vọt lên <strong>30.20% báo động giả</strong> (gấp 6 lần mức α = 0.05 đã hứa!), trong khi Welch đứng vững ở 0.0430. Còn khi mẫu lớn có phương sai lớn (Kịch bản 3), t gộp tụt xuống 0.0008 (quá khắt khe, gần như mù trước khác biệt thật!), còn Welch vẫn giữ đẹp ở 0.0460. Chỉ một biểu đồ là đủ hiểu vì sao đi làm người ta chọn Welch làm mặc định.</p>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong các đề Progress Test 3 và Final Exam MAS291 gần đây, Montgomery mục 10.2 xuất hiện đều đặn dưới 5 dạng quen thuộc: (1) tính thẳng <strong>độ lệch chuẩn gộp s<sub>p</sub></strong> từ n₁, s₁, n₂, s₂; (2) tính <strong>thống kê kiểm định t₀</strong> gộp cho H₀: μ₁ = μ₂ (hoặc Δ₀ ≠ 0); (3) tính <strong>KTC hai phía hoặc độ rộng (width)</strong> của KTC gộp (kèm giá trị tới hạn một phía hoặc z để bẫy); (4) tính <strong>bậc tự do Welch–Satterthwaite ⌊ν⌋</strong> và <strong>t₀*</strong> khi phương sai khác nhau; và (5) đọc câu chữ đề để chọn đúng phương pháp (z vs t gộp vs t Welch vs t cặp).</p>

<p><strong>5 câu trắc nghiệm luyện tay kiểu đề thật (số mới hoàn toàn, mọi đáp số và phương án nhiễu đã kiểm bằng Python):</strong></p>
<ol>
<li><strong>(Tính độ lệch chuẩn gộp s<sub>p</sub>)</strong> Hai mẫu ngẫu nhiên độc lập từ hai tổng thể chuẩn có phương sai bằng nhau cho n₁ = 19, x̄₁ = 51.2, s₁ = 2.4 và n₂ = 15, x̄₂ = 49.8, s₂ = 3.6. Độ lệch chuẩn gộp (pooled standard deviation) s<sub>p</sub> bằng bao nhiêu?<br>
A. 8.910 &nbsp;&nbsp; B. 2.985 &nbsp;&nbsp; C. 3.000 &nbsp;&nbsp; D. 3.059<br>
<strong>Đáp án: B (2.985).</strong> df = 19 + 15 − 2 = 32; s<sub>p</sub>² = [18(2.4)² + 14(3.6)²] / 32 = (103.68 + 181.44)/32 = 285.12/32 = 8.9100 ⇒ s<sub>p</sub> = √8.9100 = <strong>2.9850</strong>.<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (8.910) chính là s<sub>p</sub>² (quên lấy căn — lộ ngay khi kiểm chặn 2.4 ≤ s<sub>p</sub> ≤ 3.6!). C (3.000) là trung bình cộng (2.4 + 3.6)/2. D (3.059) là √((2.4² + 3.6²)/2) không có trọng số dù n₁ ≠ n₂.</li>

<li><strong>(Tính thống kê kiểm định t₀ gộp)</strong> Hai mẫu độc lập từ hai tổng thể chuẩn cùng phương sai cho n₁ = 20, x̄₁ = 74.5, s₁ = 4.0 và n₂ = 25, x̄₂ = 71.2, s₂ = 4.6. Tìm thống kê kiểm định t₀ cho H₀: μ₁ = μ₂.<br>
A. −2.53 &nbsp;&nbsp; B. 1.82 &nbsp;&nbsp; C. 2.53 &nbsp;&nbsp; D. 0.58<br>
<strong>Đáp án: C (2.53).</strong> df = 43; s<sub>p</sub>² = [19(16) + 24(21.16)] / 43 = 811.84/43 = 18.8800 ⇒ s<sub>p</sub> = 4.3451; SE<sub>p</sub> = 4.3451 · √(1/20 + 1/25) = 4.3451 × 0.3 = 1.3035; t₀ = (74.5 − 71.2) / 1.3035 = <strong>2.5316 ≈ 2.53</strong>.<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (−2.53) đổi ngược x̄₂ − x̄₁ thay vì x̄₁ − x̄₂. B (1.82) cộng thẳng sai số chuẩn s₁/√n₁ + s₂/√n₂ thay vì gộp. D (0.58) quên lấy căn s<sub>p</sub>² khi tính SE!</li>

<li><strong>(Tính độ rộng KTC 95% gộp)</strong> Hai mẫu độc lập từ hai tổng thể chuẩn có phương sai bằng nhau cho n₁ = 18, x̄₁ = 10.5, s₁ = 1.6 và n₂ = 14, x̄₂ = 11.2, s₂ = 2.2. Cho t<sub>0.05, 30</sub> = 1.697, t<sub>0.025, 30</sub> = 2.042, z<sub>0.025</sub> = 1.960. <strong>Độ rộng (width)</strong> của KTC 95% hai phía cho μ₁ − μ₂ là bao nhiêu?<br>
A. 1.3706 &nbsp;&nbsp; B. 2.2781 &nbsp;&nbsp; C. 2.6312 &nbsp;&nbsp; D. 2.7413<br>
<strong>Đáp án: D (2.7413).</strong> df = 18 + 14 − 2 = 30; s<sub>p</sub>² = [17(2.56) + 13(4.84)] / 30 = 106.44/30 = 3.5480 ⇒ s<sub>p</sub> = 1.8836; SE<sub>p</sub> = 1.8836 · √(1/18 + 1/14) = 0.6712; Độ rộng W = 2 · t<sub>0.025, 30</sub> · SE<sub>p</sub> = 2 × 2.042 × 0.6712 = <strong>2.7413</strong> (Python chính xác t = 2.0423 cho 2.7416).<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (1.3706) mới là biên sai số E (quên nhân 2!). B (2.2781) lấy nhầm t<sub>0.05, 30</sub> = 1.697 (một phía). C (2.6312) dùng z<sub>0.025</sub> = 1.960 dù chưa biết σ₁, σ₂.</li>

<li><strong>(Bậc tự do Welch–Satterthwaite và t₀*)</strong> Hai mẫu độc lập từ hai tổng thể chuẩn <strong>có phương sai khác nhau</strong> cho n₁ = 9, x̄₁ = 88.0, s₁ = 9.0 và n₂ = 16, x̄₂ = 81.5, s₂ = 4.0. Theo quy ước Montgomery, thống kê kiểm định t₀* và bậc tự do ν cho H₀: μ₁ = μ₂ là:<br>
A. t₀* = 2.0555, df = 9 &nbsp;&nbsp; B. t₀* = 2.0555, df = 10 &nbsp;&nbsp; C. t₀* = 2.0555, df = 23 &nbsp;&nbsp; D. t₀* = 2.0555, df = 11<br>
<strong>Đáp án: A (t₀* = 2.0555, df = 9).</strong> A = 9²/9 = 9.0, B = 4²/16 = 1.0 ⇒ SE<sub>W</sub> = √(9 + 1) = √10 = 3.1623 ⇒ t₀* = (88.0 − 81.5)/3.1623 = <strong>2.0555</strong>. ν = (9 + 1)² / (9²/8 + 1²/15) = 100 / (10.125 + 0.0667) = 100 / 10.1917 = 9.8119 ⇒ Montgomery làm tròn <strong>XUỐNG</strong> thành <strong>⌊ν⌋ = 9</strong>.<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> B (df = 10) làm tròn LÊN thay vì xuống. C (df = 23) dùng nhầm df gộp = n₁ + n₂ − 2. D (df = 11) quên chia cho n₁, n₂ trong công thức Welch–Satterthwaite (ra 11.24 → 11)!</li>

<li><strong>(Δ₀ khác 0 và giá trị tới hạn một phía)</strong> Hai mẫu độc lập so thời gian biên dịch (giây) của trình biên dịch cũ và mới: Cũ (nhóm 1): n₁ = 15, x̄₁ = 34.0, s₁ = 4.2; Mới (nhóm 2): n₂ = 15, x̄₂ = 28.5, s₂ = 3.8. Giả sử phương sai bằng nhau. Ở α = 0.05, kiểm định xem trình biên dịch mới có giảm thời gian trung bình <strong>hơn 3 giây</strong> không (H₀: μ₁ − μ₂ = 3 đối lập H₁: μ₁ − μ₂ &gt; 3). Cho t<sub>0.05, 28</sub> = 1.701 và t<sub>0.025, 28</sub> = 2.048.<br>
A. t₀ = 3.7609; bác bỏ H₀ &nbsp;&nbsp; B. t₀ = 1.7095; không bác bỏ H₀ &nbsp;&nbsp; C. t₀ = 1.7095; bác bỏ H₀ &nbsp;&nbsp; D. t₀ = −1.7095; không bác bỏ H₀<br>
<strong>Đáp án: C (t₀ = 1.7095; bác bỏ H₀).</strong> Vì n₁ = n₂ = 15 nên s<sub>p</sub>² = (4.2² + 3.8²)/2 = 16.04 ⇒ s<sub>p</sub> = 4.0050; SE<sub>p</sub> = 4.0050 · √(2/15) = 1.4624; t₀ = (34.0 − 28.5 − 3.0) / 1.4624 = 2.5 / 1.4624 = <strong>1.7095</strong>. Vì H₁ là một phía phải ở α = 0.05, so với t<sub>0.05, 28</sub> = 1.701: 1.7095 &gt; 1.701 (P chính xác = 0.0492) ⇒ <strong>bác bỏ H₀</strong>.<br>
<em>Vì sao phương án nhiễu hấp dẫn mà sai:</em> A (3.7609) quên trừ Δ₀ = 3! B tính đúng t₀ = 1.7095 nhưng lại so với t<sub>0.025, 28</sub> = 2.048 (hai phía) làm đảo ngược hoàn toàn kết luận! D bấm ngược dấu tử số.</li>
</ol>
<p><strong>5 phép tự kiểm nhanh trước khi khoanh đáp án:</strong></p>
<ul>
<li>Kiểm <strong>min(s₁, s₂) ≤ s<sub>p</sub> ≤ max(s₁, s₂)</strong> ngay khi vừa bấm xong s<sub>p</sub>.</li>
<li>Kiểm <strong>min(n₁ − 1, n₂ − 1) ≤ ν<sub>Welch</sub> ≤ n₁ + n₂ − 2</strong>, rồi làm tròn <strong>XUỐNG</strong> thành ⌊ν⌋.</li>
<li>Kiểm <strong>dấu</strong> của t₀: nếu x̄₁ − x̄₂ &gt; Δ₀ thì t₀ BẮT BUỘC phải dương!</li>
<li>Đọc kỹ đề hỏi <strong>"width"</strong> (= 2E, KHÔNG phải E) và kiểm định/KTC là <strong>một phía</strong> (α) hay <strong>hai phía</strong> (α/2).</li>
<li>Không chọn z chỉ vì cuối đề in z<sub>0.025</sub> = 1.96 — luôn kiểm xem σ₁, σ₂ ĐÃ BIẾT hay CHƯA BIẾT trước tiên!</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Giả sử khi đi OJT làm backend Node.js / Spring Boot, bạn tung bản viết lại của API thanh toán theo kiểu <strong>canary release (triển khai thử một phần lưu lượng)</strong> trên cuongthai.com (số giả định): 80% request vẫn đi vào API cũ ổn định (n₁ = 24), còn 20% đi vào API canary mới (n₂ = 8). Hai nhóm request tách biệt nên là mẫu độc lập; nhóm canary ít hơn và hay có nhiễu khởi động/cache lạnh nên phương sai dễ khác nhóm cũ — BẮT BUỘC dùng <strong>t Welch</strong>!</p>
<p>Công cụ thật ở doanh nghiệp: Excel có sẵn hàm <code>T.TEST(range1, range2, tails, 3)</code> (type = 3 là Welch hai mẫu phương sai không bằng nhau; type = 2 là t gộp; type = 1 là mẫu cặp) và Data Analysis ToolPak mục <em>t-Test: Two-Sample Assuming Unequal Variances</em>; R dùng <code>t.test(x, y)</code> mặc định Welch (<code>var.equal = FALSE</code>); Python với SciPy dùng <code>ttest_ind(a, b, equal_var=False)</code>. Dưới đây là cách bạn tự chạy đúng phép kiểm đó bằng Python thư viện chuẩn + <code>tk.py</code>:</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import t_cdf, t_ppf

# Triển khai A/B canary trên cuongthai.com (số giả định: độ trễ API thanh toán, ms)
# Chia lưu lượng không đều (80% cũ / 20% canary): mẫu độc lập, mặc định dùng t Welch
old_api = [122, 135, 118, 141, 129, 148, 131, 125, 138, 144,
           127, 133, 139, 121, 136, 142, 128, 134, 130, 145,
           126, 137, 132, 140]
canary_api = [108, 119, 102, 149, 115, 98, 127, 112]

n1, m1, s1 = len(old_api), mean(old_api), stdev(old_api)
n2, m2, s2 = len(canary_api), mean(canary_api), stdev(canary_api)

A, B = s1**2 / n1, s2**2 / n2
se_w = math.sqrt(A + B)
t_w = (m1 - m2) / se_w
nu_raw = (A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1))
df_w = math.floor(nu_raw)
p_two = 2 * (1 - t_cdf(abs(t_w), df_w))
t_crit = t_ppf(0.975, df_w)
ci_lo = (m1 - m2) - t_crit * se_w
ci_hi = (m1 - m2) + t_crit * se_w

print(f"Old API    : n1 = {n1}, mean = {m1:.4f} ms, s1 = {s1:.4f} ms")
print(f"Canary API : n2 = {n2}, mean = {m2:.4f} ms, s2 = {s2:.4f} ms")
print(f"Spread ratio s2/s1 = {s2 / s1:.4f} (canary has higher variance + smaller n -&gt; Welch required!)")
print(f"Mean drop (old - canary) = {m1 - m2:.4f} ms")
print(f"Welch SE = {se_w:.4f} ms, t0* = {t_w:.4f}, nu_raw = {nu_raw:.4f}, df_floor = {df_w}")
print(f"Two-sided P-value = {p_two:.4f}")
print(f"95% Welch CI = ({ci_lo:.4f}, {ci_hi:.4f}) ms")
print(f"Decision at alpha = 0.05: {'Reject H0 (statistically significant)' if p_two &lt;= 0.05 else 'Fail to reject H0'}")</code></pre>
<div class="out">Old API    : n1 = 24, mean = 133.3750 ms, s1 = 7.9827 ms
Canary API : n2 = 8, mean = 116.2500 ms, s2 = 16.1223 ms
Spread ratio s2/s1 = 2.0197 (canary has higher variance + smaller n -&gt; Welch required!)
Mean drop (old - canary) = 17.1250 ms
Welch SE = 5.9284 ms, t0* = 2.8886, nu_raw = 8.1742, df_floor = 8
Two-sided P-value = 0.0202
95% Welch CI = (3.4540, 30.7960) ms
Decision at alpha = 0.05: Reject H0 (statistically significant)</div>
<p>Đọc kỹ góc nhìn kỹ sư từ KTC 95%: tuy P = 0.0202 có ý nghĩa thống kê, nhưng độ lệch chuẩn của bản canary tăng gấp đôi (16.12 so với 7.98 ms — để ý đỉnh 149 ms!) và mức nhanh hơn thực tế có thể chỉ tầm 3.45 ms. Kỹ sư giỏi sẽ điều tra nguyên nhân đỉnh trễ đó và theo dõi thêm p95 trước khi đẩy 100% lưu lượng sang bản mới! Muốn học sâu về chọn kiểm định và thiết kế A/B test trực tuyến khi đi làm: xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">Statistics &amp; Data Science — Bài 5.3</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">Bài 8.2 (Thiết kế A/B test)</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Khi so sánh trung bình hai nhóm độc lập mà chưa biết phương sai, bạn chọn t gộp (Student) hay t Welch? Vì sao?"</strong><br>
<em>Trả lời ngắn:</em> Mặc định chọn <strong>t Welch</strong>. Khi phương sai thật bằng nhau, Welch gần như không thua kém lực kiểm định so với t gộp; còn khi phương sai khác nhau và cỡ mẫu lệch (như canary 80/20), t gộp có thể đẩy sai lầm loại I lên rất cao trong khi Welch vẫn giữ ổn định sát α.</li>
<li><strong>"Sao không chạy kiểm định F kiểm tra hai phương sai có bằng nhau trước, rồi tuỳ kết quả mà chọn t gộp hay t Welch?"</strong><br>
<em>Trả lời ngắn:</em> Quy trình hai bước (kiểm định F trước rồi mới chạy t) làm lệch tỉ lệ sai lầm loại I tổng thể, hơn nữa kiểm định F rất nhạy với việc dữ liệu không chuẩn. Chạy thẳng t Welch vừa đơn giản hơn vừa an toàn hơn.</li>
<li><strong>"Team benchmark Thuật toán A và Thuật toán B trên cùng 50 câu truy vấn. Nên chạy t Welch hai mẫu hay t theo cặp?"</strong><br>
<em>Trả lời ngắn:</em> <strong>Kiểm định t theo cặp (paired t)</strong>! Mỗi câu truy vấn có độ phức tạp nền khác nhau; trừ trực tiếp A<sub>i</sub> − B<sub>i</sub> trên từng truy vấn giúp khử hoàn toàn độ lệch giữa các truy vấn, làm SE nhỏ đi nhiều lần và tăng mạnh lực phát hiện khác biệt thật.</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<div class="callout warn"><strong>Lưu ý phạm vi:</strong> Hai ý dưới đây nằm <strong>ngoài giáo trình FLM của MAS291</strong> và KHÔNG ra trong Progress Test hay Final Exam — đọc để hiểu sâu khi đi làm.</div>
<ul>
<li><strong>Montgomery mục 10.5 (kiểm định F so sánh hai phương sai) và vì sao thực tế tránh kiểm định 2 bước:</strong> Sách Montgomery có mục 10.5 dạy kiểm định F cho H₀: σ₁² = σ₂² (không nằm trong danh sách buổi FLM). Kiểm định F hữu ích khi bản thân <em>độ phân tán</em> mới là mục tiêu kỹ thuật (vd kiểm xem máy mới có ổn định hơn máy cũ không), nhưng giới thống kê hiện đại khuyên không dùng nó làm "cổng gác" để chọn giữa t gộp và t Welch vì kiểm định F dễ sai lệch khi dữ liệu hơi lệch chuẩn và làm sai mức α tổng thể.</li>
<li><strong>Khi dữ liệu lệch rất nặng và cỡ mẫu nhỏ (vd độ trễ p95, doanh thu từng khách):</strong> Cả t gộp lẫn t Welch đều dựa vào giả định tổng thể chuẩn (hoặc cỡ mẫu đủ lớn nhờ CLT). Khi n nhỏ mà phân phối có đuôi cực dài, thực tế hay dùng <strong>biến đổi log</strong> (so sánh trung bình hình học), kiểm định phi tham số theo thứ hạng như <strong>Mann–Whitney U / Wilcoxon rank-sum</strong>, hoặc <strong>khoảng tin cậy bootstrap</strong> — xem sâu hơn ở <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-4-3-bootstrap">Statistics &amp; Data Science — Bài 4.3 (Bootstrap)</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Tính tay trên giấy TRƯỚC (chưa chạy Python vội!):</strong> Bạn so sánh thời gian phản hồi API (ms) giữa hai vùng máy chủ độc lập: Vùng 1 (Singapore): n₁ = 12, x̄₁ = 92.4 ms, s₁ = 6.0 ms; Vùng 2 (Tokyo): n₂ = 16, x̄₂ = 86.4 ms, s₂ = 4.8 ms. Giả sử hai tổng thể chuẩn, α = 0.05, kiểm định hai phía H₀: μ₁ = μ₂ đối lập H₁: μ₁ ≠ μ₂.</li>
<li><strong>Phần A (t gộp):</strong> Giả sử phương sai bằng nhau, tự tính trên giấy df, s<sub>p</sub>², s<sub>p</sub>, SE<sub>p</sub>, t₀, KTC 95% hai phía và độ rộng W.</li>
<li><strong>Phần B (t Welch):</strong> Giờ KHÔNG giả sử phương sai bằng nhau. Tự tính A = s₁²/n₁, B = s₂²/n₂, SE<sub>W</sub>, ν thô, ⌊ν⌋ làm tròn xuống theo Montgomery, t₀*, và KTC 95% kiểu Welch.</li>
<li><strong>Chạy Python kiểm lại:</strong> Viết script nhỏ import <code>t_cdf</code> và <code>t_ppf</code> từ <code>tk.py</code>, chạy để đối chiếu với bài làm trên giấy (để ý hai cách ra rất sát nhau vì tỉ lệ s₁/s₂ = 1.25 nhỏ!).</li>
</ol>
<p><strong>Đạt khi:</strong> Con số tính tay khớp với output Python (sai khác tối đa ở chữ số cuối do làm tròn bảng): Phần A ra df = 26, s<sub>p</sub> = 5.3407, t₀ = 2.9419, P = 0.0068, KTC 95% = (1.8077, 10.1923), Độ rộng = 8.3846; Phần B ra A = 3.0000, B = 1.4400, ν = 20.6118 → ⌊ν⌋ = 20, t₀* = 2.8475, P = 0.0100, KTC 95% = (1.6046, 10.3954).</p>
</div>
<pre><code class="language-python">import math
from tk import t_cdf, t_ppf

# Kiểm bài thực hành: so sánh hai vùng máy chủ (ms)
n1, x1, s1 = 12, 92.4, 6.0
n2, x2, s2 = 16, 86.4, 4.8
alpha = 0.05

# Phần A: t gộp (giả sử phương sai bằng nhau)
df_p = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_p
sp = math.sqrt(sp2)
se_p = sp * math.sqrt(1 / n1 + 1 / n2)
t0_p = (x1 - x2) / se_p
t_crit_p = t_ppf(1 - alpha / 2, df_p)
p_p = 2 * (1 - t_cdf(abs(t0_p), df_p))
ci_p = ((x1 - x2) - t_crit_p * se_p, (x1 - x2) + t_crit_p * se_p)
w_p = 2 * t_crit_p * se_p

# Phần B: t Welch (không giả sử phương sai bằng nhau)
A, B = s1**2 / n1, s2**2 / n2
se_w = math.sqrt(A + B)
t0_w = (x1 - x2) / se_w
nu_raw = (A + B)**2 / (A**2 / (n1 - 1) + B**2 / (n2 - 1))
df_w = math.floor(nu_raw)
t_crit_w = t_ppf(1 - alpha / 2, df_w)
p_w = 2 * (1 - t_cdf(abs(t0_w), df_w))
ci_w = ((x1 - x2) - t_crit_w * se_w, (x1 - x2) + t_crit_w * se_w)

print("=== Practice Part A: Pooled t ===")
print(f"df = {df_p}, s_p^2 = {sp2:.4f}, s_p = {sp:.4f}, SE_p = {se_p:.4f}")
print(f"t0 = {t0_p:.4f}, t_(0.025,{df_p}) = {t_crit_p:.4f}, P = {p_p:.4f}")
print(f"95% Pooled CI = ({ci_p[0]:.4f}, {ci_p[1]:.4f}), Width = {w_p:.4f}")
print("=== Practice Part B: Welch t ===")
print(f"A = {A:.4f}, B = {B:.4f}, SE_W = {se_w:.4f}")
print(f"nu_raw = {nu_raw:.4f}, df_floor = {df_w}, t0* = {t0_w:.4f}, t_(0.025,{df_w}) = {t_crit_w:.4f}, P = {p_w:.4f}")
print(f"95% Welch CI  = ({ci_w[0]:.4f}, {ci_w[1]:.4f})")</code></pre>
<div class="out">=== Practice Part A: Pooled t ===
df = 26, s_p^2 = 28.5231, s_p = 5.3407, SE_p = 2.0395
t0 = 2.9419, t_(0.025,26) = 2.0555, P = 0.0068
95% Pooled CI = (1.8077, 10.1923), Width = 8.3846
=== Practice Part B: Welch t ===
A = 3.0000, B = 1.4400, SE_W = 2.1071
nu_raw = 20.6118, df_floor = 20, t0* = 2.8475, t_(0.025,20) = 2.0860, P = 0.0100
95% Welch CI  = (1.6046, 10.3954)</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pooled variance — s<sub>p</sub>² (phương sai gộp)</span><span class="v">Trung bình có trọng số theo bậc tự do của s₁² và s₂² khi giả sử σ₁² = σ₂²: [(n₁ − 1)s₁² + (n₂ − 1)s₂²] / (n₁ + n₂ − 2).</span></div>
<div class="kv"><span class="k">Pooled standard deviation — s<sub>p</sub> (độ lệch chuẩn gộp)</span><span class="v">Căn bậc hai của s<sub>p</sub>²; luôn nằm giữa s₁ và s₂.</span></div>
<div class="kv"><span class="k">Pooled t-test (kiểm định t gộp — TH1)</span><span class="v">Kiểm định t hai mẫu độc lập giả định phương sai bằng nhau, dùng SE<sub>p</sub> = s<sub>p</sub>·√(1/n₁ + 1/n₂) và df = n₁ + n₂ − 2.</span></div>
<div class="kv"><span class="k">Welch's t-test (kiểm định t Welch — TH2)</span><span class="v">Kiểm định t hai mẫu độc lập cho phép σ₁² ≠ σ₂², dùng SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂) và bậc tự do xấp xỉ Welch–Satterthwaite.</span></div>
<div class="kv"><span class="k">Welch–Satterthwaite degrees of freedom — ν (bậc tự do Welch–Satterthwaite)</span><span class="v">Bậc tự do hiệu dụng của t Welch: (A + B)² / [A²/(n₁ − 1) + B²/(n₂ − 1)] với A = s₁²/n₁, B = s₂²/n₂; làm tròn XUỐNG thành ⌊ν⌋ theo Montgomery.</span></div>
<div class="kv"><span class="k">Independent samples (mẫu độc lập)</span><span class="v">Hai nhóm tách biệt không ghép cặp 1–1 (điều kiện bắt buộc của t gộp và t Welch).</span></div>
<div class="kv"><span class="k">Paired samples (mẫu cặp)</span><span class="v">Cùng một đối tượng được đo dưới hai điều kiện; phải dùng kiểm định t theo cặp (df = n − 1, bài 9.3), KHÔNG dùng t độc lập.</span></div>
<div class="kv"><span class="k">Width of a confidence interval (độ rộng khoảng tin cậy)</span><span class="v">Tổng chiều dài Cận trên − Cận dưới = 2 · t<sub>α/2, df</sub> · SE (gấp đôi biên sai số E).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khi chưa biết σ₁² và σ₂² trên hai mẫu chuẩn độc lập (Montgomery 10.2), dùng <strong>t gộp</strong> nếu giả sử phương sai bằng nhau và <strong>t Welch</strong> nếu không.</li>
<li><strong>Trường hợp 1 (t gộp, σ₁² = σ₂²):</strong> s<sub>p</sub>² = [(n₁ − 1)s₁² + (n₂ − 1)s₂²]/(n₁ + n₂ − 2), s<sub>p</sub> = √(s<sub>p</sub>²) (luôn nằm giữa s₁ và s₂), SE<sub>p</sub> = s<sub>p</sub>·√(1/n₁ + 1/n₂), df = n₁ + n₂ − 2.</li>
<li><strong>Trường hợp 2 (t Welch, σ₁² ≠ σ₂²):</strong> đặt A = s₁²/n₁ và B = s₂²/n₂; SE<sub>W</sub> = √(A + B); ν = (A + B)² / [A²/(n₁ − 1) + B²/(n₂ − 1)], luôn nằm trong [min(n₁ − 1, n₂ − 1), n₁ + n₂ − 2] và <strong>làm tròn XUỐNG thành ⌊ν⌋</strong> theo Montgomery.</li>
<li><strong>Khoảng tin cậy &amp; đối ngẫu:</strong> (x̄₁ − x̄₂) ± t<sub>α/2, df</sub> · SE với đúng SE và df của trường hợp tương ứng; độ rộng W = 2 · t<sub>α/2, df</sub> · SE; Δ₀ nằm ngoài KTC ⇔ kiểm định hai phía bác bỏ H₀ ở mức α.</li>
<li><strong>Tuyệt đối phân biệt mẫu độc lập vs mẫu cặp:</strong> nếu cùng một đối tượng được đo hai lần, dùng kiểm định t theo cặp (bài 9.3) — dùng nhầm t độc lập sẽ làm phình SE bởi nhiễu nền và bỏ lọt hiệu ứng thật.</li>
<li><strong>Quy tắc thi vs đi làm:</strong> đi thi đọc đúng câu chữ đề ("assume equal variances" ⇒ t gộp; "do not assume" ⇒ t Welch); đi làm thực tế mặc định dùng <strong>t Welch</strong> để tránh bùng nổ sai lầm loại I.</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thức của NIST — xem mục 1.3.5.3 về kiểm định t hai mẫu (gộp và Welch).</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Giáo trình mở miễn phí — Chương 10 có thêm nhiều bài tập so sánh hai trung bình độc lập và mẫu cặp.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Python 3 — thư viện statistics</span><span class="lc-sub">Tra cứu nhanh mean(), variance(), stdev() (nhớ stdev chia n − 1 là độ lệch chuẩn mẫu).</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn: Chọn kiểm định thống kê (Statistics &amp; Data Science 5.3)</span><span class="lc-sub">Đặt t Welch cạnh kiểm định chi bình phương, ANOVA và phi tham số trong dự án dữ liệu thực tế.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thi MAS291 (PT &amp; FE)</span><span class="lc-sub">Làm đề trắc nghiệm bấm giờ có đủ câu tính s_p, t₀, độ rộng KTC và bậc tự do Welch.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — Two proportions in depth: pooled test and confidence interval|||9.6 — Hai tỷ lệ đi sâu: kiểm định gộp và khoảng tin cậy",
      slug: "mas291-d9-6-hai-ty-le-di-sau",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Suy luận hai tỷ lệ (Montgomery 10.6): p̂ gộp và z₀ kiểm định H₀: p₁ = p₂, khoảng tin cậy không gộp cho p₁ − p₂, bẫy dùng nhầm SE, A/B test, ý nghĩa thống kê vs thực tế.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 9 · Lesson 9.6 · Montgomery section 10.6 — Inference on Two Population Proportions · FLM sessions 47–50</span>
<h2>Comparing two proportions: pool p̂ to test H₀: p₁ = p₂, keep p̂₁ and p̂₂ separate for the confidence interval</h2>
<p class="lead">In <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">lesson 9.4</a> and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">lesson 9.5</a>, we compared two <em>averages</em> (means μ₁ and μ₂). In engineering and software, half the decisions you face are not averages — they are <strong>proportions</strong>: Is the night shift's defect rate higher than the morning shift's? Does button B convert a higher share of visitors than button A? This lesson builds the complete toolkit for two population proportions p₁ and p₂ (Montgomery section 10.6): the <strong>pooled z-test</strong> for H₀: p₁ = p₂, the <strong>unpooled confidence interval</strong> for p₁ − p₂, why mixing up those two standard errors is the chapter's #1 trap, and how to separate <strong>statistical significance</strong> from <strong>practical significance</strong>.</p>
<div class="callout ok"><strong>This part matches:</strong> Montgomery &amp; Runger section <strong>10.6 Inference on Two Population Proportions</strong> (large-sample pooled z-test for H₀: p₁ = p₂, and unpooled large-sample confidence interval for p₁ − p₂). FLM <strong>sessions 47–50</strong> (the last two sessions of the Chapter 10 block, CLO7–CLO8); on the website this is Chapter 9. Needed from before: sampling distribution of proportions and differences in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-mau-ty-le-hieu">lesson 6.2</a>, one-proportion confidence interval in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">lesson 7.5</a>, and one-proportion hypothesis test in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">lesson 8.5</a>. You can also glance at the short summary video in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-ty-le">lesson 9.2</a> — this lesson goes far deeper with derivations, four hand-worked examples, Python simulations, and real exam traps. Next: Chapter 9 exercises &amp; project milestone ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-7-lab">lesson 9.7</a>.</div>

<h3>0. Read the symbols and exam keywords before the lesson</h3>
<p>Every symbol here is a direct two-sample upgrade of <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">lesson 8.5</a>. Read each symbol aloud once so nothing looks cryptic.</p>
<div class="kv-grid">
<div class="kv"><span class="k">p₁, p₂ (true population proportions)</span><span class="v">the unknown true shares in Population 1 and Population 2 (e.g., defect rate of Shift 1 vs. Shift 2, or conversion rate of Version B vs. Version A).</span></div>
<div class="kv"><span class="k">X₁, X₂ and n₁, n₂</span><span class="v">counts of "successes" (items with the property of interest) and sample sizes in the two independent random samples.</span></div>
<div class="kv"><span class="k">p̂₁ = X₁/n₁, p̂₂ = X₂/n₂ (read "p-hat one, p-hat two")</span><span class="v">the two sample proportions. Always enter decimals (0.07, not 7%) into formulas! Their difference p̂₁ − p̂₂ is the point estimator of p₁ − p₂.</span></div>
<div class="kv"><span class="k">p̂ = (X₁ + X₂) / (n₁ + n₂) (read "pooled p-hat")</span><span class="v">the <strong>pooled sample proportion</strong>: total successes divided by total trials across both samples combined. Used <strong>ONLY</strong> in the hypothesis test of H₀: p₁ = p₂ — NEVER in the CI!</span></div>
<div class="kv"><span class="k">SE<sub>pooled</sub> vs. SE<sub>unpooled</sub></span><span class="v">the two different standard errors of p̂₁ − p̂₂: SE<sub>pooled</sub> uses p̂ (for testing H₀: p₁ = p₂); SE<sub>unpooled</sub> keeps p̂₁ and p̂₂ separate (for the CI).</span></div>
<div class="kv"><span class="k">z₀ (read "z naught") and z<sub>α</sub>, z<sub>α/2</sub></span><span class="v">z₀ is the test statistic; z<sub>α</sub> (one-sided) and z<sub>α/2</sub> (two-sided) are right-tail standard normal critical values per Montgomery (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960, z<sub>0.01</sub> = 2.326, z<sub>0.005</sub> = 2.576).</span></div>
</div>
<p>English phrases in PT3 and FE exam prompts that immediately point you to section 10.6:</p>
<table>
<thead><tr><th>Keyword in the exam prompt</th><th>Meaning</th><th>Exact formula / action</th></tr></thead>
<tbody>
<tr><td>"two proportions" / "two fractions defective" / "two populations … % voted"</td><td>parameter is p₁ − p₂</td><td>Two-proportion inference (Montgomery 10.6, always z — never t!)</td></tr>
<tr><td>"X₁ = … in n₁ = …" and "X₂ = … in n₂ = …"</td><td>counts given directly</td><td>Compute p̂₁ = X₁/n₁, p̂₂ = X₂/n₂; for test compute p̂ = (X₁ + X₂)/(n₁ + n₂)</td></tr>
<tr><td>"53% of n₁ … and 46% of n₂ …"</td><td>percentages given directly</td><td>Convert to decimals p̂₁ = 0.53, p̂₂ = 0.46; if pooling, use p̂ = (n₁p̂₁ + n₂p̂₂)/(n₁ + n₂)</td></tr>
<tr><td>"test H₀: p₁ = p₂" / "compute the test statistic"</td><td>hypothesis test under equality</td><td>Use <strong>pooled p̂</strong> and SE<sub>pooled</sub> = √(p̂(1 − p̂)(1/n₁ + 1/n₂))</td></tr>
<tr><td>"construct a 90% / 95% / 98% CI for the difference in proportions"</td><td>confidence interval</td><td>Use <strong>unpooled</strong> SE<sub>unpooled</sub> = √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂) and z<sub>α/2</sub></td></tr>
<tr><td>"width of the confidence interval"</td><td>Upper − Lower = 2 · ME</td><td>W = 2 · z<sub>α/2</sub> · SE<sub>unpooled</sub> (do not forget ×2!)</td></tr>
</tbody>
</table>

<h3>1. Pooled proportion p̂ and the z₀ test statistic for H₀: p₁ = p₂</h3>
<p>Where does the two-proportion test formula come from? You do not need to memorize it blindly — it grows in three lines from facts you already proved in Chapters 3, 6, and 8:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Each p̂<sub>i</sub> is ~ Normal</span><span class="lz-d">For large independent samples, P̂₁ ~ N(p₁, p₁(1 − p₁)/n₁) and P̂₂ ~ N(p₂, p₂(1 − p₂)/n₂) (lessons 4.8 and 6.2).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Subtract means, ADD variances</span><span class="lz-d">E(P̂₁ − P̂₂) = p₁ − p₂, and by independence V(P̂₁ − P̂₂) = p₁(1 − p₁)/n₁ + p₂(1 − p₂)/n₂ — variances always add!</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Step inside the H₀ world</span><span class="lz-d">Under H₀: p₁ = p₂ = p, both groups share ONE common p ⇒ V = p(1 − p)·(1/n₁ + 1/n₂).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Estimate common p by pooling</span><span class="lz-d">Merge both samples into one big bucket: p̂ = (X₁ + X₂)/(n₁ + n₂), plug into SE, and standardize to z₀!</span></div>
</div>
<p><strong>Intuition — why pool into one bucket?</strong> Suppose you want to test whether two bubble-tea stalls near FPTU have the same rate of "forgetting pearls" (H₀: p₁ = p₂ = p). Like a courtroom trial (lesson 8.2), a hypothesis test starts by temporarily assuming H₀ is TRUE. If both stalls truly share the exact same mistake probability p, then 400 orders from Stall 1 and 300 orders from Stall 2 are really just 700 orders from ONE common process! Throwing away either sample wastes data, and taking a naive unweighted average (p̂₁ + p̂₂)/2 unfairly gives a small sample the same weight as a huge sample. The best estimator of that single shared p is simply <strong>all mistakes divided by all orders</strong>:</p>
<div class="formula"><span class="lbl">Pooled proportion &amp; z-test for H₀: p₁ = p₂ (Montgomery, section 10.6)</span>p̂ = (X₁ + X₂) / (n₁ + n₂) = (n₁·p̂₁ + n₂·p̂₂) / (n₁ + n₂)<br>SE<sub>pooled</sub> = √( p̂ · (1 − p̂) · (1/n₁ + 1/n₂) )<br>z₀ = (p̂₁ − p̂₂) / √( p̂ · (1 − p̂) · (1/n₁ + 1/n₂) )</div>
<ul>
<li><strong>Instant sanity check for p̂:</strong> because p̂ is a sample-size-weighted average of p̂₁ and p̂₂, it ALWAYS sits between min(p̂₁, p̂₂) and max(p̂₁, p̂₂), pulled closer to whichever sample has the larger n. Only when n₁ = n₂ does p̂ equal the simple average (p̂₁ + p̂₂)/2.</li>
<li><strong>Sign check for z₀:</strong> the denominator SE<sub>pooled</sub> is always positive, so z₀ MUST have the exact same sign as p̂₁ − p̂₂. If p̂₁ &lt; p̂₂, then z₀ must be negative!</li>
<li><strong>Conditions for the normal approximation (large-sample test):</strong>
  <ul>
    <li>Two <strong>independent</strong> random samples (each observation is binary: success or failure; trials within each sample are independent).</li>
    <li>All four expected counts under H₀ are large enough: <strong>n₁p̂ ≥ 5, n₁(1 − p̂) ≥ 5, n₂p̂ ≥ 5, n₂(1 − p̂) ≥ 5</strong> (some references prefer ≥ 10 for extra safety). If any count is below 5, the bell curve breaks down — see Fisher's exact test in section ★.</li>
  </ul>
</li>
</ul>
<p><strong>Montgomery's 7-step rejection rules and P-value:</strong> identical in structure to <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">lesson 8.5</a>:</p>
<div class="formula"><span class="lbl">Rejection rules &amp; P-values for H₀: p₁ = p₂ (Montgomery, section 10.6)</span>H₁: p₁ ≠ p₂ (two-sided): reject H₀ if |z₀| &gt; z<sub>α/2</sub> &nbsp;|&nbsp; P = 2 · [1 − Φ(|z₀|)]<br>H₁: p₁ &gt; p₂ (upper-tailed): reject H₀ if z₀ &gt; z<sub>α</sub> &nbsp;|&nbsp; P = 1 − Φ(z₀)<br>H₁: p₁ &lt; p₂ (lower-tailed): reject H₀ if z₀ &lt; −z<sub>α</sub> &nbsp;|&nbsp; P = Φ(z₀)<br>General rule: reject H₀ whenever P ≤ α (and fail to reject when P &gt; α)</div>
<p><strong>What if…?</strong> (a) Keep p̂₁ and p̂₂ fixed but quadruple both n₁ and n₂ ⇒ 1/n₁ + 1/n₂ shrinks by 4, so SE<sub>pooled</sub> is cut in HALF and |z₀| DOUBLES — larger samples detect tinier gaps! (b) Suppose you need to test a NON-ZERO difference, such as H₀: p₁ − p₂ = 0.05 ("Version B beats Version A by 5 percentage points"). Then H₀ explicitly says p₁ ≠ p₂, so there is NO common p to pool ⇒ you must NOT pool (use unpooled SE instead; see section ★).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — taking the naive average (p̂₁ + p̂₂)/2 when n₁ ≠ n₂, or writing 1/(n₁ + n₂) instead of (1/n₁ + 1/n₂).</strong> Look at both errors carefully: (1) If Sample 1 has p̂₁ = 0.45 on n₁ = 120 and Sample 2 has p̂₂ = 0.25 on n₂ = 480, the naive average is 0.35, whereas the true pooled p̂ is (54 + 120)/600 = <strong>0.29</strong> — way closer to 0.25 because Sample 2 is 4 times bigger! (2) Inside the square root, the factor is <strong>(1/n₁ + 1/n₂)</strong>, NEVER 1/(n₁ + n₂). Notice that for n₁ = n₂ = 500, 1/500 + 1/500 = 0.004 is FOUR times larger than 1/1000 = 0.001 — writing 1/(n₁ + n₂) doubles z₀ and causes massive false positives!</p></div>

<h3>2. Confidence interval for p₁ − p₂ (UNPOOLED) — and the #1 trap of mixing up the two SEs</h3>
<p>Now flip from hypothesis testing to building a 100(1 − α)% confidence interval for the true difference p₁ − p₂. Here is the single most famous subtlety of Montgomery section 10.6: <strong>the confidence interval does NOT use pooled p̂</strong>. It uses the unpooled (separate) standard error:</p>
<div class="formula"><span class="lbl">100(1 − α)% Confidence Interval for p₁ − p₂ (Montgomery, section 10.6 — UNPOOLED)</span>SE<sub>unpooled</sub> = √( p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ )<br>Two-sided CI: (p̂₁ − p̂₂) ± z<sub>α/2</sub> · √( p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ )<br>One-sided lower bound: p₁ − p₂ ≥ (p̂₁ − p̂₂) − z<sub>α</sub> · SE<sub>unpooled</sub><br>One-sided upper bound: p₁ − p₂ ≤ (p̂₁ − p̂₂) + z<sub>α</sub> · SE<sub>unpooled</sub><br>Width of two-sided CI: W = Upper − Lower = 2 · z<sub>α/2</sub> · SE<sub>unpooled</sub></div>
<ul>
<li><strong>Large-sample condition for the CI:</strong> both samples must be independent and have at least 5 successes and 5 failures each: <strong>X₁ ≥ 5, n₁ − X₁ ≥ 5, X₂ ≥ 5, n₂ − X₂ ≥ 5</strong> (equivalently n₁p̂₁, n₁(1 − p̂₁), n₂p̂₂, n₂(1 − p̂₂) all ≥ 5).</li>
<li><strong>Why NO pooling in the CI?</strong> Ask yourself what question each procedure is answering — this mirrors the exact same logic you mastered in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">lesson 8.5</a> (where the one-sample test used p₀ and the CI used p̂):
  <ul>
    <li>The <strong>test</strong> assumes H₀ (p₁ = p₂) is true ⇒ one shared parameter p ⇒ <strong>pool</strong> into p̂.</li>
    <li>The <strong>CI</strong> makes NO assumption that p₁ = p₂! In fact, p₁ and p₂ might be wildly different (say p₁ = 0.50 and p₂ = 0.05). If you wrongly pooled them inside the CI when n₁ = 60 and n₂ = 600, the huge sample pulls p̂ down near 0.09, shrinking the estimated variance of Sample 1 so severely that your "95%" CI actually covers the true difference only <strong>~76% of the time</strong> (you will see Python prove this in section 🐍!).</li>
  </ul>
</li>
</ul>
<p>Side-by-side comparison — memorize the logic, never guess which SE goes where:</p>
<table>
<thead><tr><th>Feature</th><th>Hypothesis test for H₀: p₁ = p₂</th><th>Confidence interval for p₁ − p₂</th></tr></thead>
<tbody>
<tr><td>Assumes p₁ = p₂?</td><td><strong>YES</strong> (that is literally H₀)</td><td><strong>NO</strong> (p₁ and p₂ can be anything)</td></tr>
<tr><td>Standard error (SE)</td><td><strong>Pooled:</strong> √( p̂(1 − p̂)·(1/n₁ + 1/n₂) )</td><td><strong>Unpooled:</strong> √( p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ )</td></tr>
<tr><td>Condition check</td><td>n₁p̂, n₁(1 − p̂), n₂p̂, n₂(1 − p̂) ≥ 5</td><td>X₁, n₁ − X₁, X₂, n₂ − X₂ ≥ 5</td></tr>
<tr><td>Question answered</td><td>"Is the gap p̂₁ − p̂₂ too unlikely if p₁ = p₂?"</td><td>"What range of values for p₁ − p₂ is plausible?"</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1 · Read the task</span><span class="lz-v">Is it asking for a <strong>test statistic z₀ / P-value</strong> for H₀: p₁ = p₂, OR a <strong>confidence interval / width</strong> for p₁ − p₂?</span></div>
<div class="lz-layer"><span class="lz-k">2 · Pick the SE</span><span class="lz-v">Test of H₀: p₁ = p₂ ⇒ compute pooled p̂ = (X₁ + X₂)/(n₁ + n₂) ⇒ <strong>SE<sub>pooled</sub></strong>. Confidence interval ⇒ keep p̂₁, p̂₂ separate ⇒ <strong>SE<sub>unpooled</sub></strong>.</span></div>
<div class="lz-layer"><span class="lz-k">3 · Pick the z-value</span><span class="lz-v">Two-sided (CI or H₁: p₁ ≠ p₂) ⇒ split α in half ⇒ <strong>z<sub>α/2</sub></strong>. One-sided (bound or H₁: p₁ &gt; p₂ / p₁ &lt; p₂) ⇒ <strong>z<sub>α</sub></strong>.</span></div>
<div class="lz-layer"><span class="lz-k">4 · Interpret carefully</span><span class="lz-v">Check both statistical significance (P ≤ α / 0 outside CI) AND practical significance (does the CI lie above your business/engineering threshold?).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming the pooled z-test and the unpooled 95% CI MUST always agree!</strong> For two means with known σ (lesson 9.4) or pooled t (lesson 9.5), the test and the two-sided CI use the EXACT SAME standard error, so "reject H₀ at α = 0.05" and "0 lies outside the 95% CI" are 100% mathematically equivalent. For <strong>two proportions</strong>, SE<sub>pooled</sub> and SE<sub>unpooled</sub> are slightly different! Most of the time they agree — <em>except</em> right on the razor's edge around α = 0.05 (especially when n₁ ≠ n₂). In section 🐍 below, with X₁ = 16/50 vs. X₂ = 58/300, the pooled test gives z₀ = 2.0308 (P = 0.0423 ⇒ reject H₀), while the unpooled 95% CI is (−0.0101, 0.2635) (barely contains 0!). When they disagree on the boundary, <strong>the pooled z-test answers the hypothesis test</strong>, and the unpooled CI estimates the plausible interval for p₁ − p₂.</p></div>

<h3>3. Reading conclusions: "statistically significant" vs. "practically significant"</h3>
<p>This is where students who only memorize formulas get blindsided in real jobs, in the Computer Project defense, and in conceptual exam questions. Look at the z₀ formula again:</p>
<p><strong>z₀ = (p̂₁ − p̂₂) / SE<sub>pooled</sub></strong>. Notice that SE<sub>pooled</sub> shrinks like 1/√n. That means if you collect a huge sample (say 100,000 users per group on a busy website), SE becomes microscopic (~0.00135). Then even a tiny, meaningless +0.35 percentage-point bump (from 10.00% to 10.35%) produces z₀ = 2.59 and P = 0.0096 &lt; 0.01!</p>
<p>Let's separate the two ideas cleanly:</p>
<ul>
<li><strong>Statistically significant (P ≤ α):</strong> simply means "the observed gap p̂₁ − p̂₂ is unlikely to be pure random sampling noise if p₁ = p₂." It says <strong>NOTHING</strong> about whether the gap is large, profitable, or worth acting on!</li>
<li><strong>Practically significant (meaningful in business / engineering):</strong> means "the <em>magnitude</em> of p₁ − p₂ is big enough to matter after considering engineering cost, risk, maintenance, and revenue." You judge practical significance by looking at the <strong>confidence interval for p₁ − p₂</strong> against a pre-agreed business threshold (e.g., Minimum Detectable Effect — MDE).</li>
</ul>
<p><strong>Everyday analogy.</strong> Suppose a café near FPTU tests a new espresso machine that costs 120 million VND. After 100,000 cups per machine, customer satisfaction rises from 80.00% to 80.50% (z₀ ≈ 2.81, P ≈ 0.0050 — statistically significant!). Would the owner spend 120 million VND for 5 extra happy customers per 1,000 cups? Of course not! Statistically real does NOT mean economically worthwhile.</p>
<table>
<thead><tr><th></th><th>Practically significant (big enough to matter)</th><th>NOT practically significant (too small to matter)</th></tr></thead>
<tbody>
<tr><td><strong>Statistically significant (P ≤ α)</strong></td><td><strong>Clear winner:</strong> real effect AND big enough to justify shipping / changing the process.</td><td><strong>"Huge-n trap":</strong> real non-zero effect, but too tiny to pay for its cost (e.g., Example 4A: +0.35 pp with n = 100,000). Do NOT ship blindly!</td></tr>
<tr><td><strong>NOT statistically significant (P &gt; α)</strong></td><td><strong>Underpowered pilot:</strong> point estimate looks exciting (e.g., Example 4B: +5.0 pp with n = 200), but CI is too wide and still crosses 0. Collect more data before deciding!</td><td><strong>Clear no-go:</strong> tiny observed gap AND indistinguishable from noise. Drop the change.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Misuse / adversarial angle — "peeking" and hiding tiny lifts behind "p &lt; 0.001!".</strong> Two classic ways bad actors or rushed teams abuse two-proportion tests in industry: (1) <strong>Daily peeking (optional stopping):</strong> running a z-test every single morning of an A/B test and stopping the moment P drops below 0.05. Even when Version B is 100% identical to Version A (an A/A test!), peeking across 10 days pushes your true false-positive rate from 5% to <strong>~18%</strong> (verified by Python in section "How it works at a company"!). (2) <strong>Marketing hype:</strong> advertising "statistically significant improvement (p &lt; 0.001)!" from a sample of 500,000 users while hiding that the conversion lift was only +0.12 percentage points. Defense: always lock sample size n <em>before</em> running the test, and always ask for the <strong>95% confidence interval</strong> — never settle for a bare P-value!</p></div>

<h3>✍ Worked examples by hand</h3>
<p>Work through all four examples on paper before reading the Python verification block beneath each one. Difficulty climbs from a classic two-shift defect test (Example 1) to an A/B conversion test with a one-sided bound (Example 2), an FE-style percentage CI + width problem (Example 3), and a head-to-head statistical vs. practical significance case (Example 4).</p>

<h4>Example 1 (Two production shifts — two-sided pooled z-test + 95% unpooled CI)</h4>
<p><strong>Problem.</strong> An electronics factory inspects solder joints on PCBs from two shifts. In a random sample of n₁ = 400 boards from the Morning Shift (Shift 1), X₁ = 28 boards are defective. In an independent sample of n₂ = 300 boards from the Night Shift (Shift 2), X₂ = 36 boards are defective. At α = 0.05: (a) test whether the two shifts have different defect rates (H₀: p₁ = p₂ vs. H₁: p₁ ≠ p₂) using Montgomery's 7-step procedure, and (b) construct a 95% two-sided confidence interval for p₁ − p₂.</p>
<ul>
<li><strong>Recognize the pattern:</strong> two independent samples with defective counts X₁, X₂ out of n₁, n₂ ⇒ two proportions (Montgomery 10.6). "different defect rates" ⇒ two-sided (α/2 = 0.025, z<sub>0.025</sub> = 1.96).</li>
<li><strong>Step 1 — Sample proportions &amp; pooled proportion p̂:</strong><br>
p̂₁ = 28 / 400 = <strong>0.0700</strong>; &nbsp; p̂₂ = 36 / 300 = <strong>0.1200</strong>.<br>
Difference: p̂₁ − p̂₂ = 0.0700 − 0.1200 = <strong>−0.0500</strong>.<br>
Pooled p̂ = (X₁ + X₂) / (n₁ + n₂) = (28 + 36) / (400 + 300) = 64 / 700 ≈ <strong>0.0914</strong>.<br>
<em>Sanity check:</em> 0.0914 lies between 0.0700 and 0.1200, slightly closer to 0.0700 because n₁ = 400 &gt; n₂ = 300 (notice the wrong naive average would be 0.0950!).</li>
<li><strong>Step 2 — Check large-sample conditions under H₀:</strong><br>
n₁p̂ = 400(0.09143) = 36.57; &nbsp; n₁(1 − p̂) = 363.43; &nbsp; n₂p̂ = 27.43; &nbsp; n₂(1 − p̂) = 272.57. All four ≥ 5 ✓.</li>
<li><strong>Step 3 — Pooled SE and test statistic z₀ (Part a):</strong><br>
1/n₁ + 1/n₂ = 1/400 + 1/300 = 0.0025 + 0.003333 = 0.005833.<br>
SE<sub>pooled</sub> = √( 0.091429 · 0.908571 · 0.005833 ) = √(0.00048457) ≈ <strong>0.0220</strong>.<br>
z₀ = (0.0700 − 0.1200) / 0.022013 ≈ <strong>−2.2714</strong>.<br>
<em>Decision:</em> |z₀| = 2.2714 &gt; z<sub>0.025</sub> = 1.9600 (and P-value = 2 · [1 − Φ(2.2714)] ≈ <strong>0.0231</strong> ≤ 0.05) ⇒ <strong>Reject H₀</strong>. There is sufficient evidence at α = 0.05 that the two shifts have different defect rates (the night shift is significantly worse).<br>
<em>Notice the trap:</em> if you had wrongly used SE<sub>unpooled</sub> = 0.0227 inside the test, z would drop to −2.2038 — wrong formula!</li>
<li><strong>Step 4 — 95% two-sided CI for p₁ − p₂ using UNPOOLED SE (Part b):</strong><br>
Check CI counts: 28, 372, 36, 264 all ≥ 5 ✓.<br>
SE<sub>unpooled</sub> = √( 0.07·0.93/400 + 0.12·0.88/300 ) = √(0.00016275 + 0.00035200) = √(0.00051475) ≈ <strong>0.0227</strong>.<br>
Margin of error: ME = 1.9600 · 0.022688 ≈ <strong>0.0445</strong>.<br>
95% CI = −0.0500 ± 0.0445 = <strong>(−0.0945, −0.0055)</strong>.<br>
<em>Conclusion:</em> We are 95% confident that the Morning Shift's defect rate is between 0.55 and 9.45 percentage points lower than the Night Shift's (0 is outside the interval, matching Part a).</li>
</ul>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Example 1: Defect rates of two production shifts (two-sided test + 95% CI)
n1, x1 = 400, 28   # Morning shift (Shift 1)
n2, x2 = 300, 36   # Night shift (Shift 2)
alpha = 0.05

p1 = x1 / n1
p2 = x2 / n2
diff = p1 - p2

# Pooled proportion &amp; pooled SE (for hypothesis test H0: p1 = p2)
p_hat = (x1 + x2) / (n1 + n2)
se_pooled = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
z0 = diff / se_pooled
z_crit = Z.inv_cdf(1 - alpha / 2)
p_val = 2 * (1 - Z.cdf(abs(z0)))

# Unpooled SE (for 95% two-sided confidence interval)
se_unpooled = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
me_exact = z_crit * se_unpooled
ci_exact = (diff - me_exact, diff + me_exact)
me_table = 1.96 * se_unpooled
ci_table = (diff - me_table, diff + me_table)

# Common traps for comparison
p_naive = (p1 + p2) / 2
z_wrong_unpooled = diff / se_unpooled

print(f"p1_hat = {p1:.4f}, p2_hat = {p2:.4f}, diff = {diff:.4f}")
print(f"Expected counts under H0: n1*p_hat = {n1*p_hat:.2f}, n1*(1-p_hat) = {n1*(1-p_hat):.2f}, n2*p_hat = {n2*p_hat:.2f}, n2*(1-p_hat) = {n2*(1-p_hat):.2f}")
print(f"p_hat (pooled) = {p_hat:.4f} (wrong naive avg = {p_naive:.4f})")
print(f"SE_pooled = {se_pooled:.4f}, z0 = {z0:.4f}, z_0.025 = {z_crit:.4f}, P-value = {p_val:.4f}")
print(f"SE_unpooled = {se_unpooled:.4f} (wrong z using unpooled SE = {z_wrong_unpooled:.4f})")
print(f"95% CI (Python z=1.9600) = ({ci_exact[0]:.4f}, {ci_exact[1]:.4f}), ME = {me_exact:.4f}")
print(f"95% CI (Table  z=1.96)   = ({ci_table[0]:.4f}, {ci_table[1]:.4f}), ME = {me_table:.4f}")</code></pre>
<div class="out">p1_hat = 0.0700, p2_hat = 0.1200, diff = -0.0500
Expected counts under H0: n1*p_hat = 36.57, n1*(1-p_hat) = 363.43, n2*p_hat = 27.43, n2*(1-p_hat) = 272.57
p_hat (pooled) = 0.0914 (wrong naive avg = 0.0950)
SE_pooled = 0.0220, z0 = -2.2714, z_0.025 = 1.9600, P-value = 0.0231
SE_unpooled = 0.0227 (wrong z using unpooled SE = -2.2038)
95% CI (Python z=1.9600) = (-0.0945, -0.0055), ME = 0.0445
95% CI (Table  z=1.96)   = (-0.0945, -0.0055), ME = 0.0445</div>

<h4>Example 2 (A/B test conversion rate on cuongthai.com — assumed numbers — upper-tailed test + 95% lower bound)</h4>
<p><strong>Problem.</strong> On cuongthai.com (assumed numbers), you run an A/B test on the course landing page. Visitors are randomly split 50/50: among n₁ = 600 visitors who see Version B (new layout, Group 1), X₁ = 108 click "Start Free Trial"; among n₂ = 600 visitors who see Version A (old layout, Group 2), X₂ = 84 click it. At α = 0.05: (a) test whether Version B has a <strong>higher</strong> conversion rate than Version A (H₀: p₁ = p₂ vs. H₁: p₁ &gt; p₂), and (b) compute a 95% one-sided lower confidence bound for p₁ − p₂.</p>
<ul>
<li><strong>Recognize the pattern:</strong> "higher conversion rate" ⇒ upper-tailed test (H₁: p₁ &gt; p₂, α = 0.05, critical value z<sub>0.05</sub> = 1.645, NOT 1.96!).</li>
<li><strong>Step 1 — Sample proportions &amp; pooled p̂:</strong><br>
p̂₁ = 108 / 600 = <strong>0.1800</strong>; &nbsp; p̂₂ = 84 / 600 = <strong>0.1400</strong>; &nbsp; diff = <strong>0.0400</strong> (+4.00 percentage points).<br>
p̂ = (108 + 84) / (600 + 600) = 192 / 1200 = <strong>0.1600</strong> (since n₁ = n₂, it equals (0.18 + 0.14)/2).<br>
Expected counts: 600(0.16) = 96 ≥ 5 and 600(0.84) = 504 ≥ 5 ✓.</li>
<li><strong>Step 2 — Pooled SE, z₀, and one-sided P-value (Part a):</strong><br>
SE<sub>pooled</sub> = √( 0.16 · 0.84 · (1/600 + 1/600) ) = √(0.000448) ≈ <strong>0.0212</strong>.<br>
z₀ = 0.0400 / 0.021166 ≈ <strong>1.8898</strong>.<br>
P-value (upper-tailed) = 1 − Φ(1.8898) ≈ <strong>0.0294</strong> (using a 2-decimal z-table at z = 1.89 gives 1 − 0.9706 = 0.0294 — exact match!).<br>
<em>Decision:</em> z₀ = 1.8898 &gt; z<sub>0.05</sub> = 1.6449 (and P = 0.0294 ≤ 0.05) ⇒ <strong>Reject H₀</strong>. Version B has a statistically higher conversion rate than Version A at α = 0.05.</li>
<li><strong>Step 3 — 95% one-sided lower confidence bound using UNPOOLED SE (Part b):</strong><br>
SE<sub>unpooled</sub> = √( 0.18·0.82/600 + 0.14·0.86/600 ) = √(0.0002460 + 0.0002007) = √(0.0004467) ≈ <strong>0.0211</strong>.<br>
Lower bound = 0.0400 − 1.645 · 0.021134 = 0.0400 − 0.0348 = <strong>0.0052</strong> (+0.52 percentage points).<br>
<em>Conclusion:</em> We are 95% confident that Version B beats Version A by at least +0.52 percentage points (p₁ − p₂ ≥ 0.0052). Notice that if engineering only needs a +0.5% lift to justify the UI tweak, this passes; if it needs a +3.0% lift, +0.52% is still too uncertain!</li>
</ul>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Example 2: A/B test conversion rate on cuongthai.com (assumed numbers)
n1, x1 = 600, 108  # Version B (new button, Group 1)
n2, x2 = 600, 84   # Version A (old button, Group 2)
alpha = 0.05

p1 = x1 / n1
p2 = x2 / n2
diff = p1 - p2

# Upper-tailed test H0: p1 = p2 vs H1: p1 &gt; p2
p_hat = (x1 + x2) / (n1 + n2)
se_pooled = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
z0 = diff / se_pooled
z_crit = Z.inv_cdf(1 - alpha)
p_val = 1 - Z.cdf(z0)

# 95% one-sided lower confidence bound (unpooled SE)
se_unpooled = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
lcb_exact = diff - z_crit * se_unpooled
lcb_table = diff - 1.645 * se_unpooled

print(f"p1_hat = {p1:.4f}, p2_hat = {p2:.4f}, diff = {diff:.4f}")
print(f"p_hat (pooled) = {p_hat:.4f}, SE_pooled = {se_pooled:.4f}")
print(f"z0 = {z0:.4f}, z_0.05 = {z_crit:.4f}, P-value (one-sided) = {p_val:.4f}")
print(f"SE_unpooled = {se_unpooled:.4f}")
print(f"95% Lower Bound (Python z=1.6449) = {lcb_exact:.4f}")
print(f"95% Lower Bound (Table  z=1.645)  = {lcb_table:.4f}")</code></pre>
<div class="out">p1_hat = 0.1800, p2_hat = 0.1400, diff = 0.0400
p_hat (pooled) = 0.1600, SE_pooled = 0.0212
z0 = 1.8898, z_0.05 = 1.6449, P-value (one-sided) = 0.0294
SE_unpooled = 0.0211
95% Lower Bound (Python z=1.6449) = 0.0052
95% Lower Bound (Table  z=1.645)  = 0.0052</div>

<h4>Example 3 (FE-style percentages given directly + 90% CI &amp; width + pooled-SE trap)</h4>
<p><strong>Problem.</strong> A student-life survey compares two campuses on using the campus shuttle bus regularly. At Campus 1, 48% of n₁ = 150 randomly sampled students use the shuttle; at Campus 2, 24% of n₂ = 450 randomly sampled students use it. Construct a <strong>90% two-sided confidence interval</strong> for p₁ − p₂ and compute its <strong>width</strong>. Given z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96. (Notice the exam deliberately includes the decoy z<sub>0.025</sub> = 1.96!)</p>
<ul>
<li><strong>Recognize the pattern:</strong> percentages given directly (just like real FE questions!), "90% two-sided CI" ⇒ α = 0.10 ⇒ α/2 = 0.05 ⇒ pick <strong>z<sub>0.05</sub> = 1.645</strong> (ignore decoy 1.96!). Confidence interval ⇒ use <strong>UNPOOLED SE</strong>.</li>
<li><strong>Step 1 — Convert percentages &amp; check counts:</strong><br>
p̂₁ = 0.48 (X₁ = 150 · 0.48 = 72; n₁ − X₁ = 78 ≥ 5 ✓).<br>
p̂₂ = 0.24 (X₂ = 450 · 0.24 = 108; n₂ − X₂ = 342 ≥ 5 ✓).<br>
Point estimate: p̂₁ − p̂₂ = 0.48 − 0.24 = <strong>0.2400</strong>.</li>
<li><strong>Step 2 — Unpooled SE:</strong><br>
SE<sub>unpooled</sub> = √( 0.48·0.52/150 + 0.24·0.76/450 ) = √(0.001664 + 0.00040533) = √(0.00206933) ≈ <strong>0.0455</strong>.</li>
<li><strong>Step 3 — 90% CI and Width W:</strong><br>
Margin of error (table z = 1.645): ME = 1.645 · 0.045490 ≈ <strong>0.0748</strong>.<br>
90% CI = 0.2400 ± 0.0748 = <strong>(0.1652, 0.3148)</strong>.<br>
Width W = 2 · ME = 2 · 1.645 · 0.045490 ≈ <strong>0.1497</strong> (using unrounded Python z = 1.6449 gives <strong>0.1496</strong> — a 0.0001 rounding difference; on the exam always use the z printed in the prompt!).</li>
<li><strong>Watch the two decoys fail:</strong> (1) Using the decoy 95% z = 1.96 gives (0.1508, 0.3292) — too wide! (2) Wrongly pooling p̂ = 180/600 = 0.30 inside the CI gives SE<sub>pooled</sub> = 0.0432 and (0.1689, 0.3111) — artificially TOO NARROW because the larger low-variance sample (n₂ = 450, p̂₂ = 0.24) drags p̂ away from 0.48!</li>
</ul>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Example 3: FE-style percentage input, 90% CI and width (unequal n1, n2)
n1, p1 = 150, 0.48  # Campus 1 (48% of 150 students -&gt; X1 = 72)
n2, p2 = 450, 0.24  # Campus 2 (24% of 450 students -&gt; X2 = 108)
alpha = 0.10

diff = p1 - p2
se_unpooled = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)

z_exact = Z.inv_cdf(1 - alpha / 2)
z_table = 1.645

ci_exact = (diff - z_exact * se_unpooled, diff + z_exact * se_unpooled)
ci_table = (diff - z_table * se_unpooled, diff + z_table * se_unpooled)
w_exact = 2 * z_exact * se_unpooled
w_table = 2 * z_table * se_unpooled

# Decoy traps: (1) wrong z_0.025 = 1.96 (95% instead of 90%), (2) wrongly using pooled SE in CI
p_hat = (n1 * p1 + n2 * p2) / (n1 + n2)
se_pooled = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
ci_wrong_z = (diff - 1.96 * se_unpooled, diff + 1.96 * se_unpooled)
ci_wrong_pooled = (diff - z_table * se_pooled, diff + z_table * se_pooled)

print(f"X1 = {int(round(n1*p1))}, X2 = {int(round(n2*p2))}, diff = {diff:.4f}")
print(f"SE_unpooled = {se_unpooled:.4f}")
print(f"90% CI (Table  z=1.645)  = ({ci_table[0]:.4f}, {ci_table[1]:.4f}), Width = {w_table:.4f}")
print(f"90% CI (Python z=1.6449) = ({ci_exact[0]:.4f}, {ci_exact[1]:.4f}), Width = {w_exact:.4f}")
print(f"Trap 1 (wrong z=1.96)    = ({ci_wrong_z[0]:.4f}, {ci_wrong_z[1]:.4f})")
print(f"Trap 2 (wrong pooled SE={se_pooled:.4f}, p_hat={p_hat:.4f}) = ({ci_wrong_pooled[0]:.4f}, {ci_wrong_pooled[1]:.4f})")</code></pre>
<div class="out">X1 = 72, X2 = 108, diff = 0.2400
SE_unpooled = 0.0455
90% CI (Table  z=1.645)  = (0.1652, 0.3148), Width = 0.1497
90% CI (Python z=1.6449) = (0.1652, 0.3148), Width = 0.1496
Trap 1 (wrong z=1.96)    = (0.1508, 0.3292)
Trap 2 (wrong pooled SE=0.0432, p_hat=0.3000) = (0.1689, 0.3111)</div>

<h4>Example 4 (Statistical significance vs. Practical significance — two contrasting A/B tests)</h4>
<p><strong>Problem.</strong> Suppose an e-commerce platform requires at least a <strong>+2.00 percentage point (+0.0200)</strong> lift in checkout completion to justify deploying a heavy new recommendation widget. Compare two independent A/B tests (two-sided α = 0.05, assumed numbers):</p>
<ul>
<li><strong>Case A (Huge traffic):</strong> n₁ = 100,000, X₁ = 10,350 (p̂₁ = 10.35%) vs. n₂ = 100,000, X₂ = 10,000 (p̂₂ = 10.00%).
  <ul>
    <li>diff = <strong>+0.0035</strong> (+0.35 pp); &nbsp; p̂ = 0.10175; &nbsp; SE<sub>pooled</sub> = √(0.10175·0.89825·2/100000) = <strong>0.00135</strong>.</li>
    <li>z₀ = 0.0035 / 0.001352 = <strong>2.5887</strong>; &nbsp; P-value = <strong>0.0096</strong> (&lt; 0.01!).</li>
    <li>95% CI = <strong>(+0.0009, +0.0061)</strong>, i.e. <strong>(+0.09 pp, +0.61 pp)</strong>.</li>
    <li><em>Verdict:</em> <strong>Statistically significant</strong> even at α = 0.01, yet <strong>NOT practically significant</strong> — even the optimistic upper end of the 95% CI (+0.61 pp) is less than one-third of the +2.00 pp threshold! Do NOT ship.</li>
  </ul>
</li>
<li><strong>Case B (Small pilot):</strong> n₁ = 200, X₁ = 30 (p̂₁ = 15.00%) vs. n₂ = 200, X₂ = 20 (p̂₂ = 10.00%).
  <ul>
    <li>diff = <strong>+0.0500</strong> (+5.00 pp); &nbsp; p̂ = 0.12500; &nbsp; SE<sub>pooled</sub> = √(0.125·0.875·2/200) = <strong>0.03307</strong>.</li>
    <li>z₀ = 0.0500 / 0.033072 = <strong>1.5119</strong>; &nbsp; P-value = <strong>0.1306</strong> (&gt; 0.05).</li>
    <li>95% CI = <strong>(−0.0146, +0.1146)</strong>, i.e. <strong>(−1.46 pp, +11.46 pp)</strong>.</li>
    <li><em>Verdict:</em> <strong>NOT statistically significant</strong> (0 is inside the CI), yet the point estimate (+5.00 pp) and upper bound (+11.46 pp) could be hugely valuable! Do NOT declare "no effect" — run a properly sized follow-up experiment.</li>
  </ul>
</li>
</ul>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def analyze(label, x1, n1, x2, n2, alpha=0.05):
    p1, p2 = x1 / n1, x2 / n2
    diff = p1 - p2
    p_hat = (x1 + x2) / (n1 + n2)
    se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
    z0 = diff / se_p
    p_val = 2 * (1 - Z.cdf(abs(z0)))
    se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    zc = Z.inv_cdf(1 - alpha / 2)
    ci = (diff - zc * se_u, diff + zc * se_u)
    print(f"=== {label} ===")
    print(f"p1_hat = {p1:.4f} ({x1}/{n1}), p2_hat = {p2:.4f} ({x2}/{n2}), diff = {diff:+.4f} ({diff*100:+.2f} pp)")
    print(f"p_hat = {p_hat:.5f}, SE_pooled = {se_p:.5f}, z0 = {z0:.4f}, P-value = {p_val:.4f}")
    print(f"95% CI = ({ci[0]:+.4f}, {ci[1]:+.4f}) -&gt; ({ci[0]*100:+.2f} pp, {ci[1]*100:+.2f} pp)")

# Case A: Huge n, tiny +0.35 pp lift -&gt; statistically significant, practically negligible
analyze("Case A: Huge traffic (n1 = n2 = 100000)", 10350, 100000, 10000, 100000)

# Case B: Small pilot n, big +5.00 pp lift -&gt; practically interesting, not statistically significant
analyze("Case B: Small pilot (n1 = n2 = 200)", 30, 200, 20, 200)</code></pre>
<div class="out">=== Case A: Huge traffic (n1 = n2 = 100000) ===
p1_hat = 0.1035 (10350/100000), p2_hat = 0.1000 (10000/100000), diff = +0.0035 (+0.35 pp)
p_hat = 0.10175, SE_pooled = 0.00135, z0 = 2.5887, P-value = 0.0096
95% CI = (+0.0009, +0.0061) -&gt; (+0.09 pp, +0.61 pp)
=== Case B: Small pilot (n1 = n2 = 200) ===
p1_hat = 0.1500 (30/200), p2_hat = 0.1000 (20/200), diff = +0.0500 (+5.00 pp)
p_hat = 0.12500, SE_pooled = 0.03307, z0 = 1.5119, P-value = 0.1306
95% CI = (-0.0146, +0.1146) -&gt; (-1.46 pp, +11.46 pp)</div>

<h3>🐍 Check it with Python</h3>
<p>Save the script below as <code>two_prop_lab.py</code> and run it in your terminal with <code>python3 two_prop_lab.py</code> (Mac/Linux) or <code>py two_prop_lab.py</code> (Windows) — zero external libraries needed! Watch four things happen live before your eyes:</p>
<ol>
<li><strong>Monte Carlo proof (4,000 trials):</strong> Under H₀, the pooled z-test holds α ≈ 0.05. Under H₁ with unequal n and very different p₁, p₂ (0.50 on n₁ = 60 vs. 0.05 on n₂ = 600), the correct <strong>unpooled</strong> 95% CI achieves ~94.3% coverage, whereas wrongly plugging <strong>pooled SE</strong> into the CI destroys coverage down to <strong>76.4%</strong>!</li>
<li><strong>Borderline disagreement:</strong> On X₁ = 16/50 vs. X₂ = 58/300, the pooled test rejects H₀ (z₀ = 2.0308, P = 0.0423) while the unpooled 95% CI (−0.0101, 0.2635) still contains 0!</li>
<li><strong>ASCII P-value chart:</strong> Watch the exact same tiny +0.35 pp difference turn from P = 0.7143 (noise) to P = 0.0003 ("highly significant!") purely by inflating n from 2,000 to 200,000.</li>
<li><strong>Algebraic bonus:</strong> z₀² from the two-sided pooled z-test equals Pearson's 2×2 chi-square statistic χ² down to 10<sup>−15</sup>!</li>
</ol>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()

def two_prop_test(x1, n1, x2, n2, alt="two-sided"):
    p1, p2 = x1 / n1, x2 / n2
    p_hat = (x1 + x2) / (n1 + n2)
    se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
    z0 = (p1 - p2) / se_p
    if alt == "two-sided":
        pval = 2 * (1 - Z.cdf(abs(z0)))
    elif alt == "greater":
        pval = 1 - Z.cdf(z0)
    else:
        pval = Z.cdf(z0)
    return p_hat, se_p, z0, pval

def two_prop_ci(x1, n1, x2, n2, alpha=0.05):
    p1, p2 = x1 / n1, x2 / n2
    se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    zc = Z.inv_cdf(1 - alpha / 2)
    return (p1 - p2 - zc * se_u, p1 - p2 + zc * se_u), se_u

def sim_binom(n, p):
    return sum(1 for _ in range(n) if random.random() &lt; p)

# 1) Monte Carlo: Type I error under H0 (p1 = p2 = 0.25) AND CI coverage (unpooled vs wrong pooled)
random.seed(291)
trials = 4000
zc = Z.inv_cdf(0.975)

# Part 1A: Under H0: p1 = p2 = 0.25, n1 = 80, n2 = 200
false_pos = 0
for _ in range(trials):
    x1 = sim_binom(80, 0.25)
    x2 = sim_binom(200, 0.25)
    _, _, z0, _ = two_prop_test(x1, 80, x2, 200)
    if abs(z0) &gt; zc:
        false_pos += 1

# Part 1B: Under H1: p1 = 0.50 (n1 = 60), p2 = 0.05 (n2 = 600) -&gt; true diff = 0.45
cov_unpooled = 0
cov_wrong_pooled = 0
true_diff = 0.50 - 0.05
for _ in range(trials):
    x1 = sim_binom(60, 0.50)
    x2 = sim_binom(600, 0.05)
    p1, p2 = x1 / 60, x2 / 600
    diff = p1 - p2
    se_u = math.sqrt(p1 * (1 - p1) / 60 + p2 * (1 - p2) / 600)
    p_hat = (x1 + x2) / 660
    se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / 60 + 1 / 600))
    if diff - zc * se_u &lt;= true_diff &lt;= diff + zc * se_u:
        cov_unpooled += 1
    if diff - zc * se_p &lt;= true_diff &lt;= diff + zc * se_p:
        cov_wrong_pooled += 1

print("=== 1) Monte Carlo (4000 trials, seed=291) ===")
print(f"H0 true (p1=p2=0.25, n1=80, n2=200): empirical alpha = {false_pos/trials:.4f} (target 0.0500)")
print(f"95% CI coverage (p1=0.50 n1=60 vs p2=0.05 n2=600):")
print(f"  Correct unpooled CI coverage = {cov_unpooled/trials:.4f} (target 0.9500)")
print(f"  WRONG   pooled   CI coverage = {cov_wrong_pooled/trials:.4f} (broken!)")

# 2) Borderline case where pooled z-test and unpooled 95% CI DISAGREE
bx1, bn1, bx2, bn2 = 16, 50, 58, 300
bp_hat, bse_p, bz0, bpval = two_prop_test(bx1, bn1, bx2, bn2)
(blo, bhi), bse_u = two_prop_ci(bx1, bn1, bx2, bn2, alpha=0.05)
print("=== 2) Borderline disagreement (x1=16/50 vs x2=58/300) ===")
print(f"p1_hat = {bx1/bn1:.4f}, p2_hat = {bx2/bn2:.4f}, diff = {bx1/bn1 - bx2/bn2:.4f}")
print(f"Pooled test: SE_p = {bse_p:.4f}, z0 = {bz0:.4f}, P = {bpval:.4f} -&gt; {'REJECT H0' if bpval &lt;= 0.05 else 'FAIL TO REJECT'}")
print(f"Unpooled CI: SE_u = {bse_u:.4f}, 95% CI = ({blo:.4f}, {bhi:.4f}) -&gt; {'contains 0' if blo &lt;= 0 &lt;= bhi else 'excludes 0'}")

# 3) Fixed tiny lift (+0.35 pp: 10.35% vs 10.00%) as n grows (ASCII chart)
print("=== 3) Same tiny +0.35 pp lift (10.35% vs 10.00%) as n grows ===")
for n in [2000, 10000, 40000, 80000, 100000, 200000]:
    x1 = round(0.1035 * n)
    x2 = round(0.1000 * n)
    _, _, z0, pv = two_prop_test(x1, n, x2, n)
    bar = "#" * max(1, round(pv * 30))
    sig = "SIG (p&lt;0.05)" if pv &lt; 0.05 else "not sig"
    print(f"n={n:6d} | z0={z0:5.2f} | P={pv:.4f} | {bar:&lt;30} {sig}")

# 4) Equivalence check: z0^2 == Pearson chi-square on Example 1 (28/400 vs 36/300)
_, _, z_ex1, _ = two_prop_test(28, 400, 36, 300)
obs = [[28, 372], [36, 264]]
row_tot = [400, 300]
col_tot = [64, 636]
N_tot = 700
chi2 = sum((obs[i][j] - row_tot[i] * col_tot[j] / N_tot)**2 / (row_tot[i] * col_tot[j] / N_tot)
           for i in range(2) for j in range(2))
print("=== 4) Beyond syllabus: z0^2 vs 2x2 Pearson chi-square ===")
print(f"Example 1: z0^2 = {z_ex1**2:.6f}, chi2 = {chi2:.6f}, diff = {abs(z_ex1**2 - chi2):.2e}")</code></pre>
<div class="out">=== 1) Monte Carlo (4000 trials, seed=291) ===
H0 true (p1=p2=0.25, n1=80, n2=200): empirical alpha = 0.0512 (target 0.0500)
95% CI coverage (p1=0.50 n1=60 vs p2=0.05 n2=600):
  Correct unpooled CI coverage = 0.9433 (target 0.9500)
  WRONG   pooled   CI coverage = 0.7638 (broken!)
=== 2) Borderline disagreement (x1=16/50 vs x2=58/300) ===
p1_hat = 0.3200, p2_hat = 0.1933, diff = 0.1267
Pooled test: SE_p = 0.0624, z0 = 2.0308, P = 0.0423 -&gt; REJECT H0
Unpooled CI: SE_u = 0.0698, 95% CI = (-0.0101, 0.2635) -&gt; contains 0
=== 3) Same tiny +0.35 pp lift (10.35% vs 10.00%) as n grows ===
n=  2000 | z0= 0.37 | P=0.7143 | #####################          not sig
n= 10000 | z0= 0.82 | P=0.4130 | ############                   not sig
n= 40000 | z0= 1.64 | P=0.1016 | ###                            not sig
n= 80000 | z0= 2.32 | P=0.0206 | #                              SIG (p&lt;0.05)
n=100000 | z0= 2.59 | P=0.0096 | #                              SIG (p&lt;0.05)
n=200000 | z0= 3.66 | P=0.0003 | #                              SIG (p&lt;0.05)
=== 4) Beyond syllabus: z0^2 vs 2x2 Pearson chi-square ===
Example 1: z0^2 = 5.159198, chi2 = 5.159198, diff = 1.78e-15</div>

<h3>🎯 What the exam asks</h3>
<p>In real MAS291 Progress Test 3 and Final Exam papers (around Question 46 on FE), two-proportion questions appear reliably in four flavors: (1) computing the pooled z₀ test statistic from X₁, n₁, X₂, n₂; (2) computing pooled p̂ when n₁ ≠ n₂; (3) constructing a 90%, 95%, or 98% two-sided CI for p₁ − p₂ from either counts or percentages (always with a decoy critical z printed in the prompt!); and (4) finding the width of a two-sided CI or interpreting statistical vs. practical significance.</p>
<p>Try these 5 exam-style questions (fresh numbers, same structure and decoy traps as real PT3/FE — every number verified by Python below):</p>
<ol>
<li><strong>Compute z₀ for H₀: p₁ = p₂:</strong> Given two independent samples n₁ = 500, X₁ = 360 and n₂ = 400, X₂ = 260, compute the test statistic z₀ for testing H₀: p₁ = p₂ vs. H₁: p₁ ≠ p₂.<br>
A. −2.25 &nbsp;|&nbsp; B. <strong>2.25</strong> &nbsp;|&nbsp; C. 3.49 &nbsp;|&nbsp; D. 4.54<br>
<em>Solution:</em> <strong>B</strong>. p̂₁ = 0.72, p̂₂ = 0.65, p̂ = 620/900 ≈ 0.6889, SE<sub>p</sub> = √(0.6889·0.3111·(1/500 + 1/400)) ≈ 0.0311, z₀ = 0.07 / 0.03106 ≈ <strong>2.2540 → 2.25</strong>. <em>Why decoys tempt:</em> A swapped p̂₂ − p̂₁; C dropped sample 2's variance term; D wrote 1/(n₁ + n₂) instead of 1/n₁ + 1/n₂!</li>
<li><strong>Pooled proportion p̂ with unequal n:</strong> In Sample 1 (n₁ = 120), 45% favor a new feature; in Sample 2 (n₂ = 480), 25% favor it. What is the pooled proportion p̂ for testing H₀: p₁ = p₂?<br>
A. 0.3500 &nbsp;|&nbsp; B. 0.2000 &nbsp;|&nbsp; C. <strong>0.2900</strong> &nbsp;|&nbsp; D. 0.4100<br>
<em>Solution:</em> <strong>C</strong>. X₁ = 120·0.45 = 54, X₂ = 480·0.25 = 120 ⇒ p̂ = (54 + 120) / (120 + 480) = 174/600 = <strong>0.2900</strong>. <em>Why decoys tempt:</em> A is the naive unweighted average (0.45 + 0.25)/2; B is the difference p̂₁ − p̂₂; D swapped the weights n₁ and n₂.</li>
<li><strong>90% two-sided CI with decoy z values:</strong> Cluster 1 has 18 timeouts out of n₁ = 200 requests; Cluster 2 has 10 timeouts out of n₂ = 200 requests. Construct a 90% two-sided CI for p₁ − p₂. Let z<sub>0.10</sub> = 1.28, z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96.<br>
A. (0.0074, 0.0726) &nbsp;|&nbsp; B. (−0.0099, 0.0899) &nbsp;|&nbsp; C. (−0.0818, 0.0018) &nbsp;|&nbsp; D. <strong>(−0.0018, 0.0818)</strong><br>
<em>Solution:</em> <strong>D</strong>. p̂₁ = 0.09, p̂₂ = 0.05, diff = 0.04, SE<sub>u</sub> = √(0.09·0.91/200 + 0.05·0.95/200) ≈ 0.02544. For 90% two-sided CI, α/2 = 0.05 ⇒ z<sub>0.05</sub> = 1.645 ⇒ ME = 1.645·0.02544 ≈ 0.0418 ⇒ <strong>(−0.0018, 0.0818)</strong>. <em>Why decoys tempt:</em> A forgot to divide α = 0.10 by 2 (used z = 1.28 and falsely excluded 0!); B grabbed z = 1.96 (95% instead of 90%); C flipped the sign to p̂₂ − p̂₁.</li>
<li><strong>Width of a 98% two-sided CI:</strong> Browser 1 shows a 40% click rate (n₁ = 250) and Browser 2 shows a 30% click rate (n₂ = 250). Find the <strong>width</strong> of the 98% two-sided CI for p₁ − p₂. Let z<sub>0.02</sub> = 2.054, z<sub>0.01</sub> = 2.326.<br>
A. <strong>0.1974</strong> &nbsp;|&nbsp; B. 0.0987 &nbsp;|&nbsp; C. 0.1743 &nbsp;|&nbsp; D. 0.0871<br>
<em>Solution:</em> <strong>A</strong>. SE<sub>u</sub> = √(0.40·0.60/250 + 0.30·0.70/250) = √(0.0018) ≈ 0.04243. 98% two-sided ⇒ α/2 = 0.01 ⇒ z<sub>0.01</sub> = 2.326 ⇒ W = 2 · 2.326 · 0.04243 ≈ <strong>0.1974</strong>. <em>Why decoys tempt:</em> B forgot ×2 (gave only the margin of error E); C used z<sub>0.02</sub> instead of z<sub>0.01</sub>; D committed BOTH mistakes!</li>
<li><strong>Statistical vs. Practical significance:</strong> An A/B test with n₁ = n₂ = 80,000 finds p̂₁ = 12.40% vs. p̂₂ = 12.00% (z₀ = 2.4443, two-sided P = 0.0145, 95% CI = (+0.0008, +0.0072)). Shipping the feature requires at least a +1.50 percentage point (+0.0150) gain. Which conclusion is correct?<br>
A. Ship immediately because P &lt; 0.05 proves a large revenue lift.<br>
B. Not statistically significant because +0.0040 is smaller than +0.0150.<br>
C. <strong>Statistically significant at α = 0.05, but NOT practically significant because the entire 95% CI (+0.08 pp, +0.72 pp) lies below +1.50 pp.</strong><br>
D. There is a 1.45% probability that H₀: p₁ = p₂ is true.<br>
<em>Solution:</em> <strong>C</strong>. <em>Why decoys tempt:</em> A confuses P &lt; 0.05 with big effect size; B confuses practical threshold with statistical significance; D is the classic wrong definition of P-value (lesson 8.3).</li>
</ol>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Q1: Compute z0 for H0: p1 = p2 (n1=500, x1=360; n2=400, x2=260)
n1, x1, n2, x2 = 500, 360, 400, 260
p1, p2 = x1 / n1, x2 / n2
p_hat = (x1 + x2) / (n1 + n2)
se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
z0_q1 = (p1 - p2) / se_p
z_wrong_n_q1 = (p1 - p2) / math.sqrt(p_hat * (1 - p_hat) / (n1 + n2))
z_only_n1_q1 = (p1 - p2) / math.sqrt(p1 * (1 - p1) / n1)
print(f"Q1: p1={p1:.4f}, p2={p2:.4f}, p_hat={p_hat:.4f}, SE_p={se_p:.4f}, z0={z0_q1:.4f} (rounded: {z0_q1:.2f})")
print(f"    Decoys: -z0={-z0_q1:.2f}, wrong_1/(n1+n2)={z_wrong_n_q1:.2f}, only_n1={z_only_n1_q1:.2f}")

# Q2: Pooled proportion p_hat with unequal sample sizes (n1=120, p1=0.45; n2=480, p2=0.25)
q2_n1, q2_p1, q2_n2, q2_p2 = 120, 0.45, 480, 0.25
q2_p_hat = (q2_n1 * q2_p1 + q2_n2 * q2_p2) / (q2_n1 + q2_n2)
q2_naive = (q2_p1 + q2_p2) / 2
q2_diff = q2_p1 - q2_p2
q2_swapped = (q2_n2 * q2_p1 + q2_n1 * q2_p2) / (q2_n1 + q2_n2)
print(f"Q2: p_hat={q2_p_hat:.4f} | Decoys: naive={q2_naive:.4f}, diff={q2_diff:.4f}, swapped={q2_swapped:.4f}")

# Q3: 90% two-sided CI (n1=200, x1=18; n2=200, x2=10; z_0.10=1.28, z_0.05=1.645, z_0.025=1.96)
q3_n1, q3_x1, q3_n2, q3_x2 = 200, 18, 200, 10
q3_p1, q3_p2 = q3_x1 / q3_n1, q3_x2 / q3_n2
q3_diff = q3_p1 - q3_p2
q3_se = math.sqrt(q3_p1 * (1 - q3_p1) / q3_n1 + q3_p2 * (1 - q3_p2) / q3_n2)
q3_ci_ok = (q3_diff - 1.645 * q3_se, q3_diff + 1.645 * q3_se)
q3_ci_95 = (q3_diff - 1.96 * q3_se, q3_diff + 1.96 * q3_se)
q3_ci_z10 = (q3_diff - 1.28 * q3_se, q3_diff + 1.28 * q3_se)
q3_ci_swap = (-q3_ci_ok[1], -q3_ci_ok[0])
print(f"Q3: diff={q3_diff:.4f}, SE={q3_se:.4f}, 90% CI=({q3_ci_ok[0]:.4f}, {q3_ci_ok[1]:.4f})")
print(f"    Decoys: z=1.96 -&gt; ({q3_ci_95[0]:.4f}, {q3_ci_95[1]:.4f}); z=1.28 -&gt; ({q3_ci_z10[0]:.4f}, {q3_ci_z10[1]:.4f}); swap -&gt; ({q3_ci_swap[0]:.4f}, {q3_ci_swap[1]:.4f})")

# Q4: Width of 98% two-sided CI (n1=250, p1=0.40; n2=250, p2=0.30; z_0.02=2.054, z_0.01=2.326)
q4_n1, q4_p1, q4_n2, q4_p2 = 250, 0.40, 250, 0.30
q4_se = math.sqrt(q4_p1 * (1 - q4_p1) / q4_n1 + q4_p2 * (1 - q4_p2) / q4_n2)
q4_w_ok = 2 * 2.326 * q4_se
q4_me_only = 2.326 * q4_se
q4_w_z02 = 2 * 2.054 * q4_se
q4_me_z02 = 2.054 * q4_se
q4_w_py = 2 * Z.inv_cdf(0.99) * q4_se
print(f"Q4: SE={q4_se:.4f}, Width(table z=2.326)={q4_w_ok:.4f}, Width(Python)={q4_w_py:.4f}")
print(f"    Decoys: ME_only={q4_me_only:.4f}, W_z02={q4_w_z02:.4f}, ME_z02={q4_me_z02:.4f}")

# Q5: Statistical vs Practical significance (n1=n2=80000, p1=0.1240, p2=0.1200)
q5_n, q5_x1, q5_x2 = 80000, 9920, 9600
q5_p1, q5_p2 = q5_x1 / q5_n, q5_x2 / q5_n
q5_diff = q5_p1 - q5_p2
q5_phat = (q5_x1 + q5_x2) / (2 * q5_n)
q5_se_p = math.sqrt(q5_phat * (1 - q5_phat) * (2 / q5_n))
q5_z0 = q5_diff / q5_se_p
q5_pval = 2 * (1 - Z.cdf(abs(q5_z0)))
q5_se_u = math.sqrt(q5_p1 * (1 - q5_p1) / q5_n + q5_p2 * (1 - q5_p2) / q5_n)
q5_ci = (q5_diff - 1.96 * q5_se_u, q5_diff + 1.96 * q5_se_u)
print(f"Q5: diff={q5_diff:.4f}, z0={q5_z0:.4f}, P={q5_pval:.4f}, 95% CI=({q5_ci[0]:.4f}, {q5_ci[1]:.4f})")</code></pre>
<div class="out">Q1: p1=0.7200, p2=0.6500, p_hat=0.6889, SE_p=0.0311, z0=2.2540 (rounded: 2.25)
    Decoys: -z0=-2.25, wrong_1/(n1+n2)=4.54, only_n1=3.49
Q2: p_hat=0.2900 | Decoys: naive=0.3500, diff=0.2000, swapped=0.4100
Q3: diff=0.0400, SE=0.0254, 90% CI=(-0.0018, 0.0818)
    Decoys: z=1.96 -&gt; (-0.0099, 0.0899); z=1.28 -&gt; (0.0074, 0.0726); swap -&gt; (-0.0818, 0.0018)
Q4: SE=0.0424, Width(table z=2.326)=0.1974, Width(Python)=0.1974
    Decoys: ME_only=0.0987, W_z02=0.1743, ME_z02=0.0871
Q5: diff=0.0040, z0=2.4443, P=0.0145, 95% CI=(0.0008, 0.0072)</div>
<p><strong>4 quick exam checks before clicking Next:</strong> (1) Are both proportions entered as decimals in [0, 1] (never 53 instead of 0.53)? (2) Is the midpoint of your CI equal to p̂₁ − p̂₂? (3) Does the sign of z₀ match the sign of p̂₁ − p̂₂? (4) Did you use <strong>z</strong> (never t!) and divide α by 2 for two-sided CIs?</p>

<h3>How it works at a company</h3>
<p>At product tech companies (and on your own site like cuongthai.com), the two-proportion z-test is the workhorse behind nearly every <strong>online A/B test</strong> — button text, onboarding flows, pricing pages, email subject lines, and canary error-rate checks. A real engineering team does NOT just run one z-test and celebrate; it runs a disciplined 5-step pipeline:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pre-register MDE, α, and sample size n</div><div class="lz-nsub">Before launching, agree on the Minimum Detectable Effect (e.g., +1.5 pp lift) and lock the required sample size n so nobody stops early.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Randomize cleanly &amp; log in SQL</div><div class="lz-nsub">Hash each <code>user_id</code> to Group A or B (in Node.js/Express middleware) and store events in PostgreSQL; verify the 50/50 split has no Sample Ratio Mismatch (SRM).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Test Primary + Guardrail metrics</div><div class="lz-nsub">Run the pooled z-test AND unpooled 95% CI on your primary metric (conversion) AND on guardrail metrics (API 5xx error rate, unsubscribe rate).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Wait for full n (no peeking!)</div><div class="lz-nsub">Evaluate once at the planned horizon (or use a formal sequential method — see Statistics &amp; Data Science 8.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ship only if statistically AND practically sound</div><div class="lz-nsub">Confirm P ≤ α, guardrail stays clean, and the CI justifies engineering maintenance cost.</div></div></div>
</div>
<div class="note-ct"><strong>Real-world stack &amp; deeper track:</strong> In daily work you aggregate <code>COUNT(*)</code> and <code>SUM(converted)</code> per variant in PostgreSQL SQL, then analyze in Python or Excel (using <code>NORM.S.DIST</code> / <code>NORM.S.INV</code>). To go much deeper into production A/B testing — SRM checks, peeking, novelty effects, CUPED, and building a real experimentation pipeline — continue with <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">Statistics &amp; Data Science 8.2 (Experiment design)</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">8.3 (A/B testing traps)</a>.</div>
<p>Below is a production-style report for a simulated onboarding A/B test on cuongthai.com (assumed numbers), followed by a 2,000-experiment simulation proving how daily peeking inflates false positives from ~5% to nearly <strong>18%</strong>:</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()

def eval_metric(name, x1, n1, x2, n2, alpha=0.05):
    p1, p2 = x1 / n1, x2 / n2
    diff = p1 - p2
    p_hat = (x1 + x2) / (n1 + n2)
    se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
    z0 = diff / se_p
    pval = 2 * (1 - Z.cdf(abs(z0)))
    se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    zc = Z.inv_cdf(1 - alpha / 2)
    ci = (diff - zc * se_u, diff + zc * se_u)
    print(f"[{name}] B={p1*100:.2f}% ({x1}/{n1}) vs A={p2*100:.2f}% ({x2}/{n2}) | diff={diff*100:+.2f} pp")
    print(f"  z0 = {z0:.4f}, two-sided P = {pval:.4f}, 95% CI = ({ci[0]*100:+.2f} pp, {ci[1]*100:+.2f} pp)")

# Company A/B test on cuongthai.com (assumed numbers): new onboarding flow B vs old flow A
print("=== Production A/B Report (cuongthai.com, assumed data) ===")
eval_metric("Primary: Course Enroll Rate", 342, 3000, 285, 3000)
eval_metric("Guardrail: API 5xx Error Rate", 24, 3000, 21, 3000)

# Peeking simulation: checking every day for 10 days (200 users/group/day) when H0 is true (p1=p2=0.10)
random.seed(42)
zc = Z.inv_cdf(0.975)
n_exps = 2000
peek_fp = 0
fixed_fp = 0
for _ in range(n_exps):
    c1 = c2 = 0
    peeking_hit = False
    for day in range(1, 11):
        c1 += sum(1 for _ in range(200) if random.random() &lt; 0.10)
        c2 += sum(1 for _ in range(200) if random.random() &lt; 0.10)
        n = day * 200
        ph = (c1 + c2) / (2 * n)
        se = math.sqrt(ph * (1 - ph) * (2 / n))
        z = (c1 / n - c2 / n) / se
        if abs(z) &gt; zc:
            peeking_hit = True
    if peeking_hit:
        peek_fp += 1
    if abs(z) &gt; zc:
        fixed_fp += 1

print("=== Peeking Trap (2000 A/A tests, true p1 = p2 = 0.10) ===")
print(f"Check ONCE at Day 10:   false-positive rate = {fixed_fp/n_exps:.4f} (target 0.0500)")
print(f"Peek DAILY Days 1..10:  false-positive rate = {peek_fp/n_exps:.4f} (inflated!)")</code></pre>
<div class="out">=== Production A/B Report (cuongthai.com, assumed data) ===
[Primary: Course Enroll Rate] B=11.40% (342/3000) vs A=9.50% (285/3000) | diff=+1.90 pp
  z0 = 2.4055, two-sided P = 0.0161, 95% CI = (+0.35 pp, +3.45 pp)
[Guardrail: API 5xx Error Rate] B=0.80% (24/3000) vs A=0.70% (21/3000) | diff=+0.10 pp
  z0 = 0.4489, two-sided P = 0.6535, 95% CI = (-0.34 pp, +0.54 pp)
=== Peeking Trap (2000 A/A tests, true p1 = p2 = 0.10) ===
Check ONCE at Day 10:   false-positive rate = 0.0460 (target 0.0500)
Peek DAILY Days 1..10:  false-positive rate = 0.1795 (inflated!)</div>

<h3>What interviewers will ask</h3>
<ol>
<li><strong>"Why do we pool p̂ for the two-proportion hypothesis test, yet use unpooled p̂₁ and p̂₂ for the confidence interval?"</strong><br>
<em>Strong answer:</em> Because the hypothesis test of H₀: p₁ = p₂ evaluates data under the assumption that both populations share a single true proportion p, so pooling all successes over all trials (X₁ + X₂)/(n₁ + n₂) gives the best estimate of that shared p and its variance under H₀. A confidence interval makes no equality assumption — p₁ and p₂ could be far apart — so it estimates each sample's variance separately with p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂.</li>
<li><strong>"Our A/B test on 200,000 users gave P = 0.001 for a +0.2% conversion increase. Should we launch right away?"</strong><br>
<em>Strong answer:</em> Not automatically. P = 0.001 only confirms statistical significance (unlikely to be random noise given huge n). I would inspect the 95% confidence interval for the lift, translate it into expected revenue minus engineering/maintenance cost, and verify guardrail metrics (latency, 5xx errors, churn) to decide whether +0.2% is practically significant.</li>
<li><strong>"We checked our A/B test z-score every morning and stopped on Day 5 because P hit 0.03. Is that result valid?"</strong><br>
<em>Strong answer:</em> No — that is the peeking (optional stopping) trap. Testing repeatedly at α = 0.05 gives random noise multiple chances to cross ±1.96, inflating the true false-positive rate well above 5% (to ~18% over 10 daily peeks). You must wait for the pre-registered sample size or use a sequential testing method designed for continuous monitoring.</li>
</ol>

<h3>★ Advanced / beyond the syllabus</h3>
<p><em>Note: the items below are <strong>outside the MAS291 FLM exam syllabus</strong> — read them to connect your knowledge to real-world statistics and data science!</em></p>
<ul>
<li><strong>Two-sided pooled z-test = 2×2 Pearson Chi-square test:</strong> If you arrange your two samples into a 2×2 contingency table (Group 1/2 × Success/Failure) and compute Pearson's χ² = Σ (O − E)² / E with 1 degree of freedom, you get the EXACT identity <strong>z₀² = χ²</strong> (verified to 10<sup>−15</sup> in script 05!). They always yield the exact same two-sided P-value.</li>
<li><strong>Testing a non-zero difference H₀: p₁ − p₂ = Δ₀ (with Δ₀ ≠ 0):</strong> When Δ₀ ≠ 0, H₀ no longer says p₁ = p₂, so you CANNOT pool! The standard large-sample statistic uses the unpooled SE: z₀ = (p̂₁ − p̂₂ − Δ₀) / √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂).</li>
<li><strong>What when sample counts are small (&lt; 5)?</strong> The normal bell approximation fails. Use <strong>Fisher's exact test</strong> (based on the hypergeometric distribution you learned in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">lesson 3.7</a>!) for hypothesis testing. For confidence intervals with moderate/small samples, the <strong>Agresti–Caffo adjustment</strong> (simply add 1 success and 1 failure to EACH sample, then compute the usual unpooled CI!) dramatically improves actual coverage over the raw Wald CI.</li>
<li><strong>Sample size planning for A/B tests:</strong> To plan how many users n per group you need to detect a lift Δ with significance α and power 1 − β (typically 80%), see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">Statistics &amp; Data Science 5.4 (Power and sample size)</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
<li><strong>Solve by hand first (no Python yet!):</strong> You compare two checkout payment flows on an online store (assumed numbers). Flow 1 (one-page checkout): X₁ = 145 completed payments out of n₁ = 500 sessions. Flow 2 (two-step checkout): X₂ = 92 completed payments out of n₂ = 400 sessions. Let α = 0.05, two-sided H₀: p₁ = p₂ vs. H₁: p₁ ≠ p₂.</li>
<li><strong>Part A (Pooled z-test):</strong> Compute p̂₁, p̂₂, pooled p̂, check all four expected counts ≥ 5, compute SE<sub>pooled</sub>, z₀, and two-sided P-value, then state your decision.</li>
<li><strong>Part B (Unpooled 95% CI &amp; Width):</strong> Compute SE<sub>unpooled</sub>, the 95% two-sided CI for p₁ − p₂, and its width W on paper.</li>
<li><strong>Verify with Python:</strong> Save and run the script below (<code>python3 practice_9_6.py</code>) and confirm every number matches your paper work. Then answer: if the team needs at least a +4.0 percentage point lift to justify refactoring checkout, does the 95% CI guarantee that?</li>
</ol>
<p><strong>Done when:</strong> Your paper calculations match Python: p̂₁ = 0.2900, p̂₂ = 0.2300, p̂ = 0.2633, SE<sub>pooled</sub> = 0.0295, z₀ = 2.0308, P = 0.0423 (reject H₀); SE<sub>unpooled</sub> = 0.0292, 95% CI = (0.0027, 0.1173), Width = 0.1146 — statistically significant, but the CI starts at +0.27 pp, so a +4.0 pp lift is NOT yet guaranteed!</p>
</div>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Practice exercise: comparing two checkout payment flows (assumed numbers)
n1, x1 = 500, 145  # Flow 1 (one-page checkout)
n2, x2 = 400, 92   # Flow 2 (two-step checkout)
alpha = 0.05

p1, p2 = x1 / n1, x2 / n2
diff = p1 - p2

# Part A: Pooled z-test (two-sided H0: p1 = p2 vs H1: p1 != p2)
p_hat = (x1 + x2) / (n1 + n2)
se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
z0 = diff / se_p
pval = 2 * (1 - Z.cdf(abs(z0)))

# Part B: 95% two-sided CI and width (unpooled SE)
se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
zc = Z.inv_cdf(1 - alpha / 2)
ci = (diff - zc * se_u, diff + zc * se_u)
width = 2 * zc * se_u

print(f"p1_hat = {p1:.4f}, p2_hat = {p2:.4f}, diff = {diff:.4f}")
print(f"p_hat (pooled) = {p_hat:.4f}, SE_pooled = {se_p:.4f}")
print(f"z0 = {z0:.4f}, P-value (two-sided) = {pval:.4f}")
print(f"SE_unpooled = {se_u:.4f}")
print(f"95% CI = ({ci[0]:.4f}, {ci[1]:.4f}), Width = {width:.4f}")</code></pre>
<div class="out">p1_hat = 0.2900, p2_hat = 0.2300, diff = 0.0600
p_hat (pooled) = 0.2633, SE_pooled = 0.0295
z0 = 2.0308, P-value (two-sided) = 0.0423
SE_unpooled = 0.0292
95% CI = (0.0027, 0.1173), Width = 0.1146</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pooled proportion (p̂)</span><span class="v">Combined proportion (X₁ + X₂)/(n₁ + n₂) estimating the single shared p under H₀: p₁ = p₂; weighted by sample sizes n₁, n₂.</span></div>
<div class="kv"><span class="k">Pooled standard error (SE<sub>pooled</sub>)</span><span class="v">√(p̂(1 − p̂)(1/n₁ + 1/n₂)); used ONLY in the hypothesis test of H₀: p₁ = p₂.</span></div>
<div class="kv"><span class="k">Unpooled standard error (SE<sub>unpooled</sub>)</span><span class="v">√(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂); used for confidence intervals of p₁ − p₂ (no equality assumed).</span></div>
<div class="kv"><span class="k">Large-sample condition</span><span class="v">Independent samples with all four expected counts ≥ 5 (test) or all four observed counts X<sub>i</sub>, n<sub>i</sub> − X<sub>i</sub> ≥ 5 (CI).</span></div>
<div class="kv"><span class="k">Statistical significance</span><span class="v">P-value ≤ α: observed difference is unlikely due to random chance if p₁ = p₂; does NOT measure effect size.</span></div>
<div class="kv"><span class="k">Practical significance</span><span class="v">Whether the magnitude of p₁ − p₂ (judged via the confidence interval) is large enough to matter in engineering or business.</span></div>
<div class="kv"><span class="k">Peeking (optional stopping)</span><span class="v">Repeatedly checking P-value during an A/B test and stopping as soon as P &lt; 0.05 — severely inflates the true false-positive rate.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><strong>Hypothesis test of H₀: p₁ = p₂ (Montgomery 10.6):</strong> assume a single common p ⇒ compute <strong>pooled p̂ = (X₁ + X₂)/(n₁ + n₂)</strong>, SE<sub>pooled</sub> = √(p̂(1 − p̂)(1/n₁ + 1/n₂)), and z₀ = (p̂₁ − p̂₂) / SE<sub>pooled</sub> (always z, never t!).</li>
<li><strong>Confidence interval for p₁ − p₂:</strong> make NO equality assumption ⇒ use <strong>unpooled</strong> SE<sub>unpooled</sub> = √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂) in (p̂₁ − p̂₂) ± z<sub>α/2</sub> · SE<sub>unpooled</sub> (or z<sub>α</sub> for one-sided bounds); width W = 2 · z<sub>α/2</sub> · SE<sub>unpooled</sub>.</li>
<li><strong>Never mix the two SEs:</strong> pooling inside a CI when p₁ ≠ p₂ and n₁ ≠ n₂ wrecks coverage (76% instead of 95% in our simulation!); and on the razor's edge around α = 0.05, the pooled test and unpooled CI can slightly disagree.</li>
<li><strong>Never take naive averages or drop 1/n₁ + 1/n₂:</strong> pooled p̂ is weighted by n₁, n₂ (always between p̂₁ and p̂₂), and the denominator always sums the two reciprocals 1/n₁ + 1/n₂ (never 1/(n₁ + n₂)).</li>
<li><strong>Statistical ≠ Practical significance:</strong> huge n makes tiny, worthless lifts yield P &lt; 0.01, while small n can hide big lifts; always read the <strong>confidence interval</strong> alongside P-value, and never peek daily at an A/B test!</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Official engineering statistics reference covering two-proportion comparison tests and confidence intervals.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Free open textbook — Chapter 10 walks through comparing two independent population proportions with extra worked problems.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python 3 standard library — statistics.NormalDist</span><span class="lc-sub">Official documentation for NormalDist().cdf() and inv_cdf() used to compute exact z critical values and P-values.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Go deeper: A/B testing traps (Statistics &amp; Data Science 8.3)</span><span class="lc-sub">Dive into Sample Ratio Mismatch (SRM), peeking, novelty effects, and network interference in production experiments.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Practice real MAS291 PT &amp; FE exams</span><span class="lc-sub">Timed mock tests covering two-proportion z₀, pooled p̂, 90%/95%/98% CIs, and statistical vs. practical conclusions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 9 · Bài 9.6 · Montgomery mục 10.6 — Suy luận cho hai tỷ lệ tổng thể · FLM buổi 47–50</span>
<h2>So sánh hai tỷ lệ đi sâu: gộp p̂ khi kiểm định H₀: p₁ = p₂, giữ riêng p̂₁ và p̂₂ khi lập khoảng tin cậy</h2>
<p class="lead">Ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">bài 9.4</a> và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5</a>, ta đã so sánh hai <em>trung bình</em> (μ₁ và μ₂). Nhưng khi làm kỹ thuật và phần mềm, phân nửa câu hỏi bạn gặp hằng ngày không phải số trung bình mà là <strong>tỷ lệ (proportion)</strong>: Tỉ lệ sản phẩm lỗi của ca đêm có cao hơn ca sáng không? Giao diện nút B có tỉ lệ chuyển đổi (conversion rate) cao hơn nút A không? Bài này đi từ gốc tới nâng cao cho hai tỷ lệ tổng thể p₁ và p₂ (Montgomery mục 10.6): <strong>kiểm định z gộp (pooled z-test)</strong> cho H₀: p₁ = p₂, <strong>khoảng tin cậy không gộp (unpooled confidence interval)</strong> cho p₁ − p₂, lý do dùng nhầm hai sai số chuẩn là cái bẫy lớn nhất bài, và cách phân biệt rạch ròi <strong>có ý nghĩa thống kê (statistically significant)</strong> với <strong>có ý nghĩa thực tế (practically significant)</strong>.</p>
<div class="callout ok"><strong>Phần này ứng với:</strong> Montgomery &amp; Runger mục <strong>10.6 Inference on Two Population Proportions</strong> (kiểm định z gộp mẫu lớn cho H₀: p₁ = p₂ và khoảng tin cậy mẫu lớn không gộp cho p₁ − p₂). FLM <strong>buổi 47–50</strong> (hai buổi cuối của cụm Chương 10, CLO7–CLO8); trên web là Chương 9. Kiến thức nền đã học: phân phối mẫu của tỷ lệ &amp; hiệu hai tỷ lệ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-phan-phoi-mau-ty-le-hieu">bài 6.2</a>, khoảng tin cậy cho một tỷ lệ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d7-5-ci-ty-le">bài 7.5</a>, và kiểm định một tỷ lệ ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">bài 8.5</a>. Bạn có thể xem lướt bản tóm tắt ngắn ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-ty-le">bài 9.2</a> — bài 9.6 này đi sâu hơn hẳn với trực giác suy ra công thức, 4 ví dụ tính tay tăng dần độ khó, mô phỏng Python chạy thật và đầy đủ bẫy đề thi. Bài tiếp theo: bài tập Chương 9 &amp; mốc dự án ⇒ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-7-lab">bài 9.7</a>.</div>

<h3>0. Đọc ký hiệu và từ khoá đề thi trước khi vào bài</h3>
<p>Mọi ký hiệu trong bài chỉ là bản nâng cấp lên 2 mẫu từ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">bài 8.5</a>. Bạn đọc thành lời từng ký hiệu một lần để gặp công thức không còn ngại mắt.</p>
<div class="kv-grid">
<div class="kv"><span class="k">p₁, p₂ (đọc "p một, p hai")</span><span class="v">hai <strong>tỷ lệ tổng thể thật (population proportions)</strong> chưa biết của Tổng thể 1 và Tổng thể 2 (ví dụ: tỉ lệ lỗi thật của ca sáng vs ca đêm, hoặc tỉ lệ đăng ký thật của bản B vs bản A).</span></div>
<div class="kv"><span class="k">X₁, X₂ và n₁, n₂</span><span class="v">số phần tử "thành công" (có tính chất đang xét — ví dụ số bo mạch lỗi, số người bấm đăng ký) và cỡ mẫu (sample size) của hai mẫu ngẫu nhiên độc lập.</span></div>
<div class="kv"><span class="k">p̂₁ = X₁/n₁, p̂₂ = X₂/n₂ (đọc "p-mũ một, p-mũ hai")</span><span class="v">hai <strong>tỷ lệ mẫu (sample proportions)</strong>. Khi thay vào công thức LUÔN đổi sang số thập phân (0.07, KHÔNG bấm 7%)! Hiệu p̂₁ − p̂₂ là ước lượng điểm (point estimator) của p₁ − p₂.</span></div>
<div class="kv"><span class="k">p̂ = (X₁ + X₂) / (n₁ + n₂) (đọc "p-mũ gộp")</span><span class="v"><strong>tỷ lệ gộp (pooled proportion)</strong>: tổng số thành công của cả hai mẫu chia cho tổng số quan sát của cả hai mẫu. CHỈ dùng khi kiểm định H₀: p₁ = p₂ — TUYỆT ĐỐI không dùng cho khoảng tin cậy!</span></div>
<div class="kv"><span class="k">SE<sub>pooled</sub> vs. SE<sub>unpooled</sub></span><span class="v">hai <strong>sai số chuẩn (standard error)</strong> khác nhau của hiệu p̂₁ − p̂₂: SE<sub>pooled</sub> (gộp) dùng p̂ cho kiểm định H₀: p₁ = p₂; SE<sub>unpooled</sub> (không gộp) giữ riêng p̂₁, p̂₂ cho khoảng tin cậy.</span></div>
<div class="kv"><span class="k">z₀ (đọc "z không") và z<sub>α</sub>, z<sub>α/2</sub></span><span class="v">z₀ là thống kê kiểm định (test statistic); z<sub>α</sub> (một phía) và z<sub>α/2</sub> (hai phía) là giá trị tới hạn (critical value) đuôi phải của phân phối chuẩn tắc theo Montgomery (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.960, z<sub>0.01</sub> = 2.326, z<sub>0.005</sub> = 2.576).</span></div>
</div>
<p>Bảng dịch nhanh các cụm từ tiếng Anh trong đề PT3 và FE — đọc trúng cụm nào là nhận ra ngay Montgomery 10.6:</p>
<table>
<thead><tr><th>Cụm từ tiếng Anh trong đề</th><th>Nghĩa tiếng Việt</th><th>Công thức / hành động tương ứng</th></tr></thead>
<tbody>
<tr><td>"two proportions" / "two fractions defective" / "two populations … % voted"</td><td>hai tỷ lệ / hai tỷ lệ phế phẩm / % bầu chọn hai tổng thể</td><td>Suy luận hai tỷ lệ (Montgomery 10.6 — LUÔN dùng <strong>z</strong>, KHÔNG bao giờ dùng t!)</td></tr>
<tr><td>"X₁ = … in n₁ = …" và "X₂ = … in n₂ = …"</td><td>cho sẵn số đếm X₁, X₂ trên n₁, n₂</td><td>Tính p̂₁ = X₁/n₁, p̂₂ = X₂/n₂; khi kiểm định tính p̂ = (X₁ + X₂)/(n₁ + n₂)</td></tr>
<tr><td>"53% of n₁ … and 46% of n₂ …"</td><td>cho thẳng phần trăm thay vì số đếm</td><td>Đổi sang thập phân p̂₁ = 0.53, p̂₂ = 0.46; nếu gộp thì p̂ = (n₁p̂₁ + n₂p̂₂)/(n₁ + n₂)</td></tr>
<tr><td>"test H₀: p₁ = p₂" / "compute the test statistic"</td><td>kiểm định hai tỷ lệ bằng nhau / tính thống kê kiểm định</td><td>Dùng <strong>p̂ gộp</strong> và SE<sub>pooled</sub> = √(p̂(1 − p̂)(1/n₁ + 1/n₂))</td></tr>
<tr><td>"construct a 90% / 95% / 98% CI for the difference in proportions"</td><td>lập khoảng tin cậy 90% / 95% / 98% cho hiệu hai tỷ lệ</td><td>Dùng SE <strong>KHÔNG gộp</strong> √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂) và z<sub>α/2</sub></td></tr>
<tr><td>"width of the confidence interval"</td><td>độ rộng khoảng tin cậy = Cận trên − Cận dưới = 2 · ME</td><td>W = 2 · z<sub>α/2</sub> · SE<sub>unpooled</sub> (nhớ nhân 2!)</td></tr>
</tbody>
</table>

<h3>1. Tỷ lệ gộp p̂ và thống kê kiểm định z₀ cho H₀: p₁ = p₂</h3>
<p>Công thức kiểm định hai tỷ lệ không hề "từ trên trời rơi xuống" — nó suy ra gọn trong 4 bước từ những gì bạn đã chắc tay ở Chương 3, Chương 6 và Chương 8:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Mỗi p̂<sub>i</sub> gần chuẩn</span><span class="lz-d">Khi mẫu đủ lớn, P̂₁ ~ N(p₁, p₁(1 − p₁)/n₁) và P̂₂ ~ N(p₂, p₂(1 − p₂)/n₂) (bài 4.8 và 6.2).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Trừ kỳ vọng, CỘNG phương sai</span><span class="lz-d">E(P̂₁ − P̂₂) = p₁ − p₂, và do hai mẫu độc lập nên V(P̂₁ − P̂₂) = p₁(1 − p₁)/n₁ + p₂(1 − p₂)/n₂ — hiệu hai biến độc lập vẫn CỘNG phương sai!</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bước vào thế giới H₀</span><span class="lz-d">Dưới H₀: p₁ = p₂ = p, hai tổng thể dùng CHUNG một giá trị p ⇒ V = p(1 − p)·(1/n₁ + 1/n₂).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gộp hai mẫu ước lượng p</span><span class="lz-d">Đổ chung hai mẫu vào một rổ: p̂ = (X₁ + X₂)/(n₁ + n₂), thay vào SE rồi chuẩn hoá ra z₀!</span></div>
</div>
<p><strong>Trực giác — vì sao phải "gộp" vào chung một rổ?</strong> Tưởng tượng bạn muốn kiểm định xem hai quán trà sữa gần ký túc xá FPTU có cùng tỉ lệ "quên bỏ trân châu" hay không (H₀: p₁ = p₂ = p). Giống phiên toà (bài 8.2), kiểm định luôn bắt đầu bằng giả định tạm thời là <strong>H₀ ĐÚNG</strong>. Nếu cả hai quán thật sự có chung đúng một xác suất quên p, thì 400 ly ở Quán 1 và 300 ly ở Quán 2 thực chất chỉ là 700 ly rút ra từ CÙNG một quy trình! Bỏ bớt một quán thì phí dữ liệu; còn lấy trung bình cộng ngây thơ (p̂₁ + p̂₂)/2 thì lại bất công (cho mẫu nhỏ quyền ngang mẫu lớn). Ước lượng hợp lý nhất cho con số p chung duy nhất đó chính là <strong>tổng số ly bị quên chia cho tổng số ly của cả hai quán</strong>:</p>
<div class="formula"><span class="lbl">Tỷ lệ gộp &amp; kiểm định z cho H₀: p₁ = p₂ (Montgomery, mục 10.6)</span>p̂ = (X₁ + X₂) / (n₁ + n₂) = (n₁·p̂₁ + n₂·p̂₂) / (n₁ + n₂)<br>SE<sub>pooled</sub> = √( p̂ · (1 − p̂) · (1/n₁ + 1/n₂) )<br>z₀ = (p̂₁ − p̂₂) / √( p̂ · (1 − p̂) · (1/n₁ + 1/n₂) )</div>
<ul>
<li><strong>Mẹo tự kiểm p̂ trong 2 giây:</strong> vì p̂ là trung bình có trọng số theo cỡ mẫu n₁, n₂ của p̂₁ và p̂₂, nên p̂ LUÔN nằm giữa min(p̂₁, p̂₂) và max(p̂₁, p̂₂), nghiêng về phía mẫu nào có n lớn hơn. Chỉ khi n₁ = n₂ thì p̂ mới trùng với trung bình cộng (p̂₁ + p̂₂)/2.</li>
<li><strong>Kiểm dấu của z₀:</strong> mẫu số SE<sub>pooled</sub> luôn dương, nên z₀ BẮT BUỘC phải cùng dấu với hiệu p̂₁ − p̂₂. Nếu p̂₁ &lt; p̂₂ thì z₀ chắc chắn âm!</li>
<li><strong>Điều kiện áp dụng (xấp xỉ chuẩn mẫu lớn — large-sample condition):</strong>
  <ul>
    <li>Hai mẫu ngẫu nhiên <strong>độc lập</strong> (mỗi quan sát chỉ có 2 kết cục thành công/thất bại; các phép thử trong mỗi mẫu độc lập).</li>
    <li>Cả bốn số đếm kỳ vọng dưới H₀ đều đủ lớn: <strong>n₁p̂ ≥ 5, n₁(1 − p̂) ≥ 5, n₂p̂ ≥ 5, n₂(1 − p̂) ≥ 5</strong> (nhiều tài liệu thận trọng yêu cầu ≥ 10). Nếu một số nhỏ hơn 5, đường cong hình chuông bị gãy — khi đó dùng kiểm định chính xác Fisher ở mục ★.</li>
  </ul>
</li>
</ul>
<p><strong>Quy tắc bác bỏ &amp; P-value theo quy trình 7 bước Montgomery:</strong> khuôn hệt <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">bài 8.5</a> (Φ(z) đọc là "phi của z", diện tích đuôi trái chuẩn tắc):</p>
<div class="formula"><span class="lbl">Miền bác bỏ &amp; P-value cho H₀: p₁ = p₂ (Montgomery, mục 10.6)</span>H₁: p₁ ≠ p₂ (hai phía): bác bỏ H₀ nếu |z₀| &gt; z<sub>α/2</sub> &nbsp;|&nbsp; P = 2 · [1 − Φ(|z₀|)]<br>H₁: p₁ &gt; p₂ (đuôi phải): bác bỏ H₀ nếu z₀ &gt; z<sub>α</sub> &nbsp;|&nbsp; P = 1 − Φ(z₀)<br>H₁: p₁ &lt; p₂ (đuôi trái): bác bỏ H₀ nếu z₀ &lt; −z<sub>α</sub> &nbsp;|&nbsp; P = Φ(z₀)<br>Quy tắc chung: bác bỏ H₀ khi P ≤ α (và không bác bỏ khi P &gt; α)</div>
<p><strong>Nếu… thì sao?</strong> (a) Giữ nguyên p̂₁, p̂₂ nhưng tăng gấp 4 lần cả n₁ và n₂ ⇒ 1/n₁ + 1/n₂ giảm 4 lần ⇒ SE<sub>pooled</sub> giảm MỘT NỬA ⇒ |z₀| TĂNG GẤP ĐÔI: mẫu càng lớn, máy đo càng nhạy để bắt các chênh lệch nhỏ! (b) Giả sử bạn muốn kiểm định một hiệu KHÁC 0, chẳng hạn H₀: p₁ − p₂ = 0.05 ("bản B hơn bản A 5 điểm phần trăm"). Khi đó bản thân H₀ nói p₁ ≠ p₂ nên KHÔNG có con số p chung nào để gộp ⇒ không được gộp (dùng SE không gộp; xem mục ★).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy trung bình cộng ngây thơ (p̂₁ + p̂₂)/2 khi n₁ ≠ n₂, hoặc bấm nhầm 1/(n₁ + n₂) thay vì (1/n₁ + 1/n₂).</strong> Xem kỹ hai lỗi mất điểm oan này: (1) Mẫu 1 có p̂₁ = 0.45 trên n₁ = 120, mẫu 2 có p̂₂ = 0.25 trên n₂ = 480 ⇒ trung bình cộng ngây thơ ra 0.35, trong khi p̂ gộp đúng là (54 + 120)/600 = <strong>0.29</strong> — kéo sát về 0.25 vì mẫu 2 to gấp 4 lần mẫu 1! (2) Trong dấu căn bắt buộc là <strong>(1/n₁ + 1/n₂)</strong>, TUYỆT ĐỐI KHÔNG phải 1/(n₁ + n₂). Với n₁ = n₂ = 500, 1/500 + 1/500 = 0.004 lớn gấp BỐN lần 1/1000 = 0.001 — bấm nhầm 1/(n₁ + n₂) làm z₀ phình gấp đôi và bác bỏ H₀ oan!</p></div>

<h3>2. Khoảng tin cậy cho p₁ − p₂ (KHÔNG gộp) — và cái bẫy số 1 dùng nhầm SE</h3>
<p>Bây giờ chuyển từ kiểm định sang dựng <strong>khoảng tin cậy (confidence interval — CI)</strong> mức 100(1 − α)% cho hiệu thật p₁ − p₂. Đây chính là điểm tinh tế nổi tiếng nhất của Montgomery mục 10.6: <strong>khoảng tin cậy KHÔNG dùng p̂ gộp</strong>, mà dùng sai số chuẩn tách riêng (unpooled standard error):</p>
<div class="formula"><span class="lbl">Khoảng tin cậy 100(1 − α)% cho p₁ − p₂ (Montgomery, mục 10.6 — KHÔNG gộp)</span>SE<sub>unpooled</sub> = √( p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ )<br>KTC hai phía: (p̂₁ − p̂₂) ± z<sub>α/2</sub> · √( p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ )<br>Cận dưới một phía: p₁ − p₂ ≥ (p̂₁ − p̂₂) − z<sub>α</sub> · SE<sub>unpooled</sub><br>Cận trên một phía: p₁ − p₂ ≤ (p̂₁ − p̂₂) + z<sub>α</sub> · SE<sub>unpooled</sub><br>Độ rộng KTC hai phía: W = Cận trên − Cận dưới = 2 · z<sub>α/2</sub> · SE<sub>unpooled</sub></div>
<ul>
<li><strong>Điều kiện mẫu lớn cho KTC:</strong> hai mẫu độc lập và mỗi mẫu có ít nhất 5 thành công và 5 thất bại: <strong>X₁ ≥ 5, n₁ − X₁ ≥ 5, X₂ ≥ 5, n₂ − X₂ ≥ 5</strong> (tương đương n₁p̂₁, n₁(1 − p̂₁), n₂p̂₂, n₂(1 − p̂₂) đều ≥ 5).</li>
<li><strong>Vì sao KTC lại KHÔNG gộp?</strong> Hãy hỏi mỗi phương pháp đang trả lời câu hỏi gì — y hệt nguyên tắc cốt lõi bạn đã gặp ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-5-kiem-dinh-ty-le">bài 8.5</a> (kiểm định 1 tỷ lệ dùng p₀ ở mẫu số, còn KTC dùng p̂):
  <ul>
    <li><strong>Kiểm định</strong> giả định H₀ (p₁ = p₂) là ĐÚNG ⇒ chỉ có một tham số p chung ⇒ <strong>gộp</strong> thành p̂.</li>
    <li><strong>Khoảng tin cậy</strong> KHÔNG hề giả định p₁ = p₂! Trong thực tế p₁ và p₂ có thể cách nhau một trời một vực (ví dụ p₁ = 0.50 còn p₂ = 0.05). Nếu bạn gộp bừa chúng vào KTC khi n₁ = 60 và n₂ = 600, mẫu lớn kéo p̂ tụt xuống gần 0.09, làm ước lượng phương sai của mẫu 1 bị bóp méo thê thảm đến mức "KTC 95%" thực tế chỉ bao phủ đúng hiệu thật khoảng <strong>76% số lần</strong> (chương trình Python ở mục 🐍 sẽ chứng minh tận mắt!).</li>
  </ul>
</li>
</ul>
<p>Bảng đặt cạnh nhau — hiểu đúng bản chất một lần là hết cảnh học vẹt:</p>
<table>
<thead><tr><th>Tiêu chí</th><th>Kiểm định giả thuyết H₀: p₁ = p₂</th><th>Khoảng tin cậy cho p₁ − p₂</th></tr></thead>
<tbody>
<tr><td>Có giả định p₁ = p₂ không?</td><td><strong>CÓ</strong> (đó chính là H₀)</td><td><strong>KHÔNG</strong> (p₁, p₂ có thể rất khác nhau)</td></tr>
<tr><td>Sai số chuẩn (SE)</td><td><strong>Gộp (pooled):</strong> √( p̂(1 − p̂)·(1/n₁ + 1/n₂) )</td><td><strong>Không gộp (unpooled):</strong> √( p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ )</td></tr>
<tr><td>Kiểm điều kiện mẫu lớn</td><td>n₁p̂, n₁(1 − p̂), n₂p̂, n₂(1 − p̂) ≥ 5</td><td>X₁, n₁ − X₁, X₂, n₂ − X₂ ≥ 5</td></tr>
<tr><td>Câu hỏi đang trả lời</td><td>"Nếu p₁ = p₂, chênh lệch này có quá bất thường không?"</td><td>"Những giá trị nào của p₁ − p₂ là hợp lý với dữ liệu?"</td></tr>
</tbody>
</table>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Đọc đề</span><span class="lz-v">Đề hỏi <strong>thống kê kiểm định z₀ / P-value</strong> cho H₀: p₁ = p₂, HAY hỏi <strong>khoảng tin cậy / độ rộng W</strong> cho p₁ − p₂?</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Chọn SE</span><span class="lz-v">Kiểm định H₀: p₁ = p₂ ⇒ tính p̂ gộp = (X₁ + X₂)/(n₁ + n₂) ⇒ dùng <strong>SE<sub>pooled</sub></strong>. Lập KTC ⇒ giữ riêng p̂₁, p̂₂ ⇒ dùng <strong>SE<sub>unpooled</sub></strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Chọn z</span><span class="lz-v">Hai phía (KTC hai phía hoặc H₁: p₁ ≠ p₂) ⇒ chia đôi α ⇒ <strong>z<sub>α/2</sub></strong>. Một phía (cận một phía hoặc H₁: p₁ &gt; p₂ / p₁ &lt; p₂) ⇒ <strong>z<sub>α</sub></strong>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Đọc kết luận</span><span class="lz-v">Tách rõ ý nghĩa thống kê (P ≤ α / 0 ngoài KTC) với ý nghĩa thực tế (KTC có vượt ngưỡng kinh doanh / kỹ thuật hay không?).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng rằng kiểm định z gộp và KTC 95% không gộp LUÔN phải đồng ý 100% với nhau!</strong> Ở hai trung bình biết σ (bài 9.4) hoặc t gộp (bài 9.5), kiểm định và KTC hai phía dùng CÙNG MỘT công thức SE, nên "bác bỏ H₀ ở α = 0.05" tương đương tuyệt đối với "0 nằm ngoài KTC 95%". Còn với <strong>hai tỷ lệ</strong>, SE<sub>pooled</sub> và SE<sub>unpooled</sub> hơi khác nhau một chút! Phần lớn thời gian hai bên vẫn khớp nhau — <em>trừ</em> những ca nằm sát ranh giới α = 0.05 (nhất là khi n₁ ≠ n₂). Ở mục 🐍 bên dưới, với X₁ = 16/50 và X₂ = 58/300, kiểm định gộp cho z₀ = 2.0308 (P = 0.0423 ⇒ bác bỏ H₀), nhưng KTC 95% không gộp lại là (−0.0101, 0.2635) (vừa chạm chứa 0!). Khi hai bên lệch nhẹ ở biên, <strong>kiểm định z gộp mới là câu trả lời cho giả thuyết H₀: p₁ = p₂</strong>, còn KTC không gộp ước lượng dải giá trị hợp lý của p₁ − p₂.</p></div>

<h3>3. Đọc kết luận: "có ý nghĩa thống kê" vs. "có ý nghĩa thực tế"</h3>
<p>Đây là chỗ mà sinh viên chỉ học thuộc công thức rất dễ "ngã ngựa" khi đi OJT, bảo vệ Computer Project, hay gặp câu hỏi khái niệm trong FE. Nhìn lại tử và mẫu của z₀:</p>
<p><strong>z₀ = (p̂₁ − p̂₂) / SE<sub>pooled</sub></strong>. Để ý rằng SE<sub>pooled</sub> co nhỏ theo tỉ lệ 1/√n. Nghĩa là chỉ cần bạn gom mẫu đủ khổng lồ (ví dụ 100,000 người dùng mỗi nhóm trên một sàn thương mại điện tử), SE bé xíu (~0.00135). Lúc đó một mức tăng bé tí +0.35 điểm phần trăm (từ 10.00% lên 10.35%) cũng cho ra z₀ = 2.59 và P = 0.0096 &lt; 0.01!</p>
<p>Hãy tách rạch ròi hai khái niệm này:</p>
<ul>
<li><strong>Có ý nghĩa thống kê (statistically significant, P ≤ α):</strong> chỉ nói đúng một điều: "chênh lệch p̂₁ − p̂₂ quan sát được khó có thể chỉ là nhiễu ngẫu nhiên nếu p₁ = p₂". Nó <strong>KHÔNG</strong> hề nói chênh lệch đó lớn, sinh lời, hay đáng để bỏ công làm!</li>
<li><strong>Có ý nghĩa thực tế (practically significant):</strong> nghĩa là <em>độ lớn thật</em> của p₁ − p₂ đủ lớn để mang lại giá trị sau khi trừ chi phí kỹ thuật, rủi ro và công bảo trì. Muốn đánh giá ý nghĩa thực tế, bạn BẮT BUỘC phải nhìn vào <strong>khoảng tin cậy của p₁ − p₂</strong> rồi so với ngưỡng nghiệp vụ (chẳng hạn ngưỡng tác động tối thiểu — Minimum Detectable Effect, MDE).</li>
</ul>
<p><strong>Liên tưởng đời thường.</strong> Giả sử quán cà phê dưới chân ký túc xá FPTU thử máy pha espresso mới giá 120 triệu đồng. Sau 100,000 ly mỗi máy, tỉ lệ khách hài lòng tăng từ 80.00% lên 80.50% (z₀ ≈ 2.81, P ≈ 0.0050 — có ý nghĩa thống kê!). Liệu chủ quán có bỏ 120 triệu để thêm đúng 5 khách hài lòng trên mỗi 1,000 ly không? Chắc chắn không! Khác biệt "có thật về mặt thống kê" không đồng nghĩa "đáng tiền về mặt thực tế".</p>
<table>
<thead><tr><th></th><th>Có ý nghĩa thực tế (đủ lớn để đáng làm)</th><th>KHÔNG có ý nghĩa thực tế (quá nhỏ)</th></tr></thead>
<tbody>
<tr><td><strong>Có ý nghĩa thống kê (P ≤ α)</strong></td><td><strong>Thắng trọn vẹn:</strong> hiệu ứng có thật VÀ đủ lớn để xứng đáng triển khai / đổi quy trình.</td><td><strong>"Bẫy mẫu siêu lớn":</strong> hiệu ứng khác 0 thật, nhưng quá bé so với chi phí (vd Ví dụ 4A: +0.35 điểm % với n = 100,000). Đừng deploy mù quáng!</td></tr>
<tr><td><strong>KHÔNG có ý nghĩa thống kê (P &gt; α)</strong></td><td><strong>Thử nghiệm thiếu lực (underpowered):</strong> ước lượng điểm rất hứa hẹn (vd Ví dụ 4B: +5.0 điểm % với n = 200), nhưng KTC quá rộng vẫn cắt qua 0. Hãy tăng cỡ mẫu chạy tiếp!</td><td><strong>Bỏ thẳng:</strong> chênh lệch nhỏ xíu VÀ không phân biệt được với nhiễu. Không triển khai.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Góc kẻ xấu / lạm dụng số liệu — "nhìn trộm kết quả" (peeking) và giấu hiệu ứng tí hon sau chữ "p &lt; 0.001!".</strong> Hai chiêu lạm dụng kiểm định hai tỷ lệ hay gặp nhất khi đi làm: (1) <strong>Nhìn trộm hằng ngày (peeking / optional stopping):</strong> sáng nào cũng bấm chạy z-test trong suốt thời gian A/B test, hễ thấy ngày nào P tụt xuống dưới 0.05 là dừng ngay tuyên bố thắng. Ngay cả khi bản B giống HỆT bản A (A/A test!), việc nhìn trộm liên tiếp 10 ngày đẩy tỉ lệ báo động giả từ 5% vọt lên gần <strong>18%</strong> (Python chứng minh ngay ở mục "Ở công ty làm thế nào"!). (2) <strong>Thổi phồng marketing:</strong> quảng cáo "cải thiện có ý nghĩa thống kê với p &lt; 0.001!" trên 500,000 lượt xem nhưng giấu nhẹm việc tỉ lệ click chỉ nhích thêm +0.12 điểm %. Cách tự vệ: LUÔN chốt cỡ mẫu n <em>trước</em> khi chạy thí nghiệm, và LUÔN đòi xem <strong>khoảng tin cậy 95%</strong> — đừng bao giờ tin một con số P-value đứng trơ trọi!</p></div>

<h3>✍ Ví dụ tính tay</h3>
<p>Bạn hãy tự bấm máy tính tay cả 4 ví dụ trên giấy trước khi xem khối Python kiểm lại ngay bên dưới. Độ khó tăng dần từ tỉ lệ lỗi hai ca sản xuất (Ví dụ 1), A/B test tỉ lệ chuyển đổi với cận một phía (Ví dụ 2), đề kiểu FE cho sẵn phần trăm + hỏi độ rộng KTC (Ví dụ 3), đến cặp ví dụ đối chiếu ý nghĩa thống kê vs ý nghĩa thực tế (Ví dụ 4).</p>

<h4>Ví dụ 1 (Tỉ lệ lỗi hai ca sản xuất — kiểm định z gộp hai phía + KTC 95% không gộp)</h4>
<p><strong>Đề bài.</strong> Một nhà máy điện tử kiểm tra mối hàn bo mạch ở hai ca sản xuất. Chọn ngẫu nhiên n₁ = 400 bo từ Ca sáng (Ca 1) thấy X₁ = 28 bo lỗi. Chọn độc lập n₂ = 300 bo từ Ca đêm (Ca 2) thấy X₂ = 36 bo lỗi. Ở mức ý nghĩa α = 0.05: (a) kiểm định xem hai ca có tỉ lệ lỗi khác nhau hay không (H₀: p₁ = p₂ vs. H₁: p₁ ≠ p₂) theo quy trình 7 bước Montgomery, và (b) lập khoảng tin cậy 95% hai phía cho p₁ − p₂.</p>
<ul>
<li><strong>Nhận diện dạng:</strong> hai mẫu độc lập cho số đếm lỗi X₁, X₂ trên n₁, n₂ ⇒ hai tỷ lệ (Montgomery 10.6). "khác nhau" ⇒ hai phía (α/2 = 0.025, z<sub>0.025</sub> = 1.96).</li>
<li><strong>Bước 1 — Tỷ lệ mẫu và tỷ lệ gộp p̂:</strong><br>
p̂₁ = 28 / 400 = <strong>0.0700</strong>; &nbsp; p̂₂ = 36 / 300 = <strong>0.1200</strong>.<br>
Hiệu: p̂₁ − p̂₂ = 0.0700 − 0.1200 = <strong>−0.0500</strong>.<br>
Tỷ lệ gộp p̂ = (X₁ + X₂) / (n₁ + n₂) = (28 + 36) / (400 + 300) = 64 / 700 ≈ <strong>0.0914</strong>.<br>
<em>Tự kiểm nhanh:</em> 0.0914 nằm giữa 0.0700 và 0.1200, hơi nghiêng về 0.0700 vì n₁ = 400 &gt; n₂ = 300 (nếu bấm nhầm trung bình cộng sẽ ra 0.0950!).</li>
<li><strong>Bước 2 — Kiểm điều kiện mẫu lớn dưới H₀:</strong><br>
n₁p̂ = 400(0.09143) = 36.57; &nbsp; n₁(1 − p̂) = 363.43; &nbsp; n₂p̂ = 27.43; &nbsp; n₂(1 − p̂) = 272.57. Cả bốn số đều ≥ 5 ✓.</li>
<li><strong>Bước 3 — Tính SE<sub>pooled</sub> và thống kê kiểm định z₀ (Câu a):</strong><br>
1/n₁ + 1/n₂ = 1/400 + 1/300 = 0.0025 + 0.003333 = 0.005833.<br>
SE<sub>pooled</sub> = √( 0.091429 · 0.908571 · 0.005833 ) = √(0.00048457) ≈ <strong>0.0220</strong>.<br>
z₀ = (0.0700 − 0.1200) / 0.022013 ≈ <strong>−2.2714</strong>.<br>
<em>Kết luận:</em> |z₀| = 2.2714 &gt; z<sub>0.025</sub> = 1.9600 (và P-value = 2 · [1 − Φ(2.2714)] ≈ <strong>0.0231</strong> ≤ 0.05) ⇒ <strong>Bác bỏ H₀</strong>. Có đủ bằng chứng ở mức α = 0.05 để kết luận tỉ lệ lỗi của hai ca khác nhau (ca đêm có tỉ lệ lỗi cao hơn rõ rệt).<br>
<em>Để ý cái bẫy:</em> nếu dùng nhầm SE<sub>unpooled</sub> = 0.0227 vào kiểm định, z bị tụt xuống −2.2038 — sai công thức!</li>
<li><strong>Bước 4 — Lập KTC 95% hai phía bằng SE KHÔNG gộp (Câu b):</strong><br>
Kiểm số đếm KTC: 28, 372, 36, 264 đều ≥ 5 ✓.<br>
SE<sub>unpooled</sub> = √( 0.07·0.93/400 + 0.12·0.88/300 ) = √(0.00016275 + 0.00035200) = √(0.00051475) ≈ <strong>0.0227</strong>.<br>
Biên sai số (margin of error): ME = 1.9600 · 0.022688 ≈ <strong>0.0445</strong>.<br>
KTC 95% = −0.0500 ± 0.0445 = <strong>(−0.0945, −0.0055)</strong>.<br>
<em>Kết luận bằng lời:</em> Ta tin cậy 95% rằng tỉ lệ lỗi của Ca sáng thấp hơn Ca đêm từ 0.55 đến 9.45 điểm phần trăm (khoảng không chứa 0, khớp hoàn toàn với câu a).</li>
</ul>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Vi du 1: Ti le loi cua hai ca san xuat (kiem dinh 2 phia + KTC 95%)
n1, x1 = 400, 28   # Ca sang (Ca 1)
n2, x2 = 300, 36   # Ca dem (Ca 2)
alpha = 0.05

p1 = x1 / n1
p2 = x2 / n2
diff = p1 - p2

# Ty le gop va SE gop (cho kiem dinh H0: p1 = p2)
p_hat = (x1 + x2) / (n1 + n2)
se_pooled = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
z0 = diff / se_pooled
z_crit = Z.inv_cdf(1 - alpha / 2)
p_val = 2 * (1 - Z.cdf(abs(z0)))

# SE khong gop (cho khoang tin cay 95% hai phia)
se_unpooled = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
me_exact = z_crit * se_unpooled
ci_exact = (diff - me_exact, diff + me_exact)
me_table = 1.96 * se_unpooled
ci_table = (diff - me_table, diff + me_table)

# So sanh voi hai bay hay mac
p_naive = (p1 + p2) / 2
z_wrong_unpooled = diff / se_unpooled

print(f"p1_hat = {p1:.4f}, p2_hat = {p2:.4f}, diff = {diff:.4f}")
print(f"Expected counts under H0: n1*p_hat = {n1*p_hat:.2f}, n1*(1-p_hat) = {n1*(1-p_hat):.2f}, n2*p_hat = {n2*p_hat:.2f}, n2*(1-p_hat) = {n2*(1-p_hat):.2f}")
print(f"p_hat (pooled) = {p_hat:.4f} (wrong naive avg = {p_naive:.4f})")
print(f"SE_pooled = {se_pooled:.4f}, z0 = {z0:.4f}, z_0.025 = {z_crit:.4f}, P-value = {p_val:.4f}")
print(f"SE_unpooled = {se_unpooled:.4f} (wrong z using unpooled SE = {z_wrong_unpooled:.4f})")
print(f"95% CI (Python z=1.9600) = ({ci_exact[0]:.4f}, {ci_exact[1]:.4f}), ME = {me_exact:.4f}")
print(f"95% CI (Table  z=1.96)   = ({ci_table[0]:.4f}, {ci_table[1]:.4f}), ME = {me_table:.4f}")</code></pre>
<div class="out">p1_hat = 0.0700, p2_hat = 0.1200, diff = -0.0500
Expected counts under H0: n1*p_hat = 36.57, n1*(1-p_hat) = 363.43, n2*p_hat = 27.43, n2*(1-p_hat) = 272.57
p_hat (pooled) = 0.0914 (wrong naive avg = 0.0950)
SE_pooled = 0.0220, z0 = -2.2714, z_0.025 = 1.9600, P-value = 0.0231
SE_unpooled = 0.0227 (wrong z using unpooled SE = -2.2038)
95% CI (Python z=1.9600) = (-0.0945, -0.0055), ME = 0.0445
95% CI (Table  z=1.96)   = (-0.0945, -0.0055), ME = 0.0445</div>

<h4>Ví dụ 2 (A/B test tỉ lệ chuyển đổi trên cuongthai.com — số giả định — kiểm định đuôi phải + cận dưới 95%)</h4>
<p><strong>Đề bài.</strong> Trên cuongthai.com (số giả định), bạn chạy A/B test trang giới thiệu khoá học. Khách truy cập được chia ngẫu nhiên 50/50: trong n₁ = 600 khách xem Bản B (bố cục mới, Nhóm 1) có X₁ = 108 người bấm "Học thử miễn phí"; trong n₂ = 600 khách xem Bản A (bố cục cũ, Nhóm 2) có X₂ = 84 người bấm. Ở mức α = 0.05: (a) kiểm định xem Bản B có tỉ lệ chuyển đổi <strong>cao hơn</strong> Bản A hay không (H₀: p₁ = p₂ vs. H₁: p₁ &gt; p₂), và (b) tính cận dưới tin cậy (lower confidence bound) 95% một phía cho p₁ − p₂.</p>
<ul>
<li><strong>Nhận diện dạng:</strong> "cao hơn" (higher) ⇒ kiểm định <strong>một phía đuôi phải</strong> (H₁: p₁ &gt; p₂, α = 0.05 ⇒ dùng z<sub>0.05</sub> = 1.645, KHÔNG phải 1.96!).</li>
<li><strong>Bước 1 — Tỷ lệ mẫu &amp; p̂ gộp:</strong><br>
p̂₁ = 108 / 600 = <strong>0.1800</strong>; &nbsp; p̂₂ = 84 / 600 = <strong>0.1400</strong>; &nbsp; hiệu = <strong>0.0400</strong> (+4.00 điểm phần trăm).<br>
p̂ = (108 + 84) / (600 + 600) = 192 / 1200 = <strong>0.1600</strong> (vì n₁ = n₂ nên khớp đúng (0.18 + 0.14)/2).<br>
Kiểm điều kiện: 600(0.16) = 96 ≥ 5 và 600(0.84) = 504 ≥ 5 ✓.</li>
<li><strong>Bước 2 — SE<sub>pooled</sub>, z₀ và P-value một phía (Câu a):</strong><br>
SE<sub>pooled</sub> = √( 0.16 · 0.84 · (1/600 + 1/600) ) = √(0.000448) ≈ <strong>0.0212</strong>.<br>
z₀ = 0.0400 / 0.021166 ≈ <strong>1.8898</strong>.<br>
P-value (một phía đuôi phải) = 1 − Φ(1.8898) ≈ <strong>0.0294</strong> (tra bảng z làm tròn 2 chữ số tại z = 1.89 cũng ra 1 − 0.9706 = 0.0294 — khớp từng chữ số!).<br>
<em>Kết luận:</em> z₀ = 1.8898 &gt; z<sub>0.05</sub> = 1.6449 (và P = 0.0294 ≤ 0.05) ⇒ <strong>Bác bỏ H₀</strong>. Có đủ bằng chứng ở mức 5% rằng Bản B đạt tỉ lệ chuyển đổi cao hơn Bản A.</li>
<li><strong>Bước 3 — Cận dưới tin cậy 95% một phía bằng SE KHÔNG gộp (Câu b):</strong><br>
SE<sub>unpooled</sub> = √( 0.18·0.82/600 + 0.14·0.86/600 ) = √(0.0002460 + 0.0002007) = √(0.0004467) ≈ <strong>0.0211</strong>.<br>
Cận dưới 95% = 0.0400 − 1.645 · 0.021134 = 0.0400 − 0.0348 = <strong>0.0052</strong> (+0.52 điểm phần trăm).<br>
<em>Kết luận bằng lời:</em> Ta tin cậy 95% rằng Bản B vượt Bản A ít nhất +0.52 điểm phần trăm (p₁ − p₂ ≥ 0.0052). Nếu team chỉ cần tăng ≥ +0.5% là đáng đổi giao diện thì chốt được; còn nếu cần tăng ≥ +3.0% thì cận dưới +0.52% vẫn chưa đảm bảo!</li>
</ul>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Vi du 2: A/B test ti le chuyen doi tren cuongthai.com (so gia dinh)
n1, x1 = 600, 108  # Ban B (nut moi, Nhom 1)
n2, x2 = 600, 84   # Ban A (nut cu, Nhom 2)
alpha = 0.05

p1 = x1 / n1
p2 = x2 / n2
diff = p1 - p2

# Kiem dinh duoi phai H0: p1 = p2 vs H1: p1 &gt; p2
p_hat = (x1 + x2) / (n1 + n2)
se_pooled = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
z0 = diff / se_pooled
z_crit = Z.inv_cdf(1 - alpha)
p_val = 1 - Z.cdf(z0)

# Can duoi tin cay 95% mot phia (dung SE khong gop)
se_unpooled = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
lcb_exact = diff - z_crit * se_unpooled
lcb_table = diff - 1.645 * se_unpooled

print(f"p1_hat = {p1:.4f}, p2_hat = {p2:.4f}, diff = {diff:.4f}")
print(f"p_hat (pooled) = {p_hat:.4f}, SE_pooled = {se_pooled:.4f}")
print(f"z0 = {z0:.4f}, z_0.05 = {z_crit:.4f}, P-value (one-sided) = {p_val:.4f}")
print(f"SE_unpooled = {se_unpooled:.4f}")
print(f"95% Lower Bound (Python z=1.6449) = {lcb_exact:.4f}")
print(f"95% Lower Bound (Table  z=1.645)  = {lcb_table:.4f}")</code></pre>
<div class="out">p1_hat = 0.1800, p2_hat = 0.1400, diff = 0.0400
p_hat (pooled) = 0.1600, SE_pooled = 0.0212
z0 = 1.8898, z_0.05 = 1.6449, P-value (one-sided) = 0.0294
SE_unpooled = 0.0211
95% Lower Bound (Python z=1.6449) = 0.0052
95% Lower Bound (Table  z=1.645)  = 0.0052</div>

<h4>Ví dụ 3 (Kiểu đề FE cho thẳng phần trăm + KTC 90% &amp; độ rộng + bẫy SE gộp)</h4>
<p><strong>Đề bài.</strong> Khảo sát thói quen đi xe buýt trường ở hai cơ sở. Tại Cơ sở 1, 48% trong số n₁ = 150 sinh viên được hỏi đi xe buýt thường xuyên; tại Cơ sở 2, 24% trong số n₂ = 450 sinh viên được hỏi đi thường xuyên. Hãy lập <strong>khoảng tin cậy 90% hai phía</strong> cho p₁ − p₂ và tính <strong>độ rộng (width)</strong> của khoảng. Cho sẵn z<sub>0.05</sub> = 1.645 và z<sub>0.025</sub> = 1.96. (Đề thi cố tình in kèm z<sub>0.025</sub> = 1.96 làm nhiễu!)</p>
<ul>
<li><strong>Nhận diện dạng:</strong> cho sẵn phần trăm (giống đề FE thật!), "KTC 90% hai phía" ⇒ α = 0.10 ⇒ α/2 = 0.05 ⇒ chọn <strong>z<sub>0.05</sub> = 1.645</strong> (bỏ qua 1.96!). Lập KTC ⇒ dùng <strong>SE KHÔNG gộp</strong>.</li>
<li><strong>Bước 1 — Đổi phần trăm &amp; kiểm số đếm:</strong><br>
p̂₁ = 0.48 (X₁ = 150 · 0.48 = 72; n₁ − X₁ = 78 ≥ 5 ✓).<br>
p̂₂ = 0.24 (X₂ = 450 · 0.24 = 108; n₂ − X₂ = 342 ≥ 5 ✓).<br>
Ước lượng điểm: p̂₁ − p̂₂ = 0.48 − 0.24 = <strong>0.2400</strong>.</li>
<li><strong>Bước 2 — Tính SE<sub>unpooled</sub>:</strong><br>
SE<sub>unpooled</sub> = √( 0.48·0.52/150 + 0.24·0.76/450 ) = √(0.001664 + 0.00040533) = √(0.00206933) ≈ <strong>0.0455</strong>.</li>
<li><strong>Bước 3 — Tính KTC 90% và Độ rộng W:</strong><br>
Biên sai số (dùng z bảng 1.645): ME = 1.645 · 0.045490 ≈ <strong>0.0748</strong>.<br>
KTC 90% = 0.2400 ± 0.0748 = <strong>(0.1652, 0.3148)</strong>.<br>
Độ rộng W = 2 · ME = 2 · 1.645 · 0.045490 ≈ <strong>0.1497</strong> (dùng z Python 1.6449 ra <strong>0.1496</strong> — lệch 0.0001 do làm tròn bảng; khi đi thi luôn bấm đúng con số z đề in sẵn!).</li>
<li><strong>Nhìn hai cái bẫy lộ mặt:</strong> (1) Bấm nhầm nhiễu z = 1.96 (của 95%) ra (0.1508, 0.3292) — rộng quá mức! (2) Dùng nhầm p̂ gộp = 180/600 = 0.30 vào KTC ra SE<sub>pooled</sub> = 0.0432 và (0.1689, 0.3111) — bị HẸP GIẢ TẠO vì mẫu lớn (n₂ = 450, p̂₂ = 0.24) kéo p̂ tụt khỏi 0.48!</li>
</ul>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Vi du 3: Kieu de FE cho thang phan tram, KTC 90% va do rong (n1 != n2)
n1, p1 = 150, 0.48  # Co so 1 (48% cua 150 SV -&gt; X1 = 72)
n2, p2 = 450, 0.24  # Co so 2 (24% cua 450 SV -&gt; X2 = 108)
alpha = 0.10

diff = p1 - p2
se_unpooled = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)

z_exact = Z.inv_cdf(1 - alpha / 2)
z_table = 1.645

ci_exact = (diff - z_exact * se_unpooled, diff + z_exact * se_unpooled)
ci_table = (diff - z_table * se_unpooled, diff + z_table * se_unpooled)
w_exact = 2 * z_exact * se_unpooled
w_table = 2 * z_table * se_unpooled

# Hai bay nhieu: (1) dung nham z_0.025 = 1.96 (95%), (2) dung nham SE gop trong KTC
p_hat = (n1 * p1 + n2 * p2) / (n1 + n2)
se_pooled = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
ci_wrong_z = (diff - 1.96 * se_unpooled, diff + 1.96 * se_unpooled)
ci_wrong_pooled = (diff - z_table * se_pooled, diff + z_table * se_pooled)

print(f"X1 = {int(round(n1*p1))}, X2 = {int(round(n2*p2))}, diff = {diff:.4f}")
print(f"SE_unpooled = {se_unpooled:.4f}")
print(f"90% CI (Table  z=1.645)  = ({ci_table[0]:.4f}, {ci_table[1]:.4f}), Width = {w_table:.4f}")
print(f"90% CI (Python z=1.6449) = ({ci_exact[0]:.4f}, {ci_exact[1]:.4f}), Width = {w_exact:.4f}")
print(f"Trap 1 (wrong z=1.96)    = ({ci_wrong_z[0]:.4f}, {ci_wrong_z[1]:.4f})")
print(f"Trap 2 (wrong pooled SE={se_pooled:.4f}, p_hat={p_hat:.4f}) = ({ci_wrong_pooled[0]:.4f}, {ci_wrong_pooled[1]:.4f})")</code></pre>
<div class="out">X1 = 72, X2 = 108, diff = 0.2400
SE_unpooled = 0.0455
90% CI (Table  z=1.645)  = (0.1652, 0.3148), Width = 0.1497
90% CI (Python z=1.6449) = (0.1652, 0.3148), Width = 0.1496
Trap 1 (wrong z=1.96)    = (0.1508, 0.3292)
Trap 2 (wrong pooled SE=0.0432, p_hat=0.3000) = (0.1689, 0.3111)</div>

<h4>Ví dụ 4 (Có ý nghĩa thống kê vs. Có ý nghĩa thực tế — hai ca A/B test trái ngược nhau)</h4>
<p><strong>Đề bài.</strong> Một nền tảng thương mại điện tử cần tỉ lệ hoàn tất đơn tăng ít nhất <strong>+2.00 điểm phần trăm (+0.0200)</strong> mới bõ công triển khai và bảo trì widget gợi ý nặng máy chủ. Hãy so sánh hai thí nghiệm A/B độc lập (kiểm định hai phía α = 0.05, số giả định):</p>
<ul>
<li><strong>Ca A (Lưu lượng khổng lồ):</strong> n₁ = 100,000, X₁ = 10,350 (p̂₁ = 10.35%) vs. n₂ = 100,000, X₂ = 10,000 (p̂₂ = 10.00%).
  <ul>
    <li>Hiệu = <strong>+0.0035</strong> (+0.35 điểm %); &nbsp; p̂ = 0.10175; &nbsp; SE<sub>pooled</sub> = √(0.10175·0.89825·2/100000) = <strong>0.00135</strong>.</li>
    <li>z₀ = 0.0035 / 0.001352 = <strong>2.5887</strong>; &nbsp; P-value = <strong>0.0096</strong> (&lt; 0.01!).</li>
    <li>KTC 95% = <strong>(+0.0009, +0.0061)</strong>, tức <strong>(+0.09 điểm %, +0.61 điểm %)</strong>.</li>
    <li><em>Phán quyết:</em> <strong>Có ý nghĩa thống kê</strong> ngay cả ở mức α = 0.01, nhưng <strong>KHÔNG có ý nghĩa thực tế</strong> — ngay cả cận trên lạc quan nhất của KTC (+0.61 điểm %) vẫn chưa bằng 1/3 ngưỡng +2.00 điểm %! Không deploy.</li>
  </ul>
</li>
<li><strong>Ca B (Thử nghiệm nhỏ — pilot):</strong> n₁ = 200, X₁ = 30 (p̂₁ = 15.00%) vs. n₂ = 200, X₂ = 20 (p̂₂ = 10.00%).
  <ul>
    <li>Hiệu = <strong>+0.0500</strong> (+5.00 điểm %); &nbsp; p̂ = 0.12500; &nbsp; SE<sub>pooled</sub> = √(0.125·0.875·2/200) = <strong>0.03307</strong>.</li>
    <li>z₀ = 0.0500 / 0.033072 = <strong>1.5119</strong>; &nbsp; P-value = <strong>0.1306</strong> (&gt; 0.05).</li>
    <li>KTC 95% = <strong>(−0.0146, +0.1146)</strong>, tức <strong>(−1.46 điểm %, +11.46 điểm %)</strong>.</li>
    <li><em>Phán quyết:</em> <strong>Chưa có ý nghĩa thống kê</strong> (0 còn nằm trong KTC), nhưng ước lượng điểm (+5.00 điểm %) và cận trên (+11.46 điểm %) cực kỳ hấp dẫn! Đừng vội kết luận "vô tác dụng" — hãy tăng cỡ mẫu chạy tiếp để có đủ lực kiểm định.</li>
  </ul>
</li>
</ul>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

def analyze(label, x1, n1, x2, n2, alpha=0.05):
    p1, p2 = x1 / n1, x2 / n2
    diff = p1 - p2
    p_hat = (x1 + x2) / (n1 + n2)
    se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
    z0 = diff / se_p
    p_val = 2 * (1 - Z.cdf(abs(z0)))
    se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    zc = Z.inv_cdf(1 - alpha / 2)
    ci = (diff - zc * se_u, diff + zc * se_u)
    print(f"=== {label} ===")
    print(f"p1_hat = {p1:.4f} ({x1}/{n1}), p2_hat = {p2:.4f} ({x2}/{n2}), diff = {diff:+.4f} ({diff*100:+.2f} pp)")
    print(f"p_hat = {p_hat:.5f}, SE_pooled = {se_p:.5f}, z0 = {z0:.4f}, P-value = {p_val:.4f}")
    print(f"95% CI = ({ci[0]:+.4f}, {ci[1]:+.4f}) -&gt; ({ci[0]*100:+.2f} pp, {ci[1]*100:+.2f} pp)")

# Ca A: Mau khong lo, tang ti hon +0.35 pp -&gt; co y nghia thong ke, khong co y nghia thuc te
analyze("Case A: Huge traffic (n1 = n2 = 100000)", 10350, 100000, 10000, 100000)

# Ca B: Mau nho, tang manh +5.00 pp -&gt; hua hen thuc te nhung chua du y nghia thong ke
analyze("Case B: Small pilot (n1 = n2 = 200)", 30, 200, 20, 200)</code></pre>
<div class="out">=== Case A: Huge traffic (n1 = n2 = 100000) ===
p1_hat = 0.1035 (10350/100000), p2_hat = 0.1000 (10000/100000), diff = +0.0035 (+0.35 pp)
p_hat = 0.10175, SE_pooled = 0.00135, z0 = 2.5887, P-value = 0.0096
95% CI = (+0.0009, +0.0061) -&gt; (+0.09 pp, +0.61 pp)
=== Case B: Small pilot (n1 = n2 = 200) ===
p1_hat = 0.1500 (30/200), p2_hat = 0.1000 (20/200), diff = +0.0500 (+5.00 pp)
p_hat = 0.12500, SE_pooled = 0.03307, z0 = 1.5119, P-value = 0.1306
95% CI = (-0.0146, +0.1146) -&gt; (-1.46 pp, +11.46 pp)</div>

<h3>🐍 Kiểm bằng Python</h3>
<p>Lưu đoạn mã dưới đây thành tệp <code>hai_ty_le_lab.py</code> rồi chạy bằng <code>python3 hai_ty_le_lab.py</code> (Mac/Linux) hoặc <code>py hai_ty_le_lab.py</code> (Windows) — hoàn toàn bằng thư viện chuẩn Python 3, không cần cài thêm gì! Bạn sẽ thấy tận mắt 4 thí nghiệm đắt giá:</p>
<ol>
<li><strong>Chứng minh bằng Monte Carlo (4,000 lượt):</strong> Khi H₀ đúng, kiểm định z gộp giữ mức báo động giả α ≈ 0.05. Khi H₁ đúng với n lệch và p₁, p₂ cách xa (0.50 trên n₁ = 60 vs. 0.05 trên n₂ = 600), KTC 95% <strong>không gộp</strong> đạt độ phủ ~94.3%, còn dùng nhầm <strong>SE gộp</strong> vào KTC làm độ phủ sụp xuống chỉ còn <strong>76.4%</strong>!</li>
<li><strong>Ca ranh giới bất đồng:</strong> Với X₁ = 16/50 và X₂ = 58/300, kiểm định gộp bác bỏ H₀ (z₀ = 2.0308, P = 0.0423), trong khi KTC 95% không gộp (−0.0101, 0.2635) vẫn chứa 0!</li>
<li><strong>Biểu đồ ASCII cho P-value:</strong> Nhìn cùng một chênh lệch tí hon +0.35 điểm % đổi từ P = 0.7143 (nhiễu) sang P = 0.0003 ("rất có ý nghĩa!") chỉ bằng cách kéo n từ 2,000 lên 200,000.</li>
<li><strong>Kiểm tra nâng cao:</strong> z₀² của kiểm định z gộp hai phía bằng khít thống kê khi-bình phương Pearson χ² của bảng 2×2 tới 10<sup>−15</sup>!</li>
</ol>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()

def two_prop_test(x1, n1, x2, n2, alt="two-sided"):
    p1, p2 = x1 / n1, x2 / n2
    p_hat = (x1 + x2) / (n1 + n2)
    se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
    z0 = (p1 - p2) / se_p
    if alt == "two-sided":
        pval = 2 * (1 - Z.cdf(abs(z0)))
    elif alt == "greater":
        pval = 1 - Z.cdf(z0)
    else:
        pval = Z.cdf(z0)
    return p_hat, se_p, z0, pval

def two_prop_ci(x1, n1, x2, n2, alpha=0.05):
    p1, p2 = x1 / n1, x2 / n2
    se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    zc = Z.inv_cdf(1 - alpha / 2)
    return (p1 - p2 - zc * se_u, p1 - p2 + zc * se_u), se_u

def sim_binom(n, p):
    return sum(1 for _ in range(n) if random.random() &lt; p)

# 1) Monte Carlo: sai lam loai I duoi H0 va do phu KTC (khong gop vs nham gop)
random.seed(291)
trials = 4000
zc = Z.inv_cdf(0.975)

# Phan 1A: H0 dung (p1 = p2 = 0.25, n1 = 80, n2 = 200)
false_pos = 0
for _ in range(trials):
    x1 = sim_binom(80, 0.25)
    x2 = sim_binom(200, 0.25)
    _, _, z0, _ = two_prop_test(x1, 80, x2, 200)
    if abs(z0) &gt; zc:
        false_pos += 1

# Phan 1B: H1 dung (p1 = 0.50, n1 = 60 vs p2 = 0.05, n2 = 600 -&gt; hieu that = 0.45)
cov_unpooled = 0
cov_wrong_pooled = 0
true_diff = 0.50 - 0.05
for _ in range(trials):
    x1 = sim_binom(60, 0.50)
    x2 = sim_binom(600, 0.05)
    p1, p2 = x1 / 60, x2 / 600
    diff = p1 - p2
    se_u = math.sqrt(p1 * (1 - p1) / 60 + p2 * (1 - p2) / 600)
    p_hat = (x1 + x2) / 660
    se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / 60 + 1 / 600))
    if diff - zc * se_u &lt;= true_diff &lt;= diff + zc * se_u:
        cov_unpooled += 1
    if diff - zc * se_p &lt;= true_diff &lt;= diff + zc * se_p:
        cov_wrong_pooled += 1

print("=== 1) Monte Carlo (4000 trials, seed=291) ===")
print(f"H0 true (p1=p2=0.25, n1=80, n2=200): empirical alpha = {false_pos/trials:.4f} (target 0.0500)")
print(f"95% CI coverage (p1=0.50 n1=60 vs p2=0.05 n2=600):")
print(f"  Correct unpooled CI coverage = {cov_unpooled/trials:.4f} (target 0.9500)")
print(f"  WRONG   pooled   CI coverage = {cov_wrong_pooled/trials:.4f} (broken!)")

# 2) Ca ranh gioi: kiem dinh gop va KTC khong gop cho ket luan nguoc nhau
bx1, bn1, bx2, bn2 = 16, 50, 58, 300
bp_hat, bse_p, bz0, bpval = two_prop_test(bx1, bn1, bx2, bn2)
(blo, bhi), bse_u = two_prop_ci(bx1, bn1, bx2, bn2, alpha=0.05)
print("=== 2) Borderline disagreement (x1=16/50 vs x2=58/300) ===")
print(f"p1_hat = {bx1/bn1:.4f}, p2_hat = {bx2/bn2:.4f}, diff = {bx1/bn1 - bx2/bn2:.4f}")
print(f"Pooled test: SE_p = {bse_p:.4f}, z0 = {bz0:.4f}, P = {bpval:.4f} -&gt; {'REJECT H0' if bpval &lt;= 0.05 else 'FAIL TO REJECT'}")
print(f"Unpooled CI: SE_u = {bse_u:.4f}, 95% CI = ({blo:.4f}, {bhi:.4f}) -&gt; {'contains 0' if blo &lt;= 0 &lt;= bhi else 'excludes 0'}")

# 3) Cung muc tang ti hon +0.35 pp khi tang dan co mau n (bieu do ASCII)
print("=== 3) Same tiny +0.35 pp lift (10.35% vs 10.00%) as n grows ===")
for n in [2000, 10000, 40000, 80000, 100000, 200000]:
    x1 = round(0.1035 * n)
    x2 = round(0.1000 * n)
    _, _, z0, pv = two_prop_test(x1, n, x2, n)
    bar = "#" * max(1, round(pv * 30))
    sig = "SIG (p&lt;0.05)" if pv &lt; 0.05 else "not sig"
    print(f"n={n:6d} | z0={z0:5.2f} | P={pv:.4f} | {bar:&lt;30} {sig}")

# 4) Ngoai giao trinh: kiem tra dang thuc z0^2 == chi2 tren Vi du 1
_, _, z_ex1, _ = two_prop_test(28, 400, 36, 300)
obs = [[28, 372], [36, 264]]
row_tot = [400, 300]
col_tot = [64, 636]
N_tot = 700
chi2 = sum((obs[i][j] - row_tot[i] * col_tot[j] / N_tot)**2 / (row_tot[i] * col_tot[j] / N_tot)
           for i in range(2) for j in range(2))
print("=== 4) Beyond syllabus: z0^2 vs 2x2 Pearson chi-square ===")
print(f"Example 1: z0^2 = {z_ex1**2:.6f}, chi2 = {chi2:.6f}, diff = {abs(z_ex1**2 - chi2):.2e}")</code></pre>
<div class="out">=== 1) Monte Carlo (4000 trials, seed=291) ===
H0 true (p1=p2=0.25, n1=80, n2=200): empirical alpha = 0.0512 (target 0.0500)
95% CI coverage (p1=0.50 n1=60 vs p2=0.05 n2=600):
  Correct unpooled CI coverage = 0.9433 (target 0.9500)
  WRONG   pooled   CI coverage = 0.7638 (broken!)
=== 2) Borderline disagreement (x1=16/50 vs x2=58/300) ===
p1_hat = 0.3200, p2_hat = 0.1933, diff = 0.1267
Pooled test: SE_p = 0.0624, z0 = 2.0308, P = 0.0423 -&gt; REJECT H0
Unpooled CI: SE_u = 0.0698, 95% CI = (-0.0101, 0.2635) -&gt; contains 0
=== 3) Same tiny +0.35 pp lift (10.35% vs 10.00%) as n grows ===
n=  2000 | z0= 0.37 | P=0.7143 | #####################          not sig
n= 10000 | z0= 0.82 | P=0.4130 | ############                   not sig
n= 40000 | z0= 1.64 | P=0.1016 | ###                            not sig
n= 80000 | z0= 2.32 | P=0.0206 | #                              SIG (p&lt;0.05)
n=100000 | z0= 2.59 | P=0.0096 | #                              SIG (p&lt;0.05)
n=200000 | z0= 3.66 | P=0.0003 | #                              SIG (p&lt;0.05)
=== 4) Beyond syllabus: z0^2 vs 2x2 Pearson chi-square ===
Example 1: z0^2 = 5.159198, chi2 = 5.159198, diff = 1.78e-15</div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong đề Progress Test 3 và Final Exam thật của MAS291 (thường rơi vào quanh câu 46 đề FE), phần hai tỷ lệ lặp đi lặp lại 4 dạng chính: (1) tính thống kê kiểm định gộp z₀ từ X₁, n₁, X₂, n₂; (2) tính tỷ lệ gộp p̂ khi n₁ ≠ n₂; (3) lập KTC 90%, 95% hoặc 98% hai phía cho p₁ − p₂ từ số đếm hoặc phần trăm cho sẵn (luôn kèm giá trị z nhiễu cuối đề!); và (4) tính độ rộng W của KTC hoặc đọc kết luận ý nghĩa thống kê vs thực tế.</p>
<p>Luyện nhanh 5 câu trắc nghiệm chuẩn khuôn PT3/FE (số liệu mới, phương án nhiễu đúng lỗi sinh viên hay bấm nhầm — kiểm hết bằng Python ngay dưới):</p>
<ol>
<li><strong>Tính z₀ cho H₀: p₁ = p₂:</strong> Hai mẫu độc lập có n₁ = 500, X₁ = 360 và n₂ = 400, X₂ = 260. Tính thống kê kiểm định z₀ cho H₀: p₁ = p₂ đối lại H₁: p₁ ≠ p₂.<br>
A. −2.25 &nbsp;|&nbsp; B. <strong>2.25</strong> &nbsp;|&nbsp; C. 3.49 &nbsp;|&nbsp; D. 4.54<br>
<em>Lời giải:</em> <strong>B</strong>. p̂₁ = 0.72, p̂₂ = 0.65, p̂ = 620/900 ≈ 0.6889, SE<sub>p</sub> = √(0.6889·0.3111·(1/500 + 1/400)) ≈ 0.0311, z₀ = 0.07 / 0.03106 ≈ <strong>2.2540 → 2.25</strong>. <em>Vì sao nhiễu hấp dẫn mà sai:</em> A bị đảo dấu p̂₂ − p̂₁; C bỏ quên phương sai mẫu 2; D bấm nhầm 1/(n₁ + n₂) thay vì 1/n₁ + 1/n₂!</li>
<li><strong>Tính p̂ gộp khi n₁ ≠ n₂:</strong> Mẫu 1 (n₁ = 120) có 45% ủng hộ tính năng mới; Mẫu 2 (n₂ = 480) có 25% ủng hộ. Tỷ lệ gộp p̂ để kiểm định H₀: p₁ = p₂ bằng bao nhiêu?<br>
A. 0.3500 &nbsp;|&nbsp; B. 0.2000 &nbsp;|&nbsp; C. <strong>0.2900</strong> &nbsp;|&nbsp; D. 0.4100<br>
<em>Lời giải:</em> <strong>C</strong>. X₁ = 120·0.45 = 54, X₂ = 480·0.25 = 120 ⇒ p̂ = (54 + 120) / (120 + 480) = 174/600 = <strong>0.2900</strong>. <em>Vì sao nhiễu hấp dẫn mà sai:</em> A lấy trung bình cộng ngây thơ (0.45 + 0.25)/2; B lấy hiệu p̂₁ − p̂₂; D đổi nhầm trọng số n₁ và n₂.</li>
<li><strong>Lập KTC 90% hai phía có giá trị z nhiễu:</strong> Cụm server 1 bị 18 timeout trên n₁ = 200 request; Cụm 2 bị 10 timeout trên n₂ = 200 request. Lập KTC 90% hai phía cho p₁ − p₂. Cho z<sub>0.10</sub> = 1.28, z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96.<br>
A. (0.0074, 0.0726) &nbsp;|&nbsp; B. (−0.0099, 0.0899) &nbsp;|&nbsp; C. (−0.0818, 0.0018) &nbsp;|&nbsp; D. <strong>(−0.0018, 0.0818)</strong><br>
<em>Lời giải:</em> <strong>D</strong>. p̂₁ = 0.09, p̂₂ = 0.05, hiệu = 0.04, SE<sub>u</sub> = √(0.09·0.91/200 + 0.05·0.95/200) ≈ 0.02544. KTC 90% hai phía ⇒ α/2 = 0.05 ⇒ dùng z<sub>0.05</sub> = 1.645 ⇒ ME = 1.645·0.02544 ≈ 0.0418 ⇒ <strong>(−0.0018, 0.0818)</strong>. <em>Vì sao nhiễu hấp dẫn mà sai:</em> A quên chia đôi α = 0.10 (lấy z = 1.28 làm khoảng hẹp quá và loại nhầm số 0!); B vơ nhầm z = 1.96 (của 95%); C đảo dấu sang p̂₂ − p̂₁.</li>
<li><strong>Độ rộng KTC 98% hai phía:</strong> Trình duyệt 1 có tỉ lệ click 40% (n₁ = 250), Trình duyệt 2 có tỉ lệ click 30% (n₂ = 250). Tính <strong>độ rộng (width)</strong> của KTC 98% hai phía cho p₁ − p₂. Cho z<sub>0.02</sub> = 2.054, z<sub>0.01</sub> = 2.326.<br>
A. <strong>0.1974</strong> &nbsp;|&nbsp; B. 0.0987 &nbsp;|&nbsp; C. 0.1743 &nbsp;|&nbsp; D. 0.0871<br>
<em>Lời giải:</em> <strong>A</strong>. SE<sub>u</sub> = √(0.40·0.60/250 + 0.30·0.70/250) = √(0.0018) ≈ 0.04243. KTC 98% hai phía ⇒ α/2 = 0.01 ⇒ z<sub>0.01</sub> = 2.326 ⇒ W = 2 · 2.326 · 0.04243 ≈ <strong>0.1974</strong>. <em>Vì sao nhiễu hấp dẫn mà sai:</em> B quên nhân 2 (mới ra biên sai số E); C dùng nhầm z<sub>0.02</sub> thay vì z<sub>0.01</sub>; D dính CẢ HAI lỗi cùng lúc!</li>
<li><strong>Ý nghĩa thống kê vs. ý nghĩa thực tế:</strong> Một A/B test với n₁ = n₂ = 80,000 thu được p̂₁ = 12.40% vs. p̂₂ = 12.00% (z₀ = 2.4443, P hai phía = 0.0145, KTC 95% = (+0.0008, +0.0072)). Để bù chi phí vận hành, đội kỹ thuật cần tăng ít nhất +1.50 điểm phần trăm (+0.0150). Kết luận nào đúng nhất?<br>
A. Triển khai ngay vì P &lt; 0.05 chứng minh doanh thu tăng rất mạnh.<br>
B. Không có ý nghĩa thống kê vì +0.0040 nhỏ hơn +0.0150.<br>
C. <strong>Có ý nghĩa thống kê ở α = 0.05, nhưng KHÔNG có ý nghĩa thực tế vì toàn bộ KTC 95% (+0.08 điểm %, +0.72 điểm %) nằm dưới ngưỡng +1.50 điểm %.</strong><br>
D. Có xác suất 1.45% rằng H₀: p₁ = p₂ đúng.<br>
<em>Lời giải:</em> <strong>C</strong>. <em>Vì sao nhiễu hấp dẫn mà sai:</em> A nhầm P &lt; 0.05 với hiệu ứng lớn; B trộn lẫn ngưỡng thực tế với ý nghĩa thống kê; D là câu diễn giải sai kinh điển về P-value (bài 8.3).</li>
</ol>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Cau 1: Tinh z0 cho H0: p1 = p2 (n1=500, x1=360; n2=400, x2=260)
n1, x1, n2, x2 = 500, 360, 400, 260
p1, p2 = x1 / n1, x2 / n2
p_hat = (x1 + x2) / (n1 + n2)
se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
z0_q1 = (p1 - p2) / se_p
z_wrong_n_q1 = (p1 - p2) / math.sqrt(p_hat * (1 - p_hat) / (n1 + n2))
z_only_n1_q1 = (p1 - p2) / math.sqrt(p1 * (1 - p1) / n1)
print(f"Q1: p1={p1:.4f}, p2={p2:.4f}, p_hat={p_hat:.4f}, SE_p={se_p:.4f}, z0={z0_q1:.4f} (rounded: {z0_q1:.2f})")
print(f"    Decoys: -z0={-z0_q1:.2f}, wrong_1/(n1+n2)={z_wrong_n_q1:.2f}, only_n1={z_only_n1_q1:.2f}")

# Cau 2: Tinh p_hat gop khi n1 != n2 (n1=120, p1=0.45; n2=480, p2=0.25)
q2_n1, q2_p1, q2_n2, q2_p2 = 120, 0.45, 480, 0.25
q2_p_hat = (q2_n1 * q2_p1 + q2_n2 * q2_p2) / (q2_n1 + q2_n2)
q2_naive = (q2_p1 + q2_p2) / 2
q2_diff = q2_p1 - q2_p2
q2_swapped = (q2_n2 * q2_p1 + q2_n1 * q2_p2) / (q2_n1 + q2_n2)
print(f"Q2: p_hat={q2_p_hat:.4f} | Decoys: naive={q2_naive:.4f}, diff={q2_diff:.4f}, swapped={q2_swapped:.4f}")

# Cau 3: KTC 90% hai phia (n1=200, x1=18; n2=200, x2=10; z_0.10=1.28, z_0.05=1.645, z_0.025=1.96)
q3_n1, q3_x1, q3_n2, q3_x2 = 200, 18, 200, 10
q3_p1, q3_p2 = q3_x1 / q3_n1, q3_x2 / q3_n2
q3_diff = q3_p1 - q3_p2
q3_se = math.sqrt(q3_p1 * (1 - q3_p1) / q3_n1 + q3_p2 * (1 - q3_p2) / q3_n2)
q3_ci_ok = (q3_diff - 1.645 * q3_se, q3_diff + 1.645 * q3_se)
q3_ci_95 = (q3_diff - 1.96 * q3_se, q3_diff + 1.96 * q3_se)
q3_ci_z10 = (q3_diff - 1.28 * q3_se, q3_diff + 1.28 * q3_se)
q3_ci_swap = (-q3_ci_ok[1], -q3_ci_ok[0])
print(f"Q3: diff={q3_diff:.4f}, SE={q3_se:.4f}, 90% CI=({q3_ci_ok[0]:.4f}, {q3_ci_ok[1]:.4f})")
print(f"    Decoys: z=1.96 -&gt; ({q3_ci_95[0]:.4f}, {q3_ci_95[1]:.4f}); z=1.28 -&gt; ({q3_ci_z10[0]:.4f}, {q3_ci_z10[1]:.4f}); swap -&gt; ({q3_ci_swap[0]:.4f}, {q3_ci_swap[1]:.4f})")

# Cau 4: Do rong KTC 98% hai phia (n1=250, p1=0.40; n2=250, p2=0.30; z_0.02=2.054, z_0.01=2.326)
q4_n1, q4_p1, q4_n2, q4_p2 = 250, 0.40, 250, 0.30
q4_se = math.sqrt(q4_p1 * (1 - q4_p1) / q4_n1 + q4_p2 * (1 - q4_p2) / q4_n2)
q4_w_ok = 2 * 2.326 * q4_se
q4_me_only = 2.326 * q4_se
q4_w_z02 = 2 * 2.054 * q4_se
q4_me_z02 = 2.054 * q4_se
q4_w_py = 2 * Z.inv_cdf(0.99) * q4_se
print(f"Q4: SE={q4_se:.4f}, Width(table z=2.326)={q4_w_ok:.4f}, Width(Python)={q4_w_py:.4f}")
print(f"    Decoys: ME_only={q4_me_only:.4f}, W_z02={q4_w_z02:.4f}, ME_z02={q4_me_z02:.4f}")

# Cau 5: Y nghia thong ke vs Y nghia thuc te (n1=n2=80000, p1=0.1240, p2=0.1200)
q5_n, q5_x1, q5_x2 = 80000, 9920, 9600
q5_p1, q5_p2 = q5_x1 / q5_n, q5_x2 / q5_n
q5_diff = q5_p1 - q5_p2
q5_phat = (q5_x1 + q5_x2) / (2 * q5_n)
q5_se_p = math.sqrt(q5_phat * (1 - q5_phat) * (2 / q5_n))
q5_z0 = q5_diff / q5_se_p
q5_pval = 2 * (1 - Z.cdf(abs(q5_z0)))
q5_se_u = math.sqrt(q5_p1 * (1 - q5_p1) / q5_n + q5_p2 * (1 - q5_p2) / q5_n)
q5_ci = (q5_diff - 1.96 * q5_se_u, q5_diff + 1.96 * q5_se_u)
print(f"Q5: diff={q5_diff:.4f}, z0={q5_z0:.4f}, P={q5_pval:.4f}, 95% CI=({q5_ci[0]:.4f}, {q5_ci[1]:.4f})")</code></pre>
<div class="out">Q1: p1=0.7200, p2=0.6500, p_hat=0.6889, SE_p=0.0311, z0=2.2540 (rounded: 2.25)
    Decoys: -z0=-2.25, wrong_1/(n1+n2)=4.54, only_n1=3.49
Q2: p_hat=0.2900 | Decoys: naive=0.3500, diff=0.2000, swapped=0.4100
Q3: diff=0.0400, SE=0.0254, 90% CI=(-0.0018, 0.0818)
    Decoys: z=1.96 -&gt; (-0.0099, 0.0899); z=1.28 -&gt; (0.0074, 0.0726); swap -&gt; (-0.0818, 0.0018)
Q4: SE=0.0424, Width(table z=2.326)=0.1974, Width(Python)=0.1974
    Decoys: ME_only=0.0987, W_z02=0.1743, ME_z02=0.0871
Q5: diff=0.0040, z0=2.4443, P=0.0145, 95% CI=(0.0008, 0.0072)</div>
<p><strong>4 bước tự kiểm nhanh trước khi bấm sang câu sau:</strong> (1) Đã đổi cả hai tỷ lệ sang số thập phân trong [0, 1] chưa (đừng bấm 53 thay vì 0.53)? (2) Trung điểm của KTC có bằng đúng p̂₁ − p̂₂ không? (3) Dấu của z₀ có trùng dấu với p̂₁ − p̂₂ không? (4) Đã dùng <strong>z</strong> (không bao giờ dùng t!) và chia đôi α cho KTC hai phía chưa?</p>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các công ty làm sản phẩm phần mềm (và trên chính trang web của bạn như cuongthai.com), kiểm định z hai tỷ lệ là xương sống của hầu hết mọi <strong>A/B test trực tuyến</strong>: đổi chữ trên nút, sửa luồng onboarding, thử trang giá mới, kiểm tra tỉ lệ lỗi API 5xx khi release bản mới (canary). Một đội ngũ chuyên nghiệp KHÔNG bấm 1 phép z-test rồi ăn mừng ngay — họ đi theo quy trình 5 bước chặt chẽ:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chốt trước MDE, α và cỡ mẫu n</div><div class="lz-nsub">Trước khi bấm chạy, thống nhất ngưỡng tăng tối thiểu đáng làm (Minimum Detectable Effect, vd +1.5 điểm %) và khoá cỡ mẫu n để không ai dừng sớm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chia nhóm ngẫu nhiên &amp; ghi log SQL</div><div class="lz-nsub">Hash <code>user_id</code> chia nhóm A/B (trong middleware Node.js/Express), lưu sự kiện vào PostgreSQL; kiểm tra tỉ lệ chia 50/50 xem có bị lệch tỉ lệ mẫu (Sample Ratio Mismatch — SRM) không.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đo cả chỉ số chính lẫn chỉ số hàng rào</div><div class="lz-nsub">Chạy z-test gộp + KTC 95% không gộp cho cả chỉ số chính (tỉ lệ đăng ký) LẪN chỉ số hàng rào (guardrail — vd tỉ lệ lỗi API 5xx, tỉ lệ huỷ đăng ký).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chờ đủ n (không nhìn trộm!)</div><div class="lz-nsub">Chỉ đánh giá đúng một lần khi đủ cỡ mẫu kế hoạch (hoặc dùng kiểm định tuần tự chuyên dụng — xem Statistics &amp; Data Science 8.4).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ deploy khi đạt CẢ thống kê lẫn thực tế</div><div class="lz-nsub">Đảm bảo P ≤ α, guardrail không hỏng, và KTC cho thấy mức tăng xứng đáng với công bảo trì.</div></div></div>
</div>
<div class="note-ct"><strong>Công cụ đi làm &amp; học sâu hơn:</strong> Hằng ngày bạn gom <code>COUNT(*)</code> và <code>SUM(converted)</code> theo từng nhóm bằng SQL trên PostgreSQL, rồi phân tích bằng Python hoặc Excel (hàm <code>NORM.S.DIST</code> / <code>NORM.S.INV</code>). Sau này đi làm hoặc muốn học sâu mảng A/B test (SRM, nhìn trộm kết quả, hiệu ứng mới lạ, CUPED, tự dựng đường ống thí nghiệm), bạn học tiếp khoá <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">Statistics &amp; Data Science — Bài 8.2 (Thiết kế thí nghiệm)</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">Bài 8.3 (Các bẫy A/B test)</a>.</div>
<p>Dưới đây là báo cáo mô phỏng một đợt A/B test luồng onboarding trên cuongthai.com (số giả định), kèm mô phỏng 2,000 thí nghiệm A/A chứng minh việc "nhìn trộm hằng ngày" thổi phồng báo động giả từ ~5% lên gần <strong>18%</strong>:</p>
<pre><code class="language-python">import math
import random
from statistics import NormalDist

Z = NormalDist()

def eval_metric(name, x1, n1, x2, n2, alpha=0.05):
    p1, p2 = x1 / n1, x2 / n2
    diff = p1 - p2
    p_hat = (x1 + x2) / (n1 + n2)
    se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
    z0 = diff / se_p
    pval = 2 * (1 - Z.cdf(abs(z0)))
    se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    zc = Z.inv_cdf(1 - alpha / 2)
    ci = (diff - zc * se_u, diff + zc * se_u)
    print(f"[{name}] B={p1*100:.2f}% ({x1}/{n1}) vs A={p2*100:.2f}% ({x2}/{n2}) | diff={diff*100:+.2f} pp")
    print(f"  z0 = {z0:.4f}, two-sided P = {pval:.4f}, 95% CI = ({ci[0]*100:+.2f} pp, {ci[1]*100:+.2f} pp)")

# Bao cao A/B test tren cuongthai.com (so gia dinh): luong onboarding moi B vs cu A
print("=== Production A/B Report (cuongthai.com, assumed data) ===")
eval_metric("Primary: Course Enroll Rate", 342, 3000, 285, 3000)
eval_metric("Guardrail: API 5xx Error Rate", 24, 3000, 21, 3000)

# Mo phong bay nhin trom: kiem tra moi ngay trong 10 ngay (200 user/nhom/ngay) khi H0 dung
random.seed(42)
zc = Z.inv_cdf(0.975)
n_exps = 2000
peek_fp = 0
fixed_fp = 0
for _ in range(n_exps):
    c1 = c2 = 0
    peeking_hit = False
    for day in range(1, 11):
        c1 += sum(1 for _ in range(200) if random.random() &lt; 0.10)
        c2 += sum(1 for _ in range(200) if random.random() &lt; 0.10)
        n = day * 200
        ph = (c1 + c2) / (2 * n)
        se = math.sqrt(ph * (1 - ph) * (2 / n))
        z = (c1 / n - c2 / n) / se
        if abs(z) &gt; zc:
            peeking_hit = True
    if peeking_hit:
        peek_fp += 1
    if abs(z) &gt; zc:
        fixed_fp += 1

print("=== Peeking Trap (2000 A/A tests, true p1 = p2 = 0.10) ===")
print(f"Check ONCE at Day 10:   false-positive rate = {fixed_fp/n_exps:.4f} (target 0.0500)")
print(f"Peek DAILY Days 1..10:  false-positive rate = {peek_fp/n_exps:.4f} (inflated!)")</code></pre>
<div class="out">=== Production A/B Report (cuongthai.com, assumed data) ===
[Primary: Course Enroll Rate] B=11.40% (342/3000) vs A=9.50% (285/3000) | diff=+1.90 pp
  z0 = 2.4055, two-sided P = 0.0161, 95% CI = (+0.35 pp, +3.45 pp)
[Guardrail: API 5xx Error Rate] B=0.80% (24/3000) vs A=0.70% (21/3000) | diff=+0.10 pp
  z0 = 0.4489, two-sided P = 0.6535, 95% CI = (-0.34 pp, +0.54 pp)
=== Peeking Trap (2000 A/A tests, true p1 = p2 = 0.10) ===
Check ONCE at Day 10:   false-positive rate = 0.0460 (target 0.0500)
Peek DAILY Days 1..10:  false-positive rate = 0.1795 (inflated!)</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vì sao kiểm định H₀: p₁ = p₂ thì dùng tỷ lệ gộp p̂, còn lập khoảng tin cậy cho p₁ − p₂ lại dùng p̂₁ và p̂₂ riêng biệt?"</strong><br>
<em>Cách trả lời gọn, trúng trọng tâm:</em> Vì kiểm định H₀: p₁ = p₂ tính mọi thứ dưới giả định hai tổng thể có CHUNG một tỷ lệ p, nên gộp hết thành công chia hết số thử (X₁ + X₂)/(n₁ + n₂) là ước lượng tốt nhất cho p và phương sai dưới H₀. Ngược lại, khoảng tin cậy không giả định p₁ = p₂ — hai tỷ lệ thật có thể rất khác nhau — nên phải ước lượng phương sai từng mẫu riêng bằng p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂ để giữ đúng độ phủ 95%.</li>
<li><strong>"A/B test trên 200,000 người dùng cho P = 0.001 với mức tăng chuyển đổi +0.2%. Có nên triển khai ngay không?"</strong><br>
<em>Cách trả lời:</em> Chưa chắc. P = 0.001 chỉ khẳng định có ý nghĩa thống kê (với n quá lớn, nhiễu rất nhỏ nên +0.2% cũng khó do ngẫu nhiên). Em sẽ kiểm tra khoảng tin cậy 95% của mức tăng, quy đổi ra doanh thu ròng sau khi trừ chi phí kỹ thuật/bảo trì, và kiểm tra các chỉ số hàng rào (độ trễ, lỗi 5xx, tỉ lệ rời bỏ) để xem +0.2% có ý nghĩa thực tế hay không.</li>
<li><strong>"Team kiểm tra z-score của A/B test mỗi sáng và dừng vào Ngày 5 vì thấy P = 0.03. Kết quả đó có đáng tin không?"</strong><br>
<em>Cách trả lời:</em> Không — đó là bẫy nhìn trộm kết quả (peeking / optional stopping). Mỗi lần kiểm ở mức α = 0.05 là thêm một cơ hội cho nhiễu ngẫu nhiên vượt ngưỡng ±1.96, khiến tỉ lệ báo động giả thực tế vọt từ 5% lên gần 18% sau 10 lần nhìn. Phải chờ đủ cỡ mẫu đã chốt trước, hoặc dùng phương pháp kiểm định tuần tự (sequential testing).</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình</h3>
<p><em>Lưu ý: các ý dưới đây <strong>nằm ngoài đề cương thi FLM MAS291</strong> (không thi) — đọc để nối liền môn học với thống kê ứng dụng và khoa học dữ liệu!</em></p>
<ul>
<li><strong>Kiểm định z gộp hai phía = Kiểm định khi-bình phương Pearson bảng 2×2:</strong> Nếu xếp hai mẫu vào bảng chéo 2×2 (Nhóm 1/2 × Thành công/Thất bại) rồi tính thống kê χ² = Σ (O − E)² / E với 1 bậc tự do, ta có đẳng thức CHÍNH XÁC <strong>z₀² = χ²</strong> (đã kiểm khớp đến 10<sup>−15</sup> ở script 05!). Hai phép kiểm luôn cho cùng một P-value hai phía.</li>
<li><strong>Kiểm định hiệu khác 0 — H₀: p₁ − p₂ = Δ₀ (với Δ₀ ≠ 0):</strong> Khi Δ₀ ≠ 0, bản thân H₀ khẳng định p₁ ≠ p₂ nên KHÔNG được gộp! Thống kê mẫu lớn chuẩn dùng SE không gộp: z₀ = (p̂₁ − p̂₂ − Δ₀) / √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂).</li>
<li><strong>Khi số đếm quá nhỏ (&lt; 5) thì làm sao?</strong> Xấp xỉ chuẩn mất hiệu lực. Với kiểm định, dùng <strong>kiểm định chính xác Fisher (Fisher's exact test)</strong> dựa ngay trên phân phối siêu bội bạn đã học ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d3-7-sieu-boi">bài 3.7</a>! Với khoảng tin cậy ở mẫu vừa/nhỏ, <strong>hiệu chỉnh Agresti–Caffo</strong> (cộng thêm 1 thành công và 1 thất bại vào MỖI mẫu rồi tính KTC không gộp như thường) cải thiện độ phủ thực tế rõ rệt so với công thức Wald gốc.</li>
<li><strong>Tính cỡ mẫu cho A/B test:</strong> Muốn biết cần bao nhiêu người dùng n mỗi nhóm để phát hiện mức tăng Δ với mức ý nghĩa α và lực kiểm định 1 − β (thường chọn 80%), xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-4-luc-co-mau">Statistics &amp; Data Science — Bài 5.4 (Lực kiểm định và cỡ mẫu)</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
<li><strong>Tính tay trên giấy TRƯỚC (chưa chạy Python!):</strong> Bạn so sánh hai luồng thanh toán trên một shop online (số giả định). Luồng 1 (thanh toán một trang): X₁ = 145 đơn hoàn tất trên n₁ = 500 phiên. Luồng 2 (thanh toán hai bước): X₂ = 92 đơn hoàn tất trên n₂ = 400 phiên. Xét α = 0.05, kiểm định hai phía H₀: p₁ = p₂ vs. H₁: p₁ ≠ p₂.</li>
<li><strong>Phần A (Kiểm định z gộp):</strong> Tính p̂₁, p̂₂, p̂ gộp, kiểm cả bốn số đếm kỳ vọng ≥ 5, tính SE<sub>pooled</sub>, z₀ và P-value hai phía, rồi viết kết luận.</li>
<li><strong>Phần B (KTC 95% không gộp &amp; Độ rộng):</strong> Tính SE<sub>unpooled</sub>, KTC 95% hai phía cho p₁ − p₂ và độ rộng W trên giấy.</li>
<li><strong>Chạy Python kiểm lại:</strong> Lưu đoạn mã bên dưới thành <code>thuc_hanh_9_6.py</code>, chạy <code>python3 thuc_hanh_9_6.py</code> và đối chiếu từng con số. Sau đó trả lời: nếu đội sản phẩm cần tăng ít nhất +4.0 điểm phần trăm mới đáng viết lại luồng thanh toán, KTC 95% đã đảm bảo mức đó chưa?</li>
</ol>
<p><strong>Đạt khi:</strong> Phép tính giấy của bạn khớp Python: p̂₁ = 0.2900, p̂₂ = 0.2300, p̂ = 0.2633, SE<sub>pooled</sub> = 0.0295, z₀ = 2.0308, P = 0.0423 (bác bỏ H₀); SE<sub>unpooled</sub> = 0.0292, KTC 95% = (0.0027, 0.1173), Độ rộng W = 0.1146 — có ý nghĩa thống kê, nhưng cận dưới KTC mới là +0.27 điểm % nên CHƯA đảm bảo đạt ngưỡng +4.0 điểm %!</p>
</div>
<pre><code class="language-python">import math
from statistics import NormalDist

Z = NormalDist()

# Bai thuc hanh: so sanh hai luong thanh toan (so gia dinh)
n1, x1 = 500, 145  # Luong 1 (mot trang)
n2, x2 = 400, 92   # Luong 2 (hai buoc)
alpha = 0.05

p1, p2 = x1 / n1, x2 / n2
diff = p1 - p2

# Phan A: Kiem dinh z gop (hai phia H0: p1 = p2 vs H1: p1 != p2)
p_hat = (x1 + x2) / (n1 + n2)
se_p = math.sqrt(p_hat * (1 - p_hat) * (1 / n1 + 1 / n2))
z0 = diff / se_p
pval = 2 * (1 - Z.cdf(abs(z0)))

# Phan B: KTC 95% hai phia va do rong (SE khong gop)
se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
zc = Z.inv_cdf(1 - alpha / 2)
ci = (diff - zc * se_u, diff + zc * se_u)
width = 2 * zc * se_u

print(f"p1_hat = {p1:.4f}, p2_hat = {p2:.4f}, diff = {diff:.4f}")
print(f"p_hat (pooled) = {p_hat:.4f}, SE_pooled = {se_p:.4f}")
print(f"z0 = {z0:.4f}, P-value (two-sided) = {pval:.4f}")
print(f"SE_unpooled = {se_u:.4f}")
print(f"95% CI = ({ci[0]:.4f}, {ci[1]:.4f}), Width = {width:.4f}")</code></pre>
<div class="out">p1_hat = 0.2900, p2_hat = 0.2300, diff = 0.0600
p_hat (pooled) = 0.2633, SE_pooled = 0.0295
z0 = 2.0308, P-value (two-sided) = 0.0423
SE_unpooled = 0.0292
95% CI = (0.0027, 0.1173), Width = 0.1146</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Pooled proportion (tỷ lệ gộp p̂)</span><span class="v">Tỷ lệ gộp chung hai mẫu (X₁ + X₂)/(n₁ + n₂) để ước lượng giá trị p duy nhất dưới giả thuyết H₀: p₁ = p₂; có trọng số theo cỡ mẫu n₁, n₂.</span></div>
<div class="kv"><span class="k">Pooled standard error (sai số chuẩn gộp SE<sub>pooled</sub>)</span><span class="v">√(p̂(1 − p̂)(1/n₁ + 1/n₂)); CHỈ dùng trong kiểm định giả thuyết H₀: p₁ = p₂.</span></div>
<div class="kv"><span class="k">Unpooled standard error (sai số chuẩn không gộp SE<sub>unpooled</sub>)</span><span class="v">√(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂); dùng khi lập khoảng tin cậy cho p₁ − p₂ (không giả định p₁ = p₂).</span></div>
<div class="kv"><span class="k">Large-sample condition (điều kiện mẫu lớn)</span><span class="v">Hai mẫu độc lập với cả 4 số đếm kỳ vọng ≥ 5 (kiểm định) hoặc cả 4 số đếm quan sát X<sub>i</sub>, n<sub>i</sub> − X<sub>i</sub> ≥ 5 (KTC).</span></div>
<div class="kv"><span class="k">Statistical significance (ý nghĩa thống kê)</span><span class="v">P-value ≤ α: chênh lệch quan sát được khó do ngẫu nhiên nếu p₁ = p₂; KHÔNG phản ánh độ lớn thực tế của hiệu ứng.</span></div>
<div class="kv"><span class="k">Practical significance (ý nghĩa thực tế)</span><span class="v">Độ lớn của hiệu p₁ − p₂ (đánh giá qua khoảng tin cậy) có đủ lớn để đáng triển khai về mặt kỹ thuật hay kinh doanh hay không.</span></div>
<div class="kv"><span class="k">Peeking / Optional stopping (nhìn trộm kết quả)</span><span class="v">Kiểm tra P-value lặp đi lặp lại trong khi A/B test đang chạy và dừng ngay khi P &lt; 0.05 — làm vọt tỉ lệ báo động giả cao hơn hẳn α.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><strong>Kiểm định H₀: p₁ = p₂ (Montgomery 10.6):</strong> giả định chung một p ⇒ tính <strong>p̂ gộp = (X₁ + X₂)/(n₁ + n₂)</strong>, SE<sub>pooled</sub> = √(p̂(1 − p̂)(1/n₁ + 1/n₂)) và z₀ = (p̂₁ − p̂₂) / SE<sub>pooled</sub> (luôn dùng z, không bao giờ dùng t!).</li>
<li><strong>Khoảng tin cậy cho p₁ − p₂:</strong> không giả định p₁ = p₂ ⇒ dùng SE <strong>không gộp</strong> √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂) trong (p̂₁ − p̂₂) ± z<sub>α/2</sub> · SE<sub>unpooled</sub> (một phía dùng z<sub>α</sub>); độ rộng W = 2 · z<sub>α/2</sub> · SE<sub>unpooled</sub>.</li>
<li><strong>Tuyệt đối không tráo hai SE:</strong> dùng nhầm SE gộp vào KTC khi p₁ ≠ p₂ và n₁ ≠ n₂ làm hỏng độ phủ (tụt từ 95% xuống 76% trong mô phỏng!); và ngay sát ranh giới α = 0.05, kiểm định gộp với KTC không gộp có thể hơi lệch nhau.</li>
<li><strong>Cấm trung bình ngây thơ và cấm bấm 1/(n₁ + n₂):</strong> p̂ gộp có trọng số theo n₁, n₂ (luôn nằm giữa p̂₁ và p̂₂), còn trong dấu căn luôn là tổng hai nghịch đảo 1/n₁ + 1/n₂.</li>
<li><strong>Ý nghĩa thống kê ≠ Ý nghĩa thực tế:</strong> cỡ mẫu khổng lồ biến chênh lệch tí hon thành P &lt; 0.01, còn cỡ mẫu quá bé lại che mất cải thiện lớn; luôn đọc <strong>khoảng tin cậy</strong> đi kèm P-value, và không nhìn trộm kết quả A/B test hằng ngày!</li>
</ul>

<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang thống kê kỹ thuật chính thống của NIST, trình bày bài bản kiểm định và khoảng tin cậy so sánh hai tỷ lệ.</span></span>
</a>
<a class="link-card" href="https://openstax.org/details/books/introductory-statistics-2e" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OpenStax Introductory Statistics 2e</span><span class="lc-sub">Giáo trình mở miễn phí — Chương 10 có thêm nhiều bài tập tự luyện về so sánh hai tỷ lệ độc lập.</span></span>
</a>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu thư viện chuẩn Python 3 — statistics.NormalDist</span><span class="lc-sub">Hướng dẫn chính thức hàm NormalDist().cdf() và inv_cdf() dùng để tính giá trị tới hạn z và P-value chính xác.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Học sâu hơn: Các bẫy A/B test (Statistics &amp; Data Science 8.3)</span><span class="lc-sub">Đi sâu vào lệch tỉ lệ mẫu (SRM), bẫy nhìn trộm kết quả, hiệu ứng mới lạ và hiệu ứng mạng khi chạy thí nghiệm thật.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Luyện đề thật MAS291 PT &amp; FE trong Phòng thi</span><span class="lc-sub">Làm đề bấm giờ có đủ câu tính z₀ hai tỷ lệ, p̂ gộp, KTC 90%/95%/98%, độ rộng KTC và đọc kết luận.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.7 — 🧪 Exercises 9: two-sample inference + 🛠 Project milestone 8|||9.7 — 🧪 Bài tập chương 9: suy luận hai mẫu + 🛠 Mốc dự án 8",
      slug: "mas291-d9-7-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tám bài tập tổng hợp suy luận hai mẫu (z, t gộp, t Welch, mẫu cặp, hai tỷ lệ), lời giải có Python chạy thật, và mốc dự án so sánh hai nhóm trên bộ dữ liệu của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 9 · Lesson 9.7 · 🧪 Exercises + 🛠 Project milestone 8 · Montgomery sections 10.1, 10.2, 10.6 — FLM sessions 47–50</span>
<h2>Eight exercises that pull the whole two-sample chapter together — and project milestone 8: compare two groups on your own dataset, and test pooled t vs Welch t</h2>
<p class="lead">The three deep-dive lessons gave you the entire Chapter 9 toolkit: comparing two means when <strong>σ<sub>1</sub>, σ<sub>2</sub> are known</strong> (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">lesson 9.4</a>), comparing two means when <strong>variances are unknown</strong> using pooled t or Welch t (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">lesson 9.5</a>), and comparing <strong>two proportions</strong> with pooled SE for the test vs unpooled SE for the confidence interval (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">lesson 9.6</a>) — plus knowing how to spot paired data (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">lesson 9.3</a>). This lab puts ALL branches together like an assignment and Final Exam: eight graded exercises (including one long English problem), a marking rubric, step-by-step solutions checked by real Python runs, and Project milestone 8 on your Computer Project dataset.</p>

<h3>0. How to do a Chapter 9 problem — seven steps, none skipped</h3>
<p>Almost every lost mark in Montgomery Chapter 10 (sections 10.1, 10.2, 10.6 — FLM sessions 47–50) happens BEFORE the arithmetic: students pick pooled t when the problem never assumed equal variances, mix up pooled and unpooled standard errors for two proportions, or swap group 1 and group 2 halfway through. Follow these seven steps on paper every single time.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Independent or paired?</span><span class="lz-d">Two separate samples → two-sample methods (10.1, 10.2, 10.6). Same subjects measured twice ("before/after") → paired t (10.4, lesson 9.3).</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Means or proportions?</span><span class="lz-d">Quantitative averages (μ<sub>1</sub> − μ<sub>2</sub>) or yes/no counts and rates (p<sub>1</sub> − p<sub>2</sub>)?</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Lock group order &amp; H<sub>0</sub>/H<sub>1</sub></span><span class="lz-d">Write down "Group 1 = …, Group 2 = …" immediately. Keep μ<sub>1</sub> − μ<sub>2</sub> (or p<sub>1</sub> − p<sub>2</sub>) in that exact order, and note Δ<sub>0</sub> (usually 0, sometimes ≠ 0).</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pick the SE branch</span><span class="lz-d">Known σ → z; unknown σ with equal variances → pooled t; unknown σ with unequal variances → Welch t; two proportions → pooled SE for test, unpooled SE for CI.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Check conditions &amp; df</span><span class="lz-d">Normal populations or large n for means; 4 expected counts ≥ 5 for proportions. Pooled df = n<sub>1</sub> + n<sub>2</sub> − 2; Welch df = ⌊ν⌋ (rounded DOWN per Montgomery).</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Compute &amp; cross-check</span><span class="lz-d">Compute z<sub>0</sub> / t<sub>0</sub>, critical value or P-value, or CI and width W = 2E. Verify sign, magnitude, and that SE is positive.</span></div><div class="lz-step"><span class="lz-k">Step 7</span><span class="lz-t">Conclude in context</span><span class="lz-d">Write "reject H<sub>0</sub>" or "fail to reject H<sub>0</sub>" at level α, translate into the real-world comparison, and check practical significance.</span></div></div>

<h3>English keywords in the problem — spot the exact branch at once</h3>
<table><thead><tr><th>Phrase in the exam problem</th><th>Plain meaning</th><th>Which branch / rule it signals</th></tr></thead><tbody>
<tr><td>two independent random samples</td><td>two separate groups with no pairing</td><td>Use Montgomery 10.1, 10.2, or 10.6 (not paired t)</td></tr>
<tr><td>before and after / same subjects / matched pairs</td><td>same units measured twice</td><td>Paired t-test (lesson 9.3, df = n − 1 where n = pairs)</td></tr>
<tr><td>known standard deviations σ<sub>1</sub>, σ<sub>2</sub> / population variances are known</td><td>true spread of both populations is given</td><td>Two-mean z-test &amp; z-CI (10.1, lesson 9.4)</td></tr>
<tr><td>assume equal variances / same variance</td><td>σ<sub>1</sub>² = σ<sub>2</sub>² assumed</td><td>Pooled t-test: s<sub>p</sub>², df = n<sub>1</sub> + n<sub>2</sub> − 2 (10.2 Case 1, lesson 9.5)</td></tr>
<tr><td>do not assume equal variances / unequal variances</td><td>σ<sub>1</sub>² ≠ σ<sub>2</sub>²</td><td>Welch t-test: t<sub>0</sub>*, df = ⌊ν⌋ rounded DOWN (10.2 Case 2, lesson 9.5)</td></tr>
<tr><td>pooled standard deviation / pooled estimator</td><td>weighted combination of both samples</td><td>s<sub>p</sub> = √(s<sub>p</sub>²) for means (do NOT stop at s<sub>p</sub>²); p̂ = (X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>) for proportions</td></tr>
<tr><td>exceeds by more than Δ<sub>0</sub> / at least Δ<sub>0</sub> higher</td><td>non-zero hypothesised difference</td><td>H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = Δ<sub>0</sub>, H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; Δ<sub>0</sub> (subtract Δ<sub>0</sub> in numerator)</td></tr>
<tr><td>width of the confidence interval</td><td>total length from lower bound to upper bound</td><td>W = 2 · (critical value) · SE = 2E (do NOT forget the factor of 2)</td></tr>
<tr><td>difference in two fractions defective / proportions</td><td>comparing two binary rates</td><td>10.6 (lesson 9.6): pooled z<sub>0</sub> for H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, UNPOOLED SE for CI</td></tr>
<tr><td>is it reasonable to conclude / is there evidence</td><td>asks for a hypothesis-test conclusion</td><td>Run the 7 steps and state reject / fail to reject H<sub>0</sub></td></tr>
</tbody></table>

<h3>Decision map: read the givens and walk straight to the formula</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Are the observations paired on the same subjects?</div><div class="lz-nsub">Yes → take differences d<sub>i</sub> = x<sub>1i</sub> − x<sub>2i</sub> and run a one-sample t-test with df = n − 1 (lesson 9.3, Montgomery 10.4). No (independent samples) → go to 2.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Are we comparing two proportions (counts X<sub>1</sub>/n<sub>1</sub>, X<sub>2</sub>/n<sub>2</sub>)?</div><div class="lz-nsub">Yes → Montgomery 10.6 (lesson 9.6): pooled p̂ for testing H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>; unpooled p̂<sub>1</sub>, p̂<sub>2</sub> for the confidence interval on p<sub>1</sub> − p<sub>2</sub>. No (two means) → go to 3.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Are population σ<sub>1</sub>, σ<sub>2</sub> known?</div><div class="lz-nsub">Yes → Montgomery 10.1 z-test &amp; z-CI (lesson 9.4). No (only sample s<sub>1</sub>, s<sub>2</sub> given) → go to 4.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Does the problem assume equal variances (σ<sub>1</sub>² = σ<sub>2</sub>²)?</div><div class="lz-nsub">Yes → pooled t with s<sub>p</sub>² and df = n<sub>1</sub> + n<sub>2</sub> − 2 (10.2 Case 1). No / unequal variances → Welch t with SE<sub>W</sub> = √(s<sub>1</sub>²/n<sub>1</sub> + s<sub>2</sub>²/n<sub>2</sub>) and df = ⌊ν⌋ (10.2 Case 2, lesson 9.5).</div></div></div></div>

<h3>The chapter's formulas — every branch with its conditions</h3>
<p>This summary matches Montgomery &amp; Runger sections <strong>10.1, 10.2, 10.6</strong> (FLM sessions 47–50), plus a brief note on <strong>10.4</strong> (paired t, companion lesson 9.3, outside the listed FLM sessions). Symbols read aloud: <strong>x̄<sub>1</sub> − x̄<sub>2</sub></strong> "x-bar-1 minus x-bar-2", the difference of sample means; <strong>Δ<sub>0</sub></strong> "delta-zero", the hypothesised difference under H<sub>0</sub>; <strong>s<sub>p</sub></strong> "s-sub-p", pooled standard deviation; <strong>⌊ν⌋</strong> "floor of nu", Welch–Satterthwaite degrees of freedom rounded DOWN to an integer; <strong>p̂</strong> "p-hat", pooled sample proportion.</p>
<div class="formula"><span class="lbl">10.1 — Two means, σ<sub>1</sub> and σ<sub>2</sub> known (z-test, CI, width, equal sample size)</span>SE = √( σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub> ) &nbsp;|&nbsp; z<sub>0</sub> = (x̄<sub>1</sub> − x̄<sub>2</sub> − Δ<sub>0</sub>) / SE<br>100(1 − α)% CI: (x̄<sub>1</sub> − x̄<sub>2</sub>) ± z<sub>α/2</sub> · SE &nbsp;|&nbsp; Width W = 2 · z<sub>α/2</sub> · SE<br>Equal sample size for margin E: n<sub>1</sub> = n<sub>2</sub> = n = (z<sub>α/2</sub> / E)² · (σ<sub>1</sub>² + σ<sub>2</sub>²), rounded UP</div>
<div class="formula"><span class="lbl">10.2 Case 1 — Two means, σ unknown, equal variances (pooled t)</span>s<sub>p</sub>² = [ (n<sub>1</sub> − 1)s<sub>1</sub>² + (n<sub>2</sub> − 1)s<sub>2</sub>² ] / (n<sub>1</sub> + n<sub>2</sub> − 2) &nbsp;|&nbsp; s<sub>p</sub> = √(s<sub>p</sub>²) &nbsp;|&nbsp; df = n<sub>1</sub> + n<sub>2</sub> − 2<br>SE<sub>p</sub> = s<sub>p</sub> · √(1/n<sub>1</sub> + 1/n<sub>2</sub>) &nbsp;|&nbsp; t<sub>0</sub> = (x̄<sub>1</sub> − x̄<sub>2</sub> − Δ<sub>0</sub>) / SE<sub>p</sub><br>100(1 − α)% CI: (x̄<sub>1</sub> − x̄<sub>2</sub>) ± t<sub>α/2, n₁+n₂−2</sub> · SE<sub>p</sub></div>
<div class="formula"><span class="lbl">10.2 Case 2 — Two means, σ unknown, unequal variances (Welch t)</span>A = s<sub>1</sub>²/n<sub>1</sub>, &nbsp; B = s<sub>2</sub>²/n<sub>2</sub> &nbsp;|&nbsp; SE<sub>W</sub> = √(A + B) &nbsp;|&nbsp; t<sub>0</sub>* = (x̄<sub>1</sub> − x̄<sub>2</sub> − Δ<sub>0</sub>) / SE<sub>W</sub><br>ν = (A + B)² / [ A²/(n<sub>1</sub> − 1) + B²/(n<sub>2</sub> − 1) ], &nbsp; df = ⌊ν⌋ (rounded DOWN per Montgomery)<br>100(1 − α)% CI: (x̄<sub>1</sub> − x̄<sub>2</sub>) ± t<sub>α/2, ⌊ν⌋</sub> · SE<sub>W</sub></div>
<div class="formula"><span class="lbl">10.6 — Two proportions: POOLED for H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, UNPOOLED for CI</span>p̂<sub>1</sub> = X<sub>1</sub>/n<sub>1</sub>, &nbsp; p̂<sub>2</sub> = X<sub>2</sub>/n<sub>2</sub>, &nbsp; p̂ = (X<sub>1</sub> + X<sub>2</sub>) / (n<sub>1</sub> + n<sub>2</sub>)<br>Test (pooled): z<sub>0</sub> = (p̂<sub>1</sub> − p̂<sub>2</sub>) / √( p̂(1 − p̂) · (1/n<sub>1</sub> + 1/n<sub>2</sub>) )<br>100(1 − α)% CI (unpooled): (p̂<sub>1</sub> − p̂<sub>2</sub>) ± z<sub>α/2</sub> · √( p̂<sub>1</sub>(1 − p̂<sub>1</sub>)/n<sub>1</sub> + p̂<sub>2</sub>(1 − p̂<sub>2</sub>)/n<sub>2</sub> )</div>
<div class="formula"><span class="lbl">10.4 (companion, lesson 9.3) — Paired t-test (n = number of pairs)</span>d<sub>i</sub> = x<sub>1i</sub> − x<sub>2i</sub> &nbsp;|&nbsp; t<sub>0</sub> = (d̄ − Δ<sub>0</sub>) / (s<sub>d</sub> / √n), &nbsp; df = n − 1 &nbsp;|&nbsp; CI: d̄ ± t<sub>α/2, n−1</sub> · (s<sub>d</sub> / √n)</div>
<div class="kv-grid">
<div class="kv"><span class="k">Always ADD variances</span><span class="v">Even though we subtract means (x̄<sub>1</sub> − x̄<sub>2</sub>), the variance of a difference is the SUM: V(X̄<sub>1</sub> − X̄<sub>2</sub>) = σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>.</span></div>
<div class="kv"><span class="k">Pooled s<sub>p</sub> vs s<sub>p</sub>²</span><span class="v">s<sub>p</sub>² is the pooled VARIANCE; s<sub>p</sub> = √(s<sub>p</sub>²) is the pooled STANDARD DEVIATION (always lies between s<sub>1</sub> and s<sub>2</sub>).</span></div>
<div class="kv"><span class="k">Why s<sub>p</sub>² weights by (n − 1)</span><span class="v">Under σ<sub>1</sub>² = σ<sub>2</sub>² = σ², both s<sub>1</sub>² and s<sub>2</sub>² estimate the same σ², with (n<sub>1</sub> − 1) and (n<sub>2</sub> − 1) degrees of freedom respectively. Weighting by (n − 1) combines total squared deviations divided by total df = n<sub>1</sub> + n<sub>2</sub> − 2, giving the larger sample proportionally more say so s<sub>p</sub>² is an unbiased estimator of σ².</span></div>
<div class="kv"><span class="k">Why test pools p̂, CI does not</span><span class="v">The test evaluates z<sub>0</sub> <em>assuming H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> = p is true</em>, so merging both samples into p̂ = (X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>) gives the best estimate of that shared p. A CI makes NO assumption that p<sub>1</sub> = p<sub>2</sub>, so it must estimate each group's variance separately with p̂<sub>1</sub> and p̂<sub>2</sub>.</span></div>
<div class="kv"><span class="k">Welch df sanity bound</span><span class="v">Always check min(n<sub>1</sub> − 1, n<sub>2</sub> − 1) ≤ ν ≤ n<sub>1</sub> + n<sub>2</sub> − 2. If your ν falls outside this band, you made an arithmetic slip.</span></div>
<div class="kv"><span class="k">Conditions</span><span class="v">Means: independent samples + normal populations (or large n<sub>1</sub>, n<sub>2</sub> by CLT). Proportions: n<sub>1</sub>p̂, n<sub>1</sub>(1 − p̂), n<sub>2</sub>p̂, n<sub>2</sub>(1 − p̂) all ≥ 5 for the test; X<sub>1</sub>, n<sub>1</sub> − X<sub>1</sub>, X<sub>2</sub>, n<sub>2</sub> − X<sub>2</sub> all ≥ 5 for the CI.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the three silent exam killers of Chapter 9.</strong> (1) Adding σ instead of σ² (or forgetting to square σ<sub>1</sub>, σ<sub>2</sub> inside the square root). (2) Stopping at s<sub>p</sub>² when the question asks for the <em>pooled standard deviation</em> s<sub>p</sub>, or using df = n<sub>1</sub> + n<sub>2</sub> instead of n<sub>1</sub> + n<sub>2</sub> − 2. (3) Using the pooled proportion p̂ inside a confidence interval for p<sub>1</sub> − p<sub>2</sub> (the CI NEVER pools) or reversing Group 1 and Group 2 mid-calculation so the sign of z<sub>0</sub> flips.</p></div>

<h3>1. Map: which exercise trains which section</h3>
<table><thead><tr><th>Exercise</th><th>Main skill trained</th><th>Montgomery section</th><th>Review lesson</th></tr></thead><tbody>
<tr><td>1</td><td>Identify branch (z, pooled t, Welch t, paired t, two proportions), write H<sub>0</sub>/H<sub>1</sub>, group-order sign check</td><td>10.1, 10.2, 10.4, 10.6</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">9.4</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">9.6</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">9.3</a></td></tr>
<tr><td>2</td><td>Two means with known σ<sub>1</sub>, σ<sub>2</sub>: z-test, P-value, CI &amp; width, Δ<sub>0</sub> ≠ 0, equal sample size n</td><td>10.1</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">9.4</a></td></tr>
<tr><td>3</td><td>Two means with unknown equal variances: s<sub>p</sub>², s<sub>p</sub>, pooled t-test, P-value interval, 95% CI &amp; width</td><td>10.2 (Case 1)</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a></td></tr>
<tr><td>4</td><td>Two means with unequal variances: Welch t<sub>0</sub>*, ⌊ν⌋, 95% CI, and how wrong pooling flips the conclusion</td><td>10.2 (Case 2)</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a></td></tr>
<tr><td>5</td><td>Two proportions: pooled z-test vs unpooled 90% CI, large-sample check, naive-average &amp; wrong-SE traps</td><td>10.6</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">9.6</a></td></tr>
<tr><td>6</td><td>Paired vs independent on raw data (8 API endpoints before/after DB index)</td><td>10.4 vs 10.2</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">9.3</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a></td></tr>
<tr><td>7</td><td>Traps &amp; concepts with numbers: statistical vs practical significance, CI duality, adding σ, pooled CI trap</td><td>10.1, 10.2, 10.6</td><td>9.4, 9.5, 9.6</td></tr>
<tr><td>8</td><td>Long English exam-style problem covering all branches (10.1, 10.2 C1/C2, 10.6 + executive interpretation)</td><td>10.1, 10.2, 10.6</td><td>9.4, 9.5, 9.6</td></tr>
</tbody></table>
<p>You can also skim the older summary videos <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-trung-binh">9.1</a> (two means) and <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-ty-le">9.2</a> (two proportions) for a quick formula refresh.</p>

<h3>2. Starter code: the Chapter 9 Python toolbox (standard library only)</h3>
<p>Put <code>tk.py</code> (the course helper using only Python's standard library) in the same folder as <code>toolbox9.py</code>, then run <code>python3 toolbox9.py</code> (Mac) or <code>py toolbox9.py</code> (Windows). Each of the four main branches is one clean function so you can check every hand calculation without external packages.</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import *

# Chapter 9 toolbox: two-sample inference (Montgomery 10.1, 10.2, 10.6 + 10.4 paired)
def zc(a):
    return round(z_ppf(1 - a), 3)

def tc(a, nu):
    return round(t_ppf(1 - a, nu), 3)

def p_from_z(z0, side):
    if side == 'right':
        return 1 - z_cdf(z0)
    if side == 'left':
        return z_cdf(z0)
    return 2 * (1 - z_cdf(abs(z0)))

def p_from_t(t0, nu, side):
    if side == 'right':
        return 1 - t_cdf(t0, nu)
    if side == 'left':
        return t_cdf(t0, nu)
    return 2 * (1 - t_cdf(abs(t0), nu))

def two_mean_z(x1, x2, s1, s2, n1, n2, d0=0.0, side='two', alpha=0.05):
    se = math.sqrt(s1**2 / n1 + s2**2 / n2)
    z0 = (x1 - x2 - d0) / se
    p = p_from_z(z0, side)
    crit = z_ppf(1 - alpha / 2)
    ci = (x1 - x2 - crit * se, x1 - x2 + crit * se)
    return se, z0, p, ci

def two_mean_pooled_t(x1, x2, s1, s2, n1, n2, d0=0.0, side='two', alpha=0.05):
    df = n1 + n2 - 2
    sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
    sp = math.sqrt(sp2)
    se = sp * math.sqrt(1 / n1 + 1 / n2)
    t0 = (x1 - x2 - d0) / se
    p = p_from_t(t0, df, side)
    crit = t_ppf(1 - alpha / 2, df)
    ci = (x1 - x2 - crit * se, x1 - x2 + crit * se)
    return sp, df, se, t0, p, ci

def two_mean_welch_t(x1, x2, s1, s2, n1, n2, d0=0.0, side='two', alpha=0.05):
    a = s1**2 / n1
    b = s2**2 / n2
    se = math.sqrt(a + b)
    t0 = (x1 - x2 - d0) / se
    nu_raw = (a + b)**2 / (a**2 / (n1 - 1) + b**2 / (n2 - 1))
    df = math.floor(nu_raw)
    p = p_from_t(t0, df, side)
    crit = t_ppf(1 - alpha / 2, df)
    ci = (x1 - x2 - crit * se, x1 - x2 + crit * se)
    return nu_raw, df, se, t0, p, ci

def two_prop(x1, n1, x2, n2, side='two', alpha=0.05):
    p1 = x1 / n1
    p2 = x2 / n2
    p_pool = (x1 + x2) / (n1 + n2)
    se_pool = math.sqrt(p_pool * (1 - p_pool) * (1 / n1 + 1 / n2))
    z0 = (p1 - p2) / se_pool
    pval = p_from_z(z0, side)
    se_ci = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    crit = z_ppf(1 - alpha / 2)
    ci = (p1 - p2 - crit * se_ci, p1 - p2 + crit * se_ci)
    return p_pool, se_pool, z0, pval, se_ci, ci

print("Gia tri toi han thuong dung (3 chu so):")
print("z_0.05 =", zc(0.05), " z_0.025 =", zc(0.025), " z_0.005 =", zc(0.005))
print("t_0.025,26 =", tc(0.025, 26), " t_0.025,38 =", tc(0.025, 38), " t_0.05,38 =", tc(0.05, 38))
print("--- thu nhanh 4 nhanh chinh ---")
se, z0, p, ci = two_mean_z(52.0, 49.0, 6.0, 8.0, 36, 64)
print("1) z biet sigma: SE =", round(se, 4), " z0 =", round(z0, 4), " P(2p) =", round(p, 4))
sp, df, se, t0, p, ci = two_mean_pooled_t(85.0, 81.0, 4.0, 5.0, 10, 12)
print("2) t gop: sp =", round(sp, 4), " df =", df, " t0 =", round(t0, 4), " P(2p) =", round(p, 4))
nu, df, se, t0, p, ci = two_mean_welch_t(85.0, 81.0, 3.0, 12.0, 10, 12)
print("3) t Welch: nu =", round(nu, 2), " floor =", df, " t0* =", round(t0, 4), " P(2p) =", round(p, 4))
pp, sep, z0, p, seci, ci = two_prop(30, 200, 20, 250)
print("4) 2 ty le: p_pool =", round(pp, 4), " z0 =", round(z0, 4), " P(2p) =", round(p, 4), " SE_ci =", round(seci, 4))</code></pre>
<div class="out">Gia tri toi han thuong dung (3 chu so):
z_0.05 = 1.645  z_0.025 = 1.96  z_0.005 = 2.576
t_0.025,26 = 2.056  t_0.025,38 = 2.024  t_0.05,38 = 1.686
--- thu nhanh 4 nhanh chinh ---
1) z biet sigma: SE = 1.4142  z0 = 2.1213  P(2p) = 0.0339
2) t gop: sp = 4.5771  df = 20  t0 = 2.041  P(2p) = 0.0547
3) t Welch: nu = 12.63  floor = 12  t0* = 1.1137  P(2p) = 0.2872
4) 2 ty le: p_pool = 0.1111  z0 = 2.3479  P(2p) = 0.0189  SE_ci = 0.0305</div>
<p>Notice line 3: Welch gives ν = 12.63, and Montgomery rounds it DOWN to df = 12 (never up to 13). Notice line 4: the two-proportion function deliberately computes TWO different standard errors — pooled for z<sub>0</sub> and unpooled (<code>SE_ci</code>) for the confidence interval.</p>

<h3>3. The eight exercises</h3>
<p>Solve every exercise on paper FIRST, then run Python to check. Use standard Montgomery critical values (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96, z<sub>0.005</sub> = 2.576, plus the t values printed inside each problem). All scenarios and numbers below are constructed examples for practice.</p>

<h3>Exercise 1 — Spotting the right branch, writing H<sub>0</sub>/H<sub>1</sub>, and group order (Montgomery 10.1, 10.2, 10.4, 10.6 · see lessons 9.3–9.6)</h3>
<p>For each scenario below, state: (i) the target parameter, (ii) H<sub>0</sub> and H<sub>1</sub>, (iii) the exact test statistic branch (z, pooled t, Welch t, paired t, or two-proportion z), and (iv) degrees of freedom (if t).</p>
<ol type="a">
<li>Two independent cloud regions have known latency standard deviations σ<sub>1</sub>, σ<sub>2</sub>; we want to test whether their true mean latencies <em>differ</em>.</li>
<li>Same known σ<sub>1</sub>, σ<sub>2</sub>; we want evidence that Region 1's mean latency exceeds Region 2's by <em>more than 5 ms</em>.</li>
<li>Two independent factories provide sample statistics (n<sub>1</sub>, x̄<sub>1</sub>, s<sub>1</sub>) and (n<sub>2</sub>, x̄<sub>2</sub>, s<sub>2</sub>); the problem says "assume equal variances" and asks whether Factory 1's mean is <em>less than</em> Factory 2's.</li>
<li>Same sample setup, but the problem says "do not assume equal variances" and asks whether the means <em>differ</em>.</li>
<li>Twelve FPTU students take a diagnostic quiz <em>before</em> and <em>after</em> a two-hour MAS291 workshop; we want evidence that the average score <em>increased</em> (D = After − Before).</li>
<li>Two production shifts are inspected for defective resistors (X<sub>1</sub>/n<sub>1</sub> vs X<sub>2</sub>/n<sub>2</sub>); test whether the defect proportions <em>differ</em>.</li>
<li>Explain in one sentence what happens to z<sub>0</sub> and the two-sided P-value if you swap Group 1 and Group 2 on the same data (check with x̄<sub>1</sub> = 75, x̄<sub>2</sub> = 71, σ<sub>1</sub> = 6, σ<sub>2</sub> = 8, n<sub>1</sub> = n<sub>2</sub> = 25).</li>
</ol>

<h3>Exercise 2 — Two means with known σ<sub>1</sub>, σ<sub>2</sub>: z-test, CI, width, Δ<sub>0</sub> ≠ 0, and sample size (Montgomery 10.1 · see lesson 9.4)</h3>
<p>An engineering team compares mean API response times (ms) between two independent server clusters (made-up numbers). Historical monitoring establishes known population standard deviations <strong>σ<sub>1</sub> = 12 ms</strong> (Cluster 1) and <strong>σ<sub>2</sub> = 15 ms</strong> (Cluster 2). Random samples yield <strong>n<sub>1</sub> = 36, x̄<sub>1</sub> = 148.5 ms</strong> and <strong>n<sub>2</sub> = 45, x̄<sub>2</sub> = 141.0 ms</strong>.</p>
<ol>
<li>Test H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0 at α = 0.05 using both the critical value (z<sub>0.025</sub> = 1.96) and the P-value (Φ(2.50) = 0.9938).</li>
<li>Construct the two-sided 95% confidence interval for μ<sub>1</sub> − μ<sub>2</sub> and compute its total width W. Does the interval contain 0, and does that match part 1?</li>
<li>Test whether Cluster 1 is slower than Cluster 2 by <em>more than 3 ms</em> (H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 3 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 3) at α = 0.05 (z<sub>0.05</sub> = 1.645).</li>
<li>How many requests <em>per cluster</em> (n<sub>1</sub> = n<sub>2</sub> = n) are needed so a 95% CI for μ<sub>1</sub> − μ<sub>2</sub> has margin of error E = 4 ms?</li>
</ol>

<h3>Exercise 3 — Two means with unknown equal variances: pooled t, s<sub>p</sub>, and CI width (Montgomery 10.2 Case 1 · see lesson 9.5)</h3>
<p>Two CNC machines cut precision bolts (lengths in mm, made-up numbers). Independent random samples from normal populations give Machine 1: <strong>n<sub>1</sub> = 18, x̄<sub>1</sub> = 42.6, s<sub>1</sub> = 3.2</strong> and Machine 2: <strong>n<sub>2</sub> = 22, x̄<sub>2</sub> = 39.8, s<sub>2</sub> = 3.8</strong>. <em>Assume equal population variances.</em> Given t<sub>0.05,38</sub> = 1.686, t<sub>0.025,38</sub> = 2.024, t<sub>0.01,38</sub> = 2.429, t<sub>0.005,38</sub> = 2.712.</p>
<ol>
<li>Compute the degrees of freedom df, the pooled variance s<sub>p</sub>², and the pooled standard deviation s<sub>p</sub>.</li>
<li>Test H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> vs H<sub>1</sub>: μ<sub>1</sub> &gt; μ<sub>2</sub> at α = 0.05. Bracket the P-value using the table values above, then find the exact P-value in Python.</li>
<li>Construct the two-sided 95% confidence interval for μ<sub>1</sub> − μ<sub>2</sub> and compute its total width W.</li>
<li>Check three common exam mistakes on these numbers: (i) using the naive average (s<sub>1</sub> + s<sub>2</sub>)/2, (ii) forgetting the square root (plugging s<sub>p</sub>² into SE), and (iii) using df = n<sub>1</sub> + n<sub>2</sub> = 40.</li>
</ol>

<h3>Exercise 4 — Two means with unequal variances: Welch t and how wrong pooling misleads (Montgomery 10.2 Case 2 · see lesson 9.5)</h3>
<p>A backend team benchmarks query time (ms) of two database engines under heavy traffic (made-up numbers). Engine A: <strong>n<sub>1</sub> = 12, x̄<sub>1</sub> = 78.4, s<sub>1</sub> = 6.0</strong>; Engine B: <strong>n<sub>2</sub> = 20, x̄<sub>2</sub> = 69.2, s<sub>2</sub> = 16.5</strong>. Both populations are approximately normal, and we <em>do not assume equal variances</em> (notice s<sub>2</sub> is almost 3× larger than s<sub>1</sub>). Given t<sub>0.025,26</sub> = 2.056 and t<sub>0.025,30</sub> = 2.042.</p>
<ol>
<li>Compute A = s<sub>1</sub>²/n<sub>1</sub>, B = s<sub>2</sub>²/n<sub>2</sub>, SE<sub>W</sub>, the test statistic t<sub>0</sub>*, and the Welch–Satterthwaite degrees of freedom ν. Round ν DOWN to an integer ⌊ν⌋ as in Montgomery.</li>
<li>Test H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> vs H<sub>1</sub>: μ<sub>1</sub> ≠ μ<sub>2</sub> at α = 0.05 using df = ⌊ν⌋. Find the exact P-value in Python.</li>
<li>Construct the two-sided 95% confidence interval for μ<sub>1</sub> − μ<sub>2</sub>.</li>
<li>Now run the WRONG pooled t-test on the exact same numbers (df = 30). Compare the two conclusions and explain why pooling fails here.</li>
</ol>

<h3>Exercise 5 — Two proportions: pooled test vs unpooled confidence interval (Montgomery 10.6 · see lesson 9.6)</h3>
<p>An e-commerce app compares failed checkout rates across two payment gateways (made-up numbers). Gateway 1 has <strong>X<sub>1</sub> = 42</strong> failures out of <strong>n<sub>1</sub> = 600</strong> transactions; Gateway 2 has <strong>X<sub>2</sub> = 54</strong> failures out of <strong>n<sub>2</sub> = 500</strong> transactions.</p>
<ol>
<li>Compute p̂<sub>1</sub>, p̂<sub>2</sub>, the pooled proportion p̂, and check all four large-sample expected counts (≥ 5).</li>
<li>Test H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> at α = 0.05 (z<sub>0.025</sub> = 1.96). Compute z<sub>0</sub> and the two-sided P-value.</li>
<li>Construct a two-sided 90% confidence interval for p<sub>1</sub> − p<sub>2</sub> (z<sub>0.05</sub> = 1.645) using the <strong>unpooled</strong> SE, and find its width W.</li>
<li>Compute two classic traps: (i) the naive average (p̂<sub>1</sub> + p̂<sub>2</sub>)/2 instead of weighted p̂, and (ii) putting SE<sub>pooled</sub> into the 90% CI.</li>
</ol>

<h3>Exercise 6 — Paired vs independent design on raw data (Montgomery 10.4 vs 10.2 · see lessons 9.3, 9.5)</h3>
<p><em>Scope note:</em> paired t (Montgomery 10.4) is outside the FLM session list (10.1, 10.2, 10.6) but is kept in lesson 9.3 so you never run an independent two-sample test on paired data. Eight API endpoints of an SWP391 project (made-up numbers) are timed (ms) BEFORE and AFTER adding a database index:</p>
<table><thead><tr><th>Endpoint</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr></thead><tbody>
<tr><td>Before (x<sub>1</sub>)</td><td>48</td><td>92</td><td>135</td><td>64</td><td>210</td><td>158</td><td>82</td><td>175</td></tr>
<tr><td>After (x<sub>2</sub>)</td><td>39</td><td>80</td><td>121</td><td>56</td><td>194</td><td>146</td><td>74</td><td>162</td></tr>
</tbody></table>
<ol>
<li>Explain why this is a paired design. Form d<sub>i</sub> = Before − After, compute d̄, s<sub>d</sub>, t<sub>0</sub> (df = 7), and test H<sub>0</sub>: μ<sub>D</sub> = 0 vs H<sub>1</sub>: μ<sub>D</sub> &gt; 0 at α = 0.05 (t<sub>0.05,7</sub> = 1.895). Also compute the 95% CI (t<sub>0.025,7</sub> = 2.365).</li>
<li>Now treat the 16 numbers WRONGLY as two independent samples (n<sub>1</sub> = n<sub>2</sub> = 8, df = 14, t<sub>0.05,14</sub> = 1.761) and run a pooled t-test. Why does the independent test completely miss an improvement that happened on <em>every single endpoint</em>?</li>
</ol>

<h3>Exercise 7 — Concepts with numbers: practical vs statistical significance and classic traps (Montgomery 10.1, 10.2, 10.6 · see lessons 9.4–9.6)</h3>
<ol type="a">
<li>In a large A/B test on cuongthai.com (made-up numbers), Variant A converts <strong>4,200 / 80,000</strong> visitors (5.25%) and Variant B converts <strong>4,440 / 80,000</strong> visitors (5.55%). Compute z<sub>0</sub>, the two-sided P-value, and the 95% CI for p<sub>B</sub> − p<sub>A</sub>. Is the gain statistically significant at α = 0.01? Would you spend three engineering weeks maintaining a complex Variant B for +0.30 percentage points?</li>
<li>A two-sided 95% confidence interval for μ<sub>1</sub> − μ<sub>2</sub> is <strong>(−0.40, 2.80)</strong>. Without any new data, state the conclusion at α = 0.05 for two-sided tests of (i) H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0, (ii) H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 3.0, and (iii) H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = −1.0.</li>
<li>Given σ<sub>1</sub> = 6, σ<sub>2</sub> = 8, n<sub>1</sub> = n<sub>2</sub> = 25, compute the TRUE SE = √(σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>) and compare it with two wrong shortcuts: (i) adding σ<sub>1</sub>/√n<sub>1</sub> + σ<sub>2</sub>/√n<sub>2</sub>, and (ii) forgetting to square σ inside √(σ<sub>1</sub>/n<sub>1</sub> + σ<sub>2</sub>/n<sub>2</sub>).</li>
<li>For two proportions with p̂<sub>1</sub> = 0.80 (n<sub>1</sub> = 100) and p̂<sub>2</sub> = 0.20 (n<sub>2</sub> = 100), compare the TRUE unpooled SE and 95% CI width with the WRONG pooled SE. By what percentage does pooling distort the width here?</li>
</ol>

<h3>Exercise 8 — A long English exam-style problem, all branches (Montgomery 10.1, 10.2, 10.6 · see lessons 9.4–9.6)</h3>
<p>Read the full English prompt just as it appears on an exam; key phrases are unpacked right below it.</p>
<blockquote><p>A cloud-platform team is evaluating a new caching microservice by comparing two independent production clusters: Cluster 1 (Old) and Cluster 2 (New). Assume response times are approximately normally distributed in each workload. (All numbers are made up for this exercise.)<br>(a) For the main read endpoint, long-term telemetry gives known population standard deviations σ<sub>1</sub> = 18 ms and σ<sub>2</sub> = 14 ms. Random samples of n<sub>1</sub> = 36 and n<sub>2</sub> = 49 requests yield x̄<sub>1</sub> = 164.0 ms and x̄<sub>2</sub> = 149.0 ms. Test at α = 0.05 whether the New cluster reduces mean latency by <strong>more than 10 ms</strong> (i.e. μ<sub>1</sub> − μ<sub>2</sub> &gt; 10). Let z<sub>0.05</sub> = 1.645.<br>(b) On a second workload with unknown population variances, independent samples give n<sub>1</sub> = 15, x̄<sub>1</sub> = 88.0 ms, s<sub>1</sub> = 9.0 ms and n<sub>2</sub> = 17, x̄<sub>2</sub> = 80.5 ms, s<sub>2</sub> = 11.0 ms. <strong>Assuming equal variances</strong>, compute the pooled standard deviation s<sub>p</sub>, the test statistic t<sub>0</sub> for H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>, and the <strong>width</strong> of the two-sided 95% confidence interval for μ<sub>1</sub> − μ<sub>2</sub>. Let t<sub>0.025,30</sub> = 2.042.<br>(c) On a third bursty workload, samples give n<sub>1</sub> = 10, x̄<sub>1</sub> = 52.0 ms, s<sub>1</sub> = 4.0 ms and n<sub>2</sub> = 16, x̄<sub>2</sub> = 45.0 ms, s<sub>2</sub> = 12.0 ms. <strong>Do not assume equal variances.</strong> Compute the Welch test statistic t<sub>0</sub>* and the Welch–Satterthwaite degrees of freedom (rounded down), and test H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> vs H<sub>1</sub>: μ<sub>1</sub> ≠ μ<sub>2</sub> at α = 0.05. Let t<sub>0.025,19</sub> = 2.093.<br>(d) Out of 800 sampled requests on the Old cluster, 32 timed out; out of 800 sampled requests on the New cluster, 18 timed out. Test H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> at α = 0.05 (z<sub>0.025</sub> = 1.96), and construct a two-sided 95% confidence interval for p<sub>1</sub> − p<sub>2</sub>.<br>(e) Suppose another latency test gave a 95% CI for μ<sub>old</sub> − μ<sub>new</sub> of (1.2 ms, 14.8 ms) and P = 0.021. A manager says: "There is a 97.9% probability that the new service is faster, so we must deploy it right away." Point out TWO mistakes in this statement.</p></blockquote>
<div class="kv-grid">
<div class="kv"><span class="k">reduces mean latency by more than 10 ms</span><span class="v">Old − New &gt; 10 → H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 10, H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 10 (right-tailed, Δ<sub>0</sub> = 10).</span></div>
<div class="kv"><span class="k">assuming equal variances</span><span class="v">Pooled t (10.2 Case 1): compute s<sub>p</sub>², take √ for s<sub>p</sub>, df = n<sub>1</sub> + n<sub>2</sub> − 2 = 30.</span></div>
<div class="kv"><span class="k">do not assume equal variances</span><span class="v">Welch t (10.2 Case 2): SE<sub>W</sub> = √(s<sub>1</sub>²/n<sub>1</sub> + s<sub>2</sub>²/n<sub>2</sub>), df = ⌊ν⌋.</span></div>
<div class="kv"><span class="k">timed out (out of 800)</span><span class="v">Binary count → two-proportion z-test (pooled) + 95% CI (unpooled).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — do NOT carry assumptions from one sub-part to another.</strong> Part (a) has known σ (use z), part (b) assumes equal variances (pooled t), part (c) drops equal variances (Welch t), and part (d) switches to proportions (pooled for z<sub>0</sub>, unpooled for CI). Read the bold assumptions of each sub-part fresh.</p></div>

<h3>Hints — three levels, try first and open later</h3>
<p>Attempt every problem on paper first. Only peek at Level 1 when stuck, then Level 2, then Level 3.</p>
<table><thead><tr><th>Ex.</th><th>Level 1 — direction</th><th>Level 2 — tool</th><th>Level 3 — close to the solution</th></tr></thead><tbody>
<tr><td>1</td><td>Check pairing first, then mean vs proportion, then σ vs s</td><td>Equal var → df = n<sub>1</sub> + n<sub>2</sub> − 2; unequal → ⌊ν⌋; paired → n − 1</td><td>(a) z; (b) z, Δ<sub>0</sub> = 5; (c) pooled t; (d) Welch t; (e) paired t, df = 11; (f) 2-prop z</td></tr>
<tr><td>2</td><td>Known σ<sub>1</sub>, σ<sub>2</sub> → z; compute SE once and reuse it in parts 1–3</td><td>SE = √(σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>); n = (z/E)²(σ<sub>1</sub>² + σ<sub>2</sub>²)</td><td>SE = √(4 + 5) = 3; z<sub>0</sub> = 7.5/3 = 2.5; part 3: (7.5 − 3)/3 = 1.5</td></tr>
<tr><td>3</td><td>Equal variances → pooled t, df = 38</td><td>s<sub>p</sub>² = (17·3.2² + 21·3.8²)/38; W = 2·t<sub>0.025,38</sub>·SE<sub>p</sub></td><td>s<sub>p</sub>² = 477.32/38 ≈ 12.5611; s<sub>p</sub> ≈ 3.5442; SE ≈ 1.1264</td></tr>
<tr><td>4</td><td>Unequal variances → compute A = s<sub>1</sub>²/n<sub>1</sub> and B = s<sub>2</sub>²/n<sub>2</sub> first</td><td>ν = (A + B)² / (A²/11 + B²/19); floor down</td><td>A = 3.0, B = 13.6125; SE<sub>W</sub> ≈ 4.0758; ν ≈ 26.11 → 26</td></tr>
<tr><td>5</td><td>Two proportions: pooled for z<sub>0</sub>, unpooled for CI</td><td>p̂ = (42 + 54)/(600 + 500); SE<sub>CI</sub> uses p̂<sub>1</sub>, p̂<sub>2</sub> separately</td><td>p̂ = 96/1100 ≈ 0.0873; z<sub>0</sub> ≈ −2.2235; SE<sub>CI</sub> ≈ 0.01735</td></tr>
<tr><td>6</td><td>Same 8 endpoints → paired! Subtract row by row first</td><td>d = [9, 12, 14, 8, 16, 12, 8, 13]; df = 7</td><td>d̄ = 11.5, s<sub>d</sub> ≈ 2.9277, t<sub>0</sub> ≈ 11.11 vs wrong pooled t<sub>0</sub> ≈ 0.41</td></tr>
<tr><td>7</td><td>Check both P-value and magnitude of the effect in (a)</td><td>(b) μ<sub>1</sub> − μ<sub>2</sub> = Δ<sub>0</sub> rejected iff Δ<sub>0</sub> is outside the 95% CI</td><td>(a) z<sub>0</sub> ≈ 2.65, P ≈ 0.0079; (c) true SE = 2.0; (d) SE<sub>u</sub> = 0.0566 vs SE<sub>p</sub> = 0.0707</td></tr>
<tr><td>8</td><td>Treat (a)–(d) as four separate mini-problems</td><td>(a) √(324/36 + 196/49); (b) df = 30; (c) A = 1.6, B = 9.0; (d) p̂ = 50/1600</td><td>(a) z<sub>0</sub> = 5/√13 ≈ 1.387; (b) s<sub>p</sub> ≈ 10.116; (c) ν ≈ 19.77 → 19; (d) z<sub>0</sub> ≈ 2.012</td></tr>
</tbody></table>

<h3>4. Marking: home part + in-class presentation (total 10 points)</h3>
<p>Following the MAS291 syllabus, the home portion accounts for at most 50% and the in-class defence/board solution for at least 50%. Use this rubric to self-grade your Chapter 9 assignment.</p>
<table><thead><tr><th>Criterion</th><th>Detail</th><th>Points</th></tr></thead><tbody>
<tr><td><strong>Home</strong> — answers to the 8 exercises</td><td>0.5 each: right branch (z / pooled t / Welch t / paired / 2-prop), right H<sub>0</sub>/H<sub>1</sub> &amp; group order, correct numbers rounded cleanly</td><td>4.0</td></tr>
<tr><td><strong>Home</strong> — conditions &amp; Python verification</td><td>all conditions checked (equal/unequal var, 4 counts ≥ 5, df = ⌊ν⌋), Python script reproduces every hand calculation</td><td>1.0</td></tr>
<tr><td><strong>In class</strong> — board solution of one drawn problem</td><td>spot English keywords (0.5), pick exact SE &amp; df without mixing pooled/unpooled (1.0), accurate step-by-step arithmetic (1.0)</td><td>2.5</td></tr>
<tr><td><strong>In class</strong> — conclusion &amp; practical reading</td><td>correct wording ("reject / fail to reject H<sub>0</sub> at α"), clear direction of difference (which group is higher), practical vs statistical note</td><td>1.0</td></tr>
<tr><td><strong>In class</strong> — two oral follow-up questions</td><td>e.g. "why do we pool in the proportion test but not in the CI?", "why does Welch round ν down?", "why does independent t fail on paired data?"</td><td>1.5</td></tr>
<tr><td>Total</td><td>Home 5.0 + In class 5.0 (Project milestone 8 is tracked separately in the Computer Project)</td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>🛠 Project milestone 8 — compare two groups on your own dataset, and catch pooled t breaking under unequal variances</h3>
<p>This milestone continues the Computer Project topic you registered in <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">lesson 0.3</a> and analysed through Milestones 1–7 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-6-lab">Milestone 7 is in lesson 8.6</a>). Until now you studied ONE population. In Milestone 8 you split your dataset into <strong>two natural groups</strong> (Group 1 vs Group 2), treat both full groups as "populations" with known true μ<sub>1</sub>, μ<sub>2</sub>, σ<sub>1</sub>, σ<sub>2</sub>, p<sub>1</sub>, p<sub>2</sub>, and run two real-world experiments: (1) compare pooled t vs Welch t on one sample pair and across M = 2,000 simulated draws when H<sub>0</sub> is forced true with σ<sub>1</sub> ≠ σ<sub>2</sub>, and (2) compare two proportions with pooled z-test + unpooled 95% CI.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Split into 2 groups</span><span class="lz-d">Split your dataset (N<sub>1</sub> ≥ 100, N<sub>2</sub> ≥ 100) by a real factor (peak vs off-peak, Class A vs B, Branch 1 vs 2). Record true μ<sub>1</sub>, μ<sub>2</sub>, σ<sub>1</sub>, σ<sub>2</sub> and threshold proportions p<sub>1</sub>, p<sub>2</sub>.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">One sample pair</span><span class="lz-d">Draw n<sub>1</sub> = 35, n<sub>2</sub> = 25. Compute BOTH pooled t and Welch t (df = ⌊ν⌋) plus the 95% Welch CI; check if the CI captures true μ<sub>1</sub> − μ<sub>2</sub>.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Stress-test pooled vs Welch</span><span class="lz-d">Shift Group 2 by −(μ<sub>2</sub> − μ<sub>1</sub>) so H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> is TRUE while σ<sub>1</sub> ≠ σ<sub>2</sub> stays real. Run M = 2,000 draws for (40, 12), (25, 25), (12, 40) and count false alarms at α = 0.05.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Two-proportion comparison</span><span class="lz-d">Define a meaningful threshold (e.g. latency &gt; SLA), sample n<sub>1</sub> = n<sub>2</sub> = 120, check all 4 counts ≥ 5, run pooled z-test and unpooled 95% CI.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Write docs/milestone-8.md</span><span class="lz-d">Include both tables, hand-checked sample pair, and one paragraph separating statistical significance from practical importance for your topic.</span></div></div>
<h3>✅ Required</h3>
<ol>
<li>Partition your Computer Project dataset into two meaningful, non-overlapping groups (each N<sub>i</sub> ≥ 100; if your dataset is smaller, document why and keep the largest split possible). Record true μ<sub>1</sub>, μ<sub>2</sub>, σ<sub>1</sub>, σ<sub>2</sub> (<code>pstdev</code>) and the ratio σ<sub>large</sub> / σ<sub>small</sub>.</li>
<li>Draw ONE independent sample pair (n<sub>1</sub> = 35, n<sub>2</sub> = 25, fixed <code>random.seed</code>). Run BOTH pooled t and Welch t (with ⌊ν⌋) by hand and in Python; construct the 95% Welch CI for μ<sub>1</sub> − μ<sub>2</sub> and check whether it contains true μ<sub>1</sub> − μ<sub>2</sub>.</li>
<li>Null-shifted simulation (M ≥ 2,000, sampling with replacement via <code>random.choices</code>): shift Group 2 so both groups share the exact same mean (H<sub>0</sub> TRUE) while preserving their real spreads σ<sub>1</sub>, σ<sub>2</sub>. Build a 3-row table comparing the empirical α = 0.05 false-alarm rate of <strong>pooled t</strong> vs <strong>Welch t</strong> at (n<sub>1</sub>, n<sub>2</sub>) = (40, 12), (25, 25), and (12, 40).</li>
<li>Two-proportion analysis: pick a meaningful yes/no threshold, draw n<sub>1</sub> = n<sub>2</sub> = 120, verify all four counts ≥ 5, compute pooled p̂, z<sub>0</sub>, two-sided P-value, and the <strong>unpooled</strong> 95% CI for p<sub>1</sub> − p<sub>2</sub>. Check whether the CI captures true p<sub>1</sub> − p<sub>2</sub>.</li>
<li>Explain in 3–5 sentences why pooled t fails badly when the <em>smaller</em> sample comes from the <em>wider</em> variance group (and becomes overly conservative in the opposite direction), whereas Welch stays close to 0.05.</li>
<li>Write <code>docs/milestone-8.md</code> (1–2 pages) containing all outputs, tables, and a clear decision paragraph distinguishing <em>statistical significance</em> from <em>practical significance</em>.</li>
</ol>
<h3>⭐ Stretch (optional)</h3>
<ul>
<li>Add a paired-vs-independent experiment if your topic allows natural pairing (e.g., same API endpoints or same rooms measured in two months) and compare SE<sub>d</sub> with SE<sub>pooled</sub>.</li>
<li>Check empirical 95% CI coverage for p<sub>1</sub> − p<sub>2</sub> using unpooled SE vs mistakenly using pooled SE when n<sub>1</sub> ≠ n<sub>2</sub>.</li>
</ul>
<h3>🧭 What this milestone means for each suggested topic</h3>
<table><thead><tr><th>Topic</th><th>Two natural groups to compare</th><th>Two-proportion threshold</th></tr></thead><tbody>
<tr><td>API response time</td><td>Peak-hour traffic vs off-peak traffic (or v1 vs v2 endpoint)</td><td>Proportion of requests exceeding SLA (e.g. &gt; 200 ms)</td></tr>
<tr><td>Exam scores of a class</td><td>Morning section vs afternoon section (or two cohorts)</td><td>Proportion scoring ≥ 8.0 (or passing ≥ 5.0)</td></tr>
<tr><td>Room rent / ticket price</td><td>Listings &lt; 2 km from campus vs ≥ 2 km from campus</td><td>Proportion above a student budget threshold</td></tr>
<tr><td>Video views</td><td>Short videos (&lt; 10 min) vs long videos (≥ 10 min)</td><td>Proportion exceeding a target view milestone</td></tr>
<tr><td>Dormitory electricity</td><td>Summer months vs winter months (or Wing A vs Wing B)</td><td>Proportion of rooms exceeding the monthly allowance</td></tr>
<tr><td>Bus waiting time</td><td>Rush-hour departures vs midday departures</td><td>Proportion of waits longer than 10 minutes</td></tr>
<tr><td>Self-chosen topic</td><td>Any two meaningful sub-populations (N<sub>1</sub>, N<sub>2</sub> ≥ 100)</td><td>Any domain-relevant binary threshold</td></tr>
</tbody></table>
<h3>▶️ A runnable example — sample topic "Order prep time at two branches of a coffee shop" (simulated data)</h3>
<p>This sample topic is deliberately outside the suggested list: it shows the exact workflow on simulated data (Branch 1 has tight spread σ<sub>1</sub> ≈ 0.91 min; Branch 2 has wide spread σ<sub>2</sub> ≈ 2.27 min). Output is pasted verbatim from a real Python run.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, pstdev, stdev
from tk import *

random.seed(9701)
# Simulated data: order prep time (minutes) at 2 coffee-shop branches (N1 = 250, N2 = 250)
branch1 = [round(max(1.2, random.gauss(4.4, 0.9)), 2) for _ in range(250)]
branch2 = [round(max(1.2, random.gauss(5.1, 2.5)), 2) for _ in range(250)]

mu1, sg1 = mean(branch1), pstdev(branch1)
mu2, sg2 = mean(branch2), pstdev(branch2)
SLOW = 5.2
p1_true = sum(1 for v in branch1 if v &gt; SLOW) / len(branch1)
p2_true = sum(1 for v in branch2 if v &gt; SLOW) / len(branch2)
print("Quan ca phe (mo phong): N1 = 250, N2 = 250")
print("Chi nhanh 1: mu1 =", round(mu1, 3), " sigma1 =", round(sg1, 3), " p1(&gt;5.2p) =", round(p1_true, 4))
print("Chi nhanh 2: mu2 =", round(mu2, 3), " sigma2 =", round(sg2, 3), " p2(&gt;5.2p) =", round(p2_true, 4))
print("Hieu that: mu1 - mu2 =", round(mu1 - mu2, 3), " | p1 - p2 =", round(p1_true - p2_true, 4))

def pooled_t_pval(s1_lst, s2_lst):
    n1, n2 = len(s1_lst), len(s2_lst)
    x1, x2 = mean(s1_lst), mean(s2_lst)
    v1, v2 = stdev(s1_lst)**2, stdev(s2_lst)**2
    df = n1 + n2 - 2
    sp = math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / df)
    se = sp * math.sqrt(1 / n1 + 1 / n2)
    t0 = (x1 - x2) / se
    p = 2 * (1 - t_cdf(abs(t0), df))
    return t0, df, se, p

def welch_t_pval(s1_lst, s2_lst):
    n1, n2 = len(s1_lst), len(s2_lst)
    x1, x2 = mean(s1_lst), mean(s2_lst)
    a = stdev(s1_lst)**2 / n1
    b = stdev(s2_lst)**2 / n2
    se = math.sqrt(a + b)
    t0 = (x1 - x2) / se
    nu = (a + b)**2 / (a**2 / (n1 - 1) + b**2 / (n2 - 1))
    df = math.floor(nu)
    p = 2 * (1 - t_cdf(abs(t0), df))
    return t0, df, se, p

print("--- Buoc 1: Mot cap mau (n1 = 35, n2 = 25), so sanh t gop vs t Welch ---")
smp1 = random.sample(branch1, 35)
smp2 = random.sample(branch2, 25)
diff_smp = mean(smp1) - mean(smp2)
t_p, df_p, se_p, p_p = pooled_t_pval(smp1, smp2)
t_w, df_w, se_w, p_w = welch_t_pval(smp1, smp2)
crit_w = t_ppf(0.975, df_w)
print("x1 =", round(mean(smp1), 3), " s1 =", round(stdev(smp1), 3), "| x2 =", round(mean(smp2), 3), " s2 =", round(stdev(smp2), 3))
print("t gop:   t0 =", round(t_p, 4), " df =", df_p, " P(2p) =", round(p_p, 4))
print("t Welch: t0* =", round(t_w, 4), " df =", df_w, " P(2p) =", round(p_w, 4))
print("KTC 95% Welch cho mu1 - mu2: (", round(diff_smp - crit_w * se_w, 4), ",", round(diff_smp + crit_w * se_w, 4), ")")

print("--- Buoc 2: Dich branch2 ve cung trung binh voi branch1 (H0 DUNG, sigma1 != sigma2), M = 2000 ---")
b2_null = [v - (mu2 - mu1) for v in branch2]
M = 2000
print("  (n1, n2)   | bao dong gia t gop | bao dong gia t Welch | (ly thuyet 0.05)")
for n1, n2 in ((40, 12), (25, 25), (12, 40)):
    rej_p = rej_w = 0
    for _ in range(M):
        a = random.choices(branch1, k=n1)
        b = random.choices(b2_null, k=n2)
        if pooled_t_pval(a, b)[3] &lt;= 0.05:
            rej_p += 1
        if welch_t_pval(a, b)[3] &lt;= 0.05:
            rej_w += 1
    print(f"  ({n1:2d}, {n2:2d})   |       {rej_p / M:10.4f}   |         {rej_w / M:10.4f}   |")

print("--- Buoc 3: Kiem dinh &amp; KTC hai ty le (don cho &gt; 5.2 phut), n1 = 120, n2 = 120 ---")
g1 = random.sample(branch1, 120)
g2 = random.sample(branch2, 120)
x1 = sum(1 for v in g1 if v &gt; SLOW)
x2 = sum(1 for v in g2 if v &gt; SLOW)
p1, p2 = x1 / 120, x2 / 120
pp = (x1 + x2) / 240
se_pool = math.sqrt(pp * (1 - pp) * (1 / 120 + 1 / 120))
z0 = (p1 - p2) / se_pool
pval = 2 * (1 - z_cdf(abs(z0)))
se_ci = math.sqrt(p1 * (1 - p1) / 120 + p2 * (1 - p2) / 120)
z95 = z_ppf(0.975)
print("x1 =", x1, "(p1 =", round(p1, 4), ")  x2 =", x2, "(p2 =", round(p2, 4), ")  p_pool =", round(pp, 4))
print("z0 =", round(z0, 4), " P(2p) =", round(pval, 4))
print("KTC 95% (khong gop): (", round(p1 - p2 - z95 * se_ci, 4), ",", round(p1 - p2 + z95 * se_ci, 4), ")")
print("KTC chua hieu that", round(p1_true - p2_true, 4), "?", (p1 - p2 - z95 * se_ci) &lt;= (p1_true - p2_true) &lt;= (p1 - p2 + z95 * se_ci))</code></pre>
<div class="out">Quan ca phe (mo phong): N1 = 250, N2 = 250
Chi nhanh 1: mu1 = 4.373  sigma1 = 0.913  p1(&gt;5.2p) = 0.176
Chi nhanh 2: mu2 = 5.476  sigma2 = 2.274  p2(&gt;5.2p) = 0.548
Hieu that: mu1 - mu2 = -1.103  | p1 - p2 = -0.372
--- Buoc 1: Mot cap mau (n1 = 35, n2 = 25), so sanh t gop vs t Welch ---
x1 = 4.331  s1 = 1.073 | x2 = 5.331  s2 = 2.046
t gop:   t0 = -2.4606  df = 58  P(2p) = 0.0169
t Welch: t0* = -2.2334  df = 33  P(2p) = 0.0324
KTC 95% Welch cho mu1 - mu2: ( -1.9098 , -0.089 )
--- Buoc 2: Dich branch2 ve cung trung binh voi branch1 (H0 DUNG, sigma1 != sigma2), M = 2000 ---
  (n1, n2)   | bao dong gia t gop | bao dong gia t Welch | (ly thuyet 0.05)
  (40, 12)   |           0.2075   |             0.0570   |
  (25, 25)   |           0.0605   |             0.0580   |
  (12, 40)   |           0.0030   |             0.0500   |
--- Buoc 3: Kiem dinh &amp; KTC hai ty le (don cho &gt; 5.2 phut), n1 = 120, n2 = 120 ---
x1 = 22 (p1 = 0.1833 )  x2 = 63 (p2 = 0.525 )  p_pool = 0.3542
z0 = -5.5337  P(2p) = 0.0
KTC 95% (khong gop): ( -0.4547 , -0.2286 )
KTC chua hieu that -0.372 ? True</div>
<p>Look closely at Step 2 — it is one of the most eye-opening tables in the entire course. Both branches have the <em>exact same true mean</em> after shifting, yet σ<sub>2</sub> = 2.274 is 2.5× larger than σ<sub>1</sub> = 0.913. When the noisier branch gets the smaller sample (n<sub>1</sub> = 40, n<sub>2</sub> = 12), pooled t gives <strong>20.75%</strong> false alarms — more than 4× the promised 5%! Flip the sample sizes to (12, 40) and pooled t drops to <strong>0.30%</strong> (nearly blind to real differences). Across ALL three rows, Welch stays right near 5% (0.0570, 0.0580, 0.0500). Meanwhile in Step 3, Branch 1 has 18.33% slow orders vs 52.50% at Branch 2 (z<sub>0</sub> = −5.5337), and the unpooled 95% CI (−0.4547, −0.2286) cleanly captures the true difference −0.372.</p>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>Your dataset is split into two meaningful groups with true μ<sub>1</sub>, μ<sub>2</sub>, σ<sub>1</sub>, σ<sub>2</sub>, p<sub>1</sub>, p<sub>2</sub> recorded.</li><li>The null-shifted table compares pooled t vs Welch t across three sample-size pairs (40, 12), (25, 25), (12, 40) with M ≥ 2,000 and explains the pattern in plain words.</li><li>The one-sample pair (means) and two-proportion test/CI both verify every condition and check whether each 95% CI contains the true difference.</li><li><code>docs/milestone-8.md</code> separates statistical significance from practical significance and never writes "accept H<sub>0</sub>".</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + commit/tag for Milestone 8 (including the Python script and <code>docs/milestone-8.md</code>)</li><li>screenshot or pasted output of the pooled-vs-Welch table and the two-proportion results</li></ul>
<p>Paste the repository link (and commit/tag) into the submission box below this lesson, tick the "Done when" items, and mark the milestone complete.</p>

<h3>✅ Reference solutions (read only after you have tried)</h3>
<p>Every solution follows the seven-step workflow; final numbers are in <strong>bold</strong>, followed immediately by a real Python verification run. Whenever table-rounded critical values (e.g. z<sub>0.025</sub> = 1.96 or t<sub>0.025,38</sub> = 2.024) differ in the last digit from Python's exact quantile, both are shown and clearly explained.</p>

<h3>Solution to Exercise 1</h3>
<p>(a) Known σ<sub>1</sub>, σ<sub>2</sub>, "differ": parameter <strong>μ<sub>1</sub> − μ<sub>2</sub></strong>, H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0, H<sub>1</sub>: <strong>μ<sub>1</sub> − μ<sub>2</sub> ≠ 0</strong>, branch <strong>two-mean z (10.1)</strong>.<br>
(b) Known σ<sub>1</sub>, σ<sub>2</sub>, Region 1 latency exceeds Region 2 by more than 5 ms (slower): parameter <strong>μ<sub>1</sub> − μ<sub>2</sub></strong>, H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 5, H<sub>1</sub>: <strong>μ<sub>1</sub> − μ<sub>2</sub> &gt; 5</strong>, branch <strong>two-mean z with Δ<sub>0</sub> = 5 (10.1)</strong>.<br>
(c) Unknown σ, "assume equal variances", "less than": parameter <strong>μ<sub>1</sub> − μ<sub>2</sub></strong>, H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0, H<sub>1</sub>: <strong>μ<sub>1</sub> − μ<sub>2</sub> &lt; 0</strong>, branch <strong>pooled t (10.2 Case 1)</strong>, <strong>df = n<sub>1</sub> + n<sub>2</sub> − 2</strong>.<br>
(d) Unknown σ, "do not assume equal variances", "differ": parameter <strong>μ<sub>1</sub> − μ<sub>2</sub></strong>, H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0, H<sub>1</sub>: <strong>μ<sub>1</sub> − μ<sub>2</sub> ≠ 0</strong>, branch <strong>Welch t (10.2 Case 2)</strong>, <strong>df = ⌊ν⌋</strong> (rounded down).<br>
(e) Same 12 students before/after: parameter <strong>μ<sub>D</sub></strong> (mean gain After − Before), H<sub>0</sub>: μ<sub>D</sub> = 0, H<sub>1</sub>: <strong>μ<sub>D</sub> &gt; 0</strong>, branch <strong>paired t (10.4, lesson 9.3)</strong>, <strong>df = 12 − 1 = 11</strong>.<br>
(f) Defective counts in two shifts: parameter <strong>p<sub>1</sub> − p<sub>2</sub></strong>, H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, H<sub>1</sub>: <strong>p<sub>1</sub> ≠ p<sub>2</sub></strong>, branch <strong>two-proportion pooled z (10.6)</strong>.<br>
(g) Swapping Group 1 ↔ Group 2 negates the numerator while leaving the denominator unchanged, so z<sub>0</sub> flips sign (<strong>+2.0000</strong> vs <strong>−2.0000</strong>), while the two-sided P-value stays identical (<strong>0.0455</strong>); for a ONE-sided test, you must also flip the inequality in H<sub>1</sub> to preserve the same real-world claim.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 1: Branch classification + verifying group-order sign flip
cases = [
    ("(a) Biet sigma1, sigma2; hoi 'khac nhau'", "mu1 - mu2", "H0: mu1 - mu2 = 0", "H1: mu1 - mu2 != 0", "z0 (10.1)", "-"),
    ("(b) Biet sigma1, sigma2; 'cao hon Cum 2 hon 5 ms (cham hon)'", "mu1 - mu2", "H0: mu1 - mu2 = 5", "H1: mu1 - mu2 &gt; 5", "z0 (10.1)", "-"),
    ("(c) Chi co s1, s2; 'gia su phuong sai bang nhau'", "mu1 - mu2", "H0: mu1 - mu2 = 0", "H1: mu1 - mu2 &lt; 0", "t0 gop (10.2 C1)", "n1 + n2 - 2"),
    ("(d) Chi co s1, s2; 'khong gia su phuong sai bang nhau'", "mu1 - mu2", "H0: mu1 - mu2 = 0", "H1: mu1 - mu2 != 0", "t0* Welch (10.2 C2)", "floor(nu)"),
    ("(e) Cung 12 sinh vien do truoc va sau on tap", "mu_D", "H0: mu_D = 0", "H1: mu_D &gt; 0", "t0 mau cap (10.4)", "12 - 1 = 11"),
    ("(f) Hai ca san xuat dem so san pham loi", "p1 - p2", "H0: p1 = p2", "H1: p1 != p2", "z0 ty le gop (10.6)", "-"),
]
for name, param, h0, h1, stat, df in cases:
    print(name)
    print("   Tham so:", param, "|", h0, "|", h1, "| Thong ke:", stat, "| df:", df)

x1, x2, s1, s2, n1, n2 = 75.0, 71.0, 6.0, 8.0, 25, 25
se = math.sqrt(s1**2 / n1 + s2**2 / n2)
z_12 = (x1 - x2) / se
z_21 = (x2 - x1) / se
print("--- Doi thu tu nhom 1 &lt;-&gt; 2 ---")
print("Nhom 1 - Nhom 2: z0 =", round(z_12, 4), " P(2p) =", round(2 * (1 - z_cdf(abs(z_12))), 4))
print("Nhom 2 - Nhom 1: z0 =", round(z_21, 4), " P(2p) =", round(2 * (1 - z_cdf(abs(z_21))), 4))</code></pre>
<div class="out">(a) Biet sigma1, sigma2; hoi 'khac nhau'
   Tham so: mu1 - mu2 | H0: mu1 - mu2 = 0 | H1: mu1 - mu2 != 0 | Thong ke: z0 (10.1) | df: -
(b) Biet sigma1, sigma2; 'cao hon Cum 2 hon 5 ms (cham hon)'
   Tham so: mu1 - mu2 | H0: mu1 - mu2 = 5 | H1: mu1 - mu2 &gt; 5 | Thong ke: z0 (10.1) | df: -
(c) Chi co s1, s2; 'gia su phuong sai bang nhau'
   Tham so: mu1 - mu2 | H0: mu1 - mu2 = 0 | H1: mu1 - mu2 &lt; 0 | Thong ke: t0 gop (10.2 C1) | df: n1 + n2 - 2
(d) Chi co s1, s2; 'khong gia su phuong sai bang nhau'
   Tham so: mu1 - mu2 | H0: mu1 - mu2 = 0 | H1: mu1 - mu2 != 0 | Thong ke: t0* Welch (10.2 C2) | df: floor(nu)
(e) Cung 12 sinh vien do truoc va sau on tap
   Tham so: mu_D | H0: mu_D = 0 | H1: mu_D &gt; 0 | Thong ke: t0 mau cap (10.4) | df: 12 - 1 = 11
(f) Hai ca san xuat dem so san pham loi
   Tham so: p1 - p2 | H0: p1 = p2 | H1: p1 != p2 | Thong ke: z0 ty le gop (10.6) | df: -
--- Doi thu tu nhom 1 &lt;-&gt; 2 ---
Nhom 1 - Nhom 2: z0 = 2.0  P(2p) = 0.0455
Nhom 2 - Nhom 1: z0 = -2.0  P(2p) = 0.0455</div>

<h3>Solution to Exercise 2</h3>
<p><strong>Steps 1–2 &amp; 5 (Design &amp; conditions):</strong> Two independent samples comparing two means (μ<sub>1</sub> − μ<sub>2</sub>); population σ<sub>1</sub> = 12 ms and σ<sub>2</sub> = 15 ms are known and both samples are large (n<sub>1</sub> = 36 ≥ 30, n<sub>2</sub> = 45 ≥ 30) → Montgomery 10.1 (z-test). Lock Group 1 = Cluster 1 (n<sub>1</sub> = 36, x̄<sub>1</sub> = 148.5), Group 2 = Cluster 2 (n<sub>2</sub> = 45, x̄<sub>2</sub> = 141.0).<br>
<strong>1) Two-sided z-test:</strong><br>
<em>Step 3 (Hypotheses &amp; α):</em> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0, α = 0.05.<br>
<em>Step 4 (Branch &amp; rejection rule):</em> Two-mean z-test (10.1); reject H<sub>0</sub> if |z<sub>0</sub>| &gt; z<sub>0.025</sub> = 1.96 (or two-sided P-value ≤ 0.05).<br>
<em>Step 6 (Compute):</em> x̄<sub>1</sub> − x̄<sub>2</sub> = 148.5 − 141.0 = 7.5 ms; SE = √(12²/36 + 15²/45) = √(144/36 + 225/45) = √(4 + 5) = √9 = <strong>3.0000 ms</strong>; z<sub>0</sub> = (7.5 − 0) / 3.0 = <strong>2.5000</strong>; two-sided P-value = 2 · [1 − Φ(2.50)] = 2 · (1 − 0.9938) = <strong>0.0124</strong>.<br>
<em>Step 7 (Conclude):</em> Because |2.5000| &gt; 1.96 (and P = 0.0124 ≤ 0.05), <strong>reject H<sub>0</sub></strong>. In context, at α = 0.05 there is strong evidence that the two server clusters have different mean API response times (Cluster 1 is slower).<br>
<strong>2)</strong> 95% CI (using table z<sub>0.025</sub> = 1.96): 7.5 ± 1.96 × 3.0 = 7.5 ± 5.88 = <strong>(1.6200, 13.3800) ms</strong> (Python with exact 1.95996 gives (1.6201, 13.3799), differing by 0.0001 due to table rounding).<br>
Total width W = 2 × 5.88 = <strong>11.7600 ms</strong>. The interval does NOT contain 0, which matches rejecting H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 in part 1.<br>
<strong>3) Right-tailed z-test with Δ<sub>0</sub> = 3:</strong><br>
<em>Step 3 (Hypotheses &amp; α):</em> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 3 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 3 (right-tailed, Δ<sub>0</sub> = 3), α = 0.05.<br>
<em>Step 4 (Rejection rule):</em> Reject H<sub>0</sub> if z<sub>0</sub> &gt; z<sub>0.05</sub> = 1.645 (or right-tailed P ≤ 0.05).<br>
<em>Step 6 (Compute):</em> z<sub>0</sub> = (7.5 − 3) / 3.0 = 4.5 / 3.0 = <strong>1.5000</strong>; right-tailed P = 1 − Φ(1.50) = <strong>0.0668</strong>.<br>
<em>Step 7 (Conclude):</em> Because 1.5000 &lt; 1.645 (and P = 0.0668 &gt; 0.05), <strong>fail to reject H<sub>0</sub></strong>. In context, at α = 0.05 we do not have sufficient evidence that Cluster 1 is slower than Cluster 2 by more than 3 ms.<br>
<strong>4)</strong> Equal sample size for 95% CI with E = 4: n = (1.96 / 4)² × (12² + 15²) = 0.2401 × (144 + 225) = 0.2401 × 369 = 88.5969 → always round UP to <strong>n = 89 requests per cluster</strong> (178 total).</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 2 (Montgomery 10.1): Two API clusters with known sigma1 = 12, sigma2 = 15
n1, x1, sigma1 = 36, 148.5, 12.0
n2, x2, sigma2 = 45, 141.0, 15.0
diff = x1 - x2
se = math.sqrt(sigma1**2 / n1 + sigma2**2 / n2)
z0_a = diff / se
p_a_py = 2 * (1 - z_cdf(abs(z0_a)))
z_tab = 1.96
z_py = z_ppf(0.975)

print("1) x1 - x2 =", diff, " SE =", round(se, 4), " z0 =", round(z0_a, 4))
print("   z_0.025 (bang) =", z_tab, " |z0| &gt; 1.96 -&gt; bac bo?", abs(z0_a) &gt; z_tab)
print("   P-value (hai phia, Python) =", round(p_a_py, 4), " (bang Phi(2.50)=0.9938 -&gt; 0.0124)")

lo_tab, hi_tab = diff - z_tab * se, diff + z_tab * se
lo_py, hi_py = diff - z_py * se, diff + z_py * se
print("2) KTC 95% (bang z=1.96): (", round(lo_tab, 4), ",", round(hi_tab, 4), ")  W =", round(hi_tab - lo_tab, 4))
print("   KTC 95% (Python):      (", round(lo_py, 4), ",", round(hi_py, 4), ")  W =", round(hi_py - lo_py, 4))
print("   KTC chua 0?", lo_py &lt;= 0 &lt;= hi_py)

d0 = 3.0
z0_c = (diff - d0) / se
p_c = 1 - z_cdf(z0_c)
print("3) H1: mu1 - mu2 &gt; 3: z0 =", round(z0_c, 4), " z_0.05 = 1.645  bac bo?", z0_c &gt; 1.645)
print("   P-value (duoi phai) =", round(p_c, 4))

E = 4.0
n_tab = (z_tab / E)**2 * (sigma1**2 + sigma2**2)
n_py = (z_py / E)**2 * (sigma1**2 + sigma2**2)
print("4) Co mau E = 4 (bang z=1.96): n =", round(n_tab, 4), "-&gt; lam tron len", math.ceil(n_tab))
print("   Co mau E = 4 (Python):      n =", round(n_py, 4), "-&gt; lam tron len", math.ceil(n_py))</code></pre>
<div class="out">1) x1 - x2 = 7.5  SE = 3.0  z0 = 2.5
   z_0.025 (bang) = 1.96  |z0| &gt; 1.96 -&gt; bac bo? True
   P-value (hai phia, Python) = 0.0124  (bang Phi(2.50)=0.9938 -&gt; 0.0124)
2) KTC 95% (bang z=1.96): ( 1.62 , 13.38 )  W = 11.76
   KTC 95% (Python):      ( 1.6201 , 13.3799 )  W = 11.7598
   KTC chua 0? False
3) H1: mu1 - mu2 &gt; 3: z0 = 1.5  z_0.05 = 1.645  bac bo? False
   P-value (duoi phai) = 0.0668
4) Co mau E = 4 (bang z=1.96): n = 88.5969 -&gt; lam tron len 89
   Co mau E = 4 (Python):      n = 88.5936 -&gt; lam tron len 89</div>

<h3>Solution to Exercise 3</h3>
<p><strong>Steps 1–5 (Setup &amp; rejection rule):</strong> Two independent samples from normal populations comparing two means (μ<sub>1</sub> − μ<sub>2</sub>); unknown σ with equal variances assumed → pooled t-test (Montgomery 10.2 Case 1). Lock Group 1 = Machine 1 (n<sub>1</sub> = 18, x̄<sub>1</sub> = 42.6, s<sub>1</sub> = 3.2), Group 2 = Machine 2 (n<sub>2</sub> = 22, x̄<sub>2</sub> = 39.8, s<sub>2</sub> = 3.8). <em>Step 3:</em> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 0 (right-tailed), α = 0.05. <em>Steps 4–5:</em> Normal populations satisfied, df = n<sub>1</sub> + n<sub>2</sub> − 2 = 38; reject H<sub>0</sub> if t<sub>0</sub> &gt; t<sub>0.05,38</sub> = 1.686 (or right-tailed P ≤ 0.05).<br>
<strong>1) (Steps 5–6):</strong> df = 18 + 22 − 2 = <strong>38</strong>.<br>
s<sub>p</sub>² = [17 × 3.2² + 21 × 3.8²] / 38 = [17 × 10.24 + 21 × 14.44] / 38 = (174.08 + 303.24) / 38 = 477.32 / 38 = <strong>12.5611</strong>.<br>
s<sub>p</sub> = √12.5611 = <strong>3.5442 mm</strong> (sanity check: 3.2 &lt; 3.5442 &lt; 3.8, slightly closer to 3.8 because n<sub>2</sub> = 22 &gt; n<sub>1</sub> = 18).<br>
<strong>2) (Steps 6–7):</strong> SE<sub>p</sub> = 3.5442 × √(1/18 + 1/22) = 3.5442 × √(40/396) = 3.5442 × 0.31782 = <strong>1.1264 mm</strong>.<br>
t<sub>0</sub> = (42.6 − 39.8) / 1.1264 = 2.8 / 1.1264 = <strong>2.4858</strong>.<br>
Table bracket: because t<sub>0.01,38</sub> = 2.429 &lt; 2.4858 &lt; t<sub>0.005,38</sub> = 2.712, the right-tailed P-value satisfies <strong>0.005 &lt; P &lt; 0.01</strong>. Python gives exact <strong>P = 0.0087</strong>.<br>
<em>Step 7 (Conclude):</em> Because t<sub>0</sub> = 2.4858 &gt; t<sub>0.05,38</sub> = 1.686 (and P = 0.0087 ≤ 0.05), <strong>reject H<sub>0</sub></strong>. In context, at α = 0.05 there is strong evidence that Machine 1 produces bolts with a greater mean length than Machine 2.<br>
<strong>3)</strong> 95% CI (using table t<sub>0.025,38</sub> = 2.024): 2.8 ± 2.024 × 1.1264 = 2.8 ± 2.2798 = <strong>(0.5202, 5.0798) mm</strong>; total width W = 2 × 2.2798 = <strong>4.5597 mm</strong> (Python exact t = 2.0244 gives W = 4.5606 mm, a 0.0009 difference from table rounding).<br>
<strong>4)</strong> Traps: naive average gives 3.5000 (misses the weighting); forgetting √ plugs s<sub>p</sub>² = 12.5611 into SE → SE = 3.9922 and t<sub>0</sub> collapses to 0.7014 (falsely failing to reject!); wrong df = 40 gives t<sub>0.025,40</sub> = 2.021 instead of 2.024.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 3 (Montgomery 10.2 Case 1): Pooled t for two CNC machines
n1, x1, s1 = 18, 42.6, 3.2
n2, x2, s2 = 22, 39.8, 3.8
df = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
sp = math.sqrt(sp2)
se = sp * math.sqrt(1 / n1 + 1 / n2)
t0 = (x1 - x2) / se
p_right = 1 - t_cdf(t0, df)

print("1) df =", df, " sp^2 =", round(sp2, 4), " sp =", round(sp, 4))
print("2) SE =", round(se, 4), " t0 =", round(t0, 4))
print("   t_0.05,38 =", round(t_ppf(0.95, df), 3), " t_0.01,38 =", round(t_ppf(0.99, df), 3), " t_0.005,38 =", round(t_ppf(0.995, df), 3))
print("   P-value (duoi phai, Python) =", round(p_right, 4))

t_tab = 2.024
t_py = t_ppf(0.975, df)
lo_tab, hi_tab = (x1 - x2) - t_tab * se, (x1 - x2) + t_tab * se
lo_py, hi_py = (x1 - x2) - t_py * se, (x1 - x2) + t_py * se
print("3) KTC 95% (bang t=2.024): (", round(lo_tab, 4), ",", round(hi_tab, 4), ")  W =", round(hi_tab - lo_tab, 4))
print("   KTC 95% (Python):       (", round(lo_py, 4), ",", round(hi_py, 4), ")  W =", round(hi_py - lo_py, 4))

sp_naive = (s1 + s2) / 2
se_no_sqrt = sp2 * math.sqrt(1 / n1 + 1 / n2)
print("4) Bay: trung binh cong s =", round(sp_naive, 4), "(lech khoi sp =", round(sp, 4), ")")
print("   Bay: quen lay can (dung sp^2) -&gt; SE =", round(se_no_sqrt, 4), " t0 =", round((x1 - x2) / se_no_sqrt, 4))
print("   Bay: df = n1 + n2 = 40 -&gt; t_0.025,40 =", round(t_ppf(0.975, 40), 3), "(khac t_0.025,38 =", round(t_py, 3), ")")</code></pre>
<div class="out">1) df = 38  sp^2 = 12.5611  sp = 3.5442
2) SE = 1.1264  t0 = 2.4858
   t_0.05,38 = 1.686  t_0.01,38 = 2.429  t_0.005,38 = 2.712
   P-value (duoi phai, Python) = 0.0087
3) KTC 95% (bang t=2.024): ( 0.5202 , 5.0798 )  W = 4.5597
   KTC 95% (Python):       ( 0.5197 , 5.0803 )  W = 4.5606
4) Bay: trung binh cong s = 3.5 (lech khoi sp = 3.5442 )
   Bay: quen lay can (dung sp^2) -&gt; SE = 3.9922  t0 = 0.7014
   Bay: df = n1 + n2 = 40 -&gt; t_0.025,40 = 2.021 (khac t_0.025,38 = 2.024 )</div>

<h3>Solution to Exercise 4</h3>
<p><strong>Steps 1–5 (Setup &amp; rejection rule):</strong> Two independent samples from approximately normal populations comparing two means (μ<sub>1</sub> − μ<sub>2</sub>); unknown σ, unequal variances → Welch t-test (Montgomery 10.2 Case 2). Lock Group 1 = Engine A (n<sub>1</sub> = 12, x̄<sub>1</sub> = 78.4, s<sub>1</sub> = 6.0), Group 2 = Engine B (n<sub>2</sub> = 20, x̄<sub>2</sub> = 69.2, s<sub>2</sub> = 16.5). <em>Step 3:</em> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0 (two-sided), α = 0.05. <em>Steps 4–5:</em> Approximate normality satisfied; with df = ⌊ν⌋ = 26 (computed below), reject H<sub>0</sub> if |t<sub>0</sub>*| &gt; t<sub>0.025,26</sub> = 2.056 (or two-sided P ≤ 0.05).<br>
<strong>1) (Steps 5–6):</strong> A = s<sub>1</sub>² / n<sub>1</sub> = 36 / 12 = <strong>3.0000</strong>; B = s<sub>2</sub>² / n<sub>2</sub> = 272.25 / 20 = <strong>13.6125</strong>.<br>
SE<sub>W</sub> = √(3.0000 + 13.6125) = √16.6125 = <strong>4.0758 ms</strong>.<br>
t<sub>0</sub>* = (78.4 − 69.2) / 4.0758 = 9.2 / 4.0758 = <strong>2.2572</strong>.<br>
ν = (16.6125)² / (3.0² / 11 + 13.6125² / 19) = 275.9752 / (0.8182 + 9.7526) = 275.9752 / 10.5708 = 26.1073 → round DOWN to <strong>⌊ν⌋ = 26</strong> (sanity check: min(11, 19) = 11 ≤ 26 ≤ 30 ✓).<br>
<strong>2) (Steps 6–7):</strong> Two-sided α = 0.05: |t<sub>0</sub>*| = 2.2572 &gt; t<sub>0.025,26</sub> = 2.056 and exact P-value = <strong>0.0326</strong> ≤ 0.05. <em>Step 7 (Conclude):</em> <strong>Reject H<sub>0</sub></strong>. In context, at α = 0.05 there is sufficient evidence that Engine A and Engine B have different mean query times under heavy traffic (Engine A is slower on average).<br>
<strong>3)</strong> 95% CI (table t = 2.056): 9.2 ± 2.056 × 4.0758 = 9.2 ± 8.3799 = <strong>(0.8201, 17.5799) ms</strong> (Python exact t = 2.0555 gives (0.8220, 17.5780)). Does not contain 0, matching part 2.<br>
<strong>4)</strong> Wrong pooled t (df = 30): s<sub>p</sub>² = (11×36 + 19×272.25)/30 = 185.625, s<sub>p</sub> = 13.6244, SE<sub>p</sub> = 4.9749, t<sub>0</sub> = <strong>1.8493</strong> &lt; t<sub>0.025,30</sub> = 2.042, P = <strong>0.0743</strong> → <em>falsely fails to reject H<sub>0</sub> — the exact opposite of Welch!</em> Why? Because s<sub>p</sub>² weights each sample variance by (n − 1), the larger sample (n<sub>2</sub> = 20, df = 19) with the much larger variance (s<sub>2</sub>² = 272.25) pulls s<sub>p</sub>² sharply upward (≈ 185.6 vs Engine A's own s<sub>1</sub>² = 36). Replacing both variances with that single s<sub>p</sub>² ≈ 185.6 assigns Group 1 (which has only n<sub>1</sub> = 12 observations) a variance term of 185.6/12 ≈ 15.47 instead of 36/12 = 3.00, inflating SE<sub>p</sub> from 4.0758 to 4.9749 and shrinking t<sub>0</sub> from 2.2572 down to 1.8493.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 4 (Montgomery 10.2 Case 2): Welch t for two database engines
n1, x1, s1 = 12, 78.4, 6.0
n2, x2, s2 = 20, 69.2, 16.5
a = s1**2 / n1
b = s2**2 / n2
se_w = math.sqrt(a + b)
t0_w = (x1 - x2) / se_w
nu_raw = (a + b)**2 / (a**2 / (n1 - 1) + b**2 / (n2 - 1))
df_w = math.floor(nu_raw)
p_w = 2 * (1 - t_cdf(abs(t0_w), df_w))
p_w_exact_df = 2 * (1 - t_cdf(abs(t0_w), nu_raw))

print("1) A = s1^2/n1 =", round(a, 4), " B = s2^2/n2 =", round(b, 4))
print("   SE_W =", round(se_w, 4), " t0* =", round(t0_w, 4))
print("   nu_raw =", round(nu_raw, 4), "-&gt; lam tron XUONG floor(nu) =", df_w)
t_tab = 2.056
t_py = t_ppf(0.975, df_w)
print("2) t_0.025,26 (bang) =", t_tab, " (Python:", round(t_py, 4), ")  |t0*| &gt; t_crit?", abs(t0_w) &gt; t_tab)
print("   P-value (2 phia, df=26) =", round(p_w, 4), " (neu giu nu thuc:", round(p_w_exact_df, 4), ")")

lo_tab, hi_tab = (x1 - x2) - t_tab * se_w, (x1 - x2) + t_tab * se_w
lo_py, hi_py = (x1 - x2) - t_py * se_w, (x1 - x2) + t_py * se_w
print("3) KTC 95% (bang t=2.056): (", round(lo_tab, 4), ",", round(hi_tab, 4), ")")
print("   KTC 95% (Python):       (", round(lo_py, 4), ",", round(hi_py, 4), ")")

df_p = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_p
sp = math.sqrt(sp2)
se_p = sp * math.sqrt(1 / n1 + 1 / n2)
t0_p = (x1 - x2) / se_p
p_p = 2 * (1 - t_cdf(abs(t0_p), df_p))
print("4) Neu dung NHAM t gop: sp =", round(sp, 4), " SE_p =", round(se_p, 4), " t0 =", round(t0_p, 4))
print("   df =", df_p, " t_0.025,30 =", round(t_ppf(0.975, df_p), 3), " P-value =", round(p_p, 4), "-&gt; KHONG bac bo (nguoc han Welch!)")</code></pre>
<div class="out">1) A = s1^2/n1 = 3.0  B = s2^2/n2 = 13.6125
   SE_W = 4.0758  t0* = 2.2572
   nu_raw = 26.1073 -&gt; lam tron XUONG floor(nu) = 26
2) t_0.025,26 (bang) = 2.056  (Python: 2.0555 )  |t0*| &gt; t_crit? True
   P-value (2 phia, df=26) = 0.0326  (neu giu nu thuc: 0.0326 )
3) KTC 95% (bang t=2.056): ( 0.8201 , 17.5799 )
   KTC 95% (Python):       ( 0.822 , 17.578 )
4) Neu dung NHAM t gop: sp = 13.6244  SE_p = 4.9749  t0 = 1.8493
   df = 30  t_0.025,30 = 2.042  P-value = 0.0743 -&gt; KHONG bac bo (nguoc han Welch!)</div>

<h3>Solution to Exercise 5</h3>
<p><strong>Steps 1–4 (Setup &amp; rejection rule):</strong> Two independent samples of checkout transactions comparing two proportions (p<sub>1</sub> − p<sub>2</sub>) → Montgomery 10.6. Lock Group 1 = Gateway 1 (X<sub>1</sub> = 42, n<sub>1</sub> = 600), Group 2 = Gateway 2 (X<sub>2</sub> = 54, n<sub>2</sub> = 500). <em>Step 3:</em> H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> (two-sided), α = 0.05. <em>Step 4:</em> Use pooled z-test under H<sub>0</sub>; reject H<sub>0</sub> if |z<sub>0</sub>| &gt; z<sub>0.025</sub> = 1.96 (or two-sided P ≤ 0.05). For the 90% CI in part 3, switch to UNPOOLED SE.<br>
<strong>1) (Step 5 — Estimates &amp; conditions):</strong> p̂<sub>1</sub> = 42/600 = <strong>0.0700</strong>; p̂<sub>2</sub> = 54/500 = <strong>0.1080</strong>; p̂<sub>1</sub> − p̂<sub>2</sub> = <strong>−0.0380</strong>.<br>
Pooled proportion: p̂ = (42 + 54) / (600 + 500) = 96 / 1100 = <strong>0.0873</strong> (exact 0.087273).<br>
Large-sample expected counts: n<sub>1</sub>p̂ = 52.36, n<sub>1</sub>(1 − p̂) = 547.64, n<sub>2</sub>p̂ = 43.64, n<sub>2</sub>(1 − p̂) = 456.36 — all ≥ 5 ✓.<br>
<strong>2) (Steps 6–7 — Test &amp; conclusion):</strong> SE<sub>pooled</sub> = √(0.087273 × 0.912727 × (1/600 + 1/500)) = <strong>0.017090</strong>.<br>
z<sub>0</sub> = −0.0380 / 0.017090 = <strong>−2.2235</strong>; two-sided P = <strong>0.0262</strong>.<br>
<em>Step 7 (Conclude):</em> Because |−2.2235| &gt; 1.96 (and P = 0.0262 ≤ 0.05), <strong>reject H<sub>0</sub></strong>. In context, at α = 0.05 there is sufficient evidence that the two payment gateways differ in checkout failure rate (Gateway 1 has the lower failure rate).<br>
<strong>3)</strong> 90% CI (UNPOOLED): SE<sub>unpooled</sub> = √(0.07 × 0.93 / 600 + 0.108 × 0.892 / 500) = <strong>0.017354</strong>.<br>
−0.0380 ± 1.645 × 0.017354 = −0.0380 ± 0.02855 = <strong>(−0.0665, −0.0095)</strong>; total width W = <strong>0.0571</strong>.<br>
<strong>4)</strong> Traps: naive average gives (0.07 + 0.108)/2 = 0.0890 (wrong because n<sub>1</sub> ≠ n<sub>2</sub>); putting SE<sub>pooled</sub> into the 90% CI yields (−0.0661, −0.0099) — artificially narrower because it assumes H<sub>0</sub> inside an interval that is NOT supposed to assume H<sub>0</sub>.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 5 (Montgomery 10.6): Two payment gateways - pooled test vs unpooled CI
x1, n1 = 42, 600
x2, n2 = 54, 500
p1 = x1 / n1
p2 = x2 / n2
diff = p1 - p2
p_pool = (x1 + x2) / (n1 + n2)

print("1) p1 =", round(p1, 4), " p2 =", round(p2, 4), " p1 - p2 =", round(diff, 4))
print("   p_pool =", round(p_pool, 6), " (lam tron 4 chu so:", round(p_pool, 4), ")")
print("   4 so dem ky vong:", round(n1 * p_pool, 2), round(n1 * (1 - p_pool), 2), round(n2 * p_pool, 2), round(n2 * (1 - p_pool), 2))

se_pool = math.sqrt(p_pool * (1 - p_pool) * (1 / n1 + 1 / n2))
z0 = diff / se_pool
pval = 2 * (1 - z_cdf(abs(z0)))
print("2) SE_pooled =", round(se_pool, 6), " z0 =", round(z0, 4))
print("   |z0| &gt; 1.96?", abs(z0) &gt; 1.96, " P-value (2 phia) =", round(pval, 4))

se_unp = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
z90_tab = 1.645
z90_py = z_ppf(0.95)
lo_t, hi_t = diff - z90_tab * se_unp, diff + z90_tab * se_unp
lo_p, hi_p = diff - z90_py * se_unp, diff + z90_py * se_unp
print("3) SE_unpooled =", round(se_unp, 6))
print("   KTC 90% (bang z=1.645): (", round(lo_t, 4), ",", round(hi_t, 4), ")  W =", round(hi_t - lo_t, 4))
print("   KTC 90% (Python):       (", round(lo_p, 4), ",", round(hi_p, 4), ")  W =", round(hi_p - lo_p, 4))

p_naive = (p1 + p2) / 2
lo_wrong, hi_wrong = diff - z90_tab * se_pool, diff + z90_tab * se_pool
print("4) Bay trung binh cong (p1+p2)/2 =", round(p_naive, 4), "(khac p_pool =", round(p_pool, 4), ")")
print("   Bay dung nham SE_pooled cho KTC 90%: (", round(lo_wrong, 4), ",", round(hi_wrong, 4), ")")</code></pre>
<div class="out">1) p1 = 0.07  p2 = 0.108  p1 - p2 = -0.038
   p_pool = 0.087273  (lam tron 4 chu so: 0.0873 )
   4 so dem ky vong: 52.36 547.64 43.64 456.36
2) SE_pooled = 0.01709  z0 = -2.2235
   |z0| &gt; 1.96? True  P-value (2 phia) = 0.0262
3) SE_unpooled = 0.017354
   KTC 90% (bang z=1.645): ( -0.0665 , -0.0095 )  W = 0.0571
   KTC 90% (Python):       ( -0.0665 , -0.0095 )  W = 0.0571
4) Bay trung binh cong (p1+p2)/2 = 0.089 (khac p_pool = 0.0873 )
   Bay dung nham SE_pooled cho KTC 90%: ( -0.0661 , -0.0099 )</div>

<h3>Solution to Exercise 6</h3>
<p><strong>1) (Steps 1–7):</strong> Each row measures the <em>exact same API endpoint</em> before and after adding the index → paired design (Montgomery 10.4, lesson 9.3). Set d = Before − After, H<sub>0</sub>: μ<sub>D</sub> = 0 vs H<sub>1</sub>: μ<sub>D</sub> &gt; 0, α = 0.05; df = 8 − 1 = 7; reject H<sub>0</sub> if t<sub>0</sub> &gt; t<sub>0.05,7</sub> = 1.895 (or right-tailed P ≤ 0.05).<br>
Differences d = Before − After = [9, 12, 14, 8, 16, 12, 8, 13] (n = 8 pairs, df = 7).<br>
d̄ = 92 / 8 = <strong>11.5000 ms</strong>; s<sub>d</sub> = <strong>2.9277 ms</strong>; SE<sub>d</sub> = 2.9277 / √8 = <strong>1.0351 ms</strong>.<br>
t<sub>0</sub> = 11.5 / 1.0351 = <strong>11.1101</strong> &gt; t<sub>0.05,7</sub> = 1.895 (right-tailed P = <strong>0.000005</strong> ≤ 0.05) → <strong>reject H<sub>0</sub></strong> overwhelmingly. In context, at α = 0.05 there is overwhelming evidence that adding the database index reduces mean query latency.<br>
95% CI: 11.5 ± 2.3646 × 1.0351 = <strong>(9.0524, 13.9476) ms</strong>.<br>
<strong>2)</strong> Wrong independent pooled t (df = 14): x̄<sub>1</sub> = 120.5, s<sub>1</sub> = 57.7433; x̄<sub>2</sub> = 109.0, s<sub>2</sub> = 55.1906; s<sub>p</sub> = 56.4813; SE<sub>ind</sub> = <strong>28.2407 ms</strong> (27× bigger than SE<sub>d</sub>!); t<sub>0</sub> = 11.5 / 28.2407 = <strong>0.4072</strong> &lt; 1.761 (P = <strong>0.3450</strong>) → <em>fails to reject</em> even though every single endpoint got 8–16 ms faster! Pairing cancels out the huge baseline spread between cheap endpoints (48 ms) and heavy endpoints (210 ms).</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import *

# Exercise 6 (Montgomery 10.4 vs 10.2): 8 API endpoints before &amp; after DB index
before = [48.0, 92.0, 135.0, 64.0, 210.0, 158.0, 82.0, 175.0]
after  = [39.0, 80.0, 121.0, 56.0, 194.0, 146.0, 74.0, 162.0]
d = [b - a for b, a in zip(before, after)]
n = len(d)
dbar = mean(d)
sd = stdev(d)
se_d = sd / math.sqrt(n)
t0_pair = dbar / se_d
df_pair = n - 1
p_pair = 1 - t_cdf(t0_pair, df_pair)
t_crit_pair = t_ppf(0.95, df_pair)
t95_pair = t_ppf(0.975, df_pair)
ci_pair = (dbar - t95_pair * se_d, dbar + t95_pair * se_d)

print("1) Cot hieu d = Truoc - Sau:", d)
print("   n =", n, " df =", df_pair, " d_bar =", round(dbar, 4), " s_d =", round(sd, 4), " SE_d =", round(se_d, 4))
print("   t0 (mau cap) =", round(t0_pair, 4), " t_0.05,7 =", round(t_crit_pair, 3), " P(duoi phai) =", round(p_pair, 6))
print("   KTC 95% (mau cap): (", round(ci_pair[0], 4), ",", round(ci_pair[1], 4), ")")

x1, s1 = mean(before), stdev(before)
x2, s2 = mean(after), stdev(after)
df_ind = n + n - 2
sp2 = ((n - 1) * s1**2 + (n - 1) * s2**2) / df_ind
sp = math.sqrt(sp2)
se_ind = sp * math.sqrt(1 / n + 1 / n)
t0_ind = (x1 - x2) / se_ind
p_ind = 1 - t_cdf(t0_ind, df_ind)
print("2) Neu dung NHAM t gop doc lap (df = 14):")
print("   x1 =", round(x1, 4), " s1 =", round(s1, 4), " | x2 =", round(x2, 4), " s2 =", round(s2, 4))
print("   sp =", round(sp, 4), " SE_ind =", round(se_ind, 4), " t0 =", round(t0_ind, 4), " t_0.05,14 =", round(t_ppf(0.95, df_ind), 3))
print("   P(duoi phai) =", round(p_ind, 4), "-&gt; KHONG bac bo du moi endpoint deu nhanh hon 8-16 ms!")</code></pre>
<div class="out">1) Cot hieu d = Truoc - Sau: [9.0, 12.0, 14.0, 8.0, 16.0, 12.0, 8.0, 13.0]
   n = 8  df = 7  d_bar = 11.5  s_d = 2.9277  SE_d = 1.0351
   t0 (mau cap) = 11.1101  t_0.05,7 = 1.895  P(duoi phai) = 5e-06
   KTC 95% (mau cap): ( 9.0524 , 13.9476 )
2) Neu dung NHAM t gop doc lap (df = 14):
   x1 = 120.5  s1 = 57.7433  | x2 = 109.0  s2 = 55.1906
   sp = 56.4813  SE_ind = 28.2407  t0 = 0.4072  t_0.05,14 = 1.761
   P(duoi phai) = 0.345 -&gt; KHONG bac bo du moi endpoint deu nhanh hon 8-16 ms!</div>

<h3>Solution to Exercise 7</h3>
<p><strong>(a)</strong> p̂<sub>B</sub> − p̂<sub>A</sub> = 0.0555 − 0.0525 = +0.0030 (+0.30 percentage points). Pooled p̂ = 8,640/160,000 = 0.0540 → z<sub>0</sub> = <strong>2.6547</strong>, two-sided P = <strong>0.0079</strong> &lt; 0.01 (statistically significant even at α = 0.01!), 95% CI = <strong>(0.0008, 0.0052)</strong>. Practically, the true lift could be as tiny as +0.08 percentage points — with huge n = 80,000 per group, even a microscopic shift produces a tiny P-value. Whether it is worth 3 engineering weeks depends on revenue per sign-up and maintenance cost, NOT on P &lt; 0.01 alone.<br>
<strong>(b)</strong> Duality of 95% CI (−0.40, 2.80) with two-sided α = 0.05 test: (i) Δ<sub>0</sub> = 0 is INSIDE → <strong>fail to reject H<sub>0</sub></strong>; (ii) Δ<sub>0</sub> = 3.0 is OUTSIDE → <strong>reject H<sub>0</sub></strong>; (iii) Δ<sub>0</sub> = −1.0 is OUTSIDE → <strong>reject H<sub>0</sub></strong>.<br>
<strong>(c)</strong> True SE = √(36/25 + 64/25) = √4 = <strong>2.0000</strong>. Adding σ/√n gives 6/5 + 8/5 = <strong>2.8000</strong> (40% too large, shrinks z<sub>0</sub> and hides real effects). Forgetting to square σ gives √(6/25 + 8/25) = <strong>0.7483</strong> (over 60% too small, inflates z<sub>0</sub> and causes false alarms).<br>
<strong>(d)</strong> True unpooled SE = √(0.8×0.2/100 + 0.2×0.8/100) = √0.0032 = <strong>0.0566</strong> (W<sub>95</sub> = 0.2217). Wrong pooled p̂ = 0.50 gives SE<sub>pooled</sub> = √(0.25 × 0.02) = <strong>0.0707</strong> (W<sub>95</sub> = 0.2772) — inflating the CI width by <strong>25%</strong>!</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 7: Traps &amp; statistical vs practical significance
xA, nA = 4200, 80000
xB, nB = 4440, 80000
pA, pB = xA / nA, xB / nB
pp = (xA + xB) / (nA + nB)
se_p = math.sqrt(pp * (1 - pp) * (1 / nA + 1 / nB))
z0_a = (pB - pA) / se_p
p_a = 2 * (1 - z_cdf(abs(z0_a)))
se_u = math.sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB)
z95 = z_ppf(0.975)
ci_a = (pB - pA - z95 * se_u, pB - pA + z95 * se_u)
print("(a) pB =", pB, " pA =", pA, " hieu =", round(pB - pA, 4))
print("    z0 =", round(z0_a, 4), " P(2p) =", round(p_a, 4))
print("    KTC 95% cho pB - pA: (", round(ci_a[0], 4), ",", round(ci_a[1], 4), ")")

lo, hi = -0.40, 2.80
for d0 in (0.0, 3.0, -1.0):
    inside = lo &lt;= d0 &lt;= hi
    print("(b) Delta0 =", d0, " nam trong (-0.40, 2.80)?", inside, "-&gt; ket luan:", "khong bac bo H0" if inside else "bac bo H0")

s1, s2, n1, n2 = 6.0, 8.0, 25, 25
se_ok = math.sqrt(s1**2 / n1 + s2**2 / n2)
se_add_sigma = s1 / math.sqrt(n1) + s2 / math.sqrt(n2)
se_no_sq = math.sqrt(s1 / n1 + s2 / n2)
print("(c) SE dung =", round(se_ok, 4), "| cong sigma/sqrt(n) =", round(se_add_sigma, 4), "| quen binh phuong =", round(se_no_sq, 4))

p1, p2, m1, m2 = 0.80, 0.20, 100, 100
pp_d = (80 + 20) / (m1 + m2)
se_u_d = math.sqrt(p1 * (1 - p1) / m1 + p2 * (1 - p2) / m2)
se_p_d = math.sqrt(pp_d * (1 - pp_d) * (1 / m1 + 1 / m2))
print("(d) SE_unpooled (DUNG) =", round(se_u_d, 4), "-&gt; W95 =", round(2 * 1.96 * se_u_d, 4))
print("    SE_pooled   (SAI)  =", round(se_p_d, 4), "-&gt; W95 =", round(2 * 1.96 * se_p_d, 4), "(phong rong 25%!)")</code></pre>
<div class="out">(a) pB = 0.0555  pA = 0.0525  hieu = 0.003
    z0 = 2.6547  P(2p) = 0.0079
    KTC 95% cho pB - pA: ( 0.0008 , 0.0052 )
(b) Delta0 = 0.0  nam trong (-0.40, 2.80)? True -&gt; ket luan: khong bac bo H0
(b) Delta0 = 3.0  nam trong (-0.40, 2.80)? False -&gt; ket luan: bac bo H0
(b) Delta0 = -1.0  nam trong (-0.40, 2.80)? False -&gt; ket luan: bac bo H0
(c) SE dung = 2.0 | cong sigma/sqrt(n) = 2.8 | quen binh phuong = 0.7483
(d) SE_unpooled (DUNG) = 0.0566 -&gt; W95 = 0.2217
    SE_pooled   (SAI)  = 0.0707 -&gt; W95 = 0.2772 (phong rong 25%!)</div>

<h3>Solution to Exercise 8</h3>
<p><strong>(a) Known σ, Δ<sub>0</sub> = 10 (10.1):</strong> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 10 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 10, α = 0.05; reject H<sub>0</sub> if z<sub>0</sub> &gt; z<sub>0.05</sub> = 1.645.<br>
SE = √(18²/36 + 14²/49) = √(9 + 4) = √13 = <strong>3.6056 ms</strong>.<br>
z<sub>0</sub> = (164.0 − 149.0 − 10) / 3.6056 = 5 / 3.6056 = <strong>1.3868</strong> &lt; z<sub>0.05</sub> = 1.645.<br>
Right-tailed P = <strong>0.0828</strong> (table at z = 1.39 gives 1 − 0.9177 = 0.0823, differing by 0.0005 from 2-digit table rounding) &gt; 0.05 → <strong>fail to reject H<sub>0</sub></strong>: at α = 0.05 there is not enough evidence that the New cluster reduces mean latency by more than 10 ms.<br>
<strong>(b) Pooled t (10.2 Case 1):</strong> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0, α = 0.05; df = 15 + 17 − 2 = <strong>30</strong>; reject H<sub>0</sub> if |t<sub>0</sub>| &gt; t<sub>0.025,30</sub> = 2.042.<br>
s<sub>p</sub>² = (14 × 81 + 16 × 121) / 30 = (1134 + 1936) / 30 = 3070 / 30 = 102.3333 → s<sub>p</sub> = <strong>10.1160 ms</strong>.<br>
SE<sub>p</sub> = 10.1160 × √(1/15 + 1/17) = <strong>3.5835 ms</strong>.<br>
t<sub>0</sub> = (88.0 − 80.5) / 3.5835 = <strong>2.0929</strong> &gt; 2.042 (two-sided P = <strong>0.0449</strong> &lt; 0.05) → <strong>reject H<sub>0</sub></strong>: the two clusters differ significantly in mean latency on workload 2.<br>
Width of 95% CI (table t<sub>0.025,30</sub> = 2.042): W = 2 × 2.042 × 3.5835 = <strong>14.6352 ms</strong> (Python exact t = 2.0423 gives 14.6372 ms).<br>
<strong>(c) Welch t (10.2 Case 2):</strong> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0, α = 0.05. A = 4²/10 = 1.6; B = 12²/16 = 9.0; SE<sub>W</sub> = √(1.6 + 9.0) = √10.6 = <strong>3.2558 ms</strong>.<br>
t<sub>0</sub>* = (52.0 − 45.0) / 3.2558 = <strong>2.1500</strong>.<br>
ν = 10.6² / (1.6²/9 + 9.0²/15) = 112.36 / (0.2844 + 5.4000) = 112.36 / 5.6844 = 19.7662 → floor <strong>⌊ν⌋ = 19</strong>; reject H<sub>0</sub> if |t<sub>0</sub>*| &gt; t<sub>0.025,19</sub> = 2.093.<br>
|t<sub>0</sub>*| = 2.1500 &gt; t<sub>0.025,19</sub> = 2.093 (two-sided P = <strong>0.0446</strong> &lt; 0.05) → <strong>reject H<sub>0</sub></strong>: the two clusters differ significantly in mean latency on the bursty workload.<br>
<strong>(d) Two proportions (10.6):</strong> H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub>, α = 0.05; reject H<sub>0</sub> if |z<sub>0</sub>| &gt; z<sub>0.025</sub> = 1.96. p̂<sub>1</sub> = 32/800 = 0.0400, p̂<sub>2</sub> = 18/800 = 0.0225, p̂ = 50/1600 = <strong>0.03125</strong> (all expected counts = 25 and 775 ≥ 5 ✓).<br>
SE<sub>pooled</sub> = √(0.03125 × 0.96875 × (1/800 + 1/800)) = 0.008700 → z<sub>0</sub> = 0.0175 / 0.008700 = <strong>2.0116</strong> &gt; 1.96 (P = <strong>0.0443</strong> ≤ 0.05) → <strong>reject H<sub>0</sub></strong>: the New cluster has a significantly different (lower) timeout rate.<br>
95% CI (UNPOOLED): SE<sub>unpooled</sub> = √(0.04×0.96/800 + 0.0225×0.9775/800) = 0.008689 → 0.0175 ± 1.96 × 0.008689 = <strong>(0.0005, 0.0345)</strong>.<br>
<strong>(e) Two errors in the manager's statement:</strong> (1) P = 0.021 is NOT the probability that H<sub>0</sub> is true, so 1 − P = 97.9% is NOT "the probability that the new service is faster". (2) Even though the difference is statistically significant (CI excludes 0), the lower bound is only <strong>1.2 ms</strong> — deployment must weigh engineering cost, memory usage, and risk against a gain that could be as small as 1.2 ms.</p>
<pre><code class="language-python">import math
from tk import *

# Exercise 8: Long English comprehensive problem (Montgomery 10.1, 10.2, 10.6)
n1, x1, sg1 = 36, 164.0, 18.0
n2, x2, sg2 = 49, 149.0, 14.0
se_a = math.sqrt(sg1**2 / n1 + sg2**2 / n2)
z0_a = (x1 - x2 - 10.0) / se_a
p_a = 1 - z_cdf(z0_a)
print("(a) SE =", round(se_a, 4), " z0 =", round(z0_a, 4), " z_0.05 = 1.645  bac bo?", z0_a &gt; 1.645)
print("    P-value (duoi phai, Python) =", round(p_a, 4), " (bang z=1.39 -&gt; 1-0.9177 = 0.0823)")

m1, y1, s1 = 15, 88.0, 9.0
m2, y2, s2 = 17, 80.5, 11.0
df_b = m1 + m2 - 2
sp2 = ((m1 - 1) * s1**2 + (m2 - 1) * s2**2) / df_b
sp = math.sqrt(sp2)
se_b = sp * math.sqrt(1 / m1 + 1 / m2)
t0_b = (y1 - y2) / se_b
p_b = 2 * (1 - t_cdf(abs(t0_b), df_b))
t_tab_b = 2.042
t_py_b = t_ppf(0.975, df_b)
w_tab_b = 2 * t_tab_b * se_b
w_py_b = 2 * t_py_b * se_b
print("(b) df =", df_b, " sp^2 =", round(sp2, 4), " sp =", round(sp, 4), " SE =", round(se_b, 4))
print("    t0 =", round(t0_b, 4), " P(2 phia) =", round(p_b, 4))
print("    Do rong KTC 95% (bang t=2.042):", round(w_tab_b, 4), "| (Python t=2.0423):", round(w_py_b, 4))

k1, u1, r1 = 10, 52.0, 4.0
k2, u2, r2 = 16, 45.0, 12.0
A = r1**2 / k1
B = r2**2 / k2
se_c = math.sqrt(A + B)
t0_c = (u1 - u2) / se_c
nu_raw = (A + B)**2 / (A**2 / (k1 - 1) + B**2 / (k2 - 1))
df_c = math.floor(nu_raw)
p_c = 2 * (1 - t_cdf(abs(t0_c), df_c))
print("(c) A =", round(A, 4), " B =", round(B, 4), " SE_W =", round(se_c, 4), " t0* =", round(t0_c, 4))
print("    nu_raw =", round(nu_raw, 4), "-&gt; floor =", df_c, " t_0.025,19 =", round(t_ppf(0.975, df_c), 3), " P(2 phia) =", round(p_c, 4))

c1, N1 = 32, 800
c2, N2 = 18, 800
p1, p2 = c1 / N1, c2 / N2
pp = (c1 + c2) / (N1 + N2)
se_pd = math.sqrt(pp * (1 - pp) * (1 / N1 + 1 / N2))
z0_d = (p1 - p2) / se_pd
p_d = 2 * (1 - z_cdf(abs(z0_d)))
se_ud = math.sqrt(p1 * (1 - p1) / N1 + p2 * (1 - p2) / N2)
lo_dt, hi_dt = (p1 - p2) - 1.96 * se_ud, (p1 - p2) + 1.96 * se_ud
lo_dp, hi_dp = (p1 - p2) - z_ppf(0.975) * se_ud, (p1 - p2) + z_ppf(0.975) * se_ud
print("(d) p1 =", p1, " p2 =", p2, " p_pool =", round(pp, 6))
print("    SE_pooled =", round(se_pd, 6), " z0 =", round(z0_d, 4), " P(2 phia) =", round(p_d, 4))
print("    SE_unpooled =", round(se_ud, 6))
print("    KTC 95% (bang z=1.96): (", round(lo_dt, 4), ",", round(hi_dt, 4), ")")
print("    KTC 95% (Python):      (", round(lo_dp, 4), ",", round(hi_dp, 4), ")")</code></pre>
<div class="out">(a) SE = 3.6056  z0 = 1.3868  z_0.05 = 1.645  bac bo? False
    P-value (duoi phai, Python) = 0.0828  (bang z=1.39 -&gt; 1-0.9177 = 0.0823)
(b) df = 30  sp^2 = 102.3333  sp = 10.116  SE = 3.5835
    t0 = 2.0929  P(2 phia) = 0.0449
    Do rong KTC 95% (bang t=2.042): 14.6352 | (Python t=2.0423): 14.6372
(c) A = 1.6  B = 9.0  SE_W = 3.2558  t0* = 2.15
    nu_raw = 19.7662 -&gt; floor = 19  t_0.025,19 = 2.093  P(2 phia) = 0.0446
(d) p1 = 0.04  p2 = 0.0225  p_pool = 0.03125
    SE_pooled = 0.0087  z0 = 2.0116  P(2 phia) = 0.0443
    SE_unpooled = 0.008689
    KTC 95% (bang z=1.96): ( 0.0005 , 0.0345 )
    KTC 95% (Python):      ( 0.0005 , 0.0345 )</div>

<h3>🐍 Cross-check by Monte Carlo simulation</h3>
<p>Formulas stick once you SEE what breaks when you violate their assumptions. Save this script as <code>sim9.py</code> next to <code>tk.py</code> and run <code>python3 sim9.py</code>. Simulation A tests H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> = 0 when σ<sub>1</sub> = 1, σ<sub>2</sub> = 4 (exact normal data, 3,000 runs) and plots pooled t's false-alarm rate as a text bar chart; Simulation B checks 95% CI coverage for p<sub>1</sub> − p<sub>2</sub> when p<sub>1</sub> = 0.50 (n<sub>1</sub> = 50) and p<sub>2</sub> = 0.05 (n<sub>2</sub> = 400) using unpooled SE vs mistakenly using pooled SE.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

random.seed(9711)
# Simulation A: Type I error (alpha = 0.05) of pooled t vs Welch t when H0 is true, sigma1 = 1, sigma2 = 4
M = 3000
print("=== Mo phong A: H0 dung (mu1 = mu2 = 0), sigma1 = 1, sigma2 = 4, M = 3000 ===")
print("  (n1, n2)  | t gop  | t Welch | Bieu do t gop (# = 0.01)")
crit_cache = {}
def t_crit_95(df):
    if df not in crit_cache:
        crit_cache[df] = t_ppf(0.975, df)
    return crit_cache[df]

for n1, n2 in ((30, 10), (20, 20), (10, 30)):
    rp = rw = 0
    df_p = n1 + n2 - 2
    crit_p = t_crit_95(df_p)
    for _ in range(M):
        x = [random.gauss(0, 1) for _ in range(n1)]
        y = [random.gauss(0, 4) for _ in range(n2)]
        mx, my = mean(x), mean(y)
        vx, vy = stdev(x)**2, stdev(y)**2
        sp = math.sqrt(((n1 - 1) * vx + (n2 - 1) * vy) / df_p)
        tp = (mx - my) / (sp * math.sqrt(1 / n1 + 1 / n2))
        if abs(tp) &gt; crit_p:
            rp += 1
        a, b = vx / n1, vy / n2
        tw = (mx - my) / math.sqrt(a + b)
        df_w = math.floor((a + b)**2 / (a**2 / (n1 - 1) + b**2 / (n2 - 1)))
        if abs(tw) &gt; t_crit_95(df_w):
            rw += 1
    rate_p, rate_w = rp / M, rw / M
    bar = "#" * int(round(rate_p * 100))
    print(f"  ({n1:2d}, {n2:2d})  | {rate_p:.4f} |  {rate_w:.4f} | {bar}")

# Simulation B: 95% CI coverage for p1 - p2 (unpooled SE vs wrong pooled SE)
print("=== Mo phong B: Do phu KTC 95% hai ty le (p1=0.50, n1=50; p2=0.05, n2=400; M=4000) ===")
p1_t, n1 = 0.50, 50
p2_t, n2 = 0.05, 400
true_d = p1_t - p2_t
z95 = z_ppf(0.975)
cov_ok = cov_bad = 0
M2 = 4000
for _ in range(M2):
    x1 = sum(1 for _ in range(n1) if random.random() &lt; p1_t)
    x2 = sum(1 for _ in range(n2) if random.random() &lt; p2_t)
    p1, p2 = x1 / n1, x2 / n2
    d = p1 - p2
    se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    pp = (x1 + x2) / (n1 + n2)
    se_p = math.sqrt(pp * (1 - pp) * (1 / n1 + 1 / n2))
    if d - z95 * se_u &lt;= true_d &lt;= d + z95 * se_u:
        cov_ok += 1
    if d - z95 * se_p &lt;= true_d &lt;= d + z95 * se_p:
        cov_bad += 1
print("SE khong gop (DUNG): do phu =", round(cov_ok / M2, 4), " (muc tieu 0.95)")
print("SE gop (SAI):        do phu =", round(cov_bad / M2, 4), " (tut tham hai!)")</code></pre>
<div class="out">=== Mo phong A: H0 dung (mu1 = mu2 = 0), sigma1 = 1, sigma2 = 4, M = 3000 ===
  (n1, n2)  | t gop  | t Welch | Bieu do t gop (# = 0.01)
  (30, 10)  | 0.2323 |  0.0487 | #######################
  (20, 20)  | 0.0567 |  0.0510 | ######
  (10, 30)  | 0.0010 |  0.0507 | 
=== Mo phong B: Do phu KTC 95% hai ty le (p1=0.50, n1=50; p2=0.05, n2=400; M=4000) ===
SE khong gop (DUNG): do phu = 0.9403  (muc tieu 0.95)
SE gop (SAI):        do phu = 0.775  (tut tham hai!)</div>
<p>Two lessons burned into memory: (A) Welch holds α ≈ 0.05 across every row (0.0487, 0.0510, 0.0507), while pooled t swings wildly from <strong>0.2323</strong> down to <strong>0.0010</strong>; (B) putting pooled SE into a two-proportion CI slashes true 95% coverage down to <strong>77.5%</strong> when p<sub>1</sub> ≠ p<sub>2</sub> and n<sub>1</sub> ≠ n<sub>2</sub>.</p>

<h3>🚀 Extra challenge</h3>
<p>For learners who finished early and want two engineering tricks used in real analytics (beyond the exam):</p>
<ol>
<li><strong>Neyman optimal sample allocation:</strong> Suppose your total budget is N = 100 measurements across two populations with known σ<sub>1</sub> = 6 and σ<sub>2</sub> = 18. Splitting equally (50, 50) is NOT optimal — putting sample sizes proportional to σ (n<sub>1</sub>/n<sub>2</sub> = σ<sub>1</sub>/σ<sub>2</sub> → 25 and 75) minimizes SE(X̄<sub>1</sub> − X̄<sub>2</sub>) for the exact same total cost!</li>
<li><strong>Permutation test (distribution-free):</strong> When a small sample has a massive outlier (like 120 ms in a 10-point latency sample), Welch t loses power because the outlier inflates s<sub>1</sub>. A permutation test shuffles the group labels B = 2,000 times and asks how often a random split matches the observed difference — no normality assumption required, though it assumes both groups share the <em>same distribution</em> under H<sub>0</sub> (see the caution below).</li>
</ol>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

random.seed(9721)
# Challenge 1: Neyman allocation (N = 100, sigma1 = 6, sigma2 = 18)
N, s1, s2 = 100, 6.0, 18.0
se_eq = math.sqrt(s1**2 / 50 + s2**2 / 50)
n1_opt = int(round(N * s1 / (s1 + s2)))
n2_opt = N - n1_opt
se_opt = math.sqrt(s1**2 / n1_opt + s2**2 / n2_opt)
print("1) Chia deu (50, 50):   SE =", round(se_eq, 4))
print("   Phan bo Neyman (", n1_opt, ",", n2_opt, "): SE =", round(se_opt, 4))
print("   Giam SE =", round((1 - se_opt / se_eq) * 100, 2), "% voi CUNG tong 100 mau!")

# Challenge 2: Permutation test vs Welch t on a skewed latency sample
g1 = [18, 22, 25, 29, 31, 35, 42, 48, 55, 120]
g2 = [12, 14, 16, 17, 19, 21, 22, 25, 28, 34]
obs_diff = mean(g1) - mean(g2)
a = stdev(g1)**2 / len(g1)
b = stdev(g2)**2 / len(g2)
t0 = obs_diff / math.sqrt(a + b)
df_w = math.floor((a + b)**2 / (a**2 / (len(g1) - 1) + b**2 / (len(g2) - 1)))
p_welch = 2 * (1 - t_cdf(abs(t0), df_w))

pool = g1 + g2
B = 2000
extreme = 0
for _ in range(B):
    shuf = pool[:]
    random.shuffle(shuf)
    d = mean(shuf[:len(g1)]) - mean(shuf[len(g1):])
    if abs(d) &gt;= abs(obs_diff) - 1e-12:
        extreme += 1
p_perm = (extreme + 1) / (B + 1)
print("2) Hieu quan sat x1 - x2 =", round(obs_diff, 4))
print("   t Welch: t0* =", round(t0, 4), " df =", df_w, " P(2p) =", round(p_welch, 4))
print("   Kiem dinh hoan vi (2000 lan xao): P(2p) =", round(p_perm, 4))</code></pre>
<div class="out">1) Chia deu (50, 50):   SE = 2.6833
   Phan bo Neyman ( 25 , 75 ): SE = 2.4
   Giam SE = 10.56 % voi CUNG tong 100 mau!
2) Hieu quan sat x1 - x2 = 21.7
   t Welch: t0* = 2.2596  df = 9  P(2p) = 0.0502
   Kiem dinh hoan vi (2000 lan xao): P(2p) = 0.0055</div>
<div class="callout warn"><p><strong>Caution on the permutation test (beyond the exam):</strong> Shuffling group labels implicitly assumes both groups share the <em>identical distribution</em> under H<sub>0</sub> (exchangeability — including equal variances). In the sample above, the two groups have very different spreads (Group 1 contains the 120 ms outlier, so s<sub>1</sub> is much larger than s<sub>2</sub>); when σ<sub>1</sub> ≠ σ<sub>2</sub>, a plain permutation test is no longer strictly testing H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> alone, so its P = 0.0055 cannot be compared directly against Welch's P = 0.0502 (which specifically tests H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> without requiring σ<sub>1</sub> = σ<sub>2</sub>).</p></div>

<h3>🎯 What the exam asks</h3>
<p>In real MAS291 Progress Test 3 and Final Exam papers, Chapter 9 (Montgomery Chapter 10) almost always appears as a tight trio of questions: (1) two means with known σ (stating H<sub>0</sub>/H<sub>1</sub>, computing z<sub>0</sub>, P-value, CI, or CI width), (2) two means with unknown equal variances (computing s<sub>p</sub>, t<sub>0</sub>, or 95% CI width), and (3) two proportions (computing pooled z<sub>0</sub> or unpooled CI). Try these five exam-style questions (fresh numbers, real distractor traps):</p>
<ol>
<li><strong>(Known σ, z<sub>0</sub>)</strong> Two independent normal populations have σ<sub>1</sub> = 4.0, σ<sub>2</sub> = 5.0. Samples give n<sub>1</sub> = 30, x̄<sub>1</sub> = 72.4 and n<sub>2</sub> = 40, x̄<sub>2</sub> = 70.1. Find z<sub>0</sub> for testing H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>.<br>
A. 1.51 &nbsp;|&nbsp; <strong>B. 2.14</strong> &nbsp;|&nbsp; C. 4.53 &nbsp;|&nbsp; D. −2.14<br>
<em>Solution:</em> SE = √(16/30 + 25/40) = √1.1583 = 1.0763 → z<sub>0</sub> = 2.3/1.0763 = <strong>2.14</strong> (exact 2.1370). <em>Why distractors tempt:</em> A adds σ/√n directly; C forgets to square σ; D swaps Group 1 and Group 2.</li>
<li><strong>(Pooled standard deviation s<sub>p</sub>)</strong> Samples from two normal populations with equal variances give n<sub>1</sub> = 16, s<sub>1</sub> = 2.4 and n<sub>2</sub> = 20, s<sub>2</sub> = 3.0. Find the pooled standard deviation s<sub>p</sub>.<br>
A. 7.571 &nbsp;|&nbsp; B. 2.700 &nbsp;|&nbsp; <strong>C. 2.751</strong> &nbsp;|&nbsp; D. 2.725<br>
<em>Solution:</em> s<sub>p</sub>² = (15 × 5.76 + 19 × 9.00)/34 = 257.4/34 = 7.5706 → s<sub>p</sub> = √7.5706 = <strong>2.751</strong>. <em>Why distractors tempt:</em> A is s<sub>p</sub>² (forgetting √ — the #1 FE trap!); B is the naive average (2.4 + 3.0)/2.</li>
<li><strong>(Width of pooled 95% CI)</strong> Using the data in Q2 (s<sub>p</sub> = 2.751, n<sub>1</sub> = 16, n<sub>2</sub> = 20, df = 34, t<sub>0.025,34</sub> = 2.032), find the <strong>width</strong> of the 95% CI for μ<sub>1</sub> − μ<sub>2</sub>.<br>
A. 1.875 &nbsp;|&nbsp; B. 3.618 &nbsp;|&nbsp; <strong>C. 3.751</strong> &nbsp;|&nbsp; D. 4.064<br>
<em>Solution:</em> SE = 2.7515 × √(1/16 + 1/20) = 0.9229 → W = 2 × 2.032 × 0.9229 = <strong>3.751</strong>. <em>Why distractors tempt:</em> A is the half-width E (forgetting ×2); B uses z = 1.96 instead of t<sub>0.025,34</sub>.</li>
<li><strong>(Two-proportion z<sub>0</sub>)</strong> Test H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> with n<sub>1</sub> = 400, X<sub>1</sub> = 180 and n<sub>2</sub> = 400, X<sub>2</sub> = 140. Find z<sub>0</sub>.<br>
<strong>A. 2.89</strong> &nbsp;|&nbsp; B. 2.90 &nbsp;|&nbsp; C. −2.89 &nbsp;|&nbsp; D. 2.04<br>
<em>Solution:</em> p̂<sub>1</sub> = 0.45, p̂<sub>2</sub> = 0.35, p̂ = 320/800 = 0.40 → SE<sub>pooled</sub> = √(0.4 × 0.6 × (2/400)) = 0.03464 → z<sub>0</sub> = 0.10/0.03464 = <strong>2.89</strong> (exact 2.8868). <em>Why distractors tempt:</em> B uses unpooled SE; C flips the subtraction order.</li>
<li><strong>(Two-proportion 90% CI)</strong> From n<sub>1</sub> = 500, X<sub>1</sub> = 120 and n<sub>2</sub> = 500, X<sub>2</sub> = 95, build the 90% CI for p<sub>1</sub> − p<sub>2</sub>. Let z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96.<br>
A. (−0.0008, 0.1008) &nbsp;|&nbsp; <strong>B. (0.0073, 0.0927)</strong> &nbsp;|&nbsp; C. (0.0241, 0.0759) &nbsp;|&nbsp; D. (−0.0927, −0.0073)<br>
<em>Solution:</em> p̂<sub>1</sub> = 0.24, p̂<sub>2</sub> = 0.19, diff = 0.05; SE<sub>unpooled</sub> = √(0.24×0.76/500 + 0.19×0.81/500) = 0.02593 → 0.05 ± 1.645 × 0.02593 = <strong>(0.0073, 0.0927)</strong>. <em>Why distractors tempt:</em> A uses z<sub>0.025</sub> = 1.96 (95% CI instead of 90%); D reverses p̂<sub>2</sub> − p̂<sub>1</sub>.</li>
</ol>
<pre><code class="language-python">import math
from tk import *

# Verify all 5 exam-style questions and their distractors
x1, n1, sg1 = 72.4, 30, 4.0
x2, n2, sg2 = 70.1, 40, 5.0
se1 = math.sqrt(sg1**2 / n1 + sg2**2 / n2)
z1 = (x1 - x2) / se1
z1_add_sg = (x1 - x2) / (sg1 / math.sqrt(n1) + sg2 / math.sqrt(n2))
z1_no_sq = (x1 - x2) / math.sqrt(sg1 / n1 + sg2 / n2)
print("Cau 1: z0 =", round(z1, 2), "(chinh xac:", round(z1, 4), ") | nhieu cong sigma:", round(z1_add_sg, 2), "| nhieu quen binh phuong:", round(z1_no_sq, 2))

m1, s1 = 16, 2.4
m2, s2 = 20, 3.0
sp2 = ((m1 - 1) * s1**2 + (m2 - 1) * s2**2) / (m1 + m2 - 2)
sp = math.sqrt(sp2)
sp_naive = (s1 + s2) / 2
print("Cau 2: sp =", round(sp, 3), "| nhieu quen can (sp^2):", round(sp2, 3), "| nhieu trung binh cong:", round(sp_naive, 3))

t_c3 = 2.032
se3 = sp * math.sqrt(1 / m1 + 1 / m2)
w3 = 2 * t_c3 * se3
half3 = t_c3 * se3
w3_z = 2 * 1.96 * se3
print("Cau 3: W =", round(w3, 3), "(Python t=2.0322:", round(2 * t_ppf(0.975, 34) * se3, 3), ") | nhieu quen x2:", round(half3, 3), "| nhieu dung z=1.96:", round(w3_z, 3))

c1, N1 = 180, 400
c2, N2 = 140, 400
p1, p2 = c1 / N1, c2 / N2
pp = (c1 + c2) / (N1 + N2)
z4 = (p1 - p2) / math.sqrt(pp * (1 - pp) * (1 / N1 + 1 / N2))
z4_unp = (p1 - p2) / math.sqrt(p1 * (1 - p1) / N1 + p2 * (1 - p2) / N2)
print("Cau 4: z0 (gop) =", round(z4, 2), "(chinh xac:", round(z4, 4), ") | nhieu khong gop:", round(z4_unp, 2))

d1, K1 = 120, 500
d2, K2 = 95, 500
q1, q2 = d1 / K1, d2 / K2
se5 = math.sqrt(q1 * (1 - q1) / K1 + q2 * (1 - q2) / K2)
lo5, hi5 = (q1 - q2) - 1.645 * se5, (q1 - q2) + 1.645 * se5
lo5_95, hi5_95 = (q1 - q2) - 1.96 * se5, (q1 - q2) + 1.96 * se5
print("Cau 5: KTC 90% (z=1.645): (", round(lo5, 4), ",", round(hi5, 4), ") | nhieu dung z=1.96: (", round(lo5_95, 4), ",", round(hi5_95, 4), ")")</code></pre>
<div class="out">Cau 1: z0 = 2.14 (chinh xac: 2.137 ) | nhieu cong sigma: 1.51 | nhieu quen binh phuong: 4.53
Cau 2: sp = 2.751 | nhieu quen can (sp^2): 7.571 | nhieu trung binh cong: 2.7
Cau 3: W = 3.751 (Python t=2.0322: 3.751 ) | nhieu quen x2: 1.875 | nhieu dung z=1.96: 3.618
Cau 4: z0 (gop) = 2.89 (chinh xac: 2.8868 ) | nhieu khong gop: 2.9
Cau 5: KTC 90% (z=1.645): ( 0.0073 , 0.0927 ) | nhieu dung z=1.96: ( -0.0008 , 0.1008 )</div>
<p><strong>Quick exam self-checks:</strong> (1) s<sub>p</sub> MUST lie strictly between min(s<sub>1</sub>, s<sub>2</sub>) and max(s<sub>1</sub>, s<sub>2</sub>); (2) pooled p̂ MUST lie strictly between min(p̂<sub>1</sub>, p̂<sub>2</sub>) and max(p̂<sub>1</sub>, p̂<sub>2</sub>); (3) Welch ν MUST lie in [min(n<sub>1</sub> − 1, n<sub>2</sub> − 1), n<sub>1</sub> + n<sub>2</sub> − 2]; (4) if the question says "width", always check you multiplied E by 2.</p>

<h3>How it works at a company</h3>
<p>When a software team ships a new search page on cuongthai.com (made-up numbers), they never look at just one number. They pull aggregated counts and sums from PostgreSQL (or Excel / Python), run a <strong>two-proportion z-test + 95% CI</strong> on the <em>primary metric</em> (search-to-click conversion: 1,140/10,000 vs 1,245/10,000), AND run a <strong>Welch t-test</strong> (the industry default — never assuming equal variances!) on the <em>guardrail metric</em> (API response latency: 84.2 ms vs 88.6 ms). To study production A/B experiment design, guardrails, and peeking traps in depth, see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">Statistics &amp; Data Science — lesson 8.2</a> and <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">lesson 8.3</a>.</p>
<pre><code class="language-python">import math
from tk import *

# At a company: A/B test of a new search page on cuongthai.com (MADE-UP NUMBERS)
xA, nA = 1140, 10000
xB, nB = 1245, 10000
pA, pB = xA / nA, xB / nB
pp = (xA + xB) / (nA + nB)
se_p = math.sqrt(pp * (1 - pp) * (1 / nA + 1 / nB))
z0 = (pB - pA) / se_p
pval_prop = 2 * (1 - z_cdf(abs(z0)))
se_u = math.sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB)
z95 = z_ppf(0.975)
ci_prop = (pB - pA - z95 * se_u, pB - pA + z95 * se_u)

print("=== 1) Chi so chinh: ty le click (B - A) ===")
print("pA =", round(pA, 4), " pB =", round(pB, 4), " chenh lech =", round(pB - pA, 4), "(+1.05 diem %)")
print("z0 =", round(z0, 4), " P(2p) =", round(pval_prop, 4))
print("KTC 95% (khong gop): (", round(ci_prop[0], 4), ",", round(ci_prop[1], 4), ")")

mA, meanA, sdA = 400, 84.2, 22.5
mB, meanB, sdB = 400, 88.6, 31.0
A = sdA**2 / mA
B = sdB**2 / mB
se_w = math.sqrt(A + B)
t0 = (meanB - meanA) / se_w
nu = (A + B)**2 / (A**2 / (mA - 1) + B**2 / (mB - 1))
df_w = math.floor(nu)
pval_lat = 2 * (1 - t_cdf(abs(t0), df_w))
t95 = t_ppf(0.975, df_w)
ci_lat = (meanB - meanA - t95 * se_w, meanB - meanA + t95 * se_w)

print("=== 2) Chi so hang rao: do tre API (B - A, Welch t) ===")
print("meanB - meanA =", round(meanB - meanA, 2), "ms  SE_W =", round(se_w, 4), " t0* =", round(t0, 4), " df =", df_w)
print("P(2p) =", round(pval_lat, 4), " KTC 95%: (", round(ci_lat[0], 2), ",", round(ci_lat[1], 2), ") ms")
print("Quyet dinh: Click tang co y nghia (+1.05 pp), do tre tang +4.4 ms (&lt; nguong hang rao 15 ms) -&gt; DUOC bat dan.")</code></pre>
<div class="out">=== 1) Chi so chinh: ty le click (B - A) ===
pA = 0.114  pB = 0.1245  chenh lech = 0.0105 (+1.05 diem %)
z0 = 2.291  P(2p) = 0.022
KTC 95% (khong gop): ( 0.0015 , 0.0195 )
=== 2) Chi so hang rao: do tre API (B - A, Welch t) ===
meanB - meanA = 4.4 ms  SE_W = 1.9152  t0* = 2.2974  df = 728
P(2p) = 0.0219  KTC 95%: ( 0.64 , 8.16 ) ms
Quyet dinh: Click tang co y nghia (+1.05 pp), do tre tang +4.4 ms (&lt; nguong hang rao 15 ms) -&gt; DUOC bat dan.</div>

<h3>The interviewer will ask</h3>
<ol>
<li><strong>"Why do most data teams default to Welch's t-test instead of pooled t-test?"</strong> — <em>Short answer:</em> When variances are truly equal, Welch loses almost no power; when variances differ and sample sizes are unequal, pooled t's Type I error can blow up past 20% or collapse to near 0% (as we simulated), whereas Welch holds α ≈ 0.05 without needing a risky pre-test for equal variances.</li>
<li><strong>"Why do we pool p̂ in a two-proportion hypothesis test, yet use unpooled p̂<sub>1</sub>, p̂<sub>2</sub> in the confidence interval?"</strong> — <em>Short answer:</em> A hypothesis test computes sampling variability <em>assuming H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> is true</em>, so the best estimate of the single common proportion is (X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>). A confidence interval does NOT assume p<sub>1</sub> = p<sub>2</sub>; pooling inside it breaks its 95% coverage whenever p<sub>1</sub> ≠ p<sub>2</sub>.</li>
<li><strong>"Our A/B test on 200,000 users gave P = 0.002 for a +0.1% conversion lift. Should we ship?"</strong> — <em>Short answer:</em> Not automatically. P = 0.002 only says the lift is unlikely to be zero (statistical significance); with 200,000 users, SE is tiny. Check the 95% confidence interval, guardrail metrics (latency, error rate), and engineering/maintenance cost before deciding (practical significance).</li>
</ol>

<h3>★ Advanced / beyond the textbook (not examined)</h3>
<ul>
<li><strong>F-test for equal variances (Montgomery 10.5 — not in FLM):</strong> Tests H<sub>0</sub>: σ<sub>1</sub>² = σ<sub>2</sub>² via F<sub>0</sub> = s<sub>1</sub>²/s<sub>2</sub>², but is notoriously sensitive to non-normality; modern practice skips two-stage pre-testing and goes straight to Welch t.</li>
<li><strong>Non-parametric &amp; resampling tests:</strong> When two samples are heavily skewed or small, rank tests (Mann–Whitney U) or permutation tests (Extra challenge above) avoid normality assumptions — see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">Statistics &amp; Data Science — lesson 5.3</a>.</li>
<li><strong>Variance reduction in online A/B tests (CUPED):</strong> Uses pre-experiment user behaviour (the same intuition that made paired t 27× tighter in Exercise 6!) to cut SE without waiting for more users — see <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-4-nang-cao">Statistics &amp; Data Science — lesson 8.4</a>.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li><strong>Known σ:</strong> Two independent groups give n<sub>1</sub> = 25, x̄<sub>1</sub> = 54.0, σ<sub>1</sub> = 5.0 and n<sub>2</sub> = 36, x̄<sub>2</sub> = 50.5, σ<sub>2</sub> = 6.0. By hand, compute SE, z<sub>0</sub>, two-sided conclusion at α = 0.05 (z<sub>0.025</sub> = 1.96), and the width W of the 95% CI.</li>
<li><strong>Pooled t:</strong> Two independent groups (equal variances assumed) give n<sub>1</sub> = 12, x̄<sub>1</sub> = 31.0, s<sub>1</sub> = 4.0 and n<sub>2</sub> = 14, x̄<sub>2</sub> = 27.5, s<sub>2</sub> = 5.0. By hand, compute df, s<sub>p</sub>, SE, t<sub>0</sub>, and test H<sub>1</sub>: μ<sub>1</sub> &gt; μ<sub>2</sub> at α = 0.05 (t<sub>0.05,24</sub> = 1.711).</li>
<li><strong>Two proportions:</strong> Group 1 has 36 successes out of 300; Group 2 has 21 out of 300. By hand, compute pooled p̂, z<sub>0</sub> (two-sided α = 0.05), and the unpooled 95% CI for p<sub>1</sub> − p<sub>2</sub>.</li>
<li>Run the Python script below to check every single digit.</li>
</ol><p><strong>Done when:</strong> your paper work matches (1) SE = 1.4142, z<sub>0</sub> = 2.4749 (reject, P = 0.0133), W<sub>95</sub> = 5.5437; (2) df = 24, s<sub>p</sub> = 4.5689, t<sub>0</sub> = 1.9473 &gt; 1.711 (reject, P = 0.0316); (3) p̂ = 0.0950, z<sub>0</sub> = 2.0885 (reject, P = 0.0368), 95% CI = (0.0032, 0.0968).</p></div>
<pre><code class="language-python">import math
from tk import *

# Practice (15-20 min): 3 quick paper-then-Python drills
se1 = math.sqrt(5.0**2 / 25 + 6.0**2 / 36)
z0_1 = (54.0 - 50.5) / se1
w1_tab = 2 * 1.96 * se1
print("1) SE =", round(se1, 4), " z0 =", round(z0_1, 4), " P(2p) =", round(2 * (1 - z_cdf(abs(z0_1))), 4), " W95 (bang) =", round(w1_tab, 4))

df2 = 12 + 14 - 2
sp2 = (11 * 4.0**2 + 13 * 5.0**2) / df2
sp = math.sqrt(sp2)
se2 = sp * math.sqrt(1 / 12 + 1 / 14)
t0_2 = (31.0 - 27.5) / se2
print("2) df =", df2, " sp =", round(sp, 4), " SE =", round(se2, 4), " t0 =", round(t0_2, 4), " t_0.05,24 =", round(t_ppf(0.95, df2), 3), " P(phai) =", round(1 - t_cdf(t0_2, df2), 4))

p1, p2 = 36 / 300, 21 / 300
pp = 57 / 600
se_p = math.sqrt(pp * (1 - pp) * (1 / 300 + 1 / 300))
z0_3 = (p1 - p2) / se_p
se_u = math.sqrt(p1 * (1 - p1) / 300 + p2 * (1 - p2) / 300)
lo3, hi3 = (p1 - p2) - 1.96 * se_u, (p1 - p2) + 1.96 * se_u
print("3) p_pool =", round(pp, 4), " z0 =", round(z0_3, 4), " P(2p) =", round(2 * (1 - z_cdf(abs(z0_3))), 4))
print("   KTC 95% (bang z=1.96): (", round(lo3, 4), ",", round(hi3, 4), ")")</code></pre>
<div class="out">1) SE = 1.4142  z0 = 2.4749  P(2p) = 0.0133  W95 (bang) = 5.5437
2) df = 24  sp = 4.5689  SE = 1.7974  t0 = 1.9473  t_0.05,24 = 1.711  P(phai) = 0.0316
3) p_pool = 0.095  z0 = 2.0885  P(2p) = 0.0368
   KTC 95% (bang z=1.96): ( 0.0032 , 0.0968 )</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">independent samples</span><span class="v">two groups drawn separately with no unit-to-unit link between them.</span></div>
<div class="kv"><span class="k">paired samples</span><span class="v">same subjects measured twice (before/after); analyse the difference column d<sub>i</sub> with df = n − 1.</span></div>
<div class="kv"><span class="k">pooled variance s<sub>p</sub>²</span><span class="v">df-weighted average of s<sub>1</sub>² and s<sub>2</sub>² when σ<sub>1</sub>² = σ<sub>2</sub>² is assumed; take √ to get s<sub>p</sub>.</span></div>
<div class="kv"><span class="k">Welch–Satterthwaite df (⌊ν⌋)</span><span class="v">effective degrees of freedom when σ<sub>1</sub>² ≠ σ<sub>2</sub>², rounded DOWN to an integer per Montgomery.</span></div>
<div class="kv"><span class="k">pooled proportion p̂</span><span class="v">(X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>), used ONLY when testing H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, never in the CI.</span></div>
<div class="kv"><span class="k">unpooled SE (two proportions)</span><span class="v">√(p̂<sub>1</sub>(1 − p̂<sub>1</sub>)/n<sub>1</sub> + p̂<sub>2</sub>(1 − p̂<sub>2</sub>)/n<sub>2</sub>), used for the confidence interval on p<sub>1</sub> − p<sub>2</sub>.</span></div>
<div class="kv"><span class="k">confidence interval width (W)</span><span class="v">total span upper − lower = 2 × margin of error E.</span></div>
<div class="kv"><span class="k">practical vs statistical significance</span><span class="v">P ≤ α shows an effect is unlikely to be zero; practical significance asks whether the CI size actually matters.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Start every Chapter 9 problem by checking <strong>independent vs paired</strong>, then <strong>two means vs two proportions</strong>, and locking the order Group 1 − Group 2 before touching a calculator.</li>
<li>For two means: known σ → z (10.1); unknown σ with equal variances → pooled t with s<sub>p</sub> and df = n<sub>1</sub> + n<sub>2</sub> − 2 (10.2 Case 1); unknown σ with unequal variances → Welch t with df = ⌊ν⌋ rounded down (10.2 Case 2).</li>
<li>Variances of two independent means ALWAYS ADD: never subtract variances and never add σ<sub>1</sub> + σ<sub>2</sub> directly.</li>
<li>For two proportions (10.6): use <strong>pooled p̂</strong> for the hypothesis test H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, and <strong>unpooled p̂<sub>1</sub>, p̂<sub>2</sub></strong> for the confidence interval on p<sub>1</sub> − p<sub>2</sub>.</li>
<li>Our simulations proved two critical lessons: pooled t breaks severely under unequal variances + unequal sample sizes while Welch holds α ≈ 0.05, and pooling inside a two-proportion CI destroys 95% coverage.</li>
<li>Ready to check your exam speed? Continue to <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-8-quiz">lesson 9.8 — Chapter 9 quiz (8 questions)</a>.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python statistics — official documentation</span><span class="lc-sub">NormalDist, mean, stdev, pstdev: the standard-library tools behind every check in this lab.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Authoritative engineering reference for two-sample t-tests, Welch degrees of freedom, and proportion inference.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Student%27s_t-distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Student's t-distribution — Wikipedia</span><span class="lc-sub">Background on Gosset (1908), degrees of freedom, and two-sample t procedures in English.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — lesson 8.2: designing A/B experiments</span><span class="lc-sub">Go deeper into real-world two-sample experiments: primary metrics, guardrails, and randomisation units.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">MAS291 exam room</span><span class="lc-sub">Drill real PT3 and FE papers — focus on the two-mean and two-proportion questions (usually Q44–46 on FE).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 9 · Bài 9.7 · 🧪 Bài tập + 🛠 Mốc dự án 8 · Montgomery mục 10.1, 10.2, 10.6 — FLM buổi 47–50</span>
<h2>Tám bài tập ghép trọn chương suy luận hai mẫu — và mốc dự án 8: so sánh hai nhóm trên chính bộ dữ liệu của bạn, kiểm chứng t gộp vs t Welch</h2>
<p class="lead">Ba bài đi sâu trước đã trao cho bạn trọn bộ công cụ của Chương 9: so sánh hai trung bình khi <strong>biết σ<sub>1</sub>, σ<sub>2</sub></strong> (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">bài 9.4</a>), so sánh hai trung bình khi <strong>chưa biết phương sai</strong> bằng t gộp hoặc t Welch (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">bài 9.5</a>), và so sánh <strong>hai tỷ lệ</strong> với sai số chuẩn gộp cho kiểm định nhưng không gộp cho khoảng tin cậy (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">bài 9.6</a>) — kèm cách nhận ra dữ liệu ghép cặp (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">bài 9.3</a>). Bài thực hành này bắt bạn phối hợp CẢ BỐN nhánh cùng lúc như bài Assignment và Final Exam thật: tám bài tập tăng dần độ khó (có một đề tiếng Anh dài), bảng chấm điểm, lời giải từng bước kèm Python chạy thật, rồi Mốc dự án 8 trên chính bộ dữ liệu Computer Project của bạn.</p>

<h3>0. Cách làm một bài chương 9 — bảy bước chọn đúng phép kiểm hai mẫu</h3>
<p>Gần như mọi lần mất điểm ở Chương 10 Montgomery (mục 10.1, 10.2, 10.6 — FLM buổi 47–50) đều xảy ra TRƯỚC KHI bấm máy tính: chọn nhầm t gộp khi đề không giả định phương sai bằng nhau, dùng nhầm sai số chuẩn gộp vào khoảng tin cậy hai tỷ lệ, hoặc đảo thứ tự nhóm 1 ↔ nhóm 2 giữa chừng. Hãy tập đi đủ bảy bước này trên giấy cho mọi bài.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Độc lập hay mẫu cặp?</span><span class="lz-d">Hai nhóm tách biệt → dùng công thức hai mẫu (10.1, 10.2, 10.6). Cùng đối tượng đo hai lần ("trước/sau") → kiểm định t mẫu cặp (10.4, bài 9.3).</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Trung bình hay tỷ lệ?</span><span class="lz-d">So sánh trung bình định lượng (μ<sub>1</sub> − μ<sub>2</sub>) hay so sánh tỷ lệ đếm có/không (p<sub>1</sub> − p<sub>2</sub>)?</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Khoá thứ tự &amp; viết H<sub>0</sub>/H<sub>1</sub></span><span class="lz-d">Ghi ngay "Nhóm 1 = …, Nhóm 2 = …". Giữ đúng thứ tự μ<sub>1</sub> − μ<sub>2</sub> (hoặc p<sub>1</sub> − p<sub>2</sub>) suốt bài, chú ý Δ<sub>0</sub> (thường bằng 0, đôi khi ≠ 0).</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn đúng nhánh SE</span><span class="lz-d">Biết σ → z; chưa biết σ và phương sai bằng nhau → t gộp; phương sai khác nhau → t Welch; hai tỷ lệ → SE gộp cho kiểm định, SE KHÔNG gộp cho KTC.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Kiểm điều kiện &amp; bậc tự do</span><span class="lz-d">Trung bình: tổng thể chuẩn hoặc n lớn. Tỷ lệ: cả 4 số đếm kỳ vọng ≥ 5. t gộp: df = n<sub>1</sub> + n<sub>2</sub> − 2; t Welch: df = ⌊ν⌋ (làm tròn XUỐNG theo Montgomery).</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Tính &amp; tự kiểm nhanh</span><span class="lz-d">Tính z<sub>0</sub> / t<sub>0</sub>, giá trị tới hạn hoặc P-value, hay KTC và độ rộng W = 2E. Kiểm dấu, độ lớn và đảm bảo SE luôn dương.</span></div><div class="lz-step"><span class="lz-k">Bước 7</span><span class="lz-t">Kết luận bằng lời</span><span class="lz-d">Ghi "bác bỏ H<sub>0</sub>" hay "không bác bỏ H<sub>0</sub>" ở mức α, dịch sang ngữ cảnh nhóm nào cao hơn, rồi cân nhắc ý nghĩa thực tế.</span></div></div>

<h3>Từ khoá tiếng Anh trong đề — gặp là biết ngay nhánh nào</h3>
<table><thead><tr><th>Cụm từ tiếng Anh trong đề thi</th><th>Nghĩa tiếng Việt dễ hiểu</th><th>Báo hiệu nhánh / công thức nào</th></tr></thead><tbody>
<tr><td>two independent random samples</td><td>hai mẫu ngẫu nhiên độc lập</td><td>Dùng công thức hai mẫu (10.1, 10.2 hoặc 10.6), không dùng mẫu cặp</td></tr>
<tr><td>before and after / same subjects / matched pairs</td><td>trước và sau / cùng đối tượng / ghép cặp</td><td>Kiểm định t mẫu cặp (bài 9.3, df = n − 1 với n = số cặp)</td></tr>
<tr><td>known standard deviations σ<sub>1</sub>, σ<sub>2</sub> / population variances are known</td><td>đã biết độ lệch chuẩn / phương sai tổng thể</td><td>Kiểm định z và KTC z cho hai trung bình (10.1, bài 9.4)</td></tr>
<tr><td>assume equal variances / same variance</td><td>giả sử hai phương sai bằng nhau (σ<sub>1</sub>² = σ<sub>2</sub>²)</td><td>Kiểm định t gộp (pooled t): s<sub>p</sub>², df = n<sub>1</sub> + n<sub>2</sub> − 2 (10.2 TH1, bài 9.5)</td></tr>
<tr><td>do not assume equal variances / unequal variances</td><td>không giả sử phương sai bằng nhau (σ<sub>1</sub>² ≠ σ<sub>2</sub>²)</td><td>Kiểm định t Welch: t<sub>0</sub>*, df = ⌊ν⌋ làm tròn XUỐNG (10.2 TH2, bài 9.5)</td></tr>
<tr><td>pooled standard deviation / pooled estimator</td><td>độ lệch chuẩn gộp / ước lượng gộp</td><td>s<sub>p</sub> = √(s<sub>p</sub>²) cho trung bình (ĐỪNG dừng ở s<sub>p</sub>²); p̂ = (X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>) cho tỷ lệ</td></tr>
<tr><td>exceeds by more than Δ<sub>0</sub> / at least Δ<sub>0</sub> higher</td><td>vượt quá hơn Δ<sub>0</sub> / cao hơn ít nhất Δ<sub>0</sub></td><td>H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = Δ<sub>0</sub>, H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; Δ<sub>0</sub> (nhớ trừ Δ<sub>0</sub> trên tử số)</td></tr>
<tr><td>width of the confidence interval</td><td>độ rộng của khoảng tin cậy</td><td>W = 2 · (giá trị tới hạn) · SE = 2E (ĐỪNG quên nhân 2)</td></tr>
<tr><td>difference in two fractions defective / proportions</td><td>hiệu hai tỷ lệ phế phẩm / tỷ lệ</td><td>Mục 10.6 (bài 9.6): z<sub>0</sub> GỘP cho H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, SE KHÔNG gộp cho KTC</td></tr>
<tr><td>is it reasonable to conclude / is there evidence</td><td>có hợp lý để kết luận / có bằng chứng không</td><td>Chạy đủ 7 bước kiểm định rồi kết luận bác bỏ / không bác bỏ H<sub>0</sub></td></tr>
</tbody></table>

<h3>Cây chọn công thức chương 9: nhìn dữ kiện đề cho là ra nhánh</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hai cột dữ liệu có ghép cặp trên cùng đối tượng không?</div><div class="lz-nsub">Có → lập cột hiệu d<sub>i</sub> = x<sub>1i</sub> − x<sub>2i</sub> rồi chạy t một mẫu với df = n − 1 (bài 9.3, Montgomery 10.4). Không (hai mẫu độc lập) → sang nút 2.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đang so sánh hai tỷ lệ (số đếm X<sub>1</sub>/n<sub>1</sub>, X<sub>2</sub>/n<sub>2</sub>)?</div><div class="lz-nsub">Có → Montgomery 10.6 (bài 9.6): dùng p̂ gộp khi kiểm định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>; dùng p̂<sub>1</sub>, p̂<sub>2</sub> riêng (không gộp) khi lập KTC cho p<sub>1</sub> − p<sub>2</sub>. Không (hai trung bình) → sang nút 3.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đề có cho sẵn σ<sub>1</sub>, σ<sub>2</sub> của tổng thể không?</div><div class="lz-nsub">Có → dùng z hai trung bình (Montgomery 10.1, bài 9.4). Không (chỉ có s<sub>1</sub>, s<sub>2</sub> của mẫu) → sang nút 4.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đề có "giả sử phương sai bằng nhau" (σ<sub>1</sub>² = σ<sub>2</sub>²) không?</div><div class="lz-nsub">Có → t gộp với s<sub>p</sub>² và df = n<sub>1</sub> + n<sub>2</sub> − 2 (10.2 TH1). Không / phương sai khác nhau → t Welch với SE<sub>W</sub> = √(s<sub>1</sub>²/n<sub>1</sub> + s<sub>2</sub>²/n<sub>2</sub>) và df = ⌊ν⌋ (10.2 TH2, bài 9.5).</div></div></div></div>

<h3>Bảng công thức cả chương 9 — mỗi công thức kèm điều kiện dùng</h3>
<p>Phần này ứng với <strong>Montgomery mục 10.1, 10.2, 10.6 — FLM buổi 47–50</strong>, cộng nhắc ngắn mục <strong>10.4</strong> (mẫu cặp, bài 9.3 — ngoài danh sách buổi FLM nhưng rất cần để không nhận nhầm thiết kế). Đọc ký hiệu thành lời: <strong>x̄<sub>1</sub> − x̄<sub>2</sub></strong> đọc là "ích-ngang một trừ ích-ngang hai" (hiệu hai trung bình mẫu); <strong>Δ<sub>0</sub></strong> đọc là "đen-ta không" (hiệu giả thuyết dưới H<sub>0</sub>); <strong>s<sub>p</sub></strong> đọc là "ét-pê" (độ lệch chuẩn gộp); <strong>⌊ν⌋</strong> đọc là "sàn của nuy" (bậc tự do Welch–Satterthwaite làm tròn XUỐNG số nguyên); <strong>p̂</strong> đọc là "pê mũ" (tỷ lệ mẫu gộp).</p>
<div class="formula"><span class="lbl">10.1 — Hai trung bình khi biết σ<sub>1</sub>, σ<sub>2</sub> (kiểm định z, KTC, độ rộng, cỡ mẫu)</span>SE = √( σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub> ) &nbsp;|&nbsp; z<sub>0</sub> = (x̄<sub>1</sub> − x̄<sub>2</sub> − Δ<sub>0</sub>) / SE<br>KTC 100(1 − α)%: (x̄<sub>1</sub> − x̄<sub>2</sub>) ± z<sub>α/2</sub> · SE &nbsp;|&nbsp; Độ rộng W = 2 · z<sub>α/2</sub> · SE<br>Cỡ mẫu bằng nhau cho biên sai số E: n<sub>1</sub> = n<sub>2</sub> = n = (z<sub>α/2</sub> / E)² · (σ<sub>1</sub>² + σ<sub>2</sub>²), làm tròn LÊN</div>
<div class="formula"><span class="lbl">10.2 Trường hợp 1 — Hai trung bình, chưa biết σ, giả sử σ<sub>1</sub>² = σ<sub>2</sub>² (t gộp / pooled t)</span>s<sub>p</sub>² = [ (n<sub>1</sub> − 1)s<sub>1</sub>² + (n<sub>2</sub> − 1)s<sub>2</sub>² ] / (n<sub>1</sub> + n<sub>2</sub> − 2) &nbsp;|&nbsp; s<sub>p</sub> = √(s<sub>p</sub>²) &nbsp;|&nbsp; df = n<sub>1</sub> + n<sub>2</sub> − 2<br>SE<sub>p</sub> = s<sub>p</sub> · √(1/n<sub>1</sub> + 1/n<sub>2</sub>) &nbsp;|&nbsp; t<sub>0</sub> = (x̄<sub>1</sub> − x̄<sub>2</sub> − Δ<sub>0</sub>) / SE<sub>p</sub><br>KTC 100(1 − α)%: (x̄<sub>1</sub> − x̄<sub>2</sub>) ± t<sub>α/2, n₁+n₂−2</sub> · SE<sub>p</sub></div>
<div class="formula"><span class="lbl">10.2 Trường hợp 2 — Hai trung bình, chưa biết σ, σ<sub>1</sub>² ≠ σ<sub>2</sub>² (t Welch)</span>A = s<sub>1</sub>²/n<sub>1</sub>, &nbsp; B = s<sub>2</sub>²/n<sub>2</sub> &nbsp;|&nbsp; SE<sub>W</sub> = √(A + B) &nbsp;|&nbsp; t<sub>0</sub>* = (x̄<sub>1</sub> − x̄<sub>2</sub> − Δ<sub>0</sub>) / SE<sub>W</sub><br>ν = (A + B)² / [ A²/(n<sub>1</sub> − 1) + B²/(n<sub>2</sub> − 1) ], &nbsp; df = ⌊ν⌋ (làm tròn XUỐNG theo Montgomery)<br>KTC 100(1 − α)%: (x̄<sub>1</sub> − x̄<sub>2</sub>) ± t<sub>α/2, ⌊ν⌋</sub> · SE<sub>W</sub></div>
<div class="formula"><span class="lbl">10.6 — Hai tỷ lệ: GỘP khi kiểm định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, KHÔNG gộp khi lập KTC</span>p̂<sub>1</sub> = X<sub>1</sub>/n<sub>1</sub>, &nbsp; p̂<sub>2</sub> = X<sub>2</sub>/n<sub>2</sub>, &nbsp; p̂ = (X<sub>1</sub> + X<sub>2</sub>) / (n<sub>1</sub> + n<sub>2</sub>)<br>Kiểm định (gộp): z<sub>0</sub> = (p̂<sub>1</sub> − p̂<sub>2</sub>) / √( p̂(1 − p̂) · (1/n<sub>1</sub> + 1/n<sub>2</sub>) )<br>KTC 100(1 − α)% (không gộp): (p̂<sub>1</sub> − p̂<sub>2</sub>) ± z<sub>α/2</sub> · √( p̂<sub>1</sub>(1 − p̂<sub>1</sub>)/n<sub>1</sub> + p̂<sub>2</sub>(1 − p̂<sub>2</sub>)/n<sub>2</sub> )</div>
<div class="formula"><span class="lbl">10.4 (đồng hành, bài 9.3) — Kiểm định t mẫu cặp (n = số CẶP)</span>d<sub>i</sub> = x<sub>1i</sub> − x<sub>2i</sub> &nbsp;|&nbsp; t<sub>0</sub> = (d̄ − Δ<sub>0</sub>) / (s<sub>d</sub> / √n), &nbsp; df = n − 1 &nbsp;|&nbsp; KTC: d̄ ± t<sub>α/2, n−1</sub> · (s<sub>d</sub> / √n)</div>
<div class="kv-grid">
<div class="kv"><span class="k">Phương sai luôn CỘNG</span><span class="v">Dù ta lấy hiệu hai trung bình (x̄<sub>1</sub> − x̄<sub>2</sub>), độ bất định của hai mẫu độc lập cộng dồn nhau: V(X̄<sub>1</sub> − X̄<sub>2</sub>) = σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>.</span></div>
<div class="kv"><span class="k">s<sub>p</sub> khác s<sub>p</sub>²</span><span class="v">s<sub>p</sub>² là phương sai gộp; s<sub>p</sub> = √(s<sub>p</sub>²) là độ lệch chuẩn gộp (luôn nằm giữa s<sub>1</sub> và s<sub>2</sub>).</span></div>
<div class="kv"><span class="k">Vì sao s<sub>p</sub>² gộp theo bậc tự do (n − 1)</span><span class="v">Dưới giả thiết σ<sub>1</sub>² = σ<sub>2</sub>² = σ², cả s<sub>1</sub>² lẫn s<sub>2</sub>² đều ước lượng chung một σ², nhưng chứa lần lượt (n<sub>1</sub> − 1) và (n<sub>2</sub> − 1) bậc tự do thông tin về độ phân tán. Gộp có trọng số theo (n − 1) tức lấy tổng bình phương độ lệch của cả hai mẫu chia cho tổng bậc tự do (n<sub>1</sub> + n<sub>2</sub> − 2), ưu tiên mẫu lớn hơn để cho ước lượng không chệch của σ².</span></div>
<div class="kv"><span class="k">Vì sao kiểm định gộp p̂ còn KTC thì không</span><span class="v">Khi kiểm định, ta tính z<sub>0</sub> <em>dưới giả thiết H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> = p là đúng</em>, nên gộp cả hai mẫu thành p̂ = (X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>) là ước lượng tốt nhất cho tỷ lệ chung p đó. Ngược lại, khoảng tin cậy KHÔNG giả định p<sub>1</sub> = p<sub>2</sub>, nên phải ước lượng phương sai từng nhóm riêng bằng p̂<sub>1</sub> và p̂<sub>2</sub>.</span></div>
<div class="kv"><span class="k">Khung tự kiểm bậc tự do Welch</span><span class="v">Luôn kiểm min(n<sub>1</sub> − 1, n<sub>2</sub> − 1) ≤ ν ≤ n<sub>1</sub> + n<sub>2</sub> − 2. Nếu ν rơi ngoài đoạn này là chắc chắn bấm nhầm.</span></div>
<div class="kv"><span class="k">Điều kiện áp dụng</span><span class="v">Trung bình: hai mẫu độc lập + tổng thể chuẩn (hoặc n<sub>1</sub>, n<sub>2</sub> lớn theo CLT). Tỷ lệ: n<sub>1</sub>p̂, n<sub>1</sub>(1 − p̂), n<sub>2</sub>p̂, n<sub>2</sub>(1 − p̂) đều ≥ 5 cho kiểm định; X<sub>1</sub>, n<sub>1</sub> − X<sub>1</sub>, X<sub>2</sub>, n<sub>2</sub> − X<sub>2</sub> đều ≥ 5 cho KTC.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba lỗi làm rớt điểm âm thầm nhất ở Chương 9.</strong> (1) Cộng thẳng σ thay vì cộng σ² (hoặc quên bình phương σ<sub>1</sub>, σ<sub>2</sub> trong căn). (2) Dừng ở s<sub>p</sub>² khi đề hỏi <em>độ lệch chuẩn gộp</em> (pooled standard deviation) s<sub>p</sub>, hoặc lấy df = n<sub>1</sub> + n<sub>2</sub> thay vì n<sub>1</sub> + n<sub>2</sub> − 2. (3) Đưa tỷ lệ gộp p̂ vào khoảng tin cậy của p<sub>1</sub> − p<sub>2</sub> (KTC KHÔNG BAO GIỜ gộp) hoặc đảo nhóm 1 ↔ nhóm 2 giữa bài làm ngược dấu z<sub>0</sub>.</p></div>

<h3>1. Bản đồ: bài tập nào luyện mục nào</h3>
<table><thead><tr><th>Bài</th><th>Kỹ năng chính được luyện</th><th>Mục Montgomery</th><th>Bài cần xem lại</th></tr></thead><tbody>
<tr><td>1</td><td>Nhận diện nhánh (z, t gộp, t Welch, t mẫu cặp, hai tỷ lệ), viết H<sub>0</sub>/H<sub>1</sub>, kiểm dấu khi đảo thứ tự nhóm</td><td>10.1, 10.2, 10.4, 10.6</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">9.4</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">9.6</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">9.3</a></td></tr>
<tr><td>2</td><td>Hai trung bình biết σ<sub>1</sub>, σ<sub>2</sub>: kiểm định z, P-value, KTC &amp; độ rộng, Δ<sub>0</sub> ≠ 0, cỡ mẫu n</td><td>10.1</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-4-hai-trung-binh-biet-phuong-sai">9.4</a></td></tr>
<tr><td>3</td><td>Hai trung bình chưa biết σ, giả sử phương sai bằng nhau: s<sub>p</sub>², s<sub>p</sub>, t gộp, kẹp khoảng P-value, độ rộng KTC 95%</td><td>10.2 (TH1)</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a></td></tr>
<tr><td>4</td><td>Hai trung bình phương sai khác nhau: t Welch t<sub>0</sub>*, ⌊ν⌋, KTC 95%, và thấy t gộp sai lật ngược kết luận</td><td>10.2 (TH2)</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a></td></tr>
<tr><td>5</td><td>Hai tỷ lệ: kiểm định z gộp vs KTC 90% không gộp, kiểm 4 số đếm, bẫy trung bình cộng &amp; bẫy SE gộp</td><td>10.6</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-6-hai-ty-le-di-sau">9.6</a></td></tr>
<tr><td>6</td><td>Thiết kế mẫu cặp vs độc lập trên dữ liệu thô (8 API endpoint trước và sau khi thêm index CSDL)</td><td>10.4 vs 10.2</td><td><a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-mau-cap">9.3</a>, <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-5-hai-trung-binh-t">9.5</a></td></tr>
<tr><td>7</td><td>Tổng hợp khái niệm có số: ý nghĩa thống kê vs thực tế, đối ngẫu KTC, bẫy cộng σ, bẫy KTC gộp</td><td>10.1, 10.2, 10.6</td><td>9.4, 9.5, 9.6</td></tr>
<tr><td>8</td><td>Đề tiếng Anh dài kiểu FE phủ mọi nhánh (10.1, 10.2 TH1/TH2, 10.6 + bắt lỗi câu phát biểu quản lý)</td><td>10.1, 10.2, 10.6</td><td>9.4, 9.5, 9.6</td></tr>
</tbody></table>
<p>Bạn cũng có thể xem nhanh lại hai bài video cũ <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-trung-binh">9.1</a> (hiệu hai trung bình) và <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-hai-ty-le">9.2</a> (hiệu hai tỷ lệ) để ôn tóm tắt công thức.</p>

<h3>2. Mã khởi đầu: bộ đồ nghề chương 9 bằng Python thuần</h3>
<p>Đặt tệp <code>tk.py</code> (thư viện thống kê thuần Python chuẩn của khoá) cùng thư mục với tệp <code>toolbox9.py</code> dưới đây, rồi chạy <code>python3 toolbox9.py</code> (Mac) hoặc <code>py toolbox9.py</code> (Windows). Bốn nhánh chính nằm gọn trong bốn hàm để bạn tự đối chiếu từng bài tính tay.</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import *

# Bo do nghe chuong 9: suy luan hai mau (Montgomery 10.1, 10.2, 10.6 + 10.4 mau cap)
def zc(a):
    return round(z_ppf(1 - a), 3)

def tc(a, nu):
    return round(t_ppf(1 - a, nu), 3)

def p_from_z(z0, side):
    if side == 'right':
        return 1 - z_cdf(z0)
    if side == 'left':
        return z_cdf(z0)
    return 2 * (1 - z_cdf(abs(z0)))

def p_from_t(t0, nu, side):
    if side == 'right':
        return 1 - t_cdf(t0, nu)
    if side == 'left':
        return t_cdf(t0, nu)
    return 2 * (1 - t_cdf(abs(t0), nu))

def two_mean_z(x1, x2, s1, s2, n1, n2, d0=0.0, side='two', alpha=0.05):
    se = math.sqrt(s1**2 / n1 + s2**2 / n2)
    z0 = (x1 - x2 - d0) / se
    p = p_from_z(z0, side)
    crit = z_ppf(1 - alpha / 2)
    ci = (x1 - x2 - crit * se, x1 - x2 + crit * se)
    return se, z0, p, ci

def two_mean_pooled_t(x1, x2, s1, s2, n1, n2, d0=0.0, side='two', alpha=0.05):
    df = n1 + n2 - 2
    sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
    sp = math.sqrt(sp2)
    se = sp * math.sqrt(1 / n1 + 1 / n2)
    t0 = (x1 - x2 - d0) / se
    p = p_from_t(t0, df, side)
    crit = t_ppf(1 - alpha / 2, df)
    ci = (x1 - x2 - crit * se, x1 - x2 + crit * se)
    return sp, df, se, t0, p, ci

def two_mean_welch_t(x1, x2, s1, s2, n1, n2, d0=0.0, side='two', alpha=0.05):
    a = s1**2 / n1
    b = s2**2 / n2
    se = math.sqrt(a + b)
    t0 = (x1 - x2 - d0) / se
    nu_raw = (a + b)**2 / (a**2 / (n1 - 1) + b**2 / (n2 - 1))
    df = math.floor(nu_raw)
    p = p_from_t(t0, df, side)
    crit = t_ppf(1 - alpha / 2, df)
    ci = (x1 - x2 - crit * se, x1 - x2 + crit * se)
    return nu_raw, df, se, t0, p, ci

def two_prop(x1, n1, x2, n2, side='two', alpha=0.05):
    p1 = x1 / n1
    p2 = x2 / n2
    p_pool = (x1 + x2) / (n1 + n2)
    se_pool = math.sqrt(p_pool * (1 - p_pool) * (1 / n1 + 1 / n2))
    z0 = (p1 - p2) / se_pool
    pval = p_from_z(z0, side)
    se_ci = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    crit = z_ppf(1 - alpha / 2)
    ci = (p1 - p2 - crit * se_ci, p1 - p2 + crit * se_ci)
    return p_pool, se_pool, z0, pval, se_ci, ci

print("Gia tri toi han thuong dung (3 chu so):")
print("z_0.05 =", zc(0.05), " z_0.025 =", zc(0.025), " z_0.005 =", zc(0.005))
print("t_0.025,26 =", tc(0.025, 26), " t_0.025,38 =", tc(0.025, 38), " t_0.05,38 =", tc(0.05, 38))
print("--- thu nhanh 4 nhanh chinh ---")
se, z0, p, ci = two_mean_z(52.0, 49.0, 6.0, 8.0, 36, 64)
print("1) z biet sigma: SE =", round(se, 4), " z0 =", round(z0, 4), " P(2p) =", round(p, 4))
sp, df, se, t0, p, ci = two_mean_pooled_t(85.0, 81.0, 4.0, 5.0, 10, 12)
print("2) t gop: sp =", round(sp, 4), " df =", df, " t0 =", round(t0, 4), " P(2p) =", round(p, 4))
nu, df, se, t0, p, ci = two_mean_welch_t(85.0, 81.0, 3.0, 12.0, 10, 12)
print("3) t Welch: nu =", round(nu, 2), " floor =", df, " t0* =", round(t0, 4), " P(2p) =", round(p, 4))
pp, sep, z0, p, seci, ci = two_prop(30, 200, 20, 250)
print("4) 2 ty le: p_pool =", round(pp, 4), " z0 =", round(z0, 4), " P(2p) =", round(p, 4), " SE_ci =", round(seci, 4))</code></pre>
<div class="out">Gia tri toi han thuong dung (3 chu so):
z_0.05 = 1.645  z_0.025 = 1.96  z_0.005 = 2.576
t_0.025,26 = 2.056  t_0.025,38 = 2.024  t_0.05,38 = 1.686
--- thu nhanh 4 nhanh chinh ---
1) z biet sigma: SE = 1.4142  z0 = 2.1213  P(2p) = 0.0339
2) t gop: sp = 4.5771  df = 20  t0 = 2.041  P(2p) = 0.0547
3) t Welch: nu = 12.63  floor = 12  t0* = 1.1137  P(2p) = 0.2872
4) 2 ty le: p_pool = 0.1111  z0 = 2.3479  P(2p) = 0.0189  SE_ci = 0.0305</div>
<p>Chú ý dòng 3: Welch ra ν = 12.63 và theo Montgomery ta làm tròn XUỐNG thành df = 12 (không làm tròn lên 13). Chú ý dòng 4: hàm hai tỷ lệ cố tình tính HAI sai số chuẩn khác nhau — gộp cho z<sub>0</sub> và không gộp (<code>SE_ci</code>) cho khoảng tin cậy.</p>

<h3>3. Tám bài tập</h3>
<p>Hãy tính tay trên giấy TRƯỚC rồi mới chạy Python kiểm lại. Dùng các giá trị tới hạn chuẩn của Montgomery (z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96, z<sub>0.005</sub> = 2.576 và các giá trị t in sẵn trong từng bài). Mọi tình huống và số liệu bên dưới đều là ví dụ tự đặt để luyện tập.</p>

<h3>Bài 1 — Nhận diện nhánh, viết H<sub>0</sub>/H<sub>1</sub> và thứ tự nhóm (Montgomery 10.1, 10.2, 10.4, 10.6 · xem bài 9.3–9.6)</h3>
<p>Với mỗi tình huống sau, hãy nêu: (i) tham số cần kiểm định, (ii) H<sub>0</sub> và H<sub>1</sub>, (iii) nhánh thống kê kiểm định (z, t gộp, t Welch, t mẫu cặp, hay z hai tỷ lệ), và (iv) bậc tự do (nếu dùng t).</p>
<ol type="a">
<li>Hai cụm máy chủ đám mây (cloud regions) độc lập đã biết độ lệch chuẩn độ trễ tổng thể σ<sub>1</sub>, σ<sub>2</sub>; muốn kiểm định xem độ trễ trung bình thật của hai cụm có <em>khác nhau</em> không.</li>
<li>Cùng dữ kiện biết σ<sub>1</sub>, σ<sub>2</sub>; muốn tìm bằng chứng rằng độ trễ trung bình Cụm 1 cao hơn Cụm 2 <em>hơn 5 ms</em>.</li>
<li>Hai nhà máy độc lập có số liệu mẫu (n<sub>1</sub>, x̄<sub>1</sub>, s<sub>1</sub>) và (n<sub>2</sub>, x̄<sub>2</sub>, s<sub>2</sub>); đề ghi "giả sử phương sai bằng nhau" (assume equal variances) và hỏi trung bình Nhà máy 1 có <em>nhỏ hơn</em> Nhà máy 2 không.</li>
<li>Cùng số liệu mẫu trên, nhưng đề ghi "không giả sử phương sai bằng nhau" (do not assume equal variances) và hỏi hai trung bình có <em>khác nhau</em> không.</li>
<li>Mười hai sinh viên FPTU làm một bài kiểm tra chẩn đoán <em>trước</em> và <em>sau</em> buổi ôn MAS291 hai tiếng; muốn tìm bằng chứng điểm trung bình <em>tăng lên</em> (D = Sau − Trước).</li>
<li>Hai ca sản xuất được kiểm tra số điện trở lỗi (X<sub>1</sub>/n<sub>1</sub> và X<sub>2</sub>/n<sub>2</sub>); kiểm định xem tỷ lệ lỗi hai ca có <em>khác nhau</em> không.</li>
<li>Giải thích trong một câu điều gì xảy ra với z<sub>0</sub> và P-value hai phía nếu bạn đảo Nhóm 1 ↔ Nhóm 2 trên cùng bộ dữ liệu (kiểm thử với x̄<sub>1</sub> = 75, x̄<sub>2</sub> = 71, σ<sub>1</sub> = 6, σ<sub>2</sub> = 8, n<sub>1</sub> = n<sub>2</sub> = 25).</li>
</ol>

<h3>Bài 2 — Hai trung bình khi biết σ<sub>1</sub>, σ<sub>2</sub>: kiểm định z, KTC, độ rộng, Δ<sub>0</sub> ≠ 0 và cỡ mẫu (Montgomery 10.1 · xem bài 9.4)</h3>
<p>Một nhóm kỹ sư so sánh thời gian phản hồi API trung bình (ms) giữa hai cụm máy chủ độc lập (số giả định). Hệ thống giám sát lâu dài đã xác định độ lệch chuẩn tổng thể <strong>σ<sub>1</sub> = 12 ms</strong> (Cụm 1) và <strong>σ<sub>2</sub> = 15 ms</strong> (Cụm 2). Hai mẫu ngẫu nhiên cho <strong>n<sub>1</sub> = 36, x̄<sub>1</sub> = 148.5 ms</strong> và <strong>n<sub>2</sub> = 45, x̄<sub>2</sub> = 141.0 ms</strong>.</p>
<ol>
<li>Kiểm định H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 đối với H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0 ở α = 0.05 bằng cả giá trị tới hạn (z<sub>0.025</sub> = 1.96) lẫn P-value (Φ(2.50) = 0.9938).</li>
<li>Lập khoảng tin cậy hai phía 95% cho μ<sub>1</sub> − μ<sub>2</sub> và tính tổng độ rộng W (width). Khoảng có chứa 0 không, và điều đó có khớp câu 1 không?</li>
<li>Kiểm định xem Cụm 1 có chậm hơn Cụm 2 <em>hơn 3 ms</em> không (H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 3 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 3) ở α = 0.05 (z<sub>0.05</sub> = 1.645).</li>
<li>Cần lấy bao nhiêu request <em>mỗi cụm</em> (n<sub>1</sub> = n<sub>2</sub> = n) để KTC 95% cho μ<sub>1</sub> − μ<sub>2</sub> có biên sai số E = 4 ms?</li>
</ol>

<h3>Bài 3 — Hai trung bình chưa biết σ, giả sử phương sai bằng nhau: t gộp, s<sub>p</sub> và độ rộng KTC (Montgomery 10.2 TH1 · xem bài 9.5)</h3>
<p>Hai máy CNC tiện bulông chính xác (chiều dài tính bằng mm, số giả định). Hai mẫu độc lập từ hai tổng thể chuẩn cho Máy 1: <strong>n<sub>1</sub> = 18, x̄<sub>1</sub> = 42.6, s<sub>1</sub> = 3.2</strong> và Máy 2: <strong>n<sub>2</sub> = 22, x̄<sub>2</sub> = 39.8, s<sub>2</sub> = 3.8</strong>. <em>Giả sử hai phương sai tổng thể bằng nhau.</em> Cho t<sub>0.05,38</sub> = 1.686, t<sub>0.025,38</sub> = 2.024, t<sub>0.01,38</sub> = 2.429, t<sub>0.005,38</sub> = 2.712.</p>
<ol>
<li>Tính bậc tự do df, phương sai gộp s<sub>p</sub>² và độ lệch chuẩn gộp s<sub>p</sub>.</li>
<li>Kiểm định H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> vs H<sub>1</sub>: μ<sub>1</sub> &gt; μ<sub>2</sub> ở α = 0.05. Kẹp khoảng P-value bằng các mốc bảng trên, rồi tính P-value chính xác bằng Python.</li>
<li>Lập KTC hai phía 95% cho μ<sub>1</sub> − μ<sub>2</sub> và tính độ rộng W.</li>
<li>Kiểm ba lỗi hay gặp trong phòng thi trên chính bộ số này: (i) lấy trung bình cộng (s<sub>1</sub> + s<sub>2</sub>)/2, (ii) quên lấy căn bậc hai (thay thẳng s<sub>p</sub>² vào SE), và (iii) dùng df = n<sub>1</sub> + n<sub>2</sub> = 40.</li>
</ol>

<h3>Bài 4 — Hai trung bình phương sai không bằng nhau: t Welch và hậu quả của việc gộp sai (Montgomery 10.2 TH2 · xem bài 9.5)</h3>
<p>Nhóm backend đo thời gian truy vấn (ms) của hai engine cơ sở dữ liệu khi tải cao (số giả định). Engine A: <strong>n<sub>1</sub> = 12, x̄<sub>1</sub> = 78.4, s<sub>1</sub> = 6.0</strong>; Engine B: <strong>n<sub>2</sub> = 20, x̄<sub>2</sub> = 69.2, s<sub>2</sub> = 16.5</strong>. Hai tổng thể xấp xỉ chuẩn và <em>không giả sử phương sai bằng nhau</em> (để ý s<sub>2</sub> lớn gần gấp 3 lần s<sub>1</sub>). Cho t<sub>0.025,26</sub> = 2.056 và t<sub>0.025,30</sub> = 2.042.</p>
<ol>
<li>Tính A = s<sub>1</sub>²/n<sub>1</sub>, B = s<sub>2</sub>²/n<sub>2</sub>, SE<sub>W</sub>, thống kê kiểm định t<sub>0</sub>* và bậc tự do Welch–Satterthwaite ν. Làm tròn XUỐNG số nguyên ⌊ν⌋ theo quy ước Montgomery.</li>
<li>Kiểm định H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> vs H<sub>1</sub>: μ<sub>1</sub> ≠ μ<sub>2</sub> ở α = 0.05 với df = ⌊ν⌋. Tính P-value chính xác bằng Python.</li>
<li>Lập KTC hai phía 95% cho μ<sub>1</sub> − μ<sub>2</sub>.</li>
<li>Thử chạy NHẦM kiểm định t gộp (df = 30) trên đúng bộ số này. So sánh hai kết luận và giải thích vì sao việc gộp bị sai lệch ở đây.</li>
</ol>

<h3>Bài 5 — Hai tỷ lệ: kiểm định gộp vs khoảng tin cậy KHÔNG gộp (Montgomery 10.6 · xem bài 9.6)</h3>
<p>Một ứng dụng thương mại điện tử so sánh tỷ lệ thanh toán thất bại của hai cổng thanh toán (số giả định). Cổng 1 có <strong>X<sub>1</sub> = 42</strong> giao dịch lỗi trên <strong>n<sub>1</sub> = 600</strong>; Cổng 2 có <strong>X<sub>2</sub> = 54</strong> giao dịch lỗi trên <strong>n<sub>2</sub> = 500</strong>.</p>
<ol>
<li>Tính p̂<sub>1</sub>, p̂<sub>2</sub>, tỷ lệ gộp p̂ và kiểm tra đủ bốn số đếm kỳ vọng của điều kiện mẫu lớn (≥ 5).</li>
<li>Kiểm định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> ở α = 0.05 (z<sub>0.025</sub> = 1.96). Tính z<sub>0</sub> và P-value hai phía.</li>
<li>Lập KTC hai phía 90% cho p<sub>1</sub> − p<sub>2</sub> (z<sub>0.05</sub> = 1.645) bằng SE <strong>không gộp</strong>, và tính độ rộng W.</li>
<li>Kiểm hai bẫy kinh điển: (i) lấy trung bình cộng (p̂<sub>1</sub> + p̂<sub>2</sub>)/2 thay vì p̂ có trọng số, và (ii) đưa nhầm SE<sub>pooled</sub> vào KTC 90%.</li>
</ol>

<h3>Bài 6 — Thiết kế mẫu cặp vs độc lập trên dữ liệu thô (Montgomery 10.4 vs 10.2 · xem bài 9.3, 9.5)</h3>
<p><em>Ghi chú phạm vi:</em> t mẫu cặp (Montgomery 10.4) nằm ngoài danh sách buổi học FLM (10.1, 10.2, 10.6) nhưng được giữ trong bài 9.3 để bạn không chạy kiểm định độc lập lên dữ liệu ghép cặp. Tám API endpoint của một đồ án SWP391 (số giả định) được bấm giờ (ms) TRƯỚC và SAU khi thêm index cơ sở dữ liệu:</p>
<table><thead><tr><th>Endpoint</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th><th>7</th><th>8</th></tr></thead><tbody>
<tr><td>Trước (x<sub>1</sub>)</td><td>48</td><td>92</td><td>135</td><td>64</td><td>210</td><td>158</td><td>82</td><td>175</td></tr>
<tr><td>Sau (x<sub>2</sub>)</td><td>39</td><td>80</td><td>121</td><td>56</td><td>194</td><td>146</td><td>74</td><td>162</td></tr>
</tbody></table>
<ol>
<li>Giải thích vì sao đây là thiết kế ghép cặp. Lập cột hiệu d<sub>i</sub> = Trước − Sau, tính d̄, s<sub>d</sub>, t<sub>0</sub> (df = 7), kiểm định H<sub>0</sub>: μ<sub>D</sub> = 0 vs H<sub>1</sub>: μ<sub>D</sub> &gt; 0 ở α = 0.05 (t<sub>0.05,7</sub> = 1.895), và lập KTC 95% (t<sub>0.025,7</sub> = 2.365).</li>
<li>Giờ cố tình coi SAI 16 con số này là hai mẫu độc lập (n<sub>1</sub> = n<sub>2</sub> = 8, df = 14, t<sub>0.05,14</sub> = 1.761) rồi chạy t gộp. Vì sao phép kiểm độc lập hoàn toàn bỏ sót mức tăng tốc xảy ra ở <em>từng endpoint một</em>?</li>
</ol>

<h3>Bài 7 — Khái niệm có số: ý nghĩa thống kê vs ý nghĩa thực tế và các bẫy kinh điển (Montgomery 10.1, 10.2, 10.6 · xem bài 9.4–9.6)</h3>
<ol type="a">
<li>Trong một thí nghiệm A/B lớn trên cuongthai.com (số giả định), Bản A có <strong>4,200 / 80,000</strong> người đăng ký (5.25%) và Bản B có <strong>4,440 / 80,000</strong> người đăng ký (5.55%). Tính z<sub>0</sub>, P-value hai phía và KTC 95% cho p<sub>B</sub> − p<sub>A</sub>. Mức tăng có ý nghĩa thống kê ở α = 0.01 không? Bạn có sẵn sàng tốn ba tuần kỹ sư để bảo trì một Bản B phức tạp chỉ để đổi lấy +0.30 điểm phần trăm không?</li>
<li>Một KTC hai phía 95% cho μ<sub>1</sub> − μ<sub>2</sub> là <strong>(−0.40, 2.80)</strong>. Không cần thêm số liệu nào, nêu ngay kết luận kiểm định hai phía ở α = 0.05 cho (i) H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0, (ii) H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 3.0, và (iii) H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = −1.0.</li>
<li>Cho σ<sub>1</sub> = 6, σ<sub>2</sub> = 8, n<sub>1</sub> = n<sub>2</sub> = 25. Tính SE ĐÚNG = √(σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>) rồi so với hai cách bấm sai: (i) cộng σ<sub>1</sub>/√n<sub>1</sub> + σ<sub>2</sub>/√n<sub>2</sub>, và (ii) quên bình phương σ trong căn √(σ<sub>1</sub>/n<sub>1</sub> + σ<sub>2</sub>/n<sub>2</sub>).</li>
<li>Với hai tỷ lệ p̂<sub>1</sub> = 0.80 (n<sub>1</sub> = 100) và p̂<sub>2</sub> = 0.20 (n<sub>2</sub> = 100), so sánh SE không gộp ĐÚNG và độ rộng KTC 95% với trường hợp dùng NHẦM SE gộp. Việc gộp sai làm phồng độ rộng KTC thêm bao nhiêu phần trăm?</li>
</ol>

<h3>Bài 8 — Đề tiếng Anh dài, tổng hợp toàn chương (Montgomery 10.1, 10.2, 10.6 · xem bài 9.4–9.6)</h3>
<p>Đọc nguyên đề tiếng Anh đúng phong cách phòng thi; bảng giải nghĩa từ khoá đặt ngay bên dưới.</p>
<blockquote><p>A cloud-platform team is evaluating a new caching microservice by comparing two independent production clusters: Cluster 1 (Old) and Cluster 2 (New). Assume response times are approximately normally distributed in each workload. (All numbers are made up for this exercise.)<br>(a) For the main read endpoint, long-term telemetry gives known population standard deviations σ<sub>1</sub> = 18 ms and σ<sub>2</sub> = 14 ms. Random samples of n<sub>1</sub> = 36 and n<sub>2</sub> = 49 requests yield x̄<sub>1</sub> = 164.0 ms and x̄<sub>2</sub> = 149.0 ms. Test at α = 0.05 whether the New cluster reduces mean latency by <strong>more than 10 ms</strong> (i.e. μ<sub>1</sub> − μ<sub>2</sub> &gt; 10). Let z<sub>0.05</sub> = 1.645.<br>(b) On a second workload with unknown population variances, independent samples give n<sub>1</sub> = 15, x̄<sub>1</sub> = 88.0 ms, s<sub>1</sub> = 9.0 ms and n<sub>2</sub> = 17, x̄<sub>2</sub> = 80.5 ms, s<sub>2</sub> = 11.0 ms. <strong>Assuming equal variances</strong>, compute the pooled standard deviation s<sub>p</sub>, the test statistic t<sub>0</sub> for H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>, and the <strong>width</strong> of the two-sided 95% confidence interval for μ<sub>1</sub> − μ<sub>2</sub>. Let t<sub>0.025,30</sub> = 2.042.<br>(c) On a third bursty workload, samples give n<sub>1</sub> = 10, x̄<sub>1</sub> = 52.0 ms, s<sub>1</sub> = 4.0 ms and n<sub>2</sub> = 16, x̄<sub>2</sub> = 45.0 ms, s<sub>2</sub> = 12.0 ms. <strong>Do not assume equal variances.</strong> Compute the Welch test statistic t<sub>0</sub>* and the Welch–Satterthwaite degrees of freedom (rounded down), and test H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> vs H<sub>1</sub>: μ<sub>1</sub> ≠ μ<sub>2</sub> at α = 0.05. Let t<sub>0.025,19</sub> = 2.093.<br>(d) Out of 800 sampled requests on the Old cluster, 32 timed out; out of 800 sampled requests on the New cluster, 18 timed out. Test H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> at α = 0.05 (z<sub>0.025</sub> = 1.96), and construct a two-sided 95% confidence interval for p<sub>1</sub> − p<sub>2</sub>.<br>(e) Suppose another latency test gave a 95% CI for μ<sub>old</sub> − μ<sub>new</sub> of (1.2 ms, 14.8 ms) and P = 0.021. A manager says: "There is a 97.9% probability that the new service is faster, so we must deploy it right away." Point out TWO mistakes in this statement.</p></blockquote>
<div class="kv-grid">
<div class="kv"><span class="k">reduces mean latency by more than 10 ms</span><span class="v">giảm độ trễ trung bình hơn 10 ms: Cũ − Mới &gt; 10 → H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 10, H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 10 (đuôi phải, Δ<sub>0</sub> = 10).</span></div>
<div class="kv"><span class="k">assuming equal variances</span><span class="v">giả sử phương sai bằng nhau → t gộp (10.2 TH1): tính s<sub>p</sub>², lấy căn ra s<sub>p</sub>, df = 30.</span></div>
<div class="kv"><span class="k">do not assume equal variances</span><span class="v">không giả sử phương sai bằng nhau → t Welch (10.2 TH2): SE<sub>W</sub> = √(s<sub>1</sub>²/n<sub>1</sub> + s<sub>2</sub>²/n<sub>2</sub>), df = ⌊ν⌋.</span></div>
<div class="kv"><span class="k">timed out (out of 800)</span><span class="v">quá thời gian chờ (trên 800 lượt) → bài toán hai tỷ lệ: z<sub>0</sub> gộp + KTC 95% không gộp.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ĐỪNG bê giả định của câu nhỏ này sang câu nhỏ khác.</strong> Câu (a) biết σ (dùng z), câu (b) giả sử phương sai bằng nhau (dùng t gộp), câu (c) bỏ giả định bằng nhau (dùng t Welch), câu (d) chuyển sang tỷ lệ (gộp cho kiểm định, không gộp cho KTC). Đọc mới lại từng cụm từ in đậm ở mỗi câu nhỏ.</p></div>

<h3>Gợi ý — ba bậc, thử trước rồi mới mở</h3>
<p>Tự làm trên giấy trước. Kẹt mới nhìn bậc 1, rồi bậc 2, rồi bậc 3 (bậc 3 gần tới lời giải).</p>
<table><thead><tr><th>Bài</th><th>Bậc 1 — hướng nghĩ</th><th>Bậc 2 — công cụ</th><th>Bậc 3 — gần lời giải</th></tr></thead><tbody>
<tr><td>1</td><td>Kiểm ghép cặp trước, rồi trung bình hay tỷ lệ, rồi σ hay s</td><td>Phương sai bằng nhau → df = n<sub>1</sub> + n<sub>2</sub> − 2; khác nhau → ⌊ν⌋; mẫu cặp → n − 1</td><td>(a) z; (b) z, Δ<sub>0</sub> = 5; (c) t gộp; (d) t Welch; (e) t cặp, df = 11; (f) z 2 tỷ lệ</td></tr>
<tr><td>2</td><td>Biết σ<sub>1</sub>, σ<sub>2</sub> → dùng z; tính SE một lần dùng chung cho câu 1–3</td><td>SE = √(σ<sub>1</sub>²/n<sub>1</sub> + σ<sub>2</sub>²/n<sub>2</sub>); n = (z/E)²(σ<sub>1</sub>² + σ<sub>2</sub>²)</td><td>SE = √(4 + 5) = 3; z<sub>0</sub> = 7.5/3 = 2.5; câu 3: (7.5 − 3)/3 = 1.5</td></tr>
<tr><td>3</td><td>Phương sai bằng nhau → t gộp, df = 38</td><td>s<sub>p</sub>² = (17·3.2² + 21·3.8²)/38; W = 2·t<sub>0.025,38</sub>·SE<sub>p</sub></td><td>s<sub>p</sub>² = 477.32/38 ≈ 12.5611; s<sub>p</sub> ≈ 3.5442; SE ≈ 1.1264</td></tr>
<tr><td>4</td><td>Phương sai khác nhau → đặt A = s<sub>1</sub>²/n<sub>1</sub> và B = s<sub>2</sub>²/n<sub>2</sub> trước</td><td>ν = (A + B)² / (A²/11 + B²/19); làm tròn xuống</td><td>A = 3.0, B = 13.6125; SE<sub>W</sub> ≈ 4.0758; ν ≈ 26.11 → 26</td></tr>
<tr><td>5</td><td>Hai tỷ lệ: gộp cho z<sub>0</sub>, không gộp cho KTC</td><td>p̂ = (42 + 54)/(600 + 500); SE<sub>CI</sub> dùng riêng p̂<sub>1</sub>, p̂<sub>2</sub></td><td>p̂ = 96/1100 ≈ 0.0873; z<sub>0</sub> ≈ −2.2235; SE<sub>CI</sub> ≈ 0.01735</td></tr>
<tr><td>6</td><td>Cùng 8 endpoint → mẫu cặp! Trừ từng dòng trước</td><td>d = [9, 12, 14, 8, 16, 12, 8, 13]; df = 7</td><td>d̄ = 11.5, s<sub>d</sub> ≈ 2.9277, t<sub>0</sub> ≈ 11.11 vs t gộp sai ≈ 0.41</td></tr>
<tr><td>7</td><td>Câu (a) nhìn cả P-value lẫn độ lớn thực tế của hiệu</td><td>Câu (b): bác bỏ μ<sub>1</sub> − μ<sub>2</sub> = Δ<sub>0</sub> khi và chỉ khi Δ<sub>0</sub> nằm ngoài KTC 95%</td><td>(a) z<sub>0</sub> ≈ 2.65, P ≈ 0.0079; (c) SE đúng = 2.0; (d) SE<sub>u</sub> = 0.0566 vs SE<sub>p</sub> = 0.0707</td></tr>
<tr><td>8</td><td>Coi (a)–(d) như bốn bài nhỏ độc lập</td><td>(a) √(324/36 + 196/49); (b) df = 30; (c) A = 1.6, B = 9.0; (d) p̂ = 50/1600</td><td>(a) z<sub>0</sub> = 5/√13 ≈ 1.387; (b) s<sub>p</sub> ≈ 10.116; (c) ν ≈ 19.77 → 19; (d) z<sub>0</sub> ≈ 2.012</td></tr>
</tbody></table>

<h3>4. Chấm điểm: phần làm ở nhà + phần trình bày trên lớp (tổng 10 điểm)</h3>
<p>Theo syllabus MAS291, phần làm ở nhà chiếm tối đa 50% điểm và phần trình bày/giải bài trên lớp chiếm tối thiểu 50%. Bảng dưới là thang tự chấm cho bộ bài tập chương 9.</p>
<table><thead><tr><th>Tiêu chí</th><th>Chi tiết</th><th>Điểm</th></tr></thead><tbody>
<tr><td><strong>Ở nhà</strong> — đáp số 8 bài tập</td><td>0.5 điểm/bài: chọn đúng nhánh (z / t gộp / t Welch / mẫu cặp / hai tỷ lệ), đúng H<sub>0</sub>/H<sub>1</sub> và thứ tự nhóm, đáp số làm tròn chuẩn</td><td>4.0</td></tr>
<tr><td><strong>Ở nhà</strong> — kiểm điều kiện &amp; Python đối chiếu</td><td>kiểm đủ điều kiện (phương sai bằng/khác, 4 số đếm ≥ 5, df = ⌊ν⌋), chương trình Python khớp từng phép tính tay</td><td>1.0</td></tr>
<tr><td><strong>Trên lớp</strong> — giải một bài bốc thăm lên bảng</td><td>chỉ ra từ khoá tiếng Anh (0.5), chọn đúng SE &amp; df không nhầm gộp/không gộp (1.0), tính đúng từng bước (1.0)</td><td>2.5</td></tr>
<tr><td><strong>Trên lớp</strong> — kết luận bằng lời &amp; ý nghĩa thực tế</td><td>viết chuẩn ("bác bỏ / không bác bỏ H<sub>0</sub> ở mức α"), nói rõ nhóm nào lớn hơn, tách được ý nghĩa thống kê vs thực tế</td><td>1.0</td></tr>
<tr><td><strong>Trên lớp</strong> — hai câu hỏi vấn đáp</td><td>vd "vì sao kiểm định hai tỷ lệ gộp p̂ còn KTC thì không?", "vì sao Welch làm tròn xuống ν?", "vì sao t độc lập bỏ sót hiệu ứng trên dữ liệu ghép cặp?"</td><td>1.5</td></tr>
<tr><td>Tổng</td><td>Ở nhà 5.0 + Trên lớp 5.0 (Mốc dự án 8 chấm riêng trong Computer Project)</td><td><strong>10</strong></td></tr>
</tbody></table>

<h3>🛠 Mốc dự án 8 — so sánh hai nhóm trên chính bộ dữ liệu của bạn, và tận mắt bắt lỗi t gộp khi phương sai khác nhau</h3>
<p>Mốc này tiếp nối đề tài Computer Project bạn đã đăng ký ở <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d0-3-bat-dau-tai-day">bài 0.3</a> và làm qua Mốc 1–7 (<a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d8-6-lab">Mốc 7 ở bài 8.6</a>). Từ đầu khoá đến giờ bạn mới phân tích MỘT tổng thể. Ở Mốc 8, bạn tách bộ dữ liệu thành <strong>hai nhóm tự nhiên</strong> (Nhóm 1 vs Nhóm 2), coi trọn hai nhóm đó là hai "tổng thể" có μ<sub>1</sub>, μ<sub>2</sub>, σ<sub>1</sub>, σ<sub>2</sub>, p<sub>1</sub>, p<sub>2</sub> thật, rồi chạy hai thí nghiệm thực chiến: (1) so sánh t gộp vs t Welch trên một cặp mẫu và trên M = 2,000 lượt mô phỏng khi ép H<sub>0</sub> đúng với σ<sub>1</sub> ≠ σ<sub>2</sub>, và (2) so sánh hai tỷ lệ bằng kiểm định z gộp + KTC 95% không gộp.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tách 2 nhóm thật</span><span class="lz-d">Chia bộ dữ liệu (N<sub>1</sub> ≥ 100, N<sub>2</sub> ≥ 100) theo một yếu tố tự nhiên (giờ cao điểm vs thường, lớp sáng vs chiều, chi nhánh 1 vs 2). Ghi μ<sub>1</sub>, μ<sub>2</sub>, σ<sub>1</sub>, σ<sub>2</sub> và tỷ lệ vượt ngưỡng p<sub>1</sub>, p<sub>2</sub> thật.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Một cặp mẫu thật</span><span class="lz-d">Rút n<sub>1</sub> = 35, n<sub>2</sub> = 25. Chạy CẢ t gộp lẫn t Welch (df = ⌊ν⌋) và KTC 95% Welch; kiểm xem KTC có phủ μ<sub>1</sub> − μ<sub>2</sub> thật không.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thử áp lực t gộp vs Welch</span><span class="lz-d">Dịch Nhóm 2 đi −(μ<sub>2</sub> − μ<sub>1</sub>) để H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> ĐÚNG trong khi σ<sub>1</sub> ≠ σ<sub>2</sub> giữ nguyên. Lặp M = 2,000 lần với (40, 12), (25, 25), (12, 40) và đếm tỉ lệ báo động giả ở α = 0.05.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">So sánh hai tỷ lệ</span><span class="lz-d">Chọn ngưỡng có/không (vd độ trễ &gt; SLA), rút n<sub>1</sub> = n<sub>2</sub> = 120, kiểm 4 số đếm ≥ 5, chạy kiểm định z gộp và KTC 95% không gộp.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Viết docs/milestone-8.md</span><span class="lz-d">Tổng hợp hai bảng, lời giải cặp mẫu và một đoạn phân tách ý nghĩa thống kê vs ý nghĩa thực tế cho đề tài của bạn.</span></div></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol>
<li>Chia bộ dữ liệu Computer Project của bạn thành hai nhóm không giao nhau có ý nghĩa thực tế (mỗi nhóm N<sub>i</sub> ≥ 100; nếu dữ liệu nhỏ hơn thì ghi rõ lý do và giữ cách chia lớn nhất có thể). Ghi μ<sub>1</sub>, μ<sub>2</sub>, σ<sub>1</sub>, σ<sub>2</sub> (<code>pstdev</code>) và tỉ số σ<sub>lớn</sub> / σ<sub>nhỏ</sub>.</li>
<li>Rút MỘT cặp mẫu độc lập (n<sub>1</sub> = 35, n<sub>2</sub> = 25, cố định <code>random.seed</code>). Chạy CẢ t gộp lẫn t Welch (với ⌊ν⌋) bằng tay và bằng Python; lập KTC 95% Welch cho μ<sub>1</sub> − μ<sub>2</sub> và kiểm xem khoảng có chứa μ<sub>1</sub> − μ<sub>2</sub> thật không.</li>
<li>Mô phỏng ép H<sub>0</sub> đúng (M ≥ 2,000, lấy mẫu có hoàn lại bằng <code>random.choices</code>): dịch Nhóm 2 để hai nhóm có cùng trung bình thật (H<sub>0</sub> ĐÚNG) nhưng giữ nguyên σ<sub>1</sub>, σ<sub>2</sub> thật. Lập bảng 3 dòng so tỉ lệ báo động giả ở α = 0.05 của <strong>t gộp</strong> vs <strong>t Welch</strong> tại (n<sub>1</sub>, n<sub>2</sub>) = (40, 12), (25, 25) và (12, 40).</li>
<li>Phân tích hai tỷ lệ: chọn ngưỡng có/không có nghĩa, rút n<sub>1</sub> = n<sub>2</sub> = 120, kiểm đủ 4 số đếm ≥ 5, tính p̂ gộp, z<sub>0</sub>, P-value hai phía và KTC 95% <strong>không gộp</strong> cho p<sub>1</sub> − p<sub>2</sub>. Kiểm xem KTC có phủ p<sub>1</sub> − p<sub>2</sub> thật không.</li>
<li>Giải thích trong 3–5 câu vì sao t gộp hỏng nặng khi <em>mẫu nhỏ hơn</em> rơi vào nhóm có <em>phương sai lớn hơn</em> (và trở nên quá bảo thủ ở chiều ngược lại), trong khi Welch giữ sát 0.05.</li>
<li>Viết <code>docs/milestone-8.md</code> (1–2 trang) gồm đủ bảng, kết quả chạy và đoạn kết luận phân biệt <em>ý nghĩa thống kê</em> (statistical significance) với <em>ý nghĩa thực tế</em> (practical significance).</li>
</ol>
<h3>⭐ Mở rộng (tuỳ chọn)</h3>
<ul>
<li>Nếu đề tài có dữ liệu ghép cặp tự nhiên (vd cùng API endpoint hoặc cùng phòng ký túc xá đo hai tháng), thử chạy thêm so sánh mẫu cặp vs độc lập để xem SE<sub>d</sub> nhỏ hơn SE<sub>pooled</sub> bao nhiêu lần.</li>
<li>Mô phỏng kiểm độ phủ KTC 95% cho p<sub>1</sub> − p<sub>2</sub> khi dùng SE không gộp vs dùng nhầm SE gộp lúc n<sub>1</sub> ≠ n<sub>2</sub>.</li>
</ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài gợi ý</h3>
<table><thead><tr><th>Đề tài</th><th>Hai nhóm tự nhiên để so sánh</th><th>Ngưỡng so sánh hai tỷ lệ</th></tr></thead><tbody>
<tr><td>Thời gian phản hồi API</td><td>Lưu lượng giờ cao điểm vs giờ thấp điểm (hoặc endpoint v1 vs v2)</td><td>Tỷ lệ request vượt ngưỡng SLA (vd &gt; 200 ms)</td></tr>
<tr><td>Điểm thi một lớp</td><td>Ca sáng vs ca chiều (hoặc hai khoá/hai lớp)</td><td>Tỷ lệ đạt điểm giỏi ≥ 8.0 (hoặc qua môn ≥ 5.0)</td></tr>
<tr><td>Giá phòng trọ / vé xe</td><td>Phòng cách trường &lt; 2 km vs ≥ 2 km</td><td>Tỷ lệ tin đăng vượt ngân sách sinh viên</td></tr>
<tr><td>Lượt xem video</td><td>Video ngắn (&lt; 10 phút) vs video dài (≥ 10 phút)</td><td>Tỷ lệ video vượt mốc lượt xem mục tiêu</td></tr>
<tr><td>Tiêu thụ điện ký túc xá</td><td>Tháng nóng vs tháng mát (hoặc toà A vs toà B)</td><td>Tỷ lệ phòng vượt định mức điện tháng</td></tr>
<tr><td>Thời gian chờ xe buýt</td><td>Giờ tan tầm vs giờ giữa trưa</td><td>Tỷ lệ lượt chờ quá 10 phút</td></tr>
<tr><td>Đề tài tự chọn</td><td>Hai phân nhóm có nghĩa thực tế (N<sub>1</sub>, N<sub>2</sub> ≥ 100)</td><td>Một ngưỡng nhị phân phù hợp miền bài toán</td></tr>
</tbody></table>
<h3>▶️ Ví dụ chạy được — đề tài mẫu "Thời gian pha chế đơn ở hai chi nhánh quán cà phê" (dữ liệu mô phỏng)</h3>
<p>Đề tài mẫu cố ý nằm ngoài danh sách gợi ý để minh hoạ đúng cách làm (dữ liệu mô phỏng: Chi nhánh 1 ổn định σ<sub>1</sub> ≈ 0.91 phút; Chi nhánh 2 dao động rộng σ<sub>2</sub> ≈ 2.27 phút). Output bên dưới dán nguyên văn từ lần chạy Python thật.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, pstdev, stdev
from tk import *

random.seed(9701)
# Du lieu MO PHONG: thoi gian pha che (phut) cua 2 chi nhanh quan ca phe (N1 = 250, N2 = 250)
branch1 = [round(max(1.2, random.gauss(4.4, 0.9)), 2) for _ in range(250)]
branch2 = [round(max(1.2, random.gauss(5.1, 2.5)), 2) for _ in range(250)]

mu1, sg1 = mean(branch1), pstdev(branch1)
mu2, sg2 = mean(branch2), pstdev(branch2)
SLOW = 5.2
p1_true = sum(1 for v in branch1 if v &gt; SLOW) / len(branch1)
p2_true = sum(1 for v in branch2 if v &gt; SLOW) / len(branch2)
print("Quan ca phe (mo phong): N1 = 250, N2 = 250")
print("Chi nhanh 1: mu1 =", round(mu1, 3), " sigma1 =", round(sg1, 3), " p1(&gt;5.2p) =", round(p1_true, 4))
print("Chi nhanh 2: mu2 =", round(mu2, 3), " sigma2 =", round(sg2, 3), " p2(&gt;5.2p) =", round(p2_true, 4))
print("Hieu that: mu1 - mu2 =", round(mu1 - mu2, 3), " | p1 - p2 =", round(p1_true - p2_true, 4))

def pooled_t_pval(s1_lst, s2_lst):
    n1, n2 = len(s1_lst), len(s2_lst)
    x1, x2 = mean(s1_lst), mean(s2_lst)
    v1, v2 = stdev(s1_lst)**2, stdev(s2_lst)**2
    df = n1 + n2 - 2
    sp = math.sqrt(((n1 - 1) * v1 + (n2 - 1) * v2) / df)
    se = sp * math.sqrt(1 / n1 + 1 / n2)
    t0 = (x1 - x2) / se
    p = 2 * (1 - t_cdf(abs(t0), df))
    return t0, df, se, p

def welch_t_pval(s1_lst, s2_lst):
    n1, n2 = len(s1_lst), len(s2_lst)
    x1, x2 = mean(s1_lst), mean(s2_lst)
    a = stdev(s1_lst)**2 / n1
    b = stdev(s2_lst)**2 / n2
    se = math.sqrt(a + b)
    t0 = (x1 - x2) / se
    nu = (a + b)**2 / (a**2 / (n1 - 1) + b**2 / (n2 - 1))
    df = math.floor(nu)
    p = 2 * (1 - t_cdf(abs(t0), df))
    return t0, df, se, p

print("--- Buoc 1: Mot cap mau (n1 = 35, n2 = 25), so sanh t gop vs t Welch ---")
smp1 = random.sample(branch1, 35)
smp2 = random.sample(branch2, 25)
diff_smp = mean(smp1) - mean(smp2)
t_p, df_p, se_p, p_p = pooled_t_pval(smp1, smp2)
t_w, df_w, se_w, p_w = welch_t_pval(smp1, smp2)
crit_w = t_ppf(0.975, df_w)
print("x1 =", round(mean(smp1), 3), " s1 =", round(stdev(smp1), 3), "| x2 =", round(mean(smp2), 3), " s2 =", round(stdev(smp2), 3))
print("t gop:   t0 =", round(t_p, 4), " df =", df_p, " P(2p) =", round(p_p, 4))
print("t Welch: t0* =", round(t_w, 4), " df =", df_w, " P(2p) =", round(p_w, 4))
print("KTC 95% Welch cho mu1 - mu2: (", round(diff_smp - crit_w * se_w, 4), ",", round(diff_smp + crit_w * se_w, 4), ")")

print("--- Buoc 2: Dich branch2 ve cung trung binh voi branch1 (H0 DUNG, sigma1 != sigma2), M = 2000 ---")
b2_null = [v - (mu2 - mu1) for v in branch2]
M = 2000
print("  (n1, n2)   | bao dong gia t gop | bao dong gia t Welch | (ly thuyet 0.05)")
for n1, n2 in ((40, 12), (25, 25), (12, 40)):
    rej_p = rej_w = 0
    for _ in range(M):
        a = random.choices(branch1, k=n1)
        b = random.choices(b2_null, k=n2)
        if pooled_t_pval(a, b)[3] &lt;= 0.05:
            rej_p += 1
        if welch_t_pval(a, b)[3] &lt;= 0.05:
            rej_w += 1
    print(f"  ({n1:2d}, {n2:2d})   |       {rej_p / M:10.4f}   |         {rej_w / M:10.4f}   |")

print("--- Buoc 3: Kiem dinh &amp; KTC hai ty le (don cho &gt; 5.2 phut), n1 = 120, n2 = 120 ---")
g1 = random.sample(branch1, 120)
g2 = random.sample(branch2, 120)
x1 = sum(1 for v in g1 if v &gt; SLOW)
x2 = sum(1 for v in g2 if v &gt; SLOW)
p1, p2 = x1 / 120, x2 / 120
pp = (x1 + x2) / 240
se_pool = math.sqrt(pp * (1 - pp) * (1 / 120 + 1 / 120))
z0 = (p1 - p2) / se_pool
pval = 2 * (1 - z_cdf(abs(z0)))
se_ci = math.sqrt(p1 * (1 - p1) / 120 + p2 * (1 - p2) / 120)
z95 = z_ppf(0.975)
print("x1 =", x1, "(p1 =", round(p1, 4), ")  x2 =", x2, "(p2 =", round(p2, 4), ")  p_pool =", round(pp, 4))
print("z0 =", round(z0, 4), " P(2p) =", round(pval, 4))
print("KTC 95% (khong gop): (", round(p1 - p2 - z95 * se_ci, 4), ",", round(p1 - p2 + z95 * se_ci, 4), ")")
print("KTC chua hieu that", round(p1_true - p2_true, 4), "?", (p1 - p2 - z95 * se_ci) &lt;= (p1_true - p2_true) &lt;= (p1 - p2 + z95 * se_ci))</code></pre>
<div class="out">Quan ca phe (mo phong): N1 = 250, N2 = 250
Chi nhanh 1: mu1 = 4.373  sigma1 = 0.913  p1(&gt;5.2p) = 0.176
Chi nhanh 2: mu2 = 5.476  sigma2 = 2.274  p2(&gt;5.2p) = 0.548
Hieu that: mu1 - mu2 = -1.103  | p1 - p2 = -0.372
--- Buoc 1: Mot cap mau (n1 = 35, n2 = 25), so sanh t gop vs t Welch ---
x1 = 4.331  s1 = 1.073 | x2 = 5.331  s2 = 2.046
t gop:   t0 = -2.4606  df = 58  P(2p) = 0.0169
t Welch: t0* = -2.2334  df = 33  P(2p) = 0.0324
KTC 95% Welch cho mu1 - mu2: ( -1.9098 , -0.089 )
--- Buoc 2: Dich branch2 ve cung trung binh voi branch1 (H0 DUNG, sigma1 != sigma2), M = 2000 ---
  (n1, n2)   | bao dong gia t gop | bao dong gia t Welch | (ly thuyet 0.05)
  (40, 12)   |           0.2075   |             0.0570   |
  (25, 25)   |           0.0605   |             0.0580   |
  (12, 40)   |           0.0030   |             0.0500   |
--- Buoc 3: Kiem dinh &amp; KTC hai ty le (don cho &gt; 5.2 phut), n1 = 120, n2 = 120 ---
x1 = 22 (p1 = 0.1833 )  x2 = 63 (p2 = 0.525 )  p_pool = 0.3542
z0 = -5.5337  P(2p) = 0.0
KTC 95% (khong gop): ( -0.4547 , -0.2286 )
KTC chua hieu that -0.372 ? True</div>
<p>Hãy nhìn kỹ bảng ở Bước 2 — đó là một trong những kết quả mở mắt nhất cả môn. Sau khi dịch, hai chi nhánh có <em>trung bình thật bằng hệt nhau</em>, nhưng σ<sub>2</sub> = 2.274 lớn gấp 2.5 lần σ<sub>1</sub> = 0.913. Khi nhóm dao động mạnh nhận mẫu nhỏ hơn (n<sub>1</sub> = 40, n<sub>2</sub> = 12), t gộp báo động giả tới <strong>20.75%</strong> — hơn gấp 4 lần mức 5% cam kết! Đảo cỡ mẫu thành (12, 40), t gộp tụt xuống <strong>0.30%</strong> (gần như mất khả năng phát hiện khác biệt thật). Còn t Welch giữ vững sát 5% ở CẢ ba hàng (0.0570, 0.0580, 0.0500). Sang Bước 3, tỷ lệ đơn chậm &gt; 5.2 phút là 18.33% vs 52.50% (z<sub>0</sub> = −5.5337), và KTC 95% không gộp (−0.4547, −0.2286) phủ gọn hiệu thật −0.372.</p>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bộ dữ liệu của bạn được tách thành hai nhóm có nghĩa thực tế, ghi đủ μ<sub>1</sub>, μ<sub>2</sub>, σ<sub>1</sub>, σ<sub>2</sub>, p<sub>1</sub>, p<sub>2</sub> thật.</li><li>Bảng ép H<sub>0</sub> đúng so sánh t gộp vs t Welch tại ba cặp (40, 12), (25, 25), (12, 40) với M ≥ 2,000 và giải thích rõ bằng lời.</li><li>Cặp mẫu trung bình và cặp mẫu tỷ lệ đều kiểm đủ điều kiện và đối chiếu KTC 95% với hiệu thật.</li><li><code>docs/milestone-8.md</code> tách rõ ý nghĩa thống kê vs thực tế và không bao giờ viết "chấp nhận H<sub>0</sub>".</li></ul></div>
<h3>📤 Nộp</h3>
<ul><li>link repo + commit/tag của Mốc 8 (gồm tệp Python và <code>docs/milestone-8.md</code>)</li><li>ảnh chụp hoặc dán kết quả bảng t gộp vs t Welch và kết quả hai tỷ lệ</li></ul>
<p>Dán link repo (và commit/tag hoàn thành mốc này) vào khung nộp bên dưới bài, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi lời giải đi theo đúng quy trình bảy bước; đáp số cuối <strong>in đậm</strong>, ngay bên dưới là chương trình Python kiểm lại với output chạy thật. Khi giá trị tra bảng làm tròn (vd z<sub>0.025</sub> = 1.96 hay t<sub>0.025,38</sub> = 2.024) lệch một đơn vị ở chữ số cuối so với Python, cả hai số đều được ghi rõ để bạn không bối rối.</p>

<h3>Lời giải Bài 1</h3>
<p>(a) Biết σ<sub>1</sub>, σ<sub>2</sub>, hỏi "khác nhau": tham số <strong>μ<sub>1</sub> − μ<sub>2</sub></strong>, H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0, H<sub>1</sub>: <strong>μ<sub>1</sub> − μ<sub>2</sub> ≠ 0</strong>, nhánh <strong>z hai trung bình (10.1)</strong>.<br>
(b) Biết σ<sub>1</sub>, σ<sub>2</sub>, độ trễ Cụm 1 cao hơn Cụm 2 hơn 5 ms (chậm hơn): tham số <strong>μ<sub>1</sub> − μ<sub>2</sub></strong>, H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 5, H<sub>1</sub>: <strong>μ<sub>1</sub> − μ<sub>2</sub> &gt; 5</strong>, nhánh <strong>z hai trung bình với Δ<sub>0</sub> = 5 (10.1)</strong>.<br>
(c) Chưa biết σ, "giả sử phương sai bằng nhau", "nhỏ hơn": tham số <strong>μ<sub>1</sub> − μ<sub>2</sub></strong>, H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0, H<sub>1</sub>: <strong>μ<sub>1</sub> − μ<sub>2</sub> &lt; 0</strong>, nhánh <strong>t gộp (10.2 TH1)</strong>, <strong>df = n<sub>1</sub> + n<sub>2</sub> − 2</strong>.<br>
(d) Chưa biết σ, "không giả sử phương sai bằng nhau", "khác nhau": tham số <strong>μ<sub>1</sub> − μ<sub>2</sub></strong>, H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0, H<sub>1</sub>: <strong>μ<sub>1</sub> − μ<sub>2</sub> ≠ 0</strong>, nhánh <strong>t Welch (10.2 TH2)</strong>, <strong>df = ⌊ν⌋</strong> (làm tròn xuống).<br>
(e) Cùng 12 sinh viên đo trước/sau: tham số <strong>μ<sub>D</sub></strong> (mức tăng trung bình Sau − Trước), H<sub>0</sub>: μ<sub>D</sub> = 0, H<sub>1</sub>: <strong>μ<sub>D</sub> &gt; 0</strong>, nhánh <strong>t mẫu cặp (10.4, bài 9.3)</strong>, <strong>df = 12 − 1 = 11</strong>.<br>
(f) Đếm số phế phẩm hai ca: tham số <strong>p<sub>1</sub> − p<sub>2</sub></strong>, H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, H<sub>1</sub>: <strong>p<sub>1</sub> ≠ p<sub>2</sub></strong>, nhánh <strong>z hai tỷ lệ gộp (10.6)</strong>.<br>
(g) Đảo Nhóm 1 ↔ Nhóm 2 đổi dấu tử số trong khi mẫu số giữ nguyên, nên z<sub>0</sub> đổi dấu (<strong>+2.0000</strong> thành <strong>−2.0000</strong>), còn P-value hai phía giữ y nguyên (<strong>0.0455</strong>); riêng bài toán MỘT phía phải đảo luôn chiều bất đẳng thức ở H<sub>1</sub> để giữ nguyên ý nghĩa thực tế.</p>
<pre><code class="language-python">import math
from tk import *

# Bai 1: Nhan dien nhanh + chung minh doi thu tu nhom 1 &lt;-&gt; nhom 2 chi doi dau
cases = [
    ("(a) Biet sigma1, sigma2; hoi 'khac nhau'", "mu1 - mu2", "H0: mu1 - mu2 = 0", "H1: mu1 - mu2 != 0", "z0 (10.1)", "-"),
    ("(b) Biet sigma1, sigma2; 'cao hon Cum 2 hon 5 ms (cham hon)'", "mu1 - mu2", "H0: mu1 - mu2 = 5", "H1: mu1 - mu2 &gt; 5", "z0 (10.1)", "-"),
    ("(c) Chi co s1, s2; 'gia su phuong sai bang nhau'", "mu1 - mu2", "H0: mu1 - mu2 = 0", "H1: mu1 - mu2 &lt; 0", "t0 gop (10.2 C1)", "n1 + n2 - 2"),
    ("(d) Chi co s1, s2; 'khong gia su phuong sai bang nhau'", "mu1 - mu2", "H0: mu1 - mu2 = 0", "H1: mu1 - mu2 != 0", "t0* Welch (10.2 C2)", "floor(nu)"),
    ("(e) Cung 12 sinh vien do truoc va sau on tap", "mu_D", "H0: mu_D = 0", "H1: mu_D &gt; 0", "t0 mau cap (10.4)", "12 - 1 = 11"),
    ("(f) Hai ca san xuat dem so san pham loi", "p1 - p2", "H0: p1 = p2", "H1: p1 != p2", "z0 ty le gop (10.6)", "-"),
]
for name, param, h0, h1, stat, df in cases:
    print(name)
    print("   Tham so:", param, "|", h0, "|", h1, "| Thong ke:", stat, "| df:", df)

x1, x2, s1, s2, n1, n2 = 75.0, 71.0, 6.0, 8.0, 25, 25
se = math.sqrt(s1**2 / n1 + s2**2 / n2)
z_12 = (x1 - x2) / se
z_21 = (x2 - x1) / se
print("--- Doi thu tu nhom 1 &lt;-&gt; 2 ---")
print("Nhom 1 - Nhom 2: z0 =", round(z_12, 4), " P(2p) =", round(2 * (1 - z_cdf(abs(z_12))), 4))
print("Nhom 2 - Nhom 1: z0 =", round(z_21, 4), " P(2p) =", round(2 * (1 - z_cdf(abs(z_21))), 4))</code></pre>
<div class="out">(a) Biet sigma1, sigma2; hoi 'khac nhau'
   Tham so: mu1 - mu2 | H0: mu1 - mu2 = 0 | H1: mu1 - mu2 != 0 | Thong ke: z0 (10.1) | df: -
(b) Biet sigma1, sigma2; 'cao hon Cum 2 hon 5 ms (cham hon)'
   Tham so: mu1 - mu2 | H0: mu1 - mu2 = 5 | H1: mu1 - mu2 &gt; 5 | Thong ke: z0 (10.1) | df: -
(c) Chi co s1, s2; 'gia su phuong sai bang nhau'
   Tham so: mu1 - mu2 | H0: mu1 - mu2 = 0 | H1: mu1 - mu2 &lt; 0 | Thong ke: t0 gop (10.2 C1) | df: n1 + n2 - 2
(d) Chi co s1, s2; 'khong gia su phuong sai bang nhau'
   Tham so: mu1 - mu2 | H0: mu1 - mu2 = 0 | H1: mu1 - mu2 != 0 | Thong ke: t0* Welch (10.2 C2) | df: floor(nu)
(e) Cung 12 sinh vien do truoc va sau on tap
   Tham so: mu_D | H0: mu_D = 0 | H1: mu_D &gt; 0 | Thong ke: t0 mau cap (10.4) | df: 12 - 1 = 11
(f) Hai ca san xuat dem so san pham loi
   Tham so: p1 - p2 | H0: p1 = p2 | H1: p1 != p2 | Thong ke: z0 ty le gop (10.6) | df: -
--- Doi thu tu nhom 1 &lt;-&gt; 2 ---
Nhom 1 - Nhom 2: z0 = 2.0  P(2p) = 0.0455
Nhom 2 - Nhom 1: z0 = -2.0  P(2p) = 0.0455</div>

<h3>Lời giải Bài 2</h3>
<p><strong>Bước 1–2 &amp; 5 (Thiết kế &amp; điều kiện):</strong> Hai mẫu độc lập so sánh hai trung bình (μ<sub>1</sub> − μ<sub>2</sub>); đã biết σ<sub>1</sub> = 12 ms, σ<sub>2</sub> = 15 ms và cả hai cỡ mẫu đều lớn (n<sub>1</sub> = 36 ≥ 30, n<sub>2</sub> = 45 ≥ 30) → Montgomery 10.1 (kiểm định z). Khoá Nhóm 1 = Cụm 1 (n<sub>1</sub> = 36, x̄<sub>1</sub> = 148.5), Nhóm 2 = Cụm 2 (n<sub>2</sub> = 45, x̄<sub>2</sub> = 141.0).<br>
<strong>1) Kiểm định z hai phía:</strong><br>
<em>Bước 3 (Giả thuyết &amp; α):</em> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 đối với H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0, α = 0.05.<br>
<em>Bước 4 (Nhánh &amp; tiêu chí bác bỏ):</em> Kiểm định z hai trung bình (10.1); bác bỏ H<sub>0</sub> nếu |z<sub>0</sub>| &gt; z<sub>0.025</sub> = 1.96 (hoặc P-value hai phía ≤ 0.05).<br>
<em>Bước 6 (Tính toán):</em> x̄<sub>1</sub> − x̄<sub>2</sub> = 148.5 − 141.0 = 7.5 ms; SE = √(12²/36 + 15²/45) = √(144/36 + 225/45) = √(4 + 5) = √9 = <strong>3.0000 ms</strong>; z<sub>0</sub> = (7.5 − 0) / 3.0 = <strong>2.5000</strong>; P-value hai phía = 2 · [1 − Φ(2.50)] = 2 · (1 − 0.9938) = <strong>0.0124</strong>.<br>
<em>Bước 7 (Kết luận):</em> Vì |2.5000| &gt; 1.96 (và P = 0.0124 ≤ 0.05), <strong>bác bỏ H<sub>0</sub></strong>. Bằng lời: ở mức ý nghĩa α = 0.05, có đủ bằng chứng để kết luận độ trễ trung bình hai cụm máy chủ khác nhau (Cụm 1 chậm hơn Cụm 2).<br>
<strong>2)</strong> KTC 95% (dùng bảng z<sub>0.025</sub> = 1.96): 7.5 ± 1.96 × 3.0 = 7.5 ± 5.88 = <strong>(1.6200, 13.3800) ms</strong> (Python dùng 1.95996 cho (1.6201, 13.3799), lệch 0.0001 do làm tròn bảng).<br>
Tổng độ rộng W = 2 × 5.88 = <strong>11.7600 ms</strong>. Khoảng KHÔNG chứa 0, khớp hoàn toàn với kết luận bác bỏ H<sub>0</sub> ở câu 1.<br>
<strong>3) Kiểm định z đuôi phải với Δ<sub>0</sub> = 3:</strong><br>
<em>Bước 3 (Giả thuyết &amp; α):</em> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 3 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 3 (đuôi phải, Δ<sub>0</sub> = 3), α = 0.05.<br>
<em>Bước 4 (Tiêu chí bác bỏ):</em> Bác bỏ H<sub>0</sub> nếu z<sub>0</sub> &gt; z<sub>0.05</sub> = 1.645 (hoặc P đuôi phải ≤ 0.05).<br>
<em>Bước 6 (Tính toán):</em> z<sub>0</sub> = (7.5 − 3) / 3.0 = 4.5 / 3.0 = <strong>1.5000</strong>; P đuôi phải = 1 − Φ(1.50) = <strong>0.0668</strong>.<br>
<em>Bước 7 (Kết luận):</em> Vì 1.5000 &lt; 1.645 (và P = 0.0668 &gt; 0.05), <strong>không bác bỏ H<sub>0</sub></strong>. Bằng lời: ở mức α = 0.05, chưa đủ bằng chứng để kết luận Cụm 1 chậm hơn Cụm 2 quá 3 ms.<br>
<strong>4)</strong> Cỡ mẫu bằng nhau cho KTC 95% biên sai số E = 4: n = (1.96 / 4)² × (12² + 15²) = 0.2401 × (144 + 225) = 0.2401 × 369 = 88.5969 → luôn làm tròn LÊN thành <strong>n = 89 request mỗi cụm</strong> (tổng 178 request).</p>
<pre><code class="language-python">import math
from tk import *

# Bai 2 (Montgomery 10.1): Hai cum API biet sigma1 = 12, sigma2 = 15 (so gia dinh)
n1, x1, sigma1 = 36, 148.5, 12.0
n2, x2, sigma2 = 45, 141.0, 15.0
diff = x1 - x2
se = math.sqrt(sigma1**2 / n1 + sigma2**2 / n2)
z0_a = diff / se
p_a_py = 2 * (1 - z_cdf(abs(z0_a)))
z_tab = 1.96
z_py = z_ppf(0.975)

print("1) x1 - x2 =", diff, " SE =", round(se, 4), " z0 =", round(z0_a, 4))
print("   z_0.025 (bang) =", z_tab, " |z0| &gt; 1.96 -&gt; bac bo?", abs(z0_a) &gt; z_tab)
print("   P-value (hai phia, Python) =", round(p_a_py, 4), " (bang Phi(2.50)=0.9938 -&gt; 0.0124)")

lo_tab, hi_tab = diff - z_tab * se, diff + z_tab * se
lo_py, hi_py = diff - z_py * se, diff + z_py * se
print("2) KTC 95% (bang z=1.96): (", round(lo_tab, 4), ",", round(hi_tab, 4), ")  W =", round(hi_tab - lo_tab, 4))
print("   KTC 95% (Python):      (", round(lo_py, 4), ",", round(hi_py, 4), ")  W =", round(hi_py - lo_py, 4))
print("   KTC chua 0?", lo_py &lt;= 0 &lt;= hi_py)

d0 = 3.0
z0_c = (diff - d0) / se
p_c = 1 - z_cdf(z0_c)
print("3) H1: mu1 - mu2 &gt; 3: z0 =", round(z0_c, 4), " z_0.05 = 1.645  bac bo?", z0_c &gt; 1.645)
print("   P-value (duoi phai) =", round(p_c, 4))

E = 4.0
n_tab = (z_tab / E)**2 * (sigma1**2 + sigma2**2)
n_py = (z_py / E)**2 * (sigma1**2 + sigma2**2)
print("4) Co mau E = 4 (bang z=1.96): n =", round(n_tab, 4), "-&gt; lam tron len", math.ceil(n_tab))
print("   Co mau E = 4 (Python):      n =", round(n_py, 4), "-&gt; lam tron len", math.ceil(n_py))</code></pre>
<div class="out">1) x1 - x2 = 7.5  SE = 3.0  z0 = 2.5
   z_0.025 (bang) = 1.96  |z0| &gt; 1.96 -&gt; bac bo? True
   P-value (hai phia, Python) = 0.0124  (bang Phi(2.50)=0.9938 -&gt; 0.0124)
2) KTC 95% (bang z=1.96): ( 1.62 , 13.38 )  W = 11.76
   KTC 95% (Python):      ( 1.6201 , 13.3799 )  W = 11.7598
   KTC chua 0? False
3) H1: mu1 - mu2 &gt; 3: z0 = 1.5  z_0.05 = 1.645  bac bo? False
   P-value (duoi phai) = 0.0668
4) Co mau E = 4 (bang z=1.96): n = 88.5969 -&gt; lam tron len 89
   Co mau E = 4 (Python):      n = 88.5936 -&gt; lam tron len 89</div>

<h3>Lời giải Bài 3</h3>
<p><strong>Bước 1–5 (Thiết lập &amp; tiêu chí bác bỏ):</strong> Hai mẫu độc lập từ hai tổng thể chuẩn so sánh hai trung bình (μ<sub>1</sub> − μ<sub>2</sub>); chưa biết σ và giả sử phương sai bằng nhau → kiểm định t gộp (Montgomery 10.2 TH1). Khoá Nhóm 1 = Máy 1 (n<sub>1</sub> = 18, x̄<sub>1</sub> = 42.6, s<sub>1</sub> = 3.2), Nhóm 2 = Máy 2 (n<sub>2</sub> = 22, x̄<sub>2</sub> = 39.8, s<sub>2</sub> = 3.8). <em>Bước 3:</em> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 0 (đuôi phải), α = 0.05. <em>Bước 4–5:</em> Tổng thể chuẩn thoả mãn, df = n<sub>1</sub> + n<sub>2</sub> − 2 = 38; bác bỏ H<sub>0</sub> nếu t<sub>0</sub> &gt; t<sub>0.05,38</sub> = 1.686 (hoặc P đuôi phải ≤ 0.05).<br>
<strong>1) (Bước 5–6):</strong> df = 18 + 22 − 2 = <strong>38</strong>.<br>
s<sub>p</sub>² = [17 × 3.2² + 21 × 3.8²] / 38 = [17 × 10.24 + 21 × 14.44] / 38 = (174.08 + 303.24) / 38 = 477.32 / 38 = <strong>12.5611</strong>.<br>
s<sub>p</sub> = √12.5611 = <strong>3.5442 mm</strong> (tự kiểm: 3.2 &lt; 3.5442 &lt; 3.8 và hơi nghiêng về phía 3.8 vì n<sub>2</sub> = 22 &gt; n<sub>1</sub> = 18 ✓).<br>
<strong>2) (Bước 6–7):</strong> SE<sub>p</sub> = 3.5442 × √(1/18 + 1/22) = 3.5442 × √(40/396) = 3.5442 × 0.31782 = <strong>1.1264 mm</strong>.<br>
t<sub>0</sub> = (42.6 − 39.8) / 1.1264 = 2.8 / 1.1264 = <strong>2.4858</strong>.<br>
Kẹp khoảng bằng bảng: vì t<sub>0.01,38</sub> = 2.429 &lt; 2.4858 &lt; t<sub>0.005,38</sub> = 2.712 nên P-value đuôi phải nằm trong <strong>0.005 &lt; P &lt; 0.01</strong>. Python cho chính xác <strong>P = 0.0087</strong>.<br>
<em>Bước 7 (Kết luận):</em> Vì t<sub>0</sub> = 2.4858 &gt; t<sub>0.05,38</sub> = 1.686 (và P = 0.0087 ≤ 0.05), <strong>bác bỏ H<sub>0</sub></strong>. Bằng lời: ở mức α = 0.05, có đủ bằng chứng để kết luận chiều dài bulông trung bình của Máy 1 lớn hơn Máy 2.<br>
<strong>3)</strong> KTC 95% (dùng bảng t<sub>0.025,38</sub> = 2.024): 2.8 ± 2.024 × 1.1264 = 2.8 ± 2.2798 = <strong>(0.5202, 5.0798) mm</strong>; tổng độ rộng W = 2 × 2.2798 = <strong>4.5597 mm</strong> (Python dùng t = 2.0244 cho W = 4.5606 mm, lệch 0.0009 do làm tròn bảng t).<br>
<strong>4)</strong> Ba bẫy: trung bình cộng ra 3.5000 (sai trọng số); quên căn đưa thẳng s<sub>p</sub>² = 12.5611 vào SE → SE = 3.9922 làm t<sub>0</sub> tụt xuống 0.7014 (đổi sang không bác bỏ sai!); lấy nhầm df = 40 ra t<sub>0.025,40</sub> = 2.021 thay vì 2.024.</p>
<pre><code class="language-python">import math
from tk import *

# Bai 3 (Montgomery 10.2 Case 1): t gop hai day chuyen bulong (so gia dinh)
n1, x1, s1 = 18, 42.6, 3.2
n2, x2, s2 = 22, 39.8, 3.8
df = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df
sp = math.sqrt(sp2)
se = sp * math.sqrt(1 / n1 + 1 / n2)
t0 = (x1 - x2) / se
p_right = 1 - t_cdf(t0, df)

print("1) df =", df, " sp^2 =", round(sp2, 4), " sp =", round(sp, 4))
print("2) SE =", round(se, 4), " t0 =", round(t0, 4))
print("   t_0.05,38 =", round(t_ppf(0.95, df), 3), " t_0.01,38 =", round(t_ppf(0.99, df), 3), " t_0.005,38 =", round(t_ppf(0.995, df), 3))
print("   P-value (duoi phai, Python) =", round(p_right, 4))

t_tab = 2.024
t_py = t_ppf(0.975, df)
lo_tab, hi_tab = (x1 - x2) - t_tab * se, (x1 - x2) + t_tab * se
lo_py, hi_py = (x1 - x2) - t_py * se, (x1 - x2) + t_py * se
print("3) KTC 95% (bang t=2.024): (", round(lo_tab, 4), ",", round(hi_tab, 4), ")  W =", round(hi_tab - lo_tab, 4))
print("   KTC 95% (Python):       (", round(lo_py, 4), ",", round(hi_py, 4), ")  W =", round(hi_py - lo_py, 4))

sp_naive = (s1 + s2) / 2
se_no_sqrt = sp2 * math.sqrt(1 / n1 + 1 / n2)
print("4) Bay: trung binh cong s =", round(sp_naive, 4), "(lech khoi sp =", round(sp, 4), ")")
print("   Bay: quen lay can (dung sp^2) -&gt; SE =", round(se_no_sqrt, 4), " t0 =", round((x1 - x2) / se_no_sqrt, 4))
print("   Bay: df = n1 + n2 = 40 -&gt; t_0.025,40 =", round(t_ppf(0.975, 40), 3), "(khac t_0.025,38 =", round(t_py, 3), ")")</code></pre>
<div class="out">1) df = 38  sp^2 = 12.5611  sp = 3.5442
2) SE = 1.1264  t0 = 2.4858
   t_0.05,38 = 1.686  t_0.01,38 = 2.429  t_0.005,38 = 2.712
   P-value (duoi phai, Python) = 0.0087
3) KTC 95% (bang t=2.024): ( 0.5202 , 5.0798 )  W = 4.5597
   KTC 95% (Python):       ( 0.5197 , 5.0803 )  W = 4.5606
4) Bay: trung binh cong s = 3.5 (lech khoi sp = 3.5442 )
   Bay: quen lay can (dung sp^2) -&gt; SE = 3.9922  t0 = 0.7014
   Bay: df = n1 + n2 = 40 -&gt; t_0.025,40 = 2.021 (khac t_0.025,38 = 2.024 )</div>

<h3>Lời giải Bài 4</h3>
<p><strong>Bước 1–5 (Thiết lập &amp; tiêu chí bác bỏ):</strong> Hai mẫu độc lập từ hai tổng thể xấp xỉ chuẩn so sánh hai trung bình (μ<sub>1</sub> − μ<sub>2</sub>); chưa biết σ và phương sai khác nhau → kiểm định t Welch (Montgomery 10.2 TH2). Khoá Nhóm 1 = Engine A (n<sub>1</sub> = 12, x̄<sub>1</sub> = 78.4, s<sub>1</sub> = 6.0), Nhóm 2 = Engine B (n<sub>2</sub> = 20, x̄<sub>2</sub> = 69.2, s<sub>2</sub> = 16.5). <em>Bước 3:</em> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0 (hai phía), α = 0.05. <em>Bước 4–5:</em> Giả định xấp xỉ chuẩn thoả mãn; với df = ⌊ν⌋ = 26 (tính bên dưới), bác bỏ H<sub>0</sub> nếu |t<sub>0</sub>*| &gt; t<sub>0.025,26</sub> = 2.056 (hoặc P hai phía ≤ 0.05).<br>
<strong>1) (Bước 5–6):</strong> A = s<sub>1</sub>² / n<sub>1</sub> = 36 / 12 = <strong>3.0000</strong>; B = s<sub>2</sub>² / n<sub>2</sub> = 272.25 / 20 = <strong>13.6125</strong>.<br>
SE<sub>W</sub> = √(3.0000 + 13.6125) = √16.6125 = <strong>4.0758 ms</strong>.<br>
t<sub>0</sub>* = (78.4 − 69.2) / 4.0758 = 9.2 / 4.0758 = <strong>2.2572</strong>.<br>
ν = (16.6125)² / (3.0² / 11 + 13.6125² / 19) = 275.9752 / (0.8182 + 9.7526) = 275.9752 / 10.5708 = 26.1073 → làm tròn XUỐNG <strong>⌊ν⌋ = 26</strong> (tự kiểm: min(11, 19) = 11 ≤ 26 ≤ 30 ✓).<br>
<strong>2) (Bước 6–7):</strong> Hai phía ở α = 0.05: |t<sub>0</sub>*| = 2.2572 &gt; t<sub>0.025,26</sub> = 2.056 và P-value chính xác = <strong>0.0326</strong> ≤ 0.05. <em>Bước 7 (Kết luận):</em> <strong>Bác bỏ H<sub>0</sub></strong>. Bằng lời: ở mức α = 0.05, có đủ bằng chứng để kết luận Engine A và Engine B có thời gian truy vấn trung bình khác nhau khi tải cao (Engine A chậm hơn trung bình).<br>
<strong>3)</strong> KTC 95% (bảng t = 2.056): 9.2 ± 2.056 × 4.0758 = 9.2 ± 8.3799 = <strong>(0.8201, 17.5799) ms</strong> (Python với t = 2.0555 cho (0.8220, 17.5780)). Khoảng không chứa 0, khớp câu 2.<br>
<strong>4)</strong> Nếu dùng NHẦM t gộp (df = 30): s<sub>p</sub>² = (11×36 + 19×272.25)/30 = 185.625, s<sub>p</sub> = 13.6244, SE<sub>p</sub> = 4.9749, t<sub>0</sub> = <strong>1.8493</strong> &lt; t<sub>0.025,30</sub> = 2.042, P = <strong>0.0743</strong> → <em>không bác bỏ H<sub>0</sub> — ngược hẳn Welch!</em> Vì sao? Công thức s<sub>p</sub>² lấy trọng số theo (n − 1), nên mẫu lớn hơn (n<sub>2</sub> = 20, df = 19) có phương sai rất lớn (s<sub>2</sub>² = 272.25) kéo s<sub>p</sub>² lên cao (≈ 185.6 so với s<sub>1</sub>² = 36 của mẫu 1). Khi thay chung s<sub>p</sub>² ≈ 185.6 cho cả hai nhóm, nhóm 1 chỉ có n<sub>1</sub> = 12 quan sát bị gán hạng tử phương sai 185.6/12 ≈ 15.47 thay vì 36/12 = 3.00, làm SE<sub>p</sub> tăng từ 4.0758 lên 4.9749 và kéo t<sub>0</sub> giảm từ 2.2572 xuống 1.8493.</p>
<pre><code class="language-python">import math
from tk import *

# Bai 4 (Montgomery 10.2 Case 2): t Welch hai engine CSDL (so gia dinh)
n1, x1, s1 = 12, 78.4, 6.0
n2, x2, s2 = 20, 69.2, 16.5
a = s1**2 / n1
b = s2**2 / n2
se_w = math.sqrt(a + b)
t0_w = (x1 - x2) / se_w
nu_raw = (a + b)**2 / (a**2 / (n1 - 1) + b**2 / (n2 - 1))
df_w = math.floor(nu_raw)
p_w = 2 * (1 - t_cdf(abs(t0_w), df_w))
p_w_exact_df = 2 * (1 - t_cdf(abs(t0_w), nu_raw))

print("1) A = s1^2/n1 =", round(a, 4), " B = s2^2/n2 =", round(b, 4))
print("   SE_W =", round(se_w, 4), " t0* =", round(t0_w, 4))
print("   nu_raw =", round(nu_raw, 4), "-&gt; lam tron XUONG floor(nu) =", df_w)
t_tab = 2.056
t_py = t_ppf(0.975, df_w)
print("2) t_0.025,26 (bang) =", t_tab, " (Python:", round(t_py, 4), ")  |t0*| &gt; t_crit?", abs(t0_w) &gt; t_tab)
print("   P-value (2 phia, df=26) =", round(p_w, 4), " (neu giu nu thuc:", round(p_w_exact_df, 4), ")")

lo_tab, hi_tab = (x1 - x2) - t_tab * se_w, (x1 - x2) + t_tab * se_w
lo_py, hi_py = (x1 - x2) - t_py * se_w, (x1 - x2) + t_py * se_w
print("3) KTC 95% (bang t=2.056): (", round(lo_tab, 4), ",", round(hi_tab, 4), ")")
print("   KTC 95% (Python):       (", round(lo_py, 4), ",", round(hi_py, 4), ")")

df_p = n1 + n2 - 2
sp2 = ((n1 - 1) * s1**2 + (n2 - 1) * s2**2) / df_p
sp = math.sqrt(sp2)
se_p = sp * math.sqrt(1 / n1 + 1 / n2)
t0_p = (x1 - x2) / se_p
p_p = 2 * (1 - t_cdf(abs(t0_p), df_p))
print("4) Neu dung NHAM t gop: sp =", round(sp, 4), " SE_p =", round(se_p, 4), " t0 =", round(t0_p, 4))
print("   df =", df_p, " t_0.025,30 =", round(t_ppf(0.975, df_p), 3), " P-value =", round(p_p, 4), "-&gt; KHONG bac bo (nguoc han Welch!)")</code></pre>
<div class="out">1) A = s1^2/n1 = 3.0  B = s2^2/n2 = 13.6125
   SE_W = 4.0758  t0* = 2.2572
   nu_raw = 26.1073 -&gt; lam tron XUONG floor(nu) = 26
2) t_0.025,26 (bang) = 2.056  (Python: 2.0555 )  |t0*| &gt; t_crit? True
   P-value (2 phia, df=26) = 0.0326  (neu giu nu thuc: 0.0326 )
3) KTC 95% (bang t=2.056): ( 0.8201 , 17.5799 )
   KTC 95% (Python):       ( 0.822 , 17.578 )
4) Neu dung NHAM t gop: sp = 13.6244  SE_p = 4.9749  t0 = 1.8493
   df = 30  t_0.025,30 = 2.042  P-value = 0.0743 -&gt; KHONG bac bo (nguoc han Welch!)</div>

<h3>Lời giải Bài 5</h3>
<p><strong>Bước 1–4 (Thiết lập &amp; tiêu chí bác bỏ):</strong> Hai mẫu độc lập các giao dịch so sánh hai tỷ lệ (p<sub>1</sub> − p<sub>2</sub>) → Montgomery 10.6. Khoá Nhóm 1 = Cổng 1 (X<sub>1</sub> = 42, n<sub>1</sub> = 600), Nhóm 2 = Cổng 2 (X<sub>2</sub> = 54, n<sub>2</sub> = 500). <em>Bước 3:</em> H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> (hai phía), α = 0.05. <em>Bước 4:</em> Dùng kiểm định z gộp dưới H<sub>0</sub>; bác bỏ H<sub>0</sub> nếu |z<sub>0</sub>| &gt; z<sub>0.025</sub> = 1.96 (hoặc P hai phía ≤ 0.05). Sang câu 3 lập KTC 90%, chuyển sang SE KHÔNG gộp.<br>
<strong>1) (Bước 5 — Ước lượng &amp; điều kiện mẫu lớn):</strong> p̂<sub>1</sub> = 42/600 = <strong>0.0700</strong>; p̂<sub>2</sub> = 54/500 = <strong>0.1080</strong>; p̂<sub>1</sub> − p̂<sub>2</sub> = <strong>−0.0380</strong>.<br>
Tỷ lệ gộp: p̂ = (42 + 54) / (600 + 500) = 96 / 1100 = <strong>0.0873</strong> (chính xác 0.087273).<br>
Bốn số đếm kỳ vọng: n<sub>1</sub>p̂ = 52.36, n<sub>1</sub>(1 − p̂) = 547.64, n<sub>2</sub>p̂ = 43.64, n<sub>2</sub>(1 − p̂) = 456.36 — tất cả ≥ 5 ✓.<br>
<strong>2) (Bước 6–7 — Tính toán &amp; kết luận):</strong> SE<sub>pooled</sub> = √(0.087273 × 0.912727 × (1/600 + 1/500)) = <strong>0.017090</strong>.<br>
z<sub>0</sub> = −0.0380 / 0.017090 = <strong>−2.2235</strong>; P-value hai phía = <strong>0.0262</strong>.<br>
<em>Bước 7 (Kết luận):</em> Vì |−2.2235| &gt; 1.96 (và P = 0.0262 ≤ 0.05), <strong>bác bỏ H<sub>0</sub></strong>. Bằng lời: ở mức α = 0.05, có đủ bằng chứng để kết luận hai cổng thanh toán có tỷ lệ giao dịch lỗi khác nhau (Cổng 1 ít lỗi hơn Cổng 2).<br>
<strong>3)</strong> KTC 90% (KHÔNG GỘP): SE<sub>unpooled</sub> = √(0.07 × 0.93 / 600 + 0.108 × 0.892 / 500) = <strong>0.017354</strong>.<br>
−0.0380 ± 1.645 × 0.017354 = −0.0380 ± 0.02855 = <strong>(−0.0665, −0.0095)</strong>; độ rộng W = <strong>0.0571</strong>.<br>
<strong>4)</strong> Hai bẫy: trung bình cộng ra (0.07 + 0.108)/2 = 0.0890 (sai vì n<sub>1</sub> ≠ n<sub>2</sub>); đưa nhầm SE<sub>pooled</sub> vào KTC 90% ra (−0.0661, −0.0099) — hẹp giả tạo vì gài giả định H<sub>0</sub> vào một khoảng tin cậy vốn không giả định H<sub>0</sub>.</p>
<pre><code class="language-python">import math
from tk import *

# Bai 5 (Montgomery 10.6): Hai cong thanh toan - kiem dinh gop vs KTC khong gop (so gia dinh)
x1, n1 = 42, 600
x2, n2 = 54, 500
p1 = x1 / n1
p2 = x2 / n2
diff = p1 - p2
p_pool = (x1 + x2) / (n1 + n2)

print("1) p1 =", round(p1, 4), " p2 =", round(p2, 4), " p1 - p2 =", round(diff, 4))
print("   p_pool =", round(p_pool, 6), " (lam tron 4 chu so:", round(p_pool, 4), ")")
print("   4 so dem ky vong:", round(n1 * p_pool, 2), round(n1 * (1 - p_pool), 2), round(n2 * p_pool, 2), round(n2 * (1 - p_pool), 2))

se_pool = math.sqrt(p_pool * (1 - p_pool) * (1 / n1 + 1 / n2))
z0 = diff / se_pool
pval = 2 * (1 - z_cdf(abs(z0)))
print("2) SE_pooled =", round(se_pool, 6), " z0 =", round(z0, 4))
print("   |z0| &gt; 1.96?", abs(z0) &gt; 1.96, " P-value (2 phia) =", round(pval, 4))

se_unp = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
z90_tab = 1.645
z90_py = z_ppf(0.95)
lo_t, hi_t = diff - z90_tab * se_unp, diff + z90_tab * se_unp
lo_p, hi_p = diff - z90_py * se_unp, diff + z90_py * se_unp
print("3) SE_unpooled =", round(se_unp, 6))
print("   KTC 90% (bang z=1.645): (", round(lo_t, 4), ",", round(hi_t, 4), ")  W =", round(hi_t - lo_t, 4))
print("   KTC 90% (Python):       (", round(lo_p, 4), ",", round(hi_p, 4), ")  W =", round(hi_p - lo_p, 4))

p_naive = (p1 + p2) / 2
lo_wrong, hi_wrong = diff - z90_tab * se_pool, diff + z90_tab * se_pool
print("4) Bay trung binh cong (p1+p2)/2 =", round(p_naive, 4), "(khac p_pool =", round(p_pool, 4), ")")
print("   Bay dung nham SE_pooled cho KTC 90%: (", round(lo_wrong, 4), ",", round(hi_wrong, 4), ")")</code></pre>
<div class="out">1) p1 = 0.07  p2 = 0.108  p1 - p2 = -0.038
   p_pool = 0.087273  (lam tron 4 chu so: 0.0873 )
   4 so dem ky vong: 52.36 547.64 43.64 456.36
2) SE_pooled = 0.01709  z0 = -2.2235
   |z0| &gt; 1.96? True  P-value (2 phia) = 0.0262
3) SE_unpooled = 0.017354
   KTC 90% (bang z=1.645): ( -0.0665 , -0.0095 )  W = 0.0571
   KTC 90% (Python):       ( -0.0665 , -0.0095 )  W = 0.0571
4) Bay trung binh cong (p1+p2)/2 = 0.089 (khac p_pool = 0.0873 )
   Bay dung nham SE_pooled cho KTC 90%: ( -0.0661 , -0.0099 )</div>

<h3>Lời giải Bài 6</h3>
<p><strong>1) (Bước 1–7):</strong> Mỗi cột đo trên <em>chính cùng một API endpoint</em> trước và sau khi thêm index → dữ liệu ghép cặp (Montgomery 10.4, bài 9.3). Đặt d = Trước − Sau, H<sub>0</sub>: μ<sub>D</sub> = 0 vs H<sub>1</sub>: μ<sub>D</sub> &gt; 0, α = 0.05; df = 8 − 1 = 7; bác bỏ H<sub>0</sub> nếu t<sub>0</sub> &gt; t<sub>0.05,7</sub> = 1.895 (hoặc P đuôi phải ≤ 0.05).<br>
Cột hiệu d = Trước − Sau = [9, 12, 14, 8, 16, 12, 8, 13] (n = 8 cặp, df = 7).<br>
d̄ = 92 / 8 = <strong>11.5000 ms</strong>; s<sub>d</sub> = <strong>2.9277 ms</strong>; SE<sub>d</sub> = 2.9277 / √8 = <strong>1.0351 ms</strong>.<br>
t<sub>0</sub> = 11.5 / 1.0351 = <strong>11.1101</strong> &gt; t<sub>0.05,7</sub> = 1.895 (P đuôi phải = <strong>0.000005</strong> ≤ 0.05) → <strong>bác bỏ H<sub>0</sub></strong> áp đảo. Bằng lời: ở mức α = 0.05, có bằng chứng áp đảo rằng thêm index CSDL làm giảm độ trễ trung bình.<br>
KTC 95%: 11.5 ± 2.3646 × 1.0351 = <strong>(9.0524, 13.9476) ms</strong>.<br>
<strong>2)</strong> Dùng NHẦM t gộp độc lập (df = 14): x̄<sub>1</sub> = 120.5, s<sub>1</sub> = 57.7433; x̄<sub>2</sub> = 109.0, s<sub>2</sub> = 55.1906; s<sub>p</sub> = 56.4813; SE<sub>ind</sub> = <strong>28.2407 ms</strong> (lớn gấp 27 lần SE<sub>d</sub>!); t<sub>0</sub> = 11.5 / 28.2407 = <strong>0.4072</strong> &lt; 1.761 (P = <strong>0.3450</strong>) → <em>không bác bỏ H<sub>0</sub></em> dù từng endpoint một đều nhanh hơn 8–16 ms! Ghép cặp khử sạch độ chênh nền giữa endpoint nhẹ (48 ms) và endpoint nặng (210 ms).</p>
<pre><code class="language-python">import math
from statistics import mean, stdev
from tk import *

# Bai 6 (Montgomery 10.4 vs 10.2): 8 API endpoint truoc va sau khi them index CSDL (so gia dinh)
before = [48.0, 92.0, 135.0, 64.0, 210.0, 158.0, 82.0, 175.0]
after  = [39.0, 80.0, 121.0, 56.0, 194.0, 146.0, 74.0, 162.0]
d = [b - a for b, a in zip(before, after)]
n = len(d)
dbar = mean(d)
sd = stdev(d)
se_d = sd / math.sqrt(n)
t0_pair = dbar / se_d
df_pair = n - 1
p_pair = 1 - t_cdf(t0_pair, df_pair)
t_crit_pair = t_ppf(0.95, df_pair)
t95_pair = t_ppf(0.975, df_pair)
ci_pair = (dbar - t95_pair * se_d, dbar + t95_pair * se_d)

print("1) Cot hieu d = Truoc - Sau:", d)
print("   n =", n, " df =", df_pair, " d_bar =", round(dbar, 4), " s_d =", round(sd, 4), " SE_d =", round(se_d, 4))
print("   t0 (mau cap) =", round(t0_pair, 4), " t_0.05,7 =", round(t_crit_pair, 3), " P(duoi phai) =", round(p_pair, 6))
print("   KTC 95% (mau cap): (", round(ci_pair[0], 4), ",", round(ci_pair[1], 4), ")")

x1, s1 = mean(before), stdev(before)
x2, s2 = mean(after), stdev(after)
df_ind = n + n - 2
sp2 = ((n - 1) * s1**2 + (n - 1) * s2**2) / df_ind
sp = math.sqrt(sp2)
se_ind = sp * math.sqrt(1 / n + 1 / n)
t0_ind = (x1 - x2) / se_ind
p_ind = 1 - t_cdf(t0_ind, df_ind)
print("2) Neu dung NHAM t gop doc lap (df = 14):")
print("   x1 =", round(x1, 4), " s1 =", round(s1, 4), " | x2 =", round(x2, 4), " s2 =", round(s2, 4))
print("   sp =", round(sp, 4), " SE_ind =", round(se_ind, 4), " t0 =", round(t0_ind, 4), " t_0.05,14 =", round(t_ppf(0.95, df_ind), 3))
print("   P(duoi phai) =", round(p_ind, 4), "-&gt; KHONG bac bo du moi endpoint deu nhanh hon 8-16 ms!")</code></pre>
<div class="out">1) Cot hieu d = Truoc - Sau: [9.0, 12.0, 14.0, 8.0, 16.0, 12.0, 8.0, 13.0]
   n = 8  df = 7  d_bar = 11.5  s_d = 2.9277  SE_d = 1.0351
   t0 (mau cap) = 11.1101  t_0.05,7 = 1.895  P(duoi phai) = 5e-06
   KTC 95% (mau cap): ( 9.0524 , 13.9476 )
2) Neu dung NHAM t gop doc lap (df = 14):
   x1 = 120.5  s1 = 57.7433  | x2 = 109.0  s2 = 55.1906
   sp = 56.4813  SE_ind = 28.2407  t0 = 0.4072  t_0.05,14 = 1.761
   P(duoi phai) = 0.345 -&gt; KHONG bac bo du moi endpoint deu nhanh hon 8-16 ms!</div>

<h3>Lời giải Bài 7</h3>
<p><strong>(a)</strong> p̂<sub>B</sub> − p̂<sub>A</sub> = 0.0555 − 0.0525 = +0.0030 (+0.30 điểm phần trăm). Tỷ lệ gộp p̂ = 8,640/160,000 = 0.0540 → z<sub>0</sub> = <strong>2.6547</strong>, P hai phía = <strong>0.0079</strong> &lt; 0.01 (có ý nghĩa thống kê ngay cả ở α = 0.01!), KTC 95% = <strong>(0.0008, 0.0052)</strong>. Nhưng về thực tế, mức tăng thật có thể nhỏ tới +0.08 điểm % — với n = 80,000 mỗi nhóm, sai khác siêu nhỏ cũng đẩy P xuống dưới 0.01. Có nên tốn 3 tuần công sức bảo trì Bản B hay không phải cân chi phí và doanh thu trên mỗi đăng ký, KHÔNG chỉ nhìn P &lt; 0.01.<br>
<strong>(b)</strong> Tính đối ngẫu KTC 95% (−0.40, 2.80) với kiểm định hai phía α = 0.05: (i) Δ<sub>0</sub> = 0 nằm TRONG → <strong>không bác bỏ H<sub>0</sub></strong>; (ii) Δ<sub>0</sub> = 3.0 nằm NGOÀI → <strong>bác bỏ H<sub>0</sub></strong>; (iii) Δ<sub>0</sub> = −1.0 nằm NGOÀI → <strong>bác bỏ H<sub>0</sub></strong>.<br>
<strong>(c)</strong> SE đúng = √(36/25 + 64/25) = √4 = <strong>2.0000</strong>. Cộng thẳng σ/√n ra 6/5 + 8/5 = <strong>2.8000</strong> (phồng 40%, làm thu nhỏ z<sub>0</sub> và bỏ sót khác biệt thật). Quên bình phương σ ra √(6/25 + 8/25) = <strong>0.7483</strong> (nhỏ hơn tới hơn 60%, làm phóng đại z<sub>0</sub> và gây báo động giả).<br>
<strong>(d)</strong> SE không gộp đúng = √(0.8×0.2/100 + 0.2×0.8/100) = √0.0032 = <strong>0.0566</strong> (W<sub>95</sub> = 0.2217). Dùng nhầm tỷ lệ gộp p̂ = 0.50 ra SE<sub>pooled</sub> = √(0.25 × 0.02) = <strong>0.0707</strong> (W<sub>95</sub> = 0.2772) — làm phồng độ rộng KTC thêm <strong>25%</strong>!</p>
<pre><code class="language-python">import math
from tk import *

# Bai 7: Tong hop bay &amp; y nghia thong ke vs y nghia thuc te
xA, nA = 4200, 80000
xB, nB = 4440, 80000
pA, pB = xA / nA, xB / nB
pp = (xA + xB) / (nA + nB)
se_p = math.sqrt(pp * (1 - pp) * (1 / nA + 1 / nB))
z0_a = (pB - pA) / se_p
p_a = 2 * (1 - z_cdf(abs(z0_a)))
se_u = math.sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB)
z95 = z_ppf(0.975)
ci_a = (pB - pA - z95 * se_u, pB - pA + z95 * se_u)
print("(a) pB =", pB, " pA =", pA, " hieu =", round(pB - pA, 4))
print("    z0 =", round(z0_a, 4), " P(2p) =", round(p_a, 4))
print("    KTC 95% cho pB - pA: (", round(ci_a[0], 4), ",", round(ci_a[1], 4), ")")

lo, hi = -0.40, 2.80
for d0 in (0.0, 3.0, -1.0):
    inside = lo &lt;= d0 &lt;= hi
    print("(b) Delta0 =", d0, " nam trong (-0.40, 2.80)?", inside, "-&gt; ket luan:", "khong bac bo H0" if inside else "bac bo H0")

s1, s2, n1, n2 = 6.0, 8.0, 25, 25
se_ok = math.sqrt(s1**2 / n1 + s2**2 / n2)
se_add_sigma = s1 / math.sqrt(n1) + s2 / math.sqrt(n2)
se_no_sq = math.sqrt(s1 / n1 + s2 / n2)
print("(c) SE dung =", round(se_ok, 4), "| cong sigma/sqrt(n) =", round(se_add_sigma, 4), "| quen binh phuong =", round(se_no_sq, 4))

p1, p2, m1, m2 = 0.80, 0.20, 100, 100
pp_d = (80 + 20) / (m1 + m2)
se_u_d = math.sqrt(p1 * (1 - p1) / m1 + p2 * (1 - p2) / m2)
se_p_d = math.sqrt(pp_d * (1 - pp_d) * (1 / m1 + 1 / m2))
print("(d) SE_unpooled (DUNG) =", round(se_u_d, 4), "-&gt; W95 =", round(2 * 1.96 * se_u_d, 4))
print("    SE_pooled   (SAI)  =", round(se_p_d, 4), "-&gt; W95 =", round(2 * 1.96 * se_p_d, 4), "(phong rong 25%!)")</code></pre>
<div class="out">(a) pB = 0.0555  pA = 0.0525  hieu = 0.003
    z0 = 2.6547  P(2p) = 0.0079
    KTC 95% cho pB - pA: ( 0.0008 , 0.0052 )
(b) Delta0 = 0.0  nam trong (-0.40, 2.80)? True -&gt; ket luan: khong bac bo H0
(b) Delta0 = 3.0  nam trong (-0.40, 2.80)? False -&gt; ket luan: bac bo H0
(b) Delta0 = -1.0  nam trong (-0.40, 2.80)? False -&gt; ket luan: bac bo H0
(c) SE dung = 2.0 | cong sigma/sqrt(n) = 2.8 | quen binh phuong = 0.7483
(d) SE_unpooled (DUNG) = 0.0566 -&gt; W95 = 0.2217
    SE_pooled   (SAI)  = 0.0707 -&gt; W95 = 0.2772 (phong rong 25%!)</div>

<h3>Lời giải Bài 8</h3>
<p><strong>(a) Biết σ, Δ<sub>0</sub> = 10 (10.1):</strong> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 10 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> &gt; 10, α = 0.05; bác bỏ H<sub>0</sub> nếu z<sub>0</sub> &gt; z<sub>0.05</sub> = 1.645.<br>
SE = √(18²/36 + 14²/49) = √(9 + 4) = √13 = <strong>3.6056 ms</strong>.<br>
z<sub>0</sub> = (164.0 − 149.0 − 10) / 3.6056 = 5 / 3.6056 = <strong>1.3868</strong> &lt; z<sub>0.05</sub> = 1.645.<br>
P đuôi phải = <strong>0.0828</strong> (tra bảng ở z = 1.39 cho 1 − 0.9177 = 0.0823, lệch 0.0005 do làm tròn z 2 chữ số) &gt; 0.05 → <strong>không bác bỏ H<sub>0</sub></strong>: ở mức α = 0.05 chưa đủ bằng chứng rằng cụm Mới giảm độ trễ trung bình hơn 10 ms.<br>
<strong>(b) t gộp (10.2 TH1):</strong> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0, α = 0.05; df = 15 + 17 − 2 = <strong>30</strong>; bác bỏ H<sub>0</sub> nếu |t<sub>0</sub>| &gt; t<sub>0.025,30</sub> = 2.042.<br>
s<sub>p</sub>² = (14 × 81 + 16 × 121) / 30 = (1134 + 1936) / 30 = 3070 / 30 = 102.3333 → s<sub>p</sub> = <strong>10.1160 ms</strong>.<br>
SE<sub>p</sub> = 10.1160 × √(1/15 + 1/17) = <strong>3.5835 ms</strong>.<br>
t<sub>0</sub> = (88.0 − 80.5) / 3.5835 = <strong>2.0929</strong> &gt; 2.042 (P hai phía = <strong>0.0449</strong> &lt; 0.05) → <strong>bác bỏ H<sub>0</sub></strong>: độ trễ trung bình hai cụm khác nhau có ý nghĩa thống kê ở workload 2.<br>
Độ rộng KTC 95% (bảng t<sub>0.025,30</sub> = 2.042): W = 2 × 2.042 × 3.5835 = <strong>14.6352 ms</strong> (Python với t = 2.0423 cho 14.6372 ms).<br>
<strong>(c) t Welch (10.2 TH2):</strong> H<sub>0</sub>: μ<sub>1</sub> − μ<sub>2</sub> = 0 vs H<sub>1</sub>: μ<sub>1</sub> − μ<sub>2</sub> ≠ 0, α = 0.05. A = 4²/10 = 1.6; B = 12²/16 = 9.0; SE<sub>W</sub> = √(1.6 + 9.0) = √10.6 = <strong>3.2558 ms</strong>.<br>
t<sub>0</sub>* = (52.0 − 45.0) / 3.2558 = <strong>2.1500</strong>.<br>
ν = 10.6² / (1.6²/9 + 9.0²/15) = 112.36 / (0.2844 + 5.4000) = 112.36 / 5.6844 = 19.7662 → làm tròn XUỐNG <strong>⌊ν⌋ = 19</strong>; bác bỏ H<sub>0</sub> nếu |t<sub>0</sub>*| &gt; t<sub>0.025,19</sub> = 2.093.<br>
|t<sub>0</sub>*| = 2.1500 &gt; t<sub>0.025,19</sub> = 2.093 (P hai phía = <strong>0.0446</strong> &lt; 0.05) → <strong>bác bỏ H<sub>0</sub></strong>: hai cụm khác nhau có ý nghĩa thống kê ở workload tải đột biến.<br>
<strong>(d) Hai tỷ lệ (10.6):</strong> H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub>, α = 0.05; bác bỏ H<sub>0</sub> nếu |z<sub>0</sub>| &gt; z<sub>0.025</sub> = 1.96. p̂<sub>1</sub> = 32/800 = 0.0400, p̂<sub>2</sub> = 18/800 = 0.0225, p̂ = 50/1600 = <strong>0.03125</strong> (các số đếm kỳ vọng 25 và 775 đều ≥ 5 ✓).<br>
SE<sub>pooled</sub> = √(0.03125 × 0.96875 × (1/800 + 1/800)) = 0.008700 → z<sub>0</sub> = 0.0175 / 0.008700 = <strong>2.0116</strong> &gt; 1.96 (P = <strong>0.0443</strong> ≤ 0.05) → <strong>bác bỏ H<sub>0</sub></strong>: cụm Mới có tỷ lệ timeout khác (thấp hơn) có ý nghĩa thống kê.<br>
KTC 95% (KHÔNG gộp): SE<sub>unpooled</sub> = √(0.04×0.96/800 + 0.0225×0.9775/800) = 0.008689 → 0.0175 ± 1.96 × 0.008689 = <strong>(0.0005, 0.0345)</strong>.<br>
<strong>(e) Hai lỗi trong câu nói của quản lý:</strong> (1) P = 0.021 KHÔNG phải xác suất H<sub>0</sub> đúng, nên 1 − P = 97.9% KHÔNG phải "xác suất dịch vụ mới nhanh hơn". (2) Dù có ý nghĩa thống kê (KTC không chứa 0), cận dưới chỉ là <strong>1.2 ms</strong> — quyết định triển khai phải cân chi phí RAM, vận hành và rủi ro với mức lợi có thể chỉ 1.2 ms.</p>
<pre><code class="language-python">import math
from tk import *

# Bai 8: De tieng Anh dai tong hop (Montgomery 10.1, 10.2, 10.6 - so gia dinh)
n1, x1, sg1 = 36, 164.0, 18.0
n2, x2, sg2 = 49, 149.0, 14.0
se_a = math.sqrt(sg1**2 / n1 + sg2**2 / n2)
z0_a = (x1 - x2 - 10.0) / se_a
p_a = 1 - z_cdf(z0_a)
print("(a) SE =", round(se_a, 4), " z0 =", round(z0_a, 4), " z_0.05 = 1.645  bac bo?", z0_a &gt; 1.645)
print("    P-value (duoi phai, Python) =", round(p_a, 4), " (bang z=1.39 -&gt; 1-0.9177 = 0.0823)")

m1, y1, s1 = 15, 88.0, 9.0
m2, y2, s2 = 17, 80.5, 11.0
df_b = m1 + m2 - 2
sp2 = ((m1 - 1) * s1**2 + (m2 - 1) * s2**2) / df_b
sp = math.sqrt(sp2)
se_b = sp * math.sqrt(1 / m1 + 1 / m2)
t0_b = (y1 - y2) / se_b
p_b = 2 * (1 - t_cdf(abs(t0_b), df_b))
t_tab_b = 2.042
t_py_b = t_ppf(0.975, df_b)
w_tab_b = 2 * t_tab_b * se_b
w_py_b = 2 * t_py_b * se_b
print("(b) df =", df_b, " sp^2 =", round(sp2, 4), " sp =", round(sp, 4), " SE =", round(se_b, 4))
print("    t0 =", round(t0_b, 4), " P(2 phia) =", round(p_b, 4))
print("    Do rong KTC 95% (bang t=2.042):", round(w_tab_b, 4), "| (Python t=2.0423):", round(w_py_b, 4))

k1, u1, r1 = 10, 52.0, 4.0
k2, u2, r2 = 16, 45.0, 12.0
A = r1**2 / k1
B = r2**2 / k2
se_c = math.sqrt(A + B)
t0_c = (u1 - u2) / se_c
nu_raw = (A + B)**2 / (A**2 / (k1 - 1) + B**2 / (k2 - 1))
df_c = math.floor(nu_raw)
p_c = 2 * (1 - t_cdf(abs(t0_c), df_c))
print("(c) A =", round(A, 4), " B =", round(B, 4), " SE_W =", round(se_c, 4), " t0* =", round(t0_c, 4))
print("    nu_raw =", round(nu_raw, 4), "-&gt; floor =", df_c, " t_0.025,19 =", round(t_ppf(0.975, df_c), 3), " P(2 phia) =", round(p_c, 4))

c1, N1 = 32, 800
c2, N2 = 18, 800
p1, p2 = c1 / N1, c2 / N2
pp = (c1 + c2) / (N1 + N2)
se_pd = math.sqrt(pp * (1 - pp) * (1 / N1 + 1 / N2))
z0_d = (p1 - p2) / se_pd
p_d = 2 * (1 - z_cdf(abs(z0_d)))
se_ud = math.sqrt(p1 * (1 - p1) / N1 + p2 * (1 - p2) / N2)
lo_dt, hi_dt = (p1 - p2) - 1.96 * se_ud, (p1 - p2) + 1.96 * se_ud
lo_dp, hi_dp = (p1 - p2) - z_ppf(0.975) * se_ud, (p1 - p2) + z_ppf(0.975) * se_ud
print("(d) p1 =", p1, " p2 =", p2, " p_pool =", round(pp, 6))
print("    SE_pooled =", round(se_pd, 6), " z0 =", round(z0_d, 4), " P(2 phia) =", round(p_d, 4))
print("    SE_unpooled =", round(se_ud, 6))
print("    KTC 95% (bang z=1.96): (", round(lo_dt, 4), ",", round(hi_dt, 4), ")")
print("    KTC 95% (Python):      (", round(lo_dp, 4), ",", round(hi_dp, 4), ")")</code></pre>
<div class="out">(a) SE = 3.6056  z0 = 1.3868  z_0.05 = 1.645  bac bo? False
    P-value (duoi phai, Python) = 0.0828  (bang z=1.39 -&gt; 1-0.9177 = 0.0823)
(b) df = 30  sp^2 = 102.3333  sp = 10.116  SE = 3.5835
    t0 = 2.0929  P(2 phia) = 0.0449
    Do rong KTC 95% (bang t=2.042): 14.6352 | (Python t=2.0423): 14.6372
(c) A = 1.6  B = 9.0  SE_W = 3.2558  t0* = 2.15
    nu_raw = 19.7662 -&gt; floor = 19  t_0.025,19 = 2.093  P(2 phia) = 0.0446
(d) p1 = 0.04  p2 = 0.0225  p_pool = 0.03125
    SE_pooled = 0.0087  z0 = 2.0116  P(2 phia) = 0.0443
    SE_unpooled = 0.008689
    KTC 95% (bang z=1.96): ( 0.0005 , 0.0345 )
    KTC 95% (Python):      ( 0.0005 , 0.0345 )</div>

<h3>🐍 Kiểm chéo bằng mô phỏng Monte Carlo</h3>
<p>Công thức nhớ dai nhất khi bạn tận mắt THẤY điều gì gãy nếu phá giả định. Lưu tệp <code>sim9.py</code> cạnh <code>tk.py</code> rồi chạy <code>python3 sim9.py</code>. Mô phỏng A kiểm định H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> = 0 khi σ<sub>1</sub> = 1, σ<sub>2</sub> = 4 (3,000 lượt) và vẽ biểu đồ chữ cho tỉ lệ báo động giả của t gộp; Mô phỏng B kiểm độ phủ KTC 95% của p<sub>1</sub> − p<sub>2</sub> khi p<sub>1</sub> = 0.50 (n<sub>1</sub> = 50), p<sub>2</sub> = 0.05 (n<sub>2</sub> = 400) giữa SE không gộp và dùng nhầm SE gộp.</p>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

random.seed(9711)
# Mo phong A: Sai lam loai I (alpha = 0.05) cua t gop vs t Welch khi H0 dung nhung sigma1 = 1, sigma2 = 4
M = 3000
print("=== Mo phong A: H0 dung (mu1 = mu2 = 0), sigma1 = 1, sigma2 = 4, M = 3000 ===")
print("  (n1, n2)  | t gop  | t Welch | Bieu do t gop (# = 0.01)")
crit_cache = {}
def t_crit_95(df):
    if df not in crit_cache:
        crit_cache[df] = t_ppf(0.975, df)
    return crit_cache[df]

for n1, n2 in ((30, 10), (20, 20), (10, 30)):
    rp = rw = 0
    df_p = n1 + n2 - 2
    crit_p = t_crit_95(df_p)
    for _ in range(M):
        x = [random.gauss(0, 1) for _ in range(n1)]
        y = [random.gauss(0, 4) for _ in range(n2)]
        mx, my = mean(x), mean(y)
        vx, vy = stdev(x)**2, stdev(y)**2
        sp = math.sqrt(((n1 - 1) * vx + (n2 - 1) * vy) / df_p)
        tp = (mx - my) / (sp * math.sqrt(1 / n1 + 1 / n2))
        if abs(tp) &gt; crit_p:
            rp += 1
        a, b = vx / n1, vy / n2
        tw = (mx - my) / math.sqrt(a + b)
        df_w = math.floor((a + b)**2 / (a**2 / (n1 - 1) + b**2 / (n2 - 1)))
        if abs(tw) &gt; t_crit_95(df_w):
            rw += 1
    rate_p, rate_w = rp / M, rw / M
    bar = "#" * int(round(rate_p * 100))
    print(f"  ({n1:2d}, {n2:2d})  | {rate_p:.4f} |  {rate_w:.4f} | {bar}")

# Mo phong B: Do phu KTC 95% hai ty le (dung SE khong gop vs dung NHAM SE gop)
print("=== Mo phong B: Do phu KTC 95% hai ty le (p1=0.50, n1=50; p2=0.05, n2=400; M=4000) ===")
p1_t, n1 = 0.50, 50
p2_t, n2 = 0.05, 400
true_d = p1_t - p2_t
z95 = z_ppf(0.975)
cov_ok = cov_bad = 0
M2 = 4000
for _ in range(M2):
    x1 = sum(1 for _ in range(n1) if random.random() &lt; p1_t)
    x2 = sum(1 for _ in range(n2) if random.random() &lt; p2_t)
    p1, p2 = x1 / n1, x2 / n2
    d = p1 - p2
    se_u = math.sqrt(p1 * (1 - p1) / n1 + p2 * (1 - p2) / n2)
    pp = (x1 + x2) / (n1 + n2)
    se_p = math.sqrt(pp * (1 - pp) * (1 / n1 + 1 / n2))
    if d - z95 * se_u &lt;= true_d &lt;= d + z95 * se_u:
        cov_ok += 1
    if d - z95 * se_p &lt;= true_d &lt;= d + z95 * se_p:
        cov_bad += 1
print("SE khong gop (DUNG): do phu =", round(cov_ok / M2, 4), " (muc tieu 0.95)")
print("SE gop (SAI):        do phu =", round(cov_bad / M2, 4), " (tut tham hai!)")</code></pre>
<div class="out">=== Mo phong A: H0 dung (mu1 = mu2 = 0), sigma1 = 1, sigma2 = 4, M = 3000 ===
  (n1, n2)  | t gop  | t Welch | Bieu do t gop (# = 0.01)
  (30, 10)  | 0.2323 |  0.0487 | #######################
  (20, 20)  | 0.0567 |  0.0510 | ######
  (10, 30)  | 0.0010 |  0.0507 | 
=== Mo phong B: Do phu KTC 95% hai ty le (p1=0.50, n1=50; p2=0.05, n2=400; M=4000) ===
SE khong gop (DUNG): do phu = 0.9403  (muc tieu 0.95)
SE gop (SAI):        do phu = 0.775  (tut tham hai!)</div>
<p>Hai bài học khó quên: (A) Welch giữ α ≈ 0.05 ở mọi hàng (0.0487, 0.0510, 0.0507), còn t gộp dao động dữ dội từ <strong>0.2323</strong> xuống <strong>0.0010</strong>; (B) nhét SE gộp vào KTC hai tỷ lệ làm độ phủ 95% sập xuống còn <strong>77.5%</strong> khi p<sub>1</sub> ≠ p<sub>2</sub> và n<sub>1</sub> ≠ n<sub>2</sub>.</p>

<h3>🚀 Thử thách thêm</h3>
<p>Dành cho bạn muốn đào thêm hai chiêu kỹ thuật dùng thật khi đi làm (ngoài phạm vi thi):</p>
<ol>
<li><strong>Phân bổ cỡ mẫu tối ưu Neyman (Neyman allocation):</strong> Có tổng ngân sách N = 100 lượt đo trên hai tổng thể biết σ<sub>1</sub> = 6 và σ<sub>2</sub> = 18. Chia đều (50, 50) KHÔNG tối ưu — chia tỉ lệ thuận với σ (n<sub>1</sub>/n<sub>2</sub> = σ<sub>1</sub>/σ<sub>2</sub> → 25 và 75) giúp giảm SE(X̄<sub>1</sub> − X̄<sub>2</sub>) miễn phí với đúng tổng 100 lượt!</li>
<li><strong>Kiểm định hoán vị (permutation test — phi tham số):</strong> Khi mẫu nhỏ dính một giá trị ngoại lai lớn (như 120 ms trong mẫu 10 request), t Welch mất lực vì ngoại lai thổi phồng s<sub>1</sub>. Kiểm định hoán vị xáo trộn nhãn nhóm B = 2,000 lần rồi đếm tỉ lệ lần chia ngẫu nhiên tạo ra hiệu lớn bằng hoặc hơn hiệu quan sát — không cần giả định phân phối chuẩn, nhưng ngầm giả định hai nhóm có <em>cùng phân phối</em> dưới H<sub>0</sub> (xem cảnh báo ngay bên dưới).</li>
</ol>
<pre><code class="language-python">import math
import random
from statistics import mean, stdev
from tk import *

random.seed(9721)
# Thu thach 1: Phan bo Neyman (N = 100, sigma1 = 6, sigma2 = 18)
N, s1, s2 = 100, 6.0, 18.0
se_eq = math.sqrt(s1**2 / 50 + s2**2 / 50)
n1_opt = int(round(N * s1 / (s1 + s2)))
n2_opt = N - n1_opt
se_opt = math.sqrt(s1**2 / n1_opt + s2**2 / n2_opt)
print("1) Chia deu (50, 50):   SE =", round(se_eq, 4))
print("   Phan bo Neyman (", n1_opt, ",", n2_opt, "): SE =", round(se_opt, 4))
print("   Giam SE =", round((1 - se_opt / se_eq) * 100, 2), "% voi CUNG tong 100 mau!")

# Thu thach 2: Kiem dinh hoan vi (Permutation test) vs t Welch tren mau lech (so gia dinh)
g1 = [18, 22, 25, 29, 31, 35, 42, 48, 55, 120]
g2 = [12, 14, 16, 17, 19, 21, 22, 25, 28, 34]
obs_diff = mean(g1) - mean(g2)
a = stdev(g1)**2 / len(g1)
b = stdev(g2)**2 / len(g2)
t0 = obs_diff / math.sqrt(a + b)
df_w = math.floor((a + b)**2 / (a**2 / (len(g1) - 1) + b**2 / (len(g2) - 1)))
p_welch = 2 * (1 - t_cdf(abs(t0), df_w))

pool = g1 + g2
B = 2000
extreme = 0
for _ in range(B):
    shuf = pool[:]
    random.shuffle(shuf)
    d = mean(shuf[:len(g1)]) - mean(shuf[len(g1):])
    if abs(d) &gt;= abs(obs_diff) - 1e-12:
        extreme += 1
p_perm = (extreme + 1) / (B + 1)
print("2) Hieu quan sat x1 - x2 =", round(obs_diff, 4))
print("   t Welch: t0* =", round(t0, 4), " df =", df_w, " P(2p) =", round(p_welch, 4))
print("   Kiem dinh hoan vi (2000 lan xao): P(2p) =", round(p_perm, 4))</code></pre>
<div class="out">1) Chia deu (50, 50):   SE = 2.6833
   Phan bo Neyman ( 25 , 75 ): SE = 2.4
   Giam SE = 10.56 % voi CUNG tong 100 mau!
2) Hieu quan sat x1 - x2 = 21.7
   t Welch: t0* = 2.2596  df = 9  P(2p) = 0.0502
   Kiem dinh hoan vi (2000 lan xao): P(2p) = 0.0055</div>
<div class="callout warn"><p><strong>Cảnh báo về kiểm định hoán vị (ngoài phạm vi thi):</strong> Phép xáo trộn nhãn ngầm giả định hai nhóm có <em>cùng phân phối</em> dưới H<sub>0</sub> (tính hoán đổi được — kể cả cùng phương sai). Ở mẫu trên, hai nhóm có độ phân tán rất khác nhau (Nhóm 1 có giá trị ngoại lai 120 ms nên s<sub>1</sub> lớn hơn nhiều so với s<sub>2</sub>); khi σ<sub>1</sub> ≠ σ<sub>2</sub>, kiểm định hoán vị thông thường không còn kiểm đúng riêng H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> nữa, nên P = 0.0055 của hoán vị không thể so sánh trực tiếp với P = 0.0502 của t Welch (vốn kiểm H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub> mà không đòi σ<sub>1</sub> = σ<sub>2</sub>).</p></div>

<h3>🎯 Đề thi hay hỏi</h3>
<p>Trong đề Progress Test 3 và Final Exam MAS291 thật, Chương 9 (Montgomery Chương 10) thường xuất hiện đều đặn thành bộ ba câu quen thuộc: (1) hai trung bình biết σ (đặt H<sub>0</sub>/H<sub>1</sub>, tính z<sub>0</sub>, P-value, KTC hoặc độ rộng), (2) hai trung bình chưa biết σ giả sử phương sai bằng nhau (tính s<sub>p</sub>, t<sub>0</sub> hoặc độ rộng KTC 95%), và (3) hai tỷ lệ (tính z<sub>0</sub> gộp hoặc KTC không gộp). Thử sức với năm câu kiểu đề thật (số mới hoàn toàn, phương án nhiễu là các lỗi hay bấm nhầm):</p>
<ol>
<li><strong>(Biết σ, z<sub>0</sub>)</strong> Hai tổng thể chuẩn độc lập có σ<sub>1</sub> = 4.0, σ<sub>2</sub> = 5.0. Hai mẫu cho n<sub>1</sub> = 30, x̄<sub>1</sub> = 72.4 và n<sub>2</sub> = 40, x̄<sub>2</sub> = 70.1. Tính z<sub>0</sub> cho kiểm định H<sub>0</sub>: μ<sub>1</sub> = μ<sub>2</sub>.<br>
A. 1.51 &nbsp;|&nbsp; <strong>B. 2.14</strong> &nbsp;|&nbsp; C. 4.53 &nbsp;|&nbsp; D. −2.14<br>
<em>Lời giải:</em> SE = √(16/30 + 25/40) = √1.1583 = 1.0763 → z<sub>0</sub> = 2.3/1.0763 = <strong>2.14</strong> (chính xác 2.1370). <em>Vì sao nhiễu hấp dẫn:</em> A cộng thẳng σ/√n; C quên bình phương σ; D đảo ngược Nhóm 1 ↔ Nhóm 2.</li>
<li><strong>(Độ lệch chuẩn gộp s<sub>p</sub>)</strong> Hai mẫu từ hai tổng thể chuẩn có phương sai bằng nhau cho n<sub>1</sub> = 16, s<sub>1</sub> = 2.4 và n<sub>2</sub> = 20, s<sub>2</sub> = 3.0. Tính độ lệch chuẩn gộp s<sub>p</sub>.<br>
A. 7.571 &nbsp;|&nbsp; B. 2.700 &nbsp;|&nbsp; <strong>C. 2.751</strong> &nbsp;|&nbsp; D. 2.725<br>
<em>Lời giải:</em> s<sub>p</sub>² = (15 × 5.76 + 19 × 9.00)/34 = 257.4/34 = 7.5706 → s<sub>p</sub> = √7.5706 = <strong>2.751</strong>. <em>Vì sao nhiễu hấp dẫn:</em> A là s<sub>p</sub>² (quên lấy căn — bẫy số 1 ở FE!); B là trung bình cộng ngây thơ (2.4 + 3.0)/2.</li>
<li><strong>(Độ rộng KTC 95% t gộp)</strong> Dùng số liệu Câu 2 (s<sub>p</sub> = 2.751, n<sub>1</sub> = 16, n<sub>2</sub> = 20, df = 34, t<sub>0.025,34</sub> = 2.032), tính <strong>độ rộng</strong> (width) của KTC 95% cho μ<sub>1</sub> − μ<sub>2</sub>.<br>
A. 1.875 &nbsp;|&nbsp; B. 3.618 &nbsp;|&nbsp; <strong>C. 3.751</strong> &nbsp;|&nbsp; D. 4.064<br>
<em>Lời giải:</em> SE = 2.7515 × √(1/16 + 1/20) = 0.9229 → W = 2 × 2.032 × 0.9229 = <strong>3.751</strong>. <em>Vì sao nhiễu hấp dẫn:</em> A là nửa độ rộng E (quên nhân 2); B dùng nhầm z = 1.96 thay vì t<sub>0.025,34</sub>.</li>
<li><strong>(Thống kê z<sub>0</sub> hai tỷ lệ)</strong> Kiểm định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> vs H<sub>1</sub>: p<sub>1</sub> ≠ p<sub>2</sub> với n<sub>1</sub> = 400, X<sub>1</sub> = 180 và n<sub>2</sub> = 400, X<sub>2</sub> = 140. Tính z<sub>0</sub>.<br>
<strong>A. 2.89</strong> &nbsp;|&nbsp; B. 2.90 &nbsp;|&nbsp; C. −2.89 &nbsp;|&nbsp; D. 2.04<br>
<em>Lời giải:</em> p̂<sub>1</sub> = 0.45, p̂<sub>2</sub> = 0.35, p̂ = 320/800 = 0.40 → SE<sub>pooled</sub> = √(0.4 × 0.6 × (2/400)) = 0.03464 → z<sub>0</sub> = 0.10/0.03464 = <strong>2.89</strong> (chính xác 2.8868). <em>Vì sao nhiễu hấp dẫn:</em> B dùng nhầm SE không gộp; C đảo thứ tự trừ.</li>
<li><strong>(KTC 90% hai tỷ lệ)</strong> Từ n<sub>1</sub> = 500, X<sub>1</sub> = 120 và n<sub>2</sub> = 500, X<sub>2</sub> = 95, lập KTC 90% cho p<sub>1</sub> − p<sub>2</sub>. Cho z<sub>0.05</sub> = 1.645, z<sub>0.025</sub> = 1.96.<br>
A. (−0.0008, 0.1008) &nbsp;|&nbsp; <strong>B. (0.0073, 0.0927)</strong> &nbsp;|&nbsp; C. (0.0241, 0.0759) &nbsp;|&nbsp; D. (−0.0927, −0.0073)<br>
<em>Lời giải:</em> p̂<sub>1</sub> = 0.24, p̂<sub>2</sub> = 0.19, hiệu = 0.05; SE<sub>unpooled</sub> = √(0.24×0.76/500 + 0.19×0.81/500) = 0.02593 → 0.05 ± 1.645 × 0.02593 = <strong>(0.0073, 0.0927)</strong>. <em>Vì sao nhiễu hấp dẫn:</em> A bấm nhầm z<sub>0.025</sub> = 1.96 (mức 95% thay vì 90%); D lấy ngược p̂<sub>2</sub> − p̂<sub>1</sub>.</li>
</ol>
<pre><code class="language-python">import math
from tk import *

# Kiem dap an + phuong an nhieu cho 5 cau trac nghiem muc Goc thi (so hoan toan moi)
x1, n1, sg1 = 72.4, 30, 4.0
x2, n2, sg2 = 70.1, 40, 5.0
se1 = math.sqrt(sg1**2 / n1 + sg2**2 / n2)
z1 = (x1 - x2) / se1
z1_add_sg = (x1 - x2) / (sg1 / math.sqrt(n1) + sg2 / math.sqrt(n2))
z1_no_sq = (x1 - x2) / math.sqrt(sg1 / n1 + sg2 / n2)
print("Cau 1: z0 =", round(z1, 2), "(chinh xac:", round(z1, 4), ") | nhieu cong sigma:", round(z1_add_sg, 2), "| nhieu quen binh phuong:", round(z1_no_sq, 2))

m1, s1 = 16, 2.4
m2, s2 = 20, 3.0
sp2 = ((m1 - 1) * s1**2 + (m2 - 1) * s2**2) / (m1 + m2 - 2)
sp = math.sqrt(sp2)
sp_naive = (s1 + s2) / 2
print("Cau 2: sp =", round(sp, 3), "| nhieu quen can (sp^2):", round(sp2, 3), "| nhieu trung binh cong:", round(sp_naive, 3))

t_c3 = 2.032
se3 = sp * math.sqrt(1 / m1 + 1 / m2)
w3 = 2 * t_c3 * se3
half3 = t_c3 * se3
w3_z = 2 * 1.96 * se3
print("Cau 3: W =", round(w3, 3), "(Python t=2.0322:", round(2 * t_ppf(0.975, 34) * se3, 3), ") | nhieu quen x2:", round(half3, 3), "| nhieu dung z=1.96:", round(w3_z, 3))

c1, N1 = 180, 400
c2, N2 = 140, 400
p1, p2 = c1 / N1, c2 / N2
pp = (c1 + c2) / (N1 + N2)
z4 = (p1 - p2) / math.sqrt(pp * (1 - pp) * (1 / N1 + 1 / N2))
z4_unp = (p1 - p2) / math.sqrt(p1 * (1 - p1) / N1 + p2 * (1 - p2) / N2)
print("Cau 4: z0 (gop) =", round(z4, 2), "(chinh xac:", round(z4, 4), ") | nhieu khong gop:", round(z4_unp, 2))

d1, K1 = 120, 500
d2, K2 = 95, 500
q1, q2 = d1 / K1, d2 / K2
se5 = math.sqrt(q1 * (1 - q1) / K1 + q2 * (1 - q2) / K2)
lo5, hi5 = (q1 - q2) - 1.645 * se5, (q1 - q2) + 1.645 * se5
lo5_95, hi5_95 = (q1 - q2) - 1.96 * se5, (q1 - q2) + 1.96 * se5
print("Cau 5: KTC 90% (z=1.645): (", round(lo5, 4), ",", round(hi5, 4), ") | nhieu dung z=1.96: (", round(lo5_95, 4), ",", round(hi5_95, 4), ")")</code></pre>
<div class="out">Cau 1: z0 = 2.14 (chinh xac: 2.137 ) | nhieu cong sigma: 1.51 | nhieu quen binh phuong: 4.53
Cau 2: sp = 2.751 | nhieu quen can (sp^2): 7.571 | nhieu trung binh cong: 2.7
Cau 3: W = 3.751 (Python t=2.0322: 3.751 ) | nhieu quen x2: 1.875 | nhieu dung z=1.96: 3.618
Cau 4: z0 (gop) = 2.89 (chinh xac: 2.8868 ) | nhieu khong gop: 2.9
Cau 5: KTC 90% (z=1.645): ( 0.0073 , 0.0927 ) | nhieu dung z=1.96: ( -0.0008 , 0.1008 )</div>
<p><strong>Mẹo tự kiểm nhanh trong phòng thi:</strong> (1) s<sub>p</sub> BẮT BUỘC nằm giữa min(s<sub>1</sub>, s<sub>2</sub>) và max(s<sub>1</sub>, s<sub>2</sub>); (2) p̂ gộp BẮT BUỘC nằm giữa p̂<sub>1</sub> và p̂<sub>2</sub>; (3) bậc tự do Welch ν BẮT BUỘC nằm trong [min(n<sub>1</sub> − 1, n<sub>2</sub> − 1), n<sub>1</sub> + n<sub>2</sub> − 2]; (4) gặp chữ "width" là kiểm ngay đã nhân đôi E chưa.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đội sản phẩm tung trang tìm kiếm mới trên cuongthai.com (số giả định), kỹ sư không bao giờ chỉ nhìn một con số. Họ truy vấn số đếm và tổng từ PostgreSQL (hoặc Excel / Python), chạy <strong>kiểm định z hai tỷ lệ + KTC 95%</strong> trên <em>chỉ số chính</em> (primary metric — tỷ lệ click vào kết quả: 1,140/10,000 vs 1,245/10,000), ĐỒNG THỜI chạy <strong>t Welch</strong> (mặc định ngoài thực tế — không bao giờ liều giả định phương sai bằng nhau!) trên <em>chỉ số hàng rào</em> (guardrail metric — độ trễ API: 84.2 ms vs 88.6 ms). Muốn học sâu về thiết kế A/B test, chỉ số hàng rào và bẫy nhìn trộm, xem tiếp <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">Statistics &amp; Data Science — bài 8.2</a> và <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-3-bay-ab">bài 8.3</a>.</p>
<pre><code class="language-python">import math
from tk import *

# O cong ty: A/B test trang tim kiem cuongthai.com (SO GIA DINH)
xA, nA = 1140, 10000
xB, nB = 1245, 10000
pA, pB = xA / nA, xB / nB
pp = (xA + xB) / (nA + nB)
se_p = math.sqrt(pp * (1 - pp) * (1 / nA + 1 / nB))
z0 = (pB - pA) / se_p
pval_prop = 2 * (1 - z_cdf(abs(z0)))
se_u = math.sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB)
z95 = z_ppf(0.975)
ci_prop = (pB - pA - z95 * se_u, pB - pA + z95 * se_u)

print("=== 1) Chi so chinh: ty le click (B - A) ===")
print("pA =", round(pA, 4), " pB =", round(pB, 4), " chenh lech =", round(pB - pA, 4), "(+1.05 diem %)")
print("z0 =", round(z0, 4), " P(2p) =", round(pval_prop, 4))
print("KTC 95% (khong gop): (", round(ci_prop[0], 4), ",", round(ci_prop[1], 4), ")")

mA, meanA, sdA = 400, 84.2, 22.5
mB, meanB, sdB = 400, 88.6, 31.0
A = sdA**2 / mA
B = sdB**2 / mB
se_w = math.sqrt(A + B)
t0 = (meanB - meanA) / se_w
nu = (A + B)**2 / (A**2 / (mA - 1) + B**2 / (mB - 1))
df_w = math.floor(nu)
pval_lat = 2 * (1 - t_cdf(abs(t0), df_w))
t95 = t_ppf(0.975, df_w)
ci_lat = (meanB - meanA - t95 * se_w, meanB - meanA + t95 * se_w)

print("=== 2) Chi so hang rao: do tre API (B - A, Welch t) ===")
print("meanB - meanA =", round(meanB - meanA, 2), "ms  SE_W =", round(se_w, 4), " t0* =", round(t0, 4), " df =", df_w)
print("P(2p) =", round(pval_lat, 4), " KTC 95%: (", round(ci_lat[0], 2), ",", round(ci_lat[1], 2), ") ms")
print("Quyet dinh: Click tang co y nghia (+1.05 pp), do tre tang +4.4 ms (&lt; nguong hang rao 15 ms) -&gt; DUOC bat dan.")</code></pre>
<div class="out">=== 1) Chi so chinh: ty le click (B - A) ===
pA = 0.114  pB = 0.1245  chenh lech = 0.0105 (+1.05 diem %)
z0 = 2.291  P(2p) = 0.022
KTC 95% (khong gop): ( 0.0015 , 0.0195 )
=== 2) Chi so hang rao: do tre API (B - A, Welch t) ===
meanB - meanA = 4.4 ms  SE_W = 1.9152  t0* = 2.2974  df = 728
P(2p) = 0.0219  KTC 95%: ( 0.64 , 8.16 ) ms
Quyet dinh: Click tang co y nghia (+1.05 pp), do tre tang +4.4 ms (&lt; nguong hang rao 15 ms) -&gt; DUOC bat dan.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>"Vì sao ngoài thực tế người ta mặc định dùng t Welch thay vì t gộp?"</strong> — <em>Trả lời ngắn:</em> Khi hai phương sai thật sự bằng nhau, t Welch hầu như không mất lực; nhưng khi phương sai khác nhau và cỡ mẫu lệch nhau, tỉ lệ sai lầm loại I của t gộp có thể vọt quá 20% hoặc tụt sát 0% (như ta vừa mô phỏng), còn Welch giữ ổn định quanh 5% mà không cần chạy bước kiểm định phụ kiểm phương sai.</li>
<li><strong>"Vì sao kiểm định hai tỷ lệ dùng p̂ gộp, còn khoảng tin cậy lại dùng p̂<sub>1</sub>, p̂<sub>2</sub> riêng?"</strong> — <em>Trả lời ngắn:</em> Kiểm định tính độ biến động <em>dưới giả định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub> đang đúng</em>, nên gộp (X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>) là ước lượng tốt nhất cho tỷ lệ chung đó. Khoảng tin cậy KHÔNG giả định p<sub>1</sub> = p<sub>2</sub>; nếu gộp vào KTC thì độ phủ 95% sẽ sập khi p<sub>1</sub> ≠ p<sub>2</sub>.</li>
<li><strong>"A/B test trên 200,000 người dùng cho P = 0.002 với mức tăng chuyển đổi +0.1%. Có nên deploy ngay không?"</strong> — <em>Trả lời ngắn:</em> Không vội. P = 0.002 chỉ nói mức tăng khó có thể bằng 0 (ý nghĩa thống kê) vì n quá lớn nên SE siêu nhỏ. Phải nhìn KTC 95%, chỉ số hàng rào (độ trễ, lỗi 5xx) và chi phí kỹ thuật để đánh giá ý nghĩa thực tế trước khi bật.</li>
</ol>

<h3>★ Nâng cao / ngoài giáo trình (không thi)</h3>
<ul>
<li><strong>Kiểm định F cho hai phương sai (Montgomery 10.5 — ngoài FLM):</strong> Kiểm định H<sub>0</sub>: σ<sub>1</sub>² = σ<sub>2</sub>² bằng tỷ số F<sub>0</sub> = s<sub>1</sub>²/s<sub>2</sub>², nhưng rất nhạy nếu dữ liệu không chuẩn; thống kê hiện đại khuyến nghị bỏ qua bước kiểm định tiền đề hai tầng và dùng thẳng t Welch.</li>
<li><strong>Kiểm định phi tham số &amp; tái lấy mẫu:</strong> Khi hai mẫu nhỏ và lệch mạnh, kiểm định hạng Mann–Whitney U hoặc kiểm định hoán vị (mục Thử thách thêm ở trên) không cần giả định chuẩn — xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-5-3-cac-kiem-dinh">Statistics &amp; Data Science — bài 5.3</a>.</li>
<li><strong>Giảm phương sai trong A/B test (CUPED):</strong> Dùng hành vi người dùng trước thí nghiệm (cùng trực giác đã giúp t mẫu cặp giảm SE 27 lần ở Bài 6!) để thu hẹp SE mà không cần đợi thêm người dùng — xem <a href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-4-nang-cao">Statistics &amp; Data Science — bài 8.4</a>.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li><strong>Biết σ:</strong> Hai nhóm độc lập cho n<sub>1</sub> = 25, x̄<sub>1</sub> = 54.0, σ<sub>1</sub> = 5.0 và n<sub>2</sub> = 36, x̄<sub>2</sub> = 50.5, σ<sub>2</sub> = 6.0. Tính tay SE, z<sub>0</sub>, kết luận kiểm định hai phía ở α = 0.05 (z<sub>0.025</sub> = 1.96) và độ rộng W của KTC 95%.</li>
<li><strong>t gộp:</strong> Hai nhóm độc lập (giả sử phương sai bằng nhau) cho n<sub>1</sub> = 12, x̄<sub>1</sub> = 31.0, s<sub>1</sub> = 4.0 và n<sub>2</sub> = 14, x̄<sub>2</sub> = 27.5, s<sub>2</sub> = 5.0. Tính tay df, s<sub>p</sub>, SE, t<sub>0</sub> và kiểm định H<sub>1</sub>: μ<sub>1</sub> &gt; μ<sub>2</sub> ở α = 0.05 (t<sub>0.05,24</sub> = 1.711).</li>
<li><strong>Hai tỷ lệ:</strong> Nhóm 1 có 36 thành công trên 300; Nhóm 2 có 21 trên 300. Tính tay p̂ gộp, z<sub>0</sub> (hai phía α = 0.05) và KTC 95% không gộp cho p<sub>1</sub> − p<sub>2</sub>.</li>
<li>Chạy chương trình Python dưới đây để đối chiếu từng chữ số.</li>
</ol><p><strong>Đạt khi:</strong> bài tính tay khớp (1) SE = 1.4142, z<sub>0</sub> = 2.4749 (bác bỏ, P = 0.0133), W<sub>95</sub> = 5.5437; (2) df = 24, s<sub>p</sub> = 4.5689, t<sub>0</sub> = 1.9473 &gt; 1.711 (bác bỏ, P = 0.0316); (3) p̂ = 0.0950, z<sub>0</sub> = 2.0885 (bác bỏ, P = 0.0368), KTC 95% = (0.0032, 0.0968).</p></div>
<pre><code class="language-python">import math
from tk import *

# Thuc hanh (15-20 phut): 3 bai nhanh tren giay roi kiem lai bang Python
se1 = math.sqrt(5.0**2 / 25 + 6.0**2 / 36)
z0_1 = (54.0 - 50.5) / se1
w1_tab = 2 * 1.96 * se1
print("1) SE =", round(se1, 4), " z0 =", round(z0_1, 4), " P(2p) =", round(2 * (1 - z_cdf(abs(z0_1))), 4), " W95 (bang) =", round(w1_tab, 4))

df2 = 12 + 14 - 2
sp2 = (11 * 4.0**2 + 13 * 5.0**2) / df2
sp = math.sqrt(sp2)
se2 = sp * math.sqrt(1 / 12 + 1 / 14)
t0_2 = (31.0 - 27.5) / se2
print("2) df =", df2, " sp =", round(sp, 4), " SE =", round(se2, 4), " t0 =", round(t0_2, 4), " t_0.05,24 =", round(t_ppf(0.95, df2), 3), " P(phai) =", round(1 - t_cdf(t0_2, df2), 4))

p1, p2 = 36 / 300, 21 / 300
pp = 57 / 600
se_p = math.sqrt(pp * (1 - pp) * (1 / 300 + 1 / 300))
z0_3 = (p1 - p2) / se_p
se_u = math.sqrt(p1 * (1 - p1) / 300 + p2 * (1 - p2) / 300)
lo3, hi3 = (p1 - p2) - 1.96 * se_u, (p1 - p2) + 1.96 * se_u
print("3) p_pool =", round(pp, 4), " z0 =", round(z0_3, 4), " P(2p) =", round(2 * (1 - z_cdf(abs(z0_3))), 4))
print("   KTC 95% (bang z=1.96): (", round(lo3, 4), ",", round(hi3, 4), ")")</code></pre>
<div class="out">1) SE = 1.4142  z0 = 2.4749  P(2p) = 0.0133  W95 (bang) = 5.5437
2) df = 24  sp = 4.5689  SE = 1.7974  t0 = 1.9473  t_0.05,24 = 1.711  P(phai) = 0.0316
3) p_pool = 0.095  z0 = 2.0885  P(2p) = 0.0368
   KTC 95% (bang z=1.96): ( 0.0032 , 0.0968 )</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">independent samples (hai mẫu độc lập)</span><span class="v">hai nhóm rút tách biệt, không có sự ghép nối từng đối tượng giữa hai mẫu.</span></div>
<div class="kv"><span class="k">paired samples (mẫu cặp)</span><span class="v">cùng đối tượng đo hai lần (trước/sau); tính trên cột hiệu d<sub>i</sub> với df = n − 1.</span></div>
<div class="kv"><span class="k">pooled variance s<sub>p</sub>² (phương sai gộp)</span><span class="v">trung bình có trọng số bậc tự do của s<sub>1</sub>² và s<sub>2</sub>² khi giả sử σ<sub>1</sub>² = σ<sub>2</sub>²; lấy căn mới ra s<sub>p</sub>.</span></div>
<div class="kv"><span class="k">Welch–Satterthwaite df ⌊ν⌋ (bậc tự do Welch)</span><span class="v">bậc tự do hiệu dụng khi σ<sub>1</sub>² ≠ σ<sub>2</sub>², làm tròn XUỐNG số nguyên theo Montgomery.</span></div>
<div class="kv"><span class="k">pooled proportion p̂ (tỷ lệ gộp)</span><span class="v">(X<sub>1</sub> + X<sub>2</sub>)/(n<sub>1</sub> + n<sub>2</sub>), CHỈ dùng khi kiểm định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, không dùng cho KTC.</span></div>
<div class="kv"><span class="k">unpooled SE (sai số chuẩn không gộp)</span><span class="v">√(p̂<sub>1</sub>(1 − p̂<sub>1</sub>)/n<sub>1</sub> + p̂<sub>2</sub>(1 − p̂<sub>2</sub>)/n<sub>2</sub>), dùng để lập KTC cho p<sub>1</sub> − p<sub>2</sub>.</span></div>
<div class="kv"><span class="k">confidence interval width W (độ rộng KTC)</span><span class="v">toàn bộ chiều dài cận trên − cận dưới = 2 × biên sai số E.</span></div>
<div class="kv"><span class="k">practical vs statistical significance (ý nghĩa thực tế vs thống kê)</span><span class="v">P ≤ α chỉ nói hiệu khó bằng 0; ý nghĩa thực tế xét độ lớn trong KTC có đáng hành động không.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mở đầu mọi bài chương 9 bằng 3 câu hỏi: <strong>độc lập hay mẫu cặp?</strong> → <strong>hai trung bình hay hai tỷ lệ?</strong> → khoá chặt thứ tự Nhóm 1 − Nhóm 2 trước khi bấm máy.</li>
<li>Hai trung bình độc lập: biết σ → z (10.1); chưa biết σ và giả sử phương sai bằng nhau → t gộp với s<sub>p</sub>, df = n<sub>1</sub> + n<sub>2</sub> − 2 (10.2 TH1); phương sai khác nhau → t Welch với df = ⌊ν⌋ làm tròn xuống (10.2 TH2).</li>
<li>Phương sai của hiệu hai trung bình độc lập LUÔN CỘNG: không bao giờ trừ phương sai và không bao giờ cộng thẳng σ<sub>1</sub> + σ<sub>2</sub>.</li>
<li>Hai tỷ lệ (10.6): dùng <strong>p̂ gộp</strong> khi kiểm định H<sub>0</sub>: p<sub>1</sub> = p<sub>2</sub>, và dùng <strong>p̂<sub>1</sub>, p̂<sub>2</sub> không gộp</strong> khi lập KTC cho p<sub>1</sub> − p<sub>2</sub>.</li>
<li>Mô phỏng Monte Carlo đã chứng minh hai sự thật sống còn: t gộp hỏng nặng khi phương sai khác nhau kèm cỡ mẫu lệch trong khi Welch giữ α ≈ 0.05, và gộp nhầm vào KTC hai tỷ lệ làm sập độ phủ 95%.</li>
<li>Sẵn sàng kiểm tốc độ phòng thi? Chuyển sang <a href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-8-quiz">bài 9.8 — Kiểm tra chương 9 (8 câu)</a>.</li>
</ul>
<a class="link-card" href="https://docs.python.org/3/library/statistics.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐍</span>
  <span class="lc-body"><span class="lc-title">Python statistics — tài liệu chính thức</span><span class="lc-sub">NormalDist, mean, stdev, pstdev: các hàm thư viện chuẩn dùng để kiểm lại mọi bài trong lab.</span></span>
</a>
<a class="link-card" href="https://www.itl.nist.gov/div898/handbook/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST/SEMATECH e-Handbook of Statistical Methods</span><span class="lc-sub">Cẩm nang kỹ thuật chính thống về kiểm định t hai mẫu, bậc tự do Welch và suy luận tỷ lệ.</span></span>
</a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Student%27s_t-distribution" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Student's t-distribution — Wikipedia</span><span class="lc-sub">Bối cảnh lịch sử Gosset (1908), bậc tự do và kiểm định t hai mẫu bằng tiếng Anh để quen từ vựng đề thi.</span></span>
</a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — bài 8.2: thiết kế thí nghiệm A/B</span><span class="lc-sub">Học sâu hơn về thí nghiệm hai mẫu ngoài đời: chỉ số chính, chỉ số hàng rào và đơn vị ngẫu nhiên hoá.</span></span>
</a>
<a class="link-card" href="/exam?course=MAS291">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Luyện đề PT3 và FE thật — tập trung nhóm câu hai trung bình và hai tỷ lệ (thường là câu 44–46 ở FE).</span></span>
</a>
</div>
`,
    },
    {
      title: "9.8 — Chapter 9 quiz|||9.8 — Kiểm tra Chương 9",
      slug: "mas291-d9-8-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu kiểm tra Chương 9: kiểm định và khoảng tin cậy hai trung bình (z, t gộp, t Welch), phân biệt mẫu cặp, hai tỷ lệ (gộp vs không gộp) và ý nghĩa thống kê vs thực tế.",
      content: `
<div class="ml-en">
<span class="eyebrow">MAS291 · Chapter 9 · Lesson 9.8 · Quiz — Montgomery Ch10: inference for two samples (FLM sessions 47–50)</span>
<h2>Eight questions that show whether two-sample inference really stuck</h2>
<p class="lead">Questions 1–2 follow lesson 9.4 (two means with known variances σ₁², σ₂²), questions 3–4 follow lesson 9.5 (pooled t and Welch t when variances are unknown), question 5 tests the boundary between lesson 9.5 (independent samples) and lesson 9.3 (paired t), and questions 6–8 follow lesson 9.6 (two proportions: pooled test, unpooled CI, and statistical versus practical significance). Work every calculation on paper first, then choose an option.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I always ADD variance terms in the standard error of a difference — √(σ₁²/n₁ + σ₂²/n₂) — and I never subtract variances or add individual standard errors σ₁/√n₁ + σ₂/√n₂.</li>
<li>I can handle non-zero null differences Δ₀ ≠ 0 ("exceeds by more than 10") in z₀ = (x̄₁ − x̄₂ − Δ₀) / √(σ₁²/n₁ + σ₂²/n₂), and check whether 0 falls inside a two-sided confidence interval for μ₁ − μ₂.</li>
<li>I can compute the pooled variance s<sub>p</sub>², take its square root s<sub>p</sub>, use df = n₁ + n₂ − 2, and compute t₀ = (x̄₁ − x̄₂ − Δ₀) / [s<sub>p</sub>√(1/n₁ + 1/n₂)] when the problem says "assume equal variances".</li>
<li>I can run Welch's t-test when σ₁² ≠ σ₂² using SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂) and round the Welch–Satterthwaite degrees of freedom ν DOWN to the integer ⌊ν⌋ per Montgomery's convention.</li>
<li>I can spot paired ("before and after", "same subjects/queries") versus independent two-sample designs so I use df = n − 1 on the n pair differences instead of df = n₁ + n₂ − 2.</li>
<li>I keep the two proportion formulas strictly separated: use the POOLED proportion p̂ = (X₁ + X₂)/(n₁ + n₂) for testing H₀: p₁ = p₂, use the UNPOOLED SE for a confidence interval on p₁ − p₂, and distinguish statistical significance from practical significance.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — the three most-missed mistakes in Chapter 9: mixing up pooled versus unpooled SE for two proportions (questions 6–7), adding standard errors instead of variances (questions 1–2), and rounding Welch's ν UP instead of DOWN (question 4).</strong> Remember the rule behind every formula: a hypothesis test assumes H₀ is true, so testing p₁ = p₂ pools the counts into one p̂; a confidence interval makes no such assumption, so it keeps p̂₁ and p̂₂ separate. Likewise, for two means with unknown unequal variances, Montgomery always truncates ν to ⌊ν⌋ — rounding 15.89 up to 16 is the #1 exam distractor.</p></div>
<h3>The chapter in one line</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.4</span><span class="lz-t">Two means, known σ</span><span class="lz-d">z₀ = (x̄₁ − x̄₂ − Δ₀)/√(σ₁²/n₁ + σ₂²/n₂); CI uses z<sub>α/2</sub>; check if 0 lies inside.</span></div>
<div class="lz-step"><span class="lz-k">9.5 · Case 1</span><span class="lz-t">Pooled t (σ₁² = σ₂²)</span><span class="lz-d">Weighted s<sub>p</sub>² with df = n₁ + n₂ − 2; take √(s<sub>p</sub>²) before multiplying by √(1/n₁ + 1/n₂).</span></div>
<div class="lz-step"><span class="lz-k">9.5 · Case 2</span><span class="lz-t">Welch t vs 9.3 paired</span><span class="lz-d">SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂) with df = ⌊ν⌋; if measured before/after on same items, switch to paired t (df = n − 1).</span></div>
<div class="lz-step"><span class="lz-k">9.6</span><span class="lz-t">Two proportions</span><span class="lz-d">Test H₀: p₁ = p₂ uses pooled p̂; CI for p₁ − p₂ uses unpooled SE; check practical lift with the CI.</span></div>
<div class="lz-step"><span class="lz-k">Next</span><span class="lz-t">Chapter 10 — Regression</span><span class="lz-d">Move from comparing two groups to modelling how Y depends linearly on X (Montgomery Ch11).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Questions 1–2</span><span class="lz-v">Lesson 9.4 (Montgomery 10.1) — one-sided z-test with Δ₀ ≠ 0; 95% CI for μ₁ − μ₂ and 0-containment duality.</span></div>
<div class="lz-layer"><span class="lz-k">Questions 3–4</span><span class="lz-v">Lesson 9.5 (Montgomery 10.2) — pooled s<sub>p</sub> and t₀ (n₁ ≠ n₂); Welch t₀* and floor degrees of freedom ⌊ν⌋.</span></div>
<div class="lz-layer"><span class="lz-k">Question 5</span><span class="lz-v">Lesson 9.5 vs Lesson 9.3 (Montgomery 10.4) — recognising paired before/after data (df = n − 1, not n₁ + n₂ − 2).</span></div>
<div class="lz-layer"><span class="lz-k">Questions 6–8</span><span class="lz-v">Lesson 9.6 (Montgomery 10.6) — pooled z₀ for H₀: p₁ = p₂; unpooled 90% CI; statistical vs practical significance.</span></div>
</div>
<h3>Keywords that tell you which method</h3>
<table><thead><tr><th>Keyword in the question</th><th>What it signals</th></tr></thead><tbody><tr><td>population standard deviations σ₁, σ₂ known</td><td>Two-sample z-test / z-CI (Lesson 9.4): SE = √(σ₁²/n₁ + σ₂²/n₂).</td></tr><tr><td>exceeds by more than Δ₀ / differs by at least Δ₀</td><td>Non-zero null difference Δ₀ ≠ 0: subtract Δ₀ in the numerator of z₀ or t₀.</td></tr><tr><td>normal, σ unknown, assume equal variances</td><td>Pooled t (Lesson 9.5 Case 1): s<sub>p</sub>², df = n₁ + n₂ − 2, SE = s<sub>p</sub>√(1/n₁ + 1/n₂).</td></tr><tr><td>normal, σ unknown, unequal variances</td><td>Welch t (Lesson 9.5 Case 2): SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂), df = ⌊ν⌋ rounded DOWN.</td></tr><tr><td>before and after / same subjects / matched pairs</td><td>Paired t-test (Lesson 9.3): form d<sub>i</sub> = x<sub>1i</sub> − x<sub>2i</sub>, one-sample t with df = n − 1.</td></tr><tr><td>test H₀: p₁ = p₂ / two defect rates or conversion rates</td><td>Two-proportion z-test (Lesson 9.6): POOLED p̂ = (X₁ + X₂)/(n₁ + n₂) in SE.</td></tr><tr><td>confidence interval for p₁ − p₂ (90%, 95%, 99%)</td><td>Two-proportion CI (Lesson 9.6): UNPOOLED SE = √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂); halve α.</td></tr><tr><td>very large n, tiny lift, small P-value</td><td>Distinguish statistical significance (P &lt; α) from practical significance (check the CI against the business threshold).</td></tr></tbody></table>
<p>Every calculation — both the right answers and the trap distractors — was verified with Python (see <code>01-quiz.py</code> in the lesson materials). Missed a question? Review the matching lesson in the flow above, or explore real-world A/B experiment design in the Statistics &amp; Data Science course below.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-7-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Lesson 9.7 — Chapter 9 exercises &amp; Project Milestone 8</span><span class="lc-sub">Full worked problems across 10.1, 10.2, 10.6 and paired vs independent data if the quiz exposed a weak spot.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Lesson 8.2: Designing A/B experiments</span><span class="lc-sub">Go deeper on how two-sample tests and guardrails work in production A/B testing.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Practice exams for MAS291</span><span class="lc-sub">More Progress Test 3 and Final Exam questions (two-sample items usually appear near the end of FE).</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">MAS291 · Chương 9 · Bài 9.8 · Kiểm tra — Montgomery Ch10: suy luận hai mẫu (FLM buổi 47–50)</span>
<h2>Tám câu cho thấy suy luận hai mẫu đã thật sự đọng lại chưa</h2>
<p class="lead">Câu 1–2 theo bài 9.4 (hai trung bình khi biết phương sai σ₁², σ₂²), câu 3–4 theo bài 9.5 (t gộp và t Welch khi chưa biết phương sai), câu 5 kiểm ranh giới giữa bài 9.5 (hai mẫu độc lập) với bài 9.3 (mẫu cặp — paired t), và câu 6–8 theo bài 9.6 (hai tỷ lệ: kiểm định gộp, khoảng tin cậy không gộp và ý nghĩa thống kê so với ý nghĩa thực tế). Hãy bấm máy tính tay từng câu trước rồi mới chọn phương án.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi luôn CỘNG hai số hạng phương sai trong sai số chuẩn (standard error) của hiệu — √(σ₁²/n₁ + σ₂²/n₂) (σ đọc là xích-ma) — và không bao giờ trừ phương sai hay cộng thẳng hai sai số chuẩn riêng σ₁/√n₁ + σ₂/√n₂.</li>
<li>Tôi xử lý được hiệu giả thuyết khác 0 là Δ₀ ≠ 0 (Δ₀ đọc là đen-ta-không, kiểu "hơn quá 10 đơn vị") trong z₀ = (x̄₁ − x̄₂ − Δ₀) / √(σ₁²/n₁ + σ₂²/n₂), và biết kiểm số 0 có nằm trong khoảng tin cậy hai phía cho μ₁ − μ₂ (μ đọc là muy) hay không.</li>
<li>Tôi tính được phương sai gộp (pooled variance) s<sub>p</sub>², nhớ lấy căn ra độ lệch chuẩn gộp s<sub>p</sub>, dùng bậc tự do (degrees of freedom) df = n₁ + n₂ − 2 và tính t₀ = (x̄₁ − x̄₂ − Δ₀) / [s<sub>p</sub>√(1/n₁ + 1/n₂)] khi đề ghi "assume equal variances" (giả sử phương sai bằng nhau).</li>
<li>Tôi làm được kiểm định t Welch khi σ₁² ≠ σ₂² với SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂) và nhớ làm tròn XUỐNG bậc tự do Welch–Satterthwaite ν (ν đọc là nuy) thành số nguyên ⌊ν⌋ đúng quy ước giáo trình Montgomery.</li>
<li>Tôi phân biệt được thiết kế mẫu cặp (paired: "trước và sau", "cùng đối tượng/truy vấn") với hai mẫu độc lập để dùng df = n − 1 trên n hiệu ghép cặp thay vì df = n₁ + n₂ − 2.</li>
<li>Tôi tách bạch hai công thức của hai tỷ lệ: kiểm định H₀: p₁ = p₂ dùng tỷ lệ gộp (pooled proportion) p̂ = (X₁ + X₂)/(n₁ + n₂) (p̂ đọc là pê-mũ), còn khoảng tin cậy (confidence interval) cho p₁ − p₂ dùng SE KHÔNG gộp; và tôi phân biệt được ý nghĩa thống kê (statistical significance) với ý nghĩa thực tế (practical significance).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ba lỗi mất điểm nhiều nhất Chương 9: dùng lẫn SE gộp và SE không gộp ở hai tỷ lệ (câu 6–7), cộng sai số chuẩn riêng thay vì cộng phương sai (câu 1–2), và làm tròn LÊN bậc tự do ν của Welch thay vì làm tròn XUỐNG (câu 4).</strong> Hãy nhớ quy tắc gốc đằng sau mọi công thức: kiểm định giả thuyết giả sử H₀ đúng nên khi kiểm định p₁ = p₂ ta gộp chung thành một p̂; còn khoảng tin cậy không giả định p₁ = p₂ nên giữ p̂₁, p̂₂ tách riêng. Tương tự, với t Welch chưa biết phương sai khác nhau, Montgomery luôn cắt phần thập phân thành ⌊ν⌋ — làm tròn 15.89 lên 16 chính là phương án nhiễu số 1 trong đề.</p></div>
<h3>Mạch chương 9 trong một dòng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.4</span><span class="lz-t">Hai trung bình, biết σ</span><span class="lz-d">z₀ = (x̄₁ − x̄₂ − Δ₀)/√(σ₁²/n₁ + σ₂²/n₂); KTC dùng z<sub>α/2</sub>; kiểm xem 0 có nằm trong khoảng.</span></div>
<div class="lz-step"><span class="lz-k">9.5 · TH 1</span><span class="lz-t">t gộp (σ₁² = σ₂²)</span><span class="lz-d">s<sub>p</sub>² có trọng số với df = n₁ + n₂ − 2; nhớ lấy √(s<sub>p</sub>²) trước khi nhân √(1/n₁ + 1/n₂).</span></div>
<div class="lz-step"><span class="lz-k">9.5 · TH 2</span><span class="lz-t">t Welch vs 9.3 mẫu cặp</span><span class="lz-d">SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂) với df = ⌊ν⌋; nếu đo trước/sau trên cùng đối tượng thì chuyển sang t mẫu cặp (df = n − 1).</span></div>
<div class="lz-step"><span class="lz-k">9.6</span><span class="lz-t">Hai tỷ lệ</span><span class="lz-d">Kiểm định H₀: p₁ = p₂ dùng p̂ gộp; KTC cho p₁ − p₂ dùng SE không gộp; xem KTC để đánh giá ý nghĩa thực tế.</span></div>
<div class="lz-step"><span class="lz-k">Tiếp</span><span class="lz-t">Chương 10 — Hồi quy</span><span class="lz-d">Chuyển từ so sánh hai nhóm sang mô hình hoá quan hệ tuyến tính giữa Y và X (Montgomery Ch11).</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1–2</span><span class="lz-v">Bài 9.4 (Montgomery 10.1) — kiểm định z một phía có Δ₀ ≠ 0; KTC 95% cho μ₁ − μ₂ và đối ngẫu chứa 0.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3–4</span><span class="lz-v">Bài 9.5 (Montgomery 10.2) — độ lệch chuẩn gộp s<sub>p</sub> và t₀ (n₁ ≠ n₂); t₀* Welch và bậc tự do làm tròn xuống ⌊ν⌋.</span></div>
<div class="lz-layer"><span class="lz-k">Câu 5</span><span class="lz-v">Bài 9.5 đối chiếu Bài 9.3 (Montgomery 10.4) — nhận ra dữ liệu ghép cặp trước/sau (df = n − 1, không phải n₁ + n₂ − 2).</span></div>
<div class="lz-layer"><span class="lz-k">Câu 6–8</span><span class="lz-v">Bài 9.6 (Montgomery 10.6) — tính z₀ gộp cho H₀: p₁ = p₂; KTC 90% không gộp; ý nghĩa thống kê vs thực tế.</span></div>
</div>
<h3>Từ khoá báo hiệu phương pháp</h3>
<table><thead><tr><th>Từ khoá trong đề</th><th>Báo hiệu</th></tr></thead><tbody><tr><td>population standard deviations σ₁, σ₂ known</td><td>đã biết độ lệch chuẩn tổng thể σ₁, σ₂: kiểm định / KTC z hai mẫu (Bài 9.4), SE = √(σ₁²/n₁ + σ₂²/n₂).</td></tr><tr><td>exceeds by more than Δ₀ / differs by at least Δ₀</td><td>vượt quá / hơn ít nhất Δ₀: hiệu giả thuyết khác 0 (Δ₀ ≠ 0), nhớ trừ Δ₀ ở tử số của z₀ hoặc t₀.</td></tr><tr><td>normal, σ unknown, assume equal variances</td><td>chuẩn, chưa biết σ, giả sử phương sai bằng nhau: t gộp (Bài 9.5 TH 1), s<sub>p</sub>², df = n₁ + n₂ − 2.</td></tr><tr><td>normal, σ unknown, unequal variances</td><td>chuẩn, chưa biết σ, phương sai không bằng nhau: t Welch (Bài 9.5 TH 2), SE<sub>W</sub> = √(s₁²/n₁ + s₂²/n₂), df = ⌊ν⌋ làm tròn XUỐNG.</td></tr><tr><td>before and after / same subjects / matched pairs</td><td>trước và sau / cùng đối tượng / ghép cặp: t mẫu cặp (Bài 9.3), lập d<sub>i</sub> = x<sub>1i</sub> − x<sub>2i</sub>, t một mẫu với df = n − 1.</td></tr><tr><td>test H₀: p₁ = p₂ / two defect rates or conversion rates</td><td>kiểm định H₀: p₁ = p₂ / hai tỷ lệ lỗi hay chuyển đổi: z hai tỷ lệ (Bài 9.6) dùng tỷ lệ GỘP p̂ = (X₁ + X₂)/(n₁ + n₂).</td></tr><tr><td>confidence interval for p₁ − p₂ (90%, 95%, 99%)</td><td>khoảng tin cậy cho p₁ − p₂: dùng SE KHÔNG gộp √(p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂); nhớ chia đôi α.</td></tr><tr><td>very large n, tiny lift, small P-value</td><td>cỡ mẫu rất lớn, mức tăng rất nhỏ, P-value nhỏ: tách bạch ý nghĩa thống kê (P &lt; α) với ý nghĩa thực tế (đối chiếu KTC với ngưỡng kinh doanh).</td></tr></tbody></table>
<p>Mọi phép tính — cả đáp án đúng lẫn các phương án nhiễu — đều đã được kiểm bằng Python (tệp <code>01-quiz.py</code> trong tài liệu bài). Sai câu nào hãy xem lại bài tương ứng trong mạch trên; muốn học sâu hơn cách thiết kế và vận hành A/B test khi đi làm, xem tiếp khoá Statistics &amp; Data Science bên dưới.</p>
<a class="link-card" href="/academy/courses/statistics-and-probability/learn?lessonSlug=mas291-d9-7-lab"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Bài 9.7 — Bài tập chương 9 &amp; Mốc dự án 8</span><span class="lc-sub">Bài luyện tổng hợp đủ 10.1, 10.2, 10.6 và phân biệt mẫu cặp có lời giải từng bước nếu quiz lộ chỗ yếu.</span></span></a>
<a class="link-card" href="/courses/statistics-data-science/learn?lessonSlug=stats-ds-8-2-thiet-ke"><span class="lc-ico">📊</span><span class="lc-body"><span class="lc-title">Statistics &amp; Data Science — Bài 8.2: Thiết kế thí nghiệm A/B</span><span class="lc-sub">Muốn học sâu: cách đặt giả thuyết, chia nhóm và dùng chỉ số hàng rào khi chạy A/B test thực tế.</span></span></a>
<a class="link-card" href="/exam?course=MAS291"><span class="lc-ico">📝</span><span class="lc-body"><span class="lc-title">Phòng thi MAS291</span><span class="lc-sub">Thêm câu Progress Test 3 và Final Exam kiểu đề thật (các câu hai mẫu thường nằm gần cuối đề FE).</span></span></a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "A backend team compares response times (ms) of two independent API versions with known population standard deviations. Old version (Group 1): n₁ = 36, x̄₁ = 149.2 ms, σ₁ = 18 ms. New version (Group 2): n₂ = 64, x̄₂ = 130.0 ms, σ₂ = 32 ms. To test whether the old version is slower by MORE than 10 ms (H₀: μ₁ − μ₂ = 10 versus H₁: μ₁ − μ₂ > 10), find z₀ and the P-value. Given Φ(1.84) = 0.9671, Φ(1.31) = 0.9049, and Φ(3.84) = 0.9999.|||Một nhóm backend so sánh thời gian phản hồi (ms) của hai phiên bản API độc lập khi đã biết độ lệch chuẩn tổng thể. Bản cũ (Nhóm 1): n₁ = 36, x̄₁ = 149.2 ms, σ₁ = 18 ms. Bản mới (Nhóm 2): n₂ = 64, x̄₂ = 130.0 ms, σ₂ = 32 ms. Để kiểm định xem bản cũ có chậm hơn bản mới HƠN 10 ms hay không (H₀: μ₁ − μ₂ = 10 đối với H₁: μ₁ − μ₂ > 10), hãy tìm thống kê kiểm định z₀ và P-value. Cho Φ(1.84) = 0.9671, Φ(1.31) = 0.9049 và Φ(3.84) = 0.9999.",
            "options": [
              "z₀ = 1.8400, P-value = 0.0658|||z₀ = 1.8400, P-value = 0.0658",
              "z₀ = 1.8400, P-value = 0.0329|||z₀ = 1.8400, P-value = 0.0329",
              "z₀ = 1.3143, P-value = 0.0951|||z₀ = 1.3143, P-value = 0.0951",
              "z₀ = 3.8400, P-value = 0.0001|||z₀ = 3.8400, P-value = 0.0001"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Under Montgomery 10.1, variances add: SE = √(σ₁²/n₁ + σ₂²/n₂) = √(324/36 + 1024/64) = √(9 + 16) = 5.0000. With Δ₀ = 10, z₀ = (149.2 − 130.0 − 10) / 5.0000 = 9.2 / 5 = 1.8400. Because H₁ is right-tailed (>), P-value = 1 − Φ(1.84) = 1 − 0.9671 = 0.0329. Option A wrongly doubles the P-value as if the test were two-sided; option C falls into the classic trap of adding individual standard errors (18/6 + 32/8 = 7 instead of √(9 + 16) = 5); option D forgets to subtract Δ₀ = 10 in the numerator.|||VI: Theo Montgomery 10.1, phương sai mới cộng được: SE = √(σ₁²/n₁ + σ₂²/n₂) = √(324/36 + 1024/64) = √(9 + 16) = 5.0000. Với Δ₀ = 10, z₀ = (149.2 − 130.0 − 10) / 5.0000 = 9.2 / 5 = 1.8400. Vì H₁ là kiểm định một phía phải (>), P-value = 1 − Φ(1.84) = 1 − 0.9671 = 0.0329. Phương án A nhân đôi P-value nhầm sang hai phía; phương án C mắc bẫy kinh điển là cộng hai sai số chuẩn riêng (18/6 + 32/8 = 7 thay vì √(9 + 16) = 5); phương án D quên trừ Δ₀ = 10 ở tử số."
          },
          {
            "question": "Two independent samples from normal steel-alloy populations have known tensile-strength standard deviations. Alloy 1: n₁ = 25, x̄₁ = 413.5 MPa, σ₁ = 6 MPa. Alloy 2: n₂ = 100, x̄₂ = 410.0 MPa, σ₂ = 16 MPa. Construct the two-sided 95% confidence interval for μ₁ − μ₂ and state the decision for testing H₀: μ₁ = μ₂ versus H₁: μ₁ ≠ μ₂ at α = 0.05. Given z0.025 = 1.960 and z0.05 = 1.645.|||Hai mẫu độc lập lấy từ hai tổng thể hợp kim thép phân phối chuẩn có độ lệch chuẩn độ bền kéo tổng thể đã biết. Hợp kim 1: n₁ = 25, x̄₁ = 413.5 MPa, σ₁ = 6 MPa. Hợp kim 2: n₂ = 100, x̄₂ = 410.0 MPa, σ₂ = 16 MPa. Lập khoảng tin cậy hai phía 95% cho μ₁ − μ₂ và cho biết kết luận kiểm định H₀: μ₁ = μ₂ đối với H₁: μ₁ ≠ μ₂ ở mức α = 0.05. Cho z0.025 = 1.960 và z0.05 = 1.645.",
            "options": [
              "(0.210, 6.790); reject H₀|||(0.210, 6.790); bác bỏ H₀ (reject H₀)",
              "(−1.988, 8.988); fail to reject H₀|||(−1.988, 8.988); không bác bỏ H₀ (fail to reject H₀)",
              "(1.426, 5.574); reject H₀|||(1.426, 5.574); bác bỏ H₀ (reject H₀)",
              "(−0.420, 7.420); fail to reject H₀|||(−0.420, 7.420); không bác bỏ H₀ (fail to reject H₀)"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Point estimate x̄₁ − x̄₂ = 413.5 − 410.0 = 3.500 and SE = √(36/25 + 256/100) = √(1.44 + 2.56) = √4 = 2.000. For a two-sided 95% CI, use z0.025 = 1.960: margin of error E = 1.960 × 2.000 = 3.920, giving 3.500 ± 3.920 = (−0.420, 7.420). Because 0 lies inside the interval, fail to reject H₀ at α = 0.05. Option A is the most tempting trap: using the one-sided z0.05 = 1.645 shrinks the interval to (0.210, 6.790), excludes 0, and flips the decision; option B adds individual SEs (1.2 + 1.6 = 2.8); option C subtracts variances (2.56 − 1.44) instead of adding them.|||VI: Ước lượng điểm x̄₁ − x̄₂ = 413.5 − 410.0 = 3.500 và SE = √(36/25 + 256/100) = √(1.44 + 2.56) = √4 = 2.000. Khoảng tin cậy hai phía 95% dùng z0.025 = 1.960: biên sai số E = 1.960 × 2.000 = 3.920, cho (−0.420, 7.420). Vì khoảng chứa 0 nên ở α = 0.05 ta không bác bỏ H₀. Phương án A là bẫy hấp dẫn nhất: dùng nhầm z0.05 = 1.645 (một phía) thu hẹp khoảng còn (0.210, 6.790), làm mất số 0 và đảo ngược kết luận; phương án B cộng sai số chuẩn riêng (1.2 + 1.6 = 2.8); phương án C trừ hai phương sai (2.56 − 1.44) thay vì cộng."
          },
          {
            "question": "Two independent random samples are drawn from normal populations with UNKNOWN but EQUAL variances (σ₁² = σ₂²). Sample 1: n₁ = 12, x̄₁ = 85.4, s₁ = 8.0. Sample 2: n₂ = 6, x̄₂ = 77.0, s₂ = 4.0. Find the pooled standard deviation sₚ and the test statistic t₀ for H₀: μ₁ = μ₂.|||Hai mẫu ngẫu nhiên độc lập được lấy từ hai tổng thể chuẩn có phương sai CHƯA BIẾT nhưng BẰNG NHAU (σ₁² = σ₂²). Mẫu 1: n₁ = 12, x̄₁ = 85.4, s₁ = 8.0. Mẫu 2: n₂ = 6, x̄₂ = 77.0, s₂ = 4.0. Tìm độ lệch chuẩn gộp (pooled standard deviation) sₚ và thống kê kiểm định t₀ cho H₀: μ₁ = μ₂.",
            "options": [
              "sₚ = 7.0000, t₀ = 2.4000|||sₚ = 7.0000, t₀ = 2.4000",
              "sₚ = 6.3246, t₀ = 2.6563|||sₚ = 6.3246, t₀ = 2.6563",
              "sₚ = 7.0000, t₀ = 2.9698|||sₚ = 7.0000, t₀ = 2.9698",
              "sₚ = 49.0000, t₀ = 0.3429|||sₚ = 49.0000, t₀ = 0.3429"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: Under Montgomery 10.2 Case 1, df = n₁ + n₂ − 2 = 12 + 6 − 2 = 16. The pooled variance is sₚ² = [(11)(8.0²) + (5)(4.0²)] / 16 = (704 + 80) / 16 = 784 / 16 = 49.0000, so sₚ = √49 = 7.0000. Then SEₚ = sₚ · √(1/12 + 1/6) = 7.0000 × √(1/4) = 3.5000, and t₀ = (85.4 − 77.0) / 3.5000 = 2.4000. Option B takes the unweighted average (64 + 16)/2 = 40 even though n₁ ≠ n₂; option C plugs Welch's SE = √(64/12 + 16/6) = 2.8284 into the denominator instead of SEₚ; option D forgets to take the square root of sₚ² = 49.|||VI: Theo Montgomery 10.2 Trường hợp 1, bậc tự do df = n₁ + n₂ − 2 = 12 + 6 − 2 = 16. Phương sai gộp sₚ² = [11·(8.0²) + 5·(4.0²)] / 16 = (704 + 80) / 16 = 784 / 16 = 49.0000, suy ra sₚ = √49 = 7.0000. Khi đó SEₚ = sₚ · √(1/12 + 1/6) = 7.0000 × √(1/4) = 3.5000 và t₀ = (85.4 − 77.0) / 3.5000 = 2.4000. Phương án B lấy trung bình cộng ngây thơ (64 + 16)/2 = 40 dù n₁ ≠ n₂; phương án C thay nhầm SE của Welch √(64/12 + 16/6) = 2.8284 vào mẫu số; phương án D quên lấy căn bậc hai của sₚ² = 49."
          },
          {
            "question": "Two independent samples from normal populations with UNEQUAL unknown variances (σ₁² ≠ σ₂²) give: Group 1 has n₁ = 25, x̄₁ = 62.0, s₁ = 5.0; Group 2 has n₂ = 15, x̄₂ = 51.0, s₂ = 15.0. Using Welch's t-test under Montgomery's convention (section 10.2 Case 2), find the test statistic t₀* for H₀: μ₁ = μ₂ and the integer degrees of freedom df.|||Hai mẫu độc lập từ hai tổng thể chuẩn có phương sai chưa biết và KHÔNG BẰNG NHAU (σ₁² ≠ σ₂²) cho kết quả: Nhóm 1 có n₁ = 25, x̄₁ = 62.0, s₁ = 5.0; Nhóm 2 có n₂ = 15, x̄₂ = 51.0, s₂ = 15.0. Dùng kiểm định t Welch theo quy ước giáo trình Montgomery (mục 10.2 Trường hợp 2), tìm thống kê kiểm định t₀* cho H₀: μ₁ = μ₂ và số bậc tự do nguyên df.",
            "options": [
              "t₀* = 2.7500, df = 16|||t₀* = 2.7500, df = 16",
              "t₀* = 2.7500, df = 38|||t₀* = 2.7500, df = 38",
              "t₀* = 2.7500, df = 15|||t₀* = 2.7500, df = 15",
              "t₀* = 3.3904, df = 38|||t₀* = 3.3904, df = 38"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: Let A = s₁²/n₁ = 25/25 = 1.0 and B = s₂²/n₂ = 225/15 = 15.0. Then SE_W = √(A + B) = √16 = 4.0000 and t₀* = (62.0 − 51.0) / 4.0000 = 2.7500. The Welch–Satterthwaite formula gives ν = (1 + 15)² / [1²/24 + 15²/14] = 256 / (0.0417 + 16.0714) = 15.8877. Under Montgomery's convention, non-integer ν is always rounded DOWN to the nearest integer: df = ⌊15.8877⌋ = 15. Option A is the most tempting trap: rounding 15.89 UP to 16; option B uses the pooled df = 25 + 15 − 2 = 38; option D runs the pooled t-test despite s₂ being three times s₁.|||VI: Đặt A = s₁²/n₁ = 25/25 = 1.0 và B = s₂²/n₂ = 225/15 = 15.0. Khi đó SE_W = √(A + B) = √16 = 4.0000 và t₀* = (62.0 − 51.0) / 4.0000 = 2.7500. Công thức Welch–Satterthwaite cho ν = (1 + 15)² / [1²/24 + 15²/14] = 256 / (0.0417 + 16.0714) = 15.8877. Theo quy ước Montgomery, nếu ν không nguyên thì luôn làm tròn XUỐNG số nguyên gần nhất: df = ⌊15.8877⌋ = 15. Phương án A là bẫy hấp dẫn nhất: làm tròn LÊN 15.89 thành 16; phương án B lấy nhầm bậc tự do gộp 25 + 15 − 2 = 38; phương án D chạy nhầm hoàn toàn sang t gộp dù s₂ gấp 3 lần s₁."
          },
          {
            "question": "A developer benchmarks the SAME 16 SQL queries on a database before and after adding a composite index. For each query i, the speedup difference dᵢ = Beforeᵢ − Afterᵢ is recorded, yielding d̄ = 9.0 ms and s_d = 12.0 ms (differences roughly normal). To test H₀: μ_D = 0 against H₁: μ_D > 0, which method, degrees of freedom df, and test statistic t₀ are correct?|||Một lập trình viên đo thời gian chạy của CÙNG 16 truy vấn SQL trên cơ sở dữ liệu trước và sau khi thêm chỉ mục ghép (composite index). Với mỗi truy vấn i, ghi hiệu thời gian dᵢ = Trướcᵢ − Sauᵢ, thu được d̄ = 9.0 ms và s_d = 12.0 ms (hiệu gần chuẩn). Để kiểm định H₀: μ_D = 0 đối với H₁: μ_D > 0, phương pháp, bậc tự do df và thống kê kiểm định t₀ nào ĐÚNG?",
            "options": [
              "Two-sample pooled t-test, df = 30, t₀ = 3.0000|||Kiểm định t hai mẫu độc lập (gộp), df = 30, t₀ = 3.0000",
              "Paired t-test, df = 15, t₀ = 3.0000|||Kiểm định t mẫu cặp (paired t-test), df = 15, t₀ = 3.0000",
              "Paired t-test, df = 16, t₀ = 3.0000|||Kiểm định t mẫu cặp (paired t-test), df = 16, t₀ = 3.0000",
              "Paired t-test, df = 15, t₀ = 4.2426|||Kiểm định t mẫu cặp (paired t-test), df = 15, t₀ = 4.2426"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: Measuring the same 16 queries before and after creates paired (dependent) observations, NOT two independent samples (Lesson 9.3 / Montgomery 10.4 vs Lesson 9.5 / Montgomery 10.2). Reducing to the n = 16 differences gives a one-sample t-test with df = n − 1 = 15, SE = s_d/√n = 12.0/√16 = 3.0000, and t₀ = 9.0/3.0000 = 3.0000. Option A wrongly treats the 16 pairs as two independent samples with df = 16 + 16 − 2 = 30 (and ignores pairing); option C uses df = n instead of n − 1; option D divides s_d by √32 (counting 32 measurements instead of 16 pairs).|||VI: Đo cùng 16 truy vấn trước và sau tạo ra dữ liệu ghép cặp phụ thuộc, KHÔNG phải hai mẫu độc lập (phân biệt bài 9.3 / Montgomery 10.4 với bài 9.5 / Montgomery 10.2). Rút về n = 16 hiệu số ta có kiểm định t một mẫu với df = n − 1 = 15, SE = s_d/√n = 12.0/√16 = 3.0000 và t₀ = 9.0/3.0000 = 3.0000. Phương án A coi nhầm 16 cặp thành hai nhóm độc lập với df = 16 + 16 − 2 = 30; phương án C lấy df = n thay vì n − 1; phương án D chia s_d cho √32 vì đếm nhầm 32 phép đo thay vì 16 cặp."
          },
          {
            "question": "A quality engineer compares defect rates between two independent production shifts. Shift 1: X₁ = 39 defective items out of n₁ = 150 (p̂₁ = 0.26). Shift 2: X₂ = 51 defective items out of n₂ = 300 (p̂₂ = 0.17). To test H₀: p₁ = p₂ against H₁: p₁ ≠ p₂ under Montgomery 10.6, find the pooled proportion p̂ and the test statistic z₀.|||Một kỹ sư chất lượng so sánh tỷ lệ phế phẩm giữa hai ca sản xuất độc lập. Ca 1: X₁ = 39 sản phẩm lỗi trong n₁ = 150 (p̂₁ = 0.26). Ca 2: X₂ = 51 sản phẩm lỗi trong n₂ = 300 (p̂₂ = 0.17). Để kiểm định H₀: p₁ = p₂ đối với H₁: p₁ ≠ p₂ theo Montgomery 10.6, tìm tỷ lệ gộp (pooled proportion) p̂ và thống kê kiểm định z₀.",
            "options": [
              "p̂ = 0.2150, z₀ = 2.1907|||p̂ = 0.2150, z₀ = 2.1907",
              "p̂ = 0.2000, z₀ = 2.1496|||p̂ = 0.2000, z₀ = 2.1496",
              "p̂ = 0.2000, z₀ = 4.7730|||p̂ = 0.2000, z₀ = 4.7730",
              "p̂ = 0.2000, z₀ = 2.2500|||p̂ = 0.2000, z₀ = 2.2500"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: Under H₀: p₁ = p₂, pool all counts: p̂ = (39 + 51) / (150 + 300) = 90 / 450 = 0.2000 (all four expected counts are ≥ 30 ≥ 5). Then SE_pooled = √[0.20·0.80·(1/150 + 1/300)] = √(0.16 × 0.01) = 0.0400, so z₀ = (0.26 − 0.17) / 0.0400 = 2.2500. Option B is the most tempting trap: it plugs the UNPOOLED confidence-interval SE = √(0.26·0.74/150 + 0.17·0.83/300) = 0.0419 into the test denominator; option A takes the naive average (0.26 + 0.17)/2 = 0.215 even though n₁ ≠ n₂; option C wrongly replaces (1/n₁ + 1/n₂) with 1/(n₁ + n₂).|||VI: Dưới H₀: p₁ = p₂, gộp toàn bộ số đếm: p̂ = (39 + 51) / (150 + 300) = 90 / 450 = 0.2000 (cả 4 số đếm kỳ vọng đều ≥ 30 ≥ 5). Khi đó SE_gộp = √[0.20·0.80·(1/150 + 1/300)] = √(0.16 × 0.01) = 0.0400, suy ra z₀ = (0.26 − 0.17) / 0.0400 = 2.2500. Phương án B là bẫy hấp dẫn nhất: thay nhầm sai số chuẩn KHÔNG gộp của khoảng tin cậy √(0.26·0.74/150 + 0.17·0.83/300) = 0.0419 vào mẫu số kiểm định; phương án A lấy trung bình cộng ngây thơ (0.26 + 0.17)/2 = 0.215 dù n₁ ≠ n₂; phương án C thay sai (1/n₁ + 1/n₂) bằng 1/(n₁ + n₂)."
          },
          {
            "question": "In two independent campus surveys on on-time lab submission, Campus 1 has X₁ = 90 out of n₁ = 100 (p̂₁ = 0.90) and Campus 2 has X₂ = 60 out of n₂ = 150 (p̂₂ = 0.40). Construct a two-sided 90% confidence interval for p₁ − p₂. Given z0.05 = 1.645, z0.10 = 1.282, and z0.025 = 1.960.|||Trong hai khảo sát độc lập ở hai cơ sở về tỷ lệ nộp bài lab đúng hạn, Cơ sở 1 có X₁ = 90 trong n₁ = 100 (p̂₁ = 0.90) và Cơ sở 2 có X₂ = 60 trong n₂ = 150 (p̂₂ = 0.40). Lập khoảng tin cậy hai phía 90% cho p₁ − p₂. Cho z0.05 = 1.645, z0.10 = 1.282 và z0.025 = 1.960.",
            "options": [
              "(0.418, 0.582)|||(0.418, 0.582)",
              "(0.396, 0.604)|||(0.396, 0.604)",
              "(0.436, 0.564)|||(0.436, 0.564)",
              "(0.402, 0.598)|||(0.402, 0.598)"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A confidence interval for p₁ − p₂ does NOT assume p₁ = p₂, so it MUST use the UNPOOLED standard error: SE = √[p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂] = √(0.09/100 + 0.24/150) = √(0.0009 + 0.0016) = √0.0025 = 0.0500. For a two-sided 90% CI, α = 0.10 so z(α/2) = z0.05 = 1.645, giving (0.90 − 0.40) ± 1.645 × 0.0500 = 0.500 ± 0.082 = (0.418, 0.582). Option B is the classic trap of plugging the POOLED SE (0.0632) from the hypothesis test into a confidence interval; option C forgets to halve α and uses z0.10 = 1.282; option D uses the 95% value z0.025 = 1.960 out of habit.|||VI: Khoảng tin cậy cho p₁ − p₂ KHÔNG giả sử p₁ = p₂ nên BẮT BUỘC dùng sai số chuẩn KHÔNG gộp: SE = √[p̂₁(1 − p̂₁)/n₁ + p̂₂(1 − p̂₂)/n₂] = √(0.09/100 + 0.24/150) = √(0.0009 + 0.0016) = √0.0025 = 0.0500. Với KTC hai phía 90%, α = 0.10 nên z(α/2) = z0.05 = 1.645, cho (0.90 − 0.40) ± 1.645 × 0.0500 = 0.500 ± 0.082 = (0.418, 0.582). Phương án B là bẫy kinh điển do bê nhầm SE gộp (0.0632) của kiểm định sang khoảng tin cậy; phương án C quên chia đôi α nên dùng z0.10 = 1.282; phương án D dùng quen tay z0.025 = 1.960 của KTC 95%."
          },
          {
            "question": "A product team runs an A/B test on a sign-up button with two independent groups of n₁ = n₂ = 50,000 users (hypothetical numbers). The new design gets p̂₁ = 10.40% (5,200 sign-ups) and the old design gets p̂₂ = 10.00% (5,000 sign-ups). The two-sided test of H₀: p₁ = p₂ gives z₀ = 2.09, P-value = 0.0366, and the 95% CI for p₁ − p₂ is (+0.02%, +0.78%). Management will only ship if the true lift is at least +2.0% to cover maintenance costs. Which conclusion is correct?|||Một nhóm sản phẩm chạy A/B test nút đăng ký trên hai nhóm độc lập n₁ = n₂ = 50,000 người dùng (số giả định). Bản mới đạt p̂₁ = 10.40% (5,200 lượt), bản cũ đạt p̂₂ = 10.00% (5,000 lượt). Kiểm định hai phía H₀: p₁ = p₂ cho z₀ = 2.09, P-value = 0.0366 và KTC 95% cho p₁ − p₂ là (+0.02%, +0.78%). Nhóm chỉ triển khai nếu mức tăng thật đạt ít nhất +2.0% để bù chi phí bảo trì. Kết luận nào ĐÚNG?",
            "options": [
              "The difference is statistically significant at α = 0.05, which guarantees the business lift is large enough to ship immediately.|||Khác biệt có ý nghĩa thống kê ở α = 0.05, đồng nghĩa mức tăng kinh doanh đủ lớn để triển khai ngay lập tức.",
              "Because +0.40% is far below the +2.0% target, we fail to reject H₀: p₁ = p₂ and conclude the two population proportions are equal.|||Vì +0.40% nhỏ hơn nhiều ngưỡng +2.0%, ta không bác bỏ H₀: p₁ = p₂ và kết luận hai tỷ lệ tổng thể hoàn toàn bằng nhau.",
              "The difference is statistically significant at α = 0.05 (reject H₀ since P = 0.0366 < 0.05), but NOT practically significant because even the upper bound of the 95% CI (+0.78%) is well below +2.0%.|||Khác biệt có ý nghĩa thống kê ở α = 0.05 (bác bỏ H₀ vì P = 0.0366 < 0.05), nhưng KHÔNG có ý nghĩa thực tế vì ngay cả cận trên của KTC 95% (+0.78%) vẫn thấp hơn rất nhiều ngưỡng +2.0%.",
              "P-value = 0.0366 means there is a 96.34% probability that the new button lifts sign-ups by more than +2.0% in production.|||P-value = 0.0366 có nghĩa là xác suất bản mới tăng tỷ lệ đăng ký vượt ngưỡng +2.0% khi chạy thật đạt 96.34%."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: With n = 50,000 per group, SE shrinks like 1/√n, so even a tiny +0.40 percentage-point lift gives P-value = 0.0366 < 0.05 (statistically significant — reject H₀: p₁ = p₂). However, the 95% CI (+0.02%, +0.78%) shows the true lift is almost certainly far below the +2.0% business threshold, so it lacks practical significance. Option A confuses statistical significance with practical importance; option B wrongly fails to reject H₀: p₁ = p₂ despite P < 0.05; option D misinterprets 1 − P-value as the probability of exceeding +2.0%.|||VI: Với n = 50,000 mỗi nhóm, SE thu nhỏ theo 1/√n nên ngay cả mức tăng tí hon +0.40 điểm phần trăm cũng cho P-value = 0.0366 < 0.05 (có ý nghĩa thống kê — bác bỏ H₀: p₁ = p₂). Tuy vậy, KTC 95% (+0.02%, +0.78%) cho thấy mức tăng thật gần như chắc chắn thấp xa ngưỡng kinh doanh +2.0%, tức không có ý nghĩa thực tế. Phương án A đánh đồng ý nghĩa thống kê với giá trị kinh doanh; phương án B kết luận sai là không bác bỏ H₀: p₁ = p₂ dù P < 0.05; phương án D hiểu sai 1 − P-value là xác suất mức tăng vượt +2.0%."
          }
        ]
      },
    },
  ],
};
